import { Link } from 'react-router';

// Accesso rapido alle aree: il centro porta al progetto, i sei nodi alle sezioni.
// Coordinate nel sistema del viewBox 1000 x 760; i nodi HTML usano le stesse in percentuale.
const nodes = [
  { to: '/territorio', name: 'Territorio', x: 250, y: 120, above: true, trace: '430,262 288,120 258,120' },
  { to: '/lavoro', name: 'Lavoro & Competenze', x: 750, y: 120, above: true, trace: '570,262 712,120 742,120' },
  { to: '/marketplace', name: 'Marketplace', x: 840, y: 380, trace: '668,380 832,380' },
  { to: '/eventi', name: 'Eventi e Hackathon', x: 750, y: 640, trace: '570,500 710,640 742,640' },
  { to: '/info-point', name: 'Info Point', x: 250, y: 640, trace: '430,500 290,640 258,640' },
  { to: '/news', name: 'News', x: 160, y: 380, trace: '332,380 168,380' },
];
const pos = (x, y) => ({ '--x': x / 10, '--y': (y / 760) * 100 });

export default function HubMap() {
  return (
    <nav className="hubmap" aria-label="Accesso rapido alle aree">
      <svg className="hubmap__svg" viewBox="0 0 1000 760" aria-hidden="true" focusable="false">
        <g className="hubmap__core">
          <circle cx="500" cy="330" r="122" />
          <circle cx="446" cy="424" r="122" />
          <circle cx="554" cy="424" r="122" />
        </g>
        <g className="hubmap__traces">
          {nodes.map((n) => <polyline key={n.to} points={n.trace} />)}
        </g>
      </svg>
      <Link className="hubmap__hub" to="/progetto" style={pos(500, 384)}><b>HUB 4.0 Ibleo</b><small>Il progetto</small></Link>
      <ul className="hubmap__nodes">
        {nodes.map((n) => (
          <li key={n.to} style={pos(n.x, n.y)} data-pos={n.above ? 'above' : undefined}>
            <Link to={n.to}><b>{n.name}</b></Link>
          </li>
        ))}
      </ul>
    </nav>
  );
}
