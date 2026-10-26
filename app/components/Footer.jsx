import { Link } from 'react-router';
import Wordmark from './Wordmark.jsx';
import { sections } from './Masthead.jsx';

export default function Footer() {
  return (
    <footer className="footer proof">
      <div className="container footer__inner">
        <div className="footer__brand"><Wordmark /></div>
        <nav className="footer__nav" aria-label="Tutte le sezioni">
          {[sections.slice(0, 4), sections.slice(4)].map((col, n) => (
            <ul key={n}>
              {col.map(([to, label]) => <li key={to}><Link to={to}>{label}</Link></li>)}
            </ul>
          ))}
        </nav>
        <div className="footer__legal">
          <p>Capofila: Associazione Giovanile NOEMA<br />CUP G21C25000110003</p>
        </div>
      </div>
    </footer>
  );
}
