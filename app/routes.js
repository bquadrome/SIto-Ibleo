import { index, route } from '@react-router/dev/routes';
import { areas } from './lib/collections.js';

// Marketplace ed Esperienze leggono due collezioni (operatori e proposte): hanno pagine proprie.
const custom = {
  marketplace: ['routes/marketplace.jsx', 'routes/operatore.jsx'],
  esperienze: ['routes/esperienze.jsx', 'routes/proposta.jsx'],
  // Itinerari: elenco con le card della pagina Esperienze, pagina con il percorso tappa per tappa.
  itinerari: ['routes/itinerari.jsx', 'routes/itinerario.jsx'],
};

export default [
  index('routes/home.jsx'),
  route('progetto', 'routes/progetto.jsx'),
  route('community', 'routes/community.jsx'),
  route('info-point', 'routes/info-point.jsx'),
  route('hackathon', 'routes/hackathon.jsx'),
  route('contatti', 'routes/contatti.jsx'),
  route('privacy', 'routes/privacy.jsx'),
  route('cookie', 'routes/cookie.jsx'),
  route('admin', 'routes/admin.jsx'),
  ...Object.keys(areas).flatMap((path) => {
    const [list, detail] = custom[path] || ['routes/elenco.jsx', 'routes/scheda.jsx'];
    return [
      route(path, list, { id: `elenco-${path}` }),
      route(`${path}/:id`, detail, { id: `scheda-${path}` }),
    ];
  }),
  route('*', 'routes/non-trovata.jsx'),
];
