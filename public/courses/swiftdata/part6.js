part('Thực chiến',
{
  id: 'widget', name: 'Dùng chung với widget', sum: 'App và widget cùng đọc một kho qua App Group.',
  steps: [
    { t: 'Hai chương trình, một tệp', s: 'App Group', g: 'k', d: [`
Widget là **chương trình riêng**, chạy trong hộp cát riêng. Nó không thấy thư mục của app, nên cũng không thấy kho.

**App Group** là một thư mục chung cho cả hai. Trong Xcode, chọn từng target → **Signing & Capabilities → + → App Groups**, rồi đánh dấu **cùng một** nhóm, tên dạng «group.com.tencuaban.tiemtruyen».

~ Hai cửa hàng khác địa chỉ. Muốn dùng chung hàng thì phải thuê một nhà kho chung, và cả hai cùng có chìa khoá.

Có App Group rồi, «ModelConfiguration()» mặc định **tự đặt kho vào đó** và chuyển kho cũ sang. Nếu bạn tự chọn «url» thì phải tự chép.`],
      v: ['tabs', { title: 'Widget có thấy kho không?', tabs: [
        { name: 'Chưa có App Group', s: { g: 0 }, n: 'Mỗi bên một thư mục. Widget mở ra một kho trống của riêng nó.' },
        { name: 'Có App Group', s: { g: 1 }, n: 'Kho nằm ở thư mục chung, cả hai cùng mở một tệp.' }] }] },
    { t: 'Đọc trong widget', s: 'Đọc trong widget', g: 'm', d: [`
Widget không dùng «@Query» được, vì nó chỉ vẽ sẵn vài tấm hình cho từng thời điểm. Đọc bằng «fetch» trong «TimelineProvider», rồi chép ra struct.`,
      swift({ title: 'Trong target widget', lib: 1 })`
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
Trong app, sau khi «save()» hãy gọi «WidgetCenter.shared.reloadAllTimelines()» để widget vẽ lại ngay.`] },
    { t: 'App là chủ kho', s: 'App là chủ kho', g: 'v', d: [`
Hai chương trình cùng mở một kho thì phải rõ ai làm việc gì:

- **Chỉ app chuyển đổi cấu trúc.** Đừng đưa «migrationPlan» cho widget. Mở không được thì widget hiện “Mở app để cập nhật”.
- **Thêm model vào cả hai target.** Hai bên phải dùng cùng một phiên bản model.
- **Widget muốn ghi** (nút bấm trong widget) thì đặt «context.author = "widget"» và tự «save()». App đọc nhật ký ở chương 21 để biết.
- Đừng bật iCloud cho widget. Nó không đủ thời gian để đồng bộ.

~ Tiệm có hai cửa bán nhưng chỉ một người giữ sổ gốc.`,
      apple('videos/play/wwdc2026/8017/', 'WWDC26: SwiftData Group Lab', 'documentation/swiftdata/modelconfiguration/groupcontainer-swift.struct', 'GroupContainer')],
      v: ['sorter', { title: 'Ai làm việc này?', ask: 'Việc này app làm hay widget làm?', yes: 'App', no: 'Widget', items: [
        { txt: 'Chuyển kho từ phiên bản 1 lên 2', yes: true, why: 'Chỉ một bên được chuyển đổi, và đó là app.' },
        { txt: 'Đếm số phiếu để hiện ngoài màn hình chính', yes: false, why: 'Chỉ đọc, widget làm được.' },
        { txt: 'Đồng bộ với iCloud', yes: true, why: 'Widget chạy rất ngắn, không kịp đồng bộ.' },
        { txt: 'Xoá phần nhật ký đã cũ', yes: true, why: 'App biết mọi bên đã đọc tới đâu.' }] }] }],
  quiz: [
    { q: 'Widget mở kho ra trống trơn. Nghĩ tới gì đầu tiên?', a: ['Widget không hỗ trợ SwiftData', 'Hai target chưa chung App Group', 'Thiếu mạng'], c: 1, w: 'Không chung nhóm thì mỗi bên một thư mục.' },
    { q: 'Vì sao không đưa «migrationPlan» cho widget?', a: ['Vì tốn chỗ', 'Vì chỉ một chương trình nên chuyển đổi kho', 'Vì widget chỉ đọc JSON'], c: 1, w: 'Để app làm, widget mở lỗi thì nhắc người dùng mở app.' },
    { q: 'Widget đọc dữ liệu bằng gì?', a: ['«@Query»', '«context.fetch» trong provider', '«@State»'], c: 1, w: 'Widget vẽ sẵn, không theo dõi thay đổi.' },
    { q: 'Khách đánh dấu trả truyện ngay trên widget. Làm sao app biết chính xác widget vừa đổi gì?', a: ['Widget gọi thẳng một hàm của app', 'Đọc nhật ký từ token cũ, lọc theo «author»', 'Bật iCloud'], c: 1, w: 'Hai chương trình không gọi hàm của nhau được. Chỗ gặp nhau duy nhất là cái kho và nhật ký của nó.' }]
},
{
  id: 'icloud', name: 'Đồng bộ iCloud', sum: 'Bật đồng bộ, những luật phải theo, và điều dễ quên khi phát hành.',
  steps: [
    { t: 'SwiftData đồng bộ thế nào', s: 'Toàn cảnh', g: 'k', d: [`
Bật iCloud thì SwiftData giữ kho trên máy **và** chép thay đổi lên iCloud riêng của người dùng. Máy khác của họ tải về. Bạn không viết code mạng.

- Mất mạng vẫn dùng bình thường, có mạng thì đồng bộ sau.
- **Không tức thì**: hệ thống tự chọn lúc, có khi vài giây, có khi vài phút.
- Bạn không xem được dữ liệu của người dùng.

Vì vậy đừng thiết kế tính năng nào cần “bấm ở máy này, máy kia thấy ngay”. iCloud hợp với dữ liệu **của một người** đi theo các máy của họ, không hợp để làm phòng chat.

! Phần này cần tài khoản Apple Developer trả phí và hai máy thật. Nên khác các chương trước, code ở đây **chỉ được kiểm tra là biên dịch được**, chưa chạy thử với iCloud thật. Cách làm lấy từ tài liệu của Apple.`],
      v: ['tabs', { title: 'Thêm một cuốn trên iPhone', tabs: [
        { name: '1. Lưu trên máy', s: { p: 1 }, n: '«save()» ghi vào kho trên iPhone. Xong ngay, không cần mạng.' },
        { name: '2. Lên iCloud', s: { p: 1, c: 1 }, n: 'Lúc thuận tiện, hệ thống gửi thay đổi lên.' },
        { name: '3. Về iPad', s: { p: 1, c: 1, i: 1 }, n: 'iPad nhận tin, tải về kho của nó. «@Query» tự cập nhật.' }] }] },
    { t: 'Cách bật', s: 'Cách bật', g: 'm', d: [`
Trong target của app, mục **Signing & Capabilities**:

- Thêm **iCloud**, đánh dấu **CloudKit**, tạo một container.
- Thêm **Background Modes**, đánh dấu **Remote notifications**.

Vậy là đủ: «.modelContainer(for:)» thấy quyền iCloud thì tự đồng bộ. Muốn nói rõ hoặc muốn tắt thì ghi trong cấu hình:`,
      swift({ title: 'Truyện đồng bộ, còn nháp thì không', lib: 1 })`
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
iCloud khắt khe hơn kho trên máy. Vi phạm thì **mở kho thất bại**.

- Không có «.unique» hay «#Unique».
- Mọi thuộc tính phải **optional hoặc có giá trị mặc định**.
- Mọi quan hệ phải **optional** và có inverse.
- Không dùng «deleteRule: .deny».

Vì sao? Hai máy có thể cùng tạo một món lúc mất mạng, và một món có thể về tới nơi trước món nó trỏ tới. Kho phải chấp nhận được lúc còn thiếu.`],
      v: ['sorter', { title: 'iCloud có chịu không?', ask: 'Khai báo này dùng với iCloud được không?', yes: 'Được', no: 'Không', items: [
        { code: 'var title: String = ""', yes: true, why: 'Có giá trị mặc định.' },
        { code: 'var title: String', yes: false, why: 'Thiếu mặc định. Thêm «= ""» là được.' },
        { code: '@Attribute(.unique)\nvar isbn: String = ""', yes: false, why: 'Hai máy mất mạng có thể cùng tạo một mã, iCloud không giữ được luật này.' },
        { code: 'var customer: Customer?', yes: true, why: 'Quan hệ optional.' },
        { code: '@Relationship(\n  inverse: \\Rental.customer)\nvar rentals: [Rental]?', yes: true, why: 'Với iCloud, cả mảng quan hệ cũng nên là optional.' }] }] },
    { t: 'Trước khi phát hành', s: 'Trước phát hành', g: 'v', d: [`
iCloud có hai môi trường: **Development** khi chạy từ Xcode, và **Production** cho TestFlight và App Store.

- Trước khi phát hành, vào **CloudKit Console** bấm **Deploy Schema Changes** để chép cấu trúc sang Production. Quên bước này thì bản App Store không đồng bộ.
- Đã lên Production thì **chỉ được thêm**: không xoá, không đổi tên, không đổi kiểu.
- Tự xử lý trùng: sau khi đồng bộ, tìm món trùng mã rồi gộp lại.
- Thử thật bằng hai máy cùng tài khoản. Muốn giục đồng bộ thì đưa app xuống nền rồi mở lại.`,
      apple('documentation/swiftdata/syncing-model-data-across-a-persons-devices', 'Syncing model data across a person’s devices', 'documentation/coredata/creating-a-core-data-model-for-cloudkit', 'Creating a Core Data model for CloudKit')] }],
  quiz: [
    { q: 'Vì sao iCloud không cho «.unique»?', a: ['Vì chậm', 'Hai máy mất mạng có thể cùng tạo một mã', 'Vì Apple quên'], c: 1, w: 'Không ai kiểm tra được trùng khi các máy không nói chuyện với nhau.' },
    { q: 'Chạy từ Xcode đồng bộ tốt, bản App Store thì không. Vì sao?', a: ['App Store chặn', 'Chưa Deploy Schema Changes sang Production', 'Thiếu «@Query»'], c: 1, w: 'Hai môi trường có cấu trúc riêng.' },
    { q: 'Đã lên Production rồi muốn đổi tên thuộc tính?', a: ['Đổi thoải mái', 'Không đổi được, chỉ thêm cái mới', 'Xoá rồi tạo lại'], c: 1, w: 'App cũ trên máy khác vẫn đang dùng tên cũ.' },
    { q: 'iPad mất mạng sửa giá thành 7, iPhone cũng mất mạng sửa giá thành 9. Có mạng lại thì sao?', a: ['Giữ cả hai giá', 'Chỉ một giá được giữ, nên đừng dựa vào nó cho số liệu quan trọng', 'App hỏi người dùng chọn'], c: 1, w: 'Một thuộc tính chỉ có một giá trị cuối. Cần giữ đủ thì ghi mỗi lần đổi thành **một món mới**, rồi cộng lại.' }]
},
{
  id: 'kiem-thu', name: 'Kiểm thử và gỡ lỗi', sum: 'Test chạy trong nháy mắt với kho trong bộ nhớ, và cách nhìn vào bên trong kho.',
  steps: [
    { t: 'Mỗi test một kho mới', s: 'Viết test', g: 'm', d: [`
Kho trong bộ nhớ tạo rất nhanh, nên **mỗi test tự tạo một cái**. Không test nào ảnh hưởng test nào.

Dùng chung một kho thì test chạy riêng đúng, chạy cùng nhau lại sai, và sai mỗi lần một kiểu. Đó là loại lỗi tốn thời gian nhất.`,
      swift({ title: 'ShopTests.swift', skip: 'Swift Testing' })`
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
Muốn dễ test thì đưa điều kiện ra khỏi View, đặt thành một «FetchDescriptor» có tên. View và test cùng dùng:`,
      swift({ run: '["Shin"]' })`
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
! Giữ «container» hoặc «context» trong một biến suốt lúc test. Để chúng biến mất mà vẫn cầm model thì app có thể dừng.`] },
    { t: 'Nhìn vào bên trong kho', s: 'Xem SQL', g: 'm', d: [`
Trong Xcode, chọn **Product → Scheme → Edit Scheme → Run → Arguments**, thêm:

- «-com.apple.CoreData.SQLDebug 1»: in ra mọi câu truy vấn và thời gian chạy.
- «-com.apple.CoreData.ConcurrencyDebug 1»: dừng app ngay khi có ai dùng context sai chỗ.

Muốn mở tệp kho, in đường dẫn của nó ra rồi dùng công cụ đọc SQLite bất kỳ:`,
      swift({ run: 'tiem.store' })`
let place = ModelConfiguration(url: newStore("tiem"))
let container = try ModelContainer(
    for: Comic.self, configurations: place)
for store in container.configurations {
    print(store.url.lastPathComponent)
}`, `
Chỉ **đọc** thôi. Sửa tay vào tệp có thể làm SwiftData không mở được nữa.

Chậm mà không biết vì sao thì dùng Instruments, mẫu **Data Persistence**, để xem lần fetch nào lâu.`],
      v: ['tabs', { title: 'Bật SQLDebug rồi cuộn danh sách', tabs: [
        { name: 'Ổn', s: { q: 1 }, n: 'Một câu truy vấn lấy cả danh sách.' },
        { name: 'Có vấn đề', s: { q: 50 }, n: '50 dòng, 50 câu truy vấn: mỗi dòng đọc thêm «customer». Nạp sẵn bằng «relationshipKeyPathsForPrefetching».' }] }] },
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
    { q: 'Vì sao mỗi test nên có kho riêng?', a: ['Để chạy chậm lại', 'Để test này không ảnh hưởng test kia', 'Vì Xcode đòi'], c: 1, w: 'Kho trong bộ nhớ tạo rất nhanh, không có lý do để dùng chung.' },
    { q: 'Muốn biết app đang gửi câu truy vấn nào thì làm gì?', a: ['Đoán', 'Thêm «-com.apple.CoreData.SQLDebug 1»', 'Mở tệp bằng Word'], c: 1, w: 'Mọi câu truy vấn hiện ra trong console.' },
    { q: 'Bật SQLDebug, cuộn danh sách 50 dòng thì thấy 51 câu truy vấn. Nghĩa là gì?', a: ['Bình thường, mỗi dòng một câu', 'Mỗi dòng đang tự đọc thêm một quan hệ, nên nạp sẵn quan hệ đó', 'Kho bị hỏng'], c: 1, w: 'Một câu lấy danh sách, rồi mỗi dòng hỏi thêm một lần. Nạp sẵn bằng «relationshipKeyPathsForPrefetching» thì chỉ còn vài câu.' }]
},
{
  id: 'du-an', name: 'Ráp thành một app', sum: 'Sắp xếp dự án, một app nhỏ hoàn chỉnh, và đường đi từ Core Data.',
  steps: [
    { t: 'Cái gì để ở đâu', s: 'Sắp xếp tệp', g: 'm', d: [`
Một cách xếp vừa đủ cho app nhỏ và vừa:

- **Models**: các «@Model», «VersionedSchema», kế hoạch chuyển đổi. Widget cũng dùng thư mục này.
- **Data**: nơi tạo container, các «FetchDescriptor» có tên, «@ModelActor».
- **Views**: màn hình, dùng «@Query» và context thẳng trong đó.
- **Preview Content**: kho mẫu.

Có cần bọc SwiftData trong một lớp riêng không? Với app nhỏ thì **không**: «@Query» trong View là cách SwiftData được thiết kế để dùng. Phần tính toán phức tạp thì đưa ra class riêng, dùng «ResultsObserver» hoặc «fetch».`] },
    { t: 'App tiệm truyện', s: 'App hoàn chỉnh', g: 'm', d: [`
Dán cả tệp vào một dự án app mới, thay cho tệp có «@main», rồi xoá «ContentView.swift». Có danh sách, tìm kiếm, thêm, sửa, xoá và hoàn tác.`,
      swift({ title: 'ComicShopApp.swift', lib: 1 })`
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
Thử thêm: phiếu thuê theo khách (chương 12), lọc còn hàng (chương 9), nhập từ tệp (chương 18).`] },
    { t: 'Đang có app Core Data', s: 'Từ Core Data', g: 'm', d: [`
SwiftData chạy trên nền Core Data, nên không phải viết lại một lần. Ba lựa chọn:

- **Để nguyên.** Core Data vẫn được hỗ trợ và vẫn có những thứ SwiftData chưa có, như chia sẻ dữ liệu iCloud giữa nhiều người.
- **Chạy song song.** Hai bên cùng mở **một tệp kho**. Tính năng mới viết bằng SwiftData.
- **Chuyển hẳn.** Mỗi entity thành một «@Model», trỏ container tới tệp cũ.

Để hai bên mở chung một tệp:

- Tên model và thuộc tính phải **trùng tên** với entity. Khác thì dùng «originalName».
- Class Core Data đổi tên (ví dụ «CDComic») để không đụng class mới.
- Phía Core Data phải bật «NSPersistentHistoryTrackingKey», không thì kho mở ra chỉ đọc.`,
      `<div class="wrap"><table class="stack"><thead><tr><th>Core Data</th><th>SwiftData</th></tr></thead><tbody><tr><td data-h="Core Data">Tệp .xcdatamodeld</td><td data-h="SwiftData">Class với <code>@Model</code></td></tr><tr><td data-h="Core Data"><code>NSPersistentContainer</code></td><td data-h="SwiftData"><code>ModelContainer</code></td></tr><tr><td data-h="Core Data"><code>NSManagedObjectContext</code></td><td data-h="SwiftData"><code>ModelContext</code></td></tr><tr><td data-h="Core Data"><code>NSFetchRequest</code>, <code>NSPredicate</code></td><td data-h="SwiftData"><code>FetchDescriptor</code>, <code>#Predicate</code></td></tr><tr><td data-h="Core Data"><code>@FetchRequest</code></td><td data-h="SwiftData"><code>@Query</code></td></tr><tr><td data-h="Core Data"><code>NSFetchedResultsController</code></td><td data-h="SwiftData"><code>ResultsObserver</code> (iOS 27)</td></tr></tbody></table></div>`,
      apple('documentation/coredata/adopting-swiftdata-for-a-core-data-app', 'Adopting SwiftData for a Core Data app', 'videos/play/wwdc2023/10189/', 'WWDC23: Migrate to SwiftData')],
      v: ['decide', { title: 'Có nên chuyển không?', nodes: {
        start: { q: 'App mới, chưa có người dùng?', y: 'neu', n: 'old' },
        neu: { r: 'Dùng SwiftData luôn', d: 'Chỉ cần app hỗ trợ từ iOS 17 trở lên.' },
        old: { q: 'Có dùng tính năng chỉ Core Data có, hoặc còn hỗ trợ iOS 16?', y: 'keep', n: 'side' },
        keep: { r: 'Giữ Core Data', d: 'Nó không bị bỏ. Khi nào hết lý do thì tính tiếp.' },
        side: { q: 'App lớn, nhiều màn hình?', y: 'both', n: 'full' },
        both: { r: 'Chạy song song', d: 'Chung một tệp kho, chuyển từng màn hình.' },
        full: { r: 'Chuyển hẳn', d: 'Viết model trùng tên, mở tệp cũ, thử với kho thật của bản trước.' } } }] },
    { t: 'Danh sách trước khi phát hành', s: 'Trước phát hành', g: 't', d: [`
- Có «VersionedSchema» cho bản này, và đã cất một tệp kho để thử bản sau.
- Đã thử mở kho của **mọi bản cũ** bằng bản mới.
- «ModelContainer» mở lỗi thì có màn hình báo, không chỉ dừng app.
- Việc quan trọng thì tự gọi «save()» và báo khi lỗi.
- Thử với **10.000 dòng**: danh sách cuộn mượt, có «fetchLimit» và «#Index» ở cột hay lọc.
- Không để mật khẩu hay token trong kho.
- Có nút xoá hết dữ liệu nếu app giữ thông tin cá nhân.`] }],
  quiz: [
    { q: 'App SwiftUI nhỏ có nên bọc SwiftData trong lớp riêng?', a: ['Luôn luôn', 'Không cần, dùng «@Query» ngay trong View', 'Cấm dùng «@Query»'], c: 1, w: 'Khi có phần tính toán phức tạp thì mới tách phần đó ra.' },
    { q: 'Chạy Core Data và SwiftData chung một tệp thì cần gì?', a: ['Hai tệp riêng', 'Tên trùng nhau và bật history tracking', 'iCloud'], c: 1, w: 'Thiếu history tracking thì SwiftData mở kho ở chế độ chỉ đọc.' },
    { q: 'Trước khi phát hành bản có đổi model, bước nào đáng làm nhất?', a: ['Xoá app rồi cài lại cho sạch', 'Mở tệp kho của các bản trước bằng bản mới', 'Đổi tên tệp kho'], c: 1, w: 'Đó đúng là chuyện sẽ xảy ra trên máy người dùng. Cài lại cho sạch thì chỉ giấu lỗi đi.' }]
},
{
  id: 'tra-cuu', name: 'Tra cứu', sum: 'Cú pháp hay dùng, giới hạn cần nhớ, và nguồn của Apple.',
  steps: [
    { t: 'Bản đồ khoá học', s: 'Bản đồ', g: 't', d: [`
Quay lại hình đầu tiên. Giờ bạn đã biết từng mảnh làm gì:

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
Khoá học viết theo tài liệu và các buổi WWDC của Apple dưới đây. Mọi đoạn code có ghi kết quả đều đã chạy thật trên macOS 27 với Xcode 27.1. Chỗ nào tài liệu và máy thật khác nhau, bài học ghi theo máy thật và nói rõ.`,
      `<ul><li><a href="https://developer.apple.com/documentation/swiftdata">SwiftData</a>: tài liệu chính</li><li><a href="https://developer.apple.com/documentation/updates/swiftdata">SwiftData updates</a>: mỗi năm có gì mới</li><li><a href="https://developer.apple.com/documentation/coredata/adopting-swiftdata-for-a-core-data-app">Adopting SwiftData for a Core Data app</a></li><li>WWDC26: <a href="https://developer.apple.com/videos/play/wwdc2026/275/">Add persistence with SwiftData</a>, <a href="https://developer.apple.com/videos/play/wwdc2026/274/">What’s new in SwiftData</a>, <a href="https://developer.apple.com/videos/play/wwdc2026/8017/">Group Lab</a></li><li>WWDC25: <a href="https://developer.apple.com/videos/play/wwdc2025/291/">Dive into inheritance and schema migration</a></li><li>WWDC24: <a href="https://developer.apple.com/videos/play/wwdc2024/10137/">What’s new in SwiftData</a>, <a href="https://developer.apple.com/videos/play/wwdc2024/10138/">Create a custom data store</a>, <a href="https://developer.apple.com/videos/play/wwdc2024/10075/">Track model changes with history</a></li><li>WWDC23: <a href="https://developer.apple.com/videos/play/wwdc2023/10187/">Meet SwiftData</a>, <a href="https://developer.apple.com/videos/play/wwdc2023/10195/">Model your schema</a>, <a href="https://developer.apple.com/videos/play/wwdc2023/10196/">Dive deeper</a>, <a href="https://developer.apple.com/videos/play/wwdc2023/10154/">Build an app</a>, <a href="https://developer.apple.com/videos/play/wwdc2023/10189/">Migrate to SwiftData</a></li></ul>`] }],
  quiz: []
});
