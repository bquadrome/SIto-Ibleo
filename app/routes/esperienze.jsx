import { useMemo } from 'react';
import { Link } from '../components/PageLink.jsx';
import PageHead from '../components/PageHead.jsx';
import { OfferCard } from '../components/MarketCards.jsx';
import { Filters, useFilters } from '../components/MarketFilters.jsx';
import { areas, pageTitle } from '../lib/collections.js';
import { TEMI, TIPI, comuniOf, fetchMarket, matches, operatoreDi, plural, visibili } from '../lib/marketplace.js';
import { loadMarket } from '../lib/market.server.js';
import { seoMeta } from '../lib/seo.js';
import { usePreview } from '../lib/useHydrated.js';

export { shouldRevalidate } from '../components/MarketFilters.jsx';

export const loader = () => loadMarket();
export const clientLoader = ({ serverLoader }) => fetchMarket(serverLoader);
clientLoader.hydrate = true;

const cfg = areas.esperienze;
export const meta = ({ location }) => seoMeta({ title: pageTitle(cfg.area), description: cfg.description, path: location.pathname });

const TIPI_PLURALE = { Esperienza: 'Esperienze', Pacchetto: 'Pacchetti' };
const SEARCH_FIELDS = ['titolo', 'descrizione', 'testo', 'include', 'tema', 'comune', 'nomeOperatore'];

export default function Esperienze({ loaderData }) {
  const { operatori, proposte } = loaderData;
  const preview = usePreview();
  const { values, set, reset, active } = useFilters(['tipo', 'tema', 'comune', 'q']);

  // Il comune di una proposta, se manca, è quello dell'operatore: così filtro e card dicono la stessa cosa.
  const list = useMemo(() => visibili(proposte, preview).map((p) => {
    const op = operatoreDi(operatori, p);
    return { ...p, comune: p.comune || op?.comune, nomeOperatore: op?.nome, op };
  }).sort(cfg.sort), [operatori, proposte, preview]);

  const base = list.filter((p) => (!values.tema || p.tema === values.tema) && (!values.comune || p.comune === values.comune) && matches(p, values.q, SEARCH_FIELDS));
  const shown = values.tipo ? base.filter((p) => p.tipo === values.tipo) : base;
  const tipi = TIPI.map((t) => ({ value: t, label: TIPI_PLURALE[t], count: base.filter((p) => p.tipo === t).length }));
  const temi = TEMI.filter((t) => list.some((p) => p.tema === t));

  return (
    <main id="main">
      <PageHead title={cfg.title} lead={cfg.lead} meta={<>Nessuna prenotazione o pagamento online: si contatta l’operatore. <Link className="link" to={`/marketplace${preview ? '?anteprima' : ''}`}>Tutti gli operatori</Link></>} />
      <section className="page-body">
        <div className="container">
          {list.length === 0 ? (
            <div className="empty">
              <h2>{cfg.empty[0]}</h2>
              <p>{cfg.empty[1]}</p>
            </div>
          ) : (
            <>
              <Filters
                chips={{ label: cfg.filter.label, all: cfg.filter.all, options: tipi, value: values.tipo, onChange: (v) => set('tipo', v) }}
                search={{ label: 'Cerca', placeholder: 'Degustazione, trekking, ceramica…', value: values.q, onChange: (v) => set('q', v) }}
                selects={[
                  { key: 'tema', label: 'Tema', all: 'Tutti i temi', options: temi, value: values.tema, onChange: (v) => set('tema', v) },
                  { key: 'comune', label: 'Comune', all: 'Tutti i comuni', options: comuniOf(list), value: values.comune, onChange: (v) => set('comune', v) },
                ]}
                count={plural(shown.length, 'proposta', 'proposte')}
                active={active}
                onReset={reset}
              />
              {shown.length ? (
                <ul className="market-grid">
                  {shown.map((p) => <li key={p.id}><OfferCard item={p} operatore={p.op} preview={preview} heading="h2" /></li>)}
                </ul>
              ) : (
                <p className="empty">Nessuna proposta con questi filtri. <button type="button" className="link admin-linkbtn" onClick={reset}>Azzera i filtri</button></p>
              )}
            </>
          )}
        </div>
      </section>
    </main>
  );
}
