# Portfolio Site - Base Design

本ドキュメントは `doc/CLAUDE.md` をもとに作成した、ポートフォリオサイトのベース設計書 (Markdown 版) です。
`BaseDesign.html` / `BaseDesign.css` と同等の内容を、テキストベースで確認できる形式にまとめています。

---

## 01. Overview

本ドキュメントは、自分自身のポートフォリオサイトのベース設計書です。
Node.js + React + TypeScript を基盤とした SPA で、ガラスモーフィズムと近未来感のある UI を目指します。

- 4 ページ構成 (Home / Motorsport / Dev / Streamer)
- SPA + React Router によるページ遷移
- スクロールに応じた背景画像差し替え演出
- 画面下部に常時表示する共通メニュー
- レスポンシブ (PC / Tablet / Smartphone) 対応

---

## 02. Directory Structure

```
/src
├── /pages
│   ├── /home          … ホームページ (Home.tsx, home.md)
│   ├── /motorsport    … モータースポーツ (Motorsport.tsx, motorsport.md)
│   ├── /dev           … 開発紹介 (Dev.tsx, dev.md)
│   └── /streamer      … 配信紹介 (Streamer.tsx, streamer.md)
│
├── /components
│   └── /common
│       ├── BottomMenu.tsx         … 画面下部メニュー
│       ├── ScrollBackground.tsx   … スクロール連動背景
│       └── PageTransition.tsx     … ページ遷移演出
│
├── /hooks
│   ├── useScrollProgress.ts       … スクロール量算出
│   └── useImagePreloader.ts       … 背景画像プリロード
│
├── /contexts
│   └── PageContext.tsx            … 現在ページ共有 (任意)
│
├── /styles
│   ├── tokens.css                 … カラー/グラス変数
│   └── globals.css
│
├── /assets
│   ├── /home/img         (home_1.png, home_2.png, …)
│   ├── /motorsport/img   (motorsport_1.png, …)
│   ├── /dev/img          (dev_1.png, …)
│   └── /streamer/img     (streamer_1.png, …)
│
├── /routes
│   └── AppRouter.tsx
│
├── App.tsx
└── main.tsx
```

---

## 03. Component Design

### BottomMenu

全ページ共通の下部メニュー。React Router の `useNavigate` でページ遷移を行う。

- Props: `currentPath: string`
- 子要素: 4 つのアイコンボタン (Home / Car / `</>` / Camera)
- 背景: 半透明 + ガラスモーフィズム + 両端半円
- アイコン: 浮き出し表現 (シャドウ + ハイライト)
- Hover 演出: GSAP による微小スケール / グロー

### ScrollBackground

スクロール量に応じて 1 フレームずつ画像を切り替える背景レイヤ。

- Props: `page: 'home' | 'motorsport' | 'dev' | 'streamer'`
- 該当ディレクトリの `*_1.png 〜 *_N.png` を順次表示
- 一定スクロール量ごとに index を加算 (動画的高速切替は行わない)
- 画像プリロードは `useImagePreloader` に委譲

### PageTransition

ルート変更時に GSAP でフェード / スライドを再生するラッパー。

- Props: `children: ReactNode`, `routeKey: string`
- GSAP timeline で enter / leave を制御
- 過剰演出禁止: duration は短め (0.3〜0.5s)

### Page Containers

各ページ (`Home / Motorsport / Dev / Streamer`) は共通レイアウトをまとい、内部コンテンツのみ差し替える。

- 共通: `ScrollBackground` + `BottomMenu`
- 個別: 見出し / プロフィール / 作品リスト等
- 該当 markdown (`home.md` 等) の内容に従って描画

---

## 04. Screen Design

各ページとも、背景レイヤ + 中央コンテンツ + 下部共通メニュー で構成する。

### Home

- 背景: `home_1 → home_N`
- セクション: Hero / Name, Bio, Links
- 下部メニュー: 🏠 / 🚗 / `</>` / 📷

### Motorsport

- 背景: `motorsport_1 → motorsport_N`
- セクション: Series / Team, Gallery, Results
- 下部メニュー: 🏠 / 🚗 / `</>` / 📷

### Dev

- 背景: `dev_1 → dev_N`
- セクション: Stack, Projects, GitHub
- 下部メニュー: 🏠 / 🚗 / `</>` / 📷

### Streamer

- 背景: `streamer_1 → streamer_N`
- セクション: Channel, Schedule, Highlights
- 下部メニュー: 🏠 / 🚗 / `</>` / 📷

---

## 05. State Management

- 原則として React Hooks (`useState / useEffect / useMemo / useRef`) のみ。
- スクロール位置・現在画像インデックスは `useScrollProgress` 内で `useRef + requestAnimationFrame` 管理。
- 背景画像プリロード状態は `useImagePreloader` 内 `useState` で保持。
- ページ間で共有が必要な情報 (現在ページ / プリロード完了フラグ) が出てきた場合のみ `PageContext` (Context API) を導入。
- Redux / Zustand / Jotai 等の追加ライブラリは禁止。

---

## 06. Libraries

| ライブラリ | 用途 |
| --- | --- |
| React | UI 構築の中核。関数コンポーネント + Hooks。 |
| TypeScript | 型安全担保。`any` 禁止。 |
| React Router | SPA ルーティング。4 ページを切替。 |
| GSAP | 背景画像切替 / ページ遷移 / メニュー hover のみに使用。 |
| Three.js | 背景演出用途のみ。複雑な 3D モデルは禁止。 |
| Vite (想定) | 開発サーバ・ビルド。CSS Framework は追加しない。 |

---

## 07. Implementation Policy

- 主要関数には処理概要の日本語コメントを記載する。
- `any` 型は使用しない。Props / State / Hooks 返り値全て明示的に型定義する。
- UI は責務分離: ページ単位コンポーネント / 共通コンポーネント / Hooks。
- 共通化可能な UI (メニュー・背景レイヤ等) はコンポーネント化。
- 過剰なアニメーションは避け、Apple 風ミニマルな所作を意識。
- Three.js は背景のグラデーション / パーティクル等、軽量演出のみ。
- フロントエンド単体実装。バックエンド / API 実装は行わない。
- CSS Framework (Tailwind 等) の自動導入は禁止。プレーン CSS / CSS Modules で実装。

---

## 08. Page Transition Design

```tsx
<BrowserRouter>
  <PageTransition routeKey={location.pathname}>
    <Routes>
      <Route path="/"           element={<Home />} />
      <Route path="/motorsport" element={<Motorsport />} />
      <Route path="/dev"        element={<Dev />} />
      <Route path="/streamer"   element={<Streamer />} />
    </Routes>
  </PageTransition>
  <BottomMenu currentPath={location.pathname} />
</BrowserRouter>
```

- 遷移トリガ: `BottomMenu` のアイコン押下。
- 遷移演出: GSAP timeline で旧画面 fade-out → 新画面 fade-in (合計 0.5s 程度)。
- 遷移時に背景画像セットも切替 (`ScrollBackground` の `page` Prop が変わる)。
- 履歴管理は React Router 標準 (ブラウザ戻る / 進む対応)。

---

## 09. Background Effect Design

### スクロール連動画像差し替え

- 各ページのディレクトリ `/assets/{page}/img` 内の `{page}_1.png 〜 {page}_N.png` を index 順に表示。
- スクロール量 / 閾値 (例: 100px) で次の index に切替。
- 切替は GSAP の crossfade (短時間) を用い、動画的高速切替は禁止。
- 初回マウント時に `useImagePreloader` で全画像をプリロード。

### Three.js レイヤ

- 背景画像の上に薄いガラス感を付与するレイヤとしてのみ使用。
- 軽量シェーダ / パーティクル程度に留め、複雑な 3D モデルは読み込まない。
- `requestAnimationFrame` と同期し、ページ非表示時は停止 (パフォーマンス配慮)。

### 命名規則

- `{directory}_{index}.png` 例: `home_1.png`, `motorsport_3.png`
- index は 1 始まりの連番。歯抜けは想定しない。

---

## 10. Responsive Design

### PC ( ≥ 1024px )

- BottomMenu: 横幅 480px / アイコン 4 個 中央寄せ
- 背景画像: cover で全画面
- コンテンツ: 最大幅 1200px センター

### Tablet ( 640 - 1023px )

- BottomMenu: 横幅 80vw
- 余白を縮小し可読性を維持
- フォントサイズ: PC 比 90%

### Smartphone ( ≤ 639px )

- BottomMenu: 横幅 92vw / `safe-area-inset` 対応
- 背景画像: 縦長クロップ
- アイコン押下領域: 最小 44px 確保

---

## 11. BottomMenu Preview

下部に常時表示される共通メニュー。半透明 + ガラスモーフィズム + 両端半円のシェイプを持つ。

| アイコン | 遷移先 | 説明 |
| --- | --- | --- |
| 🏠 (home) | `/` | ホーム |
| 🚗 (car) | `/motorsport` | モータースポーツ |
| `</>` (code) | `/dev` | 開発 |
| 📷 (camera) | `/streamer` | 配信 |

アイコンは SVG (`stroke-width: 1.8`) で描画し、背景から少し浮き出て見えるシャドウ / ハイライトを与える。
Hover 時は GSAP で微小スケール + グローを行う (過剰演出は禁止)。

---