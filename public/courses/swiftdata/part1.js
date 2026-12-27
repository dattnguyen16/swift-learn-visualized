part('Nền tảng',
{
  id: 'bat-dau', name: 'Trước khi bắt đầu', sum: 'SwiftData gồm những phần nào, bạn cần biết gì trước, và chạy thử code ở đâu.',
  steps: [
    { t: 'SwiftData gồm những phần nào', s: 'Các phần chính', g: 'k', d: [`
**SwiftData** là thư viện của Apple để lưu dữ liệu của app xuống máy, rồi đọc lại ở những lần mở sau. Bạn vẫn viết class như bình thường, còn việc ghi xuống đĩa và tìm lại thì SwiftData lo.

Nếu tự ghi dữ liệu ra tệp, bạn phải tự quyết định lúc nào ghi và ghi những gì. Với SwiftData, bạn chỉ sửa object trong code rồi lưu, nó tự biết phải đổi dòng nào trong tệp. Cả khoá xoay quanh năm phần:

- «@Model» đặt trước một class, để SwiftData biết class đó cần được lưu.
- «ModelContainer» mở tệp dữ liệu trên máy và quản lý nó trong lúc app chạy.
- «ModelContext» ghi nhận những gì bạn thêm, sửa, xoá, rồi lưu tất cả xuống tệp.
- «@Query» lấy dữ liệu cho màn hình SwiftUI và tự cập nhật khi dữ liệu đổi.
- «@Relationship» nối các model với nhau, chẳng hạn một khách có nhiều phiếu thuê.

~ Mọi ví dụ trong khoá đều lấy từ một tiệm cho thuê truyện, có truyện trên kệ, có khách quen và có phiếu thuê.`] },
    { t: 'Bạn cần biết gì trước', s: 'Cần biết trước', g: 'q', d: [`
Bạn cần biết **Swift cơ bản** (class, optional, closure, «try») và đã từng dựng một màn hình SwiftUI có «List», «Button», «@State». Nếu chưa biết gì về cơ sở dữ liệu thì cũng không sao.

<p>Bạn thử bốn câu bên cạnh nhé. Sai từ hai câu trở lên thì nên xem lại <a href="../swift/">khoá Swift</a> trước.</p>

Chương 17 có dùng tới actor, và khi đó khoá sẽ nhắc lại phần cần thiết.`],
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
    { t: 'Tạo dự án để chạy thử code', s: 'Dự án tập', g: 'm', d: [`
Phần lớn code trong khoá chạy được ngay mà không cần giao diện. Trong Xcode, bạn chọn **File → New → Project → macOS → Command Line Tool**, rồi vào Build Settings đặt **Swift Language Version** thành **Swift 6**.

Sau đó dán đoạn dưới đây vào «main.swift» và bấm chạy. Nó lưu một cuốn truyện, đọc lại rồi in ra tên:`, swift({ title: 'main.swift', solo: 1, run: '["Doraemon"]' })`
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
Bạn chưa cần hiểu từng dòng, bốn chương tiếp theo sẽ giải thích hết.

Những đoạn có màn hình thì cần một **dự án app**. Bạn chọn **File → New → Project → iOS → App**, để Interface là **SwiftUI** và Storage là **None**. Xcode có sẵn mẫu dùng SwiftData, nhưng ta sẽ tự viết phần lưu trữ để biết từng dòng làm gì.

! Trong dự án tập, đừng bỏ «isStoredInMemoryOnly: true». Thiếu nó, mọi chương trình dòng lệnh trên máy bạn sẽ dùng chung một tệp «default.store», và dữ liệu của bài này lẫn sang bài kia.`] },
    { t: 'Tính năng nào cần iOS mấy', s: 'Phiên bản', g: 't', d: [`
SwiftData có từ iOS 17, và gần như năm nào Apple cũng thêm tính năng. Khoá này viết theo **Xcode 27**. Nếu app của bạn còn chạy trên iOS cũ hơn, bảng dưới đây cho biết những phần nào phải bọc trong «if #available».`, table('Từ bản|Có thêm', [
        ['iOS 17, macOS 14', 'Những phần chính như «@Model», «@Query», quan hệ, chuyển đổi dữ liệu', 2, 'model-1'],
        ['iOS 18, macOS 15', '«#Index», «#Unique»', 15, 'duy-nhat-2'],
        ['', 'Lịch sử thay đổi', 22, 'lich-su-1'],
        ['', 'Kho tự viết («DataStore»)', 26, 'kho-rieng-2'],
        ['iOS 26, macOS 26', 'Kế thừa giữa các model', 16, 'ke-thua-1'],
        ['iOS 27, macOS 27', 'Chia mục trong «@Query»', 9, 'query-dong-3'],
        ['', 'Lọc thẳng theo enum, thuộc tính «.codable»', 14, 'kieu-luu-2'],
        ['', '«ResultsObserver», «HistoryObserver»', 23, 'theo-doi-1']]), apple('documentation/updates/swiftdata', 'SwiftData updates')] }],
  quiz: []
},
{
  id: 'vi-sao', name: 'Vì sao cần SwiftData', sum: 'Vì sao dữ liệu mất khi tắt app, SwiftData giữ nó lại bằng cách nào, và khi nào nên chọn cách lưu khác.',
  steps: [
    { t: 'Tắt app là mất dữ liệu', s: 'Mất dữ liệu', g: 'v', d: [`
Các biến trong app nằm ở **bộ nhớ** (RAM). Khi app tắt, hệ điều hành thu hồi phần bộ nhớ đó, nên lần mở sau mọi biến lại bắt đầu từ giá trị ban đầu. Muốn dữ liệu còn lại thì phải ghi nó xuống **đĩa**.

~ Nhẩm trong đầu xem khách nào đang giữ cuốn nào thì nhanh, nhưng ngủ một giấc là quên. Muốn chắc thì phải ghi ra sổ.

Bạn có thể tự ghi ra một tệp, nhưng rồi sẽ phải tự lo rất nhiều việc: tìm nhanh trong hàng nghìn mục, sửa một mục mà không phải ghi lại cả tệp, và vẫn đọc được tệp cũ khi app lên phiên bản mới. SwiftData làm sẵn những việc này.`],
      v: ['tabs', { title: 'Khách vừa thuê ba cuốn', tabs: [
        { name: 'Đang mở', s: { ram: ['Conan', 'Shin', 'Doraemon'], disk: ['Conan', 'Shin', 'Doraemon'] }, n: 'App đang chạy, bên nào cũng có đủ ba cuốn.' },
        { name: 'Tắt app', s: { ram: [], disk: ['Conan', 'Shin', 'Doraemon'] }, n: 'Bộ nhớ đã bị thu hồi, còn dữ liệu trên đĩa vẫn nguyên.' },
        { name: 'Mở lại', s: { ram: ['Conan', 'Shin', 'Doraemon'], disk: ['Conan', 'Shin', 'Doraemon'], read: 1 }, n: 'App đọc dữ liệu từ đĩa lên. Nếu trước đó không lưu xuống đĩa thì lúc này danh sách trống trơn.' }] }] },
    { t: 'Dữ liệu đi từ code xuống đĩa thế nào', s: 'Đường đi của dữ liệu', g: 'k', d: [`
Khi bạn thêm một cuốn truyện, dữ liệu đi qua ba nơi:

- **Model** là object trong code, chẳng hạn «Comic(title: "Conan")».
- **Context** giữ những object đang dùng và ghi nhận mọi thay đổi trên chúng. Tới đây mọi chuyện vẫn chỉ nằm trong bộ nhớ.
- **Container** quản lý tệp dữ liệu trên đĩa. Khi bạn gọi «context.save()», các thay đổi mới được ghi xuống tệp đó.

Theo chiều ngược lại, **«@Query»** đọc dữ liệu qua context để đưa lên màn hình, và cập nhật màn hình mỗi khi dữ liệu đổi.

SwiftData không ghi thẳng xuống đĩa vì hai lý do. Đĩa chậm hơn bộ nhớ rất nhiều, nên nếu cứ gõ một chữ lại ghi một lần thì app sẽ giật. Ngoài ra, một việc thường gồm vài thay đổi phải **cùng thành công hoặc cùng bỏ**, như vừa tạo phiếu thuê vừa bớt một cuốn trên kệ. Gom chúng ở context rồi ghi một lần thì giải quyết được cả hai.

~ Khách chọn truyện, đổi cuốn này lấy cuốn kia, bạn cứ để hết trên mặt quầy. Khách chốt xong bạn mới ghi một lần vào sổ.`],
      v: ['tabs', { title: 'Theo một cuốn truyện mới', tabs: [
        { name: '1. Tạo object', s: { at: 0 }, n: '«Comic(title: "Conan")» tạo một object như mọi class khác. SwiftData chưa biết gì về nó.' },
        { name: '2. insert', s: { at: 1 }, n: 'Từ lúc gọi «context.insert(comic)», context bắt đầu theo dõi cuốn này.' },
        { name: '3. save', s: { at: 2 }, n: '«context.save()» ghi cuốn này xuống tệp dữ liệu. Từ giờ tắt app cũng không mất.' },
        { name: '4. Lên màn hình', s: { at: 3 }, n: '«@Query» thấy có cuốn mới và vẽ lại danh sách.' }] }] },
    { t: 'Khi nào dùng SwiftData, khi nào không', s: 'Chọn cách lưu', g: 'q', d: [`
SwiftData hợp với dữ liệu gồm **nhiều mục cùng loại mà bạn cần tìm, lọc và sửa**, như ghi chú, đơn hàng, bài tập hay công thức nấu ăn. Còn vài lựa chọn nhỏ hoặc một mật khẩu thì có nơi lưu khác hợp hơn.

Có một cách thử nhanh là tự hỏi xem mình có bao giờ muốn viết “lấy những mục mà…” hay không. Nếu có thì bạn cần một cơ sở dữ liệu. Nếu lúc nào cũng đọc hết rồi ghi hết thì một tệp là đủ.

Các câu hỏi bên cạnh sẽ giúp bạn chọn cho từng loại dữ liệu trong app của mình.`, apple('documentation/swiftdata', 'SwiftData', 'videos/play/wwdc2026/275/', 'WWDC26: Add persistence with SwiftData')],
      v: ['decide', { title: 'Lưu ở đâu?', nodes: {
        start: { q: 'Đây có phải mật khẩu, token hay thông tin bí mật không?', y: 'key', n: 'small' },
        key: { r: 'Keychain', d: 'Keychain được hệ điều hành mã hoá riêng. Bạn đừng để những thông tin đó trong SwiftData hay UserDefaults.' },
        small: { q: 'Đây có phải chỉ là vài lựa chọn nhỏ, như bật giao diện tối không?', y: 'ud', n: 'file' },
        ud: { r: 'UserDefaults', d: 'Mỗi giá trị được lưu theo một cái tên, và SwiftUI có sẵn «@AppStorage» để dùng.' },
        file: { q: 'Đây có phải tệp người dùng tự mở và gửi cho nhau, như ảnh hay văn bản không?', y: 'doc', n: 'many' },
        doc: { r: 'Tệp riêng', d: 'Bạn lưu thành tệp bình thường. App kiểu tài liệu cũng dùng được SwiftData bên trong tệp đó, xem chương 26.' },
        many: { q: 'Có nhiều mục cùng loại, cần tìm hay sắp xếp không?', y: 'sd', n: 'json' },
        sd: { r: 'SwiftData', d: 'Đây đúng là việc của SwiftData. Nếu app đã dùng Core Data lâu năm thì bạn xem thêm chương 28.' },
        json: { r: 'Một tệp JSON', d: 'Chỉ cần «Codable» và vài dòng code.' } } }] }],
  quiz: [
    { q: 'Vì sao danh sách trong «@State» mất khi tắt app?', a: ['SwiftUI tự xoá nó khi app đóng', 'Nó chỉ nằm trong bộ nhớ', '«@State» chỉ giữ được một giá trị'], c: 1, w: 'Khi app tắt, hệ điều hành thu hồi phần bộ nhớ của nó.' },
    { q: 'Bạn vừa gọi «context.insert(comic)» thì app bị tắt đột ngột. Mở lại có còn cuốn đó không?', a: ['Còn, vì «insert» đã ghi xuống tệp', 'Không, vì nó chưa được «save()»', 'Còn, nhưng chỉ có tên, thiếu giá'], c: 1, w: '«insert» chỉ báo cho context biết. Phải tới «save()» thì dữ liệu mới nằm trên đĩa.' },
    { q: 'Token đăng nhập nên để ở đâu?', a: ['SwiftData', 'UserDefaults', 'Keychain'], c: 2, w: 'Keychain được hệ điều hành mã hoá riêng, dành cho những thông tin bí mật.' },
    { q: 'App nhật ký có 2.000 bài, cần tìm theo chữ và lọc theo tháng. Nếu lưu cả mảng vào một tệp JSON thì gặp vấn đề gì?', a: ['JSON không lưu được ngày tháng nên không lọc theo tháng được', 'Sửa một bài phải ghi lại cả tệp, còn tìm thì phải đọc hết', 'Một tệp JSON chỉ chứa được tối đa 1.000 mục'], c: 1, w: 'Khi có ít bài thì không sao, nhưng càng nhiều bài thì việc đọc hết rồi ghi hết càng chậm.' }]
},
{
  id: 'model', name: '@Model', sum: 'Biến một class thành dữ liệu lưu được, và biết thuộc tính nào sẽ được lưu.',
  steps: [
    { t: 'Đặt @Model trước class', s: '@Model', g: 'k', d: [`
Để lưu được object của một class, bạn thêm «@Model» vào trước class đó. SwiftData đọc các thuộc tính trong class để biết phải lưu những gì, nên bạn không phải viết thêm bản mô tả nào khác.`, swift({ run: 'Conan 5' })`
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
SwiftData đòi hỏi ba điều:

- Phải là **class**, không dùng được struct.
- Phải tự viết «init», kể cả khi mọi thuộc tính đã có sẵn giá trị.
- Thuộc tính được lưu phải khai báo bằng «var». Viết «let» thì không biên dịch được, vì macro cần thay phần đọc và ghi của thuộc tính đó, mà hằng thì không có phần ghi.

Struct không dùng được là vì mỗi lần gán hay truyền đi, nó bị chép thành một bản mới. Khi bạn viết «comic.price = 7», SwiftData phải biết **đúng dòng nào** trong tệp cần sửa, mà một bản chép thì không còn dính gì tới dòng đó nữa.`, swift({ title: 'Struct thì không được', bad: 'cannot be applied to struct type' })`
@Model
struct Comic {
    var title: String
}`] },
    { t: 'Thuộc tính nào được lưu', s: 'Thuộc tính được lưu', g: 'c', d: [`
Không phải thuộc tính nào cũng đáng ghi xuống đĩa. Một ô có đang được chọn hay không thì tắt app là hết ý nghĩa, còn tổng tiền thì lúc nào tính lại cũng được.

Mặc định, mọi **stored property** (thuộc tính có giá trị của riêng nó) đều được lưu. Có hai loại không được lưu:

- **Computed property**, vì giá trị được tính lại mỗi lần đọc nên không có gì để lưu.
- Thuộc tính có «@Transient», tức là bạn chủ động bảo SwiftData bỏ qua. Nó phải có giá trị mặc định, vì khi đọc object từ đĩa lên, SwiftData cần một giá trị để gán vào.`, swift({ run: 'Conan 3 false\nConan 0 true' })`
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

// một context khác đọc lại từ dữ liệu đã lưu
let other = ModelContext(context.container)
let again = try other.fetch(FetchDescriptor<Comic>())[0]
again.stock = 0
print(again.title, again.views, again.isOut)`, `
Ở dòng in thứ hai, «views» trở về 0, vì số 3 chưa bao giờ được ghi xuống. Còn «isOut» vẫn đúng, vì nó được tính lại từ «stock».`],
      v: ['sorter', { title: 'Có được ghi xuống đĩa không?', ask: 'Thuộc tính này trong một @Model có được lưu không?', yes: 'Được lưu', no: 'Không lưu', items: [
        { code: 'var price: Int', yes: true, why: 'Đây là stored property bình thường.' },
        { code: 'var total: Int { price * days }', yes: false, why: 'Đây là computed property, được tính lại mỗi lần đọc.' },
        { code: 'var returnedAt: Date?', yes: true, why: 'Optional vẫn lưu được. Khi là «nil» thì ô đó để trống.' },
        { code: '@Transient var isSelected = false', yes: false, why: 'Có «@Transient» thì giá trị chỉ nằm trong bộ nhớ.' },
        { code: 'var stock = 1', yes: true, why: 'Có giá trị mặc định thì nó vẫn là stored property.' }] }] },
    { t: 'Macro @Model viết thêm gì', s: 'Bên trong @Model', g: 'c', d: [`
Bạn viết «comic.price = 7» như gán một biến bình thường, vậy mà màn hình tự đổi và SwiftData cũng biết để ghi. Được như vậy là vì «@Model» là một **macro**, nó viết thêm code vào class của bạn lúc biên dịch. Với «price», phần được viết thêm gần như thế này:`, swift({ title: 'Do macro viết ra, đã lược bớt', skip: 'Code do macro sinh ra' })`
var price: Int {
    get {
        _$observationRegistrar.access(self, keyPath: \.price)
        return self.getValue(forKey: \.price)
    }
    set {
        _$observationRegistrar.withMutation(
            of: self, keyPath: \.price) {
            self.setValue(forKey: \.price, to: newValue)
        }
    }
}`, `
Từ đây bạn hiểu được hai chuyện:

- Giá trị của «price» do SwiftData giữ. Lần gán nào cũng đi qua «setValue», nên context biết object nào vừa đổi và đổi thuộc tính nào.
- «access» và «withMutation» là cách «@Observable» báo cho SwiftUI. Vì vậy View nào đọc «price» sẽ tự vẽ lại khi «price» đổi, bạn không phải thêm gì.

Muốn xem đủ phần code này, bạn bấm chuột phải vào «@Model» trong Xcode rồi chọn **Expand Macro**.

! Vì macro đã thay «price» bằng phần đọc và ghi của riêng nó, «didSet» và «willSet» bạn viết trên thuộc tính đó sẽ **không bao giờ chạy**, mà cũng không có lỗi nào báo:`, swift({ title: 'didSet không được gọi', run: 'Giá: 7' })`
@Model
final class Comic {
    var price: Int {
        didSet { print("vừa đổi giá") }
    }
    init(price: Int) { self.price = price }
}
let comic = Comic(price: 5)
comic.price = 7
print("Giá:", comic.price)`, `
Khi cần làm thêm một việc mỗi lần đổi giá, bạn viết một hàm như «func changePrice(to:)» rồi luôn đổi giá qua hàm đó, hoặc theo dõi từ bên ngoài như ở chương 23. Tương tự, «lazy var» cũng không dùng được trong «@Model», nhưng lần này trình biên dịch có báo lỗi.`, apple('documentation/swiftdata/preserving-your-apps-model-data-across-launches', 'Preserving your app’s model data across launches', 'documentation/swiftdata/transient()', 'Transient()')] },
    { t: 'Mỗi object có một mã riêng', s: 'persistentModelID', g: 'k', d: [`
Hai cuốn truyện có thể trùng tên, nên SwiftData không dựa vào tên để phân biệt. Nó cấp cho mỗi object một mã, đọc được qua «persistentModelID». Mã này gắn với đúng một dòng trong kho, nên cầm mã thì lúc nào cũng tìm lại được đúng cuốn đó, kể cả từ một context khác hay sau khi mở lại app.

Lúc vừa «insert», mã chỉ là **tạm**, vì trong kho chưa có dòng nào cho cuốn đó. Lưu xong thì object mới có mã chính thức:`, swift({ run: 'mã tạm: true\nmã tạm: false\nConan' })`
let context = try openShop(Comic.self)
let comic = Comic(title: "Conan", price: 5)
context.insert(comic)
print("mã tạm:", comic.persistentModelID.isTemporary)
try context.save()
print("mã tạm:", comic.persistentModelID.isTemporary)

// chỉ cầm mã, vẫn tìm lại được đúng cuốn
let id = comic.persistentModelID
let other = ModelContext(context.container)
let same = other.model(for: id) as? Comic
print(same?.title ?? "không thấy")`, `
~ Truyện mới về được dán số tạm. Ghi vào sổ xong, nó mới có mã chính thức và mã đó không đổi nữa.

Bạn sẽ gặp lại mã này ở nhiều nơi. «List» và «ForEach» dùng nó để phân biệt các dòng, còn ở chương 17, khi hai phần của app chạy song song, chúng gửi mã cho nhau chứ không gửi object.

! Đừng giữ lại mã tạm, vì lưu xong thì mã đã khác. Khi cần gửi mã đi nơi khác, bạn hãy «save()» trước.`] }],
  quiz: [
    { q: 'Vì sao «@Model» đòi class?', a: ['Class chạy nhanh hơn struct khi ghi xuống đĩa', 'Cần một bản gốc để theo dõi thay đổi', 'Struct không có «init» để đọc từ đĩa lên'], c: 1, w: 'Khi mọi nơi cùng dùng một object thì sửa ở đâu cũng thấy, và SwiftData biết object nào vừa đổi.' },
    { q: 'Khai báo «@Transient var isOpen = false» thì chuyện gì xảy ra?', a: ['Được lưu cùng model như thường', 'Không lưu, đọc lên lại là «false»', 'Lỗi biên dịch, vì thiếu kiểu dữ liệu'], c: 1, w: 'Giá trị này chỉ nằm trong bộ nhớ, nên khi đọc từ đĩa lên nó trở về giá trị mặc định.' },
    { q: 'Bạn «insert» một cuốn rồi lấy ngay «persistentModelID» cất vào một biến. Sau khi «save()», dùng mã đó để tìm lại thì không thấy. Vì sao?', a: ['Mã chỉ dùng được một lần rồi hết hạn', 'Mã lấy trước khi lưu chỉ là mã tạm', 'Phải đổi mã thành chuỗi rồi mới cất được'], c: 1, w: 'Lưu xong thì mã đã khác. Mã chính thức chỉ có sau khi dòng đó được ghi vào kho, nên bạn «save()» trước rồi mới lấy mã.' },
    { q: 'Bạn thêm «didSet { print("đổi giá") }» vào «price» của một «@Model», gán giá mới mà không thấy in gì. Vì sao?', a: ['«print» không chạy được trong «@Model»', 'Macro đã thay thuộc tính nên «didSet» không được gọi', '«didSet» chỉ chạy khi thuộc tính là optional'], c: 1, w: 'Macro viết lại phần đọc và ghi của «price», trong đó không có lời gọi «didSet». Bạn đưa việc cần làm vào một hàm, rồi gọi hàm đó mỗi khi đổi giá.' }]
},
{
  id: 'container', name: 'ModelContainer', sum: 'Mở kho dữ liệu, biết nó nằm ở đâu và chứa gì, gắn vào app và xử lý khi mở lỗi.',
  steps: [
    { t: 'Container mở và giữ tệp dữ liệu', s: 'ModelContainer', g: 'k', d: [`
**ModelContainer** là object mở tệp dữ liệu trên đĩa. Để tạo nó, bạn cho biết hai điều: cần lưu những model nào (gọi là **schema**) và lưu ở đâu (gọi là **cấu hình**, kiểu «ModelConfiguration»).

Tạo container là việc nặng, vì nó phải mở tệp, so cấu trúc trong tệp với class của bạn, có khi còn phải chuyển đổi dữ liệu cũ. Vì vậy cả app chỉ tạo **một lần** rồi dùng chung. Context thì nhẹ, cần bao nhiêu bạn cứ tạo bấy nhiêu.

Từ giờ khoá sẽ gọi tệp dữ liệu này là **kho** (tiếng Anh là “store”). Đoạn code bên cạnh mở kho hai lần, giống như app được tắt rồi mở lại. Lần thứ hai bạn vẫn thấy cuốn truyện, vì nó đã nằm trong tệp.`],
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
        { l: [1], s: { file: 'trống' }, n: 'Chọn đường dẫn cho kho. «newStore» là hàm phụ của khoá, trả về một đường dẫn chưa có tệp nào.' },
        { l: [3, 4, 5], s: { file: 'trống', open: 1 }, n: 'Mở kho lần đầu. Chưa có tệp thì SwiftData tạo tệp mới, có sẵn chỗ cho «Comic».' },
        { l: [6], s: { file: 'trống', open: 1, desk: 'Conan' }, n: 'Cuốn này mới chỉ nằm trong bộ nhớ.' },
        { l: [7], s: { file: 'Conan', open: 1, desk: 'Conan' }, n: '«save()» ghi xuống tệp.' },
        { l: [8, 9, 10], s: { file: 'Conan' }, o: 'Lần 1: 1', n: 'Ra khỏi khối «do», container thứ nhất biến mất nhưng tệp thì còn.' },
        { l: [11, 12, 13], s: { file: 'Conan', open: 2 }, n: 'Mở lại đúng tệp đó.' },
        { l: [14, 15], s: { file: 'Conan', open: 2, desk: 'Conan' }, o: 'Lần 2: Conan', n: 'Dữ liệu được đọc lên từ tệp.' }] }] },
    { t: 'Tệp dữ liệu nằm ở đâu', s: 'Vị trí tệp', g: 't', d: [`
Nếu bạn không chỉ định gì, SwiftData đặt tệp «default.store» vào thư mục «Application Support» của app. Đây là nơi dành cho dữ liệu app tự quản lý, người dùng không nhìn thấy trong ứng dụng Tệp. Thư mục này có trong bản sao lưu của iPhone, nên khi người dùng khôi phục sang máy mới thì dữ liệu của app cũng theo về.`, swift({ run: 'Application Support/default.store' })`
let url = ModelConfiguration().url
let folder = url.deletingLastPathComponent().lastPathComponent
print("\(folder)/\(url.lastPathComponent)")`, `
Khi cần khác đi, bạn truyền thêm lựa chọn cho «ModelConfiguration»:

<ul><li><code>isStoredInMemoryOnly: true</code> giữ kho trong bộ nhớ, dùng cho test và preview.</li><li><code>url:</code> đặt kho vào đúng tệp bạn chọn.</li><li><code>allowsSave: false</code> mở kho ở chế độ chỉ đọc.</li><li><code>groupContainer:</code> đặt kho vào nơi app và widget cùng đọc được, xem <a href="#widget-1">chương 24</a>.</li><li><code>cloudKitDatabase:</code> bật hoặc tắt đồng bộ iCloud, xem <a href="#icloud-1">chương 25</a>.</li></ul>

Bên cạnh «default.store» còn có hai tệp đuôi «-wal» và «-shm». Thay đổi mới được ghi vào tệp «-wal» trước, rồi thỉnh thoảng mới gộp vào tệp chính, nên dữ liệu vừa lưu có thể vẫn đang nằm ở đó. Vì vậy khi sao chép hay xoá, bạn phải làm với cả ba tệp.`] },
    { t: 'Bên trong tệp có gì', s: 'Bảng, dòng và cột', g: 'c', d: [`
Kho là một tệp cơ sở dữ liệu **SQLite**, và bên trong nó giống như một tệp bảng tính. Mỗi model là một **bảng**, mỗi thuộc tính là một **cột**, còn mỗi object là một **dòng**.

Khi bạn «save()», SwiftData dịch những gì đã thay đổi thành câu lệnh SQL, ngôn ngữ mà SQLite hiểu. Bạn bấm các nút bên cạnh để xem mỗi việc trong code thành lệnh nào.

Khoá này không bắt bạn viết SQL ở bất cứ đâu. Nhưng nếu nhớ được hình ảnh cái bảng, bạn sẽ thấy nhiều chuyện về sau rất dễ hiểu:

- Tìm và lọc là chọn ra vài dòng của bảng, nên điều kiện phải là điều SQLite hiểu được (chương 6).
- Quan hệ giữa hai model là một cột giữ số của dòng bên kia (chương 12).
- Thêm một thuộc tính là thêm một cột, nên những dòng đã có cũng cần giá trị cho cột đó (chương 20).`],
      v: ['tabs', { title: 'Bảng Comic trong kho', tabs: [
        { name: 'Thêm hai cuốn', s: { rows: [['1', 'Conan', '5'], ['2', 'Dora', '3']] }, o: 'INSERT INTO ZCOMIC …\nINSERT INTO ZCOMIC …', n: '«insert» hai cuốn rồi «save()». Mỗi cuốn thành một dòng, và SQLite đánh số cho dòng đó.' },
        { name: 'Sửa giá', s: { rows: [['1', 'Conan', '7'], ['2', 'Dora', '3']], hot: 1 }, o: 'UPDATE ZCOMIC SET ZPRICE = 7\nWHERE Z_PK = 1', n: '«conan.price = 7» rồi «save()». Chỉ một ô của dòng số 1 bị đổi.' },
        { name: 'Xoá một cuốn', s: { rows: [['1', 'Conan', '7']] }, o: 'DELETE FROM ZCOMIC\nWHERE Z_PK = 2', n: '«context.delete(dora)» rồi «save()». Dòng số 2 biến mất khỏi bảng.' }] }] },
    { t: 'Gắn container vào app', s: '.modelContainer', g: 'm', d: [`
Màn hình nào cũng cần tới dữ liệu, mà truyền container qua từng View thì rất rối. SwiftUI giải quyết việc này bằng environment. Bạn gắn «.modelContainer(for:)» một lần vào «WindowGroup», rồi mọi màn hình bên trong đều lấy ra dùng được.`, swift({ title: 'Tệp có @main', lib: 1 })`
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
- «@Environment(\\.modelContext)» lấy ra context chính của container. Mọi màn hình nhận cùng một context, nên màn này vừa thêm là màn kia thấy ngay.
- Khi có nhiều model, bạn truyền một mảng như «for: [Comic.self, Customer.self]». Model nào có quan hệ với chúng thì SwiftData tự tìm ra, bạn không cần ghi.

! Nếu quên «.modelContainer», app vẫn chạy như thường, với một kho tạm không biết model nào của bạn. Khi đó đọc ra luôn trống, còn thêm gì vào cũng mất mà không có lỗi nào báo. Gặp danh sách trống trơn thì hãy kiểm tra dòng này trước.`] },
    { t: 'Tự tạo container để xử lý lỗi', s: 'Khi mở kho bị lỗi', g: 'm', d: [`
Nếu «.modelContainer(for:)» không mở được kho thì app dừng ngay, người dùng chỉ thấy app vừa mở đã tắt. Muốn app vẫn lên màn hình và nói rõ chuyện gì đang xảy ra, bạn tự tạo container rồi mới gắn vào.`, swift({ title: 'Tệp có @main', lib: 1 })`
@main
struct ComicShopApp: App {
    @State private var store = Result {
        try ModelContainer(for: Comic.self)
    }
    var body: some Scene {
        WindowGroup {
            switch store {
            case .success(let container):
                Text("Tiệm truyện")
                    .modelContainer(container)
            case .failure(let error):
                ContentUnavailableView(
                    "Chưa mở được dữ liệu",
                    systemImage: "externaldrive",
                    description: Text(error.localizedDescription))
            }
        }
    }
}`, `
Nhiều ví dụ trên mạng gọi «fatalError» khi gặp lỗi này. Cách đó chỉ hợp lúc bạn đang viết app, vì nó làm app dừng y như khi không xử lý gì.

Lỗi hay gặp nhất ở đây là **đổi model mà dữ liệu cũ không chuyển đổi được**, chương 20 sẽ nói kỹ. Khi app đã phát hành, bạn đừng xoá tệp kho để “sửa” lỗi, vì trong đó là dữ liệu của người dùng. Cứ để nguyên tệp rồi phát hành bản sửa, dữ liệu sẽ mở lại được.`, apple('documentation/swiftdata/modelcontainer', 'ModelContainer', 'documentation/swiftdata/modelconfiguration', 'ModelConfiguration')] },
    { t: 'Nạp sẵn dữ liệu lần đầu mở app', s: 'Dữ liệu ban đầu', g: 'm', d: [`
Nhiều app cần có sẵn vài mục ngay từ lần mở đầu tiên, như danh mục mặc định hay một cuốn truyện mẫu. Bạn đếm xem kho có đang trống không, trống thì mới thêm:`, swift({ run: '3' })`
@MainActor
func seedIfNeeded(_ context: ModelContext) throws {
    let count = try context.fetchCount(FetchDescriptor<Comic>())
    guard count == 0 else { return }
    for title in ["Conan", "Doraemon", "Shin"] {
        context.insert(Comic(title: title, price: 3))
    }
    try context.save()
}
let context = try openShop(Comic.self)
try seedIfNeeded(context)
try seedIfNeeded(context)   // lần này không thêm gì
print(try context.fetchCount(FetchDescriptor<Comic>()))`, `
Trong app, bạn gọi hàm này ngay khi kho vừa mở xong:`, swift({ title: 'Tệp có @main', lib: 1 })`
@main
struct ComicShopApp: App {
    var body: some Scene {
        WindowGroup { Text("Tiệm truyện") }
            .modelContainer(for: Comic.self) { result in
                if case .success(let container) = result {
                    try? seed(container.mainContext)
                }
            }
    }
    private func seed(_ context: ModelContext) throws {
        // như hàm seedIfNeeded ở trên
    }
}`, `
! Cách này dựa vào việc kho đang trống, nên nếu người dùng xoá hết truyện thì lần mở sau dữ liệu mẫu lại hiện ra. Muốn tránh, bạn ghi thêm một dấu “đã nạp” vào UserDefaults rồi kiểm tra dấu đó.

Nếu có sẵn hàng nghìn dòng, như một cuốn từ điển, thì nạp lúc mở app sẽ lâu. Khi đó bạn tạo trước một tệp kho rồi đóng gói cùng app. Dữ liệu chỉ để tra cứu thì mở thẳng tệp đó với «allowsSave: false». Còn nếu người dùng được sửa, app phải chép tệp vào «Application Support» ở lần mở đầu tiên, vì những gì nằm trong gói cài đặt đều không ghi được.`] }],
  quiz: [
    { q: 'Viết test thì nên dùng cấu hình nào?', a: ['«allowsSave: false» để không ai ghi vào', '«isStoredInMemoryOnly: true»', '«ModelConfiguration()» như trong app thật'], c: 1, w: 'Mỗi test có một kho mới tinh trong bộ nhớ và không đụng tới dữ liệu thật.' },
    { q: 'Bạn chép riêng tệp «default.store» từ điện thoại ra máy để xem thì thấy thiếu những cuốn vừa thêm. Vì sao?', a: ['SwiftData chỉ ghi xuống đĩa mỗi ngày một lần', 'Thay đổi mới còn nằm trong tệp «-wal»', 'Tệp kho bị mã hoá nên máy tính đọc không đủ'], c: 1, w: 'SQLite ghi thay đổi mới vào tệp «-wal» trước rồi mới gộp vào tệp chính, nên phải chép cả ba tệp.' },
    { q: 'Bản cập nhật vừa phát hành mở kho bị lỗi trên máy vài người dùng. Cách xử lý nào hợp lý nhất?', a: ['Xoá tệp kho rồi tạo kho mới để app chạy lại được ngay', 'Báo cho người dùng, giữ nguyên tệp và ra bản sửa', 'Gọi «fatalError» để người dùng mở lại app lần nữa'], c: 1, w: 'Tệp còn thì dữ liệu còn. Xoá đi là mất hẳn, còn «fatalError» thì mở lại vẫn gặp đúng lỗi đó.' },
    { q: 'Màn hình nào cũng viết «try ModelContainer(for: Comic.self)» rồi dùng. Điều gì đáng lo?', a: ['Không có gì đáng lo, vì mọi màn hình cùng mở một tệp', 'Các màn hình không thấy thay đổi chưa lưu của nhau', 'Container thứ hai mở ra sẽ luôn là một kho trống'], c: 1, w: 'Tệp bị mở nhiều lần, và mỗi màn hình có một context riêng. Cả app chỉ nên có một container, gắn ở «WindowGroup», để các màn hình dùng chung context chính của nó.' }]
},
{
  id: 'context', name: 'ModelContext', sum: 'Thêm, sửa, xoá, và lúc nào thì thay đổi thật sự được ghi xuống đĩa.',
  steps: [
    { t: 'Context giữ những thay đổi chưa lưu', s: 'ModelContext', g: 'k', d: [`
**ModelContext** là nơi bạn làm việc với dữ liệu. Khi bạn «insert», sửa hay «delete», thay đổi mới chỉ nằm trong context, tức là trong bộ nhớ. Tới lúc gọi «save()» thì tất cả mới được ghi xuống kho, trong một lần.

- «hasChanges» cho biết còn thay đổi nào chưa lưu không. Muốn biết rõ là những object nào, bạn đọc «insertedModelsArray», «changedModelsArray» và «deletedModelsArray».
- «rollback()» bỏ hết những thay đổi chưa lưu.

«save()» hoạt động theo kiểu **tất cả hoặc không gì cả**. Nếu có mười thay đổi mà một trong số đó không hợp lệ, cả mười đều không được ghi, nên dữ liệu trong kho không bao giờ ở trạng thái làm dở.

~ Bạn bày truyện ra mặt quầy, xếp lại, gạch bỏ thoải mái. Chừng nào chưa ghi vào sổ thì chưa có gì thật sự thay đổi.

Bạn hãy bấm thử các nút, rồi tắt app khi còn thay đổi chưa lưu để xem mất những gì.`],
      v: ['desk', { title: 'Thêm, sửa, xoá rồi lưu', ops: ['add', 'edit', 'del', 'save', 'undo', 'quit'] }] },
    { t: 'Sửa bằng cách gán giá trị mới', s: 'Sửa dữ liệu', g: 'c', d: [`
SwiftData không có hàm “update”. Muốn sửa một model đang nằm trong context, bạn chỉ cần **gán giá trị mới** cho thuộc tính. Context tự ghi nhận object nào vừa đổi, và tới lúc «save()» thì chỉ ghi lại những dòng đó.

Một container có thể có nhiều context, mỗi context giữ một bản riêng của dữ liệu. Thay đổi ở context này chỉ tới được context kia **sau khi lưu**. Đoạn code bên cạnh cho hai context cùng đọc một cuốn truyện.

~ Hai nhân viên đứng hai quầy, mỗi người một tờ nháp. Người này chỉ biết người kia đổi giá sau khi giá mới được ghi vào sổ chung.`],
      v: ['trace', { title: 'Hai context cùng đọc một cuốn', code: swift({ run: 'true\nB thấy: 5\nB thấy: 7' })`
let a = try openShop(Comic.self)
let conan = Comic(title: "Conan", price: 5)
a.insert(conan)
try a.save()

conan.price = 7
print(a.hasChanges)

let b = ModelContext(a.container)
let first = try b.fetch(FetchDescriptor<Comic>())[0].price
print("B thấy:", first)

try a.save()
let second = try b.fetch(FetchDescriptor<Comic>())[0].price
print("B thấy:", second)`, frames: [
        { l: [1, 2, 3, 4], s: { a: 5, disk: 5 }, n: 'Context A thêm cuốn «Conan» giá 5 và đã lưu.' },
        { l: [6, 7], s: { a: 7, disk: 5 }, o: 'true', n: 'Gán giá mới thì «hasChanges» thành «true», còn trong kho vẫn là 5.' },
        { l: [9, 10, 11], s: { a: 7, disk: 5, b: 5 }, o: 'B thấy: 5', n: 'Context B đọc từ kho nên chỉ thấy giá cũ.' },
        { l: [13], s: { a: 7, disk: 7, b: 5 }, n: 'A lưu, và giá trong kho giờ là 7.' },
        { l: [14, 15], s: { a: 7, disk: 7, b: 7 }, o: 'B thấy: 7', n: 'B đọc lại thì thấy giá mới.' }] }] },
    { t: 'Xoá, và bỏ thay đổi chưa lưu', s: 'delete, rollback', g: 'm', d: [`
«delete» chỉ đánh dấu object sẽ bị xoá, tới «save()» thì dòng đó mới mất khỏi kho. Trước lúc đó bạn vẫn «rollback()» được.`, swift({ run: 'Còn 4\nCòn 5\nCòn 2' })`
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
context.rollback()
print(try left(context))`, `
«fillShelf» là hàm phụ, thêm sẵn năm cuốn vào kho để có dữ liệu mà thử. Khoá sẽ còn dùng nó nhiều.

Khi cần xoá hàng nghìn dòng, bạn dùng «delete(model:where:)» như ở cuối đoạn code. SwiftData xoá thẳng trong kho mà không đọc từng object lên, nên rất nhanh. Đổi lại, nó **không chờ «save()»**. Tài liệu viết là có chờ, nhưng dòng in cuối cùng cho thấy «rollback()» không lấy lại được cuốn nào. Vì vậy hãy kiểm tra kỹ điều kiện, nhất là khi bỏ «where» đi thì mọi dòng của loại đó đều bị xoá. Với model có quan hệ, lệnh này còn thêm một điều kiện nữa, bạn sẽ gặp ở chương 13.

! Xoá xong thì đừng dùng tiếp object đó nữa. Hãy đặt biến đang giữ nó về «nil», nhất là khi màn hình chi tiết của nó còn đang mở.`] },
    { t: 'Khi nào SwiftData tự lưu', s: 'Tự lưu (autosave)', g: 'c', d: [`
Context chính, tức là context mà các màn hình lấy bằng «@Environment(\\.modelContext)», có bật sẵn **autosave**. SwiftData tự lưu nó khi giao diện có sự kiện như app chuyển xuống nền, và một lúc sau khi dữ liệu đổi. Khi chạy thử thì “một lúc” ấy là gần 15 giây.

Context bạn tự tạo bằng «ModelContext(container)» thì khó đoán hơn. Tài liệu của Apple ghi rằng autosave của nó tắt sẵn, nhưng khi chạy thử trên iOS 27 và macOS 27, context nào được tạo trên **main thread**, luồng lo vẽ giao diện, vẫn bật sẵn và cũng tự ghi xuống sau chừng ấy thời gian:`, swift({ run: 'chính: true, tự tạo: true' })`
let container = try openShop(Comic.self).container
let mine = ModelContext(container)
print("chính: \(container.mainContext.autosaveEnabled),",
      "tự tạo: \(mine.autosaveEnabled)")`, `
Còn context được tạo ở nền thì **không** tự lưu, quên gọi «save()» là mất. Bạn sẽ gặp loại này ở chương 17.

Bạn không cần nhớ lúc nào bật, lúc nào tắt. Với context tự tạo, bạn cứ nói rõ ý mình ngay trong code:

- Dữ liệu cần giữ lại thì gọi «save()» ngay khi làm xong.
- Dữ liệu nháp, như những gì đang gõ dở trong một form có nút Huỷ, thì đặt «autosaveEnabled = false» để SwiftData không tự ghi xuống.

! Bấm nút Stop trong Xcode là tắt ngang app nên autosave không kịp chạy. Khi thử xem dữ liệu có được giữ lại không, bạn đưa app về màn hình chính trước rồi hãy tắt.`],
      v: ['desk', { title: 'Tắt app khi chưa lưu', ops: ['add', 'save', 'quit'], start: 'Thêm một cuốn rồi tắt app đột ngột. Sau đó thử lại, nhưng lưu trước khi tắt.' }] },
    { t: 'Khi nào nên tự gọi save()', s: 'Tự gọi save()', g: 'm', d: [`
Nhờ autosave, những thao tác lặt vặt như sửa ghi chú hay đổi số lượng thì bạn không phải lo việc lưu. Nhưng autosave có hai điểm yếu. Bạn không biết chính xác lúc nào nó chạy, và nó có thất bại thì cũng không ai báo cho bạn.

Vì vậy, kể cả với context chính, bạn vẫn nên **tự gọi** «save()» trong ba trường hợp:

- Người dùng vừa làm xong một việc quan trọng, như thanh toán hay bấm nút Lưu.
- Bạn cần biết **có lưu được không** để còn báo cho người dùng.
- Widget hoặc một context khác sắp đọc dữ liệu này.`, swift({ title: 'Lưu và báo lỗi', lib: 1 })`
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
«save()» hỏng thường là do máy hết dung lượng, hoặc do dữ liệu phạm một luật mà bạn đặt cho model. Khi đó các thay đổi vẫn còn nguyên trong context, nên người dùng dọn bớt máy hoặc sửa lại rồi bấm Lưu lần nữa là được.

~ Việc lặt vặt thì cuối ngày chủ tiệm chép sổ một thể cũng được. Còn khách vừa trả tiền thì phải ghi sổ ngay, và nếu bút hết mực thì phải nói cho khách biết.`] },
    { t: 'Gom nhiều thay đổi vào một lần lưu', s: 'transaction', g: 'm', d: [`
Cho thuê một cuốn là hai việc phải đi cùng nhau, vừa tạo phiếu **vừa** bớt một cuốn trên kệ. Nếu chỉ một trong hai được ghi xuống, số truyện trên kệ sẽ sai mà không ai biết sai từ lúc nào.

Bạn đặt cả hai vào trong khối «context.transaction { … }». Chạy hết khối thì context tự lưu một lần. Còn nếu có lỗi giữa khối thì **không có gì được ghi xuống**, và lỗi được ném ra ngoài để bạn xử lý.`, swift({ run: 'tồn 0, còn thay đổi: false\nHết truyện, còn thay đổi: true\nsố phiếu: 1' })`
struct OutOfStock: Error {}

func rent(_ comic: Comic, in context: ModelContext) throws {
    try context.transaction {
        context.insert(Rental(title: comic.title, days: 3))
        guard comic.stock > 0 else { throw OutOfStock() }
        comic.stock -= 1
    }
}

let context = try openShop(Comic.self, Rental.self)
let conan = Comic(title: "Conan", price: 5, stock: 1)
context.insert(conan)
try context.save()

try rent(conan, in: context)
print("tồn \(conan.stock),",
      "còn thay đổi: \(context.hasChanges)")
do {
    try rent(conan, in: context)
} catch {
    print("Hết truyện, còn thay đổi: \(context.hasChanges)")
    context.rollback()   // bỏ tờ phiếu tạo dở
}
let count = try context.fetchCount(FetchDescriptor<Rental>())
print("số phiếu: \(count)")`, `
Ở lần thuê thứ hai, tờ phiếu đã được tạo trước khi code phát hiện ra hết truyện. Kho vẫn đúng vì chưa có gì được ghi, nhưng tờ phiếu dở đó **còn nằm trong context**. Nếu bạn không gọi «rollback()», lần lưu tiếp theo sẽ ghi luôn nó xuống.

~ Bạn viết phiếu xong mới thấy kệ đã hết cuốn đó. Sổ chưa ghi gì nên chưa sai, nhưng phải xé tờ phiếu đi, kẻo lát nữa chép nhầm nó vào sổ.`, apple('documentation/swiftdata/modelcontext', 'ModelContext', 'documentation/swiftdata/adding-and-editing-persistent-data-in-your-app', 'Adding and editing persistent data in your app')] }],
  quiz: [
    { q: 'Muốn sửa giá một cuốn truyện thì gọi hàm gì?', a: ['«context.update(comic)» sau khi gán giá', 'Không gọi gì, chỉ gán «comic.price»', '«context.insert(comic)» thêm một lần nữa'], c: 1, w: 'Context tự theo dõi mọi model mà nó giữ, nên phép gán là đủ. Muốn xuống đĩa thì vẫn cần lưu.' },
    { q: 'Context A sửa giá mà chưa lưu. Context B đọc từ kho thì thấy gì?', a: ['Giá mới', 'Giá cũ', 'Lỗi'], c: 1, w: 'Thay đổi chỉ nằm trong bộ nhớ của A cho tới khi «save()».' },
    { q: 'Hàm nhập truyện chạy ở nền và tự tạo «ModelContext(container)» cho mình. Chạy không báo lỗi gì, mà mở lại app thì không thấy cuốn nào. Vì sao?', a: ['Dữ liệu chỉ được lưu khi có «@Query» đang hiện nó', 'Context tạo ở nền không tự lưu, mà hàm quên «save()»', 'Mỗi container chỉ cho một context, cái thứ hai bị bỏ qua'], c: 1, w: 'Autosave chỉ bật sẵn cho context tạo trên main thread. Với context tự tạo, bạn cứ tự gọi «save()» cho chắc.' },
    { q: 'Autosave đã bật, vậy lúc người dùng bấm “Thanh toán” có cần tự gọi «save()» không?', a: ['Không, vì autosave đã ghi ngay sau mỗi thay đổi', 'Có, để ghi ngay và biết được là có lỗi hay không', 'Có, vì autosave chỉ chạy một lần mỗi ngày'], c: 1, w: 'Bạn không biết chính xác autosave chạy lúc nào, và nó cũng không báo cho bạn khi thất bại.' },
    { q: 'Form sửa giá dùng một context riêng, tạo ngay trong màn hình. Người dùng gõ dở rồi bấm Huỷ, vậy mà giá trong kho đã đổi. Vì sao?', a: ['Nút Huỷ quên gọi «save()» trước khi đóng form', 'Context đó cũng tự lưu trong lúc người dùng gõ', 'Form nào cũng ghi thẳng vào kho, không qua context'], c: 1, w: 'Context chỉ dùng làm bản nháp thì bạn đặt «autosaveEnabled = false» ngay khi tạo.' }]
});
