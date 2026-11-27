import { data } from 'react-router';
import { Link } from '../components/PageLink.jsx';
import PageHead from '../components/PageHead.jsx';
import Photo from '../components/Photo.jsx';
import { Gallery, Rows, bodyOf } from '../components/DetailParts.jsx';
import { OperatorCard } from '../components/MarketCards.jsx';
import { altOf, images, pageTitle, safeUrl } from '../lib/collections.js';
import { fetchMarket, operatoreDi } from '../lib/marketplace.js';
import { loadMarket } from '../lib/market.server.js';
import { seoMeta } from '../lib/seo.js';
import { usePreview } from '../lib/useHydrated.js';

const pick = ({ operatori, proposte }, id) => {
  const item = proposte.find((p) => String(p.id) === id) || null;
  return { item, operatore: item ? operatoreDi(operatori, item) : null };
};

export const loader = async ({ params }) => pick(await loadMarket(), params.id);

export async function clientLoader({ params, serverLoader }) {
  const market = await fetchMarket(async () => {
    const s = await serverLoader();
    return { operatori: s.operatore ? [s.operatore] : [], proposte: s.item ? [s.item] : [] };
  });
  const result = pick(market, params.id);
  if (!result.item) throw data('Scheda non trovata', { status: 404 });
  return result;
}
clientLoader.hydrate = true;

export const meta = ({ loaderData, location }) => {
  const item = loaderData?.item;
  if (!item) return [{ title: pageTitle('Scheda non trovata') }, { name: 'robots', content: 'noindex' }];
  return seoMeta({
    title: pageTitle(item.titolo),
    description: item.descrizione || `${item.tipo || 'Proposta'} nel territorio ibleo, su HUB 4.0 Ibleo.`,
    path: location.pathname,
    image: images(item)[0],
    noindex: Boolean(item.esempio),
  });
};

export default function Proposta({ loaderData }) {
  const { item, operatore } = loaderData;
  const preview = usePreview();
  if (!item) return <main id="main" />;

  const [cover, ...photos] = images(item);
  const paragraphs = bodyOf(item);
  const comune = item.comune || operatore?.comune;
  const facts = [['Tipo', 'tipo', item.tipo], ['Tema', 'tema', item.tema], ['Durata', 'durata', item.durata], ['Periodo', 'periodo', item.periodo], ['Prezzo indicativo', 'prezzo', item.prezzo], ['Comune', 'comune', comune]].filter(([, , v]) => v);
  // Senza un contatto proprio valgono quelli dell'operatore.
  const contatti = item.contatto
    ? [['Contatto', 'contatto', item.contatto]]
    : [['Telefono', 'telefono', operatore?.telefono], ['Email', 'email', operatore?.email]].filter(([, , v]) => v);
  const info = safeUrl(item.link) || safeUrl(operatore?.link) || (operatore?.email ? `mailto:${operatore.email}` : null);
  const back = `/esperienze${preview ? '?anteprima' : ''}`;

  return (
    <main id="main">
      <PageHead title={item.titolo} lead={item.descrizione} meta={<><Link className="link" to={back}>Esperienze e pacchetti</Link>{item.tipo ? ` · ${item.tipo}` : ''}{operatore ? ` · di ${operatore.nome}` : ''}</>} />
      <section className="page-body">
        <div className="container detail">
          <div className="detail__main">
            {cover ? <Photo className="detail__cover" slot="copertina" src={cover} alt={altOf(item, cover)} fetchPriority="high" width="1200" height="675" /> : null}
            {paragraphs.length ? (
              <div className="prose">
                {paragraphs.map((p, n) => <p key={n}>{p}</p>)}
              </div>
            ) : null}
            {item.include?.length ? (
              <div className="detail__block">
                <h2>Cosa include</h2>
                <ul className="check-list">
                  {item.include.map((s) => <li key={s}>{s}</li>)}
                </ul>
              </div>
            ) : null}
            <Gallery item={item} photos={photos} />
            {operatore ? (
              <div className="detail__block">
                <h2>Chi la propone</h2>
                <div className="detail__organizer"><OperatorCard item={operatore} preview={preview} /></div>
              </div>
            ) : null}
          </div>

          <aside className="detail__aside" aria-label="Informazioni">
            {facts.length ? <Rows rows={facts} /> : null}
            <div className="detail__cta">
              <h2>Come prenotare</h2>
              {contatti.length ? <Rows rows={contatti} /> : null}
              {info ? <a className="btn btn--primary" href={info} rel="noopener">Richiedi informazioni</a> : null}
              <p className="detail__note">Nessun pagamento online: disponibilità e prezzo si concordano con l’operatore.</p>
            </div>
          </aside>
        </div>
      </section>
    </main>
  );
}
