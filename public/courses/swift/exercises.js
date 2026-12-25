// Bài tập từng chương. start = đề bài, sol = lời giải; cả hai đều được tools/check-code.mjs chạy thử.
/* I. Nền tảng */
Object.assign(EX, {
'hang-bien': [
  ex('Sửa cho biên dịch được', EASY, `
Đoạn code có hai lỗi. Sửa sao cho in ra «Tiệm Mây bán 5 ly», và chỉ dùng «var» ở chỗ thật sự cần.`,
    'Cái nào bị gán lại? Kiểu của nó là gì?', `
Chỉ «sold» bị sửa nên chỉ nó là «var». Và «sold» là «Int», nên phải cộng một số, không phải chuỗi.`,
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
Đổi giá trị của «left» và «right» cho nhau trong **một dòng**, không tạo thêm biến.`,
    'Tuple gán được cho tuple.', `
Vế phải được tính xong hết rồi mới gán, nên không bị ghi đè. Swift cũng có sẵn hàm «swap(&left, &right)».`,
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
Ba người chia nhau hoá đơn 100 nghìn. In ra mỗi người trả bao nhiêu nghìn (số nguyên) và còn dư mấy nghìn.`,
    'Hai toán tử: một cái chia, một cái lấy dư.', `
«/» giữa hai «Int» bỏ phần dư, «%» lấy đúng phần dư đó.`,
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
Ba khách chấm 5, 4, 4 sao. Đoạn code in ra «4.0», trong khi đúng phải là khoảng 4,33. Sửa lại.`,
    'Phép chia xảy ra giữa hai kiểu nào, trước hay sau khi đổi sang «Double»?', `
«Double(sum / count)» chia hai số nguyên trước, mất phần lẻ rồi mới đổi. Phải đổi **trước** khi chia.`,
    swift({ title: 'Đề bài', run: '4.0' })`
let sum = 5 + 4 + 4
let count = 3
print(Double(sum / count))`,
    swift({ title: 'Lời giải', run: /^4\.33/ })`
let sum = 5 + 4 + 4
let count = 3
print(Double(sum) / Double(count))`)],
'chuoi': [
  ex('Viết tắt tên món', EASY, `
Từ «"trà sữa olong"» tạo ra «"TSO"»: chữ cái đầu mỗi từ, viết hoa.`,
    '«split(separator: " ")» cắt chuỗi thành các từ. «first» trả về optional.', `
Mỗi từ là một «Substring», có «first» như chuỗi. «if let» bỏ qua trường hợp từ rỗng.`,
    swift({ title: 'Đề bài', run: 'Kết quả:' })`
let name = "trà sữa olong"
var short = ""
// duyệt từng từ ở đây
print("Kết quả:", short)`,
    swift({ title: 'Lời giải', run: 'Kết quả: TSO' })`
let name = "trà sữa olong"
var short = ""
for word in name.split(separator: " ") {
    if let letter = word.first {
        short += letter.uppercased()
    }
}
print("Kết quả:", short)`),
  ex('Che số điện thoại', MID, `
In «0901234567» thành «*******567»: chỉ giữ ba số cuối.`,
    'Có «suffix(_:)», và «String(repeating:count:)».', `
Tính số dấu sao từ «count» nên số dài ngắn đều đúng. Không cần đụng tới «String.Index».`,
    swift({ title: 'Đề bài', bad: "cannot find 'hidden' in scope" })`
let phone = "0901234567"
print(hidden)`,
    swift({ title: 'Lời giải', run: '*******567' })`
let phone = "0901234567"
let stars = String(repeating: "*", count: phone.count - 3)
let hidden = stars + phone.suffix(3)
print(hidden)`)],
'optional': [
  ex('Bỏ hết dấu chấm than', EASY, `
Đoạn code crash khi khách gõ chữ. Sửa để gõ sai thì coi như mua **1** ly.`,
    'Đây là trường hợp có giá trị thay thế hợp lý.', `
«??» vừa mở hộp vừa cho giá trị khi rỗng. Kết quả là «Int» thường.`,
    swift({ title: 'Đề bài', crash: 'Unexpectedly found nil' })`
let typed = "hai"
let cups = Int(typed)!
print("Mua \(cups) ly")`,
    swift({ title: 'Lời giải', run: 'Mua 1 ly' })`
let typed = "hai"
let cups = Int(typed) ?? 1
print("Mua \(cups) ly")`),
  ex('Cần cả hai', MID, `
Chỉ in tổng tiền khi **cả** giá và số lượng đều đọc được. Thiếu một thứ thì in «Thiếu thông tin».`,
    'Một «if let» mở được nhiều optional, cách nhau bằng dấu phẩy.', `
Chỉ cần một cái là «nil» thì cả điều kiện sai, và chạy «else».`,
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
Từ danh sách đơn, tạo một Dictionary đếm mỗi món được gọi mấy lần.`,
    'Tra với giá trị mặc định: «counts[name, default: 0]».', `
Khoá chưa có thì bắt đầu từ 0 rồi cộng 1. Không cần kiểm tra «nil» riêng.`,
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
Có thực đơn và danh sách món còn hàng. In ra các món **hết hàng**, xếp theo bảng chữ cái.`,
    'Hai Set và một phép trừ.', `
«subtracting» giữ những món có trong thực đơn mà không có trong kho. «sorted()» biến Set thành Array có thứ tự.`,
    swift({ title: 'Đề bài', bad: "cannot find 'missing' in scope" })`
let menu: Set = ["Dâu", "Cam", "Olong", "Bưởi"]
let inStock: Set = ["Olong", "Dâu"]
print(missing)`,
    swift({ title: 'Lời giải', run: '["Bưởi", "Cam"]' })`
let menu: Set = ["Dâu", "Cam", "Olong", "Bưởi"]
let inStock: Set = ["Olong", "Dâu"]
let missing = menu.subtracting(inStock).sorted()
print(missing)`)],
're-nhanh': [
  ex('Mua 5 tặng 1', EASY, `
In số thứ tự các ly từ 1 tới 12, nhưng ly thứ 6 và 12 thì in «Tặng».`,
    'Ly tặng là ly có số chia hết cho 6.', `
Dùng «%» để biết chia hết. «if» ở vế phải giúp chỉ phải viết «print» một lần.`,
    swift({ title: 'Đề bài', run: /^1\n2\n3/ })`
for cup in 1...12 {
    print(cup)
}`,
    swift({ title: 'Lời giải', run: '1\n2\n3\n4\n5\nTặng\n7\n8\n9\n10\n11\nTặng' })`
for cup in 1...12 {
    let text = if cup % 6 == 0 { "Tặng" } else { "\(cup)" }
    print(text)
}`),
  ex('Tiết kiệm mua máy pha', MID, `
Mỗi ngày để dành 7 (triệu). Bao nhiêu ngày thì đủ 50? Dùng vòng lặp để đếm.`,
    'Chưa biết trước số lượt thì dùng «while».', `
Kiểm tra trước mỗi lượt. Sau 7 ngày được 49, chưa đủ, nên cần ngày thứ 8.`,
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
Dùng «switch» với khoảng: dưới 50 điểm là «Đồng», 50 tới 99 là «Bạc», từ 100 là «Vàng».`,
    'Khoảng một phía: «100...» là từ 100 trở lên, «..<50» là dưới 50.', `
Ba khoảng phủ hết mọi số, nhưng Swift không tự suy ra điều đó với số, nên vẫn cần «default» cho nhánh cuối.`,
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
Đơn «("giao", 0)» phải in «Đơn trống», nhưng đang in «Giao hàng». Sửa mà không thêm case mới.`,
    'Swift thử các case theo thứ tự nào?', `
Case đứng trên khớp trước là xong. Trường hợp đặc biệt phải đặt lên trên trường hợp chung.`,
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
Viết hàm sao cho dòng «print» cuối biên dịch được và in ra «Olong: 3 ly, 105».`,
    'Nhìn nơi gọi: tham số đầu không có nhãn, tham số thứ hai có nhãn «times».', `
«_» bỏ nhãn cho tham số đầu. «times count» cho nơi gọi đọc xuôi, còn trong hàm dùng tên «count» rõ nghĩa hơn.`,
    swift({ title: 'Đề bài', bad: "cannot find 'bill' in scope" })`
// viết hàm bill ở đây, mỗi ly giá 35
print(bill("Olong", times: 3))`,
    swift({ title: 'Lời giải', run: 'Olong: 3 ly, 105' })`
func bill(_ name: String, times count: Int) -> String {
    "\(name): \(count) ly, \(count * 35)"
}
print(bill("Olong", times: 3))`),
  ex('San phẳng các lớp if', MID, `
Viết lại hàm bằng «guard» để không còn «if» lồng nhau. Kết quả giữ nguyên.`,
    'Mỗi điều kiện không đạt thì thoát ngay với thông báo của nó.', `
Trường hợp lỗi nằm gọn ở đầu hàm, việc chính nằm sát lề trái ở cuối. «phone» và «cups» dùng được tới hết hàm.`,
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
print(ship(nil, "2"))`)],
'closure': [
  ex('Bỏ vòng lặp', EASY, `
Viết lại bằng «filter», «map» và «reduce»: tổng tiền các món từ 40 trở lên, sau khi mỗi món giảm 5.`,
    'Lọc trước, giảm giá sau, rồi cộng lại.', `
50 và 40 được giữ, thành 45 và 35, cộng lại 80. Mỗi bước nói rõ một việc.`,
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
Viết «apply(_:times:)»: nhận giá, số lần, và một closure đổi giá; áp dụng closure đó đúng số lần. Giảm nửa giá 80 ba lần phải ra 10.`,
    'Tham số cuối có kiểu «(Int) -> Int», để nơi gọi viết được trailing closure.', `
Hàm không cần biết đổi giá kiểu gì. Phần khác nhau do closure quyết định.`,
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
print(apply(80, times: 3) { $0 / 2 })`)],
'capture': [
  ex('Máy phát số có bước nhảy', MID, `
Viết «makeCounter(step:)» trả về một closure. Mỗi lần gọi, closure tăng thêm «step» rồi trả về số mới. Hai máy phải đếm riêng.`,
    'Biến đếm nằm trong hàm, ngoài closure.', `
Mỗi lời gọi «makeCounter» tạo một biến «count» mới, nên hai máy không đụng nhau. Closure giữ cả «count» lẫn «step».`,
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
Tiệm gửi báo giá cho khách rồi mới tăng giá. Báo giá phải giữ giá cũ là 35, nhưng đang in 50. Sửa bằng cách chỉ đụng vào dòng tạo closure.`,
    'Closure đang giữ biến, hay giữ giá trị?', `
Capture list «[price]» chụp giá trị ngay lúc tạo closure.`,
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
Tạo enum «Payment»: tiền mặt kèm số tiền khách đưa, hoặc chuyển khoản kèm mã giao dịch. Viết hàm mô tả để in đúng hai dòng «Đưa 100» và «Mã A7».`,
    'Hai case, mỗi case một associated value khác kiểu.', `
Tiền mặt không thể có mã giao dịch và ngược lại, vì enum không cho chỗ để ghi.`,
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
Đơn đi từ chờ → pha → xong. Thêm vào enum một property «next» trả về trạng thái kế tiếp, hoặc «nil» nếu đã xong.`,
    'Enum cũng có computed property. Bên trong, «switch self».', `
Không có «default», nên sau này thêm trạng thái mới thì trình biên dịch nhắc bạn sửa «next».`,
    swift({ title: 'Đề bài', bad: "has no member 'next'" })`
enum Status {
    case waiting, brewing, done
}
var status: Status? = .waiting
while let now = status {
    print(now)
    status = now.next
}`,
    swift({ title: 'Lời giải', run: 'waiting\nbrewing\ndone' })`
enum Status {
    case waiting, brewing, done

    var next: Status? {
        switch self {
        case .waiting: .brewing
        case .brewing: .done
        case .done: nil
        }
    }
}
var status: Status? = .waiting
while let now = status {
    print(now)
    status = now.next
}`)],
'struct-class': [
  ex('Đoán kết quả', EASY, `
Không chạy, hãy đoán đoạn này in ra gì. Rồi đổi «class» thành «struct» (nhớ đổi «let b» thành «var b») và đoán lại.`,
    'Có mấy ly trà thật sự tồn tại?', `
Với class chỉ có **một** object, «a» và «b» cùng trỏ tới, nên in «0». Với struct, «b» là bản sao, sửa «b» không đụng «a», nên in «50».`,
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
Vòng lặp muốn giảm 5 cho mọi món, nhưng mảng không đổi. Vì sao? Sửa lại, vẫn giữ struct.`,
    'Biến của vòng lặp là bản sao hay chính phần tử trong mảng?', `
«drink» là bản sao, sửa xong rồi bỏ đi. Phải sửa thẳng phần tử qua chỉ số, hoặc tạo mảng mới bằng «map».`,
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
Đổi số lượng mà tổng không đổi theo. Sửa struct để không bao giờ lệch nữa.`,
    'Có cần lưu «total» không, khi tính được nó từ hai property kia?', `
Computed property tính lại mỗi lần đọc. Bớt một thứ phải nhớ cập nhật.`,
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
Mỗi khi «price» đổi sang giá **khác**, thêm giá cũ vào «history». Gán lại đúng giá cũ thì không ghi.`,
    '«didSet» có sẵn «oldValue».', `
«didSet» chạy cả khi gán lại giá trị cũ, nên phải tự so sánh.`,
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
print(item.history)`)],
'method': [
  ex('Bộ đếm có giới hạn', EASY, `
Thêm method «pour()» trừ 1 ly nếu còn, và trả về «true» nếu rót được. Hết thì trả về «false».`,
    'Method này sửa property của struct.', `
Cần «mutating». «guard» thoát sớm khi hết hàng, nên «cups» không bao giờ âm.`,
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
Viết «struct Menu» bọc một mảng tên món, có subscript theo số thứ tự **từ 1**, trả về «nil» nếu ngoài phạm vi.`,
    'Kiểm tra bằng «items.indices.contains(...)».', `
Subscript trả về «String?» nên nơi gọi buộc phải nghĩ tới trường hợp gõ sai số.`,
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
Viết «init?» cho «Heat»: chỉ nhận nhiệt độ từ 0 tới 100.`,
    '«guard ... else { return nil }».', `
Kiểm tra một lần lúc tạo. Từ đó về sau mọi «Heat» đều hợp lệ.`,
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
        guard 0...100 ~= degrees else { return nil }
        self.degrees = degrees
    }
}
let ok: Heat? = Heat(80)
let hot: Heat? = Heat(500)
print(ok?.degrees ?? -1, hot?.degrees ?? -1)`),
  ex('Hai cách tạo một hoá đơn', MID, `
Thêm cách tạo «Bill» từ một mảng giá, nhưng vẫn giữ được «Bill(total:count:)» có sẵn.`,
    'Viết «init» ở đâu để không mất memberwise initializer?', `
Đặt trong «extension», và gọi «self.init» để không lặp lại việc gán.`,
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
Tạo «Member» kế thừa «Customer», viết lại «pay» để giảm 10%, và dùng lại phép tính của lớp cha.`,
    '«super.pay(...)» cho bạn kết quả của cha.', `
Gọi «super» thay vì chép lại phép tính: sau này cha đổi phí thì con tự đúng theo.`,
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
Đoạn code không biên dịch được. Chỉ đổi thứ tự các dòng để sửa.`,
    'Con lấp phần của con, gọi lên cha, rồi mới sửa phần của cha.', `
«level» phải có trước «super.init». «name» thuộc về cha, nên chỉ sửa được sau khi cha khởi tạo xong.`,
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
Viết lại bằng **một dòng** dùng «?.» và «??», kết quả giữ nguyên.`,
    'Nối thẳng tới «count», rồi cho giá trị thay thế.', `
Gặp «nil» ở bất cứ tầng nào thì cả chuỗi là «nil», và «??» lo phần đó.`,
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
Mảng «[Any]» lẫn lộn số và chữ. Tính tổng, tính cả chữ đọc được thành số.`,
    'Hai lần thử: «as? Int», rồi «as? String» và «Int(...)».', `
«3 + 4 + 5 = 12», «"x"» bị bỏ qua. Trong code thật, hãy tránh để dữ liệu thành «[Any]» ngay từ đầu.`,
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
Viết «pay(_:for:)»: đưa thiếu thì ném «PayError.short» kèm số tiền thiếu, đủ thì trả về tiền thối.`,
    '«guard» rồi «throw», số thiếu là associated value.', `
Lỗi mang theo con số cụ thể, nên nơi bắt lỗi báo được cho khách.`,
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
Tủ lạnh phải được khoá lại dù lấy đồ thành công hay hỏng. Hiện khi hỏng thì tủ vẫn mở. Sửa bằng cách chuyển **một** dòng.`,
    'Có từ khoá hẹn một việc cho lúc ra khỏi hàm.', `
Đặt «defer» ngay sau khi mở, trước dòng có thể ném lỗi. Ra bằng «return» hay «throw» thì nó đều chạy.`,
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
do { _ = try take(0) } catch { print("Lỗi") }`)],
'arc': [
  ex('Tìm vòng giữ nhau', MID, `
Tiệm giữ nhân viên, nhân viên giữ tiệm. Sửa **một từ** để cả hai được huỷ.`,
    'Chiều nào là chiều “thuộc về”? Chiều còn lại nên là «weak».', `
Tiệm sở hữu nhân viên, nên chiều từ nhân viên về tiệm là «weak».`,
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
«Timer» cất closure, closure dùng «self». Sửa để «Huỷ đồng hồ» được in ra, và closure vẫn chạy đúng khi đồng hồ còn sống.`,
    '«[weak self]», rồi «guard let self else { return }».', `
Trong lúc closure chạy, «self» vừa mở giữ object tạm thời, xong là buông. Không còn vòng.`,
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
Sửa để đổi chỗ món đầu và món cuối trong mảng.`,
    'Array có sẵn một method cho việc này.', `
«swapAt» chỉ sửa mảng **một** lần, nên không có hai lần truy cập chồng nhau.`,
    swift({ title: 'Đề bài', bad: 'overlapping accesses' })`
var menu = ["Olong", "Đào", "Dâu"]
swap(&menu[0], &menu[2])
print(menu)`,
    swift({ title: 'Lời giải', run: '["Dâu", "Đào", "Olong"]' })`
var menu = ["Olong", "Đào", "Dâu"]
menu.swapAt(0, 2)
print(menu)`)]
});

/* V. Trừu tượng */
Object.assign(EX, {
'mo-rong': [
  ex('Phần tử an toàn cho mọi mảng', EASY, `
Thêm vào «Array» một subscript «[safe: i]» trả về «nil» khi ngoài phạm vi.`,
    'Trong extension của «Array», kiểu phần tử tên là «Element».', `
Một extension nhỏ dùng được cho mảng của mọi kiểu.`,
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
«DrinkSize» và «DrinkIce» chỉ dùng cho «Drink». Đưa chúng vào trong và bỏ phần tên thừa.`,
    'Bên trong «Drink» chỉ cần gọi là «Size» và «Ice».', `
Nơi gọi không đổi, vì «.large» và «.less» được suy ra từ kiểu của tham số.`,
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
Viết protocol «Discount» có một hàm «apply(to:)», và hai kiểu: giảm theo phần trăm, giảm một số tiền cố định (không xuống dưới 0).`,
    'Hai struct, cùng một hàm, khác phần thân.', `
Thêm kiểu giảm giá mới thì viết thêm struct, vòng lặp không phải sửa.`,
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
  ex('Cam kết còn thiếu', EASY, `
Trình biên dịch nói «Tray» chưa làm đúng cam kết. Sửa «Tray», không sửa protocol.`,
    'Struct tự sửa mình trong method thì cần từ khoá gì?', `
Method sửa «count» nên phải là «mutating». Protocol đã cho phép điều đó.`,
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
Cho «Drink» so sánh được theo số ly đã bán, để «max()» tìm ra món bán chạy nhất.`,
    'Cam kết «Comparable» và viết «<».', `
Các property đều so được bằng «==», nên phần «Equatable» Swift tự viết. Bạn chỉ phải định nghĩa “nhỏ hơn”.`,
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
«Vip» có lời chào riêng, nhưng qua «any Guest» lại in lời chào mẫu. Thêm **một dòng** để sửa.`,
    'Method «greet» có nằm trong protocol không?', `
Không khai báo trong protocol thì Swift chọn bản mẫu ngay lúc biên dịch, theo kiểu của hộp. Khai báo rồi thì chọn theo kiểu thật.`,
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
Server gửi về một **mảng** món, tên khoá viết kiểu «sold_count». Đọc thành «[Drink]» rồi in tổng số ly đã bán.`,
    '«[Drink].self» là kiểu mảng. Việc đổi tên khoá có sẵn một lựa chọn trong «JSONDecoder».', `
Mảng của thứ «Codable» cũng là «Codable», nên không phải viết vòng lặp. «convertFromSnakeCase» đổi «sold_count» thành «soldCount» trước khi khớp tên.`,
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
print(menu.reduce(0) { $0 + $1.soldCount })`)],
'generics': [
  ex('Đếm cho mọi kiểu', MID, `
Viết hàm generic «count(_:in:)» đếm một giá trị xuất hiện mấy lần trong mảng. Dùng được với cả số lẫn chuỗi.`,
    'Cần so sánh bằng, vậy ràng buộc là gì?', `
«T: Equatable» là ràng buộc nhẹ nhất đủ dùng. Đòi «Hashable» hay «Comparable» là đòi thừa.`,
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
Viết «Queue<Element>»: «join» thêm vào cuối, «next» lấy ra người đứng đầu (hoặc «nil»).`,
    'Array có «append» và «removeFirst». Cẩn thận khi mảng rỗng.', `
«removeFirst» trên mảng rỗng sẽ crash, nên phải kiểm tra trước. Hàng đợi lớn thì có kiểu «Deque» trong gói Swift Collections, lấy phần tử đầu nhanh hơn.`,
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
print(line.next() ?? "-", line.next() ?? "-", line.next() ?? "-")`)],
'some-any': [
  ex('Chọn từ khoá đúng', MID, `
Điền «some» hoặc «any» vào hai chỗ «___» để biên dịch được. Chỗ nào dùng được «some» thì ưu tiên «some».`,
    'Mảng có mấy kiểu? Tham số mỗi lần gọi có mấy kiểu?', `
Mảng lẫn hai kiểu nên phải là «any». Tham số mỗi lần gọi chỉ nhận một giá trị nên «some» là đủ, Swift tự mở hộp «any» khi truyền vào.`,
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
for item in items { show(item) }`)],
'pham-vi': [
  ex('Khoá thẻ tích điểm', EASY, `
Ai cũng gán được «points». Sửa để bên ngoài chỉ đọc được, và chỉ tăng qua «earn(_:)» với số dương.`,
    '«private(set)», và một method «mutating».', `
Luật nằm ở một chỗ. Sau này muốn ghi nhật ký tích điểm thì cũng chỉ sửa một chỗ.`,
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

    mutating func earn(_ amount: Int) {
        guard amount > 0 else { return }
        points += amount
    }
}
var card = Card()
card.earn(20)
card.earn(-5)
print(card.points)`)]
});

/* VI. Thực chiến */
Object.assign(EX, {
'toan-tu': [
  ex('Nhân số ly', EASY, `
Cho phép viết «olong * 3» để được tổng tiền ba ly.`,
    'Hai vế khác kiểu nhau cũng được.', `
Tham số trái là «Drink», phải là «Int». Muốn viết được cả «3 * olong» thì thêm một hàm nữa.`,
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
Builder dưới đây chưa hiểu «for». Thêm **một** hàm để biên dịch được.`,
    'Hàm tên là «buildArray», nhận một mảng các phần.', `
Mỗi vòng lặp cho ra một «[String]», nên cả vòng lặp là «[[String]]». Gộp lại bằng «flatMap».`,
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
}`)],
'macro': [
  ex('Ai gọi tôi?', EASY, `
Hàm «note» luôn in «note(_:)» thay vì tên hàm đang gọi nó. Sửa để in ra «open()».`,
    '«#function» đặt ở thân hàm thì là tên của chính hàm đó. Đặt ở đâu để lấy tên nơi gọi?', `
Là giá trị mặc định của tham số thì macro được mở ở **nơi gọi**.`,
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
Hai ly đang được pha lần lượt. Sửa để pha cùng lúc.`,
    '«let» thành «async let», rồi «await» ở chỗ cần kết quả.', `
Cả hai bắt đầu ngay, nên thời gian chỉ còn bằng ly lâu nhất.`,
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
Năm mươi việc cùng trừ kho. Đổi kho để biên dịch được và luôn ra 50.`,
    'Đổi một từ ở khai báo kho, rồi thêm «await» ở nơi dùng.', `
«actor» xếp các lời gọi vào từng cái một. Vì phải chờ tới lượt nên bên ngoài cần «await».`,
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
'du-an': [
  ex('Yêu cầu 1: giờ vàng', EASY, `
Chủ tiệm muốn phiếu “giờ vàng”: giảm nửa giá, chỉ khi đơn từ 200 trở xuống. Viết «HalfOff» mà không sửa gì trong «Cart».`,
    'Một struct mới cam kết «Voucher».', `
Đơn 90 được giảm 45. Không phải mở lại code của giỏ hàng, đó là cái lợi của protocol.`,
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
Từ các dòng đơn trong ngày, in ra từng món cùng tổng số ly, nhiều nhất đứng trước.`,
    'Dictionary với khoá là «MenuItem», giá trị mặc định 0.', `
«MenuItem» đã là «Hashable» nên làm khoá được. «[_, default: 0]» khỏi phải kiểm tra «nil».`,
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
Phiếu này phải nhìn được **từng dòng**: cứ 3 ly cùng một dòng thì miễn phí 1 ly. Protocol «Voucher» chỉ cho biết tổng tiền, nên hãy viết protocol mới «LineVoucher» và hàm tính cho nó.`,
    'Số ly được tặng của một dòng là «count / 3». Giá một ly là «total / count».', `
7 ly thì tặng 2, nên giảm 70. Khi yêu cầu mới không vừa protocol cũ, một protocol nhỏ thêm vào thường gọn hơn là nhồi thêm vào cái cũ.`,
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
print(deal.discount(for: cart.lines))`)]
});
