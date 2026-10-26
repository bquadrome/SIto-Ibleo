import { Link } from 'react-router';
import Wordmark from './Wordmark.jsx';
import { sections } from './Masthead.jsx';

export default function Footer() {
  return (
    <footer className="footer proof">
      <div className="container footer__inner">
        <div className="footer__brand"><Wordmark /></div>
        <nav className="footer__nav" aria-label="Tutte le sezioni">
          {[sections.slice(0, 4), sections.slice(4)].map((col, n) => (
            <ul key={n}>
              {col.map(([to, label]) => <li key={to}><Link to={to}>{label}</Link></li>)}
            </ul>
          ))}
        </nav>
        <div className="footer__legal">
          <p>Capofila: Associazione Giovanile NOEMA<br />CUP G21C25000110003</p>
          <p className="footer__credits" data-credits="">
            Fotografie: <a href="https://commons.wikimedia.org/wiki/File:Erntezeit_auf_dem_D%C3%A4nischen_Wohld.jpg">Jörg Braukmann</a> (CC BY-SA 4.0),{' '}
            <a href="https://commons.wikimedia.org/wiki/File:Matin_ensoleill%C3%A9_au_march%C3%A9_de_la_Terrasse.jpg">Touam (Hervé Agnoux)</a> (CC BY-SA 4.0),{' '}
            <a href="https://commons.wikimedia.org/wiki/File:CM_Deep_Ellum_12122018-28_(1).jpg">Thecommondesk</a> (CC BY-SA 4.0),{' '}
            <a href="https://commons.wikimedia.org/wiki/File:Cowork_Videmonte.jpg">Hipersyl</a> (CC BY-SA 4.0),{' '}
            <a href="https://commons.wikimedia.org/wiki/File:Alley_in_Gamla_Stan,_Stockholm.jpg">OleNeitzel</a> (CC BY 4.0), Wikimedia Commons
          </p>
        </div>
      </div>
    </footer>
  );
}
