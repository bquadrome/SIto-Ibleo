import { data } from 'react-router';
import PageHead from '../components/PageHead.jsx';
import Photo from '../components/Photo.jsx';
import { Gallery, Rows, bodyOf } from '../components/DetailParts.jsx';
import { areas, images, pageTitle, altOf, safeUrl } from '../lib/collections.js';
import { setConsent, useConsent } from '../lib/consent.js';
import { fetchCollection, isLive } from '../lib/content.js';
import { loadCollection } from '../lib/content.server.js';
import { schedaLd, seoMeta } from '../lib/seo.js';

// Pagina di un itinerario: presentazione, il percorso tappa per tappa, la mappa del tragitto e i dati pratici.
const cfg = areas.itinerari;
const trova = (items, id) => items.find((i) => String(i.id) === id) || null;

export async function loader({ params }) {
  return { item: trova(await loadCollection(cfg.collection), params.id) };
}

// Un itinerario creato dopo il build non è nei dati del server: decide il clientLoader se esiste davvero.
export async function clientLoader({ params, serverLoader }) {
  let result;
  if (isLive(cfg.collection)) {
    try {
      result = { item: trova(await fetchCollection(cfg.collection), params.id) };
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

export const meta = ({ loaderData, location }) => {
  const item = loaderData?.item;
  if (!item) return [{ title: pageTitle('Scheda non trovata') }, { name: 'robots', content: 'noindex' }];
  return seoMeta({
    title: pageTitle(item.titolo),
    description: item.descrizione || cfg.description,
    path: location.pathname,
    image: images(item)[0],
    noindex: Boolean(item.esempio),
    jsonLd: [schedaLd('itinerari', item, location.pathname)],
  });
};

// Google Maps: il percorso passa dai luoghi delle tappe, nell'ordine (se manca il luogo vale il nome).
const luoghi = (stops) => stops.map((s) => s.luogo || s.nome).filter(Boolean);
const TRAVELMODE = { 'A piedi': 'walking', 'In bici': 'bicycling', 'In auto': 'driving' };
const DIRFLG = { 'A piedi': 'w', 'In bici': 'b' };
const cerca = (luogo) => `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(luogo)}`;

function routeUrl(stops, mezzo) {
  const l = luoghi(stops);
  if (l.length < 2) return l.length ? cerca(l[0]) : null;
  const p = new URLSearchParams({ api: '1', origin: l[0], destination: l[l.length - 1] });
  if (l.length > 2) p.set('waypoints', l.slice(1, -1).join('|'));
  if (TRAVELMODE[mezzo]) p.set('travelmode', TRAVELMODE[mezzo]);
  return `https://www.google.com/maps/dir/?${p}`;
}

function embedUrl(stops, mezzo) {
  const l = luoghi(stops).map(encodeURIComponent);
  if (!l.length) return null;
  if (l.length === 1) return `https://maps.google.com/maps?q=${l[0]}&hl=it&output=embed`;
  return `https://maps.google.com/maps?saddr=${l[0]}&daddr=${l.slice(1).join('+to:')}${DIRFLG[mezzo] ? `&dirflg=${DIRFLG[mezzo]}` : ''}&hl=it&output=embed`;
}

export default function Itinerario({ loaderData }) {
  const { item } = loaderData;
  if (!item) return <main id="main" />;
  const stops = item.percorso || [];
  const [cover, ...photos] = images(item);
  const body = bodyOf(item);
  const rows = [['Durata', 'durata'], ['Come si fa', 'mezzo'], ['Distanza', 'distanza'], ['Partenza', 'comune'], ['Periodo consigliato', 'periodo']]
    .map(([label, field]) => [label, field, item[field]]).filter(([, , v]) => v);
  if (stops.length) rows.push(['Tappe', 'tappe', String(stops.length)]);
  const route = routeUrl(stops, item.mezzo);
  const link = safeUrl(item.link);

  return (
    <main id="main">
      <PageHead title={item.titolo} lead={item.descrizione} />
      <section className="page-body">
        <div className="container detail">
          <div className="detail__main">
            {cover ? <Photo className="detail__cover" slot="copertina" src={cover} alt={altOf(item, cover)} fetchPriority="high" width="1200" height="675" /> : null}
            {body.length ? <div className="prose">{body.map((p, n) => <p key={n}>{p}</p>)}</div> : null}
            {stops.length ? (
              <section className="route" aria-labelledby="percorso">
                <h2 id="percorso">Il percorso</h2>
                <ol className="route__list">
                  {stops.map((s, n) => (
                    <li key={`${n}-${s.nome}`} className="route__stop">
                      <span className="route__num" aria-hidden="true">{n + 1}</span>
                      <div className="route__body">
                        <h3>{s.nome}</h3>
                        {s.sosta ? <p className="route__time">Sosta: {s.sosta}</p> : null}
                        {s.testo ? <p>{s.testo}</p> : null}
                        {s.luogo ? <a className="link" href={cerca(s.luogo)} target="_blank" rel="noopener">Vedi sulla mappa</a> : null}
                      </div>
                    </li>
                  ))}
                </ol>
                <RouteMap stops={stops} mezzo={item.mezzo} title={item.titolo} />
              </section>
            ) : null}
            <Gallery item={item} photos={photos} />
            {item.crediti ? <p className="detail__credits">{item.crediti}</p> : null}
          </div>
          {rows.length || route || link ? (
            <aside className="detail__aside" aria-label="Informazioni">
              {rows.length ? <Rows rows={rows} /> : null}
              {route || link ? (
                <div className="detail__cta">
                  <h2>Mettiti in cammino</h2>
                  <p>Il percorso completo, tappa per tappa, da aprire sul telefono.</p>
                  {route ? <a className="btn btn--primary" href={route} target="_blank" rel="noopener">Apri il percorso in Google Maps</a> : null}
                  {link ? <a className="link" href={link} rel="noopener">Traccia e altre informazioni</a> : null}
                </div>
              ) : null}
            </aside>
          ) : null}
        </div>
      </section>
    </main>
  );
}

// Mappa del tragitto tra le tappe. Si carica solo con il consenso ai cookie, come le altre mappe del sito.
function RouteMap({ stops, mezzo, title }) {
  const consent = useConsent();
  const src = embedUrl(stops, mezzo);
  if (!src) return null;
  return (
    <div className="map route__map">
      {consent === 'si' ? (
        <iframe className="map__frame" title={`Percorso dell’itinerario ${title} su Google Maps`} src={src} loading="lazy" referrerPolicy="no-referrer-when-downgrade" />
      ) : (
        <div className="map__frame map__placeholder">
          <p>La mappa del percorso usa Google Maps, che imposta cookie di terze parti.</p>
          <button type="button" className="btn" onClick={() => setConsent('si')}>Mostra la mappa</button>
        </div>
      )}
    </div>
  );
}
