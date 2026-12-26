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
    { q: 'Extension **không** thêm được thứ gì?', a: ['Method', 'Computed property', 'Stored property'], c: 2, w: 'Kích thước của một kiểu trong bộ nhớ là cố định, nên không thêm chỗ chứa vào được.' },
    { q: 'Vì sao đặt «enum Size» trong «struct Order»?', a: ['Chạy nhanh hơn', 'Tên gọn và nói rõ nó thuộc về Order', 'Bắt buộc với enum'], c: 1, w: 'Code ở nơi khác vẫn dùng được, chỉ cần viết «Order.Size».' },
    { q: 'Muốn mọi «Int» nhớ thêm “đơn vị tiền” của nó. Viết extension được không?', a: ['Được, thêm «var unit = "đồng"»', 'Không, đó là stored property. Nên tạo struct «Money» chứa số và đơn vị', 'Được nếu dùng «static»'], c: 1, w: 'Muốn lưu thêm dữ liệu thì phải có một kiểu mới. Còn «static» chỉ cho một giá trị chung cho mọi «Int».' }]
},
{
  id: 'protocol', name: 'Protocol', sum: 'Bản cam kết mà nhiều kiểu khác nhau cùng làm theo.',
  steps: [
    { t: 'Protocol ghi ra những gì một kiểu phải có', s: 'Cam kết', g: 'k', d: [`
Quầy của tiệm bán trà, bánh, và cả ống hút. Ba món này chẳng họ hàng gì với nhau, nên bắt chúng chung một lớp cha thì rất gượng. Chúng chỉ giống nhau ở chỗ đều **bán được**, tức là đều có tên và có giá.

**Protocol** ghi ra những gì một kiểu phải có, còn làm thế nào thì tuỳ từng kiểu. Struct, class và enum đều cam kết được, và mỗi kiểu có thể cam kết nhiều protocol cùng lúc.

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

Nếu kiểu của bạn thiếu một mục đã cam kết, trình biên dịch sẽ báo lỗi:`, swift({ bad: "does not conform to protocol 'Sellable'" })`
protocol Sellable { var price: Int { get } }
struct Straw: Sellable {}`, `
Nếu đã biết interface của Java hay TypeScript thì bạn sẽ thấy rất quen. Protocol của Swift còn đi xa hơn một bước: nó kèm được cả code dùng chung, bạn sẽ thấy ở chương 23.`] },
    { t: 'Dùng protocol làm kiểu', s: 'any Sellable', g: 'k', d: [`
«any Sellable» giống một chiếc hộp đựng được **bất kỳ** kiểu nào đã cam kết «Sellable». Nhờ nó, một mảng chứa được cả trà lẫn bánh, điều mà «[Drink]» không làm được.`, swift({ run: '65' })`
protocol Sellable { var price: Int { get } }
struct Drink: Sellable { let price: Int }
struct Cake: Sellable { let slices: Int; var price: Int { slices * 15 } }

let items: [any Sellable] = [Drink(price: 35), Cake(slices: 2)]
var total = 0
for item in items { total += item.price }
print(total)`, `
Sau này tiệm bán thêm nước suối, bạn chỉ cần viết một struct mới cam kết «Sellable», còn vòng lặp tính tiền thì giữ nguyên không sửa chữ nào.

Khi làm việc qua chiếc hộp này, bạn chỉ dùng được những gì protocol có ghi. Muốn lấy phần riêng của từng kiểu thì phải ép kiểu bằng «as?».`],
      v: ['tabs', { title: 'Cùng hỏi giá', tabs: [
        { name: 'Drink', s: { i: 0, r: 35 }, n: 'Giá được lưu sẵn.' },
        { name: 'Cake', s: { i: 1, r: 30 }, n: 'Giá của món này được tính từ số miếng, nhưng vòng lặp không cần biết điều đó.' }] }] },
    { t: 'Ghép và kế thừa protocol', s: 'Ghép protocol', g: 'm', d: [`
Các protocol ghép được với nhau theo vài cách:

- «A & B» yêu cầu kiểu phải cam kết cả hai.
- «protocol C: A, B» tạo ra một cam kết mới gồm cả A và B, cộng thêm phần riêng của C.
- «protocol X: AnyObject» chỉ cho class cam kết.`, swift({ run: 'Olong giá 35' })`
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
Vì vậy bạn nên viết protocol nhỏ, mỗi cái lo một việc, rồi ghép lại khi cần. Đây cũng là điểm protocol linh hoạt hơn kế thừa: mỗi lớp chỉ có một lớp cha và phải nhận cả dữ liệu của nó, còn cam kết thì bạn ghép bao nhiêu cũng được.

Nếu protocol có một method cần sửa chính struct đó, bạn phải ghi «mutating func» ngay trong protocol.`, book('protocols', 'Protocols')] }],
  quiz: [
    { q: 'Protocol ghi «var name: String { get }». Struct dùng «let name: String» được không?', a: ['Được', 'Không, phải là var', 'Không, phải là computed'], c: 0, w: 'Protocol chỉ yêu cầu đọc được, mà «let» thì đọc được.' },
    { q: 'Struct không kế thừa được. Vậy muốn nhiều struct dùng được ở cùng một nơi thì làm sao?', a: ['Đổi hết sang class', 'Cho cùng cam kết một protocol', 'Dùng Any'], c: 1, w: 'Trong Swift, đây là cách làm quen thuộc nhất.' },
    { q: 'Qua «any Sellable» gọi được gì?', a: ['Mọi thứ của kiểu thật', 'Chỉ những gì Sellable khai báo', 'Không gì cả'], c: 1, w: 'Khi đã nằm trong hộp, kiểu thật bị che đi và Swift chỉ còn biết những gì protocol có ghi.' },
    { q: 'Hàm tính tiền chỉ cần «price». Tham số nên có kiểu gì?', a: ['«Drink», vì hiện giờ chỉ bán trà', 'Một protocol chỉ có «price»', '«Any», cho chắc'], c: 1, w: 'Hàm chỉ đòi đúng phần nó cần thì món nào có giá cũng dùng được. Khi viết test, bạn còn đưa vào được một món giả.' }]
},
{
  id: 'protocol-them', name: 'Protocol nâng cao', sum: 'Cài đặt sẵn, so sánh bằng nhau, giao việc cho object khác, và đọc JSON.',
  steps: [
    { t: 'Viết sẵn method cho mọi kiểu theo protocol', s: 'Cài đặt sẵn', g: 'm', d: [`
Giả sử mười món cùng cam kết «Sellable», và chín món trong đó in nhãn y như nhau. Chẳng ai muốn chép hàm «label()» chín lần.

Thay vào đó, bạn viết method trong **extension của protocol**. Mọi kiểu đã cam kết đều có sẵn method này, và kiểu nào muốn làm khác thì tự viết lại.`, swift({ run: '* Olong *\nBánh mới ra lò' })`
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
Thư viện chuẩn có ba cam kết mà bạn sẽ gặp liên tục:

- **Equatable** cho phép so sánh bằng «==».
- **Hashable** cho phép bỏ vào Set và làm khoá của Dictionary.
- **Comparable** cho phép so «<», và nhờ đó dùng được «sorted()», «min()».

Với struct và enum có mọi phần bên trong đã cam kết, bạn chỉ cần **ghi tên** là Swift tự viết giúp hai cam kết đầu. Riêng «Comparable» thì bạn phải tự viết «<», vì Swift không biết bạn muốn xếp theo tiêu chí nào.`, swift({ run: 'true\n1\nM' })`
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
**Delegate** là một object nhận lời báo từ object khác thông qua một protocol. Trong ví dụ bên cạnh, người pha không cần biết ai đang đứng quầy, chỉ cần người đó biết nghe «didFinish». Thư viện của Apple dùng kiểu này rất nhiều.

Property «delegate» thường được khai báo «weak» để hai object không giữ nhau thành vòng. Vì chỉ class mới dùng được «weak», protocol phải ghi thêm «: AnyObject».

Một closure cũng báo lại được, vậy khi nào nên dùng cách nào? Nếu chỉ có **một** việc cần báo, closure «onReady» gọn hơn. Còn nếu có **nhiều** việc cùng báo về một nơi, như lúc bắt đầu, đang chạy, xong và hỏng, thì gom chúng vào một delegate dễ quản lý hơn.`, book('protocols#Delegation', 'Delegation', 'protocols#Protocol-Extensions', 'Protocol Extensions')],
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

**Codable** lo việc đó giúp bạn. Khi mọi phần bên trong đều đã «Codable», bạn chỉ cần **ghi tên** cam kết này vào, Swift sẽ tự viết phần đọc và ghi, lấy luôn tên property làm tên khoá.`, swift({ run: 'Olong 35' })`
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
- Khoá nào có lúc thiếu thì bạn khai báo property là **optional**, như «note» ở trên.
- Nếu server đặt tên kiểu «sold_count», bạn đặt «decoder.keyDecodingStrategy = .convertFromSnakeCase» để nó khớp với «soldCount».
- Chiều ngược lại, từ struct ra JSON, dùng «JSONEncoder().encode(drink)».

! Khi JSON thiếu khoá hoặc sai kiểu, «decode» **ném lỗi** và nói rõ khoá nào có vấn đề. Dùng «try?» ở đây là bạn vứt đi đúng thông tin mình cần nhất.

<p>Tài liệu của Apple: <a href="https://developer.apple.com/documentation/foundation/encoding-and-decoding-custom-types">Encoding and Decoding Custom Types</a></p>`],
      v: ['sorter', { title: 'Đọc thành Drink được không?', ask: 'decode(Drink.self, …) với đoạn JSON này?', yes: 'Đọc được', no: 'Ném lỗi', items: [
        { txt: '«{"name": "Đào", "price": 40, "hot": true}»', yes: true, why: 'Khoá thừa bị bỏ qua, nên server có thêm trường mới thì app cũ vẫn chạy.' },
        { txt: '«{"name": "Đào"}»', yes: false, why: 'JSON thiếu «price», mà «price» thì không phải optional.' },
        { txt: '«{"name": "Đào", "price": "40"}»', yes: false, why: '«"40"» là một chuỗi, và Swift không tự đổi chuỗi thành số.' },
        { txt: '«{"name": "Đào", "price": 40, "note": null}»', yes: true, why: '«null» của JSON trở thành «nil».' }] }] }],
  quiz: [
    { q: 'Bản mẫu của method đặt ở đâu?', a: ['Trong thân protocol', 'Trong extension của protocol', 'Trong class cha'], c: 1, w: 'Thân protocol chỉ có khai báo, không chứa được phần thân của hàm.' },
    { q: 'Muốn làm khoá cho Dictionary, struct cần cam kết gì?', a: ['Comparable', 'Hashable', 'Sellable'], c: 1, w: 'Thường thì bạn chỉ cần ghi tên, phần còn lại Swift tự viết.' },
    { q: 'Vì sao «delegate» thường là «weak»?', a: ['Để chạy nhanh', 'Để tránh hai bên giữ nhau', 'Vì protocol bắt buộc'], c: 1, w: 'Quầy thường đã giữ người pha, nên chiều ngược lại không được giữ nữa.' },
    { q: 'Struct «Order» chứa một property kiểu «Customer», và «Customer» chưa cam kết gì. Ghi «struct Order: Hashable» thì sao?', a: ['Chạy được, bỏ qua «customer»', 'Lỗi biên dịch, vì có một phần bên trong không «Hashable»', 'Crash khi cho vào Set'], c: 1, w: 'Swift chỉ viết giúp khi **mọi** phần bên trong đều đã cam kết. Bạn cho «Customer» cam kết «Hashable» trước là xong.' },
    { q: 'App đang chạy tốt, server đổi «price» thành chuỗi «"35"». Chuyện gì xảy ra với «decode»?', a: ['«price» thành 0', 'Tự đổi thành số 35', 'Ném lỗi typeMismatch, nói rõ khoá «price»'], c: 2, w: '«decode» không đoán giúp bạn mà coi sai kiểu là lỗi. Nhờ vậy bạn biết ngay là server vừa đổi dữ liệu.' }]
},
{
  id: 'generics', name: 'Generics', sum: 'Viết một lần, dùng cho nhiều kiểu mà vẫn được kiểm tra kiểu.',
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
        { l: [10], s: { t: 'String', items: ['ly', 'đĩa'] }, n: 'Viết «shelf.push(5)» sẽ bị lỗi biên dịch, vì 5 không phải «String».' },
        { l: [11, 6], s: { t: 'String', items: ['ly'], out: 'đĩa' }, o: 'Optional("đĩa")', n: 'Lấy chiếc trên cùng ra. Kết quả có đúng kiểu «String?», không phải ép gì cả.' },
        { l: [12], s: { t: 'String', items: ['ly'], out: 'đĩa' }, o: '1', n: 'Còn một.' }] }] },
    { t: 'Đặt điều kiện cho kiểu bằng where', s: 'where', g: 'm', d: [`
Khi ràng buộc dài hơn một điều kiện, bạn chuyển nó vào mệnh đề «where». Extension cũng nhận điều kiện, nên bạn có thể chỉ thêm method khi phần tử thoả một yêu cầu nào đó.`, swift({ run: '75\ntrue' })`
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
Ở đây «[1, 2].total» không tồn tại, vì «Int» không phải «Priced». Người dùng mảng số sẽ không thấy một property chẳng liên quan gì tới mình.

Việc cam kết protocol cũng có thể kèm điều kiện. Chẳng hạn «Array» chỉ là «Equatable» khi phần tử của nó là «Equatable», vì vậy «[1, 2] == [1, 2]» chạy được, còn hai mảng closure thì không so với nhau được.`],
      v: ['sorter', { title: 'Có dùng được không?', ask: 'Có gọi được không?', yes: 'Được', no: 'Không', items: [
        { txt: '«[Drink(price: 35)].total», với extension bên cạnh.', yes: true, why: '«Drink» là «Priced».' },
        { txt: '«["Olong"].total», với extension bên cạnh.', yes: false, why: '«String» không phải «Priced».' },
        { txt: '«Set([Drink(price: 35)])», với «Drink» như bên cạnh.', yes: false, why: '«Set» đòi «Element: Hashable», mà «Drink» chưa cam kết.' },
        { txt: '«["b", "a"].sorted()»', yes: true, why: '«sorted()» dùng được khi «Element: Comparable», và «String» đáp ứng điều đó.' }] }] },
    { t: 'Để trống một kiểu trong protocol', s: 'associatedtype', g: 't', d: [`
Giả sử bạn viết protocol «Container» cho mọi loại hộp chứa. Nó phải nói được “lấy ra một phần tử”, nhưng phần tử thuộc kiểu gì thì tuỳ từng hộp. Ghi «Any» thì mất kiểu, còn ghi «String» thì chỉ dùng được cho chuỗi.

Với protocol, bạn không viết «<T>» sau tên mà dùng «associatedtype». Đây là một ô trống, và mỗi kiểu khi cam kết sẽ tự điền vào. Thường thì Swift nhìn code của bạn là đoán được phải điền gì.`, swift({ run: '2 Đào' })`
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
Thật ra bạn vẫn dùng nó suốt. «Array», «Set» và «String» đều cam kết «Collection», mỗi kiểu điền vào ô «Element» một kiểu khác nhau. Khi muốn nói rõ ô đó là gì, bạn ghi trong ngoặc nhọn, như «some Collection<Int>».`, book('generics', 'Generics')],
      v: ['tabs', { title: 'Ai điền gì vào ô trống?', tabs: [
        { name: 'Menu', s: { k: 'Menu', t: 'String' }, n: 'Swift suy ra từ kiểu trả về của subscript.' },
        { name: 'PriceList', s: { k: 'PriceList', t: 'Int' }, n: 'Nếu một kiểu khác trả về «Int» thì ô trống là «Int».' }] }] }],
  quiz: [
    { q: 'Khác biệt giữa «Stack<Any>» và «Stack<String>»?', a: ['Không khác', 'Lấy ra từ Stack<String> biết chắc là String, không phải ép kiểu', 'Stack<Any> nhanh hơn'], c: 1, w: 'Generics giữ lại thông tin về kiểu, còn «Any» thì làm mất thông tin đó.' },
    { q: '«<T: Hashable>» nghĩa là gì?', a: ['T phải là Hashable', 'T là một class tên Hashable', 'T mặc định là Hashable'], c: 0, w: 'Đây là một ràng buộc cho «T».' },
    { q: '«Int?» thật ra là gì?', a: ['Con trỏ', 'Optional<Int>', 'Any'], c: 1, w: '«Optional» là một enum generic, và «Int?» chỉ là cách viết tắt.' },
    { q: '«func first(_ items: [Any]) -> Any» và «func first<T>(_ items: [T]) -> T». Khác nhau lớn nhất với người gọi?', a: ['Bản generic trả về đúng kiểu thật, dùng được ngay', 'Bản «Any» nhanh hơn', 'Không khác gì'], c: 0, w: 'Đưa «[String]» vào bản generic, bạn nhận về đúng một «String». Với bản «Any» thì phải tự ép kiểu lại, và ép sai là hỏng.' }]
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
today = Cake()        // đổi kiểu bên trong được
print(today.name)`],
      v: ['tabs', { title: 'Trong hộp có gì?', tabs: [
        { name: 'sáng', s: { i: 0, r: 'Tea' }, n: 'Sáng bán trà.' },
        { name: 'chiều', s: { i: 1, r: 'Cake' }, n: 'Buổi chiều đổi sang bánh, mà vẫn là một biến. Với «some» thì không đổi kiểu như vậy được.' }] }] },
    { t: 'Khi nào dùng some, khi nào dùng any', s: 'Chọn loại nào', g: 't', d: [`
Bạn nên bắt đầu với **some**, và chỉ chuyển sang **any** khi thật sự cần chứa nhiều kiểu khác nhau trong cùng một biến hay một mảng.

<div class="wrap"><table class="stack"><thead><tr><th></th><th>some</th><th>any</th></tr></thead><tbody><tr><td>Kiểu bên trong</td><td>Một, cố định</td><td>Đổi được lúc chạy</td></tr><tr><td>Mảng lẫn nhiều kiểu</td><td>Không</td><td>Được</td></tr><tr><td>Tốc độ</td><td>Như kiểu thật</td><td>Thêm bước mở hộp</td></tr></tbody></table></div>

! Hai chữ này nhìn giống nhau nên rất dễ lẫn. Với «some», **người gọi** không biết tên kiểu nhưng trình biên dịch thì biết. Với «any», **cả trình biên dịch** cũng không biết, tới lúc chạy mới rõ.`, book('opaquetypes', 'Opaque and Boxed Protocol Types')],
      v: ['decide', { title: 'some hay any?', nodes: {
        start: { q: 'Một mảng hay một biến phải chứa nhiều kiểu khác nhau?', y: 'any1', n: 'b' }, any1: { r: 'any', d: '«[any Sellable]»' },
        b: { q: 'Là tham số của hàm?', y: 's1', n: 'c' }, s1: { r: 'some', d: '«func sell(_ item: some Sellable)»' },
        c: { q: 'Hàm trả về kiểu khác nhau tuỳ lúc chạy?', y: 'any2', n: 's2' }, any2: { r: 'any', d: 'Nếu biết hết các khả năng thì dùng enum cũng được.' }, s2: { r: 'some', d: 'Bạn giấu được tên kiểu mà không mất gì.' } } }] }],
  quiz: [
    { q: 'Hàm trả về «some Sellable» có trả về lúc thì Tea, lúc thì Cake được không?', a: ['Được', 'Không, phải luôn là một kiểu', 'Chỉ khi cả hai là class'], c: 1, w: 'Muốn trả về lúc kiểu này lúc kiểu khác, bạn phải dùng «any».' },
    { q: 'Mảng chứa cả trà lẫn bánh viết thế nào?', a: ['[some Sellable]', '[any Sellable]', '[Sellable.Type]'], c: 1, w: 'Mỗi phần tử nằm trong một chiếc hộp riêng, nên bên trong khác kiểu nhau cũng được.' },
    { q: 'Hàm nhận một món và in giá. Mỗi lần gọi chỉ đưa vào một món cụ thể. Tham số viết sao?', a: ['some Sellable', 'any Sellable', 'Any'], c: 0, w: 'Mỗi lần gọi, trình biên dịch đã biết rõ kiểu thật nên không cần đóng hộp.' }]
},
{
  id: 'pham-vi', name: 'Access control', sum: 'Quyết định phần nào của code được nhìn thấy từ bên ngoài.',
  steps: [
    { t: 'Chọn mức truy cập cho từng phần', s: 'Các mức', g: 'k', d: [`
Nếu mọi phần trong kiểu của bạn đều mở, nơi nào trong dự án cũng có thể dùng tới. Sau này chỉ muốn đổi một chi tiết nhỏ bên trong, bạn cũng phải dò cả dự án xem có ai đang dựa vào nó không. Những phần đã giấu đi thì bạn đổi lúc nào cũng được.

Swift chia ra nhiều mức, trong đó có nhắc tới **module**, tức là một app hoặc một thư viện, thứ bạn viết sau chữ «import». Đi từ kín nhất tới mở nhất:

- «private»: chỉ dùng được bên trong khai báo đó, và trong extension của nó ở cùng tệp.
- «fileprivate»: dùng được trong cùng tệp.
- «internal»: dùng được trong cùng module. Đây là mức **mặc định**.
- «package»: dùng được trong cùng một Swift package.
- «public»: module khác cũng dùng được.
- «open»: như «public», và module khác còn kế thừa, viết lại được.

Khi viết app, bạn chủ yếu dùng «private» và mức mặc định, còn «public» dành cho người viết thư viện. Cách làm nhẹ đầu nhất là cứ viết «private» trước, tới khi trình biên dịch báo có nơi khác cần thì mới mở ra. Mở thêm thì dễ, chứ thu lại mới khó.`],
      v: ['tabs', { title: 'Mở dần ra', tabs: [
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
Bạn sẽ thấy lợi nhất vào lúc tìm lỗi. Khi số tiền trong két bị sai, bạn chỉ phải xem vài method bên trong «Till» chứ không phải đi khắp dự án.`, book('accesscontrol', 'Access Control')],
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
        { l: [12, 5], s: { w: '-100', cash: 35, bad: 1 }, n: 'Số âm bị chặn ở đúng **một** nơi.' },
        { l: [13], s: { w: 'đọc', cash: 35 }, o: '35', n: 'Két luôn hợp lệ.' }] }] }],
  quiz: [
    { q: 'Không ghi gì thì mức truy cập là?', a: ['private', 'internal', 'public'], c: 1, w: 'Với mức này, code dùng được ở mọi nơi trong cùng module.' },
    { q: 'Khi nào cần «open» thay vì «public»?', a: ['Khi muốn module khác kế thừa class', 'Khi viết app', 'Khi dùng struct'], c: 0, w: '«public» cho module khác sử dụng, còn «open» cho cả kế thừa và viết lại.' },
    { q: 'Nên bắt đầu với mức nào cho chi tiết bên trong?', a: ['private, rồi mở ra khi cần', 'public cho chắc', 'open'], c: 0, w: 'Mở thêm lúc nào cũng được, còn thu lại thì phải sửa mọi nơi đã lỡ dùng.' },
    { q: 'Số dư bị sai và bạn cần tìm chỗ sửa nhầm. «var cash» và «private(set) var cash» khác nhau thế nào lúc này?', a: ['Không khác', 'Với «private(set)», chỉ cần xem code bên trong kiểu đó', 'Với «private(set)», chương trình chạy chậm hơn'], c: 1, w: 'Trình biên dịch bảo đảm không ai ở bên ngoài gán được, nên chỗ sửa nhầm chắc chắn nằm bên trong kiểu đó.' }]
});
