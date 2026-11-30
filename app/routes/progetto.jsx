import PageHead from '../components/PageHead.jsx';
import SectionHead from '../components/SectionHead.jsx';
import { pageTitle } from '../lib/collections.js';
import { seoMeta } from '../lib/seo.js';

export const meta = ({ location }) => seoMeta({
  title: pageTitle('Il progetto'),
  description: 'HUB 4.0 Ibleo: gli obiettivi di un progetto per un turismo accessibile, inclusivo e sostenibile nell’area iblea, a partire da Acate.',
  path: location.pathname,
});

// Testi della pagina. Dentro le stringhe usa sempre ’ e “ ”: un apostrofo dritto chiude la stringa.

const OBIETTIVI_INTRO = 'Il progetto vuole costruire un modello di turismo più efficiente, accessibile, inclusivo e sostenibile, che valorizzi le risorse locali e crei nuove opportunità di lavoro e di impresa.';

const OBIETTIVI = [
  ['Contrastare le difficoltà giovanili', 'HUB 4.0 Ibleo offre percorsi di orientamento, formazione e inserimento lavorativo, in particolare per i giovani NEET dai 14 ai 35 anni.'],
  ['Promuovere l’inclusione sociale', 'Accesso gratuito alla formazione per tutti i giovani, anche con background svantaggiati, con un sostegno speciale all’imprenditorialità giovanile nel turismo e nella cultura.'],
  ['Sviluppare competenze utili', 'Competenze digitali (marketing, e-commerce, comunicazione online), imprenditoriali (business planning, creazione di start-up) e trasversali (lavoro in team, problem solving).'],
];

const OBIETTIVI_CHIUSURA = 'Il progetto mira a ridurre il digital divide degli operatori locali e a valorizzare il patrimonio culturale e naturale attraverso un turismo esperienziale e sostenibile, legato a enogastronomia e artigianato. Il cuore dell’iniziativa è una rete di operatori, una vera “micro-filiera” turistica, capace di superare la frammentazione dell’offerta del territorio. L’ambizione è costruire un modello di sviluppo innovativo e replicabile, a partire da Acate e per tutta l’area iblea.';

export default function Progetto() {
  return (
    <main id="main">
      <PageHead title="Il progetto" lead="Un turismo più accessibile, inclusivo e sostenibile, che crea lavoro e impresa per i giovani del territorio ibleo." />
      <section className="page-body">
        <div className="container project">
          <section className="project__block" aria-labelledby="obiettivi">
            <SectionHead id="obiettivi" title="Gli obiettivi" lead={OBIETTIVI_INTRO} />
            <ol className="project__goals">
              {OBIETTIVI.map(([title, text], n) => (
                <li key={title}>
                  <span className="project__num" aria-hidden="true">{String(n + 1).padStart(2, '0')}</span>
                  <h3>{title}</h3>
                  <p>{text}</p>
                </li>
              ))}
            </ol>
            <SectionHead className="section-head project__wide" lead={OBIETTIVI_CHIUSURA} />
          </section>
        </div>
      </section>
    </main>
  );
}
