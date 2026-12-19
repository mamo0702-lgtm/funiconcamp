// =========================================================
// Model: 投稿（posts テーブル）
// DBとのやり取り（SQL）だけを担当します。
// 画面のことやHTTPのことは知りません。
// =========================================================
const db = require('../db');

// 投稿を新しい順に全件取得
async function findAll() {
  const result = await db.query(
    'SELECT id, title, body, created_at FROM posts ORDER BY created_at DESC'
  );
  return result.rows;
}

// IDで1件取得（見つからなければ undefined）
async function findById(id) {
  const result = await db.query(
    'SELECT id, title, body, created_at FROM posts WHERE id = $1',
    [id]
  );
  return result.rows[0];
}

// 新規作成して、作った投稿を返す
async function create({ title, body }) {
  const result = await db.query(
    'INSERT INTO posts (title, body) VALUES ($1, $2) RETURNING id, title, body, created_at',
    [title, body]
  );
  return result.rows[0];
}

// 更新
async function update(id, { title, body }) {
  await db.query('UPDATE posts SET title = $1, body = $2 WHERE id = $3', [
    title,
    body,
    id,
  ]);
}

// 削除（コメントもDB側の設定で一緒に消える）
async function remove(id) {
  await db.query('DELETE FROM posts WHERE id = $1', [id]);
}

module.exports = { findAll, findById, create, update, remove };
