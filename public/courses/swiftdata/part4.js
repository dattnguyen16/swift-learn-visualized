part('Thiết kế model',
{
  id: 'quan-he', name: 'Quan hệ giữa các model', sum: 'Nối các model với nhau, như một khách có nhiều phiếu thuê, hay một truyện thuộc nhiều thể loại.',
  steps: [
    { t: 'Một khách có nhiều phiếu thuê', s: 'Một và nhiều', g: 'k', d: [`
Bạn có thể ghi luôn tên và số điện thoại của khách vào từng phiếu thuê. Nhưng tới khi An đổi số, bạn phải sửa hai chục tờ phiếu, và sót một tờ là sai. Tốt hơn hết là phiếu chỉ **trỏ tới** An, còn thông tin của An nằm ở đúng một nơi.

Muốn nối hai model, bạn cho model này một thuộc tính **có kiểu là model kia**. Ở đây khách có một mảng phiếu thuê, còn mỗi phiếu có một khách.`, swift({ run: 'An 2\nAn' })`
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
**inverse** cho SwiftData biết «rentals» và «customer» là hai phía của **cùng một quan hệ**, và bạn chỉ ghi nó ở **một** bên. Nhờ vậy khi thêm phiếu vào khách, phiếu tự biết khách của mình là ai. Bạn cũng chỉ cần «insert» khách, các phiếu gắn vào khách sẽ được thêm theo.

Trong kho, khách không hề giữ một danh sách nào. Bảng phiếu có thêm **một cột ghi số của khách**, và khi bạn đọc «an.rentals», SwiftData tìm mọi phiếu mang số của An. Biết được điều này, bạn sẽ dễ hiểu những bước tiếp theo.`],
      v: ['tabs', { title: 'Đổi ở một bên, bên kia khớp theo', tabs: [
        { name: 'Chưa nối', s: { a: [], b: [] }, n: 'Phiếu «Conan» chưa có khách, và An cũng chưa có phiếu nào.' },
        { name: 'an.rentals.append(…)', s: { a: ['Conan'], b: ['Conan'] }, n: 'Bạn thêm từ phía khách, và «rental.customer» tự thành An.' },
        { name: 'rental.customer = binh', s: { a: [], b: ['Conan'], c: 1 }, n: 'Bạn đổi từ phía phiếu. Phiếu tự rời khỏi mảng của An và sang mảng của Bình.' }] }] },
    { t: 'Quên inverse thì hai bên không khớp', s: 'Khi thiếu inverse', g: 'v', d: [`
Khi cả hai bên đều đơn giản, SwiftData có thể tự đoán ra inverse, nhưng không phải lúc nào cũng đoán được. Ở ví dụ này, «customer» không phải optional, và hai thuộc tính **không** được nối với nhau:`, swift({ title: 'Quên inverse', run: '0' })`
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
Phiếu biết khách của mình là An, vậy mà An lại không có phiếu nào. Chương trình không báo lỗi gì, chỉ in ra con số sai, nên rất khó phát hiện. Bạn nên tập hai thói quen:

- Luôn ghi «@Relationship(inverse:)» ở một bên.
- Để phía “một” là **optional**, vì sẽ có lúc bên kia bị xoá. iCloud cũng đòi điều này.`] },
    { t: 'Mảng quan hệ không giữ thứ tự', s: 'Không có thứ tự', g: 'v', d: [`
«rentals» trông như một mảng bình thường, nhưng trong kho chỉ có cột ghi **phiếu nào của khách nào**, không có gì ghi phiếu nào đứng trước. Vì vậy lần sau đọc lại, thứ tự có thể đã khác.

~ Trên mỗi tờ phiếu có ghi tên khách. Gom hết phiếu của An lại thì đủ, nhưng tờ nào nằm trên tờ nào là do lúc bạn gom.

Khi cần thứ tự, bạn lưu thêm một thuộc tính để sắp xếp, như ngày hoặc số thứ tự.`, swift({ run: '[1, 2, 3, 4]' })`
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
        { name: 'Đọc lại từ kho', s: { r: ['3', '1', '4', '2'] }, n: 'Đủ cả bốn tập, nhưng thứ tự là bất kỳ.' },
        { name: 'Sắp theo number', s: { r: ['1', '2', '3', '4'], k: 1 }, n: 'Có «number» để dựa vào thì lúc nào bạn cũng sắp lại được.' }] }] },
    { t: 'Quan hệ nhiều–nhiều', s: 'Nhiều và nhiều', g: 'm', d: [`
Một truyện thuộc nhiều thể loại, và một thể loại cũng có nhiều truyện. Trường hợp này cả hai bên cùng giữ mảng, và bạn vẫn chỉ ghi «inverse» ở một bên.`, swift({ run: '["Hài", "Trinh thám"]\n["Conan", "Shin"]' })`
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
Một cột ở bảng truyện thì không ghi được nhiều thể loại, nên SwiftData tự lập thêm một bảng phụ, mỗi dòng ghi một cặp “truyện này, thể loại kia”. Bạn không nhìn thấy bảng đó trong code.

Nếu cần ghi thêm thông tin **về chính cặp đó**, như thuê ngày nào và mấy ngày, bạn tạo hẳn một model ở giữa. «Rental» của tiệm chính là model như vậy, nó nối khách với truyện và giữ số ngày thuê.`] },
    { t: 'Quan hệ một–một', s: 'Một và một', g: 'm', d: [`
Ảnh bìa nặng hơn mọi thuộc tính khác của cuốn truyện cộng lại, trong khi danh sách chỉ cần tên và giá. Vì vậy bạn có thể tách ảnh sang một model riêng. Mỗi truyện có **một** bìa, mỗi bìa thuộc về **một** truyện, và đọc danh sách thì không phải đọc kèm ảnh.

Khi đó cả hai phía đều là một object đơn chứ không phải mảng. Bạn vẫn để optional, và vẫn chỉ ghi «inverse» ở một bên.`, swift({ run: 'bìa của: Conan\nsau khi thay: 2 bìa\nsau khi dọn: 1 bìa' })`
@Model
final class Comic {
    var title: String
    @Relationship(inverse: \Cover.comic)
    var cover: Cover?
    init(title: String) { self.title = title }
}

@Model
final class Cover {
    var image: Data
    var comic: Comic?
    init(image: Data) { self.image = image }
}

let context = try openShop(Comic.self, Cover.self)
let conan = Comic(title: "Conan")
let old = Cover(image: Data([1, 2, 3]))
context.insert(conan)
conan.cover = old
try context.save()
print("bìa của:", old.comic?.title ?? "không ai")

let covers = FetchDescriptor<Cover>()
conan.cover = Cover(image: Data([4, 5, 6]))
try context.save()
print("sau khi thay:", try context.fetchCount(covers), "bìa")

context.delete(old)
try context.save()
print("sau khi dọn:", try context.fetchCount(covers), "bìa")`, `
! Khi bạn gán bìa mới, bìa cũ chỉ bị **gỡ ra** chứ không tự mất. Nó nằm lại trong kho mà không thuộc về cuốn nào, nên bạn phải tự xoá.

Nếu muốn giới hạn ở một con số khác, như mỗi khách giữ tối đa ba phiếu, bạn ghi «@Relationship(maximumModelCount: 3)». Vượt quá thì «save()» báo lỗi và không ghi gì cả.`],
      v: ['tabs', { title: 'Thay bìa của “Conan”', tabs: [
        { name: 'Ban đầu', s: { a: 1, b: 0 }, n: 'Truyện và bìa A trỏ tới nhau.' },
        { name: 'conan.cover = bìa B', s: { a: 2, b: 1 }, n: 'Truyện chuyển sang bìa B. Bìa A vẫn còn trong kho nhưng không thuộc về cuốn nào.' },
        { name: 'context.delete(bìa A)', s: { a: 0, b: 1 }, n: 'Bạn xoá bìa cũ thì kho mới gọn lại.' }] }] },
    { t: 'Lọc theo quan hệ', s: 'Lọc theo quan hệ', g: 'm', d: [`
Nếu đã có sẵn khách trong tay thì bạn cứ đọc «an.rentals». Còn khi muốn hỏi ngược lại, kiểu “những khách nào đang giữ phiếu quá 7 ngày”, bạn viết điều kiện đi qua quan hệ, bằng «rentals.count», «contains» hoặc «customer?.name».`, swift({ run: '["Bình"]\n["Bình"]\n["Conan", "Shin"]' })`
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
print(try context.fetch(ofBinh).map(\.title))`, `
Điều kiện chạy trong kho, nên SwiftData không phải đọc phiếu nào lên để trả lời ba câu hỏi này.

Hai khách có thể cùng tên Bình, nên lọc theo tên sẽ lẫn phiếu của cả hai. Muốn lấy phiếu của **đúng một** khách, bạn so mã của khách. Trước hết cất mã vào một hằng, «let id = binh.persistentModelID», rồi viết điều kiện là «$0.customer?.persistentModelID == id». So thẳng hai object bằng «$0.customer == binh» thì không biên dịch được.`] },
    { t: 'Đọc sẵn quan hệ để danh sách không giật', s: 'Đọc sẵn (prefetch)', g: 'c', d: [`
Khi bạn đọc một khách lên, SwiftData cũng hỏi luôn khách đó có **những phiếu nào**, nhưng **chưa** lấy nội dung của phiếu. Vì vậy «an.rentals.count» không tốn thêm gì. Tới lúc bạn đọc «an.rentals[0].title», nó mới quay lại kho để lấy tờ phiếu đó. Nhờ vậy, màn hình nào chỉ cần tên khách thì không phải tải cả đống phiếu theo.

Chuyện này thành vấn đề khi **mỗi dòng** của danh sách đều cần tới phần chưa đọc. Khi chạy thử với 50 khách, mỗi dòng hiện thêm tên một cuốn đang thuê, kho bị hỏi thêm đúng 50 lần. Danh sách dài hơn nữa thì cuộn sẽ thấy giật. Dân cơ sở dữ liệu gọi đây là lỗi **N+1**, tức là một câu lấy danh sách rồi thêm N câu cho N dòng.

~ Cần 50 tờ phiếu mà chạy vào kho 50 chuyến, mỗi chuyến lấy một tờ. Biết trước cần những tờ nào thì chỉ đi một chuyến là đủ.

Để đọc sẵn mọi phiếu trong một lượt, bạn ghi quan hệ đó vào «relationshipKeyPathsForPrefetching» của yêu cầu:`, swift({ title: 'Danh sách khách kèm một cuốn đang thuê', lib: 1 })`
struct CustomerList: View {
    static var request: FetchDescriptor<Customer> {
        var request = FetchDescriptor<Customer>(
            sortBy: [SortDescriptor(\.name)])
        request.relationshipKeyPathsForPrefetching =
            [\.rentals]
        return request
    }
    @Query(CustomerList.request)
    private var customers: [Customer]

    var body: some View {
        List(customers) { customer in
            LabeledContent(
                customer.name,
                value: customer.rentals.first?.title ?? "")
        }
    }
}`, `
Bạn chỉ đọc sẵn khi chắc chắn sẽ dùng tới, vì đọc sẵn mà không dùng thì lại tốn thêm bộ nhớ. Chương 27 chỉ cách đếm số lần kho bị hỏi trong app của mình.`, apple('documentation/swiftdata/relationship(_:deleterule:minimummodelcount:maximummodelcount:originalname:inverse:hashmodifier:)', '@Relationship', 'videos/play/wwdc2023/10195/', 'WWDC23: Model your schema with SwiftData')],
      v: ['tabs', { title: 'Mở danh sách 50 khách', tabs: [
        { name: 'Chỉ hiện số phiếu', s: { q: 2 }, o: 'SELECT … FROM ZCUSTOMER\nSELECT Z_PK, ZCUSTOMER FROM ZRENTAL …', n: 'Một câu lấy các khách, một câu hỏi phiếu nào của ai. Vậy là đủ để đếm.' },
        { name: 'Hiện tên một cuốn', s: { q: 52 }, o: 'SELECT … FROM ZRENTAL WHERE Z_PK IN (?)\n… thêm 49 câu y như vậy', n: 'Mỗi dòng quay lại kho một lần để lấy phiếu của mình, nên có thêm 50 câu.' },
        { name: 'Đọc sẵn phiếu', s: { q: 3 }, o: 'SELECT … FROM ZRENTAL WHERE …', n: 'Chỉ thêm một câu, lấy hết phiếu của cả 50 khách trong một lượt.' }] }] }],
  quiz: [
    { q: '«inverse» để làm gì?', a: ['Đảo ngược thứ tự của mảng quan hệ', 'Nối hai phía của cùng một quan hệ', 'Xoá bên này thì xoá luôn bên kia'], c: 1, w: 'Nhờ đó khi bạn sửa một bên thì bên kia tự khớp theo.' },
    { q: 'Bạn cần lưu ngày thuê cho mỗi lần khách thuê truyện. Làm thế nào?', a: ['Một mảng ngày đặt trong «Comic»', 'Một model ở giữa khách và truyện', 'Hai mảng chạy song song với nhau'], c: 1, w: 'Thông tin về từng lần thuê thì nên nằm trong một model riêng, mỗi lần thuê là một dòng.' },
    { q: 'Bạn hiện các tập của bộ truyện bằng «ForEach(series.volumes)». Hôm nay đúng thứ tự, hôm sau lại lộn xộn. Vì sao?', a: ['«ForEach» tự xáo các dòng mỗi lần vẽ', 'Mảng quan hệ không giữ thứ tự', 'Quan hệ này thiếu «inverse»'], c: 1, w: 'Trong lúc app chạy, mảng còn giữ thứ tự bạn thêm vào. Khi đọc lại từ kho thì không còn gì bảo đảm nữa, nên bạn sắp theo số tập rồi mới hiện.' },
    { q: 'Danh sách khách hiện thêm tên những cuốn mỗi người đang thuê. Cuộn thì giật, dù mỗi khách chỉ có vài phiếu. Nguyên nhân dễ gặp nhất là gì?', a: ['Mỗi dòng lại hỏi kho thêm một lần để đọc phiếu', 'Quan hệ thiếu «deleteRule» nên kho phải tự đoán', 'Mảng quan hệ không có thứ tự nên phải sắp lại'], c: 0, w: 'Bạn đọc sẵn phiếu trong một lượt bằng «relationshipKeyPathsForPrefetching». Nếu chỉ hiện số phiếu thì không bị như vậy, vì SwiftData đã biết khách có những phiếu nào.' }]
},
{
  id: 'xoa', name: 'Xoá model có quan hệ', sum: 'Khi xoá một khách, những phiếu thuê của khách đó sẽ ra sao, và làm sao để không xoá nhầm.',
  steps: [
    { t: 'Chọn deleteRule', s: 'deleteRule', g: 'k', d: [`
Bạn xoá khách An trong khi vẫn còn ba phiếu trỏ về An. «deleteRule» ghi ở phía khách cho biết phải làm gì với ba phiếu đó:

- «.nullify» là mặc định, giữ phiếu lại và đặt «customer» thành «nil».
- «.cascade» xoá luôn các phiếu.
- «.deny» theo tài liệu là từ chối xoá khi còn phiếu.
- «.noAction» không làm gì, bạn phải tự dọn.

Hai lựa chọn đầu là đủ cho hầu hết app. Để chọn, bạn nghĩ xem khi mất bên cha thì bên con **còn ý nghĩa** không. Trang của một cuốn sổ thì không, nên dùng «.cascade». Hoá đơn đã thu tiền thì vẫn còn, nên dùng «.nullify».`],
      v: ['tabs', { title: 'Xoá khách An, đang có ba phiếu', tabs: [
        { name: 'Trước khi xoá', s: { c: 1, r: 3, t: 1 }, n: 'An có ba phiếu.' },
        { name: '.nullify', s: { c: 0, r: 3, t: 0 }, n: 'Ba phiếu còn nguyên nhưng không thuộc về ai. Cách này hợp khi phiếu vẫn có ý nghĩa riêng, như để tính doanh thu.' },
        { name: '.cascade', s: { c: 0, r: 0, t: 0 }, n: 'Phiếu bị xoá theo khách. Cách này hợp khi bên con không còn nghĩa gì nếu thiếu bên cha.' }] }] },
    { t: 'Chạy thử .cascade', s: '.cascade', g: 'c', d: [`
«Customer» dùng trong khoá này đặt «.cascade» cho mảng «rentals», nên xoá khách thì phiếu mất theo.

Luật này chỉ đi **một chiều**, từ bên khai báo sang bên kia. Xoá một tờ phiếu thì khách vẫn còn nguyên. Chính vì vậy phải ghi đúng phía: nếu đặt nhầm «.cascade» lên «customer» của phiếu, xoá một tờ phiếu sẽ kéo theo cả khách.

Trong bài tập cuối chương, bạn sẽ đổi sang «.nullify» để giữ phiếu lại mà tính doanh thu.`],
      v: ['trace', { title: 'Xoá khách, phiếu mất theo', code: swift({ run: 'phiếu: 2\nkhách: 0 phiếu: 0' })`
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
        { l: [1, 2, 3], s: { c: 1, r: 0 }, n: 'Có một khách, chưa có phiếu nào.' },
        { l: [4, 5, 6], s: { c: 1, r: 2 }, n: 'Bạn gán hai phiếu cho khách. Vì đã gắn với khách nên phiếu tự vào context, không cần «insert».' },
        { l: [7, 8, 9, 10], s: { c: 1, r: 2 }, o: 'phiếu: 2', n: 'Trong kho có hai phiếu.' },
        { l: [11, 12], s: { c: 0, r: 0 }, n: 'Bạn chỉ xoá khách, và «.cascade» trên «rentals» kéo theo cả phiếu.' },
        { l: [13, 14], s: { c: 0, r: 0 }, o: 'khách: 0 phiếu: 0', n: 'Không còn phiếu nào bị bỏ lại.' }] }] },
    { t: '.deny không chặn được việc xoá', s: 'Tự kiểm tra', g: 'v', d: [`
Tài liệu nói «.deny» chặn việc xoá khi còn phiếu. Nhưng khi chạy thử trên macOS 27, khách **vẫn bị xoá** mà không có lỗi nào:`, swift({ title: '.deny trên macOS 27', run: 'khách còn: 0' })`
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
Riêng «delete(model:)» thì gặp luật «.deny» lại báo lỗi. Vì hai cách xoá không giống nhau, luật nào quan trọng với app thì bạn nên **tự kiểm tra trong code**. Làm vậy bạn còn biết được lý do để nói với người dùng:`, swift({ run: 'Còn 1 phiếu chưa trả' })`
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
}`] },
    { t: 'Xoá hàng loạt khi có quan hệ', s: 'Xoá hàng loạt', g: 'v', d: [`
Cuối năm, tiệm muốn xoá sạch phiếu cũ. Đọc hàng nghìn phiếu lên rồi xoá từng cái thì chậm, nên bạn dùng «delete(model:)» đã học ở chương 4. Lần này lệnh đó báo lỗi “Constraint trigger violation”, và không phiếu nào bị xoá.

Lý do nằm ở cách nó làm việc. Khi bạn xoá từng object, SwiftData gỡ phiếu ra khỏi mảng «rentals» của khách trước rồi mới xoá. Còn «delete(model:)» xoá thẳng các dòng trong kho, không có ai gỡ giúp. Vì «rentals» được khai báo là mảng **không optional**, kho coi đó là phần bắt buộc phải có của khách và từ chối cả lệnh.

Tuỳ việc cần làm mà bạn chọn một trong ba cách:

- Xoá cả khách lẫn phiếu thì xoá **khách trước**. Phiếu của họ mất theo nhờ «.cascade», rồi bạn xoá hàng loạt những phiếu còn sót.
- Chỉ xoá phiếu thì đọc các phiếu đó lên, xoá từng phiếu rồi lưu một lần.
- Khai báo mảng là optional, «var rentals: [Rental]? = []», thì xoá hàng loạt được ngay. Model có đồng bộ iCloud vốn đã phải viết như vậy (chương 25).

~ Muốn huỷ cả xấp phiếu thì trước hết phải gạch chúng khỏi trang của từng khách. Bỏ qua việc đó, trang của khách sẽ ghi những phiếu không còn tồn tại.`, apple('documentation/swiftdata/schema/relationship/deleterule-swift.enum', 'DeleteRule', 'documentation/swiftdata/modelcontext/delete(model:where:includesubclasses:)', 'delete(model:where:includeSubclasses:)')],
      v: ['trace', { title: 'Phiếu trước hay khách trước', code: swift({ run: 'bị từ chối, còn 2 phiếu\nxoá khách, còn 1 phiếu\nxoá phiếu, còn 0 phiếu' })`
let context = try openShop(Customer.self, Rental.self)
let an = Customer(name: "An")
context.insert(an)
an.rentals = [Rental(title: "Conan", days: 2)]
context.insert(Rental(title: "Shin", days: 1))
try context.save()
func left(_ context: ModelContext) throws -> String {
    let all = FetchDescriptor<Rental>()
    return "còn \(try context.fetchCount(all)) phiếu"
}

do {
    try context.delete(model: Rental.self)
} catch {
    print("bị từ chối,", try left(context))
}
try context.delete(model: Customer.self)
print("xoá khách,", try left(context))
try context.delete(model: Rental.self)
print("xoá phiếu,", try left(context))`, frames: [
        { l: [2, 3, 4, 5, 6], s: { c: 1, r: ['Conan', 'Shin'], t: 1 }, n: 'An đang giữ phiếu “Conan”. Phiếu “Shin” thì không gắn với ai, vì khách của nó đã bị xoá từ trước.' },
        { l: [12, 13, 14, 15, 16], s: { c: 1, r: ['Conan', 'Shin'], t: 1, no: 1 }, o: 'bị từ chối, còn 2 phiếu', n: 'Phiếu “Conan” còn nằm trong «rentals» của An, nên kho từ chối cả lệnh. Phiếu “Shin” cũng không bị xoá.' },
        { l: [17, 18], s: { c: 0, r: ['Shin'] }, o: 'xoá khách, còn 1 phiếu', n: 'Xoá khách thì không vướng gì. «.cascade» kéo theo phiếu “Conan”.' },
        { l: [19, 20], s: { c: 0, r: [] }, o: 'xoá phiếu, còn 0 phiếu', n: 'Phiếu còn lại không gắn với ai, nên giờ xoá hàng loạt được.' }] }] }],
  quiz: [
    { q: 'Nếu không ghi «deleteRule» mà xoá khách thì phiếu sẽ ra sao?', a: ['Phiếu bị xoá theo khách luôn', 'Còn, «customer» thành «nil»', 'Khách không xoá được vì còn phiếu'], c: 1, w: 'Mặc định là «.nullify».' },
    { q: 'App bán hàng xoá một khách thì doanh thu tháng trước bỗng giảm. Vì sao?', a: ['Quan hệ với hoá đơn đặt «.cascade» nên hoá đơn mất theo', 'Doanh thu bị tính lại theo múi giờ khác sau khi xoá', 'Bảng hoá đơn thiếu «#Index» nên cộng sót vài dòng'], c: 0, w: 'Hoá đơn có ý nghĩa riêng nên phải dùng «.nullify», và chép sẵn tên khách vào hoá đơn nếu cần.' },
    { q: 'Bạn muốn cấm xoá khách còn nợ truyện. Cách nào chắc chắn nhất?', a: ['Đặt «.deny» cho quan hệ', 'Tự kiểm tra trước khi «delete»', 'Đặt «.noAction» cho quan hệ'], c: 1, w: 'Cách này vừa chắc, vừa cho bạn biết lý do để nói với người dùng.' },
    { q: 'Bạn đặt nhầm «.cascade» ở phía phiếu thuê: «@Relationship(deleteRule: .cascade) var customer: Customer?». Khi xoá một phiếu thì sao?', a: ['Chỉ mất phiếu đó, khách vẫn còn nguyên', 'Khách cũng bị xoá theo phiếu đó', 'Lỗi biên dịch, vì «customer» là optional'], c: 1, w: 'Luật này nghĩa là xoá bên này thì xoá luôn bên kia, nên đặt ngược chiều là mất dữ liệu. Nếu phía khách cũng có «.cascade» thì mọi phiếu khác của khách cũng mất nốt.' },
    { q: 'Nút “Xoá hết phiếu” gọi «delete(model: Rental.self)». Lúc thử với vài phiếu không gắn với khách thì chạy tốt, còn máy người dùng thì báo “Constraint trigger violation”. Vì sao?', a: ['Kho trên máy người dùng đã bị hỏng một phần', 'Phiếu còn nằm trong mảng «rentals» không optional', 'Thiếu một lần «save()» trước khi gọi lệnh xoá'], c: 1, w: 'Bạn xoá khách trước, hoặc đọc phiếu lên rồi xoá từng cái. Dữ liệu dùng để thử cũng nên có quan hệ giống dữ liệu thật.' }]
},
{
  id: 'kieu-luu', name: 'Lưu enum, struct và ảnh', sum: 'Chọn kiểu cho từng thuộc tính, để lưu được, lọc được mà tệp dữ liệu không phình to.',
  steps: [
    { t: 'Kiểu nào lưu được', s: 'Kiểu lưu được', g: 'k', d: [`
Bạn lưu thẳng được «String», các kiểu số, «Bool», «Date», «Data», «URL», «UUID», mảng và optional của chúng, cùng mọi kiểu **Codable** bạn tự viết.

Gặp kiểu khác, macro báo lỗi ngay lúc biên dịch. Khi đó bạn lưu một dạng đơn giản hơn, như mã màu thay cho «UIColor», hay «Data» thay cho «UIImage».

! Mảng thì lưu được, nhưng bạn **đừng lọc theo nó**. Trên macOS 27, «$0.tags.contains("mới")» trong «#Predicate» làm app dừng. Nếu cần lọc theo nhãn, bạn tách nhãn ra một model riêng rồi nối bằng quan hệ nhiều–nhiều như ở chương 12.`],
      v: ['sorter', { title: 'Khai báo thẳng trong @Model được không?', ask: 'Thuộc tính này lưu được không?', yes: 'Được', no: 'Không', items: [
        { code: 'var tags: [String]', yes: true, why: 'Mảng của các kiểu đơn giản thì lưu được.' },
        { code: 'var cover: UIImage', yes: false, why: 'Kiểu này không theo Codable, nên bạn lưu «Data» của ảnh.' },
        { code: 'var due: Date?', yes: true, why: 'Kiểu gốc lưu được thì optional của nó cũng lưu được.' },
        { code: 'var onReturn: () -> Void', yes: false, why: 'Hàm không phải là dữ liệu.' },
        { code: 'var link: URL', yes: true, why: '«URL» được hỗ trợ sẵn.' }] }] },
    { t: 'Lưu và lọc theo enum', s: 'Enum', g: 'm', d: [`
Nếu bạn lưu tình trạng của truyện bằng chữ, sẽ có ngày một nơi ghi «"rách"» còn nơi khác ghi «"rach"», và điều kiện lọc bỏ sót cuốn ấy. Tình trạng chỉ có vài giá trị cố định, nên bạn dùng một enum «String, Codable», gõ sai là trình biên dịch báo ngay.

Trong kho, SwiftData ghi **chữ** của case đó, như «torn». **Từ iOS 27**, bạn lọc thẳng theo enum được:`, swift({ title: 'Lọc theo enum, từ iOS 27', run: '["Conan"]' })`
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

let torn = Condition.torn
print(try context.fetch(FetchDescriptor<Comic>(
    predicate: #Predicate { $0.condition == torn }
)).map(\.title))`, `
Bạn phải đặt «.torn» vào một biến trước như trên. Viết thẳng «$0.condition == .torn» trong «#Predicate» thì không biên dịch được.

Nếu app còn chạy trên iOS cũ hơn, bạn lưu chữ của case vào một thuộc tính riêng, rồi thêm một computed property để phần còn lại của app vẫn dùng enum:`, swift({ title: 'Lọc được trên mọi phiên bản', run: '["Conan"]' })`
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
! App đã phát hành thì đừng đổi tên case, vì dữ liệu cũ vẫn ghi chữ cũ và sẽ không khớp với case nào. Lọc thì không ra, còn đọc tới thuộc tính đó là **app dừng**. Muốn đổi tên trong code, bạn giữ lại chữ cũ bằng cách viết «case damaged = "torn"».`],
      v: ['tabs', { title: 'Lưu tình trạng “rách bìa”', tabs: [
        { name: 'Bằng chữ tự do', s: { r: ['rách', 'rach', 'Rách'], hit: [1, 0, 0] }, n: 'Ba nơi ghi ba kiểu. Lọc «== "rách"» chỉ ra một cuốn.' },
        { name: 'Bằng enum', s: { r: ['torn', 'torn', 'torn'], hit: [1, 1, 1] }, n: 'Chỉ có một cách ghi, nên lọc là ra đủ.' },
        { name: 'Đổi tên case', s: { r: ['torn', 'torn', 'torn'], hit: [0, 0, 0], k: 'damaged' }, n: 'Code tìm «damaged», còn kho vẫn ghi «torn», nên không cuốn nào khớp.' }] }] },
    { t: 'Lưu một struct nhỏ', s: 'Struct Codable', g: 'm', d: [`
Khi có vài giá trị luôn đi cùng nhau, bạn gom chúng vào một struct **Codable**. SwiftData tách struct đó thành từng cột trong bảng của truyện, nên bạn vẫn lọc được theo từng phần.`, swift({ run: '["Conan"]' })`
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
Bạn cần «nonisolated» khi làm trong **dự án app mới** của Xcode, nơi mọi kiểu mặc định thuộc main actor. SwiftData phải mã hoá struct này ở bất cứ đâu, nên thiếu từ đó là báo lỗi. Trong dự án dòng lệnh thì có hay không đều được.

Vì mỗi phần của struct là một cột, thêm một phần mới vào struct cũng là đổi cấu trúc kho. Phần mới phải là optional. Với thuộc tính của model thì ghi giá trị mặc định là đủ (chương 20), còn với phần nằm trong struct thì ghi rồi kho cũ vẫn không mở được.

Còn khi nào thì nên tạo hẳn một model? Bạn xem dữ liệu đó có **đứng một mình** được không, và có nơi nào khác cùng dùng nó không:

- Vị trí trên kệ chỉ có nghĩa với đúng cuốn đó, nên dùng struct.
- Khách hàng thì có nhiều phiếu cùng trỏ tới, nên dùng model.`] },
    { t: 'Lưu kiểu của thư viện khác', s: '.codable', g: 'm', d: [`
Có những kiểu Codable không phải do bạn viết, bên trong phức tạp hoặc có thể thay đổi, như mã địa điểm của MapKit. SwiftData không tách chúng thành cột được, và app dừng ngay lúc mở kho.

**Từ iOS 27**, bạn thêm «@Attribute(.codable)» cho những thuộc tính đó. SwiftData sẽ mã hoá cả giá trị thành một khối dữ liệu mà không cần biết bên trong có gì.`, swift({ run: '["đọc tại chỗ", "mang về"]' })`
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
Vì là một khối nên bạn **không lọc, cũng không sắp xếp** theo thuộc tính này được. Khi kiểu đó đổi cấu trúc, SwiftData cũng không chuyển dữ liệu cũ giúp bạn, kiểu đó phải tự đọc được dạng cũ của mình.

! Với kiểu do chính bạn viết thì đừng dùng cách này. Bạn sẽ mất hết khả năng lọc và sắp xếp mà chẳng được gì.`] },
    { t: 'Lưu ảnh ra tệp riêng', s: 'Ảnh lớn', g: 'm', d: [`
Mỗi ảnh nặng vài MB, nếu nằm chung trong cơ sở dữ liệu thì tệp kho sẽ phình ra. Bạn thêm «.externalStorage» để SwiftData được phép cất ảnh thành **tệp riêng** bên cạnh, còn code sử dụng thì không đổi gì.`, swift({ run: '500000' })`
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
Ảnh nhỏ thì SwiftData vẫn để trong cơ sở dữ liệu, vì mở hàng nghìn tệp tí hon còn chậm hơn. Khi chạy thử, ảnh 110 KB vẫn nằm trong kho, còn ảnh 130 KB đã được tách ra tệp riêng.

Với danh sách, bạn nên lưu thêm một ảnh thu nhỏ (thumbnail) ở thuộc tính khác, vì giải nén ảnh gốc cho cả 50 dòng thì cuộn sẽ giật.

~ Kệ ngoài chỉ để bìa nhỏ, còn áp phích khổ lớn cất trong tủ, ai hỏi mới lấy ra.`],
      v: ['tabs', { title: 'Tệp kho với 200 ảnh bìa', tabs: [
        { name: 'Để thẳng', s: { d: 400, o: 0 }, n: 'Ảnh nằm trong cơ sở dữ liệu nên tệp kho rất nặng, sao chép hay chuyển đổi đều chậm.' },
        { name: '.externalStorage', s: { d: 1, o: 400 }, n: 'Cơ sở dữ liệu nhẹ hẳn, vì chỉ ghi ảnh nằm ở tệp nào.' }] }] },
    { t: 'Các lựa chọn khác của @Attribute', s: '@Attribute', g: 't', d: [`
Bạn đã dùng «.externalStorage» và «.codable». «@Attribute» còn vài lựa chọn nữa, khi nào cần thì quay lại bảng này tìm.`,
      table('Lựa chọn|Dùng khi', [
        ['«.unique»', 'Không cho hai object có cùng giá trị ở thuộc tính này (chương 15)'],
        ['«originalName:»', 'Đổi tên thuộc tính mà không mất dữ liệu cũ (chương 20)'],
        ['«hashModifier:»', 'Theo tài liệu là để báo thuộc tính đã khác bản trước dù khai báo y như cũ. Khi chạy thử trên macOS 27, bước chuyển đổi vẫn không chạy, nên thêm hẳn một thuộc tính mới thì chắc hơn'],
        ['«.preserveValueOnDeletion»', 'Vẫn muốn biết giá trị này sau khi object đã bị xoá (chương 22)'],
        ['«.allowsCloudEncryption»', 'Mã hoá giá trị khi đưa lên iCloud (chương 25)'],
        ['«.spotlight»', 'Để người dùng tìm thấy nội dung này từ ô tìm kiếm của iPhone'],
        ['«.ephemeral»', 'Không ghi xuống đĩa, nhưng context vẫn biết là đã đổi'],
        ['«.transformable(by:)»', 'Lưu một kiểu không theo Codable, bằng một «ValueTransformer» bạn tự viết']]), `
«.ephemeral» dễ nhầm với «@Transient», vì cả hai đều không ghi xuống đĩa. Khác nhau ở chỗ đổi một thuộc tính «.ephemeral» thì «hasChanges» thành «true» và lần «save()» sau vẫn chạy, còn đổi thuộc tính «@Transient» thì context không hay biết gì. Hầu hết trường hợp bạn chỉ cần «@Transient».

! «.allowsCloudEncryption» chỉ bảo vệ dữ liệu trên iCloud. Mật khẩu và token thì phải cất trong **Keychain**, vì tệp kho trên máy không được mã hoá riêng.`, apple('documentation/swiftdata/schema/attribute/option', 'Attribute.Option', 'videos/play/wwdc2026/274/', 'WWDC26: What’s new in SwiftData')] }],
  quiz: [
    { q: 'Lưu «UIImage» vào model thế nào?', a: ['Khai báo thẳng «var cover: UIImage»', 'Lưu «Data», thêm «.externalStorage»', 'Không lưu được, chỉ lưu được đường dẫn'], c: 1, w: '«UIImage» không theo Codable, và ảnh lớn cũng nên nằm ngoài cơ sở dữ liệu.' },
    { q: 'Địa chỉ của khách gồm đường, quận, thành phố. Nên lưu thế nào?', a: ['Một struct Codable trong «Customer»', 'Một model «Address» nối bằng quan hệ', 'Một chuỗi JSON trong một thuộc tính'], c: 0, w: 'Địa chỉ chỉ có nghĩa cùng với khách đó. Struct được tách thành cột nên vẫn lọc theo quận được, còn chuỗi JSON thì không.' },
    { q: 'Thuộc tính «@Attribute(.codable)» có lọc bằng «#Predicate» được không?', a: ['Có, lọc được theo từng phần bên trong', 'Không, kho chỉ thấy một khối đóng kín', 'Có, nhưng chỉ khi so bằng dấu «==»'], c: 1, w: 'SwiftData mã hoá cả giá trị thành một khối dữ liệu, nên bạn không lọc và cũng không sắp xếp theo thuộc tính này được.' },
    { q: 'Bản 2 đổi tên case «torn» thành «damaged». Cập nhật xong, mục “Rách bìa” của người dùng bỗng trống. Vì sao?', a: ['Kho không lọc được theo enum nên trả về rỗng', 'Kho vẫn ghi chữ “torn” nên không cuốn nào khớp', 'Phải xoá app rồi cài lại thì enum mới có tác dụng'], c: 1, w: 'Viết «case damaged = "torn"» thì code có tên mới mà dữ liệu cũ vẫn đọc được.' }]
},
{
  id: 'duy-nhat', name: 'Chống trùng và tìm nhanh', sum: 'Để kho tự gộp dữ liệu trùng bằng .unique và #Unique, và tìm nhanh hơn bằng #Index.',
  steps: [
    { t: 'Không cho trùng với .unique', s: '.unique', g: 'k', d: [`
Nếu app tải danh sách truyện từ mạng hai lần, bạn sẽ có hai cuốn “Conan”. Tự kiểm tra trước khi thêm cũng được, nhưng quên một nơi là dữ liệu trùng. Tốt hơn là để **kho** giữ luật này.

Mỗi cuốn truyện có một mã ISBN riêng. Khi bạn đánh dấu mã đó bằng «@Attribute(.unique)», kho không bao giờ có hai cuốn cùng mã.

Thêm một cuốn **trùng mã** cũng không phải là lỗi. Lúc «save()», cuốn mới **ghi đè** giá trị lên cuốn cũ. Cách làm này gọi là **upsert** (ghép từ update và insert): có rồi thì cập nhật, chưa có thì thêm.

! Ghi đè ở đây là ghi đè **mọi** thuộc tính. Nếu cuốn mới có «note» trống thì ghi chú người dùng đã viết ở cuốn cũ cũng mất. Khi cần giữ lại phần nào đó, bạn tìm cuốn cũ trước rồi sửa từng thuộc tính. Riêng quan hệ thì không mất, cuốn cũ đang nối với object nào thì vẫn nối với object đó.`],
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
        { l: [14, 15], s: { a: '5', b: '7', d: '5' }, o: 'trước save: 2', n: 'Bạn thêm một cuốn trùng mã. Luật chỉ được xét lúc lưu, nên trong context đang tạm có hai cuốn.' },
        { l: [16, 17], s: { a: '7', b: '', d: '7' }, o: 'sau save: 1', n: 'Lúc lưu, kho thấy trùng mã và gộp lại.' },
        { l: [18], s: { a: '7', b: '', d: '7' }, o: 'giá: 7', n: 'Giá trị mới được giữ lại.' }] }] },
    { t: 'Không cho trùng cả cặp cột', s: '#Unique', g: 'm', d: [`
Có khi từng cột thì được trùng, chỉ **cả cặp** mới không được. Chẳng hạn có nhiều cuốn tên “Conan”, cũng có nhiều cuốn “tập 1”, nhưng “Conan tập 1” thì chỉ có một.

**#Unique** (từ iOS 18) nhận những nhóm cột như vậy, và bạn đặt nó ngay trong class.`, swift({ run: '["1: 6", "2: 5"]' })`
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
! iCloud không hỗ trợ «.unique» và «#Unique». Nếu có ý định đồng bộ, bạn phải tự kiểm tra trùng như trong bài tập ở chương 5.`] },
    { t: 'Tìm nhanh hơn với #Index', s: '#Index', g: 'm', d: [`
Khi bạn tìm theo «title» trong mười nghìn cuốn, kho phải xem **từng cuốn một**. **#Index** (từ iOS 18) bảo kho giữ thêm một mục lục (index) đã xếp sẵn, để nhảy thẳng tới dòng cần tìm.`, swift({ run: '1' })`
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
Mỗi mảng trong «#Index» là một mục lục. Mục lục «[\\.price, \\.title]» hợp khi bạn lọc theo giá rồi sắp theo tên.

~ Giống phần tra cứu theo vần ở cuối sách: tìm một từ thì nhanh hẳn, nhưng thêm một trang mới là phải sửa cả phần đó.

Vì vậy bạn chỉ nên đặt mục lục cho những cột **hay lọc hoặc hay sắp xếp**, bởi nó chiếm thêm dung lượng và làm mỗi lần ghi chậm đi một chút. Riêng cột «.unique» đã có mục lục sẵn.

Mục lục chỉ giúp khi so sánh từ đầu giá trị, như «==», «<», hay sắp xếp. Với «contains» hoặc «localizedStandardContains», kho vẫn phải xem từng dòng.

Khi đo thử với 100.000 cuốn, tìm đúng một tên mất 11 tới 21 mili giây nếu không có mục lục, và dưới 1 mili giây nếu có. Đổi lại, thêm từng ấy cuốn chậm đi khoảng 7%.

Dữ liệu có toạ độ thì cần một loại mục lục khác. Khi tìm các tiệm nằm trong khung bản đồ đang hiện, bạn phải lọc theo hai chiều cùng lúc, và «.rtree» sinh ra cho việc đó: «#Index<Shop>(.rtree([\\.latitude, \\.longitude]))». Hai cột này phải khai báo kiểu «Float», để «Double» thì app dừng ngay lúc mở kho.`, apple('documentation/swiftdata/index(_:)-74ia2', '#Index', 'documentation/swiftdata/unique(_:)', '#Unique', 'videos/play/wwdc2024/10137/', 'WWDC24: What’s new in SwiftData')],
      v: ['tabs', { title: 'Tìm một cuốn trong 10.000', tabs: [
        { name: 'Không có mục lục', s: { n: '10.000', c: 'red' }, n: 'Phải xem từng cuốn một.' },
        { name: 'Có #Index', s: { n: '14', c: 'sage' }, n: 'Mục lục đã xếp theo thứ tự, mỗi lần so bỏ được một nửa, nên chỉ khoảng 14 lần là tới.' }] }] }],
  quiz: [
    { q: 'Bạn thêm một cuốn trùng mã «.unique» rồi «save()» thì sao?', a: ['Lệnh «save()» ném lỗi trùng mã', 'Gộp vào cuốn cũ, lấy giá trị mới', 'Giữ cả hai cuốn, cuốn sau có mã khác'], c: 1, w: 'Cách gộp này gọi là upsert.' },
    { q: 'Mỗi lần tải lại danh sách từ server, ghi chú người dùng viết cho từng cuốn lại biến mất. Vì sao?', a: ['Server gửi lệnh xoá ghi chú trên từng máy', 'Cuốn mới ghi đè mọi thuộc tính, kể cả «note»', 'Autosave chưa kịp ghi thì app đã tải lại'], c: 1, w: 'Cuốn tải về không có ghi chú, nên khi trùng mã, ghi chú trống đè lên ghi chú cũ. Bạn tìm cuốn cũ trước rồi chỉ sửa những thuộc tính mà server có. Chương 19 làm cách này.' },
    { q: '«#Unique<Volume>([\\.series, \\.number])» cấm điều gì?', a: ['Hai cuốn trùng «series», dù «number» khác', 'Hai cuốn trùng «number», dù «series» khác', 'Hai cuốn trùng cả «series» lẫn «number»'], c: 2, w: 'Các cột trong cùng một mảng được xét chung với nhau.' },
    { q: 'Bạn đặt «#Index» cho cả mười thuộc tính của model cho chắc. Hậu quả là gì?', a: ['Tìm gì cũng nhanh mà không mất gì thêm', 'Lần ghi nào cũng phải sửa mười mục lục', 'Lỗi biên dịch, vì chỉ được đặt cho năm cột'], c: 1, w: 'Có mục lục thì đọc nhanh hơn, nhưng ghi chậm đi và kho to ra, nên bạn chỉ đặt cho cột hay lọc hoặc hay sắp xếp.' }]
},
{
  id: 'ke-thua', name: 'Model kế thừa model', sum: 'Truyện, tạp chí và hộp trò chơi có phần chung. Khi nào thì nên dùng class cha, khi nào thì không.',
  steps: [
    { t: 'Model cha và model con', s: 'Model con', g: 'k', d: [`
Tiệm bắt đầu cho thuê cả tạp chí lẫn cờ tỉ phú. Mặt hàng nào cũng có tên, có giá, và chủ tiệm muốn xem tất cả trong **một danh sách**.

**Từ iOS 26**, một «@Model» kế thừa được từ model khác. Bạn để phần chung ở class cha, phần riêng ở class con. Khi lấy theo class cha, bạn nhận được **tất cả**, còn lấy theo class con thì chỉ ra loại đó.`, swift({ run: '3\n["Conan"]' })`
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
- Bạn phải khai báo cả cha lẫn con cho container.

Trong kho, mọi loại nằm chung **một bảng**, có thêm một cột ghi dòng đó thuộc loại nào. Nhờ vậy lấy theo class cha chỉ cần đọc một bảng.`],
      v: ['tabs', { title: 'Lấy theo kiểu nào?', tabs: [
        { name: 'FetchDescriptor<Item>', s: { on: [1, 1, 1] }, n: 'Lấy theo class cha thì ra mọi mặt hàng, kể cả của class con.' },
        { name: 'FetchDescriptor<Book>', s: { on: [1, 0, 0] }, n: 'Chỉ có sách.' },
        { name: 'FetchDescriptor<Game>', s: { on: [0, 1, 0] }, n: 'Chỉ có trò chơi.' }] }] },
    { t: 'Lọc theo loại con', s: 'Lọc theo loại', g: 'm', d: [`
Khi lấy theo class cha nhưng chỉ muốn một loại con, bạn dùng «is» trong «#Predicate». Còn nếu điều kiện nằm ở **phần riêng của class con** thì bạn lấy thẳng theo class con.`, swift({ run: '["Cờ tỉ phú"]\n["Cờ tỉ phú"]' })`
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
Ở code Swift bình thường, bạn viết «if let game = item as? Game» để đọc phần riêng, chẳng hạn khi vẽ từng dòng trong danh sách chung.

! Dùng «as?» trong «#Predicate» thì biên dịch được nhưng kho không hỗ trợ, và «fetch» ném lỗi «unsupportedPredicate».`] },
    { t: 'Khi nào nên kế thừa', s: 'Có nên kế thừa?', g: 'q', d: [`
Kế thừa buộc các model vào nhau rất chặt, sửa class cha là mọi class con bị ảnh hưởng. Hơn nữa, vì nằm chung một bảng nên khi có quá nhiều loại khác nhau, bảng sẽ rất rộng mà phần lớn ô để trống.

Nó đáng dùng khi bạn **vừa** hay xem chung tất cả các loại, **vừa** hay xem riêng từng loại. Nếu chỉ cần một trong hai thì có cách đơn giản hơn. Ba câu hỏi bên cạnh sẽ giúp bạn quyết định.`, apple('videos/play/wwdc2025/291/', 'WWDC25: Inheritance and schema migration', 'documentation/swiftdata/adopting-inheritance-in-swiftdata', 'Adopting inheritance in SwiftData')],
      v: ['decide', { title: 'Chia sẻ phần chung bằng cách nào?', nodes: {
        start: { q: 'B có đúng “là một loại” A không? (Chẳng hạn trò chơi là một mặt hàng.)', y: 'both', n: 'proto' },
        proto: { r: 'Protocol', d: 'Nếu chỉ chung vài thuộc tính trùng tên thì bạn để hai model riêng, cùng theo một protocol.' },
        both: { q: 'Bạn có hay cần xem lẫn lộn tất cả các loại trong một danh sách không?', y: 'more', n: 'proto' },
        more: { q: 'Các loại có nhiều thuộc tính riêng không?', y: 'inh', n: 'enu' },
        inh: { r: 'Kế thừa', d: 'Lấy theo cha thì ra tất cả, lấy theo con thì ra riêng. Cần iOS 26 trở lên.' },
        enu: { r: 'Một model và một enum', d: 'Thêm một thuộc tính «kind» là đủ, vừa đơn giản vừa chạy trên mọi phiên bản.' } } }] }],
  quiz: [
    { q: '«FetchDescriptor<Item>» trả về gì khi có class con «Game»?', a: ['Chỉ những «Item» không thuộc loại con', 'Mọi loại, gồm cả «Game»', 'Lỗi, vì phải chọn một loại con'], c: 1, w: 'Lấy theo class cha thì nhận được mọi loại con.' },
    { q: 'Vì sao class con phải có «@available»?', a: ['Để SwiftData đọc class con nhanh hơn', 'Kế thừa chỉ có từ iOS 26', 'Vì class con không được là «final»'], c: 1, w: 'Macro bắt buộc bạn ghi rõ phiên bản.' },
    { q: 'Hai loại hàng chỉ khác nhau một cái nhãn thì nên làm gì?', a: ['Hai class con, mỗi loại một class', 'Một model có enum «kind»', 'Hai container, mỗi loại một kho'], c: 1, w: 'Khi không có thuộc tính riêng, kế thừa chỉ thêm rắc rối.' },
    { q: 'Truyện và khách hàng đều có «name» và «createdAt». Cho cả hai kế thừa một model «Thing» có hợp lý không?', a: ['Có, vì đỡ phải viết lại hai thuộc tính ở cả hai bên', 'Không, hai loại chỉ tình cờ trùng tên thuộc tính', 'Có, miễn là app chỉ hỗ trợ từ iOS 26 trở lên'], c: 1, w: 'Kế thừa dành cho quan hệ “là một loại”, mà khách thì không phải một loại hàng như truyện. Nó còn buộc hai model vào nhau ngay trong kho. Nếu chỉ chung tên thuộc tính thì một protocol là đủ.' }]
});
