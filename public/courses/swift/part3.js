part('Tự tạo kiểu',
{
  id: 'enum', name: 'Enum', sum: 'Liệt kê mọi khả năng, mỗi khả năng có thể mang theo dữ liệu.',
  steps: [
    { t: 'Liệt kê mọi khả năng', s: 'Enum là gì', g: 'k', d: [`
Lưu size bằng chuỗi «"large"» thì sớm muộn cũng có người gõ «"Large"» hoặc «"lagre"». Chương trình vẫn chạy, chỉ là tính tiền sai.

**Enum** là kiểu chỉ nhận một trong vài giá trị đã liệt kê. So với dùng chuỗi, gõ sai là lỗi biên dịch, và «switch» biết ngay bạn còn sót trường hợp nào.`,
      swift({ run: 'Thêm 10\n3' })`
enum Size: CaseIterable {
    case small, medium, large
}

let size: Size = .large   // biết kiểu rồi thì viết tắt
switch size {
case .small, .medium: print("Giá gốc")
case .large: print("Thêm 10")
}
print(Size.allCases.count)`, `
«switch» ở đây không cần «default» vì đã đủ ba case. Mai này thêm case mới, mọi «switch» chưa xử lý nó sẽ báo lỗi, chỉ đúng chỗ phải sửa.

Ghi «CaseIterable» sau dấu hai chấm thì có sẵn «allCases», danh sách mọi case.`] },
    { t: 'Case mang theo dữ liệu', s: 'Giá trị đi kèm', g: 'k', d: [`
Thử lưu trạng thái đơn bằng bốn biến: «isReady», «isCancelled», «percent», «table». Có đơn nào vừa sẵn sàng vừa đã huỷ không? Kiểu dữ liệu cho phép, nên rồi sẽ có. Enum chỉ cho tồn tại những trạng thái **có nghĩa**.

Mỗi case chở được dữ liệu riêng, gọi là **associated value**. Case khác nhau thì dữ liệu khác nhau.`,
      swift({ run: 'Đang pha 40%\nBàn 5\nĐã huỷ' })`
enum Order {
    case brewing(percent: Int)
    case ready(table: Int)
    case cancelled
}
let orders: [Order] =
    [.brewing(percent: 40), .ready(table: 5), .cancelled]

for order in orders {
    switch order {
    case .brewing(let percent): print("Đang pha \(percent)%")
    case .ready(let table): print("Bàn \(table)")
    case .cancelled: print("Đã huỷ")
    }
}`, `
Nhờ vậy không có trạng thái vô lý. Đơn đã huỷ thì không thể có số bàn, vì chẳng có chỗ nào để ghi.

Optional cũng chính là một enum như thế: «.some(giá trị)» hoặc «.none».`],
      v: ['tabs', { title: 'Mỗi case một hình dạng', tabs: [
        { name: 'brewing', s: { c: '.brewing', v: ['40'], r: 'Đang pha 40%' }, n: 'Chở phần trăm đã pha.' },
        { name: 'ready', s: { c: '.ready', v: ['bàn 5'], r: 'Bàn 5' }, n: 'Chở số bàn.' },
        { name: 'cancelled', s: { c: '.cancelled', r: 'Đã huỷ' }, n: 'Không chở gì.' }] }] },
    { t: 'Raw value: đổi qua lại với số, chuỗi', s: 'Raw value', g: 'm', d: [`
Tệp và server chỉ hiểu chữ và số, không hiểu «.medium» là gì. Cần một cách đổi qua lại.

Ghi kiểu sau tên enum thì mỗi case có một **raw value** cố định. Dùng khi phải lưu xuống file hoặc nhận từ server.

Với «String» mà không ghi gì, raw value chính là tên case. Với «Int» thì tự đếm lên.

! Raw value giống nhau cho mọi lần dùng case đó. Associated value thì mỗi lần tạo một khác. Đừng nhầm hai thứ này.`],
      v: ['trace', { title: 'Đi và về', code: swift({ run: 'M\nmedium\nnil' })`
enum Size: String {
    case small = "S", medium = "M", large = "L"
}
let mine = Size.medium
print(mine.rawValue)
if let size = Size(rawValue: "M") {
    print(size)
}
print(Size(rawValue: "XXL") as Any)`, frames: [
        { l: [4], s: { v: '.medium', back: 1 }, n: 'Một giá trị enum.' },
        { l: [5], s: { v: '.medium', raw: '"M"', back: 1 }, o: 'M', n: 'Từ enum ra chuỗi: luôn được.' },
        { l: [6, 7], s: { v: '.medium', raw: '"M"' }, o: 'medium', n: 'Từ chuỗi về enum: có thể sai, nên nhận về optional.' },
        { l: [9], s: { v: 'nil', raw: '"XXL"' }, o: 'nil', n: 'Không có case nào ứng với XXL.' }] }] },
    { t: 'Enum chứa chính nó', s: 'indirect', g: 't', d: [`
Thêm «indirect» thì một case chứa được giá trị của chính enum đó. Hợp với dữ liệu dạng cây, như combo có combo con.

Vì sao phải ghi ra? Swift cần biết trước một giá trị chiếm bao nhiêu chỗ. Một thứ chứa chính nó thì không tính được. «indirect» bảo Swift cất phần bên trong ở chỗ khác, còn ở đây chỉ giữ đường dẫn tới đó.`,
      swift({ run: '60' })`
indirect enum Bill {
    case item(Int)
    case combo(Bill, Bill)
}
func total(_ bill: Bill) -> Int {
    switch bill {
    case .item(let price): price
    case .combo(let a, let b): total(a) + total(b)
    }
}
let bill = Bill.combo(.item(35), .combo(.item(20), .item(5)))
print(total(bill))`, book('enumerations', 'Enumerations')] }],
  quiz: [
    { q: 'Lợi ích lớn nhất của «switch» trên enum mà không có «default»?', a: ['Chạy nhanh hơn', 'Thêm case mới thì trình biên dịch chỉ ra mọi chỗ phải sửa', 'Ít dòng hơn'], c: 1, w: 'Có «default» thì case mới âm thầm rơi vào đó.' },
    { q: '«case ready(table: Int)» có gì?', a: ['Raw value', 'Associated value', 'Giá trị mặc định'], c: 1, w: 'Mỗi lần tạo có thể một số bàn khác nhau.' },
    { q: 'Vì sao «Size(rawValue: "M")» trả về optional?', a: ['Vì enum là optional', 'Vì chuỗi có thể không ứng với case nào', 'Vì chậm'], c: 1, w: 'Chuỗi lạ cho ra «nil».' }]
},
{
  id: 'struct-class', name: 'Struct và class', sum: 'Bản sao riêng, hay nhiều người cùng cầm một món.',
  steps: [
    { t: 'Struct: khuôn để tạo giá trị', s: 'Struct', g: 'k', d: [`
Lưu thực đơn bằng hai mảng song song, một mảng tên, một mảng giá, thì chỉ cần xoá nhầm một bên là mọi món phía sau đều sai giá. Những thứ đi cùng nhau thì nên nằm chung một chỗ.

**Struct** gộp dữ liệu và hàm liên quan thành một kiểu mới. Dữ liệu bên trong gọi là **property**.

Swift tự tạo sẵn hàm khởi tạo nhận đủ các property, gọi là **memberwise initializer**:`,
      swift({ run: 'Olong 35\nĐào 40' })`
struct Drink {
    let name: String
    var price: Int
}

let olong = Drink(name: "Olong", price: 35)
var peach = Drink(name: "Đào", price: 38)
peach.price = 40
print(olong.name, olong.price)
print(peach.name, peach.price)`, `
«olong» là «let», nên không sửa được **bất cứ** property nào của nó, kể cả «var price».

Vì sao khoá cả property «var»? Vì với struct, sửa một phần chính là sửa **cả giá trị**. Ý này là nền cho hai bước tiếp theo.`] },
    { t: 'Struct: gán là sao chép', s: 'Sao chép', g: 'c', d: [`
Bạn đưa một mảng cho hàm của người khác. Hàm đó có lén sửa mảng của bạn không? Ở nhiều ngôn ngữ, muốn chắc thì phải đọc code của hàm. Ở Swift câu trả lời luôn là không.

Struct là **kiểu giá trị**. Gán hoặc truyền vào hàm thì bên nhận có một bản riêng. Enum, số, chuỗi, Array, Set, Dictionary cũng vậy.

~ Hai khách gọi cùng một món thì mỗi người một ly. An thêm đường vào ly của mình, ly của Bình không ngọt lên.

Sợ sao chép mảng lớn sẽ chậm? Array chỉ thật sự sao chép khi một bên bắt đầu sửa, gọi là **copy-on-write**.`],
      v: ['trace', { title: 'Hai ly riêng', code: swift({ run: 'S L' })`
struct Cup { var size = "S" }

let a = Cup()
var b = a
b.size = "L"
print(a.size, b.size)`, frames: [
        { l: [3], s: { a: 'S' }, n: 'Một ly size S.' },
        { l: [4], s: { a: 'S', b: 'S' }, n: 'Gán là có thêm một ly nữa, giống hệt.' },
        { l: [5], s: { a: 'S', b: 'L' }, n: 'Đổi «b» không đụng tới «a».' },
        { l: [6], s: { a: 'S', b: 'L' }, o: 'S L', n: 'Hai giá trị độc lập.' }] }] },
    { t: 'Class: gán là dùng chung', s: 'Dùng chung', g: 'c', d: [`
**Class** là **kiểu tham chiếu**. Biến chỉ giữ đường dẫn tới object. Gán sang biến khác là thêm một đường dẫn, object vẫn chỉ có một.

- «===» hỏi hai biến có cùng trỏ tới **một** object không.
- «let» với class chỉ khoá đường dẫn. Property «var» bên trong vẫn sửa được.
- Class không có memberwise initializer, phải tự viết «init» hoặc cho mọi property giá trị sẵn.

~ Thẻ thành viên chung của hai vợ chồng. Ai tích điểm thì người kia cũng thấy điểm tăng.

! Mạnh ở chỗ dùng chung, nguy hiểm cũng ở chỗ đó. Object bị đổi thì bạn không biết **ai** đã đổi. Vì vậy chỉ nên dùng class khi việc dùng chung là điều bạn muốn.`],
      v: ['trace', { title: 'Một thẻ, hai người', code: swift({ run: '50\ntrue' })`
class Member { var points = 0 }

let a = Member()
let b = a
b.points = 50
print(a.points)
print(a === b)`, frames: [
        { l: [3], s: { p: 0 }, n: 'Tạo một object, «a» trỏ tới nó.' },
        { l: [4], s: { p: 0, b: 1 }, n: '«b» trỏ tới **cùng** object. Không có object mới.' },
        { l: [5], s: { p: 50, b: 1 }, n: 'Sửa qua «b». Hai biến là «let» nhưng «points» là «var» nên sửa được.' },
        { l: [6], s: { p: 50, b: 1 }, o: '50', n: 'Nhìn qua «a» cũng thấy 50.' },
        { l: [7], s: { p: 50, b: 1 }, o: 'true', n: 'Cùng một object.' }] }] },
    { t: 'Chọn struct hay class', s: 'Chọn loại nào', g: 't', d: [`
Mặc định chọn **struct**. Không ai sửa lén được dữ liệu của bạn từ chỗ khác, nên dễ đoán hơn. Chỉ chuyển sang class khi thật sự cần **một** thứ dùng chung.

Một câu hỏi giúp quyết định: có hai thứ giống hệt nhau, **tráo chúng cho nhau thì có ai nhận ra không**? Hai tờ giá 35 nghìn thì không, đó là struct. Hai thẻ thành viên cùng 50 điểm thì có, vì mỗi thẻ của một người, đó là class.

Thư viện của Apple cũng chia như vậy: mỗi view của SwiftUI là struct, còn mỗi dòng dữ liệu của SwiftData là class.`, book('classesandstructures', 'Structures and Classes')],
      v: ['decide', { title: 'Struct, class hay enum?', nodes: {
        start: { q: 'Giá trị chỉ là một trong vài khả năng?', y: 'en', n: 'b' }, en: { r: 'enum', d: 'Ví dụ size, trạng thái đơn.' },
        b: { q: 'Nhiều nơi phải cùng nhìn thấy một thay đổi?', y: 'cl', n: 'c' }, cl: { r: 'class', d: 'Ví dụ kho hàng chung, kết nối tới máy in.' },
        c: { q: 'Phải kế thừa một class có sẵn?', y: 'cl2', n: 'st' }, cl2: { r: 'class', d: 'Chỉ class mới kế thừa được.' }, st: { r: 'struct', d: 'Lựa chọn mặc định.' } } }] }],
  quiz: [
    { q: '«let order = Order()» với «struct Order { var cups = 1 }». «order.cups = 2» thì sao?', a: ['Được', 'Lỗi biên dịch', 'Crash'], c: 1, w: 'Giá trị là «let» thì cả bên trong cũng khoá. Với class thì được.' },
    { q: 'Truyền một Array vào hàm rồi hàm sửa bản của nó. Mảng gốc?', a: ['Bị sửa theo', 'Không đổi', 'Rỗng'], c: 1, w: 'Array là kiểu giá trị.' },
    { q: '«a === b» hỏi điều gì?', a: ['Nội dung giống nhau không', 'Có cùng là một object không', 'Cùng kiểu không'], c: 1, w: 'So nội dung là «==», cần khai báo «Equatable», ở chương 23.' },
    { q: 'Màn hình giỏ hàng và màn hình thanh toán phải luôn thấy cùng một giỏ. Giỏ hàng nên là gì?', a: ['struct, mỗi màn hình giữ một bản', 'class, hai màn hình giữ cùng một object', 'enum'], c: 1, w: 'Nếu là struct thì mỗi màn hình có bản riêng, thêm món ở bên này bên kia không biết.' },
    { q: '«var a = [1, 2]; var b = a; b.append(3)». «a.count» là mấy?', a: ['2', '3', 'Lỗi biên dịch'], c: 0, w: 'Array là struct. «b» là bản riêng nên thêm vào «b» không đụng tới «a».' }]
},
{
  id: 'property', name: 'Property', sum: 'Lưu sẵn, tính khi hỏi, theo dõi thay đổi, và gói cách lưu lại để dùng nhiều nơi.',
  steps: [
    { t: 'Stored property và lazy', s: 'Lưu sẵn, lazy', g: 'k', d: [`
**Stored property** là giá trị nằm thật trong bộ nhớ của struct hay class.

Thêm «lazy» thì giá trị chỉ được tạo ở **lần dùng đầu tiên**. Hợp với thứ tốn công mà chưa chắc cần. Nó phải là «var».

Đoạn code dưới in “Mở tiệm” trước “Đang đọc sách công thức”: tạo object xong mà «recipe» vẫn chưa được tính.

! «lazy» chỉ tính **một lần** rồi giữ mãi kết quả đó. Dữ liệu gốc có đổi thì nó cũng không tính lại.`,
      swift({ run: 'Mở tiệm\nĐang đọc sách công thức\nTrà, sữa' })`
class Shop {
    let name = "Tiệm Mây"
    lazy var recipe = loadRecipe()

    func loadRecipe() -> String {
        print("Đang đọc sách công thức")
        return "Trà, sữa"
    }
}
let shop = Shop()
print("Mở tiệm")
print(shop.recipe)`] },
    { t: 'Computed property: tính khi hỏi', s: 'Computed', g: 'k', d: [`
Lưu «price», «count» và cả «total» thì có ngày sửa «count» mà quên sửa «total». Hai con số cãi nhau, và không biết tin số nào. Cách chắc chắn nhất: thứ gì **tính ra được** thì đừng lưu.

**Computed property** không lưu gì cả. Mỗi lần đọc là tính lại từ các property khác, nên không bao giờ lệch nhau. Chỉ đọc thì viết thẳng phép tính, không cần «get».

Muốn gán được thì thêm «set». Giá trị được gán có sẵn tên «newValue».

Vì mỗi lần đọc là mỗi lần tính, computed property nên nhanh và không gây ra việc gì khác. Tính lâu, đọc tệp hay gọi mạng thì viết thành hàm, để dấu «()» nhắc người gọi rằng có việc đang chạy.`],
      v: ['trace', { title: 'Giá có thuế', code: swift({ run: '110\n200' })`
struct Drink {
    var price: Int
    var withTax: Int {
        get { price * 110 / 100 }
        set { price = newValue * 100 / 110 }
    }
}
var olong = Drink(price: 100)
print(olong.withTax)
olong.withTax = 220
print(olong.price)`, frames: [
        { l: [8], s: { price: 100 }, n: 'Chỉ «price» được lưu.' },
        { l: [9, 4], s: { price: 100, tax: 110 }, o: '110', n: 'Đọc «withTax» là chạy «get».' },
        { l: [10, 5], s: { price: 200, tax: 220, set: 1 }, n: 'Gán «withTax» là chạy «set», và nó sửa «price».' },
        { l: [11], s: { price: 200, tax: 220 }, o: '200', n: 'Giá gốc đã đổi theo.' }] }] },
    { t: 'willSet, didSet: theo dõi thay đổi', s: 'Theo dõi', g: 'm', d: [`
Gắn đoạn code chạy mỗi khi property được gán:

- «willSet» chạy **trước**, có «newValue».
- «didSet» chạy **sau**, có «oldValue».

Chúng chạy cả khi gán lại đúng giá trị cũ, nhưng **không** chạy khi gán lần đầu trong «init».

Dùng khi đổi giá trị phải kéo theo **một việc khác**: báo cho người dùng, ghi nhật ký, lưu lại. Còn chỉ để tính một giá trị khác thì computed property gọn hơn và không thể quên.`],
      v: ['trace', { title: 'Báo khi sắp hết hàng', code: swift({ run: '5 → 1\nSắp hết!' })`
struct Shelf {
    var stock: Int {
        willSet { print("\(stock) → \(newValue)") }
        didSet {
            if stock < 2 && oldValue >= 2 {
                print("Sắp hết!")
            }
        }
    }
}
var shelf = Shelf(stock: 5)
shelf.stock = 1`, frames: [
        { l: [11], s: { stock: 5 }, n: 'Khởi tạo thì không gọi «willSet» hay «didSet».' },
        { l: [12, 3], s: { stock: 5, w: 'sắp là 1' }, o: '5 → 1', n: 'Trước khi đổi: «stock» vẫn là 5.' },
        { l: [4, 5, 6], s: { stock: 1, w: 'sắp là 1', d: 'trước là 5' }, o: 'Sắp hết!', n: 'Sau khi đổi: «stock» là 1, «oldValue» là 5.' }] }] },
    { t: 'Property wrapper', s: 'Property wrapper', g: 'm', d: [`
Nhiều property cần cùng một luật, ví dụ luôn nằm trong khoảng 0 tới 100? Viết luật một lần thành **property wrapper**, rồi gắn bằng «@Tên».

Kiểu đó phải có «@propertyWrapper» và property tên «wrappedValue». Trong SwiftUI, «@State» và «@Binding» chính là property wrapper.

Bên dưới không có phép màu nào. Swift tạo thêm một property ẩn tên «_sugar» kiểu «Percent», còn «sugar» trở thành computed property đọc và ghi qua nó.`, book('properties', 'Properties')],
      v: ['trace', { title: 'Độ ngọt luôn hợp lệ', code: swift({ run: '50\n100' })`
@propertyWrapper
struct Percent {
    private var value = 0
    var wrappedValue: Int {
        get { value }
        set { value = min(max(newValue, 0), 100) }
    }
}
struct Cup {
    @Percent var sugar: Int
}
var cup = Cup()
cup.sugar = 50
print(cup.sugar)
cup.sugar = 170
print(cup.sugar)`, frames: [
        { l: [10, 12], s: { sugar: 0 }, n: 'Bên ngoài thấy «sugar» là một «Int» bình thường.' },
        { l: [13, 6], s: { v: 50, sugar: 50 }, n: 'Gán đi qua «set» của wrapper.' },
        { l: [14], s: { v: 50, sugar: 50 }, o: '50', n: 'Đọc đi qua «get».' },
        { l: [15, 6], s: { v: 170, sugar: 100 }, n: '170 bị kéo về 100.' },
        { l: [16], s: { v: 170, sugar: 100 }, o: '100', n: 'Cả struct không cần viết thêm dòng kiểm tra nào. «private» ở dòng 3 giấu «value» đi, chương 26 nói kỹ.' }] }] }],
  quiz: [
    { q: 'Tổng tiền luôn bằng giá nhân số lượng. Nên để tổng tiền là gì?', a: ['Stored property', 'Computed property', 'lazy'], c: 1, w: 'Lưu riêng thì có ngày quên cập nhật. «lazy» chỉ tính một lần rồi giữ mãi.' },
    { q: 'Trong «didSet», giá trị cũ nằm ở đâu?', a: ['newValue', 'oldValue', 'Mất rồi'], c: 1, w: 'Còn property lúc đó đã mang giá trị mới.' },
    { q: 'Property wrapper giúp gì?', a: ['Dùng lại một luật lưu, đọc cho nhiều property', 'Làm property chạy nhanh hơn', 'Biến struct thành class'], c: 0, w: 'Viết luật một chỗ, gắn «@» ở nhiều chỗ.' },
    { q: '«lazy var total = price * count». Đọc «total» xong mới đổi «count». Đọc lại thì «total» thế nào?', a: ['Tính lại theo «count» mới', 'Vẫn là số cũ', 'Crash'], c: 1, w: '«lazy» chỉ tính một lần rồi giữ. Muốn luôn đúng thì dùng computed property.' }]
},
{
  id: 'method', name: 'Method và subscript', sum: 'Hàm gắn với kiểu, thứ thuộc về cả kiểu, và cách tự viết dấu ngoặc vuông.',
  steps: [
    { t: 'mutating: method sửa struct', s: 'mutating', g: 'k', d: [`
**Method** là hàm nằm trong một kiểu. Trong đó dùng thẳng được các property. «self» là chính giá trị đang gọi, chỉ cần viết khi trùng tên.

Method của struct hay enum mặc định **không được sửa** property. Muốn sửa thì ghi «mutating», và chỉ gọi được trên «var».

Vì sao phải ghi ra? Method «mutating» nhận «self» giống như tham số «inout» ở chương 8: sửa xong thì ghi giá trị mới đè lên biến. «let» không cho ghi đè, nên Swift chặn ngay.

Method của class không cần «mutating», vì biến chỉ giữ đường dẫn, mà đường dẫn thì không đổi.`,
      swift({ title: 'Gọi mutating trên let', bad: "cannot use mutating member on immutable value" })`
struct Counter {
    var cups = 0
    mutating func add() { cups += 1 }
}
let counter = Counter()
counter.add()`],
      v: ['trace', { title: 'Giỏ hàng', at: 2, code: swift({ run: '75' })`
struct Cart {
    var prices: [Int] = []
    var total: Int { prices.reduce(0, +) }

    mutating func add(_ price: Int) {
        prices.append(price)
    }
}
var cart = Cart()
cart.add(35)
cart.add(40)
print(cart.total)`, frames: [
        { l: [9], s: { items: [], total: 0 }, n: 'Giỏ trống. «cart» phải là «var».' },
        { l: [10, 6], s: { items: ['35'], total: 35 }, n: '«add» là «mutating» nên thêm được vào «prices».' },
        { l: [11, 6], s: { items: ['35', '40'], total: 75 }, n: 'Thêm món nữa. «total» tự tính lại.' },
        { l: [12, 3], s: { items: ['35', '40'], total: 75 }, o: '75', n: '«reduce(0, +)»: toán tử «+» cũng là một hàm, truyền thẳng vào được.' }] }] },
    { t: 'static: thuộc về cả kiểu', s: 'static', g: 'k', d: [`
~ Độ ngọt là chuyện của **từng ly**. Quy định “tối đa 100% đường” là chuyện của **cả tiệm**, dán một tờ trên tường là đủ.

Property và method thường thuộc về **từng** giá trị. Thêm «static» thì nó thuộc về **chính kiểu đó**, chỉ có một, gọi qua tên kiểu.`,
      swift({ run: '100\nSize M, 50%' })`
struct Drink {
    static let maxSugar = 100
    var sugar: Int

    static func standard() -> Drink {
        Drink(sugar: maxSugar / 2)
    }
}
print(Drink.maxSugar)
let drink: Drink = .standard()   // viết tắt như enum
print("Size M, \(drink.sugar)%")`, `
Với class, dùng «class func» thay cho «static func» nếu muốn lớp con viết lại được.

Hay dùng cho hằng số chung, và cho những cách tạo có sẵn như «.standard()» ở trên.

! «static var» là biến ai cũng sửa được, nên Swift 6 báo lỗi vì không an toàn khi chạy song song. Dùng «static let», hoặc xem khoá Swift Concurrency.`] },
    { t: 'subscript: tự viết dấu ngoặc vuông', s: 'subscript', g: 'm', d: [`
Kệ có hai tầng nhưng bên trong chỉ là một mảng phẳng. Nếu chỗ nào cũng tự viết «items[row * 3 + column]» thì sớm muộn có chỗ viết nhầm. Gói phép tính đó lại một lần là xong.

«subscript» cho phép kiểu của bạn dùng «[...]» như Array và Dictionary. Viết giống computed property, nhưng có tham số. Nhận mấy tham số cũng được, kiểu gì cũng được.

Chỉ nên dùng khi kiểu của bạn đúng là một cái **chứa nhiều thứ**, và phần trong ngoặc là cách chỉ tới một thứ. Việc khác thì method có tên dễ hiểu hơn.`, book('methods', 'Methods', 'subscripts', 'Subscripts')],
      v: ['trace', { title: 'Kệ hai tầng, ba ngăn', code: swift({ run: 'trống\nĐào' })`
struct Shelf {
    var items = Array(repeating: "trống", count: 6)

    subscript(row: Int, column: Int) -> String {
        get { items[row * 3 + column] }
        set { items[row * 3 + column] = newValue }
    }
}
var shelf = Shelf()
print(shelf[1, 0])
shelf[1, 0] = "Đào"
print(shelf[1, 0])`, frames: [
        { l: [2, 9], s: { g: [['·', '·', '·'], ['·', '·', '·']], q: 'shelf' }, n: 'Bên trong chỉ là một mảng 6 phần tử.' },
        { l: [10, 5], s: { g: [['·', '·', '·'], ['·', '·', '·']], at: '10', q: '[1, 0]' }, o: 'trống', n: 'Tầng 1, ngăn 0 là vị trí 1 × 3 + 0 = 3.' },
        { l: [11, 6], s: { g: [['·', '·', '·'], ['Đào', '·', '·']], at: '10', q: '[1, 0] =' }, n: 'Gán thì chạy «set».' },
        { l: [12], s: { g: [['·', '·', '·'], ['Đào', '·', '·']], at: '10', q: '[1, 0]' }, o: 'Đào', n: 'Người dùng kệ không cần biết cách tính vị trí.' }] }] }],
  quiz: [
    { q: 'Method của **class** muốn sửa property thì cần gì?', a: ['mutating', 'Không cần gì', 'static'], c: 1, w: '«mutating» chỉ dành cho kiểu giá trị: struct và enum.' },
    { q: '«Drink.maxSugar» là loại property nào?', a: ['Thuộc từng ly', 'Thuộc về kiểu (static)', 'lazy'], c: 1, w: 'Gọi qua tên kiểu, không cần tạo ly nào.' },
    { q: '«prices["Đào"]» của Dictionary là gì?', a: ['Một method đặc biệt của ngôn ngữ, bạn không tự viết được', 'Một subscript', 'Một closure'], c: 1, w: 'Kiểu của bạn cũng viết được như vậy.' },
    { q: 'Trong struct, method «rename()» sửa «self.name» nhưng quên «mutating». Khi nào biết lỗi?', a: ['Lúc biên dịch', 'Lúc gọi hàm thì crash', 'Không báo gì, tên không đổi'], c: 0, w: 'Method thường xem «self» là hằng, nên dòng gán bị chặn ngay lúc biên dịch.' }]
},
{
  id: 'khoi-tao', name: 'Khởi tạo', sum: 'Tạo ra là phải đủ giá trị, và khởi tạo cũng có thể thất bại.',
  steps: [
    { t: 'Đủ giá trị rồi mới dùng được', s: 'init', g: 'k', d: [`
Object tạo ra còn thiếu một nửa dữ liệu là nguồn lỗi quen thuộc: chỗ này quên gán, chỗ kia đọc phải ô trống. Swift chặn từ gốc: chưa đủ thì **chưa tồn tại**.

Quy tắc duy nhất: khi «init» xong, **mọi** stored property phải có giá trị. Property nào có sẵn giá trị mặc định thì khỏi lo. Property optional kiểu «var» tự bắt đầu bằng «nil».

~ Ly chưa đủ đồ thì chưa được rời quầy pha.`,
      swift({ title: 'Quên một property', bad: "return from initializer without initializing all stored properties" })`
struct Drink {
    var name: String
    var price: Int
    init(name: String) {
        self.name = name
    }
}`],
      v: ['trace', { title: 'Lấp đầy từng ô', at: 1, code: swift({ run: 'Olong 35 M' })`
struct Drink {
    let name: String
    let price: Int
    var size = "M"

    init(name: String) {
        self.name = name
        price = name.count * 7
    }
}
let drink = Drink(name: "Olong")
print(drink.name, drink.price, drink.size)`, frames: [
        { l: [11, 4], s: { size: 'M' }, n: '«size» có giá trị mặc định, điền trước.' },
        { l: [7], s: { size: 'M', name: 'Olong' }, n: '«self.name» là property, «name» là tham số. «let» được gán một lần trong «init».' },
        { l: [8], s: { size: 'M', name: 'Olong', price: 35, done: 1 }, n: 'Điền nốt «price». Bây giờ mới đủ.' },
        { l: [12], s: { size: 'M', name: 'Olong', price: 35, done: 1 }, o: 'Olong 35 M', n: 'Dùng được, chắc chắn không có ô nào bỏ trống.' }] }] },
    { t: 'init gọi init khác', s: 'Gọi init khác', g: 'm', d: [`
Đơn hàng có lúc đến từ màn hình, có lúc đến từ một dòng chữ trong tệp. Mỗi nguồn một «init», nhưng luật thì chỉ nên nằm ở một chỗ.

Có vài cách tạo thì để một «init» làm việc chính, các «init» còn lại gọi nó bằng «self.init». Khỏi chép lại phần gán.`,
      swift({ run: 'Olong 35\nĐào 40' })`
struct Drink {
    let name: String
    let price: Int
}

extension Drink {
    // đọc từ chuỗi như "Đào:40"
    init(line: String) {
        let parts = line.split(separator: ":")
        let price = parts.count > 1 ? Int(parts[1]) ?? 35 : 35
        self.init(name: String(parts[0]), price: price)
    }
}
for text in ["Olong", "Đào:40"] {
    let drink = Drink(line: text)
    print(drink.name, drink.price)
}`, `
! Tự viết «init» **trong** struct thì mất memberwise initializer có sẵn. Viết trong «extension» (chương 21) như trên thì giữ được cả hai.`],
      v: ['sorter', { title: 'Tạo được không?', ask: 'Dòng cuối có biên dịch được không?', yes: 'Được', no: 'Lỗi', items: [
        { code: swift({ solo: 1, run: '' })`
struct Cup { var size = "M"; var sugar = 50 }
let cup = Cup(sugar: 30)`, yes: true, why: 'Memberwise initializer cho bỏ qua property có giá trị mặc định.' },
        { code: swift({ solo: 1, bad: ['missing argument', 'argument'] })`
class Cup { var size = "M" }
let cup = Cup(size: "L")`, yes: false, why: 'Class không có memberwise initializer. Ở đây chỉ có «Cup()».' },
        { code: swift({ solo: 1, bad: 'takes no arguments' })`
struct Cup {
    var size: String
    init() { size = "M" }
}
let cup = Cup(size: "L")`, yes: false, why: 'Đã tự viết «init» trong struct nên bản có sẵn không còn.' }] }] },
    { t: 'init? có thể thất bại', s: 'init?', g: 'm', d: [`
Nhận mã giảm giá bằng «String» thì hàm nào dùng nó cũng phải hỏi lại: đúng dạng chưa, có quá 100% không? Quên một chỗ là lọt. Tốt hơn là kiểm tra **một lần, ở cửa vào**.

«init?» trả về optional: dữ liệu đầu vào không hợp lệ thì «return nil». Nhờ vậy, đã có một «Coupon» trong tay thì chắc chắn nó hợp lệ, không phải kiểm tra lại ở mọi nơi.

«Int("12")» chính là một «init?» như thế.

~ Tờ tiền soi xong mới bỏ vào két. Đã nằm trong két thì không ai soi lại nữa.`,
      swift({ run: '20\nnil' })`
struct Coupon {
    let percent: Int

    init?(_ text: String) {
        guard text.hasPrefix("GIAM"),
              let percent = Int(text.dropFirst(4)),
              1...100 ~= percent else { return nil }
        self.percent = percent
    }
}
print(Coupon("GIAM20")?.percent ?? 0)
print(Coupon("GIAM999") as Any)`, `
«1...100 ~= percent» hỏi số có nằm trong khoảng không, giống «(1...100).contains(percent)».`, book('initialization', 'Initialization')],
      v: ['tabs', { title: 'Thử vài mã', tabs: [
        { name: 'GIAM20', s: { v: 'GIAM20', r: 'percent = 20' }, n: 'Đúng dạng, có số, trong khoảng.' },
        { name: 'GIAMxx', s: { v: 'GIAMxx', r: 'nil' }, n: 'Phần sau không phải số.' },
        { name: 'GIAM999', s: { v: 'GIAM999', r: 'nil' }, n: 'Là số nhưng ngoài khoảng.' },
        { name: 'SALE20', s: { v: 'SALE20', r: 'nil' }, n: 'Sai phần đầu.' }] }] }],
  quiz: [
    { q: 'Struct có «let name: String» và «var note: String?». «init» bắt buộc gán gì?', a: ['Cả hai', 'Chỉ «name»', 'Không cần gán gì'], c: 1, w: '«var» optional tự có giá trị «nil».' },
    { q: 'Khi nào nên dùng «init?»?', a: ['Khi có nhiều property', 'Khi dữ liệu đầu vào có thể không hợp lệ', 'Khi dùng class'], c: 1, w: 'Nơi gọi buộc phải xử lý trường hợp «nil».' },
    { q: 'Muốn thêm «init» mà vẫn giữ memberwise initializer thì viết ở đâu?', a: ['Trong extension', 'Trong struct', 'Không thể'], c: 0, w: 'Viết trong struct thì bản có sẵn biến mất.' },
    { q: 'Hàm «apply(_ coupon: Coupon)» có cần kiểm tra «percent» nằm trong 1...100 không, nếu «Coupon» chỉ tạo được qua «init?» ở trên?', a: ['Có, kiểm tra lại cho chắc', 'Không, giá trị sai không thể trở thành «Coupon»', 'Chỉ cần khi chạy thử'], c: 1, w: 'Kiểu dữ liệu đã giữ lời hứa đó. «percent» là «let» nên về sau cũng không đổi được.' }]
},
{
  id: 'ke-thua', name: 'Kế thừa', sum: 'Lớp con dùng lại lớp cha, viết lại phần khác biệt, và khởi tạo đúng thứ tự.',
  steps: [
    { t: 'Lớp con và override', s: 'override', g: 'k', d: [`
Chỉ **class** mới kế thừa được, và chỉ từ **một** lớp cha. Lớp con có sẵn mọi thứ của cha, thêm được cái mới, và viết lại cái cũ bằng «override».`,
      swift({ run: 'Trà\nTrà sữa, có trân châu', alt: 'Báo lỗi ở «init()». Thêm dòng «init() {}» vào lớp cha là chạy.' })`
class Drink {
    func describe() -> String { "Trà" }
}
class MilkTea: Drink {
    override func describe() -> String {
        super.describe() + " sữa, có trân châu"
    }
}
print(Drink().describe())
print(MilkTea().describe())`, `
- Quên chữ «override» là lỗi biên dịch. Viết «override» mà cha không có hàm đó cũng lỗi. Vậy nên không có chuyện ghi đè nhầm vì gõ sai tên.
- «super» là phần của lớp cha.
- «final» trước «class» hay «func» thì cấm viết lại.

Khi nào nên kế thừa? Đọc thử câu “B **là một loại** A”. “Trà sữa là một loại trà” thì được. “Tiệm là một loại máy in” thì không: tiệm **có** máy in, nên máy in là một property.

! Trong code Swift mới, kế thừa ít gặp hơn ở Java hay C#. Chia sẻ khả năng thì người ta thường dùng protocol (chương 22), dùng được cho cả struct.`] },
    { t: 'Object thật quyết định hàm nào chạy', s: 'Object thật', g: 'c', d: [`
Biến kiểu lớp cha giữ được object của lớp con. Khi gọi hàm đã «override», Swift chạy bản của **object thật**, không phải của kiểu ghi trên biến.

Khả năng này gọi là **đa hình**. Nhờ nó, vòng lặp bên dưới không cần một chuỗi «if» hỏi xem đây là món gì. Mỗi món tự biết phần của mình.`,
      swift({ run: 'Trà\nTrà sữa\nNước ép', alt: 'Báo lỗi ở «init()». Thêm dòng «init() {}» vào lớp cha là chạy.' })`
class Drink { func describe() -> String { "Trà" } }
class MilkTea: Drink {
    override func describe() -> String { "Trà sữa" }
}
class Juice: Drink {
    override func describe() -> String { "Nước ép" }
}
let orders: [Drink] = [Drink(), MilkTea(), Juice()]
for drink in orders {
    print(drink.describe())
}`],
      v: ['tabs', { title: 'Cùng một lời gọi', tabs: [
        { name: 'Drink()', s: { k: 'Drink', r: 'Trà' }, n: 'Đúng là lớp cha.' },
        { name: 'MilkTea()', s: { k: 'MilkTea', r: 'Trà sữa' }, n: 'Biến ghi «Drink», nhưng bên trong là «MilkTea».' },
        { name: 'Juice()', s: { k: 'Juice', r: 'Nước ép' }, n: 'Thêm lớp mới thì vòng lặp không phải sửa gì.' }] }] },
    { t: 'Khởi tạo hai pha', s: 'Hai pha', g: 'c', d: [`
Lớp con khởi tạo theo thứ tự cố định:

- **Pha 1**, từ con lên cha: ai lấp property của người nấy. Con xong phần mình mới gọi «super.init».
- **Pha 2**: mọi thứ đã có giá trị, lúc này mới được sửa property của cha hoặc gọi method.

Vì sao con phải lấp trước? «init» của cha có thể gọi một method mà con đã «override», và method đó đọc property của con. Con chưa lấp thì sẽ đọc phải ô trống. Thứ tự này làm chuyện đó không thể xảy ra.

Có hai loại «init» trong class. Loại thường gọi là **designated**, phải gọi lên cha. Loại «convenience» chỉ gọi ngang sang một «init» khác của chính lớp đó.`,
      swift({ title: 'Gọi lên cha quá sớm', bad: "not initialized at super.init call" })`
class Drink { var name = "Trà" }
class MilkTea: Drink {
    var topping: String
    override init() {
        super.init()
        topping = "Thạch"
    }
}`, book('inheritance', 'Inheritance', 'initialization#Class-Inheritance-and-Initialization', 'Class Inheritance and Initialization')],
      v: ['trace', { title: 'Tạo một MilkTea', at: 3, code: swift({ run: 'Trà sữa Thạch' })`
class Drink {
    var name: String
    init(name: String) { self.name = name }
}
class MilkTea: Drink {
    var topping: String
    init(topping: String) {
        self.topping = topping
        super.init(name: "Trà")
        name += " sữa"
    }
    convenience init() { self.init(topping: "Thạch") }
}
let tea = MilkTea()
print(tea.name, tea.topping)`, frames: [
        { l: [14, 12], s: { ph: 'gọi ngang' }, n: '«convenience init» gọi «init» chính.' },
        { l: [8], s: { top: 'Thạch', ph: 'pha 1' }, n: 'Lớp con lấp phần của mình trước.' },
        { l: [9, 3], s: { top: 'Thạch', name: 'Trà', up: 1, ph: 'pha 1' }, n: 'Rồi mới gọi lên để cha lấp phần của cha.' },
        { l: [10], s: { top: 'Thạch', name: 'Trà sữa', ph: 'pha 2' }, n: 'Đủ hết rồi, bây giờ được sửa «name» của cha.' },
        { l: [15], s: { top: 'Thạch', name: 'Trà sữa' }, o: 'Trà sữa Thạch', n: 'Object sẵn sàng.' }] }] }],
  quiz: [
    { q: 'Struct có kế thừa struct khác được không?', a: ['Được', 'Không', 'Chỉ khi ghi final'], c: 1, w: 'Struct dùng protocol để chia sẻ hành vi, từ chương 22.' },
    { q: 'Trong «init» của lớp con, việc nào làm trước?', a: ['Gọi super.init', 'Gán property của lớp con', 'Gọi method của cha'], c: 1, w: 'Lấp phần của mình rồi mới gọi lên cha.' },
    { q: '«let d: Drink = MilkTea()». «d.describe()» chạy bản nào?', a: ['Của Drink', 'Của MilkTea', 'Cả hai'], c: 1, w: 'Object thật quyết định.' },
    { q: 'Cần cho «Drink» (struct), «Cake» (struct) và «GiftCard» (class) cùng có hàm «label()». Cách nào được?', a: ['Tạo lớp cha «Item» cho cả ba', 'Một protocol mà cả ba cùng cam kết', 'Không làm được'], c: 1, w: 'Struct không kế thừa được. Protocol thì struct, enum, class đều dùng được.' }]
});
