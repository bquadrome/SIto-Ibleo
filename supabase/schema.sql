-- Schema del pannello admin di HUB 4.0 Ibleo.
-- Lettura pubblica dei contenuti; scrittura solo per gli utenti presenti in public.admins.

create table public.admins (
  user_id uuid primary key references auth.users (id) on delete cascade,
  created_at timestamptz not null default now()
);
alter table public.admins enable row level security;
grant select on public.admins to authenticated;
create policy "admin legge il proprio ruolo" on public.admins
  for select to authenticated using (user_id = (select auth.uid()));

-- Schema non esposto dalla Data API. La funzione gira con i permessi di chi chiama: basta la policy qui sopra.
create schema private;
grant usage on schema private to authenticated;
create function private.is_admin() returns boolean
  language sql stable security invoker set search_path = ''
  as $$ select exists (select 1 from public.admins where user_id = (select auth.uid())) $$;
revoke all on function private.is_admin() from public;
grant execute on function private.is_admin() to authenticated;

create table public.opportunita (
  id text primary key,
  esempio boolean not null default false,
  titolo text not null,
  tipo text,
  proponente text,
  descrizione text,
  testo text,
  scadenza date,
  contatto text,
  link text,
  created_at timestamptz not null default now()
);

create table public.eventi (
  id text primary key,
  esempio boolean not null default false,
  evidenza boolean not null default false,
  titolo text not null,
  tipo text,
  data date,
  luogo text,
  descrizione text,
  testo text,
  immagini text[] not null default '{}',
  link text,
  created_at timestamptz not null default now()
);

create table public.operatori (
  id text primary key,
  esempio boolean not null default false,
  attivo boolean not null default true, -- false: nascosto dal sito, riattivabile dal pannello (migrazione operatori_attivo)
  vetrina boolean not null default false,
  nome text not null,
  categoria text,
  descrizione text,
  testo text,
  foto text[] not null default '{}',
  servizi text[] not null default '{}',
  pacchetti text[] not null default '{}',
  telefono text,
  email text,
  sito text,
  social text,
  lat double precision,
  lon double precision,
  link text,
  created_at timestamptz not null default now()
);

create table public.news (
  id text primary key,
  esempio boolean not null default false,
  titolo text not null,
  data date,
  estratto text,
  testo text,
  created_at timestamptz not null default now()
);

-- Le tabelle nuove non sono esposte in automatico alla Data API: grant espliciti, poi RLS decide le righe.
do $$
declare t text;
begin
  foreach t in array array['opportunita', 'eventi', 'operatori', 'news'] loop
    execute format('alter table public.%I enable row level security', t);
    execute format('grant select on public.%I to anon, authenticated', t);
    execute format('grant insert, update, delete on public.%I to authenticated', t);
    execute format('create policy "lettura pubblica" on public.%I for select to anon, authenticated using (true)', t);
    execute format('create policy "admin inserisce" on public.%I for insert to authenticated with check ((select private.is_admin()))', t);
    execute format('create policy "admin modifica" on public.%I for update to authenticated using ((select private.is_admin())) with check ((select private.is_admin()))', t);
    execute format('create policy "admin elimina" on public.%I for delete to authenticated using ((select private.is_admin()))', t);
  end loop;
end $$;

-- Un solo evento in evidenza: sceglierne uno toglie il precedente.
create unique index eventi_una_evidenza on public.eventi (evidenza) where evidenza;
create function public.eventi_evidenza_unica() returns trigger
  language plpgsql security invoker set search_path = ''
  as $$
begin
  if new.evidenza then
    update public.eventi set evidenza = false where evidenza and id <> new.id;
  end if;
  return new;
end $$;
revoke all on function public.eventi_evidenza_unica() from public;
create trigger eventi_evidenza_unica before insert or update of evidenza on public.eventi
  for each row execute function public.eventi_evidenza_unica();

-- Massimo quattro operatori reali in vetrina; le schede di esempio non contano.
create function public.operatori_vetrina_max() returns trigger
  language plpgsql security invoker set search_path = ''
  as $$
begin
  if new.vetrina and not new.esempio
    and (select count(*) from public.operatori where vetrina and not esempio and id <> new.id) >= 4 then
    raise exception 'Massimo 4 operatori in vetrina';
  end if;
  return new;
end $$;
revoke all on function public.operatori_vetrina_max() from public;
create trigger operatori_vetrina_max before insert or update of vetrina, esempio on public.operatori
  for each row execute function public.operatori_vetrina_max();

-- Foto: bucket pubblico in lettura, caricamento ed eliminazione solo per gli admin.
insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values ('media', 'media', true, 5242880, array['image/jpeg', 'image/png', 'image/webp']);

create policy "admin carica foto" on storage.objects
  for insert to authenticated with check (bucket_id = 'media' and (select private.is_admin()));
create policy "admin elimina foto" on storage.objects
  for delete to authenticated using (bucket_id = 'media' and (select private.is_admin()));
-- Senza select lo Storage non trova il file: l'eliminazione non dà errore ma non cancella nulla.
create policy "admin vede foto" on storage.objects
  for select to authenticated using (bucket_id = 'media' and (select private.is_admin()));

-- SEO: luogo e indirizzo servono ai dati strutturati di Google; alt associa a ogni foto la sua descrizione ({ url: testo }).
alter table public.opportunita add column luogo text;
alter table public.operatori add column indirizzo text;
alter table public.eventi add column alt jsonb not null default '{}';
alter table public.operatori add column alt jsonb not null default '{}';

-- Pagina dedicata: immagini anche per opportunità e news; iscrizione e contatto per gli eventi.
alter table public.opportunita add column immagini text[] not null default '{}', add column alt jsonb not null default '{}';
alter table public.news add column immagini text[] not null default '{}', add column alt jsonb not null default '{}';
alter table public.eventi add column iscrizione text, add column contatto text;

-- ============================================================================
-- Marketplace (novembre 2026): da eseguire una volta nel SQL Editor di Supabase.
-- Operatori: comune e più profili social. Esperienze e pacchetti diventano schede proprie (tabella proposte),
-- collegate all'operatore, con pagina dedicata e "promossa" per metterle in evidenza nel Marketplace.
-- ============================================================================

alter table public.operatori add column comune text;
alter table public.operatori alter column social type text[]
  using case when social is null or btrim(social) = '' then '{}'::text[] else array[btrim(social)] end;
alter table public.operatori alter column social set default '{}';
alter table public.operatori alter column social set not null;

create table public.proposte (
  id text primary key,
  esempio boolean not null default false,
  promossa boolean not null default false,
  tipo text not null check (tipo in ('Esperienza', 'Pacchetto')),
  titolo text not null,
  -- Se l'operatore viene eliminato la proposta resta, scollegata; se cambia id la segue.
  operatore text references public.operatori (id) on update cascade on delete set null,
  tema text,
  comune text,
  durata text,
  periodo text,
  prezzo text,
  descrizione text,
  testo text,
  include text[] not null default '{}',
  immagini text[] not null default '{}',
  alt jsonb not null default '{}',
  contatto text,
  link text,
  created_at timestamptz not null default now()
);
create index proposte_operatore on public.proposte (operatore);

alter table public.proposte enable row level security;
grant select on public.proposte to anon, authenticated;
grant insert, update, delete on public.proposte to authenticated;
create policy "lettura pubblica" on public.proposte for select to anon, authenticated using (true);
create policy "admin inserisce" on public.proposte for insert to authenticated with check ((select private.is_admin()));
create policy "admin modifica" on public.proposte for update to authenticated using ((select private.is_admin())) with check ((select private.is_admin()));
create policy "admin elimina" on public.proposte for delete to authenticated using ((select private.is_admin()));

-- Massimo sei proposte reali promosse; quelle di esempio non contano.
create function public.proposte_promosse_max() returns trigger
  language plpgsql security invoker set search_path = ''
  as $$
begin
  if new.promossa and not new.esempio
    and (select count(*) from public.proposte where promossa and not esempio and id <> new.id) >= 6 then
    raise exception 'Massimo 6 esperienze o pacchetti in evidenza';
  end if;
  return new;
end $$;
revoke all on function public.proposte_promosse_max() from public;
create trigger proposte_promosse_max before insert or update of promossa, esempio on public.proposte
  for each row execute function public.proposte_promosse_max();

-- Proposte di esempio (visibili solo con ?anteprima), al posto dei vecchi pacchetti scritti come testo.
insert into public.proposte (id, esempio, promossa, tipo, titolo, operatore, tema, durata, periodo, prezzo, descrizione, include) values
  ('visita-e-degustazione-esempio', true, true, 'Esperienza', 'Visita in azienda e degustazione',
   (select id from public.operatori where id = 'azienda-agricola-esempio'), 'Enogastronomia', '2 ore', 'Tutto l’anno, su prenotazione', 'Da 25 € a persona',
   'Una passeggiata tra gli uliveti e una degustazione dei prodotti dell’azienda.',
   array['Visita guidata dell’azienda', 'Degustazione di olio e prodotti dell’orto']),
  ('itinerario-mezza-giornata-esempio', true, true, 'Pacchetto', 'Itinerario di mezza giornata nel centro storico',
   (select id from public.operatori where id = 'guida-esempio'), 'Arte e cultura', 'Mezza giornata', 'Da marzo a novembre', 'Da 40 € a persona',
   'Un percorso a piedi tra chiese, palazzi e scalinate, con una sosta per i prodotti tipici.',
   array['Guida abilitata', 'Ingressi ai siti in programma', 'Pausa con prodotti tipici']),
  ('laboratorio-ceramica-esempio', true, false, 'Esperienza', 'Laboratorio in bottega',
   (select id from public.operatori where id = 'laboratorio-artigiano-esempio'), 'Artigianato', '3 ore', null, 'Su richiesta',
   'Un pomeriggio in bottega per imparare una lavorazione tradizionale e portare a casa il proprio pezzo.',
   array['Materiali e attrezzi', 'Il pezzo realizzato'])
on conflict (id) do nothing;

-- I pacchetti come elenco di testo sull'operatore non servono più: ora sono schede in proposte.
-- Passo separato e non reversibile: il sito non legge più la colonna, si elimina quando si è sicuri.
-- alter table public.operatori drop column pacchetti;

-- ============================================================================
-- Rebuild automatico (novembre 2026): da eseguire una volta nel SQL Editor di Supabase.
-- Il sito è statico: una scheda nuova è HTML vero (e quindi su Google) solo dopo un nuovo build su Vercel.
-- Ogni modifica ai contenuti segna il sito "da ricostruire"; un job controlla ogni minuto e, dopo 2 minuti
-- senza altre modifiche, chiama il Deploy Hook di Vercel: tanti salvataggi di seguito diventano un solo build.
-- Ogni notte un build in più, così le opportunità scadute escono dalla sitemap.
--
-- Prima di eseguire: Vercel → Settings → Git → Deploy Hooks → crea un hook sul branch main e copia l'URL.
-- Poi, in una query a parte (l'URL resta nel Vault, non in questo file):
--   select vault.create_secret('https://api.vercel.com/v1/integrations/deploy/...', 'vercel_deploy_hook');
-- ============================================================================

create extension if not exists pg_net with schema extensions;
create extension if not exists pg_cron with schema pg_catalog;

-- Una sola riga: c'è qualcosa da pubblicare? E quando è cambiato l'ultima volta?
create table private.rebuild (
  id boolean primary key default true check (id),
  pending boolean not null default false,
  changed_at timestamptz
);
insert into private.rebuild default values;

-- Gira con i permessi del proprietario: l'admin modifica i contenuti ma non ha accesso a private.rebuild.
create function private.segna_rebuild() returns trigger
  language plpgsql security definer set search_path = ''
  as $$
begin
  update private.rebuild set pending = true, changed_at = now();
  return null;
end $$;
revoke all on function private.segna_rebuild() from public;

-- Per istruzione, non per riga: un salvataggio che tocca più righe segna una volta sola.
do $$
declare t text;
begin
  foreach t in array array['opportunita', 'eventi', 'operatori', 'news', 'proposte'] loop
    execute format('create trigger %I after insert or update or delete on public.%I for each statement execute function private.segna_rebuild()', t || '_rebuild', t);
  end loop;
end $$;

create function private.avvia_rebuild() returns void
  language plpgsql security definer set search_path = ''
  as $$
declare hook text;
begin
  if not exists (select 1 from private.rebuild where pending and changed_at < now() - interval '2 minutes') then
    return;
  end if;
  select decrypted_secret into hook from vault.decrypted_secrets where name = 'vercel_deploy_hook';
  if hook is null then
    raise warning 'Secret vercel_deploy_hook mancante: il build resta in attesa';
    return;
  end if;
  update private.rebuild set pending = false;
  -- Vercel può metterci più dei 5 secondi predefiniti di pg_net a rispondere.
  perform net.http_post(url := hook, timeout_milliseconds := 30000);
end $$;
revoke all on function private.avvia_rebuild() from public;

select cron.schedule('rebuild-sito', '* * * * *', $$ select private.avvia_rebuild() $$);
-- 02:00 UTC, cioè 03:00 o 04:00 in Italia.
select cron.schedule('rebuild-notturno', '0 2 * * *', $$ update private.rebuild set pending = true, changed_at = '-infinity' $$);

-- ============================================================================
-- Itinerari (novembre 2026): percorsi nel territorio, gestiti dal pannello admin.
-- Nella pagina Esperienze vanno i 4 più recenti; l'elenco completo è in /itinerari.
-- ============================================================================

create table public.itinerari (
  id text primary key,
  esempio boolean not null default false,
  titolo text not null,
  durata text,
  comune text,
  descrizione text,
  testo text,
  tappe text[] not null default '{}',
  immagini text[] not null default '{}',
  alt jsonb not null default '{}',
  link text,
  created_at timestamptz not null default now()
);

alter table public.itinerari enable row level security;
grant select on public.itinerari to anon, authenticated;
grant insert, update, delete on public.itinerari to authenticated;
create policy "lettura pubblica" on public.itinerari for select to anon, authenticated using (true);
create policy "admin inserisce" on public.itinerari for insert to authenticated with check ((select private.is_admin()));
create policy "admin modifica" on public.itinerari for update to authenticated using ((select private.is_admin())) with check ((select private.is_admin()));
create policy "admin elimina" on public.itinerari for delete to authenticated using ((select private.is_admin()));

-- Anche gli itinerari fanno ripartire il build del sito.
create trigger itinerari_rebuild after insert or update or delete on public.itinerari
  for each statement execute function private.segna_rebuild();

-- Crediti delle foto (es. foto da Wikimedia Commons con licenza CC BY-SA): compaiono sotto le foto nella pagina dedicata.
alter table public.itinerari add column crediti text;

-- Itinerari come percorsi veri: mezzo, distanza, periodo consigliato e le tappe in ordine.
-- percorso = [{ "nome": "...", "luogo": "come lo cerchi su Google Maps", "sosta": "30 minuti", "testo": "..." }, ...]
-- Sostituisce la vecchia colonna tappe (solo nomi).
alter table public.itinerari
  add column mezzo text,
  add column distanza text,
  add column periodo text,
  add column percorso jsonb not null default '[]';
alter table public.itinerari drop column tappe;
