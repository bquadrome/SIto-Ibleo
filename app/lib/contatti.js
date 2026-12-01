// Regole del modulo contatti, uguali nel browser (app/routes/contatti.jsx) e sul server (api/contatti.js).

export const MOTIVI = [
  { value: 'progetto', label: 'Informazioni sul progetto' },
  { value: 'operatore', label: 'Sono un operatore del territorio' },
  { value: 'community', label: 'Community e Hackathon' },
  { value: 'altro', label: 'Altro' },
];

export const LIMITI = { nome: 120, email: 200, messaggio: 5000 };

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

// Restituisce un errore per campo; oggetto vuoto se è tutto a posto.
export function validate(d) {
  const e = {};
  if (!d.nome) e.nome = 'Scrivi il tuo nome.';
  else if (d.nome.length > LIMITI.nome) e.nome = 'Il nome è troppo lungo.';
  if (!d.email) e.email = 'Scrivi la tua email, ci serve per risponderti.';
  else if (d.email.length > LIMITI.email || !EMAIL_RE.test(d.email)) e.email = 'Questa email non sembra corretta.';
  if (!d.messaggio) e.messaggio = 'Scrivi il messaggio.';
  else if (d.messaggio.length > LIMITI.messaggio) e.messaggio = `Il messaggio supera i ${LIMITI.messaggio} caratteri.`;
  if (!d.privacy) e.privacy = 'Per inviare il messaggio devi aver letto la privacy policy.';
  return e;
}
