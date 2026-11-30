import { useMemo } from 'react';
import { Link } from '../components/PageLink.jsx';
import PageHead from '../components/PageHead.jsx';
import SectionHead from '../components/SectionHead.jsx';
import { Reveal, RevealGroup, RevealItem } from '../components/Motion.jsx';
import { ItineraryCard, OfferCard } from '../components/MarketCards.jsx';
import { Filters, useFilters } from '../components/MarketFilters.jsx';
import { areas, pageTitle } from '../lib/collections.js';
import { fetchCollection, isLive } from '../lib/content.js';
import { loadCollection } from '../lib/content.server.js';
import { TEMI, TIPI, comuniOf, fetchMarket, matches, operatoreDi, plural, visibili } from '../lib/marketplace.js';
import { loadMarket } from '../lib/market.server.js';
import { seoMeta } from '../lib/seo.js';
import { usePreview } from '../lib/useHydrated.js';

export { shouldRevalidate } from '../components/MarketFilters.jsx';

// Pagina Esperienze, in tre sezioni: itinerari (i 4 più recenti), esperienze e pacchetti (tutti, con i filtri), territorio.
export async function loader() {
  const [market, itinerari] = await Promise.all([loadMarket(), loadCollection('itinerari')]);
  return { ...market, itinerari };
}

export async function clientLoader({ serverLoader }) {
  if (!isLive('itinerari')) return serverLoader();
  try {
    const [market, itinerari] = await Promise.all([fetchMarket(serverLoader), fetchCollection('itinerari')]);
    return { ...market, itinerari };
  } catch {
    return serverLoader();
  }
}
clientLoader.hydrate = true;

const cfg = areas.esperienze;
const cfgItinerari = areas.itinerari;
export const meta = ({ location }) => seoMeta({ title: pageTitle(cfg.area), description: cfg.description, path: location.pathname });

const ITINERARI_IN_PAGINA = 4;
const TIPI_PLURALE = { Esperienza: 'Esperienze', Pacchetto: 'Pacchetti' };
const SEARCH_FIELDS = ['titolo', 'descrizione', 'testo', 'include', 'tema', 'comune', 'nomeOperatore'];

// Testi della sezione Territorio. Dentro le stringhe usa sempre ’ e “ ”: un apostrofo dritto chiude la stringa.
const TERRITORIO = [
  'Il progetto interessa la provincia di Ragusa, nell’area Iblea, con particolare attenzione al comune di Acate. È un territorio con un ricco patrimonio storico, culturale, enogastronomico e naturalistico, che ha forti potenzialità turistiche. Un punto di forza è anche la vicinanza dell’aeroporto di Comiso, utile per raggiungere mercati anche internazionali.',
  'Il patrimonio del territorio è fatto di luoghi storici, culturali e naturalistici, ma anche di sapori e persone: l’enogastronomia, con le sue cantine, i ristoratori e i prodotti locali; l’artigianato e le piccole realtà agricole; le strutture ricettive, le guide turistiche e le associazioni culturali che ogni giorno animano e raccontano il territorio.',
];

export default function Esperienze({ loaderData }) {
  const preview = usePreview();
  return (
    <main id="main">
      <PageHead title={cfg.title} lead={cfg.lead} meta={<>Nessuna prenotazione o pagamento online: si contatta l’operatore. <Link className="link" to={`/marketplace${preview ? '?anteprima' : ''}`}>Tutti gli operatori</Link></>} />
      <Itinerari items={loaderData.itinerari} preview={preview} />
      <Proposte operatori={loaderData.operatori} proposte={loaderData.proposte} preview={preview} />
      <section className="territory" aria-labelledby="territorio">
        <div className="container">
          <SectionHead className="section-head project__wide" id="territorio" title="Il territorio" lead={TERRITORIO} />
        </div>
      </section>
    </main>
  );
}

// Itinerari: quattro card come la vetrina operatori in home, poi “Vedi tutti”.
function Itinerari({ items, preview }) {
  const q = preview ? '?anteprima' : '';
  const all = visibili(items, preview);
  const list = [...all].sort(cfgItinerari.sort).slice(0, ITINERARI_IN_PAGINA);

  return (
    <section className="showcase" aria-labelledby="itinerari-title">
      <div className="container">
        <SectionHead id="itinerari-title" title={cfgItinerari.title} lead={cfgItinerari.lead} />
        {list.length ? (
          <RevealGroup as="ul" className="showcase__list">
            {list.map((i) => (
              <RevealItem as="li" key={i.id}>
                <ItineraryCard item={i} preview={preview} />
              </RevealItem>
            ))}
          </RevealGroup>
        ) : (
          <Reveal as="p" className="section-empty">{cfgItinerari.empty[0]}</Reveal>
        )}
        {all.length ? <Reveal as="p" className="section-more"><Link className="pill-link" to={`/itinerari${q}`}>Vedi tutti gli itinerari</Link></Reveal> : null}
      </div>
    </section>
  );
}

// Esperienze e pacchetti: tutte le proposte degli operatori, con i filtri.
function Proposte({ operatori, proposte, preview }) {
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
    <section className="offers" aria-labelledby="offerte-title">
      <div className="container">
        <SectionHead id="offerte-title" title={cfg.sectionTitle} lead={cfg.sectionLead} />
        {list.length === 0 ? (
          <Reveal as="p" className="section-empty">{cfg.empty[0]} {cfg.empty[1]}</Reveal>
        ) : (
          <div className="offers__body">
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
                {shown.map((p) => <li key={p.id}><OfferCard item={p} operatore={p.op} preview={preview} /></li>)}
              </ul>
            ) : (
              <p className="empty">Nessuna proposta con questi filtri. <button type="button" className="link admin-linkbtn" onClick={reset}>Azzera i filtri</button></p>
            )}
          </div>
        )}
      </div>
    </section>
  );
}
