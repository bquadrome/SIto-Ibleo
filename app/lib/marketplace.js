// Marketplace: operatori ed esperienze/pacchetti (tabella proposte). Costanti, filtri e regole condivise
// dalle pagine pubbliche e dal pannello admin.
import { areas, safeUrl } from './collections.js';
import { fetchCollection, isLive } from './content.js';

export const CATEGORIE = areas.marketplace.filter.options;
export const TIPI = areas.esperienze.filter.options;
export const TEMI = ['Enogastronomia', 'Natura e outdoor', 'Arte e cultura', 'Artigianato', 'Mare', 'Tradizioni ed eventi'];
// Suggerimenti per il campo comune nel pannello: si può scrivere anche un comune fuori elenco.
export const COMUNI = ['Acate', 'Chiaramonte Gulfi', 'Comiso', 'Giarratana', 'Ispica', 'Modica', 'Monterosso Almo', 'Pozzallo', 'Ragusa', 'Santa Croce Camerina', 'Scicli', 'Vittoria'];
export const MAX_PROMOSSE = 6;

export const plural = (n, one, many) => (n === 1 ? `1 ${one}` : `${n} ${many}`);

// Ricerca senza accenti né maiuscole su più campi, liste comprese.
const norm = (s) => String(s ?? '').normalize('NFD').replace(/[̀-ͯ]/g, '').toLowerCase();
export function matches(item, q, fields) {
  const needle = norm(q).trim();
  if (!needle) return true;
  return fields.some((f) => norm(Array.isArray(item[f]) ? item[f].join(' ') : item[f]).includes(needle));
}

export const comuniOf = (items) => [...new Set(items.map((i) => i.comune).filter(Boolean))].sort((a, b) => a.localeCompare(b, 'it'));

export const visibili = (items, preview) => items.filter((i) => preview || !i.esempio);

// In evidenza nel Marketplace: le proposte promosse, massimo sei.
export const promosse = (proposte, preview = false) => visibili(proposte, preview).filter((p) => p.promossa).sort(areas.esperienze.sort).slice(0, MAX_PROMOSSE);

export const proposteDi = (proposte, operatoreId, preview = false) => visibili(proposte, preview).filter((p) => p.operatore === operatoreId).sort(areas.esperienze.sort);

export const operatoreDi = (operatori, proposta) => operatori.find((o) => o.id === proposta.operatore) || null;

// Nome leggibile di un profilo social dal suo indirizzo.
const SOCIAL = [['instagram.com', 'Instagram'], ['facebook.com', 'Facebook'], ['fb.com', 'Facebook'], ['tiktok.com', 'TikTok'], ['linkedin.com', 'LinkedIn'], ['youtube.com', 'YouTube'], ['youtu.be', 'YouTube'], ['x.com', 'X'], ['twitter.com', 'X'], ['tripadvisor.', 'Tripadvisor'], ['wa.me', 'WhatsApp']];
export function socialLinks(item) {
  const list = Array.isArray(item.social) ? item.social : item.social ? [item.social] : [];
  return list.map((u) => {
    const href = safeUrl(u);
    if (!href) return null;
    let host = '';
    try { host = new URL(href).hostname.replace(/^www\./, ''); } catch { /* indirizzo relativo */ }
    const label = SOCIAL.find(([h]) => host.includes(h))?.[1] || host || u;
    return { href, label };
  }).filter(Boolean);
}

// Nel browser operatori e proposte si aggiornano da Supabase; se non risponde restano quelli del build.
export async function fetchMarket(serverLoader) {
  if (!isLive('operatori') || !isLive('proposte')) return serverLoader();
  try {
    const [operatori, proposte] = await Promise.all([fetchCollection('operatori'), fetchCollection('proposte')]);
    return { operatori, proposte };
  } catch {
    return serverLoader();
  }
}
