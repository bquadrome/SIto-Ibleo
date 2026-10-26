# HUB 4.0 Ibleo · sito

React 19 + React Router 8 (framework mode). Il sito è statico: `react-router build` pre-renderizza in HTML ogni pagina e ogni scheda, così il contenuto si legge anche senza JavaScript ed è indicizzabile. Dopo il caricamento React prende il controllo (navigazione, filtri, menu).

```bash
npm install
npm run dev      # http://localhost:5173
npm run build    # sito statico in build/client
npm run preview  # serve build/client
```

`build/client` si pubblica su qualsiasi hosting statico. Gli indirizzi non pre-renderizzati vanno serviti con `build/client/__spa-fallback.html`.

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
| `/marketplace`, `/marketplace/:id` | `content/operatori.json` |
| `/lavoro`, `/lavoro/:id` | `content/opportunita.json` |
| `/eventi`, `/eventi/:id` | `content/eventi.json` |
| `/news`, `/news/:id` | `content/news.json` |
| `/info-point` | `content/faq.json` |

Filtri solo dove il documento li chiede: tipo di opportunità in Lavoro & Competenze, categoria operatori nel Marketplace. Vivono nell’indirizzo (`/lavoro?tipo=Formazione`), quindi si possono condividere.

## Contenuti di esempio

Le voci con `"esempio": true` non compaiono negli elenchi. Aggiungi `?anteprima` (es. `/marketplace?anteprima`) per vederle e controllare i layout. Le loro schede hanno `noindex`. Le collezioni vuote mostrano uno stato vuoto che dice chi pubblicherà i contenuti.

## Modello per il CMS

| Collezione | Campi principali | Ruolo che la gestisce |
| --- | --- | --- |
| operatori | nome, categoria, descrizione, foto, servizi (servizi/prodotti/esperienze), pacchetti, telefono, email, sito, social, lat + lon (posizione su mappa), link | Growth South |
| opportunita | titolo, tipo (Lavoro / Formazione), proponente, descrizione, scadenza, contatto, link | Metaeuropa |
| eventi | titolo, data, luogo, descrizione, immagini, link (modulo o pagina di iscrizione) | NOEMA |
| luoghi | nome, categoria (Luoghi, Attrattori, Itinerari, Eventi, Contenuti utili), descrizione, testo, foto | Comune di Acate / Consulta |
| faq | domanda, risposta | Comune di Acate / Consulta |
| news | titolo, data, estratto, testo | NOEMA |

NOEMA è amministratore di tutto. Per collegare un CMS headless basta cambiare `loadCollection` in `app/lib/content.server.js` e l’elenco degli id in `react-router.config.js`, poi rilanciare il build a ogni pubblicazione (webhook del CMS verso l’hosting).

## Da completare

- Logo SVG: va nel componente `app/components/Wordmark.jsx` (usato in header e footer).
- Font Paralucent Stencil: oggi il wordmark usa Saira Stencil One come sostituto.
- CMS con utenti e ruoli dei partner (NOEMA amministratore e approvazione).
