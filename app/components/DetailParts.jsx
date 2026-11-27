import Photo from './Photo.jsx';
import { safeUrl, altOf } from '../lib/collections.js';
import { setConsent, useConsent } from '../lib/consent.js';

// Pezzi comuni alle pagine dedicate: valori cliccabili, righe di dati, mappa, foto.

const linkish = new Set(['sito', 'social', 'link']);

// Più numeri nello stesso campo ("+39 333 1 / +39 320 2 (scuola vela)"): un link per numero, la nota resta testo.
function Phones({ v }) {
  const parts = v.split(/\s+\/\s+/).map((p) => p.match(/^([+\d][\d\s./-]{5,}?)\s*(\(.+\))?$/) || [p, p, null]);
  return parts.map(([raw, num, note], n) => (
    <span key={raw} className="phone">
      {n ? <br /> : null}
      <a className="link" href={`tel:${num.replace(/[^\d+]/g, '')}`}>{num.trim()}</a>
      {note ? ` ${note}` : null}
    </span>
  ));
}

export function Value({ field, v }) {
  if (field === 'email' || (field === 'contatto' && v.includes('@') && !v.includes(' '))) return <a className="link" href={`mailto:${v}`}>{v}</a>;
  if (field === 'telefono' || (field === 'contatto' && /^\+?[\d\s./()-]{6,}$/.test(v))) return <Phones v={v} />;
  const u = linkish.has(field) && safeUrl(v);
  return u ? <a className="link" href={u} rel="noopener">{v.replace(/^https?:\/\//, '').replace(/\/$/, '')}</a> : v;
}

export function Rows({ rows }) {
  return <dl>{rows.map(([l, f, v]) => <div key={f}><dt>{l}</dt><dd><Value field={f} v={v} /></dd></div>)}</dl>;
}

// Posizione su Google Maps: dalle coordinate se ci sono, altrimenti da nome e indirizzo.
// La mappa si carica solo con il consenso ai cookie (CookieBanner); senza, resta un riquadro con il link.
export function MapPosition({ lat, lon, name, address }) {
  const consent = useConsent();
  const la = Number(lat), lo = Number(lon);
  const hasCoords = lat != null && lon != null && Number.isFinite(la) && Number.isFinite(lo);
  const query = hasCoords ? `${la},${lo}` : address ? `${name}, ${address}` : '';
  if (!query) return null;
  const q = encodeURIComponent(query);
  const open = `https://www.google.com/maps/search/?api=1&query=${q}`;
  return (
    <div className="map">
      {consent === 'si' ? (
        <iframe className="map__frame" title={`Posizione di ${name} su Google Maps`} src={`https://maps.google.com/maps?q=${q}&z=16&hl=it&output=embed`} loading="lazy" referrerPolicy="no-referrer-when-downgrade" />
      ) : (
        <div className="map__frame map__placeholder">
          <p>La mappa usa Google Maps, che imposta cookie di terze parti.</p>
          <button type="button" className="btn" onClick={() => setConsent('si')}>Mostra la mappa</button>
        </div>
      )}
      <a className="link" href={open} target="_blank" rel="noopener">Apri in Google Maps</a>
    </div>
  );
}

export const paragraphsOf = (item) => (item.testo || item.descrizione || '').split(/\n{2,}/).filter(Boolean);

// Per le pagine che mostrano già la descrizione sotto il titolo: solo il testo completo, senza ripeterla.
export function bodyOf(item) {
  const list = String(item.testo || '').split(/\n{2,}/).map((p) => p.trim()).filter(Boolean);
  return list[0] && list[0] === String(item.descrizione || '').trim() ? list.slice(1) : list;
}

export function Gallery({ item, photos }) {
  if (!photos.length) return null;
  return (
    <div className="gallery">
      {photos.map((src, n) => <Photo key={src} className="" slot={`foto-${n + 2}`} src={src} alt={altOf(item, src)} loading="lazy" width="800" height="600" />)}
    </div>
  );
}
