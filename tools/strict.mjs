// Những điều kiểm thêm cho khoá khai báo strict: 1 trong course.js. check.mjs gọi tệp này.
// Bước nào cũng có nguồn, mục tiêu nào cũng có câu kiểm, thuật ngữ được dạy trước khi dùng, câu văn đủ ngắn, con số tính lại phải khớp.
//   node tools/check.mjs <mã> --dai      in thêm những câu dài nhất của từng chương

/* "2,3 triệu" → { v: 2300000, near: sai số cho phép khi làm tròn như vậy } */
const UNIT = { 'nghìn': 1e3, 'triệu': 1e6, 'tỷ': 1e9, 'KB': 1e3, 'MB': 1e6, 'GB': 1e9, 'TB': 1e12, 'PB': 1e15, '%': .01 };
export function shownValue(text) {
  const m = text.replace(/\s/g, ' ').match(/(-?\d[\d.]*(?:,\d+)?) ?(nghìn|triệu|tỷ|KB|MB|GB|TB|PB|%)?/); if (!m) return null;
  const digits = m[1].replaceAll('.', ''), num = +digits.replace(',', '.'), k = UNIT[m[2]] || 1, whole = !digits.includes(',');
  const last = whole ? 10 ** digits.match(/0*$/)[0].length : 10 ** -digits.split(',')[1].length;   // hàng của chữ số cuối khác 0
  return { v: num * k, near: Math.max(Math.min(last / 2 * k, Math.abs(num * k) * .05), whole ? .5 * k : last / 2 * k) * 1.0001 };
}

const plain = html => html.replace(/<pre>[\s\S]*?<\/pre>|<figcaption>[\s\S]*?<\/figcaption>|<details[\s\S]*?<\/details>|<p class="out">[\s\S]*?<\/p>|<p class="src">[\s\S]*?<\/p>/g, ' ').replace(/<span class="vh">[\s\S]*?<\/span>/g, '');
const words = s => s.split(/\s+/).filter(w => /[\p{L}\d]/u.test(w));
// một âm tiết tiếng Việt, viết không dấu. Từ nào không khớp thì coi là từ nước ngoài
const SYL = /^(?:ngh?|nh|ch|gh|gi|kh|ph|qu|th|tr|[bcdghklmnpqrstvx])?(?:[aeiouy]{1,3})(?:ch|ng|nh|[cmnpt])?$/;
const bare = s => s.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/đ/g, 'd');
const foreign = w => w.length > 1 && w !== 'xx' && /[a-z]/i.test(w) && bare(w) === w.toLowerCase() && !SYL.test(w.toLowerCase());

export default function strict({ INFO, COURSE, chapters, renderBody, md, SRC, CALCS }, say, long) {
  const known = new Set((INFO.known || '').toLowerCase().split(/\s+/)), taught = new Map(), used = new Set(), count = { mc: 0, fact: 0, own: 0, old: 0 };
  const learn = s => Object.keys(s.new || {}).forEach(t => t.toLowerCase().split(/[\s/,-]+/).forEach(w => known.add(w)));
  const partOf = c => COURSE.findIndex(p => p.chapters.includes(c));
  // chữ của một khối, bỏ code; mỗi «code» tính là một từ
  const text = h => plain(h).replace(/<code[^>]*>[\s\S]*?<\/code>/g, ' x ').replace(/<br>|<\/(?:p|li|h3|td|th|tr|legend|caption)>/g, '\n').replace(/<[^>]+>/g, '').replace(/&\w+;/g, ' ');
  const check = (where, h) => { const odd = new Set(); for (const w of text(h).match(/[\p{L}][\p{L}\d+]*/gu) || []) if (foreign(w) && !known.has(w.toLowerCase()) && !known.has(w.toLowerCase().replace(/s$/, ''))) odd.add(w); if (odd.size) say(where, `dùng từ chưa dạy: ${[...odd].join(', ')} (khai báo trong new của bước dạy nó, hoặc trong known của course.js nếu người học đã biết)`); };
  const all = [];
  for (const c of chapters) {
    const at = `${c.no}. ${c.name}`, deep = INFO.deep?.includes(partOf(c)), look = c.id === 'tra-cuu', tests = new Set(), len = [], blocks = c.steps.flatMap(s => s.d.filter(d => typeof d === 'string').flatMap(d => d.trim().split(/\n\s*\n/).map(b => b.trim())));
    c.steps.forEach((s, k) => {
      const w = `${c.no}.${k + 1}`;
      if (!s.src?.length) say(w, 'chưa ghi nguồn (src)'); for (const x of s.src || []) { if (!SRC[x]) say(w, `nguồn "${x}" chưa có trong sources.js`); used.add(x); }
      for (const [t, mean] of Object.entries(s.new || {})) { if (taught.has(t)) say(w, `"${t}" đã dạy ở ${taught.get(t)}`); taught.set(t, w); if (mean.length < 12) say(w, `"${t}" chưa có lời giải nghĩa cho bảng thuật ngữ`); }
      learn(s);
      const h = renderBody(s.d); check(w, `<p>${s.t}</p>` + h);
      // độ dài câu: bỏ bảng, vì ô bảng không phải câu
      for (const t of h.match(/<table[\s\S]*?<\/table>/g) || []) if (!/<caption/.test(t) || /<th[^>]*>\s*<\/th>/.test(t)) say(w, 'bảng thiếu tên hoặc có cột chưa đặt tên');
      for (const l of text(h.replace(/<table[\s\S]*?<\/table>/g, '')).split('\n')) for (const z of l.split(/(?<=[.?!…])\s+/)) { const n = words(z).length; if (n > 2) { len.push(n); if (n > 40) say(w, `câu dài ${n} chữ: "${z.trim().slice(0, 70)}…"`); if (long && n > 30) console.log(`  ${w} (${n} chữ) ${z.trim()}`); } }
    });
    const mean = len.reduce((a, b) => a + b, 0) / len.length; all.push(...len); if (mean > 18) say(at, `câu trung bình ${mean.toFixed(1)} chữ, cần tối đa 18`);
    c.quiz.forEach((q, i) => {
      const w = `${c.no} câu ôn ${i + 1}`;
      check(w, md([q.q, ...(q.a || []), q.w || '', q.own || ''].join('\n\n')));
      if (q.g !== undefined) tests.add(q.g); if (c.goals && q.g === undefined && !q.old) say(w, 'chưa ghi mục tiêu mà câu này kiểm (g)');
      if (!q.at) say(w, 'chưa ghi bước cần xem lại khi trả lời sai (at)'); else if (!chapters.find(x => x.id === (q.old || c.id))?.steps[q.at - 1]) say(w, `bước ${q.at} không có`);
      if (q.old) { count.old++; const o = chapters.find(x => x.id === q.old); if (!o || o.no >= c.no) say(w, `"${q.old}" không phải chương đã học`); }
      if (q.own) { count.own++; if (q.own.length < 60) say(w, 'câu trả lời mẫu quá ngắn'); return; }
      count.mc++; if (q.fact) count.fact++;
      // vài quy tắc trong 31 quy tắc viết câu trắc nghiệm của Haladyna, phần máy soát được
      const s = [q.q, ...q.a].join(' ');
      if (/tất cả (?:các )?(?:câu|đáp án|phương án|ý)|không (?:câu|đáp án|phương án|ý) nào|cả (?:hai|ba) (?:câu|đáp án|ý)/i.test(s)) say(w, 'không dùng "tất cả các đáp án" hay "không đáp án nào"');
      if (/(?:điều nào|cách nào|câu nào|phương án nào|ý nào)[^?]{0,40} (?:không|sai|ngoại trừ|trừ)(?!\p{L})/iu.test(q.q)) say(w, 'câu hỏi ở dạng phủ định, viết lại thành câu khẳng định');
      if (new Set(q.a).size !== q.a.length) say(w, 'có hai đáp án giống nhau');
      for (const a of q.a) if (/^(?:luôn luôn|không bao giờ)|(?:luôn luôn|không bao giờ|tuyệt đối|lúc nào cũng|chắc chắn|hoàn toàn)(?!\p{L})/iu.test(a)) say(w, `đáp án có từ tuyệt đối: "${a}"`); else if (/(?<!\p{L})(?:không|chưa|đừng|chẳng)(?!\p{L}|\?)/iu.test(a.replace(/“[^”]*”/g, ''))) say(w, `đáp án có lời phủ định, viết lại thành câu khẳng định: "${a}"`);
    });
    const size = a => a.replace(/[«»*]/g, '').length, longest = c.quiz.filter(q => q.a && q.a.every((a, k) => k === q.c || size(a) < size(q.a[q.c]))).length; if (longest > 2) say(at, `đáp án đúng là câu dài nhất ở ${longest} câu của chương này, nhìn độ dài là đoán ra`);
    c.ex.forEach((e, i) => { if (e.g !== undefined) tests.add(e.g); check(`${c.no} bài ${i + 1}`, md(e.d) + md(e.hint) + md(e.why)); });
    if (look || !c.no) continue;
    if (!(c.goals?.length >= 2)) say(at, 'cần ít nhất hai mục tiêu (goals)');
    c.goals?.forEach((g, i) => { if (!tests.has(i)) say(at, `mục tiêu ${i + 1} chưa có câu ôn hay bài tập nào kiểm: "${g}"`); });
    if (!c.mine) say(at, 'thiếu câu áp dụng vào app của người học (mine)');
    if (!c.quiz.some(q => q.own)) say(at, 'thiếu câu tự trả lời (own)');
    if (c.no > 1 && !c.quiz.some(q => q.old)) say(at, 'thiếu câu nhắc lại chương cũ (old)');
    if (!c.ex.length) say(at, 'chưa có bài tập');
    if (!c.steps.some(s => s.v && s.v[0] !== 'pic')) say(at, 'chưa có mô phỏng nào');
    if (deep) {
      if (!blocks.some(b => b.startsWith('@ '))) say(at, 'chưa nói app thấy gì khi phần này hỏng (khối "@ ")');
      if (!blocks.some(b => b.startsWith('# '))) say(at, 'chưa nói khi nào không cần dùng (khối "# ")');
      if (!c.steps.some(s => s.g === 'v')) say(at, 'chưa có bước nào nêu vấn đề (g: v)');
      if (!c.steps.some(s => s.g === 'c')) say(at, 'chưa có bước nào nói cách hoạt động bên dưới (g: c)');
    }
  }
  for (const { expr, shown } of CALCS) {
    let v; try { v = Function(`return (${expr})`)(); } catch (e) { say('Phép tính', `"${expr}" không tính được: ${e.message}`); continue; }
    const s = shownValue(shown); if (!s) say('Phép tính', `không đọc được số trong "${shown}"`); else if (!(Math.abs(s.v - v) <= s.near)) say('Phép tính', `${expr} = ${v}, trong bài ghi "${shown}"`);
  }
  // lời giải bài tập cũng ghi được nguồn, bằng ${srcLine(['mã'])}
  const sol = chapters.flatMap(c => c.ex.map(e => e.why || '')).join(' ').replace(/&amp;/g, '&'); for (const k in SRC) if (SRC[k][0] && sol.includes(`href="${SRC[k][0]}"`)) used.add(k);
  const twice = Object.keys(SRC).filter((k, i, all) => SRC[k][0] && all.findIndex(x => SRC[x][0] === SRC[k][0]) < i); if (twice.length) say('sources.js', `ghi hai lần cùng một link: ${twice.join(', ')}`);
  const spare = Object.keys(SRC).filter(k => SRC[k][0] && !used.has(k)); if (spare.length) console.log(`  sources.js còn nguồn chưa dùng ở đâu: ${spare.join(', ')}`);
  if (count.mc >= 20 && count.fact / count.mc > .3) say('Câu ôn', `${Math.round(count.fact / count.mc * 100)}% câu trắc nghiệm chỉ hỏi định nghĩa, cần tối đa 30%`);
  const mean = all.reduce((a, b) => a + b, 0) / all.length;
  console.log(`  ${INFO.id}: ${CALCS.length} phép tính, ${taught.size} thuật ngữ, ${used.size} nguồn, câu trung bình ${mean.toFixed(1)} chữ, ${count.mc} câu trắc nghiệm (${count.mc - count.fact} tình huống), ${count.own} câu tự trả lời, ${count.old} câu nhắc bài cũ`);
}
