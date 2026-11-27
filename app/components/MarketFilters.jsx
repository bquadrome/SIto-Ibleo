import { useEffect, useId, useState } from 'react';
import { useSearchParams } from 'react-router';
import Select from './Select.jsx';
import { useHydrated } from '../lib/useHydrated.js';

// Filtri nell'indirizzo (/marketplace?categoria=Artigiani&comune=Modica): si possono condividere.
// Le pagine sono pre-renderizzate senza query string, quindi i filtri valgono solo dopo l'idratazione.
export function useFilters(keys) {
  const hydrated = useHydrated();
  const [params, setParams] = useSearchParams();
  const values = Object.fromEntries(keys.map((k) => [k, hydrated ? params.get(k) || '' : '']));
  const set = (key, v) => setParams((p) => { v ? p.set(key, v) : p.delete(key); return p; }, { replace: true, preventScrollReset: true });
  const reset = () => setParams((p) => { keys.forEach((k) => p.delete(k)); return p; }, { replace: true, preventScrollReset: true });
  const active = keys.some((k) => values[k]);
  return { values, set, reset, active };
}

// Una riga di pulsanti a pillola per la scelta principale (categoria, tipo), con il numero di risultati di ciascuna.
export function Chips({ label, all, options, value, onChange }) {
  return (
    <div className="chips" role="group" aria-label={label}>
      {[{ value: '', label: all }, ...options].map((o) => (
        <button key={o.value || 'all'} type="button" className="chip" aria-pressed={value === o.value} disabled={o.count === 0 && value !== o.value} onClick={() => onChange(o.value)}>
          {o.label}{o.count != null ? <span className="chip__n">{o.count}</span> : null}
        </button>
      ))}
    </div>
  );
}

// Il testo vive nello stato del campo: l'indirizzo si aggiorna dopo, e un campo legato solo all'indirizzo perderebbe lettere.
function SearchField({ id, label, value, placeholder, onChange }) {
  const [text, setText] = useState(value);
  useEffect(() => { setText((t) => (t.trim() === value.trim() ? t : value)); }, [value]);
  return (
    <div className="field field--grow">
      <label htmlFor={id}>{label}</label>
      <input id={id} type="search" value={text} placeholder={placeholder} autoComplete="off"
        onChange={(e) => { setText(e.target.value); onChange(e.target.value.trim()); }} />
    </div>
  );
}

// Cambiare un filtro cambia solo la query string: i dati sono già nella pagina, niente nuova lettura da Supabase.
export const shouldRevalidate = ({ currentUrl, nextUrl, defaultShouldRevalidate }) => (currentUrl.pathname === nextUrl.pathname ? false : defaultShouldRevalidate);

export function Filters({ search, chips, selects = [], count, active, onReset }) {
  const id = useId();
  return (
    <form className="market-filters" role="search" onSubmit={(e) => e.preventDefault()}>
      {chips ? <Chips {...chips} /> : null}
      <div className="market-filters__row">
        {search ? <SearchField id={`${id}-q`} {...search} /> : null}
        {selects.filter((s) => s.options.length).map((s) => (
          <div className="field" key={s.key}>
            <label id={`${id}-${s.key}-l`} htmlFor={`${id}-${s.key}`}>{s.label}</label>
            <Select id={`${id}-${s.key}`} labelId={`${id}-${s.key}-l`} label={s.label} value={s.value} onChange={s.onChange}
              options={[{ value: '', label: s.all }, ...s.options.map((o) => ({ value: o, label: o }))]} />
          </div>
        ))}
        <p className="result-count" role="status" aria-live="polite">
          {count}
          {active ? <button type="button" className="link admin-linkbtn market-filters__reset" onClick={onReset}>Azzera i filtri</button> : null}
        </p>
      </div>
    </form>
  );
}
