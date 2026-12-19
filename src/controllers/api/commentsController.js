// =========================================================
// Controller: コメントAPI（JSONを返す）
// 画面（HTML）ではなく、データ（JSON）だけを返します。
// 画面への反映は、ブラウザ側の public/js/comments.js が担当します。
// =========================================================
const Post = require('../../models/post');
const Comment = require('../../models/comment');
const { logController, logJson } = require('../../logger');

// GET /api/posts/:id/comments  コメント一覧
async function list(req, res) {
  logController('api/commentsController.list');
  const post = await Post.findById(req.params.id);
  if (!post) {
    logJson(404);
    return res.status(404).json({ error: '投稿が見つかりません' });
  }
  const comments = await Comment.findByPostId(post.id);
  logJson(200);
  res.json(comments);
}

// POST /api/posts/:id/comments  コメント投稿
async function create(req, res) {
  logController('api/commentsController.create');
  const post = await Post.findById(req.params.id);
  if (!post) {
    logJson(404);
    return res.status(404).json({ error: '投稿が見つかりません' });
  }
  const body = (req.body.body || '').trim();
  if (!body) {
    logJson(400);
    return res.status(400).json({ error: 'コメントを入力してください' });
  }
  const comment = await Comment.create({ postId: post.id, body });
  logJson(201);
  res.status(201).json(comment);
}

module.exports = { list, create };
