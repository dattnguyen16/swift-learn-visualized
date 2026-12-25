part('Khi app lớn lên',
{
  id: 'model-actor', name: '@ModelActor', sum: 'Làm việc nặng ở nền để màn hình không bị đứng.',
  steps: [
    { t: 'Mỗi context một chỗ đứng', s: 'Vì sao cần actor', g: 'v', d: [`
«@Query» và context của màn hình chạy trên **main actor**, nơi lo vẽ giao diện. Nếu bạn nhập vài nghìn cuốn ngay ở đó, app sẽ đứng hình.

Vì vậy việc nặng phải chuyển sang một **actor** khác. Actor là một class chỉ cho **một việc chạy bên trong nó tại một lúc**, ai ở ngoài muốn gọi thì phải «await».

Khi đó bạn phải nhớ rằng context và model **không được dùng chung** giữa hai actor. Điều đáng ngại là trình biên dịch **không phải lúc nào cũng nhắc**. Đoạn dưới đây sai mà vẫn biên dịch được:`, swift({ title: 'Đừng làm: mang model ra khỏi actor', run: 'không có lỗi nào' })`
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
Nếu dùng tiếp model đó ở đây, hai nơi sẽ cùng đọc và ghi một object, và app có thể sai số liệu hoặc dừng, lúc bị lúc không. Bước 4 sẽ chỉ cách làm đúng.

<p>Muốn hiểu kỹ về actor thì xem khoá <a href="../swift-concurrency/">Swift Concurrency</a>.</p>`],
      v: ['timeline', { title: 'Nhập 5.000 cuốn (số minh hoạ)', unit: 'giây', modes: [
        { name: 'Trên main actor', note: 'Suốt lúc nhập, màn hình không cuộn và cũng không bấm được.', lanes: [{ n: 'Main', segs: [[0, 1.5, 'vẽ', 'run'], [1.5, 6.5, 'nhập 5.000 cuốn', 'block'], [8, 2, 'vẽ', 'run']] }] },
        { name: 'Ở nền', note: 'Việc nặng nằm ở thread khác nên màn hình vẫn vẽ đều. Bước 2 và 3 sẽ chỉ cách làm.', lanes: [{ n: 'Main', segs: [[0, 1.5, 'vẽ', 'run'], [1.5, 2, 'vẽ', 'run'], [3.5, 2, 'vẽ', 'run'], [5.5, 2.5, 'vẽ', 'run'], [8, 2, 'vẽ', 'run']] }, { n: 'Kho', segs: [[1.5, 6.5, 'nhập 5.000 cuốn', 'other']] }] }] }] },
    { t: 'Actor có context riêng', s: '@ModelActor', g: 'm', d: [`
Bạn thêm **@ModelActor** trước một actor thì nó có sẵn «modelContext» của riêng mình và một «init(modelContainer:)». **Container** thì truyền thoải mái giữa các actor, còn context thì không.

~ Mỗi nhân viên có một mặt quầy riêng, và tất cả cùng nối vào một nhà kho. Không ai thò tay sang quầy người khác, họ chỉ gặp nhau qua kho.`, swift({ run: 'đã nhập 3\nmàn hình thấy 3' })`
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
Trước khi rời hàm, bạn nhớ gọi «save()», vì chưa lưu thì màn hình không thấy gì. Lưu xong, «@Query» sẽ tự cập nhật.`] },
    { t: 'Gọi từ đâu thì chạy ở đó', s: 'Rời main thread', g: 'v', d: [`
Có «@ModelActor» rồi vẫn chưa đủ. Khi chạy thử trên macOS 27, hàm của nó dùng **luôn thread của nơi gọi**. Nếu màn hình gọi thẳng thì việc nặng vẫn nằm trên main thread, và app vẫn đứng hình.

Vì vậy bạn nên gọi nó từ trong **Task.detached**, tức là một việc tách hẳn khỏi màn hình:`, swift({ run: 'gọi thẳng, trên main: true\nqua detached, trên main: false' })`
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
Các ví dụ ngắn trong khoá gọi thẳng cho dễ đọc. Còn với việc nặng trong app thật, bạn bọc lại như trên.

! Đừng chỉ tin vào chữ «actor». Khi nghi ngờ, bạn in «Thread.isMainThread» ngay trong hàm của actor để xem.`],
      v: ['tabs', { title: 'Màn hình cần nhập 5.000 cuốn', tabs: [
        { name: 'Gọi thẳng', s: { m: 1 }, n: 'Hàm của actor chạy ngay trên main thread, nên màn hình đứng tới khi xong.' },
        { name: 'Qua Task.detached', s: { m: 0 }, n: 'Hàm chạy trên thread khác. Màn hình vẫn vẽ, và nhận kết quả khi xong.' }] }] },
    { t: 'Truyền mã, không truyền model', s: 'Truyền mã', g: 'm', d: [`
«PersistentIdentifier» là **Sendable**, tức là gửi qua lại giữa các actor được. Bên nhận dùng «self[id, as:]» để lấy ra bản của riêng mình.

Theo chiều ngược lại, khi muốn đưa dữ liệu ra khỏi actor, bạn chép nó vào một struct nhỏ.`],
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
        { l: [10, 11, 12], s: { m: 'giá 5', w: 'giá 5' }, n: 'Actor lấy ra bản của riêng nó. Cuốn này có thể đã bị xoá nên phải «guard».' },
        { l: [13, 14], s: { m: 'giá 5', w: 'giá 6' }, n: 'Actor sửa bản của mình rồi lưu xuống kho.' },
        { l: [15], s: { m: 'giá 5', w: 'giá 6', back: 'struct' }, n: 'Actor chép ra một struct «Sendable» để mang về.' },
        { l: [27], s: { m: 'giá 5', w: 'giá 6', back: 'struct' }, o: 'Conan 6', n: 'Bên ngoài chỉ giữ struct chứ không giữ model.' }] }] },
    { t: 'Hàm phụ gọi từ actor', s: 'Mặc định MainActor', g: 'c', d: [`
Trong dự án app mới của Xcode, mọi thứ đều được coi là «@MainActor» nếu bạn không ghi gì. Class «@Model» đã được macro lo nên dùng trong actor được ngay, nhưng **hàm và kiểu phụ** bạn tự viết thì thuộc main actor, và actor ở nền không gọi thẳng được.

Bạn thêm «nonisolated» để nơi nào gọi cũng được:`, swift({ run: 'Conan' })`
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
Trong dự án dòng lệnh, từ «nonisolated» này thừa nhưng không sai.`, apple('documentation/swiftdata/modelactor', 'ModelActor', 'documentation/swiftdata/concurrency-support', 'Concurrency support')] }],
  quiz: [
    { q: 'Cái nào gửi được sang actor khác?', a: ['Object «Comic»', '«ModelContext»', '«ModelContainer» và «PersistentIdentifier»'], c: 2, w: 'Hai kiểu này là «Sendable», còn model và context thì gắn với một nơi.' },
    { q: 'Actor nhập xong mà quên «save()» thì màn hình thấy gì?', a: ['Dữ liệu mới', 'Không có gì mới', 'Lỗi'], c: 1, w: 'Thay đổi vẫn còn nằm trong context của actor.' },
    { q: 'Trong app mới, actor ở nền gọi hàm phụ của bạn thì báo lỗi. Vì sao?', a: ['Actor không gọi được hàm bên ngoài', 'Hàm mặc định thuộc main actor, cần thêm «nonisolated»', 'Quên «save()»'], c: 1, w: 'Dự án mới đặt mặc định MainActor cho mọi hàm và kiểu bạn viết.' },
    { q: 'Actor trả về một object «Comic» và code biên dịch được. Vậy có ổn không?', a: ['Ổn, Swift 6 đã kiểm tra', 'Không, model gắn với context của actor đó'], c: 1, w: 'Trình biên dịch không bắt được hết. Bạn hãy trả về mã hoặc một struct.' },
    { q: 'Nút bấm gọi thẳng một hàm nặng của «@ModelActor». Màn hình có bị đứng không?', a: ['Không, actor luôn chạy ở nền', 'Có, hàm chạy trên thread của nơi gọi'], c: 1, w: 'Bạn phải bọc lời gọi trong «Task.detached» thì việc nặng mới rời khỏi main thread.' }]
},
{
  id: 'nhap-lon', name: 'Nhập hàng nghìn dòng', sum: 'Nhập dữ liệu lớn: chia lô, giải phóng bộ nhớ, dừng được, và không bị trùng.',
  steps: [
    { t: 'Một lần save quá to', s: 'Vấn đề', g: 'v', d: [`
Nếu nhập 50.000 dòng rồi mới «save()» một lần, bạn sẽ gặp ba vấn đề:

- **Bộ nhớ** phình ra, vì context phải giữ mọi object chưa lưu.
- Lần ghi cuối **rất lâu**. SQLite chỉ cho một bên ghi tại một lúc, nên nơi nào cần lưu cũng phải chờ.
- Lỗi ở dòng cuối thì **mất hết**.

Còn nếu «save()» sau **từng** dòng thì lại chậm theo kiểu khác, vì lần ghi nào cũng tốn thêm một khoản thời gian cố định.

~ Khi chuyển kho bằng xe đẩy, bạn không bê từng cuốn, mà cũng không chất cả kho lên một xe.`],
      v: ['tabs', { title: 'Nhập 5.000 cuốn', tabs: [
        { name: 'Mỗi cuốn một save', s: { m: 1, t: 5000 }, n: 'Bộ nhớ nhẹ nhưng phải ghi 5.000 lần.' },
        { name: 'Một save cuối', s: { m: 5000, t: 1 }, n: 'Chỉ ghi một lần nhưng phải giữ 5.000 object, và có lỗi là mất hết.' },
        { name: 'Lô 500', s: { m: 500, t: 10 }, n: 'Chỉ ghi 10 lần và không bao giờ giữ quá 500 object. Khi có lỗi cũng chỉ mất một lô.' }] }] },
    { t: 'Mỗi lô một context', s: 'Chia lô', g: 'm', d: [`
Bạn dùng một context mới cho từng lô. Nhập xong một lô thì context đó biến mất, kéo theo mọi object nó đang giữ, nên bộ nhớ không phình lên.

Mỗi lô thường từ vài trăm tới vài nghìn mục, tuỳ từng mục nặng hay nhẹ. Bạn nên đo trên máy thật, và nhớ rằng lô càng lớn thì khi có lỗi càng mất nhiều.`],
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
        { l: [10], s: { left: 5, ctx: 0, db: 0 }, n: 'Đầu mỗi lô, code hỏi xem có ai huỷ việc này không. Nếu có thì dừng ở đây, còn các lô trước đã an toàn.' },
        { l: [12, 13, 14, 15, 16], s: { left: 3, ctx: 2, db: 0 }, n: 'Context mới, nhận hai cuốn.' },
        { l: [17, 18, 19], s: { left: 3, ctx: 0, db: 2 }, o: 'xong 2', n: 'Lưu xong, ra khỏi vòng lặp thì context biến mất.' },
        { l: [12, 13, 14, 15, 16], s: { left: 1, ctx: 2, db: 2 }, n: 'Lô thứ hai.' },
        { l: [17, 18, 19], s: { left: 1, ctx: 0, db: 4 }, o: 'xong 4', n: 'Con số này cũng dùng để vẽ thanh tiến trình.' },
        { l: [27, 28], s: { left: 0, ctx: 0, db: 5 }, o: 'xong 5\ntrong kho: 5', n: 'Lô cuối chỉ còn một cuốn, vậy là đủ năm.' }] }] },
    { t: 'Nhập lại không bị trùng', s: 'Nhập lại', g: 'm', d: [`
Người dùng có thể bấm nhập hai lần, hoặc lần trước bị dừng giữa chừng. Nếu mỗi cuốn có một mã riêng và được đánh dấu «.unique», nhập lại chỉ đơn giản là **cập nhật**.`, swift({ run: '3\n3' })`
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
Khi đọc JSON từ mạng, bạn giải mã thành struct trước (như «Row») rồi mới tạo model. Đừng gắn cấu trúc của server thẳng vào model, vì khi server đổi thì kho cũng phải đổi theo.`, apple('videos/play/wwdc2026/8017/', 'WWDC26: SwiftData Group Lab')] }],
  quiz: [
    { q: 'Vì sao mỗi lô dùng một context mới?', a: ['Để ghi song song', 'Để object của lô cũ được giải phóng', 'SwiftData bắt buộc'], c: 1, w: 'Khi context mất đi, những object nó giữ cũng được giải phóng theo.' },
    { q: 'Đang nhập giữa chừng thì bị huỷ. Những lô trước đó thì sao?', a: ['Mất hết', 'Đã nằm trong kho', 'Bị khoá'], c: 1, w: 'Lô nào làm xong cũng đã được «save()» riêng.' },
    { q: 'Hai context cùng «save()» một lúc thì sao?', a: ['Ghi song song', 'Lần lượt, một bên chờ', 'Hỏng tệp'], c: 1, w: 'SQLite cho nhiều bên cùng đọc, nhưng chỉ một bên được ghi.' },
    { q: 'Khách bấm Huỷ khi đang nhập tới lô thứ 7. Vì sao app vẫn chạy thêm một chút rồi mới dừng?', a: ['Vì «Task» không huỷ được', 'Vì code chỉ hỏi “có ai huỷ không” ở đầu mỗi lô, nên lô đang làm vẫn làm cho xong', 'Vì SQLite bị khoá'], c: 1, w: 'Đó là chủ ý. Dừng ở ranh giới giữa hai lô thì kho không bao giờ có lô nào làm dở.' },
    { q: 'Bạn nhập 10.000 dòng từ server, trong đó có vài cuốn khách đã tự ghi chú. Dùng «.unique» rồi «insert» hết thì có rủi ro gì?', a: ['Không có', 'Cuốn mới ghi đè cả cuốn cũ, nên ghi chú của khách có thể mất', 'Bị trùng dữ liệu'], c: 1, w: 'Kho ghi đè mọi thuộc tính của cuốn cũ. Muốn giữ phần của khách, bạn tìm cuốn cũ rồi chỉ sửa những cột đến từ server.' }]
},
{
  id: 'doi-cau-truc', name: 'Đổi cấu trúc dữ liệu', sum: 'Thêm, xoá, đổi tên thuộc tính khi người dùng đã có sẵn dữ liệu.',
  steps: [
    { t: 'Kho cũ, model mới', s: 'Kho cũ, model mới', g: 'k', d: [`
Bản 1 của app đã ghi dữ liệu theo model cũ, rồi bản 2 đổi model. Khi người dùng mở bản 2 lần đầu, SwiftData phải **chuyển đổi** (migration) kho cũ sang cấu trúc mới.

~ Sổ cũ có ba cột, sổ mới có bốn cột. Bạn chép từng dòng sang, còn cột mới thì điền giá trị mặc định.

Có nhiều thay đổi SwiftData tự làm được, gọi là **lightweight migration**:

- Thêm thuộc tính **optional** hoặc **có giá trị mặc định**.
- Bỏ thuộc tính.
- Thêm model, thêm quan hệ.
- Đổi tên, nếu bạn khai báo tên cũ.

Đây là phần cần cẩn thận nhất khi app có lưu dữ liệu. Code sai thì bạn ra bản sửa được, còn dữ liệu của người dùng đã hỏng thì **không bản cập nhật nào cứu được**.`],
      v: ['sorter', { title: 'SwiftData tự làm được không?', ask: 'Model đổi như vậy thì kho cũ có tự chuyển được không?', yes: 'Tự làm được', no: 'Cần bạn giúp', items: [
        { code: '// thêm\nvar shelf: String = "A"', yes: true, why: 'Đã có giá trị mặc định để điền cho dữ liệu cũ.' },
        { code: '// thêm\nvar shelf: String', yes: false, why: 'Không có gì để điền cho dữ liệu cũ, nên kho không mở được.' },
        { code: '// thêm\nvar dueDate: Date?', yes: true, why: 'Món cũ nhận «nil».' },
        { code: '// tách "Conan 5"\n// thành tên và số tập', yes: false, why: 'Giá trị phải được tính lại, mà chỉ bạn mới biết cách tách.' },
        { code: '// bỏ hẳn\nvar note: String', yes: true, why: 'Cột cũ bị bỏ, và dữ liệu trong đó mất luôn.' }] }] },
    { t: 'Giá trị mặc định cứu bạn', s: 'Thêm thuộc tính', g: 'c', d: [`
Trong đoạn dưới, hai «enum» chỉ dùng để đặt hai phiên bản của cùng một class cạnh nhau. Kho được ghi bằng bản cũ rồi mở bằng bản mới.`, swift({ run: 'Conan, kệ A' })`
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
Giá trị mặc định phải ghi **ngay tại thuộc tính**. Gán trong «init» thì không tính, vì lúc chuyển đổi không có ai gọi «init».`] },
    { t: 'Đổi tên mà không mất dữ liệu', s: 'Đổi tên', g: 'm', d: [`
Bạn chỉ đổi «title» thành «name», nhưng với SwiftData thì đó là **bỏ một cột và thêm một cột**, nên dữ liệu cũ mất hết:`, swift({ title: 'Quên khai báo: mất tên', run: 'tên: []' })`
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
print("tên: [\(comic.name)]")`, `
Để giữ lại dữ liệu, bạn ghi tên cũ bằng «originalName»:`, swift({ title: 'Khai báo tên cũ: còn nguyên', run: 'tên: [Conan]' })`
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
! Đoạn đầu tiên mất dữ liệu mà **không báo lỗi gì**. Vì vậy mỗi khi đổi tên, bạn hãy thử với một kho cũ có sẵn dữ liệu.`],
      v: ['tabs', { title: 'title đổi thành name', tabs: [
        { name: 'Kho cũ', s: { o: 'Conan' }, n: 'Cột «title» có chữ “Conan”.' },
        { name: 'Không khai báo', s: { o: 'Conan', n: '""' }, n: 'Cột «title» bị bỏ, còn cột «name» thì mới toanh và trống.' },
        { name: 'originalName: "title"', s: { o: 'Conan', n: 'Conan', k: 1 }, n: 'SwiftData biết hai tên này là cùng một cột nên giữ nguyên dữ liệu.' }] }] },
    { t: 'Khi nào thì hỏng', s: 'Khi nào thì hỏng', g: 'v', d: [`
Nếu bạn thêm một thuộc tính **không optional, cũng không có mặc định**, SwiftData không biết điền gì cho dữ liệu cũ, và việc mở kho thất bại:`, swift({ run: 'Không mở được kho' })`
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
Trên máy mình, bạn thường không thấy lỗi này vì hay xoá app rồi cài lại, còn người dùng thì không làm vậy. Để tránh, bạn nên tập vài thói quen:

- Mỗi lần phát hành, **giữ lại một tệp kho** của bản đó để thử về sau.
- Thuộc tính nào thêm sau thì để optional hoặc cho giá trị mặc định.
- Với thay đổi khó hơn, bạn viết kế hoạch chuyển đổi, sẽ học ở chương sau.`, apple('documentation/swiftdata/schemamigrationplan', 'SchemaMigrationPlan', 'videos/play/wwdc2025/291/', 'WWDC25: Inheritance and schema migration')] }],
  quiz: [
    { q: 'Thêm «var rating: Int» vào model đã phát hành thì sao?', a: ['Tự điền 0', 'Mở kho thất bại', 'Dữ liệu cũ bị xoá'], c: 1, w: 'Bạn nên viết «var rating: Int = 0» hoặc «Int?».' },
    { q: 'Bạn đổi tên thuộc tính mà quên «originalName» thì sao?', a: ['Báo lỗi biên dịch', 'Dữ liệu cột cũ mất trong im lặng', 'Vẫn giữ được'], c: 1, w: 'SwiftData hiểu là bạn đã bỏ một cột và thêm một cột khác.' },
    { q: 'Vì sao lỗi chuyển đổi hay lọt tới người dùng?', a: ['Vì iOS khác nhau', 'Vì lúc phát triển hay cài app mới tinh, không có kho cũ', 'Vì thiếu mạng'], c: 1, w: 'Vì vậy bạn nên giữ lại tệp kho của từng bản để thử.' },
    { q: 'App chạy tốt trên máy bạn, nhưng vừa lên App Store thì nhiều người mở không lên. Bản này có thêm một thuộc tính. Bạn nghi điều gì trước?', a: ['Máy chủ của Apple', 'Thuộc tính mới không optional và không có mặc định, kho cũ không chuyển được', 'Người dùng hết dung lượng'], c: 1, w: 'Máy bạn hay cài mới nên không có kho cũ, còn người dùng thì ai cũng có.' }]
},
{
  id: 'tu-chuyen-doi', name: 'Kế hoạch chuyển đổi', sum: 'Đánh số phiên bản cho cấu trúc và tự viết những bước chuyển khó.',
  steps: [
    { t: 'Chụp lại từng phiên bản', s: 'VersionedSchema', g: 'k', d: [`
Khi một thay đổi không tự làm được, bạn phải kể cho SwiftData nghe **lịch sử** của các model:

- **VersionedSchema** là ảnh chụp mọi model ở một phiên bản.
- **SchemaMigrationPlan** là danh sách phiên bản và cách đi từ bản này sang bản kế tiếp.
- **MigrationStage** là một bước chuyển, «.lightweight» hoặc «.custom».

Người dùng có bỏ qua vài bản cập nhật cũng không sao, vì SwiftData sẽ đi lần lượt từng bước một.

~ Sổ mẫu năm 1 được chép sang mẫu năm 2, rồi từ mẫu năm 2 sang năm 3. Bạn không phải nghĩ cách nhảy thẳng từ năm 1 sang năm 3.`],
      v: ['tabs', { title: 'Người dùng đang ở bản nào?', tabs: [
        { name: 'Từ bản 1', s: { at: 0 }, n: 'SwiftData chạy cả hai bước, từ 1 lên 2 rồi từ 2 lên 3.' },
        { name: 'Từ bản 2', s: { at: 1 }, n: 'SwiftData chỉ chạy bước từ 2 lên 3.' },
        { name: 'Cài mới', s: { at: 2 }, n: 'SwiftData tạo thẳng kho bản 3, không có gì để chuyển.' }] }] },
    { t: 'Viết kế hoạch', s: 'Viết kế hoạch', g: 'm', d: [`
Giả sử bản 2 muốn «title» **không được trùng**, nhưng kho cũ đang có hai cuốn “Conan”. Bạn phải gộp chúng trước khi chuyển.

- «willMigrate» chạy **trước** khi chuyển và thấy model **cũ**. Việc dọn dẹp nằm ở đây.
- «didMigrate» chạy **sau** khi chuyển và thấy model **mới**. Bạn điền các cột mới ở đây.

Trong cả hai, bạn đều phải tự gọi «save()».`],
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
        { l: [1, 2, 3, 4, 5, 6], s: { v: 1 }, n: 'Đây là ảnh chụp bản 1. Bạn chép nguyên model cũ vào đây và **đừng sửa nữa**.' },
        { l: [12, 13, 14, 15, 16], s: { v: 1 }, n: 'Bản 2: «title» thành «.unique».' },
        { l: [24, 25, 26, 27, 28], s: { v: 1 }, n: 'Kế hoạch liệt kê các bản theo thứ tự và các bước giữa chúng.' },
        { l: [45, 46, 47, 48, 49, 50, 51, 52], s: { v: 1, r: ['Conan 5', 'Conan 7', 'Shin 3'] }, n: 'Kho cũ có hai cuốn “Conan”.' },
        { l: [54, 55, 56], s: { v: 1, r: ['Conan 5', 'Conan 7', 'Shin 3'] }, n: 'Mở kho với kế hoạch. SwiftData thấy kho đang ở bản 1.' },
        { l: [32, 33, 34, 35], s: { v: 1, r: ['Conan 7', 'Conan 5', 'Shin 3'] }, o: 'dọn trùng', n: '«willMigrate» thấy model bản 1, và xếp giá cao lên trước.' },
        { l: [36, 37, 38, 39, 41], s: { v: 1, r: ['Conan 7', 'Shin 3'] }, n: 'Tên nào gặp lần thứ hai thì xoá, nên cuốn giá cao được giữ lại.' },
        { l: [57, 58, 59], s: { v: 2, r: ['Conan 7', 'Shin 3'] }, o: '["Conan 7", "Shin 3"]', n: 'Kho đã ở bản 2, không còn trùng.' }] }] },
    { t: 'Dùng trong app cho gọn', s: 'Dùng trong app', g: 'm', d: [`
Viết «V2.Comic» ở khắp nơi thì rất mệt. Bạn đặt một **typealias** trỏ tới bản mới nhất, và phần còn lại của app chỉ thấy «Comic».`, swift({ title: 'Trong app', lib: 1 })`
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
Bạn nên có «V1» **ngay từ bản phát hành đầu tiên**. Sau này khi cần «V2», bạn chỉ việc chép ra và sửa.

! Khi đã phát hành «V1» thì đừng sửa nó nữa. Sửa ảnh chụp cũ sẽ khiến SwiftData không nhận ra kho của người dùng.`, apple('documentation/swiftdata/versionedschema', 'VersionedSchema', 'documentation/swiftdata/migrationstage', 'MigrationStage')] }],
  quiz: [
    { q: 'Việc dọn những cuốn trùng trước khi thêm «.unique» thì viết ở đâu?', a: ['«didMigrate»', '«willMigrate»', '«init» của model'], c: 1, w: 'Bạn phải dọn xong trước khi kho áp dụng luật mới.' },
    { q: 'Người dùng nhảy từ bản 1 lên bản 3 thì sao?', a: ['Hỏng', 'Chạy lần lượt 1 → 2 → 3', 'Phải cài lại'], c: 1, w: 'Vì vậy kế hoạch phải giữ đủ mọi bản đã từng phát hành.' },
    { q: 'Có nên sửa «V1» sau khi đã phát hành?', a: ['Có, cho gọn', 'Không bao giờ'], c: 1, w: '«V1» là ảnh chụp đúng kho mà người dùng đang có.' },
    { q: 'Bản mới có cột «searchName» tính từ «title». Bạn điền giá trị ở đâu?', a: ['«willMigrate»', '«didMigrate»', 'Trong «body» của màn hình'], c: 1, w: 'Cột mới chỉ có sau khi chuyển xong, còn trong «willMigrate» bạn vẫn đang thấy model cũ.' }]
},
{
  id: 'lich-su', name: 'Lịch sử thay đổi', sum: 'Hỏi kho xem từ lần trước tới giờ, ai đã đổi những gì.',
  steps: [
    { t: 'Cuốn nhật ký của kho', s: 'Nhật ký', g: 'k', d: [`
Kho cho biết **hiện giờ** có gì, chứ không cho biết **vừa rồi** có gì thay đổi và do ai. Nếu không có nhật ký, bạn chỉ còn cách so từng mục với bản chép từ lần trước.

**Từ iOS 18**, mỗi lần «save()», kho ghi một **transaction** vào nhật ký: ai lưu, lúc nào, đã thêm, sửa, xoá những gì. Bạn cần nó khi có nơi khác cũng ghi vào kho:

- Widget vừa đánh dấu trả truyện, và app cần biết để cập nhật.
- App đồng bộ với server của bạn và chỉ muốn gửi những gì **mới đổi**.

Mỗi transaction có một **token**, giống như số trang của cuốn nhật ký. Bạn nhớ token cuối cùng đã đọc để lần sau đọc tiếp từ đó.`],
      v: ['tabs', { title: 'Đọc nhật ký', tabs: [
        { name: 'Lần đầu', s: { from: 0, to: 3 }, n: 'Chưa có token nên app đọc từ đầu, rồi nhớ lại token của trang 3.' },
        { name: 'Có thêm hai lần lưu', s: { from: 3, to: 3, all: 5 }, n: 'Widget vừa lưu hai lần, nhưng app chưa biết.' },
        { name: 'Lần sau', s: { from: 3, to: 5, all: 5 }, n: 'App hỏi “từ token 3 trở đi” thì chỉ nhận về trang 4 và 5.' }] }] },
    { t: 'Đọc nhật ký', s: 'fetchHistory', g: 'm', d: [`
Bạn đặt «context.author» để về sau biết ai đã lưu. Còn «fetchHistory» trả về các transaction, mỗi transaction có nhiều «changes».`, swift({ run: 'widget: thêm\nwidget: sửa giá\nwidget: xoá Conan' })`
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
Dữ liệu đã xoá thì không đọc lại được nữa. Nếu muốn biết đó là cuốn nào, bạn phải đánh dấu từ trước bằng «@Attribute(.preserveValueOnDeletion)». Giá trị của thuộc tính đó sẽ còn lại trong **tombstone**.`] },
    { t: 'Chỉ đọc phần mới', s: 'Đọc từ token', g: 'm', d: [`
Token là «Codable» nên bạn lưu lại được. Lần sau, bạn lọc bằng «$0.token > last» để chỉ lấy phần mới.`, swift({ run: 'lần 1: 1\nlần 2: 2\nlần 3: 0' })`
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
Nhật ký cứ dài ra mãi, nên khi mọi nơi đã đọc xong, bạn xoá phần cũ bằng «deleteHistory».

! Nếu token của bạn cũ hơn phần đã xoá, «fetchHistory» ném lỗi «historyTokenExpired». Khi gặp lỗi đó, bạn bỏ token đi và đọc lại toàn bộ dữ liệu một lần.`, apple('documentation/swiftdata/fetching-and-filtering-time-based-model-changes', 'Fetching and filtering time-based model changes', 'videos/play/wwdc2024/10075/', 'WWDC24: Track model changes with SwiftData history')] }],
  quiz: [
    { q: 'Token dùng để làm gì?', a: ['Đăng nhập', 'Đánh dấu đã đọc tới đâu trong nhật ký', 'Mã hoá kho'], c: 1, w: 'Nhờ nó, lần sau bạn chỉ cần hỏi những gì xảy ra sau token đó.' },
    { q: 'Muốn biết tên cuốn truyện vừa bị xoá thì cần gì?', a: ['Không thể', '«.preserveValueOnDeletion» trên «title»', '«.unique»'], c: 1, w: 'Giá trị của thuộc tính này được giữ lại trong «tombstone».' },
    { q: 'App bị mất token thì xử lý sao?', a: ['Dừng app', 'Đọc lại toàn bộ rồi nhớ token mới', 'Bỏ qua'], c: 1, w: 'Khi token hết hạn, bạn cũng xử lý y như vậy.' },
    { q: 'Mỗi lần mở app, bạn muốn gửi lên server riêng những gì mới đổi. Cách nào gọn nhất?', a: ['Gửi hết kho mỗi lần', 'Thêm cờ «isDirty» vào từng model và nhớ bật nó ở mọi nơi có sửa', 'Lưu token, đọc nhật ký từ token đó'], c: 2, w: 'Dùng cờ thì sẽ có lúc quên bật, mà cuốn đã xoá thì chẳng còn chỗ để gắn cờ. Nhật ký thì ghi lại cả thêm, sửa lẫn xoá.' }]
},
{
  id: 'theo-doi', name: 'Theo dõi ngoài View', sum: 'Phản ứng với thay đổi ở nơi không có SwiftUI, bằng hai công cụ mới của iOS 27.',
  steps: [
    { t: 'ResultsObserver', s: 'ResultsObserver', g: 'k', d: [`
«@Query» chỉ dùng được trong View. **Từ iOS 27**, «ResultsObserver» làm đúng việc đó ở **bất cứ đâu**, từ một view model, một controller UIKit cho tới phần xử lý của một trò chơi.

Vì nó là «Observable», bạn đọc «observer.results» trong «body» hay trong «withContinuousObservation» thì sẽ được báo mỗi khi kết quả đổi.`, swift({ run: 'đang có 1\nđang có 2' })`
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
Tham số «Never» trong ví dụ nghĩa là không chia mục. Khi muốn chia, bạn ghi kiểu của tiêu đề vào đó và thêm «sectionBy:».

! Nó chỉ thấy dữ liệu **đã lưu**. Nếu bạn «insert» mà chưa «save()», «results» vẫn như cũ.

Trên iOS cũ hơn, bạn phải tự «fetch» lại sau mỗi lần lưu.`],
      v: ['sorter', { title: 'Dùng cái nào?', ask: 'Chỗ này nên dùng @Query hay ResultsObserver?', yes: '@Query', no: 'ResultsObserver', items: [
        { txt: 'Danh sách truyện trong một SwiftUI View', yes: true, why: 'Cách này ngắn nhất và dùng đúng chỗ của nó.' },
        { txt: 'Class tính số liệu cho màn hình thống kê', yes: false, why: 'Class này không phải View nên không dùng được «@Query».' },
        { txt: 'Màn hình viết bằng UIKit', yes: false, why: 'UIKit không có environment của SwiftUI.' }] }] },
    { t: 'Chạy code mỗi khi đổi', s: 'Chạy khi đổi', g: 'm', d: [`
«withContinuousObservation» gọi lại closure mỗi khi có thay đổi ở những gì bạn đọc bên trong nó. Bạn phải giữ **token** mà nó trả về, vì bỏ token đi là ngừng theo dõi.`, swift({ title: 'View model có số liệu luôn đúng', lib: 1 })`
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
«HistoryObserver» không giữ dữ liệu mà chỉ **rung chuông**: «eventCounter» tăng lên khi nhật ký có trang mới. Nghe chuông rồi, bạn đọc nhật ký như ở chương 21.`, swift({ run: 'có tin mới: true' })`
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
print("có tin mới:", observer.eventCounter > before)`, `
Khi cần **danh sách mới nhất**, bạn dùng «ResultsObserver». Khi cần biết **cụ thể đã đổi gì** để gửi đi hay ghi lại, bạn dùng «HistoryObserver» cùng với nhật ký.

Bạn lọc được theo người ghi bằng «authors», để app không phản ứng với chính những gì nó vừa ghi. Tuy vậy, khi chạy thử trên macOS 27, lần rung đầu tiên có thể do người khác ghi, nên lúc đọc nhật ký bạn vẫn phải lọc theo «author».`, apple('documentation/swiftdata/resultsobserver', 'ResultsObserver', 'documentation/swiftdata/historyobserver', 'HistoryObserver', 'videos/play/wwdc2026/274/', 'WWDC26: What’s new in SwiftData')],
      v: ['tabs', { title: 'Widget vừa ghi vào kho', tabs: [
        { name: 'Yên ắng', s: { n: 0 }, n: '«eventCounter» đứng yên, và app không phải hỏi kho liên tục.' },
        { name: 'Widget lưu', s: { n: 1 }, n: 'Nhật ký có trang mới nên chuông rung.' },
        { name: 'App đọc nhật ký', s: { n: 1, r: 1 }, n: 'App gọi «fetchHistory» từ token cũ, rồi chỉ xử lý phần mới.' }] }] }],
  quiz: [
    { q: 'Trên iOS 27, một class không phải View cần danh sách luôn mới. Dùng gì?', a: ['«@Query»', '«ResultsObserver»', '«Timer» gọi «fetch»'], c: 1, w: 'Nó làm cùng việc với «@Query» nhưng dùng được ở bất cứ đâu.' },
    { q: 'Nếu không giữ token của «withContinuousObservation» thì sao?', a: ['Vẫn chạy', 'Ngừng theo dõi', 'App dừng'], c: 1, w: 'Bạn phải giữ token trong một thuộc tính.' },
    { q: '«HistoryObserver» cho bạn biết gì?', a: ['Mục nào vừa đổi', 'Chỉ là có thay đổi mới, bạn tự đọc nhật ký', 'Toàn bộ dữ liệu'], c: 1, w: 'Nó chỉ rung chuông, còn nội dung thì nằm trong nhật ký.' },
    { q: '«observer.results» không đổi dù vừa «context.insert(...)». Vì sao?', a: ['Nó chỉ thấy dữ liệu đã lưu, cần «save()»', 'Phải tạo observer mới', 'Vì thiếu «@Query»'], c: 0, w: 'Khác với «@Query» trên cùng context, ở đây bạn phải lưu xong thì kết quả mới có thêm cuốn mới.' }]
});
