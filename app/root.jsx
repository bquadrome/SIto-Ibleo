import { isRouteErrorResponse, Links, Meta, Outlet, Scripts, ScrollRestoration } from 'react-router';
import Masthead from './components/Masthead.jsx';
import Footer from './components/Footer.jsx';
import './app.css';

export const links = () => [
  { rel: 'preconnect', href: 'https://fonts.googleapis.com' },
  { rel: 'preconnect', href: 'https://fonts.gstatic.com', crossOrigin: 'anonymous' },
  { rel: 'stylesheet', href: 'https://fonts.googleapis.com/css2?family=Figtree:wght@400;500;700&family=Saira+Stencil+One&display=swap' },
];

export function Layout({ children }) {
  return (
    <html lang="it">
      <head>
        <meta charSet="utf-8" />
        <meta name="viewport" content="width=device-width, initial-scale=1" />
        <Meta />
        <Links />
      </head>
      <body>
        <a className="skip" href="#main">Vai al contenuto</a>
        <Masthead />
        {children}
        <Footer />
        <ScrollRestoration />
        <Scripts />
      </body>
    </html>
  );
}

export default function App() {
  return <Outlet />;
}

export function ErrorBoundary({ error }) {
  const notFound = isRouteErrorResponse(error) && error.status === 404;
  return (
    <main id="main">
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
