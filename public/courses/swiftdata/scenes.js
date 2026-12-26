// Cảnh riêng của từng bước, vẽ bằng bộ hình trong lib/iso.js và lib/stage.js. Tên cảnh là <mã chương>-<bước>.
SCENES['bat-dau-1'] = SCENES['tra-cuu-1'] = INFO.cover;

/* Đồ vật của tiệm thuê truyện */
// một cuốn truyện dựng đứng, bìa có chữ
const comic = (s, c = C.coral, k = 1) => zoom(k, box(-19, -5, 0, 38, 10, 46, c, { r: 2 }) + on('L', 0, 5, 0, `<rect x="-14" y="-41" width="28" height="13" rx="2" fill="#fffaf5"/><path d="M-9-14h18M-9-8h11" stroke="${inkOn(c)}" stroke-width="2.200" stroke-linecap="round"/>` + txt(s, 10.5, { y: -31, w: 25 })));
// kệ sách nhìn từ gáy
const spines = (n, k = 1) => zoom(k, Array.from({ length: n }, (_, i) => at((i - (n - 1) / 2) * 15, 0, 0, box(-6, -12, 0, 12, 24, 32 + i * 7 % 4 * 4, HUE[i % 4], { r: 2 }))).join(''));
const rack = (n = 6, k = 1) => zoom(k, at(0, -24, 0, spines(n)) + at(0, 24, 0, spines(n)));
// phiếu thuê
const slip = (s, c = '#fffaf5') => box(-20, -2, 0, 40, 4, 40, c, { r: 2 }) + on('L', 0, 2, 0, txt(s, 11, { y: -25, w: 34, c: inkOn(c) }) + `<path d="M-13-16h26M-13-9h16" stroke="${OL}" stroke-width="1.800" stroke-linecap="round" opacity=".55"/>`);
const drum = (c = C.lav) => cyl(0, 0, 0, 27, 14, c) + cyl(0, 0, 15, 27, 14, c) + cyl(0, 0, 30, 27, 14, c);
const empty = slot(0, 0, 70, 44);
// lưới thẻ: mỗi thẻ [chữ, màu]
const grid = (xs, cols, w = 84, d = 38) => xs.map(([s, c], i) => { const r = Math.ceil(xs.length / cols), x = (i % cols - (cols - 1) / 2) * (w + 6), y = (Math.floor(i / cols) - (r - 1) / 2) * (d + 6); return s ? at(x, y, 0, key(s, c, w, d)) : slot(x, y, w, d); }).join('');

/* ---------- I. Nền tảng ---------- */
SCENES['bat-dau-3'] = () => scene(pads(pad(-60, -24, 230, 160, 'main.swift', at(-4, -24, 0, mon([['$ swiftc bai.swift -o bai', '#f0b391'], ['$ ./bai', '#f0b391'], '["Doraemon"]'], 200, 90)) + at(40, 52, 0, key('Chạy', C.sage, 66, 30))), pad(176, 100, 130, 110, 'App iOS', phone('', .9), { R: 1 })), VB);
still('bat-dau-4', [['iOS 17', at(-24, 0, 0, sign('@Model', C.amber)) + at(34, 26, 0, key('@Query', C.amber, 62, 28))], ['iOS 18', at(-10, -8, 0, sign('#Index', C.sage)) + at(20, 30, 0, key('History', C.sage, 74, 28))], ['iOS 26', sign('Kế thừa', C.lav)], ['iOS 27', at(-14, -8, 0, sign('sectionBy', C.coral)) + at(18, 30, 0, key('.codable', C.coral, 78, 28))]], { rods: [[0, 1], [1, 2], [2, 3]] });
const THREE = [C.coral, C.amber, C.sage];
stage('vi-sao-1', [['Bộ nhớ', s => s.ram.length ? s.ram.map((x, i) => at(-46 + i * 46, 0, 0, comic(x, THREE[i], .9))).join('') : empty, 'ram', { size: [190, 130] }], ['Đĩa', s => s.disk.map((x, i) => at(-46 + i * 46, 0, 0, comic(x, THREE[i], .9))).join(''), 'disk', { size: [190, 130] }]], { rods: s => s.read ? [[1, 0]] : [] });
stage('vi-sao-2', [['Model', s => comic('Conan', s.at === 0 ? C.coral : C.stone), 'at'], ['ModelContext', s => s.at >= 1 ? comic('Conan', s.at === 1 ? C.coral : C.amber) : empty, 'at'], ['ModelContainer', s => drum(s.at >= 2 ? C.sage : C.stone) + (s.at >= 2 ? at(0, 0, 44, comic('Conan', C.coral, .7)) : ''), 'at'], ['@Query', s => phone(s.at >= 3 ? '' : ' ', .95), 'at']], { rods: s => [[0, 1], [1, 2], [1, 3]].filter((_, i) => s.at > i).map(x => x) });
still('model-1', [['class Comic', ghost(comic('Conan', C.stone))], ['@Model', key('@Model', C.amber, 84, 44)], ['Lưu được', comic('Conan', C.coral) + at(44, 20, 0, mark(1, -20))]], { rods: [[0, 1], [1, 2]] });
still('model-3', [['comic.price = 7', comic('giá 7')], ['setValue', clerk() + at(48, 10, 0, sign('đã đổi', C.amber))], ['withMutation', phone('', .9)]], { rods: [[0, 1], [0, 2]] });
still('model-4', [['Vừa insert', at(-28, 0, 0, comic('Conan')) + at(36, 0, 0, sign('tạm', C.stone))], ['Sau save()', at(-28, 0, 0, comic('Conan')) + at(36, 0, 0, sign('#17', C.sage))], ['Mở lại app', at(-28, 0, 0, comic('Conan', C.amber)) + at(36, 0, 0, sign('#17', C.sage))]], { rods: [[0, 1], [1, 2]] });
stage('container-1', [['Tệp tiem.store', s => at(-30, 0, 0, drum(s.file === 'trống' ? C.stone : C.sage)) + at(44, 0, 0, s.file === 'trống' ? none('trống') : comic(s.file, C.coral, .9)), 'file', { size: [200, 140] }], [s => s.open === 2 ? 'Container thứ hai' : 'Container', s => s.open ? s.desk ? comic(s.desk, C.amber) : sign('đang mở', C.lav) : none('đóng'), 'open desk']], { rods: s => s.open ? [[1, 0]] : [] });
still('container-2', [['default.store', drum(C.sage)], ['default.store-wal', sign('mới ghi', C.amber)], ['default.store-shm', sign('tệp phụ', C.stone)]], { rods: [[1, 0], [0, 2, { c: C.stone }]] });
// bảng trong kho: hàng đầu là tên cột, s.hot là dòng vừa bị sửa
stage('container-3', [['Bảng ZCOMIC trong kho', s => [['Z_PK', 'ZTITLE', 'ZPRICE'], ...s.rows].map((r, i) => r.map((x, j) => at(-94 + j * 94, -48 + i * 46, 0, key(x, !i ? C.stone : s.hot === i && j === 2 ? C.coral : C.sage, 88, 38))).join('')).join(''), 'rows', { size: [310, 170] }]]);
still('container-4', [['.modelContainer(for:)', drum(C.lav)], ['Màn hình 1', phone('', .9)], ['Màn hình 2', phone('', .9)]], { rods: [[0, 1], [0, 2]] });
still('container-5', [['Result { … }', drum(C.lav)], ['.success', phone('', .9) + at(38, 20, 0, mark(1, -20))], ['.failure', phone(' ', .9) + at(46, 0, 0, sign('báo lỗi', C.amber))]], { rods: [[0, 1], [0, 2, { c: C.stone }]] });
still('container-6', [['Kho mới tinh', drum(C.stone) + at(52, 0, 0, sign('0', C.stone))], ['Lần mở đầu tiên', spines(3) + at(52, 18, 0, sign('+3', C.sage))], ['Những lần sau', spines(3)]], { rods: [[0, 1], [1, 2, { c: C.stone }]] });
stage('context-2', [['Context A', s => comic(`giá ${s.a}`, s.a === s.disk ? C.sage : C.coral), 'a'], ['Kho', s => drum(C.lav) + at(0, 0, 44, sign(`giá ${s.disk}`, C.sage)), 'disk'], ['Context B', s => s.b ? comic(`giá ${s.b}`, C.amber) : empty, 'b']], { rods: s => [[0, 1], ...(s.b ? [[1, 2]] : [])] });
still('context-3', [['delete', ghost(comic('Dora', C.coral))], ['save()', sign('mất hẳn', C.red)], ['rollback()', comic('Dora', C.sage)]], { rods: [[0, 1], [0, 2]] });
still('context-5', [['Khách vừa trả tiền', at(-24, 0, 0, pawn(C.coral, 'An')) + at(34, 0, 0, sign('20 nghìn', C.amber))], ['save() được', drum(C.sage) + at(46, 20, 0, mark(1, -20))], ['save() hỏng', phone(' ', .9) + at(46, 0, 0, sign('báo lỗi', C.red))]], { rods: [[0, 1], [0, 2, { c: C.stone }]] });
still('context-6', [['stock -= 1', sign('còn 2', C.coral)], ['insert(Rental)', slip('Conan', C.amber)], ['Lưu một lần', drum(C.sage) + at(46, 20, 0, mark(1, -20))]], { rods: [[0, 2], [1, 2]] });

/* ---------- II. Tìm dữ liệu ---------- */
still('fetch-1', [['FetchDescriptor', at(-30, 0, 0, slip('giá < 5', C.amber)) + at(34, 0, 0, slip('A tới Z', C.lav))], ['Kho', rack(6, .9)], ['Kết quả', at(-46, 0, 0, comic('Dora', C.coral, .85)) + at(0, 0, 0, comic('Dragon', C.amber, .85)) + at(46, 0, 0, comic('Tý', C.sage, .85))]], { rods: [[0, 1], [1, 2]] });
stage('fetch-2', [['Kết quả, trên xuống', s => s.r.map((x, i) => at(0, -66 + i * 44, 0, key(x, HUE[+x[0] % 4], 130, 36))).join(''), 'r', { size: [190, 210] }]]);
still('fetch-3', [['persistentModelID', sign('#17', C.amber)], ['Còn: một cuốn', comic('Conan')], ['Đã xoá: mảng rỗng', none('[ ]')]], { rods: [[0, 1], [0, 2, { c: C.stone }]] });
const SHELF = ['Dora 3', 'Conan 5', 'Tý 2', 'Kinda 5', 'Dragon 4'], LEFT = ['còn 4', 'hết', 'còn 6', 'còn 1', 'còn 2'];
stage('predicate-1', [['Trong kho', s => grid(SHELF.map((x, i) => [x, s.on[i] ? C.coral : C.cream]), 2, 84, 36), 'on', { size: [210, 170] }], ['Được mang ra', s => grid(SHELF.map((x, i) => [`${x.split(' ')[0]}: ${LEFT[i]}`, C.sage]).filter((_, i) => s.on[i]), 1, 118, 36), 'on', { size: [160, 170] }]], { rods: [[0, 1]] });
still('predicate-2', [['Gõ: tham tu', slip('tham tu', C.amber)], ['contains', none('không có')], ['localizedStandard…', comic('Thám tử', C.sage)]], { rods: [[0, 1, { c: C.stone }], [0, 2]] });
still('predicate-3', [['note == nil', pawn(C.sage, 'An')], ['note có “trễ”', pawn(C.coral, 'Bình') + at(44, 0, 0, slip('trả trễ', C.amber))]]);
// ba ngày nằm cạnh nhau, hai mốc today và tomorrow đứng ở ranh giới. on: phiếu nào khớp điều kiện
SCENES['predicate-5'] = (s, h) => [pads(...[['Hôm qua', 'Conan', '19 giờ'], ['Hôm nay', 'Shin', '9 giờ'], ['Ngày mai', 'Dora', '9 giờ']].map(([day, x, t], i) => pad(-198 + i * 198, 24, 116, 92, day, at(0, -21, 0, key(x, s.on[i] ? C.coral : '#fffaf5', 80, 34)) + at(0, 21, 0, key(t, s.on[i] ? C.coral : C.stone, 80, 34)), { hot: s.on[i] && h('on') })))
  + tag(-99, -112, 'today', { to: 84, c: 'amber' }) + tag(99, -112, 'tomorrow', { to: 84, c: 'amber' }), []];
SCENES['predicate-5'].vb = VB;
still('predicate-6', [['cheap', slip('giá < 4', C.amber)], ['found', slip('dora', C.lav)], ['both', comic('Dora', C.sage)]], { rods: [[0, 2], [1, 2]] });
stage('vua-du-1', [['Kho: 10.000 cuốn', rack(7, .95)], ['Object lên bộ nhớ', s => sign(s.n, C[s.c]), 'n']], { rods: [[0, 1]] });
const BYNAME = ['Conan', 'Dora', 'Dragon', 'Kinda', 'Tý'];
stage('vua-du-2', [['Kho, xếp theo tên', s => row(BYNAME, BYNAME.map((_, i) => s.from >= 0 && i >= s.from && i < s.from + 2 ? C.coral : i < s.from ? C.sage : C.cream), 52), 'from', { size: [286, 96] }]], { over: s => s.from < 0 ? (s.limit ? tag(0, -110, 'fetchLimit = 2', { c: 'amber' }) : '') : tag(0, -110, `fetchOffset = ${s.from}`, { c: 'act' }) });
still('vua-du-3', [['fetch thường', grid([['tên', C.coral], ['giá', C.coral], ['bìa', C.coral]], 3, 38, 36)], ['propertiesToFetch', grid([['tên', C.sage], [''], ['']], 3, 38, 36)], ['fetchIdentifiers', grid([['#1', C.amber], ['#2', C.amber], ['#3', C.amber]], 3, 38, 36)]]);
still('vua-du-4', [['Kho: 10.000 dòng', rack(7, .95)], ['Đang giữ một lô', spines(3)], ['Lô đã xong', ghost(spines(3))]], { rods: [[0, 1], [1, 2, { c: C.stone }]] });

/* ---------- III. Dùng với SwiftUI ---------- */
const screen = (xs, c = C.sage, w = 130) => xs.map((x, i) => at(0, (i - (xs.length - 1) / 2) * 38, 0, key(x, Array.isArray(c) ? c[i] : c, w, 32))).join('');
still('query-2', [['Còn hàng, đắt trước', screen(['Kinda 5', 'Dragon 4', 'Dora 3'])], ['Giá, rồi tên', screen(['Tý 2', 'Dora 3', 'Dragon 4'], C.amber)], ['Ba cuốn rẻ nhất', screen(['Tý 2', 'Dora 3', 'Dragon 4'], C.lav)]]);
stage('query-3', [['Danh sách', s => screen(s.r, [C.sage, C.stone, C.red][s.e || 0], 170), 'r', { size: [230, 170] }]]);
still('query-dong-1', [['@State search', sign('"conan"', C.amber)], ['@Query filter', at(-10, 0, 0, ghost(slip('lọc', C.lav))) + at(36, 24, 0, mark(0, -20))]], { rods: [[0, 1, { c: C.stone }]] });
stage('query-dong-3', [['Màn hình', s => { const rows = s.g.flatMap(([t, xs]) => [[t, C.stone], ...xs.map(x => [x, C.sage])]); return rows.map(([x, c], i) => at(c === C.stone ? -14 : 10, (i - (rows.length - 1) / 2) * 32, 0, key(x, c, 130, 27))).join(''); }, 'g', { size: [210, 250] }]]);
stage('sua-1', [['TextField', s => slip(s.f, C.amber), 'f'], ['Comic', s => comic(s.m, C.coral), 'm'], ['Danh sách', s => screen([s.l, 'Shin']), 'l']], { rods: [[0, 1], [1, 2]] });
still('sua-2', [['@State', slip('nháp', C.amber)], ['Huỷ', none('bỏ')], ['Lưu', comic('Shin', C.sage)]], { rods: [[0, 1, { c: C.stone }], [0, 2]] });
stage('sua-3', [['Comic trong context', s => comic(s.l, C.sage), 'l'], ['@State trong form', s => s.d ? slip(s.d, C.amber) : none('đã bỏ'), 'd'], ['Danh sách', s => screen([s.l, 'Shin']), 'l']], { rods: s => [[0, 2], ...(s.d ? [[0, 1]] : [])] });
still('sua-4', [['Danh sách', screen(['Conan', 'Dora', 'Shin'], [C.sage, C.coral, C.sage])], ['Vị trí', sign('1', C.amber)], ['delete(comics[1])', ghost(comic('Dora'))]], { rods: [[0, 1], [1, 2]] });
// p: màn hình còn mở, x: app dừng, k: màn hình chỉ giữ mã, d: dòng còn trong kho
stage('sua-5', [['Màn hình chi tiết', s => !s.p ? none('đã đóng') : at(-20, 0, 0, phone(s.x ? ' ' : '', .9)) + (s.x ? at(34, 14, 0, sign('dừng', C.red)) : at(38, 14, 0, sign('không còn', C.amber))), 'p x k', { size: [190, 138] }], ['Kho', s => at(-24, 0, 0, drum(C.stone)) + at(38, 8, 0, s.d ? comic('Conan') : ghost(comic('Conan'))), 'd']], { rods: s => s.p ? [[0, 1, s.k ? { run: 2.4 } : { c: C.stone }]] : [] });
still('sua-6', [['Lúc đầu', sign('giá 5', C.sage)], ['Sửa', sign('giá 7', C.coral)], ['undo()', sign('giá 5', C.sage)], ['redo()', sign('giá 7', C.coral)]], { rods: [[0, 1], [1, 2], [2, 3]] });
stage('xem-truoc-1', [['Container', s => s.a ? drum(C.lav) : s.m ? at(0, 0, 0, chip('RAM')) : none('không có'), 'a m'], ['ShopView', s => s.r.length ? screen(s.r) : empty, 'r']], { rods: s => s.a || s.m ? [[0, 1]] : [] });
still('xem-truoc-2', [['Sample.container', at(-24, 0, 0, chip('RAM')) + at(40, 0, 0, spines(3))], ['Preview 1', phone('', .9)], ['Preview 2', phone('', .9)]], { rods: [[0, 1], [0, 2]] });
still('xem-truoc-3', [['makeSharedContext', sign('một lần', C.amber)], ['traits: .shop', key('.shop', C.lav, 70, 40)], ['#Preview', phone('', .9)]], { rods: [[0, 1], [1, 2]] });

/* ---------- IV. Thiết kế model ---------- */
const slips = xs => xs.length ? xs.map((x, i) => at((i - (xs.length - 1) / 2) * 46, 0, 0, slip(x))).join('') : empty;
SCENES['quan-he-1'] = s => [plan([['Khách An', () => pawn(C.coral, 'An') + (s.a.length ? at(44, 0, 0, sign('1 phiếu', C.sage)) : ''), 'a'], ['Phiếu “Conan”', slip('Conan', C.amber)], ['Khách Bình', () => pawn(C.lav, 'Bình') + (s.c ? at(44, 0, 0, sign('1 phiếu', C.sage)) : '')]], { rods: s.a.length ? [[0, 1]] : s.c ? [[1, 2]] : [] }, s, () => false), []];
SCENES['quan-he-1'].vb = VB;
still('quan-he-2', [['Khách An', pawn(C.coral, 'An') + at(44, 0, 0, sign('0', C.red))], ['Phiếu “Conan”', slip('của An', C.amber)]], { rods: [[1, 0, { c: C.stone }]] });
stage('quan-he-3', [['conan.volumes', s => row(s.r, s.k ? C.sage : C.amber, 52), 'r', { size: [250, 110] }]]);
still('quan-he-4', [['Conan', comic('Conan')], ['Trinh thám', key('Trinh thám', C.lav, 92, 40)], ['Shin', comic('Shin', C.amber)], ['Hài', key('Hài', C.sage, 70, 40)]], { rods: [[0, 1], [0, 3], [2, 3]] });
// a: 1 là bìa của Conan, 2 là còn trong kho nhưng đã bị gỡ ra, 0 là đã xoá
stage('quan-he-5', [['Comic', comic('Conan')], [s => s.a === 2 ? 'Bìa A, không của ai' : 'Bìa A', s => s.a ? sign('ảnh A', s.a === 1 ? C.amber : C.stone) : none('đã xoá'), 'a'], ['Bìa B', s => s.b ? sign('ảnh B', C.sage) : empty, 'b']], { rods: s => [...(s.a === 1 ? [[0, 1]] : []), ...(s.b ? [[0, 2]] : [])] });
still('quan-he-6', [['rentals.count > 1', at(-36, 0, 0, pawn(C.lav, 'Bình')) + at(26, 0, 0, slips(['Conan', 'Shin']))], ['days > 7', slip('9 ngày', C.coral)], ['customer?.name', at(0, 0, 0, sign('Bình', C.lav))]], { rods: [[0, 1], [0, 2]] });
const three = ['Conan', 'Shin', 'Dora'];
stage('quan-he-7', [['Danh sách 50 khách', phone('', .95)], ['Số lần hỏi kho', s => sign(s.q, s.q > 9 ? C.red : C.sage), 'q'], ['Kho', drum(C.lav)]], { rods: [[0, 1], [1, 2]] });
stage('xoa-1', [['Khách', s => s.c ? pawn(C.coral, 'An') : ghost(pawn(C.stone, 'An')), 'c'], ['Phiếu', s => s.r ? slips(three.slice(0, s.r)) : empty, 'r', { size: [190, 130] }]], { rods: s => s.t ? [[0, 1]] : [] });
stage('xoa-2', [['Khách', s => s.c ? pawn(C.coral, 'An') : ghost(pawn(C.stone, 'An')), 'c'], ['Phiếu', s => slips(three.slice(0, s.r)), 'r']], { rods: s => s.c && s.r ? [[0, 1]] : [] });
stage('xoa-4', [['Khách', s => s.c ? pawn(C.coral, 'An') : ghost(pawn(C.stone, 'An')), 'c'], ['Phiếu', s => (s.r.length ? s.r.map((x, i) => at((i - (s.r.length - 1) / 2) * 52, 0, 0, slip(x, x === 'Conan' ? C.amber : C.cream))).join('') : empty) + (s.no ? at(0, 34, 0, mark(0, -14)) : ''), 'r no', { size: [190, 130] }]], { rods: s => s.t ? [[0, 1]] : [] });
still('xoa-3', [['Muốn xoá An', pawn(C.coral, 'An')], ['Còn phiếu?', slip('1 phiếu', C.amber)], ['Báo người dùng', at(-6, 0, 0, sign('chưa trả', C.red))]], { rods: [[0, 1], [1, 2]] });
// r: chữ nằm trong kho, hit: dòng nào khớp, k: chữ đem đi tìm
stage('kieu-luu-2', [['Tìm chữ', s => slip(s.k || s.r[0], C.lav), 'k r'], ['Cột condition', s => s.r.map((x, i) => at(0, (i - 1) * 38, 0, key(x, s.hit[i] ? C.sage : C.stone, 90, 32))).join(''), 'r hit', { size: [140, 140] }], ['Tìm thấy', s => { const n = s.hit.filter(Boolean).length; return sign(`${n} cuốn`, n === 3 ? C.sage : C.red); }, 'hit']], { rods: [[0, 1], [1, 2]] });
still('kieu-luu-3', [['spot: Spot', at(-34, 0, 0, comic('Conan')) + at(36, 0, 0, sign('kệ 2', C.lav))], ['Trong kho: từng cột', grid([['title', C.coral], ['shelf', C.lav], ['floor', C.lav]], 3, 50, 40)]], { rods: [[0, 1]] });
still('kieu-luu-4', [['Kiểu của bạn', grid([['shelf', C.lav], ['floor', C.lav]], 2, 54, 40)], ['@Attribute(.codable)', crate(undefined, C.stone)]]);
stage('kieu-luu-5', [['Tệp kho', s => drum(s.d > 9 ? C.red : C.sage) + at(56, 0, 0, sign(`${s.d} MB`, s.d > 9 ? C.red : C.sage)), 'd', { size: [190, 130] }], ['Tệp ảnh bên cạnh', s => s.o ? grid([['jpg', C.amber], ['jpg', C.amber], ['jpg', C.amber], ['jpg', C.amber]], 2, 54, 40) : empty, 'o']], { rods: s => s.o ? [[0, 1]] : [] });
still('kieu-luu-6', [['@Attribute(…)', key('.unique', C.amber, 74, 40)], ['var code: String', comic('D1')], ['Kho', drum(C.sage)], ['iCloud', drum(C.lav)]], { rods: [[0, 1], [1, 2], [1, 3]] });
stage('duy-nhat-1', [['ModelContext', s => at(s.b ? -30 : 0, 0, 0, comic(`giá ${s.a}`, C.amber)) + (s.b ? at(30, 0, 0, comic(`giá ${s.b}`, C.coral)) : ''), 'a b'], ['Kho: mã 978-1', s => comic(`giá ${s.d}`, C.sage), 'd']], { rods: [[0, 1]] });
still('duy-nhat-2', [['Conan, tập 1', comic('tập 1')], ['Conan, tập 2', comic('tập 2', C.amber)], ['Conan, tập 1 nữa', ghost(comic('tập 1')) + at(38, 22, 0, mark(0, -20))]], { rods: [[2, 0, { c: C.stone }]] });
stage('duy-nhat-3', [['Kho', rack(7, .95)], ['Số cuốn phải xem', s => sign(s.n, C[s.c]), 'n']], { rods: [[0, 1]] });
stage('ke-thua-1', [['Book', s => (s.on[0] ? x => x : ghost)(comic('Conan', C.coral)), 'on'], ['Game', s => (s.on[1] ? x => x : ghost)(crate(undefined, C.lav)), 'on'], ['Item', s => (s.on[2] ? x => x : ghost)(sign('Báo cũ', C.sage)), 'on']]);
still('ke-thua-2', [['$0 is Game', crate(undefined, C.lav)], ['players > 3', at(-30, 0, 0, crate(undefined, C.lav)) + at(40, 0, 0, sign('4 người', C.sage))]], { rods: [[0, 1]] });

/* ---------- V. Chạy nền và nâng cấp ---------- */
still('model-actor-2', [['ModelContainer', drum(C.lav)], ['mainContext', phone('', .9)], ['actor Warehouse', clerk() + at(44, 0, 0, key('context', C.amber, 62, 34))]], { rods: [[0, 1], [0, 2]] });
stage('model-actor-3', [['Main thread', s => phone('', .8) + (s.m ? at(50, 0, 0, sign('nhập', C.red)) : at(46, 0, 0, mark(1, -20))), 'm'], ['Thread khác', s => s.m ? empty : clerk() + at(46, 0, 0, sign('nhập', C.sage)), 'm']]);
stage('model-actor-4', [['Màn hình', s => comic(s.m, C.sage) + (s.back ? at(46, 0, 0, slip('info', C.amber)) : ''), 'm back'], ['actor Warehouse', s => s.w ? comic(s.w, C.coral) : s.go ? sign('mã #17', C.amber) : clerk(), 'w go']], { rods: s => s.go || s.back ? [[0, 1]] : [] });
stage('model-actor-5', [['Kho', s => drum(C.lav) + at(0, 0, 44, sign(s.d, C.sage)), 'd'], ['Context màn hình (A)', s => sign(s.a, s.a === s.d ? C.sage : C.amber), 'a'], ['Context chạy nền (B)', s => sign(s.b, s.b === s.d ? C.sage : C.coral), 'b']], { rods: [[1, 0], [2, 0]] });
still('model-actor-6', [['actor Warehouse', clerk()], ['clean, mặc định', sign('main', C.stone) + at(64, 0, 0, mark(0, -20))], ['nonisolated clean', sign('gọi được', C.sage) + at(74, 0, 0, mark(1, -20))]], { rods: [[0, 2]] });
const k = n => String(n).replace(/(\d)(?=(\d{3})+$)/g, '$1.');
stage('nhap-lon-1', [['Object trong bộ nhớ', s => sign(k(s.m), s.m > 999 ? C.red : C.sage), 'm'], ['Số lần ghi', s => sign(k(s.t), s.t > 999 ? C.red : C.sage), 't']], { rods: [[0, 1]] });
stage('nhap-lon-2', [['Chưa nhập', s => s.left ? spines(s.left) : empty, 'left'], ['Context của lô', s => s.ctx ? spines(s.ctx) : none('trống'), 'ctx'], ['Kho', s => s.db ? spines(s.db) : empty, 'db']], { rods: [[0, 1], [1, 2]] });
still('nhap-lon-3', [['Tệp nhập', grid([['1', C.amber], ['2', C.amber], ['3', C.amber]], 3, 40, 40)], ['Lần 1', spines(3)], ['Lần 2', spines(3) + at(48, 18, 0, sign('vẫn 3', C.sage))]], { rods: [[0, 1], [0, 2]] });
still('tu-server-1', [['JSON của server', mon([['{"code": "D1",', '#f0b391'], ' "name": "Dora"}'], 134, 60)], ['ComicDTO', slip('D1', C.amber)], ['@Model Comic', comic('Dora')]], { rods: [[0, 1], [1, 2]] });
// db: [chữ, có ghi chú không]; sv: danh sách của server chưa xử lý; old: những cuốn chưa được nhắc tới
stage('tu-server-2', [['Danh sách mới', s => s.sv.length ? screen(s.sv, C.lav, 96) : none('hết'), 'sv'], ['Kho', s => s.db.map(([x, note], i) => at(-20, (i - (s.db.length - 1) / 2) * 38, 0, key(x, C.sage, 90, 32)) + (note ? at(56, (i - (s.db.length - 1) / 2) * 38, 0, key('ghi chú', C.amber, 58, 26)) : '')).join(''), 'db'], ['old: chưa nhắc tới', s => s.old?.length ? screen(s.old, C.stone, 90) : none(s.old ? 'trống' : ' '), 'old']], { rods: [[0, 1], [1, 2, { c: C.stone }]] });
still('doi-cau-truc-2', [['Kho bản 1', grid([['title', C.amber]], 1, 64, 40)], ['Kho bản 2', grid([['title', C.amber], ['shelf: A', C.sage]], 2, 70, 40)]], { rods: [[0, 1]] });
stage('doi-cau-truc-3', [['Cột title', s => s.n ? ghost(sign(s.o, C.stone)) : sign(s.o, C.amber), 'o n'], ['Cột name', s => s.n ? sign(s.n, s.k ? C.sage : C.red) : empty, 'n']], { rods: s => s.n ? [[0, 1, s.k ? { run: 2 } : { c: C.stone }]] : [] });
still('doi-cau-truc-4', [['Dòng cũ', grid([['Conan', C.amber], ['?', C.red]], 2, 66, 40)], ['Mở kho', drum(C.stone) + at(44, 24, 0, mark(0, -20))]], { rods: [[0, 1, { c: C.stone }]] });
stage('tu-chuyen-doi-1', [['V1', s => s.at === 0 ? drum(C.coral) : ghost(drum(C.stone)), 'at'], ['V2', s => s.at === 1 ? drum(C.coral) : s.at < 1 ? drum(C.amber) : ghost(drum(C.stone)), 'at'], ['V3', s => drum(C.sage), 'at']], { rods: s => [[0, 1], [1, 2]].slice(s.at) });
stage('tu-chuyen-doi-2', [[s => `Kho, bản ${s.v}`, s => s.r ? grid(s.r.map((x, i) => [x, s.v > 1 ? C.sage : /Conan/.test(x) ? C.coral : C.amber]), s.r.length, 74, 44) : drum(C.stone), 'r v', { size: [280, 120] }]]);
still('tu-chuyen-doi-3', [['V1.Comic', ghost(comic('cũ', C.stone))], ['V2.Comic', comic('mới', C.sage)], ['typealias Comic', sign('Comic', C.amber)]], { rods: [[0, 1], [1, 2]] });
still('tu-chuyen-doi-4', [['Kho trên máy người dùng', grid([['title', C.amber], ['note', C.amber]], 2, 62, 40)], ['V1 chép thiếu', grid([['title', C.amber], ['']], 2, 62, 40) + at(0, 40, 0, mark(0, -14))], ['V1 chép đủ', grid([['title', C.amber], ['note', C.amber]], 2, 62, 40) + at(0, 40, 0, mark(1, -14))]], { rods: [[0, 1, { c: C.stone }], [0, 2]] });
stage('lich-su-1', [['Lịch sử', s => row(Array.from({ length: 5 }, (_, i) => i < (s.all || 3) ? String(i + 1) : ''), Array.from({ length: 5 }, (_, i) => i >= (s.all || 3) ? '#fffaf5' : i < s.from ? C.stone : i < s.to ? C.sage : C.coral), 50), 'from to all', { size: [286, 100] }]], { over: s => tag(0, -110, s.from ? 'token = 3' : 'chưa có token', { c: 'amber' }) });
still('lich-su-2', [['insert', comic('Conan', C.sage)], ['update', comic('giá 6', C.amber)], ['delete', ghost(comic('Conan', C.stone)) + at(46, 10, 0, slip('Conan', C.lav))]], { rods: [[0, 1], [1, 2]] });
still('lich-su-3', [['Lần 1', sign('1', C.sage)], ['Lần 2', sign('2, 3', C.coral)], ['Lần 3', none('không có')]], { rods: [[0, 1], [1, 2]] });
still('lich-su-4', [['Trước khi dọn', row(['1', '2', '3'], [C.stone, C.stone, C.sage])], ['Sau khi dọn', slot(-46, 0, 40, 40) + slot(0, 0, 40, 40) + at(46, 0, 0, key('3', C.sage, 40, 40))], ['Token cũ, trỏ vào lần 1', sign('hết hạn', C.red)]], { rods: [[0, 1], [2, 1, { c: C.stone }]] });
still('theo-doi-2', [['ResultsObserver', screen(['Conan 2', 'Shin 5'])], ['Closure', sign('tính lại', C.amber)], ['stats.stock', sign('7', C.lav)]], { rods: [[0, 1], [1, 2]] });
still('theo-doi-3', [['Có người lưu', drum(C.sage) + at(46, 14, 0, sign('save()', C.amber))], ['results đổi', screen(['Conan', 'Shin'])], ['updateProperties()', phone('', .9)]], { rods: [[0, 1], [1, 2]] });
stage('theo-doi-4', [['Widget', s => phone('', .8), ''], ['Lịch sử', s => row(['1', '2', s.n ? '3' : ''], [C.stone, C.stone, s.n ? C.coral : '#fffaf5'], 46), 'n'], ['eventCounter', s => sign(s.n, s.n ? C.coral : C.sage) + (s.r ? at(44, 14, 0, mark(1, -20)) : ''), 'n r']], { rods: s => s.n ? [[0, 1], [1, 2]] : [] });

/* ---------- VI. Theo dõi và đồng bộ, VII. Làm app thật ---------- */
still('theo-doi-5', [['context.save()', drum(C.sage)], ['didSave', sign('vừa lưu xong', C.amber)], ['View model fetch lại', sign('còn 2 cuốn', C.lav)]], { rods: [[0, 1], [1, 2]] });
stage('widget-1', [['App Group', s => s.g ? drum(C.sage) : none('chưa có'), 'g'], ['App', s => phone('', .9) + (s.g ? '' : at(46, 14, 0, zoom(.6, drum(C.amber)))), 'g'], ['Widget', s => s.g ? key('3 phiếu', C.lav, 78, 62) : none('trống'), 'g']], { rods: s => s.g ? [[0, 1], [0, 2]] : [] });
still('widget-2', [['Kho chung', drum(C.sage)], ['TimelineProvider', clerk() + at(44, 0, 0, sign('fetch', C.amber))], ['Widget', key('3 phiếu', C.lav, 78, 62)]], { rods: [[0, 1], [1, 2]] });
still('widget-4', [['Nút “Đã trả”', key('Đã trả', C.lav, 78, 50)], ['perform()', clerk() + at(46, 0, 0, sign('save()', C.amber))], ['Kho chung', drum(C.sage)], ['@Query trong app', phone('', .9)]], { rods: [[0, 1], [1, 2], [2, 3]] });
stage('icloud-1', [['iCloud riêng', s => s.c ? comic('Shin', C.sage) : empty, 'c'], ['iPhone', s => phone('', .85) + (s.p ? at(44, 10, 0, comic('Shin', C.coral, .8)) : ''), 'p'], ['iPad', s => phone(s.i ? '' : ' ', 1.05) + (s.i ? at(46, 10, 0, comic('Shin', C.sage, .8)) : ''), 'i']], { rods: s => [...(s.c ? [[0, 1]] : []), ...(s.i ? [[0, 2]] : [])] });
still('icloud-2', [['iCloud: CloudKit', key('bật', C.sage, 56, 44)], ['Remote notifications', key('bật', C.sage, 56, 44)], ['Comic', drum(C.lav) + at(46, 10, 0, sign('.automatic', C.sage))], ['Draft', drum(C.stone) + at(46, 10, 0, sign('.none', C.stone))]], { rods: [[0, 2], [1, 2]] });
still('icloud-4', [['Bản từ iPhone', comic('Conan', C.coral) + at(44, 14, 0, sign('cũ hơn', C.sage))], ['Bản từ iPad', ghost(comic('Conan', C.stone)) + at(46, 14, 0, slip('ghi chú', C.amber))], ['Giữ lại', comic('Conan', C.sage) + at(46, 14, 0, slip('ghi chú', C.amber))]], { rods: [[0, 2], [1, 2, { c: C.stone }]] });
still('icloud-5', [['Model trong code', slip('title, note', C.amber)], ['Chỉ thử vài cuốn', grid([['title', C.sage], ['']], 2, 62, 40) + at(0, 40, 0, mark(0, -14))], ['uploadSchema', grid([['title', C.sage], ['note', C.sage]], 2, 62, 40) + at(0, 40, 0, mark(1, -14))]], { rods: [[0, 1, { c: C.stone }], [0, 2]] });
still('icloud-6', [['Bắt đầu một lượt', sign('Đang đồng bộ…', C.amber)], ['Xong', sign('Đã đồng bộ', C.sage)], ['Hỏng', sign('iCloud đầy', C.red)]], { rods: [[0, 1], [0, 2, { c: C.stone }]] });
still('icloud-7', [['Development', drum(C.amber)], ['Production', drum(C.sage)]], { rods: [[0, 1]], over: () => tag(0, -120, 'Deploy Schema Changes', { c: 'act' }) });
still('kho-rieng-2', [['@Model và @Query', at(-24, 0, 0, comic('Conan')) + at(34, 0, 0, phone('', .85))], ['ModelContext', clerk()], ['Kho mặc định, SQLite', drum(C.stone)], ['JSONStore bạn viết', mon([['[{"title":', '#f0b391'], ' "Conan"}]'], 124, 58)]], { rods: [[0, 1], [1, 2, { c: C.stone }], [1, 3]] });
still('kiem-thu-1', [['Test 1', chip('RAM') + at(44, 20, 0, mark(1, -20))], ['Test 2', chip('RAM') + at(44, 20, 0, mark(1, -20))], ['Test 3', chip('RAM') + at(44, 20, 0, mark(1, -20))]]);
stage('kiem-thu-2', [['Kho đưa vào test', s => s.f === 'trống' ? drum(C.stone) + at(56, 14, 0, none('trống')) : drum(C.amber) + at(58, 14, 0, sign('v1.store', C.amber)), 'f', { size: [180, 130] }], ['Mở bằng code mới', drum(C.lav)], ['Kết quả', s => sign(s.ok ? 'đạt' : 'lỗi', s.ok ? C.sage : C.red) + at(46, 14, 0, mark(s.ok, -20)), 'ok']], { rods: [[0, 1], [1, 2]] });
stage('kiem-thu-3', [['Danh sách 50 dòng', phone('', .95)], ['Số câu truy vấn', s => sign(s.q, s.q > 9 ? C.red : C.sage), 'q']], { rods: [[0, 1]] });
still('kiem-thu-4', [['App dừng', phone('', .9) + at(38, 20, 0, mark(0, -20))], ['Đọc console', mon([['error: …', '#f0b391'], 'loadIssue', 'ModelContainer'], 130, 70)], ['Sửa', phone('', .9) + at(38, 20, 0, mark(1, -20))]], { rods: [[0, 1], [1, 2]] });
still('du-an-1', [['Models', at(0, 0, 0, comic('Comic'))], ['Data', drum(C.lav)], ['Views', phone('', .9)], ['Preview Content', chip('RAM')]], { rods: [[0, 1], [1, 2], [2, 3]] });
still('du-an-2', [['ShopView, ComicList', phone('', .95)], ['ComicDetail', at(-30, 0, 0, comic('Conan')) + at(36, 0, 0, slip('phiếu', C.lav))], ['ComicEditor', slip('sửa', C.amber)]], { rods: [[0, 1], [1, 2]] });
still('du-an-4', [['Kho của mọi bản cũ', at(-44, 0, 0, zoom(.7, drum(C.stone))) + at(0, 0, 0, zoom(.7, drum(C.amber))) + at(44, 0, 0, zoom(.7, drum(C.lav)))], ['Bản sắp phát hành', phone('', .95) + at(40, 20, 0, mark(1, -20))]], { rods: [[0, 1]] });
still('tra-cuu-2', [['@Model', comic('Comic')], ['container', drum(C.lav)], ['context', clerk()], ['@Query', phone('', .9)]], { rods: [[0, 1], [1, 2], [2, 3]] });
still('tra-cuu-3', [['developer.apple.com', at(0, 0, 0, spines(6))], ['Máy thật', mon([['$ swiftc', '#f0b391'], 'ĐẠT'], 130, 70)]], { rods: [[0, 1]] });
