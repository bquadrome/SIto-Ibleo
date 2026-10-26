export default function PageHead({ title, lead, meta }) {
  return (
    <section className="page-head proof" aria-labelledby="page-title">
      <div className="container page-head__inner">
        <h1 id="page-title">{title}</h1>
        {lead ? <p className="lead">{lead}</p> : null}
        {meta ? <p className="page-head__meta">{meta}</p> : null}
      </div>
    </section>
  );
}
