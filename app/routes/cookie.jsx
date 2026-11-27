import { Link } from '../components/PageLink.jsx';
import { LegalPage, Titolare } from '../components/Legal.jsx';
import { pageTitle } from '../lib/collections.js';
import { resetConsent, useConsent } from '../lib/consent.js';
import { seoMeta } from '../lib/seo.js';

export const meta = ({ location }) => seoMeta({
  title: pageTitle('Cookie policy'),
  description: 'Cookie e strumenti simili usati dal sito HUB 4.0 Ibleo e come gestire il consenso.',
  path: location.pathname,
});

const STATO = { si: 'hai accettato le mappe di Google Maps', no: 'hai rifiutato le mappe di Google Maps', pending: null };

export default function Cookie() {
  const consent = useConsent();
  const stato = consent === null ? 'non hai ancora scelto' : STATO[consent];
  return (
    <LegalPage title="Cookie policy" lead="Quali cookie e strumenti simili usa il sito, a cosa servono e come gestire il tuo consenso.">
      <h2>In breve</h2>
      <p>
        Il sito non usa cookie di statistica né di profilazione. Usa solo quello che serve a farlo funzionare e, se lo accetti, le mappe
        di Google Maps nelle schede degli operatori.
      </p>

      <h2>Strumenti tecnici</h2>
      <p>Non richiedono consenso perché servono al funzionamento del sito (art. 122 del Codice privacy). Sono salvati nel tuo browser.</p>
      <div className="table-wrap">
        <table className="table">
          <thead><tr><th scope="col">Nome</th><th scope="col">A cosa serve</th><th scope="col">Durata</th></tr></thead>
          <tbody>
            <tr><th scope="row">hub40-consenso-mappe</th><td>Ricorda la tua scelta sul banner cookie, così non te la chiediamo a ogni pagina</td><td>6 mesi, poi la scelta viene richiesta</td></tr>
            <tr><th scope="row">sb-…-auth-token</th><td>Solo nell’area riservata del team: mantiene l’accesso di chi gestisce i contenuti</td><td>Fino all’uscita dall’area riservata</td></tr>
          </tbody>
        </table>
      </div>

      <h2>Cookie di terze parti, con il tuo consenso</h2>
      <div className="table-wrap">
        <table className="table">
          <thead><tr><th scope="col">Servizio</th><th scope="col">A cosa serve</th><th scope="col">Informative</th></tr></thead>
          <tbody>
            <tr>
              <th scope="row">Google Maps (Google Ireland Ltd)</th>
              <td>Mostra la posizione degli operatori nelle loro schede. Google può impostare cookie propri, anche per finalità sue.</td>
              <td>
                <a className="link" href="https://policies.google.com/privacy?hl=it" rel="noopener">Privacy di Google</a><br />
                <a className="link" href="https://policies.google.com/technologies/cookies?hl=it" rel="noopener">Cookie di Google</a>
              </td>
            </tr>
          </tbody>
        </table>
      </div>
      <p>Senza consenso la mappa non si carica: al suo posto c’è un riquadro con il link per aprirla direttamente su Google Maps.</p>

      <h2>Come gestire il consenso</h2>
      <p>
        {stato ? <>In questo browser {stato}. </> : null}
        Puoi cambiare scelta quando vuoi da qui o dal link “Preferenze cookie” in fondo a ogni pagina.
      </p>
      <p><button type="button" className="btn" onClick={resetConsent}>Cambia le preferenze</button></p>
      <p>
        Puoi anche cancellare o bloccare cookie e dati dei siti dalle impostazioni del browser. In quel caso il banner ricompare alla
        visita successiva.
      </p>

      <h2>Titolare</h2>
      <Titolare />
      <p>Per tutto ciò che riguarda i dati personali vedi la <Link className="link" to="/privacy">privacy policy</Link>.</p>
    </LegalPage>
  );
}
