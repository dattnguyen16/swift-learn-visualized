/* Phần IV. Chia việc và báo tin */
part('Chia việc và báo tin',
{
  id: 'strategy', name: 'Strategy: đổi cách tính giá', sum: 'Tách một chuỗi if tính giá thành nhiều cách tính rời nhau, thêm cách mới mà không làm sai những cách cũ.',
  goals: ['Tách được một chuỗi if thành các cách tính đổi được lúc app đang chạy', 'Chọn được giữa protocol, closure và một câu switch', 'Phân biệt được Strategy với Template Method khi gặp trong SDK của Apple'],
  mine: 'Tìm trong app một hàm có nhiều «if» hoặc «case» cùng trả về một loại kết quả, như tính giá, xếp danh sách hay chọn màu. Mở lịch sử Git của hàm đó rồi đếm số lần nó bị sửa trong ba tháng qua. Quá ba lần thì nó là hàm đầu tiên nên tách.',
  steps: [
    { t: 'Thêm giá thành viên thì khách quen lại phải trả đắt hơn', s: 'Chuỗi if che nhau', g: 'v', src: ['rg-strategy', 'chay', 'tinh'], d: [`
Khách ở từ 7 đêm được bớt 10%. Tuần này khách sạn mở thẻ thành viên, bớt 5%, nên bạn thêm một dòng «if» lên đầu hàm tính giá:`, swift({ title: 'Dòng mới nằm trên cùng', run: 'khách thường 5.040.000đ\nthành viên 5.320.000đ' })`
struct Stay {
    let nights: Int, base: Int
    var isMember = false, isHoliday = false
}

func price(for stay: Stay) -> Int {
    let total = stay.nights * stay.base
    if stay.isMember { return total * 95 / 100 }  // mới thêm
    if stay.isHoliday { return total * 130 / 100 }
    if stay.nights >= 7 { return total * 90 / 100 }
    return total
}
var week = Stay(nights: 7, base: 800_000)
print("khách thường", vnd(price(for: week)))
week.isMember = true
print("thành viên", vnd(price(for: week)))`, `
Có thẻ thành viên mà lại phải trả thêm ${calc('5320000 - 5040000', '280.000')}đ. Nhánh nào đúng trước thì «return» luôn, nên dòng mới che mất phần giảm cho người ở dài ngày.

Dòng mới không sai, và dòng cũ cũng không sai. Lỗi nằm ở **thứ tự** giữa chúng, nên ai muốn thêm một loại giá đều phải đọc và hiểu cả hàm. Hai người cùng thêm hai loại giá trong một tuần thì còn phải ngồi gỡ xung đột khi gộp code.

@ Không có gì báo lỗi cả. Chỉ có vài khách quen gọi lên hỏi vì sao làm thẻ xong thì giá lại cao hơn hôm qua.`],
      v: mix_('Đơn này rơi vào nhánh nào?', [['Đơn này', ['có thẻ thành viên', 'vào ngày lễ', 'ở 7 đêm'], [2]]], k => {
        const [mem, hol, long] = [0, 1, 2].map(i => k.includes(i)), full = (long ? 7 : 2) * 800000, hit = mem ? 0 : hol ? 1 : long ? 2 : 3;
        const app = full * [95, 130, 90, 100][hit] / 100, want = full * (mem ? 95 : 100) * (hol ? 130 : 100) * (long ? 90 : 100) / 1e6;
        return { defs: [['if isMember', '× 95%', C.amber, hit === 0], ['if isHoliday', '× 130%', C.amber, hit === 1], ['if nights >= 7', '× 90%', C.amber, hit === 2], ['còn lại', '× 100%', C.sage, hit === 3]],
          n: k.length > 1 ? `Đơn này hợp với ${k.length} nhánh, nhưng chỉ nhánh đầu tiên được chạy. ${app > want ? 'Khách trả đắt hơn mức họ được hưởng.' : 'Khách sạn thu thiếu tiền.'}` : k.length ? 'Đơn chỉ hợp với một nhánh, nên kết quả vẫn đúng. Bạn chọn thêm một điều kiện nữa xem sao.' : 'Không nhánh nào hợp thì khách trả nguyên giá.',
          kv: [['App tính', tien(app), app !== want], ['Áp đủ mọi luật', tien(want)]] };
      }, { kv: 1 }) },
    { t: 'Mỗi cách tính là một kiểu, nơi dùng chỉ giữ một cách', s: 'Mỗi cách một kiểu', g: 'm', src: ['rg-strategy', 'chay'], new: { strategy: 'Nhiều cách làm cùng một việc, mỗi cách viết riêng ra, và nơi dùng đổi được cách này lấy cách khác lúc app đang chạy.' }, d: [`
Các nhánh trong hàm cũ đều nhận vào một «Stay» và trả ra một số tiền. Chúng là những **cách làm khác nhau của cùng một việc**, nên bạn cho mỗi cách một kiểu riêng rồi để nơi dùng giữ đúng một cách:`, swift({ title: 'Quote không biết mình đang giữ cách tính nào', run: '5.600.000đ\n6.552.000đ' })`
struct Stay { let nights: Int, base: Int }

protocol PriceRule {
    func price(for stay: Stay) -> Int
}
struct Normal: PriceRule {
    func price(for stay: Stay) -> Int {
        stay.nights * stay.base
    }
}
struct Holiday: PriceRule {
    func price(for stay: Stay) -> Int {
        stay.nights * stay.base * 130 / 100
    }
}
struct Discount: PriceRule {  // bớt trên một cách tính khác
    let percent: Int, rule: any PriceRule
    func price(for stay: Stay) -> Int {
        rule.price(for: stay) * (100 - percent) / 100
    }
}

struct Quote {  // bảng báo giá trên màn hình
    let stay: Stay
    var rule: any PriceRule = Normal()
    var total: Int { rule.price(for: stay) }
}
var quote = Quote(stay: Stay(nights: 7, base: 800_000))
print(vnd(quote.total))
quote.rule = Discount(percent: 10, rule: Holiday())
print(vnd(quote.total))`, `
Trong «Quote» không còn câu «if» nào về ngày lễ. Tuần sau có thêm giá mùa thấp điểm thì bạn viết một struct mới, còn «Quote» và những cách tính cũ giữ nguyên. Cách tổ chức này tên là **strategy**.`, `
<p>«Discount» giữ một cách tính khác ở bên trong rồi bớt phần trăm trên kết quả, đúng kiểu lớp bọc bạn đã viết ở ${to('decorator-2', 'chương 12')}. Nhờ vậy khách vừa có thẻ vừa ở dài ngày được tính cả hai phần giảm, không phần nào che phần nào.</p>`, `
~ Khách hỏi cách ra sân bay. Lễ tân đưa ra ba lựa chọn là taxi, xe buýt và xe của khách sạn. Khách chọn cách nào thì lễ tân cũng chỉ ghi giờ đi vào sổ, và thêm một hãng xe mới không làm cuốn sổ phải kẻ lại.`],
      v: mix_('Đổi cách tính ngay trên màn hình', [['Cách tính', ['Giá thường', 'Ngày lễ', 'Ngày lễ, bớt 10%'], 0], ['Số đêm', ['2 đêm', '7 đêm'], 1]], (r, d) => {
        const n = d ? 7 : 2, full = n * 800000, total = [full, full * 1.3, full * 1.3 * .9][r], code_ = ['Normal()', 'Holiday()', 'Discount(percent: 10, rule: Holiday())'][r];
        return { defs: [['stay', `${n} × 800.000đ`, C.cream], ['rule', ['Normal', 'Holiday', 'Discount(Holiday)'][r], C.lav, 1], ['total', tien(total), C.sage]],
          n: ['«Normal» chỉ nhân số đêm với giá một đêm.', '«Holiday» cộng thêm 30%. «Quote» vẫn hỏi đúng câu cũ và không biết mình vừa được đưa cho cách tính khác.', '«Discount» hỏi «Holiday» trước, rồi bớt 10% trên con số nhận được.'][r], o: `quote.rule = ${code_}\nvnd(quote.total) → ${tien(total)}` };
      }, { lines: 2 }) },
    { t: 'Cách tính chỉ có một hàm thì viết gọn bằng closure', s: 'Viết bằng closure', g: 'm', src: ['rg-strategy', 'sb-closures', 'chay'], d: [`
Protocol «PriceRule» có đúng một hàm, nên mỗi struct ở bước trước chỉ là cái vỏ quanh một hàm. Swift cho bạn cất thẳng hàm vào biến, nên bỏ luôn được cái vỏ:`, swift({ title: 'Bốn cách tính, không struct nào', run: 'Giá thường 5.600.000đ\nNgày lễ 7.280.000đ\nNgày lễ, ở dài 6.552.000đ\nNgày vàng 4.193.000đ' })`
struct Stay { let nights: Int, base: Int }
typealias PriceRule = (Stay) -> Int

func normal(_ stay: Stay) -> Int {
    stay.nights * stay.base
}
func holiday(_ stay: Stay) -> Int {
    normal(stay) * 130 / 100
}
func discount(_ percent: Int,
              on rule: @escaping PriceRule) -> PriceRule {
    { stay in rule(stay) * (100 - percent) / 100 }
}

let rules: [(name: String, rule: PriceRule)] = [
    ("Giá thường", normal),
    ("Ngày lễ", holiday),
    ("Ngày lễ, ở dài", discount(10, on: holiday)),
    ("Ngày vàng", { $0.nights * 599_000 })
]
let stay = Stay(nights: 7, base: 800_000)
for (name, rule) in rules { print(name, vnd(rule(stay))) }`, `
«discount» nhận vào một cách tính và trả ra một cách tính mới. Từ khoá «@escaping» báo rằng closure sẽ được giữ lại để gọi sau khi hàm đã chạy xong. Ngày vàng chỉ có một hôm nên bạn viết luôn tại chỗ, khỏi đặt tên.

Closure có hai điểm yếu so với một kiểu riêng. Swift không so sánh được hai closure với nhau, nên bạn không hỏi được khách đang chọn cách nào. Và closure cũng chỉ có một việc để làm, nên khi cách tính cần thêm tên hay lời giải thích để in lên hoá đơn thì struct tiện hơn.

! Trong app mới, hàm «normal» thuộc main actor. Nếu «PriceRule» là closure «@Sendable» để tính ở luồng khác, compiler báo «loses global actor». Bạn viết «nonisolated» trước «func», vì phép nhân này không đụng gì tới màn hình.`],
      v: ['sorter', { title: 'Closure hay một kiểu riêng?', ask: 'Trường hợp này nên viết bằng gì?', yes: 'Closure', no: 'Kiểu riêng', items: [
        { txt: 'Xếp danh sách phòng theo giá, dùng ở đúng một màn hình.', yes: true, why: 'Chỉ cần một phép so hai phòng, viết ngay tại chỗ là dễ đọc nhất.' },
        { txt: 'Mỗi cách tính giá phải in tên và điều kiện áp dụng lên hoá đơn.', yes: false, why: 'Ngoài phép tính còn có tên và lời giải thích đi kèm, nên một hàm không chở hết.' },
        { txt: 'Màn hình phải tô đậm cách xếp mà khách đang chọn.', yes: false, why: 'Bạn cần so xem cách đang chọn có phải là nút này không, mà closure thì không so sánh được.' },
        { txt: 'Cổng thanh toán có hàm trả tiền, hoàn tiền và xem lịch sử.', yes: false, why: 'Ba hàm phải đi cùng một hãng. Tách thành ba closure rời thì dễ lẫn hãng này với hãng kia.' },
        { txt: 'Giá ngày vàng, chạy đúng một ngày rồi bỏ.', yes: true, why: 'Một dòng tại nơi ghép là đủ, hôm sau xoá đi cũng không để lại tệp nào.' }] }] },
    { t: 'Class cha giữ quy trình, class con điền vài bước', s: 'Template Method', g: 'c', src: ['rg-template-method', 'ap-uivc', 'chay'], new: { 'template method': 'Hàm ở class cha giữ nguyên thứ tự các bước, và chừa vài bước cho class con ghi đè.', hook: 'Hàm mà class cha để trống hoặc làm sẵn việc mặc định, để class con ghi đè khi muốn chen việc của mình vào.' }, d: [`
Có khi các cách làm **giống nhau gần hết**, chỉ khác một hai bước. Hoá đơn nào cũng có đầu trang, tổng tiền và chân trang, riêng hoá đơn công ty thêm mã số thuế ở cuối. Class cha giữ quy trình chung và gọi xuống class con ở những bước được phép khác:`, swift({ title: 'Class con chỉ viết phần chân trang', run: '["KHÁCH SẠN HẢI ÂU", "Tổng 800.000đ"]\n["KHÁCH SẠN HẢI ÂU", "Tổng 800.000đ", "MST 0100000000"]' })`
class Receipt {
    let total: Int
    init(total: Int) { self.total = total }

    final func lines() -> [String] {  // quy trình chung
        [header(), "Tổng \(vnd(total))", footer()]
            .compactMap { $0 }
    }
    func header() -> String { "KHÁCH SẠN HẢI ÂU" }
    func footer() -> String? { nil }  // để trống cho con
}
final class CompanyReceipt: Receipt {
    override func footer() -> String? { "MST 0100000000" }
}
print(Receipt(total: 800_000).lines())
print(CompanyReceipt(total: 800_000).lines())`, `
«lines()» là **template method**. Nó mang chữ «final» nên class con không đổi được thứ tự các bước. «footer()» là một **hook**, class cha để trống sẵn cho class con chen vào.

Trong UIKit bạn gặp hook suốt ngày. Khi màn hình sắp hiện hay vừa ẩn đi, «UIViewController» tự gọi «viewWillAppear» hoặc «viewDidDisappear» của chính nó, để class con của bạn ghi đè và làm thêm việc.

${grid('So về|Template Method|Strategy', [
  ['Phần khác nhau nằm ở', 'Hàm mà class con ghi đè', 'Object hoặc closure được đưa vào'],
  ['Đổi khi app đang chạy', 'Không, object đã tạo thì giữ nguyên kiểu', 'Có, gán cách khác vào là xong'],
  ['Hợp khi', 'Quy trình cố định, chỉ vài bước khác', 'Cả phép tính đều khác']], 'So sánh Template Method với Strategy')}

Code Swift mới nghiêng về Strategy, vì struct không kế thừa được và một kiểu cha phình ra thì khó gỡ. Bạn vẫn cần nhận ra Template Method để đọc code UIKit.`],
      v: seq('Ai viết dòng nào trên hoá đơn?', 'man=Màn_hình boc=Receipt that=CompanyReceipt', {
        'Hoá đơn công ty': [['0>1 ask lines()', 'Màn hình gọi hàm nằm ở class cha.'], ['1 amber header()', 'Class con không ghi đè «header()», nên bản của class cha được chạy.'], ['1 amber dòng tổng tiền', 'Dòng này do class cha viết, class con không có cách nào sửa.'], ['1>2 ask footer()', 'Tới chân trang, class cha gọi xuống. Swift thấy class con đã ghi đè nên chạy bản của con.'], ['2>1 ans MST 0100000000', 'Class con trả về mã số thuế.'], ['1>0 ans 3 dòng', 'Class cha gom đủ ba dòng rồi trả cho màn hình.']],
        'Hoá đơn thường': [['0>1 ask lines()', 'Vẫn lời gọi đó, nhưng lần này object là «Receipt».'], ['1 amber header()', 'Class cha viết đầu trang.'], ['1 amber dòng tổng tiền', 'Rồi viết dòng tổng tiền.'], ['1 amber footer() trống', 'Không có class con nào chen vào, nên hook trả về «nil».'], ['1>0 ans 2 dòng', 'Hoá đơn chỉ có hai dòng.']] }) },
    { t: 'Cách xếp, cách đọc ngày và kiểu nút đều là Strategy', s: 'Có sẵn trong SDK', g: 'c', src: ['sb-closures', 'ap-datestrategy', 'ap-buttonstyle', 'chay'], d: [`
Bạn đã dùng Strategy từ lâu mà có khi không gọi tên. Hàm «sorted(by:)» lo việc xếp, còn cách so hai phòng do bạn đưa vào. «JSONDecoder» lo việc đọc JSON, còn cách hiểu ngày tháng cũng do bạn chọn:`, swift({ title: 'Cùng một hàm, đổi cách so là đổi kết quả', run: '["101", "201"]\n["201", "101"]\n1970-01-01T00:00:00Z' })`
import Foundation

struct Room {
    let name: String, price: Int, meters: Int
}
let rooms = [
    Room(name: "101", price: 500_000, meters: 900),
    Room(name: "201", price: 800_000, meters: 200)
]
let cheap = rooms.sorted { $0.price < $1.price }
let near = rooms.sorted { $0.meters < $1.meters }
print(cheap.map(\.name))
print(near.map(\.name))

struct Booking: Decodable { let day: Date }
let json = Data(#"{"day": 0}"#.utf8)
let decoder = JSONDecoder()
decoder.dateDecodingStrategy = .secondsSince1970
let booking = try decoder.decode(Booking.self, from: json)
print(booking.day.formatted(.iso8601))`, `
Apple đặt hẳn tên «DateDecodingStrategy» cho các cách đọc ngày. Trong SwiftUI, «ButtonStyle» cũng cùng một ý. Nút lo việc nhận cú chạm, còn kiểu bạn chọn lo phần vẽ.

! Quên chọn cách đọc ngày thì «JSONDecoder» đếm giây từ đầu năm 2001, theo thói quen cũ của Foundation. Số 0 trong JSON khi đó thành ngày 1/1/2001, lệch ${calc('2001 - 1970', '31')} năm mà không báo lỗi gì.`],
      v: mix_('Đưa cách so nào vào sorted(by:)?', [['Xếp theo', ['giá', 'khoảng cách', 'điểm'], 0], ['Đứng đầu là', ['nhỏ nhất', 'lớn nhất'], 0]], (k, up) => {
        const R = [['101', 500000, 900, 41], ['201', 800000, 200, 48], ['301', 2000000, 500, 46]].sort((a, z) => (a[k + 1] - z[k + 1]) * (up ? -1 : 1)), show = r => [tien(r[1]), `${r[2]} m`, (r[3] / 10).toFixed(1).replace('.', ',') + ' điểm'][k], key_ = ['price', 'meters', 'score'][k];
        return { defs: R.map(r => [`Phòng ${r[0]}`, show(r), [C.sage, C.lav, C.amber][k]]), rods: [[0, 1], [1, 2]],
          n: 'Hàm «sorted» không đổi. Nó chỉ hỏi closure của bạn xem trong hai phòng thì phòng nào đứng trước, hỏi cho tới khi xếp xong.', o: `rooms.sorted { $0.${key_} ${up ? '>' : '<'} $1.${key_} }\n["${R.map(r => r[0]).join('", "')}"]` };
      }, { lines: 2 }) },
    { t: 'Khi nào giữ câu if, khi nào mới tách', s: 'Giữ if hay tách', g: 't', src: ['rg-strategy', 'yagni'], d: [`
Bốn cách viết dưới đây đều chọn được một cách tính giữa nhiều cách. Bảng này giúp bạn biết trường hợp của mình cần tới mức nào:

${grid('Bạn đang có|Nên viết|Vì sao', [
  ['Hai cách, cả năm không đổi', 'Câu «if»', 'Đọc một hàm là thấy hết'],
  ['Vài cách cố định, nhiều nơi hỏi tới', '«enum» kèm một hàm', 'Thêm «case» thì compiler chỉ ra nơi còn thiếu'],
  ['Mỗi cách đúng một hàm, hay thêm bớt', 'Closure', 'Thêm một dòng, không thêm kiểu'],
  ['Cách tính có tên, có dữ liệu, do nhiều người viết', 'Protocol', 'Mỗi người một tệp, test riêng từng cách']], 'Bốn mức độ khi phải chọn một trong nhiều cách tính')}`, `
<p>Tách ra không làm câu «if» biến mất hẳn. Vẫn phải có một nơi nhìn vào đơn rồi chọn cách tính, thường là một hàm factory như ở ${to('factory-2', 'chương 8')}. Khác trước ở điểm cả app chỉ còn <strong>một</strong> nơi như thế, còn mỗi phép tính thì nằm riêng và test riêng được.</p>`, `
# Khách sạn chỉ có giá thường và giá ngày lễ thì một câu «if» ba dòng là đủ. Người đọc sau bạn mở đúng một hàm là hiểu, thay vì phải lần qua một protocol và hai struct.`],
      v: ['decide', { title: 'Nhiều cách tính, nên viết kiểu nào?', nodes: {
        start: { q: 'Có từ ba cách trở lên, hoặc sắp có thêm cách mới không?', y: 'cung', n: 'giu' },
        giu: { r: 'Giữ câu if', d: 'Ít cách và hiếm khi đổi thì tách ra chỉ làm người đọc phải mở thêm tệp.' },
        cung: { q: 'Danh sách các cách có cố định trong tay đội bạn không?', y: 'enum', n: 'ham' },
        enum: { r: 'Viết enum kèm một hàm', d: 'Thêm một «case» là compiler chỉ ra mọi câu «switch» còn thiếu, nên không sót.' },
        ham: { q: 'Mỗi cách chỉ là đúng một phép tính, không cần tên hay dữ liệu kèm theo?', y: 'closure', n: 'proto' },
        closure: { r: 'Dùng closure', d: 'Cất hàm vào biến hoặc vào mảng. Cần thêm tên thì chuyển sang struct sau cũng dễ.' },
        proto: { r: 'Viết protocol, mỗi cách một struct', d: 'Đội khác thêm cách của họ trong tệp của họ, không đụng tới code của bạn.' } } }] }
  ],
  quiz: [
    { q: 'Theo cách ở bước 2, bạn thêm «LowSeason» cho giá mùa thấp điểm. Những nơi nào phải sửa?', a: ['«Quote», để nó nhận thêm một tham số', 'Nơi chọn cách tính cho từng đơn', 'Các cách tính cũ, để chúng biết cách mới'], c: 1, g: 0, at: 2, w: '«Quote» chỉ biết protocol, còn các cách tính không biết nhau. Chỉ có hàm chọn cách tính phải thêm một nhánh cho mùa thấp điểm.' },
    { q: 'Màn danh sách cho xếp theo giá, khoảng cách hoặc điểm, và nút đang chọn phải tô đậm. Bạn cất lựa chọn đó bằng gì?', a: ['Một biến giữ closure so sánh', 'Ba biến «Bool», mỗi nút một biến', 'Một enum, mỗi case một cách xếp'], c: 2, g: 1, at: 3, w: 'Closure không so sánh được nên bạn không hỏi được nút nào đang chọn. Enum thì so được, và hàm so hai phòng để ngay trong enum đó.' },
    { q: 'Bạn ghi đè «viewWillAppear» trong class con, còn UIKit tự gọi nó đúng lúc màn hình sắp hiện. Đây là pattern nào?', a: ['Template Method', 'Strategy', 'Decorator'], c: 0, g: 2, at: 4, w: 'Quy trình hiện màn hình nằm ở class cha và bạn không đổi được. Bạn chỉ điền vào những hook mà «UIViewController» chừa sẵn.' },
    { q: 'Phỏng vấn hỏi: “Strategy khác Template Method thế nào, và trong Swift bạn nghiêng về cách nào?”', g: 2, at: 4, own: 'Cả hai đều cho phép thay một phần cách làm. Template Method đặt quy trình ở class cha rồi để class con ghi đè vài bước, nên object tạo xong là cố định một kiểu. Strategy đưa cách làm vào từ ngoài qua protocol hoặc closure, nên đổi được lúc app đang chạy và test riêng từng cách. Em nghiêng về Strategy vì dùng được với struct, còn Template Method thì gặp khi viết class con của «UIViewController».' },
    { q: 'Bốn màn hình đều tự viết câu «if» nhìn ngày nhận phòng để chọn «Holiday» hay «Normal». Bạn sửa thế nào?', old: 'factory', at: 2, a: ['Gom câu «if» đó vào một hàm factory', 'Chuyển câu «if» vào trong «Holiday»', 'Cho mỗi màn hình một cách tính riêng'], c: 0, w: 'Luật chọn chỉ nên nằm ở một nơi. Nếu để rải rác, đổi định nghĩa ngày lễ là phải nhớ sửa cả bốn màn hình.' }
  ]
},
{
  id: 'state', name: 'State: chặn những trạng thái vô lý', sum: 'Thay vài biến Bool bằng một enum, để đơn không thể vừa đang ở vừa đã huỷ, và nút nào bấm sai lúc cũng bị từ chối.',
  goals: ['Đổi được vài biến Bool rời nhau thành một enum mang theo dữ liệu', 'Viết được bảng chuyển trạng thái và từ chối những việc sai lúc', 'Chọn được giữa enum và mỗi trạng thái một kiểu, và nói được State khác Strategy ở đâu'],
  mine: 'Mở ViewModel của một màn hình tải dữ liệu và tìm những biến như «isLoading», «error», «items». Viết ra giấy từng tổ hợp của chúng rồi ghi màn hình sẽ hiện gì. Tổ hợp nào bạn không trả lời được thì đó là một lỗi đang chờ khách gặp phải.',
  steps: [
    { t: 'Ba biến Bool cho phép đơn vừa đang ở vừa đã huỷ', s: 'Bool cho tám tổ hợp', g: 'v', src: ['rg-state', 'chay', 'tinh'], d: [`
Mỗi lần đơn đặt phòng có thêm một tình huống, bạn thêm một biến «Bool». Cách này chạy tốt cho tới khi có người quên tắt một biến:`, swift({ title: 'Huỷ đơn nhưng quên tắt isStaying', run: 'đã trả tiền, đang ở, đã huỷ' })`
struct Booking {
    var isPaid = false, isStaying = false
    var isCancelled = false

    mutating func cancel() { isCancelled = true }

    var label: String {
        var parts: [String] = []
        if isPaid { parts.append("đã trả tiền") }
        if isStaying { parts.append("đang ở") }
        if isCancelled { parts.append("đã huỷ") }
        return parts.joined(separator: ", ")
    }
}
var booking = Booking(isPaid: true, isStaying: true)
booking.cancel()
print(booking.label)`, `
Ba biến, mỗi biến hai giá trị, nên có ${calc('2 * 2 * 2', '8')} tổ hợp. Khách sạn chỉ dùng bốn trong số đó, gồm đang giữ chỗ, đã trả tiền, đang ở và đã huỷ. Bốn tổ hợp còn lại không có nghĩa gì, nhưng compiler vẫn cho bạn tạo ra.

Vì vậy hàm nào đụng tới đơn cũng phải tự nhớ tắt biến này, bật biến kia. Thêm một biến nữa thì số tổ hợp thành ${calc('2 * 2 * 2 * 2', '16')}, còn số trạng thái có nghĩa chỉ tăng thêm một.

@ Màn hình hiện cả nhãn “Đang ở” lẫn nút “Đặt lại”. Khách bấm thử, và khách sạn có hai đơn cho cùng một người.`],
      v: mix_('Tổ hợp này nghĩa là gì?', [['Đang bật', ['isPaid', 'isStaying', 'isCancelled'], [0, 1]]], k => {
        const [p, s, c] = [0, 1, 2].map(i => k.includes(i)), i = +p + 2 * s + 4 * c;
        const [ok, name, why] = [[1, 'Đang giữ chỗ', 'Chưa biến nào bật. Đơn vừa tạo, đang đợi khách trả tiền.'], [1, 'Đã trả tiền', 'Khách đã trả, chưa tới ngày nhận phòng.'], [0, 'Vô lý', 'Đang ở mà chưa trả tiền. Khách sạn này thu tiền trước nên chuyện đó không xảy ra được.'], [1, 'Đang ở', 'Đã trả tiền và đã nhận phòng.'], [1, 'Đã huỷ', 'Đơn bị huỷ khi chưa trả tiền.'], [0, 'Không rõ', 'Đã trả rồi huỷ, vậy tiền đã hoàn chưa? Mỗi người đọc code sẽ hiểu một kiểu.'], [0, 'Vô lý', 'Vừa đang ở vừa đã huỷ, lại chưa trả tiền.'], [0, 'Vô lý', 'Đây chính là kết quả của đoạn code bên cạnh.']][i];
        return { defs: [['isPaid', String(p), p ? C.sage : C.steel], ['isStaying', String(s), s ? C.sage : C.steel], ['isCancelled', String(c), c ? C.sage : C.steel], ['Nghĩa là', name, ok ? C.lav : C.red, 1]], rods: [[0, 1], [1, 2], [2, 3]], n: why, kv: [['Tổ hợp có thể tạo', '8'], ['Tổ hợp có nghĩa', '4']] };
      }, { kv: 1 }) },
    { t: 'Một enum mang theo dữ liệu thay cho cả bó biến Bool', s: 'Enum mang dữ liệu', g: 'm', src: ['rg-state', 'sb-enum', 'chay'], new: { 'state pattern': 'Cho mỗi trạng thái một phần code riêng, để object cư xử khác nhau tuỳ nó đang ở trạng thái nào.' }, d: [`
Đơn lúc nào cũng ở **đúng một** trạng thái, và «enum» sinh ra để nói điều đó. Mỗi «case» còn mang theo được dữ liệu chỉ có nghĩa trong trạng thái ấy:`, swift({ title: 'Đơn chỉ ở một trong bốn trạng thái', run: 'giữ chỗ, còn 15 phút\nđã trả, mã A7' })`
enum Booking {
    case held(minutesLeft: Int)
    case paid(code: String)
    case staying(room: String)
    case cancelled(reason: String)

    var label: String {
        switch self {
        case .held(let left): "giữ chỗ, còn \(left) phút"
        case .paid(let code): "đã trả, mã \(code)"
        case .staying(let room): "đang ở phòng \(room)"
        case .cancelled(let reason): "đã huỷ vì \(reason)"
        }
    }
}
var booking = Booking.held(minutesLeft: 15)
print(booking.label)
booking = .paid(code: "A7")
print(booking.label)`, `
Gán trạng thái mới là trạng thái cũ mất hẳn, nên không còn biến nào để quên tắt. Câu “đang ở, đã huỷ” giờ không viết ra được nữa.

Dữ liệu cũng gọn theo. Trước đây «Booking» phải có «roomNumber» kiểu «String?», và ở đâu bạn cũng phải hỏi xem nó có «nil» không. Giờ thì số phòng chỉ tồn tại khi khách đang ở, và lúc đó chắc chắn có.`],
      v: ['sorter', { title: 'Câu này có tạo ra được bằng enum không?', ask: 'Với enum ở trên, tạo ra đơn thế này được không?', yes: 'Tạo được', no: 'Không tạo được', items: [
        { txt: 'Đơn đang giữ chỗ, còn 3 phút.', yes: true, why: 'Viết là «.held(minutesLeft: 3)», đúng với những gì enum cho phép.' },
        { txt: 'Khách đang ở nhưng đơn chưa có số phòng.', yes: false, why: '«.staying» bắt buộc phải kèm «room». Bỏ trống thì code không build được.' },
        { txt: 'Đơn vừa đã trả tiền vừa đã huỷ.', yes: false, why: 'Biến kiểu «Booking» chỉ giữ được một «case» tại một lúc.' },
        { txt: 'Đơn đã trả tiền, mã thanh toán là chuỗi rỗng.', yes: true, why: 'Enum chặn tổ hợp sai, không chặn được nội dung sai. Muốn chặn nốt thì bạn kiểm tra ngay lúc nhận mã từ server.' }] }] },
    { t: 'Viết bảng chuyển để từ chối việc sai lúc', s: 'Bảng chuyển', g: 'c', src: ['rg-state', 'chay'], new: { 'state machine': 'Mô hình gồm một số trạng thái cố định và danh sách những đường được phép đi từ trạng thái này sang trạng thái khác.' }, d: [`
Enum mới nói đơn có thể **ở đâu**, chưa nói đơn được **đi đâu**. Đơn đang giữ chỗ không thể nhảy thẳng sang đang ở. Bạn viết mọi đường được phép vào một câu «switch»:`, swift({ title: 'Cả bảng nằm trong một hàm', run: 'held → paid\npaid → staying\nkhông cho cancel khi đang staying\nstaying → done' })`
enum Event { case pay, checkIn, checkOut, cancel }

enum Booking {
    case held, paid, staying, done, cancelled

    func next(after event: Event) -> Booking? {
        switch (self, event) {
        case (.held, .pay): .paid
        case (.paid, .checkIn): .staying
        case (.staying, .checkOut): .done
        case (.held, .cancel), (.paid, .cancel): .cancelled
        default: nil  // không có đường này
        }
    }
}
var booking = Booking.held
for event in [Event.pay, .checkIn, .cancel, .checkOut] {
    if let next = booking.next(after: event) {
        print("\(booking) → \(next)")
        booking = next
    } else {
        print("không cho \(event) khi đang \(booking)")
    }
}`, `
Một object chỉ được đi theo những đường có sẵn như vậy gọi là **state machine**. Người mới vào đội đọc năm dòng «case» là biết hết đời sống của một đơn, thay vì đi gom từng câu «if» ở mười tệp.

Hàm này không gọi mạng và không vẽ gì, nên bài test của nó chỉ là những cặp vào và ra. Bạn sẽ viết những bài test đó ở phần bài tập.

~ Lễ tân không trao chìa khoá cho người chưa trả tiền, cũng không nhận huỷ phòng khi khách đang nằm trong đó. Họ không cần nhớ từng vị khách, chỉ cần liếc xem đơn đang ở ô nào trên bảng.`],
      v: fsm('Bấm một việc để xem đơn đi đâu', 'Đơn vừa tạo, đang giữ chỗ cho khách. Bạn thử bấm cả những việc sai lúc.', { held: [-196, -96, 'Giữ chỗ', C.amber], paid: [0, -96, 'Đã trả', C.sage], staying: [196, -96, 'Đang ở', C.sage], cancelled: [-98, 92, 'Đã huỷ', C.red], done: [196, 92, 'Đã xong', C.lav] },
        'held pay paid; paid checkIn staying; staying checkOut done; held cancel cancelled; paid cancel cancelled', { pay: 'Trả tiền', checkIn: 'Nhận phòng', checkOut: 'Trả phòng', cancel: 'Huỷ đơn' },
        { 'held pay': 'Khách trả tiền xong, đơn chuyển sang đã trả.', 'paid checkIn': 'Đã trả tiền nên lễ tân đưa chìa khoá.', 'staying checkOut': 'Khách trả phòng, đơn kết thúc.', 'held cancel': 'Chưa trả tiền nên huỷ là xong, không phải hoàn gì.', 'paid cancel': 'Huỷ được, và app phải nhớ hoàn tiền cho khách.' },
        (at_, e) => `Trong bảng không có dòng nào cho “${e.toLowerCase()}” khi đơn đang là “${at_.toLowerCase()}”, nên hàm trả về «nil» và đơn giữ nguyên.`) },
    { t: 'Mỗi trạng thái một kiểu, và khác Strategy ở đâu', s: 'State và Strategy', g: 'm', src: ['rg-state', 'chay'], d: [`
Cuốn Gang of Four viết **State** theo cách khác, vì ngôn ngữ thời đó không có enum mang dữ liệu. Mỗi trạng thái là một kiểu, và mỗi việc trả về trạng thái tiếp theo:`, swift({ title: 'Trạng thái này tự tạo ra trạng thái kia', run: 'đã huỷ, hoàn 800.000đ' })`
protocol BookingState {
    var label: String { get }
    func pay() -> any BookingState
    func cancel() -> any BookingState
}
extension BookingState {  // mặc định là giữ nguyên
    func pay() -> any BookingState { self }
    func cancel() -> any BookingState { self }
}

struct Held: BookingState {
    let label = "giữ chỗ"
    func pay() -> any BookingState { Paid() }
    func cancel() -> any BookingState { Cancelled(refund: 0) }
}
struct Paid: BookingState {
    let label = "đã trả"
    func cancel() -> any BookingState {
        Cancelled(refund: 800_000)
    }
}
struct Cancelled: BookingState {
    let refund: Int
    var label: String { "đã huỷ, hoàn \(vnd(refund))" }
}

var state: any BookingState = Held()
state = state.pay()
state = state.cancel()
state = state.pay()  // đã huỷ nên không có tác dụng
print(state.label)`, `
Nhìn khung code thì State giống hệt Strategy, đều là một biến giữ một protocol. Bảng này giúp bạn phân biệt khi đọc code của người khác:

${grid('Câu hỏi|Strategy|State', [
  ['Object trong biến trả lời điều gì?', 'Việc này làm **bằng cách nào**', 'Lúc này **được làm gì**'],
  ['Ai đổi nó?', 'Nơi dùng, từ bên ngoài', 'Chính trạng thái đang giữ'],
  ['Các kiểu có biết nhau không?', 'Không', 'Có, «Held» tự tạo ra «Paid»']], 'Phân biệt Strategy với State')}

Trong Swift bạn cứ bắt đầu bằng enum, vì cả bảng chuyển nằm ở một nơi. Khi mỗi trạng thái có vài chục dòng code riêng và nhiều người cùng sửa, lúc đó tách thành từng kiểu mới đáng.`],
      v: deps('Ai đổi object đang nằm trong biến?', 'man=Màn_hình . o=Booking / that1=Held that2=Paid that3=Cancelled', {
        'State': [
          ['Đơn vừa tạo. Biến «state» trong «Booking» đang giữ «Held».', 'man>o; o>that1', { hot: 'that1', dim: 'that2 that3' }],
          ['Màn hình chỉ gọi «pay()». Chính «Held» tạo ra «Paid» rồi trả về, nên hai kiểu này biết nhau.', 'man>o; that1>that2', { hot: 'that2', dim: 'that3', tag: { that2: ['vừa tạo', 'fin'] } }],
          ['Khách huỷ. Lần này «Paid» tạo ra «Cancelled», kèm số tiền phải hoàn.', 'man>o; that2>that3', { hot: 'that3', dim: 'that1', tag: { that3: ['hoàn 800.000đ', 'amber'] } }]],
        'Strategy': [
          ['Cũng một biến giữ protocol, nhưng người chọn là màn hình. Nó gán «Normal» vào «Quote».', 'man>that1; o>that1', { hot: 'that1', dim: 'that2 that3', name: { o: 'Quote', that1: 'Normal', that2: 'Holiday', that3: 'Discount' } }],
          ['Khách đổi sang ngày lễ, màn hình gán «Holiday». «Normal» không biết gì về chuyện đó.', 'man>that2; o>that2', { hot: 'that2', dim: 'that1 that3', name: { o: 'Quote', that1: 'Normal', that2: 'Holiday', that3: 'Discount' } }]] }) },
    { t: 'Màn hình tải dữ liệu có sáu trạng thái, không phải hai', s: 'Trạng thái màn hình', g: 'c', src: ['rg-state', 'chay'], d: [`
Màn hình danh sách cũng là một state machine. Với ba biến «isLoading», «error», «rooms», app rất dễ hiện vòng xoay đè lên thông báo lỗi. Viết thành enum thì bạn phải trả lời từng tình huống một:`, swift({ title: 'Mỗi dòng case là một màn hình phải vẽ', run: 'vòng xoay\n2 phòng\n2 phòng, vạch đang tải\n2 phòng, dữ liệu lúc nãy\nHết phòng, thử ngày khác\nMất mạng [Thử lại]' })`
enum RoomList {
    case loading
    case loaded([String], Refresh)
    case failed(String)

    enum Refresh { case idle, running, failed }

    var screen: String {
        switch self {
        case .loading: "vòng xoay"
        case .loaded([], _): "Hết phòng, thử ngày khác"
        case .loaded(let rooms, .idle): "\(rooms.count) phòng"
        case .loaded(let rooms, .running):
            "\(rooms.count) phòng, vạch đang tải"
        case .loaded(let rooms, .failed):
            "\(rooms.count) phòng, dữ liệu lúc nãy"
        case .failed(let reason): "\(reason) [Thử lại]"
        }
    }
}
let two = ["101", "201"]
let states: [RoomList] = [
    .loading, .loaded(two, .idle), .loaded(two, .running),
    .loaded(two, .failed), .loaded([], .idle),
    .failed("Mất mạng")
]
for state in states { print(state.screen) }`, `
Hai trạng thái hay bị bỏ quên là **danh sách rỗng** và **làm mới mà hỏng**. Khi khách kéo xuống để làm mới, danh sách cũ phải nằm yên trên màn hình. Nếu bạn quay về «.loading», cả danh sách biến mất rồi hiện lại, và khách mất luôn vị trí đang xem.`, `
<p>Khoá SwiftUI có một bước vẽ bốn trạng thái cơ bản bằng View thật, ở ${over('swiftui', 'tai-du-lieu-1', 'chương 25')}. Ở đây bạn thêm hai trạng thái cho lúc làm mới.</p>`],
      v: mix_('Khách đang thấy gì?', [['Trạng thái', ['đang tải', 'có phòng', 'kéo làm mới', 'làm mới hỏng', 'hết phòng', 'mất mạng'], 0]], i => {
        const row_ = (y, c, k = 1) => `<g opacity="${k}" transform="translate(-15 ${y})"><rect width="30" height="13" rx="3" fill="#f6e6da"/><circle cx="7" cy="6.500" r="3.600" fill="${c}"/><path d="M14 4.500h11M14 8.700h7" stroke="${OL}" stroke-width="1.600" stroke-linecap="round"/></g>`;
        const spin = (y, r) => `<circle cx="0" cy="${y}" r="${r}" fill="none" stroke="${C.peach}" stroke-width="3"/><path d="M0 ${y - r}a${r} ${r} 0 0 1 ${r} ${r}" fill="none" stroke="${C.coral}" stroke-width="3" stroke-linecap="round"/>`, line = (y, s, c) => txt(s, 5.600, { y, c: c || OL, w: 34 }), btn = y => `<rect x="-12" y="${y}" width="24" height="10" rx="4" fill="${C.coral}"/>${txt('Thử lại', 5.400, { y: y + 7, c: '#fff', w: 20 })}`;
        const list_ = k => row_(-56, C.sage, k) + row_(-39, C.amber, k), inner = [spin(-44, 8), list_(1), `<rect x="-15" y="-71" width="30" height="3" rx="1.500" fill="${C.peach}"/><rect x="-15" y="-71" width="16" height="3" rx="1.500" fill="${C.coral}"/>` + list_(1), line(-64, 'dữ liệu lúc nãy', '#a3412a') + list_(.75), line(-46, 'Hết phòng') + line(-38, 'thử ngày khác'), line(-50, 'Mất mạng') + btn(-42)][i];
        const S = ['.loading', '.loaded(rooms, .idle)', '.loaded(rooms, .running)', '.loaded(rooms, .failed)', '.loaded([], .idle)', '.failed("Mất mạng")'][i];
        return { defs: [['Màn hình', () => at(0, 26, 0, phone(inner, 2.1)), 0, 1]], o: S, n: ['Lần đầu mở màn hình, chưa có gì để hiện.', 'Tải xong và có hai phòng.', 'Khách kéo xuống để làm mới. Danh sách cũ nằm yên, chỉ có một vạch chạy ở trên cùng.', 'Làm mới mà mất mạng. Danh sách cũ vẫn dùng được, nên app chỉ ghi rõ đây là dữ liệu lúc nãy.', 'Tải xong nhưng không còn phòng nào. Bỏ quên trạng thái này thì khách thấy một màn trắng.', 'Lần đầu tải mà hỏng thì chưa có gì để giữ, nên app đưa ra nút thử lại.'][i] };
      }, { lines: 1 }) },
    { t: 'Thêm trạng thái mới, compiler chỉ ra nơi còn thiếu', s: 'Thêm trạng thái mới', g: 't', src: ['sb-enum', 'rg-state', 'chay'], d: [`
Khách sạn cần thêm trạng thái “đang hoàn tiền”. Bạn thêm một «case» rồi build, và mọi câu «switch» còn thiếu đều báo đỏ:`, swift({ title: 'Compiler đi tìm giúp bạn', bad: 'switch must be exhaustive' })`
enum Booking {
    case held, paid, staying, cancelled
    case refunding  // vừa thêm
}
func color(of booking: Booking) -> String {
    switch booking {
    case .held: "vàng"
    case .paid, .staying: "xanh"
    case .cancelled: "xám"
    }
}`, `
! Một dòng «default» làm bạn mất đi sự giúp đỡ này. Câu «switch» có «default» luôn đủ, nên trạng thái mới lặng lẽ rơi vào đó và chạy nhầm. Bảng chuyển ở bước 3 cần «default» vì hầu hết các cặp đều là không được phép, còn khi vẽ màn hình thì bạn nên liệt kê đủ.

Bảng này giúp bạn chọn cách viết theo số trạng thái và lượng code đi kèm:

${grid('Bạn đang có|Nên viết', [
  ['Hai trạng thái, không kèm dữ liệu', 'Một biến «Bool»'],
  ['Từ ba trạng thái, hoặc có dữ liệu riêng từng trạng thái', '«enum» kèm một hàm chuyển'],
  ['Mỗi trạng thái có nhiều code riêng, nhiều người cùng sửa', 'Mỗi trạng thái một kiểu']], 'Chọn cách viết trạng thái')}

# Nút bật tắt đèn thì một «Bool» là đủ và dễ đọc nhất. Đừng viết enum «LightState» có hai «case» chỉ để cho giống bài học. Bạn đổi sang enum khi biến «Bool» thứ hai xuất hiện và hai biến bắt đầu phụ thuộc nhau.`],
      v: ripple('Thêm trạng thái “đang hoàn tiền”, ai nhắc bạn sửa?', ['Thêm case refunding'], {
        'switch đủ case': ['Booking Màu_nhãn Nút_bấm Lời_báo', ['0 1 2 3'], ['Build đỏ ở đúng ba nơi còn thiếu. Bạn sửa hết rồi mới chạy được app, nên không sót nơi nào.']],
        'switch có default': ['Booking Màu_nhãn Nút_bấm Lời_báo', ['0'], ['Build xanh ngay sau khi thêm «case». Ba nơi kia rơi vào «default», khách thấy đơn đang hoàn tiền mà nhãn lại ghi “Đã huỷ”.']],
        'mỗi trạng thái một kiểu': ['Paid Cancelled Refunding', ['0 +2'], ['Bạn viết thêm một kiểu, rồi sửa «Paid» để nó chuyển sang kiểu mới khi khách huỷ. «Cancelled» giữ nguyên.']] }) }
  ],
  quiz: [
    { q: 'Màn hình có hai biến «isLoading» và «errorText». Thỉnh thoảng vòng xoay quay mãi ngay dưới dòng báo lỗi. Bạn sửa tận gốc thế nào?', a: ['Tắt «isLoading» trong mọi khối «catch»', 'Gộp hai biến thành một enum', 'Đặt thời gian chờ tối đa mười giây'], c: 1, g: 0, at: 2, w: 'Tắt biến trong từng «catch» thì hôm nay chạy đúng, nhưng người thêm lời gọi thứ hai sẽ lại quên. Enum chỉ giữ được một trạng thái nên lỗi này không tạo ra được nữa.' },
    { q: 'Khách bấm “Huỷ đơn” đúng lúc lễ tân vừa bấm “Nhận phòng” trên máy của mình. Theo bảng chuyển ở bước 3 thì sao?', a: ['Việc huỷ bị từ chối vì khách đang ở', 'Đơn chuyển sang đã huỷ và hoàn tiền', 'Đơn quay về trạng thái giữ chỗ'], c: 0, g: 1, at: 3, w: 'Từ «staying» không có đường nào tới «cancelled». Server cũng phải giữ bảng này, vì chỉ server mới thấy đủ việc của cả hai máy.' },
    { q: 'Trong một app gọi điện, kiểu «Ringing» tự tạo ra «Connected» khi có người nhấc máy, rồi trả nó về cho object đang giữ. Đây là pattern nào?', a: ['Strategy', 'Factory Method', 'State'], c: 2, g: 2, at: 4, w: 'Các strategy không biết nhau và do nơi dùng chọn. Ở đây trạng thái này quyết định trạng thái kế tiếp, nên đó là State.' },
    { q: 'Đồng nghiệp nói: “Ba biến Bool là đủ rồi, thêm enum chỉ rườm rà.” Bạn trả lời thế nào?', g: 0, at: 1, own: 'Ba biến Bool cho tám tổ hợp, trong khi đơn chỉ có bốn trạng thái có nghĩa. Bốn tổ hợp thừa vẫn build được, nên hàm nào cũng phải tự nhớ tắt biến này bật biến kia. Với enum thì tổ hợp vô lý không viết ra được, dữ liệu đi kèm đúng trạng thái, và khi thêm trạng thái mới compiler chỉ ra nơi còn thiếu. Nếu chỉ có một biến Bool thì em vẫn giữ Bool.' },
    { q: 'Server vừa thêm trạng thái «no_show». Trên app bản cũ, cả danh sách đơn biến mất. Bạn phòng chuyện này thế nào?', old: 'factory', at: 1, a: ['Đọc cả danh sách bằng «try?»', 'Đưa giá trị lạ về «case unknown»', 'Yêu cầu server bỏ trạng thái mới'], c: 1, w: 'App bản cũ còn nằm trên máy khách nhiều tháng, nên enum đọc từ server cần một nhánh cho giá trị chưa biết. Dùng «try?» thì danh sách vẫn mất, chỉ là không ai biết vì sao.' }
  ]
},
{
  id: 'delegate', name: 'Delegate: báo lại cho một nơi', sum: 'Viết một cái lịch chọn ngày dùng được ở nhiều màn hình, vì nó báo tin qua protocol chứ không gọi đích danh màn hình nào.',
  goals: ['Viết được một delegate để View dùng lại được ở nhiều màn hình', 'Giải thích được vì sao delegate phải là weak, và tìm ra vòng giữ nhau khi quên', 'Chọn được giữa delegate, closure và async khi cần báo tin ngược lại'],
  mine: 'Tìm trong app mọi dòng «var delegate» và xem dòng nào thiếu chữ «weak». Sau đó thêm «deinit { print("đóng") }» vào một view controller hoặc ViewModel, mở rồi đóng màn hình đó ba lần. Console in đủ ba dòng là không có gì bị giữ lại.',
  steps: [
    { t: 'Cái lịch gọi đích danh một màn hình nên chỉ dùng được ở đó', s: 'Gọi đích danh', g: 'v', src: ['ap-delegate', 'chay'], d: [`
Bạn viết một cái lịch chọn ngày cho màn đặt phòng. Khách chạm vào ngày nào thì lịch gọi màn hình để hiện ngày đó lên. Tuần sau, màn gia hạn cũng cần cái lịch này:`, swift({ title: 'Cái lịch chỉ nhận BookingScreen', bad: "cannot convert value of type 'ExtendScreen'" })`
final class DayPicker {
    let screen: BookingScreen  // biết đích danh màn hình
    init(screen: BookingScreen) { self.screen = screen }
    func tap(_ day: Int) { screen.showCheckIn(day) }
}
final class BookingScreen {
    func showCheckIn(_ day: Int) {
        print("Nhận phòng ngày \(day)")
    }
}
final class ExtendScreen {  // màn gia hạn cũng cần lịch
    func showCheckOut(_ day: Int) {
        print("Trả phòng ngày \(day)")
    }
}
DayPicker(screen: ExtendScreen()).tap(5)`, `
Có hai cách chữa vội, và cả hai đều để lại nợ. Chép cái lịch thành hai bản thì từ nay sửa lỗi gì cũng phải sửa hai lần. Cho lịch giữ thêm một biến «extendScreen» thì mỗi màn hình mới lại là một biến mới và một câu «if» mới bên trong cái lịch.

Gốc của chuyện này là mũi tên đi ngược. Cái lịch là phần nhỏ, dùng đi dùng lại, vậy mà nó lại phải biết tên từng màn hình lớn đang dùng nó.

@ Khách thấy hai cái lịch trong cùng một app mà cách chọn ngày khác nhau. Một bản vừa được sửa lỗi tháng nhuận, bản chép kia thì chưa.`],
      v: deps('Thêm một màn hình cần lịch', 'man1=BookingScreen man2=ExtendScreen man3=ReportScreen / . view=DayPicker .', [
        ['Lúc đầu chỉ có một màn hình. Lịch gọi thẳng «showCheckIn» của nó, và mọi việc đều ổn.', 'view>man1', { gone: 'man2 man3', kv: [['Màn hình mà lịch biết tên', '1']] }],
        ['Màn gia hạn cần lịch. Bạn mở «DayPicker» ra, thêm một biến và một câu «if».', 'view>man1; view!man2', { gone: 'man3', hot: 'view', tag: { view: ['phải sửa', 'bad'] }, kv: [['Màn hình mà lịch biết tên', '2', 1]] }],
        ['Rồi tới màn báo cáo. Cái lịch lại phải sửa, dù cách chọn ngày không hề đổi.', 'view>man1; view!man2; view!man3', { hot: 'view', tag: { view: ['sửa lần nữa', 'bad'] }, kv: [['Màn hình mà lịch biết tên', '3', 1]] }]]) },
    { t: 'Cái lịch chỉ biết một protocol, màn hình nào cũng nhận tin được', s: 'Viết một delegate', g: 'm', src: ['ap-delegate', 'ap-tfdelegate', 'chay'], new: { delegate: 'Object được một object khác giữ lại để báo tin hoặc hỏi ý kiến, qua một protocol do bên gửi tin đặt ra.' }, d: [`
Cái lịch tự đặt ra protocol liệt kê những tin nó sẽ báo. Màn hình nào muốn nghe thì làm theo protocol đó rồi đăng ký mình vào biến «delegate»:`, swift({ title: 'Hai màn hình, một cái lịch', run: 'Nhận phòng ngày 3\nTrả phòng ngày 5' })`
protocol DayPickerDelegate: AnyObject {
    func dayPicker(_ picker: DayPicker, didPick day: Int)
}
final class DayPicker {
    weak var delegate: (any DayPickerDelegate)?
    func tap(_ day: Int) {
        delegate?.dayPicker(self, didPick: day)
    }
}

final class BookingScreen: DayPickerDelegate {
    let picker = DayPicker()
    init() { picker.delegate = self }
    func dayPicker(_ picker: DayPicker, didPick day: Int) {
        print("Nhận phòng ngày \(day)")
    }
}
final class ExtendScreen: DayPickerDelegate {
    let picker = DayPicker()
    init() { picker.delegate = self }
    func dayPicker(_ picker: DayPicker, didPick day: Int) {
        print("Trả phòng ngày \(day)")
    }
}
let booking = BookingScreen(), extend = ExtendScreen()
booking.picker.tap(3)
extend.picker.tap(5)`, `
Biến «delegate» là optional nên cái lịch vẫn chạy khi không ai nghe. Chữ «weak» và «AnyObject» có lý do riêng, bước sau sẽ nói.

Tên hàm theo cách đặt của Apple. Tham số đầu là chính object đang báo tin, để một màn hình có hai cái lịch vẫn phân biệt được. Chữ «did» báo một việc đã xong, còn chữ «should» là hỏi ý kiến và đợi câu trả lời, như «textFieldShouldReturn» của ô nhập chữ trong UIKit.

~ Khách để lại số phòng cho lễ tân và dặn có bưu kiện thì gọi. Lễ tân không cần biết khách là ai, chỉ biết có một số để gọi. Phòng nào không dặn thì bưu kiện tới, lễ tân cũng không gọi bừa.`],
      v: seq('Khách chạm vào ngày 3', 'khach=Khách view=DayPicker man=BookingScreen', {
        'Có delegate': [['2 amber picker.delegate = self', 'Lúc mở màn hình, «BookingScreen» đăng ký mình với cái lịch.'], ['0>1 ask chạm ngày 3', 'Khách chạm vào một ô trên lịch.'], ['1>2 data didPick: 3', 'Lịch gọi hàm trong protocol. Nó không biết đầu bên kia là màn hình nào.'], ['2 amber hiện ngày 3', 'Màn hình tự quyết định làm gì với tin này.']],
        'Chưa ai đăng ký': [['0>1 ask chạm ngày 3', 'Lịch đang nằm ở một màn hình không cần nghe tin.'], ['1 amber delegate là nil', 'Dấu «?» trong «delegate?.dayPicker» bỏ qua lời gọi. Không lỗi, không crash.']] }) },
    { t: 'Quên weak thì đóng màn hình mà bộ nhớ không giảm', s: 'Quên weak', g: 'c', src: ['sb-arc', 'chay'], new: { 'retain cycle': 'Vòng gồm những object giữ mạnh lẫn nhau, nên không object nào được giải phóng dù app đã thôi dùng chúng.' }, d: [`
Swift giữ một object sống chừng nào còn ít nhất một nơi **giữ mạnh** nó. Màn hình giữ cái lịch. Nếu cái lịch cũng giữ mạnh màn hình thì hai bên giữ chân nhau:`, swift({ title: 'Đóng màn hình mà không deinit nào chạy', run: 'mở màn đặt phòng\nkhách đã đóng màn hình' })`
protocol DayPickerDelegate: AnyObject {}

final class DayPicker {
    var delegate: (any DayPickerDelegate)?  // thiếu weak
    deinit { print("bỏ cái lịch") }
}
final class BookingScreen: DayPickerDelegate {
    let picker = DayPicker()
    init() { picker.delegate = self }
    func open() { print("mở màn đặt phòng") }
    deinit { print("bỏ màn đặt phòng") }
}
func openAndClose() {
    let screen = BookingScreen()
    screen.open()
}  // ra khỏi hàm, không ai dùng screen nữa
openAndClose()
print("khách đã đóng màn hình")`, `
Hai dòng “bỏ…” không bao giờ được in ra. Vòng giữ nhau như vậy gọi là **retain cycle**. Thêm chữ «weak» trước «var delegate» rồi chạy lại, bạn sẽ thấy cả hai dòng hiện lên ngay khi hàm kết thúc.

«weak» nghĩa là trỏ tới mà không giữ. Khi màn hình mất đi, biến tự thành «nil». Chỉ class mới được đếm nơi giữ như thế, nên protocol phải kèm «AnyObject» để báo rằng chỉ class làm theo được. Thiếu nó thì compiler không cho viết «weak».

! Chiều ngược lại thì phải giữ mạnh. Màn hình cần cái lịch để hiển thị, nên nếu bạn viết «weak» ở cả hai đầu thì cái lịch biến mất ngay sau khi tạo.`, `
<p>Khoá Swift giải thích kỹ cách đếm nơi giữ object ở ${over('swift', 'arc-2', 'chương 19')}. Trong app, cách kiểm tra nhanh nhất là đặt một dòng «print» trong «deinit» rồi mở và đóng màn hình vài lần.</p>`, `
@ Khách mở đi mở lại màn đặt phòng mười lần thì có mười màn hình cùng nằm trong bộ nhớ. App nặng dần rồi bị hệ thống tắt, và báo cáo crash không nhắc gì tới cái lịch.`],
      v: deps('Khách bấm nút quay lại', 'chi=Navigation man=BookingScreen / . view=DayPicker', {
        'Thiếu weak': [
          ['Khách đang ở màn đặt phòng. Có hai nơi giữ nó, là Navigation và cái lịch.', 'chi>man; man>view; view!man', { kv: [['Nơi giữ màn hình', '2']] }],
          ['Khách quay lại. Navigation buông màn hình ra, nhưng cái lịch thì không.', 'man>view; view!man', { hot: 'man', kv: [['Nơi giữ màn hình', '1', 1]] }],
          ['Màn hình giữ lịch, lịch giữ màn hình. Không ai buông trước, nên cả hai nằm lại tới khi app tắt.', 'man!view; view!man', { tag: { man: ['còn trong bộ nhớ', 'bad'] }, kv: [['Nơi giữ màn hình', '1', 1]] }]],
        'Có weak': [
          ['Mũi tên nét đứt là trỏ tới mà không giữ. Chỉ còn Navigation giữ màn hình.', 'chi>man; man>view; view%man', { kv: [['Nơi giữ màn hình', '1']] }],
          ['Khách quay lại. Số nơi giữ về 0, nên màn hình được giải phóng.', 'man>view', { dim: 'man', tag: { man: ['deinit', 'fin'] }, kv: [['Nơi giữ màn hình', '0']] }],
          ['Màn hình mất thì không ai giữ cái lịch nữa, nên nó đi theo.', '', { gone: 'man', dim: 'view', tag: { view: ['deinit', 'fin'] }, kv: [['Nơi giữ màn hình', '0']] }]] }) },
    { t: 'Delegate để hỏi ý kiến, data source để xin dữ liệu', s: 'Data source', g: 'c', src: ['ap-tableview', 'ap-tvdatasource', 'chay'], new: { 'data source': 'Object mà một View hỏi tới khi cần dữ liệu để hiện ra, qua một protocol do View đó đặt ra.', 'view controller': 'Object của UIKit quản lý một màn hình, gồm các View trong đó và những gì xảy ra khi khách chạm vào.' }, d: [`
Cái lịch còn phải ghi giá dưới mỗi ngày, mà giá thì nằm ở server. Nó không nên tự đi lấy. Thay vào đó nó **hỏi** một object khác, và object đó gọi là **data source**:`, swift({ title: 'Lịch hỏi giá trước khi vẽ, hỏi ý trước khi chọn', run: '1 800.000đ\n2 hết phòng\n3 800.000đ\nchọn ngày 3' })`
protocol DayPickerDataSource: AnyObject {
    func price(on day: Int) -> Int?  // nil là hết phòng
}
protocol DayPickerDelegate: AnyObject {
    func shouldPick(_ day: Int) -> Bool
    func didPick(_ day: Int)
}
final class DayPicker {
    weak var dataSource: (any DayPickerDataSource)?
    weak var delegate: (any DayPickerDelegate)?

    func draw(_ days: ClosedRange<Int>) {
        for day in days {
            let price = dataSource?.price(on: day)
            print(day, price.map { vnd($0) } ?? "hết phòng")
        }
    }
    func tap(_ day: Int) {
        guard delegate?.shouldPick(day) ?? true
        else { return }
        delegate?.didPick(day)
    }
}
final class BookingScreen: DayPickerDataSource,
                           DayPickerDelegate {
    let picker = DayPicker()
    init() { picker.dataSource = self; picker.delegate = self }
    func price(on day: Int) -> Int? {
        day == 2 ? nil : 800_000
    }
    func shouldPick(_ day: Int) -> Bool {
        price(on: day) != nil
    }
    func didPick(_ day: Int) { print("chọn ngày \(day)") }
}
let screen = BookingScreen()
screen.picker.draw(1...3)
screen.picker.tap(2)  // bị từ chối
screen.picker.tap(3)`, `
Tách hai protocol vì hai câu hỏi khác nhau, và có khi hai object khác nhau trả lời. «UITableView» của UIKit cũng chia đúng như vậy. Tài liệu của Apple nói bảng chỉ lo phần hiển thị, còn dữ liệu do data source quản lý. Vì thế bạn đổi nơi lấy dữ liệu mà không phải sửa gì ở cái bảng.

Đọc code UIKit cũ, bạn sẽ hay thấy một view controller làm cả data source lẫn delegate cho mọi bảng trên màn hình. Nó chạy được, nhưng là một lý do khiến view controller dài hàng nghìn dòng.`],
      v: seq('Ai hỏi ai khi vẽ và khi chạm?', 'view=DayPicker man=BookingScreen', {
        'Vẽ ba ngày': [['0>1 ask price(on: 1)', 'Trước khi vẽ ngày 1, lịch hỏi giá.'], ['1>0 ans 800.000đ', 'Data source trả lời.'], ['0>1 ask price(on: 2)', 'Hỏi tiếp cho ngày 2.'], ['1>0 bad nil', 'Ngày 2 hết phòng, nên lịch vẽ ô này màu xám.'], ['0 amber vẽ xong', 'Lịch chỉ lo phần vẽ, không biết giá từ đâu tới.']],
        'Chạm ngày 2': [['0>1 ask shouldPick(2)', 'Khách chạm vào ngày đã hết phòng. Lịch hỏi ý kiến trước.'], ['1>0 bad false', 'Delegate nói không được, nên lịch dừng ở đây.']],
        'Chạm ngày 3': [['0>1 ask shouldPick(3)', 'Lịch hỏi ý kiến trước.'], ['1>0 ans true', 'Ngày 3 còn phòng.'], ['0>1 data didPick(3)', 'Lần này là báo tin, không cần trả lời.']] }) },
    { t: 'Một tin thì dùng closure, nhiều tin liên quan thì dùng delegate', s: 'Delegate hay closure', g: 't', src: ['sb-arc', 'sb-closures', 'chay'], d: [`
Cái lịch ở bước 2 chỉ báo đúng một tin. Dựng cả protocol cho một hàm thì hơi nặng, nên nhiều đội viết gọn bằng closure:`, swift({ title: 'Một closure thay cho protocol một hàm', run: 'Nhận phòng ngày 3\nbỏ màn đặt phòng' })`
final class DayPicker {
    var onPick: (Int) -> Void = { _ in }
    func tap(_ day: Int) { onPick(day) }
}
final class BookingScreen {
    let picker = DayPicker()
    var title = "Chưa chọn ngày"
    init() {
        picker.onPick = { [weak self] day in
            self?.title = "Nhận phòng ngày \(day)"
        }
    }
    deinit { print("bỏ màn đặt phòng") }
}
func openAndClose() {
    let screen = BookingScreen()
    screen.picker.tap(3)
    print(screen.title)
}
openAndClose()`, `
! Closure cũng tạo ra retain cycle y như delegate. Bỏ «[weak self]» đi thì màn hình giữ lịch, lịch giữ closure, closure giữ lại màn hình. Khác ở một điểm khó chịu hơn, là với delegate bạn chỉ phải nhớ viết «weak» một lần ở nơi khai báo, còn với closure thì nơi nào dùng cũng phải nhớ.

${grid('So về|Closure|Delegate', [
  ['Hợp khi', 'Có một hai tin, xử lý ngắn', 'Nhiều tin liên quan, cần trả lời lại'],
  ['Viết ở đâu', 'Ngay tại nơi tạo View', 'Các hàm riêng trong một kiểu'],
  ['Chống giữ nhau', '«[weak self]» ở mỗi nơi dùng', '«weak» một lần ở nơi khai báo'],
  ['Hay gặp ở', 'SwiftUI, thư viện mới', 'UIKit, SDK của Apple']], 'So sánh closure với delegate')}

# Hai View SwiftUI của chính bạn thì đừng viết delegate. View là struct nên không làm «AnyObject» được. Bạn truyền một closure như «onPick», hoặc một «@Binding» nếu View con chỉ cần sửa một giá trị.`],
      v: ['decide', { title: 'Báo tin ngược lại bằng cách nào?', nodes: {
        start: { q: 'Nơi nhận tin có phải là một View SwiftUI không?', y: 'ui', n: 'so' },
        ui: { q: 'View con chỉ cần sửa một giá trị của View cha?', y: 'bind', n: 'clo' },
        bind: { r: 'Truyền @Binding', d: 'View con ghi thẳng vào giá trị, View cha tự vẽ lại. Không cần hàm báo tin nào.' },
        clo: { r: 'Truyền một closure', d: 'Đặt tên theo việc đã xảy ra, như «onPick» hay «onDelete».' },
        so: { q: 'Có từ ba tin trở lên, hoặc cần nơi nhận trả lời lại?', y: 'del', n: 'clo2' },
        del: { r: 'Viết delegate', d: 'Các hàm nằm chung một protocol, và chỉ phải viết «weak» một lần.' },
        clo2: { r: 'Dùng closure, nhớ [weak self]', d: 'Ngắn hơn một protocol. Nhiều nơi cùng cần nghe thì xem chương sau.' } } }] },
    { t: 'Biến delegate của SDK thành AsyncStream cho code mới', s: 'Delegate thành async', g: 'm', src: ['ap-cllocdelegate', 'ap-asyncstream', 'chay'], new: { asyncstream: 'Dòng giá trị đến dần theo thời gian. Một bên gọi «yield» để đẩy vào, bên kia đọc ra bằng «for await».' }, d: [`
App viết hoàn toàn bằng SwiftUI vẫn gặp delegate, vì nhiều framework của Apple báo tin theo cách này. «CLLocationManagerDelegate» báo vị trí là một ví dụ. Bạn gom các tin đó thành một «AsyncStream» để phần còn lại của app chỉ việc «for await»:`, swift({ title: 'Một lớp chuyển tin delegate thành AsyncStream', run: 'đang ở Huế\nđang ở Đà Nẵng' })`
protocol LocatorDelegate: AnyObject {
    func locator(_ locator: Locator, didMoveTo place: String)
}
final class Locator {  // đóng vai SDK báo vị trí
    weak var delegate: (any LocatorDelegate)?
    func start() {
        for place in ["Huế", "Đà Nẵng"] {
            delegate?.locator(self, didMoveTo: place)
        }
    }
}

final class PlaceStream: LocatorDelegate {
    let places: AsyncStream<String>
    private let next: AsyncStream<String>.Continuation
    init() { (places, next) = AsyncStream.makeStream() }

    func locator(_ locator: Locator, didMoveTo place: String) {
        next.yield(place)  // đẩy tin vào dòng
    }
    func stop() { next.finish() }
}

let locator = Locator(), stream = PlaceStream()
locator.delegate = stream
locator.start()
stream.stop()
for await place in stream.places { print("đang ở", place) }`, `
«PlaceStream» là một adapter, một đầu là protocol của SDK, một đầu là «AsyncStream» của app. Màn hình không biết tới SDK, và trong test bạn đưa vào một dòng giả gồm vài địa điểm.

! Vì «delegate» là «weak», phải có ai đó giữ «stream» sống. Viết «locator.delegate = PlaceStream()» thì object mất ngay khi vừa gán, và app đợi mãi không có tin. Compiler có cảnh báo chuyện này, bạn đừng bỏ qua.`, `
<p>Khi SDK chỉ trả lời đúng một lần, bạn dùng continuation thay cho «AsyncStream», như ở ${to('adapter-3', 'chương 10')}. Còn khi phải bọc một View của UIKit, SwiftUI có sẵn chỗ đặt delegate tên là Coordinator, xem ${over('swiftui', 'uikit-2', 'chương 29 của khoá SwiftUI')}.</p>`],
      v: seq('Tin đi từ SDK tới màn hình', 'sdk=Locator boc=PlaceStream man=Màn_hình', {
        'Có người giữ stream': [['2>1 ask for await', 'Màn hình đợi tin từ dòng «places».'], ['0>1 data didMoveTo Huế', 'SDK gọi hàm delegate của lớp chuyển tin.'], ['1>2 ans Huế', '«yield» đẩy tin vào dòng, vòng «for await» chạy một lượt.'], ['0>1 data didMoveTo Đà Nẵng', 'Tin thứ hai tới.'], ['1>2 ans Đà Nẵng', 'Vòng lặp chạy lượt nữa.'], ['1>2 safe finish()', 'Dòng kết thúc thì vòng lặp cũng dừng.']],
        'Không ai giữ stream': [['2>1 ask for await', 'Màn hình vẫn đợi tin.'], ['1 bad bị giải phóng', '«delegate» chỉ trỏ yếu, mà không ai khác giữ lớp chuyển tin, nên nó mất ngay.'], ['0x1 data didMoveTo Huế', 'SDK gọi vào «nil», lời gọi bị bỏ qua. Màn hình không nhận được gì.']] }) }
  ],
  quiz: [
    { q: 'Màn đặt phòng có hai cái lịch, một cho ngày nhận, một cho ngày trả, và làm delegate cho cả hai. Làm sao biết khách vừa chạm lịch nào?', a: ['So xem ngày nào lớn hơn', 'So tham số «picker» với từng lịch', 'Viết protocol riêng cho lịch thứ hai'], c: 1, g: 0, at: 2, w: 'Vì vậy hàm delegate luôn gửi kèm object đang báo tin ở tham số đầu. Bạn viết «picker === checkIn» là biết ngay.' },
    { q: 'Đóng màn đặt phòng mà «deinit» của nó không chạy. Màn hình giữ cái lịch, và lịch khai báo «var delegate: (any DayPickerDelegate)?». Sửa ở đâu?', a: ['Thêm «weak» trước «var delegate»', 'Gán «delegate = nil» trong «deinit»', 'Thêm «weak» trước «let picker»'], c: 0, g: 1, at: 3, w: '«deinit» chỉ chạy khi không còn nơi nào giữ object, nên gỡ vòng ở trong đó là quá muộn. Còn nếu màn hình giữ lịch bằng «weak» thì cái lịch mất ngay sau khi tạo.' },
    { q: 'App SwiftUI có ô chấm sao, chỉ báo đúng một tin là khách vừa chấm mấy sao. Bạn cho nó báo tin bằng gì?', a: ['Một protocol có một hàm', 'Một «class» đứng giữa để nghe', 'Một closure tên «onRate»'], c: 2, g: 2, at: 5, w: 'View cha là struct nên không làm delegate kiểu «AnyObject» được. Một tin thì một closure là đủ, viết ngay tại nơi dùng ô chấm sao.' },
    { q: 'Phỏng vấn hỏi: “Vì sao delegate thường là weak? Có khi nào không cần không?”', g: 1, at: 3, own: 'Object cha thường giữ object con, và cũng chính là delegate của nó. Nếu object con giữ mạnh ngược lại thì hai bên tạo thành retain cycle, đóng màn hình mà không gì được giải phóng. Viết weak để object con chỉ trỏ tới chứ không giữ. Không cần weak khi delegate là struct, hoặc khi không ai khác giữ nó và object con phải giữ nó sống.' },
    { q: 'Protocol «DayPickerDelegate» lớn dần tới chín hàm. Màn gia hạn chỉ cần một hàm mà phải viết tám hàm trống. Bạn sửa thế nào?', old: 'solid-soi', at: 5, a: ['Cho màn gia hạn kế thừa màn đặt phòng', 'Để trống tám hàm, lần sau dùng tới', 'Tách thành hai protocol theo nơi dùng'], c: 2, w: 'Protocol lớn buộc nơi nhỏ gánh việc nó không cần. Nếu chưa tách được, bạn viết sẵn thân hàm mặc định trong «extension» để màn hình chỉ ghi đè hàm mình cần.' }
  ]
},
{
  id: 'observer', name: 'Observer: báo tin cho nhiều nơi', sum: 'Đặt xong một phòng thì huy hiệu, danh sách và điểm thưởng tự cập nhật, còn nơi đặt phòng không cần biết chúng là ai.',
  goals: ['Viết được một nơi phát tin cho nhiều nơi nghe, và huỷ đăng ký đúng lúc', 'Giải thích được vì sao SwiftUI chỉ vẽ lại đúng những View đọc giá trị vừa đổi', 'Chọn được cách báo tin hợp với từng trường hợp, kể cả khi gọi thẳng là hơn'],
  mine: 'Tìm trong app mọi lời gọi «NotificationCenter.default.post». Với mỗi tin, ghi ra ai đang nghe và nghe tới lúc nào thì thôi. Tin nào chỉ có một nơi nghe, và nơi đó ở ngay cạnh, thì thử đổi thành một lời gọi hàm bình thường.',
  steps: [
    { t: 'Đặt xong một phòng, ba nơi phải nhớ cập nhật', s: 'Ba nơi phải cập nhật', g: 'v', src: ['rg-observer', 'chay'], d: [`
Khách đặt xong một phòng thì huy hiệu trên tab, danh sách chuyến đi và điểm thưởng đều phải đổi. Cách làm đầu tiên ai cũng nghĩ tới là gọi thẳng từng nơi:`, swift({ title: 'Nút “Đặt lại” viết sau, và quên một dòng', run: 'huy hiệu +1\ndanh sách thêm 201\nđiểm +80\nhuy hiệu +1\ndanh sách thêm 301' })`
struct Badge {
    func add() { print("huy hiệu +1") }
}
struct TripList {
    func add(_ room: String) { print("danh sách thêm", room) }
}
struct Points {
    func add(_ amount: Int) { print("điểm +\(amount)") }
}

struct BookingService {
    let badge = Badge(), trips = TripList(), points = Points()

    func book(_ room: String) {
        badge.add()
        trips.add(room)
        points.add(80)
    }
    func bookAgain(_ room: String) {  // nút “Đặt lại”
        badge.add()
        trips.add(room)  // quên cộng điểm
    }
}
let service = BookingService()
service.book("201")
service.bookAgain("301")`, `
Việc của «BookingService» là đặt phòng, vậy mà nó phải biết tên mọi nơi trên màn hình cần đổi theo. Thêm một widget thì lại mở nó ra sửa. Thêm một đường đặt phòng mới thì phải chép lại cả danh sách lời gọi, và thiếu một dòng cũng không ai báo.

@ Khách bấm “Đặt lại”, phòng hiện trong danh sách mà điểm thưởng đứng yên. Họ gọi tổng đài, còn bạn mất cả buổi mới tìm ra dòng bị quên.`],
      v: ripple('Yêu cầu này đụng tới tệp nào?', ['Thêm widget', 'Thêm nút Đặt lại', 'Bỏ điểm thưởng'], {
        'Gọi thẳng': ['BookingService Huy_hiệu Danh_sách Điểm_thưởng Widget', ['0 +4', '0', '0 3'], ['Viết widget xong vẫn phải mở «BookingService» ra, thêm một lời gọi vào mỗi hàm đặt phòng.', 'Hàm mới phải chép lại đủ ba lời gọi. Quên một dòng thì app vẫn chạy, chỉ thiếu điểm.', 'Xoá màn điểm thưởng rồi còn phải đi xoá những lời gọi tới nó.']],
        'Phát tin': ['BookingService Huy_hiệu Danh_sách Điểm_thưởng Widget', ['+4', '0', '3'], ['Widget tự đăng ký nghe tin “vừa đặt phòng”. «BookingService» không biết nó tồn tại.', 'Hàm mới chỉ phát đúng một tin, và mọi nơi đang nghe đều nhận được.', 'Xoá tệp của nó là xong, không nơi nào khác nhắc tới nó.']] }) },
    { t: 'Một nơi phát tin, ai cần thì đăng ký nghe', s: 'Tự viết nơi phát tin', g: 'm', src: ['rg-observer', 'chay'], new: { observer: 'Pattern trong đó một object giữ danh sách những nơi đang nghe và báo cho tất cả khi có chuyện xảy ra.' }, d: [`
Bạn đảo chiều lại. «BookingService» chỉ phát một tin, còn nơi nào quan tâm thì tự xin nghe. Phần phát tin chỉ là một mảng closure:`, swift({ title: 'Nơi phát tin giữ một danh sách người nghe', run: 'huy hiệu +1\ndanh sách thêm 201\nhuy hiệu +1' })`
final class BookingNews {
    private var listeners: [(id: Int, run: (String) -> Void)] = []
    private var count = 0

    func listen(_ run: @escaping (String) -> Void) -> Int {
        count += 1
        listeners.append((count, run))
        return count  // số phiếu, dùng khi muốn thôi nghe
    }
    func stop(_ id: Int) {
        listeners.removeAll { $0.id == id }
    }
    func post(_ room: String) {
        for listener in listeners { listener.run(room) }
    }
}

let news = BookingNews()
_ = news.listen { _ in print("huy hiệu +1") }
let trips = news.listen { print("danh sách thêm", $0) }
news.post("201")
news.stop(trips)  // màn danh sách vừa đóng
news.post("301")`, `
Pattern này tên là **observer**. So với delegate ở chương trước, delegate báo cho **một** nơi và có thể đợi câu trả lời, còn observer báo cho **bao nhiêu nơi cũng được** và không đợi ai trả lời.

! Đừng viết code dựa vào thứ tự nhận tin. Ở đây mảng giữ đúng thứ tự đăng ký, nhưng nhiều thư viện thì không hứa điều đó. Nếu danh sách phải đổi xong rồi huy hiệu mới được đổi, thì đó là một quy trình có thứ tự và bạn nên viết thẳng ra.

~ Hết phòng ngày lễ, khách để lại số điện thoại nhờ báo khi có người trả phòng. Có phòng trống thì lễ tân gọi lần lượt từng số trong sổ. Ai tìm được chỗ khác rồi thì nhờ gạch tên. Khách khỏi phải gọi lên hỏi mỗi sáng.`],
      v: deps('Ai đang có tên trong sổ?', '. loa=BookingNews . / view1=Huy_hiệu view2=Danh_sách view3=Điểm_thưởng', [
        ['Huy hiệu và danh sách xin nghe tin. Nơi phát tin ghi cả hai vào sổ.', 'view1~loa; view2~loa', { gone: 'view3', kv: [['Số nơi đang nghe', '2']] }],
        ['Khách đặt phòng 201. Nơi phát tin gọi lần lượt từng nơi trong sổ.', 'loa>view1; loa>view2', { gone: 'view3', hot: 'loa', tag: { view1: ['+1', 'fin'], view2: ['+201', 'fin'] }, kv: [['Số nơi đang nghe', '2']] }],
        ['Điểm thưởng tới sau, cũng xin nghe. Nơi phát tin không phải sửa dòng nào.', 'view1~loa; view2~loa; view3~loa', { hot: 'view3', kv: [['Số nơi đang nghe', '3']] }],
        ['Khách đóng màn danh sách, và nó xin thôi nghe. Tin tiếp theo chỉ tới hai nơi còn lại.', 'loa>view1; loa>view3', { dim: 'view2', hot: 'loa', tag: { view1: ['+1', 'fin'], view3: ['+80', 'fin'] }, kv: [['Số nơi đang nghe', '2']] }]], { hint: 'Mũi tên xanh là xin nghe tin, mũi tên cam là tin được báo tới.' }) },
    { t: '@Observable tự ghi lại ai đang đọc giá trị nào', s: '@Observable', g: 'c', src: ['ap-observation', 'se-0395', 'ap-migrate', 'chay'], d: [`
Trong SwiftUI bạn không phải tự đăng ký. «@Observable» chèn thêm code vào từng thuộc tính, để ghi lại **ai vừa đọc** nó và báo cho người đó khi nó sắp đổi. Bạn xem được việc này bằng một hàm trong framework «Observation»:`, swift({ title: 'Chỉ người đã đọc rooms mới được báo', run: 'huy hiệu: 0\nđã cộng điểm\nrooms sắp đổi, phải vẽ lại' })`
import Observation

@Observable
final class Trips {
    var rooms: [String] = []
    var points = 0
}
let trips = Trips()

withObservationTracking {
    print("huy hiệu:", trips.rooms.count)  // đọc rooms
} onChange: {
    print("rooms sắp đổi, phải vẽ lại")
}
trips.points += 80  // không ai ở trên đọc points
print("đã cộng điểm")
trips.rooms.append("201")`, `
SwiftUI bọc phần «body» của mỗi View theo cách đó. View nào đọc «rooms» thì chỉ vẽ lại khi «rooms» đổi. «onChange» chỉ được gọi **một lần**, nên sau mỗi lần vẽ SwiftUI lại đăng ký lại từ đầu.

Kiểu cũ là «ObservableObject» thì khác. Một thuộc tính «@Published» đổi là mọi View đang theo dõi object đó đều vẽ lại, kể cả View không đọc tới nó.

! Chỉ những gì được đọc **trong lúc vẽ** mới tính. Nếu bạn chép «trips.rooms.count» vào một biến lúc tạo View rồi hiện biến đó, thì View không theo dõi gì cả và đứng yên mãi.`],
      v: mix_('Thuộc tính này đổi thì View nào vẽ lại?', [['Vừa đổi', ['rooms', 'points', 'guestName'], 0], ['Kiểu dữ liệu', ['@Observable', 'ObservableObject'], 0]], (p, old) => {
        const V = [['Huy hiệu', [0]], ['Thẻ điểm', [1]], ['Trang chủ', [0, 1]]], hit = V.map(([, r]) => old || r.includes(p)), n = hit.filter(Boolean).length;
        return { defs: V.map(([name, r], i) => [name, hit[i] ? 'vẽ lại' : 'đứng yên', hit[i] ? C.amber : C.steel, hit[i]]), rods: [], n: old ? 'Kiểu cũ báo cho mọi View đang theo dõi object, không cần biết View đó đọc thuộc tính nào.' : ['Huy hiệu và trang chủ đọc «rooms» trong «body», nên chỉ hai View đó vẽ lại.', 'Thẻ điểm và trang chủ đọc «points». Huy hiệu không đọc nên đứng yên.', 'Không View nào đọc «guestName», nên đổi nó thì không ai phải vẽ lại.'][p], kv: [['View phải vẽ lại', `${n} trên 3`, 1]] };
      }, { kv: 1, hint: 'Huy hiệu đọc rooms, thẻ điểm đọc points, trang chủ đọc cả hai.' }) },
    { t: 'Theo dõi giá trị mới nhất, hay nghe từng việc xảy ra', s: 'Giá trị hay sự kiện', g: 'c', src: ['ap-observations', 'se-0475', 'ap-asyncstream', 'chay'], d: [`
Code nằm ngoài View cũng có lúc cần theo dõi, như lưu xuống máy mỗi khi danh sách đổi. Từ iOS 26, «Observations» biến một giá trị «@Observable» thành vòng «for await». Bạn chạy thử và để ý số lượt:`, swift({ title: 'Thêm hai phòng liền nhau, vòng lặp chạy một lượt', run: 'huy hiệu: 0\nhuy hiệu: 2' })`
import Observation

@Observable
final class Trips { var rooms: [String] = [] }

let trips = Trips()
let badge = Task {
    for await count in Observations({ trips.rooms.count }) {
        print("huy hiệu:", count)
        if count == 2 { break }
    }
}
try? await Task.sleep(for: .milliseconds(30))
trips.rooms.append("201")
trips.rooms.append("301")
await badge.value`, `
Không có dòng “huy hiệu: 1”. «Observations» gom mọi thay đổi xảy ra trước lần «await» kế tiếp rồi mới đưa ra giá trị cuối. Với màn hình thì đó là điều bạn muốn, vì vẽ con số 1 rồi thay ngay bằng số 2 chỉ tốn công.

Nhưng nếu cần cộng 80 điểm cho **mỗi** phòng, bạn sẽ cộng thiếu. Lúc đó thứ bạn cần nghe là **sự kiện** “vừa đặt một phòng”, không phải giá trị “đang có mấy phòng”. «AsyncStream» giữ đủ từng sự kiện, đổi lại mỗi dòng chỉ dành cho một nơi đọc. Nhiều nơi cùng cần thì mỗi nơi phải có dòng riêng.`],
      v: mix_('Vòng for await chạy mấy lượt?', [['Đặt liền nhau', ['1 phòng', '2 phòng', '3 phòng'], 2], ['Nghe bằng', ['Observations', 'AsyncStream'], 0]], (k, s) => {
        const n = k + 1, rooms_ = ['201', '301', '101'].slice(0, n);
        return { defs: [['Vừa đặt', `${n} phòng`, C.cream], ['Vòng for await', `${s ? n : 1} lượt`, C.amber, 1], ['Cộng điểm', `+${(s ? n : 1) * 80}`, s || n === 1 ? C.sage : C.red]], n: s ? 'Mỗi phòng là một sự kiện riêng, nên điểm được cộng đủ.' : n === 1 ? 'Chỉ có một thay đổi nên hai cách cho kết quả như nhau.' : `${n} thay đổi được gom thành một lượt. Vẽ huy hiệu thì đúng, cộng điểm theo số lượt thì thiếu ${(n - 1) * 80} điểm.`, o: s ? rooms_.map(r => `nhận sự kiện: đặt ${r}`).join('\n') : `nhận giá trị: rooms.count = ${n}` };
      }, { lines: 3 }) },
    { t: 'Quên huỷ đăng ký thì màn hình đã đóng vẫn nghe tin', s: 'Quên huỷ đăng ký', g: 'v', src: ['ap-ncmessage', 'se-0371', 'chay'], d: [`
Nơi phát tin giữ closure trong mảng. Màn hình đóng lại mà closure vẫn nằm đó, và khách mở lại màn hình là có thêm một closure nữa:`, swift({ title: 'Mở ba lần, đặt một phòng, in ba dòng', run: 'thêm chuyến 201\nthêm chuyến 201\nthêm chuyến 201' })`
final class BookingNews {
    private var listeners: [(String) -> Void] = []
    func listen(_ run: @escaping (String) -> Void) {
        listeners.append(run)
    }
    func post(_ room: String) {
        for run in listeners { run(room) }
    }
}
final class TripScreen {
    init(news: BookingNews) {
        news.listen { print("thêm chuyến", $0) }
    }
}
let news = BookingNews()
for _ in 1...3 { _ = TripScreen(news: news) }
news.post("201")`, `
Bắt mọi màn hình nhớ gọi «stop» thì sớm muộn cũng có nơi quên. Cách chắc hơn là trả về một **phiếu**. Màn hình giữ phiếu, màn hình mất thì phiếu mất theo, và phiếu tự xin thôi nghe trong «deinit»:`, swift({ title: 'Phiếu tự huỷ khi không còn ai giữ', run: '0 nơi đang nghe\n1 nơi đang nghe\nmàn hình có 1 chuyến' })`
@MainActor
final class Token {
    private let stop: () -> Void
    init(_ stop: @escaping () -> Void) { self.stop = stop }
    isolated deinit { stop() }  // chạy trên main actor
}
@MainActor
final class BookingNews {
    private var listeners: [Int: (String) -> Void] = [:]
    private var count = 0

    func listen(_ run: @escaping (String) -> Void) -> Token {
        count += 1
        let id = count
        listeners[id] = run
        return Token { [weak self] in
            self?.listeners[id] = nil
        }
    }
    func post(_ room: String) {
        print(listeners.count, "nơi đang nghe")
        for run in listeners.values { run(room) }
    }
}
@MainActor
final class TripScreen {
    private(set) var trips = 0
    private var token: Token?
    init(news: BookingNews) {
        token = news.listen { [weak self] _ in
            self?.trips += 1
        }
    }
}
let news = BookingNews()
for _ in 1...3 { _ = TripScreen(news: news) }
news.post("201")
let screen = TripScreen(news: news)
news.post("301")
print("màn hình có \(screen.trips) chuyến")`, `
«NotificationCenter» kiểu mới cũng trả về một phiếu như vậy, và tự huỷ đăng ký khi phiếu mất. Trong SwiftUI bạn còn ít việc hơn. Đặt vòng «for await» trong «.task» thì View biến mất là task bị huỷ theo.`],
      v: mix_('Khách mở màn chuyến đi vài lần rồi đặt một phòng', [['Số lần mở rồi đóng', ['1 lần', '2 lần', '3 lần'], 2], ['Khi đóng màn hình', ['không huỷ', 'phiếu tự huỷ'], 0]], (k, t) => {
        const n = k + 1, live_ = t ? 1 : n + 1;
        return { defs: [['Màn đang mở', '1 màn', C.sage], ['Màn đã đóng', `${n} màn`, C.steel], ['Còn nghe tin', `${live_} nơi`, live_ > 1 ? C.red : C.lav, 1]], n: t ? 'Mỗi màn đóng lại thì phiếu của nó mất, nên chỉ màn đang mở nhận tin.' : `${n} màn đã đóng vẫn còn tên trong sổ. Một lần đặt phòng mà danh sách cộng ${live_} chuyến.`, o: Array.from({ length: live_ }, () => 'thêm chuyến 201').join('\n') };
      }, { lines: 4 }) },
    { t: 'Chọn cách báo tin, và khi nào cứ gọi thẳng', s: 'Chọn cách báo tin', g: 't', src: ['ap-notif', 'ap-ncmessage', 'rg-observer', 'chay'], d: [`
Tin của hệ thống, như bàn phím sắp hiện hay app sắp vào nền, đi qua «NotificationCenter». Từ iOS 26 bạn khai báo mỗi loại tin thành một kiểu, nên dữ liệu kèm theo có kiểu rõ ràng thay vì nằm trong một «[String: Any]» dễ gõ sai khoá:`, swift({ title: 'Một tin có kiểu riêng', run: 'nghe thấy phòng 201' })`
import Foundation

final class BookingDesk {}
struct DidBook: NotificationCenter.MainActorMessage {
    typealias Subject = BookingDesk
    let room: String
}
let center = NotificationCenter.default
let desk = BookingDesk()
let token = center.addObserver(of: desk, for: DidBook.self) {
    print("nghe thấy phòng", $0.room)
}
center.post(DidBook(room: "201"), subject: desk)
center.removeObserver(token)
center.post(DidBook(room: "301"), subject: desk)`, `
Có nhiều cách báo tin, và bảng này giúp bạn chọn theo người nghe là ai:

${grid('Ai cần biết?|Nên dùng|Vướng ở đâu', [
  ['View SwiftUI hiện dữ liệu chung', '«@Observable»', 'Chỉ cho biết giá trị mới, không cho biết việc gì đã xảy ra'],
  ['Code ngoài View theo dõi một giá trị', '«Observations»', 'Cần iOS 26, gom nhiều lần đổi thành một'],
  ['Một nơi cần đủ từng sự kiện', '«AsyncStream»', 'Hai nơi cùng đọc một dòng thì chia nhau tin'],
  ['Tin của hệ thống, hai module không biết nhau', '«NotificationCenter»', 'Khó lần ra ai gửi, ai nghe'],
  ['Đúng một nơi, ở ngay cạnh', 'Gọi hàm hoặc closure', 'Không có gì vướng, đọc là hiểu']], 'Chọn cách báo tin theo người nghe')}

! Nơi nghe tin A lại phát tin B, nơi nghe tin B lại phát tin C, thì bạn có một chuỗi dây chuyền không ai nhìn thấy trọn vẹn. Bấm “Đi tới định nghĩa” trong Xcode cũng không dẫn bạn đi tiếp được. Thấy chuỗi dài hơn hai nấc, hãy viết lại thành một hàm gọi lần lượt từng bước.

# Hai object nằm cạnh nhau, cái này tạo ra cái kia, thì gọi thẳng một hàm. Phát tin chỉ đáng khi số nơi nghe thay đổi được, hoặc bên phát không được phép biết bên nghe.`],
      v: ['decide', { title: 'Báo tin này bằng cách nào?', nodes: {
        start: { q: 'Có từ hai nơi trở lên cần biết không?', y: 'view', n: 'mot' },
        mot: { r: 'Gọi hàm, closure hoặc delegate', d: 'Một nơi nghe thì đường đi càng thẳng càng dễ đọc.' },
        view: { q: 'Những nơi đó là View SwiftUI cần hiện giá trị mới?', y: 'obs', n: 'he' },
        obs: { r: 'Để dữ liệu trong @Observable', d: 'View đọc giá trị trong «body» là đủ. Bạn không phải đăng ký hay huỷ gì.' },
        he: { q: 'Tin này do hệ thống gửi, hoặc đi giữa hai module không biết nhau?', y: 'nc', n: 'ev' },
        nc: { r: 'NotificationCenter với tin có kiểu', d: 'Khai báo mỗi tin là một struct, và giữ phiếu đăng ký trong object đang nghe.' },
        ev: { r: 'Tự viết nơi phát tin, trả về phiếu', d: 'Mỗi nơi nghe có một phiếu, hoặc một «AsyncStream» riêng nếu muốn dùng «for await».' } } }] }
  ],
  quiz: [
    { q: 'Khách mở màn chuyến đi năm lần rồi đặt một phòng. Danh sách hiện năm chuyến giống hệt nhau. Vì sao?', a: ['Server gửi cùng một tin năm lần', 'Các lần đăng ký cũ vẫn còn nghe tin', 'Nơi phát tin lặp lại tới khi có người nhận'], c: 1, g: 0, at: 5, w: 'Mỗi lần mở là một lần đăng ký mà không lần nào được huỷ. Cho màn hình giữ phiếu đăng ký thì màn đóng là phiếu mất theo.' },
    { q: 'Trang chủ chỉ đọc «trips.rooms» trong «body». «trips» là «@Observable», và «trips.points» vừa đổi. Trang chủ có vẽ lại không?', a: ['Có, vì hai thuộc tính nằm cùng một object', 'Có, nhưng muộn hơn một nhịp', 'Không, vì «body» không đọc «points»'], c: 2, g: 1, at: 3, w: 'Với «ObservableObject» thì câu trả lời ngược lại, đổi một «@Published» là mọi View theo dõi object đều vẽ lại. Đó là một lý do nên chuyển sang «@Observable».' },
    { q: 'App cộng 80 điểm cho mỗi phòng, nghe bằng «Observations({ trips.rooms.count })». Khách đặt hai phòng liền nhau mà chỉ được 80 điểm. Vì sao?', a: ['Hai lần đổi sát nhau được gom thành một lượt', '«Observations» chỉ chạy khi màn hình đang mở', 'Mảng thêm phần tử thì không tính là thay đổi'], c: 0, g: 2, at: 4, w: '«Observations» trả lời câu “đang có mấy phòng”, không phải “vừa có thêm phòng nào”. Muốn cộng đủ thì nghe từng sự kiện qua «AsyncStream».' },
    { q: 'Đồng nghiệp muốn mọi màn hình nói chuyện với nhau qua «NotificationCenter» để “đỡ dính nhau”. Bạn góp ý thế nào?', g: 2, at: 6, own: 'Phát tin làm hai bên không biết nhau, nhưng cũng làm người đọc code không biết ai nghe và nghe khi nào. Em chỉ dùng nó cho tin của hệ thống hoặc giữa hai module tách rời. Hai màn hình hiện chung dữ liệu thì để dữ liệu trong một object «@Observable». Một màn mở màn kia và đợi kết quả thì truyền closure. Đường đi càng thẳng thì tìm lỗi càng nhanh.' },
    { q: 'Màn hình đăng ký nghe tin bằng một closure có gọi «self.reload()». Đóng màn hình mà «deinit» không chạy. Vì sao?', old: 'delegate', at: 5, a: ['Closure được giữ lại, và closure giữ màn hình', '«deinit» chỉ chạy khi app vào nền', 'Màn hình đang tải nên Swift hoãn lại'], c: 0, w: 'Nơi phát tin giữ closure, closure giữ «self». Viết «[weak self]» thì màn hình được giải phóng, và phiếu đăng ký nằm trong nó cũng mất theo.' }
  ]
}
);

Object.assign(EX, {
'strategy': [
  ex('Khách chọn cách xếp phòng', [EASY, 0], `
Hàm «names(by:)» nhận một chuỗi để biết xếp theo gì. Có người gõ nhầm "gía" thay vì "giá", và danh sách lặng lẽ xếp theo khoảng cách. Bạn sửa để hàm nhận thẳng **cách so hai phòng** từ ngoài vào, rồi thêm cách xếp theo điểm mà không sửa hàm nữa.`,
    'Tham số mới có kiểu «(Room, Room) -> Bool», đúng kiểu mà «sorted(by:)» đang cần.', `
Chuỗi gõ sai thì compiler không biết, còn closure gõ sai tên thuộc tính thì báo ngay lúc build. Hàm «names» giờ chỉ còn một dòng và không cần biết app có mấy cách xếp.`,
    swift({ title: 'Đề bài', run: '["201", "301", "101"]' })`
struct Room {
    let name: String, price: Int, meters: Int, score: Double
}
let rooms = [
    Room(name: "101", price: 500_000, meters: 900, score: 4.1),
    Room(name: "201", price: 800_000, meters: 200, score: 4.8),
    Room(name: "301", price: 900_000, meters: 500, score: 4.6)
]
func names(by key: String) -> [String] {
    if key == "giá" {
        return rooms.sorted { $0.price < $1.price }.map(\.name)
    }
    return rooms.sorted { $0.meters < $1.meters }.map(\.name)
}
print(names(by: "gía"))  // gõ nhầm dấu`,
    swift({ title: 'Lời giải', run: '["101", "201", "301"]\n["201", "301", "101"]' })`
struct Room {
    let name: String, price: Int, meters: Int, score: Double
}
let rooms = [
    Room(name: "101", price: 500_000, meters: 900, score: 4.1),
    Room(name: "201", price: 800_000, meters: 200, score: 4.8),
    Room(name: "301", price: 900_000, meters: 500, score: 4.6)
]
func names(by order: (Room, Room) -> Bool) -> [String] {
    rooms.sorted(by: order).map(\.name)
}
print(names { $0.price < $1.price })
print(names { $0.score > $1.score })`),
  ex('Thêm xe đi chung mà không sửa giá taxi', [MID, 0], `
Phí đón sân bay đang tính trong một câu «switch». Khách sạn sắp có xe đi chung, giá bằng taxi chia cho số người. Bạn tách mỗi loại xe thành một kiểu theo protocol «PickupFee», rồi thêm «Shared» **không sửa** «Taxi» và «Bus».`,
    '«Shared» cần biết số người, nên nó có thuộc tính riêng. Nó cũng có thể giữ một «PickupFee» khác ở bên trong để hỏi giá gốc.', `
Số người chỉ có ý nghĩa với xe đi chung, nên nó nằm trong «Shared» chứ không thành tham số mà mọi loại xe đều phải nhận. Câu «switch» cũ sẽ buộc bạn thêm tham số đó cho cả taxi lẫn xe buýt.`,
    swift({ title: 'Đề bài', run: '300.000đ\n60.000đ' })`
func pickupFee(_ kind: String, km: Int) -> Int {
    switch kind {
    case "taxi": km * 15_000
    case "bus": 60_000
    default: 0  // xe đi chung thì sao?
    }
}
print(vnd(pickupFee("taxi", km: 20)))
print(vnd(pickupFee("bus", km: 20)))`,
    swift({ title: 'Lời giải', run: '300.000đ\n60.000đ\n100.000đ' })`
protocol PickupFee {
    func fee(km: Int) -> Int
}
struct Taxi: PickupFee {
    func fee(km: Int) -> Int { km * 15_000 }
}
struct Bus: PickupFee {
    func fee(km: Int) -> Int { 60_000 }
}
struct Shared: PickupFee {  // tệp mới, không đụng tệp cũ
    let people: Int, car: any PickupFee
    func fee(km: Int) -> Int { car.fee(km: km) / people }
}
let choices: [any PickupFee] = [
    Taxi(), Bus(), Shared(people: 3, car: Taxi())
]
for choice in choices { print(vnd(choice.fee(km: 20))) }`),
  ex('Tự chọn giá có lợi nhất và in lý do lên hoá đơn', [HARD, 1], `
App tự áp cách tính rẻ nhất cho khách. Kế toán yêu cầu hoá đơn phải ghi **tên** của cách tính đã dùng. Code đang cất các cách tính bằng closure, nên chỉ in được số tiền. Bạn đổi sang cách viết khác để in được cả hai.`,
    'Closure không tự nói được tên mình. Hãy viết một struct có «name» và giữ closure ở bên trong, rồi dùng «min(by:)».', `
Đây là cách ở giữa. Mỗi cách tính vẫn viết gọn trên một dòng, nhưng đã có tên để in ra và để viết test. Khi cách tính cần thêm nhiều dữ liệu riêng, bạn chuyển tiếp sang protocol.`,
    swift({ title: 'Đề bài', run: 'Khách trả 5.040.000đ' })`
struct Stay { let nights: Int, base: Int }

let rules: [(Stay) -> Int] = [
    { $0.nights * $0.base },
    { $0.nights * $0.base * 90 / 100 },
    { ($0.nights - 1) * $0.base + 300_000 }
]
let stay = Stay(nights: 7, base: 800_000)
let best = rules.map { $0(stay) }.min()!
print("Khách trả", vnd(best))`,
    swift({ title: 'Lời giải', run: 'Khách trả 5.040.000đ (Ở từ 7 đêm)' })`
struct Stay { let nights: Int, base: Int }
struct Rule {
    let name: String
    let price: (Stay) -> Int
}

let rules = [
    Rule(name: "Giá thường") { $0.nights * $0.base },
    Rule(name: "Ở từ 7 đêm") {
        $0.nights * $0.base * 90 / 100
    },
    Rule(name: "Đêm cuối giá rẻ") {
        ($0.nights - 1) * $0.base + 300_000
    }
]
let stay = Stay(nights: 7, base: 800_000)
let best = rules.min { $0.price(stay) < $1.price(stay) }!
print("Khách trả \(vnd(best.price(stay))) (\(best.name))")`)
],
'state': [
  ex('Bấm Đặt phòng hai lần chỉ tạo một đơn', [EASY, 0], `
Khách sốt ruột bấm nút “Đặt phòng” hai lần và server nhận hai đơn. Nút đang dùng hai biến «Bool», và cuối cùng còn ở trạng thái vừa đang gửi vừa đã xong. Bạn đổi «BookButton» thành **enum** ba trạng thái, và chỉ gửi đơn khi nút đang sẵn sàng.`,
    'Ba trạng thái là «ready», «sending», «done». Trong «tap()», dùng «guard case .ready = self else { return }».', `
Bạn không phải thêm biến nào để nhớ “đã bấm rồi”. Lần bấm đầu đưa nút sang «sending», nên lần bấm sau tự rơi vào nhánh «return».`,
    swift({ title: 'Đề bài', run: 'gửi đơn lên server\ngửi đơn lên server\ntrue true' })`
struct BookButton {
    var isSending = false, isDone = false

    mutating func tap() {
        if isDone { return }
        isSending = true
        print("gửi đơn lên server")
    }
    mutating func finished() { isDone = true }
}
var button = BookButton()
button.tap()
button.tap()  // khách bấm thêm lần nữa
button.finished()
print(button.isSending, button.isDone)`,
    swift({ title: 'Lời giải', run: 'gửi đơn lên server\ndone' })`
enum BookButton {
    case ready, sending, done

    mutating func tap() {
        guard case .ready = self else { return }
        self = .sending
        print("gửi đơn lên server")
    }
    mutating func finished() { self = .done }
}
var button = BookButton.ready
button.tap()
button.tap()  // khách bấm thêm lần nữa
button.finished()
print(button)`),
  ex('Viết test cho bảng chuyển trạng thái', [MID, 1], `
Có người thấy hai dòng «cancel» dài quá nên gộp thành «case (_, .cancel)». Từ hôm đó khách đang ở trong phòng vẫn huỷ được đơn. Bài test đang báo hỏng. Bạn sửa bảng, rồi viết thêm một bài test chắc rằng đơn đã huỷ thì **không việc nào** làm nó đổi nữa.`,
    'Dấu «_» nhận mọi trạng thái. Bài test thứ hai nên chạy với từng việc, dùng «arguments: Event.allCases».', `
Bài test thứ hai chạy đủ bốn việc trong một lần viết. Sau này ai thêm việc thứ năm thì nó tự được kiểm, vì «allCases» lấy danh sách từ chính enum.`,
    swift({ title: 'Đề bài', run: /✘ Test "Đang ở thì không huỷ được"/, want: '✘ Test "Đang ở thì không huỷ được" recorded an issue: Expectation failed: Booking.staying.next(after: .cancel) == nil', now: 'Bảng đang cho huỷ ở mọi trạng thái nên bài test báo hỏng.' })`
import Testing

enum Event: CaseIterable {
    case pay, checkIn, checkOut, cancel
}
enum Booking {
    case held, paid, staying, done, cancelled

    func next(after event: Event) -> Booking? {
        switch (self, event) {
        case (.held, .pay): .paid
        case (.paid, .checkIn): .staying
        case (.staying, .checkOut): .done
        case (_, .cancel): .cancelled
        default: nil
        }
    }
}
@Test("Đang ở thì không huỷ được") func stay() {
    #expect(Booking.staying.next(after: .cancel) == nil)
}`,
    swift({ title: 'Lời giải', run: '✔ Test "Đang ở thì không huỷ được" passed.\n✔ Test "Đơn đã huỷ thì đứng yên" with 4 test cases passed.\n✔ Test run with 2 tests in 0 suites passed.', want: 'Hai bài test đều đạt, bài thứ hai chạy bốn lần với bốn việc.' })`
import Testing

enum Event: CaseIterable {
    case pay, checkIn, checkOut, cancel
}
enum Booking {
    case held, paid, staying, done, cancelled

    func next(after event: Event) -> Booking? {
        switch (self, event) {
        case (.held, .pay): .paid
        case (.paid, .checkIn): .staying
        case (.staying, .checkOut): .done
        case (.held, .cancel), (.paid, .cancel): .cancelled
        default: nil
        }
    }
}
@Test("Đang ở thì không huỷ được") func stay() {
    #expect(Booking.staying.next(after: .cancel) == nil)
}
@Test("Đơn đã huỷ thì đứng yên", arguments: Event.allCases)
func dead(event: Event) {
    #expect(Booking.cancelled.next(after: event) == nil)
}`),
  ex('Tin từ server đến sai thứ tự', [HARD, 1], `
Điện thoại vừa có mạng trở lại và nhận ba tin một lúc, nhưng tin “trả phòng” tới trước tin “nhận phòng”. Bảng chuyển từ chối tin đến sớm rồi bỏ luôn, nên đơn dừng ở «staying» mãi. Bạn sửa «receive» để tin đến sớm được **giữ lại** và thử lại sau.`,
    'Cất mọi tin vào một mảng chờ. Sau mỗi lần chuyển được, tìm trong mảng xem giờ đã có tin nào hợp lệ chưa.', `
Vòng «while» chạy tới khi không còn tin nào trong mảng dùng được. Bảng chuyển không phải sửa gì, nó vẫn chỉ trả lời câu “lúc này việc này có được không”. App thật còn nên hỏi lại server khi một tin nằm chờ quá lâu.`,
    swift({ title: 'Đề bài', run: 'sau pay là paid\nbỏ qua checkOut\nsau checkIn là staying\ndừng ở staying' })`
enum Event { case pay, checkIn, checkOut }
enum Booking {
    case held, paid, staying, done

    func next(after event: Event) -> Booking? {
        switch (self, event) {
        case (.held, .pay): .paid
        case (.paid, .checkIn): .staying
        case (.staying, .checkOut): .done
        default: nil
        }
    }
}
struct Tracker {
    var booking = Booking.held

    mutating func receive(_ event: Event) {
        guard let next = booking.next(after: event)
        else { return print("bỏ qua \(event)") }
        booking = next
        print("sau \(event) là \(booking)")
    }
}
var tracker = Tracker()
for event in [Event.pay, .checkOut, .checkIn] {
    tracker.receive(event)
}
print("dừng ở \(tracker.booking)")`,
    swift({ title: 'Lời giải', run: 'sau pay là paid\nsau checkIn là staying\nsau checkOut là done\ndừng ở done' })`
enum Event { case pay, checkIn, checkOut }
enum Booking {
    case held, paid, staying, done

    func next(after event: Event) -> Booking? {
        switch (self, event) {
        case (.held, .pay): .paid
        case (.paid, .checkIn): .staying
        case (.staying, .checkOut): .done
        default: nil
        }
    }
}
struct Tracker {
    var booking = Booking.held
    var waiting: [Event] = []

    mutating func receive(_ event: Event) {
        waiting.append(event)
        while let i = waiting.firstIndex(where: {
            booking.next(after: $0) != nil
        }) {
            let event = waiting.remove(at: i)
            booking = booking.next(after: event)!
            print("sau \(event) là \(booking)")
        }
    }
}
var tracker = Tracker()
for event in [Event.pay, .checkOut, .checkIn] {
    tracker.receive(event)
}
print("dừng ở \(tracker.booking)")`)
],
'delegate': [
  ex('Ô đếm số khách dùng được ở hai màn hình', [EASY, 0], `
«GuestCounter» đang giữ thẳng «BookingScreen». Màn mua vé buffet cũng cần ô đếm này. Bạn viết protocol «GuestCounterDelegate» để ô đếm **không biết** tên màn hình nào, rồi dùng nó cho cả hai.`,
    'Protocol chỉ cần một hàm báo số khách vừa đổi. Nhớ «AnyObject» và «weak».', `
Ô đếm chỉ báo con số. Nhân với giá bao nhiêu là việc của từng màn hình, nên giá buffet đổi thì ô đếm không phải mở ra.`,
    swift({ title: 'Đề bài', run: 'Ăn sáng 240.000đ' })`
final class GuestCounter {
    let screen: BookingScreen
    var guests = 1
    init(screen: BookingScreen) { self.screen = screen }

    func plus() {
        guests += 1
        screen.showBreakfast(guests)
    }
}
final class BookingScreen {
    func showBreakfast(_ guests: Int) {
        print("Ăn sáng \(vnd(guests * 120_000))")
    }
}
GuestCounter(screen: BookingScreen()).plus()`,
    swift({ title: 'Lời giải', run: 'Ăn sáng 240.000đ\nVé buffet 700.000đ' })`
protocol GuestCounterDelegate: AnyObject {
    func counter(_ counter: GuestCounter,
                 didChange guests: Int)
}
final class GuestCounter {
    weak var delegate: (any GuestCounterDelegate)?
    var guests = 1

    func plus() {
        guests += 1
        delegate?.counter(self, didChange: guests)
    }
}
final class BookingScreen: GuestCounterDelegate {
    let counter = GuestCounter()
    init() { counter.delegate = self }
    func counter(_ counter: GuestCounter,
                 didChange guests: Int) {
        print("Ăn sáng \(vnd(guests * 120_000))")
    }
}
final class BuffetScreen: GuestCounterDelegate {
    let counter = GuestCounter()
    init() { counter.delegate = self }
    func counter(_ counter: GuestCounter,
                 didChange guests: Int) {
        print("Vé buffet \(vnd(guests * 350_000))")
    }
}
let booking = BookingScreen(), buffet = BuffetScreen()
booking.counter.plus()
buffet.counter.plus()`),
  ex('Quét mã mở cửa mà không có gì xảy ra', [MID, 1], `
Khách quét mã QR ở sảnh, máy quét chạy xong mà cửa không mở. Không có lỗi nào, chỉ có một cảnh báo lúc build mà không ai đọc. Bạn tìm xem **ai đang giữ** «DoorOpener», rồi sửa cho cửa mở.`,
    '«scanner.delegate» là «weak», nên gán một object vừa tạo vào đó thì không ai giữ nó cả.', `
Biến «weak» không giữ object sống. Bạn cho «LobbyScreen» giữ «DoorOpener» trong một thuộc tính, và object sống đúng bằng màn hình.`,
    swift({ title: 'Đề bài', run: 'không ai nghe máy quét' })`
protocol ScannerDelegate: AnyObject {
    func didScan(_ code: String)
}
final class Scanner {
    weak var delegate: (any ScannerDelegate)?
    func finish() {
        guard let delegate
        else { return print("không ai nghe máy quét") }
        delegate.didScan("PHONG-201")
    }
}
final class DoorOpener: ScannerDelegate {
    func didScan(_ code: String) { print("mở cửa \(code)") }
}
final class LobbyScreen {
    let scanner = Scanner()
    func open() { scanner.delegate = DoorOpener() }
}
let lobby = LobbyScreen()
lobby.open()
lobby.scanner.finish()`,
    swift({ title: 'Lời giải', run: 'mở cửa PHONG-201' })`
protocol ScannerDelegate: AnyObject {
    func didScan(_ code: String)
}
final class Scanner {
    weak var delegate: (any ScannerDelegate)?
    func finish() {
        guard let delegate
        else { return print("không ai nghe máy quét") }
        delegate.didScan("PHONG-201")
    }
}
final class DoorOpener: ScannerDelegate {
    func didScan(_ code: String) { print("mở cửa \(code)") }
}
final class LobbyScreen {
    let scanner = Scanner()
    let opener = DoorOpener()  // màn hình giữ nó sống
    func open() { scanner.delegate = opener }
}
let lobby = LobbyScreen()
lobby.open()
lobby.scanner.finish()`),
  ex('Quét mã bằng một lời gọi async', [HARD, 2], `
SDK máy quét báo kết quả qua hai hàm delegate, một khi quét được, một khi hỏng. Màn hình muốn viết «let code = try await scan()» cho gọn. Bạn viết «ScanOnce» làm delegate và **trả lời đúng một lần** qua continuation.`,
    'Cất continuation vào một thuộc tính trong «withCheckedThrowingContinuation», gọi «resume» trong hai hàm delegate rồi gán lại «nil».', `
Continuation phải được gọi đúng một lần. Gán «nil» sau khi gọi giúp lần báo tin thứ hai của SDK bị bỏ qua thay vì làm app dừng. «ScanOnce» sống suốt lúc đợi vì hàm «scan» của nó đang chạy dở.`,
    swift({ title: 'Đề bài', run: 'máy quét chạy, chưa ai nhận kết quả' })`
@MainActor
protocol ScannerDelegate: AnyObject {
    func scanner(_ scanner: Scanner, didScan code: String)
    func scanner(_ scanner: Scanner, didFail why: String)
}
@MainActor
final class Scanner {  // của SDK, một lúc sau mới báo
    weak var delegate: (any ScannerDelegate)?
    func start(_ code: String?) {
        Task {
            try? await Task.sleep(for: .milliseconds(20))
            if let code {
                delegate?.scanner(self, didScan: code)
            } else {
                delegate?.scanner(self, didFail: "tối quá")
            }
        }
    }
}
Scanner().start("PHONG-201")
print("máy quét chạy, chưa ai nhận kết quả")`,
    swift({ title: 'Lời giải', run: 'PHONG-201\nkhông quét được vì tối quá' })`
@MainActor
protocol ScannerDelegate: AnyObject {
    func scanner(_ scanner: Scanner, didScan code: String)
    func scanner(_ scanner: Scanner, didFail why: String)
}
@MainActor
final class Scanner {  // của SDK, một lúc sau mới báo
    weak var delegate: (any ScannerDelegate)?
    func start(_ code: String?) {
        Task {
            try? await Task.sleep(for: .milliseconds(20))
            if let code {
                delegate?.scanner(self, didScan: code)
            } else {
                delegate?.scanner(self, didFail: "tối quá")
            }
        }
    }
}
struct ScanFailed: Error { let why: String }

@MainActor
final class ScanOnce: ScannerDelegate {
    private let scanner = Scanner()
    private var next: CheckedContinuation<String, any Error>?

    func scan(_ code: String?) async throws -> String {
        try await withCheckedThrowingContinuation { next in
            self.next = next
            scanner.delegate = self
            scanner.start(code)
        }
    }
    func scanner(_ scanner: Scanner, didScan code: String) {
        next?.resume(returning: code)
        next = nil
    }
    func scanner(_ scanner: Scanner, didFail why: String) {
        next?.resume(throwing: ScanFailed(why: why))
        next = nil
    }
}
print(try await ScanOnce().scan("PHONG-201"))
do {
    print(try await ScanOnce().scan(nil))
} catch let error as ScanFailed {
    print("không quét được vì", error.why)
}`)
],
'observer': [
  ex('Thêm widget mà không mở BookingService', [EASY, 0], `
«BookingService» đang gọi thẳng huy hiệu và danh sách. Bạn viết «BookingNews» rồi sửa để dịch vụ này **chỉ phát một tin**. Sau đó cho widget cùng nghe, và nút “Đặt lại” cũng phải báo đủ mọi nơi.`,
    '«BookingService» chỉ giữ một «BookingNews». Nơi ghép app mới là nơi gọi «listen» cho từng phần.', `
Danh sách người nghe chuyển từ trong «BookingService» ra nơi ghép app. Thêm hay bớt một nơi nghe giờ là thêm hay bớt một dòng ở đó.`,
    swift({ title: 'Đề bài', run: 'huy hiệu +1\ndanh sách thêm 201\nhuy hiệu +1' })`
struct BookingService {
    func book(_ room: String) {
        print("huy hiệu +1")
        print("danh sách thêm", room)
    }
    func bookAgain(_ room: String) {
        print("huy hiệu +1")  // quên danh sách
    }
}
let service = BookingService()
service.book("201")
service.bookAgain("301")`,
    swift({ title: 'Lời giải', run: 'huy hiệu +1\ndanh sách thêm 201\nwidget: 201\nhuy hiệu +1\ndanh sách thêm 301\nwidget: 301' })`
final class BookingNews {
    private var listeners: [(String) -> Void] = []
    func listen(_ run: @escaping (String) -> Void) {
        listeners.append(run)
    }
    func post(_ room: String) {
        for run in listeners { run(room) }
    }
}
struct BookingService {
    let news: BookingNews
    func book(_ room: String) { news.post(room) }
    func bookAgain(_ room: String) { news.post(room) }
}

// nơi ghép app
let news = BookingNews()
news.listen { _ in print("huy hiệu +1") }
news.listen { print("danh sách thêm", $0) }
news.listen { print("widget:", $0) }

let service = BookingService(news: news)
service.book("201")
service.bookAgain("301")`),
  ex('Nhãn tổng tiền đứng yên', [MID, 1], `
Khách thêm phòng vào giỏ mà nhãn tổng tiền vẫn ghi 0đ. Hàm «render» ở dưới làm giống SwiftUI, tức là vẽ, rồi vẽ lại khi giá trị **đã đọc lúc vẽ** thay đổi. Bạn tìm xem «TotalLabel» đọc giỏ hàng lúc nào, rồi sửa.`,
    '«total» được tính một lần trong «init». Lúc «render» chạy thì không ai đọc «cart.rooms» nữa.', `
Lỗi này rất hay gặp trong SwiftUI, khi người ta chép dữ liệu vào «@State» lúc tạo View. Giữ lại cả object «Cart» và tính trong lúc vẽ thì «@Observable» mới ghi được rằng bạn đang đọc nó.`,
    swift({ title: 'Đề bài', run: 'Tổng 0đ' })`
import Observation

@Observable
final class Cart { var rooms: [Int] = [] }

struct TotalLabel {
    let total: Int
    init(cart: Cart) { total = cart.rooms.reduce(0, +) }
    var text: String { "Tổng \(vnd(total))" }
}
@MainActor func render(_ label: TotalLabel) {
    withObservationTracking {
        print(label.text)
    } onChange: {
        Task { @MainActor in render(label) }
    }
}
let cart = Cart()
render(TotalLabel(cart: cart))
cart.rooms.append(800_000)
try? await Task.sleep(for: .milliseconds(30))`,
    swift({ title: 'Lời giải', run: 'Tổng 0đ\nTổng 800.000đ' })`
import Observation

@MainActor @Observable
final class Cart { var rooms: [Int] = [] }

@MainActor
struct TotalLabel {
    let cart: Cart  // giữ object, đừng chép giá trị
    var text: String {
        "Tổng \(vnd(cart.rooms.reduce(0, +)))"
    }
}
@MainActor func render(_ label: TotalLabel) {
    withObservationTracking {
        print(label.text)
    } onChange: {
        Task { @MainActor in render(label) }
    }
}
let cart = Cart()
render(TotalLabel(cart: cart))
cart.rooms.append(800_000)
try? await Task.sleep(for: .milliseconds(30))`),
  ex('Hai nơi báo qua báo lại làm app dừng', [HARD, 0], `
Đổi tổng tiền thì điểm đổi theo. Có người thêm chiều ngược lại, để đổi điểm thì tổng tiền cũng đổi. Từ đó chỉ cần gán một số là app dừng. Bạn sửa «Box» sao cho **chỉ báo khi giá trị thật sự khác**, rồi nghĩ xem có nên giữ cả hai chiều không.`,
    'Trong «didSet» có sẵn «oldValue». So với «value» trước khi báo.', `
Chặn báo trùng làm vòng lặp dừng, và thư viện nào cũng nên làm vậy. Nhưng cách chắc hơn là chỉ có một chiều. Điểm luôn tính ra từ tổng tiền, nên bạn viết nó thành thuộc tính tính toán và bỏ hẳn chiều ngược lại.`,
    swift({ title: 'Đề bài', crash: 1 })`
final class Box {
    private var listeners: [(Int) -> Void] = []
    var value: Int {
        didSet { for run in listeners { run(value) } }
    }
    init(_ value: Int) { self.value = value }
    func listen(_ run: @escaping (Int) -> Void) {
        listeners.append(run)
    }
}
let total = Box(0), points = Box(0)
total.listen { points.value = $0 / 10_000 }
points.listen { total.value = $0 * 10_000 }
total.value = 800_000
print("tổng \(total.value), điểm \(points.value)")`,
    swift({ title: 'Lời giải', run: 'tổng 800000, điểm 80' })`
final class Box {
    private var listeners: [(Int) -> Void] = []
    var value: Int {
        didSet {
            guard value != oldValue else { return }
            for run in listeners { run(value) }
        }
    }
    init(_ value: Int) { self.value = value }
    func listen(_ run: @escaping (Int) -> Void) {
        listeners.append(run)
    }
}
let total = Box(0), points = Box(0)
total.listen { points.value = $0 / 10_000 }
points.listen { total.value = $0 * 10_000 }
total.value = 800_000
print("tổng \(total.value), điểm \(points.value)")`)
]
});
