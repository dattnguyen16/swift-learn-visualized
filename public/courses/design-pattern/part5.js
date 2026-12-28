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
«ListController» đổi model rồi thôi, việc vẽ lại đến từ tin báo. Nhờ vậy chỉ có **một đường** dẫn tới bước vẽ, dù người đổi là nó, là màn hình khác hay là server. Closure của màn đã đóng thì vẫn nằm trong mảng, chỉ là không làm gì nữa. Màn nào mở đóng nhiều lần thì bạn trả về phiếu như ở chương 18.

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
    { t: 'Vì sao mỗi người giải thích MVC một kiểu', s: 'Bản gốc và bản Apple', g: 'k', src: ['wiki-mvc', 'ap-mvc-long', 'mf-ui', 'ap-modeldata', 'ap-model-data'], d: [`
Hỏi “view có được biết model không”, bạn sẽ nghe hai câu trả lời trái nhau, và cả hai đều có gốc. MVC ra đời cùng ngôn ngữ Smalltalk từ cuối những năm 70. Ở bản gốc, view **tự nghe** model và tự vẽ lại.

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

struct RoomSearch {  // từng là 90 dòng trong BookingVC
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
Đây là màn đặt phòng viết bằng UIKit thật, sau khi đã rút hết luật ra ngoài. View nằm trong một kiểu riêng, model là «@Observable», còn view controller có đúng ba hàm ngắn. Phần trong «BookingView» chỉ xếp nhãn và nút vào giữa màn hình, việc mà «VStack» làm hộ bạn trong SwiftUI, nên bạn đọc lướt cũng được:`, swift({ title: 'Toàn bộ view controller của màn đặt phòng', lib: 1 })`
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
    { q: 'Khách thêm một phòng ở màn chi tiết. Quay lại danh sách, «trip.rooms» đã có phòng mới mà màn hình vẫn như cũ. Vì sao?', a: ['Phòng mới còn đang chờ lưu lên server', 'Danh sách thiếu lệnh vẽ lại', 'UIKit chỉ vẽ một lần khi mở app'], c: 1, g: 1, at: 3, w: 'Dữ liệu trong model đã đúng, nên phần thiếu nằm ở đường từ model về view. Controller của danh sách chưa nghe tin model đổi, hoặc nghe rồi mà quên gọi bước vẽ.' },
    { q: 'View controller có 900 dòng, đội chưa muốn đổi kiến trúc và bạn có nửa ngày. Nên làm gì trước?', a: ['Chuyển luật và phép tính sang một struct', 'Chia tệp thành năm extension theo chủ đề', 'Viết lại cả màn hình bằng SwiftUI'], c: 0, g: 2, at: 5, w: 'Chia extension chỉ làm từng tệp trông ngắn lại, object vẫn ôm chừng ấy biến. Phép tính rút ra thì có test ngay, và những lần rút sau được các bài test đó canh giúp.' },
    { q: 'Người phỏng vấn hỏi: “Theo bạn, trong MVC thì view có được biết model không?”', g: 1, at: 4, own: 'Tôi nghĩ còn tuỳ đang nói bản nào. Ở bản gốc trong Smalltalk thì view nghe model và tự vẽ lại. Bản của Apple thì không, view và model đi qua controller để hai phần này dùng lại được ở nơi khác. Cái giá là controller phải lo hết phần nối dây nên dễ phình to. Khi làm UIKit tôi theo bản của Apple, và đưa luật vào model để controller chỉ còn nối nút với model rồi đổi giá trị thành chữ. Sang SwiftUI thì «body» đọc thẳng model nên lại giống bản gốc hơn.' },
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
    { t: 'View model giữ trạng thái và không biết màn hình là ai', s: 'View model', g: 'c', src: ['ms-mvvm', 'mf-pm', 'ap-modeldata', 'ap-urlerror', 'chay'], new: { 'view model': 'Object giữ trạng thái và phần quyết định của một màn hình, không nhắc tới view nào.', MVVM: 'Cách chia màn hình thành model, view và view model, trong đó view đọc trạng thái từ view model.' }, d: [`
Bạn chuyển mọi quyết định sang một object riêng tên là **view model**. Nó giữ đúng một giá trị cho biết màn hình đang ở trường hợp nào, và tự đổi giá trị đó thành câu chữ. View chỉ còn đọc rồi vẽ:`, swift({ title: 'Hỏi view model là biết màn hình hiện gì', run: 'Đang tải…\n2 phòng trống\nChưa tải được, bấm để thử lại' })`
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
        case .failed: "Chưa tải được, bấm để thử lại"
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

Câu báo lỗi ở trên cố ý không đoán lý do, vì server hỏng cũng rơi vào «failed». Muốn nói đúng là mất mạng thì bạn bắt riêng «URLError» có mã «.notConnectedToInternet». Lỗi do task bị huỷ thì bỏ qua, vì lúc đó khách đã rời màn hình.

~ Phòng điều hành khách sạn có một tấm bảng ghi số phòng trống. Màn hình ở sảnh, ở thang máy và loa thông báo đều đọc từ tấm bảng đó. Người ghi bảng không cần biết có bao nhiêu màn hình, và lắp thêm một cái cũng không phải báo họ.`],
      v: deps('Khách mở danh sách phòng', 'view=RoomListView . api=RoomAPI / . vm=RoomListModel .', {
        'Mạng tốt': [
          ['View vừa hiện ra thì gọi «load()», rồi đọc «message» để vẽ.', 'view>vm load()', { hot: 'view', tag: { view: ['Đang tải…', 'amber'] }, kv: [['phase', 'loading']] }],
          ['View model hỏi model. Trong lúc chờ, trạng thái vẫn là đang tải.', 'vm>api free()', { hot: 'vm', tag: { view: ['Đang tải…', 'amber'] }, kv: [['phase', 'loading']] }],
          ['Có kết quả thì view model đổi «phase». Nó không gọi view, vì nó không biết view nào cả.', 'api>vm 2 phòng', { hot: 'vm', tag: { view: ['Đang tải…', 'amber'] }, kv: [['phase', 'loaded', 1]] }],
          ['View đã đọc «message» nên SwiftUI tự vẽ lại nó.', 'view>vm đọc message', { hot: 'view', tag: { view: ['2 phòng trống', 'fin'] }, kv: [['phase', 'loaded']] }]],
        'Rớt mạng': [
          ['View gọi «load()» như mọi lần.', 'view>vm load()', { hot: 'view', tag: { view: ['Đang tải…', 'amber'] }, kv: [['phase', 'loading']] }],
          ['Lời gọi server hỏng, và view model bắt được lỗi.', 'vm!api hỏng', { hot: 'vm', tag: { view: ['Đang tải…', 'amber'] }, kv: [['phase', 'failed', 1]] }],
          ['View vẽ lại với câu chữ của trường hợp lỗi, không lẫn với hết phòng.', 'view>vm đọc message', { hot: 'view', tag: { view: ['Chưa tải được', 'bad'] }, kv: [['phase', 'failed']] }]] }) },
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
        case .failed: "Chưa tải được, bấm để thử lại"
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
    (nil, "Chưa tải được, bấm để thử lại")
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
    { t: 'MVP: presenter cầm view trong tay và ra lệnh', s: 'MVP khác ở đâu', g: 'k', src: ['wiki-mvp', 'mf-ui', 'mf-passive', 'gossman', 'chay'], new: { MVP: 'Cách chia màn hình trong đó presenter quyết định mọi điều và gọi từng hàm của view để hiện ra.', presenter: 'Object nhận thao tác từ view, hỏi model, rồi bảo view hiện gì qua một protocol.' }, d: [`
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
            message = "Chưa tải được phòng"
        }
    }
}

struct RoomListScreen: View {  // SwiftUI
    @State private var model: RoomListModel

    init(api: any RoomAPI) {
        model = RoomListModel(api: api)
    }
    var body: some View {
        List {
            if let text = model.message { Text(text) }
            ForEach(model.rooms, id: \.self) { Text($0) }
        }
        .task { await model.load() }
        .refreshable { await model.load() }  // kéo xuống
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
        view.backgroundColor = .systemBackground
        label.textAlignment = .center
        label.frame = view.bounds
        label.autoresizingMask =
            [.flexibleWidth, .flexibleHeight]
        view.addSubview(label)
        Task { await model.load() }
    }
    override func updateProperties() {  // từ iOS 26
        super.updateProperties()
        label.text = model.message
            ?? model.rooms.joined(separator: ", ")
    }
}`, `
Màn này cho kéo xuống để tải lại, nên view model giữ «rooms» riêng với «message». Tải lại mà hỏng thì danh sách cũ vẫn còn nguyên bên dưới câu báo.

! Đừng viết «let model = RoomListModel(…)» ngay trong một View. Struct của View được tạo lại rất nhiều lần, và mỗi lần như vậy bạn có một view model mới tinh, mất hết những gì đã tải. «@State» giữ lại object đầu tiên cho tới khi màn hình biến mất.

Tuy vậy «init» của View vẫn chạy mỗi lần View cha vẽ lại, tạo ra một view model thừa rồi bỏ đi. Vì vậy «init» của view model chỉ nên cất tham số, còn việc tải để trong «load()».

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
    { q: 'Màn “Giới thiệu” chỉ hiện ảnh, địa chỉ và số điện thoại được truyền vào. Đồng nghiệp muốn viết view model cho giống các màn khác. Bạn nói gì?', a: ['Nên viết, để cả dự án theo một kiểu', 'Nên viết, vì sau này sẽ cần test', 'Để sau, vì màn này chỉ hiện dữ liệu'], c: 2, g: 2, at: 6, w: 'Class đó sẽ chỉ chép lại ba thuộc tính rồi đưa nguyên cho view. Khi màn có thêm nút gọi điện chỉ sáng trong giờ làm việc thì mới có luật để test, và viết thêm lúc ấy chỉ mất vài phút.' },
    { q: 'Người phỏng vấn hỏi: “MVVM khác MVP ở điểm nào, và bạn chọn cái nào cho dự án SwiftUI?”', g: 1, at: 4, own: 'Cả hai đều đưa phần quyết định ra khỏi màn hình để test được. Khác nhau ở chiều của mũi tên. Presenter giữ view qua một protocol và gọi từng hàm như «showLoading», nên muốn test phải viết một view giả. View model không biết view, nó chỉ đổi trạng thái của mình, còn view tự đọc lại. SwiftUI đã có sẵn cơ chế tự vẽ lại khi giá trị vừa đọc bị đổi, nên tôi chọn MVVM. Với màn UIKit cũ mà đội đã dùng MVP thì tôi giữ nguyên, vì vẫn test tốt.' },
    { q: 'Luật “ở từ 7 đêm bớt 10%” đang nằm trong view model của màn đặt phòng. Màn chuyến đi giờ cũng cần nó. Nên làm gì?', old: 'mvc', at: 6, a: ['Chuyển luật vào struct «Booking» của model', 'Cho màn chuyến đi dùng chung view model đó', 'Chép luật sang view model của màn chuyến đi'], c: 0, w: 'View model là của riêng một màn hình, dùng chung thì hai màn dính vào trạng thái của nhau. Luật nào đúng cho mọi màn hình thì thuộc về model, như đã làm ở chương trước.' }
  ]
},
{
  id: 'coordinator', name: 'Coordinator: chuyển màn hình từ một nơi', sum: 'Thêm một màn vào giữa đường mà không sửa các màn khác, và mở đúng màn hình khi khách bấm link.',
  goals: ['Đưa được việc chuyển màn hình ra khỏi từng màn, về một nơi có bài test', 'Tìm và dọn được coordinator bị bỏ lại trong bộ nhớ của dự án UIKit', 'Mở đúng màn hình từ link, kể cả khi khách phải đăng nhập trước'],
  mine: 'Tìm trong dự án mọi dòng có «NavigationLink», «.sheet», «pushViewController» hoặc «present(». Màn hình nào được mở từ hai nơi trở lên? Vẽ các màn đó thành một sơ đồ mũi tên ra giấy, rồi thử viết sơ đồ ấy thành một enum.',
  steps: [
    { t: 'Màn danh sách phải cầm hộ ví cho màn thanh toán', s: 'Màn này mở màn kia', g: 'v', src: ['kh-coord', 'kh-redux', 'hws-coord', 'chay'], d: [`
Danh sách phòng mở màn chi tiết, rồi màn chi tiết mở màn thanh toán. Viết theo cách tự nhiên nhất thì màn nào cũng tự tạo ra màn kế tiếp:`, swift({ title: 'Ba màn hình nối đuôi nhau', run: 'Phòng 201\nTrả tiền phòng 201, ví còn 900.000đ' })`
struct Wallet { let balance: Int }

struct RoomListScreen {
    let wallet: Wallet  // chỉ cầm hộ
    func rowTapped(_ room: String) {
        let next = RoomScreen(room: room, wallet: wallet)
        next.draw()
        next.bookTapped()
    }
}
struct RoomScreen {
    let room: String
    let wallet: Wallet  // cũng chỉ cầm hộ
    func draw() { print("Phòng \(room)") }
    func bookTapped() {
        PaymentScreen(room: room, wallet: wallet).draw()
    }
}
struct PaymentScreen {
    let room: String
    let wallet: Wallet
    func draw() {
        let money = vnd(wallet.balance)
        print("Trả tiền phòng \(room), ví còn \(money)")
    }
}
let wallet = Wallet(balance: 900_000)
RoomListScreen(wallet: wallet).rowTapped("201")`, `
Màn danh sách chẳng dính gì tới tiền, vậy mà phải cầm «wallet» để chuyền cho màn sau của màn sau. Còn «RoomScreen» thì luôn mở thanh toán, nên app của lễ tân muốn dùng lại màn này cũng không được.

Đường đi của app bị xé nhỏ ra từng màn, và mỗi màn chỉ biết đúng một bước kế tiếp. Muốn chen một màn vào giữa thì bạn phải tìm cho ra mọi nơi đang dẫn tới đó.

@ Khách đi từ trang ưu đãi thì được hỏi có ăn sáng không, còn khách đặt lại từ lịch sử chuyến đi thì không, vì có một màn bị quên sửa. App không báo lỗi gì, chỉ có doanh thu bữa sáng thấp hơn dự tính.`],
      v: ripple('Yêu cầu này đụng tới tệp nào?', ['Chen màn bữa sáng', 'Dùng lại màn phòng'], {
        'Màn tự mở màn': ['Màn_phòng Ưu_đãi Chuyến_đi Trả_tiền Bữa_sáng', ['0 1 2 +4', '0'], ['Ba màn cùng mở màn trả tiền, nên cả ba phải đổi sang mở màn bữa sáng trước. Quên một màn thì app vẫn chạy.', 'Lễ tân bấm Đặt xong thì cần tới màn giao chìa khoá. Màn phòng phải thêm một câu «if» để biết mình đang ở app nào.']],
        'Một nơi lo đường đi': ['Màn_phòng Ưu_đãi Chuyến_đi Trả_tiền Bữa_sáng BookingFlow', ['5 +4', ''], ['Chỉ sửa nơi quyết định sau nút Đặt là màn nào. Ba màn kia không hay biết gì.', 'Không phải sửa gì. App lễ tân có đường đi riêng, và nối nút Đặt của màn phòng vào màn giao chìa khoá.']] }) },
    { t: 'Màn hình chỉ báo chuyện vừa xảy ra, một nơi quyết định đi đâu', s: 'Đường đi là một mảng', g: 'm', src: ['kh-redux', 'ap-navstack', 'chay'], new: { coordinator: 'Object giữ đường đi của app. Các màn hình báo cho nó chuyện vừa xảy ra, còn nó quyết định hiện màn nào tiếp theo.', router: 'Tên hay gặp trong dự án SwiftUI cho object giữ mảng đường đi.' }, d: [`
Bạn liệt kê mọi màn hình có thể mở thành một enum, và ghi đường khách đã đi thành một mảng. Một object giữ mảng đó, và màn hình nào muốn đi đâu cũng phải qua nó:`, swift({ title: 'Cả luồng đặt phòng mà chưa cần màn hình nào', run: '["Phòng 201", "Đăng nhập"]\n["Phòng 201", "Trả tiền"]\n["Đặt xong"]' })`
import Observation

enum Route: Hashable {
    case room(String), signIn, payment(String), done

    var title: String {
        switch self {
        case .room(let number): "Phòng \(number)"
        case .signIn: "Đăng nhập"
        case .payment: "Trả tiền"
        case .done: "Đặt xong"
        }
    }
}

@MainActor @Observable
final class BookingFlow {
    var path: [Route] = []
    private var isSignedIn = false

    func roomPicked(_ number: String) {
        path.append(.room(number))
    }
    func bookTapped(_ number: String) {
        path.append(isSignedIn ? .payment(number) : .signIn)
    }
    func signedIn() {
        isSignedIn = true
        guard path.last == .signIn else { return }
        path.removeLast()  // bỏ màn đăng nhập
        if case .room(let number) = path.last {
            bookTapped(number)  // làm tiếp việc đang dở
        }
    }
    func paid() { path = [.done] }
}

let flow = BookingFlow()
flow.roomPicked("201")
flow.bookTapped("201")
print(flow.path.map(\.title))
flow.signedIn()
print(flow.path.map(\.title))
flow.paid()
print(flow.path.map(\.title))`, `
Object này gọi là **coordinator**. Trong dự án SwiftUI bạn cũng hay thấy nó mang tên **router**. Các màn hình không mở màn nào nữa, mà chỉ gọi những hàm như «bookTapped» để báo khách vừa làm gì.

Tên hàm là «bookTapped» chứ không phải «openPayment», vì màn phòng không biết khách đã đăng nhập hay chưa. Đặt tên theo việc khách vừa làm thì câu hỏi “đi đâu tiếp” luôn được trả lời ở một nơi duy nhất.

! Khách có thể vuốt lùi trong lúc chờ server. Vì vậy «signedIn» xem màn cuối còn là màn đăng nhập không rồi mới bỏ. Thiếu dòng «guard» đó thì nó bỏ nhầm màn phòng, còn mảng rỗng thì app dừng đột ngột.

~ Khách làm spa xong, nhân viên spa chỉ nhắn lễ tân một câu “khách 201 xong rồi”. Lễ tân mới biết khách sắp tới giờ ăn tối hay đang chờ xe ra sân bay, nên lễ tân chỉ đường tiếp. Nhân viên spa không cần thuộc lịch của cả khách sạn.`],
      v: deps('Khách bấm Đặt ở màn phòng', 'man1=Màn_phòng man2=Đăng_nhập man3=Trả_tiền / . chi=BookingFlow .', {
        'Chưa đăng nhập': [
          ['Màn phòng chỉ báo “khách vừa bấm Đặt”, rồi hết việc.', 'man1>chi bookTapped', { hot: 'man1', kv: [['path', '[Phòng 201]']] }],
          ['«BookingFlow» thấy khách chưa đăng nhập, nên thêm màn đăng nhập vào mảng.', 'chi>man2 hiện', { hot: 'chi', kv: [['path', '[Phòng 201, Đăng nhập]', 1]] }],
          ['Đăng nhập xong, màn này cũng chỉ báo một câu.', 'man2>chi signedIn', { hot: 'man2', kv: [['path', '[Phòng 201, Đăng nhập]']] }],
          ['«BookingFlow» bỏ màn đăng nhập ra, rồi làm tiếp việc khách đang dở.', 'chi>man3 hiện', { hot: 'chi', kv: [['path', '[Phòng 201, Trả tiền]', 1]] }]],
        'Đã đăng nhập': [
          ['Màn phòng báo đúng câu cũ. Code của nó không đổi một chữ.', 'man1>chi bookTapped', { hot: 'man1', kv: [['path', '[Phòng 201]']] }],
          ['Lần này câu trả lời là màn trả tiền.', 'chi>man3 hiện', { hot: 'chi', dim: 'man2', kv: [['path', '[Phòng 201, Trả tiền]', 1]] }]] }) },
    { t: 'SwiftUI đọc mảng đó và tự bớt phần tử khi khách vuốt lùi', s: 'Nối vào SwiftUI', g: 'c', src: ['ap-navstack', 'ap-navguide', 'ap-navpath'], new: { binding: 'Đường nối hai chiều tới một giá trị nằm ở nơi khác. Bên nhận đọc được và sửa được chính giá trị đó.' }, d: [`
«NavigationStack» nhận một **binding** tới mảng «path», nên hai bên sửa chung một mảng. Bạn chỉ cần một View ở gốc biết mọi màn hình, và nối từng nút vào «BookingFlow»:`, swift({ title: 'View gốc nối đường đi với các màn hình', lib: 1 })`
import SwiftUI

enum Route: Hashable {
    case room(String), payment(String)
}
@MainActor @Observable
final class BookingFlow {
    var path: [Route] = []
    func roomPicked(_ number: String) {
        path.append(.room(number))
    }
    func bookTapped(_ number: String) {
        path.append(.payment(number))
    }
}

struct BookingRoot: View {  // nơi duy nhất biết mọi màn
    @State private var flow = BookingFlow()

    var body: some View {
        NavigationStack(path: $flow.path) {
            RoomListScreen { flow.roomPicked($0) }
                .navigationDestination(for: Route.self) {
                    screen(for: $0)
                }
        }
    }
    @ViewBuilder
    private func screen(for route: Route) -> some View {
        switch route {
        case .room(let number):
            RoomScreen(number: number) {
                flow.bookTapped(number)
            }
        case .payment(let number):
            Text("Trả tiền phòng \(number)")
        }
    }
}
struct RoomListScreen: View {
    let onPick: (String) -> Void
    var body: some View {
        List(["101", "201"], id: \.self) { number in
            Button("Phòng \(number)") { onPick(number) }
        }
    }
}
struct RoomScreen: View {
    let number: String
    let onBook: () -> Void
    var body: some View {
        Button("Đặt phòng \(number)") { onBook() }
    }
}`, `
Khi bạn thêm một phần tử, «NavigationStack» đẩy thêm một màn lên. Khi khách vuốt lùi, nó bỏ phần tử cuối khỏi mảng. Vì vậy «path» luôn khớp với những gì khách đang thấy, mà bạn không phải viết dòng nào cho nút Quay lại.

! Đừng ghi thêm một biến như «currentStep = 2» để nhớ khách đang ở đâu. Khách vuốt lùi thì «path» bớt một phần tử, còn biến đó đứng yên, và từ lúc ấy hai nơi trả lời khác nhau.

Hai điều nữa hay bị hỏi khi làm thật:

- Trong mảng chỉ nên để mã phòng, đừng để cả object phòng. Màn chi tiết tự lấy dữ liệu mới nhất theo mã.
- App có nhiều tab thì mỗi tab giữ một mảng riêng, vì mỗi tab có chồng màn hình của nó.`, `
<p>Nếu «path» còn lạ với bạn, xem lại ${over('swiftui', 'dieu-huong-3', 'chương 16 khoá SwiftUI')} trước khi đi tiếp.</p>`],
      v: seq('Ai sửa mảng path?', 'khach=Khách man=NavigationStack chi=BookingFlow', {
        'Chọn một phòng': [
          ['0>1 ask chạm phòng 201', 'Khách chạm một dòng, và màn danh sách gọi closure «onPick».', [['path', '[]']]],
          ['1>2 ask roomPicked', '«BookingFlow» thêm một phần tử vào mảng.', [['path', '[Phòng 201]', 1]]],
          ['2>1 data path đã đổi', '«NavigationStack» đọc mảng này nên thấy nó vừa đổi, và đẩy màn phòng lên.', [['path', '[Phòng 201]']]]],
        'Vuốt lùi': [
          ['0>1 ask vuốt từ mép', 'Khách vuốt lùi. Không hàm nào của bạn được gọi.', [['path', '[Phòng 201]']]],
          ['1>2 data bớt phần tử cuối', 'SwiftUI tự bỏ phần tử cuối qua binding, nên mảng lại khớp với màn hình.', [['path', '[]', 1]]]] }) },
    { t: 'Coordinator trong dự án UIKit', s: 'Bản UIKit', g: 'm', src: ['kh-redux', 'hws-coord', 'mvvmc', 'chay'], new: { 'MVVM-C': 'MVVM có thêm coordinator. View model lo từng màn hình, còn coordinator lo đường đi giữa các màn.' }, d: [`
UIKit không có mảng «path», nên coordinator phải tự đẩy từng màn lên. Soroush Khanlou giới thiệu cách này cho iOS năm 2015, và nhiều dự án vẫn đang viết như vậy. Ở đây «Nav» và «Screen» đóng vai các class của UIKit để bạn chạy thử được:`, swift({ title: 'Coordinator tạo màn, gắn closure rồi đẩy lên', run: '["Danh sách", "Phòng 201", "Trả tiền 201"]' })`
class Screen {  // đóng vai UIViewController
    let title: String
    init(title: String) { self.title = title }
}
final class RoomListScreen: Screen {
    var onPick: (String) -> Void = { _ in }
}
final class RoomScreen: Screen {
    var onBook: () -> Void = {}
}
final class Nav {  // đóng vai UINavigationController
    private(set) var stack: [Screen] = []
    func push(_ screen: Screen) { stack.append(screen) }
}

final class BookingCoordinator {
    private let nav: Nav
    init(nav: Nav) { self.nav = nav }

    func start() {
        let list = RoomListScreen(title: "Danh sách")
        list.onPick = { [weak self] in self?.showRoom($0) }
        nav.push(list)
    }
    private func showRoom(_ number: String) {
        let screen = RoomScreen(title: "Phòng \(number)")
        screen.onBook = { [weak self] in
            self?.showPayment(number)
        }
        nav.push(screen)
    }
    private func showPayment(_ number: String) {
        nav.push(Screen(title: "Trả tiền \(number)"))
    }
}

let nav = Nav()
let flow = BookingCoordinator(nav: nav)
flow.start()
(nav.stack.last as? RoomListScreen)?.onPick("201")
(nav.stack.last as? RoomScreen)?.onBook()
print(nav.stack.map(\.title))`, `
Ba quy ước dưới đây lặp lại ở hầu hết dự án kiểu này, nên nhận ra chúng là bạn đọc được code của họ:

- «start()» hiện màn đầu tiên của một luồng.
- View controller báo về bằng closure hoặc delegate, và không tự gọi «pushViewController» bao giờ.
- Coordinator cha giữ các coordinator con trong mảng «childCoordinators». Mỗi luồng nhỏ như đăng nhập hay đặt phòng là một con.

Hai chữ «[weak self]» ở trên là bắt buộc. Coordinator giữ «nav», «nav» giữ màn hình, màn hình giữ closure, nên closure mà giữ chặt coordinator nữa thì thành một vòng không ai thoát ra được.

Khi tin tuyển dụng ghi **MVVM-C**, chữ C chính là coordinator. View model lo từng màn hình, còn coordinator lo đường đi giữa các màn.`],
      v: deps('Từ lúc mở luồng tới lúc bấm Đặt', 'chi1=AppCoordinator . hop=Nav / chi2=BookingCoordinator . man=RoomScreen', [
        ['Coordinator của cả app tạo ra coordinator cho luồng đặt phòng, và giữ nó trong «childCoordinators».', 'chi1>chi2 giữ', { hot: 'chi1', dim: 'hop man' }],
        ['Con tạo màn phòng, gắn closure vào, rồi đưa cho «Nav» để đẩy lên.', 'chi2>man tạo; chi2>hop push', { hot: 'chi2' }],
        ['Khách bấm Đặt. Màn phòng gọi closure, và closure chỉ giữ coordinator bằng «weak».', 'man%chi2 onBook; hop>man giữ', { hot: 'man' }],
        ['Coordinator quyết định màn kế tiếp. Màn phòng không biết đó là màn nào.', 'chi2>hop push', { hot: 'chi2', dim: 'man' }]]) },
    { t: 'Khách bấm Quay lại mà coordinator con vẫn còn trong bộ nhớ', s: 'Bấm Quay lại', g: 'c', src: ['kh-back', 'ap-navdelegate', 'ap-navctl', 'chay'], d: [`
Nút Quay lại là của «UINavigationController». Nó tự gỡ màn trên cùng xuống mà không hỏi coordinator nào cả. Thử cho khách mở màn đăng nhập rồi đổi ý ba lần:`, swift({ title: 'Ba lần đổi ý, ba object bị bỏ lại', run: 'luồng đăng nhập còn giữ: 3' })`
final class Nav {  // đóng vai UINavigationController
    private var screens = ["danh sách"]
    func push(_ screen: String) { screens.append(screen) }
    func backTapped() { screens.removeLast() }
}
final class SignInCoordinator {
    private let nav: Nav
    init(nav: Nav) { self.nav = nav }
    func start() { nav.push("đăng nhập") }
}
final class AppCoordinator {
    let nav = Nav()
    private(set) var children: [SignInCoordinator] = []

    func signInTapped() {
        let flow = SignInCoordinator(nav: nav)
        children.append(flow)
        flow.start()
    }
    func signedIn(_ flow: SignInCoordinator) {
        children.removeAll { $0 === flow }
    }
}

let app = AppCoordinator()
for _ in 1...3 {
    app.signInTapped()
    app.nav.backTapped()  // khách đổi ý, bấm lùi
}
print("luồng đăng nhập còn giữ:", app.children.count)`, `
Coordinator cha chỉ bỏ con khi nghe «signedIn», mà khách bấm lùi thì không ai gọi hàm đó. Ngoài tốn bộ nhớ, ba object cũ còn có thể cùng nghe một tin rồi cùng làm một việc ba lần.

UIKit có báo chuyện này, nhưng báo cho **delegate** của nó. Sau mỗi lần đổi màn, bạn bỏ những coordinator con mà màn đầu tiên của nó đã rời khỏi chồng:`, swift({ title: 'Cha nghe delegate để dọn con', lib: 1 })`
import UIKit

@MainActor
final class SignInCoordinator {
    let first = UIViewController()  // màn đầu của luồng
}

@MainActor
final class AppCoordinator: NSObject {
    private let nav = UINavigationController()
    private var children: [SignInCoordinator] = []

    func start() { nav.delegate = self }

    func signInTapped() {
        let flow = SignInCoordinator()
        children.append(flow)
        nav.pushViewController(flow.first, animated: true)
    }
}
extension AppCoordinator: UINavigationControllerDelegate {
    func navigationController(
        _ nav: UINavigationController,
        didShow viewController: UIViewController,
        animated: Bool
    ) {
        children.removeAll {
            !nav.viewControllers.contains($0.first)
        }
    }
}`, `
Hỏi cả chồng như vậy thì khách lùi một màn hay về thẳng màn đầu cũng đều dọn đúng.

Với «NavigationStack» thì không có object con nào phải dọn, vì SwiftUI tự bỏ phần tử khỏi mảng.`],
      v: mix_('Mở màn đăng nhập rồi bấm lùi', [['Khách làm', ['1 lần', '3 lần', '5 lần'], 1], ['Lúc khách lùi', ['không ai báo cha', 'cha nghe didShow'], 0]], (i, fix) => {
        const n = [1, 3, 5][i];
        return { defs: [['Màn đang hiện', 'Danh sách', C.cream], ...Array.from({ length: n }, (_, k) => [`Đăng nhập ${k + 1}`, fix ? 'đã dọn' : 'còn giữ', fix ? C.sage : C.red])], n: fix ? 'Mỗi lần màn đăng nhập rời khỏi chồng, coordinator cha bỏ luôn object của nó.' : n > 1 ? `Khách chỉ thấy màn danh sách, còn trong bộ nhớ có ${n} luồng đăng nhập cùng sống.` : 'Một object thừa thì chưa ai thấy gì, nên lỗi này thường lọt qua lúc thử máy.', rods: [], kv: [['Luồng còn giữ', fix ? 0 : n, !fix]] };
      }, { kv: 1 }) },
    { t: 'Khách bấm link mà chưa đăng nhập', s: 'Link và đăng nhập', g: 'm', src: ['ap-navstack', 'kh-redux', 'chay'], d: [`
Khách nhận tin nhắn có link tới chuyến đi số 7, và bấm vào lúc chưa đăng nhập. Nhiều app cho đăng nhập xong thì đưa về trang chủ, và khách phải tự đi tìm chuyến đi.

Đường đi của bạn là một mảng, nên chỉ cần **cất mảng đích lại**, đợi khách đăng nhập xong rồi mới dùng:`, swift({ title: 'Cất đích lại, đăng nhập xong thì đi tiếp', run: 'true\ntrue' })`
import Observation

enum Route: Hashable { case signIn, trips, trip(Int) }

@MainActor @Observable
final class AppFlow {
    var path: [Route] = []
    private var isSignedIn = false
    private var waiting: [Route]?

    func open(_ target: [Route]) {
        if isSignedIn {
            path = target
        } else {
            waiting = target
            path = [.signIn]
        }
    }
    func signedIn() {
        isSignedIn = true
        path = waiting ?? []
        waiting = nil  // dùng một lần rồi bỏ
    }
}

let flow = AppFlow()
flow.open([.trips, .trip(7)])
print(flow.path == [.signIn])
flow.signedIn()
print(flow.path == [.trips, .trip(7)])`, `
Mảng đích có hai phần tử, nên khách xem xong rồi vuốt lùi thì về danh sách chuyến đi, giống hệt như đã tự bấm tới đó. Thông báo đẩy và widget cũng gọi đúng hàm «open» này.

! Khách thấy màn đăng nhập mà vuốt lùi tức là đã đổi ý, nên lúc đó cũng phải bỏ mảng đã cất. Bản trên chưa làm việc này, và bài tập 3 sẽ cho bạn sửa.`, `
<p>Việc đổi một đường link thành mảng «[Route]» là của những phần nhận link ở ${to('chain-2', 'chương 20')}.</p>`, `
# App có ba bốn màn nối nhau thành một đường thẳng thì «NavigationLink» ngay trong View là đủ. Bạn tách ra khi có hai đường cùng dẫn tới một màn, khi phải mở từ link hay thông báo, hoặc khi muốn test đường đi.`],
      v: seq('Link tới chuyến số 7', 'net=Tin_nhắn chi=AppFlow man=Màn_hình', {
        'Chưa đăng nhập': [
          ['0>1 ask open(chuyến 7)', 'Khách bấm link trong tin nhắn, và app đổi link đó thành mảng đích.', [['waiting', 'trống']]],
          ['1 amber cất mảng đích', 'Khách chưa đăng nhập, nên «AppFlow» cất mảng đích lại.', [['waiting', '[Chuyến đi, Chuyến 7]', 1]]],
          ['1>2 ask đăng nhập', 'Màn đăng nhập hiện ra. Nó không biết khách đang muốn tới đâu.', [['waiting', '[Chuyến đi, Chuyến 7]']]],
          ['2>1 ans signedIn', 'Đăng nhập xong, màn này báo một câu như mọi khi.', [['waiting', '[Chuyến đi, Chuyến 7]']]],
          ['1>2 safe mở chuyến 7', '«AppFlow» lấy mảng đã cất ra dùng, rồi xoá nó đi.', [['waiting', 'trống', 1]]]],
        'Đã đăng nhập': [
          ['0>1 ask open(chuyến 7)', 'Khách bấm cùng đường link đó.', [['waiting', 'trống']]],
          ['1>2 safe mở chuyến 7', 'Mở thẳng, không có gì phải cất.', [['waiting', 'trống']]]] }) }
  ],
  quiz: [
    { q: 'Marketing muốn khách nào đặt phòng cũng thấy màn chọn bữa sáng trước khi trả tiền. Bạn sửa xong, nhưng khách đặt lại từ lịch sử vẫn không thấy màn đó. Vì sao?', a: ['Màn lịch sử tự mở thẳng màn trả tiền', 'Màn bữa sáng gặp lỗi nên tự đóng lại', 'Lịch sử lưu theo phiên bản app cũ'], c: 0, g: 0, at: 1, w: 'Mỗi màn tự mở màn kế tiếp thì đường đi nằm rải rác, và quên một nơi cũng không có lỗi nào báo ra. Khi mọi màn chỉ báo “khách bấm Đặt” cho một object, bạn sửa đúng một dòng.' },
    { q: 'Khách đang ở màn trả tiền, vuốt từ mép để lùi về màn phòng. Mảng «path» của bạn lúc đó thế nào?', a: ['Vẫn đủ phần tử, chờ bạn tự xoá trong code', 'Bớt phần tử cuối, do SwiftUI tự bỏ', 'Về rỗng, vì SwiftUI dựng lại cả chồng'], c: 1, g: 0, at: 3, w: '«NavigationStack» nhận binding chứ không nhận bản sao, nên nó được quyền sửa mảng. Đó cũng là lý do không nên nhớ vị trí của khách ở thêm một biến khác.' },
    { q: 'Bạn mở rồi bấm lùi khỏi màn đăng nhập mười lần. Xcode cho thấy mười object «SignInCoordinator» còn sống. Nên sửa ở đâu?', a: ['Gọi «removeLast» trên chồng màn hình', 'Đổi «childCoordinators» thành biến «weak»', 'Cho cha nghe «didShow» để bỏ con'], c: 2, g: 1, at: 5, w: 'Chồng màn hình đã đúng rồi, chỉ có mảng con là chưa ai dọn. Không giữ chặt con thì lại sinh lỗi ngược lại, vì coordinator biến mất ngay sau khi tạo và các nút trên màn không làm gì nữa.' },
    { q: 'Khách bấm link xem hoá đơn khi chưa đăng nhập. Bạn thiết kế app xử lý thế nào, và test ra sao?', g: 2, at: 6, own: 'Tôi đổi link thành một mảng «[Route]» rồi đưa cho object giữ đường đi. Nếu khách chưa đăng nhập thì object đó cất mảng lại và cho «path» chỉ còn màn đăng nhập. Khi màn đăng nhập báo xong, nó gán mảng đã cất vào «path» rồi xoá bản cất. Khách vuốt lùi khỏi màn đăng nhập thì tôi cũng xoá, để lần đăng nhập sau không nhảy về link cũ. Vì «path» chỉ là một mảng nên tôi test không cần màn hình. Bài test gọi «open», so «path» với màn đăng nhập, gọi «signedIn», rồi so «path» với hoá đơn. Tôi thêm hai test nữa cho lúc đã đăng nhập sẵn và lúc khách đổi ý.' },
    { q: 'Màn phòng, màn đăng nhập và màn trả tiền không biết gì về nhau, tất cả chỉ báo cho «BookingFlow». Cách ghép này là một ví dụ của pattern nào đã học?', old: 'it-gap', at: 2, a: ['Mediator', 'Decorator', 'Composite'], c: 0, w: 'Các bên không nói chuyện trực tiếp mà đi qua một object ở giữa. Cái giá cũng giống như ở chương đó, là object ở giữa dễ phình to, nên app lớn chia nó thành nhiều coordinator con theo từng luồng.' }
  ]
},
{
  id: 'repository', name: 'Repository: gom việc lấy và lưu dữ liệu vào một nơi', sum: 'Server đổi tên trường mà chỉ sửa một tệp, mất mạng vẫn xem được danh sách cũ, và hai màn hình không lệch nhau.',
  goals: ['Viết được repository giấu cách lấy và lưu dữ liệu, kèm bài test', 'Cho màn hình hiện dữ liệu đã lưu trước, rồi thay bằng bản mới', 'Chỉ ra được nơi giữ bản đúng của một loại dữ liệu, và biết lúc nào chưa cần repository'],
  mine: 'Chọn một loại dữ liệu trong app, như đơn hàng hay hồ sơ. Đếm xem bao nhiêu tệp tự gọi server hoặc tự đọc database để lấy nó, và bao nhiêu màn hình đang giữ một bản sao riêng. Mỗi bản sao là một nơi có thể hiện sai.',
  steps: [
    { t: 'Server đổi một trường mà năm màn hình cùng trắng', s: 'Năm màn cùng hỏng', g: 'v', src: ['mf-repo', 'an-data', 'chay'], d: [`
Danh sách phòng, trang chi tiết, chuyến đi, ưu đãi và thanh toán đều cần dữ liệu phòng, và màn nào cũng tự gọi server rồi tự đọc JSON. Hôm nay server gói giá vào một object con, để sau này kèm thêm loại tiền:`, swift({ title: 'Giá đổi hình dạng, cả danh sách không đọc được', run: 'không đọc được price' })`
import Foundation

struct Room: Decodable {  // năm màn hình cùng dùng
    let number: String
    let price: Int
}
let reply = """
    [{"number": "101", "price": {"amount": 500000}}]
    """
do {
    let rooms = try JSONDecoder()
        .decode([Room].self, from: Data(reply.utf8))
    print(rooms.count, "phòng")
} catch DecodingError.typeMismatch(_, let context) {
    let key = context.codingPath.last?.stringValue ?? ""
    print("không đọc được", key)
}`, `
Nếu server chỉ đổi tên trường thì một dòng «CodingKeys» là đủ. Lần này cả hình dạng đã khác, nên «Room» phải chép theo, và mọi màn hình đang viết «room.price» phải đổi thành «room.price.amount». Struct này đang làm hai việc cùng lúc. Nó vừa chép hình dạng JSON của server, vừa là “một căn phòng” theo cách app hiểu.

Tệ hơn, câu hỏi “lấy phòng từ đâu” được trả lời ở năm nơi khác nhau. Muốn lưu danh sách lại để xem lúc mất mạng, bạn phải làm việc đó năm lần.

@ Server lên bản mới lúc nửa đêm, và sáng ra mọi khách mở app đều thấy danh sách trắng. Bạn sửa trong mười phút, nhưng khách phải đợi Apple duyệt rồi tự cập nhật app thì mới hết lỗi.`],
      v: ripple('Yêu cầu này đụng tới tệp nào?', ['Server gói giá vào object con', 'Lưu lại để xem lúc mất mạng'], {
        'Màn tự gọi server': ['Danh_sách Chi_tiết Chuyến_đi Ưu_đãi Trả_tiền', ['0 1 2 3 4', '0 1 2 3 4'], ['Màn nào cũng đọc «room.price» như một con số, nên cả năm màn đều phải sửa.', 'Màn nào cũng phải thêm đoạn đọc bản đã lưu và ghi bản mới. Viết sót một màn thì chỉ màn đó trắng khi rớt mạng.']],
        'Hỏi một repository': ['Danh_sách Chi_tiết Chuyến_đi Ưu_đãi Trả_tiền RoomRepository', ['5', '5'], ['Chỉ nơi đọc JSON phải đổi. Năm màn vẫn viết «room.price» như cũ.', 'Viết một lần trong repository, và cả năm màn cùng xem được lúc mất mạng.']] }) },
    { t: 'Đổi JSON thành kiểu của app ngay ở cửa vào', s: 'DTO', g: 'm', src: ['mf-dto', 'an-data', 'chay'], new: { DTO: 'Data transfer object, struct chép đúng hình dạng dữ liệu của server và chỉ dùng trong phần gọi server.' }, d: [`
Bạn tách struct đó thành hai. **DTO** chép đúng JSON, kể cả những cái tên xấu và những trường có thể thiếu. Còn «Room» là kiểu của app, chỉ có những giá trị mà màn hình dùng được:`, swift({ title: 'Phòng nào không dùng được thì dừng ở cửa', run: 'nhận 3, dùng được 1\n["101"]' })`
import Foundation

struct Room {  // kiểu của app, màn hình nào cũng dùng
    enum Kind: String { case single, double, suite }
    let number: String
    let kind: Kind
    let price: Int
}

struct RoomDTO: Decodable {  // chép đúng JSON của server
    let room_no: String
    let type: String
    let price_vnd: Int?
}
extension Room {
    init?(_ dto: RoomDTO) {
        guard let kind = Kind(rawValue: dto.type),
              let price = dto.price_vnd
        else { return nil }
        number = dto.room_no
        self.kind = kind
        self.price = price
    }
}

let reply = """
    [{"room_no": "101", "type": "single",
      "price_vnd": 500000},
     {"room_no": "201", "type": "double",
      "price_vnd": null},
     {"room_no": "901", "type": "igloo",
      "price_vnd": 900000}]
    """
let list = try JSONDecoder()
    .decode([RoomDTO].self, from: Data(reply.utf8))
let rooms = list.compactMap(Room.init)
print("nhận \(list.count), dùng được \(rooms.count)")
print(rooms.map(\.number))`, `
Phòng 201 chưa có giá, còn phòng 901 thuộc loại mà bản app này chưa biết. Cả hai dừng lại ở «init?», nên không màn hình nào phải tự hỏi “nếu phòng không có giá thì sao”.

! Bỏ qua trong im lặng cũng là một kiểu lỗi. Bạn nên ghi log số phòng bị loại, không thì đến khi khách sạn hỏi “sao phòng 901 không lên app”, chẳng ai biết bắt đầu tìm từ đâu.

Khi JSON và kiểu của app giống hệt nhau, dùng chung một struct cũng được. Bạn tách ra lúc server đặt tên khác, gửi thiếu trường, hoặc trả về giá trị mà app chưa biết.`],
      v: mix_('Một dòng JSON lạ ảnh hưởng tới đâu?', [['Server gửi', ['3 phòng đủ cả', '1 phòng thiếu giá'], 1], ['App đọc bằng', ['thẳng vào Room', 'RoomDTO'], 0]], (bad, dto) => {
        const [got, screen, col] = !bad ? ['3 phòng', 'đủ 3 phòng', C.sage] : dto ? ['2 phòng', 'thiếu 1 phòng', C.amber] : ['lỗi', 'trắng trơn', C.red];
        return { defs: [['Server gửi', '3 phòng', C.cream], ['App đọc được', got, col], ['Khách thấy', screen, col, 1]], n: !bad ? 'Dữ liệu sạch thì hai cách như nhau, nên lúc viết app bạn không thấy khác gì.' : dto ? 'Dòng thiếu giá bị loại ở cửa vào, còn hai phòng kia vẫn hiện bình thường.' : 'Một dòng không đọc được là «decode» báo lỗi cho cả mảng, nên hai phòng tốt cũng mất theo.' };
      }) },
    { t: 'Màn hình xin danh sách phòng mà không hỏi nó từ đâu ra', s: 'Repository', g: 'c', src: ['mf-repo', 'an-data', 'chay'], new: { repository: 'Object lo lấy, lưu và gộp một loại dữ liệu. Phần còn lại của app chỉ xin dữ liệu, không biết nó đến từ mạng hay từ máy.' }, d: [`
**Repository** là object duy nhất biết dữ liệu của một loại đang nằm ở đâu. Martin Fowler tả nó như một bộ sưu tập nằm sẵn trong bộ nhớ, để phần còn lại của app cứ thế mà xin:`, swift({ title: 'Hai màn mở lần lượt, một lần hỏi server', run: 'hỏi server\ndanh sách có 2 phòng\nbản đồ có 2 phòng' })`
struct Room: Sendable { let number: String }

protocol RoomRepository: Sendable {  // màn hình chỉ biết nó
    func rooms() async throws -> [Room]
}
protocol RoomAPI: Sendable {
    func fetch() async throws -> [Room]
}

actor CachedRooms: RoomRepository {
    private var saved: [Room]?
    private let api: any RoomAPI
    init(api: any RoomAPI) { self.api = api }

    func rooms() async throws -> [Room] {
        if let saved { return saved }
        let fresh = try await api.fetch()
        saved = fresh
        return fresh
    }
}

struct ServerAPI: RoomAPI {
    func fetch() async throws -> [Room] {
        print("hỏi server")
        return [Room(number: "101"), Room(number: "201")]
    }
}
let repo: any RoomRepository = CachedRooms(api: ServerAPI())
for screen in ["danh sách", "bản đồ"] {
    let rooms = try await repo.rooms()
    print(screen, "có", rooms.count, "phòng")
}`, `
<p>Bản này mới đủ để thấy ý chính. Hai màn mở <strong>cùng lúc</strong> thì server vẫn bị hỏi hai lần, và ${to('phong-van-4', 'chương 31')} có cách chặn. Danh sách cũng được nhớ tới khi khách tắt app, nên app thật cần có lúc tải lại, như khi khách kéo danh sách xuống.</p>`, `
~ Bếp cần khăn sạch thì gọi cho bộ phận buồng phòng. Khăn lấy từ kho tầng ba, từ xưởng giặt hay mượn của khách sạn bên cạnh là việc của họ. Xưởng giặt đổi chủ thì bếp cũng không cần biết.

Bên trong một repository thường có gateway để gọi server và có một nơi lưu trên máy. Bảng này giúp bạn chọn tên cho đúng khi viết một lớp bọc mới:

${grid('Tên|Trả lời câu hỏi nào|Ví dụ trong khoá', [
  ['Gateway', 'Gọi dịch vụ bên ngoài này thế nào?', '«Payment», chương 10'],
  ['Facade', 'Làm trọn một việc thì cần những bước nào?', '«BookingDesk», chương 11'],
  ['Repository', 'Dữ liệu loại này đang ở đâu, bản nào đúng?', '«CachedRooms», chương này']], 'Phân biệt gateway, facade và repository')}

! Repository mà trả về «RoomDTO» thì coi như chưa có. Màn hình lại phải biết «room_no» là gì, và lần tới server đổi tên trường thì năm màn lại cùng hỏng.`],
      v: deps('Màn hình xin danh sách phòng', 'man=Danh_sách . api=RoomAPI / . kho=CachedRooms .', {
        'Lần đầu': [
          ['Màn hình gọi «rooms()». Nó không biết sau đó có gì.', 'man>kho rooms()', { hot: 'man', dim: 'api', kv: [['Đã lưu', 'chưa có']] }],
          ['Repository chưa có gì nên hỏi server.', 'kho>api fetch()', { hot: 'kho', kv: [['Đã lưu', 'chưa có']] }],
          ['Có kết quả, nó cất một bản rồi đưa cho màn hình.', 'kho>man 2 phòng', { hot: 'kho', dim: 'api', kv: [['Đã lưu', '2 phòng', 1]] }]],
        'Lần sau': [
          ['Màn bản đồ gọi đúng hàm đó.', 'man>kho rooms()', { hot: 'man', dim: 'api', name: { man: 'Bản đồ' }, kv: [['Đã lưu', '2 phòng']] }],
          ['Repository trả lời ngay từ bản đã cất, và server không phải làm gì.', 'kho>man 2 phòng', { hot: 'kho', dim: 'api', name: { man: 'Bản đồ' }, kv: [['Đã lưu', '2 phòng']] }]] }) },
    { t: 'Hiện danh sách đã lưu trước, rồi thay bằng bản mới', s: 'Bản cũ rồi bản mới', g: 'm', src: ['an-data', 'an-arch', 'chay'], new: { 'offline-first': 'Cách làm app luôn đọc từ dữ liệu trên máy trước, còn mạng chỉ để cập nhật dữ liệu đó.' }, d: [`
Khách mở app lần thứ hai mà vẫn phải nhìn vòng xoay thì hơi phí, vì danh sách hôm qua còn trên máy. Repository có thể trả lời **hai lần**, lần đầu bằng bản đã lưu và lần sau bằng bản vừa tải. Bạn dùng «AsyncThrowingStream», vì nó đưa ra được nhiều giá trị và báo được cả lỗi:`, swift({ title: 'Trả lời ngay, rồi trả lời lại khi có bản mới', run: 'có mạng\n  hiện giá 500000\n  hiện giá 550000\nrớt mạng\n  hiện giá 500000\nrớt mạng, chưa có gì lưu sẵn\n  báo lỗi cho khách' })`
struct Room: Sendable { let number: String, price: Int }

protocol RoomAPI: Sendable {
    func fetch() async throws -> [Room]
}
actor RoomRepository {
    private var saved: [Room]  // bản đã lưu trên máy
    private let api: any RoomAPI

    init(saved: [Room], api: any RoomAPI) {
        self.saved = saved
        self.api = api
    }
    func rooms() -> AsyncThrowingStream<[Room], any Error> {
        AsyncThrowingStream { stream in
            if !saved.isEmpty { stream.yield(saved) }
            Task {
                do {
                    saved = try await api.fetch()
                    stream.yield(saved)
                    stream.finish()
                } catch {  // có bản cũ để xem thì thôi
                    let old = !saved.isEmpty
                    stream.finish(throwing: old ? nil : error)
                }
            }
        }
    }
}

struct Offline: Error {}
struct FakeAPI: RoomAPI {
    var isOnline = true
    func fetch() async throws -> [Room] {
        guard isOnline else { throw Offline() }
        return [Room(number: "101", price: 550_000)]
    }
}
func show(
    _ name: String, saved: [Room], api: FakeAPI
) async {
    print(name)
    let repo = RoomRepository(saved: saved, api: api)
    do {
        for try await rooms in await repo.rooms() {
            print("  hiện giá", rooms[0].price)
        }
    } catch { print("  báo lỗi cho khách") }
}
let old = [Room(number: "101", price: 500_000)]
let offline = FakeAPI(isOnline: false)
await show("có mạng", saved: old, api: FakeAPI())
await show("rớt mạng", saved: old, api: offline)
await show(
    "rớt mạng, chưa có gì lưu sẵn", saved: [], api: offline
)`, `
Rớt mạng thì khách vẫn có danh sách để xem, còn chưa có gì lưu sẵn thì màn hình nhận được lỗi để báo. Cách làm này tên là **offline-first**. Trong app thật, «saved» nằm trong SwiftData hoặc một tệp, nên tắt app mở lại vẫn còn.

Chương này có tới ba cách dùng bản đã lưu, và bạn chọn theo dữ liệu đổi nhanh hay chậm:

${grid('Cách dùng|Hợp với|Gặp ở', [
  ['Có bản cũ thì trả luôn', 'Dữ liệu ít đổi, như địa chỉ khách sạn', to('repository-3', 'bước 3')],
  ['Hỏi server trước, hỏng mới lấy bản cũ', 'Dữ liệu hay đổi, như giá phòng', `Bài tập 2, ${to('du-an-3', 'chương 32')}`],
  ['Hiện bản cũ ngay, rồi thay bằng bản mới', 'Màn khách mở mỗi ngày', 'Bước này']], 'Ba cách dùng bản đã lưu và loại dữ liệu hợp với từng cách')}

! Bản cũ có thể sai, nên đừng dùng nó cho việc cần đúng ngay. Lúc khách bấm trả tiền, app hỏi lại server giá và số phòng còn trống. Ở danh sách, bạn ghi thêm “cập nhật lúc 9:00” để khách biết mình đang xem bản nào.`, `
<p>Khoá SwiftData làm trọn phần lưu này ở ${over('swiftdata', 'tu-server', 'chương 19')}, kể cả khi server báo một dòng đã bị xoá.</p>`],
      v: ['timeline', { title: 'Khách mở app lần thứ hai', unit: 'giây', tick: 1, keys: { wait: 'màn hình trống', other: 'bản đã lưu', run: 'bản mới', block: 'báo lỗi' }, modes: [
        { name: 'Đợi server', note: 'Hai giây đầu khách nhìn vòng xoay, dù danh sách hôm qua còn trên máy.', lanes: [{ n: 'Màn hình', segs: [[0, 2, 'đang tải', 'wait'], [2, 3, 'bản mới', 'run']] }] },
        { name: 'Bản cũ trước', note: 'Khách xem được ngay. Hai giây sau bản mới thay vào, và thường chỉ vài dòng thay đổi.', lanes: [{ n: 'Màn hình', segs: [[0, 2, 'bản cũ', 'other'], [2, 3, 'bản mới', 'run']] }] },
        { name: 'Rớt mạng', note: 'Đợi server thì khách chỉ thấy lỗi. Có bản cũ thì khách vẫn xem được số phòng và địa chỉ.', lanes: [{ n: 'Đợi server', segs: [[0, 2, 'đang tải', 'wait'], [2, 3, 'lỗi mạng', 'block']] }, { n: 'Bản cũ trước', segs: [[0, 5, 'bản cũ', 'other']] }] }] }] },
    { t: 'Hai màn hình không lệch nhau vì chỉ có một bản', s: 'Một bản đúng', g: 'c', src: ['an-arch', 'an-data', 'chay'], new: { 'single source of truth': 'Nơi duy nhất giữ bản đúng của một loại dữ liệu. Chỉ nơi đó được sửa, mọi nơi khác đọc từ nó.' }, d: [`
Khách thả tim ở trang chi tiết, lùi ra trang chủ thì số phòng đã thích vẫn như cũ. Lỗi này hầu như luôn do **mỗi màn giữ một bản sao**. Cách chữa là chọn đúng một nơi được phép sửa, còn các màn chỉ đọc từ đó:`, swift({ title: 'Thả tim một lần, hai màn cùng đúng', run: 'chưa thích | 0 phòng\nđã thích | 1 phòng' })`
import Observation

@MainActor @Observable
final class FavoriteRooms {  // nơi duy nhất được sửa
    private(set) var numbers: Set<String> = []

    func toggle(_ number: String) {
        if numbers.remove(number) == nil {
            numbers.insert(number)
        }
    }
}

@MainActor
struct RoomModel {  // màn chi tiết
    let number: String
    let favorites: FavoriteRooms
    var heart: String {
        favorites.numbers.contains(number)
            ? "đã thích" : "chưa thích"
    }
    func heartTapped() { favorites.toggle(number) }
}
@MainActor
struct HomeModel {  // màn trang chủ
    let favorites: FavoriteRooms
    var badge: String { "\(favorites.numbers.count) phòng" }
}

let favorites = FavoriteRooms()
let room = RoomModel(number: "201", favorites: favorites)
let home = HomeModel(favorites: favorites)
print(room.heart, "|", home.badge)
room.heartTapped()
print(room.heart, "|", home.badge)`, `
Người ta gọi nơi đó là **single source of truth**. «private(set)» làm cho các màn không sửa thẳng được, chúng phải nhờ qua «toggle». Khi có lỗi, bạn chỉ cần xem một hàm thay vì lục khắp dự án.

Còn «heart» và «badge» là giá trị **tính ra** từ bản đúng, không phải bản sao, nên chúng không bao giờ cũ. App nào có lưu trên máy thì bản đúng thường là database, và kết quả từ server cũng được ghi vào đó trước rồi màn hình mới đọc.`],
      v: deps('Khách thả tim ở màn chi tiết', 'man1=Trang_chủ . man2=Chi_tiết / . kho=FavoriteRooms .', {
        'Mỗi màn một bản': [
          ['Hai màn tải về hai bản giống nhau rồi mỗi màn giữ riêng.', 'kho>man1 bản 1; kho>man2 bản 2', { tag: { man1: ['0 phòng', 'idle'], man2: ['chưa thích', 'idle'] } }],
          ['Khách thả tim. Màn chi tiết đổi bản của nó và báo cho server.', 'man2>kho lưu', { hot: 'man2', tag: { man1: ['0 phòng', 'idle'], man2: ['đã thích', 'fin'] } }],
          ['Khách lùi ra trang chủ. Màn này vẫn đọc bản 1, nên hiện sai cho tới khi tải lại.', '', { hot: 'man1', tag: { man1: ['0 phòng', 'bad'], man2: ['đã thích', 'fin'] } }]],
        'Một bản chung': [
          ['Khách thả tim. Màn chi tiết không tự đổi gì, chỉ nhờ «toggle».', 'man2>kho toggle', { hot: 'man2', tag: { man1: ['0 phòng', 'idle'], man2: ['chưa thích', 'idle'] } }],
          ['Bản duy nhất vừa đổi, và cả hai màn cùng đọc từ nó.', 'man1>kho đọc; man2>kho đọc', { hot: 'kho', tag: { man1: ['1 phòng', 'fin'], man2: ['đã thích', 'fin'] } }]] }) },
    { t: 'Dữ liệu nào cần repository, dữ liệu nào chưa', s: 'Có cần không?', g: 't', src: ['an-reco', 'an-data', 'ap-query', 'mf-repo'], d: [`
Repository đáng viết khi nó có việc để làm, như gộp mạng với máy, đổi DTO sang kiểu của app, hay giữ bản đúng cho nhiều màn. Nếu nó chỉ gọi lại đúng một hàm của lớp bên dưới thì đó là một tệp thừa.

Tài liệu của Android chọn khác. Họ khuyên lúc nào cũng viết repository, kể cả khi mới có một nguồn dữ liệu. Với app nhỏ trên iOS thì view model gọi thẳng một protocol như ở chương 24 là đủ, tới khi màn thứ hai cần cùng dữ liệu hãy tách ra.

! Đừng gom mọi loại dữ liệu vào một «DataRepository». Nó sẽ giống hệt class ôm hết việc ở chương 2. Phòng, đơn đặt và khách nên có ba repository riêng, vì chúng đổi vì những lý do khác nhau.

# App chỉ lưu trên máy bằng SwiftData thì chưa cần repository. «@Query» đã đọc, lọc, sắp xếp và báo cho View mỗi khi dữ liệu đổi. Bọc thêm một lớp là bạn mất những việc có sẵn đó và phải tự viết lại.`, `
<p>Nếu bạn chưa dùng «@Query» bao giờ, xem ${over('swiftdata', 'query-1', 'chương 8 khoá SwiftData')}. Muốn cho màn hình dùng bản giả trong test hay Preview thì cả hai cách đều làm được, bằng một protocol hoặc bằng một database chỉ nằm trong bộ nhớ.</p>`],
      v: ['decide', { title: 'Dữ liệu này nên để ở đâu?', nodes: {
        start: { q: 'Dữ liệu có lấy từ server không?', y: 'net', n: 'local' },
        net: { q: 'Có từ hai màn cùng dùng, hoặc cần xem lúc mất mạng?', y: 'repo', n: 'gate' },
        local: { q: 'App có đang dùng SwiftData không?', y: 'query', n: 'store' },
        repo: { r: 'Viết repository', d: 'Nó giữ bản đúng, lưu lại trên máy và đổi DTO sang kiểu của app. Các màn chỉ thấy một protocol.' },
        gate: { r: 'Một protocol gọi server là đủ', d: 'View model gọi thẳng protocol đó như ở chương 24. Khi màn thứ hai cần cùng dữ liệu thì tách repository ra.' },
        query: { r: 'Dùng thẳng @Query', d: 'SwiftData đã lo đọc, lọc và báo khi có thay đổi. Luật tính toán thì để ở model.' },
        store: { r: 'Một class nhỏ lo đọc và ghi', d: 'Bọc phần đọc ghi tệp hoặc UserDefaults vào một class, để cả app chỉ có một nơi biết tên khoá và tên tệp.' } } }] }
  ],
  quiz: [
    { q: 'Server đổi «room_no» thành «number». App đã có «RoomDTO» và năm màn hình dùng «Room». Bạn sửa gì?', a: ['Chỉ «RoomDTO» và hàm đổi nó sang «Room»', 'Tên thuộc tính trong «Room» và năm màn', 'Hàm «rooms()» trong protocol của repository'], c: 0, g: 0, at: 2, w: 'Kiểu của app không đổi, vì căn phòng vẫn là căn phòng đó. DTO là tệp duy nhất được phép xấu và hay đổi, nên mọi thay đổi của server dừng lại ở đấy.' },
    { q: 'Hôm qua khách đã xem danh sách phòng. Hôm nay khách mở app dưới hầm xe, không có sóng. Màn hình nên hiện gì?', a: ['Trang báo lỗi kèm nút thử lại', 'Danh sách hôm qua, kèm giờ cập nhật', 'Vòng xoay cho tới khi có mạng'], c: 1, g: 1, at: 4, w: 'Có dữ liệu cũ mà vẫn hiện trang lỗi thì khách mất cả địa chỉ khách sạn đang cần. Ghi rõ giờ cập nhật để khách biết giá có thể đã khác, còn lúc trả tiền thì app hỏi lại server.' },
    { q: 'Khách đổi tên trong hồ sơ, quay ra trang chủ vẫn thấy tên cũ, tắt app mở lại mới đúng. Lỗi nhiều khả năng nằm ở đâu?', a: ['Server lưu tên mới quá chậm', 'SwiftUI quên vẽ lại trang chủ', 'Trang chủ giữ một bản sao riêng'], c: 2, g: 2, at: 5, w: 'Mở lại app thì trang chủ tải bản mới nên mới đúng. Cho cả hai màn đọc từ cùng một object thì không cần hàm “làm mới” nào nữa.' },
    { q: 'App ghi chú của bạn chỉ lưu trên máy bằng SwiftData. Đồng nghiệp đề nghị viết «NoteRepository» bọc quanh «ModelContext» cho đúng kiến trúc. Bạn trả lời thế nào?', g: 2, at: 6, own: 'Tôi sẽ hỏi lớp bọc đó làm thêm việc gì. App chỉ có một nguồn dữ liệu là database trên máy, và «@Query» đã lọc, sắp xếp rồi tự báo cho View khi dữ liệu đổi. Bọc lại thì nhóm tôi phải tự viết phần báo tin mà không được thêm gì. Test vẫn làm được với database chỉ nằm trong bộ nhớ. Khi app bắt đầu đồng bộ với server của mình thì tôi sẽ viết repository, vì lúc đó có hai nguồn cần gộp và cần quyết định bản nào đúng.' },
    { q: 'Bạn muốn test rằng gọi «rooms()» lần thứ hai thì không hỏi server nữa. Nên đưa vào repository loại bản giả nào?', old: 'dependency-injection', at: 3, a: ['Spy, vì nó đếm được số lần bị gọi', 'Dummy, vì lần hai chỉ dùng bản đã giữ', 'Stub, vì nó luôn trả về hai phòng'], c: 0, w: 'Trả về đúng danh sách chưa chứng minh được gì, vì hỏi server hai lần cũng ra danh sách đó. Bài test phải hỏi bản giả xem nó bị gọi mấy lần.' }
  ]
},
{
  id: 'mot-chieu', name: 'Redux và TCA: mọi thay đổi đi qua một hàm', sum: 'Phát lại đúng những gì khách đã bấm để tìm lỗi, và đọc được dự án viết bằng thư viện TCA.',
  goals: ['Viết được state, action và reducer cho một màn hình, kể cả khi phải gọi server', 'Tìm lỗi bằng cách ghi lại và phát lại chuỗi action', 'Đọc được một màn hình viết bằng TCA, và biết dự án nào nên hay chưa nên dùng'],
  mine: 'Chọn màn hình hay sinh lỗi khó hiểu nhất trong app. Đếm xem bao nhiêu nơi gán giá trị cho cùng một biến trạng thái, tính cả trong closure và «didSet». Rồi viết ra giấy mọi chuyện có thể xảy ra trên màn đó, mỗi chuyện một dòng. Danh sách ấy chính là enum «Action» của bạn.',
  steps: [
    { t: 'Nút Đặt mờ mãi mà không biết hàm nào làm nó mờ', s: 'Năm hàm cùng ghi', g: 'v', src: ['rx-core', 'an-udf', 'chay'], d: [`
Màn đặt phòng có biến «isBusy». Khi nó là «true» thì nút Đặt mờ đi để khách không bấm hai lần. Có năm hàm cùng được đổi giá trị của biến này:`, swift({ title: 'Một hàm thoát sớm và quên trả lại', run: 'Chọn ít nhất 1 đêm\nnút Đặt vẫn mờ' })`
struct BookingScreen {
    var nights = 0
    var isBusy = false
    var message = ""

    mutating func bookTapped() {
        isBusy = true
        guard nights > 0 else {
            message = "Chọn ít nhất 1 đêm"
            return
        }
        message = "Đang đặt…"
    }
    mutating func booked() {
        isBusy = false
        message = "Đặt xong"
    }
    mutating func failed() {
        isBusy = false
        message = "Chưa đặt được"
    }
    mutating func couponTapped() { isBusy = true }
    mutating func couponChecked() { isBusy = false }
}
var screen = BookingScreen()
screen.bookTapped()
screen.nights = 2  // khách làm theo lời nhắc
print(screen.message)
print("nút Đặt", screen.isBusy ? "vẫn mờ" : "sáng")`, `
Đọc kỹ thì thấy «return» nằm sau dòng gán «true». Nhưng lúc nhận báo lỗi, bạn chỉ có một câu “nút Đặt bị mờ”. Bạn không biết hàm nào ghi sau cùng, và cũng không biết khách đã bấm những gì trước đó.

Ở app thật, năm hàm này nằm ở nhiều tệp, có hàm chạy khi server trả lời, có hàm chạy khi khách kéo xuống để tải lại. Càng nhiều nơi được ghi vào một biến thì càng nhiều thứ tự có thể xảy ra.

@ App không dừng và nhật ký lỗi trống trơn. Khách làm đúng theo lời nhắc mà nút vẫn mờ, nên họ thoát ra rồi đặt ở app khác.`],
      v: deps('Ai được ghi vào isBusy?', 'hop1=bookTapped hop2=booked hop3=failed / hop4=couponTapped kho=isBusy hop5=couponChecked', [
        ['Năm hàm cùng có quyền ghi vào một biến.', 'hop1>kho; hop2>kho; hop3>kho; hop4>kho; hop5>kho', { kv: [['isBusy', 'false']] }],
        ['Khách bấm Đặt khi chưa chọn đêm nào. Hàm này ghi «true» rồi thoát sớm.', 'hop1!kho true', { hot: 'hop1', dim: 'hop2 hop3 hop4 hop5', kv: [['isBusy', 'true', 1]] }],
        ['Khách chọn 2 đêm theo lời nhắc. Không hàm nào chạy để trả nó về «false».', '', { hot: 'kho', tag: { kho: ['nút vẫn mờ', 'bad'] }, kv: [['isBusy', 'true', 1]] }],
        ['Nhìn vào chữ «true» thì không biết ai vừa ghi. Bạn phải đọc cả năm hàm rồi đoán thứ tự.', 'hop1!kho; hop2!kho; hop3!kho; hop4!kho; hop5!kho', { kv: [['isBusy', 'true', 1]] }]]) },
    { t: 'Một hàm duy nhất đổi trạng thái, và chỉ đổi theo action', s: 'State, action, reducer', g: 'k', src: ['rx-three', 'rx-core', 'chay'], new: { action: 'Giá trị mô tả một chuyện vừa xảy ra, như khách bấm nút hay server vừa trả lời.', reducer: 'Hàm nhận trạng thái hiện tại và một action, rồi cho ra trạng thái tiếp theo.', Redux: 'Thư viện cho web làm cho cách viết state, action, reducer trở nên phổ biến.' }, d: [`
Bạn gom mọi giá trị của màn hình vào một struct «State», rồi liệt kê mọi chuyện có thể xảy ra thành enum «Action». Một hàm duy nhất, gọi là **reducer**, nhận cả hai và quyết định trạng thái mới:`, swift({ title: 'Cả màn đặt phòng nằm trong một câu switch', run: 'nút sáng: Chọn ít nhất 1 đêm\nnút sáng: Bấm Đặt để giữ phòng\nnút mờ: Đang đặt…\nnút sáng: Đặt xong' })`
struct BookingFeature {
    struct State: Equatable {
        var nights = 0
        var isBusy = false
        var message = "Mời bạn chọn số đêm"
    }
    enum Action {  // mọi chuyện có thể xảy ra ở màn này
        case nightsChanged(Int)
        case bookTapped, booked, failed
    }

    func reduce(_ state: inout State, _ action: Action) {
        switch action {
        case .nightsChanged(let nights):
            state.nights = nights
            state.message = "Bấm Đặt để giữ phòng"
        case .bookTapped where state.nights < 1:
            state.message = "Chọn ít nhất 1 đêm"
        case .bookTapped:
            state.isBusy = true
            state.message = "Đang đặt…"
        case .booked:
            state.isBusy = false
            state.message = "Đặt xong"
        case .failed:
            state.isBusy = false
            state.message = "Chưa đặt được"
        }
    }
}

let feature = BookingFeature()
var state = BookingFeature.State()
let actions: [BookingFeature.Action] = [
    .bookTapped, .nightsChanged(2), .bookTapped, .booked
]
for action in actions {
    feature.reduce(&state, action)
    let button = state.isBusy ? "nút mờ" : "nút sáng"
    print("\(button): \(state.message)")
}`, `
Nhánh “chưa chọn đêm” và nhánh “đang đặt” giờ là hai dòng «case» riêng, nên lỗi ở bước trước khó lặp lại. Có viết sai thì bạn cũng chỉ phải xem một hàm.

View model ở chương 24 cũng gom thay đổi vào vài hàm. Điểm khác là ở đây mỗi thay đổi còn là **một giá trị**. Bạn cất được nó vào mảng, ghi vào nhật ký và chạy lại, và bước 5 sẽ dùng đúng điều đó để tìm lỗi.

Cách viết này nổi tiếng nhờ **Redux**, một thư viện bên web. Bạn thử bấm các action bên cạnh theo thứ tự bất kỳ, kể cả những thứ tự vô lý.`],
      v: reducer('Bấm action theo thứ tự bạn thích', { n: 0, b: 0, t: 'chọn số đêm' }, {
        nightsChanged: ['Chọn 2 đêm', s => ({ ...s, n: 2, t: 'bấm Đặt' }), 'nightsChanged(2)'],
        bookTapped: ['Bấm Đặt', s => s.n < 1 ? { ...s, t: 'chọn ít nhất 1' } : { ...s, b: 1, t: 'đang đặt' }],
        booked: ['Server nhận đơn', s => ({ ...s, b: 0, t: 'đặt xong' })],
        failed: ['Server báo lỗi', s => ({ ...s, b: 0, t: 'chưa đặt được' })] },
        s => [['Số đêm', String(s.n), C.cream], ['Nút Đặt', s.b ? 'mờ' : 'sáng', s.b ? C.steel : C.sage], ['Lời nhắc', s.t, C.lav, 1]],
        (k, a, z) => !k ? 'State lúc vừa mở màn hình. Bạn bấm một action để bắt đầu.' : k === 'nightsChanged' ? a.b ? 'Đơn đang gửi mà số đêm vẫn đổi được. Reducer chưa cấm chuyện này, và bước 5 sẽ gặp lại nó.' : 'Reducer ghi số đêm mới và đổi lời nhắc.' : k === 'bookTapped' ? z.b ? a.b ? 'Bấm lần nữa lúc đang đặt thì state vẫn y như cũ. Bước 4 có thêm lời gọi server, nên lần bấm này phải bị chặn hẳn.' : 'Đã có số đêm nên nút mờ đi trong lúc chờ server.' : 'Chưa có đêm nào nên chỉ lời nhắc đổi, còn nút vẫn sáng.' : a.b ? k === 'booked' ? 'Server trả lời cũng là một action như mọi action khác.' : 'Server báo lỗi, và nút sáng lại để khách thử lần nữa.' : 'Chưa đặt mà server đã trả lời là chuyện vô lý. Reducer làm đúng những gì được viết, nên muốn chặn thì thêm «where state.isBusy».') },
    { t: 'Dữ liệu chạy một vòng, view chỉ đọc và gửi action', s: 'Vòng chạy', g: 'c', src: ['an-udf', 'rx-three', 'tca', 'chay'], new: { store: 'Object giữ state, nhận action, gọi reducer rồi để view đọc kết quả.', 'unidirectional data flow': 'Dữ liệu chỉ chạy một chiều. State đi xuống view, còn chuyện vừa xảy ra đi ngược lên thành action.' }, d: [`
Reducer chỉ là một hàm, nên cần một object giữ state và cho view đọc. Object đó gọi là **store**, và nó ngắn tới bất ngờ:`, swift({ title: 'Store cho ô chọn số khách', run: '3 khách\n2 khách' })`
import Observation

struct GuestFeature {
    struct State { var guests = 1 }
    enum Action { case plusTapped, minusTapped }

    func reduce(_ state: inout State, _ action: Action) {
        switch action {
        case .plusTapped:
            state.guests = min(state.guests + 1, 4)
        case .minusTapped:
            state.guests = max(state.guests - 1, 1)
        }
    }
}

@MainActor @Observable
final class Store {
    private(set) var state = GuestFeature.State()
    private let feature = GuestFeature()

    func send(_ action: GuestFeature.Action) {
        feature.reduce(&state, action)
    }
}

let store = Store()
store.send(.plusTapped)
store.send(.plusTapped)
print("\(store.state.guests) khách")
store.send(.minusTapped)
print("\(store.state.guests) khách")`, `
Trong SwiftUI, view hiện «store.state.guests», còn nút cộng chỉ có một dòng «store.send(.plusTapped)». View không tính gì và không gán gì. Cách đi một vòng như thế gọi là **unidirectional data flow**, vì state luôn đi xuống view còn action luôn đi lên store.

Mọi action xếp hàng đi qua đúng một dòng trong «send», lần lượt từng cái. Bạn đặt một điểm dừng hay một câu «print» ở đó là thấy hết mọi chuyện xảy ra trên màn hình.

~ Khách sạn có một tấm bảng phòng treo ở quầy. Ai cần đổi gì cũng viết phiếu bỏ vào khay, và chỉ người trực mới sửa bảng, theo đúng thứ tự phiếu. Mọi người đều nhìn bảng để làm việc, không ai tự tay sửa nó.`],
      v: deps('Từ cú chạm tới con số mới', 'view=View . kho=Store / . hop=reduce .', [
        ['Khách bấm dấu cộng. View chỉ gửi một action, không đổi gì cả.', 'view>kho plusTapped', { hot: 'view', kv: [['guests', '1']] }],
        ['Store đưa state hiện tại và action vào reducer.', 'kho>hop state, action', { hot: 'kho', kv: [['guests', '1']] }],
        ['Reducer quyết định state mới. Luật “tối đa 4 khách” nằm ở đây.', 'hop>kho state mới', { hot: 'hop', kv: [['guests', '2', 1]] }],
        ['View đã đọc «guests» nên tự vẽ lại. Vòng chạy kết thúc và đợi action sau.', 'view>kho đọc', { hot: 'view', kv: [['guests', '2']] }]]) },
    { t: 'Gọi server mà reducer không tự tay gọi', s: 'Side effect', g: 'm', src: ['tca', 'rx-three', 'chay'], new: { 'side effect': 'Việc chạm tới bên ngoài, như gọi server, ghi tệp hay đọc đồng hồ. Chạy hai lần có thể ra hai kết quả.', effect: 'Phần việc bên ngoài mà reducer trả ra để store chạy giúp.' }, d: [`
Đặt phòng thì phải gọi server, mà lời gọi đó lúc được lúc không. Nếu reducer tự gọi, cùng một chuỗi action sẽ có lúc ra kết quả khác nhau, và bạn hết phát lại được.

Vì vậy reducer chỉ **trả ra** việc cần làm. Store chạy việc đó, rồi gửi kết quả về dưới dạng một action nữa:`, swift({ title: 'Reducer nói cần làm gì, store đi làm', run: 'Mã đơn HA-201 | nút sáng' })`
import Observation

protocol BookingAPI: Sendable {
    func book(nights: Int) async throws -> String
}
struct BookingFeature {
    struct State: Equatable {
        var nights = 2
        var isBusy = false
        var message = ""
    }
    enum Action { case bookTapped, booked(String), failed }
    typealias Effect = () async -> Action

    let api: any BookingAPI

    func reduce(
        _ state: inout State, _ action: Action
    ) -> Effect? {
        switch action {
        case .bookTapped where state.isBusy:
            break  // đơn trước chưa xong
        case .bookTapped:
            state.isBusy = true
            let (api, nights) = (api, state.nights)
            return {  // chưa chạy, chỉ đưa cho store
                let code = try? await api.book(nights: nights)
                return code.map { .booked($0) } ?? .failed
            }
        case .booked(let code):
            state.isBusy = false
            state.message = "Mã đơn \(code)"
        case .failed:
            state.isBusy = false
            state.message = "Chưa đặt được"
        }
        return nil
    }
}

@MainActor @Observable
final class Store {
    private(set) var state = BookingFeature.State()
    private let feature: BookingFeature
    init(_ feature: BookingFeature) {
        self.feature = feature
    }
    func send(_ action: BookingFeature.Action) async {
        if let effect = feature.reduce(&state, action) {
            await send(effect())  // kết quả cũng là action
        }
    }
}

struct FakeAPI: BookingAPI {
    func book(nights: Int) async throws -> String {
        "HA-\(nights)01"
    }
}
let store = Store(BookingFeature(api: FakeAPI()))
await store.send(.bookTapped)
let button = store.state.isBusy ? "nút mờ" : "nút sáng"
print(store.state.message, "|", button)`, `
Closure trong nhánh «bookTapped» chụp lại số đêm **ngay lúc khách bấm**. Khách có đổi số đêm trong lúc chờ thì đơn gửi đi vẫn đúng 2 đêm.

Nhánh có «where» đứng trước để chặn lần bấm thứ hai. Thiếu nó thì mỗi lần bấm là một effect, và server nhận hai đơn.

! Đừng mở một «Task» ngay trong reducer cho nhanh. Code vẫn chạy, nhưng bài test không biết lúc nào việc đó xong, và mỗi lần phát lại nhật ký là một lần đặt phòng thật.`],
      v: seq('Khách bấm Đặt', 'view=View kho=Store hop=reduce api=Server', {
        'Đặt được': [
          ['0>1 ask bookTapped', 'View gửi action.', [['isBusy', 'false']]],
          ['1>2 ask bookTapped', 'Store đưa action cho reducer.', [['isBusy', 'false']]],
          ['2>1 ans effect', 'Reducer bật «isBusy» và trả ra việc cần làm. Nó chưa gọi ai cả.', [['isBusy', 'true', 1]]],
          ['1>3 ask book(2 đêm)', 'Store mới là bên gọi server.', [['isBusy', 'true']]],
          ['3>1 data HA-201', 'Server trả lời, và câu trả lời thành một action.', [['isBusy', 'true']]],
          ['1>2 ask booked', 'Action này cũng đi qua đúng reducer đó.', [['isBusy', 'false', 1]]]],
        'Rớt mạng': [
          ['0>1 ask bookTapped', 'View gửi action.', [['isBusy', 'false']]],
          ['1>2 ask bookTapped', 'Store đưa action cho reducer.', [['isBusy', 'false']]],
          ['2>1 ans effect', 'Reducer bật «isBusy» và trả ra việc cần làm.', [['isBusy', 'true', 1]]],
          ['1x3 ask book(2 đêm)', 'Lời gọi hỏng giữa đường.', [['isBusy', 'true']]],
          ['1>2 bad failed', 'Lỗi cũng là một action, nên nút chắc chắn được bật lại.', [['isBusy', 'false', 1]]]] }) },
    { t: 'Phát lại nhật ký của khách để thấy lỗi từ đâu ra', s: 'Phát lại lỗi', g: 'c', src: ['rx-three', 'rx-core', 'chay'], d: [`
Một khách gửi ảnh hoá đơn ghi “đã đặt 0 đêm”. Bạn không tài nào làm lại được lỗi này trên máy mình. Nhưng app có ghi lại các action, nên bạn chép chuỗi đó vào một mảng rồi chạy:`, swift({ title: 'Bốn action của khách, từng dòng một', run: 'nightsChanged(3) -> 3 đêm, chưa có\nbookTapped -> 3 đêm, chưa có\nnightsChanged(0) -> 0 đêm, chưa có\nbooked -> 0 đêm, đã đặt 0 đêm' })`
struct State {
    var nights = 1
    var isBusy = false
    var receipt = "chưa có"
}
enum Action {
    case nightsChanged(Int), bookTapped, booked
}
func reduce(_ state: inout State, _ action: Action) {
    switch action {
    case .nightsChanged(let nights):
        state.nights = nights
    case .bookTapped:
        state.isBusy = true
    case .booked:
        state.isBusy = false
        state.receipt = "đã đặt \(state.nights) đêm"
    }
}

let log: [Action] = [  // máy khách gửi về
    .nightsChanged(3), .bookTapped,
    .nightsChanged(0), .booked
]
var state = State()
for action in log {
    reduce(&state, action)
    print(action, "->", state.nights, "đêm,", state.receipt)
}`, `
Nhìn dòng thứ ba là hiểu. Khách bấm Đặt xong, trong lúc chờ lại kéo số đêm về 0, rồi server mới trả lời. Hoá đơn đọc số đêm **lúc này** chứ không phải lúc bấm.

Cùng state đầu, cùng chuỗi action thì reducer luôn cho ra cùng kết quả, trên máy khách hay máy bạn cũng vậy. Bạn thêm một nhánh «case .nightsChanged where state.isBusy» để bỏ qua. Nhánh này phải nằm **trên** nhánh cũ, vì «switch» lấy nhánh khớp đầu tiên. Còn mảng «log» thì giữ luôn làm bài test.

! Nhật ký gửi về server phải bỏ hết những gì thuộc về riêng khách, như số thẻ, số điện thoại hay ghi chú. Để tìm lỗi, bạn thường chỉ cần tên action và vài con số.`],
      v: reducer('Phát lại bốn action của khách', { n: 1, b: 0, r: 'chưa có' }, {}, s => [['Số đêm', String(s.n), s.n ? C.cream : C.amber], ['Đang gửi đơn', s.b ? 'có' : 'không', C.lav], ['Hoá đơn', s.r, s.r === '0 đêm' ? C.red : s.r === 'chưa có' ? C.steel : C.sage, s.r !== 'chưa có']],
        (k, a, z) => ({ '': 'State lúc khách vừa mở màn hình. Bấm Bước tiếp để đi từng action.', chon3: 'Khách chọn 3 đêm.', dat: 'Khách bấm Đặt, và đơn đang được gửi đi.', chon0: z.n ? 'Reducer thấy đơn đang gửi nên bỏ qua. Số đêm vẫn là 3.' : 'Khách kéo số đêm về 0 trong lúc chờ. Đây là action gây ra lỗi.', xong: z.n ? 'Server nhận đơn, và hoá đơn ghi đúng 3 đêm.' : 'Server nhận đơn. Hoá đơn đọc số đêm lúc này nên ghi 0 đêm.' })[k],
        { log: 'chon3 dat chon0 xong', modes: Object.fromEntries([['Reducer cũ', 0], ['Đã sửa', 1]].map(([n, fix]) => [n, { chon3: ['', s => ({ ...s, n: 3 }), 'nightsChanged(3)'], dat: ['', s => ({ ...s, b: 1 }), 'bookTapped'], chon0: ['', s => fix && s.b ? s : { ...s, n: 0 }, 'nightsChanged(0)'], xong: ['', s => ({ ...s, b: 0, r: `${s.n} đêm` }), 'booked'] }])) }) },
    { t: 'Đọc một màn hình TCA, và khi nào nên dùng', s: 'TCA trong dự án', g: 't', src: ['tca', 'tca-faq', 'rx-when'], new: { TCA: 'The Composable Architecture, thư viện Swift của nhóm Point-Free, có sẵn store, effect và công cụ test cho cách viết này.' }, d: [`
**TCA** là thư viện được nhắc tới nhiều nhất trong nhóm này trên iOS. Bạn vừa tự viết gần hết những phần chính của nó, nên đoạn dưới đây đọc được ngay:`, swift({ title: 'Cùng màn đặt phòng, viết bằng TCA', skip: 'cần cài thư viện Composable Architecture', solo: 1 })`
import ComposableArchitecture

@Reducer
struct BookingFeature {
    @ObservableState
    struct State: Equatable {
        var nights = 2
        var isBusy = false
    }
    enum Action {
        case bookTapped
        case booked(String), failed
    }
    let api: any BookingAPI

    var body: some Reducer<State, Action> {
        Reduce { state, action in
            switch action {
            case .bookTapped where state.isBusy:
                return .none
            case .bookTapped:
                state.isBusy = true
                let nights = state.nights
                return .run { send in
                    let code = try? await api.book(
                        nights: nights)
                    await send(
                        code.map { .booked($0) } ?? .failed)
                }
            case .booked, .failed:
                state.isBusy = false
                return .none  // không có việc gì thêm
            }
        }
    }
}`, `
Khi mở một màn hình TCA lạ, bạn đọc «enum Action» trước. Nó liệt kê mọi chuyện có thể xảy ra ở màn đó, giống như mục lục của một cuốn sách.

Dự án thật thường viết «@Dependency(\\.bookingAPI) var api» thay cho «let api». Chạy app thì TCA đưa bản thật vào, còn trong test bạn đưa bản giả qua «withDependencies». Phía view thì giữ một «StoreOf<BookingFeature>» và gọi «store.send(.bookTapped)».

Cái giá là nhiều khái niệm phải học và cả đội phải viết theo một khuôn. Chính trang hỏi đáp của TCA khuyên người mới học SwiftUI chưa nên dùng, và nói app chỉ tải dữ liệu rồi hiện ra thì không được lợi mấy. Trang của Redux còn dẫn một câu thẳng hơn, rằng nếu bạn chưa chắc mình cần nó thì tức là chưa cần.

# Bạn không cần thư viện để có lợi ích chính. Màn nào hay sinh lỗi vì nhiều chuyện xảy ra cùng lúc thì viết riêng cho nó một «enum Action» và một hàm «send». Các màn còn lại cứ để view model như cũ.`],
      v: ['sorter', { title: 'Dự án này có nên dùng TCA không?', ask: 'Bạn có đề nghị dùng TCA cho dự án này không?', yes: 'Nên thử', no: 'Chưa nên', items: [
        { txt: 'App đọc tin, tải danh sách bài rồi hiện ra.', yes: false, why: 'Mỗi màn chỉ có tải, lỗi và có dữ liệu. Một view model nhỏ làm được hết.' },
        { txt: 'App gọi xe, chuyến đi đổi theo khách, tài xế, bản đồ và server cùng lúc.', yes: true, why: 'Nhiều nguồn cùng đổi một trạng thái, nên việc xếp action thành một hàng và phát lại được rất đáng giá.' },
        { txt: 'Đội ba người vừa học xong SwiftUI, cần ra bản đầu trong một tháng.', yes: false, why: 'Đội vừa phải học thêm TCA vừa phải kịp ngày ra mắt. Trang hỏi đáp của TCA cũng khuyên nên quen SwiftUI trước.' },
        { txt: 'App vẽ có hoàn tác nhiều bước, và nhiều người cùng sửa một bản vẽ.', yes: true, why: 'Mỗi nét vẽ là một action, nên hoàn tác, đồng bộ và phát lại đều dựa trên cùng một chuỗi.' },
        { txt: 'App đang chạy tốt với MVVM, chỉ có màn thanh toán hay lỗi.', yes: false, why: 'Viết riêng cho màn đó một reducer nhỏ là đủ. Chuyển cả app chỉ vì một màn thì quá đắt.' }] }] }
  ],
  quiz: [
    { q: 'Nút Đặt thỉnh thoảng mờ mãi, và có năm hàm cùng gán «isBusy». Đưa mọi thay đổi về một reducer giúp gì cho việc tìm lỗi?', a: ['Reducer tự sửa những giá trị vô lý', 'Chỉ còn một nơi để đặt điểm dừng', 'Mỗi hàm được chạy trên luồng riêng'], c: 1, g: 0, at: 3, w: 'Reducer vẫn có thể viết sai, nhưng mọi thay đổi đi qua đúng một dòng. In action ở dòng đó là biết chuyện gì xảy ra ngay trước khi nút mờ.' },
    { q: 'Đồng nghiệp mở một «Task» gọi server ngay trong reducer. App vẫn chạy đúng. Điều gì hỏng trước tiên?', a: ['Phát lại nhật ký sẽ gọi server thật', 'SwiftUI ngừng vẽ lại khi state đổi', 'Store giữ hai bản state cùng lúc'], c: 0, g: 0, at: 4, w: 'Reducer phải cho ra cùng kết quả với cùng đầu vào thì mới phát lại và test được. Trả việc đó ra ngoài cho store chạy thì lúc phát lại, bạn chỉ cần bỏ qua phần effect.' },
    { q: 'Khách than tổng tiền bị âm và gửi kèm nhật ký 40 action. Bạn làm gì trước?', a: ['Hỏi khách xem đã bấm những nút nào', 'Gửi khách một bản app có thêm nhật ký', 'Phát lại và dừng ở action làm tiền âm'], c: 2, g: 1, at: 5, w: 'Nhật ký đã trả lời thay khách rồi. Khi tìm ra action đó, bạn cắt bớt những action không liên quan và giữ phần còn lại làm bài test.' },
    { q: 'App của đội bạn đang dùng MVVM và chạy ổn. Có người đề nghị chuyển cả app sang TCA. Bạn nghĩ sao?', g: 2, at: 6, own: 'Tôi sẽ hỏi trước xem màn nào đang hay sinh lỗi. TCA có lợi khi một màn có nhiều nguồn cùng đổi trạng thái và cần test cả chuỗi việc, còn đổi lại thì cả đội phải học thêm khái niệm và viết theo một khuôn. Nếu chỉ một hai màn hay lỗi, tôi viết cho màn đó một enum «Action» và một hàm «send», không cần thêm thư viện. Nếu đội thấy cách này giúp được thật thì tôi thử TCA ở một tính năng mới, đo lại sau vài tuần, rồi mới bàn chuyện chuyển những màn cũ.' },
    { q: 'Mỗi action là một giá trị mô tả một việc, nên cất được vào mảng, ghi nhật ký và chạy lại. Ý này bạn đã gặp ở pattern nào?', old: 'command', at: 2, a: ['Observer', 'Command', 'Facade'], c: 1, w: 'Command cũng biến một việc thành một giá trị để cất và chạy lại. Điểm khác là command thường tự biết cách thực hiện, còn action chỉ kể chuyện vừa xảy ra, và reducer mới là bên quyết định.' }
  ]
},
{
  id: 'clean-viper', name: 'Clean Architecture và VIPER: tìm đúng tệp cần sửa', sum: 'Nhìn tên thư mục là biết bên trong làm gì, và biết tầng nào thật sự đáng có trong app của bạn.',
  goals: ['Chỉ ra dòng code nào ở tầng trong đang nhắc tên của tầng ngoài', 'Viết một use case có test, và biết lúc nào nên gọi thẳng repository', 'Đọc được một màn hình VIPER và chia app thành nhiều module'],
  mine: 'Mở tệp chứa luật quan trọng nhất trong app của bạn và đọc những dòng «import» ở đầu tệp. Nếu có «SwiftUI», «SwiftData» hay tên một SDK, hãy thử tách phần luật sang một tệp chỉ «import Foundation» rồi viết cho nó một bài test.',
  steps: [
    { t: 'Đổi nơi lưu đơn mà luật hoàn tiền cũng phải viết lại', s: 'Luật dính database', g: 'v', src: ['ub-clean', 'chay'], d: [`
Khách huỷ trước 3 ngày thì được hoàn đủ tiền. Luật này đã nằm riêng một tệp, không dính gì tới màn hình, nên trông khá gọn. Rồi đội quyết định thôi lưu đơn bằng SwiftData trên máy và chuyển hết lên server:`, swift({ title: 'Xoá SwiftData xong, dựng lại app', bad: `cannot find type 'BookingRecord' in scope` })`
// BookingRecord là kiểu SwiftData dùng để lưu một đơn.
// Đội bỏ SwiftData nên kiểu này đã bị xoá.

enum RefundRule {
    static func refund(
        for record: BookingRecord, daysLeft: Int
    ) -> Int {
        daysLeft >= 3 ? record.paid : 0
    }
}`, `
Luật không đổi chữ nào, vậy mà tệp của nó không biên dịch được nữa. Lý do là hàm này nhận thẳng «BookingRecord», kiểu mà database dùng để cất một đơn. Database đi thì kiểu đó đi theo, kéo luôn cả luật, các bài test của luật và mọi màn hình gọi tới nó.

Bạn có thể đổi database, đổi server hay làm lại giao diện, còn luật hoàn tiền thì chỉ đổi khi khách sạn đổi ý. Phần sống lâu nhất đang phải dựa vào phần hay bị thay nhất.

@ Khách không thấy gì khác. Nhưng bản cập nhật ra trễ, vì đổi nơi lưu dữ liệu mà phải sửa và test lại cả phần tính tiền.`],
      v: deps('Bỏ database thì hỏng tới đâu?', 'man=Màn_huỷ_đơn luat=RefundRule / db=SwiftData kho=BookingRecord', {
        'Luật nhận kiểu của database': [
          ['Màn hình lấy bản ghi rồi đưa cho luật. Luật đọc thẳng bản ghi đó.', 'man>luat; luat>kho; kho>db', { hot: 'luat' }],
          ['Đội bỏ SwiftData, nên «BookingRecord» cũng bị xoá.', 'man>luat; luat>kho', { gone: 'db kho' }],
          ['Luật hỏng, và màn hình hỏng theo.', 'man!luat; luat!kho', { gone: 'db kho', tag: { luat: ['không biên dịch được', 'bad'] } }]],
        'Luật có kiểu riêng': [
          ['Luật chỉ biết «Booking», một struct của chính app. Một lớp chuyển đổi đọc database rồi tạo ra «Booking».', 'man>luat; kho>luat tạo Booking; kho>db', { hot: 'luat', name: { kho: 'SavedBookings' } }],
          ['Đội bỏ SwiftData.', 'man>luat; kho>luat tạo Booking', { gone: 'db', name: { kho: 'SavedBookings' } }],
          ['Chỉ lớp chuyển đổi phải viết lại để đọc từ server. Luật và bài test của nó đứng yên.', 'man>luat; kho>luat tạo Booking', { gone: 'db', name: { kho: 'ServerBookings' }, tag: { kho: ['viết lại', 'amber'], luat: ['không đổi', 'fin'] } }]] }) },
    { t: 'Tầng trong không được nhắc tên của tầng ngoài', s: 'Mũi tên trỏ vào trong', g: 'c', src: ['ub-clean', 'chay'], new: { 'Clean Architecture': 'Cách chia app thành nhiều vòng, trong đó code vòng trong không biết gì về vòng ngoài.', 'dependency rule': 'Luật của Clean Architecture. Phụ thuộc trong code chỉ được trỏ vào trong.', entity: 'Dữ liệu và luật chung nhất của công việc, ít bị đổi nhất khi app thay đổi.' }, d: [`
**Clean Architecture** là tên một bài viết năm 2012 của Robert C. Martin, gom ý chung của nhiều cách chia tầng có trước đó. Cả bài dựa trên một luật gọi là **Dependency Rule**, nói rằng code ở vòng trong không được nhắc tới bất kỳ tên nào ở vòng ngoài.

${grid('Vòng, từ trong ra ngoài|Chứa gì|Trong app khách sạn', [
  ['Entities', 'Dữ liệu và luật chung nhất, ít bị đổi nhất', '«Booking», luật hoàn tiền'],
  ['Use cases', 'Từng việc của riêng app này', 'Huỷ đơn, tải trang chủ'],
  ['Interface adapters', 'Đổi dữ liệu qua lại giữa bên trong và bên ngoài', 'Presenter, view model, repository, DTO'],
  ['Frameworks và drivers', 'Thư viện và công cụ có sẵn', 'SwiftUI, SwiftData, «URLSession»']], 'Bốn vòng của Clean Architecture')}

Luật hoàn tiền giờ đứng trong «Booking», còn việc đọc database nằm ở tầng ngoài:`, swift({ title: 'Tầng ngoài tự đổi sang kiểu của tầng trong', run: 'huỷ trước 5 ngày: 1.600.000đ\nhuỷ trước 1 ngày: 0đ' })`
// Tầng trong: Booking.swift
struct Booking {
    let code: String
    let paid: Int

    func refund(daysLeft: Int) -> Int {
        daysLeft >= 3 ? paid : 0
    }
}
protocol BookingStore {
    func booking(code: String) -> Booking?
}

// Tầng ngoài: SavedBookings.swift
struct BookingRow {  // một dòng trong database
    let code: String
    let paidText: String
}
struct SavedBookings: BookingStore {
    let rows: [BookingRow]

    func booking(code: String) -> Booking? {
        let row = rows.first { $0.code == code }
        guard let row, let paid = Int(row.paidText)
        else { return nil }
        return Booking(code: row.code, paid: paid)
    }
}

let store: any BookingStore = SavedBookings(rows: [
    BookingRow(code: "HA-201", paidText: "1600000")
])
if let booking = store.booking(code: "HA-201") {
    for days in [5, 1] {
        let refund = booking.refund(daysLeft: days)
        print("huỷ trước \(days) ngày:", vnd(refund))
    }
}`, `
<p>Tệp «Booking.swift» không nhắc gì tới «BookingRow», còn chiều ngược lại thì được. Lúc chạy, lời gọi vẫn đi từ trong ra ngoài để lấy dữ liệu, nhưng phụ thuộc trong code thì trỏ vào trong. Bạn đã làm đúng việc này khi ${to('solid-ld-5', 'đảo mũi tên ở chương 4')}, bằng một protocol đặt ở phía cần dùng nó.</p>`, `
! Nhiều người đọc xong thì tạo ngay bốn thư mục cho mọi app. Tác giả viết rõ bốn vòng chỉ là sơ đồ, và không có luật nào bắt phải đủ đúng bốn. Phần bắt buộc là chiều của mũi tên.`],
      v: rings('Dòng này có trái luật không?', [
        ['RefundRule.swift', 3, 'import SwiftData', 'SwiftData', 0, 'Luật hoàn tiền sẽ phải sửa khi đội đổi cách lưu, dù khách sạn không đổi gì.'],
        ['CancelBooking.swift', 2, 'booking.refund(daysLeft: 5)', 'Booking', 3, 'Use case được dùng dữ liệu và luật ở vòng trong cùng.'],
        ['CancelBooking.swift', 2, 'let order: BookingDTO', 'BookingDTO', 1, 'DTO theo hình dạng JSON của server. Use case chỉ nên thấy «Booking».'],
        ['ServerBookings.swift', 1, 'class ServerBookings: BookingStore', 'BookingStore', 2, 'Protocol nằm ở vòng trong, bản thật ở ngoài làm theo nó. Nhờ vậy use case gọi được server mà không biết tên lớp này.'],
        ['CancelBooking.swift', 2, 'viewModel.message = "Đã huỷ"', 'viewModel', 1, 'Use case chỉ trả ra kết quả. Viết thành câu gì là việc của view model.'],
        ['BookingMapper.swift', 1, 'Booking(code: dto.code, paid: dto.paid)', 'Booking', 3, 'Vòng chuyển đổi biết cả hai kiểu, và đó đúng là việc của nó.']]) },
    { t: 'Use case: một việc của app, viết thành một kiểu', s: 'Use case', g: 'm', src: ['an-domain', 'ub-clean', 'chay'], new: { 'use case': 'Một việc trọn vẹn mà app làm cho người dùng, như huỷ đơn, tách khỏi màn hình và khỏi nơi lưu dữ liệu.' }, d: [`
Màn danh sách, màn chi tiết và widget đều có nút huỷ đơn. Huỷ xong thì phải gỡ luôn lời nhắc “Mai bạn nhận phòng”. Widget được thêm sau và quên mất bước này, nên khách đã huỷ rồi mà tối vẫn nhận lời nhắc.

Bạn gom cả việc đó vào một kiểu, gọi là một **use case**:`, swift({ title: 'Huỷ đơn, đủ mọi bước', run: 'server huỷ HA-201\ngỡ lời nhắc HA-201\nhoàn 1.600.000đ' })`
struct Booking {
    let code: String
    let paid: Int
    func refund(daysLeft: Int) -> Int {
        daysLeft >= 3 ? paid : 0
    }
}
protocol BookingStore: Sendable {
    func cancel(code: String) async throws
}
protocol Reminders: Sendable {
    func remove(code: String) async
}

struct CancelBooking {
    let store: any BookingStore
    let reminders: any Reminders

    /// Trả về số tiền khách được nhận lại.
    func callAsFunction(
        _ booking: Booking, daysLeft: Int
    ) async throws -> Int {
        try await store.cancel(code: booking.code)
        await reminders.remove(code: booking.code)
        return booking.refund(daysLeft: daysLeft)
    }
}

struct FakeStore: BookingStore {
    func cancel(code: String) { print("server huỷ", code) }
}
struct FakeReminders: Reminders {
    func remove(code: String) { print("gỡ lời nhắc", code) }
}
let cancel = CancelBooking(
    store: FakeStore(), reminders: FakeReminders())
let booking = Booking(code: "HA-201", paid: 1_600_000)
let refund = try await cancel(booking, daysLeft: 5)
print("hoàn", vnd(refund))`, `
Cả ba nơi giờ chỉ còn một dòng «try await cancel(…)». Gọi được như một hàm là nhờ tên «callAsFunction», vì Swift cho phép viết ngoặc ngay sau một giá trị có hàm mang tên này.

Thứ tự hai bước cũng có chủ ý. Server huỷ được rồi mới gỡ lời nhắc, nên lúc server từ chối thì đơn và lời nhắc đều còn. Riêng lúc server huỷ xong mà câu trả lời bị rớt thì lời nhắc còn sót lại, nên mỗi lần mở app bạn gỡ những lời nhắc không còn đơn.

~ Khách gọi lễ tân bảo huỷ phòng. Lễ tân có một tờ quy trình ghi đủ các bước, và ai trực hôm đó cũng làm theo đúng tờ này, dù khách gọi điện, nhắn tin hay tới tận quầy.

# Đừng viết use case chỉ để chuyển tiếp. Nếu bên trong «GetRooms» chỉ có đúng một dòng «store.rooms()» thì bỏ nó đi, cho view model gọi thẳng repository. Tài liệu của Android cũng ghi tầng này là tuỳ chọn, chỉ thêm khi cần.`],
      v: ripple('Ba nơi cùng huỷ đơn thì sửa mấy tệp?', ['Huỷ xong gửi email', 'Hạn hoàn tiền 5 ngày', 'Thêm nút ở app đồng hồ'], {
        'Mỗi nơi tự làm': ['ListModel DetailModel Widget Booking WatchModel', ['0 1 2', '3', '+4'], ['Ba nơi phải thêm cùng một bước. Quên một nơi là khách ở đó không nhận được email.', 'Luật đã nằm trong «Booking» nên chỉ sửa một tệp.', 'Người viết phải nhớ đủ ba bước, vì không có nơi nào ghi lại chúng.']],
        'Một use case': ['ListModel DetailModel Widget Booking CancelBooking WatchModel', ['4', '3', '+5'], ['Thêm một dòng vào «CancelBooking», cả ba nơi cùng có.', 'Luật vẫn nằm trong «Booking».', 'Tệp mới chỉ gọi «cancel», nên các bước tự có đủ.']] }) },
    { t: 'VIPER: năm vai trong một màn hình', s: 'VIPER', g: 'k', src: ['ob-viper', 'ub-clean', 'chay'], new: { VIPER: 'Cách chia một màn hình thành View, Interactor, Presenter, Entity và Routing.', interactor: 'Vai làm việc của app trong VIPER, giống một use case.', wireframe: 'Tên mà bài gốc về VIPER dùng cho phần mở màn hình, nay thường gọi là router.' }, d: [`
**VIPER** ra đời ở công ty Mutual Mobile khi họ thấy app iOS khó viết test. Họ đem Clean Architecture áp vào từng màn hình, rồi ghép tên từ năm vai. Bạn đã gặp gần đủ cả năm, chỉ khác tên gọi:

${grid('Vai|Làm gì|Bạn đã gặp dưới tên', [
  ['View', 'Hiện đúng những gì được bảo, báo lại cú chạm', `View của MVP, ${to('mvvm-4', 'chương 24')}`],
  ['Interactor', 'Làm một việc của app', `Use case, ${to('clean-viper-3', 'bước 3')}`],
  ['Presenter', 'Đổi kết quả thành câu chữ, quyết định làm gì tiếp', `Presenter của MVP, ${to('mvvm-4', 'chương 24')}`],
  ['Entity', 'Dữ liệu và luật chung', `«Booking», ${to('clean-viper-2', 'bước 2')}`],
  ['Router', 'Mở màn khác', `Coordinator cho một màn, ${to('coordinator-4', 'chương 25')}`]], 'Năm vai của VIPER')}`, swift({ title: 'Màn huỷ đơn viết theo VIPER', run: 'màn hình: Đã huỷ, hoàn 1.600.000đ\nmở danh sách phòng' })`
struct Booking {  // Entity
    let paid: Int
    func refund(daysLeft: Int) -> Int {
        daysLeft >= 3 ? paid : 0
    }
}
protocol Cancelling: Sendable {
    func cancel(_ code: String) async -> Int?
}
struct CancelInteractor: Cancelling {
    var bookings = ["HA-201": Booking(paid: 1_600_000)]

    func cancel(_ code: String) async -> Int? {
        // app thật gọi server huỷ ở đây
        bookings[code]?.refund(daysLeft: 5)
    }
}
@MainActor protocol CancelView: AnyObject {
    func show(_ text: String)
}
@MainActor protocol CancelRouter {
    func openRooms()
}

@MainActor
final class CancelPresenter {
    weak var view: (any CancelView)?
    private let interactor: any Cancelling
    private let router: any CancelRouter
    init(
        interactor: any Cancelling, router: any CancelRouter
    ) {
        self.interactor = interactor
        self.router = router
    }
    func cancelTapped() async {
        if let amount = await interactor.cancel("HA-201") {
            view?.show("Đã huỷ, hoàn \(vnd(amount))")
        } else {
            view?.show("Không tìm thấy đơn")
        }
    }
    func otherRoomsTapped() { router.openRooms() }
}

final class CancelScreen: CancelView {  // View
    func show(_ text: String) {
        print("màn hình:", text)
    }
}
struct AppRouter: CancelRouter {
    func openRooms() { print("mở danh sách phòng") }
}
let screen = CancelScreen()
let presenter = CancelPresenter(
    interactor: CancelInteractor(), router: AppRouter()
)
presenter.view = screen
await presenter.cancelTapped()
presenter.otherRoomsTapped()`, `
Presenter nhận cả interactor lẫn router qua «init», nên bài test đưa được bản giả vào. Đó là điều Mutual Mobile muốn có lúc đầu.

Có hai ranh giới giúp bạn đoán đúng tệp. Entity dừng lại ở interactor, nên presenter chỉ nhận một con số hay một struct đơn giản. Còn khi chuyển màn thì presenter biết **lúc nào** cần đi, router biết đi **bằng cách nào**.

! Trong bài gốc về VIPER, một **module** là một màn hình hay một tính năng, gồm đủ các vai ở trên. Còn module của Swift là một nhóm tệp được biên dịch chung, và bước sau nói về loại này. Hai nghĩa khác nhau mà dùng chung một chữ, nên khi họp hãy hỏi lại cho chắc.`],
      v: deps('Một cú chạm đi qua những vai nào?', 'view=View vm=Presenter hop=Interactor / . chi=Router model=Entity', {
        'Bấm Huỷ đơn': [
          ['View báo cho presenter là nút vừa được bấm. Nó không tự làm gì thêm.', 'view>vm cancelTapped', { hot: 'view' }],
          ['Presenter nhờ interactor làm việc.', 'vm>hop cancel', { hot: 'vm' }],
          ['Interactor hỏi entity xem khách được hoàn bao nhiêu.', 'hop>model refund', { hot: 'hop' }],
          ['Trả về presenter là một con số, chưa phải câu chữ.', 'hop>vm 1600000', { hot: 'hop' }],
          ['Presenter viết thành câu rồi bảo view hiện.', 'vm>view show', { hot: 'vm' }]],
        'Bấm Xem phòng khác': [
          ['View lại chỉ báo cú chạm.', 'view>vm otherRoomsTapped', { hot: 'view' }],
          ['Không có việc gì để làm nên presenter bỏ qua interactor và gọi router.', 'vm>chi openRooms', { hot: 'vm', dim: 'hop model' }]] }) },
    { t: 'Chia app thành module để trình biên dịch giữ luật', s: 'Module giữ luật', g: 'm', src: ['ap-localpkg', 'se-0386', 'se-0466', 'chay'], new: { module: 'Một nhóm tệp Swift được biên dịch chung. Muốn dùng từ ngoài thì phải «import».' }, d: [`
Trong một app bình thường, mọi tệp đều nhìn thấy nhau. Dependency Rule khi đó chỉ là lời dặn, và chỉ cần một buổi chiều gấp việc là có người dùng «BookingDTO» ngay trong view.

Đặt mỗi tầng vào một **module** thì trình biên dịch sẽ canh giúp bạn. Một package chứa được nhiều module, và mỗi module phải khai báo nó dùng ai:`, swift({ title: 'Package.swift', skip: 'chỉ chạy qua lệnh swift build', solo: 1 })`
// swift-tools-version: 6.4
import PackageDescription

let package = Package(
    name: "HotelKit",
    platforms: [.iOS("27.0")],
    products: [
        .library(name: "HotelKit", targets: [
            "HotelDomain", "HotelData", "HotelUI"
        ])
    ],
    targets: [
        .target(name: "HotelDomain"),  // không dùng ai
        .target(name: "HotelData",
                dependencies: ["HotelDomain"]),
        .target(name: "HotelUI",
                dependencies: ["HotelDomain"])
    ]
)`, `
Trong Xcode, bạn chọn File, New, Package rồi chuyển code sang, sau đó thêm thư viện này vào mục Frameworks, Libraries, and Embedded Content của app. Từ lúc đó, đi sai chiều là không dựng được app:

- «HotelUI» viết «import HotelData» mà không khai báo thì lần dựng từ đầu báo «no such module 'HotelData'». Máy đã dựng «HotelData» một lần rồi thì có khi vẫn cho qua, nên trước khi gộp code bạn dựng lại từ đầu.
- «HotelDomain» khai báo dùng «HotelData» thì báo «cyclic dependency declaration found», vì hai module dựa vào nhau thành vòng.
- Có người cố khai báo thêm «HotelData» cho «HotelUI» thì vẫn báo «cannot find type 'BookingDTO' in scope». Kiểu nào không ghi «public» thì module khác không thấy.

! Lúc chuyển code sang package, hai lỗi hay gặp nhất là quên «public» cho «init» và quên «@MainActor». Dự án app mới tự đặt code của bạn lên MainActor, còn package thì không, nên view model ở đây phải tự ghi.

Khi vài module trong cùng package cần dùng chung một hàm mà bạn không muốn app thấy, hãy viết «package func» thay cho «public func».`],
      v: deps('Module nào được dùng module nào?', 'app=App man=HotelUI / kho=HotelData luat=HotelDomain', {
        'Đúng chiều': [
          ['«HotelDomain» không khai báo dùng ai. Hai module kia đều dùng nó.', 'man>luat; kho>luat', { hot: 'luat' }],
          ['App biết cả ba, vì app là nơi tạo bản thật và ghép chúng lại.', 'app>man; app>kho; app>luat; man>luat; kho>luat', { hot: 'app' }]],
        'Domain dùng Data': [
          ['Có người cho «HotelDomain» dùng «HotelData» để gọi server cho nhanh.', 'kho>luat; luat>kho', { hot: 'luat' }],
          ['Hai module chờ nhau biên dịch trước, nên package dừng ngay với lỗi “cyclic dependency”.', 'kho!luat; luat!kho', { tag: { luat: ['thành vòng', 'bad'] } }]],
        'UI dùng Data': [
          ['Một view viết «import HotelData» để lấy «BookingDTO».', 'man>kho; man>luat; kho>luat', { hot: 'man' }],
          ['«HotelUI» không khai báo là có dùng «HotelData», nên dựng từ đầu là lỗi hiện ngay ở dòng import.', 'man!kho; man>luat; kho>luat', { tag: { man: ['no such module', 'bad'] } }]] }) },
    { t: 'Lần theo một nút bấm để hiểu dự án lạ', s: 'Đọc dự án lạ', g: 't', src: ['ob-viper', 'mvvmc', 'an-domain'], d: [`
Bạn vừa vào đội mới và mở ra một dự án hơn ba trăm tệp. Đừng đọc từ đầu tới cuối. Hãy chọn **một nút bấm** mà bạn thấy trên màn hình rồi lần theo nó:

- Tìm câu chữ trên nút đó trong cả dự án, bạn sẽ tới đúng view. Nếu ra tệp dịch «Localizable.xcstrings» thì tìm tiếp bằng khoá của câu đó.
- Xem view gọi hàm nào khi được chạm, hàm đó dẫn tới presenter hoặc view model.
- Đi tiếp tới nơi làm việc thật và nơi gọi server.
- Mở tệp tạo ra màn hình này để biết nó được ghép từ những bản nào.

Tên tệp cho bạn biết trước bên trong có gì:

${grid('Tên hay gặp|Bên trong làm gì|Xem lại', [
  ['«Domain», «Entities»', 'Dữ liệu và luật chung', to('clean-viper-2', 'bước 2')],
  ['«…UseCase», «…Interactor»', 'Từng việc của app', to('clean-viper-3', 'bước 3')],
  ['«…Repository», «…DTO»', 'Lấy, lưu và đổi dữ liệu', to('repository-3', 'chương 26')],
  ['«…ViewModel», «…Presenter»', 'Viết kết quả thành chữ cho màn hình', to('mvvm-4', 'chương 24')],
  ['«…Router», «…Wireframe», «…Coordinator»', 'Mở màn khác', to('coordinator-2', 'chương 25')],
  ['«…Builder», «…Container»', 'Tạo và ghép các object lại', to('dependency-injection-4', 'chương 6')]], 'Tên tệp và việc bên trong')}

Màn huỷ đơn ở bước 4 cần năm kiểu và ba protocol. Viết theo MVVM thì còn «Booking», một view model và một view, thêm một nơi lo mở màn. Nhiều tệp nhỏ thì dễ viết test hơn, nhưng thêm một dòng chữ lên màn hình cũng phải đi qua ba bốn tệp.

# App nhỏ, hay màn hình chỉ tải rồi hiện, thì MVVM với một protocol gọi server là vừa. Bạn thêm use case khi một việc được gọi từ nhiều nơi, và tách module khi nhiều người cùng sửa một app. VIPER thì chủ yếu để đọc được dự án đang dùng nó, vì với đa số app nó nhiều tầng hơn mức cần.`],
      v: ['decide', { title: 'Lỗi này nằm ở tệp nào?', nodes: {
        start: { q: 'Con số hoặc dữ liệu đúng, chỉ có câu chữ hay định dạng bị sai?', y: 'text', n: 'nav' },
        nav: { q: 'Bấm xong thì app mở nhầm màn?', y: 'router', n: 'value' },
        value: { q: 'Mở nhật ký mạng, server trả về đã sai sẵn chưa?', y: 'server', n: 'map' },
        map: { q: 'Đổi từ DTO sang kiểu của app xong thì giá trị còn đúng không?', y: 'rule', n: 'mapper' },
        text: { r: 'Mở presenter hoặc view model', d: 'Đây là nơi viết con số thành câu cho khách đọc. Tìm bài test của nó để thêm trường hợp đang sai.' },
        router: { r: 'Mở router hoặc coordinator', d: 'Xem presenter gọi hàm nào của router, rồi xem hàm đó tạo màn gì.' },
        server: { r: 'Báo cho đội server', d: 'Gửi kèm địa chỉ đã gọi, dữ liệu trả về và dữ liệu bạn mong đợi.' },
        mapper: { r: 'Mở DTO và hàm chuyển đổi', d: 'Thường là một trường bị đổi tên, hoặc một giá trị rỗng bị thay bằng số 0.' },
        rule: { r: 'Mở use case, interactor hoặc entity', d: 'Dữ liệu vào đúng mà kết quả sai thì luật tính đang sai. Viết một bài test với đúng dữ liệu đó trước khi sửa.' } } }] }
  ],
  quiz: [
    { q: 'Để khỏi viết hàm chuyển đổi, đồng nghiệp ghi «import SwiftData» vào tệp chứa luật hoàn tiền. Sau này đội sẽ khổ vì điều gì?', a: ['App mở chậm hơn vì nạp thêm thư viện', 'Đổi cách lưu thì phải sửa cả luật', 'View của SwiftUI hết gọi được luật này'], c: 1, g: 0, at: 2, w: 'Luật và database đổi vì những lý do khác nhau, vào những lúc khác nhau. Khi dính vào nhau thì bài test của luật cũng phải dựng database lên mới chạy được.' },
    { q: 'Dự án có «GetRoomsUseCase» chỉ gồm một dòng gọi «store.rooms()», và ba mươi kiểu khác y như vậy. Bạn đề nghị gì?', a: ['Gộp ba mươi kiểu vào một class', 'Giữ nguyên cho đủ các tầng', 'Cho view model gọi thẳng repository'], c: 2, g: 1, at: 3, w: 'Tầng này là tuỳ chọn. Khi một việc phải ghép hai nguồn dữ liệu, hoặc được gọi từ nhiều màn, thì lúc đó hãy tách ra, và chỉ tách đúng việc ấy.' },
    { q: 'Trong màn huỷ đơn viết theo VIPER, số tiền hoàn tính đúng nhưng câu hiện ra lại là “hoan 1600000”. Bạn mở tệp nào trước?', a: ['Presenter', 'Interactor', 'Router'], c: 0, g: 2, at: 4, w: 'Interactor trả về con số, còn viết con số đó thành câu cho khách đọc là việc của presenter. Nếu chính con số bị sai thì mới mở interactor.' },
    { q: 'Ngày đầu vào một dự án VIPER hơn 300 tệp, bạn phải thêm dòng “Giờ nhận phòng” vào màn hoá đơn. Bạn bắt đầu thế nào?', g: 2, at: 6, own: 'Tôi mở app tới đúng màn hoá đơn, lấy một câu chữ trên màn đó đi tìm trong code để biết view nằm ở tệp nào. Từ view tôi lần sang presenter xem câu chữ được ghép ở đâu, rồi sang interactor xem dữ liệu lấy từ nguồn nào. Nếu server đã trả giờ nhận phòng thì tôi thêm vào DTO, vào entity, vào kết quả của interactor rồi tới presenter, còn router thì không đụng tới. Trước khi sửa, tôi tìm bài test của presenter để thêm một trường hợp mới.' },
    { q: 'Use case cần lưu đơn, mà nó không được nhắc tên «ServerBookings» ở tầng ngoài. Nguyên tắc nào bạn đã học gỡ được chuyện này?', old: 'solid-ld', at: 2, a: ['Open-closed principle', 'Dependency inversion principle', 'Liskov substitution principle'], c: 1, w: 'Tầng trong khai báo protocol «BookingStore» và tầng ngoài làm theo. Lúc chạy, lời gọi vẫn đi ra ngoài, nhưng khi đọc code thì tầng trong không biết tên của bản thật.' }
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
Model là nơi duy nhất biết chắc dữ liệu vừa đổi, nên việc báo tin đặt ở đó thì không sót. Hai nơi nghe không biết nhau, và nơi thứ ba thêm vào cũng không phải sửa gì ở «Trip». Closure của màn đã đóng thì vẫn nằm trong mảng mà không làm gì. Muốn gỡ hẳn nó ra, bạn trả về phiếu như ở chương 18.`,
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
Dữ liệu cũ vẫn hữu ích với khách, nên hỏng một lần tải không phải lý do để xoá nó. Tách «rooms» và «problem» thành hai giá trị riêng thì màn hình hiện được cả hai cùng lúc. Enum «Phase» ở bước 2 chưa làm được điều này, vì «failed» không mang theo danh sách cũ. Bạn có thể thêm trạng thái làm mới vào «loaded» như ở chương 16, hoặc tách thành hai giá trị như ở đây.`,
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
Màn huỷ phòng viết theo MVP, và đội muốn chuyển nó sang SwiftUI. Bạn đổi «CancelPresenter» thành «CancelModel» theo MVVM, giữ nguyên mọi câu chữ. Lúc đầu màn hình ghi “Huỷ phòng 201?”. Bài kiểm tra ở cuối **không được cần** view giả nữa, và chạy thử cả lần huỷ được lẫn lần rớt mạng.`,
    'Mỗi hàm «show…» của view trở thành một giá trị mà view đọc. Ba lời gọi cần gom vào một chuỗi «text» và một «Bool».', `
Protocol của view biến mất hẳn, và view giả cũng vậy. Bài kiểm tra giờ chỉ đọc hai giá trị. Nút không bị mờ mãi là nhờ «defer», và presenter cũng viết được như thế. Muốn nút và câu chữ không bao giờ lệch nhau thì bạn giữ một enum, rồi tính cả hai từ đó.`,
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
],
'coordinator': [
  ex('Chen màn chọn bữa sáng mà không mở màn phòng ra sửa', [EASY, 0], `
Khách bấm Đặt thì giờ phải qua màn chọn bữa sáng rồi mới tới màn trả tiền. Bạn chỉ được sửa «Route» và «BookingFlow». Hai lời gọi ở cuối đại diện cho màn danh sách và màn phòng, nên bạn giữ nguyên chúng. Viết xong thì thêm một lời gọi cho màn bữa sáng.`,
    'Thêm một case cho enum trước, rồi để trình biên dịch chỉ cho bạn những nơi còn thiếu.', `
«switch» trong «title» báo lỗi ngay khi bạn thêm case mới, nên không thể quên màn nào. Màn phòng vẫn gọi «bookTapped» như cũ, vì nó chưa bao giờ biết sau mình là màn gì.`,
    swift({ title: 'Đề bài', run: '["Phòng 201", "Trả tiền"]' })`
enum Route: Hashable {
    case room(String), payment(String)

    var title: String {
        switch self {
        case .room(let number): "Phòng \(number)"
        case .payment: "Trả tiền"
        }
    }
}
struct BookingFlow {
    private(set) var path: [Route] = []

    mutating func roomPicked(_ number: String) {
        path.append(.room(number))
    }
    mutating func bookTapped(_ number: String) {
        path.append(.payment(number))
    }
}
var flow = BookingFlow()
flow.roomPicked("201")
flow.bookTapped("201")
print(flow.path.map(\.title))`,
    swift({ title: 'Lời giải', run: '["Phòng 201", "Bữa sáng"]\n["Phòng 201", "Bữa sáng", "Trả tiền"]' })`
enum Route: Hashable {
    case room(String), breakfast(String), payment(String)

    var title: String {
        switch self {
        case .room(let number): "Phòng \(number)"
        case .breakfast: "Bữa sáng"
        case .payment: "Trả tiền"
        }
    }
}
struct BookingFlow {
    private(set) var path: [Route] = []

    mutating func roomPicked(_ number: String) {
        path.append(.room(number))
    }
    mutating func bookTapped(_ number: String) {
        path.append(.breakfast(number))
    }
    mutating func breakfastPicked(_ number: String) {
        path.append(.payment(number))
    }
}
var flow = BookingFlow()
flow.roomPicked("201")
flow.bookTapped("201")  // màn phòng gọi như cũ
print(flow.path.map(\.title))
flow.breakfastPicked("201")
print(flow.path.map(\.title))`),
  ex('Luồng đăng nhập đã bỏ khỏi mảng mà vẫn chưa biến mất', [MID, 1], `
Khách bấm “Để sau” ở màn đăng nhập. Mảng «children» đã rỗng, nhưng dòng in trong «deinit» không bao giờ hiện ra. Bạn tìm xem ai còn giữ object đó và sửa lại.`,
    'Closure «onFinish» nằm trong «flow». Nhìn xem closure đó đang nhắc tới những object nào.', `
«flow» giữ closure, mà closure lại giữ chính «flow», nên hai bên giữ nhau dù không ai khác cần tới chúng nữa. Bỏ khỏi mảng mới là một nửa công việc. Vì vậy khi thử luồng nào có coordinator con, bạn nên in một dòng trong «deinit» và chờ thấy nó hiện ra.`,
    swift({ title: 'Đề bài', run: 'đã bỏ khỏi mảng\ncòn trong mảng: 0' })`
final class SignInFlow {
    var onFinish: () -> Void = {}
    func laterTapped() { onFinish() }
    deinit { print("đã dọn luồng đăng nhập") }
}
final class AppCoordinator {
    private(set) var children: [SignInFlow] = []

    func signInTapped() {
        let flow = SignInFlow()
        flow.onFinish = {
            self.children.removeAll { $0 === flow }
            print("đã bỏ khỏi mảng")
        }
        children.append(flow)
    }
}
let app = AppCoordinator()
app.signInTapped()
app.children[0].laterTapped()  // khách bấm Để sau
print("còn trong mảng:", app.children.count)`,
    swift({ title: 'Lời giải', run: 'đã bỏ khỏi mảng\nđã dọn luồng đăng nhập\ncòn trong mảng: 0' })`
final class SignInFlow {
    var onFinish: () -> Void = {}
    func laterTapped() { onFinish() }
    deinit { print("đã dọn luồng đăng nhập") }
}
final class AppCoordinator {
    private(set) var children: [SignInFlow] = []

    func signInTapped() {
        let flow = SignInFlow()
        flow.onFinish = { [weak self, weak flow] in
            self?.children.removeAll { $0 === flow }
            print("đã bỏ khỏi mảng")
        }
        children.append(flow)
    }
}
let app = AppCoordinator()
app.signInTapped()
app.children[0].laterTapped()  // khách bấm Để sau
print("còn trong mảng:", app.children.count)`),
  ex('Khách đã đổi ý mà app vẫn nhảy vào chuyến đi cũ', [HARD, 2], `
Khách mở link chuyến 7, thấy màn đăng nhập thì đổi ý và **vuốt lùi**. Lát sau khách tự bấm đăng nhập, và app nhảy thẳng vào chuyến 7. Bạn sửa «AppFlow», rồi viết ba bài test để lỗi này không quay lại.`,
    'Khách vuốt lùi thì SwiftUI sửa thẳng «path» mà không gọi hàm nào của bạn. Vậy chỉ còn cách nghe ngay ở «path».', `
Mảng đã cất chỉ có nghĩa khi màn đăng nhập còn đang mở. «didSet» chạy sau mọi lần «path» đổi, kể cả lần SwiftUI đổi, nên một dòng ở đó lo được cả lúc khách đổi ý lẫn lúc đăng nhập xong. Vì vậy «signedIn» không cần tự xoá nữa. Bài test thứ ba kể lại đúng câu chuyện của khách, và sẽ đỏ ngay nếu sau này có người lỡ bỏ «didSet».`,
    swift({ title: 'Đề bài', run: 'đăng nhập xong thấy chuyến đi cũ' })`
import Observation

enum Route: Hashable { case signIn, trip(Int) }

@MainActor @Observable
final class AppFlow {
    var path: [Route] = []
    private var isSignedIn = false
    private var waiting: [Route]?

    func open(_ target: [Route]) {
        if isSignedIn {
            path = target
        } else {
            waiting = target
            path = [.signIn]
        }
    }
    func signInTapped() { path.append(.signIn) }
    func signedIn() {
        isSignedIn = true
        path = waiting ?? []
        waiting = nil  // dùng một lần rồi bỏ
    }
}
let flow = AppFlow()
flow.open([.trip(7)])
flow.path.removeLast()  // SwiftUI làm khi khách vuốt lùi
flow.signInTapped()  // lát sau, khách tự đăng nhập
flow.signedIn()
let place = flow.path.isEmpty ? "trang chủ" : "chuyến đi cũ"
print("đăng nhập xong thấy", place)`,
    swift({ title: 'Lời giải', run: '✔ Test "Đăng nhập xong thì tới đúng chuyến" passed.\n✔ Test "Đã đăng nhập thì mở thẳng" passed.\n✔ Test "Đổi ý rồi thì link cũ hết tác dụng" passed.\n✔ Test run with 3 tests in 1 suite passed.' })`
import Testing
import Observation

enum Route: Hashable { case signIn, trip(Int) }

@MainActor @Observable
final class AppFlow {
    var path: [Route] = [] {
        didSet {  // hết màn đăng nhập thì bỏ mảng đã cất
            if !path.contains(.signIn) { waiting = nil }
        }
    }
    private var isSignedIn = false
    private var waiting: [Route]?

    func open(_ target: [Route]) {
        if isSignedIn {
            path = target
        } else {
            waiting = target
            path = [.signIn]
        }
    }
    func signInTapped() { path.append(.signIn) }
    func signedIn() {
        isSignedIn = true
        path = waiting ?? []
    }
}

@MainActor
struct AppFlowTests {
    let flow = AppFlow()

    @Test("Đăng nhập xong thì tới đúng chuyến")
    func opensAfterSignIn() {
        flow.open([.trip(7)])
        #expect(flow.path == [.signIn])
        flow.signedIn()
        #expect(flow.path == [.trip(7)])
    }
    @Test("Đã đăng nhập thì mở thẳng")
    func opensNow() {
        flow.signedIn()
        flow.open([.trip(7)])
        #expect(flow.path == [.trip(7)])
    }
    @Test("Đổi ý rồi thì link cũ hết tác dụng")
    func forgetsAfterSwipeBack() {
        flow.open([.trip(7)])
        flow.path.removeLast()  // khách vuốt lùi
        flow.signInTapped()
        flow.signedIn()
        #expect(flow.path.isEmpty)
    }
}`)
],
'repository': [
  ex('Server lên bản 2, giá nằm trong một object con', [EASY, 0], `
Bản mới của server đổi «room_no» thành «id» và gói giá vào một object. Bạn làm cho app đọc được, mà **không sửa** struct «Room» và hàm «show».`,
    'Viết một DTO mới chép đúng JSON mới, rồi thêm một «init» đổi nó sang «Room».', `
Cả hai bản của server cùng đổ về một kiểu «Room». Trong lúc server cũ và mới còn chạy song song, app có thể giữ cả hai DTO và chọn theo địa chỉ, còn màn hình không biết có chuyện đó.`,
    swift({ title: 'Đề bài', run: 'không đọc được, thiếu room_no' })`
import Foundation

struct Room {  // không được sửa
    let number: String
    let price: Int
}
struct RoomDTO: Decodable {
    let room_no: String
    let price_vnd: Int
}
extension Room {
    init(_ dto: RoomDTO) {
        self.init(number: dto.room_no, price: dto.price_vnd)
    }
}
func show(_ rooms: [Room]) {  // không được sửa
    for room in rooms {
        print(room.number, vnd(room.price))
    }
}

let reply = """
    [{"id": "101", "price": {"amount": 500000}}]
    """
do {
    let list = try JSONDecoder()
        .decode([RoomDTO].self, from: Data(reply.utf8))
    show(list.map(Room.init))
} catch DecodingError.keyNotFound(let key, _) {
    print("không đọc được, thiếu", key.stringValue)
}`,
    swift({ title: 'Lời giải', run: '101 500.000đ' })`
import Foundation

struct Room {  // không được sửa
    let number: String
    let price: Int
}
struct RoomV2DTO: Decodable {  // chép đúng JSON bản 2
    struct Price: Decodable { let amount: Int }
    let id: String
    let price: Price
}
extension Room {
    init(_ dto: RoomV2DTO) {
        self.init(number: dto.id, price: dto.price.amount)
    }
}
func show(_ rooms: [Room]) {  // không được sửa
    for room in rooms {
        print(room.number, vnd(room.price))
    }
}

let reply = """
    [{"id": "101", "price": {"amount": 500000}}]
    """
do {
    let list = try JSONDecoder()
        .decode([RoomV2DTO].self, from: Data(reply.utf8))
    show(list.map(Room.init))
} catch DecodingError.keyNotFound(let key, _) {
    print("không đọc được, thiếu", key.stringValue)
}`),
  ex('Rớt mạng thì vẫn còn danh sách lần trước', [MID, 0], `
Repository đã cất danh sách, nhưng lần sau rớt mạng thì vẫn ném lỗi ra màn hình. Bạn sửa «rooms()», rồi viết hai bài test. Bài thứ nhất cho lúc đã có bản lưu, bài thứ hai cho lúc **chưa có gì** để hiện.`,
    'Chỉ ném lỗi khi trong tay không có bản nào để trả về.', `
Bài test thứ hai quan trọng không kém bài đầu. Thiếu nó, người sửa code sau này rất dễ nuốt luôn lỗi của lần tải đầu tiên, và khách thấy “không có phòng nào” thay vì “mất mạng”. Lúc dùng bản cũ thì app vẫn phải ghi lại lỗi, vì server trả về dữ liệu lạ cũng rơi vào nhánh này.`,
    swift({ title: 'Đề bài', run: 'lần 1: ["101", "201"]\nlần 2: màn hình báo lỗi' })`
struct Offline: Error {}
protocol RoomAPI: Sendable {
    func fetch() async throws -> [String]
}
actor RoomRepository {
    private var saved: [String] = []
    private let api: any RoomAPI
    init(api: any RoomAPI) { self.api = api }

    func rooms() async throws -> [String] {
        saved = try await api.fetch()
        return saved
    }
}
actor FlakyAPI: RoomAPI {  // lần đầu có mạng, sau đó rớt
    private var calls = 0
    func fetch() async throws -> [String] {
        calls += 1
        if calls > 1 { throw Offline() }
        return ["101", "201"]
    }
}
let repo = RoomRepository(api: FlakyAPI())
for turn in 1...2 {
    do {
        print("lần \(turn):", try await repo.rooms())
    } catch {
        print("lần \(turn): màn hình báo lỗi")
    }
}`,
    swift({ title: 'Lời giải', run: '✔ Test "Rớt mạng thì vẫn còn danh sách cũ" passed.\n✔ Test "Chưa có gì để hiện thì phải báo lỗi" passed.\n✔ Test run with 2 tests in 0 suites passed.' })`
import Testing

struct Offline: Error {}
protocol RoomAPI: Sendable {
    func fetch() async throws -> [String]
}
actor RoomRepository {
    private var saved: [String] = []
    private let api: any RoomAPI
    init(api: any RoomAPI) { self.api = api }

    func rooms() async throws -> [String] {
        do {
            saved = try await api.fetch()
        } catch {  // app thật ghi lại lỗi này
            if saved.isEmpty { throw error }
        }
        return saved
    }
}
actor FlakyAPI: RoomAPI {
    private var calls = 0
    private let goodCalls: Int  // số lần đầu còn mạng
    init(goodCalls: Int) { self.goodCalls = goodCalls }

    func fetch() async throws -> [String] {
        calls += 1
        if calls > goodCalls { throw Offline() }
        return ["101", "201"]
    }
}

@Test("Rớt mạng thì vẫn còn danh sách cũ")
func keepsOldList() async throws {
    let repo = RoomRepository(api: FlakyAPI(goodCalls: 1))
    _ = try await repo.rooms()
    #expect(try await repo.rooms() == ["101", "201"])
}
@Test("Chưa có gì để hiện thì phải báo lỗi")
func reportsFirstError() async {
    let repo = RoomRepository(api: FlakyAPI(goodCalls: 0))
    await #expect(throws: Offline.self) {
        try await repo.rooms()
    }
}`),
  ex('Thả tim phải thấy ngay, server từ chối thì trả lại', [HARD, 2], `
Khách thả tim mà phải đợi server trả lời thì tim mới đỏ, mạng yếu là mất hai giây. Bạn đổi «add» để màn hình đổi **ngay**, và nếu server từ chối thì trả lại như cũ. Trong lúc chờ, khách có thể đã thả tim thêm phòng khác, nên đừng làm mất phòng đó.`,
    'Khi server từ chối, bạn cần trả lại cả tập hợp hay chỉ một phòng?', `
Nhiều người chép «numbers» ra một biến rồi gán lại khi hỏng. Làm vậy thì mọi phòng khách vừa thả tim trong lúc chờ cũng bay theo. Bỏ đúng một phòng thì những thay đổi khác còn nguyên. Dòng «guard» lo nốt phòng đã thích từ trước. Khách bấm lại phòng đó mà server từ chối thì nó vẫn phải ở lại trong tập.`,
    swift({ title: 'Đề bài', run: 'server đang xử lý 201\nmàn hình hiện ["201"]\nserver đang xử lý 301\nchưa lưu được' })`
import Observation

protocol FavoriteAPI: Sendable {
    func save(_ number: String) async throws
}
@MainActor @Observable
final class FavoriteRooms {
    private(set) var numbers: Set<String> = [] {
        didSet { print("màn hình hiện", numbers.sorted()) }
    }
    private let api: any FavoriteAPI
    init(api: any FavoriteAPI) { self.api = api }

    func add(_ number: String) async {
        do {
            try await api.save(number)
            numbers.insert(number)
        } catch {
            print("chưa lưu được")
        }
    }
}
struct Rejected: Error {}
struct FakeAPI: FavoriteAPI {
    func save(_ number: String) async throws {
        print("server đang xử lý", number)
        if number == "301" { throw Rejected() }
    }
}
let rooms = FavoriteRooms(api: FakeAPI())
await rooms.add("201")
await rooms.add("301")`,
    swift({ title: 'Lời giải', run: 'màn hình hiện ["201"]\nserver đang xử lý 201\nmàn hình hiện ["201", "301"]\nserver đang xử lý 301\nmàn hình hiện ["201"]\nchưa lưu được' })`
import Observation

protocol FavoriteAPI: Sendable {
    func save(_ number: String) async throws
}
@MainActor @Observable
final class FavoriteRooms {
    private(set) var numbers: Set<String> = [] {
        didSet { print("màn hình hiện", numbers.sorted()) }
    }
    private let api: any FavoriteAPI
    init(api: any FavoriteAPI) { self.api = api }

    func add(_ number: String) async {
        guard numbers.insert(number).inserted
        else { return }  // đã thích rồi thì thôi
        do {
            try await api.save(number)
        } catch {
            numbers.remove(number)  // chỉ trả lại phòng này
            print("chưa lưu được")
        }
    }
}
struct Rejected: Error {}
struct FakeAPI: FavoriteAPI {
    func save(_ number: String) async throws {
        print("server đang xử lý", number)
        if number == "301" { throw Rejected() }
    }
}
let rooms = FavoriteRooms(api: FakeAPI())
await rooms.add("201")
await rooms.add("301")`)
],
'mot-chieu': [
  ex('Ô chọn số khách vượt quá sức chứa của phòng', [EASY, 0], `
Phòng chỉ ở được 4 khách. Bấm nút “Gia đình” rồi bấm thêm dấu cộng thì ra 5, vì chỉ có một trong ba hàm nhớ kiểm tra. Bạn chuyển sang «State», «Action» và một hàm «reduce», với lời nhắc “Phòng này tối đa 4 khách”.`,
    'Để reducer tính số khách mong muốn trước, rồi kiểm tra một lần ở cuối.', `
Ba action chỉ nói khách muốn gì, còn luật về sức chứa nằm đúng một nơi sau câu «switch». Thêm nút “Nhóm bạn 6 người” thì luật vẫn được áp dụng mà không phải nhớ.`,
    swift({ title: 'Đề bài', run: '5 khách' })`
struct GuestPicker {
    var guests = 1

    mutating func plusTapped() { guests += 1 }
    mutating func minusTapped() {
        if guests > 1 { guests -= 1 }
    }
    mutating func familyTapped() { guests = 4 }
}
var picker = GuestPicker()
picker.familyTapped()
picker.plusTapped()
print(picker.guests, "khách")`,
    swift({ title: 'Lời giải', run: '4 khách\n4 khách\n  Phòng này tối đa 4 khách\n3 khách' })`
struct GuestFeature {
    struct State {
        var guests = 1
        var hint: String?
    }
    enum Action {
        case plusTapped, minusTapped, familyTapped
    }

    func reduce(_ state: inout State, _ action: Action) {
        let wanted = switch action {
        case .plusTapped: state.guests + 1
        case .minusTapped: state.guests - 1
        case .familyTapped: 4
        }
        state.guests = min(max(wanted, 1), 4)
        state.hint = wanted > 4
            ? "Phòng này tối đa 4 khách" : nil
    }
}
let feature = GuestFeature()
var state = GuestFeature.State()
let actions: [GuestFeature.Action] = [
    .familyTapped, .plusTapped, .minusTapped
]
for action in actions {
    feature.reduce(&state, action)
    print(state.guests, "khách")
    if let hint = state.hint { print("  \(hint)") }
}`),
  ex('Tìm action đầu tiên làm tổng tiền bị âm', [MID, 1], `
Nhật ký của khách có năm action, và màn hình cuối cùng hiện số tiền âm. Bạn viết hàm «firstBad» phát lại nhật ký và trả về **action đầu tiên** làm tổng tiền nhỏ hơn 0. Tìm ra rồi thì sửa reducer.`,
    'Cho hàm nhận reducer làm tham số, để chạy cùng một nhật ký qua bản cũ và bản đã sửa.', `
Reducer cũ cộng dồn hai mã giảm 60% thành 120%. Action cuối cùng không có lỗi gì. Nó chỉ đổi số âm từ -480.000đ thành -160.000đ, nên nhìn mỗi màn hình cuối thì dễ sửa nhầm. Khi nhật ký dài hàng nghìn action, hàm này tìm ra nơi bắt đầu sai trong chớp mắt.`,
    swift({ title: 'Đề bài', run: 'tổng tiền: -160.000đ' })`
struct State {
    var nights = 1
    var percent = 0  // phần trăm giảm giá
    var total: Int {
        nights * 800_000 * (100 - percent) / 100
    }
}
enum Action { case nightsChanged(Int), couponApplied(Int) }

func reduce(_ state: inout State, _ action: Action) {
    switch action {
    case .nightsChanged(let nights): state.nights = nights
    case .couponApplied(let value): state.percent += value
    }
}
let log: [Action] = [
    .nightsChanged(2), .couponApplied(60),
    .nightsChanged(3), .couponApplied(60),
    .nightsChanged(1)
]
var state = State()
for action in log { reduce(&state, action) }
print("tổng tiền:", vnd(state.total))`,
    swift({ title: 'Lời giải', run: 'bản cũ sai từ action 4: couponApplied(60)\nbản mới không action nào sai' })`
struct State {
    var nights = 1
    var percent = 0  // phần trăm giảm giá
    var total: Int {
        nights * 800_000 * (100 - percent) / 100
    }
}
enum Action { case nightsChanged(Int), couponApplied(Int) }

func reduceOld(_ state: inout State, _ action: Action) {
    switch action {
    case .nightsChanged(let nights): state.nights = nights
    case .couponApplied(let value): state.percent += value
    }
}
func reduceNew(_ state: inout State, _ action: Action) {
    switch action {
    case .nightsChanged(let nights): state.nights = nights
    case .couponApplied(let value): state.percent = value
    }
}

func firstBad(
    in log: [Action],
    using reduce: (inout State, Action) -> Void
) -> Int? {
    var state = State()
    return log.firstIndex { action in
        reduce(&state, action)
        return state.total < 0
    }
}

let log: [Action] = [
    .nightsChanged(2), .couponApplied(60),
    .nightsChanged(3), .couponApplied(60),
    .nightsChanged(1)
]
if let i = firstBad(in: log, using: reduceOld) {
    print("bản cũ sai từ action \(i + 1): \(log[i])")
}
if firstBad(in: log, using: reduceNew) == nil {
    print("bản mới không action nào sai")
}`),
  ex('Viết TestStore để bài test không bỏ sót thay đổi nào', [HARD, 2], `
Bài test dưới đây xanh, nhưng reducer vẫn có lỗi vì quên trả «isBusy» về «false» khi server báo lỗi. Bạn viết «TestStore» giống ý tưởng của TCA. Mỗi lần gửi action, bài test phải **kể lại mọi thay đổi** của state, kể thiếu là đỏ.`,
    'Chép state hiện tại ra, cho bài test sửa bản chép đó, chạy reducer trên bản thật, rồi so hai bản.', `
Bài test cũ chỉ hỏi đúng một thuộc tính nên không thấy gì. Với «TestStore», câu hỏi đảo lại thành “ngoài những gì tôi kể, còn gì thay đổi không”. Hãy chạy thử bài test mới với reducer cũ trước, để tận mắt thấy nó đỏ rồi mới sửa.`,
    swift({ title: 'Đề bài', run: '✔ Test "Server lỗi thì nhắc khách" passed.\n✔ Test run with 1 test in 0 suites passed.' })`
import Testing

struct BookingFeature {
    struct State: Equatable {
        var isBusy = false
        var message = ""
    }
    enum Action { case bookTapped, failed }

    func reduce(_ state: inout State, _ action: Action) {
        switch action {
        case .bookTapped: state.isBusy = true
        case .failed: state.message = "Chưa đặt được"
        }
    }
}

@Test("Server lỗi thì nhắc khách")
func failedBooking() {
    let feature = BookingFeature()
    var state = BookingFeature.State()
    feature.reduce(&state, .bookTapped)
    feature.reduce(&state, .failed)
    #expect(state.message == "Chưa đặt được")
}`,
    swift({ title: 'Lời giải', run: '✔ Test "Server lỗi thì nút sáng lại" passed.\n✔ Test run with 1 test in 0 suites passed.' })`
import Testing

struct BookingFeature {
    struct State: Equatable {
        var isBusy = false
        var message = ""
    }
    enum Action { case bookTapped, failed }

    func reduce(_ state: inout State, _ action: Action) {
        switch action {
        case .bookTapped: state.isBusy = true
        case .failed:
            state.isBusy = false  // dòng bị quên
            state.message = "Chưa đặt được"
        }
    }
}

struct TestStore {
    private var state = BookingFeature.State()
    private let feature = BookingFeature()

    mutating func send(
        _ action: BookingFeature.Action,
        _ change: (inout BookingFeature.State) -> Void
    ) {
        var expected = state
        change(&expected)  // bài test kể lại thay đổi
        feature.reduce(&state, action)
        #expect(state == expected)
    }
}

@Test("Server lỗi thì nút sáng lại")
func failedBooking() {
    var store = TestStore()
    store.send(.bookTapped) { $0.isBusy = true }
    store.send(.failed) {
        $0.isBusy = false
        $0.message = "Chưa đặt được"
    }
}`)
],
'clean-viper': [
  ex('Đổi tên một cột mà khách mất hạng Vàng', [EASY, 0], `
Khách ở từ 10 đêm trong năm thì lên hạng Vàng. Bản mới vừa đổi tên cột «nights» trong database thành «night_count», và khách ở 13 đêm bỗng tụt xuống hạng Thường. Bạn hãy sửa để luật xếp hạng **không biết gì về tên cột**, và nếu thiếu cột thì phải báo lỗi.`,
    'Tạo struct «Stay» cho luật dùng. Việc đọc từng dòng đặt vào một kiểu riêng, có hàm ném lỗi khi không thấy cột.', `
Luật “từ 10 đêm là hạng Vàng” chưa từng sai, nó sai theo vì phải tự mò trong dữ liệu thô. Dấu «?? 0» còn giấu lỗi đi, nên không ai biết cho tới khi khách gọi điện. Giờ thiếu cột thì lỗi hiện ra ngay ở nơi đọc database.`,
    swift({ title: 'Đề bài', run: 'hạng Thường' })`
typealias Row = [String: String]  // một dòng trong database

let rows: [Row] = [
    ["code": "HA-1", "night_count": "8"],
    ["code": "HA-2", "night_count": "5"]
]
enum Membership {
    static func level(_ rows: [Row]) -> String {
        let nights = rows.reduce(0) { sum, row in
            sum + (Int(row["nights"] ?? "") ?? 0)
        }
        return nights >= 10 ? "Vàng" : "Thường"
    }
}
print("hạng", Membership.level(rows))`,
    swift({ title: 'Lời giải', run: 'hạng Vàng\nlỗi: không có cột nights' })`
typealias Row = [String: String]
struct Stay { let nights: Int }

enum Membership {  // chỉ biết Stay
    static func level(_ stays: [Stay]) -> String {
        let nights = stays.map(\.nights).reduce(0, +)
        return nights >= 10 ? "Vàng" : "Thường"
    }
}

struct MissingColumn: Error { let name: String }

struct StayMapper {  // nơi duy nhất biết tên cột
    let column: String

    func stay(from row: Row) throws -> Stay {
        guard let text = row[column], let nights = Int(text)
        else { throw MissingColumn(name: column) }
        return Stay(nights: nights)
    }
}

let rows: [Row] = [
    ["code": "HA-1", "night_count": "8"],
    ["code": "HA-2", "night_count": "5"]
]
for column in ["night_count", "nights"] {
    let mapper = StayMapper(column: column)
    do {
        let stays = try rows.map(mapper.stay(from:))
        print("hạng", Membership.level(stays))
    } catch let error as MissingColumn {
        print("lỗi: không có cột", error.name)
    }
}`),
  ex('Dịch vụ thời tiết hỏng kéo theo cả trang chủ', [MID, 1], `
Trang chủ cần chuyến đi sắp tới và thời tiết hôm nay, lấy từ hai nơi. Hôm nay dịch vụ thời tiết hỏng, thế là khách không xem được cả mã đặt phòng của mình. Bạn viết use case «LoadHome» trả về một «Home», trong đó **thời tiết có thể trống**, rồi viết test cho cả hai trường hợp hỏng.`,
    'Dùng «async let» với «try?» cho phần không bắt buộc, còn chuyến đi thì vẫn để «try» như thường.', `
Phần nào bắt buộc và phần nào có cũng được là quyết định của app, nên đặt nó trong use case thì ai đọc cũng thấy. Hai lời gọi chạy cùng lúc nhờ «async let». Trang chủ vẫn đợi cả hai rồi mới hiện, nên app thật cho phần thời tiết một giới hạn, như quá hai giây thì để trống.`,
    swift({ title: 'Đề bài', run: 'Không tải được trang chủ' })`
struct Offline: Error {}

func nextTrip() async throws -> String { "HA-201" }
func todayWeather() async throws -> String {
    throw Offline()  // hôm nay dịch vụ này hỏng
}

func homeText() async -> String {
    do {
        let sky = try await todayWeather()
        let trip = try await nextTrip()
        return "\(trip), \(sky)"
    } catch { return "Không tải được trang chủ" }
}
print(await homeText())`,
    swift({ title: 'Lời giải', run: '✔ Test "Thời tiết hỏng thì vẫn thấy chuyến đi" passed.\n✔ Test "Không tải được chuyến đi thì báo lỗi" passed.\n✔ Test run with 2 tests in 0 suites passed.' })`
import Testing

struct Home: Equatable {
    let trip: String
    let weather: String?
}
protocol TripStore: Sendable {
    func nextTrip() async throws -> String
}
protocol WeatherService: Sendable {
    func today() async throws -> String
}

struct LoadHome {
    let trips: any TripStore
    let weather: any WeatherService

    func callAsFunction() async throws -> Home {
        async let sky = try? weather.today()
        let trip = try await trips.nextTrip()
        return Home(trip: trip, weather: await sky)
    }
}

struct Offline: Error {}
struct FakeTrips: TripStore {
    var works = true
    func nextTrip() async throws -> String {
        if works { return "HA-201" }
        throw Offline()
    }
}
struct BrokenWeather: WeatherService {
    func today() async throws -> String { throw Offline() }
}

@Test("Thời tiết hỏng thì vẫn thấy chuyến đi")
func weatherDown() async throws {
    let load = LoadHome(
        trips: FakeTrips(), weather: BrokenWeather())
    let home = try await load()
    #expect(home == Home(trip: "HA-201", weather: nil))
}

@Test("Không tải được chuyến đi thì báo lỗi")
func tripDown() async {
    let load = LoadHome(
        trips: FakeTrips(works: false),
        weather: BrokenWeather())
    await #expect(throws: Offline.self) { try await load() }
}`),
  ex('Viết công cụ soát các dòng import trong dự án', [HARD, 2], `
Đội chưa kịp chia module nên muốn có một công cụ nhỏ chạy mỗi khi có người gửi code. Bản đầu tiên báo không có lỗi, trong khi dự án có hai lỗi. Nó chỉ soát thư mục «Domain» và bỏ sót dòng có chữ đứng trước «import». Bạn sửa để nó soát theo **một bảng cấm cho từng tầng**.`,
    'Tách mỗi dòng thành các chữ rồi tìm chữ «import», tên module là chữ đứng ngay sau nó.', `
Bảng cấm là dữ liệu, nên thêm một tầng chỉ là thêm một dòng. Công cụ kiểu này chỉ đọc chữ, nên một dòng chú thích có chữ «import» cũng bị bắt. Ngược lại, dòng «import struct HotelData.BookingDTO» lọt qua, vì chữ đứng sau «import» lúc đó là «struct». Khi đội chia module xong, và lần gộp code nào cũng dựng lại từ đầu, thì trình biên dịch làm việc này chắc hơn và bạn bỏ công cụ đi.`,
    swift({ title: 'Đề bài', run: 'không thấy lỗi nào' })`
struct SourceFile {
    let path: String
    let text: String
}
let files = [
    SourceFile(path: "Domain/Booking.swift",
               text: "import Foundation"),
    SourceFile(path: "Domain/RefundRule.swift",
               text: "private import SwiftData"),
    SourceFile(path: "UI/BillView.swift",
               text: "import SwiftUI\nimport HotelData")
]

let bad = files.filter {
    $0.path.hasPrefix("Domain")
        && $0.text.hasPrefix("import SwiftData")
}
print(bad.isEmpty ? "không thấy lỗi nào" : "có lỗi")`,
    swift({ title: 'Lời giải', run: 'Domain/RefundRule.swift không được dùng SwiftData\nUI/BillView.swift không được dùng HotelData' })`
struct SourceFile {
    let path: String
    let text: String
}
let files = [
    SourceFile(path: "Domain/Booking.swift",
               text: "import Foundation"),
    SourceFile(path: "Domain/RefundRule.swift",
               text: "private import SwiftData"),
    SourceFile(path: "UI/BillView.swift",
               text: "import SwiftUI\nimport HotelData")
]
let banned: [String: Set<String>] = [
    "Domain": ["SwiftUI", "SwiftData", "HotelData"],
    "UI": ["SwiftData", "HotelData"]
]

func imports(in text: String) -> [String] {
    text.split(separator: "\n").compactMap { line in
        let words = line.split(separator: " ")
        guard let index = words.firstIndex(of: "import"),
              index + 1 < words.count
        else { return nil }
        return String(words[index + 1])
    }
}
func violations(in file: SourceFile) -> [String] {
    let layer = String(file.path.prefix { $0 != "/" })
    let names = banned[layer, default: []]
    return imports(in: file.text)
        .filter(names.contains)
        .map { "\(file.path) không được dùng \($0)" }
}
for message in files.flatMap(violations) {
    print(message)
}`)
]
});
