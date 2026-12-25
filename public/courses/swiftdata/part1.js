part('Nền tảng',
{
  id: 'bat-dau', name: 'Trước khi bắt đầu', sum: 'Toàn cảnh khoá học, những gì cần biết trước, và chỗ để chạy thử code.',
  steps: [
    { t: 'SwiftData trong một hình', s: 'Toàn cảnh', g: 'k', d: [`
**SwiftData** là thư viện của Apple giúp app nhớ dữ liệu sau khi tắt. Bạn viết class như bình thường, nó lo phần ghi xuống đĩa và tìm lại. Khoá học xoay quanh năm thứ:

Điểm khác với cách lưu tệp thông thường: bạn không bao giờ viết “ghi thứ này xuống đĩa”. Bạn chỉ **đổi object**, và nói lúc nào thì chốt.

- «@Model»: một class lưu được.
- «ModelContainer»: cái kho, giữ dữ liệu trên đĩa.
- «ModelContext»: mặt quầy, nơi bạn thêm, sửa, xoá.
- «@Query»: màn hình luôn khớp với dữ liệu.
- «@Relationship»: các model nối với nhau.

~ Một tiệm cho thuê truyện: truyện trên kệ, khách quen, và phiếu thuê. Tiệm này theo bạn tới hết khoá.`] },
    { t: 'Bạn cần biết gì trước', s: 'Cần biết trước', g: 'q', d: [`
Bạn cần **Swift cơ bản**: class, optional, closure, «try». Và từng dựng một màn hình SwiftUI có «List», «Button», «@State». Chưa cần biết gì về cơ sở dữ liệu.

<p>Thử bốn câu bên cạnh. Sai từ hai câu trở lên thì nên xem lại khoá <a href="../swift/">Swift từ gốc</a> trước.</p>

Chương 17 nói về actor. Lúc đó sẽ nhắc lại phần cần dùng.`],
      v: ['sorter', { title: 'Bạn đã sẵn sàng chưa?', ask: 'Chú thích ở dòng cuối đúng hay sai?', yes: 'Đúng', no: 'Sai', items: [
        { code: swift({ solo: 1, run: '5' })`
final class Comic {
    var price = 3
}
let a = Comic()
let b = a
b.price = 5
print(a.price)   // in ra 5`, yes: true, why: 'Class là kiểu tham chiếu, «a» và «b» là cùng một cuốn.' },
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
print(high)      // in ra [5, 4]`, yes: true, why: '«filter» giữ lại phần tử nào làm closure trả về «true».' },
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
Phần lớn code trong khoá chạy thẳng, không cần giao diện. Trong Xcode chọn **File → New → Project → macOS → Command Line Tool**, rồi vào Build Settings đặt **Swift Language Version** thành **Swift 6**.

Dán đoạn này vào «main.swift» và chạy để kiểm tra:`,
      swift({ title: 'main.swift', solo: 1, run: '["Doraemon"]' })`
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
Chưa hiểu dòng nào cũng không sao, bốn chương tới giải thích từng dòng.

Đoạn nào có màn hình thì cần một **dự án app**: **File → New → Project → iOS → App**, chọn Interface là **SwiftUI**, Storage là **None**. Khoá học tự dựng phần lưu trữ để bạn hiểu từng mảnh.

! Trong dự án tập, đừng bỏ «isStoredInMemoryOnly». Thiếu nó, mọi chương trình dòng lệnh trên máy bạn sẽ dùng chung một tệp «default.store».`] },
    { t: 'Bản nào có gì', s: 'Phiên bản', g: 't', d: [`
SwiftData có từ iOS 17 và thêm tính năng gần như mỗi năm. Khoá này viết theo **Xcode 27**. App của bạn còn hỗ trợ iOS cũ thì tính năng mới phải bọc trong «if #available».`,
      table('Từ bản|Có thêm', [
        ['iOS 17, macOS 14', 'Những phần chính: «@Model», «@Query», quan hệ, chuyển đổi phiên bản', 2, 'model-1'],
        ['iOS 18, macOS 15', '«#Index», «#Unique»', 15, 'duy-nhat-2'],
        ['', 'Lịch sử thay đổi', 21, 'lich-su-1'],
        ['iOS 26, macOS 26', 'Kế thừa giữa các model', 16, 'ke-thua-1'],
        ['iOS 27, macOS 27', 'Chia mục trong «@Query»', 9, 'query-dong-3'],
        ['', 'Thuộc tính «.codable»', 14, 'kieu-luu-4'],
        ['', '«ResultsObserver», «HistoryObserver»', 22, 'theo-doi-1']]),
      apple('documentation/updates/swiftdata', 'SwiftData updates')] }],
  quiz: []
},
{
  id: 'vi-sao', name: 'Vì sao cần SwiftData', sum: 'Dữ liệu trong bộ nhớ mất khi tắt app, và khi nào thì chọn cách lưu nào.',
  steps: [
    { t: 'Tắt app là mất', s: 'Mất dữ liệu', g: 'v', d: [`
Biến trong app nằm ở **bộ nhớ** (RAM). App tắt thì phần đó bị thu hồi, lần sau mở lại từ con số không. Muốn còn thì phải ghi xuống **đĩa**.

Bạn có thể tự ghi ra tệp. Nhưng rồi sẽ phải tự lo: tìm nhanh trong hàng nghìn mục, sửa một mục mà không ghi lại cả tệp, và đọc được tệp cũ khi app lên bản mới. Đó là những việc SwiftData làm sẵn.

~ Nhớ trong đầu thì nhanh, nhưng ngủ dậy là quên. Muốn chắc thì chép vào sổ.`],
      v: ['tabs', { title: 'Khách vừa thuê ba cuốn', tabs: [
        { name: 'Đang mở', s: { ram: ['Conan', 'Shin', 'Doraemon'], disk: ['Conan', 'Shin', 'Doraemon'] }, n: 'App đang chạy, bên nào cũng có đủ ba cuốn.' },
        { name: 'Tắt app', s: { ram: [], disk: ['Conan', 'Shin', 'Doraemon'] }, n: 'Bộ nhớ bị thu hồi. Đĩa thì không.' },
        { name: 'Mở lại', s: { ram: ['Conan', 'Shin', 'Doraemon'], disk: ['Conan', 'Shin', 'Doraemon'], read: 1 }, n: 'App đọc từ đĩa lên. Không có phần đĩa thì danh sách trống trơn.' }] }] },
    { t: 'Bốn mảnh ghép', s: 'Bốn mảnh ghép', g: 'k', d: [`
Mọi app dùng SwiftData đều đi theo một đường:

Vì sao cần lớp ở giữa là context, sao không ghi thẳng xuống đĩa? Đĩa chậm hơn bộ nhớ rất nhiều, và một việc thường gồm vài thay đổi phải **cùng thành công hoặc cùng bỏ**: tạo phiếu thuê **và** bớt một cuốn trong kho. Gom ở context rồi ghi một lần thì được cả hai.

- **Model** mô tả một món dữ liệu trông thế nào.
- **Container** giữ kho trên đĩa. Mỗi app thường chỉ có một.
- **Context** là nơi làm việc trong bộ nhớ. Thêm, sửa, xoá đều ở đây, rồi «save()» đẩy xuống kho.
- **Query** đọc từ context để vẽ màn hình, và tự vẽ lại khi có thay đổi.

~ Truyện là model, nhà kho phía sau là container, mặt quầy là context. Khách chỉ nhìn thấy kệ trưng bày, đó là query.`],
      v: ['tabs', { title: 'Theo một cuốn truyện mới', tabs: [
        { name: '1. Tạo', s: { at: 0 }, n: '«Comic(title: "Conan")» tạo một object như mọi class khác.' },
        { name: '2. Đưa vào quầy', s: { at: 1 }, n: '«context.insert(comic)»: từ giờ context theo dõi nó.' },
        { name: '3. Cất vào kho', s: { at: 2 }, n: '«context.save()»: ghi xuống đĩa.' },
        { name: '4. Lên màn hình', s: { at: 3 }, n: '«@Query» thấy có cuốn mới và vẽ lại danh sách.' }] }] },
    { t: 'Khi nào dùng thứ khác', s: 'Chọn cách lưu', g: 'q', d: [`
SwiftData hợp với **nhiều món cùng loại, cần tìm, lọc và sửa**: ghi chú, đơn hàng, bài tập, công thức nấu ăn. Có thứ khác hợp hơn cho việc nhỏ hoặc việc đặc biệt.

Hỏi nhanh: bạn có bao giờ muốn viết “lấy những cái mà…” không? Có thì cần cơ sở dữ liệu. Nếu lúc nào cũng đọc hết và ghi hết thì một tệp là đủ.

Trả lời vài câu bên cạnh cho dữ liệu của bạn.`,
      apple('documentation/swiftdata', 'SwiftData', 'videos/play/wwdc2026/275/', 'WWDC26: Add persistence with SwiftData')],
      v: ['decide', { title: 'Lưu ở đâu?', nodes: {
        start: { q: 'Là mật khẩu, token hay thứ bí mật?', y: 'key', n: 'small' },
        key: { r: 'Keychain', d: 'Được hệ điều hành mã hoá riêng. Đừng để những thứ này trong SwiftData hay UserDefaults.' },
        small: { q: 'Chỉ là vài lựa chọn nhỏ, như bật giao diện tối?', y: 'ud', n: 'file' },
        ud: { r: 'UserDefaults', d: 'Lưu theo tên. SwiftUI có sẵn «@AppStorage».' },
        file: { q: 'Là tệp người dùng tự mở và gửi cho nhau, như ảnh hay văn bản?', y: 'doc', n: 'many' },
        doc: { r: 'Tệp riêng', d: 'Lưu thành tệp bình thường. App kiểu tài liệu cũng dùng được SwiftData bên trong tệp đó.' },
        many: { q: 'Có nhiều món cùng loại, cần tìm hay sắp xếp?', y: 'sd', n: 'json' },
        sd: { r: 'SwiftData', d: 'Đúng việc của nó. App đã dùng Core Data lâu năm thì xem thêm chương 26.' },
        json: { r: 'Một tệp JSON', d: '«Codable» và vài dòng code là đủ.' } } }] }],
  quiz: [
    { q: 'Vì sao danh sách trong «@State» mất khi tắt app?', a: ['SwiftUI tự xoá', 'Nó chỉ nằm trong bộ nhớ', 'iOS không cho lưu'], c: 1, w: 'Bộ nhớ của app bị thu hồi khi app tắt.' },
    { q: 'Mảnh nào giữ dữ liệu trên đĩa?', a: ['«ModelContext»', '«ModelContainer»', '«@Query»'], c: 1, w: 'Context chỉ là nơi làm việc trong bộ nhớ, container mới quản lý kho.' },
    { q: 'Token đăng nhập nên để ở đâu?', a: ['SwiftData', 'UserDefaults', 'Keychain'], c: 2, w: 'Keychain được mã hoá riêng cho thứ bí mật.' },
    { q: 'App nhật ký có 2.000 bài, cần tìm theo chữ và lọc theo tháng. Lưu cả mảng vào một tệp JSON thì vướng gì?', a: ['JSON không lưu được ngày tháng', 'Mỗi lần sửa một bài phải ghi lại cả tệp, và tìm thì phải đọc hết lên', 'Tệp JSON bị giới hạn 1.000 mục'], c: 1, w: 'Ít mục thì không sao. Càng nhiều mục, việc đọc hết và ghi hết càng chậm.' }]
},
{
  id: 'model', name: '@Model', sum: 'Biến một class thành thứ lưu được, và thuộc tính nào được lưu.',
  steps: [
    { t: 'Đặt @Model trước class', s: '@Model', g: 'k', d: [`
Thêm «@Model» trước một class là xong. SwiftData đọc các thuộc tính của class để biết phải lưu gì, bạn không viết thêm bản mô tả nào khác.`,
      swift({ run: 'Conan 5' })`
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
Ba điều bắt buộc:

- Phải là **class**. Struct bị chép ra mỗi nơi một bản, nên không có “cuốn gốc” nào để theo dõi.
- Phải tự viết «init» nếu có thuộc tính chưa có giá trị.
- Thuộc tính được lưu phải là «var», vì SwiftData cần gán lại nó khi đọc từ đĩa lên.

Vì sao lại cần “cuốn gốc”? Khi bạn viết «comic.price = 7», SwiftData phải biết **đúng dòng nào** trong kho cần sửa. Với struct, thứ bạn vừa sửa chỉ là một bản sao, chẳng còn dính gì tới dòng đó.`,
      swift({ title: 'Struct thì không được', bad: 'cannot be applied to struct type' })`
@Model
struct Comic {
    var title: String
}`] },
    { t: 'Thuộc tính nào được lưu', s: 'Lưu gì, bỏ gì', g: 'c', d: [`
Không phải thứ gì trong class cũng đáng ghi xuống đĩa. Ô này đang được chọn hay không thì tắt app là hết ý nghĩa. Tổng tiền thì tính lại lúc nào cũng được.

Mặc định mọi **stored property** đều được lưu. Có hai thứ không:

- **Computed property**: tính lại lúc cần nên không có gì để lưu.
- Thuộc tính có «@Transient»: bạn chủ động bảo bỏ qua. Nó phải có giá trị mặc định, vì khi đọc từ đĩa lên SwiftData cần thứ gì đó để điền vào.`,
      swift({ run: 'Conan 3 false\nConan 0 true' })`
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
        { code: 'var total: Int { price * days }', yes: false, why: 'Computed property, tính lại mỗi lần đọc.' },
        { code: 'var returnedAt: Date?', yes: true, why: 'Optional vẫn lưu được, «nil» là ô để trống.' },
        { code: '@Transient var isSelected = false', yes: false, why: '«@Transient» nghĩa là chỉ sống trong bộ nhớ.' },
        { code: 'var stock = 1', yes: true, why: 'Có giá trị mặc định vẫn là stored property.' }] }] },
    { t: 'Macro làm gì giúp bạn', s: 'Bên trong macro', g: 'c', d: [`
Bạn viết «comic.price = 7» như gán một biến bình thường, vậy mà màn hình đổi và kho cũng biết để ghi. Ai báo cho chúng?

«@Model» là một macro: lúc biên dịch nó viết thêm code vào class của bạn. Bấm chuột phải vào «@Model» trong Xcode rồi chọn **Expand Macro** để xem. Nhờ phần đó mà:

- Mỗi lần đọc, ghi thuộc tính đều đi qua SwiftData, nên nó biết bạn vừa sửa gì.
- Class thành «Observable», nên màn hình SwiftUI tự vẽ lại.
- Mỗi object có «persistentModelID», một mã định danh riêng. Trước khi lưu lần đầu, mã này chỉ là tạm.`,
      swift({ run: 'trước: tạm\nsau: chính thức' })`
let context = try openShop(Comic.self)
let comic = Comic(title: "Conan", price: 5)
context.insert(comic)
func kind(_ comic: Comic) -> String {
    comic.persistentModelID.isTemporary ? "tạm" : "chính thức"
}
print("trước:", kind(comic))
try context.save()
print("sau:", kind(comic))`, `
~ Truyện mới về được dán số tạm. Vào sổ xong mới có mã chính thức.

! Vì macro đã viết lại các thuộc tính, «didSet» và «lazy» có thể không chạy như bạn nghĩ. Cần phản ứng khi giá trị đổi thì viết một method, hoặc theo dõi như ở chương 22.`,
      apple('documentation/swiftdata/preserving-your-apps-model-data-across-launches', 'Preserving your app’s model data across launches', 'documentation/swiftdata/transient()', 'Transient()')] }],
  quiz: [
    { q: 'Vì sao «@Model» đòi class?', a: ['Class chạy nhanh hơn', 'Cần một bản gốc duy nhất để theo dõi thay đổi', 'Struct không có init'], c: 1, w: 'Mọi nơi cùng cầm một object thì sửa ở đâu cũng thấy, và SwiftData biết object nào vừa đổi.' },
    { q: '«@Transient var isOpen = false» thì sao?', a: ['Lưu cùng model', 'Không lưu, đọc lên lại là «false»', 'Lỗi biên dịch'], c: 1, w: 'Nó chỉ sống trong bộ nhớ, đọc từ đĩa lên thì về giá trị mặc định.' },
    { q: 'Khi nào «persistentModelID» không còn là mã tạm?', a: ['Ngay khi init', 'Khi «insert»', 'Sau khi «save» thành công'], c: 2, w: 'Mã chính thức do kho cấp lúc ghi xuống.' },
    { q: 'Thêm «didSet { print("đổi giá") }» vào một thuộc tính của «@Model» rồi đợi nó chạy. Vì sao không nên trông vào nó?', a: ['«print» không chạy trong class', 'Macro đã viết lại thuộc tính đó, nên «didSet» có thể không chạy như mong đợi', '«didSet» chỉ dùng cho struct'], c: 1, w: 'Cần phản ứng thì viết hẳn một method đổi giá, hoặc theo dõi như ở chương 22.' }]
},
{
  id: 'container', name: 'ModelContainer', sum: 'Cái kho giữ dữ liệu: nằm ở đâu, tạo thế nào, và cắm vào app.',
  steps: [
    { t: 'Container giữ kho', s: 'Cái kho', g: 'k', d: [`
**ModelContainer** cần biết hai thứ: lưu những model nào (**schema**) và lưu ở đâu (**ModelConfiguration**).

Tạo container là việc nặng: mở tệp, so cấu trúc, có khi phải chuyển đổi dữ liệu cũ. Vì vậy cả app chỉ tạo **một lần** rồi dùng chung. Context thì ngược lại, nhẹ, cần bao nhiêu tạo bấy nhiêu.

Đoạn dưới mở kho hai lần, như app được tắt rồi mở lại. Lần sau vẫn thấy cuốn truyện vì nó nằm trong một tệp.`],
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
        { l: [1], s: { file: 'trống' }, n: 'Chọn chỗ để tệp kho. «newStore» là hàm phụ, trả về một đường dẫn chưa có gì.' },
        { l: [3, 4, 5], s: { file: 'trống', open: 1 }, n: 'Mở kho. SwiftData tạo tệp và các bảng cho «Comic».' },
        { l: [6], s: { file: 'trống', open: 1, desk: 'Conan' }, n: 'Cuốn mới mới ở trong bộ nhớ.' },
        { l: [7], s: { file: 'Conan', open: 1, desk: 'Conan' }, n: '«save()» ghi xuống tệp.' },
        { l: [8, 9, 10], s: { file: 'Conan' }, o: 'Lần 1: 1', n: 'Ra khỏi khối «do», container thứ nhất biến mất. Tệp thì còn.' },
        { l: [11, 12, 13], s: { file: 'Conan', open: 2 }, n: 'Mở lại đúng tệp đó.' },
        { l: [14, 15], s: { file: 'Conan', open: 2, desk: 'Conan' }, o: 'Lần 2: Conan', n: 'Dữ liệu được đọc lên từ tệp.' }] }] },
    { t: 'Kho nằm ở đâu', s: 'Chỗ để kho', g: 't', d: [`
Không chỉ định gì thì SwiftData tự chọn chỗ. Trong app, đó là thư mục riêng của app, tên tệp là «default.store».

Những lựa chọn hay dùng của «ModelConfiguration»:

<ul><li><code>isStoredInMemoryOnly: true</code>: chỉ trong bộ nhớ, dùng cho test và preview.</li><li><code>url:</code> tự chọn tệp.</li><li><code>allowsSave: false</code>: chỉ đọc, hợp với dữ liệu mẫu kèm trong app.</li><li><code>groupContainer:</code> dùng chung với widget, xem <a href="#widget-1">chương 23</a>.</li><li><code>cloudKitDatabase:</code> bật, tắt iCloud, xem <a href="#icloud-1">chương 24</a>.</li></ul>`,
      swift({ run: 'default.store' })`
let place = ModelConfiguration()
print(place.url.lastPathComponent)`, `
Bên cạnh «default.store» còn có «-wal» và «-shm». Đó là phần nháp của SQLite, cơ sở dữ liệu mà SwiftData dùng bên dưới. Ba tệp đi cùng nhau, đừng chép hay xoá riêng một tệp.`] },
    { t: 'Cắm kho vào app', s: '.modelContainer', g: 'm', d: [`
Mọi màn hình cần cùng nhìn vào một kho. Truyền container qua từng View thì rối, nên SwiftUI đặt nó vào environment: gắn một lần ở ngoài, bên trong ai cần thì lấy.

Trong app SwiftUI, gắn «.modelContainer(for:)» vào «WindowGroup». Mọi màn hình bên trong đều dùng chung kho này.`,
      swift({ title: 'Tệp có @main', lib: 1 })`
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
- Nhiều model thì truyền mảng: «for: [Comic.self, Customer.self]». Model có quan hệ với nhau thì SwiftData tự tìm ra phần còn lại.
- Lấy context trong view bằng «@Environment(\\.modelContext)».

! Quên «.modelContainer» thì view nhận một kho rỗng tạm bợ: đọc ra không có gì, còn thêm vào thì lỗi.`] },
    { t: 'Tự tạo để xử lý lỗi', s: 'Tự tạo kho', g: 'm', d: [`
«.modelContainer(for:)» mà mở kho thất bại thì app dừng luôn. Muốn tự quyết định thì tạo container rồi truyền vào.`,
      swift({ title: 'Tệp có @main', lib: 1 })`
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
Lỗi hay gặp nhất ở đây là **đổi model mà không chuyển đổi được dữ liệu cũ**. Chương 19 nói kỹ. Đừng xoá tệp kho để “sửa” lỗi trong app đã phát hành: đó là dữ liệu của người dùng.`,
      apple('documentation/swiftdata/modelcontainer', 'ModelContainer', 'documentation/swiftdata/modelconfiguration', 'ModelConfiguration')] }],
  quiz: [
    { q: 'Viết test thì nên dùng cấu hình nào?', a: ['«allowsSave: false»', '«isStoredInMemoryOnly: true»', '«ModelConfiguration()»'], c: 1, w: 'Mỗi test có một kho mới tinh trong bộ nhớ, không đụng tới dữ liệu thật.' },
    { q: '«.modelContainer(for:)» nên gắn ở đâu?', a: ['Ở từng màn hình', 'Ở «WindowGroup»', 'Ở từng nút'], c: 1, w: 'Gắn một lần ở gốc để mọi màn hình dùng chung một kho.' },
    { q: 'Tệp «default.store-wal» là gì?', a: ['Bản sao lưu, xoá được', 'Phần ghi nháp của SQLite, đi cùng tệp chính', 'Tệp rác'], c: 1, w: 'Dữ liệu mới có thể còn nằm ở đó, xoá đi là mất.' },
    { q: 'Trong mỗi màn hình đều viết «try ModelContainer(for: Comic.self)» rồi dùng. Chuyện gì đáng lo?', a: ['Không sao, vì cùng một tệp', 'Mở tệp nhiều lần, và mỗi màn một context riêng: thứ chưa lưu ở màn này thì màn kia không thấy', 'Lỗi biên dịch'], c: 1, w: 'Một container cho cả app, gắn ở «WindowGroup». Các màn hình dùng chung context chính của nó.' }]
},
{
  id: 'context', name: 'ModelContext', sum: 'Thêm, sửa, xoá, và lúc nào thì thay đổi thật sự xuống đĩa.',
  steps: [
    { t: 'Mặt quầy và nhà kho', s: 'Mặt quầy', g: 'k', d: [`
**ModelContext** là nơi làm việc trong bộ nhớ. «insert», sửa, «delete» chỉ đổi ở đây. «save()» mới ghi tất cả xuống đĩa, một lần.

- «hasChanges»: còn gì chưa lưu không.
- «rollback()»: bỏ hết những gì chưa lưu.

«save()» là **tất cả hoặc không gì cả**. Trong mười thay đổi có một cái không hợp lệ thì cả mười không xuống đĩa. Nhờ vậy kho không bao giờ ở trạng thái làm dở.

Bấm thử các nút, rồi tắt app khi còn thay đổi chưa lưu xem mất gì.

~ Cả buổi bày truyện ra mặt quầy, xếp lại, gạch bỏ. Cuối buổi mới cất vào kho và ghi sổ.`],
      v: ['desk', { title: 'Thử làm chủ tiệm', ops: ['add', 'edit', 'del', 'save', 'undo', 'quit'] }] },
    { t: 'Không có hàm update', s: 'Sửa là gán', g: 'c', d: [`
Sửa một model đang nằm trong context thì chỉ cần **gán giá trị mới**. Context tự ghi nhận.

Đây là chỗ khác hẳn khi viết SQL bằng tay. Bạn không nói “cập nhật dòng số 5”, bạn chỉ sửa object, còn context tự biết dòng nào vừa đổi và đổi cột nào.

Hai context trên cùng một kho giống hai người đứng hai quầy. Thay đổi của người này chỉ hiện ra với người kia **sau khi lưu**.`],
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
        { l: [6, 7], s: { a: 7, disk: 5 }, o: 'true', n: 'Gán giá mới. «hasChanges» thành «true», đĩa vẫn là 5.' },
        { l: [9, 10, 11], s: { a: 7, disk: 5, b: 5 }, o: 'quầy B thấy: 5', n: 'Quầy B đọc từ kho nên chỉ thấy giá cũ.' },
        { l: [13], s: { a: 7, disk: 7, b: 5 }, n: 'A lưu. Kho giờ là 7.' },
        { l: [14, 15, 16], s: { a: 7, disk: 7, b: 7 }, o: 'quầy B thấy: 7', n: 'Mở một quầy mới và đọc lại thì thấy giá mới.' }] }] },
    { t: 'Xoá và quay lại', s: 'delete, rollback', g: 'm', d: [`
«delete» đánh dấu để xoá, tới «save()» mới mất hẳn. Trước đó vẫn «rollback()» được.`,
      swift({ run: 'Còn 4\nCòn 5\nCòn 2' })`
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
«delete(model:where:)» xoá thẳng theo điều kiện, không cần đọc từng object lên. Cẩn thận: bỏ «where» là xoá sạch.

Vì xoá thẳng dưới kho nên nó nhanh, nhưng cũng không đi qua từng object đang cầm trên tay. Xoá vài món đang hiện trên màn hình thì dùng «delete» thường.

! Xoá xong đừng dùng tiếp object đó. Đặt biến giữ nó về «nil», nhất là khi màn hình chi tiết còn đang mở.`] },
    { t: 'Autosave và khi nào tự gọi save', s: 'Autosave', g: 'c', d: [`
Context có «autosaveEnabled», mặc định là bật. SwiftData sẽ tự lưu vào lúc thích hợp, ví dụ sau một thao tác trên màn hình hay khi app chuyển xuống nền. Bạn không biết chính xác lúc nào.

Vậy nên **tự gọi** «save()» khi:

- Người dùng vừa làm xong một việc quan trọng: thanh toán, bấm Xong.
- Bạn cần biết **có lưu được không** để báo lỗi. Autosave thất bại thì không ai báo cho bạn.
- Chuẩn bị cho widget hay context khác đọc.
- Làm việc ở nền bằng context riêng.`,
      swift({ title: 'Lưu và báo lỗi', lib: 1 })`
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
! Bấm nút Stop trong Xcode là tắt ngang, autosave không kịp chạy. Thử tính năng lưu thì hãy đưa app về màn hình chính trước.`,
      apple('documentation/swiftdata/modelcontext', 'ModelContext', 'documentation/swiftdata/deleting-persistent-data-from-your-app', 'Deleting persistent data from your app')],
      v: ['desk', { title: 'Tắt ngang giữa chừng', ops: ['add', 'save', 'quit'], start: 'Thêm một cuốn rồi tắt ngang. Sau đó thử lại, nhưng lưu trước khi tắt.' }] }],
  quiz: [
    { q: 'Sửa giá một cuốn truyện thì gọi hàm gì?', a: ['«context.update(comic)»', 'Không gọi gì, chỉ gán «comic.price»', '«context.insert(comic)» lần nữa'], c: 1, w: 'Context tự theo dõi mọi model của nó.' },
    { q: 'Quầy A sửa mà chưa lưu. Quầy B đọc kho thì thấy gì?', a: ['Giá mới', 'Giá cũ', 'Lỗi'], c: 1, w: 'Thay đổi chỉ nằm trong bộ nhớ của A cho tới khi «save()».' },
    { q: '«rollback()» làm gì?', a: ['Xoá kho', 'Bỏ mọi thay đổi chưa lưu', 'Quay về bản lưu hôm qua'], c: 1, w: 'Nó đưa context về đúng những gì đang có trong kho.' },
    { q: 'Khi nào chắc chắn nên tự gọi «save()»?', a: ['Sau mỗi phép gán', 'Khi cần biết có lưu được không', 'Không bao giờ, đã có autosave'], c: 1, w: 'Tự gọi thì có lỗi để bắt và báo cho người dùng.' }]
});
