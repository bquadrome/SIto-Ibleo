import { data, Link } from 'react-router';
import PageHead from '../components/PageHead.jsx';
import Photo from '../components/Photo.jsx';
import { areas, areaFromPath, value, safeUrl, images, pageTitle } from '../lib/collections.js';
import { loadCollection } from '../lib/content.server.js';

export async function loader({ request, params }) {
  const path = areaFromPath(new URL(request.url).pathname);
  const items = await loadCollection(areas[path].collection);
  const item = items.find((i) => String(i.id) === params.id);
  if (!item) throw data('Scheda non trovata', { status: 404 });
  return { path, item };
}

export const meta = ({ loaderData }) => {
  if (!loaderData) return [{ title: pageTitle('Scheda non trovata') }];
  const { path, item } = loaderData;
  const cfg = areas[path];
  return [
    { title: pageTitle(item[cfg.titleField]) },
    { name: 'description', content: item.estratto || item.descrizione || cfg.description },
    ...(item.esempio ? [{ name: 'robots', content: 'noindex' }] : []),
  ];
};

const linkish = new Set(['sito', 'social']);
function Value({ field, v }) {
  if (field === 'email' || (field === 'contatto' && v.includes('@') && !v.includes(' '))) return <a className="link" href={`mailto:${v}`}>{v}</a>;
  if (field === 'telefono') return <a className="link" href={`tel:${v.replace(/\s+/g, '')}`}>{v}</a>;
  const u = linkish.has(field) && safeUrl(v);
  return u ? <a className="link" href={u} rel="noopener">{v.replace(/^https?:\/\//, '')}</a> : v;
}

// Posizione su mappa (OpenStreetMap) quando la scheda ha lat e lon.
function MapPosition({ lat, lon, name }) {
  const la = Number(lat), lo = Number(lon);
  if (!Number.isFinite(la) || !Number.isFinite(lo)) return null;
  const d = 0.006;
  const embed = `https://www.openstreetmap.org/export/embed.html?bbox=${lo - d},${la - d},${lo + d},${la + d}&layer=mapnik&marker=${la},${lo}`;
  return (
    <div className="map">
      <iframe className="map__frame" title={`Posizione di ${name} sulla mappa`} src={embed} loading="lazy" />
      <a className="link" href={`https://www.openstreetmap.org/?mlat=${la}&mlon=${lo}#map=16/${la}/${lo}`} rel="noopener">Apri la mappa</a>
    </div>
  );
}

export default function Scheda({ loaderData }) {
  const { path, item } = loaderData;
  const cfg = areas[path];
  const name = item[cfg.titleField] || 'Senza titolo';
  const rows = cfg.detail.map(([label, field, kind]) => [label, field, value(item, field, kind)]).filter(([, , v]) => v);
  const actionUrl = cfg.action && safeUrl(item[cfg.action.field]);
  const photos = images(item);
  const paragraphs = (item.testo || item.descrizione || '').split(/\n{2,}/).filter(Boolean);
  const map = cfg.map ? <MapPosition lat={item.lat} lon={item.lon} name={name} /> : null;

  return (
    <main id="main">
      <PageHead
        title={name}
        lead={(cfg.kicker && item[cfg.kicker]) || cfg.area}
        meta={<Link className="link" to={`/${path}`}>Torna a {cfg.area}</Link>}
      />
      <section className="page-body">
        <div className="container detail">
          <div className="prose">
            {paragraphs.map((p, n) => <p key={n}>{p}</p>)}
            {photos.length ? (
              <div className="gallery">
                {photos.map((src, n) => <Photo key={src} className="" slot={`foto-${n + 1}`} src={src} alt="" loading="lazy" width="800" height="600" />)}
              </div>
            ) : null}
          </div>
          {rows.length || actionUrl || map ? (
            <aside className="detail__aside" aria-label="Informazioni">
              {rows.length ? (
                <dl>
                  {rows.map(([l, f, v]) => <div key={f}><dt>{l}</dt><dd><Value field={f} v={v} /></dd></div>)}
                </dl>
              ) : null}
              {map}
              {actionUrl ? <a className="btn btn--primary" href={actionUrl} rel="noopener">{cfg.action.label}</a> : null}
            </aside>
          ) : null}
        </div>
      </section>
    </main>
  );
}
