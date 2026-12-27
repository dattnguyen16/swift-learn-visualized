// Đồ vật và mô phỏng riêng của khoá mạng. Mô phỏng dùng chung nằm ở lib/viz.js và lib/stage.js.

/* Thiết bị. Hình nào cũng đứng ở gốc toạ độ của bệ */
const DEV = {
  pc: c => box(-15, -8, 0, 30, 16, 4, C.steel) + at(0, 0, 4, box(-24, -3, 0, 48, 6, 36, C.dark, { r: 3 }) + on('L', 0, 3, 0, `<rect x="-20" y="-32" width="40" height="28" rx="2" fill="${lite(c || C.lav, .35)}"/><path d="M-14-24h20M-14-17h28M-14-10h14" stroke="${OL}" stroke-width="2" stroke-linecap="round" opacity=".55"/>`)),
  phone: () => phone('', .62),
  server: c => box(-17, -17, 0, 34, 34, 52, c || C.peach) + [0, 1, 2].map(i => on('L', 0, 17, 0, `<rect x="-13" y="${-46 + i * 14}" width="26" height="9" rx="2" fill="#2a231f"/><circle cx="-8" cy="${-41.5 + i * 14}" r="1.900" fill="#9cdc9c"/><path d="M-1 ${-41.5 + i * 14}h10" stroke="#8e837c" stroke-width="1.600"/>`)).join(''),
  router: c => cyl(0, 0, 0, 22, 14, c || C.lav) + `<g transform="translate(0 -14)" stroke="${OL}" stroke-width="2.200" fill="none" stroke-linecap="round" stroke-linejoin="round"><path d="M-18 0h11M-11-3l4 3-4 3M18 0H7M11-3L7 0l4 3M0-3v-7M-4-7l4-3 4 3M0 3v7M-4 7l4 3 4-3"/></g>`,
  switch: c => box(-32, -17, 0, 64, 34, 15, c || C.sage) + on('L', 0, 17, 0, [0, 1, 2, 3].map(i => `<rect x="${-26 + i * 14}" y="-11" width="9" height="7" rx="1.500" fill="#2a231f"/>`).join('')) + on('T', 0, 0, 15, `<path d="M-18-4h30M7-8l5 4-5 4M18 5h-30M-7 1l-5 4 5 4" stroke="${OL}" stroke-width="2" fill="none" stroke-linecap="round" stroke-linejoin="round"/>`),
  cloud: () => `<path d="M-30-6a13 13 0 0 1 2-25 19 19 0 0 1 35-7 15 15 0 0 1 23 12 11 11 0 0 1-1 20z" fill="#fffaf6" stroke="${OL}" stroke-width="1.600" stroke-linejoin="round"/><path d="M-26-9h52" stroke="#e6d5c9" stroke-width="4" stroke-linecap="round"/>`,
  db: c => [0, 1, 2].map(i => cyl(0, 0, i * 15, 17, 13, c || C.amber)).join(''),
  ap: () => box(-20, -14, 0, 40, 28, 9, C.cream) + `<path d="M-13-10v-24M13-10v-24" stroke="${OL}" stroke-width="3" stroke-linecap="round"/><path d="M-7-38a9 9 0 0 1 14 0M-12-44a17 17 0 0 1 24 0" fill="none" stroke="${C.coral}" stroke-width="3" stroke-linecap="round"/>`,
  wall: () => box(-30, -9, 0, 60, 18, 40, C.coral) + on('L', 0, 9, 0, `<path d="M-30-30h60M-30-20h60M-30-10h60M-10-40v10M10-40v10M-20-30v10M0-30v10M20-30v10M-10-20v10M10-20v10M-20-10v10M0-10v10M20-10v10" stroke="#7a3a22" stroke-width="1.500"/>`),
  lb: () => box(-22, -22, 0, 44, 44, 20, C.amber) + on('T', 0, 0, 20, `<path d="M-15 0h10M-5 0L10-11M-5 0h16M-5 0l15 11M5-12l6 0-2 6M7-4l5 4-5 4M9 6l2 6-6 0" stroke="${OL}" stroke-width="2.200" fill="none" stroke-linecap="round" stroke-linejoin="round"/>`),
  cell: () => box(-12, -12, 0, 24, 24, 7, C.stone) + `<path d="M-9-8L0-58L9-8M-7-20h14M-5-33h10M-7-20L5-33M7-20L-5-33" stroke="${OL}" stroke-width="2.400" fill="none" stroke-linecap="round" stroke-linejoin="round"/><path d="M-11-65a10 10 0 0 0 0 15M-18-70a18 18 0 0 0 0 25M11-65a10 10 0 0 1 0 15M18-70a18 18 0 0 1 0 25" stroke="${C.coral}" stroke-width="3" fill="none" stroke-linecap="round"/><circle cy="-58" r="3.600" fill="${C.coral}" stroke="${OL}" stroke-width="1.400"/>`,
  key: () => lock(0), shop: () => box(-24, -18, 0, 48, 36, 28, C.cream) + box(-28, -22, 28, 56, 44, 7, C.coral) + on('L', 0, 18, 0, `<rect x="-17" y="-19" width="13" height="19" fill="#7a4632"/><rect x="2" y="-20" width="17" height="11" rx="1.500" fill="${lite(C.lav, .4)}" stroke="${OL}"/>`),
  none: () => ''
};
const TONE = { ip: C.coral, eth: C.sage, ask: C.amber, ans: C.lav, bad: C.red, data: C.peach, safe: '#7fae8b', plain: C.cream };
// gói hàng đi trên dây, nhãn (nếu có) nổi phía trên, hoặc nằm dưới khi low
const parcel = (s, c = 'data', low) => box(-10, -10, 0, 20, 20, 13, TONE[c] || c) + (s ? `<g transform="translate(0 ${low ? 25 : -38})">${pill(s, { c: c === 'bad' ? 'bad' : undefined, k: .82 })}</g>` : '');
LOOK.lane = n => zoom(.62, /server|Server|CDN/.test(n) ? DEV.server() : /router|Router/.test(n) ? DEV.router() : /DNS|Resolver/.test(n) ? DEV.db() : DEV.pc());
LOOK.goal = () => DEV.server(C.sage);

/* Sơ đồ mạng. nodes: { mã: [X, Y, thiết bị, nhãn, màu bệ, 1 nếu ghi nhãn ở mặt phải] }, links: ['a-b' hoặc ['a-b', 'nhãn', màu]], size: cỡ bệ.
   frames: { p: [[chỗ, nhãn, màu, 'trên' hoặc 'dưới' nếu muốn tự chọn phía đặt nhãn]…] gói hàng, chỗ là 'a' hoặc 'a>b' (giữa đường); hot: 'a b' bệ sáng; tag: { a: 'chữ' };
             run: ['a-b'] dây có tín hiệu; cut: ['a-b'] dây đứt; kv: [[tên, giá trị]…] bảng nhỏ; o: in ra; n: lời }
   modes: [{ name, frames }] nếu có vài tình huống. walls: [[X, Y, w, d, nhãn, màu, dời nhãn dọc cạnh]] nền chung cho vài bệ */
const NETBOX = '-306 -200 612 400';
const netDraw = (c, f) => {
  const [w, d] = c.size || [112, 88], at_ = k => c.nodes[k].slice(0, 2), hot = (f.hot || '').split(' '), run = f.run || [], cut = f.cut || [];
  const rods = c.links.map(l => { const [ab, label, col] = [l].flat(), [a, b] = ab.split('-'), A = at_(a), B = at_(b), off = cut.includes(ab), on_ = run.includes(ab);
    const mid = [(A[0] + B[0]) / 2, (A[1] + B[1]) / 2];
    return (off ? ghost(rod(A, B, { c: C.stone }), .35) : rod(A, B, { c: col || (on_ ? C.coral : C.stone), run: on_ ? 1.6 : 0 })) + (off ? `<g transform="translate(${mid})">${mark(false, 0)}</g>` : ''); }).join('');
  const names = c.links.map(l => { const [ab, label] = [l].flat(); if (!label) return ''; const [a, b] = ab.split('-').map(at_); return `<g transform="translate(${(a[0] + b[0]) / 2} ${(a[1] + b[1]) / 2 - (cut.includes(ab) ? 24 : 0)})">${pill(label, { k: .86, c: 'amber' })}</g>`; }).join('');
  const zones = (c.walls || []).map(([X, Y, zw, zd, s, col, sx = 0]) => `<g transform="translate(${X} ${Y})"><path d="${poly([P(-zw / 2, -zd / 2, -PH), P(zw / 2, -zd / 2, -PH), P(zw / 2, zd / 2, -PH), P(-zw / 2, zd / 2, -PH)], 12)}" fill="${col || C.sage}" fill-opacity=".22" stroke="${col || C.sage}" stroke-width="2" stroke-dasharray="6 5"/>${s ? word('T', sx, zd / 2 - 8, -PH, s, 13.5, { c: 'var(--soft)' }) : ''}</g>`).join('');
  const base = zones + rods + pads(...Object.entries(c.nodes).map(([k, [X, Y, kind, label, col, R]]) => pad(X, Y, w, d, f.name?.[k] || label, (f.dim || '').split(' ').includes(k) ? ghost(DEV[kind](), .3) : DEV[kind](), { hot: hot.includes(k), c: col, R }))) + names +
    Object.entries(f.tag || {}).map(([k, s]) => { const [X, Y] = at_(k), t = [s].flat(); return tag(X, Y - 74, t[0], { c: t[1] || 'act' }); }).join('');
  const seat = {}, items = (f.p || []).map(([where, s, col, side], i) => { const [a, b] = where.split('>'), A = at_(a), n = seat[where] = (seat[where] || 0) + 1;
    const p = b ? [(A[0] + at_(b)[0]) / 2, (A[1] + at_(b)[1]) / 2 + 4] : [A[0] + 4 + (n - 1) * 30, A[1] + 30 - (n - 1) * 12];
    // dây dốc lên về bên phải hoặc gần thẳng đứng: phía trên giữa dây là tên của bệ kia, nên treo nhãn xuống dưới
    const dx = b ? at_(b)[0] - A[0] : 0, dy = b ? at_(b)[1] - A[1] : 0, low = side === undefined ? Math.abs(dy) > 8 && dx * dy < 0 || Math.abs(dy) > 60 && Math.abs(dx) < 60 : side === 'dưới'; return item(i, p, parcel(s, col, low)); });
  return [base, items];
};
const kv = rows => rows ? `<div class="kv">${rows.map(([a, b, hot]) => `<span${hot ? ' class="hot"' : ''}><small>${a}</small><b>${inline(String(b))}</b></span>`).join('')}</div>` : '';
VIZ.net = (el, c) => {
  const modes = c.modes || [{ frames: c.frames }], all = modes.flatMap(m => m.frames), lines = Math.max(0, ...all.map(f => f.o ? f.o.split('\n').length : 0)), hasKv = all.some(f => f.kv), many = all.length > modes.length;
  const box_ = lay(el, c, (c.modes ? bar(pick('m', modes.map(m => m.name))) : '') + NOTE + (hasKv ? '<div class="facts"></div>' : '') + (lines ? `<div class="console" style="--n:${lines}" aria-label="Kết quả"></div>` : '') + (many ? STEPS : '')), paint = live(box_, c.vb || NETBOX);
  const draw = f => { paint(...netDraw(c, f)); $(el, '.note').innerHTML = inline(f.n); if (hasKv) $(el, '.facts').innerHTML = kv(f.kv || []); if (lines) $(el, '.console').textContent = f.o || '…'; };
  const start = i => { if (c.modes) press(el, 'm', i); many ? walk(el, modes[i].frames, draw) : draw(modes[i].frames[0]); };
  el.querySelectorAll('[data-m]').forEach(b => b.onclick = () => start(+b.dataset.m)); start(0);
};
// cảnh đứng yên dùng cùng cách khai báo
const netStill = (name, c, f = {}) => SCENES[name] = () => { const [a, items] = netDraw(c, f); return scene(a + items.map(([, x, y, s]) => `<g transform="translate(${x} ${y})">${s}</g>`).join(''), c.vb || NETBOX); };

/* Sơ đồ trao đổi: mỗi cột một máy, thời gian đi xuống. cols: [[tên, thiết bị]], rows: [[từ, tới, chữ, màu, lời, trạng thái cột]]
   to: null là gói bị mất. rtt: [[hàng đầu, hàng cuối, chữ]]. states: { chỉ số cột: chữ } hiện dưới mũi tên */
VIZ.ladder = (el, c) => {
  const modes = c.modes || [c], rowsMax = Math.max(...modes.map(m => m.rows.length)), many = modes.length > 1, hasKv = modes.some(m => m.rows.some(r => r[5]));
  const box_ = lay(el, c, (many ? bar(pick('m', modes.map(m => m.name))) : '') + NOTE + (hasKv ? '<div class="facts"></div>' : '') + STEPS), H = 372, top = 78, gap = Math.min(44, (H - top - 24) / rowsMax), k = K() > 1 ? 1.18 : 1;
  const start = mi => {
    if (many) press(el, 'm', mi); const m = modes[mi], cols = m.cols || c.cols, X = i => (cols.length === 1 ? 0 : -210 + 420 / (cols.length - 1) * i), Y = r => -H / 2 + top + 14 + r * gap;
    walk(el, m.rows.map((_, i) => ({ i })), ({ i }) => {
      const heads = cols.map(([n, d], x) => `<path d="M${X(x)} ${-H / 2 + top - 4}V${H / 2}" stroke="var(--soft)" stroke-width="2.200" stroke-dasharray="1 7" stroke-linecap="round"/><g transform="translate(${X(x)} ${-H / 2 + 40})">${zoom(.8, DEV[d]())}</g><g transform="translate(${X(x)} ${-H / 2 + 64})">${pill(n, { k: .92 })}</g>`).join('');
      const arrows = m.rows.slice(0, i + 1).map(([a, b, s, col = 'data'], r) => { const now = r === i, lost = b < 0, x1 = X(a), to = lost ? -b - 1 : b, x2 = lost ? x1 + (X(to) - x1) * .55 : X(to), y1 = Y(r), y2 = y1 + (a === to ? 0 : gap * .42), dir = Math.sign(x2 - x1), color = lost ? C.red : TONE[col] === C.cream ? C.stone : TONE[col];
        if (a === to) return `<g transform="translate(${Math.max(-196, Math.min(196, x1))} ${y1 + 6})">${pill(s, { c: col === 'bad' ? 'bad' : col === 'safe' ? 'fin' : 'amber', k: k * .92 })}</g>`;
        return `<g opacity="${now ? 1 : .62}"><path d="M${x1 + dir * 5} ${y1}L${x2 - dir * 9} ${y2}" stroke="${color}" stroke-width="${now ? 4 : 2.8}" stroke-linecap="round"/><path d="M${x2 - dir * 5} ${y2 + .5}l${-dir * 11} -7l${dir * 1} 12z" fill="${color}"/>${lost ? `<g transform="translate(${x2} ${y2})">${zoom(.8, mark(false, 0))}</g>` : ''}<g transform="translate(${(x1 + x2) / 2} ${(y1 + y2) / 2 - 1})">${pill(s, { k: k * .9, c: lost ? 'bad' : now ? 'act' : undefined })}</g></g>`; }).join('');
      const marks = (m.rtt || []).filter(([, z]) => i >= z).map(([a, z, s]) => `<path d="M-252 ${Y(a) - 4}h-10V${Y(z) + gap * .5}h10" fill="none" stroke="var(--acc)" stroke-width="2.400"/><g transform="translate(-268 ${(Y(a) + Y(z) + gap * .4) / 2}) rotate(-90)">${pill(s, { k: .8, c: 'amber' })}</g>`).join('');
      box_.innerHTML = scene(heads + arrows + marks, `-306 ${-H / 2 - 8} 612 ${H + 16}`);
      $(el, '.note').innerHTML = inline(m.rows[i][4]); if (hasKv) $(el, '.facts').innerHTML = kv(m.rows.slice(0, i + 1).findLast(r => r[5])?.[5] || []);
    });
  };
  el.querySelectorAll('[data-m]').forEach(b => b.onclick = () => start(+b.dataset.m)); start(0);
};

/* Các ô của một header. rows: [[tên, số bit, giá trị, giải thích, màu, độ dài nếu khác, tên đầy đủ]], mỗi hàng rộng c.wide bit (mặc định 32). Bấm vào ô hoặc bấm Bước tiếp */
VIZ.fields = (el, c) => {
  const W = 580, wide = c.wide || 32, u = W / wide, h = c.h || 50, cells = []; let x = 0, y = 0;
  c.rows.forEach((r, i) => { let left = r[1]; while (left > 0) { const n = Math.min(left, wide - x); cells.push([i, x, y, n]); x += n; left -= n; if (x >= wide) { x = 0; y++; } } }); if (x) y++;
  const box_ = lay(el, { hint: 'Bấm vào một ô để xem nó làm gì.', ...c }, NOTE + '<div class="facts"></div>' + STEPS), H = y * h;
  let now = 0; const go = walk(el, c.rows.map((_, i) => ({ i })), ({ i }) => { now = i;
    box_.innerHTML = scene(cells.map(([k, cx, cy, n]) => { const r = c.rows[k], first = cells.find(z => z[0] === k && z[3] === Math.max(...cells.filter(q => q[0] === k).map(q => q[3])))[2] === cy, w = n * u, on_ = k === i, fs = Math.min(15.5 * (K() > 1 ? 1.15 : 1), (w - 6) / (r[0].length * .6));
      return `<g data-f="${k}" style="cursor:pointer"><rect x="${-W / 2 + cx * u}" y="${-H / 2 + cy * h}" width="${w}" height="${h}" rx="5" fill="${on_ ? C.coral : lite(TONE[r[4]] || C.cream, .35)}" stroke="${OL}" stroke-width="${on_ ? 2.600 : 1.300}"/>${first && fs > 7 ? txt(r[0], fs, { x: -W / 2 + (cx + n / 2) * u, y: -H / 2 + cy * h + h / 2 + 5, raw: 1, c: on_ ? '#21130e' : OL }) : ''}</g>`; }).join(''), `-306 ${-Math.max(H, 210) / 2 - 16} 612 ${Math.max(H, 210) + 32}`);
    box_.querySelectorAll('[data-f]').forEach(g => g.onclick = () => { const to = +g.dataset.f; while (now !== to) $(el, now < to ? '.go' : '.back').click(); });
    const r = c.rows[i]; $(el, '.note').innerHTML = inline(r[3]); $(el, '.facts').innerHTML = kv([['Tên', r[6] || r[0]], ...(r[5] === '' ? [] : [['Độ dài', r[5] || (r[1] >= 8 && r[1] % 8 === 0 ? `${r[1] / 8} byte` : `${r[1]} bit`)]]), ['Ví dụ', r[2]]]); });
  return go;
};

/* Tám công tắc của một byte */
VIZ.bits = (el, c) => {
  let v = c.start ?? 192, goal = null, score = 0;
  const V = [128, 64, 32, 16, 8, 4, 2, 1], paint = live(lay(el, c, `<div class="bits">${V.map((n, i) => `<button type="button" data-b="${i}"><small><span class="sr">Bit </span>${n}</small> <b></b></button>`).join('')}</div>` + NOTE + '<div class="facts"></div>' + bar('<button type="button" class="go">Ra đề cho tôi</button><span class="cnt"></span>')), '-306 -166 612 330');
  const draw = () => {
    const on_ = V.map(n => !!(v & n));
    paint(pads(pad(0, 10, 470, 96, 'Một byte', V.map((n, i) => at(-196 + i * 56, 0, 0, box(-19, -19, 0, 38, 38, on_[i] ? 44 : 8, on_[i] ? C.coral : C.stone) + word('L', 0, 19, on_[i] ? 15 : 0, on_[i] ? '1' : '', 17) + `<g transform="translate(0 ${on_[i] ? -62 : -26})">${txt(n, 13, { c: 'var(--soft)' })}</g>`)).join(''))));
    el.querySelectorAll('[data-b]').forEach((b, i) => { b.setAttribute('aria-pressed', on_[i]); b.lastChild.textContent = +on_[i]; });
    const sum = V.filter((_, i) => on_[i]).join(' + ') || '0', bin = v.toString(2).padStart(8, '0'), hex = v.toString(16).toUpperCase().padStart(2, '0');
    if (goal !== null && goal === v) { score++; $(el, '.note').innerHTML = `<span class="good">Đúng.</span> ${v} = ${sum}. Bấm nút để làm câu nữa.`; goal = null; }
    else $(el, '.note').innerHTML = goal === null ? `${v} = ${sum}. Bấm vào từng bit để bật hoặc tắt.` : `Bật các bit sao cho tổng bằng <b>${goal}</b>. Đang là ${v}.`;
    $(el, '.facts').innerHTML = kv([['Thập phân', v], ['Nhị phân', `«${bin}»`], ['Hex', `«${hex[0]}» «${hex[1]}»`]]); $(el, '.cnt').textContent = score ? `Đã đúng ${score} câu` : '';
  };
  el.querySelectorAll('[data-b]').forEach((b, i) => b.onclick = () => { v ^= V[i]; draw(); });
  $(el, '.go').onclick = () => { do goal = 1 + Math.floor(Math.random() * 254); while (goal === v); draw(); };
  draw();
};

/* Bốn loại trễ của một chặng */
VIZ.delay = (el, c) => {
  const D = [1, 50, 300, 1200, 8000, 14000], R = [1, 10, 100, 1000], L = [100, 1500, 15000, 1500000], U = [10, 50, 80, 95], num = x => x >= 100 ? Math.round(x).toLocaleString('vi') : x >= 1 ? x.toFixed(1).replace('.', ',') : x >= .001 ? x.toFixed(3).replace('.', ',') : '< 0,001';
  let s = [3, 2, 1, 0];
  const rows = [['Khoảng cách', D, x => `${x.toLocaleString('vi')} km`], ['Đường truyền', R, x => x >= 1000 ? `${x / 1000} Gbps` : `${x} Mbps`], ['Gói', L, x => x >= 1e6 ? '1,5 MB (cả tấm ảnh)' : `${x.toLocaleString('vi')} byte`], ['Đường đang đầy', U, x => `${x}%`]];
  const paint = live(lay(el, c, rows.map((r, i) => `<label class="row"><span class="lab">${r[0]}: <b></b></span><input type="range" min="0" max="${r[1].length - 1}" step="1" value="${s[i]}" aria-label="${r[0]}"></label>`).join('') + NOTE), '-306 -190 612 370');
  const draw = () => {
    const km = D[s[0]], mbps = R[s[1]], bytes = L[s[2]], use = U[s[3]] / 100, tx = bytes * 8 / (mbps * 1e6) * 1000, prop = km / 200000 * 1000, one = 1500 * 8 / (mbps * 1e6) * 1000, queue = one * use / (1 - use), proc = .01, all = [['Xử lý', proc, C.stone], ['Hàng đợi', queue, C.amber], ['Truyền dẫn', tx, C.coral], ['Lan truyền', prop, C.lav]], sum = all.reduce((a, x) => a + x[1], 0), top = Math.max(...all.map(x => x[1]));
    el.querySelectorAll('.row b').forEach((b, i) => b.textContent = rows[i][2](rows[i][1][s[i]]));
    paint(pads(...all.map(([n, x, col], i) => { const h = Math.max(3, 118 * x / top), X = -207 + i * 138, Y = -36 + i * 34; return pad(X, Y, 104, 84, n, box(-19, -19, 0, 38, 38, h, col) + `<g transform="translate(0 ${-h - 32})">${pill(`${num(x)} ms`, { c: x === top ? 'act' : undefined })}</g>`, { hot: x === top }); })));
    const big = all.find(x => x[1] === top)[0];
    $(el, '.note').innerHTML = `Tổng khoảng <b>${num(sum)} ms</b> một chiều. ` + ({ 'Lan truyền': 'Quãng đường chiếm phần lớn: tăng băng thông không giúp được gì, chỉ có đưa server lại gần hơn.', 'Truyền dẫn': 'Đẩy từng bit lên dây chiếm phần lớn: tăng băng thông hoặc gửi ít đi thì nhanh hơn hẳn.', 'Hàng đợi': 'Chờ sau các gói khác chiếm phần lớn: đường truyền gần đầy.', 'Xử lý': 'Mọi thứ đều nhỏ.' })[big];
  };
  el.querySelectorAll('input').forEach((r, i) => r.oninput = () => { s[i] = +r.value; draw(); }); draw();
};

/* Switch tự học: chọn ai gửi cho ai */
VIZ.learn = (el, c) => {
  const N = { A: [-196, -86], B: [196, -86], C: [-196, 96], D: [196, 96] }, S = [0, 0], port = { A: 1, B: 2, C: 3, D: 4 }, ids = Object.keys(N); let from = 0, to = 1, table = {}, last = null;
  const paint = live(lay(el, c, `<div class="two"><div><span class="lab">Máy gửi</span>${bar(pick('f', ids))}</div><div><span class="lab">Máy nhận</span>${bar(pick('t', [...ids, 'mọi máy']))}</div></div>` + NOTE + '<div class="facts"></div>' + bar('<button type="button" class="go">Gửi frame</button><button type="button" class="back">Xoá bảng</button>')), NETBOX);
  const draw = msg => {
    press(el, 'f', from); press(el, 't', to); const src = ids[from], out = last?.out || [];
    paint(ids.map(k => rod(S, N[k], { c: last && (k === last.src || out.includes(k)) ? C.coral : C.stone, run: out.includes(k) ? 1.1 : 0 })).join('') + pads(pad(...S, 132, 104, 'Switch', DEV.switch(), { hot: !!last }), ...ids.map(k => pad(...N[k], 116, 88, `Máy ${k}`, DEV.pc(out.includes(k) ? k === last.dst || last.dst === 'mọi máy' ? C.sage : C.amber : undefined), { hot: k === src }))) + ids.map(k => { const x = N[k][0] * .5, y = N[k][1] * .52; return `<g transform="translate(${x} ${y})">${pill(`cổng ${port[k]}`, { k: .8, c: 'idle' })}</g>`; }).join(''),
      last ? last.out.map(k => item(k, spot(N[k], 30, 24), parcel('frame', k === last.dst || last.dst === 'mọi máy' ? 'eth' : 'ask'))) : []);
    $(el, '.note').innerHTML = inline(msg); $(el, '.facts').innerHTML = kv(Object.keys(table).length ? ids.filter(k => table[k]).map(k => [`MAC máy ${k}`, `cổng ${table[k]}`, last?.src === k]) : [['Bảng MAC', 'trống']]);
  };
  const first = 'Bảng đang trống. Chọn ai gửi cho ai rồi bấm Gửi.';
  el.querySelectorAll('[data-f]').forEach(b => b.onclick = () => { from = +b.dataset.f; if (from === to) to = (from + 1) % 4; last = null; draw(`Sẵn sàng gửi từ máy ${ids[from]}.`); });
  el.querySelectorAll('[data-t]').forEach(b => b.onclick = () => { to = +b.dataset.t; if (from === to) from = (to + 1) % 4; last = null; draw(`Sẵn sàng gửi tới ${ids[to] ? 'máy ' + ids[to] : 'mọi máy'}.`); });
  $(el, '.go').onclick = () => { const src = ids[from], dst = ids[to] || 'mọi máy', known = table[dst], isNew = !table[src]; table[src] = port[src]; last = { src, dst, out: known ? [dst] : ids.filter(k => k !== src) };
    draw((isNew ? `**Học:** máy ${src} nằm ở cổng ${port[src]}. ` : `Đã biết máy ${src} ở cổng ${port[src]}. `) + (dst === 'mọi máy' ? '**Flood:** frame broadcast luôn ra mọi cổng còn lại.' : known ? `**Chuyển tiếp:** máy ${dst} có trong bảng nên chỉ ra cổng ${port[dst]}.` : `**Flood:** chưa biết máy ${dst} ở đâu nên gửi ra mọi cổng còn lại. Máy nào không phải ${dst} thì bỏ qua.`)); };
  $(el, '.back').onclick = () => { table = {}; last = null; draw(first); }; draw(first);
};

/* Số học địa chỉ IPv4 */
const ip4 = s => { const m = String(s).trim().match(/^(\d{1,3})\.(\d{1,3})\.(\d{1,3})\.(\d{1,3})$/); return m && m.slice(1).every(x => +x < 256) ? m.slice(1).reduce((a, x) => a * 256 + +x, 0) : null; };
const dot4 = n => [24, 16, 8, 0].map(k => Math.floor(n / 2 ** k) % 256).join('.');
const netOf = (n, p) => { const size = 2 ** (32 - p), net = Math.floor(n / size) * size; return { size, net, last: net + size - 1, hosts: p >= 31 ? size : size - 2, mask: 2 ** 32 - size }; };

/* Kéo prefix, xem 32 bit đổi màu */
VIZ.subnet = (el, c) => {
  let ip = c.ip || '192.168.10.77', p = c.p || 26;
  const paint = live(lay(el, c, `<div class="two"><label><span class="lab">Địa chỉ IP</span><input type="text" inputmode="decimal" value="${ip}" aria-label="Địa chỉ IP" spellcheck="false" autocomplete="off"></label><label><span class="lab">Prefix: <b class="px"></b></span><input type="range" min="8" max="30" value="${p}" aria-label="Prefix"></label></div>` + NOTE + '<div class="facts"></div>'), '-306 -172 612 344');
  const draw = () => {
    const n = ip4(ip); $(el, '.px').textContent = `/${p}`; if (n === null) { $(el, '.note').innerHTML = '<span class="no">Địa chỉ chưa đúng.</span> Cần bốn số từ 0 tới 255, cách nhau bằng dấu chấm.'; return; }
    const r = netOf(n, p), bits = n.toString(2).padStart(32, '0'), O = [[-146, -84], [146, -84], [-146, 78], [146, 78]];
    paint(pads(...O.map((o, k) => pad(...o, 226, 84, `${dot4(n).split('.')[k]}`, [...bits.slice(k * 8, k * 8 + 8)].map((b, i) => { const net = k * 8 + i < p; return at(-92 + i * 26, 0, 0, box(-10, -13, 0, 20, 26, b === '1' ? 24 : 7, net ? C.coral : C.sage) + word('T', 0, 5, b === '1' ? 24 : 7, b, 13, { raw: 1 })); }).join('')))) );
    $(el, '.note').innerHTML = `<b>${p} bit đầu</b> (màu cam) là phần mạng, <b>${32 - p} bit sau</b> (màu xanh) là phần máy. 2<sup>${32 - p}</sup> − 2 = ${r.hosts.toLocaleString('vi')} máy.`;
    $(el, '.facts').innerHTML = kv([['Subnet mask', dot4(r.mask)], ['Địa chỉ mạng', dot4(r.net)], ['Máy đầu', dot4(r.net + 1)], ['Máy cuối', dot4(r.last - 1)], ['Broadcast', dot4(r.last)]]);
  };
  $(el, '[type=text]').oninput = e => { ip = e.target.value; draw(); }; $(el, '[type=range]').oninput = e => { p = +e.target.value; draw(); }; draw();
};

/* Ra đề chia subnet liên tục, đáp án có kèm cách tính */
VIZ.drill = (el, c) => {
  let q, right = 0, done = 0; const rnd = (a, b) => a + Math.floor(Math.random() * (b - a + 1)), box_ = lay(el, c, '<div class="ask"></div>');
  const line = (r, n, show) => { const oct = r.p > 24 ? 3 : r.p > 16 ? 2 : 1, step = 2 ** (8 * (4 - oct) - (32 - 0) + 32 - r.p) || 1, s = 2 ** (32 - r.p - 8 * (3 - oct)), at_ = Math.floor(n / 2 ** (8 * (3 - oct))) % 256, from = Math.floor(at_ / s) * s, X = v => -260 + v * 520 / 256;
    return scene(`<g>${Array.from({ length: 256 / s }, (_, i) => `<rect x="${X(i * s)}" y="-28" width="${520 / 256 * s}" height="56" fill="${show && i * s === from ? C.coral : i % 2 ? '#f1e3d8' : '#fbf3ec'}" stroke="${OL}" stroke-width="${s < 8 ? .5 : 1.200}"/>`).join('')}</g>${[from, from + s].map((v, k) => show && v <= 256 ? `<g transform="translate(${X(v)} ${k ? 52 : 52})">${pill(v, { k: .9, c: k ? 'idle' : 'act' })}</g>` : '').join('')}<path d="M${X(at_ + .5)} -58V28" stroke="${C.red}" stroke-width="2.600" stroke-linecap="round"/><g transform="translate(${Math.max(-262, Math.min(262, X(at_ + .5)))} -72)">${pill(at_, { c: 'bad' })}</g><g transform="translate(0 ${show ? 96 : 60})">${txt(`octet thứ ${oct + 1}, bước nhảy ${show ? s : '?'}`, 14, { c: 'var(--soft)' })}</g>`, '-306 -130 612 250'); };
  const next = () => {
    const p = rnd(done < 4 ? 25 : 17, done < 4 ? 28 : 29), base = [[192, 168, rnd(0, 254)], [10, rnd(0, 254), rnd(0, 254)], [172, rnd(16, 31), rnd(0, 254)]][rnd(0, 2)], n = [...base, rnd(1, 254)].reduce((a, x) => a * 256 + x, 0), r = { ...netOf(n, p), p }, kind = rnd(0, 2), good = kind === 2 ? r.hosts : kind ? r.last : r.net;
    const wrong = kind === 2 ? [r.size, r.hosts * 2 + 2, (r.size / 2) - 2] : kind ? [r.net, r.last + r.size, r.last - 1, r.last + 1] : [r.net + r.size, r.net - r.size, r.last, r.net + 1];
    const opts = [...new Set([good, ...wrong.filter(x => x > 0 && x < 2 ** 32).sort(() => Math.random() - .5)])].slice(0, 4).sort(() => Math.random() - .5); q = { n, r, kind, good, opts, ask: ['Địa chỉ mạng', 'Địa chỉ broadcast', 'Số máy dùng được'][kind] }; show();
  };
  const show = got => {
    box_.innerHTML = line(q.r, q.n, got !== undefined); const f = x => q.kind === 2 ? x.toLocaleString('vi') : dot4(x);
    $(el, '.ask').innerHTML = `<p class="case"><b>${q.ask}</b> của <code class="nb">${dot4(q.n)}/${q.r.p}</code> là gì?</p>` + (got === undefined ? bar(q.opts.map((x, i) => `<button type="button" data-a="${i}">${f(x)}</button>`).join('') + `<span class="cnt">${right} trên ${done} đúng</span>`)
      : `<p class="note" aria-live="polite"><span class="${got ? 'good' : 'no'}">${got ? 'Đúng.' : `Chưa đúng, là ${f(q.good)}.`}</span> Mask kết thúc bằng ${dot4(q.r.mask).split('.')[q.r.p > 24 ? 3 : 2]}, bước nhảy ${256 - +dot4(q.r.mask).split('.')[q.r.p > 24 ? 3 : 2]}. Mạng ${dot4(q.r.net)}, broadcast ${dot4(q.r.last)}, ${q.r.hosts.toLocaleString('vi')} máy.</p>` + bar(`<button type="button" class="go">Câu tiếp</button><span class="cnt">${right} trên ${done} đúng</span>`));
    el.querySelectorAll('[data-a]').forEach(b => b.onclick = () => { const ok = q.opts[+b.dataset.a] === q.good; done++; right += ok; show(ok); }); const g = $(el, '.go'); if (g) { g.onclick = next; g.focus({ preventScroll: true }); }
  };
  next();
};

/* Khớp dài nhất: rows: [[prefix, chặng kế tiếp, tên bệ]], tests: [ip] */
VIZ.lpm = (el, c) => {
  let ip = c.tests[0]; const rows = c.rows.map(([p, via, name]) => ({ p, via, name, len: +p.split('/')[1], net: ip4(p.split('/')[0]) }));
  const paint = live(lay(el, c, bar(c.tests.map((t, i) => `<button type="button" data-t="${i}">${t}</button>`).join('')) + `<label><input type="text" inputmode="decimal" value="${ip}" aria-label="Địa chỉ đích, gõ số khác để thử" spellcheck="false" autocomplete="off"></label><div class="match"></div>` + NOTE), NETBOX);
  const S = [-196, 0], T = rows.map((_, i) => [150, -140 + i * (280 / Math.max(1, rows.length - 1))]);
  const draw = () => {
    press(el, 't', c.tests.indexOf(ip)); const n = ip4(ip), hit = rows.map(r => n !== null && netOf(n, r.len).net === r.net), win = rows.reduce((b, r, i) => hit[i] && (b < 0 || r.len > rows[b].len) ? i : b, -1);
    paint(rows.map((r, i) => rod(S, T[i], { c: i === win ? C.coral : C.stone, run: i === win ? 1.3 : 0 })).join('') + pads(pad(...S, 128, 108, 'Router', DEV.router(), { hot: true }), ...rows.map((r, i) => pad(...T[i], 128, 52, r.p, '', { hot: i === win, c: hit[i] ? i === win ? '#f7c9b2' : '#f6e2bd' : undefined }))), n === null ? [] : [item('p', win < 0 ? spot(S, 20, 30) : [(S[0] + T[win][0]) / 2, (S[1] + T[win][1]) / 2], parcel(ip, 'ip'))]);
    $(el, '.match').innerHTML = rows.map((r, i) => `<p class="${i === win ? 'win' : hit[i] ? 'hit' : ''}"><code class="nb">${r.p}</code><span>${r.name}, qua ${r.via}</span><b>${i === win ? 'được chọn' : hit[i] ? 'khớp, ngắn hơn' : 'không khớp'}</b></p>`).join('');
    $(el, '.note').innerHTML = n === null ? '<span class="no">Địa chỉ chưa đúng.</span>' : win < 0 ? 'Không dòng nào khớp: router bỏ gói và báo lại <b>Destination unreachable</b>.' : `${hit.filter(Boolean).length} dòng khớp. Dòng <b>${rows[win].p}</b> dài nhất nên gói đi qua <b>${rows[win].via}</b>.`;
  };
  el.querySelectorAll('[data-t]').forEach(b => b.onclick = () => { ip = c.tests[+b.dataset.t]; $(el, '[type=text]').value = ip; draw(); }); $(el, '[type=text]').oninput = e => { ip = e.target.value.trim(); draw(); }; draw();
};

/* Đường ngắn nhất, bấm để cắt dây. nodes: { mã: [X, Y] }, links: [[a, b, chi phí]] */
VIZ.paths = (el, c) => {
  const cut = new Set(), key_ = l => l[0] + '–' + l[1], paint = live(lay(el, c, NOTE + `<span class="lab">Bấm để cắt hoặc nối lại một đường</span>` + bar(c.links.map((l, i) => `<button type="button" data-l="${i}">${key_(l)}</button>`).join('')) + '<div class="facts"></div>'), NETBOX);
  const solve = () => { const dist = { [c.from]: 0 }, prev = {}, left = new Set(Object.keys(c.nodes)), order = []; while (left.size) { const u = [...left].filter(x => dist[x] !== undefined).sort((a, b) => dist[a] - dist[b])[0]; if (!u) break; left.delete(u); order.push(u); c.links.forEach((l, i) => { if (cut.has(i) || !l.includes(u)) return; const v = l[0] === u ? l[1] : l[0], d = dist[u] + l[2]; if (dist[v] === undefined || d < dist[v]) { dist[v] = d; prev[v] = u; } }); } return { dist, prev, order }; };
  const draw = () => {
    const { dist, prev, order } = solve(), path = []; for (let x = c.to; x; x = prev[x]) path.unshift(x); const ok = dist[c.to] !== undefined, used = (a, b) => ok && path.some((x, i) => (x === a && path[i + 1] === b) || (x === b && path[i + 1] === a));
    paint(c.links.map((l, i) => { const A = c.nodes[l[0]], B = c.nodes[l[1]]; return cut.has(i) ? ghost(rod(A, B, { c: C.stone }), .3) : rod(A, B, { c: used(l[0], l[1]) ? C.coral : C.stone, run: used(l[0], l[1]) ? 1.4 : 0 }); }).join('') + pads(...Object.entries(c.nodes).map(([k, p]) => pad(...p, 96, 76, k, DEV.router(ok && path.includes(k) ? C.peach : undefined), { hot: k === c.from || k === c.to }))) + c.links.map((l, i) => { const A = c.nodes[l[0]], B = c.nodes[l[1]]; return `<g transform="translate(${(A[0] + B[0]) / 2} ${(A[1] + B[1]) / 2})">${cut.has(i) ? mark(false, 0) : pill(l[2], { c: used(l[0], l[1]) ? 'act' : 'amber' })}</g>`; }).join(''));
    el.querySelectorAll('[data-l]').forEach((b, i) => b.setAttribute('aria-pressed', cut.has(i)));
    $(el, '.note').innerHTML = ok ? `Đường ngắn nhất: <b>${path.join(' → ')}</b>, tổng chi phí <b>${dist[c.to]}</b>.` + (cut.size ? ' Các router vừa báo cho nhau đường nào hỏng và tính lại.' : '') : `${c.to} không còn đường tới. Gói đi ${c.to} bị bỏ.`;
    $(el, '.facts').innerHTML = kv(order.map((k, i) => [i ? `Chốt thứ ${i}` : 'Bắt đầu', `${k}: ${dist[k]}`]));
  };
  el.querySelectorAll('[data-l]').forEach(b => b.onclick = () => { const i = +b.dataset.l; cut.has(i) ? cut.delete(i) : cut.add(i); draw(); }); draw();
};

/* Cửa sổ tắc nghẽn tăng giảm theo thời gian, bấm để làm mất gói */
VIZ.cwnd = (el, c) => {
  let algo = 0, w, th, t, pts, loss, wmax, since, stop; const MAX = 64, T = 40;
  const box_ = lay(el, c, bar(pick('m', ['Kiểu cổ điển (Reno)', 'CUBIC'])) + NOTE + '<div class="facts"></div>' + bar('<button type="button" class="go">Dừng</button><button type="button" class="lose">Làm mất một gói</button><button type="button" class="back">Từ đầu</button>'));
  const reset = () => { w = 10; th = Infinity; t = 0; pts = [w]; loss = []; wmax = 0; since = 0; draw('Bắt đầu với 10 gói. **Slow start**: mỗi vòng đi về, cửa sổ tăng gấp đôi.'); };
  const draw = msg => { const X = v => -270 + v * 540 / T, Y = v => 130 - v * 250 / MAX, from = Math.max(0, pts.length - 1 - T);
    box_.innerHTML = scene(`<path d="M-270-130V130H270" fill="none" stroke="var(--soft)" stroke-width="2"/>${[16, 32, 48, 64].map(v => `<path d="M-270 ${Y(v)}H270" stroke="var(--line)" stroke-width="1"/>${txt(v, 12, { x: -278, y: Y(v) + 4, a: 'end', c: 'var(--soft)', b: 500 })}`).join('')}${th < MAX ? `<path d="M-270 ${Y(th)}H270" stroke="${C.sage}" stroke-width="2.400" stroke-dasharray="7 6"/>${txt('ngưỡng', 12, { x: 268, y: Y(th) - 7, a: 'end', c: 'var(--soft)' })}` : ''}<path d="${pts.slice(from).map((v, i) => `${i ? 'L' : 'M'}${r1(X(i))} ${r1(Y(Math.min(MAX, v)))}`).join('')}" fill="none" stroke="${C.coral}" stroke-width="3.600" stroke-linejoin="round" stroke-linecap="round"/>${loss.filter(x => x >= from).map(x => `<g transform="translate(${X(x - from)} ${Y(Math.min(MAX, pts[x]))})">${zoom(.8, mark(false, 0))}</g>`).join('')}<circle cx="${X(pts.length - 1 - from)}" cy="${Y(Math.min(MAX, w))}" r="6" fill="${C.coral}" stroke="${OL}" stroke-width="1.500"/>${txt('cwnd (gói)', 12.5, { x: -262, y: -138, a: 'start', c: 'var(--soft)' })}${txt('thời gian, mỗi vạch là một RTT', 12.5, { x: 268, y: 150, a: 'end', c: 'var(--soft)' })}`, '-316 -160 624 324');
    press(el, 'm', algo); if (msg) $(el, '.note').innerHTML = inline(msg); $(el, '.facts').innerHTML = kv([['cwnd', `${Math.round(w)} gói`], ['Ngưỡng', th < MAX ? `${Math.round(th)} gói` : 'chưa có'], ['Số RTT', t]]); };
  const drop = why => { loss.push(pts.length - 1); wmax = w; since = 0; const k = algo ? .7 : .5; w = th = Math.max(2, w * k); draw(`${why} Cửa sổ còn ${algo ? '70%' : 'một nửa'}. ${algo ? '**CUBIC** vọt nhanh về gần mức cũ, đi chậm quanh đó, rồi mới thử lên cao hơn.' : 'Sau đó tăng đều, mỗi RTT thêm một gói.'}`); };
  const step = () => { t++; since++; let msg = ''; if (w < th) { w = Math.min(w * 2, th); if (w >= th && th < MAX) msg = 'Chạm ngưỡng: chuyển sang **congestion avoidance**, tăng chậm lại.'; } else if (algo) { const K_ = Math.cbrt(wmax * .3 / .05); w = Math.max(w, .05 * (since - K_) ** 3 + wmax); } else w += 1; pts.push(w); if (w >= 60) drop('Đường truyền đầy, router bỏ gói.'); else draw(msg); };
  const play = () => { stop = every(600, step); $(el, '.go').textContent = 'Dừng'; };
  $(el, '.go').onclick = () => { if (stop) { stop(); stop = null; $(el, '.go').textContent = 'Chạy tiếp'; } else play(); }; $(el, '.lose').onclick = () => drop('Bạn vừa làm mất một gói.'); $(el, '.back').onclick = reset;
  el.querySelectorAll('[data-m]').forEach(b => b.onclick = () => { algo = +b.dataset.m; reset(); }); reset(); play();
};

/* Phòng khám: chạy lệnh, xem kết quả, rồi đoán bệnh. cases: [{ say, cmds: [[lệnh, in ra, bệ, đạt?]], a: vị trí đáp án, opts: [..], w }] */
VIZ.doctor = (el, c) => {
  let i = 0, ran, right = 0, got; const PATH = [['Máy bạn', 'pc'], ['Router', 'router'], ['Internet', 'cloud'], ['DNS', 'db'], ['Web server', 'server']], AT = [[-208, 58], [-96, -40], [44, 22], [122, -108], [206, 84]];
  const paint = live(lay(el, c, '<div class="ask"></div>'), '-306 -196 612 372');
  const draw = () => {
    if (i >= c.cases.length) { paint(pads(...AT.map((p, k) => pad(...p, 100, 80, PATH[k][0], DEV[PATH[k][1]]())))); $(el, '.ask').innerHTML = `<p class="big">${right} trên ${c.cases.length} ca</p>` + bar('<button type="button" class="go">Khám lại</button>'); $(el, '.go').onclick = () => { i = right = 0; begin(); }; return; }
    const x = c.cases[i], seen = {}; ran.forEach(k => { const [, , n, ok] = x.cmds[k]; if (n !== undefined && seen[n] !== false) seen[n] = ok; });
    paint([[0, 1], [1, 2], [2, 3], [2, 4]].map(([a, b]) => rod(AT[a], AT[b], { c: C.stone })).join('') + pads(...AT.map((p, k) => pad(...p, 100, 80, PATH[k][0], DEV[PATH[k][1]](), { c: seen[k] === undefined ? undefined : seen[k] ? '#d5e4cf' : '#f1c0b0' }))) + AT.map((p, k) => seen[k] === undefined ? '' : `<g transform="translate(${p[0]} ${p[1] - 62})">${mark(seen[k], 0)}</g>`).join(''));
    const k = ran[ran.length - 1];
    $(el, '.ask').innerHTML = `<p class="case"><b>Ca ${i + 1}.</b> ${inline(x.say)}</p>${bar(x.cmds.map((m, j) => `<button type="button" class="cmd" data-c="${j}" aria-pressed="${j === k}">${esc(m[0])}</button>`).join(''))}<div class="console" style="--n:${Math.max(...x.cmds.map(m => m[1].split('\n').length))}" aria-live="polite">${k === undefined ? 'Bấm một lệnh để chạy.' : esc(x.cmds[k][1])}</div>` + (got === undefined ? `<span class="lab">Bệnh là gì?</span>${bar(x.opts.map((o, j) => `<button type="button" data-a="${j}">${esc(o)}</button>`).join(''))}` : `<p class="note"><span class="${got ? 'good' : 'no'}">${got ? 'Đúng.' : `Chưa đúng, là: ${esc(x.opts[x.a])}.`}</span> ${inline(x.w)}</p>` + bar(`<button type="button" class="go">${i < c.cases.length - 1 ? 'Ca tiếp' : 'Xem điểm'}</button>`));
    el.querySelectorAll('[data-c]').forEach(b => b.onclick = () => { ran = [...ran.filter(z => z !== +b.dataset.c), +b.dataset.c]; draw(); }); el.querySelectorAll('[data-a]').forEach(b => b.onclick = () => { got = +b.dataset.a === x.a; right += got; draw(); });
    const g = $(el, '.go'); if (g) g.onclick = () => { i++; begin(); };
  };
  const begin = () => { ran = []; got = undefined; draw(); }; begin();
};
