part('Thực chiến',
{
  id: 'widget', name: 'Dùng chung với widget', sum: 'Để app và widget cùng đọc một kho qua App Group.',
  steps: [
    { t: 'Hai chương trình, một tệp', s: 'App Group', g: 'k', d: [`
Widget là một **chương trình riêng**, chạy trong hộp cát riêng. Nó không thấy thư mục của app, nên cũng không thấy kho.

~ Hai cửa hàng ở hai địa chỉ khác nhau. Muốn dùng chung hàng thì phải thuê một nhà kho chung, và cả hai cùng có chìa khoá.

Nhà kho chung đó là **App Group**. Trong Xcode, bạn chọn từng target → **Signing & Capabilities → + → App Groups**, rồi đánh dấu **cùng một** nhóm có tên dạng «group.com.tencuaban.tiemtruyen».

Khi đã có App Group, «ModelConfiguration()» mặc định **tự đặt kho vào đó** và chuyển kho cũ sang. Còn nếu bạn tự chọn «url» thì phải tự chép.`],
      v: ['tabs', { title: 'Widget có thấy kho không?', tabs: [
        { name: 'Chưa có App Group', s: { g: 0 }, n: 'Mỗi bên có một thư mục riêng, nên widget mở ra một kho trống của chính nó.' },
        { name: 'Có App Group', s: { g: 1 }, n: 'Kho nằm ở thư mục chung nên cả hai cùng mở một tệp.' }] }] },
    { t: 'Đọc trong widget', s: 'Đọc trong widget', g: 'm', d: [`
Widget chỉ vẽ sẵn vài tấm hình cho từng thời điểm nên không dùng «@Query» được. Bạn đọc bằng «fetch» trong «TimelineProvider», rồi chép dữ liệu ra struct.`, swift({ title: 'Trong target widget', lib: 1 })`
import WidgetKit

struct ShopEntry: TimelineEntry {
    let date: Date
    let count: Int?       // nil: chưa đọc được kho
}

struct ShopProvider: TimelineProvider {
    func placeholder(in context: Context) -> ShopEntry {
        ShopEntry(date: .now, count: 3)
    }
    func getSnapshot(in context: Context,
        completion: @escaping @Sendable (ShopEntry) -> Void) {
        completion(read())
    }
    func getTimeline(in context: Context,
        completion: @escaping @Sendable (Timeline<ShopEntry>) -> Void) {
        let next = Date.now.addingTimeInterval(3600)
        completion(Timeline(entries: [read()],
                            policy: .after(next)))
    }
    private func read() -> ShopEntry {
        let count = try? ModelContext(
            ModelContainer(for: Customer.self, Rental.self)
        ).fetchCount(FetchDescriptor<Rental>())
        return ShopEntry(date: .now, count: count)
    }
}`, `
Trong app, sau khi «save()», bạn gọi «WidgetCenter.shared.reloadAllTimelines()» để widget vẽ lại ngay.`] },
    { t: 'App là chủ kho', s: 'App là chủ kho', g: 'v', d: [`
Khi hai chương trình cùng mở một kho, phải rõ ràng ai làm việc gì:

- **Chỉ app được chuyển đổi cấu trúc.** Bạn đừng đưa «migrationPlan» cho widget. Nếu không mở được kho, widget chỉ hiện “Mở app để cập nhật”.
- **Thêm model vào cả hai target**, vì hai bên phải dùng cùng một phiên bản model.
- **Nếu widget cũng ghi** (qua nút bấm trong widget) thì đặt «context.author = "widget"» và tự gọi «save()». App đọc nhật ký như ở chương 21 để biết.
- Đừng bật iCloud cho widget, vì nó không có đủ thời gian để đồng bộ.

~ Tiệm có hai cửa bán, nhưng chỉ một người giữ sổ gốc.`, apple('videos/play/wwdc2026/8017/', 'WWDC26: SwiftData Group Lab', 'documentation/swiftdata/modelconfiguration/groupcontainer-swift.struct', 'GroupContainer')],
      v: ['sorter', { title: 'Ai làm việc này?', ask: 'Việc này do app làm hay widget làm?', yes: 'App', no: 'Widget', items: [
        { txt: 'Chuyển kho từ phiên bản 1 lên 2', yes: true, why: 'Chỉ một bên được chuyển đổi kho, và đó là app.' },
        { txt: 'Đếm số phiếu để hiện ngoài màn hình chính', yes: false, why: 'Chỉ đọc, widget làm được.' },
        { txt: 'Đồng bộ với iCloud', yes: true, why: 'Widget chạy rất ngắn, không kịp đồng bộ.' },
        { txt: 'Xoá phần nhật ký đã cũ', yes: true, why: 'Chỉ app mới biết mọi bên đã đọc tới đâu.' }] }] }],
  quiz: [
    { q: 'Widget mở kho ra thì trống trơn. Bạn nghĩ tới điều gì đầu tiên?', a: ['Widget không hỗ trợ SwiftData', 'Hai target chưa chung App Group', 'Thiếu mạng'], c: 1, w: 'Khi không chung nhóm, mỗi bên đọc ở một thư mục khác nhau.' },
    { q: 'Vì sao không đưa «migrationPlan» cho widget?', a: ['Vì tốn chỗ', 'Vì chỉ một chương trình nên chuyển đổi kho', 'Vì widget chỉ đọc JSON'], c: 1, w: 'Việc đó để app làm. Nếu widget không mở được kho thì nhắc người dùng mở app.' },
    { q: 'Widget đọc dữ liệu bằng gì?', a: ['«@Query»', '«context.fetch» trong provider', '«@State»'], c: 1, w: 'Widget chỉ vẽ sẵn vài tấm hình chứ không theo dõi thay đổi.' },
    { q: 'Khách đánh dấu trả truyện ngay trên widget. Làm sao app biết chính xác widget vừa đổi những gì?', a: ['Widget gọi thẳng một hàm của app', 'Đọc nhật ký từ token cũ, lọc theo «author»', 'Bật iCloud'], c: 1, w: 'Hai chương trình không gọi hàm của nhau được, chúng chỉ gặp nhau ở kho và nhật ký của kho.' }]
},
{
  id: 'icloud', name: 'Đồng bộ iCloud', sum: 'Bật đồng bộ iCloud, những luật phải theo, và điều dễ quên khi phát hành.',
  steps: [
    { t: 'SwiftData đồng bộ thế nào', s: 'Toàn cảnh', g: 'k', d: [`
Khi bật iCloud, SwiftData vẫn giữ kho trên máy **và** chép các thay đổi lên iCloud riêng của người dùng, rồi các máy khác của họ tải về. Bạn không phải viết code mạng nào.

- Mất mạng thì app vẫn dùng bình thường, có mạng lại thì đồng bộ sau.
- Đồng bộ **không tức thì**. Hệ thống tự chọn lúc, có khi vài giây, có khi vài phút.
- Bạn không xem được dữ liệu của người dùng.

Vì vậy iCloud hợp với dữ liệu **của một người** đi theo các máy của họ. Bạn đừng dùng nó để làm phòng chat, hay bất cứ tính năng nào cần “bấm ở máy này, máy kia thấy ngay”.

! Phần này cần tài khoản Apple Developer trả phí và hai máy thật. Vì vậy, khác với các chương trước, code ở đây **chỉ được kiểm tra là biên dịch được**, chưa chạy thử với iCloud thật. Cách làm lấy từ tài liệu của Apple.`],
      v: ['tabs', { title: 'Thêm một cuốn trên iPhone', tabs: [
        { name: '1. Lưu trên máy', s: { p: 1 }, n: '«save()» ghi vào kho trên iPhone ngay lập tức, không cần mạng.' },
        { name: '2. Lên iCloud', s: { p: 1, c: 1 }, n: 'Lúc thuận tiện, hệ thống gửi thay đổi lên.' },
        { name: '3. Về iPad', s: { p: 1, c: 1, i: 1 }, n: 'iPad nhận tin và tải về kho của nó, rồi «@Query» tự cập nhật.' }] }] },
    { t: 'Cách bật', s: 'Cách bật', g: 'm', d: [`
Trong target của app, bạn mở mục **Signing & Capabilities**:

- Thêm **iCloud**, đánh dấu **CloudKit** và tạo một container.
- Thêm **Background Modes** và đánh dấu **Remote notifications**.

Làm xong hai bước này, «.modelContainer(for:)» thấy app có quyền iCloud thì sẽ tự đồng bộ. Muốn ghi rõ, hoặc muốn tắt cho vài model, bạn khai báo trong cấu hình:`, swift({ title: 'Truyện đồng bộ, còn nháp thì không', lib: 1 })`
@Model
final class Draft {
    var text: String = ""
    init(text: String) { self.text = text }
}

func makeContainer() throws -> ModelContainer {
    let synced = ModelConfiguration(
        "synced", schema: Schema([Comic.self]),
        cloudKitDatabase: .automatic)
    let local = ModelConfiguration(
        "local", schema: Schema([Draft.self]),
        cloudKitDatabase: .none)
    return try ModelContainer(
        for: Comic.self, Draft.self,
        configurations: synced, local)
}`] },
    { t: 'Luật cho model', s: 'Luật cho model', g: 't', d: [`
iCloud khắt khe hơn kho trên máy. Nếu model vi phạm một trong các luật sau thì **mở kho thất bại**:

- Không có «.unique» hay «#Unique».
- Mọi thuộc tính phải **optional hoặc có giá trị mặc định**.
- Mọi quan hệ phải **optional** và có inverse.
- Không dùng «deleteRule: .deny».

Các luật này có lý do của chúng. Hai máy có thể cùng tạo một cuốn lúc mất mạng, và một phiếu có thể về tới nơi trước vị khách mà nó trỏ tới, nên kho phải chấp nhận được những lúc dữ liệu còn thiếu.`],
      v: ['sorter', { title: 'iCloud có chịu không?', ask: 'Khai báo này có dùng với iCloud được không?', yes: 'Được', no: 'Không', items: [
        { code: 'var title: String = ""', yes: true, why: 'Có giá trị mặc định.' },
        { code: 'var title: String', yes: false, why: 'Thiếu giá trị mặc định. Bạn thêm «= ""» thì dùng được.' },
        { code: '@Attribute(.unique)\nvar isbn: String = ""', yes: false, why: 'Hai máy mất mạng có thể cùng tạo một mã, nên iCloud không giữ được luật này.' },
        { code: 'var customer: Customer?', yes: true, why: 'Quan hệ optional.' },
        { code: '@Relationship(\n  inverse: \\Rental.customer)\nvar rentals: [Rental]?', yes: true, why: 'Với iCloud, cả mảng quan hệ cũng nên là optional.' }] }] },
    { t: 'Trước khi phát hành', s: 'Trước phát hành', g: 'v', d: [`
iCloud có hai môi trường: **Development** dùng khi chạy từ Xcode, còn **Production** dành cho TestFlight và App Store.

- Trước khi phát hành, bạn vào **CloudKit Console** bấm **Deploy Schema Changes** để chép cấu trúc sang Production. Quên bước này thì bản trên App Store không đồng bộ.
- Đã lên Production thì cấu trúc **chỉ được thêm**, không xoá, không đổi tên, không đổi kiểu.
- Bạn phải tự xử lý dữ liệu trùng: sau khi đồng bộ, tìm những cuốn trùng mã rồi gộp lại.
- Hãy thử thật bằng hai máy dùng cùng tài khoản. Muốn giục đồng bộ, bạn đưa app xuống nền rồi mở lại.`, apple('documentation/swiftdata/syncing-model-data-across-a-persons-devices', 'Syncing model data across a person’s devices', 'documentation/coredata/creating-a-core-data-model-for-cloudkit', 'Creating a Core Data model for CloudKit')] }],
  quiz: [
    { q: 'Vì sao iCloud không cho «.unique»?', a: ['Vì chậm', 'Hai máy mất mạng có thể cùng tạo một mã', 'Vì Apple quên'], c: 1, w: 'Khi các máy không liên lạc được với nhau thì không ai kiểm tra trùng được.' },
    { q: 'App chạy từ Xcode thì đồng bộ tốt, còn bản App Store thì không. Vì sao?', a: ['App Store chặn', 'Chưa Deploy Schema Changes sang Production', 'Thiếu «@Query»'], c: 1, w: 'Hai môi trường này có cấu trúc riêng, phải chép từ bên này sang bên kia.' },
    { q: 'Cấu trúc đã lên Production mà bạn muốn đổi tên một thuộc tính thì sao?', a: ['Đổi thoải mái', 'Không đổi được, chỉ thêm cái mới', 'Xoá rồi tạo lại'], c: 1, w: 'Bản app cũ trên những máy khác vẫn đang dùng tên cũ.' },
    { q: 'iPad và iPhone cùng mất mạng, một máy sửa giá thành 7, máy kia sửa thành 9. Khi có mạng lại thì sao?', a: ['Giữ cả hai giá', 'Chỉ một giá được giữ, nên đừng dựa vào nó cho số liệu quan trọng', 'App hỏi người dùng chọn'], c: 1, w: 'Mỗi thuộc tính chỉ giữ một giá trị cuối cùng. Muốn giữ đủ, bạn ghi mỗi lần đổi thành **một mục mới** rồi cộng lại.' }]
},
{
  id: 'kiem-thu', name: 'Kiểm thử và gỡ lỗi', sum: 'Viết test chạy trong nháy mắt với kho trong bộ nhớ, và cách nhìn vào bên trong kho.',
  steps: [
    { t: 'Mỗi test một kho mới', s: 'Viết test', g: 'm', d: [`
Kho trong bộ nhớ được tạo rất nhanh, nên **mỗi test tự tạo một kho** và không test nào ảnh hưởng tới test nào. Nếu dùng chung, từng test chạy riêng thì đúng mà chạy cùng nhau lại sai, mỗi lần sai một kiểu, và loại lỗi này tìm rất mất thời gian.`, swift({ title: 'ShopTests.swift', skip: 'Swift Testing' })`
import Testing
import SwiftData
@testable import ComicShop

@MainActor
struct ShopTests {
    let context: ModelContext

    init() throws {
        let memory = ModelConfiguration(isStoredInMemoryOnly: true)
        let container = try ModelContainer(
            for: Comic.self, configurations: memory)
        context = ModelContext(container)
    }

    @Test func outOfStockIsHidden() throws {
        context.insert(Comic(title: "Conan", price: 5, stock: 0))
        context.insert(Comic(title: "Shin", price: 3, stock: 2))
        let found = try context.fetch(Comic.available)
        #expect(found.map(\.title) == ["Shin"])
    }
}`, `
Để dễ viết test, bạn đưa điều kiện ra khỏi View và đặt thành một «FetchDescriptor» có tên, rồi cho cả View lẫn test cùng dùng:`, swift({ run: '["Shin"]' })`
extension Comic {
    static var available: FetchDescriptor<Comic> {
        FetchDescriptor(
            predicate: #Predicate { $0.stock > 0 },
            sortBy: [SortDescriptor(\.title)])
    }
}
let context = try openShop(Comic.self)
context.insert(Comic(title: "Conan", price: 5, stock: 0))
context.insert(Comic(title: "Shin", price: 3, stock: 2))
print(try context.fetch(Comic.available).map(\.title))`, `
! Suốt lúc test, bạn phải giữ «container» hoặc «context» trong một biến. Nếu chúng biến mất mà bạn vẫn dùng model thì app có thể dừng.`] },
    { t: 'Nhìn vào bên trong kho', s: 'Xem SQL', g: 'm', d: [`
Trong Xcode, bạn chọn **Product → Scheme → Edit Scheme → Run → Arguments** rồi thêm:

- «-com.apple.CoreData.SQLDebug 1» để in ra mọi câu truy vấn và thời gian chạy.
- «-com.apple.CoreData.ConcurrencyDebug 1» để app dừng ngay khi có nơi dùng context sai chỗ.

Muốn mở tệp kho, bạn in đường dẫn của nó ra rồi dùng công cụ đọc SQLite nào cũng được:`, swift({ run: 'tiem.store' })`
let place = ModelConfiguration(url: newStore("tiem"))
let container = try ModelContainer(
    for: Comic.self, configurations: place)
for store in container.configurations {
    print(store.url.lastPathComponent)
}`, `
Bạn chỉ nên **đọc** thôi, vì sửa tay vào tệp có thể làm SwiftData không mở được nữa.

Khi app chậm mà không rõ vì sao, bạn dùng Instruments với mẫu **Data Persistence** để xem lần fetch nào lâu.`],
      v: ['tabs', { title: 'Bật SQLDebug rồi cuộn danh sách', tabs: [
        { name: 'Ổn', s: { q: 1 }, n: 'Một câu truy vấn lấy cả danh sách.' },
        { name: 'Có vấn đề', s: { q: 50 }, n: '50 dòng thành 50 câu truy vấn, vì mỗi dòng đọc thêm «customer». Bạn nạp sẵn bằng «relationshipKeyPathsForPrefetching».' }] }] },
    { t: 'Lỗi hay gặp', s: 'Lỗi hay gặp', g: 't', d: [
      table('Thấy gì|Thường là vì', [
        ['«loadIssueModelContainer» khi mở app', 'Đổi model mà kho cũ không tự chuyển được', 19, 'doi-cau-truc-4'],
        ['«unsupportedPredicate» hoặc app dừng khi lọc', 'Điều kiện có thứ kho không hiểu', 6, 'predicate-4'],
        ['Danh sách trống trong preview', 'Chưa gắn container', 11, 'xem-truoc-1'],
        ['Thêm rồi mà lần sau mở mất', 'Chưa «save()», hoặc tắt ngang bằng nút Stop', 4, 'context-4'],
        ['Quan hệ một chiều, đếm ra 0', 'Thiếu «inverse»', 12, 'quan-he-2'],
        ['Màn hình khựng', 'Làm việc nặng trên main thread, hoặc lấy quá nhiều', 17, 'model-actor-3'],
        ['App dừng khi đọc một model', 'Model đã bị xoá mà vẫn còn cầm', 5, 'fetch-3']]),
      apple('documentation/swiftdata/swiftdataerror', 'SwiftDataError', 'documentation/xcode/testing', 'Testing')] }],
  quiz: [
    { q: 'Vì sao mỗi test nên có kho riêng?', a: ['Để chạy chậm lại', 'Để test này không ảnh hưởng test kia', 'Vì Xcode đòi'], c: 1, w: 'Tạo kho trong bộ nhớ rất nhanh, nên không có lý do gì để dùng chung.' },
    { q: 'Muốn biết app đang gửi câu truy vấn nào thì làm gì?', a: ['Đoán', 'Thêm «-com.apple.CoreData.SQLDebug 1»', 'Mở tệp bằng Word'], c: 1, w: 'Khi đó mọi câu truy vấn sẽ hiện ra trong console.' },
    { q: 'Bạn bật SQLDebug, cuộn danh sách 50 dòng thì thấy 51 câu truy vấn. Điều đó nghĩa là gì?', a: ['Bình thường, mỗi dòng một câu', 'Mỗi dòng đang tự đọc thêm một quan hệ, nên nạp sẵn quan hệ đó', 'Kho bị hỏng'], c: 1, w: 'Có một câu lấy danh sách, rồi mỗi dòng lại hỏi thêm một lần. Nạp sẵn bằng «relationshipKeyPathsForPrefetching» thì chỉ còn vài câu.' }]
},
{
  id: 'du-an', name: 'Ráp thành một app', sum: 'Sắp xếp dự án, viết một app nhỏ hoàn chỉnh, và chuyển dần từ Core Data.',
  steps: [
    { t: 'Cái gì để ở đâu', s: 'Sắp xếp tệp', g: 'm', d: [`
Với app nhỏ và vừa, bạn có thể xếp như sau:

- **Models** chứa các «@Model», «VersionedSchema» và kế hoạch chuyển đổi. Widget cũng dùng thư mục này.
- **Data** chứa nơi tạo container, các «FetchDescriptor» có tên và «@ModelActor».
- **Views** chứa các màn hình, dùng thẳng «@Query» và context.
- **Preview Content** chứa kho mẫu.

Nhiều người hỏi có cần bọc SwiftData trong một lớp riêng không. Với app nhỏ thì **không**, vì «@Query» trong View chính là cách SwiftData được thiết kế để dùng. Phần tính toán phức tạp thì bạn đưa ra class riêng, dùng «ResultsObserver» hoặc «fetch».`] },
    { t: 'App tiệm truyện', s: 'App hoàn chỉnh', g: 'm', d: [`
Bạn tạo một dự án app mới, dán cả đoạn dưới vào thay cho tệp có «@main», rồi xoá «ContentView.swift». App này có danh sách, tìm kiếm, thêm, sửa, xoá và hoàn tác.`, swift({ title: 'ComicShopApp.swift', lib: 1 })`
@Model
final class Comic {
    var title: String = ""
    var price: Int = 3
    var stock: Int = 1
    init(title: String, price: Int) {
        self.title = title
        self.price = price
    }
}

@main
struct ComicShopApp: App {
    var body: some Scene {
        WindowGroup { ShopView() }
            .modelContainer(for: Comic.self, isUndoEnabled: true)
    }
}

struct ShopView: View {
    @State private var search = ""
    @State private var isAdding = false
    var body: some View {
        NavigationStack {
            ComicList(search: search)
                .navigationTitle("Tiệm truyện")
                .navigationDestination(for: Comic.self) {
                    EditComic(comic: $0)
                }
                .toolbar {
                    Button("Nhập", systemImage: "plus") {
                        isAdding = true
                    }
                }
        }
        .searchable(text: $search)
        .sheet(isPresented: $isAdding) { AddComic() }
    }
}

struct ComicList: View {
    @Environment(\.modelContext) private var context
    @Query private var comics: [Comic]

    init(search: String) {
        _comics = Query(filter: #Predicate {
            search.isEmpty
                || $0.title.localizedStandardContains(search)
        }, sort: \.title)
    }

    var body: some View {
        List {
            ForEach(comics) { comic in
                NavigationLink(
                    "\(comic.title), còn \(comic.stock)",
                    value: comic)
            }
            .onDelete { offsets in
                for i in offsets { context.delete(comics[i]) }
            }
        }
        .overlay {
            if comics.isEmpty {
                ContentUnavailableView(
                    "Chưa có truyện", systemImage: "books.vertical")
            }
        }
    }
}

struct EditComic: View {
    @Bindable var comic: Comic
    var body: some View {
        Form {
            TextField("Tên", text: $comic.title)
            Stepper("Giá \(comic.price) nghìn",
                    value: $comic.price, in: 1...50)
            Stepper("Còn \(comic.stock) bản",
                    value: $comic.stock, in: 0...99)
        }
    }
}

struct AddComic: View {
    @Environment(\.modelContext) private var context
    @Environment(\.dismiss) private var dismiss
    @State private var title = ""
    var body: some View {
        NavigationStack {
            Form { TextField("Tên truyện", text: $title) }
                .toolbar {
                    ToolbarItem(placement: .cancellationAction) {
                        Button("Huỷ") { dismiss() }
                    }
                    ToolbarItem(placement: .confirmationAction) {
                        Button("Lưu", action: save)
                            .disabled(title.isEmpty)
                    }
                }
        }
    }

    private func save() {
        context.insert(Comic(title: title, price: 3))
        dismiss()
    }
}`, `
Khi đã chạy được, bạn thử thêm phiếu thuê theo khách (chương 12), lọc truyện còn hàng (chương 9), hoặc nhập từ tệp (chương 18).`] },
    { t: 'Đang có app Core Data', s: 'Từ Core Data', g: 'm', d: [`
SwiftData chạy trên nền Core Data, nên bạn không phải viết lại mọi thứ trong một lần. Có ba lựa chọn:

- **Để nguyên.** Core Data vẫn được hỗ trợ, và vẫn có những tính năng SwiftData chưa có, như chia sẻ dữ liệu iCloud giữa nhiều người.
- **Chạy song song.** Hai bên cùng mở **một tệp kho**, còn tính năng mới thì viết bằng SwiftData.
- **Chuyển hẳn.** Mỗi entity thành một «@Model», và container trỏ tới tệp cũ.

Để hai bên mở chung được một tệp:

- Tên model và thuộc tính phải **trùng tên** với entity. Nếu khác thì bạn dùng «originalName».
- Class bên Core Data phải đổi tên, chẳng hạn thành «CDComic», để không đụng class mới.
- Phía Core Data phải bật «NSPersistentHistoryTrackingKey», nếu không thì kho mở ra chỉ đọc được.

<div class="wrap"><table class="stack"><thead><tr><th>Core Data</th><th>SwiftData</th></tr></thead><tbody><tr><td data-h="Core Data">Tệp .xcdatamodeld</td><td data-h="SwiftData">Class với <code>@Model</code></td></tr><tr><td data-h="Core Data"><code>NSPersistentContainer</code></td><td data-h="SwiftData"><code>ModelContainer</code></td></tr><tr><td data-h="Core Data"><code>NSManagedObjectContext</code></td><td data-h="SwiftData"><code>ModelContext</code></td></tr><tr><td data-h="Core Data"><code>NSFetchRequest</code>, <code>NSPredicate</code></td><td data-h="SwiftData"><code>FetchDescriptor</code>, <code>#Predicate</code></td></tr><tr><td data-h="Core Data"><code>@FetchRequest</code></td><td data-h="SwiftData"><code>@Query</code></td></tr><tr><td data-h="Core Data"><code>NSFetchedResultsController</code></td><td data-h="SwiftData"><code>ResultsObserver</code> (iOS 27)</td></tr></tbody></table></div>`, apple('documentation/coredata/adopting-swiftdata-for-a-core-data-app', 'Adopting SwiftData for a Core Data app', 'videos/play/wwdc2023/10189/', 'WWDC23: Migrate to SwiftData')],
      v: ['decide', { title: 'Có nên chuyển không?', nodes: {
        start: { q: 'Đây có phải app mới, chưa có người dùng không?', y: 'neu', n: 'old' },
        neu: { r: 'Dùng SwiftData luôn', d: 'App chỉ cần hỗ trợ từ iOS 17 trở lên.' },
        old: { q: 'App có dùng tính năng chỉ Core Data mới có, hoặc còn hỗ trợ iOS 16 không?', y: 'keep', n: 'side' },
        keep: { r: 'Giữ Core Data', d: 'Core Data không bị bỏ. Khi nào hết lý do giữ lại thì bạn tính tiếp.' },
        side: { q: 'App lớn, nhiều màn hình?', y: 'both', n: 'full' },
        both: { r: 'Chạy song song', d: 'Hai bên chung một tệp kho, và bạn chuyển dần từng màn hình.' },
        full: { r: 'Chuyển hẳn', d: 'Viết model trùng tên, mở tệp cũ, rồi thử với kho thật của bản trước.' } } }] },
    { t: 'Danh sách trước khi phát hành', s: 'Trước phát hành', g: 't', d: [`
Bạn đi qua danh sách này trước mỗi lần phát hành:

- Bản này đã có «VersionedSchema», và bạn đã cất một tệp kho để thử bản sau.
- Bản mới đã mở thử được kho của **mọi bản cũ**.
- Khi «ModelContainer» mở lỗi, app có màn hình báo chứ không dừng luôn.
- Những việc quan trọng đều tự gọi «save()» và báo khi lỗi.
- Đã thử với **10.000 dòng**: danh sách cuộn mượt, có «fetchLimit», và có «#Index» ở cột hay lọc.
- Trong kho không có mật khẩu hay token.
- Có nút xoá hết dữ liệu nếu app giữ thông tin cá nhân.`] }],
  quiz: [
    { q: 'App SwiftUI nhỏ có nên bọc SwiftData trong một lớp riêng không?', a: ['Luôn luôn', 'Không cần, dùng «@Query» ngay trong View', 'Cấm dùng «@Query»'], c: 1, w: 'Khi nào có phần tính toán phức tạp thì bạn mới tách riêng phần đó ra.' },
    { q: 'Muốn Core Data và SwiftData dùng chung một tệp thì cần gì?', a: ['Hai tệp riêng', 'Tên trùng nhau và bật history tracking', 'iCloud'], c: 1, w: 'Thiếu history tracking thì SwiftData chỉ mở được kho ở chế độ đọc.' },
    { q: 'Trước khi phát hành một bản có đổi model, bước nào đáng làm nhất?', a: ['Xoá app rồi cài lại cho sạch', 'Mở tệp kho của các bản trước bằng bản mới', 'Đổi tên tệp kho'], c: 1, w: 'Đó đúng là chuyện sẽ xảy ra trên máy người dùng, còn cài lại cho sạch thì chỉ giấu lỗi đi.' }]
},
{
  id: 'tra-cuu', name: 'Tra cứu', sum: 'Cú pháp hay dùng, những giới hạn cần nhớ, và nguồn của Apple.',
  steps: [
    { t: 'Bản đồ khoá học', s: 'Bản đồ', g: 't', d: [`
Đây lại là hình đầu tiên của khoá, và giờ bạn đã biết từng mảnh làm gì:

<ul><li><code>@Model</code>: <a href="#model-1">chương 2</a>, thiết kế ở <a href="#quan-he-1">chương 12</a> tới <a href="#ke-thua-1">16</a>.</li><li><code>ModelContainer</code>: <a href="#container-1">chương 3</a>, chuyển đổi ở <a href="#doi-cau-truc-1">chương 19</a> và <a href="#tu-chuyen-doi-1">20</a>.</li><li><code>ModelContext</code>: <a href="#context-1">chương 4</a>, chạy nền ở <a href="#model-actor-1">chương 17</a>.</li><li><code>@Query</code>: <a href="#query-1">chương 8</a> và <a href="#query-dong-1">9</a>, điều kiện ở <a href="#predicate-1">chương 6</a>.</li></ul>`] },
    { t: 'Bảng cú pháp', s: 'Bảng cú pháp', g: 't', d: [
      table('Muốn|Viết', [
        ['Class lưu được', '«@Model final class Comic { … }»', 2, 'model-1'],
        ['Không lưu một thuộc tính', '«@Transient var isOpen = false»', 2, 'model-2'],
        ['Kho cho app', '«.modelContainer(for: Comic.self)»', 3, 'container-3'],
        ['Kho để thử', '«ModelConfiguration(isStoredInMemoryOnly: true)»', 3, 'container-2'],
        ['Thêm, xoá, lưu', '«insert(x)», «delete(x)», «save()»', 4, 'context-1'],
        ['Lấy có điều kiện', '«FetchDescriptor(predicate:sortBy:)»', 5, 'fetch-1'],
        ['Tìm bỏ qua dấu', '«$0.title.localizedStandardContains(s)»', 6, 'predicate-2'],
        ['Chỉ đếm', '«context.fetchCount(…)»', 7, 'vua-du-1'],
        ['Danh sách trên màn hình', '«@Query(sort: \\.title) var comics: [Comic]»', 8, 'query-1'],
        ['Query đổi theo tham số', '«_comics = Query(filter:sort:)» trong «init»', 9, 'query-dong-2'],
        ['Form sửa trực tiếp', '«@Bindable var comic: Comic»', 10, 'sua-1'],
        ['Quan hệ', '«@Relationship(deleteRule:inverse:)»', 12, 'quan-he-1'],
        ['Ảnh lớn', '«@Attribute(.externalStorage)»', 14, 'kieu-luu-5'],
        ['Không trùng', '«@Attribute(.unique)», «#Unique»', 15, 'duy-nhat-1'],
        ['Tìm nhanh', '«#Index<Comic>([\\.title])»', 15, 'duy-nhat-3'],
        ['Làm ở nền', '«@ModelActor actor Warehouse { … }»', 17, 'model-actor-2'],
        ['Đổi tên giữ dữ liệu', '«@Attribute(originalName: "title")»', 19, 'doi-cau-truc-3'],
        ['Đọc nhật ký', '«context.fetchHistory(…)»', 21, 'lich-su-2']])] },
    { t: 'Nguồn', s: 'Nguồn', g: 't', d: [`
Khoá học viết theo tài liệu và các buổi WWDC của Apple dưới đây. Mọi đoạn code có ghi kết quả đều đã chạy thật trên macOS 27 với Xcode 27.1. Khi tài liệu và máy thật khác nhau, bài học ghi theo máy thật và nói rõ điều đó.

<ul><li><a href="https://developer.apple.com/documentation/swiftdata">SwiftData</a>: tài liệu chính</li><li><a href="https://developer.apple.com/documentation/updates/swiftdata">SwiftData updates</a>: mỗi năm có gì mới</li><li><a href="https://developer.apple.com/documentation/coredata/adopting-swiftdata-for-a-core-data-app">Adopting SwiftData for a Core Data app</a></li><li>WWDC26: <a href="https://developer.apple.com/videos/play/wwdc2026/275/">Add persistence with SwiftData</a>, <a href="https://developer.apple.com/videos/play/wwdc2026/274/">What’s new in SwiftData</a>, <a href="https://developer.apple.com/videos/play/wwdc2026/8017/">Group Lab</a></li><li>WWDC25: <a href="https://developer.apple.com/videos/play/wwdc2025/291/">Dive into inheritance and schema migration</a></li><li>WWDC24: <a href="https://developer.apple.com/videos/play/wwdc2024/10137/">What’s new in SwiftData</a>, <a href="https://developer.apple.com/videos/play/wwdc2024/10138/">Create a custom data store</a>, <a href="https://developer.apple.com/videos/play/wwdc2024/10075/">Track model changes with history</a></li><li>WWDC23: <a href="https://developer.apple.com/videos/play/wwdc2023/10187/">Meet SwiftData</a>, <a href="https://developer.apple.com/videos/play/wwdc2023/10195/">Model your schema</a>, <a href="https://developer.apple.com/videos/play/wwdc2023/10196/">Dive deeper</a>, <a href="https://developer.apple.com/videos/play/wwdc2023/10154/">Build an app</a>, <a href="https://developer.apple.com/videos/play/wwdc2023/10189/">Migrate to SwiftData</a></li></ul>`] }],
  quiz: []
});
