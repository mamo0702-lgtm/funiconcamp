const cards = document.querySelectorAll('.post-card[data-post-id]');

function renderComment(comment) {
  const item = document.createElement('li');
  item.className = 'inline-comment';

  const body = document.createElement('p');
  body.textContent = comment.body;

  const meta = document.createElement('div');
  meta.className = 'meta';
  meta.textContent = new Date(comment.created_at).toLocaleString('ja-JP', { timeZone: 'Asia/Tokyo' });

  item.append(body, meta);
  return item;
}

async function loadComments(card, list) {
  list.innerHTML = '<li class="empty">読み込み中…</li>';

  try {
    const postId = card.dataset.postId;
    const response = await fetch(`/api/posts/${postId}/comments`);
    const comments = await response.json();
    if (!response.ok) throw new Error(comments.error || 'コメントを取得できませんでした');

    list.innerHTML = '';
    if (comments.length === 0) {
      list.innerHTML = '<li class="empty">まだコメントはありません</li>';
      return;
    }
    comments.forEach((comment) => list.appendChild(renderComment(comment)));
  } catch (error) {
    list.innerHTML = '';
    const item = document.createElement('li');
    item.className = 'error';
    item.textContent = error.message;
    list.appendChild(item);
  }
}

cards.forEach((card) => {
  const toggle = card.querySelector('.comment-toggle');
  const comments = card.querySelector('.inline-comments');
  const list = card.querySelector('.inline-comment-list');
  let loaded = false;

  toggle.addEventListener('click', async () => {
    const willShow = comments.hidden;
    const count = card.dataset.commentCount;
    comments.hidden = !willShow;
    toggle.setAttribute('aria-expanded', String(willShow));
    toggle.textContent = willShow
      ? `コメントを隠す（${count}件）`
      : `コメントを表示（${count}件）`;

    if (willShow && !loaded) {
      loaded = true;
      await loadComments(card, list);
    }
  });
});
