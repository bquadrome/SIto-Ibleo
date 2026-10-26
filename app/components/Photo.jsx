import { useState } from 'react';

// Immagine in uno slot sostituibile: se il file non si carica resta lo sfondo dello slot.
export default function Photo({ slot, alt, slotAlt, className = 'photo', ...img }) {
  const [failed, setFailed] = useState(false);
  return (
    <figure className={className} data-slot={slot} data-alt={slotAlt}>
      {failed ? null : <img alt={alt} onError={() => setFailed(true)} {...img} />}
    </figure>
  );
}
