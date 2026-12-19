# このリポジトリでの基本ルール

- 回答とコード内のコメントは日本語で書く
- このアプリは学習用の MVC 構成（Express + EJS + PostgreSQL）。構成を崩さずに変更する
  - Route：`src/routes/` … URLとControllerの対応だけ
  - Controller：`src/controllers/` … Modelを呼び、Viewに渡す。SQLやHTMLは書かない
  - Model：`src/models/` … SQLはここだけに書く
  - View：`views/` … EJSテンプレート
  - ブラウザで動くJS：`public/js/`
- DBの項目を変えたら `db/schema.sql` と `db/seed.sql` も直し、`npm run db:setup` の実行が必要だと伝える
- 変更したファイルごとに、どの層の変更かを説明する
