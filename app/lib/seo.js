import { images, safeUrl } from './collections.js';

// Tag SEO e social di ogni pagina. Canonical, immagini social e dati strutturati chiedono indirizzi assoluti:
// senza VITE_SITE_URL vengono omessi, invece di pubblicare indirizzi sbagliati.
export const SITE_URL = (import.meta.env.VITE_SITE_URL || '').replace(/\/+$/, '');
const SITE_NAME = 'HUB 4.0 Ibleo';
const DEFAULT_IMAGE = '/og-default.png';

const absolute = (u) => (/^https?:\/\//.test(u) ? u : SITE_URL ? `${SITE_URL}${u}` : null);
const canonicalOf = (path) => (SITE_URL ? `${SITE_URL}${path.replace(/\/+$/, '') || '/'}` : null);

export function seoMeta({ title, description, path, image, type = 'website', noindex = false, jsonLd = [] }) {
  const tags = [{ title }];
  if (description) tags.push({ name: 'description', content: description });
  if (noindex) return [...tags, { name: 'robots', content: 'noindex' }];

  const url = canonicalOf(path);
  const ogImage = absolute(image || DEFAULT_IMAGE);
  if (url) tags.push({ tagName: 'link', rel: 'canonical', href: url }, { property: 'og:url', content: url });
  tags.push(
    { property: 'og:site_name', content: SITE_NAME },
    { property: 'og:locale', content: 'it_IT' },
    { property: 'og:type', content: type },
    { property: 'og:title', content: title },
    { name: 'twitter:card', content: 'summary_large_image' },
  );
  if (description) tags.push({ property: 'og:description', content: description });
  if (ogImage) tags.push({ property: 'og:image', content: ogImage });
  if (SITE_URL) jsonLd.filter(Boolean).forEach((d) => tags.push({ 'script:ld+json': { '@context': 'https://schema.org', ...d } }));
  return tags;
}

const organization = () => ({ '@type': 'Organization', name: SITE_NAME, url: `${SITE_URL}/`, logo: `${SITE_URL}/apple-touch-icon.png` });
export const homeLd = () => [organization(), { '@type': 'WebSite', name: SITE_NAME, url: `${SITE_URL}/`, inLanguage: 'it' }];

// Solo con i campi che Google richiede: una scheda incompleta resta senza dati strutturati, non con dati inventati.
export function schedaLd(area, item, path, today) {
  const url = canonicalOf(path);
  const picture = images(item)[0];
  const image = picture ? absolute(picture) : undefined;

  if (area === 'lavoro') {
    if (item.tipo !== 'Lavoro' || !item.luogo || !item.proponente || !item.created_at || !item.scadenza || item.scadenza < today) return null;
    return {
      '@type': 'JobPosting',
      title: item.titolo,
      description: item.testo || item.descrizione || item.titolo,
      datePosted: item.created_at.slice(0, 10),
      validThrough: item.scadenza,
      hiringOrganization: { '@type': 'Organization', name: item.proponente },
      jobLocation: { '@type': 'Place', address: { '@type': 'PostalAddress', addressLocality: item.luogo, addressCountry: 'IT' } },
      url,
    };
  }
  if (area === 'eventi') {
    if (!item.data || !item.luogo) return null;
    return {
      '@type': 'Event',
      name: item.titolo,
      startDate: item.data,
      location: { '@type': 'Place', name: item.luogo, address: item.luogo },
      description: item.descrizione,
      image,
      organizer: organization(),
      url,
    };
  }
  if (area === 'news') {
    if (!item.data) return null;
    return {
      '@type': 'NewsArticle',
      headline: item.titolo,
      datePublished: item.data,
      description: item.estratto,
      image: image || absolute(DEFAULT_IMAGE),
      author: organization(),
      publisher: organization(),
      mainEntityOfPage: url,
    };
  }
  if (area === 'itinerari') {
    if (!item.percorso?.length) return null;
    return {
      '@type': 'TouristTrip',
      name: item.titolo,
      description: item.descrizione,
      image,
      url,
      itinerary: {
        '@type': 'ItemList',
        itemListElement: item.percorso.map((s, n) => ({
          '@type': 'ListItem',
          position: n + 1,
          item: { '@type': 'Place', name: s.nome, address: s.luogo || undefined, description: s.testo || undefined },
        })),
      },
    };
  }
  if (area === 'marketplace') {
    if (!item.indirizzo) return null;
    const hasGeo = Number.isFinite(item.lat) && Number.isFinite(item.lon);
    const sameAs = (Array.isArray(item.social) ? item.social : [item.social]).map(safeUrl).filter((u) => u && /^https?:/.test(u));
    return {
      '@type': 'LocalBusiness',
      name: item.nome,
      description: item.descrizione,
      address: { '@type': 'PostalAddress', streetAddress: item.indirizzo, addressLocality: item.comune, addressCountry: 'IT' },
      sameAs: sameAs.length ? sameAs : undefined,
      telephone: item.telefono,
      email: item.email,
      url: safeUrl(item.sito) || url,
      image,
      geo: hasGeo ? { '@type': 'GeoCoordinates', latitude: item.lat, longitude: item.lon } : undefined,
    };
  }
  return null;
}
