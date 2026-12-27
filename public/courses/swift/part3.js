part('Tự tạo kiểu',
{
  id: 'enum', name: 'Enum', sum: 'Một kiểu chỉ nhận vài giá trị đã liệt kê, và mỗi giá trị có thể mang theo dữ liệu riêng.',
  steps: [
    { t: 'Liệt kê các giá trị hợp lệ bằng enum', s: 'Enum là gì', g: 'k', d: [`
Nếu bạn lưu size bằng chuỗi «"large"» thì sớm muộn cũng có người gõ «"Large"» hoặc «"lagre"». Chương trình vẫn chạy bình thường, chỉ có điều tính tiền sai.

**Enum** là một kiểu chỉ nhận những giá trị mà bạn đã liệt kê sẵn. Gõ sai tên thì trình biên dịch báo ngay, còn «switch» thì biết bạn đang bỏ sót trường hợp nào.`, swift({ run: 'Thêm 10\n3' })`
enum Size: CaseIterable {
    case small, medium, large
}

let size: Size = .large   // biết kiểu rồi thì viết tắt
switch size {
case .small, .medium: print("Giá gốc")
case .large: print("Thêm 10")
}
print(Size.allCases.count)`, `
Vì đã xét đủ ba case nên «switch» ở đây không cần «default». Sau này bạn thêm một size mới, tất cả những «switch» chưa xử lý nó sẽ báo lỗi, tức là trình biên dịch đã chỉ sẵn cho bạn từng chỗ phải sửa.

Khi ghi «CaseIterable» sau dấu hai chấm, enum có thêm «allCases», một danh sách gồm tất cả các case.`] },
    { t: 'Kèm dữ liệu riêng vào từng case', s: 'Giá trị đi kèm', g: 'k', d: [`
Giả sử bạn lưu trạng thái của một đơn hàng bằng bốn biến «isReady», «isCancelled», «percent» và «table». Theo cách lưu này, một đơn hoàn toàn có thể vừa sẵn sàng vừa đã huỷ, và khi kiểu dữ liệu đã cho phép thì sớm muộn cũng có một đơn như vậy. Enum chỉ cho tồn tại những trạng thái **có nghĩa**.

Mỗi case có thể mang theo dữ liệu của riêng nó, gọi là **associated value**, và mỗi case mang một loại dữ liệu khác nhau cũng được.`, swift({ run: 'Đang pha 40%\nBàn 5\nĐã huỷ' })`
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
Với cách viết này, đơn đã huỷ không thể có số bàn, đơn giản vì chẳng có nơi nào để ghi số bàn vào.

Optional mà bạn đã học cũng chính là một enum kiểu này, gồm hai case «.some(giá trị)» và «.none».`],
      v: ['tabs', { title: 'Mỗi case mang theo dữ liệu gì?', tabs: [
        { name: 'brewing', s: { c: '.brewing', v: ['40'], r: 'Đang pha 40%' }, n: 'Mang theo phần trăm đã pha. «case .brewing(let percent)» lấy con số đó ra để dùng.' },
        { name: 'ready', s: { c: '.ready', v: ['bàn 5'], r: 'Bàn 5' }, n: 'Mang theo số bàn.' },
        { name: 'cancelled', s: { c: '.cancelled', r: 'Đã huỷ' }, n: 'Không mang gì theo, vì đơn đã huỷ thì chẳng cần số bàn hay phần trăm.' }] }] },
    { t: 'Đổi qua lại giữa enum và chuỗi, số', s: 'Raw value', g: 'm', d: [`
Khi lưu xuống tệp hay gửi lên server, bạn chỉ gửi được chữ và số, còn «.medium» thì bên kia không hiểu là gì. Vì vậy cần một cách đổi qua lại giữa enum và chuỗi hoặc số.

Bạn ghi thêm một kiểu sau tên enum, và mỗi case sẽ có một **raw value** cố định thuộc kiểu đó. Nếu là «String» mà bạn không ghi gì thêm, raw value chính là tên của case. Nếu là «Int», Swift tự đếm tăng dần.

! Raw value và associated value rất dễ bị nhầm với nhau. Raw value gắn chặt với case, lúc nào cũng như nhau. Associated value thì được đưa vào mỗi lần bạn tạo giá trị, nên mỗi lần một khác.`],
      v: ['trace', { title: 'Từ enum ra chuỗi, rồi đổi ngược lại', code: swift({ run: 'M\nmedium\nnil' })`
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
        { l: [5], s: { v: '.medium', raw: '"M"', back: 1 }, o: 'M', n: 'Từ enum ra chuỗi thì lúc nào cũng được.' },
        { l: [6, 7], s: { v: '.medium', raw: '"M"' }, o: 'medium', n: 'Từ chuỗi về enum thì có thể sai, nên bạn nhận về optional.' },
        { l: [9], s: { v: 'nil', raw: '"XXL"' }, o: 'nil', n: 'Không có case nào ứng với “XXL”.' }] }] },
    { t: 'Tạo dữ liệu dạng cây bằng enum', s: 'indirect', g: 'm', d: [`
Dữ liệu dạng cây, chẳng hạn một combo gồm hai combo nhỏ hơn, đòi hỏi một case chứa được giá trị của chính enum đó. Muốn vậy, bạn thêm chữ «indirect» ở đầu.

Swift bắt ghi ra vì nó cần biết trước mỗi giá trị chiếm bao nhiêu bộ nhớ, mà một giá trị chứa chính nó thì không tính được. Khi thấy «indirect», Swift cất phần bên trong ở một vùng nhớ khác và chỉ giữ lại địa chỉ dẫn tới đó.`, swift({ run: '60' })`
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
    { q: 'Lợi ích lớn nhất của «switch» trên enum mà không có «default»?', a: ['Thêm case mới là được báo mọi nơi cần sửa', 'Chương trình chạy nhanh hơn vì có ít nhánh hơn', 'Code ngắn hơn vì bỏ được nhánh nằm cuối cùng'], c: 0, w: 'Nếu có «default», case mới sẽ âm thầm rơi vào đó và không ai được nhắc.' },
    { q: '«case ready(table: Int)» có gì?', a: ['Raw value', 'Associated value', 'Giá trị mặc định'], c: 1, w: 'Mỗi lần tạo giá trị, bạn đưa vào một số bàn khác nhau.' },
    { q: 'Vì sao «Size(rawValue: "M")» trả về optional?', a: ['Vì chuỗi có thể không ứng với case nào', 'Vì bên trong, enum nào cũng là optional', 'Vì việc tìm case chậm nên phải chờ kết quả'], c: 0, w: 'Gặp một chuỗi lạ như «"XXL"», kết quả là «nil».' }]
},
{
  id: 'struct-class', name: 'Struct và class', sum: 'Khi nào mỗi nơi có một bản riêng, khi nào nhiều nơi dùng chung một object.',
  steps: [
    { t: 'Gom dữ liệu liên quan vào một struct', s: 'Struct', g: 'k', d: [`
Bạn có thể lưu thực đơn bằng hai mảng song song, một mảng tên và một mảng giá. Nhưng chỉ cần xoá nhầm một bên là mọi món đứng sau đều sai giá. Dữ liệu nào đi cùng nhau thì nên được giữ cùng nhau.

**Struct** gộp các dữ liệu liên quan, kèm theo những hàm làm việc với chúng, thành một kiểu mới. Mỗi mẩu dữ liệu bên trong gọi là một **property**.

Swift còn tạo sẵn cho bạn hàm khởi tạo nhận đủ các property, gọi là **memberwise initializer**:`, swift({ run: 'Olong 35\nĐào 40' })`
struct Drink {
    let name: String
    var price: Int
}

let olong = Drink(name: "Olong", price: 35)
var peach = Drink(name: "Đào", price: 38)
peach.price = 40
print(olong.name, olong.price)
print(peach.name, peach.price)`, `
Vì «olong» được khai báo bằng «let» nên bạn không sửa được **bất cứ** property nào của nó, kể cả «var price». Với struct, sửa một phần nghĩa là đã sửa **cả giá trị**. Bạn hãy nhớ điểm này, hai bước sau đều dựa vào nó.`] },
    { t: 'Gán struct là tạo một bản sao', s: 'Sao chép', g: 'c', d: [`
Khi bạn đưa một mảng cho hàm do người khác viết, làm sao biết hàm đó có sửa mảng của bạn hay không? Ở nhiều ngôn ngữ, bạn phải mở code của hàm ra đọc. Trong Swift thì khỏi cần, vì hàm chỉ nhận được một bản riêng, trừ khi chính bạn cho mượn mảng bằng dấu «&» như ở chương 8.

Struct là **kiểu giá trị**. Mỗi lần bạn gán nó cho biến khác hoặc truyền vào hàm, bên nhận có một bản riêng. Enum, số, chuỗi, Array, Set và Dictionary cũng hoạt động như vậy.

~ Hai khách cùng gọi một món thì mỗi người vẫn có ly của mình. An thêm đường vào ly của An thì ly của Bình không ngọt lên.

Có thể bạn lo rằng sao chép một mảng lớn sẽ chậm. Thật ra lúc gán, hai bên vẫn dùng chung bộ nhớ, và Array chỉ sao chép khi một bên bắt đầu sửa. Cách làm này gọi là **copy-on-write**.`],
      v: ['trace', { title: 'Hai ly riêng', code: swift({ run: 'S L' })`
struct Cup { var size = "S" }

let a = Cup()
var b = a
b.size = "L"
print(a.size, b.size)`, frames: [
        { l: [3], s: { a: 'S' }, n: 'Một ly size S.' },
        { l: [4], s: { a: 'S', b: 'S' }, n: 'Khi gán, bạn có thêm một ly nữa giống hệt.' },
        { l: [5], s: { a: 'S', b: 'L' }, n: 'Đổi «b» không ảnh hưởng gì tới «a».' },
        { l: [6], s: { a: 'S', b: 'L' }, o: 'S L', n: 'Hai giá trị độc lập.' }] }] },
    { t: 'Gán class là dùng chung một object', s: 'Dùng chung', g: 'c', d: [`
**Class** là **kiểu tham chiếu**. Biến không chứa object mà chỉ giữ một đường dẫn tới nó. Khi gán sang biến khác, bạn có thêm một đường dẫn nữa, còn object thì vẫn chỉ có một.

Từ đó sinh ra vài điểm khác với struct:

- «===» cho biết hai biến có đang trỏ tới cùng **một** object hay không.
- «let» chỉ giữ cố định đường dẫn, nên property «var» bên trong object vẫn sửa được.
- Class không có sẵn memberwise initializer. Bạn phải tự viết «init», hoặc cho mọi property một giá trị ban đầu.

~ Hai vợ chồng dùng chung một thẻ thành viên. Người này tích điểm thì người kia mở ra cũng thấy điểm tăng.

! Dùng chung vừa tiện vừa nguy hiểm. Khi object bị đổi, bạn không biết **ai** đã đổi nó. Vì vậy chỉ nên dùng class khi bạn thật sự muốn nhiều nơi cùng dùng một object.`],
      v: ['trace', { title: 'Một thẻ, hai người', code: swift({ run: '50\ntrue' })`
class Member { var points = 0 }

let a = Member()
let b = a
b.points = 50
print(a.points)
print(a === b)`, frames: [
        { l: [3], s: { p: 0 }, n: 'Tạo một object và cho «a» trỏ tới nó.' },
        { l: [4], s: { p: 0, b: 1 }, n: '«b» trỏ tới **cùng** object đó, không có object nào mới.' },
        { l: [5], s: { p: 50, b: 1 }, n: 'Lần này sửa qua «b». Hai biến là «let» nhưng «points» là «var» nên vẫn sửa được.' },
        { l: [6], s: { p: 50, b: 1 }, o: '50', n: 'Nhìn qua «a» cũng thấy 50 điểm.' },
        { l: [7], s: { p: 50, b: 1 }, o: 'true', n: 'Cùng một object.' }] }] },
    { t: 'Khi nào dùng struct, khi nào dùng class', s: 'Chọn loại nào', g: 't', d: [`
Bạn cứ chọn **struct** trước. Không có ai từ nơi khác lén sửa được dữ liệu của bạn, nên code dễ đoán hơn nhiều. Chỉ khi thật sự cần nhiều nơi dùng chung **một** object thì bạn mới chuyển sang class.

Nếu còn phân vân, hãy tưởng tượng có hai giá trị giống hệt nhau, rồi tráo chúng cho nhau xem có ai nhận ra không. Tráo hai tờ giá 35 nghìn thì chẳng ai biết, nên giá là struct. Tráo hai thẻ thành viên cùng có 50 điểm thì khách phản đối ngay, vì mỗi thẻ là của một người, nên thẻ là class.

Thư viện của Apple cũng chia như vậy: mỗi view trong SwiftUI là một struct, còn mỗi dòng dữ liệu trong SwiftData là một class.`, book('classesandstructures', 'Structures and Classes')],
      v: ['decide', { title: 'Struct, class hay enum?', nodes: {
        start: { q: 'Giá trị chỉ là một trong vài khả năng đã biết?', y: 'en', n: 'b' }, en: { r: 'enum', d: 'Ví dụ size, trạng thái đơn.' },
        b: { q: 'Nhiều nơi cần cùng nhìn thấy một thay đổi?', y: 'cl', n: 'c' }, cl: { r: 'class', d: 'Ví dụ kho hàng chung, kết nối tới máy in.' },
        c: { q: 'Bạn phải kế thừa một class có sẵn?', y: 'cl2', n: 'st' }, cl2: { r: 'class', d: 'Chỉ class mới kế thừa được.' }, st: { r: 'struct', d: 'Lựa chọn mặc định.' } } }] }],
  quiz: [
    { q: '«let order = Order()» với «struct Order { var cups = 1 }». «order.cups = 2» thì sao?', a: ['Được', 'Lỗi biên dịch', 'Crash'], c: 1, w: 'Với struct, «let» khoá luôn cả các property bên trong. Nếu «Order» là class thì dòng này chạy được.' },
    { q: 'Truyền một Array vào hàm rồi hàm sửa bản của nó. Mảng gốc?', a: ['Bị sửa theo', 'Không đổi', 'Rỗng'], c: 1, w: 'Array là kiểu giá trị, nên hàm chỉ sửa trên bản của riêng nó.' },
    { q: '«a === b» hỏi điều gì?', a: ['Nội dung giống nhau không', 'Có cùng là một object không', 'Cùng kiểu không'], c: 1, w: 'Muốn so nội dung thì dùng «==», và kiểu đó phải tuân theo «Equatable», sẽ học ở chương 23.' },
    { q: 'Màn hình giỏ hàng và màn hình thanh toán phải luôn thấy cùng một giỏ. Giỏ hàng nên là gì?', a: ['struct, mỗi màn hình giữ một bản', 'class, hai màn hình giữ cùng một object', 'enum'], c: 1, w: 'Nếu là struct, mỗi màn hình có một bản riêng, và thêm món ở màn hình này thì màn hình kia không hề biết.' },
    { q: '«var a = [1, 2]; var b = a; b.append(3)». «a.count» là mấy?', a: ['2', '3', 'Lỗi biên dịch'], c: 0, w: 'Array là struct, nên «b» là một bản riêng. Thêm phần tử vào «b» không ảnh hưởng gì tới «a».' }]
},
{
  id: 'property', name: 'Property', sum: 'Lưu sẵn, tính khi được hỏi, theo dõi thay đổi, gói một quy tắc để dùng nhiều nơi, và chỉ tới một property bằng key path.',
  steps: [
    { t: 'Stored property và lazy', s: 'Lưu sẵn, lazy', g: 'k', d: [`
**Stored property** là loại property quen thuộc nhất, giá trị của nó nằm thật trong bộ nhớ của struct hay class.

Có những giá trị tốn công tạo ra mà chưa chắc đã dùng tới. Khi đó bạn thêm «lazy» để Swift chỉ tạo nó ở **lần dùng đầu tiên**. Property loại này phải khai báo bằng «var».

Đoạn code dưới đây in “Mở tiệm” trước rồi mới tới “Đang đọc sách công thức”. Nghĩa là lúc object vừa tạo xong, «recipe» vẫn chưa được tính.`, swift({ run: 'Mở tiệm\nĐang đọc sách công thức\nTrà, sữa' })`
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
print(shop.recipe)`, `
! «lazy» chỉ tính đúng **một lần** rồi giữ kết quả đó mãi. Nếu sau đó dữ liệu gốc thay đổi, nó cũng không tính lại.`] },
    { t: 'Computed property tính lại mỗi lần đọc', s: 'Computed', g: 'k', d: [`
Nếu bạn lưu cả «price», «count» lẫn «total» thì sẽ có ngày ai đó sửa «count» mà quên sửa «total». Hai con số không khớp nhau, và bạn chẳng biết nên tin số nào. Cách chắc chắn nhất là đừng lưu những gì **tính ra được**.

**Computed property** không lưu gì cả. Mỗi lần bạn đọc, nó tính lại từ các property khác nên kết quả luôn khớp. Nếu chỉ cho đọc, bạn viết thẳng phép tính, không cần chữ «get».

Muốn gán được cho nó thì thêm phần «set». Giá trị vừa được gán có sẵn tên là «newValue».

Vì lần đọc nào cũng tính lại, computed property nên chạy nhanh và không gây ra tác động gì khác. Việc nào tính lâu, phải đọc tệp hay gọi mạng thì bạn nên viết thành hàm, vì dấu «()» sẽ nhắc người gọi rằng có việc đang được làm.`],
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
        { l: [10, 5], s: { price: 200, tax: 220, set: 1 }, n: 'Gán vào «withTax» thì «set» chạy, và nó sửa «price».' },
        { l: [11], s: { price: 200, tax: 220 }, o: '200', n: 'Giá gốc đã đổi theo.' }] }] },
    { t: 'Chạy thêm code mỗi khi property đổi', s: 'willSet, didSet', g: 'm', d: [`
Đôi khi bạn muốn làm thêm một việc mỗi khi property được gán. Swift cho bạn gắn code vào hai thời điểm:

- «willSet» chạy **trước** khi giá trị đổi, và có sẵn «newValue».
- «didSet» chạy **sau** khi giá trị đã đổi, và có sẵn «oldValue».

Hai đoạn này chạy cả khi bạn gán lại đúng giá trị cũ, nhưng **không** chạy cho những dòng gán viết ngay trong «init» của kiểu đó, vì lúc ấy giá trị đang được tạo ra chứ chưa phải là thay đổi.

Chúng hợp khi thay đổi kéo theo **một việc khác**, như báo cho người dùng, ghi nhật ký hay lưu xuống tệp. Còn nếu bạn chỉ muốn tính một giá trị dựa trên giá trị kia thì computed property gọn hơn, và không có gì để quên cập nhật.`],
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
        { l: [11], s: { stock: 5 }, n: 'Lúc khởi tạo thì cả «willSet» lẫn «didSet» đều không chạy.' },
        { l: [12, 3], s: { stock: 5, w: 'sắp là 1' }, o: '5 → 1', n: 'Trước khi đổi, «stock» vẫn là 5.' },
        { l: [4, 5, 6], s: { stock: 1, w: 'sắp là 1', d: 'trước là 5' }, o: 'Sắp hết!', n: 'Sau khi đổi, «stock» là 1 và «oldValue» là 5.' }] }] },
    { t: 'Dùng lại một quy tắc với property wrapper', s: 'Property wrapper', g: 'm', d: [`
Giả sử có nhiều property cùng theo một quy tắc, chẳng hạn luôn phải nằm trong khoảng 0 tới 100. Thay vì chép quy tắc đó ở từng nơi, bạn viết nó một lần thành **property wrapper** rồi gắn vào property bằng «@Tên».

Property wrapper là một kiểu có ghi «@propertyWrapper» và có property tên «wrappedValue». Trong SwiftUI, «@Binding», «@Environment» và «@AppStorage» đều là property wrapper. «@State» trước đây cũng vậy, tới Xcode 27 thì nó được viết lại thành macro (chương 28), còn cách dùng vẫn như cũ.

Bên dưới, Swift chỉ viết hộ bạn vài dòng code. Nó tạo thêm một property ẩn tên «_sugar» kiểu «Percent», rồi biến «sugar» thành computed property đọc và ghi qua property ẩn đó.`],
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
        { l: [10, 12], s: { sugar: 0 }, n: 'Nhìn từ bên ngoài, «sugar» là một «Int» bình thường.' },
        { l: [13, 6], s: { v: 50, sugar: 50 }, n: 'Phép gán đi qua «set» của wrapper.' },
        { l: [14], s: { v: 50, sugar: 50 }, o: '50', n: 'Đọc đi qua «get».' },
        { l: [15, 6], s: { v: 170, sugar: 100 }, n: '170 bị kéo về 100.' },
        { l: [16], s: { v: 170, sugar: 100 }, o: '100', n: 'Trong struct không có dòng kiểm tra nào cả. Chữ «private» ở dòng 3 dùng để giấu «value» đi, chương 26 sẽ nói kỹ.' }] }] },
    { t: 'Đọc thêm thông tin từ wrapper bằng dấu $', s: 'Dấu $ của wrapper', g: 'k', d: [`
Khách kéo thanh độ ngọt tới 170 và wrapper lặng lẽ sửa về 100. Màn hình muốn biết con số **vừa bị sửa** để nhắc khách một câu, nhưng đọc «sugar» thì chỉ thấy 100, giống hệt lúc khách tự chọn 100.

Ngoài giá trị chính, wrapper đưa ra được thêm một giá trị nữa tên là «projectedValue». Bên ngoài đọc nó bằng cách đặt dấu «$» trước tên property. Giá trị đó là gì thì do người viết wrapper quyết định, trong ví dụ này là «true» nếu lần gán vừa rồi bị sửa lại.

Người học SwiftUI gặp dấu «$» gần như mỗi ngày. Với «@State var name = ""», «name» là chuỗi, còn «$name» là một **Binding**, tức là đường vừa đọc vừa ghi vào đúng biến đó. Ô nhập chữ cần «$name» vì nó phải ghi những gì khách gõ trở lại biến của bạn.

Ví dụ còn cho thấy cách đặt giá trị ban đầu. Viết «= 50» sau một property có wrapper thì Swift gọi «init(wrappedValue: 50)» của wrapper đó.`, book('properties', 'Properties')],
      v: ['trace', { title: 'Biết con số vừa bị sửa', code: swift({ run: '50 false\n100 true' })`
@propertyWrapper
struct Percent {
    private var value = 0
    var projectedValue = false

    init(wrappedValue: Int) {
        self.wrappedValue = wrappedValue
    }

    var wrappedValue: Int {
        get { value }
        set {
            value = min(max(newValue, 0), 100)
            projectedValue = value != newValue
        }
    }
}
struct Cup { @Percent var sugar = 50 }

var cup = Cup()
print(cup.sugar, cup.$sugar)
cup.sugar = 170
print(cup.sugar, cup.$sugar)`, frames: [
        { l: [20, 18, 6, 7], s: { v: 50, sugar: 50, d: 'false' }, n: 'Giá trị ban đầu 50 đi vào wrapper qua «init(wrappedValue:)».' },
        { l: [21], s: { v: 50, sugar: 50, d: 'false' }, o: '50 false', n: '«cup.sugar» là số, còn «cup.$sugar» là câu trả lời “có bị sửa không”.' },
        { l: [22, 13], s: { v: 170, sugar: 100, d: 'false' }, n: '170 bị kéo về 100.' },
        { l: [14], s: { v: 170, sugar: 100, d: 'true' }, n: '100 khác với 170, nên wrapper ghi lại là vừa sửa.' },
        { l: [23], s: { v: 170, sugar: 100, d: 'true' }, o: '100 true', n: 'Màn hình đọc «$sugar» là biết để nhắc khách.' }] }] },
    { t: 'Chỉ tới một property bằng key path', s: 'Key path', g: 'k', d: [`
Bạn viết một hàm cộng giá của mọi món, rồi lại viết một hàm cộng số ly còn lại của mọi món. Hai hàm giống hệt nhau, chỉ khác đúng tên property. Bạn cần một cách để **đưa tên property vào hàm** như đưa một tham số.

**Key path** làm được việc đó. «\\Drink.price» không phải là giá của món nào cả, nó chỉ mô tả đường đi tới «price» của một «Drink» bất kỳ. Có trong tay một món cụ thể, bạn đọc theo đường đó bằng «[keyPath:]»:`, swift({ run: '70\n8' })`
struct Drink {
    let name: String
    let price: Int
    let stock: Int
}
let menu = [
    Drink(name: "Olong", price: 30, stock: 5),
    Drink(name: "Đào", price: 40, stock: 3)
]

func sum(_ key: KeyPath<Drink, Int>) -> Int {
    menu.reduce(0) { $0 + $1[keyPath: key] }
}
print(sum(\.price))
print(sum(\.stock))`, `
Khi Swift đã biết kiểu, bạn bỏ tên kiểu đi và viết «\\.price» là đủ.

Nơi nào cần một closure chỉ để lấy một property, bạn cũng đưa key path vào được, nên «menu.map(\\.name)» và «menu.map { $0.name }» cho cùng kết quả.

~ Key path giống dòng chữ “ô thứ hai, bên phải” viết cho người đi lấy đồ. Dòng chữ không chứa món đồ nào, nhưng đem tới kệ nào cũng lấy ra được đúng ô đó.

Các thư viện của Apple dùng key path rất nhiều. SwiftUI hỏi «ForEach(menu, id: \\.name)» để biết phân biệt các dòng theo property nào, còn SwiftData xếp dữ liệu bằng «SortDescriptor(\\.price)».`, book('expressions#Key-Path-Expression', 'Key-Path Expression')],
      v: ['tabs', { title: 'Cùng một mảng, đổi key path', tabs: [
        { name: '\\.name', s: { k: 'menu.map(\\.name)', r: ['Olong', 'Đào'], h: 'name' }, n: 'Lấy tên của từng món.' },
        { name: '\\.price', s: { k: 'menu.map(\\.price)', r: ['30', '40'], h: 'price' }, n: 'Cùng một lời gọi, chỉ đổi key path là ra giá.' },
        { name: '\\.name.count', s: { k: 'menu.map(\\.name.count)', r: ['5', '3'], h: 'name' }, n: 'Đường đi có thể dài nhiều chặng, ở đây là tới «name» rồi tới «count» của tên đó.' }] }] }],
  quiz: [
    { q: 'Tổng tiền luôn bằng giá nhân số lượng. Nên để tổng tiền là gì?', a: ['Stored property', 'Computed property', 'lazy'], c: 1, w: 'Nếu lưu riêng, sẽ có ngày ai đó quên cập nhật. Còn «lazy» thì chỉ tính một lần rồi giữ mãi kết quả cũ.' },
    { q: 'Trong «didSet», giá trị cũ nằm ở đâu?', a: ['newValue', 'oldValue', 'Mất rồi'], c: 1, w: 'Lúc «didSet» chạy, property đã mang giá trị mới rồi.' },
    { q: 'Property wrapper giúp gì?', a: ['Dùng lại một quy tắc cho nhiều property', 'Làm property chạy nhanh hơn', 'Biến struct thành class'], c: 0, w: 'Bạn viết quy tắc ở một nơi, rồi gắn «@» vào mọi property cần tới nó.' },
    { q: '«lazy var total = price * count». Đọc «total» xong mới đổi «count». Đọc lại thì «total» thế nào?', a: ['Tính lại theo «count» mới', 'Vẫn là số cũ', 'Crash'], c: 1, w: '«lazy» chỉ tính đúng một lần. Nếu muốn lúc nào cũng đúng thì phải dùng computed property.' },
    { q: 'Trong SwiftUI có «@State var name = ""», và ô nhập chữ viết «TextField("Tên", text: $name)». Vì sao đưa «$name» mà không đưa «name»?', a: ['Vì ô nhập chữ cần ghi lại vào đúng biến đó', 'Vì đọc «$name» nhanh hơn là đọc thẳng «name»', 'Vì «$name» đổi chuỗi sang kiểu mà ô nhập chữ cần'], c: 0, w: '«$name» là «projectedValue», ở đây là một Binding. Có nó thì ô nhập chữ vừa đọc vừa ghi được vào đúng biến của bạn.' }]
},
{
  id: 'method', name: 'Method và subscript', sum: 'Hàm nằm trong một kiểu, phần thuộc về cả kiểu, và cách tự định nghĩa dấu ngoặc vuông.',
  steps: [
    { t: 'Cho method sửa struct bằng mutating', s: 'mutating', g: 'k', d: [`
**Method** là hàm nằm bên trong một kiểu, nên nó dùng thẳng được các property của kiểu đó. Bên trong method, «self» là chính giá trị đang gọi, và bạn chỉ cần viết ra khi có hai tên trùng nhau.

Với struct và enum, method mặc định **không được sửa** property. Muốn sửa, bạn ghi «mutating» ở đầu, và từ đó method chỉ gọi được trên một biến «var».

Lý do nằm ở cách Swift chạy nó. Method «mutating» nhận «self» giống như một tham số «inout» ở chương 8, sửa xong thì ghi giá trị mới đè lên biến. Một hằng «let» không cho ghi đè, nên Swift chặn từ lúc biên dịch.

Method của class không cần «mutating», vì biến chỉ giữ đường dẫn tới object, mà đường dẫn thì vẫn như cũ.`, swift({ title: 'Gọi mutating trên let', bad: "cannot use mutating member on immutable value" })`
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
        { l: [9], s: { items: [], total: 0 }, n: 'Giỏ đang trống. «cart» phải khai báo bằng «var».' },
        { l: [10, 6], s: { items: ['35'], total: 35 }, n: '«add» là «mutating» nên thêm được giá vào «prices».' },
        { l: [11, 6], s: { items: ['35', '40'], total: 75 }, n: 'Thêm một món nữa, «total» tự tính lại.' },
        { l: [12, 3], s: { items: ['35', '40'], total: 75 }, o: '75', n: 'Trong «reduce(0, +)», toán tử «+» cũng là một hàm nên truyền thẳng vào được.' }] }] },
    { t: 'Property và method chung của cả kiểu', s: 'static', g: 'k', d: [`
Property và method mà bạn viết từ đầu tới giờ thuộc về **từng** giá trị. Khi thêm «static», chúng thuộc về **chính kiểu đó**, cả chương trình chỉ có một, và bạn gọi qua tên kiểu.

~ Độ ngọt là chuyện của **từng ly**. Còn quy định “tối đa 100% đường” là của **cả tiệm**, chỉ cần dán một tờ trên tường.`, swift({ run: '100\nSize M, 50%' })`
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
Bạn sẽ hay dùng «static» cho các hằng số chung và cho những cách tạo có sẵn như «.standard()» ở trên.

Với class, nếu muốn lớp con viết lại được thì bạn dùng «class func» thay cho «static func».

! Nơi nào cũng sửa được một «static var», nên khi nhiều việc chạy song song, hai nơi có thể sửa nó cùng lúc và làm hỏng dữ liệu. Swift 6 báo lỗi ở dòng khai báo, trừ khi biến được giao cho một actor canh giữ (chương 29), như «MainActor» trong dự án app mới. Dùng «static let» thì không phải lo chuyện này.`] },
    { t: 'Tự định nghĩa dấu ngoặc vuông với subscript', s: 'subscript', g: 'm', d: [`
Kệ trong ví dụ có hai tầng, nhưng bên trong chỉ là một mảng phẳng. Nếu nơi nào cần lấy đồ cũng tự viết «items[row * 3 + column]» thì thế nào cũng có người viết nhầm. Tốt hơn là gói phép tính đó lại một lần.

«subscript» cho phép kiểu của bạn dùng được dấu «[...]» như Array và Dictionary. Cách viết giống computed property, chỉ khác là có tham số, và bạn muốn nhận mấy tham số, thuộc kiểu gì cũng được.

Bạn chỉ nên dùng subscript khi kiểu của mình thật sự **chứa nhiều phần tử**, và phần trong ngoặc cho biết lấy phần tử nào. Với những việc khác, một method có tên rõ ràng vẫn dễ hiểu hơn.`, book('methods', 'Methods', 'subscripts', 'Subscripts')],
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
        { l: [2, 9], s: { g: [['·', '·', '·'], ['·', '·', '·']], q: 'shelf' }, n: 'Bên trong chỉ là một mảng có 6 phần tử.' },
        { l: [10, 5], s: { g: [['·', '·', '·'], ['·', '·', '·']], at: '10', q: '[1, 0]' }, o: 'trống', n: 'Tầng 1, ngăn 0 ứng với vị trí 1 × 3 + 0 = 3.' },
        { l: [11, 6], s: { g: [['·', '·', '·'], ['Đào', '·', '·']], at: '10', q: '[1, 0] =' }, n: 'Gán thì chạy «set».' },
        { l: [12], s: { g: [['·', '·', '·'], ['Đào', '·', '·']], at: '10', q: '[1, 0]' }, o: 'Đào', n: 'Người dùng kệ không cần biết cách tính vị trí.' }] }] }],
  quiz: [
    { q: 'Method của **class** muốn sửa property thì cần gì?', a: ['mutating', 'Không cần gì', 'static'], c: 1, w: '«mutating» chỉ dành cho kiểu giá trị, tức là struct và enum.' },
    { q: '«Drink.maxSugar» là loại property nào?', a: ['Thuộc từng ly', 'Thuộc về kiểu (static)', 'lazy'], c: 1, w: 'Bạn gọi nó qua tên kiểu mà không cần tạo ly nào cả.' },
    { q: '«prices["Đào"]» của Dictionary là gì?', a: ['Một method đặc biệt của ngôn ngữ, bạn không tự viết được', 'Một subscript', 'Một closure'], c: 1, w: 'Kiểu do bạn viết cũng có thể có dấu ngoặc vuông như vậy.' },
    { q: 'Trong struct, method «rename()» sửa «self.name» nhưng quên «mutating». Khi nào biết lỗi?', a: ['Lúc biên dịch', 'Lúc gọi hàm thì crash', 'Không báo gì, tên không đổi'], c: 0, w: 'Trong method thường, «self» là hằng, nên dòng gán bị chặn ngay lúc biên dịch.' }]
},
{
  id: 'khoi-tao', name: 'Khởi tạo', sum: 'Vì sao phải đủ giá trị mới tạo được, khi nào được phép thất bại, và cách chuẩn bị một giá trị ban đầu phức tạp.',
  steps: [
    { t: 'Mọi property phải có giá trị lúc khởi tạo', s: 'init', g: 'k', d: [`
Một object được tạo ra mà còn thiếu nửa dữ liệu là nguồn lỗi rất quen: một nơi quên gán, và nơi khác đọc phải ô trống. Swift chặn chuyện này từ gốc bằng cách không cho object **tồn tại** khi chưa có đủ dữ liệu.

Bạn chỉ cần nhớ một quy tắc: khi «init» chạy xong, **mọi** stored property phải có giá trị. Property nào đã có giá trị mặc định thì bạn không phải lo, còn property optional khai báo bằng «var» thì tự bắt đầu bằng «nil».

~ Ly chưa đủ đồ thì chưa được rời quầy pha.`, swift({ title: 'Quên một property', bad: "return from initializer without initializing all stored properties" })`
struct Drink {
    var name: String
    var price: Int
    init(name: String) {
        self.name = name
    }
}`],
      v: ['trace', { title: 'Gán đủ giá trị cho từng property', at: 1, code: swift({ run: 'Olong 35 M' })`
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
        { l: [11, 4], s: { size: 'M' }, n: '«size» đã có giá trị mặc định nên được điền trước.' },
        { l: [7], s: { size: 'M', name: 'Olong' }, n: '«self.name» là property, còn «name» là tham số. Một «let» được gán đúng một lần trong «init».' },
        { l: [8], s: { size: 'M', name: 'Olong', price: 35, done: 1 }, n: 'Điền nốt «price» thì mới đủ.' },
        { l: [12], s: { size: 'M', name: 'Olong', price: 35, done: 1 }, o: 'Olong 35 M', n: 'Bây giờ dùng được, và chắc chắn không có ô nào bỏ trống.' }] }] },
    { t: 'Cho các init gọi nhau để khỏi lặp code', s: 'Gọi init khác', g: 'm', d: [`
Đơn hàng có lúc được tạo từ màn hình, có lúc được đọc từ một dòng chữ trong tệp. Mỗi nguồn cần một «init» riêng, nhưng quy tắc kiểm tra và phần gán giá trị thì chỉ nên viết ở một nơi.

Bạn để một «init» làm việc chính, còn các «init» khác chuẩn bị dữ liệu rồi gọi nó bằng «self.init».`, swift({ run: 'Olong 35\nĐào 40' })`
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
! Nếu bạn viết «init» **bên trong** struct, Swift không tạo sẵn memberwise initializer nữa. Viết trong «extension» (chương 21) như ví dụ trên thì bạn có cả hai.`],
      v: ['sorter', { title: 'Tạo được không?', ask: 'Dòng cuối có biên dịch được không?', yes: 'Được', no: 'Lỗi', items: [
        { code: swift({ solo: 1, run: '' })`
struct Cup { var size = "M"; var sugar = 50 }
let cup = Cup(sugar: 30)`, yes: true, why: 'Memberwise initializer cho phép bỏ qua property đã có giá trị mặc định.' },
        { code: swift({ solo: 1, bad: ['missing argument', 'argument'] })`
class Cup { var size = "M" }
let cup = Cup(size: "L")`, yes: false, why: 'Class không có memberwise initializer, nên ở đây chỉ gọi được «Cup()».' },
        { code: swift({ solo: 1, bad: 'takes no arguments' })`
struct Cup {
    var size: String
    init() { size = "M" }
}
let cup = Cup(size: "L")`, yes: false, why: 'Bạn đã tự viết «init» trong struct nên bản có sẵn không còn nữa.' }] }] },
    { t: 'Cho phép khởi tạo thất bại với init?', s: 'init?', g: 'm', d: [`
Nếu mã giảm giá được giữ bằng «String», hàm nào dùng tới nó cũng phải tự hỏi xem mã có đúng dạng không, có vượt quá 100% không. Chỉ một nơi quên kiểm tra là mã sai lọt qua. Tốt hơn hết là kiểm tra **một lần, ngay ở cửa vào**.

«init?» là một hàm khởi tạo trả về optional. Khi dữ liệu đầu vào không hợp lệ, nó «return nil» và không có gì được tạo ra. Vì vậy một khi đã có «Coupon» trong tay, bạn biết chắc nó hợp lệ. «Int("12")» mà bạn vẫn dùng cũng chính là một «init?».

~ Tờ tiền được soi trước khi bỏ vào két. Đã nằm trong két rồi thì không ai lấy ra soi lại nữa.`, swift({ run: '20\nnil' })`
struct Coupon {
    let percent: Int

    init?(_ text: String) {
        guard text.hasPrefix("GIAM"),
              let percent = Int(text.dropFirst(4)),
              (1...100).contains(percent) else { return nil }
        self.percent = percent
    }
}
if let coupon = Coupon("GIAM20") {
    print(coupon.percent)
}
print(Coupon("GIAM999") as Any)`],
      v: ['tabs', { title: 'Thử vài mã', tabs: [
        { name: 'GIAM20', s: { v: 'GIAM20', r: 'percent = 20' }, n: 'Đúng dạng, có số, và số nằm trong khoảng.' },
        { name: 'GIAMxx', s: { v: 'GIAMxx', r: 'nil' }, n: 'Phần sau không phải số.' },
        { name: 'GIAM999', s: { v: 'GIAM999', r: 'nil' }, n: 'Là số nhưng ngoài khoảng.' },
        { name: 'SALE20', s: { v: 'SALE20', r: 'nil' }, n: 'Sai phần đầu.' }] }] },
    { t: 'Chuẩn bị giá trị ban đầu bằng closure', s: 'Closure chạy ngay', g: 'm', d: [`
Có property mà giá trị ban đầu không viết gọn trong một biểu thức được, chẳng hạn một bảng giá phải tính từng dòng, hay một nhãn phải chỉnh phông chữ, màu và số dòng. Bạn viết cả đoạn chuẩn bị đó vào một closure, rồi thêm «()» ở cuối để nó **chạy ngay** và đưa ra kết quả:`, swift({ run: '35' })`
struct Shop {
    let prices: [String: Int] = {
        var table: [String: Int] = [:]
        for name in ["Olong", "Đào", "Dâu"] {
            table[name] = 30 + name.count
        }
        return table
    }()
}
print(Shop().prices["Olong", default: 0])`, `
Đọc code UIKit, bạn sẽ thấy rất nhiều nút bấm và nhãn được tạo theo cách này.

! Quên cặp «()» thì bạn đang gán chính closure đó chứ không phải kết quả của nó, và Swift báo lỗi:`, swift({ title: 'Quên gọi closure', bad: "did you mean to call it with '()'" })`
struct Shop {
    let prices: [String: Int] = {
        var table: [String: Int] = [:]
        table["Đào"] = 40
        return table
    }
}`, `
Lúc closure này chạy, object còn chưa tạo xong nên bên trong không dùng được property khác. Nếu cần dùng, bạn đổi sang «lazy var», khi đó closure chờ tới lần đọc đầu tiên mới chạy.`, book('initialization', 'Initialization')],
      v: ['tabs', { title: 'Tạo object rồi đọc ba lần, đoạn code chạy mấy lần?', tabs: [
        { name: 'let a = { … }()', s: { k: 'lúc tạo object', c: 1 }, n: 'Chạy một lần khi object được tạo, dù sau đó bạn có đọc hay không.' },
        { name: 'lazy var a = { … }()', s: { k: 'lần đọc đầu', c: 1 }, n: 'Cũng chỉ một lần, nhưng đợi tới lần đọc đầu tiên. Không ai đọc thì không chạy.' },
        { name: 'var a: Int { … }', s: { k: 'mỗi lần đọc', c: 3 }, n: 'Đây là computed property, không có dấu «=» và cũng không có «()». Đọc ba lần thì chạy ba lần.' }] }] }],
  quiz: [
    { q: 'Struct có «let name: String» và «var note: String?». «init» bắt buộc gán gì?', a: ['Cả hai', 'Chỉ «name»', 'Không cần gán gì'], c: 1, w: 'Property optional khai báo bằng «var» thì tự có giá trị ban đầu là «nil».' },
    { q: 'Khi nào nên dùng «init?»?', a: ['Khi dữ liệu đưa vào có thể không hợp lệ', 'Khi kiểu có quá nhiều property phải gán', 'Khi muốn tạo giá trị trước, điền dữ liệu sau'], c: 0, w: 'Vì kết quả là optional nên nơi gọi buộc phải xử lý trường hợp «nil».' },
    { q: 'Muốn thêm «init» mà vẫn giữ memberwise initializer thì viết ở đâu?', a: ['Trong extension', 'Trong struct', 'Không thể'], c: 0, w: 'Nếu viết «init» ngay trong struct thì bản Swift tạo sẵn sẽ biến mất.' },
    { q: '«Coupon» chỉ tạo được qua một «init?» có kiểm tra «percent» nằm trong 1...100, và «percent» là «let». Hàm «apply(_ coupon: Coupon)» có cần kiểm tra lại không?', a: ['Không, mã sai thì đã không tạo được «Coupon»', 'Có, vì «percent» có thể bị sửa sau khi tạo xong', 'Có, vì «init?» chỉ kiểm tra lúc biên dịch'], c: 0, w: 'Phép kiểm tra nằm một lần ở nơi tạo ra giá trị, nên mọi hàm nhận «Coupon» đều được yên tâm dùng.' },
    { q: 'Một property viết «let formatter = { … }()». Trong ngoặc nhọn, bạn đọc một property khác của cùng struct thì sao?', a: ['Lỗi biên dịch, vì lúc đó giá trị chưa tạo xong', 'Đọc được, vì closure chạy sau mọi property khác', 'Biên dịch được, nhưng luôn đọc ra «nil»'], c: 0, w: 'Đổi thành «lazy var» thì được, vì closure chỉ chạy ở lần đọc đầu tiên, khi mọi property đã có giá trị.' }]
},
{
  id: 'ke-thua', name: 'Kế thừa', sum: 'Lớp con dùng lại phần của lớp cha, viết lại phần khác biệt, và khởi tạo đúng thứ tự.',
  steps: [
    { t: 'Tạo lớp con và override', s: 'override', g: 'k', d: [`
Chỉ **class** mới kế thừa được, và mỗi lớp chỉ có **một** lớp cha. Lớp con có sẵn property và method của cha, có thể thêm phần mới, và viết lại phần cũ bằng «override».`, swift({ run: 'Trà\nTrà sữa, có trân châu', alt: 'Báo lỗi ở «init()». Thêm dòng «init() {}» vào lớp cha là chạy.' })`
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
- Quên chữ «override» là lỗi biên dịch, và viết «override» khi lớp cha không có hàm đó cũng là lỗi. Nhờ vậy bạn không thể vô tình ghi đè chỉ vì gõ nhầm tên.
- «super» trỏ tới phần của lớp cha.
- Property cũng override được, bằng cách viết lại phần «get», «set», hoặc gắn thêm «didSet» vào property của cha.
- Đặt «final» trước «class» hay «func» thì không ai viết lại được nữa.

Muốn biết có nên kế thừa không, bạn đọc thử câu “B **là một loại** A”. “Trà sữa là một loại trà” nghe hợp lý. “Tiệm là một loại máy in” thì vô lý, vì tiệm **có** máy in, nên máy in phải là một property của tiệm.

! Code Swift mới ít dùng kế thừa hơn Java hay C#. Để nhiều kiểu có chung một khả năng, người ta thường dùng protocol (chương 22), vì struct cũng dùng được.`] },
    { t: 'Object thật quyết định hàm nào chạy', s: 'Object thật', g: 'c', d: [`
Một biến kiểu lớp cha giữ được cả object của lớp con. Khi bạn gọi một hàm đã «override», Swift chạy bản của **object thật** đang nằm trong đó, chứ không phải bản của kiểu ghi trên biến.

Khả năng này gọi là **đa hình**. Nó giúp vòng lặp bên dưới không cần một chuỗi «if» để hỏi đây là món gì, vì món nào cũng tự biết phải mô tả mình ra sao.`, swift({ run: 'Trà\nTrà sữa\nNước ép', alt: 'Báo lỗi ở «init()». Thêm dòng «init() {}» vào lớp cha là chạy.' })`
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
        { name: 'MilkTea()', s: { k: 'MilkTea', r: 'Trà sữa' }, n: 'Biến ghi là «Drink», nhưng object bên trong là «MilkTea».' },
        { name: 'Juice()', s: { k: 'Juice', r: 'Nước ép' }, n: 'Có thêm lớp mới thì vòng lặp cũng không phải sửa gì.' }] }] },
    { t: 'Thứ tự khởi tạo của lớp con và lớp cha', s: 'Thứ tự khởi tạo', g: 'c', d: [`
Khi tạo một object của lớp con, Swift làm theo một thứ tự cố định:

- **Pha 1** đi từ con lên cha. Lớp con gán đủ giá trị cho property của mình rồi mới được gọi «super.init».
- **Pha 2** bắt đầu khi mọi property đều đã có giá trị. Lúc này bạn mới được sửa property của cha hoặc gọi method.

Lớp con phải làm phần mình trước vì «init» của cha có thể gọi một method mà con đã «override», và method đó lại đọc property của con. Nếu lúc ấy con chưa gán gì thì nó sẽ đọc phải ô trống. Đi đúng thứ tự trên thì chuyện này không thể xảy ra.

Class có hai loại «init». Loại bình thường gọi là **designated**, và phải gọi lên lớp cha. Loại «convenience» chỉ là lối vào cho tiện, nó gọi sang một «init» khác của chính lớp đó.`, swift({ title: 'Gọi lên cha quá sớm', bad: "not initialized at super.init call" })`
class Drink { var name = "Trà" }
class MilkTea: Drink {
    var topping: String
    override init() {
        super.init()
        topping = "Thạch"
    }
}`],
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
        { l: [8], s: { top: 'Thạch', ph: 'pha 1' }, n: 'Lớp con gán phần của mình trước.' },
        { l: [9, 3], s: { top: 'Thạch', name: 'Trà', up: 1, ph: 'pha 1' }, n: 'Sau đó mới gọi lên để lớp cha gán phần của cha.' },
        { l: [10], s: { top: 'Thạch', name: 'Trà sữa', ph: 'pha 2' }, n: 'Đủ cả rồi, bây giờ mới được sửa «name» của cha.' },
        { l: [15], s: { top: 'Thạch', name: 'Trà sữa' }, o: 'Trà sữa Thạch', n: 'Object sẵn sàng.' }] }] },
    { t: 'Khi nào lớp con dùng được init của lớp cha', s: 'Thừa hưởng init', g: 'c', d: [`
Bạn viết «class Iced: Drink» chỉ thêm đúng một property, và gọi «Iced(name: "Đào")» được ngay dù không viết «init» nào. Sang một lớp con khác của «Drink», lời gọi y hệt lại báo lỗi. Swift xét theo hai trường hợp:

- Lớp con **không tự viết** «init» nào, và property mới nào cũng có giá trị ban đầu. Khi đó nó có sẵn mọi «init» của cha.
- Lớp con viết lại **đủ** các «init» designated của cha. Khi đó nó có sẵn thêm các «convenience init».

Ngoài hai trường hợp này, lớp con chỉ có những «init» do chính nó viết. «init» của cha không biết gì về property mới của con, nên dùng nó thì sẽ tạo ra một object còn thiếu dữ liệu.

Ngược lại, lớp cha có thể **bắt buộc** mọi lớp con phải có một «init» nào đó, bằng cách ghi «required» ở trước:`, swift({ title: 'Lớp con thiếu init bắt buộc', bad: "'required' initializer 'init(name:)' must be provided by subclass" })`
class Drink {
    let name: String
    required init(name: String) { self.name = name }
}
class MilkTea: Drink {
    let topping: String
    init(topping: String) {
        self.topping = topping
        super.init(name: "Trà sữa")
    }
}`, `
Bạn sẽ gặp đúng lỗi này khi viết «init» riêng cho một lớp con của «UIView», vì lớp đó có «required init?(coder:)». Bấm Fix thì Xcode chèn giúp phần còn thiếu.`, book('inheritance', 'Inheritance', 'initialization#Class-Inheritance-and-Initialization', 'Class Inheritance and Initialization')],
      v: ['sorter', { title: 'Lời gọi này có chạy không?', ask: 'BaseTea có init(name:) và convenience init(). Dòng cuối biên dịch được không?', yes: 'Được', no: 'Lỗi', items: [
        { code: swift({ run: 'Đào' })`
class Iced: BaseTea { var ice = 3 }
print(Iced(name: "Đào").name)`, yes: true, why: 'Lớp con không tự viết «init», và «ice» đã có giá trị ban đầu, nên nó có sẵn mọi «init» của cha.' },
        { code: swift({ bad: 'incorrect argument label' })`
class Hot: BaseTea {
    var degrees: Int
    init(degrees: Int) {
        self.degrees = degrees
        super.init(name: "Trà nóng")
    }
}
print(Hot(name: "Đào").name)`, yes: false, why: 'Lớp con đã tự viết «init(degrees:)», nên «init(name:)» của cha không còn dùng được để tạo «Hot».' },
        { code: swift({ bad: 'has no initializers' })`
class Combo: BaseTea { var cake: String }
print(Combo().name)`, yes: false, why: '«cake» không có giá trị ban đầu mà cũng không có «init» nào gán cho nó.' },
        { code: swift({ run: 'Trà ngọt' })`
class Sweet: BaseTea {
    override init(name: String) {
        super.init(name: name + " ngọt")
    }
}
print(Sweet().name)`, yes: true, why: 'Lớp con đã viết lại đủ «init» designated của cha, nên có sẵn luôn «convenience init()». «init()» đó gọi tới bản «init(name:)» mà lớp con vừa viết lại.' }] }] }],
  quiz: [
    { q: 'Struct có kế thừa struct khác được không?', a: ['Được', 'Không', 'Chỉ khi ghi final'], c: 1, w: 'Để các struct có chung một hành vi, bạn dùng protocol, sẽ học từ chương 22.' },
    { q: 'Trong «init» của lớp con, việc nào làm trước?', a: ['Gọi super.init', 'Gán property của lớp con', 'Gọi method của cha'], c: 1, w: 'Lớp con phải gán đủ phần của mình rồi mới được gọi lên lớp cha.' },
    { q: '«let d: Drink = MilkTea()». «d.describe()» chạy bản nào?', a: ['Của Drink', 'Của MilkTea', 'Cả hai'], c: 1, w: 'Swift nhìn vào object thật bên trong, không nhìn kiểu ghi trên biến.' },
    { q: 'Cần cho «Drink» (struct), «Cake» (struct) và «GiftCard» (class) cùng có hàm «label()». Cách nào được?', a: ['Tạo lớp cha «Item» cho cả ba', 'Một protocol mà cả ba cùng tuân theo', 'Không làm được'], c: 1, w: 'Struct không kế thừa được nên không thể có lớp cha chung. Protocol thì struct, enum hay class đều dùng được.' },
    { q: 'Bạn viết «init(price:)» cho một lớp con của «UIView», và Xcode đòi thêm «required init?(coder:)». Vì sao?', a: ['Vì «UIView» bắt mọi lớp con phải có «init» đó', 'Vì property «price» chưa có giá trị ban đầu', 'Vì «init(price:)» quên gọi «super.init» ở cuối'], c: 0, w: '«init» đó được ghi «required», nên lớp con đã tự viết một «init» thì phải viết lại cả nó. Còn nếu lớp con không tự viết «init» nào và mọi property mới đều có giá trị ban đầu, nó có sẵn «init» đó và Xcode không đòi gì.' }]
});
