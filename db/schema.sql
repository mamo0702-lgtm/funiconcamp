-- =========================================================
-- テーブル定義
-- 投稿(posts) 1件に、コメント(comments) が複数ぶら下がる「1対多」の関係
-- =========================================================

-- 何度実行しても同じ状態に戻るよう、先に消してから作り直す
DROP TABLE IF EXISTS comments;
DROP TABLE IF EXISTS posts;

CREATE TABLE posts (
  id         SERIAL PRIMARY KEY,               -- 自動で 1, 2, 3... と振られる番号
  title      VARCHAR(100) NOT NULL,            -- タイトル（100文字まで）
  body       TEXT NOT NULL,                    -- 本文
  created_at TIMESTAMPTZ NOT NULL DEFAULT now() -- 作成日時（自動で入る）
);

CREATE TABLE comments (
  id         SERIAL PRIMARY KEY,
  -- どの投稿へのコメントか。posts.id を指す（外部キー）
  -- 投稿が削除されたら、その投稿のコメントも一緒に消える（ON DELETE CASCADE）
  post_id    INTEGER NOT NULL REFERENCES posts(id) ON DELETE CASCADE,
  body       TEXT NOT NULL,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);
