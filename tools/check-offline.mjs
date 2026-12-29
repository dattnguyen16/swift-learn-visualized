// Thử phần cài thành app và học lúc mất mạng: public/sw.js, files.json, app.webmanifest. Cần có Playwright.
//   node tools/check-offline.mjs                      mở bằng Chromium, có thêm phần xem trình duyệt có cho cài không
//   node tools/check-offline.mjs --browser webkit     bộ máy của Safari, cũng nhận firefox
// Máy chủ thử làm giống Cloudflare: có etag, đổi /x/index.html thành /x/. Nó còn biết giả làm mạng đứt, mạng treo, máy chủ lỗi, và bản web mới vừa được đưa lên.
import fs from 'node:fs';
import http from 'node:http';
import path from 'node:path';
import { createHash } from 'node:crypto';
import { createRequire } from 'node:module';
import { SITE, loadCourse, order } from './load.mjs';

const args = process.argv.slice(2), engine = args.includes('--browser') ? args[args.indexOf('--browser') + 1] : 'chromium', IDS = order();
const TYPE = { '.html': 'text/html', '.js': 'text/javascript', '.css': 'text/css', '.webp': 'image/webp', '.svg': 'image/svg+xml', '.png': 'image/png', '.woff2': 'font/woff2', '.json': 'application/json', '.webmanifest': 'application/manifest+json' };
let mode = '', edit = {}, asked = [], hung = [];   // '' là chạy tốt; edit là { tệp: hàm sửa nội dung }, giả làm bản web mới
const body = f => { const d = fs.readFileSync(`${SITE}/${f}`); return edit[f] ? Buffer.from(edit[f](d.toString())) : d; };
const server = http.createServer((q, r) => {
  const url = decodeURIComponent(new URL(q.url, 'http://x').pathname); let f = url.slice(1); asked.push(f);
  if (mode === 'đứt' || mode?.lose?.test(f)) return q.socket.destroy();
  if (mode === 'treo') return hung.push(q.socket);
  if (mode === 'lỗi') { r.writeHead(503, { 'content-type': 'text/plain' }); return r.end('503'); }
  if (/(^|\/)index\.html$/.test(f)) { r.writeHead(307, { location: url.replace(/index\.html$/, '') }); return r.end(); }
  if (f === 'offline.html') { r.writeHead(307, { location: '/offline' }); return r.end(); }
  if (f === 'offline') f += '.html'; if (!f || f.endsWith('/')) f += 'index.html';
  let d, code = 200; try { d = body(f); } catch { d = body(f = '404.html'); code = 404; }
  const etag = `"${createHash('sha256').update(d).digest('hex').slice(0, 20)}"`, same = q.headers['if-none-match'] === etag;
  r.writeHead(same ? 304 : code, { etag, 'cache-control': /\.woff2$/.test(f) ? 'public, max-age=31536000, immutable' : 'public, max-age=0, must-revalidate', 'content-type': TYPE[path.extname(f)] || 'text/plain' }); r.end(same ? undefined : d);
});
await new Promise(r => server.listen(0, r));
const base = `http://localhost:${server.address().port}/`, browser = await createRequire(import.meta.url)('playwright')[engine].launch(), bad = []; let count = 0;
const is = (what, ok) => { count++; if (!ok) bad.push(what); };
const course = id => `${base}courses/${id}/`, first = id => `#${loadCourse(id).chapters[0].id}-1`;
const steps = id => loadCourse(id).chapters.flatMap(c => c.steps.map((_, k) => `${c.id}-${k + 1}`));

// app: giả làm app đã cài, vì trình duyệt thử không cài được thật
const start = async app => { const c = await browser.newContext({ viewport: { width: 1280, height: 800 } }); if (app) await c.addInitScript(() => Object.defineProperty(navigator, 'standalone', { value: true })); return c; };
const tab = async c => { const p = await c.newPage(); p.setDefaultTimeout(15000); p.lost = []; p.on('pageerror', e => bad.push(`lỗi JS: ${e.message}`));
  // trình duyệt tự bỏ một yêu cầu vì không cần nữa thì không phải là hỏng
  p.on('requestfailed', r => { const why = r.failure()?.errorText || ''; if (!/abort|cancel/i.test(why)) p.lost.push(`${r.url().replace(base, '')} (${why})`); }); return p; };
const saved = p => p.evaluate(async () => { const r = await caches.match('/da-luu'); return r ? r.json() : { ids: [], files: {} }; });
const until = async (p, ok, ms = 30000) => { for (let t = 0; t < ms; t += 150) { if (ok(await saved(p))) return true; await p.waitForTimeout(150); } return false; };
const shows = (p, css) => p.waitForSelector(css).then(() => true, () => false);
const text = (p, css) => p.locator(css).first().innerText();
// một phần đứng giữa chừng thì ghi lại rồi chạy tiếp phần sau
const run = (name, f) => f().catch(e => bad.push(`phần ${name} đứng lại lúc mạng "${mode?.lose ? 'yếu' : mode || 'tốt'}", sau ${count} lượt: ${e.message.split('\n')[0]}`)).finally(() => { mode = ''; edit = {}; });

// 1. Tab trình duyệt: mở khoá nào thì lưu khoá đó
await run('tab', async () => {
  const c = await start(), p = await tab(c), [a, b, other] = ['swiftui', 'networking', 'swift'];
  await p.goto(base); is('mở trang chủ thì phần chung được lưu', await until(p, s => s.files['lib/core.js'])); is('chưa mở khoá nào thì chưa lưu khoá nào', (await saved(p)).ids.length === 0);
  for (const id of [a, b]) { await p.goto(course(id)); is(`mở khoá ${id} thì khoá đó được lưu`, await until(p, s => s.ids.includes(id))); }
  await p.locator('.pager .next').click(); const learnt = await p.evaluate(() => JSON.stringify(localStorage));

  // mất mạng: mở lại từ đầu, đi hết các bước, ảnh và phông đều phải có
  mode = 'đứt';
  for (const id of [a, b]) {
    p.lost = []; await p.goto(course(id)); is(`mất mạng vẫn mở được ${id}`, await shows(p, '.pager'));
    const none = await p.evaluate(async list => {
      const none = []; for (const h of list) { location.hash = h; await new Promise(r => setTimeout(r, 25)); if (!document.querySelector('.scene svg')) none.push(h);
        for (const i of document.querySelectorAll('main image')) { const im = new Image(); im.src = i.href.baseVal; await im.decode().catch(() => none.push(`${h} ${i.href.baseVal}`)); } }
      return none;
    }, steps(id));
    is(`mất mạng thì ${id} thiếu ${none.slice(0, 3).join(', ')}`, !none.length); is(`mất mạng thì ${id} không tải được ${p.lost.slice(0, 3).join(', ')}`, !p.lost.length);
    is(`mất mạng thì ${id} không có phông`, await p.evaluate(() => Promise.all(['400', '700', 'italic 400'].map(w => document.fonts.load(`${w} 14px "JetBrains Mono"`, 'Học đi'))).then(l => l.every(x => x.length > 1))));
  }
  p.lost = []; await p.goto(base); is('mất mạng thì trang chủ vẫn đủ khoá', await shows(p, '.get') && await p.locator('.shelf .course').count() === IDS.length); is(`mất mạng thì trang chủ không tải được ${p.lost}`, !p.lost.length);
  await p.goto(`${base}courses/${b}/index.html`); is('địa chỉ có index.html cũng mở được', await shows(p, '.pager'));
  // tiến độ là của người học, phần lưu bài không được đụng tới
  is('tiến độ còn nguyên', await p.evaluate(() => JSON.stringify(localStorage)).then(x => x.includes('da-hoc') && learnt.includes('da-hoc')));
  // khoá chưa mở lần nào thì nói rõ, và có đường về
  await p.goto(course(other)); is('khoá chưa lưu thì nói là đang mất mạng', await shows(p, 'h1') && await text(p, 'h1') === 'Máy đang mất mạng');
  mode = ''; await p.click('text=Thử lại'); is('có mạng lại thì Thử lại mở được khoá', await shows(p, '.pager')); await until(p, s => s.ids.includes(other));

  // bản web mới: có mạng thì thấy ngay, và bản trong máy cũng được thay
  const part = `courses/${b}/part1.js`, name = loadCourse(b).chapters[0].name, hash = d => createHash('sha256').update(d).digest('hex').slice(0, 8);
  edit = { [part]: s => s.replace(name, 'Tên chương vừa đổi') }; edit['files.json'] = s => { const l = JSON.parse(s); l[b][part] = hash(body(part)); delete l[a][Object.keys(l[a]).find(f => f.endsWith('.webp'))]; return JSON.stringify(l); };
  const gone = Object.keys(JSON.parse(fs.readFileSync(`${SITE}/files.json`, 'utf8'))[a]).find(f => f.endsWith('.webp'));
  await p.goto(course(b) + first(b)); is('có mạng thì thấy ngay bài vừa sửa', (await text(p, 'h1')).includes('Tên chương vừa đổi'));
  asked = []; is('bản trong máy được thay bằng bài vừa sửa', await until(p, s => s.files[part] === hash(body(part)) && !(gone in s.files))); is('tệp không còn trên web thì xoá khỏi máy', await p.evaluate(f => caches.match(f).then(r => !r), `/${gone}`));
  is(`chỉ tải lại tệp đã đổi, không tải ${asked.filter(f => /\.webp$/.test(f)).length} ảnh`, !asked.some(f => /\.webp$/.test(f)));
  mode = 'đứt'; await p.goto(course(b)); is('mất mạng thì cũng thấy bài vừa sửa', await shows(p, '.pager') && (await text(p, 'h1')).includes('Tên chương vừa đổi'));

  // quên ghi lại files.json: bài mới vẫn phải tới tay người học
  mode = ''; edit[part] = s => s.replace(name, 'Tên đổi lần hai'); await p.goto(course(b)); is('files.json chưa ghi lại thì vẫn thấy bài mới', (await text(p, 'h1')).includes('Tên đổi lần hai'));

  // mạng treo: đợi một lúc rồi mở bản trong máy
  mode = 'treo';
  for (const [name, url, css] of [['bài', course(b), '.pager'], ['trang chủ', base, '.get'], ['khoá khác', course(a), '.pager']]) { const t = Date.now(); await p.goto(url); is(`mạng treo vẫn mở được ${name}`, await shows(p, css)); const took = Date.now() - t; is(`mạng treo mà ${name} phải đợi ${took} ms`, took < 7000); }
  // trình duyệt chỉ mở sáu kết nối một lúc tới máy chủ thử, nên phải bỏ những kết nối đang treo
  mode = 'lỗi'; hung.splice(0).forEach(s => s.destroy());
  for (const [name, url, css] of [['bài', course(b), '.pager'], ['trang chủ', base, '.get']]) { await p.goto(url); is(`máy chủ lỗi 503 vẫn mở được ${name}`, await shows(p, css)); }
  mode = { lose: /part2\.js$|app\.js$/ }; await p.goto(course(b)); is('mạng yếu làm rớt vài tệp thì lấy tệp trong máy', await shows(p, '.pager'));
  mode = ''; edit = {}; await p.goto(`${base}khong/co`); is('có mạng mà địa chỉ sai thì vẫn là trang 404', await text(p, 'h1') === 'Không có trang này'); await c.close();
});

// 2. App đã cài: lưu hết các khoá, đứt giữa chừng thì lần sau lưu nốt
await run('app', async () => {
  const c = await start(true), p = await tab(c), line = () => text(p, '.get');
  mode = { lose: new RegExp(`${IDS[2]}/part1\\.js$`) }; await p.goto(base); await p.waitForFunction(() => /mới có \d/.test(document.querySelector('.get').textContent), null, { timeout: 60000 }).catch(() => {});
  is(`đứt giữa chừng thì nói lưu được mấy khoá: ${await line()}`, (await line()).startsWith(`Trong máy mới có 2 trên ${IDS.length} khoá.`));
  mode = ''; await p.reload(); await p.waitForFunction(() => /^\s*Cả \d+ khoá/.test(document.querySelector('.get').textContent), null, { timeout: 60000 }).catch(() => {});
  is(`app lưu đủ các khoá: ${await line()}`, (await line()).startsWith(`Cả ${IDS.length} khoá`)); is('trong app không còn phần hướng dẫn cài', await p.locator('.get h2').count() === 0);
  mode = 'đứt'; await p.reload(); is('mất mạng thì app vẫn nói đã lưu đủ', await p.waitForFunction(n => document.querySelector('.get').textContent.trim().startsWith(`Cả ${n} khoá`), IDS.length).then(() => true, () => false));
  for (const id of IDS) { p.lost = []; await p.goto(course(id)); is(`app mất mạng vẫn mở được ${id}`, await shows(p, '.pager')); await p.goto(course(id) + '#bai-tap'); await shows(p, '.all'); is(`app mất mạng thì ${id} không tải được ${p.lost.slice(0, 3)}`, !p.lost.length); }
  mode = ''; await c.close();
});

// 3. Trình duyệt có cho cài không: chỉ hỏi được Chromium
if (engine === 'chromium') await run('cài', async () => {
  const c = await start(), p = await tab(c), cdp = await c.newCDPSession(p); await p.goto(course(IDS[0])); await until(p, s => s.files['lib/core.js']);
  const { errors, data } = await cdp.send('Page.getAppManifest'), { installabilityErrors: no } = await cdp.send('Page.getInstallabilityErrors');
  is(`tệp khai báo app có lỗi: ${JSON.stringify(errors)}`, !errors.length && !!data); is(`Chrome không cho cài: ${JSON.stringify(no)}`, !no.length);
  const m = JSON.parse(data); is('mở app thì vào trang chủ', new URL(m.start_url, base + 'app.webmanifest').href === base);
  for (const i of m.icons) { const [w, h] = await p.evaluate(async s => { const im = new Image(); im.src = s; await im.decode(); return [im.naturalWidth, im.naturalHeight]; }, base + i.src); is(`biểu tượng ${i.src} đúng cỡ`, `${w}x${h}` === i.sizes); }
  await c.close();
});

// 4. Kho trong máy hỏng, chẳng hạn vì ổ đĩa lỗi: trang vẫn phải mở bằng mạng
await run('kho hỏng', async () => {
  edit['sw.js'] = s => 'caches.match = caches.open = () => Promise.reject(new Error("kho hỏng"));\naddEventListener("install", e => e.stopImmediatePropagation());\n' + s;
  const c = await start(), p = await tab(c); await p.goto(base); await p.evaluate(() => navigator.serviceWorker.ready); await p.goto(course(IDS[0])); is('kho trong máy hỏng thì trang vẫn mở', await shows(p, '.pager'));
  is('lượt thử kho hỏng có chạy qua sw.js', await p.evaluate(() => !!navigator.serviceWorker.controller)); await c.close();
});

// 5. Đoạn gỡ hẳn ghi trong CLAUDE.md: máy đã lưu bài mà gặp nó thì phải sạch, và trang vẫn mở bình thường
await run('gỡ', async () => {
  const c = await start(), p = await tab(c); await p.goto(base); await until(p, s => s.files['lib/core.js']);
  edit['sw.js'] = () => fs.readFileSync(`${SITE}/../CLAUDE.md`, 'utf8').match(/```js\n(addEventListener\('install'[\s\S]*?)```/)[1]; await p.goto(base); await p.evaluate(() => navigator.serviceWorker.getRegistration().then(r => r?.update()).catch(() => {}));
  const clean = () => p.evaluate(async () => !(await caches.keys()).length); let ok = false; for (let t = 0; t < 40 && !(ok = await clean()); t++) await p.waitForTimeout(150);
  is('đoạn gỡ trong CLAUDE.md xoá hết bài đã lưu', ok); await p.goto(course(IDS[0])); is('gỡ rồi thì trang vẫn mở', await shows(p, '.pager')); await c.close();
});
await browser.close(); server.closeAllConnections(); server.close();
console.log(`${bad.length ? 'HỎNG' : 'ĐẠT '} ${count} lượt kiểm tra lúc mất mạng bằng ${engine}${[...new Set(bad)].map(x => '\n  ' + x).join('')}`);
process.exit(bad.length ? 1 : 0);
