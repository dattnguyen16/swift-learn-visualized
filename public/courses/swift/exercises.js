// Bài tập từng chương. start = đề bài, sol = lời giải; cả hai đều được tools/check-code.mjs chạy thử.
/* I. Nền tảng */
Object.assign(EX, {
'hang-bien': [
  ex('Sửa cho biên dịch được', EASY, `
Đoạn code này có hai lỗi. Bạn sửa sao cho nó in ra «Tiệm Mây bán 5 ly», và chỉ dùng «var» ở nơi thật sự cần.`,
    'Biến nào bị gán lại? Kiểu của nó là gì?', `
Chỉ có «sold» bị sửa nên chỉ mình nó là «var». Và vì «sold» là «Int», bạn phải cộng thêm một số chứ không phải một chuỗi.`,
    swift({ title: 'Đề bài', bad: "cannot convert value of type 'Int'" })`
let shop = "Tiệm Mây"
let sold = 3
sold += "2"
print("\(shop) bán \(sold) ly")`,
    swift({ title: 'Lời giải', run: 'Tiệm Mây bán 5 ly' })`
let shop = "Tiệm Mây"
var sold = 3
sold += 2
print("\(shop) bán \(sold) ly")`),
  ex('Đổi chỗ hai ly', MID, `
Bạn đổi giá trị của «left» và «right» cho nhau chỉ trong **một dòng**, không tạo thêm biến nào.`,
    'Bạn có thể gán cả một tuple cho một tuple khác.', `
Swift tính xong hết vế phải rồi mới gán, nên không giá trị nào bị ghi đè giữa chừng. Bạn cũng có thể dùng hàm có sẵn «swap(&left, &right)».`,
    swift({ title: 'Đề bài', run: 'Olong Đào' })`
var left = "Olong"
var right = "Đào"
// viết một dòng ở đây
print(left, right)   // muốn: Đào Olong`,
    swift({ title: 'Lời giải', run: 'Đào Olong' })`
var left = "Olong"
var right = "Đào"
(left, right) = (right, left)
print(left, right)`)],
'so': [
  ex('Chia tiền', EASY, `
Ba người chia nhau hoá đơn 100 nghìn. Bạn in ra mỗi người phải trả bao nhiêu nghìn (số nguyên) và còn dư mấy nghìn.`,
    'Bạn cần hai toán tử, một để chia và một để lấy phần dư.', `
Dấu «/» giữa hai «Int» bỏ phần dư đi, còn «%» lấy đúng phần dư đó.`,
    swift({ title: 'Đề bài', bad: "cannot find 'each' in scope" })`
let bill = 100
let people = 3
// tính each và left
print("Mỗi người \(each), dư \(left)")`,
    swift({ title: 'Lời giải', run: 'Mỗi người 33, dư 1' })`
let bill = 100
let people = 3
let each = bill / people
let left = bill % people
print("Mỗi người \(each), dư \(left)")`),
  ex('Điểm trung bình bị mất phần lẻ', MID, `
Ba khách chấm 5, 4 và 4 sao. Đoạn code in ra «4.0», trong khi kết quả đúng là khoảng 4,33. Bạn hãy sửa lại.`,
    'Phép chia xảy ra giữa hai kiểu nào, trước hay sau khi đổi sang «Double»?', `
«Double(sum / count)» chia hai số nguyên trước, nên phần lẻ đã mất rồi mới đổi sang «Double». Bạn phải đổi **trước** khi chia.`,
    swift({ title: 'Đề bài', run: '4.0' })`
let sum = 5 + 4 + 4
let count = 3
print(Double(sum / count))`,
    swift({ title: 'Lời giải', run: '4.333333333333333' })`
let sum = 5 + 4 + 4
let count = 3
print(Double(sum) / Double(count))`)],
'chuoi': [
  ex('Viết tắt tên món', EASY, `
Từ «"trà sữa olong"», bạn tạo ra «"TSO"», tức là lấy chữ cái đầu của mỗi từ rồi viết hoa.`,
    '«split(separator: " ")» cắt chuỗi thành các từ, còn «prefix(1)» lấy một ký tự đầu.', `
Mỗi từ cắt ra là một «Substring», dùng được mọi hàm của chuỗi. «uppercased()» trả về một chuỗi mới nên bạn nối thẳng nó vào «short».`,
    swift({ title: 'Đề bài', run: 'Kết quả:' })`
let name = "trà sữa olong"
var short = ""
// duyệt từng từ ở đây
print("Kết quả:", short)`,
    swift({ title: 'Lời giải', run: 'Kết quả: TSO' })`
let name = "trà sữa olong"
var short = ""
for word in name.split(separator: " ") {
    short += word.prefix(1).uppercased()
}
print("Kết quả:", short)`),
  ex('Che số điện thoại', MID, `
Bạn in «0901234567» thành «*******567», chỉ giữ lại ba số cuối.`,
    'Swift có sẵn «suffix(_:)» và «String(repeating:count:)».', `
Số dấu sao được tính từ «count» nên số điện thoại dài hay ngắn đều đúng, mà bạn cũng không phải đụng tới «String.Index».`,
    swift({ title: 'Đề bài', bad: "cannot find 'hidden' in scope" })`
let phone = "0901234567"
print(hidden)`,
    swift({ title: 'Lời giải', run: '*******567' })`
let phone = "0901234567"
let stars = String(repeating: "*", count: phone.count - 3)
let hidden = stars + phone.suffix(3)
print(hidden)`),
  ex('Lấy số điện thoại trong tin nhắn', HARD, `
Bạn in mọi số điện thoại có trong tin nhắn, mỗi số một dòng. Số điện thoại bắt đầu bằng số 0, tiếp theo là đúng chín chữ số.`,
    'Mẫu «\\d{3}» khớp với đúng ba chữ số. «m.0» là cả đoạn khớp được.', `
«0» khớp với đúng số 0, còn «\\d{9}» là chín chữ số tiếp theo. Số tiền 90000 không lọt vào kết quả vì nó không bắt đầu bằng số 0 theo sau là chín chữ số.`,
    swift({ title: 'Đề bài', run: 'Xong' })`
let text = "An 0901234567 nợ 90000, Chi 0912345678"
// in từng số điện thoại ở đây
print("Xong")`,
    swift({ title: 'Lời giải', run: '0901234567\n0912345678\nXong' })`
let text = "An 0901234567 nợ 90000, Chi 0912345678"
for m in text.matches(of: /0\d{9}/) {
    print(m.0)
}
print("Xong")`)],
'optional': [
  ex('Bỏ hết dấu chấm than', EASY, `
Đoạn code này crash khi khách gõ chữ thay vì gõ số. Bạn sửa để nếu gõ sai thì coi như khách mua **1** ly.`,
    'Đây là trường hợp đã có sẵn một giá trị thay thế hợp lý.', `
«??» lấy số ra nếu đọc được, còn không thì dùng số 1, nên kết quả luôn là một «Int» bình thường.`,
    swift({ title: 'Đề bài', crash: 'Unexpectedly found nil' })`
let typed = "hai"
let cups = Int(typed)!
print("Mua \(cups) ly")`,
    swift({ title: 'Lời giải', run: 'Mua 1 ly' })`
let typed = "hai"
let cups = Int(typed) ?? 1
print("Mua \(cups) ly")`),
  ex('Cần cả hai', MID, `
Chỉ in tổng tiền khi đọc được **cả** giá lẫn số lượng. Nếu thiếu một trong hai thì in «Thiếu thông tin».`,
    'Một «if let» kiểm tra được nhiều optional cùng lúc, ngăn cách nhau bằng dấu phẩy.', `
Chỉ cần một trong hai là «nil» thì cả điều kiện sai, và chương trình chạy nhánh «else».`,
    swift({ title: 'Đề bài', bad: 'must be unwrapped' })`
let price = Int("35")
let count = Int("2")
print("Tổng \(price * count)")`,
    swift({ title: 'Lời giải', run: 'Tổng 70' })`
let price = Int("35")
let count = Int("2")
if let price, let count {
    print("Tổng \(price * count)")
} else {
    print("Thiếu thông tin")
}`)],
'bo-suu-tap': [
  ex('Đếm món bán chạy', MID, `
Từ danh sách đơn, bạn tạo một Dictionary cho biết mỗi món được gọi mấy lần.`,
    'Hãy tra kèm giá trị mặc định: «counts[name, default: 0]».', `
Khoá nào chưa có thì bắt đầu từ 0 rồi cộng 1, nên bạn không phải tự kiểm tra «nil».`,
    swift({ title: 'Đề bài', bad: "cannot find 'counts' in scope" })`
let orders = ["Đào", "Olong", "Đào", "Dâu", "Đào"]
// tạo counts ở đây
print(counts["Đào"] ?? 0, counts["Dâu"] ?? 0)`,
    swift({ title: 'Lời giải', run: '3 1' })`
let orders = ["Đào", "Olong", "Đào", "Dâu", "Đào"]
var counts: [String: Int] = [:]
for name in orders {
    counts[name, default: 0] += 1
}
print(counts["Đào"] ?? 0, counts["Dâu"] ?? 0)`),
  ex('Món nào đang thiếu?', EASY, `
Bạn có thực đơn và danh sách những món còn hàng. Hãy in ra các món **hết hàng**, xếp theo bảng chữ cái.`,
    'Bạn chỉ cần hai Set và một phép trừ.', `
«subtracting» giữ lại những món có trong thực đơn mà không có trong kho. Sau đó «sorted()» đổi Set thành một Array có thứ tự.`,
    swift({ title: 'Đề bài', bad: "cannot find 'missing' in scope" })`
let menu: Set = ["Dâu", "Cam", "Olong", "Bưởi"]
let inStock: Set = ["Olong", "Dâu"]
print(missing)`,
    swift({ title: 'Lời giải', run: '["Bưởi", "Cam"]' })`
let menu: Set = ["Dâu", "Cam", "Olong", "Bưởi"]
let inStock: Set = ["Olong", "Dâu"]
let missing = menu.subtracting(inStock).sorted()
print(missing)`),
  ex('Mảng còn phần tử mà vẫn crash', MID, `
Đoạn này định cộng giá của hai món cuối danh sách, nhưng chạy tới là crash. Bạn hãy tìm lý do và sửa để in ra «80».`,
    'Phần tử đầu tiên của «prices[2...]» nằm ở vị trí nào?', `
«prices[2...]» là một ArraySlice nên giữ số vị trí cũ là 2 và 3, vị trí 0 không tồn tại. Bọc nó trong «Array(...)» thì vị trí bắt đầu lại từ 0. Bạn cũng có thể viết «top[2] + top[3]», nhưng cách đó sẽ sai ngay khi danh sách dài thêm.`,
    swift({ title: 'Đề bài', crash: 'Index out of bounds' })`
let prices = [35, 45, 30, 50]
let top = prices[2...]
print(top[0] + top[1])`,
    swift({ title: 'Lời giải', run: '80' })`
let prices = [35, 45, 30, 50]
let top = Array(prices[2...])
print(top[0] + top[1])`)],
're-nhanh': [
  ex('Mua 5 tặng 1', EASY, `
Bạn in số thứ tự của các ly từ 1 tới 12, riêng ly thứ 6 và ly thứ 12 thì in «Tặng».`,
    'Ly được tặng là ly có số thứ tự chia hết cho 6.', `
«%» cho biết một số có chia hết hay không. Nhờ đặt «if» ở vế phải, bạn chỉ phải viết «print» một lần.`,
    swift({ title: 'Đề bài', run: '1\n2\n3\n4\n5\n6\n7\n8\n9\n10\n11\n12' })`
for cup in 1...12 {
    print(cup)
}`,
    swift({ title: 'Lời giải', run: '1\n2\n3\n4\n5\nTặng\n7\n8\n9\n10\n11\nTặng' })`
for cup in 1...12 {
    let text = if cup % 6 == 0 { "Tặng" } else { "\(cup)" }
    print(text)
}`),
  ex('Tiết kiệm mua máy pha', MID, `
Mỗi ngày bạn để dành được 7 triệu. Sau bao nhiêu ngày thì đủ 50 triệu? Hãy dùng vòng lặp để đếm.`,
    'Chưa biết trước phải lặp mấy lần thì nên dùng «while».', `
Vòng lặp kiểm tra trước mỗi lượt. Sau 7 ngày bạn mới có 49 triệu, vẫn chưa đủ, nên phải tới ngày thứ 8.`,
    swift({ title: 'Đề bài', run: '0 ngày' })`
var saved = 0
var days = 0
// lặp ở đây
print("\(days) ngày")`,
    swift({ title: 'Lời giải', run: '8 ngày' })`
var saved = 0
var days = 0
while saved < 50 {
    saved += 7
    days += 1
}
print("\(days) ngày")`)],
'switch': [
  ex('Xếp hạng khách', EASY, `
Bạn dùng «switch» với khoảng để xếp hạng: dưới 50 điểm là «Đồng», từ 50 tới 99 là «Bạc», từ 100 trở lên là «Vàng».`,
    'Swift có khoảng một phía: «100...» là từ 100 trở lên, còn «..<50» là dưới 50.', `
Ba khoảng này đã phủ hết mọi số, nhưng Swift không tự chứng minh điều đó với số nguyên, nên bạn vẫn cần «default» cho nhánh cuối.`,
    swift({ title: 'Đề bài', bad: "cannot find 'rank' in scope" })`
let points = 75
// tạo rank ở đây
print(rank)`,
    swift({ title: 'Lời giải', run: 'Bạc' })`
let points = 75
let rank = switch points {
case ..<50: "Đồng"
case 50..<100: "Bạc"
default: "Vàng"
}
print(rank)`),
  ex('Sai thứ tự', MID, `
Đơn «("giao", 0)» phải in ra «Đơn trống», nhưng hiện đang in «Giao hàng». Bạn sửa mà không thêm case mới.`,
    'Swift thử các case theo thứ tự nào?', `
Swift chạy case đầu tiên khớp được, nên trường hợp đặc biệt phải đặt lên trên trường hợp chung.`,
    swift({ title: 'Đề bài', run: 'Giao hàng' })`
let order = ("giao", 0)
switch order {
case ("giao", _): print("Giao hàng")
case (_, 0): print("Đơn trống")
default: print("Tại quán")
}`,
    swift({ title: 'Lời giải', run: 'Đơn trống' })`
let order = ("giao", 0)
switch order {
case (_, 0): print("Đơn trống")
case ("giao", _): print("Giao hàng")
default: print("Tại quán")
}`)]
});

/* II. Hàm và closure */
Object.assign(EX, {
'ham': [
  ex('Lời gọi đọc như câu nói', EASY, `
Bạn viết hàm sao cho dòng «print» cuối cùng biên dịch được và in ra «Olong: 3 ly, 105».`,
    'Hãy nhìn vào nơi gọi: tham số đầu không có nhãn, còn tham số thứ hai có nhãn «times».', `
Dấu «_» bỏ nhãn của tham số đầu. Với «times count», lời gọi đọc lên xuôi tai, còn trong thân hàm bạn dùng tên «count» rõ nghĩa hơn.`,
    swift({ title: 'Đề bài', bad: "cannot find 'bill' in scope" })`
// viết hàm bill ở đây, mỗi ly giá 35
print(bill("Olong", times: 3))`,
    swift({ title: 'Lời giải', run: 'Olong: 3 ly, 105' })`
func bill(_ name: String, times count: Int) -> String {
    "\(name): \(count) ly, \(count * 35)"
}
print(bill("Olong", times: 3))`),
  ex('San phẳng các lớp if', MID, `
Bạn viết lại hàm bằng «guard» để không còn «if» lồng nhau, còn kết quả thì giữ nguyên.`,
    'Điều kiện nào không đạt thì thoát ngay, kèm theo thông báo của điều kiện đó.', `
Mọi trường hợp lỗi nằm gọn ở đầu hàm, còn việc chính nằm sát lề trái ở cuối. «phone» và «cups» dùng được cho tới hết hàm.`,
    swift({ title: 'Đề bài', run: 'Giao 2 ly tới 0901\nThiếu số điện thoại' })`
func ship(_ phone: String?, _ text: String) -> String {
    if let phone {
        if let cups = Int(text) {
            return "Giao \(cups) ly tới \(phone)"
        } else {
            return "Sai số lượng"
        }
    } else {
        return "Thiếu số điện thoại"
    }
}
print(ship("0901", "2"))
print(ship(nil, "2"))`,
    swift({ title: 'Lời giải', run: 'Giao 2 ly tới 0901\nThiếu số điện thoại' })`
func ship(_ phone: String?, _ text: String) -> String {
    guard let phone else { return "Thiếu số điện thoại" }
    guard let cups = Int(text) else { return "Sai số lượng" }
    return "Giao \(cups) ly tới \(phone)"
}
print(ship("0901", "2"))
print(ship(nil, "2"))`),
  ex('Két tiền bị bỏ mở', MID, `
Hàm này quên đóng két khi khách trả thiếu tiền. Bạn sửa sao cho mọi đường thoát đều in «Đóng két», mà chỉ viết dòng đó **một** lần.`,
    'Việc nào phải làm dù thoát bằng đường nào thì nên hẹn trước, ngay sau khi mở két.', `
«defer» đặt ngay dưới dòng mở két nên có hiệu lực với mọi đường thoát phía sau, kể cả những đường mà người khác thêm vào sau này.`,
    swift({ title: 'Đề bài', run: 'Mở két\nThối 5\nĐóng két\nMở két\nThiếu tiền' })`
func charge(_ price: Int, paid: Int) {
    print("Mở két")
    if paid < price {
        print("Thiếu tiền")
        return
    }
    print("Thối \(paid - price)")
    print("Đóng két")
}
charge(35, paid: 40)
charge(35, paid: 20)`,
    swift({ title: 'Lời giải', run: 'Mở két\nThối 5\nĐóng két\nMở két\nThiếu tiền\nĐóng két' })`
func charge(_ price: Int, paid: Int) {
    print("Mở két")
    defer { print("Đóng két") }
    guard paid >= price else {
        print("Thiếu tiền")
        return
    }
    print("Thối \(paid - price)")
}
charge(35, paid: 40)
charge(35, paid: 20)`)],
'closure': [
  ex('Bỏ vòng lặp', EASY, `
Bạn viết lại đoạn này bằng «filter», «map» và «reduce»: lấy các món giá từ 40 trở lên, giảm mỗi món 5, rồi tính tổng.`,
    'Lọc trước, giảm giá sau, rồi cộng tất cả lại.', `
Hai món giá 50 và 40 được giữ lại, sau khi giảm còn 45 và 35, cộng lại là 80. Nhìn vào mỗi bước là biết ngay nó làm gì.`,
    swift({ title: 'Đề bài', run: '80' })`
let prices = [35, 50, 40]
var total = 0
for price in prices {
    if price >= 40 {
        total += price - 5
    }
}
print(total)`,
    swift({ title: 'Lời giải', run: '80' })`
let prices = [35, 50, 40]
let total = prices
    .filter { $0 >= 40 }
    .map { $0 - 5 }
    .reduce(0, +)
print(total)`),
  ex('Hàm nhận một hàm', MID, `
Bạn viết hàm «apply(_:times:)» nhận vào giá, số lần, và một closure đổi giá, rồi chạy closure đó đúng số lần đã cho. Giá 80 giảm nửa ba lần phải ra 10.`,
    'Đặt tham số kiểu «(Int) -> Int» ở cuối, để nơi gọi viết được trailing closure.', `
Hàm này không cần biết giá được đổi theo cách nào, vì phần đó do closure quyết định.`,
    swift({ title: 'Đề bài', bad: "cannot find 'apply' in scope" })`
// viết hàm apply ở đây
print(apply(80, times: 3) { $0 / 2 })`,
    swift({ title: 'Lời giải', run: '10' })`
func apply(
    _ price: Int, times: Int, change: (Int) -> Int
) -> Int {
    var result = price
    for _ in 0..<times {
        result = change(result)
    }
    return result
}
print(apply(80, times: 3) { $0 / 2 })`),
  ex('Bảng doanh thu theo món', HARD, `
Từ danh sách bán hàng, bạn in tổng tiền của từng món, món nào thu nhiều hơn đứng trên. Kết quả phải là «Đào 200» rồi tới «Olong 70».`,
    'Gom nhóm theo tên, đổi mỗi nhóm thành tổng tiền, rồi xếp các cặp theo giá trị.', `
Mỗi lời gọi làm đúng một việc, nên bạn in thử kết quả ở giữa chừng được khi cần dò lỗi. Khi duyệt Dictionary bằng «sorted», mỗi phần tử là một cặp có «key» và «value».`,
    swift({ title: 'Đề bài', bad: "cannot find 'totals' in scope" })`
let sales = [
    (name: "Olong", money: 70),
    (name: "Đào", money: 80),
    (name: "Đào", money: 120)
]
// tạo totals ở đây
for (name, money) in totals.sorted(by: { $0.value > $1.value }) {
    print(name, money)
}`,
    swift({ title: 'Lời giải', run: 'Đào 200\nOlong 70' })`
let sales = [
    (name: "Olong", money: 70),
    (name: "Đào", money: 80),
    (name: "Đào", money: 120)
]
let totals = Dictionary(grouping: sales) { $0.name }
    .mapValues { list in list.reduce(0) { $0 + $1.money } }
for (name, money) in totals.sorted(by: { $0.value > $1.value }) {
    print(name, money)
}`)],
'capture': [
  ex('Máy phát số có bước nhảy', MID, `
Bạn viết «makeCounter(step:)» trả về một closure. Mỗi lần được gọi, closure tăng thêm «step» rồi trả về số mới. Hai máy tạo ra phải đếm riêng.`,
    'Biến đếm phải nằm trong hàm nhưng ở bên ngoài closure.', `
Mỗi lần gọi «makeCounter» tạo ra một biến «count» mới, nên hai máy không ảnh hưởng nhau. Closure giữ cả «count» lẫn «step».`,
    swift({ title: 'Đề bài', bad: "cannot find 'makeCounter' in scope" })`
// viết makeCounter ở đây
let small = makeCounter(step: 1)
let big = makeCounter(step: 10)
print(small(), small(), big(), small())`,
    swift({ title: 'Lời giải', run: '1 2 10 3' })`
func makeCounter(step: Int) -> () -> Int {
    var count = 0
    return {
        count += step
        return count
    }
}
let small = makeCounter(step: 1)
let big = makeCounter(step: 10)
print(small(), small(), big(), small())`),
  ex('Báo giá bị trôi', MID, `
Tiệm gửi báo giá cho khách rồi mới tăng giá. Báo giá phải giữ nguyên giá cũ là 35, nhưng đoạn code đang in 50. Bạn chỉ được sửa dòng tạo closure.`,
    'Closure đang giữ biến, hay giữ giá trị của biến?', `
Capture list «[price]» chép lại giá trị ngay lúc closure được tạo ra.`,
    swift({ title: 'Đề bài', run: 'Giá 50' })`
var price = 35
let quote = { print("Giá \(price)") }
price = 50
quote()`,
    swift({ title: 'Lời giải', run: 'Giá 35' })`
var price = 35
let quote = { [price] in print("Giá \(price)") }
price = 50
quote()`)]
});

/* III. Tự tạo kiểu */
Object.assign(EX, {
'enum': [
  ex('Thanh toán', EASY, `
Bạn tạo enum «Payment» gồm hai cách trả: tiền mặt kèm số tiền khách đưa, hoặc chuyển khoản kèm mã giao dịch. Sau đó viết hàm mô tả để in đúng hai dòng «Đưa 100» và «Mã A7».`,
    'Enum có hai case, mỗi case mang một associated value khác kiểu.', `
Đơn trả tiền mặt không thể có mã giao dịch và ngược lại, vì case đó không có chỗ nào để ghi.`,
    swift({ title: 'Đề bài', bad: "cannot find 'Payment' in scope" })`
// viết enum và hàm describe ở đây
print(describe(Payment.cash(100)))
print(describe(Payment.transfer("A7")))`,
    swift({ title: 'Lời giải', run: 'Đưa 100\nMã A7' })`
enum Payment {
    case cash(Int)
    case transfer(String)
}
func describe(_ payment: Payment) -> String {
    switch payment {
    case .cash(let amount): "Đưa \(amount)"
    case .transfer(let code): "Mã \(code)"
    }
}
print(describe(Payment.cash(100)))
print(describe(Payment.transfer("A7")))`),
  ex('Trạng thái kế tiếp', MID, `
Một đơn đi từ chờ sang pha rồi tới xong. Bạn viết hàm «next(after:)» trả về trạng thái kế tiếp, hoặc «nil» nếu đơn đã xong. Vòng «while let» ở cuối sẽ chạy cho tới khi nhận được «nil».`,
    'Hàm trả về «Status?», và bên trong chỉ cần một «switch» xét đủ ba case.', `
Vì không có «default» nên sau này bạn thêm một trạng thái, trình biên dịch sẽ nhắc bạn sửa hàm này.`,
    swift({ title: 'Đề bài', bad: "cannot find 'next' in scope" })`
enum Status {
    case waiting, brewing, done
}
// viết hàm next(after:) ở đây
var status: Status? = .waiting
while let now = status {
    print(now)
    status = next(after: now)
}`,
    swift({ title: 'Lời giải', run: 'waiting\nbrewing\ndone' })`
enum Status {
    case waiting, brewing, done
}
func next(after status: Status) -> Status? {
    switch status {
    case .waiting: .brewing
    case .brewing: .done
    case .done: nil
    }
}
var status: Status? = .waiting
while let now = status {
    print(now)
    status = next(after: now)
}`)],
'struct-class': [
  ex('Đoán kết quả', EASY, `
Trước khi chạy, bạn đoán xem đoạn này in ra gì. Rồi đổi «class» thành «struct» (nhớ đổi cả «let b» thành «var b») và đoán lại lần nữa.`,
    'Có mấy ly trà thật sự tồn tại trong bộ nhớ?', `
Với class chỉ có **một** object, «a» và «b» cùng trỏ tới nó nên in «0». Với struct, «b» là một bản sao, sửa «b» không ảnh hưởng tới «a» nên in «50».`,
    swift({ title: 'Đề bài', run: '0' })`
class Cup { var sugar = 50 }
let a = Cup()
let b = a
b.sugar = 0
print(a.sugar)`,
    swift({ title: 'Lời giải', run: '50' })`
struct Cup { var sugar = 50 }
let a = Cup()
var b = a
b.sugar = 0
print(a.sugar)`),
  ex('Sửa đơn trong mảng', MID, `
Vòng lặp này muốn giảm giá mỗi món 5 nghìn, nhưng mảng không hề thay đổi. Bạn tìm lý do rồi sửa lại, vẫn giữ nguyên struct.`,
    'Biến của vòng lặp là bản sao hay chính phần tử trong mảng?', `
«drink» chỉ là một bản sao, sửa xong thì bị bỏ đi. Bạn phải sửa thẳng phần tử trong mảng qua chỉ số, hoặc tạo mảng mới bằng «map».`,
    swift({ title: 'Đề bài', run: '[35, 40]' })`
struct Drink { var price: Int }
var menu = [Drink(price: 35), Drink(price: 40)]
for var drink in menu {
    drink.price -= 5
}
print(menu.map { $0.price })`,
    swift({ title: 'Lời giải', run: '[30, 35]' })`
struct Drink { var price: Int }
var menu = [Drink(price: 35), Drink(price: 40)]
for i in menu.indices {
    menu[i].price -= 5
}
print(menu.map { $0.price })`)],
'property': [
  ex('Tổng bị lệch', EASY, `
Khi đổi số lượng, tổng tiền không đổi theo. Bạn sửa struct để hai con số không bao giờ lệch nhau nữa.`,
    'Có cần lưu «total» không, khi nó tính được từ hai property kia?', `
Computed property được tính lại mỗi lần đọc, nên bạn không còn phải nhớ cập nhật nó.`,
    swift({ title: 'Đề bài', run: '35' })`
struct Order {
    var price: Int
    var quantity: Int
    var total: Int
}
var order = Order(price: 35, quantity: 1, total: 35)
order.quantity = 3
print(order.total)`,
    swift({ title: 'Lời giải', run: '105' })`
struct Order {
    var price: Int
    var quantity: Int
    var total: Int { price * quantity }
}
var order = Order(price: 35, quantity: 1)
order.quantity = 3
print(order.total)`),
  ex('Nhật ký đổi giá', MID, `
Mỗi khi «price» đổi sang một giá **khác**, bạn thêm giá cũ vào «history». Nếu gán lại đúng giá cũ thì không ghi gì.`,
    '«didSet» có sẵn «oldValue».', `
«didSet» chạy cả khi gán lại đúng giá trị cũ, nên bạn phải tự so sánh trước khi ghi.`,
    swift({ title: 'Đề bài', run: '[]' })`
struct Item {
    var price: Int
    var history: [Int] = []
}
var item = Item(price: 35)
item.price = 40
item.price = 40
item.price = 45
print(item.history)   // muốn: [35, 40]`,
    swift({ title: 'Lời giải', run: '[35, 40]' })`
struct Item {
    var price: Int {
        didSet {
            if price != oldValue { history.append(oldValue) }
        }
    }
    var history: [Int] = []
}
var item = Item(price: 35)
item.price = 40
item.price = 40
item.price = 45
print(item.history)`),
  ex('Một hàm cho hai cột số', MID, `
Hai hàm này giống nhau từng dòng, chỉ khác tên property. Bạn gộp chúng thành **một** hàm «highest(_:)», để hai lời gọi ở cuối biên dịch được và in ra «45 9».`,
    'Tham số có kiểu «KeyPath<Drink, Int>». Đọc giá trị bằng «drink[keyPath: key]».', `
Phần giống nhau nằm trong hàm, còn phần khác nhau là key path do nơi gọi đưa vào. Sau này thêm một property số khác, bạn không phải viết thêm hàm nào.`,
    swift({ title: 'Đề bài', bad: "cannot find 'highest' in scope" })`
struct Drink { let price: Int; let stock: Int }
let menu = [
    Drink(price: 45, stock: 2), Drink(price: 30, stock: 9)
]
func highestPrice() -> Int {
    menu.map { $0.price }.max() ?? 0
}
func highestStock() -> Int {
    menu.map { $0.stock }.max() ?? 0
}
print(highest(\.price), highest(\.stock))`,
    swift({ title: 'Lời giải', run: '45 9' })`
struct Drink { let price: Int; let stock: Int }
let menu = [
    Drink(price: 45, stock: 2), Drink(price: 30, stock: 9)
]
func highest(_ key: KeyPath<Drink, Int>) -> Int {
    menu.map { $0[keyPath: key] }.max() ?? 0
}
print(highest(\.price), highest(\.stock))`)],
'method': [
  ex('Bộ đếm có giới hạn', EASY, `
Bạn thêm method «pour()» trừ đi 1 ly nếu còn hàng và trả về «true». Nếu hết hàng thì trả về «false».`,
    'Method này sửa property của struct.', `
Method này phải là «mutating». «guard» thoát sớm khi hết hàng nên «cups» không bao giờ âm.`,
    swift({ title: 'Đề bài', bad: "has no member 'pour'" })`
struct Barrel {
    var cups = 2
}
var barrel = Barrel()
print(barrel.pour(), barrel.pour(), barrel.pour())`,
    swift({ title: 'Lời giải', run: 'true true false' })`
struct Barrel {
    var cups = 2

    mutating func pour() -> Bool {
        guard cups > 0 else { return false }
        cups -= 1
        return true
    }
}
var barrel = Barrel()
print(barrel.pour(), barrel.pour(), barrel.pour())`),
  ex('Lấy phần tử không sợ crash', MID, `
Bạn viết «struct Menu» bọc một mảng tên món, có subscript nhận số thứ tự **bắt đầu từ 1** và trả về «nil» nếu số đó nằm ngoài phạm vi.`,
    'Dùng «items.indices.contains(...)» để kiểm tra.', `
Subscript trả về «String?» nên nơi gọi buộc phải nghĩ tới trường hợp khách gõ sai số.`,
    swift({ title: 'Đề bài', bad: "cannot find 'Menu' in scope" })`
// viết struct Menu ở đây
let menu = Menu(items: ["Olong", "Đào"])
print(menu[1] ?? "?", menu[2] ?? "?", menu[9] ?? "?")`,
    swift({ title: 'Lời giải', run: 'Olong Đào ?' })`
struct Menu {
    let items: [String]

    subscript(number: Int) -> String? {
        let i = number - 1
        return items.indices.contains(i) ? items[i] : nil
    }
}
let menu = Menu(items: ["Olong", "Đào"])
print(menu[1] ?? "?", menu[2] ?? "?", menu[9] ?? "?")`)],
'khoi-tao': [
  ex('Nhiệt độ hợp lệ', EASY, `
Bạn viết «init?» cho «Heat» sao cho chỉ nhận nhiệt độ từ 0 tới 100.`,
    'Bạn sẽ cần «guard ... else { return nil }».', `
Bạn chỉ kiểm tra một lần lúc tạo, và từ đó mọi «Heat» đều chắc chắn hợp lệ.`,
    swift({ title: 'Đề bài', run: '80 500' })`
struct Heat {
    let degrees: Int
    init(_ degrees: Int) { self.degrees = degrees }
}
let ok: Heat? = Heat(80)
let hot: Heat? = Heat(500)
print(ok?.degrees ?? -1, hot?.degrees ?? -1)   // muốn: 80 -1`,
    swift({ title: 'Lời giải', run: '80 -1' })`
struct Heat {
    let degrees: Int
    init?(_ degrees: Int) {
        guard (0...100).contains(degrees) else { return nil }
        self.degrees = degrees
    }
}
let ok: Heat? = Heat(80)
let hot: Heat? = Heat(500)
print(ok?.degrees ?? -1, hot?.degrees ?? -1)`),
  ex('Hai cách tạo một hoá đơn', MID, `
Bạn thêm một cách tạo «Bill» từ mảng giá, nhưng vẫn phải giữ được «Bill(total:count:)» có sẵn.`,
    'Viết «init» ở đâu để không mất memberwise initializer?', `
Bạn đặt «init» mới trong «extension», và gọi «self.init» để khỏi lặp lại phần gán.`,
    swift({ title: 'Đề bài', bad: ['incorrect argument label', 'extra argument', 'missing argument'] })`
struct Bill {
    let total: Int
    let count: Int
}
let a = Bill(total: 50, count: 1)
let b = Bill(prices: [35, 40])
print(a.total, b.total, b.count)`,
    swift({ title: 'Lời giải', run: '50 75 2' })`
struct Bill {
    let total: Int
    let count: Int
}
extension Bill {
    init(prices: [Int]) {
        self.init(
            total: prices.reduce(0, +), count: prices.count)
    }
}
let a = Bill(total: 50, count: 1)
let b = Bill(prices: [35, 40])
print(a.total, b.total, b.count)`)],
'ke-thua': [
  ex('Giảm giá cho thành viên', EASY, `
Bạn tạo «Member» kế thừa «Customer», viết lại «pay» để giảm 10% nhưng vẫn dùng lại phép tính của lớp cha.`,
    'Gọi «super.pay(...)» để lấy kết quả của lớp cha.', `
Gọi «super» tốt hơn chép lại phép tính, vì sau này lớp cha đổi phí hộp thì lớp con tự đúng theo.`,
    swift({ title: 'Đề bài', bad: "cannot find 'Member' in scope" })`
class Customer {
    func pay(_ price: Int) -> Int { price + 10 }   // phí hộp
}
// viết Member ở đây
let people: [Customer] = [Customer(), Member()]
print(people.map { $0.pay(90) })`,
    swift({ title: 'Lời giải', run: '[100, 90]', alt: 'Báo lỗi ở «init()». Thêm dòng «init() {}» vào lớp cha là chạy.' })`
class Customer {
    func pay(_ price: Int) -> Int { price + 10 }   // phí hộp
}
class Member: Customer {
    override func pay(_ price: Int) -> Int {
        super.pay(price) * 90 / 100
    }
}
let people: [Customer] = [Customer(), Member()]
print(people.map { $0.pay(90) })`),
  ex('Sai thứ tự khởi tạo', MID, `
Đoạn code này không biên dịch được. Bạn sửa mà chỉ được đổi thứ tự các dòng.`,
    'Lớp con gán phần của mình, gọi lên cha, rồi mới sửa phần của cha.', `
«level» phải có giá trị trước khi gọi «super.init». Còn «name» là của lớp cha, nên phải đợi cha khởi tạo xong mới sửa được.`,
    swift({ title: 'Đề bài', bad: 'super.init' })`
class Person {
    var name = "Khách"
}
class Barista: Person {
    let level: Int
    init(level: Int) {
        name = "Thợ pha"
        super.init()
        self.level = level
    }
}
let b = Barista(level: 3)
print(b.name, b.level)`,
    swift({ title: 'Lời giải', run: 'Thợ pha 3', alt: 'Báo lỗi ở «init()». Thêm dòng «init() {}» vào lớp cha là chạy.' })`
class Person {
    var name = "Khách"
}
class Barista: Person {
    let level: Int
    init(level: Int) {
        self.level = level
        super.init()
        name = "Thợ pha"
    }
}
let b = Barista(level: 3)
print(b.name, b.level)`)]
});

/* IV. Viết code an toàn */
Object.assign(EX, {
'chaining': [
  ex('Gọn lại', EASY, `
Bạn viết lại đoạn này bằng **một dòng** dùng «?.» và «??», kết quả giữ nguyên.`,
    'Nối thẳng tới «count», rồi đưa ra giá trị thay thế.', `
Gặp «nil» ở bất kỳ tầng nào thì cả chuỗi cũng thành «nil», và «??» lo phần còn lại.`,
    swift({ title: 'Đề bài', run: '0' })`
struct Card { var name: String }
struct Customer { var card: Card? }
let guest: Customer? = Customer(card: nil)
var length = 0
if let guest {
    if let card = guest.card {
        length = card.name.count
    }
}
print(length)`,
    swift({ title: 'Lời giải', run: '0' })`
struct Card { var name: String }
struct Customer { var card: Card? }
let guest: Customer? = Customer(card: nil)
let length = guest?.card?.name.count ?? 0
print(length)`),
  ex('Cộng những gì là số', MID, `
Mảng «[Any]» này lẫn lộn cả số lẫn chữ. Bạn tính tổng các số, kể cả những chữ đọc ra được thành số.`,
    'Bạn thử hai lần: «as? Int» trước, rồi «as? String» kết hợp với «Int(...)».', `
Kết quả là «3 + 4 + 5 = 12», còn «"x"» bị bỏ qua. Trong code thật, tốt nhất là đừng để dữ liệu thành «[Any]» ngay từ đầu.`,
    swift({ title: 'Đề bài', run: '0' })`
let mixed: [Any] = [3, "4", "x", 5]
var total = 0
// cộng ở đây
print(total)`,
    swift({ title: 'Lời giải', run: '12' })`
let mixed: [Any] = [3, "4", "x", 5]
var total = 0
for thing in mixed {
    switch thing {
    case let n as Int: total += n
    case let s as String: total += Int(s) ?? 0
    default: break
    }
}
print(total)`)],
'loi': [
  ex('Trả tiền', EASY, `
Bạn viết «pay(_:for:)». Nếu khách đưa thiếu thì ném «PayError.short» kèm số tiền thiếu, còn đủ thì trả về tiền thối.`,
    'Dùng «guard» rồi «throw», còn số tiền thiếu là associated value.', `
Lỗi mang theo con số cụ thể, nên nơi bắt lỗi báo lại được cho khách.`,
    swift({ title: 'Đề bài', bad: "cannot find 'pay' in scope" })`
enum PayError: Error { case short(Int) }
// viết pay ở đây
do {
    print("Thối", try pay(50, for: 35))
    print("Thối", try pay(20, for: 35))
} catch PayError.short(let missing) {
    print("Còn thiếu", missing)
}`,
    swift({ title: 'Lời giải', run: 'Thối 15\nCòn thiếu 15' })`
enum PayError: Error { case short(Int) }
func pay(_ cash: Int, for price: Int) throws -> Int {
    guard cash >= price else {
        throw PayError.short(price - cash)
    }
    return cash - price
}
do {
    print("Thối", try pay(50, for: 35))
    print("Thối", try pay(20, for: 35))
} catch PayError.short(let missing) {
    print("Còn thiếu", missing)
}`),
  ex('Luôn khoá tủ', MID, `
Tủ lạnh phải được khoá lại dù lấy đồ thành công hay thất bại. Hiện giờ khi có lỗi thì tủ vẫn mở. Bạn sửa bằng cách chuyển **một** dòng.`,
    'Swift có một từ khoá để hẹn việc cho lúc ra khỏi hàm.', `
Bạn đặt «defer» ngay sau khi mở tủ, trước dòng có thể ném lỗi. Dù ra bằng «return» hay «throw» thì nó đều chạy.`,
    swift({ title: 'Đề bài', run: 'Mở tủ\nLỗi' })`
struct Empty: Error {}
func take(_ stock: Int) throws -> Int {
    print("Mở tủ")
    guard stock > 0 else { throw Empty() }
    print("Khoá tủ")
    return stock - 1
}
do { _ = try take(0) } catch { print("Lỗi") }`,
    swift({ title: 'Lời giải', run: 'Mở tủ\nKhoá tủ\nLỗi' })`
struct Empty: Error {}
func take(_ stock: Int) throws -> Int {
    print("Mở tủ")
    defer { print("Khoá tủ") }
    guard stock > 0 else { throw Empty() }
    return stock - 1
}
do { _ = try take(0) } catch { print("Lỗi") }`),
  ex('Món nào hỏng, hỏng vì gì', MID, `
Đoạn này dừng ở món hỏng đầu tiên, nên món cuối không được làm. Bạn sửa để **cả ba** món đều được thử, rồi in ra kết quả hoặc lý do của từng món.`,
    'Bọc từng lời gọi vào «Result { … }», rồi dùng «switch» lấy ra xem.', `
«Result» giữ lỗi lại như một giá trị bình thường, nên vòng lặp không bị ngắt. Nếu chỉ cần biết làm được hay không thì «try?» gọn hơn, nhưng bạn sẽ không còn lý do để báo cho khách.`,
    swift({ title: 'Đề bài', run: 'Xong Olong\nDừng: hết Đào' })`
enum BarError: Error { case out(String) }

func make(_ name: String) throws -> String {
    if name == "Đào" { throw BarError.out(name) }
    return "Xong \(name)"
}
do {
    for name in ["Olong", "Đào", "Dâu"] {
        print(try make(name))
    }
} catch BarError.out(let name) {
    print("Dừng: hết", name)
}`,
    swift({ title: 'Lời giải', run: 'Xong Olong\nLỗi: out("Đào")\nXong Dâu' })`
enum BarError: Error { case out(String) }

func make(_ name: String) throws -> String {
    if name == "Đào" { throw BarError.out(name) }
    return "Xong \(name)"
}
for name in ["Olong", "Đào", "Dâu"] {
    let result = Result { try make(name) }
    switch result {
    case .success(let text): print(text)
    case .failure(let error): print("Lỗi:", error)
    }
}`)],
'arc': [
  ex('Tìm vòng giữ nhau', MID, `
Tiệm giữ nhân viên, nhân viên lại giữ tiệm. Bạn thêm **một từ** để cả hai được huỷ.`,
    'Bên nào sở hữu bên nào? Chiều còn lại nên là «weak».', `
Tiệm sở hữu nhân viên, nên chiều từ nhân viên trỏ về tiệm phải là «weak».`,
    swift({ title: 'Đề bài', run: 'Đóng cửa' })`
class Shop {
    var staff: [Barista] = []
    deinit { print("Huỷ tiệm") }
}
class Barista {
    var shop: Shop?
    deinit { print("Huỷ nhân viên") }
}
func open() {
    let shop = Shop(), an = Barista()
    shop.staff.append(an)
    an.shop = shop
}
open()
print("Đóng cửa")`,
    swift({ title: 'Lời giải', run: 'Huỷ tiệm\nHuỷ nhân viên\nĐóng cửa' })`
class Shop {
    var staff: [Barista] = []
    deinit { print("Huỷ tiệm") }
}
class Barista {
    weak var shop: Shop?
    deinit { print("Huỷ nhân viên") }
}
func open() {
    let shop = Shop(), an = Barista()
    shop.staff.append(an)
    an.shop = shop
}
open()
print("Đóng cửa")`),
  ex('Closure giữ lại đồng hồ', HARD, `
«Timer» cất closure, còn closure dùng «self». Bạn sửa để dòng «Huỷ đồng hồ» được in ra, mà closure vẫn chạy đúng khi đồng hồ còn sống.`,
    'Bắt đầu bằng «[weak self]», rồi «guard let self else { return }».', `
Trong lúc closure chạy, «self» vừa mở ra giữ object tạm thời, chạy xong là buông, nên không còn vòng nào nữa.`,
    swift({ title: 'Đề bài', run: 'Tích 1\nHết' })`
class Timer {
    var ticks = 0
    var onTick: (() -> Void)?
    func start() {
        onTick = {
            self.ticks += 1
            print("Tích \(self.ticks)")
        }
    }
    deinit { print("Huỷ đồng hồ") }
}
var timer: Timer? = Timer()
timer?.start()
timer?.onTick?()
timer = nil
print("Hết")`,
    swift({ title: 'Lời giải', run: 'Tích 1\nHuỷ đồng hồ\nHết' })`
class Timer {
    var ticks = 0
    var onTick: (() -> Void)?
    func start() {
        onTick = { [weak self] in
            guard let self else { return }
            ticks += 1
            print("Tích \(ticks)")
        }
    }
    deinit { print("Huỷ đồng hồ") }
}
var timer: Timer? = Timer()
timer?.start()
timer?.onTick?()
timer = nil
print("Hết")`)],
'bo-nho': [
  ex('Đổi chỗ hai món', EASY, `
Bạn sửa đoạn này để đổi chỗ món đầu và món cuối trong mảng.`,
    'Array có sẵn một method cho việc này.', `
«swapAt» chỉ sửa mảng **một** lần, nên không có hai lần truy cập chồng lên nhau.`,
    swift({ title: 'Đề bài', bad: 'overlapping accesses' })`
var menu = ["Olong", "Đào", "Dâu"]
swap(&menu[0], &menu[2])
print(menu)`,
    swift({ title: 'Lời giải', run: '["Dâu", "Đào", "Olong"]' })`
var menu = ["Olong", "Đào", "Dâu"]
menu.swapAt(0, 2)
print(menu)`),
  ex('Rót từ bình này sang bình kia', MID, `
Hàm «pour» chạy tốt với hai biến rời, nhưng báo lỗi khi hai bình nằm trong cùng một mảng. Bạn viết lại hàm để rót được từ bình 0 sang bình 1.`,
    'Cho hàm mượn **cả mảng** một lần, kèm hai số thứ tự.', `
Bây giờ mảng chỉ được cho mượn một lần. Mọi việc đọc và sửa bên trong hàm đi lần lượt từng dòng, nên không có hai lần sửa nào chồng lên nhau.`,
    swift({ title: 'Đề bài', bad: 'overlapping accesses' })`
func pour(_ from: inout Int, _ to: inout Int) {
    to += from
    from = 0
}
var jars = [3, 2]
pour(&jars[0], &jars[1])
print(jars)   // muốn: [0, 5]`,
    swift({ title: 'Lời giải', run: '[0, 5]' })`
func pour(from: Int, to: Int, in jars: inout [Int]) {
    let amount = jars[from]
    jars[from] = 0
    jars[to] += amount
}
var jars = [3, 2]
pour(from: 0, to: 1, in: &jars)
print(jars)`)]
});

/* V. Trừu tượng */
Object.assign(EX, {
'mo-rong': [
  ex('Phần tử an toàn cho mọi mảng', EASY, `
Bạn thêm vào «Array» một subscript «[safe: i]» trả về «nil» khi vị trí nằm ngoài phạm vi.`,
    'Trong extension của «Array», kiểu phần tử tên là «Element».', `
Chỉ một extension nhỏ mà mảng của mọi kiểu đều dùng được.`,
    swift({ title: 'Đề bài', bad: 'argument label' })`
// viết extension ở đây
let menu = ["Olong", "Đào"]
print(menu[safe: 1] ?? "?", menu[safe: 5] ?? "?")`,
    swift({ title: 'Lời giải', run: 'Đào ?' })`
extension Array {
    subscript(safe i: Int) -> Element? {
        indices.contains(i) ? self[i] : nil
    }
}
let menu = ["Olong", "Đào"]
print(menu[safe: 1] ?? "?", menu[safe: 5] ?? "?")`),
  ex('Dọn tên cho gọn', EASY, `
«DrinkSize» và «DrinkIce» chỉ dùng cho «Drink». Bạn chuyển chúng vào bên trong và bỏ phần tên thừa.`,
    'Khi đã nằm trong «Drink», chúng chỉ cần tên là «Size» và «Ice».', `
Nơi gọi không phải sửa gì, vì «.large» và «.less» được suy ra từ kiểu của tham số.`,
    swift({ title: 'Đề bài', run: 'large less' })`
enum DrinkSize { case medium, large }
enum DrinkIce { case normal, less }
struct Drink {
    let size: DrinkSize
    let ice: DrinkIce
}
let d = Drink(size: .large, ice: .less)
print(d.size, d.ice)`,
    swift({ title: 'Lời giải', run: 'large less' })`
struct Drink {
    enum Size { case medium, large }
    enum Ice { case normal, less }
    let size: Size
    let ice: Ice
}
let d = Drink(size: .large, ice: .less)
print(d.size, d.ice)`)],
'protocol': [
  ex('Nhiều cách giảm giá', MID, `
Bạn viết protocol «Discount» có một hàm «apply(to:)», rồi viết hai kiểu tuân theo nó. Kiểu thứ nhất giảm theo phần trăm, kiểu thứ hai giảm một số tiền cố định nhưng không xuống dưới 0.`,
    'Bạn cần hai struct có cùng một hàm, chỉ khác phần thân.', `
Sau này có kiểu giảm giá mới, bạn viết thêm một struct, còn vòng lặp thì giữ nguyên.`,
    swift({ title: 'Đề bài', bad: 'cannot find' })`
// viết protocol và hai struct ở đây
let all: [any Discount] = [Percent(off: 10), Fixed(off: 50)]
for discount in all {
    print(discount.apply(to: 40))
}`,
    swift({ title: 'Lời giải', run: '36\n0' })`
protocol Discount {
    func apply(to price: Int) -> Int
}
struct Percent: Discount {
    let off: Int
    func apply(to price: Int) -> Int {
        price * (100 - off) / 100
    }
}
struct Fixed: Discount {
    let off: Int
    func apply(to price: Int) -> Int { max(0, price - off) }
}
let all: [any Discount] = [Percent(off: 10), Fixed(off: 50)]
for discount in all {
    print(discount.apply(to: 40))
}`),
  ex('Method chưa đúng với protocol', EASY, `
Trình biên dịch nói «Tray» chưa tuân theo «Fillable», dù nó đã có hàm «add()». Bạn sửa «Tray» chứ không sửa protocol.`,
    'Muốn một method của struct sửa được chính nó thì cần từ khoá gì?', `
Method này sửa «count» nên phải là «mutating», và protocol cũng đã cho phép điều đó.`,
    swift({ title: 'Đề bài', bad: 'mutable' })`
protocol Fillable {
    var count: Int { get }
    mutating func add()
}
struct Tray: Fillable {
    var count = 0
    func add() { count += 1 }
}
var tray = Tray()
tray.add()
print(tray.count)`,
    swift({ title: 'Lời giải', run: '1' })`
protocol Fillable {
    var count: Int { get }
    mutating func add()
}
struct Tray: Fillable {
    var count = 0
    mutating func add() { count += 1 }
}
var tray = Tray()
tray.add()
print(tray.count)`)],
'protocol-them': [
  ex('Xếp hạng món', MID, `
Bạn cho «Drink» so sánh được theo số ly đã bán, để «max()» tìm ra món bán chạy nhất.`,
    'Cho «Drink» tuân theo «Comparable» rồi viết toán tử «<».', `
Các property đều so được bằng «==» nên Swift tự viết phần «Equatable». Bạn chỉ phải định nghĩa thế nào là “nhỏ hơn”.`,
    swift({ title: 'Đề bài', bad: 'Comparable' })`
struct Drink {
    let name: String
    let sold: Int
}
let menu = [Drink(name: "Olong", sold: 12),
            Drink(name: "Đào", sold: 30)]
print(menu.max()?.name ?? "")`,
    swift({ title: 'Lời giải', run: 'Đào' })`
struct Drink: Comparable {
    let name: String
    let sold: Int
    static func < (a: Drink, b: Drink) -> Bool {
        a.sold < b.sold
    }
}
let menu = [Drink(name: "Olong", sold: 12),
            Drink(name: "Đào", sold: 30)]
print(menu.max()?.name ?? "")`),
  ex('Bản riêng bị bỏ qua', HARD, `
«Vip» có lời chào riêng, nhưng khi gọi qua «any Guest» thì lại in ra lời chào mẫu. Bạn thêm **một dòng** để sửa.`,
    'Method «greet» có nằm trong protocol không?', `
Khi method không được khai báo trong protocol, Swift chọn bản mẫu ngay lúc biên dịch, dựa theo kiểu của chiếc hộp. Khai báo rồi thì nó chọn theo kiểu thật.`,
    swift({ title: 'Đề bài', run: 'Chào bạn' })`
protocol Guest {}
extension Guest {
    func greet() -> String { "Chào bạn" }
}
struct Vip: Guest {
    func greet() -> String { "Chào khách quý" }
}
let guest: any Guest = Vip()
print(guest.greet())`,
    swift({ title: 'Lời giải', run: 'Chào khách quý' })`
protocol Guest {
    func greet() -> String
}
extension Guest {
    func greet() -> String { "Chào bạn" }
}
struct Vip: Guest {
    func greet() -> String { "Chào khách quý" }
}
let guest: any Guest = Vip()
print(guest.greet())`),
  ex('Thực đơn từ server', MID, `
Server gửi về một **mảng** món, với tên khoá viết theo kiểu «sold_count». Bạn đọc thành «[Drink]» rồi in ra tổng số ly đã bán.`,
    'Kiểu của mảng viết là «[Drink].self». Còn việc đổi tên khoá thì «JSONDecoder» có sẵn một lựa chọn.', `
Khi phần tử là «Codable» thì mảng của nó cũng là «Codable», nên bạn không phải viết vòng lặp. «convertFromSnakeCase» đổi «sold_count» thành «soldCount» trước khi khớp tên.`,
    swift({ title: 'Đề bài', bad: "conform to 'Decodable'" })`
import Foundation

struct Drink {
    let name: String
    let soldCount: Int
}
let json = #"[{"name": "Olong", "sold_count": 12},"#
    + #"{"name": "Đào", "sold_count": 30}]"#
let menu = try JSONDecoder()
    .decode([Drink].self, from: Data(json.utf8))
print(menu.reduce(0) { $0 + $1.soldCount })`,
    swift({ title: 'Lời giải', run: '42' })`
import Foundation

struct Drink: Codable {
    let name: String
    let soldCount: Int
}
let json = #"[{"name": "Olong", "sold_count": 12},"#
    + #"{"name": "Đào", "sold_count": 30}]"#
let decoder = JSONDecoder()
decoder.keyDecodingStrategy = .convertFromSnakeCase
let menu = try decoder
    .decode([Drink].self, from: Data(json.utf8))
print(menu.reduce(0) { $0 + $1.soldCount })`),
  ex('Khoá đặt tên tiếng Việt', MID, `
Server cũ của tiệm đặt khoá là «ten» và «gia», còn code của bạn dùng «name» và «price». Bạn sửa struct để đọc được mà không đổi tên property.`,
    'Hai tên khác hẳn nhau nên «convertFromSnakeCase» không giúp được. Cần một enum nằm trong struct.', `
«CodingKeys» chỉ nói tên khoá trong JSON. Phần còn lại của dự án vẫn dùng «name» và «price», nên ngày server đổi tên khoá, bạn chỉ sửa đúng enum này.`,
    swift({ title: 'Đề bài', crash: "Key 'name' not found" })`
import Foundation

struct Drink: Codable {
    let name: String
    let price: Int
}
let json = #"{"ten": "Olong", "gia": 35}"#
let drink = try JSONDecoder()
    .decode(Drink.self, from: Data(json.utf8))
print(drink.name, drink.price)`,
    swift({ title: 'Lời giải', run: 'Olong 35' })`
import Foundation

struct Drink: Codable {
    let name: String
    let price: Int

    enum CodingKeys: String, CodingKey {
        case name = "ten"
        case price = "gia"
    }
}
let json = #"{"ten": "Olong", "gia": 35}"#
let drink = try JSONDecoder()
    .decode(Drink.self, from: Data(json.utf8))
print(drink.name, drink.price)`)],
'generics': [
  ex('Đếm cho mọi kiểu', MID, `
Bạn viết hàm generic «count(_:in:)» đếm xem một giá trị xuất hiện mấy lần trong mảng, dùng được cho cả số lẫn chuỗi.`,
    'Hàm cần so sánh bằng nhau, vậy phải ràng buộc thế nào?', `
«T: Equatable» là ràng buộc nhẹ nhất mà vẫn đủ dùng. Đòi «Hashable» hay «Comparable» là đòi nhiều hơn mức cần.`,
    swift({ title: 'Đề bài', bad: "cannot find 'count' in scope" })`
// viết count ở đây
print(count("Đào", in: ["Đào", "Olong", "Đào"]))
print(count(5, in: [1, 2, 3]))`,
    swift({ title: 'Lời giải', run: '2\n0' })`
func count<T: Equatable>(_ value: T, in list: [T]) -> Int {
    list.filter { $0 == value }.count
}
print(count("Đào", in: ["Đào", "Olong", "Đào"]))
print(count(5, in: [1, 2, 3]))`),
  ex('Hàng đợi', MID, `
Bạn viết «Queue<Element>» với «join» để thêm vào cuối, và «next» để lấy ra người đứng đầu, hoặc «nil» khi không còn ai.`,
    'Array có «append» và «removeFirst». Bạn nhớ cẩn thận khi mảng rỗng.', `
«removeFirst» trên mảng rỗng sẽ crash, nên phải kiểm tra trước. Với hàng đợi lớn, gói Swift Collections có kiểu «Deque» lấy phần tử đầu nhanh hơn.`,
    swift({ title: 'Đề bài', bad: "cannot find 'Queue' in scope" })`
// viết Queue ở đây
var line = Queue<String>()
line.join("An")
line.join("Bình")
print(line.next() ?? "-", line.next() ?? "-", line.next() ?? "-")`,
    swift({ title: 'Lời giải', run: 'An Bình -' })`
struct Queue<Element> {
    private var items: [Element] = []
    mutating func join(_ item: Element) { items.append(item) }
    mutating func next() -> Element? {
        items.isEmpty ? nil : items.removeFirst()
    }
}
var line = Queue<String>()
line.join("An")
line.join("Bình")
print(line.next() ?? "-", line.next() ?? "-", line.next() ?? "-")`),
  ex('Duyệt hàng đợi như một mảng', MID, `
«Queue» giấu mảng bên trong, nên vòng «for» ở cuối không biên dịch được. Bạn cho «Queue» chạy được trong «for-in» mà vẫn giữ «items» là «private».`,
    'Tuân theo «Sequence» trong một extension, và trả về iterator của mảng.', `
Bên ngoài duyệt được từng người nhưng vẫn không sửa được mảng. Có «Sequence» rồi thì «contains», «map» hay «sorted» cũng dùng được luôn.`,
    swift({ title: 'Đề bài', bad: "to conform to 'Sequence'" })`
struct Queue<Element> {
    private var items: [Element] = []
    mutating func join(_ item: Element) { items.append(item) }
}
var line = Queue<String>()
line.join("An")
line.join("Bình")
for name in line { print(name) }`,
    swift({ title: 'Lời giải', run: 'An\nBình' })`
struct Queue<Element> {
    private var items: [Element] = []
    mutating func join(_ item: Element) { items.append(item) }
}
extension Queue: Sequence {
    func makeIterator() -> [Element].Iterator {
        items.makeIterator()
    }
}
var line = Queue<String>()
line.join("An")
line.join("Bình")
for name in line { print(name) }`)],
'some-any': [
  ex('Chọn từ khoá đúng', MID, `
Bạn điền «some» hoặc «any» vào hai chỗ «___» để biên dịch được. Nơi nào dùng được «some» thì ưu tiên «some».`,
    'Mảng chứa mấy kiểu? Còn tham số thì mỗi lần gọi nhận mấy kiểu?', `
Mảng lẫn hai kiểu nên phải là «any». Còn tham số thì mỗi lần gọi chỉ nhận một giá trị nên «some» là đủ, và Swift tự mở hộp «any» khi bạn truyền vào.`,
    swift({ title: 'Đề bài', bad: "___" })`
protocol Priced { var price: Int { get } }
struct Tea: Priced { let price = 35 }
struct Cake: Priced { let price = 30 }

func show(_ item: ___ Priced) { print(item.price) }
let items: [___ Priced] = [Tea(), Cake()]
for item in items { show(item) }`,
    swift({ title: 'Lời giải', run: '35\n30' })`
protocol Priced { var price: Int { get } }
struct Tea: Priced { let price = 35 }
struct Cake: Priced { let price = 30 }

func show(_ item: some Priced) { print(item.price) }
let items: [any Priced] = [Tea(), Cake()]
for item in items { show(item) }`),
  ex('Trả về trà hoặc bánh', MID, `
Hàm «gift(for:)» tặng trà cho khách mới và tặng bánh cho khách quen, nhưng không biên dịch được. Bạn sửa **một từ**.`,
    'Hai nhánh trả về mấy kiểu khác nhau? «some» chỉ cho phép một kiểu.', `
«some» đòi mọi nhánh trả về cùng một kiểu, còn «any» thì mỗi lần gọi trả về một kiểu khác cũng được. Đổi lại, người gọi chỉ dùng được những gì có trong «Gift».`,
    swift({ title: 'Đề bài', bad: 'do not have matching underlying types' })`
protocol Gift { var name: String { get } }
struct Tea: Gift { let name = "trà" }
struct Cake: Gift { let name = "bánh" }

func gift(for visits: Int) -> some Gift {
    if visits > 5 { return Cake() }
    return Tea()
}
print(gift(for: 1).name, gift(for: 9).name)`,
    swift({ title: 'Lời giải', run: 'trà bánh' })`
protocol Gift { var name: String { get } }
struct Tea: Gift { let name = "trà" }
struct Cake: Gift { let name = "bánh" }

func gift(for visits: Int) -> any Gift {
    if visits > 5 { return Cake() }
    return Tea()
}
print(gift(for: 1).name, gift(for: 9).name)`)],
'pham-vi': [
  ex('Khoá thẻ tích điểm', EASY, `
Hiện giờ ai cũng gán được «points», và còn tạo được cả một thẻ có sẵn 500 điểm. Bạn sửa để thẻ nào cũng bắt đầu từ 0, bên ngoài chỉ đọc được, và điểm chỉ tăng qua «earn(_:)» với số dương.`,
    'Bạn cần «private(set)», một method «mutating», và một «init» không nhận tham số nào.', `
Quy tắc chỉ nằm ở một nơi. Sau này muốn ghi nhật ký tích điểm, bạn cũng chỉ phải sửa đúng nơi đó.`,
    swift({ title: 'Đề bài', bad: "has no member 'earn'" })`
struct Card {
    var points = 0
}
var card = Card()
card.earn(20)
card.earn(-5)
print(card.points)`,
    swift({ title: 'Lời giải', run: '20' })`
struct Card {
    private(set) var points = 0
    init() {}

    mutating func earn(_ amount: Int) {
        guard amount > 0 else { return }
        points += amount
    }
}
var card = Card()
card.earn(20)
card.earn(-5)
print(card.points)`),
  ex('Đổi cách lưu mà không ai phải sửa theo', MID, `
Tiệm muốn giỏ hàng lưu theo dạng “món nào, mấy ly” thay cho một mảng tên. Nhưng «names» đang để mở nên bên ngoài dùng thẳng tới nó. Bạn giấu cách lưu đi, chỉ để lại «add(_:)» và «count», rồi đổi bên trong sang «[String: Int]».`,
    'Để Dictionary là «private», còn «count» là computed property cộng các số lượng lại.', `
Lần sau có đổi cách lưu nữa thì những dòng gọi «add» và «count» vẫn y nguyên. Phần nào đã giấu thì bạn được đổi thoải mái.`,
    swift({ title: 'Đề bài', run: '2' })`
struct Basket {
    var names: [String] = []
}
var basket = Basket()
basket.names.append("Olong")
basket.names.append("Olong")
print(basket.names.count)`,
    swift({ title: 'Lời giải', run: '2' })`
struct Basket {
    private var cups: [String: Int] = [:]
    var count: Int { cups.values.reduce(0, +) }

    mutating func add(_ name: String) {
        cups[name, default: 0] += 1
    }
}
var basket = Basket()
basket.add("Olong")
basket.add("Olong")
print(basket.count)`)]
});

/* VI. Thực chiến */
Object.assign(EX, {
'toan-tu': [
  ex('Nhân số ly', EASY, `
Bạn cho phép viết «olong * 3» để được tổng tiền của ba ly.`,
    'Hai vế khác kiểu nhau cũng được.', `
Tham số bên trái là «Drink», bên phải là «Int». Nếu muốn viết được cả «3 * olong» thì phải thêm một hàm nữa.`,
    swift({ title: 'Đề bài', bad: "binary operator '*'" })`
struct Drink { let price: Int }
// thêm toán tử ở đây
let olong = Drink(price: 35)
print(olong * 3)`,
    swift({ title: 'Lời giải', run: '105' })`
struct Drink {
    let price: Int
    static func * (drink: Drink, count: Int) -> Int {
        drink.price * count
    }
}
let olong = Drink(price: 35)
print(olong * 3)`),
  ex('Vòng for trong builder', HARD, `
Builder dưới đây chưa hiểu vòng lặp «for». Bạn thêm **một** hàm để đoạn code biên dịch được.`,
    'Hàm cần thêm có tên là «buildArray» và nhận vào một mảng các phần.', `
Mỗi lượt lặp cho ra một «[String]», nên cả vòng lặp cho ra «[[String]]», và bạn gộp lại bằng «flatMap».`,
    swift({ title: 'Đề bài', bad: 'result builder' })`
@resultBuilder
enum Lines {
    static func buildExpression(_ s: String) -> [String] { [s] }
    static func buildBlock(_ parts: [String]...) -> [String] {
        parts.flatMap { $0 }
    }
}
func show(@Lines _ content: () -> [String]) {
    print(content().joined(separator: " | "))
}
show {
    "Thực đơn"
    for name in ["Olong", "Đào"] { name }
}`,
    swift({ title: 'Lời giải', run: 'Thực đơn | Olong | Đào' })`
@resultBuilder
enum Lines {
    static func buildExpression(_ s: String) -> [String] { [s] }
    static func buildArray(_ parts: [[String]]) -> [String] {
        parts.flatMap { $0 }
    }
    static func buildBlock(_ parts: [String]...) -> [String] {
        parts.flatMap { $0 }
    }
}
func show(@Lines _ content: () -> [String]) {
    print(content().joined(separator: " | "))
}
show {
    "Thực đơn"
    for name in ["Olong", "Đào"] { name }
}`),
  ex('Bỏ topping đã hết', MID, `
Khách quen luôn gọi trân châu và kem, nhưng hôm nay tiệm hết kem. Bạn bỏ những topping đã hết khỏi ly của khách, rồi cho biết khách có bị thiếu gì không.`,
    '«OptionSet» có đủ các phép như «Set», gồm «subtracting», «intersection» và «isDisjoint(with:)».', `
«subtracting» bỏ đi những lựa chọn có trong danh sách đã hết. «isDisjoint(with:)» cho biết hai bên có hoàn toàn không trùng nhau hay không, nên thêm dấu «!» là biết khách có bị thiếu. Bên dưới, cả hai chỉ là vài phép tính trên bit.`,
    swift({ title: 'Đề bài', run: 'false false' })`
struct Toppings: OptionSet {
    let rawValue: Int
    static let pearl = Toppings(rawValue: 1 << 0)
    static let jelly = Toppings(rawValue: 1 << 1)
    static let cream = Toppings(rawValue: 1 << 2)
}
let usual: Toppings = [.pearl, .cream]
let soldOut: Toppings = [.cream]

let served = usual  // bỏ topping đã hết ở đây
let missing = false     // khách có bị thiếu gì không?
print(served == .pearl, missing)`,
    swift({ title: 'Lời giải', run: 'true true' })`
struct Toppings: OptionSet {
    let rawValue: Int
    static let pearl = Toppings(rawValue: 1 << 0)
    static let jelly = Toppings(rawValue: 1 << 1)
    static let cream = Toppings(rawValue: 1 << 2)
}
let usual: Toppings = [.pearl, .cream]
let soldOut: Toppings = [.cream]

let served = usual.subtracting(soldOut)
let missing = !usual.isDisjoint(with: soldOut)
print(served == .pearl, missing)`)],
'macro': [
  ex('In ra tên của hàm đang gọi', EASY, `
Hàm «note» lúc nào cũng in «note(_:)» thay vì tên của hàm đang gọi nó. Bạn sửa để nó in ra «open()».`,
    'Đặt «#function» trong thân hàm thì được tên của chính hàm đó. Vậy phải đặt ở đâu để lấy được tên của nơi gọi?', `
Khi là giá trị mặc định của tham số, macro được mở ra ở **nơi gọi**.`,
    swift({ title: 'Đề bài', run: 'note(_:): mở cửa' })`
func note(_ text: String) {
    print("\(#function): \(text)")
}
func open() { note("mở cửa") }
open()`,
    swift({ title: 'Lời giải', run: 'open(): mở cửa' })`
func note(_ text: String, from name: String = #function) {
    print("\(name): \(text)")
}
func open() { note("mở cửa") }
open()`)],
'dong-thoi': [
  ex('Pha cùng lúc', EASY, `
Hai ly đang được pha lần lượt. Bạn sửa để chúng được pha cùng lúc.`,
    'Đổi «let» thành «async let», rồi «await» ở nơi cần kết quả.', `
Cả hai ly được pha ngay từ đầu, nên thời gian chỉ còn bằng ly lâu nhất.`,
    swift({ title: 'Đề bài', run: 'Olong và Đào' })`
func brew(_ name: String) async -> String {
    try? await Task.sleep(for: .milliseconds(100))
    return name
}
let a = await brew("Olong")
let b = await brew("Đào")
print("\(a) và \(b)")`,
    swift({ title: 'Lời giải', run: 'Olong và Đào' })`
func brew(_ name: String) async -> String {
    try? await Task.sleep(for: .milliseconds(100))
    return name
}
async let a = brew("Olong")
async let b = brew("Đào")
print("\(await a) và \(await b)")`),
  ex('Kho chung', MID, `
Năm mươi việc cùng trừ kho một lúc. Bạn đổi kho để đoạn code biên dịch được và lần nào cũng ra 50.`,
    'Đổi một từ ở phần khai báo kho, rồi thêm «await» ở nơi dùng.', `
«actor» cho các lời gọi xếp hàng vào từng cái một. Vì phải chờ tới lượt nên bên ngoài cần «await».`,
    swift({ title: 'Đề bài', bad: ['data race', 'Sendable', 'main actor-isolated'] })`
class Stock {
    private(set) var cups = 100
    func take() { cups -= 1 }
}
let stock = Stock()
await withTaskGroup(of: Void.self) { group in
    for _ in 1...50 {
        group.addTask { stock.take() }
    }
}
print(stock.cups)`,
    swift({ title: 'Lời giải', run: '50' })`
actor Stock {
    private(set) var cups = 100
    func take() { cups -= 1 }
}
let stock = Stock()
await withTaskGroup(of: Void.self) { group in
    for _ in 1...50 {
        group.addTask { await stock.take() }
    }
}
print(await stock.cups)`)],
'phien-ban': [
  ex('Nhật ký chỉ có khi chạy thử', EASY, `
Hàm «log» đang in nhật ký trong mọi bản, kể cả bản đưa cho khách. Bạn sửa để nó chỉ in khi chạy thử.`,
    'Bọc phần thân hàm trong «#if DEBUG … #endif».', `
Nơi gọi không phải sửa gì. Hàm «log» vẫn còn, chỉ là rỗng trong bản phát hành. Lệnh «swiftc» không bật «DEBUG» nên ở đây dòng nhật ký biến mất, còn bấm Run trong Xcode thì bạn vẫn thấy nó.`,
    swift({ title: 'Đề bài', run: 'LOG: bắt đầu tính tiền\n90' })`
func log(_ text: String) {
    print("LOG:", text)
}
log("bắt đầu tính tiền")
print(90)`,
    swift({ title: 'Lời giải', run: '90' })`
func log(_ text: String) {
    #if DEBUG
    print("LOG:", text)
    #endif
}
log("bắt đầu tính tiền")
print(90)`),
  ex('Đổi tên mà không ai phải sửa ngay', MID, `
Bạn vừa đổi tên «calc()» thành «total()», và hai dòng cuối do đồng đội viết không biên dịch được nữa. Không sửa hai dòng đó, bạn làm cho chúng chạy lại, đồng thời để Swift nhắc đồng đội chuyển sang tên mới.`,
    'Viết lại «calc()» cho nó gọi «total()», rồi gắn «@available(*, deprecated, renamed: …)» lên trên.', `
Cách tính chỉ nằm ở «total()» nên không sợ hai hàm ra hai kết quả khác nhau. Khi cả nhóm đã chuyển xong, bạn xoá «calc()» đi.`,
    swift({ title: 'Đề bài', bad: "has no member 'calc'" })`
struct Bill {
    let prices: [Int]
    func total() -> Int { prices.reduce(0, +) }
}
let bill = Bill(prices: [35, 55])
print(bill.calc())`,
    swift({ title: 'Lời giải', run: '90' })`
struct Bill {
    let prices: [Int]
    func total() -> Int { prices.reduce(0, +) }

    @available(*, deprecated, renamed: "total()")
    func calc() -> Int { total() }
}
let bill = Bill(prices: [35, 55])
print(bill.calc())`),
  ex('Gom câu hỏi phiên bản về một nơi', MID, `
Hai màn hình đều hỏi «#available» giống hệt nhau. Bạn gom việc đó vào một hàm «icon», để sau này bỏ iOS 18 thì chỉ phải sửa một nơi.`,
    'Hàm «icon(_:)» hỏi «#available» rồi gọi «newIcon» hoặc «oldIcon». Hai màn hình chỉ còn gọi «icon».', `
Màn hình không cần biết có hai kiểu icon nữa. Thêm màn hình thứ ba cũng không phải chép lại câu hỏi.`,
    swift({ title: 'Đề bài', now: 'Chạy đúng, nhưng câu hỏi về phiên bản bị chép hai lần' })`
@available(iOS 26, macOS 26, *)
func newIcon(_ name: String) -> String { "kính \(name)" }
func oldIcon(_ name: String) -> String { "phẳng \(name)" }

func payScreen() {
    if #available(iOS 26, macOS 26, *) {
        print(newIcon("ví"))
    } else {
        print(oldIcon("ví"))
    }
}
func menuScreen() {
    if #available(iOS 26, macOS 26, *) {
        print(newIcon("ly"))
    } else {
        print(oldIcon("ly"))
    }
}
payScreen()
menuScreen()`,
    swift({ title: 'Lời giải', want: 'In ra giống hệt như trước' })`
@available(iOS 26, macOS 26, *)
func newIcon(_ name: String) -> String { "kính \(name)" }
func oldIcon(_ name: String) -> String { "phẳng \(name)" }

func icon(_ name: String) -> String {
    if #available(iOS 26, macOS 26, *) {
        newIcon(name)
    } else {
        oldIcon(name)
    }
}
func payScreen() { print(icon("ví")) }
func menuScreen() { print(icon("ly")) }
payScreen()
menuScreen()`)],
'khong-sao-chep': [
  ex('Xem phiếu mà không lấy mất', EASY, `
Hàm «check» chỉ cần xem số phiếu, nhưng nó lại lấy luôn phiếu của khách nên dòng sau không dùng được nữa. Bạn sửa **một từ**.`,
    'Tham số đang ghi «consuming». Bạn cần mức chỉ cho mượn để xem.', `
Với «borrowing», phiếu vẫn thuộc về «pay» sau khi gọi «check», nên «use()» mới có phiếu để dùng.`,
    swift({ title: 'Đề bài', bad: "'ticket' consumed more than once" })`
struct Ticket: ~Copyable {
    let number: Int
    consuming func use() { print("Dùng phiếu", number) }
}
func check(_ ticket: consuming Ticket) -> Bool {
    ticket.number > 0
}
func pay() {
    let ticket = Ticket(number: 7)
    if check(ticket) { ticket.use() }
}
pay()`,
    swift({ title: 'Lời giải', run: 'Dùng phiếu 7' })`
struct Ticket: ~Copyable {
    let number: Int
    consuming func use() { print("Dùng phiếu", number) }
}
func check(_ ticket: borrowing Ticket) -> Bool {
    ticket.number > 0
}
func pay() {
    let ticket = Ticket(number: 7)
    if check(ticket) { ticket.use() }
}
pay()`),
  ex('Két lúc nào cũng được khoá', MID, `
Hàm «sell» mở két, nhưng có lúc thoát ra sớm và bỏ két mở luôn. Bạn viết struct «Drawer» để két tự khoá trong mọi trường hợp, và trong «sell» không còn dòng nào phải nhớ khoá két.`,
    '«Drawer» là «~Copyable». Mở két trong «init», khoá két trong «deinit».', `
«drawer» hết đời khi hàm kết thúc, dù là đi hết hàm hay «return» ở giữa. Dùng «defer» cũng được, nhưng khi đó hàm nào mở két cũng phải tự nhớ viết dòng «defer».`,
    swift({ title: 'Đề bài', run: 'Mở két\nThu 35\nKhoá két\nMở két' })`
func sell(_ price: Int) {
    print("Mở két")
    if price <= 0 { return }
    print("Thu", price)
    print("Khoá két")
}
sell(35)
sell(0)`,
    swift({ title: 'Lời giải', run: 'Mở két\nThu 35\nKhoá két\nMở két\nKhoá két' })`
struct Drawer: ~Copyable {
    init() { print("Mở két") }
    func add(_ amount: Int) { print("Thu", amount) }
    deinit { print("Khoá két") }
}
func sell(_ price: Int) {
    let drawer = Drawer()
    if price <= 0 { return }
    drawer.add(price)
}
sell(35)
sell(0)`),
  ex('Ngày bán chạy nhất trong tuần', HARD, `
Bạn viết hàm «bestDay» nhận một «Span<Int>» và trả về vị trí của ngày có doanh thu cao nhất. Cùng một hàm đó phải dùng được cho cả «Array» lẫn «InlineArray».`,
    'Đi qua «days.indices», giữ lại vị trí của số lớn nhất từng gặp.', `
Hàm chỉ thấy một dãy số nằm liền nhau, nên không cần biết dữ liệu thuộc loại mảng nào và cũng không phải chép ra. Với dãy trống, hàm trả về 0. Nếu điều đó có thể gây hiểu nhầm, bạn đổi kiểu trả về thành «Int?».`,
    swift({ title: 'Đề bài', bad: "cannot find 'bestDay' in scope" })`
// viết bestDay ở đây
func report() {
    let week: [7 of Int] = [90, 120, 80, 100, 150, 300, 280]
    let weekend = [300, 280]
    print(bestDay(week.span), bestDay(weekend.span))
}
report()`,
    swift({ title: 'Lời giải', run: '5 0' })`
func bestDay(_ days: Span<Int>) -> Int {
    var best = 0
    for i in days.indices where days[i] > days[best] {
        best = i
    }
    return best
}
func report() {
    let week: [7 of Int] = [90, 120, 80, 100, 150, 300, 280]
    let weekend = [300, 280]
    print(bestDay(week.span), bestDay(weekend.span))
}
report()`)],
'package': [
  ex('Đọc kết quả test rồi sửa hàm', EASY, `
Đơn từ 200 trở lên thì không tính phí giao hàng. Test dưới đây hỏng ở đúng một bộ số. Bạn đọc kết quả rồi sửa **hàm**, không sửa test.`,
    'Bộ số bị hỏng nằm đúng ngay mốc.', `
Test cho biết với đơn 200, hàm trả về 20 trong khi phải là 0. Vậy là dấu so sánh đã bỏ sót đúng con số ở mốc.`,
    swift({ title: 'Đề bài', run: '✘ Test fee(total:want:) recorded an issue with 2 arguments total → 200, want → 0: Expectation failed: deliveryFee(for: total) == want\n↳ deliveryFee(for: total) == want → false\n↳   deliveryFee(for: total) → 20\n↳   want → 0\n✘ Test fee(total:want:) with 3 test cases failed with 1 issue.\n✘ Test run with 1 test in 0 suites failed with 1 issue.' })`
import Testing

func deliveryFee(for total: Int) -> Int {
    total > 200 ? 0 : 20
}

@Test(arguments: [(199, 20), (200, 0), (500, 0)])
func fee(total: Int, want: Int) {
    #expect(deliveryFee(for: total) == want)
}`,
    swift({ title: 'Lời giải', run: '✔ Test fee(total:want:) with 3 test cases passed.\n✔ Test run with 1 test in 0 suites passed.' })`
import Testing

func deliveryFee(for total: Int) -> Int {
    total >= 200 ? 0 : 20
}

@Test(arguments: [(199, 20), (200, 0), (500, 0)])
func fee(total: Int, want: Int) {
    #expect(deliveryFee(for: total) == want)
}`),
  ex('Viết test cho trường hợp phải từ chối', MID, `
Hàm «take» không cho lấy quá số ly còn trong kho, nhưng mới chỉ có test cho lúc đủ hàng. Bạn viết thêm hai test: lấy đúng bằng số còn lại thì vẫn được, và lấy quá thì báo lỗi «notEnough».`,
    'Trường hợp báo lỗi dùng «#expect(throws: StockError.notEnough) { … }».', `
Test ở đúng mốc cho bạn biết dấu «<=» viết đúng hay chưa. Test báo lỗi thì giữ cho hàm không lặng lẽ trả về số âm sau một lần sửa nào đó.`,
    swift({ title: 'Đề bài', run: '✔ Test enough() passed.\n✔ Test run with 1 test in 0 suites passed.' })`
import Testing

enum StockError: Error { case notEnough }

func take(_ cups: Int, from stock: Int) throws -> Int {
    guard cups <= stock else { throw StockError.notEnough }
    return stock - cups
}
@Test func enough() throws {
    #expect(try take(3, from: 5) == 2)
}
// viết thêm hai test ở đây`,
    swift({ title: 'Lời giải', run: '✔ Test enough() passed.\n✔ Test exactly() passed.\n✔ Test tooMany() passed.\n✔ Test run with 3 tests in 0 suites passed.' })`
import Testing

enum StockError: Error { case notEnough }

func take(_ cups: Int, from stock: Int) throws -> Int {
    guard cups <= stock else { throw StockError.notEnough }
    return stock - cups
}
@Test func enough() throws {
    #expect(try take(3, from: 5) == 2)
}
@Test func exactly() throws {
    #expect(try take(5, from: 5) == 0)
}
@Test func tooMany() {
    #expect(throws: StockError.notEnough) {
        try take(6, from: 5)
    }
}`),
  ex('Test lúc đạt lúc hỏng', HARD, `
Giờ vàng là từ 14 giờ tới trước 16 giờ. Test dưới đây chỉ đạt khi bạn chạy nó đúng vào khoảng đó. Bạn sửa để test lúc nào cũng cho cùng một kết quả, mà những nơi đang gọi «isGoldenHour()» không phải sửa gì.`,
    'Cho hàm nhận giờ làm tham số. Muốn nơi gọi cũ vẫn chạy thì tham số đó phải có giá trị mặc định.', `
App vẫn gọi «isGoldenHour()» như cũ, còn test tự đưa giờ vào nên thử được cả những mốc sát rìa. Gặp ngày tháng, số ngẫu nhiên hay dữ liệu lấy từ mạng, bạn cũng làm theo cách này: đưa chúng vào hàm từ bên ngoài.`,
    swift({ title: 'Đề bài', now: 'Đạt hay hỏng là tuỳ vào giờ bạn chạy' })`
import Foundation
import Testing

func isGoldenHour() -> Bool {
    let hour = Calendar.current.component(.hour, from: .now)
    return (14..<16).contains(hour)
}
@Test func golden() {
    #expect(isGoldenHour())
}`,
    swift({ title: 'Lời giải', run: '✔ Test golden(hour:want:) with 4 test cases passed.\n✔ Test run with 1 test in 0 suites passed.' })`
import Foundation
import Testing

func isGoldenHour(
    at hour: Int = Calendar.current.component(.hour, from: .now)
) -> Bool {
    (14..<16).contains(hour)
}
@Test(arguments: [(13, false), (14, true), (15, true), (16, false)])
func golden(hour: Int, want: Bool) {
    #expect(isGoldenHour(at: hour) == want)
}`)],
'du-an': [
  ex('Yêu cầu 1: giờ vàng', EASY, `
Chủ tiệm muốn có phiếu “giờ vàng” giảm nửa giá, chỉ dùng cho đơn từ 200 trở xuống. Bạn viết «HalfOff» mà không sửa gì trong «Cart».`,
    'Viết một struct mới tuân theo «Voucher».', `
Đơn 90 được giảm 45, mà bạn không phải mở lại code của giỏ hàng. Đó chính là cái lợi của protocol.`,
    swift({ title: 'Đề bài', bad: "cannot find 'HalfOff' in scope" })`
// viết HalfOff ở đây
var cart = Cart()
let tea = MenuItem(name: "Olong", price: 45)
try cart.add(tea, count: 2)
print(try cart.pay([HalfOff()]))`,
    swift({ title: 'Lời giải', run: '45' })`
struct HalfOff: Voucher {
    let name = "Giờ vàng"
    func discount(for total: Int) -> Int {
        total <= 200 ? total / 2 : 0
    }
}
var cart = Cart()
let tea = MenuItem(name: "Olong", price: 45)
try cart.add(tea, count: 2)
print(try cart.pay([HalfOff()]))`),
  ex('Yêu cầu 2: món bán chạy', MID, `
Từ các dòng đơn trong ngày, bạn in ra từng món cùng tổng số ly, món nào bán nhiều nhất thì đứng trước.`,
    'Dùng một Dictionary có khoá là «MenuItem» và giá trị mặc định là 0.', `
«MenuItem» đã là «Hashable» nên làm khoá được. Cách tra «[_, default: 0]» giúp bạn khỏi kiểm tra «nil».`,
    swift({ title: 'Đề bài', run: '[]' })`
let olong = MenuItem(name: "Olong", price: 35)
let peach = MenuItem(name: "Đào", price: 40)
let day = [OrderLine(item: olong, count: 2),
           OrderLine(item: peach, count: 5),
           OrderLine(item: olong, count: 1)]
var sold: [MenuItem: Int] = [:]
// đếm ở đây
let top = sold.sorted { $0.value > $1.value }
print(top.map { "\($0.key.name) \($0.value)" })`,
    swift({ title: 'Lời giải', run: '["Đào 5", "Olong 3"]' })`
let olong = MenuItem(name: "Olong", price: 35)
let peach = MenuItem(name: "Đào", price: 40)
let day = [OrderLine(item: olong, count: 2),
           OrderLine(item: peach, count: 5),
           OrderLine(item: olong, count: 1)]
var sold: [MenuItem: Int] = [:]
for line in day {
    sold[line.item, default: 0] += line.count
}
let top = sold.sorted { $0.value > $1.value }
print(top.map { "\($0.key.name) \($0.value)" })`),
  ex('Yêu cầu 3: mua 2 tặng 1', HARD, `
Phiếu này phải nhìn được **từng dòng**: cứ đủ 3 ly trong cùng một dòng thì khách chỉ trả tiền 2 ly. Protocol «Voucher» chỉ cho biết tổng tiền, nên bạn hãy viết một protocol mới tên «LineVoucher» và hàm tính tiền cho nó.`,
    'Số ly được tặng của một dòng là «count / 3», còn giá một ly là «total / count».', `
Mua 7 ly thì được tặng 2, nên giảm 70. Khi yêu cầu mới không vừa với protocol cũ, thêm một protocol nhỏ thường gọn hơn là nhồi thêm vào protocol đang có.`,
    swift({ title: 'Đề bài', bad: 'cannot find' })`
// viết LineVoucher và BuyTwoGetOne ở đây
var cart = Cart()
try cart.add(MenuItem(name: "Olong", price: 35), count: 7)
let deal: any LineVoucher = BuyTwoGetOne()
print(deal.discount(for: cart.lines))`,
    swift({ title: 'Lời giải', run: '70' })`
protocol LineVoucher {
    func discount(for lines: [OrderLine]) -> Int
}
struct BuyTwoGetOne: LineVoucher {
    func discount(for lines: [OrderLine]) -> Int {
        lines.reduce(0) { sum, line in
            sum + line.count / 3 * (line.total / line.count)
        }
    }
}
var cart = Cart()
try cart.add(MenuItem(name: "Olong", price: 35), count: 7)
let deal: any LineVoucher = BuyTwoGetOne()
print(deal.discount(for: cart.lines))`),
  ex('Yêu cầu 4: phiếu lớn hơn đơn', HARD, `
Khách đưa phiếu bớt 50 cho đơn 35, và máy báo phải trả **âm 15**. Test dưới đây đã chỉ ra lỗi. Bạn sửa «Cart» để số phải trả không bao giờ nhỏ hơn 0, dù sau này có thêm loại phiếu nào.`,
    'Số tiền được giảm không thể lớn hơn tổng đơn. Hàm «min» giúp bạn chặn điều đó.', `
Bạn cũng sửa được trong «AmountOff», nhưng khi đó phiếu nào viết sau này cũng phải tự nhớ. Mọi loại phiếu đều đi qua «Cart», nên chặn ở đây là chắc nhất. Viết test trước rồi mới sửa giúp bạn biết đúng lúc nào thì xong.`,
    swift({ title: 'Đề bài', run: '✘ Test bigVoucher() recorded an issue: Expectation failed: total == 0\n↳ total == 0 → false\n↳   total → -15\n✘ Test bigVoucher() failed with 1 issue.\n✘ Test run with 1 test in 0 suites failed with 1 issue.' })`
import Testing

@Test func bigVoucher() throws {
    var cart = Cart()
    try cart.add(MenuItem(name: "Olong", price: 35))
    let total = try cart.pay([AmountOff(amount: 50, from: 0)])
    #expect(total == 0)
}`,
    swift({ title: 'Lời giải', run: '✔ Test bigVoucher() passed.\n✔ Test run with 1 test in 0 suites passed.' })`
import Testing

struct Cart {
    private(set) var lines: [OrderLine] = []
    var subtotal: Int { lines.reduce(0) { $0 + $1.total } }

    init() {}

    mutating func add(
        _ item: MenuItem, size: CupSize = .medium, count: Int = 1
    ) throws {
        guard count > 0 else { throw CartError.badCount(count) }
        lines.append(OrderLine(item: item, size: size, count: count))
    }
    func discount(_ vouchers: [any Voucher]) -> Int {
        let best = vouchers.map { $0.discount(for: subtotal) }.max()
        return min(best ?? 0, subtotal)
    }
    func pay(_ vouchers: [any Voucher] = []) throws -> Int {
        guard !lines.isEmpty else { throw CartError.empty }
        return subtotal - discount(vouchers)
    }
}
@Test func bigVoucher() throws {
    var cart = Cart()
    try cart.add(MenuItem(name: "Olong", price: 35))
    let total = try cart.pay([AmountOff(amount: 50, from: 0)])
    #expect(total == 0)
}`)]
});
