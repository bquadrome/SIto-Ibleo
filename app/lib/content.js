// Contenuti gestiti dal pannello admin: letti da Supabase sia al build sia nel browser.
// Le altre collezioni (faq) restano nei file JSON.
export const LIVE = ['opportunita', 'eventi', 'operatori', 'news', 'proposte', 'itinerari'];

const url = import.meta.env.VITE_SUPABASE_URL;
const key = import.meta.env.VITE_SUPABASE_PUBLISHABLE_KEY;
export const hasBackend = Boolean(url && key);
export const isLive = (name) => hasBackend && LIVE.includes(name);

// Il resto del sito tratta i campi assenti come vuoti: un lat null diventerebbe 0 sulla mappa.
const clean = (row) => Object.fromEntries(Object.entries(row).filter(([, v]) => v !== null && v !== ''));

// Schede disattivate dal pannello (attivo = false): restano nel database ma il sito non le mostra da nessuna parte.
export const pubblica = (row) => row.attivo !== false;

export async function fetchCollection(name) {
  const res = await fetch(`${url}/rest/v1/${name}?select=*&order=created_at,id`, { headers: { apikey: key } });
  if (!res.ok) throw new Error(`Lettura di ${name} non riuscita (${res.status})`);
  return (await res.json()).filter(pubblica).map(clean);
}
