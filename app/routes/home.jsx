import { Link } from '../components/PageLink.jsx';
import Icon from '../components/Icon.jsx';
import ArchMarquee from '../components/ArchMarquee.jsx';
import Faq from '../components/Faq.jsx';
import faq from '../../content/faq.json';
import { Reveal, RevealGroup, RevealItem } from '../components/Motion.jsx';
import { pageTitle, oggi, safeUrl, images, value, altOf } from '../lib/collections.js';
import { homeLd, seoMeta } from '../lib/seo.js';
import { fetchCollection, hasBackend, LIVE } from '../lib/content.js';
import { loadCollection } from '../lib/content.server.js';
import { homeEventi, homeNews, homeOperatori, homeOpportunita } from '../lib/home.js';
import { useHydrated, usePreview } from '../lib/useHydrated.js';

// La data del build entra nei dati pre-renderizzati: il primo render del browser filtra come l'HTML statico.
export async function loader() {
  const [opportunita, eventi, operatori, news] = await Promise.all(LIVE.map(loadCollection));
  return { opportunita, eventi, operatori, news, oggi: oggi() };
}

// Dopo l'idratazione i contenuti si aggiornano da Supabase; se non risponde restano quelli del build.
export async function clientLoader({ serverLoader }) {
  if (!hasBackend) return serverLoader();
  try {
    const [opportunita, eventi, operatori, news] = await Promise.all(LIVE.map(fetchCollection));
    return { opportunita, eventi, operatori, news, oggi: oggi() };
  } catch {
    return serverLoader();
  }
}
clientLoader.hydrate = true;

export const meta = ({ location }) => seoMeta({
  title: pageTitle(),
  description: 'HUB 4.0 Ibleo mette in relazione giovani, opportunità formative e lavorative, operatori economici e patrimonio del territorio ibleo.',
  path: location.pathname,
  jsonLd: homeLd(),
});

// Le principali aree, nell'ordine del documento: solo descrizione, non sono link.
const areas = [
  ['Il progetto', 'Obiettivi, partner e territorio.', 'target'],
  ['Territorio', 'Luoghi, attrattori, itinerari, eventi e contenuti utili.', 'map-pin'],
  ['Lavoro & Competenze', 'Opportunità formative e lavorative, Job Board.', 'briefcase'],
  ['Marketplace', 'Operatori, attività, esperienze e pacchetti territoriali.', 'store'],
  ['Eventi e Hackathon', 'Date, luoghi e iscrizioni.', 'calendar'],
  ['Info Point', 'Domande frequenti.', 'info'],
];

// A chi si rivolge l'HUB: tre pubblici, ognuno con la sua area di ingresso.
const audiences = [
  ['graduation-cap', 'Giovani e NEET', 'Formazione, tirocini e offerte di lavoro per costruire il proprio percorso nel territorio.', '/lavoro', 'Vai alla Job Board'],
  ['store', 'Operatori locali', 'Una vetrina per attività, esperienze e pacchetti, e un contatto diretto con giovani e visitatori.', '/marketplace', 'Scopri il Marketplace'],
  ['compass', 'Visitatori', 'Luoghi, itinerari ed eventi per conoscere il territorio ibleo e le persone che lo animano.', '/territorio', 'Esplora il territorio'],
];

const checks = ['Opportunità formative e lavorative', 'Operatori ed esperienze del territorio', 'Nessuna vendita online, contatti diretti'];

// Le aree nell'apertura: card ad arco con foto, come nel riferimento; Lavoro & Competenze evidenziata.
const arches = [
  ['/progetto', '/img/aree/16769.webp', 'Il progetto', 'Obiettivi e partner'],
  ['/territorio', '/img/aree/86.webp', 'Territorio', 'Luoghi e itinerari'],
  ['/territorio', '/img/aree/2149413156.webp', 'Patrimonio', 'Cultura e arte iblea'],
  ['/marketplace', '/img/aree/2148986297.webp', 'Marketplace', 'Operatori ed esperienze'],
  ['/lavoro', '/img/aree/7591.webp', 'Lavoro & Competenze', 'Formazione e Job Board', true],
  ['/eventi', '/img/aree/20834.webp', 'Eventi e Hackathon', 'Date e iscrizioni'],
  ['/#faq', '/img/aree/6918.webp', 'Info Point', 'Domande frequenti'],
];

export default function Home({ loaderData }) {
  return (
    <main id="main">
      <section className="hero" aria-labelledby="hero-title">
        <div className="container hero__text">
          <h1 id="hero-title">Il punto d’incontro dell’eccellenza</h1>
          <p className="lead">Lavoro, formazione, eventi e operatori del territorio ibleo, raccolti in un’unica piattaforma.</p>
          <Link className="btn btn--hero" to="/progetto">Scopri il progetto</Link>
          <ul className="hero__checks">
            {checks.map((c) => <li key={c}><Icon name="circle-check" size={16} />{c}</li>)}
          </ul>
        </div>
        <ArchMarquee items={arches} />
      </section>

      <section className="intro" aria-labelledby="intro-title">
        <SectionHead className="container section-head" id="intro-title" title="HUB 4.0 Ibleo" leadClass="statement"
          lead="Un sistema territoriale che mette in relazione giovani, opportunità formative e lavorative, operatori economici, patrimonio culturale e turistico e strumenti digitali." />
      </section>

      <section className="areas" aria-labelledby="areas-title">
        <div className="container">
          <SectionHead id="areas-title" title="Cosa trovi nell’HUB"
            lead="Sei aree per orientarti nell’HUB: il progetto e i suoi partner, il territorio ibleo, le opportunità di lavoro e formazione, gli operatori, gli eventi e le risposte alle domande più frequenti." />
          <RevealGroup as="ul" className="index">
            {areas.map(([name, line, icon]) => (
              <RevealItem as="li" key={name}><div className="index__item"><span className="index__icon"><Icon name={icon} size={48} /></span><h3>{name}</h3><p>{line}</p></div></RevealItem>
            ))}
          </RevealGroup>
        </div>
      </section>

      <section className="audience" aria-labelledby="audience-title">
        <div className="container">
          <SectionHead id="audience-title" title="A chi si rivolge"
            lead="Un unico punto d’incontro per chi cerca opportunità, chi le offre e chi vuole scoprire il territorio." />
          <RevealGroup as="ul" className="audience__list" stagger={0.12}>
            {audiences.map(([icon, name, line, to, cta]) => (
              <RevealItem as="li" key={name}>
                <Icon name={icon} size={40} />
                <h3>{name}</h3>
                <p>{line}</p>
                <Link className="link" to={to}>{cta}</Link>
              </RevealItem>
            ))}
          </RevealGroup>
        </div>
      </section>

      <Scadenze items={loaderData.opportunita} oggiBuild={loaderData.oggi} />
      <Eventi items={loaderData.eventi} oggiBuild={loaderData.oggi} />
      <Vetrina items={loaderData.operatori} />
      <News items={loaderData.news} />

      <section className="faq-home" id="faq" aria-labelledby="faq-title">
        <div className="container">
          <SectionHead id="faq-title" title="Domande frequenti"
            lead="Le risposte alle domande più comuni su HUB 4.0 Ibleo." />
          <Reveal><Faq items={faq} /></Reveal>
        </div>
      </section>
    </main>
  );
}

// Titolo e descrizione di sezione, centrati, che salgono uno dopo l'altro.
function SectionHead({ id, title, lead, leadClass = 'lead', className = 'section-head' }) {
  return (
    <RevealGroup className={className}>
      <RevealItem as="h2" id={id}>{title}</RevealItem>
      {lead ? <RevealItem as="p" className={leadClass}>{lead}</RevealItem> : null}
    </RevealGroup>
  );
}

// Date dei contenuti: prima dell'idratazione vale la data del build, poi quella del browser.
const useOggi = (oggiBuild) => (useHydrated() ? oggi() : oggiBuild);
const mese = new Intl.DateTimeFormat('it-IT', { month: 'short', year: 'numeric', timeZone: 'UTC' });
const giorno = (iso) => new Date(iso).getUTCDate();
const meseAnno = (iso) => mese.format(new Date(iso)).replace('.', '');

// Opportunità in scadenza: le prime quattro ancora aperte, la data in testa a ogni card.
const giorniA = (da, a) => Math.round((Date.parse(a) - Date.parse(da)) / 864e5);
const mancano = (n) => (n === 0 ? 'Scade oggi' : n === 1 ? 'Scade domani' : `Mancano ${n} giorni`);

function Scadenze({ items, oggiBuild }) {
  const preview = usePreview();
  const today = useOggi(oggiBuild);
  const list = homeOpportunita(items, today, preview);

  return (
    <section className="deadlines" aria-labelledby="deadlines-title">
      <div className="container">
        <SectionHead id="deadlines-title" title="Opportunità in scadenza"
          lead="Offerte di lavoro, corsi e bandi che chiudono a breve. Segna la data e candidati in tempo." />
        {list.length ? (
          <RevealGroup as="ul" className="deadlines__list">
            {list.map((i) => {
              const n = giorniA(today, i.scadenza);
              return (
                <RevealItem as="li" key={i.id}>
                  <Link className="deadline" to={`/lavoro/${i.id}${preview ? '?anteprima' : ''}`}>
                    <p className="deadline__date">
                      <span className={`deadline__left${n <= 7 ? ' deadline__left--soon' : ''}`}>{mancano(n)}</span>
                      <time dateTime={i.scadenza}>
                        <span className="deadline__day">{giorno(i.scadenza)}</span>
                        <span className="deadline__month">{meseAnno(i.scadenza)}</span>
                      </time>
                    </p>
                    {i.tipo ? <p className="deadline__kind">{i.tipo}</p> : null}
                    <h3>{i.titolo}</h3>
                    {i.proponente ? <p className="deadline__by">{i.proponente}</p> : null}
                  </Link>
                </RevealItem>
              );
            })}
          </RevealGroup>
        ) : (
          <Reveal as="p" className="section-empty">Nessuna opportunità in scadenza al momento.</Reveal>
        )}
        <Reveal as="p" className="section-more"><Link className="pill-link" to="/lavoro">Tutte le opportunità nella Job Board</Link></Reveal>
      </div>
    </section>
  );
}

// Prossimi eventi: quello scelto con "evidenza": true, accanto i tre più vicini esclusa l'evidenza.
function Eventi({ items, oggiBuild }) {
  const preview = usePreview();
  const today = useOggi(oggiBuild);
  const q = preview ? '?anteprima' : '';
  const { evidenza: hack, altri: rest } = homeEventi(items, today, preview);
  const iscrizione = hack && safeUrl(hack.link);

  return (
    <section className="events" aria-labelledby="events-title">
      <div className="container">
        <SectionHead id="events-title" title="Prossimi eventi"
          lead="Incontri, laboratori e l’Hackathon di HUB 4.0 Ibleo, con data, luogo e iscrizione." />
        {hack || rest.length ? (
          <div className={`events__grid${hack ? ' events__grid--featured' : ''}`}>
            {hack ? (
              <Reveal as="article" className="hackathon" aria-labelledby={`ev-${hack.id}`}>
                <p className="hackathon__tag">{hack.tipo ? `${hack.tipo} in evidenza` : 'In evidenza'}</p>
                <p className="hackathon__date">
                  <time dateTime={hack.data}>
                    <span className="hackathon__day">{giorno(hack.data)}</span>
                    <span className="hackathon__month">{meseAnno(hack.data)}</span>
                  </time>
                </p>
                <h3 id={`ev-${hack.id}`}>{hack.titolo}</h3>
                {hack.descrizione ? <p className="hackathon__text">{hack.descrizione}</p> : null}
                {hack.luogo ? <p className="hackathon__place"><Icon name="map-pin" size={18} />{hack.luogo}</p> : null}
                <div className="actions hackathon__actions">
                  {iscrizione ? <a className="pill-link pill-link--solid" href={iscrizione} rel="noopener">Iscriviti</a> : null}
                  <Link className="pill-link" to={`/eventi/${hack.id}${q}`}>Tutti i dettagli</Link>
                </div>
              </Reveal>
            ) : null}
            {rest.length ? (
              <RevealGroup as="ul" className="events__list" delay={hack ? 0.15 : 0}>
                {rest.map((e) => (
                  <RevealItem as="li" key={e.id}>
                    <Link className="event" to={`/eventi/${e.id}${q}`}>
                      <time className="event__date" dateTime={e.data}>
                        <span className="event__day">{giorno(e.data)}</span>
                        <span className="event__month">{meseAnno(e.data)}</span>
                      </time>
                      <div className="event__body">
                        {e.tipo ? <p className="event__kind">{e.tipo}</p> : null}
                        <h3>{e.titolo}</h3>
                        {e.luogo ? <p className="event__place">{e.luogo}</p> : null}
                      </div>
                    </Link>
                  </RevealItem>
                ))}
              </RevealGroup>
            ) : null}
          </div>
        ) : (
          <Reveal as="p" className="section-empty">Il calendario è in preparazione: i prossimi eventi arriveranno presto.</Reveal>
        )}
        <Reveal as="p" className="section-more"><Link className="pill-link" to="/eventi">Tutti gli eventi</Link></Reveal>
      </div>
    </section>
  );
}

// Operatori in vetrina: solo quelli scelti con "vetrina": true, massimo quattro.
function Vetrina({ items }) {
  const preview = usePreview();
  const q = preview ? '?anteprima' : '';
  const list = homeOperatori(items, preview);

  return (
    <section className="showcase" aria-labelledby="showcase-title">
      <div className="container">
        <SectionHead id="showcase-title" title="Operatori in vetrina"
          lead="Aziende agricole, artigiani, guide e realtà culturali del territorio ibleo. Nessuna vendita online: si contatta direttamente chi ci lavora." />
        {list.length ? (
          <RevealGroup as="ul" className="showcase__list">
            {list.map((o) => {
              const img = images(o)[0];
              return (
                <RevealItem as="li" key={o.id}>
                  <Link className="operator" to={`/marketplace/${o.id}${q}`}>
                    <figure className="operator__media" data-slot={`marketplace-${o.id}`}>
                      {img ? <img src={img} alt={altOf(o, img)} loading="lazy" width="800" height="600" /> : <Icon name="store" size={40} />}
                    </figure>
                    <div className="operator__body">
                      {o.categoria ? <p className="operator__kind">{o.categoria}</p> : null}
                      <h3>{o.nome}</h3>
                      {o.descrizione ? <p className="operator__text">{o.descrizione}</p> : null}
                      {o.servizi?.length ? (
                        <ul className="operator__tags">
                          {o.servizi.slice(0, 3).map((s) => <li key={s}>{s}</li>)}
                        </ul>
                      ) : null}
                    </div>
                  </Link>
                </RevealItem>
              );
            })}
          </RevealGroup>
        ) : (
          <Reveal as="p" className="section-empty">Le schede degli operatori sono in preparazione.</Reveal>
        )}
        <Reveal as="p" className="section-more"><Link className="pill-link" to="/marketplace">Tutti gli operatori nel Marketplace</Link></Reveal>
      </div>
    </section>
  );
}

// News: gli ultimi tre aggiornamenti, dal più recente.
function News({ items }) {
  const preview = usePreview();
  const q = preview ? '?anteprima' : '';
  const list = homeNews(items, preview);

  return (
    <section className="news" aria-labelledby="news-title">
      <div className="container">
        <SectionHead id="news-title" title="News"
          lead="Gli ultimi aggiornamenti dal progetto: attività, partner e appuntamenti sul territorio." />
        {list.length ? (
          <RevealGroup as="ul" className="news__list" stagger={0.1}>
            {list.map((n) => (
              <RevealItem as="li" key={n.id}>
                <Link className="post" to={`/news/${n.id}${q}`}>
                  {n.data ? <time className="post__date" dateTime={n.data}>{value(n, 'data', 'date')}</time> : null}
                  <h3>{n.titolo}</h3>
                  {n.estratto ? <p className="post__text">{n.estratto}</p> : null}
                  <span className="post__more">Leggi la notizia</span>
                </Link>
              </RevealItem>
            ))}
          </RevealGroup>
        ) : (
          <Reveal as="p" className="section-empty">Ancora nessun aggiornamento: le news sul progetto verranno pubblicate qui.</Reveal>
        )}
        <Reveal as="p" className="section-more"><Link className="pill-link" to="/news">Tutte le news</Link></Reveal>
      </div>
    </section>
  );
}
