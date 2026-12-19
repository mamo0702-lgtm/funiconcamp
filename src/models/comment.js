// =========================================================
// Model: コメント（comments テーブル）
// =========================================================
const db = require('../db');

// ある投稿についたコメントを古い順に取得
async function findByPostId(postId) {
  const result = await db.query(
    'SELECT id, post_id, body, created_at FROM comments WHERE post_id = $1 ORDER BY created_at ASC',
    [postId]
  );
  return result.rows;
}

// ある投稿のコメント件数
async function countByPostId(postId) {
  const result = await db.query(
    'SELECT COUNT(*)::int AS count FROM comments WHERE post_id = $1',
    [postId]
  );
  return result.rows[0].count;
}

// 新規作成して、作ったコメントを返す
async function create({ postId, body }) {
  const result = await db.query(
    'INSERT INTO comments (post_id, body) VALUES ($1, $2) RETURNING id, post_id, body, created_at',
    [postId, body]
  );
  return result.rows[0];
}

module.exports = { findByPostId, countByPostId, create };
