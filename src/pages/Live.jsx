import React, { useEffect, useRef, useState } from 'react';
import { useStore } from '../state/store';
import { CountUp, burstConfetti } from '../components/ui';
import { yen, num, uid, pick, randInt, rand } from '../utils';
import { FAKE_USERS, LIVE_CHAT, STREAMER_REACTIONS } from '../data/fakes';

// YouTube風スパチャ金額ティア
const TIERS = [
  { amount: 200, color: '#1565c0' },
  { amount: 500, color: '#00b8d4' },
  { amount: 1000, color: '#00bfa5' },
  { amount: 2000, color: '#ffb300' },
  { amount: 5000, color: '#e65100' },
  { amount: 10000, color: '#d00054' },
  { amount: 50000, color: '#e62117' },
];

export default function Live() {
  const { state, dispatch } = useStore();
  const [chat, setChat] = useState([]);
  const [viewers, setViewers] = useState(randInt(8200, 9800));
  const [tier, setTier] = useState(TIERS[2]);
  const [msg, setMsg] = useState('');
  const bottomRef = useRef(null);

  const push = (m) => setChat((c) => [...c.slice(-80), { id: uid(), ...m }]);

  // 視聴者コメントが自動で流れる
  useEffect(() => {
    let alive = true;
    const loop = () => {
      if (!alive) return;
      const u = pick(FAKE_USERS);
      push({ user: u.name, text: pick(LIVE_CHAT) });
      setViewers((v) => Math.max(5000, v + randInt(-40, 65)));
      setTimeout(loop, rand(900, 2600));
    };
    const t = setTimeout(loop, 600);
    return () => { alive = false; clearTimeout(t); };
  }, []);

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [chat]);

  const send = () => {
    if (tier.amount > state.bank.balance) return;
    const message = msg.trim() || 'いつも応援してます!!';
    dispatch({ type: 'SUPERCHAT', amount: tier.amount, message });
    push({ superchat: true, color: tier.color, amount: tier.amount, user: 'あなた', text: message });
    burstConfetti(90);
    setMsg('');
    // 配信者が読み上げてくれる至福の瞬間
    setTimeout(() => {
      push({ streamer: true, text: `「あなた」さん、${yen(tier.amount)} ${pick(STREAMER_REACTIONS)}` });
      setViewers((v) => v + randInt(50, 220));
    }, rand(1800, 3500));
  };

  const totalSent = state.superchats.reduce((a, s) => a + s.amount, 0);

  return (
    <div className="page live-page">
      <div className="live-main">
        <div className="screen">
          <div className="screen-bg" />
          <div className="vtuber">🌟</div>
          <div className="screen-overlay">
            <span className="live-badge">LIVE</span>
            <span className="viewers">👁 <CountUp value={viewers} /> 人視聴中</span>
          </div>
          <div className="screen-title">【雑談】深夜のドーパミン補給ラジオ📻 / 星乃ルミナ</div>
        </div>

        <div className="card sc-panel">
          <h3>⚡ スーパーチャットを送る</h3>
          <div className="tiers">
            {TIERS.map((t) => (
              <button
                key={t.amount}
                className={'tier' + (tier.amount === t.amount ? ' sel' : '')}
                style={{ '--c': t.color }}
                disabled={t.amount > state.bank.balance}
                onClick={() => setTier(t)}
              >
                {yen(t.amount)}
              </button>
            ))}
          </div>
          <div className="sc-row">
            <input
              value={msg}
              onChange={(e) => setMsg(e.target.value)}
              placeholder="メッセージ(読んでもらえます)"
              maxLength={100}
            />
            <button className="btn money" disabled={tier.amount > state.bank.balance} onClick={send}>
              {yen(tier.amount)} 送る
            </button>
          </div>
          <p className="muted small">累計スパチャ額: {yen(totalSent)}({num(state.superchats.length)}回)— 全額架空です、安心して課金を。</p>
        </div>
      </div>

      <aside className="card live-chat">
        <h3>チャット</h3>
        <div className="chat-scroll">
          {chat.map((m) =>
            m.superchat ? (
              <div key={m.id} className="sc-msg" style={{ background: m.color }}>
                <div className="sc-head">{m.user} <strong>{yen(m.amount)}</strong></div>
                <div>{m.text}</div>
              </div>
            ) : m.streamer ? (
              <div key={m.id} className="chat-msg streamer">
                <span className="chat-name">🌟 星乃ルミナ</span> {m.text}
              </div>
            ) : (
              <div key={m.id} className="chat-msg">
                <span className="chat-name">{m.user}</span> {m.text}
              </div>
            )
          )}
          <div ref={bottomRef} />
        </div>
      </aside>
    </div>
  );
}
