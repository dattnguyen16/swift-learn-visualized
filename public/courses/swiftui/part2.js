part('Dữ liệu và màn hình',
{
  id: 'state', name: '@State', sum: 'Giá trị do View giữ, và khi nó đổi thì màn hình đổi theo.',
  steps: [
    { t: 'Vì sao View cần @State', s: 'Vì sao cần', g: 'v', d: [`
Bạn cần đếm số vé khách đang chọn, và nghĩ ngay tới «var tickets = 1». Cách này không được. Trong «body» bạn không sửa được thuộc tính thường, mà giả sử sửa được thì cũng mất, vì View là struct và được tạo lại liên tục.`, ui({ title: 'Không được', shot: 0, bad: 'left side of mutating operator' })`
struct ContentView: View {
    var tickets = 1
    var body: some View {
        Button("Vé: \(tickets)") {
            tickets += 1
        }
    }
}`, `
Khi bạn thêm **@State**, SwiftUI cất giá trị ở **một nơi riêng bên ngoài struct** và nhớ rằng nó thuộc về View này.

~ Bạn gửi áo ở quầy và cầm về một chiếc thẻ. View giống như chiếc thẻ, in lại bao nhiêu lần cũng được, còn chiếc áo thì vẫn treo ở quầy.`],
      v: ['tabs', { title: 'Tạo lại View thì giá trị còn không?', tabs: [
        { name: 'var thường', s: { v: '1', k: '' }, n: 'Giá trị nằm trong struct, nên struct được tạo lại thì số vé cũng quay về 1.' },
        { name: '@State', s: { v: 'mới', k: '3' }, n: 'Struct đã là bản mới, nhưng giá trị nằm trong kho của SwiftUI nên vẫn là 3.' }] }] },
    { t: 'Đổi @State thì màn hình tự vẽ lại', s: 'Vòng cập nhật', g: 'k', d: [`
Bạn luôn khai báo «@State private var» kèm một giá trị ban đầu. Nó phải là **private**, vì chỉ View này được giữ giá trị đó.

Mỗi khi «body» **đọc** «tickets», SwiftUI ghi lại điều đó. Nhờ vậy khi «tickets» đổi, nó biết phải chạy lại đúng những View đã đọc, còn View khác thì để yên.

! Vừa gán xong thì màn hình **chưa** đổi ngay tại dòng đó. SwiftUI đợi code của bạn chạy xong rồi mới vẽ lại một lần, nên có gán liền năm giá trị thì cũng chỉ vẽ một lần.`],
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
        { l: [2], s: { k: 1 }, n: 'Khi View hiện ra lần đầu, SwiftUI cất số 1 vào kho.' },
        { l: [3, 4, 5], s: { k: 1, m: 'Vé: 1' }, n: '«body» đọc «tickets», và SwiftUI ghi nhớ rằng View này phụ thuộc vào nó.' },
        { l: [6, 7], s: { k: 2, m: 'Vé: 1' }, n: 'Bấm nút thì số trong kho thành 2. Màn hình chưa đổi ngay ở dòng này.' },
        { l: [3, 4, 5], s: { k: 2, m: 'Vé: 2' }, n: 'SwiftUI chạy lại «body», thấy chữ khác đi nên cập nhật chữ.' },
        { l: [6, 7], s: { k: 3, m: 'Vé: 2' }, n: 'Bấm lần nữa.' },
        { l: [3, 4, 5], s: { k: 3, m: 'Vé: 3' }, n: 'Lại một vòng như vậy nữa, mà bạn chưa hề đụng tới nhãn chữ.' }] }] },
    { t: 'Giá trị tính được thì không cần @State', s: 'Tính thay vì lưu', g: 'm', d: [`
Tổng tiền tính được từ số vé, nên bạn **đừng** tạo thêm một «@State» cho nó. Khi hai giá trị cùng nói về một chuyện, sớm muộn chúng cũng lệch nhau. Hãy dùng computed property:`, ui`
struct ContentView: View {
    @State private var tickets = 2
    private var total: Int { tickets * 90_000 }
    var body: some View {
        VStack(spacing: 16) {
            Stepper("Số vé: \(tickets)",
                    value: $tickets, in: 1...8)
            LabeledContent("Tổng", value: total,
                           format: .currency(code: "VND"))
                .bold()
        }
        .padding()
    }
}`, `
«Stepper» là cặp nút cộng trừ có sẵn, còn «LabeledContent» đặt nhãn ở một mép và giá trị ở mép kia. Dấu «$» trước «tickets» sẽ được giải thích ở chương sau.

Quy tắc chung là mỗi dữ kiện chỉ có **một nguồn duy nhất**, còn những gì khác thì tính ra từ đó. Vì vậy trước khi thêm một «@State», bạn hãy tự hỏi xem có **suy ra được** nó từ những gì đang có không.`] },
    { t: 'Giá trị ban đầu chỉ được dùng một lần', s: 'Giá trị ban đầu', g: 'v', d: [`
Giá trị ban đầu của «@State» chỉ được dùng **khi View xuất hiện lần đầu**. Sau đó View cha có truyền xuống số mới thì state cũng không đổi theo.

SwiftUI làm vậy để giữ công sức của người dùng. Giả sử khách đã chỉnh từ 2 lên 5 ghế, rồi View cha vẽ lại vì một lý do chẳng liên quan. Nếu lúc đó state bị đặt về 2 thì khách phải chọn lại từ đầu.

Nếu View chỉ cần hiện giá trị của cha, bạn dùng «let» thay cho «@State». Nếu cả hai cùng cần sửa, bạn dùng «@Binding», sẽ học ở chương sau.

**Từ Xcode 27**, «@State» là một macro. Khi đặt giá trị trong «init», bạn **đừng** ghi giá trị ở chỗ khai báo nữa:`, ui({ shot: 0, title: 'Đặt giá trị đầu trong init' })`
struct SeatPicker: View {
    @State private var count: Int
    init(suggested: Int) {
        count = suggested
    }
    var body: some View {
        Stepper("Số ghế: \(count)", value: $count)
    }
}`, `
Trong những dự án viết bằng Xcode cũ hơn, bạn sẽ gặp dòng «_count = State(initialValue: suggested)» ở trong «init». Nó cũng làm đúng việc này.`, apple('documentation/swiftui/state()', 'State()', 'documentation/swiftui/managing-user-interface-state', 'Managing user interface state')],
      v: ['tabs', { title: 'Cha đổi gợi ý từ 2 sang 4', tabs: [
        { name: 'Lần đầu', s: { p: '2', k: '2' }, n: 'State nhận 2 làm giá trị ban đầu.' },
        { name: 'Cha gửi 4', s: { p: '4', k: '2' }, n: 'View vẫn là View cũ nên state giữ nguyên 2. Rất nhiều người hiểu nhầm chỗ này.' }] }] }],
  quiz: [
    { q: '«@State» lưu giá trị ở đâu?', a: ['Ngay bên trong struct của View', 'Ở vùng SwiftUI giữ riêng', 'Trong một tệp trên máy'], c: 1, w: 'Vì nằm ngoài struct nên View có tạo lại thì giá trị vẫn còn. Nhưng khi tắt app thì nó mất.' },
    { q: 'Có danh sách ghế và cần số ghế. Nên làm gì?', a: ['Thêm một «@State» để giữ số ghế', 'Đọc thẳng «seats.count»', 'Cập nhật số ghế trong «.onChange»'], c: 1, w: 'Số ghế đã tính được từ danh sách, lưu thêm một nơi nữa chỉ tạo cơ hội để hai số lệch nhau.' },
    { q: 'View cha truyền giá trị mới vào «init» thì «@State» trong View con ra sao?', a: ['Đổi theo giá trị mới ngay', 'Giữ nguyên giá trị đang có', 'Trở về giá trị rỗng ban đầu'], c: 1, w: 'Giá trị ban đầu chỉ được dùng một lần, lúc View xuất hiện.' },
    { q: 'Màn sửa hồ sơ nhận «name» từ View cha và chép vào «@State». Khi cha tải xong tên mới từ mạng, ô nhập vẫn hiện tên cũ. Vì sao?', a: ['Vì mạng chậm nên tên mới chưa về tới', 'Vì state chỉ nhận giá trị ban đầu một lần', 'Vì state chưa được đánh dấu «private»'], c: 1, w: 'State đã có giá trị từ lần đầu nên không nhận thêm nữa. Muốn theo cha thì bạn dùng «@Binding», hoặc chỉ mở màn hình này khi đã có dữ liệu.' }]
},
{
  id: 'binding', name: '@Binding', sum: 'Cho View con sửa được giá trị của cha mà không phải giữ một bản sao.',
  steps: [
    { t: 'Cho ô nhập sửa dữ liệu bằng dấu $', s: 'Dấu $', g: 'k', d: [`
«TextField» là View của Apple, còn cái tên cần nhập lại nằm trong View của bạn. Nếu chỉ đưa «name» vào, nó nhận được **một bản sao**: hiện lên thì được, nhưng người dùng gõ xong thì không có đường gửi về.

Vì vậy bạn đưa vào «$name». Khi thêm dấu «$», bạn nhận được một **Binding**, tức là một đường dây vừa đọc **vừa ghi** được vào chính giá trị gốc.

~ Giống điều khiển từ xa của máy chiếu: bạn xem được độ sáng hiện tại và chỉnh được luôn, còn máy chiếu thì vẫn chỉ có một.

Mọi ô nhập của SwiftUI đều cần binding, vì chúng vừa hiện giá trị vừa sửa nó:`, ui`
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
    { t: 'Cho View con sửa dữ liệu của View cha', s: '@Binding', g: 'm', d: [`
View con khai báo «@Binding var» và không ghi giá trị ban đầu. View cha giữ «@State» rồi đưa «$…» xuống.

View con không cần biết giá trị thật nằm ở đâu, chỉ cần đọc và ghi được là đủ. Vì vậy «SeatButton» dùng lại được ở bất cứ màn hình nào.

! Đừng để View con chép giá trị vào một «@State» riêng rồi tìm cách báo lại cho cha. Đã có hai bản thì sẽ có lúc hai bản khác nhau.`],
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
        { l: [11], s: { k: 'false' }, n: 'Giá trị do View cha giữ, và chỉ có đúng một bản.' },
        { l: [13], s: { k: 'false', b: '$seat' }, n: 'View cha đưa «$seat», tức sợi dây dẫn tới giá trị đó, cho View con.' },
        { l: [4], s: { k: 'false', b: '$seat', c: 'Trống' }, n: 'View con đọc qua sợi dây và hiện “Trống”.' },
        { l: [5], s: { k: 'true', b: '$seat', c: 'Trống' }, n: 'Khi bấm, View con ghi qua sợi dây và giá trị của cha đổi theo.' },
        { l: [4, 14], s: { k: 'true', b: '$seat', c: 'Đã chọn', t: '1 ghế' }, n: 'Cả hai View đọc cùng một giá trị nên cùng được cập nhật.' }] }] },
    { t: 'Khi nào dùng let, @State hay @Binding', s: 'let, State, Binding', g: 'q', d: [`
Bạn chọn được ngay khi trả lời hai câu: View này có **sửa** giá trị không, và **ai đang giữ** giá trị đó?

- Nếu chỉ đọc thì dùng «let».
- Nếu có sửa, và giá trị là của riêng View này, thì dùng «@State».
- Nếu có sửa, nhưng giá trị do View khác giữ, thì dùng «@Binding».

Còn nên đặt giá trị ở đâu? Hãy đặt ở **View thấp nhất mà vẫn bao trùm mọi nơi cần tới nó**. Đặt cao quá thì đổi một chút cũng phải vẽ lại nhiều, đặt thấp quá thì nơi khác không với tới.`],
      v: ['decide', { title: 'Khai báo thế nào?', nodes: {
        start: { q: 'View này có sửa giá trị không?', y: 'own', n: 'let' },
        own: { q: 'Có nơi nào khác cũng cần giá trị này không?', y: 'up', n: 'state' },
        up: { q: 'Nơi đó có phải là View cha không?', y: 'binding', n: 'model' },
        let: { r: 'let', d: 'Khi cha đổi, View được tạo lại với giá trị mới.' },
        state: { r: '@State private var', d: 'Của riêng View này.' },
        binding: { r: '@Binding var', d: 'View cha giữ «@State», còn View con nhận «$…».' },
        model: { r: '@Observable', d: 'Khi nhiều màn hình cùng dùng, bạn đưa giá trị vào một class, sẽ học ở chương 8.' } } }] },
    { t: 'Sửa một phần tử trong mảng', s: 'Trong mảng', g: 'm', d: [`
Để sửa một dòng trong danh sách, bạn phải biết nó ứng với phần tử nào của mảng. Tự dò bằng «firstIndex» thì dài dòng, lại dễ sai khi mảng thay đổi.

Thay vào đó, bạn viết «ForEach($seats) { $seat in … }», và mỗi dòng nhận được một binding tới **đúng phần tử của nó**.`, ui`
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
Khi muốn xem trước một View nhận binding, bạn đưa vào «.constant(true)», tức là một binding có giá trị cố định.`] },
    { t: 'Tự viết binding khi kiểu không khớp', s: 'Binding tự viết', g: 'm', d: [`
«Toggle» đòi một «Binding<Bool>». Vậy mà ghế khách đang chọn lại nằm trong một «Set», không hề có biến «Bool» nào để bạn thêm dấu «$».

Thật ra binding chỉ là **một cặp closure**, một cái để đọc và một cái để ghi. Khi dữ liệu không có sẵn đúng kiểu, bạn tự viết cặp đó:`, ui`
struct ContentView: View {
    @State private var picked: Set = ["A2"]
    var body: some View {
        VStack {
            ForEach(["A1", "A2", "A3"], id: \.self) { seat in
                Toggle("Ghế \(seat)", isOn: isPicked(seat))
            }
            Text("Đã chọn \(picked.count) ghế")
        }
        .padding()
    }

    private func isPicked(_ seat: String) -> Binding<Bool> {
        Binding {
            picked.contains(seat)
        } set: { isOn in
            if isOn { picked.insert(seat) }
            else { picked.remove(seat) }
        }
    }
}`, `
Dữ liệu thật vẫn chỉ có một, là «picked». Binding này không cất gì cả, nó chỉ đổi “ghế có trong tập hợp không” thành đúng sai để «Toggle» hiểu được.

! Phần ghi chỉ nên **ghi giá trị**. Nếu còn muốn lưu xuống máy hay gọi máy chủ khi khách đổi ghế, bạn để dành cho «.onChange» ở chương 11, vì chẳng ai nghĩ tới việc tìm những dòng đó trong một binding.`, apple('documentation/swiftui/binding', 'Binding')] }],
  quiz: [
    { q: 'Vì sao «TextField» cần «$name» chứ không phải «name»?', a: ['Vì «$» đổi «name» sang dạng chữ hiện ra được', 'Vì nó phải ghi lại những chữ người dùng gõ', 'Vì «name» nằm ngoài nên ô chữ không đọc được'], c: 1, w: 'Binding vừa đọc được vừa ghi được vào giá trị gốc.' },
    { q: 'Khai báo «@Binding» có cần giá trị ban đầu không?', a: ['Có, vì biến nào cũng phải có giá trị', 'Không, vì giá trị nằm ở View khác', 'Không, vì nó tự lấy giá trị rỗng'], c: 1, w: 'View con chỉ giữ đường dây dẫn tới giá trị, còn giá trị thật nằm ở View cha.' },
    { q: 'View con chỉ hiện tên phim thì dùng gì?', a: ['«@Binding var»', '«@State var»', '«let»'], c: 2, w: 'Đã không sửa gì thì «let» là đủ.' },
    { q: 'Phim yêu thích nằm trong một «Set» các mã phim, còn «Toggle» cần «Binding<Bool>». Làm thế nào?', a: ['Thêm một biến «Bool» cho mỗi phim trong app', 'Viết «Binding(get:set:)» dựa trên cái «Set» đó', 'Đổi «Set» thành mảng để lấy được dấu «$»'], c: 1, w: 'Thêm biến «Bool» là có hai nơi cùng nói về một chuyện. Binding tự viết thì không cất gì, nên không có gì để lệch.' },
    { q: 'Màn chọn ghế và thanh tổng tiền là hai View nằm cạnh nhau, và cả hai đều cần danh sách ghế đã chọn. Bạn đặt «@State» ở đâu?', a: ['Trong màn chọn ghế, nơi ghế được bấm', 'Trong View cha chứa cả hai', 'Ở cả hai, mỗi View giữ một «@State»'], c: 1, w: 'View cha là nơi thấp nhất bao trùm cả hai. Từ đó, màn chọn ghế nhận «@Binding», còn thanh tổng tiền chỉ cần «let».' }]
},
{
  id: 'observable', name: '@Observable', sum: 'Gom dữ liệu vào một class dùng chung, và chỉ vẽ lại nơi thật sự đọc nó.',
  steps: [
    { t: 'Gom dữ liệu dùng chung vào một class', s: 'Dữ liệu chung', g: 'k', d: [`
Giỏ vé có danh sách vé, tổng tiền, quy tắc giảm giá, và có tới năm màn hình cùng dùng. Nếu giữ hết bằng «@State» rồi chuyền năm sợi binding đi khắp nơi thì rất rối, mà phần tính toán lại nằm lẫn trong giao diện.

Lúc này bạn nên gom cả dữ liệu **lẫn** phần xử lý vào một class **@Observable** (iOS 17). Phải là class, vì mọi màn hình cần cùng nhìn vào **một** giỏ hàng, chứ không phải mỗi nơi một bản sao.`, ui`
@Observable
class Cart {
    var tickets: [String] = ["Mưa Đầu Mùa"]
    var total: Int { tickets.count * 75_000 }
    func add(_ title: String) { tickets.append(title) }
}

struct ContentView: View {
    @State private var cart = Cart()
    var body: some View {
        VStack(spacing: 16) {
            Text("\(cart.tickets.count) vé")
                .font(.title2)
            Text(cart.total, format: .currency(code: "VND"))
            Button("Thêm vé Trạm Cuối") {
                cart.add("Trạm Cuối")
            }
        }
    }
}`, `
View nào **tạo ra** object thì giữ nó bằng «@State» để object sống cùng View. View nào chỉ nhận vào thì khai báo bằng «let» hoặc «var» bình thường.

Struct của View được tạo lại liên tục, nhưng từ Xcode 27 thì «Cart()» chỉ chạy đúng một lần. Còn ở dự án dùng Xcode cũ hơn, mỗi lần như vậy lại có thêm một «Cart» được tạo ra rồi bỏ đi ngay. Dữ liệu vẫn đúng, chỉ là bạn đừng làm việc nặng trong «init» của class.`] },
    { t: 'Chỉ View đọc dữ liệu mới bị vẽ lại', s: 'Theo dõi chính xác', g: 'c', d: [`
SwiftUI ghi lại **từng thuộc tính** mà «body» đã đọc. Nếu một thuộc tính khác thay đổi, View đó không phải chạy lại.

Bạn không cần đánh dấu gì cả, vì macro «@Observable» đã biến mỗi thuộc tính thành một cặp đọc và ghi có báo cáo: báo khi có người đọc, và báo khi giá trị vừa đổi.

~ Hàng ghế nào có thay đổi thì nhân viên chỉ tới báo hàng đó, không đánh thức cả phòng chiếu.

Kiểu cũ dùng «ObservableObject» với «@Published» thì kém tinh hơn: chỉ cần một thuộc tính đổi là mọi View đang theo dõi object đều chạy lại.`],
      v: ['tabs', { title: 'Cart có tickets và note', tabs: [
        { name: 'Đang yên', s: {}, n: 'Màn A đọc «tickets», còn màn B đọc «note».' },
        { name: 'tickets đổi', s: { a: 1, t: 1 }, n: 'Chỉ «body» của A chạy lại.' },
        { name: 'note đổi', s: { b: 1, o: 1 }, n: 'Chỉ «body» của B chạy lại.' }] }] },
    { t: 'Lấy binding từ object với @Bindable', s: '@Bindable', g: 'm', d: [`
Với «let booking», bạn đọc được dữ liệu và gán được «booking.seats = 3» trong một nút. Nhưng «TextField» lại đòi binding, mà «let» thì không cho bạn dùng dấu «$».

Khi nhận một object và muốn dùng «$» với thuộc tính của nó, bạn khai báo bằng **@Bindable**.`, ui({ crop: 'top' })`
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
Nếu object được giữ bằng «@State private var booking» thì «$booking.name» đã dùng được sẵn, không cần thêm «@Bindable».`] },
    { t: 'Đọc code viết trước iOS 17', s: 'Code cũ', g: 't', d: [`
Những dự án viết trước iOS 17 dùng một bộ tên khác, nhưng ý nghĩa thì giống nhau. Bạn dùng bảng này để đọc code cũ hoặc chuyển nó sang kiểu mới:

<div class="wrap"><table class="stack"><thead><tr><th>Cũ</th><th>Mới</th></tr></thead><tbody><tr><td><code>class X: ObservableObject</code></td><td><code>@Observable class X</code></td></tr><tr><td><code>@Published var a</code></td><td><code>var a</code></td></tr><tr><td><code>@StateObject</code></td><td><code>@State</code></td></tr><tr><td><code>@ObservedObject</code></td><td><code>let</code> hoặc <code>@Bindable</code></td></tr><tr><td><code>@EnvironmentObject</code></td><td><code>@Environment(X.self)</code></td></tr></tbody></table></div>

Thuộc tính nào không cần theo dõi thì bạn thêm «@ObservationIgnored».

! Bạn có thể chuyển dần từng class, nhưng đừng trộn hai kiểu trên cùng một class. Một class đã là «@Observable» mà vẫn được khai báo bằng «@StateObject» thì không biên dịch được.`, apple('documentation/swiftui/managing-model-data-in-your-app', 'Managing model data in your app', 'documentation/swiftui/migrating-from-the-observable-object-protocol-to-the-observable-macro', 'Migrating to the Observable macro')],
      v: ['sorter', { title: 'Có cần class không?', ask: 'Có nên đưa vào một class @Observable không?', yes: 'Nên', no: 'Không cần', items: [
        { txt: 'Giỏ vé, dùng ở ba màn hình', yes: true, why: 'Có nhiều nơi cùng đọc và cùng sửa nó.' },
        { txt: 'Một nút đang mở hay đóng', yes: false, why: 'Chỉ View đó quan tâm nên «@State» là đủ.' },
        { txt: 'Danh sách phim tải từ mạng, có trạng thái đang tải và lỗi', yes: true, why: 'Có phần xử lý đi kèm, và tách ra thì dễ kiểm thử hơn.' },
        { txt: 'Một phim để hiện chi tiết', yes: false, why: 'Truyền struct bằng «let».' }] }] }],
  quiz: [
    { q: 'View tạo ra một object «@Observable» thì giữ nó bằng gì?', a: ['«@State private var»', '«@Binding private var»', '«private let»'], c: 0, w: 'Nếu dùng «let», mỗi lần View được tạo lại bạn sẽ có một object mới.' },
    { q: 'Class có 10 thuộc tính, «body» chỉ đọc 1. Khi nào nó chạy lại?', a: ['Khi bất kỳ thuộc tính nào đổi', 'Khi đúng thuộc tính đó đổi', 'Khi cả 10 thuộc tính đều đổi'], c: 1, w: 'Đây là điểm «@Observable» hơn «ObservableObject».' },
    { q: 'View nhận «var cart: Cart» và cần dùng «$cart.note». Bạn sửa thế nào?', a: ['Thêm «@Bindable»', 'Thêm «@State»', 'Thêm «@Published»'], c: 0, w: 'Object này do nơi khác giữ, nên không dùng «@State» được.' },
    { q: 'Nếu trong View bạn viết «let cart = Cart()» thay vì «@State private var cart = Cart()» thì sao?', a: ['Không khác gì, vì «Cart» là một class', 'View được tạo lại thì có giỏ mới', 'Không biên dịch được vì thiếu «private»'], c: 1, w: 'Khi struct được tạo lại, thuộc tính thường cũng được tạo lại theo, nên vé đã chọn mất hết. «@State» thì giữ object ở ngoài struct.' }]
},
{
  id: 'environment', name: 'Environment', sum: 'Đưa dữ liệu xuống những View nằm sâu mà không phải chuyền qua từng lớp.',
  steps: [
    { t: 'Đọc thông tin chung từ environment', s: 'Environment', g: 'k', d: [`
Giả sử app có 6 lớp màn hình lồng nhau, và một nút ở lớp cuối cần biết máy đang ở nền sáng hay nền tối (dark mode). Chuyền thông tin đó qua cả 6 lớp, trong khi 5 lớp giữa chẳng dùng tới, thì rất phí công.

**Environment** là một bộ giá trị mà View nào ở bên trong cũng đọc được mà không cần ai chuyền tay, như chế độ sáng tối, cỡ chữ, ngôn ngữ. View cha đặt giá trị cho **cả nhánh bên dưới** bằng «.environment(…)».

~ Giống đèn trong phòng chiếu. Bạn tắt một công tắc thì mọi hàng ghế đều tối, không phải đi báo từng người.`],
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
    { t: 'Đưa object của bạn vào environment', s: 'Object dùng chung', g: 'm', d: [`
Khi có mười màn hình cùng dùng một giỏ vé, bạn đặt giỏ vào environment ở trên cùng. Màn hình nào cần thì lấy ra bằng **kiểu của nó**.`, ui`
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
! Nếu bạn quên «.environment(cart)», app sẽ **dừng lúc chạy** mà trình biên dịch không báo trước. Preview của View đó cũng phải được gắn giỏ vào.

Với những View dùng ở cả nơi có giỏ lẫn nơi không có, bạn khai báo «@Environment(Cart.self) private var cart: Cart?». Khi thiếu giỏ, bạn nhận được «nil» thay vì app bị dừng.`] },
    { t: 'Đóng màn hình, mở link từ environment', s: 'dismiss, openURL', g: 'm', d: [`
Environment còn chứa sẵn vài **hành động** mà bạn gọi như gọi hàm, và một số thông tin về trạng thái app:

- «dismiss» đóng màn hình đang mở.
- «openURL» mở một trang web.
- «scenePhase» cho biết app đang hiện hay đã xuống nền.

Với «dismiss», màn hình chi tiết không cần biết mình được mở ra bằng cách nào, trượt lên từ dưới hay đẩy sang từ bên phải. Nó chỉ báo “tôi xong rồi”, còn đóng lại thế nào thì nơi mở nó tự lo.`, ui({ shot: 0 })`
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
        { name: 'Trong sheet', s: { a: 'sheet', r: 'sheet đóng' }, n: '«dismiss» đóng tấm sheet đang chứa View này.' },
        { name: 'Trong NavigationStack', s: { a: 'chi tiết', r: 'về danh sách' }, n: 'Quay lại màn trước.' },
        { name: 'Màn đầu tiên', s: { a: 'gốc', r: 'không có gì' }, n: 'Ở đây không có gì để đóng nên không xảy ra gì cả.' }] }] },
    { t: 'Tự thêm giá trị vào environment', s: '@Entry', g: 'm', d: [`
Với macro **@Entry**, bạn thêm một giá trị environment mới chỉ bằng một dòng. Cách này rất hợp cho màu chủ đề hay các tuỳ chọn cấu hình.`, ui`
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
Dù vậy, bạn đừng dùng environment chỉ để khỏi phải truyền tham số. Khi chỉ đưa xuống một hai lớp, tham số bình thường **rõ ràng hơn**, vì nhìn vào «init» là biết View cần gì.

Environment hợp với những gì **cả một nhánh** đều cần và ít khi đổi, như màu chủ đề, giỏ vé, người đang đăng nhập. Tên phim của riêng một dòng thì không nên để vào đó.`] },
    { t: 'Gửi thông tin từ View con lên trên', s: 'PreferenceKey', g: 'c', d: [`
Environment chỉ đi xuống. Có lúc bạn lại cần chiều ngược lại, như khi thanh ở đáy màn hình phải hiện một câu do màn bên trong quyết định, mà giữa hai nơi là bốn năm lớp View.

SwiftUI cũng cần chiều này cho chính nó. Chẳng hạn ở chương 16, bạn sẽ gắn tiêu đề lên View **bên trong**, thế mà thanh điều hướng ở **bên ngoài** lại đổi chữ. Để tự làm điều tương tự, bạn khai báo một **PreferenceKey**. View con gửi bằng «.preference», còn View ở trên nhận bằng «.onPreferenceChange»:`, ui`
struct FooterKey: PreferenceKey {
    static let defaultValue = ""
    static func reduce(value: inout String,
                       nextValue: () -> String) {
        value = value.isEmpty ? nextValue() : value
    }
}

struct SeatScreen: View {
    @State private var seats = 2
    var body: some View {
        Stepper("Ghế: \(seats)", value: $seats, in: 1...8)
            .preference(key: FooterKey.self,
                        value: "Đang giữ \(seats) ghế")
    }
}

struct ContentView: View {
    @State private var footer = ""
    var body: some View {
        VStack(spacing: 24) {
            SeatScreen()
            Text(footer)
                .padding()
                .background(.yellow, in: .capsule)
        }
        .padding()
        .onPreferenceChange(FooterKey.self) { footer = $0 }
    }
}`, `
Hàm «reduce» dùng khi có **nhiều** View con cùng gửi. Nó gộp các giá trị lại thành một, ở đây là lấy câu đầu tiên không rỗng.

! Nếu View nhận chỉ nằm ngay trên View gửi thì đừng dùng cách này. Một «@Binding» hoặc một closure truyền xuống ngắn hơn nhiều, và người đọc code thấy ngay dữ liệu đi đường nào.`, apple('documentation/swiftui/environment', 'Environment', 'documentation/swiftui/preferences', 'Preferences')] }],
  quiz: [
    { q: 'Bạn quên gắn «.environment(cart)» thì chuyện gì xảy ra?', a: ['Trình biên dịch báo lỗi ngay', 'App dừng khi View đó hiện ra', '«cart» tự thành một giỏ trống'], c: 1, w: 'Trình biên dịch không kiểm tra được chuyện này, nên tốt nhất là gắn ở nơi cao nhất của app.' },
    { q: 'Đặt «.environment» lên một View thì ai nhận được?', a: ['Mọi View có trong app', 'View đó và các View bên trong', 'View cha và các View bên cạnh'], c: 1, w: 'Giá trị trong environment chỉ truyền xuống dưới, không đi ngược lên cha.' },
    { q: 'View con nằm ngay bên dưới cần tên phim. Bạn nên truyền kiểu gì?', a: ['Truyền thẳng qua tham số', 'Đặt vào environment ở gốc app', 'Cất vào «@AppStorage» rồi đọc ra'], c: 0, w: 'Chỉ cách nhau một lớp thì truyền thẳng qua tham số là rõ nhất.' },
    { q: 'Bạn đã đặt «.environment(cart)» lên màn chính, nhưng mở một màn khác bằng Preview thì vẫn crash. Vì sao?', a: ['Preview không chạy được với class', 'Preview mở thẳng View, không qua màn chính', 'Giỏ phải được đánh dấu «@Bindable» trước'], c: 1, w: 'Mỗi Preview là một cây View riêng, nên bạn phải gắn «.environment(Cart())» ngay trong «#Preview».' }]
},
{
  id: 'danh-tinh', name: 'Danh tính của View', sum: 'SwiftUI nhận ra View cũ bằng cách nào, và vì sao đôi khi trạng thái tự mất.',
  steps: [
    { t: 'SwiftUI nhận ra View cũ bằng cách nào', s: 'Danh tính', g: 'k', d: [`
«@State» được cất ở ngoài struct. Vậy khi View được tạo lại, làm sao SwiftUI biết phải lấy đúng giá trị nào ra? Hiểu được chuyện này thì bạn sẽ giải thích được gần hết những lần “tự nhiên mất chữ” hay “tự nhiên bị giật”.

Mỗi lần «body» chạy lại, SwiftUI phải khớp bản mới với bản cũ. Nó dựa vào **danh tính** của từng View:

- **Theo vị trí**, ví dụ “View thứ hai trong VStack này”. Đây là cách mặc định.
- **Theo mã**, do bạn đặt bằng «.id(…)» hoặc lấy từ mã trong «ForEach».

Nếu danh tính vẫn như cũ, SwiftUI **giữ lại «@State»** và chuyển động mượt mà. Nếu danh tính khác đi, đó là một View mới và state bắt đầu lại từ đầu.

~ Quầy gửi áo nhận khách theo **số thẻ** chứ không nhớ mặt. Bạn đưa nhầm số thẻ thì nhận về một cái móc trống, dù bạn vẫn là bạn.`],
      v: ['tabs', { title: 'Counter đang đếm tới 3', tabs: [
        { name: 'Lúc đầu', s: { i: 'số 1', k: '3' }, n: 'Kho đang giữ số 3 cho “View ở vị trí 1”.' },
        { name: 'Cha vẽ lại', s: { i: 'số 1', k: '3' }, n: 'View vẫn ở vị trí 1 nên số vẫn là 3.' },
        { name: 'Đổi .id', s: { i: 'mã mới', k: '0' }, n: 'Mã đã khác nên SwiftUI coi là View mới và đếm lại từ 0.' }] }] },
    { t: 'Đổi nhánh if thì trạng thái bị mất', s: 'if và else', g: 'v', d: [`
Hai nhánh của «if» là **hai vị trí khác nhau**, dù bên trong bạn viết y hệt. Khi điều kiện đổi, SwiftUI bỏ View ở nhánh này và tạo View mới ở nhánh kia, nên state mất theo.

! Lỗi này khó phát hiện vì code nhìn hoàn toàn hợp lý. Nó chỉ lộ ra khi người dùng đang gõ dở mà điều kiện lại đổi đúng lúc đó.`],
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
        { l: [13, 14], s: { b: 'nil', v: 'bật' }, n: 'Nhánh «else» biến mất và kéo theo cả state của nó.' },
        { l: [11, 12], s: { b: 'nil', a: 'trống', v: 'bật' }, n: 'Nhánh «if» tạo ra một «NoteField» mới với ô trống trơn.' }] }] },
    { t: 'Dùng một View để giữ trạng thái', s: 'Cách sửa', g: 'm', d: [`
Cách sửa là chỉ viết **một** View và đưa điều kiện vào trong modifier. Danh tính vẫn như cũ nên chữ đang gõ còn nguyên, và khoảng đệm cũng thay đổi mượt mà.`, ui`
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
Không phải lúc nào «if» cũng sai. Nếu hai nhánh thật sự là **hai View khác nhau**, như danh sách phim và màn hình báo lỗi, bạn cứ dùng «if». Còn nếu vẫn là **một View, chỉ khác vẻ ngoài**, thì hãy giữ một View và đổi giá trị.`] },
    { t: 'Chọn mã cố định cho từng dòng', s: 'Mã của dòng', g: 'v', d: [`
Trong danh sách, danh tính của mỗi dòng là **mã của phần tử**. Mã này phải thuộc về dữ liệu và giữ nguyên từ đầu tới cuối.

Bạn nên lấy mã có sẵn từ máy chủ hoặc cơ sở dữ liệu. Nếu dữ liệu do bạn tự tạo, hãy đặt «let id = UUID()» trong **model**, để mã được tạo đúng một lần cùng với phần tử.

Có hai cách làm sai rất hay gặp:

- Lấy **vị trí** làm mã. Khi dòng đầu bị xoá, mọi dòng phía sau nhận nhầm state của dòng khác.
- Gọi **UUID() ngay trong body**. Lần vẽ nào cũng thành những dòng mới, nên state mất và danh sách bị giật.

Ngược lại, khi muốn một View **làm lại từ đầu**, bạn chỉ cần chủ động đổi «.id» của nó.`],
      v: ['tabs', { title: 'Tim đỏ ở dòng B, rồi xoá dòng A', tabs: [
        { name: 'Trước', s: { r: ['A', 'B ♥', 'C'] }, n: 'Người dùng đã thả tim ở dòng B, và tim được lưu trong «@State» của dòng.' },
        { name: 'Mã là vị trí', s: { r: ['B', 'C ♥'], x: 1 }, n: 'Tim thuộc về “dòng số 2”. Xoá A thì dòng số 2 lại là C, nên tim nằm sai phim.' },
        { name: 'Mã là phim', s: { r: ['B ♥', 'C'], x: 0 }, n: 'Tim đi theo mã của phim B nên vẫn nằm đúng chỗ.' }] }] }],
  quiz: [
    { q: 'Khi nào «@State» của một View bị làm lại từ đầu?', a: ['Mỗi khi View cha vẽ lại', 'Khi danh tính của View đổi', 'Mỗi khi «body» của View chạy lại'], c: 1, w: 'Danh tính đổi khi bạn đổi «.id», khi «if» chuyển sang nhánh khác, hoặc khi View biến mất rồi hiện lại.' },
    { q: '«ForEach(movies.indices, id: \\.self)» nguy hiểm khi nào?', a: ['Khi danh sách có thêm, xoá, đổi chỗ', 'Khi danh sách dài hơn một trăm dòng', 'Khi trong danh sách có phim trùng tên'], c: 0, w: 'Khi các phần tử đổi chỗ, vị trí vẫn đứng yên chứ không đi theo dữ liệu.' },
    { q: 'Cách nào gọn nhất để xoá trắng cả một form?', a: ['Gán lại từng state về giá trị rỗng', 'Đổi «.id» gắn trên form', 'Gọi lại «body» của form bằng tay'], c: 1, w: 'Danh tính mới nghĩa là View mới, nên mọi state bên trong trở về ban đầu.' },
    { q: 'Màn hồ sơ đang mở cho An và đang gõ dở. Bạn đổi sang Bình mà chữ của An vẫn còn trong ô. Cách sửa nào gọn nhất?', a: ['Gắn «.id(user.id)» lên form', 'Đổi «@State» thành «let»', 'Gọi lại «body» sau khi đổi người'], c: 0, w: 'Form vẫn ở cùng vị trí nên SwiftUI coi là form cũ. Khi mã đổi, nó hiểu đây là một form khác và làm lại từ đầu.' }]
},
{
  id: 'vong-doi', name: 'Vòng đời của màn hình', sum: 'Chạy việc khi màn hình hiện ra, khi giá trị đổi, và huỷ việc khi người dùng rời đi.',
  steps: [
    { t: 'Tải dữ liệu khi màn hình hiện ra', s: '.task', g: 'm', d: [`
Danh sách phim phải tải từ mạng. Nếu bạn tải trong «body» thì lần vẽ nào cũng tải lại, mà đặt trong «init» thì cũng vậy, vì View được tạo lại liên tục. Việc tải cần gắn với **màn hình đang hiện** chứ không phải với struct.

Đó là việc của «.task». Nó chạy một việc «async» **trước khi View hiện ra** và **tự huỷ** khi View biến mất.`, ui({ crop: 'top' })`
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
Khả năng tự huỷ đáng giá hơn bạn nghĩ. Khi khách mở màn hình rồi thoát ngay, việc tải cũng dừng theo, và không có kết quả nào quay về một màn hình đã đóng.

<p>Đoạn chờ một giây giả làm mạng chậm. Muốn hiểu kỹ về <code>async</code> thì xem khoá <a href="../swift-concurrency/">Swift Concurrency</a>.</p>`] },
    { t: 'Tải lại khi một giá trị đổi', s: 'task(id:)', g: 'c', d: [`
Với «.task(id: day)», mỗi khi «day» đổi thì việc cũ **bị huỷ** rồi việc mới bắt đầu. Bạn dùng nó để tải lại theo ngày đang chọn, hoặc để tìm kiếm trong lúc người dùng đang gõ.

! Bị huỷ không có nghĩa là việc dừng lại ngay. Code của bạn phải **tự để ý** xem mình đã bị huỷ hay chưa. Các hàm mạng của Apple và «Task.sleep» đã làm sẵn phần này, chúng ném ra lỗi huỷ.`],
      v: ['timeline', { title: 'Người dùng đổi ngày trong lúc đang tải', unit: 'giây', modes: [
        { name: 'task(id:)', note: 'Việc cũ bị huỷ, nên chỉ kết quả của ngày mới được hiện ra.', lanes: [{ n: 'Thứ 6', segs: [[0, 1.2, 'tải', 'run'], [1.2, .3, 'huỷ', 'block']] }, { n: 'Thứ 7', segs: [[1.2, 2, 'tải', 'run'], [3.2, .8, 'hiện', 'other']] }] },
        { name: 'Tự gọi Task { }', note: 'Hai việc cùng chạy. Việc chậm hơn về sau và ghi đè, nên màn hình hiện sai ngày.', lanes: [{ n: 'Thứ 6', segs: [[0, 3.4, 'tải chậm', 'run'], [3.4, .6, 'đè!', 'block']] }, { n: 'Thứ 7', segs: [[1.2, 1.4, 'tải', 'run'], [2.6, .8, 'hiện', 'other']] }] }] }] },
    { t: 'onChange chạy mỗi khi giá trị đổi', s: '.onChange', g: 'm', d: [`
«.onChange(of:)» chạy một đoạn code mỗi khi giá trị đổi. Nó dành cho **việc phụ**, như ghi nhật ký, rung máy hay lưu nháp.

Để biết có nên dùng nó không, bạn nhìn vào kết quả mình muốn. Nếu là **nội dung hiện trên màn hình** thì cứ tính ra trong «body». Nếu là **một việc nằm ngoài màn hình** thì mới dùng «.onChange».`, ui`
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
! Đừng dùng «.onChange» để giữ cho hai state khớp nhau. Giá trị nào tính ra được thì cứ tính, như đã học ở chương 6.`] },
    { t: 'onAppear có thể chạy nhiều lần', s: 'Lúc nào chạy', g: 'v', d: [`
Nghe tên thì tưởng «.onAppear» chỉ chạy một lần. Thật ra cả nó lẫn «.task» đều chạy **mỗi lần View hiện ra**: khi quay lại từ màn chi tiết, khi đổi tab rồi trở về, khi một dòng cuộn ra rồi cuộn vào. Nếu chỉ muốn tải một lần, bạn tự kiểm tra bằng «if movies.isEmpty».

Trường hợp app vừa quay lại từ nền thì khác, lúc đó View không “hiện ra” lại nên bạn phải dùng «scenePhase».`, ui({ shot: 0 })`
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
      v: ['sorter', { title: '.task có chạy lại không?', ask: 'Việc này có làm .task của màn danh sách chạy lại không?', yes: 'Có', no: 'Không', items: [
        { txt: 'Mở một sheet rồi đóng lại', yes: false, why: 'Màn danh sách vẫn nằm ngay bên dưới sheet, chưa hề biến mất.' },
        { txt: 'Vào chi tiết rồi quay lại danh sách', yes: true, why: 'Màn danh sách biến mất rồi hiện ra thêm một lần nữa.' },
        { txt: 'Một @State trong màn đó đổi', yes: false, why: '«body» chạy lại, nhưng View vẫn ở đó.' },
        { txt: 'Khoá máy rồi mở lại', yes: false, why: 'Màn hình vẫn còn đó, nên muốn biết thì phải dùng «scenePhase».' },
        { txt: 'Giá trị trong task(id:) đổi', yes: true, why: 'Việc cũ bị huỷ, việc mới chạy.' }] }] }],
  quiz: [
    { q: 'Người dùng rời màn hình khi «.task» đang tải thì sao?', a: ['Việc vẫn chạy tới cùng ở nền', 'Việc đó bị huỷ theo màn hình', 'Việc tạm dừng, quay lại thì chạy tiếp'], c: 1, w: '«.task» sống và kết thúc cùng với View.' },
    { q: 'Ô tìm kiếm gọi máy chủ theo chữ đang gõ. Nên dùng gì?', a: ['«.task(id: text)»', '«.onAppear(perform:)»', 'Gọi trong «body»'], c: 0, w: 'Mỗi khi người dùng gõ thêm chữ, việc tìm cũ tự bị huỷ.' },
    { q: 'Tổng tiền phải đổi theo số vé. Bạn dùng gì?', a: ['«.onChange» rồi gán vào state', 'Một computed property', '«.task(id:)» rồi tính lại tổng'], c: 1, w: 'Ở đây chỉ cần một phép tính, không cần phản ứng với thay đổi nào cả.' },
    { q: 'Mỗi lần quay lại từ màn chi tiết, danh sách lại chớp vòng xoay và tải lại từ đầu. Vì sao?', a: ['Vì «.task» chạy lại mỗi lần màn hiện ra', 'Vì «List» bỏ hết dữ liệu khi bị màn khác che', 'Vì «@State» bị xoá khi mở màn chi tiết'], c: 0, w: 'State vẫn còn nguyên. Bạn thêm «guard movies.isEmpty else { return }» ở đầu việc tải là hết chớp.' }]
},
{
  id: 'app', name: 'App và những gì được nhớ lại', sum: 'Tệp có @main, dữ liệu chung cho cả app, và lựa chọn vẫn còn khi mở lại.',
  steps: [
    { t: 'App bắt đầu chạy từ đâu', s: '@main', g: 'k', d: [`
Từ đầu khoá tới giờ bạn chỉ sửa «ContentView.swift». Còn việc tạo ra «ContentView» và đưa nó lên màn hình thì nằm ở tệp kia của dự án, tệp có chữ **@main**:`, ui({ shot: 0 })`
@main
struct CinemaApp: App {
    var body: some Scene {
        WindowGroup {
            ContentView()
        }
    }
}

struct ContentView: View {
    var body: some View {
        Text("Đang chiếu")
    }
}`, `
- «App» là cả ứng dụng. Mỗi dự án chỉ có đúng một «@main».
- «Scene» là một phần giao diện do hệ thống quản lý, thường là một cửa sổ.
- «WindowGroup» tạo ra các cửa sổ, cửa sổ nào cũng dựng theo cùng một bản mẫu.

~ «App» giống ban quản lý của rạp, còn mỗi cửa sổ là một phòng chiếu. Phòng nào cũng xây theo cùng bản vẽ, nhưng đang chiếu gì thì mỗi phòng một khác.

! Đoạn này đã có «@main» nên khi dán vào «ContentView.swift» để thử, bạn phải xoá tệp «…App.swift» có sẵn của dự án.`],
      v: ['tabs', { title: 'Một bản mẫu, nhiều cửa sổ', tabs: [
        { name: 'iPhone', s: { a: 'phim', b: '' }, n: 'Trên iPhone, app chỉ có một cửa sổ chiếm hết màn hình.' },
        { name: 'iPad, mở thêm', s: { a: 'phim', b: 'vé' }, n: 'Trên iPad, người dùng mở được cửa sổ thứ hai của cùng app. Mỗi cửa sổ có một bộ «@State» riêng, nên mỗi bên xem một màn khác nhau.' }] }] },
    { t: 'Dùng chung một giỏ vé cho cả app', s: 'State ở App', g: 'm', d: [`
Nếu «ContentView» giữ giỏ vé bằng «@State» thì mỗi cửa sổ có một giỏ riêng. Khách thêm vé ở cửa sổ bên trái mà cửa sổ bên phải vẫn báo trống.

Dữ liệu nào thuộc về **cả app** thì bạn giữ ở «App», rồi đưa xuống qua environment:`, ui({ shot: 0 })`
@Observable
class Cart {
    var count = 0
}

struct ContentView: View {
    @Environment(Cart.self) private var cart
    var body: some View {
        Button("\(cart.count) vé") { cart.count += 1 }
    }
}

@main
struct CinemaApp: App {
    @State private var cart = Cart()
    var body: some Scene {
        WindowGroup {
            ContentView()
                .environment(cart)
        }
    }
}`, `
Đây cũng là nơi yên tâm nhất để gắn environment, vì mọi màn hình của app đều nằm bên dưới, không màn nào bị thiếu giỏ.

Còn màn đang mở, chữ đang gõ, bộ lọc đang chọn thì thuộc về **từng cửa sổ**, nên bạn cứ để «@State» trong View như cũ.`],
      v: ['tabs', { title: 'Thêm 2 vé ở cửa sổ trái', tabs: [
        { name: 'State ở ContentView', s: { k: '', a: '2 vé', b: '0 vé' }, n: 'Hai cửa sổ có hai giỏ, cửa sổ phải không hay biết gì.' },
        { name: 'State ở App', s: { k: '2', a: '2 vé', b: '2 vé' }, n: 'Cả app chỉ có một giỏ, nên hai cửa sổ luôn khớp nhau.' }] }] },
    { t: 'Nhớ lựa chọn sau khi tắt app', s: '@AppStorage', g: 'm', d: [`
Khách chọn xếp phim theo thời lượng, hôm sau mở lại thì app đã quên mất. «@State» chỉ sống trong lúc app đang chạy.

Bạn đổi «@State» thành **@AppStorage** kèm một cái tên. SwiftUI ghi giá trị xuống «UserDefaults», kho nhỏ mà iOS dành cho mỗi app, rồi đọc lại ở lần mở sau:`, ui({ crop: 'top' })`
enum Sorting: String, CaseIterable {
    case title = "Tên phim", minutes = "Thời lượng"
}

struct ContentView: View {
    @AppStorage("onlyNew") private var onlyNew = false
    @AppStorage("sorting") private var sorting = Sorting.title
    var body: some View {
        Form {
            Toggle("Chỉ hiện phim mới", isOn: $onlyNew)
            Picker("Xếp theo", selection: $sorting) {
                ForEach(Sorting.allCases, id: \.self) {
                    Text($0.rawValue)
                }
            }
        }
    }
}`, `
- Lưu được «Bool», số, chuỗi, «URL», «Data», và enum có giá trị thô là «String» hoặc «Int».
- Giá trị sau dấu bằng chỉ dùng khi trong kho **chưa có gì**.
- Hai View ghi cùng một tên thì đọc chung một giá trị, và cùng vẽ lại khi nó đổi.

! Kho này dành cho vài lựa chọn nhỏ. Mật khẩu và mã đăng nhập phải để trong **Keychain**, còn danh sách vé thì để trong cơ sở dữ liệu như SwiftData.`], crop: 'top' },
    { t: 'Quay lại đúng màn đang xem', s: '@SceneStorage', g: 'c', d: [`
Khách đang ở tab Vé thì chuyển sang app ngân hàng để trả tiền. Trong lúc đó iOS cần bộ nhớ nên lặng lẽ tắt app của bạn. Khi khách quay lại, app phải chạy từ đầu và rơi về tab Phim.

Với **@SceneStorage**, hệ thống cất giúp giá trị của từng cửa sổ và trả lại khi cửa sổ đó được mở lại:`, ui({ shot: 0 })`
struct ContentView: View {
    @SceneStorage("tab") private var tab = "phim"
    var body: some View {
        TabView(selection: $tab) {
            Tab("Phim", systemImage: "film", value: "phim") {
                Text("Đang chiếu")
            }
            Tab("Vé", systemImage: "ticket", value: "ve") {
                Text("Vé của bạn")
            }
        }
    }
}`, `
<p>(<code>TabView</code> sẽ học kỹ ở <a href="#tab-sheet-1">chương 17</a>.)</p>

Bạn chỉ nên cất những giá trị nhỏ cho biết người dùng **đang ở đâu**, như tab đang mở hay chữ đang gõ dở. Bạn không biết chắc hệ thống sẽ lưu vào lúc nào, nên dữ liệu quan trọng thì đừng để ở đây.`],
      v: ['tabs', { title: 'Giá trị nào còn sau mỗi việc?', tabs: [
        { name: 'Sang app khác', s: { a: 1, b: 1, c: 1 }, n: 'App vẫn nằm trong bộ nhớ nên cả ba đều còn.' },
        { name: 'iOS tắt app', s: { a: 0, b: 1, c: 1 }, n: 'App bị tắt lúc ở nền. «@State» mất, còn hai loại kia được đọc lại khi app mở lên.' },
        { name: 'Khách vuốt tắt app', s: { a: 0, b: 0, c: 1 }, n: 'Khi khách gạt bỏ app khỏi màn đa nhiệm, cửa sổ đó coi như đóng hẳn nên «@SceneStorage» cũng mất. Chỉ «@AppStorage» còn lại.' }] }] },
    { t: 'Nhận việc từ hệ thống qua app delegate', s: 'App delegate', g: 'm', d: [`
Vài thông báo của iOS vẫn chỉ gửi cho **app delegate**, class đứng ra nhận việc cho cả app trong UIKit. Ví dụ hay gặp nhất là mã thiết bị để gửi thông báo đẩy. Nhiều thư viện của bên thứ ba cũng bắt bạn viết một dòng khởi động ở đó.

Bạn viết class đó như trong UIKit, rồi gắn vào «App» bằng **@UIApplicationDelegateAdaptor**:`, ui({ shot: 0 })`
class AppDelegate: NSObject, UIApplicationDelegate {
    func application(
        _ application: UIApplication,
        didRegisterForRemoteNotificationsWithDeviceToken
            token: Data
    ) {
        print("Mã thiết bị dài \(token.count) byte")
    }
}

@main
struct CinemaApp: App {
    @UIApplicationDelegateAdaptor private var delegate: AppDelegate
    @Environment(\.scenePhase) private var phase
    var body: some Scene {
        WindowGroup {
            Text("Đang chiếu")
        }
        .onChange(of: phase) {
            if phase == .background { print("Lưu nháp") }
        }
    }
}`, `
Trước khi viết app delegate, bạn xem SwiftUI đã có sẵn cách làm chưa. App xuống nền thì đọc «scenePhase» như ở cuối đoạn trên, app được mở bằng một đường link thì dùng «.onOpenURL» ở chương 16.

«scenePhase» đọc trong «App» cho biết tình trạng của **cả app**, còn đọc trong một View thì chỉ nói về cửa sổ chứa View đó.`, apple('documentation/swiftui/app-organization', 'App organization', 'documentation/swiftui/scenestorage', 'SceneStorage', 'documentation/swiftui/uiapplicationdelegateadaptor', 'UIApplicationDelegateAdaptor')],
      v: ['sorter', { title: 'Có cần app delegate không?', ask: 'Việc này có phải viết app delegate không?', yes: 'Cần', no: 'Không cần', items: [
        { txt: 'Lưu bản nháp khi app xuống nền', yes: false, why: 'Chỉ cần theo dõi «scenePhase».' },
        { txt: 'Lấy mã thiết bị để gửi thông báo đẩy', yes: true, why: 'iOS chỉ trả mã này qua app delegate.' },
        { txt: 'Mở đúng phim khi khách bấm một đường link', yes: false, why: 'Đã có «.onOpenURL».' },
        { txt: 'Tạo giỏ vé dùng chung', yes: false, why: 'Bạn giữ nó bằng «@State» trong «App».' }] }] }],
  quiz: [
    { q: 'Trên iPad, khách thêm vé ở cửa sổ này mà cửa sổ kia vẫn hiện giỏ trống. Bạn sửa thế nào?', a: ['Thêm «@Bindable» vào giỏ ở mỗi cửa sổ', 'Chuyển giỏ từ «ContentView» lên «App»', 'Đổi «Cart» từ class sang struct'], c: 1, w: 'Mỗi cửa sổ có một «ContentView» với bộ state riêng. Chỉ «App» mới có đúng một bản cho cả app.' },
    { q: 'Khách chọn cỡ chữ to trong app và muốn lần sau mở lên vẫn vậy. Cất ở đâu?', a: ['«@State»', '«@SceneStorage»', '«@AppStorage»'], c: 2, w: 'Đây là một lựa chọn nhỏ của người dùng, phải còn cả khi app đã bị tắt hẳn.' },
    { q: 'Mã đăng nhập nhận từ máy chủ có nên để trong «@AppStorage» không?', a: ['Có, vì nó chỉ là một chuỗi nhỏ', 'Không, phải để trong Keychain', 'Không, phải để trong «@State»'], c: 1, w: '«UserDefaults» không dành cho dữ liệu bí mật. Keychain được mã hoá và gắn với khoá máy.' },
    { q: 'Khách gạt bỏ app khỏi màn đa nhiệm rồi mở lại, tab đang xem không được nhớ dù đã dùng «@SceneStorage». Có phải lỗi không?', a: ['Phải, vì giá trị này luôn được lưu', 'Không, khách đã đóng hẳn cửa sổ đó', 'Phải, nó chỉ mất khi khách xoá app'], c: 1, w: 'Giá trị sống theo cửa sổ. Nếu muốn nhớ cả trong trường hợp này thì bạn dùng «@AppStorage».' }]
});
