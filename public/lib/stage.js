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
    if (INFO.strict) tell(el, t.alt || stateSay(t.s));
  };
  el.querySelectorAll('[data-m]').forEach(b => b.onclick = () => show(+b.dataset.m));
  show(0);
};

// bảng hai cột, thêm cột số chương nếu dòng có: table('Cột 1|Cột 2', [[ô, ô, số chương, '<mã>-<bước>'], …]). Đầu bảng ghi sẵn chữ Chương hay không đều được
const table = (head, rows) => { const cols = head.split('|').filter(h => h !== 'Chương'), no = rows[0].length > 2;
  return `<div class="wrap"><table class="stack"><thead><tr>${[...cols, ...(no ? ['Chương'] : [])].map(h => `<th scope="col">${h}</th>`).join('')}</tr></thead><tbody>${rows.map(([a, b, n, to]) => `<tr><th scope="row">${a}</th><td>${b}</td>${no ? `<td>${chap(n, to)}</td>` : ''}</tr>`).join('')}</tbody></table></div>`; };

/* Ảnh chụp thật từ simulator (tools/shots.mjs tạo ra), đặt trong khung điện thoại.
   crop chọn phần cần xem của màn hình 402 × 874: mid giữa, top nửa trên, low nửa dưới, full cả màn hình */
const CROP = { mid: [262, 350], top: [0, 480], low: [394, 480], full: [0, 874] };
const shotOf = (names, crop = 'mid') => { const [y, h] = CROP[crop], gap = 46, all = names.length * 402 + (names.length - 1) * gap, round = crop === 'full' ? 56 : 34;
  return names.map((n, i) => `<g transform="translate(${i * (402 + gap) - all / 2} ${-h / 2})"><clipPath id="c-${n}"><rect width="402" height="${h}" rx="${round}"/></clipPath><rect class="bezel" x="-9" y="-9" width="420" height="${h + 18}" rx="${round + 9}"/><g clip-path="url(#c-${n})"><rect width="402" height="${h}" fill="#fff"/><image href="shots/${n}.webp" y="${-y}" width="402" height="874" preserveAspectRatio="none"/></g></g>`).join(''); };
const shotBox = (n, crop = 'mid') => { const h = CROP[crop][1] + 40, w = Math.max(n * 402 + (n - 1) * 46 + 60, h * 1.3); return `${-w / 2} ${-h / 2} ${w} ${h}`; };

/* Đổi một chỗ trong code, xem màn hình đổi theo. tabs: [{ name, n: giải thích, code: đoạn đầy đủ, shot }] */
VIZ.shots = (el, c) => {
  const paint = live(lay(el, c, bar(pick('m', c.tabs.map(t => t.name))) + NOTE), shotBox(1, c.crop));
  // code của nút đang chọn nằm cuối bài, trên dòng nguồn; tô những dòng khác nhau giữa các nút
  const all = c.tabs.map(t => t.code.code.split('\n')), same = f => { let k = 0; while (all.every(x => f(x, k) !== undefined && f(x, k) === f(all[0], k))) k++; return k; };
  const head = same((x, k) => x[k]), tail = Math.min(same((x, k) => x[x.length - 1 - k]), ...all.map(x => x.length - head)), fig = document.createElement('div');
  const text = document.querySelector('.step .text'), last = text?.lastElementChild; if (text) last?.textContent.startsWith('Nguồn:') ? last.before(fig) : text.append(fig);
  const show = i => { press(el, 'm', i); paint(shotOf([c.tabs[i].shot], c.crop)); $(el, '.note').innerHTML = inline(c.tabs[i].n);
    fig.innerHTML = renderCode(c.tabs[i].code); fig.querySelectorAll('.ln').forEach((x, k) => x.classList.toggle('on', k >= head && k < all[i].length - tail)); };
  el.querySelectorAll('[data-m]').forEach(b => b.onclick = () => show(+b.dataset.m));
  c.tabs.forEach(t => { if (typeof Image !== 'undefined') new Image().src = `shots/${t.shot}.webp`; });   // nạp sẵn để bấm là đổi ngay
  show(0);
};
// v: turns('Tên', 'mid', x => ui`…${x}…`, [['nút', 'chỗ thay vào code', 'giải thích'], …])
const turns = (title, crop, make, list) => ['shots', { title, crop, tabs: list.map(([name, x, n]) => ({ name, n, code: make(x) })) }];
// gọi sau khi mọi phần đã nạp: đặt tên ảnh theo bước, và lấy ảnh làm hình cho bước nào chưa có hình riêng
const shotScenes = () => COURSE.forEach(p => p.chapters.forEach(c => c.steps.forEach((s, i) => {
  const key = `${c.id}-${i + 1}`, mine = s.v ? [] : s.d.filter(d => d.shot);
  if (s.v) s.d.forEach(d => { if (d.shot) d.shot = 0; });   // bước đã có mô phỏng thì đoạn trong bài không cần ảnh
  mine.forEach((d, k) => d.shot = key + (k ? 'bcdef'[k - 1] : ''));
  if (s.v?.[0] === 'shots') s.v[1].tabs.forEach((t, k) => t.shot = t.code.shot = `${key}-${k + 1}`);
  else if (!s.v && !SCENES[key] && mine.length) SCENES[key] = () => scene(shotOf(mine.map(d => d.shot), s.crop || mine[0].crop), shotBox(mine.length, s.crop || mine[0].crop));
})));
