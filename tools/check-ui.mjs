// Mở mọi trang bằng trình duyệt thật, bấm thử mô phỏng, rồi báo lỗi JS, trang bị tràn ngang, hình trống. Cần có Playwright.
//   node tools/check-ui.mjs [mã khoá…]                    năm cỡ màn hình
//   node tools/check-ui.mjs <mã khoá> --only <mã chương>  chỉ một chương
//   thêm --shot <thư mục>                                 chụp lại từng trang để tự xem
//   thêm --browser webkit                                 mở bằng bộ máy của Safari, cũng nhận firefox
import fs from 'node:fs';
import http from 'node:http';
import path from 'node:path';
import { createRequire } from 'node:module';
import { SITE, IDS, loadCourse } from './load.mjs';

const args = process.argv.slice(2), opt = k => args.includes(k) ? args[args.indexOf(k) + 1] : null, only = opt('--only'), shot = opt('--shot'), engine = opt('--browser') || 'chromium';
const ids = args.filter((a, i) => a[0] !== '-' && !/^--/.test(args[i - 1] || '')), list = ids.length ? ids : IDS;
if (shot) fs.mkdirSync(shot, { recursive: true });

const TYPE = { '.html': 'text/html', '.js': 'text/javascript', '.css': 'text/css', '.webp': 'image/webp', '.svg': 'image/svg+xml', '.png': 'image/png', '.jpg': 'image/jpeg', '.woff2': 'font/woff2', '.webmanifest': 'application/manifest+json' };
const server = http.createServer((q, r) => {
  let f = path.join(SITE, decodeURIComponent(new URL(q.url, 'http://x').pathname)); if (f.endsWith('/')) f += 'index.html';
  // địa chỉ sai thì trả trang 404.html, giống Cloudflare
  fs.readFile(f, (e, d) => { r.writeHead(e ? 404 : 200, { 'content-type': e ? 'text/html' : TYPE[path.extname(f)] || 'text/plain', ...(/woff2$/.test(f) && { 'cache-control': 'max-age=31536000' }) }); r.end(e ? fs.readFileSync(`${SITE}/404.html`) : d); });
});
await new Promise(r => server.listen(0, r));
// các mục dưới cố ý làm hỏng từng tệp, nên không cho sw.js lấy bản đã lưu ra thay. Phần đó có tools/check-offline.mjs lo
const plain = ctx => ctx.addInitScript(() => Object.defineProperty(navigator, 'serviceWorker', { value: undefined }));
const base = `http://localhost:${server.address().port}/`, browser = await createRequire(import.meta.url)('playwright')[engine].launch(), bad = [], notes = [];
let count = 0;

const open = async (size, dark, touch) => {
  const [width, height] = size.split('x').map(Number), ctx = await browser.newContext({ viewport: { width, height }, colorScheme: dark ? 'dark' : 'light', hasTouch: !!touch, ...(engine !== 'firefox' && { isMobile: !!touch }) });   // Firefox không giả làm điện thoại được
  await plain(ctx); const p = await ctx.newPage(); p.setDefaultTimeout(5000); p.where = size;
  p.on('pageerror', e => bad.push(`${p.where}: ${e.message}`));
  p.on('console', m => m.type() === 'error' && !/ERR_FAILED/.test(m.text()) && bad.push(`${p.where}: ${m.text()}`));
  return p;
};
const pagesOf = id => loadCourse(id).chapters.filter(c => !only || c.id === only).flatMap(c => Array.from({ length: c.steps.length + (c.quiz.length ? 1 : 0) + (c.ex.length ? 1 : 0) }, (_, k) => `${c.id}-${k + 1}`)).concat(only ? [] : 'bai-tap');

// bố cục máy tính cao đúng bằng cửa sổ và không cuộn, nên phần thừa ra (như chữ ẩn nằm ngoài khung cuộn) có thể đẩy lệch cả trang
const TALL = () => { const d = document.documentElement; return getComputedStyle(document.body).overflowY === 'hidden' ? d.scrollHeight - d.clientHeight : 0; };

// 1. Mọi trang ở một cỡ màn hình
async function walk(size, dark, touch) {
  const p = await open(size, dark, touch), look = async where => {
    count++; p.where = `${where} ở ${size}`;
    const r = await p.evaluate(() => {
      // không so với innerWidth: trên điện thoại số này tự nới theo phần bị tràn nên hiệu luôn bằng 0
      const wide = document.documentElement.scrollWidth - document.documentElement.clientWidth, main = document.querySelector('main'), text = main.innerText, stage = document.querySelector('.stage');
      const empty = [...document.querySelectorAll('.scene')].some(s => { const b = s.querySelector('svg')?.getBBox(); return !b || b.width < 50; });
      // chữ trần nằm cạnh <code>, <b> trong khối flex thì mỗi mảnh thành một cột riêng, phải bọc cả câu trong một thẻ
      const split = [...main.querySelectorAll('code,b,strong,a')].map(e => e.parentElement).find(e => /flex|grid/.test(getComputedStyle(e).display) && [...e.childNodes].some(n => n.nodeType === 3 && n.textContent.trim()))?.textContent.trim().slice(0, 40);
      return { wide, empty, split, odd: text.match(/\bundefined\b|\bNaN\b|\[object|[«»\0\uFFFD]/)?.[0], blank: text.length < 40, scroll: stage ? stage.scrollHeight - stage.clientHeight : 0 };
    });
    if (r.wide > 1) bad.push(`${p.where}: tràn ngang ${r.wide}px`);
    const tall = await p.evaluate(TALL); if (tall > 1) bad.push(`${p.where}: trang cao hơn cửa sổ ${tall}px`);
    if (r.empty) bad.push(`${p.where}: hình trống`);
    if (r.split) bad.push(`${p.where}: câu bị chẻ thành cột: "${r.split}"`);
    if (r.odd) bad.push(`${p.where}: có chữ "${r.odd}"`);
    if (r.blank) bad.push(`${p.where}: trang gần như trống`);
    if (r.scroll > 80) notes.push(`${p.where}: phần giữa phải cuộn thêm ${r.scroll}px`);
    if (shot) await p.screenshot({ path: `${shot}/${where.replace(/\W+/g, '_')}-${size}${dark ? 'd' : ''}.png` });
  };
  // đo khi phông đã tải xong, vì chữ bằng phông của máy có bề rộng khác
  const go = async url => { await p.goto(url); await p.evaluate(() => document.fonts.ready); };
  if (!only) { await go(base); await look('trang chủ'); }
  for (const id of list) {
    await go(`${base}courses/${id}/`);
    for (const h of pagesOf(id)) {
      await p.evaluate(h => new Promise(r => { location.hash = h; setTimeout(r, 30); }), h);
      await look(`${id}#${h}`);
      // bấm qua mọi khung của mô phỏng, rồi thử các nút còn lại một lượt
      const [over, torn] = await p.evaluate(async () => {
        const dock = document.querySelector('.dock'), doc = document.documentElement; let most = 0, torn = false; if (!dock) return [0, false];
        const press = b => { b.click(); most = Math.max(most, doc.scrollWidth - doc.clientWidth); torn ||= /[\0\uFFFD]/.test(document.querySelector('main').textContent); };
        for (let i = 0; i < 12; i++) { const b = dock.querySelector('.go'); if (b) press(b); }
        for (const b of [...dock.querySelectorAll('button:not(.copy)')]) if (b.isConnected && !b.disabled) press(b);
        await new Promise(r => setTimeout(r, 10)); return [most, torn];
      });
      if (over > 1) bad.push(`${p.where}: bấm mô phỏng thì tràn ngang ${over}px`);
      if (torn) bad.push(`${p.where}: bấm mô phỏng thì có chữ biến thành ký tự rỗng`);   // Safari 15.4 cắt chuỗi có dấu bị sai, xem netDraw trong lib/net.js
      const tall = await p.evaluate(TALL); if (tall > 1) bad.push(`${p.where}: bấm mô phỏng thì trang cao hơn cửa sổ ${tall}px`);
      // trả lời hết câu ôn, mở hết gợi ý và lời giải rồi xem lại trang
      const more = await p.evaluate(() => { const q = [...document.querySelectorAll('.quiz fieldset')], d = [...document.querySelectorAll('main details.fold')]; q.forEach(f => { f.querySelector('button').click(); f.querySelector('.bar [data-a]')?.click(); }); d.forEach(x => { x.open = true; }); return q.length + d.length; });
      if (more) await look(`${id}#${h}, mở hết`);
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
  const ch = loadCourse(id).chapters[1], at = h => p.waitForFunction(h => location.hash === h, h).then(() => true, () => false);
  await p.fill('#find', ch.name.toLowerCase()); is('tìm bài theo tên chương thì bài của chương đó đứng đầu', (await p.locator('.hits a').first().getAttribute('href')).startsWith(`#${ch.id}-`)); await p.press('#find', 'Escape');
  // câu ôn (đáp án bị xáo mỗi lần mở): có tổng điểm, làm lại được, và trả lời bằng bàn phím không mất chỗ đang đứng
  await p.evaluate(h => location.hash = h, `${ch.id}-${ch.steps.length + 1}`); await p.waitForSelector('fieldset');
  for (const [i, q] of ch.quiz.entries()) { const f = p.locator('fieldset').nth(i); if (q.own) { await f.locator('[data-own]').focus(); await p.keyboard.press('Enter'); } const b = f.locator(`[data-a="${q.own ? +!!i : i ? q.c : +!q.c}"]`); await b.focus(); await p.keyboard.press('Enter'); }
  is('câu ôn hiện tổng điểm', (await p.locator('.score').innerText()).includes(`Đúng ${ch.quiz.length - 1} trên ${ch.quiz.length} câu`)); is('trả lời xong vẫn đứng ở câu đó', await p.evaluate(() => !!document.activeElement.closest('fieldset'))); is('trả lời xong trang không cao thêm', await p.evaluate(TALL) < 2);
  await p.click('.score button'); is('làm lại thì xoá câu trả lời', await p.locator('fieldset .right').count() === 0);
  // địa chỉ có số bước không còn nữa thì về đầu chương đó
  await p.evaluate(h => location.hash = h, `${ch.id}-99`); is('số bước sai thì về đầu chương', await at(`#${ch.id}-1`));
  // điện thoại: tới được Bài tập và Tra cứu từ mục lục
  await p.setViewportSize({ width: 390, height: 800 }); await p.click('#menu'); await p.click('.areas a'); is('mục lục trên điện thoại mở được trang bài tập', await at('#bai-tap')); await p.setViewportSize({ width: 1440, height: 900 });
  await p.evaluate(h => location.hash = h, first); await p.waitForTimeout(50);
  await p.click('#theme'); const tone = await p.evaluate(() => document.documentElement.dataset.theme);
  await p.click('.brand'); await p.waitForSelector('.course'); is('trang chủ dùng cùng giao diện sáng tối', await p.evaluate(() => document.documentElement.dataset.theme) === tone);
  is('trang chủ hiện tiến độ', (await p.locator('.lead .total small').innerText()).startsWith('2 /')); is('trang chủ nói đang ở chương nào', (await p.locator('.lead .need').innerText()).includes('Đang ở chương 0.')); is('khoá đang học đứng đầu', (await p.locator('.lead .next').innerText()).trim() === 'Học tiếp');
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
  const e = await a.context().newPage(); await e.goto(`${base}khong/co/trang-nay`); is('địa chỉ sai thì có trang báo và đường về', (await e.locator('h1').innerText()) === 'Không có trang này'); await e.click('.next'); is('từ trang báo về được trang chủ', e.url() === base);
  if (shot) { await a.screenshot({ path: `${shot}/nha-1440.png`, fullPage: true }); await a.setViewportSize({ width: 375, height: 740 }); await a.screenshot({ path: `${shot}/nha-375.png`, fullPage: true }); await x.screenshot({ path: `${shot}/khoa-1440.png` }); }
}

// 4. Safari trước 17.5 chưa hiểu light-dark(): đổi tên hàm này trong style.css để giả làm máy cũ, màu vẫn phải đủ và vẫn đổi được sáng tối
async function elder() {
  const p = await open('375x740', 0, 1), id = IDS[0], is = (what, ok) => { count++; if (!ok) bad.push(`máy cũ: ${what}`); };
  p.where = 'máy cũ';
  await p.route('**/lib/style.css', r => r.request().resourceType() === 'stylesheet' ? r.fulfill({ contentType: 'text/css', body: fs.readFileSync(`${SITE}/lib/style.css`, 'utf8').replaceAll('light-dark(', 'chua-co(') }) : r.continue());
  await p.addInitScript(() => { const has = CSS.supports.bind(CSS); CSS.supports = (...a) => !/light-dark/.test(a) && has(...a); });
  const tone = c => p.waitForFunction(c => getComputedStyle(document.body).backgroundColor === c, c).then(() => true, () => false);
  await p.goto(`${base}courses/${id}/#${loadCourse(id).chapters[1].id}-1`);
  is('nền sáng có màu', await tone('rgb(254, 244, 236)')); await p.click('#theme'); is('đổi được sang nền tối', await tone('rgb(26, 24, 23)'));
  is('cặp màu nào cũng đổi được', await p.evaluate(() => ![...document.querySelectorAll('style')].some(s => /light-dark\([^)]/.test(s.textContent))));
}

// 5. Mạng yếu: thiếu một tệp, hoặc tệp đó không chạy được, thì trang phải báo, giữ nguyên chỗ đang học và tải lại là mở được. Tệp phông hỏng hay treo thì bài vẫn mở
async function weak() {
  const id = IDS[0], url = `${base}courses/${id}/`, at = `#${loadCourse(id).COURSE[1].chapters[0].id}-1`, is = (what, ok) => { count++; if (!ok) bad.push(`mạng yếu: ${what}`); };
  const ctx = await browser.newContext({ viewport: { width: 375, height: 740 } });   // không dùng open() vì ở đây lỗi tải và lỗi JS là cố ý
  await plain(ctx); const page = async () => { const p = await ctx.newPage(); p.setDefaultTimeout(5000); return p; };
  const says = p => p.waitForFunction(() => document.querySelector('.bar .next')?.textContent === 'Tải lại trang' && document.querySelector('h1').textContent).then(h => h.jsonValue(), () => 'không báo gì');
  for (const [file, js] of [['core.js'], ['part2.js'], ['style.css'], ['app.js'], ['app.js', 'throw 1']]) {
    const p = await page(), what = js ? `${file} không chạy được` : `thiếu ${file}`, shown = () => p.waitForSelector('.pager').then(() => true, () => false);
    await p.goto(url + at); await shown();
    await p.route(`**/${file}`, r => js ? r.fulfill({ contentType: 'text/javascript', body: js }) : r.abort()); await p.reload();
    const said = await says(p); is(`${what}: ${said}`, said === (js ? 'Trình duyệt này không mở được trang' : 'Trang tải chưa đủ'));
    is(`${what} thì mất chỗ đang học`, await p.evaluate(k => JSON.parse(localStorage.getItem(k)), `${id}-vi-tri`) === at);
    await p.unroute(`**/${file}`); await p.click('.bar .next'); is(`${what} rồi tải lại vẫn không mở được`, await shown()); await p.close();
  }
  const ok = await page(); await ok.goto(url); is('tải đủ mà chữ không dùng phông đã tải', await ok.evaluate(() => document.fonts.ready.then(() => [...document.fonts].some(f => f.status === 'loaded')))); await ok.waitForTimeout(700); is('tải đủ mà vẫn báo thiếu', await ok.locator('.pager').count() === 1);
  const h = await page(); await h.route('**/home.js', r => r.abort()); await h.goto(base); is('trang chủ thiếu home.js mà không báo', await says(h) === 'Trang tải chưa đủ');
  const l = await ctx.newPage(); await l.goto(`file://${SITE}/courses/${id}/index.html`); await l.waitForTimeout(900); is('mở thẳng tệp trên máy thì không vào được bài', await l.locator('.pager').count() === 1);
  const f = await page(); await f.route('**/*.woff2', () => {}); await f.goto(url, { waitUntil: 'commit' }); is('tệp phông treo thì bài không mở', await f.waitForSelector('.pager', { timeout: 5000 }).then(() => true, () => false));
  const m = await page(); await m.route('**/*.woff2', r => r.abort()); await m.goto(url); await m.waitForTimeout(900); is('thiếu tệp phông thì bài không mở', await m.locator('.pager').count() === 1);
  await ctx.close();
}

const jobs = [() => walk('1440x900'), () => walk('1280x720', 1), () => walk('820x1180'), () => walk('375x740', 1, 1), () => walk('320x640', 0, 1), ...(only ? [] : [groups, elder, weak, ...list.map(id => () => flow(id))])];
await Promise.all(Array.from({ length: 4 }, async () => { while (jobs.length) await jobs.shift()().catch(e => bad.push(`${e.message.split('\n')[0]} (dòng ${e.stack.match(/check-ui\.mjs:(\d+)/)?.[1]} của check-ui.mjs)`)); }));
await browser.close(); server.close();
if (notes.length) console.log('Lưu ý:\n  ' + [...new Set(notes)].join('\n  '));
console.log(`${bad.length ? 'HỎNG' : 'ĐẠT '} ${count} lượt kiểm tra trên ${list.length} khoá${[...new Set(bad)].map(x => '\n  ' + x).join('')}`);
process.exit(bad.length ? 1 : 0);
