// Kiểm tra truy cập theo WCAG 2.2 mức A và AA: chạy axe-core trên từng trang ở nền sáng và nền tối, rồi thử vài việc chỉ bằng bàn phím.
//   AXE=<đường dẫn tới axe.min.js> node tools/check-a11y.mjs <mã khoá> [--only <mã chương>]
// Lấy axe-core bằng: npm pack axe-core && tar xzf axe-core-*.tgz (tệp nằm ở package/axe.min.js). Máy chỉ bắt được một phần, phần còn lại phải tự đọc và tự thử.
import fs from 'node:fs';
import http from 'node:http';
import path from 'node:path';
import { createRequire } from 'node:module';
import { SITE, loadCourse } from './load.mjs';

const args = process.argv.slice(2), only = args.includes('--only') && args[args.indexOf('--only') + 1], id = args.find((a, i) => a[0] !== '-' && args[i - 1] !== '--only');
if (!process.env.AXE || !id) { console.error('Cách dùng: AXE=<axe.min.js> node tools/check-a11y.mjs <mã khoá> [--only <mã chương>]'); process.exit(2); }
const TYPE = { '.html': 'text/html', '.js': 'text/javascript', '.css': 'text/css', '.webp': 'image/webp', '.jpg': 'image/jpeg' };
const server = http.createServer((q, r) => { let f = path.join(SITE, decodeURIComponent(new URL(q.url, 'http://x').pathname)); if (f.endsWith('/')) f += 'index.html'; fs.readFile(f, (e, d) => { r.writeHead(e ? 404 : 200, { 'content-type': TYPE[path.extname(f)] || 'text/plain' }); r.end(d); }); });
await new Promise(r => server.listen(0, r));
const base = `http://localhost:${server.address().port}/courses/${id}/`, browser = await createRequire(import.meta.url)('playwright').chromium.launch(), axe = fs.readFileSync(process.env.AXE, 'utf8');
const { chapters, INFO } = loadCourse(id), pages = chapters.filter(c => !only || c.id === only).flatMap(c => Array.from({ length: c.steps.length + (c.quiz.length ? 1 : 0) + (c.ex.length ? 1 : 0) }, (_, k) => `${c.id}-${k + 1}`)).concat(only ? [] : 'bai-tap');
const bad = new Map(), add = (what, where) => bad.set(what, [...(bad.get(what) || []), where]); let count = 0, rules = new Set();

async function scan(list, dark, [width, height]) {
  const p = await (await browser.newContext({ viewport: { width, height }, colorScheme: dark ? 'dark' : 'light', reducedMotion: 'reduce' })).newPage();
  await p.route(/fonts\.(googleapis|gstatic)/, r => r.fulfill({ contentType: 'text/css', body: '' })); await p.goto(base + '#' + list[0]); await p.evaluate(axe);
  const look = async where => {
    count++;
    const r = await p.evaluate(async () => { const r = await axe.run(document, { runOnly: ['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa', 'wcag22aa'], resultTypes: ['violations'], rules: { 'target-size': { enabled: true } } });
      return { v: r.violations.map(v => [v.id, v.help, v.nodes.slice(0, 2).map(n => n.target.join(' ') + ' | ' + (n.any[0] || n.all[0] || n.none[0])?.message)]), ran: [...r.passes, ...r.violations, ...r.incomplete].map(x => x.id) }; });
    r.ran.forEach(x => rules.add(x)); for (const [k, help, at] of r.v) add(`${k}: ${help}\n      ${at.join('\n      ')}`, where);
  };
  for (const h of list) {
    await p.evaluate(h => new Promise(r => { location.hash = h; setTimeout(r, 30); }), h); await look(`${h}${dark ? ' tối' : ''}`);
    // hình nào cũng phải có lời tả, và lời tả phải đổi theo khi bấm mô phỏng
    if (INFO.strict) { const none = await p.evaluate(() => [...document.querySelectorAll('.scene')].filter(s => s.getAttribute('role') !== 'img' || (s.getAttribute('aria-label') || '').length < 20).length); if (none) add('hình chưa có lời tả', h);
      const same = await p.evaluate(() => { const s = document.querySelector('.scene'), g = document.querySelector('.dock .go'); if (!s || !g || !document.querySelector('.dock .cnt')) return 0; const was = s.getAttribute('aria-label'); g.click(); return s.isConnected && was === s.getAttribute('aria-label') && !document.querySelector('.ask') ? 1 : 0; }); if (same) add('bấm mô phỏng mà lời tả không đổi', h); }
    // trả lời câu ôn, mở lời giải rồi xem lại
    const more = await p.evaluate(() => { const q = [...document.querySelectorAll('.quiz fieldset')], d = [...document.querySelectorAll('main details')]; q.forEach(f => { f.querySelector('button').click(); f.querySelector('.bar [data-a]')?.click(); }); d.forEach(x => { x.open = true; }); return q.length + d.length; });
    if (more) await look(`${h}${dark ? ' tối' : ''}, mở hết`);
  }
  await p.context().close();
}

// chỉ dùng bàn phím: Tab tới được mọi nút, chỗ đang đứng luôn nhìn thấy, không bị kẹt, và không có gì bị che
async function keys() {
  const p = await (await browser.newContext({ viewport: { width: 1440, height: 900 } })).newPage(), c = chapters.find(c => !only ? c.no === 1 : c.id === only), say = (what, ok) => { count++; if (!ok) add(what, 'bàn phím'); };
  for (const h of [`${c.id}-1`, `${c.id}-${c.steps.length + 1}`]) {
    await p.goto(`${base}#${h}`); await p.reload(); await p.waitForSelector('.pager'); const seen = new Set(); let loop = 0, hidden = '', bare = '';
    const all = await p.evaluate(() => { let n = 0; document.querySelectorAll('a[href],button,input,textarea,select,summary').forEach(e => { if (e.checkVisibility({ visibilityProperty: true }) && !e.disabled && e.tabIndex >= 0) e.dataset.t = n++; }); return n; });
    for (; loop < all + 20; loop++) {
      await p.keyboard.press('Tab');
      const r = await p.evaluate(() => { const e = document.activeElement; if (!e || e === document.body) return null; /* liên kết xuống dòng thì lấy đoạn đầu, vì tâm của cả khung có khi rơi vào khoảng trống */ const b = e.getClientRects()[0] || e.getBoundingClientRect(), s = getComputedStyle(e), at = document.elementFromPoint(Math.min(innerWidth - 1, Math.max(0, b.x + b.width / 2)), Math.min(innerHeight - 1, Math.max(0, b.y + b.height / 2)));
        return { t: e.dataset.t, name: (e.innerText || e.getAttribute('aria-label') || e.id || e.tagName).trim().slice(0, 30), ring: s.outlineStyle !== 'none' && parseFloat(s.outlineWidth) > 0 || s.boxShadow !== 'none', shown: b.width > 0 && b.bottom > 0 && b.top < innerHeight && !!at && (e.contains(at) || at.contains(e)) }; });
      if (!r) break; if (r.t !== undefined) seen.add(r.t); if (!r.ring) bare ||= r.name; if (!r.shown) hidden ||= r.name;
    }
    say(`Tab chỉ tới được ${seen.size} trên ${all} nút ở ${h}`, seen.size >= all); say(`không thấy viền khi đứng ở "${bare}"`, !bare); say(`nút "${hidden}" bị che khi đứng ở đó`, !hidden);
  }
  // làm câu ôn bằng phím
  for (const [i, q] of c.quiz.entries()) { const f = p.locator('fieldset').nth(i); await f.locator('button').first().focus(); await p.keyboard.press('Enter'); if (q.own) await p.keyboard.press('Space'); }
  if (c.quiz.length) say('làm hết câu ôn bằng bàn phím', await p.locator('.score .big').count() === 1);
  // phóng chữ 200% và giãn dòng theo 1.4.4, 1.4.12, khung hẹp 320 theo 1.4.10
  await p.setViewportSize({ width: 320, height: 640 }); await p.addStyleTag({ content: '*{line-height:1.5!important;letter-spacing:.12em!important;word-spacing:.16em!important}p{margin-bottom:2em!important}' });
  for (const h of pages.slice(0, 12)) { await p.evaluate(h => new Promise(r => { location.hash = h; setTimeout(r, 30); }), h); const w = await p.evaluate(() => document.documentElement.scrollWidth - document.documentElement.clientWidth); say(`giãn chữ ở khung 320 thì tràn ngang ${w}px tại ${h}`, w <= 1); }
}
const n = Math.ceil(pages.length / 2), jobs = [[pages.slice(0, n), 0, [1440, 900]], [pages.slice(n), 0, [390, 800]], [pages.slice(0, n), 1, [390, 800]], [pages.slice(n), 1, [1440, 900]]].filter(j => j[0].length);
await Promise.all([...jobs.map(j => scan(...j)), keys()].map(x => x.catch(e => add(e.message.split('\n')[0], 'lỗi khi chạy')))); await browser.close(); server.close();
console.log(`${bad.size ? 'HỎNG' : 'ĐẠT '} ${id}: ${count} lượt, ${pages.length} trang, ${rules.size} luật của axe-core có áp dụng`);
for (const [k, at] of bad) console.log(`  ${k}\n    ở ${at.length} trang: ${at.slice(0, 6).join(', ')}`);
process.exit(bad.size ? 1 : 0);
