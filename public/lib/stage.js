// Dựng nhanh những cảnh chỉ gồm vài bệ có nhãn, và mô phỏng tabs. Khoá nào dùng thì nạp sau lib/viz.js.

// tấm bảng ghi một giá trị, tự rộng theo chữ
const sign = (s, c = C.cream) => { s = String(s); const w = Math.max(38, Math.min(146, s.length * 8.4 + 18)); return box(-w / 2, -5, 0, w, 10, 30, c) + on('L', 0, 5, 0, txt(s, 13, { y: -10, w: w - 10, c: inkOn(c) })); };
const none = s => ghost(sign(s || 'nil'), .5);
// một hàng thẻ nằm ngang trên bệ
const row = (list, c = C.cream, step = 46) => list.map((s, i) => at((i - (list.length - 1) / 2) * step, 0, 0, key(s, Array.isArray(c) ? c[i] : c, step - 6, 40))).join('');

/* Bố cục: từ 1 tới 6 bệ. Mỗi bệ là [nhãn, hình hoặc hàm theo trạng thái, tên giá trị làm bệ sáng lên khi đổi] */
const PLAN = { 1: [250, 190, [0, 0]], 2: [172, 138, [-148, -8], [148, 8]], 3: [158, 118, [0, -96], [-152, 44], [152, 44]], 4: [140, 104, [-142, -78], [142, -78], [-142, 78], [142, 78]], 5: [116, 92, [-200, -74], [0, -74], [200, -74], [-104, 74], [104, 74]], 6: [116, 92, [-200, -78], [0, -78], [200, -78], [-200, 78], [0, 78], [200, 78]] };
const VB = '-306 -196 612 392';
const plan = (defs, o, s, h) => { const [w, d, ...at_] = PLAN[defs.length], rods = typeof o.rods === 'function' ? o.rods(s) : o.rods || [];
  return rods.map(([a, b, p]) => rod(at_[a], at_[b], p || { run: 2.6 })).join('') + pads(...defs.map(([label, what, vars, p], i) => pad(...at_[i], ...(p?.size || [w, d]), typeof label === 'function' ? label(s) : label, (typeof what === 'function' ? what(s) : what) || '', { hot: vars && vars.split(' ').some(h), ...p }))) + (o.over ? o.over(s) : ''); };
const still = (name, defs, o = {}) => SCENES[name] = () => scene(plan(defs, o, {}, () => false), VB);
const stage = (name, defs, o = {}) => { SCENES[name] = (s, h) => [plan(defs, o, s, h), []]; SCENES[name].vb = VB; };
// bệ hiện một giá trị: chưa có thì để ô trống, nil thì hiện mờ
const val = (k, c, label = k) => [label, s => s[k] === undefined ? slot(0, 0, 70, 44) : s[k] === 'nil' ? none() : sign(s[k], c), k];
const list = (k, c, label = k, step) => [label, s => s[k]?.length ? row(s[k], c, step) : slot(0, 0, 70, 44), k];
// cảnh chỉ gồm các giá trị: vals('chương-bước', 'a b c')
const HUE = [C.amber, C.sage, C.peach, C.lav, C.cream, C.stone];
const vals = (name, keys, o) => stage(name, keys.split(' ').map((k, i) => val(k, HUE[i])), o);

/* Chuyển qua lại giữa vài trường hợp, mỗi trường hợp một cảnh. tabs: [{name, s: trạng thái cho cảnh, o: 'in ra', n: 'giải thích'}] */
VIZ.tabs = (el, c) => {
  const lines = Math.max(0, ...c.tabs.map(t => t.o ? t.o.split('\n').length : 0));
  const paint = live(lay(el, c, bar(pick('m', c.tabs.map(t => t.name))) + NOTE + (lines ? `<div class="console" style="--n:${lines}" aria-label="Kết quả"></div>` : '')), SCENES[c.key].vb);
  let was;
  const show = i => {
    const t = c.tabs[i]; press(el, 'm', i); paint(...SCENES[c.key](t.s, k => !!was && was[k] !== t.s[k], i)); was = t.s;
    $(el, '.note').innerHTML = inline(t.n); if (lines) $(el, '.console').textContent = t.o || '(không in gì)';
  };
  el.querySelectorAll('[data-m]').forEach(b => b.onclick = () => show(+b.dataset.m));
  show(0);
};

// bảng ba cột có số chương: table('Cột 1|Cột 2', [[ô, ô, số chương, '<mã>-<bước>'], …])
const table = (head, rows) => `<div class="wrap"><table class="stack"><thead><tr>${[...head.split('|'), 'Chương'].map(h => `<th>${h}</th>`).join('')}</tr></thead><tbody>${rows.map(([a, b, n, to]) => `<tr><td>${a}</td><td>${b}</td><td>${chap(n, to)}</td></tr>`).join('')}</tbody></table></div>`;
