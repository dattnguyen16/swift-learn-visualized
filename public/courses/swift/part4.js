part('Viết code an toàn',
{
  id: 'chaining', name: 'Optional chaining và ép kiểu', sum: 'Gọi tiếp nếu có giá trị, và hỏi xem một object thật sự thuộc kiểu nào.',
  steps: [
    { t: 'Gọi qua nhiều lớp optional bằng ?.', s: '?.', g: 'm', d: [`
Để lấy số điện thoại của khách trong một đơn, bạn phải qua ba lần “có thể không có”: có đơn không, đơn có khách không, khách có để lại số không. Viết ba tầng «if let» lồng nhau chỉ để đọc một giá trị thì quá dài.

Với «a?.b», nếu «a» có giá trị thì bạn nhận được «b», còn nếu «a» là «nil» thì **cả biểu thức** cũng là «nil». Bạn nối bao nhiêu tầng cũng được, Swift sẽ dừng ở «nil» đầu tiên gặp phải.`, swift({ run: '4\nnil' })`
struct Customer { var phone: String? }
struct Order { var customer: Customer? }

var order: Order? = Order(customer: Customer(phone: "0901"))
print(order?.customer?.phone?.count ?? 0)

order?.customer = nil
print(order?.customer?.phone?.count as Any)`, `
- Kết quả luôn là optional, dù bản thân «count» là «Int». Có nối nhiều tầng thì cũng chỉ một lớp optional.
- Bạn cũng gán được qua «?.». Bên trong có giá trị thì phép gán xảy ra, không có thì Swift bỏ qua.

! Khi kết quả là «nil», bạn không biết chuỗi **đứt ở tầng nào**. Nếu cần báo đúng lý do cho người dùng, hãy mở từng tầng bằng «guard let».`],
      v: ['tabs', { title: 'order?.customer?.phone', tabs: [
        { name: 'đủ cả', s: { o: 1, c: 1, p: 1 }, n: 'Kết quả là số điện thoại, vẫn nằm trong optional.' },
        { name: 'không có số', s: { o: 1, c: 1, p: 0 }, n: 'Đi tới tận cuối mới gặp «nil».' },
        { name: 'không có khách', s: { o: 1, c: 0, p: 0 }, n: 'Swift dừng ở «customer» và không hỏi tới «phone» nữa.' },
        { name: 'không có đơn', s: { o: 0, c: 0, p: 0 }, n: 'Dừng ngay từ đầu mà không crash.' }] }] },
    { t: 'Kiểm tra và ép kiểu với is, as?, as!', s: 'Ép kiểu', g: 'm', d: [`
Một biến kiểu lớp cha có thể đang giữ object của lớp con. Trước khi dùng những phần chỉ lớp con mới có, bạn phải hỏi xem nó có đúng là lớp con đó không:

- «x is MilkTea» trả lời đúng hoặc sai.
- «x as? MilkTea» trả về optional, là «nil» nếu không đúng kiểu.
- «x as! MilkTea» khẳng định chắc chắn đúng, và chương trình crash nếu bạn nhầm.

Chiều ngược lại, từ lớp con lên lớp cha, thì lúc nào cũng được, nên chỉ cần viết «as».

Bạn đừng nghĩ «as» biến đổi giá trị. Nó chỉ hỏi xem giá trị này vốn có thuộc kiểu đó không. Vì vậy «35 as? String» ra «nil», còn muốn đổi số thành chuỗi thì phải viết «String(35)».

! Nếu thấy mình đang viết một dãy «as?» để phân loại, bạn nên dừng lại một chút. Thường thì một hàm «override» hoặc một protocol làm việc đó gọn hơn, và không bị sót khi có thêm loại mới.`],
      v: ['trace', { title: 'Tìm món có topping', code: swift({ run: 'Trà thường\nThêm trân châu', alt: 'Báo lỗi ở «init()». Thêm dòng «init() {}» vào lớp cha là chạy.' })`
class Drink {}
class MilkTea: Drink { let topping = "trân châu" }

let menu: [Drink] = [Drink(), MilkTea()]
for drink in menu {
    if let tea = drink as? MilkTea {
        print("Thêm \(tea.topping)")
    } else {
        print("Trà thường")
    }
}`, frames: [
        { l: [4], s: {}, n: 'Mảng ghi là «[Drink]», nhưng bên trong có hai loại object.' },
        { l: [5, 6], s: { i: 0, got: 'nil' }, n: 'Object đầu tiên chỉ là «Drink» nên ép không được.' },
        { l: [9], s: { i: 0, got: 'nil' }, o: 'Trà thường', n: 'Chạy «else».' },
        { l: [5, 6], s: { i: 1, got: 'MilkTea' }, n: 'Object sau đúng là «MilkTea».' },
        { l: [7], s: { i: 1, got: 'MilkTea' }, o: 'Thêm trân châu', n: 'Biến «tea» có kiểu «MilkTea» nên đọc được cả «topping».' }] }] },
    { t: 'Any chứa được mọi kiểu', s: 'Any', g: 'k', d: [`
«Any» chứa được mọi loại giá trị, còn «AnyObject» chứa object của mọi class. Nhưng một khi đã cất vào «Any» thì Swift không còn biết bên trong là gì để giúp bạn, và mỗi lần dùng bạn phải tự ép về kiểu cũ.

Bạn sẽ gặp nó ở vài thư viện cũ của Apple, chẳng hạn dữ liệu đi kèm một thông báo có kiểu «[AnyHashable: Any]».`, swift({ run: 'Số 3\nChữ Đào\nKhông rõ' })`
let things: [Any] = [3, "Đào", 2.5]
for thing in things {
    switch thing {
    case let n as Int: print("Số \(n)")
    case let s as String: print("Chữ \(s)")
    default: print("Không rõ")
    }
}`, `
! Khi thấy «Any» xuất hiện trong code của chính mình, bạn hãy nghĩ lại. Nếu đã biết trước các khả năng thì **enum** hợp hơn. Nếu các kiểu có chung một hành vi thì nên dùng **protocol**.`, book('optionalchaining', 'Optional Chaining', 'typecasting', 'Type Casting')],
      v: ['tabs', { title: 'Khớp theo kiểu', tabs: [
        { name: '3', s: { v: '3', c: 'as Int' }, n: '«n» là «Int» thật sự, cộng trừ được.' },
        { name: '"Đào"', s: { v: '"Đào"', c: 'as String' }, n: '«s» là «String».' },
        { name: '2.5', s: { v: '2.5', c: 'default' }, n: 'Giá trị này là «Double», không có case nào nhận.' }] }] }],
  quiz: [
    { q: '«name» là «String?». «name?.count» có kiểu gì?', a: ['Int', 'Int?', 'Int??'], c: 1, w: '«name» có thể là «nil», nên kết quả cũng có thể là «nil».' },
    { q: 'Muốn thử ép kiểu mà không sợ crash?', a: ['as!', 'as?', 'as'], c: 1, w: 'Nếu không đúng kiểu, bạn chỉ nhận về «nil».' },
    { q: '«order?.price = 40» khi «order» là «nil» thì sao?', a: ['Crash', 'Tạo đơn mới', 'Không làm gì'], c: 2, w: 'Khi «order» là «nil», phép gán đơn giản là bị bỏ qua.' },
    { q: '«let x: Any = "35"». «x as? Int» ra gì?', a: ['35', 'nil', 'Crash'], c: 1, w: 'Bên trong đang là một chuỗi, mà «as?» không đổi chuỗi thành số. Bạn phải lấy ra «String» trước rồi dùng «Int(...)».' }]
},
{
  id: 'loi', name: 'Xử lý lỗi', sum: 'Ném lỗi, bắt lỗi, viết câu báo lỗi cho người dùng, và khi nào nên dừng hẳn chương trình.',
  steps: [
    { t: 'Ném và bắt lỗi với throw, try, catch', s: 'throws', g: 'k', d: [`
Khi một hàm không làm được việc của nó, nơi gọi phải được biết. Nếu hàm trả về «-1» hay «false» thì người gọi rất dễ quên kiểm tra, mà có kiểm tra cũng không biết vì sao thất bại. Swift tách hẳn thành hai đường: làm xong thì «return», không làm được thì «throw».

Lỗi là giá trị của một kiểu có ghi «: Error», thường là enum. Hàm nào có thể thất bại thì phải ghi «throws», và nơi gọi **bắt buộc** viết «try». Vì vậy chỉ cần lướt mắt qua đoạn code, bạn đã biết dòng nào có thể gây lỗi.

Điểm này khác với exception trong Java hay Python. Ở đó, lỗi có thể bay xuyên qua những hàm không hề hay biết. Trong Swift, hàm nào để lỗi đi qua cũng phải ghi «throws» ra.`],
      v: ['trace', { title: 'Bán hai lần, còn một ly', code: swift({ run: 'Bán: 35\nHết Đào' })`
enum ShopError: Error {
    case soldOut(String)
}
var stock = 1
func sell(_ name: String, left: Int) throws -> Int {
    guard left > 0 else { throw ShopError.soldOut(name) }
    return 35
}
do {
    print("Bán:", try sell("Đào", left: stock))
    stock -= 1
    print("Bán:", try sell("Đào", left: stock))
    print("Không tới dòng này")
} catch ShopError.soldOut(let name) {
    print("Hết", name)
}`, frames: [
        { l: [10], s: { at: 'lần 1' }, n: 'Vào khối «do» và gọi một hàm có thể lỗi.' },
        { l: [6, 7, 10], s: { at: 'lần 1', r: '35' }, o: 'Bán: 35', n: 'Còn hàng nên hàm trả về bình thường.' },
        { l: [11, 12], s: { at: 'lần 2' }, n: 'Hết hàng, gọi lần nữa.' },
        { l: [6], s: { at: 'lần 2', r: 'throw' }, n: '«throw» thoát khỏi hàm ngay và không trả về gì.' },
        { l: [14, 15], s: { at: 'lần 2', r: 'throw', e: 'soldOut' }, o: 'Hết Đào', n: 'Phần còn lại của «do» bị bỏ qua. «catch» khớp mẫu giống như «switch».' }] }] },
    { t: 'Khi nào dùng try, try? hay try!', s: 'Ba cách gọi', g: 'm', d: [`
Có ba cách gọi một hàm «throws»:

- «try» chuyển lỗi cho «catch», hoặc cho hàm bên ngoài nếu hàm đó cũng «throws».
- «try?» biến lỗi thành «nil», tiện khi bạn không cần biết lý do.
- «try!» khẳng định hàm sẽ không lỗi. Nếu có lỗi thật thì chương trình crash.`, swift({ run: 'nil\n0' })`
struct Closed: Error {}
func open(_ hour: Int) throws -> Int {
    guard hour > 7 else { throw Closed() }
    return hour
}
print((try? open(6)) as Any)
print((try? open(6)) ?? 0)`, `
Hàm nào chỉ chuyển lỗi đi tiếp thì không cần «do-catch», bạn ghi «throws» ở khai báo rồi gọi bằng «try» là được. Những hàm nhận closure như «map» cũng vậy. Closure ném lỗi thì «map» ném tiếp lỗi đó ra ngoài, nên bạn viết «try orders.map { try sell($0) }».

! «try?» làm mất lý do của lỗi. Không đọc được ảnh nền thì dùng «try?» cũng hợp lý. Nhưng nếu lưu đơn hàng mà cũng dùng «try?» thì khi lưu hỏng, đơn sẽ mất mà không ai hay biết.`],
      v: ['tabs', { title: 'Cùng một hàm, ba cách gọi', tabs: [
        { name: 'try? tốt', s: { ok: 1, how: 'try?', r: 'Optional(35)' }, n: 'Kết quả nằm trong optional.' },
        { name: 'try? lỗi', s: { ok: 0, how: 'try?', r: 'nil' }, n: 'Bạn không còn biết lỗi là gì nữa.' },
        { name: 'try! lỗi', s: { ok: 0, how: 'try!', r: 'crash' }, n: 'Chương trình dừng.' },
        { name: 'try lỗi', s: { ok: 0, how: 'do-catch', r: 'soldOut' }, n: 'Bạn biết chính xác lỗi nào để báo cho khách.' }] }] },
    { t: 'Viết câu báo lỗi cho người dùng đọc', s: 'LocalizedError', g: 'm', d: [`
Bạn bắt được lỗi rồi hiện «error.localizedDescription» lên màn hình, và khách đọc thấy “The operation couldn’t be completed. (TraSua.ShopError error 0.)”. Khách không hiểu câu đó nói gì, mà Swift thì cũng không thể tự nghĩ ra lời báo cho kiểu lỗi của bạn.

Muốn có một câu dễ hiểu, bạn ghi «LocalizedError» thay cho «Error», rồi viết property «errorDescription» trả về câu cần hiện:`, swift({ run: 'Món Đào vừa hết' })`
import Foundation

enum ShopError: LocalizedError {
    case soldOut(String), closed

    var errorDescription: String? {
        switch self {
        case .soldOut(let name): "Món \(name) vừa hết"
        case .closed: "Tiệm đã đóng cửa"
        }
    }
}
let error: Error = ShopError.soldOut("Đào")
print(error.localizedDescription)`, `
Nơi bắt lỗi không cần biết đó là lỗi gì. Lỗi mạng hay lỗi đọc tệp của Apple cũng có sẵn «localizedDescription», nên chỉ một dòng code là hiện được mọi loại lỗi.

~ Trong bếp thì ghi “hết đào, mã kho 12”, còn ra quầy thì nhân viên nói “Món này vừa hết, bạn đổi món khác nhé”. Cùng một chuyện, nhưng hai người nghe cần hai câu khác nhau.

! Khi ghi log để tự tìm lỗi, bạn hãy in thẳng «error» chứ đừng in «localizedDescription». Câu viết cho khách không cho biết đó là case nào và mang theo dữ liệu gì.`],
      v: ['tabs', { title: 'Cùng một lỗi, in ra ba cách', tabs: [
        { name: 'chỉ ghi Error', s: { k: ': Error', l: ['The operation', 'couldn’t be', 'completed…'] }, n: '«localizedDescription» chỉ đưa ra được một câu chung chung kèm số thứ tự của case.' },
        { name: 'ghi LocalizedError', s: { k: ': LocalizedError', l: ['Món Đào', 'vừa hết'] }, n: '«localizedDescription» lấy câu bạn viết trong «errorDescription».' },
        { name: 'print(error)', s: { k: 'print(error)', l: ['soldOut("Đào")'] }, n: 'In đúng case và dữ liệu đi kèm. Câu này dành cho bạn, không dành cho khách.' }] }] },
    { t: 'Ghi rõ loại lỗi hàm có thể ném', s: 'Typed throws', g: 'm', d: [`
Khi chỉ ghi «throws», hàm có thể ném bất kỳ loại lỗi nào, nên «catch» phải có một nhánh chung ở cuối. Từ Swift 6, bạn ghi được cả kiểu của lỗi, ví dụ «throws(ShopError)». Khi đó «catch» biết chắc «error» thuộc kiểu nào, và «switch» trên nó xét đủ được mọi trường hợp.`, swift({ run: 'Chưa mở cửa' })`
enum ShopError: Error { case closed, soldOut }

func sell(at hour: Int) throws(ShopError) -> Int {
    if hour < 8 { throw .closed }
    return 35
}
do {
    print(try sell(at: 6))
} catch {
    switch error {   // error là ShopError
    case .closed: print("Chưa mở cửa")
    case .soldOut: print("Hết hàng")
    }
}`, `
! Dù vậy, đa số hàm vẫn nên dùng «throws» bình thường, để sau này thêm loại lỗi mới không làm hỏng code của người gọi. Ghi rõ kiểu lỗi chỉ hợp với code nội bộ trong một module, nơi các loại lỗi đã ổn định.`],
      v: ['tabs', { title: 'Trong catch, error thuộc kiểu nào?', tabs: [
        { name: 'throws', s: { k: 'throws', r: 'any Error' }, n: 'Có thể là bất kỳ lỗi nào, nên «switch» hay «catch» phải có nhánh chung ở cuối.' },
        { name: 'throws(ShopError)', s: { k: 'throws(ShopError)', r: 'ShopError' }, n: 'Swift biết chắc kiểu của lỗi. Quên một case thì bạn được nhắc ngay lúc biên dịch.' },
        { name: 'không ghi throws', s: { k: '-> Int', r: '' }, n: 'Hàm không ném lỗi, nên khi gọi không cần «try» mà cũng không có gì để bắt.' }] }] },
    { t: 'Cất kết quả hoặc lỗi lại bằng Result', s: 'Result', g: 'm', d: [`
Quầy phải làm mười món trong một đơn, và món thứ ba hết hàng. Nếu để lỗi ném ra, vòng lặp dừng luôn ở đó và bảy món sau không ai làm. Nếu dùng «try?» thì làm được hết, nhưng về sau không biết món nào hỏng vì lý do gì. Bạn cần **cất lại** kết quả của từng món, kể cả khi kết quả đó là một lỗi.

«Result» là một enum có sẵn với hai case. Case «.success» mang theo giá trị, còn case «.failure» mang theo lỗi. Bạn bọc lời gọi vào «Result { try … }» thì lỗi không ném ra nữa mà nằm gọn trong case «.failure».

Muốn mở ra trở lại, bạn viết «try result.get()», và nếu bên trong là lỗi thì nó ném ra đúng lỗi đó.

Trước khi có «async/await», các hàm chạy ngầm trả kết quả qua một closure kiểu «(Result<Data, Error>) -> Void», nên trong nhiều thư viện bạn vẫn còn gặp «Result». Với code mới viết, đa số trường hợp chỉ cần «throws» là đủ.`],
      v: ['trace', { title: 'Làm hai món, một món hết hàng', code: swift({ run: 'Lỗi: soldOut("Đào")\nBán 35' })`
enum ShopError: Error { case soldOut(String) }

func sell(_ name: String, left: Int) throws -> Int {
    guard left > 0 else { throw ShopError.soldOut(name) }
    return 35
}
let stock = [("Đào", 0), ("Olong", 2)]
let results = stock.map { name, left in
    Result { try sell(name, left: left) }
}
for result in results {
    switch result {
    case .success(let price): print("Bán", price)
    case .failure(let error): print("Lỗi:", error)
    }
}`, frames: [
        { l: [8, 9, 4], s: { at: 'Đào', r: ['failure'] }, n: '«sell» ném lỗi vì hết đào. «Result» giữ lỗi đó lại nên «map» vẫn chạy tiếp.' },
        { l: [9, 5], s: { at: 'Olong', r: ['failure', 'success'] }, n: 'Món thứ hai làm được. Mảng giờ có đủ kết quả của cả hai món.' },
        { l: [11, 12, 14], s: { at: 'Đào', r: ['failure', 'success'] }, o: 'Lỗi: soldOut("Đào")', n: 'Lúc này mới lấy từng kết quả ra xem. Món đầu là lỗi, và vẫn còn nguyên lý do.' },
        { l: [11, 12, 13], s: { at: 'Olong', r: ['failure', 'success'] }, o: 'Bán 35', n: 'Món sau là giá trị.' }] }] },
    { t: 'Dừng chương trình khi hàm bị gọi sai', s: 'precondition', g: 'm', d: [`
«throws» dành cho những chuyện vẫn xảy ra dù code của bạn đúng, như hết hàng hay mất mạng. Còn nếu có nơi nào gọi «pour(0)» thì đó là lỗi của người viết code, và không người dùng nào sửa giúp được. Khi đó, dừng ngay tại dòng sai sẽ dễ tìm lỗi hơn nhiều so với chạy tiếp bằng dữ liệu hỏng.`, swift({ crash: 'Precondition failed: Phải rót ít nhất 1 ly' })`
func pour(_ cups: Int) {
    precondition(cups > 0, "Phải rót ít nhất 1 ly")
    print("Rót", cups)
}
pour(0)`, `
Swift có ba hàm làm việc này, khác nhau ở cách chúng chạy trong bản phát hành cho người dùng:`,
`<div>${table('Hàm|Chạy thế nào, hợp với việc gì', [['«assert»', 'Chỉ kiểm tra khi bạn chạy thử, còn bản phát hành thì bỏ qua. Hợp với những phép kiểm tra tốn thời gian.'], ['«precondition»', 'Bản phát hành cũng kiểm tra. Hợp với điều mà nếu sai thì chạy tiếp sẽ làm hỏng dữ liệu.'], ['«fatalError»', 'Không kiểm tra gì mà dừng luôn. Bạn đặt nó ở nhánh code không bao giờ được chạy tới.']])}</div>`, `
! Đừng dùng ba hàm này cho dữ liệu người dùng gõ vào hay dữ liệu tải từ mạng. Dữ liệu đó sai lúc nào cũng được, và app không nên crash chỉ vì khách gõ nhầm.`, book('errorhandling', 'Error Handling', 'thebasics#Assertions-and-Preconditions', 'Assertions and Preconditions')],
      v: ['decide', { title: 'Optional, throws hay dừng chương trình?', nodes: {
        start: { q: 'Chỉ có một lý do thất bại và ai cũng hiểu?', y: 'opt', n: 'b' }, opt: { r: 'Trả về optional', d: 'Ví dụ «Int("ba")», hoặc tìm trong mảng mà không thấy.' },
        b: { q: 'Thất bại nghĩa là người viết code đã gọi sai?', y: 'pre', n: 'thr' }, pre: { r: 'precondition', d: '«precondition(cups > 0)» dừng chương trình ngay để bạn đi sửa code.' }, thr: { r: 'throws', d: 'Nơi gọi biết lý do và tự quyết định phải làm gì.' } } }] }],
  quiz: [
    { q: 'Dòng 2 trong «do» ném lỗi. Dòng 3 có chạy không?', a: ['Không, nhảy thẳng tới «catch»', 'Có, chạy xong rồi mới tới «catch»', 'Có, miễn là dòng 3 không cần «try»'], c: 0, w: 'Nếu có việc phải dọn dẹp dù lỗi hay không, bạn đặt nó trong «defer».' },
    { q: '«try?» trả về gì khi hàm ném lỗi?', a: ['Chính lỗi đó', 'nil', '0'], c: 1, w: 'Bạn không còn biết lỗi gì đã xảy ra, nên chỉ dùng khi lý do không quan trọng.' },
    { q: 'Hàm A gọi hàm B có «throws» mà không muốn tự bắt. A cần gì?', a: ['Ghi «throws» và gọi B bằng «try»', 'Gọi B bằng «try!» để lỗi tự đi lên', 'Không cần gì, lỗi tự đi lên nơi gọi A'], c: 0, w: 'Khi đó lỗi được chuyển tiếp lên nơi đã gọi A.' },
    { q: 'Khách bấm Thanh toán. Hàm «pay()» có thể ném “hết tiền” hoặc “mất mạng”. Gọi bằng gì?', a: ['«do-catch», báo cho khách đúng lý do', '«try?», nếu ra «nil» thì báo là thất bại', '«try!», vì đã bấm thanh toán thì phải xong'], c: 0, w: 'Hai lý do này cần hai cách xử lý: hết tiền thì mời khách đổi thẻ, mất mạng thì mời thử lại. Dùng «try?» thì cả hai đều thành «nil» và bạn không phân biệt được.' },
    { q: 'App hiện “The operation couldn’t be completed. (TraSua.PayError error 1.)” cho khách. Bạn sửa ở đâu?', a: ['Cho «PayError» tuân theo «LocalizedError»', 'Đổi «try» thành «try?» ở nơi gọi hàm', 'In thẳng «error» thay cho «localizedDescription»'], c: 0, w: 'Kiểu lỗi chưa tự viết «errorDescription» thì Swift dùng câu mặc định kia, với số 1 là thứ tự của case trong enum, đếm từ 0. Còn in thẳng «error» thì ra một câu chỉ lập trình viên đọc được.' }]
},
{
  id: 'arc', name: 'ARC và rò rỉ bộ nhớ', sum: 'Khi nào một object bị huỷ, và vì sao có object không bao giờ bị huỷ.',
  steps: [
    { t: 'Object bị huỷ khi không còn ai giữ', s: 'Số đếm', g: 'c', d: [`
Object nằm trong bộ nhớ thì phải có lúc được dọn đi. Dọn sớm quá thì có nơi còn đang dùng, dọn trễ quá thì tốn bộ nhớ. Thời điểm hợp lý nhất là ngay khi **không còn ai dùng nó nữa**.

Để biết lúc đó, Swift gắn cho mỗi object của class một **số đếm**, ghi lại có bao nhiêu nơi đang giữ nó. Khi nơi cuối cùng buông ra, số đếm về 0 và object bị huỷ **ngay lập tức**. Cơ chế này tên là **ARC**, và bạn không phải tự giải phóng bộ nhớ.

Nếu có việc phải làm đúng lúc object bị huỷ, chẳng hạn đóng một tệp đang mở, bạn viết việc đó trong «deinit». Swift tự gọi nó, còn bạn thì không gọi được. Khi học, «deinit» với một dòng «print» là cách dễ nhất để thấy object mất đi lúc nào.

~ Đèn trong phòng kho sáng khi còn người ở trong, và người cuối cùng bước ra thì đèn tắt.

Java hay JavaScript dùng bộ dọn rác, vốn chạy vào lúc nào là tuỳ nó. Với ARC, bạn đoán được lúc object mất đi, vì đó là lúc nơi giữ cuối cùng buông ra. Riêng biến nằm trong một hàm có thể được buông ngay sau **lần dùng cuối**, không đợi tới dấu ngoặc đóng.

Struct và enum thì mỗi nơi có một bản riêng, nên không cần đếm xem còn ai giữ.`],
      v: ['trace', { title: 'Một thẻ, hai người giữ', code: swift({ run: 'Bỏ a\nBỏ b\nHuỷ thẻ' })`
class Member {
    deinit { print("Huỷ thẻ") }
}
var a: Member? = Member()
var b = a
print("Bỏ a")
a = nil
print("Bỏ b")
b = nil`, frames: [
        { l: [4], s: { a: 1, n: 1 }, n: '«a» đang giữ object nên số đếm là 1.' },
        { l: [5], s: { a: 1, b: 1, n: 2 }, n: 'Thêm «b» cùng giữ thì số đếm là 2.' },
        { l: [6, 7], s: { b: 1, n: 1 }, o: 'Bỏ a', n: '«a» buông ra, số đếm còn 1. Object vẫn sống.' },
        { l: [8, 9, 2], s: { n: 0 }, o: 'Bỏ b\nHuỷ thẻ', n: 'Số đếm về 0, object bị huỷ ngay và «deinit» chạy.' }] }] },
    { t: 'Hai object giữ nhau gây rò rỉ bộ nhớ', s: 'Vòng giữ nhau', g: 'v', d: [`
Giả sử khách giữ một thẻ, còn thẻ lại giữ ngược về khách. Khi bên ngoài buông cả hai ra, mỗi object vẫn còn được object kia giữ, nên số đếm không bao giờ về 0. Tình huống này gọi là **retain cycle**, một dạng rò rỉ bộ nhớ (memory leak).

~ Hai người cùng giữ cửa và nhường nhau đi trước. Không ai chịu đi, nên cánh cửa cứ mở mãi.

Lỗi này rất **im lặng**. App không crash, cũng không báo gì, chỉ có bộ nhớ tăng dần khi dùng lâu. Muốn tìm nhanh, bạn thêm «deinit» có một dòng «print» vào class, đóng màn hình lại rồi xem dòng đó có hiện ra không. Nếu không hiện, nút **Debug Memory Graph** của Xcode sẽ vẽ ra object nào đang giữ object nào.`],
      v: ['trace', { title: 'Không ai bị huỷ', code: swift({ run: 'Xong' })`
class Customer {
    var card: Card?
    deinit { print("Huỷ khách") }
}
class Card {
    var owner: Customer?
    deinit { print("Huỷ thẻ") }
}
var an: Customer? = Customer()
var card: Card? = Card()
an?.card = card
card?.owner = an
an = nil
card = nil
print("Xong")`, frames: [
        { l: [9, 10], s: { x: 1, y: 1, cn: 1, kn: 1 }, n: 'Có hai object, mỗi object được một biến giữ.' },
        { l: [11, 12], s: { x: 1, y: 1, cn: 2, kn: 2, link: 1 }, n: 'Khi nối hai chiều, mỗi object được đếm thành 2.' },
        { l: [13, 14], s: { cn: 1, kn: 1, link: 1 }, n: 'Bên ngoài buông ra, nhưng mỗi object vẫn còn số đếm là 1.' },
        { l: [15], s: { cn: 1, kn: 1, link: 1, leak: 1 }, o: 'Xong', n: 'Không có dòng “Huỷ” nào được in ra. Hai object kẹt lại mãi trong bộ nhớ.' }] }] },
    { t: 'Phá vòng giữ nhau bằng weak', s: 'weak', g: 'm', d: [`
Để phá vòng giữ nhau, bạn chỉ cần cho **một chiều** không được tính vào số đếm, bằng cách ghi «weak» trước biến ở chiều đó.

Biến «weak» trỏ tới object nhưng không giữ object lại. Khi object bị huỷ, biến **tự chuyển thành «nil»**, vì vậy nó luôn là optional và mỗi lần dùng bạn phải tính tới trường hợp object không còn nữa.

Chọn chiều nào thì tuỳ **bên nào sở hữu bên nào**. Khách sở hữu thẻ, nên khách giữ chặt thẻ, còn thẻ chỉ trỏ về khách bằng «weak». Trong giao diện cũng vậy, màn hình sở hữu các nút trên đó, nên nút nào cần trỏ về màn hình thì dùng «weak».

! Đừng đặt «weak» ở cả hai chiều. Khi đó không bên nào giữ bên nào, và object nào không được một biến khác giữ thì vừa tạo ra đã bị huỷ.`],
      v: ['trace', { title: 'Thẻ trỏ về khách bằng weak', code: swift({ run: 'Huỷ khách\nKhông có chủ\nHuỷ thẻ' })`
class Customer {
    var card: Card?
    deinit { print("Huỷ khách") }
}
class Card {
    weak var owner: Customer?
    deinit { print("Huỷ thẻ") }
}
var an: Customer? = Customer()
var card: Card? = Card()
an?.card = card
card?.owner = an
an = nil
print(card?.owner == nil ? "Không có chủ" : "Còn chủ")
card = nil`, frames: [
        { l: [9, 10], s: { x: 1, y: 1, cn: 1, kn: 1, weak: 1 }, n: 'Hai object, mỗi object được một biến giữ, giống hệt ví dụ trước.' },
        { l: [11, 12], s: { x: 1, y: 1, cn: 1, kn: 2, link: 1, weak: 1 }, n: 'Thẻ trỏ về khách bằng «weak», nên khách vẫn đếm là 1.' },
        { l: [13, 3], s: { y: 1, cn: 0, kn: 1, weak: 1 }, o: 'Huỷ khách', n: 'Số đếm của khách về 0 nên khách bị huỷ, và khách cũng không còn giữ thẻ nữa.' },
        { l: [14], s: { y: 1, cn: 0, kn: 1, weak: 1 }, o: 'Không có chủ', n: '«owner» tự thành «nil».' },
        { l: [15, 7], s: { cn: 0, kn: 0, weak: 1 }, o: 'Huỷ thẻ', n: 'Thẻ cũng được huỷ theo, không còn gì sót lại.' }] }] },
    { t: 'Dùng unowned khi bên kia sống lâu hơn', s: 'unowned', g: 'm', d: [`
Có những object không bao giờ tồn tại một mình, chẳng hạn một tấm thẻ thành viên lúc nào cũng phải có chủ. Nếu ghi «weak var owner: Customer?» thì nơi nào đọc «owner» cũng phải mở optional, chỉ để lo cho một trường hợp không thể xảy ra.

«unowned» cũng không tính vào số đếm, nhưng **không phải optional**. Bạn dùng nó khi biết chắc object bên kia sống lâu ít nhất bằng object bên này:`, swift({ run: 'An\nHuỷ khách\nHuỷ thẻ' })`
class Customer {
    let name: String
    var card: Card?
    init(name: String) { self.name = name }
    deinit { print("Huỷ khách") }
}
class Card {
    unowned let owner: Customer
    init(owner: Customer) { self.owner = owner }
    deinit { print("Huỷ thẻ") }
}
var an: Customer? = Customer(name: "An")
if let an { an.card = Card(owner: an) }
print(an?.card?.owner.name ?? "")
an = nil`, `
! Nếu bạn đoán sai và object kia bị huỷ trước, lần đọc «owner» tiếp theo sẽ làm chương trình **crash** với câu «Attempted to read an unowned reference». Khi còn phân vân, bạn cứ chọn «weak».`],
      v: ['sorter', { title: 'Chiều này nên dùng gì?', ask: 'Bạn chọn unowned hay weak?', yes: 'unowned', no: 'weak', items: [
        { txt: 'Thẻ thành viên trỏ về khách. Thẻ được tạo ra từ một khách, và khách mất thì thẻ cũng mất.', yes: true, why: 'Thẻ không thể sống lâu hơn khách, nên lúc nào đọc «owner» cũng có khách.' },
        { txt: 'Hàm tải ảnh trỏ về màn hình đã gọi nó. Khách có thể đóng màn hình trước khi ảnh về.', yes: false, why: 'Màn hình có thể mất trước. Dùng «weak» thì ảnh về chỉ việc bỏ qua, dùng «unowned» thì app crash.' },
        { txt: 'Một dòng trong đơn hàng trỏ về đơn chứa nó. Đơn bị huỷ thì mọi dòng cũng bị huỷ theo.', yes: true, why: 'Dòng nằm trong đơn nên không bao giờ sống lâu hơn đơn.' },
        { txt: 'Nhân viên trỏ về tiệm đang làm. Tiệm đóng cửa thì nhân viên vẫn còn đó.', yes: false, why: 'Tiệm mất trước nhân viên, nên «shop» phải có lúc là «nil».' }] }] },
    { t: 'Closure giữ self cũng gây rò rỉ', s: '[weak self]', g: 'v', d: [`
Một object giữ closure trong property của nó, còn closure lại dùng «self» nên giữ ngược về object. Vậy là thành một vòng, và cách phá vòng là thêm capture list «[weak self]».

Không phải closure nào cũng cần làm vậy. Closure dùng xong bỏ ngay, như trong «map» hay «filter», thì **không** cần «[weak self]». Bạn chỉ phải để ý khi closure được cất lại.

Với closure dài, bạn nên mở đầu bằng «guard let self else { return }». Nếu object đã bị huỷ thì closure dừng tại đó, còn không thì bạn dùng «self» như bình thường cho tới cuối.`, book('automaticreferencecounting', 'Automatic Reference Counting', 'deinitialization', 'Deinitialization')],
      v: ['trace', { title: 'Có và không có weak', code: swift({ run: 'Bỏ tiệm 1\nBỏ tiệm 2\nHuỷ Nắng' })`
class Shop {
    let name: String
    var onReady: (() -> Void)?
    init(name: String) { self.name = name }
    deinit { print("Huỷ \(name)") }
    func keep() { onReady = { print(self.name) } }
    func keepWeak() {
        onReady = { [weak self] in print(self?.name ?? "") }
    }
}
var one: Shop? = Shop(name: "Mây")
one?.keep()
print("Bỏ tiệm 1")
one = nil
var two: Shop? = Shop(name: "Nắng")
two?.keepWeak()
print("Bỏ tiệm 2")
two = nil`, frames: [
        { l: [11, 12, 6], s: { n: 2, f: 'giữ self' }, n: 'Closure giữ «self» nên số đếm là 2, gồm biến «one» và closure.' },
        { l: [13, 14], s: { n: 1, f: 'giữ self', leak: 1 }, o: 'Bỏ tiệm 1', n: 'Biến «one» đã buông nhưng closure vẫn giữ, nên object không bao giờ bị huỷ.' },
        { l: [15, 16, 8], s: { n: 1, f: 'weak self' }, n: 'Lần này closure không được tính vào số đếm.' },
        { l: [17, 18, 5], s: { n: 0, free: 1 }, o: 'Bỏ tiệm 2\nHuỷ Nắng', n: 'Buông là huỷ ngay.' }] }] }],
  quiz: [
    { q: 'Struct bình thường có «deinit» và số đếm không?', a: ['Có', 'Không', 'Chỉ khi có property class'], c: 1, w: 'Mỗi nơi có một bản riêng của struct nên không cần đếm xem còn ai giữ.' },
    { q: 'Vì sao «weak var» phải là optional?', a: ['Vì nó tự thành «nil» khi object bị huỷ', 'Vì optional thì không bị tính vào số đếm', 'Vì optional đọc nhanh hơn biến bình thường'], c: 0, w: 'Swift tự đổi nó thành «nil», bạn không phải viết dòng nào. Từ Swift 6.3 còn có «weak let», dùng khi bạn không muốn ai gán nó sang object khác.' },
    { q: '«prices.map { self.tax($0) }» có cần «[weak self]» không?', a: ['Không, vì closure dùng xong là bỏ', 'Có, vì closure nào dùng «self» cũng cần', 'Có, vì «map» cất closure lại để dùng sau'], c: 0, w: 'Closure không được cất lại ở đâu nên không thể tạo thành vòng.' },
    { q: 'Màn hình đã đóng mà dòng «print» trong «deinit» không hiện. Nghi gì trước?', a: ['Có vòng giữ nhau, hay gặp nhất là qua closure', 'Swift chưa tới lượt dọn, đợi thêm một lúc là hiện', '«deinit» chỉ chạy lúc người dùng thoát hẳn app'], c: 0, w: 'ARC huỷ object ngay khi số đếm về 0, nên không có chuyện “chưa dọn tới”. Object chưa bị huỷ nghĩa là vẫn còn ai đó giữ nó.' },
    { q: 'Closure tải ảnh ghi «[unowned self]». Khách đóng màn hình rồi ảnh mới về. Chuyện gì xảy ra?', a: ['Closure bỏ qua, không làm gì', 'App crash', 'Màn hình tự mở lại'], c: 1, w: 'Màn hình đã bị huỷ nên «self» trỏ vào một object không còn nữa. Đổi sang «[weak self]» kèm «guard let self else { return }» thì closure chỉ việc dừng lại.' }]
},
{
  id: 'bo-nho', name: 'Memory safety', sum: 'Vì sao Swift không cho hai nơi cùng sửa một biến, và cách xử lý khi gặp lỗi này.',
  steps: [
    { t: 'Biến đang sửa thì nơi khác không được dùng', s: 'Độc quyền', g: 'v', d: [`
~ Khi một người đang rót dở từ một bình trà, người khác không được đổ thêm vào hay rót ra từ chính bình đó. Nếu cả hai cùng làm thì chẳng ai biết cuối cùng trong bình còn bao nhiêu.

Swift cũng giữ nguyên tắc ấy. Khi một biến đang được sửa qua «inout» hay «mutating», không nơi nào khác được đọc hoặc sửa nó. Nếu cho phép, kết quả sẽ phụ thuộc vào thứ tự của từng bước nhỏ bên trong hàm và gần như không đoán trước được.

Phần lớn trường hợp bị bắt ngay lúc biên dịch:`, swift({ bad: 'not allowed to alias' })`
func pour(_ from: inout Int, _ to: inout Int) {
    to += from
    from = 0
}
var jar = 5
pour(&jar, &jar)   // cùng một bình`, `
Những trường hợp trình biên dịch không nhìn ra thì bị bắt lúc chạy, và chương trình dừng lại:`, swift({ title: 'Đọc trong lúc đang sửa', crash: 'Simultaneous accesses' })`
class Jar {
    var tea = 5
    func add(to amount: inout Int) {
        amount += tea  // tea đang bị giữ để sửa
    }
}
let jar = Jar()
jar.add(to: &jar.tea)`, `
Cả hai ví dụ trên đều chỉ có **một** luồng. Chuyện nhiều luồng cùng sửa một biến thì khác, bạn sẽ gặp trong khoá Swift Concurrency.`] },
    { t: 'Chép giá trị ra trước rồi mới sửa', s: 'Cách tránh', g: 'm', d: [`
Hầu như lúc nào bạn cũng sửa được bằng cách **chép giá trị ra trước**, rồi mới bắt đầu sửa:`, swift({ run: '10' })`
class Jar {
    var tea = 5
    func add(_ extra: Int, to amount: inout Int) {
        amount += extra
    }
}
let jar = Jar()
let current = jar.tea   // đọc xong trước
jar.add(current, to: &jar.tea)
print(jar.tea)`, `
Có một ngoại lệ: hai property khác nhau của một struct nằm trong biến **cục bộ** thì được sửa cùng lúc, vì Swift chứng minh được chúng không chồng lên nhau.

Còn «cups[0]» và «cups[1]» thì không được, dù rõ ràng là hai ô khác nhau. Array là một struct, nên sửa một ô cũng là gọi «mutating» trên **cả mảng**.`, book('memorysafety', 'Memory Safety')],
      v: ['sorter', { title: 'Có chồng lên nhau không?', ask: 'Swift có cho phép không?', yes: 'Cho', no: 'Không', items: [
        { txt: '«swap(&a, &b)» với «a» và «b» là hai biến khác nhau.', yes: true, why: 'Hai biến nằm ở hai vùng nhớ khác nhau.' },
        { txt: '«swap(&a, &a)»', yes: false, why: 'Một biến bị sửa hai lần cùng lúc.' },
        { code: swift({ solo: 1, run: '3 2' })`
func fix() {
    var cup = (tea: 2, milk: 3)
    swap(&cup.tea, &cup.milk)
    print(cup.tea, cup.milk)
}
fix()`, yes: true, why: 'Hai property khác nhau của một biến cục bộ.' },
        { code: swift({ solo: 1, bad: 'overlapping accesses' })`
var cups = [1, 2]
swap(&cups[0], &cups[1])`, yes: false, why: 'Swift coi đây là sửa cả mảng hai lần. Bạn dùng «cups.swapAt(0, 1)» thay vào.' }] }] }],
  quiz: [
    { q: 'Vì sao «swap(&menu[0], &menu[1])» bị từ chối?', a: ['Vì hai phần tử khác kiểu', 'Vì mỗi lần là sửa trên cả mảng', 'Vì mảng là let'], c: 1, w: 'Muốn đổi chỗ hai phần tử, bạn dùng «swapAt» có sẵn của Array.' },
    { q: 'Gặp lỗi overlapping accesses, thử gì trước?', a: ['Chép giá trị ra một hằng rồi dùng hằng đó', 'Đổi struct thành class để hai nơi dùng chung', 'Thêm «try» vào trước lời gọi để bắt được lỗi'], c: 0, w: 'Khi đã đọc xong rồi mới sửa thì hai việc không còn chồng lên nhau.' },
    { q: 'Hai nơi cùng dùng một property của **class** thì lỗi này chỉ hiện ra lúc chạy, không hiện lúc biên dịch. Vì sao?', a: ['Vì nhiều biến có thể cùng trỏ tới một object', 'Vì class chỉ được nạp lúc chương trình chạy', 'Vì trình biên dịch bỏ qua, không xét tới class'], c: 0, w: 'Chỉ lúc chạy mới biết hai biến có trỏ tới cùng một object hay không. Với biến cục bộ kiểu struct thì Swift nhìn code là biết hết, nên báo lỗi được ngay lúc biên dịch.' }]
});
