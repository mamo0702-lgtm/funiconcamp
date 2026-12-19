// =========================================================
// 動作確認テスト
//   npm test
// アプリを起動して、全ページとAPIが期待どおりに動くかを確認します。
// 事前に DB が起動していて、npm run db:setup が済んでいる必要があります。
// （テストの途中で投稿を1件作って消します）
// =========================================================
const { spawn } = require('child_process');
const path = require('path');
const assert = require('assert');

const PORT = process.env.TEST_PORT || 3999;
const BASE = `http://localhost:${PORT}`;

const sleep = (ms) => new Promise((r) => setTimeout(r, ms));

async function waitForServer() {
  for (let i = 0; i < 50; i++) {
    try {
      await fetch(BASE + '/posts');
      return;
    } catch {
      await sleep(200);
    }
  }
  throw new Error('アプリが起動しませんでした');
}

const results = [];
async function check(name, fn) {
  try {
    await fn();
    results.push(['✅', name]);
  } catch (err) {
    results.push(['❌', `${name} — ${err.message}`]);
  }
}

async function main() {
  const app = spawn(process.execPath, [path.join(__dirname, '../src/app.js')], {
    env: { ...process.env, PORT: String(PORT), LOG_LAYERS: 'false' },
    stdio: ['ignore', 'ignore', 'inherit'],
  });

  try {
    await waitForServer();
    let createdId;

    await check('/ は /posts にリダイレクトする', async () => {
      const res = await fetch(BASE + '/', { redirect: 'manual' });
      assert.strictEqual(res.status, 302);
      assert.ok(res.headers.get('location').endsWith('/posts'));
    });

    await check('一覧ページにサンプル投稿が表示される', async () => {
      const res = await fetch(BASE + '/posts');
      assert.strictEqual(res.status, 200);
      const html = await res.text();
      assert.ok((html.match(/class="post-card"/g) || []).length >= 1, '投稿カードがない');
    });

    await check('新規作成フォームが表示される', async () => {
      const res = await fetch(BASE + '/posts/new');
      assert.strictEqual(res.status, 200);
    });

    await check('投稿を作成できる', async () => {
      const res = await fetch(BASE + '/posts', {
        method: 'POST',
        body: new URLSearchParams({ title: 'テスト投稿', body: 'テスト本文' }),
        redirect: 'manual',
      });
      assert.strictEqual(res.status, 302);
      createdId = res.headers.get('location').split('/').pop();
      assert.ok(/^\d+$/.test(createdId), '作成後のリダイレクト先が不正');
    });

    await check('空のタイトルでは作成できない（400）', async () => {
      const res = await fetch(BASE + '/posts', {
        method: 'POST',
        body: new URLSearchParams({ title: '', body: '' }),
      });
      assert.strictEqual(res.status, 400);
    });

    await check('詳細ページが表示される', async () => {
      const res = await fetch(`${BASE}/posts/${createdId}`);
      assert.strictEqual(res.status, 200);
      assert.ok((await res.text()).includes('テスト投稿'));
    });

    await check('投稿を更新できる', async () => {
      const res = await fetch(`${BASE}/posts/${createdId}/update`, {
        method: 'POST',
        body: new URLSearchParams({ title: '更新後', body: '更新後の本文' }),
        redirect: 'manual',
      });
      assert.strictEqual(res.status, 302);
      const page = await (await fetch(`${BASE}/posts/${createdId}`)).text();
      assert.ok(page.includes('更新後'));
    });

    await check('API：コメントを投稿できる（201）', async () => {
      const res = await fetch(`${BASE}/api/posts/${createdId}/comments`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ body: 'テストコメント' }),
      });
      assert.strictEqual(res.status, 201);
      const comment = await res.json();
      assert.strictEqual(comment.body, 'テストコメント');
    });

    await check('API：空のコメントは拒否される（400）', async () => {
      const res = await fetch(`${BASE}/api/posts/${createdId}/comments`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ body: '  ' }),
      });
      assert.strictEqual(res.status, 400);
    });

    await check('API：コメント一覧をJSONで取得できる', async () => {
      const res = await fetch(`${BASE}/api/posts/${createdId}/comments`);
      assert.strictEqual(res.status, 200);
      const list = await res.json();
      assert.ok(Array.isArray(list) && list.length === 1);
    });

    await check('投稿を削除できる', async () => {
      const res = await fetch(`${BASE}/posts/${createdId}/delete`, { method: 'POST', redirect: 'manual' });
      assert.strictEqual(res.status, 302);
      const after = await fetch(`${BASE}/posts/${createdId}`);
      assert.strictEqual(after.status, 404);
    });

    await check('存在しないページ・不正なIDは404', async () => {
      assert.strictEqual((await fetch(BASE + '/posts/999999')).status, 404);
      assert.strictEqual((await fetch(BASE + '/posts/abc')).status, 404);
      assert.strictEqual((await fetch(BASE + '/api/posts/abc/comments')).status, 404);
    });

    await check('ブラウザ用のJSとCSSが配信される', async () => {
      assert.strictEqual((await fetch(BASE + '/js/comments.js')).status, 200);
      assert.strictEqual((await fetch(BASE + '/css/style.css')).status, 200);
    });
  } finally {
    app.kill();
  }

  results.forEach(([mark, name]) => console.log(`${mark} ${name}`));
  const failed = results.filter(([m]) => m === '❌').length;
  console.log(failed ? `\n${failed} 件失敗しました` : `\nすべて成功（${results.length} 件）`);
  process.exit(failed ? 1 : 0);
}

main().catch((err) => {
  console.error('❌ テストを実行できませんでした:', err.message);
  process.exit(1);
});
