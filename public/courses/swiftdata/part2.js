part('Tìm dữ liệu',
{
  id: 'fetch', name: 'FetchDescriptor', sum: 'Đọc dữ liệu từ kho: lấy loại nào, bao nhiêu, theo thứ tự nào.',
  steps: [
    { t: 'Viết yêu cầu rồi gửi', s: 'FetchDescriptor', g: 'k', d: [`
Muốn lấy dữ liệu, bạn viết một **FetchDescriptor** rồi đưa cho context. Trong đó ghi rõ lấy **model nào**, theo **điều kiện** gì và xếp theo **thứ tự** ra sao. Không ghi điều kiện thì lấy tất cả.`, swift({ run: '["Doraemon", "Dragon Ball", "Tý Quậy"]' })`
let context = try openShop(Comic.self)
try fillShelf(context)

let request = FetchDescriptor<Comic>(
    predicate: #Predicate { $0.price < 5 },
    sortBy: [SortDescriptor(\.title)])
let comics = try context.fetch(request)
print(comics.map(\.title))`, `
~ Bạn không tự vào kho lục tìm. Bạn viết phiếu yêu cầu, và người coi kho mang đúng những cuốn đó ra.

Nếu không có «sortBy» thì thứ tự là **bất kỳ**, bạn đừng trông vào thứ tự lúc thêm.

Kết quả nhận về là **object thật** chứ không phải bản chép. Bạn sửa «comics[0].price» rồi «save()» thì kho đổi theo, và fetch hai lần trong cùng một context thì cùng một cuốn vẫn ra cùng một object.`] },
    { t: 'Sắp xếp theo nhiều cột', s: 'SortDescriptor', g: 'm', d: [`
«sortBy» nhận vào một mảng. Khi hai cuốn bằng nhau ở tiêu chí đầu thì tiêu chí sau mới được xét. Muốn đổi chiều, bạn dùng «order: .reverse».`, swift({ run: '5 Conan\n5 Thám tử Kindaichi\n4 Dragon Ball\n3 Doraemon\n2 Tý Quậy' })`
let context = try openShop(Comic.self)
try fillShelf(context)

let request = FetchDescriptor<Comic>(sortBy: [
    SortDescriptor(\.price, order: .reverse),
    SortDescriptor(\.title)
])
for comic in try context.fetch(request) {
    print(comic.price, comic.title)
}`, `
Bạn nên luôn thêm một tiêu chí cuối, chẳng hạn tên truyện, để phân định khi bằng nhau. Nếu không, hai cuốn cùng giá có thể đổi chỗ cho nhau mỗi lần mở app, trông như bị lỗi.`],
      v: ['tabs', { title: 'Sắp theo gì?', tabs: [
        { name: 'Giá giảm dần', s: { r: ['5 Conan', '5 Kindaichi', '4 Dragon', '3 Dora'] }, n: 'Hai cuốn cùng giá 5, nên nếu bạn không nói gì thêm thì cuốn nào đứng trước cũng được.' },
        { name: 'Tên', s: { r: ['5 Conan', '3 Dora', '4 Dragon', '5 Kindaichi'] }, n: 'Theo bảng chữ cái.' },
        { name: 'Giá tăng, rồi tên', s: { r: ['3 Dora', '4 Dragon', '5 Conan', '5 Kindaichi'] }, n: 'Kho xét giá trước. Hai cuốn giá 5 được xếp tiếp theo tên, nên thứ tự luôn cố định.' }] }] },
    { t: 'Lấy đúng một món', s: 'Tìm theo mã', g: 'm', d: [`
Khi đã có «persistentModelID», bạn hỏi thẳng theo mã mà không cần viết điều kiện. Có hai hàm làm việc này, nhưng cả hai đều có điểm phải cẩn thận:

- «registeredModel(for:)» chỉ tìm trong context, không đụng tới đĩa. Nếu object chưa được đọc lên thì bạn nhận về «nil».
- «model(for:)» luôn trả về một object, kể cả khi dữ liệu đó đã bị xoá. Lúc đó hễ đọc thuộc tính là app dừng.

An toàn nhất là «fetch» theo mã, nếu không có thì bạn chỉ nhận về mảng rỗng:`, swift({ run: 'Conan\nkhông còn' })`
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
    { q: 'Không ghi «sortBy» thì kết quả theo thứ tự nào?', a: ['Thứ tự thêm vào', 'Bảng chữ cái', 'Không đảm bảo thứ tự nào'], c: 2, w: 'Lúc thử có thể trông vẫn đúng, nhưng khi dữ liệu nhiều lên thì thứ tự lại đổi.' },
    { q: '«sortBy: [giá, tên]» nghĩa là gì?', a: ['Theo giá, bằng giá thì theo tên', 'Theo tên trước', 'Lấy trung bình hai cột'], c: 0, w: 'Tiêu chí sau chỉ được xét khi hai cuốn bằng nhau ở tiêu chí trước.' },
    { q: 'Một cuốn có thể đã bị xoá thì nên tìm theo mã bằng cách nào?', a: ['«model(for:)»', '«fetch» với điều kiện theo mã', 'Lưu lại object từ trước'], c: 1, w: '«model(for:)» vẫn trả về một object cho dữ liệu đã mất, và hễ đọc nó là app dừng.' },
    { q: 'Danh sách trên màn hình cứ mở app lại là đổi thứ tự, dù không ai sửa gì. Sửa ở đâu?', a: ['Gọi «save()» nhiều hơn', 'Thêm «sortBy» với tiêu chí đủ để không còn hai cuốn nào bằng nhau', 'Chuyển sang mảng thường'], c: 1, w: 'Nếu bạn không yêu cầu thứ tự thì kho trả về theo thứ tự nào cũng được.' }]
},
{
  id: 'predicate', name: '#Predicate', sum: 'Viết điều kiện lọc bằng Swift để kho tự lọc trước khi mang ra.',
  steps: [
    { t: 'Điều kiện chạy ở trong kho', s: '#Predicate', g: 'k', d: [`
Giả sử kho có 10.000 cuốn mà bạn chỉ cần 40. Đọc cả 10.000 lên rồi mới «filter» thì quá phí. Tốt hơn là đưa **điều kiện** xuống kho, để kho chỉ mang lên những cuốn khớp.

**#Predicate** trông giống một closure trả về «Bool», nhưng không chạy như closure. Macro dịch nó thành câu truy vấn để cơ sở dữ liệu lọc ngay trên đĩa, còn những cuốn không khớp thì không bao giờ được đọc lên bộ nhớ.`, swift({ run: '["Doraemon", "Dragon Ball"]' })`
let context = try openShop(Comic.self)
try fillShelf(context)

let budget = 4
let request = FetchDescriptor<Comic>(
    predicate: #Predicate {
        $0.price <= budget && $0.stock > 0 && $0.stock < 5
    },
    sortBy: [SortDescriptor(\.title)])
print(try context.fetch(request).map(\.title))`, `
~ Người coi kho không đọc được code Swift, chỉ đọc được phiếu theo mẫu. «#Predicate» viết hộ bạn tờ phiếu đó, và điều gì không có trong mẫu thì không ghi vào được.

Trong điều kiện, bạn dùng được «==», «!=», «<», «&&», «||», «!», các phép cộng trừ nhân, và biến bên ngoài như «budget».`],
      v: ['tabs', { title: 'Đổi điều kiện', tabs: [
        { name: '$0.price < 5', s: { on: [1, 0, 1, 0, 1] }, n: 'Ba cuốn rẻ hơn 5 nghìn được mang ra.' },
        { name: '$0.stock == 0', s: { on: [0, 1, 0, 0, 0] }, n: 'Chỉ «Conan» đã hết.' },
        { name: '&&', s: { on: [0, 0, 0, 1, 0] }, n: '«$0.price == 5 && $0.stock > 0»: giá 5 **và** còn hàng.' },
        { name: '||', s: { on: [0, 1, 1, 0, 0] }, n: '«$0.stock == 0 || $0.price == 2»: đúng một trong hai là đủ.' }] }] },
    { t: 'Tìm chữ, kể cả thiếu dấu', s: 'Tìm chữ', g: 'm', d: [`
Có hai cách tìm chữ, và chúng cho kết quả khác nhau:

- «contains» so khớp từng chữ và phân biệt hoa thường.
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
! «đ» là một chữ cái riêng chứ không phải “d có dấu”, nên gõ «dat viet» sẽ không ra «Đất Việt». Muốn tìm được cả kiểu đó, bạn lưu thêm một thuộc tính đã đổi «đ» thành «d» rồi tìm trên thuộc tính ấy.`] },
    { t: 'Điều kiện với optional', s: 'Với optional', g: 'm', d: [`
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
! Bạn đừng viết «($0.note ?? "").contains("trễ")». Đoạn này biên dịch được, nhưng lúc chạy kho không dịch nổi «??» nằm trong «contains» và **app dừng ngay**, dùng «do catch» cũng không đỡ được.`] },
    { t: 'Những gì #Predicate không nhận', s: 'Giới hạn', g: 'v', d: [`
Vì phải dịch được sang câu truy vấn, «#Predicate» chỉ hiểu một phần nhỏ của Swift. Bạn chỉ nên dùng **những gì nằm trên đĩa**, tức là stored property, và **những giá trị có sẵn** như hằng hay biến bên ngoài. Cái gì phải chạy code Swift mới tính ra được thì kho chịu.

Có loại lỗi được **báo ngay lúc biên dịch**, như khi bạn gọi hàm của mình, gọi hàm không được hỗ trợ kiểu «uppercased()», hoặc viết nhiều hơn một biểu thức:`, swift({ bad: 'not supported in this predicate' })`
let p = #Predicate<Comic> {
    $0.title.uppercased() == "CONAN"
}`, `
Có loại lại **biên dịch được nhưng app dừng lúc chạy**, như khi dùng computed property của model. Trong kho không có cột đó, và «do catch» cũng không đỡ được:`, swift({ title: 'Dừng lúc chạy', crash: "Couldn't find" })`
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
Để sửa, bạn viết thẳng «$0.price < 5» vào điều kiện, hoặc lưu hẳn giá trị đó thành stored property.`],
      v: ['sorter', { title: 'Kho có hiểu không?', ask: 'Điều kiện này có dùng được trong #Predicate không?', yes: 'Dùng được', no: 'Không được', items: [
        { code: '$0.price * 2 > 20', yes: true, why: 'Phép tính đơn giản thì dịch được.' },
        { code: 'isCheap($0)', yes: false, why: 'Kho không gọi được hàm của bạn, và lỗi báo ngay lúc biên dịch.' },
        { code: '$0.title.starts(with: "Co")', yes: true, why: '«starts(with:)» nằm trong danh sách được hỗ trợ.' },
        { code: '$0.title.uppercased() == "CONAN"', yes: false, why: 'Dịch được. Muốn bỏ qua hoa thường thì dùng «localizedStandardContains».' },
        { code: 'favorites.contains($0.title)', yes: true, why: '«favorites» là một mảng ở bên ngoài, được chép vào câu truy vấn.' }] }] },
    { t: 'Ghép điều kiện lúc chạy', s: 'Ghép điều kiện', g: 'm', d: [`
Khi người dùng bật tắt từng bộ lọc, bạn phải ghép điều kiện lúc app đang chạy. Nếu chỉ có một hai bộ lọc, bạn có thể **đưa công tắc vào trong điều kiện**:`, swift({ run: '5\n4' })`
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
Khi có nhiều hơn, bạn **ghép các điều kiện nhỏ** lại bằng «evaluate»:`, swift({ run: '["Doraemon"]' })`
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
! Bạn đừng dồn quá nhiều vào một biểu thức. Trình biên dịch phải đoán kiểu của cả cụm, nên dài quá là nó báo không kịp kiểm tra. Tách thành vài điều kiện nhỏ như cách thứ hai thì hết.`, apple('documentation/foundation/predicate()', 'Predicate()', 'videos/play/wwdc2025/291/', 'WWDC25: Inheritance and schema migration')] }],
  quiz: [
    { q: '«#Predicate» chạy ở đâu?', a: ['Trong Swift, với từng object đã đọc lên', 'Được dịch thành truy vấn, lọc ngay trong kho', 'Trên server của Apple'], c: 1, w: 'Nhờ vậy bạn không phải đọc cả kho lên bộ nhớ rồi mới lọc.' },
    { q: 'Ô tìm kiếm nên dùng hàm nào?', a: ['«contains»', '«==»', '«localizedStandardContains»'], c: 2, w: 'Hàm này bỏ qua hoa thường và dấu, đúng như người dùng mong đợi.' },
    { q: 'Dùng computed property của model trong «#Predicate» thì sao?', a: ['Chạy bình thường', 'Biên dịch được nhưng app dừng lúc chạy', 'Tự lưu thành cột mới'], c: 1, w: 'Trong kho chỉ có cột cho stored property, nên không có gì để so.' },
    { q: 'Gõ «dat viet» có tìm ra «Đất Việt» bằng «localizedStandardContains» không?', a: ['Có', 'Không, vì đ là chữ cái riêng'], c: 1, w: 'Dấu thanh và dấu mũ được bỏ qua, còn «đ» với «d» là hai chữ cái khác nhau.' }]
},
{
  id: 'vua-du', name: 'Lấy vừa đủ', sum: 'Giới hạn, chia trang và đếm, để app vẫn nhanh khi dữ liệu nhiều lên.',
  steps: [
    { t: 'Đừng khuân cả kho', s: 'Vấn đề', g: 'v', d: [`
Hai cách dưới đây cho cùng một kết quả. Nhưng cách đầu đọc **mọi** cuốn lên bộ nhớ rồi mới bỏ bớt. Mười cuốn thì không sao, còn mười nghìn cuốn thì màn hình đứng lại.`, swift({ title: 'Đọc hết rồi mới lọc', run: '3' })`
let context = try openShop(Comic.self)
try fillShelf(context)
let all = try context.fetch(FetchDescriptor<Comic>())
print(all.filter { $0.price < 5 }.count)`, swift({ title: 'Kho lọc và đếm giúp', run: '3' })`
let context = try openShop(Comic.self)
try fillShelf(context)
print(try context.fetchCount(FetchDescriptor<Comic>(
    predicate: #Predicate { $0.price < 5 })))`, `
~ Khi cần truyện của một tác giả, bạn nhờ người coi kho lấy đúng những cuốn đó, chứ đừng bắt họ bê cả kho ra cho bạn tự chọn.`],
      v: ['tabs', { title: 'Kho có 10.000 cuốn, cần đếm 40 cuốn', tabs: [
        { name: 'Đọc hết rồi lọc', s: { n: '10.000', c: 'red' }, n: 'Mười nghìn object được dựng trong bộ nhớ, và gần như tất cả đều để bỏ đi.' },
        { name: 'Lọc bằng #Predicate', s: { n: '40', c: 'amber' }, n: 'Chỉ 40 cuốn khớp mới được đọc lên.' },
        { name: 'fetchCount', s: { n: '0', c: 'sage' }, n: 'Kho chỉ trả về một con số, không dựng object nào.' }] }] },
    { t: 'Giới hạn và chia trang', s: 'fetchLimit', g: 'm', d: [`
Người dùng thường chỉ xem một hai màn đầu, nên bạn không cần tải hết. Tải 50 mục trước, cuộn gần hết mới tải tiếp, thì kho lớn tới đâu màn hình cũng mở lên nhanh.

- «fetchLimit» giới hạn số mục được lấy.
- «fetchOffset» bỏ qua một số mục đầu.

Ghép hai thuộc tính này lại là bạn chia được trang. Khi đó phải có «sortBy», nếu không thì trang sau có thể lặp lại trang trước.`],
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
Khi từng model nặng, hoặc có rất nhiều model, bạn còn vài cách nữa:

- «fetchIdentifiers(_:)» chỉ lấy mã, hợp để gửi cho một actor khác.
- «propertiesToFetch» chỉ nạp sẵn vài thuộc tính. Khi bạn đụng tới thuộc tính khác, SwiftData sẽ đọc thêm sau.
- «relationshipKeyPathsForPrefetching» nạp sẵn những quan hệ mà bạn biết chắc sẽ dùng.
- «enumerate» đi qua từng mục theo lô mà không giữ hết trong bộ nhớ.`, swift({ run: "5\n19" })`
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
Bạn đừng tối ưu bằng cách đoán. Instruments trong Xcode có công cụ riêng cho SwiftData và Core Data, cho thấy mỗi lần fetch đọc bao nhiêu và mất bao lâu.

! SwiftData chưa có hàm tính tổng hay trung bình ngay trong kho. Còn khi cần giá trị nhỏ nhất hay lớn nhất, bạn sắp xếp rồi lấy với «fetchLimit = 1».`, apple('videos/play/wwdc2026/8017/', 'WWDC26: SwiftData Group Lab', 'videos/play/wwdc2023/10196/', 'WWDC23: Dive deeper into SwiftData')] }],
  quiz: [
    { q: 'Bạn chỉ cần hiện số lượng thì nên dùng gì?', a: ['«fetch(…).count»', '«fetchCount(…)»', '«@Query» rồi «.count»'], c: 1, w: 'Kho chỉ trả về con số, không phải dựng object nào.' },
    { q: 'Vì sao chia trang phải có «sortBy»?', a: ['Để chạy được', 'Không có thì thứ tự có thể đổi, trang bị lặp hoặc sót', 'Để đẹp hơn'], c: 1, w: '«fetchOffset» chỉ có nghĩa khi thứ tự giữ nguyên giữa các lần đọc.' },
    { q: 'Tìm cuốn đắt nhất sao cho gọn?', a: ['Đọc hết rồi «max»', 'Sắp giá giảm dần, «fetchLimit = 1»', 'Dùng «propertiesToFetch»'], c: 1, w: 'Kho chỉ phải mang ra đúng một cuốn.' },
    { q: 'Màn hình chính chỉ hiện “Còn 128 cuốn”, và code đang là «try context.fetch(...).count». Nên đổi thành gì?', a: ['Giữ nguyên, vì kết quả đúng', '«try context.fetchCount(...)»', 'Thêm «fetchLimit = 1»'], c: 1, w: 'Kết quả giống nhau, nhưng cách cũ phải dựng 128 object chỉ để đếm rồi bỏ đi.' }]
});
