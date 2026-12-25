// Mô phỏng riêng của khoá này. Mô phỏng dùng chung (trace, timeline, sorter, decide, quiz) nằm ở lib/viz.js.
LOOK.lane = n => /bếp/.test(n) ? chef() : /Nồi|Broth|Noodles/.test(n) ? pot({ dry: 1 }) : /Beef|Kết quả/.test(n) ? bowl() : /Nhân|pool/.test(n) ? zoom(.56, chip('')) : /Main|Màn/.test(n) ? phone('', .62) : /Nguồn|onCancel/.test(n) ? bell() : card('', /con|mới|request|Kết nối|sleep|Dòng/.test(n) ? C.amber : C.coral);
LOOK.goal = bowl;

/* 1. Phiếu và đầu bếp. frames: [{q: [phiếu chờ], a, b: việc của hai thread, pot, main, n: [câu dùng tên Swift, câu dùng tên ở quán]}] */
VIZ.kitchen = (el, c) => {
  let real = 0;
  const Q = [0, -106], A = [-150, 10], B = [150, 10], M = [0, 126], name = s => real ? s.replace(/Main thread/g, 'Quầy').replace(/Thread/g, 'Đầu bếp').replace(/Task/g, 'Phiếu') : s;
  const paint = live(lay(el, c, bar(pick('r', ['Tên trong Swift', 'Tên ở quán'])) + NOTE + STEPS), '-290 -212 580 430');
  const cook = (p, who, job, R) => pad(...p, 146, 128, name(who), at(-26, -26, 0, stove({ off: !job })) + at(34, -6, 0, job ? chef('', C.coral) : ghost(chef())), { hot: !!job, R });
  const go = walk(el, c.frames, f => {
    press(el, 'r', real); $(el, '.note').innerHTML = inline(f.n[real]);
    const where = n => f.a === `Task ${n}` ? spot(A, 4, 46) : f.b === `Task ${n}` ? spot(B, 4, 46) : f.q.includes(n) ? spot(Q, -44 + (n - 1) * 44, 0) : n === 1 && f.pot ? spot(A, -62, 20) : null;
    paint(pads(pad(...Q, 160, 96, real ? 'Phiếu mới' : 'Hàng đợi', ''), cook(A, 'Thread 1', f.a), cook(B, 'Thread 2', f.b, 1), pad(...M, 150, 112, name('Main thread'), at(-26, -18, 0, phone('', .78)) + at(28, -2, 0, clerk()) + (f.main ? at(-10, 38, 0, bowl()) : ''), { hot: !!f.main })) + (f.pot ? tag(A[0] - 72, A[1] - 74, real ? 'chờ nước sôi' : 'tạm dừng', { c: 'idle' }) : '') + (f.main ? tag(118, 106, real ? 'đưa cho khách' : 'cập nhật giao diện', { c: 'fin' }) : ''),
      [1, 2, 3].map(n => [n, where(n)]).filter(x => x[1]).map(([n, p]) => item(n, p, n === 1 && f.pot ? ghost(card(n, C.cream), .8) : card(n, [C.amber, C.sage, C.lav][n - 1]))));
  });
  el.querySelectorAll('[data-r]').forEach(b => b.onclick = () => { real = +b.dataset.r; go(); });
};

/* 2. Cooperative thread pool: 3 thread phục vụ nhiều task */
VIZ.pool = (el, c) => {
  let hold = 0, q, park, th, done, tick, id;
  const Q = [-136, -84], W = [136, -84], T = [[-190, 70], [0, 112], [190, 70]];
  const paint = live(lay(el, c, bar(pick('b', ['Chờ bằng await', 'Chờ bằng cách chặn thread'])) + `<div class="two"><div class="lab"></div><div class="lab"></div></div>` + bar('<button type="button" class="go">Chạy lại 8 task</button><button type="button" class="more">Thêm 4 task</button>')), '-302 -196 604 390');
  const grid = (p, i) => spot(p, -54 + i % 4 * 36, i < 4 ? -22 : 22), col = x => [C.coral, C.amber, C.sage, C.lav][x.id % 4];
  const add = n => { for (let k = 0; k < n; k++) q.push({ id: ++id, phase: 0, left: 2 }); draw(); };
  const reset = () => { q = []; park = []; th = [null, null, null]; done = 0; tick = 0; id = 0; add(8); };
  function draw() {
    press(el, 'b', hold);
    const more = (a, p) => a.length > 8 ? tag(p[0] + 104, p[1] + 34, `+${a.length - 8}`, { c: 'amber' }) : '';
    paint(pads(pad(...Q, 158, 104, 'Hàng đợi', ''), pad(...W, 158, 104, 'Đang tạm dừng', ''),
      ...T.map((p, i) => { const x = th[i]; return pad(...p, 118, 104, `Thread ${i + 1}`, at(-20, -20, 0, zoom(.84, stove({ off: !x || x.wait }))) + at(30, -6, 0, zoom(.9, x ? chef('', x.wait ? C.red : C.coral) : ghost(chef()))), { hot: !!x && !x.wait, R: i === 2 }); })) +
      T.map((p, i) => tag(p[0], p[1] - 76, !th[i] ? 'rảnh' : th[i].wait ? 'đứng chờ' : 'chạy', { c: !th[i] ? 'idle' : th[i].wait ? 'bad' : 'act' })).join('') + more(q, Q) + more(park, W),
      [...q.slice(0, 8).map((x, i) => [x, grid(Q, i)]), ...park.slice(0, 8).map((x, i) => [x, grid(W, i)]), ...th.map((x, i) => x && [x, spot(T[i], -4, 38)]).filter(Boolean)].map(([x, p]) => item(x.id, p, card(`T${x.id}`, col(x)))));
    el.querySelectorAll('.lab').forEach((b, i) => b.innerHTML = i ? `Thread đang làm việc: <b>${th.filter(x => x && !x.wait).length} trên 3</b>` : `Xong <b>${done} trên ${id}</b> sau <b>${tick} nhịp</b>`);
  }
  function step() {
    if (done === id) return;
    tick++; park.forEach(x => x.left--);
    th.forEach((x, i) => {
      if (!x || --x.left > 0) return;
      if (x.wait) { x.wait = false; x.phase = 1; x.left = 1; return; }
      if (x.phase) { done++; th[i] = null; return; }
      if (hold) { x.wait = true; x.left = 5; } else { x.left = 5; park.push(x); th[i] = null; }
    });
    park = park.filter(x => x.left > 0 || (x.phase = 1, x.left = 1, q.push(x), false));
    th.forEach((x, i) => { if (!x && q.length) th[i] = q.shift(); });
    draw();
  }
  el.querySelectorAll('[data-b]').forEach(b => b.onclick = () => { hold = +b.dataset.b; reset(); });
  $(el, '.go').onclick = reset; $(el, '.more').onclick = () => add(4);
  reset(); step(); every(750, step);
};

/* 3. Data race: tự tay xen kẽ hai thread */
VIZ.race = (el, c) => {
  const M = [0, -76], T = [[-156, 92], [156, 92]], OPS = ['đọc', 'cộng', 'ghi'];
  let v, s, stats = '', hot = -1;
  const paint = live(lay(el, c, NOTE + bar('<button type="button" data-k="0">Thread A đi tiếp</button><button type="button" data-k="1">Thread B đi tiếp</button><button type="button" class="back">Làm lại</button><button type="button" class="many">Thử 1000 lượt</button>')), '-302 -214 604 424');
  const reset = () => { v = 0; hot = -1; s = [{ i: 0, r: null }, { i: 0, r: null }]; };
  const act = k => { const x = s[k]; stats = ''; hot = k; if (x.i === 0) x.r = v; if (x.i === 1) x.r++; if (x.i === 2) v = x.r; x.i++; };
  const draw = () => {
    const over = s.every(x => x.i > 2), wrong = over && v < 2;
    paint(T.map((p, k) => arc([p[0] + (k ? -30 : 30), p[1] - 50], [k ? 26 : -26, -96], { cls: hot === k && s[k].i !== 2 ? 'hot' : '', up: 6 })).join('') + pads(
      pad(...M, 176, 156, 'Dữ liệu chung', at(-4, -6, 0, tower('value', v, wrong ? C.red : C.peach, wrong ? '#ff9c86' : undefined)), { hot: hot >= 0 && s[hot].i === 3 }),
      ...T.map((p, k) => pad(...p, 176, 128, `Thread ${'AB'[k]}`, at(-40, -34, 0, chef('AB'[k], k ? C.amber : C.coral)) + at(26, -36, 0, box(-26, -8, 0, 52, 16, 44, C.dark) + on('L', 0, 8, 0, txt('bản nháp', 9.5, { y: -33, c: '#f0b391', w: 46 }) + `<rect x="-17" y="-28" width="34" height="22" rx="3" fill="#221c19"/>` + txt(s[k].r ?? '-', 17, { y: -11, c: '#ffd9bd' }))) +
        OPS.map((o, j) => at(-54 + j * 54, 32, 0, key(o, j < s[k].i ? C.sage : j === s[k].i ? C.peach : '#fff8f2', 48, 34))).join(''), { hot: hot === k && s[k].i < 3 }))));
    $(el, '.note').innerHTML = stats || (over ? wrong ? '<span class="no">value = 1, mất một lần cộng!</span> Cả hai cùng đọc giá trị cũ rồi ghi đè lên nhau.' : '<span class="good">value = 2, đúng.</span> Lần này hai thread không chen vào giữa nhau. Thử thứ tự khác xem.' : 'Cả hai thread đều chạy «value += 1», gồm ba bước. Cho chúng đi xen kẽ theo ý bạn.'.replace(/«([^»]+)»/g, '<code>$1</code>'));
    el.querySelectorAll('[data-k]').forEach(b => { b.disabled = s[b.dataset.k].i > 2; b.classList.toggle('go', !b.disabled); });
  };
  el.querySelectorAll('[data-k]').forEach(b => b.onclick = () => { act(+b.dataset.k); draw(); });
  $(el, '.back').onclick = () => { stats = ''; reset(); draw(); };
  $(el, '.many').onclick = () => {
    let bad = 0;
    for (let n = 0; n < 1000; n++) { reset(); while (s.some(x => x.i < 3)) { const o = [0, 1].filter(k => s[k].i < 3); act(o[Math.random() * o.length | 0]); } if (v !== 2) bad++; }
    stats = `<span class="no">${bad} trên 1000 lượt cho kết quả sai.</span> Mô phỏng này xen kẽ đều tay; ngoài đời lỗi hiếm hơn nhiều, nên càng khó bắt.`; hot = -1; draw();
  };
  reset(); draw();
};

/* 4. Actor như ô cửa một người: các lời gọi xếp hàng */
VIZ.mailbox = (el, c) => {
  let q = [], cur = null, stock = 10, log = [], n = 0;
  const M = [66, -52], Q = [-138, 96], NAME = ['A', 'B', 'C'], COL = [C.coral, C.amber, C.lav];
  const paint = live(lay(el, c, NOTE + '<div class="console" style="--n:3"></div>' + bar(pick('i', NAME.map(x => `Task ${x} gọi`)) + '<button type="button" class="go">Cả ba cùng lúc</button>')), '-302 -206 604 416');
  const draw = () => {
    paint(pads(pad(...M, 216, 186, 'actor Pantry', yard(202, 172, at(-36, -34, 0, tower('stock', stock))), { lawn, hot: !!cur, R: 1 }), pad(...Q, 112, 230, 'Chờ lượt', '', {})) + (q.length > 5 ? tag(-240, 176, `+${q.length - 5}`, { c: 'amber' }) : ''),
      [...(cur ? [[cur, spot(M, 30, 44)]] : []), ...q.slice(0, 5).map((x, i) => [x, spot(Q, 0, -86 + i * 42)])].map(([x, p]) => item(x.id, p, pawn(COL[x.k], NAME[x.k]) + (x === cur ? say(-66, 'take()', { c: 'act' }) : ''))));
    $(el, '.note').textContent = `${cur ? `Task ${NAME[cur.k]} đang ở trong actor.` : 'Actor đang rảnh.'} ${q.length ? `${q.length} lời gọi tạm dừng ở await để chờ lượt.` : 'Không ai phải chờ.'}`;
    $(el, '.console').textContent = log.slice(-3).join('\n') || '(chưa có lời gọi nào)';
  };
  const call = k => { q.push({ k, id: ++n }); draw(); };
  el.querySelectorAll('[data-i]').forEach(b => b.onclick = () => call(+b.dataset.i));
  $(el, '.go').onclick = () => [0, 1, 2].forEach(call);
  every(1000, () => { if (!cur && !q.length) return; if (cur) { stock = stock ? stock - 1 : 10; log.push(`Task ${NAME[cur.k]}: stock còn ${stock}`); cur = null; } if (q.length) cur = q.shift(); draw(); });
  draw();
};

/* 5. Cây task và lan truyền huỷ */
VIZ.tree = (el, c) => {
  const N = [['Task cha', 6, -128, null], ['Nước dùng', -170, -16, 0], ['Topping', 136, -34, 0], ['Thịt bò', -12, 104, 2], ['Rau thơm', 200, 92, 2]];
  const PIC = [card('', C.coral), pot(), bowl(), box(-22, -17, 0, 44, 34, 6, '#d9b48a') + at(0, 0, 6, box(-11, -8, 0, 22, 16, 8, '#c8604a')), box(-20, -16, 0, 40, 32, 6, '#d9b48a') + [[-9, 0], [2, -5], [9, 4]].map(([x, y]) => at(x, y, 6, `<ellipse cy="-6" rx="6" ry="9" fill="${C.sage}" stroke="${OL}" stroke-width="1.200"/>`)).join('')];
  const LABEL = { run: ['đang chạy', 'act'], flag: ['có cờ huỷ', 'amber'], stop: ['đã dừng', 'idle'], fail: ['ném lỗi', 'bad'], done: ['vẫn chạy tới hết', 'fin'] };
  let st, check = true, tid;
  const paint = live(lay(el, c, NOTE + '<label class="sw"><input type="checkbox" class="ck" id="chk" checked>Task con có kiểm tra huỷ</label>' + bar('<button type="button" data-a="0">Huỷ task cha</button><button type="button" data-a="2">Chỉ huỷ Topping</button><button type="button" data-a="err">Thịt bò ném lỗi</button><button type="button" class="back">Làm lại</button>')), '-302 -212 604 400');
  const draw = m => {
    paint(N.map((n, i) => n[3] === null ? '' : rod([N[n[3]][1], N[n[3]][2]], [n[1], n[2]], { run: st[i] === 'run' ? 2 + i * .4 : 0, c: st[i] === 'fail' ? C.red : st[i] === 'flag' ? C.amber : C.peach })).join('') +
      pads(...N.map((n, i) => pad(n[1], n[2], i ? 112 : 126, i ? 96 : 108, n[0], at(-16, -4, 0, st[i] === 'stop' ? ghost(PIC[i], .4) : PIC[i]) + (st[i] === 'flag' || st[i] === 'stop' ? at(32, 2, 0, flag(st[i] === 'flag' ? C.amber : C.stone)) : '') + (st[i] === 'fail' ? at(32, 0, 0, `<g transform="translate(0 -14)">${mark(0, 0)}</g>`) : ''), { hot: st[i] === 'flag' || st[i] === 'fail' }))) +
      N.map((n, i) => tag(n[1] + (i === 2 ? 14 : 0), n[2] - 66, ...LABEL[st[i]].map((x, j) => j ? { c: x } : x))).join(''));
    if (m) $(el, '.note').innerHTML = inline(m);
  };
  const reset = () => { clearTimeout(tid); st = N.map(() => 'run'); draw('Chọn một hành động rồi nhìn cờ huỷ chạy dọc theo cây.'); };
  const under = i => N.map((_, k) => k).filter(k => { for (let p = k; p !== null; p = N[p][3]) if (p === i) return true; });
  const settle = (ids, msg) => { tid = setTimeout(() => { ids.forEach(i => st[i] = check ? 'stop' : 'done'); draw(msg + (check ? ' Các task kiểm tra cờ nên dừng sớm.' : ' Không ai kiểm tra cờ nên **mọi task vẫn chạy tới hết**: huỷ chỉ là lời đề nghị.')); }, 1300); };
  onLeave(() => clearTimeout(tid));
  el.querySelectorAll('[data-a]').forEach(b => b.onclick = () => {
    reset();
    if (b.dataset.a === 'err') {
      const end = check ? 'stop' : 'done';
      st[3] = 'fail'; st[4] = 'flag';
      draw('Thịt bò ném lỗi. Topping thoát scope nên huỷ đứa con còn lại là Rau thơm, rồi **chờ** nó kết thúc.');
      tid = setTimeout(() => {
        st[4] = end; st[2] = 'fail'; st[1] = 'flag';
        draw('Rau thơm đã kết thúc, giờ lỗi mới rời Topping lên Task cha. Task cha cũng thoát scope, nên huỷ và chờ Nước dùng.');
        tid = setTimeout(() => { st[1] = end; st[0] = 'fail'; draw('Mọi con đã kết thúc, Task cha mới ném lỗi ra ngoài. Không có task nào bị bỏ rơi.'); }, 2600);
      }, 2600);
    } else {
      const ids = under(+b.dataset.a); ids.forEach(i => st[i] = 'flag');
      draw(b.dataset.a === '0' ? 'Cờ huỷ lan từ cha xuống toàn bộ con cháu.' : 'Cờ huỷ chỉ đi xuống. Task cha và Nước dùng không bị ảnh hưởng.');
      settle(ids, b.dataset.a === '0' ? 'Cả cây đã nhận cờ.' : 'Chỉ nhánh Topping nhận cờ.');
    }
  });
  $(el, '#chk').onchange = e => { check = e.target.checked; reset(); };
  $(el, '.back').onclick = reset; reset();
};

/* 6. TaskGroup giới hạn số việc đồng thời */
VIZ.limit = (el, c) => {
  const D = [3, 2, 4, 1.5, 3, 2, 2.5, 2], sum = D.reduce((a, b) => a + b), small = K() > 1, O = { H: 74, L: small ? 300 : 392, D: 28, G: 8, h: 11, f: small ? 14 : 12.5, m: 4, flat: 1 };
  const view = lay(el, c, `<label class="lab" for="lim">Số ảnh tải cùng lúc: <b class="n"></b></label><input id="lim" type="range" min="1" max="8" value="3"><div class="bar"><span class="big t"></span></div><p class="note"></p>`);
  view.innerHTML = scene('<g></g>', fit(O.H, O.L, 8 * 36, 20, 24));
  const draw = () => {
    const n = +$(el, '#lim').value, free = Array(n).fill(0), rows = Array.from({ length: n }, () => []);
    D.forEach((d, i) => { const k = free.indexOf(Math.min(...free)); rows[k].push([free[k], d, i + 1]); free[k] += d; });
    const all = Math.max(...free), u = O.L / sum;
    view.firstChild.firstChild.innerHTML = lanesOf(Array.from({ length: 8 }, (_, i) => `Suất ${i + 1}`), { ...O, off: i => i >= n }) + rows.map((r, i) => r.map(s => block(i, s[0] * u + 1, (s[0] + s[1]) * u - 1, `#${s[2]}`, s[2] % 2 ? 'run' : 'other', O)).join('')).join('') +
      `<path d="M${P(all * u, -8).join(' ')}L${P(all * u, 8 * 36).join(' ')}" stroke="${C.red}" stroke-width="2.200" stroke-linecap="round"/><g transform="translate(${P(all * u, -24).join(' ')})">${pill(sec(all), { c: 'bad' })}</g>`;
    $(el, '.n').textContent = n; $(el, '.t').textContent = sec(all);
    $(el, '.note').textContent = n === 1 ? 'Chỉ một suất: chẳng khác gì vòng for tuần tự.' : n < 5 ? 'Ảnh nào xong thì ảnh kế tiếp vào thay chỗ, nên các suất luôn bận.' : 'Tăng thêm suất không còn giúp nhiều: thời gian bị chặn dưới bởi ảnh chậm nhất, mà tài nguyên vẫn tốn thêm.';
  };
  $(el, '#lim').oninput = draw; draw();
};

/* 7. Hàm này chạy ở đâu? */
VIZ.isolation = (el, c) => {
  const DECL = [['nonisolated func f()', 'sync'], ['nonisolated func f() async', 'plain'], ['nonisolated(nonsending) func f() async', 'caller'], ['@concurrent func f() async', 'pool'], ['@MainActor func f()', 'main'], ['actor Kitchen { func f() }', 'actor']];
  const CALL = [['MainActor', 'main'], ['Actor Cashier', 'desk'], ['Không thuộc actor nào', 'pool']];
  const S = { main: [0, -100], desk: [-158, 6], actor: [158, 6], pool: [0, 112] };
  const paint = live(lay(el, c, `<div class="two" style="--a:1.75fr"><div><label for="d">Khai báo</label><select id="d">${DECL.map((d, i) => `<option value="${i}">${esc(d[0])}</option>`)}</select></div><div><label for="w">Gọi từ</label><select id="w">${CALL.map((d, i) => `<option value="${i}">${d[0]}</option>`)}</select></div></div>
    <label class="sw"><input id="ac" type="checkbox" class="ck">Bật cờ NonisolatedNonsendingByDefault (nằm trong Approachable Concurrency)</label>` + NOTE), '-306 -222 612 450');
  $(el, '#d').value = 1;
  const draw = () => {
    let k = DECL[$(el, '#d').value][1]; const from = CALL[$(el, '#w').value][1], ac = $(el, '#ac').checked, plain = k === 'plain';
    if (plain) k = ac ? 'caller' : 'pool';
    const to = k === 'sync' || k === 'caller' ? from : k, a = spot(S[from], -10, 34), b = to === from ? spot(S[to], 52, 26) : spot(S[to], 40, 30);
    paint((to !== from ? arc([a[0], a[1] - 50], [b[0], b[1] - 12], { cls: 'hot', up: 40 }) : '') + pads(
      pad(...S.main, 156, 128, 'MainActor', at(-34, -24, 0, phone('', .85)), { hot: to === 'main' }),
      pad(...S.desk, 156, 128, 'actor Cashier', yard(144, 116, at(-30, -24, 0, zoom(.7, tower('bill', 3, C.amber)))), { lawn, hot: to === 'desk' }),
      pad(...S.actor, 156, 128, 'actor Kitchen', yard(144, 116, at(-30, -24, 0, stove())), { lawn, hot: to === 'actor', R: 1 }),
      pad(...S.pool, 172, 124, 'Thread pool', at(-52, -22, 0, zoom(.72, chip('1'))) + at(-2, -22, 0, zoom(.72, chip('2'))) + at(48, -22, 0, zoom(.72, chip('3'))), { hot: to === 'pool' })),
      [item('me', a, pawn(C.coral) + say(-64, 'nơi gọi')), item('f', b, key('f()', C.amber, 46, 32))]);
    $(el, '.note').innerHTML = inline({
      sync: 'Hàm đồng bộ không bao giờ tự đổi chỗ: nó chạy ngay tại nơi gọi.',
      caller: (plain ? 'Với cờ này, «nonisolated async» được hiểu là «nonisolated(nonsending)»: ' : '') + 'hàm ở lại nơi gọi nên tham số không phải vượt ranh giới nào.',
      pool: plain ? 'Mặc định của Swift 6.0, 6.1 (và 6.2+ khi chưa bật cờ): hàm luôn chuyển sang thread pool chung, dù được gọi từ MainActor.' : '«@concurrent» nói rõ ý định: luôn chạy trên thread pool chung. Dùng cho việc nặng CPU.',
      main: 'Luôn chạy trên MainActor, tức main thread. Gọi từ nơi khác phải «await».',
      actor: 'Chạy trong actor sở hữu nó. Gọi từ ngoài phải «await».'
    }[k]);
  };
  ['#d', '#w', '#ac'].forEach(s => $(el, s).onchange = draw); draw();
};

/* 8. Bộ đệm AsyncStream: băng chuyền giữa bên đẩy và bên nhận */
VIZ.stream = (el, c) => {
  const POL = ['.unbounded', '.bufferingNewest(3)', '.bufferingOldest(3)'];
  let p = 0, buf, drop, got, n, fin, waiting;
  const paint = live(lay(el, c, bar(pick('p', POL)) + NOTE + bar('<button type="button" class="go y">yield(món)</button><button type="button" class="r">Vòng for lấy 1 món</button><button type="button" class="f">finish()</button><button type="button" class="back">Làm lại</button>')), '-302 -196 604 400');
  const S = [-196, -98], R = [184, 100], X = [-150, 122], belted = k => [...I(126 - k * 48, 0)].map((v, j) => r1(v + (j ? -22 : 0)));
  const draw = m => {
    press(el, 'p', p);
    paint(pads(pad(...S, 104, 96, 'Bên đẩy', at(-14, -4, 0, zoom(.8, stove({ off: fin }))) + at(32, 4, 0, fin ? ghost(chef()) : chef('', C.coral))), pad(...R, 122, 104, 'for await', '', { R: 1, hot: waiting }), pad(...X, 132, 92, 'Bị bỏ', '', { c: '#ecc9bb' }),
      [-22, `<g transform="translate(0 6)">${belt(316)}</g>`]) + at(-124, 0, 0, '') + tag(84, -84, p ? `đệm: ${buf.length} trên 3` : `đệm: ${buf.length}`, { c: p && buf.length === 3 ? 'bad' : 'amber' }) + (waiting ? tag(R[0], R[1] - 70, 'đang chờ', { c: 'idle' }) : '') + (fin ? tag(S[0] + 6, S[1] - 82, 'hết món', { c: 'bad' }) : ''),
      [...buf.slice(0, 6).map((b, i) => item(b, belted(i), bowl(b, .72))), ...got.slice(-6).map((b, i) => item(b, spot(R, -36 + i % 3 * 36, i < 3 ? -20 : 18), bowl(b, .6))), ...drop.slice(-6).map((b, i) => item(b, spot(X, -36 + i % 3 * 36, i < 3 ? -16 : 18), ghost(bowl(b, .6), .7)))]);
    $(el, '.note').innerHTML = inline(m);
  };
  const reset = () => { buf = []; drop = []; got = []; n = 0; fin = waiting = false; draw('Bấm yield vài lần khi vòng for chưa kịp lấy, rồi đổi chính sách.'); };
  el.querySelectorAll('[data-p]').forEach(b => b.onclick = () => { p = +b.dataset.p; reset(); });
  $(el, '.y').onclick = () => {
    if (fin) return draw('Stream đã «finish()», «yield» trả về «.terminated».');
    n++;
    if (waiting) { waiting = false; got.push(n); return draw(`Vòng for đang chờ nên nhận ngay món ${n}, không qua bộ đệm.`); }
    if (p && buf.length === 3) {
      if (p === 1) { drop.push(buf.shift()); buf.push(n); return draw('Đệm đầy: bỏ món **cũ nhất**, giữ món mới. Hợp với vị trí GPS, tiến độ.'); }
      drop.push(n); return draw('Đệm đầy: món **mới** bị bỏ. Hợp khi những món đầu tiên quan trọng hơn.');
    }
    buf.push(n); draw(p ? `Còn chỗ cho ${3 - buf.length} món.` : 'Không giới hạn: không mất món nào, nhưng bộ nhớ tăng mãi nếu bên nhận chậm.');
  };
  $(el, '.r').onclick = () => { if (buf.length) { got.push(buf.shift()); draw('«for await» lấy món cũ nhất trong đệm.'); } else if (fin) draw('Hết món và đã «finish()»: vòng for kết thúc.'); else { waiting = true; draw('Đệm trống: vòng for **tạm dừng** tới lần «yield» kế tiếp.'); } };
  $(el, '.f').onclick = () => { fin = true; const w = waiting; waiting = false; draw(w ? 'Vòng for đang chờ nhận «nil» và kết thúc.' : 'Đã đóng. Vòng for vẫn đọc hết món còn trong đệm rồi mới dừng.'); };
  $(el, '.back').onclick = reset; reset();
};

/* 9. Debounce: mỗi phím bấm tạo một task mới và huỷ task trước */
VIZ.debounce = (el, c) => {
  let runs = [], id = 0;
  const small = K() > 1, O = { H: small ? 128 : 112, L: small ? 230 : 300, D: 38, G: 12, h: 14, f: small ? 14 : 13, m: 5 }, N = 5;
  const view = lay(el, c, '<label class="lab" for="kw">Gõ tên món, thử gõ nhanh “phở bò”</label><input id="kw" type="text" autocomplete="off" placeholder="phở bò"><div class="bar"><span class="cnt" style="margin:0"></span></div>');
  view.innerHTML = scene('<g></g>', fit(O.H, O.L, N * 50, 24, 24));
  const draw = () => {
    const last = runs.slice(-N), u = O.L / 100;
    view.firstChild.firstChild.innerHTML = lanesOf(Array.from({ length: N }, (_, i) => last[i] ? `“${last[i].q.slice(-11)}”` : ''), { ...O, off: i => !last[i] }) + last.map((r, i) => block(i, 0, Math.max(r.p, 6) * u, { w: 'đang sleep', x: 'bị huỷ', ok: 'gửi request' }[r.s], { w: 'wait', x: 'block', ok: 'run' }[r.s], O)).join('') + (last.length ? '' : `<g transform="translate(${P(120, 110).join(' ')})">${pill('Gõ thử ở ô bên dưới', { c: 'act' })}</g>`);
    $(el, '.cnt').innerHTML = `Task đã tạo: <b>${id}</b>, bị huỷ: <b>${runs.filter(r => r.s === 'x').length}</b>, request gửi đi: <b>${runs.filter(r => r.s === 'ok').length}</b>`;
  };
  $(el, '#kw').oninput = e => { runs.forEach(r => { if (r.s === 'w') r.s = 'x'; }); if (e.target.value.trim()) { id++; runs.push({ q: e.target.value, p: 0, s: 'w' }); } draw(); };
  every(60, () => { const r = runs.at(-1); if (r?.s === 'w') { r.p += 10; if (r.p >= 100) { r.p = 100; r.s = 'ok'; } draw(); } });
  draw();
};

/* 10. Hai thiết lập của Xcode. rows: [{code, from, main: [4 kết quả]}], notes: [4 câu], thứ tự: isolation × 2 + approachable */
VIZ.settings = (el, c) => {
  let iso = 0, app = 0;
  const A = [-148, -26], B = [148, 36];
  const paint = live(lay(el, c, `<div class="two" style="--a:1.25fr"><div><span class="lab">Default Actor Isolation</span>${bar(pick('i', ['nonisolated', 'MainActor']))}</div><div><span class="lab">Approachable Concurrency</span>${bar(pick('ac', ['No', 'Yes']))}</div></div>
    <ol class="rows">${c.rows.map((r, i) => `<li><b>${i + 1}</b><span><code>${highlight(r.code)}</code><small>${r.from}</small></span></li>`).join('')}</ol>` + NOTE), '-302 -160 604 320');
  const draw = () => {
    const k = iso * 2 + app; press(el, 'i', iso); press(el, 'ac', app);
    paint(rod(A, B, { run: 3 }) + pads(pad(...A, 184, 160, 'Main thread', at(-46, -44, 0, phone('', .8)) + at(10, -46, 0, clerk()), {}), pad(...B, 184, 160, 'Thread pool', at(-44, -48, 0, zoom(.8, chip(''))) + at(20, -48, 0, zoom(.8, chip(''))), { R: 1 })),
      c.rows.map((r, i) => item(i, spot(r.main[k] ? A : B, -66 + i * 44, 28), crate(i + 1, r.main[k] ? C.peach : C.sage, 30))));
    $(el, '.note').innerHTML = inline(c.notes[k]);
  };
  el.querySelectorAll('[data-i]').forEach(b => b.onclick = () => { iso = +b.dataset.i; draw(); });
  el.querySelectorAll('[data-ac]').forEach(b => b.onclick = () => { app = +b.dataset.ac; draw(); });
  draw();
};

/* 11. Khớp protocol: cách khai báo × nơi gọi. ways: [{name, code, main, back, n}], kết quả là một khoá của END */
VIZ.conform = (el, c) => {
  let way = 0, back = 0;
  const M = [-166, -58], N = [-166, 96], T = [158, 6], G = [-4, 18];
  const END = { ok: ['gọi được', 'fin'], hop: ['được, cần await', 'amber'], decl: ['lỗi biên dịch ở khai báo', 'bad'], use: ['lỗi biên dịch ở nơi gọi', 'bad'], crash: ['crash lúc chạy', 'bad'] };
  const paint = live(lay(el, c, bar(pick('w', c.ways.map(w => w.name))) + bar(pick('b', ['Gọi từ main thread', 'Gọi từ thread nền'])) + '<p class="case"><code></code></p>' + NOTE), '-306 -190 612 390');
  const draw = () => {
    const w = c.ways[way], r = back ? w.back : w.main, from = back ? N : M, bad = END[r][1] === 'bad', in_ = !/decl|use/.test(r); press(el, 'w', way); press(el, 'b', back);
    paint(rod([from[0] + 40, from[1]], G, { c: r === 'decl' ? C.stone : r === 'use' ? C.red : C.sage }) + rod(G, T, { c: !in_ ? C.stone : r === 'crash' ? C.red : C.sage, run: in_ && !bad ? 2 : 0 }) + pads(
      pad(...M, 150, 116, 'Main thread', at(-34, -16, 0, phone('', .8)), { hot: !back }), pad(...N, 150, 104, 'Thread nền', at(-36, -10, 0, zoom(.8, chip('2'))), { hot: !!back }),
      pad(...G, 84, 76, 'Named', in_ ? '' : at(10, -6, 0, zoom(1.2, lock(0, C.red)))), pad(...T, 172, 150, 'Table (MainActor)', at(-28, -26, 0, tower('name', 'B5', in_ ? C.peach : C.stone)), { R: 1, hot: r === 'crash' || r === 'decl' })) + tag(...(r === 'decl' || in_ ? [T[0] - 14, T[1] - 118] : [G[0] + 20, G[1] - 74]), ...END[r].map((x, i) => i ? { c: x } : x)),
      [item('who', spot(from, 34, 18), pawn(back ? C.amber : C.coral)), item('ask', r === 'decl' ? spot(from, -6, 34) : r === 'use' ? spot(G, -22, 12) : spot(T, 44, 40), card('', bad ? C.red : C.cream) + (r === 'crash' ? mark(0) : ''))]);
    $(el, '.case').innerHTML = `<code>${esc(w.code)}</code>`; $(el, '.note').innerHTML = inline(w.n);
  };
  el.querySelectorAll('[data-w]').forEach(b => b.onclick = () => { way = +b.dataset.w; draw(); });
  el.querySelectorAll('[data-b]').forEach(b => b.onclick = () => { back = +b.dataset.b; draw(); });
  draw();
};

/* 12. Ghép hai nguồn: bấm cho từng bên phát rồi xem đầu ra */
VIZ.ops = (el, c) => {
  const OPS = ['merge', 'zip', 'combineLatest'], A = [-186, -84], B = [-186, 82], M = [12, -10], R = [196, 74], T = (k, i) => `${k ? 'Trà' : 'Phở'} ${i}`;
  let op = 0, q, now, out, last, n, fly, tid;
  const paint = live(lay(el, c, bar(pick('o', OPS)) + NOTE + '<div class="console" style="--n:1"></div>' + bar('<button type="button" class="go a">Ra phở</button><button type="button" class="go b">Ra trà</button><button type="button" class="back">Làm lại</button>')), '-302 -186 604 380');
  const cup = i => cyl(0, 0, 0, 10, 24, '#cfe3cb', '#b9793f') + txt(i, 14, { y: -4 }), thing = (k, i) => k ? cup(i) : bowl(i, .72);
  const draw = m => {
    const pend = [0, 1].flatMap(k => (op === 2 ? [now[k]].filter(Boolean) : q[k].slice(0, 3)).map((i, x) => item((op === 2 ? 'm' : '') + k + i, spot(M, op === 2 ? 0 : -44 + x * 44, k ? 30 : -22), thing(k, i))));
    paint(rod(A, M) + rod(B, M) + rod(M, R, { run: last.length ? 1.8 : 0 }) + pads(pad(...A, 124, 104, 'Bếp', at(-24, -16, 0, zoom(.86, stove())) + at(30, -22, 0, chef())), pad(...B, 124, 104, 'Quầy nước', at(-24, -16, 0, box(-24, -18, 0, 48, 36, 26, C.sage)) + at(30, -22, 0, pawn(C.lav))),
      pad(...M, 160, 132, OPS[op], '', { hot: pend.length }), pad(...R, 136, 110, 'for await', '', { R: 1, hot: last.length })) + (op === 1 ? [0, 1].map(k => q[k].length > 3 ? tag(M[0] + 96, M[1] + (k ? 48 : -40), `+${q[k].length - 3}`, { c: 'amber' }) : '').join('') : ''),
      [...pend, ...fly.map(([k, i]) => item(k + '' + i, spot(k ? B : A, 26, 30), thing(k, i))), ...last.map(([k, i], x) => item((op === 2 ? 'o' : '') + k + i, spot(R, last.length > 1 ? x * 48 - 24 : 0, 0), thing(k, i)))]);
    $(el, '.note').innerHTML = inline(m); $(el, '.console').textContent = out.slice(-4).join('  ') || '(chưa có gì ra)';
  };
  const take = () => {
    const [k, i] = fly.shift(); last = [];
    if (!op) { last = [[k, i]]; out.push(T(k, i)); return draw(`${T(k, i)} tới trước thì ra trước, không cần biết bên kia có gì.`); }
    if (op === 1) q[k].push(i); else now[k] = i;
    if (op === 1 ? !(q[0].length && q[1].length) : !(now[0] && now[1])) return draw(op === 1 ? `${T(k, i)} chưa có bạn cùng cặp nên phải chờ bên kia.` : `Mới có một bên. Cần mỗi bên ít nhất một giá trị thì mới ra cặp đầu tiên.`);
    const p = op === 1 ? [q[0].shift(), q[1].shift()] : now.slice(); last = p.map((x, j) => [j, x]); out.push(`(${T(0, p[0])}, ${T(1, p[1])})`);
    draw(op === 1 ? `Đủ cặp: ${T(0, p[0])} đi cùng ${T(1, p[1])}. Mỗi giá trị chỉ được dùng một lần.` : `${T(k, i)} vừa đổi nên ra cặp mới. Bên kia vẫn dùng lại giá trị mới nhất.`);
  };
  const add = k => { while (fly.length) take(); fly.push([k, ++n[k]]); last = []; draw(`${T(k, n[k])} vừa ra.`); clearTimeout(tid); tid = setTimeout(() => { if (fly.length) take(); }, 420); };
  const reset = () => { clearTimeout(tid); q = [[], []]; now = [0, 0]; out = []; last = []; n = [0, 0]; fly = []; press(el, 'o', op); draw(['Có gì ra nấy, theo thứ tự tới.', 'Ghép cặp theo thứ tự: phở thứ nhất với trà thứ nhất.', 'Luôn ghép hai giá trị mới nhất của hai bên.'][op]); };
  onLeave(() => clearTimeout(tid));
  el.querySelectorAll('[data-o]').forEach(b => b.onclick = () => { op = +b.dataset.o; reset(); });
  $(el, '.a').onclick = () => add(0); $(el, '.b').onclick = () => add(1); $(el, '.back').onclick = reset; reset();
};

/* 13. Một nguồn, hai người nghe: chung một stream thì chia nhau, mỗi người một stream thì ai cũng đủ */
VIZ.cast = (el, c) => {
  const S = [0, -86], L = [[-164, 76], [164, 76]], NAME = ['Bếp', 'Thu ngân'];
  let own = 0, n, got, here, turn;
  const paint = live(lay(el, c, bar(pick('s', ['Chung một stream', 'Mỗi người một stream'])) + NOTE + bar('<button type="button" class="go">Thêm đơn</button><button type="button" class="leave"></button><button type="button" class="back">Làm lại</button>')), '-302 -204 604 400');
  const draw = m => {
    press(el, 's', own); $(el, '.leave').textContent = here ? 'Thu ngân về' : 'Thu ngân quay lại';
    paint(rod(S, L[0], { run: 2.4 }) + rod(S, L[1], { run: here ? 2.8 : 0, c: here ? C.peach : C.stone }) + pads(
      pad(...S, 196, 160, own ? 'actor OrderBoard' : 'AsyncStream', own ? yard(182, 146, at(-22, -16, 0, tower('listeners', here ? 2 : 1, C.sage))) : at(0, 0, 0, zoom(.86, belt(176))) + at(-30, 0, 24, card('', C.cream)) + at(20, 0, 24, card('', C.cream)), { lawn: own && lawn }),
      ...L.map((p, k) => pad(...p, 176, 128, NAME[k], at(-46, -32, 0, k ? phone('', .72) : zoom(.86, stove())) + at(46, -32, 0, k ? here ? clerk() : ghost(clerk(), .35) : chef('', C.coral)), { R: k })) ) +
      L.map((p, k) => tag(p[0], p[1] - (k ? 112 : 104), got[k].length ? got[k].slice(-6).join(', ') : 'chưa có đơn', { c: got[k].length === n && n ? 'fin' : got[k].length ? 'amber' : 'idle' })).join(''),
      L.flatMap((p, k) => got[k].slice(-3).map((x, i) => item(own ? `${x}-${k}` : x, spot(p, -48 + i * 48, 30), card(x, [C.amber, C.sage, C.lav, C.peach][x % 4])))));
    $(el, '.note').innerHTML = inline(m);
  };
  const reset = () => { n = 0; got = [[], []]; here = true; turn = 0; draw(own ? '«OrderBoard» giữ một danh sách người nghe, mỗi người có stream riêng.' : 'Hai vòng for cùng đọc **một** stream. Thêm vài đơn rồi xem ai nhận được.'); };
  $(el, '.go').onclick = () => {
    n++;
    if (own) { got[0].push(n); if (here) got[1].push(n); return draw(here ? `Đơn ${n} được «yield» vào cả hai stream.` : `Danh sách chỉ còn Bếp, nên đơn ${n} chỉ gửi cho Bếp.`); }
    const k = here ? turn++ % 2 : 0; got[k].push(n);
    draw(here ? `Đơn ${n} chỉ tới **${NAME[k]}**. ${NAME[1 - k]} không hề biết có đơn này.` : `Chỉ còn một vòng for nên Bếp nhận hết, kể cả đơn ${n}.`);
  };
  $(el, '.leave').onclick = () => { here = !here; draw(own ? here ? 'Thu ngân gọi «orders()» lần nữa và nhận một stream mới. Những đơn đã lỡ thì không có lại.' : 'Vòng for của Thu ngân dừng, «onTermination» chạy và xoá tên khỏi danh sách.' : here ? 'Thu ngân lại đọc chung, hai bên tiếp tục chia nhau.' : 'Thu ngân thôi đọc. Bếp là vòng for duy nhất.'); };
  $(el, '.back').onclick = reset;
  el.querySelectorAll('[data-s]').forEach(b => b.onclick = () => { own = +b.dataset.s; reset(); });
  reset();
};

/* 14. Đọc câu lỗi: bấm vào phần trả lời cho từng câu hỏi. items: [{msg: [[chữ, 0 cái gì | 1 vùng nào | 2 ai chạm]], ask, say: ba câu, thing, own: [kiểu bệ, tên], from, read, fix: {n, own, và một trong join, wait, copy, lock}}] */
VIZ.errors = (el, c) => {
  const F = [-172, 46], O = [172, -34], ASK = ['**Cái gì** bị chặn?', 'Nó **thuộc vùng nào**?', '**Ai chạm vào**, từ đâu?'];
  let k = 0, n, fixed;
  const paint = live(lay(el, c, '<p class="err"></p>' + NOTE + bar('<button type="button" class="help"></button><span class="cnt"></span>')), '-306 -162 612 330'), help = $(el, '.help');
  const thing = s => box(-37, -20, 0, 74, 40, 28, C.amber, { r: 4 }) + word('L', 0, 20, 9, s, 14, { w: 64 }), ask = i => c.items[k].ask?.[i] || ASK[i];
  const draw = m => {
    const x = c.items[k], fix = fixed ? x.fix : {}, [kind, name] = fix.own || x.own;
    paint(rod(F, O, { c: fixed ? C.sage : n > 2 ? C.red : C.stone, run: fixed ? 2.4 : 0 }) + pads(
      pad(...F, 150, 128, n > 2 ? x.from : 'Ai?', '', { hot: n === 2, c: n > 2 && !fixed ? '#f1cfc2' : C.pad }),
      pad(...O, 160, 138, n > 1 ? name : 'Vùng nào?', n < 2 || kind === 'none' ? '' : kind === 'main' ? at(-44, -36, 0, phone('', .8)) : yard(148, 126, at(-38, -30, 0, zoom(.7, tower('total', 50, C.sage)))), { R: 1, hot: n === 1, lawn: n > 1 && kind === 'actor' && lawn, c: n > 1 && kind === 'none' ? C.stone : C.pad })) +
      (n < 3 ? '' : `<g transform="translate(0 6)${fixed ? '' : ' scale(1.35)'}">${fixed ? mark(1, 0) : lock(0, C.red)}</g>` + (fix.wait ? tag(0, -34, 'await', { c: 'fin' }) : '')),
      [n && item('x', spot(O, 14, 34), thing(x.thing) + (fix.lock ? at(37, 0, 26, lock(0)) : '')), n > 2 && x.fix.copy && item('y', spot(F, -10, 34), fixed ? thing(x.thing) : ghost(thing(x.thing))), n > 2 && item('me', fix.join ? spot(O, 44, -26) : spot(F, 26, -22), pawn(C.coral))].filter(Boolean));
    el.querySelectorAll('[data-p]').forEach(b => b.className = +b.dataset.p < n ? 'p' + b.dataset.p : '');
    $(el, '.note').innerHTML = `${m}<br>${n < 3 ? `<b>${n + 1}.</b> ${inline(ask(n))}` : inline(fixed ? x.fix.n : x.read)}`; $(el, '.cnt').textContent = `Câu lỗi ${k + 1} trên ${c.items.length}`;
    help.textContent = n < 3 ? 'Chỉ cho mình' : !fixed ? 'Xem cách sửa' : k < c.items.length - 1 ? 'Câu lỗi tiếp' : 'Đọc lại từ đầu'; help.classList.toggle('go', n > 2);
  };
  const next = m => { const i = n++; draw(m + inline(c.items[k].say[i])); };
  const load = () => {
    n = 0; fixed = 0;
    $(el, '.err').innerHTML = '<b>error:</b> ' + c.items[k].msg.map(([s, p]) => p === undefined ? esc(s) : `<button type="button" data-p="${p}">${esc(s)}</button>`).join('');
    el.querySelectorAll('[data-p]').forEach(b => b.onclick = () => { const p = +b.dataset.p; if (n > 2 || p < n) return; p === n ? next('<span class="good">Đúng.</span> ') : draw(`<span class="no">Chưa phải.</span> Phần đó trả lời câu “${inline(ask(p))}”`); });
    draw('Bấm vào phần của câu lỗi trả lời cho câu hỏi này:');
  };
  help.onclick = () => { if (n < 3) next(''); else if (!fixed) { fixed = 1; draw('<b>Cách sửa.</b>'); } else { k = (k + 1) % c.items.length; load(); } };
  load();
};

/* 15. Executor: gửi từng việc cho actor rồi xem nó rơi vào đâu, và máy in cũ có chịu nhận không */
VIZ.executor = (el, c) => {
  const A = [-186, 4], TO = [[4, -108], [192, 8], [4, 118]], TURN = [2, 1, 3, 3, 1, 2, 1, 3], WHO = ['Thread pool', 'Main thread', 'Hàng đợi may-in'];
  let k = 0, n;
  const paint = live(lay(el, c, bar(pick('x', ['Mặc định', 'MainActor', 'Hàng đợi riêng'])) + NOTE + bar('<button type="button" class="go">Gửi một việc</button><button type="button" class="back">Làm lại</button>')), '-316 -198 632 426');
  const th = i => TURN[(i - 1) % TURN.length];
  const draw = m => {
    press(el, 'x', k); const jobs = [n - 2, n - 1, n].filter(i => i > 0);
    paint(TO.map((p, i) => rod(A, p, { c: i === k ? C.sage : C.stone, run: i === k && n ? 2.2 : 0 })).join('') + pads(
      pad(...A, 144, 124, k === 1 ? '@MainActor' : 'actor Printer', yard(132, 112, at(-18, -14, 0, zoom(.96, tower('count', n)))), { lawn }),
      pad(...TO[0], 192, 108, WHO[0], [1, 2, 3].map((t, i) => at(-60 + i * 60, -20, 0, zoom(.9, chip(t)))).join(''), { hot: !k }),
      pad(...TO[1], 140, 112, WHO[1], at(-32, -20, 0, phone('', .72)), { hot: k === 1, R: 1 }),
      pad(...TO[2], 196, 108, WHO[2], at(-60, -14, 0, printer(k === 2 && n)), { hot: k === 2 })) +
      (n ? tag(...[[4, -184], [206, -84], [6, 6]][k], k === 2 ? 'máy in nhận lệnh' : 'máy in từ chối', { c: k === 2 ? 'fin' : 'bad' }) : ''),
      jobs.map(i => item(i, k === 0 ? spot(TO[0], -60 + (th(i) - 1) * 60, 28 - (jobs.some(j => j > i && th(j) === th(i)) ? 16 : 0)) : k === 1 ? spot(TO[1], -34 + (i - jobs[0]) * 34, 32) : spot(TO[2], 62 - (i - jobs[0]) * 36, 6), card(i, [C.amber, C.sage, C.lav][i % 3]))));
    $(el, '.note').innerHTML = inline(m);
  };
  const reset = () => { n = 0; draw(['Không khai báo gì: thread nào trong pool rảnh thì chạy.', 'Executor của MainActor chỉ có một nơi để chạy: main thread.', '«unownedExecutor» trỏ vào hàng đợi «may-in». Mọi việc của actor xếp hàng ở đó.'][k]); };
  $(el, '.go').onclick = () => { n++; draw([`Việc ${n} rơi vào thread ${th(n)}${n > 1 && th(n) !== th(n - 1) ? `, khác với việc ${n - 1}` : ''}. Vẫn an toàn, nhưng **sai hàng đợi** của máy in.`, `Việc ${n} chạy trên main thread. Vẫn **sai hàng đợi** của máy in, lại còn giành chỗ với giao diện.`, `Việc ${n} chạy trong hàng đợi «may-in», đúng thứ tự. Lần này hàng đợi mượn thread ${th(n)}, và điều đó không quan trọng.`][k]); };
  $(el, '.back').onclick = reset;
  el.querySelectorAll('[data-x]').forEach(b => b.onclick = () => { k = +b.dataset.x; reset(); });
  reset();
};
