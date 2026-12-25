// Bài tập từng chương. start = đề bài, sol = lời giải; cả hai đều được tools/check-code.mjs chạy thử.
/* I. Nền tảng */
Object.assign(EX, {
'vi-sao': [
  ex('Chọn chỗ lưu', EASY, `
App ghi chi tiêu có bốn loại dữ liệu: các khoản chi, tháng đang xem, mã đăng nhập ngân hàng và ảnh chụp hoá đơn. Mỗi loại nên lưu ở đâu? Điền vào bảng rồi in ra.`,
    'Loại nào có nhiều mục và cần lọc? Loại nào phải giữ bí mật?', `
Các khoản chi thì nhiều và cần tìm, nên để trong SwiftData. Tháng đang xem chỉ là một lựa chọn nhỏ, còn mã đăng nhập phải vào Keychain. Ảnh cũng để trong SwiftData được, chương 14 sẽ chỉ cách để nó thành tệp riêng.`,
    swift({ title: 'Đề bài', solo: 1, run: 'khoản chi: ?' })`
let place = [
    ("khoản chi", "?"),
    // tháng đang xem, mã đăng nhập, ảnh hoá đơn
]
for (what, where_) in place { print("\(what): \(where_)") }`,
    swift({ title: 'Lời giải', solo: 1, run: 'khoản chi: SwiftData\ntháng đang xem: UserDefaults\nmã đăng nhập: Keychain\nảnh hoá đơn: SwiftData, cất ngoài' })`
let place = [
    ("khoản chi", "SwiftData"),
    ("tháng đang xem", "UserDefaults"),
    ("mã đăng nhập", "Keychain"),
    ("ảnh hoá đơn", "SwiftData, cất ngoài")
]
for (what, where_) in place { print("\(what): \(where_)") }`)],
'model': [
  ex('Biến class thành model', EASY, `
Class «Shelf» (kệ truyện) có tên, số tầng, và «isOpen» chỉ dùng khi app đang chạy. Biến nó thành model, trong đó «isOpen» **không** được lưu.`,
    'Bạn cần hai macro, một cho class và một cho thuộc tính.', `
«isOpen» cần giá trị mặc định, vì lúc đọc từ đĩa lên SwiftData không có gì để điền vào.`,
    swift({ title: 'Đề bài', bad: 'PersistentModel' })`
final class Shelf {
    var name: String
    var floors: Int
    var isOpen: Bool
    init(name: String, floors: Int) {
        self.name = name
        self.floors = floors
        self.isOpen = false
    }
}
let context = try openShop(Shelf.self)
context.insert(Shelf(name: "Trinh thám", floors: 4))
try context.save()
print(try context.fetchCount(FetchDescriptor<Shelf>()))`,
    swift({ title: 'Lời giải', run: '1' })`
@Model
final class Shelf {
    var name: String
    var floors: Int
    @Transient var isOpen = false
    init(name: String, floors: Int) {
        self.name = name
        self.floors = floors
    }
}
let context = try openShop(Shelf.self)
context.insert(Shelf(name: "Trinh thám", floors: 4))
try context.save()
print(try context.fetchCount(FetchDescriptor<Shelf>()))`),
  ex('Đừng lưu giá trị tính được', MID, `
«Order» đang lưu cả «total», nên khi sửa số ngày thì «total» vẫn là con số cũ. Sửa model để in ra đúng 25.`,
    'Giá trị nào tính ra được từ những giá trị khác?', `
Lưu cùng một thông tin ở hai nơi thì sớm muộn chúng cũng lệch nhau. Computed property thì luôn đúng mà không tốn chỗ.`,
    swift({ title: 'Đề bài', run: '15' })`
@Model
final class Order {
    var price: Int
    var days: Int
    var total: Int
    init(price: Int, days: Int) {
        self.price = price
        self.days = days
        self.total = price * days
    }
}
let order = Order(price: 5, days: 3)
order.days = 5
print(order.total)   // muốn: 25`,
    swift({ title: 'Lời giải', run: '25' })`
@Model
final class Order {
    var price: Int
    var days: Int
    var total: Int { price * days }
    init(price: Int, days: Int) {
        self.price = price
        self.days = days
    }
}
let order = Order(price: 5, days: 3)
order.days = 5
print(order.total)`)],
'container': [
  ex('Một kho, hai model', EASY, `
Mở một kho trong bộ nhớ chứa được cả «Comic» lẫn «Customer», thêm vào mỗi loại một mục rồi in số lượng.`,
    '«ModelContainer(for:)» nhận nhiều kiểu, cách nhau bằng dấu phẩy.', `
Nếu thiếu một kiểu trong danh sách, kho không có chỗ cho nó. Bạn phải liệt kê đủ, trừ những model đã nối với nhau bằng quan hệ.`,
    swift({ title: 'Đề bài', bad: "cannot find 'container' in scope" })`
let memory = ModelConfiguration(isStoredInMemoryOnly: true)
// tạo container ở đây
let context = ModelContext(container)
context.insert(Comic(title: "Conan", price: 5))
context.insert(Customer(name: "An"))
print(try context.fetchCount(FetchDescriptor<Comic>()),
      try context.fetchCount(FetchDescriptor<Customer>()))`,
    swift({ title: 'Lời giải', run: '1 1' })`
let memory = ModelConfiguration(isStoredInMemoryOnly: true)
let container = try ModelContainer(
    for: Comic.self, Customer.self, configurations: memory)
let context = ModelContext(container)
context.insert(Comic(title: "Conan", price: 5))
context.insert(Customer(name: "An"))
print(try context.fetchCount(FetchDescriptor<Comic>()),
      try context.fetchCount(FetchDescriptor<Customer>()))`),
  ex('Hai tệp kho', HARD, `
Truyện là hàng của tiệm, còn khách là thông tin riêng tư. Hãy để chúng ở **hai tệp khác nhau** trong cùng một container.`,
    'Mỗi «ModelConfiguration» nhận một «schema» và một «url» riêng.', `
Một container có thể gồm nhiều cấu hình. SwiftData tự biết mỗi model thuộc tệp nào nên phần còn lại của app không phải đổi gì, nhưng hai model ở hai tệp thì không nối quan hệ với nhau được.`,
    swift({ title: 'Đề bài', run: '1 tệp' })`
let goods = ModelConfiguration(
    "goods", schema: Schema([Comic.self, Customer.self]),
    url: newStore("goods"))
let container = try ModelContainer(
    for: Comic.self, Customer.self, configurations: goods)
print(container.configurations.count, "tệp")   // muốn: 2 tệp`,
    swift({ title: 'Lời giải', run: '2 tệp' })`
let goods = ModelConfiguration(
    "goods", schema: Schema([Comic.self]),
    url: newStore("goods"))
let people = ModelConfiguration(
    "people", schema: Schema([Customer.self]),
    url: newStore("people"))
let container = try ModelContainer(
    for: Comic.self, Customer.self,
    configurations: goods, people)
print(container.configurations.count, "tệp")`)],
'context': [
  ex('Đoán trước khi chạy', EASY, `
Đoạn code này in ra ba dòng gì? Bạn đoán xong thì sửa để dòng cuối in ra 1.`,
    'Quầy B đọc từ kho chứ không đọc từ quầy A.', `
Quầy A đếm được cả cuốn chưa lưu của chính nó, còn quầy B chỉ thấy những gì đã nằm trong kho.`,
    swift({ title: 'Đề bài', run: 'true\n1\n0' })`
let a = try openShop(Comic.self)
a.insert(Comic(title: "Conan", price: 5))
print(a.hasChanges)
print(try a.fetchCount(FetchDescriptor<Comic>()))

let b = ModelContext(a.container)
print(try b.fetchCount(FetchDescriptor<Comic>()))`,
    swift({ title: 'Lời giải', run: 'true\n1\n1' })`
let a = try openShop(Comic.self)
a.insert(Comic(title: "Conan", price: 5))
print(a.hasChanges)
print(try a.fetchCount(FetchDescriptor<Comic>()))
try a.save()

let b = ModelContext(a.container)
print(try b.fetchCount(FetchDescriptor<Comic>()))`),
  ex('Tất cả hoặc không gì cả', MID, `
Viết hàm «importAll» để nhập ba cuốn, nhưng nếu gặp cuốn có giá âm thì **không cuốn nào** được vào kho.`,
    'Khi có lỗi, bạn «rollback()» rồi ném lỗi tiếp.', `
Mọi thay đổi chưa lưu đi cùng nhau, hoặc «save()» ghi hết, hoặc «rollback()» bỏ hết, nên kho không bao giờ ở trạng thái nửa vời. Bạn nên dùng một context riêng cho việc nhập để «rollback()» không cuốn theo những thay đổi khác.`,
    swift({ title: 'Đề bài', run: '1' })`
struct BadPrice: Error {}
func importAll(_ list: [(String, Int)],
               into context: ModelContext) throws {
    for (title, price) in list {
        if price < 0 { throw BadPrice() }
        context.insert(Comic(title: title, price: price))
    }
    try context.save()
}
let context = try openShop(Comic.self)
try? importAll([("Conan", 5), ("Shin", -1), ("Dora", 3)],
               into: context)
print(try context.fetchCount(FetchDescriptor<Comic>()))
// muốn: 0`,
    swift({ title: 'Lời giải', run: '0' })`
struct BadPrice: Error {}
func importAll(_ list: [(String, Int)],
               into context: ModelContext) throws {
    do {
        for (title, price) in list {
            if price < 0 { throw BadPrice() }
            context.insert(Comic(title: title, price: price))
        }
        try context.save()
    } catch {
        context.rollback()
        throw error
    }
}
let context = try openShop(Comic.self)
try? importAll([("Conan", 5), ("Shin", -1), ("Dora", 3)],
               into: context)
print(try context.fetchCount(FetchDescriptor<Comic>()))`)]
});
/* II. Tìm dữ liệu */
Object.assign(EX, {
'fetch': [
  ex('Cuốn nhiều nhất', EASY, `
In ra tên các cuốn theo số bản còn lại, **nhiều nhất trước**.`,
    '«SortDescriptor» có tham số «order».', `
Mặc định là «.forward», tức là tăng dần, còn «.reverse» thì đảo lại.`,
    swift({ title: 'Đề bài', bad: "cannot find 'request' in scope" })`
let context = try openShop(Comic.self)
try fillShelf(context)
// viết request ở đây
print(try context.fetch(request).map(\.stock))`,
    swift({ title: 'Lời giải', run: '[6, 4, 2, 1, 0]' })`
let context = try openShop(Comic.self)
try fillShelf(context)
let request = FetchDescriptor<Comic>(
    sortBy: [SortDescriptor(\.stock, order: .reverse)])
print(try context.fetch(request).map(\.stock))`),
  ex('Có rồi thì cộng thêm', MID, `
Viết «restock(_:in:)»: nếu đã có cuốn cùng tên thì cộng thêm một bản, chưa có thì thêm mới. Gọi ba lần phải ra một cuốn «Shin» với ba bản.`,
    'Tìm theo tên trước rồi lấy phần tử đầu tiên.', `
Bạn sẽ gặp kiểu “tìm rồi mới tạo” này rất nhiều. Chương 15 có cách để kho tự bảo đảm không trùng.`,
    swift({ title: 'Đề bài', run: '3 1' })`
func restock(_ title: String,
             in context: ModelContext) throws {
    context.insert(Comic(title: title, price: 3))
}
let context = try openShop(Comic.self)
for _ in 1...3 { try restock("Shin", in: context) }
let all = try context.fetch(FetchDescriptor<Comic>())
print(all.count, all[0].stock)   // muốn: 1 3`,
    swift({ title: 'Lời giải', run: '1 3' })`
func restock(_ title: String,
             in context: ModelContext) throws {
    let request = FetchDescriptor<Comic>(
        predicate: #Predicate { $0.title == title })
    if let comic = try context.fetch(request).first {
        comic.stock += 1
    } else {
        context.insert(Comic(title: title, price: 3))
    }
}
let context = try openShop(Comic.self)
for _ in 1...3 { try restock("Shin", in: context) }
let all = try context.fetch(FetchDescriptor<Comic>())
print(all.count, all[0].stock)`)],
'predicate': [
  ex('Sửa cho biên dịch được', EASY, `
Điều kiện này gọi một hàm tự viết nên không biên dịch được. Sửa để in ra số cuốn sắp hết, tức là còn từ 1 tới 2 bản.`,
    'Viết thẳng điều kiện vào thay vì gọi hàm.', `
Kho không biết hàm «isLow» là gì. Bạn chỉ dùng được những phép toán dịch được sang câu truy vấn.`,
    swift({ title: 'Đề bài', bad: 'not supported in this predicate' })`
func isLow(_ stock: Int) -> Bool { stock > 0 && stock < 3 }

let context = try openShop(Comic.self)
try fillShelf(context)
print(try context.fetchCount(FetchDescriptor<Comic>(
    predicate: #Predicate { isLow($0.stock) })))`,
    swift({ title: 'Lời giải', run: '2' })`
let context = try openShop(Comic.self)
try fillShelf(context)
print(try context.fetchCount(FetchDescriptor<Comic>(
    predicate: #Predicate {
        $0.stock > 0 && $0.stock < 3
    })))`),
  ex('Ô tìm kiếm', MID, `
Viết «search(_:)» trả về điều kiện tìm theo tên. Khi ô tìm kiếm **để trống** thì ra tất cả, và người dùng gõ thiếu dấu vẫn tìm được.`,
    'Với chuỗi rỗng, điều kiện phải luôn đúng.', `
«text.isEmpty ||» hoạt động như một công tắc, đã đúng rồi thì khỏi xét vế sau. Chương 9 dùng lại đúng mẫu này cho màn hình có ô tìm kiếm.`,
    swift({ title: 'Đề bài', run: '0\n0' })`
func search(_ text: String) -> Predicate<Comic> {
    #Predicate { $0.title == text }
}
let context = try openShop(Comic.self)
try fillShelf(context)
for text in ["", "quay"] {
    print(try context.fetchCount(
        FetchDescriptor(predicate: search(text))))
}   // muốn: 5 rồi 1`,
    swift({ title: 'Lời giải', run: '5\n1' })`
func search(_ text: String) -> Predicate<Comic> {
    #Predicate {
        text.isEmpty
            || $0.title.localizedStandardContains(text)
    }
}
let context = try openShop(Comic.self)
try fillShelf(context)
for text in ["", "quay"] {
    print(try context.fetchCount(
        FetchDescriptor(predicate: search(text))))
}`)],
'vua-du': [
  ex('Cuốn đắt nhất', EASY, `
Đoạn này đọc cả kho chỉ để tìm giá cao nhất. Viết lại sao cho kho chỉ trả về **một** cuốn.`,
    'Bạn sắp xếp trước, rồi giới hạn số lượng.', `
Kho sắp xếp ở bên trong và chỉ mang ra một cuốn. Có thêm tên trong «sortBy» thì khi trùng giá, kết quả vẫn cố định.`,
    swift({ title: 'Đề bài', run: '5' })`
let context = try openShop(Comic.self)
try fillShelf(context)
let all = try context.fetch(FetchDescriptor<Comic>())
print(all.map(\.price).max() ?? 0)`,
    swift({ title: 'Lời giải', run: '5' })`
let context = try openShop(Comic.self)
try fillShelf(context)
var request = FetchDescriptor<Comic>(sortBy: [
    SortDescriptor(\.price, order: .reverse),
    SortDescriptor(\.title)])
request.fetchLimit = 1
print(try context.fetch(request).first?.price ?? 0)`),
  ex('Hàm lấy theo trang', MID, `
Viết «page(_:size:in:)» trả về tên truyện của một trang, đếm từ 0 và xếp theo tên. Trang không có gì thì trả về mảng rỗng.`,
    'Bỏ qua «số trang × cỡ trang» cuốn đầu tiên.', `
Khi «fetchOffset» vượt quá số cuốn, kết quả là mảng rỗng chứ không phải lỗi. Đó cũng là dấu hiệu cho biết đã hết trang.`,
    swift({ title: 'Đề bài', run: '[]\n[]' })`
func page(_ number: Int, size: Int,
          in context: ModelContext) throws -> [String] {
    []
}
let context = try openShop(Comic.self)
try fillShelf(context)
print(try page(1, size: 3, in: context))
print(try page(2, size: 3, in: context))`,
    swift({ title: 'Lời giải', run: '["Thám tử Kindaichi", "Tý Quậy"]\n[]' })`
func page(_ number: Int, size: Int,
          in context: ModelContext) throws -> [String] {
    var request = FetchDescriptor<Comic>(
        sortBy: [SortDescriptor(\.title)])
    request.fetchLimit = size
    request.fetchOffset = number * size
    return try context.fetch(request).map(\.title)
}
let context = try openShop(Comic.self)
try fillShelf(context)
print(try page(1, size: 3, in: context))
print(try page(2, size: 3, in: context))`)]
});
/* III. Cùng SwiftUI */
Object.assign(EX, {
'query': [
  ex('Chỉ hiện cuốn đã hết', EASY, `
Màn hình này đang hiện mọi cuốn. Sửa để chỉ hiện những cuốn đã hết hàng, xếp theo tên.`,
    '«@Query» có tham số «filter».', `
Khi để kho lọc thay vì viết «comics.filter» trong «body», app đọc ít dữ liệu hơn và màn hình chỉ vẽ lại khi kết quả đã lọc thay đổi.`,
    swift({ title: 'Đề bài', lib: 1, now: 'Hiện cả năm cuốn' })`
struct OutOfStock: View {
    @Query private var comics: [Comic]
    var body: some View {
        List(comics) { Text($0.title) }
    }
}`,
    swift({ title: 'Lời giải', lib: 1, want: 'Chỉ hiện Conan' })`
struct OutOfStock: View {
    @Query(filter: #Predicate<Comic> { $0.stock == 0 },
           sort: \.title)
    private var comics: [Comic]
    var body: some View {
        List(comics) { Text($0.title) }
    }
}`),
  ex('Sửa cho biên dịch được', MID, `
Class này đếm truyện nhưng dùng nhầm công cụ. Sửa để in ra 5.`,
    'Class này không phải View.', `
Class thường không có environment của SwiftUI. Bạn nhận context từ ngoài vào rồi hỏi khi cần, cách này còn dễ kiểm thử hơn.`,
    swift({ title: 'Đề bài', bad: 'argument passed to call' })`
import SwiftUI

@MainActor
final class Report {
    @Query var comics: [Comic]
    func count() -> Int { comics.count }
}
let context = try openShop(Comic.self)
try fillShelf(context)
print(Report(context: context).count())`,
    swift({ title: 'Lời giải', run: '5' })`
@MainActor
final class Report {
    let context: ModelContext
    init(context: ModelContext) { self.context = context }
    func count() throws -> Int {
        try context.fetchCount(FetchDescriptor<Comic>())
    }
}
let context = try openShop(Comic.self)
try fillShelf(context)
print(try Report(context: context).count())`)],
'query-dong': [
  ex('Thêm công tắc “Còn hàng”', MID, `
Thêm vào «ComicList» tham số «onlyInStock». Khi bật lên thì danh sách chỉ hiện những cuốn còn hàng.`,
    'Đưa công tắc vào trong điều kiện, giống như ở chương 6.', `
Bạn đọc «!onlyInStock || $0.stock > 0» là: hoặc công tắc đang tắt, hoặc cuốn này còn hàng.`,
    swift({ title: 'Đề bài', lib: 1, now: 'Chỉ lọc được theo tên' })`
struct ComicList: View {
    @Query private var comics: [Comic]
    init(search: String) {
        _comics = Query(filter: #Predicate {
            search.isEmpty
                || $0.title.localizedStandardContains(search)
        }, sort: \.title)
    }
    var body: some View {
        List(comics) { Text($0.title) }
    }
}`,
    swift({ title: 'Lời giải', lib: 1, want: 'Lọc được cả theo tên lẫn còn hàng' })`
struct ComicList: View {
    @Query private var comics: [Comic]
    init(search: String, onlyInStock: Bool) {
        _comics = Query(filter: #Predicate {
            (search.isEmpty
                || $0.title.localizedStandardContains(search))
                && (!onlyInStock || $0.stock > 0)
        }, sort: \.title)
    }
    var body: some View {
        List(comics) { Text($0.title) }
    }
}`),
  ex('Chia mục trên iOS cũ', MID, `
App còn hỗ trợ iOS 18 nên chưa có «sectionBy». Viết hàm «sections» chia truyện theo **giá**, giá tăng dần, và trong mỗi mục thì xếp theo tên.`,
    'Dùng «Dictionary(grouping:by:)» rồi sắp xếp các khoá.', `
«Dictionary» không có thứ tự nên bạn phải sắp các khoá trước khi hiện. Còn mảng truyền vào đã xếp theo tên thì các nhóm bên trong giữ nguyên thứ tự đó.`,
    swift({ title: 'Đề bài', run: '0' })`
func sections(_ comics: [Comic])
    -> [(price: Int, titles: [String])] {
    []
}
let context = try openShop(Comic.self)
try fillShelf(context)
let comics = try context.fetch(FetchDescriptor<Comic>(
    sortBy: [SortDescriptor(\.title)]))
print(sections(comics).count)   // muốn: 4 mục`,
    swift({ title: 'Lời giải', run: '2 ["Tý Quậy"]\n3 ["Doraemon"]\n4 ["Dragon Ball"]\n5 ["Conan", "Thám tử Kindaichi"]' })`
func sections(_ comics: [Comic])
    -> [(price: Int, titles: [String])] {
    let groups = Dictionary(grouping: comics, by: \.price)
    return groups.keys.sorted().map { price in
        (price, groups[price, default: []].map(\.title))
    }
}
let context = try openShop(Comic.self)
try fillShelf(context)
let comics = try context.fetch(FetchDescriptor<Comic>(
    sortBy: [SortDescriptor(\.title)]))
for section in sections(comics) {
    print(section.price, section.titles)
}`)],
'sua': [
  ex('Sửa cho biên dịch được', EASY, `
Màn hình sửa tên khách không biên dịch được. Thêm đúng một thứ.`,
    'Muốn dùng dấu «$» với một model thì cần gì?', `
«customer» chỉ là một tham chiếu bình thường. Phải có «@Bindable» thì bạn mới lấy được binding tới từng thuộc tính của nó.`,
    swift({ title: 'Đề bài', lib: 1, bad: "cannot find '$customer' in scope" })`
struct EditCustomer: View {
    var customer: Customer
    var body: some View {
        TextField("Tên", text: $customer.name)
    }
}`,
    swift({ title: 'Lời giải', lib: 1, want: 'Gõ tới đâu, tên khách đổi tới đó' })`
struct EditCustomer: View {
    @Bindable var customer: Customer
    var body: some View {
        TextField("Tên", text: $customer.name)
    }
}`),
  ex('Form sửa có nút Huỷ', HARD, `
Viết «Draft» mở một context riêng cho một cuốn, sửa trên đó, và có hai hàm «save()», «cancel()». Khi huỷ, cuốn trong kho phải còn nguyên.`,
    'Nhận vào container và mã của cuốn, đừng nhận object.', `
Khi huỷ, bạn không cần làm gì ngoài việc bỏ context riêng. «autosaveEnabled = false» để SwiftData không tự lưu trong lúc người dùng còn đang gõ.`,
    swift({ title: 'Đề bài', run: 'Conan sửa dở' })`
let main = try openShop(Comic.self)
let conan = Comic(title: "Conan", price: 5)
main.insert(conan)
try main.save()

// người dùng gõ rồi bấm Huỷ
conan.title = "Conan sửa dở"
print(conan.title)   // muốn: Conan`,
    swift({ title: 'Lời giải', run: 'Conan\nConan tập 2' })`
final class Draft {
    private let context: ModelContext
    let comic: Comic
    init(_ id: PersistentIdentifier, _ box: ModelContainer) {
        context = ModelContext(box)
        context.autosaveEnabled = false
        comic = context.model(for: id) as! Comic
    }
    func save() throws { try context.save() }
    func cancel() { context.rollback() }
}
let main = try openShop(Comic.self)
let conan = Comic(title: "Conan", price: 5)
main.insert(conan)
try main.save()
func stored(_ box: ModelContainer) throws -> String {
    try ModelContext(box)
        .fetch(FetchDescriptor<Comic>())[0].title
}

let first = Draft(conan.persistentModelID, main.container)
first.comic.title = "Conan sửa dở"
first.cancel()
print(try stored(main.container))

let second = Draft(conan.persistentModelID, main.container)
second.comic.title = "Conan tập 2"
try second.save()
print(try stored(main.container))`)],
'xem-truoc': [
  ex('Preview cho một cuốn', MID, `
«ComicRow» cần **một** «Comic». Viết preview cho hai trường hợp, một cuốn có tên rất dài và một cuốn đã hết hàng.`,
    'Tạo container trong bộ nhớ, tạo model, rồi gắn container vào view.', `
Model phải sống cùng một container, nên bạn vẫn gắn «.modelContainer» dù View không dùng «@Query». Và những trường hợp khó coi nhất mới đáng để xem trước.`,
    swift({ title: 'Đề bài', lib: 1, now: 'Chưa có preview' })`
struct ComicRow: View {
    let comic: Comic
    var body: some View {
        LabeledContent(comic.title, value: "còn \(comic.stock)")
            .foregroundStyle(comic.stock == 0 ? .secondary : .primary)
    }
}`,
    swift({ title: 'Lời giải', lib: 1, want: 'Hai dòng: tên dài, và cuốn đã hết màu nhạt' })`
struct ComicRow: View {
    let comic: Comic
    var body: some View {
        LabeledContent(comic.title, value: "còn \(comic.stock)")
            .foregroundStyle(comic.stock == 0 ? .secondary : .primary)
    }
}

#Preview {
    let memory = ModelConfiguration(isStoredInMemoryOnly: true)
    let container = try! ModelContainer(
        for: Comic.self, configurations: memory)
    let long = Comic(
        title: "Bảy viên ngọc rồng, bản đặc biệt bìa cứng", price: 9)
    let sold = Comic(title: "Conan", price: 5, stock: 0)
    let _ = container.mainContext.insert(long)
    let _ = container.mainContext.insert(sold)
    List {
        ComicRow(comic: long)
        ComicRow(comic: sold)
    }
    .modelContainer(container)
}`)]
});
/* IV. Thiết kế dữ liệu */
Object.assign(EX, {
'quan-he': [
  ex('Nối truyện với nhà xuất bản', EASY, `
Thêm quan hệ sao cho một «Publisher» có nhiều «Book», còn mỗi «Book» thuộc về một «Publisher». Đoạn code bên dưới phải in ra «Kim Đồng».`,
    'Để mảng ở phía nhà xuất bản, optional ở phía sách, và ghi «inverse» ở một bên.', `
Bạn chỉ gán ở phía «books», còn đầu kia tự khớp nhờ «inverse».`,
    swift({ title: 'Đề bài', bad: "has no member 'books'" })`
@Model
final class Publisher {
    var name: String
    init(name: String) { self.name = name }
}
@Model
final class Book {
    var title: String
    init(title: String) { self.title = title }
}
let context = try openShop(Publisher.self, Book.self)
let kim = Publisher(name: "Kim Đồng")
context.insert(kim)
let book = Book(title: "Dế mèn")
kim.books.append(book)
print(book.publisher?.name ?? "không rõ")`,
    swift({ title: 'Lời giải', run: 'Kim Đồng' })`
@Model
final class Publisher {
    var name: String
    @Relationship(inverse: \Book.publisher)
    var books: [Book] = []
    init(name: String) { self.name = name }
}
@Model
final class Book {
    var title: String
    var publisher: Publisher?
    init(title: String) { self.title = title }
}
let context = try openShop(Publisher.self, Book.self)
let kim = Publisher(name: "Kim Đồng")
context.insert(kim)
let book = Book(title: "Dế mèn")
kim.books.append(book)
print(book.publisher?.name ?? "không rõ")`),
  ex('Khách nào nợ nhiều ngày nhất', HARD, `
In ra tên khách có **tổng số ngày thuê** lớn nhất và con số đó.`,
    'SwiftData chưa tính tổng trong kho được, nên bạn đọc khách lên rồi tính bằng Swift.', `
Với vài trăm khách thì đọc lên rồi tính là ổn. Nhiều hơn thì bạn lưu sẵn tổng vào khách và cập nhật mỗi khi có phiếu mới. «relationshipKeyPathsForPrefetching» giúp nạp phiếu cùng lúc thay vì mỗi khách một câu truy vấn.`,
    swift({ title: 'Đề bài', bad: "cannot find 'top' in scope" })`
let context = try openShop(Customer.self, Rental.self)
for (name, days) in [("An", [1, 2]), ("Bình", [9]), ("Chi", [])] {
    let customer = Customer(name: name)
    context.insert(customer)
    customer.rentals = days.map { Rental(title: "Conan", days: $0) }
}
try context.save()
// tìm khách ở đây
print(top.name, top.days)`,
    swift({ title: 'Lời giải', run: 'Bình 9' })`
let context = try openShop(Customer.self, Rental.self)
for (name, days) in [("An", [1, 2]), ("Bình", [9]), ("Chi", [])] {
    let customer = Customer(name: name)
    context.insert(customer)
    customer.rentals = days.map { Rental(title: "Conan", days: $0) }
}
try context.save()

var request = FetchDescriptor<Customer>()
request.relationshipKeyPathsForPrefetching = [\.rentals]
let totals = try context.fetch(request).map { customer in
    (name: customer.name,
     days: customer.rentals.reduce(0) { $0 + $1.days })
}
if let top = totals.max(by: { $0.days < $1.days }) {
    print(top.name, top.days)
}`)],
'xoa': [
  ex('Giữ phiếu để tính doanh thu', EASY, `
Khi xoá khách, bạn vẫn cần đếm được phiếu cũ. Sửa một chữ để in ra 1.`,
    'Luật nào giữ lại phần con?', `
«.nullify» giữ phiếu và chỉ bỏ mối nối. Nếu muốn biết phiếu từng là của ai, bạn chép tên khách vào phiếu lúc tạo.`,
    swift({ title: 'Đề bài', run: '0' })`
@Model
final class Customer {
    var name: String
    @Relationship(deleteRule: .cascade, inverse: \Rental.customer)
    var rentals: [Rental] = []
    init(name: String) { self.name = name }
}
let context = try openShop(Customer.self, Rental.self)
let an = Customer(name: "An")
context.insert(an)
an.rentals = [Rental(title: "Conan", days: 2)]
try context.save()
context.delete(an)
try context.save()
print(try context.fetchCount(FetchDescriptor<Rental>()))`,
    swift({ title: 'Lời giải', run: '1' })`
@Model
final class Customer {
    var name: String
    @Relationship(deleteRule: .nullify, inverse: \Rental.customer)
    var rentals: [Rental] = []
    init(name: String) { self.name = name }
}
let context = try openShop(Customer.self, Rental.self)
let an = Customer(name: "An")
context.insert(an)
an.rentals = [Rental(title: "Conan", days: 2)]
try context.save()
context.delete(an)
try context.save()
print(try context.fetchCount(FetchDescriptor<Rental>()))`),
  ex('Dọn phiếu mồ côi', MID, `
Sau một thời gian dùng «.nullify», kho đầy phiếu không còn khách. Viết «cleanUp» xoá chúng và trả về số phiếu đã xoá.`,
    'Lọc «customer == nil» rồi xoá từng phiếu.', `
Khi đọc lên rồi «delete» từng phiếu, mọi luật quan hệ đều được áp dụng. Bạn nhớ «save()» một lần ở cuối.`,
    swift({ title: 'Đề bài', run: '0 3' })`
func cleanUp(_ context: ModelContext) throws -> Int { 0 }

let context = try openShop(Customer.self, Rental.self)
let an = Customer(name: "An")
context.insert(an)
an.rentals = [Rental(title: "Conan", days: 2)]
context.insert(Rental(title: "Shin", days: 1))
context.insert(Rental(title: "Dora", days: 1))
try context.save()
let removed = try cleanUp(context)
print(removed, try context.fetchCount(FetchDescriptor<Rental>()))
// muốn: 2 1`,
    swift({ title: 'Lời giải', run: '2 1' })`
func cleanUp(_ context: ModelContext) throws -> Int {
    let orphans = try context.fetch(FetchDescriptor<Rental>(
        predicate: #Predicate { $0.customer == nil }))
    for rental in orphans { context.delete(rental) }
    try context.save()
    return orphans.count
}

let context = try openShop(Customer.self, Rental.self)
let an = Customer(name: "An")
context.insert(an)
an.rentals = [Rental(title: "Conan", days: 2)]
context.insert(Rental(title: "Shin", days: 1))
context.insert(Rental(title: "Dora", days: 1))
try context.save()
let removed = try cleanUp(context)
print(removed, try context.fetchCount(FetchDescriptor<Rental>()))`)],
'kieu-luu': [
  ex('Lưu màu bìa', MID, `
Model cần nhớ màu bìa, nhưng «Color» của SwiftUI không đặt vào được. Hãy lưu ba số đỏ, lục, lam trong một struct.`,
    'Dùng một struct nhỏ, «Codable», chỉ gồm các con số.', `
Kho chỉ lưu dữ liệu thô, còn đổi sang «Color» là việc của màn hình. Vì kho không dính tới SwiftUI nên widget hay công cụ dòng lệnh cũng đọc được. Có «nonisolated» thì đoạn này biên dịch được cả trong dự án app mới.`,
    swift({ title: 'Đề bài', bad: 'Color' })`
import SwiftUI

@Model
final class Cover {
    var tint: Color
    init(tint: Color) { self.tint = tint }
}
let context = try openShop(Cover.self)
context.insert(Cover(tint: .red))
try context.save()`,
    swift({ title: 'Lời giải', run: '1.0 0.5' })`
nonisolated struct Tint: Codable {
    var red, green, blue: Double
}

@Model
final class Cover {
    var tint: Tint
    init(tint: Tint) { self.tint = tint }
}
let context = try openShop(Cover.self)
context.insert(Cover(tint: Tint(red: 1, green: 0.5, blue: 0)))
try context.save()
let cover = try context.fetch(FetchDescriptor<Cover>())[0]
print(cover.tint.red, cover.tint.green)`)],
'duy-nhat': [
  ex('Một khách một số điện thoại', EASY, `
Nhập cùng một số điện thoại hai lần đang tạo ra hai khách. Sửa model để chỉ còn **một** khách, và tên mới thắng.`,
    'Đánh dấu một thuộc tính làm khoá.', `
Kho tự gộp lúc «save()» nên bạn không cần tìm trước. Nhưng nhớ rằng gộp nghĩa là **ghi đè**, thuộc tính nào của bản mới cũng thắng, kể cả khi nó trống.`,
    swift({ title: 'Đề bài', run: '2' })`
@Model
final class Member {
    var phone: String
    var name: String
    init(phone: String, name: String) {
        self.phone = phone
        self.name = name
    }
}
let context = try openShop(Member.self)
context.insert(Member(phone: "0901", name: "An"))
try context.save()
context.insert(Member(phone: "0901", name: "Anh An"))
try context.save()
print(try context.fetchCount(FetchDescriptor<Member>()))`,
    swift({ title: 'Lời giải', run: '1 Anh An' })`
@Model
final class Member {
    @Attribute(.unique) var phone: String
    var name: String
    init(phone: String, name: String) {
        self.phone = phone
        self.name = name
    }
}
let context = try openShop(Member.self)
context.insert(Member(phone: "0901", name: "An"))
try context.save()
context.insert(Member(phone: "0901", name: "Anh An"))
try context.save()
let all = try context.fetch(FetchDescriptor<Member>())
print(all.count, all[0].name)`)],
'ke-thua': [
  ex('Bỏ kế thừa đi', MID, `
Hai class con này không có thuộc tính nào riêng. Viết lại bằng một model và một enum, rồi in ra số sách và số trò chơi.`,
    '«kind» lưu dạng chuỗi thì lọc được trên mọi phiên bản.', `
Khi không có thuộc tính riêng, class con chỉ thêm rắc rối mà lại bắt buộc iOS 26. Enum làm được đúng việc đó trên mọi phiên bản.`,
    swift({ title: 'Đề bài', run: '2 1' })`
@Model
class Item {
    var name: String
    init(name: String) { self.name = name }
}
@available(iOS 26, macOS 26, *)
@Model
final class Book: Item {
    override init(name: String) { super.init(name: name) }
}
@available(iOS 26, macOS 26, *)
@Model
final class Game: Item {
    override init(name: String) { super.init(name: name) }
}

let context = try openShop(Item.self, Book.self, Game.self)
context.insert(Book(name: "Conan"))
context.insert(Book(name: "Shin"))
context.insert(Game(name: "Cờ tỉ phú"))
print(try context.fetchCount(FetchDescriptor<Book>()),
      try context.fetchCount(FetchDescriptor<Game>()))`,
    swift({ title: 'Lời giải', run: '2 1' })`
enum Kind: String { case book, game }

@Model
final class Item {
    var name: String
    var kindRaw: String
    var kind: Kind { Kind(rawValue: kindRaw) ?? .book }
    init(name: String, kind: Kind) {
        self.name = name
        self.kindRaw = kind.rawValue
    }
}
let context = try openShop(Item.self)
context.insert(Item(name: "Conan", kind: .book))
context.insert(Item(name: "Shin", kind: .book))
context.insert(Item(name: "Cờ tỉ phú", kind: .game))

func count(_ kind: Kind, _ context: ModelContext) throws -> Int {
    let raw = kind.rawValue
    return try context.fetchCount(FetchDescriptor<Item>(
        predicate: #Predicate { $0.kindRaw == raw }))
}
print(try count(.book, context), try count(.game, context))`)]
});
/* V. Khi app lớn lên */
Object.assign(EX, {
'model-actor': [
  ex('Báo cáo ở nền', MID, `
Viết actor «Accountant» có hàm «report()» trả về số cuốn và tổng số bản. Kết quả phải mang ra ngoài được, và việc tính không được làm đứng màn hình.`,
    'Trả về một struct «Sendable» chứ đừng trả về model, và gọi từ «Task.detached».', `
Mọi việc nặng như đọc và cộng đều nằm trong actor, còn lời gọi nằm trong «Task.detached» để rời main thread. Chỉ có hai con số đi ra ngoài.`,
    swift({ title: 'Đề bài', bad: "cannot find 'Accountant' in scope" })`
struct Report: Sendable { let titles: Int; let copies: Int }
// viết actor ở đây

let context = try openShop(Comic.self)
try fillShelf(context)
let accountant = Accountant(modelContainer: context.container)
let report = try await accountant.report()
print(report.titles, report.copies)   // muốn: 5 13`,
    swift({ title: 'Lời giải', run: '5 13' })`
struct Report: Sendable { let titles: Int; let copies: Int }

@ModelActor
actor Accountant {
    func report() throws -> Report {
        let all = try modelContext.fetch(FetchDescriptor<Comic>())
        return Report(titles: all.count,
                      copies: all.reduce(0) { $0 + $1.stock })
    }
}

let context = try openShop(Comic.self)
try fillShelf(context)
let accountant = Accountant(modelContainer: context.container)
let report = try await Task.detached {
    try await accountant.report()
}.value
print(report.titles, report.copies)`)],
'nhap-lon': [
  ex('Lô nào hỏng thì bỏ lô đó', HARD, `
Nhập các lô dưới đây. Lô nào có giá âm thì **bỏ cả lô đó** nhưng vẫn nhập tiếp những lô khác, rồi in ra số cuốn đã vào kho.`,
    'Mỗi lô dùng một context, bọc trong «do catch».', `
Vì mỗi lô có context riêng nên lỗi của lô này không dính tới lô kia. Lô hỏng chưa «save()» nên biến mất cùng context.`,
    swift({ title: 'Đề bài', run: '0' })`
struct BadRow: Error {}
let batches = [[3, 5], [4, -1], [2, 2]]
let container = try openShop(Comic.self).container
do {
    let context = ModelContext(container)
    for price in batches.joined() {
        if price < 0 { throw BadRow() }
        context.insert(Comic(title: "Truyện", price: price))
    }
    try context.save()
} catch {}
let check = ModelContext(container)
print(try check.fetchCount(FetchDescriptor<Comic>()))
// muốn: 4`,
    swift({ title: 'Lời giải', run: 'bỏ lô 2\n4' })`
struct BadRow: Error {}
let batches = [[3, 5], [4, -1], [2, 2]]
let container = try openShop(Comic.self).container
for (index, prices) in batches.enumerated() {
    let context = ModelContext(container)
    context.autosaveEnabled = false
    do {
        for price in prices {
            if price < 0 { throw BadRow() }
            context.insert(Comic(title: "Truyện", price: price))
        }
        try context.save()
    } catch {
        print("bỏ lô", index + 1)
    }
}
let check = ModelContext(container)
print(try check.fetchCount(FetchDescriptor<Comic>()))`)],
'doi-cau-truc': [
  ex('Cứu bản cập nhật', MID, `
Bản mới thêm «note» và đổi «stock» thành «copies», nên kho cũ không mở được. Sửa «New» để in ra «4 bản, ghi chú trống».`,
    'Có hai thay đổi, và mỗi cái có một cách chữa khác nhau.', `
«note» là thuộc tính mới nên cần giá trị mặc định hoặc optional, còn «copies» là tên mới của cột cũ nên cần «originalName».`,
    swift({ title: 'Đề bài', run: 'Không mở được kho' })`
enum Old {
    @Model final class Comic {
        var stock: Int
        init(stock: Int) { self.stock = stock }
    }
}
enum New {
    @Model final class Comic {
        var copies: Int
        var note: String
        init(copies: Int) {
            self.copies = copies
            self.note = ""
        }
    }
}
let place = ModelConfiguration(url: newStore("bai-tap"))
do {
    let context = ModelContext(try ModelContainer(
        for: Old.Comic.self, configurations: place))
    context.insert(Old.Comic(stock: 4))
    try context.save()
}
do {
    let context = ModelContext(try ModelContainer(
        for: New.Comic.self, configurations: place))
    let comic = try context.fetch(FetchDescriptor<New.Comic>())[0]
    print("\(comic.copies) bản, ghi chú",
          comic.note.isEmpty ? "trống" : comic.note)
} catch {
    print("Không mở được kho")
}`,
    swift({ title: 'Lời giải', run: '4 bản, ghi chú trống' })`
enum Old {
    @Model final class Comic {
        var stock: Int
        init(stock: Int) { self.stock = stock }
    }
}
enum New {
    @Model final class Comic {
        @Attribute(originalName: "stock") var copies: Int
        var note: String = ""
        init(copies: Int) { self.copies = copies }
    }
}
let place = ModelConfiguration(url: newStore("bai-tap"))
do {
    let context = ModelContext(try ModelContainer(
        for: Old.Comic.self, configurations: place))
    context.insert(Old.Comic(stock: 4))
    try context.save()
}
do {
    let context = ModelContext(try ModelContainer(
        for: New.Comic.self, configurations: place))
    let comic = try context.fetch(FetchDescriptor<New.Comic>())[0]
    print("\(comic.copies) bản, ghi chú",
          comic.note.isEmpty ? "trống" : comic.note)
} catch {
    print("Không mở được kho")
}`)],
'tu-chuyen-doi': [
  ex('Điền cột mới', HARD, `
Bản 2 thêm «series» và «number», tách ra từ những tên kiểu “Conan 5”. Viết bước chuyển để in ra «Conan, tập 5».`,
    'Cho hai cột mới giá trị mặc định, rồi điền chúng trong «didMigrate».', `
«didMigrate» chạy khi kho đã có cột mới, nên thấy được model bản 2. Giá trị mặc định thì cần cho khoảng thời gian ở giữa hai bước.`,
    swift({ title: 'Đề bài', run: ', tập 0' })`
enum V1: VersionedSchema {
    static let versionIdentifier = Schema.Version(1, 0, 0)
    static var models: [any PersistentModel.Type] { [Comic.self] }
    @Model final class Comic {
        var title: String
        init(title: String) { self.title = title }
    }
}
enum V2: VersionedSchema {
    static let versionIdentifier = Schema.Version(2, 0, 0)
    static var models: [any PersistentModel.Type] { [Comic.self] }
    @Model final class Comic {
        var title: String
        var series: String = ""
        var number: Int = 0
        init(title: String) { self.title = title }
    }
}
enum ShopPlan: SchemaMigrationPlan {
    static var schemas: [any VersionedSchema.Type] {
        [V1.self, V2.self]
    }
    static var stages: [MigrationStage] {
        [.lightweight(fromVersion: V1.self, toVersion: V2.self)]
    }
}
let place = ModelConfiguration(url: newStore("tach-ten"))
do {
    let context = ModelContext(try ModelContainer(
        for: V1.Comic.self, configurations: place))
    context.insert(V1.Comic(title: "Conan 5"))
    try context.save()
}
let context = ModelContext(try ModelContainer(
    for: V2.Comic.self,
    migrationPlan: ShopPlan.self, configurations: place))
let comic = try context.fetch(FetchDescriptor<V2.Comic>())[0]
print("\(comic.series), tập \(comic.number)")`,
    swift({ title: 'Lời giải', run: 'Conan, tập 5' })`
enum V1: VersionedSchema {
    static let versionIdentifier = Schema.Version(1, 0, 0)
    static var models: [any PersistentModel.Type] { [Comic.self] }
    @Model final class Comic {
        var title: String
        init(title: String) { self.title = title }
    }
}
enum V2: VersionedSchema {
    static let versionIdentifier = Schema.Version(2, 0, 0)
    static var models: [any PersistentModel.Type] { [Comic.self] }
    @Model final class Comic {
        var title: String
        var series: String = ""
        var number: Int = 0
        init(title: String) { self.title = title }
    }
}
enum ShopPlan: SchemaMigrationPlan {
    static var schemas: [any VersionedSchema.Type] {
        [V1.self, V2.self]
    }
    static var stages: [MigrationStage] { [split] }
    static let split = MigrationStage.custom(
        fromVersion: V1.self, toVersion: V2.self,
        willMigrate: nil,
        didMigrate: { context in
            let all = try context.fetch(FetchDescriptor<V2.Comic>())
            for comic in all {
                let words = comic.title.split(separator: " ")
                comic.number = Int(words.last ?? "") ?? 0
                comic.series = words.dropLast()
                    .joined(separator: " ")
            }
            try context.save()
        })
}
let place = ModelConfiguration(url: newStore("tach-ten"))
do {
    let context = ModelContext(try ModelContainer(
        for: V1.Comic.self, configurations: place))
    context.insert(V1.Comic(title: "Conan 5"))
    try context.save()
}
let context = ModelContext(try ModelContainer(
    for: V2.Comic.self,
    migrationPlan: ShopPlan.self, configurations: place))
let comic = try context.fetch(FetchDescriptor<V2.Comic>())[0]
print("\(comic.series), tập \(comic.number)")`)],
'lich-su': [
  ex('Bỏ qua việc của chính mình', MID, `
App và widget cùng ghi vào kho. Sửa để chỉ in ra số lần **widget** ghi.`,
    'Lọc theo «author» trong «HistoryDescriptor».', `
Bạn nên đặt «author» cho mọi context ngay khi tạo. Nếu không, «author» là «nil» và bạn không phân biệt được ai với ai.`,
    swift({ title: 'Đề bài', run: '3' })`
let container = try ModelContainer(
    for: Comic.self,
    configurations: ModelConfiguration(url: newStore("tac-gia")))
for (who, title) in [("app", "A"), ("widget", "B"), ("app", "C")] {
    let context = ModelContext(container)
    context.author = who
    context.insert(Comic(title: title, price: 3))
    try context.save()
}
let reader = ModelContext(container)
let request = HistoryDescriptor<DefaultHistoryTransaction>()
print(try reader.fetchHistory(request).count)   // muốn: 1`,
    swift({ title: 'Lời giải', run: '1' })`
let container = try ModelContainer(
    for: Comic.self,
    configurations: ModelConfiguration(url: newStore("tac-gia")))
for (who, title) in [("app", "A"), ("widget", "B"), ("app", "C")] {
    let context = ModelContext(container)
    context.author = who
    context.insert(Comic(title: title, price: 3))
    try context.save()
}
let reader = ModelContext(container)
let request = HistoryDescriptor<DefaultHistoryTransaction>(
    predicate: #Predicate { $0.author == "widget" })
print(try reader.fetchHistory(request).count)`)],
'theo-doi': [
  ex('Chỉ theo dõi cuốn đã hết', MID, `
«Alert» cần luôn biết số cuốn đã hết hàng. Truyền điều kiện vào «ResultsObserver» để in ra 1.`,
    '«ResultsObserver» có tham số «filterBy».', `
Điều kiện và cách sắp xếp giống hệt «FetchDescriptor». Khi để kho lọc, observer cũng chỉ giữ đúng những cuốn cần thiết.`,
    swift({ title: 'Đề bài', run: '5' })`
let container = try openShop(Comic.self).container
let context = container.mainContext
try fillShelf(context)
let observer = try ResultsObserver<Comic, Never>(
    modelContext: context)
print(observer.results.count)   // muốn: 1`,
    swift({ title: 'Lời giải', run: '1' })`
let container = try openShop(Comic.self).container
let context = container.mainContext
try fillShelf(context)
let observer = try ResultsObserver<Comic, Never>(
    filterBy: #Predicate { $0.stock == 0 },
    modelContext: context)
print(observer.results.count)`)]
});
/* VI. Thực chiến */
Object.assign(EX, {
'widget': [
  ex('Chỉ đường cho kho', MID, `
Viết hàm «shopConfiguration» đặt kho vào App Group «group.com.example.tiemtruyen» để app và widget dùng chung.`,
    '«ModelConfiguration» có tham số «groupContainer».', `
Mặc định «.automatic» cũng tự tìm App Group đầu tiên của app. Nhưng nếu ghi rõ tên thì sau này bạn thêm nhóm khác, kho không bị chuyển chỗ. Hàm này nên nằm trong một tệp thuộc cả hai target.`,
    swift({ title: 'Đề bài', lib: 1, now: 'Kho nằm ở chỗ mặc định' })`
func shopConfiguration() -> ModelConfiguration {
    ModelConfiguration()
}`,
    swift({ title: 'Lời giải', lib: 1, want: 'Kho nằm trong App Group đã ghi tên' })`
func shopConfiguration() -> ModelConfiguration {
    ModelConfiguration(groupContainer: .identifier(
        "group.com.example.tiemtruyen"))
}`)],
'icloud': [
  ex('Sửa model cho hợp iCloud', MID, `
Hai model này dùng tốt trên máy nhưng iCloud không nhận. Sửa **bốn** chỗ.`,
    'Để ý khoá duy nhất, giá trị mặc định và quan hệ optional.', `
Bạn bỏ «.unique», cho «phone» và «title» giá trị mặc định, và để mảng «rentals» thành optional. Từ giờ việc chống trùng số điện thoại là của bạn: tìm trước khi thêm, và gộp sau khi đồng bộ.`,
    swift({ title: 'Đề bài', lib: 1, now: 'iCloud từ chối, kho không mở' })`
@Model
final class Customer {
    @Attribute(.unique) var phone: String
    @Relationship(inverse: \Rental.customer)
    var rentals: [Rental] = []
    init(phone: String) { self.phone = phone }
}
@Model
final class Rental {
    var title: String
    var customer: Customer?
    init(title: String) { self.title = title }
}`,
    swift({ title: 'Lời giải', lib: 1, want: 'Đủ điều kiện để đồng bộ' })`
@Model
final class Customer {
    var phone: String = ""
    @Relationship(inverse: \Rental.customer)
    var rentals: [Rental]?
    init(phone: String) { self.phone = phone }
}
@Model
final class Rental {
    var title: String = ""
    var customer: Customer?
    init(title: String) { self.title = title }
}`)],
'kiem-thu': [
  ex('Tách ra để thử được', HARD, `
Quy tắc “trả trễ là quá 7 ngày” đang nằm trong View. Đưa nó ra thành «Rental.late» để thử được mà không cần mở màn hình.`,
    'Tạo một «FetchDescriptor» có tên, đặt trong «extension Rental».', `
View viết «@Query(Rental.late)», còn test viết «context.fetch(Rental.late)», nên cả hai dùng chung một quy tắc và chỉ phải sửa ở một nơi. Bạn nên luôn thử cả giá trị ở ranh giới, như đúng 7 ngày thì chưa trễ.`,
    swift({ title: 'Đề bài', bad: "has no member 'late'" })`
let context = try openShop(Customer.self, Rental.self)
for days in [6, 7, 8, 20] {
    context.insert(Rental(title: "Conan", days: days))
}
print(try context.fetch(Rental.late).map(\.days))
// muốn: [20, 8]`,
    swift({ title: 'Lời giải', run: '[20, 8]' })`
extension Rental {
    static var late: FetchDescriptor<Rental> {
        FetchDescriptor(
            predicate: #Predicate { $0.days > 7 },
            sortBy: [SortDescriptor(\.days, order: .reverse)])
    }
}
let context = try openShop(Customer.self, Rental.self)
for days in [6, 7, 8, 20] {
    context.insert(Rental(title: "Conan", days: days))
}
print(try context.fetch(Rental.late).map(\.days))`)],
'du-an': [
  ex('Cho thuê một cuốn', HARD, `
Viết «rent(_:to:days:in:)» giảm «stock» đi 1, tạo phiếu cho khách và lưu một lần. Nếu hết hàng thì ném lỗi và **không đổi gì**.`,
    'Kiểm tra trước, đổi sau, và chỉ «save()» một lần.', `
Hai thay đổi (bớt truyện và thêm phiếu) phải cùng thành công hoặc cùng không. Vì vậy bạn đặt chúng trong một lần «save()», và có lỗi thì «rollback()». Nút “Cho thuê” của app sẽ gọi tới hàm này.`,
    swift({ title: 'Đề bài', bad: "cannot find 'rent' in scope" })`
struct OutOfStock: Error {}
// viết rent ở đây

let context = try openShop(
    Comic.self, Customer.self, Rental.self)
let conan = Comic(title: "Conan", price: 5, stock: 1)
let an = Customer(name: "An")
context.insert(conan)
context.insert(an)
for _ in 1...2 {
    do {
        try rent(conan, to: an, days: 3, in: context)
        print("đã thuê, còn", conan.stock)
    } catch {
        print("hết hàng, An có", an.rentals.count, "phiếu")
    }
}`,
    swift({ title: 'Lời giải', run: 'đã thuê, còn 0\nhết hàng, An có 1 phiếu' })`
struct OutOfStock: Error {}
func rent(_ comic: Comic, to customer: Customer, days: Int,
          in context: ModelContext) throws {
    guard comic.stock > 0 else { throw OutOfStock() }
    comic.stock -= 1
    customer.rentals.append(
        Rental(title: comic.title, days: days))
    do {
        try context.save()
    } catch {
        context.rollback()
        throw error
    }
}

let context = try openShop(
    Comic.self, Customer.self, Rental.self)
let conan = Comic(title: "Conan", price: 5, stock: 1)
let an = Customer(name: "An")
context.insert(conan)
context.insert(an)
for _ in 1...2 {
    do {
        try rent(conan, to: an, days: 3, in: context)
        print("đã thuê, còn", conan.stock)
    } catch {
        print("hết hàng, An có", an.rentals.count, "phiếu")
    }
}`)]
});
