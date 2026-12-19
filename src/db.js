// =========================================================
// DB（PostgreSQL）への接続
// アプリ全体でこの1つの接続プールを使い回します。
// =========================================================
const { Pool } = require('pg');
const { logModel } = require('./logger');

const pool = new Pool({
  connectionString:
    process.env.DATABASE_URL || 'postgres://app:app@localhost:5432/board',
});

// SQLを実行する関数。Modelからはこれを呼びます。
// ついでにターミナルへ [Model] ログを出します。
async function query(sql, params = []) {
  logModel(sql, params);
  return pool.query(sql, params);
}

module.exports = { query, pool };
