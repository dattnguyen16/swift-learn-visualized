/* Phần V. Tổ chức cả app */
part('Tổ chức cả app',
{
  id: 'mvc', name: 'MVC: chia việc cho Model, View và Controller', sum: 'Xếp từng đoạn code vào đúng phần, rồi rút bớt việc khỏi một view controller gần nghìn dòng.',
  goals: ['Xếp được một đoạn code vào Model, View hay Controller và nói được vì sao', 'Lần được đường đi của một cú chạm, từ nút bấm tới dòng chữ đổi trên màn hình', 'Rút được việc ra khỏi một view controller quá lớn mà không phải đổi kiến trúc'],
  mine: 'Mở view controller hoặc View dài nhất trong app, đánh dấu mỗi đoạn bằng một chữ M, V hoặc C. Đoạn M nào không nhắc tới nhãn, nút hay màu sắc thì chuyển sang một struct riêng, rồi viết cho nó một bài test.',
  steps: [
    { t: 'Muốn thử một phép giảm giá thì phải dựng cả màn hình', s: 'Luật nằm trong màn', g: 'v', src: ['ap-uivc', 'kh-8', 'chay'], d: [`
Trong app viết bằng UIKit, mỗi màn hình có một view controller, và đó là nơi tiện tay nhất để viết code. Nút bấm báo về đó, nhãn cũng đổi chữ từ đó, nên phép tính tiền nằm luôn ở đó. Đoạn dưới dùng một «Label» tự viết thay cho «UILabel», để máy nào cũng chạy được:`, swift({ title: 'Phép giảm giá lẫn giữa những dòng đổi chữ', run: '7 đêm 5.040.000đ' })`
final class Label { var text = "" }  // thay cho UILabel

final class BookingViewController {
    let nightsLabel = Label(), totalLabel = Label()
    private var nights = 2

    func plusTapped() {  // khách bấm dấu cộng
        nights += 1
        nightsLabel.text = "\(nights) đêm"
        var total = 800_000 * nights
        if nights >= 7 { total = total * 9 / 10 }
        totalLabel.text = vnd(total)
    }
}
let screen = BookingViewController()
for _ in 1...5 { screen.plusTapped() }
print(screen.nightsLabel.text, screen.totalLabel.text)`, `
Kết quả đúng. Nhưng muốn kiểm tra câu “ở từ 7 đêm được bớt 10%”, bài test phải tạo màn hình, bấm nút năm lần, rồi đọc lại chữ trên nhãn. Màn “Chuyến đi của tôi” cũng cần con số này. Người viết màn đó không lấy được phép tính ra, nên đành chép lại.

@ Luật đổi thành bớt 12%. Màn đặt phòng hiện giá mới, màn chuyến đi vẫn hiện giá cũ, và khách chụp cả hai gửi cho tổng đài.`],
      v: lines('Một view controller lớn lên thế nào?', [
        ['Bản đầu tiên chỉ có nhãn, nút và phép tính tiền.', 'BookingVC 120 peach', [['Muốn test giá thì phải dựng', 'cả màn hình']]],
        ['Thêm danh sách dịch vụ. Hàm đếm dòng và vẽ từng dòng cũng viết vào đó.', 'BookingVC 380 amber', [['Muốn test giá thì phải dựng', 'cả màn hình']]],
        ['Thêm phần gọi server, thử lại khi rớt mạng, và nhớ kết quả.', 'BookingVC 640 coral', [['Muốn test giá thì phải dựng', 'màn hình và server']]],
        ['Thêm mã giảm giá, chia sẻ, và ba kiểu chuyển màn hình. Hai người sửa cùng lúc là đụng nhau.', 'BookingVC 900 red', [['Muốn test giá thì phải dựng', 'màn hình và server', 1]]]]) },
    { t: 'Ba phần của MVC, mỗi phần một loại việc', s: 'Ba phần của MVC', g: 'k', src: ['ap-mvc', 'chay'], new: { model: 'Phần giữ dữ liệu và luật của app, không biết gì về màn hình.', controller: 'Phần nhận thao tác của người dùng, gọi model, rồi bảo view hiện kết quả.' }, d: [`
**MVC** chia code của một màn hình theo loại việc. **Model** giữ dữ liệu và luật của khách sạn. View vẽ ra và báo khi bị chạm. **Controller** đứng giữa, nhận cú chạm, gọi model, rồi đưa kết quả cho view:`, swift({ title: 'Mỗi phần chỉ biết việc của mình', run: 'màn hình: 2 đêm, 1.600.000đ\nmàn hình: 3 đêm, 2.400.000đ' })`
struct Booking {  // Model
    var nights = 2
    let price = 800_000
    var total: Int {
        let full = price * nights
        return nights >= 7 ? full * 9 / 10 : full
    }
}
final class BookingView {  // View
    var onPlus = {}
    func show(_ nights: String, _ total: String) {
        print("màn hình: \(nights), \(total)")
    }
}
final class BookingController {  // Controller
    private var booking = Booking()
    private let view: BookingView

    init(view: BookingView) {
        self.view = view
        view.onPlus = { [weak self] in self?.plusTapped() }
        render()
    }
    private func plusTapped() {
        booking.nights += 1
        render()
    }
    private func render() {
        view.show("\(booking.nights) đêm",
                  vnd(booking.total))
    }
}
let view = BookingView()
let controller = BookingController(view: view)
view.onPlus()  // khách bấm dấu cộng`, `
Giờ muốn kiểm tra giá thì viết «Booking(nights: 7).total», không cần màn hình nào. Màn chuyến đi cũng dùng chung «Booking», nên hai nơi không thể ra hai con số.

Gặp một đoạn code chưa biết xếp vào đâu, bạn hỏi xem nó **đổi khi ai yêu cầu**. Kế toán đổi luật thì sửa model. Designer đổi màu thì sửa view. Đổi việc xảy ra sau khi bấm nút thì sửa controller.

~ Trong nhà hàng của khách sạn, đầu bếp nấu mà không ra tới bàn. Bàn có thực đơn và chuông gọi, nhưng khách ngồi đó không biết bếp ở đâu. Người phục vụ đi lại giữa hai bên. Thay đầu bếp thì bàn ghế vẫn thế, còn thay bàn ghế thì bếp vẫn nấu được.`],
      v: deps('Khách bấm dấu cộng', 'view=BookingView . model=Booking / . ctrl=Controller .', [
        ['View không biết dấu cộng nghĩa là gì. Nó chỉ gọi closure «onPlus» đã được gắn sẵn.', 'view>ctrl chạm', { hot: 'view', kv: [['Số đêm', '2'], ['Trên màn hình', '2 đêm']] }],
        ['Controller hiểu cú chạm là “thêm một đêm”, nên đổi số đêm trong model.', 'ctrl>model thêm 1 đêm', { hot: 'ctrl', kv: [['Số đêm', '3'], ['Trên màn hình', '2 đêm']] }],
        ['Controller hỏi model tổng tiền. Luật giảm giá nằm trọn trong «Booking».', 'ctrl>model total?', { hot: 'model', tag: { model: ['2.400.000đ', 'fin'] }, kv: [['Số đêm', '3'], ['Trên màn hình', '2 đêm']] }],
        ['Controller đổi con số thành chữ rồi đưa cho view hiện.', 'ctrl>view 3 đêm', { hot: 'view', tag: { view: ['3 đêm', 'fin'] }, kv: [['Số đêm', '3'], ['Trên màn hình', '3 đêm']] }]]) },
    { t: 'Dữ liệu đã đổi mà màn hình vẫn như cũ', s: 'Quên bảo view vẽ lại', g: 'c', src: ['ap-mvc', 'ap-uiobserve', 'chay'], d: [`
View trong UIKit không tự biết model vừa đổi. Phải có ai đó gọi lại bước vẽ, và controller thường chỉ nhớ gọi sau **thao tác của chính nó**. Khi một màn hình khác đổi model thì không ai nhắc nó cả.

Cách chữa là để model báo tin, đúng như observer ở chương 18. Controller nào cần thì nghe:`, swift({ title: 'Danh sách thêm phòng, huy hiệu tự đổi theo', run: 'danh sách: \nhuy hiệu: 0\ndanh sách: 201\nhuy hiệu: 1' })`
final class Trip {  // model dùng chung cho hai màn hình
    private(set) var rooms: [String] = [] {
        didSet { for run in listeners { run() } }
    }
    private var listeners: [() -> Void] = []

    func listen(_ run: @escaping () -> Void) {
        listeners.append(run)
        run()  // vẽ lần đầu
    }
    func add(_ room: String) { rooms.append(room) }
}
final class ListController {
    private let trip: Trip
    init(trip: Trip) {
        self.trip = trip
        trip.listen { [weak self] in self?.render() }
    }
    func addTapped() { trip.add("201") }  // không tự vẽ
    private func render() {
        let rooms = trip.rooms.joined(separator: ", ")
        print("danh sách:", rooms)
    }
}
final class BadgeController {
    private let trip: Trip
    init(trip: Trip) {
        self.trip = trip
        trip.listen { [weak self] in self?.render() }
    }
    private func render() {
        print("huy hiệu:", trip.rooms.count)
    }
}
let trip = Trip()
let list = ListController(trip: trip)
let badge = BadgeController(trip: trip)
list.addTapped()`, `
«ListController» đổi model rồi thôi, việc vẽ lại đến từ tin báo. Nhờ vậy chỉ có **một đường** dẫn tới bước vẽ, dù người đổi là nó, là màn hình khác hay là server.

Từ iOS 26, UIKit làm hộ phần nghe tin nếu model là «@Observable». Bạn đọc model bên trong hàm «updateProperties()», và UIKit gọi lại hàm đó mỗi khi giá trị vừa đọc bị đổi. Bước 6 dùng cách này.

@ Khách huỷ phòng ở màn chi tiết rồi quay lại, danh sách vẫn còn phòng đó. Kéo để tải lại thì nó mới mất. Lỗi kiểu này không để lại dấu vết gì trong log, vì dữ liệu hoàn toàn đúng.`],
      v: seq('Thêm một phòng ở màn danh sách', 'ctrl1=Danh_sách model=Trip ctrl2=Huy_hiệu', {
        'Mỗi nơi tự nhớ vẽ': [
          ['0>1 ask add(201)', 'Khách bấm thêm phòng. Màn danh sách đổi model.', [['Trong Trip', '1 phòng'], ['Huy hiệu', '0']]],
          ['0 safe tự vẽ lại', 'Người viết nhớ gọi vẽ lại cho chính màn này.', [['Trong Trip', '1 phòng'], ['Huy hiệu', '0']]],
          ['2 bad vẫn là 0', 'Không ai báo cho huy hiệu. Dữ liệu đúng mà màn hình sai.', [['Trong Trip', '1 phòng'], ['Huy hiệu', '0', 1]]]],
        'Model báo tin': [
          ['0>1 ask add(201)', 'Khách bấm thêm phòng. Màn danh sách đổi model rồi không làm gì thêm.', [['Trong Trip', '1 phòng'], ['Huy hiệu', '0']]],
          ['1>0 data vừa đổi', '«Trip» báo cho mọi nơi đang nghe. Danh sách vẽ lại.', [['Trong Trip', '1 phòng'], ['Huy hiệu', '0']]],
          ['1>2 data vừa đổi', 'Huy hiệu cũng nhận được tin, dù không biết ai vừa đổi.', [['Trong Trip', '1 phòng'], ['Huy hiệu', '1', 1]]]] }) },
    { t: 'Vì sao mỗi người giải thích MVC một kiểu', s: 'Bản gốc và bản Apple', g: 'k', src: ['ap-mvc-long', 'mf-ui', 'ap-modeldata', 'ap-model-data'], d: [`
Hỏi “view có được biết model không”, bạn sẽ nghe hai câu trả lời trái nhau, và cả hai đều có gốc. MVC ra đời trong Smalltalk từ những năm 80. Ở bản đó, view **tự nghe** model và tự vẽ lại.

Apple đổi đi một mũi tên. Trong bộ khung làm app của họ, view và model không biết nhau, mọi tin đi qua controller. Lý do là hai phần này đáng dùng lại nhiều nhất, nên không được dính vào nhau. Cái giá phải trả là controller dính với cả hai và ôm hết phần nối dây.

Bảng này giúp bạn biết người đối diện đang nói về bản nào:

${grid('Bản MVC|View biết model không?|Ai làm cho view vẽ lại?', [
  ['Bản gốc trong Smalltalk', 'Có, view nghe model', 'Model báo tin'],
  ['UIKit theo tài liệu của Apple', 'Không', 'Controller gọi view'],
  ['SwiftUI', 'Có, «body» đọc model', 'SwiftUI, khi giá trị vừa đọc bị đổi']], 'Ba cách nối view với model')}

SwiftUI quay lại gần với bản gốc, và không còn controller. Tài liệu của Apple viết rằng framework làm hộ phần lớn việc mà view controller vẫn làm. Vì vậy khi ai đó nói “app mình dùng MVC”, họ gần như luôn nói về UIKit.`, `
<p>Nhìn kỹ thì MVC ghép từ những pattern bạn đã biết. View là một cây, tức <a href="#composite-4">Composite ở chương 14</a>. Controller quyết định cú chạm nghĩa là gì, tức <a href="#strategy-2">Strategy ở chương 15</a>. Model báo tin theo kiểu <a href="#observer-2">Observer ở chương 18</a>. Riêng bản của Apple còn cho controller đóng vai <a href="#it-gap-4">Mediator ở chương 22</a>.</p>`],
      v: deps('Bản MVC nào thì view biết model?', 'view=View . model=Model / . ctrl=Controller .', {
        'Bản gốc Smalltalk': [
          ['Khách chạm, controller hiểu cú chạm và đổi model.', 'view>ctrl chạm; ctrl>model đổi', { hot: 'ctrl' }],
          ['View đã đăng ký nghe model, nên nó tự biết để vẽ lại.', 'model>view vừa đổi', { hot: 'view', dim: 'ctrl' }]],
        'UIKit': [
          ['Khách chạm, controller hiểu cú chạm và đổi model.', 'view>ctrl chạm; ctrl>model đổi', { hot: 'ctrl' }],
          ['Model báo cho controller, rồi controller bảo view hiện. View và model không biết nhau.', 'model>ctrl vừa đổi; ctrl>view hiện', { hot: 'ctrl' }]],
        'SwiftUI': [
          ['Nút bấm gọi thẳng một hàm của model.', 'view>model đổi', { hot: 'model', gone: 'ctrl' }],
          ['SwiftUI biết «body» đã đọc giá trị nào, nên tự chạy lại «body».', 'model>view vừa đổi', { hot: 'view', gone: 'ctrl' }]] }) },
    { t: 'Rút bốn loại việc ra khỏi view controller 900 dòng', s: 'Rút việc ra', g: 'm', src: ['kh-8', 'ap-childvc', 'chay'], d: [`
Người ta hay đùa rằng MVC là viết tắt của “Massive View Controller”, view controller khổng lồ. Đoạn code nào không rõ là model hay view đều bị bỏ vào controller. Bạn cứu được nó mà không phải đổi kiến trúc, miễn là rút việc theo thứ tự từ dễ tới khó.

Bắt đầu từ luật và phép tính. Chúng không dính gì tới UIKit nên chuyển đi được ngay, và có test liền:`, swift({ title: 'Phần chọn phòng rời khỏi màn hình', run: '["201", "202"]\n["301"]' })`
struct Room {
    let number: String, price: Int, guests: Int
}

struct RoomSearch {  // từng là 80 dòng trong BookingVC
    var guests = 2
    var budget = 1_000_000

    func pick(from rooms: [Room]) -> [String] {
        rooms.filter { $0.guests >= guests }
            .filter { $0.price <= budget }
            .sorted { $0.price < $1.price }
            .map(\.number)
    }
}
let rooms = [
    Room(number: "301", price: 2_000_000, guests: 4),
    Room(number: "202", price: 900_000, guests: 2),
    Room(number: "201", price: 800_000, guests: 2),
    Room(number: "101", price: 500_000, guests: 1)
]
var search = RoomSearch()
print(search.pick(from: rooms))
search.guests = 4
search.budget = 3_000_000
print(search.pick(from: rooms))`, `
Sau đó tới ba loại việc còn lại:

- Phần gọi server chuyển sang một kiểu riêng, nằm sau một protocol để test đưa bản giả vào.
- Phần đếm dòng và cấp dữ liệu cho danh sách chuyển sang một object làm data source.
- Vùng nào trên màn hình tự nó đã có việc riêng, như bản đồ hay bảng giá, thì thành một view controller con. UIKit cho một view controller chứa nhiều view controller khác bằng «addChild».

! Cắt tệp thành năm «extension» không phải là rút việc. Mỗi tệp ngắn lại, nhưng object vẫn giữ chừng ấy biến và vẫn không test được.`],
      v: lines('Rút lần lượt từng loại việc', [
        ['Lúc đầu mọi việc nằm trong một tệp.', 'BookingVC 900 red', [['Dòng test được không cần màn hình', '0']]],
        ['Rút luật và phép tính sang model. Đây là phần dễ nhất.', 'BookingVC 740 coral; RoomSearch 90 sage; Booking 70 sage', [['Dòng test được không cần màn hình', '160', 1]]],
        ['Rút phần gọi server.', 'BookingVC 560 amber; RoomSearch 90 sage; Booking 70 sage; RoomAPI 180 sage', [['Dòng test được không cần màn hình', '340', 1]]],
        ['Rút phần cấp dữ liệu cho danh sách.', 'BookingVC 420 amber; RoomSearch 90 sage; Booking 70 sage; RoomAPI 180 sage; Nguồn_danh_sách 140 lav', [['Dòng test được không cần màn hình', '480', 1]]],
        ['Vùng bản đồ thành một view controller con. Màn hình chính giờ đọc hết trong một lần ngồi.', 'BookingVC 240 sage; RoomSearch 90 sage; Booking 70 sage; RoomAPI 180 sage; Nguồn_danh_sách 140 lav; MapVC 180 peach', [['Dòng test được không cần màn hình', '480']]]]) },
    { t: 'Một view controller chỉ còn việc nối dây', s: 'Viết bằng UIKit', g: 'm', src: ['ap-loadview', 'ap-lifecycle', 'ap-uiobserve', 'ap-updateprops'], d: [`
Đây là màn đặt phòng viết bằng UIKit thật, sau khi đã rút hết luật ra ngoài. View nằm trong một kiểu riêng, model là «@Observable», còn view controller có đúng ba hàm ngắn:`, swift({ title: 'Toàn bộ view controller của màn đặt phòng', lib: 1 })`
import UIKit
import Observation

@Observable
final class Booking {  // Model
    var nights = 2
    let price = 800_000
    var total: Int {
        let full = price * nights
        return nights >= 7 ? full * 9 / 10 : full
    }
}
final class BookingView: UIView {  // View
    let label = UILabel()
    let plus = UIButton(type: .system)

    init() {
        super.init(frame: .zero)
        backgroundColor = .systemBackground
        plus.setTitle("Thêm một đêm", for: .normal)
        let stack = UIStackView(
            arrangedSubviews: [label, plus])
        stack.axis = .vertical
        stack.translatesAutoresizingMaskIntoConstraints = false
        addSubview(stack)
        let x = stack.centerXAnchor
            .constraint(equalTo: centerXAnchor)
        let y = stack.centerYAnchor
            .constraint(equalTo: centerYAnchor)
        NSLayoutConstraint.activate([x, y])
    }
    required init?(coder: NSCoder) { nil }
}
final class BookingViewController: UIViewController {
    private let booking = Booking()
    private let content = BookingView()

    override func loadView() { view = content }

    override func viewDidLoad() {
        super.viewDidLoad()
        let add = UIAction { [weak self] _ in
            self?.booking.nights += 1
        }
        content.plus.addAction(add, for: .touchUpInside)
    }
    override func updateProperties() {  // từ iOS 26
        super.updateProperties()
        content.label.text =
            "\(booking.nights) đêm, \(vnd(booking.total))"
    }
}`, `
«loadView» đưa view của bạn vào, «viewDidLoad» nối nút bấm với model, và «updateProperties» đổi giá trị thành chữ. UIKit ghi lại rằng hàm cuối vừa đọc «nights» và «total», nên lần sau hai giá trị này đổi thì nó tự gọi lại.

App phải chạy cả trên iOS cũ thì bạn vẫn viết một hàm «render()» như ở bước 2, và tự gọi mỗi khi model báo tin. Nhìn thấy «render()», «updateUI()» hay «configure()» trong dự án cũ thì đó chính là bước này.

# Màn hình chỉ hiện vài dòng thông tin và một nút thì MVC là đủ, thêm phần nào nữa cũng là thừa. Dấu hiệu cần đi tiếp sang chương sau là khi phần **quyết định hiện gì** (đang tải, lỗi, rỗng, nút có bấm được không) dài hơn phần nối dây, và bạn muốn test được nó.`],
      v: ['sorter', { title: 'Đoạn code này có nên ở lại view controller không?', ask: 'Để đoạn này trong view controller được không?', yes: 'Để lại', no: 'Rút ra', items: [
        { txt: 'Gắn nút “Thêm một đêm” với hàm đổi số đêm.', yes: true, why: 'Nối cú chạm với model đúng là việc của controller.' },
        { txt: 'Tính tiền cọc bằng 30% tổng tiền, làm tròn tới nghìn đồng.', yes: false, why: 'Đây là luật của khách sạn, đúng cả khi không có màn hình nào. Nó thuộc về model.' },
        { txt: 'Đổi JSON server gửi về thành một mảng «Room».', yes: false, why: 'Màn hình khác cũng cần đúng việc này, nên để trong kiểu lo gọi server.' },
        { txt: 'Bàn phím hiện lên thì đẩy ô nhập lên trên.', yes: true, why: 'Việc này chỉ có nghĩa với chính màn hình đang hiện, và nó sống chết cùng view controller.' },
        { txt: 'Bo góc và đổ bóng cho thẻ phòng.', yes: false, why: 'Hình dáng thuộc về view. Để trong thẻ phòng thì màn hình nào dùng thẻ cũng có sẵn.' }] }] }
  ],
  quiz: [
    { q: 'Khách ở từ 7 đêm được bớt 10%. Đoạn code tính khoản bớt này nên nằm ở đâu?', a: ['Trong view, vì kết quả hiện trên màn hình', 'Trong controller, vì nút bấm nằm ở đó', 'Trong model, vì đây là luật của khách sạn'], c: 2, g: 0, at: 2, w: 'Luật này đúng cả khi không có màn hình nào, chẳng hạn trong widget hay trong email. Để ở model thì mọi nơi dùng chung một phép tính.' },
    { q: 'Khách thêm một phòng ở màn chi tiết. Quay lại danh sách, «trip.rooms» đã có phòng mới mà màn hình vẫn như cũ. Vì sao?', a: ['Phòng mới chưa được lưu lên server', 'Không ai bảo danh sách vẽ lại', 'UIKit chỉ vẽ một lần khi mở app'], c: 1, g: 1, at: 3, w: 'Dữ liệu trong model đã đúng, nên phần thiếu nằm ở đường từ model về view. Controller của danh sách chưa nghe tin model đổi, hoặc nghe rồi mà quên gọi bước vẽ.' },
    { q: 'View controller có 900 dòng, đội chưa muốn đổi kiến trúc và bạn có nửa ngày. Nên làm gì trước?', a: ['Chuyển luật và phép tính sang một struct', 'Chia tệp thành năm extension theo chủ đề', 'Viết lại cả màn hình bằng SwiftUI'], c: 0, g: 2, at: 5, w: 'Chia extension chỉ làm từng tệp trông ngắn lại, object vẫn ôm chừng ấy biến. Phép tính rút ra thì có test ngay, và những lần rút sau được các bài test đó canh giúp.' },
    { q: 'Người phỏng vấn hỏi: “Theo em, trong MVC thì view có được biết model không?”', g: 1, at: 4, own: 'Em nghĩ còn tuỳ đang nói bản nào. Ở bản gốc trong Smalltalk thì view nghe model và tự vẽ lại. Bản của Apple thì không, view và model đi qua controller để hai phần này dùng lại được ở nơi khác. Cái giá là controller phải lo hết phần nối dây nên dễ phình to. Khi làm UIKit em theo bản của Apple, và đưa luật vào model để controller chỉ còn nối nút với model rồi đổi giá trị thành chữ. Sang SwiftUI thì «body» đọc thẳng model nên lại giống bản gốc hơn.' },
    { q: 'Thêm ô nhập mã giảm giá thì chỉ phải sửa controller. Ô mã, nút Đặt và nhãn tổng tiền không gọi nhau mà đều báo về đó. Controller đang đóng vai pattern nào?', old: 'it-gap', at: 4, a: ['Flyweight, vì các ô dùng chung một object', 'Mediator, vì nó đứng giữa các phần', 'Bridge, vì nó tách view khỏi model'], c: 1, w: 'Tài liệu của Apple cũng gọi tên pattern này khi mô tả MVC. Nhược điểm vì thế cũng giống nhau, là luật nào cũng tiện tay bỏ vào giữa nên phần giữa phình to.' }
  ]
},
{
  id: 'mvvm', name: 'MVVM và MVP: test được màn hình mà không mở app', sum: 'Đưa phần quyết định hiện gì ra khỏi màn hình, để lúc đang tải, lúc rớt mạng và lúc hết phòng đều có bài test.',
  goals: ['Viết được một view model và bài test cho đủ các trạng thái của màn hình', 'Phân biệt được MVC, MVP và MVVM bằng câu hỏi ai biết ai', 'Quyết định được màn hình SwiftUI nào cần view model, màn nào không'],
  mine: 'Chọn một màn hình có gọi server. Ghi ra mọi câu «if» quyết định màn hình hiện gì, như đang tải, lỗi, rỗng, nút mờ. Thử viết một bài test cho từng câu. Câu nào chưa test được thì đó là câu nên chuyển sang view model.',
  steps: [
    { t: 'Rớt mạng mà app lại báo hết phòng', s: 'Báo nhầm hết phòng', g: 'v', src: ['chay', 'mf-passive'], d: [`
Phần khó của một màn hình thường không phải là vẽ, mà là **quyết định vẽ gì**. Danh sách phòng có bốn trường hợp là đang tải, lỗi, hết phòng và có phòng. Đoạn «if» dưới đây trông hợp lý, và chạy thử trên máy có mạng thì luôn đúng:`, swift({ title: 'Hai câu if đứng sai thứ tự', run: 'Khách sạn đã hết phòng' })`
struct RoomListScreen {
    var isLoading = false
    var error: String?
    var rooms: [String] = []

    func draw() {  // đóng vai body của màn hình
        if isLoading {
            print("Đang tải…")
        } else if rooms.isEmpty {
            print("Khách sạn đã hết phòng")
        } else if let error {
            print(error)
        } else {
            print("\(rooms.count) phòng trống")
        }
    }
}
var screen = RoomListScreen()
screen.error = "Mất mạng, bấm để thử lại"
screen.draw()`, `
Lúc rớt mạng thì danh sách cũng rỗng, nên câu «if» thứ hai giành mất lượt của câu thứ ba. Muốn thấy lỗi này, bạn phải mở app, tắt mạng, rồi vào đúng màn hình đó. Chẳng ai làm vậy sau mỗi lần sửa code.

@ Khách ngồi ở sân bay sóng yếu, thấy “hết phòng” thì sang đặt khách sạn khác. Không ai gửi báo lỗi cho bạn, vì với họ app đã trả lời rất rõ ràng.`],
      v: mix_('Màn hình sẽ hiện gì?', [['Mạng', ['tốt', 'rớt'], 1], ['Phòng trống', ['0', '3'], 1], ['Xét trước', ['rỗng', 'lỗi'], 0]], (net, r, fix) => {
        const n = net ? 0 : [0, 3][r], truth = net ? 'lỗi' : n ? 'có phòng' : 'hết phòng', shown = fix ? truth : n === 0 ? 'hết phòng' : 'có phòng', ok = truth === shown;
        return { defs: [['Thật ra là', truth, C.cream], ['Màn hình hiện', shown, ok ? C.sage : C.red, 1], ['Số phòng app có', String(n), C.lav]], n: ok ? (net ? 'Xét lỗi trước nên khách biết là do mạng, và thấy nút thử lại.' : n ? 'Có mạng thì hai cách xếp đều đúng, nên lúc viết bạn không thấy lỗi.' : 'Hết phòng thật, và màn hình nói đúng.') : 'Rớt mạng nên danh sách rỗng. Câu «if» xét rỗng chạy trước và trả lời sai.' };
      }) },
    { t: 'View model giữ trạng thái và không biết màn hình là ai', s: 'View model', g: 'c', src: ['ms-mvvm', 'mf-pm', 'ap-modeldata', 'chay'], new: { 'view model': 'Object giữ trạng thái và phần quyết định của một màn hình, không nhắc tới view nào.', mvvm: 'Cách chia màn hình thành model, view và view model, trong đó view đọc trạng thái từ view model.' }, d: [`
Bạn chuyển mọi quyết định sang một object riêng tên là **view model**. Nó giữ đúng một giá trị cho biết màn hình đang ở trường hợp nào, và tự đổi giá trị đó thành câu chữ. View chỉ còn đọc rồi vẽ:`, swift({ title: 'Hỏi view model là biết màn hình hiện gì', run: 'Đang tải…\n2 phòng trống\nMất mạng, bấm để thử lại' })`
import Observation

protocol RoomAPI: Sendable {
    func free() async throws -> [String]
}

@MainActor @Observable
final class RoomListModel {
    enum Phase { case loading, failed, loaded([String]) }
    private(set) var phase = Phase.loading
    private let api: any RoomAPI

    init(api: any RoomAPI) { self.api = api }

    func load() async {
        phase = .loading
        do {
            phase = .loaded(try await api.free())
        } catch {
            phase = .failed
        }
    }
    var message: String {
        switch phase {
        case .loading: "Đang tải…"
        case .failed: "Mất mạng, bấm để thử lại"
        case .loaded([]): "Khách sạn đã hết phòng"
        case .loaded(let all): "\(all.count) phòng trống"
        }
    }
}

struct Offline: Error {}
struct FakeAPI: RoomAPI {
    var rooms: [String]?  // nil là rớt mạng
    func free() async throws -> [String] {
        guard let rooms else { throw Offline() }
        return rooms
    }
}
let good = RoomListModel(
    api: FakeAPI(rooms: ["101", "201"]))
print(good.message)
await good.load()
print(good.message)

let bad = RoomListModel(api: FakeAPI(rooms: nil))
await bad.load()
print(bad.message)`, `
Cách chia này tên là **MVVM**. Mũi tên chỉ đi một chiều, view biết view model, view model biết model, và không có mũi tên nào quay ngược về view. Đó là lý do bạn tạo được «RoomListModel» ở trên mà không cần màn hình nào.

«Phase» còn chặn luôn lỗi ở bước trước. Lỗi và rỗng là hai trường hợp khác nhau của enum, nên không thể nhầm từ cái này sang cái kia.

~ Phòng điều hành khách sạn có một tờ bảng ghi số phòng trống. Màn hình ở sảnh, ở thang máy và loa thông báo đều đọc từ tờ bảng đó. Người ghi bảng không cần biết có bao nhiêu màn hình, và lắp thêm một cái cũng không phải báo họ.`],
      v: deps('Khách mở danh sách phòng', 'view=RoomListView . api=RoomAPI / . vm=RoomListModel .', {
        'Mạng tốt': [
          ['View vừa hiện ra thì gọi «load()», rồi đọc «message» để vẽ.', 'view>vm load()', { hot: 'view', tag: { view: ['Đang tải…', 'amber'] }, kv: [['phase', 'loading']] }],
          ['View model hỏi model. Trong lúc chờ, trạng thái vẫn là đang tải.', 'vm>api free()', { hot: 'vm', tag: { view: ['Đang tải…', 'amber'] }, kv: [['phase', 'loading']] }],
          ['Có kết quả thì view model đổi «phase». Nó không gọi view, vì nó không biết view nào cả.', 'api>vm 2 phòng', { hot: 'vm', tag: { view: ['Đang tải…', 'amber'] }, kv: [['phase', 'loaded', 1]] }],
          ['View đã đọc «message» nên SwiftUI tự vẽ lại nó.', 'view>vm đọc message', { hot: 'view', tag: { view: ['2 phòng trống', 'fin'] }, kv: [['phase', 'loaded']] }]],
        'Rớt mạng': [
          ['View gọi «load()» như mọi lần.', 'view>vm load()', { hot: 'view', tag: { view: ['Đang tải…', 'amber'] }, kv: [['phase', 'loading']] }],
          ['Lời gọi server hỏng, và view model bắt được lỗi.', 'vm!api hỏng', { hot: 'vm', tag: { view: ['Đang tải…', 'amber'] }, kv: [['phase', 'failed', 1]] }],
          ['View vẽ lại với câu chữ của trường hợp lỗi, không lẫn với hết phòng.', 'view>vm đọc message', { hot: 'view', tag: { view: ['Mất mạng', 'bad'] }, kv: [['phase', 'failed']] }]] }) },
    { t: 'Một bài test đi qua mọi trạng thái', s: 'Viết test', g: 'm', src: ['ms-mvvm', 'ap-testing', 'chay'], d: [`
View model không cần màn hình, nên bài test chỉ việc tạo nó với một server giả, gọi «load()», rồi đọc câu chữ. Bốn trường hợp mà trước đây phải tắt mạng bằng tay, giờ nằm trong một hàm:`, swift({ title: 'Đủ bốn câu chữ trong một bài test', run: '✔ Test "Màn hình nói đúng chuyện đang xảy ra" with 3 test cases passed.\n✔ Test run with 1 test in 0 suites passed.' })`
import Testing
import Observation

protocol RoomAPI: Sendable {
    func free() async throws -> [String]
}
@MainActor @Observable
final class RoomListModel {
    enum Phase { case loading, failed, loaded([String]) }
    private(set) var phase = Phase.loading
    private let api: any RoomAPI
    init(api: any RoomAPI) { self.api = api }

    func load() async {
        phase = .loading
        do {
            phase = .loaded(try await api.free())
        } catch {
            phase = .failed
        }
    }
    var message: String {
        switch phase {
        case .loading: "Đang tải…"
        case .failed: "Mất mạng, bấm để thử lại"
        case .loaded([]): "Khách sạn đã hết phòng"
        case .loaded(let all): "\(all.count) phòng trống"
        }
    }
}
struct Offline: Error {}
struct FakeAPI: RoomAPI {
    var rooms: [String]?  // nil là rớt mạng
    func free() async throws -> [String] {
        guard let rooms else { throw Offline() }
        return rooms
    }
}

@Test("Màn hình nói đúng chuyện đang xảy ra", arguments: [
    (["101", "201"], "2 phòng trống"),
    ([], "Khách sạn đã hết phòng"),
    (nil, "Mất mạng, bấm để thử lại")
])
@MainActor
func message(rooms: [String]?, expected: String) async {
    let model = RoomListModel(api: FakeAPI(rooms: rooms))
    #expect(model.message == "Đang tải…")
    await model.load()
    #expect(model.message == expected)
}`, `
Bài test nói bằng những gì **khách nhìn thấy**, không nói về hàm nào được gọi mấy lần. Nhờ vậy, ngày mai bạn đổi cách tải bên trong thì bài test vẫn dùng được.

! Test xanh chưa có nghĩa là màn hình đẹp. View model đúng mà view quên hiện «message» thì khách vẫn thấy trang trắng. Bạn vẫn cần mở app hoặc xem Preview, chỉ là không phải tự tay dựng lại từng trường hợp hiếm.`],
      v: ['timeline', { title: 'Kiểm tra bốn trường hợp mất chừng bao lâu?', unit: 'giây', tick: 30, keys: { run: 'đang kiểm tra', wait: 'đang chuẩn bị' }, modes: [
        { name: 'Bấm tay', note: 'Ước chừng thôi, nhưng lần nào sửa code cũng phải làm lại từ đầu. Dần dần không ai thử trường hợp hiếm nữa.', lanes: [{ n: 'Bạn', segs: [[0, 25, 'build app', 'wait'], [25, 10, 'có phòng', 'run'], [35, 30, 'sửa server', 'wait'], [65, 10, 'hết', 'run'], [75, 20, 'tắt mạng', 'wait'], [95, 10, 'lỗi', 'run']] }] },
        { name: 'Chạy test', note: 'Phần lâu nhất là build. Bốn trường hợp chạy xong trong vài mili giây, và lần nào cũng chạy đủ.', lanes: [{ n: 'Máy', segs: [[0, 12, 'build', 'wait'], [12, 2, '', 'run']] }] }] }] },
    { t: 'MVP: presenter cầm view trong tay và ra lệnh', s: 'MVP khác ở đâu', g: 'k', src: ['wiki-mvp', 'mf-ui', 'mf-passive', 'gossman', 'chay'], new: { mvp: 'Cách chia màn hình trong đó presenter quyết định mọi điều và gọi từng hàm của view để hiện ra.', presenter: 'Object nhận thao tác từ view, hỏi model, rồi bảo view hiện gì qua một protocol.' }, d: [`
Trước khi có SwiftUI, nhãn và nút của UIKit không tự đọc trạng thái, nên phải có ai đó gán chữ cho chúng. Nhiều dự án chọn **MVP**. **Presenter** quyết định như view model, nhưng nó giữ một tham chiếu tới view và gọi thẳng:`, swift({ title: 'View giả ghi lại những lời gọi nó nhận được', run: 'đang tải\nhiện 2 phòng' })`
@MainActor
protocol RoomListView: AnyObject {
    func showLoading()
    func show(count: Int)
    func showError()
}
protocol RoomAPI: Sendable {
    func free() async throws -> [String]
}

@MainActor
final class RoomListPresenter {
    weak var view: (any RoomListView)?
    private let api: any RoomAPI

    init(api: any RoomAPI) { self.api = api }

    func viewReady() async {
        view?.showLoading()
        do {
            view?.show(count: try await api.free().count)
        } catch {
            view?.showError()
        }
    }
}
struct FakeAPI: RoomAPI {
    func free() async throws -> [String] { ["101", "201"] }
}
final class SpyView: RoomListView {  // thay view controller
    func showLoading() { print("đang tải") }
    func show(count: Int) { print("hiện \(count) phòng") }
    func showError() { print("báo lỗi") }
}
let spy = SpyView()
let presenter = RoomListPresenter(api: FakeAPI())
presenter.view = spy
await presenter.viewReady()`, `
Cả hai cách đều test được. Khác nhau ở chỗ bài test của MVP phải có một view giả và kiểm tra **thứ tự lời gọi**, còn MVVM chỉ đọc trạng thái. Ba câu hỏi dưới đây đủ để bạn gọi đúng tên khi mở một dự án lạ:

${grid('Câu hỏi|MVC kiểu UIKit|MVP|MVVM', [
  ['Ai quyết định hiện gì?', 'Controller', 'Presenter', 'View model'],
  ['Phần đó có biết view không?', 'Có, gán thẳng vào nhãn', 'Có, qua một protocol', 'Không'],
  ['Trong code trông thế nào?', '«label.text = …»', '«weak var view: …?»', '«@Observable» hoặc «@Published»']], 'Phân biệt MVC, MVP và MVVM')}

MVP ra đời đầu những năm 90. Cái tên MVVM thì do John Gossman ở Microsoft giới thiệu năm 2005, cho một bộ giao diện có sẵn cách tự nối view với dữ liệu. SwiftUI cũng có sẵn cách nối đó, nên MVVM hợp với nó hơn.`],
      v: deps('Tải xong thì ai bảo ai?', 'view=View . model=Model / . ctrl=Controller .', {
        'MVC': [
          ['View báo cú chạm, controller hỏi model.', 'view>ctrl chạm; ctrl>model hỏi', { hot: 'ctrl' }],
          ['Controller biết rõ từng nhãn trong view, và gán chữ cho chúng.', 'ctrl>view gán chữ', { hot: 'view', dim: 'model' }]],
        'MVP': [
          ['View báo cú chạm, presenter hỏi model.', 'view>ctrl chạm; ctrl>model hỏi', { hot: 'ctrl', name: { ctrl: 'Presenter' } }],
          ['Presenter gọi «show(count:)». Nó chỉ thấy một protocol, nên view thật hay view giả đều được.', 'ctrl>view show()', { hot: 'view', dim: 'model', name: { ctrl: 'Presenter' } }]],
        'MVVM': [
          ['View gọi một hàm, view model hỏi model.', 'view>ctrl load(); ctrl>model hỏi', { hot: 'ctrl', name: { ctrl: 'View model' } }],
          ['View model đổi trạng thái của chính nó rồi thôi. View tự đọc lại.', 'view>ctrl đọc', { hot: 'view', dim: 'model', name: { ctrl: 'View model' } }]] }) },
    { t: 'Nối cùng một view model vào SwiftUI và UIKit', s: 'Nối vào màn hình', g: 'm', src: ['ap-state', 'ap-modeldata', 'ap-uiobserve', 'ap-updateprops'], d: [`
Trong SwiftUI, màn hình nào **tạo ra** view model thì giữ nó bằng «@State», và gọi «load()» trong «.task». Màn hình ngắn đi nhiều vì mọi câu «if» đã ở nơi khác:`, swift({ title: 'Hai màn hình, một view model', lib: 1 })`
import SwiftUI
import UIKit

protocol RoomAPI: Sendable {
    func free() async throws -> [String]
}
@MainActor @Observable
final class RoomListModel {
    private(set) var rooms: [String] = []
    private(set) var message: String? = "Đang tải…"
    private let api: any RoomAPI
    init(api: any RoomAPI) { self.api = api }

    func load() async {
        message = "Đang tải…"
        do {
            rooms = try await api.free()
            message = rooms.isEmpty ? "Đã hết phòng" : nil
        } catch {
            message = "Mất mạng, kéo để thử lại"
        }
    }
}

struct RoomListScreen: View {  // SwiftUI
    @State private var model: RoomListModel

    init(api: any RoomAPI) {
        model = RoomListModel(api: api)
    }
    var body: some View {
        List(model.rooms, id: \.self) { Text($0) }
            .overlay {
                if let text = model.message { Text(text) }
            }
            .task { await model.load() }
            .refreshable { await model.load() }
    }
}

final class RoomListController: UIViewController {  // UIKit
    private let model: RoomListModel
    private let label = UILabel()

    init(api: any RoomAPI) {
        model = RoomListModel(api: api)
        super.init(nibName: nil, bundle: nil)
    }
    required init?(coder: NSCoder) { nil }

    override func viewDidLoad() {
        super.viewDidLoad()
        view.addSubview(label)
        Task { await model.load() }
    }
    override func updateProperties() {  // từ iOS 26
        super.updateProperties()
        label.text = model.message ?? model.rooms.joined()
        label.sizeToFit()
    }
}`, `
! Đừng viết «let model = RoomListModel(…)» ngay trong một View. Struct của View được tạo lại rất nhiều lần, và mỗi lần như vậy bạn có một view model mới tinh, mất hết những gì đã tải. «@State» giữ lại object đầu tiên cho tới khi màn hình biến mất.

Trong dự án UIKit viết trước iOS 26, bạn sẽ thấy view model phát tin bằng closure «onChange», bằng «@Published» của Combine hoặc bằng RxSwift. Việc chúng làm giống hệt «updateProperties()» ở trên, là báo cho view biết lúc nào phải đọc lại.`, `
<p>Khoá SwiftUI nói kỹ hơn về từng phần này, gồm <a href="../swiftui/#tai-du-lieu-2">giao việc tải cho model</a> và <a href="../swiftui/#observable-2">vì sao chỉ View vừa đọc mới vẽ lại</a>.</p>`],
      v: seq('Vì sao phải có @State?', 'view=RoomListScreen vm1=Model_1 vm2=Model_2', {
        'Khai báo bằng let': [
          ['0>1 ask tạo mới', 'Màn hình hiện ra và tạo view model đầu tiên.', [['Phòng đang hiện', '0']]],
          ['1>0 data 2 phòng', 'Tải xong, màn hình có hai phòng.', [['Phòng đang hiện', '2']]],
          ['0>2 bad tạo mới', 'View cha vẽ lại, struct này được tạo lại, và một view model rỗng ra đời.', [['Phòng đang hiện', '0', 1]]]],
        'Giữ bằng @State': [
          ['0>1 ask tạo mới', 'Màn hình hiện ra và tạo view model đầu tiên.', [['Phòng đang hiện', '0']]],
          ['1>0 data 2 phòng', 'Tải xong, màn hình có hai phòng.', [['Phòng đang hiện', '2']]],
          ['1>0 safe vẫn là nó', 'View cha vẽ lại, nhưng SwiftUI trả về đúng object cũ.', [['Phòng đang hiện', '2']]]] }) },
    { t: 'Màn hình nào cần view model, màn nào không', s: 'Có cần không?', g: 't', src: ['ap-modeldata', 'ms-mvvm', 'mf-pm'], d: [`
Bạn sẽ gặp người nói SwiftUI không cần view model, và cả người bắt màn hình nào cũng phải có. Trang hướng dẫn quản lý dữ liệu của Apple thì chỉ nói tới **model**, là một class «@Observable» mà View đọc thẳng.

Hai bên thật ra viết cùng một loại class. Class giữ dữ liệu chung cho cả app, như giỏ hàng hay chuyến đi, thì gọi là model. Class giữ trạng thái của **riêng một màn hình**, như đang tải hay thông báo lỗi, thì nhiều đội gọi là view model. Bạn chọn theo số quyết định mà màn hình phải ra:

- Màn có tải dữ liệu, kiểm tra biểu mẫu hay nhiều trạng thái thì viết view model, vì có nhiều điều đáng test.
- Màn chỉ hiện những gì được truyền vào thì để nguyên struct View.
- Một dòng trong danh sách thì hầu như không bao giờ cần, vì nó chỉ nhận một struct rồi vẽ.

! Ba dấu hiệu cho thấy view model đang làm quá việc. Nó «import SwiftUI» để trả về màu và phông chữ. Nó giữ những luật đúng cho mọi màn hình, thay vì để ở model. Và nó dài hơn cả view controller mà nó từng thay thế.

# Đừng viết view model chỉ để chép lại từng thuộc tính của model rồi đưa nguyên cho view. Lớp trung gian đó không quyết định gì, nên không có gì để test, mà thêm một thuộc tính mới thì phải sửa ba tệp.`],
      v: ['sorter', { title: 'Màn này có cần view model không?', ask: 'Màn hình này có đáng viết view model không?', yes: 'Đáng', no: 'Chưa cần', items: [
        { txt: 'Màn tìm phòng, có gõ chữ, chờ kết quả, lỗi mạng và không tìm thấy.', yes: true, why: 'Có ít nhất bốn trạng thái, và trạng thái hiếm là nơi hay sai nhất.' },
        { txt: 'Màn giới thiệu, hiện ảnh và địa chỉ của khách sạn.', yes: false, why: 'Màn này không quyết định gì. Một struct View nhận dữ liệu là đủ.' },
        { txt: 'Dòng phòng trong danh sách, hiện số phòng và giá.', yes: false, why: 'Truyền một struct «Room» vào. Viết view model cho từng dòng chỉ thêm object mà không thêm gì để test.' },
        { txt: 'Biểu mẫu đặt phòng, nút Đặt chỉ sáng khi đủ tên, số điện thoại và ngày.', yes: true, why: 'Câu hỏi “lúc nào nút sáng” có nhiều nhánh, và sai một nhánh là khách không đặt được.' },
        { txt: 'Màn cài đặt với ba công tắc lưu bằng «@AppStorage».', yes: false, why: 'Mỗi công tắc nối thẳng với một giá trị đã lưu. Chưa có quyết định nào nằm giữa.' }] }] }
  ],
  quiz: [
    { q: 'Khách ở nơi sóng yếu thấy app ghi “đã hết phòng”, trong khi khách sạn còn nhiều phòng. Nên xem lại điều gì trước?', a: ['Màn hình xét danh sách rỗng trước khi xét lỗi', 'Server trả về danh sách rỗng lúc đông khách', 'Máy của khách còn giữ dữ liệu từ hôm trước'], c: 0, g: 0, at: 1, w: 'Lúc rớt mạng thì danh sách cũng rỗng, nên hai trường hợp trông giống nhau nếu chỉ nhìn vào mảng. Gom trạng thái vào một enum thì chúng tách hẳn ra, và một bài test bắt được lỗi này trước khi khách gặp.' },
    { q: 'Trong một dự án UIKit, bạn thấy một class có dòng «weak var view: BookingViewProtocol?» và nhiều hàm gọi «view?.show…». Class đó là gì?', a: ['View model trong MVVM', 'Presenter trong MVP', 'Data source của danh sách'], c: 1, g: 1, at: 4, w: 'View model không giữ view, dù qua protocol. Ở đây phải ghi «weak» vì view controller đang giữ presenter, giữ mạnh cả hai chiều thì thành retain cycle.' },
    { q: 'Màn “Giới thiệu” chỉ hiện ảnh, địa chỉ và số điện thoại được truyền vào. Đồng nghiệp muốn viết view model cho giống các màn khác. Bạn nói gì?', a: ['Nên viết, để cả dự án theo một kiểu', 'Nên viết, vì sau này sẽ cần test', 'Chưa cần, vì màn này chưa quyết định gì'], c: 2, g: 2, at: 6, w: 'Class đó sẽ chỉ chép lại ba thuộc tính rồi đưa nguyên cho view. Khi màn có thêm nút gọi điện chỉ sáng trong giờ làm việc thì mới có luật để test, và viết thêm lúc ấy chỉ mất vài phút.' },
    { q: 'Người phỏng vấn hỏi: “MVVM khác MVP ở điểm nào, và em chọn cái nào cho dự án SwiftUI?”', g: 1, at: 4, own: 'Cả hai đều đưa phần quyết định ra khỏi màn hình để test được. Khác nhau ở chiều của mũi tên. Presenter giữ view qua một protocol và gọi từng hàm như «showLoading», nên muốn test phải viết một view giả. View model không biết view, nó chỉ đổi trạng thái của mình, còn view tự đọc lại. SwiftUI đã có sẵn cơ chế tự vẽ lại khi giá trị vừa đọc bị đổi, nên em chọn MVVM. Với màn UIKit cũ mà đội đã dùng MVP thì em giữ nguyên, vì vẫn test tốt.' },
    { q: 'Luật “ở từ 7 đêm bớt 10%” đang nằm trong view model của màn đặt phòng. Màn chuyến đi giờ cũng cần nó. Nên làm gì?', old: 'mvc', at: 6, a: ['Chuyển luật vào struct «Booking» của model', 'Cho màn chuyến đi dùng chung view model đó', 'Chép luật sang view model của màn chuyến đi'], c: 0, w: 'View model là của riêng một màn hình, dùng chung thì hai màn dính vào trạng thái của nhau. Luật nào đúng cho mọi màn hình thì thuộc về model, như đã làm ở chương trước.' }
  ]
}
);

Object.assign(EX, {
'mvc': [
  ex('Đưa luật hoàn tiền ra khỏi màn hình', [EASY, 0], `
Luật hoàn tiền khi huỷ phòng nằm giữa một view controller, nên không ai dám sửa. Bạn chuyển nó vào struct «RefundRule», rồi viết một bài test chạy qua bốn trường hợp còn 72, 48, 24 và 2 giờ.`,
    'Hàm mới chỉ nhận số tiền và số giờ, rồi trả về số tiền hoàn. Nó không nhắc gì tới nhãn.', `
Bốn mốc giờ được kiểm tra trong chớp mắt, không cần tạo màn hình. Mốc đúng 48 và đúng 24 là hai mốc hay sai nhất, vì người viết dễ nhầm giữa «>» và «>=».`,
    swift({ title: 'Đề bài', run: 'Hoàn lại 800.000đ' })`
final class Label { var text = "" }

final class CancelViewController {
    let label = Label()

    func cancelTapped(paid: Int, hoursLeft: Int) {
        var back = 0
        if hoursLeft >= 48 {
            back = paid
        } else if hoursLeft >= 24 {
            back = paid / 2
        }
        label.text = "Hoàn lại \(vnd(back))"
    }
}
let screen = CancelViewController()
screen.cancelTapped(paid: 1_600_000, hoursLeft: 30)
print(screen.label.text)`,
    swift({ title: 'Lời giải', run: '✔ Test "Hoàn tiền theo số giờ còn lại" with 4 test cases passed.\n✔ Test run with 1 test in 0 suites passed.' })`
import Testing

struct RefundRule {  // không biết gì về màn hình
    func refund(paid: Int, hoursLeft: Int) -> Int {
        switch hoursLeft {
        case 48...: paid
        case 24..<48: paid / 2
        default: 0
        }
    }
}
final class Label { var text = "" }

final class CancelViewController {
    let label = Label()
    private let rule = RefundRule()

    func cancelTapped(paid: Int, hoursLeft: Int) {
        let back = rule.refund(
            paid: paid, hoursLeft: hoursLeft)
        label.text = "Hoàn lại \(vnd(back))"
    }
}

@Test("Hoàn tiền theo số giờ còn lại", arguments: [
    (72, 1_600_000), (48, 1_600_000), (24, 800_000), (2, 0)
])
func refund(hours: Int, expected: Int) {
    let back = RefundRule()
        .refund(paid: 1_600_000, hoursLeft: hours)
    #expect(back == expected)
}`),
  ex('Hai màn hình gợi ý ra hai phòng khác nhau', [MID, 2], `
Màn tìm phòng và màn trang chủ chép cùng một đoạn chọn phòng rẻ nhất. Trang chủ quên bỏ phòng đã hết, nên gợi ý phòng 101 không đặt được. Bạn rút phần chọn phòng thành một kiểu chung để hai màn luôn ra cùng một phòng.`,
    'Kiểu mới nhận mảng phòng và số khách, trả về phòng hợp nhất. Hai màn hình chỉ còn gọi nó và hiện chữ.', `
Lỗi biến mất vì chỉ còn một nơi viết luật, không phải vì ai đó nhớ sửa cả hai. Lần tới có thêm điều kiện “phòng không hút thuốc”, bạn sửa đúng một hàm và cả hai màn cùng đổi.`,
    swift({ title: 'Đề bài', run: 'tìm phòng: 201\ntrang chủ: 101' })`
struct Room {
    let number: String, price: Int
    let guests: Int, isFree: Bool
}
let rooms = [
    Room(number: "101", price: 500_000,
         guests: 2, isFree: false),
    Room(number: "201", price: 800_000,
         guests: 2, isFree: true)
]
struct SearchScreen {
    func title(_ rooms: [Room], guests: Int) -> String {
        let best = rooms
            .filter { $0.guests >= guests && $0.isFree }
            .min { $0.price < $1.price }
        return "tìm phòng: \(best?.number ?? "không có")"
    }
}
struct HomeScreen {
    func title(_ rooms: [Room], guests: Int) -> String {
        let best = rooms
            .filter { $0.guests >= guests }  // chép thiếu
            .min { $0.price < $1.price }
        return "trang chủ: \(best?.number ?? "không có")"
    }
}
print(SearchScreen().title(rooms, guests: 2))
print(HomeScreen().title(rooms, guests: 2))`,
    swift({ title: 'Lời giải', run: 'tìm phòng: 201\ntrang chủ: 201' })`
struct Room {
    let number: String, price: Int
    let guests: Int, isFree: Bool
}
let rooms = [
    Room(number: "101", price: 500_000,
         guests: 2, isFree: false),
    Room(number: "201", price: 800_000,
         guests: 2, isFree: true)
]
struct RoomPicker {  // Model, dùng chung
    let guests: Int

    func best(in rooms: [Room]) -> Room? {
        rooms.filter { $0.guests >= guests && $0.isFree }
            .min { $0.price < $1.price }
    }
}
struct SearchScreen {
    func title(_ rooms: [Room], guests: Int) -> String {
        let picker = RoomPicker(guests: guests)
        let best = picker.best(in: rooms)
        return "tìm phòng: \(best?.number ?? "không có")"
    }
}
struct HomeScreen {
    func title(_ rooms: [Room], guests: Int) -> String {
        let picker = RoomPicker(guests: guests)
        let best = picker.best(in: rooms)
        return "trang chủ: \(best?.number ?? "không có")"
    }
}
print(SearchScreen().title(rooms, guests: 2))
print(HomeScreen().title(rooms, guests: 2))`),
  ex('Huy hiệu trên tab không đổi khi thêm phòng', [HARD, 1], `
Bấm thêm phòng thì danh sách đổi mà huy hiệu trên tab vẫn là 0. Bạn sửa sao cho **không controller nào** phải tự gọi «render()» sau khi đổi model, và một controller đã đóng thì không bị giữ lại trong bộ nhớ.`,
    'Để «Trip» giữ danh sách nơi đang nghe, và báo trong «didSet». Closure đưa vào nên giữ «self» yếu.', `
Model là nơi duy nhất biết chắc dữ liệu vừa đổi, nên việc báo tin đặt ở đó thì không sót. Hai nơi nghe không biết nhau, và nơi thứ ba thêm vào cũng không phải sửa gì ở «Trip».`,
    swift({ title: 'Đề bài', run: 'danh sách: 201, huy hiệu: 0' })`
final class Trip {
    private(set) var rooms: [String] = []
    func add(_ room: String) { rooms.append(room) }
}
final class TripListController {
    private let trip: Trip
    private(set) var text = ""

    init(trip: Trip) {
        self.trip = trip
        render()
    }
    func addTapped(_ room: String) {
        trip.add(room)
        render()
    }
    private func render() {
        text = trip.rooms.joined(separator: ", ")
    }
}
final class BadgeController {
    private let trip: Trip
    private(set) var text = ""

    init(trip: Trip) {
        self.trip = trip
        render()
    }
    private func render() { text = "\(trip.rooms.count)" }
}
let trip = Trip()
let list = TripListController(trip: trip)
let badge = BadgeController(trip: trip)
list.addTapped("201")
print("danh sách: \(list.text), huy hiệu: \(badge.text)")`,
    swift({ title: 'Lời giải', run: 'danh sách: 201, huy hiệu: 1\nmàn danh sách đã đóng\nhuy hiệu: 2' })`
final class Trip {
    private var listeners: [() -> Void] = []
    private(set) var rooms: [String] = [] {
        didSet { for run in listeners { run() } }
    }
    func add(_ room: String) { rooms.append(room) }
    func listen(_ run: @escaping () -> Void) {
        listeners.append(run)
        run()
    }
}
final class TripListController {
    private let trip: Trip
    private(set) var text = ""

    init(trip: Trip) {
        self.trip = trip
        trip.listen { [weak self] in self?.render() }
    }
    deinit { print("màn danh sách đã đóng") }
    func addTapped(_ room: String) { trip.add(room) }
    private func render() {
        text = trip.rooms.joined(separator: ", ")
    }
}
final class BadgeController {
    private let trip: Trip
    private(set) var text = ""

    init(trip: Trip) {
        self.trip = trip
        trip.listen { [weak self] in self?.render() }
    }
    private func render() { text = "\(trip.rooms.count)" }
}
let trip = Trip()
let badge = BadgeController(trip: trip)
var list: TripListController? = .init(trip: trip)
list?.addTapped("201")
let shown = list?.text ?? ""
print("danh sách: \(shown), huy hiệu: \(badge.text)")
list = nil  // khách đóng màn danh sách
trip.add("301")
print("huy hiệu: \(badge.text)")`)
],
'mvvm': [
  ex('Kéo để tải lại mà danh sách cũ biến mất', [EASY, 0], `
Khách đang xem danh sách phòng, kéo xuống để tải lại đúng lúc rớt mạng. Cả danh sách biến mất và chỉ còn dòng báo lỗi. Bạn sửa «load()» sao cho lần tải lại bị hỏng thì **danh sách cũ còn nguyên**, kèm dòng báo lỗi.`,
    'Chỉ thay «rooms» khi đã cầm chắc kết quả mới trong tay.', `
Dữ liệu cũ vẫn hữu ích với khách, nên hỏng một lần tải không phải lý do để xoá nó. Tách «rooms» và «problem» thành hai giá trị riêng thì màn hình hiện được cả hai cùng lúc, điều mà một enum bốn trường hợp không làm được. Chọn cách nào là tuỳ màn hình của bạn có cần giữ dữ liệu cũ hay không.`,
    swift({ title: 'Đề bài', run: '["101", "201"] không lỗi\n[] Mất mạng' })`
import Observation

protocol RoomAPI: Sendable {
    func free() async throws -> [String]
}
@MainActor @Observable
final class RoomListModel {
    private(set) var rooms: [String] = []
    private(set) var problem: String?
    private let api: any RoomAPI
    init(api: any RoomAPI) { self.api = api }

    func load() async {
        rooms = []
        problem = nil
        do {
            rooms = try await api.free()
        } catch {
            problem = "Mất mạng"
        }
    }
}
struct Offline: Error {}
actor Flaky: RoomAPI {  // lần đầu tốt, lần sau rớt mạng
    private var calls = 0
    func free() async throws -> [String] {
        calls += 1
        if calls > 1 { throw Offline() }
        return ["101", "201"]
    }
}
let model = RoomListModel(api: Flaky())
for _ in 1...2 {
    await model.load()
    print(model.rooms, model.problem ?? "không lỗi")
}`,
    swift({ title: 'Lời giải', run: '["101", "201"] không lỗi\n["101", "201"] Mất mạng' })`
import Observation

protocol RoomAPI: Sendable {
    func free() async throws -> [String]
}
@MainActor @Observable
final class RoomListModel {
    private(set) var rooms: [String] = []
    private(set) var problem: String?
    private let api: any RoomAPI
    init(api: any RoomAPI) { self.api = api }

    func load() async {
        do {
            rooms = try await api.free()
            problem = nil
        } catch {
            problem = "Mất mạng"  // rooms giữ nguyên
        }
    }
}
struct Offline: Error {}
actor Flaky: RoomAPI {  // lần đầu tốt, lần sau rớt mạng
    private var calls = 0
    func free() async throws -> [String] {
        calls += 1
        if calls > 1 { throw Offline() }
        return ["101", "201"]
    }
}
let model = RoomListModel(api: Flaky())
for _ in 1...2 {
    await model.load()
    print(model.rooms, model.problem ?? "không lỗi")
}`),
  ex('Nút Đặt sáng lên đúng lúc và nói rõ còn thiếu gì', [MID, 0], `
Biểu mẫu đặt phòng có một câu «if» dài trong View, và nút Đặt mờ mà khách không biết vì sao. Bạn chuyển luật đó sang «BookingFormModel», có thêm «hint» là câu nhắc cho lỗi đầu tiên. Rồi viết một bài test cho bốn trường hợp.`,
    'Để «hint» tính ra «nil» khi biểu mẫu đủ, rồi «canBook» chỉ việc hỏi «hint» có phải «nil» không.', `
Nút sáng hay mờ và câu nhắc đến từ cùng một nơi, nên không bao giờ có cảnh nút mờ mà không nói lý do. View chỉ còn hai dòng, một cho «disabled» và một cho câu nhắc.`,
    swift({ title: 'Đề bài', run: 'nút mờ' })`
struct BookingFormScreen {
    var name = "Lan"
    var phone = "09123"
    var nights = 2

    func draw() {  // đóng vai body
        if name.count > 1 && phone.count == 10
            && nights >= 1 && nights <= 30 {
            print("nút sáng")
        } else {
            print("nút mờ")
        }
    }
}
BookingFormScreen().draw()`,
    swift({ title: 'Lời giải', run: '✔ Test "Nút Đặt nói rõ còn thiếu gì" with 4 test cases passed.\n✔ Test run with 1 test in 0 suites passed.' })`
import Testing
import Observation

@MainActor @Observable
final class BookingFormModel {
    var name = ""
    var phone = ""
    var nights = 1

    var hint: String? {
        if name.count < 2 { return "Cho mình xin tên" }
        if phone.count != 10 {
            return "Số điện thoại có 10 số"
        }
        let isValid = (1...30).contains(nights)
        return isValid ? nil : "Từ 1 tới 30 đêm"
    }
    var canBook: Bool { hint == nil }
}

@Test("Nút Đặt nói rõ còn thiếu gì", arguments: [
    ("", "0912345678", 2, "Cho mình xin tên"),
    ("Lan", "09123", 2, "Số điện thoại có 10 số"),
    ("Lan", "0912345678", 0, "Từ 1 tới 30 đêm"),
    ("Lan", "0912345678", 2, nil)
])
@MainActor
func hint(name: String, phone: String,
          nights: Int, expected: String?) {
    let form = BookingFormModel()
    form.name = name
    form.phone = phone
    form.nights = nights
    #expect(form.hint == expected)
    #expect(form.canBook == (expected == nil))
}`),
  ex('Đổi một presenter sang view model', [HARD, 1], `
Màn huỷ phòng viết theo MVP, và đội muốn chuyển nó sang SwiftUI. Bạn đổi «CancelPresenter» thành «CancelModel» theo MVVM, giữ nguyên mọi câu chữ. Bài kiểm tra ở cuối **không được cần** view giả nữa.`,
    'Mỗi hàm «show…» của view trở thành một giá trị mà view đọc. Ba lời gọi cần gom vào một chuỗi «text» và một «Bool».', `
Protocol của view biến mất hẳn, và view giả cũng vậy. Presenter phải nhớ gọi «showButton(true)» sau khi báo lỗi, quên là nút mờ mãi. Trong view model, trạng thái của nút luôn đi cùng câu chữ nên khó quên hơn.`,
    swift({ title: 'Đề bài', run: '["Đang huỷ…", "nút false", "Huỷ xong", "nút true"]' })`
@MainActor
protocol CancelView: AnyObject {
    func showText(_ text: String)
    func showButton(_ isOn: Bool)
}
protocol CancelAPI: Sendable {
    func cancel(_ room: String) async throws
}
@MainActor
final class CancelPresenter {
    weak var view: (any CancelView)?
    private let api: any CancelAPI
    init(api: any CancelAPI) { self.api = api }

    func cancelTapped() async {
        view?.showText("Đang huỷ…")
        view?.showButton(false)
        do {
            try await api.cancel("201")
            view?.showText("Huỷ xong")
        } catch {
            view?.showText("Chưa huỷ được, thử lại nhé")
        }
        view?.showButton(true)
    }
}
struct FakeAPI: CancelAPI {
    func cancel(_ room: String) async throws {}
}
final class SpyView: CancelView {
    private(set) var log: [String] = []
    func showText(_ text: String) { log.append(text) }
    func showButton(_ isOn: Bool) {
        log.append("nút \(isOn)")
    }
}
let spy = SpyView()
let presenter = CancelPresenter(api: FakeAPI())
presenter.view = spy
await presenter.cancelTapped()
print(spy.log)`,
    swift({ title: 'Lời giải', run: 'Huỷ phòng 201? true\nHuỷ xong true\nChưa huỷ được, thử lại nhé true' })`
import Observation

protocol CancelAPI: Sendable {
    func cancel(_ room: String) async throws
}
@MainActor @Observable
final class CancelModel {  // không còn biết view nào
    private(set) var text = "Huỷ phòng 201?"
    private(set) var isButtonOn = true
    private let api: any CancelAPI
    init(api: any CancelAPI) { self.api = api }

    func cancelTapped() async {
        text = "Đang huỷ…"
        isButtonOn = false
        defer { isButtonOn = true }
        do {
            try await api.cancel("201")
            text = "Huỷ xong"
        } catch {
            text = "Chưa huỷ được, thử lại nhé"
        }
    }
}
struct Offline: Error {}
struct FakeAPI: CancelAPI {
    var isOnline = true
    func cancel(_ room: String) async throws {
        if !isOnline { throw Offline() }
    }
}
let model = CancelModel(api: FakeAPI())
print(model.text, model.isButtonOn)
await model.cancelTapped()
print(model.text, model.isButtonOn)

let failed = CancelModel(api: FakeAPI(isOnline: false))
await failed.cancelTapped()
print(failed.text, failed.isButtonOn)`)
]
});
