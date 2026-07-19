export const SEV = { 1: 'low', 2: 'moderate', 3: 'high' };
export const SEV_LABEL = { 1: 'Low', 2: 'Moderate', 3: 'High' };

export function Badge({ severity }) {
  return (
    <span className={`badge badge-${SEV[severity]}`}>
      <span className="badge-dot" />
      {SEV_LABEL[severity]}
    </span>
  );
}

/** The app's signature element: a rangefinder-style lens dial. Three signal bands
 *  around the rim, a focus-ring of tick marks, and a needle resting on the current band. */
export function RiskDial({ severity }) {
  const color = severity === 1 ? 'var(--low)' : severity === 2 ? 'var(--moderate)' : 'var(--high)';
  const cx = 80,
    cy = 80,
    r = 58;
  const pt = (deg) => {
    const rad = (deg * Math.PI) / 180;
    return [cx + r * Math.sin(rad), cy - r * Math.cos(rad)];
  };
  const [lx1, ly1] = pt(-150),
    [lx2, ly2] = pt(-50);
  const [mx1, my1] = pt(-50),
    [mx2, my2] = pt(50);
  const [hx1, hy1] = pt(50),
    [hx2, hy2] = pt(150);
  const needleAngle = -100 + (severity - 1) * 100;
  const nrad = (needleAngle * Math.PI) / 180;
  const nx = cx + 43 * Math.sin(nrad);
  const ny = cy - 43 * Math.cos(nrad);

  const ticks = [];
  for (let d = 0; d < 360; d += 30) {
    const rad = (d * Math.PI) / 180;
    const x1 = cx + 59 * Math.sin(rad),
      y1 = cy - 59 * Math.cos(rad);
    const x2 = cx + 65 * Math.sin(rad),
      y2 = cy - 65 * Math.cos(rad);
    ticks.push(
      <line
        key={d}
        x1={x1.toFixed(1)}
        y1={y1.toFixed(1)}
        x2={x2.toFixed(1)}
        y2={y2.toFixed(1)}
        stroke="rgba(176,141,79,0.4)"
        strokeWidth="1.4"
      />
    );
  }

  return (
    <svg viewBox="0 0 160 160" style={{ width: 150, height: 150 }}>
      <circle cx={cx} cy={cy} r="70" fill="none" stroke="rgba(176,141,79,0.25)" strokeWidth="1" />
      {ticks}
      <path
        d={`M ${lx1.toFixed(1)},${ly1.toFixed(1)} A ${r} ${r} 0 0 1 ${lx2.toFixed(1)},${ly2.toFixed(1)}`}
        fill="none"
        stroke="var(--low)"
        strokeWidth="9"
        strokeLinecap="round"
      />
      <path
        d={`M ${mx1.toFixed(1)},${my1.toFixed(1)} A ${r} ${r} 0 0 1 ${mx2.toFixed(1)},${my2.toFixed(1)}`}
        fill="none"
        stroke="var(--moderate)"
        strokeWidth="9"
        strokeLinecap="round"
      />
      <path
        d={`M ${hx1.toFixed(1)},${hy1.toFixed(1)} A ${r} ${r} 0 0 1 ${hx2.toFixed(1)},${hy2.toFixed(1)}`}
        fill="none"
        stroke="var(--high)"
        strokeWidth="9"
        strokeLinecap="round"
      />
      <line x1={cx - 9} y1={cy} x2={cx + 9} y2={cy} stroke="rgba(34,30,23,0.18)" strokeWidth="1" />
      <line x1={cx} y1={cy - 9} x2={cx} y2={cy + 9} stroke="rgba(34,30,23,0.18)" strokeWidth="1" />
      <line x1={cx} y1={cy} x2={nx.toFixed(1)} y2={ny.toFixed(1)} stroke={color} strokeWidth="2.6" strokeLinecap="round" />
      <circle cx={cx} cy={cy} r="5" fill={color} />
      <circle cx={cx} cy={cy} r="5" fill="none" stroke="#FBFAF6" strokeWidth="1.2" />
    </svg>
  );
}

export function Sparkline({ points }) {
  const w = 220,
    h = 48;
  const step = w / (points.length - 1);
  const path = points
    .map((p, i) => {
      const y = h - ((p - 1) / 2) * h * 0.85 - 4;
      return `${i === 0 ? 'M' : 'L'}${(i * step).toFixed(1)},${y.toFixed(1)}`;
    })
    .join(' ');
  return (
    <svg viewBox={`0 0 ${w} ${h}`} style={{ width: '100%', height: 48 }}>
      <path d={path} fill="none" stroke="var(--brass)" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  );
}
