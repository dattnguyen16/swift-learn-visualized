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
  let s = read(id) || { used: 0, at: 0 }, stop; box_.style.minHeight = '140px';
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

/* Cột chồng theo từng giây. B: [[phần dưới, phần trên, …], …], paint: màu của từng phần,
   o: { top: giá trị cao nhất, x, y: tên hai trục, cap: [mức, 'chữ'], at: [giây, 'chữ'] để dựng một vạch đứng } */
const HATCH = `<defs><pattern id="gach" width="6" height="6" patternUnits="userSpaceOnUse" patternTransform="rotate(45)"><rect width="6" height="6" fill="${C.coral}"/><path d="M1 0V6" stroke="${OL}" stroke-width="1.200" stroke-opacity=".6"/></pattern></defs>`;
const stackKey = list => `<div class="key">${list.map(([t, c]) => `<span><i style="background:${c === 'gach' ? `repeating-linear-gradient(135deg,${C.coral} 0 3px,#8d5140 3px 4.200px)` : c}"></i>${t}</span>`).join('')}</div>`;
const stacks = (B, paint, o) => {
  const W = 540, H = 214, w = W / B.length, Y = v => H / 2 - H * v / o.top, X = t => -W / 2 + t * w;
  const rim = i => { let d = '', was = 0; B.forEach((b, t) => { const v = b.slice(0, i + 1).reduce((a, x) => a + x, 0); if (v !== was) d += `M${r1(X(t))} ${r1(Y(was))}V${r1(Y(v))}`; if (v) d += `M${r1(X(t))} ${r1(Y(v))}H${r1(X(t + 1))}`; was = v; }); return d + (was ? `M${W / 2} ${r1(Y(was))}V${H / 2}` : ''); };
  const col = (b, t) => { let lo = 0; return b.map((v, i) => { const a = lo; lo += v; return v > 0 ? `<rect x="${r1(X(t) + .8)}" y="${r1(Y(lo))}" width="${r1(w - 1.6)}" height="${r1(Math.max(1, Y(a) - Y(lo) - (a ? 1 : 0)))}" rx="1.500" fill="${paint[i] === 'gach' ? 'url(#gach)' : paint[i]}"/>` : ''; }).reverse().join(''); };
  return scene(HATCH + [.25, .5, .75, 1].map(f => `<path d="M${-W / 2} ${Y(o.top * f)}H${W / 2}" stroke="var(--line)" stroke-width="1"/>${txt(vn(o.top * f), 12, { x: -W / 2 - 8, y: Y(o.top * f) + 4, a: 'end', c: 'var(--soft)', b: 500 })}`).join('') + B.map(col).join('') + `<path d="${paint.map((_, i) => rim(i)).join('')}" fill="none" stroke="${OL}" stroke-width="1.100"/>` +
    `<path d="M${-W / 2} ${H / 2}H${W / 2}" stroke="var(--soft)" stroke-width="2"/>` +
    (o.cap ? `<path d="M${-W / 2} ${Y(o.cap[0])}H${W / 2}" stroke="${C.red}" stroke-width="1.800" stroke-dasharray="6 5"/><g transform="translate(${W / 2 - 92} ${Y(o.cap[0]) - 16})">${pill(o.cap[1], { c: 'bad', k: .9 })}</g>` : '') +
    (o.at ? `<path d="M${r1(X(o.at[0]))} ${H / 2}V${-H / 2 - 8}" stroke="${C.red}" stroke-width="1.800" stroke-dasharray="6 5"/><g transform="translate(${r1(X(o.at[0]) + pillW(o.at[1], {}) * K() / 2 - 14)} ${-H / 2 - 22})">${pill(o.at[1], { c: 'bad' })}</g>` : '') +
    Array.from({ length: Math.floor(B.length / 10) + 1 }, (_, i) => txt(i * 10, 12, { x: X(i * 10), y: H / 2 + 18, c: 'var(--soft)', b: 500 })).join('') + txt(o.x, 13, { y: H / 2 + 38, c: 'var(--soft)', b: 500 }) + (o.y ? txt(o.y, 12, { x: -W / 2 - 42, y: -H / 2 - 16, a: 'start', c: 'var(--soft)', b: 500 }) : ''), `-330 ${-H / 2 - 40} 640 ${H + 100}`);
};

/* Nhiều máy cùng thử lại: mỗi cột là một giây, phần dưới là số máy vào được, phần gạch chéo là số lần bị từ chối.
   n: số máy, cap: số máy server nhận được mỗi giây, no: giá của một lần từ chối so với một lần nhận, secs: số giây vẽ,
   modes: [{ name, next: (số lần đã thử, ngẫu nhiên) => số giây chờ, note }] */
VIZ.burst = (el, c) => {
  const many = 2000, each = c.n / many, cap = c.cap, no = c.no ?? .1, secs = c.secs;
  const run = m => { const rnd = dice(c.seed || 5), at_ = Array.from({ length: many }, () => m.next(0, rnd)), tries = Array(many).fill(0), out = []; let left = many;
    for (let t = 0; t < secs; t++) { const now = at_.map((x, i) => [x, i]).filter(([x]) => x < t + 1).sort((a, b) => a[0] - b[0]), all = now.length, ok = Math.min(all, Math.max(0, Math.round((cap / each - no * all) / (1 - no))));
      now.forEach(([x, i], k) => { at_[i] = k < ok ? Infinity : Math.max(t + 1, x + m.next(++tries[i], rnd)); }); left -= ok; out.push([ok * each, (all - ok) * each, left * each]); }
    return out; };
  const v = lay(el, c, bar(pick('m', c.modes.map(m => m.name))) + NOTE + stackKey([['Vào được', C.sage], ['Bị từ chối', 'gach']]) + '<div class="facts"></div>'), K_ = c.modes.map(run);
  const show = k => { const m = c.modes[k], B = K_[k], top = Math.max(...B.map(b => b[0] + b[1])), all = B.reduce((a, b) => a + b[0] + b[1], 0), done = B.findIndex(b => b[2] < 1); press(el, 'm', k);
    v.innerHTML = stacks(B.map(b => b.slice(0, 2)), [C.sage, 'gach'], { top: c.n, cap: [cap, `server nhận nổi ${vn(cap)}`], x: 'giây kể từ lúc đứt', y: 'số lần thử trong mỗi giây' });
    $(el, '.note').innerHTML = inline(m.note); $(el, '.facts').innerHTML = kv([['Giây đông nhất', `${vn(top)} lần thử`, top > cap * 3], ['Tổng số lần thử', vn(all)], ['Vào được hết sau', done < 0 ? `chưa xong sau ${secs} giây` : `${done + 1} giây`, done < 0]]);
    tell(el, `Biểu đồ mô phỏng ${vn(c.n)} máy nối lại trong ${secs} giây, phần dưới là vào được, phần gạch chéo là bị từ chối. ${m.name}: giây đông nhất có ${vn(top)} lần thử, tổng cộng ${vn(all)} lần, ${done < 0 ? `sau ${secs} giây vẫn còn ${vn(B.at(-1)[2])} máy chưa vào được` : `sau ${done + 1} giây thì mọi máy đều vào được`}.`);
  };
  el.querySelectorAll('[data-m]').forEach(b => b.onclick = () => show(+b.dataset.m)); show(0);
};

/* Hệ thống không tự hồi. Cache trống thì câu hỏi dồn xuống database, xếp hàng quá 1 giây thì bỏ, mà bỏ thì cache không đầy lại.
   Cùng phép tính với đoạn Swift ở chương 38. at: [giây xảy ra, 'chữ'], cold: cache trống từ đầu, load: [các mức khách mỗi giây],
   modes: [{ name, limit: số câu được xếp hàng, door: giây => phần khách được vào, note: (số giây để hồi, khách mỗi giây) => lời }] */
VIZ.fall = (el, c) => {
  const cap = 1000, items = 10000, secs = 60, [when, mark] = c.at; let m = 0, k = c.from || 0;
  const run = (views, { limit = Infinity, door = () => 1 }) => {
    let full = c.cold ? 0 : .9, back = 0; const q = [], size = () => q.reduce((a, x) => a + x[1], 0);
    const B = Array.from({ length: secs }, (_, t) => {
      if (t === when) full = 0;
      const come = views * door(t), miss = Math.trunc(come * (1 - full)), hit = come - miss, add = Math.min(miss, Math.max(0, limit - size())); if (add) q.push([t, add]);
      let left = cap, good = 0; while (left && q.length) { const n = Math.min(left, q[0][1]); if (t - q[0][0] <= 1) good += n; left -= n; q[0][1] -= n; if (!q[0][1]) q.shift(); }
      full = Math.min(.9, full + good / items); if (!back && t > when && full === .9 && !q.length && door(t) === 1) back = t - when;
      const ok = Math.min(come, hit + good); return [ok, come - ok, views - come];
    });
    return { B, back, left: size(), full };
  };
  const v = lay(el, c, bar(pick('m', c.modes.map(x => x.name))) + (c.load.length > 1 ? slider('Khách', c.load.length - 1, k, 0) : '') + NOTE + stackKey([['Mở được menu', C.sage], ['Bị lỗi', 'gach'], ...(c.modes.some(x => x.door) ? [['Được mời quay lại sau', C.stone]] : [])]) + '<div class="facts"></div>');
  const draw = () => { const views = c.load[k], x = c.modes[m], { B, back, left, full } = run(views, x), fail = B.reduce((a, b) => a + b[1], 0), t = `${vn(views)} mỗi giây`; press(el, 'm', m);
    if (c.load.length > 1) { $(el, '.row b').textContent = t; $(el, 'input').setAttribute('aria-valuetext', t); }
    v.innerHTML = stacks(B, [C.sage, 'gach', C.stone], { top: views, at: [when, mark], x: 'giây, mỗi cột là số khách mở menu trong giây đó' });
    $(el, '.note').innerHTML = inline(x.note(back, views)); $(el, '.facts').innerHTML = kv([['Hồi sau', back ? `${back} giây` : 'mãi không hồi', !back], ['Khách bị lỗi', vn(fail)], ['Cache lúc cuối', `${Math.round(full * 100)}%`], ['Còn xếp hàng', vn(left)]]);
    tell(el, `Biểu đồ mô phỏng ${secs} giây, ${t}, ${mark} ở giây ${when}. Phần dưới của cột là khách mở được menu, phần gạch chéo là khách bị lỗi${B.some(b => b[2]) ? ', phần trên cùng là khách được mời quay lại sau' : ''}. ${x.name}: ${back ? `sau ${back} giây thì mọi khách lại mở được` : `tới giây ${secs} vẫn còn ${vn(B.at(-1)[1])} khách bị lỗi mỗi giây`}.`); };
  if (c.load.length > 1) $(el, 'input').oninput = e => { k = +e.target.value; draw(); };
  el.querySelectorAll('[data-m]').forEach(b => b.onclick = () => { m = +b.dataset.m; draw(); }); draw();
};

// các phần nằm trong app
Object.assign(KIT, { ui: ['phone', 'Màn hình'], wait: ['queue', 'Hàng chờ gửi'], wire: ['ap', 'Phần gọi mạng'], box: ['switch', 'Phần đồng bộ'], turn: ['gate', 'Đoạn đổi'], hub: ['switch', 'Trạm phát tin'], os: ['gate', 'Hệ điều hành'] });

/* Vài dải song song, mỗi dải là một hàng thẻ, thẻ trượt sang vị trí mới khi hàng thay đổi.
   v: strips('Tên', 'Server App', [[lời, ['[88 87 86] 85 84', '88 87 86'], kv], …]) hoặc { 'tên nút': [khung, …] }
   Ngoặc vuông là khúc đang đọc. +88 là thẻ mới, !88 là thẻ sai, =88 là thẻ cần nhìn, -88 là thẻ bị xoá hay bị sót. Dấu _ thay cho khoảng trắng */
const CARD = { '+': [C.sage, 'mới'], '!': [C.red, 'sai'], '=': [C.amber, 'đang xét'], '-': [null, 'thiếu'] };
const cards = s => { let on = false; const seen = {}; return s.split(/\s+/).filter(Boolean).map(w => { if (w[0] === '[') on = true; const t = w.replace(/^\[|\]$/g, ''), kind = CARD[t[0]] ? t[0] : '', x = { t: (kind ? t.slice(1) : t).replaceAll('_', ' '), kind, on }; if (w.endsWith(']')) on = false; seen[x.t] = (seen[x.t] || 0) + 1; return { ...x, k: `${x.t}#${seen[x.t]}` }; }); };
// mỗi loại thẻ có thêm một dấu nhỏ ở góc, còn thẻ thiếu chỉ là khung nét đứt, để không phải phân biệt bằng màu
const BADGE = { '+': 'M-3.200 0H3.200M0-3.200V3.200', '!': 'M-2.500-2.500l5 5M2.500-2.500l-5 5', '=': 'M0 0h.01' };
const laneCard = (x, w) => x.kind === '-' ? `<path d="${poly([P(-w / 2, -17, 0), P(w / 2, -17, 0), P(w / 2, 17, 0), P(-w / 2, 17, 0)], 5)}" fill="none" stroke="#8a6a58" stroke-width="1.400" stroke-dasharray="4 4"/>` + word('T', 0, 4, 0, x.t, 13, { w: w - 10, c: '#6b5446' }) :
  key(x.t, CARD[x.kind]?.[0] || C.cream, w, 34) + (x.kind ? `<g transform="translate(${P(-w / 2 + 3, -14, 9).join(' ')})"><circle r="6" fill="#fffaf6" stroke="${OL}" stroke-width="1.100"/><path d="${BADGE[x.kind]}" stroke="${OL}" stroke-width="${x.kind === '=' ? 5 : 1.8}" stroke-linecap="round"/></g>` : '');
const laneBoard = (lanes, rows) => {
  const most = Math.max(4, ...rows.map(r => r.length)), long = Math.max(2, ...rows.flat().map(x => x.t.length));
  const step = Math.max(long * 8 + 16, Math.min(52, 380 / most)), L = most * step + 14, D = 54, G = 24, n = lanes.length, H = Math.max(78, Math.max(...lanes.map(l => l.length)) * 8.4 + 22);
  const X = i => 12 + step * (i + .5), Y = i => i * (D + G);
  return { vb: fit(H, L, Math.max(n, 2) * (D + G) - G, 58), put: (paint, R) => {
    const spans = R.map((r, i) => { const a = r.findIndex(x => x.on), b = r.findLastIndex(x => x.on); return a < 0 ? '' : `<path d="${poly([P(X(a) - step / 2, Y(i) + 3, 0), P(X(b) + step / 2, Y(i) + 3, 0), P(X(b) + step / 2, Y(i) + D - 3, 0), P(X(a) - step / 2, Y(i) + D - 3, 0)], 6)}" fill="${C.peach}" fill-opacity=".55" stroke="${C.coral}" stroke-width="1.800"/>`; }).join('');
    paint(lanesOf(lanes, { H, L, D, G }) + spans, R.flatMap((r, i) => r.map((x, k) => [`${i}-${x.k}`, ...P(X(k), Y(i) + D / 2, 0), laneCard(x, step - 8)]))); } };
};
VIZ.strips = (el, c) => {
  const modes = c.modes || [{ frames: c.frames }], all = modes.flatMap(m => m.frames), many = all.length > modes.length, hasKv = all.some(f => f[2]), B = laneBoard(c.lanes, all.flatMap(f => f[1].map(cards)));
  const box_ = lay(el, c, (c.modes ? bar(pick('m', modes.map(m => m.name))) : '') + NOTE + (hasKv ? '<div class="facts"></div>' : '') + (many ? STEPS : '')), paint = live(box_, B.vb);
  const draw = ([say, list, facts]) => {
    const R = list.map(cards); B.put(paint, R);
    $(el, '.note').innerHTML = inline(say); if (hasKv) $(el, '.facts').innerHTML = kv(facts || []);
    tell(el, R.map((r, i) => `${c.lanes[i]}: ${r.map(x => x.t + (x.kind ? ` (${CARD[x.kind][1]})` : '')).join(', ') || 'trống'}${r.some(x => x.on) ? `, đang đọc ${r.filter(x => x.on).map(x => x.t).join(', ')}` : ''}`).join('. ') + '.');
  };
  const start = i => { if (c.modes) press(el, 'm', i); many ? walk(el, modes[i].frames, draw) : draw(modes[i].frames[0]); };
  el.querySelectorAll('[data-m]').forEach(b => b.onclick = () => start(+b.dataset.m)); start(0);
};
const strips = (title, lanes, frames) => ['strips', { title, lanes: lanes.split(' ').map(l => l.replaceAll('_', ' ')), ...(Array.isArray(frames) ? { frames } : { modes: Object.entries(frames).map(([name, f]) => ({ name, frames: f })) }) }];

/* Tự bấm gọi để xem việc giới hạn số lần gọi chạy ra sao. modes: [{ name, cap: số lượt, per: số lượt được thêm mỗi giây, hoặc every: cứ mấy giây thì đầy lại, at: giây mở đầu, note }] */
VIZ.bucket = (el, c) => {
  const most = 8, B = laneBoard(['Còn lượt', 'Vừa gọi'], [Array(Math.max(...c.modes.map(m => m.cap))).fill({ t: '1' }), Array(most).fill({ t: '429' })]);
  const box_ = lay(el, c, bar(pick('m', c.modes.map(m => m.name))) + NOTE + '<div class="facts"></div>' + bar('<button type="button" class="go" data-c="1">Gọi 1 lần</button><button type="button" class="go" data-c="5">Gọi dồn 5 lần</button><button type="button" data-w>Đợi 1 giây</button>')), paint = live(box_, B.vb);
  let m, left, now, log, id;
  const draw = say => {
    const R = [Array.from({ length: Math.floor(left + 1e-9) }, (_, i) => ({ t: '1', kind: '=', k: `t${i}` })), log.slice(-most)], ok = log.filter(x => x.ok), near = ok.filter(x => x.at > now - 2).length;
    B.put(paint, R); $(el, '.note').innerHTML = inline(say);
    $(el, '.facts').innerHTML = kv([['Giây thứ', now], ['Được nhận', ok.length], ['Nhận trong 2 giây', near, near > m.cap], ['Bị từ chối', log.length - ok.length]]);
    tell(el, `Còn được gọi ${Math.floor(left + 1e-9)} lần. Tám lần gần nhất: ${log.slice(-most).map(x => x.t).join(', ') || 'chưa gọi lần nào'}.`);
  };
  const start = i => { m = c.modes[i]; press(el, 'm', i); left = m.cap; now = m.at || 0; log = []; id = 0; draw(m.note); };
  el.querySelectorAll('[data-c]').forEach(b => b.onclick = () => { const n = +b.dataset.c; let ok = 0;
    for (let i = 0; i < n; i++) { const yes = left >= 1 - 1e-9; if (yes) { left--; ok++; } log.push({ t: yes ? '200' : '429', kind: yes ? '+' : '!', ok: yes, at: now, k: `c${id++}` }); }
    draw(ok === n ? `Server nhận ${n === 1 ? 'lần này' : `cả ${n} lần`}.` : ok ? `Chỉ ${ok} lần đầu được nhận, còn lại nhận mã «429».` : 'Hết lượt rồi, server trả «429» mà không làm gì thêm.'); });
  $(el, '[data-w]').onclick = () => { now++; const old = left; left = m.per ? Math.min(m.cap, left + m.per) : now % m.every ? left : m.cap; draw(left > old + .5 ? (m.per ? 'Một giây trôi qua, có thêm lượt gọi mới.' : 'Sang kỳ mới, số lượt đầy lại trong một nhịp.') : left > old ? 'Một giây trôi qua, lượt mới đang đầy dần.' : m.per ? 'Đã đầy, đợi thêm cũng không được cộng nữa.' : 'Chưa hết kỳ nên chưa có lượt mới.'); };
  el.querySelectorAll('[data-m]').forEach(b => b.onclick = () => start(+b.dataset.m)); start(0);
};

/* Biểu đồ cột, kéo thanh trượt để xem từng cột. x: tên trục ngang, show: cách ghi số, cap: [giá trị, chữ] là vạch ngang,
   modes: [{ name, list: [[nhãn, giá trị]], note: lời hoặc (nhãn, giá trị, vị trí) => lời }], at: cột mở đầu, top: giá trị cao nhất của trục.
   Mỗi mode ghi riêng x, at, show, cap và top cũng được */
VIZ.cols = (el, c) => {
  const modes = c.modes || [c], W = 540, H = 214, all = c.top || Math.max(...modes.flatMap(m => m.list.map(x => x[1])), c.cap?.[0] || 0) * 1.04; let m = 0, k = modes[0].at ?? c.at ?? 0;
  const v = lay(el, c, (c.modes ? bar(pick('m', modes.map(x => x.name))) : '') + slider(c.x, modes[0].list.length - 1, k, 0) + NOTE);
  const draw = () => {
    const { list, note, x: ax = c.x, show: f = c.show || vn, cap = c.cap, top = all } = modes[m], Y = v => H / 2 - H * v / top, w = W / list.length, gap = Math.min(9, w * .16), X = i => -W / 2 + i * w, [name, val] = list[k], skip = Math.ceil(list.length / 13), far = W / 2 - 44;
    if (c.modes) press(el, 'm', m); $(el, '.lab').firstChild.data = `${ax}: `; $(el, '.row b').textContent = name; $(el, 'input').setAttribute('aria-label', ax); $(el, 'input').setAttribute('aria-valuetext', `${name}, ${f(val)}`);
    v.innerHTML = scene([.25, .5, .75, 1].map(q => `<path d="M${-W / 2} ${Y(top * q)}H${W / 2}" stroke="var(--line)" stroke-width="1"/>`).join('') +
      list.map(([n, y], i) => { const t = Math.min(Y(y), H / 2 - 1.5), r = Math.min(4, (H / 2 - t) / 2, w / 4), a = r1(X(i) + gap), b = r1(X(i + 1) - gap), on_ = i === k;
        return `<path d="M${a} ${H / 2}V${r1(t + r)}q0 ${-r} ${r} ${-r}H${r1(b - r)}q${r} 0 ${r} ${r}V${H / 2}Z" fill="${cap ? y > cap[0] ? C.coral : C.sage : on_ ? C.coral : C.stone}" stroke="${OL}" stroke-width="${on_ ? 2.400 : 1}"/>` + (i % skip && !on_ ? '' : txt(n, 12, { x: X(i) + w / 2, y: H / 2 + 19, c: on_ ? 'var(--ink)' : 'var(--soft)', b: on_ ? 800 : 500, w: w * skip })); }).join('') +
      `<path d="M${-W / 2} ${H / 2}H${W / 2}" stroke="var(--soft)" stroke-width="2"/>` +
      (cap ? `<path d="M${-W / 2} ${Y(cap[0])}H${W / 2}" stroke="${C.red}" stroke-width="1.800" stroke-dasharray="6 5"/><g transform="translate(${-W / 2 + pillW(cap[1], {}) * K() / 2} ${Y(cap[0]) - 17})">${pill(cap[1], { c: 'bad' })}</g>` : '') +
      `<g transform="translate(${Math.max(-far, Math.min(far, X(k) + w / 2))} ${Math.min(Y(val), H / 2) - 17})">${pill(f(val), { c: 'act' })}</g>` + txt(ax, 13, { y: H / 2 + 41, c: 'var(--soft)', b: 500 }), `-306 ${-H / 2 - 42} 612 ${H + 100}`);
    $(el, '.note').innerHTML = inline(typeof note === 'function' ? note(name, val, k) : note);
    tell(el, `Biểu đồ cột theo ${ax.toLowerCase()}${modes[m].name ? `, ${modes[m].name}` : ''}: ${list.map(([n, y]) => `${n} là ${f(y)}`).join('; ')}.${cap ? ` Vạch ngang ở mức ${f(cap[0])}: ${cap[1]}.` : ''}`);
  };
  $(el, 'input').oninput = e => { k = +e.target.value; draw(); };
  el.querySelectorAll('[data-m]').forEach(b => b.onclick = () => { m = +b.dataset.m; const s = $(el, 'input'), n = modes[m].list.length; s.max = n - 1; s.value = k = Math.min(modes[m].at ?? k, n - 1); draw(); }); draw();
};

/* Một trăm khách, công tắc mở cho một phần trong số đó. modes: [{ name, keep: 1 nếu mỗi khách luôn ra đúng một số, note: (phần trăm, đang thấy, vừa bị mất) => lời }] */
VIZ.flag = (el, c) => {
  const N = 10, U = 29, levels = [0, 1, 5, 10, 30, 50, 100], rnd = dice(5), seat = Array.from({ length: N * N }, (_, i) => i); for (let i = seat.length - 1; i > 0; i--) { const j = Math.floor(rnd() * (i + 1)); [seat[i], seat[j]] = [seat[j], seat[i]]; }
  let m, k, on, lost; const v = lay(el, c, bar(pick('m', c.modes.map(x => x.name))) + slider('Mở cho', levels.length - 1, 3, 0) + NOTE + '<div class="facts"></div>' + bar('<button type="button" class="go" data-w>Mọi người mở lại app</button>'));
  const draw_ = () => new Set(seat.map((s, i) => [c.modes[m].keep ? s : rnd() * 100, i]).filter(([s]) => s < levels[k]).map(([, i]) => i));
  const next = () => { const old = on; on = draw_(); lost = new Set([...old].filter(i => !on.has(i))); draw(); };
  const draw = () => {
    const p = `${levels[k]}%`, peg = i => { const x = (i % N - (N - 1) / 2) * U, y = (Math.floor(i / N) - (N - 1) / 2) * U; return on.has(i) ? cyl(x, y, 0, 8.5, 15, C.sage) : lost.has(i) ? cyl(x, y, 0, 8.5, 8, C.red) : cyl(x, y, 0, 8, 4, C.stone); };
    press(el, 'm', m); $(el, '.row b').textContent = p; $(el, 'input').setAttribute('aria-valuetext', p);
    v.innerHTML = scene(box(-N * U / 2 - 6, -N * U / 2 - 6, -14, N * U + 12, N * U + 12, 14, C.pad, { r: 8, t: lite(C.pad, .4), l: deep(C.pad, .08), sw: 1.6 }) + seat.map((_, i) => i).sort((a, b) => a % N + Math.floor(a / N) - b % N - Math.floor(b / N)).map(peg).join(''), '-276 -168 552 348');
    $(el, '.note').innerHTML = inline(c.modes[m].note(levels[k], on.size, lost.size)); $(el, '.facts').innerHTML = kv([['Đang thấy màn hình mới', `${on.size} khách`], ['Vừa thấy đó lại mất', `${lost.size} khách`, lost.size > 0]]);
    tell(el, `Một trăm khách, công tắc mở cho ${p}. ${on.size} khách đang thấy màn hình mới, ${lost.size} khách vừa thấy ở lần trước mà giờ bị mất.`);
  };
  const start = i => { m = i; k = +$(el, 'input').value; lost = new Set(); on = draw_(); draw(); };
  $(el, 'input').oninput = e => { k = +e.target.value; next(); }; $(el, '[data-w]').onclick = next;
  el.querySelectorAll('[data-m]').forEach(b => b.onclick = () => start(+b.dataset.m)); start(0);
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
    v.innerHTML = scene(`<ellipse rx="${RX}" ry="${RY}" fill="none" stroke="${OL}" stroke-width="16"/>${arcs}` + keys.map((t, i) => { const [x, y] = pt(t, 1), mv = now[i] !== old[i]; return `<circle cx="${x}" cy="${y}" r="${mv ? 9.6 : 6.8}" fill="${lite(tone[now[i]], .3)}" stroke="${mv ? C.red : OL}" stroke-width="${mv ? 3.2 : 1.2}"/>${txt(now[i] + 1, mv ? 11 : 9, { x, y: y + (mv ? 3.8 : 3.1) })}`; }).join('') +
      each.map((s, k) => { const row = Math.ceil(n / 2), up = k < row, cnt = up ? row : n - row, i = up ? k : k - row; return `<g transform="translate(${(i - (cnt - 1) / 2) * 92} ${up ? -4 : 62})">${zoom(.56, DEV.server(tone[k]))}<circle cx="-21" cy="-30" r="8.500" fill="${lite(tone[k], .3)}" stroke="${OL}" stroke-width="1.200"/>${txt(k + 1, 11, { x: -21, y: -26.2 })}${txt(`${s} đơn`, 12, { y: 21, c: 'var(--soft)', b: 600 })}</g>`; }).join(''), '-268 -160 536 320');
    const say = n === was ? 'Bạn đổi số máy để xem có bao nhiêu đơn phải dời sang máy khác. Số trong mỗi chấm là số của máy giữ đơn ấy. Đơn nào phải dời thì được vẽ to hơn, có viền đỏ.' : m ? `Chỉ ${moved} đơn phải dời. Máy ${n > was ? 'mới nhận một ít từ mỗi máy cũ' : 'bị bỏ chia phần của mình cho các máy còn lại'}, còn lại ở yên.` : `Phép chia đổi từ ${was} sang ${n}, nên gần như đơn nào cũng ra một máy khác. Trong lúc dời, tìm đơn nào cũng dễ trượt.`;
    $(el, '.note').innerHTML = inline(say); $(el, '.facts').innerHTML = kv([['Phải dời', `${moved} trên ${N} đơn, ${Math.round(moved / N * 100)}%`, moved > N / 2], ['Đủ để chia đều', `${Math.round(Math.abs(n - was) / Math.max(n, was) * 100)}%`]]);
    tell(el, `${N} đơn chia cho ${n} máy theo cách ${m ? 'vòng tròn' : 'chia lấy dư'}: ${each.map((s, k) => `máy ${k + 1} giữ ${s} đơn`).join(', ')}. ${n === was ? '' : `So với lúc có ${was} máy thì ${moved} đơn phải dời.`}`);
  };
  $(el, 'input').oninput = e => { was = n; n = 3 + +e.target.value; draw(); };
  el.querySelectorAll('[data-m]').forEach(b => b.onclick = () => { m = +b.dataset.m; draw(); }); draw();
};


/* Con đường có hai khúc cua, 4 giây mới có một điểm đo. Hai cách dùng:
   - c.modes có how (jump, slide, guess) và gap [từ, tới giây] mất sóng: kéo thời gian hoặc bấm Chạy để xem chấm lệch bao nhiêu so với chỗ shipper đang đứng thật
   - c.raw = [[lệch x, lệch y, bán kính sai số]…]: vẽ mọi điểm đo, mỗi mode có keep(điểm, điểm trước) để lọc và snap để kéo về đường */
VIZ.drive = (el, c) => {
  const W = 24, D = 16, u = 16.5, M = 12, V = 8, S = 4, road = [[2, 12.5], [12, 12.5], [12, 3.5], [22, 3.5]], legs = road.slice(1).map((b, i) => [road[i], b, Math.hypot(b[0] - road[i][0], b[1] - road[i][1])]), full = legs.reduce((a, l) => a + l[2], 0) * M, T = Math.floor(full / V), N = Math.floor(T / S), gone = N * S * V;
  const spotAt = m => { let left = Math.min(full, Math.max(0, m)) / M; for (const [a, b, L] of legs) { if (left <= L + 1e-9) return [a[0] + (b[0] - a[0]) * left / L, a[1] + (b[1] - a[1]) * left / L]; left -= L; } return road.at(-1); };
  const nearest = p => legs.map(([a, b, L]) => { const k = Math.max(0, Math.min(1, ((p[0] - a[0]) * (b[0] - a[0]) + (p[1] - a[1]) * (b[1] - a[1])) / L ** 2)), q = [a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k]; return [Math.hypot(p[0] - q[0], p[1] - q[1]), q]; }).sort((a, b) => a[0] - b[0])[0][1];
  const at_ = ([x, y]) => P((x - W / 2) * u, (y - D / 2) * u), far = (p, q) => Math.hypot(p[0] - q[0], p[1] - q[1]) * M, line = ps => 'M' + ps.map(p => at_(p).join(' ')).join('L'), put = (p, s) => { const [X, Y] = at_(p); return `<g transform="translate(${X} ${Y})">${s}</g>`; };
  const house = (x, y, w, d, h, col) => box((x - W / 2) * u, (y - D / 2) * u, 0, w * u, d * u, h, col, { r: 4, sw: 1.2 });
  const town = box(-W / 2 * u - 7, -D / 2 * u - 7, -14, W * u + 14, D * u + 14, 14, C.pad, { r: 8, t: lite(C.pad, .4), l: deep(C.pad, .08), sw: 1.6 }) + `<path d="${line(road)}" fill="none" stroke="${deep(C.pad, .2)}" stroke-width="24" stroke-linejoin="round" stroke-linecap="round"/><path d="${line(road)}" fill="none" stroke="#fffaf5" stroke-width="20" stroke-linejoin="round" stroke-linecap="round"/>` +
    [[2, 1, 3.4, 3, 12], [6.2, 1, 4, 3, 9], [2, 5.4, 3.4, 5, 9], [6.2, 5.4, 4, 5, 13], [13.8, .4, 3.4, 1.4, 8], [18, .4, 4, 1.4, 8], [13.8, 5.4, 3.6, 4.2, 12], [18.2, 5.4, 4, 4.2, 9], [2, 14.2, 8, 1.5, 8], [13.8, 11, 3.6, 4.2, 9], [18.2, 11, 4, 4.2, 12]].map(([x, y, w, d, h], i) => house(x, y, w, d, h, [C.stone, lite(C.sage, .45), lite(C.peach, .5)][i % 3])).join('');
  const dotOf = (r, col, o = '') => `<ellipse rx="${r}" ry="${r1(r * .62)}" fill="${col}" stroke="${OL}" stroke-width="1.2" ${o}/>`, who = (s, o = 1) => `<g opacity="${o}">${zoom(.72, s)}</g>`;
  let m = 0, t = c.from || 0, stop = null; const v = lay(el, c, bar(pick('m', c.modes.map(x => x.name))) + (c.raw ? '' : slider('Giây thứ', T, t, 0)) + NOTE + (c.raw ? '<div class="facts"></div>' : bar('<button type="button" class="go"></button>')));
  const raw = () => {
    const o = c.modes[m], pts = c.raw.map(([dx, dy, r], i) => { const [x, y] = spotAt(i * S * V); return { p: [x + dx, y + dy], r }; }); let last = null;
    const kept = pts.map(f => { const kmh = last ? far(f.p, last.p) / (S * (pts.indexOf(f) - pts.indexOf(last))) * 3.6 : 0, ok = !o.keep || o.keep(f.r, kmh); if (ok) last = f; return ok; }), drawn = pts.filter((_, i) => kept[i]).map(f => o.snap ? nearest(f.p) : f.p), long = drawn.reduce((a, p, i) => i ? a + far(p, drawn[i - 1]) : 0, 0);
    v.innerHTML = scene(town + pts.map((f, i) => put(f.p, `<ellipse rx="${r1(f.r / M * u * 1.2247)}" ry="${r1(f.r / M * u * .7071)}" fill="${kept[i] ? C.lav : C.red}" fill-opacity=".16" stroke="${kept[i] ? C.lav : C.red}" stroke-width="1" stroke-opacity=".7"/>`)).join('') + `<path d="${line(drawn)}" fill="none" stroke="${C.coral}" stroke-width="4" stroke-linejoin="round"/>` +
      pts.map((f, i) => kept[i] ? '' : put(f.p, mark(false, 0))).join('') + drawn.map(p => put(p, dotOf(6, C.sage))).join(''), VB);
    $(el, '.note').innerHTML = inline(o.note); $(el, '.facts').innerHTML = kv([['Điểm được vẽ', `${drawn.length} trên ${pts.length}`, drawn.length < pts.length], ['Đường vẽ ra dài', `${Math.round(long)} m`, long > gone * 1.15], ['Đường đi thật', `${gone} m`]]);
    tell(el, `Bản đồ một khu phố với ${pts.length} điểm đo của shipper, ${pts.length - drawn.length} điểm bị bỏ. Đường nối các điểm còn lại dài ${Math.round(long)} m, trong khi đường đi thật dài ${gone} m.`);
  };
  const run = () => {
    const o = c.modes[m], heard = Array.from({ length: N + 1 }, (_, i) => i * S).filter(x => x <= t && !(o.gap && x > o.gap[0] && x < o.gap[1])), b = heard.at(-1), a = heard.at(-2) ?? b, A = spotAt(a * V), B = spotAt(b * V), k = b - a > 0 && b - a <= 10 ? Math.min(1, (t - b) / S) : 1, age = t - b, real = spotAt(t * V);
    const shown = o.how === 'jump' ? B : o.how === 'guess' ? (b > a ? [B[0] + (B[0] - A[0]) / (b - a) * age, B[1] + (B[1] - A[1]) / (b - a) * age] : B) : [A[0] + (B[0] - A[0]) * k, A[1] + (B[1] - A[1]) * k], off = far(shown, real), old = o.gap && age > 10;
    v.innerHTML = scene(town + `<path d="${line(road)}" fill="none" stroke="${C.lav}" stroke-width="3" stroke-dasharray="2 7" stroke-linecap="round"/>` + put(road.at(-1), flag(C.sage)) + heard.map(x => put(spotAt(x * V), dotOf(4.5, C.cream))).join('') + (off > 3 ? `<path d="${line([shown, real])}" stroke="${C.red}" stroke-width="2" stroke-dasharray="4 4"/>` : '') +
      [[real, who(pawn(C.lav), .42)], [shown, old ? who(pawn(C.steel, '', { cap: 1 }), .75) + `<g transform="translate(0 -46)">${pill(`${age} giây trước`, { c: C.cream })}</g>` : who(pawn(C.sage, '', { cap: 1 }))]].sort((p, q) => at_(p[0])[1] - at_(q[0])[1]).map(([p, s]) => put(p, s)).join(''), VB);
    $(el, '.row b').textContent = t; $(el, 'input').value = t; $(el, 'input').setAttribute('aria-valuetext', `giây thứ ${t}`); $(el, '.go').textContent = stop ? 'Dừng' : t >= T ? 'Chạy lại' : 'Chạy';
    $(el, '.note').innerHTML = inline(o.note(t, Math.round(off), age, Math.round(far(shown, nearest(shown)))));
    tell(el, `Bản đồ một khu phố, đường có hai khúc cua. Giây thứ ${t}, chấm shipper trên bản đồ lệch ${Math.round(off)} m so với chỗ shipper đang đứng thật. Điểm đo mới nhất ${age ? `cách đây ${age} giây` : 'vừa tới'}.`);
  };
  const draw = c.raw ? raw : run, halt = () => { stop?.(); stop = null; };
  el.querySelectorAll('[data-m]').forEach(b => b.onclick = () => { m = +b.dataset.m; press(el, 'm', m); draw(); }); press(el, 'm', 0);
  if (!c.raw) {
    $(el, 'input').oninput = e => { halt(); t = +e.target.value; draw(); };
    $(el, '.go').onclick = () => { if (stop) { halt(); return draw(); } if (t >= T) t = 0; stop = every(300, () => { t++; if (t >= T) halt(); draw(); }); draw(); };
  }
  draw();
};

/* Rút thẻ để tự hỏi mình. cards: () => [[mặt trước, mặt sau, mã bước, chữ của liên kết], …], piles: ba tên chồng thẻ, go: chữ trên nút ở ba lúc (rút, lật, nhớ rồi), later: chữ của nút thứ hai.
   Thẻ đã nhớ được lưu trong trình duyệt theo chữ ở mặt trước, nên thêm bớt thẻ không làm lệch */
VIZ.deck = (el, c) => {
  const id = `the-${c.id}`, all = c.cards(), done = new Set((read(id) || []).filter(x => all.some(k => k[0] === x))); let now = null, back = false;
  const paint = live(lay(el, c, NOTE + bar('<button type="button" class="go"></button><button type="button" class="back"></button>')), VB);
  const H = n => n ? Math.max(4, n / all.length * 58) : 0, pile = (n, col) => n ? box(-21, -27, 0, 42, 54, H(n), col) : slot(0, 0, 44, 56);
  const draw = () => {
    const left = all.length - done.size - (now && !done.has(now[0]) ? 1 : 0), put = (x, name, n, col) => pad(x, 30, 116, 96, name, pile(n, col) + `<g transform="translate(0 ${-H(n) - 34})">${pill(n)}</g>`);
    paint(pads(put(-200, c.piles[0], left, C.cream), pad(0, 30, 116, 96, c.piles[1], now ? '' : slot(0, 0, 54, 70)), put(200, c.piles[2], done.size, C.sage)),
      now ? [[now[0], 0, 30, box(-29, -36, 0, 58, 72, 7, back ? C.peach : '#fff8f2') + word('T', 0, 9, 7, back ? '✓' : '?', 32)]] : []);
    $(el, '.note').innerHTML = !now ? (left ? c.start : c.end) : `<strong>${esc(now[0])}</strong><br>${back ? `${inline(now[1])} <a href="#${now[2]}">${esc(now[3])}</a>` : c.ask}`;
    $(el, '.go').textContent = c.go[now ? back ? 2 : 1 : 0]; $(el, '.go').disabled = !now && !left;
    $(el, '.back').textContent = now ? c.later : 'Xếp lại từ đầu'; $(el, '.back').disabled = now ? !back : !done.size;
    tell(el, `Ba chồng thẻ: ${c.piles[0].toLowerCase()} ${left}, ${c.piles[2].toLowerCase()} ${done.size}. ${now ? `Thẻ đang cầm là ${now[0]}, ${back ? 'đã lật sang mặt sau' : 'chưa lật'}.` : 'Chưa cầm thẻ nào.'}`);
  };
  const next = () => { const rest = all.filter(k => !done.has(k[0]) && k !== now); now = rest[Math.floor(Math.random() * rest.length)] || (now && !done.has(now[0]) ? now : null); back = false; };
  $(el, '.go').onclick = () => { if (now && back) { done.add(now[0]); keep(id, [...done]); next(); } else if (now) back = true; else next(); draw(); };
  $(el, '.back').onclick = () => { if (now) next(); else { done.clear(); keep(id, []); } draw(); }; draw();
};
