// =========================================================
// アプリの入口
//   npm run dev  で起動（ファイルを保存すると自動で再起動します）
// =========================================================
const path = require('path');
const express = require('express');
const routes = require('./routes');
const { logRoute } = require('./logger');

const app = express();
const PORT = process.env.PORT || 3000;

// View（画面テンプレート）の設定：views/ フォルダの .ejs ファイルを使う
app.set('view engine', 'ejs');
app.set('views', path.join(__dirname, '../views'));

// public/ フォルダのファイル（CSS・ブラウザ用JS）をそのまま配信する
app.use(express.static(path.join(__dirname, '../public')));

// リクエストの中身を読めるようにする
app.use(express.urlencoded({ extended: false })); // フォーム送信
app.use(express.json()); // fetch で送られてくる JSON

// すべてのリクエストで [Route] ログを出す（/css や /js などのファイル配信は除く）
app.use((req, res, next) => {
  if (!req.path.startsWith('/css') && !req.path.startsWith('/js') && req.path !== '/favicon.ico') {
    logRoute(req);
  }
  next();
});

app.use(routes);

// どのルートにも当てはまらなかったとき
app.use((req, res) => {
  res.status(404).render('posts/not-found');
});

// エラーが起きたとき
app.use((err, req, res, next) => {
  console.error(err);
  if (req.path.startsWith('/api/')) {
    return res.status(500).json({ error: 'サーバーでエラーが起きました' });
  }
  res.status(500).send('サーバーでエラーが起きました。ターミナルのログを確認してください。');
});

app.listen(PORT, () => {
  console.log(`🚀 http://localhost:${PORT} で起動しました（止めるときは Ctrl + C）`);
});
