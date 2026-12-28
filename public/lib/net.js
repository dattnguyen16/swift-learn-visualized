// Sơ đồ hệ thống: các thiết bị, sơ đồ có gói tin chạy trên dây, và sơ đồ trao đổi theo thời gian. Khoá nào dùng thì nạp sau lib/viz.js và lib/stage.js.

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
  none: () => '',
  // những thành phần hay gặp trong một hệ thống
  user: c => at(-13, 6, 0, pawn(c || C.coral)) + at(16, -2, 0, zoom(.5, phone(''))),
  rider: () => at(-13, 6, 0, pawn(C.sage, '', { cap: 1 })) + at(16, -2, 0, zoom(.5, phone(''))),
  cache: c => box(-20, -20, 0, 40, 40, 30, c || C.amber) + on('L', 0, 20, 0, `<path d="M3-27l-11 14h7l-3 10 12-14h-7z" fill="#fffaf5" stroke="${OL}" stroke-width="1.500" stroke-linejoin="round"/>`) + at(0, 0, 30, box(-13, -13, 0, 26, 26, 6, lite(c || C.amber, .5))),
  queue: () => zoom(.86, belt(84) + [-26, 0, 26].map(x => at(x, 0, 28, zoom(.5, crate(undefined, C.peach)))).join('')),
  cdn: () => box(-17, -17, 0, 34, 34, 30, C.lav) + on('L', 0, 17, 0, [0, 1].map(i => `<rect x="-13" y="${-26 + i * 13}" width="26" height="8" rx="2" fill="#2a231f"/><circle cx="-8" cy="${-22 + i * 13}" r="1.900" fill="#9cdc9c"/>`).join('')) + `<g transform="translate(0 -52)"><circle r="16" fill="#e4eef0" stroke="${OL}" stroke-width="1.600"/><path d="M-16 0h32M0-16v32M-12-10q12 6 24 0M-12 10q12-6 24 0M0-16q-14 16 0 32q14-16 0-32" fill="none" stroke="${OL}" stroke-width="1.200"/></g>`,
  bucket: () => cyl(0, 0, 0, 19, 28, C.steel, '#5d5650') + at(-4, 0, 22, zoom(.62, frame())) + at(9, 6, 20, zoom(.62, frame(C.sage))) + `<path d="M-21-30a22 22 0 0 1 43 0" fill="none" stroke="${OL}" stroke-width="2.200"/>`,
  push: () => bell(),
  search: () => [0, 1].map(i => cyl(0, 0, i * 15, 17, 13, C.lav)).join('') + `<g transform="translate(13 -36)"><circle r="11" fill="#fffaf5" stroke="${OL}" stroke-width="3"/><path d="M8 8l9 10" stroke="${OL}" stroke-width="5" stroke-linecap="round"/></g>`,
  map: () => box(-28, -24, 0, 56, 48, 5, '#dfe9d8') + on('T', 0, 0, 5, '<path d="M-28-6h56M-8-24v48M10-24v48M-28 12h56" stroke="#fff" stroke-width="4"/>') + `<path d="M0-8c-10-14-13-19-13-26a13 13 0 0 1 26 0c0 7-3 12-13 26z" fill="${C.coral}" stroke="${OL}" stroke-width="1.600"/><circle cy="-34" r="4.500" fill="#fffaf5" stroke="${OL}" stroke-width="1.300"/>`,
  bank: () => box(-27, -19, 0, 54, 38, 6, C.stone) + [-18, -6, 6, 18].map(x => box(x - 3, 10, 6, 6, 6, 24, C.cream)).join('') + box(-27, -19, 30, 54, 38, 6, C.stone) + `<path d="${poly([P(-27, 19, 36), P(27, 19, 36), P(0, 19, 54)], 2)}" fill="${C.amber}" stroke="${OL}" stroke-width="1.500"/>`,
  gate: () => box(-30, -8, 0, 12, 16, 34, C.stone) + box(18, -8, 0, 12, 16, 34, C.stone) + box(-18, -3, 20, 36, 6, 7, C.coral) + on('L', 0, 3, 20, '<path d="M-12-7l5 7M-2-7l5 7M8-7l5 7" stroke="#fffaf5" stroke-width="3"/>'),
  auth: () => box(-20, -16, 0, 40, 32, 10, C.stone) + at(0, 0, 10, lock(0)),
  store: c => zoom(.8, [0, 1].map(i => cyl(0, 0, i * 15, 17, 13, c || C.sage)).join('')),
  logs: () => box(-24, -4, 0, 48, 8, 44, C.dark, { r: 4 }) + on('L', 0, 4, 0, `<rect x="-20" y="-40" width="40" height="34" rx="2" fill="#26201d"/><path d="M-15-12l8-9 7 5 9-14 7 6" fill="none" stroke="#9cdc9c" stroke-width="2.400" stroke-linejoin="round"/>`)
};
const TONE = { ip: C.coral, eth: C.sage, ask: C.amber, amber: C.amber, ans: C.lav, bad: C.red, data: C.peach, safe: '#7fae8b', plain: C.cream };
// gói hàng đi trên dây, nhãn (nếu có) nổi phía trên, hoặc nằm dưới khi low
const parcel = (s, c = 'data', low) => box(-10, -10, 0, 20, 20, 13, TONE[c] || c) + (s ? `<g transform="translate(0 ${low ? 25 : -38})">${pill(s, { c: c === 'bad' ? 'bad' : undefined, k: .82 })}</g>` : '');

/* Sơ đồ mạng. nodes: { mã: [X, Y, thiết bị, nhãn, màu bệ, 1 nếu ghi nhãn ở mặt phải] }, links: ['a-b' hoặc ['a-b', 'nhãn', màu]], size: cỡ bệ.
   frames: { p: [[chỗ, nhãn, màu, 'trên' hoặc 'dưới' nếu muốn tự chọn phía đặt nhãn]…] gói hàng, chỗ là 'a' hoặc 'a>b' (giữa đường); hot: 'a b' bệ sáng; tag: { a: 'chữ' };
             run: ['a-b'] dây có tín hiệu; cut: ['a-b'] dây đứt; kv: [[tên, giá trị]…] bảng nhỏ; o: in ra; n: lời }
   modes: [{ name, frames }] nếu có vài tình huống. walls: [[X, Y, w, d, nhãn, màu, dời nhãn dọc cạnh]] nền chung cho vài bệ */
const NETBOX = '-306 -200 612 400';
const netDraw = (c, f) => {
  const [w, d] = c.size || [112, 88], at_ = k => c.nodes[k].slice(0, 2), hot = (f.hot || '').split(' '), run = f.run || [], cut = f.cut || [];
  const rods = c.links.map(l => { const [ab, label, col] = [l].flat(), [a, b] = ab.split('-'), back = run.includes(`${b}-${a}`), A = at_(back ? b : a), B = at_(back ? a : b), off = cut.includes(ab), on_ = back || run.includes(ab);
    const mid = [(A[0] + B[0]) / 2, (A[1] + B[1]) / 2];
    return (off ? ghost(rod(A, B, { c: C.stone }), .35) : rod(A, B, { c: col || (on_ ? C.coral : C.stone), run: on_ ? 1.6 : 0 })) + (off ? `<g transform="translate(${mid})">${mark(false, 0)}</g>` : ''); }).join('');
  const names = c.links.map(l => { const [ab, label] = [l].flat(); if (!label) return ''; const [a, b] = ab.split('-').map(at_); return `<g transform="translate(${(a[0] + b[0]) / 2} ${(a[1] + b[1]) / 2 - (cut.includes(ab) ? 24 : 0)})">${pill(label, { k: .86, c: 'amber' })}</g>`; }).join('');
  const zones = (c.walls || []).map(([X, Y, zw, zd, s, col, sx = 0]) => `<g transform="translate(${X} ${Y})"><path d="${poly([P(-zw / 2, -zd / 2, -PH), P(zw / 2, -zd / 2, -PH), P(zw / 2, zd / 2, -PH), P(-zw / 2, zd / 2, -PH)], 12)}" fill="${col || C.sage}" fill-opacity=".22" stroke="${col || C.sage}" stroke-width="2" stroke-dasharray="6 5"/>${s ? word('T', sx, zd / 2 - 8, -PH, s, 13.5, { c: 'var(--soft)' }) : ''}</g>`).join('');
  const base = zones + rods + pads(...Object.entries(c.nodes).map(([k, [X, Y, kind, label, col, R]]) => pad(X, Y, w, d, f.name?.[k] || label, (f.dim || '').split(' ').includes(k) ? ghost(DEV[kind](c.nodes[k].tint), .3) : DEV[kind](c.nodes[k].tint), { hot: hot.includes(k), c: col, R }))) + names +
    Object.entries(f.tag || {}).map(([k, s]) => { const [X, Y] = at_(k), t = [s].flat(); return tag(X, Y - 74, t[0], { c: t[1] || 'act' }); }).join('');
  // tra xong cả hai đầu rồi mới dùng where làm khoá: Safari 15.4 đọc nửa chuỗi chưa dùng tới thành ký tự rỗng nếu chuỗi gốc có dấu tiếng Việt
  const seat = {}, items = (f.p || []).map(([where, s, col, side], i) => { const [a, b] = where.split('>'), A = at_(a), B = b && at_(b), n = seat[where] = (seat[where] || 0) + 1;
    const p = B ? [(A[0] + B[0]) / 2, (A[1] + B[1]) / 2 + 4] : [A[0] + 4 + (n - 1) * 30, A[1] + 30 - (n - 1) * 12];
    // dây dốc lên về bên phải hoặc gần thẳng đứng: phía trên giữa dây là tên của bệ kia, nên treo nhãn xuống dưới
    const dx = B ? B[0] - A[0] : 0, dy = B ? B[1] - A[1] : 0, low = side === undefined ? Math.abs(dy) > 8 && dx * dy < 0 || Math.abs(dy) > 60 && Math.abs(dx) < 60 : side === 'dưới'; return item(i, p, parcel(s, col, low)); });
  return [base, items];
};
const kv = rows => rows ? `<div class="kv">${rows.map(([a, b, hot]) => `<span${hot ? ' class="hot"' : ''}><small>${a}</small><b>${inline(String(b))}</b></span>`).join('')}</div>` : '';
VIZ.net = (el, c) => {
  const modes = c.modes || [{ frames: c.frames }], all = modes.flatMap(m => m.frames), lines = Math.max(0, ...all.map(f => f.o ? f.o.split('\n').length : 0)), hasKv = all.some(f => f.kv), many = all.length > modes.length;
  const box_ = lay(el, c, (c.modes ? bar(pick('m', modes.map(m => m.name))) : '') + NOTE + (hasKv ? '<div class="facts"></div>' : '') + (lines ? `<div class="console" style="--n:${lines}" aria-label="Kết quả"></div>` : '') + (many ? STEPS : '')), paint = live(box_, c.vb || NETBOX);
  const draw = f => { paint(...netDraw(c, f)); if (INFO.strict) tell(el, netSay(c, f)); $(el, '.note').innerHTML = inline(f.n); if (hasKv) $(el, '.facts').innerHTML = kv(f.kv || []); if (lines) $(el, '.console').textContent = f.o || '…'; };
  const start = i => { if (c.modes) press(el, 'm', i); many ? walk(el, modes[i].frames, draw) : draw(modes[i].frames[0]); };
  el.querySelectorAll('[data-m]').forEach(b => b.onclick = () => start(+b.dataset.m)); start(0);
};
// lời tả sơ đồ, sinh ra từ chính khai báo nên luôn khớp với hình
const netSay = (c, f) => { const nm = k => f.name?.[k] || c.nodes[k][3], ab = l => [l].flat()[0].split('-').map(nm);
  return `Sơ đồ gồm ${Object.keys(c.nodes).map(nm).join(', ')}. ${c.links.map(l => `${ab(l)[0]} nối với ${ab(l)[1]}`).join(', ')}.` + (f.cut?.length ? ` Bị đứt: ${f.cut.map(l => ab(l).join(' và ')).join(', ')}.` : '') +
    (f.p || []).map(([w, s]) => { const [a, b] = w.split('>'); return s ? b ? ` “${s}” đang đi từ ${nm(a)} tới ${nm(b)}.` : ` “${s}” nằm ở ${nm(a)}.` : b ? ` Có gói đang đi từ ${nm(a)} tới ${nm(b)}.` : ''; }).join('') + Object.entries(f.tag || {}).map(([k, s]) => ` ${nm(k)}: ${[s].flat()[0]}.`).join(''); };
// cảnh đứng yên dùng cùng cách khai báo
const netStill = (name, c, f = {}) => SCENES[name] = () => { const [a, items] = netDraw(c, f); return scene(a + items.map(([, x, y, s]) => `<g transform="translate(${x} ${y})">${s}</g>`).join(''), c.vb || NETBOX); };

/* Sơ đồ trao đổi: mỗi cột một máy, thời gian đi xuống. cols: [[tên, thiết bị]], rows: [[từ, tới, chữ, màu, lời, trạng thái cột]]
   to: null là gói bị mất. rtt: [[hàng đầu, hàng cuối, chữ]]. states: { chỉ số cột: chữ } hiện dưới mũi tên */
VIZ.ladder = (el, c) => {
  const modes = c.modes || [c], rowsMax = Math.max(...modes.map(m => m.rows.length)), many = modes.length > 1, hasKv = modes.some(m => m.rows.some(r => r[5]));
  const box_ = lay(el, c, (many ? bar(pick('m', modes.map(m => m.name))) : '') + NOTE + (hasKv ? '<div class="facts"></div>' : '') + STEPS), H = 372, top = 78, gap = Math.min(44, (H - top - 24) / rowsMax), k = K() > 1 ? 1.18 : 1;
  const room = box_.getBoundingClientRect(), W = innerWidth < 1200 ? 612 : Math.min(980, Math.max(612, (H + 16) * room.width / (room.height || 1)));   // khung rộng thì các cột dãn ra, nhãn đỡ che mũi tên
  const start = mi => {
    if (many) press(el, 'm', mi); const m = modes[mi], cols = m.cols || c.cols, X = i => (cols.length === 1 ? 0 : (i / (cols.length - 1) - .5) * (W - 192)), Y = r => -H / 2 + top + 14 + r * gap;
    walk(el, m.rows.map((_, i) => ({ i })), ({ i }) => {
      const heads = cols.map(([n, d], x) => `<path d="M${X(x)} ${-H / 2 + top - 4}V${H / 2}" stroke="var(--soft)" stroke-width="2.200" stroke-dasharray="1 7" stroke-linecap="round"/><g transform="translate(${X(x)} ${-H / 2 + 40})">${zoom(.8, DEV[d]())}</g><g transform="translate(${X(x)} ${-H / 2 + 64})">${pill(n, { k: .92 })}</g>`).join('');
      const arrows = m.rows.slice(0, i + 1).map(([a, b, s, col = 'data'], r) => { const now = r === i, lost = b < 0, x1 = X(a), to = lost ? -b - 1 : b, all = Math.abs(X(to) - x1), wide = pillW(s, {}) * K(), size = Math.min(k * .9, all * (lost ? .84 : 1) / wide), x2 = lost ? x1 + Math.sign(X(to) - x1) * Math.max(all * .55, wide * size + 12) : X(to), y1 = Y(r), y2 = y1 + (a === to ? 0 : gap * .42), dir = Math.sign(x2 - x1), color = lost ? C.red : TONE[col] === C.cream ? C.stone : TONE[col];
        if (a === to) { const far = Math.max(0, W / 2 - 6 - pillW(s, {}) * K() * k * .46); return `<g transform="translate(${Math.max(-far, Math.min(far, x1))} ${y1 + 6})">${pill(s, { c: col === 'bad' ? 'bad' : col === 'safe' ? 'fin' : 'amber', k: k * .92 })}</g>`; }
        const line = `M${x1 + dir * 5} ${y1}L${x2 - dir * 11} ${y2}`; return `<g><g opacity="${now ? 1 : .7}"><path d="${line}" stroke="${OL}" stroke-width="${now ? 6.6 : 5.2}" stroke-linecap="round"/><path d="${line}" stroke="${color}" stroke-width="${now ? 4 : 2.8}" stroke-linecap="round"/></g><g transform="translate(${(x1 + x2 - (lost ? dir * 8 : 0)) / 2} ${(y1 + y2) / 2 - 1})">${pill(s, { k: size, c: lost ? 'bad' : now ? 'act' : undefined })}</g>${lost ? `<g transform="translate(${x2} ${y2})">${zoom(K() > 1 ? 1 : .8, mark(false, 0))}</g>` : `<path d="M${x2 - dir * 3} ${y2 + .5}l${-dir * 14} -8.500l${dir * 1} 15z" fill="${color}" stroke="${OL}" stroke-width="1.300" stroke-linejoin="round"/>`}</g>`; }).join('');
      const marks = (m.rtt || []).filter(([, z]) => i >= z).map(([a, z, s]) => `<path d="M${54 - W / 2} ${Y(a) - 4}h-10V${Y(z) + gap * .5}h10" fill="none" stroke="var(--acc)" stroke-width="2.400"/><g transform="translate(${38 - W / 2} ${(Y(a) + Y(z) + gap * .4) / 2}) rotate(-90)">${pill(s, { k: .8, c: 'amber' })}</g>`).join('');
      box_.innerHTML = scene(heads + arrows + marks, `${-W / 2} ${-H / 2 - 8} ${W} ${H + 16}`);
      if (INFO.strict) tell(el, `Sơ đồ trao đổi giữa ${cols.map(x => x[0]).join(', ')}. ` + m.rows.slice(0, i + 1).map(([a, b, t], r) => `${r + 1}. ` + (a === b ? `Tại ${cols[a][0]}: ${t}` : `${cols[a][0]} gửi “${t}” tới ${cols[b < 0 ? -b - 1 : b][0]}${b < 0 ? ' nhưng bị mất giữa đường' : ''}`)).join('. '));
      $(el, '.note').innerHTML = inline(m.rows[i][4]); if (hasKv) $(el, '.facts').innerHTML = kv(m.rows.slice(0, i + 1).findLast(r => r[5])?.[5] || []);
    });
  };
  el.querySelectorAll('[data-m]').forEach(b => b.onclick = () => start(+b.dataset.m)); start(0);
};

/* Khai báo sơ đồ bằng một lưới chữ: gridOf('app lb api1 db / . . api2 .', 'app-lb lb-api1 lb-api2 api1-db'). Dấu / xuống hàng, dấu . là ô trống.
   Hình và nhãn của mỗi mã lấy trong KIT theo phần chữ của mã (api1 dùng mục api), muốn nhãn khác thì viết api1=Server_A. Khoá thêm mục bằng Object.assign(KIT, …) */
const KIT = { app: ['phone', 'App'], user: ['user', 'Khách'], rider: ['rider', 'Shipper'], shop: ['shop', 'Quán'], web: ['pc', 'Trình duyệt'], lb: ['lb', 'Load balancer'], api: ['server', 'Server'], db: ['db', 'Database'], cache: ['cache', 'Cache'], queue: ['queue', 'Hàng đợi'], work: ['server', 'Worker', C.sage], cdn: ['cdn', 'CDN'], file: ['bucket', 'Kho tệp'], push: ['push', 'APNs, FCM'], find: ['search', 'Kho tìm kiếm'], map: ['map', 'Bản đồ'], pay: ['bank', 'Cổng thanh toán'], gate: ['gate', 'Cổng vào'], auth: ['auth', 'Đăng nhập'], local: ['store', 'Kho trong máy'], log: ['logs', 'Theo dõi'], net: ['cloud', 'Internet'] };
const gridOf = (rows, links, o = {}) => {
  const R = rows.split('/').map(r => r.trim().split(/\s+/)), n = Math.max(...R.map(r => r.length)), m = R.length, nodes = {}, X0 = [0, 0, 148, 196, 214, 226, 236][n] || 240, zig = m === 1 ? n > 3 ? 46 : 0 : m === 2 && n > 3 ? 20 : 0;
  R.forEach((r, j) => r.forEach((t, i) => { if (t === '.') return; const [k, label] = t.split('='), [kind, name, col] = KIT[k] || KIT[k.replace(/\d+$/, '')], no = k.match(/\d+$/);
    const X = n === 1 ? 0 : -X0 + 2 * X0 / (n - 1) * i, Y = (m === 1 ? n < 4 ? (i - (n - 1) / 2) * -34 : 10 : m === 2 ? j ? 80 : -72 : -118 + 236 / (m - 1) * j) + (zig && (i % 2 ? zig : -zig));
    nodes[k] = [X, Y, kind, label ? label.replaceAll('_', ' ') : name + (no ? ` ${no}` : ''), o.color?.[k]]; if (col) nodes[k].tint = col; }));
  // bệ to hết mức mà không đè lên nhau
  const at_ = Object.values(nodes), ok = S => at_.every(([x, y], i) => Math.abs(x) + S * .433 < 304 && at_.every(([u, v], j) => j <= i || Math.abs(x - u) / (S * .866) + Math.max(0, Math.abs(y - v) - 34) / (S * .5) >= 1.02));
  let S = 214; while (S > 110 && !ok(S)) S -= 4;
  return { nodes, links: (links || '').split(/\s+/).filter(Boolean).map(l => { const [ab, label] = l.split('='); return label ? [ab, label.replaceAll('_', ' ')] : ab; }), size: [Math.round(S * .56), Math.round(S * .44)], ...o };
};
// một khung: [lời, 'app>lb ask đặt đơn; db data 120 đơn', thêm]. Bệ sáng và dây chạy tự suy ra từ gói hàng, muốn khác thì ghi hot, run trong phần thêm
const shotAt = (c, [n, p = '', x = {}]) => { const ps = p.split(';').map(s => s.trim()).filter(Boolean).map(s => { const [w, col, ...t] = s.split(' '); return TONE[col] ? [w, t.join(' '), col] : [w, [col, ...t].join(' ').trim(), 'data']; }), ends = ps.map(q => q[0].split('>'));
  return { n, p: ps, hot: ends.map(e => e.at(-1)).join(' '), run: ends.filter(e => e[1]).map(e => e.join('-')), ...x }; };
// v: sys('Tên', lưới, dây, [khung, …]) hoặc { 'tên nút': [khung, …], … } khi có vài tình huống
const sys = (title, rows, links, frames, o = {}) => { const c = gridOf(rows, links, o.map); return ['net', { title, ...c, ...o, ...(Array.isArray(frames) ? { frames: frames.map(f => shotAt(c, f)) } : { modes: Object.entries(frames).map(([name, fs]) => ({ name, frames: fs.map(f => shotAt(c, f)) })) }) }]; };
// v: seq('Tên', 'app Server=api', [['0>1 ask Đặt đơn', 'lời', giá trị], …]). '0x1' là gói bị mất, '1 amber tạo đơn' là việc làm tại chỗ. Vài tình huống thì đưa { 'tên nút': [hàng, …] }
const seqRows = rows => rows.map(([s, n, v]) => { const [w, col, ...t] = s.split(' '), [a, b] = w.split(/[>x]/).map(Number), text = t.join(' '); return [a, w.includes('x') ? -b - 1 : w.includes('>') ? b : a, text, col, n, v]; });
const seq = (title, cols, rows, o = {}) => { const C_ = cols.split(/\s+/).map(t => { const [k, label] = t.split('='), [kind, name] = KIT[k] || KIT[k.replace(/\d+$/, '')]; return [label ? label.replaceAll('_', ' ') : name, kind]; });
  return ['ladder', { title, cols: C_, ...o, ...(Array.isArray(rows) ? { rows: seqRows(rows) } : { modes: Object.entries(rows).map(([name, r]) => ({ name, rows: seqRows(r) })) }) }]; };

/* Hình đứng yên khai báo ngay trong bước: v: pic('lời tả', () => scene(…)), hoặc v: chart('app db', 'app-db', 'app>db đọc') với lời tả tự sinh */
VIZ.pic = (el, c) => { el.innerHTML = `<div class="scene">${c.draw()}</div>`; tell(el, c.alt); };
const pic = (alt, draw) => ['pic', { alt, draw }];
const chart = (rows, links, p, x, o) => { const c = gridOf(rows, links, o), f = shotAt(c, ['', p, x]); return pic(netSay(c, f), () => { const [a, items] = netDraw(c, f); return scene(a + items.map(([, X, Y, s]) => `<g transform="translate(${X} ${Y})">${s}</g>`).join(''), o?.vb || NETBOX); }); };
