part('Viết code an toàn',
{
  id: 'chaining', name: 'Optional chaining, ép kiểu', sum: 'Gọi tiếp nếu có, và hỏi xem object thật sự là gì.',
  steps: [
    { t: '?. gọi tiếp nếu có', s: '?.', g: 'm', d: [`
Muốn lấy số điện thoại của khách trong đơn, phải qua ba lần “có thể không có”: đơn, khách, số. Ba tầng «if let» lồng nhau chỉ để đọc một giá trị thì quá nhiều.

«a?.b» nghĩa là: nếu «a» có giá trị thì lấy «b», nếu «a» là «nil» thì **cả biểu thức** là «nil». Nối bao nhiêu cái cũng được, gặp «nil» đầu tiên là dừng.`,
      swift({ run: '4\nnil' })`
struct Customer { var phone: String? }
struct Order { var customer: Customer? }

var order: Order? = Order(customer: Customer(phone: "0901"))
print(order?.customer?.phone?.count ?? 0)

order?.customer = nil
print(order?.customer?.phone?.count as Any)`, `
- Kết quả luôn là optional, dù «count» vốn là «Int». Nối nhiều tầng thì vẫn chỉ một lớp optional.
- Gán qua «?.» cũng được: có thì gán, không có thì bỏ qua.

! Kết quả «nil» không nói **đứt ở tầng nào**. Cần biết để báo cho đúng thì mở từng tầng bằng «guard let».`],
      v: ['tabs', { title: 'order?.customer?.phone', tabs: [
        { name: 'đủ cả', s: { o: 1, c: 1, p: 1 }, n: 'Kết quả là số điện thoại, nằm trong optional.' },
        { name: 'không có số', s: { o: 1, c: 1, p: 0 }, n: 'Đi tới cuối mới gặp «nil».' },
        { name: 'không có khách', s: { o: 1, c: 0, p: 0 }, n: 'Dừng ở «customer», không hỏi tới «phone».' },
        { name: 'không có đơn', s: { o: 0, c: 0, p: 0 }, n: 'Dừng ngay từ đầu. Không crash.' }] }] },
    { t: 'is, as? và as!', s: 'Ép kiểu', g: 'm', d: [`
Biến kiểu lớp cha có thể đang giữ object lớp con. Muốn dùng phần riêng của lớp con thì phải hỏi trước:

- «x is MilkTea»: đúng hay sai.
- «x as? MilkTea»: optional, sai thì «nil».
- «x as! MilkTea»: khẳng định đúng, sai thì crash.

Ép lên lớp cha thì chắc chắn được, chỉ cần «as».

«as» không biến đổi object. Nó chỉ hỏi “thứ này vốn có phải là «MilkTea» không”. Vì thế «35 as? String» là «nil», muốn đổi số thành chuỗi thì dùng «String(35)».

! Thấy mình viết một dãy «as?» để phân loại thì nên dừng lại. Thường thì một hàm «override» hoặc một protocol làm việc đó gọn hơn, và không sót khi thêm loại mới.`],
      v: ['trace', { title: 'Tìm món có topping', code: swift({ run: 'Trà thường\nThêm trân châu', alt: 'Báo lỗi ở «init()». Thêm dòng «init() {}» vào lớp cha là chạy.' })`
class Drink {}
class MilkTea: Drink { let topping = "trân châu" }

let menu: [Drink] = [Drink(), MilkTea()]
for drink in menu {
    if let tea = drink as? MilkTea {
        print("Thêm \(tea.topping)")
    } else {
        print("Trà thường")
    }
}`, frames: [
        { l: [4], s: {}, n: 'Mảng ghi là «[Drink]», bên trong có hai loại object.' },
        { l: [5, 6], s: { i: 0, got: 'nil' }, n: 'Object đầu chỉ là «Drink», ép không được.' },
        { l: [9], s: { i: 0, got: 'nil' }, o: 'Trà thường', n: 'Chạy «else».' },
        { l: [5, 6], s: { i: 1, got: 'MilkTea' }, n: 'Object sau đúng là «MilkTea».' },
        { l: [7], s: { i: 1, got: 'MilkTea' }, o: 'Thêm trân châu', n: 'Biến «tea» có kiểu «MilkTea» nên đọc được «topping».' }] }] },
    { t: 'Any: chứa gì cũng được', s: 'Any', g: 't', d: [`
«Any» chứa được mọi thứ, «AnyObject» chứa mọi object của class. Đổi lại, Swift không giúp gì được nữa: muốn dùng phải ép kiểu về lại.

Bạn sẽ gặp nó ở những thư viện cũ của Apple, nơi dữ liệu đi kèm một thông báo có kiểu «[AnyHashable: Any]».`,
      swift({ run: 'Số 3\nChữ Đào\nKhông rõ' })`
let things: [Any] = [3, "Đào", 2.5]
for thing in things {
    switch thing {
    case let n as Int: print("Số \(n)")
    case let s as String: print("Chữ \(s)")
    default: print("Không rõ")
    }
}`, `
! Gặp «Any» trong code của mình thì hãy nghĩ lại. Biết trước các khả năng thì dùng **enum**, chung một hành vi thì dùng **protocol**.`, book('optionalchaining', 'Optional Chaining', 'typecasting', 'Type Casting')],
      v: ['tabs', { title: 'Khớp theo kiểu', tabs: [
        { name: '3', s: { v: '3', c: 'as Int' }, n: '«n» là «Int» thật, cộng trừ được.' },
        { name: '"Đào"', s: { v: '"Đào"', c: 'as String' }, n: '«s» là «String».' },
        { name: '2.5', s: { v: '2.5', c: 'default' }, n: 'Là «Double», không có case nào nhận.' }] }] }],
  quiz: [
    { q: '«name» là «String?». «name?.count» có kiểu gì?', a: ['Int', 'Int?', 'Int??'], c: 1, w: '«name» có thể là «nil», nên kết quả cũng có thể là «nil».' },
    { q: 'Muốn thử ép kiểu mà không sợ crash?', a: ['as!', 'as?', 'as'], c: 1, w: 'Sai thì nhận «nil».' },
    { q: '«order?.price = 40» khi «order» là «nil» thì sao?', a: ['Crash', 'Tạo đơn mới', 'Không làm gì'], c: 2, w: 'Phép gán bị bỏ qua.' },
    { q: '«let x: Any = "35"». «x as? Int» ra gì?', a: ['35', 'nil', 'Crash'], c: 1, w: 'Bên trong là chuỗi, «as?» không đổi chuỗi thành số. Phải lấy ra «String» rồi dùng «Int(...)».' }]
},
{
  id: 'loi', name: 'Xử lý lỗi', sum: 'Ném lỗi, bắt lỗi, và ba cách gọi hàm có thể hỏng.',
  steps: [
    { t: 'throw, try và catch', s: 'throws', g: 'k', d: [`
Hàm hỏng thì trả về gì? Trả «-1» hay «false» thì người gọi quên kiểm tra là chuyện thường ngày, và cũng không biết vì sao hỏng. Swift tách hẳn hai đường: xong thì «return», hỏng thì «throw».

Lỗi là giá trị của một kiểu có ghi «: Error», thường là enum. Hàm có thể hỏng thì ghi «throws». Nơi gọi **bắt buộc** viết «try», nên nhìn là biết dòng nào có thể hỏng.

Khác với exception ở Java hay Python: lỗi không bay xuyên qua những hàm không hay biết. Hàm nào cho lỗi đi qua cũng phải ghi «throws».`],
      v: ['trace', { title: 'Bán hai lần, còn một ly', code: swift({ run: 'Bán: 35\nHết Đào' })`
enum ShopError: Error {
    case soldOut(String)
}
var stock = 1
func sell(_ name: String, left: Int) throws -> Int {
    guard left > 0 else { throw ShopError.soldOut(name) }
    return 35
}
do {
    print("Bán:", try sell("Đào", left: stock))
    stock -= 1
    print("Bán:", try sell("Đào", left: stock))
    print("Không tới dòng này")
} catch ShopError.soldOut(let name) {
    print("Hết", name)
}`, frames: [
        { l: [10], s: { at: 'lần 1' }, n: 'Vào khối «do», gọi hàm có thể hỏng.' },
        { l: [6, 7, 10], s: { at: 'lần 1', r: '35' }, o: 'Bán: 35', n: 'Còn hàng nên trả về bình thường.' },
        { l: [11, 12], s: { at: 'lần 2' }, n: 'Hết hàng, gọi lần nữa.' },
        { l: [6], s: { at: 'lần 2', r: 'throw' }, n: '«throw» thoát khỏi hàm ngay, không trả về gì.' },
        { l: [14, 15], s: { at: 'lần 2', r: 'throw', e: 'soldOut' }, o: 'Hết Đào', n: 'Phần còn lại của «do» bị bỏ qua. «catch» khớp mẫu như «switch».' }] }] },
    { t: 'try, try? hay try!', s: 'Ba cách gọi', g: 'm', d: [`
- «try»: chuyển lỗi cho «catch», hoặc cho hàm bên ngoài nếu hàm đó cũng «throws».
- «try?»: lỗi thành «nil». Tiện khi không cần biết lý do.
- «try!»: khẳng định không hỏng. Hỏng thì crash.`,
      swift({ run: 'nil\n0' })`
struct Closed: Error {}
func open(_ hour: Int) throws -> Int {
    guard hour > 7 else { throw Closed() }
    return hour
}
print((try? open(6)) as Any)
print((try? open(6)) ?? 0)`, `
Hàm chỉ chuyển lỗi đi tiếp thì không cần «do-catch», chỉ cần ghi «throws» và dùng «try».

! «try?» làm mất lý do. Đọc ảnh nền không được thì «try?» là hợp lý. Lưu đơn hàng mà «try?» thì đơn mất, và không ai biết để lưu lại.`],
      v: ['tabs', { title: 'Cùng một hàm, ba cách gọi', tabs: [
        { name: 'try? tốt', s: { ok: 1, how: 'try?', r: 'Optional(35)' }, n: 'Kết quả nằm trong optional.' },
        { name: 'try? lỗi', s: { ok: 0, how: 'try?', r: 'nil' }, n: 'Mất luôn thông tin lỗi là gì.' },
        { name: 'try! lỗi', s: { ok: 0, how: 'try!', r: 'crash' }, n: 'Chương trình dừng.' },
        { name: 'try lỗi', s: { ok: 0, how: 'do-catch', r: 'soldOut' }, n: 'Biết chính xác lỗi nào để báo cho khách.' }] }] },
    { t: 'Nói rõ ném lỗi gì', s: 'Typed throws', g: 't', d: [`
«throws» thường nghĩa là lỗi gì cũng có thể, nên «catch» phải có nhánh chung cuối cùng. Từ Swift 6, ghi được kiểu lỗi: «throws(ShopError)». Khi đó «catch» biết chắc «error» thuộc kiểu nào, và «switch» xét đủ được.`,
      swift({ run: 'Chưa mở cửa' })`
enum ShopError: Error { case closed, soldOut }

func sell(at hour: Int) throws(ShopError) -> Int {
    if hour < 8 { throw .closed }
    return 35
}
do {
    print(try sell(at: 6))
} catch {
    switch error {   // error là ShopError
    case .closed: print("Chưa mở cửa")
    case .soldOut: print("Hết hàng")
    }
}`, `
! Đa số hàm nên dùng «throws» thường, vì sau này thêm loại lỗi mới không làm hỏng nơi gọi. Typed throws hợp với code trong nội bộ một module, khi các loại lỗi đã cố định.`, book('errorhandling', 'Error Handling')],
      v: ['decide', { title: 'Optional, throws hay crash?', nodes: {
        start: { q: 'Chỉ có một lý do hỏng, ai cũng hiểu?', y: 'opt', n: 'b' }, opt: { r: 'Trả về optional', d: 'Ví dụ «Int("ba")», tìm không thấy.' },
        b: { q: 'Hỏng nghĩa là lập trình viên viết sai?', y: 'pre', n: 'thr' }, pre: { r: 'precondition', d: '«precondition(cups > 0)» dừng chương trình để bạn sửa code.' }, thr: { r: 'throws', d: 'Nơi gọi biết lý do và quyết định làm gì.' } } }] }],
  quiz: [
    { q: 'Dòng 2 trong «do» ném lỗi. Dòng 3 có chạy không?', a: ['Có', 'Không, nhảy thẳng tới catch', 'Tuỳ lỗi'], c: 1, w: 'Muốn dọn dẹp dù lỗi hay không thì dùng «defer».' },
    { q: '«try?» trả về gì khi hàm ném lỗi?', a: ['Đối tượng lỗi', 'nil', '0'], c: 1, w: 'Không còn biết lỗi gì, nên chỉ dùng khi không cần biết.' },
    { q: 'Hàm A gọi hàm B có «throws» mà không muốn tự bắt. A cần gì?', a: ['Ghi «throws» và gọi bằng «try»', 'Dùng «try!»', 'Không cần gì'], c: 0, w: 'Lỗi đi tiếp lên nơi gọi A.' },
    { q: 'Khách bấm Thanh toán. Hàm «pay()» có thể ném “hết tiền” hoặc “mất mạng”. Gọi bằng gì?', a: ['«try?», hỏng thì bỏ qua', '«do-catch», báo cho khách đúng lý do', '«try!», cho gọn'], c: 1, w: 'Hai lý do cần hai cách xử lý: đổi thẻ khác, hoặc thử lại. «try?» biến cả hai thành «nil».' }]
},
{
  id: 'arc', name: 'ARC', sum: 'Khi nào một object bị huỷ, và vì sao đôi khi nó không bao giờ bị huỷ.',
  steps: [
    { t: 'Đếm xem còn ai giữ', s: 'Số đếm', g: 'c', d: [`
Object nằm trong bộ nhớ thì phải có lúc được dọn. Dọn sớm quá thì có nơi đang dùng dở, dọn trễ quá thì tốn chỗ. Lúc nào là vừa? Khi **không còn ai dùng nữa**.

Mỗi object của class có một **số đếm**: bao nhiêu nơi đang giữ nó. Hết người giữ, số đếm về 0, object bị huỷ **ngay lập tức** và «deinit» chạy. Cơ chế này tên là **ARC**. Bạn không phải giải phóng bằng tay, cũng không có bộ dọn rác chạy ngầm.

~ Đèn phòng kho: còn người bên trong thì còn sáng, người cuối cùng bước ra thì tắt.

Khác với bộ dọn rác của Java hay JavaScript, vốn chạy lúc nào nó muốn: ở đây bạn biết chính xác object mất đi ở dòng nào.

Chỉ class mới có chuyện này. Struct và enum được sao chép, không có số đếm.`],
      v: ['trace', { title: 'Một thẻ, hai người giữ', code: swift({ run: 'Bỏ a\nBỏ b\nHuỷ thẻ' })`
class Member {
    deinit { print("Huỷ thẻ") }
}
var a: Member? = Member()
var b = a
print("Bỏ a")
a = nil
print("Bỏ b")
b = nil`, frames: [
        { l: [4], s: { a: 1, n: 1 }, n: '«a» giữ object: số đếm là 1.' },
        { l: [5], s: { a: 1, b: 1, n: 2 }, n: 'Thêm «b»: số đếm là 2.' },
        { l: [6, 7], s: { b: 1, n: 1 }, o: 'Bỏ a', n: '«a» buông ra, còn 1. Object vẫn sống.' },
        { l: [8, 9, 2], s: { n: 0 }, o: 'Bỏ b\nHuỷ thẻ', n: 'Về 0: huỷ ngay, «deinit» chạy.' }] }] },
    { t: 'Hai bên giữ nhau: rò rỉ', s: 'Vòng giữ nhau', g: 'v', d: [`
Khách giữ thẻ, thẻ giữ khách. Bên ngoài buông cả hai, nhưng mỗi object vẫn còn một người giữ là object kia. Số đếm không bao giờ về 0. Đó là **retain cycle**, một dạng rò rỉ bộ nhớ.

~ Hai người cùng giữ cửa mời nhau đi trước. Không ai đi, và cửa không bao giờ đóng.

Đây là lỗi **im lặng**: không crash, không báo gì, chỉ có bộ nhớ tăng dần khi dùng app lâu. Cách tìm nhanh: thêm «deinit» có dòng «print», đóng màn hình, rồi xem dòng đó có hiện ra không.`],
      v: ['trace', { title: 'Không ai bị huỷ', code: swift({ run: 'Xong' })`
class Customer {
    var card: Card?
    deinit { print("Huỷ khách") }
}
class Card {
    var owner: Customer?
    deinit { print("Huỷ thẻ") }
}
var an: Customer? = Customer()
var card: Card? = Card()
an?.card = card
card?.owner = an
an = nil
card = nil
print("Xong")`, frames: [
        { l: [9, 10], s: { x: 1, y: 1, cn: 1, kn: 1 }, n: 'Hai object, mỗi cái một người giữ.' },
        { l: [11, 12], s: { x: 1, y: 1, cn: 2, kn: 2, link: 1 }, n: 'Nối hai chiều: mỗi bên đếm thành 2.' },
        { l: [13, 14], s: { cn: 1, kn: 1, link: 1 }, n: 'Bên ngoài buông ra. Mỗi bên vẫn còn 1.' },
        { l: [15], s: { cn: 1, kn: 1, link: 1, leak: 1 }, o: 'Xong', n: 'Không có dòng “Huỷ” nào. Hai object kẹt lại mãi.' }] }] },
    { t: 'weak và unowned', s: 'weak, unowned', g: 'm', d: [`
Cách sửa: để **một chiều** không tính vào số đếm.

- «weak var»: luôn là optional, object bị huỷ thì **tự thành «nil»**.
- «unowned let»: không optional. Dùng sau khi object đã huỷ thì **crash**.

Phân vân thì chọn «weak».

Để «weak» ở chiều nào? Hỏi **ai là chủ của ai**. Khách là chủ của thẻ, nên khách giữ chặt thẻ, còn thẻ chỉ trỏ về khách bằng «weak». Con trỏ về cha, bộ phận trỏ về toàn thể thì để «weak».

! Hai chiều cùng «weak» cũng sai: không ai giữ ai, object vừa tạo ra đã bị huỷ.`],
      v: ['trace', { title: 'Chiều về là weak', code: swift({ run: 'Huỷ khách\nKhông có chủ\nHuỷ thẻ' })`
class Customer {
    var card: Card?
    deinit { print("Huỷ khách") }
}
class Card {
    weak var owner: Customer?
    deinit { print("Huỷ thẻ") }
}
var an: Customer? = Customer()
var card: Card? = Card()
an?.card = card
card?.owner = an
an = nil
print(card?.owner == nil ? "Không có chủ" : "Còn chủ")
card = nil`, frames: [
        { l: [9, 10], s: { x: 1, y: 1, cn: 1, kn: 1, weak: 1 }, n: 'Như trước.' },
        { l: [11, 12], s: { x: 1, y: 1, cn: 1, kn: 2, link: 1, weak: 1 }, n: 'Thẻ trỏ về khách bằng «weak», nên khách vẫn đếm là 1.' },
        { l: [13, 3], s: { y: 1, cn: 0, kn: 1, weak: 1 }, o: 'Huỷ khách', n: 'Khách về 0, bị huỷ. Phần giữ thẻ của khách cũng mất.' },
        { l: [14], s: { y: 1, cn: 0, kn: 1, weak: 1 }, o: 'Không có chủ', n: '«owner» tự thành «nil».' },
        { l: [15, 7], s: { cn: 0, kn: 0, weak: 1 }, o: 'Huỷ thẻ', n: 'Thẻ cũng được huỷ. Sạch sẽ.' }] }] },
    { t: 'Closure cũng giữ object', s: '[weak self]', g: 'v', d: [`
Object giữ closure trong property, closure dùng «self» nên giữ lại object. Thế là thành vòng. Sửa bằng capture list «[weak self]».

Closure dùng xong bỏ ngay, như trong «map» hay «filter», thì **không** cần «[weak self]». Chỉ lo khi closure được cất lại.

Closure dài thì mở đầu bằng «guard let self else { return }». Object đã bị huỷ thì dừng, còn thì dùng «self» như bình thường tới hết closure.`, book('automaticreferencecounting', 'Automatic Reference Counting', 'deinitialization', 'Deinitialization')],
      v: ['trace', { title: 'Có và không có weak', code: swift({ run: 'Bỏ tiệm 1\nBỏ tiệm 2\nHuỷ Nắng' })`
class Shop {
    let name: String
    var onReady: (() -> Void)?
    init(name: String) { self.name = name }
    deinit { print("Huỷ \(name)") }
    func keep() { onReady = { print(self.name) } }
    func keepWeak() {
        onReady = { [weak self] in print(self?.name ?? "") }
    }
}
var one: Shop? = Shop(name: "Mây")
one?.keep()
print("Bỏ tiệm 1")
one = nil
var two: Shop? = Shop(name: "Nắng")
two?.keepWeak()
print("Bỏ tiệm 2")
two = nil`, frames: [
        { l: [11, 12, 6], s: { n: 2, f: 'giữ self' }, n: 'Closure giữ «self» nên số đếm là 2: biến «one» và closure.' },
        { l: [13, 14], s: { n: 1, f: 'giữ self', leak: 1 }, o: 'Bỏ tiệm 1', n: 'Buông «one», còn closure giữ. Không bao giờ bị huỷ.' },
        { l: [15, 16, 8], s: { n: 1, f: 'weak self' }, n: 'Lần này closure không tính vào số đếm.' },
        { l: [17, 18, 5], s: { n: 0, free: 1 }, o: 'Bỏ tiệm 2\nHuỷ Nắng', n: 'Buông là huỷ ngay.' }] }] }],
  quiz: [
    { q: 'Struct có «deinit» và số đếm không?', a: ['Có', 'Không', 'Chỉ khi có property class'], c: 1, w: 'Struct thường không có. Mỗi nơi có bản riêng nên không cần đếm.' },
    { q: 'Vì sao «weak var» phải là optional?', a: ['Vì object có thể bị huỷ, lúc đó nó thành nil', 'Vì nhanh hơn', 'Quy ước đặt tên'], c: 0, w: 'Và phải là «var» vì nó tự đổi.' },
    { q: '«prices.map { self.tax($0) }» có cần «[weak self]» không?', a: ['Có, luôn luôn', 'Không, closure dùng xong là bỏ', 'Chỉ trong struct'], c: 1, w: 'Closure không được cất ở đâu nên không tạo vòng.' },
    { q: 'Màn hình đã đóng mà dòng «print» trong «deinit» không hiện. Nghi gì trước?', a: ['Swift chưa dọn tới', 'Có vòng giữ nhau, thường là closure giữ «self»', '«deinit» chỉ chạy khi thoát app'], c: 1, w: 'ARC huỷ ngay khi số đếm về 0, không có chuyện “chưa dọn tới”. Không huỷ nghĩa là vẫn còn ai đó giữ.' }]
},
{
  id: 'bo-nho', name: 'Memory safety', sum: 'Vì sao không cho hai nơi cùng sửa một chỗ, và cách tránh.',
  steps: [
    { t: 'Đang sửa thì không ai được chạm vào', s: 'Độc quyền', g: 'v', d: [`
~ Đang rót dở từ một cái bình thì không ai được đổ thêm vào hay rót ra từ chính bình đó. Nếu không, chẳng ai biết cuối cùng còn bao nhiêu.

Trong lúc một biến đang được sửa qua «inout» hay «mutating», không nơi nào khác được đọc hoặc sửa nó. Nếu cho phép, kết quả sẽ tuỳ vào thứ tự từng bước nhỏ bên trong, rất khó đoán.

Phần lớn được bắt lúc biên dịch:`,
      swift({ bad: 'not allowed to alias' })`
func pour(_ from: inout Int, _ to: inout Int) {
    to += from
    from = 0
}
var jar = 5
pour(&jar, &jar)   // cùng một bình`, `
Phần còn lại được bắt lúc chạy, và chương trình dừng:`,
      swift({ title: 'Đọc trong lúc đang sửa', crash: 'Simultaneous accesses' })`
class Jar {
    var tea = 5
    func add(to amount: inout Int) {
        amount += tea   // tea đang bị giữ để sửa
    }
}
let jar = Jar()
jar.add(to: &jar.tea)`, `
Đây là chuyện xảy ra trên **một** luồng. Nhiều luồng cùng sửa là chuyện khác, có trong khoá Swift Concurrency.`] },
    { t: 'Tránh thế nào', s: 'Cách tránh', g: 'm', d: [`
Cách sửa hầu như luôn là **chép ra trước** rồi mới sửa:`,
      swift({ run: '10' })`
class Jar {
    var tea = 5
    func add(_ extra: Int, to amount: inout Int) {
        amount += extra
    }
}
let jar = Jar()
let current = jar.tea   // đọc xong trước
jar.add(current, to: &jar.tea)
print(jar.tea)`, `
Hai property khác nhau của một struct nằm trong biến **cục bộ** thì được sửa cùng lúc, vì Swift chứng minh được chúng không chồng nhau.

Còn «cups[0]» và «cups[1]» thì không được, dù rõ ràng là hai ô khác nhau. Array là struct, nên sửa một ô là gọi «mutating» trên **cả mảng**.`, book('memorysafety', 'Memory Safety')],
      v: ['sorter', { title: 'Có chồng lên nhau không?', ask: 'Swift có cho phép không?', yes: 'Cho', no: 'Không', items: [
        { txt: '«swap(&a, &b)» với «a» và «b» là hai biến khác nhau.', yes: true, why: 'Hai chỗ khác nhau trong bộ nhớ.' },
        { txt: '«swap(&a, &a)»', yes: false, why: 'Cùng một chỗ bị sửa hai lần cùng lúc.' },
        { code: swift({ solo: 1, run: '3 2' })`
func fix() {
    var cup = (tea: 2, milk: 3)
    swap(&cup.tea, &cup.milk)
    print(cup.tea, cup.milk)
}
fix()`, yes: true, why: 'Hai phần khác nhau của một biến cục bộ.' },
        { code: swift({ solo: 1, bad: 'overlapping accesses' })`
var cups = [1, 2]
swap(&cups[0], &cups[1])`, yes: false, why: 'Swift coi đó là sửa cả mảng hai lần. Dùng «cups.swapAt(0, 1)».' }] }] }],
  quiz: [
    { q: 'Vì sao «swap(&menu[0], &menu[1])» bị từ chối?', a: ['Vì hai phần tử khác kiểu', 'Vì mỗi lần là sửa trên cả mảng', 'Vì mảng là let'], c: 1, w: 'Có sẵn «swapAt» cho việc này.' },
    { q: 'Gặp lỗi overlapping accesses, thử gì trước?', a: ['Chép giá trị ra một hằng rồi dùng nó', 'Đổi sang class', 'Thêm «try»'], c: 0, w: 'Đọc xong rồi mới sửa thì hai việc không chồng nhau nữa.' }]
});
