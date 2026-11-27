import PageHead from '../components/PageHead.jsx';
import SectionHead from '../components/SectionHead.jsx';
import { pageTitle } from '../lib/collections.js';
import { seoMeta } from '../lib/seo.js';

export const meta = ({ location }) => seoMeta({
  title: pageTitle('Il progetto'),
  description: 'HUB 4.0 Ibleo: obiettivi, partner e territorio di un progetto per un turismo accessibile, inclusivo e sostenibile nell’area iblea, a partire da Acate.',
  path: location.pathname,
});

// Testi della pagina. Dentro le stringhe usa sempre ’ e “ ”: un apostrofo dritto chiude la stringa.

const OBIETTIVI_INTRO = 'Il progetto vuole costruire un modello di turismo più efficiente, accessibile, inclusivo e sostenibile, che valorizzi le risorse locali e crei nuove opportunità di lavoro e di impresa.';

const OBIETTIVI = [
  ['Contrastare il disagio giovanile', 'Il primo obiettivo è contrastare il disagio giovanile, offrendo percorsi di orientamento, formazione e inserimento lavorativo, in particolare ai giovani NEET.'],
  ['Promuovere l’inclusione sociale', 'Il secondo è promuovere l’inclusione sociale: l’accesso alla formazione e agli strumenti della piattaforma è gratuito per tutti i giovani interessati, compresi quelli con background svantaggiati, ed è previsto un sostegno all’imprenditorialità femminile nel settore turistico e culturale.'],
  ['Sviluppare competenze utili', 'Il terzo è sviluppare competenze utili per i giovani, sia digitali (marketing digitale, gestione delle piattaforme, comunicazione online, e-commerce), sia manageriali e imprenditoriali (accoglienza, marketing territoriale, business planning, creazione di start-up), sia trasversali (lavoro in team, problem solving, comunicazione).'],
];

const OBIETTIVI_CHIUSURA = 'Il progetto lavora inoltre per ridurre il digital divide degli operatori locali, valorizzare il patrimonio culturale e naturale attraverso un turismo esperienziale e sostenibile legato alle tradizioni locali, come l’enogastronomia e l’artigianato, e creare una rete di operatori, una “micro-filiera” turistica, che superi la frammentazione attuale. L’ambizione è generare un modello di sviluppo sostenibile e replicabile per Acate e per l’area iblea.';

const PARTNER = [
  ['Associazione giovanile NOEMA', 'Capofila', [
    'Il progetto è guidato dall’Associazione giovanile NOEMA, capofila, attiva a Messina dal 2003 con un’esperienza ultraventennale nella promozione dello sviluppo sociale, culturale ed economico del territorio e nel coinvolgimento giovanile. NOEMA ha gestito e rendicontato progetti finanziati da programmi europei come Erasmus+, FSE, FESR, LIFE, EaSI e FAMI, e da programmi nazionali e regionali come PON, POR e PSR.',
    'In HUB 4.0 Ibleo cura il coordinamento generale, la gestione amministrativa e finanziaria, il monitoraggio e la comunicazione, e realizza direttamente attività di valorizzazione del patrimonio culturale e turistico, tra cui gli eventi di promozione e networking e l’Hackathon digitale.',
  ]],
  ['Comune di Acate e Consulta Giovanile', 'Territorio e giovani', [
    'Il Comune di Acate, in collaborazione con la Consulta Giovanile, porta la conoscenza approfondita del territorio, l’accesso alle reti istituzionali locali e il collegamento con le politiche giovanili e di sviluppo locale. Realizza attività di valorizzazione e promozione del patrimonio e mette a disposizione spazi e risorse logistiche.',
    'La Consulta Giovanile gestisce l’Info Point digitale, fa da ponte tra il progetto, l’amministrazione e i bisogni dei giovani e partecipa alla co-progettazione di iniziative ed eventi.',
  ]],
  ['Cooperativa Sociale “Metaeuropa Sviluppo e Territorio”', 'Formazione e lavoro', [
    'Ente del Terzo Settore, ha esperienza nell’imprenditoria sociale, nell’inclusione lavorativa giovanile e nello sviluppo locale. Supporta i giovani nella creazione di start-up turistiche innovative, segue i NEET nell’orientamento e nell’incontro tra domanda e offerta di lavoro ed eroga i percorsi formativi, con particolare attenzione all’inclusione.',
  ]],
  ['Associazione giovanile “Growth South”', 'Operatori e micro-filiera', [
    'Contribuisce con competenze nello sviluppo d’impresa, nel marketing digitale e nella gestione di progetti finanziati da fondi nazionali ed europei. Promuove il turismo nelle zone rurali e periferiche con strategie e strumenti digitali e cura la costruzione e il consolidamento della micro-filiera tra gli operatori locali.',
  ]],
];

const TERRITORIO = [
  'Il progetto interessa la provincia di Ragusa, nell’area Iblea, con particolare attenzione al comune di Acate. È un territorio con un ricco patrimonio storico, culturale, enogastronomico e naturalistico, che ha forti potenzialità turistiche. Un punto di forza è anche la vicinanza dell’aeroporto di Comiso, utile per raggiungere mercati anche internazionali.',
  'Il patrimonio del territorio è fatto di luoghi storici, culturali e naturalistici, ma anche di sapori e persone: l’enogastronomia, con le sue cantine, i ristoratori e i prodotti locali; l’artigianato e le piccole realtà agricole; le strutture ricettive, le guide turistiche e le associazioni culturali che ogni giorno animano e raccontano il territorio.',
];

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

          <section className="project__block" aria-labelledby="partner">
            <SectionHead id="partner" title="I partner" />
            <ul className="project__partners">
              {PARTNER.map(([name, role, paragraphs]) => (
                <li key={name}>
                  <p className="project__role">{role}</p>
                  <h3>{name}</h3>
                  {paragraphs.map((p) => <p key={p.slice(0, 24)}>{p}</p>)}
                </li>
              ))}
            </ul>
          </section>

          <section className="project__block" aria-labelledby="territorio">
            <SectionHead className="section-head project__wide" id="territorio" title="Il territorio" lead={TERRITORIO} />
          </section>
        </div>
      </section>
    </main>
  );
}
