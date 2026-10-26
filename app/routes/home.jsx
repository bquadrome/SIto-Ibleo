import { Link } from 'react-router';
import Icon from '../components/Icon.jsx';
import { pageTitle } from '../lib/collections.js';

export const meta = () => [
  { title: pageTitle() },
  { name: 'description', content: 'HUB 4.0 Ibleo mette in relazione giovani, opportunità formative e lavorative, operatori economici e patrimonio del territorio ibleo.' },
];

// Accesso rapido alle principali aree, nell'ordine del documento.
const areas = [
  ['/progetto', 'Il progetto', 'Obiettivi, partner e territorio.'],
  ['/territorio', 'Territorio', 'Luoghi, attrattori, itinerari, eventi e contenuti utili.'],
  ['/lavoro', 'Lavoro & Competenze', 'Opportunità formative e lavorative, Job Board.'],
  ['/marketplace', 'Marketplace', 'Operatori, attività, esperienze e pacchetti territoriali.'],
  ['/eventi', 'Eventi e Hackathon', 'Date, luoghi e iscrizioni.'],
  ['/info-point', 'Info Point', 'Domande frequenti.'],
  ['/news', 'News', 'Aggiornamenti sul progetto.'],
];

const checks = ['Opportunità formative e lavorative', 'Operatori ed esperienze del territorio', 'Nessuna vendita online, contatti diretti'];

// Le aree nell'apertura: archi come nel riferimento, Lavoro & Competenze al centro.
const arches = [
  ['/territorio', 'map-pin', 'Territorio', 'Luoghi e itinerari'],
  ['/marketplace', 'store', 'Marketplace', 'Operatori ed esperienze'],
  ['/lavoro', 'briefcase', 'Lavoro & Competenze', 'Formazione e Job Board', true],
  ['/eventi', 'calendar', 'Eventi e Hackathon', 'Date e iscrizioni'],
  ['/info-point', 'info', 'Info Point', 'Domande frequenti'],
];

export default function Home() {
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
        <ul className="arches" aria-label="Accesso rapido alle aree">
          {arches.map(([to, icon, name, line, lead]) => (
            <li key={to} className={lead ? 'arch arch--lead' : 'arch'}>
              <Link to={to}>
                <span className="arch__mark" aria-hidden="true"><Icon name={icon} size={32} /></span>
                <span className="arch__chip"><b>{name}</b><small>{line}</small></span>
              </Link>
            </li>
          ))}
        </ul>
      </section>

      <section className="intro" aria-labelledby="intro-title">
        <div className="container intro__grid">
          <h2 id="intro-title">Cos’è HUB 4.0 Ibleo</h2>
          <div className="intro__text">
            <p className="statement">Un sistema territoriale che mette in relazione giovani, opportunità formative e lavorative, operatori economici, patrimonio culturale e turistico e strumenti digitali.</p>
            <p><Link className="link" to="/progetto">Obiettivi, partner e territorio</Link></p>
          </div>
        </div>
      </section>

      <section className="areas" aria-labelledby="areas-title">
        <div className="container">
          <h2 id="areas-title">Le aree del sito</h2>
          <ul className="index">
            {areas.map(([to, name, line]) => (
              <li key={to}><Link to={to}><h3>{name}</h3><p>{line}</p></Link></li>
            ))}
          </ul>
        </div>
      </section>
    </main>
  );
}
