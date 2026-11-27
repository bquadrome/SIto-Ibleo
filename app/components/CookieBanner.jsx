import { Link } from './PageLink.jsx';
import { setConsent, useConsent } from '../lib/consent.js';

// Banner per i cookie di terze parti: le mappe di Google Maps si caricano solo dopo "Accetta".
// Senza scelta o con "Rifiuta" le schede mostrano un riquadro con il link alla mappa.
export default function CookieBanner() {
  const consent = useConsent();
  if (consent !== null) return null;
  return (
    <div className="cookie-banner" role="region" aria-label="Preferenze cookie">
      <p>
        Nelle schede degli operatori usiamo <strong>Google Maps</strong> per mostrare dove si trovano. Google Maps può impostare cookie di terze parti.
        Il resto del sito non usa cookie di profilazione. <Link className="link" to="/cookie">Cookie policy</Link>
      </p>
      <div className="cookie-banner__actions">
        <button type="button" className="btn" onClick={() => setConsent('no')}>Rifiuta</button>
        <button type="button" className="btn btn--primary" onClick={() => setConsent('si')}>Accetta</button>
      </div>
    </div>
  );
}
