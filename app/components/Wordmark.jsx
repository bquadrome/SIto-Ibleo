import { Link } from './PageLink.jsx';

// Logo SVG del progetto (bianco, per l'header e il footer navy).
export default function Wordmark() {
  return (
    <Link className="wordmark" to="/" aria-label="HUB 4.0 Ibleo, pagina iniziale" data-logo="">
      <img className="wordmark__logo" src="/Logo%20Hub%204.0.svg" alt="" width="500" height="271" />
    </Link>
  );
}
