// Kiểm tra cấu trúc và nội dung của các khoá, chạy vài giây, không cần cài gì.
//   node tools/check.mjs                 mọi khoá
//   node tools/check.mjs <mã khoá>       một khoá
//   thêm --fix                           ghi lại dòng size trong course.js cho đúng số chương, bước, bài tập, phần <head> của index.html, app.webmanifest và files.json
import fs from 'node:fs';
import { SITE, IDS, NAME, SUM, loadCourse, head, manifest, files } from './load.mjs';
import strict from './strict.mjs';

const args = process.argv.slice(2), fix = args.includes('--fix'), pick = args.filter(a => a[0] !== '-');
const home = fs.readFileSync(`${SITE}/index.html`, 'utf8');
let bad = 0;

// Phần <head> của mỗi trang sinh ra từ tên và lời tả của khoá, trang nào cũng có lời nhắn khi tắt JavaScript
function page(dir, title, sum, say) {
  const f = `${SITE}/${dir}index.html`, src = fs.readFileSync(f, 'utf8'), want = head(title, sum, dir), now = src.match(/<head>[\s\S]*?<\/head>/)?.[0];
  if (now !== want) { if (fix) { fs.writeFileSync(f, src.replace(now, () => want)); console.log(`Đã ghi lại phần <head> của ${dir}index.html`); } else say('index.html', 'phần <head> chưa khớp với tên và lời tả của khoá (chạy lại với --fix để tự ghi)'); }
  if (!src.includes('<noscript>')) say('index.html', 'thiếu <noscript> cho người tắt JavaScript');
  if (!fs.existsSync(`${SITE}/${dir}cover.jpg`)) say('cover.jpg', `thiếu ảnh hiện ra khi chia sẻ link, vẽ bằng node tools/covers.mjs ${dir.split('/')[1] || ''}`);
}
if (!pick.length) page('', NAME, SUM, (w, what) => { bad++; console.log(`HỎNG trang chủ, ${w}: ${what}`); });

// Safari cũ (đã gặp ở 15.4 và 16.4) không cho hàm khai báo trong một khối { } đọc biến let của khối đó: trang trắng trơn, mà Chromium vẫn chạy tốt
for (const f of [...fs.readdirSync(`${SITE}/lib`).map(x => `lib/${x}`), ...(pick.length ? pick : IDS).flatMap(id => fs.readdirSync(`${SITE}/courses/${id}`).map(x => `courses/${id}/${x}`))].filter(f => f.endsWith('.js'))) {
  let block = false;
  fs.readFileSync(`${SITE}/${f}`, 'utf8').split('\n').forEach((l, i) => {
    if (/^\{\s*$/.test(l)) block = true; else if (/^\}\s*$/.test(l)) block = false;
    else if (block && /^\s*(async\s+)?function\b/.test(l)) { bad++; console.log(`HỎNG ${f} dòng ${i + 1}: khai báo hàm trong khối { }, Safari cũ không chạy được. Đổi khối thành (() => { … })(), hoặc viết const tên = () => …`); }
  });
}

for (const id of pick.length ? pick : IDS) {
  const no = [], say = (where, what) => no.push(`${where}: ${what}`), { INFO, COURSE, EX, SCENES, VIZ, LANGS, ICON, SNIPPETS, chapters, renderBody, renderCode, md, amounts } = loadCourse(id), loaded = { INFO, COURSE, SNIPPETS, chapters, renderBody, md, SRC: loadCourse.last.SRC, CALCS: loadCourse.last.CALCS };

  /* Khai báo và trang chủ */
  if (INFO.id !== id) say('course.js', `id là "${INFO.id}", phải trùng tên thư mục "${id}"`);
  for (const k of ['title', 'group', 'sum', 'lang', 'cover']) if (!INFO[k]) say('course.js', `thiếu ${k}`);
  if (!LANGS[INFO.lang]) say('course.js', `lang "${INFO.lang}" chưa có trong lib/langs.js`);
  if (!home.includes(`courses/${id}/course.js`)) say('index.html', 'trang chủ chưa có thẻ <script> của khoá này');
  if (/MẪU:/.test(INFO.sum + INFO.need) || chapters.some(c => c.id === 'mau')) say('course.js', 'còn nội dung của khoá mẫu');
  if (INFO.icons?.length !== COURSE.length) say('course.js', `có ${COURSE.length} phần nhưng khai báo ${INFO.icons?.length || 0} biểu tượng (icons)`);
  for (const i of [...(INFO.icons || []), INFO.story?.icon].filter(Boolean)) if (!ICON[i]) say('course.js', `không có biểu tượng "${i}"`);

  page(`courses/${id}/`, `${INFO.title} | ${NAME}`, `Khoá tự học ${INFO.title} bằng tiếng Việt. ${INFO.sum}`, say);

  const draw = (where, f) => { let s; try { s = f(); } catch (e) { return say(where, `hình bị lỗi: ${e.message}`); } const t = JSON.stringify(s ?? 'undefined'); if (/NaN|undefined|\[object/.test(t)) say(where, `hình có ${t.match(/NaN|undefined|\[object/)[0]}`); };
  const shot = (w, n) => { if (!fs.existsSync(`${SITE}/courses/${id}/shots/${n}.webp`)) say(w, `thiếu ảnh shots/${n}.webp, chụp bằng tools/shots.mjs`); };
  draw('Hình bìa', () => INFO.cover?.());

  /* Từng chương */
  const n = { chapters: chapters.length - 1, steps: 0, sims: 0, ex: 0, learn: 0 }, pages = new Map(), html = [], asked = { all: 0, long: 0, short: 0 };
  const dup = chapters.map(c => c.id).filter((x, i, a) => a.indexOf(x) !== i); if (dup.length) say('Chương', `trùng mã ${dup}`);
  for (const k of Object.keys(EX)) if (!chapters.some(c => c.id === k)) say('exercises.js', `"${k}" không phải mã chương nào`);
  for (const c of chapters) {
    const at = `${c.no}. ${c.name}`;
    if (!/^[a-z][a-z0-9]*(-[a-z0-9]+)*$/.test(c.id) || /-\d+$/.test(c.id)) say(at, `mã "${c.id}" chỉ được có chữ thường không dấu, số, gạch nối, và không kết thúc bằng số`);
    if (!c.sum) say(at, 'thiếu sum');
    n.steps += c.steps.length; n.ex += c.ex.length; n.learn += c.steps.length + (c.quiz.length ? 1 : 0);
    pages.set(c.id, c.steps.length + (c.quiz.length ? 1 : 0) + (c.ex.length ? 1 : 0));
    if (c.quiz.length > 5) say(at, 'tối đa 5 câu ôn');
    c.quiz.forEach((q, i) => {
      if (q.own) return;   // câu tự trả lời, xem strict.mjs
      if (!(q.q && q.w && q.a?.[q.c] !== undefined)) return say(at, `câu ôn ${i + 1} thiếu câu hỏi, giải thích hoặc đáp án đúng`);
      if (q.a.length !== 3) say(at, `câu ôn ${i + 1} có ${q.a.length} đáp án, cần đúng 3`);
      // Đáp án đúng dài hẳn hơn hai câu kia thì người học đoán được mà không cần hiểu
      const [me, ...rest] = [q.a[q.c], ...q.a.filter((_, j) => j !== q.c)].map(x => x.replace(/[«»*]/g, '').length), most = Math.max(...rest), least = Math.min(...rest);
      if (me > 25 && me > most * 1.6) say(at, `câu ôn ${i + 1}: đáp án đúng dài ${me} chữ, câu sai dài nhất chỉ ${most}. Rút gọn lại, phần giải thích để vào w`);
      const spot = `${q.q} ${q.w}`.match(/(?:cách|câu|đáp án|lựa chọn|phương án) (?:đầu tiên|đầu|thứ nhất|thứ hai|thứ ba|cuối cùng|cuối|trên|dưới)(?!\p{L})/iu)?.[0];
      if (spot) say(at, `câu ôn ${i + 1} viết "${spot}", mà đáp án bị xáo mỗi lần mở. Gọi thẳng tên đáp án đó`);
      const size = amounts(q.a); if (size?.some((x, j) => j && x < size[j - 1])) say(at, `câu ôn ${i + 1}: ba đáp án đều là số nên hãy viết từ nhỏ tới lớn, trang sẽ giữ đúng thứ tự đó`);
      asked.all++; asked.long += me > most; asked.short += me < least;
    });
    c.steps.forEach((s, k) => {
      const w = `${c.no}.${k + 1}`, key = `${c.id}-${k + 1}`;
      if (!s.t || !s.s) say(w, 'thiếu t (tên bước) hoặc s (tên ngắn)');
      if (s.s?.length > 22) say(w, `tên ngắn "${s.s}" dài quá 22 chữ, sẽ tràn thanh bước`);
      if (!'kcvmtq'.includes(s.g || 'k')) say(w, `loại bước "${s.g}" không có, chỉ có k c v m t q`);
      html.push([w, renderBody(s.d)]);
      s.d.forEach(d => { if (d.shot) shot(w, d.shot); });
      if (!s.v) return SCENES[key] ? draw(w, () => SCENES[key]()) : say(w, `chưa có hình: thêm v hoặc SCENES['${key}']`);
      const [name, v] = s.v;
      if (!VIZ[name]) return say(w, `không có mô phỏng "${name}"`);
      if (name === 'pic') return draw(w, v.draw);   // hình đứng yên
      n.sims++;
      if (name === 'trace') {
        if (!SCENES[key]?.vb) return say(w, `mô phỏng trace cần SCENES['${key}'] và SCENES['${key}'].vb`);
        const lines = v.code.code.split('\n').length;
        v.frames.forEach((f, i) => { if (f.l.some(l => l < 1 || l > lines)) say(w, `khung ${i + 1} tô dòng ${f.l}, đoạn code chỉ có ${lines} dòng`); if (!f.n) say(w, `khung ${i + 1} thiếu lời giải thích n`); draw(`${w} khung ${i + 1}`, () => SCENES[key](f.s, k => i > 0 && v.frames[i - 1].s?.[k] !== f.s?.[k], i)); });
      }
      if (name === 'shots') { v.tabs.forEach((x, i) => { if (!x.n) say(w, `trường hợp ${i + 1} thiếu lời giải thích n`); shot(w, x.shot); }); return; }
      if (v.tabs) { if (!SCENES[key]?.vb) return say(w, `mô phỏng ${name} cần SCENES['${key}'] và SCENES['${key}'].vb`); v.tabs.forEach((x, i) => { if (!x.n) say(w, `trường hợp ${i + 1} thiếu lời giải thích n`); draw(`${w} trường hợp ${i + 1}`, () => SCENES[key](x.s, () => false, i)); }); }
      if (name === 'decide') for (const [q, x] of Object.entries(v.nodes)) for (const to of [x.y, x.n]) if (x.q && !v.nodes[to]) say(w, `nút "${q}" dẫn tới "${to}" không có`);
    });
    c.ex.forEach((e, i) => {
      const w = `${c.no} bài ${i + 1}`;
      if (!(e.t && e.lv && e.d && e.hint && e.why)) say(w, 'thiếu tên, mức, đề, gợi ý hoặc giải thích');
      if (e.sol && !e.start) say(w, 'có lời giải bằng code thì phải có đề bài bằng code');
      if (e.sol && (!(e.sol.want || e.sol.run) || !['now', 'run', 'bad', 'crash', 'hang'].some(k => e.start?.[k]))) say(w, 'chưa nói kết quả: đề bài cần run, bad… hoặc now, lời giải cần run hoặc want');
      if (e.start?.run?.test && !e.start.now || e.sol?.run?.test && !e.sol.want) say(w, 'run là mẫu so khớp thì đề bài cần now, lời giải cần want, không thì người học thấy nguyên cái mẫu');
      html.push([w, md(e.d) + md(e.hint) + md(e.why) + [e.start, e.sol].filter(Boolean).map(renderCode).join('')]);
    });
  }
  if (INFO.howto) html.push(['howto', md(INFO.howto)]);
  // Ba đáp án dài ngang nhau thì mỗi câu là câu dài nhất chừng một phần ba số lần
  const part = k => Math.round(asked[k] / asked.all * 100);
  if (asked.all >= 20 && (part('long') < 15 || part('long') > 45)) say('Câu ôn', `đáp án đúng là câu dài nhất ở ${part('long')}% số câu, nên nằm trong khoảng 15 tới 45%`);
  if (asked.all >= 20 && part('short') > 45) say('Câu ôn', `đáp án đúng là câu ngắn nhất ở ${part('short')}% số câu, nên dưới 45%`);

  /* Liên kết trong bài, số chương được nhắc, và chữ lạ */
  for (const [w, h] of html) {
    for (const [, to, text] of h.matchAll(/<a href="#([^"]*)"[^>]*>(.*?)<\/a>/g)) {
      const [, ch, k] = to.match(/^(.+)-(\d+)$/) || [];
      if (to !== 'bai-tap' && !(pages.get(ch) >= +k)) say(w, `liên kết #${to} không tới đâu`);
      const said = text.replace(/<[^>]+>/g, '').match(/chương(?: |&nbsp;)(\d+)/i)?.[1], c = chapters.find(c => c.id === ch);
      if (said && c && +said !== c.no) say(w, `nói "chương ${said}" nhưng liên kết tới chương ${c.no}`);
    }
    const text = h.replace(/<pre>[\s\S]*?<\/pre>/g, ''), odd = text.match(/\bundefined\b|\[object|«|»|\*\*/); if (odd && !/<code/.test(text.slice(odd.index - 40, odd.index))) say(w, `còn sót "${odd[0]}" trong chữ`);
    const tag = text.replace(/<code>.*?<\/code>/g, '').match(/&lt;\/?(a|b|i|p|ul|li|code|table|div)\b.{0,30}/); if (tag) say(w, `người học thấy nguyên thẻ "${tag[0]}…", khối có thẻ HTML phải bắt đầu bằng <p>`);
    if (/<th>\s*<\/th>/.test(h)) say(w, 'bảng có ô tiêu đề trống, trình đọc màn hình không biết cột đó là gì');
  }
  for (const s of SNIPPETS) {
    if (!LANGS[s.lang]) say(s.at || 'Đoạn code', `ngôn ngữ "${s.lang}" chưa có trong lib/langs.js`);
    if (s.run?.test && !s.want && !s.solo) say(s.at || s.title || 'Đoạn code', 'run là mẫu so khớp thì cần want để hiện cho người học');
    if (s.alt && !INFO.alt) say(s.at || 'Đoạn code', 'có alt nhưng course.js chưa khai báo alt là môi trường nào');
  }

  if (INFO.strict) strict(loaded, say, args.includes('--dai'));

  /* Số liệu trên thẻ khoá học */
  const line = `size: { ${Object.entries(n).map(([k, v]) => `${k}: ${v}`).join(', ')} }`;
  if (JSON.stringify(INFO.size) !== JSON.stringify(n)) {
    const f = `${SITE}/courses/${id}/course.js`, src = fs.readFileSync(f, 'utf8');
    if (fix && /size: \{[^}]*\}/.test(src)) { fs.writeFileSync(f, src.replace(/size: \{[^}]*\}/, line)); console.log(`Đã ghi lại ${line}`); }
    else say('course.js', `size chưa đúng, phải là ${line} (chạy lại với --fix để tự ghi)`);
  }
  console.log(`${no.length ? 'HỎNG' : 'ĐẠT '} ${id}: ${n.chapters} chương, ${n.steps} bước, ${n.sims} mô phỏng, ${n.ex} bài tập, ${SNIPPETS.length} đoạn code${no.map(x => '\n  ' + x).join('')}`);
  bad += no.length;
}
// Ghi sau cùng, khi course.js và index.html đã đúng: tệp khai báo app, rồi tới danh sách tệp để học lúc mất mạng
for (const [f, make, why] of [['app.webmanifest', manifest, 'tên hoặc biểu tượng của app chưa khớp'], ['files.json', files, 'có tệp vừa đổi, bản lưu trong máy người học sẽ cũ']]) {
  const want = make(), now = fs.existsSync(`${SITE}/${f}`) && fs.readFileSync(`${SITE}/${f}`, 'utf8');
  if (now === want) continue;
  if (fix) { fs.writeFileSync(`${SITE}/${f}`, want); console.log(`Đã ghi lại ${f}`); } else { bad++; console.log(`HỎNG ${f}: ${why} (chạy lại với --fix để tự ghi)`); }
}
process.exit(bad ? 1 : 0);
