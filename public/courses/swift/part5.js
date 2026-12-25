part('Trừu tượng',
{
  id: 'mo-rong', name: 'Extension và kiểu lồng nhau', sum: 'Thêm khả năng cho kiểu có sẵn, và xếp các kiểu liên quan vào một chỗ.',
  steps: [
    { t: 'Thêm vào kiểu có sẵn', s: 'Extension', g: 'k', d: [`
**Extension** thêm method, computed property, «init», subscript cho một kiểu, kể cả kiểu không phải do bạn viết.`,
      swift({ run: '35 nghìn đồng\ntrue' })`
extension Int {
    var dong: String { "\(self) nghìn đồng" }
    func isBetween(_ low: Int, _ high: Int) -> Bool {
        (low...high).contains(self)
    }
}
print(35.dong)
print(35.isBetween(30, 40))`, `
Extension **không** thêm được stored property, và không viết lại được method đã có.

Người viết Swift cũng hay dùng extension để chia một kiểu lớn thành từng nhóm cho dễ đọc.`] },
    { t: 'Kiểu nằm trong kiểu', s: 'Kiểu lồng nhau', g: 'm', d: [`
Kiểu chỉ có nghĩa bên trong một kiểu khác thì đặt luôn vào trong. Tên ngắn mà không sợ trùng: «Order.Size» và «Shirt.Size» là hai thứ khác nhau.`,
      swift({ run: 'large' })`
struct Order {
    enum Size { case medium, large }
    enum Status { case waiting, ready }

    var size: Size
    var status = Status.waiting
}
let order = Order(size: .large)
let chosen: Order.Size = order.size
print(chosen)`, `
Bên trong «Order» viết «Size» là đủ, bên ngoài phải viết «Order.Size».`, book('extensions', 'Extensions', 'nestedtypes', 'Nested Types')] }],
  quiz: [
    { q: 'Extension **không** thêm được thứ gì?', a: ['Method', 'Computed property', 'Stored property'], c: 2, w: 'Kích thước của kiểu trong bộ nhớ đã cố định.' },
    { q: 'Vì sao đặt «enum Size» trong «struct Order»?', a: ['Chạy nhanh hơn', 'Tên gọn và nói rõ nó thuộc về Order', 'Bắt buộc với enum'], c: 1, w: 'Nơi khác vẫn dùng được qua «Order.Size».' }]
},
{
  id: 'protocol', name: 'Protocol', sum: 'Bản cam kết mà nhiều kiểu khác nhau cùng làm theo.',
  steps: [
    { t: 'Protocol là một bản cam kết', s: 'Cam kết', g: 'k', d: [`
**Protocol** liệt kê những thứ một kiểu phải có, không nói làm thế nào. Struct, class, enum đều cam kết được, và mỗi kiểu cam kết được nhiều protocol.

- «{ get }»: đọc được là đủ, «let» hay computed property đều được.
- «{ get set }»: phải sửa được nữa.`,
      swift({ run: 'Olong 35\nBánh 30' })`
protocol Sellable {
    var name: String { get }
    var price: Int { get }
}
struct Drink: Sellable {
    let name: String
    let price: Int
}
struct Cake: Sellable {
    let slices: Int
    var name: String { "Bánh" }
    var price: Int { slices * 15 }
}
let olong = Drink(name: "Olong", price: 35), cake = Cake(slices: 2)
print(olong.name, olong.price)
print(cake.name, cake.price)`, `
Thiếu một mục là lỗi biên dịch:`,
      swift({ bad: "does not conform to protocol 'Sellable'" })`
protocol Sellable { var price: Int { get } }
struct Straw: Sellable {}`, `
~ Muốn bán ở quầy thì phải có tên và giá. Quầy không quan tâm đó là trà hay bánh.`] },
    { t: 'Dùng protocol làm kiểu', s: 'any Sellable', g: 'k', d: [`
«any Sellable» là một chiếc hộp chứa **bất kỳ** kiểu nào đã cam kết. Nhờ vậy một mảng chứa được cả trà lẫn bánh, thứ mà «[Drink]» không làm được.

Qua hộp chỉ dùng được những gì protocol có ghi. Muốn phần riêng thì ép kiểu bằng «as?».`,
      swift({ run: '65' })`
protocol Sellable { var price: Int { get } }
struct Drink: Sellable { let price: Int }
struct Cake: Sellable { let slices: Int; var price: Int { slices * 15 } }

let items: [any Sellable] = [Drink(price: 35), Cake(slices: 2)]
var total = 0
for item in items { total += item.price }
print(total)`],
      v: ['tabs', { title: 'Cùng hỏi giá', tabs: [
        { name: 'Drink', s: { i: 0, r: 35 }, n: 'Giá được lưu sẵn.' },
        { name: 'Cake', s: { i: 1, r: 30 }, n: 'Giá được tính từ số miếng. Vòng lặp không cần biết.' }] }] },
    { t: 'Ghép và kế thừa protocol', s: 'Ghép protocol', g: 'm', d: [`
- «A & B»: cần cả hai cam kết.
- «protocol C: A, B»: tạo cam kết mới gồm cả A và B, cộng thêm phần riêng.
- «protocol X: AnyObject»: chỉ class được cam kết.`,
      swift({ run: 'Olong giá 35' })`
protocol Named { var name: String { get } }
protocol Priced { var price: Int { get } }

struct Drink: Named, Priced {
    let name: String
    let price: Int
}
func label(_ item: any Named & Priced) -> String {
    "\(item.name) giá \(item.price)"
}
print(label(Drink(name: "Olong", price: 35)))`, `
Method trong protocol mà struct cần sửa chính nó thì phải ghi «mutating func» ngay trong protocol.

Protocol nhỏ, mỗi cái một việc, thì ghép lại dễ hơn một protocol to.`, book('protocols', 'Protocols')] }],
  quiz: [
    { q: 'Protocol ghi «var name: String { get }». Struct dùng «let name: String» được không?', a: ['Được', 'Không, phải là var', 'Không, phải là computed'], c: 0, w: 'Chỉ cần đọc được.' },
    { q: 'Struct không kế thừa được. Muốn nhiều struct cùng dùng chung một chỗ thì?', a: ['Đổi hết sang class', 'Cho cùng cam kết một protocol', 'Dùng Any'], c: 1, w: 'Đây là cách làm quen thuộc nhất trong Swift.' },
    { q: 'Qua «any Sellable» gọi được gì?', a: ['Mọi thứ của kiểu thật', 'Chỉ những gì Sellable khai báo', 'Không gì cả'], c: 1, w: 'Hộp che kiểu thật đi.' }]
},
{
  id: 'protocol-them', name: 'Protocol nâng cao', sum: 'Cài đặt sẵn, so sánh bằng, và giao việc cho người khác.',
  steps: [
    { t: 'Cài đặt sẵn cho mọi kiểu', s: 'Cài đặt sẵn', g: 'm', d: [`
Viết method trong **extension của protocol** thì mọi kiểu cam kết đều có sẵn. Kiểu nào muốn khác thì tự viết lại.`,
      swift({ run: '* Olong *\nBánh mới ra lò' })`
protocol Sellable {
    var name: String { get }
    func label() -> String
}
extension Sellable {
    func label() -> String { "* \(name) *" }
}
struct Tea: Sellable { let name = "Olong" }
struct Cake: Sellable {
    let name = "Bánh"
    func label() -> String { "\(name) mới ra lò" }
}
let items: [any Sellable] = [Tea(), Cake()]
for item in items { print(item.label()) }`, `
! Method có bản mẫu mà **không khai báo trong protocol** thì gọi qua «any Sellable» luôn chạy bản mẫu, bỏ qua bản riêng. Muốn viết lại được thì nhớ khai báo trong protocol, như dòng 3.`],
      v: ['tabs', { title: 'Bản nào chạy?', tabs: [
        { name: 'Tea', s: { i: 0 }, n: 'Không tự viết «label()» nên dùng bản mẫu.' },
        { name: 'Cake', s: { i: 1 }, n: 'Có bản riêng nên dùng bản riêng.' }] }] },
    { t: 'Equatable, Hashable, Comparable', s: 'So sánh', g: 'm', d: [`
Ba cam kết hay gặp nhất của thư viện chuẩn:

- **Equatable**: so được bằng «==».
- **Hashable**: cho vào Set, làm khoá Dictionary.
- **Comparable**: so được «<», nên «sorted()», «min()» dùng được.

Với struct và enum mà mọi phần bên trong đều đã cam kết, chỉ cần **ghi tên** là Swift tự viết giúp hai cái đầu. «Comparable» thì tự viết «<».`,
      swift({ run: 'true\n1\nM' })`
struct Size: Hashable, Comparable {   // Hashable gồm cả Equatable
    let name: String
    let ml: Int
    static func < (a: Size, b: Size) -> Bool { a.ml < b.ml }
}
let m = Size(name: "M", ml: 500)
let l = Size(name: "L", ml: 700)
print(m == Size(name: "M", ml: 500))
print(Set([m, m]).count)
print([l, m].sorted()[0].name)`],
      v: ['tabs', { title: 'So hai ly', tabs: [
        { name: 'm == m', s: { a: 'M, 500', op: '==', b: 'M, 500', r: 'true' }, n: 'Mọi property bằng nhau.' },
        { name: 'm == l', s: { a: 'M, 500', op: '==', b: 'L, 700', r: 'false' }, n: 'Chỉ cần một property khác.' },
        { name: 'm < l', s: { a: 'M, 500', op: '<', b: 'L, 700', r: 'true' }, n: 'Dùng luật bạn viết: so theo «ml». Có «<» là có luôn «>», «<=», «>=».' }] }] },
    { t: 'Delegate: giao việc cho người khác', s: 'Delegate', g: 'm', d: [`
**Delegate** là một object nhận lời báo từ object khác qua protocol. Người pha không cần biết ai đứng quầy, chỉ cần người đó biết nghe «didFinish». Thư viện của Apple dùng kiểu này rất nhiều.

Property «delegate» thường là «weak» để không tạo vòng giữ nhau, nên protocol phải ghi «: AnyObject».`, book('protocols#Delegation', 'Delegation', 'protocols#Protocol-Extensions', 'Protocol Extensions')],
      v: ['trace', { title: 'Pha xong thì báo', code: swift({ run: 'Pha Olong\nMời khách nhận Olong' })`
protocol BaristaDelegate: AnyObject {
    func didFinish(_ drink: String)
}
class Barista {
    weak var delegate: (any BaristaDelegate)?
    func brew(_ drink: String) {
        print("Pha \(drink)")
        delegate?.didFinish(drink)
    }
}
class Counter: BaristaDelegate {
    func didFinish(_ drink: String) {
        print("Mời khách nhận \(drink)")
    }
}
let barista = Barista()
let counter = Counter()
barista.delegate = counter
barista.brew("Olong")`, frames: [
        { l: [16, 17, 18], s: {}, n: 'Quầy nhận làm delegate của người pha.' },
        { l: [19, 7], s: { cup: 1 }, o: 'Pha Olong', n: 'Người pha làm việc của mình.' },
        { l: [8], s: { cup: 1, call: 'didFinish' }, n: 'Xong thì báo. Không có delegate thì «?.» bỏ qua.' },
        { l: [13], s: { cup: 1, call: 'didFinish', said: 1 }, o: 'Mời khách nhận Olong', n: 'Quầy quyết định làm gì với tin đó.' }] }] }],
  quiz: [
    { q: 'Bản mẫu của method đặt ở đâu?', a: ['Trong thân protocol', 'Trong extension của protocol', 'Trong class cha'], c: 1, w: 'Thân protocol chỉ khai báo, không có phần thân hàm.' },
    { q: 'Muốn làm khoá cho Dictionary, struct cần cam kết gì?', a: ['Comparable', 'Hashable', 'Sellable'], c: 1, w: 'Thường chỉ cần ghi tên, Swift tự viết phần còn lại.' },
    { q: 'Vì sao «delegate» thường là «weak»?', a: ['Để chạy nhanh', 'Để tránh hai bên giữ nhau', 'Vì protocol bắt buộc'], c: 1, w: 'Quầy thường giữ người pha, nên chiều ngược lại không nên giữ.' }]
},
{
  id: 'generics', name: 'Generics', sum: 'Viết một lần, dùng cho nhiều kiểu, vẫn được kiểm tra kiểu.',
  steps: [
    { t: 'Hàm dùng cho nhiều kiểu', s: 'Hàm generic', g: 'k', d: [`
Hai hàm giống hệt nhau, chỉ khác kiểu? Thay kiểu bằng một **tên tạm**, thường là «T». Mỗi lần gọi, Swift tự điền kiểu thật vào.`,
      swift({ run: '40\nOlong' })`
func larger<T: Comparable>(_ a: T, _ b: T) -> T {
    a > b ? a : b
}
print(larger(35, 40))
print(larger("Olong", "Dâu"))`, `
«T: Comparable» là **ràng buộc**: chỉ nhận kiểu nào so sánh được. Không có nó thì «a > b» báo lỗi, vì không phải kiểu nào cũng so được:`,
      swift({ bad: "conform to 'Comparable'" })`
func larger<T>(_ a: T, _ b: T) -> T {
    a > b ? a : b
}`],
      v: ['tabs', { title: 'T là gì?', tabs: [
        { name: 'số', s: { t: 'Int', in: [35, 40], r: 40 }, n: '«T» thành «Int» cho lời gọi này.' },
        { name: 'chuỗi', s: { t: 'String', in: ['Olong', 'Dâu'], r: 'Olong' }, n: '«T» thành «String», so theo thứ tự chữ.' },
        { name: 'lẫn lộn', s: { t: '?', in: [35, 'Dâu'], r: 'lỗi' }, n: 'Cả hai tham số phải cùng là một «T», nên không biên dịch được.' }] }] },
    { t: 'Kiểu generic', s: 'Kiểu generic', g: 'k', d: [`
Kiểu cũng có tham số kiểu. Bạn đã dùng từ đầu: «[Int]» là cách viết tắt của «Array<Int>», «Int?» là «Optional<Int>».

~ Kệ xếp ly chồng lên nhau: lấy ra cái đặt vào sau cùng. Kệ nào cũng làm việc y như vậy, dù xếp ly hay xếp đĩa.`],
      v: ['trace', { title: 'Chồng đồ', code: swift({ run: 'Optional("đĩa")\n1' })`
struct Stack<Element> {
    private var items: [Element] = []
    var count: Int { items.count }

    mutating func push(_ item: Element) { items.append(item) }
    mutating func pop() -> Element? { items.popLast() }
}
var shelf = Stack<String>()
shelf.push("ly")
shelf.push("đĩa")
print(shelf.pop() as Any)
print(shelf.count)`, frames: [
        { l: [8], s: { t: 'String', items: [] }, n: '«Element» được chốt là «String».' },
        { l: [9], s: { t: 'String', items: ['ly'] }, n: 'Bỏ vào một cái.' },
        { l: [10], s: { t: 'String', items: ['ly', 'đĩa'] }, n: '«shelf.push(5)» sẽ là lỗi biên dịch, vì 5 không phải «String».' },
        { l: [11, 6], s: { t: 'String', items: ['ly'], out: 'đĩa' }, o: 'Optional("đĩa")', n: 'Lấy cái trên cùng. Trả về đúng kiểu «String?», không phải ép.' },
        { l: [12], s: { t: 'String', items: ['ly'], out: 'đĩa' }, o: '1', n: 'Còn một.' }] }] },
    { t: 'Ràng buộc và where', s: 'where', g: 'm', d: [`
Ràng buộc nhiều hơn một điều thì đặt vào «where». Extension cũng có điều kiện được: chỉ thêm method khi phần tử thoả yêu cầu.`,
      swift({ run: '75\ntrue' })`
protocol Priced { var price: Int { get } }
struct Drink: Priced { let price: Int }

extension Array where Element: Priced {
    var total: Int { reduce(0) { $0 + $1.price } }
}
print([Drink(price: 35), Drink(price: 40)].total)

func sameFirst<A: Sequence, B: Sequence>(_ a: A, _ b: B) -> Bool
where A.Element == B.Element, A.Element: Equatable {
    a.first { _ in true } == b.first { _ in true }
}
print(sameFirst([1, 2], Set([1])))`, `
«[1, 2].total» không tồn tại, vì «Int» không phải «Priced». Người dùng mảng số không bị làm phiền.`],
      v: ['sorter', { title: 'Có dùng được không?', ask: 'Có gọi được không?', yes: 'Được', no: 'Không', items: [
        { txt: '«[Drink(price: 35)].total», với extension bên cạnh.', yes: true, why: '«Drink» là «Priced».' },
        { txt: '«["Olong"].total», với extension bên cạnh.', yes: false, why: '«String» không phải «Priced».' },
        { txt: '«Set([Drink(price: 35)])», với «Drink» như bên cạnh.', yes: false, why: '«Set» đòi «Element: Hashable», mà «Drink» chưa cam kết.' },
        { txt: '«["b", "a"].sorted()»', yes: true, why: '«sorted()» có khi «Element: Comparable», và «String» là vậy.' }] }] },
    { t: 'associatedtype: protocol có ô trống', s: 'associatedtype', g: 't', d: [`
Protocol không viết «<T>» sau tên để khai báo kiểu, mà dùng «associatedtype»: một ô trống để mỗi kiểu cam kết tự điền. Swift thường đoán được từ code của bạn.`,
      swift({ run: '2 Đào' })`
protocol Container {
    associatedtype Item
    var count: Int { get }
    subscript(i: Int) -> Item { get }
}
struct Menu: Container {
    let names = ["Olong", "Đào"]
    var count: Int { names.count }
    subscript(i: Int) -> String { names[i] }   // Item là String
}
func last<C: Container>(_ box: C) -> C.Item {
    box[box.count - 1]
}
print(Menu().count, last(Menu()))`, book('generics', 'Generics')],
      v: ['tabs', { title: 'Ai điền gì vào ô trống?', tabs: [
        { name: 'Menu', s: { k: 'Menu', t: 'String' }, n: 'Suy ra từ kiểu trả về của subscript.' },
        { name: 'PriceList', s: { k: 'PriceList', t: 'Int' }, n: 'Một kiểu khác, trả về «Int», thì ô trống là «Int».' }] }] }],
  quiz: [
    { q: 'Khác biệt giữa «Stack<Any>» và «Stack<String>»?', a: ['Không khác', 'Lấy ra từ Stack<String> biết chắc là String, không phải ép kiểu', 'Stack<Any> nhanh hơn'], c: 1, w: 'Generics giữ lại thông tin kiểu, «Any» thì làm mất.' },
    { q: '«<T: Hashable>» nghĩa là gì?', a: ['T phải là Hashable', 'T là một class tên Hashable', 'T mặc định là Hashable'], c: 0, w: 'Đó là ràng buộc.' },
    { q: '«Int?» thật ra là gì?', a: ['Con trỏ', 'Optional<Int>', 'Any'], c: 1, w: 'Một enum generic.' }]
},
{
  id: 'some-any', name: 'some và any', sum: 'Giấu kiểu thật đi, hoặc đóng hộp để chứa nhiều kiểu.',
  steps: [
    { t: 'some: một kiểu, nhưng không nói tên', s: 'some', g: 'k', d: [`
«-> some Sellable» nghĩa là: hàm trả về **một kiểu cụ thể, cố định**, chỉ là không nói tên. Người gọi biết nó làm được gì, trình biên dịch vẫn biết kiểu thật.

Nhờ vậy bạn đổi kiểu bên trong mà nơi gọi không phải sửa. SwiftUI dùng cách này ở khắp nơi: «some View».`,
      swift({ title: 'Hai nhánh hai kiểu', bad: 'do not have matching underlying types' })`
protocol Sellable {}
struct Tea: Sellable {}
struct Cake: Sellable {}
func pick(_ hot: Bool) -> some Sellable {
    if hot { return Tea() }
    return Cake()
}`, `
Dùng ở **tham số** thì «some» là cách viết gọn của generics: «func sell(_ item: some Sellable)» giống «func sell<T: Sellable>(_ item: T)».`] },
    { t: 'any: chiếc hộp chứa kiểu nào cũng được', s: 'any', g: 'k', d: [`
«any Sellable» là một chiếc hộp. Lúc chạy bên trong là gì cũng được, đổi cũng được. Đổi lại, mỗi lần dùng phải mở hộp, chậm hơn một chút, và trình biên dịch không biết hai hộp có cùng kiểu bên trong hay không.`,
      swift({ run: 'Trà\nBánh' })`
protocol Sellable { var name: String { get } }
struct Tea: Sellable { let name = "Trà" }
struct Cake: Sellable { let name = "Bánh" }

var today: any Sellable = Tea()
print(today.name)
today = Cake()        // đổi kiểu bên trong được
print(today.name)`],
      v: ['tabs', { title: 'Trong hộp có gì?', tabs: [
        { name: 'sáng', s: { i: 0, r: 'Tea' }, n: 'Sáng bán trà.' },
        { name: 'chiều', s: { i: 1, r: 'Cake' }, n: 'Chiều đổi sang bánh, vẫn là một biến. Với «some» thì không đổi kiểu được.' }] }] },
    { t: 'Chọn some hay any', s: 'Chọn loại nào', g: 't', d: [`
Bắt đầu bằng **some**. Chỉ đổi sang **any** khi thật sự cần chứa nhiều kiểu khác nhau trong một biến, một mảng.

<div class="wrap"><table class="stack"><thead><tr><th></th><th>some</th><th>any</th></tr></thead><tbody><tr><td>Kiểu bên trong</td><td>Một, cố định</td><td>Đổi được lúc chạy</td></tr><tr><td>Mảng lẫn nhiều kiểu</td><td>Không</td><td>Được</td></tr><tr><td>Tốc độ</td><td>Như kiểu thật</td><td>Thêm bước mở hộp</td></tr></tbody></table></div>`, book('opaquetypes', 'Opaque and Boxed Protocol Types')],
      v: ['decide', { title: 'some hay any?', nodes: {
        start: { q: 'Một mảng hay biến phải chứa nhiều kiểu khác nhau?', y: 'any1', n: 'b' }, any1: { r: 'any', d: '«[any Sellable]»' },
        b: { q: 'Là tham số của hàm?', y: 's1', n: 'c' }, s1: { r: 'some', d: '«func sell(_ item: some Sellable)»' },
        c: { q: 'Hàm trả về kiểu khác nhau tuỳ lúc chạy?', y: 'any2', n: 's2' }, any2: { r: 'any', d: 'Hoặc dùng enum nếu biết hết các khả năng.' }, s2: { r: 'some', d: 'Giấu tên kiểu mà không mất gì.' } } }] }],
  quiz: [
    { q: 'Hàm trả về «some Sellable» có trả về lúc thì Tea, lúc thì Cake được không?', a: ['Được', 'Không, phải luôn là một kiểu', 'Chỉ khi cả hai là class'], c: 1, w: 'Muốn vậy thì dùng «any».' },
    { q: 'Mảng chứa cả trà lẫn bánh viết thế nào?', a: ['[some Sellable]', '[any Sellable]', '[Sellable.Type]'], c: 1, w: 'Mỗi phần tử là một hộp riêng.' }]
},
{
  id: 'pham-vi', name: 'Access control', sum: 'Quyết định ai được nhìn thấy gì.',
  steps: [
    { t: 'Các mức nhìn thấy', s: 'Các mức', g: 'k', d: [`
**Module** là một app hoặc một thư viện, thứ bạn viết sau chữ «import». Mỗi khai báo có một mức, từ kín tới mở:

- «private»: trong khai báo đó, và extension của nó ở cùng tệp.
- «fileprivate»: trong cùng tệp.
- «internal»: trong cùng module. Đây là **mặc định**.
- «package»: trong cùng Swift package.
- «public»: module khác dùng được.
- «open»: như «public», và module khác còn kế thừa, override được.

Viết app thì chủ yếu dùng «private» và mặc định. «public» dành cho người viết thư viện.`],
      v: ['tabs', { title: 'Mở dần ra', tabs: [
        { name: 'private', s: { i: 3, n: 'trong kiểu' }, n: 'Chi tiết bên trong. Đổi thoải mái, không ai khác bị ảnh hưởng.' },
        { name: 'internal', s: { i: 2, n: 'cả app' }, n: 'Không ghi gì thì là mức này.' },
        { name: 'package', s: { i: 1, n: 'cả package' }, n: 'Khi package chia thành nhiều module cần dùng chung.' },
        { name: 'public', s: { i: 0, n: 'mọi nơi' }, n: 'Đã công khai thì khó rút lại, vì người khác đang dùng.' }] }] },
    { t: 'private(set): ai cũng đọc, mình tôi sửa', s: 'private(set)', g: 'm', d: [`
Để dữ liệu mở cho mọi người sửa thì sớm muộn cũng có chỗ sửa sai. «private(set)» cho đọc tự do, còn sửa thì phải đi qua method của bạn.`,
      swift({ title: 'Sửa thẳng từ bên ngoài', bad: "setter is inaccessible" })`
struct Till {
    private(set) var cash = 0
}
var till = Till()
till.cash = 999`, book('accesscontrol', 'Access Control')],
      v: ['trace', { title: 'Két tiền', at: 1, code: swift({ run: '35\n35' })`
struct Till {
    private(set) var cash = 0

    mutating func receive(_ amount: Int) {
        guard amount > 0 else { return }
        cash += amount
    }
}
var till = Till()
till.receive(35)
print(till.cash)
till.receive(-100)
print(till.cash)`, frames: [
        { l: [9], s: { w: 'tạo', cash: 0 }, n: 'Két trống.' },
        { l: [10, 6], s: { w: 'nhận 35', cash: 35 }, n: 'Đi qua method thì được.' },
        { l: [11], s: { w: 'đọc', cash: 35 }, o: '35', n: 'Đọc thì tự do.' },
        { l: [12, 5], s: { w: '-100', cash: 35, bad: 1 }, n: 'Số âm bị chặn ở **một** chỗ duy nhất.' },
        { l: [13], s: { w: 'đọc', cash: 35 }, o: '35', n: 'Két luôn hợp lệ.' }] }] }],
  quiz: [
    { q: 'Không ghi gì thì mức truy cập là?', a: ['private', 'internal', 'public'], c: 1, w: 'Dùng được trong cả module.' },
    { q: 'Khi nào cần «open» thay vì «public»?', a: ['Khi muốn module khác kế thừa class', 'Khi viết app', 'Khi dùng struct'], c: 0, w: '«public» chỉ cho dùng, «open» cho kế thừa.' },
    { q: 'Nên bắt đầu với mức nào cho chi tiết bên trong?', a: ['private, rồi mở ra khi cần', 'public cho chắc', 'open'], c: 0, w: 'Mở ra thì dễ, đóng lại thì khó.' }]
});
