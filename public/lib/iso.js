// Bộ vẽ isometric. Trục x đi xuống bên phải, y đi xuống bên trái, z đi lên.
// Mỗi cảnh là vài bệ (pad) đặt trên nền lưới; trên bệ là các khối, quân cờ và nhãn ghép từ những hình cơ bản dưới đây.
const OL = '#3b2d27';
const C = { coral: '#d67c5c', peach: '#f2a987', amber: '#e5b96c', sage: '#9cc19a', lav: '#b4aedc', cream: '#fbf3ec', stone: '#dacec4', steel: '#aea8a3', dark: '#3d3531', red: '#c4472f', broth: '#e2a552', pad: '#eedccf' };
const inkOn = c => c === C.red ? '#fff' : c === C.coral ? '#21130e' : OL;   // màu chữ đủ rõ trên từng màu khối
// khung hình hẹp hoặc thấp (điện thoại, laptop nhỏ) thì hình bị thu nhỏ, nên chữ trong hình phải to hơn
const K = () => { const w = innerWidth, h = innerHeight; return w < 600 || h < 520 || w >= 1200 && (w < 1280 || h < 860) ? 1.3 : 1; };
const I = (x, y, z = 0) => [(x - y) * .866, (x + y) * .5 - z];
const r1 = v => +v.toFixed(1), P = (x, y, z) => I(x, y, z).map(r1);
const mix = (h, to, k) => '#' + [1, 3, 5].map(i => Math.round(parseInt(h.slice(i, i + 2), 16) * (1 - k) + parseInt(to.slice(i, i + 2), 16) * k).toString(16).padStart(2, '0')).join('');
const lite = (c, k = .4) => mix(c, '#ffffff', k), deep = (c, k = .14) => mix(c, '#5a2c1a', k);
// đa giác bo góc: r là bán kính chung, hoặc một mảng cho từng góc
const poly = (ps, r = 0) => ps.map((p, i) => {
  const R = Array.isArray(r) ? r[i] : r, to = q => { const d = Math.hypot(q[0] - p[0], q[1] - p[1]), k = Math.min(R / d, .5); return p.map((v, j) => r1(v + (q[j] - v) * k)).join(' '); };
  return `${i ? 'L' : 'M'}${R ? `${to(ps[(i || ps.length) - 1])}Q${p.map(r1).join(' ')} ${to(ps[(i + 1) % ps.length])}` : p.map(r1).join(' ')}`;
}).join('') + 'Z';
const at = (x, y, z, s) => `<g transform="translate(${P(x, y, z).join(' ')})">${s}</g>`;

/* Chữ và hình phẳng dán lên một mặt: L mặt trước trái, R mặt trước phải, T mặt trên, U mặt trên nhưng đọc theo cạnh phải */
const MAT = { L: '.866 .5 0 1', R: '.866 -.5 0 1', T: '.866 .5 -.866 .5', U: '.866 -.5 .866 .5' };
const on = (side, x, y, z, s) => `<g transform="matrix(${MAT[side]} ${P(x, y, z).join(' ')})">${s}</g>`;
// màn hẹp thì chữ nhỏ tự to lên, trừ khi nơi gọi đã tự tính cỡ (o.raw)
const txt = (s, size, o = {}) => { if (size < 15 && !o.raw) size = r1(size * K()); const w = String(s).length * size * .6; return `<text x="${o.x || 0}" y="${o.y || 0}" font-size="${size}" font-weight="${o.b || 700}" text-anchor="${o.a || 'middle'}" ${o.w && w > o.w ? `textLength="${o.w}" lengthAdjust="spacingAndGlyphs"` : ''} style="fill:${o.c || OL}">${esc(s)}</text>`; };
const word = (side, x, y, z, s, size = 14, o) => on(side, x, y, z, txt(s, size, o));

/* Khối hộp: hai mặt bên không viền giữa, một nét sáng chạy dọc mép trên. Viền vẽ sau nét sáng, không thì hai đầu nét sáng đè lên viền, lộ ra khi vẽ to như ở biểu tượng app */
const box = (x, y, z, w, d, h, c, o = {}) => {
  const r = o.r ?? 3, up = z + h, A = I(x, y, up), B = I(x + w, y, up), D = I(x, y + d, up), F = I(x + w, y + d, up), dn = p => [p[0], p[1] + h], [Le, Ri] = [o.l || deep(c), o.f || c], hi = Math.min(2, h / 3);
  return `<path d="${poly([A, B, dn(B), dn(F), dn(D), D], r)}" fill="${Le}"/><path d="${poly([F, B, dn(B), dn(F)], [0, 0, r, 0])}" fill="${Ri}"/>
  <path d="M${D.map(r1).join(' ')}L${F.map(r1).join(' ')}L${B.map(r1).join(' ')}" transform="translate(0 ${hi})" fill="none" stroke="#fff" stroke-opacity=".6" stroke-width="1.4" stroke-linejoin="round"/>
  <path d="${poly([A, B, dn(B), dn(F), dn(D), D], r)}" fill="none" stroke="${OL}" stroke-width="${o.sw || 1.5}"/>
  <path d="${poly([A, B, F, D], r)}" fill="${o.t || lite(c)}" stroke="${OL}" stroke-width="${o.sw || 1.5}"/>`;
};
const cyl = (x, y, z, r, h, c, top) => {
  const [a, b] = I(x, y, z), X = r1(r * 1.2247), Y = r1(r * .7071), t = b - h, m = a + .2 * X, q = .98 * Y;
  return `<path d="M${a - X} ${t}V${b}A${X} ${Y} 0 0 0 ${a + X} ${b}V${t}Z" fill="${c}"/><path d="M${m} ${t + q}V${b + q}A${X} ${Y} 0 0 0 ${a + X} ${b}V${t}A${X} ${Y} 0 0 1 ${m} ${t + q}Z" fill="${deep(c)}"/>
  <path d="M${a - X} ${t}V${b}A${X} ${Y} 0 0 0 ${a + X} ${b}V${t}" fill="none" stroke="${OL}" stroke-width="1.5"/><ellipse cx="${a}" cy="${t}" rx="${X}" ry="${Y}" fill="${top || lite(c)}" stroke="${OL}" stroke-width="1.5"/>`;
};

/* Bệ: tâm mặt trên nằm ở (X, Y) trên hình. Nhãn viết ở mặt bên trái (hoặc phải, với o.R) */
const PH = 24;
const slab = (w, d, label, o = {}) => {
  const x = -w / 2, y = d / 2, L = P(x, y), R = P(-x, -y), F = P(-x, y), tick = ([a, b], s) => [[-7, -1], [PH / 2 - 3, -1], [PH / 2 + 3, 1], [PH + 7, 1]].map(([v, up]) => `M${r1(a + s * 8)} ${r1(b + v)}l${s * 15} ${up * 8.7}`).join('');
  return `<path class="shade" d="${poly([L, F, R].flatMap((p, i) => i === 1 ? [[p[0], p[1] + PH + 26]] : [[p[0] + (i ? 14 : -6), p[1] + PH + 6]]).concat([[0, 0]]), 14)}"/>` +
    (o.hot ? `<path class="ring" d="${poly([P(x - 13, y + 13), P(-x + 13, y + 13), P(-x + 13, -y - 13), P(x - 13, -y - 13)].map(([a, b]) => [a, b + PH]))}"/>` : '') +
    `<path class="tick" d="${tick(L, -1)}${tick(R, 1)}"/>` +
    box(x, -y, -PH, w, d, PH, o.c || C.pad, { r: 9, t: o.t || lite(o.c || C.pad, .32), l: deep(o.c || C.pad, .08), sw: 1.7 }) +
    (label ? word(o.R ? 'R' : 'L', o.R ? -x : x, y, -17, label, 14.5 * Math.min(K(), 1.15), { x: 13, a: 'start', w: (o.R ? d : w) - 26 }) : '');
};
const pad = (X, Y, w, d, label, inner = '', o = {}) => [Y, `<g transform="translate(${X} ${Y})">${slab(w, d, label, o)}${o.lawn ? `<path d="${poly([P(-w / 2 + 14, -d / 2 + 14), P(w / 2 - 14, -d / 2 + 14), P(w / 2 - 14, d / 2 - 14), P(-w / 2 + 14, d / 2 - 14)], 4)}" fill="${o.lawn}"/>` : ''}${inner}</g>`];
const pads = (...list) => list.sort((a, b) => a[0] - b[0]).map(p => p[1]).join('');

/* Nhãn nổi, thanh nối và đường chấm */
const pillW = (s, o) => Math.max(24, String(s).length * 8 + (o.n !== undefined ? 38 : 20));
const pill = (s, o = {}) => {
  const k = K() * (o.k || 1), n = o.n !== undefined, w = pillW(s, o), c = { act: ['#fbd2bd', OL], fin: ['#dcebd8', '#23482a'], bad: [C.red, '#fff'], idle: ['#fffaf6', '#6d5f57'], amber: ['#fbe5bb', OL] }[o.c] || ['#fffaf6', OL];
  return `<g class="pill" transform="scale(${k})"><rect x="${-w / 2}" y="-13" width="${w}" height="26" rx="13" fill="${c[0]}" stroke="${o.c === 'bad' ? C.red : '#b89c8b'}" stroke-width="1.2"/>${n ? `<circle cx="${-w / 2 + 14}" r="8.500" fill="#b95c37"/><text x="${-w / 2 + 14}" y="4" text-anchor="middle" font-size="11.500" font-weight="800" style="fill:#fff">${o.n}</text>` : ''}${txt(s, 13.3, { x: n ? 9 : 0, y: 4.7, c: c[1], b: 600, raw: 1 })}</g>`;
};
// nhãn ở (X, Y), có thể kèm vạch dẫn xuống độ cao o.to, tại hoành độ o.x
const tag = (X, Y, s, o = {}) => { const x = o.x ?? X, far = 299 - pillW(s, o) * K() / 2; if (K() > 1) X = Math.max(-far, Math.min(far, X)); return `${o.to !== undefined ? `<path d="M${x} ${Y}V${o.to}" stroke="#b89c8b" stroke-width="1.4"/><circle cx="${x}" cy="${o.to}" r="2.600" fill="${OL}"/>` : ''}<g transform="translate(${X} ${Y})">${pill(s, o)}</g>`; };
const num = (X, Y, n) => `<g transform="translate(${X} ${Y}) scale(${K()})"><circle r="11.500" fill="#b95c37" stroke="${OL}" stroke-width="1.300"/><text y="4.500" text-anchor="middle" font-size="13" font-weight="800" style="fill:#fff">${n}</text></g>`;
const calm = matchMedia('(prefers-reduced-motion:reduce)').matches;
// o.run: chấm tín hiệu chạy từ a tới b, mỗi lượt bấy nhiêu giây. Nó chạy vài lượt trong 5 giây rồi thôi, vì hình cứ động mãi thì khó đọc (WCAG 2.2.2)
const rod = (a, b, o = {}) => { const d = `M${a.join(' ')}L${b.join(' ')}`; return `<path d="${d}" stroke="${OL}" stroke-width="7.500" stroke-linecap="round"/><path d="${d}" stroke="${o.c || C.peach}" stroke-width="4.600" stroke-linecap="round"/>${o.run ? `<circle class="sig" cx="${a[0]}" cy="${a[1]}" r="4.500" fill="#fffaf6" stroke="${C.coral}" stroke-width="1.800" style="--x:${r1(b[0] - a[0])}px;--y:${r1(b[1] - a[1])}px;animation-duration:${o.run}s;animation-iteration-count:${Math.max(1, Math.floor(4.9 / o.run))}"/>` : ''}`; };
const arc = (a, b, o = {}) => { const up = o.up ?? 70; return `<path class="arc ${o.cls || ''}" d="M${a.join(' ')}Q${(a[0] + b[0]) / 2} ${Math.min(a[1], b[1]) - up} ${b.join(' ')}" fill="none"/>`; };

/* Quân cờ và đồ vật. Hình nào cũng đứng ở gốc toạ độ, đáy nằm trên mặt bệ */
const pawn = (c = C.coral, s = '', o = {}) => cyl(0, 0, 0, 13, 4, C.cream) + cyl(0, 0, 4, 9.5, 27, c) +
  `<circle cy="-39" r="9.500" fill="${lite(c)}" stroke="${OL}" stroke-width="1.500"/><circle cx="-3.500" cy="-42" r="2.200" fill="#fff" opacity=".85"/>` +
  (o.hat ? `<path d="M-8-44c-10-1-9-14 1-13 2-7 12-7 14 0 10-1 11 12 1 13v5q-8 3-16 0z" fill="#fff" stroke="${OL}" stroke-width="1.500" stroke-linejoin="round"/>` : o.cap ? `<path d="M-9.500-41a9.500 9.500 0 0 1 19 0h6q0 3.500-4 3.500h-21z" fill="${C.red}" stroke="${OL}" stroke-width="1.500" stroke-linejoin="round"/>` : '') + (s ? txt(s, 11, { y: -13, w: 20, c: inkOn(c) }) : '');
const chef = (s, c) => pawn(c || C.peach, s, { hat: 1 });
const card = (s, c = C.amber) => box(-16, -4, 0, 32, 8, 36, c) + on('L', 0, 4, 0, s ? txt(s, 13, { y: -13, w: 27, c: inkOn(c) }) : `<path d="M-9-27h18M-9-19h12M-9-11h15" stroke="${OL}" stroke-width="2.400" stroke-linecap="round"/>`);
const steam = (z = 0, k = 1) => `<g class="steam" transform="translate(0 ${-z}) scale(${k})" fill="none" stroke="#fff" stroke-width="4" stroke-linecap="round"><path d="M-8 0q-6-7 0-13t0-13"/><path d="M6-2q-6-7 0-13t0-13"/></g>`;
const pot = (o = {}) => { const c = o.c || C.steel; return `<path d="M-20-12h-7v7h7M20-12h7v7h-7" fill="none" stroke="${OL}" stroke-width="3.600" stroke-linejoin="round"/>` + cyl(0, 0, 0, 16, 20, c, lite(c, .5)) + `<ellipse cy="-19" rx="15.500" ry="8.600" fill="${o.off ? '#cfc6be' : o.top || C.broth}" stroke="${OL}" stroke-width="1.100"/>` + (o.off ? '' : `<circle cx="-5" cy="-20" r="2.200" fill="#fff" opacity=".6"/><circle cx="6" cy="-17" r="1.600" fill="#fff" opacity=".6"/>` + (o.dry ? '' : steam(26, .8))); };
const stove = (o = {}) => box(-26, -23, 0, 52, 46, 22, C.dark) + on('L', 0, 23, 0, `<rect x="-17" y="-17" width="34" height="12" rx="3" fill="#221c19"/>${o.off ? '' : `<path d="M-12-6q1-7 5-8 1 4 4 4 1-6 5-7 1 6 5 7 1-3 4-3 1 5-1 7z" fill="${C.amber}"/>`}`) + cyl(0, 0, 22, 17, 3, '#6d625c') + at(0, 0, 25, pot(o));
const bowl = (n, k = 1) => `<g transform="scale(${k})"><path d="M-24-15q1 16 14 19h20q13-3 14-19z" fill="${C.cream}" stroke="${OL}" stroke-width="1.500" stroke-linejoin="round"/><path d="M9 4q8-5 11-19h4q-1 16-14 19z" fill="${C.stone}"/><path d="M-21.500-6q8 5 21.500 5t21.500-5" fill="none" stroke="${C.coral}" stroke-width="2.600"/><ellipse cy="-15" rx="24" ry="9" fill="#fff" stroke="${OL}" stroke-width="1.500"/><ellipse cy="-14.500" rx="19.500" ry="6.500" fill="${C.broth}"/><path d="M-15-15.500q5-3.500 9 0t9 0" fill="none" stroke="#fff3df" stroke-width="2.200"/><ellipse cx="8" cy="-16" rx="6.500" ry="3" fill="#a9553c"/><path d="M-6-18q-6-3-3 2 5 2 3-2z" fill="${C.sage}" stroke="${OL}" stroke-width=".7"/>${n === undefined ? '' : txt(n, 14, { y: 2.8, w: 30 })}</g>`;
const crate = (s, c = C.cream, k = 34) => box(-k / 2, -k / 2, 0, k, k, k * .8, c) + (s === undefined ? '' : word('L', 0, k / 2, k * .28, s, 14, { w: k - 6, c: inkOn(c) }) + word('R', k / 2, 0, k * .28, s, 14, { w: k - 6, c: inkOn(c) }));
const tower = (name, val, c = C.peach, ink = '#ffd9bd') => { const f = s => `${txt(name, Math.min(13, 72 / name.length), { y: -47.5, c: '#7a4632', w: 44 })}<rect x="-20" y="-42" width="40" height="30" rx="3.500" fill="#2a231f"/>${txt(val, 21, { y: -19.5, c: ink, w: 34 })}`;
  return box(-33, -33, 0, 66, 66, 6, C.stone, { r: 4 }) + box(-26, -26, 6, 52, 52, 60, '#f0e4da') + on('L', 0, 26, 0, f()) + on('R', 26, 0, 0, f()) + box(-30, -30, 66, 60, 60, 6, c, { r: 4 }); };
const chip = s => { let p = ''; for (let i = 0; i < 6; i++) p += box(-25 + i * 9, 24, 1, 4, 5, 3, '#c9c2bc', { r: 1, sw: .8 }); return box(-30, -26, 0, 60, 50, 9, C.dark, { t: '#4a413c' }) + p + (s ? word('T', 0, 3, 9, s, 14, { c: '#f3e6db', w: 50 }) : ''); };
const key = (s, c = '#fff8f2', w = 58, d = 34) => box(-w / 2, -d / 2, 0, w, d, 9, c, { r: 5, t: lite(c, .35) }) + word('T', 0, 4, 9, s, 13, { w: w - 10 });
const frame = (c = C.peach) => box(-18, -3, 0, 36, 6, 32, '#fff8f2') + on('L', 0, 3, 0, `<rect x="-14" y="-28" width="28" height="24" rx="2" fill="${lite(c, .55)}"/><path d="M-14-7l9-11 7 8 4-4 8 8v1.500a.5.5 0 0 1-.5.5h-27a.5.5 0 0 1-.5-.5z" fill="${c}"/><circle cx="7" cy="-22" r="3" fill="#fff"/>`);
const phone = (inner, k = 1) => `<g transform="scale(${k})">${box(-24, -5, 0, 48, 10, 86, C.dark, { r: 7 })}${on('L', 0, 5, 0, `<rect x="-19" y="-81" width="38" height="74" rx="4" fill="#fffaf5"/>${inner || [C.broth, C.sage, C.coral].map((c, i) => `<g transform="translate(-15 ${-72 + i * 21})"><rect width="30" height="17" rx="3" fill="#f6e6da"/><circle cx="8" cy="8.500" r="4.500" fill="${c}"/><path d="M16 6h10M16 11h7" stroke="${OL}" stroke-width="1.800" stroke-linecap="round"/></g>`).join('')}`)}</g>`;
const mon = (lines, w = 120, h = 74) => box(-w / 2, -4, 0, w, 8, h, C.dark, { r: 4 }) + on('L', 0, 4, 0, `<rect x="${-w / 2 + 5}" y="${-h + 5}" width="${w - 10}" height="${h - 10}" rx="3" fill="#26201d"/>` + lines.map((l, i) => txt(Array.isArray(l) ? l[0] : l, 11.5, { x: -w / 2 + 12, y: -h + 21 + i * 16, a: 'start', c: Array.isArray(l) ? l[1] : '#f3e6db', b: 500, w: w - 24 })).join(''));
const board = (title, tiles, w = 110) => box(-w / 2, -5, 0, w, 10, 62, C.dark, { r: 4 }) + on('L', 0, 5, 0, txt(title, 11, { y: -46, c: '#f0b391', w: w - 14 }) + tiles.map(([s, c], i) => `<g transform="translate(${(i - (tiles.length - 1) / 2) * 24} -22)"><rect x="-10" y="-13" width="20" height="24" rx="3" fill="${c}"/>${txt(s, 14, { y: 4, c: '#fff' })}</g>`).join(''));
// máy in hoá đơn, on: đang nhả giấy
const printer = on_ => box(-26, -20, 0, 52, 40, 24, C.steel, { r: 4 }) + box(-17, -9, 24, 34, 12, 3, C.dark, { r: 1 }) + (on_ ? at(0, -3, 26, `<g>${box(-13, -1, 0, 26, 2, 30, '#fffaf5', { r: 1, sw: 1.2 })}${on('L', 0, 1, 0, `<path d="M-8-23h16M-8-16h16M-8-9h9" stroke="${OL}" stroke-width="1.800" stroke-linecap="round"/>`)}</g>`) : '');
const flag = (c = C.amber) => `<path d="M0 0v-40" stroke="${OL}" stroke-width="3" stroke-linecap="round"/><path d="M1-40q9-5 16 0t10 0v14q-5 4-10 0t-16 0z" fill="${c}" stroke="${OL}" stroke-width="1.500" stroke-linejoin="round"/>`;
const mark = (ok, y = -48) => `<g transform="translate(0 ${y})"><circle r="10" fill="${ok ? '#4f9a5b' : C.red}" stroke="#fff" stroke-width="2"/><path d="${ok ? 'M-4.500 0l3.200 3.500L5-3.500' : 'M-3.500-3.500l7 7M3.500-3.500l-7 7'}" fill="none" stroke="#fff" stroke-width="2.600" stroke-linecap="round" stroke-linejoin="round"/></g>`;
const lock = (open, c = C.amber) => `<path d="M-7-15v-8a7 7 0 0 1 14 0v${open ? 2 : 8}" fill="none" stroke="${OL}" stroke-width="6.500" stroke-linecap="round"/><path d="M-7-15v-8a7 7 0 0 1 14 0v${open ? 2 : 8}" fill="none" stroke="#e9e0d8" stroke-width="3.400" stroke-linecap="round"/><rect x="-12" y="-17" width="24" height="18" rx="4" fill="${c}" stroke="${OL}" stroke-width="1.500"/><path d="M0-10v5" stroke="${OL}" stroke-width="3" stroke-linecap="round"/>`;
const bell = () => `<path d="M-19-2q4-6 4-15a15 15 0 0 1 30 0q0 9 4 15z" fill="${C.amber}" stroke="${OL}" stroke-width="1.500" stroke-linejoin="round"/><path d="M5-31a15 15 0 0 1 10 14q0 9 4 15H9q0-18-4-29z" fill="${deep(C.amber)}"/><circle cy="-34" r="3.500" fill="${C.coral}" stroke="${OL}" stroke-width="1.300"/><path d="M-5 0a5 4 0 0 0 10 0z" fill="${OL}"/>`;
// hàng rào quanh một khu, chừa cổng ở hai cạnh trước
const fence = (w, d, back) => { const post = (x, y, big) => box(x - (big ? 3.5 : 2), y - (big ? 3.5 : 2), 0, big ? 7 : 4, big ? 7 : 4, big === 2 ? 24 : big ? 20 : 14, big === 2 ? C.peach : C.cream, { r: 1, sw: big ? 1.3 : .8 }), X = w / 2, Y = d / 2, q = []; const g = 15;
  for (let x = -X + 8; x < X - 4; x += 8) { q.push([x, -Y]); if (Math.abs(x) > g) q.push([x, Y]); }
  for (let y = -Y + 8; y < Y - 4; y += 8) { q.push([-X, y]); if (Math.abs(y) > g) q.push([X, y]); }
  q.push([-X, -Y, 1], [X, -Y, 1], [-X, Y, 1], [X, Y, 1], [-g, Y, 2], [g, Y, 2], [X, -g, 2], [X, g, 2]);
  return q.filter(([x, y]) => (y < Y && x < X) === !!back).sort((a, b) => a[0] + a[1] - b[0] - b[1]).map(p => post(...p)).join(''); };
const belt = w => { let s = [-w / 2 + 12, w / 2 - 26].map(l => box(l, -13, 0, 14, 26, 18, C.dark)).join('') + box(-w / 2, -20, 18, w, 40, 10, '#8e837c', { t: '#4a413c' }); for (let i = -w / 2 + 16; i < w / 2 - 6; i += 16) s += `<path d="M${P(i, -18, 28).join(' ')}L${P(i, 18, 28).join(' ')}" stroke="#7a6e67" stroke-width="1.800"/>`; return s; };

const scene = (inner, vb = '-320 -230 640 460', cls = '') => `<svg class="iso ${cls}" viewBox="${vb}" aria-hidden="true">${inner}</svg>`;
// biểu tượng của trang: ba phiếu xếp chồng trên một bệ
const LOGO = `<svg viewBox="-37 -36 74 72" aria-hidden="true">${box(-20, -20, -12, 40, 40, 10, '#e08a62', { r: 6, sw: 2.2 })}${box(-14, -14, -1, 28, 28, 10, '#f2b48f', { r: 5, sw: 2.2 })}${box(-8, -8, 10, 16, 16, 13, '#fbe3d3', { r: 3.5, sw: 2.2 })}</svg>`;

/* Cảnh của từng bước, đặt tên theo <chương>-<bước>, viết trong scenes.js của mỗi khoá.
   Cảnh tĩnh trả về hình. Cảnh đi theo mô phỏng trace nhận trạng thái s và trả về [nền, các vật di chuyển [khoá, X, Y, hình]] */
const SCENES = {};
const spot = ([X, Y], x = 0, y = 0) => { const [a, b] = I(x, y); return [r1(X + a), r1(Y + b)]; };   // điểm (x, y) trên bệ có tâm (X, Y)
const item = (k, p, s) => [k, ...p, s];
const ghost = (s, o = .36) => `<g opacity="${o}">${s}</g>`;
const zoom = (k, s) => `<g transform="scale(${k})">${s}</g>`;
const say = (y, s, o) => `<g transform="translate(0 ${y})">${pill(s, o)}</g>`;
// ô trống vẽ phẳng trên bệ, chờ một vật tới
const slot = (x, y, w, d, s) => `<path d="${poly([P(x - w / 2, y - d / 2), P(x + w / 2, y - d / 2), P(x + w / 2, y + d / 2), P(x - w / 2, y + d / 2)], 5)}" fill="#fff" fill-opacity=".35" stroke="#a98d7c" stroke-width="1.300" stroke-dasharray="4 4"/>${s ? word('T', x, y + d / 2 + 13, 0, s, 11.5, { c: '#6b5446' }) : ''}`;
// khối nhiều tầng ở giữa cảnh, tầng dưới màu cam
const core = s => box(-62, -62, -18, 124, 124, 18, C.pad, { r: 10 }) + box(-52, -52, 0, 104, 104, 14, '#ee9a6e', { r: 9 }) + box(-52, -52, 14, 104, 104, 20, '#f6ebe2', { r: 9, t: '#fdf7f1' }) + `<path d="${poly([P(-43, -43, 34), P(43, -43, 34), P(43, 43, 34), P(-43, 43, 34)], 7)}" fill="none" stroke="#dccbbf" stroke-width="1.300"/>` + word('T', 0, 8, 34, s, 25, { w: 84 });
const lawn = '#dfe9d8', yard = (w, d, inside, k = 1) => zoom(k, fence(w, d, 1)) + inside + zoom(k, fence(w, d));
const clerk = s => pawn(C.lav, s, { cap: 1 });
