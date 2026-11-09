import PageHead from '../components/PageHead.jsx';
import { pageTitle } from '../lib/collections.js';
import { seoMeta } from '../lib/seo.js';

export const meta = ({ location }) => seoMeta({
  title: pageTitle('Il progetto'),
  description: 'HUB 4.0 Ibleo: obiettivi, partner e territorio del progetto.',
  path: location.pathname,
});

const partner = [
  ['Associazione Giovanile NOEMA', 'Capofila: coordinamento, eventi, Hackathon e comunicazione'],
  ['Comune di Acate e Consulta Giovanile', 'Giovani e territorio'],
  ['Metaeuropa Sviluppo e Territorio', 'Formazione, lavoro e competenze'],
  ['Growth South', 'Operatori e rete territoriale'],
];

export default function Progetto() {
  return (
    <main id="main">
      <PageHead title="Il progetto" lead="Competenze digitali, cultura e opportunità per giovani attivi." />
      <section className="page-body">
        <div className="container prose prose--wide">
          <h2>Obiettivi</h2>
          <ul>
            <li>Mettere in relazione giovani, opportunità formative e lavorative, operatori economici, patrimonio culturale e turistico e strumenti digitali</li>
            <li>Coinvolgere i giovani del territorio, compresi i NEET</li>
            <li>Dare visibilità agli operatori turistici, culturali, agricoli, artigianali e commerciali</li>
            <li>Costruire un hub digitale e territoriale utile anche dopo la conclusione del progetto</li>
          </ul>

          <h2>Partner</h2>
          <table className="table">
            <thead><tr><th scope="col">Partner</th><th scope="col">Ruolo</th></tr></thead>
            <tbody>
              {partner.map(([name, role]) => <tr key={name}><th scope="row">{name}</th><td>{role}</td></tr>)}
            </tbody>
          </table>

          <h2>Territorio</h2>
          <p>Il territorio ibleo, a partire dal Comune di Acate.</p>
        </div>
      </section>
    </main>
  );
}
