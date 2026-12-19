// =========================================================
// 層ごとのログ
// リクエストが Route → Controller → Model → View と進む様子を
// ターミナルに色つきで表示します。
// 表示を止めたいときは LOG_LAYERS=false で起動してください。
// =========================================================
const enabled = process.env.LOG_LAYERS !== 'false';

const color = {
  route: '\x1b[36m', // シアン
  controller: '\x1b[33m', // 黄
  model: '\x1b[35m', // マゼンタ
  view: '\x1b[32m', // 緑
  api: '\x1b[34m', // 青
  reset: '\x1b[0m',
};

function print(tag, c, message) {
  if (!enabled) return;
  console.log(`${c}${tag.padEnd(12)}${color.reset} ${message}`);
}

// SQLを1行に縮めて表示する
function oneLine(sql) {
  return sql.replace(/\s+/g, ' ').trim();
}

module.exports = {
  logRoute(req) {
    if (enabled) console.log(''); // リクエストごとに1行空ける
    print('[Route]', color.route, `${req.method} ${req.originalUrl}`);
  },
  logController(name) {
    print('[Controller]', color.controller, name);
  },
  logModel(sql, params) {
    const p = params && params.length ? `  ${JSON.stringify(params)}` : '';
    print('[Model]', color.model, `${oneLine(sql)}${p}`);
  },
  logView(name) {
    print('[View]', color.view, `${name}.ejs`);
  },
  logJson(status) {
    print('[JSON]', color.api, `${status} を返す`);
  },
};
