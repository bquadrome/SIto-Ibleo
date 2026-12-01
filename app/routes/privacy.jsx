import { Link } from '../components/PageLink.jsx';
import { Email, LegalPage, Titolare } from '../components/Legal.jsx';
import { pageTitle } from '../lib/collections.js';
import { seoMeta } from '../lib/seo.js';

export const meta = ({ location }) => seoMeta({
  title: pageTitle('Privacy policy'),
  description: 'Come HUB 4.0 Ibleo tratta i dati personali di chi visita il sito e degli operatori del Marketplace.',
  path: location.pathname,
});

export default function Privacy() {
  return (
    <LegalPage title="Privacy policy" lead="Come trattiamo i dati personali di chi visita il sito e degli operatori presenti nel Marketplace (Regolamento UE 2016/679, GDPR).">
      <h2>Titolare del trattamento</h2>
      <Titolare />

      <h2>Quali dati trattiamo e perché</h2>
      <h3>Dati di navigazione</h3>
      <p>
        Quando visiti il sito, i server che lo ospitano e quelli che forniscono i contenuti registrano automaticamente alcuni dati tecnici:
        indirizzo IP, tipo di browser e dispositivo, data e ora della richiesta, pagina visitata. Servono a far funzionare il sito, a
        proteggerlo da abusi e a risolvere errori. La base giuridica è il nostro legittimo interesse (art. 6.1.f GDPR). Questi dati non
        servono a identificarti e sono conservati per il tempo strettamente necessario, secondo le impostazioni dei fornitori indicati sotto.
      </p>
      <p>Il sito non usa strumenti di statistica né di profilazione. I caratteri tipografici sono serviti dal sito stesso.</p>

      <h3>Dati degli operatori pubblicati nel Marketplace</h3>
      <p>
        Il Marketplace pubblica i dati di contatto professionali di strutture ricettive, ristoratori, attività, agenzie e consorzi del
        territorio: nome dell’attività, indirizzo, telefono, email, sito e profili social. Sono dati già resi pubblici dagli operatori
        (siti web, profili, elenchi) oppure forniti da loro. Li pubblichiamo per far conoscere l’offerta del territorio ibleo, che è uno
        degli obiettivi del progetto, sulla base del legittimo interesse (art. 6.1.f GDPR).
      </p>
      <p>
        Se sei un operatore e vuoi correggere la tua scheda, completarla o toglierla dal sito, scrivi a <Email />: provvediamo senza
        bisogno di motivazioni.
      </p>

      <h3>Modulo di contatto ed email</h3>
      <p>
        Se ci scrivi dalla pagina <Link className="link" to="/contatti">Contatti</Link> o per email, trattiamo il tuo nome, il tuo indirizzo
        email e quello che scrivi nel messaggio. Li usiamo solo per risponderti, sulla base della tua richiesta (art. 6.1.b GDPR), e li
        conserviamo per il tempo necessario a gestirla e comunque non oltre 24 mesi. Non li usiamo per newsletter né per altre comunicazioni.
      </p>
      <p>
        Il sito non ha prenotazioni online. Se scrivi o telefoni a un operatore usando i contatti delle schede, il rapporto è direttamente
        tra te e l’operatore, che tratta i tuoi dati come titolare autonomo.
      </p>

      <h3>Area riservata</h3>
      <p>
        L’area di gestione dei contenuti è usata solo dal team del progetto. Nome utente e password sono gestiti dal servizio di
        autenticazione indicato sotto e servono esclusivamente a proteggere l’accesso.
      </p>

      <h3>Mappe di Google Maps</h3>
      <p>
        Le schede degli operatori mostrano una mappa di Google Maps solo se lo accetti dal banner cookie. In quel caso Google riceve il
        tuo indirizzo IP e può impostare cookie propri. La base giuridica è il tuo consenso (art. 6.1.a GDPR), che puoi revocare in
        qualsiasi momento. Dettagli nella <Link className="link" to="/cookie">cookie policy</Link>.
      </p>

      <h2>Fornitori che trattano dati per nostro conto</h2>
      <div className="table-wrap">
        <table className="table">
          <thead><tr><th scope="col">Fornitore</th><th scope="col">Servizio</th><th scope="col">Dove</th></tr></thead>
          <tbody>
            <tr><th scope="row">Vercel Inc.</th><td>Pubblicazione del sito (hosting)</td><td>USA e rete globale; trasferimento basato sull’EU-U.S. Data Privacy Framework e sulle clausole contrattuali standard</td></tr>
            <tr><th scope="row">Supabase Inc.</th><td>Database dei contenuti, foto e accesso all’area riservata</td><td>Server nell’Unione europea (Francoforte)</td></tr>
            {/* Regione: quella scelta aggiungendo il dominio su Resend. Se non è l'UE (Irlanda), correggere qui. */}
            <tr><th scope="row">Resend</th><td>Invio delle email del modulo di contatto</td><td>Server nell’Unione europea (Irlanda); società con sede negli USA</td></tr>
            <tr><th scope="row">Google Ireland Ltd</th><td>Mappe di Google Maps, solo con il tuo consenso</td><td>UE, con possibili trasferimenti verso gli USA secondo le garanzie di Google</td></tr>
          </tbody>
        </table>
      </div>
      <p>I dati non sono venduti né ceduti a terzi per finalità commerciali.</p>

      <h2>I tuoi diritti</h2>
      <p>
        Puoi chiedere in qualsiasi momento di accedere ai tuoi dati, correggerli, cancellarli, limitarne il trattamento, opporti al
        trattamento e riceverli in un formato portabile (artt. 15–22 GDPR), oltre a revocare il consenso dato. Basta scrivere a <Email />.
        Se ritieni che il trattamento non rispetti la legge, puoi presentare reclamo al Garante per la protezione dei dati personali
        (<a className="link" href="https://www.garanteprivacy.it" rel="noopener">www.garanteprivacy.it</a>).
      </p>

      <h2>Modifiche</h2>
      <p>Possiamo aggiornare questa informativa quando cambiano il sito o i servizi usati. La data in alto indica l’ultima modifica.</p>
    </LegalPage>
  );
}
