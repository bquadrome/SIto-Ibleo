// Funzione Vercel: riceve il modulo della pagina Contatti e lo spedisce per email con Resend.
//
// Variabili d'ambiente su Vercel (mai con il prefisso VITE_, finirebbero nel browser):
//   RESEND_API_KEY          chiave Resend con solo permesso di invio, limitata a hubibleo.it
//   CONTATTI_DESTINATARI    chi riceve i messaggi, separati da virgola
//   CONTATTI_MITTENTE       facoltativa, di default "HUB 4.0 Ibleo <assistenza@hubibleo.it>"
//
// Risponde all'indirizzo del visitatore: in Gmail basta premere "Rispondi".

import { MOTIVI, validate } from '../app/lib/contatti.js';

const MITTENTE = 'HUB 4.0 Ibleo <assistenza@hubibleo.it>';
const MAX_BODY = 20_000; // byte: il messaggio più lungo ammesso ci sta largo

const json = (status, body) => Response.json(body, { status, headers: { 'Cache-Control': 'no-store' } });

// Niente a capo nei campi che finiscono nell'oggetto della mail.
const oneLine = (s) => s.replace(/[\r\n]+/g, ' ').trim();

export async function POST(request) {
  // Solo dal sito stesso: un'altra pagina non può usare il modulo per spedire mail.
  const origin = request.headers.get('origin');
  if (origin && new URL(origin).host !== request.headers.get('host')) return json(403, { error: 'origine' });

  const raw = await request.text();
  if (raw.length > MAX_BODY) return json(413, { error: 'troppo lungo' });

  let input;
  try { input = JSON.parse(raw); } catch { return json(400, { error: 'formato' }); }
  const str = (v) => (typeof v === 'string' ? v.trim() : '');
  const data = {
    nome: oneLine(str(input.nome)),
    email: str(input.email),
    motivo: str(input.motivo),
    messaggio: str(input.messaggio),
    privacy: input.privacy === true,
  };

  // Trappola per i bot: il campo nascosto è pieno. Rispondiamo "ok" senza spedire niente.
  if (str(input.sito)) return json(200, { ok: true });

  const errors = validate(data);
  if (Object.keys(errors).length) return json(400, { errors });

  const key = process.env.RESEND_API_KEY;
  const to = (process.env.CONTATTI_DESTINATARI || '').split(',').map((s) => s.trim()).filter(Boolean);
  if (!key || !to.length) {
    console.error('Contatti: mancano RESEND_API_KEY o CONTATTI_DESTINATARI');
    return json(500, { error: 'configurazione' });
  }

  const motivo = (MOTIVI.find((m) => m.value === data.motivo) || MOTIVI.at(-1)).label;
  const res = await fetch('https://api.resend.com/emails', {
    method: 'POST',
    headers: { Authorization: `Bearer ${key}`, 'Content-Type': 'application/json' },
    body: JSON.stringify({
      from: process.env.CONTATTI_MITTENTE || MITTENTE,
      to,
      reply_to: data.email,
      subject: `Contatti sito · ${motivo} · ${data.nome}`,
      text: [
        `Nome: ${data.nome}`,
        `Email: ${data.email}`,
        `Argomento: ${motivo}`,
        '',
        data.messaggio,
        '',
        '—',
        'Inviato dal modulo della pagina Contatti di hubibleo.it. Rispondi a questa mail per scrivere direttamente a chi ti ha contattato.',
      ].join('\n'),
    }),
  });

  if (!res.ok) {
    console.error('Contatti: Resend ha risposto', res.status, await res.text());
    return json(502, { error: 'invio' });
  }
  return json(200, { ok: true });
}
