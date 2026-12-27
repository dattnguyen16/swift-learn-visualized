// Cảnh riêng của từng bước, vẽ bằng bộ hình trong lib/iso.js.
const mood = v => /lỗi|huỷ|-1|crash|nền/.test(v) ? 'bad' : /tạm dừng|chờ|rảnh|chưa|trống|mode 5|bận/.test(v) ? 'idle' : /xong|kết thúc|có |mode 6|ready|được/.test(v) ? 'fin' : 'act';

/* Chương 0 và bảng thuật ngữ: toàn cảnh khoá học, cũng là hình bìa ở trang chủ */
SCENES['bat-dau-1'] = SCENES['tra-cuu-3'] = INFO.cover;

/* Dự án tập: màn hình Terminal và ba thiết lập */
SCENES['bat-dau-4'] = () => { const sw = (y, a, b) => at(0, y, 0, box(-62, -15, 0, 124, 30, 8, '#fff8f2', { r: 5 }) + word('T', -52, 4, 8, a, 11, { a: 'start', w: 66 }) + at(38, 0, 8, box(-19, -8, 0, 38, 16, 4, a === 'No' ? C.stone : C.sage, { r: 7 }) + at(a === 'No' ? -10 : 10, 0, 4, cyl(0, 0, 0, 6, 4, '#ffffff')))) + word('T', 0, y + 28, 0, b, 11, { c: '#6b4d3d', w: 126 });
  return scene(pads(pad(-88, -30, 210, 150, 'main.swift', at(-4, -22, 0, mon([['$ swiftc -swift-version 6', '#f0b391'], '    main.swift -o thu', ['$ ./thu', '#f0b391'], 'Swift Language Version: 6', 'nonisolated', 'No'], 184, 116)) + at(20, 48, 0, key('Chạy', C.sage, 66, 30))),
    pad(128, 104, 150, 188, 'Build Settings', sw(-66, 'Swift 6', 'Swift Language Version') + sw(-8, 'nonisolated', 'Default Actor Isolation') + sw(50, 'No', 'Approachable Concurrency'), { R: 1 })), '-300 -220 600 440'); };

/* Callback lồng nhau so với ba dòng thẳng hàng */
SCENES['vi-sao-3'] = () => { const nest = (x, y, z, w, h, c, s) => at(x, y, z, box(-w / 2, -w / 2, 0, w, w, h, c, { r: 5 }) + word('L', 0, w / 2, h / 2 - 5, s, 12.5, { w: w - 10 }));
  return scene(pads(pad(-124, -30, 196, 176, 'Kiểu cũ: callback', nest(-22, -10, 0, 128, 26, C.stone, 'startBroth') + nest(-28, -16, 26, 92, 26, C.amber, 'startNoodles') + nest(-34, -22, 52, 56, 26, C.peach, 'xong') + at(74, 0, 0, pawn('#cfc4bb', '?'))),
    pad(128, 98, 206, 110, 'Kiểu mới: async/await', at(-64, 0, 0, key('nước', C.peach, 52, 60)) + at(0, 0, 0, key('bánh', C.amber, 52, 60)) + at(64, 0, 0, key('tô', C.sage, 52, 60)), { hot: 1 })) +
    tag(24, -130, 'quên gọi lại: chờ mãi', { c: 'bad', to: -46, x: -60 }) + tag(190, 40, 'đọc từ trên xuống', { c: 'fin', to: 82 }), '-306 -200 612 420'); };

/* loadMenu có ba lối ra, lối nào cũng trả về một menu */
SCENES['async-await-3'] = () => { const M = [-128, 8], A = [70, -112], B = [186, 14], D = [44, 122];
  return scene(rod(M, A, { c: C.sage, run: 2.4 }) + rod(M, B, { c: C.amber }) + rod(M, D, { c: '#e08d7c' }) + pads(
    pad(...M, 134, 124, 'loadMenu()', at(-18, -8, 0, stove({ off: 1 })) + at(28, 22, 0, chef()), { hot: 1 }),
    pad(...A, 104, 96, 'return', at(0, 0, 0, phone('', .7))),
    pad(...B, 116, 96, 'URLError', at(-6, -4, 0, crate('lưu', C.amber))),
    pad(...D, 116, 96, 'lỗi khác', at(0, 0, 0, box(-22, -18, 0, 44, 36, 4, '#fff8f2') + word('T', 0, 5, 4, '[ ]', 16)))) +
    tag(150, -168, 'menu mới', { c: 'fin' }) + tag(214, -64, 'mất mạng: bản đã lưu', { c: 'amber' }) + tag(194, 182, 'sai dữ liệu: menu trống', { c: 'bad' }), '-300 -210 600 420'); };

/* Hàm thoát lối nào thì defer cũng tắt bếp trước */
SCENES['async-await-4'] = (s, h) => { const A = [-168, 6], M = [30, -62], B = [164, 82], bad = s.nấu === 'lỗi';
  return [rod(A, M, { run: 2.4 }) + rod(M, B, { run: 2.4 }) + pads(
    pad(...A, 134, 118, 'gate.open()', at(0, -4, 0, stove())),
    pad(...M, 178, 150, 'cookOne()', at(-34, -20, 0, bad ? ghost(pot(), .5) : pot()) + at(30, 22, 0, chef('', bad ? C.red : undefined)), { hot: h('nấu') }),
    pad(...B, 142, 122, 'defer: close()', at(0, -4, 0, stove({ off: 1 })), { R: 1 })) +
    tag(28, -164, bad ? 'heatBroth() ném lỗi' : 'Nấu xong', { c: bad ? 'bad' : 'fin' }) + tag(204, 2, 'luôn chạy trước khi ra', { c: 'act' }) + tag(170, 176, bad ? 'lỗi ra tới nơi gọi' : 'hàm trả về', { c: bad ? 'bad' : 'fin' }), []]; };
SCENES['async-await-4'].vb = '-300 -200 600 400';

/* Hai bên chờ nhau: thread đợi task, task đợi thread */
SCENES['thread-pool-2'] = () => { const A = [-146, 14], B = [150, 14];
  return scene(arc([-124, -46], [126, -20], { cls: 'hot', up: 150 }) + arc([128, 96], [-120, 96], { cls: 'hot', up: -130 }) + pads(
    pad(...A, 150, 136, 'Thread 1', at(-26, -26, 0, stove({ off: 1 })) + at(26, 6, 0, chef('', C.red)) + at(-14, 44, 0, card('1', C.coral)), { hot: 1 }),
    pad(...B, 150, 136, 'Hàng đợi', at(-6, 0, 0, card('2', C.cream)), { R: 1, hot: 1 })) +
    `<g transform="translate(2 30) scale(1.5)">${lock(0, C.red)}</g>` + tag(0, -112, 'Task 1 giữ thread, đợi Task 2 báo', { c: 'bad' }) + tag(0, 160, 'Task 2 đợi Thread 1 rảnh', { c: 'bad' }) + tag(2, 62, 'deadlock'), '-300 -180 600 380'); };

/* Bốn ảnh trong group, một ảnh hỏng: ba cách xử lý */
SCENES['task-group-4'] = (s, h) => { const G = [-66, -34], R = [168, 100], hue = { xong: C.sage, hỏng: C.red, huỷ: C.stone }, bad = s.ra === 'ném lỗi';
  return [rod(G, R, { run: 2.6 }) + pads(
    pad(...G, 262, 150, 'TaskGroup', yard(248, 136, ['3', '1', '404', '2'].map((n, i) => at(-78 + i * 52, 4, 0, s[n] === 'huỷ' ? ghost(card(n, C.stone), .55) : card(n, hue[s[n]]) + mark(s[n] === 'xong'))).join('')), { lawn }),
    pad(...R, 150, 116, 'Nơi gọi', at(-8, -14, 0, bad ? ghost(phone('', .8), .5) : phone('', .8)) + at(36, 22, 0, pawn(bad ? C.red : C.coral)), { R: 1, hot: h('ra') })) +
    tag(186, 6, s.ra, { c: bad ? 'bad' : 'fin' }) + (bad ? tag(-96, -164, 'ba ảnh kia bị huỷ theo', { c: 'bad' }) : ''), []]; };
SCENES['task-group-4'].vb = '-300 -200 600 400';

/* Group thường giữ kết quả chờ người lấy, discarding group xong là dọn */
SCENES['task-group-5'] = () => { const pile = [[-44, -34, 3], [0, -34, 3], [44, -34, 2], [-44, 8, 2], [0, 8, 2], [44, 8, 1]].map(([x, y, n]) => Array.from({ length: n }, (_, k) => at(x, y, k * 27, crate(undefined, [C.amber, C.cream, C.peach][k]))).join('')).join('');
  return scene(pads(
    pad(-132, 6, 200, 176, 'Group thường', pile + at(-30, 60, 0, card('đơn', C.coral)) + at(20, 60, 0, card('đơn', C.coral))),
    pad(152, 34, 180, 150, 'Discarding group', at(-26, 0, 0, card('đơn', C.coral)) + at(26, 0, 0, card('đơn', C.coral)) + at(-52, -44, 0, ghost(slot(0, 0, 34, 34), .8)) + at(0, -44, 0, ghost(slot(0, 0, 34, 34), .8)), { R: 1 })) +
    tag(-128, -166, '2000 kết quả chưa ai lấy: 200 MB', { c: 'bad' }) + tag(170, -84, 'xong là dọn: 4 MB', { c: 'fin' }), '-300 -204 600 400'); };

/* Mã đơn đi theo task và các task con, ra ngoài withValue thì trở về 0 */
SCENES['task-4'] = () => { const M = [-60, -72], A = [-196, 74], B = [26, 92], X = [190, -30];
  return scene(rod(M, A, { run: 2.4 }) + rod(M, B, { run: 2.4 }) + pads(
    pad(...M, 176, 122, 'withValue(42)', at(-26, -6, 0, card('nấu', C.coral)) + at(28, 6, 0, chef())),
    pad(...A, 124, 102, 'Hàm được gọi', at(0, 0, 0, card('log'))),
    pad(...B, 124, 102, 'Task con', at(0, 0, 0, card('hành', C.sage))),
    pad(...X, 128, 106, 'Ở ngoài', at(0, 0, 0, card('dọn', C.cream)), { R: 1 })) +
    tag(-60, -164, 'đơn 42', { c: 'amber' }) + tag(-198, 6, 'đơn 42', { c: 'amber' }) + tag(30, 24, 'đơn 42', { c: 'amber' }) + tag(192, -106, 'đơn 0', { c: 'idle' }), '-300 -200 600 400'); };

/* Biển hiệu thì ai đi ngang cũng đọc được, còn đồ trong kho phải xếp hàng mới lấy được */
SCENES['actor-3'] = () => scene(rod([-150, 112], [70, -6], { run: 2.6 }) + pads(
    pad(92, -34, 214, 186, 'actor ImageCache', yard(200, 172, at(-36, -36, 0, tower('storage', 12, C.sage)) + at(44, 8, 0, pawn(C.coral))), { lawn, R: 1 }),
    pad(-184, -62, 136, 112, 'label', at(-10, -14, 0, box(-3, -3, 0, 6, 6, 44, C.dark) + at(0, 4, 30, box(-34, -3, 0, 68, 6, 28, '#fff8f2') + word('L', 0, 3, 14, 'Cache', 11.5) + word('L', 0, 3, 3, 'món ăn', 11.5))) + at(34, 24, 0, pawn(C.amber))),
    pad(-160, 122, 168, 96, 'image(for:)', at(-40, 0, 0, pawn(C.lav)) + at(4, 0, 0, pawn(C.peach)))) +
    tag(-190, -150, 'đọc thẳng', { c: 'fin' }) + tag(-164, 46, 'await: chờ tới lượt', { c: 'idle' }), '-306 -200 612 400');

/* Ba đường về MainActor */
SCENES['main-actor-2'] = () => { const M = [132, 2], N = [[-184, -112], [-164, 4], [-184, 120]], T = [['@MainActor', C.sage], ['MainActor.run', C.amber], ['assumeIsolated', C.peach]];
  return scene(N.map((n, i) => rod(n, M, { run: 2.6 + i * .7 })).join('') + pads(
    ...N.map((n, i) => pad(...n, 142, 78, '', at(0, 0, 0, key(T[i][0], T[i][1], 122, 46)))),
    pad(...M, 184, 168, 'MainActor', at(-28, -22, 0, phone()) + at(40, 24, 0, clerk()), { hot: 1, R: 1 })) +
    N.map(([x, y], i) => num(x - 90, y - 26, i + 1)).join(''), '-306 -214 612 420'); };

/* Kiểu và hàm dán cùng một nhãn thì vào chung một hàng */
SCENES['main-actor-3'] = () => { const M = [120, -8], N = [[-190, -108], [-170, 6], [-190, 120]], T = [['OrderStore', C.amber], ['MenuStore', C.peach], ['save(_:in:)', C.lav]];
  return scene(N.map((n, i) => rod(n, M, { run: 2.4 + i * .6, c: C.sage })).join('') + pads(
    ...N.map((n, i) => pad(...n, 142, 78, '', at(0, 0, 0, key(T[i][0], T[i][1], 122, 46)))),
    pad(...M, 214, 186, 'DatabaseActor', yard(200, 172, at(-34, -34, 0, tower('đơn', 1, C.sage)) + at(46, 12, 0, pawn(C.coral))), { lawn, R: 1 })) +
    tag(128, -150, 'mỗi lúc một việc', { c: 'act' }) + tag(140, 142, 'cùng nhãn: khỏi await', { c: 'fin' }), '-306 -206 612 412'); };

/* Gửi đi rồi thì buông tay */
SCENES['sendable-2'] = () => { const cart = crate('cart', C.amber, 44);
  return scene(arc([-124, -30], [140, -30], { cls: 'hot', up: 90 }) + pads(
    pad(-150, 26, 160, 144, 'Task của bạn', at(26, -26, 0, ghost(cart, .3)) + at(-30, 24, 0, pawn(C.coral))),
    pad(150, 26, 160, 144, 'actor Cashier', yard(148, 132, at(-24, -14, 0, cart) + at(46, -4, 0, pawn(C.sage))), { R: 1, lawn, hot: 1 })) +
    `<g transform="translate(-105 24)">${mark(0, 0)}</g>` + tag(6, -118, 'sending: chuyển hẳn') + tag(-160, -70, 'không dùng lại được nữa', { c: 'bad', to: -20, x: -105 }), '-300 -170 600 340'); };

/* Chờ actor thì tạm dừng, chờ Mutex thì giữ thread */
SCENES['sendable-3'] = () => scene(pads(
    pad(-150, -58, 142, 128, 'Actor', yard(132, 118, at(-32, -32, 0, zoom(.74, tower('kho', 10))) + at(42, 18, 0, pawn(C.sage))), { lawn }),
    pad(-150, 100, 156, 84, 'Chờ: tạm dừng', at(-44, 0, 0, ghost(card('2', C.cream), .75)) + at(0, 0, 0, ghost(card('3', C.cream), .75)) + at(44, 0, 0, ghost(card('4', C.cream), .75))),
    pad(150, -58, 142, 128, 'Mutex', at(-32, -32, 0, zoom(.74, tower('hits', 99, C.amber))) + at(38, 22, 0, zoom(1.3, lock(0)))),
    pad(150, 100, 156, 84, 'Chờ: giữ thread', at(-30, 0, 0, chef('2', C.red)) + at(26, 0, 0, chef('3', C.red)), { hot: 1 })), '-300 -190 600 390');

/* Ba nhãn bảo trình biên dịch thôi kiểm tra */
SCENES['sendable-4'] = () => { const A = [-164, -58], B = [158, -76], D = [16, 104];
  return scene(pads(
    pad(...A, 168, 146, 'OldCounter', at(-34, -24, 0, zoom(.9, tower('hits', 100, C.amber))) + at(38, 18, 0, zoom(1.4, lock(0)))),
    pad(...B, 154, 116, 'apiKey', at(-24, -4, 0, zoom(1.1, sign('abc'))) + at(40, 14, 0, pawn(C.sage)), { R: 1 }),
    pad(...D, 172, 118, 'Thư viện cũ', at(-40, 0, 0, crate('', C.stone, 46)) + at(40, 6, 0, bell()))) +
    tag(-164, -168, '@unchecked Sendable', { n: 1 }) + tag(158, -166, 'nonisolated(unsafe)', { n: 2 }) + tag(20, 16, '@preconcurrency import', { n: 3 }), '-306 -200 612 400'); };

/* Ai cầm protocol cũng gọi được, còn lớp MainActor chỉ nhận lời gọi ở main thread */
SCENES['ke-thua-1'] = () => { const M = [-168, -70], N = [-168, 92], T = [130, 0];
  return scene(rod(M, T, { c: C.sage, run: 2.6 }) + rod(N, T, { c: C.red, run: 2 }) + pads(
    pad(...M, 150, 116, 'Main thread', at(-34, -16, 0, phone('', .8)) + at(34, 18, 0, clerk())),
    pad(...N, 150, 104, 'Thread nền', at(-36, -10, 0, zoom(.8, chip('2'))) + at(34, 14, 0, pawn(C.amber))),
    pad(...T, 196, 172, 'Table (MainActor)', at(-34, 10, 0, tower('guests', 2)) + at(58, -8, 0, box(-3, -3, 0, 6, 6, 40, C.dark) + at(0, 4, 26, box(-40, -3, 0, 80, 6, 34, '#fff8f2') + word('L', 0, 3, 19, 'ở đâu hỏi', 12.5) + word('L', 0, 3, 5, 'cũng đáp', 12.5))), { hot: 1, R: 1 })) +
    tag(-30, -128, 'print(table): ổn', { c: 'fin' }) + tag(74, 158, 'print(table) trong lúc main đang sửa', { c: 'bad' }), '-306 -190 612 400'); };

/* Một protocol async, ba kiểu khớp */
SCENES['ke-thua-3'] = () => { const M = [0, 34], A = [-178, -70], B = [16, -122], D = [186, -50];
  return scene([A, B, D].map((p, i) => rod(M, p, { run: 2.4 + i * .5, c: C.sage })).join('') + pads(
    pad(...A, 140, 116, 'struct', at(-4, -6, 0, crate('Phở', C.amber, 44))),
    pad(...B, 140, 116, 'actor', yard(130, 106, at(-14, -10, 0, zoom(.72, tower('saved', 'Bún', C.sage)))), { lawn }),
    pad(...D, 140, 116, '@MainActor class', at(-28, -12, 0, phone('', .8)) + at(30, 16, 0, clerk()), { R: 1 }),
    pad(...M, 178, 150, 'MenuStore', at(-32, -20, 0, zoom(1.15, bell())) + at(34, 12, 0, pawn(C.coral)), { hot: 1 })) +
    tag(8, 154, 'await store.dishes()', { c: 'act' }) + tag(-222, 52, 'ai cũng khớp được', { c: 'fin' }), '-306 -206 612 400'); };

/* Code chung nằm trong extension: actor nào khớp cũng dùng được, struct thì không */
SCENES['ke-thua-4'] = () => { const M = [0, -92], A = [-188, 50], B = [0, 116], D = [188, 50];
  return scene(rod(M, A, { run: 2.4, c: C.sage }) + rod(M, B, { run: 2.8, c: C.sage }) + rod(M, D, { c: C.red }) + pads(
    pad(...M, 196, 118, 'extension Counting', at(0, 0, 0, key('count += n', C.coral, 118, 44)), { hot: 1 }),
    pad(...A, 148, 118, 'actor Drinks', yard(136, 106, at(-12, -10, 0, zoom(.84, tower('count', 3, C.sage)))), { lawn }),
    pad(...B, 148, 118, 'actor Guests', yard(136, 106, at(-12, -10, 0, zoom(.84, tower('count', 8, C.amber)))), { lawn }),
    pad(...D, 148, 118, 'struct', at(-8, -8, 0, ghost(zoom(.84, tower('count', 0, C.stone)), .6)), { R: 1 })) +
    tag(-190, -44, 'khỏi await', { c: 'fin' }) + tag(196, -46, 'lỗi biên dịch', { c: 'bad' }), '-306 -190 612 400'); };

/* Bên trái: cha con cùng một vùng. Bên phải: cha không ghi gì nên hàm override cũng vậy */
SCENES['ke-thua-5'] = () => { const step = (x, y, w, d, h, c, a, b, ink) => at(x, y, 0, box(-w / 2, -d / 2, 0, w, d, h, c, { r: 6 }) + word('L', 0, d / 2, h - 18, a, 13.5, { w: w - 12 }) + (b ? word('L', 0, d / 2, h - 35, b, 12, { w: w - 12, c: ink || '#6b4d3d' }) : ''));
  return scene(pads(
    pad(-150, -24, 170, 176, 'MainActor', step(0, -42, 140, 58, 70, C.sage, 'UIViewController', '@MainActor') + step(0, 32, 140, 58, 44, '#c9dfc6', 'MenuScreen', 'tự theo cha')),
    pad(148, 34, 170, 176, 'Ngoài mọi actor', step(0, -42, 140, 58, 70, C.stone, 'Job', 'không ghi gì') + step(0, 32, 140, 58, 44, C.peach, 'PrintJob', '@MainActor'), { hot: 1, R: 1 })) +
    tag(-150, -178, 'cha con cùng chỗ', { c: 'fin' }) + tag(148, -122, 'override run() theo lớp cha', { c: 'bad' }), '-306 -206 612 420'); };

/* Hai bên cùng giữ một đối tượng; ai buông sau cùng thì việc dọn bắt đầu ở đó */
SCENES['ke-thua-6'] = (s, h) => { const A = [-160, 62], B = [160, 62], F = [0, -86], held = +s.count > 0, m = /giữ/.test(s.main), b = /giữ/.test(s.nền);
  return [(m ? rod(A, F, { run: 2.4 }) : '') + (b ? rod(B, F, { run: 2.8 }) : '') + pads(
    pad(...F, 160, 120, 'Ai đang giữ?', '', { hot: h('count') }),
    pad(...A, 176, 146, 'MainActor', at(-44, -30, 0, phone('', .85)) + at(36, -30, 0, m || /dọn/.test(s.main) ? clerk() : ghost(clerk(), .5)), { hot: s.where === 'main' }),
    pad(...B, 176, 146, 'Thread nền', at(-40, -30, 0, zoom(.85, chip('2'))) + at(36, -30, 0, b ? pawn(C.amber) : ghost(pawn(C.amber), .5)), { hot: s.where === 'nền', R: 1 })) +
    tag(-172, -66, s.main, { c: /buông/.test(s.main) ? 'idle' : /dọn/.test(s.main) ? 'fin' : 'act' }) + tag(172, -46, s.nền, { c: /giữ/.test(s.nền) ? 'act' : /sau/.test(s.nền) ? 'bad' : 'idle' }) + tag(0, -176, `số người giữ: ${s.count}`, { c: held ? 'amber' : 'bad' }),
    [item('obj', s.where === 'main' ? spot(A, 4, 38) : s.where === 'nền' ? spot(B, -14, 36) : spot(F, 0, -4), (s.where === 'main' ? ghost(crate('', C.sage, 46), .6) : crate('', C.peach, 46)) + (s.where === 'main' ? '' : say(18, 'RadioScreen')))]]; };
SCENES['ke-thua-6'].vb = '-306 -204 612 400';

/* Loa gọi món: số nào phát ra lúc chưa ai nghe thì rơi mất */
SCENES['cau-noi-1'] = (s, h) => { const A = [-176, -70], M = [0, 24], B = [178, -58], X = [-150, 128], hear = /đang/.test(s.nghe), put = { bếp: i => spot(A, -44 + i * 44, 34), mất: i => spot(X, i ? 34 : -34, 0), bảng: () => spot(B, 0, 42) };
  return [rod(A, M, { run: 2.6 }) + rod(M, B, { c: hear ? C.sage : C.stone, run: hear ? 2.2 : 0 }) + pads(
    pad(...A, 176, 128, 'callOut(id)', at(-30, -26, 0, stove()) + at(36, -30, 0, chef())),
    pad(...M, 128, 112, 'NotificationCenter', at(0, -4, 0, box(-4, -4, 0, 8, 8, 44, C.dark) + `<g transform="translate(0 -52)"><path d="M-6-9L22-24V22L-6 9z" fill="${C.amber}" stroke="${OL}" stroke-width="1.600" stroke-linejoin="round"/><ellipse cx="22" cy="-1" rx="6" ry="23" fill="${lite(C.amber)}" stroke="${OL}" stroke-width="1.600"/><rect x="-18" y="-9" width="13" height="18" rx="3" fill="${C.coral}" stroke="${OL}" stroke-width="1.600"/></g>`)),
    pad(...B, 164, 146, 'Board', at(-20, -34, 0, box(-44, -5, 0, 88, 10, 62, C.dark, { r: 4 }) + on('L', 0, 5, 0, txt('ready', 12, { y: -44, c: '#f0b391' }) + txt(s[7] === 'bảng' ? '[7]' : '[ ]', 21, { y: -17, c: '#f3e6db' }))) + at(52, 26, 0, hear ? pawn(C.sage) : ghost(pawn(C.stone), .55)), { hot: h('nghe') || h('7'), R: 1 }),
    pad(...X, 150, 84, 'Không ai nghe', '', { c: '#ecc9bb' })) + tag(196, -181, s.nghe, { c: hear ? 'fin' : 'idle' }),
    [1, 7, 8].map((n, i) => item(n, put[s[n]](s[n] === 'mất' ? n === 8 : i), s[n] === 'mất' ? ghost(card(n, C.stone), .75) : card(n, [C.lav, C.sage, C.peach][i])))]; };
SCENES['cau-noi-1'].vb = '-306 -196 612 400';

/* Bốn cặp đổi chỗ một đối một */
SCENES['cau-noi-3'] = () => { const L = [-128, -8], R = [128, 8], Y = [-81, -27, 27, 81], A = ['Future', 'sink', 'Subject', '@Published'], B = ['async', 'for await', 'AsyncStream', '@Observable'];
  return scene(pads(pad(...L, 138, 242, 'Combine', Y.map((y, i) => at(0, y, 0, key(A[i], C.stone, 110, 40))).join('')), pad(...R, 138, 242, 'Concurrency', Y.map((y, i) => at(0, y, 0, key(B[i], [C.peach, C.sage, C.amber, C.lav][i], 110, 40))).join(''), { hot: 1 })) +
    Y.map(y => arc(spot(L, 44, y - 8), spot(R, -50, y - 8), { cls: 'hot', up: 26 })).join(''), '-306 -200 612 400'); };

/* Vòng for kéo từng trang từ máy chủ về */
SCENES['cau-noi-5'] = (s, h) => { const S = [-176, -72], M = [14, 26], F = [180, -64], got = [1, 2].filter(n => s[n] === 'khách'), wait = /chờ/.test(s.for), stop = /dừng/.test(s.for);
  return [rod(S, M, { run: wait ? 1.8 : 0 }) + rod(M, F, { run: wait ? 1.8 : 0 }) + pads(
    pad(...S, 176, 120, 'Máy chủ', [1, 2, 3].map(i => slot(-104 + i * 52, 14, 40, 18)).join('') + at(-46, -32, 0, box(-34, -16, 0, 68, 32, 34, C.steel) + on('L', 0, 16, 0, `<circle cx="-22" cy="-22" r="3" fill="#8fd694"/><path d="M-12-22h32M-12-13h32" stroke="${OL}" stroke-width="2"/>`))),
    pad(...M, 132, 122, 'AsyncIterator', at(-8, -6, 0, tower('page', s.page, C.amber)), { hot: h('page') || wait }),
    pad(...F, 168, 136, 'for try await', slot(-34, 24, 40, 18) + slot(26, 24, 40, 18) + at(-30, -30, 0, stop ? ghost(pawn(C.coral)) : pawn(C.coral)) + at(30, -30, 0, zoom(.8, got.length ? bowl() : ghost(bowl(), .4))), { R: 1, hot: /thân/.test(s.for) })) +
    tag(190, -158, s.for, { c: stop ? 'fin' : wait ? 'idle' : 'act' }) + (stop ? tag(-212, 48, 'trang 3 vẫn nằm yên', { c: 'fin' }) : ''),
    [1, 2, 3].map(n => item(n, s[n] === 'kho' ? spot(S, -104 + n * 52, 14) : s[n] === 'đường' ? spot(M, 34, 42) : spot(F, n === 1 ? -34 : 26, 24), card(n, [C.coral, C.sage, C.lav][n - 1])))]; };
SCENES['cau-noi-5'].vb = '-306 -186 612 380';

/* Ba lỗi hay gặp khi lên Swift 6 */
SCENES['migration-2'] = () => { const A = [-160, -76], B = [152, -46], D = [-20, 104];
  return scene(pads(
    pad(...A, 150, 130, 'static var', at(0, -6, 0, zoom(.86, tower('tiền', 'VND', C.red))) + at(-50, 34, 0, zoom(.8, pawn(C.amber))) + at(52, -28, 0, zoom(.8, pawn(C.lav)))),
    pad(...B, 150, 130, 'Sending…', at(-34, 0, 0, ghost(crate('', C.amber), .35)) + at(38, 0, 0, crate('', C.amber))),
    pad(...D, 170, 124, 'Delegate cũ', at(-42, 0, 0, zoom(.95, bell())) + at(40, 0, 0, phone('', .78)))) +
    arc([112, -64], [196, -34], { cls: 'hot', up: 46 }) + arc([-52, 60], [18, 64], { cls: 'hot', up: 46 }) +
    tag(-52, -172, 'ai cũng sửa được', { n: 1 }) + tag(178, -138, 'gửi rồi vẫn dùng', { n: 2 }) + tag(206, 156, 'gọi từ thread nào?', { n: 3 }), '-306 -196 612 410'); };

/* 50 task giành 10 phần, đúng 10 task được */
SCENES['migration-4'] = () => { const A = [-184, -60], M = [80, -24], B = [110, 134]; let many = ''; for (let r = 0; r < 5; r++) for (let i = 0; i < 10; i++) many += at(-54 + i * 12, -44 + r * 22, 0, box(-4, -7, 0, 8, 14, 9, i < 2 ? C.sage : C.cream, { r: 1, sw: .9 }));
  return scene(arc([-150, -86], [62, -88], { cls: 'hot', up: 60 }) + arc([96, 10], [128, 100], { cls: 'hot', up: -10 }) + pads(
    pad(...A, 146, 130, '50 task', many),
    pad(...M, 150, 130, 'actor Pantry', yard(140, 120, at(0, 0, 0, zoom(.86, tower('stock', 0)))), { lawn, R: 1 }),
    pad(...B, 170, 90, 'served == 10', Array.from({ length: 10 }, (_, i) => at(-60 + i % 5 * 30, i < 5 ? -20 : 14, 0, bowl(undefined, .48))).join(''))) +
    tag(-196, -146, 'tạo cùng lúc trong group') + tag(232, 78, 'không bao giờ âm', { c: 'fin' }), '-310 -190 620 410'); };

/* Chồng lời gọi trong bản crash: rút từng dòng ra xem, từ trên xuống */
SCENES['doc-loi-4'] = s => { const T = [-140, 92], M = [186, -76], F = [['libdispatch', C.steel], ['libdispatch', C.steel], ['Swift', C.lav], ['QuanPho', C.coral], ['OldPlayer', C.amber]], hit = i => s.at.includes(i), side = (i, t, c) => tag(T[0] + 116 + pillW(t, {}) / 2, T[1] + 12 - (4 - i) * 26, t, { c });
  return [pads(
    pad(...T, 196, 148, 'Thread 4', [4, 3, 2, 1, 0].map(i => { const [t, c] = F[i], z = (4 - i) * 26, x = hit(i) ? 15 : 0, f = hit(i) ? c : lite(c, .62); return box(-66 + x, -40, z, 132, 80, 22, f, { r: 3 }) + word('L', x, 40, z + 6.5, `${i}  ${t}`, 14, { w: 118, c: inkOn(f) }); }).join(''), { hot: !s.at }),
    pad(...M, 146, 118, 'Main thread', at(-30, -20, 0, phone('', .8)) + at(30, 0, 0, ghost(clerk(), .4)), { R: 1 })) + (s.at > '2' ? arc([-14, 58], [146, -40], { cls: 'hot', up: 12 }) : '') +
    ({ '': tag(T[0], -86, 'một thread nền', { c: 'bad' }), '01': side(0, 'đúng chỗ không?', 'amber'), 2: side(2, 'Swift hỏi', 'amber'), 3: side(3, 'code của bạn', 'act') + tag(M[0], -176, 'đáng ra phải chạy ở đây', { c: 'fin' }), 4: side(4, 'ai đã gọi', 'act') + tag(M[0], -176, 'đáng ra phải chạy ở đây', { c: 'fin' }) })[s.at], []]; };
SCENES['doc-loi-4'].vb = '-306 -196 612 410';

/* Lệnh của app và tín hiệu của máy in xếp chung một hàng, actor xử lý lần lượt */
SCENES['executor-2'] = () => { const A = [-196, -78], B = [-186, 96], Q = [8, -4], P_ = [192, 74];
  return scene(rod(A, Q, { run: 2.6 }) + rod(B, Q, { run: 3.2 }) + rod(Q, P_, { run: 2 }) + pads(
    pad(...A, 136, 112, 'Màn hình', at(-30, -18, 0, phone('', .76)) + at(30, 2, 0, clerk())),
    pad(...B, 136, 112, 'Máy in cũ', at(-14, -10, 0, printer(1)) + at(46, 20, 0, zoom(.8, bell()))),
    pad(...Q, 214, 104, 'Hàng đợi may-in', at(0, 0, 0, belt(196)) + [['1', C.amber], ['2', C.sage], ['3', C.lav]].map(([t, c], i) => at(-52 + i * 48, 0, 28, card(t, c))).join(''), { hot: 1 }),
    pad(...P_, 138, 118, 'actor Printer', yard(126, 106, at(-14, -10, 0, zoom(.86, tower('waiting', 1)))), { lawn, R: 1 })) +
    tag(-176, -164, 'await printBill()', { c: 'act' }) + tag(-196, 14, 'pageDone()', { c: 'amber' }) + tag(200, -34, 'lần lượt từng việc', { c: 'fin' }), '-306 -196 612 404'); };

/* Ba cách làm quen thuộc của GCD, mỗi cách nối sang cách viết mới */
SCENES['tra-cuu-2'] = () => { const A = [-142, -62], B = [142, 66], Y = [-50, 0, 50], face = (list, c) => list.map((t, i) => at(0, Y[i], 0, key(t, Array.isArray(c) ? c[i] : c, 146, 38))).join('');
  return scene(pads(
    pad(...A, 172, 160, 'GCD', face(['main.async', 'serial queue', 'DispatchGroup'], C.stone)),
    pad(...B, 172, 160, 'Swift Concurrency', face(['@MainActor', 'actor', 'async let'], [C.peach, C.sage, C.amber]), { hot: 1 })) +
    Y.map((y, i) => arc(spot(A, 62, y), spot(B, -62, y), { cls: 'hot', up: 54 - i * 8 })).join('') +
    tag(-190, 108, 'bạn tự nhớ xếp hàng', { c: 'idle' }) + tag(196, -96, 'trình biên dịch nhắc', { c: 'fin' }), '-306 -196 612 410'); };

/* Ô ảnh hỏi loader trước, thiếu mới tải, hỏng thì thử lại */
SCENES['du-an-3'] = () => { const A = [-192, -76], L = [24, -58], R = [182, 56], N = [-44, 122];
  return scene(rod(A, L, { run: 2.4 }) + rod(L, R, { run: 2.8 }) + rod(R, N, { run: 2.8 }) + pads(
    pad(...A, 140, 120, 'DishPhoto', at(-34, -18, 0, frame(C.peach)) + at(4, 4, 0, frame(C.amber)) + at(42, 26, 0, frame(C.sage))),
    pad(...L, 164, 124, 'ImageLoader', yard(152, 112, at(-36, -8, 0, crate('phở', C.peach)) + at(16, 12, 0, crate('bún', C.amber)) + at(58, -24, 0, ghost(crate('', C.cream), .4))), { lawn, R: 1 }),
    pad(...R, 130, 110, 'withRetry', at(-2, 0, 0, zoom(.95, bell()))),
    pad(...N, 176, 104, 'fetchImage', at(0, -4, 0, mon([['GET pho.jpg', '#f0b391'], 'hết giờ…', ['GET pho.jpg', '#f0b391'], '200 OK'], 128, 78)))) +
    tag(-190, -170, 'ô ảnh xin một URL') + tag(66, -158, 'có rồi thì trả luôn', { c: 'fin' }) + tag(196, 152, 'hỏng thì chờ rồi gọi lại', { c: 'amber' }), '-306 -196 612 410'); };

/* Bậc thang phiên bản */
SCENES['tra-cuu-4'] = () => scene(pads(pad(0, 30, 404, 124, 'Phiên bản Swift', [['5.5', 'async/await', C.stone, card()], ['5.9', 'discarding', C.cream, ghost(card(), .5)], ['6.0', 'mode 6', C.amber, zoom(1.1, lock(0, C.coral))], ['6.2', '@concurrent', C.peach, zoom(.62, stove())], ['6.4', 'shield', C.coral, flag()]].map(([v, t, c, o], i) => { const h = 34 + i * 18; return at(-152 + i * 76, 0, 0, box(-37, -42, 0, 74, 84, h, c, { r: 4 }) + word('L', 0, 42, h - 18, v, 17) + word('L', 0, 42, h - 31, t, 10.8, { w: 68 }) + at(-6, -8, h, o)); }).join(''))), '-306 -210 612 420');

/* ---- Cảnh đi theo code: s là trạng thái ở khung đang xem, h(tên) cho biết giá trị đó vừa đổi ---- */

/* Một job đi từ nơi gọi, qua actor, executor, hàng đợi, rồi mới được chạy */
SCENES['executor-3'] = (s, h) => { const F = [-196, -66], A = [18, -86], E = [198, 24], Q = [-28, 112], j = s.job, me = { gọi: spot(F, 34, 26), hỏi: spot(A, 40, 40), nhận: spot(E, 26, 26), chờ: spot(Q, 38, 0), chạy: spot(A, 40, 40), xong: spot(F, 34, 26) }[j];
  return [rod(F, A, { c: /gọi|xong/.test(j) ? C.peach : C.stone }) + rod(A, E, { c: /hỏi|nhận/.test(j) ? C.peach : C.stone }) + rod(E, Q, { c: j === 'chờ' ? C.peach : C.stone }) + rod(Q, A, { c: j === 'chạy' ? C.peach : C.stone }) + pads(
    pad(...F, 132, 112, 'Nơi gọi', at(-28, -14, 0, /gọi|xong/.test(j) ? pawn(C.coral) : ghost(pawn(C.coral), .5)), { hot: /gọi|xong/.test(j) }),
    pad(...A, 160, 136, 'actor Printer', yard(148, 124, at(-26, -24, 0, zoom(.94, tower('pages', s.pages)))), { lawn, hot: /hỏi|chạy/.test(j) }),
    pad(...E, 132, 112, 'PrinterLine', at(-24, -14, 0, chef('', C.sage)), { hot: j === 'nhận', R: 1 }),
    pad(...Q, 206, 96, 'Hàng đợi may-in', at(0, 0, 0, belt(190)), { hot: j === 'chờ' })) +
    ({ gọi: tag(F[0], -146, 'tạm dừng', { c: 'idle' }), hỏi: tag(A[0] + 170, -158, 'executor của bạn là ai?', { c: 'amber' }), nhận: tag(E[0] - 8, -52, 'enqueue(job)', { c: 'act' }), chờ: tag(Q[0] + 128, 158, 'chờ tới lượt', { c: 'idle' }), chạy: tag(A[0] + 146, -158, 'code thật sự chạy', { c: 'act' }), xong: tag(F[0], -146, 'chạy tiếp', { c: 'fin' }) })[j],
    [item('job', j === 'chờ' ? [me[0], me[1] - 28] : me, card('job', j === 'xong' ? C.sage : C.amber))]]; };
SCENES['executor-3'].vb = '-316 -196 632 404';

/* Phiếu servePho đi từ thread này sang thread khác, lúc chờ thì nằm ngoài mọi thread */
SCENES['async-await-1'] = (s, h) => { const A = [-156, 84], B = [156, 84], F = [0, -86], on = k => /servePho/.test(s[k] || ''), busy = k => /bận/.test(s[k] || '');
  const th = (k, p, R) => pad(...p, 150, 132, k, at(-8, -40, 0, stove({ off: !on(k) && !busy(k), top: busy(k) ? C.sage : C.broth })) + at(46, -8, 0, on(k) || busy(k) ? chef('', on(k) ? C.coral : C.sage) : ghost(chef())) + (on(k) ? '' : at(28, -28, 0, say(-88, busy(k) ? 'bận việc khác' : 'rảnh', { c: 'idle' }))), { hot: on(k), R });
  const has = k => /có/.test(s[k] || ''), home = !on('Thread 1') && !on('Thread 2');
  return [pads(th('Thread 1', A), th('Thread 2', B, 1), pad(...F, 214, 118, 'servePho', slot(-66, -4, 40, 18) + slot(8, -8, 50, 44, 'broth') + slot(72, -8, 50, 44, 'noodles') + at(8, -8, 0, has('broth') ? pot() : '') + at(72, -8, 0, has('noodles') ? bowl() : ''), { hot: home })),
    [item('f', on('Thread 1') ? spot(A, -24, 36) : on('Thread 2') ? spot(B, -24, 36) : spot(F, -66, -4), card('', C.coral) + say(-56, s.servePho, { c: mood(s.servePho) }))]]; };
SCENES['async-await-1'].vb = '-300 -212 600 420';

/* Cha và hai con. Con ném lỗi, con kia nhận cờ huỷ, rồi lỗi mới đi lên */
SCENES['async-let-2'] = (s, h) => { const M = [0, -92], A = [-156, 74], B = [156, 74], bad = v => /lỗi/.test(v), flagged = /huỷ/.test(s.broth), end = v => /kết thúc/.test(v);
  return [rod(M, A, { run: end(s.broth) ? 0 : 2.6 }) + rod(M, B, { run: end(s.beef) || bad(s.beef) ? 0 : 2.6, c: bad(s.beef) ? C.red : C.peach }) + pads(
    pad(...M, 160, 124, 'serve()', at(-34, -8, 0, card('', C.coral)) + at(28, 6, 0, bad(s.serve) ? ghost(bowl()) + `<g transform="translate(0 -14)">${mark(0, 0)}</g>` : ghost(bowl(), .5)), { hot: h('serve') }),
    pad(...A, 146, 124, 'broth', at(-8, -10, 0, stove({ off: end(s.broth) })) + (flagged ? at(46, 6, 0, flag()) : ''), { hot: h('broth') }),
    pad(...B, 146, 124, 'beef', at(-8, -10, 0, box(-30, -24, 0, 60, 48, 7, '#d9b48a') + at(-4, 0, 7, /chưa/.test(s.beef) ? '' : box(-14, -10, 0, 28, 20, 9, bad(s.beef) || end(s.beef) ? '#a08b83' : '#c8604a'))), { hot: h('beef'), R: 1 })) +
    tag(0, -182, s.serve, { c: mood(s.serve) }) + tag(-160, -20, s.broth, { c: end(s.broth) ? 'idle' : mood(s.broth) }) + tag(150, -4, s.beef, { c: end(s.beef) ? 'idle' : mood(s.beef) }), []]; };
SCENES['async-let-2'].vb = '-300 -212 600 400';

/* Ba ảnh về theo thứ tự xong trước, thân group cộng dồn */
SCENES['task-group-1'] = (s, h) => { const M = [0, -84], N = ['Ảnh 3', 'Ảnh 1', 'Ảnh 2'], Q = [[-194, 60], [0, 112], [194, 60]], ok = k => /xong/.test(s[k]);
  return [Q.map((q, i) => rod(M, q, { run: ok(N[i]) ? 0 : 2 + i * .5 })).join('') + pads(
    pad(...M, 176, 140, 'withThrowingTaskGroup', at(-6, -8, 0, tower('total', /\d/.test(s.total) ? s.total : '-')), { hot: h('total') }),
    ...Q.map((q, i) => pad(...q, 116, 104, N[i], at(-4, -4, 0, zoom(1.1, ok(N[i]) ? frame([C.sage, C.coral, C.amber][i]) : ghost(frame(C.stone), .55))), { hot: h(N[i]), R: i === 2 }))) +
    Q.map(([x, y], i) => tag(x, y - 64, s[N[i]], { c: mood(s[N[i]]) })).join(''), []]; };
SCENES['task-group-1'].vb = '-306 -210 612 420';

/* Ảnh nào về thì vào đúng ô có tên mình */
SCENES['task-group-2'] = (s, h) => { const A = [-138, -44], B = [120, 66], done = n => s.images.includes(n + '.jpg'), col = [C.coral, C.amber, C.sage];
  return [arc([-90, -70], [100, 6], { cls: 'hot', up: 70 }) + pads(
    pad(...A, 176, 120, 'Đang tải', [0, 1, 2].map(i => slot(-52 + i * 52, -6, 42, 18)).join(''), { hot: h('Đang tải') }),
    pad(...B, 224, 138, 'images', [1, 2, 3].map((n, i) => slot(-68 + i * 68, -10, 54, 30, n + '.jpg')).join(''), { hot: h('images') })) + tag(120, -48, '[URL: Data]'),
    [3, 1, 2].map((n, i) => item('i' + n, done(n) ? spot(B, -68 + (n - 1) * 68, -8) : spot(A, -52 + i * 52, -4), zoom(1.1, frame(col[n - 1])) + (done(n) ? '' : say(-54, n, { c: 'idle' }))))]; };
SCENES['task-group-2'].vb = '-300 -180 600 380';

/* An và Bình lần lượt vào ô cửa; ai chờ thẻ thì ra ngoài */
SCENES['actor-2'] = (s, h) => { const M = [0, -70], W = [-170, 88], Q = [170, 88], inside = v => /kiểm tra|trừ|vào actor/.test(v), at_ = (v, i) => inside(v) ? spot(M, 66, 46) : /thẻ/.test(v) ? spot(W, i ? 30 : -14, 14) : /xong/.test(v) ? spot(Q, 20, -20) : spot(Q, -14, 14);
  return [pads(
    pad(...M, 214, 184, 'actor Shop', yard(200, 170, at(-44, -34, 0, tower('bowls', s.bowls, s.bowls < 0 ? C.red : C.peach, s.bowls < 0 ? '#ff9c86' : undefined))), { lawn, hot: h('bowls') }),
    pad(...W, 150, 116, 'chargeCard()', at(-36, -26, 0, box(-20, -14, 0, 40, 28, 26, C.dark) + on('L', 0, 14, 0, `<rect x="-14" y="-21" width="28" height="11" rx="2" fill="#a5cfd8"/>`))),
    pad(...Q, 150, 116, 'Bên ngoài', '', { R: 1 })),
    ['An', 'Bình'].map((n, i) => item(n, at_(s[n], i), pawn(i ? C.lav : C.amber, n) + say(-66 - (i && /thẻ/.test(s[n]) ? 32 : 0), s[n].replace('kiểm tra: ', '').replace('tạm dừng, ', ''), { c: mood(s[n]) })))]; };
SCENES['actor-2'].vb = '-300 -206 600 400';

/* Tay cầm đánh thức: từ task sang thư viện cũ, rồi về */
SCENES['continuation-2'] = (s, h) => { const A = [-146, 4], B = [146, 4], sleep = /tạm dừng/.test(s.Task), c = s.continuation, held = /giữ/.test(c), used = /dùng/.test(c);
  return [arc([-110, -40], [130, -40], { cls: held || used ? 'hot' : '', up: 80 }) + pads(
    pad(...A, 164, 144, 'Task', at(-34, -34, 0, sleep ? ghost(stove({ off: 1 }), .7) : stove()) + at(34, -14, 0, sleep ? ghost(chef()) : chef('', C.coral)), { hot: h('Task') }),
    pad(...B, 164, 144, 'LegacyGPS', at(-20, -20, 0, box(-24, -24, 0, 48, 48, 40, C.steel) + cyl(0, 0, 40, 4, 26, C.dark) + `<path d="M-15-76q15-16 30 0M-9-70q9-9 18 0" fill="none" stroke="${C.coral}" stroke-width="3" stroke-linecap="round"/>`) + (used ? at(46, 8, 0, `<path d="M0 0c-9-13-14-19-14-28a14 14 0 0 1 28 0c0 9-5 15-14 28z" fill="${C.coral}" stroke="${OL}" stroke-width="1.500"/><circle cy="-28" r="5" fill="#fff"/>`) : ''), { hot: held, R: 1 })) + tag(-146, -124, s.Task, { c: mood(s.Task) }),
    [item('c', held ? spot(B, 10, 40) : spot(A, 14, 40), (used ? ghost(bell(), .45) : bell()) + say(21, c, { c: used ? 'fin' : held ? 'amber' : 'act' }))]]; };
SCENES['continuation-2'].vb = '-300 -170 600 340';

/* Bốn module xếp chồng, khoá dần từ dưới lên */
SCENES['migration-1'] = (s, h) => { const L = ['Models', 'Networking', 'Features', 'App'], z = i => i * 50;
  return [pads(pad(-40, 116, 236, 196, 'Trình biên dịch Swift 6', L.map((n, i) => { const v = s[n], ok = /6/.test(v), w = 190 - i * 34, d = 150 - i * 26; return at(-8 - i * 3, -8 - i * 3, z(i), box(-w / 2, -d / 2, 0, w, d, 42, ok ? C.sage : /Main/.test(v) ? C.amber : C.cream, { r: 6 }) + word('L', 0, d / 2, 14, n, 15.5, { w: w - 14 }) + word('R', w / 2, 0, 14, ok ? 'mode 6' : 'mode 5', 12.5, { w: d - 12 })); }).join(''))) +
    L.map((n, i) => { const v = s[n]; return tag(196, 74 - i * 52, v === 'mode 5' ? 'còn cảnh báo' : v === 'mode 6' ? 'đã khoá' : v, { c: v === 'mode 5' ? 'idle' : v === 'mode 6' ? 'fin' : 'amber' }); }).join(''), []]; };
SCENES['migration-1'].vb = '-300 -190 600 456';

/* Closure rời MainActor, qua tay thư viện cũ rồi bị gọi ở thread nền */
SCENES['migration-3'] = (s, h) => { const A = [-120, -74], B = [170, -30], D = [-24, 106], c = s.closure, dead = /crash/.test(s.App);
  return [arc([-60, -100], [160, -70], { cls: 'hot', up: 50 }) + arc([170, 40], [40, 100], { cls: 'hot', up: -30 }) + pads(
    pad(...A, 176, 146, 'PlayerScreen (MainActor)', at(-36, -20, 0, phone(dead ? `<rect x="-19" y="-81" width="38" height="74" rx="4" fill="${C.red}"/><path d="M-9-53L9-35M9-53L-9-35" stroke="#fff" stroke-width="5" stroke-linecap="round"/>` : '')) + slot(34, 18, 66, 40), { hot: dead }),
    pad(...B, 144, 128, 'Thư viện cũ', at(-32, -32, 0, crate('SDK', C.steel, 46)) + slot(16, 26, 66, 38), { R: 1 }),
    pad(...D, 160, 116, 'Thread nền', at(-42, -20, 0, pawn('#a79c94')) + slot(26, 10, 66, 38), { hot: /nền/.test(c) && !dead })) + tag(-222, 28, 'biên dịch: cho qua', { c: 'fin' }),
    [item('c', /thuộc/.test(c) ? spot(A, 34, 18) : /giữ/.test(c) ? spot(B, 16, 26) : spot(D, 26, 10), key('closure', dead ? C.red : C.amber, 62, 36) + (dead ? say(44, 'không phải main thread', { c: 'bad' }) : ''))]]; };
SCENES['migration-3'].vb = '-306 -200 612 400';

/* Hai ô ảnh, một lượt tải */
SCENES['du-an-1'] = (s, h) => { const M = [0, -70], A = [-166, 92], B = [166, 92], e = s['entries[pho.jpg]'], P1 = s['Ô 1'], P2 = s['Ô 2'], inside = v => /trong|vào/.test(v), has = v => /có ảnh/.test(v);
  const cell = (k, p, R) => pad(...p, 146, 120, k, at(32, -32, 0, zoom(1.2, has(s[k]) ? frame(C.coral) : ghost(frame(C.stone), .55))), { hot: h(k), R });
  return [rod(M, A) + rod(M, B) + pads(
    pad(...M, 226, 178, 'actor ImageLoader', yard(212, 164, at(-34, -38, 0, board('pho.jpg', [[{ trống: '-', loading: '…', ready: 'ok' }[e], { trống: '#7a6b62', loading: '#a8631a', ready: '#4f9a5b' }[e]]], 88)) + at(-8, 34, 0, /ready/.test(e) ? zoom(1.15, frame(C.coral)) : /loading/.test(e) ? pot() : slot(0, 0, 40, 40))), { lawn, hot: h('entries[pho.jpg]') }),
    cell('Ô 1', A), cell('Ô 2', B, 1)) + tag(-118, -166, `entries: ${e}`, { c: mood(e) }) + tag(180, -150, `Số lần tải: ${s['Số lần tải']}`, { c: 'amber' }),
    [['1', P1, A], ['2', P2, B]].map(([n, v, p], i) => item(n, inside(v) ? spot(M, 66, 28) : spot(p, -32, 32), pawn(i ? C.lav : C.amber, n) + say(-62, v, { c: mood(v) })))]; };
SCENES['du-an-1'].vb = '-300 -200 600 400';
