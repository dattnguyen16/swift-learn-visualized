part('Khi app lớn lên',
{
  id: 'model-actor', name: '@ModelActor', sum: 'Làm việc nặng ở nền mà không làm đứng màn hình.',
  steps: [
    { t: 'Mỗi context một chỗ đứng', s: 'Vì sao cần actor', g: 'v', d: [`
«@Query» và context của màn hình chạy trên **main actor**, nơi lo vẽ giao diện. Nhập vài nghìn cuốn ở đó thì app đứng hình.

Nhắc nhanh: **actor** là một class chỉ cho **một việc chạy bên trong nó tại một lúc**. Ai ở ngoài muốn gọi thì phải «await».

Context và model **không được dùng chung** giữa hai actor. Đáng ngại là trình biên dịch **không phải lúc nào cũng nhắc**. Đoạn này sai mà vẫn biên dịch được:`,
      swift({ title: 'Đừng làm: mang model ra khỏi actor', run: 'không có lỗi nào' })`
@ModelActor
actor Warehouse {
    func first() throws -> Comic? {
        try modelContext.fetch(FetchDescriptor<Comic>()).first
    }
}
let context = try openShop(Comic.self)
let warehouse = Warehouse(modelContainer: context.container)
let comic = try await warehouse.first()
print(comic == nil ? "không có lỗi nào" : "")`, `
Nếu dùng model đó ở đây, hai nơi cùng đọc và ghi một object: app có thể sai số liệu hoặc dừng, lúc bị lúc không. Bước 4 có cách làm đúng.`, `
<p>Muốn hiểu kỹ về actor thì xem khoá <a href="../swift-concurrency/">Swift Concurrency</a>.</p>`],
      v: ['timeline', { title: 'Nhập 5.000 cuốn (số minh hoạ)', unit: 'giây', modes: [
        { name: 'Trên main actor', note: 'Suốt lúc nhập, màn hình không cuộn, không bấm được.', lanes: [{ n: 'Main', segs: [[0, 1.5, 'vẽ', 'run'], [1.5, 6.5, 'nhập 5.000 cuốn', 'block'], [8, 2, 'vẽ', 'run']] }] },
        { name: 'Ở nền', note: 'Việc nặng sang thread khác, màn hình vẫn vẽ đều. Bước 2 và 3 chỉ cách làm.', lanes: [{ n: 'Main', segs: [[0, 1.5, 'vẽ', 'run'], [1.5, 2, 'vẽ', 'run'], [3.5, 2, 'vẽ', 'run'], [5.5, 2.5, 'vẽ', 'run'], [8, 2, 'vẽ', 'run']] }, { n: 'Kho', segs: [[1.5, 6.5, 'nhập 5.000 cuốn', 'other']] }] }] }] },
    { t: 'Actor có context riêng', s: '@ModelActor', g: 'm', d: [`
Thêm **@ModelActor** trước một actor là nó có sẵn «modelContext» của riêng mình và một «init(modelContainer:)».

**Container** thì truyền đi thoải mái giữa các actor. Context thì không.

~ Mỗi nhân viên một mặt quầy riêng, cùng nối vào một nhà kho. Không ai thò tay sang quầy người khác, chỉ gặp nhau qua kho.`,
      swift({ run: 'đã nhập 3\nmàn hình thấy 3' })`
@ModelActor
actor Warehouse {
    func importComics(_ titles: [String]) throws -> Int {
        for title in titles {
            modelContext.insert(Comic(title: title, price: 3))
        }
        try modelContext.save()
        return titles.count
    }
}

let container = try openShop(Comic.self).container
let warehouse = Warehouse(modelContainer: container)
let n = try await warehouse.importComics(["Conan", "Shin", "Dora"])
print("đã nhập", n)
let seen = try container.mainContext
    .fetchCount(FetchDescriptor<Comic>())
print("màn hình thấy", seen)`, `
Nhớ gọi «save()» trước khi rời hàm: chưa lưu thì màn hình không thấy gì. «@Query» tự cập nhật sau đó.`] },
    { t: 'Gọi từ đâu thì chạy ở đó', s: 'Rời main thread', g: 'v', d: [`
Có «@ModelActor» rồi vẫn chưa đủ. Chạy thử trên macOS 27 thì hàm của nó dùng **luôn thread của nơi gọi**. Màn hình gọi thẳng thì việc nặng vẫn nằm trên main thread, và app vẫn đứng hình.

Hãy gọi nó từ trong **Task.detached**, tức một việc tách hẳn khỏi màn hình:`,
      swift({ run: 'gọi thẳng, trên main: true\nqua detached, trên main: false' })`
import Foundation

@ModelActor
actor Warehouse {
    func isOnMain() -> Bool { Thread.isMainThread }
}

let container = try openShop(Comic.self).container
let warehouse = Warehouse(modelContainer: container)
let direct = await warehouse.isOnMain()
print("gọi thẳng, trên main:", direct)

let detached = await Task.detached {
    await warehouse.isOnMain()
}.value
print("qua detached, trên main:", detached)`, `
Các ví dụ ngắn trong khoá gọi thẳng cho dễ đọc. Việc nặng trong app thật thì bọc lại như trên.

! Đừng chỉ tin vào chữ «actor». Nghi ngờ thì in «Thread.isMainThread» trong hàm của actor.`],
      v: ['tabs', { title: 'Màn hình cần nhập 5.000 cuốn', tabs: [
        { name: 'Gọi thẳng', s: { m: 1 }, n: 'Hàm của actor chạy ngay trên main thread. Màn hình đứng tới khi xong.' },
        { name: 'Qua Task.detached', s: { m: 0 }, n: 'Hàm chạy trên thread khác. Màn hình vẫn vẽ, xong thì nhận kết quả.' }] }] },
    { t: 'Truyền mã, không truyền model', s: 'Truyền mã', g: 'm', d: [`
«PersistentIdentifier» là **Sendable**: gửi qua lại giữa các actor được. Bên nhận dùng «self[id, as:]» để lấy bản của mình.

Chiều ngược lại, muốn đưa dữ liệu ra ngoài thì chép vào một struct nhỏ.`],
      v: ['trace', { title: 'Gửi mã vào kho, nhận struct về', code: swift({ run: 'Conan 6' })`
struct ComicInfo: Sendable {
    let title: String
    let price: Int
}

@ModelActor
actor Warehouse {
    func raisePrice(of id: PersistentIdentifier)
        throws -> ComicInfo? {
        guard let comic = self[id, as: Comic.self] else {
            return nil
        }
        comic.price += 1
        try modelContext.save()
        return ComicInfo(title: comic.title, price: comic.price)
    }
}

let context = try openShop(Comic.self)
let conan = Comic(title: "Conan", price: 5)
context.insert(conan)
try context.save()
let id = conan.persistentModelID
let warehouse = Warehouse(modelContainer: context.container)
if let info = try await warehouse.raisePrice(of: id) {
    print(info.title, info.price)
}`, frames: [
        { l: [20, 21, 22, 23], s: { m: 'giá 5' }, n: 'Màn hình có cuốn «Conan», đã lưu nên có mã chính thức.' },
        { l: [24, 25, 26], s: { m: 'giá 5', go: 'mã' }, n: 'Chỉ gửi mã vào actor.' },
        { l: [10, 11, 12], s: { m: 'giá 5', w: 'giá 5' }, n: 'Actor lấy bản của riêng nó. Có thể đã bị xoá nên phải «guard».' },
        { l: [13, 14], s: { m: 'giá 5', w: 'giá 6' }, n: 'Sửa bản của mình rồi lưu xuống kho.' },
        { l: [15], s: { m: 'giá 5', w: 'giá 6', back: 'struct' }, n: 'Chép ra một struct «Sendable» để mang về.' },
        { l: [27], s: { m: 'giá 5', w: 'giá 6', back: 'struct' }, o: 'Conan 6', n: 'Bên ngoài chỉ cầm struct, không cầm model.' }] }] },
    { t: 'Hàm phụ gọi từ actor', s: 'Mặc định MainActor', g: 'c', d: [`
Dự án app mới của Xcode coi mọi thứ là «@MainActor» nếu bạn không nói gì. Class «@Model» thì macro lo sẵn, dùng trong actor được ngay.

Nhưng **hàm và kiểu phụ** của bạn thì thuộc main actor, nên actor ở nền không gọi thẳng được. Thêm «nonisolated» để ai gọi cũng được:`,
      swift({ run: 'Conan' })`
nonisolated func clean(_ title: String) -> String {
    title.split(separator: " ").joined(separator: " ")
}

@ModelActor
actor Warehouse {
    func add(_ title: String) throws {
        let comic = Comic(title: clean(title), price: 3)
        modelContext.insert(comic)
        try modelContext.save()
    }
}
let context = try openShop(Comic.self)
let warehouse = Warehouse(modelContainer: context.container)
try await warehouse.add("  Conan ")
print(try context.fetch(FetchDescriptor<Comic>())[0].title)`, `
Trong dự án dòng lệnh, chữ «nonisolated» này thừa nhưng không sai.`,
      apple('documentation/swiftdata/modelactor', 'ModelActor', 'documentation/swiftdata/concurrency-support', 'Concurrency support')] }],
  quiz: [
    { q: 'Thứ nào gửi được sang actor khác?', a: ['Object «Comic»', '«ModelContext»', '«ModelContainer» và «PersistentIdentifier»'], c: 2, w: 'Hai thứ này là «Sendable», còn model và context gắn với một chỗ.' },
    { q: 'Actor nhập xong mà quên «save()» thì màn hình thấy gì?', a: ['Dữ liệu mới', 'Không có gì mới', 'Lỗi'], c: 1, w: 'Thay đổi vẫn nằm trong context của actor.' },
    { q: 'Trong app mới, actor ở nền gọi hàm phụ của bạn thì báo lỗi. Vì sao?', a: ['Actor không gọi được hàm bên ngoài', 'Hàm mặc định thuộc main actor, cần thêm «nonisolated»', 'Quên «save()»'], c: 1, w: 'Dự án mới đặt mặc định MainActor cho hàm và kiểu bạn viết.' },
    { q: 'Actor trả về một object «Comic» và code biên dịch được. Vậy có ổn không?', a: ['Ổn, Swift 6 đã kiểm tra', 'Không, model gắn với context của actor đó'], c: 1, w: 'Trình biên dịch không bắt hết. Hãy trả về mã hoặc một struct.' },
    { q: 'Nút bấm gọi thẳng một hàm nặng của «@ModelActor». Màn hình có đứng không?', a: ['Không, actor luôn chạy ở nền', 'Có, hàm chạy trên thread của nơi gọi'], c: 1, w: 'Bọc lời gọi trong «Task.detached» thì việc mới rời main thread.' }]
},
{
  id: 'nhap-lon', name: 'Nhập hàng nghìn dòng', sum: 'Chia lô, giải phóng bộ nhớ, dừng được, và không nhập trùng.',
  steps: [
    { t: 'Một lần save quá to', s: 'Vấn đề', g: 'v', d: [`
Nhập 50.000 dòng rồi mới «save()» một lần thì có ba cái hại:

- **Bộ nhớ** phình ra, vì context giữ mọi object chưa lưu.
- Lần ghi cuối **rất lâu**. SQLite chỉ cho một bên ghi tại một lúc, nên ai cần lưu cũng phải chờ.
- Lỗi ở dòng cuối thì **mất hết**.

«save()» sau **từng** dòng lại chậm theo kiểu khác: mỗi lần ghi đều tốn một khoản cố định.

~ Chuyển kho bằng xe đẩy: đừng bê từng cuốn, cũng đừng chất cả kho lên một xe.`],
      v: ['tabs', { title: 'Nhập 5.000 cuốn', tabs: [
        { name: 'Mỗi cuốn một save', s: { m: 1, t: 5000 }, n: 'Bộ nhớ nhẹ nhưng ghi 5.000 lần.' },
        { name: 'Một save cuối', s: { m: 5000, t: 1 }, n: 'Ghi một lần nhưng giữ 5.000 object, lỗi là mất hết.' },
        { name: 'Lô 500', s: { m: 500, t: 10 }, n: 'Ghi 10 lần, không bao giờ giữ quá 500 object. Lỗi thì chỉ mất một lô.' }] }] },
    { t: 'Mỗi lô một context', s: 'Chia lô', g: 'm', d: [`
Dùng một context mới cho từng lô. Xong lô thì context biến mất, kéo theo mọi object nó giữ.

Lô bao nhiêu là vừa? Vài trăm tới vài nghìn, tuỳ mỗi món nặng nhẹ. Đo trên máy thật, và nhớ rằng lô lớn hơn thì khi lỗi cũng mất nhiều hơn.`],
      v: ['trace', { title: 'Nhập theo lô', code: swift({ run: 'xong 2\nxong 4\nxong 5\ntrong kho: 5' })`
actor Importer {
    let container: ModelContainer
    init(_ container: ModelContainer) {
        self.container = container
    }

    func run(_ titles: [String], size: Int) throws {
        var start = 0
        while start < titles.count {
            try Task.checkCancellation()
            let end = min(start + size, titles.count)
            let context = ModelContext(container)
            context.autosaveEnabled = false
            for title in titles[start..<end] {
                context.insert(Comic(title: title, price: 3))
            }
            try context.save()
            start = end
            print("xong", end)
        }
    }
}
let main = try openShop(Comic.self)
let importer = Importer(main.container)
let titles = (1...5).map { "Tập \($0)" }
try await importer.run(titles, size: 2)
let count = try main.fetchCount(FetchDescriptor<Comic>())
print("trong kho:", count)`, frames: [
        { l: [23, 24, 25, 26], s: { left: 5, ctx: 0, db: 0 }, n: 'Năm cuốn, mỗi lô hai cuốn.' },
        { l: [10], s: { left: 5, ctx: 0, db: 0 }, n: 'Đầu mỗi lô hỏi: có ai huỷ việc này không? Có thì dừng ở đây, các lô trước đã an toàn.' },
        { l: [12, 13, 14, 15, 16], s: { left: 3, ctx: 2, db: 0 }, n: 'Context mới, nhận hai cuốn.' },
        { l: [17, 18, 19], s: { left: 3, ctx: 0, db: 2 }, o: 'xong 2', n: 'Lưu xong, ra khỏi vòng lặp thì context biến mất.' },
        { l: [12, 13, 14, 15, 16], s: { left: 1, ctx: 2, db: 2 }, n: 'Lô thứ hai.' },
        { l: [17, 18, 19], s: { left: 1, ctx: 0, db: 4 }, o: 'xong 4', n: 'Con số này cũng dùng để vẽ thanh tiến trình.' },
        { l: [27, 28], s: { left: 0, ctx: 0, db: 5 }, o: 'xong 5\ntrong kho: 5', n: 'Lô cuối chỉ có một cuốn. Đủ năm.' }] }] },
    { t: 'Nhập lại không bị trùng', s: 'Nhập lại', g: 'm', d: [`
Người dùng bấm nhập hai lần, hoặc lần trước dừng giữa chừng. Nếu mỗi món có một mã riêng và đánh dấu «.unique», nhập lại chỉ là **cập nhật**.`,
      swift({ run: '3\n3' })`
struct Row { let isbn: String; let price: Int }

@Model
final class Comic {
    @Attribute(.unique) var isbn: String
    var price: Int
    init(isbn: String, price: Int) {
        self.isbn = isbn
        self.price = price
    }
}
let context = try openShop(Comic.self)
let rows = [Row(isbn: "1", price: 3), Row(isbn: "2", price: 5),
            Row(isbn: "3", price: 4)]
for _ in 1...2 {
    for row in rows {
        context.insert(Comic(isbn: row.isbn, price: row.price))
    }
    try context.save()
    print(try context.fetchCount(FetchDescriptor<Comic>()))
}`, `
Tệp JSON đọc từ mạng thì giải mã thành struct trước (như «Row»), rồi mới tạo model. Đừng gắn cấu trúc của server thẳng vào model: server đổi thì kho phải đổi theo.`,
      apple('videos/play/wwdc2026/8017/', 'WWDC26: SwiftData Group Lab')] }],
  quiz: [
    { q: 'Vì sao mỗi lô dùng một context mới?', a: ['Để ghi song song', 'Để object của lô cũ được giải phóng', 'SwiftData bắt buộc'], c: 1, w: 'Context mất đi thì những object nó giữ cũng đi theo.' },
    { q: 'Nhập giữa chừng bị huỷ, các lô trước thì sao?', a: ['Mất hết', 'Đã nằm trong kho', 'Bị khoá'], c: 1, w: 'Mỗi lô đã «save()» riêng.' },
    { q: 'Hai context cùng «save()» một lúc thì sao?', a: ['Ghi song song', 'Lần lượt, một bên chờ', 'Hỏng tệp'], c: 1, w: 'SQLite cho nhiều bên đọc nhưng chỉ một bên ghi.' },
    { q: 'Khách bấm Huỷ khi đang nhập tới lô thứ 7. Vì sao app vẫn chạy thêm một chút rồi mới dừng?', a: ['Vì «Task» không huỷ được', 'Vì code chỉ hỏi “có ai huỷ không” ở đầu mỗi lô, nên lô đang làm vẫn làm cho xong', 'Vì SQLite bị khoá'], c: 1, w: 'Đó là chủ ý: dừng ở ranh giới giữa hai lô thì kho không bao giờ có lô làm dở.' },
    { q: 'Nhập 10.000 dòng từ server, vài cuốn khách đã tự ghi chú. Dùng «.unique» rồi «insert» hết. Rủi ro gì?', a: ['Không có', 'Món mới ghi đè cả món cũ, ghi chú của khách có thể mất', 'Bị trùng dữ liệu'], c: 1, w: 'Ghi đè tính trên cả món. Cần giữ phần của khách thì tìm món cũ rồi chỉ sửa những cột đến từ server.' }]
},
{
  id: 'doi-cau-truc', name: 'Đổi cấu trúc dữ liệu', sum: 'Thêm, xoá, đổi tên thuộc tính khi người dùng đã có dữ liệu.',
  steps: [
    { t: 'Kho cũ, model mới', s: 'Kho cũ, model mới', g: 'k', d: [`
Bản 1 của app đã ghi dữ liệu theo model cũ. Bản 2 đổi model. Lần đầu mở bản 2, SwiftData phải **chuyển đổi** (migration) kho cũ sang hình dạng mới.

Đây là chỗ khác nhất giữa app có lưu dữ liệu và app không lưu. Code sai thì ra bản sửa. Dữ liệu của người dùng mà hỏng thì **không bản cập nhật nào cứu được**.

Nhiều thay đổi nó tự làm được, gọi là **lightweight migration**:

- Thêm thuộc tính **optional** hoặc **có giá trị mặc định**.
- Bỏ thuộc tính.
- Thêm model, thêm quan hệ.
- Đổi tên, nếu bạn khai báo tên cũ.

~ Sổ cũ có ba cột, sổ mới có bốn. Chép sang, cột mới để giá trị mặc định.`],
      v: ['sorter', { title: 'SwiftData tự làm được không?', ask: 'Bản mới của model đổi như vậy, kho cũ có tự chuyển được không?', yes: 'Tự làm được', no: 'Cần bạn giúp', items: [
        { code: '// thêm\nvar shelf: String = "A"', yes: true, why: 'Có giá trị mặc định để điền cho món cũ.' },
        { code: '// thêm\nvar shelf: String', yes: false, why: 'Món cũ không có gì để điền vào. Kho không mở được.' },
        { code: '// thêm\nvar dueDate: Date?', yes: true, why: 'Món cũ nhận «nil».' },
        { code: '// tách "Conan 5"\n// thành tên và số tập', yes: false, why: 'Phải tính lại giá trị, chỉ bạn biết cách tách.' },
        { code: '// bỏ hẳn\nvar note: String', yes: true, why: 'Cột cũ bị bỏ, dữ liệu trong đó mất luôn.' }] }] },
    { t: 'Giá trị mặc định cứu bạn', s: 'Thêm thuộc tính', g: 'c', d: [`
Hai «enum» dưới đây chỉ để đặt hai phiên bản của cùng class cạnh nhau. Kho được ghi bằng bản cũ rồi mở bằng bản mới.`,
      swift({ run: 'Conan, kệ A' })`
enum Old {
    @Model final class Comic {
        var title: String
        init(title: String) { self.title = title }
    }
}
enum New {
    @Model final class Comic {
        var title: String
        var shelf: String = "A"
        init(title: String) { self.title = title }
    }
}
let place = ModelConfiguration(url: newStore("them"))
do {
    let context = ModelContext(try ModelContainer(
        for: Old.Comic.self, configurations: place))
    context.insert(Old.Comic(title: "Conan"))
    try context.save()
}
let context = ModelContext(try ModelContainer(
    for: New.Comic.self, configurations: place))
let comic = try context.fetch(FetchDescriptor<New.Comic>())[0]
print("\(comic.title), kệ \(comic.shelf)")`, `
Giá trị mặc định phải ghi **ngay tại thuộc tính**. Gán trong «init» không tính, vì lúc chuyển đổi không ai gọi «init».`] },
    { t: 'Đổi tên mà không mất dữ liệu', s: 'Đổi tên', g: 'm', d: [`
Đổi «title» thành «name» thì với SwiftData đó là **bỏ một cột, thêm một cột**. Dữ liệu cũ mất. Hãy ghi tên cũ bằng «originalName».`,
      swift({ title: 'Quên khai báo: mất tên', run: 'tên: []' })`
enum Old {
    @Model final class Comic {
        var title: String
        init(title: String) { self.title = title }
    }
}
enum New {
    @Model final class Comic {
        var name: String = ""
        init(name: String) { self.name = name }
    }
}
let place = ModelConfiguration(url: newStore("mat"))
do {
    let context = ModelContext(try ModelContainer(
        for: Old.Comic.self, configurations: place))
    context.insert(Old.Comic(title: "Conan"))
    try context.save()
}
let context = ModelContext(try ModelContainer(
    for: New.Comic.self, configurations: place))
let comic = try context.fetch(FetchDescriptor<New.Comic>())[0]
print("tên: [\(comic.name)]")`,
      swift({ title: 'Khai báo tên cũ: còn nguyên', run: 'tên: [Conan]' })`
enum Old {
    @Model final class Comic {
        var title: String
        init(title: String) { self.title = title }
    }
}
enum New {
    @Model final class Comic {
        @Attribute(originalName: "title") var name: String
        init(name: String) { self.name = name }
    }
}
let place = ModelConfiguration(url: newStore("con"))
do {
    let context = ModelContext(try ModelContainer(
        for: Old.Comic.self, configurations: place))
    context.insert(Old.Comic(title: "Conan"))
    try context.save()
}
let context = ModelContext(try ModelContainer(
    for: New.Comic.self, configurations: place))
let comic = try context.fetch(FetchDescriptor<New.Comic>())[0]
print("tên: [\(comic.name)]")`, `
! Đoạn đầu mất dữ liệu mà **không báo lỗi gì**. Đổi tên xong hãy luôn thử với một kho cũ có dữ liệu.`],
      v: ['tabs', { title: 'title đổi thành name', tabs: [
        { name: 'Kho cũ', s: { o: 'Conan' }, n: 'Cột «title» có chữ “Conan”.' },
        { name: 'Không khai báo', s: { o: 'Conan', n: '""' }, n: 'Cột «title» bị bỏ, cột «name» mới toanh và trống.' },
        { name: 'originalName: "title"', s: { o: 'Conan', n: 'Conan', k: 1 }, n: 'SwiftData biết hai tên là một cột nên giữ dữ liệu.' }] }] },
    { t: 'Khi nào thì hỏng', s: 'Khi nào thì hỏng', g: 'v', d: [`
Thêm một thuộc tính **không optional, không mặc định** thì không có gì điền cho món cũ. Mở kho thất bại:`,
      swift({ run: 'Không mở được kho' })`
enum Old {
    @Model final class Comic {
        var title: String
        init(title: String) { self.title = title }
    }
}
enum New {
    @Model final class Comic {
        var title: String
        var shelf: String
        init(title: String, shelf: String) {
            self.title = title
            self.shelf = shelf
        }
    }
}
let place = ModelConfiguration(url: newStore("hong"))
do {
    let context = ModelContext(try ModelContainer(
        for: Old.Comic.self, configurations: place))
    context.insert(Old.Comic(title: "Conan"))
    try context.save()
}
do {
    _ = try ModelContainer(
        for: New.Comic.self, configurations: place)
    print("Mở được")
} catch {
    print("Không mở được kho")
}`, `
Trên máy bạn thường không thấy lỗi này, vì bạn hay xoá app cài lại. Người dùng thì không. Thói quen tốt:

- Mỗi lần phát hành, **giữ lại một tệp kho** của bản đó để thử.
- Thuộc tính thêm sau thì optional hoặc có mặc định.
- Thay đổi khó hơn thì viết kế hoạch chuyển đổi, ở chương sau.`,
      apple('documentation/swiftdata/schemamigrationplan', 'SchemaMigrationPlan', 'videos/play/wwdc2025/291/', 'WWDC25: Inheritance and schema migration')] }],
  quiz: [
    { q: 'Thêm «var rating: Int» vào model đã phát hành thì sao?', a: ['Tự điền 0', 'Mở kho thất bại', 'Món cũ bị xoá'], c: 1, w: 'Hãy viết «var rating: Int = 0» hoặc «Int?».' },
    { q: 'Đổi tên thuộc tính mà quên «originalName»?', a: ['Báo lỗi biên dịch', 'Dữ liệu cột cũ mất trong im lặng', 'Vẫn giữ được'], c: 1, w: 'SwiftData hiểu là bỏ một cột và thêm cột khác.' },
    { q: 'Vì sao lỗi chuyển đổi hay lọt tới người dùng?', a: ['Vì iOS khác nhau', 'Vì lúc phát triển hay cài app mới tinh, không có kho cũ', 'Vì thiếu mạng'], c: 1, w: 'Hãy giữ kho của từng bản để thử.' },
    { q: 'App chạy tốt trên máy bạn, vừa lên App Store thì nhiều người mở không lên. Bản này có thêm một thuộc tính. Nghi gì trước?', a: ['Máy chủ của Apple', 'Thuộc tính mới không optional và không có mặc định, kho cũ không chuyển được', 'Người dùng hết dung lượng'], c: 1, w: 'Máy bạn hay cài mới nên không có kho cũ. Người dùng thì ai cũng có.' }]
},
{
  id: 'tu-chuyen-doi', name: 'Kế hoạch chuyển đổi', sum: 'Đánh số phiên bản cho cấu trúc và tự viết bước chuyển khó.',
  steps: [
    { t: 'Chụp lại từng phiên bản', s: 'VersionedSchema', g: 'k', d: [`
Khi thay đổi không tự làm được, bạn cần kể cho SwiftData **lịch sử** của các model:

- **VersionedSchema**: ảnh chụp mọi model ở một phiên bản.
- **SchemaMigrationPlan**: danh sách phiên bản và cách đi từ bản này sang bản kế.
- **MigrationStage**: một bước, «.lightweight» hoặc «.custom».

Người dùng bỏ qua vài bản cập nhật cũng không sao. SwiftData đi lần lượt từng bước.

~ Chuyển sổ cũ sang sổ mới theo từng đời: từ mẫu năm 1 sang mẫu năm 2, rồi sang năm 3. Không ai phải nghĩ cách nhảy cóc.`],
      v: ['tabs', { title: 'Người dùng đang ở bản nào?', tabs: [
        { name: 'Từ bản 1', s: { at: 0 }, n: 'Chạy cả hai bước: 1 → 2 rồi 2 → 3.' },
        { name: 'Từ bản 2', s: { at: 1 }, n: 'Chỉ chạy bước 2 → 3.' },
        { name: 'Cài mới', s: { at: 2 }, n: 'Tạo thẳng kho bản 3, không có gì để chuyển.' }] }] },
    { t: 'Viết kế hoạch', s: 'Viết kế hoạch', g: 'm', d: [`
Bản 2 muốn «title» **không trùng**, nhưng kho cũ đang có hai cuốn “Conan”. Phải gộp trước khi chuyển.

- «willMigrate»: chạy **trước**, thấy model **cũ**. Dọn dẹp ở đây.
- «didMigrate»: chạy **sau**, thấy model **mới**. Điền cột mới ở đây.

Cả hai đều phải tự gọi «save()».`],
      v: ['trace', { title: 'Gộp truyện trùng tên', code: swift({ run: 'dọn trùng\n["Conan 7", "Shin 3"]' })`
enum V1: VersionedSchema {
    static let versionIdentifier = Schema.Version(1, 0, 0)
    static var models: [any PersistentModel.Type] { [Comic.self] }
    @Model final class Comic {
        var title: String
        var price: Int
        init(title: String, price: Int) {
            self.title = title
            self.price = price
        }
    }
}
enum V2: VersionedSchema {
    static let versionIdentifier = Schema.Version(2, 0, 0)
    static var models: [any PersistentModel.Type] { [Comic.self] }
    @Model final class Comic {
        @Attribute(.unique) var title: String
        var price: Int
        init(title: String, price: Int) {
            self.title = title
            self.price = price
        }
    }
}
enum ShopPlan: SchemaMigrationPlan {
    static var schemas: [any VersionedSchema.Type] {
        [V1.self, V2.self]
    }
    static var stages: [MigrationStage] { [merge] }
    static let merge = MigrationStage.custom(
        fromVersion: V1.self, toVersion: V2.self,
        willMigrate: { context in
            print("dọn trùng")
            let all = try context.fetch(FetchDescriptor<V1.Comic>(
                sortBy: [SortDescriptor(\.price, order: .reverse)]))
            var seen: Set<String> = []
            for comic in all
            where !seen.insert(comic.title).inserted {
                context.delete(comic)
            }
            try context.save()
        }, didMigrate: nil)
}

let place = ModelConfiguration(url: newStore("ke-hoach"))
do {
    let context = ModelContext(try ModelContainer(
        for: V1.Comic.self, configurations: place))
    context.insert(V1.Comic(title: "Conan", price: 5))
    context.insert(V1.Comic(title: "Conan", price: 7))
    context.insert(V1.Comic(title: "Shin", price: 3))
    try context.save()
}
let container = try ModelContainer(
    for: V2.Comic.self,
    migrationPlan: ShopPlan.self, configurations: place)
let comics = try ModelContext(container).fetch(
    FetchDescriptor<V2.Comic>(sortBy: [SortDescriptor(\.title)]))
print(comics.map { "\($0.title) \($0.price)" })`, frames: [
        { l: [1, 2, 3, 4, 5, 6], s: { v: 1 }, n: 'Ảnh chụp bản 1. Copy nguyên model cũ vào đây và **đừng sửa nữa**.' },
        { l: [12, 13, 14, 15, 16], s: { v: 1 }, n: 'Bản 2: «title» thành «.unique».' },
        { l: [24, 25, 26, 27, 28], s: { v: 1 }, n: 'Kế hoạch liệt kê các bản theo thứ tự và các bước giữa chúng.' },
        { l: [45, 46, 47, 48, 49, 50, 51, 52], s: { v: 1, r: ['Conan 5', 'Conan 7', 'Shin 3'] }, n: 'Kho cũ có hai cuốn “Conan”.' },
        { l: [54, 55, 56], s: { v: 1, r: ['Conan 5', 'Conan 7', 'Shin 3'] }, n: 'Mở kho với kế hoạch. SwiftData thấy kho đang ở bản 1.' },
        { l: [32, 33, 34, 35], s: { v: 1, r: ['Conan 7', 'Conan 5', 'Shin 3'] }, o: 'dọn trùng', n: '«willMigrate» thấy model bản 1. Xếp giá cao lên trước.' },
        { l: [36, 37, 38, 39, 41], s: { v: 1, r: ['Conan 7', 'Shin 3'] }, n: 'Tên gặp lần hai thì xoá. Giữ cuốn giá cao.' },
        { l: [57, 58, 59], s: { v: 2, r: ['Conan 7', 'Shin 3'] }, o: '["Conan 7", "Shin 3"]', n: 'Kho đã ở bản 2, không còn trùng.' }] }] },
    { t: 'Dùng trong app cho gọn', s: 'Dùng trong app', g: 'm', d: [`
Viết «V2.Comic» khắp nơi thì mệt. Đặt một **typealias** trỏ tới bản mới nhất, phần còn lại của app chỉ thấy «Comic».`,
      swift({ title: 'Trong app', lib: 1 })`
enum V1: VersionedSchema {
    static let versionIdentifier = Schema.Version(1, 0, 0)
    static var models: [any PersistentModel.Type] { [Comic.self] }
    @Model final class Comic {
        var title: String
        init(title: String) { self.title = title }
    }
}
enum ShopPlan: SchemaMigrationPlan {
    static var schemas: [any VersionedSchema.Type] { [V1.self] }
    static var stages: [MigrationStage] { [] }
}
typealias Comic = V1.Comic

@main
struct ComicShopApp: App {
    let container: ModelContainer
    init() {
        do {
            container = try ModelContainer(
                for: Comic.self, migrationPlan: ShopPlan.self)
        } catch {
            fatalError("Không mở được kho: \(error)")
        }
    }
    var body: some Scene {
        WindowGroup { Text("Tiệm truyện") }
            .modelContainer(container)
    }
}`, `
Nên bắt đầu có «V1» **ngay từ bản phát hành đầu tiên**. Sau này thêm «V2» chỉ là chép ra và sửa.

! Đã phát hành «V1» thì không sửa nó nữa. Sửa ảnh chụp cũ là SwiftData không nhận ra kho của người dùng.`,
      apple('documentation/swiftdata/versionedschema', 'VersionedSchema', 'documentation/swiftdata/migrationstage', 'MigrationStage')] }],
  quiz: [
    { q: 'Dọn món trùng trước khi thêm «.unique» thì viết ở đâu?', a: ['«didMigrate»', '«willMigrate»', '«init» của model'], c: 1, w: 'Phải dọn trước khi kho áp dụng luật mới.' },
    { q: 'Người dùng nhảy từ bản 1 lên bản 3 thì sao?', a: ['Hỏng', 'Chạy lần lượt 1 → 2 → 3', 'Phải cài lại'], c: 1, w: 'Vì vậy kế hoạch phải giữ đủ mọi bản đã phát hành.' },
    { q: 'Có nên sửa «V1» sau khi đã phát hành?', a: ['Có, cho gọn', 'Không bao giờ'], c: 1, w: 'Nó là ảnh chụp kho mà người dùng đang có.' },
    { q: 'Bản mới có cột «searchName» tính từ «title». Điền giá trị ở đâu?', a: ['«willMigrate»', '«didMigrate»', 'Trong «body» của màn hình'], c: 1, w: 'Cột mới chỉ tồn tại sau khi chuyển xong. «willMigrate» còn đang thấy model cũ.' }]
},
{
  id: 'lich-su', name: 'Lịch sử thay đổi', sum: 'Hỏi kho: từ lần trước tới giờ, ai đã đổi những gì.',
  steps: [
    { t: 'Cuốn nhật ký của kho', s: 'Nhật ký', g: 'k', d: [`
Kho cho biết **hiện giờ** có gì. Nó không nói **vừa rồi** có gì đổi, và do ai. Muốn biết mà không có nhật ký thì chỉ còn cách so từng món với bản chép từ lần trước.

**Từ iOS 18**, mỗi lần «save()» kho ghi một **transaction** vào nhật ký: ai lưu, lúc nào, thêm, sửa, xoá những gì.

Cần nó khi có người khác cũng ghi vào kho:

- Widget vừa đánh dấu trả truyện, app cần biết để cập nhật.
- Đồng bộ với server của bạn: chỉ gửi những gì **mới đổi**.

Mỗi transaction có một **token** như số trang. Nhớ token cuối cùng đã đọc, lần sau đọc tiếp từ đó.`],
      v: ['tabs', { title: 'Đọc nhật ký', tabs: [
        { name: 'Lần đầu', s: { from: 0, to: 3 }, n: 'Chưa có token nên đọc từ đầu. Nhớ lại token của trang 3.' },
        { name: 'Có thêm hai lần lưu', s: { from: 3, to: 3, all: 5 }, n: 'Widget vừa lưu hai lần. App chưa biết.' },
        { name: 'Lần sau', s: { from: 3, to: 5, all: 5 }, n: 'Hỏi “từ token 3 trở đi” thì chỉ ra trang 4 và 5.' }] }] },
    { t: 'Đọc nhật ký', s: 'fetchHistory', g: 'm', d: [`
Đặt «context.author» để biết ai lưu. «fetchHistory» trả về các transaction, mỗi cái có nhiều «changes».`,
      swift({ run: 'widget: thêm\nwidget: sửa giá\nwidget: xoá Conan' })`
@Model
final class Comic {
    @Attribute(.preserveValueOnDeletion) var title: String
    var price: Int
    init(title: String, price: Int) {
        self.title = title
        self.price = price
    }
}
let container = try ModelContainer(
    for: Comic.self,
    configurations: ModelConfiguration(url: newStore("nhat-ky")))
let context = ModelContext(container)
context.author = "widget"
let conan = Comic(title: "Conan", price: 5)
context.insert(conan)
try context.save()
conan.price = 6
try context.save()
context.delete(conan)
try context.save()

let history = try context.fetchHistory(
    HistoryDescriptor<DefaultHistoryTransaction>())
for transaction in history {
    let who = transaction.author ?? "không rõ"
    for change in transaction.changes {
        switch change {
        case .insert(_ as DefaultHistoryInsert<Comic>):
            print("\(who): thêm")
        case .update(let update as DefaultHistoryUpdate<Comic>):
            if update.updatedAttributes.contains(\.price) {
                print("\(who): sửa giá")
            }
        case .delete(let delete as DefaultHistoryDelete<Comic>):
            print("\(who): xoá \(delete.tombstone[\.title] ?? "?")")
        default: break
        }
    }
}`, `
Món đã xoá thì không đọc lại được. Muốn biết nó là gì, đánh dấu trước «@Attribute(.preserveValueOnDeletion)», giá trị đó còn lại trong **tombstone**.`] },
    { t: 'Chỉ đọc phần mới', s: 'Đọc từ token', g: 'm', d: [`
Lưu token lại (nó là «Codable»), lần sau lọc bằng «$0.token > last».`,
      swift({ run: 'lần 1: 1\nlần 2: 2\nlần 3: 0' })`
let container = try ModelContainer(
    for: Comic.self,
    configurations: ModelConfiguration(url: newStore("token")))
let context = ModelContext(container)

func readNew(after last: DefaultHistoryToken?,
             in context: ModelContext)
    throws -> [DefaultHistoryTransaction] {
    var request = HistoryDescriptor<DefaultHistoryTransaction>()
    if let last {
        request.predicate = #Predicate { $0.token > last }
    }
    return try context.fetchHistory(request)
}

var last: DefaultHistoryToken?
context.insert(Comic(title: "Conan", price: 5))
try context.save()
var fresh = try readNew(after: last, in: context)
print("lần 1:", fresh.count)
last = fresh.last?.token ?? last

for title in ["Shin", "Dora"] {
    context.insert(Comic(title: title, price: 3))
    try context.save()
}
fresh = try readNew(after: last, in: context)
print("lần 2:", fresh.count)
last = fresh.last?.token ?? last
print("lần 3:", try readNew(after: last, in: context).count)`, `
Nhật ký dài ra mãi. Mọi bên đọc xong rồi thì xoá phần cũ bằng «deleteHistory».

! Token cũ hơn phần đã xoá thì «fetchHistory» ném lỗi «historyTokenExpired». Gặp lỗi đó: bỏ token, đọc lại toàn bộ dữ liệu một lần.`,
      apple('documentation/swiftdata/fetching-and-filtering-time-based-model-changes', 'Fetching and filtering time-based model changes', 'videos/play/wwdc2024/10075/', 'WWDC24: Track model changes with SwiftData history')] }],
  quiz: [
    { q: 'Token để làm gì?', a: ['Đăng nhập', 'Đánh dấu đã đọc tới đâu trong nhật ký', 'Mã hoá kho'], c: 1, w: 'Lần sau chỉ hỏi những gì sau token đó.' },
    { q: 'Muốn biết tên cuốn vừa bị xoá thì cần gì?', a: ['Không thể', '«.preserveValueOnDeletion» trên «title»', '«.unique»'], c: 1, w: 'Giá trị được giữ lại trong «tombstone».' },
    { q: 'App bị mất token thì xử lý sao?', a: ['Dừng app', 'Đọc lại toàn bộ rồi nhớ token mới', 'Bỏ qua'], c: 1, w: 'Token hết hạn cũng xử lý như vậy.' },
    { q: 'Đồng bộ với server riêng: mỗi lần mở app gửi lên những gì mới đổi. Cách nào gọn nhất?', a: ['Gửi hết kho mỗi lần', 'Thêm cờ «isDirty» vào từng model và nhớ bật nó ở mọi chỗ sửa', 'Lưu token, đọc nhật ký từ token đó'], c: 2, w: 'Cờ thì có ngày quên bật, và món đã xoá thì chẳng còn chỗ để gắn cờ. Nhật ký ghi lại cả ba loại.' }]
},
{
  id: 'theo-doi', name: 'Theo dõi ngoài View', sum: 'Phản ứng với thay đổi ở chỗ không có SwiftUI, bằng hai thứ mới của iOS 27.',
  steps: [
    { t: 'ResultsObserver', s: 'ResultsObserver', g: 'k', d: [`
«@Query» chỉ sống trong View. **Từ iOS 27**, «ResultsObserver» làm đúng việc đó ở **bất cứ đâu**: một view model, một controller UIKit, phần logic của game.

Nó chỉ thấy dữ liệu **đã lưu**: «insert» mà chưa «save()» thì «results» chưa đổi.

Nó là «Observable»: đọc «observer.results» trong «body» hay trong «withContinuousObservation» thì được báo khi kết quả đổi.`,
      swift({ run: 'đang có 1\nđang có 2' })`
let container = try openShop(Comic.self).container
let context = container.mainContext
context.insert(Comic(title: "Conan", price: 5))
try context.save()

let observer = try ResultsObserver<Comic, Never>(
    modelContext: context)
print("đang có", observer.results.count)

context.insert(Comic(title: "Shin", price: 3))
try context.save()
try await Task.sleep(for: .milliseconds(300))
print("đang có", observer.results.count)`, `
Tham số «Never» nghĩa là không chia mục. Muốn chia thì ghi kiểu của tiêu đề và thêm «sectionBy:».

Trên iOS cũ hơn, cách thay thế là tự «fetch» lại sau mỗi lần lưu.`],
      v: ['sorter', { title: 'Dùng cái nào?', ask: 'Chỗ này nên dùng @Query hay ResultsObserver?', yes: '@Query', no: 'ResultsObserver', items: [
        { txt: 'Danh sách truyện trong một SwiftUI View', yes: true, why: 'Ngắn nhất, đúng chỗ của nó.' },
        { txt: 'Class tính số liệu cho màn hình thống kê', yes: false, why: 'Không phải View nên không có «@Query».' },
        { txt: 'Màn hình viết bằng UIKit', yes: false, why: 'UIKit không có môi trường của SwiftUI.' }] }] },
    { t: 'Chạy code mỗi khi đổi', s: 'Chạy khi đổi', g: 'm', d: [`
«withContinuousObservation» gọi closure mỗi khi thứ bạn đọc bên trong nó thay đổi. Giữ lại **token** nó trả về: bỏ token là ngừng theo dõi.`,
      swift({ title: 'View model có số liệu luôn đúng', lib: 1 })`
@MainActor @Observable
final class Stats {
    private(set) var stock = 0
    private let observer: ResultsObserver<Comic, Never>
    @ObservationIgnored
    private var token: ObservationTracking.Token?

    init(context: ModelContext) throws {
        observer = try ResultsObserver(modelContext: context)
        token = withContinuousObservation(options: .didSet) {
            [weak self] _ in
            guard let self else { return }
            stock = observer.results.reduce(0) { $0 + $1.stock }
        }
    }
}`] },
    { t: 'HistoryObserver: ai vừa ghi', s: 'HistoryObserver', g: 'm', d: [`
«HistoryObserver» không giữ dữ liệu. Nó chỉ **rung chuông**: «eventCounter» tăng khi nhật ký có trang mới. Nghe chuông rồi thì đọc nhật ký như chương 21.

Chọn cái nào? Cần **danh sách mới nhất** thì «ResultsObserver». Cần biết **cụ thể đã đổi gì**, để gửi đi hay ghi lại, thì «HistoryObserver» cùng với nhật ký.

Lọc được theo người ghi («authors») để không tự phản ứng với chính mình. Chạy thử trên macOS 27 thì lần reo đầu tiên có thể do người khác ghi, nên khi đọc nhật ký vẫn lọc theo «author».`,
      swift({ run: 'có tin mới: true' })`
let container = try ModelContainer(
    for: Comic.self,
    configurations: ModelConfiguration(url: newStore("chuong")))
let observer = try HistoryObserver(
    authors: ["widget"], modelContainer: container)
let before = observer.eventCounter

let widget = ModelContext(container)
widget.author = "widget"
widget.insert(Comic(title: "Conan", price: 5))
try widget.save()
try await Task.sleep(for: .milliseconds(500))
print("có tin mới:", observer.eventCounter > before)`,
      apple('documentation/swiftdata/resultsobserver', 'ResultsObserver', 'documentation/swiftdata/historyobserver', 'HistoryObserver', 'videos/play/wwdc2026/274/', 'WWDC26: What’s new in SwiftData')],
      v: ['tabs', { title: 'Widget vừa ghi vào kho', tabs: [
        { name: 'Yên ắng', s: { n: 0 }, n: '«eventCounter» đứng yên, app không phải hỏi kho liên tục.' },
        { name: 'Widget lưu', s: { n: 1 }, n: 'Kho có trang nhật ký mới, chuông reo.' },
        { name: 'App đọc nhật ký', s: { n: 1, r: 1 }, n: 'App gọi «fetchHistory» từ token cũ, rồi chỉ xử lý phần mới.' }] }] }],
  quiz: [
    { q: 'Cần danh sách luôn mới trong một class không phải View, trên iOS 27?', a: ['«@Query»', '«ResultsObserver»', '«Timer» gọi «fetch»'], c: 1, w: 'Nó làm việc của «@Query» nhưng ở bất cứ đâu.' },
    { q: 'Bỏ mất token của «withContinuousObservation» thì sao?', a: ['Vẫn chạy', 'Ngừng theo dõi', 'App dừng'], c: 1, w: 'Phải giữ nó trong một thuộc tính.' },
    { q: '«HistoryObserver» cho bạn biết gì?', a: ['Món nào vừa đổi', 'Chỉ là có thay đổi mới, bạn tự đọc nhật ký', 'Toàn bộ dữ liệu'], c: 1, w: 'Nó là cái chuông, không phải nội dung.' },
    { q: '«observer.results» không đổi dù vừa «context.insert(...)». Vì sao?', a: ['Nó chỉ thấy dữ liệu đã lưu, cần «save()»', 'Phải tạo observer mới', 'Vì thiếu «@Query»'], c: 0, w: 'Khác với «@Query» cùng context: ở đây phải lưu xong thì kết quả mới có món mới.' }]
});
