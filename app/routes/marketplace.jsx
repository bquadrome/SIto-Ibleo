import { useMemo } from 'react';
import { Link } from '../components/PageLink.jsx';
import PageHead from '../components/PageHead.jsx';
import { OfferCard, OperatorCard } from '../components/MarketCards.jsx';
import { Filters, useFilters } from '../components/MarketFilters.jsx';
import { areas, pageTitle } from '../lib/collections.js';
import { CATEGORIE, comuniOf, fetchMarket, matches, operatoreDi, plural, promosse, visibili } from '../lib/marketplace.js';
import { loadMarket } from '../lib/market.server.js';
import { seoMeta } from '../lib/seo.js';
import { usePreview } from '../lib/useHydrated.js';

export { shouldRevalidate } from '../components/MarketFilters.jsx';

export const loader = () => loadMarket();
export const clientLoader = ({ serverLoader }) => fetchMarket(serverLoader);
clientLoader.hydrate = true;

const cfg = areas.marketplace;
export const meta = ({ location }) => seoMeta({ title: pageTitle(cfg.area), description: cfg.description, path: location.pathname });

const SEARCH_FIELDS = ['nome', 'descrizione', 'testo', 'servizi', 'comune', 'categoria'];

export default function Marketplace({ loaderData }) {
  const { operatori, proposte } = loaderData;
  const preview = usePreview();
  const { values, set, reset, active } = useFilters(['categoria', 'comune', 'q']);

  const list = useMemo(() => visibili(operatori, preview).sort((a, b) => a.nome.localeCompare(b.nome, 'it')), [operatori, preview]);
  const inEvidenza = promosse(proposte, preview);
  const totProposte = visibili(proposte, preview).length;

  // Il conteggio di ogni categoria tiene conto degli altri filtri, così una pillola non promette risultati che non ci sono.
  const base = list.filter((o) => (!values.comune || o.comune === values.comune) && matches(o, values.q, SEARCH_FIELDS));
  const shown = values.categoria ? base.filter((o) => o.categoria === values.categoria) : base;
  const categorie = CATEGORIE.map((c) => ({ value: c, label: c, count: base.filter((o) => o.categoria === c).length }));

  return (
    <main id="main">
      <PageHead title={cfg.title} lead={cfg.lead} />

      {inEvidenza.length ? (
        <section className="market-band" aria-labelledby="evidenza-title">
          <div className="container">
            <div className="market-head">
              <div>
                <h2 id="evidenza-title">Esperienze e pacchetti in evidenza</h2>
                <p className="lead">Visite, degustazioni, laboratori e proposte di più giorni, scelte dal team dell’HUB.</p>
              </div>
              <Link className="pill-link" to={`/esperienze${preview ? '?anteprima' : ''}`}>{totProposte > inEvidenza.length ? `Tutte le ${totProposte} proposte` : 'Vai a Esperienze e pacchetti'}</Link>
            </div>
            <ul className="market-grid">
              {inEvidenza.map((p) => <li key={p.id}><OfferCard item={p} operatore={operatoreDi(operatori, p)} preview={preview} /></li>)}
            </ul>
          </div>
        </section>
      ) : null}

      <section className="page-body" aria-labelledby="operatori-title">
        <div className="container">
          <div className="market-head">
            <div>
              <h2 id="operatori-title">Operatori del territorio</h2>
              <p className="lead">Ogni scheda ha descrizione, foto, servizi, esperienze, contatti e posizione sulla mappa.</p>
            </div>
            {!inEvidenza.length && totProposte ? <Link className="pill-link" to={`/esperienze${preview ? '?anteprima' : ''}`}>Esperienze e pacchetti</Link> : null}
          </div>

          {list.length === 0 ? (
            <div className="empty">
              <h2>{cfg.empty[0]}</h2>
              <p>{cfg.empty[1]}</p>
            </div>
          ) : (
            <>
              <Filters
                chips={{ label: cfg.filter.label, all: cfg.filter.all, options: categorie, value: values.categoria, onChange: (v) => set('categoria', v) }}
                search={{ label: 'Cerca', placeholder: 'Nome, prodotto o servizio', value: values.q, onChange: (v) => set('q', v) }}
                selects={[{ key: 'comune', label: 'Comune', all: 'Tutti i comuni', options: comuniOf(list), value: values.comune, onChange: (v) => set('comune', v) }]}
                count={plural(shown.length, 'operatore', 'operatori')}
                active={active}
                onReset={reset}
              />
              {shown.length ? (
                <ul className="market-grid">
                  {shown.map((o) => <li key={o.id}><OperatorCard item={o} preview={preview} /></li>)}
                </ul>
              ) : (
                <p className="empty">Nessun operatore con questi filtri. <button type="button" className="link admin-linkbtn" onClick={reset}>Azzera i filtri</button></p>
              )}
            </>
          )}
        </div>
      </section>
    </main>
  );
}
