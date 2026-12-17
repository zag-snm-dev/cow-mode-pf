# COW MODE 要件定義書

作成日:2026年12月8日

凡例:【確定】=これまでの相談で決めた事項 / 【提案】=Claudeの提案(変更可)

## 1. 概要

### 1.1 背景・目的

- 給与が上がらない一方でコンテンツがあふれ、「欲しいけれど買えない」人が多い。せめて購買欲だけでも解放できるアプリを作る【確定】

### 1.2 コンセプト

アプリ名は「COW MODE」(「買うモード」と「モードな牛」をかけた名前)で、牛のキャラクターを目印にする【確定】。欲しい物(DummyJSONの商品)を好きなだけカートに入れ、初回に作る架空のクレジットカード(上限なし)で疑似決済する。実際の金銭のやり取りは一切ない【確定】

### 1.3 AIの活用【確定】

このアプリの開発では、AIを使う。アプリそのものには、AIの機能は入れない(商品・決済・履歴は、すべてAIなしで動く)。

| AIの種類 | 使った場面 |
|---|---|
| Claude | 要件の整理・構造化(この要件定義書)、設計・実装のたたき台、テストやPR文の下書き、学習・調査 |
| ChatGPT | 画像4枚(`card-front` `card-back` `cow-front` `cow-bow`)の生成 |

#### AI活用の目的とルール

- **目的**:要件の整理・構造化、設計や実装のたたき台作成、および学習・調査の効率化により、限られた期間で全体像を掴みながら開発を進めるため。
- **扱い方**:AIの出力は草案・補助として扱い、要件の最終判断やコードの仕組みの理解・検証は自身で行う。

運用の具体策:

- AIが書いたコードも、5つのコマンド(`pnpm lint` `format:check` `typecheck` `test:run` `build`)とCIを通してから取り込む
- 生成画像は、READMEで「ChatGPTで生成した」と明記する(利用規約が、AI生成物を人の作品として示すことを禁じているため)。画像の権利表記は All rights reserved
- コミットメッセージとPRに、AIとの共同作業であることを記す(`Co-Authored-By`)

## 2. 技術・前提

| 項目 | 内容 |
|---|---|
| フロント | React、TypeScript、Vite、Tailwind CSS【確定】 |
| TypeScript | **6.0系に固定する**(`pnpm add -D typescript@~6.0.0`)。typescript-eslint がTypeScript 7に未対応のため、7を入れると `pnpm lint` が止まる。対応版が出るまで上げない【確定】 |
| スタイル | Tailwind CSS(v4、`@tailwindcss/vite`)。色・角丸・影は、CSSの `@theme` に定義する【確定】 |
| ルーティング | React Router(v7。`react-router` と `react-router/dom`)【確定】 |
| サーバー状態 | TanStack Query(v5)【確定】 |
| 検証 | zod(外部APIの応答・フォーム入力・localStorageの読み出し)【確定】 |
| テスト | Vitest【確定】、React Testing Library、msw【提案】 |
| 品質 | ESLint、Prettier(`eslint-config-prettier` で競合を防ぐ)【確定】 |
| パッケージ管理 | pnpm。**`package.json` の `packageManager` に、版を最初に書く**【確定】 |
| CI | GitHub Actions【確定】 |
| 保存先 | localStorage【確定】 |
| 外部API | DummyJSON(商品一覧)【確定】 |
| 通貨 | ユーザーは全て日本円での買い物を前提とする【確定】。DummyJSONはドル表示しかないため、裏で固定レート1ドル=150円で円に換算し、四捨五入で整数にする【確定】。画面にはドルもレートも表示しない【確定】 |
| デプロイ | Vercel【確定】 |
| フォント | 外部フォントは使わず、システムフォントにする(CSPと表示速度が楽になる)【確定】 |
| 画像 | ChatGPTで生成した4種(カード表・カード裏・キャラ正面・キャラお辞儀)と、アプリ完成後に撮るスクリーンショット3枚【確定】 |
| 対応端末 | スマホ〜PCのレスポンシブ【確定】 |

バージョンは、導入時の最新を `pnpm add` で入れる。Tailwind・Viteなどの導入手順は、公式ドキュメントで確認する。

## 3. 画面構成と遷移

| パス | 画面 |
|---|---|
| `/` | トップ(使い方をスクロールで見せる+「カードを作成する」ボタン) |
| `/shop` | お買い物ページ(商品一覧) |
| `/cart` | カートページ |
| `/complete` | 決済後ページ |
| `/mypage` | マイページ |
| `*` | 404ページ |

流れ:トップ → カード作成(モーダル) → お買い物 → カート → 決済 → 決済後 → トップに戻る(作成済みなのでお買い物が開く)。マイページは、ヘッダーから移動する。

### 3.1 アクセス制御

- カード作成済みの人が `/` を開いたら、トップを表示せず `/shop` を開く【確定】
- カード未作成の人が `/shop` `/cart` を開いたら、「カードを作成してください」ページを表示し、トップページへのリンクを置く。自動では飛ばさず、リンクを押すまで待つ【確定】
- カード未作成の人が `/mypage` を開いたら、飛ばさずに「購入履歴がありません」と表示し、トップページへのリンクを置く【確定】。購入履歴がない作成済みの人も、同じ表示にする
- 決済履歴がない状態で `/complete` を直接開いたら、「履歴はありません。商品の決済をしてみましょう」と表示して `/shop` へ飛ばす【確定】
- カード作成後の `/shop` への移動は、作成処理の中で行わない。カードの保存で、保存データが変わると、`/` の門番が「カードがある」と気づいて、自動で移る(別のタブでカードを作った場合も、同じ仕組みで切り替わる)【確定】
- 「戻る」で、空のカートや、リダイレクト前のページに戻らないよう、リダイレクトと決済後の移動は、履歴を置き換える(`replace`)【確定】

### 3.2 共通レイアウト

- ヘッダー:COW MODEのロゴ。ナビ(お買い物 / カート(数量バッジ) / マイページ)は、幅が広いとき(`md` 以上)だけ表示する【確定】
- 下部のタブバー:スマホ(`md` 未満)だけ表示する【確定】。iPhoneの下の余白(ホームバー)に隠れない
- 「本文へ移動」リンク(Tabで着いたときだけ現れる)を、最初に置く【確定】
- ページごとに、タイトルを切り替える(「お買い物 | COW MODE」など)【確定】
- 画面が切り替わったとき、本文にフォーカスを移す(押したリンクが消えても、フォーカスを見失わない)。最初の表示では、フォーカスを奪わない【確定】
- 通知(Toast)の領域と、ページ移動に添えるお知らせ(例:「履歴はありません…」+閉じるボタン)を持つ【提案】

## 4. 画面要件とUI

### 4.1 トップ `/`

要件

- 使い方はモーダルではなく、ページを下にスクロールしながら順に見ていく3ブロックの静的掲載にする【確定】
- 各ブロックは「説明文+実際の画面のスクリーンショット」の構成にする【確定】。スクリーンショットはアプリ完成後に撮り、それまでは仮画像を置く【確定】
- ブロック1:「名前を入力してカードを作成してください。」(スクリーンショット:カード作成モーダル)【確定】
- ブロック2:「お買い物ページで、欲しい商品を選んでカートに追加してください。」(スクリーンショット:お買い物ページ)。注意事項の枠はなし【確定】
- ブロック3:「カート画面で内容を確認して決済して、物欲を解放してください。」(スクリーンショット:カート画面)【確定】
- 3ブロックの下に「カードを作成する」ボタンを置く【確定】。ボタンを押すと、カード作成モーダルだけを開く【確定】
- ボタンの近くに「架空のカードで、実際の決済は行われません」と明記する【確定】
- 見出し(`h1`)・キャッチコピー・牛キャラ(正面)のヒーロー部分を置く。幅が広いとき(`lg` 以上)は左に文字・右に牛の2列、それより狭いときは、牛を上にした、中央揃えの1列にする【確定】
- スクリーンショットは、4:3(1200×900のWebP)で、縦横の大きさを指定し、読み込み前から場所を確保する。【確定】
- 代替テキスト(`alt`)は、何が写っているかを書く(説明文だけでは伝わらない画面の見た目を伝える画像のため)【提案】

UI

```
[ヘッダー] COW MODE(牛ロゴ)
------------------------------------------
 コンセプトのコピー + キャラ(正面)
------------------------------------------
 1. 名前を入力してカードを作成してください。
    [スクリーンショット]
------------------------------------------
 2. お買い物ページで、欲しい商品を選んで
    カートに追加してください。
    [スクリーンショット]
------------------------------------------
 3. カート画面で内容を確認して決済して、
    物欲を解放してください。
    [スクリーンショット]
------------------------------------------
 ※架空のカードです。実際の決済は行われません
          [カードを作成する]
```

### 4.2 カード作成モーダル

要件

- 名前/ニックネームを入力してカードを作成する【確定】。前後の空白を除いて**1〜10文字**とし、zodで検証する【確定:10字】
- カード画像は、表(名前)と裏(番号)の2枚を使う【確定】。表の下部に入力中の名前を文字として重ねて表示し(画像には焼き込まない)、裏にカード番号を表示する【確定】。モーダルでは表と裏を並べて見せる(スマホは縦に並べる)【確定】
- 文字の位置と大きさは、カード画像の幅に対する割合で指定し、画面幅が変わってもずれないようにする【確定】
- カード番号は5桁-7桁-5桁(17桁)で、暗号論的乱数(`crypto.getRandomValues`)で生成する。乱数の偏りが出ないよう、範囲外の値は捨てて引き直す【提案】。Luhn検算に通らない値にして、実在番号と偶然一致しないようにする【提案】
- 利用上限は「∞(上限なし)」と表示する【確定】
- 「架空のカードです。本物のカード情報は入力しないでください」と明記する【確定】
- 作成するとカードをlocalStorageに保存する。モーダルを開くたびに、入力内容・エラー・カード番号を新しくする(プレビューに出した番号と、保存される番号は同じ)【確定】
- 保存で容量がいっぱいのときは、エラーを表示し、作成扱いにしない【提案】
- ブラウザ標準の `<dialog>`(`showModal()`)を使う。フォーカストラップ・Escで閉じる・開いたときの入力欄へのフォーカスは、ブラウザの動作を使う。「×」でも閉じられ、閉じると未作成のままトップに残る【確定】
- エラーは `role="alert"`、入力欄とは `aria-describedby` で結びつける【提案】

UI

```
カードを作成                              [×]

 [カード表]  下部に入力中の名前を文字で重ねる
 [カード裏]  12345-1234567-12345 / 利用上限 ∞

 名前 / ニックネーム [          ] (1〜10字)
 ※架空のカードです

        [作成してお買い物へ]
```

### 4.3 お買い物ページ `/shop`

要件:商品一覧

- DummyJSONから取得し、TanStack Queryで表示・キャッシュする【確定】
- 最初は5件を並べ、「もっと見る」で5件ずつ追加読み込みする。実装は `useInfiniteQuery`。取得できる商品がなくなったら「もっと見る」を非表示にする【確定】
- 各商品に、画像・名前・金額・「カートに追加」ボタンを表示する【確定】。金額は日本円のみで表示し、ドルや為替レートは出さない【確定】。ボタンは1個ずつ追加する【確定】
- 絞り込みはつけない【確定】
- **並びは、スマホ(`md` 未満)で2列、タブレット(`md`:768px以上)で3列、PC(`lg`:1024px以上)で5列**にする(`grid-cols-2 md:grid-cols-3 lg:grid-cols-5`)。商品の表示と、読み込み中の枠で、同じ指定を共有する【確定】
- **商品名は、最大3行で、高さは常に3行分**にする(`line-clamp-3` と、3行分の最小の高さ)。名前が1〜2行でも、価格とボタンの位置がそろう【確定】
- 画像は、すぐ隣に商品名があるので、飾りとして扱う(`alt` は空)。ボタンは「(商品名)をカートに追加」と読み上げる【提案】
- 状態:読み込み中(動きのないスケルトン)/ 初回の取得失敗(エラーと再試行ボタン)/ 続きの取得失敗(表示済みの商品は残し、メッセージを足す。「もっと見る」が再試行の役目をする)【確定】
- 外部APIの応答は、zodで検証してから使う。画像URLは `https` のみ受け付ける【確定】
- 5分間は、同じ棚の情報を覚えておき、お買い物とカートを行き来しても、取り直さない(`staleTime`)【確定】

要件:追加通知

- カートに追加したとき、画面上部から「商品をカートに追加しました」が出て、数秒後に消える【確定】
- 1商品あたり99個を超えるときは、99にそろえて、「1商品あたり99個までです」と通知する【提案】
- 追加に失敗したとき(容量超過など)は、エラーの通知を出す。成功より長く表示する【提案】
- `prefers-reduced-motion` のときは、動きを付けずに、表示・非表示だけにする【提案】

UI

```
[ヘッダー] COW MODE  お買い物  カート(3)  マイページ
------------------------------------------
 商品一覧
 PC(5列)
 [画像] [画像] [画像] [画像] [画像]
 名前   名前   名前   名前   名前    ← 名前は3行分の高さ
 ¥000   ¥000   ¥000   ¥000   ¥000
 [追加] [追加] [追加] [追加] [追加]
              [もっと見る]

 スマホ(2列)    タブレット(3列)
 [画像] [画像]   [画像] [画像] [画像]
 名前   名前     名前   名前   名前
 ¥000   ¥000     ¥000   ¥000   ¥000
 [追加] [追加]   [追加] [追加] [追加]
```

### 4.4 カートページ `/cart`

要件

- 商品ごとに、画像・名前(最大3行【提案】)・円単価・小計・数量の増減(1〜99)・削除を表示する【確定】
- 数量は、1のとき「−」、99のとき「+」を押せなくする。0個にしたいときは「削除」を使う。「−」「+」は商品名つきの `aria-label` にし、数字の変化を読み上げる【提案】
- 小計・合計を円で表示する。価格はカート追加時点の円価格で確定し、後から変わらない【確定】
- 利用上限は「∞」と表示し、決済時に上限チェックはしない【確定】
- 使用カード(表の縮小版)を表示する【確定】
- 決済ボタンを押すと `useMutation` を実行し、疑似待ち時間(1秒)を挟む【確定:疑似待ち】【提案:1秒】
- 二重送信は、3段で防ぐ【提案】:(1)処理中は、ボタンを押せなくし、数量の変更と削除もできなくする (2)フックが、処理中の再実行を無視する (3)カートが空なら、決済しない
- 成功したら、**注文の保存とカートを空にする処理を、1回の保存でまとめて行い**、`/complete` へ遷移する【確定:遷移】【提案:1回の保存】
- 保存に失敗した場合(容量超過など)は、エラーを表示し、カートは維持する。もう一度押せる【確定】
- 決済が終わった直後に、「カートは空です」が一瞬見えないよう、処理中は空の表示を出さない【提案】
- カートが空のときは、牛キャラ(正面)と「お買い物へ」リンクを表示する【提案】

UI

```
カート
------------------------------------------
 [画像] 商品名(最大3行)             [削除]
        ¥1,500  [-] 2 [+]    小計 ¥3,000
------------------------------------------
 [画像] 商品名                       [削除]
        ¥800    [-] 1 [+]    小計 ¥800
------------------------------------------
 お支払い
 点数       3点
 合計       ¥3,800
 利用上限   ∞
 使用カード (カード表の縮小版)

           [決済する]
```

### 4.5 決済後ページ `/complete`

要件

- 決済完了メッセージと、直近の決済の金額・点数を表示する。決済時のキャラクター画像として、牛キャラのお辞儀を表示する【確定】
- 「トップに戻る」リンクを置く【確定】。作成済みの人は `/` から `/shop` に移る
- 決済履歴がない状態で直接開かれたら、「履歴はありません。商品の決済をしてみましょう」と表示して `/shop` へ飛ばす【確定】

UI

```
 (牛キャラのお辞儀)
 決済が完了しました
 今回の決済額 ¥3,800(3点)

        [トップに戻る]
```

### 4.6 マイページ `/mypage`

要件

- **カードの表と裏を、横に並べて表示する**【確定】。スマホ(320px幅)でも横並びのまま、縦に積まない【確定】
- 2枚の幅は、親の幅を2等分(間に小さな余白)する。幅が広いときは、2枚をあわせた幅の上限(例:32rem)を設ける【提案】
- 幅が狭くて、番号などの文字が小さくなりすぎないよう、文字の大きさに下限(例:10px)を設ける【提案】
- 総決済額と決済回数を表示する【確定】。合計は保存せず、履歴から都度計算する
- 決済履歴を新しい順に一覧表示し、開くと商品画像・名前・円単価×数量・小計を見られる【確定】。決済日時が同じなら、あとから保存したものを先にする【提案】
- 履歴の商品名は、**最大3行まで表示する**【確定:3行】。高さは、名前の長さに合わせる(3行分の高さに固定するかは、未決事項)【提案】
- 画像は、決済時に保存した画像URLを `<img>` で表示する(再度のAPI取得は不要)。読み込みに失敗したときは、「画像なし」の枠を表示する【提案】
- 履歴は、決済した時点のコピーなので、後で商品やカートが変わっても、表示は変わらない【提案】
- 履歴の開閉は、見出し(`h3`)の中のボタンで行い、`aria-expanded` で状態を伝える【提案】
- 「もう一度購入」機能はつけない【確定】
- 履歴が空のとき(カード未作成の人を含む)は、「購入履歴がありません」と表示し、「自分へのご褒美にお買い物を愉しむ」のような上品な文言で、トップページへのリンクを置く【確定】
- 総決済額を「本物の財布から守られた金額」と表現して、コンセプトを伝える【提案】
- 決済で履歴が増えると、開いたままでも、集計と一覧が自動で更新される【提案】

UI

```
マイページ
------------------------------------------
 [カード表] [カード裏]      ← 2枚を横に並べる
------------------------------------------
 総決済額  ¥123,456    決済回数  5回
 本物の財布から守られた金額
------------------------------------------
 決済履歴
 ▶ 2026/11/06 14:30   ¥3,800 (3点)
    ▼ 開いたとき
      [画像] 商品名(最大3行)  ¥1,500 × 2   ¥3,000
      [画像] 商品名           ¥800 × 1     ¥800
 ▶ 2026/11/05 ...

(履歴がないとき)
 [カード表] [カード裏]  (カードがあるとき)
 購入履歴がありません
 [自分へのご褒美にお買い物を愉しむ] → トップへ
```

### 4.7 「カードを作成してください」ページ(未作成の人向け)

要件

- カード未作成の人が `/shop` `/cart` を開いたときに、その場に表示する【確定】
- 自動では飛ばさず、トップページへのリンクを押すまで待つ【確定】
- 文面(下書き):見出し「カードを作成してください」、本文「COW MODEを使うには、まずカードが必要です。トップページでカードを作成すると、お買い物を始められます。」、リンク「トップページへ」【提案】
- 牛キャラ(正面)を表示する【提案】

UI

```
 (牛キャラ 正面)
 カードを作成してください
 COW MODEを使うには、まずカードが必要です。
 トップページでカードを作成すると、
 お買い物を始められます。

        [トップページへ]
```

### 4.8 404ページ

「ページが見つかりません」と、トップへのリンクを表示する【提案】。

## 5. データ設計

### 5.1 保存キー

| キー | 内容 |
|---|---|
| `app:main` | `{ version: 1, card, cart, history }`【提案】 |

商品の画像は、外部APIの画像URLを、そのまま持つ。

### 5.2 主なデータ

| データ | 項目 |
|---|---|
| Card | `name`(1〜10字)、`number`(`12345-1234567-12345` 形式の文字列)、`createdAt`(ミリ秒) |
| CartItem | `productId`(整数)、`name`(1〜200字)、`priceYen`(整数、0〜9,999,999,999)、`quantity`(整数、1〜99)、`imageUrl`(`https` のURL) |
| Order | `id`(UUID)、`paidAt`(ミリ秒)、`items`(CartItem の配列、1件以上、決済した時点のコピー)、`totalYen`(整数、0以上) |

- カートの1行は、商品ID(`productId`)で見分ける。同じ商品を追加すると、行は増えず、数量が増える。名前・価格・画像は、最初に入れたときのままにする【確定:価格は追加時点で確定】【提案:その他】
- 商品名の上限を200字にするのは、DummyJSONの商品名が、画面の表示用に想定する長さを超えることがあり、厳しくすると、正しいカートが毎回不合格になるため【提案】
- `priceYen` の上限(9,999,999,999円)は、書き換えられたデータへの備えで、**数量99を掛けた小計でも、`number` で正確に扱える整数(約9,007兆)に収まる**値にしておくためのもの【提案】

### 5.3 ルール

- 保存・読み込みは、専用の窓口(`shared/storage`)だけを通す。画面から `localStorage` を直接触らない。将来BaaSに差し替えられる設計にする【確定】
- 読み出し時にzodで検証し、失敗または `version` の不一致なら、保存データを消して初期化する。v1の間は、移行処理を作らない【確定】
- 書き込む前にも検証する(アプリのバグで、壊れたデータを保存しない)【提案】
- **保存データを書き換える処理(カードの保存、カートの追加・変更・削除、決済)は、書き換える直前に、保存先から最新を読み直す(`loadLatest`)**。他のタブの変更の通知が、まだ届いていなくても、古い内容を元に上書きしない【確定:複数タブの同期】【提案:実装手段】
- 画面の表示用には、読み出した値をキャッシュして、変更がない限り、同じオブジェクトを返す(`useSyncExternalStore` の無限の再描画を防ぐ)【提案】
- 決済後はカートを空にする【確定】。注文の保存とカートを空にする処理は、1回の保存でまとめて行う【提案】
- 金額は `number`(円・整数)で扱い、bigintは使わない【確定】

### 5.4 保存の窓口(`shared/storage`)の関数

| 関数 | 役割 |
|---|---|
| `load(name)` | 画面の表示用に読む。キャッシュを使い、検証に失敗したら初期化して初期値を返す |
| `loadLatest(name)` | 書き換える前に使う。保存先と見比べ、違っていれば読み直し、画面にも通知する |
| `save(name, value)` | 検証して書き込み、キャッシュを更新して通知する。容量超過は `StorageQuotaError` |
| `clear(name?)` | 初期状態に戻す |
| `subscribe(listener)` | 変更の通知を受け取る |
| `syncWithStorage()` | 他のタブで変わっていないかを確かめ、変わっていれば通知する。タブが再び見える状態になったとき(`visibilitychange`)と、「戻る」で復元されたとき(`pageshow` の `persisted`)に呼ぶ |
| `isMemoryMode()` | `localStorage` が使えず、メモリ上で動いているか |
| `useStorage(name)` | `useSyncExternalStore` で読む。自分のタブと他のタブの変更で、自動で再描画される |

### 5.5 金額と定数

| 項目 | 値 |
|---|---|
| 為替レート | 1ドル = 150円(画面には出さない) |
| 換算 | いったんセント(整数)にしてから円にし、四捨五入する(小数の誤差を避ける) |
| 円の表示 | 半角の `¥` と桁区切り(`Intl` の通貨表示は、環境で全角の `￥` になることがあるため使わない) |
| カードの名前 | 1〜10字 |
| 商品名(外部API) | 1〜200字 |
| 価格 | 0〜9,999,999,999円 |
| 数量 | 1〜99(1商品あたり) |
| 1回の取得件数 | 5件 |
| 決済の待ち時間 | 1秒 |
| 通知の表示時間 | 成功3秒、エラー8秒(消える動きは0.2秒) |
| 商品の取得結果の保持 | 5分(`staleTime`) |

定数は、`shared/constants.ts` に1か所でまとめる。文言も、画面の部品の中に直接書かず、定数にまとめる【提案】。

## 6. 非機能要件

### 6.1 セキュリティ

- フォーム入力・外部APIの応答・localStorageの読み出しを、すべてzodで検証する【確定】
- 画像URLは `https` のみ受け付ける。`dangerouslySetInnerHTML` を使わない。名前・商品名は、文字数を制限する【提案】
- `vercel.json` に、全パスを `index.html` へ向けるrewriteと、セキュリティヘッダーを設定する【確定】
  - `Content-Security-Policy`:`default-src 'self'`、`script-src 'self'`、`style-src 'self'`、`img-src 'self'` と画像の配信元(`https://cdn.dummyjson.com`。実際の配信元を、DevToolsで確認して合わせる)、`connect-src 'self'` と `https://dummyjson.com`、`object-src 'none'`、`base-uri 'self'`、`form-action 'self'`、`frame-ancestors 'none'`。`eval` の許可とワイルドカードは使わない。`blob:` は不要(画像の縮小がないため)。`data:` は、ビルドが小さい画像を埋め込む場合のみ、Report-Onlyで確認してから判断する【提案】
  - 最初は `Content-Security-Policy-Report-Only`(違反しても、ブロックせず、警告だけ)で出し、全部の操作で警告が出ないことを確認してから、本物に切り替える【提案】
  - `X-Content-Type-Options: nosniff`、`Referrer-Policy: strict-origin-when-cross-origin`、`X-Frame-Options: DENY`、`Permissions-Policy`(カメラ・マイク・位置情報を無効)【提案】
- `vercel.json` と `index.html` の設定が、崩れていないことを、テストで見張る【提案】
- `pnpm audit` とDependabotで、依存関係の脆弱性を確認する。DependabotでTypeScriptのメジャー更新は、無視する【提案】
- 本物のカード情報は扱わない(入力欄なし、架空であることを画面に明記)【確定】
- カード番号は、暗号論的乱数で作り、Luhn検算に通らない値にする【確定】

### 6.2 ストレージ・複数タブ

- 容量超過(`QuotaExceededError`)は、専用のエラーにして、「容量がいっぱいです」と表示する。失敗したときは、保存前の状態のまま【確定】
- localStorageが使えない環境(プライベートブラウズなど)では、起動時の書き込みテストで判定し、メモリ上で動かして「閉じるとデータが消えます」と表示する【確定】
- 複数タブの同期を実装する【確定】
  - 他のタブの変更は、`storage` イベントで反映する。同一タブ内の通知は、保存の窓口の購読者リストと `useSyncExternalStore` で行う【提案】
  - 通知が届く前の書き込みで、他のタブの変更を消さないよう、書き換え前に最新を読み直す(5.3)【提案】
  - 裏に回っていたタブ・「戻る」で復元されたページは、通知を受け取れていないことがあるため、再び見える状態になったときに、再同期する(5.4)【提案】
- 残る限界:2つのタブが、まったく同時に書き込むと、後から書いたほうが勝つ(localStorageに、排他の仕組みがない)。決済の二重化は、「カートが空なら決済しない」ルールで防ぐ【提案】

### 6.3 アクセシビリティ

- キーボードだけで、全画面を操作できる。フォーカスの見た目を、背景ごとに、はっきり出す【確定】
- 見出しの階層(`h1`→`h2`→`h3`)を守り、各画面に `h1` を1つ置く【提案】
- 画像の `alt`:隣に説明の文字がある画像(商品)は `alt=""`。牛キャラ・カード・スクリーンショットは、内容を書く【提案】
- エラーは `role="alert"`、通知とお知らせは `role="status"`(複数あるときは、`aria-label` で見分ける)で、読み上げる【提案】
- 動きを減らす設定(`prefers-reduced-motion`)を尊重する【提案】
- 操作できる部品は、44px四方以上にする【提案】
- コントラストは、通常の文字4.5:1以上、大きい文字・枠・フォーカスの枠3:1以上を目標にし、実測する(画像の上に重ねた文字を含む)【提案】
- 拡大を禁止しない(`user-scalable=no` などを、使わない)。`<html lang="ja">` にする【提案】

### 6.4 UX・パフォーマンス

- モバイルファーストのレスポンシブ(Tailwindのブレークポイント:`md`=768px、`lg`=1024px)【確定】
- 画像には、縦横の大きさ(`width` / `height`)を指定し、読み込み前から場所を確保する。画面の最初に見える牛だけ、すぐに読み込み、それ以外は遅延読み込みにする【提案】
- アニメーションは、通知の表示・消える動き、ホバー、色の変化程度にとどめる【確定】

### 6.5 対応環境

最新のSafari(iOS)・Chrome(Android・PC)・Firefox・Safari(PC)。`<dialog>` と `crypto.getRandomValues` を使う。`crypto.randomUUID` が使えない環境(`http` の端末など)でも動くよう、代わりの生成を用意する【提案】。

## 7. UIデザイン方針

- 高級感とポップさを両立する【確定】
- 配色(Tailwindのテーマに定義する)【確定】

| 名前 | 値 | 用途 |
|---|---|---|
| `ink` | `#00111f` | 背景(黒に近い濃紺) |
| `surface` | `#2e2a27` | カードや枠の背景 |
| `ivory` | `#f6f0e4` | 文字 |
| `gold` | `#c9a24b` | アクセント(見出し・ボタン・枠)。高級感 |
| `pink` | `#f29bb4` | 差し色(金額・フォーカス・エラー)。ポップ |

- 牛柄のモチーフを使う【確定】。角丸は、ボタン `1.5rem`(ピル形)【確定】
- 書体は、見出しにセリフ体(明朝系)、本文にゴシック体の、システムフォント【提案】
- 牛キャラは、正面をトップ・空のカート・「カードを作成してください」に、お辞儀を決済後ページに使う【確定】
- ボタンは、`primary`(ゴールドの塗り)と `secondary`(ゴールドの枠線)の2種類【提案】
- アニメーションはほぼ使わない【確定】

## 8. テスト方針(Vitest)

テストは、各ファイルの隣に `*.test.ts(x)` として置く。画面のテストは、本物のルート定義を使い、URLを開いた状態から操作する【提案】。

単体テスト(優先)

- ドル→円換算(四捨五入、小数の誤差)、円の表示、小計・合計、個数の合計
- カート操作(追加・同じ商品・数量増減・削除・数量1〜99の制限・追加時の価格の保持・元の配列を変えないこと)
- カード番号の生成(5-7-5の形式、Luhn不通過、乱数の偏り対策)、名前の検証(10字)
- zodスキーマ(正常・異常・旧バージョン・`https` でない画像URL)
- 保存の窓口(検証失敗時の初期化、容量超過、使用不可時のフォールバック、購読、他のタブの変更の反映、`loadLatest`、見える状態に戻ったときの再同期)
- 決済(注文への変換、成功、カードなし、カートが空、2回目の呼び出し、容量超過で何も変わらないこと)
- 履歴の集計と並べ替え、日時の表示(時間帯を指定して確かめる)
- 外部APIの取得(クエリの送信、HTTPエラー、応答の形の不一致)、`getNextPageParam`
- 通知(表示・消える時間・置き換え・エラーの長さ)
- 設定(`vercel.json` のヘッダー・CSP・rewrite、`index.html` のOGPなど)

複数タブのテスト

- 「別のタブが書き込み済みだが、このタブには通知がまだ届いていない」状態を、テスト用の補助(`otherTab.ts`)で再現し、カード・カート・決済・全消去で、他のタブの変更を消さないことを確かめる【提案】

コンポーネントテスト(React Testing Library)

- トップ:「カードを作成する」ボタン → モーダル → 作成後に `/shop` へ遷移、閉じて開き直すと入力が空に戻る
- アクセス制御(カードの有無・履歴の有無・404)、ナビ・タブバー・バッジ・`aria-current`
- 商品一覧(読み込み中・追加読み込み・エラー・再試行・続きのエラー)、商品カードの追加
- カート(数量の変更で、小計・合計・バッジ・保存が同時に更新される、削除、空の表示)、決済(処理中は操作できない、二重クリックでも1回、失敗してもカートが残る)
- マイページ(カード表裏の横並び、集計、新しい順、履歴の開閉、空の表示、履歴が増えたときの自動更新)
- 通知とお知らせの表示・消去

テストの決まり【提案】

- テストの名前と、実際の確認内容を、一致させる
- 複数ありうる要素(`status` など)は、名前(`aria-label`)で探す
- 状態を持つモジュールは、テストごとにリセットする(`resetStorageForTests` など)
- ブラウザの機能(`<dialog>` など)がjsdomにないときは、`setup.ts` で最小限の補助を足す
- 待ち時間のある処理(疑似決済)は、テストが終わらせるタイミングを操作できるよう、関数を分けて、差し替える

## 9. スコープ外(今回やらないこと)

- **画像アップロード機能**(関連するデータ・処理・テストも作らない)【確定】
- 「もう一度購入」機能【確定】
- 商品の絞り込み・検索【確定】
- ログイン・ユーザー認証
- 履歴の削除
- BaaSの導入(窓口を差し替えられる設計だけ備える)【確定】
- 為替APIによるリアルタイムレート
- 本格的なアニメーション
- 実際の決済処理

## 10. ディレクトリ構成

依存は、`pages` → `features` → `shared` の一方向にする。`shared` は `features` を参照せず、`features` 同士も、直接は参照しない(つなぐのは、上の層の `pages`)。たとえば、カートの画面は、カードの画像を自分で読み込まず、`cardPreview` として親から受け取る【提案】。

```
cow-mode/
├─ .github/
│  ├─ workflows/
│  │  └─ ci.yml
│  ├─ dependabot.yml
│  └─ pull_request_template.md
├─ .vscode/
│  ├─ extensions.json
│  └─ settings.json
├─ docs/
│  ├─ multi-tab-check.md
│  ├─ requirements.md
│  └─ screenshots.md
├─ public/
│  ├─ apple-touch-icon.png
│  ├─ favicon-32.png
│  ├─ icon-192.png
│  ├─ icon-512.png
│  ├─ og-image.png
│  └─ site.webmanifest
├─ tools/
│  └─ make-icons.html
├─ src/
│  ├─ app/
│  │  ├─ App.tsx
│  │  ├─ deployConfig.test.ts
│  │  ├─ guards.tsx
│  │  ├─ multiTab.test.tsx
│  │  ├─ multiTabWrites.test.ts
│  │  ├─ providers.tsx
│  │  ├─ router.test.tsx
│  │  └─ router.tsx
│  ├─ assets/
│  │  └─ images/
│  │     ├─ card-back.png
│  │     ├─ card-front.png
│  │     ├─ cow-bow.png
│  │     ├─ cow-front.png
│  │     └─ screenshots/
│  │        ├─ how-to-1-create-card.webp
│  │        ├─ how-to-2-add-to-cart.webp
│  │        └─ how-to-3-checkout.webp
│  ├─ features/
│  │  ├─ card/
│  │  │  ├─ components/
│  │  │  │  ├─ CardView.test.tsx
│  │  │  │  ├─ CardView.tsx
│  │  │  │  ├─ CreateCardModal.test.tsx
│  │  │  │  └─ CreateCardModal.tsx
│  │  │  ├─ content.ts
│  │  │  ├─ createCard.test.ts
│  │  │  ├─ createCard.ts
│  │  │  ├─ generateCardNumber.test.ts
│  │  │  ├─ generateCardNumber.ts
│  │  │  ├─ schema.test.ts
│  │  │  ├─ schema.ts
│  │  │  ├─ useCard.test.tsx
│  │  │  └─ useCard.ts
│  │  ├─ cart/
│  │  │  ├─ components/
│  │  │  │  ├─ CartItemRow.test.tsx
│  │  │  │  ├─ CartItemRow.tsx
│  │  │  │  ├─ CartSummary.test.tsx
│  │  │  │  ├─ CartSummary.tsx
│  │  │  │  ├─ EmptyCart.test.tsx
│  │  │  │  ├─ EmptyCart.tsx
│  │  │  │  ├─ QuantityStepper.test.tsx
│  │  │  │  └─ QuantityStepper.tsx
│  │  │  ├─ addToCartWithNotice.test.ts
│  │  │  ├─ addToCartWithNotice.ts
│  │  │  ├─ cartActions.test.ts
│  │  │  ├─ cartActions.ts
│  │  │  ├─ cartStore.test.ts
│  │  │  ├─ cartStore.ts
│  │  │  ├─ content.ts
│  │  │  ├─ useCart.test.tsx
│  │  │  └─ useCart.ts
│  │  ├─ checkout/
│  │  │  ├─ checkout.test.ts
│  │  │  ├─ checkout.ts
│  │  │  ├─ content.ts
│  │  │  ├─ errors.test.ts
│  │  │  ├─ errors.ts
│  │  │  ├─ simulatePayment.test.ts
│  │  │  ├─ simulatePayment.ts
│  │  │  ├─ useCheckout.test.tsx
│  │  │  └─ useCheckout.ts
│  │  ├─ history/
│  │  │  ├─ components/
│  │  │  │  ├─ EmptyHistory.test.tsx
│  │  │  │  ├─ EmptyHistory.tsx
│  │  │  │  ├─ OrderList.test.tsx
│  │  │  │  ├─ OrderList.tsx
│  │  │  │  ├─ OrderRow.test.tsx
│  │  │  │  ├─ OrderRow.tsx
│  │  │  │  ├─ PurchaseStats.test.tsx
│  │  │  │  └─ PurchaseStats.tsx
│  │  │  ├─ content.ts
│  │  │  ├─ selectors.test.ts
│  │  │  └─ selectors.ts
│  │  ├─ products/
│  │  │  ├─ components/
│  │  │  │  ├─ ProductCard.test.tsx
│  │  │  │  ├─ ProductCard.tsx
│  │  │  │  ├─ ProductGrid.tsx
│  │  │  │  ├─ ProductSection.test.tsx
│  │  │  │  ├─ ProductSection.tsx
│  │  │  │  ├─ ProductSkeleton.tsx
│  │  │  │  └─ productGrid.ts
│  │  │  ├─ api.test.ts
│  │  │  ├─ api.ts
│  │  │  ├─ content.ts
│  │  │  ├─ schema.test.ts
│  │  │  ├─ schema.ts
│  │  │  ├─ toCartItem.test.ts
│  │  │  ├─ toCartItem.ts
│  │  │  ├─ useProducts.test.tsx
│  │  │  └─ useProducts.ts
│  │  └─ top/
│  │     ├─ components/
│  │     │  ├─ Hero.tsx
│  │     │  ├─ HowToBlock.tsx
│  │     │  ├─ ScreenshotFrame.test.tsx
│  │     │  └─ ScreenshotFrame.tsx
│  │     ├─ content.test.ts
│  │     ├─ content.ts
│  │     ├─ screenshots.test.ts
│  │     └─ screenshots.ts
│  ├─ pages/
│  │  ├─ CartPage.test.tsx
│  │  ├─ CartPage.tsx
│  │  ├─ CompletePage.test.tsx
│  │  ├─ CompletePage.tsx
│  │  ├─ MyPage.test.tsx
│  │  ├─ MyPage.tsx
│  │  ├─ NeedCardPage.tsx
│  │  ├─ NotFoundPage.tsx
│  │  ├─ ShopPage.test.tsx
│  │  ├─ ShopPage.tsx
│  │  ├─ TopPage.test.tsx
│  │  └─ TopPage.tsx
│  ├─ shared/
│  │  ├─ components/
│  │  │  ├─ Button.tsx
│  │  │  ├─ CowImage.test.tsx
│  │  │  ├─ CowImage.tsx
│  │  │  ├─ Header.tsx
│  │  │  ├─ ItemImage.test.tsx
│  │  │  ├─ ItemImage.tsx
│  │  │  ├─ Layout.test.tsx
│  │  │  ├─ Layout.tsx
│  │  │  ├─ LinkButton.tsx
│  │  │  ├─ NavLinkItem.tsx
│  │  │  ├─ TabBar.tsx
│  │  │  ├─ buttonStyles.ts
│  │  │  ├─ layoutCopy.ts
│  │  │  ├─ navItems.ts
│  │  │  ├─ notice.test.ts
│  │  │  └─ notice.ts
│  │  ├─ hooks/
│  │  │  └─ useDocumentTitle.ts
│  │  ├─ storage/
│  │  │  ├─ availability.test.ts
│  │  │  ├─ availability.ts
│  │  │  ├─ errors.ts
│  │  │  ├─ schema.test.ts
│  │  │  ├─ schema.ts
│  │  │  ├─ storage.test.ts
│  │  │  ├─ storage.ts
│  │  │  ├─ useStorage.test.tsx
│  │  │  └─ useStorage.ts
│  │  ├─ toast/
│  │  │  ├─ ToastViewer.test.tsx
│  │  │  ├─ ToastViewer.tsx
│  │  │  ├─ toastStore.test.ts
│  │  │  └─ toastStore.ts
│  │  ├─ constants.ts
│  │  ├─ date.test.ts
│  │  ├─ date.ts
│  │  ├─ id.test.ts
│  │  ├─ id.ts
│  │  ├─ money.test.ts
│  │  └─ money.ts
│  ├─ test/
│  │  ├─ msw/
│  │  │  ├─ handlers.test.ts
│  │  │  ├─ handlers.ts
│  │  │  └─ server.ts
│  │  ├─ fixtures.ts
│  │  ├─ otherTab.ts
│  │  ├─ renderApp.tsx
│  │  ├─ renderWithProviders.test.tsx
│  │  ├─ renderWithProviders.tsx
│  │  ├─ setup.test.ts
│  │  └─ setup.ts
│  ├─ index.css
│  ├─ main.tsx
│  └─ vite-env.d.ts
├─ .editorconfig
├─ .gitignore
├─ .prettierignore
├─ .prettierrc
├─ eslint.config.js
├─ index.html
├─ package.json
├─ pnpm-lock.yaml
├─ README.md
├─ tsconfig.app.json
├─ tsconfig.json
├─ tsconfig.node.json
├─ vercel.json
└─ vite.config.ts
```

- `ItemImage`:商品の画像を表示する。読み込みに失敗したときは、「画像なし」の枠を出す(カートと履歴で使う)【提案】
- 画像の保管庫(`imageStore`)、`features/upload/`、`app:images` に関するファイルは、作らない【確定】

## 11. ブランチ戦略

### 11.1 ブランチの構成【確定】

| ブランチ | 役割 | 直接のpush | Vercel |
|---|---|---|---|
| `main` | 本番。完成したものだけが入る。常にデプロイできる状態 | 禁止(PRのみ) | Production |
| `develop` | 統合。すべての作業ブランチが、ここにマージされる | 禁止(PRのみ) | Preview(確認用) |
| 作業ブランチ | `develop` から切る。1つの目的だけを行う | 可 | Preview |

```
main      ●──────────────────────────────────●  (完成:v1.0.0)
           \                                  /
develop     ●──●──●──●──●──●──●──●──●──●──●
               \ /   \ /   \ /
作業ブランチ     ●─●   ●─●   ●─●
              (feature/...  chore/...  docs/...)
```

- 作業ブランチは、必ず `develop` から切り、`develop` にマージする
- `develop` に、すべてのブランチをマージし、完成したら、`develop` を `main` にマージする
- `main` へのPRは、`develop` からのものだけにする(作業ブランチから、`main` へのPRは出さない)

### 11.2 ブランチの名前

| 接頭辞 | 使う場面 | 例 |
|---|---|---|
| `feature/` | 機能の追加 | `feature/cart-core` |
| `chore/` | 設定・準備・仕上げ・確認 | `chore/project-setup` |
| `docs/` | ドキュメントだけの変更 | `docs/readme` |
| `fix/` | `develop` 上のバグ修正 | `fix/toast-timer` |
| `hotfix/` | 本番(`main`)の緊急修正。`main` から切る【提案】 | `hotfix/csp-image` |

### 11.3 1つのブランチの流れ

```
git switch develop
git pull origin develop
git switch -c feature/xxx          # develop から作業ブランチを切る
# 作業。コミットは、意味のある単位で分ける
git push -u origin feature/xxx
# GitHubで、PRを作る(base: develop)
# CI(緑)と、Previewの確認 → squash merge → ブランチを削除
git switch develop && git pull origin develop     # ローカルの develop を最新にして、次のブランチへ
```

- squash merge のあとは、ローカルの `develop` を必ず `pull` してから、次のブランチを切る(古い `develop` から切ると、マージ済みのコミットが混ざる)【確定】

### 11.4 リリース(`develop` → `main`)

1. `develop` に、全ブランチが、マージされている
2. `develop` の Preview で、確認を終える(直接アクセス、画像、ヘッダー、CSPの警告なし、実機のスマホ、複数タブ、アクセシビリティ)
3. `develop` から `main` へ、PRを作る
4. CIが緑になることを確認し、**merge commit** でマージする(squash は使わない)
5. `main` から、本番のデプロイが行われる。**本番のURL**で、確認を、もう一度行う(直接アクセス、`/favicon-32.png` や `/og-image.png` が画像として出る、ヘッダー、CSPの警告、共有時の見え方、実機)
6. タグ `v1.0.0` を付け、GitHub Release を作る【提案】
7. GitHubの Default branch を、`main` に戻す。READMEの公開URLを確認する
8. `develop` は、そのまま残し、次の開発も、`develop` から続ける

### 11.5 ルール

| 項目 | 決め方 |
|---|---|
| マージ方法 | 作業ブランチ → `develop`:**squash merge**。`develop` → `main`:**merge commit**【確定】 |
| merge commit にする理由 | squash すると、`develop` と `main` の履歴が食い違い、次のリリースのPRで、同じ変更が差分に出続ける。コンフリクトの元にもなる【提案】 |
| GitHubの設定 | Pull Requests で、squash merge と merge commit を許可(rebase は許可しない)。マージ後のブランチの自動削除をオン【提案】 |
| 保護(`main` と `develop` の両方) | Rulesets で、PR必須(承認は0。1人開発のため)、CI(`ci`)の通過必須、強制pushの禁止、削除の禁止【確定】 |
| Default branch | 開発中は `develop`(PRの宛先を、間違えないため)。リリースで `main` に戻す【提案】 |
| CI | `pull_request`(base が `main` か `develop`)と、`push`(`main` と `develop`)で実行する【提案】 |
| Vercel | Production Branch は `main`。`develop` と作業ブランチは Preview。`develop` の Preview を、確認用に使う【提案】 |
| コミットメッセージ | `feat:` `fix:` `chore:` `docs:` `test:` `refactor:` で始める(日本語でよい)【提案】 |
| PRのテンプレート | `.github/pull_request_template.md`(概要・やったこと・動作確認手順・補足)【提案】 |
| 緊急の修正 | `main` から `hotfix/…` を切り、`main` にPRを出してマージ。そのあと、`main` を `develop` にマージして、取り込む【提案】 |
| 各ブランチの完了条件 | `pnpm lint` `pnpm format:check` `pnpm typecheck` `pnpm test:run` `pnpm build` が通り、CIが緑で、Previewで動作を確認できる【確定】 |

### 11.6 最初のセットアップ(ブランチを切る前)

1. GitHubにあるテンプレートを用いて`git clone`で複製
2. `main` に、初期コミットがあることを確認する
3. `main` から `develop` を作り、pushする(`git switch -c develop` → `git push -u origin develop`)
4. Settings で、マージ方法(squash と merge commit)、ブランチの自動削除、Default branch を `develop` にする
5. Rulesets を、`main` と `develop` に設定する。**`ci` を必須にするのは、`chore/ci` のPRで、CIが一度動いたあと**(動くまで、選択肢に出ないため)
6. Vercel との接続は、`chore/vercel-deploy` で行う(Vite のビルドができる状態になってから)

## 12. ブランチ計画

すべて `develop` から切り、`develop` にPRを出す。各ブランチの完了条件は、11.5 の共通のとおり。番号の順に進める。上のブランチが、下のブランチの土台になる。

### 12.1 A. 準備

**1. `chore/project-setup`**

- `pnpm create vite cow-mode --template react-ts` で生成し、デモ用のファイルを削除する
- `pnpm -v` の値を、`package.json` の `packageManager` に書く。TypeScript を `~6.0.0` に固定する
- `tsconfig.app.json` の `strict` を確認し、パスエイリアス `@/` を、`tsconfig.app.json` の `paths` と `vite.config.ts` の `resolve.alias` の両方に設定する(`@types/node` を入れる)
- ESLint(テンプレート付属)と Prettier(`eslint-config-prettier` は、設定の最後に置く)、`.prettierrc` `.prettierignore` `.editorconfig`、`.vscode/` を設定する
- `scripts`(`dev` `build` `preview` `lint` `format` `format:check` `typecheck` `test` `test:run`)を整える
- 10章のディレクトリの骨組みを作る(空のフォルダは `.gitkeep`)。`.github/pull_request_template.md` を作る

**2. `chore/tailwind-theme`**

- Tailwind CSS(`tailwindcss` と `@tailwindcss/vite`)を導入し、`index.css` に、7章の色・角丸・影・書体を `@theme` で定義する。`@layer base` に、背景・文字・見出しの基本の見た目を書く
- 共通の `Button`(`primary` / `secondary`、無効、フォーカス)と `LinkButton`(見た目は `buttonStyles.ts` に共通化)を作る
- `.vscode/settings.json` に `css.lint.unknownAtRules: ignore` を足す

**3. `chore/test-setup`**

- Vitest(`vitest/config` の `defineConfig`、`jsdom`、`globals`、`setupFiles`)と、`tsconfig.app.json` の `types`(`vitest/globals`)を設定する
- `setup.ts`(`jest-dom`、mswの起動・停止、`onUnhandledRequest: 'error'`、テストごとの `cleanup`・ハンドラのリセット・`localStorage` のクリア)、`renderWithProviders`(`MemoryRouter` + `QueryClient`、`retry: false`)、mswのハンドラ(DummyJSON の `/products`、12件、`limit` / `skip` 対応)を作る
- サンプルのテストを書き、`pnpm test:run` が通ることを確認する

**4. `chore/ci`**

- GitHub Actions(`ci.yml`)で、install(`--frozen-lockfile`)→ lint → format:check → typecheck → test:run → build を実行する。`pnpm/action-setup` に `version` は書かない(`packageManager` から読む)。アクション(`checkout` `pnpm/action-setup` `setup-node`)は、Node 24 で動く最新のメジャー版にする
- `main` と `develop` の Rulesets に、`ci` を必須で追加する(11.6)

### 12.2 B. 基盤

**5. `feature/money-utils`**

- `constants.ts`(為替レート、各種の上限、1回の取得件数、決済の待ち時間)と、`money.ts`(`usdToYen`、`formatYen`、`calcSubtotal`、`calcTotal`、`sumQuantity`)を作る
- テスト:換算の丸め(小数の誤差)、円の表示、合計、価格の上限 × 数量が、正確に扱える整数に収まること

**6. `feature/storage-core`**

- `shared/storage/schema.ts`(Card、CartItem、Order、`app:main`、`version: 1`、初期値、`httpsUrlSchema`)、`errors.ts`(`StorageQuotaError`)、`availability.ts`(使用可否の判定、メモリの保存先)を作る
- `storage.ts`:`load` / `loadLatest` / `save` / `clear` / `subscribe` / `syncWithStorage` / `isMemoryMode`、`storage` イベント、`visibilitychange`、`pageshow`(5.4)。`useStorage`(`useSyncExternalStore`)を作る
- `id.ts`(`generateId`。`randomUUID` が使えない環境の代わりつき)、`fixtures.ts`(テスト用のサンプル)、`otherTab.ts`(別のタブの書き込みを再現する補助)を作る
- テスト:スキーマ、検証失敗時の初期化、容量超過、使用不可時のフォールバック、購読、他のタブの変更の反映、`loadLatest`(通知が届く前の変更を読み直す)、見える状態に戻ったときの再同期、`useStorage`

**7. `feature/card`**

- 名前のスキーマ(前後の空白を除いて1〜10字)、`generateCardNumber`(暗号論的乱数、偏りの対策、Luhn不通過)、`createCard`、`useCard`(`saveCard` は `loadLatest` を使う)を作る
- `CardView`(表:名前を文字で重ねる / 裏:番号と「利用上限 ∞」。位置と大きさは、カード幅に対する割合)、`CreateCardModal`(`<dialog>`、入力検証、容量超過のエラー、「架空のカードです」)を作る。`setup.ts` に、jsdomにない `<dialog>` の補助を足す
- 本物のカード画像(14章で、事前に用意したもの)を使い、名前・番号の位置と文字色を、画像に合わせる
- テスト:番号の形式・Luhn不通過・乱数の偏り、名前の検証、保存、`CardView`、モーダルの操作(入力・検証・保存・容量超過・閉じる)

**8. `feature/routing-layout`**

- `App` / `providers` / `router`(`/` `/shop` `/cart` `/complete` `/mypage` `*`)を作る。`<html lang="ja">` にする
- `guards.tsx`:`HomeRoute`(カードがあれば `/shop` へ)、`RequireCard`(なければ「カードを作成してください」をその場に表示)、`RequireHistory`(履歴がなければ、お知らせを添えて `/shop` へ)(3.1)
- `Layout`(`Header`、スマホ用の `TabBar`、数量バッジ、お知らせ、本文へ移動のリンク、画面切り替え時のフォーカス移動)、`NavLinkItem`、`notice.ts`、`useDocumentTitle` を作る
- 各ページを仮実装し、`NeedCardPage`(`NEED_CARD_COPY`)と `NotFoundPage` を作る。`renderApp`(本物のルート定義で描画する補助)を作る
- テスト:アクセス制御、ナビ・タブバー・`aria-current`・バッジ、お知らせの表示と閉じる、本文へ移動、フォーカス移動、タイトル

### 12.3 C. 機能

**9. `feature/top-page`**

- トップ(`Hero`、`HowToBlock`、`ScreenshotFrame`(仮の枠。画像があれば表示)、`content.ts`(使い方の3ステップ。2番目は、4.1の文言)、`TopPage`)を作る。`CowImage`(牛キャラ。縦横の大きさ、代替テキスト)を作る
- 「カードを作成する」→ モーダル → 作成後に、`/shop` へ自動で移る(5.3の門番)ことを確認する
- テスト:見出し・3ブロック・仮画像・「架空のカードです」、ボタン → モーダル → 遷移、閉じて開き直すと入力が空に戻る

**10. `feature/products`**

- 商品のスキーマ(`id` `title` `price` `thumbnail`)、`api.ts`(`fetchProducts`、`ProductsApiError`)、`useProducts`(`useInfiniteQuery`、`getNextPageParam`、`select` で1本の配列にまとめる、`staleTime` 5分)を作る
- `ProductCard`(円表示、商品名は最大3行で高さは3行分、画像は `alt=""`、`onAdd` がなければ押せない)、`ProductGrid` と `ProductSkeleton`(列数は `productGrid.ts` で共有:`grid-cols-2 md:grid-cols-3 lg:grid-cols-5`)、`ProductSection`(状態の出し分け)を作り、`ShopPage` に表示する
- テスト:スキーマ、取得(クエリ・HTTPエラー・形の不一致)、`getNextPageParam`、`useProducts`(5 → 10 → 12件)、`ProductCard`、`ProductSection`(読み込み中・追加読み込み・初回エラーと再試行・続きのエラー)

**11. `feature/cart-core`**

- `cartStore`:純粋関数(`addItem` / `changeQuantity` / `removeItem`)と、保存する関数(`addToCart` / `setQuantity` / `removeFromCart`。どれも `loadLatest` を使う)。同じ商品は数量を増やし、名前・価格・画像は最初のまま。数量は1〜99(99を超えるときは99にそろえて `limit`)
- `useCart`、`productToCartItem`(追加時点の円価格で確定)、通知(`toastStore`、`ToastViewer`、動きの定義、動きを減らす設定への対応)、`addToCartWithNotice` を作る。`Layout` に `ToastViewer` を置き、`ShopPage` の `onAdd` につなぐ
- テスト:カートの操作(追加・同じ商品・上限・不正な数量・価格の保持・保存・容量超過)、`useCart`、通知(表示・消える時間・置き換え・エラーの長さ)、`addToCartWithNotice`、`productToCartItem`、お買い物ページでの追加(通知・バッジ・保存)

**12. `feature/cart-page`**

- `ItemImage`(画像の読み込み失敗時は「画像なし」)、`cartActions`(数量変更は失敗時のみ通知、削除は成功も通知)、`QuantityStepper`、`CartItemRow`、`CartSummary`(点数・合計・「利用上限 ∞」・使用カード・決済ボタン)、`EmptyCart` を作り、`CartPage` を実装する
- 使用カードの縮小表示は、`cardPreview` として、`CartPage` から渡す(`features/cart` が `features/card` を参照しない)
- テスト:各部品、`CartPage`(数量の変更で小計・合計・点数・バッジ・保存が同時に更新される、削除、空の表示、`/shop` への移動)

**13. `feature/checkout`**

- `simulatePayment`(1秒待つだけの関数。テストで差し替える)、`errors.ts`(`CheckoutError`、文言の選択)、`checkout.ts`(`createOrder`:純粋関数 / `completeCheckout`:`loadLatest` で最新を読み、**注文の保存とカートを空にする処理を、1回の保存で行う**)、`useCheckout`(`useMutation`、`ref` で二重実行を防ぐ)を作る
- `selectors.ts` の `latestOrder`、`CompletePage`(お辞儀の牛、決済額と点数、トップに戻る)、`CartSummary` の処理中・エラー表示を作り、`CartPage` につなぐ(処理中は `fieldset disabled`、移動は `replace`)
- テスト:注文への変換、成功・カードなし・カート空・2回目・容量超過、`useCheckout`(処理中・二重呼び出し・失敗と再試行)、`CartPage`(処理中は操作できない、成功して `/complete` へ、失敗してもカートが残る)、`CompletePage`

**14. `feature/mypage`**

- `date.ts`(`formatDateTime`:時間帯を指定でき、0時を `00:00` と表示)、`selectors.ts` の `sortOrdersNewestFirst` と `summarizeHistory`、`content.ts`(文言)を作る
- `PurchaseStats`、`OrderRow`(商品名は最大3行、`aria-expanded` の開閉)、`OrderList`、`EmptyHistory` を作り、`MyPage` を実装する。**カードの表と裏は、横に並べて表示する**(4.6)
- テスト:日時、並べ替えと集計、各部品、`MyPage`(履歴なし・カードなし・リンク先・集計・新しい順・開いたときの中身・カード表裏の横並び・履歴が増えたときの自動更新)

### 12.4 D. 仕上げ

**15. `chore/multi-tab-sync-check`**

- 2つのタブで、カード作成・カート操作・決済・全消去が、反映されることを、手動で確認し、結果を `docs/multi-tab-check.md` に記録する(カード作成、カートの追加・変更、決済、同時決済、全消去、離れていたタブへの復帰)
- `multiTabWrites.test.ts`(通知が届く前の書き込みでも、カード・カート・決済(二重決済しない)で、他のタブの変更を消さない)と、`multiTab.test.tsx`(別のタブの変更が、画面に反映される)を追加する
- 不具合があれば直し、再発を防ぐテストを足す

**16. `chore/a11y-responsive`**

- 本番ビルド(`pnpm build && pnpm preview`)で、Lighthouse と axe を、主要な画面・状態で実行する。キーボードだけの操作、スクリーンリーダー、フォーカスの見た目、コントラスト(画像の上の文字を含む)、拡大(200%・400%)、動きを減らす設定を確認する
- 幅(320〜1920px、横向き)を確認する。特に、商品一覧の2列・3列・5列の切り替わりと、最大の金額・長い商品名での、はみ出しを確認する
- 実機(iPhone の Safari、Android の Chrome、iPad)で、カード作成・決済・マイページ(カードの横並び)を確認する。結果を `docs/a11y-responsive-check.md` に記録し、見つけた問題を直す

**17. `chore/assets-copy`**

- 画像(4種)の最終の調整(容量の圧縮、白いふちの確認、文字の位置と色の最終確認)、未決事項の文言の確定(`NEED_CARD_COPY`、`MYPAGE_COPY`、キャッチコピー)を行う
- `index.html`(`<title>`、`description`、`theme-color`、`color-scheme`、favicon、`apple-touch-icon`、OGPの基本タグ)、`public/` のアイコンとOGP画像を整える。使わないテンプレートの画像を削除する

**18. `chore/vercel-deploy`**

- Vercel とGitHubを接続する(Framework は Vite、Build は `pnpm build`、Output は `dist`、環境変数なし、Production Branch は `main`)。プロジェクト名(公開URLになる)を決める
- `vercel.json`(rewrite、ヘッダー、CSP を Report-Only で)を作る。`deployConfig.test.ts`(ヘッダー・CSP・OGP・`public` のファイルの有無の見張り)を作る
- `develop` の Preview で、直接アクセス・再読み込み、画像を直接開く、ヘッダー、CSPの警告、一連の流れ、実機(https)を確認し、警告がなければ、本物のCSPに切り替える
- OGPの絶対URL(`og:url` / `og:image` / `twitter:image`)を、**本番のURL**で、`index.html` に足す

**19. `chore/security-audit`**

- `pnpm audit`、Dependabot(`dependabot.yml`:npmとGitHub Actions。TypeScriptのメジャー更新は無視)、CSPの最終確認、ChatGPTで生成した画像の利用条件の確認、使っていない依存の整理を行う

**20. `feature/top-screenshots`**

- アプリが完成した状態で、使い方の3枚(カード作成・お買い物・カート)を撮り、仮画像と差し替える。**撮り方は `docs/screenshots.md` に記録する**(1280×960、DPR 2、4:3の1200×900のWebP、1枚150KB以下、架空の名前、ブラウザの外枠やVercelのツールバーを写さない)
- `content.ts` に、画像と代替テキストを設定する。仮画像の消し忘れを防ぐテスト(`content.test.ts`)を足す

**21. `docs/readme`**

- READMEに、「なぜ作ったか → どう設計したか → 何を学んだか」、技術一覧、起動方法、スクリーンショット、制限と今後の課題、要件定義書(`docs/requirements.md`)へのリンクを書く

### 12.5 リリース

- 11.4 の手順で、`develop` から `main` へPRを出し、merge commit でマージする

## 13. pnpmで追加するパッケージ

バージョンは指定せず、そのときの最新を入れる(TypeScript だけは `~6.0.0系`)。Tailwindなどは、公式ドキュメントで、導入手順が変わっていないか確認する。

```
pnpm create vite cow-mode --template react-ts(git clone テンプレートパス)
cd cow-mode
pnpm install

# `pnpm -v` の値を、package.json の packageManager に書く

# TypeScript(6.0系に固定)と、vite.config.ts のパスエイリアス用
pnpm add -D typescript@~6.0.0 @types/node

# 本体
pnpm add react-router @tanstack/react-query zod
pnpm add tailwindcss @tailwindcss/vite

# テスト
pnpm add -D vitest jsdom @testing-library/react @testing-library/dom @testing-library/jest-dom @testing-library/user-event msw

# 開発ツール
pnpm add -D prettier eslint-config-prettier
```

| パッケージ | 種別 | 用途 |
|---|---|---|
| `react-router` | 必須 | 画面遷移(v7。`react-router/dom` から `RouterProvider` を使う) |
| `@tanstack/react-query` | 必須 | 商品取得のキャッシュ、`useInfiniteQuery`、`useMutation` |
| `zod` | 必須 | 外部API・フォーム・localStorageの検証 |
| `tailwindcss` `@tailwindcss/vite` | 必須 | スタイル(Vite用プラグインを使う) |
| `typescript`(`~6.0.0`) | 必須 | typescript-eslint が、TypeScript 7に未対応のため、6.0系に固定 |
| `vitest` `jsdom` | 必須 | テストの実行環境 |
| `@testing-library/react` `@testing-library/dom` `@testing-library/jest-dom` `@testing-library/user-event` | 必須 | コンポーネントテスト(`dom` は、`react` の必須の依存) |
| `msw` | 推奨 | テストで、DummyJSONの応答を差し替える |
| `prettier` `eslint-config-prettier` | 推奨 | 整形(ESLintとの競合を防ぐ) |
| `@types/node` | 推奨 | `vite.config.ts` のパスエイリアス用 |
| `@tanstack/react-query-devtools` | 任意 | キャッシュの状態を画面で確認する(学習用) |
| `@tanstack/eslint-plugin-query` | 任意 | TanStack Queryの典型的な書き間違いを、lintで検出 |
| `eslint-plugin-jsx-a11y` | 任意 | アクセシビリティの典型的な書き間違いを、lintで検出 |
| `vitest-axe` | 任意 | 各画面を、axeでテストする(jsdomでは、コントラストは測れない) |
| `@vitest/coverage-v8` | 任意 | カバレッジの確認 |

入れないもの(標準機能で足りる)【提案】

- モーダルのライブラリ(`<dialog>`)、ID生成のライブラリ(`crypto.randomUUID()`)、通知(Toast)のライブラリ(自作)、状態管理のライブラリ(localStorage + `useSyncExternalStore`)

pnpm 10以降は、依存のインストール時スクリプトが止まることがある。`esbuild` などで警告が出たら、`pnpm approve-builds` で許可し、変更されたファイルをコミットする。

## 14. 事前準備チェックリスト

### 14.1 環境・ツール

- Node.js(LTS)を入れる。ViteのNode要件は、公式ドキュメントで確認する
- pnpmを入れる(`corepack enable` か、`npm i -g pnpm`)
- Git、GitHubアカウント、Vercelアカウント(GitHub)を用意する
- VS Codeの拡張:ESLint、Prettier、Tailwind CSS IntelliSense、Vitest

### 14.2 GitHub

- 11.6 のとおり、リポジトリ、`main`、`develop`、マージ方法、ブランチの自動削除、Rulesets を設定する
- PRのテンプレートを用意する(`chore/project-setup`)

### 14.3 Vercel

- 接続は、`chore/vercel-deploy` で行う。それまでは、アカウントを用意するだけでよい
- 環境変数は不要(外部APIはキー不要、サーバーなし)

### 14.4 画像・素材(`feature/card` と `feature/top-page` の前に、用意しておく)【提案】

画像は、あとから差し替えるのではなく、**最初から本物を使う**。次の4枚を、ChatGPTで用意する。

| ファイル | 内容 | サイズ・形式 |
|---|---|---|
| `card-front` | カードの表。**下部に、名前を重ねる余白**を空ける | 1000×630前後、不透明 |
| `card-back` | カードの裏。**番号と「利用上限 ∞」を重ねる余白**を空ける | 表と、同じ大きさ・同じ比率 |
| `cow-front` | 牛キャラの正面 | 背景透明 |
| `cow-bow` | 牛キャラのお辞儀(決済時) | 背景透明 |

- 牛の特徴(色・模様・表情・線のタッチ)を、日本語で1つの文章にまとめ、毎回それを使う。正面を先に作り、お辞儀は、正面の画像を添付して「同じキャラクターで、お辞儀をしているところ」と頼む
- 背景は「透明」と頼み、できなければ、背景を削除して透明にする。**背景色(`#00111f`)の上に置いて、輪郭に白いふちが残っていないか**確認する
- カードの角が、すでに丸い画像だと、画面側の角丸と二重になる。確認する
- 容量を減らす(目安:キャラ1枚150KB以下、カード1枚250KB以下。WebPにしてもよい)。`src/assets/images/` に、`card-front` `card-back` `cow-front` `cow-bow` の名前で置く
- ChatGPTの最新の利用規約で、生成した画像を、ポートフォリオで公開してよいか確認する
- favicon・`apple-touch-icon`・OGP画像は、`chore/assets-copy` で用意する。スクリーンショットは、アプリの完成後に撮る(`feature/top-screenshots`)

### 14.5 外部API(DummyJSON)

- `https://dummyjson.com/products?limit=5&skip=0` をブラウザで開き、項目(`id` `title` `price` `thumbnail`)と、応答の形(`products` `total` `skip` `limit`)を確認する
- 画像の配信元ドメインを、画像のURLから確認して控える(CSPの `img-src` に必要)
- 外部APIが一時的に止まる場合に備え、エラー表示と再試行ボタンを、必ず作る

### 14.6 設計メモ

- 書体は、外部フォントを使わず、システムフォントにする【提案】
- CSPの下書き:`default-src 'self'`、`img-src 'self' <DummyJSONの画像の配信元>`、`connect-src 'self' https://dummyjson.com`。インラインスタイルの扱いは、実際に動かして確認する【提案】
- 文言は、画面の部品の中に直接書かず、定数にまとめる(テストが、直接の文字に頼って壊れるのを防ぐ)【提案】

## 15. 未決事項

- 文言(カード未作成ページ・購入履歴なし・トップのキャッチコピー)は、`content.ts` などの定数に確定した(`NEED_CARD_COPY` `MYPAGE_COPY` など)【確定】
- 決済履歴の商品名は、最大3行で表示する【確定】
- マイページのカードの横並びは、狭い幅でも収まるよう、カード幅に対する割合で文字を配置する【確定】
- 開発中の Default branch は `develop`、リリースで `main` に戻した【確定】
- ライセンス:コードにLICENSEファイルは付けず、画像はAll rights reservedとした【確定】

## 16. 完成後の実装メモ

- **構成**:Vite + React 19 + TypeScript ~6.0、pnpm(12以上、`packageManager` で固定)、Node 24、Tailwind v4、React Router v7、TanStack Query v5、zod v4、Vitest + jsdom + React Testing Library + msw v2(`onUnhandledFrame: error`)
- **デプロイ**:Vercel(Framework: Vite、Build: `pnpm build`、Output: `dist`、Production Branch: `main`、Node 24.x)。`vercel.json` は、rewrite(`/((?!.*\\.).*)` → `/index.html`)と、本物のCSPなどのヘッダー。`deployConfig.test.ts` が見張る
- **CSPの注意**:Deployment Protection のPreviewでは、`<link rel="manifest" crossorigin="use-credentials">` が必要
- **Dependabot**:npmとGitHub Actions、毎週月曜 9:00(Asia/Tokyo)、`target-branch: develop`、minor・patchはまとめて1PR(TypeScriptは除く)、TypeScriptのメジャーは無視
- **脆弱性アラート**:Dependabotの通常の更新とは別に出る。対応は、更新PRの取り込み → `pnpm audit --fix=update` → 5コマンド → `develop` にPR → `main` にmerge commit
- **画像**:ChatGPTで生成。READMEに明記
- **スクリーンショット**:1280×960、DPR 2、1200×900のWebP、150KB以下、架空の名前。撮り方は `docs/screenshots.md`
- **アイコン・OGP**:`tools/make-icons.html` を、`pnpm dev` で開いて生成する(Pythonなどは使わない)
- **ディレクトリ構成の補足**:`products` の取得は `features/products/` に置く。文言は、各機能の `content.ts` にまとめる
