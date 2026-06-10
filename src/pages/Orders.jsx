import React from 'react';
import { Link } from 'react-router-dom';
import { useStore } from '../state/store';
import { yen, fmtDateTime, timeAgo } from '../utils';

function Order({ order }) {
  const lastIdx = order.stages.length - 1;
  const done = order.stageIdx === lastIdx;
  const pct = (order.stageIdx / lastIdx) * 100;
  const next = order.stages[order.stageIdx + 1];

  return (
    <div className={`card order ${done ? 'done' : ''}`}>
      <div className="order-head">
        <div className="order-items">
          {order.items.map((i) => (
            <span key={i.id} className="order-item">{i.emoji} {i.name} ×{i.qty}</span>
          ))}
        </div>
        <div className="order-total">{yen(order.total)}</div>
      </div>

      <div className="track">
        <div className="track-bar">
          <div className="track-fill" style={{ width: pct + '%' }} />
          <span className="truck" style={{ left: `calc(${pct}% - 14px)` }}>{done ? '🎁' : '🚚'}</span>
        </div>
        <div className="track-stages">
          {order.stages.map((s, i) => (
            <div key={i} className={'tstage' + (i <= order.stageIdx ? ' reached' : '')}>
              <span className="tdot" />
              <span className="tlabel">{s.label}</span>
              <span className="ttime">{i <= order.stageIdx ? fmtDateTime(s.at) : '--:--'}</span>
            </div>
          ))}
        </div>
      </div>

      <div className="order-foot muted small">
        {order.carrier} · 追跡番号 {order.trackingNo} · 注文 {timeAgo(order.ts)}
        {!done && next && <span className="eta"> · 次のステータスまであと約{Math.max(1, Math.ceil((next.at - Date.now()) / 60e3))}分</span>}
        {done && <span className="delivered-badge">✅ 配達完了!開封の儀をどうぞ</span>}
      </div>
    </div>
  );
}

export default function Orders() {
  const { state } = useStore();

  return (
    <div className="page">
      <div className="page-head">
        <h1>📦 配送状況</h1>
        <span className="live-dot">● DOPA EXPRESS リアルタイム追跡</span>
      </div>

      {state.orders.length === 0 ? (
        <div className="card empty">
          <p>まだ注文がありません。</p>
          <Link to="/shop" className="btn primary">Amazoomで爆買いする 🛒</Link>
        </div>
      ) : (
        state.orders.map((o) => <Order key={o.id} order={o} />)
      )}
    </div>
  );
}
