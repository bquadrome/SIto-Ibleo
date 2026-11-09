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
