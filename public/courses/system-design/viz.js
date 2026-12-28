// Mô phỏng riêng của khoá System design. Sơ đồ hệ thống và sơ đồ trao đổi nằm ở lib/net.js.
LOOK.lane = n => zoom(.62, /[Ss]erver|Worker/.test(n) ? DEV.server(/Worker/.test(n) ? C.sage : undefined) : /[Dd]atabase|Bản sao/.test(n) ? DEV.db() : /Cache/.test(n) ? DEV.cache() : DEV.phone());
LOOK.goal = () => DEV.server(C.sage);

/* Số viết kiểu Việt Nam, làm tròn tới ba chữ số có nghĩa */
const round3 = x => x ? +x.toPrecision(3) : 0;
const vn = x => { const a = Math.abs(x), [k, u] = a >= 1e9 ? [1e9, ' tỷ'] : a >= 1e6 ? [1e6, ' triệu'] : [1, '']; return round3(x / k).toLocaleString('vi', { maximumFractionDigits: a < 1 ? 3 : 2 }) + u; };
const bytes = x => { const [k, u] = [[1e15, 'PB'], [1e12, 'TB'], [1e9, 'GB'], [1e6, 'MB'], [1e3, 'KB'], [1, 'byte']].find(([n]) => x >= n) || [1, 'byte']; return `${round3(x / k).toLocaleString('vi')} ${u}`; };
// số ngẫu nhiên có hạt giống, để hình lần nào mở cũng giống nhau
const dice = (seed = 7) => () => { seed = seed + 0x6D2B79F5 | 0; let t = Math.imul(seed ^ seed >>> 15, 1 | seed); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; };
const slider = (name, max, now, i) => `<label class="row"><span class="lab">${name}: <b></b></span><input type="range" min="0" max="${max}" step="1" value="${now}" data-s="${i}" aria-label="${name}"></label>`;

/* Kéo số đầu vào, xem kết quả tính lại. in: [[tên, [các mức], mức đang chọn, cách ghi số]], out: (...số) => [[nhãn bệ, chữ]], say: (...số) => lời */
VIZ.sum = (el, c) => {
  const at_ = c.in.map(x => x[2]), paint = live(lay(el, c, c.in.map(([n, list, k], i) => slider(n, list.length - 1, k, i)).join('') + NOTE), VB);
  const draw = () => {
    const x = c.in.map((r, i) => r[1][at_[i]]), out = c.out(...x);
    el.querySelectorAll('.row').forEach((r, i) => { const s = (c.in[i][3] || vn)(x[i]); r.querySelector('b').textContent = s; r.querySelector('input').setAttribute('aria-valuetext', s); });
    const defs = out.map(([n, v, col]) => [n, sign(v, col || C.cream)]); paint(plan(defs, { rods: defs.slice(1).map((_, i) => [i, i + 1]) }, {}, () => false));
    $(el, '.note').innerHTML = inline(c.say(...x)); tell(el, `Kết quả tính: ${out.map(([n, v]) => `${n} là ${v}`).join(', ')}.`);
  };
  el.querySelectorAll('[data-s]').forEach((r, i) => r.oninput = () => { at_[i] = +r.value; draw(); }); draw();
};

/* 100 lần gọi xếp từ nhanh tới chậm. ms: 100 số, hoặc hàm sinh ra chúng */
VIZ.pct = (el, c) => {
  const ms = c.ms, avg = ms.reduce((a, b) => a + b, 0) / ms.length, rows = [['p50', 50], ['p95', 95], ['p99', 99], ['Trung bình', 0]], W = 540, H = 226, w = W / 100, top = Math.max(...ms), Y = v => H / 2 - H * v / top, X = i => -W / 2 + i * w;
  const v = lay(el, c, bar(pick('m', rows.map(r => r[0]))) + NOTE + '<div class="facts"></div>');
  const show = k => {
    const [name, p] = rows[k], val = p ? ms[p - 1] : avg, cut = p || ms.filter(x => x <= avg).length; press(el, 'm', k);
    v.innerHTML = scene([.25, .5, .75, 1].map(f => `<path d="M${-W / 2} ${Y(top * f)}H${W / 2}" stroke="var(--line)" stroke-width="1"/>${txt(Math.round(top * f), 12, { x: -W / 2 - 8, y: Y(top * f) + 4, a: 'end', c: 'var(--soft)', b: 500 })}`).join('') +
      ms.map((x, i) => `<rect x="${r1(X(i) + .7)}" y="${r1(Y(x))}" width="${r1(w - 1.4)}" height="${r1(H / 2 - Y(x))}" rx="1.500" fill="${p && i === p - 1 ? C.red : i >= cut ? C.coral : C.stone}"/>`).join('') +
      `<path d="M${-W / 2} ${H / 2}H${W / 2}" stroke="var(--soft)" stroke-width="2"/><path d="M${-W / 2} ${Y(val)}H${W / 2}" stroke="${C.red}" stroke-width="1.800" stroke-dasharray="6 5"/><g transform="translate(${-W / 2 + 74} ${Math.min(H / 2 - 18, Y(val) - 18)})">${pill(`${name}: ${Math.round(val)} ms`, { c: 'bad' })}</g>` +
      txt('100 lần gọi, xếp từ nhanh tới chậm', 13, { y: H / 2 + 24, c: 'var(--soft)', b: 500 }) + txt('ms', 12, { x: -W / 2 - 8, y: -H / 2 - 14, a: 'end', c: 'var(--soft)', b: 500 }), `-322 ${-H / 2 - 40} 620 ${H + 90}`);
    $(el, '.note').innerHTML = inline(c.say[k]); $(el, '.facts').innerHTML = kv(rows.map((r, i) => [r[0], `${Math.round(r[1] ? ms[r[1] - 1] : avg)} ms`, i === k]));
    tell(el, `Biểu đồ cột của 100 lần gọi xếp từ nhanh tới chậm, chậm nhất ${Math.round(top)} ms. ${name} là ${Math.round(val)} ms, có ${100 - cut} lần chậm hơn mức này.`);
  };
  el.querySelectorAll('[data-m]').forEach(b => b.onclick = () => show(+b.dataset.m)); show(0);
};

/* Một server nhận việc: càng gần đầy tải thì hàng đợi càng dài. cap: số việc làm được mỗi giây, one: ms cho một việc */
VIZ.load = (el, c) => {
  const cap = c.cap, one = c.one, S = c.steps || [10, 30, 50, 70, 80, 90, 95, 99]; let k = 2;
  const paint = live(lay(el, c, slider(c.label || 'Số request mỗi giây', S.length - 1, k, 0) + NOTE + '<div class="facts"></div>'), VB);
  const draw = () => {
    const u = S[k] / 100, rps = Math.round(cap * u), t = one / (1 - u), wait = t - one, q = rps * wait / 1000; $(el, '.row b').textContent = vn(rps); $(el, 'input').setAttribute('aria-valuetext', `${rps} request mỗi giây`);
    const n = Math.min(12, Math.round(q)), A = [-196, 10], B = [0, 10], D = [196, 10], hot = u >= .9;
    paint(rod(A, B, { run: 2.2 }) + rod(B, D, { run: 2.2 }) + pads(pad(...A, 112, 92, 'Khách', DEV.user()), pad(...B, 176, 116, 'Đang xếp hàng', '', { hot }), pad(...D, 128, 104, 'Server', DEV.server(hot ? C.red : u >= .7 ? C.amber : C.sage))) + tag(196, -96, `bận ${S[k]}%`, { c: hot ? 'bad' : u >= .7 ? 'amber' : 'fin' }) + tag(0, -96, `chờ ${vn(wait)} ms`, { c: hot ? 'bad' : 'idle' }),
      Array.from({ length: n }, (_, i) => item(`q${i}`, spot(B, -52 + i % 4 * 34, -26 + Math.floor(i / 4) * 26), zoom(.6, crate(undefined, C.peach)))));
    $(el, '.note').innerHTML = inline(c.say(S[k], t)); $(el, '.facts').innerHTML = kv([['Làm một việc', `${one} ms`], ['Chờ và làm', `${vn(t)} ms`, hot], ['Đang chờ trong hàng', vn(q)]]);
    tell(el, `Server bận ${S[k]}%. Mỗi việc chờ trung bình ${vn(wait)} ms rồi mới được làm, trong hàng đang có khoảng ${vn(q)} việc.`);
  };
  $(el, 'input').oninput = e => { k = +e.target.value; draw(); }; draw();
};

/* Đồng hồ cho buổi thiết kế. phases: [[tên, số phút, việc cần làm]]. Giờ bắt đầu được nhớ lại nên sang bước khác rồi quay về vẫn chạy tiếp */
VIZ.clock = (el, c) => {
  const all = c.phases.reduce((a, p) => a + p[1], 0) * 60, id = `gio-${c.id || 'chung'}`, box_ = lay(el, c, NOTE + bar('<button type="button" class="go"></button><button type="button" class="back">Đặt lại</button><span class="big" role="timer"></span>') + '<div class="facts"></div>');
  let s = read(id) || { used: 0, at: 0 }, stop;
  const now = () => Math.min(all, s.used + (s.at ? (Date.now() - s.at) / 1000 : 0)), mm = x => `${Math.floor(x / 60)}:${String(Math.floor(x % 60)).padStart(2, '0')}`;
  const draw = () => {
    const t = now(), ends = c.phases.map((_, i) => c.phases.slice(0, i + 1).reduce((a, p) => a + p[1], 0) * 60), k = Math.min(c.phases.length - 1, ends.findIndex(e => t < e) < 0 ? c.phases.length - 1 : ends.findIndex(e => t < e)), W = 560, X = x => -W / 2 + W * x / all;
    box_.innerHTML = scene(c.phases.map((p, i) => { const a = X(ends[i] - p[1] * 60), b = X(ends[i]), on_ = i === k && t < all; return `<rect x="${r1(a + 1.5)}" y="-34" width="${r1(b - a - 3)}" height="68" rx="8" fill="${t >= ends[i] ? C.sage : on_ ? C.peach : C.stone}" stroke="${OL}" stroke-width="${on_ ? 2.600 : 1.300}"/>${txt(i + 1, 18, { x: (a + b) / 2, y: 2 })}${txt(`${p[1]}'`, 12, { x: (a + b) / 2, y: 20, b: 500 })}`; }).join('') + `<path d="M${r1(X(t))} -48V48" stroke="${C.red}" stroke-width="3" stroke-linecap="round"/><g transform="translate(${Math.max(-W / 2 + 40, Math.min(W / 2 - 40, X(t)))} -64)">${pill(mm(t), { c: 'bad' })}</g>`, '-306 -110 612 190');
    $(el, '.note').innerHTML = t >= all ? '**Hết giờ.** Dừng bút, chụp lại bản vẽ rồi chuyển sang tự chấm.'.replace(/\*\*(.*?)\*\*/, '<strong>$1</strong>') : `<b>${k + 1}. ${c.phases[k][0]}.</b> ${inline(c.phases[k][2])}`;
    $(el, '.go').textContent = s.at ? 'Tạm dừng' : t ? 'Chạy tiếp' : 'Bắt đầu tính giờ'; $(el, '.big').textContent = `còn ${mm(all - t)}`;
    tell(el, `Thanh thời gian ${all / 60} phút chia ${c.phases.length} đoạn, đang ở đoạn ${k + 1}: ${c.phases[k][0]}.`);
    if (t >= all && s.at) { s = { used: all, at: 0 }; keep(id, s); stop?.(); draw(); }
  };
  const tick = () => { stop?.(); stop = s.at ? every(1000, draw) : null; draw(); };
  $(el, '.facts').innerHTML = kv(c.phases.map((p, i) => [`Đoạn ${i + 1}, ${p[1]} phút`, p[0]]));
  $(el, '.go').onclick = () => { s = s.at ? { used: now(), at: 0 } : { used: now() >= all ? 0 : s.used, at: Date.now() }; keep(id, s); tick(); }; $(el, '.back').onclick = () => { s = { used: 0, at: 0 }; keep(id, s); tick(); }; tick();
};

/* Phiếu tự chấm, điểm được lưu lại để so. rows: [[tiêu chí, [mức 0, mức 1, mức 2, mức 3]]], old: mã phiếu cần so, say: điểm => lời */
VIZ.grade = (el, c) => {
  const id = `cham-${c.id}`, before = c.old && c.old !== c.id ? read(`cham-${c.old}`) : null; let got = read(id) || [];
  const paint = live(lay(el, { hint: 'Bấm mức khớp với bản vẽ của bạn. Điểm được lưu trong trình duyệt này để cuối khoá so lại.', ...c }, `<div class="grade">${c.rows.map(([n], i) => `<fieldset data-r="${i}"><legend>${i + 1}. ${esc(n)}</legend><div class="bar">${['0', '1', '2', '3'].map((x, k) => `<button type="button" data-k="${k}" aria-label="${esc(n)}: ${x} điểm">${x}</button>`).join('')}</div><p aria-live="polite"></p></fieldset>`).join('')}</div>` + NOTE), '-306 -176 612 352');
  const draw = () => {
    const n = c.rows.length, all = got.filter(x => x !== undefined && x !== null), sum = all.reduce((a, b) => a + b, 0), X = i => -232 + 464 / (n - 1) * i, Y = i => (i % 2 ? 58 : -8);
    paint(pads(...c.rows.map((_, i) => pad(X(i), Y(i) + 34, 74, 62, String(i + 1), (before?.[i] ? at(-15, 0, 0, ghost(box(-8, -10, 0, 16, 20, before[i] * 30, C.stone), .8)) : '') + (got[i] ? at(before ? 13 : 0, 0, 0, box(-11, -11, 0, 22, 22, got[i] * 30, got[i] === 3 ? C.sage : got[i] === 2 ? C.amber : C.coral)) : got[i] === 0 ? mark(false, -14) : slot(before ? 13 : 0, 0, 24, 24))))));
    el.querySelectorAll('fieldset').forEach((f, i) => { f.querySelectorAll('button').forEach((b, k) => b.setAttribute('aria-pressed', got[i] === k)); f.querySelector('p').textContent = c.rows[i][1][got[i] ?? 0] ? (got[i] === undefined || got[i] === null ? `0 điểm: ${c.rows[i][1][0]}` : `${got[i]} điểm: ${c.rows[i][1][got[i]]}`) : ''; });
    const old = before?.reduce((a, b) => a + (b || 0), 0);
    $(el, '.note').innerHTML = all.length < n ? `Đã chấm ${all.length} trên ${n} mục.` : `<b>${sum} trên ${n * 3} điểm.</b> ${inline(c.say(sum, got))}${before ? ` Lần vẽ đầu khoá bạn được ${old} điểm.` : ''}`;
    tell(el, `Biểu đồ cột điểm từng mục: ${c.rows.map(([t], i) => `${t} ${got[i] ?? 'chưa chấm'}`).join(', ')}.${before ? ` Lần đầu: ${before.map(x => x ?? 0).join(', ')}.` : ''}`);
  };
  el.querySelectorAll('fieldset').forEach((f, i) => f.onclick = e => { const b = e.target.closest('[data-k]'); if (!b) return; got = c.rows.map((_, j) => j === i ? +b.dataset.k : got[j]); keep(id, got); draw(); }); draw();
};

/* Nhiều máy cùng thử lại: mỗi cột là một giây, phần xanh là số máy vào được, phần đỏ là số lần bị từ chối.
   n: số máy, cap: số máy server nhận được mỗi giây, no: giá của một lần từ chối so với một lần nhận, secs: số giây vẽ,
   modes: [{ name, next: (số lần đã thử, ngẫu nhiên) => số giây chờ, note }] */
VIZ.burst = (el, c) => {
  const many = 2000, each = c.n / many, cap = c.cap, no = c.no ?? .1, secs = c.secs, W = 540, H = 214, w = W / secs, Y = v => H / 2 - H * v / c.n, X = t => -W / 2 + t * w;
  const run = m => { const rnd = dice(c.seed || 5), at_ = Array.from({ length: many }, () => m.next(0, rnd)), tries = Array(many).fill(0), out = []; let left = many;
    for (let t = 0; t < secs; t++) { const now = at_.map((x, i) => [x, i]).filter(([x]) => x < t + 1).sort((a, b) => a[0] - b[0]), all = now.length, ok = Math.min(all, Math.max(0, Math.round((cap / each - no * all) / (1 - no))));
      now.forEach(([x, i], k) => { at_[i] = k < ok ? Infinity : Math.max(t + 1, x + m.next(++tries[i], rnd)); }); left -= ok; out.push([ok * each, (all - ok) * each, left * each]); }
    return out; };
  const v = lay(el, c, bar(pick('m', c.modes.map(m => m.name))) + NOTE + '<div class="facts"></div>'), K_ = c.modes.map(run);
  const show = k => { const m = c.modes[k], B = K_[k], top = Math.max(...B.map(b => b[0] + b[1])), all = B.reduce((a, b) => a + b[0] + b[1], 0), done = B.findIndex(b => b[2] < 1); press(el, 'm', k);
    v.innerHTML = scene([.25, .5, .75, 1].map(f => `<path d="M${-W / 2} ${Y(c.n * f)}H${W / 2}" stroke="var(--line)" stroke-width="1"/>${txt(vn(c.n * f), 12, { x: -W / 2 - 8, y: Y(c.n * f) + 4, a: 'end', c: 'var(--soft)', b: 500 })}`).join('') +
      B.map(([ok, bad], t) => (bad ? `<rect x="${r1(X(t) + .8)}" y="${r1(Y(ok + bad))}" width="${r1(w - 1.6)}" height="${r1(Math.max(1, Y(ok) - Y(ok + bad) - (ok ? 1 : 0)))}" rx="1.500" fill="${C.coral}"/>` : '') + (ok ? `<rect x="${r1(X(t) + .8)}" y="${r1(Y(ok))}" width="${r1(w - 1.6)}" height="${r1(Math.max(1, H / 2 - Y(ok)))}" rx="1.500" fill="${C.sage}"/>` : '')).join('') +
      `<path d="M${-W / 2} ${H / 2}H${W / 2}" stroke="var(--soft)" stroke-width="2"/><path d="M${-W / 2} ${Y(cap)}H${W / 2}" stroke="${C.red}" stroke-width="1.800" stroke-dasharray="6 5"/><g transform="translate(${W / 2 - 92} ${Y(cap) - 16})">${pill(`server nhận nổi ${vn(cap)}`, { c: 'bad', k: .9 })}</g>` +
      Array.from({ length: Math.floor(secs / 10) + 1 }, (_, i) => txt(i * 10, 12, { x: X(i * 10), y: H / 2 + 18, c: 'var(--soft)', b: 500 })).join('') + txt('giây kể từ lúc đứt', 13, { y: H / 2 + 38, c: 'var(--soft)', b: 500 }) + txt('số lần thử trong mỗi giây', 12, { x: -W / 2 - 42, y: -H / 2 - 16, a: 'start', c: 'var(--soft)', b: 500 }), `-330 ${-H / 2 - 40} 640 ${H + 100}`);
    $(el, '.note').innerHTML = inline(m.note); $(el, '.facts').innerHTML = kv([['Giây đông nhất', `${vn(top)} lần thử`, top > cap * 3], ['Tổng số lần thử', vn(all)], ['Vào được hết sau', done < 0 ? `chưa xong sau ${secs} giây` : `${done + 1} giây`, done < 0]]);
    tell(el, `Biểu đồ mô phỏng ${vn(c.n)} máy nối lại trong ${secs} giây, cột xanh là vào được, cột đỏ là bị từ chối. ${m.name}: giây đông nhất có ${vn(top)} lần thử, tổng cộng ${vn(all)} lần, ${done < 0 ? `sau ${secs} giây vẫn còn ${vn(B.at(-1)[2])} máy chưa vào được` : `sau ${done + 1} giây thì mọi máy đều vào được`}.`);
  };
  el.querySelectorAll('[data-m]').forEach(b => b.onclick = () => show(+b.dataset.m)); show(0);
};

// các phần nằm trong app
Object.assign(KIT, { ui: ['phone', 'Màn hình'], wait: ['queue', 'Hàng chờ gửi'], wire: ['ap', 'Phần gọi mạng'], box: ['switch', 'Phần đồng bộ'], turn: ['gate', 'Đoạn đổi'], hub: ['switch', 'Trạm phát tin'], os: ['gate', 'Hệ điều hành'] });

/* Vài dải song song, mỗi dải là một hàng thẻ, thẻ trượt sang vị trí mới khi hàng thay đổi.
   v: strips('Tên', 'Server App', [[lời, ['[88 87 86] 85 84', '88 87 86'], kv], …]) hoặc { 'tên nút': [khung, …] }
   Ngoặc vuông là khúc đang đọc. +88 là thẻ mới, !88 là thẻ sai, =88 là thẻ cần nhìn, -88 là thẻ bị xoá hay bị sót. Dấu _ thay cho khoảng trắng */
const CARD = { '+': [C.sage, 'mới'], '!': [C.red, 'sai'], '=': [C.amber, 'đang xét'], '-': [null, 'thiếu'] };
const cards = s => { let on = false; const seen = {}; return s.split(/\s+/).filter(Boolean).map(w => { if (w[0] === '[') on = true; const t = w.replace(/^\[|\]$/g, ''), kind = CARD[t[0]] ? t[0] : '', x = { t: (kind ? t.slice(1) : t).replaceAll('_', ' '), kind, on }; if (w.endsWith(']')) on = false; seen[x.t] = (seen[x.t] || 0) + 1; return { ...x, k: `${x.t}#${seen[x.t]}` }; }); };
VIZ.strips = (el, c) => {
  const modes = c.modes || [{ frames: c.frames }], all = modes.flatMap(m => m.frames), many = all.length > modes.length, hasKv = all.some(f => f[2]), rows = all.flatMap(f => f[1].map(cards)), most = Math.max(4, ...rows.map(r => r.length)), long = Math.max(2, ...rows.flat().map(x => x.t.length));
  const step = Math.max(long * 8 + 16, Math.min(52, 380 / most)), L = most * step + 14, D = 54, G = 24, n = c.lanes.length, H = Math.max(78, Math.max(...c.lanes.map(l => l.length)) * 8.4 + 22);
  const box_ = lay(el, c, (c.modes ? bar(pick('m', modes.map(m => m.name))) : '') + NOTE + (hasKv ? '<div class="facts"></div>' : '') + (many ? STEPS : '')), paint = live(box_, fit(H, L, Math.max(n, 2) * (D + G) - G, 58));
  const draw = ([say, list, facts]) => {
    const R = list.map(cards), X = i => 12 + step * (i + .5), Y = i => i * (D + G);
    const spans = R.map((r, i) => { const a = r.findIndex(x => x.on), b = r.findLastIndex(x => x.on); return a < 0 ? '' : `<path d="${poly([P(X(a) - step / 2, Y(i) + 3, 0), P(X(b) + step / 2, Y(i) + 3, 0), P(X(b) + step / 2, Y(i) + D - 3, 0), P(X(a) - step / 2, Y(i) + D - 3, 0)], 6)}" fill="${C.peach}" fill-opacity=".55" stroke="${C.coral}" stroke-width="1.800"/>`; }).join('');
    paint(lanesOf(c.lanes, { H, L, D, G }) + spans, R.flatMap((r, i) => r.map((x, k) => { const s = key(x.t, CARD[x.kind]?.[0] || C.cream, step - 8, 34); return [`${i}-${x.k}`, ...P(X(k), Y(i) + D / 2, 0), x.kind === '-' ? ghost(s, .32) : s]; })));
    $(el, '.note').innerHTML = inline(say); if (hasKv) $(el, '.facts').innerHTML = kv(facts || []);
    tell(el, R.map((r, i) => `${c.lanes[i]}: ${r.map(x => x.t + (x.kind ? ` (${CARD[x.kind][1]})` : '')).join(', ') || 'trống'}${r.some(x => x.on) ? `, đang đọc ${r.filter(x => x.on).map(x => x.t).join(', ')}` : ''}`).join('. ') + '.');
  };
  const start = i => { if (c.modes) press(el, 'm', i); many ? walk(el, modes[i].frames, draw) : draw(modes[i].frames[0]); };
  el.querySelectorAll('[data-m]').forEach(b => b.onclick = () => start(+b.dataset.m)); start(0);
};
const strips = (title, lanes, frames) => ['strips', { title, lanes: lanes.split(' ').map(l => l.replaceAll('_', ' ')), ...(Array.isArray(frames) ? { frames } : { modes: Object.entries(frames).map(([name, f]) => ({ name, frames: f })) }) }];

/* Biểu đồ cột, kéo thanh trượt để xem từng cột. x: tên trục ngang, show: cách ghi số, cap: [giá trị, chữ] là vạch ngang,
   modes: [{ name, list: [[nhãn, giá trị]], note: lời hoặc (nhãn, giá trị, vị trí) => lời }], at: cột mở đầu. Mỗi mode ghi riêng x và at cũng được */
VIZ.cols = (el, c) => {
  const modes = c.modes || [c], f = c.show || vn, W = 540, H = 214, top = c.top || Math.max(...modes.flatMap(m => m.list.map(x => x[1])), c.cap?.[0] || 0) * 1.04, Y = v => H / 2 - H * v / top; let m = 0, k = modes[0].at ?? c.at ?? 0;
  const v = lay(el, c, (c.modes ? bar(pick('m', modes.map(x => x.name))) : '') + slider(c.x, modes[0].list.length - 1, k, 0) + NOTE);
  const draw = () => {
    const { list, note, x: ax = c.x } = modes[m], w = W / list.length, gap = Math.min(9, w * .16), X = i => -W / 2 + i * w, [name, val] = list[k], skip = Math.ceil(list.length / 13), far = W / 2 - 44;
    if (c.modes) press(el, 'm', m); $(el, '.lab').firstChild.data = `${ax}: `; $(el, '.row b').textContent = name; $(el, 'input').setAttribute('aria-label', ax); $(el, 'input').setAttribute('aria-valuetext', `${name}, ${f(val)}`);
    v.innerHTML = scene([.25, .5, .75, 1].map(q => `<path d="M${-W / 2} ${Y(top * q)}H${W / 2}" stroke="var(--line)" stroke-width="1"/>`).join('') +
      list.map(([n, y], i) => { const t = Math.min(Y(y), H / 2 - 1.5), r = Math.min(4, (H / 2 - t) / 2, w / 4), a = r1(X(i) + gap), b = r1(X(i + 1) - gap), on_ = i === k;
        return `<path d="M${a} ${H / 2}V${r1(t + r)}q0 ${-r} ${r} ${-r}H${r1(b - r)}q${r} 0 ${r} ${r}V${H / 2}Z" fill="${c.cap ? y > c.cap[0] ? C.coral : C.sage : on_ ? C.coral : C.stone}" ${on_ ? `stroke="${OL}" stroke-width="1.800"` : ''}/>` + (i % skip && !on_ ? '' : txt(n, 12, { x: X(i) + w / 2, y: H / 2 + 19, c: on_ ? 'var(--ink)' : 'var(--soft)', b: on_ ? 800 : 500, w: w * skip })); }).join('') +
      `<path d="M${-W / 2} ${H / 2}H${W / 2}" stroke="var(--soft)" stroke-width="2"/>` +
      (c.cap ? `<path d="M${-W / 2} ${Y(c.cap[0])}H${W / 2}" stroke="${C.red}" stroke-width="1.800" stroke-dasharray="6 5"/><g transform="translate(${-W / 2 + pillW(c.cap[1], {}) * K() / 2} ${Y(c.cap[0]) - 17})">${pill(c.cap[1], { c: 'bad' })}</g>` : '') +
      `<g transform="translate(${Math.max(-far, Math.min(far, X(k) + w / 2))} ${Math.min(Y(val), H / 2) - 17})">${pill(f(val), { c: 'act' })}</g>` + txt(ax, 13, { y: H / 2 + 41, c: 'var(--soft)', b: 500 }), `-306 ${-H / 2 - 42} 612 ${H + 100}`);
    $(el, '.note').innerHTML = inline(typeof note === 'function' ? note(name, val, k) : note);
    tell(el, `Biểu đồ cột theo ${ax.toLowerCase()}${modes[m].name ? `, ${modes[m].name}` : ''}: ${list.map(([n, y]) => `${n} là ${f(y)}`).join('; ')}.${c.cap ? ` Vạch ngang ở mức ${f(c.cap[0])}: ${c.cap[1]}.` : ''}`);
  };
  $(el, 'input').oninput = e => { k = +e.target.value; draw(); };
  el.querySelectorAll('[data-m]').forEach(b => b.onclick = () => { m = +b.dataset.m; const s = $(el, 'input'), n = modes[m].list.length; s.max = n - 1; s.value = k = Math.min(modes[m].at ?? k, n - 1); draw(); }); draw();
};

/* Bản đồ 24 × 16 km có 320 quán, tìm quán trong vòng tròn quanh khách.
   modes: [{ name, how: all | band | cell, size: cạnh ô (km), ring: số vòng ô, at: [x, y] của khách, r: bán kính, note: (phải xem, tìm ra, số ô) => lời }]
   knob: ['size' | 'ring', tên thanh trượt, [các mức], cách ghi, mức mở đầu] */
VIZ.near = (el, c) => {
  const W = 24, D = 16, u = 16.5, rnd = dice(11), bell = () => (rnd() + rnd() + rnd() - 1.5) * 3.1, keep = (v, max) => Math.max(.3, Math.min(max - .3, v));
  const shops = Array.from({ length: 320 }, (_, i) => { const [x, y] = i < 170 ? [8 + bell(), 8 + bell()] : i < 240 ? [18 + bell() * .7, 5 + bell() * .7] : i < 280 ? [15 + bell() * .5, 12.6 + bell() * .5] : [rnd() * W, rnd() * D]; return [keep(x, W), keep(y, D)]; });
  const at_ = (x, y) => P((x - W / 2) * u, (y - D / 2) * u), area = (x, y, w, d, o) => `<path d="${poly([at_(x, y), at_(x + w, y), at_(x + w, y + d), at_(x, y + d)])}" ${o}/>`;
  let m = 0, k = c.knob?.[4] || 0; const v = lay(el, c, (c.modes.length > 1 ? bar(pick('m', c.modes.map(x => x.name))) : '') + (c.knob ? slider(c.knob[1], c.knob[2].length - 1, k, 0) : '') + NOTE + '<div class="facts"></div>');
  const draw = () => {
    const o = { size: 2, r: 2, at: [8.7, 7.4], ...c.modes[m], ...(c.knob ? { [c.knob[0]]: c.knob[2][k] } : {}) }, [ux, uy] = o.at, s = o.size, n = o.ring ?? Math.ceil(o.r / s), cx = Math.floor(ux / s), cy = Math.floor(uy / s);
    if (c.modes.length > 1) press(el, 'm', m); if (c.knob) { const t = c.knob[3](c.knob[2][k]); $(el, '.row b').textContent = t; $(el, 'input').setAttribute('aria-valuetext', t); }
    const cells = []; if (o.how === 'cell') for (let i = cx - n; i <= cx + n; i++) for (let j = cy - n; j <= cy + n; j++) if (i >= 0 && j >= 0 && i * s < W && j * s < D) cells.push([i * s, j * s]);
    const seen = ([x, y]) => o.how === 'all' || (o.how === 'band' ? Math.abs(y - uy) <= o.r : Math.abs(Math.floor(x / s) - cx) <= n && Math.abs(Math.floor(y / s) - cy) <= n), near = ([x, y]) => o.free ? seen([x, y]) : Math.hypot(x - ux, y - uy) <= o.r;
    const lines = o.how === 'cell' ? Array.from({ length: Math.floor(W / s) - 1 }, (_, i) => `M${at_((i + 1) * s, 0).join(' ')}L${at_((i + 1) * s, D).join(' ')}`).concat(Array.from({ length: Math.floor(D / s) - 1 }, (_, i) => `M${at_(0, (i + 1) * s).join(' ')}L${at_(W, (i + 1) * s).join(' ')}`)).join('') : '';
    const look = shops.filter(seen), hit = look.filter(near), dot = p => { const [X, Y] = at_(...p), a = seen(p), b = a && near(p); return `<ellipse cx="${X}" cy="${Y}" rx="${b ? 5.4 : a ? 4.6 : 3.2}" ry="${b ? 3.4 : a ? 2.9 : 2}" fill="${b ? C.sage : a ? C.amber : C.stone}" stroke="${OL}" stroke-width="${a ? 1.1 : .5}" ${a ? '' : 'opacity=".75"'}/>`; };
    const [X, Y] = at_(ux, uy);
    v.innerHTML = scene(box(-W / 2 * u - 7, -D / 2 * u - 7, -14, W * u + 14, D * u + 14, 14, C.pad, { r: 8, t: lite(C.pad, .4), l: deep(C.pad, .08), sw: 1.6 }) + (o.how === 'band' ? area(0, Math.max(0, uy - o.r), W, 2 * o.r, `fill="${C.peach}" fill-opacity=".5"`) : '') + cells.map(([x, y]) => area(x, y, Math.min(s, W - x), Math.min(s, D - y), `fill="${C.peach}" fill-opacity=".5"`)).join('') +
      (lines ? `<path d="${lines}" stroke="#b89c8b" stroke-width="${s < 1 ? .5 : 1}" fill="none"/>` : '') + shops.map(dot).join('') + (o.free ? '' : `<ellipse cx="${X}" cy="${Y}" rx="${r1(o.r * u * 1.2247)}" ry="${r1(o.r * u * .7071)}" fill="none" stroke="${C.red}" stroke-width="2.200" stroke-dasharray="6 4"/>`) + `<g transform="translate(${X} ${Y})">${zoom(.62, pawn(C.coral))}</g>`, '-312 -196 624 402');
    $(el, '.note').innerHTML = inline(o.note(look.length, hit.length, cells.length)); $(el, '.facts').innerHTML = kv([...(cells.length ? [['Số ô phải hỏi', cells.length]] : []), ['Quán phải xem', look.length, look.length > 150], [o.free ? 'Quán có trong các ô' : 'Quán đúng là ở gần', hit.length]]);
    tell(el, `Bản đồ có ${shops.length} quán, khách đứng ở ${o.where || 'chỗ đông quán'}. ${o.how === 'all' ? 'Phải xem hết mọi quán' : o.how === 'band' ? 'Chỉ xem các quán trong dải nằm ngang chạy suốt bản đồ' : `Chỉ xem ${cells.length} ô quanh khách, mỗi ô ${String(s).replace('.', ',')} km`}: ${look.length} quán phải xem, ${hit.length} quán ${o.free ? 'tìm thấy' : 'đúng là ở gần'}.`);
  };
  if (c.knob) $(el, 'input').oninput = e => { k = +e.target.value; draw(); };
  el.querySelectorAll('[data-m]').forEach(b => b.onclick = () => { m = +b.dataset.m; draw(); }); draw();
};

/* Chia 72 mã đơn cho vài máy, so chia lấy dư với vòng tròn băm. Kéo số máy để xem bao nhiêu đơn phải dời */
VIZ.ring = (el, c) => {
  const N = 72, max = 7, spots_ = 12, tone = [C.coral, C.sage, C.lav, C.amber, C.steel, C.peach, C.red], hash = s => { let h = 2166136261; for (const x of s) h = Math.imul(h ^ x.charCodeAt(0), 16777619); h ^= h >>> 15; h = Math.imul(h, 2246822519); h ^= h >>> 13; h = Math.imul(h, 3266489917); return (h ^ h >>> 16) >>> 0; };
  const keys = Array.from({ length: N }, (_, i) => hash(`don-${i + 1}`) / 2 ** 32).sort((a, b) => a - b), marks = Array.from({ length: max }, (_, m) => Array.from({ length: spots_ }, (_, k) => [hash(`may-${m + 1}-${k}-423`) / 2 ** 32, m])).flat().sort((a, b) => a[0] - b[0]);
  const own = [(i, n) => hash(`don-${i + 1}`) % n, (i, n) => { const live_ = marks.filter(x => x[1] < n); return (live_.find(x => x[0] >= keys[i]) || live_[0])[1]; }];
  let m = 0, n = 4, was = 4; const v = lay(el, c, bar(pick('m', ['Chia lấy dư', 'Vòng tròn'])) + slider('Số máy', max - 3, n - 3, 0) + NOTE + '<div class="facts"></div>');
  const RX = 236, RY = 122, pt = (t, k = 1) => [r1(Math.sin(t * 2 * Math.PI) * RX * k), r1(-Math.cos(t * 2 * Math.PI) * RY * k)];
  const draw = () => {
    press(el, 'm', m); $(el, '.row b').textContent = `${n} máy`; $(el, 'input').setAttribute('aria-valuetext', `${n} máy`);
    const now = keys.map((_, i) => own[m](i, n)), old = keys.map((_, i) => own[m](i, was)), moved = now.filter((x, i) => x !== old[i]).length, each = Array.from({ length: n }, (_, k) => now.filter(x => x === k).length);
    const arcs = m ? marks.filter(x => x[1] < n).map((x, i, a) => { const from = i ? a[i - 1][0] : a.at(-1)[0] - 1, p = pt(from), q = pt(x[0]); return `<path d="M${p.join(' ')}A${RX} ${RY} 0 0 1 ${q.join(' ')}" fill="none" stroke="${tone[x[1]]}" stroke-width="13"/>`; }).join('') : `<ellipse rx="${RX}" ry="${RY}" fill="none" stroke="${C.stone}" stroke-width="13"/>`;
    v.innerHTML = scene(`<ellipse rx="${RX}" ry="${RY}" fill="none" stroke="${OL}" stroke-width="16"/>${arcs}` + keys.map((t, i) => { const [x, y] = pt(t, 1), mv = now[i] !== old[i]; return `<circle cx="${x}" cy="${y}" r="${mv ? 8.6 : 5.6}" fill="${tone[now[i]]}" stroke="${mv ? C.red : OL}" stroke-width="${mv ? 3.2 : 1.3}"/>`; }).join('') +
      each.map((s, k) => { const row = Math.ceil(n / 2), up = k < row, cnt = up ? row : n - row, i = up ? k : k - row; return `<g transform="translate(${(i - (cnt - 1) / 2) * 92} ${up ? -4 : 62})">${zoom(.56, DEV.server(tone[k]))}${txt(`${s} đơn`, 12, { y: 21, c: 'var(--soft)', b: 600 })}</g>`; }).join(''), '-268 -160 536 320');
    const say = n === was ? 'Bạn đổi số máy để xem có bao nhiêu đơn phải dời sang máy khác. Đơn nào phải dời thì có viền đỏ.' : m ? `Chỉ ${moved} đơn phải dời. Máy ${n > was ? 'mới nhận một ít từ mỗi máy cũ' : 'bị bỏ chia phần của mình cho các máy còn lại'}, còn lại ở yên.` : `Phép chia đổi từ ${was} sang ${n}, nên gần như đơn nào cũng ra một máy khác. Trong lúc dời, tìm đơn nào cũng dễ trượt.`;
    $(el, '.note').innerHTML = inline(say); $(el, '.facts').innerHTML = kv([['Phải dời', `${moved} trên ${N} đơn, ${Math.round(moved / N * 100)}%`, moved > N / 2], ['Đủ để chia đều', `${Math.round(Math.abs(n - was) / Math.max(n, was) * 100)}%`]]);
    tell(el, `${N} đơn chia cho ${n} máy theo cách ${m ? 'vòng tròn' : 'chia lấy dư'}: ${each.map((s, k) => `máy ${k + 1} giữ ${s} đơn`).join(', ')}. ${n === was ? '' : `So với lúc có ${was} máy thì ${moved} đơn phải dời.`}`);
  };
  $(el, 'input').oninput = e => { was = n; n = 3 + +e.target.value; draw(); };
  el.querySelectorAll('[data-m]').forEach(b => b.onclick = () => { m = +b.dataset.m; draw(); }); draw();
};
