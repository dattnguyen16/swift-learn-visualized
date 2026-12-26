// Bài tập từng chương. start = đề bài, sol = lời giải; cả hai đều được tools/check-code.mjs chạy thử.
/* I. Nền tảng */
Object.assign(EX, {
'vi-sao': [
  ex('Chọn nơi lưu cho từng loại', EASY, `
App ghi chi tiêu có bốn loại dữ liệu: các khoản chi, tháng đang xem, mã đăng nhập ngân hàng và ảnh chụp hoá đơn. Mỗi loại nên lưu ở đâu? Điền vào bảng rồi in ra.`,
    'Loại nào có nhiều mục và cần lọc? Loại nào phải giữ bí mật?', `
Các khoản chi thì nhiều và cần tìm, nên để trong SwiftData. Tháng đang xem chỉ là một lựa chọn nhỏ, còn mã đăng nhập phải vào Keychain. Ảnh cũng giao cho SwiftData được, chương 14 sẽ chỉ cách tách nó ra thành tệp riêng.`,
    swift({ title: 'Đề bài', solo: 1, run: 'khoản chi: ?' })`
let place = [
    ("khoản chi", "?"),
    // tháng đang xem, mã đăng nhập, ảnh hoá đơn
]
for (what, where_) in place { print("\(what): \(where_)") }`,
    swift({ title: 'Lời giải', solo: 1, run: 'khoản chi: SwiftData\ntháng đang xem: UserDefaults\nmã đăng nhập: Keychain\nảnh hoá đơn: SwiftData, tệp riêng' })`
let place = [
    ("khoản chi", "SwiftData"),
    ("tháng đang xem", "UserDefaults"),
    ("mã đăng nhập", "Keychain"),
    ("ảnh hoá đơn", "SwiftData, tệp riêng")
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
Lưu cùng một thông tin ở hai nơi thì sớm muộn chúng cũng lệch nhau. Computed property thì lúc nào cũng đúng, mà kho cũng nhẹ hơn.`,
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
print(order.total)`),
  ex('Ghi lại mỗi lần đổi giá', MID, `
Bạn muốn in ra giá cũ và giá mới mỗi khi giá thay đổi, nhưng «didSet» trong đoạn này không chạy. Viết lại để in được, và để không ai đổi giá mà lách qua được phần ghi lại đó.`,
    'Đưa việc đổi giá vào một hàm, rồi chặn không cho bên ngoài gán thẳng.', `
Macro «@Model» thay phần đọc và ghi của «price» bằng code của nó nên «didSet» không được gọi. Khi đổi giá phải đi qua «changePrice(to:)», bạn biết chắc lần nào cũng được ghi lại, còn «private(set)» làm cho «conan.price = 7» ở bên ngoài không biên dịch được.`,
    swift({ title: 'Đề bài', run: '7' })`
@Model
final class Comic {
    var price: Int {
        didSet { print("đổi từ \(oldValue) sang \(price)") }
    }
    init(price: Int) { self.price = price }
}
let conan = Comic(price: 5)
conan.price = 7
print(conan.price)`,
    swift({ title: 'Lời giải', run: 'đổi từ 5 sang 7\n7' })`
@Model
final class Comic {
    private(set) var price: Int
    init(price: Int) { self.price = price }

    func changePrice(to newPrice: Int) {
        print("đổi từ \(price) sang \(newPrice)")
        price = newPrice
    }
}
let conan = Comic(price: 5)
conan.changePrice(to: 7)
print(conan.price)`)],
'container': [
  ex('Một kho, hai model', EASY, `
Mở một kho trong bộ nhớ chứa được cả «Comic» lẫn «Customer», thêm vào mỗi loại một mục rồi in số lượng.`,
    '«ModelContainer(for:)» nhận nhiều kiểu, cách nhau bằng dấu phẩy.', `
Kho chỉ có bảng cho những model bạn liệt kê ở đây, nên thiếu một kiểu là không lưu được kiểu đó. Riêng những model nối với nhau bằng quan hệ thì SwiftData tự tìm ra, bạn sẽ gặp ở chương 12.`,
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
print(container.configurations.count, "tệp")`),
  ex('Chỉ nạp dữ liệu mẫu một lần', MID, `
Người dùng xoá hết truyện, mở lại app thì “Conan” mẫu lại hiện ra. Sửa để dữ liệu mẫu chỉ được nạp đúng một lần.`,
    'Kho đang trống không có nghĩa là chưa nạp lần nào. Bạn ghi lại việc đã nạp ở một nơi khác.', `
Dấu “đã nạp” chỉ được ghi **sau khi** «save()» thành công, vì nếu ghi trước mà lưu lỗi thì dữ liệu mẫu không bao giờ được nạp nữa. Trong app bạn dùng «UserDefaults.standard», còn ở đây tên ngẫu nhiên để lần chạy thử nào cũng bắt đầu lại từ đầu.`,
    swift({ title: 'Đề bài', run: '1' })`
func seed(_ context: ModelContext) throws {
    let count = try context.fetchCount(FetchDescriptor<Comic>())
    guard count == 0 else { return }
    context.insert(Comic(title: "Conan", price: 5))
    try context.save()
}
let context = try openShop(Comic.self)
try seed(context)
try context.delete(model: Comic.self)   // người dùng xoá hết
try seed(context)                       // mở app lần sau
print(try context.fetchCount(FetchDescriptor<Comic>()))
// muốn: 0`,
    swift({ title: 'Lời giải', run: '0' })`
import Foundation

func seed(_ context: ModelContext,
          _ settings: UserDefaults) throws {
    guard !settings.bool(forKey: "seeded") else { return }
    context.insert(Comic(title: "Conan", price: 5))
    try context.save()
    settings.set(true, forKey: "seeded")
}
let settings = UserDefaults(suiteName: UUID().uuidString)!
let context = try openShop(Comic.self)
try seed(context, settings)
try context.delete(model: Comic.self)   // người dùng xoá hết
try seed(context, settings)             // mở app lần sau
print(try context.fetchCount(FetchDescriptor<Comic>()))`)],
'context': [
  ex('Đoán trước khi chạy', EASY, `
Đoạn code này in ra ba dòng gì? Bạn đoán xong thì sửa để dòng cuối in ra 1.`,
    'Context «b» đọc từ kho chứ không đọc từ «a».', `
Context «a» đếm được cả cuốn chưa lưu của chính nó, còn «b» chỉ thấy những gì đã nằm trong kho.`,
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
    'Đặt cả vòng lặp vào «transaction», và nhớ dọn phần làm dở khi có lỗi.', `
«transaction» bảo đảm kho không nhận nửa vời, nhưng «Conan» vẫn còn nằm trong context nên đếm ra 1. Phải «rollback()» thì cuốn đó mới biến mất. Bạn nên dùng một context riêng cho việc nhập, để «rollback()» không cuốn theo những thay đổi khác đang chờ lưu.`,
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
        try context.transaction {
            for (title, price) in list {
                if price < 0 { throw BadPrice() }
                context.insert(Comic(title: title, price: price))
            }
        }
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
}`),
  ex('Phiếu tới hạn trong ba ngày tới', MID, `
In tên những phiếu phải trả trong ba ngày, tính cả hôm nay. Phiếu đã quá hạn thì không tính.`,
    'Cần hai mốc, đầu ngày hôm nay và đầu ngày của ba hôm sau.', `
Mốc cuối tính bằng «Calendar» chứ không cộng ba lần 24 giờ, vì ở những nơi đổi giờ theo mùa có ngày chỉ dài 23 tiếng. Dấu «<» ở mốc cuối giúp bạn khỏi phải nghĩ tới 23 giờ 59 phút.`,
    swift({ title: 'Đề bài', run: '[]' })`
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
let today = Calendar.current.startOfDay(for: .now)
let hour: TimeInterval = 3600
let context = try openShop(Loan.self)
context.insert(Loan(title: "Conan", due: today - 5 * hour))
context.insert(Loan(title: "Shin", due: today + 20 * hour))
context.insert(Loan(title: "Dora", due: today + 57 * hour))
context.insert(Loan(title: "Tý Quậy", due: today + 130 * hour))

let soon = #Predicate<Loan> { $0.due == today }
print(try context.fetch(FetchDescriptor(
    predicate: soon, sortBy: [SortDescriptor(\.due)]
)).map(\.title))   // muốn: ["Shin", "Dora"]`,
    swift({ title: 'Lời giải', run: '["Shin", "Dora"]' })`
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
let today = Calendar.current.startOfDay(for: .now)
let hour: TimeInterval = 3600
let context = try openShop(Loan.self)
context.insert(Loan(title: "Conan", due: today - 5 * hour))
context.insert(Loan(title: "Shin", due: today + 20 * hour))
context.insert(Loan(title: "Dora", due: today + 57 * hour))
context.insert(Loan(title: "Tý Quậy", due: today + 130 * hour))

let end = Calendar.current.date(
    byAdding: .day, value: 3, to: today)!
let soon = #Predicate<Loan> { $0.due >= today && $0.due < end }
print(try context.fetch(FetchDescriptor(
    predicate: soon, sortBy: [SortDescriptor(\.due)]
)).map(\.title))`)],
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
print(try page(2, size: 3, in: context))`),
  ex('Xuất danh sách ra tệp', HARD, `
Nút “Xuất danh sách” ghi mọi cuốn ra một tệp CSV. Với 200.000 cuốn thì app hết bộ nhớ, vì code giữ cùng lúc mọi object **và** cả một chuỗi khổng lồ. Viết lại để cả hai đều không còn.`,
    'Duyệt bằng «enumerate», và ghi từng dòng thẳng ra tệp bằng «FileHandle».', `
Nếu chỉ đổi «fetch» thành «enumerate» mà vẫn cộng dồn vào «text», bộ nhớ vẫn đầy dần, chỉ là đầy chuỗi thay vì đầy object. Phải đọc từng lô **và** ghi từng phần thì mới giữ được mức thấp.`,
    swift({ title: 'Đề bài', run: '6 dòng' })`
import Foundation

let context = try openShop(Comic.self)
try fillShelf(context)
let file = URL.temporaryDirectory.appending(path: "truyen.csv")

var text = "tên,giá\n"
for comic in try context.fetch(FetchDescriptor<Comic>()) {
    text += "\(comic.title),\(comic.price)\n"
}
try Data(text.utf8).write(to: file)

let lines = try String(contentsOf: file, encoding: .utf8)
print(lines.split(separator: "\n").count, "dòng")`,
    swift({ title: 'Lời giải', run: '6 dòng' })`
import Foundation

let context = try openShop(Comic.self)
try fillShelf(context)
let file = URL.temporaryDirectory.appending(path: "truyen.csv")

try Data("tên,giá\n".utf8).write(to: file)
let output = try FileHandle(forWritingTo: file)
try output.seekToEnd()
try context.enumerate(
    FetchDescriptor<Comic>(), batchSize: 1000) { comic in
    let line = "\(comic.title),\(comic.price)\n"
    try output.write(contentsOf: Data(line.utf8))
}
try output.close()

let lines = try String(contentsOf: file, encoding: .utf8)
print(lines.split(separator: "\n").count, "dòng")`)]
});
/* III. Dùng với SwiftUI */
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
Màn hình sửa tên khách không biên dịch được. Bạn chỉ cần thêm một từ là chạy.`,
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
Mọi thay đổi trong form chỉ nằm ở context riêng, nên người dùng bấm Huỷ thì bạn bỏ chúng đi mà kho không bị đụng tới. Đừng quên tắt autosave của context này (chương 4), nếu không nó có thể tự ghi xuống lúc người dùng còn đang gõ dở.`,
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
print(try stored(main.container))`),
  ex('Phiếu bị xoá lúc đang xem', HARD, `
Màn hình chi tiết giữ thẳng một «Rental». Nếu widget xoá phiếu đó thì app có thể dừng. Viết lại để màn hình tự đổi thành câu “Phiếu này không còn nữa”.`,
    'Màn hình nhận mã, rồi dùng «@Query» lọc theo «persistentModelID».', `
«@Query» theo dõi cả những thay đổi tới từ widget, nên phiếu vừa mất là mảng «found» rỗng và màn hình tự vẽ lại. Ở màn hình trước đó, bạn truyền «rental.persistentModelID» thay cho «rental».`,
    swift({ title: 'Đề bài', lib: 1, now: 'Phiếu bị xoá từ widget thì app có thể dừng' })`
struct RentalDetail: View {
    let rental: Rental
    var body: some View {
        LabeledContent(rental.title,
                       value: "\(rental.days) ngày")
    }
}`,
    swift({ title: 'Lời giải', lib: 1, want: 'Phiếu mất thì hiện “Phiếu này không còn nữa”' })`
struct RentalDetail: View {
    @Query private var found: [Rental]

    init(id: PersistentIdentifier) {
        _found = Query(filter: #Predicate {
            $0.persistentModelID == id
        })
    }

    var body: some View {
        if let rental = found.first {
            LabeledContent(rental.title,
                           value: "\(rental.days) ngày")
        } else {
            ContentUnavailableView(
                "Phiếu này không còn nữa", systemImage: "tray")
        }
    }
}`)],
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
/* IV. Thiết kế model */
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
}`),
  ex('Khách có nhiều phiếu trễ', HARD, `
In tên những khách có **từ hai phiếu trở lên** thuê quá 7 ngày. Việc lọc phải làm trong kho chứ không đọc mọi khách lên.`,
    'Trong «#Predicate», bạn lọc được mảng quan hệ bằng «filter» rồi hỏi «count».', `
«contains» chỉ trả lời được câu “có phiếu nào không”. Muốn biết có **bao nhiêu** phiếu thoả điều kiện thì bạn «filter» rồi «count», và kho đếm giúp ngay trong câu truy vấn.`,
    swift({ title: 'Đề bài', run: '["An", "Bình"]' })`
let context = try openShop(Customer.self, Rental.self)
for (name, days) in [("An", [2, 9, 8]), ("Bình", [1, 10]),
                     ("Chi", [3])] {
    let customer = Customer(name: name)
    context.insert(customer)
    customer.rentals = days.map { Rental(title: "Conan", days: $0) }
}
try context.save()
let late = #Predicate<Customer> {
    $0.rentals.contains { $0.days > 7 }
}
print(try context.fetch(FetchDescriptor(
    predicate: late, sortBy: [SortDescriptor(\.name)]
)).map(\.name))   // muốn: ["An"]`,
    swift({ title: 'Lời giải', run: '["An"]' })`
let context = try openShop(Customer.self, Rental.self)
for (name, days) in [("An", [2, 9, 8]), ("Bình", [1, 10]),
                     ("Chi", [3])] {
    let customer = Customer(name: name)
    context.insert(customer)
    customer.rentals = days.map { Rental(title: "Conan", days: $0) }
}
try context.save()
let late = #Predicate<Customer> {
    $0.rentals.filter { $0.days > 7 }.count >= 2
}
print(try context.fetch(FetchDescriptor(
    predicate: late, sortBy: [SortDescriptor(\.name)]
)).map(\.name))`)],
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
print(removed, try context.fetchCount(FetchDescriptor<Rental>()))`),
  ex('Xoá những phiếu đã quá 30 ngày', MID, `
Chủ tiệm muốn dọn những phiếu thuê quá 30 ngày mà vẫn giữ lại khách. Hàm «removeOld» chạy tốt với phiếu không gắn với ai, còn phiếu của An thì báo lỗi. Sửa lại để An chỉ còn 1 phiếu.`,
    '«rentals» của khách là mảng không optional, nên kho không cho xoá hàng loạt những phiếu còn nằm trong đó.', `
Khi bạn xoá từng object, SwiftData gỡ phiếu khỏi mảng của khách trước rồi mới xoá, nên kho không phản đối. Phiếu quá hạn thường chỉ có vài chục tờ, đọc lên rồi xoá cũng không chậm. Nếu có hàng chục nghìn tờ thì bạn chia thành từng lô.`,
    swift({ title: 'Đề bài', run: 'không xoá được\nAn còn 2 phiếu' })`
func removeOld(_ context: ModelContext) throws {
    try context.delete(
        model: Rental.self,
        where: #Predicate { $0.days > 30 })
    try context.save()
}
let context = try openShop(Customer.self, Rental.self)
let an = Customer(name: "An")
context.insert(an)
an.rentals = [Rental(title: "Conan", days: 45),
              Rental(title: "Shin", days: 2)]
try context.save()
do {
    try removeOld(context)
} catch {
    print("không xoá được")
}
print("An còn", an.rentals.count, "phiếu")`,
    swift({ title: 'Lời giải', run: 'An còn 1 phiếu' })`
func removeOld(_ context: ModelContext) throws {
    let old = try context.fetch(FetchDescriptor<Rental>(
        predicate: #Predicate { $0.days > 30 }))
    for rental in old { context.delete(rental) }
    try context.save()
}
let context = try openShop(Customer.self, Rental.self)
let an = Customer(name: "An")
context.insert(an)
an.rentals = [Rental(title: "Conan", days: 45),
              Rental(title: "Shin", days: 2)]
try context.save()
do {
    try removeOld(context)
} catch {
    print("không xoá được")
}
print("An còn", an.rentals.count, "phiếu")`)],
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
print(cover.tint.red, cover.tint.green)`),
  ex('Đổi tên case mà giữ được dữ liệu', MID, `
Bản 2 đổi tên «torn» thành «damaged», và những cuốn rách bìa của người dùng biến mất khỏi danh sách. Sửa enum của bản 2 để in ra «["Conan"]».`,
    'Kho ghi chữ của case, chứ không ghi tên case trong code.', `
«case damaged = "torn"» tách tên dùng trong code khỏi chữ nằm trong kho. Code đọc dễ hiểu hơn mà dữ liệu cũ vẫn khớp, không phải chuyển đổi gì cả.`,
    swift({ title: 'Đề bài', run: '[]' })`
enum Old {
    @Model final class Comic {
        var title: String
        var conditionRaw: String
        init(title: String, conditionRaw: String) {
            self.title = title
            self.conditionRaw = conditionRaw
        }
    }
}
enum Condition: String { case new, used, damaged }

let place = ModelConfiguration(url: newStore("doi-ten-case"))
let context = ModelContext(try ModelContainer(
    for: Old.Comic.self, configurations: place))
context.insert(Old.Comic(title: "Conan", conditionRaw: "torn"))
context.insert(Old.Comic(title: "Shin", conditionRaw: "new"))
try context.save()

let raw = Condition.damaged.rawValue
print(try context.fetch(FetchDescriptor<Old.Comic>(
    predicate: #Predicate { $0.conditionRaw == raw }
)).map(\.title))   // muốn: ["Conan"]`,
    swift({ title: 'Lời giải', run: '["Conan"]' })`
enum Old {
    @Model final class Comic {
        var title: String
        var conditionRaw: String
        init(title: String, conditionRaw: String) {
            self.title = title
            self.conditionRaw = conditionRaw
        }
    }
}
enum Condition: String { case new, used, damaged = "torn" }

let place = ModelConfiguration(url: newStore("doi-ten-case"))
let context = ModelContext(try ModelContainer(
    for: Old.Comic.self, configurations: place))
context.insert(Old.Comic(title: "Conan", conditionRaw: "torn"))
context.insert(Old.Comic(title: "Shin", conditionRaw: "new"))
try context.save()

let raw = Condition.damaged.rawValue
print(try context.fetch(FetchDescriptor<Old.Comic>(
    predicate: #Predicate { $0.conditionRaw == raw }
)).map(\.title))`)],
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
print(all.count, all[0].name)`),
  ex('Nhập lại mà không mất ghi chú', MID, `
Mỗi sáng app nhập lại bảng giá theo mã. Nhờ «.unique» nên không bị trùng, nhưng ghi chú người dùng tự viết cứ biến mất. Sửa «setPrice» để giữ được ghi chú.`,
    'Tìm theo mã trước, có rồi thì chỉ sửa giá.', `
«insert» một object mới trùng mã là đem **cả object** đè lên dòng cũ, kể cả ghi chú đang trống. Khi chỉ muốn đổi một thuộc tính, bạn lấy đúng object đang có ra rồi sửa thuộc tính đó. «.unique» vẫn nên giữ, để phòng khi có nơi khác quên tìm trước.`,
    swift({ title: 'Đề bài', run: '4, mất ghi chú' })`
@Model
final class Comic {
    @Attribute(.unique) var code: String
    var price: Int
    var note = ""
    init(code: String, price: Int) {
        self.code = code
        self.price = price
    }
}
func setPrice(_ price: Int, for code: String,
              in context: ModelContext) throws {
    context.insert(Comic(code: code, price: price))
    try context.save()
}
let context = try openShop(Comic.self)
let all = FetchDescriptor<Comic>()
try setPrice(3, for: "D1", in: context)
try context.fetch(all)[0].note = "rách bìa"
try context.save()

try setPrice(4, for: "D1", in: context)
let comic = try context.fetch(all)[0]
print("\(comic.price),",
      comic.note.isEmpty ? "mất ghi chú" : comic.note)
// muốn: 4, rách bìa`,
    swift({ title: 'Lời giải', run: '4, rách bìa' })`
@Model
final class Comic {
    @Attribute(.unique) var code: String
    var price: Int
    var note = ""
    init(code: String, price: Int) {
        self.code = code
        self.price = price
    }
}
func setPrice(_ price: Int, for code: String,
              in context: ModelContext) throws {
    let request = FetchDescriptor<Comic>(
        predicate: #Predicate { $0.code == code })
    if let comic = try context.fetch(request).first {
        comic.price = price
    } else {
        context.insert(Comic(code: code, price: price))
    }
    try context.save()
}
let context = try openShop(Comic.self)
let all = FetchDescriptor<Comic>()
try setPrice(3, for: "D1", in: context)
try context.fetch(all)[0].note = "rách bìa"
try context.save()

try setPrice(4, for: "D1", in: context)
let comic = try context.fetch(all)[0]
print("\(comic.price),",
      comic.note.isEmpty ? "mất ghi chú" : comic.note)`)],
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
/* V. Chạy nền và nâng cấp */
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
print(report.titles, report.copies)`),
  ex('Hai nơi cùng sửa một cuốn', MID, `
Màn hình vừa đổi giá thành 7, sau đó việc chạy nền sửa số lượng thành 9 và làm giá quay về 5. Sửa phần của «b» để giữ được cả hai thay đổi.`,
    '«b» đang giữ bản đọc từ trước khi giá đổi. Đọc lại ngay trước khi sửa.', `
«fetch» lại trong cùng một context làm mới luôn object mà nó đang giữ, nhưng chỉ khi object đó **chưa bị sửa dở**. Sửa rồi mới «fetch» thì bản đang sửa vẫn được giữ nguyên, nên thứ tự đúng là đọc lại, sửa, rồi lưu ngay.`,
    swift({ title: 'Đề bài', run: 'b đọc được giá 5\ngiá 5, còn 9' })`
let a = try openShop(Comic.self)
a.insert(Comic(title: "Conan", price: 5, stock: 4))
try a.save()
let b = ModelContext(a.container)
let all = FetchDescriptor<Comic>()
let mine = try a.fetch(all)[0]
let yours = try b.fetch(all)[0]
print("b đọc được giá", yours.price)

mine.price = 7
try a.save()
yours.stock = 9
try b.save()

let saved = try ModelContext(a.container).fetch(all)[0]
print("giá \(saved.price), còn \(saved.stock)")
// muốn: giá 7, còn 9`,
    swift({ title: 'Lời giải', run: 'b đọc được giá 5\ngiá 7, còn 9' })`
let a = try openShop(Comic.self)
a.insert(Comic(title: "Conan", price: 5, stock: 4))
try a.save()
let b = ModelContext(a.container)
let all = FetchDescriptor<Comic>()
let mine = try a.fetch(all)[0]
let yours = try b.fetch(all)[0]
print("b đọc được giá", yours.price)

mine.price = 7
try a.save()
let fresh = try b.fetch(all)[0]
fresh.stock = 9
try b.save()

let saved = try ModelContext(a.container).fetch(all)[0]
print("giá \(saved.price), còn \(saved.stock)")`)],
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
'tu-server': [
  ex('Một cuốn thiếu giá làm hỏng cả danh sách', EASY, `
Server gửi hai cuốn, trong đó “Shin” chưa có giá, và app không nhận được cuốn nào. Sửa để nhận đủ hai cuốn, cuốn thiếu giá thì lấy giá mặc định của tiệm là 3.`,
    'Khai báo trường có thể vắng mặt là optional trong struct đọc JSON.', `
Dữ liệu từ bên ngoài lúc nào cũng có thể thiếu, nên struct đọc JSON nói đúng sự thật đó bằng optional. Còn «Comic» trong app thì vẫn luôn có giá, vì việc chọn giá mặc định đã xong ở bước chép.`,
    swift({ title: 'Đề bài', run: 'không đọc được danh sách' })`
import Foundation

struct ComicDTO: Decodable {
    let title: String
    let price: Int
}
let json = """
[{"title": "Conan", "price": 5}, {"title": "Shin"}]
"""
do {
    let items = try JSONDecoder()
        .decode([ComicDTO].self, from: Data(json.utf8))
    let comics = items.map {
        Comic(title: $0.title, price: $0.price)
    }
    print(comics.map { "\($0.title) \($0.price)" })
} catch {
    print("không đọc được danh sách")
}   // muốn: ["Conan 5", "Shin 3"]`,
    swift({ title: 'Lời giải', run: '["Conan 5", "Shin 3"]' })`
import Foundation

struct ComicDTO: Decodable {
    let title: String
    let price: Int?
}
let json = """
[{"title": "Conan", "price": 5}, {"title": "Shin"}]
"""
do {
    let items = try JSONDecoder()
        .decode([ComicDTO].self, from: Data(json.utf8))
    let comics = items.map {
        Comic(title: $0.title, price: $0.price ?? 3)
    }
    print(comics.map { "\($0.title) \($0.price)" })
} catch {
    print("không đọc được danh sách")
}`),
  ex('Server trả về danh sách rỗng', MID, `
Một sáng server gặp trục trặc và trả về mảng rỗng. Hàm này ngoan ngoãn xoá sạch truyện trên máy của mọi người dùng. Sửa để gặp mảng rỗng thì kho được giữ nguyên và hàm báo lỗi.`,
    'Kiểm tra ngay ở đầu hàm, trước khi đụng tới kho.', `
Bước xoá những gì “server không còn” rất nguy hiểm, vì một danh sách thiếu cũng được hiểu là đã bỏ. Với app thật, bạn nên đặt thêm một mức chặn, chẳng hạn danh sách mới ít hơn một nửa danh sách cũ thì cũng dừng lại và báo lỗi.`,
    swift({ title: 'Đề bài', run: 'còn 0 cuốn' })`
func update(_ context: ModelContext,
            with titles: [String]) throws {
    for comic in try context.fetch(FetchDescriptor<Comic>())
    where !titles.contains(comic.title) {
        context.delete(comic)
    }
    try context.save()
}
let context = try openShop(Comic.self)
try fillShelf(context)
try update(context, with: [])
let count = try context.fetchCount(FetchDescriptor<Comic>())
print("còn \(count) cuốn")   // muốn: báo lỗi, còn 5 cuốn`,
    swift({ title: 'Lời giải', run: 'danh sách mới bị trống\ncòn 5 cuốn' })`
struct EmptyList: Error {}

func update(_ context: ModelContext,
            with titles: [String]) throws {
    guard !titles.isEmpty else { throw EmptyList() }
    for comic in try context.fetch(FetchDescriptor<Comic>())
    where !titles.contains(comic.title) {
        context.delete(comic)
    }
    try context.save()
}
let context = try openShop(Comic.self)
try fillShelf(context)
do {
    try update(context, with: [])
} catch is EmptyList {
    print("danh sách mới bị trống")
}
let count = try context.fetchCount(FetchDescriptor<Comic>())
print("còn \(count) cuốn")`)],
'doi-cau-truc': [
  ex('Cứu bản cập nhật', MID, `
Bản mới thêm «note» và đổi «stock» thành «copies», nên kho cũ không mở được. Sửa «New» để in ra «4 bản, ghi chú trống».`,
    'Có hai thay đổi, và mỗi thay đổi cần một cách xử lý riêng.', `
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
print("\(comic.series), tập \(comic.number)")`),
  ex('Sửa V1 cho khớp bản đã phát hành', MID, `
Bản đang có trên App Store dùng model «Shipped.Comic». Khi mở bằng kế hoạch này, SwiftData không nhận ra kho cũ. Sửa để in ra «Conan, giá 3».`,
    'So từng thuộc tính của «V1.Comic» với «Shipped.Comic».', `
SwiftData so cấu trúc của tệp kho với «V1», thiếu một thuộc tính là coi như một kho lạ. Trong dự án thật, bạn nên mở lại mã nguồn của đúng bản đã phát hành mà chép, đừng viết theo trí nhớ.`,
    swift({ title: 'Đề bài', run: 'không nhận ra kho cũ' })`
enum Shipped {          // bản đang có trên App Store
    @Model final class Comic {
        var title: String
        var note = ""
        init(title: String) { self.title = title }
    }
}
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
        var note = ""
        var price = 3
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

let place = ModelConfiguration(url: newStore("sua-v1"))
do {
    let context = ModelContext(try ModelContainer(
        for: Shipped.Comic.self, configurations: place))
    context.insert(Shipped.Comic(title: "Conan"))
    try context.save()
}
do {
    let container = try ModelContainer(for: V2.Comic.self,
        migrationPlan: ShopPlan.self, configurations: place)
    let comic = try ModelContext(container)
        .fetch(FetchDescriptor<V2.Comic>())[0]
    print("\(comic.title), giá \(comic.price)")
} catch {
    print("không nhận ra kho cũ")
}`,
    swift({ title: 'Lời giải', run: 'Conan, giá 3' })`
enum Shipped {          // bản đang có trên App Store
    @Model final class Comic {
        var title: String
        var note = ""
        init(title: String) { self.title = title }
    }
}
enum V1: VersionedSchema {
    static let versionIdentifier = Schema.Version(1, 0, 0)
    static var models: [any PersistentModel.Type] { [Comic.self] }
    @Model final class Comic {
        var title: String
        var note = ""
        init(title: String) { self.title = title }
    }
}
enum V2: VersionedSchema {
    static let versionIdentifier = Schema.Version(2, 0, 0)
    static var models: [any PersistentModel.Type] { [Comic.self] }
    @Model final class Comic {
        var title: String
        var note = ""
        var price = 3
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

let place = ModelConfiguration(url: newStore("sua-v1"))
do {
    let context = ModelContext(try ModelContainer(
        for: Shipped.Comic.self, configurations: place))
    context.insert(Shipped.Comic(title: "Conan"))
    try context.save()
}
do {
    let container = try ModelContainer(for: V2.Comic.self,
        migrationPlan: ShopPlan.self, configurations: place)
    let comic = try ModelContext(container)
        .fetch(FetchDescriptor<V2.Comic>())[0]
    print("\(comic.title), giá \(comic.price)")
} catch {
    print("không nhận ra kho cũ")
}`)],
});
/* VI. Theo dõi và đồng bộ */
Object.assign(EX, {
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
print(try reader.fetchHistory(request).count)`),
  ex('Token quá cũ thì làm lại từ đầu', HARD, `
«newChanges» đếm số lần lưu mới kể từ «token». Phần lịch sử cũ đã được dọn nên lần gọi thứ hai ném lỗi, và app dừng xử lý mãi mãi. Sửa để gặp token hết hạn thì hàm trả về «nil», nghĩa là phải xử lý lại toàn bộ.`,
    'Bắt đúng lỗi «SwiftDataError.historyTokenExpired», còn lỗi khác thì vẫn ném ra.', `
Trả về «nil» buộc nơi gọi phải nghĩ tới trường hợp “không biết đã đổi những gì”. Lúc đó app đọc lại toàn bộ dữ liệu một lần rồi cất token mới nhất. Nếu bắt gộp mọi lỗi thành «nil» thì một lỗi đọc đĩa thoáng qua cũng làm app xử lý lại từ đầu.`,
    swift({ title: 'Đề bài', run: 'mới: 1\ndừng vì lỗi' })`
typealias Transaction = DefaultHistoryTransaction

func newChanges(since token: DefaultHistoryToken,
                in context: ModelContext) throws -> Int? {
    var request = HistoryDescriptor<Transaction>()
    request.predicate = #Predicate { $0.token > token }
    return try context.fetchHistory(request).count
}

let context = ModelContext(try ModelContainer(
    for: Comic.self,
    configurations: ModelConfiguration(url: newStore("het-han"))))
for title in ["Conan", "Shin", "Dora"] {
    context.insert(Comic(title: title, price: 3))
    try context.save()
}
let tokens = try context.fetchHistory(
    HistoryDescriptor<Transaction>()).map(\.token)
let last = tokens[2]
var old = HistoryDescriptor<Transaction>()
old.predicate = #Predicate { $0.token < last }
try context.deleteHistory(old)
context.insert(Comic(title: "Tý Quậy", price: 2))
try context.save()

do {
    for token in [tokens[2], tokens[0]] {
        let count = try newChanges(since: token, in: context)
        print(count.map { "mới: \($0)" } ?? "làm lại từ đầu")
    }
} catch { print("dừng vì lỗi") }`,
    swift({ title: 'Lời giải', run: 'mới: 1\nlàm lại từ đầu' })`
typealias Transaction = DefaultHistoryTransaction

func newChanges(since token: DefaultHistoryToken,
                in context: ModelContext) throws -> Int? {
    var request = HistoryDescriptor<Transaction>()
    request.predicate = #Predicate { $0.token > token }
    do {
        return try context.fetchHistory(request).count
    } catch SwiftDataError.historyTokenExpired {
        return nil
    }
}

let context = ModelContext(try ModelContainer(
    for: Comic.self,
    configurations: ModelConfiguration(url: newStore("het-han"))))
for title in ["Conan", "Shin", "Dora"] {
    context.insert(Comic(title: title, price: 3))
    try context.save()
}
let tokens = try context.fetchHistory(
    HistoryDescriptor<Transaction>()).map(\.token)
let last = tokens[2]
var old = HistoryDescriptor<Transaction>()
old.predicate = #Predicate { $0.token < last }
try context.deleteHistory(old)
context.insert(Comic(title: "Tý Quậy", price: 2))
try context.save()

do {
    for token in [tokens[2], tokens[0]] {
        let count = try newChanges(since: token, in: context)
        print(count.map { "mới: \($0)" } ?? "làm lại từ đầu")
    }
} catch { print("dừng vì lỗi") }`)],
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
print(observer.results.count)`),
  ex('Ô tìm kiếm trong view model', MID, `
Màn hình tìm truyện để phần tìm kiếm trong một view model. Gõ gì vào «text» thì danh sách vẫn đủ năm cuốn, vì observer chỉ được tạo một lần. Sửa để gõ “conan” thì chỉ còn 1 cuốn, và xoá hết chữ thì hiện lại tất cả.`,
    'Mỗi lần «text» đổi, gán lại «filterBy» của observer.', `
Bạn không cần tạo observer mới, chỉ đổi điều kiện của observer đang có. «didSet» chạy sau mỗi lần gõ, và chữ người dùng gõ được chép vào một hằng trước khi đưa vào «#Predicate». «titles» đọc từ «results» nên màn hình tự vẽ lại theo.`,
    swift({ title: 'Đề bài', run: '5' })`
@MainActor @Observable
final class SearchModel {
    var text = ""
    private let observer: ResultsObserver<Comic, Never>
    var titles: [String] { observer.results.map(\.title) }

    init(context: ModelContext) throws {
        observer = try ResultsObserver(
            sortBy: [SortDescriptor(\.title)],
            modelContext: context)
    }
}
let container = try openShop(Comic.self).container
try fillShelf(container.mainContext)
let search = try SearchModel(context: container.mainContext)
search.text = "conan"
print(search.titles.count)`,
    swift({ title: 'Lời giải', run: '1\n5' })`
@MainActor @Observable
final class SearchModel {
    var text = "" {
        didSet {
            let search = text
            observer.filterBy = #Predicate {
                search.isEmpty
                || $0.title.localizedStandardContains(search)
            }
        }
    }
    private let observer: ResultsObserver<Comic, Never>
    var titles: [String] { observer.results.map(\.title) }

    init(context: ModelContext) throws {
        observer = try ResultsObserver(
            sortBy: [SortDescriptor(\.title)],
            modelContext: context)
    }
}
let container = try openShop(Comic.self).container
try fillShelf(container.mainContext)
let search = try SearchModel(context: container.mainContext)
search.text = "conan"
print(search.titles.count)
search.text = ""
print(search.titles.count)`)],

'widget': [
  ex('Chỉ đường cho kho', MID, `
Viết hàm «shopConfiguration» đặt kho vào App Group «group.com.example.tiemtruyen» để app và widget dùng chung.`,
    '«ModelConfiguration» có tham số «groupContainer».', `
Mặc định, SwiftData cũng tự dùng App Group đầu tiên của app. Nhưng khi đã ghi rõ tên, sau này bạn có thêm nhóm khác thì kho vẫn ở nguyên nơi cũ. Hàm này nên nằm trong một tệp thuộc cả hai target.`,
    swift({ title: 'Đề bài', lib: 1, now: 'Kho nằm ở nơi mặc định' })`
func shopConfiguration() -> ModelConfiguration {
    ModelConfiguration()
}`,
    swift({ title: 'Lời giải', lib: 1, want: 'Kho nằm trong App Group đã ghi tên' })`
func shopConfiguration() -> ModelConfiguration {
    ModelConfiguration(groupContainer: .identifier(
        "group.com.example.tiemtruyen"))
}`),
  ex('Nút nhập thêm một bản', HARD, `
Widget có nút “+1” cho từng cuốn, nhưng bấm mãi mà số lượng trong app không đổi. Viết nốt «perform()» để nút cộng thêm một bản vào đúng cuốn đó, và app biết được là do widget sửa.`,
    'Mở kho, tìm theo tên, sửa, đặt «author», rồi tự lưu.', `
Bạn phải gọi «save()» trước khi hàm kết thúc, vì ngay sau đó hệ thống có thể cho widget ngủ luôn, không chờ SwiftData tự lưu. Đặt «author» thì phía app lọc được đúng những thay đổi tới từ widget (chương 22). Không tìm thấy cuốn đó thì chỉ việc bỏ qua, vì có thể nó vừa bị xoá trong app.`,
    swift({ title: 'Đề bài', lib: 1, now: 'Bấm nút mà không có gì đổi' })`
import AppIntents

struct AddCopy: AppIntent {
    static let title: LocalizedStringResource = "Nhập thêm"
    @Parameter(title: "Tên truyện") var name: String

    init() {}
    init(name: String) { self.name = name }

    func perform() async throws -> some IntentResult {
        .result()
    }
}`,
    swift({ title: 'Lời giải', lib: 1, want: 'Số lượng tăng 1, danh sách trong app tự cập nhật' })`
import AppIntents

struct AddCopy: AppIntent {
    static let title: LocalizedStringResource = "Nhập thêm"
    @Parameter(title: "Tên truyện") var name: String

    init() {}
    init(name: String) { self.name = name }

    func perform() async throws -> some IntentResult {
        let context = ModelContext(
            try ModelContainer(for: Comic.self))
        context.author = "widget"
        let title = name
        let request = FetchDescriptor<Comic>(
            predicate: #Predicate { $0.title == title })
        if let comic = try context.fetch(request).first {
            comic.stock += 1
            try context.save()
        }
        return .result()
    }
}`)],
'icloud': [
  ex('Sửa model cho hợp iCloud', MID, `
Hai model này dùng tốt trên máy nhưng iCloud không nhận. Bạn cần sửa **bốn** điểm.`,
    'Xem lại «.unique», giá trị mặc định và quan hệ optional.', `
Bạn bỏ «.unique», cho «phone» và «title» giá trị mặc định, và để mảng «rentals» thành optional. Từ giờ bạn phải tự chống trùng số điện thoại, bằng cách tìm trước khi thêm và gộp lại sau khi đồng bộ.`,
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
}`),
  ex('Gộp khách trùng mà không mất phiếu', HARD, `
Sau khi đồng bộ, khách “An” bị nhân đôi, mỗi bản giữ một phiếu. Hàm «merge» đang xoá bản thừa, nhưng xoá luôn cả phiếu của bản đó. Sửa để còn một khách và đủ hai phiếu.`,
    'Chuyển phiếu sang bản được giữ trước khi xoá.', `
Quan hệ «rentals» có luật «.cascade» nên xoá khách là xoá mọi phiếu đang gắn với khách đó. Khi phiếu đã chuyển sang bản được giữ, bản thừa không còn phiếu nào nên xoá đi là an toàn. Trong app thật, bạn so theo số điện thoại hay một mã riêng, chứ đừng so theo tên.`,
    swift({ title: 'Đề bài', run: '1 khách, 1 phiếu' })`
func merge(_ context: ModelContext) throws {
    var kept: [String: Customer] = [:]
    for customer in try context.fetch(FetchDescriptor<Customer>()) {
        if kept[customer.name] != nil {
            context.delete(customer)
        } else {
            kept[customer.name] = customer
        }
    }
    try context.save()
}

let context = try openShop(Customer.self, Rental.self)
for title in ["Conan", "Shin"] {
    let an = Customer(name: "An")
    an.rentals = [Rental(title: title, days: 3)]
    context.insert(an)
}
try context.save()
try merge(context)
let people = try context.fetchCount(FetchDescriptor<Customer>())
let slips = try context.fetchCount(FetchDescriptor<Rental>())
print("\(people) khách, \(slips) phiếu")
// muốn: 1 khách, 2 phiếu`,
    swift({ title: 'Lời giải', run: '1 khách, 2 phiếu' })`
func merge(_ context: ModelContext) throws {
    var kept: [String: Customer] = [:]
    for customer in try context.fetch(FetchDescriptor<Customer>()) {
        if let first = kept[customer.name] {
            for rental in customer.rentals {
                rental.customer = first
            }
            context.delete(customer)
        } else {
            kept[customer.name] = customer
        }
    }
    try context.save()
}

let context = try openShop(Customer.self, Rental.self)
for title in ["Conan", "Shin"] {
    let an = Customer(name: "An")
    an.rentals = [Rental(title: title, days: 3)]
    context.insert(an)
}
try context.save()
try merge(context)
let people = try context.fetchCount(FetchDescriptor<Customer>())
let slips = try context.fetchCount(FetchDescriptor<Rental>())
print("\(people) khách, \(slips) phiếu")`)],
'kho-rieng': [
  ex('Một kho chung hay mỗi tài liệu một kho', EASY, `
Bốn app dưới đây nên lưu theo cách nào? Điền “kho chung” hoặc “từng tài liệu” rồi in ra.`,
    'Người dùng có muốn đặt tên, sao chép và gửi riêng từng cái không?', `
Bản vẽ và bài nhạc là những tệp mà người dùng tự đặt tên rồi gửi đi, nên hợp với «DocumentGroup». Sổ chi tiêu và sổ tiệm truyện thì chỉ có một, và các mục trong đó liên quan tới nhau, nên để chung một kho.`,
    swift({ title: 'Đề bài', solo: 1, run: 'sổ chi tiêu: ?' })`
let answers = [
    ("sổ chi tiêu", "?"),
    // bản vẽ nhà, bài nhạc, sổ tiệm truyện
]
for (app, way) in answers { print("\(app): \(way)") }`,
    swift({ title: 'Lời giải', solo: 1, run: 'sổ chi tiêu: kho chung\nbản vẽ nhà: từng tài liệu\nbài nhạc: từng tài liệu\nsổ tiệm truyện: kho chung' })`
let answers = [
    ("sổ chi tiêu", "kho chung"),
    ("bản vẽ nhà", "từng tài liệu"),
    ("bài nhạc", "từng tài liệu"),
    ("sổ tiệm truyện", "kho chung")
]
for (app, way) in answers { print("\(app): \(way)") }`),
  ex('Chuyển app sang từng tài liệu', MID, `
App này đang giữ mọi kệ truyện trong một kho chung. Đổi phần «App» để mỗi kệ là một tài liệu riêng, người dùng tạo, đổi tên và gửi đi được. «ShelfView» giữ nguyên.`,
    'Thay «WindowGroup» bằng «DocumentGroup», bỏ «.modelContainer», và khai một «UTType» của riêng app.', `
Bạn bỏ «.modelContainer» vì mỗi tài liệu có container riêng do «DocumentGroup» tạo. «ShelfView» không phải sửa gì, vì «@Query» và context tự trỏ vào tài liệu đang mở. Bạn nhớ khai cùng mã đó trong Info.plist của target, nếu không hệ thống không biết tệp này là của app nào.`,
    swift({ title: 'Đề bài', lib: 1, now: 'Mọi kệ nằm chung một kho' })`
@main
struct ShelfApp: App {
    var body: some Scene {
        WindowGroup { ShelfView() }
            .modelContainer(for: Comic.self)
    }
}
struct ShelfView: View {
    @Query(sort: \Comic.title) private var comics: [Comic]
    var body: some View {
        List(comics) { Text($0.title) }
    }
}`,
    swift({ title: 'Lời giải', lib: 1, want: 'Mở app là thấy màn hình chọn hoặc tạo tài liệu' })`
import UniformTypeIdentifiers

extension UTType {
    static var comicShelf: UTType {
        UTType(exportedAs: "com.example.comicshelf")
    }
}

@main
struct ShelfApp: App {
    var body: some Scene {
        DocumentGroup(editing: Comic.self,
                      contentType: .comicShelf) {
            ShelfView()
        }
    }
}
struct ShelfView: View {
    @Query(sort: \Comic.title) private var comics: [Comic]
    var body: some View {
        List(comics) { Text($0.title) }
    }
}`)]
});
/* VII. Làm app thật */
Object.assign(EX, {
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
print(try context.fetch(Rental.late).map(\.days))`),
  ex('Có ai lỡ đổi luật xoá không', MID, `
Xoá khách thì phiếu của khách phải mất theo. Viết phần kiểm tra để nếu ai đó lỡ đổi luật xoá, bạn biết ngay.`,
    'Dựng một kho nhỏ, xoá khách, lưu, rồi đếm phiếu.', `
Luật xoá nằm ở một chữ trong model nên rất dễ bị đổi nhầm mà không ai để ý. Bạn thử sửa «deleteRule» trong «Customer» thành «.nullify» rồi chạy lại, dòng in ra sẽ là “HỎNG”. Trong dự án thật, thân hàm này nằm trong một «@Test» và dùng «#expect».`,
    swift({ title: 'Đề bài', run: 'HỎNG: còn 1 phiếu' })`
func check(_ count: Int) {
    print(count == 0 ? "đạt" : "HỎNG: còn \(count) phiếu")
}
let context = try openShop(Customer.self, Rental.self)
let an = Customer(name: "An")
an.rentals = [Rental(title: "Conan", days: 2)]
context.insert(an)
try context.save()
// xoá khách ở đây
check(try context.fetchCount(FetchDescriptor<Rental>()))`,
    swift({ title: 'Lời giải', run: 'đạt' })`
func check(_ count: Int) {
    print(count == 0 ? "đạt" : "HỎNG: còn \(count) phiếu")
}
let context = try openShop(Customer.self, Rental.self)
let an = Customer(name: "An")
an.rentals = [Rental(title: "Conan", days: 2)]
context.insert(an)
try context.save()
context.delete(an)
try context.save()
check(try context.fetchCount(FetchDescriptor<Rental>()))`)],
'du-an': [
  ex('Cho thuê một cuốn', HARD, `
Viết «rent(_:to:days:in:)» giảm «stock» đi 1, tạo phiếu cho khách và lưu một lần. Nếu hết hàng thì ném lỗi và **không đổi gì**.`,
    'Kiểm tra trước, rồi đổi cả hai trong một «transaction».', `
Bớt truyện và thêm phiếu phải cùng thành công hoặc cùng không, nên bạn đặt cả hai trong một «transaction». Phần kiểm tra đứng trước, vì vậy khi hết hàng thì chưa có gì bị đổi và cũng không cần «rollback()».`,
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
    try context.transaction {
        comic.stock -= 1
        customer.rentals.append(
            Rental(title: comic.title, days: days))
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
}`),
  ex('Mục “Quá hạn” ở đầu danh sách', HARD, `
Thêm vào app tiệm truyện một mục liệt kê những phiếu quá hạn, phiếu trễ nhất đứng đầu. Không có phiếu nào quá hạn thì mục này không hiện ra.`,
    'Một View riêng có «@Query» của nó, điều kiện tạo trong «init» vì phụ thuộc vào ngày hôm nay.', `
Mục này có «@Query» riêng nên chỉ nó vẽ lại khi phiếu thay đổi, và danh sách truyện bên dưới không phải biết gì về ngày tháng. Bạn đặt «LateSection()» ngay đầu «List» trong «ComicList». Muốn mục này đúng cả khi app mở qua nửa đêm, bạn tạo lại nó lúc app trở lại màn hình.`,
    swift({ title: 'Đề bài', lib: 1, now: 'Chưa có mục Quá hạn' })`
@Model
final class Comic {
    var title: String = ""
    @Relationship(deleteRule: .cascade, inverse: \Rental.comic)
    var rentals: [Rental] = []
    init(title: String) { self.title = title }
}
@Model
final class Rental {
    var customer: String = ""
    var due: Date = Date.now
    var comic: Comic?
    init(customer: String, due: Date) {
        self.customer = customer
        self.due = due
    }
}

struct LateSection: View {
    var body: some View { EmptyView() }
}`,
    swift({ title: 'Lời giải', lib: 1, want: 'Có phiếu trễ thì mục “Quá hạn” hiện trên cùng' })`
@Model
final class Comic {
    var title: String = ""
    @Relationship(deleteRule: .cascade, inverse: \Rental.comic)
    var rentals: [Rental] = []
    init(title: String) { self.title = title }
}
@Model
final class Rental {
    var customer: String = ""
    var due: Date = Date.now
    var comic: Comic?
    init(customer: String, due: Date) {
        self.customer = customer
        self.due = due
    }
}

struct LateSection: View {
    @Query private var late: [Rental]

    init() {
        let today = Calendar.current.startOfDay(for: .now)
        _late = Query(filter: #Predicate { $0.due < today },
                      sort: \.due)
    }

    var body: some View {
        if !late.isEmpty {
            Section("Quá hạn") {
                ForEach(late) { rental in
                    LabeledContent(
                        rental.customer,
                        value: rental.comic?.title ?? "")
                }
            }
        }
    }
}`)]
});
