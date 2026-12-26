// Cảnh vẽ tay của từng bước. Bước nào có đoạn code kèm ảnh chụp thì ảnh được lấy làm hình, không cần cảnh ở đây.
SCENES['bat-dau-1'] = SCENES['tra-cuu-1'] = INFO.cover;

/* Đồ vật của rạp phim */
// tấm áp phích dựng đứng, có tên phim
const film = (s, c = C.coral, k = 1) => zoom(k, box(-21, -4, 0, 42, 8, 56, c, { r: 3 }) + on('L', 0, 4, 0, `<circle cy="-37" r="8.500" fill="#fffaf5" opacity=".9"/>` + txt(s, 11, { y: -12, w: 36, c: inkOn(c) })));
// màn hình điện thoại đứng, mỗi dòng một thẻ [chữ, màu]
const screen_ = (rows, k = 1) => zoom(k, box(-42, -5, 0, 84, 10, 128, C.dark, { r: 9 }) + on('L', 0, 5, 0, `<rect x="-36" y="-122" width="72" height="116" rx="6" fill="#fffaf5"/>` + rows.map(([s, c], i) => s ? `<rect x="-31" y="${-115 + i * 27}" width="62" height="22" rx="4" fill="${c || C.cream}"/>` + txt(s, 10.5, { y: -100 + i * 27, w: 56, c: inkOn(c || C.cream) }) : '').join('')));
const drawer = (s, c = C.sage) => crate(s, c, 46);
const seat = (s, c) => at(0, 0, 0, box(-15, -13, 0, 30, 26, 14, c, { r: 5 }) + box(-15, -18, 0, 30, 8, 34, c, { r: 4 }) + word('T', 0, 2, 14, s, 12, { w: 24, c: inkOn(c) }));
// hàng thẻ xếp dọc, dùng cho danh sách
const rows = (xs, c = C.cream, w = 130) => xs.map((x, i) => at(0, (i - (xs.length - 1) / 2) * 40, 0, key(x, typeof c === 'function' ? c(x, i) : c, w, 32))).join('');
const TALL = { size: [170, 170] };

/* ---------- I. Nền tảng ---------- */
still('bat-dau-4', [['iOS 16', sign('NavigationStack', C.stone)], ['iOS 17', sign('@Observable', C.amber)], ['iOS 18', at(-38, -8, 0, sign('Tab', C.sage)) + at(22, 14, 0, sign('ScrollPosition', C.sage))], ['iOS 26', sign('Liquid Glass', C.lav)], ['iOS 27', sign('reorderable', C.coral)]], { rods: [[0, 1], [1, 2], [2, 3], [3, 4]] });
stage('view-2', [['Dữ liệu', s => sign(s.d, C.amber), 'd'], ['body mô tả', s => sign(s.b, C.lav), 'b'], ['Màn hình', s => screen_([['Trạm Cuối'], ['19:30'], [s.u, s.u === 'Hết vé' ? C.stone : C.coral]], .85), 'u']], { rods: [[0, 1], [1, 2]] });
stage('bo-cuc-3', [['HStack được đề nghị', s => sign(s.p, C.lav), 'p'], ['Text', s => !s.t ? slot(0, 0, 70, 44) : s.t === '?' ? none('?') : at(0, 0, 0, key(s.t, C.amber, 78, 30)), 't'], ['Color', s => !s.c ? slot(0, 0, 70, 44) : s.c === '?' ? none('?') : at(0, 0, 0, key(s.c, C.coral, 128, 74)), 'c', { size: [170, 124] }]], { rods: s => s.t ? [[0, 1], [0, 2]] : [] });

/* ---------- II. Dữ liệu ---------- */
stage('state-1', [['struct View, vừa tạo lại', s => crate(s.v, C.peach, 46), 'v'], ['Kho của SwiftUI', s => s.k ? drawer(s.k) : none('trống'), 'k']], { rods: s => s.k ? [[1, 0]] : [] });
stage('state-2', [['Kho: tickets', s => drawer(s.k), 'k', { size: [150, 130] }], ['Màn hình', s => screen_([[s.m || ' ', s.m ? C.amber : C.stone], ['Thêm', C.coral]]), 'm']], { rods: s => s.m ? [[0, 1]] : [] });
stage('state-4', [['Cha đưa xuống', s => crate(s.p, C.amber, 46), 'p'], ['State trong con', s => drawer(s.k), 'k']], { rods: s => s.p === s.k ? [[0, 1]] : [[0, 1, { c: C.stone }]] });
stage('binding-2', [['State của cha', s => drawer(s.k, s.k === 'true' ? C.sage : C.stone), 'k'], ['SeatButton', s => s.c ? key(s.c, s.c === 'Trống' ? C.cream : C.sage, 92, 40) : slot(0, 0, 80, 40), 'c b'], ['Chữ ở cha', s => s.t ? sign(s.t, C.amber) : none('0 ghế'), 't']], { rods: s => [...(s.b ? [[0, 1], [1, 0]] : []), [0, 2]] });
stage('observable-2', [['cart.tickets', s => crate(s.t ? 'đổi' : 'vé', s.t ? C.coral : C.stone, 46), 't'], ['cart.note', s => crate(s.o ? 'đổi' : 'lời', s.o ? C.coral : C.stone, 46), 'o'], ['Màn A', s => sign(s.a ? 'body chạy' : 'yên', s.a ? C.amber : C.cream), 'a'], ['Màn B', s => sign(s.b ? 'body chạy' : 'yên', s.b ? C.amber : C.cream), 'b']], { rods: s => [[0, 2, s.a ? { run: 1.6 } : { c: C.stone }], [1, 3, s.b ? { run: 1.6 } : { c: C.stone }]] });
stage('environment-3', [['Gọi dismiss() ở', s => screen_([[s.a, C.lav], ['Đóng', C.coral]], .9), 'a'], ['Kết quả', s => sign(s.r, C.sage), 'r']], { rods: [[0, 1]] });
stage('danh-tinh-1', [['Danh tính', s => sign(s.i, s.i === 'mã mới' ? C.coral : C.lav), 'i'], ['State đi kèm', s => drawer(s.k, s.k === '0' ? C.stone : C.sage), 'k']], { rods: [[0, 1]] });
stage('danh-tinh-2', [[s => s.v ? 'Nhánh if, đang hiện' : 'Nhánh if', s => s.a ? key('(trống)', C.coral, 96, 40) : slot(0, 0, 90, 40), 'a'], [s => s.b === 'nil' ? 'Nhánh else' : 'Nhánh else, đang hiện', s => s.b === 'nil' ? slot(0, 0, 90, 40) : key(s.b, C.sage, 96, 40), 'b']]);
stage('danh-tinh-4', [['Danh sách', s => rows(s.r, x => x.includes('♥') ? (s.x ? C.red : C.sage) : C.cream, 110), 'r', { size: [190, 190] }]]);

stage('app-1', [['CinemaApp', () => sign('@main', C.coral)], ['WindowGroup', () => crate('mẫu', C.lav, 46)], ['Cửa sổ 1', s => screen_([['Đang xem', C.stone], [s.a, C.amber]], .75), 'a'], ['Cửa sổ 2', s => s.b ? screen_([['Đang xem', C.stone], [s.b, C.sage]], .75) : slot(0, 0, 64, 44), 'b']], { rods: s => [[0, 1], [1, 2], ...(s.b ? [[1, 3]] : [])] });
stage('app-2', [['Giỏ giữ ở App', s => s.k ? drawer(s.k + ' vé') : none('không có'), 'k'], ['Cửa sổ trái', s => screen_([['Giỏ vé', C.stone], [s.a, C.sage]], .8), 'a'], ['Cửa sổ phải', s => screen_([['Giỏ vé', C.stone], [s.b, s.b === '0 vé' ? C.coral : C.sage]], .8), 'b']], { rods: s => s.k ? [[0, 1], [0, 2]] : [] });
const kept = k => s => sign(s[k] ? 'còn' : 'mất', s[k] ? C.sage : C.red);
stage('app-4', [['@State', kept('a'), 'a'], ['@SceneStorage', kept('b'), 'b'], ['@AppStorage', kept('c'), 'c']]);

/* ---------- III. Màn hình ---------- */
stage('danh-sach-3', [['Mảng movies', s => rows(s.r, (x, i) => s.w && i === 1 ? C.red : C.cream, 140), 'r w z', { size: [200, 180] }], ['Danh sách', s => screen_(s.r.map((x, i) => [x, s.w && i === 1 ? C.red : C.cream])), 'r w z']], { rods: [[0, 1]] });
stage('danh-sach-6', [['Thứ tự', s => rows(s.r, x => x === 'C' ? C.coral : x === '▢' ? C.stone : C.cream, 110), 'r', { size: [190, 190] }]]);
stage('luoi-2', [['Số dòng đã dựng', s => sign(s.n + ' dòng', s.n > 50 ? C.red : C.sage), 'n'], ['Màn hình', s => screen_([1, 2, 3, 4].map(i => ['Dòng ' + (i + (s.z ? 5 : 0)), C.amber])), 'z']], { rods: [[0, 1]] });
stage('luoi-5', [['reviews.count', s => sign(s.n, C.sage), 'n'], ['Màn hình', s => screen_(s.r.map(x => [x, x === '⟳' ? C.coral : C.amber]), 1.1), 'r']], { rods: [[0, 1]] });
const deck = p => ['gốc', ...p].map((x, i, a) => at((i - (a.length - 1) / 2) * 58, (i - (a.length - 1) / 2) * -14, 0, screen_([[x, HUE[i]], [' ', '#f1e7de']], .85))).join('');
stage('dieu-huong-2', [['path', s => s.p.length ? sign(s.p[0], C.amber) : none('[ ]'), 'p'], ['Đang thấy', s => screen_(s.p.length ? [[s.d ? 'Chi tiết' : '…', C.lav], [s.d ? s.p[0] : ' ', C.amber]] : [['Mưa Đầu Mùa'], ['Trạm Cuối'], ['Người Giữ Đèn']]), 'p d']], { rods: [[0, 1]] });
stage('dieu-huong-3', [['Chồng màn hình, trên cùng nằm bên phải', s => deck(s.p), 'p', { size: [300, 170] }]]);
stage('dieu-huong-5', [['url', s => sign(s.u, C.lav), 'u'], ['path', s => s.p.length ? sign(s.p[0], C.amber) : none('[ ]'), 'p'], ['Đang thấy', s => screen_(s.d ? [['Chi tiết', C.lav], [s.p[0], C.amber]] : [['Mưa Đầu Mùa'], ['Trạm Cuối'], ['Người Giữ Đèn']]), 'd']], { rods: s => s.p.length ? [[0, 1], [1, 2]] : [[0, 1]] });
stage('nhap-lieu-4', [['focus', s => s.f === 'nil' ? none() : sign(s.f, C.coral), 'f'], ['Ô nhập', s => screen_([[s.a || 'Tên', s.f === 'name' ? C.amber : C.cream], [s.b || 'Điện thoại', s.f === 'phone' ? C.amber : C.cream], [' ', '#fffaf5'], [s.f === 'nil' ? ' ' : 'bàn phím', s.f === 'nil' ? '#fffaf5' : C.stone]]), 'f a b']], { rods: s => s.f === 'nil' ? [] : [[0, 1]] });

/* ---------- IV. Sống động ---------- */
SCENES['chuyen-canh-4'] = s => [`<g transform="scale(${s.k === 1 ? 2.8 : 2}) rotate(${s.k === 1 ? 12 : 0})"><path d="M-46-26h92v17a9 9 0 0 0 0 18v17h-92v-17a9 9 0 0 0 0-18z" fill="${C.lav}" stroke="${OL}" stroke-width="1.500"/><path d="M16-20v40" stroke="${OL}" stroke-width="1.500" stroke-dasharray="4 4"/><path d="M-34-8h36M-34 4h26" stroke="${OL}" stroke-width="3" stroke-linecap="round"/></g>`, []];
SCENES['chuyen-canh-4'].vb = VB;
SCENES['chuyen-canh-5'] = s => [`<path d="M0-70v140" stroke="#dacec4" stroke-width="3" stroke-dasharray="6 6"/><g transform="translate(${s.x * 5} 0)"><rect x="-120" y="-30" width="240" height="60" rx="14" fill="#fffaf5" stroke="${C.red}" stroke-width="2.500"/><text y="7" text-anchor="middle" font-size="20" fill="${C.red}">Mã vé không đúng</text></g>` + (s.x ? `<text y="100" text-anchor="middle" font-size="18" fill="${OL}">lệch ${s.x < 0 ? 'trái' : 'phải'} ${Math.abs(s.x)} điểm</text>` : ''), []];
SCENES['chuyen-canh-5'].vb = VB;
stage('chuyen-dong-5', [['Dấu tích', s => s.k ? at(0, 0, 0, `<g transform="scale(${1.7 * s.k})">${mark(1)}</g>`) : slot(0, 0, 60, 40), 'k', { size: [170, 150] }], ['Mã vé', s => s.c ? sign('1930-A2', C.sage) : none('còn ẩn'), 'c']], { rods: s => s.k === 1 ? [[0, 1]] : [] });
stage('cu-chi-1', [['drag, trong lúc kéo', s => crate(s.d, s.d ? C.coral : C.stone, 46), 'd'], ['place, lưu lại', s => crate(s.p, s.p ? C.sage : C.stone, 46), 'p'], ['Vị trí áp phích', s => at(-40 + (s.d + s.p) * .9, 0, 0, film('Mưa', C.lav)), 'd p', { size: [200, 110] }]], { rods: [[0, 2], [1, 2]] });
stage('cu-chi-3', [['Cha', s => sign(s.w.includes('cha') ? 'chạy' : 'bỏ qua', s.w.includes('cha') ? C.sage : C.stone), 'w'], ['Con', s => sign(s.w.includes('con') ? 'chạy' : 'bỏ qua', s.w.includes('con') ? C.sage : C.stone), 'w']], { rods: [[0, 1]] });

/* ---------- V. App thật ---------- */
stage('tai-du-lieu-2', [['MovieStore', s => sign(s.m, C.amber), 'm'], ['View', s => screen_(s.v === 'trống' ? [[' ', '#fffaf5'], ['…', C.stone]] : [['Mưa Đầu Mùa'], ['Trạm Cuối'], ['Người Giữ Đèn'], ['Đảo Sương']]), 'v']], { rods: [[0, 1]] });
stage('tai-du-lieu-3', [['Máy chủ trả lời', s => tower('máy chủ', s.a, s.x ? C.stone : C.sage), 'a'], ['fetchShowtimes', s => sign(s.r, s.x ? C.red : C.sage), 'r x']], { rods: s => [[0, 1, s.x ? { c: C.stone } : { run: 2 }]] });
stage('tai-du-lieu-4', [['Nút Giữ ghế', s => sign(s.b, s.b === 'bị khoá' ? C.stone : C.coral), 'b'], ['Máy chủ', s => tower('máy chủ', s.a, s.a === 'chưa có gì' ? C.stone : s.a === 'xong, 200' ? C.sage : C.amber), 'a'], ['Lời báo', s => s.m ? sign(s.m, C.sage) : none('chưa có'), 'm']], { rods: s => [[0, 1, s.a === 'đang giữ ghế' ? { run: 2 } : { c: C.stone }], [1, 2, s.m ? { run: 2 } : { c: C.stone }]] });
stage('he-thong-5', [['Tệp khách chọn', s => s.f ? card('ghe', C.lav) : slot(0, 0, 60, 44), 'f'], ['Quyền đọc', s => sign(s.q ? 'đã mượn' : 'chưa có', s.q ? C.sage : C.stone), 'q'], ['Màn hình của app', s => screen_([[s.t, s.t === 'A2, A3' ? C.sage : C.stone]]), 't']], { rods: s => [[0, 1, s.f ? { run: 2.4 } : { c: C.stone }], [1, 2, s.q ? { run: 2.4 } : { c: C.stone }]] });
stage('tro-nang-4', [['Mỗi lần vuốt đọc một thẻ', s => rows(s.r, s.x ? C.stone : C.sage, 200), 'r', { size: [250, 220] }]]);
stage('uikit-3', [['Bạn đang có', s => sign(s.a, C.lav), 'a'], ['Bọc bằng', s => sign(s.b, C.amber), 'b'], ['Đặt vào', s => sign(s.c, C.sage), 'c']], { rods: [[0, 1], [1, 2]] });
stage('tro-nang-3', [['Mỗi lần vuốt đọc một thẻ', s => rows(s.r, s.x ? C.stone : C.sage, 170), 'r', { size: [230, 200] }]]);
stage('hieu-nang-1', [['BookingScreen', s => sign(s.on[0] ? 'chạy lại' : 'yên', s.on[0] ? C.red : C.cream), 'on'], ['CountdownLabel', s => sign(s.on[1] ? 'chạy lại' : 'yên', s.on[1] ? C.amber : C.cream), 'on'], ['SeatMap', s => sign(s.on[2] ? 'tạo lại' : 'yên', s.on[2] ? C.red : C.cream), 'on'], ['PriceList', s => sign(s.on[3] ? 'tạo lại' : 'yên', s.on[3] ? C.red : C.cream), 'on']], { rods: [[0, 1], [0, 2], [0, 3]] });
stage('uikit-1', [['State: loading', s => sign(s.t ? 'false' : 'true', s.t ? C.stone : C.sage), 't'], ['UIActivityIndicatorView', s => sign(s.u, s.u === 'đang quay' ? C.amber : C.lav), 'u']], { rods: [[0, 1]] });
stage('kiem-thu-3', [['Test logic', s => box(-50, -30, 0, 100, 60, 26, s.k === 0 ? C.sage : C.stone, { r: 6 })], ['Preview', s => box(-36, -24, 0, 72, 48, 26, s.k === 1 ? C.amber : C.stone, { r: 6 })], ['UI test', s => box(-20, -16, 0, 40, 32, 26, s.k === 2 ? C.coral : C.stone, { r: 6 })]]);
still('du-an-1', [['Tab Phim', film('Phim', C.coral, .9)], ['Chi tiết', screen_([['Trạm Cuối', C.amber], ['Chọn ghế', C.coral]], .75)], ['Sheet ghế', at(-22, 0, 0, seat('A1', C.stone)) + at(24, 0, 0, seat('A2', C.sage))], ['Box, trong environment', drawer('vé', C.lav)], ['Tab Vé', screen_([['A2, A3', C.sage], ['180.000đ', C.cream]], .75)]], { rods: [[0, 1], [1, 2], [2, 3], [3, 4]] });
still('tra-cuu-2', [['Bố cục', key('VStack', C.amber, 90, 36)], ['Màn hình', screen_([['List', C.sage], ['TabView', C.lav]], .8)], ['Chuyển động', film('Đèn', C.coral)]]);
still('tra-cuu-3', [['Triệu chứng', sign('state mất', C.red)], ['Nguyên nhân', sign('đổi .id', C.amber)], ['Chữa', sign('giữ một View', C.sage)]], { rods: [[0, 1], [1, 2]] });
still('du-an-5', [['Chữ rất to', sign('Aa', C.amber)], ['Nền tối', screen_([['Vé', C.lav], ['Ghế', C.stone]], .75)], ['Mất mạng', sign('thử lại', C.coral)], ['Bấm hai lần', at(-24, 0, 0, seat('A1', C.sage)) + at(24, 0, 0, seat('A1', C.red))]]);
still('tra-cuu-4', [['iOS 26', at(-26, 0, 0, key('Glass', C.lav, 48, 36)) + at(28, 0, 0, key('Web', C.sage, 48, 36))], ['iOS 27', at(-28, 0, 0, key('alert', C.coral, 50, 36)) + at(28, 0, 0, key('@State', C.amber, 54, 36))]]);
still('tra-cuu-5', [['Khoá này', phone('', .9)], ['Màn hình chính', screen_([['Widget', C.amber]], .75)], ['Siri, Phím tắt', key('App Intents', C.lav, 96, 36)], ['Mac, Watch, Vision', mon([['cửa sổ', '#f0b391']], 110, 64)]], { rods: [[0, 1], [0, 2], [0, 3]] });
still('tra-cuu-6', [['Tài liệu Apple', at(-18, 0, 0, card('A', C.lav)) + at(24, 0, 0, card('B', C.amber))], ['Đoạn code', mon([['Text("Vé")', '#f0b391']], 120, 70)], ['iOS 27 SDK', phone('', .9) + at(40, 20, 0, mark(1, -20))]], { rods: [[0, 1], [1, 2]] });
