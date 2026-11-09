import { useState } from 'react';
import { motion, useReducedMotion } from 'framer-motion';

// Resta un <details> nativo, così la risposta si apre anche senza JavaScript (vedi il <noscript> nel layout).
// In chiusura l'attributo open si toglie solo a fine animazione: prima il contenuto deve restare visibile.
function FaqItem({ domanda, risposta }) {
  const [open, setOpen] = useState(false);
  const [shown, setShown] = useState(false);
  const reduce = useReducedMotion();

  function show() {
    setOpen(true);
    setShown(true);
  }

  return (
    <details open={open} data-shown={shown} onToggle={(e) => { if (e.currentTarget.open && !shown) show(); }}>
      <summary onClick={(e) => { e.preventDefault(); if (shown) setShown(false); else show(); }}>{domanda}</summary>
      <motion.div
        className="faq__panel"
        initial={false}
        animate={{ height: shown ? 'auto' : 0, opacity: shown ? 1 : 0 }}
        transition={{ duration: reduce ? 0 : 0.5, ease: [0.16, 1, 0.3, 1] }}
        onAnimationComplete={() => { if (!shown) setOpen(false); }}
      >
        <div className="faq__answer">{risposta}</div>
      </motion.div>
    </details>
  );
}

// Domande frequenti da /content/faq.json: [{ "domanda": "...", "risposta": "..." }]
export default function Faq({ items }) {
  return (
    <div className="faq">
      {items.map((i) => <FaqItem key={i.domanda} domanda={i.domanda} risposta={i.risposta} />)}
    </div>
  );
}
