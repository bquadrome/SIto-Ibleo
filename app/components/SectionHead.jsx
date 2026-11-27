import { RevealGroup, RevealItem } from './Motion.jsx';

// Titolo e descrizione di sezione, centrati, che salgono uno dopo l'altro (come “Cosa troverai nell’HUB” in home).
// lead può essere un testo o un elenco di paragrafi.
export default function SectionHead({ id, title, lead, leadClass = 'lead', className = 'section-head' }) {
  const leads = Array.isArray(lead) ? lead : lead ? [lead] : [];
  return (
    <RevealGroup className={className}>
      {title ? <RevealItem as="h2" id={id}>{title}</RevealItem> : null}
      {leads.map((text) => <RevealItem as="p" key={text.slice(0, 32)} className={leadClass}>{text}</RevealItem>)}
    </RevealGroup>
  );
}
