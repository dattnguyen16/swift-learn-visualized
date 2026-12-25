part('App thật',
{
  id: 'tai-du-lieu', name: 'Tải dữ liệu', sum: 'Đang tải, có dữ liệu, trống, lỗi: bốn màn hình cho một lần tải.',
  steps: [
    { t: 'Bốn trạng thái trong một enum', s: 'Bốn trạng thái', g: 'k', d: [`
Ba biến rời «isLoading», «error», «movies» cho phép những tổ hợp vô nghĩa, như vừa đang tải vừa lỗi. Một **enum** thì mỗi lúc chỉ có đúng một trạng thái.

Nhiều app chỉ làm trường hợp vui. Khách đi thang máy mất mạng thì thấy màn trắng. Khi viết «switch» trên enum, trình biên dịch bắt bạn trả lời luôn cả bốn câu hỏi: đang tải thì sao, lỗi thì sao, trống thì sao, có thì sao.`],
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
    { t: 'Để logic ra ngoài View', s: 'Model lo việc tải', g: 'm', d: [`
View chỉ hiện. Class «@Observable» lo tải và giữ trạng thái. «@MainActor» bảo đảm trạng thái chỉ đổi trên luồng của giao diện.

Tách như vậy được hai thứ: thử «load()» bằng code mà không cần mở màn hình, và đổi giao diện mà không đụng tới phần tải.

! Rời màn hình giữa chừng thì việc bị huỷ và ném lỗi huỷ. Đó là lý do có «!Task.isCancelled»: đừng báo “Lỗi mạng” cho người đã đi rồi.`],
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
        { l: [17, 23], s: { v: 'trống', m: '0 phim' }, n: 'Màn hình hiện ra, «.task» gọi «load()».' },
        { l: [8], s: { v: 'trống', m: 'đang chờ' }, n: 'Chờ mạng, ở đây giả làm bằng một giây. Giao diện vẫn bấm được.' },
        { l: [9], s: { v: 'trống', m: '5 phim' }, n: 'Có dữ liệu, gán vào «movies».' },
        { l: [19], s: { v: '5 dòng', m: '5 phim' }, n: '«body» đã đọc «store.movies» nên tự chạy lại.' },
        { l: [11], s: { v: '5 dòng', m: '5 phim' }, n: 'Còn nếu người dùng rời đi giữa chừng, việc bị huỷ: đó không phải lỗi, đừng báo.' }] }] },
    { t: 'Gọi máy chủ thật', s: 'URLSession', g: 'm', d: [`
Ba bước: tải, kiểm tra mã trả lời, đổi JSON thành struct. Hàm này không đụng gì tới giao diện nên thử riêng được.

Bước hay bị quên là bước giữa. Máy chủ trả 404 hay 500 thì với «URLSession» vẫn là **đã nhận được câu trả lời**, nên nó không ném lỗi. Không kiểm tra thì bạn đem trang báo lỗi đi đổi thành JSON, và nhận một lỗi khó hiểu.`,
      ui({ shot: 0 })`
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
<p>Muốn cất lại để xem khi mất mạng thì học tiếp khoá <a href="../swiftdata/">SwiftData từ gốc</a>.</p>`,
      apple('documentation/foundation/urlsession', 'URLSession')],
      v: ['tabs', { title: 'Máy chủ trả lời gì?', tabs: [
        { name: '200, JSON đúng', s: { a: '200', r: 'danh sách' }, n: 'Đổi được thành «[Showtime]».' },
        { name: '404', s: { a: '404', r: 'lỗi', x: 1 }, n: '«URLSession» **không** coi 404 là lỗi. Phải tự kiểm tra mã trả lời.' },
        { name: 'JSON sai dạng', s: { a: '200', r: 'lỗi', x: 1 }, n: '«JSONDecoder» ném lỗi, nói rõ thiếu khoá nào.' },
        { name: 'Mất mạng', s: { a: 'không tới', r: 'lỗi', x: 1 }, n: '«data(from:)» ném «URLError».' }] }] }],
  quiz: [
    { q: 'Vì sao gom trạng thái tải vào một enum?', a: ['Ngắn hơn', 'Không thể có tổ hợp vô nghĩa, và «switch» bắt xử lý đủ'], c: 1, w: 'Quên trường hợp nào trình biên dịch báo ngay.' },
    { q: 'Máy chủ trả 404, «data(from:)» làm gì?', a: ['Ném lỗi', 'Trả về bình thường, bạn phải xem «statusCode»'], c: 1, w: 'Nó chỉ ném khi không nhận được trả lời.' },
    { q: 'Người dùng rời màn hình khi đang tải. Có nên hiện lỗi?', a: ['Có', 'Không, việc bị huỷ là bình thường'], c: 1, w: 'Kiểm tra «Task.isCancelled».' },
    { q: '«times = (try? await fetch(...)) ?? []». Khách mất mạng sẽ thấy gì?', a: ['Thông báo lỗi mạng', 'Màn trống, như thể hôm nay không có suất chiếu', 'App dừng'], c: 1, w: '«try?» biến lỗi thành danh sách rỗng. Khách tưởng rạp nghỉ. App thật phải tách hai trường hợp này.' }]
},
{
  id: 'tro-nang', name: 'Cho mọi người dùng', sum: 'Chữ to, nền tối, VoiceOver và nhiều ngôn ngữ, phần lớn có sẵn.',
  steps: [
    { t: 'Chữ to gấp ba', s: 'Chữ to', g: 'v', d: [`
Chữ nhỏ với người lớn tuổi, với người vừa tháo kính, hay ai đang đi ngoài nắng thì đều khó đọc. Chỉnh cỡ chữ là chuyện thường, không phải trường hợp hiếm.

Người dùng có thể đặt chữ to gấp ba. Cỡ chữ có tên thì tự lớn, việc của bạn là **để bố cục chịu được**: đừng đặt chiều cao cứng, và xếp dọc khi hết chỗ.

Mẹo: trong Xcode, nút Variants dưới khung Preview hiện mọi cỡ chữ cùng lúc. Liếc qua là thấy cỡ nào bị vỡ.`],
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
    { t: 'VoiceOver đọc gì', s: 'VoiceOver', g: 'm', d: [`
**VoiceOver** đọc màn hình cho người khiếm thị. View có sẵn thì tự có lời đọc. Bạn chỉ cần sửa ba chỗ:

Lời đọc phải nói **ý nghĩa**, không tả hình: “Thích”, không phải “hình trái tim”. Cũng đừng thêm chữ “nút”, vì VoiceOver tự đọc phần đó.

- Hình không có chữ: thêm «.accessibilityLabel».
- Nhiều mẩu rời: gộp bằng «.accessibilityElement(children: .combine)».
- Hình trang trí: «.accessibilityHidden(true)».`,
      ui({ shot: 0 })`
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
}`],
      v: ['tabs', { title: 'Vuốt qua một dòng phim', tabs: [
        { name: 'Chưa sửa', s: { r: ['sparkles', 'Trạm Cuối', '98 phút', 'heart, nút'], x: 1 }, n: 'Bốn lần vuốt, và lời đọc của biểu tượng chẳng nói lên điều gì.' },
        { name: 'Đã sửa', s: { r: ['Trạm Cuối, 98 phút', 'Thích, nút'], x: 0 }, n: 'Hai lần vuốt, câu nào cũng có nghĩa.' }] }] },
    { t: 'Nền tối và tương phản', s: 'Nền tối', g: 'm', d: [`
Dùng màu theo vai trò thì nền tối đúng ngay. Hỏng thường do **một nửa** màu bị ghi cứng: chữ «.black» trên nền tự đổi.

Đừng chỉ dùng màu để phân biệt. Ghế trống xanh, ghế bán đỏ thì người mù màu thấy như nhau: thêm hình hoặc chữ.

Cách tự kiểm tra: chụp màn hình rồi chuyển sang đen trắng. Vẫn phân biệt được ghế trống và ghế đã bán thì ổn.`],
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
    { t: 'Nhiều ngôn ngữ', s: 'Bản dịch', g: 'm', d: [`
Chữ viết thẳng trong «Text("…")» **đã sẵn sàng để dịch**. Thêm tệp **String Catalog** (File → New → String Catalog), Xcode tự gom mọi câu vào đó cho bạn dịch.

- Chữ nằm trong biến kiểu «String» thì không được dịch. Dùng «LocalizedStringResource» nếu cần.
- Số, tiền, ngày: dùng «format:», mỗi nước một cách viết.
- «.leading», «.trailing» tự đảo chiều cho tiếng Ả Rập, còn «.left», «.right» thì không.

! Đừng ghép câu từ nhiều mảnh, như «Text("Còn") + Text("3") + Text("ghế")». Ngôn ngữ khác đặt số ở chỗ khác. Viết trọn «Text("Còn \\(count) ghế")» thì người dịch đổi được thứ tự.`,
      apple('documentation/swiftui/view-accessibility', 'Accessibility', 'documentation/xcode/localization', 'Localization')],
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
    { q: 'Nút chỉ có biểu tượng thùng rác, cần thêm gì?', a: ['«.accessibilityLabel("Xoá vé")»', '«.font(.title)»', 'Không cần gì'], c: 0, w: 'Nếu không, VoiceOver chỉ đọc tên biểu tượng.' },
    { q: 'Vì sao không nên «.frame(height: 44)» cho một dòng chữ?', a: ['Xấu', 'Chữ to thì bị cắt'], c: 1, w: 'Dùng «minHeight» để nó còn lớn được.' },
    { q: 'Ghế trống và ghế đã bán chỉ khác màu. Vấn đề là gì?', a: ['Người mù màu không phân biệt được', 'Không có vấn đề'], c: 0, w: 'Thêm một dấu hiệu khác: gạch chéo, biểu tượng, chữ.' },
    { q: 'Màn hình trông đẹp ở máy bạn. Kiểm tra thêm ba thứ nào trước khi phát hành?', a: ['Chữ rất to, nền tối, và bật VoiceOver đi qua một lượt', 'Ba màu nhấn khác nhau', 'Ba phiên bản Xcode'], c: 0, w: 'Ba thứ này bắt được phần lớn lỗi khiến người dùng thật không dùng được app.' }]
},
{
  id: 'hieu-nang', name: 'Chạy cho mượt', sum: 'body nào chạy lại, vì sao, và cách làm nó ít việc đi.',
  steps: [
    { t: 'Đọc ở đâu, chạy lại ở đó', s: 'Phạm vi chạy lại', g: 'c', d: [`
State đổi thì «body» của **View đọc nó** chạy lại. Vì vậy càng đọc ở sâu, càng ít việc.

Chạy lại «body» **không đồng nghĩa với vẽ lại**. Nó chỉ tạo mô tả mới để so. Việc đó rẻ, nên đáng lo không phải là “chạy lại”, mà là chạy lại **quá nhiều lần** hoặc **mỗi lần quá lâu**.

Cách chữa thường gặp nhất: **tách phần hay đổi thành một View nhỏ riêng**.`],
      v: ['tabs', { title: 'Đồng hồ đếm ngược giữ vé', tabs: [
        { name: 'Đọc ở màn lớn', s: { on: [1, 1, 1, 1] }, n: 'Mỗi giây, «body» của cả màn hình chạy lại, tạo lại mô tả của mọi phần bên trong.' },
        { name: 'Tách riêng', s: { on: [0, 1, 0, 0] }, n: '«CountdownLabel» tự đọc thời gian. Mỗi giây chỉ một nhãn nhỏ chạy lại.' }] }] },
    { t: 'Xem vì sao nó chạy lại', s: '_printChanges', g: 'm', d: [`
Đặt dòng này vào đầu «body» khi gỡ lỗi. Nó in ra tên thứ đã làm «body» chạy lại:`,
      ui({ shot: 0 })`
struct ContentView: View {
    @State private var seats = 2
    var body: some View {
        let _ = Self._printChanges()
        Stepper("Ghế: \(seats)", value: $seats, in: 1...8)
    }
}`, `
Thấy «_seats changed» là do state đó, «@self changed» là do cha đưa vào giá trị khác.

! Đây là công cụ nội bộ của Apple để gỡ lỗi, có gạch dưới ở đầu tên. Xoá trước khi phát hành.

Đo cho chắc thì dùng **Instruments**: Product → Profile → mẫu **SwiftUI**. Nó chỉ ra «body» nào chạy lâu, chạy nhiều, và nguyên nhân.

Cảm giác của bạn hay sai: chỗ bạn nghi thường không phải chỗ chậm. Và phải đo trên **máy thật**, bản Release, vì máy giả lập dùng chip của máy Mac.`],
      v: ['sorter', { title: 'body có chạy lại không?', ask: 'Bấm nút làm seats đổi. View này chạy lại body?', yes: 'Chạy lại', no: 'Không', items: [
        { txt: 'View khai báo «@State seats» và hiện nó trong «Text»', yes: true, why: 'Nó đọc «seats».' },
        { txt: 'View con nhận «let title: String», chữ không đổi', yes: false, why: 'Đầu vào như cũ nên SwiftUI bỏ qua.' },
        { txt: 'View con nhận «let seats: Int»', yes: true, why: 'Đầu vào đổi.' },
        { txt: 'View khác đọc «cart.note» của cùng class «@Observable»', yes: false, why: 'Chỉ thuộc tính nào được đọc mới tính.' }] }] },
    { t: 'Thói quen giữ app mượt', s: 'Thói quen tốt', g: 't', d: [
      table('Chậm|Mượt', [['Sắp xếp, lọc mảng lớn trong «body»', 'Tính sẵn khi dữ liệu đổi, rồi cất lại'], ['«DateFormatter()» mới trong mỗi dòng', '«Text(date, format:)»'], ['«VStack» 1000 dòng trong «ScrollView»', '«List» hoặc «LazyVStack»'], ['Ảnh 12 MP hiện trong ô 60 điểm', 'Thu nhỏ trước khi hiện'], ['«.id(UUID())» để “ép vẽ lại”', 'Sửa cho dữ liệu đúng nguồn'], ['Bọc mọi thứ trong «AnyView»', '«@ViewBuilder» hoặc «Group»']]), `
Đo trước, sửa sau. Đa số app chậm vì **một** chỗ tính nặng trong «body», không phải vì có quá nhiều View.`,
      apple('documentation/xcode/understanding-and-improving-swiftui-performance', 'Understanding and improving SwiftUI performance')],
      v: ['timeline', { title: 'Một khung hình có 16,7 mili giây', unit: 'ms', modes: [
        { name: 'body nhẹ', note: 'Mỗi khung hình xong sớm. Màn 60 khung hình một giây chạy mượt.', lanes: [{ n: 'Khung 1', segs: [[0, 4, 'body', 'run'], [4, 3, 'vẽ', 'other']] }, { n: 'Khung 2', segs: [[16.7, 4, 'body', 'run'], [20.7, 3, 'vẽ', 'other']] }] },
        { name: 'body nặng', note: 'Sắp xếp mảng lớn ngay trong «body» làm lỡ một khung hình: người dùng thấy khựng.', lanes: [{ n: 'Khung 1', segs: [[0, 22, 'sắp xếp trong body', 'block'], [22, 3, 'vẽ', 'other']] }, { n: 'Khung 2', segs: [[16.7, 5.3, 'lỡ', 'wait'], [25, 4, 'body', 'run']] }] }] }] }],
  quiz: [
    { q: 'Đồng hồ đếm từng giây làm cả màn hình chạy lại. Sửa thế nào?', a: ['Tách nhãn đồng hồ thành View riêng tự đọc thời gian', 'Đếm hai giây một lần', 'Dùng «AnyView»'], c: 0, w: 'Đọc ở đâu thì chạy lại ở đó.' },
    { q: 'Muốn biết «body» chạy lại vì cái gì?', a: ['Đoán', '«Self._printChanges()» hoặc Instruments'], c: 1, w: 'Một cái in tên thứ đã đổi, một cái đo thời gian.' },
    { q: 'Vì sao tránh «.id(UUID())»?', a: ['Mỗi lần vẽ là một View mới, mất state và dựng lại hết', 'Vì UUID dài'], c: 0, w: 'Danh tính đổi thì mọi thứ làm lại từ đầu.' },
    { q: 'Danh sách cuộn bị khựng. Việc đầu tiên nên làm?', a: ['Đổi hết sang UIKit', 'Đo bằng Instruments xem «body» nào lâu', 'Bọc mọi View trong «AnyView»'], c: 1, w: 'Thủ phạm thường là một chỗ duy nhất, như sắp xếp mảng hay ảnh quá lớn. Tìm ra rồi mới sửa.' }]
},
{
  id: 'uikit', name: 'Dùng chung với UIKit', sum: 'Mượn một View cũ của UIKit, và đặt SwiftUI vào app cũ.',
  steps: [
    { t: 'Bọc một UIView', s: 'Bọc UIView', g: 'm', d: [`
SwiftUI ra đời sau UIKit 11 năm. Vẫn còn những thứ chỉ có bên kia, hoặc công ty bạn có sẵn một View UIKit chạy tốt từ lâu. Không cần viết lại, chỉ cần **bọc**.

Một số thứ chỉ có trong UIKit. **UIViewRepresentable** bọc nó lại: «makeUIView» tạo **một lần**, «updateUIView» chạy mỗi khi dữ liệu SwiftUI đổi.`],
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
        { l: [3, 4], s: { u: 'mới tạo' }, n: 'Lần đầu hiện ra: tạo «UIActivityIndicatorView».' },
        { l: [6, 7, 8], s: { u: 'đang quay' }, n: 'Ngay sau đó «updateUIView» chạy lần đầu với «isOn = true».' },
        { l: [16], s: { u: 'đang quay', t: 1 }, n: 'Người dùng tắt công tắc.' },
        { l: [6, 7, 8], s: { u: 'dừng', t: 1 }, n: 'Chỉ «updateUIView» chạy lại, trên chính UIView cũ. Đừng tạo View mới ở đây.' }] }] },
    { t: 'Chiều về: Coordinator', s: 'Coordinator', g: 'm', d: [`
UIKit báo chuyện xảy ra qua **delegate**, mà delegate phải là class. **Coordinator** là class đó: nhận tin từ UIKit rồi ghi vào binding.

Hai chiều dùng hai con đường: SwiftUI đổi thì đi xuống qua «updateUIView», UIKit đổi thì đi lên qua Coordinator.

! Để ý dòng «if bar.text != text». Thiếu nó thì hai bên đẩy qua đẩy lại, và con trỏ nhảy lung tung lúc đang gõ.`,
      ui`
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
Ví dụ này để hiểu cách làm. Trong app thật hãy dùng «.searchable» đã có sẵn.`] },
    { t: 'SwiftUI trong app cũ', s: 'SwiftUI trong UIKit', g: 'm', d: [`
Chiều ngược lại dùng **UIHostingController**: một view controller chứa View SwiftUI. Nhờ vậy app cũ đổi dần từng màn, không phải viết lại hết.

Đây là cách phần lớn công ty chuyển sang SwiftUI: màn **mới** viết bằng SwiftUI, màn cũ để yên cho tới khi có lý do phải sửa.`,
      ui({ shot: 0 })`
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
Trong bảng cũ thì dùng «UIHostingConfiguration» để viết ô bằng SwiftUI.

Trước khi bọc, xem SwiftUI đã có chưa: iOS 26 đã có «WebView», các bản trước đó đã có bản đồ, chọn ảnh, chia sẻ.`,
      apple('documentation/swiftui/uiviewrepresentable', 'UIViewRepresentable', 'documentation/swiftui/uikit-integration', 'UIKit integration')],
      v: ['decide', { title: 'Có cần UIKit không?', nodes: {
        start: { q: 'App của bạn viết bằng UIKit từ trước?', y: 'old', n: 'has' },
        old: { q: 'Màn sắp làm là màn mới?', y: 'host', n: 'keep' },
        has: { q: 'SwiftUI đã có sẵn thứ bạn cần?', y: 'pure', n: 'wrap' },
        host: { r: 'UIHostingController', d: 'Viết màn mới bằng SwiftUI, đặt vào app cũ.' },
        keep: { r: 'Để nguyên UIKit', d: 'Đang chạy tốt thì chưa cần đổi.' },
        pure: { r: 'SwiftUI', d: 'Không cần bọc gì.' },
        wrap: { r: 'UIViewRepresentable', d: 'Bọc đúng một View, phần còn lại vẫn SwiftUI.' } } }] }],
  quiz: [
    { q: 'Trong «updateUIView» nên làm gì?', a: ['Tạo UIView mới', 'Đưa dữ liệu mới vào UIView đang có'], c: 1, w: 'Tạo chỉ một lần, ở «makeUIView».' },
    { q: 'Coordinator để làm gì?', a: ['Nhận delegate của UIKit rồi báo về SwiftUI', 'Sắp xếp bố cục'], c: 0, w: 'Struct không làm delegate được, nên cần một class.' },
    { q: 'Đưa một màn SwiftUI vào app UIKit cũ bằng gì?', a: ['«UIViewRepresentable»', '«UIHostingController»'], c: 1, w: 'Hai chiều, hai công cụ.' },
    { q: 'Mỗi lần gõ một chữ, View bọc UIKit bị chớp và mất con trỏ. Nghi gì trước?', a: ['«makeUIView» chậm', 'Đang tạo UIView mới trong «updateUIView»', 'Thiếu «@State»'], c: 1, w: '«updateUIView» chạy mỗi lần dữ liệu đổi. Chỉ sửa UIView đang có, đừng tạo cái mới.' }]
},
{
  id: 'kiem-thu', name: 'Preview và kiểm thử', sum: 'Xem nhiều trạng thái cùng lúc, và thử phần logic bằng test.',
  steps: [
    { t: 'Preview là công cụ chính', s: '#Preview', g: 'm', d: [`
**#Preview** hiện View ngay trong Xcode. Viết nhiều cái cho một View: có dữ liệu, trống, chữ to, nền tối. Cách này rẻ hơn chạy app rồi bấm tới đúng chỗ.

Viết được preview dễ dàng còn là một dấu hiệu tốt: View đó chỉ cần vài giá trị đơn giản để hiện ra. Preview nào phải dựng cả nửa cái app mới chạy thì View đó đang biết quá nhiều.`,
      ui({ shot: 0 })`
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
«@Previewable» (Xcode 16) cho đặt «@State» ngay trong preview, để thử View cần binding.`],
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
    { t: 'Tách logic ra để thử', s: 'Thử logic', g: 'm', d: [`
Đừng cố thử «body». Đưa quy tắc vào model, rồi thử model như thử mọi code Swift khác.

Vì sao không thử «body»? Nó chỉ tả giao diện, thứ mắt nhìn là biết và hay đổi. Còn “tối đa hai ghế” mà sai thì mắt không thấy, nhưng khách thì mất tiền.`,
      swift({ run: '1\nfalse\n2' })`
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
Trong dự án, viết bằng **Swift Testing**: «@Test» và «#expect(picker.tap("A3") == false)».`],
      v: ['sorter', { title: 'Thử bằng gì?', ask: 'Nên viết test tự động cho cái này?', yes: 'Viết test', no: 'Xem bằng Preview', items: [
        { txt: 'Không cho chọn quá 2 ghế', yes: true, why: 'Là quy tắc, thử được bằng code.' },
        { txt: 'Nút có đủ khoảng đệm không', yes: false, why: 'Nhìn là biết, và hay đổi.' },
        { txt: 'Tổng tiền khi có mã giảm giá', yes: true, why: 'Sai là mất tiền.' },
        { txt: 'Chữ rất to có bị cắt không', yes: false, why: 'Một preview với cỡ chữ to là thấy ngay.' }] }] },
    { t: 'Bấm thử cả app', s: 'UI test', g: 'm', d: [`
**UI test** mở app thật và bấm như người dùng. Chậm và dễ gãy, nên chỉ viết cho vài đường đi quan trọng nhất, như đặt vé từ đầu tới cuối.

Đặt «.accessibilityIdentifier» để test tìm được nút dù chữ trên nút đổi.

Chữ này không ai nghe thấy, kể cả VoiceOver. Đừng nhầm với «.accessibilityLabel» là lời đọc cho người dùng.`,
      ui({ shot: 0 })`
struct ContentView: View {
    @State private var done = false
    var body: some View {
        Button(done ? "Đã giữ" : "Giữ vé") { done = true }
            .accessibilityIdentifier("giu-ve")
    }
}`,
      swift({ solo: 1, skip: 'cần Xcode và một dự án có phần UI Testing', title: 'Trong phần UI Tests' })`
import XCTest

final class BookingUITests: XCTestCase {
    @MainActor func testHold() {
        let app = XCUIApplication()
        app.launch()
        app.buttons["giu-ve"].tap()
        XCTAssert(app.buttons["Đã giữ"].exists)
    }
}`,
      apple('documentation/swiftui/previews-in-xcode', 'Previews in Xcode', 'documentation/testing', 'Swift Testing')],
      v: ['tabs', { title: 'Ba tầng kiểm tra', tabs: [
        { name: 'Test logic', s: { k: 0 }, n: 'Rất nhanh, viết nhiều.' },
        { name: 'Preview', s: { k: 1 }, n: 'Nhìn bằng mắt từng trạng thái, sửa là thấy.' },
        { name: 'UI test', s: { k: 2 }, n: 'Chậm, viết ít, chỉ cho đường đi quan trọng.' }] }] }],
  quiz: [
    { q: 'Preview cần một binding thật để bấm thử. Dùng gì?', a: ['«@Previewable @State»', '«@Binding»', '«let»'], c: 0, w: 'Còn «.constant(true)» thì đứng yên.' },
    { q: 'Quy tắc “tối đa 2 ghế” nên nằm ở đâu để dễ thử?', a: ['Trong «body»', 'Trong một struct hoặc class riêng'], c: 1, w: 'Thử được mà không cần mở màn hình nào.' },
    { q: 'Vì sao không viết UI test cho mọi thứ?', a: ['Chậm và dễ gãy', 'Xcode không cho'], c: 0, w: 'Giữ cho vài đường đi quan trọng nhất.' },
    { q: 'Hàm tính giảm giá nằm trong «body» của màn thanh toán. Muốn thử tự động thì làm gì trước?', a: ['Viết UI test bấm qua hết các màn', 'Chuyển hàm đó sang một struct riêng', 'Thêm «#Preview»'], c: 1, w: 'Ra khỏi View rồi thì thử được cả trăm trường hợp trong chưa đầy một giây.' }]
},
{
  id: 'du-an', name: 'Dự án: app rạp phim', sum: 'Ghép mọi thứ đã học thành một app nhỏ, chạy được từ đầu tới cuối.',
  steps: [
    { t: 'Các mảnh ghép', s: 'Sơ đồ app', g: 'k', d: [`
App có hai tab: xem phim và vé của tôi. Từ phim đi vào chi tiết, mở sheet chọn ghế, giữ vé rồi vé hiện ở tab bên kia.

- Một class «Box» giữ các vé, đặt trong environment.
- Mỗi màn hình là một View nhỏ, chỉ nhận thứ nó cần.

Trước khi viết màn nào, trả lời ba câu này cho từng dữ liệu: **ai sở hữu, ai sửa, ai chỉ đọc**. Trả lời xong thì chọn «@State», «@Binding», «let» hay environment gần như tự động.

Ba bước sau là ba phần của **cùng một tệp**. Bước cuối có bản đầy đủ để sao chép.`] },
    { t: 'Dữ liệu và màn phim', s: 'Dữ liệu, danh sách', g: 'm', d: [`
«Box» không biết gì về giao diện. Màn danh sách không biết gì về vé.

Nhờ vậy bước sau có thêm màn nào cũng không phải quay lại sửa hai phần này.`,
      ui({ crop: 'top' })`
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
Ghế đang chọn là «@State» của riêng sheet này. Bấm Giữ vé thì mới ghi vào «Box», rồi tự đóng bằng «dismiss».

Khách chọn ba ghế rồi vuốt đóng thì coi như chưa có gì xảy ra: state mất cùng sheet, và «Box» không hề bị đụng tới. Đó đúng là điều khách mong đợi.`,
      ui({ crop: 'full' })`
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
    { t: 'Ghép lại thành app', s: 'Bản đầy đủ', g: 'm', d: [`
Bản hoàn chỉnh: dán đè lên «ContentView.swift» là chạy. Thử giữ một vé rồi sang tab Vé, sau đó đọc lại và chỉ ra từng thứ đã học nằm ở đâu.`,
      ui({ crop: 'full', title: 'ContentView.swift' })`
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
Làm tiếp nếu muốn: thêm ô tìm phim, cho áp phích phóng to vào màn chi tiết, lưu vé bằng SwiftData.`], crop: 'full' }],
  quiz: [
    { q: 'Vì sao ghế đang chọn không nằm trong «Box»?', a: ['Chưa giữ vé thì chỉ màn đó quan tâm', '«Box» không chứa được'], c: 0, w: 'Trạng thái nên nằm ở chỗ thấp nhất mà vẫn đủ dùng.' },
    { q: 'Tab Vé tự cập nhật khi giữ vé ở tab Phim nhờ đâu?', a: ['Gọi hàm tải lại', 'Cả hai đọc cùng một «Box» trong environment'], c: 1, w: 'Một nguồn dữ liệu, nhiều nơi đọc.' },
    { q: '«SeatSheet» nhận «onHold» thay vì tự gọi «box.hold(...)». Được gì?', a: ['Chạy nhanh hơn', 'Màn chọn ghế không cần biết vé được lưu ở đâu, nên dùng lại và xem trước dễ hơn', 'Bắt buộc phải vậy'], c: 1, w: 'Nó chỉ báo “khách chọn những ghế này”. Ai mở nó thì quyết định làm gì tiếp.' }]
},
{
  id: 'tra-cuu', name: 'Tra cứu', sum: 'Bảng tra nhanh, lỗi thường gặp, và nguồn để đọc thêm.',
  steps: [
    { t: 'Giữ dữ liệu bằng gì', s: 'Bảng dữ liệu', g: 't', d: [
      table('Viết|Khi nào|Chương', [['«let»', 'Chỉ hiện, cha đưa xuống', 1, 'view-3'], ['«@State»', 'Của riêng View này', 6, 'state-1'], ['«@Binding»', 'Sửa giá trị của nơi khác', 7, 'binding-2'], ['«@Observable»', 'Nhiều View cùng dùng, có logic', 8, 'observable-1'], ['«@Bindable»', 'Cần «$» từ một object nhận vào', 8, 'observable-3'], ['«@Environment»', 'Dùng ở nhiều lớp sâu', 9, 'environment-1'], ['«@FocusState»', 'Con trỏ ở ô nào', 16, 'nhap-lieu-3'], ['«@GestureState»', 'Giá trị chỉ sống trong lúc kéo', 20, 'cu-chi-1'], ['«@Namespace»', 'Nối hai View trong chuyển cảnh', 19, 'chuyen-canh-2']])] },
    { t: 'Muốn làm gì, dùng gì', s: 'Bảng công cụ', g: 't', d: [
      table('Muốn|Dùng|Chương', [['Xếp dọc, ngang, chồng', '«VStack», «HStack», «ZStack»', 3, 'bo-cuc-1'], ['Nút dài hết màn', '«.frame(maxWidth: .infinity)»', 4, 'khung-1'], ['Nhãn ở góc ảnh', '«.overlay(alignment:)»', 4, 'khung-2'], ['Tải dữ liệu khi mở màn', '«.task»', 11, 'vong-doi-1'], ['Vuốt để xoá', '«.onDelete»', 12, 'danh-sach-3'], ['Về thẳng màn đầu', '«path = []»', 14, 'dieu-huong-3'], ['Tấm trượt nửa màn', '«.presentationDetents»', 15, 'tab-sheet-2'], ['Hạ bàn phím', '«@FocusState» gán «nil»', 16, 'nhap-lieu-3'], ['Màn hình trống', '«ContentUnavailableView»', 17, 'tim-kiem-4'], ['Nút kiểu riêng', '«ButtonStyle»', 22, 'phong-cach-2'], ['Dùng View của UIKit', '«UIViewRepresentable»', 26, 'uikit-1']])] },
    { t: 'Lỗi hay gặp', s: 'Lỗi hay gặp', g: 't', d: [
      table('Hiện tượng|Thường do|Chương', [['«left side of mutating operator isn\'t mutable»', 'Quên «@State»', 6, 'state-1'], ['Cha đổi mà con không đổi', 'Con chép vào «@State»', 6, 'state-4'], ['App dừng: “No Observable object of type…”', 'Quên «.environment(object)»', 9, 'environment-2'], ['State tự mất', 'Đổi nhánh «if» hoặc đổi «.id»', 10, 'danh-tinh-2'], ['Danh sách nhầm dòng', 'Mã là vị trí', 10, 'danh-tinh-4'], ['Link bấm không đi', 'Thiếu «navigationDestination»', 14, 'dieu-huong-2'], ['Ảnh tràn khung', 'Thiếu «.resizable()»', 5, 'chu-anh-3'], ['Không có chuyển động', 'Đổi dữ liệu ngoài «withAnimation»', 18, 'chuyen-dong-3']]), `
“The compiler is unable to type-check this expression in reasonable time” thường không phải do biểu thức quá khó, mà vì có lỗi ở đâu đó trong một «body» dài. Tách «body» thành vài View nhỏ, lỗi thật sẽ hiện ra.`] },
    { t: 'Nguồn chính thức', s: 'Nguồn', g: 't', d: [`
Khoá này viết theo tài liệu của Apple, và đoạn code nào cũng được biên dịch với SDK iOS 27.`, `
<ul><li><a href="https://developer.apple.com/documentation/swiftui">SwiftUI</a>: tài liệu đầy đủ</li><li><a href="https://developer.apple.com/documentation/updates/swiftui">SwiftUI updates</a>: có gì mới mỗi năm</li><li><a href="https://developer.apple.com/tutorials/swiftui">SwiftUI Tutorials</a>: bài thực hành của Apple</li><li><a href="https://developer.apple.com/design/human-interface-guidelines">Human Interface Guidelines</a>: thiết kế cho đúng kiểu Apple</li><li><a href="https://developer.apple.com/documentation/ios-ipados-release-notes/ios-ipados-27-release-notes">iOS 27 Release Notes</a></li></ul>`, `
<p>Học tiếp: <a href="../swiftdata/">SwiftData từ gốc</a> để lưu dữ liệu, <a href="../swift-concurrency/">Swift Concurrency</a> để hiểu kỹ <code>async</code>.</p>`] }],
  quiz: []
});
shotScenes();
