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
    <header className="masthead proof">
      <div className="container masthead__inner">
        <Wordmark />
        <button className="masthead__toggle" type="button" aria-expanded={open} aria-controls="menu" onClick={() => setOpen((o) => !o)}>
          {open ? 'Chiudi' : 'Menu'}
        </button>
      </div>
      <nav className={open ? 'container masthead__nav is-open' : 'container masthead__nav'} id="menu" aria-label="Sezioni del sito">
        <ul>
          {sections.map(([to, label]) => (
            <li key={to}><NavLink to={to}>{label}</NavLink></li>
          ))}
        </ul>
      </nav>
    </header>
  );
}
