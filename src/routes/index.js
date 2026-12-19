// =========================================================
// Route: URL と Controller の対応表
// 「このURLにこのメソッドで来たら、この関数を呼ぶ」を並べただけのファイルです。
// =========================================================
const express = require('express');
const posts = require('../controllers/postsController');
const comments = require('../controllers/api/commentsController');

const router = express.Router();

// async関数のエラーをExpressに伝えるための小さなラッパー
const wrap = (fn) => (req, res, next) => Promise.resolve(fn(req, res, next)).catch(next);

// URLの :id が数字でなければ「見つかりません」にする（例: /posts/abc）
router.param('id', (req, res, next, id) => {
  if (/^\d+$/.test(id)) return next();
  res.status(404);
  if (req.originalUrl.startsWith('/api/')) return res.json({ error: '見つかりません' });
  res.render('posts/not-found');
});

// ---- 画面（HTMLを返す） ----
router.get('/', (req, res) => res.redirect('/posts'));
router.get('/posts', wrap(posts.index));
router.get('/posts/new', wrap(posts.newForm));
router.post('/posts', wrap(posts.create));
router.get('/posts/:id', wrap(posts.show));
router.get('/posts/:id/edit', wrap(posts.editForm));
router.post('/posts/:id/update', wrap(posts.update));
router.post('/posts/:id/delete', wrap(posts.destroy));

// ---- API（JSONを返す） ----
router.get('/api/posts/:id/comments', wrap(comments.list));
router.post('/api/posts/:id/comments', wrap(comments.create));

module.exports = router;
