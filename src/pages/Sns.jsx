import React, { useState } from 'react';
import { useStore } from '../state/store';
import { CountUp } from '../components/ui';
import { compact, num, timeAgo, pick } from '../utils';
import { TRENDS, SNS_IDEAS } from '../data/fakes';

function Post({ post }) {
  const [open, setOpen] = useState(false);
  const shown = open ? post.replies : post.replies.slice(-3);
  return (
    <article className="card post">
      <div className="post-head">
        <div className="avatar you">あ</div>
        <div>
          <span className="post-name">あなた</span>
          <span className="muted small"> @you · {timeAgo(post.ts)}</span>
        </div>
      </div>
      <p className="post-text">{post.text}</p>
      <div className="post-stats">
        <span>💬 <CountUp value={post.replies.length} /></span>
        <span className="rt">🔁 <CountUp value={post.rts} fmt={compact} /></span>
        <span className="like">❤️ <CountUp value={post.likes} fmt={compact} /></span>
        <span>📊 <CountUp value={post.likes * 18 + 120} fmt={compact} /></span>
      </div>
      {post.replies.length > 0 && (
        <div className="replies">
          {shown.map((r) => (
            <div key={r.id} className="reply">
              <div className="avatar small-av">{r.user.name[0]}</div>
              <div>
                <span className="reply-name">{r.user.name}</span>
                <span className="muted small"> {r.user.handle} · {timeAgo(r.ts)}</span>
                <p>{r.text}</p>
                <span className="muted small">❤️ {num(r.likes)}</span>
              </div>
            </div>
          ))}
          {post.replies.length > 3 && (
            <button className="btn ghost small-btn" onClick={() => setOpen(!open)}>
              {open ? '閉じる' : `他${post.replies.length - 3}件の返信を見る`}
            </button>
          )}
        </div>
      )}
    </article>
  );
}

export default function Sns() {
  const { state, dispatch } = useStore();
  const [text, setText] = useState('');
  const [placeholder] = useState(() => pick(SNS_IDEAS));

  const submit = () => {
    const t = text.trim() || placeholder;
    dispatch({ type: 'POST_SNS', text: t });
    setText('');
  };

  return (
    <div className="page sns-page">
      <div className="sns-main">
        <div className="page-head">
          <h1>🐦 Chirp</h1>
          <div className="chip">フォロワー <CountUp value={state.sns.followers} fmt={compact} /></div>
        </div>

        <div className="card compose">
          <div className="avatar you">あ</div>
          <div className="compose-body">
            <textarea
              value={text}
              onChange={(e) => setText(e.target.value)}
              placeholder={`いまどうしてる? (例: ${placeholder})`}
              rows={3}
              maxLength={280}
            />
            <div className="compose-foot">
              <span className="muted small">{text.length}/280</span>
              <button className="btn primary" onClick={submit}>チャープする</button>
            </div>
          </div>
        </div>

        {state.sns.posts.map((p) => <Post key={p.id} post={p} />)}
      </div>

      <aside className="sns-side">
        <div className="card">
          <h3>トレンド</h3>
          {TRENDS.map((t) => (
            <div key={t.tag} className="trend">
              <span className="trend-tag">{t.tag}</span>
              <span className="muted small">{compact(t.count)} チャープ</span>
            </div>
          ))}
        </div>
        <div className="card">
          <h3>あなたの勢い</h3>
          <p className="muted small">投稿すると数分間エンゲージメントが爆発します。鉄は熱いうちにチャープ。</p>
        </div>
      </aside>
    </div>
  );
}
