import { useEffect, useState } from 'react';
import { NavLink, useLocation } from 'react-router';
import Wordmark from './Wordmark.jsx';

// Le sezioni nell'ordine del documento di specifica.
export const sections = [
  ['/progetto', 'Il progetto'],
  ['/territorio', 'Territorio'],
  ['/lavoro', 'Lavoro & Competenze'],
  ['/marketplace', 'Marketplace'],
  ['/eventi', 'Eventi e Hackathon'],
  ['/info-point', 'Info Point'],
  ['/news', 'News'],
];

export default function Masthead() {
  const [open, setOpen] = useState(false);
  const { pathname } = useLocation();

  useEffect(() => setOpen(false), [pathname]);
  useEffect(() => {
    if (!open) return;
    const onKey = (e) => { if (e.key === 'Escape') setOpen(false); };
    document.addEventListener('keydown', onKey);
    return () => document.removeEventListener('keydown', onKey);
  }, [open]);

  return (
    <header className="topbar">
      <div className="container topbar__inner">
        <Wordmark />
        <button className="topbar__toggle" type="button" aria-expanded={open} aria-controls="menu" onClick={() => setOpen((o) => !o)}>
          {open ? 'Chiudi' : 'Menu'}
        </button>
        <nav className={open ? 'topbar__nav is-open' : 'topbar__nav'} id="menu" aria-label="Sezioni del sito">
          <ul>
            {sections.map(([to, label]) => (
              <li key={to}><NavLink to={to}>{label}</NavLink></li>
            ))}
          </ul>
        </nav>
      </div>
    </header>
  );
}
