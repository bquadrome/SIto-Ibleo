import Faq from '../components/Faq.jsx';
import PageHead from '../components/PageHead.jsx';
import { pageTitle } from '../lib/collections.js';
import { seoMeta } from '../lib/seo.js';
import { loadCollection } from '../lib/content.server.js';
import { usePreview } from '../lib/useHydrated.js';

export async function loader() {
  return { faq: await loadCollection('faq') };
}

// Le domande ora stanno in home: questa pagina non ha link e resta fuori da Google per non duplicarle.
export const meta = ({ location }) => seoMeta({
  title: pageTitle('Info Point'),
  description: 'Info Point digitale di HUB 4.0 Ibleo: le domande frequenti.',
  path: location.pathname,
  noindex: true,
});

export default function InfoPoint({ loaderData }) {
  const preview = usePreview();
  const faq = loaderData.faq.filter((i) => preview || !i.esempio);
  return (
    <main id="main">
      <PageHead title="Info Point digitale" lead="Le domande frequenti." />
      <section className="page-body">
        <div className="container">
          {faq.length ? <Faq items={faq} /> : (
            <div className="empty">
              <h2>Le domande frequenti sono in preparazione.</h2>
              <p>Le risposte alle domande più comuni verranno pubblicate qui.</p>
            </div>
          )}
        </div>
      </section>
    </main>
  );
}
