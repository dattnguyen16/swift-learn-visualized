part('Làm app thật',
{
  id: 'tai-du-lieu', name: 'Tải và gửi dữ liệu', sum: 'Một lần tải cần tới bốn màn hình là đang tải, có dữ liệu, trống và lỗi. Còn khi gửi đi thì phải lo khách bấm hai lần.',
  steps: [
    { t: 'Gom bốn trạng thái vào một enum', s: 'Bốn trạng thái', g: 'k', d: [`
Nhiều app chỉ làm cho trường hợp suôn sẻ. Khách vào thang máy, mất mạng, và thấy một màn hình trắng.

Nếu bạn giữ trạng thái bằng ba biến rời «isLoading», «error», «movies», chúng còn có thể rơi vào những tổ hợp vô nghĩa như vừa đang tải vừa lỗi. Dùng một **enum** thì mỗi lúc chỉ có đúng một trạng thái, và khi bạn viết «switch», trình biên dịch bắt bạn trả lời đủ cả bốn trường hợp: đang tải, lỗi, trống và có dữ liệu.

Lúc đang tải, bạn không nhất thiết phải dùng vòng xoay. Nếu đã biết màn hình sẽ trông ra sao, bạn cho hiện vài dòng phim mẫu kèm «.redacted(reason: .placeholder)». SwiftUI che chữ và ảnh thành những khối xám, và khách thấy trước được bố cục.`],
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
            ContentUnavailableView {
                Label("Mất mạng rồi", systemImage: "wifi.slash")
            } description: {
                Text("Bạn kiểm tra mạng rồi thử lại nhé.")
            } actions: {
                Button("Thử lại") { state = .waiting }
            }
        case .loaded(let movies) where movies.isEmpty:
            ContentUnavailableView("Hôm nay nghỉ chiếu",
                                   systemImage: "film")
        case .loaded(let movies):
            List(movies) { MovieRow(movie: $0) }
        }
    }
}`, [
        ['Đang tải', '.waiting', 'Vòng xoay kèm một câu nói đang chờ gì.'],
        ['Có phim', '.loaded(Movie.all)', 'Tải xong thì danh sách phim hiện ra.'],
        ['Trống', '.loaded([])', 'Tải được nhưng không có gì. Trường hợp này hay bị quên nhất.'],
        ['Lỗi', '.failed', 'Nói lỗi bằng lời thường, kèm một nút để thử lại ngay.']]) },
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
        { name: 'Mất mạng', s: { a: 'không tới', r: 'lỗi', x: 1 }, n: '«data(from:)» ném «URLError».' }] }] },
    { t: 'Gửi dữ liệu khi khách bấm nút', s: 'Gửi đi', g: 'm', d: [`
Tải phim thì chạy ngay khi màn hình hiện ra, nên «.task» lo được. Giữ ghế thì khác, nó chỉ xảy ra **khi khách bấm nút**, mà đoạn code trong «Button» lại không được phép chờ.

Vì vậy bạn mở một «Task» ngay trong nút. Khác với «.task», nó không bị huỷ khi khách rời màn hình, và đó đúng là điều bạn muốn. Khách đã bấm giữ ghế thì yêu cầu phải tới được máy chủ.

! Trong lúc chờ, bạn phải khoá nút lại. Mạng chậm, khách tưởng chưa ăn nên bấm thêm lần nữa, thế là một người giữ ghế hai lần.

Phần gửi lên máy chủ gần giống lúc tải về, chỉ thêm kiểu «POST» và dữ liệu cần gửi:`, swift({ lib: 1, title: 'Gửi JSON lên máy chủ' })`
import SwiftUI

nonisolated func sendHold(_ seat: String) async throws {
    let url = URL(string: "https://example.com/giu-ghe")!
    var request = URLRequest(url: url)
    request.httpMethod = "POST"
    request.setValue("application/json",
                     forHTTPHeaderField: "Content-Type")
    request.httpBody = try JSONEncoder().encode(["ghe": seat])
    let (_, reply) = try await URLSession.shared
        .data(for: request)
    guard (reply as? HTTPURLResponse)?.statusCode == 200
    else { throw URLError(.badServerResponse) }
}`, `
Địa chỉ trong bài chỉ để minh hoạ, nên khi chạy thử bạn sẽ thấy nhánh báo lỗi.`, apple('documentation/foundation/urlsession', 'URLSession')],
      v: ['trace', { title: 'Một lần bấm Giữ ghế', code: ui({ shot: 0 })`
struct ContentView: View {
    @State private var isSending = false
    @State private var message = ""
    var body: some View {
        VStack(spacing: 20) {
            Button("Giữ ghế A2") {
                Task { await hold() }
            }
            .buttonStyle(.borderedProminent)
            .disabled(isSending)
            Text(message)
        }
    }
    private func hold() async {
        isSending = true
        defer { isSending = false }
        do {
            try await sendHold("A2")
            message = "Đã giữ ghế"
        } catch {
            message = "Chưa giữ được, thử lại nhé"
        }
    }
}`, frames: [
        { l: [6, 7], s: { b: 'bấm được', a: 'chưa có gì', m: '' }, n: 'Khách bấm nút, và «Task» gọi «hold()».' },
        { l: [10, 15], s: { b: 'bị khoá', a: 'chưa có gì', m: '' }, n: '«isSending» thành «true» nên nút bị khoá, có bấm nữa cũng không gửi thêm.' },
        { l: [18], s: { b: 'bị khoá', a: 'đang giữ ghế', m: '' }, n: 'Yêu cầu đi tới máy chủ. Trong lúc chờ, khách vẫn cuộn màn hình và bấm các nút khác được.' },
        { l: [11, 19], s: { b: 'bị khoá', a: 'xong, 200', m: 'Đã giữ ghế' }, n: 'Máy chủ trả lời ổn thì hiện lời báo.' },
        { l: [10, 16], s: { b: 'bấm được', a: 'xong, 200', m: 'Đã giữ ghế' }, n: '«defer» luôn chạy khi hàm kết thúc, kể cả khi có lỗi, nên nút không bao giờ bị khoá mãi.' }] }] }],
  quiz: [
    { q: 'Vì sao gom trạng thái tải vào một enum?', a: ['Để code ngắn và chạy nhanh hơn', 'Để không có tổ hợp vô nghĩa', 'Để «body» khỏi phải chạy lại'], c: 1, w: 'Màn hình không thể vừa đang tải vừa lỗi. Bạn quên trường hợp nào thì «switch» cũng báo ngay lúc biên dịch.' },
    { q: 'Máy chủ trả về 404 thì «data(from:)» làm gì?', a: ['Ném lỗi cho «catch» xử lý', 'Trả về như bình thường', 'Tự gọi lại thêm vài lần'], c: 1, w: 'Hàm này chỉ ném lỗi khi không nhận được câu trả lời nào, nên bạn phải tự xem «statusCode».' },
    { q: 'Mạng chậm, khách bấm Trả tiền ba lần và bị trừ tiền ba lần. Sửa ở app thế nào?', a: ['Khoá nút trong lúc đang gửi', 'Đổi «Task» trong nút thành «.task»', 'Cho nút nhỏ lại để khó bấm nhầm'], c: 0, w: 'Máy chủ cũng nên tự nhận ra yêu cầu trùng, vì app có thể bị tắt giữa chừng rồi gửi lại.' },
    { q: 'Người dùng rời màn hình khi đang tải. Có nên hiện lỗi không?', a: ['Có, vì dữ liệu vẫn chưa về tới máy', 'Không, việc bị huỷ là bình thường', 'Có, và mời họ quay lại bấm thử lại'], c: 1, w: 'Bạn kiểm tra «Task.isCancelled» để phân biệt trường hợp này với lỗi thật.' },
    { q: 'Code viết «times = (try? await fetch(...)) ?? []». Khách mất mạng sẽ thấy gì?', a: ['Dòng báo lỗi mạng do iOS tự hiện ra', 'Màn trống, như hôm nay không có suất', 'App dừng ngay ở dòng có «try?»'], c: 1, w: '«try?» đã biến lỗi thành danh sách rỗng, nên khách tưởng rạp nghỉ. App thật phải tách riêng hai trường hợp này.' }]
},
{
  id: 'he-thong', name: 'Chia sẻ, chọn ảnh, bản đồ và trang web', sum: 'Những màn hình iOS đã làm sẵn, bạn chỉ cần vài dòng là đưa được vào app.',
  steps: [
    { t: 'Chia sẻ vé với ShareLink', s: 'ShareLink', g: 'm', d: [`
Khách mua vé xong muốn nhắn cho bạn đi cùng. Bạn không cần biết họ dùng Zalo, Messages hay AirDrop, vì iOS có sẵn **bảng chia sẻ** liệt kê mọi app nhận được dữ liệu đó.

«ShareLink» là một nút mở bảng này ra, còn bạn chỉ phải đưa cho nó dữ liệu cần gửi:`, ui`
struct ContentView: View {
    private let movie = Movie.all[1]
    private var invite: String {
        "Đi xem \(movie.title) với mình nhé, 19:30."
    }
    var body: some View {
        VStack(spacing: 24) {
            Poster(movie: movie).frame(width: 120)
            ShareLink("Chia sẻ", item: invite)
            ShareLink(item: invite,
                      preview: SharePreview(movie.title)) {
                Label("Rủ bạn bè", systemImage: "person.2.fill")
            }
            .buttonStyle(.borderedProminent)
        }
    }
}`, `
Dữ liệu gửi đi phải theo «Transferable», giống như lúc kéo thả ở chương 22. «SharePreview» đặt tên và hình nhỏ hiện ở đầu bảng chia sẻ, để khách biết mình sắp gửi gì.

Muốn gửi **tấm vé dạng ảnh**, bạn vẽ nó bằng «ImageRenderer» ở chương 23, rồi đưa «Image(uiImage: picture)» vào «item».`] },
    { t: 'Cho khách chọn một tấm ảnh', s: 'PhotosPicker', g: 'm', d: [`
Khách muốn đổi ảnh đại diện. Nhiều app hỏi xin quyền xem cả thư viện ảnh ngay từ đầu, và khách thấy câu hỏi đó thì hay bấm từ chối.

«PhotosPicker» không cần xin quyền gì. Màn chọn ảnh do **hệ thống** mở ra và chạy riêng, nên app chỉ nhận được đúng tấm khách đã chọn.`, ui`
import PhotosUI

struct ContentView: View {
    @State private var picked: PhotosPickerItem?
    @State private var photo: UIImage?
    var body: some View {
        VStack(spacing: 20) {
            Image(uiImage: photo ?? UIImage(
                systemName: "person.crop.circle")!)
                .resizable()
                .scaledToFill()
                .frame(width: 140, height: 140)
                .clipShape(.circle)
            PhotosPicker("Đổi ảnh", selection: $picked,
                         matching: .images)
        }
        .task(id: picked) {
            guard let data = try? await picked?
                .loadTransferable(type: Data.self)
            else { return }
            photo = UIImage(data: data)
        }
    }
}`, `
«picked» chưa phải là ảnh, nó chỉ là phiếu để lấy ảnh. Tấm gốc có khi còn nằm trên iCloud và phải tải về, nên bạn lấy bằng «await», và trong lúc chờ nên hiện một vòng xoay.

~ Cầm vé gửi xe chưa phải là có xe. Bạn đưa vé rồi còn phải đợi người ta dắt xe ra.

! Một tấm ảnh 12 MP mở ra chiếm gần 50 MB bộ nhớ, trong khi vòng tròn này chỉ rộng 140 điểm. Trong app thật, bạn thu nhỏ nó bằng «preparingThumbnail(of:)» trước khi giữ lại.`] },
    { t: 'Hiện vị trí rạp trên bản đồ', s: 'Map', g: 'm', d: [`
Địa chỉ viết bằng chữ thì khách vẫn phải tự tìm đường. **Map** đặt hẳn bản đồ của Apple vào màn hình, và mỗi «Marker» là một cái ghim. Bạn chỉ cần thêm «import MapKit».`, ui`
import MapKit

struct ContentView: View {
    private let place = CLLocationCoordinate2D(
        latitude: 21.0243, longitude: 105.8577)
    var body: some View {
        Map(initialPosition: .region(MKCoordinateRegion(
            center: place,
            latitudinalMeters: 700,
            longitudinalMeters: 700))) {
            Marker("Nhà hát Lớn", systemImage: "film",
                   coordinate: place)
                .tint(.indigo)
        }
        .frame(height: 340)
        .clipShape(.rect(cornerRadius: 24))
        .padding()
    }
}`, `
- Nếu bỏ «initialPosition», bản đồ tự phóng to thu nhỏ cho vừa đủ thấy hết các ghim.
- «Annotation» giống «Marker», nhưng cho bạn đặt một View tự vẽ lên bản đồ.
- «Map(selection:)» cho biết khách vừa bấm vào ghim nào.

! Bản đồ thì không cần xin quyền, nhưng **vị trí của khách** thì có. Bạn phải ghi lý do vào «NSLocationWhenInUseUsageDescription» trong phần Info của target, rồi gọi «requestWhenInUseAuthorization()» của «CLLocationManager».`] },
    { t: 'Mở trang web trong app hay ngoài app', s: 'Link, WebView', g: 'm', d: [`
Nội quy rạp nằm trên một trang web. Bạn có ba cách đưa khách tới đó, và chúng khác nhau ở chỗ khách có rời app hay không:`, table('Cách|Hợp khi nào', [['«Link»', 'Trang của người khác, như bài báo hay bản đồ. Khách rời app và mở bằng trình duyệt'], ['«WebView» (iOS 26)', 'Trang của chính bạn, như nội quy hay trợ giúp. Trang nằm ngay trong màn hình của app'], ['«SFSafariViewController»', 'Trang cần đăng nhập hay trả tiền. Safari mở đè lên app, có sẵn nút đóng. Cách dùng ở chương 29']]), ui`
import WebKit

struct ContentView: View {
    @State private var page = WebPage()
    var body: some View {
        VStack {
            WebView(page)
                .frame(height: 220)
            Link("Xem trên trang của rạp",
                 destination: URL(string: "https://example.com")!)
        }
        .padding()
        .task {
            page.load(html: """
                <meta name="viewport"
                      content="width=device-width">
                <h2>Nội quy rạp</h2>
                <p>Tắt chuông điện thoại.</p>
                <p>Không quay phim màn hình.</p>
                """)
        }
    }
}`, `
Khi trang đã có địa chỉ thì viết ngắn hơn, chỉ cần «WebView(url: url)». Bạn dùng «WebPage» khi muốn biết thêm về trang, chẳng hạn «page.isLoading» để hiện vòng xoay hay «page.title» để đặt tên màn hình.

! Dòng «viewport» báo cho trang biết màn hình rộng bao nhiêu. Thiếu nó, trang được vẽ như trên máy tính rồi thu nhỏ lại, và chữ bé tí.`] },
    { t: 'Mở một tệp do khách chọn', s: 'fileImporter', g: 'm', d: [`
Một nhóm bạn gửi cho nhau tệp danh sách ghế, và khách muốn mở tệp đó trong app. Bình thường app của bạn chỉ đọc được tệp nằm trong thư mục riêng của nó.

«.fileImporter» mở màn chọn tệp của hệ thống. Khách chọn tệp nào thì iOS **cho mượn quyền** đọc đúng tệp đó, và bạn phải nói rõ lúc bắt đầu dùng lẫn lúc trả lại.

! Bỏ quên «startAccessingSecurityScopedResource» là lỗi hay gặp nhất ở đây. Đường dẫn trả về vẫn đúng, chỉ có việc đọc tệp là thất bại trên máy thật.

Chiều ngược lại, để khách lưu một tệp ra ngoài, bạn dùng «.fileExporter».`, apple('documentation/swiftui/sharelink', 'ShareLink', 'documentation/photosui/photospicker', 'PhotosPicker', 'documentation/mapkit/mapkit-for-swiftui', 'MapKit for SwiftUI', 'documentation/webkit/webkit-for-swiftui', 'WebKit for SwiftUI')],
      v: ['trace', { title: 'Mượn quyền đọc một tệp', code: ui({ shot: 0 })`
struct ContentView: View {
    @State private var isPicking = false
    @State private var seats = "Chưa có ghế nào"
    var body: some View {
        VStack(spacing: 20) {
            Text(seats)
            Button("Mở danh sách ghế") { isPicking = true }
        }
        .fileImporter(isPresented: $isPicking,
                      allowedContentTypes: [.plainText]) {
            guard case .success(let url) = $0,
                  url.startAccessingSecurityScopedResource()
            else { return }
            defer { url.stopAccessingSecurityScopedResource() }
            seats = (try? String(contentsOf: url,
                                 encoding: .utf8))
                ?? "Không đọc được tệp"
        }
    }
}`, frames: [
        { l: [7], s: { f: '', q: 0, t: 'Chưa có ghế' }, n: 'Khách bấm nút, «isPicking» thành «true».' },
        { l: [9, 10], s: { f: 'ghe.txt', q: 0, t: 'Chưa có ghế' }, n: 'Màn chọn tệp của hệ thống hiện ra, chỉ cho chọn tệp chữ. Khách chọn «ghe.txt».' },
        { l: [11, 12], s: { f: 'ghe.txt', q: 1, t: 'Chưa có ghế' }, n: 'Bạn nhận được đường dẫn rồi xin mượn quyền đọc. Khách bấm Huỷ thì đoạn này không chạy.' },
        { l: [15, 16], s: { f: 'ghe.txt', q: 1, t: 'A2, A3' }, n: 'Có quyền rồi thì đọc như mọi tệp khác.' },
        { l: [14], s: { f: 'ghe.txt', q: 0, t: 'A2, A3' }, n: 'Đoạn code kết thúc, «defer» trả quyền lại cho hệ thống.' }] }] }],
  quiz: [
    { q: 'App xin quyền xem cả thư viện chỉ để đổi ảnh đại diện, và nhiều khách bấm từ chối. Sửa thế nào?', a: ['Dùng «PhotosPicker», khỏi phải xin quyền', 'Hỏi lại quyền đó mỗi lần khách mở app', 'Bắt khách vào Cài đặt để bật quyền'], c: 0, w: 'App chỉ nhận đúng tấm khách chọn, nên hệ thống không cần hỏi gì thêm.' },
    { q: 'Khách chọn ảnh xong, app đứng yên vài giây rồi ảnh mới hiện. Vì sao?', a: ['Ảnh gốc còn ở iCloud, phải tải về', 'App chưa được cấp quyền xem ảnh', 'Màn chọn ảnh vẫn đang mở ở phía sau'], c: 0, w: 'Khoảng chờ này bạn không tránh được, nên hãy hiện vòng xoay để khách biết app đang làm việc.' },
    { q: 'Trong app có link tới một bài báo của trang khác. Nên mở bằng gì?', a: ['«WebView», để khách ở lại trong app', '«Link», để khách mở bằng trình duyệt', '«fileImporter», để tải trang về máy'], c: 1, w: 'Trong trình duyệt, khách có nút quay lại, thấy rõ địa chỉ và dùng được tài khoản đã đăng nhập. «WebView» hợp với nội dung của chính bạn.' },
    { q: 'Trên máy thật, «fileImporter» trả về đúng đường dẫn mà đọc tệp lại thất bại. Thiếu gì?', a: ['«import UniformTypeIdentifiers»', '«startAccessingSecurityScopedResource()»', '«requestWhenInUseAuthorization()»'], c: 1, w: 'Tệp nằm ngoài thư mục của app, nên phải mượn quyền trước khi đọc.' }]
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
            Text(90_000, format: .currency(code: "VND"))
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
    { t: 'Cho kích thước tự đặt lớn theo chữ', s: '@ScaledMetric', g: 'm', d: [`
Chữ dùng cỡ có tên thì tự lớn theo, nhưng những con số bạn tự đặt, như đường kính một chấm màu hay cỡ một biểu tượng tự vẽ, thì đứng yên. Kết quả là chữ to đùng đi kèm một chấm bé xíu.

Bạn đánh dấu con số đó bằng **@ScaledMetric**. Số 24 dưới đây là giá trị ở cỡ chữ bình thường, còn khi người dùng phóng chữ thì SwiftUI nhân nó lên theo.

Nếu hình đi kèm một cỡ chữ nhất định thì bạn ghi thêm, chẳng hạn «@ScaledMetric(relativeTo: .title)», vì mỗi cỡ chữ lớn lên theo một tỉ lệ khác nhau.

! Chỉ nên dùng cách này cho hình đi kèm chữ. Khoảng đệm và lề mà cũng phóng lên theo thì chẳng còn chỗ cho chữ nữa.`],
      v: turns('Chấm cứng và chấm lớn theo chữ', 'mid', x => ui`
struct Legend: View {
    @ScaledMetric private var dot = 24.0
    var body: some View {
        VStack(alignment: .leading, spacing: 20) {
            HStack {
                Circle().fill(.gray)
                    .frame(width: 24, height: 24)
                Text("Ghi cứng 24")
            }
            HStack {
                Circle().fill(.orange)
                    .frame(width: dot, height: dot)
                Text("Lớn theo chữ")
            }
        }
    }
}

struct ContentView: View {
    var body: some View {
        Legend()
            .dynamicTypeSize(${x})
    }
}`, [
        ['Bình thường', '.large', 'Hai chấm bằng nhau.'],
        ['Rất to', '.accessibility3', 'Chấm xám vẫn 24 điểm nên lọt thỏm bên dòng chữ, chấm cam thì lớn theo.']]) },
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
Biểu tượng của SF Symbols có sẵn lời đọc bằng tiếng Việt, nhưng iOS không biết bạn dùng nó để làm gì. Dấu trừ để bớt một vé thì được đọc là “Xóa”, còn hình lấp lánh thì thành “Tia Lửa”. Vì vậy bạn viết lời đọc theo **ý nghĩa** của nó trong app, và không cần thêm chữ “nút”, vì VoiceOver tự đọc phần đó.`],
      v: ['tabs', { title: 'Vuốt qua một dòng phim', tabs: [
        { name: 'Chưa sửa', s: { r: ['Trạm Cuối', 'Tia Lửa', 'Yêu Thích, nút', '98 phút'], x: 1 }, n: 'Phải vuốt bốn lần. “Tia Lửa” không liên quan gì tới phim, còn thời lượng thì mãi sau nút tim mới được đọc, vì nó nằm thấp hơn.' },
        { name: 'Đã sửa', s: { r: ['Trạm Cuối, 98 phút', 'Thích, nút'], x: 0 }, n: 'Chỉ vuốt hai lần, và câu nào cũng có nghĩa.' }] }] },
    { t: 'Cho VoiceOver chỉnh được View tự vẽ', s: 'Điều khiển tự vẽ', g: 'm', d: [`
Bạn vẽ một hàng năm ngôi sao để khách chấm điểm phim. Nhìn bằng mắt thì hiểu ngay, còn VoiceOver phải đọc từng ngôi sao một, mà không nói đây là gì, đang mấy sao, muốn đổi thì làm sao.

Bạn gộp cả hàng thành **một** phần tử rồi khai báo cho nó ba điều:

- «.accessibilityLabel» là tên gọi.
- «.accessibilityValue» là giá trị hiện tại.
- «.accessibilityAdjustableAction» là cách tăng giảm. Người dùng vuốt lên hoặc xuống để đổi, y như với thanh trượt của hệ thống.`, ui({ shot: 0 })`
struct StarRating: View {
    @Binding var stars: Int
    var body: some View {
        HStack {
            ForEach(1...5, id: \.self) { star in
                Image(systemName: star <= stars
                      ? "star.fill" : "star")
                    .onTapGesture { stars = star }
            }
        }
        .font(.title)
        .foregroundStyle(.orange)
        .accessibilityElement()
        .accessibilityLabel("Chấm điểm")
        .accessibilityValue("\(stars) trên 5 sao")
        .accessibilityAdjustableAction { direction in
            let next = direction == .increment
                ? stars + 1 : stars - 1
            stars = min(max(next, 1), 5)
        }
    }
}

struct ContentView: View {
    @State private var stars = 3
    var body: some View { StarRating(stars: $stars) }
}`, `
Nếu View tự vẽ hoạt động y như một điều khiển có sẵn thì còn cách ngắn hơn. Bạn viết «.accessibilityRepresentation { Slider(…) }», và VoiceOver coi nó là thanh trượt thật.

Việc nào đang nằm sau một cử chỉ, như vuốt để xoá, thì bạn khai thêm bằng «.accessibilityAction(named: "Xoá vé") { … }». Người dùng VoiceOver sẽ thấy nó trong danh sách những việc làm được.`],
      v: ['tabs', { title: 'VoiceOver đọc hàng sao', tabs: [
        { name: 'Chưa sửa', s: { r: ['Mục Ưa Thích', 'Mục Ưa Thích', 'Mục Ưa Thích', 'Ưa Thích', 'Ưa Thích'], x: 1 }, n: 'Vuốt năm lần, nghe năm lần “ưa thích”, mà vẫn không biết phim được mấy sao và có đổi được không.' },
        { name: 'Đã sửa', s: { r: ['Chấm điểm, 3 trên 5 sao'], x: 0 }, n: 'Chỉ còn một phần tử. VoiceOver đọc thêm lời nhắc là vuốt lên hoặc xuống để điều chỉnh.' },
        { name: 'Vuốt lên', s: { r: ['4 trên 5 sao'], x: 0 }, n: '«.accessibilityAdjustableAction» chạy, số sao tăng lên và giá trị mới được đọc ra.' }] }] },
    { t: 'Kiểm tra nền tối và độ tương phản', s: 'Nền tối', g: 'm', d: [`
Khi dùng màu theo vai trò, nền tối (dark mode) thường đúng ngay. Nếu có lỗi thì đa số là do chỉ **một nửa** bị ghi cứng, chẳng hạn chữ «.black» nằm trên một nền tự đổi màu.

Bạn cũng đừng chỉ dùng màu để phân biệt. Ghế trống màu xanh lá, ghế đã bán màu đỏ thì với nhiều người mù màu trông gần như nhau, nên hãy thêm hình hoặc chữ.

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
        ['.black', '.black', 'Nền đã tối mà chữ vẫn đen nên không đọc được.'],
        ['.primary', '.primary', 'Tự thành trắng khi nền tối.']]) },
    { t: 'Dịch app sang nhiều ngôn ngữ', s: 'Bản dịch', g: 'm', d: [`
Chữ viết thẳng trong «Text("…")» **đã sẵn sàng để dịch**. Bạn chỉ cần thêm một tệp **String Catalog** (File → New → String Catalog), Xcode sẽ tự gom mọi câu vào đó.

- Chữ nằm trong một biến kiểu «String» thì không được dịch. Khi cần, bạn dùng «LocalizedStringResource».
- Số, tiền và ngày thì dùng «format:», vì mỗi nước có một cách viết.
- «.leading» và «.trailing» tự đảo chiều cho tiếng Ả Rập, còn «.left» và «.right» thì không.

! Đừng ghép một câu từ nhiều mảnh, như «Text("Còn") + Text("3") + Text("ghế")». Có ngôn ngữ đặt con số ở vị trí khác trong câu, nên bạn phải viết trọn «Text("Còn \\(count) ghế")» thì người dịch mới đổi được thứ tự. Từ iOS 26, Apple cũng đã đánh dấu cách cộng này là lỗi thời.`, apple('documentation/swiftui/view-accessibility', 'Accessibility', 'documentation/xcode/localization', 'Localization')],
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
    { q: 'Nút mở danh sách vé chỉ có biểu tượng «ticket». Người dùng VoiceOver cần thêm gì?', a: ['«.accessibilityLabel("Vé của tôi")»', 'Một biểu tượng to hơn', 'Không cần gì, vì biểu tượng đã có sẵn lời đọc'], c: 0, w: 'Lời đọc có sẵn không biết nút của bạn làm gì. Trên iOS 27, «ticket» được đọc là “Trailer”, còn «trash» chỉ là “Xóa” mà không nói xoá gì.' },
    { q: 'Bạn tự vẽ một nút tăng giảm số vé. VoiceOver đọc được số nhưng không đổi được. Thiếu gì?', a: ['«.accessibilityLabel»', '«.accessibilityAdjustableAction»', '«.accessibilityHidden(true)»'], c: 1, w: 'Có nó thì vuốt lên xuống là đổi được số. Nếu dùng luôn «Stepper» có sẵn, bạn không phải khai báo gì cả.' },
    { q: 'Vì sao không nên đặt «.frame(height: 44)» cho một dòng chữ?', a: ['Vì 44 điểm là quá cao với một dòng', 'Vì khi chữ to lên thì nó bị cắt', 'Vì chữ sẽ nằm lệch khỏi giữa khung'], c: 1, w: 'Bạn dùng «minHeight» để dòng chữ vẫn cao thêm được khi cần.' },
    { q: 'Ghế trống và ghế đã bán chỉ khác màu. Vấn đề là gì?', a: ['Người mù màu khó phân biệt được', 'Nền tối làm hai màu này mất hẳn', 'VoiceOver đọc sai tên của hai màu'], c: 0, w: 'Bạn nên thêm một dấu hiệu khác, như gạch chéo, biểu tượng hoặc chữ.' },
    { q: 'Màn hình đã đẹp trên máy bạn. Trước khi phát hành, nên kiểm tra thêm ba điều nào?', a: ['Chữ rất to, nền tối và VoiceOver', 'Màu nhấn, phông chữ và biểu tượng', 'Tên app, hình app và màn mở đầu'], c: 0, w: 'Ba điều này bắt được phần lớn những lỗi khiến người dùng thật không dùng được app.' }]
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
Khi tìm lỗi, bạn đặt dòng «_printChanges» dưới đây vào đầu «body». Mỗi lần «body» chạy lại, nó in ra điều gì đã gây ra chuyện đó:`, ui({ shot: 0 })`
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
    { t: 'Thói quen giữ app chạy mượt', s: 'Thói quen tốt', g: 't', d: [table('Chậm|Mượt', [['Sắp xếp, lọc mảng lớn trong «body»', 'Tính sẵn khi dữ liệu đổi, rồi cất lại'], ['«DateFormatter()» mới trong mỗi dòng', '«Text(date, format:)»'], ['«VStack» 1000 dòng trong «ScrollView»', '«List» hoặc «LazyVStack»'], ['Ảnh 12 MP hiện trong ô 60 điểm', 'Thu nhỏ trước khi hiện'], ['«.id(UUID())» để “ép vẽ lại”', 'Sửa cho dữ liệu đúng nguồn'], ['Bọc mọi View trong «AnyView»', '«@ViewBuilder» hoặc «Group»']]), `
Bạn cứ đo trước rồi hẵng sửa. Đa số app bị chậm vì **một** chỗ tính nặng trong «body», chứ không phải vì có quá nhiều View.`, apple('documentation/xcode/understanding-and-improving-swiftui-performance', 'Understanding and improving SwiftUI performance')],
      v: ['timeline', { title: 'Một khung hình có 16,7 mili giây', unit: 'ms', modes: [
        { name: 'body nhẹ', note: 'Khung hình nào cũng xong sớm, nên màn hình 60 khung mỗi giây chạy mượt.', lanes: [{ n: 'Khung 1', segs: [[0, 4, 'body', 'run'], [4, 3, 'vẽ', 'other']] }, { n: 'Khung 2', segs: [[16.7, 4, 'body', 'run'], [20.7, 3, 'vẽ', 'other']] }] },
        { name: 'body nặng', note: 'Sắp xếp một mảng lớn ngay trong «body» làm lỡ mất một khung hình, và người dùng thấy khựng.', lanes: [{ n: 'Khung 1', segs: [[0, 22, 'sắp xếp trong body', 'block'], [22, 3, 'vẽ', 'other']] }, { n: 'Khung 2', segs: [[16.7, 5.3, 'lỡ', 'wait'], [25, 4, 'body', 'run']] }] }] }] }],
  quiz: [
    { q: 'Đồng hồ đếm từng giây làm cả màn hình chạy lại. Sửa thế nào?', a: ['Tách đồng hồ ra thành một View riêng', 'Cho đồng hồ đếm hai giây một lần cho nhẹ', 'Bọc cả màn hình trong «AnyView»'], c: 0, w: 'Khi chỉ View nhỏ đó đọc thời gian thì mỗi giây cũng chỉ mình nó chạy lại.' },
    { q: 'Bạn muốn biết điều gì đã làm «body» chạy lại thì dùng gì?', a: ['«print(body)» ở đầu «body»', '«Self._printChanges()» ở đầu «body»', '«dump(self)» trong «.onAppear»'], c: 1, w: 'Nó in ra tên property vừa đổi. Còn muốn biết mất bao nhiêu thời gian thì bạn đo bằng Instruments.' },
    { q: 'Vì sao tránh «.id(UUID())»?', a: ['Vì mỗi lần vẽ là một View mới', 'Vì hai «UUID» có thể trùng nhau', 'Vì «UUID» dài nên so sánh chậm'], c: 0, w: 'Danh tính đổi thì SwiftUI bỏ View cũ, mất luôn state của nó, rồi dựng lại mọi thứ từ đầu.' },
    { q: 'Danh sách cuộn bị khựng. Việc đầu tiên bạn nên làm là gì?', a: ['Viết lại cả danh sách bằng UIKit', 'Dùng Instruments để đo trước', 'Bọc mọi dòng trong «AnyView» cho nhẹ'], c: 1, w: 'Nguyên nhân thường chỉ nằm ở một chỗ, như sắp xếp mảng hay ảnh quá lớn. Tìm ra rồi hẵng sửa.' }]
},
{
  id: 'uikit', name: 'Dùng chung với UIKit', sum: 'Dùng lại một View hay cả một màn hình của UIKit, và đặt SwiftUI vào trong app cũ.',
  steps: [
    { t: 'Dùng một UIView trong SwiftUI', s: 'Bọc UIView', g: 'm', d: [`
SwiftUI ra đời sau UIKit tới 11 năm, nên vẫn có những phần giao diện chỉ UIKit mới có. Cũng có khi công ty bạn đã có một View UIKit chạy tốt từ lâu. Bạn không cần viết lại, chỉ cần **bọc** nó.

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
! «updateUIView» chạy mỗi khi «text» đổi, kể cả khi thay đổi đó do chính ô này vừa báo lên. Vì vậy bạn so sánh trước rồi mới gán, để UIKit chỉ bị đụng tới khi chữ thật sự khác. Gán chữ khác thì con trỏ nhảy về cuối ô, nên bạn cũng đừng tự sửa chữ trong lúc khách đang gõ ở giữa câu.

Ví dụ này chỉ để bạn hiểu cách làm. Trong app thật thì nên dùng «.searchable» có sẵn.`] },
    { t: 'Dùng cả một màn hình của UIKit', s: 'Bọc view controller', g: 'm', d: [`
Có những phần UIKit không phải một mẩu nhỏ mà là **cả màn hình**, như máy ảnh, màn soạn thư, hay trình duyệt Safari mở ngay trong app. Chúng là view controller nên bạn bọc bằng **UIViewControllerRepresentable**.

Cách làm giống hệt bước đầu, chỉ khác tên hàm:`, ui({ shot: 0 })`
import SafariServices

struct SafariPage: UIViewControllerRepresentable {
    let url: URL
    func makeUIViewController(
        context: Context
    ) -> SFSafariViewController {
        SFSafariViewController(url: url)
    }
    func updateUIViewController(
        _ page: SFSafariViewController,
        context: Context) { }
}

struct ContentView: View {
    @State private var isPaying = false
    var body: some View {
        Button("Trả tiền") { isPaying = true }
            .sheet(isPresented: $isPaying) {
                SafariPage(url: URL(
                    string: "https://example.com")!)
                    .ignoresSafeArea()
            }
    }
}`, `
Màn nào cần báo kết quả về, như máy ảnh trả lại tấm ảnh vừa chụp, thì bạn thêm một Coordinator như ở bước trước.

! Dùng máy ảnh thì phải ghi lý do vào «NSCameraUsageDescription» trong phần Info của target. Thiếu dòng này, app bị hệ thống dừng ngay lúc mở máy ảnh. Máy giả lập cũng không có máy ảnh, nên bạn phải thử trên máy thật.`],
      v: ['tabs', { title: 'Bạn có gì trong tay?', tabs: [
        { name: 'UIView', s: { a: 'UIView', b: 'UIView…', c: 'SwiftUI' }, n: 'Một mẩu giao diện, như vòng xoay hay ô tìm kiếm. Bọc bằng «UIViewRepresentable».' },
        { name: 'UIViewController', s: { a: 'màn UIKit', b: 'UIViewController…', c: 'SwiftUI' }, n: 'Cả một màn hình, như máy ảnh hay Safari. Bọc bằng «UIViewControllerRepresentable».' },
        { name: 'View của SwiftUI', s: { a: 'View', b: 'UIHosting…', c: 'app UIKit' }, n: 'Chiều ngược lại, bọc bằng «UIHostingController», là nội dung của bước sau.' }] }] },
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
Với những danh sách viết bằng «UITableView» hay «UICollectionView», bạn còn có «UIHostingConfiguration» để viết riêng từng ô bằng SwiftUI.

Trước khi bọc, bạn xem SwiftUI đã có sẵn chưa. Bản đồ, chọn ảnh, chia sẻ và trang web đều có rồi, như ở chương 26.`, apple('documentation/swiftui/uiviewrepresentable', 'UIViewRepresentable', 'documentation/swiftui/uikit-integration', 'UIKit integration')],
      v: ['decide', { title: 'Có cần UIKit không?', nodes: {
        start: { q: 'App của bạn đã viết bằng UIKit từ trước?', y: 'old', n: 'has' },
        old: { q: 'Màn hình sắp làm là màn mới?', y: 'host', n: 'keep' },
        has: { q: 'SwiftUI đã có sẵn phần bạn cần?', y: 'pure', n: 'wrap' },
        host: { r: 'UIHostingController', d: 'Viết màn mới bằng SwiftUI rồi đặt vào app cũ.' },
        keep: { r: 'Để nguyên UIKit', d: 'Màn cũ đang chạy tốt thì chưa cần đổi.' },
        pure: { r: 'SwiftUI', d: 'Không cần bọc gì.' },
        wrap: { r: 'UIViewRepresentable', d: 'Chỉ bọc đúng một View, phần còn lại vẫn viết bằng SwiftUI.' } } }] }],
  quiz: [
    { q: 'Bạn nên làm gì trong «updateUIView»?', a: ['Tạo một UIView mới với dữ liệu mới', 'Đưa dữ liệu mới vào UIView đang có', 'Gỡ UIView cũ ra khỏi màn hình'], c: 1, w: 'UIView chỉ được tạo một lần, trong «makeUIView».' },
    { q: 'Coordinator để làm gì?', a: ['Nhận tin từ UIKit rồi báo về SwiftUI', 'Sắp xếp bố cục cho UIView bên trong', 'Giữ cho UIView không bị tạo lại lần nữa'], c: 0, w: 'Delegate của UIKit phải là class, mà View của SwiftUI lại là struct.' },
    { q: 'Bạn đưa một màn SwiftUI vào app UIKit cũ bằng gì?', a: ['«UIViewRepresentable»', '«UIHostingController»', '«UIViewControllerRepresentable»'], c: 1, w: '«UIViewRepresentable» thì dùng cho chiều ngược lại, đưa UIKit vào SwiftUI.' },
    { q: 'Mỗi lần gõ một chữ, View bọc UIKit lại chớp và mất con trỏ. Bạn nghi điều gì trước?', a: ['«makeUIView» chạy lâu nên ô chữ bị chớp', '«updateUIView» đang tạo UIView mới', 'Ô chữ chưa được gắn «@State»'], c: 1, w: '«updateUIView» chạy mỗi khi dữ liệu đổi, nên ở đó bạn chỉ sửa UIView đang có chứ đừng tạo cái mới.' }]
},
{
  id: 'kiem-thu', name: 'Preview và kiểm thử', sum: 'Xem nhiều trạng thái cùng lúc, và kiểm tra phần xử lý bằng test.',
  steps: [
    { t: 'Xem nhiều trạng thái cùng lúc với #Preview', s: '#Preview', g: 'm', d: [`
**#Preview** cho bạn thấy View ngay trong Xcode. Với một View, bạn nên viết vài cái: lúc có dữ liệu, lúc trống, lúc chữ to, lúc nền tối. Như vậy nhanh hơn nhiều so với chạy app rồi bấm tới đúng màn hình đó.`, ui({ shot: 0 })`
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
}

#Preview("Trống và đã bán", arguments: [false, true]) { taken in
    SeatToggle(isTaken: .constant(taken))
}`, `
- Từ Xcode 16, «@Previewable» cho phép đặt «@State» ngay trong preview để thử những View cần binding.
- Từ Xcode 27, khi các trạng thái chỉ khác nhau ở dữ liệu, bạn đưa cả danh sách vào «arguments» và Xcode bày chúng thành một lưới.
- Trong code cũ bạn sẽ gặp «PreviewProvider». Nó làm cùng việc với «#Preview» và đã bị Apple đánh dấu là lỗi thời.

Viết preview dễ hay khó cũng nói lên nhiều điều. Nếu phải dựng nửa cái app mới hiện được một View thì View đó đang phụ thuộc vào quá nhiều nơi.`],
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
Bạn đừng cố viết test cho «body». Nó chỉ tả giao diện, mắt nhìn là biết đúng sai và lại hay thay đổi. Quy tắc như “tối đa hai ghế” thì khác, sai mà mắt không thấy, trong khi khách thì mất tiền.

Vì vậy bạn đưa các quy tắc vào một kiểu riêng rồi viết test cho nó bằng **Swift Testing**. Mỗi hàm có «@Test» là một test, và «#expect» ghi điều bạn mong đợi:`, swift({ title: 'Tệp trong thư mục test', run: '✔ Test "Không cho chọn quá hai ghế" passed.\n✔ Test "Bấm lại thì bỏ chọn" passed.\n✔ Test run with 2 tests in 0 suites passed.' })`
import Testing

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

@Test("Không cho chọn quá hai ghế") func limit() {
    var picker = SeatPicker(limit: 2)
    _ = picker.tap("A1")
    _ = picker.tap("A2")
    #expect(picker.tap("A3") == false)
    #expect(picker.picked == ["A1", "A2"])
}

@Test("Bấm lại thì bỏ chọn") func undo() {
    var picker = SeatPicker(limit: 2)
    _ = picker.tap("A1")
    _ = picker.tap("A1")
    #expect(picker.picked.isEmpty)
}`, `
Trong Xcode, «SeatPicker» nằm trong app, còn hai hàm test nằm ở thư mục có tên app kèm chữ Tests. Đầu tệp test bạn viết thêm «@testable import» rồi tới tên app, sau đó bấm ⌘U để chạy. Nếu dự án chưa có thư mục này, bạn vào **File → New → Target** và chọn **Unit Testing Bundle**.

Model là class như «MovieStore» ở chương 25 cũng thử được, chỉ cần viết «@Test @MainActor func … async».`],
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
        { name: 'Test logic', s: { k: 0 }, n: 'Loại này chạy rất nhanh nên cứ viết nhiều, mỗi quy tắc một test.' },
        { name: 'Preview', s: { k: 1 }, n: 'Bạn nhìn bằng mắt từng trạng thái, sửa tới đâu thấy tới đó.' },
        { name: 'UI test', s: { k: 2 }, n: 'Loại này chậm nên viết ít, chỉ cho những luồng quan trọng.' }] }] }],
  quiz: [
    { q: 'Trong preview, bạn cần một binding thật để bấm thử. Dùng gì?', a: ['«@Previewable @State»', '«Binding.constant(true)»', '«@Binding» trong «#Preview»'], c: 0, w: 'Còn «.constant(true)» thì giá trị đứng yên, bấm không đổi được.' },
    { q: 'Quy tắc “tối đa 2 ghế” nên nằm ở đâu để dễ thử?', a: ['Ngay trong «body» của màn chọn ghế', 'Trong một struct hoặc class riêng', 'Trong «.onChange» của danh sách ghế'], c: 1, w: 'Khi đó bạn kiểm tra được nó mà không cần mở màn hình nào.' },
    { q: 'Vì sao không viết UI test cho mọi thứ?', a: ['Vì loại test này chậm và dễ hỏng', 'Vì nó chỉ chạy được trên máy thật', 'Vì Xcode giới hạn số lượng UI test'], c: 0, w: 'Vì vậy bạn chỉ viết cho vài luồng quan trọng nhất.' },
    { q: 'Hàm tính giảm giá đang nằm trong «body» của màn thanh toán. Muốn viết test cho nó thì phải làm gì trước?', a: ['Viết UI test bấm qua hết các màn', 'Chuyển hàm đó sang một struct riêng', 'Thêm «#Preview» cho từng mức giảm giá'], c: 1, w: 'Khi đã ra khỏi View, bạn thử được cả trăm trường hợp trong chưa đầy một giây.' }]
},
{
  id: 'du-an', name: 'Làm app rạp phim', sum: 'Ghép mọi thứ đã học thành một app nhỏ, chạy được từ đầu tới cuối.',
  steps: [
    { t: 'App gồm những màn hình nào', s: 'Sơ đồ app', g: 'k', d: [`
App của ta có hai tab: xem phim và vé của tôi. Từ một phim, người dùng đi vào chi tiết, mở sheet chọn ghế, giữ vé, rồi thấy vé xuất hiện ở tab bên kia.

- Một class «Box» giữ các vé và được đặt trong environment.
- Mỗi màn hình là một View nhỏ, chỉ nhận những gì nó cần.

Trước khi viết màn hình nào, bạn hãy trả lời cho từng dữ liệu: **ai sở hữu, ai sửa, ai chỉ đọc**. Trả lời xong thì chọn «@State», «@Binding», «let» hay environment gần như là tự động.

Ba bước sau là ba phần của **cùng một app**, làm xong phần nào cũng chạy thử được ngay. Ở bước ghép cuối cùng, nút Sao chép gom cả ba phần lại thành một tệp hoàn chỉnh.`] },
    { t: 'Dữ liệu và màn danh sách phim', s: 'Dữ liệu, danh sách', g: 'm', d: [`
«Box» không biết gì về giao diện, còn màn danh sách không biết gì về vé. Nhờ tách như vậy, ở bước sau bạn thêm màn hình mới mà không phải quay lại sửa hai phần này.

Lúc này bấm vào phim thì chưa đi đâu cả, vì màn chi tiết tới bước 4 mới có.`, ui({ crop: 'top' })`
struct Ticket: Identifiable {
    let id = UUID()
    let movie: Movie
    let seats: [String]
    var price: Int { movie.price * seats.count }
}

@Observable
class Box {
    // có sẵn một vé mẫu để tab Vé không trống
    var tickets = [
        Ticket(movie: Movie.all[1], seats: ["A2", "A3"])
    ]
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

Nếu khách chọn ba ghế rồi vuốt đóng, coi như chưa có gì xảy ra. State mất cùng với sheet, còn «Box» không hề bị đụng tới, và đó cũng đúng là điều khách mong đợi.

Sheet này không tự ghi vào «Box». Nó báo ra ngoài qua «onHold» rằng khách chọn những ghế này, còn làm gì tiếp là do nơi mở nó quyết định.

! Khung và nền của mỗi ghế nằm **bên trong** «label» của nút. Nếu đặt ở ngoài, ô ghế trông vẫn to nhưng chỉ bấm trúng hai chữ “A1” mới ăn, như đã thấy ở chương 5.`],
      v: turns('Cùng một sheet, state khác nhau', 'full', x => ui`
struct SeatSheet: View {
    let movie: Movie
    let onHold: (Set<String>) -> Void
    @Environment(\.dismiss) private var dismiss
    @State private var picked: Set<String> = ${x}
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
                    Button {
                        if on { picked.remove(seat) }
                        else { picked.insert(seat) }
                    } label: {
                        Text(seat)
                            .frame(maxWidth: .infinity,
                                   minHeight: 44)
                            .background(
                                on ? .indigo : .gray.opacity(0.2),
                                in: .rect(cornerRadius: 10))
                    }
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
}`, [
        ['Lúc mới mở', '[]', 'Chưa chọn ghế nào nên nút Giữ vé bị khoá.'],
        ['Đã chọn hai ghế', '["B2", "B3"]', '«picked» có hai ghế nên hai ô đó đổi màu, và nút Giữ vé bấm được.']]) },
    { t: 'Ghép các màn hình thành app', s: 'Bản đầy đủ', g: 'm', d: [`
Chỉ còn thiếu màn chi tiết, danh sách vé và thanh tab. Bạn để ý dòng «SeatSheet(movie: movie) { … }» trong «MovieDetail», vì đó là nơi hai phần đã viết gặp nhau. Sheet báo khách chọn ghế nào, còn màn chi tiết ghi vào «Box».

Nút Sao chép gom luôn «Ticket», «Box», «MovieGrid» và «SeatSheet» của hai bước trước, nên bạn dán đè lên «ContentView.swift» là chạy được. Hãy thử giữ một vé rồi sang tab Vé, sau đó đọc lại code và chỉ ra từng phần đã học nằm ở đâu.

Nếu muốn làm tiếp, bạn thêm ô tìm phim (chương 19), cho áp phích phóng to vào màn chi tiết (chương 21), hoặc lưu vé bằng SwiftData.`],
      v: turns('Hai tab của app', 'full', x => ui({ title: 'ContentView.swift' })`
struct MovieDetail: View {
    @Environment(Box.self) private var box
    @State private var choosing = false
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
            SeatSheet(movie: movie) { seats in
                box.hold(movie, seats: seats)
            }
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
                    Text(ticket.price,
                         format: .currency(code: "VND"))
                } label: {
                    Text(ticket.movie.title)
                    Text(ticket.seats.joined(separator: ", "))
                }
            }
            .onDelete { box.tickets.remove(atOffsets: $0) }
            if !box.tickets.isEmpty {
                LabeledContent("Tổng", value: total,
                               format: .currency(code: "VND"))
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
    @State private var tab = "${x}"
    var body: some View {
        TabView(selection: $tab) {
            Tab("Phim", systemImage: "film", value: "phim") {
                NavigationStack {
                    MovieGrid()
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
}`, [
        ['Tab Phim', 'phim', 'Đây là tab mở đầu tiên. Số trên tab Vé đọc từ «box.tickets.count», nên giữ thêm vé là nó tự tăng.'],
        ['Tab Vé', 've', 'Cùng một «Box» với màn chi tiết. Tổng tiền là computed property nên không bao giờ lệch với danh sách.']]) },
    { t: 'Tự thử app trước khi đưa cho người khác', s: 'Tự kiểm tra', g: 'm', d: [`
App chạy được trên máy bạn mới là một nửa. Người dùng thật cầm máy khác, cỡ chữ khác, và hay làm những điều bạn không nghĩ tới. Đi hết bảng dưới đây mất khoảng mười phút, mà bắt được phần lớn lỗi:`, table('Làm thử|Lỗi hay lộ ra|Chương', [['Đổi cỡ chữ lên mức lớn nhất', 'Chữ bị cắt, nút rơi khỏi màn hình', 27, 'tro-nang-1'], ['Bật nền tối', 'Chữ đen trên nền đen', 27, 'tro-nang-5'], ['Bật VoiceOver, đi qua từng màn', 'Nút bớt vé hình dấu trừ được đọc là “Xóa”', 27, 'tro-nang-3'], ['Bật Chế độ máy bay rồi mở app', 'Màn hình trắng, không báo gì', 25, 'tai-du-lieu-1'], ['Bấm thật nhanh hai lần vào nút gửi', 'Đặt vé hai lần', 25, 'tai-du-lieu-4'], ['Ra màn hình chính giữa lúc đang gõ', 'Mất nội dung đang gõ dở', 12, 'app-4'], ['Xoá hết dữ liệu', 'Danh sách trống trơn, không có hướng dẫn', 19, 'tim-kiem-6'], ['Chạy trên iPad hoặc xoay ngang', 'Bố cục kéo giãn, bảng con che mất nút', 15, 'bo-cuc-them-5']]), `
Bạn thử ngay với app rạp phim vừa ghép, và nó hỏng ở đúng dòng đầu tiên, như trong hình. Ở cỡ chữ lớn nhất, lưới ghế cao hơn cả sheet mà lại không cuộn được, nên hàng A chui lên dưới thanh tiêu đề. Bài tập cuối chương là sửa lỗi này.`],
      v: turns('Cỡ chữ của người dùng', 'low', x => ui`
struct ContentView: View {
    @State private var open = true
    var body: some View {
        Button("Chọn ghế") { open = true }
            .sheet(isPresented: $open) {
                SeatSheet(movie: Movie.all[2]) { print($0) }
                    .dynamicTypeSize(${x})
            }
    }
}`, [
        ['Bình thường', '.large', 'Hai mươi ghế nằm gọn trong sheet.'],
        ['Lớn nhất', '.accessibility5', 'Hàng A bị thanh tiêu đề che, vài tên ghế bị ngắt làm hai dòng, còn hàng D bị cắt mất phần dưới.']]) }],
  quiz: [
    { q: 'Vì sao ghế đang chọn không nằm trong «Box»?', a: ['Vì mới chỉ màn chọn ghế cần tới nó', 'Vì «Box» không chứa được kiểu «Set»', 'Vì «Box» chỉ giữ được tối đa hai vé'], c: 0, w: 'State nên nằm ở nơi thấp nhất mà vẫn đủ dùng.' },
    { q: 'Giữ vé ở tab Phim thì tab Vé tự cập nhật. Nhờ đâu?', a: ['Tab Vé gọi hàm tải lại mỗi khi mở', 'Cả hai tab đọc cùng một «Box»', 'Hai tab gửi thông báo cho nhau'], c: 1, w: '«Box» nằm trong environment. Dữ liệu chỉ có một nguồn, và cả hai nơi cùng đọc từ đó.' },
    { q: 'Tắt hẳn app rồi mở lại thì mọi vé biến mất. Sửa ở đâu?', a: ['Ở «Box», cho nó đọc và ghi vé xuống máy', 'Ở từng màn hình có hiện danh sách vé', 'Ở «@State», đổi nó thành «@Binding»'], c: 0, w: '«Box» chỉ nằm trong bộ nhớ nên mất theo app. Các màn hình không biết vé được lưu ở đâu, vì vậy chúng gần như không phải sửa.' },
    { q: '«SeatSheet» nhận «onHold» thay vì tự gọi «box.hold(...)». Làm vậy được gì?', a: ['Sheet đóng lại nhanh hơn sau khi bấm', 'Sheet không cần biết vé được lưu ở đâu', 'Sheet tự giữ được ghế khi bị vuốt đóng'], c: 1, w: 'Nó chỉ báo “khách chọn những ghế này”, còn làm gì tiếp là do nơi mở nó quyết định. Nhờ vậy bạn dùng lại và xem trước nó dễ hơn.' }]
},
{
  id: 'tra-cuu', name: 'Tra cứu', sum: 'Bảng tra nhanh, những lỗi thường gặp, và nguồn để đọc thêm.',
  steps: [
    { t: 'Dữ liệu nào thì giữ bằng gì', s: 'Bảng dữ liệu', g: 't', d: [
      table('Viết|Khi nào|Chương', [['«let»', 'Chỉ hiện, cha đưa xuống', 1, 'view-3'], ['«@State»', 'Của riêng View này', 6, 'state-1'], ['«@Binding»', 'Sửa giá trị của nơi khác', 7, 'binding-2'], ['«@Observable»', 'Nhiều View cùng dùng, có logic', 8, 'observable-1'], ['«@Bindable»', 'Cần «$» từ một object nhận vào', 8, 'observable-3'], ['«@Environment»', 'Dùng ở nhiều lớp sâu', 9, 'environment-1'], ['«@AppStorage»', 'Tuỳ chọn nhỏ, còn nguyên khi mở lại app', 12, 'app-3'], ['«@SceneStorage»', 'Việc đang làm dở trên một cửa sổ', 12, 'app-4'], ['«@FocusState»', 'Con trỏ ở ô nào', 18, 'nhap-lieu-4'], ['«@Namespace»', 'Nối hai View trong chuyển cảnh', 21, 'chuyen-canh-2'], ['«@GestureState»', 'Giá trị chỉ sống trong lúc kéo', 22, 'cu-chi-1'], ['«@ScaledMetric»', 'Kích thước lớn theo cỡ chữ', 27, 'tro-nang-2']])] },
    { t: 'Muốn làm gì thì dùng gì', s: 'Bảng công cụ', g: 't', d: [
      table('Muốn|Dùng|Chương', [['Xếp dọc, ngang, chồng', '«VStack», «HStack», «ZStack»', 3, 'bo-cuc-1'], ['Nút dài hết màn', '«.frame(maxWidth: .infinity)»', 4, 'khung-1'], ['Nhãn ở góc ảnh', '«.overlay(alignment:)»', 4, 'khung-2'], ['Tải dữ liệu khi mở màn', '«.task»', 11, 'vong-doi-1'], ['Vuốt để xoá', '«.onDelete»', 13, 'danh-sach-3'], ['Cuộn tới cuối thì tải thêm', '«.task(id:)» trên vòng xoay cuối danh sách', 14, 'luoi-5'], ['Các cột thẳng hàng nhau', '«Grid»', 15, 'bo-cuc-them-1'], ['Đổi cách xếp khi thiếu chỗ', '«ViewThatFits», «AnyLayout»', 15, 'bo-cuc-them-4'], ['Về thẳng màn đầu', '«path = []»', 16, 'dieu-huong-3'], ['Mở app từ một đường link', '«.onOpenURL»', 16, 'dieu-huong-5'], ['Bảng con cao nửa màn', '«.presentationDetents»', 17, 'tab-sheet-2'], ['Hạ bàn phím', '«@FocusState» gán «nil»', 18, 'nhap-lieu-4'], ['Màn hình trống', '«ContentUnavailableView»', 19, 'tim-kiem-6'], ['Làm tiếp khi chuyển động xong', '«withAnimation» kèm «completion»', 20, 'chuyen-dong-5'], ['Đếm ngược từng giây', '«Text(timerInterval:)»', 20, 'chuyen-dong-6'], ['Kéo thả dữ liệu', '«.draggable», «.dropDestination»', 22, 'cu-chi-4'], ['Xuất View thành ảnh', '«ImageRenderer»', 23, 've-7'], ['Nút kiểu riêng', '«ButtonStyle»', 24, 'phong-cach-2'], ['Khung dùng lại, nội dung tuỳ nơi', '«@ViewBuilder»', 24, 'phong-cach-3'], ['Chia sẻ, chọn ảnh, bản đồ', '«ShareLink», «PhotosPicker», «Map»', 26, 'he-thong-1'], ['Dùng View của UIKit', '«UIViewRepresentable»', 29, 'uikit-1']])] },
    { t: 'Lỗi hay gặp và nguyên nhân', s: 'Lỗi hay gặp', g: 't', d: [table('Hiện tượng|Thường do|Chương', [['«left side of mutating operator isn\'t mutable»', 'Quên «@State»', 6, 'state-1'], ['Cha đổi mà con không đổi', 'Con chép vào «@State»', 6, 'state-4'], ['App dừng: “No Observable object of type…”', 'Quên «.environment(object)»', 9, 'environment-2'], ['State tự mất', 'Đổi nhánh «if» hoặc đổi «.id»', 10, 'danh-tinh-2'], ['Danh sách nhầm dòng', 'Mã là vị trí', 10, 'danh-tinh-4'], ['Link bấm không đi', 'Thiếu «navigationDestination»', 16, 'dieu-huong-2'], ['Ảnh tràn khung', 'Thiếu «.resizable()»', 5, 'chu-anh-4'], ['Nút to mà chỉ bấm trúng chữ mới ăn', 'Khung và nền nằm ngoài «label»', 5, 'chu-anh-5'], ['Nút thấy rõ mà bấm không ăn', 'Có lớp khác phủ lên trên nút', 22, 'cu-chi-3'], ['Không có chuyển động', 'Đổi dữ liệu ngoài «withAnimation»', 20, 'chuyen-dong-3'], ['Đổ bóng mà không thấy bóng', '«.shadow» đứng trước «.clipShape»', 23, 've-2'], ['Màn trắng khi mất mạng', 'Chưa làm trường hợp lỗi', 25, 'tai-du-lieu-1']]), `
Khi gặp “The compiler is unable to type-check this expression in reasonable time”, thường không phải do biểu thức quá khó mà vì có một lỗi nằm đâu đó trong một «body» dài. Bạn tách «body» thành vài View nhỏ thì lỗi thật sẽ hiện ra.`] },
    { t: 'Những điểm mới từ iOS 26 và iOS 27', s: 'Mới từ iOS 26, 27', g: 't', d: [`
Bài viết và video cách đây một hai năm sẽ không nhắc tới những phần dưới đây. Bảng này gom lại những gì mới mà khoá có dạy:`, table('Từ bản nào, có gì|Dùng để làm gì|Chương', [['iOS 26, «.glassEffect»', 'Phủ Liquid Glass lên phần tự vẽ', 24, 'phong-cach-5'], ['iOS 26, «WebView»', 'Hiện trang web ngay trong app', 26, 'he-thong-4'], ['iOS 26, «.dropDestination» kiểu mới', 'Nhận dữ liệu được kéo thả vào', 22, 'cu-chi-4'], ['Xcode 26, «@Animatable»', 'Cho hình tự vẽ chuyển động', 23, 've-4'], ['iOS 27, «.reorderable()»', 'Kéo đổi thứ tự ở cả lưới và stack', 13, 'danh-sach-6'], ['Xcode 27, «.alert(_:item:)»', 'Mở hộp thoại từ một giá trị optional', 17, 'tab-sheet-3'], ['Xcode 27, «@State» là macro', 'Class đặt trong «@State» chỉ được tạo một lần', 8, 'observable-1'], ['Xcode 27, «#Preview(arguments:)»', 'Xem một View với nhiều dữ liệu cùng lúc', 30, 'kiem-thu-1']]), `
Còn vài phần khoá chưa dùng tới, bạn biết tên để khi cần thì tìm:

- Từ iOS 26, «TextEditor» nhận «AttributedString» nên soạn được chữ đậm, chữ màu. «ToolbarSpacer» tách các nhóm nút trên thanh, «.tabBarMinimizeBehavior» thu nhỏ thanh tab khi cuộn, còn «.tabViewBottomAccessory» đặt thêm một thanh nhỏ ngay trên thanh tab, như thanh bài hát đang phát.
- Từ iOS 27, «.swipeActionsContainer()» cho vuốt dòng cả ở ngoài «List», «ToolbarOverflowMenu» dồn nút phụ vào menu, và «.asyncImageURLSession» cho bạn chỉnh cách «AsyncImage» tải và giữ ảnh.
- Từ iOS 27.1, «ArrangementView» và «.onHingeChange» xếp màn hình theo bản lề của iPhone gập.

! API mới hơn phiên bản iOS thấp nhất mà app hỗ trợ thì phải đặt trong «if #available», như ở chương 0.`] },
    { t: 'Những phần khoá này chưa dạy', s: 'Chưa dạy', g: 't', d: [`
Khoá này dạy phần SwiftUI mà gần như app iPhone nào cũng cần. Những mảng dưới đây nằm ngoài, và mỗi mảng đủ lớn để học riêng:`, table('Mảng|Khi nào cần', [['Widget, Live Activity', 'Hiện giờ chiếu ở màn hình chính, màn khoá. Giao diện vẫn viết bằng SwiftUI'], ['App Intents', 'Cho Siri, Phím tắt và Spotlight gọi được một việc trong app'], ['Thông báo', 'Nhắc khách trước giờ chiếu'], ['Mua hàng trong app', 'Bán gói thành viên. StoreKit có sẵn vài màn mua viết bằng SwiftUI'], ['Mac, Apple Watch, Vision Pro', 'Phần lớn code dùng lại được, nhưng cửa sổ, menu và không gian 3D phải học thêm'], ['App mở tệp tài liệu', 'Làm app soạn thảo, với «DocumentGroup»'], ['Hiệu ứng vẽ bằng Metal', 'Bóp méo, làm nhiễu, pha màu từng điểm ảnh, với «.colorEffect» và «.layerEffect»']]), `
<p>Trang của Apple cho từng mảng: <a href="https://developer.apple.com/documentation/widgetkit">WidgetKit</a>, <a href="https://developer.apple.com/documentation/appintents">App Intents</a>, <a href="https://developer.apple.com/documentation/usernotifications">User Notifications</a>, <a href="https://developer.apple.com/documentation/storekit">StoreKit</a>, <a href="https://developer.apple.com/documentation/swiftui/documents">Documents</a>, <a href="https://developer.apple.com/documentation/swiftui/shader">Shader</a>.</p>`] },
    { t: 'Nguồn chính thức', s: 'Nguồn', g: 't', d: [`
Khoá này viết theo tài liệu của Apple, và mọi đoạn code đều đã được biên dịch với SDK iOS 27.

<ul><li><a href="https://developer.apple.com/documentation/swiftui">SwiftUI</a>: tài liệu đầy đủ</li><li><a href="https://developer.apple.com/documentation/updates/swiftui">SwiftUI updates</a>: có gì mới mỗi năm</li><li><a href="https://developer.apple.com/tutorials/swiftui">SwiftUI Tutorials</a>: bài thực hành của Apple</li><li><a href="https://developer.apple.com/design/human-interface-guidelines">Human Interface Guidelines</a>: thiết kế cho đúng kiểu Apple</li><li><a href="https://developer.apple.com/documentation/ios-ipados-release-notes/ios-ipados-27-release-notes">iOS 27 Release Notes</a></li></ul>

<p>Học tiếp: <a href="../swiftdata/">SwiftData</a> để lưu dữ liệu, <a href="../swift-concurrency/">Swift Concurrency</a> để hiểu kỹ <code>async</code>.</p>`] }],
  quiz: []
});
shotScenes();
