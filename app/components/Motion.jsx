import { useEffect } from 'react';
import { motion } from 'framer-motion';
import Lenis from 'lenis';

// Comparsa allo scroll: dissolvenza e breve salita, con la stessa curva expo-out degli hover.
// L'HTML pre-renderizzato parte nascosto (data-reveal); senza JavaScript lo mostra il <noscript> nel layout.
const ease = [0.16, 1, 0.3, 1];
const viewport = { once: true, margin: '0px 0px -10% 0px' };

const rise = {
  hidden: { opacity: 0, y: 28 },
  show: (delay = 0) => ({ opacity: 1, y: 0, transition: { duration: 0.9, ease, delay } }),
};
const group = (stagger, delay) => ({
  hidden: {},
  show: { transition: { staggerChildren: stagger, delayChildren: delay } },
});

// Un singolo elemento che sale quando entra nello schermo.
export function Reveal({ as = 'div', delay = 0, ...props }) {
  const M = motion[as];
  return <M data-reveal="" initial="hidden" whileInView="show" viewport={viewport} variants={rise} custom={delay} {...props} />;
}

// Un contenitore che fa salire i suoi RevealItem uno dopo l'altro.
export function RevealGroup({ as = 'div', stagger = 0.08, delay = 0, ...props }) {
  const M = motion[as];
  return <M initial="hidden" whileInView="show" viewport={viewport} variants={group(stagger, delay)} {...props} />;
}

export function RevealItem({ as = 'div', ...props }) {
  const M = motion[as];
  return <M data-reveal="" variants={rise} {...props} />;
}

// Scorrimento morbido della pagina (Lenis); spento con la riduzione del movimento.
export function useSmoothScroll(enabled = true) {
  useEffect(() => {
    if (!enabled || matchMedia('(prefers-reduced-motion: reduce)').matches) return undefined;
    const lenis = new Lenis({ autoRaf: true, anchors: true, lerp: 0.15 });
    return () => lenis.destroy();
  }, [enabled]);
}
