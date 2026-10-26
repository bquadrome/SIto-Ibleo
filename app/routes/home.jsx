import { Link } from 'react-router';
import HubMap from '../components/HubMap.jsx';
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

export default function Home() {
  return (
    <main id="main">
      <section className="hero proof" aria-labelledby="hero-title">
        <div className="container hero__grid">
          <div className="hero__text">
            <h1 id="hero-title">Il punto d’incontro dell’eccellenza</h1>
            <p className="lead">Giovani, formazione, lavoro, operatori e territorio ibleo in un’unica piattaforma.</p>
            <div className="actions">
              <Link className="btn btn--primary" to="/progetto">Scopri il progetto</Link>
            </div>
          </div>
          <HubMap />
        </div>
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
