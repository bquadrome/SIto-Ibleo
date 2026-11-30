// Modello dei contenuti, campo per campo come nel documento di specifica.
// Un'area del sito per collezione, un file JSON per collezione in /content; gli stessi campi diventeranno i tipi del CMS.
export const areas = {
  // Itinerari: elenco in /itinerari (fuori dall'header), i 4 più recenti nella pagina Esperienze.
  itinerari: {
    collection: 'itinerari',
    area: 'Itinerari',
    title: 'Itinerari',
    lead: 'Percorsi per scoprire Acate e l’area iblea tappa dopo tappa, tra borghi, natura, cantine e luoghi della cultura.',
    description: 'Itinerari nel territorio ibleo, da Acate all’area di Ragusa: il percorso tappa per tappa, con mappa, durata e distanza.',
    titleField: 'titolo',
    kicker: 'durata',
    // Dal più recente.
    sort: (a, b) => String(b.created_at || '').localeCompare(String(a.created_at || '')),
    // Card e pagina dedicata hanno componenti propri (ItineraryCard, routes/itinerario.jsx).
    empty: ['I primi itinerari sono in arrivo.', 'Qui troverai percorsi con durata, punto di partenza e tappe.'],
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
  // Marketplace ed Esperienze hanno pagine proprie (routes/marketplace.jsx, esperienze.jsx, operatore.jsx, proposta.jsx):
  // qui restano i testi, le categorie e l'ordinamento usati anche dal pannello admin.
  marketplace: {
    collection: 'operatori',
    area: 'Marketplace',
    title: 'Marketplace',
    lead: 'Operatori, attività, esperienze e pacchetti territoriali. Nessuna vendita o pagamento online: per informazioni si contatta direttamente l’operatore.',
    description: 'Operatori, attività, esperienze e pacchetti territoriali del territorio ibleo, con schede descrittive e contatti.',
    // Le categorie del censimento del team (un foglio ciascuna nel file Excel degli operatori).
    filter: { field: 'categoria', label: 'Categoria', all: 'Tutte', options: ['Attività ricettive', 'Enogastronomia', 'Attività ricreative', 'Tour operator', 'Pro loco e consorzi'] },
    titleField: 'nome',
    kicker: 'categoria',
    empty: ['Le schede degli operatori sono in preparazione.', 'Ogni operatore avrà la sua scheda con descrizione, immagini, servizi, esperienze, contatti e posizione.'],
  },
  esperienze: {
    collection: 'proposte',
    area: 'Esperienze',
    title: 'Esperienze',
    lead: 'Itinerari, esperienze e pacchetti per vivere Acate e l’area iblea, con chi la conosce meglio.',
    description: 'Itinerari, esperienze e pacchetti nel territorio ibleo: visite, degustazioni, laboratori e percorsi proposti dagli operatori locali.',
    // La pagina ha tre sezioni: itinerari, esperienze e pacchetti, territorio. Questi sono i testi della seconda.
    sectionTitle: 'Esperienze e pacchetti',
    sectionLead: 'Visite, degustazioni, laboratori e proposte di più giorni curate dagli operatori del territorio. Si prenota direttamente con chi le organizza.',
    filter: { field: 'tipo', label: 'Tipo', all: 'Tutte', options: ['Esperienza', 'Pacchetto'] },
    titleField: 'titolo',
    kicker: 'tipo',
    // Le promosse per prime, poi in ordine alfabetico.
    sort: (a, b) => Number(Boolean(b.promossa)) - Number(Boolean(a.promossa)) || String(a.titolo).localeCompare(String(b.titolo), 'it'),
    empty: ['Le prime esperienze sono in arrivo.', 'Qui troverai visite, degustazioni, laboratori e pacchetti di più giorni proposti dagli operatori.'],
  },
  eventi: {
    collection: 'eventi',
    area: 'Hackathon',
    title: 'Hackathon',
    lead: 'L’Hackathon digitale di HUB 4.0 Ibleo: data, luogo e come iscriversi.',
    description: 'Hackathon di HUB 4.0 Ibleo: data, luogo, descrizione e iscrizione.',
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

// Le richieste di dati del pre-rendering arrivano come /lavoro.data: il suffisso va tolto.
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

export const pageTitle = (t) => (t ? `${t}, HUB 4.0 Ibleo` : 'HUB 4.0 Ibleo: giovani, turismo e cultura a Ragusa e Acate');
