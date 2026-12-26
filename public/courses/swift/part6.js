part('Nâng cao và dự án',
{
  id: 'toan-tu', name: 'Toán tử riêng và result builder', sum: 'Cho dấu cộng làm việc với kiểu của bạn, và hiểu vì sao cú pháp SwiftUI viết được như vậy.',
  steps: [
    { t: 'Viết toán tử cho kiểu của bạn', s: 'Toán tử', g: 'm', d: [`
Trong Swift, toán tử chỉ là một hàm «static» có tên là một dấu. Bạn có thể viết nó cho kiểu của mình khi ý nghĩa đã **quá rõ**, chẳng hạn cộng hai hoá đơn hay so hai mức giá.`, swift({ run: '75 3' })`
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
Bạn còn tạo được cả một dấu hoàn toàn mới. Khi đó phải khai báo trước nó đứng ở đâu và được ưu tiên thế nào so với các phép tính khác:`, swift({ run: '90' })`
infix operator -%: AdditionPrecedence   // giảm theo phần trăm
func -% (price: Int, percent: Int) -> Int {
    price * (100 - percent) / 100
}
print(100 -% 10)`, `
! Dấu tự chế thì người đọc sau không tài nào đoán được nghĩa. Một method có tên rõ ràng như «price.off(10)» hầu như lúc nào cũng tốt hơn.`] },
    { t: 'Lưu nhiều lựa chọn với OptionSet', s: 'OptionSet', g: 't', d: [`
Khách có thể chọn nhiều topping cùng lúc, và «OptionSet» gói tất cả các lựa chọn đó vào một con số. Mỗi lựa chọn chiếm **một bit**: «1 << 2» là số 1 dịch sang trái hai vị trí, viết theo nhị phân là «100». Chọn nhiều thứ nghĩa là bật nhiều bit trong cùng con số ấy.`, swift({ run: '5\ntrue\nfalse' })`
struct Toppings: OptionSet {
    let rawValue: Int
    static let pearl = Toppings(rawValue: 1 << 0)
    static let jelly = Toppings(rawValue: 1 << 1)
    static let cream = Toppings(rawValue: 1 << 2)
}
let mine: Toppings = [.pearl, .cream]
print(mine.rawValue)
print(mine.contains(.cream))
print(mine.contains(.jelly))`, `
Khi dùng, bạn viết như một Set, ví dụ «[.pearl, .jelly]». Nhiều API của Apple nhận tham số kiểu này.

Trong code của riêng bạn, một «Set» chứa enum thường dễ đọc hơn. «OptionSet» chỉ đáng dùng khi bạn cần gộp hết vào **một con số**, để lưu cho gọn, gửi đi, hoặc làm việc với API viết theo kiểu C.`],
      v: ['tabs', { title: 'Bật từng bit', tabs: [
        { name: 'trống', s: { b: [0, 0, 0], r: 0 }, n: 'Chưa chọn gì.' },
        { name: '.pearl', s: { b: [0, 0, 1], r: 1 }, n: 'Bật bit đầu tiên, tính từ phải sang.' },
        { name: '.cream', s: { b: [1, 0, 0], r: 4 }, n: 'Bật bit thứ ba, có giá trị là 4.' },
        { name: 'cả hai', s: { b: [1, 0, 1], r: 5 }, n: '1 + 4 = 5, vậy là một số «Int» nhớ được cả hai lựa chọn.' }] }] },
    { t: 'Result builder và cú pháp của SwiftUI', s: 'Result builder', g: 'c', d: [`
Trong SwiftUI, các view được viết nối tiếp nhau, không có dấu phẩy, không có «return», lại còn chen được cả «if» vào giữa. Viết được như vậy là nhờ **result builder**. Swift gom giá trị của từng dòng lại rồi đưa cho các hàm «build...» mà bạn định nghĩa.`, swift({ run: 'Olong 35\n- giảm 5\nCảm ơn' })`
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
Bạn sẽ ít khi phải tự viết builder. Nhưng hiểu cách nó hoạt động thì bạn biết vì sao trong khối của SwiftUI, mỗi dòng phải là một view.

! Ví dụ, đặt «print("...")» thẳng vào giữa một «VStack» sẽ bị báo lỗi, vì «print» không trả về view nào. Thông báo lỗi trong builder thường khó hiểu và hay chỉ nhầm dòng. Khi gặp, bạn hãy xoá bớt từng dòng cho tới lúc tìm ra dòng gây lỗi.`, book('advancedoperators', 'Advanced Operators')],
      v: ['tabs', { title: 'Swift đổi khối thành lời gọi hàm', tabs: [
        { name: 'từng dòng', s: { p: ['Olong', '?', 'Cảm ơn'], f: 'buildExpression' }, n: 'Mỗi dòng thành một phần.' },
        { name: 'if', s: { p: ['Olong', '- giảm 5', 'Cảm ơn'], f: 'buildOptional' }, n: '«if» không có «else» trở thành một phần có thể trống.' },
        { name: 'cả khối', s: { p: ['Olong', '- giảm 5', 'Cảm ơn'], f: 'buildBlock', r: 1 }, n: 'Mọi phần được gom lại thành kết quả cuối cùng.' }] }] }],
  quiz: [
    { q: 'Vì sao toán tử «+=» có tham số đầu là «inout»?', a: ['Vì nó sửa giá trị bên trái', 'Vì nó nhanh hơn', 'Vì là struct'], c: 0, w: 'Phép «a += b» sửa chính «a». Riêng với toán tử, nơi gọi không phải viết dấu «&».' },
    { q: '«1 << 3» bằng mấy?', a: ['3', '8', '13'], c: 1, w: 'Viết theo nhị phân, nó là «1000».' },
    { q: 'Cú pháp «VStack { Text("A"); Text("B") }» hoạt động nhờ gì?', a: ['Generics', 'Result builder', 'Macro'], c: 1, w: 'Builder của SwiftUI có tên là «ViewBuilder».' }]
},
{
  id: 'macro', name: 'Macro', sum: 'Code sinh ra code trong lúc biên dịch.',
  steps: [
    { t: 'Hai loại macro, viết với # và @', s: 'Hai loại macro', g: 'k', d: [`
Có những đoạn code cứ phải viết đi viết lại mà hàm hay generics không gói được, ví dụ thêm «get» và «set» cho từng property của một class. Trước đây chỉ có cách chép tay.

**Macro** chạy lúc biên dịch và **viết thêm code** giúp bạn. Nó chỉ thêm vào chứ không xoá hay sửa những gì bạn đã viết, và code nó sinh ra vẫn được kiểm tra kiểu như bình thường.

Nếu từng gặp macro của C, bạn đừng lo nó cũng rắc rối như vậy. Macro của C chỉ thay đoạn chữ này bằng đoạn chữ khác, còn macro của Swift làm việc trên code đã được phân tích, nên không thể để lại nửa dấu ngoặc hay một đoạn code hỏng.

Macro có hai dạng:

- **Freestanding** bắt đầu bằng «#» và đứng một mình, như «#function», «#warning("...")», «#Preview».
- **Attached** bắt đầu bằng «@» và gắn vào một khai báo để thêm code cho nó, như «@Observable», «@Test».

! Không phải dấu «@» nào cũng là macro. «@escaping» và «@MainActor» là thuộc tính của ngôn ngữ, còn «@State» là property wrapper.`],
      v: ['sorter', { title: 'Có phải macro không?', ask: 'Đây có phải macro không?', yes: 'Macro', no: 'Không', items: [
        { txt: '«#warning("Nhớ sửa giá")»', yes: true, why: 'Bắt đầu bằng «#», dùng để hiện một cảnh báo lúc biên dịch.' },
        { txt: '«@escaping»', yes: false, why: 'Đây là thuộc tính của ngôn ngữ, đã học ở chương 10.' },
        { txt: '«@Observable class Cart»', yes: true, why: 'Macro này thêm code theo dõi vào từng property của class.' },
        { txt: '«@Percent var sugar: Int»', yes: false, why: 'Đây là property wrapper bạn tự viết ở chương 13.' }] }] },
    { t: 'Dùng macro có sẵn', s: 'Dùng macro', g: 'm', d: [`
Khi đặt «#line» và «#function» làm **giá trị mặc định** của tham số, bạn lấy được vị trí của **nơi gọi**, chứ không phải vị trí của hàm đang viết. Chúng rất tiện để viết hàm ghi nhật ký:`, swift({ run: 'pour() dòng 7: bắt đầu', solo: 1 })`
func log(
    _ text: String, name: String = #function, line: Int = #line
) {
    print("\(name) dòng \(line): \(text)")
}
func pour() {
    log("bắt đầu")
}
pour()`, `
Một macro khác bạn sẽ dùng nhiều là «@Observable». Nó cho biết property nào vừa đổi, và SwiftUI dựa vào đó để vẽ lại đúng phần cần vẽ:`, swift({ run: '0\nSắp đổi\n35' })`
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
        { name: 'Swift thấy', s: { w: 'class Till', a: 'get, set, báo thay đổi' }, n: 'Mỗi property trở thành một cặp «get» và «set» có báo cho người theo dõi. Trong Xcode, bạn bấm chuột phải vào macro rồi chọn Expand Macro để xem tận mắt.' }] }] },
    { t: 'Macro được viết thế nào', s: 'Tự viết macro', g: 't', d: [`
Bước này bạn đọc để hiểu, chưa cần làm ngay. Một macro gồm hai nửa nằm ở **hai module**: phần khai báo, và phần thực hiện chạy bên trong trình biên dịch. Lệnh «swift package init --type macro» tạo sẵn cho bạn một package mẫu có đủ cả hai.`, swift({ title: 'Khai báo', skip: 'Macro phải nằm trong một package riêng' })`
@freestanding(expression)
public macro labeled(_ value: Int) -> (String, Int) =
    #externalMacro(module: "ShopMacros", type: "LabeledMacro")`, swift({ title: 'Thực hiện', skip: 'Macro phải nằm trong một package riêng, dùng SwiftSyntax' })`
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
Phần thực hiện nhận vào **cây cú pháp** của đoạn code rồi trả về đoạn code mới. Vì chạy lúc biên dịch nên nó không biết các giá trị lúc chương trình chạy.

Trước khi tự viết macro, bạn hãy thử hàm, generics và property wrapper trước đã. Macro chỉ đáng công khi có một đoạn cứ lặp lại mà ba cách kia đều không gói được.`, book('macros', 'Macros')],
      v: ['tabs', { title: '#labeled(35 * 2)', tabs: [
        { name: '1. Nhận', s: { x: '35 * 2' }, n: 'Trình biên dịch đưa cho macro **đoạn code**, không phải số 70.' },
        { name: '2. Viết', s: { x: '35 * 2', y: '("35 * 2", 35 * 2)' }, n: 'Macro trả về đoạn code mới.' },
        { name: '3. Chạy', s: { x: '35 * 2', y: '("35 * 2", 35 * 2)', z: '("35 * 2", 70)' }, n: 'Tới lúc chạy mới tính ra 70.' }] }] }],
  quiz: [
    { q: 'Macro chạy lúc nào?', a: ['Lúc biên dịch', 'Lúc mở app', 'Mỗi lần gọi'], c: 0, w: 'Khi app đã biên dịch xong thì chỉ còn lại code mà macro sinh ra.' },
    { q: 'Macro có thể xoá dòng code bạn viết không?', a: ['Có', 'Không, chỉ thêm'], c: 1, w: 'Vì macro không động vào code có sẵn, bạn đọc code của mình mà không sợ nó bị đổi ngầm.' },
    { q: 'Nên thử gì trước khi tự viết macro?', a: ['Hàm và generics', 'Viết macro luôn', 'Chép tay mãi mãi'], c: 0, w: 'Hai cách này đơn giản hơn nhiều và ai đọc cũng hiểu.' }]
},
{
  id: 'dong-thoi', name: 'Làm quen với concurrency', sum: 'Làm quen async/await, async let và actor, trước khi học kỹ ở khoá Swift Concurrency.',
  steps: [
    { t: 'Chờ một việc lâu với async và await', s: 'async, await', g: 'k', d: [`
Hàm «async» có thể **tạm dừng** giữa chừng để chờ, chẳng hạn chờ mạng. Trong lúc nó chờ, thread được giải phóng để làm việc khác nên app không bị đứng. Nơi gọi viết «await» để đánh dấu rằng chương trình có thể dừng lại ở đó.

~ Bạn đặt ly vào máy pha rồi quay ra thu tiền khách khác. Khi máy kêu, bạn quay lại làm tiếp.

! Nhiều người tưởng «await» nghĩa là “chạy ở nền”, hoặc làm cho code nhanh hơn. Không phải vậy. Nó chỉ cho biết hàm **có thể dừng ở đây**, và trong lúc đó việc khác được chạy.

Nếu hàm vừa phải chờ vừa có thể ném lỗi, bạn ghi cả «async throws» và gọi bằng «try await».`],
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
        { l: [3], s: { m: 'chờ', k: 'pha', free: 1 }, n: 'Hàm tạm dừng ở «await», còn thread rảnh để làm việc khác.' },
        { l: [4, 7], s: { m: 'nhận lại', k: 'xong' }, n: 'Pha xong, hàm chạy tiếp từ đúng nơi đã dừng.' },
        { l: [8], s: { m: 'giao', k: 'xong' }, o: 'Giao Olong', n: 'Các dòng vẫn chạy từ trên xuống dưới nên rất dễ đọc.' }] }] },
    { t: 'Chạy hai việc cùng lúc với async let', s: 'async let', g: 'm', d: [`
Nếu bạn «await» lần lượt từng việc thì thời gian của chúng cộng dồn lại. Khi hai việc không phụ thuộc nhau, bạn cho chúng bắt đầu cùng lúc bằng «async let», tới khi cần kết quả mới «await».`, swift({ run: 'Olong Đào' })`
func brew(_ name: String) async -> String {
    try? await Task.sleep(for: .milliseconds(50))
    return name
}
async let a = brew("Olong")
async let b = brew("Đào")
print(await a, await b)`, `
! Cách này chỉ dùng được khi hai việc **không cần kết quả của nhau**. Nếu phải có mã đơn rồi mới giao được hàng thì bạn vẫn phải «await» lần lượt.`],
      v: ['timeline', { title: 'Pha hai ly', unit: 'phút', modes: [
        { name: 'Lần lượt', note: 'Ly đầu xong thì ly thứ hai mới bắt đầu.', lanes: [{ n: 'Olong', segs: [[0, 3, 'pha', 'run']] }, { n: 'Đào', segs: [[3, 2, 'pha', 'run']] }] },
        { name: 'async let', note: 'Cả hai bắt đầu ngay, nên tổng thời gian chỉ bằng việc lâu hơn.', lanes: [{ n: 'Olong', segs: [[0, 3, 'pha', 'run']] }, { n: 'Đào', segs: [[0, 2, 'pha', 'run']] }] }] }] },
    { t: 'Tránh data race với actor', s: 'actor', g: 'k', d: [`
Khi nhiều việc chạy cùng lúc và cùng sửa một biến, số liệu sẽ sai. Lỗi này gọi là **data race**, và Swift 6 chặn được phần lớn **ngay lúc biên dịch**. Cách sửa hay dùng nhất là **actor**. Nó viết giống class, nhưng mỗi lúc chỉ cho một việc vào, và code ở bên ngoài phải «await» mới gọi được.

~ Két tiền chỉ có một cửa sổ nhỏ. Khách đông tới đâu thì cũng phải xếp hàng, mỗi lúc một người nộp tiền.`, swift({ run: '100' })`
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
        { name: 'class thường', s: { r: '97?', bad: 1 }, n: 'Hai việc cùng đọc được 40 rồi cùng ghi 41, thế là mất một lần cộng. Swift 6 không cho biên dịch đoạn này.' },
        { name: 'actor', s: { r: '100' }, n: 'Các việc xếp hàng vào từng cái một nên không mất lần cộng nào.' }] }] }],
  quiz: [
    { q: '«await» làm gì với thread đang chạy?', a: ['Bắt nó đứng chờ', 'Có thể nhả nó ra để làm việc khác', 'Tạo thread mới'], c: 1, w: 'Vì vậy app không bị đứng trong lúc chờ mạng.' },
    { q: 'Hai việc độc lập, 3 giây và 2 giây, chạy bằng «async let» mất khoảng?', a: ['5 giây', '3 giây', '2,5 giây'], c: 1, w: 'Hai việc chạy cùng lúc nên chỉ mất thời gian của việc lâu hơn.' },
    { q: 'Dữ liệu nhiều task cùng sửa nên đặt trong gì?', a: ['struct', 'actor', 'enum'], c: 1, w: 'Nếu là struct thì mỗi nơi có một bản riêng, không dùng chung được.' },
    { q: 'Cần lấy thông tin khách rồi dùng mã khách để lấy đơn hàng. Dùng «async let» cho cả hai có nhanh hơn không?', a: ['Có, luôn nhanh hơn', 'Không được, việc sau cần kết quả của việc trước', 'Chỉ nhanh hơn trên máy nhiều nhân'], c: 1, w: 'Việc sau phải có kết quả của việc trước nên chỉ còn cách làm lần lượt. «async let» chỉ có ích khi các việc độc lập với nhau.' }]
},
{
  id: 'du-an', name: 'Làm chương trình tính tiền', sum: 'Ghép mọi thứ đã học thành một chương trình nhỏ, từng phần một.',
  steps: [
    { t: 'Chọn kiểu cho từng loại dữ liệu', s: 'Dữ liệu', g: 'm', d: [`
Tiệm cần một chương trình tính tiền: đơn có nhiều món, mỗi món có hai size, có phiếu giảm giá, và cuối cùng in ra hoá đơn. Việc đầu tiên là chọn **kiểu** cho dữ liệu.

- Size chỉ có hai khả năng, nên dùng **enum**, với raw value là số tiền phụ thu.
- Món và từng dòng trong đơn là dữ liệu thuần, nên dùng **struct**.
- Tổng tiền của một dòng tính được từ giá và số lượng, nên là **computed property**.

Bạn nên bắt đầu từ dữ liệu thay vì từ hàm, vì khi đã chọn đúng kiểu thì nhiều lỗi không còn cơ hội xảy ra. Ở đây không ai tạo ra được một size thứ ba, và tổng tiền cũng không bao giờ lệch với số lượng.`, swift({ title: 'Phần 1', go: 'let olong = MenuItem(name: "Olong", price: 35)\nlet line = OrderLine(item: olong, size: .large, count: 2)\nprint(line.total)', run: '90' })`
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
    { t: 'Viết phiếu giảm giá bằng protocol', s: 'Phiếu giảm giá', g: 'm', d: [`
Mỗi loại phiếu có một cách tính riêng, và chắc chắn sau này sẽ có thêm loại mới. Phần tính tiền thì chỉ cần đưa vào tổng tiền và nhận về số tiền được giảm. Một điều kiện chung cho nhiều kiểu như vậy chính là **protocol**.

Bạn cũng có thể viết một «switch» lớn ngay trong giỏ hàng. Cách đó vẫn chạy, nhưng cứ thêm một loại phiếu là phải mở giỏ hàng ra sửa, và rất dễ làm hỏng những phiếu cũ.`, swift({ title: 'Phần 2', go: 'let vouchers: [any Voucher] = [\n    PercentOff(percent: 10, limit: 20),\n    AmountOff(amount: 15, from: 100),\n]\nfor v in vouchers { print(v.name, v.discount(for: 90)) }', run: 'Giảm 10% 9\nBớt 15 0' })`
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
        { name: 'đơn 90', s: { t: 90, a: 9, b: 0 }, n: 'Đơn chưa tới 100 nên không dùng được phiếu bớt 15.' },
        { name: 'đơn 120', s: { t: 120, a: 12, b: 15 }, n: 'Bớt 15 lợi hơn 10%.' },
        { name: 'đơn 300', s: { t: 300, a: 20, b: 15 }, n: '10% là 30, nhưng phiếu này chỉ giảm tối đa 20.' }] }] },
    { t: 'Giỏ hàng chỉ cho sửa qua method', s: 'Giỏ hàng', g: 'm', d: [`
Giỏ hàng là một **struct** với «private(set)». Bên ngoài xem được các dòng trong giỏ, nhưng muốn thêm thì phải đi qua «add», nơi kiểm tra số lượng. Nếu số lượng sai, «add» **ném lỗi** và nói rõ sai ở đâu.

Khi đã kiểm tra ngay ở «add», những hàm phía sau được nhẹ việc. Hàm «pay» không cần hỏi có dòng nào mang số lượng âm không, vì dòng như vậy không thể lọt vào giỏ.`, swift({ title: 'Phần 3', go: 'var cart = Cart()\ntry cart.add(MenuItem(name: "Olong", price: 35), count: 2)\ntry print(cart.pay([PercentOff(percent: 10, limit: 20)]))', run: '63' })`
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
        { name: 'count: 2', s: { w: 'Olong × 2', r: 'thêm vào giỏ' }, n: 'Dữ liệu hợp lệ nên thành một dòng mới.' },
        { name: 'count: 0', s: { w: 'Olong × 0', r: 'badCount(0)', bad: 1 }, n: 'Bị chặn ngay từ cửa vào, nên trong giỏ không bao giờ có dòng sai.' }] }] },
    { t: 'Ghép lại và chạy cả chương trình', s: 'Ghép lại', g: 'm', d: [`
Bây giờ phần chính chỉ còn vài dòng, vì mỗi kiểu đã tự lo việc của mình. Nút Sao chép đưa ra **cả chương trình**, bạn dán vào một dự án mới là chạy được.

**Muốn làm thêm?** Phần bài tập có ba yêu cầu mới từ chủ tiệm. Làm xong, bạn có thể tự thử thêm: đọc thực đơn từ tệp, ghi lại lịch sử bán hàng, hoặc dựng giao diện bằng SwiftUI.`],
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
        { l: [1, 2, 3, 4, 5, 7], s: { n: [], t: 0 }, n: 'Chuẩn bị thực đơn, phiếu giảm giá và một giỏ trống.' },
        { l: [9], s: { n: ['90'], t: 90 }, n: 'Olong size lớn có giá (35 + 10) × 2 = 90.' },
        { l: [10], s: { n: ['90', '40'], t: 130 }, n: 'Thêm trà đào, dùng size và số lượng mặc định.' },
        { l: [11, 12, 14], s: { n: ['90', '40'], t: 130 }, o: 'Olong x2 = 90\nĐào x1 = 40\nTạm tính 130', n: 'In từng dòng và số tiền tạm tính.' },
        { l: [15], s: { n: ['90', '40'], t: 130, d: 15, p: 115 }, o: 'Trả 115', n: '10% thì được 13, bớt thẳng thì được 15, nên máy lấy phiếu có lợi hơn cho khách.' },
        { l: [16, 17, 18], s: { n: ['90', '40'], t: 130, e: 1 }, o: 'Số lượng 0 không hợp lệ', n: '«add» ném lỗi, còn giỏ hàng vẫn nguyên vẹn.' }] }] }],
  quiz: [
    { q: 'Thêm loại phiếu “mua 2 tặng 1” thì phải sửa «Cart» không?', a: ['Có, thêm một nhánh if', 'Không, viết struct mới cam kết Voucher', 'Phải đổi Cart sang class'], c: 1, w: 'Điều này đúng khi phiếu chỉ cần biết tổng tiền. Nếu phiếu cần xem từng dòng thì phải mở rộng protocol, và đó là nội dung của bài tập 3.' },
    { q: 'Vì sao «total» của dòng đơn không phải stored property?', a: ['Vì tính được từ thứ khác, lưu lại thì dễ lệch', 'Vì tốn bộ nhớ', 'Vì struct không cho'], c: 0, w: 'Vì được tính lại mỗi lần đọc nên khi «count» đổi, «total» đúng ngay.' },
    { q: '«add» ném lỗi giữa chừng thì giỏ hàng thế nào?', a: ['Mất hết', 'Giữ nguyên như trước', 'Có một dòng hỏng'], c: 1, w: '«guard» kiểm tra trước khi «lines» bị sửa, nên khi có lỗi thì chưa có gì thay đổi.' },
    { q: 'Muốn đổi luật thành “được dùng cộng dồn mọi phiếu”. Phải sửa ở đâu?', a: ['Chỉ hàm «discount» của «Cart»', 'Mọi struct phiếu', 'Mọi nơi gọi «pay»'], c: 0, w: 'Mỗi phiếu chỉ biết mình giảm được bao nhiêu. Gộp các phiếu thế nào là việc của giỏ hàng, và nó nằm gọn trong một hàm.' }]
},
{
  id: 'tra-cuu', name: 'Tra cứu', sum: 'Thuật ngữ, những lỗi biên dịch hay gặp, và chương nào ứng với trang nào trong sách của Apple.',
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
Khi gặp một lỗi lạ, bạn tìm trong bảng này trước. Dấu «…» là tên trong code của bạn, còn câu chữ có thể khác đôi chút giữa các phiên bản.`, table('Báo lỗi|Nghĩa là', [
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
Khoá này đi theo phần Language Guide trong cuốn The Swift Programming Language, viết lại bằng lời và ví dụ riêng. Khi cần đọc kỹ hơn, bạn mở trang gốc:

<div class="wrap"><table class="stack"><thead><tr><th>Trang của sách</th><th>Chương</th></tr></thead><tbody>${[
      ['thebasics', 'The Basics', [[1, 'hang-bien-1'], [4, 'optional-1']]], ['basicoperators', 'Basic Operators', [[2, 'so-1']]], ['stringsandcharacters', 'Strings and Characters', [[3, 'chuoi-1']]], ['collectiontypes', 'Collection Types', [[5, 'bo-suu-tap-1']]], ['controlflow', 'Control Flow', [[6, 're-nhanh-1'], [7, 'switch-1']]],
      ['functions', 'Functions', [[8, 'ham-1']]], ['closures', 'Closures', [[9, 'closure-1'], [10, 'capture-1']]], ['enumerations', 'Enumerations', [[11, 'enum-1']]], ['classesandstructures', 'Structures and Classes', [[12, 'struct-class-1']]], ['properties', 'Properties', [[13, 'property-1']]], ['methods', 'Methods', [[14, 'method-1']]], ['subscripts', 'Subscripts', [[14, 'method-3']]],
      ['inheritance', 'Inheritance', [[16, 'ke-thua-1']]], ['initialization', 'Initialization', [[15, 'khoi-tao-1'], [16, 'ke-thua-3']]], ['deinitialization', 'Deinitialization', [[19, 'arc-1']]], ['optionalchaining', 'Optional Chaining', [[17, 'chaining-1']]], ['errorhandling', 'Error Handling', [[18, 'loi-1']]], ['concurrency', 'Concurrency', [[29, 'dong-thoi-1']]], ['macros', 'Macros', [[28, 'macro-1']]], ['typecasting', 'Type Casting', [[17, 'chaining-2']]], ['nestedtypes', 'Nested Types', [[21, 'mo-rong-2']]], ['extensions', 'Extensions', [[21, 'mo-rong-1']]],
      ['protocols', 'Protocols', [[22, 'protocol-1'], [23, 'protocol-them-1']]], ['generics', 'Generics', [[24, 'generics-1']]], ['opaquetypes', 'Opaque and Boxed Protocol Types', [[25, 'some-any-1']]], ['automaticreferencecounting', 'Automatic Reference Counting', [[19, 'arc-1']]], ['memorysafety', 'Memory Safety', [[20, 'bo-nho-1']]], ['accesscontrol', 'Access Control', [[26, 'pham-vi-1']]], ['advancedoperators', 'Advanced Operators', [[2, 'so-3'], [27, 'toan-tu-1']]]]
      .map(([p, n, c]) => `<tr><td><a href="${BOOK}${p}">${n}</a></td><td>${c.map(x => chap(...x)).join(', ')}</td></tr>`).join('')}</tbody></table></div>`] },
    { t: 'Tính năng nào cần Swift mấy', s: 'Phiên bản', g: 't', d: [`
Khoá được viết theo Swift 6.4. Nếu đang làm một dự án cũ, bạn xem bảng này để biết những gì chưa dùng được:

<div class="wrap"><table class="stack"><thead><tr><th>Từ bản</th><th>Đáng chú ý</th></tr></thead><tbody><tr><td>5.6</td><td>Viết rõ «any» trước tên protocol</td></tr><tr><td>5.7</td><td>«if let name» viết gọn, «some» ở tham số</td></tr><tr><td>5.9</td><td>«if» và «switch» trả về giá trị, macro, mức «package»</td></tr><tr><td>6.0</td><td>Bắt data race lúc biên dịch, «throws(Kiểu)»</td></tr><tr><td>6.2</td><td>Chọn được mặc định chạy ở main actor cho cả module. App mới tạo trong Xcode 26 bật sẵn</td></tr></tbody></table></div>

Muốn đọc tiếp, bạn có thể bắt đầu từ những trang này:

<ul><li><a href="../swift-concurrency/">Khoá Swift Concurrency</a> trên trang này</li><li><a href="${BOOK}revisionhistory">Lịch sử thay đổi của sách</a>, ghi từng mục mới theo phiên bản</li><li><a href="${BOOK}aboutthelanguagereference">Phần Language Reference</a>, khi cần đúng ngữ pháp của một câu lệnh</li><li><a href="https://www.swift.org/documentation/api-design-guidelines/">API Design Guidelines</a>, cách đặt tên cho ra dáng Swift</li></ul>`] }],
  quiz: []
});
