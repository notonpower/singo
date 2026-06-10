import React from 'react';
import { NavLink, Route, Routes } from 'react-router-dom';
import { useStore } from './state/store';
import { CountUp, Modal, Toasts, burstConfetti } from './components/ui';
import { yen, compact, num } from './utils';
import Home from './pages/Home';
import Sns from './pages/Sns';
import Studio from './pages/Studio';
import Shop from './pages/Shop';
import Orders from './pages/Orders';
import Travel from './pages/Travel';
import Live from './pages/Live';
import Bank from './pages/Bank';

const NAV = [
  { to: '/', icon: '🏠', label: 'ホーム' },
  { to: '/sns', icon: '🐦', label: 'Chirp' },
  { to: '/studio', icon: '🎬', label: 'DOPA Studio' },
  { to: '/shop', icon: '🛒', label: 'Amazoom' },
  { to: '/orders', icon: '📦', label: '配送状況' },
  { to: '/travel', icon: '✈️', label: 'トラベル' },
  { to: '/live', icon: '🔴', label: 'ライブ' },
  { to: '/bank', icon: '🏦', label: 'DOPA銀行' },
];

export default function App() {
  const { state, welcome, dismissWelcome } = useStore();

  return (
    <div className="app">
      <aside className="sidebar">
        <div className="brand">⚡ DOPAMINE<br />CITY</div>
        <nav>
          {NAV.map((n) => (
            <NavLink key={n.to} to={n.to} end={n.to === '/'}
              className={({ isActive }) => 'nav-item' + (isActive ? ' active' : '')}>
              <span className="nav-icon">{n.icon}</span>
              <span>{n.label}</span>
              {n.to === '/orders' && state.orders.some((o) => o.stageIdx < o.stages.length - 1) && (
                <span className="nav-badge">{state.orders.filter((o) => o.stageIdx < o.stages.length - 1).length}</span>
              )}
            </NavLink>
          ))}
        </nav>
        <div className="sidebar-note">このサイトのすべては架空です。<br />実際のお金・商品・配送は一切発生しません。</div>
      </aside>

      <div className="main">
        <header className="topbar">
          <div className="chip balance" title="DOPA銀行 残高">
            🏦 <CountUp value={state.bank.balance} fmt={yen} />
          </div>
          <div className="chip pending" title="未受取の広告収益">
            🎬 未収益 <CountUp value={state.pendingRevenue} fmt={yen} />
          </div>
          <div className="chip" title="Chirpフォロワー">
            🐦 <CountUp value={state.sns.followers} fmt={compact} />
          </div>
          <div className="chip" title="チャンネル登録者">
            ❤️ <CountUp value={state.channel.subscribers} fmt={compact} />
          </div>
        </header>

        <main className="content">
          <Routes>
            <Route path="/" element={<Home />} />
            <Route path="/sns" element={<Sns />} />
            <Route path="/studio" element={<Studio />} />
            <Route path="/shop" element={<Shop />} />
            <Route path="/orders" element={<Orders />} />
            <Route path="/travel" element={<Travel />} />
            <Route path="/live" element={<Live />} />
            <Route path="/bank" element={<Bank />} />
          </Routes>
        </main>
      </div>

      <Toasts />

      {welcome && (
        <Modal onClose={dismissWelcome}>
          <h2>おかえりなさい!🎉</h2>
          <p className="muted">
            離れていた{welcome.hours >= 1 ? `${Math.floor(welcome.hours)}時間` : `${Math.floor(welcome.hours * 60)}分`}のあいだに、こんなに伸びました:
          </p>
          <div className="welcome-grid">
            <div><span className="welcome-num">+{compact(welcome.views)}</span><span className="welcome-label">回再生</span></div>
            <div><span className="welcome-num">+{yen(welcome.revenue)}</span><span className="welcome-label">広告収益</span></div>
            <div><span className="welcome-num">+{num(welcome.followers)}</span><span className="welcome-label">フォロワー</span></div>
            {welcome.delivered > 0 && (
              <div><span className="welcome-num">{welcome.delivered}件</span><span className="welcome-label">配達完了📦</span></div>
            )}
          </div>
          <button className="btn primary big" onClick={() => { burstConfetti(); dismissWelcome(); }}>
            受け取って続ける ⚡
          </button>
        </Modal>
      )}
    </div>
  );
}
