import { Link } from 'react-router';

// Wordmark provvisorio nel carattere stencil: quando arriva il logo SVG, sostituire il contenuto del Link.
export default function Wordmark({ small = false }) {
  return (
    <Link className={small ? 'wordmark wordmark--small' : 'wordmark'} to="/" aria-label="HUB 4.0 Ibleo, pagina iniziale" data-logo="">
      <span className="wordmark__a">HUB</span> <span className="wordmark__b">4.0</span> <span className="wordmark__a">IBLEO</span>
    </Link>
  );
}
