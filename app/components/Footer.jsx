import { Link } from './PageLink.jsx';
import Wordmark from './Wordmark.jsx';
import { sections } from './Masthead.jsx';
import { resetConsent } from '../lib/consent.js';

const socials = [
  {
    href: 'https://www.instagram.com/hubibleo4.0/',
    label: 'Instagram',
    icon: (
      <svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
        <rect x="3" y="3" width="18" height="18" rx="5" />
        <circle cx="12" cy="12" r="4" />
        <circle cx="17.5" cy="6.5" r="0.6" fill="currentColor" stroke="none" />
      </svg>
    ),
  },
  {
    href: 'https://www.facebook.com/profile.php?id=61595991207362',
    label: 'Facebook',
    icon: (
      <svg viewBox="0 0 24 24" width="20" height="20" fill="currentColor" aria-hidden="true">
        <path d="M13.5 21v-7.5h2.5l.4-3h-2.9V8.6c0-.9.3-1.5 1.5-1.5h1.5V4.4c-.3 0-1.2-.1-2.2-.1-2.2 0-3.7 1.3-3.7 3.8v2.4H8v3h2.6V21h2.9z" />
      </svg>
    ),
  },
];

// Footer navy sulla griglia della hero: chiude la pagina come la apre.
export default function Footer() {
  return (
    <footer className="footer">
      <div className="container">
        <div className="footer__inner">
          <div className="footer__brand">
            <Wordmark />
            <p>Il punto d’incontro dell’eccellenza: lavoro, formazione, eventi e operatori del territorio ibleo.</p>
            <ul className="footer__social" aria-label="Social">
              {socials.map(({ href, label, icon }) => (
                <li key={label}>
                  <a href={href} target="_blank" rel="noopener noreferrer" aria-label={`${label} (si apre in una nuova scheda)`}>
                    {icon}
                  </a>
                </li>
              ))}
            </ul>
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
          <p className="footer__legal">
            <Link to="/privacy">Privacy policy</Link>
            <Link to="/cookie">Cookie policy</Link>
            <button type="button" className="footer__prefs" onClick={resetConsent}>Preferenze cookie</button>
          </p>
        </div>
      </div>
    </footer>
  );
}
