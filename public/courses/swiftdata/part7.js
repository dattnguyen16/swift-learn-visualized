part('Làm app thật',
{
  id: 'kiem-thu', name: 'Kiểm thử và gỡ lỗi', sum: 'Viết test chạy trong nháy mắt, thử với dữ liệu của bản cũ, và xem SwiftData đang làm gì bên dưới.',
  steps: [
    { t: 'Mỗi test một container mới', s: 'Viết test', g: 'm', d: [`
Kho trong bộ nhớ được tạo rất nhanh, nên **mỗi test tự tạo một container** và không test nào ảnh hưởng tới test nào. Nếu dùng chung, từng test chạy riêng thì đúng mà chạy cùng nhau lại sai, mỗi lần sai một kiểu, và loại lỗi này tìm rất mất thời gian.`, swift({ title: 'ShopTests.swift', solo: 1, skip: 'cần dự án có target test' })`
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
«Comic.available» trong test là một «FetchDescriptor» được đặt tên. Khi đưa điều kiện ra khỏi View như vậy, cả màn hình lẫn test cùng dùng một chỗ, nên test đúng thì màn hình cũng đúng:`, swift({ run: '["Shin"]' })`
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
! Context bạn tự tạo, như trong «init» ở trên, giữ container lại giúp bạn. Còn «container.mainContext» thì không. Nếu test dùng context chính, bạn phải cất cả «container» vào một thuộc tính, không thì vừa thêm dữ liệu là test dừng ngang.`] },
    { t: 'Thử chuyển đổi với dữ liệu của bản cũ', s: 'Thử với kho cũ', g: 'm', d: [`
Test ở bước 1 lúc nào cũng bắt đầu bằng một kho mới tinh, nên không bao giờ phát hiện được lỗi chuyển đổi dữ liệu. Muốn phát hiện, test phải mở **đúng tệp kho của bản cũ**, giống như app sẽ làm trên máy người dùng.

Mỗi lần phát hành, bạn chạy bản đó trên máy giả lập, thêm vài dữ liệu, rồi chép tệp kho vào thư mục của test với tên như «v1.store». Từ đó về sau, bản code nào cũng phải mở được tất cả những tệp ấy.`, swift({ title: 'MigrationTests.swift', solo: 1, skip: 'cần dự án có target test' })`
import Foundation
import SwiftData
import Testing
@testable import ComicShop

struct MigrationTests {
    @Test(arguments: ["v1", "v2"])
    func opensOldStore(_ version: String) throws {
        let copy = try copyOfStore(version)
        let container = try ModelContainer(
            for: Comic.self, migrationPlan: ShopPlan.self,
            configurations: ModelConfiguration(url: copy))
        let comics = try ModelContext(container)
            .fetch(FetchDescriptor<Comic>())
        #expect(comics.count == 3)
        #expect(comics.allSatisfy { !$0.title.isEmpty })
    }

    // mở kho là sửa luôn tệp, nên phải chép ra nơi khác trước
    private func copyOfStore(_ version: String) throws -> URL {
        let folder = URL.temporaryDirectory
            .appending(path: UUID().uuidString)
        try FileManager.default.createDirectory(
            at: folder, withIntermediateDirectories: true)
        let bundle = Bundle(for: Marker.self)
        for end in ["", "-wal", "-shm"] {
            let name = "\(version).store\(end)"
            guard let file = bundle.url(
                forResource: name, withExtension: nil)
            else { continue }
            try FileManager.default.copyItem(
                at: file, to: folder.appending(path: name))
        }
        return folder.appending(path: "\(version).store")
    }
}
private final class Marker {}   // để tìm ra thư mục của test`, `
Lúc cất kho, bạn nhớ chép cả tệp «-wal», vì dữ liệu vừa thêm có thể vẫn còn nằm trong đó.

Đừng chỉ kiểm tra là mở được. Bạn hãy so cả số dòng lẫn vài giá trị cụ thể, vì lỗi quên «originalName» ở chương 20 vẫn mở kho bình thường mà dữ liệu thì đã mất.`],
      v: ['tabs', { title: 'Bản 3 có mở được kho cũ không?', tabs: [
        { name: 'Kho mới tinh', s: { f: 'trống', ok: 1 }, n: 'Test xanh, nhưng chẳng có gì để chuyển đổi nên không chứng minh được điều gì.' },
        { name: 'Kho của bản 1', s: { f: 'v1.store', ok: 0 }, n: 'Test đỏ. Bạn biết trước khi phát hành, chứ không phải từ đánh giá một sao.' },
        { name: 'Sửa kế hoạch', s: { f: 'v1.store', ok: 1 }, n: 'Kho cũ mở được và đủ dữ liệu. Tệp này ở lại trong bộ test để thử cho mọi bản sau.' }] }] },
    { t: 'Xem SwiftData đang lưu và đọc gì', s: 'Xem SQL và tệp', g: 'm', d: [`
Khi app chậm hoặc dữ liệu không như ý, bạn nên xem tận mắt SwiftData đang hỏi gì và ghi gì. Trong Xcode, bạn mở **Product → Scheme → Edit Scheme → Run → Arguments** rồi thêm «-com.apple.CoreData.SQLDebug 1». Từ đó mọi câu SQL cùng thời gian chạy của nó hiện ra trong khung console.

Bạn mở một danh sách rồi đếm số câu «SELECT». Danh sách 50 dòng mà ra hơn 50 câu thì mỗi dòng đang tự hỏi kho, như đã thấy ở chương 12.

Tệp kho cũng mở được bằng bất kỳ công cụ đọc SQLite nào, chẳng hạn DB Browser for SQLite. Đường dẫn của tệp lấy từ container:`, swift({ run: 'tiem.store' })`
let place = ModelConfiguration(url: newStore("tiem"))
let container = try ModelContainer(
    for: Comic.self, configurations: place)
for store in container.configurations {
    print(store.url.lastPathComponent)
}`, `
Trong app, bạn in cả «store.url.path()» để có đường dẫn đầy đủ. Bạn chỉ nên **đọc** thôi, vì sửa tay vào tệp có thể làm SwiftData không mở được nữa.

Còn khi muốn biết lần đọc nào lâu, lần đọc nào lặp lại, bạn chạy app trong **Instruments** với mẫu **Data Persistence**.`],
      v: ['tabs', { title: 'Bật SQLDebug rồi cuộn danh sách', tabs: [
        { name: 'Bình thường', s: { q: 2 }, n: 'Vài câu truy vấn là lấy đủ cả danh sách.' },
        { name: 'Có vấn đề', s: { q: 52 }, n: 'Mỗi dòng đọc thêm một phiếu nên có thêm 50 câu. Bạn đọc sẵn bằng «relationshipKeyPathsForPrefetching» như ở chương 12.' }] }] },
    { t: 'Lỗi hay gặp và nguyên nhân', s: 'Lỗi hay gặp', g: 't', d: [`
Khi app hỏng, bạn tìm dòng giống với những gì mình đang thấy rồi mở chương bên cạnh.`,
      table('Thấy gì|Thường là vì', [
        ['«loadIssueModelContainer» khi mở app', 'Đổi model mà kho cũ không tự chuyển được', 20, 'doi-cau-truc-4'],
        ['«unsupportedPredicate», hoặc app dừng khi lọc', 'Điều kiện có phép tính mà SQL không làm được', 6, 'predicate-4'],
        ['Danh sách luôn trống, thêm gì cũng không hiện', 'Quên gắn «.modelContainer»', 3, 'container-4'],
        ['Danh sách trống trong preview', 'Chưa gắn container mẫu cho preview', 11, 'xem-truoc-1'],
        ['Thêm rồi mà lần sau mở lại không còn', 'Chưa «save()», hoặc tắt ngang bằng nút Stop', 4, 'context-4'],
        ['Đếm quan hệ ra 0 dù đã nối', 'Thiếu «inverse»', 12, 'quan-he-2'],
        ['“Constraint trigger violation” khi gọi «delete(model:)»', 'Những dòng cần xoá còn nằm trong một mảng quan hệ không optional', 13, 'xoa-4'],
        ['Màn hình khựng', 'Làm việc nặng trên main thread, hoặc đọc quá nhiều', 17, 'model-actor-3'],
        ['App dừng khi đọc một model', 'Model đã bị xoá mà một biến hay một màn hình vẫn dùng', 10, 'sua-5'],
        ['Vừa sửa xong, lát sau giá trị quay về số cũ', 'Một context khác giữ bản cũ rồi lưu đè lên', 17, 'model-actor-5'],
        ['“unknown model version” khi mở app', '«V1» trong kế hoạch không khớp với bản đã phát hành', 21, 'tu-chuyen-doi-4'],
        ['«historyTokenExpired»', 'Phần lịch sử đó đã bị xoá, phải đọc lại từ đầu', 22, 'lich-su-4'],
        ['Hai máy đồng bộ xong thì dữ liệu nhân đôi', 'iCloud không chống trùng, phải tự gộp', 25, 'icloud-4']]),
      apple('documentation/swiftdata/swiftdataerror', 'SwiftDataError', 'documentation/xcode/testing', 'Testing')] }],
  quiz: [
    { q: 'Vì sao mỗi test nên có container riêng?', a: ['Để các test chạy chậm lại, dễ theo dõi', 'Để test này không ảnh hưởng test kia', 'Vì Xcode không cho dùng chung container'], c: 1, w: 'Tạo kho trong bộ nhớ rất nhanh, nên không có lý do gì để dùng chung.' },
    { q: 'Mọi test đều xanh, nhưng bản cập nhật vẫn làm app của người dùng không mở được. Bộ test đang thiếu gì?', a: ['Test bấm thử từng nút trên giao diện', 'Test mở một tệp kho lấy từ bản cũ', 'Test đo thời gian mở từng màn hình'], c: 1, w: 'Test chỉ dùng kho mới tinh thì không bao giờ chạm tới phần chuyển đổi dữ liệu.' },
    { q: 'Bạn bật SQLDebug, mở danh sách 50 khách thì thấy hơn 50 câu truy vấn. Điều đó nghĩa là gì?', a: ['Bình thường, danh sách nào cũng mỗi dòng một câu', 'Mỗi dòng đang tự đọc thêm một quan hệ', 'Kho bị hỏng nên phải đọc lại nhiều lần'], c: 1, w: 'Vài truy vấn đầu lấy danh sách, còn lại là mỗi dòng hỏi thêm một lần. Đọc sẵn bằng «relationshipKeyPathsForPrefetching» thì chỉ còn vài câu.' }]
},
{
  id: 'du-an', name: 'Làm một app hoàn chỉnh', sum: 'Sắp xếp dự án, ráp mọi phần đã học thành một app chạy được, và chuyển dần từ Core Data.',
  steps: [
    { t: 'Đặt code ở đâu', s: 'Sắp xếp tệp', g: 'm', d: [`
Với app nhỏ và vừa, bạn có thể chia thư mục như sau:

- **Models** chứa các «@Model», «VersionedSchema» và kế hoạch chuyển đổi. Widget cũng dùng thư mục này.
- **Data** chứa nơi tạo container, các «FetchDescriptor» có tên và «@ModelActor».
- **Views** chứa các màn hình, dùng thẳng «@Query» và context.
- **Preview Content** chứa dữ liệu mẫu.

Nhiều người hỏi có cần bọc SwiftData trong một lớp riêng không, kiểu mọi màn hình chỉ được gọi qua một «ComicRepository». Với app nhỏ thì **không cần**. «@Query» trong View chính là cách SwiftData được thiết kế để dùng, bọc lại là bạn phải tự viết phần cập nhật màn hình mà nó đang làm sẵn. Khi có phần tính toán phức tạp, bạn đưa riêng phần đó ra một class, dùng «ResultsObserver» hoặc «fetch».`] },
    { t: 'App tiệm truyện', s: 'App hoàn chỉnh', g: 'm', d: [`
Bạn tạo một dự án app mới, dán cả đoạn dưới vào thay cho tệp có «@main», rồi xoá «ContentView.swift». App này có danh sách và tìm kiếm, thêm, sửa, xoá có hỏi lại, cho thuê và trả truyện.`, swift({ title: 'ComicShopApp.swift', lib: 1 })`
@Model
final class Comic {
    var title: String = ""
    var price: Int = 3
    var stock: Int = 1
    @Relationship(deleteRule: .cascade, inverse: \Rental.comic)
    var rentals: [Rental] = []
    init(title: String, price: Int) {
        self.title = title
        self.price = price
    }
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

@main
struct ComicShopApp: App {
    @State private var store = Result {
        try ModelContainer(for: Comic.self)
    }
    var body: some Scene {
        WindowGroup {
            switch store {
            case .success(let container):
                ShopView().modelContainer(container)
            case .failure(let error):
                ContentUnavailableView(
                    "Chưa mở được dữ liệu",
                    systemImage: "externaldrive",
                    description: Text(error.localizedDescription))
            }
        }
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
                    ComicDetail(comic: $0)
                }
                .toolbar {
                    Button("Nhập", systemImage: "plus") {
                        isAdding = true
                    }
                }
        }
        .searchable(text: $search)
        .sheet(isPresented: $isAdding) {
            ComicEditor(comic: nil)
        }
    }
}

struct ComicList: View {
    @Query private var comics: [Comic]

    init(search: String) {
        _comics = Query(filter: #Predicate {
            search.isEmpty
                || $0.title.localizedStandardContains(search)
        }, sort: \.title)
    }

    var body: some View {
        List(comics) { comic in
            NavigationLink(value: comic) {
                LabeledContent(comic.title,
                               value: "còn \(comic.stock)")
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

struct ComicDetail: View {
    let comic: Comic
    @Environment(\.modelContext) private var context
    @Environment(\.dismiss) private var dismiss
    @State private var customer = ""
    @State private var isEditing = false
    @State private var isAsking = false

    var body: some View {
        List {
            Section("Còn \(comic.stock) bản") {
                TextField("Tên khách", text: $customer)
                Button("Cho thuê 3 ngày", action: rent)
                    .disabled(customer.isEmpty || comic.stock == 0)
            }
            Section("Đang cho thuê") {
                ForEach(rentals) { rental in
                    LabeledContent(rental.customer) {
                        Button("Đã trả") { giveBack(rental) }
                    }
                }
            }
        }
        .navigationTitle(comic.title)
        .toolbar {
            Button("Sửa") { isEditing = true }
            Button("Xoá", role: .destructive) { isAsking = true }
        }
        .sheet(isPresented: $isEditing) {
            ComicEditor(comic: comic)
        }
        .confirmationDialog("Xoá cuốn này?",
                            isPresented: $isAsking) {
            Button("Xoá", role: .destructive) {
                dismiss()
                context.delete(comic)
            }
        }
    }

    private var rentals: [Rental] {
        comic.rentals.sorted { $0.due < $1.due }
    }
    private func rent() {
        let due = Date.now.addingTimeInterval(3 * 86_400)
        comic.stock -= 1
        comic.rentals.append(Rental(customer: customer, due: due))
        customer = ""
    }
    private func giveBack(_ rental: Rental) {
        comic.stock += 1
        context.delete(rental)
    }
}

struct ComicEditor: View {
    let comic: Comic?
    @Environment(\.modelContext) private var context
    @Environment(\.dismiss) private var dismiss
    @State private var title = ""
    @State private var price = 3

    var body: some View {
        NavigationStack {
            Form {
                TextField("Tên truyện", text: $title)
                Stepper("\(price) nghìn một ngày",
                        value: $price, in: 1...50)
            }
            .toolbar {
                ToolbarItem(placement: .cancellationAction) {
                    Button("Huỷ") { dismiss() }
                }
                ToolbarItem(placement: .confirmationAction) {
                    Button("Lưu", action: save)
                        .disabled(title.isEmpty)
                }
            }
            .onAppear {
                guard let comic else { return }
                title = comic.title
                price = comic.price
            }
        }
    }

    private func save() {
        if let comic {
            comic.title = title
            comic.price = price
        } else {
            context.insert(Comic(title: title, price: price))
        }
        dismiss()
    }
}`, `
Đoạn code dài, nhưng phần nào cũng đã gặp ở các chương trước. Khi đọc lại, bạn thử tự trả lời vì sao nó được viết như vậy:`,
      table('Phần trong app|Đã học ở', [
        ['«Result { try ModelContainer(…) }» và màn hình báo lỗi', 'Mở kho lỗi mà app không tắt', 3, 'container-5'],
        ['«_comics = Query(…)» trong «init»', 'Tìm theo chữ đang gõ', 9, 'query-dong-2'],
        ['«ComicEditor» chép giá trị vào «@State»', 'Bấm Huỷ là bỏ được', 10, 'sua-3'],
        ['«dismiss()» rồi mới «delete»', 'Không đọc phải cuốn đã xoá', 10, 'sua-5'],
        ['«rentals.sorted { … }»', 'Mảng quan hệ không giữ thứ tự', 12, 'quan-he-3'],
        ['«deleteRule: .cascade»', 'Xoá truyện thì phiếu mất theo', 13, 'xoa-2']]), `
Khi đã chạy được, bạn thử thêm mục “Quá hạn” ở đầu danh sách (chương 6), nhập truyện từ một tệp (chương 18), hoặc một widget đếm số phiếu đang mở (chương 24).`] },
    { t: 'Chuyển từ Core Data sang', s: 'Từ Core Data', g: 'm', d: [`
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
    { t: 'Kiểm tra trước khi phát hành', s: 'Trước khi phát hành', g: 't', d: [`
Bạn đi qua danh sách này trước mỗi lần phát hành:

- Bản này đã có «VersionedSchema», và bạn đã cất một tệp kho để thử bản sau.
- Bản mới đã mở thử được kho của **mọi bản cũ**.
- Khi «ModelContainer» mở lỗi, app có màn hình báo chứ không dừng luôn.
- Những việc quan trọng đều tự gọi «save()» và báo khi lỗi.
- Đã thử với **10.000 dòng**: danh sách cuộn mượt, có «fetchLimit», và có «#Index» ở cột hay lọc.
- Trong kho không có mật khẩu hay token.
- Có nút xoá hết dữ liệu nếu app giữ thông tin cá nhân.

Nút xoá hết dữ liệu chỉ cần gọi «delete(model:)» cho từng model. Thứ tự ở đây quan trọng. Bạn xoá khách trước, vì phiếu còn gắn với khách thì không xoá hàng loạt được (chương 13):`, swift({ run: '0 cuốn, 0 phiếu' })`
func wipe(_ context: ModelContext) throws {
    try context.delete(model: Customer.self)
    try context.delete(model: Rental.self)
    try context.delete(model: Comic.self)
    try context.save()
}

let context = try openShop(
    Comic.self, Customer.self, Rental.self)
try fillShelf(context)
let an = Customer(name: "An")
an.rentals.append(Rental(title: "Conan", days: 3))
context.insert(an)
try context.save()

try wipe(context)
let comics = try context.fetchCount(FetchDescriptor<Comic>())
let slips = try context.fetchCount(FetchDescriptor<Rental>())
print("\(comics) cuốn, \(slips) phiếu")`, `
! «ModelContainer» cũng có «erase()» (từ iOS 18, trước đó là «deleteAllData()»), xoá sạch cả kho bằng đúng một dòng. Nhưng gọi xong thì container đó **không ghi được nữa**, lần «save()» kế tiếp là app dừng. Nếu chọn cách này, bạn phải tạo container mới rồi gắn lại vào app.`] }],
  quiz: [
    { q: 'App SwiftUI nhỏ có nên bọc SwiftData trong một lớp riêng không?', a: ['Nên, app nào cũng phải có một lớp như vậy', 'Không cần, dùng «@Query» ngay trong View', 'Nên, vì «@Query» không dùng được trong app thật'], c: 1, w: 'Khi nào có phần tính toán phức tạp thì bạn mới tách riêng phần đó ra.' },
    { q: 'Muốn Core Data và SwiftData dùng chung một tệp thì cần gì?', a: ['Hai tệp riêng, rồi tự chép qua lại', 'Tên trùng nhau và bật history tracking', 'Bật iCloud để hai bên đồng bộ với nhau'], c: 1, w: 'Thiếu history tracking thì SwiftData chỉ mở được kho ở chế độ đọc.' },
    { q: 'Trước khi phát hành một bản có đổi model, bước nào đáng làm nhất?', a: ['Xoá app rồi cài lại cho sạch', 'Mở thử kho của các bản trước', 'Đổi tên tệp kho để không đụng bản cũ'], c: 1, w: 'Đó đúng là chuyện sẽ xảy ra trên máy người dùng, còn cài lại cho sạch thì chỉ giấu lỗi đi.' }]
},
{
  id: 'tra-cuu', name: 'Tra cứu', sum: 'Mỗi phần nằm ở chương nào, cú pháp hay dùng, và nguồn của Apple.',
  steps: [
    { t: 'Tìm nhanh theo từng phần', s: 'Theo từng phần', g: 't', d: [`
Hình bên là năm phần chính của SwiftData mà bạn gặp ở chương 0. Khi quên phần nào, bạn mở lại chương tương ứng:

<ul><li><code>@Model</code>: <a href="#model-1">chương 2</a>, thiết kế ở <a href="#quan-he-1">chương 12</a> tới <a href="#ke-thua-1">16</a>.</li><li><code>ModelContainer</code>: <a href="#container-1">chương 3</a>, chuyển đổi ở <a href="#doi-cau-truc-1">chương 20</a> và <a href="#tu-chuyen-doi-1">21</a>.</li><li><code>ModelContext</code>: <a href="#context-1">chương 4</a>, chạy nền ở <a href="#model-actor-1">chương 17</a>.</li><li><code>@Query</code>: <a href="#query-1">chương 8</a> và <a href="#query-dong-1">9</a>, điều kiện ở <a href="#predicate-1">chương 6</a>.</li><li><code>@Relationship</code>: <a href="#quan-he-1">chương 12</a>, xoá ở <a href="#xoa-1">chương 13</a>.</li></ul>`] },
    { t: 'Bảng cú pháp', s: 'Bảng cú pháp', g: 't', d: [`
Bạn biết mình muốn làm gì mà quên cách viết thì tìm ở cột đầu.`,
      table('Muốn|Viết', [
        ['Class lưu được', '«@Model final class Comic { … }»', 2, 'model-1'],
        ['Không lưu một thuộc tính', '«@Transient var isOpen = false»', 2, 'model-2'],
        ['Gắn kho vào app', '«.modelContainer(for: Comic.self)»', 3, 'container-4'],
        ['Kho để thử', '«ModelConfiguration(isStoredInMemoryOnly: true)»', 3, 'container-2'],
        ['Thêm, xoá, lưu', '«insert(x)», «delete(x)», «save()»', 4, 'context-1'],
        ['Xoá hàng loạt', '«context.delete(model: Comic.self, where: …)»', 4, 'context-3'],
        ['Gom nhiều thay đổi rồi lưu', '«context.transaction { … }»', 4, 'context-6'],
        ['Đọc có điều kiện', '«FetchDescriptor(predicate:sortBy:)»', 5, 'fetch-1'],
        ['Tìm bỏ qua dấu', '«$0.title.localizedStandardContains(s)»', 6, 'predicate-2'],
        ['Lọc theo ngày', '«$0.due >= today && $0.due < tomorrow»', 6, 'predicate-5'],
        ['Chỉ đếm', '«context.fetchCount(…)»', 7, 'vua-du-1'],
        ['Duyệt mọi dòng mà ít tốn bộ nhớ', '«context.enumerate(request) { … }»', 7, 'vua-du-4'],
        ['Danh sách trên màn hình', '«@Query(sort: \\.title) var comics: [Comic]»', 8, 'query-1'],
        ['Query đổi theo tham số', '«_comics = Query(filter:sort:)» trong «init»', 9, 'query-dong-2'],
        ['Form sửa trực tiếp', '«@Bindable var comic: Comic»', 10, 'sua-1'],
        ['Quan hệ', '«@Relationship(deleteRule:inverse:)»', 12, 'quan-he-1'],
        ['Lưu và lọc theo enum', '«enum Condition: String, Codable»', 14, 'kieu-luu-2'],
        ['Ảnh lớn', '«@Attribute(.externalStorage)»', 14, 'kieu-luu-5'],
        ['Chống trùng', '«@Attribute(.unique)», «#Unique»', 15, 'duy-nhat-1'],
        ['Tìm nhanh hơn', '«#Index<Comic>([\\.title])»', 15, 'duy-nhat-3'],
        ['Chạy ở nền', '«@ModelActor actor Warehouse { … }»', 17, 'model-actor-2'],
        ['Chép dữ liệu từ server về', '«for dto in items { … }»', 19, 'tu-server-2'],
        ['Đổi tên mà giữ dữ liệu', '«@Attribute(originalName: "title")»', 20, 'doi-cau-truc-3'],
        ['Tự chuyển dữ liệu cũ', '«SchemaMigrationPlan»', 21, 'tu-chuyen-doi-2'],
        ['Đọc lịch sử', '«context.fetchHistory(…)»', 22, 'lich-su-2'],
        ['Theo dõi ngoài View', '«ResultsObserver», trước iOS 27 thì «ModelContext.didSave»', 23, 'theo-doi-1']])] },
    { t: 'Nguồn', s: 'Nguồn', g: 't', d: [`
Khoá học viết theo tài liệu và các buổi WWDC của Apple dưới đây. Mọi đoạn code có ghi kết quả đều đã chạy thật trên macOS 27 với Xcode 27.1. Khi tài liệu và máy thật khác nhau, bài học ghi theo máy thật và nói rõ điều đó.

<ul><li><a href="https://developer.apple.com/documentation/swiftdata">SwiftData</a>: tài liệu chính</li><li><a href="https://developer.apple.com/documentation/updates/swiftdata">SwiftData updates</a>: mỗi năm có gì mới</li><li><a href="https://developer.apple.com/documentation/coredata/adopting-swiftdata-for-a-core-data-app">Adopting SwiftData for a Core Data app</a></li><li>WWDC26: <a href="https://developer.apple.com/videos/play/wwdc2026/275/">Add persistence with SwiftData</a>, <a href="https://developer.apple.com/videos/play/wwdc2026/274/">What’s new in SwiftData</a>, <a href="https://developer.apple.com/videos/play/wwdc2026/8017/">Group Lab</a></li><li>WWDC25: <a href="https://developer.apple.com/videos/play/wwdc2025/291/">Dive into inheritance and schema migration</a></li><li>WWDC24: <a href="https://developer.apple.com/videos/play/wwdc2024/10137/">What’s new in SwiftData</a>, <a href="https://developer.apple.com/videos/play/wwdc2024/10138/">Create a custom data store</a>, <a href="https://developer.apple.com/videos/play/wwdc2024/10075/">Track model changes with history</a></li><li>WWDC23: <a href="https://developer.apple.com/videos/play/wwdc2023/10187/">Meet SwiftData</a>, <a href="https://developer.apple.com/videos/play/wwdc2023/10195/">Model your schema</a>, <a href="https://developer.apple.com/videos/play/wwdc2023/10196/">Dive deeper</a>, <a href="https://developer.apple.com/videos/play/wwdc2023/10154/">Build an app</a>, <a href="https://developer.apple.com/videos/play/wwdc2023/10189/">Migrate to SwiftData</a></li></ul>`] }],
  quiz: []
});
