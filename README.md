# ⚡ DOPAMINE CITY

**数字が永遠に伸び続ける、完全架空のドーパミン発散サイト。**

実在のお金・商品・配送・SNSは一切関係ありません。すべてブラウザの中だけで完結する快感シミュレーターです。

## 遊び方

1. 🎬 **DOPA Studio** — 動画を投稿すると再生数が爆発的に伸び、広告収益が貯まる(YouTube Studio風アナリティクス付き)
2. 💰 **収益を回収** — 「口座に振り込む」ボタンでDOPA銀行に入金(紙吹雪が舞う)
3. 🐦 **Chirp** — つぶやくと、いいね・RT・リプライ・フォロワーがリアルタイムで流れ込む
4. 🛒 **Amazoom** — 稼いだお金で爆買い。決済すると…
5. 📦 **配送トラッキング** — 注文が約5分で「注文確定→出荷→輸送中→配達完了」とリアルタイム進行
6. ✈️ **DOPAトラベル** — 旅行を予約して搭乗券をゲット
7. 🔴 **ライブ** — 配信者「星乃ルミナ」にスパチャを投げると読み上げてくれる
8. 😴 **離席しても伸びる** — 戻ってくると「おかえりなさい!+◯◯万回再生」のご褒美モーダル

進行状況は `localStorage` に保存されます。リセットはDOPA銀行ページから。

## GitHub Pagesで公開

プッシュすると GitHub Actions が自動でビルドして Pages にデプロイします。
初回のみリポジトリの **Settings → Pages → Build and deployment → Source** を **「GitHub Actions」** に設定してください。

公開URL: `https://<ユーザー名>.github.io/singo/`

## 開発

```bash
npm install
npm run dev      # 開発サーバー
npm run build    # dist/ に静的ビルド
npm run preview  # ビルドのプレビュー
```

技術スタック: Vite + React + react-router-dom。チャートは自前SVG、依存は最小限。
