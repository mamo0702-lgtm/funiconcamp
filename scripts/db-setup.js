// =========================================================
// DBの初期化スクリプト
//   npm run db:setup
// テーブルを作り直して、サンプルデータを入れます。
// 何度実行しても同じ状態に戻ります（作ったデータは消えるので注意）。
// =========================================================
const fs = require('fs');
const path = require('path');
const { Client } = require('pg');

const connectionString =
  process.env.DATABASE_URL || 'postgres://app:app@localhost:5432/board';

const sleep = (ms) => new Promise((resolve) => setTimeout(resolve, ms));

// Codespaces起動直後はDBの準備ができていないことがあるので、つながるまで待つ
async function connectWithRetry(maxTries = 30) {
  for (let i = 1; i <= maxTries; i++) {
    const client = new Client({ connectionString });
    try {
      await client.connect();
      return client;
    } catch (err) {
      await client.end().catch(() => {});
      if (i === maxTries) throw err;
      console.log(`DBの起動を待っています... (${i}/${maxTries})`);
      await sleep(2000);
    }
  }
}

async function main() {
  const client = await connectWithRetry();
  try {
    const schema = fs.readFileSync(path.join(__dirname, '../db/schema.sql'), 'utf8');
    const seed = fs.readFileSync(path.join(__dirname, '../db/seed.sql'), 'utf8');
    await client.query(schema);
    await client.query(seed);
    console.log('✅ DBの準備ができました（テーブル作成＋サンプルデータ投入）');
  } finally {
    await client.end();
  }
}

main().catch((err) => {
  console.error('❌ DBの準備に失敗しました:', err.message);
  process.exit(1);
});
