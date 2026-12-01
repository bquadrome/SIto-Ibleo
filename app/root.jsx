import { isRouteErrorResponse, Links, Meta, Outlet, Scripts, ScrollRestoration, useLocation } from 'react-router';
import { MotionConfig } from 'framer-motion';
import Masthead from './components/Masthead.jsx';
import Footer from './components/Footer.jsx';
import CookieBanner from './components/CookieBanner.jsx';
import { useSmoothScroll } from './components/Motion.jsx';
import 'lenis/dist/lenis.css';
// Figtree servito dal sito stesso (niente richieste a Google Fonts): solo i pesi usati, caratteri latini.
import '@fontsource/figtree/latin-400.css';
import '@fontsource/figtree/latin-500.css';
import '@fontsource/figtree/latin-700.css';
import './app.css';

export const links = () => [
  { rel: 'icon', href: '/favicon.svg', type: 'image/svg+xml' },
  { rel: 'icon', href: '/favicon-48.png', sizes: '48x48', type: 'image/png' },
  { rel: 'icon', href: '/favicon.ico', sizes: '16x16 32x32 48x48' },
  { rel: 'apple-touch-icon', href: '/apple-touch-icon.png' },
];

// Il pannello admin è uno strumento di lavoro: niente header, footer e scorrimento morbido del sito.
const useIsAdmin = () => useLocation().pathname.split('/')[1] === 'admin';

export function Layout({ children }) {
  const admin = useIsAdmin();
  return (
    <html lang="it">
      <head>
        <meta charSet="utf-8" />
        <meta name="viewport" content="width=device-width, initial-scale=1" />
        <Meta />
        <Links />
        <noscript dangerouslySetInnerHTML={{ __html: '<style>[data-reveal]{opacity:1!important;transform:none!important}.faq__panel{height:auto!important;opacity:1!important}</style>' }} />
      </head>
      <body>
        <a className="skip" href="#main">Vai al contenuto</a>
        <MotionConfig reducedMotion="user">
          {admin ? null : <Masthead />}
          {children}
          {admin ? null : <Footer />}
          {admin ? null : <CookieBanner />}
        </MotionConfig>
        <ScrollRestoration />
        <Scripts />
      </body>
    </html>
  );
}

export default function App() {
  useSmoothScroll(!useIsAdmin());
  return <Outlet />;
}

export function ErrorBoundary({ error }) {
  const notFound = isRouteErrorResponse(error) && error.status === 404;
  return (
    <main id="main">
      <title>{`${notFound ? 'Pagina non trovata' : 'Errore'}, HUB 4.0 Ibleo`}</title>
      <section className="page-head proof">
        <div className="container page-head__inner">
          <h1>{notFound ? 'Pagina non trovata' : 'Qualcosa non ha funzionato'}</h1>
          <p className="lead">{notFound ? 'L’indirizzo non corrisponde a nessuna pagina del sito.' : 'Ricarica la pagina tra qualche istante.'}</p>
          <p className="page-head__meta"><a className="link" href="/">Vai alla pagina iniziale</a></p>
        </div>
      </section>
    </main>
  );
}
