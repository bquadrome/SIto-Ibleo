import { useEffect, useState } from 'react';

// Le pagine sono pre-renderizzate senza query string: filtri e ?anteprima si applicano solo dopo l'idratazione,
// così il primo render del browser coincide con l'HTML statico.
export function useHydrated() {
  const [hydrated, setHydrated] = useState(false);
  useEffect(() => setHydrated(true), []);
  return hydrated;
}

export function usePreview() {
  const hydrated = useHydrated();
  return hydrated && new URLSearchParams(window.location.search).has('anteprima');
}
