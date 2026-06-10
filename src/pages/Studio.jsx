import React, { useState } from 'react';
import { useStore, videoRate, RPM } from '../state/store';
import { AreaChart, Spark, Stat, CountUp, burstConfetti } from '../components/ui';
import { yen, compact, num, timeAgo, pick } from '../utils';
import { VIDEO_IDEAS } from '../data/fakes';

// 過去N日の日別再生数を、各動画の成長カーブから合成する
function dailyViews(videos, days = 28) {
  const now = Date.now();
  const out = [];
  for (let d = days - 1; d >= 0; d--) {
    const a0 = now - (d + 1) * 86400e3;
    const b0 = now - d * 86400e3;
    let v = 0;
    for (const vid of videos) {
      const a = Math.max(a0, vid.ts);
      if (b0 <= a) continue;
      const midH = ((a + b0) / 2 - vid.ts) / 3600e3;
      v += videoRate(vid.virality, midH) * ((b0 - a) / 1000);
    }
    out.push(Math.round(v));
  }
  return out;
}

export default function Studio() {
  const { state, dispatch } = useStore();
  const [title, setTitle] = useState('');
  const [placeholder] = useState(() => pick(VIDEO_IDEAS));

  const totalViews = state.videos.reduce((a, v) => a + v.views, 0);
  const totalHours = state.videos.reduce((a, v) => a + v.watchHours, 0);
  const series = dailyViews(state.videos);
  const claimable = Math.floor(state.pendingRevenue);

  const publish = () => {
    dispatch({ type: 'POST_VIDEO', title: title.trim() || placeholder });
    setTitle('');
  };

  const claim = () => {
    if (claimable <= 0) return;
    dispatch({ type: 'CLAIM_REVENUE' });
    burstConfetti(120);
  };

  return (
    <div className="page">
      <div className="page-head">
        <h1>🎬 DOPA Studio アナリティクス</h1>
        <span className="live-dot">● リアルタイム更新中</span>
      </div>

      <div className="card revenue-banner">
        <div>
          <div className="stat-label">受け取り可能な広告収益</div>
          <div className="revenue-big"><CountUp value={state.pendingRevenue} fmt={yen} /></div>
          <div className="muted small">累計収益 {yen(state.lifetimeRevenue)} · RPM {yen(RPM * 1000)}/千回再生</div>
        </div>
        <button className="btn money big" onClick={claim} disabled={claimable <= 0}>
          💰 口座に振り込む
        </button>
      </div>

      <div className="stat-grid">
        <Stat icon="▶️" label="総再生数" value={totalViews} fmt={compact} sub="過去28日 急上昇" />
        <Stat icon="⏱️" label="総再生時間" value={totalHours} fmt={(n) => compact(n) + ' 時間'} />
        <Stat icon="❤️" label="チャンネル登録者" value={state.channel.subscribers} fmt={compact} sub="ノンストップ増加中" />
        <Stat icon="💴" label="推定累計収益" value={state.lifetimeRevenue} fmt={yen} />
      </div>

      <div className="studio-cols">
        <div className="card">
          <h3>再生回数(過去28日)</h3>
          <AreaChart data={series} color="#22d3ee" labels={['28日前', '21日前', '14日前', '7日前', '今日']} />
        </div>
        <div className="card">
          <h3>リアルタイム再生速度</h3>
          <div className="realtime-num">
            <CountUp value={(state.realtime.at(-1)?.v ?? 0) * 60} fmt={(n) => num(n)} /> <span className="muted small">回/分</span>
          </div>
          <Spark data={state.realtime.map((r) => r.v)} color="#4ade80" height={60} />
          <p className="muted small">過去48ティックの再生速度</p>
        </div>
      </div>

      <div className="card upload">
        <h3>🎥 新しい動画を投稿</h3>
        <div className="upload-row">
          <input
            value={title}
            onChange={(e) => setTitle(e.target.value)}
            placeholder={`動画タイトル (例: ${placeholder})`}
            maxLength={80}
          />
          <button className="btn primary" onClick={publish}>公開する</button>
        </div>
        <p className="muted small">公開直後はアルゴリズムの神が微笑み、再生数が爆発します。</p>
      </div>

      <div className="card">
        <h3>動画一覧</h3>
        <table className="vtable">
          <thead>
            <tr><th>動画</th><th>公開</th><th>再生数</th><th>高評価</th><th>推定収益</th></tr>
          </thead>
          <tbody>
            {[...state.videos].sort((a, b) => b.views - a.views).map((v) => (
              <tr key={v.id}>
                <td>
                  <div className="vrow">
                    <div className="thumb" style={{ background: `linear-gradient(135deg, hsl(${v.hue} 70% 45%), hsl(${(v.hue + 60) % 360} 70% 30%))` }}>{v.emoji}</div>
                    <span className="vtitle">{v.title}</span>
                  </div>
                </td>
                <td className="muted">{timeAgo(v.ts)}</td>
                <td><CountUp value={v.views} fmt={compact} /></td>
                <td><CountUp value={v.likes} fmt={compact} /></td>
                <td className="money-text"><CountUp value={v.views * RPM} fmt={yen} /></td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
