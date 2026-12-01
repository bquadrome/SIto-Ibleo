import { useCallback, useEffect, useId, useMemo, useRef, useState } from 'react';
import { Link } from 'react-router';
import { areas, oggi, pageTitle, value } from '../lib/collections.js';
import { homeEventi, homeNews, homeOperatori, homeOpportunita } from '../lib/home.js';
import { comprimiFoto, LATO_MAX } from '../lib/foto.js';
import { getSupabase } from '../lib/supabase.js';
import { useHydrated } from '../lib/useHydrated.js';
import { CATEGORIE, COMUNI, MAX_PROMOSSE, TEMI, TIPI } from '../lib/marketplace.js';

export const meta = () => [{ title: pageTitle('Admin') }, { name: 'robots', content: 'noindex' }];

const MAX_VETRINA = 4;
const MB = 1024 * 1024;
const MAX_FOTO_MB = 5; // limite del bucket media, sul file già ridotto
const MAX_ORIGINALE_MB = 25; // foto scelta dal telefono o dal computer, prima della riduzione
// I nomi dei file sono UUID e non vengono mai sovrascritti: browser e CDN possono tenerli in cache un anno.
const CACHE_FOTO = '31536000';
const IMAGE_TYPES = ['image/jpeg', 'image/png', 'image/webp'];

// Supabase Auth accede solo con l'email: il nome utente diventa un'email tecnica, mai mostrata e mai usata per scrivere.
// .invalid è riservato (RFC 2606): nessuno può registrare il dominio e ricevere i messaggi al posto dell'admin.
const USERNAME_DOMAIN = 'admin.hub40ibleo.invalid';
const usernameToEmail = (username) => `${username.trim().toLowerCase()}@${USERNAME_DOMAIN}`;
const usernameOf = (email = '') => email.replace(`@${USERNAME_DOMAIN}`, '');

// Una scheda per collezione: quali campi ha il modulo e quali contenuti finiscono in home.
const TABS = [
  {
    key: 'opportunita', area: 'lavoro', label: 'Opportunità', singular: 'opportunità', titleField: 'titolo', dateField: 'scadenza', dateLabel: 'Scade',
    rule: 'In home vanno le 4 con la scadenza più vicina, ancora aperte. Nella Job Board ci sono tutte.',
    inHome: (items, today) => homeOpportunita(items, today),
    fields: [
      { name: 'titolo', label: 'Titolo', required: true },
      { name: 'tipo', label: 'Tipo', type: 'select', options: areas.lavoro.filter.options, required: true },
      { name: 'proponente', label: 'Soggetto proponente' },
      { name: 'luogo', label: 'Comune', hint: 'Con il proponente, serve a Google per mostrare le offerte di lavoro.' },
      { name: 'scadenza', label: 'Scadenza', type: 'date', required: true },
      { name: 'descrizione', label: 'Descrizione breve', type: 'textarea', rows: 3, hint: 'Compare nell’elenco.' },
      { name: 'testo', label: 'Testo completo', type: 'textarea', rows: 8, hint: 'Compare nella pagina dedicata. Separa i paragrafi con una riga vuota.' },
      { name: 'immagini', label: 'Immagini', type: 'images' },
      { name: 'contatto', label: 'Contatto', hint: 'Email o telefono per candidarsi.' },
      { name: 'link', label: 'Link per candidarsi', type: 'url' },
    ],
  },
  {
    key: 'eventi', area: 'eventi', label: 'Eventi', singular: 'evento', titleField: 'titolo', dateField: 'data', dateLabel: 'Data',
    rule: 'In home vanno l’evento in evidenza scelto da voi e i 3 più vicini, esclusa l’evidenza. In Eventi ci sono tutti.',
    inHome: (items, today) => { const { evidenza, altri } = homeEventi(items, today); return evidenza ? [evidenza, ...altri] : altri; },
    fields: [
      { name: 'titolo', label: 'Titolo', required: true },
      { name: 'tipo', label: 'Tipo', suggestions: ['Hackathon', 'Incontro', 'Laboratorio'] },
      { name: 'data', label: 'Data', type: 'date', required: true },
      { name: 'luogo', label: 'Luogo' },
      { name: 'descrizione', label: 'Descrizione breve', type: 'textarea', rows: 3, hint: 'Compare nell’elenco e nell’evidenza in home.' },
      { name: 'testo', label: 'Testo completo', type: 'textarea', rows: 8, hint: 'Compare nella pagina dedicata. Separa i paragrafi con una riga vuota.' },
      { name: 'immagini', label: 'Immagini', type: 'images' },
      { name: 'iscrizione', label: 'Come iscriversi', type: 'textarea', rows: 3, hint: 'Costo, posti, termini e cosa serve per partecipare.' },
      { name: 'contatto', label: 'Contatto per le iscrizioni', hint: 'Email o telefono.' },
      { name: 'link', label: 'Link per iscriversi', type: 'url', hint: 'Modulo o pagina esterna: mostra il pulsante Iscriviti.' },
    ],
  },
  {
    key: 'operatori', area: 'marketplace', label: 'Operatori', singular: 'operatore', titleField: 'nome',
    rule: `In home vanno solo gli operatori scelti per la vetrina, massimo ${MAX_VETRINA}. Nel Marketplace ci sono tutti.`,
    inHome: (items) => homeOperatori(items),
    fields: [
      { section: 'Scheda' },
      { name: 'nome', label: 'Nome', required: true },
      { name: 'categoria', label: 'Categoria', type: 'select', options: CATEGORIE, required: true, hint: 'È il filtro principale del Marketplace.' },
      { name: 'descrizione', label: 'Descrizione breve', type: 'textarea', rows: 3, hint: 'Una o due frasi: compare nella card, nella vetrina e sotto il nome nella pagina dedicata.' },
      { name: 'testo', label: 'Testo completo', type: 'textarea', rows: 8, hint: 'Compare nella pagina dedicata. Separa i paragrafi con una riga vuota.' },
      { name: 'foto', label: 'Foto', type: 'images' },
      { name: 'servizi', label: 'Servizi e prodotti', type: 'list', hint: 'Una voce breve per riga, es. Olio extravergine, Visite in cantina. Le prime tre compaiono nella card. Le esperienze e i pacchetti si aggiungono nella sezione Esperienze e pacchetti.' },
      { section: 'Dove si trova' },
      { name: 'indirizzo', label: 'Indirizzo', hint: 'Via e numero civico. Serve a Google per riconoscere l’attività.' },
      { name: 'comune', label: 'Comune', suggestions: COMUNI, hint: 'È un filtro del Marketplace: scrivilo sempre allo stesso modo.' },
      { type: 'geocode' },
      { name: 'lat', label: 'Latitudine', type: 'number', hint: 'Con la longitudine mostra la mappa nella scheda.' },
      { name: 'lon', label: 'Longitudine', type: 'number' },
      { section: 'Contatti' },
      { name: 'telefono', label: 'Telefono', type: 'tel' },
      { name: 'email', label: 'Email', type: 'email' },
      { name: 'sito', label: 'Sito web', type: 'url' },
      { name: 'social', label: 'Profili social', type: 'list', hint: 'Un indirizzo completo per riga, es. https://www.instagram.com/nomeattivita. Il nome del social si riconosce da solo.' },
      { name: 'link', label: 'Link per richiedere informazioni', type: 'url', hint: 'Modulo o pagina contatti. Se manca, il pulsante scrive all’email.' },
    ],
  },
  {
    key: 'itinerari', area: 'itinerari', label: 'Itinerari', singular: 'itinerario', titleField: 'titolo',
    rule: 'Nella pagina Esperienze vanno i 4 itinerari più recenti. In Itinerari ci sono tutti.',
    inHome: () => [],
    fields: [
      { name: 'titolo', label: 'Titolo', required: true },
      { name: 'durata', label: 'Durata', hint: 'Es. 3 ore, mezza giornata, 2 giorni. Compare in alto nella card.' },
      { name: 'comune', label: 'Partenza', suggestions: COMUNI, hint: 'Il comune o il luogo da cui parte il percorso.' },
      { name: 'descrizione', label: 'Descrizione breve', type: 'textarea', rows: 3, hint: 'Una o due frasi: compare nella card.' },
      { name: 'testo', label: 'Testo completo', type: 'textarea', rows: 8, hint: 'Compare nella pagina dedicata. Separa i paragrafi con una riga vuota.' },
      { name: 'mezzo', label: 'Come si fa', type: 'select', options: ['A piedi', 'In bici', 'In auto'], hint: 'Decide anche il tipo di percorso su Google Maps.' },
      { name: 'distanza', label: 'Distanza', hint: 'Es. circa 2 km, circa 30 km in tutto.' },
      { name: 'periodo', label: 'Periodo consigliato', hint: 'Es. tutto l’anno, da aprile a ottobre.' },
      { section: 'Il percorso' },
      { name: 'percorso', label: 'Tappe', type: 'stops' },
      { section: 'Foto' },
      { name: 'immagini', label: 'Immagini', type: 'images' },
      { name: 'crediti', label: 'Crediti delle foto', type: 'textarea', rows: 3, hint: 'Obbligatori per le foto prese da altri (es. Wikimedia Commons): autore e licenza. Compaiono sotto le foto nella pagina dedicata.' },
      { name: 'link', label: 'Link al percorso', type: 'url', hint: 'Mappa, traccia GPS o pagina esterna: mostra il pulsante Apri il percorso.' },
    ],
  },
  {
    key: 'proposte', area: 'esperienze', label: 'Esperienze e pacchetti', singular: 'proposta', titleField: 'titolo',
    rule: `Le promosse (massimo ${MAX_PROMOSSE}) vanno in evidenza in cima al Marketplace e per prime nell’elenco. Ogni proposta compare anche nella pagina del suo operatore.`,
    inHome: () => [],
    defaults: () => ({ tipo: 'Esperienza' }),
    fields: [
      { section: 'Proposta' },
      { name: 'titolo', label: 'Titolo', required: true },
      { name: 'tipo', label: 'Tipo', type: 'select', options: TIPI, required: true, hint: 'Esperienza: un’attività singola (visita, degustazione, laboratorio). Pacchetto: più servizi insieme o più giorni.' },
      { name: 'operatore', label: 'Operatore che la propone', type: 'select', options: (data) => (data.operatori || []).map((o) => ({ value: o.id, label: o.nome })).sort((a, b) => a.label.localeCompare(b.label, 'it')), hint: 'Se l’operatore non c’è ancora, crealo prima nella sezione Operatori.' },
      { name: 'tema', label: 'Tema', type: 'select', options: TEMI, hint: 'È un filtro della sezione Esperienze e pacchetti, nella pagina Esperienze.' },
      { name: 'descrizione', label: 'Descrizione breve', type: 'textarea', rows: 3, hint: 'Una o due frasi: compare nella card.' },
      { name: 'testo', label: 'Testo completo', type: 'textarea', rows: 8, hint: 'Compare nella pagina dedicata. Separa i paragrafi con una riga vuota.' },
      { name: 'include', label: 'Cosa include', type: 'list' },
      { name: 'immagini', label: 'Immagini', type: 'images' },
      { section: 'Dettagli' },
      { name: 'durata', label: 'Durata', hint: 'Es. 2 ore, mezza giornata, 3 giorni e 2 notti.' },
      { name: 'periodo', label: 'Periodo', hint: 'Es. da aprile a ottobre, tutto l’anno su prenotazione.' },
      { name: 'prezzo', label: 'Prezzo indicativo', hint: 'Es. da 25 € a persona. Nessun pagamento passa dal sito.' },
      { name: 'comune', label: 'Comune', suggestions: COMUNI, hint: 'Se è vuoto vale quello dell’operatore.' },
      { section: 'Come prenotare' },
      { name: 'contatto', label: 'Contatto', hint: 'Email o telefono. Se è vuoto valgono quelli dell’operatore.' },
      { name: 'link', label: 'Link per prenotare o chiedere informazioni', type: 'url' },
    ],
  },
  {
    key: 'news', area: 'news', label: 'News', singular: 'news', titleField: 'titolo', dateField: 'data', dateLabel: 'Pubblicata',
    rule: 'In home vanno le 3 più recenti. In News ci sono tutte.',
    inHome: (items) => homeNews(items),
    defaults: () => ({ data: oggi() }),
    fields: [
      { name: 'titolo', label: 'Titolo', required: true },
      { name: 'data', label: 'Data', type: 'date', required: true },
      { name: 'estratto', label: 'Estratto', type: 'textarea', rows: 3, hint: 'Compare nell’elenco e in home.' },
      { name: 'testo', label: 'Testo completo', type: 'textarea', rows: 10, hint: 'Compare nella pagina dedicata. Separa i paragrafi con una riga vuota.' },
      { name: 'immagini', label: 'Immagini', type: 'images' },
    ],
  },
];

const imagesField = (tab) => tab.fields.find((f) => f.type === 'images');
// Titoli di sezione e strumenti (come la ricerca della posizione) stanno nel modulo ma non sono colonne della tabella.
const dataFields = (tab) => tab.fields.filter((f) => f.name);

// Cancella i file dal bucket e dice se ci è riuscita: lo Storage può rispondere senza errore e senza cancellare nulla.
// Gli indirizzi fuori dal bucket vengono ignorati.
async function removeFiles(supabase, urls) {
  const marker = '/storage/v1/object/public/media/';
  const paths = urls.filter((u) => u.includes(marker)).map((u) => u.split(marker)[1]);
  if (!paths.length) return true;
  const { data, error } = await supabase.storage.from('media').remove(paths);
  return !error && data?.length === paths.length;
}

// La stessa foto può servire a più schede (es. un operatore e la sua esperienza): dal bucket si cancellano
// solo le foto che nessun'altra scheda usa. Se una sezione non si è caricata, nel dubbio la foto resta.
function notShared(data, urls, tabKey, id) {
  const inUse = (url) => TABS.some((t) => {
    const f = imagesField(t);
    if (!f) return false;
    if (!data?.[t.key]) return true;
    return data[t.key].some((i) => !(t.key === tabKey && i.id === id) && (i[f.name] || []).includes(url));
  });
  return urls.filter((u) => !inUse(u));
}

// Dalla scheda ai valori del modulo: tutto stringa, le liste una voce per riga.
function toForm(tab, item = {}) {
  const base = { ...(item.id ? {} : tab.defaults?.()), ...item };
  const form = Object.fromEntries(dataFields(tab).map((f) => {
    const v = base[f.name];
    if (f.type === 'images') return [f.name, v || []];
    if (f.type === 'list') return [f.name, (v || []).join('\n')];
    if (f.type === 'stops') return [f.name, (v || []).map((s) => ({ ...EMPTY_STOP, ...s }))];
    return [f.name, v ?? ''];
  }));
  return imagesField(tab) ? { ...form, alt: base.alt || {} } : form;
}

// Dal modulo alla tabella: i campi vuoti diventano null, così il sito li tratta come assenti.
function toRow(tab, form) {
  const row = Object.fromEntries(dataFields(tab).map((f) => {
    const v = form[f.name];
    if (f.type === 'images') return [f.name, v];
    if (f.type === 'list') return [f.name, v.split('\n').map((s) => s.trim()).filter(Boolean)];
    // Tappe: senza nome non si salvano; i campi vuoti restano fuori dall'oggetto.
    if (f.type === 'stops') return [f.name, v.map((s) => Object.fromEntries(Object.keys(EMPTY_STOP).map((k) => [k, String(s[k] || '').trim()]).filter(([, x]) => x))).filter((s) => s.nome)];
    if (f.type === 'number') return [f.name, v === '' ? null : Number(v)];
    const s = String(v).trim();
    return [f.name, s === '' ? null : s];
  }));
  const field = imagesField(tab);
  if (!field) return row;
  // Si salvano solo le descrizioni delle foto rimaste nella scheda.
  const alt = Object.fromEntries(row[field.name].map((u) => [u, (form.alt[u] || '').trim()]).filter(([, text]) => text));
  return { ...row, alt };
}

function slugify(text) {
  return String(text).normalize('NFD').replace(/[̀-ͯ]/g, '').toLowerCase()
    .replace(/[^a-z0-9]+/g, '-').replace(/^-+|-+$/g, '').slice(0, 70).replace(/-+$/, '') || 'scheda';
}

function uniqueId(title, items) {
  const taken = new Set(items.map((i) => i.id));
  const base = slugify(title);
  if (!taken.has(base)) return base;
  let n = 2;
  while (taken.has(`${base}-${n}`)) n += 1;
  return `${base}-${n}`;
}

export default function Admin() {
  const hydrated = useHydrated();
  const [supabase, setSupabase] = useState(null);
  const [session, setSession] = useState(undefined);
  const [isAdmin, setIsAdmin] = useState(null);

  useEffect(() => {
    if (!hydrated) return undefined;
    let unsubscribe;
    let alive = true;
    getSupabase().then(async (sb) => {
      if (!alive) return;
      setSupabase(sb);
      const { data } = await sb.auth.getSession();
      if (alive) setSession(data.session);
      unsubscribe = sb.auth.onAuthStateChange((_event, next) => setSession(next)).data.subscription.unsubscribe;
    });
    return () => { alive = false; unsubscribe?.(); };
  }, [hydrated]);

  const userId = session?.user?.id;
  useEffect(() => {
    if (!supabase || !userId) { setIsAdmin(null); return; }
    let alive = true;
    supabase.from('admins').select('user_id').eq('user_id', userId).maybeSingle()
      .then(({ data }) => { if (alive) setIsAdmin(Boolean(data)); });
    return () => { alive = false; };
  }, [supabase, userId]);

  if (!hydrated || !supabase || session === undefined) return <main id="main" className="admin admin--center"><p>Caricamento…</p></main>;
  if (!session) return <Login supabase={supabase} />;
  if (isAdmin === null) return <main id="main" className="admin admin--center"><p>Controllo dei permessi…</p></main>;
  if (!isAdmin) {
    return (
      <main id="main" className="admin admin--center">
        <div className="admin-card">
          <h1>Accesso non abilitato</h1>
          <p>L’utente {usernameOf(session.user.email)} non è abilitato: manca nella tabella admins su Supabase.</p>
          <button type="button" className="btn" onClick={() => supabase.auth.signOut()}>Esci</button>
        </div>
      </main>
    );
  }
  return <Panel supabase={supabase} username={usernameOf(session.user.email)} />;
}

function Login({ supabase }) {
  const id = useId();
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);

  async function submit(e) {
    e.preventDefault();
    const f = new FormData(e.currentTarget);
    setBusy(true);
    setError('');
    const { error: err } = await supabase.auth.signInWithPassword({ email: usernameToEmail(f.get('username')), password: f.get('password') });
    if (err) { setError('Nome utente o password non corretti.'); setBusy(false); }
  }

  return (
    <main id="main" className="admin admin--center">
      <form className="admin-card" onSubmit={submit}>
        <h1>Pannello admin</h1>
        <div className="field"><label htmlFor={`${id}-u`}>Nome utente</label><input id={`${id}-u`} name="username" type="text" autoComplete="username" autoCapitalize="none" autoCorrect="off" spellCheck="false" required /></div>
        <div className="field"><label htmlFor={`${id}-p`}>Password</label><input id={`${id}-p`} name="password" type="password" autoComplete="current-password" required /></div>
        {error ? <p className="admin-error" role="alert">{error}</p> : null}
        <button type="submit" className="btn btn--primary" disabled={busy}>{busy ? 'Accesso…' : 'Accedi'}</button>
        <Link className="link" to="/">Torna al sito</Link>
      </form>
    </main>
  );
}

function Panel({ supabase, username }) {
  const [tabKey, setTabKey] = useState(TABS[0].key);
  const [data, setData] = useState(null);
  const [editing, setEditing] = useState(null);
  const [notice, setNotice] = useState(null);
  const tab = TABS.find((t) => t.key === tabKey);

  // Una sezione che non si legge (ad esempio una tabella non ancora creata) non blocca le altre.
  const load = useCallback(async () => {
    const results = await Promise.all(TABS.map((t) => supabase.from(t.key).select('*')));
    setData(Object.fromEntries(TABS.map((t, i) => [t.key, results[i].error ? null : results[i].data])));
  }, [supabase]);

  useEffect(() => { load(); }, [load]);

  const items = data?.[tabKey];
  const unreadable = data && !items;

  function openTab(key) {
    setTabKey(key);
    setEditing(null);
    setNotice(null);
  }

  return (
    <div className="admin">
      <header className="admin-bar">
        <p className="admin-bar__brand">HUB 4.0 Ibleo · Admin</p>
        <nav className="admin-tabs" aria-label="Contenuti">
          {TABS.map((t) => (
            <button key={t.key} type="button" className="admin-tab" aria-current={t.key === tabKey ? 'page' : undefined} onClick={() => openTab(t.key)}>
              {t.label}{data ? <span className="admin-tab__n">{data[t.key] ? data[t.key].length : '!'}</span> : null}
            </button>
          ))}
        </nav>
        <div className="admin-bar__user">
          <a className="link" href="/" target="_blank" rel="noopener">Vedi il sito</a>
          <span className="admin-bar__email">{username}</span>
          <button type="button" className="link admin-linkbtn" onClick={() => supabase.auth.signOut()}>Esci</button>
        </div>
      </header>

      <main id="main" className="admin-main">
        {notice ? <p className={notice.error ? 'admin-error' : 'admin-ok'} role="status">{notice.text}</p> : null}
        {unreadable ? (
          <p className="admin-error" role="alert">Non riesco a leggere {tab.label}. Ricarica la pagina; se resta così, controlla che lo script SQL in supabase/schema.sql sia stato eseguito su Supabase.</p>
        ) : !items ? <p>Caricamento…</p> : editing ? (
          <Editor
            key={`${tabKey}-${editing.id || 'new'}`}
            supabase={supabase}
            tab={tab}
            item={editing.id ? editing : null}
            items={items}
            data={data}
            onCancel={() => setEditing(null)}
            onSaved={async (text, error = false) => { await load(); setEditing(null); setNotice({ text, error }); }}
          />
        ) : (
          <List
            supabase={supabase}
            tab={tab}
            items={items}
            data={data}
            onNew={() => { setNotice(null); setEditing({}); }}
            onEdit={(item) => { setNotice(null); setEditing(item); }}
            reload={load}
            setNotice={setNotice}
          />
        )}
      </main>
    </div>
  );
}

function List({ supabase, tab, items, data, onNew, onEdit, reload, setNotice }) {
  const today = oggi();
  const sorted = useMemo(() => {
    const sort = areas[tab.area].sort;
    const list = [...items].sort((a, b) => a[tab.titleField].localeCompare(b[tab.titleField], 'it'));
    if (sort) list.sort(sort);
    return list.sort((a, b) => Number(a.esempio) - Number(b.esempio) || Number(a.attivo === false) - Number(b.attivo === false));
  }, [items, tab]);
  const inHome = new Set(tab.inHome(items, today).map((i) => i.id));
  const vetrina = items.filter((o) => o.vetrina && !o.esempio).length;
  const promosse = items.filter((p) => p.promossa && !p.esempio).length;
  const operatori = data.operatori || [];
  const proposte = data.proposte || [];
  const nomeOperatore = (id) => operatori.find((o) => o.id === id)?.nome;
  const proposteDi = (id) => proposte.filter((p) => p.operatore === id).length;

  async function update(item, patch, text) {
    const { error } = await supabase.from(tab.key).update(patch).eq('id', item.id);
    setNotice(error ? { error: true, text: error.message } : { text });
    await reload();
  }

  // Disattivare nasconde l'operatore dal sito senza cancellarlo; esce anche dalla vetrina.
  function toggleAttivo(item) {
    if (item.attivo === false) return update(item, { attivo: true }, 'Operatore riattivato: torna sul sito.');
    const linked = proposteDi(item.id);
    const extra = linked ? ` Le sue ${linked === 1 ? 'proposta resterà' : `${linked} proposte resteranno`} online senza operatore.` : '';
    if (!window.confirm(`Disattivare “${item[tab.titleField]}”? Non comparirà più sul sito, ma resta qui e puoi riattivarlo quando vuoi.${extra}`)) return undefined;
    return update(item, { attivo: false, vetrina: false }, 'Operatore disattivato: non compare più sul sito.');
  }

  async function remove(item) {
    const linked = tab.key === 'operatori' ? proposteDi(item.id) : 0;
    const extra = linked ? ` Le sue ${linked === 1 ? 'proposta resterà' : `${linked} proposte resteranno`} online senza operatore.` : '';
    if (!window.confirm(`Eliminare definitivamente “${item[tab.titleField]}”? Non si può annullare.${extra}`)) return;
    const { error } = await supabase.from(tab.key).delete().eq('id', item.id);
    if (error) {
      setNotice({ error: true, text: error.message });
    } else {
      const field = imagesField(tab);
      const removed = !field || await removeFiles(supabase, notShared(data, item[field.name] || [], tab.key, item.id));
      setNotice(removed ? { text: 'Scheda eliminata.' } : { error: true, text: 'Scheda eliminata, ma le foto sono rimaste online: eliminale dallo Storage di Supabase.' });
    }
    await reload();
  }

  return (
    <>
      <div className="admin-head">
        <div>
          <h1>{tab.label}</h1>
          <p className="admin-rule">{tab.rule}{tab.key === 'operatori' ? ` Scelti: ${vetrina} di ${MAX_VETRINA}.` : ''}{tab.key === 'proposte' ? ` Promosse: ${promosse} di ${MAX_PROMOSSE}.` : ''}</p>
        </div>
        <button type="button" className="btn btn--primary" onClick={onNew}>Aggiungi {tab.singular}</button>
      </div>

      {sorted.length ? (
        <ul className="admin-list">
          {sorted.map((item) => {
            const date = tab.dateField && item[tab.dateField];
            const past = date && tab.key !== 'news' && date < today;
            return (
              <li key={item.id} className="admin-row">
                <div className="admin-row__body">
                  <h2>{item[tab.titleField]}</h2>
                  <p className="admin-row__meta">
                    {[
                      date ? `${tab.dateLabel}: ${value(item, tab.dateField, 'date')}` : '',
                      item[areas[tab.area].kicker],
                      item.luogo,
                      tab.key === 'proposte' ? (nomeOperatore(item.operatore) ? `di ${nomeOperatore(item.operatore)}` : 'Nessun operatore collegato') : '',
                      item.comune,
                      tab.key === 'operatori' && proposteDi(item.id) ? `${proposteDi(item.id) === 1 ? '1 proposta' : `${proposteDi(item.id)} proposte`}` : '',
                    ].filter(Boolean).join(' · ')}
                  </p>
                  <p className="admin-tags">
                    {inHome.has(item.id) ? <span className="admin-tag admin-tag--home">In home</span> : null}
                    {item.evidenza ? <span className="admin-tag admin-tag--seal">In evidenza</span> : null}
                    {item.vetrina ? <span className="admin-tag admin-tag--seal">In vetrina</span> : null}
                    {item.promossa ? <span className="admin-tag admin-tag--seal">In evidenza nel Marketplace</span> : null}
                    {past ? <span className="admin-tag">{tab.key === 'opportunita' ? 'Scaduta' : 'Passato'}</span> : null}
                    {item.esempio ? <span className="admin-tag">Esempio, visibile solo con ?anteprima</span> : null}
                    {item.attivo === false ? <span className="admin-tag">Disattivato, non compare sul sito</span> : null}
                  </p>
                </div>
                <div className="admin-row__actions">
                  {tab.key === 'eventi' && !item.esempio ? (
                    <button type="button" className="btn" disabled={past && !item.evidenza}
                      onClick={() => update(item, { evidenza: !item.evidenza }, item.evidenza ? 'Evidenza tolta.' : 'Evento messo in evidenza.')}>
                      {item.evidenza ? 'Togli evidenza' : 'Metti in evidenza'}
                    </button>
                  ) : null}
                  {tab.key === 'operatori' && !item.esempio && item.attivo !== false ? (
                    <button type="button" className="btn" disabled={!item.vetrina && vetrina >= MAX_VETRINA}
                      title={!item.vetrina && vetrina >= MAX_VETRINA ? `Vetrina piena: togli prima un operatore (massimo ${MAX_VETRINA})` : undefined}
                      onClick={() => update(item, { vetrina: !item.vetrina }, item.vetrina ? 'Tolto dalla vetrina.' : 'Aggiunto alla vetrina.')}>
                      {item.vetrina ? 'Togli dalla vetrina' : 'Metti in vetrina'}
                    </button>
                  ) : null}
                  {tab.key === 'proposte' && !item.esempio ? (
                    <button type="button" className="btn" disabled={!item.promossa && promosse >= MAX_PROMOSSE}
                      title={!item.promossa && promosse >= MAX_PROMOSSE ? `Evidenza piena: togli prima una proposta (massimo ${MAX_PROMOSSE})` : undefined}
                      onClick={() => update(item, { promossa: !item.promossa }, item.promossa ? 'Tolta dall’evidenza.' : 'Messa in evidenza nel Marketplace.')}>
                      {item.promossa ? 'Togli evidenza' : 'Metti in evidenza'}
                    </button>
                  ) : null}
                  {tab.key === 'operatori' && !item.esempio ? (
                    <button type="button" className="btn" onClick={() => toggleAttivo(item)}>{item.attivo === false ? 'Riattiva' : 'Disattiva'}</button>
                  ) : null}
                  {item.attivo === false ? null : (
                    <a className="btn" href={`/${tab.area}/${item.id}${item.esempio ? '?anteprima' : ''}`} target="_blank" rel="noopener">Apri pagina</a>
                  )}
                  <button type="button" className="btn" onClick={() => onEdit(item)}>Modifica</button>
                  <button type="button" className="btn admin-danger" onClick={() => remove(item)}>Elimina</button>
                </div>
              </li>
            );
          })}
        </ul>
      ) : (
        <p className="admin-empty">Nessun contenuto: aggiungi il primo con il pulsante qui sopra.</p>
      )}
    </>
  );
}

function Editor({ supabase, tab, item, items, data, onCancel, onSaved }) {
  const [form, setForm] = useState(() => toForm(tab, item || {}));
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);
  const set = (name, v) => setForm((f) => ({ ...f, [name]: v }));
  // Foto caricate in questo modulo: se non finiscono nella scheda, i file vanno cancellati.
  const uploaded = useRef([]);
  const field = imagesField(tab);

  // I file escono dal bucket solo dopo il salvataggio: finché non si salva, Annulla riporta la scheda com'era.
  async function submit(e) {
    e.preventDefault();
    setBusy(true);
    setError('');
    const row = toRow(tab, form);
    const id = item ? item.id : uniqueId(row[tab.titleField], items);
    const query = item
      ? supabase.from(tab.key).update(row).eq('id', id).select()
      : supabase.from(tab.key).insert({ id, ...row }).select();
    const { data, error: err } = await query;
    if (err || !data?.length) {
      setError(err?.message || 'Salvataggio non riuscito: controlla di avere i permessi.');
      setBusy(false);
      return;
    }
    const saved = item ? 'Modifiche salvate. Sono già online.' : `Scheda creata: /${tab.area}/${id}`;
    const kept = field ? row[field.name] : [];
    const dropped = field ? notShared(data, [...(item?.[field.name] || []), ...uploaded.current].filter((u) => !kept.includes(u)), tab.key, id) : [];
    if (await removeFiles(supabase, dropped)) await onSaved(saved);
    else await onSaved(`${saved} Le foto rimosse però sono rimaste online: eliminale dallo Storage di Supabase.`, true);
  }

  async function cancel() {
    setBusy(true);
    await removeFiles(supabase, uploaded.current);
    onCancel();
  }

  return (
    <form className="admin-form" onSubmit={submit}>
      <div className="admin-head">
        <h1>{item ? item[tab.titleField] : `Nuova scheda: ${tab.singular}`}</h1>
      </div>
      {tab.fields.map((f, n) => {
        if (f.section) return <h2 key={`s-${n}`} className="admin-form__section">{f.section}</h2>;
        if (f.type === 'geocode') return <Geocode key="geocode" form={form} set={set} />;
        return <Field key={f.name} supabase={supabase} tab={tab} field={f} data={data} value={form[f.name]} onChange={(v) => set(f.name, v)} alt={form.alt} onAlt={(v) => set('alt', v)} onUploaded={(urls) => uploaded.current.push(...urls)} setError={setError} />;
      })}
      {error ? <p className="admin-error" role="alert">{error}</p> : null}
      <div className="admin-form__actions">
        <button type="submit" className="btn btn--primary" disabled={busy}>{busy ? 'Salvataggio…' : 'Salva'}</button>
        <button type="button" className="btn" onClick={cancel} disabled={busy}>Annulla</button>
      </div>
    </form>
  );
}

// Dall'indirizzo alla posizione sulla mappa con OpenStreetMap (Nominatim): il team non deve cercare le coordinate a mano.
// Parte solo col pulsante, una richiesta alla volta, come chiedono le regole d'uso del servizio.
function Geocode({ form, set }) {
  const [state, setState] = useState({ busy: false, text: '', error: false });
  const [mapsLink, setMapsLink] = useState('');
  const linkId = useId();
  const query =[form.indirizzo, form.comune].map((s) => String(s || '').trim()).filter(Boolean).join(', ');
  const hasPos = form.lat !== '' && form.lon !== '';

  async function find() {
    setState({ busy: true, text: 'Ricerca…', error: false });
    try {
      const url = `https://nominatim.openstreetmap.org/search?format=jsonv2&limit=1&countrycodes=it&accept-language=it&q=${encodeURIComponent(`${query}, Sicilia`)}`;
      const res = await fetch(url, { headers: { Accept: 'application/json' } });
      const [hit] = res.ok ? await res.json() : [];
      if (!hit) { setState({ busy: false, error: true, text: 'Indirizzo non trovato. Controlla via e comune, oppure inserisci le coordinate a mano: su Google Maps, tasto destro sul punto e clic sui numeri per copiarli (il primo è la latitudine).' }); return; }
      set('lat', String(Number(hit.lat).toFixed(6)));
      set('lon', String(Number(hit.lon).toFixed(6)));
      setState({ busy: false, error: false, text: `Trovato: ${hit.display_name}. Controlla che il punto sia giusto con “Vedi sulla mappa”.` });
    } catch {
      setState({ busy: false, error: true, text: 'Ricerca non riuscita: riprova tra poco o inserisci le coordinate a mano.' });
    }
  }

  function fromLink() {
    const link = mapsLink.trim();
    if (/^https?:\/\/(maps\.app\.goo\.gl|goo\.gl)\//i.test(link)) {
      setState({ busy: false, error: true, text: 'Questo è un link breve (maps.app.goo.gl) e non contiene la posizione. Aprilo nel browser, aspetta che si carichi la mappa e copia l’indirizzo completo dalla barra in alto (inizia con https://www.google.com/maps/…).' });
      return;
    }
    const pos = coordsFromMapsLink(link);
    if (!pos) { setState({ busy: false, error: true, text: 'Nel link non ho trovato la posizione. Copia l’indirizzo completo dalla barra del browser con la scheda del locale aperta su Google Maps.' }); return; }
    set('lat', pos.lat.toFixed(6));
    set('lon', pos.lon.toFixed(6));
    setMapsLink('');
    setState({ busy: false, error: false, text: 'Posizione presa dal link. Controlla che il punto sia giusto con “Vedi sulla mappa”.' });
  }

  return (
    <div className="field admin-geo">
      <p className="admin-geo__label">Posizione sulla mappa</p>
      <div className="admin-geo__actions">
        <button type="button" className="btn" onClick={find} disabled={!query || state.busy}>{hasPos ? 'Ricalcola dalla via' : 'Trova dalla via e dal comune'}</button>
        {hasPos ? <a className="link" href={`https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(`${form.lat},${form.lon}`)}`} target="_blank" rel="noopener">Vedi sulla mappa</a> : null}
      </div>
      <label htmlFor={linkId} className="admin-geo__label">Oppure incolla il link di Google Maps</label>
      <div className="admin-geo__actions">
        <input id={linkId} type="url" inputMode="url" placeholder="https://www.google.com/maps/place/…" value={mapsLink} onChange={(e) => setMapsLink(e.target.value)} onKeyDown={(e) => { if (e.key === 'Enter') { e.preventDefault(); if (mapsLink.trim()) fromLink(); } }} style={{ flex: '1 1 18rem', minWidth: 0 }} />
        <button type="button" className="btn" onClick={fromLink} disabled={!mapsLink.trim()}>Usa il link</button>
      </div>
      <p className={state.error ? 'admin-error' : 'admin-hint'} role="status">{state.text || (query ? 'Compila via e comune, poi premi il pulsante: latitudine e longitudine si riempiono da sole. Se non hai la via, apri il locale su Google Maps e incolla qui l’indirizzo della pagina.' : 'Scrivi indirizzo e comune, oppure apri il locale su Google Maps e incolla qui l’indirizzo della pagina.')}</p>
    </div>
  );
}

// Latitudine e longitudine da un link di Google Maps (o da "37.12, 14.73" incollato a mano).
// Ordine: punto esatto del locale (!3d…!4d…), poi parametri q/query/ll/center/destination, poi il centro della mappa (@lat,lon).
function coordsFromMapsLink(text) {
  let s = String(text || '').trim();
  try { s = decodeURIComponent(s); } catch { /* link già decodificato o con % sparsi */ }
  const num = '(-?\\d{1,3}(?:\\.\\d+)?)';
  const patterns = [
    new RegExp(`!3d${num}!4d${num}`),
    new RegExp(`[?&](?:q|query|ll|center|destination|daddr|sll)=(?:loc:)?${num}\\s*,\\s*${num}`),
    new RegExp(`@${num},${num}`),
    new RegExp(`^${num}\\s*,\\s*${num}$`),
  ];
  for (const re of patterns) {
    const m = s.match(re);
    if (!m) continue;
    const lat = Number(m[1]), lon = Number(m[2]);
    if (Number.isFinite(lat) && Number.isFinite(lon) && Math.abs(lat) <= 90 && Math.abs(lon) <= 180) return { lat, lon };
  }
  return null;
}

function Field({ supabase, tab, field, data, value: v, onChange, alt, onAlt, onUploaded, setError }) {
  const id = useId();
  const hintId = field.hint ? `${id}-h` : undefined;
  const common = { id, name: field.name, required: field.required, 'aria-describedby': hintId };
  const label = <label htmlFor={id}>{field.label}{field.required ? ' *' : ''}</label>;
  const hint = field.hint ? <p className="admin-hint" id={hintId}>{field.hint}</p> : null;

  if (field.type === 'images') return <Images supabase={supabase} tab={tab} field={field} id={id} value={v} onChange={onChange} alt={alt} onAlt={onAlt} onUploaded={onUploaded} setError={setError} />;
  if (field.type === 'stops') return <Stops value={v} onChange={onChange} />;

  let control;
  if (field.type === 'textarea') {
    control = <textarea {...common} rows={field.rows} value={v} onChange={(e) => onChange(e.target.value)} />;
  } else if (field.type === 'list') {
    return (
      <div className="field">
        {label}
        <textarea {...common} rows={4} value={v} onChange={(e) => onChange(e.target.value)} aria-describedby={`${id}-h`} />
        <p className="admin-hint" id={`${id}-h`}>{field.hint || 'Una voce per riga.'}</p>
      </div>
    );
  } else if (field.type === 'select') {
    const options = (typeof field.options === 'function' ? field.options(data || {}) : field.options).map((o) => (typeof o === 'string' ? { value: o, label: o } : o));
    // Un valore salvato che non è più tra le opzioni resta visibile, invece di sparire al primo salvataggio.
    if (v && !options.some((o) => o.value === v)) options.push({ value: v, label: `${v} (non più in elenco)` });
    control = (
      <select {...common} value={v} onChange={(e) => onChange(e.target.value)}>
        <option value="">{field.required ? 'Scegli…' : 'Nessuno'}</option>
        {options.map((o) => <option key={o.value} value={o.value}>{o.label}</option>)}
      </select>
    );
  } else {
    control = (
      <>
        <input {...common} type={field.type || 'text'} step={field.type === 'number' ? 'any' : undefined} list={field.suggestions ? `${id}-l` : undefined} value={v} onChange={(e) => onChange(e.target.value)} />
        {field.suggestions ? <datalist id={`${id}-l`}>{field.suggestions.map((s) => <option key={s} value={s} />)}</datalist> : null}
      </>
    );
  }
  return <div className="field">{label}{control}{hint}</div>;
}

// Tappe di un itinerario, in ordine: nome, luogo per la mappa, sosta e descrizione. Si aggiungono, spostano e tolgono.
const EMPTY_STOP = { nome: '', luogo: '', sosta: '', testo: '' };

function Stops({ value: stops, onChange }) {
  const id = useId();
  const set = (n, key, x) => onChange(stops.map((s, i) => (i === n ? { ...s, [key]: x } : s)));
  const move = (n, d) => { const next = [...stops]; [next[n], next[n + d]] = [next[n + d], next[n]]; onChange(next); };
  const remove = (n) => onChange(stops.filter((_, i) => i !== n));

  return (
    <div className="field admin-stops">
      <p className="admin-hint">Le tappe in ordine di percorso. Il luogo serve alla mappa: scrivilo come lo cercheresti su Google Maps, con il comune (es. Duomo di San Giorgio, Modica). Senza nome una tappa non si salva.</p>
      {stops.length ? (
        <ol className="admin-stops__list">
          {stops.map((s, n) => (
            <li key={n} className="admin-stop">
              <p className="admin-stop__head">Tappa {n + 1}</p>
              <div className="field"><label htmlFor={`${id}-${n}-nome`}>Nome *</label><input id={`${id}-${n}-nome`} value={s.nome} onChange={(e) => set(n, 'nome', e.target.value)} /></div>
              <div className="field"><label htmlFor={`${id}-${n}-luogo`}>Luogo per la mappa</label><input id={`${id}-${n}-luogo`} value={s.luogo} onChange={(e) => set(n, 'luogo', e.target.value)} placeholder="Es. Castello dei Principi di Biscari, Acate" /></div>
              <div className="field"><label htmlFor={`${id}-${n}-sosta`}>Sosta</label><input id={`${id}-${n}-sosta`} value={s.sosta} onChange={(e) => set(n, 'sosta', e.target.value)} placeholder="Es. 30 minuti" /></div>
              <div className="field"><label htmlFor={`${id}-${n}-testo`}>Cosa vedere e fare</label><textarea id={`${id}-${n}-testo`} rows={3} value={s.testo} onChange={(e) => set(n, 'testo', e.target.value)} /></div>
              <div className="admin-stop__actions">
                <button type="button" className="btn" onClick={() => move(n, -1)} disabled={n === 0}>Su</button>
                <button type="button" className="btn" onClick={() => move(n, 1)} disabled={n === stops.length - 1}>Giù</button>
                <button type="button" className="btn" onClick={() => remove(n)}>Togli la tappa</button>
              </div>
            </li>
          ))}
        </ol>
      ) : null}
      <button type="button" className="btn" onClick={() => onChange([...stops, { ...EMPTY_STOP }])}>Aggiungi una tappa</button>
    </div>
  );
}

function Images({ supabase, tab, field, id, value: urls, onChange, alt, onAlt, onUploaded, setError }) {
  const [busy, setBusy] = useState(false);

  async function upload(e) {
    const files = [...e.target.files];
    e.target.value = '';
    setError('');
    const bad = files.find((f) => !IMAGE_TYPES.includes(f.type) || f.size > MAX_ORIGINALE_MB * MB);
    if (bad) { setError(`“${bad.name}”: servono JPG, PNG o WebP fino a ${MAX_ORIGINALE_MB} MB.`); return; }
    setBusy(true);
    const added = [];
    for (const file of files) {
      const foto = await comprimiFoto(file);
      if (foto.size > MAX_FOTO_MB * MB) { setError(`“${file.name}”: anche ridotta supera ${MAX_FOTO_MB} MB, prova con una foto più leggera.`); break; }
      const path = `${tab.key}/${crypto.randomUUID()}.${foto.type.split('/')[1]}`;
      const { error } = await supabase.storage.from('media').upload(path, foto, { contentType: foto.type, cacheControl: CACHE_FOTO });
      if (error) { setError(`Caricamento di “${file.name}” non riuscito: ${error.message}`); break; }
      added.push(supabase.storage.from('media').getPublicUrl(path).data.publicUrl);
    }
    onUploaded(added);
    onChange([...urls, ...added]);
    setBusy(false);
  }

  return (
    <div className="field">
      <label htmlFor={id}>{field.label}</label>
      {urls.length ? (
        <ul className="admin-images">
          {urls.map((u, n) => (
            <li key={u}>
              <img src={u} alt="" width="160" height="120" />
              <label htmlFor={`${id}-alt-${n}`}>Cosa mostra la foto</label>
              <input id={`${id}-alt-${n}`} type="text" value={alt[u] || ''} onChange={(e) => onAlt({ ...alt, [u]: e.target.value })} />
              <button type="button" className="link admin-linkbtn" onClick={() => onChange(urls.filter((x) => x !== u))}>Rimuovi</button>
            </li>
          ))}
        </ul>
      ) : null}
      <input id={id} type="file" accept={IMAGE_TYPES.join(',')} multiple disabled={busy} onChange={upload} />
      <p className="admin-hint" role="status">{busy ? 'Riduzione e caricamento…' : `JPG, PNG o WebP fino a ${MAX_ORIGINALE_MB} MB: vengono ridotte a ${LATO_MAX} px prima del caricamento. La prima va in alto nella pagina dedicata, le altre sotto il testo.`}</p>
    </div>
  );
}
