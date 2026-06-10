import React, { createContext, useContext, useEffect, useReducer, useState } from 'react';
import { uid, rand, randInt, pick, compact, yen } from '../utils';
import { FAKE_USERS, REPLIES } from '../data/fakes';

const LS_KEY = 'dopamine-city-v1';
export const RPM = 0.28; // 広告収益: 円 / 再生
const MILESTONES = [100, 500, 1000, 5000, 10000, 50000, 100000, 500000, 1e6, 5e6, 1e7, 5e7];

const tx = (ts, label, amount, icon = '💴') => ({ id: uid(), ts, label, amount, icon });
const note = (ts, icon, text) => ({ id: uid(), ts, icon, text });

const milestoneIndex = (v) => {
  let i = 0;
  while (i < MILESTONES.length && v >= MILESTONES[i]) i++;
  return i;
};

export function mkVideo(title, ts, virality, views = 0) {
  return {
    id: uid(), title, ts, virality, views,
    likes: views * 0.045,
    watchHours: (views * 3.8) / 60,
    mi: milestoneIndex(views),
    emoji: pick(['🔥', '🎬', '🌈', '🍣', '🐱', '🎮', '🌃', '🍜', '✨', '🎵']),
    hue: randInt(0, 359),
  };
}

function freshState() {
  const now = Date.now();
  const v1 = mkVideo('はじめての動画、投稿してみた', now - 86400e3 * 3, 1.1, 48213);
  const v2 = mkVideo('【検証】コンビニ新作スイーツ全部食べてみた', now - 86400e3 * 1.2, 2.1, 95402);
  return {
    lastSeen: now,
    bank: {
      balance: 50000,
      transactions: [tx(now - 86400e3 * 2, 'DOPA銀行 口座開設ボーナス', 50000, '🎁')],
    },
    pendingRevenue: 3420,
    lifetimeRevenue: 3420,
    channel: { name: 'マイチャンネル', subscribers: 1284 },
    videos: [v2, v1],
    sns: {
      followers: 412,
      posts: [{
        id: uid(),
        text: 'アカウント作りました。今日からドーパミン全開でやっていきます💪',
        ts: now - 86400e3 * 2,
        likes: 1843, rts: 230,
        replies: [
          { id: uid(), user: FAKE_USERS[0], text: 'フォローしました!これからも楽しみにしてます', ts: now - 86400e3 * 1.9, likes: 12 },
          { id: uid(), user: FAKE_USERS[9], text: 'これはバズる予感しかない', ts: now - 86400e3 * 1.5, likes: 31 },
        ],
      }],
    },
    orders: [],
    bookings: [],
    superchats: [],
    notifications: [note(now - 60e3, '⚡', 'DOPAMINE CITYへようこそ!すべて架空、すべて快感。')],
    realtime: [],
  };
}

// 動画の再生速度モデル(再生数/秒): 公開直後に爆発し、ゆっくり減衰してロングテールへ
export function videoRate(virality, ageHours) {
  return virality * (6 * Math.exp(-Math.max(0, ageHours) / 30) + 0.12);
}

// SNS投稿のエンゲージ速度(いいね/秒)
function postRate(followers, ageHours) {
  const reach = 2 + followers * 0.003;
  return reach * Math.exp(-Math.max(0, ageHours) / 8) + 0.01;
}

function applyTick(prev, dt, now) {
  const s = structuredClone(prev);
  const notes = [];
  let dViews = 0;

  // ---- 動画: 再生・高評価・収益・登録者 ----
  for (const v of s.videos) {
    const midAgeH = (now - v.ts - (dt * 1000) / 2) / 3600e3;
    const dv = videoRate(v.virality, midAgeH) * dt * rand(0.7, 1.4);
    v.views += dv;
    v.likes += dv * 0.045;
    v.watchHours += (dv * 3.8) / 60;
    dViews += dv;
    s.pendingRevenue += dv * RPM;
    s.lifetimeRevenue += dv * RPM;
    s.channel.subscribers += dv * 0.006;
    while (v.mi < MILESTONES.length && v.views >= MILESTONES[v.mi]) {
      notes.push(note(now, '🏆', `「${v.title}」が ${compact(MILESTONES[v.mi])}回再生 を突破!`));
      v.mi++;
    }
  }

  // ---- SNS: いいね・RT・リプライ・フォロワー ----
  let dFollowers = dt * 0.02;
  for (const p of s.sns.posts) {
    const ageH = (now - p.ts) / 3600e3;
    const r = postRate(s.sns.followers, ageH);
    const dLikes = r * dt * rand(0.6, 1.5);
    p.likes += dLikes;
    p.rts += dLikes * 0.16;
    dFollowers += dLikes * 0.04;
    const expectedReplies = Math.min(10, dLikes * 0.012);
    let n = Math.floor(expectedReplies) + (Math.random() < expectedReplies % 1 ? 1 : 0);
    while (n-- > 0 && p.replies.length < 60) {
      const user = pick(FAKE_USERS);
      const text = pick(REPLIES);
      p.replies.push({ id: uid(), user, text, ts: now - randInt(0, Math.min(dt, 3600)) * 1000, likes: randInt(0, 48) });
      if (dt < 30) notes.push(note(now, '💬', `${user.name}さんが返信: 「${text}」`));
    }
  }
  const beforeF = Math.floor(s.sns.followers);
  s.sns.followers += dFollowers;
  const gained = Math.floor(s.sns.followers) - beforeF;
  if (gained >= 5 && dt < 30) notes.push(note(now, '🫶', `フォロワーが +${gained}人 増えました!`));

  // ---- 配送: ステージ進行 ----
  for (const o of s.orders) {
    while (o.stageIdx < o.stages.length - 1 && now >= o.stages[o.stageIdx + 1].at) {
      o.stageIdx++;
      const st = o.stages[o.stageIdx];
      const last = o.stageIdx === o.stages.length - 1;
      notes.push(note(now, last ? '🎉' : '📦', `${last ? '配達完了!' : st.label}: ${o.items[0].name}${o.items.length > 1 ? ` 他${o.items.length - 1}点` : ''}`));
    }
  }

  // ---- リアルタイムグラフ用 ----
  s.realtime = [...s.realtime, { ts: now, v: dViews / dt }].slice(-48);
  s.notifications = [...notes.reverse(), ...s.notifications].slice(0, 60);
  s.lastSeen = now;
  return s;
}

function reducer(state, action) {
  const now = Date.now();
  switch (action.type) {
    case 'TICK':
      return applyTick(state, action.dt, action.now ?? now);

    case 'POST_VIDEO': {
      const s = structuredClone(state);
      s.videos.unshift(mkVideo(action.title, now, rand(1.6, 3.6)));
      s.notifications = [note(now, '🎬', `動画「${action.title}」を公開しました!`), ...s.notifications].slice(0, 60);
      return s;
    }

    case 'POST_SNS': {
      const s = structuredClone(state);
      s.sns.posts.unshift({ id: uid(), text: action.text, ts: now, likes: 0, rts: 0, replies: [] });
      s.notifications = [note(now, '🐦', 'Chirpに投稿しました。反応が来るぞ…!'), ...s.notifications].slice(0, 60);
      return s;
    }

    case 'CLAIM_REVENUE': {
      const amt = Math.floor(state.pendingRevenue);
      if (amt <= 0) return state;
      const s = structuredClone(state);
      s.pendingRevenue -= amt;
      s.bank.balance += amt;
      s.bank.transactions.unshift(tx(now, 'DOPA Studio 広告収益 振込', amt, '🎬'));
      s.notifications = [note(now, '💰', `広告収益 ${yen(amt)} が口座に入金されました!`), ...s.notifications].slice(0, 60);
      return s;
    }

    case 'PURCHASE': {
      const { items, total } = action;
      if (total > state.bank.balance) return state;
      const s = structuredClone(state);
      s.bank.balance -= total;
      const label = items[0].name + (items.length > 1 ? ` 他${items.length - 1}点` : '');
      s.bank.transactions.unshift(tx(now, `Amazoom ${label}`, -total, '🛒'));
      const mins = [0, 0.4, 1.2, 2.4, 3.5, 4.7];
      const labels = ['注文確定', '出荷準備中', '発送済み', '輸送中', '配達中', '配達完了'];
      s.orders.unshift({
        id: uid(),
        trackingNo: 'DP' + randInt(100000000, 999999999) + 'JP',
        carrier: 'DOPA EXPRESS',
        items, total, ts: now,
        stageIdx: 0,
        stages: labels.map((l, i) => ({ label: l, at: now + mins[i] * 60e3 })),
      });
      s.notifications = [note(now, '🛒', `注文確定!${label}(${yen(total)})がまもなく出荷されます`), ...s.notifications].slice(0, 60);
      return s;
    }

    case 'BOOK_TRIP': {
      const { trip } = action;
      if (trip.price > state.bank.balance) return state;
      const s = structuredClone(state);
      s.bank.balance -= trip.price;
      s.bank.transactions.unshift(tx(now, `DOPAトラベル ${trip.dest} ${trip.nights}泊`, -trip.price, '✈️'));
      s.bookings.unshift({
        id: uid(),
        ref: 'TRP-' + randInt(100000, 999999),
        trip, ts: now,
        departure: now + randInt(7, 30) * 86400e3,
        gate: String.fromCharCode(65 + randInt(0, 5)) + randInt(1, 28),
        seat: randInt(1, 40) + pick(['A', 'C', 'D', 'F']),
      });
      s.notifications = [note(now, '✈️', `${trip.dest}への旅行を予約しました!出発が楽しみ!`), ...s.notifications].slice(0, 60);
      return s;
    }

    case 'SUPERCHAT': {
      const { amount, message } = action;
      if (amount > state.bank.balance) return state;
      const s = structuredClone(state);
      s.bank.balance -= amount;
      s.bank.transactions.unshift(tx(now, 'スーパーチャット 星乃ルミナ', -amount, '🔴'));
      s.superchats.unshift({ id: uid(), ts: now, amount, message });
      return s;
    }

    case 'RESET':
      return freshState();

    default:
      return state;
  }
}

// ---- 起動時: 保存データ読込 + 離席中のぶんを早送り ----
let WELCOME_BACK = null;

function loadInitial() {
  try {
    const raw = localStorage.getItem(LS_KEY);
    if (!raw) return freshState();
    const saved = JSON.parse(raw);
    const now = Date.now();
    const dt = Math.min(7 * 86400, Math.max(0, (now - saved.lastSeen) / 1000));
    if (dt < 90) return saved;
    const after = applyTick(saved, dt, now);
    WELCOME_BACK = {
      hours: dt / 3600,
      views: after.videos.reduce((a, v) => a + v.views, 0) - saved.videos.reduce((a, v) => a + v.views, 0),
      revenue: after.lifetimeRevenue - saved.lifetimeRevenue,
      followers: Math.floor(after.sns.followers) - Math.floor(saved.sns.followers),
      delivered: after.orders.filter((o) => o.stageIdx === o.stages.length - 1).length
        - saved.orders.filter((o) => o.stageIdx === o.stages.length - 1).length,
    };
    return after;
  } catch {
    return freshState();
  }
}

const StoreCtx = createContext(null);

export function StoreProvider({ children }) {
  const [state, dispatch] = useReducer(reducer, undefined, loadInitial);
  const [welcome, setWelcome] = useState(WELCOME_BACK);

  useEffect(() => {
    const t = setInterval(() => dispatch({ type: 'TICK', dt: 2, now: Date.now() }), 2000);
    return () => clearInterval(t);
  }, []);

  useEffect(() => {
    try { localStorage.setItem(LS_KEY, JSON.stringify(state)); } catch { /* 容量超過などは無視 */ }
  }, [state]);

  return (
    <StoreCtx.Provider value={{ state, dispatch, welcome, dismissWelcome: () => setWelcome(null) }}>
      {children}
    </StoreCtx.Provider>
  );
}

export const useStore = () => useContext(StoreCtx);
