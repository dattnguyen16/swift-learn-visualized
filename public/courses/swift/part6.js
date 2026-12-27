part('Nâng cao và dự án',
{
  id: 'toan-tu', name: 'Toán tử, bit và result builder', sum: 'Cho dấu cộng làm việc với kiểu của bạn, bật tắt từng bit trong một con số, và hiểu vì sao SwiftUI viết được kiểu cú pháp như vậy.',
  steps: [
    { t: 'Viết toán tử cho kiểu của bạn', s: 'Toán tử', g: 'm', d: [`
Cuối ngày, bạn phải cộng mấy chục hoá đơn lại với nhau. Viết «sum(sum(a, b), c)» thì chạy đúng nhưng đọc rất mệt, trong khi ai nhìn «a + b + c» cũng hiểu ngay. Dấu «+» có sẵn chỉ biết cộng số, nối chuỗi và nối mảng, nên bạn phải dạy nó cách cộng hai hoá đơn.

Trong Swift, toán tử chỉ là một hàm «static» lấy dấu làm tên. Bạn viết nó ngay trong kiểu của mình:`, swift({ run: '75 3' })`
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
Với dấu đứng trước một giá trị như «-bill», bạn thêm chữ «prefix» trước «func». Bạn còn tạo được cả một dấu hoàn toàn mới, nhưng phải khai báo trước nó đứng ở đâu và được ưu tiên thế nào so với các phép tính khác:`, swift({ run: '90' })`
infix operator -%: AdditionPrecedence   // giảm theo phần trăm
func -% (price: Int, percent: Int) -> Int {
    price * (100 - percent) / 100
}
print(100 -% 10)`, `
! Dấu tự chế thì người đọc sau không tài nào đoán được nghĩa. Một method có tên rõ ràng như «price.off(10)» hầu như lúc nào cũng tốt hơn.`] },
    { t: 'Bật, tắt và lấy ra từng bit', s: 'Phép tính trên bit', g: 'm', d: [`
Máy tính lưu mỗi con số bằng một dãy số 0 và 1, và mỗi số 0 hay 1 đó gọi là một **bit**. Bình thường bạn không phải nghĩ tới chúng. Nhưng có lúc người ta dùng mỗi bit làm một công tắc riêng, để nhét nhiều câu trả lời có hoặc không vào đúng một con số. Muốn bật, tắt hay xem từng công tắc thì cần các phép tính trên bit:

- «a | b» bật những bit đang bật ở **ít nhất một** trong hai số.
- «a & b» chỉ giữ những bit đang bật ở **cả hai** số, nên hay dùng để hỏi một bit có bật không.
- «a ^ b» đảo những bit của «a» mà «b» đang bật, còn «~a» đảo tất cả.
- «a << 2» và «a >> 2» đẩy cả dãy bit sang trái hoặc sang phải hai vị trí.

Số bắt đầu bằng «0b» là số viết theo nhị phân, mỗi chữ số đúng là một bit:`, swift({ run: 'true false\ntrue' })`
let pearl = 0b001, jelly = 0b010, cream = 0b100

var mine = pearl | cream  // 0b101
print(mine & cream != 0, mine & jelly != 0)

mine ^= pearl  // bỏ trân châu
print(mine == cream)`, `
Bạn sẽ gặp chúng nhiều nhất khi đọc mã màu. Màu trà sữa «0xE5B96C» chứa ba con số, mỗi con số dài 8 bit, lần lượt là đỏ, xanh lá và xanh dương. Để lấy phần đỏ, bạn đẩy nó về cuối dãy rồi chỉ giữ lại 8 bit cuối. Số «0xFF» có đúng 8 bit cuối đang bật nên dùng với «&» là vừa khéo:`, swift({ run: '229 185 108' })`
let milkTea = 0xE5B96C
let red = milkTea >> 16 & 0xFF
let green = milkTea >> 8 & 0xFF
let blue = milkTea & 0xFF
print(red, green, blue)`, `
! Đừng nhầm «&» với «&&» hay «|» với «||». Hai dấu đôi dùng cho «Bool», còn hai dấu đơn làm việc trên từng bit của con số. Riêng dấu «&» viết sát trước tên biến, như «add(&total)», lại là chuyện khác hẳn: nó báo rằng hàm sẽ sửa biến đó.`],
      v: ['tabs', { title: 'Từng bit thay đổi thế nào?', tabs: [
        { name: 'pearl | cream', s: { op: 'a | b', a: '001', b: '100', r: '101' }, n: 'Bật thêm kem mà không đụng gì tới trân châu.' },
        { name: 'mine & cream', s: { op: 'a & b', a: '101', b: '100', r: '100' }, n: 'Kết quả khác 0, vậy là ly này có kem.' },
        { name: 'mine & jelly', s: { op: 'a & b', a: '101', b: '010', r: '000' }, n: 'Không bit nào bật ở cả hai số nên kết quả là 0. Ly này không có thạch.' },
        { name: 'mine ^ pearl', s: { op: 'a ^ b', a: '101', b: '001', r: '100' }, n: 'Bit trân châu đang bật nên bị tắt. Làm lại lần nữa thì nó bật trở lại.' },
        { name: 'pearl << 2', s: { op: 'a << 2', a: '001', r: '100' }, n: 'Cả dãy dịch sang trái hai vị trí, và số 0 được thêm vào bên phải.' }] }] },
    { t: 'Lưu nhiều lựa chọn với OptionSet', s: 'OptionSet', g: 'm', d: [`
Khách chọn được nhiều topping cùng lúc. Với các phép tính ở bước trước, bạn gói được cả ba lựa chọn vào một con số, nhưng viết «mine & cream != 0» thì khó đọc. Tệ hơn nữa, mã topping và mã size đều là «Int», nên lỡ trộn hai loại với nhau thì Swift cũng không báo gì.

«OptionSet» bọc con số đó vào một kiểu riêng. Bạn khai báo mỗi lựa chọn chiếm bit nào, rồi dùng nó như một «Set»:`, swift({ run: '5\ntrue\nfalse' })`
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
~ Phiếu gọi món có in sẵn một hàng ô vuông. Khách đánh dấu vào ô nào thì bạn thêm topping đó, còn tờ phiếu thì vẫn chỉ là một tờ.

Nhiều API của Apple nhận tham số kiểu này, nên có lúc bạn thấy người ta viết «[.pearl, .jelly]» cho một tham số không phải là mảng.

Trong code của riêng bạn, một «Set» chứa enum thường dễ đọc hơn. «OptionSet» chỉ đáng dùng khi bạn cần gộp hết vào **một con số**, để lưu cho gọn, gửi đi, hoặc làm việc với API viết theo kiểu C.`],
      v: ['tabs', { title: 'Mỗi lựa chọn chiếm một bit', tabs: [
        { name: 'trống', s: { b: [0, 0, 0], r: 0 }, n: 'Chưa chọn gì.' },
        { name: '.pearl', s: { b: [0, 0, 1], r: 1 }, n: 'Bật bit đầu tiên, tính từ phải sang.' },
        { name: '.cream', s: { b: [1, 0, 0], r: 4 }, n: 'Bật bit thứ ba, có giá trị là 4.' },
        { name: 'cả hai', s: { b: [1, 0, 1], r: 5 }, n: '1 + 4 = 5, vậy là một số «Int» nhớ được cả hai lựa chọn.' }] }] },
    { t: 'Result builder và cú pháp của SwiftUI', s: 'Result builder', g: 'c', d: [`
Nếu từng nhìn qua code SwiftUI, bộ công cụ dựng giao diện của Apple, bạn sẽ thấy hơi lạ. Các **view**, tức là các thành phần trên màn hình, được viết nối tiếp nhau mà không có dấu phẩy, không có «return», lại còn chen được cả «if» vào giữa.

Viết được như vậy là nhờ **result builder**. Swift gom giá trị của từng dòng trong khối lại rồi đưa cho các hàm «build…» mà bạn định nghĩa:`, swift({ run: 'Olong 35\n- giảm 5\nCảm ơn' })`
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
    { q: 'Vì sao toán tử «+=» có tham số đầu là «inout»?', a: ['Vì nó sửa giá trị nằm bên trái', 'Vì toán tử nào cũng phải có «inout»', 'Vì «inout» giúp phép cộng chạy nhanh hơn'], c: 0, w: 'Phép «a += b» sửa chính «a». Riêng với toán tử, nơi gọi không phải viết dấu «&».' },
    { q: '«1 << 3» bằng mấy?', a: ['3', '8', '13'], c: 1, w: 'Viết theo nhị phân, nó là «1000».' },
    { q: 'Cú pháp «VStack { Text("A"); Text("B") }» hoạt động nhờ gì?', a: ['Generics', 'Result builder', 'Macro'], c: 1, w: 'Builder của SwiftUI có tên là «ViewBuilder».' },
    { q: 'Mã màu «0x33AA55» gồm đỏ, xanh lá, xanh dương, mỗi màu 8 bit. Lấy phần xanh lá bằng cách nào?', a: ['«color & 0xFF»', '«color >> 8 & 0xFF»', '«color << 8»'], c: 1, w: 'Phần xanh lá nằm giữa. Bạn đẩy sang phải 8 bit để bỏ phần xanh dương, rồi giữ lại 8 bit cuối là được «0xAA», tức 170. Còn «color & 0xFF» lấy ra phần xanh dương.' },
    { q: 'Bạn đặt «print("đã vẽ")» vào giữa một «VStack» để xem khi nào nó được vẽ, và gặp lỗi. Sửa thế nào?', a: ['Viết «let _ = print("đã vẽ")»', 'Thêm dấu phẩy sau «print»', 'Đổi «VStack» thành mảng'], c: 0, w: 'Builder chỉ gom những dòng cho ra giá trị. Dòng khai báo như «let» thì nó để yên, nên «print» vẫn chạy mà không bị coi là một view.' }]
},
{
  id: 'macro', name: 'Macro', sum: 'Code sinh ra code trong lúc biên dịch.',
  steps: [
    { t: 'Hai loại macro, viết với # và @', s: 'Hai loại macro', g: 'k', d: [`
Có những đoạn code cứ phải viết đi viết lại mà hàm hay generics không gói được, ví dụ thêm «get» và «set» cho từng property của một class. Trước đây chỉ có cách chép tay.

**Macro** chạy lúc biên dịch và **viết thêm code** giúp bạn. Hầu hết macro chỉ thêm vào chứ không động tới những dòng bạn đã viết, và code nó sinh ra vẫn được kiểm tra kiểu như bình thường.

Nếu từng gặp macro của C, bạn đừng lo nó cũng rắc rối như vậy. Macro của C chỉ thay đoạn chữ này bằng đoạn chữ khác, còn macro của Swift làm việc trên code đã được phân tích, nên không thể để lại nửa dấu ngoặc hay một đoạn code hỏng.

Macro có hai dạng:

- **Freestanding** bắt đầu bằng «#» và đứng một mình, như «#function», «#warning("...")», «#Preview».
- **Attached** bắt đầu bằng «@» và gắn vào một khai báo để thêm code cho nó, như «@Observable», «@Test».

! Không phải dấu «@» nào cũng là macro. «@escaping» và «@MainActor» là thuộc tính của ngôn ngữ, còn «@Binding» của SwiftUI là property wrapper. Có tên còn đổi loại theo thời gian, như «@State» vốn là property wrapper, tới Xcode 27 thì được viết lại thành macro.`],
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
    { t: 'Macro được viết thế nào', s: 'Tự viết macro', g: 'c', d: [`
Bước này bạn đọc để hiểu, chưa cần làm ngay. Một macro gồm hai nửa nằm ở **hai module**: phần khai báo, và phần thực hiện chạy bên trong trình biên dịch. Lệnh «swift package init --type macro --name Shop» tạo sẵn cho bạn một package mẫu có đủ cả hai, còn package là gì thì chương 32 sẽ nói.`, swift({ title: 'Khai báo', skip: 'Macro phải nằm trong một package riêng' })`
@freestanding(expression)
public macro labeled(_ value: Int) -> (String, Int) =
    #externalMacro(module: "ShopMacros", type: "LabeledMacro")`, swift({ title: 'Thực hiện', skip: 'Macro phải nằm trong một package riêng, dùng SwiftSyntax' })`
import SwiftCompilerPlugin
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
}

@main
struct ShopPlugin: CompilerPlugin {
    let providingMacros: [Macro.Type] = [
        LabeledMacro.self,
    ]
}`, `
Phần thực hiện nhận vào **cây cú pháp** của đoạn code rồi trả về đoạn code mới. Vì chạy lúc biên dịch nên nó không biết các giá trị lúc chương trình chạy.

Khối «@main» ở cuối liệt kê những macro mà package này cung cấp. Bạn quên ghi tên macro vào đó thì nơi gọi báo lỗi “macro implementation type … could not be found”. Ghi đủ rồi, nơi khác chỉ cần «import Shop» là viết được «#labeled(35 * 2)».

Trước khi tự viết macro, bạn hãy thử hàm, generics và property wrapper trước đã. Macro chỉ đáng công khi có một đoạn cứ lặp lại mà ba cách kia đều không gói được.`, book('macros', 'Macros')],
      v: ['tabs', { title: '#labeled(35 * 2)', tabs: [
        { name: '1. Nhận', s: { x: '35 * 2' }, n: 'Trình biên dịch đưa cho macro **đoạn code**, không phải số 70.' },
        { name: '2. Viết', s: { x: '35 * 2', y: '("35 * 2", 35 * 2)' }, n: 'Macro trả về đoạn code mới.' },
        { name: '3. Chạy', s: { x: '35 * 2', y: '("35 * 2", 35 * 2)', z: '("35 * 2", 70)' }, n: 'Tới lúc chạy mới tính ra 70.' }] }] }],
  quiz: [
    { q: 'Macro chạy lúc nào?', a: ['Lúc biên dịch', 'Lúc mở app', 'Mỗi lần gọi'], c: 0, w: 'Khi app đã biên dịch xong thì chỉ còn lại code mà macro sinh ra.' },
    { q: 'Bạn gắn «@Observable» vào class «Till». Những dòng bạn đã viết trong class có bị xoá không?', a: ['Không, macro chỉ thêm code vào', 'Có, macro viết lại cả class theo mẫu', 'Có, mỗi property bị thay bằng một method'], c: 0, w: 'Muốn biết nó thêm gì, bạn mở Expand Macro ra xem. Có một loại macro hiếm gặp được thay cả phần thân của hàm, nên khi dùng macro lạ thì bạn càng nên xem trước.' },
    { q: 'Nên thử gì trước khi tự viết macro?', a: ['Hàm và generics', 'Viết macro luôn', 'Chép tay mãi mãi'], c: 0, w: 'Hai cách này đơn giản hơn nhiều và ai đọc cũng hiểu.' },
    { q: 'Hàm «log» có tham số «line: Int = #line». Bạn gọi «log("mở cửa")» ở dòng 120, còn hàm «log» nằm ở dòng 5. «line» là bao nhiêu?', a: ['5', '120', '0'], c: 1, w: 'Giá trị mặc định được điền vào ở nơi gọi, nên macro cũng được mở ra ở đó. Nếu viết «#line» trong thân hàm thì lúc nào bạn cũng nhận được dòng nằm trong «log».' }]
},
{
  id: 'dong-thoi', name: 'Làm quen với concurrency', sum: 'Làm quen async/await, async let và actor, trước khi học kỹ ở khoá Swift Concurrency.',
  steps: [
    { t: 'Chờ một việc lâu với async và await', s: 'async, await', g: 'k', d: [`
Tải một tấm ảnh từ mạng có khi mất cả giây. Nếu hàm cứ đứng đó đợi thì **thread**, tức là luồng đang chạy code của bạn, không làm được việc gì khác, và app trông như bị treo.

Hàm «async» có thể **tạm dừng** giữa chừng để chờ. Trong lúc nó chờ, thread được trả lại cho việc khác nên app vẫn phản hồi bình thường. Nơi gọi viết «await» để đánh dấu rằng chương trình có thể dừng lại ở đó.

~ Bạn đặt ly vào máy pha rồi quay ra thu tiền khách khác. Khi máy kêu, bạn quay lại làm tiếp.

! Nhiều người tưởng «await» nghĩa là “chạy ở nền”, hoặc làm cho code nhanh hơn. Không phải vậy. Nó chỉ cho biết hàm **có thể dừng ở đây**, và trong lúc đó việc khác được chạy.

Nếu hàm vừa phải chờ vừa có thể ném lỗi, bạn ghi cả «async throws» và gọi bằng «try await». Trong các ví dụ của chương này, «Task.sleep» chỉ đóng vai một việc tốn thời gian, như tải ảnh hay gọi máy chủ.`],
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
Hai việc chạy cùng lúc mà cùng sửa một biến thì có lần sửa bị mất, và số liệu sai lúc nào không hay. Lỗi này gọi là **data race**. Nó rất khó tìm vì lúc bị lúc không, may là Swift 6 chặn được phần lớn **ngay lúc biên dịch**.

Cách sửa hay dùng nhất là **actor**. Nó viết giống class, nhưng mỗi lúc chỉ cho một việc vào, và code ở bên ngoài phải «await» mới gọi được.

~ Két tiền chỉ có một cửa sổ nhỏ. Khách đông tới đâu thì cũng phải xếp hàng, mỗi lúc một người nộp tiền.

Trong ví dụ này, «withTaskGroup» mở một trăm việc chạy cùng lúc rồi đợi tới khi tất cả xong:`, swift({ run: '100' })`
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
<p>Chương này mới chỉ là phần mở đầu. Khoá <a href="../swift-concurrency/">Swift Concurrency</a> đi hết từ task, huỷ việc, «Sendable», «@MainActor» tới cách dùng trong app thật.</p>${book('concurrency', 'Concurrency')}`],
      v: ['tabs', { title: '100 người cùng nộp tiền', tabs: [
        { name: 'class thường', s: { r: '97?', bad: 1 }, n: 'Hai việc cùng đọc được 40 rồi cùng ghi 41, thế là mất một lần cộng. Swift 6 không cho biên dịch đoạn này.' },
        { name: 'actor', s: { r: '100' }, n: 'Các việc xếp hàng vào từng cái một nên không mất lần cộng nào.' }] }] }],
  quiz: [
    { q: '«await» làm gì với thread đang chạy?', a: ['Có thể nhả nó ra cho việc khác chạy', 'Bắt nó đứng yên chờ cho tới khi xong việc', 'Tạo thêm một thread mới để chạy hàm đó'], c: 0, w: 'Vì vậy app không bị đứng trong lúc chờ mạng.' },
    { q: 'Hai việc độc lập, 3 giây và 2 giây, chạy bằng «async let» mất khoảng?', a: ['5 giây', '3 giây', '2,5 giây'], c: 1, w: 'Hai việc chạy cùng lúc nên chỉ mất thời gian của việc lâu hơn.' },
    { q: 'Dữ liệu nhiều task cùng sửa nên đặt trong gì?', a: ['struct', 'actor', 'enum'], c: 1, w: 'Nếu là struct thì mỗi nơi có một bản riêng, không dùng chung được.' },
    { q: 'Cần lấy thông tin khách rồi dùng mã khách để lấy đơn hàng. Dùng «async let» cho cả hai có nhanh hơn không?', a: ['Không được, vì việc sau cần kết quả của việc trước', 'Có, vì hai việc chạy cùng lúc thì luôn nhanh hơn', 'Có, nhưng chỉ trên máy có từ hai nhân trở lên'], c: 0, w: 'Việc sau phải có kết quả của việc trước nên chỉ còn cách làm lần lượt. «async let» chỉ có ích khi các việc độc lập với nhau.' }]
},
{
  id: 'phien-ban', name: 'Viết code cho nhiều phiên bản và nền tảng', sum: 'Dùng tính năng mới mà máy cũ vẫn chạy được, đổi tên hàm mà không làm hỏng code cũ, và tách riêng phần chỉ dành cho một nền tảng.',
  steps: [
    { t: 'Dùng tính năng mới mà máy cũ vẫn chạy', s: '#available', g: 'm', d: [`
Mỗi app khai báo phiên bản hệ điều hành thấp nhất mà nó chạy được, trong Xcode là mục **Minimum Deployments**. Giả sử tiệm vẫn còn khách dùng iOS 18, mà kiểu nút kính bạn thích chỉ có từ iOS 26. Gọi thẳng vào thì Swift không cho biên dịch, vì trên máy iOS 18 hàm đó không tồn tại và app sẽ crash.

Bạn phải hỏi trước khi gọi, bằng «#available»:`, swift`
@available(iOS 26, macOS 26, *)
func glassButton() -> String { "Nút kính" }

func payButton() -> String {
    if #available(iOS 26, macOS 26, *) {
        glassButton()
    } else {
        "Nút thường"
    }
}
print(payButton())`, `
Đoạn này in ra gì là tuỳ máy đang chạy, vì câu hỏi được trả lời **lúc chạy**, trên chính máy của khách. Nhờ vậy một bản app phục vụ được cả máy mới lẫn máy cũ. Dấu «*» là phần bắt buộc, đại diện cho mọi nền tảng bạn không nhắc tên. Ở đó, nhánh đầu luôn chạy.

Dòng «@available» ở trên cùng nói rằng hàm bạn tự viết cũng cần iOS 26. Bên trong hàm, bạn dùng API mới thoải mái mà không phải hỏi lại, còn ai gọi hàm này thì bắt buộc phải hỏi.

~ Quầy mới có máy xay đá, quầy cũ thì chưa. Nhân viên ngó xem quầy mình có máy không rồi mới nhận làm món đá xay.

! Đừng rải «if #available» ra khắp dự án. Gom vào một hàm như «payButton» thì tới lúc bỏ hẳn iOS 18, bạn chỉ phải sửa đúng một nơi.`],
      v: ['tabs', { title: 'Cùng một app trên hai máy', tabs: [
        { name: 'máy iOS 26', s: { os: 'iOS 26', ask: 'có', r: 'Nút kính' }, n: 'Điều kiện đúng nên hàm mới được gọi.' },
        { name: 'máy iOS 18', s: { os: 'iOS 18', ask: 'chưa có', r: 'Nút thường' }, n: 'Điều kiện sai nên app dùng cách cũ, và khách vẫn trả tiền được.' },
        { name: 'gọi mà không hỏi', s: { os: 'iOS 18', ask: 'không hỏi', r: 'lỗi biên dịch', bad: 1 }, n: 'Swift báo “\'glassButton()\' is only available in iOS 26 or newer”. Bạn gặp lỗi này trên máy mình, trước khi app tới tay khách.' }] }] },
    { t: 'Phòng khi Apple thêm case mới vào enum', s: '@unknown default', g: 'm', d: [`
Với enum bạn tự viết, thêm một case là Swift nhắc ngay mọi «switch» còn thiếu. Enum của Apple thì khác. App bạn làm xong hôm nay vẫn sẽ chạy trên bản iOS của năm sau, và lúc đó enum ấy có thể đã có thêm một case mà app chưa từng biết.

Vì vậy, khi «switch» trên enum của hệ điều hành như «ScenePhase» hay «ColorScheme» trong SwiftUI, xét đủ các case hiện có vẫn chưa đủ. Swift 6 báo lỗi “switch covers known cases, but 'ScenePhase' may have additional unknown values” và đòi bạn viết thêm «@unknown default» để lo cho case lạ.

Đoạn dưới đây giả lập tình huống đó. Thư viện vừa thêm case «rain», còn code của bạn thì chưa kịp sửa:`, swift({ run: 'Hỏi lại khách' })`
enum Weather { case hot, cold, rain }   // rain mới được thêm

func tip(_ weather: Weather) -> String {
    switch weather {
    case .hot: "Thêm đá"
    case .cold: "Pha nóng"
    @unknown default: "Hỏi lại khách"
    }
}
print(tip(.rain))`, `
Lúc chạy, «@unknown default» làm y như «default» thường. Khác nhau là ở lần biên dịch kế tiếp. Với «@unknown default», Swift cảnh báo “switch must be exhaustive” và chỉ ra còn thiếu «.rain». Với «default» thường, case mới lặng lẽ rơi vào nhánh chung và không ai nhắc bạn cả.

! Chỉ dùng cách này cho enum của thư viện. Với enum của mình, bạn cứ xét đủ từng case và bỏ hẳn «default», vì khi đó quên một case là lỗi biên dịch chứ không chỉ là cảnh báo.`],
      v: ['tabs', { title: 'Thư viện thêm case .rain', tabs: [
        { name: 'default', s: { k: 'default', run: 'nhánh chung', b: 'không ai nhắc' }, n: 'App vẫn chạy, nhưng bạn không hề biết là có case mới cần xử lý.' },
        { name: '@unknown default', s: { k: '@unknown default', run: 'nhánh chung', b: 'cảnh báo' }, n: 'App vẫn chạy, và lần biên dịch tới Swift chỉ ra ngay case còn thiếu.' },
        { name: 'không có nhánh chung', s: { k: 'xét đủ case', run: 'không biên dịch', b: 'lỗi' }, n: 'Đây là điều bạn muốn với enum của mình. Còn với enum của Apple, Swift 6 bắt buộc phải có nhánh cho case lạ.' }] }] },
    { t: 'Đổi tên hàm mà không làm hỏng code cũ', s: '@available', g: 'm', d: [`
Hàm «oldPrice» đặt tên không hay và bạn muốn đổi thành «price(for:)». Nhưng trong dự án có mấy chục nơi đang gọi nó, lại thêm hai app khác dùng chung code này. Xoá luôn thì tất cả cùng hỏng một lúc.

Bạn nên giữ hàm cũ lại, cho nó gọi sang hàm mới, rồi đánh dấu là đã lỗi thời:`, swift({ run: '35' })`
struct Menu {
    func price(for name: String) -> Int { 35 }

    @available(*, deprecated, renamed: "price(for:)")
    func oldPrice(_ name: String) -> Int { price(for: name) }
}
print(Menu().oldPrice("Olong"))`, `
Code cũ vẫn chạy, chỉ hiện thêm cảnh báo “'oldPrice' is deprecated: renamed to 'price(for:)'”. Trong Xcode, cảnh báo này có nút Fix để đổi tên giúp bạn. Nhờ vậy mọi người chuyển sang tên mới dần dần, lúc nào rảnh thì sửa.

Tới khi không muốn ai dùng hàm cũ nữa, bạn đổi «deprecated» thành «unavailable». Từ lúc đó, nơi nào còn gọi sẽ gặp lỗi kèm lời nhắn của bạn:`, swift({ title: 'Đã ngừng hẳn', bad: "'pay()' is unavailable: Dùng pay(with:)" })`
@available(*, unavailable, message: "Dùng pay(with:)")
func pay() {}

pay()`, `
~ Tiệm đổi số điện thoại. Mấy tháng đầu, gọi số cũ vẫn có người bắt máy và nhắc bạn lưu số mới. Sau đó gọi số cũ chỉ còn nghe lời báo số này đã ngừng.

Nhãn Deprecated bạn thấy trong tài liệu của Apple cũng được viết bằng đúng cách này, và thường có ghi luôn tên hàm thay thế.`],
      v: ['tabs', { title: 'Ba giai đoạn đổi tên một hàm', tabs: [
        { name: '1. Cả hai cùng có', s: { a: 'oldPrice', b: 'price(for:)', r: 'chạy' }, n: 'Hàm cũ gọi sang hàm mới, nên cách tính chỉ nằm ở một nơi.' },
        { name: '2. deprecated', s: { a: 'oldPrice', b: 'price(for:)', r: 'cảnh báo', w: 1 }, n: 'Code cũ vẫn chạy, nhưng Swift nhắc đổi sang tên mới.' },
        { name: '3. unavailable', s: { a: 'oldPrice', b: 'price(for:)', r: 'lỗi', bad: 1 }, n: 'Không gọi được nữa. Thông báo lỗi nói rõ phải dùng hàm nào.' }] }] },
    { t: 'Tách code riêng cho từng nền tảng', s: '#if', g: 'm', d: [`
Bạn muốn dùng chung một tệp cho cả app iPhone lẫn app Mac, nhưng trong đó có vài dòng gọi tới một thư viện chỉ có trên iPhone. Hỏi bằng «if» bình thường không giải quyết được, vì chỉ cần nhắc tới thư viện đó là bản cho Mac đã không biên dịch được rồi.

«#if» chọn code **trước khi biên dịch**. Nhánh nào không được chọn thì coi như không có trong tệp:`, swift`
#if os(iOS)
let device = "iPhone hoặc iPad"
#elseif os(macOS)
let device = "Mac"
#else
let device = "máy khác"
#endif
print("Đang chạy trên", device)`, `
Chạy trong dự án tập trên máy Mac thì đoạn này in ra “Đang chạy trên Mac”. Ngoài «os», bạn sẽ hay gặp ba điều kiện nữa:

- «DEBUG» đúng khi bạn bấm Run trong Xcode, và sai với bản đưa lên App Store.
- «canImport(UIKit)» đúng khi nền tảng đang biên dịch có thư viện đó.
- «targetEnvironment(simulator)» đúng khi biên dịch cho máy giả lập.

! «#if» và «#available» trông giống nhau nhưng trả lời hai câu hỏi khác nhau. «#if» chọn lúc **biên dịch**, nên hợp với khác biệt giữa iPhone và Mac, hay giữa bản thử và bản phát hành. «#available» hỏi lúc **chạy**, nên hợp với khác biệt giữa máy iOS 18 và máy iOS 26.

Nhánh bị bỏ qua thì Swift cũng không kiểm tra tên hàm hay kiểu ở trong đó. Vì vậy khi sửa xong một tệp dùng chung, bạn nên biên dịch thử cho từng nền tảng.`],
      v: ['sorter', { title: '#if hay #available?', ask: 'Bạn dùng #available hay #if?', yes: '#available', no: '#if', items: [
        { txt: 'Gọi một hàm chỉ có từ iOS 26, trong khi app vẫn hỗ trợ iOS 18.', yes: true, why: 'Cùng một bản app chạy trên cả hai máy, nên phải hỏi lúc chạy.' },
        { txt: 'Chỉ ghi nhật ký khi chạy từ Xcode, bản cho khách thì không.', yes: false, why: 'Dùng «#if DEBUG». Trong bản phát hành, những dòng đó không hề tồn tại.' },
        { txt: 'Dùng UIKit trong một tệp mà app Mac cũng dùng.', yes: false, why: 'Bản cho Mac không có UIKit để mà biên dịch, nên phải bỏ hẳn phần đó bằng «#if canImport(UIKit)».' },
        { txt: 'Máy giả lập không có camera, nên bạn muốn dùng ảnh mẫu.', yes: false, why: 'Bản cho máy giả lập được biên dịch riêng, nên dùng «#if targetEnvironment(simulator)».' },
        { txt: 'Khách lên iOS mới thì được dùng thêm biểu đồ kiểu mới.', yes: true, why: 'Khách nâng cấp máy mà không cần tải lại app, nên câu hỏi phải được trả lời lúc chạy.' }] }] }],
  quiz: [
    { q: 'App hỗ trợ từ iOS 18, và bạn gọi thẳng một hàm chỉ có từ iOS 26. Chuyện gì xảy ra?', a: ['Swift báo lỗi lúc biên dịch', 'Trên máy cũ, lời gọi bị bỏ qua', 'App chỉ cài được lên iOS 26'], c: 0, w: 'Swift biết phiên bản thấp nhất mà app hỗ trợ, nên đòi bạn hỏi bằng «#available» trước khi gọi.' },
    { q: 'Bạn muốn in nhật ký khi chạy thử, còn bản đưa lên App Store thì không. Dùng gì?', a: ['«if #available»', '«#if DEBUG»', '«@available(*, deprecated)»'], c: 1, w: 'Những dòng nằm trong «#if DEBUG» không hề có trong bản phát hành, nên cũng không ai mở app ra đọc được chúng.' },
    { q: 'Đổi «default» thành «@unknown default» thì bạn được thêm gì?', a: ['Chương trình chạy nhanh hơn', 'Lời nhắc khi thư viện có case bạn chưa xử lý', 'Không cần viết các case khác nữa'], c: 1, w: 'Lúc chạy thì hai cách giống hệt nhau. Lợi ích nằm ở lần biên dịch với bộ Xcode mới, khi Swift chỉ ra case còn thiếu.' },
    { q: 'Đồng đội xoá hàm «calc()» và viết «total()» thay thế. Ba app dùng chung thư viện lập tức không biên dịch được. Lẽ ra nên làm thế nào?', a: ['Giữ «calc()» lại và đánh dấu «deprecated»', 'Bọc «calc()» trong «#if os(iOS)» rồi mới xoá', 'Ghi «@available» lên «total()» cho các app cũ'], c: 0, w: 'Bạn cho «calc()» gọi sang «total()», nên ba app kia vẫn chạy, thấy cảnh báo kèm tên mới và đổi dần được. Khi không còn ai gọi nữa thì xoá hẳn.' },
    { q: 'Trong nhánh «#if os(iOS)», bạn gọi nhầm tên một hàm. Lúc này bạn đang biên dịch cho Mac. Swift có báo lỗi không?', a: ['Không, vì nhánh đó bị bỏ qua', 'Có, vì Swift đọc và kiểm tra cả tệp', 'Có, nhưng chỉ là cảnh báo chứ không phải lỗi'], c: 0, w: 'Phải tới khi biên dịch cho iPhone bạn mới thấy lỗi. Vì vậy dự án chạy trên nhiều nền tảng thường có một máy chủ tự biên dịch đủ mọi bản sau mỗi lần sửa.' }]
},
{
  id: 'khong-sao-chep', name: 'Kiểu không sao chép được', sum: 'Chặn một giá trị bị dùng hai lần, tự dọn dẹp khi dùng xong, và đọc dữ liệu mà không phải chép nó ra.',
  steps: [
    { t: 'Chặn một phiếu bị dùng hai lần', s: '~Copyable', g: 'k', d: [`
Struct nào cũng sao chép được, và gần như lúc nào bạn cũng muốn như vậy. Nhưng một phiếu giảm giá dùng một lần thì khác. Chỉ cần ai đó viết «let copy = ticket» là có ngay hai phiếu cùng số, và cả hai đều dùng được.

Mọi kiểu đều ngầm được coi là «Copyable», tức là sao chép được. Ghi «: ~Copyable» thì Swift bỏ khả năng đó đi, nên mỗi giá trị chỉ có **một chủ**. Method ghi «consuming» lấy luôn giá trị khỏi tay người gọi, gọi xong là không còn để dùng lại:`, swift({ title: 'Dùng phiếu lần thứ hai', bad: "'ticket' consumed more than once" })`
struct Ticket: ~Copyable {
    let number: Int
    consuming func use() { print("Dùng phiếu", number) }
}
func pay() {
    let ticket = Ticket(number: 7)
    ticket.use()
    ticket.use()
}
pay()`, `
Phép gán cũng đưa hẳn giá trị đi. Sau dòng «let other = ticket», phiếu đã thuộc về «other». Nếu bạn còn đụng tới «ticket» thì Swift báo “'ticket' used after consume”.

~ Phiếu giấy đưa cho thu ngân rồi thì thu ngân giữ luôn. Bạn không thể đưa chính tờ phiếu đó cho người thứ hai.

Viết app hằng ngày, bạn ít khi phải tự tạo kiểu như vậy. Nhưng trong thư viện chuẩn có những kiểu không sao chép được, như «Mutex» và «Atomic», nên hiểu chương này thì bạn đọc được tài liệu và thông báo lỗi của chúng.`],
      v: ['tabs', { title: 'Sau dòng let other = ticket', tabs: [
        { name: 'struct thường', s: { a: 'phiếu 7', b: 'phiếu 7', r: 'dùng được 2 lần', bad: 1 }, n: 'Phép gán tạo ra bản sao, nên bây giờ có hai phiếu cùng số.' },
        { name: '~Copyable', s: { a: '', b: 'phiếu 7', r: 'dùng được 1 lần' }, n: 'Phiếu chuyển hẳn sang «other». Swift theo dõi việc này lúc biên dịch, nên chương trình chạy không tốn thêm gì.' },
        { name: 'other.use()', s: { a: '', b: '', r: 'đã dùng' }, n: 'Phiếu bị lấy đi nốt. Từ đây không còn biến nào giữ nó nữa.' }] }] },
    { t: 'Cho xem, cho sửa hay đưa hẳn cho hàm', s: 'borrowing, consuming', g: 'm', d: [`
Với struct thường, hàm nhận vào một bản sao nên bạn không phải nghĩ xem gọi xong mình còn giữ giá trị không. Với kiểu không sao chép được thì phải nói rõ. Khi viết tham số, bạn chọn một trong ba:

- «borrowing» là cho mượn để xem. Gọi xong, người gọi vẫn giữ giá trị.
- «inout» là cho mượn để sửa rồi trả lại.
- «consuming» là đưa hẳn. Gọi xong, người gọi không còn giá trị đó nữa.

Quên ghi thì Swift báo “parameter of noncopyable type 'Card' must specify ownership”.

~ Bạn chìa thẻ tích điểm cho nhân viên xem, đưa thẻ để họ đóng dấu rồi lấy lại, hoặc nộp hẳn thẻ để đổi lấy một ly tặng.

! Vì không sao chép được nên những giá trị này không đặt vào «Array» được. Swift 6.4 có thêm «UniqueArray» cho việc đó, nhưng máy phải chạy iOS 27 hoặc macOS 27 trở lên.`],
      v: ['trace', { title: 'Một tấm thẻ qua tay ba hàm', at: 1, code: swift({ run: 'Có 10 dấu\nĐổi lấy ly tặng' })`
struct Card: ~Copyable { var stamps = 0 }

func show(_ card: borrowing Card) {
    print("Có", card.stamps, "dấu")
}
func stamp(_ card: inout Card) { card.stamps += 1 }
func redeem(_ card: consuming Card) {
    print("Đổi lấy ly tặng")
}
func visit() {
    var card = Card(stamps: 9)
    stamp(&card)
    show(card)
    redeem(card)
}
visit()`, frames: [
        { l: [11], s: { me: '9 dấu' }, n: 'Khách giữ tấm thẻ.' },
        { l: [12, 6], s: { me: '10 dấu', f: 'stamp', how: 'mượn để sửa' }, n: '«inout» sửa ngay trên tấm thẻ của khách, xong thì trả lại.' },
        { l: [13, 4], s: { me: '10 dấu', f: 'show', how: 'mượn để xem' }, o: 'Có 10 dấu', n: '«borrowing» chỉ được đọc. Khách vẫn giữ thẻ.' },
        { l: [14, 8], s: { me: '', f: 'redeem', how: 'lấy hẳn' }, o: 'Đổi lấy ly tặng', n: '«consuming» lấy luôn tấm thẻ. Viết thêm «show(card)» ở dưới dòng này là lỗi biên dịch.' }] }] },
    { t: 'Tự dọn dẹp khi dùng xong', s: 'deinit của struct', g: 'm', d: [`
Mở một tệp thì phải đóng, giữ một khoá thì phải nhả. Chỉ cần một đường «return» sớm quên làm việc đó là hỏng chuyện. Ở chương 19, class đã làm được việc này bằng «deinit», nhưng một object có thể bị nhiều nơi cùng giữ, nên nhìn code bạn khó biết lúc nào nó mới bị huỷ.

Struct «~Copyable» cũng viết được «deinit», và vì chỉ có một chủ nên thời điểm rất rõ ràng. Nếu giá trị không được đưa cho ai khác, nó bị huỷ khi hàm kết thúc, dù kết thúc theo đường nào.

Có ba cách dọn dẹp, và chọn cách nào là tuỳ phạm vi. Chỉ dọn trong đúng một hàm thì «defer» là đủ. Muốn mọi nơi dùng tới đều được dọn mà không ai phải nhớ thì viết struct «~Copyable». Còn khi nhiều nơi cần giữ chung một object thì mới dùng tới class.`],
      v: ['trace', { title: 'Tệp nào cũng được đóng', code: swift({ run: 'Mở don.txt\nGhi Olong 35\nĐóng don.txt\nMở don.txt\nĐóng don.txt' })`
struct File: ~Copyable {
    let name: String
    init(_ name: String) {
        self.name = name
        print("Mở", name)
    }
    func write(_ text: String) { print("Ghi", text) }
    deinit { print("Đóng", name) }
}
func save(_ order: String) {
    let file = File("don.txt")
    if order.isEmpty { return }
    file.write(order)
}
save("Olong 35")
save("")`, frames: [
        { l: [15, 11, 5], s: { f: 'mở', at: 'save("Olong 35")' }, o: 'Mở don.txt', n: 'Tạo «File» là mở tệp.' },
        { l: [13, 7], s: { f: 'mở', at: 'save("Olong 35")', t: 'Olong 35' }, o: 'Ghi Olong 35', n: 'Ghi đơn vào tệp.' },
        { l: [14, 8], s: { f: 'đóng', at: 'hết hàm' }, o: 'Đóng don.txt', n: 'Hàm kết thúc, «file» không còn chủ nên «deinit» chạy.' },
        { l: [16, 11, 5], s: { f: 'mở', at: 'save("")' }, o: 'Mở don.txt', n: 'Lần này đơn trống.' },
        { l: [12, 8], s: { f: 'đóng', at: 'return sớm' }, o: 'Đóng don.txt', n: 'Hàm thoát ra giữa chừng mà tệp vẫn được đóng. Bạn không phải viết «close()» ở từng đường ra.' }] }] },
    { t: 'Mảng có số phần tử cố định', s: 'InlineArray', g: 'm', d: [`
Doanh thu của một tuần luôn có đúng bảy con số. Nếu dùng «Array», bảy số đó nằm ở một vùng nhớ riêng trên heap, còn biến của bạn chỉ giữ địa chỉ. Mỗi mảng mới là một lần phải xin vùng nhớ. Làm vài lần thì không đáng kể, nhưng game hay phần xử lý âm thanh có khi làm việc đó hàng triệu lần mỗi giây.

«InlineArray» đặt các phần tử nằm ngay trong biến, và số phần tử là một phần của kiểu. Cách viết gọn «[7 of Int]» đọc là bảy số «Int»:`, swift({ run: '7 300\n56\n8' })`
var week: [7 of Int] = .init(repeating: 0)
week[0] = 120
week[6] = 300
print(week.count, week[6])

// 7 số, mỗi số 8 byte
print(MemoryLayout.size(ofValue: week))
// biến kiểu [Int] thì chỉ giữ một địa chỉ
print(MemoryLayout<[Int]>.size)`, `
Vì số phần tử nằm trong kiểu nên viết thiếu là Swift biết ngay. Dòng «let days: [3 of Int] = [1, 2]» gặp lỗi “expected '3' elements in inline array literal, but got '2'”.

! «InlineArray» không có «append», và gán nó sang biến khác là chép hết mọi phần tử. Danh sách dài, hoặc có lúc thêm lúc bớt, thì «Array» vẫn là lựa chọn đúng. Kiểu này cũng cần máy chạy iOS 26 hoặc macOS 26 trở lên.`],
      v: ['tabs', { title: 'Ba con số nằm ở đâu?', tabs: [
        { name: 'Array', s: { v: ['→'], h: ['120', '90', '300'] }, n: 'Biến chỉ giữ địa chỉ. Muốn đọc một số thì phải đi theo địa chỉ đó tới heap.' },
        { name: 'InlineArray', s: { v: ['120', '90', '300'], h: [] }, n: 'Các số nằm ngay trong biến, không phải xin thêm vùng nhớ nào.' }] }] },
    { t: 'Đọc một dãy số mà không chép ra', s: 'Span', g: 'm', d: [`
Bạn viết hàm tính tổng nhận một «[Int]», rồi lại cần tính cho «InlineArray» và cho một đoạn cắt ra từ mảng khác. Viết ba hàm thì trùng lặp, mà đổi hết sang «Array» trước khi gọi thì phải chép dữ liệu chỉ để đọc.

«Span» là một ô cửa nhìn vào dữ liệu đang nằm liền nhau trong bộ nhớ. Nó không chứa dữ liệu, chỉ biết bắt đầu từ đâu và dài bao nhiêu, nên đưa vào hàm thì không phải chép gì cả:`, swift({ run: '120\n510\n85' })`
func sum(_ numbers: Span<Int>) -> Int {
    var total = 0
    for i in numbers.indices { total += numbers[i] }
    return total
}
func report() {
    let prices = [35, 40, 45]
    let week: [3 of Int] = [120, 90, 300]
    let cold = prices[1...]
    print(sum(prices.span))
    print(sum(week.span))
    print(sum(cold.span))
}
report()`, `
Trước đây, muốn làm vậy phải dùng con trỏ «UnsafeBufferPointer», tính sai một ly là đọc nhầm sang vùng nhớ khác. Với «Span», đọc quá phạm vi thì chương trình dừng ngay, và trình biên dịch không cho ô cửa sống lâu hơn dữ liệu phía sau nó.

! Vì chỉ là ô cửa nên bạn không cất «Span» vào property hay trả nó ra khỏi hàm như một giá trị bình thường được. Muốn giữ dữ liệu lại thì bạn giữ chính mảng gốc.

Chỉ nên dùng «Span» khi tốc độ thật sự quan trọng. Nếu chỉ cần một hàm nhận được nhiều loại danh sách thì «some Sequence<Int>» ở chương 24 là đủ, mà nơi gọi cũng gọn hơn.`],
      v: ['tabs', { title: 'Hàm sum nhìn thấy gì?', tabs: [
        { name: 'prices.span', s: { m: ['35', '40', '45'], c: [1, 1, 1], r: 120 }, n: 'Ô cửa mở hết cả mảng.' },
        { name: 'cold.span', s: { m: ['35', '40', '45'], c: [0, 1, 1], r: 85 }, n: 'Ô cửa chỉ mở từ số thứ hai. Dữ liệu vẫn là mảng cũ, không có bản sao nào được tạo ra.' },
        { name: 'week.span', s: { m: ['120', '90', '300'], c: [1, 1, 1], r: 510 }, n: 'Dữ liệu nằm trong «InlineArray», nhưng hàm «sum» không cần biết điều đó.' }] }] }],
  quiz: [
    { q: 'Kiểu «Ticket» có ghi «: ~Copyable». Dòng «let other = ticket» làm gì?', a: ['Chuyển hẳn phiếu từ «ticket» sang «other»', 'Tạo thêm cho «other» một phiếu giống hệt', 'Báo lỗi, vì kiểu này không cho phép gán'], c: 0, w: 'Dòng này hoàn toàn hợp lệ. Swift chỉ báo lỗi khi sau đó bạn còn đụng tới «ticket», vì phiếu không còn ở đó nữa.' },
    { q: 'Hàm chỉ cần đọc số phiếu để in ra, và người gọi còn dùng phiếu tiếp. Tham số nên ghi gì?', a: ['consuming', 'borrowing', 'inout'], c: 1, w: 'Ghi «consuming» thì người gọi mất phiếu, còn ghi «inout» thì hàm sửa được phiếu, tức là rộng quyền hơn mức cần thiết.' },
    { q: 'Hàm mở tệp, rồi ném lỗi ở giữa. «File» là struct «~Copyable» có «deinit» đóng tệp. Tệp có được đóng không?', a: ['Có, ra khỏi hàm cách nào «deinit» cũng chạy', 'Không, vì lỗi bỏ qua phần còn lại của hàm', 'Chỉ khi nơi gọi có «catch» để bắt lỗi đó'], c: 0, w: 'Đây là lý do nên đặt việc dọn dẹp trong «deinit» thay vì tự gọi «close()» trước mỗi đường ra.' },
    { q: 'Đơn hàng có số món thay đổi liên tục. Nên dùng gì để giữ danh sách món?', a: ['«Array»', '«InlineArray»', '«Span»'], c: 0, w: 'Số phần tử của «InlineArray» nằm trong kiểu nên không đổi được lúc chạy, còn «Span» chỉ nhìn vào dữ liệu của người khác chứ không giữ gì.' },
    { q: 'Vì sao không cất được một «Span» vào property của struct bình thường?', a: ['Vì dữ liệu phía sau có thể mất trước nó', 'Vì nó chép cả dãy nên chiếm quá nhiều bộ nhớ', 'Vì nó chỉ nhìn được vào dãy số kiểu «Int»'], c: 0, w: 'Nếu cất được, struct có thể sống lâu hơn mảng gốc, và ô cửa sẽ nhìn vào vùng nhớ đã trả lại. Swift chặn hẳn khả năng đó lúc biên dịch.' }]
},
{
  id: 'package', name: 'Chia code thành package và viết test', sum: 'Tách phần tính tiền ra dùng chung cho nhiều app, lấy thư viện của người khác về dùng, và viết test để sửa code mà không lo làm hỏng.',
  steps: [
    { t: 'Tách code ra một package riêng', s: 'Tạo package', g: 'm', d: [`
Phần tính tiền của tiệm đang nằm trong app iPhone, và giờ bạn muốn dùng lại nó cho chương trình ở máy thu ngân. Chép các tệp sang cũng chạy, nhưng từ đó có hai bản, sửa lỗi bản này lại quên bản kia.

**Swift package** là một thư mục code đóng gói lại để nơi khác dùng chung. Bạn mở Terminal rồi gõ lần lượt hai lệnh dưới đây, hoặc trong Xcode chọn **File → New → Package**:

- «mkdir TraSua && cd TraSua»
- «swift package init --type library --name TraSua»`, swift({ title: 'Thư mục vừa tạo', log: 1 })`
TraSua/
  Package.swift              mô tả package
  Sources/TraSua/            code để dùng lại
    TraSua.swift
  Tests/TraSuaTests/         code kiểm tra
    TraSuaTests.swift`, `
Tệp «Package.swift» cũng là code Swift, và nó cho biết package gồm những gì:`, swift({ title: 'Package.swift', skip: 'Chỉ chạy qua lệnh swift package' })`
// swift-tools-version: 6.2
import PackageDescription

let package = Package(
    name: "TraSua",
    products: [
        .library(name: "TraSua", targets: ["TraSua"]),
    ],
    targets: [
        .target(name: "TraSua"),
        .testTarget(name: "TraSuaTests", dependencies: ["TraSua"]),
    ]
)`, `
Mỗi **target** là một module, và tên của nó là tên bạn viết sau chữ «import». **Product** là phần mà package cho người ngoài dùng. Dòng đầu tiên trông như chú thích nhưng không được xoá, vì nó cho biết tệp này viết theo bản Swift nào.

~ Quầy nào cũng cần trân châu. Thay vì mỗi quầy tự nấu một nồi, tiệm có một bếp chung nấu rồi giao đi các quầy. Muốn đổi công thức thì chỉ đổi ở bếp.`] },
    { t: 'Cho nơi khác dùng code bằng public', s: 'public init', g: 'v', d: [`
Bạn chuyển struct «Drink» vào package, sang app viết «import TraSua», và Swift báo không tìm thấy «Drink». Nguyên nhân nằm ở mức truy cập. Không ghi gì thì khai báo ở mức «internal», nghĩa là chỉ dùng được trong cùng module, mà bây giờ app đã là một module khác.

Thêm «public» cho struct và các property rồi, bạn lại gặp lỗi thứ hai: “'Drink' initializer is inaccessible due to 'internal' protection level”. Memberwise initializer mà Swift viết giúp cũng chỉ dùng được trong nội bộ module, nên bạn phải tự viết một «init» công khai:`, swift({ go: 'print(Drink(name: "Olong", price: 35).price)', run: '35' })`
public struct Drink {
    public let name: String
    public let price: Int

    public init(name: String, price: Int) {
        self.name = name
        self.price = price
    }

    func label() -> String { "\(name) \(price)" }  // chỉ trong module
}`, `
Viết dài hơn một chút, nhưng đổi lại bạn quyết định được người ngoài thấy gì. Sau này thêm property «cost» có giá trị mặc định, «init» công khai vẫn như cũ nên không app nào bị hỏng.

! Đừng ghi «public» cho mọi khai báo chỉ để khỏi gặp lỗi. Phần nào đã công khai thì đổi tên hay bỏ đi đều làm hỏng code của người đang dùng.`],
      v: ['tabs', { title: 'App nhìn thấy gì trong module TraSua?', tabs: [
        { name: 'struct Drink', s: { l: ['?'], r: 'không thấy Drink', bad: 1 }, n: 'Mức «internal» chỉ có hiệu lực bên trong package. Với app, kiểu này coi như không tồn tại.' },
        { name: 'public struct', s: { l: ['name', 'price'], r: 'không tạo được', bad: 1 }, n: 'App đọc được «name» và «price», nhưng chưa có «init» nào mở ra để tạo một ly mới.' },
        { name: 'public init', s: { l: ['name', 'price', 'init'], r: 'dùng được' }, n: 'Bây giờ app viết được «Drink(name: "Olong", price: 35)». Method «label()» thì vẫn được giấu.' }] }] },
    { t: 'Dùng package của người khác', s: 'Thêm thư viện', g: 'm', d: [`
Hàng khách chờ thì lúc nào cũng lấy người đầu hàng ra trước. «Array» làm được, nhưng mỗi lần bỏ phần tử đầu là mọi phần tử phía sau phải dồn lên một ô, hàng càng dài càng chậm. Apple có viết sẵn kiểu «Deque» lấy ra ở đầu nào cũng nhanh, nằm trong package swift-collections. Bạn khai báo package đó ở hai nơi trong «Package.swift»:`, swift({ title: 'Package.swift', skip: 'Chỉ chạy qua lệnh swift package' })`
// swift-tools-version: 6.2
import PackageDescription

let package = Package(
    name: "Quay",
    dependencies: [
        .package(
            url: "https://github.com/apple/swift-collections",
            from: "1.1.0"
        ),
    ],
    targets: [
        .executableTarget(name: "Quay", dependencies: [
            .product(name: "Collections", package: "swift-collections"),
        ]),
    ]
)`, swift({ title: 'Rồi dùng trong code', skip: 'Cần tải package swift-collections' })`
import Collections

var line: Deque = ["An", "Bình"]
line.append("Chi")
print(line.popFirst() ?? "-", line.count)   // An 2`, `
Với dự án app thì không cần sửa tệp nào. Bạn chọn **File → Add Package Dependencies** rồi dán địa chỉ của package vào.

«from: "1.1.0"» nghĩa là nhận từ bản 1.1.0 tới trước bản 2.0.0. Theo quy ước, số đầu tiên chỉ tăng khi có thay đổi làm hỏng code cũ, nên trong khoảng đó bạn cập nhật được mà không phải sửa code. Bản đang thực sự được dùng thì ghi trong tệp «Package.resolved». Bạn nên lưu tệp này cùng dự án, để máy nào cũng dùng đúng một bản.

! Mỗi thư viện thêm vào là một phần code bạn không tự quyết định được. Trước khi thêm, hãy xem nó có còn được cập nhật không, giấy phép có cho dùng không, và liệu vài chục dòng tự viết đã đủ chưa.`],
      v: ['sorter', { title: 'from: "1.1.0" nhận bản nào?', ask: 'Package này có được dùng bản dưới đây không?', yes: 'Được', no: 'Không', items: [
        { txt: 'Bản 1.1.4', yes: true, why: 'Số cuối tăng thường là sửa lỗi. Bạn luôn muốn nhận những bản như vậy.' },
        { txt: 'Bản 1.0.9', yes: false, why: 'Cũ hơn mức thấp nhất bạn yêu cầu.' },
        { txt: 'Bản 1.8.0', yes: true, why: 'Số giữa tăng là có thêm tính năng, còn code cũ vẫn chạy.' },
        { txt: 'Bản 2.0.0', yes: false, why: 'Số đầu tăng là có thay đổi có thể làm hỏng code của bạn. Muốn dùng thì bạn phải tự sửa thành «from: "2.0.0"».' }] }] },
    { t: 'Viết test đầu tiên', s: '@Test, #expect', g: 'm', d: [`
Bạn vừa sửa hàm tính giảm giá. Làm sao biết những trường hợp cũ vẫn đúng? Mở app bấm thử từng trường hợp thì lâu, mà lần sau sửa tiếp lại phải bấm lại từ đầu.

**Test** là một hàm gọi code của bạn rồi so kết quả với điều bạn mong đợi, và máy chạy lại cả trăm hàm như vậy trong một giây. Bạn đánh dấu hàm đó bằng «@Test» và so sánh bằng «#expect»:`, swift({ run: '✔ Test smallOrder() passed.\n✘ Test "Đơn đúng 100 được bớt 15" recorded an issue: Expectation failed: discount(for: 100) == 15\n↳ discount(for: 100) == 15 → false\n↳   discount(for: 100) → 0\n✘ Test "Đơn đúng 100 được bớt 15" failed with 1 issue.\n✘ Test run with 2 tests in 0 suites failed with 1 issue.' })`
import Testing

func discount(for total: Int) -> Int {
    total > 100 ? 15 : 0
}

@Test func smallOrder() {
    #expect(discount(for: 90) == 0)
}
@Test("Đơn đúng 100 được bớt 15") func exactly100() {
    #expect(discount(for: 100) == 15)
}`, `
Để chạy, bạn dán đoạn này vào một tệp trong thư mục «Tests» của package ở bước 1, rồi gõ «swift test». Trong Xcode thì bấm ⌘U. Kết quả in ở trên đã lược bớt thời gian và số dòng cho dễ đọc.

Test thứ hai hỏng, và «#expect» cho thấy luôn hàm trả về 0 thay vì 15. Vậy là bạn biết phải đổi dấu «>» thành «>=».

Trong package thật, hàm «discount» nằm ở thư mục «Sources», còn tệp test viết thêm «@testable import TraSua» ở đầu. Chữ «@testable» cho test thấy cả những phần «internal», nên bạn không phải ghi «public» chỉ để kiểm tra.

Dự án lâu năm có thể dùng bộ cũ hơn là XCTest, với class kế thừa «XCTestCase» và hàm «XCTAssertEqual». Hai bộ chạy chung được trong một dự án.`],
      v: ['tabs', { title: 'Sửa code với test canh chừng', tabs: [
        { name: '1. Có lỗi', s: { c: 'total > 100', t: ['90 ✓', '100 ✗'], r: 'hỏng', bad: 1 }, n: 'Test chỉ đúng trường hợp nào sai, kèm giá trị thật mà hàm trả về.' },
        { name: '2. Sửa', s: { c: 'total >= 100', t: ['90 ✓', '100 ✓'], r: 'đạt' }, n: 'Đổi một dấu rồi chạy lại. Cả hai test đều đạt.' },
        { name: '3. Tháng sau', s: { c: 'total >= 80', t: ['90 ✗', '100 ✓'], r: 'hỏng', bad: 1 }, n: 'Có người đổi mức xuống 80. Test cũ báo ngay rằng đơn 90 giờ cũng được giảm, để cả nhóm biết mà quyết định có đúng ý không.' }] }] },
    { t: 'Thử nhiều bộ số trong một test', s: 'Test nhiều bộ số', g: 'm', d: [`
Lỗi hay nằm ở **ranh giới**, ở đây là đơn 99, 100 và 101. Chép một hàm test thành ba bản thì dài dòng, còn dồn cả ba số vào một vòng «for» thì lúc hỏng khó biết số nào gây ra.

Bạn đưa danh sách vào «arguments», và Swift chạy hàm test một lần cho mỗi phần tử:`, swift({ run: '✔ Test voucher(total:want:) with 3 test cases passed.\n✔ Test run with 1 test in 0 suites passed.' })`
import Testing

func discount(for total: Int) -> Int {
    total >= 100 ? 15 : 0
}

@Test(arguments: [(99, 0), (100, 15), (101, 15)])
func voucher(total: Int, want: Int) {
    #expect(discount(for: total) == want)
}`, `
Khi có một bộ số sai, kết quả ghi rõ đó là bộ nào, ví dụ “with 2 arguments total → 100, want → 15”, còn những bộ khác vẫn được chạy hết.

Khi chọn số để thử, bạn lấy đúng ngay mốc, rồi số sát trên và sát dưới. Sau đó thêm những trường hợp lạ mà ngoài đời vẫn gặp, như số 0, danh sách trống hay chuỗi rỗng.

~ Kiểm tra cân ở quầy cũng vậy. Người ta không đặt thử vật nặng bất kỳ, mà đặt đúng quả cân mẫu rồi xem kim có lệch chút nào không.`],
      v: ['tabs', { title: 'Hàm viết nhầm thành total > 100', tabs: [
        { name: 'chỉ thử 50 và 200', s: { n: ['50', '200'], ok: [1, 1], r: 'đạt hết' }, n: 'Hai số này cách mốc quá xa nên test vẫn đạt, dù hàm đang sai.' },
        { name: 'thử 99, 100, 101', s: { n: ['99', '100', '101'], ok: [1, 0, 1], r: 'hỏng ở 100', bad: 1 }, n: 'Chỉ số nằm đúng mốc mới làm lộ ra lỗi viết nhầm dấu.' }] }] },
    { t: 'Kiểm tra trường hợp phải báo lỗi', s: 'Test lỗi, #require', g: 'm', d: [`
Có những lúc kết quả đúng lại là **báo lỗi**, như khi khách gọi một món không có trong thực đơn. «#expect(throws:)» chỉ đạt khi đoạn code bên trong ném đúng lỗi đó. Không ném gì, hoặc ném lỗi khác, thì test hỏng.

Còn «#require» giống «#expect», nhưng nếu sai thì dừng luôn test đó, và nó mở optional giúp bạn. Bạn dùng nó cho những điều kiện mà thiếu thì phần sau không còn ý nghĩa gì:`, swift({ run: '✔ Test unknownDrink() passed.\n✔ Test cheapest() passed.\n✔ Test run with 2 tests in 0 suites passed.' })`
import Testing

enum ShopError: Error { case notOnMenu }

func price(of name: String, in menu: [String: Int]) throws -> Int {
    guard let price = menu[name] else { throw ShopError.notOnMenu }
    return price
}
@Test func unknownDrink() {
    #expect(throws: ShopError.notOnMenu) {
        try price(of: "Xoài", in: ["Olong": 35])
    }
}
@Test func cheapest() throws {
    let menu = ["Olong": 35, "Đào": 40]
    let low = try #require(menu.values.min())
    #expect(low == 35)
}`, `
Khi chạy, Swift gọi các test song song và không theo thứ tự nào cả.

! Vì vậy đừng để test này dựa vào kết quả của test kia. Mỗi test tự tạo dữ liệu của mình, và không phụ thuộc vào giờ trong máy, mạng hay số ngẫu nhiên. Test lúc đạt lúc hỏng thì chẳng bao lâu nữa không ai còn tin nó.`],
      v: ['sorter', { title: 'Test này có đáng tin không?', ask: 'Chạy lần nào cũng ra cùng một kết quả?', yes: 'Đáng tin', no: 'Không', items: [
        { txt: 'Tạo một giỏ hàng mới, thêm hai món rồi so tổng tiền.', yes: true, why: 'Mọi dữ liệu đều do test tự tạo ra, nên chạy ở đâu cũng vậy.' },
        { txt: 'Gọi máy chủ thật để lấy thực đơn rồi đếm số món.', yes: false, why: 'Mất mạng là hỏng dù code đúng. Bạn nên cho hàm nhận dữ liệu từ ngoài vào, rồi đưa cho nó một thực đơn mẫu.' },
        { txt: 'Kiểm tra hàm «isGoldenHour()» dựa vào giờ hiện tại của máy.', yes: false, why: 'Sáng đạt, chiều hỏng. Hãy cho hàm nhận giờ làm tham số, như trong bài tập của chương này.' },
        { txt: 'Thêm một dòng có số lượng 0 và chờ lỗi «badCount».', yes: true, why: 'Trường hợp phải từ chối cũng đáng được kiểm tra như trường hợp thành công.' },
        { txt: 'Test B đếm số món trong cái giỏ mà test A vừa thêm vào.', yes: false, why: 'Test B có thể chạy trước test A, và khi đó giỏ còn trống.' }] }] }],
  quiz: [
    { q: 'App báo “\'Drink\' initializer is inaccessible due to \'internal\' protection level”. Phải sửa gì trong package?', a: ['Viết một «public init» cho «Drink»', 'Đổi «Drink» thành class', 'Thêm «@testable» trước «import» trong app'], c: 0, w: 'Ghi «public» cho struct và property vẫn chưa đủ, vì «init» Swift viết sẵn luôn ở mức «internal». Còn «@testable» chỉ dành cho test.' },
    { q: '«from: "2.3.0"» có nhận bản 3.0.0 không?', a: ['Không, chỉ nhận tới trước bản 3.0.0', 'Có, vì bản 3.0.0 mới hơn bản 2.3.0', 'Có, nếu dự án chưa có «Package.resolved»'], c: 0, w: 'Số đầu tăng nghĩa là tác giả báo trước có thể hỏng code cũ. Bạn đọc ghi chú thay đổi rồi tự nâng khi đã sẵn sàng.' },
    { q: 'Máy bạn dùng thư viện bản 1.4, máy đồng đội lại tải về bản 1.5, dù cùng một dự án. Thiếu gì?', a: ['Chưa lưu «Package.resolved» cùng dự án', 'Thư viện chưa ghi «public» cho bản 1.5', 'Hai máy đang cài hai bản macOS khác nhau'], c: 0, w: 'Tệp này ghi đúng bản đang dùng. Có nó thì mọi máy, kể cả máy chủ biên dịch, đều lấy cùng một bản.' },
    { q: 'Sửa xong hàm giảm giá, bạn chạy test thì một test cũ hỏng. Nên làm gì trước?', a: ['Đọc xem test đó canh trường hợp nào', 'Sửa con số trong test cho khớp kết quả mới', 'Chạy lại vài lần xem có lúc nào đạt không'], c: 0, w: 'Có hai khả năng. Hoặc bạn vừa làm hỏng một trường hợp cũ, hoặc yêu cầu đã đổi và test cần viết lại theo yêu cầu mới. Đọc xong bạn mới biết nên sửa code hay sửa test.' },
    { q: 'Trong một test có ba dòng, dòng đầu sai. Dòng đầu dùng «#expect» hay «#require» thì hai dòng sau vẫn được chạy?', a: ['«#expect»', '«#require»', 'Cả hai'], c: 0, w: '«#expect» ghi lại lỗi rồi đi tiếp, nên một lần chạy cho bạn thấy nhiều lỗi. «#require» ném lỗi và dừng test ngay tại đó.' }]
},
{
  id: 'du-an', name: 'Làm chương trình tính tiền', sum: 'Dùng enum, struct, protocol, closure và lỗi để làm một chương trình tính tiền cho tiệm, rồi viết test để sửa tiếp mà không sợ hỏng.',
  steps: [
    { t: 'Chọn kiểu cho từng loại dữ liệu', s: 'Dữ liệu', g: 'm', d: [`
Tiệm cần một chương trình tính tiền. Mỗi đơn có nhiều món, mỗi món có hai size, khách có thể đưa phiếu giảm giá, và cuối cùng máy in ra hoá đơn. Việc đầu tiên là chọn **kiểu** cho dữ liệu.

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
Mỗi loại phiếu có một cách tính riêng, và chắc chắn sau này sẽ có thêm loại mới. Phần tính tiền thì chỉ cần đưa vào tổng tiền và nhận về số tiền được giảm. Một yêu cầu chung cho nhiều kiểu như vậy chính là việc của **protocol**.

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

Dòng «init() {}» trông như thừa mà rất quan trọng. Không có nó thì Swift tạo sẵn một memberwise initializer nhận cả «lines», và ai cũng đưa thẳng được một dòng sai vào giỏ.

Khi mọi đường vào đều đã được kiểm tra, những hàm phía sau nhẹ việc hẳn. Hàm «pay» không cần hỏi có dòng nào mang số lượng âm không, vì dòng như vậy không thể lọt vào giỏ.`, swift({ title: 'Phần 3', go: 'var cart = Cart()\ntry cart.add(MenuItem(name: "Olong", price: 35), count: 2)\ntry print(cart.pay([PercentOff(percent: 10, limit: 20)]))', run: '63' })`
enum CartError: Error {
    case empty
    case badCount(Int)
}

struct Cart {
    private(set) var lines: [OrderLine] = []
    var subtotal: Int { lines.reduce(0) { $0 + $1.total } }

    init() {}   // giỏ mới lúc nào cũng trống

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

Từ đây bạn có thể tự làm thêm tuỳ thích, chẳng hạn đọc thực đơn từ tệp JSON, ghi lại lịch sử bán hàng, hoặc dựng giao diện bằng SwiftUI. Phần bài tập ở cuối chương cũng có bốn yêu cầu mới từ chủ tiệm.`],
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
        { l: [16, 17, 18], s: { n: ['90', '40'], t: 130, e: 1 }, o: 'Số lượng 0 không hợp lệ', n: '«add» ném lỗi, còn giỏ hàng vẫn nguyên vẹn.' }] }] },
    { t: 'Viết test cho giỏ hàng', s: 'Test giỏ hàng', g: 'm', d: [`
Chương trình đã chạy đúng với một đơn, nhưng sắp tới bạn còn sửa nó nhiều lần. Trước khi nhận thêm yêu cầu mới, hãy viết vài test để giữ lại những gì đang đúng. Mỗi test trả lời một câu mà chủ tiệm có thể hỏi, và tên test chính là câu trả lời.`, swift({ title: 'Tệp trong thư mục Tests', run: '✔ Test "Nhiều phiếu thì lấy phiếu lợi nhất" passed.\n✔ Test "Số lượng 0 bị từ chối, giỏ vẫn trống" passed.\n✔ Test "Giỏ trống thì không trả tiền được" passed.\n✔ Test run with 3 tests in 0 suites passed.' })`
import Testing

@Test("Nhiều phiếu thì lấy phiếu lợi nhất")
func bestVoucher() throws {
    var cart = Cart()
    try cart.add(MenuItem(name: "Olong", price: 60), count: 2)
    let total = try cart.pay([
        PercentOff(percent: 10, limit: 20),
        AmountOff(amount: 15, from: 100),
    ])
    #expect(total == 105)
}

@Test("Số lượng 0 bị từ chối, giỏ vẫn trống")
func badCount() {
    var cart = Cart()
    #expect(throws: CartError.self) {
        try cart.add(MenuItem(name: "Đào", price: 40), count: 0)
    }
    #expect(cart.lines.isEmpty)
}

@Test("Giỏ trống thì không trả tiền được")
func emptyCart() {
    #expect(throws: CartError.self) { try Cart().pay() }
}`, `
«CartError.self» nghĩa là lỗi nào thuộc kiểu «CartError» cũng được tính là đúng. Test nào cũng tự tạo giỏ riêng, vì các test chạy song song.

Bạn dán đoạn này vào thư mục «Tests» của một package rồi gõ «swift test». Nút Sao chép đã đưa kèm «Cart» và các kiểu liên quan nên chạy được ngay.

<p>Ôn lại: <a href="#package-4">chương 32</a>.</p>`],
      v: ['tabs', { title: 'Mỗi test canh một điều', tabs: [
        { name: 'phiếu lợi nhất', s: { w: 'đơn 120, hai phiếu', r: '105' }, n: 'Phiếu 10% giảm 12, phiếu kia giảm 15. Nếu sau này ai đó lỡ đổi «max» thành «min», test này hỏng ngay.' },
        { name: 'số lượng 0', s: { w: 'Đào × 0', r: 'badCount, giỏ trống' }, n: 'Kiểm tra cả hai điều: có báo lỗi, và giỏ không bị thêm dòng sai.' },
        { name: 'giỏ trống', s: { w: 'chưa có món', r: 'empty' }, n: 'Trường hợp dễ quên nhất, vì lúc bấm thử bằng tay ít ai trả tiền khi chưa chọn gì.' }] }] }],
  quiz: [
    { q: 'Thêm loại phiếu “cứ mỗi 50 nghìn được bớt 5” thì phải sửa «Cart» không?', a: ['Không, chỉ viết thêm một struct theo «Voucher»', 'Có, thêm một nhánh «if» vào hàm «discount»', 'Có, đổi «Cart» thành class để gắn phiếu mới'], c: 0, w: 'Phiếu này chỉ cần biết tổng tiền nên vừa với «Voucher». Còn phiếu phải xem từng dòng, như mua 2 tặng 1, thì protocol đó chưa đủ, và bạn sẽ xử lý nó ở bài tập “Yêu cầu 3”.' },
    { q: 'Vì sao «total» của dòng đơn không phải stored property?', a: ['Vì nó tính được từ giá và số lượng', 'Vì stored property làm struct tốn bộ nhớ', 'Vì struct không cho sửa stored property'], c: 0, w: 'Nếu lưu lại, sẽ có ngày ai đó sửa số lượng mà quên sửa tổng. Còn tính lại mỗi lần đọc thì khi «count» đổi, «total» đúng ngay.' },
    { q: '«add» ném lỗi giữa chừng thì giỏ hàng thế nào?', a: ['Mất hết', 'Giữ nguyên như trước', 'Có một dòng hỏng'], c: 1, w: '«guard» kiểm tra trước khi «lines» bị sửa, nên khi có lỗi thì chưa có gì thay đổi.' },
    { q: 'Muốn đổi luật thành “được dùng cộng dồn mọi phiếu”. Phải sửa ở đâu?', a: ['Chỉ hàm «discount» của «Cart»', 'Mọi struct phiếu', 'Mọi nơi gọi «pay»'], c: 0, w: 'Mỗi phiếu chỉ biết mình giảm được bao nhiêu. Gộp các phiếu thế nào là việc của giỏ hàng, và nó nằm gọn trong một hàm.' },
    { q: 'Xoá dòng «init() {}» trong «Cart» thì chuyện gì có thể xảy ra?', a: ['Nơi khác tạo được giỏ có sẵn một dòng sai', 'Không nơi nào tạo được giỏ mới bằng «Cart()» nữa', '«private(set)» không còn chặn được phép gán nào'], c: 0, w: 'Swift sẽ tạo sẵn «Cart(lines: …)», và đường này không đi qua phép kiểm tra trong «add». Còn gán lại «lines» từ bên ngoài thì vẫn bị chặn như trước.' }]
},
{
  id: 'tra-cuu', name: 'Tra cứu', sum: 'Thuật ngữ, lỗi hay gặp, ký hiệu lạ trong code, và chương nào ứng với trang nào trong sách của Apple.',
  steps: [
    { t: 'Bảng thuật ngữ', s: 'Thuật ngữ', g: 't', d: [`
Đọc tài liệu hay một đoạn code mà gặp từ chưa nhớ, bạn tra ở đây rồi bấm vào số chương để đọc lại.`, table('Thuật ngữ|Nghĩa ngắn gọn', [
      ['Type inference', 'Swift tự đoán kiểu từ giá trị', 1, 'hang-bien-2'],
      ['Tuple', 'Vài giá trị đi chung trong một cặp ngoặc tròn', 1, 'hang-bien-3'],
      ['Optional', 'Giá trị có thể không có, phải mở ra mới dùng', 4, 'optional-1'],
      ['Pattern', 'Khuôn để so và tách dữ liệu, dùng với «switch», «if case»', 7, 'switch-2'],
      ['Argument label', 'Tên tham số viết ở nơi gọi', 8, 'ham-1'],
      ['Closure', 'Đoạn code không tên, đưa đi được như một giá trị', 9, 'closure-1'],
      ['Capture', 'Closure giữ lại biến ở bên ngoài', 10, 'capture-1'],
      ['Escaping', 'Closure được cất lại, chạy sau khi hàm đã xong', 10, 'capture-4'],
      ['Associated value', 'Dữ liệu đi kèm một case của enum', 11, 'enum-2'],
      ['Raw value', 'Giá trị cố định gắn với mỗi case của enum', 11, 'enum-3'],
      ['Value type', 'Gán là sao chép, như struct và enum', 12, 'struct-class-2'],
      ['Reference type', 'Gán là dùng chung, như class, closure và actor', 12, 'struct-class-3'],
      ['Memberwise initializer', '«init» mà Swift viết sẵn cho struct', 12, 'struct-class-1'],
      ['Computed property', 'Tính lại mỗi lần đọc, không lưu', 13, 'property-2'],
      ['Property wrapper', 'Gói quy tắc đọc ghi để dùng lại bằng «@Tên»', 13, 'property-4'],
      ['Projected value', 'Phần lấy được khi thêm dấu «$» trước tên', 13, 'property-5'],
      ['Key path', 'Đường dẫn tới một property, viết «\\.price»', 13, 'property-6'],
      ['Optional chaining', 'Viết «?.» để đi tiếp, gặp «nil» thì cả dòng là «nil»', 17, 'chaining-1'],
      ['ARC', 'Đếm số nơi đang giữ object, về 0 thì huỷ', 19, 'arc-1'],
      ['Retain cycle', 'Hai object giữ nhau, không bao giờ được huỷ', 19, 'arc-2'],
      ['weak, unowned', 'Tham chiếu không làm số đếm tăng lên', 19, 'arc-3'],
      ['Extension', 'Phần viết thêm cho một kiểu đã có', 21, 'mo-rong-1'],
      ['Protocol', 'Danh sách những phần một kiểu phải có', 22, 'protocol-1'],
      ['Delegate', 'Object được nhờ xử lý giúp một số việc', 23, 'protocol-them-3'],
      ['Codable', 'Đổi được qua lại với JSON', 23, 'protocol-them-4'],
      ['Generics', 'Code dùng cho nhiều kiểu, kiểu thật điền sau', 24, 'generics-1'],
      ['Associated type', 'Ô trống trong protocol để mỗi kiểu tự điền', 24, 'generics-4'],
      ['Iterator', 'Đưa ra từng phần tử cho vòng «for»', 24, 'generics-5'],
      ['Opaque type', '«some P» là một kiểu cố định, không nói tên', 25, 'some-any-1'],
      ['Existential', '«any P» là chiếc hộp chứa kiểu nào cũng được', 25, 'some-any-2'],
      ['Module', 'Một app hoặc một thư viện, có tên viết sau «import»', 26, 'pham-vi-1'],
      ['Result builder', 'Gom từng dòng trong khối thành một kết quả', 27, 'toan-tu-4'],
      ['Macro', 'Code sinh ra code lúc biên dịch', 28, 'macro-1'],
      ['Data race', 'Hai việc chạy cùng lúc cùng sửa một biến', 29, 'dong-thoi-3'],
      ['Deployment target', 'Phiên bản hệ điều hành thấp nhất app chạy được', 30, 'phien-ban-1'],
      ['Deprecated', 'Còn dùng được nhưng đã có cách khác thay thế', 30, 'phien-ban-3'],
      ['Noncopyable', 'Không sao chép được, mỗi giá trị chỉ có một chủ', 31, 'khong-sao-chep-1'],
      ['Package', 'Thư mục code đóng gói để nơi khác dùng chung', 32, 'package-1']])] },
    { t: 'Lỗi hay gặp và cách sửa', s: 'Lỗi hay gặp', g: 't', d: [`
Khi gặp một lỗi lạ, bạn tìm trong hai bảng này trước. Dấu «…» là tên trong code của bạn, còn câu chữ có thể khác đôi chút giữa các phiên bản. Bảng đầu là những lỗi báo **lúc biên dịch**:`, table('Báo lỗi|Nghĩa là', [
      ['«cannot find … in scope»', 'Gõ nhầm tên, quên «import», hoặc biến nằm trong một khối khác', 1, 'hang-bien-1'],
      ['«cannot assign to value: … is a \'let\' constant»', 'Đang sửa hằng. Đổi sang «var» nếu thật sự cần', 1, 'hang-bien-1'],
      ['«cannot convert value of type …»', 'Sai kiểu. Đổi kiểu rõ ràng, như «Double(count)»', 2, 'so-1'],
      ['«binary operator \'+\' cannot be applied to operands of type …»', 'Hai vế khác kiểu. Đổi một vế cho giống vế kia', 2, 'so-1'],
      ['«value of optional type … must be unwrapped»', 'Chưa mở optional. Dùng «if let», «guard let» hoặc «??»', 4, 'optional-2'],
      ['«initializer for conditional binding must have Optional type»', 'Dùng «if let» với giá trị vốn không phải optional. Bỏ «if let» đi', 4, 'optional-2'],
      ['«switch must be exhaustive»', 'Còn sót trường hợp', 7, 'switch-1'],
      ['«missing argument label … in call»', 'Quên nhãn tham số', 8, 'ham-1'],
      ['«missing return in … expected to return …»', 'Có một nhánh không trả về gì cả', 8, 'ham-3'],
      ['«passing value of type … to an inout parameter requires explicit \'&\'»', 'Thêm «&» trước tên biến', 8, 'ham-4'],
      ['«escaping closure captures non-escaping parameter …»', 'Closure được cất lại để chạy sau. Thêm «@escaping»', 10, 'capture-4'],
      ['«cannot use mutating member on immutable value»', 'Gọi method «mutating» trên một «let»', 14, 'method-1'],
      ['«instance member … cannot be used on type …»', 'Gọi trên tên kiểu, trong khi phải gọi trên một giá trị cụ thể', 14, 'method-2'],
      ['«return from initializer without initializing all stored properties»', '«init» còn quên một property', 15, 'khoi-tao-1'],
      ['«overriding declaration requires an \'override\' keyword»', 'Class cha đã có tên này. Thêm «override», hoặc đặt tên khác', 16, 'ke-thua-1'],
      ['«call can throw but is not marked with \'try\'»', 'Thiếu «try» trước hàm có thể ném lỗi', 18, 'loi-1'],
      ['«errors thrown from here are not handled»', 'Có «try» mà không nơi nào bắt. Thêm «do-catch», hoặc ghi «throws» cho hàm', 18, 'loi-1'],
      ['«overlapping accesses to …»', 'Hai phép sửa cùng đụng vào một biến một lúc', 20, 'bo-nho-1'],
      ['«type … does not conform to protocol …»', 'Kiểu còn thiếu một phần mà protocol yêu cầu', 22, 'protocol-1'],
      ['«… is inaccessible due to \'private\' protection level»', 'Bị giấu đi. Tìm method công khai để dùng', 26, 'pham-vi-1'],
      ['«sending … risks causing data races»', 'Hai việc chạy cùng lúc có thể cùng sửa một object', 29, 'dong-thoi-3'],
      ['«… is only available in iOS … or newer»', 'Máy cũ chưa có. Hỏi bằng «#available» trước khi gọi', 30, 'phien-ban-1'],
      ['«… used after consume»', 'Giá trị không sao chép được đã đưa cho nơi khác', 31, 'khong-sao-chep-1'],
      ['«… initializer is inaccessible due to \'internal\' protection level»', 'Kiểu nằm ở module khác và chưa có «public init»', 32, 'package-2']]), `
Còn đây là những dòng bạn thấy khi chương trình **đang chạy thì dừng**. Cả sáu đều là lỗi trong code, nên cách sửa là đi tìm vì sao dữ liệu lại thành ra như vậy, chứ không phải tìm cách bắt lỗi:`, table('Dòng cuối trước khi dừng|Nghĩa là', [
      ['«Unexpectedly found nil while unwrapping an Optional value»', 'Dùng «!» mà giá trị là «nil»', 4, 'optional-3'],
      ['«Index out of range»', 'Đọc phần tử không có trong mảng', 5, 'bo-suu-tap-1'],
      ['«arithmetic overflow»', 'Phép tính ra số quá lớn hoặc quá nhỏ so với kiểu đang dùng', 2, 'so-4'],
      ['«Could not cast value of type …»', 'Dùng «as!» mà giá trị thuộc kiểu khác', 17, 'chaining-2'],
      ['«Precondition failed: …»', 'Có nơi gọi hàm sai cách. Đọc câu ghi ngay sau đó', 18, 'loi-6'],
      ['«Attempted to read an unowned reference …»', 'Object mà «unowned» trỏ tới đã bị huỷ', 19, 'arc-4']])] },
    { t: 'Đối chiếu với sách của Apple', s: 'Đối chiếu sách', g: 't', d: [`
Khoá này đi theo phần Language Guide trong cuốn The Swift Programming Language, viết lại bằng lời và ví dụ riêng. Khi cần đọc kỹ hơn, bạn mở trang gốc:

<div class="wrap"><table class="stack"><thead><tr><th>Trang của sách</th><th>Chương</th></tr></thead><tbody>${[
      ['thebasics', 'The Basics', [[1, 'hang-bien-1'], [4, 'optional-1'], [18, 'loi-6']]], ['basicoperators', 'Basic Operators', [[2, 'so-1']]], ['stringsandcharacters', 'Strings and Characters', [[3, 'chuoi-1']]], ['collectiontypes', 'Collection Types', [[5, 'bo-suu-tap-1']]], ['controlflow', 'Control Flow', [[6, 're-nhanh-1'], [7, 'switch-1'], [8, 'ham-5'], [30, 'phien-ban-1']]],
      ['functions', 'Functions', [[8, 'ham-1']]], ['closures', 'Closures', [[9, 'closure-1'], [10, 'capture-1']]], ['enumerations', 'Enumerations', [[11, 'enum-1']]], ['classesandstructures', 'Structures and Classes', [[12, 'struct-class-1']]], ['properties', 'Properties', [[13, 'property-1']]], ['methods', 'Methods', [[14, 'method-1']]], ['subscripts', 'Subscripts', [[14, 'method-3']]],
      ['inheritance', 'Inheritance', [[16, 'ke-thua-1']]], ['initialization', 'Initialization', [[15, 'khoi-tao-1'], [16, 'ke-thua-3']]], ['deinitialization', 'Deinitialization', [[19, 'arc-1']]], ['optionalchaining', 'Optional Chaining', [[17, 'chaining-1']]], ['errorhandling', 'Error Handling', [[18, 'loi-1']]], ['concurrency', 'Concurrency', [[29, 'dong-thoi-1']]], ['macros', 'Macros', [[28, 'macro-1']]], ['typecasting', 'Type Casting', [[17, 'chaining-2']]], ['nestedtypes', 'Nested Types', [[21, 'mo-rong-2']]], ['extensions', 'Extensions', [[21, 'mo-rong-1']]],
      ['protocols', 'Protocols', [[22, 'protocol-1'], [23, 'protocol-them-1']]], ['generics', 'Generics', [[24, 'generics-1']]], ['opaquetypes', 'Opaque and Boxed Protocol Types', [[25, 'some-any-1']]], ['automaticreferencecounting', 'Automatic Reference Counting', [[19, 'arc-1']]], ['memorysafety', 'Memory Safety', [[20, 'bo-nho-1']]], ['accesscontrol', 'Access Control', [[26, 'pham-vi-1']]], ['advancedoperators', 'Advanced Operators', [[2, 'so-4'], [27, 'toan-tu-1']]]]
      .map(([p, n, c]) => `<tr><td><a href="${BOOK}${p}">${n}</a></td><td>${c.map(x => chap(...x)).join(', ')}</td></tr>`).join('')}</tbody></table></div>

<p>Chương 31 và chương 32 không nằm trong phần đó. Hai chương này dựa vào những trang sau:</p>

<ul><li><a href="https://docs.swift.org/latest/documentation/packagemanagerdocs/">Tài liệu của Swift Package Manager</a> và <a href="https://docs.swift.org/latest/documentation/testing/">của Swift Testing</a></li><li>Các đề xuất đã được duyệt cho <a href="https://github.com/swiftlang/swift-evolution/blob/main/proposals/0390-noncopyable-structs-and-enums.md">«~Copyable»</a>, <a href="https://github.com/swiftlang/swift-evolution/blob/main/proposals/0453-vector.md">«InlineArray»</a> và <a href="https://github.com/swiftlang/swift-evolution/blob/main/proposals/0447-span-access-shared-contiguous-storage.md">«Span»</a></li></ul>`] },
    { t: 'Tính năng nào cần Swift mấy', s: 'Phiên bản', g: 't', d: [`
Khoá được viết theo Swift 6.4. Nếu đang làm một dự án cũ, bạn xem bảng này để biết những gì chưa dùng được:

<div class="wrap"><table class="stack"><thead><tr><th>Từ bản</th><th>Đáng chú ý</th></tr></thead><tbody><tr><td>5.5</td><td>«async», «await» và «actor»</td></tr><tr><td>5.6</td><td>Viết rõ «any» trước tên protocol</td></tr><tr><td>5.7</td><td>«if let name» viết gọn, «some» ở tham số, Regex</td></tr><tr><td>5.9</td><td>«if» và «switch» trả về giá trị, macro, mức «package», «~Copyable»</td></tr><tr><td>6.0</td><td>Bắt data race lúc biên dịch, «throws(Kiểu)», bộ test Swift Testing</td></tr><tr><td>6.2</td><td>Chọn được mặc định chạy ở main actor cho cả module, app mới tạo từ Xcode 26 bật sẵn. Có thêm «InlineArray» và «Span»</td></tr><tr><td>6.3</td><td>«weak let»</td></tr><tr><td>6.4</td><td>Property «private» đã có giá trị mặc định không còn nằm trong memberwise initializer. «await» được trong «defer»</td></tr></tbody></table></div>

Phiên bản Swift đi theo Xcode. Riêng những kiểu nằm trong thư viện chuẩn như «InlineArray» còn đòi máy của khách phải chạy hệ điều hành đủ mới, nên nâng Xcode thôi thì chưa đủ.

Muốn đọc tiếp, bạn có thể bắt đầu từ những trang này:

<ul><li><a href="../swift-concurrency/">Khoá Swift Concurrency</a> trên trang này</li><li><a href="${BOOK}revisionhistory">Lịch sử thay đổi của sách</a>, ghi từng mục mới theo phiên bản</li><li><a href="${BOOK}aboutthelanguagereference">Phần Language Reference</a>, khi cần đúng ngữ pháp của một câu lệnh</li><li><a href="https://www.swift.org/documentation/api-design-guidelines/">API Design Guidelines</a>, cách đặt tên cho ra dáng Swift</li></ul>`] },
    { t: 'Tra ký hiệu lạ trong code', s: 'Ký hiệu lạ', g: 't', d: [`
Ký hiệu thì khó gõ vào ô tìm kiếm, nên khi đọc code của người khác mà vấp phải dấu nào chưa quen, bạn tìm nó ở đây:`, table('Bạn thấy|Nghĩa là', [
      ['«Int?», «name!»', 'Dấu «?» sau kiểu là optional, dấu «!» là mở ép', 4, 'optional-1'],
      ['«a ?? b»', 'Lấy «b» khi «a» là «nil»', 4, 'optional-3'],
      ['«user?.name»', 'Đi tiếp nếu có giá trị, không thì cả dòng là «nil»', 17, 'chaining-1'],
      ['«0...9», «0..<10»', 'Khoảng giá trị, có và không có số cuối', 2, 'so-3'],
      ['«Int...»', 'Tham số nhận bao nhiêu giá trị cũng được', 8, 'ham-2'],
      ['«_»', 'Bỏ trống, như nhãn không cần viết hay giá trị không dùng tới', 8, 'ham-1'],
      ['«&total»', 'Cho hàm sửa thẳng vào biến', 8, 'ham-4'],
      ['«$0», «$1»', 'Tham số thứ nhất, thứ hai của closure viết gọn', 9, 'closure-2'],
      ['«$name»', 'Phần đi kèm của property wrapper', 13, 'property-5'],
      ['«\\.price»', 'Key path tới một property', 13, 'property-6'],
      ['«a === b»', 'Hai biến có trỏ tới cùng một object không', 12, 'struct-class-3'],
      ['«-> some View»', 'Trả về một kiểu cố định mà không nói tên', 25, 'some-any-1'],
      ['«a & b», «1 << 2»', 'Phép tính trên từng bit', 27, 'toan-tu-2'],
      ['«@Tên»', 'Thuộc tính, property wrapper hoặc macro', 28, 'macro-1'],
      ['«#if», «#available»', 'Chọn code theo nền tảng hoặc phiên bản', 30, 'phien-ban-4'],
      ['«~Copyable»', 'Bỏ khả năng sao chép của một kiểu', 31, 'khong-sao-chep-1']]), `
Những ký hiệu sau không có trong khoá. Bạn chỉ cần biết chúng để làm gì, khi nào thật sự dùng tới thì mở tài liệu:`, `<div>${table('Bạn thấy|Dùng để', [
      ['«~=»', 'Phép so khớp mà «switch» gọi ngầm. Viết thêm bản của mình thì «case» so được theo cách riêng'],
      ['«repeat each T»', 'Hàm generic nhận số lượng kiểu tuỳ ý, gọi là parameter pack'],
      ['«@objc», «#selector»', 'Cho code Objective-C gọi vào hàm Swift, còn gặp nhiều trong UIKit'],
      ['«callAsFunction»', 'Cho phép gọi một giá trị như gọi hàm, ví dụ «brew("Olong")»'],
      ['«@dynamicMemberLookup»', 'Cho phép viết «x.tên» với những tên không khai báo trước'],
      ['«@inlinable», «@frozen»', 'Dành cho người viết thư viện, để code ở module khác chạy nhanh hơn'],
      ['«nonisolated», «@Sendable»', 'Quy định code chạy ở đâu và gửi đi được không, có trong khoá Swift Concurrency']])}</div>`] },
    { t: 'Những phần khoá này chưa dạy', s: 'Phần chưa dạy', g: 't', d: [`
Học xong khoá này, bạn đọc và viết được Swift cho một app bình thường. Dưới đây là những mảng nằm ngoài khoá, để bạn biết còn gì và khi nào thì cần tới:

- **Concurrency ở mức sâu** gồm task, huỷ việc, «Sendable», «@MainActor». App thật nào cũng cần, và trang này có riêng một khoá cho nó.
- **Các thư viện của Apple**. Khoá này dạy ngôn ngữ, còn làm việc với ngày giờ, tệp và mạng là chuyện của Foundation, dựng giao diện là chuyện của SwiftUI hay UIKit.
- **Gọi code viết bằng C, C++ hay Objective-C**. Bạn cần khi dùng lại một thư viện cũ.
- **Con trỏ và vùng nhớ thô**, như «UnsafePointer». Chỉ cần khi nói chuyện với thư viện C hoặc phải tối ưu từng chút một.
- **Swift ngoài app**, như viết máy chủ, chạy trên vi điều khiển với Embedded Swift, hay distributed actor chạy trên nhiều máy.

~ Khoá này dạy bạn pha chế thành thạo. Còn trang trí quầy, quản lý kho hay giao hàng là những nghề khác, học tiếp được khi đã vững tay pha.

<ul><li><a href="../swiftui/">Khoá SwiftUI</a> và <a href="../swiftdata/">khoá SwiftData</a>, hai bước tiếp theo hợp lý nhất nếu bạn làm app</li><li><a href="https://www.swift.org/documentation/">Tài liệu trên swift.org</a>, có hướng dẫn cho máy chủ, C++ và Embedded Swift</li></ul>`] }],
  quiz: []
});
