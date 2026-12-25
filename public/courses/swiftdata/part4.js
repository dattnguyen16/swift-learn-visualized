part('Thiết kế dữ liệu',
{
  id: 'quan-he', name: 'Quan hệ', sum: 'Nối các model với nhau: một khách nhiều phiếu, một truyện nhiều thể loại.',
  steps: [
    { t: 'Một khách, nhiều phiếu', s: 'Một và nhiều', g: 'k', d: [`
Có thể ghi luôn tên khách vào từng phiếu thuê. Nhưng rồi An đổi số điện thoại, và bạn phải sửa hai chục tờ phiếu, sót một tờ là sai. Tốt hơn: phiếu chỉ **trỏ tới** An, thông tin của An nằm đúng một chỗ.

Muốn nối hai model, cho model này một thuộc tính **kiểu model kia**. Khách có nhiều phiếu thuê thì khách giữ một mảng, phiếu giữ một optional.`,
      swift({ run: 'An 2\nAn' })`
@Model
final class Customer {
    var name: String
    @Relationship(inverse: \Rental.customer)
    var rentals: [Rental] = []
    init(name: String) { self.name = name }
}

@Model
final class Rental {
    var title: String
    var customer: Customer?
    init(title: String) { self.title = title }
}

let context = try openShop(Customer.self, Rental.self)
let an = Customer(name: "An")
context.insert(an)
an.rentals.append(Rental(title: "Conan"))
an.rentals.append(Rental(title: "Shin"))
try context.save()
print(an.name, an.rentals.count)
print(an.rentals[0].customer?.name ?? "không ai")`, `
**inverse** nói rằng «rentals» và «customer» là **hai đầu của cùng một sợi dây**. Chỉ ghi ở **một** bên. Nhờ nó, thêm phiếu vào khách thì phiếu tự biết khách của mình.

~ Trên phiếu có tên An, trong sổ của An có tờ phiếu đó. Sửa một chỗ thì chỗ kia phải khớp.`],
      v: ['tabs', { title: 'Sửa một đầu dây', tabs: [
        { name: 'Chưa nối', s: { a: [], b: [] }, n: 'Phiếu «Conan» chưa có khách. An chưa có phiếu nào.' },
        { name: 'an.rentals.append(…)', s: { a: ['Conan'], b: ['Conan'] }, n: 'Thêm từ phía khách. «rental.customer» tự thành An.' },
        { name: 'rental.customer = binh', s: { a: [], b: ['Conan'], c: 1 }, n: 'Đổi từ phía phiếu. Phiếu tự rời khỏi mảng của An và sang mảng của Bình.' }] }] },
    { t: 'Đừng để thiếu inverse', s: 'Khi thiếu inverse', g: 'v', d: [`
Khi cả hai đầu đều đơn giản, SwiftData có thể tự đoán ra inverse. Nhưng nó không đoán được mọi trường hợp. Ở đây «customer» không phải optional, và hai đầu **không** được nối:`,
      swift({ title: 'Quên inverse', run: '0' })`
@Model
final class Customer {
    var name: String
    var rentals: [Rental] = []
    init(name: String) { self.name = name }
}

@Model
final class Rental {
    var title: String
    var customer: Customer
    init(title: String, customer: Customer) {
        self.title = title
        self.customer = customer
    }
}
let context = try openShop(Customer.self, Rental.self)
let an = Customer(name: "An")
context.insert(Rental(title: "Conan", customer: an))
try context.save()
print(an.rentals.count)`, `
Không có lỗi nào, chỉ có con số sai. Vậy nên hãy theo hai thói quen:

- Luôn ghi «@Relationship(inverse:)» ở một bên.
- Phía “một” để **optional**, vì sẽ có lúc bên kia bị xoá. iCloud cũng đòi điều này.`] },
    { t: 'Mảng quan hệ không có thứ tự', s: 'Không có thứ tự', g: 'v', d: [`
Mảng «rentals» trông như mảng thường, nhưng kho chỉ nhớ **ai nối với ai**, không nhớ thứ tự. Đọc lại lần sau, thứ tự có thể khác.

~ Sổ ghi “An có phiếu 12, 15, 9”. Nó cho biết những phiếu nào là của An, không nói phiếu nào nằm trên phiếu nào.

Cần thứ tự thì lưu một thuộc tính để sắp, như ngày hoặc số thứ tự.`,
      swift({ run: '[1, 2, 3, 4]' })`
@Model
final class Series {
    var name: String
    @Relationship(inverse: \Volume.series)
    var volumes: [Volume] = []
    var sorted: [Volume] {
        volumes.sorted { $0.number < $1.number }
    }
    init(name: String) { self.name = name }
}

@Model
final class Volume {
    var number: Int
    var series: Series?
    init(number: Int) { self.number = number }
}

let context = try openShop(Series.self, Volume.self)
let conan = Series(name: "Conan")
context.insert(conan)
for n in [3, 1, 4, 2] { conan.volumes.append(Volume(number: n)) }
try context.save()

let other = ModelContext(context.container)
let again = try other.fetch(FetchDescriptor<Series>())[0]
print(again.sorted.map(\.number))`],
      v: ['tabs', { title: 'Bộ Conan', tabs: [
        { name: 'Lúc thêm', s: { r: ['1', '2', '3', '4'] }, n: 'Bạn thêm lần lượt tập 1 tới tập 4.' },
        { name: 'Đọc lại từ kho', s: { r: ['3', '1', '4', '2'] }, n: 'Đủ bốn tập, nhưng thứ tự là bất kỳ.' },
        { name: '.sorted theo number', s: { r: ['1', '2', '3', '4'], k: 1 }, n: 'Có «number» để dựa vào thì lúc nào cũng sắp lại được.' }] }] },
    { t: 'Nhiều với nhiều', s: 'Nhiều với nhiều', g: 'm', d: [`
Một truyện có nhiều thể loại, một thể loại có nhiều truyện. Hai bên cùng giữ mảng, vẫn chỉ ghi «inverse» ở một bên.`,
      swift({ run: '["Hài", "Trinh thám"]\n["Conan", "Shin"]' })`
@Model
final class Comic {
    var title: String
    @Relationship(inverse: \Genre.comics)
    var genres: [Genre] = []
    init(title: String) { self.title = title }
}

@Model
final class Genre {
    var name: String
    var comics: [Comic] = []
    init(name: String) { self.name = name }
}

let context = try openShop(Comic.self, Genre.self)
let funny = Genre(name: "Hài")
let detective = Genre(name: "Trinh thám")
let conan = Comic(title: "Conan")
let shin = Comic(title: "Shin")
context.insert(conan)
context.insert(shin)
conan.genres = [detective, funny]
shin.genres = [funny]
try context.save()
print(conan.genres.map(\.name).sorted())
print(funny.comics.map(\.title).sorted())`, `
Cần ghi thêm thông tin **về chính mối nối**, ví dụ ngày thuê, thì hãy tạo hẳn một model ở giữa. «Rental» của chúng ta chính là model đó: nó nối khách với truyện và giữ số ngày.`] },
    { t: 'Tìm qua quan hệ', s: 'Tìm qua quan hệ', g: 'm', d: [`
Trong «#Predicate» đi qua quan hệ được: «rentals.count», «contains», hoặc «customer?.name».

Nếu dữ liệu ít và đã có sẵn khách trong tay thì cứ đọc «an.rentals». Cần lọc nhiều thì hỏi thẳng kho.

Đọc «an» lên thì các phiếu **chưa** được đọc theo. Chúng chỉ được lấy khi bạn đụng tới «an.rentals». Tiện khi chỉ xem một khách, nhưng lặp qua 50 khách mà khách nào cũng đụng tới thì thành 50 lần hỏi kho. Chương 25 chỉ cách phát hiện.`,
      swift({ run: '["Bình"]\n["Bình"]\n["Conan", "Shin"]' })`
let context = try openShop(Customer.self, Rental.self)
let an = Customer(name: "An"), binh = Customer(name: "Bình")
context.insert(an)
context.insert(binh)
an.rentals = [Rental(title: "Dora", days: 1)]
binh.rentals = [Rental(title: "Conan", days: 2),
                Rental(title: "Shin", days: 9)]
try context.save()

let busy = FetchDescriptor<Customer>(
    predicate: #Predicate { $0.rentals.count > 1 })
print(try context.fetch(busy).map(\.name))

let late = FetchDescriptor<Customer>(predicate: #Predicate {
    $0.rentals.contains { $0.days > 7 }
})
print(try context.fetch(late).map(\.name))

let ofBinh = FetchDescriptor<Rental>(
    predicate: #Predicate { $0.customer?.name == "Bình" },
    sortBy: [SortDescriptor(\.title)])
print(try context.fetch(ofBinh).map(\.title))`,
      apple('documentation/swiftdata/relationship(_:deleterule:minimummodelcount:maximummodelcount:originalname:inverse:hashmodifier:)', '@Relationship', 'videos/play/wwdc2023/10195/', 'WWDC23: Model your schema with SwiftData')] }],
  quiz: [
    { q: '«inverse» để làm gì?', a: ['Đảo thứ tự mảng', 'Nói hai thuộc tính là hai đầu của cùng một quan hệ', 'Xoá cả hai bên'], c: 1, w: 'Nhờ đó sửa một đầu thì đầu kia tự khớp.' },
    { q: 'Mảng quan hệ đọc lại từ kho có giữ thứ tự không?', a: ['Có', 'Không, cần tự lưu thứ tự', 'Chỉ khi có inverse'], c: 1, w: 'Kho chỉ nhớ ai nối với ai.' },
    { q: 'Cần lưu ngày thuê cho mỗi lần khách thuê truyện. Làm sao?', a: ['Mảng ngày trong «Comic»', 'Một model ở giữa khách và truyện', 'Hai mảng chạy song song'], c: 1, w: 'Thông tin về mối nối thì để trong model của mối nối.' },
    { q: 'Hiện các tập của bộ truyện bằng «ForEach(series.volumes)». Hôm nay đúng thứ tự, mai thì lộn xộn. Vì sao?', a: ['Do «ForEach»', 'Mảng quan hệ không giữ thứ tự, phải sắp theo số tập', 'Do quên «inverse»'], c: 1, w: 'Trong lúc app chạy thì mảng còn nhớ thứ tự bạn thêm. Đọc lại từ kho thì không còn gì bảo đảm.' }]
},
{
  id: 'xoa', name: 'Xoá thì sao', sum: 'Xoá một khách thì những phiếu thuê của họ đi đâu.',
  steps: [
    { t: 'deleteRule quyết định', s: 'deleteRule', g: 'k', d: [`
Xoá khách An, nhưng còn ba phiếu trỏ về An. «deleteRule» ghi ở phía khách nói phải làm gì với chúng:

- «.nullify» (mặc định): giữ phiếu, «customer» thành «nil».
- «.cascade»: xoá luôn các phiếu.
- «.deny»: tài liệu ghi là từ chối xoá khi còn phiếu.
- «.noAction»: không làm gì, bạn tự dọn.

Hai cái đầu là đủ cho hầu hết app.

Chọn bằng một câu hỏi: thiếu món cha thì món con **còn nghĩa** không? Trang của một cuốn sách thì không, dùng «.cascade». Hoá đơn đã thu tiền thì có, dùng «.nullify».`],
      v: ['tabs', { title: 'Xoá khách An, đang có ba phiếu', tabs: [
        { name: 'Trước khi xoá', s: { c: 1, r: 3, t: 1 }, n: 'An có ba phiếu.' },
        { name: '.nullify', s: { c: 0, r: 3, t: 0 }, n: 'Ba phiếu còn nguyên nhưng không thuộc về ai. Hợp khi phiếu vẫn có ý nghĩa riêng, như để tính doanh thu.' },
        { name: '.cascade', s: { c: 0, r: 0, t: 0 }, n: 'Phiếu đi theo khách. Hợp khi món con vô nghĩa nếu thiếu món cha.' }] }] },
    { t: 'Thử hai cách', s: 'Thử hai cách', g: 'c', d: [`
Model ở khoá này đặt «.cascade» cho phiếu của khách. Truyện thì không bị ảnh hưởng gì.`],
      v: ['trace', { title: 'Cascade', code: swift({ run: 'phiếu: 2\nkhách: 0 phiếu: 0' })`
let context = try openShop(Customer.self, Rental.self)
let an = Customer(name: "An")
context.insert(an)
an.rentals = [Rental(title: "Conan", days: 2),
              Rental(title: "Shin", days: 3)]
try context.save()
func rentals(_ context: ModelContext) throws -> Int {
    try context.fetchCount(FetchDescriptor<Rental>())
}
print("phiếu:", try rentals(context))
context.delete(an)
try context.save()
let people = try context.fetchCount(FetchDescriptor<Customer>())
print("khách:", people, "phiếu:", try rentals(context))`, frames: [
        { l: [1, 2, 3], s: { c: 1, r: 0 }, n: 'Một khách, chưa có phiếu.' },
        { l: [4, 5, 6], s: { c: 1, r: 2 }, n: 'Gán hai phiếu. Phiếu nối với khách nên tự vào context, không cần «insert».' },
        { l: [7, 8, 9, 10], s: { c: 1, r: 2 }, o: 'phiếu: 2', n: 'Đếm phiếu trong kho.' },
        { l: [11, 12], s: { c: 0, r: 0 }, n: 'Chỉ xoá khách. «.cascade» trên «rentals» kéo theo phiếu.' },
        { l: [13, 14], s: { c: 0, r: 0 }, o: 'khách: 0 phiếu: 0', n: 'Không còn phiếu mồ côi.' }] }] },
    { t: 'Đừng trông vào .deny', s: 'Tự kiểm tra', g: 'v', d: [`
Tài liệu nói «.deny» chặn việc xoá. Nhưng chạy thử trên macOS 27 thì khách **vẫn bị xoá**, không có lỗi nào:`,
      swift({ title: '.deny trên macOS 27', run: 'khách còn: 0' })`
@Model
final class Customer {
    var name: String
    @Relationship(deleteRule: .deny, inverse: \Rental.customer)
    var rentals: [Rental] = []
    init(name: String) { self.name = name }
}

let context = try openShop(Customer.self, Rental.self)
let an = Customer(name: "An")
context.insert(an)
an.rentals = [Rental(title: "Conan", days: 2)]
try context.save()
context.delete(an)
try context.save()
let left = try context.fetchCount(FetchDescriptor<Customer>())
print("khách còn:", left)`, `
«delete(model:)» thì ngược lại: gặp luật «.deny» là nó báo lỗi.

Luật nào quan trọng với app thì **tự kiểm tra trong code** rồi báo cho người dùng:`,
      swift({ run: 'Còn 1 phiếu chưa trả' })`
struct StillRenting: Error { let count: Int }

func remove(_ customer: Customer,
            from context: ModelContext) throws {
    guard customer.rentals.isEmpty else {
        throw StillRenting(count: customer.rentals.count)
    }
    context.delete(customer)
    try context.save()
}
let context = try openShop(Customer.self, Rental.self)
let an = Customer(name: "An")
context.insert(an)
an.rentals = [Rental(title: "Conan", days: 2)]
do {
    try remove(an, from: context)
} catch let error as StillRenting {
    print("Còn \(error.count) phiếu chưa trả")
}`,
      apple('documentation/swiftdata/schema/relationship/deleterule-swift.enum', 'DeleteRule')] }],
  quiz: [
    { q: 'Không ghi «deleteRule» thì xoá khách, phiếu sẽ thế nào?', a: ['Bị xoá theo', 'Còn, «customer» thành «nil»', 'Không xoá được khách'], c: 1, w: 'Mặc định là «.nullify».' },
    { q: '«.cascade» nên đặt ở phía nào?', a: ['Phía cha, trên mảng các món con', 'Phía con', 'Cả hai'], c: 0, w: 'Đặt ở con nghĩa là xoá một phiếu sẽ xoá luôn khách!' },
    { q: 'Muốn cấm xoá khách còn nợ truyện, cách chắc chắn nhất?', a: ['«.deny»', 'Tự kiểm tra trước khi «delete»', '«.noAction»'], c: 1, w: 'Vừa chắc, vừa có câu để nói với người dùng.' },
    { q: 'Đặt nhầm «.cascade» ở phía phiếu thuê: «@Relationship(deleteRule: .cascade) var customer: Customer?». Xoá một phiếu thì sao?', a: ['Chỉ mất phiếu đó', 'Mất luôn khách, và có thể kéo theo mọi phiếu khác của khách', 'Lỗi biên dịch'], c: 1, w: 'Luật nói: xoá tôi thì xoá luôn thứ ở đầu dây bên kia. Đặt ngược chiều là mất dữ liệu.' }]
},
{
  id: 'kieu-luu', name: 'Lưu những kiểu khác', sum: 'Enum, struct nhỏ, ảnh lớn, và kiểu của thư viện khác.',
  steps: [
    { t: 'Kiểu nào lưu thẳng được', s: 'Lưu thẳng được', g: 'k', d: [`
Lưu thẳng được: «String», số, «Bool», «Date», «Data», «URL», «UUID», mảng của chúng, optional của chúng, và mọi kiểu **Codable** bạn tự viết.

! Mảng lưu được nhưng **đừng lọc theo nó**. Trên macOS 27, «$0.tags.contains("mới")» trong «#Predicate» làm app dừng. Cần lọc thì tách ra một model riêng như ở chương 12.

Kiểu khác thì macro báo lỗi lúc biên dịch. Hãy lưu thứ đơn giản hơn: thay «UIColor» bằng mã màu, thay «UIImage» bằng «Data».`],
      v: ['sorter', { title: 'Đặt thẳng vào @Model được không?', ask: 'Thuộc tính này lưu được không?', yes: 'Được', no: 'Không', items: [
        { code: 'var tags: [String]', yes: true, why: 'Mảng của kiểu đơn giản lưu được.' },
        { code: 'var cover: UIImage', yes: false, why: 'Không Codable. Lưu «Data» của ảnh.' },
        { code: 'var due: Date?', yes: true, why: 'Optional của kiểu lưu được thì lưu được.' },
        { code: 'var onReturn: () -> Void', yes: false, why: 'Hàm không phải dữ liệu.' },
        { code: 'var link: URL', yes: true, why: '«URL» được hỗ trợ sẵn.' }] }] },
    { t: 'Enum cho danh sách cố định', s: 'Enum', g: 'm', d: [`
Lưu tình trạng bằng chữ «"het"» thì có ngày ai đó gõ «"hết"», và điều kiện lọc bỏ sót. Enum không cho gõ sai.

Tình trạng của truyện chỉ có vài giá trị: dùng enum «String, Codable».`,
      swift({ run: '["Conan"]' })`
enum Condition: String, Codable {
    case new, used, torn
}

@Model
final class Comic {
    var title: String
    var condition: Condition
    init(title: String, condition: Condition) {
        self.title = title
        self.condition = condition
    }
}
let context = try openShop(Comic.self)
context.insert(Comic(title: "Conan", condition: .torn))
context.insert(Comic(title: "Shin", condition: .new))
try context.save()

let all = try context.fetch(FetchDescriptor<Comic>())
print(all.filter { $0.condition == .torn }.map(\.title))`, `
**Lọc theo enum ngay trong kho** thì chỉ từ iOS 27. App còn chạy trên iOS cũ hơn: lưu giá trị thô và bọc nó lại.`,
      swift({ title: 'Lọc được ở mọi phiên bản', run: '["Conan"]' })`
enum Condition: String, Codable { case new, used, torn }

@Model
final class Comic {
    var title: String
    private(set) var conditionRaw: String
    var condition: Condition {
        get { Condition(rawValue: conditionRaw) ?? .used }
        set { conditionRaw = newValue.rawValue }
    }
    init(title: String, condition: Condition) {
        self.title = title
        self.conditionRaw = condition.rawValue
    }
}
let context = try openShop(Comic.self)
context.insert(Comic(title: "Conan", condition: .torn))
context.insert(Comic(title: "Shin", condition: .new))
let torn = Condition.torn.rawValue
print(try context.fetch(FetchDescriptor<Comic>(
    predicate: #Predicate { $0.conditionRaw == torn }
)).map(\.title))`, `
! Đừng đổi tên case đã phát hành. Dữ liệu cũ vẫn ghi chữ cũ, đọc lên sẽ không khớp case nào.`] },
    { t: 'Struct nhỏ đi kèm', s: 'Struct Codable', g: 'm', d: [`
Vài giá trị luôn đi cùng nhau thì gom thành một struct **Codable**. SwiftData tách nó thành từng cột, nên vẫn lọc được theo từng phần.`,
      swift({ run: '["Conan"]' })`
nonisolated struct Spot: Codable {
    var shelf: Int
    var floor: Int
}

@Model
final class Comic {
    var title: String
    var spot: Spot
    init(title: String, spot: Spot) {
        self.title = title
        self.spot = spot
    }
}
let context = try openShop(Comic.self)
context.insert(
    Comic(title: "Conan", spot: Spot(shelf: 2, floor: 1)))
context.insert(
    Comic(title: "Shin", spot: Spot(shelf: 1, floor: 3)))
try context.save()
print(try context.fetch(FetchDescriptor<Comic>(
    predicate: #Predicate { $0.spot.shelf == 2 }
)).map(\.title))`, `
Chữ «nonisolated» cần cho **dự án app mới** của Xcode, nơi mọi kiểu mặc định thuộc main actor. SwiftData phải mã hoá struct này ở bất cứ đâu, nên thiếu chữ đó là báo lỗi. Ở dự án dòng lệnh thì có hay không đều được.

Struct hay model? Hỏi một câu: thứ này có **đứng một mình** được không, có ai khác cùng dùng nó không?

- Vị trí trên kệ chỉ có nghĩa với cuốn đó: struct.
- Khách hàng thì nhiều phiếu cùng trỏ tới: model.`] },
    { t: 'Kiểu của thư viện khác', s: '.codable', g: 'm', d: [`
**Từ iOS 27.** Gặp kiểu Codable không phải của bạn, có cấu trúc bên trong phức tạp hoặc có thể đổi, thì thêm «@Attribute(.codable)». SwiftData mã hoá cả cục thành một khối, không tìm hiểu bên trong.`,
      swift({ run: '["đọc tại chỗ", "mang về"]' })`
// giả sử đến từ một thư viện khác
nonisolated enum Policy: Codable {
    case readHere
    case takeHome(days: Int, deposit: Int)
}

@Model
final class Comic {
    var title: String
    @Attribute(.codable) var policy: Policy
    init(title: String, policy: Policy) {
        self.title = title
        self.policy = policy
    }
}
let context = try openShop(Comic.self)
context.insert(Comic(title: "Báo", policy: .readHere))
context.insert(Comic(
    title: "Conan", policy: .takeHome(days: 3, deposit: 20)))
try context.save()
let all = try context.fetch(FetchDescriptor<Comic>(
    sortBy: [SortDescriptor(\.title)]))
print(all.map {
    if case .readHere = $0.policy { "đọc tại chỗ" }
    else { "mang về" }
})`, `
Đổi lại: **không lọc, không sắp xếp** theo thuộc tính này được. Và khi kiểu đó đổi hình dạng, SwiftData không tự chuyển dữ liệu cũ giúp bạn.`] },
    { t: 'Ảnh bìa: cất ngoài', s: 'Ảnh lớn', g: 'm', d: [`
Ảnh vài MB mà nằm chung trong cơ sở dữ liệu thì tệp kho phình ra. Thêm «.externalStorage» để SwiftData được phép cất nó thành **tệp riêng** bên cạnh. Code dùng thì không đổi gì.`,
      swift({ run: '500000' })`
@Model
final class Comic {
    var title: String
    @Attribute(.externalStorage) var cover: Data?
    init(title: String) { self.title = title }
}
let place = ModelConfiguration(url: newStore("bia"))
let container = try ModelContainer(
    for: Comic.self, configurations: place)
let context = ModelContext(container)
let conan = Comic(title: "Conan")
conan.cover = Data(count: 500_000)
context.insert(conan)
try context.save()

let other = ModelContext(container)
let again = try other.fetch(FetchDescriptor<Comic>())[0]
print(again.cover?.count ?? 0)`, `
Danh sách thì nên có thêm một ảnh nhỏ (thumbnail) lưu ở thuộc tính khác. Đọc ảnh gốc cho 50 dòng là rất phí.

~ Kệ ngoài chỉ để bìa nhỏ. Tấm áp phích khổ lớn cất trong kho, ai hỏi mới lấy ra.`,
      apple('documentation/swiftdata/schema/attribute/option', 'Attribute.Option', 'videos/play/wwdc2026/274/', 'WWDC26: What’s new in SwiftData')],
      v: ['tabs', { title: 'Tệp kho với 200 ảnh bìa', tabs: [
        { name: 'Để thẳng', s: { d: 400, o: 0 }, n: 'Ảnh nằm trong cơ sở dữ liệu. Tệp kho nặng, sao chép và chuyển đổi đều chậm.' },
        { name: '.externalStorage', s: { d: 1, o: 400 }, n: 'Cơ sở dữ liệu nhẹ, chỉ ghi ảnh nằm ở tệp nào.' }] }] }],
  quiz: [
    { q: 'Lưu «UIImage» vào model thế nào?', a: ['Khai báo thẳng', 'Lưu «Data», thêm «.externalStorage»', 'Không thể'], c: 1, w: '«UIImage» không Codable, còn ảnh thì nên nằm ngoài cơ sở dữ liệu.' },
    { q: 'Khi nào chọn struct thay vì model?', a: ['Khi thứ đó chỉ có nghĩa cùng với món cha', 'Khi nhiều nơi cùng trỏ tới', 'Khi cần xoá riêng'], c: 0, w: 'Struct được lưu kèm, không có danh tính riêng.' },
    { q: 'Thuộc tính «@Attribute(.codable)» có lọc bằng «#Predicate» được không?', a: ['Có', 'Không'], c: 1, w: 'Với kho, nó là một khối đóng kín.' },
    { q: 'Lọc enum trong kho trên iOS 18 thì làm sao?', a: ['Dùng thẳng enum', 'Lưu «rawValue» thành thuộc tính riêng', 'Dùng «.codable»'], c: 1, w: 'Kho so sánh chuỗi thì phiên bản nào cũng được.' }]
},
{
  id: 'duy-nhat', name: 'Không trùng, tìm nhanh', sum: 'Kho tự gộp món trùng với .unique và #Unique, và tìm nhanh hơn với #Index.',
  steps: [
    { t: 'Trùng khoá thì gộp', s: '.unique', g: 'k', d: [`
Tải danh sách truyện từ mạng hai lần thì có hai cuốn “Conan”. Tự kiểm tra trước khi thêm thì được, nhưng quên một chỗ là trùng. Để **kho** giữ luật này thì không ai lách được.

Mỗi cuốn có mã ISBN riêng. Đánh dấu «@Attribute(.unique)» thì kho không bao giờ có hai món cùng mã.

Thêm một món **trùng mã** không phải là lỗi. Lúc «save()», món mới **ghi đè** giá trị lên món cũ. Kiểu này gọi là **upsert**: có rồi thì cập nhật, chưa có thì thêm.

! Ghi đè là ghi đè **mọi** thuộc tính. Món mới tạo ra có «note» trống thì ghi chú người dùng đã viết trong món cũ cũng mất. Khi cần giữ lại vài thứ thì tìm món cũ trước rồi sửa từng phần.`],
      v: ['trace', { title: 'Nhập lại cùng một mã', code: swift({ run: 'trước save: 2\nsau save: 1\ngiá: 7' })`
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
let all = FetchDescriptor<Comic>()
context.insert(Comic(isbn: "978-1", price: 5))
try context.save()
context.insert(Comic(isbn: "978-1", price: 7))
print("trước save:", try context.fetchCount(all))
try context.save()
print("sau save:", try context.fetchCount(all))
print("giá:", try context.fetch(all)[0].price)`, frames: [
        { l: [10, 11, 12, 13], s: { a: '5', b: '', d: '5' }, n: 'Cuốn mã 978-1, giá 5, đã nằm trong kho.' },
        { l: [14, 15], s: { a: '5', b: '7', d: '5' }, o: 'trước save: 2', n: 'Thêm món trùng mã. Trên mặt quầy tạm thời có hai.' },
        { l: [16, 17], s: { a: '7', b: '', d: '7' }, o: 'sau save: 1', n: 'Lúc lưu, kho thấy trùng mã và gộp lại.' },
        { l: [18], s: { a: '7', b: '', d: '7' }, o: 'giá: 7', n: 'Giá trị mới thắng.' }] }] },
    { t: 'Trùng khi ghép nhiều cột', s: '#Unique', g: 'm', d: [`
Có khi từng cột thì được trùng, chỉ **cả cặp** mới không: nhiều cuốn tên “Conan”, nhiều cuốn “tập 1”, nhưng chỉ có một “Conan tập 1”.

**#Unique** (từ iOS 18) nhận những nhóm cột như vậy. Đặt nó ngay trong class.`,
      swift({ run: '["1: 6", "2: 5"]' })`
@Model
final class Volume {
    #Unique<Volume>([\.series, \.number])
    var series: String
    var number: Int
    var price: Int
    init(_ series: String, _ number: Int, price: Int) {
        self.series = series
        self.number = number
        self.price = price
    }
}
let context = try openShop(Volume.self)
context.insert(Volume("Conan", 1, price: 5))
context.insert(Volume("Conan", 2, price: 5))
try context.save()
context.insert(Volume("Conan", 1, price: 6))
try context.save()
let all = try context.fetch(FetchDescriptor<Volume>(
    sortBy: [SortDescriptor(\.number)]))
print(all.map { "\($0.number): \($0.price)" })`, `
! iCloud không hỗ trợ «.unique» và «#Unique». Có ý định đồng bộ thì tự kiểm tra trùng như bài tập ở chương 5.`] },
    { t: 'Mục lục cho kho', s: '#Index', g: 'm', d: [`
Tìm «title» trong mười nghìn cuốn, kho phải xem **từng cuốn**. **#Index** (từ iOS 18) bảo kho giữ thêm một mục lục đã xếp sẵn, nên nhảy thẳng tới chỗ cần.`,
      swift({ run: '1' })`
@Model
final class Comic {
    #Index<Comic>([\.title], [\.price, \.title])
    var title: String
    var price: Int
    init(title: String, price: Int) {
        self.title = title
        self.price = price
    }
}
let context = try openShop(Comic.self)
for i in 1...1000 {
    context.insert(Comic(title: "Tập \(i)", price: i % 9))
}
try context.save()
print(try context.fetchCount(FetchDescriptor<Comic>(
    predicate: #Predicate { $0.title == "Tập 500" })))`, `
Mỗi mảng là một mục lục. «[\\.price, \\.title]» hợp khi bạn lọc theo giá rồi sắp theo tên.

Mục lục không miễn phí: tốn chỗ, và mỗi lần ghi phải cập nhật thêm. Chỉ đặt cho cột **hay lọc hoặc hay sắp xếp**. Cột «.unique» đã có mục lục sẵn.

~ Mục lục cuối sách: thêm một trang mới là phải sửa cả mục lục, nhưng tra thì nhanh hẳn.`,
      apple('documentation/swiftdata/index(_:)-74ia2', '#Index', 'documentation/swiftdata/unique(_:)', '#Unique', 'videos/play/wwdc2024/10137/', 'WWDC24: What’s new in SwiftData')],
      v: ['tabs', { title: 'Tìm một cuốn trong 10.000', tabs: [
        { name: 'Không có mục lục', s: { n: '10.000', c: 'red' }, n: 'Phải xem từng cuốn một.' },
        { name: 'Có #Index', s: { n: '14', c: 'sage' }, n: 'Mục lục đã xếp thứ tự, mỗi lần so bỏ được một nửa. Khoảng 14 lần là tới.' }] }] }],
  quiz: [
    { q: 'Thêm món trùng khoá «.unique» rồi «save()» thì sao?', a: ['Ném lỗi', 'Gộp vào món cũ, giá trị mới thắng', 'Giữ cả hai'], c: 1, w: 'Đó là upsert.' },
    { q: 'Cột nào nên có «#Index»?', a: ['Mọi cột', 'Cột hay dùng để lọc hoặc sắp xếp', 'Cột chứa ảnh'], c: 1, w: 'Mỗi mục lục làm việc ghi chậm đi một chút.' },
    { q: '«#Unique<Volume>([\\.series, \\.number])» cấm điều gì?', a: ['Hai món cùng «series»', 'Hai món cùng «number»', 'Hai món cùng cả «series» lẫn «number»'], c: 2, w: 'Các cột trong một mảng được xét chung.' },
    { q: 'Đặt «#Index» cho cả mười thuộc tính của model cho chắc. Hậu quả?', a: ['Tìm gì cũng nhanh, không mất gì', 'Mỗi lần ghi phải cập nhật mười mục lục, kho to ra và lưu chậm đi', 'Lỗi biên dịch'], c: 1, w: 'Mục lục đổi tốc độ đọc lấy tốc độ ghi. Chỉ đặt cho cột hay lọc hoặc hay sắp xếp.' }]
},
{
  id: 'ke-thua', name: 'Kế thừa giữa các model', sum: 'Truyện, tạp chí và hộp trò chơi có phần chung. Khi nào nên dùng class cha.',
  steps: [
    { t: 'Class cha, class con', s: 'Class con', g: 'k', d: [`
Tiệm bắt đầu cho thuê cả tạp chí lẫn cờ tỉ phú. Món nào cũng có tên, có giá, và chủ tiệm muốn **một danh sách** có tất cả.

**Từ iOS 26**, một «@Model» kế thừa được từ model khác. Phần chung để ở cha, phần riêng ở con. Lấy cha thì ra **tất cả**, lấy con thì chỉ ra con.`,
      swift({ run: '3\n["Conan"]' })`
@Model
class Item {
    var name: String
    init(name: String) { self.name = name }
}

@available(iOS 26, macOS 26, *)
@Model
final class Book: Item {
    var volume: Int
    init(name: String, volume: Int) {
        self.volume = volume
        super.init(name: name)
    }
}

@available(iOS 26, macOS 26, *)
@Model
final class Game: Item {
    var players: Int
    init(name: String, players: Int) {
        self.players = players
        super.init(name: name)
    }
}

let context = try openShop(Item.self, Book.self, Game.self)
context.insert(Book(name: "Conan", volume: 1))
context.insert(Game(name: "Cờ tỉ phú", players: 4))
context.insert(Item(name: "Báo cũ"))
try context.save()
print(try context.fetchCount(FetchDescriptor<Item>()))
print(try context.fetch(FetchDescriptor<Book>()).map(\.name))`, `
- Class cha không được «final».
- Class con **bắt buộc** có «@available», vì tính năng này không có trên iOS cũ.
- Khai báo đủ cả cha lẫn con cho container.`],
      v: ['tabs', { title: 'Hỏi kho theo kiểu nào?', tabs: [
        { name: 'FetchDescriptor<Item>', s: { on: [1, 1, 1] }, n: 'Hỏi cha thì ra mọi món, kể cả món của class con.' },
        { name: 'FetchDescriptor<Book>', s: { on: [1, 0, 0] }, n: 'Chỉ sách.' },
        { name: 'FetchDescriptor<Game>', s: { on: [0, 1, 0] }, n: 'Chỉ trò chơi.' }] }] },
    { t: 'Lọc theo kiểu con', s: 'Lọc theo kiểu', g: 'm', d: [`
Lấy cha nhưng chỉ muốn một loại con thì dùng «is» trong «#Predicate». Cần điều kiện trên **phần riêng của con** thì hỏi thẳng con.`,
      swift({ run: '["Cờ tỉ phú"]\n["Cờ tỉ phú"]' })`
@Model
class Item {
    var name: String
    init(name: String) { self.name = name }
}

@available(iOS 26, macOS 26, *)
@Model
final class Game: Item {
    var players: Int
    init(name: String, players: Int) {
        self.players = players
        super.init(name: name)
    }
}

let context = try openShop(Item.self, Game.self)
context.insert(Game(name: "Cờ tỉ phú", players: 4))
context.insert(Item(name: "Báo cũ"))
try context.save()

let games = FetchDescriptor<Item>(
    predicate: #Predicate { $0 is Game })
print(try context.fetch(games).map(\.name))

let big = FetchDescriptor<Game>(
    predicate: #Predicate { $0.players > 3 })
print(try context.fetch(big).map(\.name))`, `
! «as?» trong «#Predicate» biên dịch được nhưng kho không hỗ trợ, «fetch» ném lỗi «unsupportedPredicate».

Trong Swift thường thì cứ «item as? Game» để đọc phần riêng.`] },
    { t: 'Có nên kế thừa không', s: 'Có nên không', g: 'q', d: [`
Kế thừa nối các model rất chặt, đổi cha là ảnh hưởng mọi con. Mọi loại nằm chung một bảng, nên cha có quá nhiều con khác nhau thì bảng rộng và thưa.

Trả lời ba câu bên cạnh.`,
      apple('videos/play/wwdc2025/291/', 'WWDC25: Inheritance and schema migration', 'documentation/swiftdata/adopting-inheritance-in-swiftdata', 'Adopting inheritance in SwiftData')],
      v: ['decide', { title: 'Chia sẻ phần chung bằng cách nào?', nodes: {
        start: { q: 'B có đúng “là một loại” A không? (trò chơi là một món hàng)', y: 'both', n: 'proto' },
        proto: { r: 'Protocol', d: 'Chỉ chung vài thuộc tính tên giống nhau thì để hai model riêng, cùng theo một protocol.' },
        both: { q: 'Bạn có hay cần lấy lẫn lộn tất cả các loại trong một danh sách?', y: 'more', n: 'proto' },
        more: { q: 'Các loại có thuộc tính riêng đáng kể?', y: 'inh', n: 'enu' },
        inh: { r: 'Kế thừa', d: 'Lấy cha ra tất cả, lấy con ra riêng. Cần iOS 26 trở lên.' },
        enu: { r: 'Một model và một enum', d: 'Thêm «kind» là đủ, đơn giản và chạy trên mọi phiên bản.' } } }] }],
  quiz: [
    { q: '«FetchDescriptor<Item>» trả về gì khi có class con «Game»?', a: ['Chỉ «Item» thuần', 'Mọi món, gồm cả «Game»', 'Lỗi'], c: 1, w: 'Hỏi cha là hỏi mọi loại.' },
    { q: 'Vì sao class con phải có «@available»?', a: ['Để chạy nhanh hơn', 'Kế thừa chỉ có từ iOS 26', 'Vì nó là «final»'], c: 1, w: 'Macro bắt buộc bạn ghi rõ phiên bản.' },
    { q: 'Hai loại chỉ khác nhau một nhãn thì nên làm gì?', a: ['Hai class con', 'Một model có enum «kind»', 'Hai container'], c: 1, w: 'Không có thuộc tính riêng thì kế thừa chỉ thêm rắc rối.' },
    { q: 'Truyện và khách hàng đều có «name» và «createdAt». Cho cả hai kế thừa một model «Thing» có hợp lý không?', a: ['Có, bớt được hai dòng', 'Không. Khách không phải là một loại của cùng thứ với truyện, chỉ tình cờ trùng tên thuộc tính', 'Có, nếu là iOS 26'], c: 1, w: 'Kế thừa buộc hai thứ vào nhau mãi mãi, kể cả trong kho. Chung tên thuộc tính thì protocol là đủ.' }]
});
