import { useEffect, useRef, useState } from 'react';
import { Link } from './PageLink.jsx';

// Fila di card ad arco che scorre all'infinito, come nel riferimento.
// La fila è ripetuta sei volte e trasla di metà: metà fila supera sempre la larghezza dello schermo,
// quindi il giro si chiude senza buchi. Le copie sono nascoste agli screen reader e al tab.
// Ferma fuori schermo, al focus da tastiera e con la riduzione del movimento; non si ferma col mouse e non ha pulsante (su richiesta).
const COPIES = 6;

export default function ArchMarquee({ items }) {
  const ref = useRef(null);
  const state = useRef({ seen: false, focus: false });
  const [running, setRunning] = useState(false);

  useEffect(() => {
    const el = ref.current;
    const reduce = matchMedia('(prefers-reduced-motion: reduce)');
    const sync = () => {
      const s = state.current;
      setRunning(s.seen && !s.focus && !reduce.matches);
    };
    const on = (key, value) => () => { state.current[key] = value; sync(); };
    const track = el.querySelector('.arches__track');
    const handlers = [['focusin', on('focus', true)], ['focusout', on('focus', false)]];
    handlers.forEach(([t, h]) => track.addEventListener(t, h));
    const io = new IntersectionObserver(([e]) => { state.current.seen = e.isIntersecting; sync(); });
    io.observe(el);
    reduce.addEventListener('change', sync);
    sync();
    return () => {
      handlers.forEach(([t, h]) => track.removeEventListener(t, h));
      io.disconnect();
      reduce.removeEventListener('change', sync);
    };
  }, []);

  const n = items.length;
  const all = Array.from({ length: COPIES }, () => items).flat();
  return (
    <div className={running ? 'arches is-running' : 'arches'} ref={ref}>
      <div className="arches__viewport">
        <ul className="arches__track" aria-label="Accesso rapido alle aree">
          {all.map(([to, photo, name, line, lead], i) => {
            const copy = i >= n;
            return (
              <li key={`${to}-${i}`} className={lead ? 'arch arch--lead' : 'arch'} aria-hidden={copy ? 'true' : undefined}>
                <Link to={to} tabIndex={copy ? -1 : undefined} aria-label={copy ? undefined : `${name}: ${line}`}>
                  <span className="arch__photo" data-slot={copy ? undefined : `area-${to.slice(1)}`} data-alt={copy ? undefined : `Foto verticale per l’area ${name}`}>
                    <img src={photo} alt="" width="480" height="640" loading={i < n ? 'eager' : 'lazy'} />
                  </span>
                </Link>
              </li>
            );
          })}
        </ul>
      </div>
    </div>
  );
}
