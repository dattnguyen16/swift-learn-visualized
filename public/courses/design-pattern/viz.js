// Mô phỏng riêng của khoá Design pattern: ai biết ai, đổi một yêu cầu thì đụng những tệp nào, lớp bọc, máy trạng thái, cây, hoàn tác.
// Sơ đồ có gói tin chạy trên dây và sơ đồ trao đổi theo thời gian nằm ở lib/net.js.

/* Hình của khoá. Hình nào cũng đứng ở gốc toạ độ của bệ */
Object.assign(DEV, {
  // phần giữ dữ liệu và xử lý cho một màn hình
  brain: c => box(-24, -16, 0, 48, 32, 32, c || C.lav) + on('L', 0, 16, 0, [[-6, 0], [8, 1], [0, 2]].map(([x, i]) => `<path d="M-16 ${-25 + i * 9}h32" stroke="${OL}" stroke-width="1.800" stroke-linecap="round"/><circle cx="${x}" cy="${-25 + i * 9}" r="3.400" fill="#fffaf5" stroke="${OL}" stroke-width="1.400"/>`).join('')),
  // protocol là ổ cắm, kiểu cụ thể là phích cắm
  socket: c => box(-23, -5, 0, 46, 10, 48, c || C.cream, { r: 5 }) + on('L', 0, 5, 0, `<rect x="-16" y="-40" width="32" height="32" rx="11" fill="#fff" stroke="${OL}" stroke-width="1.600"/><circle cx="-6.500" cy="-24" r="3.600" fill="${OL}"/><circle cx="6.500" cy="-24" r="3.600" fill="${OL}"/>`),
  plug: c => box(-18, -14, 0, 36, 28, 22, c || C.sage) + `<path d="M-8-22v-20M8-20v-20" stroke="${OL}" stroke-width="7.500" stroke-linecap="round"/><path d="M-8-22v-20M8-20v-20" stroke="#e9e0d8" stroke-width="4.200" stroke-linecap="round"/>`,
  // bản giả để test: cũng là một phích cắm, nhưng đeo mặt nạ
  fake: () => box(-17, -17, 0, 34, 34, 30, C.cream) + on('L', 0, 17, 0, `<path d="M-13-24q13-6 26 0q1 16-13 19q-14-3-13-19z" fill="${C.amber}" stroke="${OL}" stroke-width="1.500" stroke-linejoin="round"/><path d="M-8-17q3-3 6 0M2-17q3-3 6 0M-4-10q4 3 8 0" fill="none" stroke="${OL}" stroke-width="1.800" stroke-linecap="round"/>`),
  sdk: s => zoom(.86, chip(typeof s === 'string' && s[0] !== '#' ? s : 'SDK')),
  safe: () => box(-21, -17, 0, 42, 34, 40, C.steel, { r: 4 }) + on('L', 0, 17, 0, `<rect x="-15" y="-34" width="30" height="28" rx="3" fill="${lite(C.steel, .45)}" stroke="${OL}" stroke-width="1.300"/><circle cy="-20" r="7" fill="${C.amber}" stroke="${OL}" stroke-width="1.500"/><path d="M0-25v10M-5-20h10" stroke="${OL}" stroke-width="1.800" stroke-linecap="round"/>`),
  check: () => box(-18, -4, 0, 36, 8, 48, '#fffaf5') + on('L', 0, 4, 0, [0, 1, 2].map(i => `<path d="M-12 ${-34 + i * 12}l3 3.500 5-7" fill="none" stroke="#4f9a5b" stroke-width="2.600" stroke-linecap="round" stroke-linejoin="round"/><path d="M1 ${-34 + i * 12}h11" stroke="${OL}" stroke-width="2.200" stroke-linecap="round"/>`).join('')),
  desk: () => at(0, -12, 0, clerk()) + box(-30, 2, 0, 60, 16, 22, C.coral) + box(-33, -1, 22, 66, 22, 4, C.cream) + at(18, 8, 26, zoom(.36, bell())),
  guest: c => pawn(c || C.coral),
  // giường ngủ, dùng cho phòng khách sạn
  bed: c => box(-25, -15, 0, 50, 30, 9, '#b9825f') + box(-23, -13, 9, 46, 26, 7, '#fffaf5') + box(-21, -10, 16, 11, 20, 5, '#ffffff') + box(-6, -13, 16, 29, 26, 3, c || C.coral),
  works: c => cyl(-15, -6, 26, 4.500, 20, C.steel) + cyl(-4, -10, 26, 4.500, 14, C.steel) + box(-26, -17, 0, 52, 34, 26, c || C.peach) + on('L', 0, 17, 0, `<rect x="-20" y="-18" width="17" height="18" rx="1.500" fill="#7a4632"/><rect x="4" y="-19" width="7" height="8" fill="${lite(C.lav, .4)}" stroke="${OL}"/><rect x="14" y="-19" width="7" height="8" fill="${lite(C.lav, .4)}" stroke="${OL}"/>`),
  horn: () => box(-5, -5, 0, 10, 10, 26, C.steel) + `<path d="M-22-40h12l24-14v40l-24-14h-12z" fill="${C.coral}" stroke="${OL}" stroke-width="1.600" stroke-linejoin="round"/><path d="M-10-40v12" stroke="${OL}" stroke-width="1.500"/><path d="M21-44q6 10 0 20M28-49q9 15 0 30" fill="none" stroke="${C.amber}" stroke-width="3" stroke-linecap="round"/>`,
  // cột chỉ đường
  post: () => `<path d="M0 0v-62" stroke="${OL}" stroke-width="6" stroke-linecap="round"/><path d="M0 0v-62" stroke="#b9825f" stroke-width="3" stroke-linecap="round"/><path d="M-10-60h30l9 8-9 8h-30z" fill="${C.amber}" stroke="${OL}" stroke-width="1.600" stroke-linejoin="round"/><path d="M10-38h-30l-9 8 9 8h30z" fill="${C.sage}" stroke="${OL}" stroke-width="1.600" stroke-linejoin="round"/>`,
  // máy tính tiền
  calc: c => box(-17, -6, 0, 34, 12, 48, c || C.dark, { r: 4 }) + on('L', 0, 6, 0, `<rect x="-12" y="-43" width="24" height="11" rx="2" fill="${lite(C.sage, .3)}"/>${[0, 1, 2].map(r => [0, 1, 2].map(k => `<rect x="${-12 + k * 9}" y="${-28 + r * 8}" width="6" height="5.500" rx="1.200" fill="${k === 2 ? C.coral : '#f3e6db'}"/>`).join('')).join('')}`),
  // một tệp code
  sheet: c => box(-18, -4, 0, 36, 8, 48, c || '#fffaf5') + on('L', 0, 4, 0, [[0, 14, C.coral], [4, 18, C.sage], [4, 12, C.lav], [0, 8, C.coral]].map(([x, w, k], i) => `<path d="M${-12 + x} ${-38 + i * 9}h${w}" stroke="${k}" stroke-width="3.600" stroke-linecap="round"/>`).join('')),
  mail: () => box(-22, -4, 0, 44, 8, 30, '#fffaf5') + on('L', 0, 4, 0, `<path d="M-21-28L0-13L21-28" fill="none" stroke="${C.coral}" stroke-width="2.600" stroke-linejoin="round"/>`),
  // lớp bọc là một hộp có dây buộc
  wrap: c => box(-20, -20, 0, 40, 40, 28, c || C.lav) + on('L', 0, 20, 0, `<path d="M0-28v28" stroke="#fffaf5" stroke-width="6"/>`) + on('R', 20, 0, 0, `<path d="M0-28v28" stroke="#fffaf5" stroke-width="6"/>`) + on('T', 0, 0, 28, `<path d="M0-20v40M-20 0h40" stroke="#fffaf5" stroke-width="6"/>`),
  crate: c => crate(undefined, c || C.peach),
  list: () => box(-21, -4, 0, 42, 8, 52, '#fffaf5') + on('L', 0, 4, 0, [C.coral, C.sage, C.amber].map((c, i) => `<rect x="-16" y="${-46 + i * 14}" width="32" height="11" rx="2.500" fill="${lite(c, .55)}"/><circle cx="-10" cy="${-40.5 + i * 14}" r="3" fill="${c}"/>`).join(''))
});
Object.assign(KIT, { man: ['phone', 'Màn hình'], view: ['phone', 'View'], vm: ['brain', 'ViewModel'], ctrl: ['brain', 'Controller', C.coral], model: ['sheet', 'Model'], o: ['socket', 'Protocol'], that: ['plug', 'Bản thật'], gia: ['fake', 'Bản giả'], sdk: ['sdk', 'SDK ngoài'], kho: ['store', 'Kho dữ liệu'], ket: ['safe', 'Keychain'], test: ['check', 'Test'], quay: ['desk', 'Lễ tân'], khach: ['guest', 'Khách'], phong: ['bed', 'Phòng'], xuong: ['works', 'Factory'], loa: ['horn', 'Nơi phát tin'], chi: ['post', 'Coordinator'], luat: ['calc', 'Cách tính giá'], tep: ['sheet', 'Tệp'], thu: ['mail', 'Email'], boc: ['wrap', 'Lớp bọc'], hop: ['crate', 'Object'], ds: ['list', 'Danh sách'] });
LOOK.goal = () => zoom(.8, DEV.bed(C.sage));
LOOK.lane = n => zoom(.62, /[Mm]àn|View|App/.test(n) ? DEV.phone() : /[Ss]erver/.test(n) ? DEV.server() : DEV.brain());

/* Mũi tên từ bệ A tới bệ B, dừng ở mép bệ. kind: > gọi hoặc giữ, ~ làm theo protocol, ! mối nối đang gây hại, % giữ yếu (weak) */
const inPad = ([X, Y], [w, d], g, x, y) => [0, 8, 16, PH].some(h => { const u = (x - X) / .866, v = (y - Y - h) / .5; return Math.abs(u + v) / 2 < w / 2 + g && Math.abs(v - u) / 2 < d / 2 + g; });
const INKS = { '>': [C.coral, ''], '~': ['#6f9f7c', '9 7'], '!': [C.red, ''], '%': ['#8e837c', '2 8'] };
const arrowOf = (A, B, size, kind, side = 0) => {
  const dx = B[0] - A[0], dy = B[1] - A[1], L = Math.hypot(dx, dy) || 1, u = [dx / L, dy / L], tall = Math.abs(u[0]) < .3, flat = Math.abs(u[1]) < .3;
  // mũi tên gần thẳng đứng thì đi lệch sang bên, không thì vật đứng trên bệ dưới che mất
  const o = tall ? [Math.min(size[0] * .4, 40) * (side && dy < 0 ? -1 : 1), 0] : [-u[1] * side * 11, u[0] * side * 11], go = t => [A[0] + dx * t + o[0], A[1] + 10 + dy * t + o[1]];
  let a = 0, b = 1; while (a < .48 && inPad(A, size, 3, ...go(a))) a += .01; while (b > .52 && inPad(B, size, 6, ...go(b))) b -= .01;
  const s = go(a), e = go(b), t = [e[0] - u[0] * 13, e[1] - u[1] * 13], n = [-u[1] * 8, u[0] * 8], [col, dash] = INKS[kind], f = p => p.map(r1).join(' '), part = side && !tall && !flat ? .28 : .5, mid = [s[0] + (e[0] - s[0]) * part, s[1] + (e[1] - s[1]) * part];
  // nhãn đứng cạnh mũi tên thẳng đứng, đứng trên mũi tên nằm ngang, còn mũi tên chéo thì đủ dài để nằm giữa. Hai mũi tên chéo ngược chiều nhau thì nhãn nào nằm gần gốc mũi tên đó
  const label = w => { const X = tall ? mid[0] + Math.sign(o[0]) * (w / 2 + 9) : mid[0], Y = flat ? mid[1] + (side && o[1] > 0 ? 24 : -24) : mid[1], far = 300 - w / 2; return [Math.max(-far, Math.min(far, X)), Y]; };
  return { label, line: `<path d="M${f(s)}L${f(t)}" stroke="${col}" stroke-width="4.400" stroke-linecap="round" ${dash ? `stroke-dasharray="${dash}"` : ''}/><path d="M${f(e)}L${f([t[0] + n[0], t[1] + n[1]])}L${f([t[0] - n[0], t[1] - n[1]])}Z" fill="${col}" stroke="${col}" stroke-width="2" stroke-linejoin="round"/>` };
};
const edgesOf = s => s.split(';').map(x => x.trim()).filter(Boolean).map(x => { const [, a, k, b, t] = x.match(/^(\w+)([>~!%])(\w+)\s*(.*)$/); return { a, k, b, t }; });

/* Sơ đồ ai biết ai. Mũi tên đi từ phần đang biết tới phần được biết.
   deps('Tên', 'man o / . api', [[lời, 'man>o gọi; api~o làm theo', { hot, dim, tag, kv, name, o }], …]) đi từng bước, hoặc { 'tên nút': khung hoặc [khung, …] } */
const depDraw = (c, f) => {
  const at_ = k => c.nodes[k].slice(0, 2), E = edgesOf(f.e), hot = (f.hot || '').split(' '), dim = (f.dim || '').split(' '), gone = (f.gone || '').split(' ');
  const L = E.map(x => ({ ...x, ...arrowOf(at_(x.a), at_(x.b), c.size, x.k, E.some(y => y.a === x.b && y.b === x.a) ? 1 : 0) }));
  return gone.filter(k => c.nodes[k]).map(k => ghost(slot(0, 0, c.size[0] - 8, c.size[1] - 8), .6).replace('fill="#fff"', 'fill="none"').replace('<g ', `<g transform="translate(${at_(k).join(' ')})" `)).join('') + L.map(x => x.line).join('') +
    pads(...Object.entries(c.nodes).filter(([k]) => !gone.includes(k)).map(([k, [X, Y, kind, label, col]]) => pad(X, Y, ...c.size, f.name?.[k] || label, dim.includes(k) ? ghost(DEV[kind](c.nodes[k].tint).replace(/<text[\s\S]*?<\/text>/g, ''), .3) : DEV[kind](c.nodes[k].tint), { hot: hot.includes(k), c: col }))) +
    L.filter(x => x.t).map(x => { const k = K() * .8, [X, Y] = x.label(pillW(x.t, {}) * k); return `<g transform="translate(${r1(X)} ${r1(Y)})">${pill(x.t, { k: .8, c: x.k === '!' ? 'bad' : x.k === '~' ? 'fin' : x.k === '%' ? 'idle' : 'act' })}</g>`; }).join('') +
    Object.entries(f.tag || {}).map(([k, s]) => { const [X, Y] = at_(k), t = [s].flat(); return tag(X, Y - 74, t[0], { c: t[1] || 'amber' }); }).join('');
};
const depSay = (c, f) => { const nm = k => f.name?.[k] || c.nodes[k][3], gone = (f.gone || '').split(' '), V = { '>': 'biết', '~': 'làm theo', '!': 'dính chặt vào', '%': 'giữ yếu' };
  return `Sơ đồ gồm ${Object.keys(c.nodes).filter(k => !gone.includes(k)).map(nm).join(', ')}. ${edgesOf(f.e).map(x => `${nm(x.a)} ${V[x.k]} ${nm(x.b)}${x.t ? ` (${x.t})` : ''}`).join(', ') || 'Chưa phần nào biết phần nào'}.${(f.hot || '').trim() ? ` Đang nói tới ${f.hot.split(' ').map(nm).join(', ')}.` : ''}` + Object.entries(f.tag || {}).map(([k, s]) => ` ${nm(k)}: ${[s].flat()[0]}.`).join(''); };
VIZ.deps = (el, c) => {
  const modes = c.modes, all = modes.flatMap(m => m.frames), lines = Math.max(0, ...all.map(f => f.o ? f.o.split('\n').length : 0)), hasKv = all.some(f => f.kv), many = all.length > modes.length;
  const paint = live(lay(el, c, (modes.length > 1 ? bar(pick('m', modes.map(m => m.name))) : '') + NOTE + (hasKv ? '<div class="facts"></div>' : '') + (lines ? `<div class="console" style="--n:${lines}" aria-label="Kết quả"></div>` : '') + (many ? STEPS : '')), NETBOX);
  const draw = f => { paint(depDraw(c, f)); tell(el, depSay(c, f)); $(el, '.note').innerHTML = inline(f.n); if (hasKv) $(el, '.facts').innerHTML = kv(f.kv || []); if (lines) $(el, '.console').textContent = f.o || '…'; };
  const start = i => { if (modes.length > 1) press(el, 'm', i); many ? walk(el, modes[i].frames, draw) : draw(modes[i].frames[0]); };
  el.querySelectorAll('[data-m]').forEach(b => b.onclick = () => start(+b.dataset.m)); start(0);
};
const depFrame = ([n, e = '', x = {}]) => ({ n, e, ...x });
// lưới hai hàng thì kéo hai hàng ra xa thêm một chút, để mũi tên và nhãn nằm lọt ở giữa
const depGrid = (rows, map) => { const c = gridOf(rows, '', map), R = rows.split('/').map(r => r.trim().split(/\s+/)), n = Math.max(...R.map(r => r.length)); if (R.length === 2) Object.values(c.nodes).forEach(p => p[1] = Math.round(p[1] * 1.15));
  // hai bệ đứng cạnh nhau mà khít quá thì mũi tên nằm ngang không còn lối đi
  if (n > 2 && R.length > 1) c.size = c.size.map(x => Math.round(x * .86)); return c; };
const deps = (title, rows, frames, o = {}) => { const c = depGrid(rows, o.map), list = Array.isArray(frames) ? { '': frames } : frames, all = Object.values(list).flat(2).filter(s => typeof s === 'string').join(' ');
  return ['deps', { title, hint: /\w~\w/.test(all) ? 'Mũi tên liền là gọi hoặc giữ, mũi tên đứt là làm theo protocol.' : /\w%\w/.test(all) ? 'Mũi tên liền là giữ chặt, mũi tên chấm là giữ yếu (weak).' : undefined, ...c, ...o, modes: Object.entries(list).map(([name, f]) => ({ name, frames: (Array.isArray(f[0]) ? f : [f]).map(depFrame) })) }]; };
const depStill = (rows, e, x = {}, o) => { const c = depGrid(rows, o), f = depFrame(['', e, x]); return pic(depSay(c, f), () => scene(depDraw(c, f), NETBOX)); };

/* Đổi một yêu cầu thì phải sửa những tệp nào.
   ripple('Tên', ['yêu cầu', …], { 'cách viết': ['TệpA TệpB TệpC', ['0 2', '1 +2'], ['lời cho yêu cầu 1', …]], … }). Số là tệp phải sửa, +số là tệp viết thêm */
VIZ.ripple = (el, c) => {
  const modes = Object.keys(c.plans), unit = (c.unit || 'Tệp').toLowerCase(); let m = 0, k = 0;
  const paint = live(lay(el, c, (modes.length > 1 ? bar(pick('m', modes)) : '') + bar(pick('k', c.asks)) + NOTE + '<div class="facts"></div>'), VB);
  const draw = () => {
    const [names, hits, say_] = c.plans[modes[m]], files = names.split(' ').map(x => x.replaceAll('_', ' ')), H = hits[k].split(/\s+/).filter(Boolean), edit = H.filter(x => x[0] !== '+').map(Number), add = H.filter(x => x[0] === '+').map(Number), extra = new Set(hits.join(' ').split(/\s+/).filter(x => x[0] === '+').map(Number));
    if (modes.length > 1) press(el, 'm', m); press(el, 'k', k);
    paint(plan(files.map((f, i) => { const on_ = edit.includes(i), new_ = add.includes(i), off = extra.has(i) && !new_;
      return [f, off ? slot(0, 0, 60, 40) : DEV.sheet(on_ ? lite(C.red, .62) : new_ ? lite(C.sage, .5) : undefined) + (on_ ? `<g transform="translate(0 -70)">${pill('phải sửa', { c: 'bad', k: .82 })}</g>` : new_ ? `<g transform="translate(0 -70)">${pill('viết thêm', { c: 'fin', k: .82 })}</g>` : ''), on_ || new_ ? 'x' : '']; }), {}, {}, () => true));
    $(el, '.note').innerHTML = inline(say_[k]); $(el, '.facts').innerHTML = kv([[`${c.unit || 'Tệp'} phải sửa`, edit.length, edit.length > 1], [`${c.unit || 'Tệp'} viết thêm`, add.length]]);
    tell(el, `${modes.length > 1 ? `Cách viết “${modes[m]}”. ` : ''}Khi ${c.asks[k].toLowerCase()}: ${edit.length ? `phải sửa ${edit.map(i => files[i]).join(', ')}` : `không phải sửa ${unit} nào`}${add.length ? `, viết thêm ${add.map(i => files[i]).join(', ')}` : ''}. Có ${files.length - (extra.size - add.length)} ${unit} tất cả.`);
  };
  el.querySelectorAll('[data-m]').forEach(b => b.onclick = () => { m = +b.dataset.m; draw(); }); el.querySelectorAll('[data-k]').forEach(b => b.onclick = () => { k = +b.dataset.k; draw(); }); draw();
};
// unit: tên gọi khác khi thứ bị sửa không phải là tệp, ví dụ 'Phần'
const ripple = (title, asks, plans, hint, unit) => ['ripple', { title, asks, plans, hint, unit }];

/* Mỗi tệp là một cột, cao theo số dòng code. lines('Tên', [[lời, 'BookingVC 900 coral; Price 80 sage', kv], …]) */
VIZ.lines = (el, c) => {
  const all = c.frames.map(f => f[1].split(';').map(s => s.trim().split(/\s+/)).map(([n, x, col]) => [n.replaceAll('_', ' '), +x, C[col] || C.peach])), top = Math.max(...all.flat().map(x => x[1])), many = all.length > 1, hasKv = c.frames.some(f => f[2]);
  const paint = live(lay(el, c, NOTE + (hasKv ? '<div class="facts"></div>' : '') + (many ? STEPS : '')), '-306 -226 612 422');
  const draw = ({ i }) => {
    const F = all[i], was = Object.fromEntries((all[i - 1] || []).map(x => [x[0], x[1]]));
    paint(plan(F.map(([n, x, col]) => { const h = Math.max(4, 108 * x / top); return [n, box(-17, -17, 0, 34, 34, h, col) + `<g transform="translate(0 ${r1(-h - 32)})">${pill(`${x} dòng`, { k: .84, c: i && was[n] !== x ? 'act' : undefined })}</g>`, i && was[n] !== x ? 'x' : '']; }), {}, {}, () => true));
    $(el, '.note').innerHTML = inline(c.frames[i][0]); if (hasKv) $(el, '.facts').innerHTML = kv(c.frames[i][2] || []);
    tell(el, `Mỗi cột là một tệp, cao theo số dòng: ${F.map(([n, x]) => `${n} ${x} dòng`).join(', ')}.`);
  };
  many ? walk(el, c.frames.map((_, i) => ({ i })), draw) : draw({ i: 0 });
};
const lines = (title, frames, hint) => ['lines', { title, frames, hint }];

/* Bật tắt từng lớp bọc quanh lời gọi. layers: mã các lớp trên lưới, out: (...bật) => ({ n: lời, o: 'in ra', kv }) */
VIZ.wraps = (el, c) => {
  const g = gridOf(c.rows, c.links), on_ = c.start || c.layers.map(() => true), rows = Math.max(...Array.from({ length: 2 ** c.layers.length }, (_, b) => c.out(...c.layers.map((_, i) => !!(b >> i & 1))).o.split('\n').length));
  const paint = live(lay(el, c, bar(c.layers.map((k, i) => `<button type="button" data-w="${i}">${esc(g.nodes[k][3])}</button>`).join('')) + NOTE + '<div class="facts"></div>' + `<div class="console" style="--n:${rows}" aria-label="Kết quả"></div>`), NETBOX);
  const draw = () => {
    const r = c.out(...on_), off = c.layers.filter((_, i) => !on_[i]); el.querySelectorAll('[data-w]').forEach((b, i) => b.setAttribute('aria-pressed', on_[i]));
    paint(...netDraw(g, { p: [], dim: off.join(' '), hot: c.layers.filter((_, i) => on_[i]).join(' '), run: g.links.map(l => [l].flat()[0]) }));
    $(el, '.note').innerHTML = inline(r.n); $(el, '.facts').innerHTML = kv(r.kv || []); $(el, '.console').textContent = r.o;
    tell(el, `Lời gọi đi lần lượt qua ${Object.keys(g.nodes).map(k => g.nodes[k][3] + (off.includes(k) ? ' (đang tắt)' : '')).join(', ')}.`);
  };
  el.querySelectorAll('[data-w]').forEach(b => b.onclick = () => { on_[+b.dataset.w] = !on_[+b.dataset.w]; draw(); }); draw();
};

/* Máy trạng thái, bấm việc nào thì đơn chuyển theo việc đó, việc không hợp lệ thì bị từ chối.
   fsm('Tên', { mã: [X, Y, 'Nhãn', màu] }, 'từ việc tới; …', { việc: 'Nút' }, { 'từ việc': 'lời' }, (trạng thái, việc) => 'lời từ chối', vật) */
VIZ.fsm = (el, c) => {
  const T = Object.fromEntries(c.go.split(';').map(s => s.trim().split(/\s+/)).map(([a, e, b]) => [`${a} ${e}`, b])), size = c.size || [118, 90], ids = Object.keys(c.at), E = Object.keys(c.events); let now = ids[0], path = [now];
  const paint = live(lay(el, c, bar(E.map(e => `<button type="button" data-e="${e}">${esc(c.events[e])}</button>`).join('') + '<button type="button" class="back z">Đơn mới</button>') + NOTE + '<div class="facts"></div>'), NETBOX), nm = k => c.at[k][2];
  const pairs = [...new Set(Object.entries(T).map(([k, b]) => `${k.split(' ')[0]} ${b}`))].map(s => s.split(' ')).filter(([a, b]) => a !== b);
  const draw = (say_, bad) => {
    paint(pairs.map(([a, b]) => arrowOf(c.at[a], c.at[b], size, a === now ? '>' : '%', pairs.some(([x, y]) => x === b && y === a) ? 1 : 0).line).join('') + pads(...ids.map(k => pad(c.at[k][0], c.at[k][1], ...size, nm(k), '', { hot: k === now, c: c.at[k][3] }))), [item('don', spot(c.at[now], 8, -6), (c.token || (() => card('', C.amber)))() + (bad ? mark(false, -62) : ''))]);
    $(el, '.note').innerHTML = (bad ? '<span class="no">Không được.</span> ' : '') + inline(say_); $(el, '.facts').innerHTML = kv([['Đang ở', nm(now), 1], ['Đường đã đi', path.map(nm).join(' → ')]]);
    tell(el, `Đơn đang ở trạng thái ${nm(now)}${bad ? ', vừa bị từ chối một việc' : ''}. Từ đây bấm được: ${E.filter(e => T[`${now} ${e}`]).map(e => c.events[e]).join(', ') || 'không việc nào nữa'}. Đường đã đi: ${path.map(nm).join(', ')}.`);
  };
  el.querySelectorAll('[data-e]').forEach(b => b.onclick = () => { const e = b.dataset.e, to_ = T[`${now} ${e}`]; if (!to_) return draw(c.no(nm(now), c.events[e]), 1); const s = c.say[`${now} ${e}`]; now = to_; if (path.at(-1) !== now) path.push(now); draw(s); });
  $(el, '.z').onclick = () => { now = ids[0]; path = [now]; draw(c.first); }; draw(c.first);
};
const fsm = (title, first, at_, go, events, say_, no, o) => ['fsm', { title, first, at: at_, go, events, say: say_, no, ...o }];

/* Cây tính từ dưới lên (tới bốn tầng, icons: [hình nút có con, hình nút lá]). Mỗi nút là ['Nhãn', số] hoặc ['Nhãn', [nút con, …]]. Bấm chọn hỏi nút nào */
VIZ.tree = (el, c) => {
  const N = [], put = (t, d) => { const me = { n: t[0], v: Array.isArray(t[1]) ? null : t[1], d, kids: [] }; N.push(me); if (Array.isArray(t[1])) me.kids = t[1].map(x => put(x, d + 1)); return me; }, root = put(c.tree, 0), leaves = N.filter(x => !x.kids.length), deep_ = Math.max(...N.map(x => x.d));
  const gap = Math.min(150, 520 / Math.max(leaves.length, 1)), size = [Math.min(100, gap * .62), Math.min(76, gap * .48)], pic_ = c.icons || [() => DEV.wrap(C.lav), DEV.bed]; leaves.forEach((x, i) => x.X = (i - (leaves.length - 1) / 2) * gap); [...N].reverse().forEach(x => { if (x.kids.length) x.X = (x.kids[0].X + x.kids.at(-1).X) / 2; x.Y = -116 + x.d * [168, 168, 112, 84][Math.min(deep_, 3)]; });
  const ask = N.filter(x => c.ask.includes(x.n)), fmt = c.fmt || String, paint = live(lay(el, c, bar(pick('m', ask.map(x => `Hỏi ${x.n}`))) + NOTE + STEPS), '-306 -196 612 392');
  const run = t => { const F = []; const go = (x, known) => { if (!x.kids.length) { F.push({ at: x, known: known = { ...known, [x.n]: x.v }, n: c.leaf(x.n, fmt(x.v)) }); return [x.v, known]; } F.push({ at: x, known, n: c.node(x.n, x.kids.length) }); let sum = 0; for (const k of x.kids) { const [v, k2] = go(k, known); sum += v; known = k2; } F.push({ at: x, known: known = { ...known, [x.n]: sum }, n: c.done(x.n, fmt(sum)) }); return [sum, known]; }; go(t, {}); return F; };
  const start = i => { press(el, 'm', i); walk(el, run(ask[i]), f => {
    paint(N.flatMap(x => x.kids.map(k => rod([x.X, x.Y], [k.X, k.Y]))).join('') + pads(...N.map(x => pad(x.X, x.Y, ...size, x.n, zoom(deep_ > 2 ? .6 : .72, pic_[x.kids.length ? 0 : 1]()), { hot: x === f.at }))) + N.filter(x => f.known[x.n] !== undefined).map(x => tag(x.X, x.Y - (deep_ > 2 ? 42 : 50), fmt(f.known[x.n]), { c: 'fin', k: .84 })).join(''));
    $(el, '.note').innerHTML = inline(f.n); tell(el, `Cây gồm ${N.map(x => x.kids.length ? `${x.n} chứa ${x.kids.map(k => k.n).join(', ')}` : '').filter(Boolean).join('; ')}. Đang hỏi ${f.at.n}. Đã biết: ${Object.entries(f.known).map(([k, v]) => `${k} ${fmt(v)}`).join(', ') || 'chưa có gì'}.`); }); };
  el.querySelectorAll('[data-m]').forEach(b => b.onclick = () => start(+b.dataset.m)); start(0);
};

/* Hai chồng hoàn tác và làm lại. acts: [['Nút', trạng thái => trạng thái mới]], show: trạng thái => chữ, keep: (nút, trạng thái cũ) => chữ ghi trong chồng */
VIZ.piles = (el, c) => {
  let s = c.start, done = [], undone = [];
  const paint = live(lay(el, c, bar(c.acts.map(([n], i) => `<button type="button" data-a="${i}">${esc(n)}</button>`).join('')) + bar('<button type="button" class="go">Hoàn tác</button><button type="button" class="back">Làm lại</button>') + NOTE), VB), pile = (list, col) => list.slice(-5).map((x, i) => at(0, 0, i * 11, key(x.t, col, 96, 44))).join('') || slot(0, 0, 90, 44);
  const draw = n => {
    paint(plan([['Đang hiện trên màn hình', sign(c.show(s), C.cream), 'x'], ['Chồng hoàn tác', pile(done, C.peach)], ['Chồng làm lại', pile(undone, C.lav)]], { rods: [[0, 1], [0, 2]] }, {}, () => true)); $(el, '.note').innerHTML = inline(n); $(el, '.go').disabled = !done.length; $(el, '.back').disabled = !undone.length;
    tell(el, `Màn hình đang hiện ${c.show(s)}. Chồng hoàn tác: ${done.map(x => x.t).join(', ') || 'trống'}. Chồng làm lại: ${undone.map(x => x.t).join(', ') || 'trống'}.`);
  };
  el.querySelectorAll('[data-a]').forEach(b => b.onclick = () => { const [n, f] = c.acts[+b.dataset.a], old = s; s = f(s); if (c.show(s) === c.show(old)) return draw(c.same || 'Việc này không làm đơn thay đổi nên không ghi vào chồng.'); const had = undone.length; done.push({ t: c.keep(n, c.show(old), c.show(s)), old, new_: s }); undone = []; draw(c.say.did(n) + (had ? ` ${c.say.cut}` : '')); });
  $(el, '.go').onclick = () => { const x = done.pop(); if (!x) return; undone.push(x); s = x.old; draw(c.say.undo(x.t)); }; $(el, '.back').onclick = () => { const x = undone.pop(); if (!x) return; done.push(x); s = x.new_; draw(c.say.redo(x.t)); }; draw(c.say.first);
};

/* Gửi action vào một reducer rồi xem state. Nhật ký được giữ lại nên lùi về từng lúc được.
   reducer('Tên', state đầu, { ma: ['Nhãn nút', s => s2] }, s => [[nhãn, chữ, màu, 1 nếu sáng]], (mã | '', trước, sau) => lời, { log: 'ma ma …', modes: { 'Tên': { ma: […] } } }).
   Có log thì bỏ các nút gửi và đi theo nhật ký đó. Có modes thì chạy cùng nhật ký qua nhiều reducer */
VIZ.reducer = (el, c) => {
  const modes = Object.keys(c.modes || {}), acts = () => modes.length ? c.modes[modes[m]] : c.acts; let m = 0, log = c.log ? c.log.split(' ') : [], i = 0;
  const paint = live(lay(el, c, (modes.length ? bar(pick('m', modes)) : '') + (c.log ? '' : bar(Object.entries(c.acts).map(([k, [n]]) => `<button type="button" data-a="${k}">${esc(n)}</button>`).join(''))) + NOTE + `<div class="console" style="--n:${c.lines || 4}" aria-label="Nhật ký action"></div>` + (c.log ? STEPS : bar('<button type="button" class="back">Lùi</button><button type="button" class="go">Bước tiếp</button>'))), VB);
  const run = n => log.slice(0, n).reduce((s, k) => acts()[k][1](s), c.start);
  const draw = () => {
    const s = run(i), was = run(Math.max(0, i - 1)), k = i ? log[i - 1] : '', defs = c.show(s), from = Math.max(0, Math.min(i - 1, log.length - (c.lines || 4)));
    if (modes.length) press(el, 'm', m);
    paint(plan(defs.map(([n, x, col, hot]) => [n, sign(x, col), hot ? 'x' : '']), { rods: [] }, {}, () => true));
    $(el, '.note').innerHTML = inline(c.say(k, was, s)); $(el, '.back').disabled = !i; $(el, '.go').disabled = i >= log.length; if (c.log) $(el, '.cnt').textContent = `${i} / ${log.length}`;
    $(el, '.console').textContent = log.slice(from, from + (c.lines || 4)).map((x, j) => `${from + j === i - 1 ? '>' : ' '} ${from + j + 1}. ${acts()[x][2] || x}`).join('\n') || c.none || '(chưa có action nào)';
    tell(el, `Đã chạy ${i} action${k ? `, gần nhất là ${acts()[k][2] || k}` : ''}${modes.length ? `, bằng ${modes[m]}` : ''}. State: ${defs.map(([n, x]) => `${n} là ${x}`).join(', ')}.`);
  };
  el.querySelectorAll('[data-m]').forEach(b => b.onclick = () => { m = +b.dataset.m; draw(); });
  el.querySelectorAll('[data-a]').forEach(b => b.onclick = () => { log = [...log.slice(0, i), b.dataset.a]; i++; draw(); });
  $(el, '.back').onclick = () => { i = Math.max(0, i - 1); draw(); }; $(el, '.go').onclick = () => { i = Math.min(log.length, i + 1); draw(); }; draw();
};
const reducer = (title, start, acts, show, say_, o = {}) => ['reducer', { title, start, acts, show, say: say_, ...o }];

/* Bốn vòng của Clean Architecture nhìn chếch từ trên xuống. Mỗi câu là một dòng code nằm ở vòng from và nhắc tới một tên ở vòng to (0 ngoài cùng, 3 trong cùng).
   rings('Tên', [['RefundRule.swift', 3, 'import SwiftData', 'SwiftData', 0, 'lời giải thích'], …]). Mũi tên đi vào trong hoặc cùng vòng thì được */
const RING = [['Frameworks', 186, C.stone], ['Adapters', 142, C.lav], ['Use cases', 98, C.sage], ['Entities', 52, C.amber]];
VIZ.rings = (el, c) => {
  let i = 0, got = []; const n = c.items.length, paint = live(lay(el, c, '<div class="ask"></div>'), VB), ask = $(el, '.ask');
  const where = (l, side) => l === 3 ? [side * 26, -20] : [side * (RING[l][1] + RING[l + 1][1]) / 2 * 1.2247, 36 - 18 * l];
  const cake = RING.map(([, r, col], l) => `<g transform="translate(0 ${58 - 18 * l})">${cyl(0, 0, 0, r, 18, deep(col, .06), lite(col, .45))}</g>`).join('') + RING.map(([name], l) => `<g transform="translate(0 ${[160, 111, 61, 8][l]})">${txt(name, 13.5)}</g>`).join('');
  const show = () => {
    const x = c.items[Math.min(i, n - 1)], g = got[i], over = i >= n, [file, from, , name, to] = x, ok = to >= from, [ax, ay] = where(from, -1), [bx, by] = where(to, 1), mx = (ax + bx) / 2, my = Math.min(ay, by) - 74, d = Math.hypot(bx - mx, by - my), [ux, uy] = [(bx - mx) / d, (by - my) / d], col = ok ? '#4f9a5b' : C.red;
    paint(cake, over ? [] : [['file', ax, ay, card('', C.cream) + tag(0, -128 - ay, file, { to: -40 })],
      ...(g ? [['line', 0, 0, `<path d="M${r1(ax + 14)} ${r1(ay - 26)}Q${r1(mx)} ${r1(my)} ${r1(bx - ux * 8)} ${r1(by - uy * 8)}" fill="none" stroke="${col}" stroke-width="4" stroke-linecap="round"/><path d="M${r1(bx)} ${r1(by)}L${r1(bx - ux * 15 - uy * 8)} ${r1(by - uy * 15 + ux * 8)}L${r1(bx - ux * 15 + uy * 8)} ${r1(by - uy * 15 - ux * 8)}Z" fill="${col}"/>`], ['name', bx, by + .5, tag(0, -168 - by, name, { to: -4, c: ok ? 'fin' : 'bad' })]] : [])]);
    tell(el, over ? `Đã xong ${n} câu, đúng ${got.filter(g => g.ok).length} câu.` : `Bốn vòng, ngoài cùng là Frameworks, rồi Adapters, Use cases, trong cùng là Entities. Tệp ${file} nằm ở vòng ${RING[from][0]}.${g ? ` Nó nhắc tới ${name} ở vòng ${RING[to][0]}, nên mũi tên ${to === from ? 'ở lại trong vòng đó' : ok ? 'đi vào trong' : 'đi ra ngoài, trái luật'}.` : ''}`);
  };
  const draw = () => {
    show();
    if (i >= n) { ask.innerHTML = `<p class="big">${got.filter(g => g.ok).length} trên ${n} đúng</p>` + bar('<button type="button" class="go">Chơi lại</button>'); $(el, '.go').onclick = () => { i = 0; got = []; draw(); }; return; }
    const [file, from, line, , to, why] = c.items[i], cnt = `<span class="cnt">Câu ${i + 1} trên ${n}</span>`;
    ask.innerHTML = `<div class="code"><pre><code>${codeLines(line)}</code></pre></div><p class="note" aria-live="polite">Dòng này có được nằm trong tệp ${esc(file)} không?</p>` + bar(`<button type="button" class="go" data-y="1">Được</button><button type="button" class="go" data-y="">Không được</button>${cnt}`);
    el.querySelectorAll('[data-y]').forEach(b => b.onclick = () => {
      const ok = !!b.dataset.y === (to >= from); got[i] = { ok }; show();
      $(el, '.note').innerHTML = `<span class="${ok ? 'good' : 'no'}">${ok ? 'Đúng.' : 'Chưa đúng.'}</span> ${inline(why)}`;
      $(el, '.bar').innerHTML = `<button type="button" class="go">${i < n - 1 ? 'Câu tiếp' : 'Xem điểm'}</button>${cnt}`;
      const nx = $(el, '.go'); nx.onclick = () => { i++; draw(); }; nx.focus({ preventScroll: true });
    });
  };
  draw();
};
const rings = (title, items) => ['rings', { title, items }];

/* Chọn vài tuỳ chọn rồi xem kết quả. groups: [['Tên nhóm', ['lựa chọn', …], đang chọn (mảng nếu được chọn nhiều)]], out: (...chọn) => ({ defs: [[nhãn, chữ hoặc hình, màu, 1 nếu sáng]], rods, n: lời, o, kv }) */
VIZ.mix = (el, c) => {
  const now = c.groups.map(g => g[2] ?? 0), lines_ = c.lines || 0, hasKv = c.kv;
  const paint = live(lay(el, c, c.groups.map(([n, list], i) => `<div class="bar" role="group" aria-label="${esc(n)}"><b>${esc(n)}</b>${list.map((x, k) => `<button type="button" data-g="${i}" data-k="${k}">${esc(x)}</button>`).join('')}</div>`).join('') + NOTE + (hasKv ? '<div class="facts"></div>' : '') + (lines_ ? `<div class="console" style="--n:${lines_}" aria-label="Kết quả"></div>` : '')), VB);
  const draw = () => {
    const r = c.out(...now); el.querySelectorAll('[data-g]').forEach(b => { const v = now[+b.dataset.g], k = +b.dataset.k; b.setAttribute('aria-pressed', Array.isArray(v) ? v.includes(k) : v === k); });
    paint(plan(r.defs.map(([n, x, col, hot]) => [n, x === null ? slot(0, 0, 70, 44) : typeof x === 'function' ? x() : sign(x, col), hot ? 'x' : '']), { rods: r.rods || r.defs.slice(1).map((_, i) => [i, i + 1]) }, {}, () => true));
    $(el, '.note').innerHTML = inline(r.n); if (hasKv) $(el, '.facts').innerHTML = kv(r.kv || []); if (lines_) $(el, '.console').textContent = r.o || '(không in gì)';
    tell(el, `Đang chọn ${c.groups.map(([n, list], i) => `${n}: ${[now[i]].flat().map(k => list[k]).join(', ') || 'không gì cả'}`).join('; ')}. Kết quả: ${r.defs.map(([n, x]) => typeof x === 'function' ? n : `${n} là ${x === null ? 'trống' : x}`).join(', ')}.`);
  };
  el.querySelectorAll('[data-g]').forEach(b => b.onclick = () => { const g = +b.dataset.g, k = +b.dataset.k; now[g] = Array.isArray(now[g]) ? now[g].includes(k) ? now[g].filter(x => x !== k) : [...now[g], k].sort((a, z) => a - z) : k; draw(); }); draw();
};
const mix_ = (title, groups, out, o = {}) => ['mix', { title, groups, out, ...o }];

/* Sửa code từng bước nhỏ, mỗi khung là một lần sửa. Mỗi dòng code mở đầu bằng một ký tự: - là dòng bị bỏ, + là dòng viết thêm, cách trống là giữ nguyên.
   edits('Tên', [[lời, 'Tệp.swift', `code`, [[nhãn, chữ | null | hàm hình, màu, 1 nếu sáng]], kv], …], { at }). Code nằm ở cột chữ như trace, at: đặt sau khối thứ mấy */
VIZ.edits = (el, c) => {
  const F = c.frames.map(([n, file, src, defs, facts]) => { const rows = src.replace(/^\n|\n[ \t]*$/g, '').split('\n'); return { n, file, defs, facts, mark: rows.map(r => r[0]), code: rows.map(r => r.slice(1)).join('\n') }; });
  const paint = live(lay(el, c, NOTE + (F.some(f => f.facts) ? '<div class="facts"></div>' : '') + STEPS + `<div class="key"><span><i style="background:#f2937c"></i>dòng bị bỏ</span><span><i style="background:#8fca97"></i>dòng mới</span></div>`), VB), tall = Math.max(...F.map(f => f.mark.length));
  const fig = document.createElement('div'), wide = matchMedia('(min-width:1200px) and (min-height:520px)'), text = document.querySelector('.step .text'), spot_ = text && c.at && text.children[c.at - 1]; fig.className = 'follow';
  const place = () => !wide.matches || !text ? $(el, '.dock').before(fig) : spot_ ? spot_.after(fig) : text.before(fig);
  wide.addEventListener('change', place); onLeave(() => wide.removeEventListener('change', place)); place();
  const edited = f => f.mark.some(m => m === '-' || m === '+'), nth = i => edited(F[i]) ? `lần sửa ${F.slice(0, i + 1).filter(edited).length}` : 'chưa sửa';
  walk(el, F, (f, i) => {
    fig.innerHTML = `<figure class="code"><figcaption><span>${esc(f.file)}</span><span style="flex:none;padding-right:10px">${nth(i)}</span></figcaption><pre><code style="display:block;min-height:${r1(tall * 1.62)}em">${codeLines(f.code)}</code></pre></figure>`;
    fig.querySelectorAll('.ln').forEach((x, k) => { const m = f.mark[k]; if (m !== '-' && m !== '+') return;
      x.style.cssText += m === '-' ? ';background:#f2937c26;box-shadow:inset 3px 0 #f2937c;text-decoration:line-through;text-decoration-color:#f2937c' : ';background:#8fca9726;box-shadow:inset 3px 0 #8fca97'; x.querySelectorAll('.c').forEach(y => y.style.color = '#dccfc4'); const pad_ = $(x, '.in'); if (pad_) pad_.style.cssText = 'display:inline-block;white-space:pre;text-indent:0'; x.insertAdjacentHTML('afterbegin', `<span class="sr">${m === '-' ? 'Bỏ: ' : 'Thêm: '}</span>`); });
    paint(plan(f.defs.map(([n, x, col, hot]) => [n, x === null ? slot(0, 0, 70, 44) : typeof x === 'function' ? x() : sign(x, col), hot ? 'x' : '']), { rods: [] }, {}, () => true));
    $(el, '.note').innerHTML = inline(f.n); if ($(el, '.facts')) $(el, '.facts').innerHTML = kv(f.facts || []);
    const count = m => f.mark.filter(x => x === m).length;
    tell(el, `${edited(f) ? `${nth(i)[0].toUpperCase()}${nth(i).slice(1)}, tệp ${f.file}: bỏ ${count('-')} dòng, thêm ${count('+')} dòng` : `Tệp ${f.file} chưa sửa gì`}. ${f.defs.map(([n, x]) => typeof x === 'function' ? n : `${n}: ${x === null ? 'trống' : x}`).join(', ')}.`);
  });
};
const edits = (title, frames, o = {}) => ['edits', { title, frames, ...o }];

/* Luyện trả lời thành lời: đọc câu hỏi, tự nói, mở ý chính ra so rồi tự chấm. Câu nào cần ôn thì quay lại cuối hàng.
   talk('Tên', [['câu hỏi', ['ý chính', …], 'mã-bước để ôn'], …], hint, lời nhắc trước khi mở) */
const chapterNo = id => COURSE.flatMap(p => p.chapters).findIndex(x => x.id === id.replace(/-\d+$/, ''));
VIZ.talk = (el, c) => {
  const n = c.items.length, paint = live(lay(el, c, '<div class="ask"></div>'), VB), box_ = $(el, '.ask'); let line, good;
  const pile = (k, col) => k ? Array.from({ length: k }, (_, i) => box(-34, -23, i * 4.500, 68, 46, 3.600, i === k - 1 ? col : '#fffaf5')).join('') : slot(0, 0, 90, 62);
  const draw = (open, focus) => {
    const x = c.items[line[0]], bar_ = s => $(el, '.bar').innerHTML = s + `<span class="cnt">Đã trôi ${good} trên ${n}</span>`;
    paint(plan([['Câu đang hỏi', x ? at(-22, 0, 0, pawn(C.lav)) + at(26, 6, 0, card('?', C.amber)) : sign('xong', C.sage), 'x'], ['Còn phải nói', pile(line.length, C.peach)], ['Nói trôi rồi', pile(good, C.sage)]], { rods: [[0, 1], [0, 2]] }, {}, () => true));
    box_.innerHTML = `<p class="${x ? 'case' : 'big'}">${x ? `<b>${inline(x[0])}</b>` : `Nói trôi cả ${n} câu`}</p><div class="note" aria-live="polite">${!x ? 'Vài hôm nữa quay lại nói một lượt. Quên câu nào thì ôn đúng chương của câu đó.' : open ? `<ul style="margin:0;padding-left:1.2em;list-style:disc">${x[1].map(s => `<li>${inline(s)}</li>`).join('')}</ul>${x[2] ? `<a href="#${x[2]}">Ôn lại ở chương ${chapterNo(x[2])}</a>` : ''}` : c.ask || 'Nói thành lời trong khoảng một phút rồi hãy mở ý chính ra so.'}</div><div class="bar"></div>`;
    bar_(!x ? '<button type="button" class="go" data-z>Luyện lại từ đầu</button>' : open ? '<button type="button" class="go" data-ok>Nói trôi rồi</button><button type="button" data-no>Cần ôn lại</button>' : '<button type="button" class="go" data-open>Mở ý chính</button>');
    const on_ = (k, f) => { const b = $(el, `[${k}]`); if (b) b.onclick = f; };
    on_('data-open', () => draw(true, 1)); on_('data-ok', () => { line.shift(); good++; draw(false, 1); }); on_('data-no', () => { line.push(line.shift()); draw(false, 1); }); on_('data-z', start);
    if (focus) $(el, '.go').focus({ preventScroll: true });
    tell(el, x ? `Còn ${line.length} câu phải nói, đã nói trôi ${good} câu. Đang hỏi: ${x[0].replace(/[«»]/g, '')}${open ? ' Ý chính đang mở.' : ''}` : `Đã nói trôi cả ${n} câu.`);
  };
  const start = () => { line = c.items.map((_, i) => i); good = 0; draw(); }; start();
};
const talk = (title, items, hint, ask) => ['talk', { title, items, hint, ask }];

/* Tra cứu bằng khung vẽ: chọn nhóm, chọn tên, xem ai biết ai. Chỉ có một nhóm thì không hiện hàng nút nhóm.
   catalog('Tên', { 'Nhóm': [['Tên', 'mã-bước', mức gặp 0 tới 3 | null | các dòng của kv, 'cách nhận ra trong code', 'lưới của deps', 'mũi tên', { hot, tag… }], …], … }, hint) */
VIZ.catalog = (el, c) => {
  const groups = Object.entries(c.groups), paint = live(lay(el, c, (groups.length > 1 ? bar(pick('m', groups.map(g => g[0]))) : '') + '<div class="bar" role="group"></div>' + NOTE + '<div class="facts"></div>'), NETBOX), list = $(el, '.bar[role]');
  const draw = (m, k) => {
    const [name, step, fact, say_, rows, e, x] = groups[m][1][k], g = depGrid(rows), f = depFrame(['', e, x]); press(el, 'k', k);
    paint(depDraw(g, f)); tell(el, `Khung của ${name}. ${depSay(g, f)}`);
    $(el, '.note').innerHTML = `${inline(say_)} <a href="#${step}">Xem lại chương ${chapterNo(step)}</a>`;
    $(el, '.facts').innerHTML = kv(Array.isArray(fact) ? fact : [['Hay gặp trong code Swift', fact === null ? 'chưa có số liệu' : `${fact} trên 3 sao`, fact === 3]]);
  };
  const open = m => { if (groups.length > 1) press(el, 'm', m); list.setAttribute('aria-label', groups[m][0] || c.title); list.innerHTML = pick('k', groups[m][1].map(p => p[0])); list.querySelectorAll('[data-k]').forEach(b => b.onclick = () => draw(m, +b.dataset.k)); draw(m, 0); };
  el.querySelectorAll('[data-m]').forEach(b => b.onclick = () => open(+b.dataset.m)); open(0);
};
const catalog = (title, groups, hint) => ['catalog', { title, groups, hint }];

/* Ô tra thuật ngữ. Từ và nghĩa gom từ mọi `new` trong khoá nên không phải chép lại ở đâu. terms('Tên', hint) */
VIZ.terms = (el, c) => {
  const fold = s => s.normalize('NFD').replace(/\p{M}/gu, '').replace(/đ/gi, 'd').toLowerCase(), parts = COURSE.map(p => p.name);
  const all = COURSE.flatMap((p, part) => p.chapters.flatMap(ch => ch.steps.flatMap((s, k) => Object.entries(s.new || {}).map(([t, x]) => ({ t: t[0].toUpperCase() + t.slice(1), x, part, at: `${ch.id}-${k + 1}` }))))).sort((a, b) => a.t.localeCompare(b.t));
  const paint = live(lay(el, c, `<input type="text" aria-label="Gõ một từ để lọc" placeholder="Gõ một từ, như proxy hay “bản giả”" autocomplete="off" spellcheck="false">${NOTE}<ul class="glossary" style="list-style:none;margin:0;padding:0;overflow:auto;height:clamp(170px,28vh,330px);border-top:1px solid var(--line)"></ul>`), VB), input = $(el, 'input'), top = Math.max(...parts.map((_, i) => all.filter(x => x.part === i).length));
  const draw = () => {
    const q = fold(input.value.trim()), far = x => { const i = fold(x.t).indexOf(q); return fold(x.t) === q ? 0 : i < 0 ? 3 : i ? 2 : 1; };
    const hit = q ? all.filter(x => fold(x.t).includes(q) || fold(x.x).includes(q)).sort((a, b) => far(a) - far(b)) : all, n = parts.map((_, i) => hit.filter(x => x.part === i).length);
    paint(plan(parts.map((p, i) => { const h = n[i] ? Math.max(5, 46 * n[i] / top) : 0; return [p, (h ? box(-16, -16, 0, 32, 32, h, q ? C.coral : C.peach) : slot(0, 0, 60, 42)) + `<g transform="translate(0 ${r1(-h - 28)})">${pill(`${n[i]} từ`, { k: .84, c: q && n[i] ? 'act' : undefined })}</g>`, q && n[i] ? 'x' : '']; }), { rods: [] }, {}, () => true));
    $(el, '.note').textContent = !q ? `Cả khoá có ${all.length} từ, xếp theo bảng chữ cái.` : hit.length ? `${hit.length} từ khớp với “${input.value.trim()}”.` : `Không có từ nào khớp với “${input.value.trim()}”. Thử gõ ngắn hơn, hoặc gõ tên tiếng Anh.`;
    $(el, '.glossary').innerHTML = hit.map(x => `<li style="padding:9px 2px;border-bottom:1px solid var(--line);font-size:13.5px;line-height:1.55"><b>${esc(x.t)}</b>, <a href="#${x.at}">chương ${chapterNo(x.at)}</a><br>${inline(x.x)}</li>`).join('');
    $(el, '.glossary').scrollTop = 0;
    tell(el, `Sáu phần của khoá và số từ đang hiện ở mỗi phần: ${parts.map((p, i) => `${p} ${n[i]}`).join(', ')}.`);
  };
  input.oninput = draw; draw();
};
const terms = (title, hint) => ['terms', { title, hint }];
