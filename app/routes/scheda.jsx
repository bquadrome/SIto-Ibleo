import { data } from 'react-router';
import PageHead from '../components/PageHead.jsx';
import Photo from '../components/Photo.jsx';
import { Gallery, MapPosition, Rows, paragraphsOf } from '../components/DetailParts.jsx';
import { areas, areaFromPath, value, safeUrl, images, pageTitle, oggi, altOf } from '../lib/collections.js';
import { schedaLd, seoMeta } from '../lib/seo.js';
import { fetchCollection, isLive } from '../lib/content.js';
import { loadCollection } from '../lib/content.server.js';

const trova = (items, id) => items.find((i) => String(i.id) === id) || null;

// Una scheda creata dopo il build non è nei dati del server: decide il clientLoader se esiste davvero.
export async function loader({ request, params }) {
  const path = areaFromPath(new URL(request.url).pathname);
  return { path, item: trova(await loadCollection(areas[path].collection), params.id), oggi: oggi() };
}

export async function clientLoader({ request, params, serverLoader }) {
  const path = areaFromPath(new URL(request.url).pathname);
  const name = areas[path].collection;
  let result;
  if (isLive(name)) {
    try {
      result = { path, item: trova(await fetchCollection(name), params.id), oggi: oggi() };
    } catch {
      result = await serverLoader();
    }
  } else {
    result = await serverLoader();
  }
  if (!result.item) throw data('Scheda non trovata', { status: 404 });
  return result;
}
clientLoader.hydrate = true;

// La data viene dai dati del loader, non dall'orologio: il primo render del browser coincide con l'HTML statico.
export const meta = ({ loaderData, location }) => {
  if (!loaderData?.item) return [{ title: pageTitle('Scheda non trovata') }, { name: 'robots', content: 'noindex' }];
  const { path, item, oggi: today } = loaderData;
  const cfg = areas[path];
  const scaduta = item.scadenza && item.scadenza < today;
  return seoMeta({
    title: pageTitle(item[cfg.titleField]),
    description: item.estratto || item.descrizione || cfg.description,
    path: location.pathname,
    image: images(item)[0],
    type: path === 'news' ? 'article' : 'website',
    noindex: Boolean(item.esempio || scaduta),
    jsonLd: [schedaLd(path, item, location.pathname, today)],
  });
};

export default function Scheda({ loaderData }) {
  const { path, item } = loaderData;
  if (!item) return <main id="main" />;
  const cfg = areas[path];
  const name = item[cfg.titleField] || 'Senza titolo';
  const toRows = (list) => list.map(([label, field, kind]) => [label, field, value(item, field, kind)]).filter(([, , v]) => v);
  const rows = toRows(cfg.detail);
  const ctaRows = toRows(cfg.cta?.rows || []);
  const ctaText = cfg.cta?.text && item[cfg.cta.text];
  const actionUrl = cfg.action && safeUrl(item[cfg.action.field]);
  const hasCta = ctaRows.length || ctaText || actionUrl;
  const [cover, ...photos] = images(item);
  const paragraphs = paragraphsOf(item);
  const map = cfg.map ? <MapPosition lat={item.lat} lon={item.lon} name={name} /> : null;

  return (
    <main id="main">
      <PageHead title={name} />
      <section className="page-body">
        <div className="container detail">
          <div className="detail__main">
            {cover ? <Photo className="detail__cover" slot="copertina" src={cover} alt={altOf(item, cover)} fetchPriority="high" width="1200" height="675" /> : null}
            <div className="prose">
              {paragraphs.map((p, n) => <p key={n}>{p}</p>)}
            </div>
            <Gallery item={item} photos={photos} />
            {item.crediti ? <p className="detail__credits">{item.crediti}</p> : null}
          </div>
          {rows.length || hasCta || map ? (
            <aside className="detail__aside" aria-label="Informazioni">
              {rows.length ? <Rows rows={rows} /> : null}
              {hasCta ? (
                <div className="detail__cta">
                  <h2>{cfg.cta?.title || cfg.action.label}</h2>
                  {ctaText ? <p>{ctaText}</p> : null}
                  {ctaRows.length ? <Rows rows={ctaRows} /> : null}
                  {actionUrl ? <a className="btn btn--primary" href={actionUrl} rel="noopener">{cfg.action.label}</a> : null}
                </div>
              ) : null}
              {map}
            </aside>
          ) : null}
        </div>
      </section>
    </main>
  );
}
