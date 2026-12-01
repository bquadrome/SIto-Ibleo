import { useId, useRef, useState } from 'react';
import { Link } from '../components/PageLink.jsx';
import PageHead from '../components/PageHead.jsx';
import Select from '../components/Select.jsx';
import { Email } from '../components/Legal.jsx';
import { pageTitle } from '../lib/collections.js';
import { seoMeta } from '../lib/seo.js';
import { LIMITI, MOTIVI, validate } from '../lib/contatti.js';

export const meta = ({ location }) => seoMeta({
  title: pageTitle('Contatti'),
  description: 'Scrivi al team di HUB 4.0 Ibleo: informazioni sul progetto, schede del Marketplace, Community e Hackathon.',
  path: location.pathname,
});

// Funzione Vercel che spedisce la mail con Resend (api/contatti.js). In locale con `npm run dev` non esiste:
// l'invio non riesce e la pagina indica di scrivere direttamente all'email.
const ENDPOINT = '/api/contatti';

export default function Contatti() {
  const id = useId();
  const form = useRef(null);
  const [motivo, setMotivo] = useState(MOTIVI[0].value);
  const [errors, setErrors] = useState({});
  const [status, setStatus] = useState('idle'); // idle | sending | sent | error

  async function submit(e) {
    e.preventDefault();
    const f = new FormData(e.currentTarget);
    const data = {
      nome: String(f.get('nome') || '').trim(),
      email: String(f.get('email') || '').trim(),
      motivo,
      messaggio: String(f.get('messaggio') || '').trim(),
      privacy: f.get('privacy') === 'si',
      sito: String(f.get('sito') || ''), // trappola per i bot: le persone non lo vedono
    };
    const errs = validate(data);
    setErrors(errs);
    const first = Object.keys(errs)[0];
    if (first) {
      form.current?.querySelector(`[name="${first}"]`)?.focus();
      return;
    }
    setStatus('sending');
    try {
      const res = await fetch(ENDPOINT, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(data) });
      if (!res.ok) throw new Error(String(res.status));
      setStatus('sent');
    } catch {
      setStatus('error');
    }
  }

  // L'errore di un campo sparisce appena lo si corregge, senza aspettare un nuovo invio.
  const clearError = (e) => {
    const { name } = e.target;
    if (errors[name]) setErrors(({ [name]: _, ...rest }) => rest);
  };

  // Collega il campo al suo messaggio d'errore, se c'è.
  const err = (name) => (errors[name] ? { 'aria-invalid': true, 'aria-describedby': `${id}-${name}-err` } : {});
  const msg = (name) => (errors[name] ? <p className="field__error" id={`${id}-${name}-err`}>{errors[name]}</p> : null);

  return (
    <main id="main">
      <PageHead title="Contatti" lead="Domande sul progetto, una scheda del Marketplace da correggere, un’idea per la Community: scrivici, ti rispondiamo via email." />
      <section className="page-body">
        <div className="container">
          <div className="contact">
            {status === 'sent' ? (
              <div className="empty" role="status">
                <h2>Messaggio inviato, grazie.</h2>
                <p>Ti rispondiamo all’indirizzo email che ci hai lasciato, di solito entro qualche giorno lavorativo.</p>
              </div>
            ) : (
              <form className="contact-form" ref={form} onSubmit={submit} onChange={clearError} noValidate>
                <div className="contact-form__row">
                  <div className="field">
                    <label htmlFor={`${id}-nome`}>Nome e cognome</label>
                    <input id={`${id}-nome`} name="nome" type="text" autoComplete="name" maxLength={LIMITI.nome} required {...err('nome')} />
                    {msg('nome')}
                  </div>
                  <div className="field">
                    <label htmlFor={`${id}-email`}>Email</label>
                    <input id={`${id}-email`} name="email" type="email" autoComplete="email" inputMode="email" maxLength={LIMITI.email} required {...err('email')} />
                    {msg('email')}
                  </div>
                </div>
                <div className="field">
                  <label id={`${id}-motivo-label`}>Di cosa vuoi parlarci</label>
                  <Select id={`${id}-motivo`} labelId={`${id}-motivo-label`} label="Di cosa vuoi parlarci" value={motivo} options={MOTIVI} onChange={setMotivo} />
                </div>
                <div className="field">
                  <label htmlFor={`${id}-messaggio`}>Messaggio</label>
                  <textarea id={`${id}-messaggio`} name="messaggio" rows={7} maxLength={LIMITI.messaggio} required {...err('messaggio')} />
                  {msg('messaggio')}
                </div>
                <div className="contact-form__trap" aria-hidden="true">
                  <label htmlFor={`${id}-sito`}>Non compilare questo campo</label>
                  <input id={`${id}-sito`} name="sito" type="text" tabIndex={-1} autoComplete="off" />
                </div>
                <div className="field">
                  <label className="consent">
                    <input type="checkbox" name="privacy" value="si" required {...err('privacy')} />
                    <span>Ho letto la <Link className="link" to="/privacy">privacy policy</Link> e acconsento all’uso dei miei dati per ricevere una risposta.</span>
                  </label>
                  {msg('privacy')}
                </div>
                {status === 'error' ? (
                  <p className="field__error" role="alert">Non siamo riusciti a inviare il messaggio. Riprova tra poco oppure scrivici a <Email />.</p>
                ) : null}
                <button type="submit" className="btn btn--primary" disabled={status === 'sending'} aria-busy={status === 'sending'}>
                  {status === 'sending' ? 'Invio in corso…' : 'Invia il messaggio'}
                </button>
              </form>
            )}
          </div>
        </div>
      </section>
    </main>
  );
}
