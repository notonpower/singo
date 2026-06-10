import React, { useEffect, useRef, useState } from 'react';
import { useStore } from '../state/store';
import { num } from '../utils';

// 数字がぬるっと増えるカウントアップ — ドーパミンの源
export function CountUp({ value, fmt = num, className = '' }) {
  const [disp, setDisp] = useState(value);
  const fromRef = useRef(value);
  const [bump, setBump] = useState(false);

  useEffect(() => {
    const from = fromRef.current;
    const to = value;
    if (from === to) return;
    if (to > from) {
      setBump(true);
      const bt = setTimeout(() => setBump(false), 500);
      const t0 = performance.now();
      const dur = 700;
      let raf;
      const step = (t) => {
        const p = Math.min(1, (t - t0) / dur);
        const e = 1 - Math.pow(1 - p, 3);
        setDisp(from + (to - from) * e);
        if (p < 1) raf = requestAnimationFrame(step);
        else fromRef.current = to;
      };
      raf = requestAnimationFrame(step);
      return () => { cancelAnimationFrame(raf); clearTimeout(bt); };
    }
    fromRef.current = to;
    setDisp(to);
  }, [value]);

  return <span className={`countup ${bump ? 'bump' : ''} ${className}`}>{fmt(disp)}</span>;
}

export function Stat({ icon, label, value, fmt, sub }) {
  return (
    <div className="card stat">
      <div className="stat-icon">{icon}</div>
      <div>
        <div className="stat-label">{label}</div>
        <div className="stat-value"><CountUp value={value} fmt={fmt} /></div>
        {sub && <div className="stat-sub">{sub}</div>}
      </div>
    </div>
  );
}

// シンプルなSVGエリアチャート
export function AreaChart({ data, height = 160, color = '#22d3ee', labels = [] }) {
  const w = 600;
  const max = Math.max(1, ...data);
  const pts = data.map((v, i) => [
    (i / Math.max(1, data.length - 1)) * w,
    height - 14 - (v / max) * (height - 34),
  ]);
  const line = pts.map(([x, y], i) => `${i ? 'L' : 'M'}${x.toFixed(1)},${y.toFixed(1)}`).join(' ');
  const area = `${line} L${w},${height - 14} L0,${height - 14} Z`;
  const gid = useRef('g' + Math.random().toString(36).slice(2, 7)).current;
  return (
    <svg viewBox={`0 0 ${w} ${height}`} className="chart" preserveAspectRatio="none">
      <defs>
        <linearGradient id={gid} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor={color} stopOpacity="0.45" />
          <stop offset="100%" stopColor={color} stopOpacity="0.02" />
        </linearGradient>
      </defs>
      <path d={area} fill={`url(#${gid})`} />
      <path d={line} fill="none" stroke={color} strokeWidth="2.5" strokeLinejoin="round" />
      {pts.length > 0 && <circle cx={pts[pts.length - 1][0]} cy={pts[pts.length - 1][1]} r="4" fill={color} />}
      {labels.map((l, i) => (
        <text key={i} x={(i / Math.max(1, labels.length - 1)) * (w - 30)} y={height - 2} className="chart-label">{l}</text>
      ))}
    </svg>
  );
}

export function Spark({ data, color = '#a78bfa', height = 44 }) {
  const w = 200;
  const max = Math.max(1, ...data);
  const pts = data.map((v, i) =>
    `${(i / Math.max(1, data.length - 1)) * w},${height - 4 - (v / max) * (height - 8)}`).join(' ');
  return (
    <svg viewBox={`0 0 ${w} ${height}`} className="spark" preserveAspectRatio="none">
      <polyline points={pts} fill="none" stroke={color} strokeWidth="2" />
    </svg>
  );
}

export function Modal({ onClose, children, wide }) {
  return (
    <div className="modal-bg" onClick={onClose}>
      <div className={`modal ${wide ? 'wide' : ''}`} onClick={(e) => e.stopPropagation()}>
        {children}
      </div>
    </div>
  );
}

// 紙吹雪 — 買った瞬間・入金の瞬間に発射
export function burstConfetti(n = 80) {
  const colors = ['#f472b6', '#22d3ee', '#facc15', '#4ade80', '#a78bfa', '#fb923c'];
  const root = document.createElement('div');
  root.className = 'confetti-root';
  for (let i = 0; i < n; i++) {
    const p = document.createElement('i');
    p.style.left = Math.random() * 100 + 'vw';
    p.style.background = colors[(Math.random() * colors.length) | 0];
    p.style.animationDelay = Math.random() * 0.4 + 's';
    p.style.animationDuration = 1.6 + Math.random() * 1.4 + 's';
    p.style.transform = `rotate(${Math.random() * 360}deg)`;
    root.appendChild(p);
  }
  document.body.appendChild(root);
  setTimeout(() => root.remove(), 3500);
}

// 通知トースト: ストアの notifications を監視して新着だけ表示
export function Toasts() {
  const { state } = useStore();
  const seen = useRef(null);
  const [toasts, setToasts] = useState([]);

  useEffect(() => {
    if (seen.current === null) {
      seen.current = new Set(state.notifications.map((n) => n.id));
      return;
    }
    const fresh = state.notifications.filter((n) => !seen.current.has(n.id));
    if (!fresh.length) return;
    fresh.forEach((n) => seen.current.add(n.id));
    setToasts((t) => [...t, ...fresh.slice(0, 3)].slice(-5));
    fresh.slice(0, 3).forEach((n) =>
      setTimeout(() => setToasts((t) => t.filter((x) => x.id !== n.id)), 4500));
  }, [state.notifications]);

  return (
    <div className="toasts">
      {toasts.map((t) => (
        <div key={t.id} className="toast">
          <span className="toast-icon">{t.icon}</span>
          <span>{t.text}</span>
        </div>
      ))}
    </div>
  );
}
