part('Tìm dữ liệu',
{
  id: 'fetch', name: 'FetchDescriptor', sum: 'Đọc dữ liệu từ kho theo điều kiện và thứ tự bạn muốn, và tìm lại đúng một object theo mã.',
  steps: [
    { t: 'Viết yêu cầu rồi gửi cho context', s: 'FetchDescriptor', g: 'k', d: [`
Muốn đọc dữ liệu từ kho, bạn viết một **FetchDescriptor** rồi đưa cho «context.fetch». Trong đó ghi rõ cần **model nào**, thoả **điều kiện** gì và xếp theo **thứ tự** ra sao. Không ghi điều kiện thì lấy tất cả.`, swift({ run: '["Doraemon", "Dragon Ball", "Tý Quậy"]' })`
let context = try openShop(Comic.self)
try fillShelf(context)

let request = FetchDescriptor<Comic>(
    predicate: #Predicate { $0.price < 5 },
    sortBy: [SortDescriptor(\.title)])
let comics = try context.fetch(request)
print(comics.map(\.title))`, `
~ Bạn không tự vào kho lục tìm mà viết một tờ phiếu yêu cầu, rồi nhân viên mang đúng những cuốn đó ra.

Kết quả nhận về là **object thật** chứ không phải bản sao. Bạn sửa «comics[0].price» rồi «save()» thì kho đổi theo. Nếu fetch hai lần trong cùng một context, cùng một cuốn vẫn ra đúng một object.

«fetch» cũng tính cả những thay đổi chưa lưu của chính context đó, nên cuốn vừa «insert» đã có mặt trong kết quả. Khi chỉ muốn thấy những gì đã nằm trong kho, bạn đặt «request.includePendingChanges = false».

! Không có «sortBy» thì SwiftData không bảo đảm thứ tự nào cả. Lúc thử với vài cuốn, kết quả trông như theo thứ tự thêm vào, nhưng bạn đừng dựa vào đó.`] },
    { t: 'Sắp xếp theo nhiều tiêu chí', s: 'SortDescriptor', g: 'm', d: [`
«sortBy» nhận vào một mảng. Khi hai cuốn bằng nhau ở tiêu chí đầu thì tiêu chí sau mới được xét. Muốn đảo chiều, bạn thêm «order: .reverse».`, swift({ run: '5 Conan\n5 Thám tử Kindaichi\n4 Dragon Ball\n3 Doraemon\n2 Tý Quậy' })`
let context = try openShop(Comic.self)
try fillShelf(context)

let request = FetchDescriptor<Comic>(sortBy: [
    SortDescriptor(\.price, order: .reverse),
    SortDescriptor(\.title)
])
for comic in try context.fetch(request) {
    print(comic.price, comic.title)
}`, `
Bạn nên luôn thêm một tiêu chí cuối để phân định khi bằng nhau, chẳng hạn tên truyện. Nếu không, hai cuốn cùng giá có thể đổi chỗ cho nhau mỗi lần mở app, trông như app bị lỗi.

«SortDescriptor» không nhận thuộc tính kiểu «Bool». Muốn những cuốn được ghim đứng đầu, bạn lưu một con số, như 1 cho cuốn được ghim và 0 cho cuốn thường, rồi sắp giảm dần theo số đó.

Với chữ, thứ tự mặc định giống cách ứng dụng Tệp xếp tên tệp. Nó không phân biệt hoa thường, «Áo» đứng cạnh «An», và «Tập 9» đứng trước «Tập 10» vì phần số được so như số. Khi cần một thứ tự không phụ thuộc vào ngôn ngữ của máy, bạn dùng «.lexical», nhưng khi đó những chữ có dấu bị đẩy xuống cuối:`, swift({ run: '["An", "Áo", "Tập 9", "Tập 10"]\n["An", "Tập 10", "Tập 9", "Áo"]' })`
let context = try openShop(Comic.self)
for title in ["Tập 10", "Áo", "Tập 9", "An"] {
    context.insert(Comic(title: title, price: 3))
}
try context.save()

let normal = SortDescriptor(\Comic.title)
let fixed = SortDescriptor(\Comic.title, comparator: .lexical)
for order in [normal, fixed] {
    let request = FetchDescriptor<Comic>(sortBy: [order])
    print(try context.fetch(request).map(\.title))
}`],
      v: ['tabs', { title: 'Sắp xếp theo gì?', tabs: [
        { name: 'Giá giảm dần', s: { r: ['5 Conan', '5 Kindaichi', '4 Dragon', '3 Dora'] }, n: 'Hai cuốn cùng giá 5. Bạn không nói gì thêm nên cuốn nào đứng trước cũng được.' },
        { name: 'Tên', s: { r: ['5 Conan', '3 Dora', '4 Dragon', '5 Kindaichi'] }, n: 'Kết quả theo bảng chữ cái.' },
        { name: 'Giá tăng, rồi tên', s: { r: ['3 Dora', '4 Dragon', '5 Conan', '5 Kindaichi'] }, n: 'Giá được xét trước. Hai cuốn giá 5 được xếp tiếp theo tên, nên thứ tự luôn cố định.' }] }] },
    { t: 'Lấy một object theo mã', s: 'Tìm theo mã', g: 'm', d: [`
Khi đã có «persistentModelID», bạn tìm được đúng object đó mà không cần biết gì thêm về nó. Context có hai hàm nhận mã, và cả hai đều có điểm phải cẩn thận:

- «registeredModel(for:)» chỉ tìm trong những object mà context đang giữ, không đọc kho. Object chưa được đọc lên thì bạn nhận về «nil».
- «model(for:)» luôn trả về một object, kể cả khi dòng đó đã bị xoá khỏi kho. Lúc đó hễ đọc thuộc tính là app dừng.

An toàn nhất là «fetch» theo mã. Nếu dòng đó không còn, bạn chỉ nhận về mảng rỗng:`, swift({ run: 'Conan\nkhông còn' })`
let context = try openShop(Comic.self)
let conan = Comic(title: "Conan", price: 5)
context.insert(conan)
try context.save()
let id = conan.persistentModelID

func find(_ id: PersistentIdentifier,
          in context: ModelContext) throws -> Comic? {
    try context.fetch(FetchDescriptor<Comic>(
        predicate: #Predicate { $0.persistentModelID == id }
    )).first
}
print(try find(id, in: context)?.title ?? "không còn")
context.delete(conan)
try context.save()
print(try find(id, in: context)?.title ?? "không còn")`, apple('documentation/swiftdata/fetchdescriptor', 'FetchDescriptor', 'documentation/swiftdata/filtering-and-sorting-persistent-data', 'Filtering and sorting persistent data')] }],
  quiz: [
    { q: 'Không ghi «sortBy» thì kết quả theo thứ tự nào?', a: ['Đúng theo thứ tự lúc thêm vào', 'Theo bảng chữ cái của tên truyện', 'Không có thứ tự nào chắc chắn'], c: 2, w: 'Lúc thử có thể trông vẫn đúng, nhưng khi dữ liệu nhiều lên thì thứ tự lại khác.' },
    { q: 'Bạn «insert» một cuốn, chưa «save()», rồi «fetch» ngay trong cùng context. Có thấy cuốn đó không?', a: ['Có, kể cả những gì context đó chưa lưu', 'Không, «fetch» chỉ đọc những gì đã nằm trên đĩa', 'Có, nhưng các thuộc tính của nó đều trống'], c: 0, w: 'Còn context khác thì chưa thấy, vì nó chỉ biết những gì đã nằm trong kho.' },
    { q: 'Một cuốn có thể đã bị xoá thì nên tìm theo mã bằng cách nào?', a: ['Gọi «model(for:)» với mã đó', '«fetch» với điều kiện theo mã', 'Giữ sẵn object từ trước để dùng'], c: 1, w: '«model(for:)» vẫn trả về một object cho dòng đã mất, và hễ đọc nó là app dừng.' },
    { q: 'Danh sách trên màn hình cứ mở app lại là đổi thứ tự, dù không ai sửa gì. Sửa ở đâu?', a: ['Gọi «save()» nhiều hơn để kho nhớ đúng thứ tự', 'Ghi đủ tiêu chí trong «sortBy», thêm cả tên truyện', 'Chép kết quả sang một mảng thường rồi mới đem ra hiện'], c: 1, w: 'Khi hai cuốn bằng nhau ở mọi tiêu chí, kho trả về cuốn nào trước cũng được. Thêm một tiêu chí cuối để không còn cuốn nào bằng nhau thì thứ tự mới cố định.' }]
},
{
  id: 'predicate', name: '#Predicate', sum: 'Viết điều kiện lọc bằng Swift, để kho lọc xong rồi mới đưa dữ liệu lên.',
  steps: [
    { t: '#Predicate được dịch thành SQL', s: '#Predicate', g: 'k', d: [`
Giả sử kho có 10.000 cuốn mà bạn chỉ cần 40. Đọc cả 10.000 cuốn lên rồi mới «filter» thì vừa chậm vừa tốn bộ nhớ. Tốt hơn là gửi **điều kiện** xuống kho, để kho chỉ trả về những cuốn khớp.

**#Predicate** trông giống một closure trả về «Bool», nhưng nó không chạy như closure. SwiftData dịch nó thành câu SQL để cơ sở dữ liệu tự lọc, nên những cuốn không khớp không bao giờ được đọc lên bộ nhớ.`, swift({ run: '["Doraemon", "Dragon Ball"]' })`
let context = try openShop(Comic.self)
try fillShelf(context)

let budget = 4
let request = FetchDescriptor<Comic>(
    predicate: #Predicate {
        $0.price <= budget && $0.stock > 0 && $0.stock < 5
    },
    sortBy: [SortDescriptor(\.title)])
print(try context.fetch(request).map(\.title))`, `
Khi bật chế độ in SQL (chương 27 sẽ chỉ cách bật), bạn thấy đúng câu lệnh mà đoạn trên gửi xuống kho. Mỗi dấu «?» là một giá trị được điền vào lúc chạy, chẳng hạn số 4 trong «budget»:`, sql({ title: 'Câu SQL do SwiftData tạo ra, đã rút gọn', log: 1 })`
SELECT ZTITLE, ZPRICE, ZSTOCK FROM ZCOMIC
WHERE ZPRICE <= ? AND ZSTOCK > ? AND ZSTOCK < ?
ORDER BY ZTITLE`, `
Trong điều kiện, bạn dùng được các phép so sánh, «&&», «||», «!», phép cộng trừ nhân, và những biến có sẵn bên ngoài như «budget».

~ Nhân viên giữ kho không đọc được code Swift, chỉ đọc được phiếu theo mẫu. «#Predicate» viết hộ bạn tờ phiếu đó, và điều gì mẫu không có thì không ghi vào được.`],
      v: ['tabs', { title: 'Đổi điều kiện', tabs: [
        { name: '$0.price < 5', s: { on: [1, 0, 1, 0, 1] }, n: 'Ba cuốn rẻ hơn 5 nghìn được đưa lên.' },
        { name: '$0.stock == 0', s: { on: [0, 1, 0, 0, 0] }, n: 'Chỉ «Conan» đã hết.' },
        { name: '&&', s: { on: [0, 0, 0, 1, 0] }, n: '«$0.price == 5 && $0.stock > 0» lấy những cuốn giá 5 **và** còn hàng.' },
        { name: '||', s: { on: [0, 1, 1, 0, 0] }, n: '«$0.stock == 0 || $0.price == 2» chỉ cần đúng một trong hai vế.' }] }] },
    { t: 'Tìm chữ không phân biệt dấu', s: 'Tìm chữ', g: 'm', d: [`
Có hai cách tìm chữ, và chúng cho kết quả khác nhau:

- «contains» so khớp từng chữ, phân biệt cả hoa thường lẫn dấu.
- «localizedStandardContains» tìm như ô tìm kiếm của iPhone, **bỏ qua hoa thường và dấu**. Khi làm ô tìm kiếm, bạn nên dùng cách này.`, swift({ run: '[]\n["Thám tử Kindaichi"]\n[]' })`
let context = try openShop(Comic.self)
try fillShelf(context)
context.insert(Comic(title: "Đất Việt", price: 3))

func search(_ p: Predicate<Comic>,
            _ context: ModelContext) throws -> [String] {
    try context.fetch(FetchDescriptor(predicate: p)).map(\.title)
}
print(try search(#Predicate {
    $0.title.contains("tham tu") }, context))
print(try search(#Predicate {
    $0.title.localizedStandardContains("tham tu") }, context))
print(try search(#Predicate {
    $0.title.localizedStandardContains("dat viet") }, context))`, `
! Dòng cuối không ra gì, vì «đ» là một chữ cái riêng chứ không phải “d có dấu”. Muốn gõ «dat viet» mà vẫn thấy «Đất Việt», bạn lưu thêm một thuộc tính chứa tên đã đổi «đ» thành «d», rồi tìm trên thuộc tính đó.`] },
    { t: 'Điều kiện trên thuộc tính optional', s: 'Với optional', g: 'm', d: [`
Với thuộc tính optional, bạn so thẳng với «nil», hoặc dùng «?.» rồi so kết quả với «true».`, swift({ run: '["An"]\n["Bình"]' })`
@Model
final class Customer {
    var name: String
    var note: String?
    init(name: String, note: String? = nil) {
        self.name = name
        self.note = note
    }
}
let context = try openShop(Customer.self)
context.insert(Customer(name: "An"))
context.insert(Customer(name: "Bình", note: "hay trả trễ"))

func names(_ p: Predicate<Customer>,
           _ context: ModelContext) throws -> [String] {
    try context.fetch(FetchDescriptor(predicate: p)).map(\.name)
}
print(try names(#Predicate { $0.note == nil }, context))
print(try names(#Predicate {
    $0.note?.contains("trễ") == true }, context))`, `
Phải có «== true» vì «note» là «nil» thì cả vế trái cũng là «nil», mà điều kiện thì phải ra đúng hoặc sai.

! Đừng viết «($0.note ?? "").contains("trễ")». Đoạn này biên dịch được, nhưng SwiftData không dịch nổi «??» nằm trong «contains», nên lúc chạy **app dừng ngay** và «do catch» cũng không bắt được.`] },
    { t: 'Những gì #Predicate không hỗ trợ', s: 'Giới hạn', g: 'v', d: [`
Vì phải dịch được sang SQL, «#Predicate» chỉ nhận một phần nhỏ của Swift. Trong đó bạn chỉ dùng được **những gì có trong bảng**, tức là các stored property, cùng với **những giá trị có sẵn** như hằng hay biến bên ngoài. Điều gì phải chạy code Swift mới tính ra được thì kho không làm được.

Một số lỗi được **báo ngay lúc biên dịch**, như khi bạn gọi hàm tự viết, gọi hàm không được hỗ trợ như «uppercased()», hay viết nhiều hơn một biểu thức:`, swift({ bad: 'not supported in this predicate' })`
let p = #Predicate<Comic> {
    $0.title.uppercased() == "CONAN"
}`, `
Một số khác lại **biên dịch được nhưng app dừng lúc chạy**, như khi dùng computed property của model. Trong bảng không có cột nào tên như vậy, và «do catch» cũng không bắt được:`, swift({ title: 'Dừng lúc chạy', crash: "Couldn't find" })`
@Model
final class Comic {
    var price: Int
    var isCheap: Bool { price < 5 }
    init(price: Int) { self.price = price }
}
let context = try openShop(Comic.self)
context.insert(Comic(price: 3))
try context.save()
let cheap = #Predicate<Comic> { $0.isCheap }
let request = FetchDescriptor(predicate: cheap)
print(try context.fetch(request).count)`, `
Để sửa, bạn viết thẳng «$0.price < 5» vào điều kiện. Vì có loại lỗi chỉ lộ ra lúc chạy, mỗi điều kiện mới viết đều nên được chạy thử ít nhất một lần.`],
      v: ['sorter', { title: 'Có dịch được sang SQL không?', ask: 'Điều kiện này có dùng được trong #Predicate không?', yes: 'Dùng được', no: 'Không được', items: [
        { code: '$0.price * 2 > 20', yes: true, why: 'Phép tính đơn giản thì dịch được.' },
        { code: 'isCheap($0)', yes: false, why: 'Kho không gọi được hàm của bạn, và lỗi báo ngay lúc biên dịch.' },
        { code: '$0.title.starts(with: "Co")', yes: true, why: '«starts(with:)» nằm trong danh sách được hỗ trợ.' },
        { code: '$0.title.uppercased() == "CONAN"', yes: false, why: '«uppercased()» không được hỗ trợ. Muốn bỏ qua hoa thường, bạn dùng «localizedStandardContains».' },
        { code: 'favorites.contains($0.title)', yes: true, why: '«favorites» là một mảng ở bên ngoài, SwiftData chép các giá trị của nó vào câu SQL.' }] }] },
    { t: 'Lọc theo ngày', s: 'Lọc theo ngày', g: 'm', d: [`
Màn hình chính của tiệm cần hai danh sách, một là những phiếu quá hạn, hai là những phiếu đến hạn hôm nay. Vấn đề là «Date» không chỉ có ngày mà còn có cả giờ, phút, giây, nên «$0.due == today» gần như không bao giờ đúng.

Muốn lấy trọn một ngày, bạn lọc theo **khoảng**, từ đầu ngày hôm nay tới trước đầu ngày mai. Hai mốc đó được tính sẵn bằng «Calendar» ở bên ngoài:`, swift({ run: 'Quá hạn: ["Conan"]\nHôm nay: ["Shin"]' })`
import Foundation

@Model
final class Loan {
    var title: String
    var due: Date
    init(title: String, due: Date) {
        self.title = title
        self.due = due
    }
}

let calendar = Calendar.current
let today = calendar.startOfDay(for: .now)
let tomorrow = calendar.date(
    byAdding: .day, value: 1, to: today)!

let context = try openShop(Loan.self)
let hour: TimeInterval = 3600
context.insert(Loan(title: "Conan", due: today - 5 * hour))
context.insert(Loan(title: "Shin", due: today + 9 * hour))
context.insert(Loan(title: "Dora", due: tomorrow + 9 * hour))

let late = #Predicate<Loan> { $0.due < today }
let dueToday = #Predicate<Loan> {
    $0.due >= today && $0.due < tomorrow
}
print("Quá hạn:", try context.fetch(
    FetchDescriptor(predicate: late)).map(\.title))
print("Hôm nay:", try context.fetch(
    FetchDescriptor(predicate: dueToday)).map(\.title))`, `
Đừng tính ngày mai bằng cách cộng 24 giờ. Ở những nước có đổi giờ mùa hè, có ngày chỉ dài 23 giờ và có ngày dài tới 25 giờ, nên hãy để «Calendar» tính giúp.

! Viết thẳng «Date.now» vào trong «#Predicate» thì không biên dịch được, vì vậy các mốc luôn được tính trước ở bên ngoài. Điều này cũng có nghĩa là mốc **đứng yên** sau khi tính. Nếu app mở qua nửa đêm, bạn phải tính lại, chẳng hạn mỗi lần app trở lại màn hình.`],
      v: ['tabs', { title: 'Phiếu nào khớp?', tabs: [
        { name: 'due < today', s: { on: [1, 0, 0] }, n: 'Mọi phiếu có hạn trước 0 giờ hôm nay đều đã quá hạn.' },
        { name: 'due == today', s: { on: [0, 0, 0] }, n: '«today» là đúng 0 giờ, còn «Shin» hẹn trả lúc 9 giờ sáng, nên không phiếu nào bằng.' },
        { name: 'Từ today tới tomorrow', s: { on: [0, 1, 0] }, n: 'Cả ngày hôm nay nằm trong khoảng này, giờ nào cũng khớp.' }] }] },
    { t: 'Ghép điều kiện khi app đang chạy', s: 'Ghép điều kiện', g: 'm', d: [`
Khi màn hình có vài bộ lọc cho người dùng bật tắt, bạn không biết trước điều kiện cuối cùng sẽ ra sao. Nếu chỉ có một hai bộ lọc, bạn **đưa công tắc vào trong điều kiện**:`, swift({ run: '5\n4' })`
let context = try openShop(Comic.self)
try fillShelf(context)

func filter(onlyInStock: Bool) -> Predicate<Comic> {
    #Predicate { !onlyInStock || $0.stock > 0 }
}
for on in [false, true] {
    let request = FetchDescriptor(
        predicate: filter(onlyInStock: on))
    print(try context.fetchCount(request))
}`, `
Khi công tắc tắt, vế trái đã đúng nên cuốn nào cũng khớp. Khi công tắc bật, chỉ còn vế phải quyết định.

Nếu có nhiều bộ lọc, bạn viết từng điều kiện nhỏ rồi **ghép lại** bằng «evaluate»:`, swift({ run: '["Doraemon"]' })`
let context = try openShop(Comic.self)
try fillShelf(context)

let cheap = #Predicate<Comic> { $0.price < 4 }
let found = #Predicate<Comic> {
    $0.title.localizedStandardContains("dora")
}
let both = #Predicate<Comic> {
    cheap.evaluate($0) && found.evaluate($0)
}
print(try context.fetch(
    FetchDescriptor(predicate: both)).map(\.title))`, `
! Đừng dồn quá nhiều vào một biểu thức. Trình biên dịch phải đoán kiểu của cả cụm cùng lúc, nên dài quá là nó báo không kịp kiểm tra. Tách ra thành vài điều kiện nhỏ như cách thứ hai thì hết.`, apple('documentation/foundation/predicate(_:)', '#Predicate', 'videos/play/wwdc2025/291/', 'WWDC25: Inheritance and schema migration')] }],
  quiz: [
    { q: '«#Predicate» chạy ở đâu?', a: ['Trong Swift, với từng object đã đọc lên', 'Trong cơ sở dữ liệu, dưới dạng câu SQL', 'Trên server của Apple, rồi trả kết quả về'], c: 1, w: 'Nhờ vậy bạn không phải đọc cả kho lên bộ nhớ rồi mới lọc.' },
    { q: 'Ô tìm kiếm dùng «$0.title.contains(text)». Người dùng gõ “conan” thì không ra cuốn “Conan”. Sửa thế nào?', a: ['Nhắc người dùng gõ đúng chữ hoa chữ thường', 'Đổi sang «localizedStandardContains»', 'Thêm «uppercased()» vào cả hai vế'], c: 1, w: 'Hàm này bỏ qua hoa thường và dấu. Còn «uppercased()» thì «#Predicate» không hỗ trợ.' },
    { q: 'Dùng computed property của model trong «#Predicate» thì sao?', a: ['Chạy bình thường như thuộc tính khác', 'Biên dịch được nhưng app dừng lúc chạy', 'SwiftData tự thêm một cột cho nó'], c: 1, w: 'Trong bảng chỉ có cột cho stored property, nên không có gì để so.' },
    { q: 'Gõ «dat viet» có tìm ra «Đất Việt» bằng «localizedStandardContains» không?', a: ['Có, vì hàm này bỏ qua mọi loại dấu', 'Không, vì «đ» là một chữ cái riêng', 'Không, vì hàm này phân biệt hoa thường'], c: 1, w: 'Dấu thanh và dấu mũ được bỏ qua, còn «đ» với «d» là hai chữ cái khác nhau.' },
    { q: 'Bạn lọc phiếu đến hạn hôm nay bằng «$0.due == today», với «today» là 0 giờ hôm nay. Kết quả luôn trống. Vì sao?', a: ['«#Predicate» chỉ so sánh được số, không so được ngày', '«due» có cả giờ phút nên hiếm khi bằng đúng 0 giờ', 'Phải đổi cả hai ngày sang chuỗi rồi mới so được'], c: 1, w: 'Muốn lấy trọn một ngày thì lọc theo khoảng, từ đầu ngày hôm nay tới trước đầu ngày mai.' }]
},
{
  id: 'vua-du', name: 'Phân trang và đếm', sum: 'Đếm, chia trang và duyệt theo lô ngay trong kho, để app vẫn nhanh khi dữ liệu nhiều lên.',
  steps: [
    { t: 'Đọc hết rồi mới lọc thì chậm', s: 'Để kho lọc và đếm', g: 'v', d: [`
Hai đoạn dưới đây in ra cùng một con số. Nhưng đoạn đầu đọc **mọi** cuốn lên bộ nhớ rồi mới bỏ bớt, còn đoạn sau chỉ hỏi kho xem có bao nhiêu cuốn khớp. Với năm cuốn thì không thấy khác gì, còn với mười nghìn cuốn thì màn hình sẽ khựng lại. Phần lớn vấn đề về **hiệu năng** (performance) của app có dữ liệu bắt đầu từ đây.`, swift({ title: 'Đọc hết rồi mới lọc', run: '3' })`
let context = try openShop(Comic.self)
try fillShelf(context)
let all = try context.fetch(FetchDescriptor<Comic>())
print(all.filter { $0.price < 5 }.count)`, swift({ title: 'Kho lọc và đếm giúp', run: '3' })`
let context = try openShop(Comic.self)
try fillShelf(context)
print(try context.fetchCount(FetchDescriptor<Comic>(
    predicate: #Predicate { $0.price < 5 })))`, `
~ Muốn biết còn bao nhiêu cuốn của một tác giả, bạn hỏi người giữ kho một câu là xong, không ai bê cả kho ra quầy để đếm.

Khi đo thử trên máy Mac với 20.000 cuốn mà chỉ có 40 cuốn khớp, cách đầu mất khoảng 400 mili giây, đủ để người dùng thấy app đứng lại. Cách sau chỉ mất khoảng 4 mili giây.

Vì vậy, việc gì kho làm được thì bạn để kho làm, chỉ đưa lên bộ nhớ những gì thật sự cần hiện ra.`],
      v: ['tabs', { title: 'Kho có 10.000 cuốn, cần đếm 40 cuốn', tabs: [
        { name: 'Đọc hết rồi lọc', s: { n: '10.000', c: 'red' }, n: 'Mười nghìn object được dựng trong bộ nhớ, và gần như tất cả đều để bỏ đi.' },
        { name: 'Lọc bằng #Predicate', s: { n: '40', c: 'amber' }, n: 'Chỉ 40 cuốn khớp mới được đọc lên.' },
        { name: 'fetchCount', s: { n: '0', c: 'sage' }, n: 'Kho chỉ trả về một con số, không dựng object nào.' }] }] },
    { t: 'Phân trang với fetchLimit', s: 'Phân trang', g: 'm', d: [`
Người dùng thường chỉ xem một hai màn đầu của danh sách, nên bạn không cần đọc hết. Đọc trước 50 mục, khi người dùng cuộn gần tới cuối thì đọc tiếp, như vậy kho lớn tới đâu màn hình cũng mở lên nhanh.

- «fetchLimit» giới hạn số mục được lấy.
- «fetchOffset» bỏ qua một số mục đầu.

Ghép hai thuộc tính này lại là bạn chia được trang. Khi đó phải có «sortBy», nếu không thì trang sau có thể lặp lại những mục của trang trước.`],
      v: ['trace', { title: 'Mỗi trang hai cuốn', code: swift({ run: 'Trang 1: ["Conan", "Doraemon"]\nTrang 2: ["Dragon Ball", "Thám tử Kindaichi"]\nTrang 3: ["Tý Quậy"]' })`
let context = try openShop(Comic.self)
try fillShelf(context)

var request = FetchDescriptor<Comic>(
    sortBy: [SortDescriptor(\.title)])
request.fetchLimit = 2
for page in 0..<3 {
    request.fetchOffset = page * 2
    let comics = try context.fetch(request)
    print("Trang \(page + 1):", comics.map(\.title))
}`, frames: [
        { l: [1, 2, 4, 5], s: { from: -1 }, n: 'Kho có năm cuốn, xếp theo tên.' },
        { l: [6], s: { from: -1, limit: 2 }, n: 'Mỗi lần lấy tối đa hai cuốn.' },
        { l: [8, 9, 10], s: { from: 0, limit: 2 }, o: 'Trang 1: ["Conan", "Doraemon"]', n: 'Trang đầu không bỏ qua cuốn nào.' },
        { l: [8, 9, 10], s: { from: 2, limit: 2 }, o: 'Trang 2: ["Dragon Ball", "Thám tử Kindaichi"]', n: 'Trang hai bỏ qua 2 cuốn đầu.' },
        { l: [8, 9, 10], s: { from: 4, limit: 2 }, o: 'Trang 3: ["Tý Quậy"]', n: 'Trang ba bỏ qua 4 cuốn, nên chỉ còn một cuốn cuối.' }] }] },
    { t: 'Chỉ đọc những cột cần dùng', s: 'Đọc ít cột hơn', g: 'm', d: [`
Một danh sách thường chỉ hiện tên và giá, trong khi model còn có ghi chú dài, ảnh bìa và nhiều thuộc tính khác. Đọc hết các cột cho từng dòng thì phí. Bạn ghi những cột cần đọc ngay vào «propertiesToFetch» của «FetchDescriptor». Sau đó nếu code đụng tới cột khác thì SwiftData tự đọc thêm, chỉ là chậm hơn một chút.

Nếu chỉ cần mã của các object, như để gửi cho một phần khác của app, bạn dùng «fetchIdentifiers».`, swift({ run: '["Conan", "Doraemon"]\n5' })`
let context = try openShop(Comic.self)
try fillShelf(context)

var request = FetchDescriptor<Comic>(
    sortBy: [SortDescriptor(\.title)])
request.propertiesToFetch = [\.title]
request.fetchLimit = 2
print(try context.fetch(request).map(\.title))

let ids = try context.fetchIdentifiers(FetchDescriptor<Comic>())
print(ids.count)`, `
~ Khách chỉ hỏi tên và giá thì bạn đọc hai cột đó trong sổ, không cần đọc cả phần ghi chú.

! Đừng thêm «propertiesToFetch» ở mọi nơi cho chắc. Khi model chỉ có vài thuộc tính nhỏ, nó không giúp được bao nhiêu mà còn dễ gây đọc thêm nhiều lần. Hãy đo bằng Instruments trước, công cụ này có sẵn mẫu cho SwiftData.`] },
    { t: 'Duyệt hàng nghìn dòng theo lô', s: 'Duyệt theo lô', g: 'm', d: [`
Có những việc buộc phải đi qua mọi dòng, như cộng giá cả tiệm hay xuất danh sách ra một tệp. SwiftData không có sẵn phép tính tổng hay trung bình nên bạn phải tự cộng. Nhưng nếu «fetch» hết một lượt, mọi object sẽ nằm trong bộ nhớ cùng lúc.

Hàm «enumerate» đọc lên **từng lô**, đưa lần lượt từng object cho closure của bạn, rồi mới đọc lô tiếp theo. Object của những lô đã qua được giải phóng, nên kho lớn tới đâu thì bộ nhớ cũng chỉ giữ một phần nhỏ.`, swift({ run: 'tổng giá: 19' })`
let context = try openShop(Comic.self)
try fillShelf(context)

var request = FetchDescriptor<Comic>()
request.propertiesToFetch = [\.price]
var total = 0
try context.enumerate(request, batchSize: 2) { comic in
    total += comic.price
}
print("tổng giá: \(total)")`, `
Ví dụ dùng lô hai cuốn cho dễ hình dung. Nếu bạn không ghi «batchSize» thì mỗi lô là 5.000 object. Model nào nặng, như có kèm ảnh, thì nên đặt lô nhỏ hơn.

~ Cuối năm kiểm kho, bạn bê từng thùng ra đếm rồi cất vào, chứ không đổ hết truyện ra sàn.

! Đừng sửa object ngay trong «enumerate». Object vừa sửa phải nằm lại trong context cho tới lúc lưu, nên sửa hết lượt là bộ nhớ lại đầy như cũ. Khi cần sửa hàng loạt, bạn làm từng lô, xong lô nào lưu lô đó, như ở chương 18.

Riêng cuốn đắt nhất hay rẻ nhất thì không phải duyệt hết. Bạn sắp theo giá rồi đặt «fetchLimit = 1», kho sẽ đưa lên đúng một cuốn.`, apple('videos/play/wwdc2026/8017/', 'WWDC26: SwiftData Group Lab', 'videos/play/wwdc2023/10196/', 'WWDC23: Dive deeper into SwiftData')] }],
  quiz: [
    { q: 'Màn hình chính chỉ hiện “Còn 128 cuốn”, và code đang là «try context.fetch(...).count». Nên đổi thành gì?', a: ['Giữ nguyên, vì kết quả vẫn đúng', '«try context.fetchCount(...)»', 'Thêm «fetchLimit = 1» cho nhẹ'], c: 1, w: 'Kết quả giống nhau, nhưng cách cũ phải dựng 128 object chỉ để đếm rồi bỏ đi.' },
    { q: 'Vì sao phân trang phải có «sortBy»?', a: ['Thiếu nó thì «fetchOffset» không biên dịch được', 'Thứ tự có thể đổi, nên trang sau bị lặp hoặc sót', 'Kho phải sắp xếp trước thì mới đếm được số trang'], c: 1, w: '«fetchOffset» chỉ có nghĩa khi thứ tự giữ nguyên giữa các lần đọc.' },
    { q: 'Tìm cuốn đắt nhất bằng cách nào thì nhẹ nhất?', a: ['Đọc hết lên rồi gọi «max» trên mảng', 'Sắp giá giảm dần, đặt «fetchLimit = 1»', 'Chỉ đọc cột giá bằng «propertiesToFetch»'], c: 1, w: 'Kho tự sắp xếp và chỉ đưa lên đúng một cuốn.' },
    { q: 'Nút “Xuất danh sách” đọc cả 200.000 dòng bằng một lần «fetch» rồi ghi ra tệp. Trên máy cũ, app bị hệ thống tắt giữa chừng. Bạn sửa thế nào?', a: ['Thêm «#Index» để kho đọc từng dòng nhanh hơn', 'Duyệt bằng «enumerate» để chỉ giữ từng lô', 'Bỏ «sortBy» để kho khỏi phải sắp xếp'], c: 1, w: 'App bị tắt vì dùng quá nhiều bộ nhớ. Mục lục giúp tìm nhanh hơn chứ không làm cho 200.000 object nhẹ đi.' }]
});
