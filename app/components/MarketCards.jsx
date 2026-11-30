import { Link } from './PageLink.jsx';
import Icon from './Icon.jsx';
import { images, altOf } from '../lib/collections.js';

// Card di un operatore: foto, categoria e comune, nome, descrizione breve e i primi servizi.
// Tutta la card porta alla scheda. Usata in home (vetrina), nel Marketplace e nella scheda di una proposta.
export function OperatorCard({ item, preview, heading: H = 'h3', tags = 3 }) {
  const img = images(item)[0];
  const kind = [item.categoria, item.comune].filter(Boolean).join(' · ');
  return (
    <Link className="operator" to={`/marketplace/${item.id}${preview ? '?anteprima' : ''}`}>
      <figure className="operator__media" data-slot={`marketplace-${item.id}`}>
        {img ? <img src={img} alt={altOf(item, img)} loading="lazy" width="800" height="600" /> : <Icon name="store" size={40} />}
      </figure>
      <div className="operator__body">
        {kind ? <p className="operator__kind">{kind}</p> : null}
        <H>{item.nome}</H>
        {item.descrizione ? <p className="operator__text">{item.descrizione}</p> : null}
        {tags && item.servizi?.length ? (
          <ul className="operator__tags">
            {item.servizi.slice(0, tags).map((s) => <li key={s}>{s}</li>)}
          </ul>
        ) : null}
      </div>
    </Link>
  );
}

// Card di un itinerario: foto, durata e partenza, titolo, descrizione breve e le prime tappe.
// Stessa forma della card operatore. Usata nella pagina Esperienze e in Itinerari.
export function ItineraryCard({ item, preview, heading: H = 'h3', tags = 3 }) {
  const img = images(item)[0];
  const kind = [item.durata, item.mezzo, item.comune].filter(Boolean).join(' · ');
  return (
    <Link className="operator" to={`/itinerari/${item.id}${preview ? '?anteprima' : ''}`}>
      <figure className="operator__media" data-slot={`itinerari-${item.id}`}>
        {img ? <img src={img} alt={altOf(item, img)} loading="lazy" width="800" height="600" /> : <Icon name="map-pin" size={40} />}
      </figure>
      <div className="operator__body">
        {kind ? <p className="operator__kind">{kind}</p> : null}
        <H>{item.titolo}</H>
        {item.descrizione ? <p className="operator__text">{item.descrizione}</p> : null}
        {tags && item.percorso?.length ? (
          <ul className="operator__tags">
            {item.percorso.slice(0, tags).map((s) => <li key={s.nome}>{s.nome}</li>)}
          </ul>
        ) : null}
      </div>
    </Link>
  );
}

// Card di un'esperienza o di un pacchetto: tipo, titolo, chi lo propone, durata, comune e prezzo indicativo.
export function OfferCard({ item, operatore, preview, heading: H = 'h3' }) {
  const img = images(item)[0];
  const facts = [item.durata, item.comune || operatore?.comune, item.prezzo].filter(Boolean);
  return (
    <Link className="operator offer" to={`/esperienze/${item.id}${preview ? '?anteprima' : ''}`}>
      <figure className="operator__media" data-slot={`esperienze-${item.id}`}>
        {img ? <img src={img} alt={altOf(item, img)} loading="lazy" width="800" height="600" /> : <Icon name="compass" size={40} />}
      </figure>
      <div className="operator__body">
        <p className="offer__badges">
          <span className={item.tipo === 'Pacchetto' ? 'badge badge--ink' : 'badge'}>{item.tipo || 'Proposta'}</span>
          {item.promossa ? <span className="badge badge--seal">In evidenza</span> : null}
          {item.tema ? <span className="offer__theme">{item.tema}</span> : null}
        </p>
        <H>{item.titolo}</H>
        {operatore ? <p className="offer__by">di {operatore.nome}</p> : null}
        {item.descrizione ? <p className="operator__text">{item.descrizione}</p> : null}
        {facts.length ? (
          <ul className="operator__tags">
            {facts.map((f) => <li key={f}>{f}</li>)}
          </ul>
        ) : null}
      </div>
    </Link>
  );
}
