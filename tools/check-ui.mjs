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

const TYPE = { '.html': 'text/html', '.js': 'text/javascript', '.css': 'text/css', '.webp': 'image/webp' };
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

// 3. Nhóm khoá ở trang chủ, và hai tab cùng mở một khoá
async function groups() {
  const a = await open('1440x900'), is = (what, ok) => { count++; if (!ok) bad.push(`trang chủ: ${what}`); };
  const id = IDS[0], ch = loadCourse(id).chapters, [s1, s2] = [`#${ch[1].id}-1`, `#${ch[2].id}-1`], num = k => document.querySelector('#nav .total small').textContent.startsWith(k);
  a.where = 'trang chủ'; await a.goto(base);
  is('mọi khoá đều nằm trong một nhóm', await a.locator('.shelf .course').count() === IDS.length); is('chưa học gì thì không có mục Đang học dở', await a.locator('.lead').count() === 0);
  // tab đang mở phải nhận tiến độ của tab kia, không ghi đè bằng bản cũ
  const [x, y] = [await a.context().newPage(), await a.context().newPage()]; await x.goto(`${base}courses/${id}/${s1}`); await y.goto(`${base}courses/${id}/${s2}`);
  await x.click('.pager .next'); await y.waitForFunction(num, '1 /'); await y.click('.pager .next'); await x.waitForFunction(num, '2 /');
  is('hai tab không xoá tiến độ của nhau', JSON.stringify((await y.evaluate(k => JSON.parse(localStorage.getItem(k)), `${id}-da-hoc`)).sort()) === JSON.stringify([s1, s2].sort()));
  await a.waitForSelector('.lead'); is('trang chủ tự cập nhật theo tab khác', (await a.locator('.lead .total small').innerText()).startsWith('2 /'));
  if (shot) { await a.screenshot({ path: `${shot}/nha-1440.png`, fullPage: true }); await a.setViewportSize({ width: 375, height: 740 }); await a.screenshot({ path: `${shot}/nha-375.png`, fullPage: true }); await x.screenshot({ path: `${shot}/khoa-1440.png` }); }
}

const jobs = [() => walk('1440x900'), () => walk('1280x720', 1), () => walk('820x1180'), () => walk('375x740', 1, 1), ...(only ? [] : [groups, ...list.map(id => () => flow(id))])];
await Promise.all(Array.from({ length: 4 }, async () => { while (jobs.length) await jobs.shift()().catch(e => bad.push(e.message.split('\n')[0])); }));
await browser.close(); server.close();
if (notes.length) console.log('Lưu ý:\n  ' + [...new Set(notes)].join('\n  '));
console.log(`${bad.length ? 'HỎNG' : 'ĐẠT '} ${count} lượt kiểm tra trên ${list.length} khoá${[...new Set(bad)].map(x => '\n  ' + x).join('')}`);
process.exit(bad.length ? 1 : 0);
