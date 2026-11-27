// stacked: descrizione sotto il titolo, a sinistra, invece che affiancata a destra.
export default function PageHead({ title, lead, meta, stacked = false }) {
  return (
    <section className={stacked ? 'page-head page-head--stacked proof' : 'page-head proof'} aria-labelledby="page-title">
      <div className="container page-head__inner">
        <h1 id="page-title">{title}</h1>
        {lead ? <p className="lead">{lead}</p> : null}
        {meta ? <p className="page-head__meta">{meta}</p> : null}
      </div>
    </section>
  );
}
