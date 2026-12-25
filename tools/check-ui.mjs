// Mở mọi trang bằng trình duyệt thật, bấm thử mô phỏng, rồi báo lỗi JS, trang bị tràn ngang, hình trống. Cần có Playwright.
//   node tools/check-ui.mjs [mã khoá…]                    bốn cỡ màn hình
//   node tools/check-ui.mjs <mã khoá> --only <mã chương>  chỉ một chương
//   thêm --shot <thư mục>                                 chụp lại từng trang để tự xem
import fs from 'node:fs';
import http from 'node:http';
import path from 'node:path';
import { createRequire } from 'node:module';
import { SITE, IDS, loadCourse } from './load.mjs';

const { chromium } = createRequire(import.meta.url)('playwright');
const args = process.argv.slice(2), opt = k => args.includes(k) ? args[args.indexOf(k) + 1] : null, only = opt('--only'), shot = opt('--shot');
const ids = args.filter((a, i) => a[0] !== '-' && !/^--/.test(args[i - 1] || '')), list = ids.length ? ids : IDS;
if (shot) fs.mkdirSync(shot, { recursive: true });

const TYPE = { '.html': 'text/html', '.js': 'text/javascript', '.css': 'text/css' };
const server = http.createServer((q, r) => {
  let f = path.join(SITE, decodeURIComponent(new URL(q.url, 'http://x').pathname)); if (f.endsWith('/')) f += 'index.html';
  fs.readFile(f, (e, d) => { r.writeHead(e ? 404 : 200, { 'content-type': TYPE[path.extname(f)] || 'text/plain' }); r.end(d); });
});
await new Promise(r => server.listen(0, r));
const base = `http://localhost:${server.address().port}/`, browser = await chromium.launch(), bad = [], notes = [];
let count = 0;

const open = async (size, dark, touch) => {
  const [width, height] = size.split('x').map(Number), ctx = await browser.newContext({ viewport: { width, height }, colorScheme: dark ? 'dark' : 'light', hasTouch: !!touch, isMobile: !!touch });
  const p = await ctx.newPage(); p.setDefaultTimeout(5000); p.where = size;
  if (!shot) await p.route(/fonts\.(googleapis|gstatic)/, r => r.abort());
  p.on('pageerror', e => bad.push(`${p.where}: ${e.message}`));
  p.on('console', m => m.type() === 'error' && !/ERR_FAILED|fonts/.test(m.text()) && bad.push(`${p.where}: ${m.text()}`));
  return p;
};
const pagesOf = id => loadCourse(id).chapters.filter(c => !only || c.id === only).flatMap(c => Array.from({ length: c.steps.length + (c.quiz.length ? 1 : 0) + (c.ex.length ? 1 : 0) }, (_, k) => `${c.id}-${k + 1}`)).concat(only ? [] : 'bai-tap');

// 1. Mọi trang ở một cỡ màn hình
async function walk(size, dark, touch) {
  const p = await open(size, dark, touch), look = async where => {
    count++; p.where = `${where} ở ${size}`;
    const r = await p.evaluate(() => {
      const wide = document.documentElement.scrollWidth - innerWidth, main = document.querySelector('main'), text = main.innerText, stage = document.querySelector('.stage');
      const empty = [...document.querySelectorAll('.scene')].some(s => { const b = s.querySelector('svg')?.getBBox(); return !b || b.width < 50; });
      return { wide, empty, odd: text.match(/\bundefined\b|\bNaN\b|\[object|[«»]/)?.[0], blank: text.length < 40, scroll: stage ? stage.scrollHeight - stage.clientHeight : 0 };
    });
    if (r.wide > 1) bad.push(`${p.where}: tràn ngang ${r.wide}px`);
    if (r.empty) bad.push(`${p.where}: hình trống`);
    if (r.odd) bad.push(`${p.where}: có chữ "${r.odd}"`);
    if (r.blank) bad.push(`${p.where}: trang gần như trống`);
    if (r.scroll > 80) notes.push(`${p.where}: phần giữa phải cuộn thêm ${r.scroll}px`);
    if (shot) await p.screenshot({ path: `${shot}/${where.replace(/\W+/g, '_')}-${size}${dark ? 'd' : ''}.png` });
  };
  if (!only) { await p.goto(base); await look('trang chủ'); }
  for (const id of list) {
    await p.goto(`${base}courses/${id}/`);
    for (const h of pagesOf(id)) {
      await p.evaluate(h => new Promise(r => { location.hash = h; setTimeout(r, 30); }), h);
      await look(`${id}#${h}`);
      // bấm qua mọi khung của mô phỏng, rồi thử các nút còn lại một lượt
      await p.evaluate(async () => { const dock = document.querySelector('.dock'); if (!dock) return; for (let i = 0; i < 12; i++) dock.querySelector('.go')?.click(); for (const b of [...dock.querySelectorAll('button:not(.copy)')]) if (b.isConnected && !b.disabled) b.click(); await new Promise(r => setTimeout(r, 10)); });
    }
  }
}

// 2. Tiến độ, tìm bài, sáng tối, trang chủ
async function flow(id) {
  const p = await open('1440x900'), first = pagesOf(id)[0], is = (what, ok) => { count++; if (!ok) bad.push(`${id}: ${what}`); };
  const saved = k => p.evaluate(k => JSON.parse(localStorage.getItem(k)), k);
  p.where = `${id}, thao tác`;
  await p.goto(`${base}courses/${id}/#${first}`);
  await p.click('.pager .next'); is('bấm Tiếp thì bước vừa xong được đánh dấu', (await saved(`${id}-da-hoc`)).includes('#' + first));
  await p.click('.pager .prev'); await p.click('#buoc-nay'); is('bỏ dấu một bước', (await saved(`${id}-da-hoc`)).length === 0);
  await p.click('.pager .next'); is('vừa tự bỏ dấu thì Tiếp không đánh dấu lại', (await saved(`${id}-da-hoc`)).length === 0);
  await p.click('#buoc-nay'); await p.click('#again'); is('Học lại từ đầu xoá hết', (await saved(`${id}-da-hoc`)).length === 0);
  await p.click('#again'); is('khôi phục tiến độ vừa xoá', (await saved(`${id}-da-hoc`)).length === 1);
  await p.fill('#find', loadCourse(id).chapters[1].name.toLowerCase()); is('tìm thấy bài theo tên chương', await p.locator('.hits a').count() > 0); await p.press('#find', 'Escape');
  await p.click('#theme'); const tone = await p.evaluate(() => document.documentElement.dataset.theme);
  await p.click('.brand'); await p.waitForSelector('.course'); is('trang chủ dùng cùng giao diện sáng tối', await p.evaluate(() => document.documentElement.dataset.theme) === tone);
  is('trang chủ hiện tiến độ', (await p.locator('.lead .total small').innerText()).startsWith('1 /')); is('khoá đang học đứng đầu', (await p.locator('.lead .next').innerText()).trim() === 'Học tiếp');
  await p.click('.lead .next'); await p.waitForSelector('.pager'); is('Học tiếp mở đúng bước đang dở', (await saved(`${id}-vi-tri`)) === await p.evaluate(() => location.hash));
}

// 3. Sao lưu, khôi phục và nhóm khoá ở trang chủ
async function backup() {
  const a = await open('1440x900'), b = await open('375x740', 0, 1), is = (what, ok) => { count++; if (!ok) bad.push(`sao lưu: ${what}`); };
  const put = (p, o) => p.evaluate(o => { for (const k in o) localStorage.setItem(k, JSON.stringify(o[k])); }, o), all = p => p.evaluate(() => JSON.stringify(Object.entries(localStorage).sort()));
  const saved = (p, k) => p.evaluate(k => JSON.parse(localStorage.getItem(k)), k), give = async (p, text) => { const was = await p.locator('.said').elementHandle(); await p.setInputFiles('#tep', { name: 'x.json', mimeType: 'application/json', buffer: Buffer.from(text) }); await p.waitForFunction(e => !e.isConnected, was); return p.locator('.said').innerText(); };
  const id = IDS[0], ch = loadCourse(id).chapters, [s1, s2, s3] = [1, 2].map(k => `#${ch[1].id}-${k}`).concat(`#${ch[2].id}-1`), e1 = `${ch[1].id}/0`;
  a.where = b.where = 'sao lưu'; await a.goto(base); await b.goto(base);
  is('mọi khoá đều nằm trong một nhóm', await a.locator('.shelf .course').count() === IDS.length); is('chưa học gì thì không có mục Đang học dở', await a.locator('.lead').count() === 0); is('chưa học gì thì không tải được', await a.locator('#tai-ve').isDisabled());
  await put(a, { [`${id}-da-hoc`]: [s1, s2], [`${id}-bai-tap`]: [e1], [`${id}-vi-tri`]: s2, [`${id}-luc`]: Date.now() - 5000, [`${id}-phien-ban`]: 0 }); await a.reload();
  const [d] = await Promise.all([a.waitForEvent('download'), a.click('#tai-ve')]), text = fs.readFileSync(await d.path(), 'utf8');
  is('tên tệp có ngày', /^tien-do-\d{4}-\d\d-\d\d\.json$/.test(d.suggestedFilename()));
  await put(b, { [`${id}-da-hoc`]: [s3], [`${id}-vi-tri`]: s3, [`${id}-luc`]: 1 }); await b.reload(); const before = await all(b);
  is('báo số mục được thêm', /thêm 3 /.test(await give(b, text)));
  is('khôi phục là gộp', JSON.stringify((await saved(b, `${id}-da-hoc`)).sort()) === JSON.stringify([s1, s2, s3].sort()) && (await saved(b, `${id}-bai-tap`))[0] === e1); is('lấy vị trí học gần nhất', await saved(b, `${id}-vi-tri`) === s2);
  await b.click('#hoan-tac'); is('hoàn tác trả lại y như cũ', await all(b) === before);
  for (const junk of ['', 'abc', 'null', '[]', '{}', '{"loai":"tu-hoc-truc-quan","ban":1,"khoa":{"la":{"da-hoc":["#a-1"]}}}', '{"loai":"tu-hoc-truc-quan","ban":2,"khoa":{}}', `{"loai":"tu-hoc-truc-quan","ban":1,"khoa":{"${id}":{"da-hoc":["<img src=x>",5],"vi-tri":"javascript:1"}}}`]) { await give(b, junk); is(`tệp hỏng bị từ chối: ${junk.slice(0, 40)}`, await b.locator('.said.no').count() === 1 && await all(b) === before); }
  // trang khoá học đang mở ở tab khác phải nhận tiến độ mới, không ghi đè bằng bản cũ
  const tab = await b.context().newPage(); await tab.goto(`${base}courses/${id}/${s3}`); await give(b, text);
  await tab.waitForFunction(k => document.querySelector('#nav .total small').textContent.startsWith(k), '3 /'); await tab.click('.pager .next'); is('tab đang mở không xoá mất phần vừa khôi phục', (await saved(b, `${id}-da-hoc`)).includes(s1));
  if (shot) { await b.reload(); await b.screenshot({ path: `${shot}/nha-375.png`, fullPage: true }); await a.reload(); await a.screenshot({ path: `${shot}/nha-1440.png`, fullPage: true }); await a.click('#theme'); await a.goto(`${base}courses/${id}/${s1}`); await a.screenshot({ path: `${shot}/khoa-1440.png` }); }
}

const jobs = [() => walk('1440x900'), () => walk('1280x720', 1), () => walk('820x1180'), () => walk('375x740', 1, 1), ...(only ? [] : [backup, ...list.map(id => () => flow(id))])];
await Promise.all(Array.from({ length: 4 }, async () => { while (jobs.length) await jobs.shift()().catch(e => bad.push(e.message.split('\n')[0])); }));
await browser.close(); server.close();
if (notes.length) console.log('Lưu ý:\n  ' + [...new Set(notes)].join('\n  '));
console.log(`${bad.length ? 'HỎNG' : 'ĐẠT '} ${count} lượt kiểm tra trên ${list.length} khoá${[...new Set(bad)].map(x => '\n  ' + x).join('')}`);
process.exit(bad.length ? 1 : 0);
