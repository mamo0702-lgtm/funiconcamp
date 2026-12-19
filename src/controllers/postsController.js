// =========================================================
// Controller: 投稿の画面（HTMLを返す）
// 1. リクエストから必要な値を取り出す
// 2. Model を呼んでデータを取ってくる／保存する
// 3. View に渡して HTML を作る（またはリダイレクトする）
// =========================================================
const Post = require('../models/post');
const Comment = require('../models/comment');
const { logController, logView } = require('../logger');

// View を表示する共通処理（ログを出してから render する）
function render(res, view, data) {
  logView(view);
  res.render(view, data);
}

// 入力値の整形とチェック（最小限）
function readForm(req) {
  const title = (req.body.title || '').trim();
  const body = (req.body.body || '').trim();
  const errors = [];
  if (!title) errors.push('タイトルを入力してください');
  if (!body) errors.push('本文を入力してください');
  return { post: { title, body }, errors };
}

// GET /posts  一覧
async function index(req, res) {
  logController('postsController.index');
  const posts = await Post.findAll();
  // 各投稿のコメント件数を取ってくる
  for (const post of posts) {
    post.commentCount = await Comment.countByPostId(post.id);
  }
  render(res, 'posts/index', { posts });
}

// GET /posts/new  新規作成フォーム
async function newForm(req, res) {
  logController('postsController.newForm');
  render(res, 'posts/form', { post: { title: '', body: '' }, errors: [], isEdit: false });
}

// POST /posts  新規作成
async function create(req, res) {
  logController('postsController.create');
  const { post, errors } = readForm(req);
  if (errors.length) {
    return render(res.status(400), 'posts/form', { post, errors, isEdit: false });
  }
  const created = await Post.create(post);
  res.redirect(`/posts/${created.id}`);
}

// GET /posts/:id  詳細
// ※ コメント一覧はここでは取得しない。ブラウザ側のJS（public/js/comments.js）が
//    あとから API（/api/posts/:id/comments）を呼んで表示する。
async function show(req, res) {
  logController('postsController.show');
  const post = await Post.findById(req.params.id);
  if (!post) return notFound(res);
  render(res, 'posts/show', { post });
}

// GET /posts/:id/edit  編集フォーム
async function editForm(req, res) {
  logController('postsController.editForm');
  const post = await Post.findById(req.params.id);
  if (!post) return notFound(res);
  render(res, 'posts/form', { post, errors: [], isEdit: true });
}

// POST /posts/:id/update  更新
async function update(req, res) {
  logController('postsController.update');
  const existing = await Post.findById(req.params.id);
  if (!existing) return notFound(res);
  const { post, errors } = readForm(req);
  if (errors.length) {
    post.id = existing.id;
    return render(res.status(400), 'posts/form', { post, errors, isEdit: true });
  }
  await Post.update(existing.id, post);
  res.redirect(`/posts/${existing.id}`);
}

// POST /posts/:id/delete  削除
async function destroy(req, res) {
  logController('postsController.destroy');
  await Post.remove(req.params.id);
  res.redirect('/posts');
}

function notFound(res) {
  res.status(404);
  render(res, 'posts/not-found', {});
}

module.exports = { index, newForm, create, show, editForm, update, destroy };
