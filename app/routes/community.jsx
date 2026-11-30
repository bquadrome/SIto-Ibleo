import PageHead from '../components/PageHead.jsx';
import SectionHead from '../components/SectionHead.jsx';
import { pageTitle } from '../lib/collections.js';
import { seoMeta } from '../lib/seo.js';

export const meta = ({ location }) => seoMeta({
  title: pageTitle('Community'),
  description: 'I partner di HUB 4.0 Ibleo: Associazione giovanile NOEMA, Comune di Acate e Consulta Giovanile, Cooperativa Metaeuropa e Associazione Growth South.',
  path: location.pathname,
});

// Testi della pagina. Dentro le stringhe usa sempre ’ e “ ”: un apostrofo dritto chiude la stringa.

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

// Riusa gli stili della pagina progetto (.project, .project__partners).
export default function Community() {
  return (
    <main id="main">
      <PageHead title="Community" lead="Le realtà che costruiscono HUB 4.0 Ibleo insieme ai giovani del territorio." />
      <section className="page-body">
        <div className="container project">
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
        </div>
      </section>
    </main>
  );
}
