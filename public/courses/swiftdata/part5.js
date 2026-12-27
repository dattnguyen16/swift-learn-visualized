part('Chạy nền và nâng cấp',
{
  id: 'model-actor', name: 'Chạy việc nặng ở nền', sum: 'Nhập và tính toán nhiều dữ liệu mà màn hình vẫn cuộn mượt.',
  steps: [
    { t: 'Context và model không dùng chung giữa các actor', s: 'Vì sao cần actor', g: 'v', d: [`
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
Model trong ví dụ thuộc về context của «Warehouse». Nếu bạn dùng tiếp nó ở đây, hai nơi sẽ cùng đọc và ghi một object, và app có thể sai số liệu hoặc dừng, lúc bị lúc không. Bước 4 sẽ chỉ cách làm đúng.

<p>Muốn hiểu kỹ về actor thì xem khoá <a href="../swift-concurrency/">Swift Concurrency</a>.</p>`],
      v: ['timeline', { title: 'Nhập 5.000 cuốn (số minh hoạ)', unit: 'giây', modes: [
        { name: 'Trên main actor', note: 'Suốt lúc nhập, màn hình không cuộn và cũng không bấm được.', lanes: [{ n: 'Main', segs: [[0, 1.5, 'vẽ', 'run'], [1.5, 6.5, 'nhập 5.000 cuốn', 'block'], [8, 2, 'vẽ', 'run']] }] },
        { name: 'Ở nền', note: 'Việc nặng nằm ở thread khác nên màn hình vẫn vẽ đều. Bước 2 và 3 sẽ chỉ cách làm.', lanes: [{ n: 'Main', segs: [[0, 1.5, 'vẽ', 'run'], [1.5, 2, 'vẽ', 'run'], [3.5, 2, 'vẽ', 'run'], [5.5, 2.5, 'vẽ', 'run'], [8, 2, 'vẽ', 'run']] }, { n: 'Kho', segs: [[1.5, 6.5, 'nhập 5.000 cuốn', 'other']] }] }] }] },
    { t: 'Tạo actor có context riêng', s: '@ModelActor', g: 'm', d: [`
Bạn thêm **@ModelActor** trước một actor thì nó có sẵn «modelContext» của riêng mình và một «init(modelContainer:)». **Container** thì truyền thoải mái giữa các actor, còn context thì không.

~ Mỗi nhân viên có một mặt bàn riêng, và tất cả cùng nối vào một nhà kho. Không ai thò tay sang bàn người khác, họ chỉ gặp nhau qua kho.`, swift({ run: 'đã nhập 3\nmàn hình thấy 3' })`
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
Trước khi rời hàm, bạn nhớ gọi «save()», vì context của actor **không** tự lưu, mà chưa lưu thì màn hình không thấy gì. Lưu xong, «@Query» sẽ tự cập nhật.`] },
    { t: 'Gọi từ main thì vẫn chạy trên main', s: 'Rời main thread', g: 'v', d: [`
Có «@ModelActor» rồi vẫn chưa đủ. Khi chạy thử trên macOS 27, hàm của nó chạy **trên chính thread của nơi gọi**. Nếu màn hình gọi thẳng thì việc nặng vẫn nằm trên main thread, và app vẫn đứng hình. Actor bình thường không như vậy, chỉ riêng «@ModelActor» mới có cách chạy này.

Để rời khỏi main thread, bạn gọi nó từ trong **Task.detached**, tức là một việc tách hẳn khỏi màn hình:`, swift({ run: 'gọi thẳng, trên main: true\nqua detached, trên main: false' })`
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

! Đừng thấy chữ «actor» mà yên tâm. Khi nghi ngờ, bạn in «Thread.isMainThread» ngay trong hàm của actor để xem nó đang chạy ở đâu.`],
      v: ['tabs', { title: 'Bấm nút nhập 5.000 cuốn', tabs: [
        { name: 'Gọi thẳng', s: { m: 1 }, n: 'Hàm của actor chạy ngay trên main thread, nên màn hình đứng tới khi nhập xong.' },
        { name: 'Qua Task.detached', s: { m: 0 }, n: 'Hàm chạy trên một thread khác. Màn hình vẫn vẽ, và nhận kết quả khi xong.' }] }] },
    { t: 'Gửi mã thay vì gửi model', s: 'Gửi mã', g: 'm', d: [`
Khi muốn actor xử lý một cuốn cụ thể, bạn gửi **mã** của cuốn đó. «PersistentIdentifier» là **Sendable**, tức là gửi qua lại giữa các actor được, và bên nhận dùng «self[id, as:]» để lấy ra bản của riêng mình.

Theo chiều ngược lại, khi muốn đưa dữ liệu ra khỏi actor, bạn chép nó vào một struct nhỏ.`],
      v: ['trace', { title: 'Gửi mã vào actor, nhận struct về', code: swift({ run: 'Conan 6' })`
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
        { l: [19, 20, 21, 22, 23], s: { m: 'giá 5' }, n: 'Màn hình có cuốn «Conan», đã lưu nên có mã chính thức.' },
        { l: [24, 25], s: { m: 'giá 5', go: 'mã' }, n: 'Chỉ gửi mã vào actor.' },
        { l: [10, 11, 12], s: { m: 'giá 5', w: 'giá 5' }, n: 'Actor lấy ra bản của riêng nó. Cuốn này có thể đã bị xoá nên phải «guard».' },
        { l: [13, 14], s: { m: 'giá 5', w: 'giá 6' }, n: 'Actor sửa bản của mình rồi lưu xuống kho.' },
        { l: [15], s: { m: 'giá 5', w: 'giá 6', back: 'struct' }, n: 'Actor chép ra một struct «Sendable» để mang về.' },
        { l: [26, 27], s: { m: 'giá 5', w: 'giá 6', back: 'struct' }, o: 'Conan 6', n: 'Bên ngoài chỉ giữ struct chứ không giữ model của actor.' }] }] },
    { t: 'Hai context cùng sửa một dòng', s: 'Cùng sửa một dòng', g: 'v', d: [`
Bạn đang sửa giá “Conan” trên màn hình, đúng lúc đó việc nhập ở nền cập nhật số lượng của cuốn này. Hai context cùng giữ một bản “Conan”, và lần lượt cùng lưu:`, swift({ run: 'giá 5, còn 9' })`
let a = try openShop(Comic.self)
a.insert(Comic(title: "Conan", price: 5, stock: 4))
try a.save()
let b = ModelContext(a.container)

let mine = try a.fetch(FetchDescriptor<Comic>())[0]
let yours = try b.fetch(FetchDescriptor<Comic>())[0]
mine.price = 7
yours.stock = 9
try a.save()
try b.save()

let other = ModelContext(a.container)
let saved = try other.fetch(FetchDescriptor<Comic>())[0]
print("giá \(saved.price), còn \(saved.stock)")`, `
Giá 7 vừa sửa đã mất, dù hai bên sửa hai thuộc tính khác nhau và không có lỗi nào báo. Lý do là bên lưu sau ghi lại **cả dòng** theo bản của mình, mà trong bản đó giá vẫn là 5.

~ Hai nhân viên cùng chép một dòng sổ ra giấy rồi mỗi người sửa một ô. Ai dán tờ của mình vào sổ sau thì cả dòng theo tờ đó.

Để không mất dữ liệu, bạn nên tập ba thói quen:

- Đừng giữ model lâu trong một context chạy nền. Khi cần sửa thì «fetch» lại ngay trước đó, sửa xong thì «save()» luôn.
- Mỗi loại dữ liệu chỉ nên có **một nơi** được sửa. Chẳng hạn số lượng trên kệ thì luôn sửa trong «Warehouse».
- Với những con số quan trọng, ghi mỗi lần thay đổi thành **một dòng mới** rồi cộng lại, thay vì sửa một con số chung.`],
      v: ['tabs', { title: 'A sửa giá, B sửa số lượng', tabs: [
        { name: 'Cả hai cùng đọc', s: { a: 'giá 5, còn 4', d: 'giá 5, còn 4', b: 'giá 5, còn 4' }, n: 'Hai context có hai bản giống nhau của cùng một dòng.' },
        { name: 'A lưu', s: { a: 'giá 7, còn 4', d: 'giá 7, còn 4', b: 'giá 5, còn 9' }, n: 'Kho nhận giá 7. Bản của B vẫn ghi giá 5, vì B không hề biết.' },
        { name: 'B lưu', s: { a: 'giá 7, còn 4', d: 'giá 5, còn 9', b: 'giá 5, còn 9' }, n: 'B ghi cả dòng của mình xuống, nên giá quay về 5.' },
        { name: 'B đọc lại rồi mới sửa', s: { a: 'giá 7, còn 4', d: 'giá 7, còn 9', b: 'giá 7, còn 9' }, n: 'Nếu B «fetch» lại sau khi A lưu rồi mới sửa, dòng ghi xuống có đủ cả hai thay đổi.' }] }] },
    { t: 'Hàm phụ trong dự án mặc định MainActor', s: 'Mặc định MainActor', g: 'c', d: [`
Trong dự án app mới của Xcode, mọi khai báo đều được coi là «@MainActor» nếu bạn không ghi gì. Class «@Model» đã được macro lo nên dùng trong actor được ngay, nhưng **hàm và kiểu phụ** bạn tự viết thì thuộc main actor, và actor ở nền không gọi thẳng được.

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
Trong dự án dòng lệnh, từ «nonisolated» này thừa nhưng không sai.`, apple('documentation/swiftdata/modelactor', 'ModelActor', 'documentation/swiftdata/concurrencysupport', 'Concurrency support')] }],
  quiz: [
    { q: 'Cái nào gửi được sang actor khác?', a: ['«Comic» và «ModelContext»', '«ModelContext» và «PersistentIdentifier»', '«ModelContainer» và «PersistentIdentifier»'], c: 2, w: 'Hai kiểu này là «Sendable», còn model và context thì gắn với một nơi.' },
    { q: 'Actor nhập xong mà quên «save()» thì màn hình thấy gì?', a: ['Thấy dữ liệu mới ngay khi actor chạy xong', 'Không thấy gì mới', 'Thấy một lỗi báo là chưa lưu'], c: 1, w: 'Thay đổi vẫn còn nằm trong context của actor, mà context đó không tự lưu.' },
    { q: 'Actor trả về một object «Comic» và code biên dịch được. Vậy có ổn không?', a: ['Ổn, vì Swift 6 đã kiểm tra lúc biên dịch', 'Không, model gắn với context của actor đó', 'Ổn, miễn là bên ngoài chỉ đọc mà không sửa'], c: 1, w: 'Trình biên dịch không bắt được hết. Bạn hãy trả về mã hoặc một struct.' },
    { q: 'Bạn đã chuyển phần nhập truyện vào một «@ModelActor» rồi gọi «await warehouse.importComics(…)» từ nút bấm. Màn hình vẫn đứng lúc nhập. Vì sao?', a: ['Thiếu «save()» nên màn hình phải chờ kho', 'Hàm của actor chạy ngay trên main thread', 'Actor chỉ làm được một việc tại một lúc'], c: 1, w: 'Hàm của «@ModelActor» chạy trên thread của nơi gọi, mà nút bấm thì gọi từ main. Gọi qua «Task.detached» thì việc đó chạy ở thread khác, còn màn hình vẫn vẽ bình thường.' },
    { q: 'Số lượng của vài cuốn thỉnh thoảng quay về con số cũ, dù log cho thấy việc nhập ở nền đã ghi đúng. Bạn nghi điều gì?', a: ['Autosave bị tắt nên thay đổi ở nền không được ghi', 'Một context giữ bản cũ rồi lưu sau, đè lên bản mới', 'Tệp kho bị hỏng nên đọc ra giá trị của lần trước'], c: 1, w: 'SwiftData không báo lỗi khi hai context cùng sửa một dòng, bên lưu sau thắng. Vì vậy hãy đọc lại ngay trước khi sửa.' }]
},
{
  id: 'nhap-lon', name: 'Nhập hàng nghìn dòng', sum: 'Chia lô để máy không đầy bộ nhớ, dừng được giữa chừng, và nhập lại mà không bị trùng.',
  steps: [
    { t: 'Lưu một lần quá lớn', s: 'Lưu một lần quá lớn', g: 'v', d: [`
Nếu nhập 50.000 dòng rồi mới «save()» một lần, bạn sẽ gặp ba vấn đề:

- **Bộ nhớ** phình ra, vì context phải giữ mọi object chưa lưu.
- Lần ghi cuối **rất lâu**. SQLite chỉ cho một bên ghi tại một lúc, nên trong lúc đó, nơi nào khác cần lưu cũng phải chờ.
- Lỗi ở dòng cuối thì **mất hết**.

Còn nếu «save()» sau **từng** dòng thì lại chậm theo kiểu khác, vì lần ghi nào cũng tốn thêm một khoản thời gian cố định.

~ Khi chuyển kho bằng xe đẩy, bạn không bê từng cuốn, mà cũng không chất cả kho lên một xe.`],
      v: ['tabs', { title: 'Nhập 5.000 cuốn', tabs: [
        { name: 'Mỗi cuốn một save', s: { m: 1, t: 5000 }, n: 'Bộ nhớ nhẹ nhưng phải ghi 5.000 lần.' },
        { name: 'Một save cuối', s: { m: 5000, t: 1 }, n: 'Chỉ ghi một lần nhưng phải giữ 5.000 object, và có lỗi là mất hết.' },
        { name: 'Lô 500', s: { m: 500, t: 10 }, n: 'Chỉ ghi 10 lần và không bao giờ giữ quá 500 object. Khi có lỗi cũng chỉ mất một lô.' }] }] },
    { t: 'Chia lô, mỗi lô một context', s: 'Chia lô', g: 'm', d: [`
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
        { l: [22, 23, 24, 25], s: { left: 5, ctx: 0, db: 0 }, n: 'Có năm cuốn, mỗi lô hai cuốn.' },
        { l: [10], s: { left: 5, ctx: 0, db: 0 }, n: 'Đầu mỗi lô, code hỏi xem có ai huỷ việc này không. Nếu có thì dừng ở đây, còn các lô trước đã an toàn.' },
        { l: [12, 13, 14, 15], s: { left: 3, ctx: 2, db: 0 }, n: 'Context mới, nhận hai cuốn.' },
        { l: [16, 17, 18], s: { left: 3, ctx: 0, db: 2 }, o: 'xong 2', n: 'Lưu xong, ra khỏi vòng lặp thì context biến mất.' },
        { l: [12, 13, 14, 15], s: { left: 1, ctx: 2, db: 2 }, n: 'Lô thứ hai.' },
        { l: [16, 17, 18], s: { left: 1, ctx: 0, db: 4 }, o: 'xong 4', n: 'Con số này cũng dùng để vẽ thanh tiến trình.' },
        { l: [26, 27], s: { left: 0, ctx: 0, db: 5 }, o: 'xong 5\ntrong kho: 5', n: 'Lô cuối chỉ còn một cuốn, vậy là đủ năm.' }] }] },
    { t: 'Nhập lại mà không bị trùng', s: 'Nhập lại', g: 'm', d: [`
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
Nhờ vậy, khi một lần nhập bị dừng ở giữa, bạn chỉ việc chạy lại từ đầu. Những lô đã xong được ghi đè bằng chính giá trị cũ, nên không có gì sai lệch.`, apple('videos/play/wwdc2026/8017/', 'WWDC26: SwiftData Group Lab')] }],
  quiz: [
    { q: 'Vì sao mỗi lô dùng một context mới?', a: ['Để các lô ghi song song với nhau', 'Để object của lô cũ được giải phóng', 'Vì SwiftData bắt buộc phải như vậy'], c: 1, w: 'Khi context mất đi, những object nó giữ cũng được giải phóng theo.' },
    { q: 'Hai context cùng «save()» một lúc thì sao?', a: ['Ghi song song, xong cùng một lúc', 'Lần lượt, một bên phải chờ', 'Tệp kho hỏng, vì ghi chồng lên nhau'], c: 1, w: 'SQLite cho nhiều bên cùng đọc, nhưng chỉ một bên được ghi.' },
    { q: 'Người dùng bấm Huỷ khi đang nhập tới lô thứ 7. Vì sao app vẫn chạy thêm một chút rồi mới dừng?', a: ['«Task» không huỷ được khi đã chạy vào actor', 'Code chỉ hỏi “có ai huỷ không” ở đầu mỗi lô', 'SQLite còn khoá tệp nên lệnh huỷ phải chờ'], c: 1, w: 'Lô đang làm vẫn làm cho xong, và đó là chủ ý. Dừng ở ranh giới giữa hai lô thì kho không bao giờ có lô nào làm dở.' },
    { q: 'Chia lô rồi mà bộ nhớ vẫn tăng đều. Bạn xem lại điều gì trước?', a: ['Số dòng trong mỗi lô có quá ít không', 'Có dùng chung một context không', 'Có quên đặt «#Index» không'], c: 1, w: 'Dùng chung một context thì những object của các lô trước vẫn có thể bị giữ lại.' }]
},
{
  id: 'tu-server', name: 'Lấy dữ liệu từ server', sum: 'Lưu dữ liệu tải về để mất mạng vẫn xem được, và cập nhật mà không xoá mất phần người dùng tự viết.',
  steps: [
    { t: 'Tách dữ liệu của server khỏi model', s: 'JSON, DTO, model', g: 'k', d: [`
Rất nhiều app lấy danh sách từ server rồi lưu lại trên máy, để lần sau mở lên là có ngay và mất mạng vẫn xem được. Dữ liệu tải về thường ở dạng JSON.

Bạn có thể muốn cho «Comic» đọc thẳng JSON, nhưng như vậy cấu trúc của kho bị buộc vào cấu trúc của server. Server đổi tên một trường là bạn phải chuyển đổi dữ liệu trên máy của mọi người dùng.

Cách làm quen thuộc là dùng một **struct trung gian** chỉ để đọc JSON, thường gọi là **DTO** (data transfer object). Đọc xong, bạn chép sang model.`, swift({ run: 'Doraemon 3' })`
import Foundation

// đúng như JSON của server
struct ComicDTO: Decodable {
    let code: String
    let name: String
    let price_per_day: Int
}

// đúng như app cần
@Model
final class Comic {
    @Attribute(.unique) var code: String
    var title: String
    var price: Int
    init(_ dto: ComicDTO) {
        code = dto.code
        title = dto.name
        price = dto.price_per_day
    }
}

let json = """
[{"code": "D1", "name": "Doraemon", "price_per_day": 3}]
"""
let items = try JSONDecoder()
    .decode([ComicDTO].self, from: Data(json.utf8))
let comic = Comic(items[0])
print(comic.title, comic.price)`, `
Nhìn vào «init» của «Comic», bạn thấy ngay trường nào của server thành thuộc tính nào của app. Server có đổi gì thì cũng chỉ phải sửa ở đó, còn kho và màn hình không bị ảnh hưởng.

~ Hoá đơn của nhà phân phối ghi theo mẫu của họ. Bạn chép lại vào sổ theo mẫu của tiệm, chứ không đổi sổ mỗi lần họ đổi mẫu hoá đơn.`] },
    { t: 'Cập nhật kho theo danh sách mới', s: 'Thêm, sửa, xoá', g: 'm', d: [`
Lần tải sau, danh sách của server có thể khác với những gì đang nằm trong kho. Mỗi cuốn rơi vào một trong ba trường hợp:

- Server có, kho **chưa có** thì thêm vào.
- Cả hai đều có thì **sửa** những cột đến từ server.
- Kho có mà server **không còn** thì xoá.

Ở chương 15, bạn đã thấy «.unique» tự gộp dữ liệu trùng khi «insert». Cách đó gọn, nhưng nó ghi đè mọi thuộc tính, nên ghi chú người dùng tự viết sẽ mất, và những cuốn server đã bỏ thì vẫn còn đó. Đoạn code bên cạnh tự so hai bên nên giữ được ghi chú.

~ Bạn cầm danh sách mới của nhà phân phối và dò từng dòng với sổ của tiệm. Dòng nào có rồi thì sửa giá, chưa có thì ghi thêm, còn những dòng trong sổ không được nhắc tới thì gạch đi.`],
      v: ['trace', { title: 'So danh sách mới với kho', code: swift({ run: '["Dora 4 rách bìa", "Shin 2 "]' })`
struct ComicDTO { let code, title: String; let price: Int }

@Model
final class Comic {
    @Attribute(.unique) var code: String
    var title: String
    var price: Int
    var note = ""          // người dùng tự viết
    init(_ dto: ComicDTO) {
        code = dto.code
        title = dto.title
        price = dto.price
    }
}

func update(_ context: ModelContext,
            with items: [ComicDTO]) throws {
    let saved = try context.fetch(FetchDescriptor<Comic>())
    var old = Dictionary(
        uniqueKeysWithValues: saved.map { ($0.code, $0) })
    for item in items {
        if let comic = old.removeValue(forKey: item.code) {
            comic.title = item.title
            comic.price = item.price
        } else {
            context.insert(Comic(item))
        }
    }
    for comic in old.values { context.delete(comic) }
    try context.save()
}

let context = try openShop(Comic.self)
let dora = Comic(ComicDTO(code: "D1", title: "Dora", price: 3))
dora.note = "rách bìa"
context.insert(dora)
context.insert(Comic(
    ComicDTO(code: "C1", title: "Conan", price: 5)))
try context.save()

try update(context, with: [
    ComicDTO(code: "D1", title: "Dora", price: 4),
    ComicDTO(code: "S1", title: "Shin", price: 2)])
let all = try context.fetch(FetchDescriptor<Comic>(
    sortBy: [SortDescriptor(\.code)]))
print(all.map { "\($0.title) \($0.price) \($0.note)" })`, frames: [
        { l: [33, 34, 35, 36, 37, 38, 39], s: { db: [['Dora 3', 1], ['Conan 5']], sv: [] }, n: 'Kho đang có hai cuốn, trong đó «Dora» có ghi chú của người dùng.' },
        { l: [41, 42, 43], s: { db: [['Dora 3', 1], ['Conan 5']], sv: ['Dora 4', 'Shin 2'] }, n: 'Danh sách mới của server: «Dora» lên giá, có thêm «Shin», và không còn «Conan».' },
        { l: [18, 19, 20], s: { db: [['Dora 3', 1], ['Conan 5']], sv: ['Dora 4', 'Shin 2'], old: ['Dora', 'Conan'] }, n: 'Đọc các cuốn đang có rồi xếp vào «old» theo mã, để tìm theo mã cho nhanh.' },
        { l: [21, 22, 23, 24], s: { db: [['Dora 4', 1], ['Conan 5']], sv: ['Shin 2'], old: ['Conan'] }, n: '«Dora» đã có, nên chỉ sửa tên và giá. Ghi chú không bị đụng tới. Cuốn này được lấy ra khỏi «old».' },
        { l: [25, 26], s: { db: [['Dora 4', 1], ['Conan 5'], ['Shin 2']], sv: [], old: ['Conan'] }, n: '«Shin» chưa có thì thêm mới.' },
        { l: [29, 30], s: { db: [['Dora 4', 1], ['Shin 2']], sv: [], old: [] }, n: 'Còn lại trong «old» là những cuốn server không nhắc tới, nên xoá đi rồi lưu một lần.' },
        { l: [44, 45, 46], s: { db: [['Dora 4', 1], ['Shin 2']], sv: [] }, o: '["Dora 4 rách bìa", "Shin 2 "]', n: 'Giá đã mới mà ghi chú “rách bìa” vẫn còn.' }] }] },
    { t: 'Hiện dữ liệu đã lưu trước, tải mới sau', s: 'Trên màn hình', g: 'm', d: [`
Có kho rồi thì màn hình không cần chờ mạng nữa. «@Query» hiện ngay những gì đã lưu, còn việc tải chạy phía sau. Tải xong, bạn cập nhật kho và danh sách tự đổi theo.`, swift({ title: 'Màn hình danh sách', lib: 1 })`
struct ShopView: View {
    @Query(sort: \Comic.title) private var comics: [Comic]
    @Environment(\.modelContext) private var context
    @State private var isOffline = false

    var body: some View {
        List(comics) { Text($0.title) }
            .overlay(alignment: .bottom) {
                if isOffline { Text("Đang xem bản đã lưu") }
            }
            .task { await reload() }
            .refreshable { await reload() }
    }

    private func reload() async {
        do {
            let items = try await download()
            try update(context, with: items)
            isOffline = false
        } catch {
            isOffline = true
        }
    }
}

struct ComicDTO: Decodable {
    let code, title: String
    let price: Int
}
func download() async throws -> [ComicDTO] {
    let url = URL(string: "https://example.com/comics.json")!
    let (data, _) = try await URLSession.shared.data(from: url)
    return try JSONDecoder().decode([ComicDTO].self, from: data)
}
func update(_ context: ModelContext,
            with items: [ComicDTO]) throws {
    // như hàm ở bước 2
}`, `
Tải hỏng thì kho vẫn nguyên, nên người dùng vẫn đọc được bản cũ. Bạn chỉ cần một dòng nhỏ báo rằng đây là dữ liệu đã lưu, đừng thay cả màn hình bằng một trang báo lỗi.

! Đừng xoá hết kho rồi mới tải lại từ đầu. Mạng đứt giữa chừng là người dùng mất cả bản cũ lẫn bản mới.

Khi danh sách có hàng nghìn mục, bạn chuyển phần cập nhật vào «@ModelActor» và chia lô như ở hai chương trước.`, apple('documentation/swiftdata/maintaining-a-local-copy-of-server-data', 'Maintaining a local copy of server data')],
      v: ['timeline', { title: 'Mở app lên (số minh hoạ)', unit: 'giây', modes: [
        { name: 'Chờ mạng rồi mới hiện', note: 'Suốt hai giây, người dùng chỉ thấy vòng xoay. Mất mạng thì không thấy gì cả.', lanes: [{ n: 'Màn hình', segs: [[0, 2, 'vòng xoay', 'wait'], [2, 2, 'danh sách mới', 'run']] }, { n: 'Mạng', segs: [[0, 2, 'tải', 'other']] }] },
        { name: 'Hiện bản đã lưu trước', note: 'Danh sách cũ hiện ra ngay. Tải xong thì những dòng thay đổi tự cập nhật.', lanes: [{ n: 'Màn hình', segs: [[0, 2, 'danh sách đã lưu', 'run'], [2, 2, 'danh sách mới', 'run']] }, { n: 'Mạng', segs: [[0, 2, 'tải', 'other']] }] }] }] }],
  quiz: [
    { q: 'Vì sao nên có struct riêng để đọc JSON thay vì cho «@Model» đọc thẳng?', a: ['Struct đọc JSON nhanh hơn class rất nhiều', 'Server đổi cấu trúc thì kho không phải đổi', '«@Model» không có «init» để nhận dữ liệu'], c: 1, w: 'Khi có struct ở giữa, bạn chỉ phải sửa một hàm chép dữ liệu.' },
    { q: 'Server đã gỡ một cuốn từ tuần trước, nhưng app vẫn hiện. Code đang «insert» mọi cuốn tải về, với mã đặt «.unique». Thiếu gì?', a: ['Thiếu «save()» sau khi cập nhật', 'Thiếu bước xoá cuốn server đã bỏ', 'Thiếu «@Query» ở màn hình danh sách'], c: 1, w: '«.unique» chỉ lo phần thêm và cập nhật. Cuốn đã biến mất khỏi danh sách thì không ai nhắc tới nó để xoá.' },
    { q: 'Người dùng kéo để làm mới lúc mất mạng. App nên làm gì?', a: ['Xoá danh sách rồi hiện trang báo lỗi', 'Giữ danh sách cũ và báo chưa cập nhật được', 'Hiện vòng xoay cho tới khi có mạng lại'], c: 1, w: 'Dữ liệu cũ vẫn có ích hơn một màn hình trống.' },
    { q: 'Sửa ngay trên app một dữ liệu lấy từ server, như đổi giá, rồi tải lại thì giá trở về như cũ. Vì sao?', a: ['Kho ghi lỗi nên trả về giá trị của lần trước', 'Thay đổi trên máy chưa được gửi lên server', 'Autosave chạy chậm hơn lần tải nên bị bỏ qua'], c: 1, w: 'Server mới là bản gốc, nên lần tải sau lại chép giá cũ về. Muốn sửa được từ hai phía, bạn phải gửi thay đổi lên server trước khi tải. Chương 22 chỉ cách biết những gì vừa đổi trên máy.' }]
},
{
  id: 'doi-cau-truc', name: 'Đổi cấu trúc model', sum: 'Thêm, bỏ, đổi tên thuộc tính khi trên máy người dùng đã có sẵn dữ liệu.',
  steps: [
    { t: 'Mở dữ liệu cũ bằng model mới', s: 'Dữ liệu cũ, model mới', g: 'k', d: [`
Bản 1 của app đã ghi dữ liệu theo model cũ, rồi bản 2 đổi model. Trong tệp kho có ghi lại cấu trúc lúc nó được tạo, nên khi người dùng mở bản 2 lần đầu, SwiftData thấy hai bên không giống nhau và phải **chuyển đổi** (migration) kho cũ sang cấu trúc mới.

~ Sổ cũ có ba cột, sổ mới có bốn cột. Bạn chép từng dòng sang, còn cột mới thì điền giá trị mặc định.

Có nhiều thay đổi SwiftData tự làm được, gọi là **lightweight migration**:

- Thêm thuộc tính **optional** hoặc **có giá trị mặc định**.
- Bỏ thuộc tính.
- Thêm model, thêm quan hệ.
- Đổi tên, nếu bạn khai báo tên cũ.

Đây là phần cần cẩn thận nhất của một app có lưu dữ liệu. Code sai thì bạn ra bản sửa được, còn dữ liệu của người dùng đã hỏng thì **không bản cập nhật nào lấy lại được**.`],
      v: ['sorter', { title: 'SwiftData tự làm được không?', ask: 'Model đổi như vậy thì kho cũ có tự chuyển được không?', yes: 'Tự làm được', no: 'Cần bạn giúp', items: [
        { code: '// thêm\nvar shelf: String = "A"', yes: true, why: 'Đã có giá trị mặc định để điền cho những dòng cũ.' },
        { code: '// thêm\nvar shelf: String', yes: false, why: 'Không có gì để điền cho những dòng cũ, nên kho không mở được.' },
        { code: '// thêm\nvar dueDate: Date?', yes: true, why: 'Những dòng cũ nhận «nil».' },
        { code: '// tách "Conan 5"\n// thành tên và số tập', yes: false, why: 'Giá trị phải được tính lại, mà chỉ bạn mới biết cách tách.' },
        { code: '// bỏ hẳn\nvar note: String', yes: true, why: 'Cột cũ bị bỏ, và dữ liệu trong đó mất luôn.' }] }] },
    { t: 'Thêm thuộc tính mới', s: 'Thêm thuộc tính', g: 'c', d: [`
Muốn thử chuyển đổi, ta cần cả class cũ lẫn class mới, mà hai class thì không được trùng tên. Vì vậy trong đoạn dưới, mỗi bản được đặt trong một «enum» riêng, chỉ để tách tên chứ không có ý nghĩa gì khác. Kho được ghi bằng bản cũ rồi mở bằng bản mới.`, swift({ run: 'Conan, kệ A' })`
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
Giá trị mặc định phải ghi **ngay tại thuộc tính**. Gán trong «init» thì không tính, vì lúc chuyển đổi, SwiftData thêm cột rồi điền thẳng vào từng dòng chứ không gọi «init» của ai cả.

! Mở kho mới bằng code cũ thì dữ liệu mất mà không có cảnh báo nào. Chẳng hạn bạn chuyển về một nhánh git cũ rồi chạy app, SwiftData sẽ bỏ luôn cột mà model cũ không có. Quay lại nhánh mới thì cột có lại, nhưng những gì đã ghi trong đó không còn.`] },
    { t: 'Đổi tên thuộc tính', s: 'Đổi tên', g: 'm', d: [`
Bạn chỉ đổi «title» thành «name», nhưng với SwiftData thì đó là **bỏ một cột và thêm một cột**, nên dữ liệu cũ mất hết:`, swift({ title: 'Quên khai báo tên cũ', run: 'tên: []' })`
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
Để giữ lại dữ liệu, bạn ghi tên cũ bằng «originalName»:`, swift({ title: 'Có khai báo tên cũ', run: 'tên: [Conan]' })`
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
        { name: 'Không khai báo', s: { o: 'Conan', n: '""' }, n: 'Cột «title» bị bỏ, còn cột «name» thì mới tinh và trống.' },
        { name: 'originalName: "title"', s: { o: 'Conan', n: 'Conan', k: 1 }, n: 'SwiftData biết hai tên này là cùng một cột nên giữ nguyên dữ liệu.' }] }] },
    { t: 'Khi nào không mở được dữ liệu cũ', s: 'Không mở được', g: 'v', d: [`
Nếu bạn thêm một thuộc tính **không optional, cũng không có mặc định**, SwiftData không biết điền gì cho những dòng cũ, và việc mở kho thất bại:`, swift({ run: 'Không mở được kho' })`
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
Lúc này dữ liệu cũ vẫn còn nguyên trong tệp, chỉ là bản mới không đọc được. Bạn phát hành bản sửa có giá trị mặc định là kho mở lại bình thường, miễn là chưa ai xoá tệp.

Trên máy mình, bạn thường không thấy lỗi này vì hay xoá app rồi cài lại, còn người dùng thì không làm vậy. Để tránh, bạn nên tập vài thói quen:

- Mỗi lần phát hành, **giữ lại một tệp kho** của bản đó để thử về sau.
- Thuộc tính nào thêm sau thì để optional hoặc cho giá trị mặc định.
- Với thay đổi khó hơn, bạn viết kế hoạch chuyển đổi, sẽ học ở chương sau.`, apple('documentation/swiftdata/schemamigrationplan', 'SchemaMigrationPlan', 'videos/play/wwdc2025/291/', 'WWDC25: Inheritance and schema migration')] }],
  quiz: [
    { q: 'Thêm «var rating: Int» vào model đã phát hành thì sao?', a: ['Tự điền 0', 'Mở kho thất bại', 'Dữ liệu cũ bị xoá'], c: 1, w: 'Bạn nên viết «var rating: Int = 0» hoặc «Int?».' },
    { q: 'Bạn đổi tên thuộc tính mà quên «originalName» thì sao?', a: ['Lỗi biên dịch, vì tên mới chưa có cột', 'Mất dữ liệu cũ mà không có lỗi nào', 'Vẫn giữ được, vì kiểu không đổi'], c: 1, w: 'SwiftData hiểu là bạn đã bỏ một cột và thêm một cột khác.' },
    { q: 'Vì sao lỗi chuyển đổi hay lọt tới người dùng?', a: ['Vì mỗi máy chạy một bản iOS khác nhau', 'Vì lúc phát triển ta hay cài app mới tinh', 'Vì máy người dùng mất mạng lúc cập nhật'], c: 1, w: 'Cài mới tinh thì không có kho cũ nào để chuyển đổi, nên lỗi không lộ ra. Vì vậy bạn nên giữ lại tệp kho của từng bản để thử.' },
    { q: 'App chạy tốt trên máy bạn, nhưng vừa lên App Store thì nhiều người mở không lên. Bản này có thêm một thuộc tính. Bạn nghi điều gì trước?', a: ['Máy chủ App Store phát nhầm bản cũ cho một số người', 'Thuộc tính mới không optional, cũng không có mặc định', 'Máy người dùng hết dung lượng nên không chép được kho'], c: 1, w: 'SwiftData không biết điền gì cho những dòng cũ nên không mở được kho. Máy bạn hay cài mới nên không có kho cũ, còn người dùng thì ai cũng có.' }]
},
{
  id: 'tu-chuyen-doi', name: 'Tự viết bước chuyển đổi', sum: 'Khai báo từng phiên bản của cấu trúc và viết những bước mà SwiftData không tự làm được.',
  steps: [
    { t: 'Khai báo từng phiên bản', s: 'VersionedSchema', g: 'k', d: [`
Khi một thay đổi không tự làm được, bạn phải cho SwiftData biết các model đã đổi ra sao qua từng bản, và phải làm gì ở giữa hai bản. Có ba kiểu để khai báo việc đó:

- **VersionedSchema** chép lại mọi model của một phiên bản.
- **MigrationStage** là một bước đi từ bản này sang bản kế tiếp, «.lightweight» hoặc «.custom».
- **SchemaMigrationPlan** liệt kê các phiên bản và các bước theo thứ tự.

Khi mở kho, SwiftData xem kho đang ở phiên bản nào rồi đi lần lượt từng bước tới bản mới nhất. Vì vậy người dùng có bỏ qua vài bản cập nhật cũng không sao.

~ Sổ mẫu năm 1 được chép sang mẫu năm 2, rồi từ mẫu năm 2 sang năm 3. Bạn không phải nghĩ cách nhảy thẳng từ năm 1 sang năm 3.`],
      v: ['tabs', { title: 'Người dùng đang ở bản nào?', tabs: [
        { name: 'Từ bản 1', s: { at: 0 }, n: 'SwiftData chạy cả hai bước, từ 1 lên 2 rồi từ 2 lên 3.' },
        { name: 'Từ bản 2', s: { at: 1 }, n: 'SwiftData chỉ chạy bước từ 2 lên 3.' },
        { name: 'Cài mới', s: { at: 2 }, n: 'SwiftData tạo thẳng kho bản 3, không có gì để chuyển.' }] }] },
    { t: 'Viết kế hoạch chuyển đổi', s: 'Viết kế hoạch', g: 'm', d: [`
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
        { l: [1, 2, 3, 4, 5, 6], s: { v: 1 }, n: '«V1» chép nguyên model của bản 1. Bản 1 đã phát hành rồi thì bạn **đừng sửa phần này nữa**.' },
        { l: [12, 13, 14, 15, 16], s: { v: 1 }, n: '«V2» là model của bản mới, trong đó «title» có thêm «.unique».' },
        { l: [24, 25, 26, 27, 28], s: { v: 1 }, n: 'Kế hoạch liệt kê các bản theo thứ tự và các bước giữa chúng.' },
        { l: [45, 46, 47, 48, 49, 50, 51, 52], s: { v: 1, r: ['Conan 5', 'Conan 7', 'Shin 3'] }, n: 'Kho cũ có hai cuốn “Conan”.' },
        { l: [54, 55, 56], s: { v: 1, r: ['Conan 5', 'Conan 7', 'Shin 3'] }, n: 'Mở kho cùng với kế hoạch. SwiftData thấy kho đang ở bản 1.' },
        { l: [32, 33, 34, 35], s: { v: 1, r: ['Conan 7', 'Conan 5', 'Shin 3'] }, o: 'dọn trùng', n: '«willMigrate» đọc các cuốn theo model của bản 1, giá cao xếp trước.' },
        { l: [36, 37, 38, 39, 41], s: { v: 1, r: ['Conan 7', 'Shin 3'] }, n: 'Tên nào gặp lần thứ hai thì xoá, nên cuốn giá cao được giữ lại.' },
        { l: [57, 58, 59], s: { v: 2, r: ['Conan 7', 'Shin 3'] }, o: '["Conan 7", "Shin 3"]', n: 'Kho đã ở bản 2, không còn trùng.' }] }] },
    { t: 'Dùng kế hoạch trong app', s: 'Dùng trong app', g: 'm', d: [`
Viết «V2.Comic» ở khắp nơi thì rất mệt. Bạn đặt một **typealias** trỏ tới bản mới nhất, và phần còn lại của app chỉ thấy «Comic». Còn kế hoạch thì đưa vào lúc tạo container, theo đúng cách xử lý lỗi ở chương 3:`, swift({ title: 'Trong app', lib: 1 })`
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
    @State private var store = Result {
        try ModelContainer(for: Comic.self,
                           migrationPlan: ShopPlan.self)
    }
    var body: some Scene {
        WindowGroup {
            switch store {
            case .success(let container):
                Text("Tiệm truyện")
                    .modelContainer(container)
            case .failure:
                Text("Chưa mở được dữ liệu")
            }
        }
    }
}`, `
Khi làm bản mới có đổi model, bạn đi theo bốn bước:

- Chép «V1» thành «V2» rồi sửa trong «V2».
- Thêm «V2.self» vào «schemas», và thêm một bước vào «stages».
- Đổi typealias thành «V2.Comic».
- Mở thử một kho của bản cũ.

! «V1» đã phát hành thì đừng sửa nữa. Nó phải khớp đúng với kho đang nằm trên máy người dùng, lệch đi là SwiftData không nhận ra kho đó.`] },
    { t: 'App đã phát hành mà chưa khai phiên bản', s: 'Chưa khai phiên bản', g: 'm', d: [`
Có thể bạn học tới đây khi app đã lên App Store từ lâu, với một model bình thường và không có «VersionedSchema» nào. Bạn không cần phát hành lại bản cũ, vẫn thêm kế hoạch được từ bản này trở đi.

Cách làm là chép **y nguyên** các model của bản đang phát hành vào «V1», rồi tạo «V2» cho thay đổi mới. Khi mở kho cũ, SwiftData so cấu trúc của kho với từng phiên bản trong kế hoạch. Khớp với «V1» thì nó biết phải đi tiếp từ đó.

Điều dễ sai là chép không giống hẳn. Ở đây «V1» thiếu mất «note»:`, swift({ title: 'V1 chép thiếu một thuộc tính', run: 'không nhận ra kho cũ' })`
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
        var title: String      // quên chép note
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

let place = ModelConfiguration(url: newStore("chua-khai"))
do {
    let context = ModelContext(try ModelContainer(
        for: Shipped.Comic.self, configurations: place))
    context.insert(Shipped.Comic(title: "Conan"))
    try context.save()
}
do {
    _ = try ModelContainer(for: V2.Comic.self,
        migrationPlan: ShopPlan.self, configurations: place)
    print("mở được")
} catch {
    print("không nhận ra kho cũ")
}`, `
Thêm lại «note» vào «V1» là kho mở được. Để chắc chắn «V1» đúng, bạn lấy mã nguồn từ đúng commit đã phát hành, rồi mở thử một tệp kho của bản đó như ở chương 27.

Còn nếu từ trước tới giờ mọi thay đổi đều thuộc loại SwiftData tự làm được, bạn chưa cần kế hoạch nào cả. Hãy bắt đầu khai phiên bản từ lần đầu tiên có một thay đổi khó.`, apple('documentation/swiftdata/versionedschema', 'VersionedSchema', 'documentation/swiftdata/migrationstage', 'MigrationStage', 'videos/play/wwdc2025/291/', 'WWDC25: Inheritance and schema migration')] }],
  quiz: [
    { q: 'Việc dọn những cuốn trùng trước khi thêm «.unique» thì viết ở đâu?', a: ['«didMigrate»', '«willMigrate»', '«init» của model'], c: 1, w: 'Bạn phải dọn xong trước khi kho áp dụng luật mới.' },
    { q: 'Người dùng nhảy từ bản 1 lên bản 3 thì sao?', a: ['Kho hỏng, vì bỏ mất một bước', 'Chạy lần lượt 1 → 2 → 3', 'Phải xoá app rồi cài lại'], c: 1, w: 'Vì vậy kế hoạch phải giữ đủ mọi bản đã từng phát hành.' },
    { q: 'Bản mới có cột «searchName» tính từ «title». Bạn điền giá trị ở đâu?', a: ['«willMigrate»', '«didMigrate»', 'Trong «body» của màn hình'], c: 1, w: 'Cột mới chỉ có sau khi chuyển xong, còn trong «willMigrate» bạn vẫn đang thấy model cũ.' },
    { q: 'App trên App Store chưa hề khai phiên bản. Bản mới cần bỏ các cuốn trùng rồi thêm «.unique». Bạn bắt đầu từ đâu?', a: ['Phát hành một bản chỉ để khai «V1», rồi chờ mọi người cập nhật', 'Chép y nguyên model đang phát hành vào «V1», rồi viết «V2»', 'Xoá kho cũ, tạo kho mới đã có «.unique» ngay từ đầu'], c: 1, w: 'SwiftData so cấu trúc của kho với «V1», khớp thì đi tiếp được. Vì vậy «V1» phải giống hệt model đã phát hành.' }]
});
