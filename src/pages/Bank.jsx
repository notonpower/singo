import React from 'react';
import { useStore } from '../state/store';
import { CountUp } from '../components/ui';
import { yen, fmtDateTime } from '../utils';

export default function Bank() {
  const { state, dispatch } = useStore();
  const txs = state.bank.transactions;
  const income = txs.filter((t) => t.amount > 0).reduce((a, t) => a + t.amount, 0);
  const spent = -txs.filter((t) => t.amount < 0).reduce((a, t) => a + t.amount, 0);

  return (
    <div className="page">
      <div className="page-head">
        <h1>🏦 DOPA銀行</h1>
        <div className="chip">普通口座 1234567(架空)</div>
      </div>

      <div className="card bank-hero">
        <div className="stat-label">現在の残高</div>
        <div className="bank-balance"><CountUp value={state.bank.balance} fmt={yen} /></div>
        <div className="bank-sums">
          <span className="in">↓ 総入金 {yen(income)}</span>
          <span className="out">↑ 総支出 {yen(spent)}</span>
        </div>
      </div>

      <div className="card">
        <h3>取引履歴</h3>
        <div className="txs">
          {txs.map((t) => (
            <div key={t.id} className="tx">
              <span className="tx-icon">{t.icon}</span>
              <div className="tx-body">
                <div className="tx-label">{t.label}</div>
                <div className="muted small">{fmtDateTime(t.ts)}</div>
              </div>
              <span className={'tx-amt ' + (t.amount > 0 ? 'in' : 'out')}>
                {t.amount > 0 ? '+' : ''}{yen(t.amount)}
              </span>
            </div>
          ))}
        </div>
      </div>

      <div className="card danger-zone">
        <div>
          <h3>はじめからやり直す</h3>
          <p className="muted small">すべての数字・履歴をリセットして、もう一度ゼロから気持ちよくなる。</p>
        </div>
        <button className="btn danger" onClick={() => { if (confirm('本当にリセットしますか?')) dispatch({ type: 'RESET' }); }}>
          リセット
        </button>
      </div>
    </div>
  );
}
