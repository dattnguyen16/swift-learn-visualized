part('Tìm dữ liệu',
{
  id: 'fetch', name: 'FetchDescriptor', sum: 'Tờ yêu cầu gửi vào kho: lấy loại nào, theo thứ tự nào.',
  steps: [
    { t: 'Viết yêu cầu rồi gửi', s: 'FetchDescriptor', g: 'k', d: [`
Muốn lấy dữ liệu, bạn viết một **FetchDescriptor** rồi đưa cho context. Nó nói ba điều: lấy **model nào**, **điều kiện** gì, **thứ tự** ra sao. Thiếu điều kiện là lấy tất cả.`,
      swift({ run: '["Doraemon", "Dragon Ball", "Tý Quậy"]' })`
let context = try openShop(Comic.self)
try fillShelf(context)

let request = FetchDescriptor<Comic>(
    predicate: #Predicate { $0.price < 5 },
    sortBy: [SortDescriptor(\.title)])
let comics = try context.fetch(request)
print(comics.map(\.title))`, `
Không có «sortBy» thì thứ tự là **bất kỳ**, đừng trông vào thứ tự lúc thêm.

~ Bạn không tự vào kho lục. Bạn viết phiếu yêu cầu, người coi kho mang đúng những cuốn đó ra.

Nhận về là **object thật**, không phải bản chép: sửa «comics[0].price» rồi «save()» là kho đổi. Fetch hai lần trong cùng một context, cùng một cuốn thì ra cùng một object.`] },
    { t: 'Sắp xếp theo nhiều cột', s: 'SortDescriptor', g: 'm', d: [`
«sortBy» nhận một mảng. Hai cuốn bằng nhau ở tiêu chí đầu thì xét tiêu chí sau. Đổi chiều bằng «order: .reverse».

Nên luôn thêm một tiêu chí cuối để phân định khi bằng nhau, như tên. Thiếu nó thì hai cuốn cùng giá có thể đổi chỗ cho nhau mỗi lần mở app, trông như lỗi.`,
      swift({ run: '5 Conan\n5 Thám tử Kindaichi\n4 Dragon Ball\n3 Doraemon\n2 Tý Quậy' })`
let context = try openShop(Comic.self)
try fillShelf(context)

let request = FetchDescriptor<Comic>(sortBy: [
    SortDescriptor(\.price, order: .reverse),
    SortDescriptor(\.title)
])
for comic in try context.fetch(request) {
    print(comic.price, comic.title)
}`],
      v: ['tabs', { title: 'Sắp theo gì?', tabs: [
        { name: 'Giá giảm dần', s: { r: ['5 Conan', '5 Kindaichi', '4 Dragon', '3 Dora'] }, n: 'Hai cuốn giá 5 bằng nhau, nếu không nói gì thêm thì cuốn nào trước cũng được.' },
        { name: 'Tên', s: { r: ['5 Conan', '3 Dora', '4 Dragon', '5 Kindaichi'] }, n: 'Theo bảng chữ cái.' },
        { name: 'Giá tăng, rồi tên', s: { r: ['3 Dora', '4 Dragon', '5 Conan', '5 Kindaichi'] }, n: 'Giá trước. Hai cuốn giá 5 được xếp tiếp theo tên, nên thứ tự luôn cố định.' }] }] },
    { t: 'Lấy đúng một món', s: 'Tìm theo mã', g: 'm', d: [`
Đã có «persistentModelID» thì hỏi thẳng, không cần viết điều kiện:

- «registeredModel(for:)»: chỉ tìm trong context, không đụng tới đĩa. Chưa đọc lên thì là «nil».
- «model(for:)»: luôn trả về một object, kể cả khi món đó đã bị xoá. Đọc thuộc tính lúc đó là app dừng.

An toàn nhất là «fetch» theo mã, không có thì nhận mảng rỗng:`,
      swift({ run: 'Conan\nkhông còn' })`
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
print(try find(id, in: context)?.title ?? "không còn")`,
      apple('documentation/swiftdata/fetchdescriptor', 'FetchDescriptor', 'documentation/swiftdata/filtering-and-sorting-persistent-data', 'Filtering and sorting persistent data')] }],
  quiz: [
    { q: 'Không ghi «sortBy» thì kết quả theo thứ tự nào?', a: ['Thứ tự thêm vào', 'Bảng chữ cái', 'Không đảm bảo thứ tự nào'], c: 2, w: 'Có thể trông đúng lúc thử rồi đổi khi dữ liệu nhiều lên.' },
    { q: '«sortBy: [giá, tên]» nghĩa là gì?', a: ['Theo giá, bằng giá thì theo tên', 'Theo tên trước', 'Lấy trung bình hai cột'], c: 0, w: 'Tiêu chí sau chỉ được xét khi tiêu chí trước bằng nhau.' },
    { q: 'Món có thể đã bị xoá thì tìm theo mã bằng cách nào?', a: ['«model(for:)»', '«fetch» với điều kiện theo mã', 'Lưu lại object từ trước'], c: 1, w: '«model(for:)» vẫn trả về một object cho món đã mất, và đọc nó là dừng app.' },
    { q: 'Danh sách trên màn hình cứ mở app lại là đổi thứ tự, dù không ai sửa gì. Sửa ở đâu?', a: ['Gọi «save()» nhiều hơn', 'Thêm «sortBy» với tiêu chí đủ để không còn món nào bằng nhau', 'Chuyển sang mảng thường'], c: 1, w: 'Kho không hứa thứ tự nào nếu bạn không yêu cầu.' }]
},
{
  id: 'predicate', name: '#Predicate', sum: 'Viết điều kiện lọc bằng Swift, để kho tự lọc trước khi mang ra.',
  steps: [
    { t: 'Điều kiện chạy ở trong kho', s: '#Predicate', g: 'k', d: [`
Kho có 10.000 cuốn, bạn cần 40. Đọc cả 10.000 lên rồi «filter» thì phí. Tốt hơn là đưa **điều kiện** xuống kho, để kho chỉ mang lên những cuốn khớp.

**#Predicate** trông như một closure trả về «Bool», nhưng không chạy như closure. Macro dịch nó thành câu truy vấn, và cơ sở dữ liệu lọc ngay trên đĩa. Những món không khớp không bao giờ được đọc lên bộ nhớ.

~ Người coi kho không đọc được code Swift, chỉ đọc được phiếu theo mẫu. «#Predicate» viết hộ bạn tờ phiếu đó. Điều gì không có trong mẫu thì không ghi vào phiếu được.`,
      swift({ run: '["Doraemon", "Dragon Ball"]' })`
let context = try openShop(Comic.self)
try fillShelf(context)

let budget = 4
let request = FetchDescriptor<Comic>(
    predicate: #Predicate {
        $0.price <= budget && $0.stock > 0 && $0.stock < 5
    },
    sortBy: [SortDescriptor(\.title)])
print(try context.fetch(request).map(\.title))`, `
Dùng được «==», «!=», «<», «&&», «||», «!», phép tính cộng trừ nhân, và biến bên ngoài như «budget».`],
      v: ['tabs', { title: 'Đổi điều kiện', tabs: [
        { name: '$0.price < 5', s: { on: [1, 0, 1, 0, 1] }, n: 'Ba cuốn rẻ hơn 5 nghìn được mang ra.' },
        { name: '$0.stock == 0', s: { on: [0, 1, 0, 0, 0] }, n: 'Chỉ «Conan» đã hết.' },
        { name: '&&', s: { on: [0, 0, 0, 1, 0] }, n: '«$0.price == 5 && $0.stock > 0»: giá 5 **và** còn hàng.' },
        { name: '||', s: { on: [0, 1, 1, 0, 0] }, n: '«$0.stock == 0 || $0.price == 2»: đúng một trong hai là đủ.' }] }] },
    { t: 'Tìm chữ, kể cả thiếu dấu', s: 'Tìm chữ', g: 'm', d: [`
- «contains» so khớp từng chữ, phân biệt hoa thường.
- «localizedStandardContains» tìm như ô tìm kiếm của iPhone: **bỏ qua hoa thường và dấu**. Ô tìm kiếm nên dùng cái này.`,
      swift({ run: '[]\n["Thám tử Kindaichi"]\n[]' })`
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
! «đ» là một chữ cái riêng, không phải “d có dấu”, nên gõ «dat viet» không ra «Đất Việt». Cần tìm được cả kiểu đó thì lưu thêm một thuộc tính đã đổi «đ» thành «d» rồi tìm trên nó.`] },
    { t: 'Điều kiện với optional', s: 'Với optional', g: 'm', d: [`
Thuộc tính optional: so với «nil», hoặc dùng «?.» rồi so kết quả với «true».`,
      swift({ run: '["An"]\n["Bình"]' })`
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
! Đừng viết «($0.note ?? "").contains("trễ")». Nó biên dịch được, nhưng lúc chạy kho không dịch được «??» nằm trong «contains» và **app dừng ngay**, «do catch» cũng không đỡ được.`] },
    { t: 'Những gì #Predicate không nhận', s: 'Giới hạn', g: 'v', d: [`
Vì phải dịch được sang câu truy vấn, «#Predicate» chỉ hiểu một phần nhỏ của Swift.

Quy tắc dễ nhớ: trong điều kiện chỉ đụng tới **thứ nằm trên đĩa** (stored property) và **giá trị có sẵn** (hằng, biến bên ngoài). Thứ gì phải chạy code Swift mới ra thì kho chịu.

**Báo ngay lúc biên dịch**: gọi hàm của bạn, hàm không được hỗ trợ như «uppercased()», hoặc viết nhiều hơn một biểu thức.`,
      swift({ bad: 'not supported in this predicate' })`
let p = #Predicate<Comic> {
    $0.title.uppercased() == "CONAN"
}`, `
**Biên dịch được nhưng app dừng lúc chạy**: dùng computed property của model. Kho không có cột đó, và «do catch» cũng không đỡ được.`,
      swift({ title: 'Dừng lúc chạy', crash: "Couldn't find" })`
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
Cách sửa: viết thẳng «$0.price < 5» vào điều kiện, hoặc lưu hẳn giá trị đó thành stored property.`],
      v: ['sorter', { title: 'Kho có hiểu không?', ask: 'Điều kiện này trong #Predicate dùng được không?', yes: 'Dùng được', no: 'Không được', items: [
        { code: '$0.price * 2 > 20', yes: true, why: 'Phép tính đơn giản dịch được.' },
        { code: 'isCheap($0)', yes: false, why: 'Kho không gọi được hàm của bạn. Lỗi lúc biên dịch.' },
        { code: '$0.title.starts(with: "Co")', yes: true, why: '«starts(with:)» nằm trong danh sách được hỗ trợ.' },
        { code: '$0.title.uppercased() == "CONAN"', yes: false, why: 'Dùng «localizedStandardContains» nếu muốn bỏ qua hoa thường.' },
        { code: 'favorites.contains($0.title)', yes: true, why: '«favorites» là một mảng ở ngoài, được chép vào câu truy vấn.' }] }] },
    { t: 'Ghép điều kiện lúc chạy', s: 'Ghép điều kiện', g: 'm', d: [`
Người dùng bật tắt từng bộ lọc thì điều kiện phải ghép lúc chạy. Có hai cách:

! Đừng ghép quá nhiều trong một biểu thức. Trình biên dịch Swift phải đoán kiểu của cả cụm, dài quá là báo không kịp kiểm tra. Tách thành vài điều kiện nhỏ như cách thứ hai thì hết.

**Đưa công tắc vào trong điều kiện**, hợp với một hai bộ lọc:`,
      swift({ run: '5\n4' })`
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
**Ghép các điều kiện nhỏ** bằng «evaluate»:`,
      swift({ run: '["Doraemon"]' })`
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
    FetchDescriptor(predicate: both)).map(\.title))`,
      apple('documentation/foundation/predicate()', 'Predicate()', 'videos/play/wwdc2025/291/', 'WWDC25: Inheritance and schema migration')] }],
  quiz: [
    { q: '«#Predicate» chạy ở đâu?', a: ['Trong Swift, với từng object đã đọc lên', 'Được dịch thành truy vấn, lọc ngay trong kho', 'Trên server của Apple'], c: 1, w: 'Nhờ vậy không phải đọc cả kho lên bộ nhớ rồi mới lọc.' },
    { q: 'Ô tìm kiếm nên dùng hàm nào?', a: ['«contains»', '«==»', '«localizedStandardContains»'], c: 2, w: 'Nó bỏ qua hoa thường và dấu, đúng như người dùng mong đợi.' },
    { q: 'Dùng computed property của model trong «#Predicate» thì sao?', a: ['Chạy bình thường', 'Biên dịch được nhưng app dừng lúc chạy', 'Tự lưu thành cột mới'], c: 1, w: 'Kho chỉ có cột cho stored property.' },
    { q: 'Gõ «dat viet» có tìm ra «Đất Việt» bằng «localizedStandardContains» không?', a: ['Có', 'Không, vì đ là chữ cái riêng'], c: 1, w: 'Dấu thanh và dấu mũ được bỏ qua, còn «đ» thì không.' }]
},
{
  id: 'vua-du', name: 'Lấy vừa đủ', sum: 'Giới hạn, chia trang và đếm, để app nhanh khi dữ liệu nhiều lên.',
  steps: [
    { t: 'Đừng khuân cả kho', s: 'Vấn đề', g: 'v', d: [`
Hai cách dưới cho cùng kết quả. Cách đầu đọc **mọi** cuốn lên bộ nhớ rồi mới bỏ bớt. Mười cuốn thì không sao, mười nghìn cuốn thì màn hình đứng lại.`,
      swift({ title: 'Đọc hết rồi mới lọc', run: '3' })`
let context = try openShop(Comic.self)
try fillShelf(context)
let all = try context.fetch(FetchDescriptor<Comic>())
print(all.filter { $0.price < 5 }.count)`,
      swift({ title: 'Kho lọc và đếm giúp', run: '3' })`
let context = try openShop(Comic.self)
try fillShelf(context)
print(try context.fetchCount(FetchDescriptor<Comic>(
    predicate: #Predicate { $0.price < 5 })))`, `
~ Nhờ người coi kho lấy truyện của một tác giả. Đừng bắt họ bê cả kho ra để bạn tự chọn.`],
      v: ['tabs', { title: 'Kho có 10.000 cuốn, cần đếm 40 cuốn', tabs: [
        { name: 'Đọc hết rồi lọc', s: { n: '10.000', c: 'red' }, n: 'Mười nghìn object được dựng lên bộ nhớ, gần như tất cả để bỏ đi.' },
        { name: 'Lọc bằng #Predicate', s: { n: '40', c: 'amber' }, n: 'Chỉ 40 cuốn khớp được đọc lên.' },
        { name: 'fetchCount', s: { n: '0', c: 'sage' }, n: 'Kho chỉ trả về một con số, không dựng object nào.' }] }] },
    { t: 'Giới hạn và chia trang', s: 'fetchLimit', g: 'm', d: [`
- «fetchLimit»: lấy tối đa bao nhiêu.
- «fetchOffset»: bỏ qua bao nhiêu món đầu.

Ghép lại là chia trang. Phải có «sortBy», không thì trang sau có thể lặp lại trang trước.

Người dùng thường chỉ xem một hai màn đầu. Tải 50 món trước, cuộn gần hết mới tải tiếp, thì mở lên lúc nào cũng nhanh dù kho lớn tới đâu.`],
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
        { l: [1, 2, 4, 5], s: { from: -1 }, n: 'Năm cuốn trong kho, xếp theo tên.' },
        { l: [6], s: { from: -1, limit: 2 }, n: 'Mỗi lần lấy tối đa hai cuốn.' },
        { l: [8, 9, 10], s: { from: 0, limit: 2 }, o: 'Trang 1: ["Conan", "Doraemon"]', n: 'Bỏ qua 0 cuốn.' },
        { l: [8, 9, 10], s: { from: 2, limit: 2 }, o: 'Trang 2: ["Dragon Ball", "Thám tử Kindaichi"]', n: 'Bỏ qua 2 cuốn đầu.' },
        { l: [8, 9, 10], s: { from: 4, limit: 2 }, o: 'Trang 3: ["Tý Quậy"]', n: 'Còn một cuốn cuối.' }] }] },
    { t: 'Chỉ lấy phần cần dùng', s: 'Lấy ít cột', g: 'm', d: [`
Khi mỗi model nặng hoặc có rất nhiều model, còn vài cách nữa:

- «fetchIdentifiers(_:)»: chỉ lấy mã, hợp để gửi cho actor khác.
- «propertiesToFetch»: chỉ nạp sẵn vài thuộc tính. Đụng tới thuộc tính khác thì SwiftData đọc thêm sau.
- «relationshipKeyPathsForPrefetching»: nạp sẵn quan hệ mà bạn biết chắc sẽ dùng.
- «enumerate»: đi qua từng món theo lô, không giữ hết trong bộ nhớ.`,
      swift({ run: "5\n19" })`
let context = try openShop(Comic.self)
try fillShelf(context)

let ids = try context.fetchIdentifiers(FetchDescriptor<Comic>())
print(ids.count)

var request = FetchDescriptor<Comic>()
request.propertiesToFetch = [\.price]
var total = 0
try context.enumerate(request, batchSize: 100) { comic in
    total += comic.price
}
print(total)`, `
Đừng tối ưu bằng cách đoán. Xcode có Instruments với công cụ cho SwiftData và Core Data, cho thấy mỗi lần fetch đọc bao nhiêu và mất bao lâu.

! SwiftData chưa có hàm tính tổng hay trung bình ngay trong kho. Nhỏ nhất, lớn nhất thì sắp xếp rồi lấy «fetchLimit = 1».`,
      apple('videos/play/wwdc2026/8017/', 'WWDC26: SwiftData Group Lab', 'videos/play/wwdc2023/10196/', 'WWDC23: Dive deeper into SwiftData')] }],
  quiz: [
    { q: 'Chỉ cần hiện số lượng thì dùng gì?', a: ['«fetch(…).count»', '«fetchCount(…)»', '«@Query» rồi «.count»'], c: 1, w: 'Không object nào phải dựng lên.' },
    { q: 'Vì sao chia trang phải có «sortBy»?', a: ['Để chạy được', 'Không có thì thứ tự có thể đổi, trang bị lặp hoặc sót', 'Để đẹp hơn'], c: 1, w: '«fetchOffset» chỉ có nghĩa khi thứ tự cố định.' },
    { q: 'Tìm cuốn đắt nhất sao cho gọn?', a: ['Đọc hết rồi «max»', 'Sắp giá giảm dần, «fetchLimit = 1»', 'Dùng «propertiesToFetch»'], c: 1, w: 'Kho chỉ mang ra đúng một cuốn.' },
    { q: 'Màn hình chính chỉ hiện “Còn 128 cuốn”. Code đang là «try context.fetch(...).count». Đổi thành gì?', a: ['Giữ nguyên, vì kết quả đúng', '«try context.fetchCount(...)»', 'Thêm «fetchLimit = 1»'], c: 1, w: 'Kết quả giống nhau, nhưng cách cũ dựng 128 object chỉ để đếm rồi bỏ.' }]
});
