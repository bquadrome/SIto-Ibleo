import { useMemo } from 'react';
import { Link } from '../components/PageLink.jsx';
import PageHead from '../components/PageHead.jsx';
import { ItineraryCard } from '../components/MarketCards.jsx';
import { areas, pageTitle } from '../lib/collections.js';
import { fetchCollection, isLive } from '../lib/content.js';
import { loadCollection } from '../lib/content.server.js';
import { visibili } from '../lib/marketplace.js';
import { seoMeta } from '../lib/seo.js';
import { usePreview } from '../lib/useHydrated.js';

// Tutti gli itinerari. La pagina non è nell'header: ci si arriva da “Vedi tutti” nella pagina Esperienze.
const cfg = areas.itinerari;

export const loader = async () => ({ itinerari: await loadCollection(cfg.collection) });

export async function clientLoader({ serverLoader }) {
  if (!isLive(cfg.collection)) return serverLoader();
  try {
    return { itinerari: await fetchCollection(cfg.collection) };
  } catch {
    return serverLoader();
  }
}
clientLoader.hydrate = true;

export const meta = ({ location }) => seoMeta({ title: pageTitle(cfg.area), description: cfg.description, path: location.pathname });

export default function Itinerari({ loaderData }) {
  const preview = usePreview();
  const list = useMemo(() => visibili(loaderData.itinerari, preview).sort(cfg.sort), [loaderData.itinerari, preview]);

  return (
    <main id="main">
      <PageHead title={cfg.title} lead={cfg.lead} meta={<Link className="link" to={`/esperienze${preview ? '?anteprima' : ''}`}>Torna a Esperienze</Link>} />
      <section className="page-body">
        <div className="container">
          {list.length ? (
            <ul className="market-grid">
              {list.map((i) => <li key={i.id}><ItineraryCard item={i} preview={preview} heading="h2" /></li>)}
            </ul>
          ) : (
            <div className="empty">
              <h2>{cfg.empty[0]}</h2>
              <p>{cfg.empty[1]}</p>
            </div>
          )}
        </div>
      </section>
    </main>
  );
}
