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
«discount» nhận vào một cách tính và trả ra một cách tính mới. Cách tính mới giữ cách tính cũ để gọi về sau, nên phải có chữ «@escaping» như ở chương 12. Ngày vàng chỉ có một hôm nên bạn viết luôn tại chỗ, khỏi đặt tên.

Closure có hai điểm yếu so với một kiểu riêng. Swift không so sánh được hai closure với nhau, nên bạn không hỏi được khách đang chọn cách nào. Và closure cũng chỉ có một việc để làm, nên khi cách tính cần thêm tên hay lời giải thích để in lên hoá đơn thì struct tiện hơn.

! Trong app mới, hàm «normal» thuộc main actor. Nếu «PriceRule» là closure «@Sendable» để tính ở thread khác, compiler báo «loses global actor». Bạn viết «nonisolated» trước «func», vì phép nhân này không đụng gì tới màn hình.`],
      v: ['sorter', { title: 'Closure hay một kiểu riêng?', ask: 'Trường hợp này nên viết bằng gì?', yes: 'Closure', no: 'Kiểu riêng', items: [
        { txt: 'Xếp danh sách phòng theo giá, dùng ở đúng một màn hình.', yes: true, why: 'Chỉ cần một phép so hai phòng, viết ngay tại chỗ là dễ đọc nhất.' },
        { txt: 'Mỗi cách tính giá phải in tên và điều kiện áp dụng lên hoá đơn.', yes: false, why: 'Ngoài phép tính còn có tên và lời giải thích đi kèm, nên một hàm không chở hết.' },
        { txt: 'Màn hình phải tô đậm cách xếp mà khách đang chọn.', yes: false, why: 'Bạn cần so xem cách đang chọn có phải là nút này không, mà closure thì không so sánh được.' },
        { txt: 'Cổng thanh toán có hàm trả tiền, hoàn tiền và xem lịch sử.', yes: false, why: 'Ba hàm phải đi cùng một hãng. Tách thành ba closure rời thì dễ lẫn hãng này với hãng kia.' },
        { txt: 'Giá ngày vàng, chạy đúng một ngày rồi bỏ.', yes: true, why: 'Một dòng tại nơi ghép là đủ, hôm sau xoá đi cũng không để lại tệp nào.' }] }] },
    { t: 'Class cha giữ quy trình, class con điền vài bước', s: 'Template Method', g: 'c', src: ['rg-template-method', 'ap-uivc', 'ap-vwa', 'chay'], new: { 'template method': 'Hàm ở class cha giữ nguyên thứ tự các bước, và chừa vài bước cho class con ghi đè.', hook: 'Hàm mà class cha để trống hoặc làm sẵn việc mặc định, để class con ghi đè khi muốn chen việc của mình vào.' }, d: [`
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

Trong UIKit bạn gặp hook suốt ngày. Khi màn hình sắp hiện hay vừa ẩn đi, «UIViewController» tự gọi «viewWillAppear» hoặc «viewDidDisappear» của chính nó, để class con của bạn ghi đè và làm thêm việc. Khác với «footer()» để trống, hai hàm này có sẵn việc bên trong, nên khi ghi đè bạn phải gọi cả bản của class cha, như «super.viewWillAppear(animated)».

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
    { q: 'Phỏng vấn hỏi: “Strategy khác Template Method thế nào, và trong Swift bạn nghiêng về cách nào?”', g: 2, at: 4, own: 'Cả hai đều cho phép thay một phần cách làm. Template Method đặt quy trình ở class cha rồi để class con ghi đè vài bước, nên object tạo xong là cố định một kiểu. Strategy đưa cách làm vào từ ngoài qua protocol hoặc closure, nên đổi được lúc app đang chạy và test riêng từng cách. Tôi nghiêng về Strategy vì dùng được với struct, còn Template Method thì gặp khi viết class con của «UIViewController».' },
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
Ba biến, mỗi biến hai giá trị, nên có ${calc('2 * 2 * 2', '8')} tổ hợp. Khách sạn chỉ dùng bốn trong số đó, gồm đang giữ chỗ, đã trả tiền, đang ở và đã huỷ. Ba tổ hợp nữa là vô lý. Tổ hợp cuối cùng, đã trả rồi huỷ, thì có thật ngoài đời, nhưng ba biến này không nói được tiền đã hoàn chưa. Compiler vẫn cho bạn tạo ra cả tám.

Vì vậy hàm nào đụng tới đơn cũng phải tự nhớ tắt biến này, bật biến kia. Thêm một biến nữa thì số tổ hợp thành ${calc('2 * 2 * 2 * 2', '16')}, còn số trạng thái có nghĩa chỉ tăng thêm một.

@ Màn hình hiện cả nhãn “Đang ở” lẫn nút “Đặt lại”. Khách bấm thử, và khách sạn có hai đơn cho cùng một người.`],
      v: mix_('Tổ hợp này nghĩa là gì?', [['Đang bật', ['isPaid', 'isStaying', 'isCancelled'], [0, 1]]], k => {
        const [p, s, c] = [0, 1, 2].map(i => k.includes(i)), i = +p + 2 * s + 4 * c;
        const [ok, name, why] = [[1, 'Đang giữ chỗ', 'Chưa biến nào bật. Đơn vừa tạo, đang đợi khách trả tiền.'], [1, 'Đã trả tiền', 'Khách đã trả, chưa tới ngày nhận phòng.'], [0, 'Vô lý', 'Đang ở mà chưa trả tiền. Khách sạn này thu tiền trước nên chuyện đó không xảy ra được.'], [1, 'Đang ở', 'Đã trả tiền và đã nhận phòng.'], [1, 'Đã huỷ', 'Đơn bị huỷ khi chưa trả tiền.'], [0, 'Không rõ', 'Đã trả rồi huỷ, vậy tiền đã hoàn chưa? Mỗi người đọc code sẽ hiểu một kiểu.'], [0, 'Vô lý', 'Vừa đang ở vừa đã huỷ, lại chưa trả tiền.'], [0, 'Vô lý', 'Đây chính là kết quả của đoạn code bên cạnh.']][i];
        return { defs: [['isPaid', String(p), p ? C.sage : C.steel], ['isStaying', String(s), s ? C.sage : C.steel], ['isCancelled', String(c), c ? C.sage : C.steel], ['Nghĩa là', name, ok ? C.lav : C.red, 1]], rods: [[0, 1], [1, 2], [2, 3]], n: why, kv: [['Tổ hợp có thể tạo', '8'], ['Tổ hợp có nghĩa', '4']] };
      }, { kv: 1 }) },
    { t: 'Một enum mang theo dữ liệu thay cho cả bó biến Bool', s: 'Enum mang dữ liệu', g: 'm', src: ['rg-state', 'sb-enum', 'chay'], new: { 'state pattern': 'Cho mỗi trạng thái một phần code riêng, để object cư xử khác nhau tuỳ nó đang ở trạng thái nào.' }, d: [`
Đơn lúc nào cũng ở **đúng một** trạng thái, và «enum» sinh ra để nói điều đó. Mỗi «case» còn mang theo được dữ liệu chỉ có nghĩa trong trạng thái ấy:`, swift({ title: 'Đơn chỉ ở một trong bốn trạng thái', run: 'giữ chỗ, còn 15 phút\nđã trả tiền' })`
enum Status {
    case held(minutesLeft: Int)
    case paid
    case staying(room: String)
    case cancelled(reason: String)
}
struct Booking {
    let guest: String
    var paymentCode: String?
    var status: Status

    var label: String {
        switch status {
        case .held(let left): "giữ chỗ, còn \(left) phút"
        case .paid: "đã trả tiền"
        case .staying(let room): "đang ở phòng \(room)"
        case .cancelled(let reason): "đã huỷ vì \(reason)"
        }
    }
}
var booking = Booking(guest: "Lan",
                      status: .held(minutesLeft: 15))
print(booking.label)
booking.paymentCode = "A7"
booking.status = .paid
print(booking.label)`, `
Gán trạng thái mới là trạng thái cũ mất hẳn, nên không còn biến nào để quên tắt. Câu “đang ở, đã huỷ” giờ không viết ra được nữa.

Dữ liệu cũng gọn theo. Với cách cũ, «Booking» phải có thêm «roomNumber» kiểu «String?», và ở đâu bạn cũng phải hỏi xem nó có «nil» không. Giờ thì số phòng chỉ tồn tại khi khách đang ở, và lúc đó chắc chắn có.

Ngược lại, dữ liệu đi kèm một «case» sẽ mất theo «case» đó. Tên khách thì trạng thái nào cũng cần, nên nó nằm ở struct bên ngoài. Mã thanh toán cũng vậy, vì huỷ đơn rồi app vẫn phải có nó để hoàn tiền.`],
      v: ['sorter', { title: 'Câu này có tạo ra được bằng enum không?', ask: 'Với enum ở trên, tạo ra đơn thế này được không?', yes: 'Tạo được', no: 'Không tạo được', items: [
        { txt: 'Đơn đang giữ chỗ, còn 3 phút.', yes: true, why: 'Viết là «.held(minutesLeft: 3)», đúng với những gì enum cho phép.' },
        { txt: 'Khách đang ở nhưng đơn chưa có số phòng.', yes: false, why: '«.staying» bắt buộc phải kèm «room». Bỏ trống thì code không build được.' },
        { txt: 'Đơn vừa đã trả tiền vừa đã huỷ.', yes: false, why: 'Biến «status» chỉ giữ được một «case» tại một lúc.' },
        { txt: 'Khách đang ở, số phòng là chuỗi rỗng.', yes: true, why: 'Enum chặn tổ hợp sai, không chặn được nội dung sai. Muốn chặn nốt thì bạn kiểm tra ngay lúc nhận số phòng từ server.' }] }] },
    { t: 'Viết bảng chuyển để từ chối việc sai lúc', s: 'Bảng chuyển', g: 'c', src: ['rg-state', 'chay'], new: { 'state machine': 'Mô hình gồm một số trạng thái cố định và danh sách những đường được phép đi từ trạng thái này sang trạng thái khác.' }, d: [`
Enum mới nói đơn có thể **ở đâu**, chưa nói đơn được **đi đâu**. Đơn đang giữ chỗ không thể nhảy thẳng sang đang ở. Bạn viết mọi đường được phép vào một câu «switch»:`, swift({ title: 'Cả bảng nằm trong một hàm', run: 'held → paid\npaid → staying\nkhông cho cancel khi đang staying\nstaying → done' })`
enum Event { case pay, checkIn, checkOut, cancel }

enum Status {
    case held, paid, staying, done, cancelled

    func next(after event: Event) -> Status? {
        switch (self, event) {
        case (.held, .pay): .paid
        case (.paid, .checkIn): .staying
        case (.staying, .checkOut): .done
        case (.held, .cancel), (.paid, .cancel): .cancelled
        default: nil  // không có đường này
        }
    }
}
var status = Status.held
for event in [Event.pay, .checkIn, .cancel, .checkOut] {
    if let next = status.next(after: event) {
        print("\(status) → \(next)")
        status = next
    } else {
        print("không cho \(event) khi đang \(status)")
    }
}`, `
Một object chỉ được đi theo những đường có sẵn như vậy gọi là **state machine**. Người mới vào đội đọc bốn dòng «case» là biết hết đời sống của một đơn, thay vì đi gom từng câu «if» ở mười tệp.

Hàm này không gọi mạng và không vẽ gì, nên bài test của nó chỉ là những cặp vào và ra. Bạn sẽ viết những bài test đó ở phần bài tập.

~ Lễ tân không trao chìa khoá cho người chưa trả tiền, cũng không nhận huỷ phòng khi khách đang nằm trong đó. Họ không cần nhớ từng vị khách, chỉ cần liếc xem đơn đang ở ô nào trên bảng.`],
      v: fsm('Bấm một việc để xem đơn đi đâu', 'Đơn vừa tạo, đang giữ chỗ cho khách. Bạn thử bấm cả những việc sai lúc.', { held: [-196, -96, 'Giữ chỗ', C.amber], paid: [0, -96, 'Đã trả', C.sage], staying: [196, -96, 'Đang ở', C.sage], cancelled: [-98, 92, 'Đã huỷ', C.peach], done: [196, 92, 'Đã xong', C.lav] },
        'held pay paid; paid checkIn staying; staying checkOut done; held cancel cancelled; paid cancel cancelled', { pay: 'Trả tiền', checkIn: 'Nhận phòng', checkOut: 'Trả phòng', cancel: 'Huỷ đơn' },
        { 'held pay': 'Khách trả tiền xong, đơn chuyển sang đã trả.', 'paid checkIn': 'Đã trả tiền nên lễ tân đưa chìa khoá.', 'staying checkOut': 'Khách trả phòng, đơn kết thúc.', 'held cancel': 'Chưa trả tiền nên huỷ là xong, không phải hoàn gì.', 'paid cancel': 'Huỷ được, và app phải nhớ hoàn tiền cho khách.' },
        (at_, e) => `Trong bảng không có dòng nào cho “${e.toLowerCase()}” khi đơn đang là “${at_.toLowerCase()}”, nên hàm trả về «nil» và đơn giữ nguyên.`) },
    { t: 'Mỗi trạng thái một kiểu, và khác Strategy ở đâu', s: 'State và Strategy', g: 'm', src: ['rg-state', 'chay'], d: [`
Cuốn Gang of Four viết **State** theo cách khác, vì C++ và Smalltalk, hai ngôn ngữ dùng trong sách, không có enum mang dữ liệu. Mỗi trạng thái là một kiểu, và mỗi việc trả về trạng thái tiếp theo:`, swift({ title: 'Trạng thái này tự tạo ra trạng thái kia', run: 'đã huỷ, hoàn 800.000đ' })`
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

struct Booking {
    private(set) var state: any BookingState = Held()
    mutating func pay() { state = state.pay() }
    mutating func cancel() { state = state.cancel() }
}
var booking = Booking()
booking.pay()
booking.cancel()
booking.pay()  // đã huỷ nên không có tác dụng
print(booking.state.label)`, `
Nhìn khung code thì State giống hệt Strategy, đều là một biến giữ một protocol. Bảng này giúp bạn phân biệt khi đọc code của người khác:

${grid('Câu hỏi|Strategy|State', [
  ['Object trong biến trả lời điều gì?', 'Việc này làm **bằng cách nào**', 'Lúc này **được làm gì**'],
  ['Ai chọn object kế tiếp?', 'Nơi dùng, từ bên ngoài', 'Chính trạng thái đang giữ'],
  ['Các kiểu có biết nhau không?', 'Không', 'Có, «Held» tự tạo ra «Paid»']], 'Phân biệt Strategy với State')}

Trong Swift bạn cứ bắt đầu bằng enum, vì cả bảng chuyển nằm ở một nơi. Khi mỗi trạng thái có vài chục dòng code riêng và nhiều người cùng sửa, lúc đó tách thành từng kiểu mới đáng.`],
      v: deps('Ai chọn object kế tiếp cho biến?', 'man=Màn_hình . o=Booking / that1=Held that2=Paid that3=Cancelled', {
        'State': [
          ['Đơn vừa tạo. Biến «state» trong «Booking» đang giữ «Held».', 'man>o; o>that1', { hot: 'that1', dim: 'that2 that3' }],
          ['Màn hình chỉ gọi «pay()». Chính «Held» tạo ra «Paid» rồi trả về, nên hai kiểu này biết nhau.', 'man>o; that1>that2', { hot: 'that2', dim: 'that3', tag: { that2: ['vừa tạo', 'fin'] } }],
          ['Khách huỷ. Lần này «Paid» tạo ra «Cancelled», kèm số tiền phải hoàn.', 'man>o; that2>that3', { hot: 'that3', dim: 'that1', tag: { that3: ['hoàn 800.000đ', 'amber'] } }]],
        'Strategy': [
          ['Cũng một biến giữ protocol, nhưng người chọn là màn hình. Nó gán «Normal» vào «Quote».', 'man>that1; o>that1', { hot: 'that1', dim: 'that2 that3', name: { o: 'Quote', that1: 'Normal', that2: 'Holiday', that3: 'Discount' } }],
          ['Khách đổi sang ngày lễ, màn hình gán «Holiday». «Normal» không biết gì về chuyện đó.', 'man>that2; o>that2', { hot: 'that2', dim: 'that1 that3', name: { o: 'Quote', that1: 'Normal', that2: 'Holiday', that3: 'Discount' } }]] }) },
    { t: 'Màn hình tải dữ liệu có bảy trạng thái, không phải hai', s: 'Trạng thái màn hình', g: 'c', src: ['rg-state', 'chay'], d: [`
Màn hình danh sách cũng là một state machine. Với ba biến «isLoading», «error», «rooms», app rất dễ hiện vòng xoay đè lên thông báo lỗi. Viết thành enum thì bạn phải trả lời từng tình huống một:`, swift({ title: 'Mỗi dòng case là một màn hình phải vẽ', run: 'vòng xoay\n2 phòng\n2 phòng, vạch đang tải\n2 phòng, dữ liệu lúc nãy\nHết phòng, thử ngày khác\nChưa làm mới được [Thử lại]\nMất mạng [Thử lại]' })`
enum RoomList {
    case loading
    case loaded([String], Refresh)
    case failed(String)

    enum Refresh { case idle, running, failed }

    var screen: String {
        switch self {
        case .loading: "vòng xoay"
        case .loaded([], .failed): "Chưa làm mới được [Thử lại]"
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
    .loaded([], .failed), .failed("Mất mạng")
]
for state in states { print(state.screen) }`, `
Hai trạng thái hay bị bỏ quên là **danh sách rỗng** và **làm mới mà hỏng**. Khi khách kéo xuống để làm mới, danh sách cũ phải nằm yên trên màn hình. Nếu bạn quay về «.loading», cả danh sách biến mất rồi hiện lại, và khách mất luôn vị trí đang xem.

Hai chuyện đó còn xảy ra cùng lúc được. Danh sách đang rỗng mà làm mới hỏng thì đừng báo “Hết phòng” nữa, vì có thể vừa có phòng trống mà app chưa lấy được.`, `
<p>Khoá SwiftUI có một bước vẽ bốn trạng thái cơ bản bằng View thật, ở ${over('swiftui', 'tai-du-lieu-1', 'chương 25')}. Ở đây bạn thêm ba trạng thái cho lúc làm mới.</p>`],
      v: mix_('Khách đang thấy gì?', [['Trạng thái', ['đang tải', 'có phòng', 'kéo làm mới', 'làm mới hỏng', 'hết phòng', 'hết phòng, làm mới hỏng', 'mất mạng'], 0]], i => {
        const row_ = (y, c, k = 1) => `<g opacity="${k}" transform="translate(-15 ${y})"><rect width="30" height="13" rx="3" fill="#f6e6da"/><circle cx="7" cy="6.500" r="3.600" fill="${c}"/><path d="M14 4.500h11M14 8.700h7" stroke="${OL}" stroke-width="1.600" stroke-linecap="round"/></g>`;
        const spin = (y, r) => `<circle cx="0" cy="${y}" r="${r}" fill="none" stroke="${C.peach}" stroke-width="3"/><path d="M0 ${y - r}a${r} ${r} 0 0 1 ${r} ${r}" fill="none" stroke="${C.coral}" stroke-width="3" stroke-linecap="round"/>`, line = (y, s, c) => txt(s, 5.600, { y, c: c || OL, w: 34 }), btn = y => `<rect x="-12" y="${y}" width="24" height="10" rx="4" fill="${C.coral}"/>${txt('Thử lại', 5.400, { y: y + 7, c: '#fff', w: 20 })}`;
        const list_ = k => row_(-56, C.sage, k) + row_(-39, C.amber, k), inner = [spin(-44, 8), list_(1), `<rect x="-15" y="-71" width="30" height="3" rx="1.500" fill="${C.peach}"/><rect x="-15" y="-71" width="16" height="3" rx="1.500" fill="${C.coral}"/>` + list_(1), line(-64, 'dữ liệu lúc nãy', '#a3412a') + list_(.75), line(-46, 'Hết phòng') + line(-38, 'thử ngày khác'), line(-58, 'Chưa làm') + line(-50, 'mới được') + btn(-42), line(-50, 'Mất mạng') + btn(-42)][i];
        const S = ['.loading', '.loaded(rooms, .idle)', '.loaded(rooms, .running)', '.loaded(rooms, .failed)', '.loaded([], .idle)', '.loaded([], .failed)', '.failed("Mất mạng")'][i];
        return { defs: [['Màn hình', () => at(0, 26, 0, phone(inner, 2.1)), 0, 1]], o: S, n: ['Lần đầu mở màn hình, chưa có gì để hiện.', 'Tải xong và có hai phòng.', 'Khách kéo xuống để làm mới. Danh sách cũ nằm yên, chỉ có một vạch chạy ở trên cùng.', 'Làm mới mà mất mạng. Danh sách cũ vẫn dùng được, nên app chỉ ghi rõ đây là dữ liệu lúc nãy.', 'Tải xong nhưng không còn phòng nào. Bỏ quên trạng thái này thì khách thấy một màn trắng.', 'Lần trước không có phòng, lần này lại chưa lấy được. App nói thật là chưa làm mới được, thay vì khẳng định đã hết phòng.', 'Lần đầu tải mà hỏng thì chưa có gì để giữ, nên app đưa ra nút thử lại.'][i] };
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
    { q: 'Server vừa ghi khách đã nhận phòng thì yêu cầu huỷ từ máy khách mới tới. Theo bảng chuyển ở bước 3, server làm gì?', a: ['Từ chối việc huỷ vì khách đang ở', 'Chuyển đơn sang đã huỷ và hoàn tiền', 'Đưa đơn quay về trạng thái giữ chỗ'], c: 0, g: 1, at: 3, w: 'Từ «staying» không có đường nào tới «cancelled». Server cũng phải giữ bảng này, vì chỉ server mới thấy đủ việc của mọi máy, kể cả máy của lễ tân.' },
    { q: 'Trong một app gọi điện, kiểu «Ringing» tự tạo ra «Connected» khi có người nhấc máy, rồi trả nó về cho object đang giữ. Đây là pattern nào?', a: ['Strategy', 'Factory Method', 'State'], c: 2, g: 2, at: 4, w: 'Các strategy không biết nhau và do nơi dùng chọn. Ở đây trạng thái này quyết định trạng thái kế tiếp, nên đó là State.' },
    { q: 'Đồng nghiệp nói: “Ba biến Bool là đủ rồi, thêm enum chỉ rườm rà.” Bạn trả lời thế nào?', g: 0, at: 1, own: 'Ba biến Bool cho tám tổ hợp, trong khi đơn chỉ có bốn trạng thái. Những tổ hợp thừa, như vừa đang ở vừa đã huỷ, vẫn build được, nên hàm nào cũng phải tự nhớ tắt biến này bật biến kia. Với enum thì chúng không viết ra được, dữ liệu đi kèm đúng trạng thái, và khi thêm trạng thái mới compiler chỉ ra nơi còn thiếu. Nếu chỉ có một biến Bool thì tôi vẫn giữ Bool.' },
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

@ Khách thấy hai cái lịch trong cùng một app mà cách chọn ngày khác nhau. Một bản vừa được sửa lỗi ngày 29 tháng 2, bản chép kia thì chưa.`],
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
          ['Mũi tên chấm là trỏ tới mà không giữ. Chỉ còn Navigation giữ màn hình.', 'chi>man; man>view; view%man', { kv: [['Nơi giữ màn hình', '1']] }],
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
        'Vẽ lịch': [['0>1 ask price(on: 1)', 'Trước khi vẽ ngày 1, lịch hỏi giá.'], ['1>0 ans 800.000đ', 'Data source trả lời.'], ['0>1 ask price(on: 2)', 'Hỏi tiếp cho ngày 2.'], ['1>0 bad nil', 'Ngày 2 hết phòng, nên lịch vẽ ô này màu xám.'], ['0 amber vẽ xong', 'Lịch chỉ lo phần vẽ, không biết giá từ đâu tới.']],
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
    { t: 'Biến delegate của SDK thành AsyncStream cho code mới', s: 'Delegate thành async', g: 'm', src: ['ap-cbcentral', 'ap-clupdate', 'ap-asyncstream', 'chay'], new: { AsyncStream: 'Dòng giá trị đến dần theo thời gian. Một bên gọi «yield» để đẩy vào, bên kia đọc ra bằng «for await».' }, d: [`
App viết hoàn toàn bằng SwiftUI vẫn gặp delegate, vì nhiều framework của Apple báo tin theo cách này. Muốn mở cửa phòng bằng điện thoại, app phải dò khoá cửa qua Bluetooth, và «CBCentralManagerDelegate» báo từng thiết bị dò được. Bạn gom các tin đó thành một «AsyncStream» để phần còn lại của app chỉ việc «for await»:`, swift({ title: 'Một lớp chuyển tin delegate thành AsyncStream', run: 'thấy cửa 201\nthấy cửa 202' })`
protocol LockFinderDelegate: AnyObject {
    func finder(_ finder: LockFinder, didFind lock: String)
}
final class LockFinder {  // đóng vai SDK dò khoá cửa
    weak var delegate: (any LockFinderDelegate)?
    func start() {
        for lock in ["cửa 201", "cửa 202"] {
            delegate?.finder(self, didFind: lock)
        }
    }
}

final class LockStream: LockFinderDelegate {
    let locks: AsyncStream<String>
    private let next: AsyncStream<String>.Continuation
    init() { (locks, next) = AsyncStream.makeStream() }

    func finder(_ finder: LockFinder, didFind lock: String) {
        next.yield(lock)  // đẩy tin vào dòng
    }
    func stop() { next.finish() }
}

let finder = LockFinder(), stream = LockStream()
finder.delegate = stream
finder.start()
stream.stop()
for await lock in stream.locks { print("thấy", lock) }`, `
«LockStream» là một adapter, một đầu là protocol của SDK, một đầu là «AsyncStream» của app. Màn hình không biết tới SDK, và trong test bạn đưa vào một dòng giả gồm vài ổ khoá.

Trước khi tự bọc, bạn xem SDK đã có sẵn bản «async» chưa. Vị trí của khách là một ví dụ, từ iOS 17 bạn viết thẳng «for try await update in CLLocationUpdate.liveUpdates()».

! Vì «delegate» là «weak», phải có ai đó giữ «stream» sống. Viết «finder.delegate = LockStream()» thì object mất ngay khi vừa gán, và app đợi mãi không có tin. Compiler có cảnh báo chuyện này, bạn đừng bỏ qua.`, `
<p>Khi SDK chỉ trả lời đúng một lần, bạn dùng continuation thay cho «AsyncStream», như ở ${to('adapter-3', 'chương 10')}. Còn khi phải bọc một View của UIKit, SwiftUI có sẵn chỗ đặt delegate tên là Coordinator, xem ${over('swiftui', 'uikit-2', 'chương 29 của khoá SwiftUI')}.</p>`],
      v: seq('Tin đi từ SDK tới màn hình', 'sdk=LockFinder boc=LockStream man=Màn_hình', {
        'Có người giữ stream': [['2>1 ask for await', 'Màn hình đợi tin từ dòng «locks».'], ['0>1 data didFind cửa 201', 'SDK gọi hàm delegate của lớp chuyển tin.'], ['1>2 ans cửa 201', '«yield» đẩy tin vào dòng, vòng «for await» chạy một lượt.'], ['0>1 data didFind cửa 202', 'Tin thứ hai tới.'], ['1>2 ans cửa 202', 'Vòng lặp chạy lượt nữa.'], ['1>2 safe finish()', 'Dòng kết thúc thì vòng lặp cũng dừng.']],
        'Không ai giữ stream': [['2>1 ask for await', 'Màn hình vẫn đợi tin.'], ['1 bad bị giải phóng', '«delegate» chỉ trỏ yếu, mà không ai khác giữ lớp chuyển tin, nên nó mất ngay.'], ['0x1 data didFind cửa 201', 'SDK gọi vào «nil», lời gọi bị bỏ qua. Màn hình không nhận được gì.']] }) }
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
Việc của «BookingService» là đặt phòng, vậy mà nó phải biết tên mọi nơi trên màn hình cần đổi theo. Thêm lời nhắc nhận phòng thì lại mở nó ra sửa. Thêm một đường đặt phòng mới thì phải chép lại cả danh sách lời gọi, và thiếu một dòng cũng không ai báo.

@ Khách bấm “Đặt lại”, phòng hiện trong danh sách mà điểm thưởng đứng yên. Họ gọi tổng đài, còn bạn mất cả buổi mới tìm ra dòng bị quên.`],
      v: ripple('Yêu cầu này đụng tới tệp nào?', ['Thêm lời nhắc nhận phòng', 'Thêm nút Đặt lại', 'Bỏ điểm thưởng'], {
        'Gọi thẳng': ['BookingService Huy_hiệu Danh_sách Điểm_thưởng Nhắc_lịch', ['0 +4', '0', '0 3'], ['Viết phần nhắc lịch xong vẫn phải mở «BookingService» ra, thêm một lời gọi vào mỗi hàm đặt phòng.', 'Hàm mới phải chép lại đủ ba lời gọi. Quên một dòng thì app vẫn chạy, chỉ thiếu điểm.', 'Xoá màn điểm thưởng rồi còn phải đi xoá những lời gọi tới nó.']],
        'Phát tin': ['BookingService Nơi_ghép_app Huy_hiệu Danh_sách Điểm_thưởng Nhắc_lịch', ['1 +5', '0', '1 4'], ['Bạn thêm một dòng ở nơi ghép app để phần nhắc lịch nghe tin “vừa đặt phòng”. «BookingService» không biết nó tồn tại.', 'Hàm mới chỉ phát đúng một tin, và mọi nơi đang nghe đều nhận được.', 'Xoá tệp của nó và một dòng đăng ký ở nơi ghép app. «BookingService» đứng yên.']] }) },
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
        ['Khách đóng màn danh sách, và nó xin thôi nghe. Tin tiếp theo chỉ tới hai nơi còn lại.', 'loa>view1; loa>view3', { dim: 'view2', hot: 'loa', tag: { view1: ['+1', 'fin'], view3: ['+80', 'fin'] }, kv: [['Số nơi đang nghe', '2']] }]], { hint: 'Mũi tên nét đứt là xin nghe tin, mũi tên nét liền là tin được báo tới.' }) },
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

! Chỉ những gì được đọc **trong lúc vẽ** mới tính. Nếu bạn chép «trips.rooms.count» vào một «@State» lúc tạo View rồi hiện biến đó, thì con số đứng yên mãi, vì «@State» chỉ nhận giá trị ban đầu đúng một lần. Hãy giữ object «trips» và đọc nó ngay trong «body».`],
      v: mix_('Thuộc tính này đổi thì View nào vẽ lại?', [['Vừa đổi', ['rooms', 'points', 'guestName'], 0], ['Kiểu dữ liệu', ['@Observable', 'ObservableObject'], 0]], (p, old) => {
        const V = [['Huy hiệu', [0]], ['Thẻ điểm', [1]], ['Trang chủ', [0, 1]]], hit = V.map(([, r]) => old || r.includes(p)), n = hit.filter(Boolean).length;
        return { defs: V.map(([name, r], i) => [name, hit[i] ? 'vẽ lại' : 'đứng yên', hit[i] ? C.amber : C.steel, hit[i]]), rods: [], n: old ? 'Kiểu cũ báo cho mọi View đang theo dõi object, không cần biết View đó đọc thuộc tính nào.' : ['Huy hiệu và trang chủ đọc «rooms» trong «body», nên chỉ hai View đó vẽ lại.', 'Thẻ điểm và trang chủ đọc «points». Huy hiệu không đọc nên đứng yên.', 'Không View nào đọc «guestName», nên đổi nó thì không ai phải vẽ lại.'][p], kv: [['View phải vẽ lại', `${n} trên 3`, 1]] };
      }, { kv: 1, hint: 'Huy hiệu đọc rooms, thẻ điểm đọc points, trang chủ đọc cả hai.' }) },
    { t: 'Theo dõi giá trị mới nhất, hay nghe từng việc xảy ra', s: 'Giá trị hay sự kiện', g: 'c', src: ['ap-observations', 'se-0475', 'ap-asyncstream', 'chay'], d: [`
Code nằm ngoài View cũng có lúc cần theo dõi, như lưu xuống máy mỗi khi danh sách đổi. Từ iOS 26, «Observations» biến một giá trị «@Observable» thành vòng «for await». Bạn chạy thử và để ý số lượt:`, swift({ title: 'Thêm hai phòng liền nhau, vòng lặp chỉ chạy thêm một lượt', run: 'huy hiệu: 0\nhuy hiệu: 2' })`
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
Dòng “huy hiệu: 0” là giá trị đang có, «Observations» đưa ra ngay khi vòng lặp bắt đầu. Sau đó hai phòng mới chỉ thêm đúng một lượt, và không có dòng “huy hiệu: 1”. «Observations» gom mọi thay đổi xảy ra trước lần «await» kế tiếp rồi mới đưa ra giá trị cuối. Với màn hình thì đó là điều bạn muốn, vì vẽ con số 1 rồi thay ngay bằng số 2 chỉ tốn công.

Nhưng nếu cần cộng 80 điểm cho **mỗi** phòng, bạn sẽ cộng thiếu. Lúc đó thứ bạn cần nghe là **sự kiện** “vừa đặt một phòng”, không phải giá trị “đang có mấy phòng”. «AsyncStream» giữ đủ từng sự kiện, đổi lại mỗi dòng chỉ dành cho một nơi đọc. Nhiều nơi cùng cần thì mỗi nơi phải có dòng riêng.`],
      v: mix_('Vòng for await chạy mấy lượt?', [['Đặt liền nhau', ['1 phòng', '2 phòng', '3 phòng'], 2], ['Nghe bằng', ['Observations', 'AsyncStream'], 0]], (k, s) => {
        const n = k + 1, rooms_ = ['201', '301', '101'].slice(0, n);
        return { defs: [['Vừa đặt', `${n} phòng`, C.cream], ['Vòng for await', `${s ? n : 1} lượt`, C.amber, 1], ['Cộng điểm', `+${(s ? n : 1) * 80}`, s || n === 1 ? C.sage : C.red]], n: s ? 'Mỗi phòng là một sự kiện riêng, nên điểm được cộng đủ.' : n === 1 ? 'Chỉ có một thay đổi nên hai cách cho kết quả như nhau.' : `${n} thay đổi được gom thành một lượt. Vẽ huy hiệu thì đúng, cộng điểm theo số lượt thì thiếu ${(n - 1) * 80} điểm.`, o: s ? rooms_.map(r => `nhận sự kiện: đặt ${r}`).join('\n') : `nhận giá trị: rooms.count = ${n}` };
      }, { lines: 3, hint: 'Không kể lượt đầu tiên, lúc Observations đưa ra giá trị đang có.' }) },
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
Chữ «isolated» bắt «deinit» chạy trên main actor, nơi «listeners» đang nằm. Thiếu nó thì compiler không cho gọi «stop».

«NotificationCenter» kiểu mới cũng trả về một phiếu như vậy, và tự huỷ đăng ký khi phiếu mất. Trong SwiftUI bạn còn ít việc hơn. Đặt vòng «for await» trong «.task» thì View biến mất là task bị huỷ theo.`],
      v: mix_('Khách mở màn chuyến đi vài lần rồi đặt một phòng', [['Số lần mở rồi đóng', ['1 lần', '2 lần', '3 lần'], 2], ['Khi đóng màn hình', ['không huỷ', 'phiếu tự huỷ'], 0]], (k, t) => {
        const n = k + 1, live_ = t ? 1 : n + 1;
        return { defs: [['Màn đang mở', '1 màn', C.sage], ['Màn đã đóng', `${n} màn`, C.steel], ['Còn nghe tin', `${live_} nơi`, live_ > 1 ? C.red : C.lav, 1]], n: t ? 'Mỗi màn đóng lại thì phiếu của nó mất, nên chỉ màn đang mở nhận tin.' : `${n} màn đã đóng vẫn còn tên trong sổ. Một lần đặt phòng mà danh sách cộng ${live_} chuyến.`, o: Array.from({ length: live_ }, () => 'thêm chuyến 201').join('\n') };
      }, { lines: 4 }) },
    { t: 'Chọn cách báo tin, và khi nào cứ gọi thẳng', s: 'Chọn cách báo tin', g: 't', src: ['ap-notif', 'ap-ncmessage', 'rg-observer', 'chay'], d: [`
Tin của hệ thống, như bàn phím sắp hiện hay app sắp vào nền, đi qua «NotificationCenter». Từ iOS 26 bạn khai báo mỗi loại tin thành một kiểu, nên dữ liệu kèm theo có kiểu rõ ràng. Cách cũ để dữ liệu trong từ điển «userInfo», nơi khoá dễ gõ sai và giá trị phải tự ép kiểu:`, swift({ title: 'Một tin có kiểu riêng', run: 'nghe thấy phòng 201' })`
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
        start: { q: 'Tin này do hệ thống gửi, hoặc đi giữa hai module không biết nhau?', y: 'nc', n: 'view' },
        nc: { r: 'NotificationCenter với tin có kiểu', d: 'Khai báo mỗi tin là một struct, và giữ phiếu đăng ký trong object đang nghe.' },
        view: { q: 'Nơi cần biết là View SwiftUI hiện giá trị mới?', y: 'obs', n: 'mot' },
        obs: { r: 'Để dữ liệu trong @Observable', d: 'View đọc giá trị trong «body» là đủ. Bạn không phải đăng ký hay huỷ gì.' },
        mot: { q: 'Chỉ một nơi cần biết, và nó ở ngay cạnh nơi gửi?', y: 'goi', n: 'ev' },
        goi: { r: 'Gọi hàm, closure hoặc delegate', d: 'Một nơi nghe thì đường đi càng thẳng càng dễ đọc.' },
        ev: { r: 'Tự viết nơi phát tin, trả về phiếu', d: 'Mỗi nơi nghe có một phiếu, hoặc một «AsyncStream» riêng nếu muốn dùng «for await». Chỉ cần giá trị mới nhất thì dùng «Observations».' } } }] }
  ],
  quiz: [
    { q: 'Khách mở màn chuyến đi năm lần rồi đặt một phòng. Danh sách hiện năm chuyến giống hệt nhau. Vì sao?', a: ['Server gửi cùng một tin năm lần', 'Các lần đăng ký cũ vẫn còn nghe tin', 'Nơi phát tin lặp lại tới khi có người nhận'], c: 1, g: 0, at: 5, w: 'Mỗi lần mở là một lần đăng ký mà không lần nào được huỷ. Cho màn hình giữ phiếu đăng ký thì màn đóng là phiếu mất theo.' },
    { q: 'Huy hiệu chỉ đọc «trips.rooms» trong «body». «trips» là «@Observable», và «trips.points» vừa đổi. Huy hiệu lúc này thế nào?', a: ['Vẽ lại, vì hai thuộc tính cùng một object', 'Vẽ lại, nhưng muộn hơn một nhịp', 'Đứng yên, vì «body» chỉ đọc «rooms»'], c: 2, g: 1, at: 3, w: 'Với «ObservableObject» thì câu trả lời ngược lại, đổi một «@Published» là mọi View theo dõi object đều vẽ lại. Đó là một lý do nên chuyển sang «@Observable».' },
    { q: 'App nghe «Observations({ trips.rooms.count })» và cộng 80 điểm mỗi khi số phòng đổi. Khách đặt hai phòng liền nhau mà chỉ được 80 điểm. Vì sao?', a: ['Hai lần đổi sát nhau được gom thành một lượt', '«Observations» chỉ chạy khi màn hình đang mở', 'Chỉ khi gán cả mảng mới thì mới tính là thay đổi'], c: 0, g: 2, at: 4, w: '«Observations» trả lời câu “đang có mấy phòng”, không phải “vừa có thêm phòng nào”. Muốn cộng đủ thì nghe từng sự kiện qua «AsyncStream».' },
    { q: 'Đồng nghiệp muốn mọi màn hình nói chuyện với nhau qua «NotificationCenter» để “đỡ dính nhau”. Bạn góp ý thế nào?', g: 2, at: 6, own: 'Phát tin làm hai bên không biết nhau, nhưng cũng làm người đọc code không biết ai nghe và nghe khi nào. Tôi chỉ dùng nó cho tin của hệ thống hoặc giữa hai module tách rời. Hai màn hình hiện chung dữ liệu thì để dữ liệu trong một object «@Observable». Một màn mở màn kia và đợi kết quả thì truyền closure. Đường đi càng thẳng thì tìm lỗi càng nhanh.' },
    { q: 'Màn hình đăng ký nghe tin bằng một closure có gọi «self.reload()». Đóng màn hình mà «deinit» không chạy. Vì sao?', old: 'delegate', at: 5, a: ['Closure được giữ lại, và closure giữ màn hình', '«deinit» chỉ chạy khi app vào nền', 'Màn hình đang tải nên Swift hoãn lại'], c: 0, w: 'Nơi phát tin giữ closure, closure giữ «self». Viết «[weak self]» thì màn hình được giải phóng, và phiếu đăng ký nằm trong nó cũng mất theo.' }
  ]
},
{
  id: 'command', name: 'Command: hoàn tác, làm lại và gửi sau', sum: 'Biến mỗi việc khách làm thành một giá trị, để hoàn tác được, gộp được và cất lại chờ có mạng.',
  goals: ['Viết được hoàn tác và làm lại cho một màn hình có nhiều nút', 'Chọn được giữa chụp lại trạng thái và làm ngược từng việc', 'Cất được việc khách vừa làm xuống máy, và nói được việc nào không hoàn tác được'],
  mine: 'Chọn một màn hình sửa dữ liệu trong app và ghi ra mọi việc khách làm được ở đó. Cạnh mỗi việc, ghi cách trả lại như cũ là chụp lại, làm ngược, hay không trả lại được. Việc nào thuộc nhóm cuối thì màn hình cần hỏi lại khách trước khi làm.',
  steps: [
    { t: 'Hoàn tác viết tay làm khách mất luôn mã giảm giá cũ', s: 'Hoàn tác bị sai', g: 'v', src: ['rg-command', 'chay'], d: [`
Màn hình sửa đơn có hai nút, một để thêm đêm và một để nhập mã. Khách muốn có thêm nút Hoàn tác. Cách nhanh nhất là nhớ tên việc vừa làm rồi làm ngược lại:`, swift({ title: 'Khách thử mã mới rồi bấm Hoàn tác', run: 'không có mã' })`
struct Draft {
    var nights = 1
    var breakfast = false
    var code: String?
}
final class BookingForm {
    private(set) var draft = Draft()
    private var last = ""

    func addNight() { draft.nights += 1; last = "đêm" }
    func apply(_ code: String) {
        draft.code = code
        last = "mã"
    }
    func undo() {
        switch last {
        case "đêm": draft.nights -= 1
        case "mã": draft.code = nil
        default: break
        }
    }
}
let form = BookingForm()
form.apply("HE10")   // mã khách đang dùng
form.apply("TET25")  // thử mã khác
form.undo()
print(form.draft.code ?? "không có mã")`, `
Khách mong thấy lại «HE10», nhưng app xoá sạch mã. Hàm «undo» chỉ nhớ **tên việc**, không nhớ giá trị trước đó là gì. Nó cũng chỉ nhớ một việc, nên bấm Hoàn tác lần thứ hai là trừ thêm một lần nữa.

Mỗi nút mới lại phải viết ở hai nơi, một trong hàm của nút và một trong «undo». Quên nơi thứ hai thì app vẫn build và nút vẫn chạy.

@ Khách bấm Hoàn tác để lấy lại mã cũ mà giá không giảm. Mã «HE10» nằm trong một email từ tháng trước, và họ bỏ luôn đơn.`],
      v: mix_('Bấm Hoàn tác thì khách thấy gì?', [['Đang có', ['chưa có mã', 'HE10'], 1], ['Vừa nhập', ['TET25', 'MUA20'], 0], ['Cách viết', ['nhớ tên việc', 'nhớ giá trị cũ'], 0]], (a, b, w) => {
        const old = a ? 'HE10' : 'trống', back = w || !a ? old : 'trống', ok = back === old;
        return { defs: [['Lúc đầu', old, a ? C.sage : C.steel], ['Sau khi nhập', ['TET25', 'MUA20'][b], C.amber], ['Sau hoàn tác', back, ok ? C.sage : C.red, 1]], n: w ? 'App cất lại giá trị cũ trước khi sửa, nên trả về đúng những gì khách có lúc đầu.' : ok ? 'Trường hợp này đúng nhờ may mắn, vì lúc đầu khách chưa có mã nào. Người viết code thường chỉ thử tới đây.' : 'App chỉ nhớ việc vừa làm là “nhập mã” nên xoá mã đi. Mã cũ đã bị ghi đè từ trước.', kv: [['Khách nhận lại đúng như cũ', ok ? 'đúng' : 'sai', 1]] };
      }, { kv: 1 }) },
    { t: 'Gói mỗi việc thành một giá trị có tên và hàm chạy', s: 'Mỗi việc một giá trị', g: 'm', src: ['rg-command', 'chay'], new: { command: 'Một việc cần làm được gói thành một giá trị, kèm đủ thông tin để chạy lúc khác hoặc ở nơi khác.' }, d: [`
Để nhớ được nhiều việc, trước hết mỗi việc phải là một **giá trị** cất vào mảng được. Bạn gói tên việc, tham số và cách làm vào cùng một kiểu:`, swift({ title: 'Việc nằm trong mảng, chưa chạy', run: 'Thêm một đêm → 2 đêm []\nThêm ăn sáng → 2 đêm ["ăn sáng"]' })`
struct Draft {
    var nights = 1
    var extras: [String] = []
}
protocol Command {
    var name: String { get }
    func run(on draft: inout Draft)
}
struct AddNight: Command {
    let name = "Thêm một đêm"
    func run(on draft: inout Draft) { draft.nights += 1 }
}
struct AddExtra: Command {
    let extra: String  // tham số đi cùng việc
    var name: String { "Thêm \(extra)" }
    func run(on draft: inout Draft) {
        draft.extras.append(extra)
    }
}
let todo: [any Command] = [
    AddNight(), AddExtra(extra: "ăn sáng")
]
var draft = Draft()
for command in todo {
    command.run(on: &draft)
    print(command.name, "→ \(draft.nights) đêm", draft.extras)
}`, `
Pattern này gọi là **command**. Gọi hàm thì việc xảy ra ngay và không để lại dấu vết. Có command thì bạn cất được việc đó, xếp hàng, ghi lại lịch sử, hoặc đưa cùng một việc cho nút bấm, menu và phím tắt trên iPad.

Nhìn khung code thì nó giống Strategy, vì đều là một protocol có một hàm chạy. Khác nhau ở câu hỏi mà object trả lời. Strategy là **làm cùng một việc theo cách nào**, còn command là **làm việc gì**.

~ Khách gọi xin thêm khăn. Lễ tân không chạy lên phòng mà viết một phiếu ghi số phòng và việc cần làm, rồi kẹp lên bảng. Nhân viên nào rảnh thì lấy phiếu đi làm, cuối ca nhìn xấp phiếu là biết hôm nay đã làm những gì.`],
      v: deps('Ba nơi cùng thêm một đêm', 'view1=Nút_bấm view2=Menu view3=Phím_tắt / . thu=AddNight hop=Đơn_nháp', {
        'Viết ở từng nơi': [
          ['Nút bấm tự sửa đơn.', 'view1>hop', { dim: 'view2 view3', gone: 'thu', kv: [['Nơi viết “thêm một đêm”', '1']] }],
          ['Menu và phím tắt cũng cần việc này, nên đoạn code đó được chép thêm hai lần.', 'view1>hop; view2!hop; view3!hop', { gone: 'thu', kv: [['Nơi viết “thêm một đêm”', '3']] }]],
        'Dùng chung command': [
          ['Việc được viết một lần trong «AddNight». Ba nơi chỉ giữ một giá trị của kiểu đó.', 'view1>thu; view2>thu; view3>thu', { hot: 'thu', kv: [['Nơi viết “thêm một đêm”', '1']] }],
          ['Bấm ở đâu thì cũng chạy cùng một đoạn code, và cùng để lại một dòng trong lịch sử.', 'view2>thu; thu>hop', { hot: 'hop', dim: 'view1 view3', kv: [['Nơi viết “thêm một đêm”', '1']] }]] }) },
    { t: 'Chụp lại đơn trước mỗi lần sửa, rồi xếp thành chồng', s: 'Hai chồng việc', g: 'c', src: ['rg-memento', 'ap-undo-arch', 'sb-struct', 'chay'], new: { memento: 'Bản chụp trạng thái của một object tại một thời điểm, để sau này trả object về đúng lúc đó.' }, d: [`
Trước khi chạy một command, bạn chụp lại cả đơn rồi đặt lên **chồng hoàn tác**. Bản chụp đó gọi là **memento**. Trong Swift, đơn là «struct» nên gán sang biến khác đã là chụp xong:`, swift({ title: 'Một chồng hoàn tác, một chồng làm lại', run: 'Draft(nights: 2, extras: ["ăn sáng"])\nhoàn tác: Draft(nights: 2, extras: [])\nlàm lại: Draft(nights: 2, extras: ["ăn sáng"])' })`
struct Draft {
    var nights = 1
    var extras: [String] = []
}
struct Edit {  // command viết gọn bằng closure
    let name: String
    let run: (inout Draft) -> Void
}
struct Editor {
    private(set) var draft = Draft()
    private var past: [(edit: Edit, before: Draft)] = []
    private var future: [Edit] = []

    mutating func run(_ edit: Edit) {
        future = []  // sửa mới thì không còn gì để làm lại
        push(edit)
    }
    private mutating func push(_ edit: Edit) {
        past.append((edit, draft))  // chụp trước khi sửa
        edit.run(&draft)
    }
    mutating func undo() {
        guard let last = past.popLast() else { return }
        draft = last.before
        future.append(last.edit)
    }
    mutating func redo() {
        if let edit = future.popLast() { push(edit) }
    }
}
var editor = Editor()
editor.run(Edit(name: "Thêm đêm") { $0.nights += 1 })
editor.run(Edit(name: "Ăn sáng") {
    $0.extras.append("ăn sáng")
})
print(editor.draft)
editor.undo()
print("hoàn tác:", editor.draft)
editor.redo()
print("làm lại:", editor.draft)`, `
Hoàn tác lấy bản chụp trên cùng ra dùng, và chuyển việc đó sang **chồng làm lại**. Làm lại thì chạy việc ấy thêm lần nữa. Nút Hoàn tác sáng khi chồng thứ nhất còn, nút Làm lại sáng khi chồng thứ hai còn.

! Khách hoàn tác hai bước rồi sửa sang hướng khác, thì chồng làm lại phải bỏ đi. Giữ lại thì nút Làm lại sẽ áp một việc cũ lên một đơn đã khác hẳn. Bộ hoàn tác có sẵn của Apple cũng xoá chồng này mỗi khi có thay đổi mới.`],
      v: ['piles', { title: 'Sửa đơn rồi lùi lại vài bước', start: { n: 1, a: 0 }, acts: [['Thêm một đêm', s => ({ ...s, n: s.n + 1 })], ['Bật hoặc tắt ăn sáng', s => ({ ...s, a: 1 - s.a })]], show: s => `${s.n} đêm${s.a ? ' + sáng' : ''}`, keep: (n, old) => old,
        say: { first: 'Mỗi thẻ trong chồng hoàn tác là một bản chụp đơn trước lúc sửa. Bạn sửa vài lần rồi bấm Hoàn tác.', did: n => `Đơn cũ được chụp lại, rồi việc “${n.toLowerCase()}” mới chạy.`, cut: 'Chồng làm lại bị bỏ, vì đơn đã rẽ sang hướng khác.', undo: t => `Đơn quay về “${t}”, và việc vừa bỏ nằm sang chồng làm lại.`, redo: () => 'Việc trên cùng của chồng làm lại được chạy lần nữa, và bản chụp trở về chồng hoàn tác.' } }] },
    { t: 'Chụp lại hay làm ngược, và việc nào không lùi được', s: 'Chụp hay làm ngược', g: 't', src: ['rg-command', 'rg-memento', 'sb-struct', 'tinh', 'chay'], d: [`
Thay vì chụp cả đơn, mỗi command có thể tự biết cách **làm ngược** chính nó. Cách này nhẹ hơn, nhưng làm ngược dễ sai hơn bạn nghĩ:`, swift({ title: 'Cộng 2 rồi trừ 2 mà không về số cũ', run: 'sau khi thêm: 4\nsau hoàn tác: 2' })`
struct AddGuests {
    let count: Int
    func run(_ guests: inout Int) {
        guests = min(guests + count, 4)  // tối đa 4 người
    }
    func undo(_ guests: inout Int) { guests -= count }
}
var guests = 3
let add = AddGuests(count: 2)
add.run(&guests)
print("sau khi thêm:", guests)
add.undo(&guests)
print("sau hoàn tác:", guests)  // đáng lẽ là 3`, `
Phép cộng đã bị chặn ở 4, nên phép trừ không đưa về 3 được nữa. Muốn làm ngược cho đúng thì command phải nhớ giá trị cũ, tức là vẫn chụp lại, chỉ khác là chụp ít hơn.

${grid('Cách làm|Hợp với|Phải trả giá', [
  ['Chụp lại cả trạng thái', 'Đơn hàng, biểu mẫu, ghi chú', 'Tốn bộ nhớ nếu dữ liệu lớn'],
  ['Làm ngược từng việc', 'Thêm và xoá phần tử, vẽ tranh', 'Mỗi việc viết hai chiều, dễ lệch'],
  ['Giữ bản gốc, chạy lại từ đầu trừ việc cuối', 'Sửa ảnh bằng bộ lọc', 'Càng nhiều việc càng chậm']], 'Ba cách hoàn tác, chọn theo cỡ dữ liệu')}

Với dữ liệu cỡ một cái đơn, bạn cứ chụp lại. Mảng và chuỗi trong Swift dùng chung bộ nhớ cho tới khi có bên sửa. Mỗi bản chụp vì vậy chỉ tốn thêm những mảng bị sửa ở bước đó, còn mảng không đổi thì dùng chung. Ảnh thì khác, vì sửa màu là đổi mọi điểm ảnh. Mỗi bản chụp 12 MB thì 50 bước đã là ${calc('12 * 50', '600')} MB.

Có những việc thì không cách nào lùi được, vì kết quả đã ra khỏi máy.`],
      v: ['sorter', { title: 'Hoàn tác được không?', ask: 'Khách làm xong rồi bấm Hoàn tác. App tự trả lại như cũ được không?', yes: 'Trả lại được', no: 'Không trả được', items: [
        { txt: 'Đổi số đêm trong đơn chưa gửi.', yes: true, why: 'Dữ liệu còn nằm trên máy, nên lấy bản chụp ra là xong.' },
        { txt: 'Trả tiền phòng bằng thẻ.', yes: false, why: 'Tiền đã rời thẻ. Hoàn tiền là một giao dịch mới, mất vài ngày và có thể mất phí.' },
        { txt: 'Xoá một ảnh khỏi bài đánh giá đang viết.', yes: true, why: 'Bài chưa đăng thì ảnh vẫn còn trên máy. Bạn chỉ cần đừng xoá hẳn tệp cho tới khi khách rời màn hình.' },
        { txt: 'Gửi lời mời đi cùng cho bạn bè.', yes: false, why: 'Tin đã nằm trong máy người khác. App chỉ có thể gửi thêm một tin nói rằng lời mời đã huỷ.' },
        { txt: 'Huỷ một đơn trên server.', yes: false, why: 'Đặt lại là một việc khác, và phòng đó có thể vừa bị người khác lấy mất. Việc này cần hỏi lại trước khi làm.' }] }] },
    { t: 'Mất mạng thì cất việc xuống máy, có mạng mới gửi', s: 'Hàng chờ gửi', g: 'm', src: ['rg-command', 'chay'], d: [`
Khách huỷ phòng trong thang máy, đúng lúc mất sóng. Nếu việc “huỷ phòng 301” là một giá trị thì bạn lưu nó xuống máy, rồi gửi khi có mạng:`, swift({ title: 'Tắt app rồi mở lại, việc vẫn còn', run: '[{"addNight":{"room":201}},{"cancel":{"room":301}}]\ngửi addNight(room: 201)\ngửi cancel(room: 301)\ncòn chờ: 0' })`
import Foundation

enum Job: Codable {
    case cancel(room: Int)
    case addNight(room: Int)
}
struct Outbox {
    private(set) var waiting: [Job] = []

    mutating func add(_ job: Job) { waiting.append(job) }
    mutating func flush(send: (Job) -> Bool) {
        while let job = waiting.first, send(job) {
            waiting.removeFirst()  // gửi được mới bỏ ra
        }
    }
}
var outbox = Outbox()
outbox.add(.addNight(room: 201))
outbox.add(.cancel(room: 301))
let disk = try JSONEncoder().encode(outbox.waiting)
print(String(decoding: disk, as: UTF8.self))

// app bị tắt, lát sau mở lại khi đã có mạng
let saved = try JSONDecoder().decode([Job].self, from: disk)
var later = Outbox(waiting: saved)
later.flush { print("gửi", $0); return true }
print("còn chờ:", later.waiting.count)`, `
Ở bước 3 command là closure, còn ở đây là «enum». Closure chỉ sống trong bộ nhớ và không ghi xuống đĩa được. Việc nào phải sống qua một lần tắt app thì phải là dữ liệu «Codable».

! Gửi lại có thể làm server làm **hai lần**. Lần đầu server đã huỷ xong nhưng câu trả lời bị rớt, nên app tưởng chưa gửi được. Bạn gắn cho mỗi việc một mã riêng ngay từ lúc tạo, để server nhận ra mã đã làm rồi. Bài tập cuối chương làm đúng việc này.

Server cũng có thể từ chối hẳn một việc, như thêm đêm cho phòng đã bị huỷ. Bạn phải bỏ việc đó ra khỏi hàng rồi báo cho khách. Để nó nằm ở đầu hàng thì mọi việc đứng sau sẽ kẹt lại mãi.`, `
<p>Cách server xử lý mã đó có ở khoá Mạng, ${over('networking', 'http-2', 'chương 25')}.</p>`],
      v: sys('Khách huỷ phòng 301 lúc mất sóng', 'app queue=Hàng_chờ api', 'app-queue queue-api', {
        'Mất sóng': [
          ['Khách bấm Huỷ. App ghi việc này xuống máy và báo “sẽ gửi khi có mạng”.', 'app>queue amber huỷ 301', { cut: ['queue-api'], kv: [['Việc đang chờ', '1']] }],
          ['Thử gửi thì không tới được server. Việc vẫn nằm nguyên trong hàng.', 'queue amber đợi mạng', { cut: ['queue-api'], kv: [['Việc đang chờ', '1']] }],
          ['Khách tắt app. Hàng chờ nằm trong một tệp nên không mất.', 'queue amber huỷ 301', { cut: ['queue-api'], dim: 'app', kv: [['Việc đang chờ', '1']] }]],
        'Có sóng lại': [
          ['App mở lại, đọc hàng chờ và gửi việc đầu tiên.', 'queue>api ask huỷ 301', { kv: [['Việc đang chờ', '1']] }],
          ['Server trả lời đã làm xong.', 'api>queue ans đã huỷ', { kv: [['Việc đang chờ', '1']] }],
          ['Lúc này app mới bỏ việc ra khỏi hàng, rồi báo cho khách.', 'queue>app data đã huỷ', { kv: [['Việc đang chờ', '0', 1]] }]] }) },
    { t: 'Dùng UndoManager có sẵn, và khi nào không cần command', s: 'UndoManager', g: 't', src: ['ap-undo', 'ap-undo-arch', 'ap-undo-clean', 'ap-undo-env', 'ap-shake'], new: { UndoManager: 'Lớp có sẵn của Apple, giữ chồng hoàn tác và chồng làm lại cho app.' }, d: [`
Apple có sẵn lớp quản lý hai chồng đó, tên là «UndoManager». Bạn không đưa cho nó một command, mà **đăng ký cách trả lại** ngay lúc sửa. SwiftUI đưa sẵn nó qua «Environment»:`, swift({ title: 'Hàm sửa tự đăng ký cách trả lại', lib: 1 })`
import SwiftUI

@MainActor @Observable
final class BookingForm {
    private(set) var nights = 1

    func setNights(_ value: Int, undo: UndoManager?) {
        let old = nights
        undo?.registerUndo(withTarget: self) {
            $0.setNights(old, undo: undo)
        }
        undo?.setActionName("Đổi số đêm")
        nights = value
    }
}
struct NightsView: View {
    @Environment(\.undoManager) private var undo
    @State private var form = BookingForm()

    var body: some View {
        VStack {
            Button("\(form.nights) đêm, bấm để thêm") {
                form.setNights(form.nights + 1, undo: undo)
            }
            Button("Hoàn tác") { undo?.undo() }
        }
        .onDisappear {  // màn hình đóng thì dọn chồng
            undo?.removeAllActions(withTarget: form)
        }
    }
}`, `
Khi khách hoàn tác, «UndoManager» gọi closure đó. Closure lại gọi «setNights», và hàm này lại đăng ký thêm một lần. Vì đang trong lúc hoàn tác nên lần đăng ký ấy rơi vào chồng làm lại, và bạn có luôn nút Làm lại.

! «UndoManager» dùng chung cho cả cửa sổ, và nó không giữ «form» sống. Màn hình đóng mà việc cũ còn nằm trong chồng thì lần hoàn tác sau có thể gọi vào một object đã mất, và app dừng. Vì vậy màn hình gọi «removeAllActions(withTarget:)» lúc rời đi.

Dùng nó khi app chạy trên iPad và Mac, vì phím tắt hoàn tác của hệ thống nối thẳng vào đây. Trên iPhone, hệ thống cũng hiện nút hoàn tác khi khách lắc máy. Với một biểu mẫu nhỏ có nút Hoàn tác riêng thì chồng bản chụp ở bước 3 dễ đọc và dễ test hơn.

# Nút chỉ chạy một hàm, không cần hoàn tác, không xếp hàng, không ghi lịch sử, thì một closure là đủ. Đừng tạo «OpenRoomCommand» chỉ để gọi «open(room)». Command đáng viết khi bạn cần **giữ lại** việc đó sau khi đã bấm.`],
      v: seq('Hàm sửa tự đăng ký chính nó', 'man=Màn_hình ctrl=BookingForm ds=UndoManager', {
        'Khách thêm đêm': [
          ['0>1 ask setNights(2)', 'Khách bấm thêm một đêm.', [['Số đêm', '1'], ['Chồng hoàn tác', '0']]],
          ['1>2 amber trả về 1', 'Trước khi sửa, hàm đăng ký cách trả lại số cũ là 1.', [['Số đêm', '1'], ['Chồng hoàn tác', '1']]],
          ['1 amber nights = 2', 'Xong rồi mới sửa.', [['Số đêm', '2'], ['Chồng hoàn tác', '1']]]],
        'Khách hoàn tác': [
          ['0>2 ask undo()', 'Khách bấm Hoàn tác.', [['Số đêm', '2'], ['Chồng làm lại', '0']]],
          ['2>1 data setNights(1)', '«UndoManager» lấy closure trên cùng ra chạy.', [['Số đêm', '2'], ['Chồng làm lại', '0']]],
          ['1>2 amber trả về 2', 'Vẫn hàm đó, lại đăng ký một lần nữa. Lần này nó rơi vào chồng làm lại.', [['Số đêm', '2'], ['Chồng làm lại', '1']]],
          ['1 amber nights = 1', 'Số đêm về 1, và nút Làm lại đã sẵn sàng.', [['Số đêm', '1'], ['Chồng làm lại', '1']]]] }) }
  ],
  quiz: [
    { q: 'Khách thêm một đêm, bấm Hoàn tác, rồi bật ăn sáng. Lúc này nút Làm lại nên thế nào?', a: ['Bấm được, và thêm lại một đêm', 'Tắt, vì chồng làm lại đã bỏ', 'Bấm được, và tắt ăn sáng'], c: 1, g: 0, at: 3, w: 'Việc “thêm một đêm” được tạo ra cho một đơn chưa có ăn sáng. Khách đã rẽ sang hướng khác, nên áp việc cũ lên đơn mới dễ cho ra một đơn họ chưa từng thấy.' },
    { q: 'App sửa ảnh chụp lại cả tấm ảnh 12 MB trước mỗi thao tác, rồi bị hệ thống tắt vì hết bộ nhớ. Bạn đổi thế nào?', a: ['Chuyển ảnh từ struct sang class để khỏi chép', 'Nén bản chụp cũ lại rồi vẫn giữ đủ', 'Giữ ảnh gốc và danh sách thao tác'], c: 2, g: 1, at: 4, w: 'Hoàn tác là bỏ thao tác cuối rồi chạy lại từ ảnh gốc. Nếu danh sách dài làm chậm thì cứ vài bước giữ thêm một bản chụp. Nén chỉ làm mỗi bản nhẹ đi vài lần, nên sửa đủ nhiều bước thì app vẫn hết bộ nhớ. Còn chuyển sang class thì các bước cùng trỏ vào một tấm ảnh, và bản cũ mất luôn.' },
    { q: 'App cất các việc chờ gửi trong một mảng closure. Khách tắt app rồi mở lại thì mất hết. Bạn sửa thế nào?', a: ['Đổi mỗi việc thành enum «Codable» rồi lưu', 'Đánh dấu các closure là «@Sendable»', 'Giữ mảng closure trong một singleton'], c: 0, g: 2, at: 5, w: 'Closure là code kèm các biến nó đang giữ, và chỉ tồn tại trong bộ nhớ của lần chạy này. Singleton cũng mất theo khi app tắt.' },
    { q: 'Người làm sản phẩm muốn thêm nút Hoàn tác ngay sau khi khách thanh toán. Bạn trả lời thế nào?', g: 2, at: 4, own: 'Hoàn tác trong app chỉ trả lại dữ liệu còn nằm trên máy, còn tiền thì đã rời thẻ. Tôi thấy có hai cách. Một là hiện “Đang gửi, bấm để huỷ” trong vài giây rồi mới gửi thật, nên trong lúc đó khách đổi ý được. Hai là làm chức năng hoàn tiền, là một giao dịch mới có màn xác nhận riêng và ghi rõ mấy ngày thì tiền về. Tôi không gọi nó là Hoàn tác vì khách sẽ tưởng tiền về ngay.' },
    { q: 'Nút thứ nhất giữ «AddNight()», nút thứ hai giữ «HolidayPrice()» để tính tiền. Giá trị nào là command?', old: 'strategy', at: 2, a: ['«HolidayPrice», vì nó có một hàm chạy được', '«AddNight», vì nó ghi lại một việc cần làm', 'Cả hai, vì nút nào cũng giữ một giá trị'], c: 1, w: '«HolidayPrice» trả lời câu hỏi tính tiền theo cách nào, nên là strategy. Command là một việc cất đi rồi chạy sau được, kể cả khi nó chưa hoàn tác được.' }
  ]
},
{
  id: 'chain', name: 'Chain of Responsibility: ai nhận được thì làm', sum: 'Tách hàm mở link dài thành nhiều phần nhận việc nhỏ, và hiểu một cú bấm đi qua những đâu trong UIKit.',
  goals: ['Tách được một hàm nhiều nhánh thành các phần nhận việc nhỏ, và bắt được việc không ai nhận', 'Chọn được giữa dừng ở nơi nhận đầu tiên và đi hết cả chuỗi', 'Giải thích được một lệnh của UIKit đi từ nút bấm tới màn hình bằng đường nào'],
  mine: 'Mở hàm xử lý link hoặc thông báo của app rồi đếm số nhánh «if». Ghi ra một link thật cho mỗi nhánh, thêm một link gõ sai. Bấm thử từng link và xem có link nào mở nhầm màn hình, hoặc không làm gì mà cũng không báo gì.',
  steps: [
    { t: 'Link ảnh phòng mở nhầm sang trang phòng', s: 'Link mở nhầm màn', g: 'v', src: ['rg-chain', 'ap-onopenurl', 'chay'], d: [`
Khách bấm một link trong email thì app phải mở đúng màn hình. SwiftUI đưa link đó cho bạn qua «onOpenURL», và mỗi đội lại thêm một nhánh vào cùng một hàm:`, swift({ title: 'Nhánh thứ ba không bao giờ được chạy', run: 'mở phòng 201\nmở ưu đãi TET\nmở phòng 201' })`
func open(_ link: String) -> String {
    let path = link.split(separator: "/")
    if path[0] == "phong" {
        return "mở phòng \(path[1])"
    } else if path[0] == "uu-dai" {
        return "mở ưu đãi \(path[1])"
    } else if path[0] == "phong", path.count == 3 {
        return "mở ảnh phòng \(path[1])"  // vừa thêm
    }
    return "mở trang chủ"
}
print(open("phong/201"))
print(open("uu-dai/TET"))
print(open("phong/201/anh"))`, `
Người thêm nhánh ảnh phòng viết xuống cuối hàm cho an toàn. Nhưng nhánh đầu tiên nhận hết mọi link bắt đầu bằng «phong», nên dòng mới chỉ nằm đó. Compiler không cảnh báo, vì với nó đây là ba câu hỏi không liên quan.

Hàm này còn là nơi mọi đội cùng sửa. Đội ưu đãi và đội phòng gửi code cùng ngày thì đụng nhau, dù hai việc không dính gì tới nhau.

Đoạn trên nhận sẵn phần đường dẫn cho gọn. Trong app thật, «onOpenURL» đưa cho bạn một «URL». Với link web, bạn lấy «url.pathComponents» rồi bỏ dấu «/» đứng đầu. Với link riêng của app như «khachsan://phong/201» thì chữ «phong» nằm trong «url.host()», nên bạn ghép nó vào trước.

@ Đội marketing gửi email kèm link ảnh phòng mới. Khách bấm vào thì chỉ thấy trang phòng như mọi khi. Không có crash, không có dòng log nào, nên phải tới khi chiến dịch xong mới có người nhận ra.`],
      v: mix_('Link này rơi vào nhánh nào?', [['Link', ['phong/201', 'uu-dai/TET', 'phong/201/anh', 'tin-tuc/5'], 2]], k => {
        const hit = [0, 1, 0, 3][k], ok = k !== 2;
        return { defs: [['Nhánh phòng', hit === 0 ? 'nhận' : 'bỏ qua', hit === 0 ? (ok ? C.sage : C.red) : C.steel, hit === 0], ['Nhánh ưu đãi', hit < 1 ? 'chưa hỏi' : hit === 1 ? 'nhận' : 'bỏ qua', hit === 1 ? C.sage : C.steel, hit === 1], ['Nhánh ảnh', hit < 2 ? 'chưa hỏi' : 'bỏ qua', C.steel], ['Trang chủ', hit === 3 ? 'rơi về đây' : 'chưa hỏi', hit === 3 ? C.amber : C.steel, hit === 3]], n: ['Đúng ý. Link phòng rơi vào nhánh phòng.', 'Nhánh đầu bỏ qua, nhánh thứ hai nhận.', 'Nhánh đầu chỉ xem chữ «phong» nên nhận luôn link ảnh. Nhánh ảnh không bao giờ được hỏi tới.', 'Không nhánh nào nhận, nên khách thấy trang chủ. App không ghi lại gì, vì vậy đội tin tức không biết link của mình hỏng.'][k], kv: [['Mở đúng màn hình', ok && k !== 3 ? 'đúng' : 'sai', 1]] };
      }, { kv: 1 }) },
    { t: 'Mỗi loại link một phần nhận, hỏi lần lượt từng phần', s: 'Hỏi lần lượt', g: 'm', src: ['rg-chain', 'chay'], new: { 'chain of responsibility': 'Pattern đưa một yêu cầu qua lần lượt nhiều nơi, nơi nào nhận được thì xử lý, không thì chuyển cho nơi kế tiếp.' }, d: [`
Bạn cắt mỗi nhánh thành một kiểu riêng. Kiểu nào cũng trả lời một câu hỏi, là link này có phải việc của tôi không. Trả về «nil» nghĩa là không, hỏi người tiếp theo đi:`, swift({ title: 'Một danh sách các phần nhận link', run: 'photos(201)\nroom(201)\nkhông ai nhận tin-tuc/5\nhome' })`
enum Screen { case room(Int), photos(Int), home }

protocol LinkHandler {
    func screen(for path: [String]) -> Screen?
}
struct PhotoLinks: LinkHandler {
    func screen(for path: [String]) -> Screen? {
        guard path.count == 3, path[0] == "phong",
              path[2] == "anh" else { return nil }
        return Int(path[1]).map(Screen.photos)
    }
}
struct RoomLinks: LinkHandler {
    func screen(for path: [String]) -> Screen? {
        guard path.count == 2, path[0] == "phong"
        else { return nil }
        return Int(path[1]).map(Screen.room)
    }
}
struct Links {
    let handlers: [any LinkHandler]

    func open(_ link: String) -> Screen {
        let path = link.split(separator: "/").map(String.init)
        for handler in handlers {
            if let screen = handler.screen(for: path) {
                return screen  // có người nhận, dừng ở đây
            }
        }
        print("không ai nhận", link)
        return .home
    }
}
let links = Links(handlers: [PhotoLinks(), RoomLinks()])
print(links.open("phong/201/anh"))
print(links.open("phong/201"))
print(links.open("tin-tuc/5"))`, `
Đây là **chain of responsibility**. Trong sách, mỗi nơi nhận giữ một tham chiếu tới nơi kế tiếp và tự chuyền đi. Trong Swift, một mảng và một vòng «for» làm cùng việc đó mà dễ đọc hơn, vì cả thứ tự nằm trên một dòng.

Giờ đội nào giữ tệp của đội đó. Thêm một loại link là thêm một kiểu, một «case» trong «Screen» và một phần tử trong mảng. Các phần nhận cũ và vòng lặp đứng yên.

~ Khách hỏi xuất hoá đơn công ty lúc nửa đêm. Lễ tân không có quyền nên gọi ca trưởng, ca trưởng làm được thì xong ở đó, còn không thì chuyển sang kế toán buổi sáng. Khách chỉ cần hỏi một lần ở quầy.`],
      v: deps('Link đi qua từng phần nhận', 'thu=Link o1=PhotoLinks / . o2=RoomLinks o3=Không_ai_nhận', {
        'phong/201/anh': [
          ['«PhotoLinks» được hỏi trước. Link có ba phần và phần cuối là «anh», nên nó nhận.', 'thu>o1', { hot: 'o1', dim: 'o2 o3', tag: { o1: ['nhận', 'fin'] } }],
          ['Chuỗi dừng ở đây. «RoomLinks» không được hỏi tới.', '', { hot: 'o1', dim: 'o2 o3 thu', tag: { o1: ['mở ảnh 201', 'fin'] } }]],
        'phong/201': [
          ['«PhotoLinks» trả về «nil», vì link chỉ có hai phần.', 'thu>o1', { hot: 'o1', dim: 'o2 o3', tag: { o1: ['nil', 'idle'] } }],
          ['Tới lượt «RoomLinks», và nó nhận.', 'o1>o2', { hot: 'o2', dim: 'o3', tag: { o2: ['mở phòng 201', 'fin'] } }]],
        'tin-tuc/5': [
          ['«PhotoLinks» không nhận.', 'thu>o1', { hot: 'o1', dim: 'o2 o3', tag: { o1: ['nil', 'idle'] } }],
          ['«RoomLinks» cũng không.', 'o1>o2', { hot: 'o2', dim: 'o3', tag: { o2: ['nil', 'idle'] } }],
          ['Hết danh sách mà không ai nhận. App ghi một dòng log rồi mở trang chủ.', 'o2>o3', { hot: 'o3', tag: { o3: ['ghi log', 'amber'] } }]] }) },
    { t: 'Dừng ở nơi đầu tiên, hay hỏi hết cả chuỗi', s: 'Dừng hay đi hết', g: 'c', src: ['rg-chain', 'chay'], d: [`
Mở link thì chỉ cần **một** nơi nhận. Kiểm tra biểu mẫu thì khác, vì mỗi phần kiểm một điều và phần nào cũng có thể tìm ra lỗi. Cùng một mảng, bạn chọn được cách đi:`, swift({ title: 'Cùng ba phép kiểm, hai cách đi', run: 'dừng sớm: Tối đa 4 khách\nđi hết: ["Tối đa 4 khách", "Chưa nhập thẻ"]' })`
struct Order {
    var guests = 2, nights = 1
    var card = "4111"
}
typealias Check = (Order) -> String?  // nil là ổn

let checks: [Check] = [
    { $0.guests > 4 ? "Tối đa 4 khách" : nil },
    { $0.nights < 1 ? "Ở ít nhất 1 đêm" : nil },
    { $0.card.isEmpty ? "Chưa nhập thẻ" : nil }
]
let order = Order(guests: 6, card: "")

let first = checks.lazy.compactMap { $0(order) }.first
print("dừng sớm:", first ?? "ổn")

let all = checks.compactMap { $0(order) }
print("đi hết:", all)`, `
Chữ «lazy» làm các phép kiểm chỉ chạy khi có người hỏi tới, nên dừng ở lỗi đầu tiên là dừng thật. Bỏ «lazy» đi thì kết quả vẫn thế, nhưng cả ba phép kiểm đều đã chạy.

Cách viết này chạy phép kiểm báo lỗi hai lần, một lần để tìm và một lần để lấy ra. Phép kiểm nào tốn công hoặc phải hỏi server thì bạn viết vòng «for» rồi «return» ngay khi gặp lỗi.

Dừng sớm hợp khi bước sau **vô nghĩa** nếu bước trước hỏng, như chưa đăng nhập thì khỏi hỏi quyền. Đi hết hợp khi các lỗi không phụ thuộc nhau và khách sửa được cùng lúc.

! Đừng nhầm với Decorator ở chương 12. Các lớp Decorator bọc nhau, mỗi lớp làm thêm một việc rồi gọi tiếp vào trong, nên câu trả lời đến từ object thật. Trong chuỗi này, một nơi có quyền giữ yêu cầu lại và không chuyển đi đâu nữa.`],
      v: mix_('Biểu mẫu báo lỗi thế nào?', [['Khách điền sai', ['số khách', 'số đêm', 'thẻ'], [0, 2]], ['Cách đi', ['dừng ở lỗi đầu', 'đi hết'], 0]], (bad, all) => {
        const T = ['Tối đa 4 khách', 'Ở ít nhất 1 đêm', 'Chưa nhập thẻ'], stop = all || !bad.length ? 3 : bad[0] + 1, show = all ? bad : bad.slice(0, 1), n = bad.length;
        return { defs: ['Số khách', 'Số đêm', 'Thẻ'].map((x, i) => [x, i >= stop ? 'chưa hỏi' : bad.includes(i) ? 'sai' : 'ổn', i >= stop ? C.steel : bad.includes(i) ? C.red : C.sage, i < stop && bad.includes(i)]), n: !n ? 'Không có lỗi nào, nên hai cách đi đều hỏi đủ ba phép kiểm.' : n === 1 ? 'Chỉ có một lỗi nên khách sửa một lần là xong.' : all ? `Khách thấy đủ ${n} lỗi trong một lần bấm và sửa hết một lượt.` : `Có ${n} lỗi mà màn hình chỉ báo lỗi đầu. Khách phải bấm Đặt phòng ${n + 1} lần mới qua được.`, o: show.map(i => T[i]).join('\n') || 'gửi đơn', kv: [['Số lần khách phải bấm', String(n ? (all ? 2 : n + 1) : 1), 1]] };
      }, { lines: 3, kv: 1 }) },
    { t: 'Đường đi của một lệnh trong UIKit', s: 'Responder chain', g: 'c', src: ['ap-responder', 'ap-sendaction', 'ap-keypress', 'ap-focusstate', 'chay'], new: { 'responder chain': 'Dãy object mà UIKit hỏi lần lượt khi có sự kiện, từ View đang được chạm ngược lên view controller, window, window scene rồi tới app.', window: 'Khung chứa toàn bộ View đang hiện của app, là kiểu «UIWindow» trong UIKit.', 'window scene': 'Một bản giao diện đang mở của app, giữ một hay nhiều window. Trên iPad, app có thể mở hai bản cạnh nhau.', cell: 'Một ô trong danh sách của UIKit, như một dòng trong «UITableView».' }, d: [`
UIKit dùng đúng pattern này từ ngày đầu. View, view controller, window, window scene và app đều là «UIResponder», và mỗi cái biết cái **kế tiếp** qua thuộc tính «next». Bạn thử dựng lại bằng vài class nhỏ:`, swift({ title: 'Ô nhập không biết màn hình nào chứa nó', run: 'FormScreen lưu đơn\nkhông ai nhận' })`
class Responder {
    let next: Responder?
    init(next: Responder?) { self.next = next }

    func save() -> String {
        next?.save() ?? "không ai nhận"  // chuyển lên trên
    }
}
final class FormScreen: Responder {
    override func save() -> String { "FormScreen lưu đơn" }
}
let app = Responder(next: nil)
let window = Responder(next: app)
let screen = FormScreen(next: window)
let form = Responder(next: screen)
let textField = Responder(next: form)

print(textField.save())
print(window.save())`, `
Trong app thật, bạn gửi lệnh vào chuỗi này bằng «sendAction» với «to: nil». UIKit bắt đầu từ object đang nhận bàn phím rồi đi ngược lên, tới nơi đầu tiên có hàm trùng tên thì dừng. Dòng ẩn bàn phím hay được chép trên mạng chạy được là nhờ vậy:`, swift({ title: 'Ẩn bàn phím mà không cần biết ô nào đang mở', lib: 1 })`
import UIKit

@MainActor
func hideKeyboard() {
    UIApplication.shared.sendAction(
        #selector(UIResponder.resignFirstResponder),
        to: nil, from: nil, for: nil
    )
}`, `
View của SwiftUI không phải «UIResponder», nên nó không nhận được lệnh gửi theo cách này. Chuỗi tương tự trong SwiftUI là «onKeyPress» dành cho bàn phím rời. Trả về «.handled» thì phím dừng ở đó, trả về «.ignored» thì nó được đưa tiếp cho View khác. Còn để ẩn bàn phím, bạn gán «nil» hoặc «false» cho «@FocusState».`],
      v: deps('Lệnh save đi từ ô nhập lên trên', 'view1=Ô_nhập view2=View_cha ctrl=FormVC / app1=UIApplication man2=WindowScene man1=Window', {
        'FormVC có hàm save': [
          ['Khách đang gõ trong ô nhập thì bấm phím tắt lưu. UIKit hỏi ô nhập trước.', '', { hot: 'view1', dim: 'app1 man2 man1', tag: { view1: ['không có save', 'idle'] } }],
          ['Ô nhập không có hàm «save», nên UIKit hỏi «next» của nó là View cha.', 'view1>view2', { hot: 'view2', dim: 'app1 man2 man1', tag: { view2: ['không có save', 'idle'] } }],
          ['View này là View gốc của «FormVC», nên «next» là chính view controller đó. Nó có hàm «save» và nhận việc.', 'view1>view2; view2>ctrl', { hot: 'ctrl', dim: 'app1 man2 man1', tag: { ctrl: ['lưu đơn', 'fin'] } }]],
        'Không ai có hàm save': [
          ['«FormVC» cũng không có. UIKit đi tiếp lên window.', 'view1>view2; view2>ctrl; ctrl>man1', { hot: 'man1', dim: 'app1 man2', tag: { man1: ['không có save', 'idle'] } }],
          ['Rồi tới window scene và app. App delegate được hỏi sau cùng, nếu nó cũng là «UIResponder».', 'view1>view2; view2>ctrl; ctrl>man1; man1>man2; man2>app1', { hot: 'app1', tag: { app1: ['không có save', 'idle'] } }],
          ['Hết chuỗi. «sendAction» trả về «false», và không có lỗi nào hiện ra.', '', { dim: 'view1 view2 ctrl man1 man2 app1', tag: { app1: ['false', 'bad'] } }]] }) },
    { t: 'Phần nhận quá rộng, và yêu cầu không ai nhận', s: 'Nhận nhầm, bỏ sót', g: 'v', src: ['rg-chain', 'ap-testing', 'chay'], d: [`
Tách thành chuỗi không làm mất hai lỗi mà hàm dài đã có, và giờ chúng còn khó thấy hơn. Một nơi đứng trước **nhận quá rộng** thì nơi đứng sau không bao giờ được hỏi. Còn khi **không ai nhận**, app im lặng.

Bạn chặn cả hai bằng một bài test, mỗi link thật một dòng. Đổi thứ tự hay thêm phần nhận mới mà làm hỏng link cũ thì test báo ngay:`, swift({ title: 'Mỗi link thật là một dòng test', run: '✔ Test "Link nào mở màn đó" with 4 test cases passed.\n✔ Test run with 1 test in 0 suites passed.' })`
import Testing

enum Screen: Equatable { case room(Int), photos(Int), home }
typealias LinkHandler = @Sendable ([String]) -> Screen?

let photos: LinkHandler = { path in
    guard path.count == 3, path[0] == "phong",
          path[2] == "anh" else { return nil }
    return Int(path[1]).map(Screen.photos)
}
let room: LinkHandler = { path in
    guard path.count == 2, path[0] == "phong"
    else { return nil }
    return Int(path[1]).map(Screen.room)
}
func open(_ link: String) -> Screen {
    let path = link.split(separator: "/").map(String.init)
    for handler in [photos, room] {
        if let screen = handler(path) { return screen }
    }
    return .home
}

@Test("Link nào mở màn đó", arguments: [
    ("phong/201", Screen.room(201)),
    ("phong/201/anh", .photos(201)),
    ("phong/abc", .home),
    ("tin-tuc/5", .home)
])
func opensRightScreen(link: String, expected: Screen) {
    #expect(open(link) == expected)
}`, `
Ngoài test, bạn giữ thêm hai thói quen. Phần nhận **cụ thể** đứng trước, phần nhận **chung chung** đứng sau. Và cuối chuỗi luôn có một nơi ghi lại yêu cầu bị rơi, để lần sau bạn biết link nào hỏng trước khi khách báo.`],
      v: mix_('Đổi thứ tự thì link nào hỏng?', [['Đứng đầu chuỗi', ['PhotoLinks', 'RoomLinks'], 0], ['RoomLinks nhận', ['đúng 2 phần', 'mọi link phong'], 1], ['Link', ['phong/201', 'phong/201/anh'], 1]], (first, wide, k) => {
        const takes = { photo: k === 1, room: k === 0 || !!wide }, order = first ? ['room', 'photo'] : ['photo', 'room'], who = order.find(x => takes[x]), want = k ? 'photo' : 'room', name = { photo: 'PhotoLinks', room: 'RoomLinks' }, ok = who === want;
        return { defs: [...order.map(x => [name[x], who === x ? 'nhận' : order.indexOf(who) < order.indexOf(x) ? 'chưa hỏi' : 'nil', who === x ? (ok ? C.sage : C.red) : C.steel, who === x]), ['Khách thấy', who === 'photo' ? 'ảnh 201' : 'phòng 201', ok ? C.lav : C.red]], n: ok ? (!k ? '«PhotoLinks» không nhận link hai phần, nên chỉ có «RoomLinks» nhận. Thứ tự nào cũng đúng.' : wide ? 'Lần này đúng, nhờ «PhotoLinks» đứng trước. Chỉ cần ai đó xếp lại mảng là link ảnh hỏng.' : 'Mỗi phần chỉ nhận đúng loại link của mình, nên đứng trước hay sau đều được.') : '«RoomLinks» đứng trước và nhận mọi link bắt đầu bằng «phong», nên link ảnh mở nhầm sang trang phòng.', kv: [['Mở đúng màn hình', ok ? 'đúng' : 'sai', 1]] };
      }, { kv: 1 }) },
    { t: 'Tách thành chuỗi khi nhiều đội cùng thêm nhánh', s: 'Khi nào nên tách', g: 't', src: ['rg-chain', 'rg-decorator'], d: [`
Chain of Responsibility đổi một hàm dài lấy nhiều tệp nhỏ. Đổi lại, muốn biết một link chạy vào đâu thì bạn phải đọc cả danh sách. Bảng này giúp bạn chọn khi có một yêu cầu đi vào và nhiều đoạn code cùng quan tâm:

${grid('Bạn cần|Nên dùng|Ví dụ trong app', [
  ['Đúng một nơi xử lý, chưa biết trước là nơi nào', 'Chain of Responsibility', 'Mở link, xử lý thông báo đẩy'],
  ['Mọi nơi đều biết tin', 'Observer', 'Đặt xong phòng thì cập nhật huy hiệu và danh sách'],
  ['Mọi lớp đều làm thêm một việc rồi gọi tiếp', 'Decorator', 'Ghi log, gắn token, đếm số lần gọi'],
  ['Biết chắc các loại từ đầu, một đội giữ hết', 'Một «enum» và một «switch»', 'Bốn loại link của app nhỏ']], 'Chọn cách chia một yêu cầu cho nhiều đoạn code')}

Chuỗi đáng tách nhất khi app chia thành nhiều package. Mỗi package tự mang theo phần nhận link của nó, và app chính chỉ ghép chúng thành một mảng. Đội phòng thêm link mới mà không cần sửa tệp nào ngoài package của mình. Muốn được vậy thì phần nhận không trả về «enum Screen» chung nữa, vì thêm màn hình là phải mở enum đó ra sửa. Mỗi package tự mở màn hình của mình rồi trả về «true» để báo là đã nhận.

# App có bốn loại link và một đội thì bạn đổi đường dẫn thành một «enum» trong một hàm, rồi «switch» theo enum đó là đủ. Thêm loại link mà quên mở màn hình thì compiler nhắc, còn hàm đọc đường dẫn vẫn cần bảng test ở bước 5. Tách ra năm kiểu lúc này chỉ làm mọi thứ xa nhau hơn.`],
      v: ripple('Thêm link sự kiện thì đụng tới tệp nào?', ['Thêm su-kien/12', 'Bỏ link ưu đãi'], {
        'Một hàm dài': ['OpenLink Phòng Ưu_đãi Sự_kiện', ['0 +3', '0 2'], ['Màn hình sự kiện viết xong vẫn phải chen thêm một nhánh vào hàm mà mọi đội cùng sửa.', 'Xoá màn hình ưu đãi rồi phải nhớ xoá nhánh của nó trong «OpenLink».']],
        'Một mảng trong app': ['OpenLink RoomLinks VoucherLinks EventLinks', ['0 +3', '0 2'], ['Thêm một kiểu, rồi thêm một «case» và một phần tử trong «OpenLink». Các phần nhận khác không bị đụng tới.', 'Xoá một kiểu, một «case» và một phần tử trong mảng.']],
        'Mỗi package tự khai báo': ['AppParts Gói_phòng Gói_ưu_đãi Gói_sự_kiện', ['0 +3', '0 2'], ['Package sự kiện mang sẵn phần nhận link. Nơi ghép app thêm nguyên package vào, không cần biết bên trong có mấy loại link.', 'Bỏ package ra khỏi nơi ghép app là màn hình và link cùng biến mất.']] }) }
  ],
  quiz: [
    { q: 'Sau khi thêm một phần nhận vào **đầu** mảng, link ảnh phòng mở sang trang phòng. Phần nhận mới có lỗi gì?', a: ['Nó nhận mọi link bắt đầu bằng «phong»', 'Nó trả về «nil» quá sớm nên chuỗi dừng', 'Nó chạy cùng lúc với phần nhận ảnh'], c: 0, g: 0, at: 5, w: 'Trả về «nil» thì chuỗi đi tiếp chứ không dừng. Sửa cho nó chỉ nhận đúng dạng link của mình thì đứng đâu cũng được, và thêm link này vào bảng test.' },
    { q: 'Khách than rằng sửa xong lỗi số khách thì lại hiện lỗi chưa nhập thẻ. Bạn đổi phần kiểm tra thế nào?', a: ['Kiểm tra thẻ trước, số khách sau', 'Hỏi hết các phép kiểm rồi báo một lượt', 'Tự sửa số khách về mức tối đa'], c: 1, g: 1, at: 3, w: 'Đổi thứ tự chỉ đổi lỗi nào hiện trước. Các phép kiểm này không phụ thuộc nhau, nên không có lý do gì để dừng ở lỗi đầu.' },
    { q: 'Một nút trong cell gửi lệnh bằng «sendAction» với «to: nil». Nút không biết view controller, mà hàm trong đó vẫn chạy. Vì sao?', a: ['UIKit gọi hàm đó trên mọi view controller', 'Cell tự giữ tham chiếu tới view controller', 'Lệnh đi ngược lên tới nơi có hàm đó'], c: 2, g: 2, at: 4, w: 'UIKit hỏi từng object theo «next» và dừng ở nơi đầu tiên có hàm trùng tên. Vì vậy hai view controller lồng nhau cùng có hàm đó thì chỉ nơi được hỏi trước chạy.' },
    { q: 'Khách báo bấm link trong email thì app chỉ mở trang chủ. Bạn tìm nguyên nhân thế nào?', g: 0, at: 5, own: 'Trang chủ là nơi app rơi về khi không phần nào nhận link, nên tôi xem log ở cuối chuỗi để biết link thật mà app nhận được là gì. Sau đó tôi thêm đúng link đó vào bảng test và chạy. Nếu test hỏng thì xem từng phần nhận, phần nào đáng lẽ phải nhận mà trả về «nil». Hay gặp nhất là link có thêm dấu gạch chéo cuối, chữ hoa, hoặc tham số theo dõi của email. Sửa xong thì dòng test ở lại để lần sau không hỏng nữa.' },
    { q: 'Đặt xong phòng thì huy hiệu và danh sách cùng phải đổi. Có người viết một chuỗi, nơi nào nhận được tin thì trả về «true» và dừng. Khách thấy gì?', old: 'observer', at: 6, a: ['Cả hai cùng đổi nhưng danh sách chậm hơn', 'App dừng vì hai nơi cùng nhận một tin', 'Chỉ nơi đứng đầu chuỗi được cập nhật'], c: 2, w: 'Chuỗi tìm **một** nơi chịu làm, còn đây là tin mà nơi nào cũng cần biết. Bài này hợp với Observer, hoặc để dữ liệu trong một object «@Observable».' }
  ]
},
{
  id: 'swift-co-san', name: 'Iterator, Prototype và Visitor có sẵn trong Swift', sum: 'Dùng for-in cho kiểu của riêng bạn, nhân bản một đơn mà không dính đơn cũ, và thêm phép tính lên cây phòng.',
  goals: ['Viết được một kiểu dùng thẳng trong for-in, kể cả khi dữ liệu tải từng trang', 'Nhân bản được một object mà bản gốc không đổi theo', 'Chọn được giữa enum, protocol và Visitor khi cần thêm phép tính lên một cây dữ liệu'],
  mine: 'Tìm trong app một nơi gán object cũ sang biến mới rồi sửa biến mới, như màn “Nhân bản” hay “Sửa đơn”. Xem từng thuộc tính bên trong là struct hay class. Thuộc tính nào là class thì thử sửa nó ở bản mới và xem bản cũ có đổi theo không.',
  steps: [
    { t: 'Màn hình nào cũng phải biết khách sạn cất phòng ra sao', s: 'Lộ cách cất dữ liệu', g: 'v', src: ['rg-iterator', 'chay'], d: [`
Khách sạn cất phòng theo từng tầng, nên muốn đi qua mọi phòng thì phải viết hai vòng lặp lồng nhau. Màn hình nào cần danh sách phòng cũng chép lại hai vòng đó:`, swift({ title: 'Hai màn hình, hai lần chép vòng lặp', run: 'trống: 101\ntrống: 201\ntổng 3 phòng' })`
struct Room { let number: String; let free: Bool }
struct Hotel { let floors: [[Room]] }

let hotel = Hotel(floors: [
    [Room(number: "101", free: true),
     Room(number: "102", free: false)],
    [Room(number: "201", free: true)]
])
// màn tìm phòng
for floor in hotel.floors {
    for room in floor where room.free {
        print("trống:", room.number)
    }
}
// màn thống kê
var count = 0
for floor in hotel.floors {
    for _ in floor { count += 1 }
}
print("tổng \(count) phòng")`, `
Các màn hình chỉ cần **lần lượt từng phòng**, mà lại phải biết cả chuyện phòng nằm theo tầng. Tháng sau khách sạn có thêm toà nhà thứ hai, dữ liệu thành ba lớp mảng, và mọi vòng lặp đều phải sửa.

@ Màn thống kê bị bỏ quên lúc sửa nên vẫn chỉ đếm toà nhà cũ. App không báo lỗi gì, chỉ có con số sai trên báo cáo gửi cho quản lý.`],
      v: ripple('Đổi cách cất dữ liệu thì sửa mấy tệp?', ['Thêm toà nhà', 'Đổi mảng thành từ điển'], {
        'Mỗi màn tự lặp': ['Hotel Tìm_phòng Thống_kê Dọn_phòng', ['0 1 2 3', '0 1 2 3'], ['Dữ liệu thêm một lớp, nên cả ba màn hình phải thêm một vòng lặp.', 'Ba màn hình cùng hỏng vì chúng lặp trên chính mảng đó.']],
        'Hotel tự đưa từng phòng': ['Hotel Tìm_phòng Thống_kê Dọn_phòng', ['0', '0'], ['Chỉ «Hotel» biết phòng nằm ở đâu. Màn hình vẫn viết «for room in hotel».', 'Cách cất đổi hẳn mà nơi dùng không biết.']] }) },
    { t: 'for-in hỏi từng phần tử cho tới khi hết', s: 'Bên dưới for-in', g: 'c', src: ['ap-iterator', 'ap-sequence', 'rg-iterator', 'chay'], new: { iterator: 'Object nhớ đang đi tới đâu trong một dãy, và đưa ra từng phần tử mỗi lần được hỏi.' }, d: [`
Pattern tách phần “đi qua từng phần tử” ra khỏi phần “cất dữ liệu” tên là **iterator**. Swift đặt nó ngay vào ngôn ngữ, nên bạn chỉ cần làm theo hai protocol là kiểu của mình dùng được trong «for-in»:`, swift({ title: 'Lặp qua từng đêm của một kỳ nghỉ', run: 'đêm 29\nđêm 30\nđêm 31\nhỏi tay: 29\nhỏi tay: 30\nhỏi tay: 31\n1800000' })`
struct Stay: Sequence {
    let firstDay: Int, nights: Int
    func makeIterator() -> Days {
        Days(day: firstDay, left: nights)
    }
}
struct Days: IteratorProtocol {
    var day: Int   // đang ở ngày nào
    var left: Int  // còn mấy đêm

    mutating func next() -> Int? {
        guard left > 0 else { return nil }  // hết
        defer { day += 1; left -= 1 }
        return day
    }
}
let stay = Stay(firstDay: 29, nights: 3)
for day in stay { print("đêm", day) }

var days = stay.makeIterator()  // for-in làm đúng thế này
while let day = days.next() { print("hỏi tay:", day) }

let total = stay.reduce(0) { sum, day in
    sum + (day >= 30 ? 650_000 : 500_000)
}
print(total)`, `
Vòng «for» xin một iterator mới, rồi gọi «next()» cho tới khi nhận «nil». Vị trí đang đứng nằm trong «Days», không nằm trong «Stay», nên hai vòng lặp cùng chạy trên một «Stay» không đụng nhau.

Bạn còn được thêm «map», «filter», «reduce», «contains» và hàng chục hàm khác, vì chúng viết sẵn cho mọi «Sequence».

~ Danh sách phòng chỉ có một. Người dọn phòng cầm một tờ, người kiểm minibar cầm một tờ khác, ai đi tới đâu thì gạch trên tờ của mình. Hai người cùng đi hết các phòng mà không làm rối dấu của nhau.`],
      v: seq('for day in stay', 'man=Vòng_for hop=Stay ds=Days', [
        ['0>1 ask makeIterator()', 'Vòng «for» xin một iterator mới.', [['Đứng ở ngày', '29'], ['Còn', '3 đêm']]],
        ['0>2 ask next()', 'Hỏi phần tử đầu tiên.', [['Đứng ở ngày', '29'], ['Còn', '3 đêm']]],
        ['2>0 data 29', '«Days» đưa ra 29 rồi tự nhích lên.', [['Đứng ở ngày', '30'], ['Còn', '2 đêm']]],
        ['2>0 data 30', 'Thân vòng lặp chạy xong thì hỏi tiếp, nhận 30.', [['Đứng ở ngày', '31'], ['Còn', '1 đêm']]],
        ['2>0 data 31', 'Lần thứ ba nhận 31.', [['Đứng ở ngày', '32'], ['Còn', '0 đêm']]],
        ['2>0 safe nil', 'Hết đêm nên trả về «nil», và vòng «for» dừng.', [['Đứng ở ngày', '32'], ['Còn', '0 đêm']]]]) },
    { t: 'Tải từng trang khi vòng lặp đi tới nơi', s: 'Tải dần từng trang', g: 'm', src: ['ap-asyncseq', 'chay'], d: [`
Server trả phòng theo trang, mỗi trang vài chục phòng. Nếu iterator được phép «await» thì nó tự tải trang kế tiếp khi hết trang cũ. Đó là «AsyncSequence», và nơi dùng vẫn chỉ thấy từng phòng một:`, swift({ title: 'Thấy phòng ưng ý thì dừng, trang ba không bị tải', run: 'tải trang 0\n101\n102\ntải trang 1\n201' })`
struct Page { let rooms: [String]; let next: Int? }

func load(page: Int) async throws -> Page {
    print("tải trang", page)
    let all = [["101", "102"], ["201", "202"], ["301"]]
    let more = page + 1 < all.count
    return Page(rooms: all[page], next: more ? page + 1 : nil)
}
struct AllRooms: AsyncSequence {
    func makeAsyncIterator() -> Pages { Pages() }
}
struct Pages: AsyncIteratorProtocol {
    private var ready: [String] = []
    private var page: Int? = 0

    mutating func next() async throws -> String? {
        while ready.isEmpty, let number = page {
            let result = try await load(page: number)
            ready = result.rooms
            page = result.next
        }
        return ready.isEmpty ? nil : ready.removeFirst()
    }
}
for try await room in AllRooms() {
    print(room)
    if room == "201" { break }
}`, `
Không ai ngoài «Pages» biết có trang. Ngày mai server đổi từ số trang sang con trỏ thì bạn sửa một tệp. Và vì trang chỉ được tải khi có người hỏi tới, một câu «break» là đủ để khỏi tải phần còn lại.

! Khi cần vẽ danh sách cuộn, đừng đi hết vòng lặp rồi mới gán vào View. Làm vậy thì trang nào cũng bị tải trước khi khách thấy phòng đầu tiên. Hãy giữ iterator lại và hỏi thêm khi khách cuộn gần tới cuối. Vì «next()» vừa sửa iterator vừa phải đợi, bạn chép nó ra một biến, gọi «next()» rồi gán lại. Nhớ chặn lần hỏi thứ hai khi lần đầu chưa xong, nếu không một phòng sẽ hiện hai lần.`],
      v: mix_('Tìm phòng đầu tiên có bồn tắm', [['Phòng đó ở', ['trang 1', 'trang 3', 'trang 8'], 0], ['Cách tải', ['tải hết rồi tìm', 'vừa đi vừa tải'], 0]], (p, lazy) => {
        const at_ = [1, 3, 8][p], n = lazy ? at_ : 10;
        return { defs: [['Server có', '10 trang', C.cream], ['Đã tải', `${n} trang`, lazy ? C.sage : C.amber, 1], ['Khách chờ', `${(n * .3).toFixed(1).replace('.', ',')} giây`, n > 5 ? C.red : C.sage]], n: lazy ? `Vòng lặp dừng ngay khi gặp phòng ở trang ${at_}, nên ${10 - at_} trang còn lại không ai tải.` : 'App tải đủ mười trang rồi mới bắt đầu tìm, dù phòng cần tìm nằm ở đâu.', kv: [['Lời gọi server', String(n), 1]] };
      }, { kv: 1, hint: 'Giả sử mỗi trang tải mất 0,3 giây, và các trang phải tải lần lượt.' }) },
    { t: 'Gán một struct là đã nhân bản xong, trừ khi bên trong có class', s: 'Nhân bản một đơn', g: 'c', src: ['rg-prototype', 'sb-struct', 'ap-nscopying', 'chay'], new: { prototype: 'Pattern tạo object mới bằng cách sao chép một object mẫu rồi sửa vài điểm.', 'shallow copy': 'Bản sao chỉ chép lớp ngoài, còn những object bên trong thì hai bản vẫn dùng chung.' }, d: [`
Khách quen muốn đặt lại y như lần trước, chỉ đổi số đêm. Tạo object mới bằng cách chép một object có sẵn gọi là **prototype**. Với «struct» thì đó chỉ là một phép gán:`, swift({ title: 'Đơn mới sửa spa, đơn cũ cũng có spa', run: 'đơn cũ: 2 đêm ["ăn sáng", "spa"]\nđơn mới: 5 đêm ["ăn sáng", "spa"]' })`
final class Extras {  // class, nên chỉ có một bản
    var names = ["ăn sáng"]
}
struct Booking {
    var nights = 2
    let extras = Extras()
}
let old = Booking()
var new = old                   // chép struct
new.nights = 5                  // chỉ đơn mới đổi
new.extras.names.append("spa")  // cả hai cùng đổi

print("đơn cũ: \(old.nights) đêm", old.extras.names)
print("đơn mới: \(new.nights) đêm", new.extras.names)`, `
Số đêm thì đúng, còn danh sách dịch vụ thì hai đơn dùng chung. Phép gán chép mọi thuộc tính, nhưng với «extras» thì cái được chép là **địa chỉ** của object. Kiểu chép này gọi là **shallow copy**.

Cách sửa tốt nhất là đổi «Extras» thành «struct». Nếu nó nằm trong SDK của người khác thì bạn viết một hàm «copy()» và tự tạo một «Extras» mới ở trong đó.

~ Khách quen đặt lại “như lần trước”. Lễ tân phô tô tờ phiếu cũ rồi sửa ngày, và phiếu gốc còn nguyên. Nhưng nếu trên phiếu chỉ ghi “dịch vụ xem ở sổ số 7” thì cả hai tờ cùng trỏ về một cuốn sổ. Gạch một dòng trong sổ là đổi cả hai đơn.`],
      v: mix_('Sửa đơn mới thì đơn cũ có đổi không?', [['Extras là', ['class', 'struct'], 0], ['Sửa ở đơn mới', ['số đêm', 'thêm spa'], 1]], (st, e) => {
        const shared = !st && e === 1;
        return { defs: [['Đơn cũ', e ? (shared ? 'có spa' : 'không spa') : '2 đêm', shared ? C.red : C.sage, shared], ['Đơn mới', e ? 'có spa' : '5 đêm', C.amber], ['Extras', st ? '2 bản' : '1 bản', st ? C.sage : C.steel]], rods: [[0, 2], [1, 2]], n: shared ? 'Hai đơn cùng trỏ tới một «Extras». Thêm spa cho đơn mới là thêm luôn cho đơn cũ.' : e ? '«Extras» là struct nên được chép theo đơn. Hai đơn không còn dính gì nhau.' : 'Số đêm nằm ngay trong struct «Booking», nên mỗi đơn có một số riêng dù «Extras» là gì.' };
      }) },
    { t: 'Thêm phép tính lên cây phòng mà không sửa kiểu phòng', s: 'Visitor và enum', g: 't', src: ['rg-visitor', 'ss-visitor', 'chay'], new: { visitor: 'Pattern đặt một phép tính vào object riêng, rồi cho object đó đi thăm từng phần tử của một cấu trúc.', macro: 'Đoạn code chạy lúc build để viết thêm code Swift cho bạn, như «@Observable» đang làm.' }, d: [`
Ở chương 14 bạn tính tiền cho một cây phòng. Tháng này thêm phép tính số khách, tháng sau thêm thuế. Nếu mỗi phép tính là một hàm trong protocol thì mọi kiểu phòng đều phải mở ra sửa. Với «enum», phép tính mới nằm gọn trong một «extension»:`, swift({ title: 'Mỗi phép tính một extension', run: '1.300.000đ\n4 khách' })`
indirect enum Stay {
    case room(price: Int, guests: Int)
    case group([Stay])
}
extension Stay {  // tệp Total.swift
    var total: Int {
        switch self {
        case .room(let price, _): price
        case .group(let all): all.reduce(0) { $0 + $1.total }
        }
    }
}
extension Stay {  // tệp Guests.swift, viết sau
    var guests: Int {
        switch self {
        case .room(_, let guests): guests
        case .group(let all): all.reduce(0) { $0 + $1.guests }
        }
    }
}
let trip = Stay.group([
    .room(price: 500_000, guests: 2),
    .group([.room(price: 800_000, guests: 2)])
])
print(vnd(trip.total))
print(trip.guests, "khách")`, `
Trong những ngôn ngữ không có «enum» kiểu này, người ta dùng **visitor**. Mỗi phép tính là một object có đủ một hàm cho từng loại phần tử, còn mỗi phần tử có hàm «accept» để gọi đúng hàm dành cho mình.

Bạn sẽ gặp visitor thật khi viết macro. Thư viện «SwiftSyntax» có class «SyntaxVisitor» với gần ba trăm hàm «visit», mỗi hàm cho một loại phần tử của code Swift. Bạn kế thừa nó và chỉ viết lại vài hàm mình cần.

Bảng này giúp bạn chọn theo điều hay thay đổi hơn:

${grid('Cách viết|Thêm phép tính|Thêm loại phần tử', [
  ['Hàm nằm trong protocol', 'Sửa mọi kiểu', 'Viết một kiểu mới'],
  ['«enum» và «switch»', 'Viết một «extension»', 'Sửa mọi «switch», compiler chỉ ra'],
  ['Visitor', 'Viết một visitor', 'Sửa mọi visitor']], 'Điều gì hay thay đổi thì cho nó phần dễ')}`],
      v: ripple('Tháng này phải thêm gì?', ['Thêm phép tính thuế', 'Thêm loại phòng ghép'], {
        'Hàm trong protocol': ['Protocol Room Group Phần_mới', ['0 1 2', '+3'], ['Thêm một hàm vào protocol, rồi mọi kiểu phòng phải viết hàm đó.', 'Viết một kiểu mới làm theo protocol. Không kiểu cũ nào bị đụng.'], ],
        'enum và switch': ['Stay Total Guests Phần_mới', ['+3', '0 1 2'], ['Viết một «extension» trong tệp mới.', 'Thêm một «case», và compiler báo đỏ ở từng câu «switch» còn thiếu.']],
        'Visitor': ['Room Group Visitor_cũ Phần_mới', ['+3', '2 +3'], ['Viết một visitor mới. Các kiểu phòng đã có sẵn hàm «accept».', 'Kiểu mới thì viết thêm, nhưng visitor nào cũng phải có một hàm cho nó.']] }) },
    { t: 'Pattern nào Swift làm hộ, pattern nào vẫn phải viết tay', s: 'Khi nào viết tay', g: 't', src: ['norvig', 'ap-iterator', 'ap-layoutattr', 'ap-nscopying'], d: [`
Ba pattern trong chương có chung một điểm. Trong sách chúng cần vài class, còn trong Swift chúng nằm sẵn trong cú pháp. Bảng này giúp bạn dịch từ sách sang code mình viết hằng ngày:

${grid('Trong sách|Trong Swift', [
  ['Iterator', '«Sequence», «AsyncSequence», «for-in»'],
  ['Prototype', 'Gán một «struct»'],
  ['Visitor', '«enum» có dữ liệu và «switch»'],
  ['Strategy có một hàm', 'Closure'],
  ['Singleton', '«static let»'],
  ['Factory Method', 'Hàm «make…» khai báo trong protocol, như «makeUIView»']], 'Pattern trong sách và cú pháp Swift tương ứng')}

Vẫn có lúc bạn phải viết tay. UIKit chép object bằng «NSCopying», nên khi kế thừa «UICollectionViewLayoutAttributes» và thêm thuộc tính, bạn phải viết lại cả «copy(with:)» lẫn «isEqual». Quên hàm đầu thì thuộc tính mới biến mất khi object bị chép, quên hàm sau thì đổi màu nền mà ô vẫn như cũ.

# Đừng viết iterator riêng cho dữ liệu đã nằm trong một mảng. Bạn trả về luôn mảng, hoặc một thuộc tính như «hotel.rooms» được tính bằng «floors.flatMap { $0 }». Iterator riêng chỉ đáng khi phần tử được **tính ra** hoặc **tải về** dần, như số đêm và trang ở trên.`],
      v: ['sorter', { title: 'Có cần viết tay không?', ask: 'Trong app Swift, việc này có cần tự viết pattern không?', yes: 'Phải viết tay', no: 'Swift lo rồi', items: [
        { txt: 'Lặp qua các phòng của mọi tầng, dữ liệu là mảng trong mảng.', yes: false, why: 'Một thuộc tính trả về «floors.flatMap { $0 }» là đủ, vì mảng vốn đã có iterator.' },
        { txt: 'Lặp qua lịch sử đặt phòng dài vài nghìn dòng, tải từng trang.', yes: true, why: 'Phần tử chưa nằm sẵn trong máy, nên bạn viết một «AsyncSequence» để giấu chuyện phân trang.' },
        { txt: 'Nhân bản một đơn gồm toàn struct và mảng.', yes: false, why: 'Gán sang biến mới là hai đơn đã tách hẳn nhau.' },
        { txt: 'Kế thừa «UICollectionViewLayoutAttributes» và thêm một màu nền.', yes: true, why: '«UICollectionView» chép object này bằng «copy» và so bằng «isEqual», nên bạn phải viết lại cả hai cho thuộc tính vừa thêm.' },
        { txt: 'Tính thuế cho một cây phòng viết bằng enum.', yes: false, why: 'Một «extension» với một câu «switch» làm trọn việc của một visitor.' }] }] }
  ],
  quiz: [
    { q: 'Màn lịch sử tải đủ 40 trang rồi mới hiện dòng đầu tiên. Bạn đổi thế nào cho khách thấy sớm hơn?', a: ['Trả về một mảng, tải bằng «Task» riêng', 'Dùng «AsyncSequence», hỏi thêm khi cuộn', 'Tăng số dòng mỗi trang lên gấp bốn'], c: 1, g: 0, at: 3, w: 'Tải trong «Task» riêng thì màn hình không đứng, nhưng dòng đầu tiên vẫn phải đợi trang 40. Trang to gấp bốn thì vẫn phải đợi đủ mọi trang, và trang đầu còn về chậm hơn. Iterator đưa ra được phần tử ngay khi trang đầu về.' },
    { q: '«Booking» là struct. Khách nhân bản đơn cũ rồi thêm spa, và đơn cũ cũng có spa. Vì sao?', a: ['Bên trong «Booking» có một thuộc tính là class', 'Gán struct chỉ chép khi có từ hai thuộc tính', 'Hai đơn được tạo trong cùng một màn hình'], c: 0, g: 1, at: 4, w: 'Phép gán chép địa chỉ của object bên trong, nên hai đơn cùng trỏ về một nơi. Mảng và chuỗi thì không bị vậy, vì chúng cũng là struct.' },
    { q: 'Cây hoá đơn có đúng ba loại dòng và nhiều năm nay không đổi. Tháng nào kế toán cũng xin thêm một cách tính. Nên viết cây bằng gì?', a: ['Protocol, vì mỗi loại dòng tự tính lấy', 'Class cha có sẵn mọi cách tính', 'Enum, mỗi cách tính là một extension'], c: 2, g: 2, at: 5, w: 'Loại dòng đứng yên còn phép tính tăng dần, nên bạn chọn cách làm cho phép tính dễ thêm. Nếu ngược lại, loại dòng cứ tăng mà phép tính cố định, thì protocol hợp hơn.' },
    { q: 'Người phỏng vấn hỏi: “Bạn đã dùng Iterator bao giờ chưa?” Bạn trả lời thế nào để không chỉ là kể định nghĩa?', g: 0, at: 2, own: 'Tôi dùng nó mỗi ngày qua «for-in». Vòng «for» gọi «makeIterator», rồi gọi «next» tới khi nhận «nil», nên vị trí đang đứng nằm trong iterator chứ không nằm trong mảng. Tôi tự viết một cái khi làm màn lịch sử đặt phòng, dữ liệu trả về theo trang. Tôi viết một «AsyncSequence» giữ số trang và tự tải trang kế tiếp, nên màn hình chỉ thấy từng đơn một và không biết gì về phân trang. Với dữ liệu đã là mảng thì tôi không viết iterator riêng.' },
    { q: 'Chức năng hoàn tác chụp lại đơn bằng «let before = draft». Hôm nay có người đổi «Draft» từ struct sang class, và hoàn tác không còn tác dụng. Vì sao?', old: 'command', at: 4, a: ['Mảng giữ bản chụp chỉ nhận những kiểu struct', 'Bản chụp và đơn giờ là cùng một object', 'Chồng hoàn tác bị xoá mỗi lần sửa'], c: 1, w: 'Với class, phép gán chỉ thêm một biến trỏ tới object cũ. Sửa đơn là sửa luôn bản chụp. Muốn giữ class thì phải tự viết hàm chép, còn dễ nhất là để «Draft» là struct.' }
  ]
},
{
  id: 'it-gap', name: 'Năm pattern ít khi phải tự viết: Bridge, Flyweight…', sum: 'Nhận ra chúng qua những việc quen thuộc, như danh sách dùng lại cell, bản đồ nghìn ghim và luật khuyến mãi từ server.',
  goals: ['Nhận ra được cả năm pattern khi đọc code, và nói được mỗi cái giải quyết chuyện gì', 'Sửa được lỗi dữ liệu của dòng cũ dính sang dòng mới khi cuộn danh sách', 'Tách được hai chiều thay đổi để số kiểu không nhân lên'],
  mine: 'Mở danh sách dài nhất trong app và cuộn thật nhanh. Nhìn xem có dòng nào hiện ảnh, nhãn hay màu của dòng khác trong chốc lát không. Nếu có, tìm trong hàm gán dữ liệu cho cell những câu «if» thiếu nhánh «else».',
  steps: [
    { t: 'Bridge: ba loại tin và bốn kênh không cần mười hai class', s: 'Bridge', g: 'v', src: ['rg-bridge', 'chay', 'tinh'], new: { bridge: 'Pattern tách hai chiều thay đổi thành hai nhóm kiểu riêng, rồi nối chúng bằng một tham chiếu.' }, d: [`
Khách sạn gửi ba loại tin là nhắc nhận phòng, ưu đãi và hoá đơn. Mỗi loại đi được qua bốn kênh gồm thông báo đẩy, email, tin nhắn và trong app. Viết mỗi cặp một class như «PromoByEmail» thì cần ${calc('3 * 4', '12')} class.

Loại tin và kênh gửi là hai chuyện thay đổi **độc lập** với nhau. **Bridge** tách chúng thành hai nhóm rồi nối lại bằng một thuộc tính, nên chỉ còn ${calc('3 + 4', '7')} kiểu:`, swift({ title: 'Nội dung một bên, cách gửi một bên', run: 'đẩy: Mai nhận phòng 201\nemail: Bớt 25% cuối tuần\nemail: Mai nhận phòng 301' })`
protocol Message { var text: String { get } }
struct Reminder: Message {
    let room: String
    var text: String { "Mai nhận phòng \(room)" }
}
struct Promo: Message {
    let percent: Int
    var text: String { "Bớt \(percent)% cuối tuần" }
}

protocol Channel { func deliver(_ text: String) }
struct Push: Channel {
    func deliver(_ text: String) { print("đẩy:", text) }
}
struct Email: Channel {
    func deliver(_ text: String) { print("email:", text) }
}

struct Notice {
    let message: any Message
    let channel: any Channel  // cây cầu nối hai bên
    func send() { channel.deliver(message.text) }
}
let notices = [
    Notice(message: Reminder(room: "201"), channel: Push()),
    Notice(message: Promo(percent: 25), channel: Email()),
    Notice(message: Reminder(room: "301"), channel: Email())
]
for notice in notices { notice.send() }`, `
Khung code này giống Strategy, và thật ra «channel» ở đây cũng là một strategy. Người ta gọi là Bridge khi **cả hai bên** đều là một nhóm kiểu còn lớn thêm. Nếu chỉ có một bên thay đổi thì cứ gọi là Strategy.

@ Đội marketing xin thêm kênh Zalo. Theo cách cũ bạn phải viết ba class gần giống nhau, và khách phát hiện tin hoá đơn trong kênh mới thiếu mất số tiền vì một class bị chép thiếu.`],
      v: mix_('Phải viết bao nhiêu kiểu?', [['Loại tin', ['2', '3', '5'], 1], ['Kênh gửi', ['2', '4', '6'], 1], ['Cách viết', ['mỗi cặp một class', 'Bridge'], 0]], (a, b, w) => {
        const m = [2, 3, 5][a], c = [2, 4, 6][b], n = w ? m + c : m * c;
        return { defs: [['Loại tin', String(m), C.lav], ['Kênh gửi', String(c), C.lav], ['Số kiểu', String(n), w ? C.sage : n > 7 ? C.red : C.amber, 1]], n: w ? `Mỗi bên lớn lên riêng. Thêm một kênh chỉ thêm một kiểu.` : `Thêm một kênh nữa là thêm ${m} class, mỗi loại tin một cái.`, kv: [['Phép tính', `${m} ${w ? '+' : '×'} ${c} = ${n}`], ['Thêm một kênh thì viết', `${w ? 1 : m} kiểu`, 1]] };
      }, { kv: 1 }) },
    { t: 'Flyweight: hai nghìn ghim trên bản đồ dùng chung hai tấm ảnh', s: 'Flyweight', g: 'c', src: ['rg-flyweight', 'ap-uiimage-named', 'chay', 'tinh'], new: { flyweight: 'Pattern cho rất nhiều object dùng chung phần dữ liệu giống nhau, để tiết kiệm bộ nhớ.' }, d: [`
Bản đồ hiện 2.000 ghim, mỗi ghim giữ toạ độ và một tấm ảnh nhỏ chiếm 40 KB trong bộ nhớ. Nếu ghim nào cũng tự tải ảnh riêng thì hết ${calc('2000 * 40 / 1000', '80')} MB. Trong khi đó chỉ có hai loại ảnh:`, swift({ title: 'Ảnh chỉ được tải hai lần', run: 'tải ảnh hồ bơi\ntải ảnh phòng\n2000 ghim\ncùng một ảnh: true' })`
final class Icon {  // phần giống nhau, không sửa được
    let name: String
    init(name: String) {
        self.name = name
        print("tải ảnh", name)
    }
}
final class IconStore {
    private var loaded: [String: Icon] = [:]
    func icon(_ name: String) -> Icon {
        if let icon = loaded[name] { return icon }
        let icon = Icon(name: name)
        loaded[name] = icon
        return icon
    }
}
struct Pin {  // phần riêng của từng ghim
    let x: Int, y: Int
    let icon: Icon
}
let store = IconStore()
let pins = (0..<2_000).map { i in
    let name = i.isMultiple(of: 3) ? "hồ bơi" : "phòng"
    return Pin(x: i, y: i, icon: store.icon(name))
}
print(pins.count, "ghim")
print("cùng một ảnh:", pins[1].icon === pins[2].icon)`, `
**Flyweight** chia dữ liệu của object làm hai phần. Phần **giống nhau** được cất một bản và dùng chung, phần **riêng** như toạ độ thì mỗi object tự giữ. Phần dùng chung phải là hằng, vì sửa ở một ghim là đổi mọi ghim.

Bạn đã dùng nó từ lâu mà không để ý. «UIImage(named:)» tìm trong bộ đệm của hệ thống trước, nên gọi nghìn lần với cùng một tên vẫn không nạp lại tệp ảnh.

~ Khách sạn 200 phòng không in 200 quyển hướng dẫn dày. Mỗi phòng có một tấm thẻ nhỏ ghi số phòng và một mã QR dẫn tới cùng một trang. Trang đó chỉ để đọc, nên không khách nào sửa được nội dung mà phòng khác đang xem.`],
      v: mix_('Bản đồ tốn bao nhiêu bộ nhớ cho ảnh?', [['Số ghim', ['50', '2.000', '10.000'], 1], ['Loại ảnh', ['2', '20'], 0], ['Mỗi ghim', ['ảnh riêng', 'ảnh chung'], 0]], (a, k, w) => {
        const n = [50, 2000, 10000][a], kinds = [2, 20][k], mb = (w ? kinds : n) * 40 / 1000, show = mb >= 1 ? `${mb} MB` : `${mb * 1000} KB`;
        return { defs: [['Số ghim', ['50', '2.000', '10.000'][a], C.cream], ['Ảnh trong bộ nhớ', w ? String(kinds) : ['50', '2.000', '10.000'][a], C.amber], ['Tốn', show, mb > 50 ? C.red : C.sage, 1]], n: w ? 'Bộ nhớ đi theo số **loại** ảnh, nên thêm ghim không tốn thêm ảnh nào.' : a === 0 ? 'Với 50 ghim thì chẳng đáng lo. Đây là lúc chưa cần tới pattern này.' : 'Bộ nhớ đi theo số ghim, dù hầu hết ảnh giống hệt nhau.', kv: [['Phép tính', `${w ? kinds : ['50', '2.000', '10.000'][a]} × 40 KB = ${show}`]] };
      }, { kv: 1 }) },
    { t: 'Dùng lại cell: nhãn “Hết phòng” dính sang phòng khác', s: 'Dùng lại cell', g: 'c', src: ['ap-cell-reuse', 'ap-prepare', 'wiki-pool', 'chay'], new: { 'object pool': 'Cách giữ lại những object đã dùng xong để dùng tiếp, thay vì huỷ rồi tạo mới.' }, d: [`
Danh sách 500 phòng của UIKit chỉ tạo khoảng chục cell. Dòng nào cuộn khỏi màn hình thì cell của nó được cất lại, rồi đưa cho dòng sắp hiện ra. Cách này gọi là **object pool**, không nằm trong 23 pattern của sách nhưng ngày nào bạn cũng gặp:`, swift({ title: 'Phòng 202 còn trống mà vẫn ghi Hết phòng', run: 'tạo cell mới\n201 Hết phòng\n202 Hết phòng' })`
struct Room { let number: String; let isFull: Bool }

final class RoomCell {
    var title = ""
    var badge = ""
    init() { print("tạo cell mới") }

    func show(_ room: Room) {
        title = room.number
        if room.isFull { badge = "Hết phòng" }  // thiếu else
    }
}
final class CellPool {
    private var idle: [RoomCell] = []
    func take() -> RoomCell { idle.popLast() ?? RoomCell() }
    func giveBack(_ cell: RoomCell) { idle.append(cell) }
}
let pool = CellPool()
let first = pool.take()
first.show(Room(number: "201", isFull: true))
print(first.title, first.badge)
pool.giveBack(first)  // cuộn khỏi màn hình

let second = pool.take()  // vẫn là cell đó
second.show(Room(number: "202", isFull: false))
print(second.title, second.badge)`, `
Cell thứ hai không phải cell mới, nên mọi giá trị của dòng trước vẫn còn. Hàm gán dữ liệu phải ghi **đủ mọi thuộc tính** ở mọi nhánh. Ở đây chỉ cần viết «badge = room.isFull ? "Hết phòng" : ""».

! Nhiều người dọn hết trong «prepareForReuse». Tài liệu của Apple khuyên chỉ đặt lại những gì không thuộc nội dung ở đó, như độ mờ hay trạng thái đang chọn. Chữ và ảnh thì gán lại trong «cellForRowAt».

@ Khách bỏ qua phòng 202 vì thấy ghi “Hết phòng”. Cuộn lên cuộn xuống một lúc thì nhãn lại đúng, nên bạn khó dựng lại lỗi khi khách báo.

~ Khách trả phòng thì khăn không bị vứt đi, mà được giặt rồi đưa cho khách sau. Tiết kiệm được nhiều khăn, miễn là không ai quên khâu giặt.`],
      v: deps('Dòng 201 cuộn đi, dòng 202 cuộn tới', 'view1=Dòng_201 . view2=Dòng_202 / . kho=Cell_cất_lại .', {
        'Thiếu else': [
          ['Dòng 201 đang hiện, cell của nó ghi “Hết phòng”.', '', { hot: 'view1', gone: 'view2', tag: { view1: ['Hết phòng', 'amber'] } }],
          ['Khách cuộn xuống. Cell được cất lại, trên đó vẫn còn chữ cũ.', 'view1>kho', { hot: 'kho', gone: 'view2', dim: 'view1', tag: { kho: ['Hết phòng', 'idle'] } }],
          ['Dòng 202 nhận lại đúng cell đó. Phòng còn trống nên không nhánh nào chạm tới «badge», và chữ cũ hiện ra.', 'kho>view2', { hot: 'view2', gone: 'view1', tag: { view2: ['Hết phòng', 'bad'] } }]],
        'Gán đủ mọi nhánh': [
          ['Dòng 201 đang hiện, cell của nó ghi “Hết phòng”.', '', { hot: 'view1', gone: 'view2', tag: { view1: ['Hết phòng', 'amber'] } }],
          ['Cell được cất lại, chữ cũ vẫn nằm đó. Chuyện này không sao.', 'view1>kho', { hot: 'kho', gone: 'view2', dim: 'view1', tag: { kho: ['Hết phòng', 'idle'] } }],
          ['Dòng 202 nhận cell và ghi lại mọi thuộc tính, kể cả nhãn rỗng.', 'kho>view2', { hot: 'view2', gone: 'view1', tag: { view2: ['còn phòng', 'fin'] } }]] }, { hint: 'Mũi tên là đường đi của cùng một cell.' }) },
    { t: 'Mediator: các ô trong biểu mẫu không gọi chéo nhau', s: 'Mediator', g: 'm', src: ['rg-mediator', 'chay'], new: { mediator: 'Object đứng giữa một nhóm object, để chúng báo cho nó thay vì gọi trực tiếp lẫn nhau.' }, d: [`
Biểu mẫu đặt phòng có ô số khách, công tắc giường phụ, nút Đặt và dòng nhắc lỗi. Đổi số khách thì ba phần kia phải đổi theo. Nếu ô số khách tự gọi từng phần, nó dính với cả màn hình và không dùng lại ở nơi khác được:`, swift({ title: 'Luật của biểu mẫu nằm ở một nơi', run: 'giường phụ: true, đặt được: true\ngiường phụ: true, đặt được: false, Tối đa 4 khách' })`
struct BookingForm {
    private(set) var guests = 2
    private(set) var extraBed = false
    private(set) var problem = ""
    var canBook: Bool { problem.isEmpty }

    // mọi ô chỉ báo về đây
    mutating func guestsChanged(to count: Int) {
        guests = count
        extraBed = count > 2
        problem = count > 4 ? "Tối đa 4 khách" : ""
    }
    var summary: String {
        let parts = ["giường phụ: \(extraBed)",
                     "đặt được: \(canBook)", problem]
        return parts.filter { !$0.isEmpty }
            .joined(separator: ", ")
    }
}
var form = BookingForm()
form.guestsChanged(to: 3)
print(form.summary)
form.guestsChanged(to: 5)
print(form.summary)`, `
«BookingForm» đóng vai **mediator**. Các ô chỉ biết báo “tôi vừa đổi”, còn đổi theo ra sao là việc của mediator. Trong SwiftUI, object giữ dữ liệu của màn hình thường kiêm luôn vai này, nên bạn ít khi nghe tới tên của nó.

Ở Observer, nơi phát tin không biết ai nghe và cũng không quan tâm. Mediator thì **giữ luật** giữa các phần, như «guestsChanged» ở trên quyết định luôn giường phụ và nút Đặt. Chương 25 có một mediator chuyên lo chuyện chuyển màn hình, tên là Coordinator. Nó khác với Coordinator bọc View của UIKit đã nhắc ở chương 17.

! Mediator rất dễ phình to, vì luật nào cũng tiện tay thả vào đó. Khi nó có trên chục luật, bạn tách từng nhóm luật ra kiểu riêng, như phần kiểm tra biểu mẫu ở chương 20.`],
      v: deps('Đổi số khách thì ai gọi ai?', 'view1=Số_khách ctrl=BookingForm view2=Giường_phụ / view3=Nút_Đặt . view4=Dòng_nhắc', {
        'Gọi chéo nhau': [
          ['Ô số khách tự gọi ba phần còn lại.', 'view1!view2; view1!view3; view1!view4', { hot: 'view1', gone: 'ctrl', kv: [['Phần mà ô số khách phải biết', '3']] }],
          ['Công tắc giường phụ cũng ảnh hưởng tới nút Đặt, nên lại thêm một đường nữa.', 'view1!view2; view1!view3; view1!view4; view2!view3', { hot: 'view2', gone: 'ctrl', kv: [['Phần mà ô số khách phải biết', '3']] }]],
        'Qua mediator': [
          ['Ô số khách chỉ báo cho «BookingForm».', 'view1>ctrl', { hot: 'ctrl', dim: 'view3 view4', kv: [['Phần mà ô số khách phải biết', '1']] }],
          ['«BookingForm» tính lại rồi cập nhật ba phần kia. Luật nằm trong một hàm nên đọc và test được.', 'ctrl>view2; ctrl>view3; ctrl>view4', { hot: 'ctrl', dim: 'view1', kv: [['Phần mà ô số khách phải biết', '1']] }]] }) },
    { t: 'Interpreter: đổi luật khuyến mãi mà không phải ra bản mới', s: 'Interpreter', g: 'm', src: ['wiki-interp', 'chay'], new: { interpreter: 'Pattern biểu diễn một câu luật thành một cây nhỏ, rồi viết code đọc cây đó để ra kết quả.' }, d: [`
Mỗi tuần khách sạn đổi điều kiện giảm giá, khi thì từ ba đêm, khi thì trừ phòng suite. Nếu điều kiện nằm trong code thì tuần nào cũng phải ra bản app mới. Bạn cho luật thành **dữ liệu**, để server gửi xuống:`, swift({ title: 'Luật là một cây, app chỉ biết cách đọc', run: 'double 3 đêm: true\nsuite 5 đêm: false' })`
import Foundation

struct Order { let room: String; let nights: Int }

indirect enum Rule: Decodable {
    case nights(atLeast: Int)
    case room(is: String)
    case not(rule: Rule)
    case all(of: [Rule])

    func allows(_ order: Order) -> Bool {
        switch self {
        case .nights(let count): order.nights >= count
        case .room(let kind): order.room == kind
        case .not(let rule): !rule.allows(order)
        case .all(let rules):
            rules.allSatisfy { $0.allows(order) }
        }
    }
}
let json = """
{"all": {"of": [
  {"nights": {"atLeast": 3}},
  {"not": {"rule": {"room": {"is": "suite"}}}}
]}}
"""
let rule = try JSONDecoder().decode(
    Rule.self, from: Data(json.utf8))

let double = Order(room: "double", nights: 3)
print("double 3 đêm:", rule.allows(double))
let suite = Order(room: "suite", nights: 5)
print("suite 5 đêm:", rule.allows(suite))`, `
Câu “từ ba đêm và không phải suite” trở thành một cây có hai lá. Hàm «allows» đi từ gốc xuống, mỗi nút tự hỏi các con rồi trả lời. Cây này chính là Composite ở chương 14, và phần **đọc cây để ra kết quả** là thứ người ta gọi là **interpreter**.

App chỉ hiểu những loại luật đã có lúc phát hành. Gặp loại mới thì bản cũ không đọc được cả cây, nên bạn bắt lỗi đó và hiện giá thường.

! Server vẫn phải tự kiểm lại luật khi nhận đơn. App chỉ dùng cây này để hiện giá cho nhanh, còn khách rành kỹ thuật có thể sửa bất cứ gì chạy trên máy họ.`],
      v: mix_('Đơn này có được giảm giá không?', [['Phòng', ['đơn', 'đôi', 'suite'], 1], ['Số đêm', ['1', '3', '7'], 1]], (r, k) => {
        const nights = [1, 3, 7][k], a = nights >= 3, b = r !== 2, ok = a && b;
        return { defs: [['Cả hai đều đúng', ok ? 'giảm giá' : 'giá thường', ok ? C.sage : C.steel, 1], ['Từ 3 đêm', a ? 'đúng' : 'sai', a ? C.sage : C.red], ['Không phải suite', b ? 'đúng' : 'sai', b ? C.sage : C.red]], rods: [[0, 1], [0, 2]], n: ok ? 'Hai lá đều đúng nên nút gốc đúng.' : !a && !b ? 'Cả hai lá đều sai. Khách ở suite một đêm thì không được giảm.' : a ? 'Đủ số đêm, nhưng tuần này phòng suite không được giảm.' : `Mới ở ${nights} đêm nên lá thứ nhất sai, và nút gốc sai theo.`, o: `.all(of: [.nights(atLeast: 3), .not(rule: .room(is: "suite"))]) = ${ok}` };
      }, { lines: 1 }) },
    { t: 'Gặp dấu hiệu nào thì nghĩ tới pattern nào', s: 'Nhận ra khi đọc code', g: 't', src: ['rg-bridge', 'rg-flyweight', 'rg-mediator', 'wiki-pool', 'wiki-interp'], d: [`
Bạn ít khi phải tự viết năm pattern này, nhưng nhận ra chúng thì đọc code người khác nhanh hơn nhiều. Bảng này đi từ điều bạn nhìn thấy tới cái tên:

${grid('Bạn thấy trong code|Tên|Giải quyết chuyện gì', [
  ['Hai nhóm kiểu, một bên giữ protocol của bên kia', 'Bridge', 'Hai chiều cùng thay đổi, số kiểu nhân lên'],
  ['Một kho trả về object có sẵn theo tên', 'Flyweight', 'Nghìn object giữ cùng một dữ liệu nặng'],
  ['Lấy ra, dùng, trả lại', 'Object pool', 'Tạo object tốn thời gian'],
  ['Mọi phần chỉ gọi tới một object ở giữa', 'Mediator', 'Các phần gọi chéo nhau'],
  ['Cây điều kiện với một hàm «evaluate»', 'Interpreter', 'Luật đổi thường xuyên hơn app']], 'Từ dấu hiệu trong code tới tên pattern')}

# Flyweight và object pool là để tiết kiệm bộ nhớ hoặc thời gian, nên bạn chỉ viết chúng sau khi đã **đo**. Mở công cụ «Instruments» của Xcode, thấy bộ nhớ tăng theo số ghim thì mới làm Flyweight. Còn một biểu mẫu ba ô hay một luật giảm giá cả năm mới đổi một lần thì viết thẳng một hàm.`],
      v: ['decide', { title: 'Đang vướng chuyện gì?', nodes: {
        start: { q: 'Bạn đo thấy app tốn bộ nhớ hoặc giật khi tạo nhiều object?', y: 'same', n: 'many' },
        same: { q: 'Các object giữ cùng một dữ liệu nặng, như ảnh?', y: 'fly', n: 'pool' },
        fly: { r: 'Flyweight', d: 'Cất một bản của phần giống nhau, và phần đó phải là hằng.' },
        pool: { r: 'Object pool', d: 'Dùng lại object cũ, và nhớ ghi lại mọi thuộc tính mỗi lần lấy ra.' },
        many: { q: 'Mỗi lần thêm một loại, bạn phải viết thêm vài class gần giống nhau?', y: 'bridge', n: 'web' },
        bridge: { r: 'Bridge', d: 'Tìm hai chiều thay đổi độc lập rồi tách thành hai nhóm kiểu.' },
        web: { q: 'Các phần trong một màn hình gọi chéo lẫn nhau?', y: 'med', n: 'rule' },
        med: { r: 'Mediator', d: 'Cho mọi phần báo về một object, và để luật ở đó.' },
        rule: { r: 'Có lẽ chưa cần pattern nào', d: 'Riêng luật nghiệp vụ đổi hằng tuần thì xem lại Interpreter ở bước trước.' } } }] }
  ],
  quiz: [
    { q: 'Cuộn danh sách phòng thật nhanh, ảnh của phòng khác hiện ra một lúc rồi mới đổi sang ảnh đúng. Vì sao?', a: ['Server trả về ảnh sai thứ tự', 'Ảnh quá lớn nên vẽ chậm', 'Cell dùng lại còn giữ ảnh cũ'], c: 2, g: 1, at: 3, w: 'Ảnh mới còn đang tải nên ảnh cũ nằm lại trên cell. Bạn đặt ảnh tạm ngay khi gán dữ liệu, và huỷ lần tải của dòng cũ để nó không về muộn rồi đè lên ảnh mới.' },
    { q: 'Bản đồ có 10.000 ghim, mỗi ghim tự nạp ảnh từ tệp, và app bị hệ thống tắt vì hết bộ nhớ. Cả bản đồ chỉ có năm loại ảnh. Bạn làm gì?', a: ['Dùng chung một ảnh cho mỗi loại ghim', 'Chỉ cho khách xem 100 ghim đầu tiên', 'Đổi ghim từ struct sang class'], c: 0, g: 0, at: 2, w: 'Đổi sang class không giúp gì nếu mỗi ghim vẫn giữ ảnh riêng. Khi phần nặng đã dùng chung thì 10.000 toạ độ chỉ tốn vài trăm KB.' },
    { q: 'App xuất bốn loại báo cáo ra ba định dạng. Thêm một định dạng mới thì phải viết thêm bốn class. Bạn sửa cấu trúc thế nào?', a: ['Tạo một class cha chung cho mọi báo cáo', 'Tách loại báo cáo và định dạng thành hai nhóm', 'Gộp mọi định dạng vào một câu «switch» lớn'], c: 1, g: 2, at: 1, w: 'Class cha chung không làm số cặp giảm đi. Hai chuyện thay đổi độc lập thì mỗi chuyện nên lớn lên ở phía của nó, và một thuộc tính nối hai bên lại.' },
    { q: 'Đội marketing muốn đổi điều kiện giảm giá mỗi tuần mà không chờ bản app mới. Bạn đề xuất gì và nhắc họ điều gì?', g: 0, at: 5, own: 'Tôi cho luật thành dữ liệu do server gửi xuống, gồm vài phép cơ bản như từ mấy đêm, loại phòng nào, và ghép bằng cả hai hoặc một trong hai. App có một hàm đọc cây đó để hiện giá. Tôi nhắc hai điều. App chỉ hiểu những phép đã có sẵn, nên muốn thêm phép mới như “sinh nhật khách” vẫn phải ra bản mới. Và server phải tự tính lại khi nhận đơn, vì những gì chạy trên máy khách thì sửa được.' },
    { q: 'Luật giảm giá là một enum gồm «nights», «room», «not» và «all». Bạn muốn in luật thành một câu tiếng Việt cho khách đọc. Thêm gì là gọn nhất?', old: 'swift-co-san', at: 5, a: ['Một extension «switch» trên từng case', 'Một class con cho mỗi câu cần in', 'Một iterator đi qua các ký tự của luật'], c: 0, w: 'Đây là lúc enum có lợi, vì thêm phép tính mới không đụng tới kiểu cũ. Nút «not» và «all» gọi lại chính hàm đó trên các con, giống hệt «allows».' }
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
Đây là cách ở giữa. Mỗi cách tính vẫn viết gọn trên một dòng, nhưng đã có tên để in ra và để viết test. Khi cách tính cần thêm nhiều dữ liệu riêng, bạn chuyển tiếp sang protocol.

App tự chọn cách rẻ nhất, nên mỗi cách tính phải tự kiểm điều kiện của mình. Quên câu kiểm số đêm thì khách ở một đêm cũng được bớt 10%.`,
    swift({ title: 'Đề bài', run: 'Khách trả 5.040.000đ\nKhách trả 800.000đ' })`
struct Stay { let nights: Int, base: Int }

let rules: [(Stay) -> Int] = [
    { $0.nights * $0.base },
    {
        let percent = $0.nights >= 7 ? 90 : 100
        return $0.nights * $0.base * percent / 100
    },
    { $0.nights * $0.base - ($0.nights >= 3 ? 500_000 : 0) }
]
for nights in [7, 1] {
    let stay = Stay(nights: nights, base: 800_000)
    let best = rules.map { $0(stay) }.min()!
    print("Khách trả", vnd(best))
}`,
    swift({ title: 'Lời giải', run: 'Khách trả 5.040.000đ (Ở từ 7 đêm)\nKhách trả 800.000đ (Giá thường)' })`
struct Stay { let nights: Int, base: Int }
struct Rule {
    let name: String
    let price: (Stay) -> Int
}

let rules = [
    Rule(name: "Giá thường") { $0.nights * $0.base },
    Rule(name: "Ở từ 7 đêm") {
        let percent = $0.nights >= 7 ? 90 : 100
        return $0.nights * $0.base * percent / 100
    },
    Rule(name: "Ở từ 3 đêm") {
        $0.nights * $0.base - ($0.nights >= 3 ? 500_000 : 0)
    }
]
for nights in [7, 1] {
    let stay = Stay(nights: nights, base: 800_000)
    let best = rules.min { $0.price(stay) < $1.price(stay) }!
    let price = vnd(best.price(stay))
    print("Khách trả \(price) (\(best.name))")
}`)
],
'state': [
  ex('Bấm Đặt phòng hai lần chỉ tạo một đơn', [EASY, 0], `
Khách sốt ruột bấm nút “Đặt phòng” hai lần và server nhận hai đơn. Nút đang dùng hai biến «Bool», và cuối cùng còn ở trạng thái vừa đang gửi vừa đã xong. Bạn đổi «BookButton» thành **enum** ba trạng thái, và chỉ gửi đơn khi nút đang sẵn sàng.`,
    'Ba trạng thái là «ready», «sending», «done». Trong «tap()», dùng «guard case .ready = self else { return }».', `
Bạn không phải thêm biến nào để nhớ “đã bấm rồi”. Lần bấm đầu đưa nút sang «sending», nên lần bấm sau tự rơi vào nhánh «return».

App thật cần thêm hàm «failed()» đưa nút về «ready». Thiếu nó thì rớt mạng một lần là khách không bấm lại được nữa.`,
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
Có người thấy dòng «cancel» dài quá nên gộp thành «case (_, .cancel)». Từ hôm đó khách đang ở trong phòng vẫn huỷ được đơn. Bài test đang báo hỏng. Bạn sửa bảng, rồi viết thêm một bài test chắc rằng đơn đã huỷ thì **không việc nào** làm nó đổi nữa.`,
    'Dấu «_» nhận mọi trạng thái. Bài test thứ hai nên chạy với từng việc, dùng «arguments: Event.allCases».', `
Bài test thứ hai chạy đủ bốn việc trong một lần viết. Sau này ai thêm việc thứ năm thì nó tự được kiểm, vì «allCases» lấy danh sách từ chính enum.`,
    swift({ title: 'Đề bài', run: /✘ Test "Đang ở thì không huỷ được"/, want: '✘ Test "Đang ở thì không huỷ được" recorded an issue: Expectation failed: Status.staying.next(after: .cancel) == nil', now: 'Bảng đang cho huỷ ở mọi trạng thái nên bài test báo hỏng.' })`
import Testing

enum Event: CaseIterable {
    case pay, checkIn, checkOut, cancel
}
enum Status {
    case held, paid, staying, done, cancelled

    func next(after event: Event) -> Status? {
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
    #expect(Status.staying.next(after: .cancel) == nil)
}`,
    swift({ title: 'Lời giải', run: '✔ Test "Đang ở thì không huỷ được" passed.\n✔ Test "Đơn đã huỷ thì đứng yên" with 4 test cases passed.\n✔ Test run with 2 tests in 0 suites passed.', want: 'Hai bài test đều đạt, bài thứ hai chạy bốn lần với bốn việc.' })`
import Testing

enum Event: CaseIterable {
    case pay, checkIn, checkOut, cancel
}
enum Status {
    case held, paid, staying, done, cancelled

    func next(after event: Event) -> Status? {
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
    #expect(Status.staying.next(after: .cancel) == nil)
}
@Test("Đơn đã huỷ thì đứng yên", arguments: Event.allCases)
func dead(event: Event) {
    #expect(Status.cancelled.next(after: event) == nil)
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
«GuestCounter» đang giữ thẳng «BookingScreen». Màn mua vé buffet cũng cần ô đếm này, và vé giá 350.000đ một khách. Bạn viết protocol «GuestCounterDelegate» để ô đếm **không biết** tên màn hình nào, rồi dùng nó cho cả hai.`,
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
  ex('Thêm lời nhắc mà không mở BookingService', [EASY, 0], `
«BookingService» đang gọi thẳng huy hiệu và danh sách. Bạn viết «BookingNews» rồi sửa để dịch vụ này **chỉ phát một tin**. Sau đó cho phần nhắc nhận phòng cùng nghe, và nút “Đặt lại” cũng phải báo đủ mọi nơi.`,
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
    swift({ title: 'Lời giải', run: 'huy hiệu +1\ndanh sách thêm 201\nnhắc nhận phòng 201\nhuy hiệu +1\ndanh sách thêm 301\nnhắc nhận phòng 301' })`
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
news.listen { print("nhắc nhận phòng", $0) }

let service = BookingService(news: news)
service.book("201")
service.bookAgain("301")`),
  ex('Nhãn tổng tiền đứng yên', [MID, 1], `
Khách thêm phòng vào giỏ mà nhãn tổng tiền vẫn ghi 0đ. Hàm «render» ở dưới làm giống SwiftUI, tức là vẽ, rồi vẽ lại khi giá trị **đã đọc lúc vẽ** thay đổi. Bạn tìm xem «TotalLabel» đọc giỏ hàng lúc nào, rồi sửa. «total» ở đây giống một «@State», chỉ được tính một lần lúc tạo nhãn.`,
    '«total» được tính một lần trong «init». Lúc «render» chạy thì không ai đọc «cart.rooms» nữa.', `
Lỗi này rất hay gặp trong SwiftUI, khi người ta chép dữ liệu vào «@State» lúc tạo View. Giữ lại cả object «Cart» và tính trong lúc vẽ thì «@Observable» mới ghi được rằng bạn đang đọc nó.`,
    swift({ title: 'Đề bài', run: 'Tổng 0đ' })`
import Observation

@MainActor @Observable
final class Cart { var rooms: [Int] = [] }

@MainActor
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
Chặn báo trùng làm vòng lặp dừng, nhưng giữ hai chiều vẫn sai. Bạn gán thử 805.000đ thì điểm làm tròn còn 80, rồi chiều ngược lại ghi đè tổng tiền thành 800.000đ. Vì vậy chỉ nên giữ một chiều, và điểm là một thuộc tính tính ra từ tổng tiền.`,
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
],
'command': [
  ex('Nút Làm lại trả ra một đơn lạ', [EASY, 0], `
Khách thêm một đêm, hoàn tác, bật ăn sáng, rồi bấm Làm lại. Đơn thành hai đêm có ăn sáng, là thứ khách chưa từng chọn. Bạn sửa «Editor» để sau một lần sửa mới thì **không còn gì để làm lại**.`,
    'Lần chạy từ nút bấm và lần chạy từ «redo» phải khác nhau ở một dòng.', `
Hàm «redo» cũng đi qua «push», nên bạn không xoá chồng làm lại trong «push» được. Bạn xoá nó ở «run», nơi chỉ có việc mới đi qua.`,
    swift({ title: 'Đề bài', run: 'Draft(nights: 2, breakfast: true)' })`
struct Draft { var nights = 1; var breakfast = false }
typealias Edit = (inout Draft) -> Void

struct Editor {
    private(set) var draft = Draft()
    private var past: [(edit: Edit, before: Draft)] = []
    private var future: [Edit] = []

    mutating func run(_ edit: @escaping Edit) {
        past.append((edit, draft))
        edit(&draft)
    }
    mutating func undo() {
        guard let last = past.popLast() else { return }
        draft = last.before
        future.append(last.edit)
    }
    mutating func redo() {
        if let edit = future.popLast() { run(edit) }
    }
}
var editor = Editor()
editor.run { $0.nights += 1 }
editor.undo()
editor.run { $0.breakfast = true }
editor.redo()
print(editor.draft)`,
    swift({ title: 'Lời giải', run: 'Draft(nights: 1, breakfast: true)' })`
struct Draft { var nights = 1; var breakfast = false }
typealias Edit = (inout Draft) -> Void

struct Editor {
    private(set) var draft = Draft()
    private var past: [(edit: Edit, before: Draft)] = []
    private var future: [Edit] = []

    mutating func run(_ edit: @escaping Edit) {
        future = []  // đã rẽ sang hướng khác
        push(edit)
    }
    private mutating func push(_ edit: @escaping Edit) {
        past.append((edit, draft))
        edit(&draft)
    }
    mutating func undo() {
        guard let last = past.popLast() else { return }
        draft = last.before
        future.append(last.edit)
    }
    mutating func redo() {
        if let edit = future.popLast() { push(edit) }
    }
}
var editor = Editor()
editor.run { $0.nights += 1 }
editor.undo()
editor.run { $0.breakfast = true }
editor.redo()  // không còn gì để làm lại
print(editor.draft)`),
  ex('Chọn gói gia đình, hoàn tác một lần là hết', [MID, 1], `
Nút “Gói gia đình” thêm một đêm, ăn sáng và đón sân bay. Hiện khách phải bấm Hoàn tác **ba lần** mới bỏ hết gói. Bạn viết «Edit.group» để gộp nhiều việc thành một việc, sao cho một lần hoàn tác trả đơn về như trước khi chọn gói.`,
    'Một nhóm việc cũng là một «Edit», hàm chạy của nó gọi lần lượt từng việc con.', `
Bạn vừa ghép Command với Composite ở chương 14, vì nơi nào nhận một việc thì cũng nhận được cả một nhóm việc. Nhờ chụp lại cả đơn nên hoàn tác không cần biết bên trong gói có gì. Với cách làm ngược, bạn sẽ phải chạy ngược ba việc theo đúng thứ tự từ cuối lên đầu.`,
    swift({ title: 'Đề bài', run: '3 bản chụp\nDraft(nights: 2, extras: ["ăn sáng"])' })`
struct Draft { var nights = 1; var extras: [String] = [] }
struct Edit {
    let name: String
    let run: (inout Draft) -> Void
}
func add(_ extra: String) -> Edit {
    Edit(name: extra) { $0.extras.append(extra) }
}
struct Editor {
    private(set) var draft = Draft()
    private(set) var past: [Draft] = []

    mutating func run(_ edit: Edit) {
        past.append(draft)
        edit.run(&draft)
    }
    mutating func undo() {
        if let before = past.popLast() { draft = before }
    }
}
let night = Edit(name: "đêm") { $0.nights += 1 }
var editor = Editor()
for edit in [night, add("ăn sáng"), add("đón sân bay")] {
    editor.run(edit)
}
print(editor.past.count, "bản chụp")
editor.undo()  // khách bấm một lần
print(editor.draft)`,
    swift({ title: 'Lời giải', run: '1 bản chụp\nDraft(nights: 1, extras: [])' })`
struct Draft { var nights = 1; var extras: [String] = [] }
struct Edit {
    let name: String
    let run: (inout Draft) -> Void

    static func group(_ name: String, _ all: [Edit]) -> Edit {
        Edit(name: name) { draft in
            for edit in all { edit.run(&draft) }
        }
    }
}
func add(_ extra: String) -> Edit {
    Edit(name: extra) { $0.extras.append(extra) }
}
struct Editor {
    private(set) var draft = Draft()
    private(set) var past: [Draft] = []

    mutating func run(_ edit: Edit) {
        past.append(draft)
        edit.run(&draft)
    }
    mutating func undo() {
        if let before = past.popLast() { draft = before }
    }
}
let night = Edit(name: "đêm") { $0.nights += 1 }
var editor = Editor()
editor.run(.group("Gói gia đình", [
    night, add("ăn sáng"), add("đón sân bay")
]))
print(editor.past.count, "bản chụp")
editor.undo()  // khách bấm một lần
print(editor.draft)`),
  ex('Gửi lại mà server không thêm hai đêm', [HARD, 2], `
Khách xin ở thêm một đêm. Server đã ghi xong nhưng câu trả lời bị rớt, nên app gửi lại, và khách bị tính **hai đêm**. Bạn gắn cho mỗi việc một mã, rồi sửa «Server» để việc trùng mã chỉ được làm một lần.`,
    'Mã phải được tạo **một lần** lúc khách bấm, không phải mỗi lần gửi. «Set.insert» cho biết mã đã có trong tập chưa.', `
Nếu bạn tạo mã mới ở mỗi lần gửi thì server không cách nào nhận ra hai lần gửi là một. Mã đi cùng việc xuống tới tệp lưu trên máy, nên tắt app mở lại vẫn là mã cũ.`,
    swift({ title: 'Đề bài', run: 'server ghi 3 đêm' })`
struct Job { let room: Int; let nights: Int }

final class Server {
    private(set) var nights = 1
    func receive(_ job: Job) { nights += job.nights }
}
let server = Server()
let job = Job(room: 201, nights: 1)
server.receive(job)  // làm xong, câu trả lời bị rớt
server.receive(job)  // app gửi lại
print("server ghi \(server.nights) đêm")`,
    swift({ title: 'Lời giải', run: 'server ghi 2 đêm' })`
import Foundation

struct Job: Codable {
    let id: UUID  // tạo lúc khách bấm, giữ tới khi gửi xong
    let room: Int
    let nights: Int
}
final class Server {
    private var done: Set<UUID> = []
    private(set) var nights = 1

    func receive(_ job: Job) {
        guard done.insert(job.id).inserted else { return }
        nights += job.nights
    }
}
let server = Server()
let job = Job(id: UUID(), room: 201, nights: 1)
server.receive(job)  // làm xong, câu trả lời bị rớt
server.receive(job)  // app gửi lại
print("server ghi \(server.nights) đêm")`)
],
'chain': [
  ex('Thêm link sự kiện mà không sửa phần cũ', [EASY, 0], `
Khách sạn có trang sự kiện, với link dạng «su-kien/12». Bạn viết «EventLinks» rồi thêm vào chuỗi. Các phần nhận cũ và vòng lặp phải giữ nguyên. Link «su-kien/abc» không có số thì **không được nhận**.`,
    '«Int(path[1])» trả về «nil» khi chuỗi không phải số, và «map» giữ nguyên «nil» đó.', `
Bạn viết thêm một kiểu, một «case» trong «Screen» và một phần tử trong mảng, còn «RoomLinks» và vòng lặp đứng yên. Link sai số rơi xuống cuối chuỗi và có một dòng log, thay vì mở ra một màn hình trống.`,
    swift({ title: 'Đề bài', run: 'không ai nhận su-kien/12\nhome\nkhông ai nhận su-kien/abc\nhome' })`
enum Screen { case room(Int), home }

protocol LinkHandler {
    func screen(for path: [String]) -> Screen?
}
struct RoomLinks: LinkHandler {
    func screen(for path: [String]) -> Screen? {
        guard path.count == 2, path[0] == "phong"
        else { return nil }
        return Int(path[1]).map(Screen.room)
    }
}
struct Links {
    let handlers: [any LinkHandler]
    func open(_ link: String) -> Screen {
        let path = link.split(separator: "/").map(String.init)
        for handler in handlers {
            if let found = handler.screen(for: path) {
                return found
            }
        }
        print("không ai nhận", link)
        return .home
    }
}
let links = Links(handlers: [RoomLinks()])
print(links.open("su-kien/12"))
print(links.open("su-kien/abc"))`,
    swift({ title: 'Lời giải', run: 'event(12)\nkhông ai nhận su-kien/abc\nhome' })`
enum Screen { case room(Int), event(Int), home }

protocol LinkHandler {
    func screen(for path: [String]) -> Screen?
}
struct RoomLinks: LinkHandler {
    func screen(for path: [String]) -> Screen? {
        guard path.count == 2, path[0] == "phong"
        else { return nil }
        return Int(path[1]).map(Screen.room)
    }
}
struct EventLinks: LinkHandler {
    func screen(for path: [String]) -> Screen? {
        guard path.count == 2, path[0] == "su-kien"
        else { return nil }
        return Int(path[1]).map(Screen.event)
    }
}
struct Links {
    let handlers: [any LinkHandler]
    func open(_ link: String) -> Screen {
        let path = link.split(separator: "/").map(String.init)
        for handler in handlers {
            if let found = handler.screen(for: path) {
                return found
            }
        }
        print("không ai nhận", link)
        return .home
    }
}
let links = Links(handlers: [RoomLinks(), EventLinks()])
print(links.open("su-kien/12"))
print(links.open("su-kien/abc"))`),
  ex('Nút trong danh sách không cần biết màn hình', [MID, 2], `
«Cell» đang giữ thẳng «TripScreen», nên màn hình tìm kiếm muốn dùng lại cell này thì không được. Bạn cho các object nối với nhau qua «next», để cell chỉ gửi lệnh đi và **nơi gần nhất có hàm «cancel» sẽ nhận**.`,
    'Viết một class «Responder» có «next» và một hàm «cancel» mặc định, mà hàm đó chỉ chuyển lên trên.', `
Cell không còn nhắc tên màn hình nào, nên đặt nó vào màn hình tìm kiếm cũng chạy. Đổi lại, nối thiếu một mắt xích «next» thì lệnh mất hút mà không có lỗi nào. Vì vậy hàm ở cuối chuỗi nên in ra một dòng, như lời giải đang làm.`,
    swift({ title: 'Đề bài', run: 'TripScreen huỷ 201' })`
final class TripScreen {
    func cancel(_ room: String) -> String {
        "TripScreen huỷ \(room)"
    }
}
final class Cell {
    let screen: TripScreen  // chỉ dùng được ở một màn hình
    init(screen: TripScreen) { self.screen = screen }
    func tap() -> String { screen.cancel("201") }
}
print(Cell(screen: TripScreen()).tap())`,
    swift({ title: 'Lời giải', run: 'TripScreen huỷ 201\nSearchScreen bỏ chọn 201\nkhông ai nhận lệnh huỷ 201' })`
class Responder {
    let next: Responder?
    init(next: Responder?) { self.next = next }

    func cancel(_ room: String) -> String {
        next?.cancel(room) ?? "không ai nhận lệnh huỷ \(room)"
    }
}
final class TripScreen: Responder {
    override func cancel(_ room: String) -> String {
        "TripScreen huỷ \(room)"
    }
}
final class SearchScreen: Responder {
    override func cancel(_ room: String) -> String {
        "SearchScreen bỏ chọn \(room)"
    }
}
final class Cell: Responder {
    func tap() -> String { cancel("201") }
}
func cell(in screen: Responder?) -> Cell {
    Cell(next: Responder(next: screen))  // qua một danh sách
}
print(cell(in: TripScreen(next: nil)).tap())
print(cell(in: SearchScreen(next: nil)).tap())
print(cell(in: nil).tap())`),
  ex('Chỉ hỏi server khi biểu mẫu đã đúng', [HARD, 1], `
Biểu mẫu có hai phép kiểm trên máy và một phép kiểm mã giảm giá phải hỏi server. Hiện app dừng ở lỗi đầu, nên khách phải sửa từng lỗi. Bạn sửa sao cho **lỗi trên máy hiện hết một lượt**, và chỉ khi máy không thấy lỗi nào thì mới hỏi server.`,
    'Chia chuỗi làm hai đoạn. Đoạn trên máy đi hết, và kết quả của nó quyết định có chạy đoạn hỏi server hay không.', `
Hai cách đi dùng chung được trong một biểu mẫu. Phép kiểm rẻ và không phụ thuộc nhau thì đi hết. Phép kiểm tốn một lần gọi mạng thì đứng sau, và chỉ chạy khi có ích.`,
    swift({ title: 'Đề bài', run: 'đơn 1\n  Tối đa 4 khách\nđơn 2\n  hỏi server mã CU\n  Mã đã hết hạn' })`
struct Order { var guests = 2, card = "4111", code = "" }

struct Checker {
    let local: [(Order) -> String?] = [
        { $0.guests > 4 ? "Tối đa 4 khách" : nil },
        { $0.card.isEmpty ? "Chưa nhập thẻ" : nil }
    ]
    func askServer(_ order: Order) -> String? {
        print("  hỏi server mã", order.code)
        return order.code == "CU" ? "Mã đã hết hạn" : nil
    }
    func problems(in order: Order) -> [String] {
        for check in local {
            if let bad = check(order) { return [bad] }
        }
        return [askServer(order)].compactMap { $0 }
    }
}
let orders = [
    Order(guests: 6, card: "", code: "CU"), Order(code: "CU")
]
for (i, order) in orders.enumerated() {
    print("đơn", i + 1)
    for bad in Checker().problems(in: order) {
        print(" ", bad)
    }
}`,
    swift({ title: 'Lời giải', run: 'đơn 1\n  Tối đa 4 khách\n  Chưa nhập thẻ\nđơn 2\n  hỏi server mã CU\n  Mã đã hết hạn' })`
struct Order { var guests = 2, card = "4111", code = "" }

struct Checker {
    let local: [(Order) -> String?] = [
        { $0.guests > 4 ? "Tối đa 4 khách" : nil },
        { $0.card.isEmpty ? "Chưa nhập thẻ" : nil }
    ]
    func askServer(_ order: Order) -> String? {
        print("  hỏi server mã", order.code)
        return order.code == "CU" ? "Mã đã hết hạn" : nil
    }
    func problems(in order: Order) -> [String] {
        let found = local.compactMap { $0(order) }
        guard found.isEmpty else { return found }
        return [askServer(order)].compactMap { $0 }
    }
}
let orders = [
    Order(guests: 6, card: "", code: "CU"), Order(code: "CU")
]
for (i, order) in orders.enumerated() {
    print("đơn", i + 1)
    for bad in Checker().problems(in: order) {
        print(" ", bad)
    }
}`)
],
'swift-co-san': [
  ex('Đếm đêm cuối tuần của một kỳ nghỉ', [EASY, 0], `
Code đang tính tiền bằng một vòng «while» tự cộng ngày, và người viết quên quay về thứ hai sau chủ nhật. Bạn viết «Stay» thành một «Sequence» đưa ra từng thứ trong tuần (0 là thứ hai, 6 là chủ nhật), rồi dùng «filter» và «reduce» để đếm đêm cuối tuần và tính tiền.`,
    'Sau mỗi lần «next», ngày mới là «(day + 1) % 7».', `
Phần quay vòng của tuần nằm đúng một nơi là «next()». Màn hình nào cần đi qua từng đêm cũng viết được bằng một dòng, và không ai có dịp quên phép chia lấy dư nữa.`,
    swift({ title: 'Đề bài', run: '4 đêm cuối tuần\n2.600.000đ' })`
let checkIn = 5, nights = 4  // thứ bảy, bốn đêm
var day = checkIn, left = nights
var weekend = 0, total = 0
while left > 0 {
    if day >= 5 {
        weekend += 1
        total += 650_000
    } else {
        total += 500_000
    }
    day += 1  // sau 6 là 7, 8…
    left -= 1
}
print(weekend, "đêm cuối tuần")
print(vnd(total))`,
    swift({ title: 'Lời giải', run: '2 đêm cuối tuần\n2.300.000đ' })`
struct Stay: Sequence {
    let checkIn: Int, nights: Int
    func makeIterator() -> Days {
        Days(day: checkIn, left: nights)
    }
}
struct Days: IteratorProtocol {
    var day: Int, left: Int

    mutating func next() -> Int? {
        guard left > 0 else { return nil }
        defer { day = (day + 1) % 7; left -= 1 }
        return day
    }
}
let stay = Stay(checkIn: 5, nights: 4)  // thứ bảy, bốn đêm
let weekend = stay.filter { $0 >= 5 }.count
let total = stay.reduce(0) { sum, day in
    sum + (day >= 5 ? 650_000 : 500_000)
}
print(weekend, "đêm cuối tuần")
print(vnd(total))`),
  ex('Nhân bản đơn khi bên trong có class của SDK', [MID, 1], `
«Extras» nằm trong SDK và là class, bạn không đổi nó thành struct được. Bạn viết hàm «copy()» cho «Booking» để đơn mới **tách hẳn** đơn cũ, rồi sửa đoạn dùng ở cuối.`,
    'Tạo một «Extras» mới từ dữ liệu của cái cũ, rồi đưa nó vào «Booking» mới.', `
Hàm «copy()» là nơi duy nhất biết thuộc tính nào cần chép sâu. Ngày mai «Booking» có thêm một class nữa thì bạn sửa đúng hàm này. Viết thêm một bài test so hai đơn sau khi sửa thì càng chắc, vì compiler không nhắc bạn khi quên.`,
    swift({ title: 'Đề bài', run: 'đơn cũ: ["ăn sáng", "spa"]\nđơn mới: ["ăn sáng", "spa"]' })`
final class Extras {  // của SDK, không sửa được
    private(set) var names: [String]
    init(names: [String]) { self.names = names }
    func add(_ name: String) { names.append(name) }
}
struct Booking {
    var nights: Int
    let extras: Extras
}
let old = Booking(nights: 2, extras: Extras(names: ["ăn sáng"]))
let new = old
new.extras.add("spa")
print("đơn cũ:", old.extras.names)
print("đơn mới:", new.extras.names)`,
    swift({ title: 'Lời giải', run: 'đơn cũ: ["ăn sáng"]\nđơn mới: ["ăn sáng", "spa"]' })`
final class Extras {  // của SDK, không sửa được
    private(set) var names: [String]
    init(names: [String]) { self.names = names }
    func add(_ name: String) { names.append(name) }
}
struct Booking {
    var nights: Int
    let extras: Extras

    func copy() -> Booking {
        Booking(nights: nights, extras: Extras(names: extras.names))
    }
}
let old = Booking(nights: 2, extras: Extras(names: ["ăn sáng"]))
let new = old.copy()
new.extras.add("spa")
print("đơn cũ:", old.extras.names)
print("đơn mới:", new.extras.names)`),
  ex('Viết visitor cho cây phòng của thư viện', [HARD, 2], `
Thư viện của đối tác trả về một cây phòng bằng class, có sẵn «Visitor» để bạn đi qua cây. Bạn viết hai visitor, một cái cộng tiền và một cái gom số phòng thành danh sách. Không được sửa code của thư viện.`,
    'Kế thừa «Visitor», giữ kết quả trong một biến, và chỉ viết lại hàm «visit» bạn cần.', `
Việc đi xuống các nhánh nằm trong «accept» của thư viện, nên visitor của bạn chỉ có một hàm ngắn. Kết quả phải để trong biến của object, vì «visit» không trả về gì. Đây cũng là cách bạn dùng «SyntaxVisitor» khi viết macro.`,
    swift({ title: 'Đề bài', run: '0đ []' })`
class Visitor {
    init() {}
    func visit(_ room: RoomNode) {}
}
class Node {
    init() {}
    func accept(_ visitor: Visitor) {}
}
final class RoomNode: Node {
    let number: String, price: Int
    init(_ number: String, _ price: Int) {
        self.number = number
        self.price = price
    }
    override func accept(_ visitor: Visitor) {
        visitor.visit(self)
    }
}
final class GroupNode: Node {
    let children: [Node]
    init(_ children: [Node]) { self.children = children }
    override func accept(_ visitor: Visitor) {
        for child in children { child.accept(visitor) }
    }
}
let trip = GroupNode([
    RoomNode("101", 500_000),
    GroupNode([RoomNode("201", 800_000)])
])
// phần của bạn bắt đầu từ đây
let total = 0
let numbers: [String] = []
print(vnd(total), numbers)`,
    swift({ title: 'Lời giải', run: '1.300.000đ ["101", "201"]' })`
class Visitor {
    init() {}
    func visit(_ room: RoomNode) {}
}
class Node {
    init() {}
    func accept(_ visitor: Visitor) {}
}
final class RoomNode: Node {
    let number: String, price: Int
    init(_ number: String, _ price: Int) {
        self.number = number
        self.price = price
    }
    override func accept(_ visitor: Visitor) {
        visitor.visit(self)
    }
}
final class GroupNode: Node {
    let children: [Node]
    init(_ children: [Node]) { self.children = children }
    override func accept(_ visitor: Visitor) {
        for child in children { child.accept(visitor) }
    }
}
let trip = GroupNode([
    RoomNode("101", 500_000),
    GroupNode([RoomNode("201", 800_000)])
])
// phần của bạn bắt đầu từ đây
final class TotalVisitor: Visitor {
    private(set) var total = 0
    override func visit(_ room: RoomNode) {
        total += room.price
    }
}
final class NumberVisitor: Visitor {
    private(set) var numbers: [String] = []
    override func visit(_ room: RoomNode) {
        numbers.append(room.number)
    }
}
let price = TotalVisitor(), list = NumberVisitor()
trip.accept(price)
trip.accept(list)
print(vnd(price.total), list.numbers)`)
],
'it-gap': [
  ex('Nhãn giảm giá hiện nhầm phòng khi cuộn', [EASY, 1], `
Cuộn danh sách thì phòng 301 hiện nhãn “-25%” dù không giảm giá, và phòng 101 lại bị mờ dù còn trống. Bạn sửa hàm «show» để mọi thuộc tính luôn đúng với phòng đang hiện, **không sửa** «CellPool».`,
    'Tìm những câu «if» không có nhánh «else», rồi viết lại thành một phép gán luôn chạy.', `
Khi hàm gán đủ mọi thuộc tính, bạn không cần biết cell là mới hay cũ. Một cách nhớ là trong «show» chỉ có phép gán, không có câu «if» nào đứng một mình.`,
    swift({ title: 'Đề bài', run: '201 [-25%] mờ\n301 [-25%] mờ\n101 [-25%] mờ' })`
struct Room {
    let number: String
    var sale = 0
    var isFull = false
}
final class RoomCell {
    var title = "", badge = "", isDimmed = false

    func show(_ room: Room) {
        title = room.number
        if room.sale > 0 { badge = "-\(room.sale)%" }
        if room.isFull { isDimmed = true }
    }
    var text: String {
        "\(title) [\(badge)] \(isDimmed ? "mờ" : "rõ")"
    }
}
final class CellPool {
    private var idle: [RoomCell] = []
    func take() -> RoomCell { idle.popLast() ?? RoomCell() }
    func giveBack(_ cell: RoomCell) { idle.append(cell) }
}
let pool = CellPool()
let rooms = [
    Room(number: "201", sale: 25, isFull: true),
    Room(number: "301"), Room(number: "101")
]
for room in rooms {
    let cell = pool.take()
    cell.show(room)
    print(cell.text)
    pool.giveBack(cell)
}`,
    swift({ title: 'Lời giải', run: '201 [-25%] mờ\n301 [] rõ\n101 [] rõ' })`
struct Room {
    let number: String
    var sale = 0
    var isFull = false
}
final class RoomCell {
    var title = "", badge = "", isDimmed = false

    func show(_ room: Room) {
        title = room.number
        badge = room.sale > 0 ? "-\(room.sale)%" : ""
        isDimmed = room.isFull
    }
    var text: String {
        "\(title) [\(badge)] \(isDimmed ? "mờ" : "rõ")"
    }
}
final class CellPool {
    private var idle: [RoomCell] = []
    func take() -> RoomCell { idle.popLast() ?? RoomCell() }
    func giveBack(_ cell: RoomCell) { idle.append(cell) }
}
let pool = CellPool()
let rooms = [
    Room(number: "201", sale: 25, isFull: true),
    Room(number: "301"), Room(number: "101")
]
for room in rooms {
    let cell = pool.take()
    cell.show(room)
    print(cell.text)
    pool.giveBack(cell)
}`),
  ex('Thêm kênh nhắn tin bằng đúng một kiểu', [MID, 2], `
App đang có bốn class cho hai loại tin và hai kênh. Khách sạn cần thêm kênh nhắn tin SMS, chỉ nhận tối đa 20 ký tự. Bạn tách thành hai nhóm kiểu, rồi thêm kênh mới bằng **một** kiểu. Gửi thử qua SMS tin “Bớt 25% cuối tuần, tới hết tháng” để thấy nó bị cắt.`,
    'Loại tin chỉ biết tạo ra chữ. Kênh chỉ biết gửi chữ, kể cả việc cắt ngắn.', `
Giới hạn 20 ký tự là chuyện riêng của SMS, nên nó nằm trong «SMS» và loại tin nào cũng được cắt đúng. Theo cách cũ, bạn phải chép phép cắt đó vào từng class «…BySMS».`,
    swift({ title: 'Đề bài', run: 'đẩy: Mai nhận phòng 201\nemail: Bớt 25% cuối tuần' })`
class Notice { init() {}; func send() {} }
final class ReminderByPush: Notice {
    override func send() { print("đẩy: Mai nhận phòng 201") }
}
final class ReminderByEmail: Notice {
    override func send() { print("email: Mai nhận phòng 201") }
}
final class PromoByPush: Notice {
    override func send() { print("đẩy: Bớt 25% cuối tuần") }
}
final class PromoByEmail: Notice {
    override func send() { print("email: Bớt 25% cuối tuần") }
}
for notice in [ReminderByPush(), PromoByEmail()] as [Notice] {
    notice.send()
}`,
    swift({ title: 'Lời giải', run: 'đẩy: Mai nhận phòng 201\nemail: Bớt 25% cuối tuần\nsms: Mai nhận phòng 201\nsms: Bớt 25% cuối tuần, …' })`
protocol Message { var text: String { get } }
struct Reminder: Message {
    let room: String
    var text: String { "Mai nhận phòng \(room)" }
}
struct Promo: Message {
    var text = "Bớt 25% cuối tuần"
}

protocol Channel { func deliver(_ text: String) }
struct Push: Channel {
    func deliver(_ text: String) { print("đẩy:", text) }
}
struct Email: Channel {
    func deliver(_ text: String) { print("email:", text) }
}
struct SMS: Channel {  // kiểu duy nhất viết thêm
    let limit = 20
    func deliver(_ text: String) {
        let short = text.count > limit
            ? text.prefix(limit - 1) + "…" : text[...]
        print("sms:", short)
    }
}
func send(_ message: any Message, by channel: any Channel) {
    channel.deliver(message.text)
}
let reminder = Reminder(room: "201")
send(reminder, by: Push())
send(Promo(), by: Email())
send(reminder, by: SMS())
send(Promo(text: "Bớt 25% cuối tuần, tới hết tháng"), by: SMS())`),
  ex('Cho khách biết vì sao chưa được giảm giá', [HARD, 0], `
Màn hình chỉ báo “không được giảm”, nên khách cứ gọi tổng đài hỏi vì sao. Bạn thêm vào «Rule» một hàm «reason(for:)» trả về **lý do đầu tiên** làm đơn không đạt, hoặc «nil» nếu đơn được giảm.`,
    'Với «all», bạn hỏi lần lượt từng luật con và lấy lý do đầu tiên khác «nil». Luật «not» cần tự nói lý do của nó.', `
Cùng một cây mà giờ có hai cách đọc, một để tính đúng sai và một để giải thích. Bạn chỉ thêm một «extension», không đụng tới «allows». Đó cũng là điều Visitor ở chương 21 muốn làm được.`,
    swift({ title: 'Đề bài', run: 'không được giảm\nkhông được giảm\nđược giảm' })`
struct Order { let room: String; let nights: Int }

indirect enum Rule {
    case nights(atLeast: Int)
    case not(room: String)
    case all([Rule])

    func allows(_ order: Order) -> Bool {
        switch self {
        case .nights(let count): order.nights >= count
        case .not(let kind): order.room != kind
        case .all(let rules):
            rules.allSatisfy { $0.allows(order) }
        }
    }
}
let rule = Rule.all([.nights(atLeast: 3), .not(room: "suite")])
let orders = [
    Order(room: "double", nights: 1),
    Order(room: "suite", nights: 5),
    Order(room: "double", nights: 3)
]
for order in orders {
    print(rule.allows(order) ? "được giảm" : "không được giảm")
}`,
    swift({ title: 'Lời giải', run: 'cần ở từ 3 đêm, đơn này có 1\nphòng suite không được giảm\nđược giảm' })`
struct Order { let room: String; let nights: Int }

indirect enum Rule {
    case nights(atLeast: Int)
    case not(room: String)
    case all([Rule])

    func allows(_ order: Order) -> Bool {
        switch self {
        case .nights(let count): order.nights >= count
        case .not(let kind): order.room != kind
        case .all(let rules):
            rules.allSatisfy { $0.allows(order) }
        }
    }
}
extension Rule {
    func reason(for order: Order) -> String? {
        if allows(order) { return nil }
        switch self {
        case .nights(let count):
            return "cần ở từ \(count) đêm, "
                + "đơn này có \(order.nights)"
        case .not(let kind):
            return "phòng \(kind) không được giảm"
        case .all(let rules):
            for rule in rules {
                if let why = rule.reason(for: order) {
                    return why  // lý do đầu tiên là đủ
                }
            }
            return nil
        }
    }
}
let rule = Rule.all([.nights(atLeast: 3), .not(room: "suite")])
let orders = [
    Order(room: "double", nights: 1),
    Order(room: "suite", nights: 5),
    Order(room: "double", nights: 3)
]
for order in orders {
    print(rule.reason(for: order) ?? "được giảm")
}`)
]
});
