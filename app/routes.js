import { index, route } from '@react-router/dev/routes';
import { areas } from './lib/collections.js';

export default [
  index('routes/home.jsx'),
  route('progetto', 'routes/progetto.jsx'),
  route('info-point', 'routes/info-point.jsx'),
  route('admin', 'routes/admin.jsx'),
  ...Object.keys(areas).flatMap((path) => [
    route(path, 'routes/elenco.jsx', { id: `elenco-${path}` }),
    route(`${path}/:id`, 'routes/scheda.jsx', { id: `scheda-${path}` }),
  ]),
  route('*', 'routes/non-trovata.jsx'),
];
