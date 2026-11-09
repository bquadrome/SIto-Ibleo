import { Link } from '../components/PageLink.jsx';
import PageHead from '../components/PageHead.jsx';
import { pageTitle } from '../lib/collections.js';

export const meta = () => [{ title: pageTitle('Pagina non trovata') }, { name: 'robots', content: 'noindex' }];

export default function NonTrovata() {
  return (
    <main id="main">
      <PageHead
        title="Pagina non trovata"
        lead="L’indirizzo non corrisponde a nessuna pagina del sito."
        meta={<Link className="link" to="/">Vai alla pagina iniziale</Link>}
      />
    </main>
  );
}
