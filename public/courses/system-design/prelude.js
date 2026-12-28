// Thẻ code của từng ngôn ngữ, và các khối code phụ. Mỗi khối cách nhau một dòng trống, đoạn nào dùng tới thì mới kéo theo.
// http là các lệnh curl gửi tới server nhỏ của khoá (server.py), pg là SQL chạy trên PostgreSQL 16, sh là lệnh trong Terminal
const swift = code('swift'), http = code('http'), pg = code('pg'), sh = code('bash');

prelude('swift', String.raw`
// bộ sinh số ngẫu nhiên có hạt giống, để lần chạy nào cũng ra cùng kết quả
struct Dice: RandomNumberGenerator {
    var state: UInt64
    mutating func next() -> UInt64 {
        state &+= 0x9E37_79B9_7F4A_7C15
        var z = state
        z = (z ^ (z >> 30)) &* 0xBF58_476D_1CE4_E5B9
        z = (z ^ (z >> 27)) &* 0x94D0_49BB_1331_11EB
        return z ^ (z >> 31)
    }
    // một khoảng chờ ngẫu nhiên, tính trung bình thì bằng mean
    mutating func gap(_ mean: Double) -> Double {
        -mean * log(Double.random(in: .ulpOfOne..<1, using: &self))
    }
}

// biến chữ thành một số trông như ngẫu nhiên, lần chạy nào cũng ra cùng số
func scramble(_ text: String) -> UInt64 {
    var h: UInt64 = 14_695_981_039_346_656_037
    for byte in text.utf8 { h = (h ^ UInt64(byte)) &* 1_099_511_628_211 }
    h = (h ^ (h >> 33)) &* 0xFF51_AFD7_ED55_8CCD
    return h ^ (h >> 33)
}

// giả làm server: nhớ kết quả theo khoá, và làm rớt vài phản hồi đầu tiên
final class FakeServer {
    private(set) var orders: [String] = []
    private var saved: [String: Int] = [:]
    private var lost: Int
    init(lost: Int = 0) { self.lost = lost }
    func post(_ dish: String, key: String? = nil) -> Int? {
        let id = key.flatMap { saved[$0] } ?? add(dish)
        if let key { saved[key] = id }
        if lost > 0 { lost -= 1; return nil }   // đã làm xong, nhưng phản hồi rớt
        return id
    }
    private func add(_ dish: String) -> Int {
        orders.append(dish)
        return 87 + orders.count
    }
}
`);

// bảng nhiều cột, «…» là code, **…** là đậm. cap là lời tả bảng cho người nghe bằng trình đọc màn hình
const grid = (head, rows, cap) => { const h = head.split('|'), b = s => String(s).replace(/\*\*([^*]+)\*\*/g, '<strong>$1</strong>');
  return `<div class="wrap"><table class="stack">${cap ? `<caption class="sr">${esc(cap)}</caption>` : ''}<thead><tr>${h.map(x => `<th scope="col">${x}</th>`).join('')}</tr></thead><tbody>${rows.map(r => `<tr>${r.map((x, i) => i ? `<td>${h[i] ? `<span class="vh">${h[i]}: </span>` : ''}${b(x)}</td>` : `<th scope="row">${b(x)}</th>`).join('')}</tr>`).join('')}</tbody></table></div>`; };
// liên kết tới một bước: to('uoc-luong-2', 'chương 3')
const to = (id, s) => `<a href="#${id}"${/^\d+$/.test(s) ? ` aria-label="chương ${s}"` : ''}>${s.replace(/^chương (\d)/, 'chương&nbsp;$1')}</a>`;
// vài khối giá trị nối nhau, đứng yên: flowOf('lời tả', [['nhãn', 'chữ', màu], …])
const flowOf = (alt, list, rods) => pic(alt, () => scene(plan(list.map(([n, v, c]) => [n, v === null ? '' : typeof v === 'function' ? v() : sign(v, c)]), { rods: rods || list.slice(1).map((_, i) => [i, i + 1]) }, {}, () => false), VB));

// Phiếu tự chấm dùng ở chương 0, chương 44 và các đề cuối khoá. Viết bằng lời thường để người chưa học gì cũng chấm được
const RUBRIC = [
  ['Hỏi và chốt yêu cầu', ['Vẽ luôn, chưa hỏi gì.', 'Có hỏi vài câu nhưng chưa chốt app phải làm được gì.', 'Chốt được 3 tới 5 việc app phải làm, và nói rõ việc gì để ngoài.', 'Chốt thêm được mức phải đạt bằng con số, như mở màn hình dưới 1 giây.']],
  ['Tính ra con số', ['Không có con số nào.', 'Có nói “nhiều người dùng” nhưng chưa ra số.', 'Tính được số request mỗi giây hoặc dung lượng.', 'Dùng con số đó để thêm hoặc bỏ một khối trong bản vẽ.']],
  ['API và dữ liệu', ['Chưa nghĩ tới API.', 'Kể được vài địa chỉ API.', 'Nói được mỗi lời gọi gửi gì, nhận gì, và dữ liệu lưu ở đâu.', 'Nói thêm được chuyện gì xảy ra khi gọi trùng, khi danh sách dài và khi bản app cũ gọi tới.']],
  ['Phần nằm trong app', ['Chỉ có một ô ghi “App”.', 'Có tách màn hình và phần gọi mạng.', 'Có kho dữ liệu trong máy, và nói được màn hình đọc từ đâu.', 'Nói thêm được việc gửi sau, đồng bộ và lúc hai bên lệch nhau.']],
  ['Khi hỏng', ['Chưa nghĩ tới.', 'Có hiện báo lỗi.', 'Nói được app làm gì khi mất mạng và khi server chậm.', 'Nói được từng khối hỏng thì phần nào vẫn chạy, và hệ thống hồi lại ra sao.']],
  ['Nói ra đánh đổi', ['Chỉ nêu tên công nghệ.', 'Có nói ưu điểm của cách mình chọn.', 'Nói được cả điều phải chịu khi chọn cách đó.', 'Nói được khi nào thì sẽ đổi sang cách khác.']]
];

// Dùng chung cho các đề từ chương 44: năm đoạn của buổi thiết kế, đồng hồ, và phiếu chấm có ba mục riêng của từng đề
const PACE = [
  ['Hỏi và chốt yêu cầu', 5, 'Ai dùng, dùng ở đâu, ba việc quan trọng nhất là gì? Viết ra hai con số phải đạt và một dòng “để ngoài”.'],
  ['Dữ liệu và API', 7, 'Kể tên các loại dữ liệu. Mỗi việc phải làm có một lời gọi, nói rõ gửi gì và nhận gì.'],
  ['Bản vẽ chung', 10, 'Lần theo một cú bấm từ ngón tay tới database rồi quay về. Đừng quên phần nằm trong app.'],
  ['Đào sâu', 18, 'Chọn hai phần. Phần nào cũng nói vấn đề, hai cách làm, con số, lựa chọn, và lúc nó hỏng.'],
  ['Nhìn lại', 5, 'Khối nào sẽ hỏng trước? Có thêm một tuần thì bạn làm gì tiếp?']];
const examClock = id => ['clock', { title: '45 phút cho đề này', id, phases: PACE }];
const examSheet = (id, own, say) => ['grade', { title: 'Chấm bản vẽ của bạn', id, hint: 'Đọc kỹ từng mức rồi bấm mức khớp với bản vẽ, đừng chấm theo cảm giác. Điểm được lưu trong trình duyệt này.', rows: [RUBRIC[0], ...own, RUBRIC[4], RUBRIC[5]], say: n => say[n < 8 ? 0 : n < 13 ? 1 : 2] }];

// Chương tra cứu tự gom từ các bước đã khai báo, nên không bao giờ lệch với bài. Chỉ gọi lúc vẽ, khi mọi phần đã nạp xong
const everyStep = () => COURSE.flatMap(p => p.chapters).flatMap((c, no) => c.steps.map((s, i) => ({ ...s, no, at: `${c.id}-${i + 1}` })));
const allTerms = () => everyStep().flatMap(s => Object.entries(s.new || {}).map(([t, mean]) => ({ t, mean, no: s.no, at: s.at }))).sort((a, b) => a.t.localeCompare(b.t, 'vi'));
const fold = (name, html) => `<details class="fold"><summary>${name}</summary>${html}</details>`;
const glossary = () => [['A tới B', /^[ab]/i], ['C tới D', /^[cdđ]/i], ['E tới H', /^[e-h]/i], ['I tới N', /^[i-n]/i], ['O tới R', /^[o-r]/i], ['S', /^s/i], ['T tới Z', /^[t-z]/i]]
  .map(([n, re]) => { const list = allTerms().filter(x => re.test(x.t.normalize('NFD'))); return fold(`${n}, ${list.length} từ`, grid('Từ|Nghĩa|Học ở', list.map(x => [`**${esc(x.t)}**`, esc(x.mean), to(x.at, `chương ${x.no}`)]), `Các từ từ ${n}, nghĩa và nơi học`)); }).join('');
// đề cương của cả khoá, mỗi phần một nếp gập. Lúc in thì lib/app.js tự mở hết
const hours = m => [m >= 60 && `${Math.floor(m / 60)} giờ`, m % 60 && `${m % 60} phút`].filter(Boolean).join(' '), NUMERAL = ['I', 'II', 'III', 'IV', 'V', 'VI', 'VII', 'VIII', 'IX'];
const partTime = p => p.chapters.reduce((a, c) => a + minutes(c), 0);
const syllabus = () => { let no = 0; return COURSE.map((p, i) => fold(`Phần ${NUMERAL[i]}. ${p.name}, khoảng ${hours(partTime(p))}`, `<div class="text">${p.chapters.map(c => `<h3>${no++}. ${c.name}, ${minutes(c)} phút</h3><p>${inline(c.sum)}</p>${c.goals ? `<ul>${c.goals.map(g => `<li>${inline(g)}</li>`).join('')}</ul>` : ''}`).join('')}</div>`)).join(''); };
// nhóm nguồn theo nơi viết ra nó
const MAKERS = [['Apple', /apple/], ['Android, Kotlin và Firebase', /developer\.android|android-developers|firebase|okhttp|kotlin/i], ['Google SRE', /sre\.google/], ['Google', /google/], ['Amazon', /aws\.amazon/], ['Microsoft', /microsoft/], ['Chuẩn Internet và an toàn', /ietf|rfc-editor|w3c|w3\.org|owasp|mozilla|tus-resumable|open-telemetry|grpc/i],
  ['Phần mềm chạy ở server', /postgres|pgbouncer|redis(?!\.sh)|cassandra|etcd|kafka|elastic|debezium|rocksdb|h3geo|kubernetes|envoy|npmjs|libjpeg|yjs|automerge/], ['Kinh nghiệm của các công ty', /fb\.com|facebook|slack|discord|dropbox|stripe|cloudflare|netflix|twitter|scientist|openai/i], ['Đề và cách phỏng vấn', /weeebox|hellointerview|bytebytego|system-design-primer/i], ['Số đo và mã nguồn của khoá', /^(#|do\/|\.\.\/)/], ['Trường đại học, sách và nơi khác', /./]];
const sourceGroups = () => { const where = {}; everyStep().forEach(s => (s.src || []).forEach(k => (where[k] ??= new Set()).add(s.no))); const list = Object.keys(SRC).filter(k => SRC[k][0]), seen = new Set();
  return MAKERS.map(([n, re]) => [n, list.filter(k => !seen.has(k) && re.test(SRC[k][0]) && seen.add(k)), where]).filter(g => g[1].length); };
const sourceList = () => sourceGroups().map(([n, keys, where]) => fold(`${n}, ${keys.length} nguồn`, `<p class="src">${keys.map(k => `${srcOf(k)}${where[k] ? `, chương ${[...where[k]].join(', ')}` : ', ở bài tập'}`).join('<br>')}</p>`)).join('');

// 31 đề thiết kế có phần app, gom từ Hello Interview, ByteByteGo và weeeBox: [tên đề, phần khó nhất, trang có lời giải, chương]
const PROBLEMS = [
  ['Bảng tin như Facebook', 'Gộp bài lúc người dùng mở, hay chép sẵn lúc có người đăng.', 'bang-tin-4', 45],
  ['Chat như WhatsApp', 'Mạng đứt lúc nào cũng được, mà tin không mất, không trùng và đúng thứ tự.', 'chat-4', 46],
  ['Chat với trợ lý AI', 'Câu trả lời ra dần từng chữ, và rớt mạng giữa câu thì đọc tiếp từ chữ nào.', 'chat-9', 46],
  ['Danh bạ hiện ai đang online', 'Chỉ báo cho người đang nhìn vào danh bạ, đừng báo cho cả triệu người.', 'chat-9', 46],
  ['Hệ thống gửi thông báo', 'Không gửi trùng, không gửi lúc nửa đêm, và một kênh hỏng thì kênh khác vẫn đi.', 'chat-9', 46],
  ['Gọi xe như Uber', 'Một khách một tài xế, dù cả chục người cùng gọi trong một khu.', 'ban-do-9', 47],
  ['Bảng giá cổ phiếu', 'Giá đổi nhanh hơn mắt người đọc kịp, còn lệnh mua thì không được sai.', 'ban-do-9', 47],
  ['App ghi đường chạy bộ', 'Ghi cả tiếng đồng hồ không cần mạng mà máy vẫn còn pin.', 'chay-nen-8', 22],
  ['Quán ăn quanh đây như Yelp', 'Mười triệu địa điểm, và người dùng kéo bản đồ liên tục.', 'o-gan-8', 29],
  ['Đấu giá trực tuyến', 'Hai người trả giá cùng lúc ở giây cuối cùng.', 'tranh-nhau-8', 34],
  ['Vé concert như Ticketmaster', 'Giữ ghế có thời hạn trong lúc cả trăm nghìn người đứng ngoài cửa.', 'voucher-9', 48],
  ['Đặt phòng khách sạn', 'Đếm số phòng còn trống theo từng đêm, chứ không theo từng lần đặt.', 'voucher-9', 48],
  ['Đặt vé máy bay', 'Khách đang điền dở thì app bị tắt, mà giá với ghế lại thuộc về server.', 'voucher-9', 48],
  ['Hệ thống thanh toán', 'Không bao giờ trừ tiền hai lần, kể cả khi mất câu trả lời của ngân hàng.', 'thanh-toan-2', 35],
  ['Giới hạn số lần gọi', 'Mười hai server phải đếm chung một con số.', 'qua-tai-3', 37],
  ['Kho tệp như Dropbox', 'Chia tệp thành khối và chỉ gửi khối còn thiếu.', 'ghi-chu-9', 49],
  ['App chỉnh ảnh', 'Quay lại được ảnh gốc mà không phải giữ mười bản của một tấm ảnh.', 'ghi-chu-9', 49],
  ['Sao lưu ảnh trong máy', 'Tám nghìn ảnh cũ phải gửi suốt đêm, còn ảnh vừa chụp thì chen lên trước.', 'ghi-chu-9', 49],
  ['Xem video như YouTube', 'Nén mỗi video thành nhiều mức nét, rồi đặt sẵn gần người xem.', 'video-ngan-9', 50],
  ['Video xem nhiều nhất trong giờ qua', 'Đếm trên luồng sự kiện, kể cả những lượt xem tới muộn.', 'video-ngan-9', 50],
  ['Phần tin chỉ sống 24 giờ', 'Tải trước đúng người kế tiếp, và hết hạn theo giờ của server.', 'video-ngan-9', 50],
  ['App công thức nấu ăn', 'Lưu trọn công thức để nấu trong bếp không có sóng, và hẹn giờ khi app đã đóng.', 'bang-tin-9', 45],
  ['Thư viện tải ảnh', 'Ô nào đang hiện thì tải trước, ô nào cuộn qua rồi thì thôi.', 'thu-vien-anh-4', 51],
  ['Thư viện tải tệp xuống', 'Tải tiếp phần còn thiếu mà không ghép nhầm hai bản của một tệp.', 'phong-van-9', 44],
  ['Thư viện gửi tệp lên', 'App chết giữa chừng thì mở lại vẫn biết tệp nào đã xong.', 'tai-len-7', 15],
  ['Thư viện gọi mạng', 'Đổi token, thử lại và gộp lời gọi trùng, tất cả ở một nơi.', 'thu-vien-anh-9', 51],
  ['Thư viện cache', 'Hai tầng bộ nhớ và ổ đĩa, có hạn mức và có nơi duy nhất được ghi.', 'thu-vien-anh-9', 51],
  ['Thư viện phân trang', 'Dùng được cho mọi danh sách, và chỉ tải một lần dù cuộn nhanh.', 'thu-vien-anh-9', 51],
  ['Thư viện chia sẻ vị trí', 'Xin quyền đúng lúc, giữ pin, và gửi bù khi có mạng lại.', 'ban-do-9', 47],
  ['Thư viện gửi số liệu', 'Gọi một dòng là xong, không mất sự kiện và không làm chậm app.', 'theo-doi-9', 39],
  ['Thư viện chia nhóm thử nghiệm', 'Mỗi người luôn ở một nhóm, kể cả khi không lấy được cấu hình.', 'phat-hanh-8', 42]
];
const problemTable = list => grid('Đề|Phần khó nhất|Lời giải', list.map(([n, hard, at, no]) => [`**${n}**`, hard, to(at, `chương ${no}`)]), 'Các đề để luyện, phần khó nhất và nơi có lời giải');
