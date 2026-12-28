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
