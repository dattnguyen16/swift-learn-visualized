part('Protocol và generics',
{
  id: 'mo-rong', name: 'Extension và kiểu lồng nhau', sum: 'Thêm khả năng cho một kiểu có sẵn, và xếp những kiểu liên quan vào cùng một nơi.',
  steps: [
    { t: 'Thêm chức năng vào kiểu có sẵn', s: 'Extension', g: 'k', d: [`
Để in giá cho đẹp, bạn có thể viết một hàm «dong(35)». Hàm chạy tốt, nhưng người khác gõ «35.» rồi nhìn danh sách gợi ý thì không hề biết là có nó. Sẽ tiện hơn nhiều nếu khả năng đó nằm ngay trên «Int».

**Extension** cho phép bạn thêm method, computed property, «init» và subscript vào một kiểu, kể cả kiểu do người khác viết.`, swift({ run: '35 nghìn đồng\ntrue' })`
extension Int {
    var dong: String { "\(self) nghìn đồng" }
    func isBetween(_ low: Int, _ high: Int) -> Bool {
        (low...high).contains(self)
    }
}
print(35.dong)
print(35.isBetween(30, 40))`, `
Extension **không** thêm được stored property, cũng không viết lại được method đã có. Nếu cho thêm chỗ chứa dữ liệu, mọi giá trị thuộc kiểu đó sẽ phải to ra, kể cả những giá trị do code đã biên dịch từ trước tạo ra, nên Swift không thể cho phép.

! Những gì bạn thêm vào «Int» hay «String» sẽ hiện ra ở **mọi** con số, mọi chuỗi trong dự án. Vì vậy chỉ nên thêm điều gì có nghĩa với mọi giá trị.

Người viết Swift cũng hay dùng extension để chia một kiểu lớn thành từng nhóm nhỏ cho dễ đọc.`] },
    { t: 'Khai báo kiểu bên trong kiểu khác', s: 'Kiểu lồng nhau', g: 'm', d: [`
Có những kiểu chỉ có nghĩa khi đi cùng một kiểu khác, như size của đơn hàng. Bạn đặt luôn nó vào bên trong, vừa giữ được tên ngắn, vừa không sợ trùng: «Order.Size» và «Shirt.Size» là hai kiểu khác nhau.`, swift({ run: 'large' })`
struct Order {
    enum Size { case medium, large }
    enum Status { case waiting, ready }

    var size: Size
    var status = Status.waiting
}
let order = Order(size: .large)
let chosen: Order.Size = order.size
print(chosen)`, `
Bên trong «Order», bạn chỉ cần viết «Size». Ở bên ngoài thì phải viết đủ «Order.Size».

Bạn cũng sẽ gặp một mẹo quen thuộc là viết **enum không có case nào**, chỉ chứa «static let», để gom các hằng số lại, ví dụ «enum Config { static let maxCups = 20 }». Vì enum này không có case nên không ai lỡ tay tạo ra được một giá trị «Config».`, book('extensions', 'Extensions', 'nestedtypes', 'Nested Types')] }],
  quiz: [
    { q: 'Extension **không** thêm được gì?', a: ['Method', 'Computed property', 'Stored property'], c: 2, w: 'Kích thước của một kiểu trong bộ nhớ là cố định, nên không thêm chỗ chứa vào được.' },
    { q: 'Vì sao đặt «enum Size» trong «struct Order»?', a: ['Để tên ngắn mà vẫn rõ là của «Order»', 'Để «Order» chạy nhanh hơn khi dùng tới size', 'Để không nơi nào khác dùng được «Size»'], c: 0, w: 'Code ở nơi khác vẫn dùng được, chỉ cần viết «Order.Size».' },
    { q: 'Muốn mọi «Int» nhớ thêm “đơn vị tiền” của nó. Viết extension được không?', a: ['Không, nên tạo struct «Money» chứa số và đơn vị', 'Được, thêm «var unit = "đồng"» vào extension là xong', 'Được, nhưng phải ghi «static» trước «var unit»'], c: 0, w: 'Extension không thêm được stored property, nên muốn lưu thêm dữ liệu thì phải có một kiểu mới. Còn «static» chỉ cho một giá trị dùng chung cho mọi «Int».' }]
},
{
  id: 'protocol', name: 'Protocol', sum: 'Ghi ra những gì một kiểu phải có, để nhiều kiểu khác nhau dùng được ở cùng một nơi.',
  steps: [
    { t: 'Protocol ghi ra những gì một kiểu phải có', s: 'Protocol là gì', g: 'k', d: [`
Quầy của tiệm bán trà, bánh, và cả ống hút. Ba món này chẳng họ hàng gì với nhau, nên bắt chúng chung một lớp cha thì rất gượng. Chúng chỉ giống nhau ở chỗ đều **bán được**, tức là đều có tên và có giá.

**Protocol** ghi ra những gì một kiểu phải có, còn làm thế nào thì tuỳ từng kiểu. Khi một kiểu ghi tên protocol sau dấu hai chấm và có đủ những gì được yêu cầu, ta nói kiểu đó **tuân theo** (conform) protocol. Struct, class và enum đều làm được, và mỗi kiểu có thể tuân theo nhiều protocol cùng lúc.

Với property, protocol nói rõ cần tới mức nào:

- «{ get }» nghĩa là chỉ cần đọc được, nên dùng «let» hay computed property đều được.
- «{ get set }» nghĩa là phải sửa được nữa.`, swift({ run: 'Olong 35\nBánh 30' })`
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
~ Muốn bán ở quầy thì phải có tên và có giá. Có đủ hai điều đó thì quầy nhận, dù đó là trà hay bánh.

Nếu kiểu của bạn còn thiếu một mục mà protocol yêu cầu, trình biên dịch sẽ báo lỗi:`, swift({ bad: "does not conform to protocol 'Sellable'" })`
protocol Sellable { var price: Int { get } }
struct Straw: Sellable {}`, `
Nếu đã biết interface của Java hay TypeScript thì bạn sẽ thấy rất quen. Protocol của Swift còn kèm được cả code dùng chung cho mọi kiểu tuân theo nó, bạn sẽ học ở chương 23.`] },
    { t: 'Dùng protocol làm kiểu', s: 'any Sellable', g: 'k', d: [`
Tiệm muốn có **một** danh sách gồm cả trà lẫn bánh để tính tiền một lượt. «[Drink]» thì không chứa được bánh, mà «[Any]» thì không hỏi được giá.

Bạn dùng «any Sellable» làm kiểu của phần tử. Nó giống một chiếc hộp đựng được **bất kỳ** kiểu nào tuân theo «Sellable», và dù bên trong là gì thì bạn cũng hỏi được «price».`, swift({ run: '65' })`
protocol Sellable { var price: Int { get } }
struct Drink: Sellable { let price: Int }
struct Cake: Sellable { let slices: Int; var price: Int { slices * 15 } }

let items: [any Sellable] = [Drink(price: 35), Cake(slices: 2)]
var total = 0
for item in items { total += item.price }
print(total)`, `
Sau này tiệm bán thêm nước suối, bạn chỉ cần viết một struct mới tuân theo «Sellable», còn vòng lặp tính tiền thì giữ nguyên không sửa chữ nào.

Khi làm việc qua chiếc hộp này, bạn chỉ dùng được những gì protocol có ghi. Muốn lấy phần riêng của từng kiểu thì phải ép kiểu bằng «as?».`],
      v: ['tabs', { title: 'Cùng hỏi giá', tabs: [
        { name: 'Drink', s: { i: 0, r: 35 }, n: 'Giá được lưu sẵn.' },
        { name: 'Cake', s: { i: 1, r: 30 }, n: 'Giá của món này được tính từ số miếng, nhưng vòng lặp không cần biết điều đó.' }] }] },
    { t: 'Ghép và kế thừa protocol', s: 'Ghép protocol', g: 'm', d: [`
Các protocol ghép được với nhau theo vài cách:

- «A & B» đòi một kiểu phải tuân theo cả hai.
- «protocol C: A, B» tạo ra một protocol mới gồm mọi yêu cầu của A và B, cộng thêm phần riêng của C.
- «protocol X: AnyObject» chỉ cho class tuân theo.`, swift({ run: 'Olong giá 35' })`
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
Vì vậy bạn nên viết protocol nhỏ, mỗi protocol lo một việc, rồi ghép lại khi cần. Đây cũng là điểm protocol linh hoạt hơn kế thừa. Mỗi lớp chỉ có một lớp cha và phải nhận cả dữ liệu của lớp đó, còn protocol thì một kiểu tuân theo bao nhiêu cũng được.

Ngoài property và method, protocol còn đòi được cả «init» và «static». Nếu một method cần sửa chính struct đó, bạn phải ghi «mutating func» ngay trong protocol.`, book('protocols', 'Protocols')] }],
  quiz: [
    { q: 'Protocol ghi «var name: String { get }». Struct dùng «let name: String» được không?', a: ['Được', 'Không, phải là var', 'Không, phải là computed'], c: 0, w: 'Protocol chỉ yêu cầu đọc được, mà «let» thì đọc được.' },
    { q: 'Struct không kế thừa được. Vậy muốn nhiều struct dùng được ở cùng một nơi thì làm sao?', a: ['Cho chúng cùng tuân theo một protocol', 'Đổi hết sang class rồi dùng chung một lớp cha', 'Để mọi biến kiểu «Any» rồi ép kiểu khi dùng'], c: 0, w: 'Trong Swift, đây là cách làm quen thuộc nhất.' },
    { q: 'Qua «any Sellable» gọi được gì?', a: ['Những gì «Sellable» có khai báo', 'Mọi property của kiểu thật bên trong', 'Không gọi được gì nếu chưa ép kiểu'], c: 0, w: 'Khi đã nằm trong hộp, kiểu thật bị che đi và Swift chỉ còn biết những gì protocol có ghi.' },
    { q: 'Hàm tính tiền chỉ cần «price». Tham số nên có kiểu gì?', a: ['«Drink», vì hiện giờ chỉ bán trà', 'Một protocol chỉ có «price»', '«Any», cho chắc'], c: 1, w: 'Hàm chỉ đòi đúng phần nó cần thì món nào có giá cũng dùng được. Khi viết test, bạn còn đưa vào được một món giả.' }]
},
{
  id: 'protocol-them', name: 'Protocol nâng cao', sum: 'Viết sẵn method cho cả nhóm, so sánh hai giá trị, báo tin qua delegate, đọc JSON, và những protocol có sẵn hay gặp.',
  steps: [
    { t: 'Viết sẵn method cho mọi kiểu theo protocol', s: 'Method viết sẵn', g: 'm', d: [`
Giả sử mười món cùng tuân theo «Sellable», và chín món trong đó in nhãn y như nhau. Chẳng ai muốn chép hàm «label()» chín lần.

Thay vào đó, bạn viết method trong **extension của protocol**. Mọi kiểu tuân theo protocol đều có sẵn method này, và kiểu nào muốn làm khác thì tự viết lại.`, swift({ run: '* Olong *\nBánh mới ra lò' })`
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
! Nếu bạn viết method mẫu mà **không khai báo nó trong protocol**, thì khi gọi qua «any Sellable» Swift luôn chạy bản mẫu và bỏ qua bản riêng của từng kiểu. Muốn viết lại được thì nhớ khai báo trong protocol, như ở dòng 3.

Chuyện này xảy ra vì khi mở chiếc hộp «any», Swift tra một bảng chỉ gồm những mục mà protocol đã khai báo. Method không có trong bảng thì Swift không biết là kiểu đó có bản riêng.`],
      v: ['tabs', { title: 'Bản nào chạy?', tabs: [
        { name: 'Tea', s: { i: 0 }, n: 'Kiểu này không tự viết «label()» nên dùng bản mẫu.' },
        { name: 'Cake', s: { i: 1 }, n: 'Kiểu này có bản riêng nên Swift chạy bản riêng.' }] }] },
    { t: 'Cho phép so sánh, sắp xếp và làm khoá', s: 'So sánh', g: 'm', d: [`
Bạn vừa viết xong «struct Size», thử so hai size bằng «==» thì bị báo lỗi, bỏ vào Set cũng lỗi, mà gọi «sorted()» cũng lỗi. Swift không tự cho phép những việc đó, bạn phải nói ra bằng cách cho kiểu của mình tuân theo ba protocol có sẵn:

- **Equatable** cho phép so sánh bằng «==».
- **Hashable** cho phép bỏ vào Set và làm khoá của Dictionary.
- **Comparable** cho phép so «<», và nhờ đó dùng được «sorted()», «min()».

Nếu mọi property của struct đều thuộc kiểu đã «Hashable», như «String» hay «Int», bạn chỉ cần **ghi tên** là Swift tự viết giúp hai protocol đầu. Enum cũng vậy. Riêng «Comparable» thì bạn phải tự viết «<», vì Swift không biết bạn muốn xếp theo tiêu chí nào.`, swift({ run: 'true\n1\nM' })`
struct Size: Hashable, Comparable {   // Hashable gồm cả Equatable
    let name: String
    let ml: Int
    static func < (a: Size, b: Size) -> Bool { a.ml < b.ml }
}
let m = Size(name: "M", ml: 500)
let l = Size(name: "L", ml: 700)
print(m == Size(name: "M", ml: 500))
print(Set([m, m]).count)
print([l, m].sorted()[0].name)`, `
! Với class, bạn phải tự viết cả «==» lẫn «hash(into:)». Hai object bằng nhau theo «==» thì bắt buộc phải cho ra cùng một hash, nếu không Set và Dictionary sẽ không tìm thấy chúng.`],
      v: ['tabs', { title: 'So hai ly', tabs: [
        { name: 'm == m', s: { a: 'M, 500', op: '==', b: 'M, 500', r: 'true' }, n: 'Mọi property bằng nhau.' },
        { name: 'm == l', s: { a: 'M, 500', op: '==', b: 'L, 700', r: 'false' }, n: 'Chỉ cần một property khác.' },
        { name: 'm < l', s: { a: 'M, 500', op: '<', b: 'L, 700', r: 'true' }, n: 'Swift dùng quy tắc bạn viết, tức là so theo «ml». Có «<» rồi thì tự có luôn «>», «<=», «>=».' }] }] },
    { t: 'Báo tin cho object khác qua delegate', s: 'Delegate', g: 'm', d: [`
**Delegate** là một object nhận lời báo từ object khác thông qua một protocol. Trong ví dụ của bước này, người pha không cần biết ai đang đứng quầy, chỉ cần người đó biết nghe «didFinish». Thư viện của Apple dùng kiểu này rất nhiều.

Property «delegate» thường được khai báo «weak» để hai object không giữ nhau thành vòng. Vì chỉ class mới dùng được «weak», protocol phải ghi thêm «: AnyObject».

Closure cũng báo lại được, như «onReady» ở chương 19. Nếu chỉ có **một** việc cần báo thì closure gọn hơn. Còn nếu có **nhiều** việc cùng báo về một nơi, như lúc bắt đầu, đang chạy, xong và hỏng, thì gom chúng vào một delegate dễ quản lý hơn.`, book('protocols#Delegation', 'Delegation', 'protocols#Protocol-Extensions', 'Protocol Extensions')],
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
        { l: [8], s: { cup: 1, call: 'didFinish' }, n: 'Pha xong thì báo. Nếu không có delegate, «?.» bỏ qua lời gọi này.' },
        { l: [13], s: { cup: 1, call: 'didFinish', said: 1 }, o: 'Mời khách nhận Olong', n: 'Nhận tin rồi làm gì tiếp là việc của quầy.' }] }] },
    { t: 'Đọc và ghi JSON với Codable', s: 'Codable', g: 'm', d: [`
Dữ liệu từ server gần như lúc nào cũng tới dưới dạng **JSON**, về bản chất chỉ là một đoạn chữ. Bạn có thể tự dò từng khoá rồi ép kiểu bằng «as?», nhưng code sẽ rất dài, và lỡ gõ sai tên một khoá thì cũng chẳng ai báo.

**Codable** lo việc đó giúp bạn. Các kiểu có sẵn như «String», «Int», «Date» và mảng của chúng đều đã «Codable». Struct nào chỉ gồm những kiểu như vậy thì bạn chỉ cần **ghi tên** «Codable» vào, Swift sẽ tự viết phần đọc và ghi, lấy luôn tên property làm tên khoá.`, swift({ run: 'Olong 35' })`
import Foundation

struct Drink: Codable {
    let name: String
    let price: Int
    var note: String?      // có thể thiếu
}
let json = #"{"name": "Olong", "price": 35}"#
let data = Data(json.utf8)
let drink = try JSONDecoder().decode(Drink.self, from: data)
print(drink.name, drink.price)`, `
Có hai phần trông lạ ở gần cuối. «Drink.self» là cách đưa **chính kiểu** «Drink» vào hàm, để «decode» biết phải tạo ra kiểu gì. Còn «Data» là một dãy byte. Dữ liệu tải từ mạng về vốn đã là «Data», riêng ví dụ này bắt đầu từ một chuỗi nên phải đổi trước.

Chiều ngược lại, từ struct ra JSON, bạn dùng «JSONEncoder().encode(drink)».

Khoá nào có lúc thiếu thì bạn khai báo property là **optional**, như «note» ở trên. Viết «var note = ""» thì chưa đủ, vì Swift vẫn đòi JSON phải có khoá đó.

! Khi JSON thiếu khoá hoặc sai kiểu, «decode» **ném lỗi** và nói rõ khoá nào có vấn đề, chẳng hạn «Key 'price' not found». Dùng «try?» ở đây là bạn vứt đi đúng thông tin mình cần nhất.

<p>Tài liệu của Apple: <a href="https://developer.apple.com/documentation/foundation/encoding-and-decoding-custom-types">Encoding and Decoding Custom Types</a></p>`],
      v: ['sorter', { title: 'Đọc thành Drink được không?', ask: 'decode(Drink.self, …) với đoạn JSON này?', yes: 'Đọc được', no: 'Ném lỗi', items: [
        { txt: '«{"name": "Đào", "price": 40, "hot": true}»', yes: true, why: 'Khoá thừa bị bỏ qua, nên server có thêm trường mới thì app cũ vẫn chạy.' },
        { txt: '«{"name": "Đào"}»', yes: false, why: 'JSON thiếu «price», mà «price» thì không phải optional.' },
        { txt: '«{"name": "Đào", "price": "40"}»', yes: false, why: '«"40"» là một chuỗi, và Swift không tự đổi chuỗi thành số.' },
        { txt: '«{"name": "Đào", "price": 40, "note": null}»', yes: true, why: '«null» của JSON trở thành «nil».' }] }] },
    { t: 'Đọc JSON có tên khoá khác tên property', s: 'CodingKeys', g: 'm', d: [`
Server của tiệm gửi về hai khoá «ten_mon» và «sold_at», còn trong code bạn muốn dùng «name» và «soldAt». Đặt tên property theo server thì đọc được ngay, nhưng những cái tên đó sẽ lan ra khắp dự án.

Có hai cách để giữ tên của riêng bạn:

- Nếu chỉ khác kiểu viết, như «sold_at» với «soldAt», bạn đặt «decoder.keyDecodingStrategy = .convertFromSnakeCase» một lần cho mọi khoá.
- Nếu tên khác hẳn, bạn viết thêm enum «CodingKeys» bên trong struct. Mỗi case ứng với một property, còn raw value là tên khoá trong JSON.`, swift({ run: 'Olong 2026-12-25T08:30:00Z' })`
import Foundation

struct Drink: Codable {
    let name: String
    let soldAt: Date

    enum CodingKeys: String, CodingKey {
        case name = "ten_mon"
        case soldAt = "sold_at"
    }
}
let json = #"{"ten_mon": "Olong","#
    + #""sold_at": "2026-12-25T08:30:00Z"}"#
let decoder = JSONDecoder()
decoder.dateDecodingStrategy = .iso8601
let drink = try decoder.decode(
    Drink.self, from: Data(json.utf8))
print(drink.name, drink.soldAt.formatted(.iso8601))`, `
Đã viết «CodingKeys» thì bạn phải kể ra **mọi** property cần đọc, kể cả những property trùng tên với khoá.

! JSON không có kiểu ngày tháng, nên bạn phải nói cho decoder biết server viết ngày theo dạng nào. «.iso8601» là dạng hay gặp nhất. Nếu quên dòng đó thì «decode» ném lỗi, vì mặc định nó chờ một con số chứ không phải một chuỗi.

Có khi JSON lồng nhau nhiều tầng, khác hẳn struct bạn muốn dùng trong app. Lúc đó đừng cố ép cả hai vào làm một. Bạn viết một struct giống hệt JSON để đọc, rồi đổi nó sang struct của app.`],
      v: ['tabs', { title: 'Khoá nào tìm được property của nó?', tabs: [
        { name: 'không làm gì', s: { k: 'mặc định', r: ['—', '—'] }, n: 'Swift tìm đúng tên «name» và «soldAt» trong JSON. Cả hai đều không có nên «decode» ném lỗi.' },
        { name: 'convertFromSnakeCase', s: { k: 'đổi kiểu viết', r: ['tenMon?', 'soldAt'] }, n: '«sold_at» thành «soldAt» nên khớp. Còn «ten_mon» thành «tenMon», mà struct không có property nào tên như vậy.' },
        { name: 'CodingKeys', s: { k: 'tự ghi ra', r: ['name', 'soldAt'] }, n: 'Bạn nói rõ khoá nào ứng với property nào, nên cả hai đều khớp.' }] }] },
    { t: 'Những protocol có sẵn hay gặp', s: 'Protocol có sẵn', g: 't', d: [`
Thư viện của Swift và Apple có sẵn rất nhiều protocol. Khi kiểu của bạn tuân theo một protocol trong bảng này, những hàm viết cho protocol đó đều dùng được với kiểu của bạn.`,
`<div>${table('Protocol|Tuân theo thì được gì', [['«Identifiable»', 'Mỗi giá trị có một «id» riêng. SwiftUI dựa vào đó để biết dòng nào là dòng nào trong danh sách'], ['«CustomStringConvertible»', 'Tự quyết định «print» và «\\(…)» in ra gì, qua property «description»'], ['«CaseIterable»', 'Enum có thêm «allCases», một mảng gồm mọi case'], ['«Error», «LocalizedError»', 'Ném được bằng «throw», và có câu báo lỗi cho người dùng'], ['«Codable»', 'Đọc và ghi JSON'], ['«Sequence»', 'Chạy được trong «for-in», bạn sẽ viết ở chương 24'], ['«Sendable»', 'Được phép đưa sang việc đang chạy song song, bạn sẽ gặp ở chương 29']])}</div>`, `
Hai protocol đầu thường đi cùng nhau trong một app, vì đơn hàng nào cũng cần mã riêng, và lúc tìm lỗi thì ai cũng muốn nhìn dòng «print» là hiểu ngay:`, swift({ run: 'Đơn 7: Olong\n[Đơn 7: Olong]' })`
struct Order: Identifiable, CustomStringConvertible {
    let id: Int
    let name: String
    var description: String { "Đơn \(id): \(name)" }
}
let orders = [Order(id: 7, name: "Olong")]
print(orders[0])
print(orders)`, `
Nếu bỏ «CustomStringConvertible» đi, «print» vẫn chạy và in ra «Order(id: 7, name: "Olong")». Với struct lớn, dòng đó dài và khó đọc hơn nhiều.`, book('protocols', 'Protocols')],
      v: ['tabs', { title: 'Protocol đòi gì, đổi lại bạn được gì?', tabs: [
        { name: 'Identifiable', s: { a: 'id', b: 'ForEach(orders)' }, n: 'Bạn chỉ cần có property «id», rồi đưa thẳng mảng vào «ForEach» hay «List» của SwiftUI.' },
        { name: 'CustomStringConvertible', s: { a: 'description', b: 'print(order)' }, n: 'Bạn viết «description», và mọi nơi in giá trị này ra đều dùng nó.' },
        { name: 'Hashable', s: { a: 'chỉ cần ghi tên', b: 'Set([order])' }, n: 'Swift viết giúp, miễn là mọi property đều đã «Hashable».' },
        { name: 'Comparable', s: { a: 'toán tử <', b: 'orders.sorted()' }, n: 'Bạn viết «<», còn «sorted()», «min()» và «max()» thì có sẵn.' }] }] }],
  quiz: [
    { q: 'JSON có khoá «ten_mon», struct có property «name». Bạn đặt «convertFromSnakeCase» mà «decode» vẫn báo thiếu khoá. Vì sao?', a: ['«ten_mon» được đổi thành «tenMon», không phải «name»', 'Vì JSON không dùng được tiếng Việt', 'Vì «name» phải là optional'], c: 0, w: 'Lựa chọn đó chỉ đổi kiểu viết chứ không biết dịch. Bạn viết «CodingKeys» với «case name = "ten_mon"» là khớp.' },
    { q: 'Muốn làm khoá cho Dictionary, struct cần tuân theo protocol nào?', a: ['Comparable', 'Hashable', 'Sellable'], c: 1, w: 'Thường thì bạn chỉ cần ghi tên, phần còn lại Swift tự viết.' },
    { q: 'Vì sao «delegate» thường là «weak»?', a: ['Để hai object không giữ nhau mãi', 'Để gọi sang delegate nhanh hơn một chút', 'Vì property kiểu protocol thì phải «weak»'], c: 0, w: 'Quầy thường đã giữ người pha, nên chiều ngược lại không được giữ nữa.' },
    { q: 'Struct «Order» có một property kiểu «Customer», và «Customer» chưa tuân theo protocol nào. Ghi «struct Order: Hashable» thì sao?', a: ['Lỗi biên dịch, vì «Customer» chưa «Hashable»', 'Chạy được, Swift chỉ bỏ qua property «customer»', 'Biên dịch được, nhưng crash khi bỏ vào «Set»'], c: 0, w: 'Swift chỉ viết giúp khi **mọi** property đều đã «Hashable». Bạn ghi «Hashable» cho «Customer» trước là xong.' },
    { q: 'App đang chạy tốt, server đổi «price» thành chuỗi «"35"». Chuyện gì xảy ra với «decode»?', a: ['Ném lỗi và chỉ rõ khoá «price» sai kiểu', 'Tự đổi chuỗi «"35"» thành số 35 rồi chạy tiếp', 'Đặt «price» bằng 0 vì không đọc được số'], c: 0, w: '«decode» không đoán giúp bạn mà coi sai kiểu là lỗi. Nhờ vậy bạn biết ngay là server vừa đổi dữ liệu.' }]
},
{
  id: 'generics', name: 'Generics', sum: 'Viết một lần, dùng cho nhiều kiểu mà vẫn được kiểm tra kiểu, và cho kiểu của bạn chạy được trong for-in.',
  steps: [
    { t: 'Viết một hàm dùng cho nhiều kiểu', s: 'Hàm generic', g: 'k', d: [`
Bạn có hai hàm giống hệt nhau, chỉ khác kiểu dữ liệu. Gộp lại bằng «Any» thì được, nhưng kết quả trả về cũng thành «Any», nên bạn phải ép kiểu lại, mà lỡ đem số so với chữ thì cũng không ai cản.

**Generics** cho bạn viết một lần mà vẫn giữ được phần kiểm tra kiểu. Bạn thay kiểu cụ thể bằng một **tên tạm**, thường là «T», rồi mỗi lần gọi hàm Swift tự điền kiểu thật vào đó.`, swift({ run: '40\nOlong' })`
func larger<T: Comparable>(_ a: T, _ b: T) -> T {
    a > b ? a : b
}
print(larger(35, 40))
print(larger("Olong", "Dâu"))`, `
Phần «T: Comparable» là một **ràng buộc**, nghĩa là chỉ nhận những kiểu so sánh được. Nếu bỏ nó đi, «a > b» sẽ bị báo lỗi, vì đâu phải kiểu nào cũng so sánh được:`, swift({ bad: "conform to 'Comparable'" })`
func larger<T>(_ a: T, _ b: T) -> T {
    a > b ? a : b
}`],
      v: ['tabs', { title: 'T là gì?', tabs: [
        { name: 'số', s: { t: 'Int', in: [35, 40], r: 40 }, n: 'Trong lời gọi này, «T» là «Int».' },
        { name: 'chuỗi', s: { t: 'String', in: ['Olong', 'Dâu'], r: 'Olong' }, n: '«T» là «String», nên so theo thứ tự chữ cái.' },
        { name: 'lẫn lộn', s: { t: '?', in: [35, 'Dâu'], r: 'lỗi' }, n: 'Cả hai tham số phải cùng một kiểu «T», nên đoạn này không biên dịch được.' }] }] },
    { t: 'Tạo một kiểu generic', s: 'Kiểu generic', g: 'k', d: [`
Không chỉ hàm, kiểu cũng nhận được tham số kiểu, và bạn đã dùng chúng ngay từ đầu khoá: «[Int]» là cách viết tắt của «Array<Int>», còn «Int?» là «Optional<Int>».

~ Một chồng ly thì lúc nào cũng lấy ra chiếc đặt vào sau cùng. Chồng đĩa cũng làm việc y như vậy, nên bạn chỉ cần mô tả cách xếp chồng một lần.

Tên tạm nên nói lên được vai trò của nó: «Element» cho phần tử được chứa, «Key» và «Value» cho khoá và giá trị. Chỉ khi thật sự không có gì để nói thì bạn mới dùng «T».`],
      v: ['trace', { title: 'Đặt vào rồi lấy ra', code: swift({ run: 'Optional("đĩa")\n1' })`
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
        { l: [9], s: { t: 'String', items: ['ly'] }, n: 'Đặt chiếc ly vào.' },
        { l: [10], s: { t: 'String', items: ['ly', 'đĩa'] }, n: 'Viết «shelf.push(5)» sẽ bị lỗi biên dịch, vì 5 không phải «String».' },
        { l: [11, 6], s: { t: 'String', items: ['ly'], out: 'đĩa' }, o: 'Optional("đĩa")', n: 'Lấy chiếc trên cùng ra. Kết quả có đúng kiểu «String?», không phải ép gì cả.' },
        { l: [12], s: { t: 'String', items: ['ly'], out: 'đĩa' }, o: '1', n: 'Trong chồng còn một chiếc.' }] }] },
    { t: 'Đặt điều kiện cho kiểu bằng where', s: 'where', g: 'm', d: [`
Bạn muốn mọi mảng đồ uống có thêm «total» để cộng tiền. Viết vào extension của «Array» thì mảng chuỗi, mảng ngày tháng cũng có «total» theo, mà những mảng đó thì cộng tiền thế nào được.

Mệnh đề «where» đặt điều kiện cho extension, nên property mới chỉ có ở những mảng mà phần tử thoả điều kiện:`, swift({ run: '75' })`
protocol Priced { var price: Int { get } }
struct Drink: Priced { let price: Int }

extension Array where Element: Priced {
    var total: Int { reduce(0) { $0 + $1.price } }
}
print([Drink(price: 35), Drink(price: 40)].total)`, `
Ở đây «[1, 2].total» không tồn tại, vì «Int» không phải «Priced». Người dùng mảng số sẽ không thấy một property chẳng liên quan gì tới mình.

Việc tuân theo protocol cũng có thể kèm điều kiện. Hai chồng ly chỉ so được với nhau khi từng phần tử so được với nhau:`, swift({ run: 'true' })`
struct Stack<Element> {
    var items: [Element] = []
}
extension Stack: Equatable where Element: Equatable {}

print(Stack(items: ["M", "L"]) == Stack(items: ["M", "L"]))`, `
«Array» cũng được viết y như vậy, nên «[1, 2] == [1, 2]» chạy được, còn hai mảng closure thì không so với nhau được.`],
      v: ['sorter', { title: 'Có dùng được không?', ask: 'Có gọi được không?', yes: 'Được', no: 'Không', items: [
        { txt: '«[Drink(price: 35)].total», với extension trong bài.', yes: true, why: '«Drink» là «Priced».' },
        { txt: '«["Olong"].total», với extension trong bài.', yes: false, why: '«String» không phải «Priced».' },
        { txt: '«Set([Drink(price: 35)])», với «Drink» như trong bài.', yes: false, why: '«Set» đòi «Element: Hashable», mà «Drink» thì chưa «Hashable».' },
        { txt: '«["b", "a"].sorted()»', yes: true, why: '«sorted()» dùng được khi «Element: Comparable», và «String» đáp ứng điều đó.' }] }] },
    { t: 'Để trống một kiểu trong protocol', s: 'associatedtype', g: 'k', d: [`
Giả sử bạn viết protocol «Container» cho mọi loại hộp chứa. Nó phải nói được “lấy ra một phần tử”, nhưng phần tử thuộc kiểu gì thì tuỳ từng hộp. Ghi «Any» thì mất kiểu, còn ghi «String» thì chỉ dùng được cho chuỗi.

Với protocol, bạn không viết «<T>» sau tên mà dùng «associatedtype». Đây là một ô trống, và mỗi kiểu khi tuân theo protocol sẽ tự điền vào. Thường thì Swift nhìn code của bạn là đoán được phải điền gì.`, swift({ run: '2 Đào' })`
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
print(Menu().count, last(Menu()))`, `
Bạn vẫn dùng những protocol như vậy từ đầu khoá tới giờ. «Array», «Set», «Dictionary» và «String» đều tuân theo «Collection», và mỗi kiểu điền vào ô «Element» một kiểu khác nhau. Với «String» thì ô đó là «Character», nên duyệt một chuỗi sẽ ra từng chữ cái.`],
      v: ['tabs', { title: 'Item là kiểu gì?', tabs: [
        { name: 'Menu', s: { k: 'Menu', t: 'String' }, n: 'Swift suy ra từ kiểu trả về của subscript.' },
        { name: 'PriceList', s: { k: 'PriceList', t: 'Int' }, n: 'Nếu một kiểu khác trả về «Int» thì ô trống là «Int».' }] }] },
    { t: 'Cho kiểu của bạn chạy được trong for-in', s: 'Sequence', g: 'm', d: [`
Thực đơn của tiệm gồm hai mảng, một mảng nước và một mảng bánh. Nơi nào muốn duyệt hết thực đơn cũng phải viết hai vòng lặp, và lỡ sau này thêm mảng thứ ba thì phải sửa ở mọi nơi. Bạn muốn viết gọn là «for name in menu».

Kiểu nào tuân theo protocol «Sequence» thì chạy được trong «for-in». «Sequence» chỉ đòi một hàm là «makeIterator()», trả về một **iterator**, tức là một giá trị biết đưa ra từng phần tử một mỗi lần được hỏi.

Bên dưới, Swift gọi «makeIterator()» đúng một lần, rồi gọi «next()» của iterator lặp đi lặp lại cho tới khi nhận được «nil». Vì vậy bạn dùng lại iterator có sẵn của mảng là đủ, không cần tự viết.

~ Nhân viên cầm khay nước đi mời khách, cứ có người hỏi thì đưa ra một ly. Khay hết ly thì nhân viên nói “hết rồi”, và không ai hỏi thêm nữa.

Tuân theo «Sequence» xong, bạn có luôn «map», «filter», «contains», «sorted» và nhiều method khác, vì chúng đều được viết sẵn dựa trên «makeIterator()». Nếu cần thêm «count» và lấy phần tử theo vị trí thì bạn dùng protocol «Collection», đòi nhiều hơn một chút.`],
      v: ['trace', { title: 'Vòng lặp hỏi từng món một', code: swift({ run: 'Olong\nFlan\ntrue' })`
struct Menu: Sequence {
    let drinks = ["Olong"]
    let cakes = ["Flan"]

    func makeIterator() -> [String].Iterator {
        (drinks + cakes).makeIterator()
    }
}
let menu = Menu()
for name in menu {
    print(name)
}
print(menu.contains("Flan"))`, frames: [
        { l: [9, 5, 6], s: { r: 'makeIterator()' }, n: 'Vòng lặp xin một iterator, đúng một lần.' },
        { l: [9, 10], s: { r: 'next()', x: 'Olong' }, o: 'Olong', n: '«next()» đưa ra phần tử đầu tiên.' },
        { l: [9, 10], s: { r: 'next()', x: 'Flan' }, o: 'Flan', n: 'Lần sau thì tới phần tử kế tiếp, nằm ở mảng thứ hai.' },
        { l: [9], s: { r: 'next()', x: 'nil' }, n: '«next()» trả về «nil» nên vòng lặp dừng.' },
        { l: [12], s: { r: 'contains', x: 'true' }, o: 'true', n: '«contains» cũng duyệt theo cách đó, và bạn không phải viết nó.' }] }] },
    { t: 'Viết hàm nhận mọi loại danh sách số', s: 'Sequence<Int>', g: 'm', d: [`
Hàm «total(_ prices: [Int])» chỉ nhận mảng. Có một «Set» giá, hay một khoảng «1...4», bạn phải đổi sang mảng rồi mới gọi được, mà hàm thì chỉ cần duyệt qua từng số.

Đòi đúng những gì hàm cần là «Sequence», và ghi kiểu của phần tử vào ngoặc nhọn:`, swift({ run: '75\n75\n10' })`
func total<S: Sequence<Int>>(_ prices: S) -> Int {
    prices.reduce(0, +)
}
print(total([35, 40]))
print(total(Set([35, 40])))
print(total(1...4))`, `
Khi điều kiện dài hơn, chẳng hạn hai danh sách có thể khác loại nhưng phần tử phải cùng kiểu, bạn viết nó ra sau «where»:`, swift({ run: 'true' })`
func sameItems<A: Sequence, B: Sequence>(
    _ a: A, _ b: B
) -> Bool where A.Element == B.Element, A.Element: Hashable {
    Set(a) == Set(b)
}
print(sameItems(["Đào", "Dâu"], Set(["Dâu", "Đào"])))`, `
Bạn đọc dòng «where» như một câu nói bình thường, “phần tử của A cùng kiểu với phần tử của B, và kiểu đó Hashable được”. Gặp một hàm generic dài trong tài liệu của Apple, cứ đọc phần «where» trước là hiểu hàm đó cần gì.`, book('generics', 'Generics')],
      v: ['sorter', { title: 'total(…) nhận được không?', ask: 'Gọi total như thế này có biên dịch được không?', yes: 'Được', no: 'Lỗi', items: [
        { txt: '«total([35, 40])»', yes: true, why: 'Mảng số là một «Sequence» có phần tử kiểu «Int».' },
        { txt: '«total(["35", "40"])»', yes: false, why: 'Phần tử là «String», mà hàm đòi «Sequence<Int>».' },
        { txt: '«total(["Đào": 40].values)»', yes: true, why: '«values» của Dictionary cũng là một «Sequence», ở đây phần tử là «Int».' },
        { txt: '«total(35)»', yes: false, why: '«Int» là một số, không phải một danh sách để duyệt.' }] }] }],
  quiz: [
    { q: 'Khác biệt giữa «Stack<Any>» và «Stack<String>»?', a: ['Với «Stack<String>», lấy ra là dùng được ngay', 'Với «Stack<Any>», chương trình chạy nhanh hơn', 'Không khác gì, chỉ là hai cách viết một kiểu'], c: 0, w: 'Generics giữ lại kiểu nên lấy ra là đúng một «String». Còn lấy từ «Stack<Any>» thì bạn chỉ có «Any», phải ép kiểu rồi mới dùng được.' },
    { q: '«<T: Hashable>» nghĩa là gì?', a: ['T phải là Hashable', 'T là một class tên Hashable', 'T mặc định là Hashable'], c: 0, w: 'Đây là một ràng buộc cho «T».' },
    { q: '«Int?» thật ra là gì?', a: ['Con trỏ', 'Optional<Int>', 'Any'], c: 1, w: '«Optional» là một enum generic, và «Int?» chỉ là cách viết tắt.' },
    { q: '«func first(_ items: [Any]) -> Any» và «func first<T>(_ items: [T]) -> T». Khác nhau lớn nhất với người gọi?', a: ['Bản generic trả về đúng kiểu của phần tử', 'Bản «Any» chạy nhanh hơn vì không phải xét kiểu', 'Bản «Any» nhận được nhiều loại mảng hơn'], c: 0, w: 'Đưa «[String]» vào bản generic, bạn nhận về đúng một «String». Với bản «Any» thì phải tự ép kiểu lại, và ép sai là hỏng.' },
    { q: 'Bạn viết «struct Queue» bọc một mảng đơn hàng. Muốn viết được «for order in queue» thì làm gì?', a: ['Cho «Queue» tuân theo «Sequence»', 'Đổi «Queue» thành class kế thừa «Array»', 'Thêm subscript để lấy đơn theo vị trí'], c: 0, w: '«Sequence» chỉ đòi hàm «makeIterator()», và bạn trả về luôn iterator của mảng bên trong. Sau đó «map», «contains» và «sorted» cũng dùng được trên «queue».' }]
},
{
  id: 'some-any', name: 'some và any', sum: 'Giấu kiểu thật đi, hoặc đóng hộp lại để chứa được nhiều kiểu.',
  steps: [
    { t: 'some giấu tên kiểu được trả về', s: 'some', g: 'k', d: [`
Khi viết «-> some Sellable», bạn nói rằng hàm trả về **một kiểu cụ thể và cố định**, chỉ là không nêu tên. Người gọi biết giá trị nhận được làm được gì, còn trình biên dịch vẫn biết kiểu thật.

Vì tên kiểu không lộ ra ngoài, bạn có thể đổi sang kiểu khác bên trong hàm mà nơi gọi không phải sửa. SwiftUI dùng cách này ở khắp nơi, chính là «some View» mà bạn hay thấy.

~ Tiệm ghi “sữa lấy từ một trang trại quen”. Khách không biết tên trang trại, nhưng ngày nào cũng đúng nơi đó.`, swift({ title: 'Hai nhánh hai kiểu', bad: 'do not have matching underlying types' })`
protocol Sellable {}
struct Tea: Sellable {}
struct Cake: Sellable {}
func pick(_ hot: Bool) -> some Sellable {
    if hot { return Tea() }
    return Cake()
}`, `
Đặt ở **tham số**, «some» là cách viết gọn của generics: «func sell(_ item: some Sellable)» tương đương với «func sell<T: Sellable>(_ item: T)».`] },
    { t: 'any chứa được nhiều kiểu khác nhau', s: 'any', g: 'k', d: [`
«any Sellable» thì đúng là một chiếc hộp. Lúc chạy, bên trong là kiểu nào cũng được, và bạn thay bằng kiểu khác cũng được. Nhưng mỗi lần dùng Swift phải mở hộp nên chậm hơn một chút, và trình biên dịch không biết hai chiếc hộp có đang chứa cùng một kiểu hay không.

~ Lần này tiệm ghi “sữa từ một trang trại bất kỳ”. Hôm nay lấy nơi này, mai lấy nơi khác, nên phải mở ra xem mới biết hôm nay là loại nào.`, swift({ run: 'Trà\nBánh' })`
protocol Sellable { var name: String { get } }
struct Tea: Sellable { let name = "Trà" }
struct Cake: Sellable { let name = "Bánh" }

var today: any Sellable = Tea()
print(today.name)
today = Cake()  // đổi kiểu bên trong được
print(today.name)`],
      v: ['tabs', { title: 'Một biến, sáng và chiều khác kiểu', tabs: [
        { name: 'sáng', s: { i: 0, r: 'Tea' }, n: 'Sáng bán trà.' },
        { name: 'chiều', s: { i: 1, r: 'Cake' }, n: 'Buổi chiều đổi sang bánh, mà vẫn là một biến. Với «some» thì không đổi kiểu như vậy được.' }] }] },
    { t: 'Khi nào dùng some, khi nào dùng any', s: 'Chọn loại nào', g: 't', d: [`
Bạn nên bắt đầu với **some**, và chỉ chuyển sang **any** khi thật sự cần chứa nhiều kiểu khác nhau trong cùng một biến hay một mảng.

<div class="wrap"><table class="stack"><thead><tr><th>Điểm so sánh</th><th>some</th><th>any</th></tr></thead><tbody><tr><td>Kiểu bên trong</td><td>Một, cố định</td><td>Đổi được lúc chạy</td></tr><tr><td>Mảng lẫn nhiều kiểu</td><td>Không</td><td>Được</td></tr><tr><td>Tốc độ</td><td>Như kiểu thật</td><td>Thêm bước mở hộp</td></tr></tbody></table></div>

! Hai chữ này nhìn giống nhau nên rất dễ lẫn. Với «some», **người gọi** không biết tên kiểu nhưng trình biên dịch thì biết. Với «any», **cả trình biên dịch** cũng không biết, tới lúc chạy mới rõ.`, book('opaquetypes', 'Opaque and Boxed Protocol Types')],
      v: ['decide', { title: 'some hay any?', nodes: {
        start: { q: 'Một mảng hay một biến phải chứa nhiều kiểu khác nhau?', y: 'any1', n: 'b' }, any1: { r: 'any', d: '«[any Sellable]»' },
        b: { q: 'Là tham số của hàm?', y: 's1', n: 'c' }, s1: { r: 'some', d: '«func sell(_ item: some Sellable)»' },
        c: { q: 'Hàm trả về kiểu khác nhau tuỳ lúc chạy?', y: 'any2', n: 's2' }, any2: { r: 'any', d: 'Nếu biết hết các khả năng thì dùng enum cũng được.' }, s2: { r: 'some', d: 'Bạn giấu được tên kiểu mà không mất gì.' } } }] }],
  quiz: [
    { q: 'Hàm trả về «some Sellable» có trả về lúc thì Tea, lúc thì Cake được không?', a: ['Không, mọi nhánh phải trả về cùng một kiểu', 'Được, miễn là cả hai đều tuân theo «Sellable»', 'Được, nếu cả «Tea» lẫn «Cake» đều là class'], c: 0, w: 'Muốn trả về lúc kiểu này lúc kiểu khác, bạn phải dùng «any».' },
    { q: 'Mảng chứa cả trà lẫn bánh viết thế nào?', a: ['[some Sellable]', '[any Sellable]', '[Sellable.Type]'], c: 1, w: 'Mỗi phần tử nằm trong một chiếc hộp riêng, nên bên trong khác kiểu nhau cũng được.' },
    { q: 'Hàm nhận một món và in giá. Mỗi lần gọi chỉ đưa vào một món cụ thể. Tham số viết sao?', a: ['some Sellable', 'any Sellable', 'Any'], c: 0, w: 'Mỗi lần gọi, trình biên dịch đã biết rõ kiểu thật nên không cần đóng hộp.' }]
},
{
  id: 'pham-vi', name: 'Access control', sum: 'Quyết định phần nào của code được nhìn thấy từ bên ngoài.',
  steps: [
    { t: 'Chọn mức truy cập cho từng phần', s: 'Các mức', g: 'k', d: [`
Nếu mọi phần trong kiểu của bạn đều mở, nơi nào trong dự án cũng có thể dùng tới. Sau này chỉ muốn đổi một chi tiết nhỏ bên trong, bạn cũng phải dò cả dự án xem có ai đang dựa vào nó không. Những phần đã giấu đi thì bạn đổi lúc nào cũng được.

Bạn giấu hay mở từng phần bằng **mức truy cập** (access level), nhiều người còn gọi là quyền truy cập. Swift chia ra nhiều mức, và vài mức có nhắc tới **module**. Một module là cả một app hoặc cả một thư viện, và tên bạn viết sau chữ «import» chính là tên module. Sáu mức dưới đây xếp từ kín nhất tới mở nhất:

- «private» chỉ cho dùng bên trong khai báo đó, và trong extension của nó ở cùng tệp.
- «fileprivate» cho dùng trong cả tệp.
- «internal» cho dùng trong cả module. Đây là mức **mặc định**.
- «package» cho dùng trong cả một Swift package, dù package đó chia thành nhiều module.
- «public» cho cả module khác dùng.
- «open» giống «public», và còn cho module khác kế thừa, viết lại.

Khi viết app, bạn chủ yếu dùng «private» và mức mặc định, còn «public» dành cho người viết thư viện. Cách làm nhẹ đầu nhất là cứ viết «private» trước, tới khi trình biên dịch báo có nơi khác cần thì mới mở ra. Mở thêm thì dễ, chứ thu lại mới khó.`],
      v: ['tabs', { title: 'Mỗi mức cho ai dùng?', tabs: [
        { name: 'private', s: { i: 3, n: 'trong kiểu' }, n: 'Đây là chi tiết bên trong, bạn đổi thoải mái mà không ảnh hưởng tới ai.' },
        { name: 'internal', s: { i: 2, n: 'cả app' }, n: 'Khi bạn không ghi gì thì Swift dùng mức này.' },
        { name: 'package', s: { i: 1, n: 'cả package' }, n: 'Dùng khi package chia thành nhiều module cần gọi lẫn nhau.' },
        { name: 'public', s: { i: 0, n: 'mọi nơi' }, n: 'Đã công khai rồi thì khó rút lại, vì có người khác đang dùng.' }] }] },
    { t: 'Cho đọc nhưng không cho sửa với private(set)', s: 'private(set)', g: 'm', d: [`
Dữ liệu mà ai cũng sửa được thì sớm muộn sẽ có người sửa sai. Với «private(set)», bên ngoài đọc thoải mái, còn muốn sửa thì phải đi qua method của bạn.

~ Két tiền có cửa kính. Ai cũng nhìn được bên trong có bao nhiêu, nhưng tiền chỉ bỏ vào được qua khe của thu ngân.`, swift({ title: 'Sửa thẳng từ bên ngoài', bad: "setter is inaccessible" })`
struct Till {
    private(set) var cash = 0
}
var till = Till()
till.cash = 999`, `
Bạn sẽ thấy lợi nhất vào lúc tìm lỗi. Khi số tiền trong két bị sai, bạn chỉ phải xem vài method bên trong «Till» chứ không phải đi khắp dự án.

! «private(set)» chỉ chặn việc **gán lại**. Memberwise initializer vẫn nhận «cash», nên ai cũng tạo được «Till(cash: 999)». Muốn két lúc nào cũng bắt đầu từ 0, bạn tự viết «init() {}» trong struct, và bản Swift tạo sẵn sẽ biến mất.`, book('accesscontrol', 'Access Control')],
      v: ['trace', { title: 'Két tiền', at: 1, code: swift({ run: '35\n35' })`
struct Till {
    private(set) var cash = 0
    init() {}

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
        { l: [10, 3], s: { w: 'tạo', cash: 0 }, n: 'Két lúc nào cũng bắt đầu từ 0, vì «init» không nhận số nào.' },
        { l: [11, 7], s: { w: 'nhận 35', cash: 35 }, n: 'Đi qua method thì được.' },
        { l: [12], s: { w: 'đọc', cash: 35 }, o: '35', n: 'Đọc thì tự do.' },
        { l: [13, 6], s: { w: '-100', cash: 35, bad: 1 }, n: 'Số âm bị chặn ở đúng **một** nơi.' },
        { l: [14], s: { w: 'đọc', cash: 35 }, o: '35', n: 'Két không bao giờ có số sai.' }] }] }],
  quiz: [
    { q: 'Không ghi gì thì mức truy cập là?', a: ['private', 'internal', 'public'], c: 1, w: 'Với mức này, code dùng được ở mọi nơi trong cùng module.' },
    { q: 'Khi nào cần «open» thay vì «public»?', a: ['Khi module khác cần kế thừa class đó', 'Khi module khác cần tạo object của class đó', 'Khi cả app lẫn test đều cần dùng class đó'], c: 0, w: '«public» cho module khác sử dụng, còn «open» cho cả kế thừa và viết lại.' },
    { q: 'Nên bắt đầu với mức nào cho chi tiết bên trong?', a: ['«private», cần tới đâu mở tới đó', '«public», để sau này khỏi phải mở thêm', '«internal», vì đó là mức mặc định'], c: 0, w: 'Mở thêm lúc nào cũng được, còn thu lại thì phải sửa mọi nơi đã lỡ dùng.' },
    { q: 'Số dư bị sai và bạn cần tìm chỗ sửa nhầm. «var cash» và «private(set) var cash» khác nhau thế nào lúc này?', a: ['«private(set)» thì chỉ phải xem code trong kiểu đó', 'Không khác gì, vẫn phải dò mọi nơi có dùng «cash»', '«private(set)» thì Swift chỉ ra luôn dòng gán sai số'], c: 0, w: 'Trình biên dịch bảo đảm không ai ở bên ngoài gán được, nên chỗ sửa nhầm chắc chắn nằm bên trong kiểu đó.' }]
});
