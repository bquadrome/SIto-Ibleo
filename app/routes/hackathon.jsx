import { pageTitle } from '../lib/collections.js';
import { seoMeta } from '../lib/seo.js';

// Pagina Hackathon: per ora solo la presentazione, centrata. Gli eventi restano in /eventi, fuori dal menu.
// Dentro le stringhe usa sempre ’ e “ ”: un apostrofo dritto chiude la stringa.
const TITOLO = 'L’Hackathon';
const TESTO = 'L’Hackathon è una maratona di idee digitali dedicata ai giovani: una “fucina” dove immaginare nuovi servizi e start-up nel turismo e nella cultura del territorio, e trasformare le idee in soluzioni concrete. È un momento di innovazione aperta e partecipata, in cui i giovani non sono semplici destinatari ma ideatori di soluzioni innovative. Serve a far nascere idee imprenditoriali dal basso e a creare un ponte tra giovani talenti, imprese e istituzioni locali. I partecipanti lavorano in team, con il supporto di mentor, e ottengono mentoring, networking e visibilità, sviluppando competenze di lavoro di squadra e problem solving.';

export const meta = ({ location }) => seoMeta({
  title: pageTitle('Hackathon'),
  description: 'L’Hackathon di HUB 4.0 Ibleo: una maratona di idee digitali per i giovani, per nuovi servizi e start-up nel turismo e nella cultura del territorio.',
  path: location.pathname,
});

export default function Hackathon() {
  return (
    <main id="main">
      <section className="page-head proof solo-text" aria-labelledby="page-title">
        <div className="container solo-text__inner">
          <h1 id="page-title">{TITOLO}</h1>
          <p className="lead">{TESTO}</p>
        </div>
      </section>
    </main>
  );
}
