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
}`)],
'tro-nang': [
  ex('Đọc được số sao', MID, `VoiceOver đang đọc năm ngôi sao thành năm lần “favorite”. Sửa để nó đọc một câu “4 trên 5 sao”.`,
    'Gộp cả hàng thành một phần tử rồi đặt nhãn.', '«children: .ignore» bỏ lời đọc của từng ngôi sao, còn nhãn mới thì nói đúng ý nghĩa.',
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
print(total(tickets: 5, isStudent: true))`)],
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
