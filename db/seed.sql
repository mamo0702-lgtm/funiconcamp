-- =========================================================
-- 初期データ（サンプル）
-- =========================================================

INSERT INTO posts (title, body, created_at) VALUES
  ('はじめての投稿', 'この掲示板は、Webアプリの仕組みを学ぶためのサンプルです。自由に投稿・編集・削除してみてください。', now() - interval '5 days'),
  ('冬に読みたい本', '寒い日は家で本を読むのがいちばん。最近読んでよかった本があれば、コメントで教えてください。', now() - interval '4 days'),
  ('函館のおすすめカフェ', '坂の途中にある古い洋館のカフェが好きです。窓から港が見えます。', now() - interval '3 days'),
  ('作業用BGMの話', '集中したいときは歌のない曲を流しています。みなさんは何を聴いていますか？', now() - interval '2 days'),
  ('研究室の大掃除', '年末なので研究室を片付けました。使っていないケーブルが段ボール1箱分出てきました。', now() - interval '1 day');

INSERT INTO comments (post_id, body, created_at) VALUES
  (1, 'よろしくお願いします！', now() - interval '5 days' + interval '1 hour'),
  (2, '長編小説を一気読みするのがおすすめです。', now() - interval '4 days' + interval '2 hours'),
  (2, 'エッセイも気軽に読めていいですよ。', now() - interval '4 days' + interval '5 hours'),
  (3, 'そのカフェ、行ってみたいです。', now() - interval '3 days' + interval '3 hours'),
  (4, 'ゲームのサウンドトラックをよく聴きます。', now() - interval '2 days' + interval '1 hour'),
  (4, '環境音（雨の音など）も集中できます。', now() - interval '2 days' + interval '4 hours'),
  (4, '自分は無音派です。', now() - interval '2 days' + interval '6 hours'),
  (5, 'うちの研究室もやらないと…', now() - interval '1 day' + interval '2 hours');
