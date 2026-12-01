import { readFileSync, writeFileSync } from 'node:fs';
import { loadEnv } from 'vite';

// Sito statico: ogni pagina e ogni scheda viene pre-renderizzata in HTML al build.
// Le schede create dopo il build arrivano da Supabase nel browser, tramite 404.html, finché un nuovo build non le include.
const areas = { itinerari: 'itinerari', marketplace: 'operatori', esperienze: 'proposte', lavoro: 'opportunita', eventi: 'eventi', news: 'news' };
const live = ['opportunita', 'eventi', 'operatori', 'news', 'proposte', 'itinerari'];
const client = 'build/client';

const env = () => loadEnv('production', process.cwd(), 'VITE_');

async function rows(name) {
  const { VITE_SUPABASE_URL: url, VITE_SUPABASE_PUBLISHABLE_KEY: key } = env();
  if (!url || !key || !live.includes(name)) return JSON.parse(readFileSync(`content/${name}.json`, 'utf8'));
  const res = await fetch(`${url}/rest/v1/${name}?select=*`, { headers: { apikey: key } });
  if (!res.ok) throw new Error(`Lettura di ${name} non riuscita (${res.status})`);
  return (await res.json()).filter((row) => row.attivo !== false); // disattivate: niente pagina né sitemap
}

const schede = async () => (await Promise.all(Object.entries(areas).map(async ([path, name]) => (await rows(name)).map((item) => ({ path: `/${path}/${item.id}`, item }))))).flat();

// Nella sitemap solo ciò che deve finire su Google: niente esempi, niente opportunità scadute.
async function writeSitemap(site) {
  const today = new Intl.DateTimeFormat('en-CA', { timeZone: 'Europe/Rome' }).format(new Date());
  const pagine = (await schede()).filter(({ item }) => !item.esempio && !(item.scadenza && item.scadenza < today)).map((s) => s.path);
  const urls = ['/', '/progetto', '/community', '/hackathon', '/contatti', ...Object.keys(areas).map((a) => `/${a}`), ...pagine];
  const body = urls.map((u) => `  <url><loc>${site}${encodeURI(u === '/' ? '/' : u)}</loc></url>`).join('\n');
  writeFileSync(`${client}/sitemap.xml`, `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${body}\n</urlset>\n`);
}

export default {
  ssr: false,
  async prerender({ getStaticPaths }) {
    const paths = (await schede()).map((s) => s.path);
    // Con ssr:false ogni rotta con loader deve avere almeno una pagina pre-renderizzata, altrimenti il build si ferma.
    // Una sezione ancora senza schede (es. itinerari appena creati) prende una pagina segnaposto: “Scheda non trovata”,
    // noindex e fuori dalla sitemap. Le schede vere arrivano col build successivo.
    const vuote = Object.keys(areas).filter((a) => !paths.some((p) => p.startsWith(`/${a}/`))).map((a) => `/${a}/vuoto`); // non “_”: _.data è il nome dei dati della pagina indice
    return [...getStaticPaths(), ...paths, ...vuote];
  },
  async buildEnd() {
    const site = (env().VITE_SITE_URL || '').replace(/\/+$/, '');

    // Gli hosting statici servono 404.html con stato 404: gli indirizzi inesistenti non diventano pagine vuote per Google.
    // Le schede appena create si aprono lo stesso nel browser. Il noindex vale anche se un hosting serve il fallback con stato 200.
    const fallback = readFileSync(`${client}/__spa-fallback.html`, 'utf8').replace('<head>', '<head><meta name="robots" content="noindex"/>');
    writeFileSync(`${client}/__spa-fallback.html`, fallback);
    writeFileSync(`${client}/404.html`, fallback);

    writeFileSync(`${client}/robots.txt`, `User-agent: *\nAllow: /\nDisallow: /*.data$\n${site ? `\nSitemap: ${site}/sitemap.xml\n` : ''}`);
    if (site) await writeSitemap(site);
    else console.warn('VITE_SITE_URL non impostata: niente sitemap, canonical, immagini social e dati strutturati.');
  },
};
