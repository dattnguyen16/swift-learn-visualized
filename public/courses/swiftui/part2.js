part('Dữ liệu và màn hình',
{
  id: 'state', name: '@State', sum: 'Giá trị mà View sở hữu. Đổi nó là màn hình đổi theo.',
  steps: [
    { t: 'View không tự nhớ được gì', s: 'Vì sao cần', g: 'v', d: [`
Bạn cần đếm số vé khách đang chọn. Phản xạ đầu tiên là khai báo «var tickets = 1». Không được: View là struct và được tạo lại liên tục. Thuộc tính thường thì không sửa được trong «body», mà có sửa được thì lần tạo sau cũng mất.`,
      ui({ title: 'Không được', shot: 0, bad: 'left side of mutating operator' })`
struct ContentView: View {
    var tickets = 1
    var body: some View {
        Button("Vé: \(tickets)") {
            tickets += 1
        }
    }
}`, `
Thêm **@State** thì SwiftUI giữ giá trị ở **một chỗ riêng ngoài struct**, và nhớ rằng View này đang dùng nó.

~ Bạn gửi áo ở quầy và cầm một cái thẻ. View là cái thẻ, in lại bao nhiêu lần cũng được. Áo thì vẫn treo ở quầy.`],
      v: ['tabs', { title: 'Tạo lại View thì giá trị còn không?', tabs: [
        { name: 'var thường', s: { v: '1', k: '' }, n: 'Giá trị nằm trong struct. Struct mới là giá trị mới.' },
        { name: '@State', s: { v: 'mới', k: '3' }, n: 'Struct mới, nhưng giá trị nằm ở kho của SwiftUI nên vẫn là 3.' }] }] },
    { t: 'Đổi giá trị, body chạy lại', s: 'Vòng cập nhật', g: 'k', d: [`
Quy tắc: «@State private var», có giá trị ban đầu, và luôn để **private** vì chỉ View này được giữ nó.

Vì sao biết phải chạy lại View nào? Lúc «body» **đọc** «tickets», SwiftUI ghi lại. View nào không đọc thì không bị gọi.

! Gán xong, màn hình **không** đổi ngay ở dòng đó. SwiftUI đợi việc của bạn xong rồi mới vẽ một lần. Gán năm thứ liền nhau cũng chỉ vẽ một lần.`],
      v: ['trace', { title: 'Bấm nút hai lần', code: ui({ shot: 0 })`
struct ContentView: View {
    @State private var tickets = 1
    var body: some View {
        VStack {
            Text("Vé: \(tickets)")
            Button("Thêm") {
                tickets += 1
            }
        }
    }
}`, frames: [
        { l: [2], s: { k: 1 }, n: 'Lần đầu hiện ra, SwiftUI cất số 1 vào kho.' },
        { l: [3, 4, 5], s: { k: 1, m: 'Vé: 1' }, n: '«body» đọc «tickets». SwiftUI ghi nhớ: View này phụ thuộc vào nó.' },
        { l: [6, 7], s: { k: 2, m: 'Vé: 1' }, n: 'Bấm nút: số trong kho thành 2. Màn hình chưa đổi ngay ở dòng này.' },
        { l: [3, 4, 5], s: { k: 2, m: 'Vé: 2' }, n: 'SwiftUI chạy lại «body», thấy chữ khác nên cập nhật chữ.' },
        { l: [6, 7], s: { k: 3, m: 'Vé: 2' }, n: 'Bấm lần nữa.' },
        { l: [3, 4, 5], s: { k: 3, m: 'Vé: 3' }, n: 'Lại một vòng như vậy. Bạn chưa hề đụng tới nhãn chữ.' }] }] },
    { t: 'Đừng lưu thứ tính ra được', s: 'Tính thay vì lưu', g: 'm', d: [`
Tổng tiền tính được từ số vé thì **đừng** làm thêm một «@State». Hai giá trị cùng nói một điều thì sớm muộn cũng lệch nhau. Dùng computed property:`,
      ui`
struct ContentView: View {
    @State private var tickets = 2
    private var total: Int { tickets * 90 }
    var body: some View {
        VStack(spacing: 16) {
            Stepper("Số vé: \(tickets)",
                    value: $tickets, in: 1...8)
            LabeledContent("Tổng", value: "\(total).000đ")
                .bold()
        }
        .padding()
    }
}`, `
Dấu «$» trước «tickets» sẽ học ở chương sau. Còn đây là quy tắc chung: mỗi dữ kiện chỉ có **một nguồn duy nhất**, mọi thứ khác tính ra từ nó.

Trước khi thêm một «@State», thử hỏi: thứ này có **suy ra được** từ thứ đang có không? Suy ra được thì đó không phải state.`] },
    { t: 'Giá trị đầu chỉ dùng một lần', s: 'Giá trị ban đầu', g: 'v', d: [`
Giá trị ban đầu của «@State» chỉ được dùng **khi View xuất hiện lần đầu**. Cha truyền số mới xuống thì state không đổi theo.

Vì sao lại thế? Giả sử khách đã chỉnh từ 2 lên 5 ghế. Cha vẽ lại vì một lý do chẳng liên quan. Nếu state bị đặt về 2 thì công chọn của khách mất. Vì vậy sau lần đầu, state thuộc về View này, cha không được đụng.

- Chỉ cần hiện: dùng «let», không dùng «@State».
- Cần cả hai cùng sửa: dùng «@Binding», ở chương sau.

**Từ Xcode 27**, «@State» là một macro. Đặt giá trị trong «init» thì **đừng** ghi giá trị ở chỗ khai báo nữa:`,
      ui({ shot: 0, title: 'Đặt giá trị đầu trong init' })`
struct SeatPicker: View {
    @State private var count: Int
    init(suggested: Int) {
        count = suggested
    }
    var body: some View {
        Stepper("Số ghế: \(count)", value: $count)
    }
}`,
      apple('documentation/swiftui/state()', 'State()', 'documentation/swiftui/managing-user-interface-state', 'Managing user interface state')],
      v: ['tabs', { title: 'Cha đổi gợi ý từ 2 sang 4', tabs: [
        { name: 'Lần đầu', s: { p: '2', k: '2' }, n: 'State nhận 2 làm giá trị ban đầu.' },
        { name: 'Cha gửi 4', s: { p: '4', k: '2' }, n: 'View vẫn là View cũ nên state giữ nguyên 2. Đây là chỗ hay bị hiểu nhầm nhất.' }] }] }],
  quiz: [
    { q: '«@State» lưu giá trị ở đâu?', a: ['Trong struct', 'Ở chỗ SwiftUI giữ riêng, ngoài struct', 'Trên đĩa'], c: 1, w: 'Nên struct có tạo lại thì giá trị vẫn còn. Tắt app thì mất.' },
    { q: 'Có danh sách ghế và cần số ghế. Nên làm gì?', a: ['Thêm một «@State» cho số ghế', 'Dùng «seats.count»'], c: 1, w: 'Tính ra được thì đừng lưu hai nơi.' },
    { q: 'Cha truyền giá trị mới vào «init», «@State» trong con ra sao?', a: ['Đổi theo', 'Giữ nguyên giá trị cũ'], c: 1, w: 'Giá trị ban đầu chỉ dùng một lần.' },
    { q: 'Màn sửa hồ sơ nhận «name» từ cha và chép vào «@State». Cha tải xong tên mới từ mạng thì ô nhập vẫn hiện tên cũ. Vì sao?', a: ['Vì mạng chậm', 'Vì state chỉ nhận giá trị ban đầu một lần', 'Vì quên «private»'], c: 1, w: 'State đã có giá trị từ lần đầu. Muốn theo cha thì dùng «@Binding», hoặc chỉ hiện màn này khi đã có dữ liệu.' }]
},
{
  id: 'binding', name: '@Binding', sum: 'Cho View con sửa giá trị của cha mà không giữ bản sao.',
  steps: [
    { t: 'Dấu $ là sợi dây hai chiều', s: 'Dấu $', g: 'k', d: [`
Ô nhập tên nằm trong «TextField» của Apple, còn giá trị nằm trong View của bạn. Đưa «name» vào thì nó chỉ nhận được **một bản sao**: đọc được, mà gõ xong không gửi lại được.

«tickets» là giá trị. «$tickets» là một **Binding**: đường dây để đọc **và ghi** vào chính giá trị đó.

~ Điều khiển từ xa của máy chiếu: đọc được đang ở mức sáng nào, và chỉnh được luôn. Máy chiếu thì vẫn chỉ có một.

Mọi ô nhập của SwiftUI đều cần binding, vì chúng vừa hiện vừa sửa:`,
      ui`
struct ContentView: View {
    @State private var name = "An"
    @State private var withPopcorn = true
    var body: some View {
        VStack(spacing: 16) {
            TextField("Tên người đặt", text: $name)
                .textFieldStyle(.roundedBorder)
            Toggle("Thêm bắp rang", isOn: $withPopcorn)
            Text("\(name), \(withPopcorn ? "có" : "không") bắp")
        }
        .padding()
    }
}`] },
    { t: 'View con nhận Binding', s: '@Binding', g: 'm', d: [`
View con khai báo «@Binding var», không có giá trị ban đầu. Cha giữ «@State» và đưa «$…» xuống.

Con không cần biết giá trị nằm ở đâu, chỉ cần biết đọc và ghi được. Nhờ vậy «SeatButton» dùng lại được ở mọi màn hình.

! Đừng để con chép giá trị vào «@State» riêng rồi tìm cách báo lại cho cha. Có hai bản là sẽ có lúc hai bản khác nhau.`],
      v: ['trace', { title: 'Con sửa, cha đổi', code: ui({ shot: 0 })`
struct SeatButton: View {
    @Binding var isTaken: Bool
    var body: some View {
        Button(isTaken ? "Đã chọn" : "Trống") {
            isTaken.toggle()
        }
    }
}

struct ContentView: View {
    @State private var seat = false
    var body: some View {
        SeatButton(isTaken: $seat)
        Text(seat ? "1 ghế" : "0 ghế")
    }
}`, frames: [
        { l: [11], s: { k: 'false' }, n: 'Cha sở hữu giá trị. Chỉ có một bản duy nhất.' },
        { l: [13], s: { k: 'false', b: '$seat' }, n: 'Cha đưa sợi dây «$seat» cho con.' },
        { l: [4], s: { k: 'false', b: '$seat', c: 'Trống' }, n: 'Con đọc qua dây, hiện “Trống”.' },
        { l: [5], s: { k: 'true', b: '$seat', c: 'Trống' }, n: 'Bấm: con ghi qua dây, giá trị của cha đổi.' },
        { l: [4, 14], s: { k: 'true', b: '$seat', c: 'Đã chọn', t: '1 ghế' }, n: 'Cả con lẫn cha cùng đọc một giá trị nên cùng cập nhật.' }] }] },
    { t: 'Chọn cái nào', s: 'let, State, Binding', g: 'q', d: [`
Hỏi hai câu: View này có **sửa** giá trị không, và **ai sở hữu** nó?

- Chỉ đọc: «let».
- Sửa, và là của riêng mình: «@State».
- Sửa, nhưng của người khác: «@Binding».

Nguyên tắc chung: đặt giá trị ở **View thấp nhất mà vẫn bao trùm mọi nơi cần nó**. Đặt cao quá thì đổi một chút là vẽ lại nhiều, đặt thấp quá thì nơi khác không với tới.`],
      v: ['decide', { title: 'Khai báo thế nào?', nodes: {
        start: { q: 'View này có sửa giá trị không?', y: 'own', n: 'let' },
        own: { q: 'Có nơi nào khác cũng cần giá trị này không?', y: 'up', n: 'state' },
        up: { q: 'Nơi đó có phải là View cha không?', y: 'binding', n: 'model' },
        let: { r: 'let', d: 'Cha đổi thì View được tạo lại với giá trị mới.' },
        state: { r: '@State private var', d: 'Của riêng View này.' },
        binding: { r: '@Binding var', d: 'Cha giữ «@State», con nhận «$…».' },
        model: { r: '@Observable', d: 'Nhiều màn hình cùng dùng thì đưa vào một class, ở chương 8.' } } }] },
    { t: 'Binding tới một phần tử', s: 'Trong mảng', g: 'm', d: [`
Sửa một dòng trong danh sách thì cần biết sửa phần tử nào của mảng. Tự tìm vị trí bằng «firstIndex» thì dài và dễ sai khi mảng đổi.

Có mảng thì «ForEach($seats) { $seat in … }» đưa cho mỗi dòng một binding tới **đúng phần tử của nó**.`,
      ui`
struct Seat: Identifiable {
    let id: String
    var isTaken = false
}

struct ContentView: View {
    @State private var seats = [
        Seat(id: "A1"), Seat(id: "A2", isTaken: true),
        Seat(id: "A3")
    ]
    var body: some View {
        VStack {
            ForEach($seats) { $seat in
                Toggle("Ghế \(seat.id)", isOn: $seat.isTaken)
            }
            Text("Đã chọn \(seats.filter(\.isTaken).count)")
        }
        .padding()
    }
}`, `
Xem trước một View nhận binding thì dùng «.constant(true)»: một binding đứng yên.`,
      apple('documentation/swiftui/binding', 'Binding')] }],
  quiz: [
    { q: '«TextField» cần «$name» chứ không phải «name» vì sao?', a: ['Vì cú pháp', 'Vì nó phải ghi ngược chữ người dùng gõ'], c: 1, w: 'Binding là đường đọc và ghi.' },
    { q: 'Khai báo «@Binding» có cần giá trị ban đầu không?', a: ['Có', 'Không, giá trị là của nơi khác'], c: 1, w: 'Con chỉ giữ sợi dây.' },
    { q: 'View con chỉ hiện tên phim thì dùng gì?', a: ['«@Binding var»', '«@State var»', '«let»'], c: 2, w: 'Không sửa thì không cần gì hơn.' },
    { q: 'Màn chọn ghế và thanh tổng tiền là hai View anh em. Cả hai cần danh sách ghế đã chọn. Đặt «@State» ở đâu?', a: ['Trong màn chọn ghế', 'Mỗi View một «@State»', 'Trong View cha chứa cả hai'], c: 2, w: 'Cha là nơi thấp nhất bao trùm cả hai. Màn chọn ghế nhận «@Binding», thanh tổng tiền chỉ cần «let».' }]
},
{
  id: 'observable', name: '@Observable', sum: 'Đưa dữ liệu vào một class dùng chung, và chỉ vẽ lại chỗ thật sự đọc nó.',
  steps: [
    { t: 'Một class mà màn hình theo dõi được', s: 'Dữ liệu chung', g: 'k', d: [`
Giỏ vé có danh sách vé, tổng tiền, luật giảm giá, và năm màn hình cùng dùng. Nhét hết vào «@State» rồi chuyền năm sợi binding thì rối, mà logic lại nằm lẫn trong giao diện.

Lúc đó hãy gom dữ liệu **và** logic vào một class **@Observable** (iOS 17). Vì sao là class? Vì mọi màn hình phải cùng nhìn vào **một** giỏ, không phải mỗi nơi một bản sao.`,
      ui`
@Observable
class Cart {
    var tickets: [String] = ["Mưa Đầu Mùa"]
    var total: Int { tickets.count * 75 }
    func add(_ title: String) { tickets.append(title) }
}

struct ContentView: View {
    @State private var cart = Cart()
    var body: some View {
        VStack(spacing: 16) {
            Text("\(cart.tickets.count) vé, \(cart.total).000đ")
                .font(.title2)
            Button("Thêm vé Trạm Cuối") {
                cart.add("Trạm Cuối")
            }
        }
    }
}`, `
Nơi **tạo ra** class thì giữ bằng «@State», để nó sống cùng View. Nơi chỉ nhận thì dùng «let» hoặc «var» thường.`] },
    { t: 'Đọc gì thì theo dõi nấy', s: 'Theo dõi chính xác', g: 'c', d: [`
SwiftUI ghi lại **từng thuộc tính** mà «body» đã đọc. Thuộc tính khác đổi thì View đó không chạy lại.

Bên dưới, macro «@Observable» biến mỗi thuộc tính thành một cặp đọc và ghi có báo cáo: ai vừa đọc tôi, và tôi vừa đổi. Vì vậy không phải tự đánh dấu gì.

~ Người soát vé chỉ gọi đúng hàng ghế có thay đổi, không đánh thức cả phòng chiếu.

Kiểu cũ «ObservableObject» với «@Published» thì khác: một thứ đổi là mọi View đang theo dõi object đều chạy lại.`],
      v: ['tabs', { title: 'Cart có tickets và note', tabs: [
        { name: 'Đang yên', s: {}, n: 'Màn A đọc «tickets». Màn B đọc «note».' },
        { name: 'tickets đổi', s: { a: 1, t: 1 }, n: 'Chỉ «body» của A chạy lại.' },
        { name: 'note đổi', s: { b: 1, o: 1 }, n: 'Chỉ «body» của B chạy lại.' }] }] },
    { t: 'Cần binding thì thêm @Bindable', s: '@Bindable', g: 'm', d: [`
«let booking» đủ để đọc, và đủ để gọi «booking.seats = 3» trong một nút. Nhưng «TextField» thì đòi một sợi dây, mà «$» chỉ có khi thuộc tính được bọc.

Nhận một object mà muốn dùng «$» với thuộc tính của nó, như cho «TextField», thì khai báo **@Bindable**.`,
      ui`
@Observable
class Booking {
    var name = "An"
    var seats = 2
}

struct BookingForm: View {
    @Bindable var booking: Booking
    var body: some View {
        Form {
            TextField("Tên", text: $booking.name)
            Stepper("Ghế: \(booking.seats)",
                    value: $booking.seats, in: 1...8)
        }
    }
}

struct ContentView: View {
    @State private var booking = Booking()
    var body: some View {
        BookingForm(booking: booking)
    }
}`, `
«@State private var booking» đã cho dùng «$booking.name» sẵn, không cần thêm «@Bindable».`] },
    { t: 'Gặp code cũ thì đọc thế nào', s: 'Code cũ', g: 't', d: [`
Dự án viết trước iOS 17 dùng bộ tên khác. Ý nghĩa giống nhau:`, `
<div class="wrap"><table class="stack"><thead><tr><th>Cũ</th><th>Mới</th></tr></thead><tbody><tr><td><code>class X: ObservableObject</code></td><td><code>@Observable class X</code></td></tr><tr><td><code>@Published var a</code></td><td><code>var a</code></td></tr><tr><td><code>@StateObject</code></td><td><code>@State</code></td></tr><tr><td><code>@ObservedObject</code></td><td><code>let</code> hoặc <code>@Bindable</code></td></tr><tr><td><code>@EnvironmentObject</code></td><td><code>@Environment(X.self)</code></td></tr></tbody></table></div>`, `
Thuộc tính nào không cần theo dõi thì thêm «@ObservationIgnored».

! Chuyển từng class một thì được, nhưng đừng trộn: một class đã «@Observable» mà vẫn khai báo bằng «@StateObject» là lỗi biên dịch.`,
      apple('documentation/swiftui/managing-model-data-in-your-app', 'Managing model data in your app', 'documentation/swiftui/migrating-from-the-observable-object-protocol-to-the-observable-macro', 'Migrating to the Observable macro')],
      v: ['sorter', { title: 'Có cần class không?', ask: 'Nên đưa vào một class @Observable?', yes: 'Nên', no: 'Không cần', items: [
        { txt: 'Giỏ vé, dùng ở ba màn hình', yes: true, why: 'Nhiều nơi cùng đọc và sửa.' },
        { txt: 'Một nút đang mở hay đóng', yes: false, why: '«@State» là đủ, chỉ View đó quan tâm.' },
        { txt: 'Danh sách phim tải từ mạng, có trạng thái đang tải và lỗi', yes: true, why: 'Có logic đi kèm, tách ra còn dễ kiểm thử.' },
        { txt: 'Một phim để hiện chi tiết', yes: false, why: 'Truyền struct bằng «let».' }] }] }],
  quiz: [
    { q: 'View tạo ra class «@Observable» thì giữ bằng gì?', a: ['«@State private var»', '«@Binding»', '«let» thường'], c: 0, w: 'Dùng «let» thì mỗi lần View được tạo lại là một object mới.' },
    { q: 'Class có 10 thuộc tính, «body» chỉ đọc 1. Khi nào nó chạy lại?', a: ['Khi bất kỳ cái nào đổi', 'Chỉ khi thuộc tính đã đọc đổi'], c: 1, w: 'Đó là điểm hơn của «@Observable» so với «ObservableObject».' },
    { q: 'Nhận «var cart: Cart» và cần «$cart.note». Sửa sao?', a: ['Thêm «@Bindable»', 'Thêm «@State»', 'Thêm «@Published»'], c: 0, w: 'Object không phải của View này nên không dùng «@State».' },
    { q: 'Viết «let cart = Cart()» trong View thay vì «@State private var cart = Cart()». Hậu quả?', a: ['Không khác gì', 'Mỗi lần View được tạo lại là một giỏ mới, vé đã chọn mất', 'Lỗi biên dịch'], c: 1, w: 'Struct tạo lại thì thuộc tính thường cũng tạo lại. «@State» giữ object đó ngoài struct.' }]
},
{
  id: 'environment', name: 'Environment', sum: 'Truyền dữ liệu xuống sâu mà không phải đưa qua từng lớp.',
  steps: [
    { t: 'Không khí quanh mọi View', s: 'Environment', g: 'k', d: [`
App có 6 lớp màn hình lồng nhau, và nút ở lớp cuối cần biết đang sáng hay tối. Chuyền tay qua cả 6 lớp, trong khi 5 lớp giữa không hề dùng tới, thì phí công.

**Environment** là bộ giá trị mà View nào bên trong cũng đọc được, không cần ai truyền tay: chế độ sáng tối, cỡ chữ, ngôn ngữ…

Cha đặt giá trị cho **cả nhánh bên dưới** bằng «.environment(…)».

~ Đèn trong phòng chiếu: tắt một công tắc, mọi hàng ghế đều tối, không phải báo từng người.`],
      v: turns('Đặt cho nhánh bên dưới', 'mid', x => ui`
struct Greeting: View {
    @Environment(\.colorScheme) private var scheme
    var body: some View {
        Label(scheme == .dark ? "Đang tối" : "Đang sáng",
              systemImage: scheme == .dark ? "moon" : "sun.max")
            .font(.title2)
            .padding()
            .background(.background, in: .capsule)
    }
}

struct ContentView: View {
    var body: some View {
        Greeting()
            .padding(60)
            .background(.indigo)${x}
    }
}`, [
        ['Mặc định', '', 'Theo máy của người dùng, ở đây là nền sáng.'],
        ['Ép sang tối', '\n            .environment(\\.colorScheme, .dark)', '«Greeting» không đổi dòng nào mà vẫn hiện khác, vì nó đọc từ environment.']]) },
    { t: 'Đưa object của bạn vào', s: 'Object dùng chung', g: 'm', d: [`
Giỏ vé mà mười màn hình cùng dùng thì đặt vào environment ở trên cùng, chỗ nào cần mới lấy ra bằng **kiểu của nó**.`,
      ui`
@Observable
class Cart {
    var count = 2
}

struct CartBadge: View {
    @Environment(Cart.self) private var cart
    var body: some View {
        Label("\(cart.count) vé", systemImage: "cart")
            .font(.title)
    }
}

struct ContentView: View {
    @State private var cart = Cart()
    var body: some View {
        CartBadge()
            .environment(cart)
    }
}`, `
! Quên «.environment(cart)» thì app **dừng lúc chạy**, trình biên dịch không báo. Preview của View đó cũng phải gắn vào.

Có thể khai báo «@Environment(Cart.self) private var cart: Cart?» để nhận «nil» thay vì dừng app. Hợp với View dùng ở cả nơi có giỏ lẫn nơi không có.`] },
    { t: 'Hành động có sẵn', s: 'dismiss, openURL', g: 'm', d: [`
Environment còn chứa những **hành động** gọi được như hàm:

- «dismiss»: đóng màn hình đang mở.
- «openURL»: mở một trang web.
- «scenePhase»: app đang hiện hay đã xuống nền.

Cái hay của «dismiss»: màn chi tiết không cần biết mình được mở bằng sheet hay bằng cách đẩy vào. Ai mở thì người đó quyết định, còn nó chỉ nói “tôi xong rồi”.`,
      ui({ shot: 0 })`
struct TicketView: View {
    @Environment(\.dismiss) private var dismiss
    @Environment(\.openURL) private var openURL
    var body: some View {
        VStack {
            Button("Điều khoản") {
                openURL(URL(string: "https://example.com")!)
            }
            Button("Đóng") { dismiss() }
        }
    }
}`],
      v: ['tabs', { title: 'dismiss() đóng cái gì?', tabs: [
        { name: 'Trong sheet', s: { a: 'sheet', r: 'sheet đóng' }, n: 'Đóng tấm sheet chứa View này.' },
        { name: 'Trong NavigationStack', s: { a: 'chi tiết', r: 'về danh sách' }, n: 'Quay lại màn trước.' },
        { name: 'Màn đầu tiên', s: { a: 'gốc', r: 'không có gì' }, n: 'Không có gì để đóng nên không xảy ra gì.' }] }] },
    { t: 'Tự thêm một giá trị', s: '@Entry', g: 'm', d: [`
Macro **@Entry** tạo một giá trị environment mới trong một dòng. Rất hợp cho màu chủ đề, cờ cấu hình.`,
      ui`
extension EnvironmentValues {
    @Entry var roomColor: Color = .gray
}

struct RoomTag: View {
    @Environment(\.roomColor) private var color
    let name: String
    var body: some View {
        Text(name)
            .padding()
            .background(color.opacity(0.4), in: .capsule)
    }
}

struct ContentView: View {
    var body: some View {
        VStack(spacing: 16) {
            RoomTag(name: "Phòng thường")
            RoomTag(name: "Phòng IMAX")
                .environment(\.roomColor, .orange)
        }
        .font(.title2)
    }
}`, `
Đừng dùng environment để khỏi phải nghĩ. Truyền xuống một hai lớp thì tham số thường **rõ hơn**: nhìn «init» là biết View cần gì.

Hợp với environment: thứ **cả một nhánh** đều cần và hiếm khi đổi, như màu chủ đề, giỏ vé, người đang đăng nhập. Không hợp: tên phim của riêng một dòng.`,
      apple('documentation/swiftui/environment', 'Environment')] }],
  quiz: [
    { q: 'Quên gắn «.environment(cart)» thì sao?', a: ['Lỗi biên dịch', 'App dừng khi View đó hiện ra', '«cart» là nil'], c: 1, w: 'Trình biên dịch không kiểm tra được, nên hãy gắn ở nơi cao nhất.' },
    { q: 'Đặt «.environment» lên một View thì ai nhận được?', a: ['Cả app', 'View đó và mọi thứ bên trong', 'View cha'], c: 1, w: 'Environment chỉ chảy xuống.' },
    { q: 'View con trực tiếp cần tên phim. Nên truyền kiểu gì?', a: ['Tham số thường', 'Environment'], c: 0, w: 'Gần thì truyền thẳng cho rõ.' },
    { q: 'Đặt «.environment(cart)» lên màn chính, nhưng màn mở bằng Preview vẫn crash. Vì sao?', a: ['Preview không hỗ trợ class', 'Preview mở thẳng View đó, không đi qua màn chính nên không có giỏ', 'Phải thêm «@Bindable»'], c: 1, w: 'Preview là một cây View riêng. Gắn «.environment(Cart())» ngay trong «#Preview».' }]
},
{
  id: 'danh-tinh', name: 'Danh tính của View', sum: 'SwiftUI làm sao biết đây vẫn là View cũ, và vì sao trạng thái đôi khi tự mất.',
  steps: [
    { t: 'Vẫn là nó, hay là cái mới?', s: 'Danh tính', g: 'k', d: [`
«@State» nằm ở kho ngoài struct, vậy khi View được tạo lại, SwiftUI biết lấy đúng món nào trong kho? Câu trả lời giải thích gần hết những lần “tự nhiên mất chữ”, “tự nhiên giật”.

Mỗi lần «body» chạy lại, SwiftUI phải khớp bản mới với bản cũ. Nó dựa vào **danh tính**:

- **Theo vị trí**: “cái thứ hai trong VStack này”. Đây là mặc định.
- **Theo mã**: bạn đặt bằng «.id(…)» hoặc mã trong «ForEach».

Cùng danh tính thì **giữ «@State»** và chuyển động mượt. Khác danh tính là View mới, state làm lại từ đầu.

~ Kho gửi áo nhớ theo **số thẻ**, không nhớ mặt. Đưa số thẻ khác thì dù vẫn là bạn, bạn nhận về một cái móc trống.`],
      v: ['tabs', { title: 'Counter đang đếm tới 3', tabs: [
        { name: 'Lúc đầu', s: { i: 'số 1', k: '3' }, n: 'Kho giữ số 3 cho “View ở vị trí 1”.' },
        { name: 'Cha vẽ lại', s: { i: 'số 1', k: '3' }, n: 'Vẫn ở vị trí 1, nên vẫn là 3.' },
        { name: 'Đổi .id', s: { i: 'mã mới', k: '0' }, n: 'Mã khác, coi như View mới. Đếm lại từ 0.' }] }] },
    { t: 'if else tạo hai danh tính', s: 'if và else', g: 'v', d: [`
Hai nhánh của «if» là **hai vị trí khác nhau**, dù bên trong viết y hệt. Đổi nhánh là bỏ View cũ, tạo View mới: state mất.

! Lỗi này khó thấy vì code trông hoàn toàn hợp lý, và chỉ lộ ra khi người dùng đang gõ dở mà đúng lúc điều kiện đổi.`],
      v: ['trace', { title: 'Ghi chú biến mất', code: ui({ shot: 0 })`
struct NoteField: View {
    @State private var note = ""
    var body: some View {
        TextField("Ghi chú", text: $note)
    }
}

struct ContentView: View {
    @State private var vip = false
    var body: some View {
        if vip {
            NoteField().padding()
        } else {
            NoteField()
        }
        Toggle("Ghế VIP", isOn: $vip)
    }
}`, frames: [
        { l: [13, 14], s: { b: 'ghế gần' }, n: 'Người dùng gõ “ghế gần” vào ô ở nhánh «else».' },
        { l: [16], s: { b: 'ghế gần', v: 'bật' }, n: 'Bật VIP.' },
        { l: [13, 14], s: { b: 'nil', v: 'bật' }, n: 'Nhánh «else» biến mất, kéo theo state của nó.' },
        { l: [11, 12], s: { b: 'nil', a: 'trống', v: 'bật' }, n: 'Nhánh «if» tạo một «NoteField» mới, ô trống trơn.' }] }] },
    { t: 'Giữ một View, đổi giá trị', s: 'Cách chữa', g: 'm', d: [`
Viết **một** View và đưa điều kiện vào modifier. Danh tính không đổi, chữ vẫn còn, khoảng đệm còn chuyển động được.`,
      ui`
struct NoteField: View {
    @State private var note = "ghế gần"
    var body: some View {
        TextField("Ghi chú", text: $note)
            .textFieldStyle(.roundedBorder)
    }
}

struct ContentView: View {
    @State private var vip = true
    var body: some View {
        VStack {
            NoteField()
                .padding(vip ? 32 : 0)
            Toggle("Ghế VIP", isOn: $vip)
        }
        .padding()
    }
}`, `
«if» vẫn đúng khi hai nhánh thật sự là hai thứ khác nhau, như danh sách và màn hình lỗi.

Quy tắc: **cùng một thứ, khác vẻ ngoài** thì một View và đổi giá trị. **Hai thứ khác nhau** thì «if».`] },
    { t: 'Mã trong ForEach phải bền', s: 'Mã của dòng', g: 'v', d: [`
Trong danh sách, danh tính là **mã của phần tử**. Mã phải thuộc về dữ liệu và không đổi.

Lấy gì làm mã? Mã từ máy chủ hoặc từ cơ sở dữ liệu. Dữ liệu tự tạo thì đặt «let id = UUID()» trong **model**, tạo một lần cùng với phần tử.

- Dùng **vị trí** làm mã: xoá dòng đầu thì mọi dòng nhận nhầm state của dòng khác.
- Dùng **UUID() tạo trong body**: lần nào vẽ cũng là dòng mới, state mất và danh sách giật.

Ngược lại, cố ý đổi «.id» là cách gọn để **làm lại từ đầu** một View.`],
      v: ['tabs', { title: 'Tim đỏ ở dòng B, rồi xoá dòng A', tabs: [
        { name: 'Trước', s: { r: ['A', 'B ♥', 'C'] }, n: 'Dòng B đang được yêu thích, lưu trong «@State» của dòng.' },
        { name: 'Mã là vị trí', s: { r: ['B', 'C ♥'], x: 1 }, n: 'Tim nằm ở “dòng số 2”. Xoá A, dòng số 2 giờ là C. Sai.' },
        { name: 'Mã là phim', s: { r: ['B ♥', 'C'], x: 0 }, n: 'Tim đi theo mã của phim B. Đúng.' }] }] }],
  quiz: [
    { q: 'Khi nào «@State» của một View bị làm lại từ đầu?', a: ['Mỗi khi cha vẽ lại', 'Khi danh tính của View đổi', 'Không bao giờ'], c: 1, w: 'Đổi «.id», đổi nhánh «if», hoặc View biến mất rồi hiện lại.' },
    { q: '«ForEach(movies.indices, id: \\.self)» nguy hiểm khi nào?', a: ['Danh sách có thêm, xoá, đổi chỗ', 'Danh sách dài', 'Không bao giờ'], c: 0, w: 'Vị trí không đi theo dữ liệu.' },
    { q: 'Muốn xoá trắng cả form, cách gọn nhất?', a: ['Gán lại từng state', 'Đổi «.id» của form'], c: 1, w: 'Danh tính mới thì mọi state bên trong về ban đầu.' },
    { q: 'Màn hồ sơ mở cho An, đang gõ dở, rồi đổi sang Bình mà chữ của An vẫn còn. Sửa gọn nhất?', a: ['Gắn «.id(user.id)» lên form', 'Đổi «@State» thành «let»', 'Gọi lại «body»'], c: 0, w: 'Cùng vị trí nên SwiftUI coi là cùng một form. Đổi mã thì nó hiểu đây là form khác và làm lại từ đầu.' }]
},
{
  id: 'vong-doi', name: 'Việc theo vòng đời', sum: 'Chạy việc khi màn hình hiện ra, khi giá trị đổi, và tự huỷ khi rời đi.',
  steps: [
    { t: 'task: việc gắn với màn hình', s: '.task', g: 'm', d: [`
Danh sách phim phải tải từ mạng. Đặt trong «body» thì tải lại mỗi lần vẽ, đặt trong «init» cũng vậy vì View được tạo lại liên tục. Cần một chỗ gắn với **màn hình đang hiện**, không phải với struct.

«.task» chạy một việc «async» **trước khi View hiện ra**, và **tự huỷ** khi View biến mất. Đây là chỗ đúng để tải dữ liệu.

Tự huỷ đáng giá hơn bạn nghĩ: khách mở rồi thoát ngay thì không còn việc tải nào chạy thừa, và không có kết quả nào quay về một màn hình đã đóng.`,
      ui`
struct ContentView: View {
    @State private var titles: [String] = []
    var body: some View {
        List(titles, id: \.self) { Text($0) }
            .overlay {
                if titles.isEmpty { ProgressView() }
            }
            .task {
                try? await Task.sleep(for: .seconds(1))
                titles = Movie.all.map(\.title)
            }
    }
}`, `
<p>Đoạn chờ một giây giả làm mạng chậm. Muốn hiểu kỹ về <code>async</code> thì xem khoá <a href="../swift-concurrency/">Swift Concurrency</a>.</p>`] },
    { t: 'Chạy lại khi giá trị đổi', s: 'task(id:)', g: 'c', d: [`
«.task(id: day)»: khi «day» đổi, việc cũ **bị huỷ** rồi việc mới bắt đầu. Hợp để tải lại theo ngày đang chọn, hoặc tìm kiếm khi người dùng đang gõ.

! Bị huỷ không có nghĩa là dừng ngay lập tức. Việc của bạn phải **để ý** mình đã bị huỷ. Các hàm mạng và «Task.sleep» của Apple đã làm sẵn: chúng ném lỗi huỷ.`],
      v: ['timeline', { title: 'Người dùng đổi ngày trong lúc đang tải', unit: 'giây', modes: [
        { name: 'task(id:)', note: 'Việc cũ bị huỷ. Chỉ kết quả của ngày mới được hiện.', lanes: [{ n: 'Thứ 6', segs: [[0, 1.2, 'tải', 'run'], [1.2, .3, 'huỷ', 'block']] }, { n: 'Thứ 7', segs: [[1.2, 2, 'tải', 'run'], [3.2, .8, 'hiện', 'other']] }] },
        { name: 'Tự gọi Task { }', note: 'Hai việc cùng chạy. Cái chậm về sau ghi đè, màn hình hiện sai ngày.', lanes: [{ n: 'Thứ 6', segs: [[0, 3.4, 'tải chậm', 'run'], [3.4, .6, 'đè!', 'block']] }, { n: 'Thứ 7', segs: [[1.2, 1.4, 'tải', 'run'], [2.6, .8, 'hiện', 'other']] }] }] }] },
    { t: 'onChange: phản ứng với thay đổi', s: '.onChange', g: 'm', d: [`
«.onChange(of:)» chạy khi một giá trị đổi. Dùng cho **việc phụ**: ghi nhật ký, rung máy, lưu nháp.

Phân biệt: kết quả là **thứ hiện trên màn hình** thì tính ra trong «body». Kết quả là **việc làm ra ngoài màn hình** thì «.onChange».`,
      ui`
struct ContentView: View {
    @State private var seats = 2
    @State private var message = "Chưa đổi gì"
    var body: some View {
        VStack(spacing: 16) {
            Stepper("Ghế: \(seats)", value: $seats, in: 1...8)
            Text(message)
        }
        .padding()
        .onChange(of: seats) { old, new in
            message = "Từ \(old) sang \(new)"
        }
    }
}`, `
! Đừng dùng «.onChange» để giữ hai state khớp nhau. Tính ra được thì tính, như ở chương 6.`] },
    { t: 'onAppear có thể chạy nhiều lần', s: 'Lúc nào chạy', g: 'v', d: [`
«.onAppear» và «.task» chạy **mỗi lần View hiện ra**: quay lại từ màn chi tiết, đổi tab rồi về, dòng cuộn ra rồi cuộn vào.

Chỉ muốn tải một lần thì tự kiểm tra: «if movies.isEmpty».

Muốn biết app vừa quay lại từ nền thì dùng «scenePhase», vì lúc đó View không “hiện ra” lại.`,
      ui({ shot: 0 })`
struct ContentView: View {
    @Environment(\.scenePhase) private var phase
    @State private var opened = 0
    var body: some View {
        Text("Mở lại \(opened) lần")
            .onChange(of: phase) {
                if phase == .active { opened += 1 }
            }
    }
}`],
      v: ['sorter', { title: '.task có chạy lại không?', ask: 'Chuyện này làm .task của màn danh sách chạy lại?', yes: 'Có', no: 'Không', items: [
        { txt: 'Vào chi tiết rồi quay lại danh sách', yes: true, why: 'Danh sách biến mất rồi hiện ra lần nữa.' },
        { txt: 'Một @State trong màn đó đổi', yes: false, why: '«body» chạy lại, nhưng View không biến mất.' },
        { txt: 'Khoá máy rồi mở lại', yes: false, why: 'Màn hình vẫn đó. Dùng «scenePhase».' },
        { txt: 'Giá trị trong task(id:) đổi', yes: true, why: 'Việc cũ bị huỷ, việc mới chạy.' }] }] }],
  quiz: [
    { q: 'Rời màn hình khi «.task» đang tải thì sao?', a: ['Việc vẫn chạy tới cùng', 'Việc bị huỷ', 'App dừng'], c: 1, w: '«.task» gắn với tuổi thọ của View.' },
    { q: 'Ô tìm kiếm gọi máy chủ theo chữ đang gõ. Nên dùng gì?', a: ['«.task(id: text)»', '«.onAppear»', 'Gọi trong «body»'], c: 0, w: 'Gõ thêm chữ thì việc cũ tự huỷ.' },
    { q: 'Cần tổng tiền đổi theo số vé. Dùng gì?', a: ['«.onChange» rồi gán vào state', 'Computed property'], c: 1, w: 'Không cần phản ứng, chỉ cần tính.' },
    { q: 'Mỗi lần quay lại từ màn chi tiết, danh sách lại chớp vòng xoay và tải lại từ đầu. Vì sao?', a: ['«.task» chạy lại khi màn danh sách hiện ra lần nữa', 'Vì «List» quên dữ liệu', 'Vì «@State» bị xoá'], c: 0, w: 'State vẫn còn. Thêm «guard movies.isEmpty else { return }» ở đầu việc tải là hết chớp.' }]
});
