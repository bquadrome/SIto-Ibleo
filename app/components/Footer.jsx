import { Link } from './PageLink.jsx';
import Wordmark from './Wordmark.jsx';
import { sections } from './Masthead.jsx';

// Footer navy sulla griglia della hero: chiude la pagina come la apre.
export default function Footer() {
  return (
    <footer className="footer">
      <div className="container">
        <div className="footer__inner">
          <div className="footer__brand">
            <Wordmark />
            <p>Il punto d’incontro dell’eccellenza: lavoro, formazione, eventi e operatori del territorio ibleo.</p>
          </div>
          <nav className="footer__nav" aria-label="Tutte le sezioni">
            <p className="footer__label">Sezioni</p>
            {[sections.slice(0, 4), sections.slice(4)].map((col, n) => (
              <ul key={n}>
                {col.map(([to, label]) => <li key={to}><Link to={to}>{label}</Link></li>)}
              </ul>
            ))}
          </nav>
          <div className="footer__project">
            <p className="footer__label">Progetto</p>
            <p>Capofila: Associazione Giovanile NOEMA</p>
            <p>CUP G21C25000110003</p>
          </div>
        </div>
        <div className="footer__bottom">
          <p>© {new Date().getFullYear()} HUB 4.0 Ibleo</p>
        </div>
      </div>
    </footer>
  );
}
