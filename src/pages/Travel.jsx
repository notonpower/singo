import React from 'react';
import { useStore } from '../state/store';
import { burstConfetti } from '../components/ui';
import { yen, fmtDate } from '../utils';
import { TRIPS } from '../data/fakes';

export default function Travel() {
  const { state, dispatch } = useStore();

  const book = (trip) => {
    if (trip.price > state.bank.balance) return;
    dispatch({ type: 'BOOK_TRIP', trip });
    burstConfetti(120);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  return (
    <div className="page">
      <div className="page-head">
        <h1>✈️ DOPAトラベル</h1>
        <div className="chip">広告収益で世界へ(架空)</div>
      </div>

      {state.bookings.length > 0 && (
        <section>
          <h2>予約済みの旅</h2>
          {state.bookings.map((b) => {
            const days = Math.max(0, Math.ceil((b.departure - Date.now()) / 86400e3));
            return (
              <div key={b.id} className="card boarding">
                <div className="bp-left">
                  <div className="bp-emoji">{b.trip.emoji}</div>
                  <div>
                    <div className="bp-dest">{b.trip.dest}</div>
                    <div className="muted small">{b.trip.country} · {b.trip.nights}泊 · {b.trip.desc}</div>
                  </div>
                </div>
                <div className="bp-right">
                  <div className="bp-cell"><span>出発</span><strong>{fmtDate(b.departure)}</strong></div>
                  <div className="bp-cell"><span>予約番号</span><strong>{b.ref}</strong></div>
                  <div className="bp-cell"><span>ゲート</span><strong>{b.gate}</strong></div>
                  <div className="bp-cell"><span>座席</span><strong>{b.seat}</strong></div>
                  <div className="bp-count">あと{days}日 🧳</div>
                </div>
              </div>
            );
          })}
        </section>
      )}

      <h2>今すぐ予約できる旅</h2>
      <div className="trip-grid">
        {TRIPS.map((t) => (
          <div key={t.id} className="card trip">
            <div className="trip-visual">{t.emoji}</div>
            <div className="trip-body">
              <div className="trip-dest">{t.dest}</div>
              <div className="muted small">{t.country} · {t.nights}泊</div>
              <p className="muted small">{t.desc}</p>
              <div className="trip-foot">
                <span className="pprice">{yen(t.price)}</span>
                <button className="btn primary" disabled={t.price > state.bank.balance} onClick={() => book(t)}>
                  予約する
                </button>
              </div>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
