// Modello dei contenuti, campo per campo come nel documento di specifica.
// Un'area del sito per collezione, un file JSON per collezione in /content; gli stessi campi diventeranno i tipi del CMS.
export const areas = {
  territorio: {
    collection: 'luoghi',
    area: 'Territorio',
    title: 'Territorio',
    lead: 'Luoghi, attrattori, itinerari, eventi e contenuti utili.',
    description: 'Luoghi, attrattori, itinerari, eventi e contenuti utili del territorio ibleo.',
    titleField: 'nome',
    kicker: 'categoria',
    cardMeta: [],
    detail: [],
    empty: ['Le schede del territorio sono in preparazione.', 'Qui troverai luoghi, attrattori, itinerari, eventi e contenuti utili.'],
  },
  lavoro: {
    collection: 'opportunita',
    area: 'Lavoro & Competenze',
    title: 'Lavoro & Competenze',
    lead: 'Opportunità formative e lavorative: la Job Board del territorio.',
    description: 'Opportunità formative e lavorative per il territorio ibleo: la Job Board di HUB 4.0 Ibleo.',
    filter: { field: 'tipo', label: 'Tipo di opportunità', all: 'Tutte', options: ['Lavoro', 'Formazione', 'Bando'] },
    titleField: 'titolo',
    kicker: 'tipo',
    sort: (a, b) => String(a.scadenza || '9999').localeCompare(String(b.scadenza || '9999')),
    cardMeta: [['Proponente', 'proponente'], ['Scadenza', 'scadenza', 'date']],
    detail: [['Soggetto proponente', 'proponente'], ['Luogo', 'luogo'], ['Scadenza', 'scadenza', 'date']],
    cta: { title: 'Come candidarsi', rows: [['Contatto', 'contatto']] },
    action: { field: 'link', label: 'Candidati' },
    empty: ['Le prime opportunità sono in arrivo.', 'Ogni opportunità avrà scadenza, soggetto proponente e link o contatto per candidarsi.'],
  },
  marketplace: {
    collection: 'operatori',
    area: 'Marketplace',
    title: 'Marketplace',
    lead: 'Operatori, attività, esperienze e pacchetti territoriali. Nessuna vendita o pagamento online: per informazioni si contatta direttamente l’operatore.',
    description: 'Operatori, attività, esperienze e pacchetti territoriali del territorio ibleo, con schede descrittive e contatti.',
    filter: { field: 'categoria', label: 'Categoria', all: 'Tutte le categorie', options: ['Operatori turistici', 'Operatori culturali', 'Aziende agricole', 'Artigiani', 'Commercianti', 'Servizi'] },
    titleField: 'nome',
    kicker: 'categoria',
    cardMeta: [],
    detail: [['Servizi, prodotti ed esperienze', 'servizi'], ['Pacchetti e proposte territoriali', 'pacchetti']],
    cta: { title: 'Contatti', rows: [['Indirizzo', 'indirizzo'], ['Telefono', 'telefono'], ['Email', 'email'], ['Sito web', 'sito'], ['Social', 'social']] },
    map: true,
    action: { field: 'link', label: 'Richiedi informazioni' },
    empty: ['Le schede degli operatori sono in preparazione.', 'Ogni operatore avrà la sua scheda con descrizione, immagini, servizi, contatti e link.'],
  },
  eventi: {
    collection: 'eventi',
    area: 'Eventi e Hackathon',
    title: 'Eventi e Hackathon',
    lead: 'Gli appuntamenti del progetto, con data, luogo e iscrizione.',
    description: 'Eventi e Hackathon di HUB 4.0 Ibleo: data, luogo, descrizione e iscrizione.',
    titleField: 'titolo',
    kicker: 'tipo',
    sort: (a, b) => String(a.data || '9999').localeCompare(String(b.data || '9999')),
    cardMeta: [['Data', 'data', 'date'], ['Luogo', 'luogo']],
    detail: [['Data', 'data', 'date'], ['Luogo', 'luogo']],
    cta: { title: 'Come iscriversi', text: 'iscrizione', rows: [['Contatto', 'contatto']] },
    action: { field: 'link', label: 'Iscriviti' },
    empty: ['Il calendario è in preparazione.', 'Qui troverai eventi e Hackathon con data, luogo e modalità di iscrizione.'],
  },
  news: {
    collection: 'news',
    area: 'News',
    title: 'News',
    lead: 'Aggiornamenti sul progetto.',
    description: 'News e aggiornamenti su HUB 4.0 Ibleo.',
    titleField: 'titolo',
    sort: (a, b) => String(b.data || '').localeCompare(String(a.data || '')),
    cardMeta: [['Pubblicata', 'data', 'date']],
    detail: [['Pubblicata', 'data', 'date']],
    empty: ['Ancora nessun aggiornamento.', 'Le news sul progetto verranno pubblicate qui.'],
  },
};

// Le richieste di dati del pre-rendering arrivano come /territorio.data: il suffisso va tolto.
export const areaFromPath = (pathname) => pathname.replace(/\.data$/, '').split('/').filter(Boolean)[0];

const fmt = new Intl.DateTimeFormat('it-IT', { day: 'numeric', month: 'long', year: 'numeric', timeZone: 'Europe/Rome' });
export function value(item, field, kind) {
  const v = item[field];
  if (v == null || v === '' || (Array.isArray(v) && !v.length)) return '';
  if (kind === 'date') { const d = new Date(v); return isNaN(d) ? String(v) : fmt.format(d); }
  return Array.isArray(v) ? v.join(', ') : String(v);
}

// Data di oggi a Roma come AAAA-MM-GG, confrontabile con i campi data dei contenuti.
export const oggi = (d = new Date()) => new Intl.DateTimeFormat('en-CA', { timeZone: 'Europe/Rome' }).format(d);

export function safeUrl(u) {
  if (!u) return null;
  try { const url = new URL(u, 'https://hub40ibleo.invalid'); return ['http:', 'https:', 'mailto:', 'tel:'].includes(url.protocol) ? u : null; } catch { return null; }
}

export const images = (item) => (item.foto || item.immagini || []).map(safeUrl).filter(Boolean);

// Descrizione di una foto, scritta nel pannello admin.
export const altOf = (item, src) => item.alt?.[src] || '';

export const pageTitle = (t) => (t ? `${t}, HUB 4.0 Ibleo` : 'HUB 4.0 Ibleo, il punto d’incontro dell’eccellenza');
