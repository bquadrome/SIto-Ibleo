import { useSyncExternalStore } from 'react';

// Consenso ai contenuti di terze parti che usano cookie (oggi solo le mappe di Google Maps).
// Si salva nel browser del visitatore con la data: dopo 6 mesi il banner ricompare (linee guida del Garante, 2021).
// Valori: 'si', 'no', oppure null finché il visitatore non sceglie.
const KEY = 'hub40-consenso-mappe';
const EVENT = 'hub40-consenso';
const DURATA = 180 * 24 * 60 * 60 * 1000;
let memory = null; // se il browser blocca l'archivio, la scelta vale fino al cambio di pagina

function read() {
  let raw;
  try { raw = localStorage.getItem(KEY); } catch { return memory; }
  if (!raw) return null;
  try {
    const { scelta, data } = JSON.parse(raw);
    return Date.now() - data < DURATA ? scelta : null;
  } catch {
    return null; // formato vecchio o rovinato: si richiede di nuovo
  }
}

export function setConsent(scelta) {
  try {
    if (scelta) localStorage.setItem(KEY, JSON.stringify({ scelta, data: Date.now() }));
    else localStorage.removeItem(KEY);
  } catch { memory = scelta; }
  window.dispatchEvent(new Event(EVENT));
}

const subscribe = (cb) => {
  window.addEventListener(EVENT, cb);
  window.addEventListener('storage', cb);
  return () => { window.removeEventListener(EVENT, cb); window.removeEventListener('storage', cb); };
};

// Sul server e nel primo render del browser vale "ancora da decidere": la pagina statica non cambia all'idratazione.
export const useConsent = () => useSyncExternalStore(subscribe, read, () => 'pending');

// Riapre il banner (link "Preferenze cookie" nel footer).
export const resetConsent = () => setConsent(null);
