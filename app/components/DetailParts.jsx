import Photo from './Photo.jsx';
import { safeUrl, altOf } from '../lib/collections.js';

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

// Posizione su mappa (OpenStreetMap) quando la scheda ha lat e lon.
export function MapPosition({ lat, lon, name }) {
  const la = Number(lat), lo = Number(lon);
  if (lat == null || lon == null || !Number.isFinite(la) || !Number.isFinite(lo)) return null;
  const d = 0.006;
  const embed = `https://www.openstreetmap.org/export/embed.html?bbox=${lo - d},${la - d},${lo + d},${la + d}&layer=mapnik&marker=${la},${lo}`;
  return (
    <div className="map">
      <iframe className="map__frame" title={`Posizione di ${name} sulla mappa`} src={embed} loading="lazy" />
      <a className="link" href={`https://www.openstreetmap.org/?mlat=${la}&mlon=${lo}#map=16/${la}/${lo}`} rel="noopener">Apri la mappa</a>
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
