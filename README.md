# COW MODE

「買うモード」と「モードな牛」をかけた、**架空のクレジットカードで上限なしにお買い物できる**ショッピングアプリです。実際の決済・金銭のやり取りは一切ありません。

- 公開URL:https://cow-mode.vercel.app/
- 要件定義書:[docs/requirements.md](docs/requirements.md)

## このアプリは、AIと一緒に作りました

このアプリは、**AI(Claude)にコードの大半のたたき台を書いてもらい、要件の判断と確認を自分で行う**形で作った、AI協働の開発です。ゼロから全部を自力で書いたものではありません。

### AI活用の目的とルール

- **目的**:要件の整理・構造化、設計や実装のたたき台作成、および学習・調査の効率化により、限られた期間で全体像を掴みながら開発を進めるため。
- **扱い方**:AIの出力は草案・補助として扱い、要件の最終判断やコードの仕組みの理解・検証は自身で行う。

### 役割の分担

| AI(Claude / ChatGPT)                   | 自分                                                       |
| -------------------------------------- | ---------------------------------------------------------- |
| 要件定義書の下書き・構造化             | 何を作るか、どこまで作るかの決定(スコープ、画面、仕様)     |
| 設計案、コード・テスト・PR文のたたき台 | 案の採否、動作の確認、仕組みの理解                         |
| ブランチごとの作業手順の提案           | ブランチ運用、CI、Vercel・Dependabotの設定と、マージの判断 |
| 画像4枚の生成(ChatGPT)                 | 画像の採用・調整、文言の最終確認                           |

### 品質の守り方

- 作業は21のブランチに分け、1つずつ `develop` にsquash mergeしています
- 各ブランチで `pnpm lint` / `format:check` / `typecheck` / `test:run` / `build` を通し、CIが緑になってから取り込みます
- 画像は、ChatGPTで生成したものです

## できること

- 名前を入力して、架空のクレジットカード(利用上限 ∞)を作成
- DummyJSONの商品を一覧表示(5件ずつ「もっと見る」)、カートに追加
- カートで数量の変更・削除、疑似決済(1秒の待ち時間)
- 決済履歴と、総決済額(「本物の財布から守られた金額」)をマイページで確認
- 複数のタブで開いても、データが食い違わない

## 画面

| 1. カードを作成                                                        | 2. カートに追加                                                          | 3. 決済                                                       |
| ---------------------------------------------------------------------- | ------------------------------------------------------------------------ | ------------------------------------------------------------- |
| ![カード作成](src/assets/images/screenshots/how-to-1-create-card.webp) | ![カートに追加](src/assets/images/screenshots/how-to-2-add-to-cart.webp) | ![決済](src/assets/images/screenshots/how-to-3-checkout.webp) |

## 設計のポイント

- **保存データの窓口を1つにする**:`localStorage` は `shared/storage` だけが触ります。読み書きのたびにzodで検証し、壊れたデータは初期化します
- **複数タブでも上書きしない**:書き込む直前に最新を読み直し(`loadLatest`)、`storage` イベントと `visibilitychange` で同期します
- **二重決済を防ぐ**:処理中は操作不可、フックが再実行を無視、カートが空なら決済しない、の3段構え。注文の保存とカートを空にする処理は、1回の保存で行います
- **金額は整数で扱う**:ドル→セント→円(1ドル=150円固定)の順に四捨五入し、小数の誤差を避けます
- **依存の向きを一方向にする**:`pages` → `features` → `shared`。`features` 同士は直接参照しません
- **セキュリティ**:外部APIの応答・フォーム入力・保存データをすべてzodで検証。`vercel.json` にCSPなどのセキュリティヘッダーを設定し、テストで見張っています

## 技術

| 区分               | 使っているもの                                                                                 |
| ------------------ | ---------------------------------------------------------------------------------------------- |
| フロント           | React 19、TypeScript(~6.0)、Vite、Tailwind CSS v4                                              |
| ルーティング・状態 | React Router v8、TanStack Query v5(`useInfiniteQuery` / `useMutation`)、`useSyncExternalStore` |
| 検証               | zod v4                                                                                         |
| テスト             | Vitest、jsdom、React Testing Library、user-event、msw v3                                       |
| 品質               | ESLint、typescript-eslint、Prettier                                                            |
| 運用               | pnpm、Node 24、GitHub Actions、Vercel、Dependabot                                              |
| 外部API            | DummyJSON(商品一覧)                                                                            |

## 起動方法

Node.js 24 と pnpm が必要です。

```bash
pnpm install
pnpm dev          # 開発サーバー
pnpm build        # 本番ビルド
pnpm preview      # ビルドの確認
pnpm test:run     # テスト
pnpm lint         # ESLint
pnpm typecheck    # 型チェック
pnpm format:check # 整形の確認
```

## ディレクトリ構成

```
cow-mode/
├─ .github/        CI、Dependabot、PRテンプレート
├─ docs/           要件定義書、複数タブの確認記録、スクリーンショットの撮り方
├─ public/         favicon、アイコン、OGP画像、manifest
├─ tools/          アイコン・OGP画像の生成ページ
└─ src/
   ├─ app/         App、ルーター、アクセス制御、Provider
   ├─ assets/      カード・牛キャラ・スクリーンショットの画像
   ├─ features/    機能ごとのまとまり
   │  ├─ card/       カードの作成・表示
   │  ├─ cart/       カートの操作・表示
   │  ├─ checkout/   疑似決済
   │  ├─ history/    決済履歴・集計
   │  ├─ products/   商品の取得・一覧
   │  └─ top/        トップの使い方・スクリーンショット
   ├─ pages/       画面(各 features を組み合わせる)
   ├─ shared/      共通部品、storage、toast、金額・日付の関数
   └─ test/        テスト用の補助(msw、フィクスチャなど)
```

ファイル単位の構成は、[要件定義書の10章](docs/requirements.md)にあります。

## 制限と今後の課題

- データはブラウザの `localStorage` にだけ保存します(別の端末とは共有されません)
- 2つのタブがまったく同時に書き込むと、後から書いたほうが勝ちます(`localStorage` に排他の仕組みがないため)
- ログイン、商品の検索・絞り込み、履歴の削除、「もう一度購入」は作っていません

## 画像とライセンス

- カード・牛キャラの画像は、ChatGPTで生成したものです
- 画像の権利は All rights reserved です。コードにLICENSEファイルは付けていません
