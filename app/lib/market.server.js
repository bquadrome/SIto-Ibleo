import { loadCollection } from './content.server.js';

// Pre-rendering di Marketplace ed Esperienze: servono sempre entrambe le collezioni.
export async function loadMarket() {
  const [operatori, proposte] = await Promise.all([loadCollection('operatori'), loadCollection('proposte')]);
  return { operatori, proposte };
}
