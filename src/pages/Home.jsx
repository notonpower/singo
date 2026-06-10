import React from 'react';
import { Link } from 'react-router-dom';
import { useStore } from '../state/store';
import { Stat } from '../components/ui';
import { yen, compact, timeAgo } from '../utils';

const SHORTCUTS = [
  { to: '/sns', icon: '🐦', title: 'Chirpでつぶやく', desc: 'いいねとRTの雨を浴びる' },
  { to: '/studio', icon: '🎬', title: '収益を確認する', desc: '右肩上がりのグラフを眺める' },
  { to: '/shop', icon: '🛒', title: '爆買いする', desc: '稼いだお金でポチりまくる' },
  { to: '/live', icon: '🔴', title: 'スパチャを投げる', desc: '読み上げられる快感を味わう' },
];

export default function Home() {
  const { state } = useStore();
  const totalViews = state.videos.reduce((a, v) => a + v.views, 0);

  return (
    <div className="page">
      <div className="hero">
        <h1>⚡ ドーパミン、出てますか?</h1>
        <p className="muted">ここは数字が永遠に伸び続ける架空の街。稼いで、バズって、使い倒そう。</p>
      </div>

      <div className="stat-grid">
        <Stat icon="🏦" label="総資産" value={state.bank.balance} fmt={yen} sub="DOPA銀行 普通口座" />
        <Stat icon="▶️" label="総再生数" value={totalViews} fmt={compact} sub={`動画 ${state.videos.length}本`} />
        <Stat icon="🐦" label="フォロワー" value={state.sns.followers} fmt={compact} sub="Chirp" />
        <Stat icon="❤️" label="チャンネル登録者" value={state.channel.subscribers} fmt={compact} sub="増加中" />
      </div>

      <div className="home-cols">
        <section>
          <h2>今すぐドーパミン</h2>
          <div className="shortcut-grid">
            {SHORTCUTS.map((s) => (
              <Link to={s.to} key={s.to} className="card shortcut">
                <span className="shortcut-icon">{s.icon}</span>
                <div>
                  <div className="shortcut-title">{s.title}</div>
                  <div className="muted small">{s.desc}</div>
                </div>
              </Link>
            ))}
          </div>
        </section>

        <section>
          <h2>最近の出来事</h2>
          <div className="card feed">
            {state.notifications.slice(0, 12).map((n) => (
              <div key={n.id} className="feed-item">
                <span className="feed-icon">{n.icon}</span>
                <span className="feed-text">{n.text}</span>
                <span className="feed-time">{timeAgo(n.ts)}</span>
              </div>
            ))}
          </div>
        </section>
      </div>
    </div>
  );
}
