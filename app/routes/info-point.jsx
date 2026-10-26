import PageHead from '../components/PageHead.jsx';
import { pageTitle } from '../lib/collections.js';
import { loadCollection } from '../lib/content.server.js';
import { usePreview } from '../lib/useHydrated.js';

// FAQ da /content/faq.json: [{ "domanda": "...", "risposta": "..." }]
export async function loader() {
  return { faq: await loadCollection('faq') };
}

export const meta = () => [
  { title: pageTitle('Info Point') },
  { name: 'description', content: 'Info Point digitale di HUB 4.0 Ibleo: le domande frequenti.' },
];

export default function InfoPoint({ loaderData }) {
  const preview = usePreview();
  const faq = loaderData.faq.filter((i) => preview || !i.esempio);
  return (
    <main id="main">
      <PageHead title="Info Point digitale" lead="Le domande frequenti." />
      <section className="page-body">
        <div className="container">
          {faq.length ? (
            <div className="faq">
              {faq.map((i) => (
                <details key={i.domanda}><summary>{i.domanda}</summary><div>{i.risposta}</div></details>
              ))}
            </div>
          ) : (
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
