part('Làm app thật',
{
  id: 'tai-du-lieu', name: 'Tải dữ liệu', sum: 'Đang tải, có dữ liệu, trống và lỗi: một lần tải cần tới bốn màn hình.',
  steps: [
    { t: 'Gom bốn trạng thái vào một enum', s: 'Bốn trạng thái', g: 'k', d: [`
Nhiều app chỉ làm cho trường hợp suôn sẻ. Khách vào thang máy, mất mạng, và thấy một màn hình trắng.

Nếu bạn giữ trạng thái bằng ba biến rời «isLoading», «error», «movies», chúng còn có thể rơi vào những tổ hợp vô nghĩa như vừa đang tải vừa lỗi. Dùng một **enum** thì mỗi lúc chỉ có đúng một trạng thái, và khi bạn viết «switch», trình biên dịch bắt bạn trả lời đủ cả bốn trường hợp: đang tải, lỗi, trống và có dữ liệu.`],
      v: turns('Một màn hình, bốn trạng thái', 'mid', x => ui`
enum Loading {
    case waiting, failed
    case loaded([Movie])
}

struct ContentView: View {
    @State private var state = Loading${x}
    var body: some View {
        switch state {
        case .waiting:
            ProgressView("Đang tải phim")
        case .failed:
            ContentUnavailableView("Mất mạng rồi",
                systemImage: "wifi.slash",
                description: Text("Kéo xuống để thử lại."))
        case .loaded(let movies) where movies.isEmpty:
            ContentUnavailableView("Hôm nay nghỉ chiếu",
                                   systemImage: "film")
        case .loaded(let movies):
            List(movies) { MovieRow(movie: $0) }
        }
    }
}`, [
        ['Đang tải', '.waiting', 'Vòng xoay kèm một câu nói đang chờ gì.'],
        ['Có phim', '.loaded(Movie.all)', 'Trường hợp vui.'],
        ['Trống', '.loaded([])', 'Tải được nhưng không có gì. Hay bị quên nhất.'],
        ['Lỗi', '.failed', 'Nói lỗi bằng lời thường, và chỉ cách thử lại.']]) },
    { t: 'Đưa việc tải dữ liệu ra khỏi View', s: 'Model lo việc tải', g: 'm', d: [`
View chỉ nên lo phần hiện ra. Việc tải và giữ trạng thái để cho một class «@Observable», gắn thêm «@MainActor» để chắc chắn trạng thái chỉ đổi trên luồng của giao diện.

Tách ra như vậy, bạn thử được «load()» bằng code mà không cần mở màn hình, và đổi giao diện mà không đụng tới phần tải.

! Khi người dùng rời màn hình giữa chừng, việc tải bị huỷ và ném ra lỗi huỷ. Vì vậy trong code có «!Task.isCancelled», để không báo “Lỗi mạng” cho một người đã đi rồi.`],
      v: ['trace', { title: 'Từ mở màn hình tới có phim', code: ui({ shot: 0 })`
@MainActor @Observable
class MovieStore {
    var movies: [Movie] = []
    var failed = false
    func load() async {
        failed = false
        do {
            try await Task.sleep(for: .seconds(1))
            movies = Movie.all
        } catch {
            failed = !Task.isCancelled
        }
    }
}

struct ContentView: View {
    @State private var store = MovieStore()
    var body: some View {
        List(store.movies) { MovieRow(movie: $0) }
            .overlay {
                if store.failed { Text("Lỗi mạng") }
            }
            .task { await store.load() }
            .refreshable { await store.load() }
    }
}`, frames: [
        { l: [17, 23], s: { v: 'trống', m: '0 phim' }, n: 'Màn hình hiện ra và «.task» gọi «load()».' },
        { l: [8], s: { v: 'trống', m: 'đang chờ' }, n: 'Đoạn chờ mạng, ở đây giả làm bằng một giây. Trong lúc đó giao diện vẫn bấm được.' },
        { l: [9], s: { v: 'trống', m: '5 phim' }, n: 'Dữ liệu đã về và được gán vào «movies».' },
        { l: [19], s: { v: '5 dòng', m: '5 phim' }, n: '«body» đã đọc «store.movies» nên tự chạy lại.' },
        { l: [11], s: { v: '5 dòng', m: '5 phim' }, n: 'Còn nếu người dùng rời đi giữa chừng thì việc bị huỷ. Đó không phải lỗi, nên đừng báo.' }] }] },
    { t: 'Gọi máy chủ và đọc JSON', s: 'URLSession', g: 'm', d: [`
Gọi máy chủ gồm ba bước: tải về, kiểm tra mã trả lời, rồi đổi JSON thành struct.`, ui({ shot: 0 })`
nonisolated struct Showtime: Codable, Identifiable {
    let id: Int
    let room: String
}

nonisolated func fetchShowtimes(
    from url: URL
) async throws -> [Showtime] {
    let (data, reply) = try await URLSession.shared
        .data(from: url)
    guard (reply as? HTTPURLResponse)?.statusCode == 200
    else { throw URLError(.badServerResponse) }
    return try JSONDecoder().decode([Showtime].self, from: data)
}

struct ContentView: View {
    @State private var times: [Showtime] = []
    let url = URL(string: "https://example.com/gio-chieu.json")!
    var body: some View {
        List(times) { Text($0.room) }
            .task {
                times = (try? await fetchShowtimes(from: url)) ?? []
            }
    }
}`, `
Bước ở giữa hay bị quên nhất. Khi máy chủ trả về 404 hay 500, «URLSession» vẫn coi là **đã nhận được câu trả lời** nên không ném lỗi. Nếu không kiểm tra, bạn sẽ đem một trang báo lỗi đi đổi thành JSON rồi nhận về một lỗi rất khó hiểu.

Vì hàm này không đụng gì tới giao diện nên bạn cũng thử riêng nó được.

<p>Muốn cất lại để xem khi mất mạng thì học tiếp khoá <a href="../swiftdata/">SwiftData</a>.</p>`, apple('documentation/foundation/urlsession', 'URLSession')],
      v: ['tabs', { title: 'Máy chủ trả lời gì?', tabs: [
        { name: '200, JSON đúng', s: { a: '200', r: 'danh sách' }, n: 'Đổi được thành «[Showtime]».' },
        { name: '404', s: { a: '404', r: 'lỗi', x: 1 }, n: '«URLSession» **không** coi 404 là lỗi, nên bạn phải tự kiểm tra mã trả lời.' },
        { name: 'JSON sai dạng', s: { a: '200', r: 'lỗi', x: 1 }, n: '«JSONDecoder» ném lỗi và nói rõ đang thiếu khoá nào.' },
        { name: 'Mất mạng', s: { a: 'không tới', r: 'lỗi', x: 1 }, n: '«data(from:)» ném «URLError».' }] }] }],
  quiz: [
    { q: 'Vì sao gom trạng thái tải vào một enum?', a: ['Ngắn hơn', 'Không thể có tổ hợp vô nghĩa, và «switch» bắt xử lý đủ'], c: 1, w: 'Bạn quên trường hợp nào thì trình biên dịch báo ngay.' },
    { q: 'Máy chủ trả về 404 thì «data(from:)» làm gì?', a: ['Ném lỗi', 'Trả về bình thường, bạn phải xem «statusCode»'], c: 1, w: 'Hàm này chỉ ném lỗi khi không nhận được câu trả lời nào.' },
    { q: 'Người dùng rời màn hình khi đang tải. Có nên hiện lỗi không?', a: ['Có', 'Không, việc bị huỷ là bình thường'], c: 1, w: 'Bạn kiểm tra «Task.isCancelled» để phân biệt trường hợp này với lỗi thật.' },
    { q: 'Code viết «times = (try? await fetch(...)) ?? []». Khách mất mạng sẽ thấy gì?', a: ['Thông báo lỗi mạng', 'Màn trống, như thể hôm nay không có suất chiếu', 'App dừng'], c: 1, w: '«try?» đã biến lỗi thành danh sách rỗng, nên khách tưởng rạp nghỉ. App thật phải tách riêng hai trường hợp này.' }]
},
{
  id: 'tro-nang', name: 'Trợ năng và nhiều ngôn ngữ', sum: 'Chữ to, nền tối, VoiceOver và nhiều ngôn ngữ, phần lớn đã có sẵn cho bạn.',
  steps: [
    { t: 'Khi người dùng phóng chữ to gấp ba', s: 'Chữ to', g: 'v', d: [`
Người lớn tuổi, người vừa tháo kính, hay ai đang đứng ngoài nắng đều thấy chữ nhỏ khó đọc. Vì vậy có rất nhiều người chỉnh cỡ chữ, và họ có thể chỉnh to gấp ba.

Những cỡ chữ có tên thì tự lớn theo, còn việc của bạn là **để bố cục chịu được**: đừng đặt chiều cao cứng, và chuyển sang xếp dọc khi hết chỗ.

Trong Xcode, bạn bấm nút Variants dưới khung Preview để xem mọi cỡ chữ cùng lúc. Lướt qua một lượt là thấy cỡ nào bị vỡ.`],
      v: turns('Cỡ chữ của người dùng', 'mid', x => ui`
struct TicketRow: View {
    @Environment(\.dynamicTypeSize) private var size
    var body: some View {
        let layout = size.isAccessibilitySize
            ? AnyLayout(VStackLayout(alignment: .leading))
            : AnyLayout(HStackLayout())
        layout {
            Text("Trạm Cuối").bold()
            Text("90.000đ")
            Button("Giữ vé") { }
                .buttonStyle(.bordered)
        }
    }
}

struct ContentView: View {
    var body: some View {
        TicketRow()
            .dynamicTypeSize(${x})
    }
}`, [
        ['Bình thường', '.large', 'Vừa một hàng ngang.'],
        ['Rất to', '.accessibility3', 'Cỡ dành cho trợ năng thì đổi sang xếp dọc. «AnyLayout» đổi cách xếp mà vẫn giữ danh tính các con.']]) },
    { t: 'Viết lời đọc cho VoiceOver', s: 'VoiceOver', g: 'm', d: [`
**VoiceOver** đọc màn hình lên cho người khiếm thị. Những View có sẵn đã tự có lời đọc, nên bạn chỉ cần sửa ba trường hợp:

- Hình không kèm chữ thì thêm «.accessibilityLabel».
- Nhiều mẩu rời nhau thì gộp lại bằng «.accessibilityElement(children: .combine)».
- Hình chỉ để trang trí thì ẩn đi bằng «.accessibilityHidden(true)».`, ui({ shot: 0 })`
struct ContentView: View {
    @State private var liked = false
    var body: some View {
        HStack {
            Image(systemName: "sparkles")
                .accessibilityHidden(true)
            VStack {
                Text("Trạm Cuối")
                Text("98 phút")
            }
            .accessibilityElement(children: .combine)
            Button {
                liked.toggle()
            } label: {
                Image(systemName: liked ? "heart.fill" : "heart")
            }
            .accessibilityLabel(liked ? "Bỏ thích" : "Thích")
        }
    }
}`, `
Lời đọc phải nói lên **ý nghĩa** chứ không tả hình vẽ, tức là “Thích” chứ không phải “hình trái tim”. Bạn cũng không cần thêm chữ “nút”, vì VoiceOver tự đọc phần đó.`],
      v: ['tabs', { title: 'Vuốt qua một dòng phim', tabs: [
        { name: 'Chưa sửa', s: { r: ['sparkles', 'Trạm Cuối', '98 phút', 'heart, nút'], x: 1 }, n: 'Phải vuốt bốn lần, mà lời đọc của biểu tượng chẳng nói lên điều gì.' },
        { name: 'Đã sửa', s: { r: ['Trạm Cuối, 98 phút', 'Thích, nút'], x: 0 }, n: 'Chỉ vuốt hai lần, và câu nào cũng có nghĩa.' }] }] },
    { t: 'Kiểm tra nền tối và độ tương phản', s: 'Nền tối', g: 'm', d: [`
Khi dùng màu theo vai trò, nền tối thường đúng ngay. Nếu có lỗi thì đa số là do chỉ **một nửa** bị ghi cứng, chẳng hạn chữ «.black» nằm trên một nền tự đổi màu.

Bạn cũng đừng chỉ dùng màu để phân biệt. Ghế trống màu xanh, ghế đã bán màu đỏ thì với người mù màu trông như nhau, nên hãy thêm hình hoặc chữ.

Để tự kiểm tra, bạn chụp màn hình rồi chuyển sang ảnh đen trắng. Nếu vẫn phân biệt được ghế trống với ghế đã bán thì ổn.`],
      v: turns('Ghi cứng màu chữ', 'mid', x => ui`
struct ContentView: View {
    var body: some View {
        VStack(spacing: 12) {
            Text("Ghế A2").font(.title)
            Text("Phòng 2")
        }
        .foregroundStyle(${x})
        .frame(maxWidth: .infinity, maxHeight: .infinity)
        .background(.background)
        .preferredColorScheme(.dark)
    }
}`, [
        ['.black', '.black', 'Nền tối, chữ đen: không đọc được.'],
        ['.primary', '.primary', 'Tự thành trắng khi nền tối.']]) },
    { t: 'Dịch app sang nhiều ngôn ngữ', s: 'Bản dịch', g: 'm', d: [`
Chữ viết thẳng trong «Text("…")» **đã sẵn sàng để dịch**. Bạn chỉ cần thêm một tệp **String Catalog** (File → New → String Catalog), Xcode sẽ tự gom mọi câu vào đó.

- Chữ nằm trong một biến kiểu «String» thì không được dịch. Khi cần, bạn dùng «LocalizedStringResource».
- Số, tiền và ngày thì dùng «format:», vì mỗi nước có một cách viết.
- «.leading» và «.trailing» tự đảo chiều cho tiếng Ả Rập, còn «.left» và «.right» thì không.

! Đừng ghép một câu từ nhiều mảnh, như «Text("Còn") + Text("3") + Text("ghế")». Có ngôn ngữ đặt con số ở vị trí khác trong câu. Bạn viết trọn «Text("Còn \\(count) ghế")» thì người dịch mới đổi được thứ tự.`, apple('documentation/swiftui/view-accessibility', 'Accessibility', 'documentation/xcode/localization', 'Localization')],
      v: turns('Một dòng code, ba vùng', 'mid', x => ui`
struct ContentView: View {
    let day = Date(timeIntervalSince1970: 1_800_000_000)
    var body: some View {
        VStack(alignment: .leading, spacing: 8) {
            Text(day, format: .dateTime.day().month(.wide))
            Text(90_000, format: .currency(code: "VND"))
            Text(1234.5, format: .number)
        }
        .font(.title2)
        .environment(\.locale, Locale(identifier: "${x}"))
    }
}`, [['Việt Nam', 'vi_VN', 'Dấu chấm ngăn hàng nghìn, dấu phẩy ngăn phần lẻ.'], ['Mỹ', 'en_US', 'Ngược lại, và tháng đứng trước ngày.'], ['Nhật', 'ja_JP', 'Cả chữ “tháng”, “ngày” cũng đổi.']]) }],
  quiz: [
    { q: 'Nút chỉ có biểu tượng thùng rác thì cần thêm gì?', a: ['«.accessibilityLabel("Xoá vé")»', '«.font(.title)»', 'Không cần gì'], c: 0, w: 'Nếu thiếu, VoiceOver chỉ đọc được tên của biểu tượng.' },
    { q: 'Vì sao không nên đặt «.frame(height: 44)» cho một dòng chữ?', a: ['Vì trông xấu', 'Vì chữ to lên thì bị cắt'], c: 1, w: 'Bạn dùng «minHeight» để dòng chữ vẫn cao thêm được khi cần.' },
    { q: 'Ghế trống và ghế đã bán chỉ khác màu. Vấn đề là gì?', a: ['Người mù màu không phân biệt được', 'Không có vấn đề'], c: 0, w: 'Bạn nên thêm một dấu hiệu khác, như gạch chéo, biểu tượng hoặc chữ.' },
    { q: 'Màn hình đã đẹp trên máy bạn. Trước khi phát hành, nên kiểm tra thêm ba điều nào?', a: ['Chữ rất to, nền tối, và bật VoiceOver đi qua một lượt', 'Ba màu nhấn khác nhau', 'Ba phiên bản Xcode'], c: 0, w: 'Ba điều này bắt được phần lớn những lỗi khiến người dùng thật không dùng được app.' }]
},
{
  id: 'hieu-nang', name: 'Giữ cho app chạy mượt', sum: 'body nào chạy lại, vì sao nó chạy lại, và cách để nó đỡ việc.',
  steps: [
    { t: 'Body nào chạy lại khi dữ liệu đổi', s: 'Phạm vi chạy lại', g: 'c', d: [`
Khi state đổi, SwiftUI chạy lại «body» của **View đã đọc nó**. Vì vậy giá trị được đọc ở View càng nhỏ, nằm càng sâu, thì càng ít việc phải làm lại.

Bạn cũng đừng quá sợ mỗi khi «body» chạy lại, vì như vậy **chưa phải là vẽ lại**. Nó chỉ tạo ra một bản mô tả mới để so với bản cũ, và việc đó rất rẻ. Chỉ đáng lo khi nó chạy lại **quá nhiều lần**, hoặc **mỗi lần quá lâu**.

Cách chữa hay dùng nhất là **tách phần hay đổi thành một View nhỏ riêng**.`],
      v: ['tabs', { title: 'Đồng hồ đếm ngược giữ vé', tabs: [
        { name: 'Đọc ở màn lớn', s: { on: [1, 1, 1, 1] }, n: 'Mỗi giây, «body» của cả màn hình lại chạy và tạo lại mô tả của mọi phần bên trong.' },
        { name: 'Tách riêng', s: { on: [0, 1, 0, 0] }, n: '«CountdownLabel» tự đọc thời gian, nên mỗi giây chỉ một nhãn nhỏ chạy lại.' }] }] },
    { t: 'Tìm xem vì sao body chạy lại', s: '_printChanges', g: 'm', d: [`
Khi tìm lỗi, bạn đặt dòng này vào đầu «body», nó sẽ in ra tên của thứ đã làm «body» chạy lại:`, ui({ shot: 0 })`
struct ContentView: View {
    @State private var seats = 2
    var body: some View {
        let _ = Self._printChanges()
        Stepper("Ghế: \(seats)", value: $seats, in: 1...8)
    }
}`, `
Nếu thấy «_seats changed» thì nguyên nhân là state đó. Còn «@self changed» nghĩa là View cha đã đưa vào một giá trị khác.

! Đây là công cụ nội bộ của Apple để tìm lỗi, nên tên mới có dấu gạch dưới ở đầu. Bạn nhớ xoá nó trước khi phát hành.

Muốn đo cho chắc, bạn dùng **Instruments**: chọn Product → Profile, rồi chọn mẫu **SwiftUI**. Nó chỉ ra «body» nào chạy lâu, «body» nào chạy nhiều, và nguyên nhân.

Bạn nên đo thay vì đoán, vì chỗ mình nghi thường không phải chỗ chậm. Và phải đo trên **máy thật** với bản Release, vì máy giả lập dùng chip của máy Mac.`],
      v: ['sorter', { title: 'body có chạy lại không?', ask: 'Bấm nút làm seats đổi. View này có chạy lại body không?', yes: 'Chạy lại', no: 'Không', items: [
        { txt: 'View khai báo «@State seats» và hiện nó trong «Text»', yes: true, why: 'Nó đọc «seats».' },
        { txt: 'View con nhận «let title: String», chữ không đổi', yes: false, why: 'Dữ liệu đưa vào vẫn như cũ nên SwiftUI bỏ qua.' },
        { txt: 'View con nhận «let seats: Int»', yes: true, why: 'Đầu vào đổi.' },
        { txt: 'View khác đọc «cart.note» của cùng class «@Observable»', yes: false, why: 'Chỉ những thuộc tính đã được đọc mới được theo dõi.' }] }] },
    { t: 'Thói quen giữ app chạy mượt', s: 'Thói quen tốt', g: 't', d: [table('Chậm|Mượt', [['Sắp xếp, lọc mảng lớn trong «body»', 'Tính sẵn khi dữ liệu đổi, rồi cất lại'], ['«DateFormatter()» mới trong mỗi dòng', '«Text(date, format:)»'], ['«VStack» 1000 dòng trong «ScrollView»', '«List» hoặc «LazyVStack»'], ['Ảnh 12 MP hiện trong ô 60 điểm', 'Thu nhỏ trước khi hiện'], ['«.id(UUID())» để “ép vẽ lại”', 'Sửa cho dữ liệu đúng nguồn'], ['Bọc mọi thứ trong «AnyView»', '«@ViewBuilder» hoặc «Group»']]), `
Bạn cứ đo trước rồi hẵng sửa. Đa số app bị chậm vì **một** chỗ tính nặng trong «body», chứ không phải vì có quá nhiều View.`, apple('documentation/xcode/understanding-and-improving-swiftui-performance', 'Understanding and improving SwiftUI performance')],
      v: ['timeline', { title: 'Một khung hình có 16,7 mili giây', unit: 'ms', modes: [
        { name: 'body nhẹ', note: 'Khung hình nào cũng xong sớm, nên màn hình 60 khung mỗi giây chạy mượt.', lanes: [{ n: 'Khung 1', segs: [[0, 4, 'body', 'run'], [4, 3, 'vẽ', 'other']] }, { n: 'Khung 2', segs: [[16.7, 4, 'body', 'run'], [20.7, 3, 'vẽ', 'other']] }] },
        { name: 'body nặng', note: 'Sắp xếp một mảng lớn ngay trong «body» làm lỡ mất một khung hình, và người dùng thấy khựng.', lanes: [{ n: 'Khung 1', segs: [[0, 22, 'sắp xếp trong body', 'block'], [22, 3, 'vẽ', 'other']] }, { n: 'Khung 2', segs: [[16.7, 5.3, 'lỡ', 'wait'], [25, 4, 'body', 'run']] }] }] }] }],
  quiz: [
    { q: 'Đồng hồ đếm từng giây làm cả màn hình chạy lại. Sửa thế nào?', a: ['Tách nhãn đồng hồ thành View riêng tự đọc thời gian', 'Đếm hai giây một lần', 'Dùng «AnyView»'], c: 0, w: 'Khi chỉ nhãn nhỏ đó đọc thời gian thì mỗi giây cũng chỉ mình nó chạy lại.' },
    { q: 'Bạn muốn biết điều gì đã làm «body» chạy lại thì dùng gì?', a: ['Đoán', '«Self._printChanges()» hoặc Instruments'], c: 1, w: '«_printChanges» in tên thứ vừa đổi, còn Instruments đo xem mất bao nhiêu thời gian.' },
    { q: 'Vì sao tránh «.id(UUID())»?', a: ['Mỗi lần vẽ là một View mới, mất state và dựng lại hết', 'Vì UUID dài'], c: 0, w: 'Danh tính đổi thì SwiftUI bỏ View cũ và làm lại mọi thứ từ đầu.' },
    { q: 'Danh sách cuộn bị khựng. Việc đầu tiên bạn nên làm là gì?', a: ['Đổi hết sang UIKit', 'Đo bằng Instruments xem «body» nào lâu', 'Bọc mọi View trong «AnyView»'], c: 1, w: 'Nguyên nhân thường chỉ nằm ở một chỗ, như sắp xếp mảng hay ảnh quá lớn. Tìm ra rồi hẵng sửa.' }]
},
{
  id: 'uikit', name: 'Dùng chung với UIKit', sum: 'Dùng lại một View cũ của UIKit, và đặt SwiftUI vào trong app cũ.',
  steps: [
    { t: 'Dùng một UIView trong SwiftUI', s: 'Bọc UIView', g: 'm', d: [`
SwiftUI ra đời sau UIKit tới 11 năm, nên vẫn có những thứ chỉ UIKit mới có. Cũng có khi công ty bạn đã có một View UIKit chạy tốt từ lâu. Bạn không cần viết lại, chỉ cần **bọc** nó.

**UIViewRepresentable** làm việc đó qua hai hàm: «makeUIView» tạo ra View **một lần**, còn «updateUIView» chạy mỗi khi dữ liệu bên SwiftUI đổi.`],
      v: ['trace', { title: 'Vòng đời của View được bọc', code: ui({ shot: 0 })`
struct Spinner: UIViewRepresentable {
    var isOn: Bool
    func makeUIView(context: Context) -> UIActivityIndicatorView {
        UIActivityIndicatorView(style: .large)
    }
    func updateUIView(_ view: UIActivityIndicatorView,
                      context: Context) {
        isOn ? view.startAnimating() : view.stopAnimating()
    }
}

struct ContentView: View {
    @State private var loading = true
    var body: some View {
        Spinner(isOn: loading)
        Toggle("Đang tải", isOn: $loading)
    }
}`, frames: [
        { l: [3, 4], s: { u: 'mới tạo' }, n: 'Lần đầu hiện ra, «makeUIView» tạo «UIActivityIndicatorView».' },
        { l: [6, 7, 8], s: { u: 'đang quay' }, n: 'Ngay sau đó «updateUIView» chạy lần đầu với «isOn = true».' },
        { l: [16], s: { u: 'đang quay', t: 1 }, n: 'Người dùng tắt công tắc.' },
        { l: [6, 7, 8], s: { u: 'dừng', t: 1 }, n: 'Chỉ «updateUIView» chạy lại, trên chính UIView cũ. Bạn đừng tạo View mới ở đây.' }] }] },
    { t: 'Nhận sự kiện từ UIKit qua Coordinator', s: 'Coordinator', g: 'm', d: [`
Dữ liệu từ SwiftUI đi xuống UIKit qua «updateUIView». Còn khi có chuyện xảy ra ở phía UIKit, nó báo qua **delegate**, mà delegate thì phải là một class. **Coordinator** chính là class đó, nhận tin từ UIKit rồi ghi vào binding.`, ui`
struct SearchField: UIViewRepresentable {
    @Binding var text: String

    func makeCoordinator() -> Coordinator { Coordinator(self) }

    func makeUIView(context: Context) -> UISearchBar {
        let bar = UISearchBar()
        bar.placeholder = "Tên phim"
        bar.delegate = context.coordinator
        return bar
    }
    func updateUIView(_ bar: UISearchBar, context: Context) {
        context.coordinator.parent = self
        if bar.text != text { bar.text = text }
    }

    class Coordinator: NSObject, UISearchBarDelegate {
        var parent: SearchField
        init(_ parent: SearchField) { self.parent = parent }
        func searchBar(_ bar: UISearchBar,
                       textDidChange value: String) {
            parent.text = value
        }
    }
}

struct ContentView: View {
    @State private var text = "Đảo"
    var body: some View {
        VStack {
            SearchField(text: $text)
            Text("Đang tìm: \(text)")
        }
    }
}`, `
! Bạn nhìn kỹ dòng «if bar.text != text». Nếu thiếu nó, hai bên cứ đẩy giá trị qua lại cho nhau, và con trỏ nhảy lung tung trong lúc người dùng đang gõ.

Ví dụ này chỉ để bạn hiểu cách làm. Trong app thật thì nên dùng «.searchable» có sẵn.`] },
    { t: 'Đặt SwiftUI vào app UIKit cũ', s: 'SwiftUI trong UIKit', g: 'm', d: [`
Theo chiều ngược lại, bạn dùng **UIHostingController**, một view controller chứa View của SwiftUI. Phần lớn công ty chuyển sang SwiftUI bằng cách này: màn hình **mới** viết bằng SwiftUI, còn màn hình cũ để yên cho tới khi có lý do phải sửa.`, ui({ shot: 0 })`
struct TicketScreen: View {
    var body: some View { Text("Vé của tôi") }
}

class OldScreen: UIViewController {
    func openTickets() {
        let screen = UIHostingController(
            rootView: TicketScreen())
        navigationController?.pushViewController(
            screen, animated: true)
    }
}`, `
Trong các bảng cũ, bạn dùng «UIHostingConfiguration» để viết từng ô bằng SwiftUI.

Trước khi bọc một thứ gì, bạn xem SwiftUI đã có chưa. Bản đồ, chọn ảnh, chia sẻ đều có từ lâu, còn «WebView» thì có từ iOS 26.`, apple('documentation/swiftui/uiviewrepresentable', 'UIViewRepresentable', 'documentation/swiftui/uikit-integration', 'UIKit integration')],
      v: ['decide', { title: 'Có cần UIKit không?', nodes: {
        start: { q: 'App của bạn đã viết bằng UIKit từ trước?', y: 'old', n: 'has' },
        old: { q: 'Màn hình sắp làm là màn mới?', y: 'host', n: 'keep' },
        has: { q: 'SwiftUI đã có sẵn thứ bạn cần?', y: 'pure', n: 'wrap' },
        host: { r: 'UIHostingController', d: 'Viết màn mới bằng SwiftUI rồi đặt vào app cũ.' },
        keep: { r: 'Để nguyên UIKit', d: 'Màn cũ đang chạy tốt thì chưa cần đổi.' },
        pure: { r: 'SwiftUI', d: 'Không cần bọc gì.' },
        wrap: { r: 'UIViewRepresentable', d: 'Chỉ bọc đúng một View, phần còn lại vẫn viết bằng SwiftUI.' } } }] }],
  quiz: [
    { q: 'Bạn nên làm gì trong «updateUIView»?', a: ['Tạo UIView mới', 'Đưa dữ liệu mới vào UIView đang có'], c: 1, w: 'UIView chỉ được tạo một lần, trong «makeUIView».' },
    { q: 'Coordinator để làm gì?', a: ['Nhận delegate của UIKit rồi báo về SwiftUI', 'Sắp xếp bố cục'], c: 0, w: 'Delegate của UIKit phải là class, mà View của SwiftUI lại là struct.' },
    { q: 'Bạn đưa một màn SwiftUI vào app UIKit cũ bằng gì?', a: ['«UIViewRepresentable»', '«UIHostingController»'], c: 1, w: '«UIViewRepresentable» thì dùng cho chiều ngược lại, đưa UIKit vào SwiftUI.' },
    { q: 'Mỗi lần gõ một chữ, View bọc UIKit lại chớp và mất con trỏ. Bạn nghi điều gì trước?', a: ['«makeUIView» chậm', 'Đang tạo UIView mới trong «updateUIView»', 'Thiếu «@State»'], c: 1, w: '«updateUIView» chạy mỗi khi dữ liệu đổi, nên ở đó bạn chỉ sửa UIView đang có chứ đừng tạo cái mới.' }]
},
{
  id: 'kiem-thu', name: 'Preview và kiểm thử', sum: 'Xem nhiều trạng thái cùng lúc, và kiểm tra phần xử lý bằng test.',
  steps: [
    { t: 'Xem nhiều trạng thái cùng lúc với #Preview', s: '#Preview', g: 'm', d: [`
**#Preview** cho bạn thấy View ngay trong Xcode. Với một View, bạn nên viết vài cái: lúc có dữ liệu, lúc trống, lúc chữ to, lúc nền tối. Như vậy nhanh hơn nhiều so với chạy app rồi bấm tới đúng chỗ.`, ui({ shot: 0 })`
struct SeatToggle: View {
    @Binding var isTaken: Bool
    var body: some View {
        Toggle("Ghế A2", isOn: $isTaken)
    }
}

#Preview("Bấm thử được") {
    @Previewable @State var taken = false
    SeatToggle(isTaken: $taken)
}

#Preview("Chữ rất to") {
    SeatToggle(isTaken: .constant(true))
        .dynamicTypeSize(.accessibility3)
}

#Preview("Nền tối") {
    SeatToggle(isTaken: .constant(true))
        .preferredColorScheme(.dark)
}`, `
Từ Xcode 16, «@Previewable» cho phép đặt «@State» ngay trong preview để thử những View cần binding.

Viết preview dễ hay khó cũng nói lên nhiều điều. Nếu phải dựng cả nửa cái app mới hiện được một View thì View đó đang biết quá nhiều thứ.`],
      v: turns('Ba preview của một View', 'mid', x => ui`
struct SeatToggle: View {
    @Binding var isTaken: Bool
    var body: some View {
        Toggle("Ghế A2", isOn: $isTaken)
    }
}

struct ContentView: View {
    @State private var taken = true
    var body: some View {
        SeatToggle(isTaken: $taken)
            .padding()${x}
    }
}`, [['Thường', '', 'Trường hợp hay gặp.'], ['Chữ rất to', '\n            .dynamicTypeSize(.accessibility3)', 'Vẫn đọc được, không bị cắt.'], ['Nền tối', '\n            .preferredColorScheme(.dark)', 'Màu tự đổi.']]) },
    { t: 'Tách phần xử lý ra để viết test', s: 'Thử logic', g: 'm', d: [`
Bạn đừng cố viết test cho «body». Nó chỉ tả giao diện, thứ mà mắt nhìn là biết đúng sai và lại hay thay đổi. Quy tắc như “tối đa hai ghế” thì khác, sai mà mắt không thấy, trong khi khách thì mất tiền.

Vì vậy bạn đưa các quy tắc vào model, rồi kiểm tra model như mọi đoạn code Swift khác:`, swift({ run: '1\nfalse\n2' })`
struct SeatPicker {
    let limit: Int
    private(set) var picked: Set<String> = []
    mutating func tap(_ seat: String) -> Bool {
        if picked.remove(seat) != nil { return true }
        guard picked.count < limit else { return false }
        picked.insert(seat)
        return true
    }
}

var picker = SeatPicker(limit: 2)
_ = picker.tap("A1")
print(picker.picked.count)
_ = picker.tap("A2")
print(picker.tap("A3"))
print(picker.picked.count)`, `
Trong dự án thật, bạn viết test bằng **Swift Testing**, với «@Test» và «#expect(picker.tap("A3") == false)».`],
      v: ['sorter', { title: 'Thử bằng gì?', ask: 'Có nên viết test tự động cho phần này không?', yes: 'Viết test', no: 'Xem bằng Preview', items: [
        { txt: 'Không cho chọn quá 2 ghế', yes: true, why: 'Đây là quy tắc nên thử được bằng code.' },
        { txt: 'Nút có đủ khoảng đệm không', yes: false, why: 'Cái này nhìn là biết, và lại hay đổi.' },
        { txt: 'Tổng tiền khi có mã giảm giá', yes: true, why: 'Sai là mất tiền.' },
        { txt: 'Chữ rất to có bị cắt không', yes: false, why: 'Chỉ cần một preview với cỡ chữ to là thấy ngay.' }] }] },
    { t: 'Test cả app như người dùng bấm thật', s: 'UI test', g: 'm', d: [`
**UI test** mở app thật rồi bấm như một người dùng. Loại test này chậm và dễ hỏng, nên bạn chỉ viết cho vài luồng quan trọng nhất, như đặt vé từ đầu tới cuối.

Bạn đặt «.accessibilityIdentifier» để test tìm được nút, kể cả khi chữ trên nút thay đổi.`, ui({ shot: 0 })`
struct ContentView: View {
    @State private var done = false
    var body: some View {
        Button(done ? "Đã giữ" : "Giữ vé") { done = true }
            .accessibilityIdentifier("giu-ve")
    }
}`, swift({ solo: 1, skip: 'cần Xcode và một dự án có phần UI Testing', title: 'Trong phần UI Tests' })`
import XCTest

final class BookingUITests: XCTestCase {
    @MainActor func testHold() {
        let app = XCUIApplication()
        app.launch()
        app.buttons["giu-ve"].tap()
        XCTAssert(app.buttons["Đã giữ"].exists)
    }
}`, `
Mã này không ai nghe thấy, kể cả người dùng VoiceOver. Đừng nhầm nó với «.accessibilityLabel», là lời đọc dành cho người dùng.`, apple('documentation/swiftui/previews-in-xcode', 'Previews in Xcode', 'documentation/testing', 'Swift Testing')],
      v: ['tabs', { title: 'Ba tầng kiểm tra', tabs: [
        { name: 'Test logic', s: { k: 0 }, n: 'Rất nhanh, viết nhiều.' },
        { name: 'Preview', s: { k: 1 }, n: 'Bạn nhìn bằng mắt từng trạng thái, sửa tới đâu thấy tới đó.' },
        { name: 'UI test', s: { k: 2 }, n: 'Loại này chậm nên viết ít, chỉ cho những luồng quan trọng.' }] }] }],
  quiz: [
    { q: 'Trong preview, bạn cần một binding thật để bấm thử. Dùng gì?', a: ['«@Previewable @State»', '«@Binding»', '«let»'], c: 0, w: 'Còn «.constant(true)» thì giá trị đứng yên, bấm không đổi được.' },
    { q: 'Quy tắc “tối đa 2 ghế” nên nằm ở đâu để dễ thử?', a: ['Trong «body»', 'Trong một struct hoặc class riêng'], c: 1, w: 'Khi đó bạn kiểm tra được nó mà không cần mở màn hình nào.' },
    { q: 'Vì sao không viết UI test cho mọi thứ?', a: ['Chậm và dễ gãy', 'Xcode không cho'], c: 0, w: 'Vì vậy bạn chỉ viết cho vài luồng quan trọng nhất.' },
    { q: 'Hàm tính giảm giá đang nằm trong «body» của màn thanh toán. Muốn viết test cho nó thì phải làm gì trước?', a: ['Viết UI test bấm qua hết các màn', 'Chuyển hàm đó sang một struct riêng', 'Thêm «#Preview»'], c: 1, w: 'Khi đã ra khỏi View, bạn thử được cả trăm trường hợp trong chưa đầy một giây.' }]
},
{
  id: 'du-an', name: 'Làm app rạp phim', sum: 'Ghép mọi thứ đã học thành một app nhỏ, chạy được từ đầu tới cuối.',
  steps: [
    { t: 'App gồm những màn hình nào', s: 'Sơ đồ app', g: 'k', d: [`
App của ta có hai tab: xem phim và vé của tôi. Từ một phim, người dùng đi vào chi tiết, mở sheet chọn ghế, giữ vé, rồi thấy vé xuất hiện ở tab bên kia.

- Một class «Box» giữ các vé và được đặt trong environment.
- Mỗi màn hình là một View nhỏ, chỉ nhận những gì nó cần.

Trước khi viết màn hình nào, bạn hãy trả lời cho từng dữ liệu: **ai sở hữu, ai sửa, ai chỉ đọc**. Trả lời xong thì chọn «@State», «@Binding», «let» hay environment gần như là tự động.

Ba bước sau là ba phần của **cùng một tệp**, và bước cuối có bản đầy đủ để bạn sao chép.`] },
    { t: 'Dữ liệu và màn danh sách phim', s: 'Dữ liệu, danh sách', g: 'm', d: [`
«Box» không biết gì về giao diện, còn màn danh sách không biết gì về vé. Nhờ tách như vậy, ở bước sau bạn thêm màn hình mới mà không phải quay lại sửa hai phần này.`, ui({ crop: 'top' })`
struct Ticket: Identifiable {
    let id = UUID()
    let movie: Movie
    let seats: [String]
    var price: Int { movie.price * seats.count }
}

@Observable
class Box {
    var tickets: [Ticket] = []
    func hold(_ movie: Movie, seats: Set<String>) {
        tickets.append(
            Ticket(movie: movie, seats: seats.sorted()))
    }
}

struct MovieGrid: View {
    var body: some View {
        ScrollView {
            LazyVGrid(columns: [
                GridItem(.adaptive(minimum: 150), spacing: 16)
            ], spacing: 16) {
                ForEach(Movie.all) { movie in
                    NavigationLink(value: movie) {
                        VStack(alignment: .leading) {
                            Poster(movie: movie)
                            Text(movie.title).font(.headline)
                        }
                    }
                    .buttonStyle(.plain)
                }
            }
            .padding()
        }
        .navigationTitle("Đang chiếu")
    }
}

struct ContentView: View {
    @State private var box = Box()
    var body: some View {
        NavigationStack { MovieGrid() }
            .environment(box)
    }
}`], crop: 'top' },
    { t: 'Màn chọn ghế', s: 'Chọn ghế', g: 'm', d: [`
Những ghế đang chọn là «@State» của riêng sheet này. Chỉ khi khách bấm Giữ vé thì chúng mới được ghi vào «Box», rồi sheet tự đóng bằng «dismiss».

Nếu khách chọn ba ghế rồi vuốt đóng, coi như chưa có gì xảy ra: state mất cùng với sheet, còn «Box» không hề bị đụng tới. Đó cũng đúng là điều khách mong đợi.`, ui({ crop: 'full' })`
struct SeatSheet: View {
    let movie: Movie
    let onHold: (Set<String>) -> Void
    @Environment(\.dismiss) private var dismiss
    @State private var picked: Set<String> = ["B2", "B3"]
    private let columns = Array(
        repeating: GridItem(.flexible()), count: 5)
    private let seats = ["A", "B", "C", "D"].flatMap { row in
        (1...5).map { "\(row)\($0)" }
    }

    var body: some View {
        NavigationStack {
            LazyVGrid(columns: columns, spacing: 12) {
                ForEach(seats, id: \.self) { seat in
                    let on = picked.contains(seat)
                    Button(seat) {
                        if on { picked.remove(seat) }
                        else { picked.insert(seat) }
                    }
                    .frame(maxWidth: .infinity, minHeight: 44)
                    .background(on ? .indigo : .gray.opacity(0.2),
                                in: .rect(cornerRadius: 10))
                    .foregroundStyle(on ? .white : .primary)
                    .accessibilityAddTraits(on ? .isSelected : [])
                }
            }
            .padding()
            .navigationTitle(movie.title)
            .navigationBarTitleDisplayMode(.inline)
            .toolbar {
                ToolbarItem(placement: .cancellationAction) {
                    Button("Đóng", systemImage: "xmark") {
                        dismiss()
                    }
                }
                ToolbarItem(placement: .confirmationAction) {
                    Button("Giữ vé", systemImage: "checkmark") {
                        onHold(picked)
                        dismiss()
                    }
                    .disabled(picked.isEmpty)
                }
            }
        }
        .presentationDetents([.medium])
    }
}

struct ContentView: View {
    @State private var open = true
    var body: some View {
        Button("Chọn ghế") { open = true }
            .sheet(isPresented: $open) {
                SeatSheet(movie: Movie.all[2]) { print($0) }
            }
    }
}`], crop: 'full' },
    { t: 'Ghép các màn hình thành app', s: 'Bản đầy đủ', g: 'm', d: [`
Đây là bản hoàn chỉnh, bạn dán đè lên «ContentView.swift» là chạy được. Hãy thử giữ một vé rồi sang tab Vé, sau đó đọc lại code và chỉ ra từng phần đã học nằm ở đâu.`, ui({ crop: 'full', title: 'ContentView.swift' })`
struct Ticket: Identifiable {
    let id = UUID()
    let movie: Movie
    let seats: [String]
    var price: Int { movie.price * seats.count }
}

@Observable
class Box {
    var tickets = [
        Ticket(movie: Movie.all[1], seats: ["A2", "A3"])
    ]
}

struct MovieDetail: View {
    @Environment(Box.self) private var box
    @State private var choosing = false
    @State private var seat = "A1"
    let movie: Movie
    var body: some View {
        VStack(spacing: 16) {
            Poster(movie: movie).frame(width: 200)
            Text("\(movie.genre), \(movie.minutes) phút")
                .foregroundStyle(.secondary)
            Button("Chọn ghế") { choosing = true }
                .buttonStyle(.borderedProminent)
        }
        .navigationTitle(movie.title)
        .sheet(isPresented: $choosing) {
            Form {
                Picker("Ghế", selection: $seat) {
                    ForEach(["A1", "A2", "B1", "B2"], id: \.self) {
                        Text($0)
                    }
                }
                Button("Giữ vé") {
                    box.tickets.append(
                        Ticket(movie: movie, seats: [seat]))
                    choosing = false
                }
            }
            .presentationDetents([.medium])
        }
    }
}

struct TicketList: View {
    @Environment(Box.self) private var box
    private var total: Int {
        box.tickets.reduce(0) { $0 + $1.price }
    }
    var body: some View {
        List {
            ForEach(box.tickets) { ticket in
                LabeledContent {
                    Text("\(ticket.price).000đ")
                } label: {
                    Text(ticket.movie.title)
                    Text(ticket.seats.joined(separator: ", "))
                }
            }
            .onDelete { box.tickets.remove(atOffsets: $0) }
            if !box.tickets.isEmpty {
                LabeledContent("Tổng", value: "\(total).000đ")
                    .bold()
            }
        }
        .overlay {
            if box.tickets.isEmpty {
                ContentUnavailableView("Chưa có vé",
                                       systemImage: "ticket")
            }
        }
        .navigationTitle("Vé của tôi")
    }
}

struct ContentView: View {
    @State private var box = Box()
    @State private var tab = "ve"
    var body: some View {
        TabView(selection: $tab) {
            Tab("Phim", systemImage: "film", value: "phim") {
                NavigationStack {
                    List(Movie.all) { movie in
                        NavigationLink(value: movie) {
                            MovieRow(movie: movie)
                        }
                    }
                    .navigationTitle("Đang chiếu")
                    .navigationDestination(for: Movie.self) {
                        MovieDetail(movie: $0)
                    }
                }
            }
            Tab("Vé", systemImage: "ticket", value: "ve") {
                NavigationStack { TicketList() }
            }
            .badge(box.tickets.count)
        }
        .environment(box)
    }
}`, `
Nếu muốn làm tiếp, bạn có thể thêm ô tìm phim, cho áp phích phóng to vào màn chi tiết, hoặc lưu vé bằng SwiftData.`], crop: 'full' }],
  quiz: [
    { q: 'Vì sao ghế đang chọn không nằm trong «Box»?', a: ['Chưa giữ vé thì chỉ màn đó quan tâm', '«Box» không chứa được'], c: 0, w: 'State nên nằm ở nơi thấp nhất mà vẫn đủ dùng.' },
    { q: 'Giữ vé ở tab Phim thì tab Vé tự cập nhật. Nhờ đâu?', a: ['Gọi hàm tải lại', 'Cả hai đọc cùng một «Box» trong environment'], c: 1, w: 'Dữ liệu chỉ có một nguồn, và cả hai nơi cùng đọc từ đó.' },
    { q: '«SeatSheet» nhận «onHold» thay vì tự gọi «box.hold(...)». Làm vậy được gì?', a: ['Chạy nhanh hơn', 'Màn chọn ghế không cần biết vé được lưu ở đâu, nên dùng lại và xem trước dễ hơn', 'Bắt buộc phải vậy'], c: 1, w: 'Nó chỉ báo “khách chọn những ghế này”, còn làm gì tiếp là do nơi mở nó quyết định.' }]
},
{
  id: 'tra-cuu', name: 'Tra cứu', sum: 'Bảng tra nhanh, những lỗi thường gặp, và nguồn để đọc thêm.',
  steps: [
    { t: 'Dữ liệu nào thì giữ bằng gì', s: 'Bảng dữ liệu', g: 't', d: [
      table('Viết|Khi nào|Chương', [['«let»', 'Chỉ hiện, cha đưa xuống', 1, 'view-3'], ['«@State»', 'Của riêng View này', 6, 'state-1'], ['«@Binding»', 'Sửa giá trị của nơi khác', 7, 'binding-2'], ['«@Observable»', 'Nhiều View cùng dùng, có logic', 8, 'observable-1'], ['«@Bindable»', 'Cần «$» từ một object nhận vào', 8, 'observable-3'], ['«@Environment»', 'Dùng ở nhiều lớp sâu', 9, 'environment-1'], ['«@FocusState»', 'Con trỏ ở ô nào', 16, 'nhap-lieu-3'], ['«@GestureState»', 'Giá trị chỉ sống trong lúc kéo', 20, 'cu-chi-1'], ['«@Namespace»', 'Nối hai View trong chuyển cảnh', 19, 'chuyen-canh-2']])] },
    { t: 'Muốn làm gì thì dùng gì', s: 'Bảng công cụ', g: 't', d: [
      table('Muốn|Dùng|Chương', [['Xếp dọc, ngang, chồng', '«VStack», «HStack», «ZStack»', 3, 'bo-cuc-1'], ['Nút dài hết màn', '«.frame(maxWidth: .infinity)»', 4, 'khung-1'], ['Nhãn ở góc ảnh', '«.overlay(alignment:)»', 4, 'khung-2'], ['Tải dữ liệu khi mở màn', '«.task»', 11, 'vong-doi-1'], ['Vuốt để xoá', '«.onDelete»', 12, 'danh-sach-3'], ['Về thẳng màn đầu', '«path = []»', 14, 'dieu-huong-3'], ['Tấm trượt nửa màn', '«.presentationDetents»', 15, 'tab-sheet-2'], ['Hạ bàn phím', '«@FocusState» gán «nil»', 16, 'nhap-lieu-3'], ['Màn hình trống', '«ContentUnavailableView»', 17, 'tim-kiem-4'], ['Nút kiểu riêng', '«ButtonStyle»', 22, 'phong-cach-2'], ['Dùng View của UIKit', '«UIViewRepresentable»', 26, 'uikit-1']])] },
    { t: 'Lỗi hay gặp và nguyên nhân', s: 'Lỗi hay gặp', g: 't', d: [table('Hiện tượng|Thường do|Chương', [['«left side of mutating operator isn\'t mutable»', 'Quên «@State»', 6, 'state-1'], ['Cha đổi mà con không đổi', 'Con chép vào «@State»', 6, 'state-4'], ['App dừng: “No Observable object of type…”', 'Quên «.environment(object)»', 9, 'environment-2'], ['State tự mất', 'Đổi nhánh «if» hoặc đổi «.id»', 10, 'danh-tinh-2'], ['Danh sách nhầm dòng', 'Mã là vị trí', 10, 'danh-tinh-4'], ['Link bấm không đi', 'Thiếu «navigationDestination»', 14, 'dieu-huong-2'], ['Ảnh tràn khung', 'Thiếu «.resizable()»', 5, 'chu-anh-3'], ['Không có chuyển động', 'Đổi dữ liệu ngoài «withAnimation»', 18, 'chuyen-dong-3']]), `
Khi gặp “The compiler is unable to type-check this expression in reasonable time”, thường không phải do biểu thức quá khó mà vì có một lỗi nằm đâu đó trong một «body» dài. Bạn tách «body» thành vài View nhỏ thì lỗi thật sẽ hiện ra.`] },
    { t: 'Nguồn chính thức', s: 'Nguồn', g: 't', d: [`
Khoá này viết theo tài liệu của Apple, và mọi đoạn code đều đã được biên dịch với SDK iOS 27.

<ul><li><a href="https://developer.apple.com/documentation/swiftui">SwiftUI</a>: tài liệu đầy đủ</li><li><a href="https://developer.apple.com/documentation/updates/swiftui">SwiftUI updates</a>: có gì mới mỗi năm</li><li><a href="https://developer.apple.com/tutorials/swiftui">SwiftUI Tutorials</a>: bài thực hành của Apple</li><li><a href="https://developer.apple.com/design/human-interface-guidelines">Human Interface Guidelines</a>: thiết kế cho đúng kiểu Apple</li><li><a href="https://developer.apple.com/documentation/ios-ipados-release-notes/ios-ipados-27-release-notes">iOS 27 Release Notes</a></li></ul>

<p>Học tiếp: <a href="../swiftdata/">SwiftData</a> để lưu dữ liệu, <a href="../swift-concurrency/">Swift Concurrency</a> để hiểu kỹ <code>async</code>.</p>`] }],
  quiz: []
});
shotScenes();
