// =========================================================
// ブラウザで動くJS（フロントエンド）
// この中身はサーバーではなく、あなたのブラウザの中で実行されます。
//
// 1. ページを開いたら API からコメント一覧（JSON）を取ってきて表示する
// 2. コメントを投稿したら API に JSON を送り、返ってきたコメントを画面に足す
// ページ全体は再読み込みせず、コメント欄だけを書き換えます。
// =========================================================
const section = document.getElementById('comments');
const postId = section.dataset.postId;
const list = document.getElementById('comment-list');
const form = document.getElementById('comment-form');
const errorBox = document.getElementById('comment-error');

// コメント1件分の <li> を作る
function renderComment(comment) {
  const li = document.createElement('li');
  li.className = 'comment';

  const body = document.createElement('p');
  body.textContent = comment.body; // textContent を使うと、HTMLとして解釈されない（安全）

  const meta = document.createElement('div');
  meta.className = 'meta';
  meta.textContent = new Date(comment.created_at).toLocaleString('ja-JP', { timeZone: 'Asia/Tokyo' });

  li.append(body, meta);
  return li;
}

// 1. コメント一覧を取ってくる（GET）
async function loadComments() {
  const res = await fetch(`/api/posts/${postId}/comments`);
  const comments = await res.json();

  list.innerHTML = '';
  if (comments.length === 0) {
    list.innerHTML = '<li class="empty">まだコメントはありません</li>';
    return;
  }
  comments.forEach((c) => list.appendChild(renderComment(c)));
}

// 2. コメントを投稿する（POST）
form.addEventListener('submit', async (event) => {
  event.preventDefault(); // 普通のフォーム送信（ページ遷移）を止める
  errorBox.hidden = true;

  const body = form.elements.body.value; // <textarea name="body"> の中身
  const res = await fetch(`/api/posts/${postId}/comments`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ body }),
  });
  const data = await res.json();

  if (!res.ok) {
    errorBox.textContent = data.error;
    errorBox.hidden = false;
    return;
  }

  // 「まだコメントはありません」が出ていれば消してから追加する
  const empty = list.querySelector('.empty');
  if (empty) empty.remove();
  list.appendChild(renderComment(data));
  form.reset();
});

loadComments();
