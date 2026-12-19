# アーキテクチャ — リクエストの旅

このアプリでは、画面の変わり方が2種類あります。両方を追いかけると、Webアプリの全体像がつかめます。

## 旅①：投稿の詳細を開く（HTMLが丸ごと返ってくる）

一覧でタイトルをクリック → `GET /posts/3`

```mermaid
sequenceDiagram
    participant B as ブラウザ
    participant R as Route<br/>routes/index.js
    participant C as Controller<br/>postsController.js
    participant M as Model<br/>models/post.js
    participant D as PostgreSQL
    participant V as View<br/>views/posts/show.ejs

    B->>R: GET /posts/3
    R->>C: show() を呼ぶ
    C->>M: findById(3)
    M->>D: SELECT ... FROM posts WHERE id = 3
    D-->>M: 1行のデータ
    M-->>C: post オブジェクト
    C->>V: post を渡して render
    V-->>B: 完成したHTML（ページ全体）
```

| 層 | ファイル | 見どころ |
|---|---|---|
| Route | `src/routes/index.js` | `router.get('/posts/:id', ...)` の1行で「どこへ回すか」が決まる |
| Controller | `src/controllers/postsController.js` の `show` | 自分ではSQLもHTMLも書かず、Model と View を呼ぶだけ |
| Model | `src/models/post.js` の `findById` | SQLはここにしかない |
| View | `views/posts/show.ejs` | 受け取った `post` をHTMLに埋め込むだけ |

## 旅②：コメントを投稿する（JSONだけやり取りして、画面の一部を書き換える）

詳細ページでコメントを書いて「コメントする」 → `POST /api/posts/3/comments`

```mermaid
sequenceDiagram
    participant J as ブラウザのJS<br/>public/js/comments.js
    participant R as Route
    participant C as Controller<br/>api/commentsController.js
    participant M as Model<br/>models/comment.js
    participant D as PostgreSQL

    J->>R: fetch POST /api/posts/3/comments<br/>{"body":"..."}
    R->>C: create() を呼ぶ
    C->>M: create({ postId: 3, body })
    M->>D: INSERT INTO comments ...
    D-->>M: 追加された行
    M-->>C: comment オブジェクト
    C-->>J: JSON（201）
    J->>J: 画面のコメント欄に1件足す（ページ遷移なし）
```

## 2つの旅の違い

| | 旅①（フォーム送信・リンク） | 旅②（fetch） |
|---|---|---|
| 誰が通信するか | ブラウザそのもの | ブラウザの中で動くJS |
| 返ってくるもの | HTML（ページ全体） | JSON（データだけ） |
| 画面の変わり方 | ページが切り替わる | 一部だけ書き換わる |
| HTMLを作る場所 | サーバー（View） | ブラウザ（JS） |

## フロントエンドとバックエンドの境界

- `src/` と `views/` … **サーバー（app コンテナ）で動く**。ブラウザには結果のHTML/JSONしか届かない
- `public/js/` … ファイルがそのままブラウザに送られ、**ブラウザで動く**

どちらも JavaScript ですが、動く場所がまったく違います。
「このコードはどこで動くのか？」を意識すると、AIが書いたコードも読みやすくなります。

## 「どこを変えれば何が変わるか」早見表

| やりたいこと | 触る層 |
|---|---|
| 見た目・文言を変える | View（`views/`）、CSS（`public/css/`） |
| 新しいページを作る | Route → Controller → View |
| 項目を1つ増やす（例：カテゴリ） | DB（`schema.sql`）→ Model → Controller → View（＋`npm run db:setup`） |
| 並び順や絞り込みを変える | Model（SQL）、必要なら Controller |
| ページ遷移なしで何かを更新したい | ブラウザのJS（`public/js/`）＋ API の Route / Controller |
