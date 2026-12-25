// Bài tập từng chương. start = đề bài, sol = lời giải. Bài về màn hình thì tả kết quả bằng chữ: now là đang thấy gì, want là phải thành gì.
const deBai = (now, o) => ui({ title: 'Đề bài', shot: 0, now, ...o }), loiGiai = (want, o) => ui({ title: 'Lời giải', shot: 0, want, ...o });
/* I. Nền tảng */
Object.assign(EX, {
'view': [
  ex('Thẻ rạp phim', EASY, `Viết «ContentView» hiện ba dòng: tên rạp, địa chỉ, giờ mở cửa. Dòng cuối tách ra một View riêng tên «OpenHours» nhận «hours».`,
    '«OpenHours» là một struct có «let hours: String» và «body».', 'View con nhận dữ liệu qua «init» tự có của struct, y như mọi struct khác.',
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
}`)],
'modifier': [
  ex('Nhãn hai viền', EASY, `Làm nhãn “IMAX” có nền tím sát chữ (đệm 10), rồi một viền vàng dày 6 bao ngoài.`,
    'Viền vàng cũng chỉ là: đệm thêm 6 rồi tô nền vàng.', 'Mỗi «.background» trải ra sau **mọi thứ đứng trước nó**, nên thứ tự đệm, nền, đệm, nền cho hai lớp.',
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
  ex('Sửa cho đúng ý', MID, `Người viết muốn **cả nút** mờ đi khi hết vé, kể cả nền. Hiện chỉ chữ mờ. Sửa bằng cách đổi chỗ, không thêm dòng nào.`,
    '«.opacity» đang bọc những gì?', '«.opacity» chỉ làm mờ phần đứng trước nó. Đưa xuống cuối thì nó bọc cả nền.',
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
  ex('Dòng hoá đơn', EASY, `Xếp “Bắp rang” ở mép trái và “45.000đ” ở mép phải, cùng một dòng, cách mép màn hình một khoảng.`,
    'Thứ gì lấy hết chỗ trống ở giữa?', '«Spacer» lấy phần thừa nên «HStack» rộng hết màn hình, hai chữ dạt về hai mép.',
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
  ex('Thẻ phim', MID, `Dựng thẻ: áp phích rộng 80 bên trái, bên phải là tên phim, thể loại, số phút xếp dọc và **thẳng mép trên** với áp phích.`,
    'Có hai kiểu căn: của «HStack» và của «VStack».', '«HStack(alignment: .top)» căn trên dưới giữa áp phích và cột chữ. «VStack(alignment: .leading)» căn trái phải trong cột chữ.',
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
  ex('Nút dài hết màn', EASY, `Làm “Đặt vé” có nền cam bo góc 12, kéo dài hai mép màn hình, cách mép 16.`,
    'Phải giãn khung **trước** khi tô nền.', 'Nền phủ những gì đứng trước nó. «.frame(maxWidth: .infinity)» trước thì nền mới dài theo.',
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
  ex('Dải “Hết vé”', MID, `Phủ lên áp phích một dải đen mờ ở **đáy**, dài hết bề ngang áp phích, chữ trắng “Hết vé”. Áp phích không được to ra.`,
    'Dùng «.overlay(alignment: .bottom)».', 'Overlay được đề nghị đúng kích thước của áp phích, nên «maxWidth: .infinity» bên trong chỉ rộng tới mép áp phích.',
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
  ex('Nút xoá rõ nghĩa', EASY, `Đổi «Text» có «.onTapGesture» thành một nút thật: nhãn “Xoá vé”, biểu tượng «trash», báo cho hệ thống biết đây là việc xoá.`,
    '«Button» có tham số «systemImage» và «role».', 'Với «role: .destructive», hệ thống tự tô đỏ, và VoiceOver biết đây là nút.',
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
}`)],
/* II. Dữ liệu */
'state': [
  ex('Bộ đếm ghế', EASY, `Sửa để bấm “Thêm ghế” thì số tăng, và không vượt quá 8.`,
    'Lỗi báo rằng «self» không sửa được. Ai phải giữ giá trị này?', '«@State» đưa giá trị ra kho của SwiftUI, nên sửa được và màn hình đổi theo. «.disabled» khoá nút khi đủ 8.',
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
  ex('Bỏ state thừa', MID, `Bấm nhanh thì tổng tiền có lúc sai, vì có hai state cùng nói một chuyện. Viết lại chỉ còn **một** «@State».`,
    'Tổng tiền tính ra được từ đâu?', 'Tổng là computed property, nên không bao giờ lệch với số vé.',
    deBai('Nút “Bớt” quên trừ tiền nên tổng sai.')`
struct ContentView: View {
    @State private var tickets = 1
    @State private var total = 90
    var body: some View {
        VStack {
            Text("\(tickets) vé, \(total).000đ")
            Button("Thêm") { tickets += 1; total += 90 }
            Button("Bớt") { tickets -= 1 }
        }
    }
}`, loiGiai('Tổng luôn bằng số vé nhân 90.')`
struct ContentView: View {
    @State private var tickets = 1
    private var total: Int { tickets * 90 }
    var body: some View {
        VStack {
            Text("\(tickets) vé, \(total).000đ")
            Button("Thêm") { tickets += 1 }
            Button("Bớt") { tickets -= 1 }
                .disabled(tickets == 0)
        }
    }
}`)],
'binding': [
  ex('Bộ chọn số lượng', MID, `Viết «QuantityPicker» gồm nút trừ, con số, nút cộng, sửa được số ở View cha. Dùng nó hai lần: bắp và nước.`,
    'View con không sở hữu số lượng.', 'Mỗi «QuantityPicker» nhận một binding khác nhau nên hai số độc lập, và cha vẫn tính được tổng.',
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
}`)],
'observable': [
  ex('Giỏ quên cập nhật', EASY, `Bấm nút mà số vé không đổi trên màn hình. Thêm đúng **một dòng** để sửa.`,
    'SwiftUI chưa biết gì về class này.', '«@Observable» cho SwiftUI biết thuộc tính nào vừa đổi. «@State» chỉ giữ cho object sống, không theo dõi bên trong nó.',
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
  ex('Form sửa hồ sơ', MID, `«ProfileForm» nhận một «Profile» và cần ô nhập tên. Sửa cho biên dịch được.`,
    'Cần «$profile.name», mà «profile» chỉ là «let».', '«@Bindable» tạo binding tới từng thuộc tính của một object được đưa vào.',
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
  ex('Chế độ giá vé', MID, `Tạo giá trị environment «showsPrice» (mặc định «true»). «PriceTag» chỉ hiện giá khi nó bật. Tắt cho cả nhóm thứ hai bằng một dòng.`,
    'Khai báo bằng «@Entry» trong «extension EnvironmentValues».', 'Đặt giá trị ở nhóm thì mọi «PriceTag» bên trong đọc được, không phải truyền tay từng cái.',
    deBai('Cả hai nhóm đều hiện giá.')`
struct PriceTag: View {
    let price: Int
    var body: some View { Text("\(price).000đ") }
}

struct ContentView: View {
    var body: some View {
        VStack {
            PriceTag(price: 75)
            VStack { PriceTag(price: 90); PriceTag(price: 80) }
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
        Text(showsPrice ? "\(price).000đ" : "Liên hệ")
    }
}

struct ContentView: View {
    var body: some View {
        VStack {
            PriceTag(price: 75)
            VStack { PriceTag(price: 90); PriceTag(price: 80) }
                .environment(\.showsPrice, false)
        }
    }
}`)],
'danh-tinh': [
  ex('Nút Làm lại', MID, `«Rating» tự giữ số sao trong «@State». Cha cần nút “Làm lại” đưa nó về 0 mà **không sửa** «Rating».`,
    'Danh tính mới thì state mới.', 'Đổi «.id» làm SwiftUI coi đây là View khác: bỏ state cũ, dùng lại giá trị ban đầu.',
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
}`)],
'vong-doi': [
  ex('Tìm kiếm có chờ', HARD, `Gõ mỗi chữ là một lần tìm, quá phí. Chỉ tìm khi người dùng **ngừng gõ 0,4 giây**, chỉ dùng «.task(id:)» và «Task.sleep».`,
    'Khi «id» đổi, việc cũ bị huỷ. «Task.sleep» bị huỷ thì ném lỗi.', 'Gõ thêm chữ thì «sleep» của việc cũ ném lỗi và dừng luôn, không tới dòng tìm. Chỉ lần gõ cuối cùng ngủ đủ 0,4 giây.',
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
}`)],
/* III. Màn hình */
'danh-sach': [
  ex('Vuốt để yêu thích', MID, `Vuốt một dòng **từ trái sang phải** thì đánh dấu yêu thích, hiện trái tim ở cuối dòng.`,
    '«.swipeActions(edge: .leading)» gắn vào dòng. Cất mã của các phim đã thích.', 'Giữ «Set» các mã ở View cha, nên dòng cuộn đi rồi quay lại vẫn còn dấu.',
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
}`)],
'luoi': [
  ex('Lưới ghế', MID, `Vẽ 30 ghế thành lưới **đúng 6 cột đều nhau**, mỗi ghế là một ô vuông xanh bo góc.`,
    '«Array(repeating:count:)» và «.aspectRatio(1, contentMode: .fit)».', 'Sáu cột «.flexible()» chia đều bề ngang, còn tỉ lệ 1 làm ô luôn vuông dù màn hình rộng hẹp.',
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
}`)],
'dieu-huong': [
  ex('Mở thẳng một phim', MID, `Thêm nút “Phim ngẫu nhiên” trên thanh, bấm thì mở luôn màn chi tiết của một phim bất kỳ.`,
    'Chồng màn hình là một mảng, bạn thêm vào được.', 'Nút và «NavigationLink» cùng đi qua «path», nên chung một «navigationDestination».',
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
}`)],
'tab-sheet': [
  ex('Hỏi trước khi xoá', EASY, `Bấm “Huỷ mọi vé” thì hỏi lại. Chỉ khi chọn “Huỷ hết” số vé mới về 0.`,
    '«.confirmationDialog» cần một «Bool» để mở.', 'Nút chỉ mở hộp thoại, việc xoá nằm trong hộp thoại, nên lỡ tay thì không mất gì.',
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
}`)],
'nhap-lieu': [
  ex('Mã giảm giá', MID, `Ô nhập mã: tự viết hoa, không tự sửa lỗi. Nút Áp dụng chỉ bật khi mã đủ 6 ký tự. Bấm Áp dụng thì bàn phím hạ xuống.`,
    'Ba thứ: hai modifier bàn phím, một computed property, một «@FocusState».', '«isValid» tính từ «code» nên nút luôn đúng. Gán «false» cho focus là hạ bàn phím.',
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
}`)],
'tim-kiem': [
  ex('Tìm và lọc cùng lúc', HARD, `Thêm bộ lọc “Chỉ phim dưới 100 phút” bên cạnh ô tìm kiếm đã có. Hai điều kiện phải cùng đúng, và không có kết quả thì hiện màn hình trống.`,
    'Gom cả hai điều kiện vào một computed property.', 'Mọi thứ tính từ hai state «text» và «short», nên đổi cái nào danh sách cũng đúng.',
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
}`)],
/* IV. Sống động */
'chuyen-dong': [
  ex('Thanh tiến độ mượt', EASY, `Thanh ghế đã bán nhảy cục mỗi lần bấm. Cho **chỉ thanh** chuyển động, còn chữ số đổi ngay.`,
    'Gắn animation vào View, đừng bọc thay đổi.', '«.animation(_:value:)» chỉ tác động lên View được gắn, nên chữ không bị ảnh hưởng.',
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
}`)],
'chuyen-canh': [
  ex('Thông báo trượt lên', MID, `“Đã thêm vào giỏ” phải trượt từ **đáy** lên kèm mờ dần, và tự biến mất sau 2 giây.`,
    'Cần «.transition», «withAnimation» và một «.task» trong thông báo.', '«.task» gắn với tuổi thọ của thông báo: hiện ra thì bắt đầu đếm, bị tắt sớm thì việc cũng huỷ.',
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
}`)],
'cu-chi': [
  ex('Vuốt thẻ để bỏ qua', HARD, `Kéo áp phích theo chiều ngang. Thả ra khi đã kéo quá 120 thì bỏ qua phim đó, chưa tới thì bật về giữa.`,
    'Dùng một «@State» cho quãng kéo, và quyết định ở «.onEnded».', 'Dùng «@State» thay «@GestureState» vì khi thả còn phải tự quyết định đi tiếp hay quay về, bằng chuyển động của mình.',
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
}`)],
've': [
  ex('Vòng ghế đã bán', MID, `Vẽ vòng tròn cho biết đã bán 45 trên 60 ghế: vòng nền xám, vòng cam bắt đầu từ **đỉnh**, giữa có chữ “45/60”.`,
    'Hai «Circle» chồng nhau, cái trên có «.trim».', '«.trim» bắt đầu ở bên phải (hướng 3 giờ), nên xoay ngược 90 độ để bắt đầu từ đỉnh.',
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
}`)],
'phong-cach': [
  ex('Nút viền', MID, `Viết «OutlineButton: ButtonStyle»: viền cam bo góc 12, chữ cam, khi nhấn thì mờ còn một nửa. Áp cho cả hai nút bằng một dòng.`,
    'Trạng thái nhấn nằm trong «configuration.isPressed».', 'Kiểu nút truyền xuống như environment, nên gắn vào «VStack» là đủ cho mọi nút bên trong.',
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
}`)],
/* V. App thật */
'tai-du-lieu': [
  ex('Thêm nút Thử lại', MID, `Màn hình lỗi chưa có lối ra. Thêm nút “Thử lại” chạy lại việc tải, và hiện vòng xoay trong lúc chờ.`,
    'Đổi «id» của «.task» thì nó chạy lại.', 'Bấm nút tăng «attempt», «.task(id:)» chạy lại từ đầu. Vẫn được huỷ tự động khi rời màn hình, điều mà «Task { }» tự tạo không có.',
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
}`)],
'tro-nang': [
  ex('Đọc được số sao', MID, `VoiceOver đọc năm ngôi sao thành năm lần “favorite”. Sửa để nó đọc một câu “4 trên 5 sao”.`,
    'Gộp cả hàng thành một phần tử rồi đặt nhãn.', '«children: .ignore» bỏ lời đọc của từng ngôi sao, và nhãn mới nói đúng ý nghĩa.',
    deBai('Năm phần tử, lời đọc vô nghĩa.')`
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
}`)],
'hieu-nang': [
  ex('Tách phần hay đổi', MID, `Mỗi lần gõ một chữ vào ô tìm, cả danh sách dài bị tạo lại mô tả. Tách để gõ chữ **không** làm «body» của phần danh sách chạy lại.`,
    'Ô nhập giữ state của riêng nó thì ai phải chạy lại?', '«NoteBox» tự giữ «note», nên chỉ «body» của nó chạy lại khi gõ. «ContentView» không đọc «note» nữa.',
    deBai('Gõ một chữ, «body» của cả màn hình chạy lại.')`
struct ContentView: View {
    @State private var note = ""
    var body: some View {
        VStack {
            TextField("Ghi chú", text: $note)
            List(Movie.all) { MovieRow(movie: $0) }
        }
    }
}`, loiGiai('Gõ chữ chỉ làm «body» của «NoteBox» chạy lại.')`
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
}`)],
'uikit': [
  ex('Bọc một UILabel', MID, `Bọc «UILabel» thành «OldLabel» nhận «text», và chữ phải đổi theo khi state đổi.`,
    'Tạo ở một hàm, đưa chữ vào ở hàm kia.', '«makeUIView» chỉ chạy một lần. Đặt chữ ở đó thì lần sau state đổi, nhãn vẫn đứng yên.',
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
}`)],
'kiem-thu': [
  ex('Rút quy tắc ra khỏi View', MID, `Quy tắc “học sinh giảm 20%, từ 5 vé giảm thêm 10%” đang nằm trong «body». Viết thành hàm «total(tickets:isStudent:)» và in thử ba trường hợp. Giá một vé là 100.`,
    'Hàm thuần: vào số, ra số.', 'Không dính tới View nên thử được ngay bằng vài dòng, và chỗ nào cần cũng gọi lại được.',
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
print(total(tickets: 5, isStudent: true))`)],
'du-an': [
  ex('Vé có bắp rang', HARD, `Trong app ở bước 4, thêm lựa chọn “Kèm bắp rang, thêm 45.000đ” khi giữ vé. Giá ở tab Vé phải tính cả bắp. Ở đây chỉ cần làm phần dữ liệu và màn vé.`,
    'Thêm một «Bool» vào «Ticket» và sửa «price».', 'Giá là computed property nên chỉ sửa một chỗ, dòng vé lẫn tổng đều đúng theo.',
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
                           value: "\(ticket.price).000đ")
        }
    }
}`, loiGiai('Dòng vé ghi có bắp rang và giá 135.000đ.')`
struct Ticket: Identifiable {
    let id = UUID()
    let movie: Movie
    var hasPopcorn = false
    var price: Int { movie.price + (hasPopcorn ? 45 : 0) }
}

struct ContentView: View {
    @State private var tickets = [
        Ticket(movie: Movie.all[1], hasPopcorn: true)
    ]
    var body: some View {
        List(tickets) { ticket in
            LabeledContent {
                Text("\(ticket.price).000đ")
            } label: {
                Text(ticket.movie.title)
                if ticket.hasPopcorn { Text("Kèm bắp rang") }
            }
        }
    }
}`)]
});
