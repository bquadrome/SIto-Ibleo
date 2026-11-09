import { useEffect, useRef, useState } from 'react';
import Icon from './Icon.jsx';

// Menu a tendina al posto del <select> nativo, il cui elenco aperto non si può vestire.
// Segue il pattern "select-only combobox" delle ARIA APG: il focus resta sul pulsante,
// l'opzione attiva è indicata con aria-activedescendant.
// Su desktop l'elenco scende sotto il campo; su telefono sale dal basso come un foglio (vedi app.css).
export default function Select({ id, labelId, label, value, options, onChange }) {
  const [open, setOpen] = useState(false);
  const [active, setActive] = useState(0);
  const root = useRef(null);
  const list = useRef(null);
  const typed = useRef({ text: '', at: 0 });

  const selected = Math.max(0, options.findIndex((o) => o.value === value));
  const listId = `${id}-list`;
  const optId = (i) => `${id}-opt-${i}`;

  const show = (i = selected) => { setActive(i); setOpen(true); };
  const pick = (i) => { setOpen(false); if (options[i].value !== value) onChange(options[i].value); };

  useEffect(() => {
    if (!open) return undefined;
    const away = (e) => { if (!root.current?.contains(e.target)) setOpen(false); };
    document.addEventListener('pointerdown', away);
    return () => document.removeEventListener('pointerdown', away);
  }, [open]);

  useEffect(() => {
    if (open) list.current?.querySelector(`#${CSS.escape(optId(active))}`)?.scrollIntoView({ block: 'nearest' });
  }, [open, active]);

  // Una lettera porta alla prima opzione che comincia così; più lettere di fila affinano la ricerca.
  const typeahead = (key) => {
    const now = Date.now();
    const t = typed.current;
    t.text = now - t.at < 600 ? t.text + key : key;
    t.at = now;
    const from = open ? active : selected;
    const order = [...options.keys()].map((k) => (from + 1 + k) % options.length);
    const hit = order.find((i) => options[i].label.toLowerCase().startsWith(t.text.toLowerCase()));
    if (hit !== undefined) open ? setActive(hit) : pick(hit);
  };

  const onKeyDown = (e) => {
    const last = options.length - 1;
    if (!open) {
      if (['ArrowDown', 'ArrowUp', 'Enter', ' '].includes(e.key)) { e.preventDefault(); show(); }
      else if (e.key.length === 1 && /\S/.test(e.key)) typeahead(e.key);
      return;
    }
    switch (e.key) {
      case 'ArrowDown': e.preventDefault(); setActive((i) => Math.min(last, i + 1)); break;
      case 'ArrowUp': e.preventDefault(); setActive((i) => Math.max(0, i - 1)); break;
      case 'Home': e.preventDefault(); setActive(0); break;
      case 'End': e.preventDefault(); setActive(last); break;
      case 'Enter': case ' ': e.preventDefault(); pick(active); break;
      case 'Escape': e.preventDefault(); setOpen(false); break;
      case 'Tab': setOpen(false); break;
      default: if (e.key.length === 1 && /\S/.test(e.key)) typeahead(e.key);
    }
  };

  return (
    <div className={`select${open ? ' is-open' : ''}`} ref={root}>
      <button type="button" id={id} className="select__button" role="combobox"
        aria-labelledby={`${labelId} ${id}`} aria-haspopup="listbox" aria-controls={listId} aria-expanded={open}
        aria-activedescendant={open ? optId(active) : undefined}
        onClick={() => (open ? setOpen(false) : show())} onKeyDown={onKeyDown}>
        <span className="select__value">{options[selected]?.label}</span>
        <Icon name="chevron-down" size={18} className="select__chevron" />
      </button>
      {open ? <div className="select__backdrop" aria-hidden="true" onClick={() => setOpen(false)} /> : null}
      <div className="select__panel" hidden={!open} data-lenis-prevent="">
        {label ? <p className="select__title" aria-hidden="true">{label}</p> : null}
        <ul className="select__list" id={listId} role="listbox" aria-labelledby={labelId} tabIndex={-1} ref={list}>
          {options.map((o, i) => (
            <li key={o.value} id={optId(i)} role="option" aria-selected={i === selected}
              className={`select__option${i === active ? ' is-active' : ''}`}
              onPointerMove={(e) => { if (e.pointerType === 'mouse') setActive(i); }}
              onPointerDown={(e) => e.preventDefault()} onClick={() => pick(i)}>
              <span>{o.label}</span>
              {i === selected ? <Icon name="check" size={18} className="select__check" /> : null}
            </li>
          ))}
        </ul>
      </div>
    </div>
  );
}
