import { useEffect, useLayoutEffect, useState } from 'react';
import { useLocation } from 'react-router';
import { NavLink } from './PageLink.jsx';
import Wordmark from './Wordmark.jsx';
import Icon from './Icon.jsx';

// Le sezioni nell'ordine del documento di specifica.
const allSections = [
  ['/progetto', 'Il progetto'],
  ['/community', 'Community'],
  ['/esperienze', 'Esperienze'],
  ['/lavoro', 'Lavoro & Competenze'],
  ['/marketplace', 'Marketplace'],
  ['/hackathon', 'Hackathon'],
  ['/#faq', 'Info Point'],
  ['/news', 'News'],
  ['/contatti', 'Contatti'],
];

// Pagine nascoste per ora: fuori da header e footer. Esistono ancora e si aprono dal loro indirizzo.
// Per rimetterle basta toglierle da questa lista.
const HIDDEN = ['/lavoro', '/news'];
export const sections = allSections.filter(([to]) => !HIDDEN.includes(to));

// L'Info Point è una sezione della home: nel footer c'è, nell'header no. La Home invece c'è solo nell'header.
// Pagine che stanno nel footer ma non nell'header. Itinerari non è in nessuno dei due: ci si arriva da Esperienze.
const HIDDEN_IN_HEADER = [];
const headerSections = [
  ['/', 'Home'],
  ...sections.filter(([to]) => !to.includes('#') && !HIDDEN_IN_HEADER.includes(to)),
];

// Scorrendo in giù l'header si nasconde, scorrendo in su torna. Vicino alla cima resta sempre visibile.
const HIDE_AFTER = 120;
const MIN_DELTA = 6; // ignora i micro movimenti, così l'header non trema

function useHideOnScroll(pathname) {
  const [hidden, setHidden] = useState(false);

  // Layout effect: la pagina nuova entra già con l'header visibile, anche durante la transizione.
  useLayoutEffect(() => setHidden(false), [pathname]);

  useEffect(() => {
    let last = window.scrollY;
    let frame = 0;
    const update = () => {
      frame = 0;
      const y = window.scrollY;
      if (Math.abs(y - last) < MIN_DELTA) return;
      setHidden(y > last && y > HIDE_AFTER);
      last = y;
    };
    const onScroll = () => { if (!frame) frame = requestAnimationFrame(update); };
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => {
      window.removeEventListener('scroll', onScroll);
      cancelAnimationFrame(frame);
    };
  }, []);

  return [hidden, setHidden];
}

export default function Masthead() {
  const [open, setOpen] = useState(false);
  const { pathname } = useLocation();
  const [hidden, setHidden] = useHideOnScroll(pathname);

  useEffect(() => setOpen(false), [pathname]);
  useEffect(() => {
    if (!open) return undefined;
    const onKey = (e) => { if (e.key === 'Escape') setOpen(false); };
    document.addEventListener('keydown', onKey);
    // Col menu aperto (a tutto schermo su telefono) la pagina sotto non scorre.
    document.documentElement.classList.add('menu-open');
    return () => {
      document.removeEventListener('keydown', onKey);
      document.documentElement.classList.remove('menu-open');
    };
  }, [open]);

  const close = () => setOpen(false);

  return (
    <header className={hidden && !open ? 'topbar is-hidden' : 'topbar'} onFocus={() => setHidden(false)}>
      <div className="container topbar__inner">
        <Wordmark />
        <button className={open ? 'topbar__toggle is-open' : 'topbar__toggle'} type="button" aria-expanded={open} aria-controls="menu" onClick={() => setOpen((o) => !o)}>
          <span className="topbar__toggle-label">{open ? 'Chiudi' : 'Menu'}</span>
          <span className="topbar__burger" aria-hidden="true"><span /><span /></span>
        </button>
        <nav className={open ? 'topbar__nav is-open' : 'topbar__nav'} id="menu" aria-label="Sezioni del sito" data-lenis-prevent="">
          <ul>
            {headerSections.map(([to, label], i) => (
              <li key={to} style={{ '--i': i }}>
                <NavLink to={to} end={to === '/'} onClick={close}>
                  <span className="topbar__num" aria-hidden="true">{String(i + 1).padStart(2, '0')}</span>
                  <span className="topbar__name">{label}</span>
                  <Icon name="arrow-right" size={22} className="topbar__arrow" />
                </NavLink>
              </li>
            ))}
          </ul>
          <p className="topbar__extra" style={{ '--i': headerSections.length }}>
            Hai una domanda? <NavLink to="/#faq" onClick={close}>Vai all’Info Point</NavLink>
          </p>
        </nav>
      </div>
    </header>
  );
}
