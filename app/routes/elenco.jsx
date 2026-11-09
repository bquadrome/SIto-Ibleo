import { useId, useMemo } from 'react';
import { useSearchParams } from 'react-router';
import { Link } from '../components/PageLink.jsx';
import PageHead from '../components/PageHead.jsx';
import Select from '../components/Select.jsx';
import { areas, areaFromPath, value, images, pageTitle, altOf } from '../lib/collections.js';
import { seoMeta } from '../lib/seo.js';
import { fetchCollection, isLive } from '../lib/content.js';
import { loadCollection } from '../lib/content.server.js';
import { useHydrated, usePreview } from '../lib/useHydrated.js';

export async function loader({ request }) {
  const path = areaFromPath(new URL(request.url).pathname);
  return { path, items: await loadCollection(areas[path].collection) };
}

// Dopo l'idratazione l'elenco si aggiorna da Supabase; se non risponde resta quello del build.
export async function clientLoader({ request, serverLoader }) {
  const path = areaFromPath(new URL(request.url).pathname);
  const name = areas[path].collection;
  if (!isLive(name)) return serverLoader();
  try {
    return { path, items: await fetchCollection(name) };
  } catch {
    return serverLoader();
  }
}
clientLoader.hydrate = true;

export const meta = ({ loaderData, location }) => {
  const cfg = areas[loaderData?.path];
  return cfg ? seoMeta({ title: pageTitle(cfg.area), description: cfg.description, path: location.pathname }) : [];
};

export default function Elenco({ loaderData }) {
  const { path, items } = loaderData;
  const cfg = areas[path];
  const preview = usePreview();
  const hydrated = useHydrated();
  const [params, setParams] = useSearchParams();
  const id = useId();

  const f = hydrated && cfg.filter ? params.get(cfg.filter.field) || '' : '';

  const visible = useMemo(() => {
    const list = items.filter((i) => preview || !i.esempio);
    return cfg.sort ? [...list].sort(cfg.sort) : list;
  }, [items, preview, cfg]);

  const shown = f ? visible.filter((i) => i[cfg.filter.field] === f) : visible;

  const setFilter = (v) => setParams((p) => { v ? p.set(cfg.filter.field, v) : p.delete(cfg.filter.field); return p; }, { replace: true, preventScrollReset: true });

  return (
    <main id="main">
      <PageHead title={cfg.title} lead={cfg.lead} />
      <section className="page-body">
        <div className="container">
          {visible.length === 0 ? (
            <div className="empty">
              <h2>{cfg.empty[0]}</h2>
              <p>{cfg.empty[1]}</p>
            </div>
          ) : (
            <>
              {cfg.filter ? (
                <form className="filters" onSubmit={(e) => e.preventDefault()}>
                  <div className="field">
                    <label id={`${id}-l`} htmlFor={`${id}-f`}>{cfg.filter.label}</label>
                    <Select id={`${id}-f`} labelId={`${id}-l`} label={cfg.filter.label} value={f} onChange={setFilter}
                      options={[{ value: '', label: cfg.filter.all }, ...cfg.filter.options.map((o) => ({ value: o, label: o }))]} />
                  </div>
                  <p className="result-count" role="status" aria-live="polite">{shown.length === 1 ? '1 risultato' : `${shown.length} risultati`}</p>
                </form>
              ) : null}
              {shown.length ? (
                <div className="cards">
                  {shown.map((i) => <Card key={i.id} path={path} cfg={cfg} item={i} preview={preview} />)}
                </div>
              ) : (
                <p className="empty">Nessun risultato in questa categoria.</p>
              )}
            </>
          )}
        </div>
      </section>
    </main>
  );
}

function Card({ path, cfg, item, preview }) {
  const img = images(item)[0];
  const meta = cfg.cardMeta.map(([label, field, kind]) => [label, value(item, field, kind)]).filter(([, v]) => v);
  return (
    <article className="card">
      {img ? <figure className="card__media" data-slot={`${path}-${item.id}`}><img src={img} alt={altOf(item, img)} loading="lazy" width="800" height="600" /></figure> : null}
      {cfg.kicker && item[cfg.kicker] ? <p className="card__cat">{item[cfg.kicker]}</p> : null}
      <h2><Link to={`/${path}/${item.id}${preview ? '?anteprima' : ''}`}>{item[cfg.titleField] || 'Senza titolo'}</Link></h2>
      {item.estratto || item.descrizione ? <p>{item.estratto || item.descrizione}</p> : null}
      {meta.length ? (
        <dl className="card__meta">
          {meta.map(([l, v]) => <div key={l}><dt>{l}</dt><dd>{v}</dd></div>)}
        </dl>
      ) : null}
    </article>
  );
}
