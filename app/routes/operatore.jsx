import { data } from 'react-router';
import { Link } from '../components/PageLink.jsx';
import PageHead from '../components/PageHead.jsx';
import Photo from '../components/Photo.jsx';
import { Gallery, MapPosition, Rows, bodyOf } from '../components/DetailParts.jsx';
import { OfferCard } from '../components/MarketCards.jsx';
import { altOf, images, oggi, pageTitle, safeUrl } from '../lib/collections.js';
import { fetchMarket, proposteDi, socialLinks } from '../lib/marketplace.js';
import { loadMarket } from '../lib/market.server.js';
import { schedaLd, seoMeta } from '../lib/seo.js';
import { usePreview } from '../lib/useHydrated.js';

const pick = ({ operatori, proposte }, id) => {
  const item = operatori.find((o) => String(o.id) === id) || null;
  return { item, proposte: item ? proposte.filter((p) => p.operatore === item.id) : [], oggi: oggi() };
};

// Una scheda creata dopo il build non è nei dati del server: decide il clientLoader se esiste davvero.
export const loader = async ({ params }) => pick(await loadMarket(), params.id);

export async function clientLoader({ params, serverLoader }) {
  const market = await fetchMarket(async () => {
    const s = await serverLoader();
    return { operatori: s.item ? [s.item] : [], proposte: s.proposte };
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
    title: pageTitle(item.nome),
    description: item.descrizione || `${item.nome}: scheda nel Marketplace di HUB 4.0 Ibleo.`,
    path: location.pathname,
    image: images(item)[0],
    noindex: Boolean(item.esempio),
    jsonLd: [schedaLd('marketplace', item, location.pathname, loaderData.oggi)],
  });
};

export default function Operatore({ loaderData }) {
  const { item, proposte } = loaderData;
  const preview = usePreview();
  if (!item) return <main id="main" />;

  const [cover, ...photos] = images(item);
  const paragraphs = bodyOf(item);
  const offerte = proposteDi(proposte, item.id, preview);
  const social = socialLinks(item);
  // Il comune si aggiunge solo se l'indirizzo non lo contiene già ("…, 97100 Ragusa (RG)").
  const indirizzo = item.indirizzo && item.comune && item.indirizzo.toLowerCase().includes(item.comune.toLowerCase())
    ? item.indirizzo
    : [item.indirizzo, item.comune].filter(Boolean).join(', ');
  const contatti = [['Indirizzo', 'indirizzo', indirizzo], ['Telefono', 'telefono', item.telefono], ['Email', 'email', item.email], ['Sito web', 'sito', item.sito]].filter(([, , v]) => v);
  const info = safeUrl(item.link) || (item.email ? `mailto:${item.email}` : null);
  const kind = [item.categoria, item.comune].filter(Boolean).join(' · ');
  const back = `/marketplace${preview ? '?anteprima' : ''}`;

  return (
    <main id="main">
      <PageHead title={item.nome} lead={item.descrizione} meta={<><Link className="link" to={back}>Marketplace</Link>{kind ? ` · ${kind}` : ''}</>} />
      <section className="page-body">
        <div className="container detail">
          <div className="detail__main">
            {cover ? <Photo className="detail__cover" slot="copertina" src={cover} alt={altOf(item, cover)} fetchPriority="high" width="1200" height="675" /> : null}
            {paragraphs.length ? (
              <div className="prose">
                {paragraphs.map((p, n) => <p key={n}>{p}</p>)}
              </div>
            ) : null}
            {item.servizi?.length ? (
              <div className="detail__block">
                <h2>Servizi e prodotti</h2>
                <ul className="tag-list">
                  {item.servizi.map((s) => <li key={s}>{s}</li>)}
                </ul>
              </div>
            ) : null}
            {offerte.length ? (
              <div className="detail__block">
                <h2>Esperienze e pacchetti</h2>
                <ul className="market-grid market-grid--two">
                  {offerte.map((p) => <li key={p.id}><OfferCard item={p} preview={preview} /></li>)}
                </ul>
              </div>
            ) : null}
            <Gallery item={item} photos={photos} />
          </div>

          <aside className="detail__aside" aria-label="Contatti">
            <div className="detail__cta">
              <h2>Contatti</h2>
              {contatti.length ? <Rows rows={contatti} /> : <p>I contatti di questo operatore sono in aggiornamento.</p>}
              {social.length ? (
                <ul className="social-links" aria-label="Profili social">
                  {social.map((s) => <li key={s.href}><a className="pill-link" href={s.href} rel="noopener" target="_blank">{s.label}</a></li>)}
                </ul>
              ) : null}
              {info ? <a className="btn btn--primary" href={info} rel="noopener">Richiedi informazioni</a> : null}
              <p className="detail__note">Nessuna vendita online: ci si accorda direttamente con l’operatore.</p>
            </div>
            <MapPosition lat={item.lat} lon={item.lon} name={item.nome} />
          </aside>
        </div>
      </section>
    </main>
  );
}
