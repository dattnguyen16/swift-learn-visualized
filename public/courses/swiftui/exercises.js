// Bài tập từng chương. start = đề bài, sol = lời giải. Bài về màn hình thì tả kết quả bằng chữ: now là đang thấy gì, want là phải thành gì.
const deBai = (now, o) => ui({ title: 'Đề bài', shot: 0, now, ...o }), loiGiai = (want, o) => ui({ title: 'Lời giải', shot: 0, want, ...o });
/* I. Nền tảng */
Object.assign(EX, {
'view': [
  ex('Thẻ rạp phim', EASY, `Viết «ContentView» hiện ba dòng: tên rạp, địa chỉ và giờ mở cửa. Dòng cuối tách ra một View riêng tên «OpenHours», nhận vào «hours».`,
    '«OpenHours» là một struct có «let hours: String» và «body».', 'View con nhận dữ liệu qua «init» có sẵn của struct, y như mọi struct khác.',
    deBai('Chỉ có tên rạp.')`
struct ContentView: View {
    var body: some View {
        VStack {
            Text("Rạp Trăng Non")
        }
    }
}`, loiGiai('Ba dòng, dòng cuối là “Mở cửa 9:00 tới 23:00”.')`
struct OpenHours: View {
    let hours: String
    var body: some View { Text("Mở cửa \(hours)") }
}

struct ContentView: View {
    var body: some View {
        VStack {
            Text("Rạp Trăng Non")
            Text("12 Phố Đèn")
            OpenHours(hours: "9:00 tới 23:00")
        }
    }
}`),
  ex('Ba dòng chép lại', MID, `Ba suất chiếu đang được chép thành ba khối giống hệt nhau. Tách chúng thành một View tên «ShowRow», để sau này muốn đổi dáng chỉ phải sửa một nơi.`,
    'Phần nào khác nhau giữa ba khối thì thành «let».', 'Ba khối giờ là ba lần gọi cùng một View, chỉ khác dữ liệu đưa vào. Muốn thêm số phòng, bạn sửa đúng «ShowRow» là cả ba dòng đổi theo.',
    deBai('Ba dòng hiện đúng, nhưng muốn đổi cỡ chữ phải sửa ba nơi.')`
struct ContentView: View {
    var body: some View {
        VStack {
            HStack {
                Text("Trạm Cuối").bold()
                Text("19:30")
            }
            HStack {
                Text("Đảo Sương").bold()
                Text("20:15")
            }
            HStack {
                Text("Ngủ Muộn").bold()
                Text("21:00")
            }
        }
    }
}`, loiGiai('Màn hình y như cũ, còn một dòng chỉ được mô tả đúng một lần.')`
struct ShowRow: View {
    let title: String
    let time: String
    var body: some View {
        HStack {
            Text(title).bold()
            Text(time)
        }
    }
}

struct ContentView: View {
    var body: some View {
        VStack {
            ShowRow(title: "Trạm Cuối", time: "19:30")
            ShowRow(title: "Đảo Sương", time: "20:15")
            ShowRow(title: "Ngủ Muộn", time: "21:00")
        }
    }
}`)],
'modifier': [
  ex('Nhãn hai viền', EASY, `Làm nhãn “IMAX” có nền tím cách chữ 10, rồi thêm một viền vàng dày 6 bao bên ngoài.`,
    'Viền vàng thật ra cũng chỉ là thêm khoảng đệm 6 rồi tô nền vàng.', 'Mỗi «.background» trải ra sau **mọi thứ đứng trước nó**, nên thứ tự đệm, nền, đệm, nền sẽ cho hai lớp.',
    deBai('Chữ trần.')`
struct ContentView: View {
    var body: some View {
        Text("IMAX")
            .foregroundStyle(.white)
    }
}`, loiGiai('Chữ trắng trên nền tím, viền vàng bao ngoài.')`
struct ContentView: View {
    var body: some View {
        Text("IMAX")
            .foregroundStyle(.white)
            .padding(10)
            .background(.purple)
            .padding(6)
            .background(.yellow)
    }
}`),
  ex('Sửa cho đúng ý', MID, `Người viết muốn **cả nút** mờ đi khi hết vé, kể cả phần nền, nhưng hiện giờ chỉ chữ bị mờ. Hãy sửa bằng cách đổi chỗ, không thêm dòng nào.`,
    '«.opacity» đang bọc những gì?', '«.opacity» chỉ làm mờ những gì đứng trước nó, nên đưa xuống cuối thì nó bọc luôn cả nền.',
    deBai('Chữ mờ, nền vẫn đậm.')`
struct ContentView: View {
    let soldOut = true
    var body: some View {
        Text("Đặt vé")
            .opacity(soldOut ? 0.4 : 1)
            .padding()
            .background(.orange)
    }
}`, loiGiai('Cả chữ lẫn nền cùng mờ.')`
struct ContentView: View {
    let soldOut = true
    var body: some View {
        Text("Đặt vé")
            .padding()
            .background(.orange)
            .opacity(soldOut ? 0.4 : 1)
    }
}`)],
'bo-cuc': [
  ex('Dòng hoá đơn', EASY, `Xếp “Bắp rang” ở mép trái và “45.000đ” ở mép phải trên cùng một dòng, cách mép màn hình một khoảng.`,
    'View nào sẽ lấy hết chỗ trống ở giữa?', '«Spacer» lấy hết phần thừa, nên «HStack» rộng ra cả màn hình và hai dòng chữ dạt về hai mép.',
    deBai('Hai chữ xếp dọc giữa màn hình.')`
struct ContentView: View {
    var body: some View {
        VStack {
            Text("Bắp rang")
            Text("45.000đ")
        }
    }
}`, loiGiai('Một dòng, hai chữ ở hai mép.')`
struct ContentView: View {
    var body: some View {
        HStack {
            Text("Bắp rang")
            Spacer()
            Text("45.000đ")
        }
        .padding()
    }
}`),
  ex('Thẻ phim', MID, `Dựng một thẻ phim: áp phích rộng 80 ở bên trái, còn bên phải là tên phim, thể loại, số phút xếp dọc và **thẳng mép trên** với áp phích.`,
    'Bạn cần hai kiểu căn, một của «HStack» và một của «VStack».', '«HStack(alignment: .top)» căn trên dưới giữa áp phích và cột chữ, còn «VStack(alignment: .leading)» căn trái phải bên trong cột chữ.',
    deBai('Chỉ có áp phích.')`
struct ContentView: View {
    let movie = Movie.all[0]
    var body: some View {
        Poster(movie: movie)
            .frame(width: 80)
    }
}`, loiGiai('Chữ nằm bên phải, thẳng mép trên của áp phích.')`
struct ContentView: View {
    let movie = Movie.all[0]
    var body: some View {
        HStack(alignment: .top) {
            Poster(movie: movie)
                .frame(width: 80)
            VStack(alignment: .leading) {
                Text(movie.title).font(.headline)
                Text(movie.genre)
                Text("\(movie.minutes) phút")
            }
        }
    }
}`)],
'khung': [
  ex('Nút dài hết màn', EASY, `Làm nút “Đặt vé” có nền cam bo góc 12, kéo dài hết màn hình và cách mỗi mép 16.`,
    'Bạn phải giãn khung **trước** khi tô nền.', 'Nền phủ những gì đứng trước nó, nên phải có «.frame(maxWidth: .infinity)» trước thì nền mới dài theo.',
    deBai('Nền chỉ ôm sát chữ.')`
struct ContentView: View {
    var body: some View {
        Text("Đặt vé")
            .padding()
            .background(.orange, in: .rect(cornerRadius: 12))
    }
}`, loiGiai('Nền cam dài hết bề ngang, cách mép 16.')`
struct ContentView: View {
    var body: some View {
        Text("Đặt vé")
            .padding()
            .frame(maxWidth: .infinity)
            .background(.orange, in: .rect(cornerRadius: 12))
            .padding(.horizontal, 16)
    }
}`),
  ex('Dải “Hết vé”', MID, `Phủ một dải đen mờ lên **đáy** áp phích, dài hết bề ngang, có chữ trắng “Hết vé”. Áp phích không được to ra.`,
    'Dùng «.overlay(alignment: .bottom)».', 'Overlay được đề nghị đúng kích thước của áp phích, nên «maxWidth: .infinity» ở bên trong chỉ rộng tới mép áp phích.',
    deBai('Áp phích trơn.')`
struct ContentView: View {
    var body: some View {
        Poster(movie: Movie.all[4])
            .frame(width: 160)
    }
}`, loiGiai('Dải đen mờ nằm gọn ở đáy áp phích.')`
struct ContentView: View {
    var body: some View {
        Poster(movie: Movie.all[4])
            .overlay(alignment: .bottom) {
                Text("Hết vé")
                    .foregroundStyle(.white)
                    .padding(8)
                    .frame(maxWidth: .infinity)
                    .background(.black.opacity(0.6))
            }
            .clipShape(.rect(cornerRadius: 12))
            .frame(width: 160)
    }
}`)],
'chu-anh': [
  ex('Nút xoá rõ nghĩa', EASY, `Đổi «Text» có «.onTapGesture» thành một nút thật, có nhãn “Xoá vé”, biểu tượng «trash», và báo cho hệ thống biết đây là việc xoá.`,
    '«Button» có tham số «systemImage» và «role».', 'Với «role: .destructive», hệ thống tự tô đỏ, và VoiceOver cũng biết đây là một nút.',
    deBai('Bấm được nhưng không có hiệu ứng nhấn.')`
struct ContentView: View {
    var body: some View {
        Text("Xoá vé")
            .onTapGesture { print("xoá") }
    }
}`, loiGiai('Nút đỏ có hình thùng rác, nhấn vào thì sáng lên.')`
struct ContentView: View {
    var body: some View {
        Button("Xoá vé", systemImage: "trash",
               role: .destructive) {
            print("xoá")
        }
        .buttonStyle(.bordered)
    }
}`),
  ex('Năm 2.027', EASY, `Nhãn năm sản xuất hiện ra “2.027”, vì SwiftUI tưởng đây là một số lượng. Sửa để nó hiện “2027”, còn giá vé thì phải kèm ký hiệu tiền.`,
    'Năm thì đổi sang chữ trước, còn tiền thì đã có «format:».', 'Số đặt thẳng trong «Text» được SwiftUI thêm dấu ngăn hàng nghìn theo vùng của máy. Đổi sang «String» trước thì nó chỉ còn là chữ. Mã đơn hàng hay số phòng cũng hay dính lỗi này.',
    deBai('Hiện “Phim năm 2.027” và “Giá vé 90.000”.')`
struct ContentView: View {
    let year = 2027
    let price = 90_000
    var body: some View {
        VStack {
            Text("Phim năm \(year)")
            Text("Giá vé \(price)")
        }
    }
}`, loiGiai('Hiện “Phim năm 2027”, và giá vé có ký hiệu ₫.')`
struct ContentView: View {
    let year = 2027
    let price = 90_000
    var body: some View {
        VStack {
            Text("Phim năm \(String(year))")
            HStack {
                Text("Giá vé")
                Text(price, format: .currency(code: "VND"))
            }
        }
    }
}`)],
/* II. Dữ liệu */
'state': [
  ex('Bộ đếm ghế', EASY, `Sửa để mỗi lần bấm “Thêm ghế” thì số tăng lên, nhưng không vượt quá 8.`,
    'Lỗi báo rằng «self» không sửa được. Vậy ai phải giữ giá trị này?', '«@State» đưa giá trị ra kho của SwiftUI, nên bạn sửa được và màn hình đổi theo. «.disabled» khoá nút khi đã đủ 8.',
    deBai(undefined, { bad: 'mutating operator' })`
struct ContentView: View {
    var seats = 1
    var body: some View {
        VStack {
            Text("\(seats) ghế")
            Button("Thêm ghế") { seats += 1 }
        }
    }
}`, loiGiai('Số tăng theo mỗi lần bấm, tới 8 thì nút mờ đi.')`
struct ContentView: View {
    @State private var seats = 1
    var body: some View {
        VStack {
            Text("\(seats) ghế")
            Button("Thêm ghế") { seats += 1 }
                .disabled(seats == 8)
        }
    }
}`),
  ex('Bỏ state thừa', MID, `Khi bấm nhanh, tổng tiền có lúc sai vì có hai state cùng nói về một chuyện. Viết lại để chỉ còn **một** «@State».`,
    'Tổng tiền tính được từ đâu?', 'Tổng giờ là computed property nên không bao giờ lệch với số vé.',
    deBai('Nút “Bớt” quên trừ tiền nên tổng sai.')`
struct ContentView: View {
    @State private var tickets = 1
    @State private var total = 90_000
    var body: some View {
        VStack {
            Text("\(tickets) vé")
            Text(total, format: .currency(code: "VND"))
            Button("Thêm") { tickets += 1; total += 90_000 }
            Button("Bớt") { tickets -= 1 }
        }
    }
}`, loiGiai('Tổng luôn bằng số vé nhân 90.000đ.')`
struct ContentView: View {
    @State private var tickets = 1
    private var total: Int { tickets * 90_000 }
    var body: some View {
        VStack {
            Text("\(tickets) vé")
            Text(total, format: .currency(code: "VND"))
            Button("Thêm") { tickets += 1 }
            Button("Bớt") { tickets -= 1 }
                .disabled(tickets == 0)
        }
    }
}`)],
'binding': [
  ex('Bộ chọn số lượng', MID, `Viết «QuantityPicker» gồm nút trừ, con số và nút cộng, sửa được số lượng nằm ở View cha. Dùng nó hai lần, cho bắp và cho nước.`,
    'View con không phải là nơi giữ số lượng.', 'Mỗi «QuantityPicker» nhận một binding khác nhau nên hai con số độc lập, còn View cha vẫn tính được tổng.',
    deBai('Hai con số đứng yên.')`
struct ContentView: View {
    @State private var popcorn = 1
    @State private var drinks = 2
    var body: some View {
        VStack {
            Text("Bắp \(popcorn)")
            Text("Nước \(drinks)")
            Text("Tổng \(popcorn + drinks) món")
        }
    }
}`, loiGiai('Bấm cộng trừ ở dòng nào thì dòng đó và tổng đổi theo.')`
struct QuantityPicker: View {
    let name: String
    @Binding var count: Int
    var body: some View {
        HStack {
            Text(name)
            Spacer()
            Button("Bớt", systemImage: "minus") { count -= 1 }
                .disabled(count == 0)
            Text("\(count)")
            Button("Thêm", systemImage: "plus") { count += 1 }
        }
        .labelStyle(.iconOnly)
    }
}

struct ContentView: View {
    @State private var popcorn = 1
    @State private var drinks = 2
    var body: some View {
        VStack {
            QuantityPicker(name: "Bắp", count: $popcorn)
            QuantityPicker(name: "Nước", count: $drinks)
            Text("Tổng \(popcorn + drinks) món")
        }
        .padding()
    }
}`),
  ex('Công tắc ngược với dữ liệu', MID, `App giữ «showsSoldOut», nhưng người thiết kế muốn công tắc ghi “Ẩn phim hết vé”, tức là bật lên thì giá trị phải thành «false». Nối công tắc với state mà **không thêm** state nào mới.`,
    'Bạn cần một binding đảo ngược cả lúc đọc lẫn lúc ghi.', '«Binding(get:set:)» chỉ gồm hai hàm và không giữ dữ liệu riêng. Vẫn chỉ có một nguồn nên không bao giờ có chuyện hai biến nói ngược nhau.',
    deBai('Bật công tắc “Ẩn” thì phim lại hiện đủ, ngược với chữ trên nhãn.')`
struct ContentView: View {
    @State private var showsSoldOut = true
    var body: some View {
        Form {
            Toggle("Ẩn phim hết vé", isOn: $showsSoldOut)
            Text(showsSoldOut ? "Đang hiện đủ" : "Đã ẩn bớt")
        }
    }
}`, loiGiai('Bật công tắc thì dòng dưới đổi thành “Đã ẩn bớt”.')`
struct ContentView: View {
    @State private var showsSoldOut = true
    private var hidesSoldOut: Binding<Bool> {
        Binding(get: { !showsSoldOut },
                set: { showsSoldOut = !$0 })
    }
    var body: some View {
        Form {
            Toggle("Ẩn phim hết vé", isOn: hidesSoldOut)
            Text(showsSoldOut ? "Đang hiện đủ" : "Đã ẩn bớt")
        }
    }
}`)],
'observable': [
  ex('Giỏ quên cập nhật', EASY, `Bấm nút mà số vé trên màn hình không đổi. Thêm đúng **một dòng** để sửa.`,
    'SwiftUI chưa biết gì về class này.', 'Nhờ «@Observable», SwiftUI biết thuộc tính nào vừa đổi. «@State» chỉ giữ cho object sống chứ không theo dõi bên trong nó.',
    deBai('Số vé luôn hiện 0.')`
class Cart {
    var count = 0
}

struct ContentView: View {
    @State private var cart = Cart()
    var body: some View {
        Button("\(cart.count) vé") { cart.count += 1 }
    }
}`, loiGiai('Mỗi lần bấm số tăng 1.')`
@Observable
class Cart {
    var count = 0
}

struct ContentView: View {
    @State private var cart = Cart()
    var body: some View {
        Button("\(cart.count) vé") { cart.count += 1 }
    }
}`),
  ex('Form sửa hồ sơ', MID, `«ProfileForm» nhận một «Profile» và cần một ô nhập tên. Sửa để đoạn code biên dịch được.`,
    'Bạn cần «$profile.name», mà «profile» mới chỉ là «let».', '«@Bindable» tạo ra binding tới từng thuộc tính của một object được đưa vào.',
    deBai(undefined, { bad: "cannot find '$profile'" })`
@Observable
class Profile { var name = "An" }

struct ProfileForm: View {
    let profile: Profile
    var body: some View {
        TextField("Tên", text: $profile.name)
    }
}`, loiGiai('Gõ vào ô thì tên trong object đổi theo.')`
@Observable
class Profile { var name = "An" }

struct ProfileForm: View {
    @Bindable var profile: Profile
    var body: some View {
        TextField("Tên", text: $profile.name)
    }
}`)],
'environment': [
  ex('Chế độ giá vé', MID, `Tạo giá trị environment «showsPrice», mặc định là «true». «PriceTag» chỉ hiện giá khi giá trị này bật. Tắt nó cho cả nhóm thứ hai chỉ bằng một dòng.`,
    'Khai báo bằng «@Entry» trong «extension EnvironmentValues».', 'Đặt giá trị ở nhóm thì mọi «PriceTag» bên trong đều đọc được, bạn không phải truyền tay cho từng cái.',
    deBai('Cả hai nhóm đều hiện giá.')`
struct PriceTag: View {
    let price: Int
    var body: some View {
        Text(price, format: .currency(code: "VND"))
    }
}

struct ContentView: View {
    var body: some View {
        VStack {
            PriceTag(price: 75_000)
            VStack {
                PriceTag(price: 90_000)
                PriceTag(price: 80_000)
            }
        }
    }
}`, loiGiai('Chỉ còn giá 75.000đ, nhóm thứ hai hiện “Liên hệ”.')`
extension EnvironmentValues {
    @Entry var showsPrice = true
}

struct PriceTag: View {
    @Environment(\.showsPrice) private var showsPrice
    let price: Int
    var body: some View {
        if showsPrice {
            Text(price, format: .currency(code: "VND"))
        } else {
            Text("Liên hệ")
        }
    }
}

struct ContentView: View {
    var body: some View {
        VStack {
            PriceTag(price: 75_000)
            VStack {
                PriceTag(price: 90_000)
                PriceTag(price: 80_000)
            }
                .environment(\.showsPrice, false)
        }
    }
}`),
  ex('Cộng số ghế từ các hàng', HARD, `Mỗi «SeatRow» tự biết hàng mình còn mấy ghế. Màn cha cần hiện tổng số ghế trống mà **không giữ** danh sách số ghế của từng hàng.`,
    'Dữ liệu đi từ con lên cha thì dùng «PreferenceKey». Nhiều con cùng gửi thì «reduce» phải làm gì?', 'SwiftUI gọi «reduce» để gộp giá trị của các con lại. Ở đây bạn cộng dồn, còn khi chỉ cần con lớn nhất, như lúc muốn các nút cao bằng nhau, thì bạn dùng «max».',
    deBai('Dòng cuối luôn là “Cả rạp còn 0”.')`
struct SeatRow: View {
    let name: String
    let free: Int
    var body: some View {
        Text("Hàng \(name) còn \(free)")
    }
}

struct ContentView: View {
    @State private var total = 0
    var body: some View {
        VStack {
            SeatRow(name: "A", free: 3)
            SeatRow(name: "B", free: 5)
            Text("Cả rạp còn \(total)")
        }
    }
}`, loiGiai('Dòng cuối là “Cả rạp còn 8”. Thêm một hàng nữa thì tổng tự đúng.')`
struct FreeSeats: PreferenceKey {
    static let defaultValue = 0
    static func reduce(value: inout Int,
                       nextValue: () -> Int) {
        value += nextValue()
    }
}

struct SeatRow: View {
    let name: String
    let free: Int
    var body: some View {
        Text("Hàng \(name) còn \(free)")
            .preference(key: FreeSeats.self, value: free)
    }
}

struct ContentView: View {
    @State private var total = 0
    var body: some View {
        VStack {
            SeatRow(name: "A", free: 3)
            SeatRow(name: "B", free: 5)
            Text("Cả rạp còn \(total)")
        }
        .onPreferenceChange(FreeSeats.self) { total = $0 }
    }
}`)],
'danh-tinh': [
  ex('Nút Làm lại', MID, `«Rating» tự giữ số sao trong «@State». View cha cần một nút “Làm lại” để đưa số sao về 0 mà **không sửa** «Rating».`,
    'Danh tính mới thì state cũng mới.', 'Khi «.id» đổi, SwiftUI coi đây là một View khác, nên bỏ state cũ và dùng lại giá trị ban đầu.',
    deBai('Nút “Làm lại” chưa làm gì.')`
struct Rating: View {
    @State private var stars = 0
    var body: some View {
        Stepper("\(stars) sao", value: $stars, in: 0...5)
    }
}

struct ContentView: View {
    var body: some View {
        VStack {
            Rating()
            Button("Làm lại") { }
        }
        .padding()
    }
}`, loiGiai('Bấm “Làm lại” thì về 0 sao.')`
struct Rating: View {
    @State private var stars = 0
    var body: some View {
        Stepper("\(stars) sao", value: $stars, in: 0...5)
    }
}

struct ContentView: View {
    @State private var round = 0
    var body: some View {
        VStack {
            Rating().id(round)
            Button("Làm lại") { round += 1 }
        }
        .padding()
    }
}`),
  ex('Ghi chú nhảy sang ghế khác', HARD, `Ghi “lối đi” cho ghế A1 rồi xoá ghế đó, thì ghi chú lại hiện ở ghế A2. Sửa để ghi chú đi theo đúng ghế.`,
    'Danh sách đang lấy gì làm mã cho từng dòng?', 'Khi mã là vị trí, xoá dòng đầu xong thì A2 đứng ở vị trí 0, và SwiftUI tưởng đó vẫn là View cũ nên giữ lại state của A1. Lấy tên ghế làm mã thì ghế nào giữ ghi chú của ghế đó.',
    deBai('Xoá A1 thì ghi chú của nó nằm ở A2.')`
struct SeatNote: View {
    let seat: String
    @State private var note = ""
    var body: some View {
        HStack {
            Text(seat)
            TextField("Ghi chú", text: $note)
        }
    }
}

struct ContentView: View {
    @State private var seats = ["A1", "A2", "A3"]
    var body: some View {
        VStack {
            ForEach(seats.indices, id: \.self) { i in
                SeatNote(seat: seats[i])
            }
            Button("Xoá ghế đầu") { seats.removeFirst() }
                .disabled(seats.isEmpty)
        }
        .padding()
    }
}`, loiGiai('Xoá A1 thì ghi chú của nó mất theo, A2 vẫn trống.')`
struct SeatNote: View {
    let seat: String
    @State private var note = ""
    var body: some View {
        HStack {
            Text(seat)
            TextField("Ghi chú", text: $note)
        }
    }
}

struct ContentView: View {
    @State private var seats = ["A1", "A2", "A3"]
    var body: some View {
        VStack {
            ForEach(seats, id: \.self) { seat in
                SeatNote(seat: seat)
            }
            Button("Xoá ghế đầu") { seats.removeFirst() }
                .disabled(seats.isEmpty)
        }
        .padding()
    }
}`)],
'vong-doi': [
  ex('Tìm kiếm có chờ', HARD, `Hiện giờ gõ mỗi chữ là một lần tìm, quá tốn. Sửa để chỉ tìm khi người dùng **ngừng gõ 0,4 giây**, và chỉ dùng «.task(id:)» với «Task.sleep».`,
    'Khi «id» đổi thì việc cũ bị huỷ, và «Task.sleep» bị huỷ sẽ ném lỗi.', 'Khi người dùng gõ thêm chữ, «sleep» của việc cũ ném lỗi và dừng luôn trước khi tới dòng tìm. Chỉ có lần gõ cuối cùng ngủ đủ 0,4 giây.',
    deBai('Gõ chữ nào tìm chữ đó.')`
struct ContentView: View {
    @State private var text = ""
    @State private var found: [Movie] = []
    var body: some View {
        VStack {
            TextField("Tên phim", text: $text)
            ForEach(found) { Text($0.title) }
        }
        .onChange(of: text) {
            found = Movie.all.filter {
                $0.title.localizedStandardContains(text)
            }
        }
    }
}`, loiGiai('Kết quả chỉ đổi sau khi ngừng gõ một nhịp.')`
struct ContentView: View {
    @State private var text = ""
    @State private var found: [Movie] = []
    var body: some View {
        VStack {
            TextField("Tên phim", text: $text)
            ForEach(found) { Text($0.title) }
        }
        .task(id: text) {
            do {
                try await Task.sleep(for: .seconds(0.4))
                found = Movie.all.filter {
                    $0.title.localizedStandardContains(text)
                }
            } catch { }
        }
    }
}`),
  ex('Đồng hồ vẫn chạy sau khi đóng', MID, `Đóng màn đếm giờ rồi mà khung Console vẫn in tiếp mỗi giây, và mở lại lần nữa thì có tới hai đồng hồ cùng chạy. Sửa để đóng là dừng.`,
    'Việc nào phải sống cùng với View thì gắn vào đâu?', '«.task» tự huỷ khi View biến mất. Vòng lặp cũng phải xem mình đã bị huỷ chưa. Nếu vẫn viết «while true» thì sau khi bị huỷ, «Task.sleep» không chờ nữa mà trả về ngay, và vòng lặp quay hết công suất.',
    deBai('Đóng rồi vẫn in tiếp trong khung Console.')`
struct Ticker: View {
    @State private var seconds = 0
    var body: some View {
        Text("Đã xem \(seconds) giây")
            .onAppear {
                Task {
                    while true {
                        print("giây thứ", seconds)
                        try? await Task.sleep(for: .seconds(1))
                        seconds += 1
                    }
                }
            }
    }
}

struct ContentView: View {
    @State private var isOpen = true
    var body: some View {
        VStack {
            if isOpen { Ticker() }
            Button("Đóng, mở") { isOpen.toggle() }
        }
    }
}`, loiGiai('Bấm đóng thì Console ngừng in, mở lại thì đếm từ đầu.')`
struct Ticker: View {
    @State private var seconds = 0
    var body: some View {
        Text("Đã xem \(seconds) giây")
            .task {
                while !Task.isCancelled {
                    print("giây thứ", seconds)
                    try? await Task.sleep(for: .seconds(1))
                    seconds += 1
                }
            }
    }
}

struct ContentView: View {
    @State private var isOpen = true
    var body: some View {
        VStack {
            if isOpen { Ticker() }
            Button("Đóng, mở") { isOpen.toggle() }
        }
    }
}`)],
'app': [
  ex('Nhớ cách xem danh sách', EASY, `Khách đổi từ danh sách sang lưới, tắt app rồi mở lại thì lại thấy danh sách. Sửa để app nhớ lựa chọn này.`,
    'Enum phải đổi được ra chữ thì mới cất xuống máy được.', '«@AppStorage» cất được enum có «rawValue» là «String» hoặc «Int». Bạn đọc, ghi và lấy «$» y như với «@State», nên phần còn lại của màn hình không phải sửa.',
    deBai('Mở lại app thì luôn về “Danh sách”.')`
enum Look { case list, grid }

struct ContentView: View {
    @State private var look = Look.list
    var body: some View {
        Form {
            Picker("Cách xem", selection: $look) {
                Text("Danh sách").tag(Look.list)
                Text("Lưới").tag(Look.grid)
            }
        }
    }
}`, loiGiai('Chọn Lưới, tắt hẳn app rồi mở lại, ô chọn vẫn là Lưới.')`
enum Look: String { case list, grid }

struct ContentView: View {
    @AppStorage("look") private var look = Look.list
    var body: some View {
        Form {
            Picker("Cách xem", selection: $look) {
                Text("Danh sách").tag(Look.list)
                Text("Lưới").tag(Look.grid)
            }
        }
    }
}`),
  ex('Giỏ vé bị tách đôi trên iPad', MID, `Mở hai cửa sổ của app cạnh nhau trên iPad, giữ vé ở cửa sổ này thì cửa sổ kia không thấy. Sửa để cả hai dùng chung một giỏ.`,
    'Mỗi cửa sổ có một «ContentView» riêng. Vậy giỏ phải nằm ở đâu để chỉ có một?', '«App» chỉ được tạo một lần cho cả app, nên state đặt ở đó thì cửa sổ nào cũng thấy. Mỗi cửa sổ nhận giỏ qua environment thay vì tự tạo.',
    deBai('Mỗi cửa sổ đếm vé riêng.')`
@Observable
class Cart { var tickets = 0 }

@main
struct CinemaApp: App {
    var body: some Scene {
        WindowGroup { ContentView() }
    }
}

struct ContentView: View {
    @State private var cart = Cart()
    var body: some View {
        Button("\(cart.tickets) vé") { cart.tickets += 1 }
    }
}`, loiGiai('Bấm ở cửa sổ nào thì cả hai cùng tăng.')`
@Observable
class Cart { var tickets = 0 }

@main
struct CinemaApp: App {
    @State private var cart = Cart()
    var body: some Scene {
        WindowGroup {
            ContentView().environment(cart)
        }
    }
}

struct ContentView: View {
    @Environment(Cart.self) private var cart
    var body: some View {
        Button("\(cart.tickets) vé") { cart.tickets += 1 }
    }
}`)],
/* III. Màn hình */
'danh-sach': [
  ex('Vuốt để yêu thích', MID, `Khi người dùng vuốt một dòng **từ trái sang phải**, đánh dấu phim đó là yêu thích và hiện trái tim ở cuối dòng.`,
    'Gắn «.swipeActions(edge: .leading)» vào dòng, và cất mã của các phim đã thích.', '«Set» chứa các mã nằm ở View cha, nên dòng có cuộn đi rồi quay lại thì vẫn còn dấu tim.',
    deBai('Danh sách chưa vuốt được.')`
struct ContentView: View {
    var body: some View {
        List(Movie.all) { movie in
            Text(movie.title)
        }
    }
}`, loiGiai('Vuốt phải hiện nút tim, bấm thì dòng có tim đỏ.')`
struct ContentView: View {
    @State private var liked: Set<Int> = []
    var body: some View {
        List(Movie.all) { movie in
            HStack {
                Text(movie.title)
                Spacer()
                if liked.contains(movie.id) {
                    Image(systemName: "heart.fill")
                        .foregroundStyle(.red)
                }
            }
            .swipeActions(edge: .leading) {
                Button("Thích", systemImage: "heart") {
                    liked.formSymmetricDifference([movie.id])
                }
                .tint(.pink)
            }
        }
    }
}`),
  ex('Chia phim theo thể loại', MID, `Danh sách phim đang là một dãy dài. Chia nó thành các mục theo thể loại, và tên thể loại xếp theo thứ tự chữ cái.`,
    '«Dictionary(grouping:by:)» gom các phim cùng thể loại lại với nhau.', 'Dictionary không có thứ tự, nên bạn phải sắp xếp các khoá trước khi đưa vào «ForEach». Nếu không, mỗi lần mở app các mục lại nằm một kiểu. Còn khi có thể loại bắt đầu bằng chữ có dấu, như “Âm nhạc”, bạn sắp xếp bằng «localizedStandardCompare», vì «sorted()» đẩy nó xuống cuối.',
    deBai('Năm phim nối nhau, không có mục nào.')`
struct ContentView: View {
    var body: some View {
        List(Movie.all) { movie in
            MovieRow(movie: movie)
        }
    }
}`, loiGiai('Bốn mục là Hài, Kinh dị, Phiêu lưu và Tình cảm.')`
struct ContentView: View {
    private let groups = Dictionary(
        grouping: Movie.all, by: \.genre)
    var body: some View {
        List {
            ForEach(groups.keys.sorted(), id: \.self) { genre in
                Section(genre) {
                    ForEach(groups[genre] ?? []) { movie in
                        MovieRow(movie: movie)
                    }
                }
            }
        }
    }
}`)],
'luoi': [
  ex('Lưới ghế', MID, `Vẽ 30 ghế thành lưới **đúng 6 cột đều nhau**, mỗi ghế là một ô vuông xanh bo góc.`,
    '«Array(repeating:count:)» và «.aspectRatio(1, contentMode: .fit)».', 'Sáu cột «.flexible()» chia đều bề ngang, còn tỉ lệ 1 giữ cho ô luôn vuông dù màn hình rộng hay hẹp.',
    deBai('30 ô xếp thành một cột dài.')`
struct ContentView: View {
    var body: some View {
        ScrollView {
            ForEach(1..<31) { _ in
                Color.green.frame(height: 40)
            }
        }
    }
}`, loiGiai('5 hàng, mỗi hàng 6 ô vuông.')`
struct ContentView: View {
    private let columns = Array(
        repeating: GridItem(.flexible()), count: 6)
    var body: some View {
        ScrollView {
            LazyVGrid(columns: columns) {
                ForEach(1..<31) { _ in
                    RoundedRectangle(cornerRadius: 8)
                        .fill(.green)
                        .aspectRatio(1, contentMode: .fit)
                }
            }
            .padding()
        }
    }
}`),
  ex('Áp phích dừng đúng từng tấm', MID, `Hàng áp phích lướt ngang hay dừng lưng chừng, lúc nào cũng có tấm bị cắt đôi. Sửa để nó luôn dừng ngay mép một tấm.`,
    'Cần hai modifier, một cái đánh dấu các điểm dừng, một cái chọn cách dừng.', '«.scrollTargetLayout()» đặt trên stack để SwiftUI biết mỗi tấm là một điểm dừng, còn «.scrollTargetBehavior(.viewAligned)» đặt trên «ScrollView». Thiếu một trong hai thì hàng áp phích vẫn dừng lưng chừng như cũ.',
    deBai('Thả tay ở đâu thì dừng ở đó.')`
struct ContentView: View {
    var body: some View {
        ScrollView(.horizontal) {
            LazyHStack(spacing: 16) {
                ForEach(Movie.all) { movie in
                    Poster(movie: movie).frame(width: 220)
                }
            }
        }
        .frame(height: 330)
    }
}`, loiGiai('Thả tay thì tấm gần nhất tự trượt vào đúng mép.')`
struct ContentView: View {
    var body: some View {
        ScrollView(.horizontal) {
            LazyHStack(spacing: 16) {
                ForEach(Movie.all) { movie in
                    Poster(movie: movie).frame(width: 220)
                }
            }
            .scrollTargetLayout()
        }
        .scrollTargetBehavior(.viewAligned)
        .contentMargins(.horizontal, 20, for: .scrollContent)
        .frame(height: 330)
    }
}`)],
'bo-cuc-them': [
  ex('Cột giờ chiếu thẳng hàng', EASY, `Ba dòng giờ chiếu đang so le vì tên phim dài ngắn khác nhau. Xếp lại thành bảng, trong đó cột giờ căn thẳng mép phải.`,
    '«Grid» tính bề rộng của một cột từ mọi dòng.', 'Mỗi «HStack» chỉ biết các con của nó nên ba dòng không thể tự thẳng hàng. «Grid» xét tất cả các dòng cùng lúc, và «.gridColumnAlignment» đặt ở một ô là cả cột theo.',
    deBai('Ba con số nằm ở ba vị trí khác nhau.')`
struct ContentView: View {
    var body: some View {
        VStack(alignment: .leading) {
            HStack { Text("Trạm Cuối"); Text("19:30") }
            HStack { Text("Đảo Sương"); Text("9:15") }
            HStack { Text("Người Giữ Đèn"); Text("21:00") }
        }
    }
}`, loiGiai('Tên phim thẳng mép trái, giờ chiếu thẳng mép phải.')`
struct ContentView: View {
    var body: some View {
        Grid(alignment: .leading, horizontalSpacing: 24) {
            GridRow {
                Text("Trạm Cuối")
                Text("19:30").gridColumnAlignment(.trailing)
            }
            GridRow { Text("Đảo Sương"); Text("9:15") }
            GridRow { Text("Người Giữ Đèn"); Text("21:00") }
        }
    }
}`),
  ex('Nhãn nằm giữa mép trên', MID, `Nhãn “Mới” đang nằm gọn trong áp phích. Hãy cho nó nằm vắt qua mép trên, nửa trong nửa ngoài, và **không dùng** con số cứng nào.`,
    'Nhãn đang căn theo mép trên của chính nó. Bạn báo cho SwiftUI một vạch khác.', 'Từ giờ “mép trên” của nhãn nằm ở giữa nhãn, nên khi căn vào mép áp phích thì một nửa nhô ra ngoài. Nếu dùng «.offset(y: -15)», lúc chữ to lên nhãn sẽ lệch ngay.',
    deBai('Nhãn nằm hẳn bên trong áp phích.')`
struct ContentView: View {
    var body: some View {
        Poster(movie: Movie.all[1])
            .frame(width: 180)
            .overlay(alignment: .top) {
                Text("Mới")
                    .padding(.horizontal, 12)
                    .padding(.vertical, 6)
                    .background(.orange, in: .capsule)
            }
    }
}`, loiGiai('Nửa trên của nhãn nhô ra ngoài, ở cỡ chữ nào cũng vậy.')`
struct ContentView: View {
    var body: some View {
        Poster(movie: Movie.all[1])
            .frame(width: 180)
            .overlay(alignment: .top) {
                Text("Mới")
                    .padding(.horizontal, 12)
                    .padding(.vertical, 6)
                    .background(.orange, in: .capsule)
                    .alignmentGuide(.top) { $0.height / 2 }
            }
    }
}`),
  ex('Hai nút rộng bằng nhau', HARD, `Nút “Huỷ” bé tí đứng cạnh nút “Giữ vé và trả tiền”. Viết một «Layout» tên «EqualWidth», cho mọi con rộng bằng con rộng nhất mà không kéo hết màn hình.`,
    'Hỏi từng con muốn rộng bao nhiêu bằng «sizeThatFits(.unspecified)», rồi lấy số lớn nhất.', 'Cả hai hàm đều cần cùng một con số nên bạn tách phần tính ra riêng. Lúc đặt, bạn đề nghị cho mỗi con đúng bề rộng đó, và «maxWidth: .infinity» giúp nền của nút lấp đầy phần được chia.',
    deBai('Hai nút dài ngắn khác nhau.')`
struct ContentView: View {
    var body: some View {
        HStack(spacing: 12) {
            ForEach(["Huỷ", "Giữ vé và trả tiền"], id: \.self) {
                Text($0)
                    .padding(.horizontal)
                    .frame(maxWidth: .infinity)
                    .padding(.vertical)
                    .background(.orange, in: .capsule)
            }
        }
        .fixedSize()
    }
}`, loiGiai('Nút “Huỷ” rộng đúng bằng nút kia, cả hai nằm giữa màn hình.')`
nonisolated struct EqualWidth: Layout {
    var gap = 12.0
    func sizeThatFits(proposal: ProposedViewSize,
                      subviews: Subviews,
                      cache: inout ()) -> CGSize {
        let size = widest(subviews)
        let step = size.width + gap
        return CGSize(
            width: step * Double(subviews.count) - gap,
            height: size.height)
    }
    func placeSubviews(in bounds: CGRect,
                       proposal: ProposedViewSize,
                       subviews: Subviews,
                       cache: inout ()) {
        let size = widest(subviews)
        for (i, view) in subviews.enumerated() {
            let x = bounds.minX + Double(i) * (size.width + gap)
            view.place(at: CGPoint(x: x, y: bounds.minY),
                       proposal: ProposedViewSize(size))
        }
    }
    private func widest(_ subviews: Subviews) -> CGSize {
        let sizes = subviews.map { $0.sizeThatFits(.unspecified) }
        return CGSize(width: sizes.map(\.width).max() ?? 0,
                      height: sizes.map(\.height).max() ?? 0)
    }
}

struct ContentView: View {
    var body: some View {
        EqualWidth {
            ForEach(["Huỷ", "Giữ vé và trả tiền"], id: \.self) {
                Text($0)
                    .padding(.horizontal)
                    .frame(maxWidth: .infinity)
                    .padding(.vertical)
                    .background(.orange, in: .capsule)
            }
        }
    }
}`)],
'dieu-huong': [
  ex('Mở thẳng một phim', MID, `Thêm nút “Phim ngẫu nhiên” trên thanh. Khi bấm, app mở luôn màn chi tiết của một phim bất kỳ.`,
    'Chồng màn hình là một mảng, nên bạn thêm phần tử vào được.', 'Nút này và «NavigationLink» đều đi qua «path», nên dùng chung một «navigationDestination».',
    deBai('Chỉ mở được bằng cách bấm vào dòng.')`
struct ContentView: View {
    var body: some View {
        NavigationStack {
            List(Movie.all) { movie in
                NavigationLink(movie.title, value: movie)
            }
            .navigationDestination(for: Movie.self) {
                Text($0.title)
            }
        }
    }
}`, loiGiai('Bấm nút là vào thẳng một phim, quay lại thì về danh sách.')`
struct ContentView: View {
    @State private var path: [Movie] = []
    var body: some View {
        NavigationStack(path: $path) {
            List(Movie.all) { movie in
                NavigationLink(movie.title, value: movie)
            }
            .navigationDestination(for: Movie.self) {
                Text($0.title)
            }
            .toolbar {
                Button("Phim ngẫu nhiên", systemImage: "dice") {
                    path = [Movie.all.randomElement()!]
                }
            }
        }
    }
}`),
  ex('Giữ vé xong thì về trang đầu', EASY, `Khách đi qua ba màn để giữ vé, xong rồi phải bấm Quay lại từng màn một. Thêm nút “Về trang đầu” ở màn cuối, bấm một lần là về màn gốc.`,
    'Chồng màn hình chính là mảng «path».', 'Mảng rỗng nghĩa là không có màn nào nằm trên màn gốc. Bạn không cần biết khách đang ở sâu mấy lớp.',
    deBai('Phải bấm Quay lại hai lần.')`
struct ContentView: View {
    @State private var path: [String] = []
    var body: some View {
        NavigationStack(path: $path) {
            NavigationLink("Chọn phim", value: "ghế")
                .navigationDestination(for: String.self) {
                    if $0 == "ghế" {
                        NavigationLink("Giữ ghế A2", value: "xong")
                    } else {
                        Text("Đã giữ vé")
                    }
                }
        }
    }
}`, loiGiai('Bấm “Về trang đầu” là về thẳng màn gốc.')`
struct ContentView: View {
    @State private var path: [String] = []
    var body: some View {
        NavigationStack(path: $path) {
            NavigationLink("Chọn phim", value: "ghế")
                .navigationDestination(for: String.self) {
                    if $0 == "ghế" {
                        NavigationLink("Giữ ghế A2", value: "xong")
                    } else {
                        Text("Đã giữ vé")
                        Button("Về trang đầu") { path = [] }
                    }
                }
        }
    }
}`)],
'tab-sheet': [
  ex('Hỏi trước khi xoá', EASY, `Khi bấm “Huỷ mọi vé” thì hỏi lại, và chỉ khi người dùng chọn “Huỷ hết” số vé mới về 0.`,
    '«.confirmationDialog» cần một «Bool» để mở.', 'Nút này chỉ mở hộp thoại, còn việc xoá nằm bên trong hộp thoại, nên lỡ tay bấm cũng không mất gì.',
    deBai('Bấm là mất hết vé.')`
struct ContentView: View {
    @State private var tickets = 3
    var body: some View {
        VStack {
            Text("\(tickets) vé")
            Button("Huỷ mọi vé") { tickets = 0 }
        }
    }
}`, loiGiai('Hộp thoại hiện ra trước, chọn “Huỷ hết” mới xoá.')`
struct ContentView: View {
    @State private var tickets = 3
    @State private var asking = false
    var body: some View {
        VStack {
            Text("\(tickets) vé")
            Button("Huỷ mọi vé") { asking = true }
                .confirmationDialog(
                    "Huỷ \(tickets) vé?", isPresented: $asking,
                    titleVisibility: .visible
                ) {
                    Button("Huỷ hết", role: .destructive) {
                        tickets = 0
                    }
                }
        }
    }
}`),
  ex('Sheet mở ra trống trơn', MID, `Lần đầu bấm vào một phim, sheet mở ra mà bên trong không có gì. Sửa bằng cách chỉ giữ **một** state.`,
    'Sheet có một kiểu nhận thẳng một giá trị optional.', 'Phần bên trong sheet được tạo từ lần «body» chạy trước đó, khi «picked» còn là «nil». Với «.sheet(item:)», phim đang chọn vừa là lý do để mở, vừa được đưa thẳng vào closure, nên không bao giờ trống.',
    deBai('Lần bấm đầu tiên, sheet trắng trơn.')`
struct ContentView: View {
    @State private var isOpen = false
    @State private var picked: Movie?
    var body: some View {
        List(Movie.all) { movie in
            Button(movie.title) {
                picked = movie
                isOpen = true
            }
        }
        .sheet(isPresented: $isOpen) {
            if let picked { Poster(movie: picked).padding(60) }
        }
    }
}`, loiGiai('Bấm phim nào thì sheet hiện áp phích phim đó, kể cả lần đầu.')`
struct ContentView: View {
    @State private var picked: Movie?
    var body: some View {
        List(Movie.all) { movie in
            Button(movie.title) { picked = movie }
        }
        .sheet(item: $picked) { movie in
            Poster(movie: movie).padding(60)
        }
    }
}`)],
'nhap-lieu': [
  ex('Mã giảm giá', MID, `Làm ô nhập mã giảm giá tự viết hoa và không tự sửa lỗi. Nút Áp dụng chỉ bật khi mã đủ 6 ký tự, và bấm vào thì bàn phím hạ xuống.`,
    'Bạn cần hai modifier cho bàn phím, một computed property và một «@FocusState».', '«isValid» tính từ «code» nên nút lúc nào cũng đúng. Gán «false» cho focus thì bàn phím hạ xuống.',
    deBai('Ô nhập trơn, nút lúc nào cũng bấm được.')`
struct ContentView: View {
    @State private var code = ""
    var body: some View {
        Form {
            TextField("Mã giảm giá", text: $code)
            Button("Áp dụng") { }
        }
    }
}`, loiGiai('Gõ đủ 6 ký tự nút mới sáng, bấm xong bàn phím hạ.')`
struct ContentView: View {
    @State private var code = ""
    @FocusState private var isTyping: Bool
    private var isValid: Bool { code.count == 6 }
    var body: some View {
        Form {
            TextField("Mã giảm giá", text: $code)
                .textInputAutocapitalization(.characters)
                .autocorrectionDisabled()
                .focused($isTyping)
            Button("Áp dụng") { isTyping = false }
                .disabled(!isValid)
        }
    }
}`),
  ex('Lời nhắn tối đa 100 ký tự', MID, `Lời nhắn cho rạp chỉ được dài 100 ký tự. Cho ô nhập tự xuống dòng, hiện số ký tự đã gõ, và không cho gõ quá.`,
    '«axis: .vertical» cho ô cao thêm. Còn phần gõ quá thì cắt ngay khi chữ đổi.', 'Ở đây «.onChange» dùng đúng việc, vì bạn sửa lại chính giá trị khách vừa nhập. Bộ đếm thì tính thẳng từ «note», không cần state riêng.',
    deBai('Ô chỉ có một dòng, gõ bao nhiêu cũng nhận.')`
struct ContentView: View {
    @State private var note = ""
    var body: some View {
        Form {
            TextField("Lời nhắn", text: $note)
        }
    }
}`, loiGiai('Ô cao dần tới 5 dòng, bộ đếm dừng ở 100/100.')`
struct ContentView: View {
    @State private var note = ""
    var body: some View {
        Form {
            TextField("Lời nhắn", text: $note, axis: .vertical)
                .lineLimit(1...5)
            Text("\(note.count)/100")
                .foregroundStyle(.secondary)
        }
        .onChange(of: note) {
            if note.count > 100 { note = String(note.prefix(100)) }
        }
    }
}`)],
'tim-kiem': [
  ex('Tìm và lọc cùng lúc', HARD, `Thêm bộ lọc “Chỉ phim dưới 100 phút” bên cạnh ô tìm kiếm đã có. Phim phải thoả cả hai điều kiện, và khi không có kết quả thì hiện màn hình trống.`,
    'Gom cả hai điều kiện vào một computed property.', 'Mọi thứ đều tính từ hai state «text» và «short», nên đổi giá trị nào thì danh sách cũng đúng.',
    deBai('Chỉ tìm được theo tên.')`
struct ContentView: View {
    @State private var text = ""
    var body: some View {
        NavigationStack {
            List(Movie.all.filter {
                text.isEmpty ||
                $0.title.localizedStandardContains(text)
            }) { MovieRow(movie: $0) }
            .searchable(text: $text)
        }
    }
}`, loiGiai('Bật bộ lọc thì còn Trạm Cuối và Ngủ Muộn. Gõ thêm chữ thì lọc tiếp.')`
struct ContentView: View {
    @State private var text = ""
    @State private var short = false
    private var found: [Movie] {
        Movie.all.filter { movie in
            (text.isEmpty ||
             movie.title.localizedStandardContains(text))
            && (!short || movie.minutes < 100)
        }
    }
    var body: some View {
        NavigationStack {
            List(found) { MovieRow(movie: $0) }
                .searchable(text: $text)
                .overlay {
                    if found.isEmpty {
                        ContentUnavailableView(
                            "Không có phim nào",
                            systemImage: "film")
                    }
                }
                .toolbar {
                    Toggle("Dưới 100 phút",
                           systemImage: "clock", isOn: $short)
                }
        }
    }
}`),
  ex('Nói rõ khi không tìm thấy', EASY, `Gõ một cái tên không có thì màn hình trắng trơn, khách tưởng app bị treo. Hiện lời báo có kèm từ khoá họ vừa gõ.`,
    'Apple làm sẵn một màn cho riêng trường hợp này.', '«ContentUnavailableView.search(text:)» tự viết câu báo và tự dịch theo ngôn ngữ của app. Đặt trong «.overlay» thì danh sách vẫn ở đó, sẵn sàng khi khách sửa từ khoá.',
    deBai('Gõ “xyz” thì chỉ còn nền trắng.')`
struct ContentView: View {
    @State private var text = ""
    private var found: [Movie] {
        text.isEmpty ? Movie.all : Movie.all.filter {
            $0.title.localizedStandardContains(text)
        }
    }
    var body: some View {
        NavigationStack {
            List(found) { MovieRow(movie: $0) }
                .searchable(text: $text)
        }
    }
}`, loiGiai('Gõ “xyz” thì hiện biểu tượng kính lúp và câu báo không có kết quả.')`
struct ContentView: View {
    @State private var text = ""
    private var found: [Movie] {
        text.isEmpty ? Movie.all : Movie.all.filter {
            $0.title.localizedStandardContains(text)
        }
    }
    var body: some View {
        NavigationStack {
            List(found) { MovieRow(movie: $0) }
                .searchable(text: $text)
                .overlay {
                    if found.isEmpty {
                        ContentUnavailableView.search(text: text)
                    }
                }
        }
    }
}`)],
/* IV. Sống động */
'chuyen-dong': [
  ex('Thanh tiến độ mượt', EASY, `Thanh ghế đã bán đang nhảy cục mỗi lần bấm. Làm cho **chỉ thanh** chuyển động, còn chữ số vẫn đổi ngay.`,
    'Gắn animation vào View, đừng bọc quanh thay đổi.', '«.animation(_:value:)» chỉ tác động lên View được gắn, nên chữ không bị ảnh hưởng.',
    deBai('Thanh nhảy cục.')`
struct ContentView: View {
    @State private var sold = 3.0
    var body: some View {
        VStack(alignment: .leading) {
            Text("\(Int(sold)) ghế")
            Capsule().fill(.indigo)
                .frame(width: sold * 30, height: 16)
            Button("Bán thêm") { sold += 1 }
        }
    }
}`, loiGiai('Thanh dài ra mượt, số đổi ngay.')`
struct ContentView: View {
    @State private var sold = 3.0
    var body: some View {
        VStack(alignment: .leading) {
            Text("\(Int(sold)) ghế")
            Capsule().fill(.indigo)
                .frame(width: sold * 30, height: 16)
                .animation(.snappy, value: sold)
            Button("Bán thêm") { sold += 1 }
        }
    }
}`),
  ex('Đồng hồ giữ ghế chạy chậm', MID, `Khách sang app khác 2 phút rồi quay lại, đồng hồ giữ ghế vẫn còn gần nguyên. Sửa để nó luôn đúng.`,
    'Đừng đếm. Hãy nhớ mốc giờ.', 'Khi app nằm ở nền, vòng lặp không chạy nên không ai trừ giây. Còn với hai mốc giờ, SwiftUI lấy giờ hiện tại để tính phần còn lại, app có ngủ bao lâu thì phép trừ vẫn đúng.',
    deBai('Quay lại sau 2 phút mà đồng hồ chỉ mất vài giây.')`
struct ContentView: View {
    @State private var left = 300
    var body: some View {
        Text("Giữ ghế còn \(left) giây")
            .task {
                while left > 0, !Task.isCancelled {
                    try? await Task.sleep(for: .seconds(1))
                    left -= 1
                }
            }
    }
}`, loiGiai('Đồng hồ đếm từ 5:00, rời app bao lâu quay lại vẫn đúng.')`
struct ContentView: View {
    @State private var start = Date.now
    var body: some View {
        HStack {
            Text("Giữ ghế còn")
            Text(timerInterval: start...(start + 300))
                .monospacedDigit()
        }
    }
}`)],
'chuyen-canh': [
  ex('Thông báo trượt lên', MID, `Dòng “Đã thêm vào giỏ” phải trượt từ **đáy** lên kèm mờ dần, rồi tự biến mất sau 2 giây.`,
    'Bạn cần «.transition», «withAnimation» và một «.task» đặt trong thông báo.', '«.task» gắn với chính dòng thông báo. Thông báo hiện ra thì bắt đầu đếm, và nếu bị tắt sớm thì việc đếm cũng huỷ theo.',
    deBai('Hiện ra đột ngột và nằm luôn đó.')`
struct ContentView: View {
    @State private var added = false
    var body: some View {
        VStack {
            Button("Thêm vào giỏ") { added = true }
            Spacer()
            if added { Text("Đã thêm vào giỏ") }
        }
    }
}`, loiGiai('Trượt lên từ đáy, hai giây sau trượt xuống.')`
struct ContentView: View {
    @State private var added = false
    var body: some View {
        VStack {
            Button("Thêm vào giỏ") {
                withAnimation(.bouncy) { added = true }
            }
            Spacer()
            if added {
                Text("Đã thêm vào giỏ")
                    .transition(.move(edge: .bottom)
                        .combined(with: .opacity))
                    .task {
                        try? await Task.sleep(for: .seconds(2))
                        withAnimation { added = false }
                    }
            }
        }
    }
}`),
  ex('Vạch chạy theo thể loại', HARD, `Khách bấm thể loại nào thì vạch cam nằm dưới thể loại đó. Hiện giờ vạch tắt ở đây rồi bật ở kia. Sửa để nó **trượt** từ chữ này sang chữ kia.`,
    'Vạch dưới mỗi chữ là một View khác nhau, nên phải có gì đó báo rằng chúng là một.', 'Mỗi lúc chỉ có một vạch trên màn hình, mà vạch cũ và vạch mới mang cùng một mã, nên SwiftUI nối hai khung lại. «.matchedGeometryEffect» đứng trước «.frame» để chiều dài của vạch cũng chuyển động theo.',
    deBai('Vạch cam nhảy từ chữ này sang chữ kia.')`
struct ContentView: View {
    @State private var picked = "Hài"
    private let genres = ["Hài", "Kinh dị", "Phiêu lưu"]
    var body: some View {
        HStack(spacing: 24) {
            ForEach(genres, id: \.self) { genre in
                Button(genre) { picked = genre }
                    .overlay(alignment: .bottom) {
                        if genre == picked {
                            Rectangle().fill(.orange)
                                .frame(height: 3)
                                .offset(y: 8)
                        }
                    }
            }
        }
    }
}`, loiGiai('Vạch cam trượt sang và dài ra cho vừa chữ mới.')`
struct ContentView: View {
    @Namespace private var bar
    @State private var picked = "Hài"
    private let genres = ["Hài", "Kinh dị", "Phiêu lưu"]
    var body: some View {
        HStack(spacing: 24) {
            ForEach(genres, id: \.self) { genre in
                Button(genre) {
                    withAnimation(.snappy) { picked = genre }
                }
                .overlay(alignment: .bottom) {
                    if genre == picked {
                        Rectangle().fill(.orange)
                            .matchedGeometryEffect(id: "line",
                                                   in: bar)
                            .frame(height: 3)
                            .offset(y: 8)
                    }
                }
            }
        }
    }
}`)],
'cu-chi': [
  ex('Vuốt thẻ để bỏ qua', HARD, `Cho kéo áp phích theo chiều ngang. Khi thả ra mà đã kéo quá 120 thì bỏ qua phim đó, còn chưa tới thì áp phích bật về giữa.`,
    'Dùng một «@State» cho quãng kéo, rồi quyết định ở «.onEnded».', 'Ở đây dùng «@State» thay cho «@GestureState», vì khi thả ra bạn còn phải tự quyết định đi tiếp hay quay về, và bằng chuyển động nào.',
    deBai('Áp phích đứng yên.')`
struct ContentView: View {
    @State private var index = 0
    var body: some View {
        Poster(movie: Movie.all[index])
            .frame(width: 200)
    }
}`, loiGiai('Kéo xa thì sang phim sau, kéo gần thì bật về.')`
struct ContentView: View {
    @State private var index = 0
    @State private var x = 0.0
    var body: some View {
        Poster(movie: Movie.all[index])
            .frame(width: 200)
            .offset(x: x)
            .rotationEffect(.degrees(x / 20))
            .gesture(
                DragGesture()
                    .onChanged { x = $0.translation.width }
                    .onEnded { value in
                        if abs(value.translation.width) > 120 {
                            index = (index + 1) % Movie.all.count
                            x = 0
                        } else {
                            withAnimation(.bouncy) { x = 0 }
                        }
                    })
    }
}`),
  ex('Chụm để xem kỹ, thả ra thì về cỡ cũ', MID, `Cho khách chụm hai ngón để phóng to áp phích, và khi thả tay thì áp phích tự thu về cỡ ban đầu thật êm.`,
    'Giá trị nào tự trở về ban đầu khi thao tác kết thúc?', '«@GestureState» tự về 1 lúc khách nhấc tay, nên bạn không cần «.onEnded». Còn «.animation(_:value:)» làm cho lúc thu về trông êm.',
    deBai('Chụm hai ngón không có gì xảy ra.')`
struct ContentView: View {
    var body: some View {
        Poster(movie: Movie.all[2])
            .frame(width: 200)
    }
}`, loiGiai('Áp phích to theo hai ngón tay, thả ra thì thu về.')`
struct ContentView: View {
    @GestureState private var zoom = 1.0
    var body: some View {
        Poster(movie: Movie.all[2])
            .frame(width: 200)
            .scaleEffect(zoom)
            .animation(.snappy, value: zoom)
            .gesture(MagnifyGesture()
                .updating($zoom) { value, state, _ in
                    state = max(value.magnification, 1)
                })
    }
}`)],
've': [
  ex('Vòng ghế đã bán', MID, `Vẽ vòng tròn cho biết đã bán 45 trên 60 ghế, gồm vòng nền xám, vòng cam bắt đầu từ **đỉnh**, và chữ “45/60” ở giữa.`,
    'Xếp chồng hai «Circle», cái ở trên có «.trim».', '«.trim» bắt đầu từ bên phải (hướng 3 giờ), nên bạn xoay ngược 90 độ để nó bắt đầu từ đỉnh.',
    deBai('Chỉ có chữ.')`
struct ContentView: View {
    let sold = 45.0, all = 60.0
    var body: some View {
        Text("45/60")
    }
}`, loiGiai('Ba phần tư vòng màu cam, bắt đầu từ đỉnh.')`
struct ContentView: View {
    let sold = 45.0, all = 60.0
    var body: some View {
        ZStack {
            Circle().stroke(.gray.opacity(0.3), lineWidth: 14)
            Circle()
                .trim(from: 0, to: sold / all)
                .stroke(.orange, lineWidth: 14)
                .rotationEffect(.degrees(-90))
            Text("\(Int(sold))/\(Int(all))").font(.title)
        }
        .frame(width: 160)
    }
}`),
  ex('Vạch trung bình trên biểu đồ', MID, `Biểu đồ cho biết mỗi ngày bán được bao nhiêu vé. Kẻ thêm một vạch ngang ở mức trung bình, để thấy ngay ngày nào bán dưới mức đó.`,
    '«RuleMark» vẽ một vạch thẳng.', 'Mức trung bình không thuộc về ngày nào nên vạch phải nằm ngoài «ForEach». Nếu để bên trong, Charts vẽ sáu vạch chồng lên nhau.',
    deBai('Chỉ có sáu cột.')`
import Charts

struct Sale: Identifiable {
    let day: String
    let count: Int
    var id: String { day }
}

struct ContentView: View {
    private let week = [
        Sale(day: "T2", count: 40), Sale(day: "T3", count: 35),
        Sale(day: "T4", count: 60), Sale(day: "T5", count: 55),
        Sale(day: "T6", count: 90), Sale(day: "T7", count: 130)
    ]
    var body: some View {
        Chart(week) { sale in
            BarMark(x: .value("Ngày", sale.day),
                    y: .value("Số vé", sale.count))
        }
        .frame(height: 240)
        .padding()
    }
}`, loiGiai('Thêm một vạch cam nét đứt ở mức khoảng 68 vé.')`
import Charts

struct Sale: Identifiable {
    let day: String
    let count: Int
    var id: String { day }
}

struct ContentView: View {
    private let week = [
        Sale(day: "T2", count: 40), Sale(day: "T3", count: 35),
        Sale(day: "T4", count: 60), Sale(day: "T5", count: 55),
        Sale(day: "T6", count: 90), Sale(day: "T7", count: 130)
    ]
    private var average: Double {
        let total = week.reduce(0) { $0 + $1.count }
        return Double(total) / Double(week.count)
    }
    var body: some View {
        Chart {
            ForEach(week) { sale in
                BarMark(x: .value("Ngày", sale.day),
                        y: .value("Số vé", sale.count))
            }
            RuleMark(y: .value("Trung bình", average))
                .foregroundStyle(.orange)
                .lineStyle(StrokeStyle(lineWidth: 2, dash: [6]))
        }
        .frame(height: 240)
        .padding()
    }
}`)],
'phong-cach': [
  ex('Nút viền', MID, `Viết «OutlineButton: ButtonStyle» có viền cam bo góc 12 và chữ cam, khi nhấn thì mờ còn một nửa. Áp cho cả hai nút bằng một dòng.`,
    'Trạng thái nhấn nằm trong «configuration.isPressed».', 'Kiểu nút truyền xuống như environment, nên gắn vào «VStack» thì mọi nút bên trong đều nhận được.',
    deBai('Hai nút kiểu mặc định.')`
struct ContentView: View {
    var body: some View {
        VStack {
            Button("Chi tiết") { }
            Button("Trailer") { }
        }
    }
}`, loiGiai('Cả hai nút có viền cam, nhấn vào thì mờ đi.')`
struct OutlineButton: ButtonStyle {
    func makeBody(configuration: Configuration) -> some View {
        configuration.label
            .padding()
            .foregroundStyle(.orange)
            .overlay {
                RoundedRectangle(cornerRadius: 12)
                    .stroke(.orange, lineWidth: 2)
            }
            .opacity(configuration.isPressed ? 0.5 : 1)
    }
}

struct ContentView: View {
    var body: some View {
        VStack {
            Button("Chi tiết") { }
            Button("Trailer") { }
        }
        .buttonStyle(OutlineButton())
    }
}`),
  ex('Kệ phim dùng lại được', MID, `Mục “Đang chiếu” và “Sắp chiếu” có cùng một khung, gồm tiêu đề, nút Xem thêm và nội dung bên dưới. Viết «Shelf» để khung chỉ được viết một lần.`,
    'Nội dung khác nhau ở mỗi nơi thì nhận vào bằng «@ViewBuilder».', '«Shelf» lo phần khung, còn người gọi quyết định bên trong có gì, một dòng phim hay cả một lưới áp phích đều được.',
    deBai('Phần tiêu đề và nút bị chép hai lần.')`
struct ContentView: View {
    var body: some View {
        VStack(alignment: .leading, spacing: 24) {
            HStack {
                Text("Đang chiếu").font(.title2.bold())
                Spacer()
                Button("Xem thêm") { }
            }
            MovieRow(movie: Movie.all[0])
            HStack {
                Text("Sắp chiếu").font(.title2.bold())
                Spacer()
                Button("Xem thêm") { }
            }
            MovieRow(movie: Movie.all[3])
        }
        .padding()
    }
}`, loiGiai('Màn hình gần như cũ, còn khung chỉ được viết một lần.')`
struct Shelf<Content: View>: View {
    let title: String
    let onMore: () -> Void
    @ViewBuilder let content: Content
    var body: some View {
        VStack(alignment: .leading) {
            HStack {
                Text(title).font(.title2.bold())
                Spacer()
                Button("Xem thêm", action: onMore)
            }
            content
        }
    }
}

struct ContentView: View {
    var body: some View {
        VStack(spacing: 24) {
            Shelf(title: "Đang chiếu") { } content: {
                MovieRow(movie: Movie.all[0])
            }
            Shelf(title: "Sắp chiếu") { } content: {
                MovieRow(movie: Movie.all[3])
            }
        }
        .padding()
    }
}`)],
/* V. App thật */
'tai-du-lieu': [
  ex('Thêm nút Thử lại', MID, `Màn hình lỗi đang không có lối ra. Thêm nút “Thử lại” để chạy lại việc tải, và hiện vòng xoay trong lúc chờ.`,
    'Đổi «id» của «.task» thì nó chạy lại.', 'Bấm nút thì «attempt» tăng, và «.task(id:)» chạy lại từ đầu. Việc này vẫn tự huỷ khi rời màn hình, điều mà một «Task { }» tự tạo không có.',
    deBai('Báo lỗi rồi đứng yên.')`
struct ContentView: View {
    @State private var failed = false
    var body: some View {
        VStack {
            if failed { Text("Mất mạng") } else { ProgressView() }
        }
        .task {
            try? await Task.sleep(for: .seconds(1))
            failed = true
        }
    }
}`, loiGiai('Có nút Thử lại, bấm thì hiện vòng xoay rồi tải lại.')`
struct ContentView: View {
    @State private var failed = false
    @State private var attempt = 0
    var body: some View {
        VStack {
            if failed {
                ContentUnavailableView {
                    Label("Mất mạng", systemImage: "wifi.slash")
                } actions: {
                    Button("Thử lại") { attempt += 1 }
                }
            } else {
                ProgressView()
            }
        }
        .task(id: attempt) {
            failed = false
            try? await Task.sleep(for: .seconds(1))
            failed = true
        }
    }
}`),
  ex('Mất mạng thì đừng làm mất bài viết', HARD, `Khách viết nhận xét dài, bấm Gửi đúng lúc mất mạng, và cả đoạn vừa viết biến mất mà không ai báo gì. Sửa để chỉ xoá ô nhập khi đã gửi xong, và báo khi gửi hỏng.`,
    'Dòng «review = ""» đang đứng sai chỗ. Nó chỉ nên chạy sau dòng «try await».', 'Dòng nằm sau «try await» chỉ chạy khi gửi thành công. Nếu lỗi, code nhảy sang «catch» nên nội dung vẫn còn nguyên, và khách chỉ việc bấm lại.',
    deBai('Bấm Gửi là ô nhập trống ngay, không có lời báo nào.')`
func send(_ text: String) async throws {
    try await Task.sleep(for: .seconds(1))
    throw URLError(.notConnectedToInternet)   // giả làm mất mạng
}

struct ContentView: View {
    @State private var review = ""
    var body: some View {
        Form {
            TextField("Bạn thấy phim thế nào?", text: $review)
            Button("Gửi") {
                let text = review
                review = ""
                Task { try? await send(text) }
            }
        }
    }
}`, loiGiai('Nội dung còn nguyên, bên dưới có dòng đỏ báo chưa gửi được.')`
func send(_ text: String) async throws {
    try await Task.sleep(for: .seconds(1))
    throw URLError(.notConnectedToInternet)   // giả làm mất mạng
}

struct ContentView: View {
    @State private var review = ""
    @State private var isSending = false
    @State private var message = ""
    var body: some View {
        Form {
            TextField("Bạn thấy phim thế nào?", text: $review)
            Button("Gửi") { Task { await submit() } }
                .disabled(isSending || review.isEmpty)
            Text(message).foregroundStyle(.red)
        }
    }
    private func submit() async {
        isSending = true
        defer { isSending = false }
        do {
            try await send(review)
            review = ""
            message = ""
        } catch {
            message = "Chưa gửi được, bạn thử lại nhé"
        }
    }
}`)],
'he-thong': [
  ex('Gửi vé dưới dạng ảnh', MID, `Nút chia sẻ đang gửi đi một dòng chữ. Sửa để nó gửi **tấm ảnh** của «TicketCard», và bảng chia sẻ hiện luôn ảnh đó ở phần xem trước.`,
    'Chương 23 có cách biến một View thành ảnh.', '«Image» đã theo «Transferable» nên đưa thẳng vào «ShareLink» được. Ảnh được vẽ sẵn trong «.task», vì vẽ trong «body» thì mỗi lần «body» chạy lại phải vẽ lại từ đầu.',
    deBai('Người nhận chỉ thấy một dòng chữ.')`
struct TicketCard: View {
    var body: some View {
        Text("Trạm Cuối, ghế A2")
            .font(.title2)
            .foregroundStyle(.white)
            .padding(30)
            .background(.indigo)
    }
}

struct ContentView: View {
    var body: some View {
        VStack(spacing: 20) {
            TicketCard()
            ShareLink("Chia sẻ", item: "Trạm Cuối, ghế A2")
        }
    }
}`, loiGiai('Người nhận thấy tấm vé màu tím.')`
struct TicketCard: View {
    var body: some View {
        Text("Trạm Cuối, ghế A2")
            .font(.title2)
            .foregroundStyle(.white)
            .padding(30)
            .background(.indigo)
    }
}

struct ContentView: View {
    @Environment(\.displayScale) private var scale
    @State private var picture: Image?
    var body: some View {
        VStack(spacing: 20) {
            TicketCard()
            if let picture {
                ShareLink("Chia sẻ", item: picture,
                          preview: SharePreview("Vé của tôi",
                                                image: picture))
            }
        }
        .task {
            let renderer = ImageRenderer(content: TicketCard())
            renderer.scale = scale
            if let image = renderer.uiImage {
                picture = Image(uiImage: image)
            }
        }
    }
}`),
  ex('Bấm ghim để xem tên rạp', HARD, `Bản đồ có hai ghim. Khi khách bấm vào một ghim, hiện tên rạp đó trên một dải ở đáy màn hình, còn chưa bấm gì thì không có dải nào.`,
    '«Map» nhận «selection», và mỗi ghim cần một «.tag» để nó biết ghim nào được bấm.', '«picked» là mã của rạp chứ không phải cả rạp, nên bạn tìm lại trong danh sách. «.safeAreaInset» đẩy các nút của bản đồ lên trên, nên dải tên không che mất chúng.',
    deBai('Bấm vào ghim không có gì xảy ra.')`
import MapKit

struct Cinema: Identifiable {
    let id: Int
    let name: String
    let place: CLLocationCoordinate2D
}

struct ContentView: View {
    private let all = [
        Cinema(id: 1, name: "Rạp Hồ Gươm",
               place: .init(latitude: 21.0287,
                            longitude: 105.8524)),
        Cinema(id: 2, name: "Rạp Nhà hát Lớn",
               place: .init(latitude: 21.0243,
                            longitude: 105.8577))
    ]
    var body: some View {
        Map {
            ForEach(all) { cinema in
                Marker(cinema.name, coordinate: cinema.place)
            }
        }
    }
}`, loiGiai('Bấm ghim nào thì đáy màn hình hiện tên rạp đó.')`
import MapKit

struct Cinema: Identifiable {
    let id: Int
    let name: String
    let place: CLLocationCoordinate2D
}

struct ContentView: View {
    @State private var picked: Int?
    private let all = [
        Cinema(id: 1, name: "Rạp Hồ Gươm",
               place: .init(latitude: 21.0287,
                            longitude: 105.8524)),
        Cinema(id: 2, name: "Rạp Nhà hát Lớn",
               place: .init(latitude: 21.0243,
                            longitude: 105.8577))
    ]
    var body: some View {
        Map(selection: $picked) {
            ForEach(all) { cinema in
                Marker(cinema.name, coordinate: cinema.place)
                    .tag(cinema.id)
            }
        }
        .safeAreaInset(edge: .bottom) {
            if let cinema = all.first(where: { $0.id == picked }) {
                Text(cinema.name)
                    .frame(maxWidth: .infinity)
                    .padding()
                    .background(.regularMaterial)
            }
        }
    }
}`)],
'tro-nang': [
  ex('Đọc được số sao', MID, `VoiceOver đang đọc hàng sao này thành bốn lần “Mục Ưa Thích” và một lần “Ưa Thích”. Sửa để nó đọc một câu “4 trên 5 sao”.`,
    'Gộp cả hàng thành một phần tử rồi đặt nhãn.', '«children: .ignore» bỏ lời đọc của từng ngôi sao, còn nhãn mới thì nói đúng ý nghĩa.',
    deBai('Năm phần tử, và không câu nào cho biết phim được mấy sao.')`
struct ContentView: View {
    let stars = 4
    var body: some View {
        HStack {
            ForEach(1..<6) { i in
                Image(systemName: i <= stars
                      ? "star.fill" : "star")
            }
        }
    }
}`, loiGiai('Một phần tử, đọc “4 trên 5 sao”.')`
struct ContentView: View {
    let stars = 4
    var body: some View {
        HStack {
            ForEach(1..<6) { i in
                Image(systemName: i <= stars
                      ? "star.fill" : "star")
            }
        }
        .accessibilityElement(children: .ignore)
        .accessibilityLabel("\(stars) trên 5 sao")
    }
}`),
  ex('Đổi số vé bằng VoiceOver', MID, `Bộ chọn số vé này tự vẽ bằng biểu tượng và «.onTapGesture». Người dùng VoiceOver nghe “Xóa”, “2 vé”, “Thêm” rời nhau, không biết đây là nút và cũng chẳng dám bấm vào “Xóa”. Sửa để họ vuốt lên xuống là đổi được số.`,
    'Gộp cả hàng thành một phần tử, rồi khai báo cách tăng giảm.', 'VoiceOver giờ thấy một điều khiển duy nhất, có tên, có giá trị và chỉnh được. Dùng «Stepper» có sẵn thì bạn được tất cả những điều này mà không phải viết gì thêm.',
    deBai('VoiceOver đọc ba phần rời nhau, dấu trừ thành “Xóa”.')`
struct ContentView: View {
    @State private var tickets = 2
    var body: some View {
        HStack {
            Image(systemName: "minus.circle")
                .onTapGesture { change(-1) }
            Text("\(tickets) vé")
            Image(systemName: "plus.circle")
                .onTapGesture { change(1) }
        }
        .font(.title)
    }
    private func change(_ step: Int) {
        tickets = min(max(tickets + step, 1), 8)
    }
}`, loiGiai('VoiceOver đọc “Số vé, 2 vé”, vuốt lên thì thành 3 vé.')`
struct ContentView: View {
    @State private var tickets = 2
    var body: some View {
        HStack {
            Image(systemName: "minus.circle")
                .onTapGesture { change(-1) }
            Text("\(tickets) vé")
            Image(systemName: "plus.circle")
                .onTapGesture { change(1) }
        }
        .font(.title)
        .accessibilityElement(children: .ignore)
        .accessibilityLabel("Số vé")
        .accessibilityValue("\(tickets) vé")
        .accessibilityAdjustableAction { direction in
            change(direction == .increment ? 1 : -1)
        }
    }
    private func change(_ step: Int) {
        tickets = min(max(tickets + step, 1), 8)
    }
}`)],
'hieu-nang': [
  ex('Tách phần hay đổi', MID, `Mỗi lần gõ một chữ vào ô tìm, cả danh sách dài phải tạo lại mô tả. Hãy tách ra để việc gõ chữ **không** làm «body» của phần danh sách chạy lại.`,
    'Nếu ô nhập tự giữ state của nó thì ai phải chạy lại?', '«NoteBox» tự giữ «note», nên khi gõ chỉ có «body» của nó chạy lại. «ContentView» không còn đọc «note» nữa.',
    deBai('Gõ một chữ, body của cả màn hình chạy lại.')`
struct ContentView: View {
    @State private var note = ""
    var body: some View {
        VStack {
            TextField("Ghi chú", text: $note)
            List(Movie.all) { MovieRow(movie: $0) }
        }
    }
}`, loiGiai('Gõ chữ chỉ làm body của NoteBox chạy lại.')`
struct NoteBox: View {
    @State private var note = ""
    var body: some View {
        TextField("Ghi chú", text: $note)
    }
}

struct ContentView: View {
    var body: some View {
        VStack {
            NoteBox()
            List(Movie.all) { MovieRow(movie: $0) }
        }
    }
}`),
  ex('Đừng sắp xếp trong body', MID, `Ô ghi chú không liên quan gì tới doanh thu, vậy mà mỗi chữ gõ vào lại làm app sắp xếp 20.000 con số. Sửa để chỉ sắp xếp khi dữ liệu thật sự đổi.`,
    'Kết quả đã sắp xếp có thể nằm sẵn trong «Store».', 'Nơi duy nhất làm dữ liệu đổi là «update», nên bạn tính lại ở đúng đó. «body» giờ chỉ đọc ba con số có sẵn, gõ nhanh cỡ nào cũng không khựng.',
    deBai('Gõ chữ thấy trễ, vì mỗi lần đều sắp xếp lại.')`
@Observable
class Store {
    var sales = (0..<20_000).map { ($0 * 7_919) % 100_003 }
}

struct ContentView: View {
    @State private var store = Store()
    @State private var note = ""
    var body: some View {
        VStack {
            TextField("Ghi chú", text: $note)
            ForEach(store.sales.sorted().suffix(3), id: \.self) {
                Text("\($0)")
            }
        }
        .padding()
    }
}`, loiGiai('Gõ chữ không còn đụng tới việc sắp xếp.')`
@Observable
class Store {
    private(set) var sales: [Int] = []
    private(set) var top: [Int] = []
    init() {
        update((0..<20_000).map { ($0 * 7_919) % 100_003 })
    }
    func update(_ new: [Int]) {
        sales = new
        top = Array(new.sorted().suffix(3))
    }
}

struct ContentView: View {
    @State private var store = Store()
    @State private var note = ""
    var body: some View {
        VStack {
            TextField("Ghi chú", text: $note)
            ForEach(store.top, id: \.self) { Text("\($0)") }
        }
        .padding()
    }
}`)],
'uikit': [
  ex('Bọc một UILabel', MID, `Bọc «UILabel» thành «OldLabel» nhận «text», sao cho chữ đổi theo khi state đổi.`,
    'Tạo nhãn ở một hàm, còn đưa chữ vào ở hàm kia.', '«makeUIView» chỉ chạy một lần. Nếu đặt chữ ở đó thì lần sau state đổi, nhãn vẫn đứng yên.',
    deBai('Bấm nút mà nhãn không đổi.')`
struct OldLabel: UIViewRepresentable {
    let text: String
    func makeUIView(context: Context) -> UILabel {
        let label = UILabel()
        label.text = text
        return label
    }
    func updateUIView(_ label: UILabel, context: Context) { }
}

struct ContentView: View {
    @State private var seats = 1
    var body: some View {
        OldLabel(text: "\(seats) ghế")
        Button("Thêm") { seats += 1 }
    }
}`, loiGiai('Nhãn đổi theo mỗi lần bấm.')`
struct OldLabel: UIViewRepresentable {
    let text: String
    func makeUIView(context: Context) -> UILabel { UILabel() }
    func updateUIView(_ label: UILabel, context: Context) {
        label.text = text
    }
}

struct ContentView: View {
    @State private var seats = 1
    var body: some View {
        OldLabel(text: "\(seats) ghế")
        Button("Thêm") { seats += 1 }
    }
}`),
  ex('Dãy chấm báo trang của UIKit', HARD, `Bọc «UIPageControl», dãy chấm cho biết đang ở trang nào. Bấm nút thì chấm đổi theo rồi, nhưng khi khách bấm thẳng vào dãy chấm thì SwiftUI chưa hề biết. Hãy nối nốt chiều đó.`,
    '«UIPageControl» báo qua «addTarget», nên cần một object đứng ra nhận.', 'Coordinator nhận tin từ UIKit rồi ghi vào binding. Dòng gán lại «parent» trong «updateUIView» giữ cho Coordinator luôn cầm binding mới nhất.',
    deBai('Bấm vào dãy chấm thì chữ “Trang 1” đứng yên.')`
struct PageDots: UIViewRepresentable {
    let count: Int
    @Binding var page: Int
    func makeUIView(context: Context) -> UIPageControl {
        let dots = UIPageControl()
        dots.numberOfPages = count
        dots.backgroundStyle = .prominent
        return dots
    }
    func updateUIView(_ dots: UIPageControl,
                      context: Context) {
        dots.currentPage = page
    }
}

struct ContentView: View {
    @State private var page = 0
    var body: some View {
        VStack {
            Text("Trang \(page + 1)")
            PageDots(count: 5, page: $page)
            Button("Trang sau") { page = (page + 1) % 5 }
        }
    }
}`, loiGiai('Bấm vào dãy chấm thì số trang đổi theo.')`
struct PageDots: UIViewRepresentable {
    let count: Int
    @Binding var page: Int
    func makeCoordinator() -> Coordinator { Coordinator(self) }
    func makeUIView(context: Context) -> UIPageControl {
        let dots = UIPageControl()
        dots.numberOfPages = count
        dots.backgroundStyle = .prominent
        dots.addTarget(context.coordinator,
                       action: #selector(Coordinator.changed),
                       for: .valueChanged)
        return dots
    }
    func updateUIView(_ dots: UIPageControl,
                      context: Context) {
        context.coordinator.parent = self
        dots.currentPage = page
    }

    @MainActor class Coordinator: NSObject {
        var parent: PageDots
        init(_ parent: PageDots) { self.parent = parent }
        @objc func changed(_ dots: UIPageControl) {
            parent.page = dots.currentPage
        }
    }
}

struct ContentView: View {
    @State private var page = 0
    var body: some View {
        VStack {
            Text("Trang \(page + 1)")
            PageDots(count: 5, page: $page)
            Button("Trang sau") { page = (page + 1) % 5 }
        }
    }
}`)],
'kiem-thu': [
  ex('Rút quy tắc ra khỏi View', MID, `Quy tắc “học sinh giảm 20%, từ 5 vé giảm thêm 10%” đang nằm trong «body». Viết nó thành hàm «total(tickets:isStudent:)» rồi in thử ba trường hợp, với giá một vé là 100.`,
    'Đây là một hàm thuần, nhận vào số và trả về số.', 'Hàm không dính tới View nên bạn thử được ngay bằng vài dòng, và nơi nào cần cũng gọi lại được.',
    swift({ title: 'Đề bài', bad: "cannot find 'total'" })`
print(total(tickets: 1, isStudent: false))
print(total(tickets: 1, isStudent: true))
print(total(tickets: 5, isStudent: true))`,
    swift({ title: 'Lời giải', run: '100\n80\n350' })`
func total(tickets: Int, isStudent: Bool) -> Int {
    var percent = 100
    if isStudent { percent -= 20 }
    if tickets >= 5 { percent -= 10 }
    return tickets * 100 * percent / 100
}

print(total(tickets: 1, isStudent: false))
print(total(tickets: 1, isStudent: true))
print(total(tickets: 5, isStudent: true))`),
  ex('Test đạt mà vẫn có lỗi', MID, `Mua từ 5 vé thì giảm 10%. Người viết chỉ thử với 1 và 10 vé, cả hai đều đạt, nhưng khách mua đúng 5 vé thì không được giảm. Viết test ở đúng ranh giới để lộ ra lỗi, rồi sửa hàm.`,
    'Thử số vé ngay dưới mốc, đúng mốc và ngay trên mốc.', 'Lỗi viết nhầm dấu so sánh chỉ lộ ra ở đúng con số 5. Dùng «arguments» thì ba trường hợp nằm gọn trong một hàm, và trường hợp nào hỏng cũng được chỉ rõ.',
    swift({ title: 'Đề bài', run: '✔ Test few() passed.\n✔ Test many() passed.\n✔ Test run with 2 tests in 0 suites passed.' })`
import Testing

func price(tickets: Int) -> Int {
    let full = tickets * 90_000
    return tickets > 5 ? full * 9 / 10 : full
}

@Test func few() { #expect(price(tickets: 1) == 90_000) }
@Test func many() { #expect(price(tickets: 10) == 810_000) }`,
    swift({ title: 'Lời giải', run: '✔ Test edge(tickets:want:) with 3 test cases passed.\n✔ Test run with 1 test in 0 suites passed.' })`
import Testing

func price(tickets: Int) -> Int {
    let full = tickets * 90_000
    return tickets >= 5 ? full * 9 / 10 : full
}

@Test(arguments: [(4, 360_000), (5, 405_000), (6, 486_000)])
func edge(tickets: Int, want: Int) {
    #expect(price(tickets: tickets) == want)
}`)],
'du-an': [
  ex('Vé có bắp rang', HARD, `Trong app ở bước 4, thêm lựa chọn “Kèm bắp rang, thêm 45.000đ” khi giữ vé, và giá ở tab Vé phải tính cả bắp. Ở đây bạn chỉ cần làm phần dữ liệu và màn vé.`,
    'Thêm một «Bool» vào «Ticket» và sửa «price».', 'Giá là computed property nên bạn chỉ sửa một nơi, cả dòng vé lẫn tổng tiền đều đúng theo.',
    deBai('Vé có bắp vẫn tính 90.000đ.')`
struct Ticket: Identifiable {
    let id = UUID()
    let movie: Movie
    var price: Int { movie.price }
}

struct ContentView: View {
    @State private var tickets = [
        Ticket(movie: Movie.all[1])
    ]
    var body: some View {
        List(tickets) { ticket in
            LabeledContent(ticket.movie.title,
                           value: ticket.price,
                           format: .currency(code: "VND"))
        }
    }
}`, loiGiai('Dòng vé ghi có bắp rang và giá 135.000đ.')`
struct Ticket: Identifiable {
    let id = UUID()
    let movie: Movie
    var hasPopcorn = false
    var price: Int { movie.price + (hasPopcorn ? 45_000 : 0) }
}

struct ContentView: View {
    @State private var tickets = [
        Ticket(movie: Movie.all[1], hasPopcorn: true)
    ]
    var body: some View {
        List(tickets) { ticket in
            LabeledContent {
                Text(ticket.price,
                     format: .currency(code: "VND"))
            } label: {
                Text(ticket.movie.title)
                if ticket.hasPopcorn { Text("Kèm bắp rang") }
            }
        }
    }
}`),
  ex('Ghế đã có người thì khoá', MID, `Màn chọn ghế đang cho bấm cả những ghế đã nằm trong vé khác. Khoá các ghế đó lại. Danh sách ghế đã bán phải lấy từ «Box», không ghi cứng.`,
    'Lọc các vé của đúng phim này, rồi gom ghế của chúng lại.', '«taken» là computed property nên cứ có vé mới là nó tự đúng. «.disabled» vừa làm mờ, vừa chặn bấm, vừa báo cho VoiceOver.',
    deBai('Ghế A2, A3 đã bán mà vẫn bấm được.')`
struct ContentView: View {
    @State private var box = Box()
    @State private var picked: Set<String> = []
    private let movie = Movie.all[1]
    private let seats = ["A1", "A2", "A3", "A4", "A5"]
    var body: some View {
        HStack {
            ForEach(seats, id: \.self) { seat in
                Button(seat) { picked.insert(seat) }
                    .buttonStyle(.borderedProminent)
                    .tint(picked.contains(seat) ? .indigo : .gray)
            }
        }
        Text("Đã giữ \(box.tickets.count) vé")
    }
}`, loiGiai('Hai ghế A2 và A3 mờ đi, bấm không ăn.')`
struct ContentView: View {
    @State private var box = Box()
    @State private var picked: Set<String> = []
    private let movie = Movie.all[1]
    private let seats = ["A1", "A2", "A3", "A4", "A5"]
    private var taken: Set<String> {
        let sold = box.tickets.filter { $0.movie == movie }
        return Set(sold.flatMap(\.seats))
    }
    var body: some View {
        HStack {
            ForEach(seats, id: \.self) { seat in
                Button(seat) { picked.insert(seat) }
                    .buttonStyle(.borderedProminent)
                    .tint(picked.contains(seat) ? .indigo : .gray)
                    .disabled(taken.contains(seat))
            }
        }
        Text("Đã giữ \(box.tickets.count) vé")
    }
}`),
  ex('Chọn ghế khi chữ to nhất', MID, `Đây là màn chọn ghế ở bước 5, với cỡ chữ lớn nhất. Hàng A bị thanh tiêu đề che và hàng D bị cắt. Sửa cho khách xem và bấm được đủ 20 ghế, mà mỗi hàng vẫn giữ đúng 5 ghế như trong phòng chiếu.`,
    'Lưới cao hơn sheet thì phải cuộn được. Còn chữ rộng hơn ô ghế thì chương 5 có cách cho nó nhỏ lại.', 'Ở đây có hai lỗi khác nhau. «ScrollView» giúp phần cao hơn sheet vẫn cuộn tới được, và lưới bắt đầu ngay dưới thanh tiêu đề nên hàng A không bị che nữa. «.lineLimit(1)» với «.minimumScaleFactor(0.5)» thì giữ mỗi tên ghế trên một dòng. Bớt số cột cũng hết tràn, nhưng ghế trên màn hình sẽ không còn khớp với phòng chiếu.',
    deBai('Không thấy trọn hàng A, tên ghế C3 bị ngắt làm hai dòng.')`
struct ContentView: View {
    private let columns = Array(
        repeating: GridItem(.flexible()), count: 5)
    private let seats = ["A", "B", "C", "D"].flatMap { row in
        (1...5).map { "\(row)\($0)" }
    }
    var body: some View {
        Text("Chi tiết phim").sheet(isPresented: .constant(true)) {
            NavigationStack {
                LazyVGrid(columns: columns, spacing: 12) {
                    ForEach(seats, id: \.self) { seat in
                        Button { print(seat) } label: {
                            Text(seat)
                                .frame(maxWidth: .infinity,
                                       minHeight: 44)
                                .background(
                                    .gray.opacity(0.2),
                                    in: .rect(cornerRadius: 10))
                        }
                    }
                }
                .padding()
                .navigationTitle("Người Giữ Đèn")
                .navigationBarTitleDisplayMode(.inline)
            }
            .presentationDetents([.medium])
            .dynamicTypeSize(.accessibility5)
        }
    }
}`, loiGiai('Đủ bốn hàng ghế, tên ghế nào cũng nằm trên một dòng.')`
struct ContentView: View {
    private let columns = Array(
        repeating: GridItem(.flexible()), count: 5)
    private let seats = ["A", "B", "C", "D"].flatMap { row in
        (1...5).map { "\(row)\($0)" }
    }
    var body: some View {
        Text("Chi tiết phim").sheet(isPresented: .constant(true)) {
            NavigationStack {
                ScrollView {
                    LazyVGrid(columns: columns, spacing: 12) {
                        ForEach(seats, id: \.self) { seat in
                            Button { print(seat) } label: {
                                Text(seat)
                                    .lineLimit(1)
                                    .minimumScaleFactor(0.5)
                                    .frame(maxWidth: .infinity,
                                           minHeight: 44)
                                    .background(
                                        .gray.opacity(0.2),
                                        in: .rect(cornerRadius: 10))
                            }
                        }
                    }
                    .padding()
                }
                .navigationTitle("Người Giữ Đèn")
                .navigationBarTitleDisplayMode(.inline)
            }
            .presentationDetents([.medium])
            .dynamicTypeSize(.accessibility5)
        }
    }
}`)]
});
