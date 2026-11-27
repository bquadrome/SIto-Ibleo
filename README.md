# HUB 4.0 Ibleo · sito

React 19 + React Router 8 (framework mode). Il sito è statico: `react-router build` pre-renderizza in HTML ogni pagina e ogni scheda, così il contenuto si legge anche senza JavaScript ed è indicizzabile. Dopo il caricamento React prende il controllo (navigazione, filtri, menu).

```bash
npm install
npm run dev      # http://localhost:5173
npm run build    # sito statico in build/client
npm run preview  # serve build/client
```

`build/client` si pubblica su qualsiasi hosting statico. Gli indirizzi non pre-renderizzati vanno serviti con `build/client/404.html` e stato 404, senza riscrittura con stato 200: gli indirizzi inesistenti restano veri 404 e le schede create dal pannello admin dopo l’ultimo build si aprono comunque nel browser.

## SEO

Imposta `VITE_SITE_URL` sull’hosting: senza, il build non genera sitemap, canonical, immagini social e dati strutturati.

**Collega un deploy hook al pannello admin o rilancia il build a ogni pubblicazione.** Finché il build non la include, una scheda nuova è visibile alle persone ma risponde 404 a Google, quindi non viene indicizzata e non è in `sitemap.xml`.

Il build genera `sitemap.xml` (senza esempi e opportunità scadute), `robots.txt` e `404.html`. I dati strutturati (`app/lib/seo.js`) escono solo con i campi che Google richiede: un’offerta di lavoro senza comune o proponente, o un operatore senza indirizzo, resta senza markup.

## Pannello admin

`/admin` gestisce opportunità, eventi, operatori e news su Supabase (schema in `supabase/schema.sql`, variabili in `.env.example`, da impostare anche sull’hosting). Le modifiche sono online subito: il browser legge i contenuti da Supabase. L’HTML statico, quello che leggono i motori di ricerca, si aggiorna al build successivo.

Si accede con nome utente e password. Supabase Auth lavora solo con le email, quindi il nome utente corrisponde a un’email tecnica che nessuno riceve: `nomeutente@admin.hub40ibleo.invalid`, in minuscolo e senza spazi.

Per ricreare l’accesso: crea l’utente in Supabase (Authentication, Users, Add user, Create new user) con quell’email e con Auto Confirm User attivo, poi aggiungilo agli amministratori dal SQL Editor:

```sql
insert into public.admins (user_id) select id from auth.users where email = 'nomeutente@admin.hub40ibleo.invalid';
```

Il recupero password via email non può funzionare: la password si cambia dalla scheda dell’utente in Supabase.

Cosa va in home (`app/lib/home.js`): le 4 opportunità con la scadenza più vicina, l’evento in evidenza scelto più i 3 più vicini, gli operatori scelti per la vetrina (massimo 4), le 3 news più recenti. Luoghi e FAQ restano nei file JSON.

## Struttura

```
app/
  root.jsx              layout HTML, header, footer, pagina di errore
  routes.js             mappa degli indirizzi
  app.css               stili del sito (importa tokens.css e base.css)
  tokens.css            colori, font e scala del brand
  components/           Masthead, Footer, Wordmark, HubMap, PageHead, Photo
  lib/collections.js    configurazione delle aree: filtri, campi, testi
  lib/content.server.js lettura dei contenuti al build (da sostituire con il CMS)
  routes/               home, progetto, info-point, elenco, scheda, non-trovata
content/*.json          contenuti delle aree dinamiche
react-router.config.js  pre-rendering di pagine e schede
```

| Indirizzo | Contenuti da |
| --- | --- |
| `/` | statica |
| `/progetto` | statica: obiettivi, partner, territorio |
| `/territorio`, `/territorio/:id` | `content/luoghi.json` |
| `/marketplace`, `/marketplace/:id` | `operatori` + `proposte` (in evidenza e collegate all’operatore) |
| `/esperienze`, `/esperienze/:id` | `proposte`: esperienze e pacchetti, con il loro operatore |
| `/lavoro`, `/lavoro/:id` | `content/opportunita.json` |
| `/eventi`, `/eventi/:id` | `content/eventi.json` |
| `/news`, `/news/:id` | `content/news.json` |
| `/#faq` (sezione della home), `/info-point` (senza link, `noindex`) | `content/faq.json` |

Filtri: tipo di opportunità in Lavoro & Competenze; categoria, comune e ricerca nel Marketplace; tipo, tema, comune e ricerca in Esperienze e pacchetti. Vivono nell’indirizzo (`/lavoro?tipo=Formazione`, `/marketplace?categoria=Artigiani&comune=Modica`), quindi si possono condividere. Categorie, temi e comuni suggeriti stanno in `app/lib/collections.js` e `app/lib/marketplace.js`.

## Contenuti di esempio

Le voci con `esempio` attivo non compaiono negli elenchi. Aggiungi `?anteprima` (es. `/marketplace?anteprima`) per vederle e controllare i layout. Le loro schede hanno `noindex`. Le collezioni vuote mostrano uno stato vuoto che dice chi pubblicherà i contenuti.

## Modello per il CMS

| Collezione | Campi principali | Ruolo che la gestisce |
| --- | --- | --- |
| operatori | nome, categoria, comune, descrizione, testo, foto, servizi (servizi e prodotti), indirizzo, lat + lon (dal pulsante “Trova dalla via” nel pannello), telefono, email, sito, social (più profili), link | Growth South |
| proposte | tipo (Esperienza / Pacchetto), titolo, operatore, tema, comune, durata, periodo, prezzo indicativo, descrizione, testo, cosa include, immagini, contatto, link, promossa (massimo 6 in evidenza nel Marketplace) | Growth South |
| opportunita | titolo, tipo (Lavoro / Formazione), proponente, descrizione, scadenza, contatto, link | Metaeuropa |
| eventi | titolo, data, luogo, descrizione, immagini, link (modulo o pagina di iscrizione) | NOEMA |
| luoghi | nome, categoria (Luoghi, Attrattori, Itinerari, Eventi, Contenuti utili), descrizione, testo, foto | Comune di Acate / Consulta |
| faq | domanda, risposta | Comune di Acate / Consulta |
| news | titolo, data, estratto, testo | NOEMA |

Il pannello admin ha un solo utente: la colonna qui sopra indica chi fornisce i contenuti, non chi accede.

## Da completare

- Logo SVG: va nel componente `app/components/Wordmark.jsx` (usato in header e footer).
- Font Paralucent Stencil: oggi il wordmark usa Saira Stencil One come sostituto.
