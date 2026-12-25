part('Nền tảng',
{
  id: 'bat-dau', name: 'Trước khi bắt đầu', sum: 'Toàn cảnh khoá học, bạn cần biết gì trước, và chạy thử code ở đâu.',
  steps: [
    { t: 'SwiftData trong một hình', s: 'Toàn cảnh', g: 'k', d: [`
**SwiftData** là thư viện của Apple giúp app nhớ được dữ liệu sau khi tắt. Bạn viết class như bình thường, còn ghi xuống đĩa và tìm lại là việc của nó.

So với cách tự lưu ra tệp, điểm khác là bạn không bao giờ phải viết “ghi cái này xuống đĩa”. Bạn chỉ **đổi object**, rồi cho biết lúc nào thì chốt. Suốt khoá, bạn sẽ gặp năm khái niệm:

- «@Model» đánh dấu một class lưu được.
- «ModelContainer» là cái kho giữ dữ liệu trên đĩa.
- «ModelContext» là mặt quầy, nơi bạn thêm, sửa và xoá.
- «@Query» giữ cho màn hình luôn khớp với dữ liệu.
- «@Relationship» nối các model với nhau.

~ Bạn hãy hình dung một tiệm cho thuê truyện, có truyện trên kệ, có khách quen và có phiếu thuê. Ta sẽ dùng tiệm này tới hết khoá.`] },
    { t: 'Bạn cần biết gì trước', s: 'Cần biết trước', g: 'q', d: [`
Bạn cần biết **Swift cơ bản** như class, optional, closure, «try», và đã từng dựng một màn hình SwiftUI có «List», «Button», «@State». Về cơ sở dữ liệu thì chưa cần biết gì.

<p>Thử bốn câu bên cạnh. Sai từ hai câu trở lên thì nên xem lại khoá <a href="../swift/">Swift từ gốc</a> trước.</p>

Chương 17 có nói về actor, và tới đó khoá học sẽ nhắc lại phần cần dùng.`],
      v: ['sorter', { title: 'Bạn đã sẵn sàng chưa?', ask: 'Chú thích ở dòng cuối đúng hay sai?', yes: 'Đúng', no: 'Sai', items: [
        { code: swift({ solo: 1, run: '5' })`
final class Comic {
    var price = 3
}
let a = Comic()
let b = a
b.price = 5
print(a.price)   // in ra 5`, yes: true, why: 'Class là kiểu tham chiếu, nên «a» và «b» là cùng một cuốn.' },
        { code: swift({ solo: 1, run: 'chưa hẹn' })`
let due: Int? = nil
if let due {
    print(due)
} else {
    print("chưa hẹn")
}                // in ra nil`, yes: false, why: '«due» là «nil» nên chạy nhánh «else», in ra “chưa hẹn”.' },
        { code: swift({ solo: 1, run: '[5, 4]' })`
let prices = [3, 5, 2, 4]
let high = prices.filter { $0 > 3 }
print(high)      // in ra [5, 4]`, yes: true, why: '«filter» giữ lại những phần tử làm closure trả về «true».' },
        { code: swift({ solo: 1, run: 'lỗi' })`
struct Closed: Error {}
func open() throws { throw Closed() }
do {
    try open()
    print("mở cửa")
} catch {
    print("lỗi")
}                // in ra mở cửa`, yes: false, why: '«open()» ném lỗi nên nhảy thẳng vào «catch».' }] }] },
    { t: 'Chỗ để chạy thử code', s: 'Dự án tập', g: 'm', d: [`
Phần lớn code trong khoá chạy thẳng, không cần giao diện. Trong Xcode, bạn chọn **File → New → Project → macOS → Command Line Tool**, rồi vào Build Settings đặt **Swift Language Version** thành **Swift 6**.

Sau đó dán đoạn này vào «main.swift» và chạy thử:`, swift({ title: 'main.swift', solo: 1, run: '["Doraemon"]' })`
import Foundation
import SwiftData

@Model
final class Comic {
    var title: String
    init(title: String) { self.title = title }
}

let memory = ModelConfiguration(isStoredInMemoryOnly: true)
let container = try ModelContainer(
    for: Comic.self, configurations: memory)
let context = ModelContext(container)

context.insert(Comic(title: "Doraemon"))
try context.save()
let all = try context.fetch(FetchDescriptor<Comic>())
print(all.map(\.title))`, `
Bạn chưa hiểu dòng nào cũng không sao, bốn chương tới sẽ giải thích từng dòng một.

Những đoạn có màn hình thì cần một **dự án app**: chọn **File → New → Project → iOS → App**, để Interface là **SwiftUI** và Storage là **None**. Ta sẽ tự dựng phần lưu trữ để hiểu rõ từng mảnh.

! Trong dự án tập, bạn đừng bỏ «isStoredInMemoryOnly». Nếu thiếu nó, mọi chương trình dòng lệnh trên máy bạn sẽ dùng chung một tệp «default.store».`] },
    { t: 'Bản nào có gì', s: 'Phiên bản', g: 't', d: [`
SwiftData có từ iOS 17 và gần như năm nào cũng thêm tính năng. Khoá này viết theo **Xcode 27**, nên nếu app của bạn còn hỗ trợ iOS cũ thì phải bọc các tính năng mới trong «if #available».`, table('Từ bản|Có thêm', [
        ['iOS 17, macOS 14', 'Những phần chính: «@Model», «@Query», quan hệ, chuyển đổi phiên bản', 2, 'model-1'],
        ['iOS 18, macOS 15', '«#Index», «#Unique»', 15, 'duy-nhat-2'],
        ['', 'Lịch sử thay đổi', 21, 'lich-su-1'],
        ['iOS 26, macOS 26', 'Kế thừa giữa các model', 16, 'ke-thua-1'],
        ['iOS 27, macOS 27', 'Chia mục trong «@Query»', 9, 'query-dong-3'],
        ['', 'Thuộc tính «.codable»', 14, 'kieu-luu-4'],
        ['', '«ResultsObserver», «HistoryObserver»', 22, 'theo-doi-1']]), apple('documentation/updates/swiftdata', 'SwiftData updates')] }],
  quiz: []
},
{
  id: 'vi-sao', name: 'Vì sao cần SwiftData', sum: 'Vì sao dữ liệu mất khi tắt app, và lúc nào thì chọn cách lưu nào.',
  steps: [
    { t: 'Tắt app là mất', s: 'Mất dữ liệu', g: 'v', d: [`
Các biến trong app nằm ở **bộ nhớ** (RAM). Khi app tắt, phần bộ nhớ đó bị thu hồi, nên lần sau mở lên bạn phải bắt đầu từ con số không. Muốn dữ liệu còn lại thì phải ghi nó xuống **đĩa**.

~ Nhớ trong đầu thì nhanh, nhưng ngủ một giấc là quên. Muốn chắc thì phải chép vào sổ.

Bạn có thể tự ghi ra tệp, nhưng rồi sẽ phải tự lo rất nhiều việc: tìm nhanh trong hàng nghìn mục, sửa một mục mà không phải ghi lại cả tệp, và đọc được tệp cũ khi app lên bản mới. SwiftData làm sẵn những việc này cho bạn.`],
      v: ['tabs', { title: 'Khách vừa thuê ba cuốn', tabs: [
        { name: 'Đang mở', s: { ram: ['Conan', 'Shin', 'Doraemon'], disk: ['Conan', 'Shin', 'Doraemon'] }, n: 'App đang chạy, bên nào cũng có đủ ba cuốn.' },
        { name: 'Tắt app', s: { ram: [], disk: ['Conan', 'Shin', 'Doraemon'] }, n: 'Bộ nhớ đã bị thu hồi, còn đĩa thì vẫn nguyên.' },
        { name: 'Mở lại', s: { ram: ['Conan', 'Shin', 'Doraemon'], disk: ['Conan', 'Shin', 'Doraemon'], read: 1 }, n: 'App đọc dữ liệu từ đĩa lên. Nếu không lưu xuống đĩa thì danh sách trống trơn.' }] }] },
    { t: 'Bốn mảnh ghép', s: 'Bốn mảnh ghép', g: 'k', d: [`
Mọi app dùng SwiftData đều có bốn phần nối với nhau:

- **Model** mô tả một loại dữ liệu trông thế nào.
- **Container** giữ kho trên đĩa. Mỗi app thường chỉ có một.
- **Context** là nơi làm việc trong bộ nhớ. Bạn thêm, sửa, xoá ở đây, rồi «save()» mới đẩy xuống kho.
- **Query** đọc từ context để vẽ màn hình, và tự vẽ lại khi có thay đổi.

~ Truyện là model, nhà kho phía sau là container, còn mặt quầy là context. Khách chỉ nhìn thấy kệ trưng bày, và đó là query.

Có thể bạn thắc mắc sao không ghi thẳng xuống đĩa mà phải qua context. Đĩa chậm hơn bộ nhớ rất nhiều, và một việc thường gồm vài thay đổi phải **cùng thành công hoặc cùng bỏ**, như vừa tạo phiếu thuê vừa bớt một cuốn trong kho. Gom tất cả ở context rồi ghi một lần thì giải quyết được cả hai chuyện.`],
      v: ['tabs', { title: 'Theo một cuốn truyện mới', tabs: [
        { name: '1. Tạo', s: { at: 0 }, n: '«Comic(title: "Conan")» tạo một object như mọi class khác.' },
        { name: '2. Đưa vào quầy', s: { at: 1 }, n: 'Từ lúc gọi «context.insert(comic)», context bắt đầu theo dõi nó.' },
        { name: '3. Cất vào kho', s: { at: 2 }, n: '«context.save()»: ghi xuống đĩa.' },
        { name: '4. Lên màn hình', s: { at: 3 }, n: '«@Query» thấy có cuốn mới và vẽ lại danh sách.' }] }] },
    { t: 'Khi nào dùng thứ khác', s: 'Chọn cách lưu', g: 'q', d: [`
SwiftData hợp với dữ liệu gồm **nhiều mục cùng loại, cần tìm, lọc và sửa**, như ghi chú, đơn hàng, bài tập, công thức nấu ăn. Với việc nhỏ hoặc việc đặc biệt thì có những cách khác hợp hơn.

Bạn thử nghĩ xem mình có bao giờ muốn viết “lấy những cái mà…” không. Nếu có thì bạn cần một cơ sở dữ liệu. Còn nếu lúc nào cũng đọc hết rồi ghi hết thì một tệp là đủ. Vài câu hỏi bên cạnh sẽ giúp bạn chọn cho dữ liệu của mình.`, apple('documentation/swiftdata', 'SwiftData', 'videos/play/wwdc2026/275/', 'WWDC26: Add persistence with SwiftData')],
      v: ['decide', { title: 'Lưu ở đâu?', nodes: {
        start: { q: 'Đây có phải mật khẩu, token hay thông tin bí mật không?', y: 'key', n: 'small' },
        key: { r: 'Keychain', d: 'Nơi này được hệ điều hành mã hoá riêng. Bạn đừng để những thông tin đó trong SwiftData hay UserDefaults.' },
        small: { q: 'Đây có phải chỉ là vài lựa chọn nhỏ, như bật giao diện tối không?', y: 'ud', n: 'file' },
        ud: { r: 'UserDefaults', d: 'Giá trị được lưu theo tên, và SwiftUI có sẵn «@AppStorage» để dùng.' },
        file: { q: 'Đây có phải tệp người dùng tự mở và gửi cho nhau, như ảnh hay văn bản không?', y: 'doc', n: 'many' },
        doc: { r: 'Tệp riêng', d: 'Bạn lưu thành tệp bình thường. App kiểu tài liệu cũng dùng được SwiftData bên trong tệp đó.' },
        many: { q: 'Có nhiều mục cùng loại, cần tìm hay sắp xếp không?', y: 'sd', n: 'json' },
        sd: { r: 'SwiftData', d: 'Đây đúng là việc của SwiftData. Nếu app đã dùng Core Data lâu năm thì bạn xem thêm chương 26.' },
        json: { r: 'Một tệp JSON', d: '«Codable» và vài dòng code là đủ.' } } }] }],
  quiz: [
    { q: 'Vì sao danh sách trong «@State» mất khi tắt app?', a: ['SwiftUI tự xoá', 'Nó chỉ nằm trong bộ nhớ', 'iOS không cho lưu'], c: 1, w: 'Khi app tắt, hệ điều hành thu hồi phần bộ nhớ của nó.' },
    { q: 'Mảnh nào giữ dữ liệu trên đĩa?', a: ['«ModelContext»', '«ModelContainer»', '«@Query»'], c: 1, w: 'Context chỉ là nơi làm việc trong bộ nhớ, còn container mới quản lý kho trên đĩa.' },
    { q: 'Token đăng nhập nên để ở đâu?', a: ['SwiftData', 'UserDefaults', 'Keychain'], c: 2, w: 'Keychain được hệ điều hành mã hoá riêng, dành cho những thông tin bí mật.' },
    { q: 'App nhật ký có 2.000 bài, cần tìm theo chữ và lọc theo tháng. Nếu lưu cả mảng vào một tệp JSON thì gặp vấn đề gì?', a: ['JSON không lưu được ngày tháng', 'Mỗi lần sửa một bài phải ghi lại cả tệp, và tìm thì phải đọc hết lên', 'Tệp JSON bị giới hạn 1.000 mục'], c: 1, w: 'Khi có ít bài thì không sao, nhưng càng nhiều bài thì việc đọc hết rồi ghi hết càng chậm.' }]
},
{
  id: 'model', name: '@Model', sum: 'Biến một class thành dữ liệu lưu được, và thuộc tính nào sẽ được lưu.',
  steps: [
    { t: 'Đặt @Model trước class', s: '@Model', g: 'k', d: [`
Bạn chỉ cần thêm «@Model» trước một class. SwiftData đọc các thuộc tính của class để biết phải lưu những gì, nên không phải viết thêm bản mô tả nào khác.`, swift({ run: 'Conan 5' })`
@Model
final class Comic {
    var title: String
    var price: Int
    init(title: String, price: Int) {
        self.title = title
        self.price = price
    }
}
let comic = Comic(title: "Conan", price: 5)
print(comic.title, comic.price)`, `
Có ba điều bắt buộc:

- Phải là **class**. Struct bị chép ra mỗi nơi một bản, nên không có “cuốn gốc” nào để theo dõi.
- Phải tự viết «init» nếu có thuộc tính chưa có giá trị.
- Thuộc tính được lưu phải là «var», vì SwiftData cần gán lại nó khi đọc từ đĩa lên.

SwiftData cần “cuốn gốc” là vì khi bạn viết «comic.price = 7», nó phải biết **đúng dòng nào** trong kho cần sửa. Với struct, bạn chỉ vừa sửa một bản sao, chẳng còn dính gì tới dòng đó nữa.`, swift({ title: 'Struct thì không được', bad: 'cannot be applied to struct type' })`
@Model
struct Comic {
    var title: String
}`] },
    { t: 'Thuộc tính nào được lưu', s: 'Lưu gì, bỏ gì', g: 'c', d: [`
Không phải giá trị nào trong class cũng đáng ghi xuống đĩa. Một ô đang được chọn hay không thì tắt app là hết ý nghĩa, còn tổng tiền thì lúc nào tính lại cũng được.

Mặc định, mọi **stored property** đều được lưu. Có hai loại thuộc tính không được lưu:

- **Computed property**, vì nó được tính lại mỗi khi cần nên không có gì để lưu.
- Thuộc tính có «@Transient», tức là bạn chủ động bảo bỏ qua. Nó phải có giá trị mặc định, vì khi đọc từ đĩa lên, SwiftData cần một giá trị để điền vào.`, swift({ run: 'Conan 3 false\nConan 0 true' })`
@Model
final class Comic {
    var title: String
    var stock = 0
    @Transient var views = 0
    var isOut: Bool { stock == 0 }
    init(title: String) { self.title = title }
}
let context = try openShop(Comic.self)
let comic = Comic(title: "Conan")
comic.stock = 2
comic.views = 3
context.insert(comic)
try context.save()
print(comic.title, comic.views, comic.isOut)

// một mặt quầy khác đọc lại từ kho
let other = ModelContext(context.container)
let again = try other.fetch(FetchDescriptor<Comic>())[0]
again.stock = 0
print(again.title, again.views, again.isOut)`],
      v: ['sorter', { title: 'Có được ghi xuống đĩa không?', ask: 'Thuộc tính này trong một @Model có được lưu không?', yes: 'Được lưu', no: 'Không lưu', items: [
        { code: 'var price: Int', yes: true, why: 'Stored property bình thường.' },
        { code: 'var total: Int { price * days }', yes: false, why: 'Đây là computed property, được tính lại mỗi lần đọc.' },
        { code: 'var returnedAt: Date?', yes: true, why: 'Optional vẫn lưu được, còn «nil» là ô để trống.' },
        { code: '@Transient var isSelected = false', yes: false, why: '«@Transient» nghĩa là giá trị chỉ sống trong bộ nhớ.' },
        { code: 'var stock = 1', yes: true, why: 'Có giá trị mặc định thì nó vẫn là stored property.' }] }] },
    { t: 'Macro làm gì giúp bạn', s: 'Bên trong macro', g: 'c', d: [`
Bạn viết «comic.price = 7» y như gán một biến bình thường, vậy mà màn hình tự đổi và kho cũng biết để ghi. Được như vậy là nhờ «@Model» là một macro, nó viết thêm code vào class của bạn lúc biên dịch. Muốn xem phần code đó, bạn bấm chuột phải vào «@Model» trong Xcode rồi chọn **Expand Macro**.

- Mỗi lần đọc hay ghi thuộc tính đều đi qua SwiftData, nên nó biết bạn vừa sửa gì.
- Class trở thành «Observable», nên màn hình SwiftUI tự vẽ lại.
- Mỗi object có «persistentModelID», một mã định danh riêng. Trước khi lưu lần đầu, mã này chỉ là tạm.`, swift({ run: 'trước: tạm\nsau: chính thức' })`
let context = try openShop(Comic.self)
let comic = Comic(title: "Conan", price: 5)
context.insert(comic)
func kind(_ comic: Comic) -> String {
    comic.persistentModelID.isTemporary ? "tạm" : "chính thức"
}
print("trước:", kind(comic))
try context.save()
print("sau:", kind(comic))`, `
~ Truyện mới về được dán số tạm, vào sổ xong mới có mã chính thức.

! Vì macro đã viết lại các thuộc tính, «didSet» và «lazy» có thể không chạy như bạn nghĩ. Khi cần phản ứng với thay đổi, bạn viết một method, hoặc theo dõi như ở chương 22.`, apple('documentation/swiftdata/preserving-your-apps-model-data-across-launches', 'Preserving your app’s model data across launches', 'documentation/swiftdata/transient()', 'Transient()')] }],
  quiz: [
    { q: 'Vì sao «@Model» đòi class?', a: ['Class chạy nhanh hơn', 'Cần một bản gốc duy nhất để theo dõi thay đổi', 'Struct không có init'], c: 1, w: 'Khi mọi nơi cùng dùng một object thì sửa ở đâu cũng thấy, và SwiftData biết object nào vừa đổi.' },
    { q: 'Khai báo «@Transient var isOpen = false» thì chuyện gì xảy ra?', a: ['Lưu cùng model', 'Không lưu, đọc lên lại là «false»', 'Lỗi biên dịch'], c: 1, w: 'Thuộc tính này chỉ sống trong bộ nhớ, nên khi đọc từ đĩa lên nó trở về giá trị mặc định.' },
    { q: 'Khi nào «persistentModelID» không còn là mã tạm?', a: ['Ngay khi init', 'Khi «insert»', 'Sau khi «save» thành công'], c: 2, w: 'Mã chính thức do kho cấp vào lúc ghi xuống đĩa.' },
    { q: 'Bạn thêm «didSet { print("đổi giá") }» vào một thuộc tính của «@Model» rồi đợi nó chạy. Vì sao không nên trông vào nó?', a: ['«print» không chạy trong class', 'Macro đã viết lại thuộc tính đó, nên «didSet» có thể không chạy như mong đợi', '«didSet» chỉ dùng cho struct'], c: 1, w: 'Khi cần phản ứng với thay đổi, bạn viết hẳn một method đổi giá, hoặc theo dõi như ở chương 22.' }]
},
{
  id: 'container', name: 'ModelContainer', sum: 'Kho dữ liệu nằm ở đâu, tạo thế nào, và gắn vào app ra sao.',
  steps: [
    { t: 'Container giữ kho', s: 'Cái kho', g: 'k', d: [`
**ModelContainer** cần biết phải lưu những model nào (**schema**) và lưu ở đâu (**ModelConfiguration**).

Tạo container là một việc nặng: phải mở tệp, so cấu trúc, có khi còn phải chuyển đổi dữ liệu cũ. Vì vậy cả app chỉ tạo **một lần** rồi dùng chung. Context thì nhẹ, cần bao nhiêu bạn cứ tạo bấy nhiêu.

Đoạn bên cạnh mở kho hai lần, giống như app được tắt rồi mở lại. Lần thứ hai bạn vẫn thấy cuốn truyện, vì nó đã nằm trong một tệp.`],
      v: ['trace', { title: 'Mở kho hai lần', code: swift({ run: 'Lần 1: 1\nLần 2: Conan' })`
let place = ModelConfiguration(url: newStore("tiem"))
do {
    let container = try ModelContainer(
        for: Comic.self, configurations: place)
    let context = ModelContext(container)
    context.insert(Comic(title: "Conan", price: 5))
    try context.save()
    let count = try context.fetchCount(FetchDescriptor<Comic>())
    print("Lần 1:", count)
}
let container = try ModelContainer(
    for: Comic.self, configurations: place)
let context = ModelContext(container)
let comics = try context.fetch(FetchDescriptor<Comic>())
print("Lần 2:", comics[0].title)`, frames: [
        { l: [1], s: { file: 'trống' }, n: 'Đây là chỗ để tệp kho. «newStore» là hàm phụ, trả về một đường dẫn chưa có gì.' },
        { l: [3, 4, 5], s: { file: 'trống', open: 1 }, n: 'Mở kho lần đầu, SwiftData tạo tệp và các bảng cho «Comic».' },
        { l: [6], s: { file: 'trống', open: 1, desk: 'Conan' }, n: 'Cuốn này mới chỉ nằm trong bộ nhớ.' },
        { l: [7], s: { file: 'Conan', open: 1, desk: 'Conan' }, n: '«save()» ghi xuống tệp.' },
        { l: [8, 9, 10], s: { file: 'Conan' }, o: 'Lần 1: 1', n: 'Ra khỏi khối «do», container thứ nhất biến mất nhưng tệp thì còn.' },
        { l: [11, 12, 13], s: { file: 'Conan', open: 2 }, n: 'Mở lại đúng tệp đó.' },
        { l: [14, 15], s: { file: 'Conan', open: 2, desk: 'Conan' }, o: 'Lần 2: Conan', n: 'Dữ liệu được đọc lên từ tệp.' }] }] },
    { t: 'Kho nằm ở đâu', s: 'Chỗ để kho', g: 't', d: [`
Nếu bạn không chỉ định gì, SwiftData tự chọn chỗ. Với app, đó là thư mục riêng của app và tệp có tên «default.store».`, swift({ run: 'default.store' })`
let place = ModelConfiguration()
print(place.url.lastPathComponent)`, `
Khi cần khác đi, bạn dùng các lựa chọn sau của «ModelConfiguration»:

<ul><li><code>isStoredInMemoryOnly: true</code>: chỉ trong bộ nhớ, dùng cho test và preview.</li><li><code>url:</code> tự chọn tệp.</li><li><code>allowsSave: false</code>: chỉ đọc, hợp với dữ liệu mẫu kèm trong app.</li><li><code>groupContainer:</code> dùng chung với widget, xem <a href="#widget-1">chương 23</a>.</li><li><code>cloudKitDatabase:</code> bật, tắt iCloud, xem <a href="#icloud-1">chương 24</a>.</li></ul>

Bên cạnh «default.store» còn có hai tệp đuôi «-wal» và «-shm». Đó là phần nháp của SQLite, cơ sở dữ liệu mà SwiftData dùng bên dưới. Ba tệp này đi cùng nhau, nên bạn đừng chép hay xoá riêng một tệp nào.`] },
    { t: 'Cắm kho vào app', s: '.modelContainer', g: 'm', d: [`
Mọi màn hình cần cùng nhìn vào một kho, mà truyền container qua từng View thì rất rối. Vì vậy SwiftUI đặt nó vào environment: bạn gắn «.modelContainer(for:)» một lần vào «WindowGroup», rồi màn hình nào bên trong cần thì lấy ra.`, swift({ title: 'Tệp có @main', lib: 1 })`
@main
struct ComicShopApp: App {
    var body: some Scene {
        WindowGroup {
            ShopView()
        }
        .modelContainer(for: Comic.self)
    }
}

struct ShopView: View {
    @Environment(\.modelContext) private var context
    var body: some View {
        Button("Nhập Conan") {
            context.insert(Comic(title: "Conan", price: 5))
        }
    }
}`, `
- Có nhiều model thì bạn truyền một mảng, như «for: [Comic.self, Customer.self]». Những model có quan hệ với chúng thì SwiftData tự tìm ra.
- Trong View, bạn lấy context bằng «@Environment(\\.modelContext)».

! Nếu quên «.modelContainer», View nhận được một kho rỗng tạm bợ. Khi đó đọc ra không có gì, còn thêm vào thì lỗi.`] },
    { t: 'Tự tạo để xử lý lỗi', s: 'Tự tạo kho', g: 'm', d: [`
Khi «.modelContainer(for:)» không mở được kho, app dừng luôn. Nếu muốn tự quyết định phải làm gì lúc đó, bạn tạo container rồi truyền vào.`, swift({ title: 'Tệp có @main', lib: 1 })`
@main
struct ComicShopApp: App {
    let container: ModelContainer
    init() {
        do {
            container = try ModelContainer(for: Comic.self)
        } catch {
            // ghi nhật ký ở đây để biết vì sao
            fatalError("Không mở được kho: \(error)")
        }
    }
    var body: some Scene {
        WindowGroup { Text("Tiệm truyện") }
            .modelContainer(container)
    }
}`, `
Lỗi hay gặp nhất ở đây là **đổi model mà dữ liệu cũ không chuyển đổi được**, chương 19 sẽ nói kỹ. Với app đã phát hành, bạn đừng xoá tệp kho để “sửa” lỗi, vì đó là dữ liệu của người dùng.`, apple('documentation/swiftdata/modelcontainer', 'ModelContainer', 'documentation/swiftdata/modelconfiguration', 'ModelConfiguration')] }],
  quiz: [
    { q: 'Viết test thì nên dùng cấu hình nào?', a: ['«allowsSave: false»', '«isStoredInMemoryOnly: true»', '«ModelConfiguration()»'], c: 1, w: 'Mỗi test có một kho mới tinh trong bộ nhớ và không đụng tới dữ liệu thật.' },
    { q: '«.modelContainer(for:)» nên gắn ở đâu?', a: ['Ở từng màn hình', 'Ở «WindowGroup»', 'Ở từng nút'], c: 1, w: 'Bạn gắn một lần ở gốc thì mọi màn hình dùng chung một kho.' },
    { q: 'Tệp «default.store-wal» là gì?', a: ['Bản sao lưu, xoá được', 'Phần ghi nháp của SQLite, đi cùng tệp chính', 'Tệp rác'], c: 1, w: 'Dữ liệu mới có thể vẫn còn nằm trong đó, xoá đi là mất.' },
    { q: 'Màn hình nào cũng viết «try ModelContainer(for: Comic.self)» rồi dùng. Điều gì đáng lo?', a: ['Không sao, vì cùng một tệp', 'Tệp bị mở nhiều lần, và mỗi màn có một context riêng: thay đổi chưa lưu ở màn này thì màn kia không thấy', 'Lỗi biên dịch'], c: 1, w: 'Cả app chỉ nên có một container, gắn ở «WindowGroup», và các màn hình dùng chung context chính của nó.' }]
},
{
  id: 'context', name: 'ModelContext', sum: 'Thêm, sửa, xoá, và lúc nào thì thay đổi thật sự được ghi xuống đĩa.',
  steps: [
    { t: 'Mặt quầy và nhà kho', s: 'Mặt quầy', g: 'k', d: [`
**ModelContext** là nơi làm việc trong bộ nhớ. Khi bạn «insert», sửa hay «delete», thay đổi mới chỉ nằm ở đây. Phải tới lúc gọi «save()» thì tất cả mới được ghi xuống đĩa, trong một lần.

~ Cả buổi bạn bày truyện ra mặt quầy, xếp lại, gạch bỏ. Cuối buổi mới cất vào kho và ghi sổ.

- «hasChanges» cho biết còn gì chưa lưu không.
- «rollback()» bỏ hết những gì chưa lưu.

«save()» hoạt động theo kiểu **tất cả hoặc không gì cả**. Trong mười thay đổi mà có một cái không hợp lệ thì cả mười đều không xuống đĩa, nhờ vậy kho không bao giờ ở trạng thái làm dở.

Bạn hãy bấm thử các nút, rồi tắt app khi còn thay đổi chưa lưu để xem mất những gì.`],
      v: ['desk', { title: 'Thử làm chủ tiệm', ops: ['add', 'edit', 'del', 'save', 'undo', 'quit'] }] },
    { t: 'Không có hàm update', s: 'Sửa là gán', g: 'c', d: [`
Muốn sửa một model đang nằm trong context, bạn chỉ cần **gán giá trị mới**, và context tự ghi nhận.

Nếu từng viết SQL bằng tay, bạn sẽ thấy khác hẳn. Bạn không phải nói “cập nhật dòng số 5”, chỉ sửa object thôi, còn dòng nào vừa đổi và đổi cột nào thì context tự biết.

Khi có hai context trên cùng một kho, chúng giống như hai người đứng ở hai quầy. Thay đổi của người này chỉ hiện ra với người kia **sau khi lưu**.`],
      v: ['trace', { title: 'Hai quầy, một kho', code: swift({ run: 'true\nquầy B thấy: 5\nquầy B thấy: 7' })`
let a = try openShop(Comic.self)
let conan = Comic(title: "Conan", price: 5)
a.insert(conan)
try a.save()

conan.price = 7
print(a.hasChanges)

let b = ModelContext(a.container)
let first = try b.fetch(FetchDescriptor<Comic>())[0].price
print("quầy B thấy:", first)

try a.save()
let c = ModelContext(a.container)
let later = try c.fetch(FetchDescriptor<Comic>())[0].price
print("quầy B thấy:", later)`, frames: [
        { l: [1, 2, 3, 4], s: { a: 5, disk: 5 }, n: 'Quầy A nhập cuốn «Conan» giá 5 và đã lưu.' },
        { l: [6, 7], s: { a: 7, disk: 5 }, o: 'true', n: 'Gán giá mới thì «hasChanges» thành «true», còn trên đĩa vẫn là 5.' },
        { l: [9, 10, 11], s: { a: 7, disk: 5, b: 5 }, o: 'quầy B thấy: 5', n: 'Quầy B đọc từ kho nên chỉ thấy giá cũ.' },
        { l: [13], s: { a: 7, disk: 7, b: 5 }, n: 'Quầy A lưu, và giá trong kho giờ là 7.' },
        { l: [14, 15, 16], s: { a: 7, disk: 7, b: 7 }, o: 'quầy B thấy: 7', n: 'Mở một quầy mới và đọc lại thì thấy giá mới.' }] }] },
    { t: 'Xoá và quay lại', s: 'delete, rollback', g: 'm', d: [`
«delete» chỉ đánh dấu là sẽ xoá, tới «save()» thì dữ liệu mới mất hẳn. Trước lúc đó bạn vẫn «rollback()» được.`, swift({ run: 'Còn 4\nCòn 5\nCòn 2' })`
let context = try openShop(Comic.self)
try fillShelf(context)
func left(_ context: ModelContext) throws -> String {
    "Còn \(try context.fetchCount(FetchDescriptor<Comic>()))"
}
let first = try context.fetch(FetchDescriptor<Comic>())[0]
context.delete(first)
print(try left(context))

context.rollback()
print(try left(context))

// xoá cả loạt theo điều kiện
try context.delete(
    model: Comic.self, where: #Predicate { $0.price < 5 })
try context.save()
print(try left(context))`, `
Còn «delete(model:where:)» thì xoá thẳng dưới kho theo điều kiện, không đọc từng object lên. Cách này nhanh, nhưng nó cũng không biết gì về những object bạn đang giữ, nên với vài mục đang hiện trên màn hình thì cứ dùng «delete» thường. Và phải cẩn thận, vì bỏ «where» là xoá sạch.

! Xoá xong, bạn đừng dùng tiếp object đó. Hãy đặt biến giữ nó về «nil», nhất là khi màn hình chi tiết còn đang mở.`] },
    { t: 'Autosave và khi nào tự gọi save', s: 'Autosave', g: 'c', d: [`
Context có «autosaveEnabled», mặc định là bật. SwiftData sẽ tự lưu vào lúc thích hợp, chẳng hạn sau một thao tác trên màn hình hay khi app chuyển xuống nền, nhưng bạn không biết chính xác là lúc nào.

Vì vậy bạn nên **tự gọi** «save()» khi:

- Người dùng vừa làm xong một việc quan trọng, như thanh toán hay bấm Xong.
- Bạn cần biết **có lưu được không** để báo lỗi, vì autosave thất bại thì không ai báo cho bạn.
- Widget hoặc một context khác sắp đọc dữ liệu này.
- Bạn đang làm việc ở nền bằng một context riêng.`, swift({ title: 'Lưu và báo lỗi', lib: 1 })`
struct SaveButton: View {
    @Environment(\.modelContext) private var context
    @State private var message: String?
    var body: some View {
        Button("Lưu") {
            do {
                try context.save()
            } catch {
                message = "Chưa lưu được: \(error.localizedDescription)"
            }
        }
        if let message { Text(message) }
    }
}`, `
! Bấm nút Stop trong Xcode là tắt ngang app, autosave không kịp chạy. Khi thử tính năng lưu, bạn hãy đưa app về màn hình chính trước.`, apple('documentation/swiftdata/modelcontext', 'ModelContext', 'documentation/swiftdata/deleting-persistent-data-from-your-app', 'Deleting persistent data from your app')],
      v: ['desk', { title: 'Tắt ngang giữa chừng', ops: ['add', 'save', 'quit'], start: 'Thêm một cuốn rồi tắt ngang. Sau đó thử lại, nhưng lưu trước khi tắt.' }] }],
  quiz: [
    { q: 'Muốn sửa giá một cuốn truyện thì gọi hàm gì?', a: ['«context.update(comic)»', 'Không gọi gì, chỉ gán «comic.price»', '«context.insert(comic)» lần nữa'], c: 1, w: 'Context tự theo dõi mọi model mà nó giữ.' },
    { q: 'Quầy A sửa giá mà chưa lưu. Quầy B đọc từ kho thì thấy gì?', a: ['Giá mới', 'Giá cũ', 'Lỗi'], c: 1, w: 'Thay đổi chỉ nằm trong bộ nhớ của quầy A cho tới khi «save()».' },
    { q: '«rollback()» làm gì?', a: ['Xoá kho', 'Bỏ mọi thay đổi chưa lưu', 'Quay về bản lưu hôm qua'], c: 1, w: 'Nó đưa context về đúng những gì đang có trong kho.' },
    { q: 'Khi nào chắc chắn nên tự gọi «save()»?', a: ['Sau mỗi phép gán', 'Khi cần biết có lưu được không', 'Không bao giờ, đã có autosave'], c: 1, w: 'Khi tự gọi, bạn bắt được lỗi và báo cho người dùng.' }]
});
