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
  return `<div class="wrap"><table class="stack">${cap ? `<caption class="sr">${esc(cap)}</caption>` : ''}<thead><tr>${h.map(x => `<th scope="col">${x}</th>`).join('')}</tr></thead><tbody>${rows.map(r => `<tr>${r.map((x, i) => `<td>${i && h[i] ? `<span class="vh">${h[i]}: </span>` : ''}${b(x)}</td>`).join('')}</tr>`).join('')}</tbody></table></div>`; };
// liên kết tới một bước: to('uoc-luong-2', 'chương 3')
const to = (id, s) => `<a href="#${id}">${s}</a>`;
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
