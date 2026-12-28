// Thẻ code Swift, các khối code phụ và vài hàm viết tắt cho bài học. Mỗi khối cách nhau một dòng trống, đoạn nào dùng tới thì mới kéo theo.
const swift = code('swift');

prelude('swift', String.raw`
// viết tiền kiểu Việt Nam: 1_250_000 thành 1.250.000đ
nonisolated func vnd(_ amount: Int) -> String {
    var out = "", count = 0
    for digit in String(abs(amount)).reversed() {
        if count > 0, count % 3 == 0 { out.append(".") }
        out.append(digit)
        count += 1
    }
    return (amount < 0 ? "-" : "") + String(out.reversed()) + "đ"
}

// màn hình cũ của chương 30, đã mở lối cho test
final class BookingScreen {
    var nights = 2
    var kind = "don"
    var pay = "the"
    var send: (Int) -> Void = { total in
        print("GỬI https://api.example.com/bookings \(total)")
    }
    func confirm() {
        var price = 500_000
        if kind == "doi" { price = 800_000 }
        if kind == "suite" { price = 2_000_000 }
        var total = price * nights
        if nights >= 7 { total = total * 90 / 100 }
        if pay == "the" { total += total * 2 / 100 }
        send(total)
        print("Tổng cộng", vnd(total))
    }
}

// chạy màn hình cũ rồi trả về số tiền nó định gửi đi
func sentTotal(_ kind: String, _ nights: Int, _ pay: String) -> Int? {
    let screen = BookingScreen()
    screen.kind = kind
    screen.nights = nights
    screen.pay = pay
    var sent: Int?
    screen.send = { sent = $0 }
    screen.confirm()
    return sent
}
`);

// code trong ô bảng hẹp chỉ xuống dòng trước dấu chấm, trước dấu mở ngoặc hoặc sau dấu hai chấm, không cắt giữa một tên
const tight = x => x.length < 14 ? `<code class="nb">${esc(x)}</code>` : `<code>${x.replace(/(\w)(?=\.\w|\()/g, '$1\n').replace(/([: ])(?!\))/g, '$1\n').split('\n').map(p => p.length < 17 ? `<span class="nb">${esc(p)}</span>` : cut(esc(p))).join('<wbr>')}</code>`;
// bảng nhiều cột, «…» là code, **…** là đậm. cap là lời tả bảng cho người nghe bằng trình đọc màn hình
const grid = (head, rows, cap) => { const h = head.split('|'), b = s => String(s).replace(/\*\*([^*]+)\*\*/g, '<strong>$1</strong>').replace(/«([^»]+)»/g, (_, x) => tight(x));
  return `<div class="wrap"><table class="stack">${cap ? `<caption class="sr">${esc(cap)}</caption>` : ''}<thead><tr>${h.map(x => `<th scope="col">${x}</th>`).join('')}</tr></thead><tbody>${rows.map(r => `<tr>${r.map((x, i) => `<td>${i && h[i] ? `<span class="vh">${h[i]}: </span>` : ''}${b(x)}</td>`).join('')}</tr>`).join('')}</tbody></table></div>`; };
// liên kết tới một bước: to('singleton-2', 'chương 7'). Khoá khác thì đưa mã khoá: over('swift', 'closure-2', 'chương 9 khoá Swift')
const to = (id, s) => `<a href="#${id}">${s}</a>`, over = (course_, id, s) => `<a href="../${course_}/#${id}">${s}</a>`;
// vài khối giá trị nối nhau, đứng yên: flowOf('lời tả', [['nhãn', 'chữ', màu], …])
const flowOf = (alt, list, rods) => pic(alt, () => scene(plan(list.map(([n, v, c]) => [n, v === null ? '' : typeof v === 'function' ? v() : sign(v, c)]), { rods: rods || list.slice(1).map((_, i) => [i, i + 1]) }, {}, () => false), VB));
// tiền trong hình và mô phỏng: tien(1250000) thành 1.250.000đ
const tien = n => String(Math.round(n)).replace(/\B(?=(\d{3})+$)/g, '.') + 'đ';
