// Cosa va in home: le stesse regole per la pagina e per i segnalini "In home" del pannello admin.
const prossimi = (items, field, today, preview) => items
  .filter((i) => (preview || !i.esempio) && i[field] && i[field] >= today)
  .sort((a, b) => a[field].localeCompare(b[field]));

// Le quattro opportunità con la scadenza più vicina, ancora aperte.
export const homeOpportunita = (items, today, preview = false) => prossimi(items, 'scadenza', today, preview).slice(0, 4);

// L'evento scelto in evidenza, se non è passato, e i tre più vicini esclusa l'evidenza.
export function homeEventi(items, today, preview = false) {
  const all = prossimi(items, 'data', today, preview);
  const evidenza = all.find((e) => e.evidenza);
  return { evidenza, altri: all.filter((e) => e !== evidenza).slice(0, 3) };
}

// Solo gli operatori scelti per la vetrina, massimo quattro.
export const homeOperatori = (items, preview = false) => items.filter((o) => o.vetrina && (preview || !o.esempio)).slice(0, 4);

// Le tre news più recenti.
export const homeNews = (items, preview = false) => items
  .filter((n) => preview || !n.esempio)
  .sort((a, b) => String(b.data || '').localeCompare(String(a.data || '')))
  .slice(0, 3);
