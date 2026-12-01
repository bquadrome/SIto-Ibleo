import PageHead from './PageHead.jsx';
import { AGGIORNATA, TITOLARE } from '../lib/legal.js';

// Un dato del titolare, oppure un segnaposto ben visibile se manca ancora.
export function Dato({ v }) {
  return v ? v : <mark className="todo">[da completare]</mark>;
}

export function Email() {
  return TITOLARE.email ? <a className="link" href={`mailto:${TITOLARE.email}`}>{TITOLARE.email}</a> : <Dato />;
}

export function Titolare() {
  return (
    <p>
      {TITOLARE.nome}, capofila del progetto HUB 4.0 Ibleo (CUP G21C25000110003).<br />
      {TITOLARE.sede && <>Sede: {TITOLARE.sede} · </>}Codice fiscale: <Dato v={TITOLARE.codiceFiscale} /><br />
      Email: <Email /> · PEC:{' '}
      {TITOLARE.pec ? <a className="link" href={`mailto:${TITOLARE.pec}`}>{TITOLARE.pec}</a> : <Dato />}
    </p>
  );
}

export function LegalPage({ title, lead, children }) {
  return (
    <main id="main">
      <PageHead title={title} lead={lead} meta={`Ultimo aggiornamento: ${AGGIORNATA}`} />
      <section className="page-body">
        <div className="container prose legal">{children}</div>
      </section>
    </main>
  );
}
