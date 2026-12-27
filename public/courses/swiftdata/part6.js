part('Theo dõi và đồng bộ',
{
  id: 'lich-su', name: 'Lịch sử thay đổi', sum: 'Biết từ lần trước tới giờ có những gì được thêm, sửa, xoá, và do phần nào của app làm.',
  steps: [
    { t: 'Mỗi lần lưu đều được ghi lại', s: 'Transaction và token', g: 'k', d: [`
Kho cho biết **hiện giờ** có gì, chứ không cho biết **vừa rồi** có gì thay đổi và do ai. Nếu muốn biết, bạn phải so từng mục với bản chép từ lần trước.

**Từ iOS 18**, SwiftData làm việc đó giúp bạn. Mỗi lần «save()», nó ghi thêm vào kho một **transaction**, trong đó có ai lưu, lưu lúc nào, và đã thêm, sửa, xoá những gì. Các transaction nối tiếp nhau tạo thành **lịch sử** (history) của kho. Bạn cần tới lịch sử khi có nơi khác cũng ghi vào kho, chẳng hạn:

- Widget vừa đánh dấu trả truyện, và app cần biết để xử lý tiếp.
- App đồng bộ với server của bạn và chỉ muốn gửi những gì **mới đổi**.

Mỗi transaction có một **token**, dùng như chiếc thẻ kẹp sách. Bạn nhớ token cuối cùng đã đọc, lần sau đọc tiếp từ đó.`],
      v: ['tabs', { title: 'Đọc lịch sử', tabs: [
        { name: 'Lần đầu', s: { from: 0, to: 3 }, n: 'Chưa có token nên app đọc từ đầu, rồi nhớ lại token của lần lưu thứ 3.' },
        { name: 'Có thêm hai lần lưu', s: { from: 3, to: 3, all: 5 }, n: 'Widget vừa lưu hai lần, nhưng app chưa biết.' },
        { name: 'Lần sau', s: { from: 3, to: 5, all: 5 }, n: 'App hỏi những gì xảy ra sau token 3, và chỉ nhận về lần lưu thứ 4 và thứ 5.' }] }] },
    { t: 'Đọc lịch sử', s: 'fetchHistory', g: 'm', d: [`
Trước khi lưu, bạn đặt «context.author» để về sau biết ai đã lưu. Hàm «fetchHistory» trả về các transaction, mỗi transaction có nhiều «changes». Mỗi change là một trong ba loại thêm, sửa hoặc xoá, và cho biết model nào bị đụng tới.`, swift({ run: 'widget: thêm\nwidget: sửa giá\nwidget: xoá Conan' })`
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
    configurations: ModelConfiguration(url: newStore("lich-su")))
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
Lịch sử chỉ ghi **mã** của object, không chép lại giá trị. Với cuốn được thêm hoặc sửa, bạn dùng «change.changedPersistentIdentifier» để đọc lên bản hiện tại.

Riêng cuốn đã xoá thì không còn gì để đọc. Nếu muốn biết đó là cuốn nào, bạn phải đánh dấu từ trước bằng «@Attribute(.preserveValueOnDeletion)». Giá trị của thuộc tính đó sẽ được giữ lại trong **tombstone** (bia mộ) của lần xoá.`] },
    { t: 'Chỉ đọc phần mới', s: 'Đọc từ token', g: 'm', d: [`
Token là «Codable» nên bạn lưu lại được, chẳng hạn trong UserDefaults. Lần sau, bạn lọc bằng «$0.token > last» để chỉ lấy phần mới.`, swift({ run: 'lần 1: 1\nlần 2: 2\nlần 3: 0' })`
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
Điều kiện này cũng lọc theo người ghi được, như «$0.token > last && $0.author == "widget"». Nhờ vậy app bỏ qua những gì chính nó vừa ghi.

! Hãy xử lý xong rồi mới cất token mới. Nếu cất trước mà app bị tắt giữa chừng, những thay đổi chưa kịp xử lý sẽ bị bỏ qua luôn.`] },
    { t: 'Dọn lịch sử cũ', s: 'Dọn lịch sử', g: 'm', d: [`
SwiftData ghi lịch sử vào cùng tệp kho, nên app dùng càng lâu thì phần này càng chiếm nhiều dung lượng. Khi đã xử lý xong một đoạn, bạn xoá nó bằng «deleteHistory».

Điều phải lường trước là có ai đó còn giữ token của đoạn vừa xoá. Đọc tiếp từ token ấy, SwiftData ném lỗi «historyTokenExpired»:`, swift({ run: 'còn lại: 1\ntoken cũ đã hết hạn' })`
let container = try ModelContainer(
    for: Comic.self,
    configurations: ModelConfiguration(url: newStore("don")))
let context = ModelContext(container)
for title in ["Conan", "Shin", "Dora"] {
    context.insert(Comic(title: title, price: 3))
    try context.save()
}

let all = HistoryDescriptor<DefaultHistoryTransaction>()
let history = try context.fetchHistory(all)
let old = history[0].token       // cất từ lâu, chưa đọc tiếp
let done = history[2].token      // đã xử lý tới đây

var stale = all
stale.predicate = #Predicate { $0.token < done }
try context.deleteHistory(stale)
print("còn lại:", try context.fetchHistory(all).count)

var next = all
next.predicate = #Predicate { $0.token > old }
do {
    print("có thêm:", try context.fetchHistory(next).count)
} catch SwiftDataError.historyTokenExpired {
    print("token cũ đã hết hạn")
}`, `
Gặp lỗi này thì không còn cách nào biết chính xác đã đổi những gì. Bạn bỏ token đó đi, xử lý lại **toàn bộ** dữ liệu một lần như lúc mới cài app, rồi cất token mới nhất.

! Chỉ xoá phần mà **mọi bên** đã đọc xong. App và widget mỗi bên giữ một token riêng, nên xoá theo token của app có thể làm mất phần mà widget chưa kịp xử lý. Cách đơn giản là chỉ xoá những gì đã cũ hơn một tuần, bằng điều kiện «$0.timestamp < lastWeek».`, apple('documentation/swiftdata/fetching-and-filtering-time-based-model-changes', 'Fetching and filtering time-based model changes', 'videos/play/wwdc2024/10075/', 'WWDC24: Track model changes with SwiftData history')] }],
  quiz: [
    { q: 'Token dùng để làm gì?', a: ['Đăng nhập vào kho của người dùng', 'Nhớ đã đọc lịch sử tới đâu', 'Mã hoá các lần lưu trong lịch sử'], c: 1, w: 'Nhờ nó, lần sau bạn chỉ cần hỏi những gì xảy ra sau token đó.' },
    { q: 'Muốn biết tên cuốn truyện vừa bị xoá thì cần gì?', a: ['Không có cách nào, vì dòng đó đã mất', '«.preserveValueOnDeletion» trên «title»', '«.unique» trên «title» và mã của cuốn đó'], c: 1, w: 'Giá trị của thuộc tính này được giữ lại trong «tombstone».' },
    { q: 'Mỗi lần mở app, bạn muốn gửi lên server riêng những gì mới đổi. Cách nào gọn nhất?', a: ['Gửi hết kho mỗi lần, để server tự so', 'Thêm cờ «isDirty» rồi bật nó ở mọi nơi có sửa', 'Lưu token, đọc lịch sử từ token đó'], c: 2, w: 'Dùng cờ thì sẽ có lúc quên bật, mà cuốn đã xoá thì chẳng còn gì để gắn cờ. Lịch sử thì ghi lại cả thêm, sửa lẫn xoá.' },
    { q: 'Người dùng ba tháng không mở app. Lần mở lại, code đọc lịch sử ném «historyTokenExpired». App nên làm gì?', a: ['Báo lỗi và yêu cầu người dùng cài lại app', 'Bỏ token cũ rồi xử lý lại toàn bộ dữ liệu', 'Đọc lại bằng đúng token đó tới khi được'], c: 1, w: 'Đoạn lịch sử đó đã bị xoá nên không ai biết chính xác đã đổi những gì. Làm lại từ đầu một lần rồi cất token mới là chắc chắn nhất.' }]
},
{
  id: 'theo-doi', name: 'Theo dõi thay đổi ngoài View', sum: 'Nhận dữ liệu mới nhất trong view model, UIKit hay bất cứ class nào, trên iOS 27 và cả những bản cũ hơn.',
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
Kiểu «Never» trong ví dụ nghĩa là không chia mục. Khi muốn chia, bạn ghi kiểu của tiêu đề vào đó và thêm «sectionBy:». Còn khi người dùng gõ vào ô tìm kiếm hay đổi cách sắp xếp, bạn chỉ cần gán lại «observer.filterBy» hoặc «observer.sortBy», kết quả đổi theo mà không phải tạo observer mới.

! Nó chỉ thấy dữ liệu **đã lưu**. Nếu bạn «insert» mà chưa «save()», «results» vẫn như cũ.

Trên iOS cũ hơn, bạn phải tự «fetch» lại sau mỗi lần lưu. Bước cuối chương chỉ cách làm việc đó.`],
      v: ['sorter', { title: 'Dùng cái nào?', ask: 'Trường hợp này nên dùng @Query hay ResultsObserver?', yes: '@Query', no: 'ResultsObserver', items: [
        { txt: 'Danh sách truyện trong một SwiftUI View', yes: true, why: '«@Query» sinh ra cho việc này, và chỉ cần một dòng.' },
        { txt: 'Class tính số liệu cho màn hình thống kê', yes: false, why: 'Class này không phải View nên không dùng được «@Query».' },
        { txt: 'Màn hình viết bằng UIKit', yes: false, why: 'UIKit không có environment của SwiftUI.' }] }] },
    { t: 'Chạy code mỗi khi dữ liệu đổi', s: 'Chạy khi đổi', g: 'm', d: [`
Hiện danh sách thì chỉ cần đọc «results». Còn khi muốn **làm gì đó** mỗi lần dữ liệu đổi, như tính lại tổng, bạn dùng «withContinuousObservation». Nó gọi lại closure mỗi khi có thay đổi ở những gì bạn đọc bên trong.

Hàm này trả về một **token**, và bạn phải giữ token đó trong một thuộc tính. Token mất đi là việc theo dõi dừng lại.`, swift({ title: 'View model có số liệu luôn đúng', lib: 1 })`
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
    { t: 'Danh sách UIKit tự cập nhật', s: 'Danh sách UIKit', g: 'm', d: [`
Màn hình viết bằng UIKit không dùng được «@Query». Trước đây, mỗi lần dữ liệu đổi bạn phải nhớ gọi «reloadData()», quên một lần là danh sách hiện sai.

Từ iOS 26, UIKit cũng biết theo dõi object «Observable» giống như SwiftUI. Những gì bạn đọc trong «updateProperties()» mà thay đổi thì UIKit tự gọi lại hàm này. «ResultsObserver» là «Observable», nên chỉ cần đọc nó ở đó:`, swift({ title: 'Danh sách truyện bằng UIKit', lib: 1 })`
import UIKit

final class ComicList: UITableViewController {
    private let observer: ResultsObserver<Comic, Never>

    init(context: ModelContext) throws {
        observer = try ResultsObserver(
            sortBy: [SortDescriptor(\.title)],
            modelContext: context)
        super.init(style: .plain)
    }
    required init?(coder: NSCoder) { fatalError() }

    override func viewDidLoad() {
        super.viewDidLoad()
        tableView.register(UITableViewCell.self,
                           forCellReuseIdentifier: "comic")
    }
    override func updateProperties() {
        super.updateProperties()
        title = "\(observer.results.count) cuốn"
        tableView.reloadData()
    }

    override func tableView(_ tableView: UITableView,
        numberOfRowsInSection section: Int) -> Int {
        observer.results.count
    }
    override func tableView(_ tableView: UITableView,
        cellForRowAt path: IndexPath) -> UITableViewCell {
        let cell = tableView.dequeueReusableCell(
            withIdentifier: "comic", for: path)
        var content = cell.defaultContentConfiguration()
        content.text = observer.results[path.row].title
        cell.contentConfiguration = content
        return cell
    }
}`, `
Lần nào có người lưu vào kho, «results» đổi, UIKit gọi lại «updateProperties()», rồi tiêu đề và bảng được vẽ theo dữ liệu mới. Bạn không phải gọi «reloadData()» ở bất cứ nơi nào khác.

Cách này vẽ lại cả bảng. Nếu muốn từng dòng trượt vào, trượt ra, bạn dùng «UITableViewDiffableDataSource» và lấy «persistentModelID» làm mã của mỗi dòng.`, apple('documentation/uikit/updating-views-automatically-with-observation-tracking-in-uikit', 'Updating views automatically with observation tracking in UIKit')] },
    { t: 'HistoryObserver báo khi có lịch sử mới', s: 'HistoryObserver', g: 'm', d: [`
«HistoryObserver» không giữ dữ liệu, nó chỉ báo là **vừa có thêm lịch sử**. Mỗi khi có lần lưu mới, thuộc tính «eventCounter» của nó tăng lên. Bạn theo dõi con số đó, rồi đọc lịch sử như ở chương 22 để biết đã đổi những gì.

~ Giống chuông cửa. Nghe chuông thì bạn biết có người tới, còn ai tới và cần gì thì phải ra xem.`, swift({ run: 'có tin mới: true' })`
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
Khi cần **danh sách mới nhất**, bạn dùng «ResultsObserver». Khi cần biết **cụ thể đã đổi gì** để gửi đi hay ghi lại, bạn dùng «HistoryObserver» cùng với lịch sử.

Bạn lọc được theo người ghi bằng «authors», để app không phản ứng với chính những gì nó vừa ghi. Tuy vậy, khi chạy thử trên macOS 27, lần báo đầu tiên có thể do người khác ghi, nên lúc đọc lịch sử bạn vẫn phải lọc theo «author».`],
      v: ['tabs', { title: 'Widget vừa ghi vào kho', tabs: [
        { name: 'Chưa có gì mới', s: { n: 0 }, n: '«eventCounter» đứng yên, và app không phải hỏi kho liên tục.' },
        { name: 'Widget lưu', s: { n: 1 }, n: 'Lịch sử có thêm một lần lưu nên «eventCounter» tăng lên 1.' },
        { name: 'App đọc lịch sử', s: { n: 1, r: 1 }, n: 'App gọi «fetchHistory» từ token cũ, rồi chỉ xử lý phần mới.' }] }] },
    { t: 'Theo dõi trên iOS 18 và 26', s: 'Trước iOS 27', g: 'm', d: [`
Hai công cụ trên cần iOS 27. Khi app còn hỗ trợ bản cũ hơn, bạn nghe thông báo «ModelContext.didSave». Cứ mỗi lần một context lưu xong, thông báo này được gửi đi, và bạn «fetch» lại là có dữ liệu mới.`, swift({ title: 'View model cho iOS 18 trở lên', run: 'còn 0 cuốn\ncòn 2 cuốn' })`
@MainActor @Observable
final class Stats {
    private(set) var stock = 0
    private let context: ModelContext
    init(context: ModelContext) { self.context = context }

    // gọi trong .task của màn hình
    func follow() async throws {
        let saves = NotificationCenter.default
            .notifications(named: ModelContext.didSave)
        try reload()
        for await _ in saves { try reload() }
    }
    private func reload() throws {
        let all = try context.fetch(FetchDescriptor<Comic>())
        stock = all.reduce(0) { $0 + $1.stock }
    }
}

let container = try openShop(Comic.self).container
let context = container.mainContext
let stats = Stats(context: context)
let task = Task { try await stats.follow() }
try await Task.sleep(for: .milliseconds(200))
print("còn", stats.stock, "cuốn")

context.insert(Comic(title: "Conan", price: 5, stock: 2))
try context.save()
try await Task.sleep(for: .milliseconds(200))
print("còn", stats.stock, "cuốn")
task.cancel()`, `
Đi kèm thông báo còn có mã của những object vừa được thêm, sửa và xoá, nằm trong «userInfo» với các khoá ở «ModelContext.NotificationKey». Nhờ đó khi dữ liệu lớn, bạn chỉ đọc lại đúng những object vừa đổi.

! «didSave» chỉ báo những lần lưu **trong chính app này**. Nếu widget cũng ghi vào kho, bạn nghe thêm thông báo «.NSPersistentStoreRemoteChange» của Core Data, vì nó được gửi cả khi một chương trình khác lưu.

Trên iOS 17, nhiều người gặp trường hợp thông báo này không được gửi. Nếu còn hỗ trợ iOS 17, bạn gọi hàm đọc lại ngay sau mỗi lần «save()» cho chắc.`, apple('documentation/swiftdata/resultsobserver', 'ResultsObserver', 'documentation/swiftdata/historyobserver', 'HistoryObserver', 'documentation/swiftdata/modelcontext/didsave', 'didSave', 'videos/play/wwdc2026/274/', 'WWDC26: What’s new in SwiftData')] }],
  quiz: [
    { q: 'Trên iOS 27, một class không phải View cần danh sách luôn mới. Dùng gì?', a: ['«@Query»', '«ResultsObserver»', '«Timer» gọi «fetch»'], c: 1, w: 'Nó làm cùng việc với «@Query» nhưng dùng được ở bất cứ đâu.' },
    { q: 'Bạn gọi «withContinuousObservation» trong «init» mà không cất kết quả trả về. Số liệu chỉ đúng lúc đầu rồi đứng yên. Vì sao?', a: ['Hàm này phải gọi trong «body» mới chạy', 'Token bị bỏ đi nên việc theo dõi dừng ngay', 'Thiếu «save()» nên không có gì để báo'], c: 1, w: 'Bạn phải giữ token trong một thuộc tính chừng nào còn muốn theo dõi.' },
    { q: '«HistoryObserver» cho bạn biết gì?', a: ['Mục nào vừa đổi và đổi thành gì', 'Chỉ biết là vừa có thay đổi mới', 'Toàn bộ dữ liệu sau khi thay đổi'], c: 1, w: 'Nó chỉ báo có tin, còn nội dung thì nằm trong lịch sử.' },
    { q: '«observer.results» không đổi dù vừa «context.insert(...)». Vì sao?', a: ['Nó chỉ thấy dữ liệu đã «save()»', 'Phải tạo observer mới sau khi thêm', 'Observer phải đi kèm một «@Query»'], c: 0, w: 'Khác với «@Query» trên cùng context, ở đây bạn phải lưu xong thì kết quả mới có thêm cuốn mới.' },
    { q: 'App còn hỗ trợ iOS 18. View model cần tính lại tổng mỗi khi có dữ liệu mới được lưu. Làm thế nào?', a: ['Dùng «ResultsObserver», có sẵn từ iOS 17', 'Nghe «ModelContext.didSave» rồi «fetch» lại', 'Gọi «fetch» mỗi giây một lần bằng «Timer»'], c: 1, w: '«ResultsObserver» cần iOS 27. Hỏi kho mỗi giây thì vừa tốn pin, vừa vẫn hiện chậm.' }]
},
{
  id: 'widget', name: 'Dùng chung dữ liệu với widget', sum: 'Để app và widget cùng đọc, cùng ghi một kho mà không giẫm chân lên nhau.',
  steps: [
    { t: 'App và widget dùng chung một tệp', s: 'App Group', g: 'k', d: [`
Widget là một **chương trình riêng**, chạy trong hộp cát (sandbox) riêng. Nó không thấy thư mục của app, nên cũng không thấy kho.

~ Hai cửa hàng ở hai địa chỉ khác nhau. Muốn dùng chung hàng thì phải thuê một nhà kho chung, và cả hai cùng có chìa khoá.

Thư mục mà cả hai cùng mở được gọi là **App Group**. Trong Xcode, bạn chọn từng target → **Signing & Capabilities → + → App Groups**, rồi đánh dấu **cùng một** nhóm có tên dạng «group.com.tencuaban.tiemtruyen».

Khi đã có App Group, «ModelConfiguration()» mặc định **tự đặt kho vào đó** và chuyển kho cũ sang. Còn nếu trước đây bạn tự chọn «url» thì phải tự chép tệp.`],
      v: ['tabs', { title: 'Widget có thấy kho không?', tabs: [
        { name: 'Chưa có App Group', s: { g: 0 }, n: 'Mỗi bên có một thư mục riêng, nên widget mở ra một kho trống của chính nó.' },
        { name: 'Có App Group', s: { g: 1 }, n: 'Kho nằm ở thư mục chung nên cả hai cùng mở một tệp.' }] }] },
    { t: 'Đọc dữ liệu trong widget', s: 'Đọc trong widget', g: 'm', d: [`
Widget không chạy liên tục. Hệ thống chỉ gọi nó dậy để vẽ sẵn vài tấm hình cho từng thời điểm, rồi cho ngủ tiếp. Lúc đó không có màn hình nào đang mở để «@Query» theo dõi, nên bạn đọc bằng «fetch» ngay trong «TimelineProvider», rồi chép dữ liệu cần vẽ ra một struct.`, swift({ title: 'Trong target widget', lib: 1 })`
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
Widget được rất ít bộ nhớ, nên bạn chỉ lấy đúng phần cần vẽ, bằng «fetchCount» hoặc «fetchLimit».

Trong app, sau khi «save()», bạn gọi «WidgetCenter.shared.reloadAllTimelines()» để widget vẽ lại ngay thay vì chờ tới giờ hẹn.`] },
    { t: 'Chỉ app được chuyển đổi dữ liệu', s: 'App lo chuyển đổi', g: 'v', d: [`
Khi hai chương trình cùng mở một kho, phải rõ ràng ai làm việc gì. Đội SwiftData khuyên chọn **một bên làm chủ**, và đó là app:

- **Chỉ app được chuyển đổi cấu trúc.** Bạn đừng đưa «migrationPlan» cho widget. Sau khi cập nhật, widget có thể chạy trước cả app. Lúc đó nó không mở được kho và chỉ nên hiện “Mở app để cập nhật”.
- **Thêm các tệp model vào cả hai target**, vì hai bên phải dùng cùng một phiên bản model.
- **Đừng bật iCloud cho widget.** Nó chạy quá ngắn nên không đủ thời gian đồng bộ.

~ Tiệm có hai cửa bán, nhưng chỉ một người giữ sổ gốc.`],
      v: ['sorter', { title: 'Ai làm việc này?', ask: 'Việc này do app làm hay widget làm?', yes: 'App', no: 'Widget', items: [
        { txt: 'Chuyển kho từ phiên bản 1 lên 2', yes: true, why: 'Chỉ một bên được chuyển đổi kho, và đó là app.' },
        { txt: 'Đếm số phiếu để hiện ngoài màn hình chính', yes: false, why: 'Việc này chỉ đọc nên widget tự làm được.' },
        { txt: 'Đồng bộ với iCloud', yes: true, why: 'Widget chạy rất ngắn, không kịp đồng bộ.' },
        { txt: 'Xoá phần lịch sử đã cũ', yes: true, why: 'Chỉ app mới biết mọi bên đã đọc tới đâu.' }] }] },
    { t: 'Ghi dữ liệu từ nút trên widget', s: 'Nút trên widget', g: 'm', d: [`
Từ iOS 17, widget có nút bấm được. Mỗi nút chạy một **App Intent**, tức là một hành động nhỏ mà hệ thống gọi được từ bên ngoài app. Trong «perform()», bạn mở kho chung, sửa rồi lưu như bình thường.`, swift({ title: 'Trả truyện ngay trên widget', lib: 1 })`
import AppIntents
import WidgetKit

struct ReturnComic: AppIntent {
    static let title: LocalizedStringResource = "Trả truyện"
    @Parameter(title: "Tên truyện") var name: String

    init() {}
    init(name: String) { self.name = name }

    func perform() async throws -> some IntentResult {
        let context = ModelContext(try ModelContainer(
            for: Customer.self, Rental.self))
        context.author = "widget"
        let title = name
        let found = try context.fetch(FetchDescriptor<Rental>(
            predicate: #Predicate { $0.title == title }))
        for rental in found { context.delete(rental) }
        try context.save()
        return .result()
    }
}

struct RentalRow: View {
    let title: String
    var body: some View {
        HStack {
            Text(title)
            Button("Đã trả", intent: ReturnComic(name: title))
        }
    }
}`, `
Bạn phải gọi «save()» ngay trong «perform()», đừng trông chờ vào autosave. Hàm này chạy xong thì hệ thống tự vẽ lại widget, rồi có thể cho nó ngủ luôn.

Phiếu đang gắn với khách nên ta đọc lên rồi xoá từng phiếu, vì «delete(model:)» sẽ báo lỗi như đã thấy ở chương 13. Ví dụ này tìm phiếu theo tên truyện cho ngắn. Trong app thật, hai khách có thể cùng thuê một cuốn, nên bạn cho mỗi phiếu một mã riêng rồi tìm theo mã đó.

Còn phía app thì tuỳ cách đọc:

- Màn hình dùng «@Query» tự cập nhật, kể cả khi thay đổi tới từ chương trình khác.
- Mảng bạn lấy bằng «fetch» thì vẫn cũ, phải «fetch» lại.
- Muốn biết chính xác widget đã làm gì, bạn đọc lịch sử và lọc theo «author == "widget"» như ở chương 22.`, apple('videos/play/wwdc2026/8017/', 'WWDC26: SwiftData Group Lab', 'documentation/widgetkit/adding-interactivity-to-widgets-and-live-activities', 'Adding interactivity to widgets', 'documentation/swiftdata/modelconfiguration/groupcontainer-swift.struct', 'GroupContainer')] }],
  quiz: [
    { q: 'Widget mở kho ra thì trống trơn. Bạn nghĩ tới điều gì đầu tiên?', a: ['Widget không hỗ trợ SwiftData', 'Hai target chưa chung App Group', 'Widget đang không có mạng'], c: 1, w: 'Khi không chung nhóm, mỗi bên đọc ở một thư mục khác nhau.' },
    { q: 'Vừa cập nhật app xong, chưa mở lần nào thì widget không đọc được dữ liệu. Nên làm gì?', a: ['Đưa «migrationPlan» cho widget tự chuyển kho', 'Cho widget nhắc mở app, rồi app chuyển kho', 'Cho widget xoá kho cũ rồi tạo một kho mới'], c: 1, w: 'Việc chuyển đổi chỉ nên do một chương trình làm, nếu không hai bên có thể cùng làm một lúc.' },
    { q: 'Người dùng bấm “Đã trả” trên widget, còn app thì vẫn đang mở ở nền. Danh sách nào trong app tự đổi theo?', a: ['Mảng lấy bằng «fetch» lúc mở màn hình', 'Danh sách dùng «@Query»', 'Không danh sách nào, phải mở lại app'], c: 1, w: '«@Query» theo dõi cả những thay đổi từ chương trình khác. Mảng từ «fetch» chỉ là kết quả của lần hỏi đó.' },
    { q: 'Làm sao app biết chính xác widget vừa đổi những gì?', a: ['Cho widget gọi thẳng một hàm của app', 'Đọc lịch sử, lọc theo «author»', 'Bật iCloud để hai bên báo cho nhau'], c: 1, w: 'Hai chương trình không gọi hàm của nhau được, chúng chỉ gặp nhau ở kho và lịch sử của kho.' }]
},
{
  id: 'icloud', name: 'Đồng bộ qua iCloud', sum: 'Để dữ liệu đi theo người dùng qua các máy của họ, và những điều phải chuẩn bị trước khi phát hành.',
  steps: [
    { t: 'SwiftData đồng bộ qua iCloud thế nào', s: 'Cách đồng bộ', g: 'k', d: [`
Khi bật iCloud, SwiftData vẫn giữ kho trên máy **và** chép các thay đổi lên iCloud riêng của người dùng, rồi các máy khác của họ tải về. Bạn không phải viết code mạng nào.

- Mất mạng thì app vẫn dùng bình thường, có mạng lại thì đồng bộ sau.
- Đồng bộ **không tức thì**. Hệ thống tự chọn lúc, có khi vài giây, có khi vài phút.
- Bạn không xem được dữ liệu của người dùng.

Vì vậy iCloud hợp với dữ liệu **của một người** đi theo các máy của họ. Bạn đừng dùng nó để làm phòng chat, hay bất cứ tính năng nào cần “bấm ở máy này, máy kia thấy ngay”.

! Phần này cần tài khoản Apple Developer trả phí và hai máy thật. Vì vậy, khác với các chương trước, code có dính tới iCloud ở đây **chỉ được kiểm tra là biên dịch được**, chưa chạy thử với iCloud thật. Cách làm lấy từ tài liệu của Apple.`],
      v: ['tabs', { title: 'Thêm một cuốn trên iPhone', tabs: [
        { name: '1. Lưu trên máy', s: { p: 1 }, n: '«save()» ghi vào kho trên iPhone ngay lập tức, không cần mạng.' },
        { name: '2. Lên iCloud', s: { p: 1, c: 1 }, n: 'Lúc thuận tiện, hệ thống gửi thay đổi lên.' },
        { name: '3. Về iPad', s: { p: 1, c: 1, i: 1 }, n: 'iPad nhận tin và tải về kho của nó, rồi «@Query» tự cập nhật.' }] }] },
    { t: 'Bật đồng bộ cho app', s: 'Cách bật', g: 'm', d: [`
Trong target của app, bạn mở mục **Signing & Capabilities**:

- Thêm **iCloud**, đánh dấu **CloudKit** và tạo một container.
- Thêm **Background Modes** và đánh dấu **Remote notifications**, để iCloud báo cho máy biết khi có dữ liệu mới.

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
}`, `
Hai cấu hình là hai tệp kho riêng, nhưng cả app vẫn chỉ dùng một container và một context. SwiftData tự biết model nào nằm ở tệp nào. Lưu ý là hai model ở hai tệp khác nhau thì không nối quan hệ với nhau được.`] },
    { t: 'Điều kiện với model', s: 'Điều kiện với model', g: 't', d: [`
iCloud khắt khe hơn kho trên máy. Nếu model không đủ một trong các điều kiện sau thì **mở kho thất bại**:

- Không có «.unique» hay «#Unique».
- Mọi thuộc tính phải **optional hoặc có giá trị mặc định**.
- Mọi quan hệ phải **optional** và có inverse.
- Không dùng «deleteRule: .deny».

Các điều kiện này có lý do của chúng. Hai máy có thể cùng tạo một cuốn lúc mất mạng, và một phiếu có thể về tới nơi trước vị khách mà nó trỏ tới, nên kho phải chấp nhận được những lúc dữ liệu còn thiếu.`],
      v: ['sorter', { title: 'Dùng với iCloud được không?', ask: 'Khai báo này có dùng với iCloud được không?', yes: 'Được', no: 'Không', items: [
        { code: 'var title: String = ""', yes: true, why: 'Có giá trị mặc định.' },
        { code: 'var title: String', yes: false, why: 'Thiếu giá trị mặc định. Bạn thêm «= ""» thì dùng được.' },
        { code: '@Attribute(.unique)\nvar isbn: String = ""', yes: false, why: 'Hai máy mất mạng có thể cùng tạo một mã, nên iCloud không giữ được luật này.' },
        { code: 'var customer: Customer?', yes: true, why: 'Quan hệ optional.' },
        { code: '@Relationship(\n  inverse: \\Rental.customer)\nvar rentals: [Rental]?', yes: true, why: 'Với iCloud, cả mảng quan hệ cũng nên là optional.' }] }] },
    { t: 'Dọn dữ liệu trùng sau khi đồng bộ', s: 'Dọn dữ liệu trùng', g: 'm', d: [`
Vì không có «.unique», dữ liệu trùng là chuyện chắc chắn sẽ gặp. Chẳng hạn app nạp sẵn danh mục mặc định ở lần mở đầu, người dùng cài trên cả iPhone lẫn iPad, và sau khi đồng bộ thì mỗi danh mục có hai bản.

Cách xử lý là cho mỗi cuốn một **mã của riêng bạn**, rồi thỉnh thoảng tìm những cuốn trùng mã và gộp lại:`, swift({ run: '["Conan: rách bìa"]' })`
@Model
final class Comic {
    var code: String = ""
    var title: String = ""
    var note: String = ""
    var createdAt: Date = Date.now
    init(code: String, title: String, createdAt: Date) {
        self.code = code
        self.title = title
        self.createdAt = createdAt
    }
}

func removeDuplicates(_ context: ModelContext) throws {
    let all = try context.fetch(FetchDescriptor<Comic>(
        sortBy: [SortDescriptor(\.createdAt)]))
    var kept: [String: Comic] = [:]
    for comic in all {
        if let first = kept[comic.code] {
            if first.note.isEmpty { first.note = comic.note }
            context.delete(comic)
        } else {
            kept[comic.code] = comic
        }
    }
    try context.save()
}

let context = try openShop(Comic.self)
let phone = Comic(code: "C1", title: "Conan",
                  createdAt: .now - 60)
let pad = Comic(code: "C1", title: "Conan", createdAt: .now)
pad.note = "rách bìa"
context.insert(phone)
context.insert(pad)
try context.save()
try removeDuplicates(context)
print(try context.fetch(FetchDescriptor<Comic>())
    .map { "\($0.title): \($0.note)" })`, `
Điều quan trọng là **máy nào cũng phải chọn giữ cùng một bản**. Ở đây cuốn tạo sớm nhất được giữ. Nếu iPhone giữ bản này còn iPad giữ bản kia, mỗi máy sẽ xoá bản mà máy kia giữ, và rốt cuộc mất cả hai.

Trước khi xoá, bạn chuyển những gì còn thiếu sang bản được giữ, như ghi chú ở trên, hay các phiếu thuê đang trỏ tới nó.

~ Hai nhân viên cùng dán nhãn cho một thùng truyện. Phải thống nhất trước là giữ nhãn cũ hơn, chứ mỗi người tự ý bóc một cái thì thùng không còn nhãn nào.`] },
    { t: 'Đưa đủ cấu trúc model lên iCloud', s: 'Đưa cấu trúc lên', g: 'm', d: [`
iCloud không đọc được code của bạn. Lúc bạn thử app, nó chỉ tạo một cột khi có dữ liệu thật của cột đó được gửi lên. Nếu suốt thời gian thử không cuốn nào được ghi chú, iCloud sẽ không có cột «note», và bạn phát hành app với một cấu trúc bị thiếu.

Thay vì phải nhớ điền đủ mọi ô, bạn gửi trọn cấu trúc lên bằng một hàm của **Core Data**, framework cũ hơn nằm ngay bên dưới SwiftData. Hàm này lấy từ hướng dẫn của Apple:`, swift({ title: 'Chỉ chạy trong bản Debug', lib: 1 })`
import CoreData

#if DEBUG
func uploadSchema(_ config: ModelConfiguration) throws {
    try autoreleasepool {
        let store = NSPersistentStoreDescription(
            url: config.url)
        store.cloudKitContainerOptions =
            NSPersistentCloudKitContainerOptions(
                containerIdentifier: "iCloud.com.example.shop")
        store.shouldAddStoreAsynchronously = false

        guard let model = NSManagedObjectModel
            .makeManagedObjectModel(for: [Comic.self])
        else { return }
        let container = NSPersistentCloudKitContainer(
            name: "Shop", managedObjectModel: model)
        container.persistentStoreDescriptions = [store]
        container.loadPersistentStores { _, error in
            if let error { print("Không mở được:", error) }
        }
        try container.initializeCloudKitSchema()

        // đóng lại, nhường tệp cho SwiftData
        let coordinator = container.persistentStoreCoordinator
        for store in coordinator.persistentStores {
            try coordinator.remove(store)
        }
    }
}
#endif`, `
Bạn thay mã container bằng mã của mình, liệt kê đủ các model, rồi gọi hàm này **trước** khi tạo «ModelContainer». Hai bên không được cùng mở kho một lúc, nên cuối hàm phải đóng kho lại.

Mỗi khi đổi model, bạn chỉ cần chạy một lần từ Xcode, rồi vào **CloudKit Console** xem các cột đã đủ chưa. Xong thì bỏ lời gọi đi, vì mỗi lần chạy nó lại gửi một loạt dữ liệu mẫu lên iCloud rồi xoá đi.`, apple('documentation/swiftdata/syncing-model-data-across-a-persons-devices', 'Syncing model data across a person’s devices')] },
    { t: 'Biết app đang đồng bộ hay gặp lỗi', s: 'Theo dõi đồng bộ', g: 'm', d: [`
Việc đồng bộ chạy âm thầm ở nền. Khi người dùng kêu “máy kia không thấy cuốn mới thêm”, bạn cần biết nó có chạy không, và nếu hỏng thì hỏng vì sao.

SwiftData không có sẵn phần này. Nhưng bên dưới, nó giao việc đồng bộ cho «NSPersistentCloudKitContainer» của Core Data, và class này gửi một thông báo mỗi khi bắt đầu hay kết thúc một lượt gửi lên hoặc tải về. Bạn nghe thông báo đó rồi hiện một dòng trạng thái:`, swift({ title: 'Dòng trạng thái đồng bộ', lib: 1 })`
import CoreData

@MainActor @Observable
final class SyncStatus {
    private(set) var text = "Chưa đồng bộ lần nào"

    // gọi trong .task của màn hình
    func follow() async {
        typealias Cloud = NSPersistentCloudKitContainer
        let events = NotificationCenter.default
            .notifications(named: Cloud.eventChangedNotification)
        for await note in events {
            let key = Cloud.eventNotificationUserInfoKey
            guard let event = note.userInfo?[key]
                as? Cloud.Event else { continue }
            if let error = event.error {
                text = "Lỗi: \(error.localizedDescription)"
            } else if event.endDate == nil {
                text = "Đang đồng bộ…"
            } else {
                text = "Đã đồng bộ"
            }
        }
    }
}`, `
Không có lỗi nào mà máy kia vẫn chưa thấy dữ liệu mới thì thường chỉ là hệ thống đang chờ lúc thuận tiện, như khi máy còn nhiều pin và có mạng tốt.

! Apple không cho lệnh nào để bắt đồng bộ ngay. Vì vậy đừng làm nút “Đồng bộ”, bấm vào cũng không có gì để gọi.`, apple('documentation/technotes/tn3164-debugging-the-synchronization-of-nspersistentcloudkitcontainer', 'TN3164: Debugging the synchronization')] },
    { t: 'Kiểm tra trước khi phát hành', s: 'Trước khi phát hành', g: 'v', d: [`
iCloud có hai môi trường: **Development** dùng khi chạy từ Xcode, còn **Production** dành cho TestFlight và App Store.

- Trước khi phát hành, bạn vào **CloudKit Console** bấm **Deploy Schema Changes** để chép cấu trúc sang Production. Quên bước này thì bản trên App Store không đồng bộ.
- Đã lên Production thì cấu trúc **chỉ được thêm**, không xoá, không đổi tên, không đổi kiểu. Vì vậy hãy nghĩ kỹ tên thuộc tính trước lần phát hành đầu tiên.
- Thuộc tính riêng tư, như số điện thoại của khách, thì đánh dấu «@Attribute(.allowsCloudEncryption)» ngay từ đầu để iCloud mã hoá nó. Lên Production rồi thì không bật thêm hay tắt đi được nữa.
- Hãy thử thật bằng hai máy dùng cùng tài khoản. Muốn giục đồng bộ, bạn đưa app xuống nền rồi mở lại.
- Thử cả lúc mất mạng: sửa cùng một cuốn trên hai máy rồi bật mạng lại, xem kết quả có chấp nhận được không.`, apple('documentation/swiftdata/syncing-model-data-across-a-persons-devices', 'Syncing model data across a person’s devices', 'documentation/coredata/creating-a-core-data-model-for-cloudkit', 'Creating a Core Data model for CloudKit')] }],
  quiz: [
    { q: 'Vì sao iCloud không cho «.unique»?', a: ['Kiểm tra trùng làm việc đồng bộ quá chậm', 'Hai máy mất mạng có thể cùng tạo một mã', 'iCloud chỉ lưu được chữ, không lưu được mã'], c: 1, w: 'Khi các máy không liên lạc được với nhau thì không ai kiểm tra trùng được.' },
    { q: 'App chạy từ Xcode thì đồng bộ tốt, còn bản App Store thì không. Vì sao?', a: ['App Store chặn đồng bộ trong tuần đầu', 'Chưa chép cấu trúc sang Production', 'Màn hình chính còn thiếu «@Query»'], c: 1, w: 'Development và Production có cấu trúc riêng. Trước khi phát hành, bạn phải vào CloudKit Console bấm Deploy Schema Changes để chép sang.' },
    { q: 'Hai máy cùng dọn dữ liệu trùng, mỗi máy giữ lại bản nó gặp trước. Hậu quả là gì?', a: ['Không sao, vì kiểu gì cũng còn một bản', 'Có khi mất cả hai, vì mỗi máy xoá một bản', 'iCloud thấy xung đột nên tự khôi phục cả hai'], c: 1, w: 'Máy này xoá đúng bản mà máy kia giữ. Luật chọn phải cho cùng một kết quả trên mọi máy, như giữ bản tạo sớm nhất.' },
    { q: 'iPad và iPhone cùng mất mạng, một máy sửa giá thành 7, máy kia sửa thành 9. Khi có mạng lại thì sao?', a: ['iCloud giữ cả hai giá thành hai dòng', 'Chỉ một trong hai giá được giữ lại', 'App tự hỏi người dùng muốn giữ giá nào'], c: 1, w: 'Mỗi thuộc tính chỉ giữ một giá trị cuối cùng, nên đừng dựa vào nó cho số liệu quan trọng. Muốn giữ đủ, bạn ghi mỗi lần đổi thành **một mục mới** rồi cộng lại.' }]
},
{
  id: 'kho-rieng', name: 'App tài liệu và kho tự viết', sum: 'Mỗi tài liệu là một kho riêng, và cách dùng SwiftData trên một định dạng tệp khác.',
  steps: [
    { t: 'Mỗi tài liệu là một kho riêng', s: 'DocumentGroup', g: 'm', d: [`
App soạn thảo như Pages không có một kho chung. Mỗi tài liệu là **một tệp riêng**, người dùng tự đặt tên, sao chép và gửi cho người khác. SwiftUI có sẵn «DocumentGroup» cho kiểu app này, và với SwiftData thì mỗi tài liệu chính là **một kho**.`, swift({ title: 'App mà mỗi tài liệu là một kệ truyện', lib: 1 })`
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
    @Environment(\.modelContext) private var context
    @Query(sort: \Comic.title) private var comics: [Comic]
    var body: some View {
        List(comics) { Text($0.title) }
            .toolbar {
                Button("Thêm", systemImage: "plus") {
                    context.insert(Comic(title: "Mới", price: 3))
                }
            }
    }
}`, `
«ShelfView» viết y như ở các chương trước. Bạn không gắn «.modelContainer», vì mỗi lần người dùng mở một tài liệu, «DocumentGroup» tự tạo container cho tài liệu đó. Màn hình chọn tệp, nút tạo mới, đổi tên và hoàn tác cũng có sẵn.

Loại tệp phải khai ở **hai nơi** với cùng một mã, một là trong code như trên, hai là trong **Info.plist** của target, ở mục Exported Type Identifiers. Trong Info.plist, bạn cho nó một đuôi tệp riêng và ghi rằng nó theo «com.apple.package». Phải ghi như vậy là vì tài liệu SwiftData thật ra là một **thư mục** được hiện ra như một tệp, bên trong có tệp kho và những ảnh để riêng.

! Đừng chọn cách này chỉ vì nó có sẵn nhiều tính năng. Với app như sổ tiệm hay danh sách việc, người dùng không nghĩ tới từng tệp, nên một kho chung như từ đầu khoá tới giờ mới hợp.`],
      v: ['sorter', { title: 'Mỗi tài liệu một kho, hay một kho chung?', ask: 'App này nên lưu theo từng tài liệu không?', yes: 'Từng tài liệu', no: 'Một kho chung', items: [
        { txt: 'Vẽ sơ đồ nhà, rồi gửi từng bản cho khách xem', yes: true, why: 'Mỗi bản vẽ được đặt tên, sao chép và gửi đi riêng.' },
        { txt: 'Sổ của tiệm truyện', yes: false, why: 'Truyện, khách và phiếu liên quan tới nhau, và người dùng chỉ có một cuốn sổ.' },
        { txt: 'Soạn nhạc, mỗi bài là một tệp', yes: true, why: 'Người dùng muốn thấy từng bài trong ứng dụng Tệp.' },
        { txt: 'Danh sách việc cần làm', yes: false, why: 'Không ai muốn chọn tệp trước khi ghi một việc.' }] }] },
    { t: 'Tự viết kho với DataStore', s: 'DataStore', g: 'c', d: [`
Mặc định, SwiftData ghi xuống SQLite. **Từ iOS 18**, bạn thay được phần đó bằng một kho do mình viết, chẳng hạn khi dữ liệu bắt buộc phải nằm trong một định dạng có sẵn. «@Model», «@Query» và mọi màn hình giữ nguyên, bạn chỉ đổi **cấu hình** lúc tạo container.

Một kho như vậy gồm hai kiểu đi với nhau:

- Kiểu theo «DataStoreConfiguration» cho biết kho tên gì và nằm ở đâu, giống «ModelConfiguration».
- Kiểu theo «DataStore» làm việc đọc và ghi, với hai hàm bắt buộc là «fetch» và «save».

Dữ liệu qua lại dưới dạng **snapshot**, tức là bản chép giá trị của một object. Đoạn dưới đây ghi mọi thứ ra một tệp JSON:`, swift({ title: 'Kho JSON', run: '["Conan"]' })`
import Foundation

struct JSONConfig: DataStoreConfiguration {
    typealias Store = JSONStore
    let name: String
    let url: URL
    var schema: Schema?
    func validate() throws {}
}

final class JSONStore: DataStore {
    typealias Configuration = JSONConfig
    typealias Snapshot = DefaultSnapshot
    typealias ID = PersistentIdentifier
    let configuration: JSONConfig
    let schema: Schema
    var identifier: String { configuration.name }

    init(_ configuration: JSONConfig,
         migrationPlan: (any SchemaMigrationPlan.Type)?) throws {
        self.configuration = configuration
        schema = configuration.schema ?? Schema()
    }

    private func readAll() throws -> [ID: Snapshot] {
        guard let data = try? Data(contentsOf: configuration.url)
        else { return [:] }
        let list = try JSONDecoder()
            .decode([Snapshot].self, from: data)
        return Dictionary(uniqueKeysWithValues:
            list.map { ($0.persistentIdentifier, $0) })
    }

    func fetch<T: PersistentModel>(
        _ request: DataStoreFetchRequest<T>
    ) throws -> DataStoreFetchResult<T, Snapshot> {
        // không tự lọc hay sắp xếp, nhờ context làm giúp
        if request.descriptor.predicate != nil {
            throw DataStoreError.preferInMemoryFilter
        }
        if !request.descriptor.sortBy.isEmpty {
            throw DataStoreError.preferInMemorySort
        }
        let all = try readAll()
        return DataStoreFetchResult(
            descriptor: request.descriptor,
            fetchedSnapshots: Array(all.values),
            relatedSnapshots: all)
    }

    func save(
        _ request: DataStoreSaveChangesRequest<Snapshot>
    ) throws -> DataStoreSaveChangesResult<Snapshot> {
        var all = try readAll()
        var ids: [ID: ID] = [:]      // mã tạm → mã chính thức
        for item in request.inserted {
            let temporary = item.persistentIdentifier
            let id = try ID.identifier(
                for: identifier,
                entityName: temporary.entityName,
                primaryKey: UUID())
            all[id] = item.copy(persistentIdentifier: id)
            ids[temporary] = id
        }
        for item in request.updated {
            all[item.persistentIdentifier] = item
        }
        for item in request.deleted {
            all[item.persistentIdentifier] = nil
        }
        try JSONEncoder().encode(Array(all.values))
            .write(to: configuration.url)
        return DataStoreSaveChangesResult(
            for: identifier, remappedIdentifiers: ids)
    }
}

// từ đây trở xuống không khác gì kho bình thường
let file = JSONConfig(name: "tiem", url: newStore("json"),
                      schema: Schema([Comic.self]))
let container = try ModelContainer(
    for: Comic.self, configurations: file)
let context = ModelContext(container)
context.insert(Comic(title: "Doraemon", price: 3))
context.insert(Comic(title: "Conan", price: 5))
try context.save()

let other = ModelContext(container)
print(try other.fetch(FetchDescriptor<Comic>(
    predicate: #Predicate { $0.price > 3 })).map(\.title))`, `
Nhìn vào «save», bạn thấy lại hai điều đã học. Mã tạm được đổi thành mã chính thức ở đúng lúc này (chương 2), và mỗi lần lưu, kho nhận về ba danh sách thêm, sửa, xoá (chương 4).

Kho trên đọc và ghi lại **cả tệp** ở mỗi lần, nên chỉ hợp với vài trăm mục.

! Đừng tự viết kho với hy vọng nhanh hơn. Kho mặc định đã có sẵn mục lục, chuyển đổi cấu trúc, lịch sử và iCloud, còn kho tự viết thì phải làm lại tất cả từ đầu.`, apple('documentation/swiftdata/datastore', 'DataStore', 'videos/play/wwdc2024/10138/', 'WWDC24: Create a custom data store with SwiftData', 'videos/play/wwdc2023/10154/', 'WWDC23: Build an app with SwiftData')] }],
  quiz: [
    { q: 'App vẽ sơ đồ cho phép gửi từng bản vẽ cho khách qua tin nhắn. Nên lưu thế nào?', a: ['Một kho chung, mỗi bản vẽ là một dòng', '«DocumentGroup», mỗi bản vẽ là một kho', 'UserDefaults, mỗi bản vẽ là một khoá'], c: 1, w: 'Mỗi tài liệu là một tệp nên người dùng tự gửi, sao chép hay để trên iCloud Drive được, bạn không phải viết thêm gì.' },
    { q: 'Bạn đã khai «UTType» trong code, nhưng app không mở được chính tài liệu do nó tạo ra. Bạn xem lại điều gì trước?', a: ['Đã khai đúng mã đó trong Info.plist chưa', 'Đã gắn «.modelContainer» cho tài liệu chưa', 'Đã bật iCloud cho thư mục tài liệu chưa'], c: 0, w: 'Hệ thống dựa vào Info.plist để biết tệp nào thuộc về app của bạn, nên hai nơi phải ghi cùng một mã.' },
    { q: 'Để dễ xem dữ liệu lúc gỡ lỗi, một đồng nghiệp định viết «DataStore» ghi ra JSON cho app đang chạy. Bạn khuyên gì?', a: ['Nên làm, vì JSON nhanh hơn SQLite và dễ đọc', 'Không cần, mở tệp kho bằng công cụ SQLite là được', 'Nên làm, vì JSON an toàn hơn khi app bị tắt ngang'], c: 1, w: 'Đổi sang kho tự viết là mất luôn phần chuyển đổi, lịch sử, iCloud và mục lục mà kho mặc định đang làm giúp.' }]
});
