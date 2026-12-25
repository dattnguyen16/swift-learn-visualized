part('Thực chiến',
{
  id: 'toan-tu', name: 'Toán tử riêng, result builder', sum: 'Dạy dấu cộng làm việc với kiểu của bạn, và hiểu cú pháp của SwiftUI.',
  steps: [
    { t: 'Toán tử cho kiểu của bạn', s: 'Toán tử', g: 'm', d: [`
Toán tử chỉ là một hàm «static» có tên là dấu. Viết nó cho kiểu của mình khi ý nghĩa **hiển nhiên**: cộng hai giỏ hàng, so hai mức giá.`,
      swift({ run: '75 3' })`
struct Bill {
    var total = 0
    var cups = 0

    static func + (a: Bill, b: Bill) -> Bill {
        Bill(total: a.total + b.total, cups: a.cups + b.cups)
    }
    static func += (a: inout Bill, b: Bill) { a = a + b }
}
var day = Bill(total: 35, cups: 1)
day += Bill(total: 40, cups: 2)
print(day.total, day.cups)`, `
Đặt được cả dấu mới, phải khai báo trước nó đứng ở đâu và ưu tiên thế nào:`,
      swift({ run: '90' })`
infix operator -%: AdditionPrecedence   // giảm theo phần trăm
func -% (price: Int, percent: Int) -> Int {
    price * (100 - percent) / 100
}
print(100 -% 10)`, `
! Dấu tự chế thì người đọc sau không đoán được nghĩa. Một method có tên, như «price.off(10)», hầu như luôn tốt hơn.`] },
    { t: 'OptionSet: nhiều lựa chọn trong một số', s: 'OptionSet', g: 't', d: [`
Mỗi lựa chọn chiếm **một bit**. «1 << 2» là số 1 dịch sang trái 2 chỗ, tức nhị phân «100». Gộp nhiều lựa chọn là bật nhiều bit trong cùng một số.

Bạn dùng nó như một Set, với cú pháp «[.pearl, .jelly]». Nhiều API của Apple nhận tham số kiểu này.

Trong code của riêng bạn, «Set» của enum thường dễ đọc hơn. «OptionSet» đáng dùng khi cần gộp hết vào **một con số**: lưu gọn, gửi đi, hoặc làm việc với API viết theo kiểu C.`,
      swift({ run: '5\ntrue\nfalse' })`
struct Toppings: OptionSet {
    let rawValue: Int
    static let pearl = Toppings(rawValue: 1 << 0)
    static let jelly = Toppings(rawValue: 1 << 1)
    static let cream = Toppings(rawValue: 1 << 2)
}
let mine: Toppings = [.pearl, .cream]
print(mine.rawValue)
print(mine.contains(.cream))
print(mine.contains(.jelly))`],
      v: ['tabs', { title: 'Bật từng bit', tabs: [
        { name: 'trống', s: { b: [0, 0, 0], r: 0 }, n: 'Chưa chọn gì.' },
        { name: '.pearl', s: { b: [0, 0, 1], r: 1 }, n: 'Bật bit đầu, tính từ phải sang.' },
        { name: '.cream', s: { b: [1, 0, 0], r: 4 }, n: 'Bật bit thứ ba, giá trị 4.' },
        { name: 'cả hai', s: { b: [1, 0, 1], r: 5 }, n: '1 + 4 = 5. Một số «Int» nhớ được cả hai lựa chọn.' }] }] },
    { t: 'Result builder: liệt kê mà không cần dấu phẩy', s: 'Result builder', g: 'c', d: [`
Trong SwiftUI bạn viết các view nối nhau, không dấu phẩy, không «return», lại có «if» ở giữa. Đó là **result builder**: Swift gom giá trị của từng dòng rồi đưa cho các hàm «build...» của bạn.`,
      swift({ run: 'Olong 35\n- giảm 5\nCảm ơn' })`
@resultBuilder
enum ReceiptBuilder {
    static func buildExpression(_ line: String) -> [String] { [line] }
    static func buildOptional(_ part: [String]?) -> [String] { part ?? [] }
    static func buildBlock(_ parts: [String]...) -> [String] {
        parts.flatMap { $0 }
    }
}
func receipt(@ReceiptBuilder _ content: () -> [String]) {
    for line in content() { print(line) }
}
let isMember = true
receipt {
    "Olong 35"
    if isMember {
        "- giảm 5"
    }
    "Cảm ơn"
}`, `
Bạn ít khi phải tự viết builder. Hiểu nó để biết vì sao trong khối của SwiftUI, mỗi dòng phải là một view.

! Vì vậy đặt «print("...")» thẳng vào giữa một «VStack» là lỗi: «print» không trả về view nào. Báo lỗi trong builder thường khó hiểu và chỉ sai chỗ, nên khi gặp, hãy xoá bớt từng dòng để tìm dòng gây lỗi.`, book('advancedoperators', 'Advanced Operators')],
      v: ['tabs', { title: 'Swift đổi khối thành lời gọi hàm', tabs: [
        { name: 'từng dòng', s: { p: ['Olong', '?', 'Cảm ơn'], f: 'buildExpression' }, n: 'Mỗi dòng thành một phần.' },
        { name: 'if', s: { p: ['Olong', '- giảm 5', 'Cảm ơn'], f: 'buildOptional' }, n: '«if» không có «else» thành một phần có thể trống.' },
        { name: 'cả khối', s: { p: ['Olong', '- giảm 5', 'Cảm ơn'], f: 'buildBlock', r: 1 }, n: 'Gom mọi phần lại thành kết quả cuối.' }] }] }],
  quiz: [
    { q: 'Vì sao toán tử «+=» có tham số đầu là «inout»?', a: ['Vì nó sửa giá trị bên trái', 'Vì nó nhanh hơn', 'Vì là struct'], c: 0, w: '«a += b» đổi chính «a». Nơi gọi không cần viết «&».' },
    { q: '«1 << 3» bằng mấy?', a: ['3', '8', '13'], c: 1, w: 'Nhị phân «1000».' },
    { q: 'Cú pháp «VStack { Text("A"); Text("B") }» hoạt động nhờ gì?', a: ['Generics', 'Result builder', 'Macro'], c: 1, w: 'Builder của SwiftUI tên là «ViewBuilder».' }]
},
{
  id: 'macro', name: 'Macro', sum: 'Code viết ra code, lúc biên dịch.',
  steps: [
    { t: 'Dấu # và dấu @', s: 'Hai loại macro', g: 'k', d: [`
Có những đoạn code phải lặp lại mà hàm hay generics không gói được, ví dụ thêm «get» và «set» cho từng property của một class. Trước đây chỉ có cách chép tay.

**Macro** chạy lúc biên dịch và **viết thêm code** cho bạn. Nó chỉ thêm, không xoá hay sửa những gì bạn đã viết, và code sinh ra vẫn được kiểm tra kiểu như thường.

Khác với macro của C, vốn chỉ thay chữ này bằng chữ kia: macro của Swift làm việc trên code đã được phân tích, nên không thể để lại một nửa dấu ngoặc, và kết quả vẫn được kiểm tra kiểu.

- **Freestanding**, bắt đầu bằng «#»: đứng một mình, như «#function», «#warning("...")», «#Preview».
- **Attached**, bắt đầu bằng «@»: gắn vào một khai báo và thêm thứ gì đó cho nó, như «@Observable», «@Test».

! Không phải «@» nào cũng là macro. «@escaping», «@MainActor» là thuộc tính của ngôn ngữ, «@State» là property wrapper.`],
      v: ['sorter', { title: 'Có phải macro không?', ask: 'Đây có phải macro không?', yes: 'Macro', no: 'Không', items: [
        { txt: '«#warning("Nhớ sửa giá")»', yes: true, why: 'Bắt đầu bằng «#»: hiện một cảnh báo lúc biên dịch.' },
        { txt: '«@escaping»', yes: false, why: 'Thuộc tính của ngôn ngữ, chương 10.' },
        { txt: '«@Observable class Cart»', yes: true, why: 'Thêm code theo dõi vào từng property của class.' },
        { txt: '«@Percent var sugar: Int»', yes: false, why: 'Property wrapper bạn tự viết ở chương 13.' }] }] },
    { t: 'Dùng macro có sẵn', s: 'Dùng macro', g: 'm', d: [`
«#line», «#function» đặt làm **giá trị mặc định** của tham số thì lấy vị trí của **nơi gọi**. Rất tiện khi viết hàm ghi nhật ký:`,
      swift({ run: 'pour() dòng 7: bắt đầu', solo: 1 })`
func log(
    _ text: String, name: String = #function, line: Int = #line
) {
    print("\(name) dòng \(line): \(text)")
}
func pour() {
    log("bắt đầu")
}
pour()`, `
«@Observable» cho biết property nào vừa đổi. SwiftUI dùng nó để vẽ lại đúng chỗ:`,
      swift({ run: '0\nSắp đổi\n35' })`
import Observation

@Observable class Till { var total = 0 }

let till = Till()
withObservationTracking {
    print(till.total)
} onChange: {
    print("Sắp đổi")
}
till.total = 35
print(till.total)`],
      v: ['tabs', { title: 'Trước và sau khi mở macro', tabs: [
        { name: 'Bạn viết', s: { w: '@Observable class Till', a: '' }, n: 'Một dòng.' },
        { name: 'Swift thấy', s: { w: 'class Till', a: 'get, set, báo thay đổi' }, n: 'Mỗi property thành «get» và «set» có báo cho người theo dõi. Trong Xcode, bấm chuột phải vào macro rồi chọn Expand Macro để xem tận mắt.' }] }] },
    { t: 'Macro được viết thế nào', s: 'Tự viết macro', g: 't', d: [`
Đọc để hiểu, chưa cần làm ngay. Một macro có hai nửa, nằm ở **hai module**: phần khai báo, và phần thực hiện chạy bên trong trình biên dịch.

Tạo một package mẫu đã đủ cả hai nửa bằng «swift package init --type macro».`,
      swift({ title: 'Khai báo', skip: 'Macro phải nằm trong một package riêng' })`
@freestanding(expression)
public macro labeled(_ value: Int) -> (String, Int) =
    #externalMacro(module: "ShopMacros", type: "LabeledMacro")`,
      swift({ title: 'Thực hiện', skip: 'Macro phải nằm trong một package riêng, dùng SwiftSyntax' })`
import SwiftSyntax
import SwiftSyntaxBuilder
import SwiftSyntaxMacros

public struct LabeledMacro: ExpressionMacro {
    public static func expansion(
        of node: some FreestandingMacroExpansionSyntax,
        in context: some MacroExpansionContext
    ) -> ExprSyntax {
        guard let value = node.arguments.first?.expression else {
            fatalError("thiếu tham số")
        }
        return "(\(literal: value.description), \(value))"
    }
}`, `
Phần thực hiện nhận vào **cây cú pháp** của đoạn code và trả về đoạn code mới. Nó không biết giá trị lúc chạy.

Trước khi viết macro, thử hàm, generics, property wrapper trước. Macro đáng công khi phải lặp lại một đoạn mà mấy thứ kia không gói được.`, book('macros', 'Macros')],
      v: ['tabs', { title: '#labeled(35 * 2)', tabs: [
        { name: '1. Nhận', s: { x: '35 * 2' }, n: 'Trình biên dịch đưa cho macro **đoạn code**, không phải số 70.' },
        { name: '2. Viết', s: { x: '35 * 2', y: '("35 * 2", 35 * 2)' }, n: 'Macro trả về đoạn code mới.' },
        { name: '3. Chạy', s: { x: '35 * 2', y: '("35 * 2", 35 * 2)', z: '("35 * 2", 70)' }, n: 'Lúc chạy mới tính ra 70.' }] }] }],
  quiz: [
    { q: 'Macro chạy lúc nào?', a: ['Lúc biên dịch', 'Lúc mở app', 'Mỗi lần gọi'], c: 0, w: 'App đã biên dịch xong thì không còn macro nào.' },
    { q: 'Macro có thể xoá dòng code bạn viết không?', a: ['Có', 'Không, chỉ thêm'], c: 1, w: 'Nhờ vậy đọc code dễ yên tâm hơn.' },
    { q: 'Nên thử gì trước khi tự viết macro?', a: ['Hàm và generics', 'Viết macro luôn', 'Chép tay mãi mãi'], c: 0, w: 'Đơn giản hơn và ai cũng đọc được.' }]
},
{
  id: 'dong-thoi', name: 'Chạm vào concurrency', sum: 'Ba ý chính, rồi học tiếp ở khoá Swift Concurrency.',
  steps: [
    { t: 'async và await', s: 'async, await', g: 'k', d: [`
Hàm «async» có thể **tạm dừng** giữa chừng để chờ, ví dụ chờ mạng. Lúc nó chờ, thread đi làm việc khác, app không bị đứng. Nơi gọi viết «await» để đánh dấu chỗ có thể dừng.

! «await» không có nghĩa là “chạy ở nền”, cũng không làm gì nhanh hơn. Nó chỉ đánh dấu: hàm này **có thể dừng ở đây**, và trong lúc đó người khác được làm việc.

Có thể hỏng nữa thì thêm «throws», và gọi bằng «try await».

~ Đặt ly xuống máy pha rồi đi thu tiền khách khác. Máy kêu thì quay lại làm tiếp.`],
      v: ['trace', { title: 'Pha rồi mới giao', code: swift({ run: 'Nhận đơn\nĐang pha Olong\nGiao Olong' })`
func brew(_ name: String) async -> String {
    print("Đang pha", name)
    try? await Task.sleep(for: .milliseconds(50))
    return name
}
print("Nhận đơn")
let cup = await brew("Olong")
print("Giao", cup)`, frames: [
        { l: [6], s: { m: 'nhận đơn' }, o: 'Nhận đơn', n: 'Chạy bình thường.' },
        { l: [7, 2], s: { m: 'gọi brew', k: 'pha' }, o: 'Đang pha Olong', n: 'Gọi hàm «async».' },
        { l: [3], s: { m: 'chờ', k: 'pha', free: 1 }, n: 'Tạm dừng ở «await». Thread rảnh để làm việc khác.' },
        { l: [4, 7], s: { m: 'nhận lại', k: 'xong' }, n: 'Pha xong, chạy tiếp từ đúng chỗ đã dừng.' },
        { l: [8], s: { m: 'giao', k: 'xong' }, o: 'Giao Olong', n: 'Các dòng vẫn theo thứ tự trên xuống dưới, dễ đọc.' }] }] },
    { t: 'async let: làm cùng lúc', s: 'async let', g: 'm', d: [`
«await» lần lượt thì mất tổng thời gian. Hai việc không phụ thuộc nhau thì cho bắt đầu cùng lúc bằng «async let», tới khi cần kết quả mới «await».

! Chỉ dùng khi hai việc **không cần nhau**. Phải có mã đơn rồi mới giao hàng thì vẫn «await» lần lượt.`,
      swift({ run: 'Olong Đào' })`
func brew(_ name: String) async -> String {
    try? await Task.sleep(for: .milliseconds(50))
    return name
}
async let a = brew("Olong")
async let b = brew("Đào")
print(await a, await b)`],
      v: ['timeline', { title: 'Pha hai ly', unit: 'phút', modes: [
        { name: 'Lần lượt', note: 'Ly thứ hai chỉ bắt đầu khi ly đầu xong.', lanes: [{ n: 'Olong', segs: [[0, 3, 'pha', 'run']] }, { n: 'Đào', segs: [[3, 2, 'pha', 'run']] }] },
        { name: 'async let', note: 'Cả hai bắt đầu ngay. Tổng thời gian bằng việc lâu nhất.', lanes: [{ n: 'Olong', segs: [[0, 3, 'pha', 'run']] }, { n: 'Đào', segs: [[0, 2, 'pha', 'run']] }] }] }] },
    { t: 'Actor: mỗi lúc một người sửa', s: 'actor', g: 'k', d: [`
Nhiều việc chạy cùng lúc mà sửa chung một chỗ thì số liệu sai, gọi là **data race**. Swift 6 chặn phần lớn lỗi này **lúc biên dịch**. Cách sửa hay dùng là **actor**: viết giống class, nhưng mỗi lúc chỉ cho một việc vào, và người ngoài phải «await».

~ Két có một cửa sổ nhỏ và mọi người xếp hàng. Đông tới đâu thì mỗi lúc cũng chỉ một người nộp tiền.`,
      swift({ run: '100' })`
actor Till {
    private(set) var cash = 0
    func receive(_ amount: Int) { cash += amount }
}
let till = Till()
await withTaskGroup(of: Void.self) { group in
    for _ in 1...100 {
        group.addTask { await till.receive(1) }
    }
}
print(await till.cash)`, `
<p>Mới là phần mở đầu. Khoá <a href="../swift-concurrency/">Swift Concurrency</a> đi hết từ task, huỷ việc, «Sendable», «@MainActor» tới cách dùng trong app thật.</p>${book('concurrency', 'Concurrency')}`],
      v: ['tabs', { title: '100 người cùng nộp tiền', tabs: [
        { name: 'class thường', s: { r: '97?', bad: 1 }, n: 'Hai việc cùng đọc 40, cùng ghi 41: mất một lần cộng. Swift 6 không cho biên dịch.' },
        { name: 'actor', s: { r: '100' }, n: 'Xếp hàng vào từng việc một, không mất lần nào.' }] }] }],
  quiz: [
    { q: '«await» làm gì với thread đang chạy?', a: ['Bắt nó đứng chờ', 'Có thể nhả nó ra để làm việc khác', 'Tạo thread mới'], c: 1, w: 'Vì vậy chờ mạng không làm app đứng hình.' },
    { q: 'Hai việc độc lập, 3 giây và 2 giây, chạy bằng «async let» mất khoảng?', a: ['5 giây', '3 giây', '2,5 giây'], c: 1, w: 'Bằng việc lâu nhất.' },
    { q: 'Dữ liệu nhiều task cùng sửa nên đặt trong gì?', a: ['struct', 'actor', 'enum'], c: 1, w: 'Struct thì mỗi nơi một bản, không dùng chung được.' },
    { q: 'Cần lấy thông tin khách rồi dùng mã khách để lấy đơn hàng. Dùng «async let» cho cả hai có nhanh hơn không?', a: ['Có, luôn nhanh hơn', 'Không được, việc sau cần kết quả của việc trước', 'Chỉ nhanh hơn trên máy nhiều nhân'], c: 1, w: 'Hai việc phụ thuộc nhau thì phải lần lượt. «async let» chỉ giúp khi chúng độc lập.' }]
},
{
  id: 'du-an', name: 'Dự án: máy tính tiền', sum: 'Ghép mọi thứ đã học thành một chương trình nhỏ, từng phần một.',
  steps: [
    { t: 'Bắt đầu từ dữ liệu', s: 'Dữ liệu', g: 'm', d: [`
Tiệm cần tính tiền: nhiều món, hai size, có phiếu giảm giá, in ra hoá đơn. Việc đầu tiên là chọn **kiểu** cho dữ liệu.

- Size chỉ có hai khả năng: **enum**, raw value là tiền phụ thu.
- Món và dòng đơn là dữ liệu thuần: **struct**.
- Tổng của một dòng tính được từ thứ khác: **computed property**.

Bắt đầu từ dữ liệu chứ không từ hàm, vì chọn đúng kiểu thì nhiều lỗi không còn chỗ để xảy ra. Size thứ ba không tồn tại, và tổng tiền không bao giờ lệch với số lượng.`,
      swift({ title: 'Phần 1', go: 'let olong = MenuItem(name: "Olong", price: 35)\nlet line = OrderLine(item: olong, size: .large, count: 2)\nprint(line.total)', run: '90' })`
enum CupSize: Int, CaseIterable {
    case medium = 0, large = 10   // raw value là phụ thu
}

struct MenuItem: Hashable {
    let name: String
    let price: Int
}

struct OrderLine {
    let item: MenuItem
    var size = CupSize.medium
    var count = 1
    var total: Int { (item.price + size.rawValue) * count }
}`, `
<p>Ôn lại: <a href="#enum-3">chương 11</a>, <a href="#struct-class-1">chương 12</a>, <a href="#property-2">chương 13</a>.</p>`] },
    { t: 'Phiếu giảm giá là một protocol', s: 'Phiếu giảm giá', g: 'm', d: [`
Mỗi loại phiếu tính một kiểu, và mai mốt chắc chắn có thêm loại mới. Máy tính tiền chỉ cần biết: cho tổng tiền, trả về số được giảm. Đó là một **protocol**.

Cách còn lại là viết một «switch» lớn trong giỏ hàng. Nó chạy được, nhưng mỗi loại phiếu mới lại phải mở giỏ hàng ra sửa, và dễ làm hỏng những phiếu cũ.`,
      swift({ title: 'Phần 2', go: 'let vouchers: [any Voucher] = [\n    PercentOff(percent: 10, limit: 20),\n    AmountOff(amount: 15, from: 100),\n]\nfor v in vouchers { print(v.name, v.discount(for: 90)) }', run: 'Giảm 10% 9\nBớt 15 0' })`
protocol Voucher {
    var name: String { get }
    func discount(for total: Int) -> Int
}

struct PercentOff: Voucher {
    let percent: Int
    let limit: Int
    var name: String { "Giảm \(percent)%" }
    func discount(for total: Int) -> Int {
        min(total * percent / 100, limit)
    }
}

struct AmountOff: Voucher {
    let amount: Int
    let from: Int
    var name: String { "Bớt \(amount)" }
    func discount(for total: Int) -> Int {
        total >= from ? amount : 0
    }
}`, `
<p>Ôn lại: <a href="#protocol-1">chương 22</a>, <a href="#some-any-2">chương 25</a>.</p>`],
      v: ['tabs', { title: 'Phiếu nào lợi hơn?', tabs: [
        { name: 'đơn 90', s: { t: 90, a: 9, b: 0 }, n: 'Chưa tới 100 nên phiếu bớt 15 không dùng được.' },
        { name: 'đơn 120', s: { t: 120, a: 12, b: 15 }, n: 'Bớt 15 lợi hơn 10%.' },
        { name: 'đơn 300', s: { t: 300, a: 20, b: 15 }, n: '10% là 30, nhưng tối đa chỉ giảm 20.' }] }] },
    { t: 'Giỏ hàng giữ luật của nó', s: 'Giỏ hàng', g: 'm', d: [`
Giỏ hàng là **struct** với «private(set)»: ai cũng xem được các dòng, nhưng chỉ thêm được qua «add», nơi kiểm tra số lượng. Sai thì **ném lỗi** nói rõ sai gì.

Kiểm tra ngay ở «add» thì mọi hàm phía sau được yên tâm. «pay» không phải hỏi có dòng nào số lượng âm không, vì dòng như vậy không thể lọt vào.`,
      swift({ title: 'Phần 3', go: 'var cart = Cart()\ntry cart.add(MenuItem(name: "Olong", price: 35), count: 2)\ntry print(cart.pay([PercentOff(percent: 10, limit: 20)]))', run: '63' })`
enum CartError: Error {
    case empty
    case badCount(Int)
}

struct Cart {
    private(set) var lines: [OrderLine] = []
    var subtotal: Int { lines.reduce(0) { $0 + $1.total } }

    mutating func add(
        _ item: MenuItem, size: CupSize = .medium, count: Int = 1
    ) throws {
        guard count > 0 else { throw CartError.badCount(count) }
        lines.append(OrderLine(item: item, size: size, count: count))
    }
    func discount(_ vouchers: [any Voucher]) -> Int {
        // chỉ dùng phiếu có lợi nhất
        vouchers.map { $0.discount(for: subtotal) }.max() ?? 0
    }
    func pay(_ vouchers: [any Voucher] = []) throws -> Int {
        guard !lines.isEmpty else { throw CartError.empty }
        return subtotal - discount(vouchers)
    }
}`, `
<p>Ôn lại: <a href="#pham-vi-2">chương 26</a>, <a href="#loi-1">chương 18</a>, <a href="#closure-3">chương 9</a>.</p>`],
      v: ['tabs', { title: 'Các đường đi của add', tabs: [
        { name: 'count: 2', s: { w: 'Olong × 2', r: 'thêm vào giỏ' }, n: 'Hợp lệ, thành một dòng mới.' },
        { name: 'count: 0', s: { w: 'Olong × 0', r: 'badCount(0)', bad: 1 }, n: 'Bị chặn ngay cửa. Trong giỏ không bao giờ có dòng sai.' }] }] },
    { t: 'Chạy cả chương trình', s: 'Ghép lại', g: 'm', d: [`
Bây giờ phần chính chỉ còn vài dòng, vì mỗi kiểu đã lo việc của mình. Nút Sao chép đưa ra **cả chương trình**, dán vào dự án mới là chạy.`, `
**Muốn làm thêm?** Phần bài tập có ba yêu cầu mới từ chủ tiệm. Sau đó thử tự làm: đọc thực đơn từ tệp, ghi lịch sử bán hàng, hoặc làm giao diện bằng SwiftUI.`],
      v: ['trace', { title: 'Một đơn hàng', code: swift({ run: 'Olong x2 = 90\nĐào x1 = 40\nTạm tính 130\nTrả 115\nSố lượng 0 không hợp lệ' })`
let olong = MenuItem(name: "Olong", price: 35)
let peach = MenuItem(name: "Đào", price: 40)
let vouchers: [any Voucher] = [
    PercentOff(percent: 10, limit: 20),
    AmountOff(amount: 15, from: 100),
]
var cart = Cart()
do {
    try cart.add(olong, size: .large, count: 2)
    try cart.add(peach)
    for line in cart.lines {
        print("\(line.item.name) x\(line.count) = \(line.total)")
    }
    print("Tạm tính", cart.subtotal)
    print("Trả", try cart.pay(vouchers))
    try cart.add(peach, count: 0)
} catch CartError.badCount(let n) {
    print("Số lượng \(n) không hợp lệ")
}`, frames: [
        { l: [1, 2, 3, 4, 5, 7], s: { n: [], t: 0 }, n: 'Thực đơn, phiếu giảm giá và một giỏ trống.' },
        { l: [9], s: { n: ['90'], t: 90 }, n: 'Olong size lớn: (35 + 10) × 2 = 90.' },
        { l: [10], s: { n: ['90', '40'], t: 130 }, n: 'Thêm trà đào, dùng size và số lượng mặc định.' },
        { l: [11, 12, 14], s: { n: ['90', '40'], t: 130 }, o: 'Olong x2 = 90\nĐào x1 = 40\nTạm tính 130', n: 'In từng dòng và tạm tính.' },
        { l: [15], s: { n: ['90', '40'], t: 130, d: 15, p: 115 }, o: 'Trả 115', n: '10% là 13, bớt thẳng là 15. Lấy phiếu lợi hơn.' },
        { l: [16, 17, 18], s: { n: ['90', '40'], t: 130, e: 1 }, o: 'Số lượng 0 không hợp lệ', n: '«add» ném lỗi. Giỏ vẫn nguyên vẹn.' }] }] }],
  quiz: [
    { q: 'Thêm loại phiếu “mua 2 tặng 1” thì phải sửa «Cart» không?', a: ['Có, thêm một nhánh if', 'Không, viết struct mới cam kết Voucher', 'Phải đổi Cart sang class'], c: 1, w: 'Với điều kiện phiếu chỉ cần biết tổng tiền. Cần biết từng dòng thì phải mở rộng protocol, đó là bài tập 3.' },
    { q: 'Vì sao «total» của dòng đơn không phải stored property?', a: ['Vì tính được từ thứ khác, lưu lại thì dễ lệch', 'Vì tốn bộ nhớ', 'Vì struct không cho'], c: 0, w: 'Đổi «count» là «total» đúng ngay.' },
    { q: '«add» ném lỗi giữa chừng thì giỏ hàng thế nào?', a: ['Mất hết', 'Giữ nguyên như trước', 'Có một dòng hỏng'], c: 1, w: '«guard» đứng trước khi sửa «lines».' },
    { q: 'Muốn đổi luật thành “được dùng cộng dồn mọi phiếu”. Phải sửa ở đâu?', a: ['Chỉ hàm «discount» của «Cart»', 'Mọi struct phiếu', 'Mọi nơi gọi «pay»'], c: 0, w: 'Mỗi phiếu chỉ biết phần mình giảm bao nhiêu. Gộp thế nào là việc của giỏ hàng, nằm gọn trong một hàm.' }]
},
{
  id: 'tra-cuu', name: 'Tra cứu nhanh', sum: 'Thuật ngữ, lỗi biên dịch hay gặp, và bài nào ứng với trang nào của sách.',
  steps: [
    { t: 'Bảng thuật ngữ', s: 'Thuật ngữ', g: 't', d: [table('Thuật ngữ|Nghĩa ngắn gọn', [
      ['Type inference', 'Swift tự đoán kiểu từ giá trị', 1, 'hang-bien-2'],
      ['Optional', 'Giá trị có thể không có, phải mở ra mới dùng', 4, 'optional-1'],
      ['Argument label', 'Tên tham số viết ở nơi gọi', 8, 'ham-1'],
      ['Closure', 'Đoạn code không tên, đưa đi được như giá trị', 9, 'closure-2'],
      ['Capture', 'Closure giữ lại biến ở bên ngoài', 10, 'capture-1'],
      ['Associated value', 'Dữ liệu đi kèm một case của enum', 11, 'enum-2'],
      ['Value type', 'Gán là sao chép: struct, enum', 12, 'struct-class-2'],
      ['Reference type', 'Gán là dùng chung: class, closure, actor', 12, 'struct-class-3'],
      ['Computed property', 'Tính lại mỗi lần đọc, không lưu', 13, 'property-2'],
      ['Property wrapper', 'Gói luật đọc ghi để dùng lại bằng «@Tên»', 13, 'property-4'],
      ['ARC', 'Đếm số nơi đang giữ object, về 0 thì huỷ', 19, 'arc-1'],
      ['Retain cycle', 'Hai object giữ nhau, không bao giờ được huỷ', 19, 'arc-2'],
      ['Protocol', 'Danh sách những gì một kiểu cam kết có', 22, 'protocol-1'],
      ['Generics', 'Code dùng cho nhiều kiểu, kiểu thật điền sau', 24, 'generics-1'],
      ['Associated type', 'Ô trống trong protocol để mỗi kiểu tự điền', 24, 'generics-4'],
      ['Opaque type', '«some P»: một kiểu cố định, không nói tên', 25, 'some-any-1'],
      ['Existential', '«any P»: chiếc hộp chứa kiểu nào cũng được', 25, 'some-any-2'],
      ['Module', 'Một app hoặc thư viện, thứ viết sau «import»', 26, 'pham-vi-1'],
      ['Result builder', 'Gom từng dòng trong khối thành một kết quả', 27, 'toan-tu-3'],
      ['Macro', 'Code sinh ra code lúc biên dịch', 28, 'macro-1']])] },
    { t: 'Lỗi biên dịch hay gặp', s: 'Lỗi hay gặp', g: 't', d: [`
Dấu «…» là tên trong code của bạn. Câu chữ có thể khác đôi chút giữa các phiên bản.`, table('Báo lỗi|Nghĩa là', [
      ['«cannot assign to value: … is a \'let\' constant»', 'Đang sửa hằng. Đổi sang «var» nếu thật sự cần', 1, 'hang-bien-1'],
      ['«cannot convert value of type …»', 'Sai kiểu. Đổi kiểu rõ ràng, như «Double(count)»', 2, 'so-1'],
      ['«value of optional type … must be unwrapped»', 'Chưa mở optional. Dùng «if let», «guard let» hoặc «??»', 4, 'optional-2'],
      ['«switch must be exhaustive»', 'Còn sót trường hợp', 7, 'switch-1'],
      ['«missing argument label … in call»', 'Quên nhãn tham số', 8, 'ham-1'],
      ['«cannot use mutating member on immutable value»', 'Gọi method «mutating» trên «let»', 14, 'method-1'],
      ['«return from initializer without initializing all stored properties»', '«init» còn quên một property', 15, 'khoi-tao-1'],
      ['«call can throw but is not marked with \'try\'»', 'Thiếu «try» trước hàm có thể ném lỗi', 18, 'loi-1'],
      ['«overlapping accesses to …»', 'Sửa một chỗ hai lần cùng lúc', 20, 'bo-nho-1'],
      ['«type … does not conform to protocol …»', 'Còn thiếu một mục trong cam kết', 22, 'protocol-1'],
      ['«… is inaccessible due to \'private\' protection level»', 'Bị giấu đi. Tìm method công khai để dùng', 26, 'pham-vi-1']])] },
    { t: 'Đối chiếu với sách của Apple', s: 'Đối chiếu sách', g: 't', d: [`
Khoá này đi theo phần Language Guide của The Swift Programming Language, viết lại bằng lời và ví dụ riêng. Cần chi tiết hơn thì mở trang gốc:`, `<div class="wrap"><table class="stack"><thead><tr><th>Trang của sách</th><th>Chương</th></tr></thead><tbody>${[
      ['thebasics', 'The Basics', [[1, 'hang-bien-1'], [4, 'optional-1']]], ['basicoperators', 'Basic Operators', [[2, 'so-1']]], ['stringsandcharacters', 'Strings and Characters', [[3, 'chuoi-1']]], ['collectiontypes', 'Collection Types', [[5, 'bo-suu-tap-1']]], ['controlflow', 'Control Flow', [[6, 're-nhanh-1'], [7, 'switch-1']]],
      ['functions', 'Functions', [[8, 'ham-1']]], ['closures', 'Closures', [[9, 'closure-1'], [10, 'capture-1']]], ['enumerations', 'Enumerations', [[11, 'enum-1']]], ['classesandstructures', 'Structures and Classes', [[12, 'struct-class-1']]], ['properties', 'Properties', [[13, 'property-1']]], ['methods', 'Methods', [[14, 'method-1']]], ['subscripts', 'Subscripts', [[14, 'method-3']]],
      ['inheritance', 'Inheritance', [[16, 'ke-thua-1']]], ['initialization', 'Initialization', [[15, 'khoi-tao-1'], [16, 'ke-thua-3']]], ['deinitialization', 'Deinitialization', [[19, 'arc-1']]], ['optionalchaining', 'Optional Chaining', [[17, 'chaining-1']]], ['errorhandling', 'Error Handling', [[18, 'loi-1']]], ['concurrency', 'Concurrency', [[29, 'dong-thoi-1']]], ['macros', 'Macros', [[28, 'macro-1']]], ['typecasting', 'Type Casting', [[17, 'chaining-2']]], ['nestedtypes', 'Nested Types', [[21, 'mo-rong-2']]], ['extensions', 'Extensions', [[21, 'mo-rong-1']]],
      ['protocols', 'Protocols', [[22, 'protocol-1'], [23, 'protocol-them-1']]], ['generics', 'Generics', [[24, 'generics-1']]], ['opaquetypes', 'Opaque and Boxed Protocol Types', [[25, 'some-any-1']]], ['automaticreferencecounting', 'Automatic Reference Counting', [[19, 'arc-1']]], ['memorysafety', 'Memory Safety', [[20, 'bo-nho-1']]], ['accesscontrol', 'Access Control', [[26, 'pham-vi-1']]], ['advancedoperators', 'Advanced Operators', [[2, 'so-3'], [27, 'toan-tu-1']]]]
      .map(([p, n, c]) => `<tr><td><a href="${BOOK}${p}">${n}</a></td><td>${c.map(x => chap(...x)).join(', ')}</td></tr>`).join('')}</tbody></table></div>`] },
    { t: 'Phiên bản nào có gì', s: 'Phiên bản', g: 't', d: [`
Khoá viết theo Swift 6.4. Gặp dự án cũ thì xem bảng này để biết thứ gì chưa dùng được:`, `
<div class="wrap"><table class="stack"><thead><tr><th>Từ bản</th><th>Đáng chú ý</th></tr></thead><tbody><tr><td>5.6</td><td>Viết rõ «any» trước tên protocol</td></tr><tr><td>5.7</td><td>«if let name» viết gọn, «some» ở tham số</td></tr><tr><td>5.9</td><td>«if» và «switch» trả về giá trị, macro, mức «package»</td></tr><tr><td>6.0</td><td>Bắt data race lúc biên dịch, «throws(Kiểu)»</td></tr><tr><td>6.2</td><td>Chọn được mặc định chạy ở main actor cho cả module. App mới tạo trong Xcode 26 bật sẵn</td></tr></tbody></table></div>`, `
Muốn đọc tiếp:

<ul><li><a href="../swift-concurrency/">Khoá Swift Concurrency</a> trên trang này</li><li><a href="${BOOK}revisionhistory">Lịch sử thay đổi của sách</a>, ghi từng mục mới theo phiên bản</li><li><a href="${BOOK}aboutthelanguagereference">Phần Language Reference</a>, khi cần đúng ngữ pháp của một câu lệnh</li><li><a href="https://www.swift.org/documentation/api-design-guidelines/">API Design Guidelines</a>, cách đặt tên cho ra dáng Swift</li></ul>`] }],
  quiz: []
});
