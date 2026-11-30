import { useState } from 'react';
import { Link } from '../components/PageLink.jsx';
import Icon from '../components/Icon.jsx';
import ArchMarquee from '../components/ArchMarquee.jsx';
import Faq from '../components/Faq.jsx';
import { OperatorCard } from '../components/MarketCards.jsx';
import SectionHead from '../components/SectionHead.jsx';
import faq from '../../content/faq.json';
import { Reveal, RevealGroup, RevealItem } from '../components/Motion.jsx';
import { pageTitle, oggi, safeUrl, value } from '../lib/collections.js';
import { homeLd, seoMeta } from '../lib/seo.js';
import { fetchCollection, hasBackend } from '../lib/content.js';
import { loadCollection } from '../lib/content.server.js';
import { homeEventi, homeNews, homeOperatori, homeOpportunita } from '../lib/home.js';
import { useHydrated, usePreview } from '../lib/useHydrated.js';

const HOME = ['opportunita', 'eventi', 'operatori', 'news'];

// La data del build entra nei dati pre-renderizzati: il primo render del browser filtra come l'HTML statico.
export async function loader() {
  const [opportunita, eventi, operatori, news] = await Promise.all(HOME.map(loadCollection));
  return { opportunita, eventi, operatori, news, oggi: oggi() };
}

// Dopo l'idratazione i contenuti si aggiornano da Supabase; se non risponde restano quelli del build.
export async function clientLoader({ serverLoader }) {
  if (!hasBackend) return serverLoader();
  try {
    const [opportunita, eventi, operatori, news] = await Promise.all(HOME.map(fetchCollection));
    return { opportunita, eventi, operatori, news, oggi: oggi() };
  } catch {
    return serverLoader();
  }
}
clientLoader.hydrate = true;

export const meta = ({ location }) => seoMeta({
  title: pageTitle(),
  description: 'Turismo, cultura e innovazione digitale per i giovani della provincia di Ragusa, da Acate alle aree rurali: lavoro, formazione, eventi e operatori locali.',
  path: location.pathname,
  jsonLd: homeLd(),
});

// Le principali aree, nell'ordine del documento: solo descrizione, non sono link.
const areas = [
  ['Il progetto', 'Gli obiettivi dell’HUB.', 'target'],
  ['Esperienze', 'Itinerari, esperienze e pacchetti nel territorio ibleo.', 'map-pin'],
  ['Lavoro & Competenze', 'Opportunità formative e lavorative, Job Board.', 'briefcase'],
  ['Marketplace', 'Operatori, attività, esperienze e pacchetti territoriali.', 'store'],
  ['Hackathon', 'Date, luoghi e iscrizioni.', 'calendar'],
  ['Info Point', 'Domande frequenti.', 'info'],
];

// Presentazione del progetto sotto l’apertura. Su telefono si accorcia e si apre con “Leggi di più”.
// Due paragrafi separati da una riga vuota: .statement usa white-space: pre-line.
const INTRO = 'Turismo, cultura e innovazione digitale si incontrano per creare opportunità concrete per i giovani della provincia di Ragusa, a partire da Acate e dalle aree rurali circostanti. Un ecosistema fisico e online dove il futuro del territorio si costruisce insieme.\n\nFinanziato dalla Regione Siciliana e dalla Presidenza del Consiglio dei Ministri – Fondo Politiche Giovanili 2024.';

// Sezioni della home che si possono accendere e spegnere: true = visibile, false = nascosta.
// Il codice delle sezioni resta qui sotto, per rimetterle basta tornare a true.
const MOSTRA = {
  scadenze: false, // Opportunità in scadenza
  eventi: false, // Prossimi eventi
  lavoro: true, // Lavoro e Competenze, con il link al Portale dei Giovani
  vetrina: true, // Operatori in vetrina
  news: false, // News
};

// A chi si rivolge l'HUB: tre pubblici, senza link sotto.
const audiences = [
  ['graduation-cap', 'Giovani e NEET', [
    'Per i giovani dai 14 ai 35 anni che vogliono costruire il proprio percorso nel territorio.',
    'Formazione gratuita su competenze digitali e imprenditoriali, orientamento al lavoro, esperienze sul campo e offerte nel turismo.',
  ]],
  ['store', 'Operatori locali', [
    'Una vetrina digitale per strutture ricettive, ristoratori, cantine, artigiani, guide e realtà agricole, con strumenti di promozione, prenotazione e vendita online di servizi.',
    'Un contatto diretto con giovani e visitatori, in una rete di operatori che collaborano.',
  ]],
  ['compass', 'Visitatori', [
    'Un portale informativo su luoghi, itinerari ed eventi, dalla costa all’entroterra.',
    'Mappe interattive, pacchetti ed esperienze da prenotare online, un calendario di appuntamenti e un Info Point digitale.',
  ]],
];

// Le aree nell'apertura: card ad arco con foto, come nel riferimento; Lavoro & Competenze evidenziata.
const arches = [
  ['/progetto', '/img/aree/16769.webp', 'Il progetto', 'Gli obiettivi'],
  ['/esperienze', '/img/aree/86.webp', 'Esperienze', 'Itinerari e pacchetti'],
  ['/esperienze#territorio', '/img/aree/2149413156.webp', 'Patrimonio', 'Cultura e arte iblea'],
  ['/marketplace', '/img/aree/2148986297.webp', 'Marketplace', 'Operatori ed esperienze'],
  ['/lavoro', '/img/aree/7591.webp', 'Lavoro & Competenze', 'Formazione e Job Board', true],
  ['/hackathon', '/img/aree/20834.webp', 'Hackathon', 'Idee e start-up'],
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
        </div>
        <ArchMarquee items={arches} />
      </section>

      <Intro text={INTRO} />

      <section className="areas" aria-labelledby="areas-title">
        <div className="container">
          <SectionHead id="areas-title" title="Cosa troverai nell’HUB"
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
            {audiences.map(([icon, name, lines]) => (
              <RevealItem as="li" key={name}>
                <Icon name={icon} size={40} />
                <h3>{name}</h3>
                {lines.map((line) => <p key={line.slice(0, 24)}>{line}</p>)}
              </RevealItem>
            ))}
          </RevealGroup>
        </div>
      </section>

      {MOSTRA.scadenze ? <Scadenze items={loaderData.opportunita} oggiBuild={loaderData.oggi} /> : null}
      {MOSTRA.eventi ? <Eventi items={loaderData.eventi} oggiBuild={loaderData.oggi} /> : null}
      {MOSTRA.lavoro ? <Lavoro /> : null}
      {MOSTRA.vetrina ? <Vetrina items={loaderData.operatori} /> : null}
      {MOSTRA.news ? <News items={loaderData.news} /> : null}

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

// Presentazione del progetto. Su desktop il testo è intero; su telefono (app.css) si ferma alle prime righe
// e il pulsante lo apre. Senza JavaScript il testo resta sempre intero.
function Intro({ text }) {
  const [open, setOpen] = useState(false);
  return (
    <section className="intro" aria-labelledby="intro-title">
      <RevealGroup className="container section-head">
        <RevealItem as="h2" id="intro-title">HUB 4.0 Ibleo</RevealItem>
        <RevealItem className="intro__body">
          <p id="intro-text" className={open ? 'statement is-open' : 'statement'}>{text}</p>
          <button type="button" className="link intro__more" aria-expanded={open} aria-controls="intro-text" onClick={() => setOpen((o) => !o)}>
            {open ? 'Leggi di meno' : 'Leggi di più'}
          </button>
        </RevealItem>
      </RevealGroup>
    </section>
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

// Lavoro e Competenze: per ora rimanda al Portale dei Giovani, in una nuova scheda.
const PORTALE_GIOVANI = 'https://www.portaledeigiovani.it/';

function Lavoro() {
  return (
    <section className="skills" aria-labelledby="skills-title">
      <div className="container">
        <SectionHead id="skills-title" title="Lavoro e Competenze"
          lead="Vuoi trovare lavoro, fare un corso o vivere un’esperienza all’estero? Sul Portale dei Giovani trovi tirocini, scambi, volontariato e opportunità per studiare e lavorare, in Italia e in Europa." />
        <Reveal as="p" className="section-more">
          <a className="pill-link" href={PORTALE_GIOVANI} target="_blank" rel="noopener noreferrer" aria-label="Scopri di più sul Portale dei Giovani (si apre in una nuova scheda)">Scopri di più</a>
        </Reveal>
      </div>
    </section>
  );
}

// Operatori in vetrina: solo quelli scelti con "vetrina": true, massimo quattro.
function Vetrina({ items }) {
  const preview = usePreview();
  const list = homeOperatori(items, preview);

  return (
    <section className="showcase" aria-labelledby="showcase-title">
      <div className="container">
        <SectionHead id="showcase-title" title="Operatori in vetrina"
          lead="Aziende agricole, artigiani, guide e realtà culturali del territorio ibleo. Nessuna vendita online: si contatta direttamente chi ci lavora." />
        {list.length ? (
          <RevealGroup as="ul" className="showcase__list">
            {list.map((o) => (
              <RevealItem as="li" key={o.id}>
                <OperatorCard item={o} preview={preview} />
              </RevealItem>
            ))}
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
