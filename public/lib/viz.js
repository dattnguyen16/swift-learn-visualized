// Các mô phỏng tương tác. Mỗi hàm nhận (el, cfg): cảnh isometric ở trên, thẻ điều khiển ở dưới.
const VIZ = {};
let cleanups = [];
const onLeave = fn => cleanups.push(fn);
const clearStage = () => { cleanups.forEach(f => f()); cleanups = []; };
const sec = (t, unit = 'giây') => `${t.toFixed(1).replace('.', ',')} ${unit}`;
const every = (ms, fn) => { const id = setInterval(fn, ms); onLeave(() => clearInterval(id)); return () => clearInterval(id); };
const $ = (el, s) => el.querySelector(s);
const pick = (attr, list) => list.map((x, i) => `<button type="button" data-${attr}="${i}">${esc(x)}</button>`).join('');
const press = (el, attr, i) => el.querySelectorAll(`[data-${attr}]`).forEach(b => b.setAttribute('aria-pressed', +b.dataset[attr] === i));
const bar = html => `<div class="bar">${html}</div>`;
// lời tả hình, đọc thay cho hình với người dùng trình đọc màn hình
const tell = (el, s) => { const v = el.matches?.('.scene') ? el : $(el, '.scene'); v.setAttribute('role', 'img'); v.setAttribute('aria-label', s.replace(/[«»*]/g, '')); };
// khoá có strict: 1 thì mô phỏng nào cũng tự tả hình đang vẽ, xem tools/strict.mjs
const flat = v => Array.isArray(v) ? v.map(flat).join(', ') || 'trống' : v && typeof v === 'object' ? Object.values(v).map(flat).join(', ') : v === true ? 'có' : v === false ? 'không' : v === '' || v === undefined || v === null ? 'trống' : v;
const stateSay = s => 'Hình đang cho thấy ' + Object.entries(s || {}).map(([k, v]) => `${k}: ${flat(v)}`).join('; ');
const NOTE = '<p class="note" aria-live="polite"></p>', STEPS = bar('<button type="button" class="back">Lùi</button><button type="button" class="go">Bước tiếp</button><span class="cnt"></span>');
const lay = (el, c, dock) => { el.innerHTML = `<div class="scene"></div><section class="dock"><header><h2>${esc(c.title)}</h2></header>${c.hint ? `<p class="hint">${inline(c.hint)}</p>` : ''}${dock}</section>`; const n = $(el, '.facts+.bar'); if (n && $(n, '.cnt')) n.previousElementSibling.classList.add('by'); return $(el, '.scene'); };

/* Sân khấu sống: nền vẽ lại mỗi lần, còn vật [khoá, X, Y, hình] thì trượt sang chỗ mới thay vì nhảy */
const live = (el, vb) => {
  el.innerHTML = scene('<g></g><g></g>', vb);
  const [base, top] = el.firstChild.children, has = new Map();
  return (back, items = []) => {
    base.innerHTML = back;
    const now = new Set(items.map(i => i[0]));
    has.forEach((g, k) => { if (!now.has(k)) { g.remove(); has.delete(k); } });
    items.sort((a, b) => a[2] - b[2]).forEach(([k, x, y, s]) => {
      let g = has.get(k);
      if (!g) { g = document.createElementNS('http://www.w3.org/2000/svg', 'g'); g.setAttribute('class', 'mv'); g.innerHTML = '<g class="pop"></g>'; has.set(k, g); top.insertBefore(g, [...top.children].find(o => o.y > y) || null); }
      g.style.transform = `translate(${x}px,${y}px)`; g.y = y;
      if (g.s !== s) g.firstChild.innerHTML = g.s = s;
    });
  };
};
// đi qua từng khung: draw(khung, chỉ số, giá trị nào vừa đổi)
const walk = (el, frames, draw) => {
  let i = 0;
  const go = () => {
    const f = frames[i], was = frames[i - 1]?.s || {};
    draw(f, i, k => i > 0 && was[k] !== f.s?.[k]);
    $(el, '.cnt').textContent = `${i + 1} / ${frames.length}`; $(el, '.back').disabled = !i; $(el, '.go').textContent = i === frames.length - 1 ? 'Làm lại' : 'Bước tiếp';
  };
  $(el, '.back').onclick = () => { i--; go(); };
  $(el, '.go').onclick = () => { i = (i + 1) % frames.length; go(); };
  go(); return go;
};

/* 1. Đi từng bước qua code. Đoạn code nằm trong thẻ bài học bên phải, màn hẹp thì nằm ngay dưới cảnh.
   frames: [{l: [dòng], s: {tên: giá trị}, o: 'in ra', n: 'giải thích'}], cảnh lấy từ SCENES theo c.key */
VIZ.trace = (el, c) => {
  const lines = c.frames.flatMap(f => f.o ? f.o.split('\n') : []).length;   // giữ sẵn chỗ cho mọi dòng in ra, để hình không co lại giữa chừng
  const paint = live(lay(el, c, NOTE + (lines ? `<div class="console" style="--n:${lines}" aria-label="Kết quả in ra"></div>` : '') + STEPS), SCENES[c.key].vb);
  const fig = document.createElement('div'); fig.className = 'follow'; fig.innerHTML = `<figure class="code"><figcaption><span>${esc(c.title)}</span>${c.code.skip ? '' : copyButton(c.code)}</figcaption><pre><code>${codeLines(c.code)}</code></pre></figure>`;
  const wide = matchMedia('(min-width:1200px) and (min-height:520px)'), text = document.querySelector('.step .text');
  // c.at: đặt sau khối thứ mấy của bài, khi người đọc cần xem đoạn trước đó đã
  const spot_ = text && c.at && text.children[c.at - 1], place = () => !wide.matches || !text ? $(el, '.dock').before(fig) : spot_ ? spot_.after(fig) : text.before(fig);
  wide.addEventListener('change', place); onLeave(() => wide.removeEventListener('change', place)); place();
  let moved = 0;
  walk(el, c.frames, (f, i, h) => {
    fig.querySelectorAll('.ln').forEach((x, k) => x.classList.toggle('on', f.l.includes(k + 1)));
    if (moved++ && wide.matches) $(fig, '.on')?.scrollIntoView({ block: 'nearest' });   // đang cuộn xem phần dưới thì đưa dòng này về tầm mắt
    $(el, '.note').innerHTML = inline(f.n); paint(...SCENES[c.key](f.s, h, i)); if (INFO.strict) tell(el, stateSay(f.s));
    if ($(el, '.console')) $(el, '.console').textContent = c.frames.slice(0, i + 1).map(x => x.o).filter(Boolean).join('\n') || '(chưa in gì)';
  });
};

/* 2. Dòng thời gian. modes: [{name, lanes: [{n, segs: [[bắt đầu, dài, nhãn, kiểu]]}], note}], keys: chú giải riêng, unit: đơn vị thời gian (mặc định là giây) */
const KEYS = { run: 'Đang chạy', wait: 'Đang chờ', block: 'Bị chặn', other: 'Việc khác' };
const TINT = { run: '#f0a17e', other: '#ecc479', block: '#c64a33', wait: '#fff8f2' };
// hình đứng đầu mỗi dải và hình ở đích của cây quyết định: khoá nào có hình riêng thì gán lại trong viz.js của khoá đó
const LOOK = { lane: () => card('', C.coral), goal: () => flag(C.sage) };
// nền: mỗi việc một dải dài, tên và hình ở đầu dải; H là phần đầu, L là phần đường chạy
const lanesOf = (names, o) => { const { H, L, D, G, marks = [] } = o; return names.map((n, i) => { const y = i * (D + G); if (o.off?.(i)) return `<path d="${poly([P(-H, y, -14), P(L, y, -14), P(L, y + D, -14), P(-H, y + D, -14)], 7)}" fill="none" stroke="#c9ad9c" stroke-width="1.300" stroke-dasharray="4 5"/>` + word('T', -H + 9, y + D / 2 + 5, -14, n, o.f || 13.5, { a: 'start', w: H - 16, c: 'var(--soft)', raw: 1 }); return `<g><path class="shade" d="${poly([P(-H, y + D, -4), P(L, y + D, -4), P(L + 12, y + D + 20, -14), P(-H + 10, y + D + 24, -14)], 6)}"/>` + box(-H, y, -14, H + L, D, 14, C.pad, { r: 7, t: lite(C.pad, .32), l: deep(C.pad, .08), sw: 1.5 }) +
  `<path d="M${P(0, y + 1).join(' ')}L${P(0, y + D - 1).join(' ')}" stroke="${OL}" stroke-width="1.300"/>` + marks.map(x => `<path d="M${P(x, y + 2).join(' ')}L${P(x, y + D - 2).join(' ')}" stroke="#cdb4a5" stroke-width="1"/>`).join('') +
  (o.pic ? at(-H + 26, y + D * .24, 0, zoom(.74, o.pic(n))) : '') + word('T', -H + 9, y + D - (o.pic ? 7 : D / 2 - 5), 0, n, o.f || 13.5, { a: 'start', w: H - 16, raw: 1 }) + '</g>'; }).join(''); };
// khối việc trên dải i, từ a tới b (đơn vị hình), nhãn chỉ hiện khi đủ chỗ
const block = (i, a, b, s, kind, o) => { const { D, G, h = 21, f = 13, m = 5 } = o, y = i * (D + G) + m, w = b - a, wait = kind === 'wait', ink = kind === 'block' ? '#fff' : OL, fits = s && s.length * f * .6 < w - 8;
  return w < 1.5 ? '' : box(a, y, 0, w, D - m * 2, wait ? 4 : h, TINT[kind], { r: Math.min(3, w / 3), sw: 1.3 }) + (!fits ? '' : wait || o.flat ? word('T', a + w / 2, y + (D - m * 2) / 2 + f * .36, wait ? 4 : h, s, f, { raw: 1, c: wait ? '#6b5446' : ink }) : word('L', a + w / 2, y + D - m * 2, h / 2 - f * .34, s, f, { raw: 1, c: ink })); };
const fit = (H, L, wide, top, low = 34) => { const x0 = -(H + wide) * .866, x1 = L * .866, y0 = -H * .5 - top, y1 = (L + wide) * .5 + low; return [x0 - 8, y0, x1 - x0 + 16, y1 - y0].map(r1).join(' '); };

VIZ.timeline = (el, c) => {
  let mode = 0, t, stop = null;
  const segs = c.modes.flatMap(m => m.lanes.flatMap(l => l.segs)), max = Math.max(...segs.map(s => s[0] + s[1])), kinds = [...new Set(segs.map(s => s[3]))];
  const end = m => Math.max(...m.lanes.flatMap(l => l.segs.map(s => s[0] + s[1])));
  const small = K() > 1, names = c.modes.flatMap(m => m.lanes.map(l => l.n.length)), f = small ? 15 : 13.5, H = Math.max(72, Math.max(...names) * f * .6 + 20), L = small ? 270 : 372, u = L / max, n = Math.max(...c.modes.map(m => m.lanes.length)), D = n < 4 ? 50 : 45, G = n < 4 ? 18 : 15, O = { H, L, D, G, f, pic: LOOK.lane };
  const view = lay(el, c, (c.modes.length > 1 ? bar(pick('m', c.modes.map(m => m.name))) : '') + `<div class="bar"><button type="button" class="go">Chạy lại</button><input type="range" min="0" max="${max}" step="0.05" aria-label="Kéo thời gian"><span class="big" aria-live="off"></span></div><p class="note"></p><div class="key">${kinds.map(k => `<span><i class="${k}"></i>${c.keys?.[k] || INFO.keys?.[k] || KEYS[k]}</span>`).join('')}</div>`);
  view.innerHTML = scene('<g></g><g></g>', fit(H, L, Math.max(n, 2) * (D + G) - G, 46));
  const [base, top] = view.firstChild.children, range = $(el, 'input'), go = $(el, '.go');
  const ticks = Array.from({ length: Math.floor(max) + 1 }, (_, k) => k), every_ = c.tick || (max <= 7 ? 1 : max <= 14 ? 2 : max <= 24 ? 4 : 5);
  const paint = () => {
    const m = c.modes[mode], x = t * u, last = m.lanes.length * (D + G) - G;
    top.innerHTML = m.lanes.map((l, i) => l.segs.map(s => block(i, s[0] * u, Math.min(s[0] + s[1], t) * u, t >= s[0] + s[1] ? s[2] : '', s[3], O)).join('')).join('') +
      (t < end(m) ? `<path d="M${P(x, -8).join(' ')}L${P(x, last + 8).join(' ')}" stroke="${C.red}" stroke-width="2.200" stroke-linecap="round"/><g transform="translate(${P(x, -22).join(' ')})">${pill(sec(t, c.unit), { c: 'bad', k: .9 })}</g>` : '');
    range.value = t; $(el, '.big').textContent = sec(Math.min(t, end(m)), c.unit);
  };
  const halt = () => { stop?.(); stop = null; go.textContent = 'Chạy lại'; };
  const draw = () => {
    const m = c.modes[mode], last = m.lanes.length * (D + G) - G; halt(); t = max; press(el, 'm', mode);
    base.innerHTML = lanesOf(m.lanes.map(l => l.n), { ...O, marks: ticks.slice(1).filter(k => k < max).map(k => k * u) }) + ticks.filter(k => k % every_ === 0).map(k => word('T', k * u, last + 20, -8, k, 12, { c: 'var(--soft)' })).join('') + word('T', -14, last + 20, -8, c.unit || 'giây', 12, { a: 'end', c: 'var(--soft)' });
    $(el, '.note').innerHTML = inline(m.note); paint();
    if (INFO.strict) tell(el, `Dòng thời gian${c.modes.length > 1 ? `, ${m.name}` : ''}. ` + m.lanes.map(l => `${l.n}: ${l.segs.map(([a, d, s, k]) => `${s || c.keys?.[k] || INFO.keys?.[k] || KEYS[k]} từ ${sec(a, '').trim()} tới ${sec(a + d, c.unit)}`).join(', ')}`).join('. '));
  };
  el.querySelectorAll('[data-m]').forEach(b => b.onclick = () => { mode = +b.dataset.m; draw(); });
  range.oninput = () => { halt(); t = +range.value; paint(); };
  go.onclick = () => {
    if (stop) return halt();
    t = 0; go.textContent = 'Dừng';
    stop = every(40, () => { t += max / 110; if (t >= end(c.modes[mode])) { t = end(c.modes[mode]); paint(); halt(); } else paint(); });
  };
  draw();
};

/* 3. Phân loại: đoán rồi xem đáp án. items: [{code hoặc txt, yes, why}] */
VIZ.sorter = (el, c) => {
  let i = 0, got = [];
  const Y = [-150, 26], N = [150, 26], start = [0, -92];
  const paint = live(lay(el, c, '<div class="ask"></div>'), '-300 -152 600 292'), box_ = $(el, '.ask');
  const show = () => {
    const over = i >= c.items.length, seat = k => got.slice(0, k).filter(g => g.yes === got[k].yes).length;
    paint([-150, 150].map((x, k) => arc([k ? 40 : -40, -86], [x * .8, -8], { up: 14 })).join('') + pads(pad(...start, 104, 88, `Câu ${Math.min(i + 1, c.items.length)}`, '', { hot: !over && !got[i] }), pad(...Y, 176, 116, c.yes, '', { c: '#d5e4cf' }), pad(...N, 176, 116, c.no, '', { c: '#f1cfc2', R: 1 })),
      c.items.map((x, k) => item(k, got[k] ? spot(x.yes ? Y : N, -56 + seat(k) % 4 * 38, seat(k) < 4 ? -18 : 24) : k === i ? spot(start) : [0, -300], k > i && !got[k] ? '' : crate(k + 1, got[k] ? got[k].ok ? C.sage : C.red : C.amber, 30) + (got[k] ? `<g transform="scale(.8)">${mark(got[k].ok, -46)}</g>` : ''))));
  };
  const draw = () => {
    const x = c.items[i]; show(); if (INFO.strict) tell(el, `Câu ${Math.min(i + 1, c.items.length)} trên ${c.items.length}. Hai bệ là “${c.yes}” và “${c.no}”, đã đoán đúng ${got.filter(g => g?.ok).length} câu.`);
    if (!x) { box_.innerHTML = `<p class="big">${got.filter(g => g.ok).length} trên ${c.items.length} đúng</p>` + bar('<button type="button" class="go">Chơi lại</button>'); $(el, '.go').onclick = () => { i = 0; got = []; draw(); }; return; }
    box_.innerHTML = (x.txt ? `<p class="case">${inline(x.txt)}</p>` : `<div class="code"><pre><code>${codeLines(x.code)}</code></pre></div>`) + `<p class="note" aria-live="polite">${esc(c.ask)}</p>` + bar(`<button type="button" class="go" data-y="1">${c.yes}</button><button type="button" class="go" data-y="">${c.no}</button><span class="cnt">Câu ${i + 1} trên ${c.items.length}</span>`);
    el.querySelectorAll('[data-y]').forEach(b => b.onclick = () => {
      const ok = !!b.dataset.y === x.yes; got[i] = { ok, yes: x.yes }; show();
      $(el, '.note').innerHTML = `<span class="${ok ? 'good' : 'no'}">${ok ? 'Đúng.' : 'Chưa đúng.'}</span> ${inline(x.why)}`;
      $(el, '.bar').innerHTML = `<button type="button" class="go">${i < c.items.length - 1 ? 'Câu tiếp' : 'Xem điểm'}</button><span class="cnt">Câu ${i + 1} trên ${c.items.length}</span>`;
      const nx = $(el, '.go'); nx.onclick = () => { i++; draw(); }; nx.focus({ preventScroll: true });
    });
  };
  draw();
};

/* 4. Cây quyết định: nodes: {id: {q, y, n} | {r, d}}. Mỗi câu trả lời là một bệ trên đường đi */
VIZ.decide = (el, c) => {
  let path = ['start'];
  const N = [[-204, -92], [0, -92], [204, -92], [204, 82], [0, 82], [-204, 82]], dot = (a, b) => `<path d="M${a.join(' ')}L${b.join(' ')}" transform="translate(0 12)" stroke="#cfae9b" stroke-width="3" stroke-linecap="round" stroke-dasharray=".1 9"/>`;
  const paint = live(lay(el, c, '<div class="ask"></div>'), '-306 -172 612 344'), plan = `<path d="${poly([P(-48, -40, -12), P(48, -40, -12), P(48, 40, -12), P(-48, 40, -12)], 8)}" style="fill:var(--bg)" stroke="#c9ad9c" stroke-width="1.300" stroke-dasharray="4 5"/>`;
  const draw = () => {
    const n = path.length, x = c.nodes[path[n - 1]], yes = i => c.nodes[path[i]].y === path[i + 1];
    paint((x.q ? N.slice(n).map((p, i) => dot(N[n + i - 1], p)).join('') + N.slice(n).map(p => `<g transform="translate(${p.join(' ')})">${plan}</g>`).join('') : '') + path.slice(1).map((_, i) => rod(N[i], N[i + 1])).join('') +
      pads(...path.map((p, i) => pad(...N[i], 96, 80, i < n - 1 ? yes(i) ? 'Có' : 'Không' : c.nodes[p].q ? `Câu ${i + 1}` : 'Kết quả', at(-20, 10, 0, c.nodes[p].q ? crate(i < n - 1 ? i + 1 : '?', i === n - 1 ? C.amber : yes(i) ? C.sage : C.stone, 32) : LOOK.goal()), { hot: i === n - 1 }))),
      [item('me', spot(N[n - 1], 20, -20), pawn(C.coral))]);
    if (INFO.strict) tell(el, `Đường đi qua các câu hỏi: ${path.slice(0, -1).map((_, i) => `câu ${i + 1} trả lời ${yes(i) ? 'có' : 'không'}`).join(', ') || 'mới bắt đầu'}. ${x.q ? `Đang ở câu ${n}.` : `Kết quả: ${x.r}.`}`);
    $(el, '.ask').innerHTML = x.q ? `<p class="case" aria-live="polite">${inline(x.q)}</p>` + bar(`<button type="button" class="go" data-g="${x.y}">Có</button><button type="button" class="go" data-g="${x.n}">Không</button>${path.length > 1 ? '<button type="button" class="back">Lùi lại</button>' : ''}`)
      : `<p class="big" aria-live="polite">${esc(x.r)}</p><p>${inline(x.d)}</p>` + bar('<button type="button" class="back">Lùi lại</button><button type="button" class="z">Từ đầu</button>');
    el.querySelectorAll('[data-g]').forEach(b => b.onclick = () => { path.push(b.dataset.g); draw(); });
    const b = $(el, '.back'), z = $(el, '.z'); if (b) b.onclick = () => { path.pop(); draw(); }; if (z) z.onclick = () => { path = ['start']; draw(); };
  };
  draw();
};

/* 5. Câu hỏi ôn: mỗi câu một bệ, trả lời xong thì hiện kết quả. Trả về hàm nhận mảng đúng/sai */
VIZ.quiz = (el, n) => {
  el.innerHTML = '<div class="scene"></div>';
  const S = { 1: [[0, 0]], 2: [[-128, -34], [128, 48]], 4: [[0, -104], [-160, -10], [160, 6], [0, 96]], 5: [[0, -112], [-172, -44], [172, -36], [-92, 84], [104, 96]] }[n] || [[0, -92], [-150, 40], [150, 72]], paint = live(el.firstChild, '-300 -190 600 380');
  const show = got => paint(S.slice(1).map((p, i) => rod(S[i], p)).join('') + pads(...S.map((p, i) => pad(...p, 150, 130, `Câu ${i + 1}`, at(28, -30, 0, pawn(got[i] === undefined ? C.stone : got[i] ? C.sage : C.red)), { hot: i === got.length && got[i] === undefined || (got[i] === undefined && got.findIndex(x => x === undefined) === i) }))),
    S.map((p, i) => item(i, spot(p, -28, 20), crate(got[i] === undefined ? '?' : got[i] ? 'đúng' : 'sai', got[i] === undefined ? C.amber : got[i] ? C.sage : C.red, 46) + (got[i] === undefined ? '' : mark(got[i], -78))))) || (INFO.strict && tell(el, S.map((_, i) => `Câu ${i + 1}: ${got[i] === undefined ? 'chưa trả lời' : got[i] ? 'đúng' : 'chưa đúng'}`).join(', ')));
  show([]); return show;
};
