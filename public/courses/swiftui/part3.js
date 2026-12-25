part('Dựng màn hình',
{
  id: 'danh-sach', name: 'Danh sách', sum: 'ForEach tạo dòng, List lo cuộn, chia mục, vuốt để xoá và kéo để đổi chỗ.',
  steps: [
    { t: 'ForEach và List', s: 'List', g: 'k', crop: 'top', d: [`
- **ForEach** tạo một View cho mỗi phần tử. Nó không cuộn, không vẽ khung.
- **List** xếp thành danh sách kiểu iOS: cuộn được, có vạch ngăn, chỉ dựng những dòng đang thấy.

Hai thứ hay đi cùng nhau, nhưng vai khác hẳn: «ForEach» trả lời “**những dòng nào**”, «List» trả lời “**bày ra thế nào**”. Vì vậy «ForEach» dùng được trong «VStack», trong lưới, trong menu.

Kiểu dữ liệu theo «Identifiable» thì SwiftUI biết dòng nào là dòng nào, như đã học ở chương 10.`,
      ui`
struct ContentView: View {
    var body: some View {
        List(Movie.all) { movie in
            MovieRow(movie: movie)
        }
    }
}`] },
    { t: 'Chia mục và đổi kiểu', s: 'Section, listStyle', g: 'm', d: [`
«Section» gom dòng thành nhóm có tiêu đề. «.listStyle» đổi cả dáng danh sách mà không đụng vào nội dung.

Màn Cài đặt của iPhone cũng chỉ là một «List» nhiều «Section». Dùng đồ có sẵn thì bạn được luôn cách cuộn, khoảng cách và cách đọc của VoiceOver mà không phải làm gì.`],
      v: turns('Cùng một danh sách', 'top', x => ui`
struct ContentView: View {
    var body: some View {
        List {
            Section("Đang chiếu") {
                ForEach(Movie.all.prefix(3)) { movie in
                    MovieRow(movie: movie)
                }
            }
            Section("Sắp chiếu") {
                ForEach(Movie.all.suffix(2)) { movie in
                    MovieRow(movie: movie)
                }
            }
        }
        .listStyle(${x})
    }
}`, [
        ['insetGrouped', '.insetGrouped', 'Mặc định trên iPhone: từng nhóm là một thẻ.'],
        ['plain', '.plain', 'Dòng kéo dài hai mép, tiêu đề mục dính lại khi cuộn.'],
        ['sidebar', '.sidebar', 'Dành cho cột bên trái trên iPad. Trên iPhone trông gần như mặc định.']]) },
    { t: 'Vuốt để làm việc', s: 'Vuốt, kéo để tải lại', g: 'm', d: [`
- «.onDelete» gắn vào **ForEach**: vuốt để xoá, đưa cho bạn vị trí các dòng.
- «.swipeActions» gắn vào **dòng**: tự đặt nút, bên trái hoặc phải.
- «.refreshable» gắn vào **List**: kéo xuống để tải lại, vòng xoay tự tắt khi việc «async» xong.

«.onDelete» ngắn nhất khi chỉ cần xoá. Cần nhiều nút, hoặc cần hỏi lại trước khi xoá, thì «.swipeActions».

! Cả ba chỉ **báo** cho bạn biết người dùng muốn gì. Sửa dữ liệu là việc của bạn. Quên sửa thì dòng vừa vuốt sẽ quay lại.`],
      v: ['trace', { title: 'Xoá một phim', code: ui({ shot: 0 })`
struct ContentView: View {
    @State private var movies = Movie.all
    var body: some View {
        List {
            ForEach(movies) { movie in
                MovieRow(movie: movie)
            }
            .onDelete { spots in
                movies.remove(atOffsets: spots)
            }
        }
        .refreshable {
            try? await Task.sleep(for: .seconds(1))
            movies = Movie.all
        }
    }
}`, frames: [
        { l: [4, 5, 6], s: { r: ['Mưa Đầu Mùa', 'Trạm Cuối', 'Người Giữ Đèn'] }, n: 'Mỗi phim một dòng.' },
        { l: [8], s: { r: ['Mưa Đầu Mùa', 'Trạm Cuối', 'Người Giữ Đèn'], w: 1 }, n: 'Vuốt dòng thứ hai rồi bấm Xoá. «spots» chứa vị trí 1.' },
        { l: [9], s: { r: ['Mưa Đầu Mùa', 'Người Giữ Đèn'] }, n: 'Bạn xoá trong **dữ liệu**. Danh sách tự khớp theo, có cả chuyển động.' },
        { l: [12, 13, 14], s: { r: ['Mưa Đầu Mùa', 'Trạm Cuối', 'Người Giữ Đèn'], z: 1 }, n: 'Kéo xuống để tải lại: dữ liệu về đủ, dòng cũ hiện lại.' }] }] },
    { t: 'Kéo để đổi chỗ', s: 'Đổi chỗ', g: 'm', d: [`
Trong «List», cách có từ lâu là «.onMove»: nhấn giữ một dòng rồi kéo.

**Từ iOS 27**, «.reorderable()» và «.reorderContainer» cho kéo đổi chỗ trong **mọi kiểu xếp**, kể cả lưới. Bạn nhận mã của những thứ được kéo và nơi thả:`,
      ui({ shot: 0 })`
struct ContentView: View {
    @State private var movies = Movie.all
    var body: some View {
        VStack(alignment: .leading) {
            ForEach(movies) { movie in
                MovieRow(movie: movie)
            }
            .reorderable()
        }
        .reorderContainer(for: Movie.self) { change in
            let moved = movies.filter {
                change.sources.contains($0.id)
            }
            movies.removeAll {
                change.sources.contains($0.id)
            }
            var spot = movies.endIndex
            if case .before(let id) = change.destination.position {
                spot = movies.firstIndex { $0.id == id } ?? spot
            }
            movies.insert(contentsOf: moved, at: spot)
        }
    }
}`, `
«.swipeActions» cũng dùng được ngoài «List» từ iOS 27, khi bọc vùng cuộn bằng «.swipeActionsContainer()».`,
      apple('documentation/swiftui/displaying-data-in-lists', 'Displaying data in lists', 'documentation/swiftui/view/reordercontainer(for:isenabled:move:)', 'reorderContainer')],
      v: ['tabs', { title: 'Kéo C lên trước A', tabs: [
        { name: 'Trước', s: { r: ['A', 'B', 'C'] }, n: 'Thứ tự lúc đầu.' },
        { name: 'Đang kéo', s: { r: ['▢', 'A', 'B'] }, n: 'SwiftUI tự chừa chỗ trống tại nơi sắp thả.' },
        { name: 'Thả', s: { r: ['C', 'A', 'B'] }, n: '«sources» là [C], «position» là «.before(A)». Bạn sửa mảng theo đó.' }] }] }],
  quiz: [
    { q: 'Vuốt xoá xong dòng cứ hiện lại. Vì sao?', a: ['Chưa xoá trong mảng dữ liệu', 'List bị lỗi', 'Thiếu Section'], c: 0, w: 'Danh sách vẽ theo dữ liệu. Dữ liệu còn thì dòng còn.' },
    { q: '«.onDelete» gắn vào đâu?', a: ['«List»', '«ForEach»', 'Từng dòng'], c: 1, w: 'Muốn tự đặt nút cho từng dòng thì dùng «.swipeActions».' },
    { q: '«ForEach» khác «List» thế nào?', a: ['«ForEach» chỉ tạo View, không cuộn', 'Giống nhau'], c: 0, w: '«ForEach» dùng được trong mọi chỗ chứa.' },
    { q: 'Danh sách có 300 phim, tên trùng nhau được. «ForEach(movies, id: \\.title)» gây ra gì?', a: ['Không sao', 'Hai phim trùng tên bị coi là một dòng, hiện sai và nhầm state', 'Chậm hơn'], c: 1, w: 'Mã phải là duy nhất. Dùng «id» của phim, đừng dùng thứ có thể trùng.' }]
},
{
  id: 'luoi', name: 'Cuộn và lưới', sum: 'Lưới áp phích, cuộn ngang từng tấm, và dựng dần những gì sắp thấy.',
  steps: [
    { t: 'Lưới với LazyVGrid', s: 'LazyVGrid', g: 'k', d: [`
Danh sách một cột hợp với chữ. Áp phích thì người ta muốn liếc nhiều tấm một lúc, nên cần lưới.

Lưới dọc cần biết các **cột**. Cột «.adaptive(minimum:)» tự tính xem nhét được mấy cột: iPhone vài cột, iPad nhiều hơn, không phải sửa gì.

Ba loại cột: «.adaptive» khi muốn “càng nhiều càng tốt”, «.flexible» khi muốn **đúng số cột**, «.fixed» khi cột phải rộng đúng một con số.`],
      v: turns('Khai báo cột', 'top', x => ui`
struct ContentView: View {
    let columns = ${x}
    var body: some View {
        ScrollView {
            LazyVGrid(columns: columns, spacing: 12) {
                ForEach(Movie.all) { movie in
                    Poster(movie: movie)
                }
            }
            .padding()
        }
    }
}`, [
        ['adaptive 100', '[GridItem(.adaptive(minimum: 100))]', 'Mỗi cột ít nhất 100, vừa ba cột.'],
        ['adaptive 160', '[GridItem(.adaptive(minimum: 160))]', 'Cột rộng hơn nên còn hai.'],
        ['cố định và co giãn', '[\n        GridItem(.fixed(90)), GridItem(.flexible())\n    ]', 'Cột đầu rộng đúng 90, cột sau lấy phần còn lại.']]) },
    { t: 'Lazy là dựng dần', s: 'Lazy', g: 'c', d: [`
«VStack» trong «ScrollView» dựng **tất cả** các con ngay từ đầu. «LazyVStack», «LazyVGrid» chỉ dựng những gì **sắp hiện ra**.

Vài chục dòng thì khác biệt không đáng kể. Vài trăm dòng có ảnh thì phải dùng bản lazy, hoặc «List».

~ Rạp không in sẵn vé cho cả năm. In tới suất nào bán suất đó.

! Trong stack lazy, dòng cuộn đi xa có thể bị bỏ cùng «@State» của nó. Thứ gì quan trọng thì để trong dữ liệu.`],
      v: ['tabs', { title: '100 dòng, màn hình thấy 4', tabs: [
        { name: 'VStack', s: { n: 100, z: 0 }, n: 'Dựng đủ 100 dòng trước khi hiện dòng đầu tiên.' },
        { name: 'LazyVStack', s: { n: 5, z: 0 }, n: 'Chỉ dựng phần đang thấy và một ít phía trước.' },
        { name: 'Cuộn xuống', s: { n: 9, z: 1 }, n: 'Cuộn tới đâu dựng tới đó.' }] }] },
    { t: 'Cuộn ngang từng tấm', s: 'Cuộn từng tấm', g: 'm', d: [`
Dải áp phích lướt ngang, dừng ngay ngắn ở mỗi tấm (iOS 17): đánh dấu các đích bằng «.scrollTargetLayout()», rồi «.scrollTargetBehavior(.viewAligned)».`,
      ui`
struct ContentView: View {
    var body: some View {
        ScrollView(.horizontal) {
            LazyHStack(spacing: 16) {
                ForEach(Movie.all) { movie in
                    Poster(movie: movie)
                        .containerRelativeFrame(.horizontal)
                        .scrollTransition { view, phase in
                            view.scaleEffect(
                                phase.isIdentity ? 1 : 0.85)
                        }
                }
            }
            .scrollTargetLayout()
        }
        .scrollTargetBehavior(.viewAligned)
        .contentMargins(.horizontal, 70)
        .scrollIndicators(.hidden)
        .frame(height: 400)
    }
}`, `
- «.contentMargins» chừa lề để hai tấm bên cạnh ló ra.
- «.scrollTransition» đổi dáng khi tấm đi vào hoặc ra khỏi vùng nhìn.

Để hai tấm bên cạnh ló ra là có chủ ý: người dùng nhìn là biết **còn nữa**, không cần mũi tên hay chữ hướng dẫn.`] },
    { t: 'Biết và điều khiển vị trí', s: 'Vị trí cuộn', g: 'm', d: [`
«ScrollPosition» (iOS 18) cho bạn ra lệnh cuộn: về đầu, tới cuối, hoặc tới một mã.

Đây lại là ý quen thuộc: vị trí cuộn cũng là **dữ liệu**. Bạn đổi dữ liệu, màn hình cuộn theo.`,
      ui({ crop: 'low' })`
struct ContentView: View {
    @State private var position = ScrollPosition(edge: .top)
    var body: some View {
        ScrollView {
            LazyVStack(alignment: .leading, spacing: 12) {
                ForEach(1..<60) { row in
                    Text("Hàng ghế \(row)")
                        .font(.title3)
                }
            }
            .padding()
        }
        .scrollPosition($position)
        .safeAreaInset(edge: .bottom) {
            Button("Về đầu") {
                withAnimation { position.scrollTo(edge: .top) }
            }
            .buttonStyle(.borderedProminent)
        }
    }
}`, `
«.safeAreaInset» đặt nút nổi ở đáy và **chừa thêm chỗ cuộn**, nên dòng cuối không bị nút che.`,
      apple('documentation/swiftui/scroll-views', 'Scroll views')] }],
  quiz: [
    { q: 'Lưới tự đổi số cột theo bề ngang thì dùng gì?', a: ['«.fixed»', '«.flexible»', '«.adaptive(minimum:)»'], c: 2, w: 'Nó nhét nhiều cột nhất có thể.' },
    { q: '1000 dòng có ảnh trong «ScrollView», mở lên bị khựng. Làm gì?', a: ['Đổi «VStack» sang «LazyVStack»', 'Thêm «.frame»', 'Bỏ «ForEach»'], c: 0, w: 'Bản lazy chỉ dựng phần sắp thấy.' },
    { q: 'Nút nổi ở đáy che mất dòng cuối. Dùng gì?', a: ['«ZStack»', '«.safeAreaInset(edge: .bottom)»'], c: 1, w: 'Vùng cuộn tự chừa thêm chỗ bằng chiều cao của nút.' },
    { q: 'Trong «LazyVStack», mỗi dòng có nút tim lưu bằng «@State». Cuộn xa rồi quay lại thì tim mất. Sửa ở đâu?', a: ['Đổi «LazyVStack» thành «VStack»', 'Lưu tim trong dữ liệu của phim, không trong state của dòng', 'Thêm «.id(UUID())» cho dòng'], c: 1, w: 'Dòng ở xa có thể bị bỏ cùng state. Yêu thích là một phần của dữ liệu, nên phải nằm trong dữ liệu.' }]
},
{
  id: 'dieu-huong', name: 'Điều hướng', sum: 'Chồng màn hình lên nhau, và điều khiển chồng đó bằng dữ liệu.',
  steps: [
    { t: 'Một chồng màn hình', s: 'NavigationStack', g: 'k', d: [`
**NavigationStack** giữ một chồng màn hình. Bấm «NavigationLink» thì đặt thêm một màn lên trên, bấm Quay lại thì gỡ màn trên cùng.

~ Vào sảnh, vào hành lang, vào phòng chiếu. Muốn ra thì đi ngược đúng đường đó.

Màn ở dưới không mất đi. Nó vẫn nằm đó cùng state của nó, nên quay lại thì danh sách vẫn ở đúng chỗ đã cuộn tới.`],
      v: turns('Hai màn hình', 'top', x => ui`
struct ContentView: View {
    @State private var path: [Movie] = ${x}
    var body: some View {
        NavigationStack(path: $path) {
            List(Movie.all) { movie in
                NavigationLink(value: movie) {
                    MovieRow(movie: movie)
                }
            }
            .navigationTitle("Đang chiếu")
            .navigationDestination(for: Movie.self) { movie in
                Poster(movie: movie)
                    .frame(width: 200)
                    .navigationTitle(movie.title)
            }
        }
    }
}`, [
        ['Danh sách', '[]', 'Chồng chỉ có màn gốc.'],
        ['Bấm một phim', '[Movie.all[2]]', 'Màn chi tiết nằm trên. Nút quay lại tự có.']]) },
    { t: 'Link mang giá trị', s: 'Giá trị và đích', g: 'c', d: [`
Cách cũ là ghi luôn màn đích vào trong link. Danh sách 500 phim thì có 500 màn chi tiết được tạo ra, dù khách chỉ xem một.

Cách mới tách làm hai: link chỉ nói **đi với giá trị nào**, còn «.navigationDestination(for:)» nói **kiểu đó mở màn nào**.

Nhờ vậy màn đích chỉ được dựng khi thật sự bấm, và mọi chỗ trong app cùng dẫn tới một màn bằng một cách.

- Giá trị phải theo «Hashable».
- Đặt «navigationDestination» bên trong stack, **ngoài** «List» và các stack lazy.`],
      v: ['trace', { title: 'Từ bấm tới mở', code: ui({ shot: 0 })`
struct ContentView: View {
    @State private var path: [Movie] = []
    var body: some View {
        NavigationStack(path: $path) {
            List(Movie.all) { movie in
                NavigationLink(movie.title, value: movie)
            }
            .navigationDestination(for: Movie.self) { movie in
                Text("Chi tiết \(movie.title)")
            }
        }
    }
}`, frames: [
        { l: [2, 4], s: { p: [] }, n: '«path» rỗng: đang ở màn gốc.' },
        { l: [6], s: { p: ['Trạm Cuối'] }, n: 'Bấm link: phim đó được thêm vào cuối «path».' },
        { l: [8, 9], s: { p: ['Trạm Cuối'], d: 1 }, n: 'SwiftUI tìm đích dành cho kiểu «Movie» và dựng màn chi tiết.' },
        { l: [2], s: { p: [] }, n: 'Bấm Quay lại: phần tử cuối bị gỡ khỏi «path».' }] }] },
    { t: 'Điều khiển bằng path', s: 'path', g: 'm', d: [`
Khách bấm vào thông báo “Vé của bạn sẵn sàng”. App phải mở thẳng màn vé, cách màn gốc ba lớp. Không thể giả vờ bấm ba cái link được.

May là «path» chỉ là một **mảng**. Sửa mảng là đi tới màn khác:

- «path.append(movie)»: mở thêm một màn.
- «path = []»: về thẳng màn gốc.
- Gán cả mảng: mở sẵn nhiều lớp, dùng khi app được mở từ một đường link.

Có enum rồi thì mọi đường đi trong app nằm ở một chỗ, và thêm màn mới mà quên xử lý là trình biên dịch nhắc ngay.

Nhiều kiểu màn khác nhau thì gom vào một enum:`,
      ui({ shot: 0 })`
enum Screen: Hashable {
    case movie(Movie)
    case seats(Movie)
    case done
}

struct ContentView: View {
    @State private var path: [Screen] = []
    var body: some View {
        NavigationStack(path: $path) {
            Button("Xem Trạm Cuối") {
                path.append(.movie(Movie.all[1]))
            }
            .navigationDestination(for: Screen.self) { screen in
                switch screen {
                case .movie(let movie):
                    Button("Chọn ghế \(movie.title)") {
                        path.append(.seats(movie))
                    }
                case .seats:
                    Button("Giữ vé") { path.append(.done) }
                case .done:
                    Button("Về đầu") { path = [] }
                }
            }
        }
    }
}`],
      v: ['tabs', { title: 'Chồng màn hình là một mảng', tabs: [
        { name: 'Gốc', s: { p: [] }, n: '«path = []»' },
        { name: 'Xem phim', s: { p: ['phim'] }, n: '«path = [.movie]»' },
        { name: 'Chọn ghế', s: { p: ['phim', 'ghế'] }, n: '«path = [.movie, .seats]»' },
        { name: 'Xong', s: { p: ['phim', 'ghế', 'xong'] }, n: '«path = [.movie, .seats, .done]». Bấm “Về đầu” là gán mảng rỗng.' }] }] },
    { t: 'iPad và cửa sổ rộng', s: 'SplitView', g: 'm', d: [`
**NavigationSplitView** đặt danh sách và chi tiết cạnh nhau khi đủ rộng. Trên iPhone nó tự gập lại thành một chồng.

Để ý: không có lệnh “mở màn chi tiết” nào cả. Bạn chỉ nói **đang chọn phim nào**, còn đặt cạnh nhau hay chồng lên nhau là tuỳ chỗ rộng hẹp.

Việc chọn được giữ trong một «@State» optional:`,
      ui`
struct ContentView: View {
    @State private var picked: Movie? = Movie.all[3]
    var body: some View {
        NavigationSplitView {
            List(Movie.all, selection: $picked) { movie in
                NavigationLink(value: movie) {
                    MovieRow(movie: movie)
                }
            }
            .navigationTitle("Đang chiếu")
        } detail: {
            if let picked {
                Poster(movie: picked)
                    .frame(width: 200)
                    .navigationTitle(picked.title)
            } else {
                Text("Chọn một phim")
            }
        }
    }
}`, `
Trong ảnh là iPhone: có sẵn phim được chọn nên app mở luôn màn chi tiết.`,
      apple('documentation/swiftui/understanding-the-navigation-stack', 'Understanding the navigation stack')], crop: 'full' }],
  quiz: [
    { q: 'Muốn từ màn thứ ba về thẳng màn đầu thì làm gì?', a: ['Gọi «dismiss()» ba lần', 'Gán «path = []»'], c: 1, w: 'Chồng màn hình là một mảng, xoá mảng là về gốc.' },
    { q: 'Bấm «NavigationLink(value:)» mà không có gì xảy ra. Thường do đâu?', a: ['Chưa có «navigationDestination» cho kiểu đó', 'Thiếu «@State»', 'List quá dài'], c: 0, w: 'Link chỉ mang giá trị, phải có nơi nói kiểu đó mở màn nào.' },
    { q: '«NavigationSplitView» trên iPhone ra sao?', a: ['Lỗi', 'Hai cột rất hẹp', 'Gập thành một chồng'], c: 2, w: 'Cùng một code chạy cho cả hai.' },
    { q: 'Đặt vé xong, khách bấm Quay lại thì lại rơi vào màn thanh toán cũ. Sửa thế nào?', a: ['Ẩn nút Quay lại ở mọi màn', 'Đặt vé xong thì gán «path» chỉ còn màn vé, bỏ các màn thanh toán', 'Dùng «dismiss» ba lần'], c: 1, w: 'Chồng màn hình là dữ liệu. Muốn sau lưng khách không còn màn thanh toán thì gỡ chúng khỏi mảng.' }]
},
{
  id: 'tab-sheet', name: 'Tab và cửa sổ tạm', sum: 'Chia app thành tab, mở tấm trượt lên, hỏi lại trước khi xoá.',
  steps: [
    { t: 'TabView', s: 'Tab', g: 'k', crop: 'full', d: [`
**TabView** chia app thành vài khu ngang hàng. Mỗi khu có «NavigationStack» **riêng**, nên đổi tab rồi quay về vẫn ở đúng chỗ cũ.

! Đừng bọc cả «TabView» trong một «NavigationStack». Khi đó đẩy một màn là che luôn thanh tab, và các tab dùng chung một chồng.`,
      ui({ crop: 'full' })`
struct ContentView: View {
    @State private var tab = "phim"
    var body: some View {
        TabView(selection: $tab) {
            Tab("Phim", systemImage: "film", value: "phim") {
                NavigationStack {
                    List(Movie.all) { MovieRow(movie: $0) }
                        .navigationTitle("Đang chiếu")
                }
            }
            Tab("Vé", systemImage: "ticket", value: "ve") {
                Text("Chưa có vé")
            }
            .badge(2)
            Tab(value: "tim", role: .search) {
                Text("Tìm phim")
            }
        }
    }
}`, `
«Tab» có từ iOS 18. Code cũ dùng «.tabItem». Từ iOS 26, thanh tab nổi trên nội dung và có thể thu nhỏ khi cuộn bằng «.tabBarMinimizeBehavior(.onScrollDown)».`] },
    { t: 'Sheet: tấm trượt lên', s: 'sheet', g: 'm', d: [`
**Sheet** dùng cho một việc ngắn, xong thì đóng. Mở bằng một giá trị: có giá trị thì hiện, «nil» thì đóng.

Vì sao mở bằng **giá trị** thay vì «Bool»? Dùng «Bool» thì phải giữ thêm một biến “phim nào”, và hai biến đó có lúc lệch nhau: sheet đã mở mà phim còn trống. Một giá trị optional nói được cả hai điều.`],
      v: turns('Chiều cao của sheet', 'full', x => ui`
struct ContentView: View {
    @State private var picked: Movie? = Movie.all[0]
    var body: some View {
        List(Movie.all) { movie in
            Button { picked = movie } label: {
                MovieRow(movie: movie)
            }
            .buttonStyle(.plain)
        }
        .sheet(item: $picked) { movie in
            VStack(spacing: 16) {
                Poster(movie: movie).frame(width: 120)
                Text(movie.title).font(.title2)
            }
            .padding()${x}
        }
    }
}`, [
        ['Mặc định', '', 'Gần kín màn hình. Vuốt xuống để đóng, «picked» tự về «nil».'],
        ['Nửa màn', '\n            .presentationDetents([.medium, .large])', 'Mở ở mức nửa màn, kéo lên thì lớn hết cỡ.'],
        ['Thấp', '\n            .presentationDetents([.height(320)])', 'Chiều cao cố định, hợp cho nội dung ngắn.']]) },
    { t: 'Hỏi lại và báo lỗi', s: 'alert, confirmation', g: 'm', d: [`
- **alert**: báo một điều cần biết ngay, hoặc hỏi một câu quan trọng.
- **confirmationDialog**: cho chọn giữa vài việc, thường trước khi xoá.

! Hộp thoại chặn mọi việc khác của người dùng. Báo “Đã lưu” thì đừng dùng alert, hiện một dòng chữ nhỏ là đủ. Để dành alert cho thứ **không lấy lại được**.`,
      ui({ crop: 'full' })`
struct ContentView: View {
    @State private var asking = true
    var body: some View {
        Button("Huỷ vé") { asking = true }
            .alert("Huỷ vé này?", isPresented: $asking) {
                Button("Huỷ vé", role: .destructive) { }
                Button("Giữ lại", role: .cancel) { }
            } message: {
                Text("Bạn sẽ được hoàn 90.000đ.")
            }
    }
}`, `
Bấm nút nào thì hộp thoại cũng tự đóng và «asking» về «false».`], crop: 'full' },
    { t: 'Chọn kiểu nào', s: 'Chọn cách mở', g: 'q', d: [`
Quy tắc: đi **sâu hơn** vào cùng một chuyện thì đẩy màn mới. Một **việc riêng**, làm xong rồi quay lại thì dùng sheet.`,
      apple('documentation/swiftui/modal-presentations', 'Modal presentations', 'documentation/swiftui/tabview', 'TabView')],
      v: ['decide', { title: 'Mở màn hình này bằng gì?', nodes: {
        start: { q: 'Đây có phải một khu chính của app, lúc nào cũng cần tới?', y: 'tab', n: 'deep' },
        deep: { q: 'Có phải xem kỹ hơn thứ vừa bấm?', y: 'push', n: 'ask' },
        ask: { q: 'Chỉ là một câu hỏi hay thông báo ngắn?', y: 'warn', n: 'full' },
        full: { q: 'Có cần che kín màn hình, như xem phim hay đăng nhập?', y: 'cover', n: 'sheet' },
        tab: { r: 'Tab', d: 'Một mục trong «TabView».' }, push: { r: 'NavigationLink', d: 'Đẩy thêm một màn lên chồng.' },
        warn: { r: 'alert', d: 'Hoặc «confirmationDialog» khi có vài lựa chọn.' },
        cover: { r: 'fullScreenCover', d: 'Phải tự làm nút đóng, vì không vuốt xuống được.' },
        sheet: { r: 'sheet', d: 'Thêm «.presentationDetents» nếu nội dung ngắn.' } } }] }],
  quiz: [
    { q: 'Mỗi tab có một «NavigationStack» riêng để làm gì?', a: ['Bắt buộc theo cú pháp', 'Giữ vị trí riêng của từng tab', 'Chạy nhanh hơn'], c: 1, w: 'Đổi tab rồi về vẫn ở màn đang xem.' },
    { q: '«.sheet(item: $picked)», người dùng vuốt đóng. «picked» bằng gì?', a: ['Giữ nguyên', '«nil»'], c: 1, w: 'SwiftUI ghi ngược qua binding.' },
    { q: 'Màn chọn bộ lọc rồi bấm Áp dụng nên mở bằng gì?', a: ['Sheet', 'Tab', 'Alert'], c: 0, w: 'Một việc riêng, làm xong thì quay lại.' },
    { q: '«.sheet(isPresented: $show)» với «picked!» bên trong thỉnh thoảng crash. Cách chắc chắn hơn?', a: ['Đợi một giây rồi mới mở', 'Dùng «.sheet(item: $picked)»', 'Dùng «fullScreenCover»'], c: 1, w: 'Với «item», sheet chỉ mở khi có phim và đưa thẳng phim đó cho bạn. Không còn hai biến để lệch nhau.' }]
},
{
  id: 'nhap-lieu', name: 'Nhập liệu', sum: 'Form, ô chữ, bàn phím và báo lỗi đúng lúc.',
  steps: [
    { t: 'Form xếp sẵn cho bạn', s: 'Form', g: 'k', crop: 'full', d: [`
Màn đặt vé có năm sáu ô nhập khác nhau. Tự căn từng nhãn, từng khoảng cách thì lâu, và vẫn không giống app của Apple.

**Form** là danh sách dành cho ô nhập. Đặt «TextField», «Toggle», «Picker», «DatePicker» vào là có dáng chuẩn iOS.`,
      ui({ crop: 'full' })`
struct ContentView: View {
    @State private var name = "An"
    @State private var seats = 2
    @State private var room = "Thường"
    @State private var popcorn = true
    @State private var day = Date(timeIntervalSince1970: 1_800_000_000)
    var body: some View {
        Form {
            Section("Người đặt") {
                TextField("Họ tên", text: $name)
            }
            Section("Suất chiếu") {
                DatePicker("Ngày", selection: $day,
                           displayedComponents: .date)
                Picker("Phòng", selection: $room) {
                    ForEach(["Thường", "IMAX"], id: \.self) {
                        Text($0)
                    }
                }
                Stepper("Ghế: \(seats)", value: $seats, in: 1...8)
                Toggle("Bắp rang", isOn: $popcorn)
            }
            Button("Đặt vé") { }
        }
    }
}`] },
    { t: 'Ô chữ và bàn phím', s: 'TextField', g: 'm', d: [`
Nói rõ ô này nhập **loại gì**, bàn phím và tự điền sẽ hợp theo:

- «.keyboardType(.phonePad)»: bàn phím nào hiện ra.
- «.textContentType(.telephoneNumber)»: gợi ý điền sẵn từ danh bạ.
- «.textInputAutocapitalization», «.autocorrectionDisabled()»: viết hoa và sửa lỗi.
- «SecureField»: ô mật khẩu.
- «format:»: gõ chữ, nhận về số.

Làm đúng phần này thì khách đặt vé chỉ bằng vài cú chạm: số điện thoại tự điền, bàn phím số hiện đúng lúc. Không ai để ý, nhưng thiếu thì ai cũng thấy khó chịu.

! «.keyboardType(.phonePad)» chỉ đổi bàn phím. Khách vẫn **dán** chữ vào được, nên vẫn phải kiểm tra.`,
      ui({ shot: 0 })`
struct ContentView: View {
    @State private var phone = ""
    @State private var email = ""
    @State private var budget = 200
    var body: some View {
        Form {
            TextField("Số điện thoại", text: $phone)
                .keyboardType(.phonePad)
                .textContentType(.telephoneNumber)
            TextField("Email", text: $email)
                .keyboardType(.emailAddress)
                .textInputAutocapitalization(.never)
                .autocorrectionDisabled()
            TextField("Ngân sách", value: $budget,
                      format: .number)
        }
    }
}`],
      v: ['sorter', { title: 'Có nên đặt không?', ask: 'Nên tắt tự sửa lỗi chính tả ở ô này?', yes: 'Tắt', no: 'Để nguyên', items: [
        { txt: 'Email', yes: true, why: 'Địa chỉ không phải từ có nghĩa, bị sửa là hỏng.' },
        { txt: 'Lời nhắn cho rạp', yes: false, why: 'Là câu văn, sửa lỗi có ích.' },
        { txt: 'Mã giảm giá', yes: true, why: 'Đi kèm «.textInputAutocapitalization(.characters)» càng tốt.' }] }] },
    { t: 'Con trỏ đang ở ô nào', s: '@FocusState', g: 'm', d: [`
**@FocusState** cho biết và điều khiển ô đang được nhập. Gán «nil» thì bàn phím hạ xuống.

Lại vẫn là ý cũ: con trỏ ở đâu cũng là dữ liệu. Muốn hạ bàn phím, bạn không ra lệnh cho bàn phím, mà nói “không ô nào đang được nhập”.`],
      v: ['trace', { title: 'Bấm Return để sang ô sau', code: ui({ shot: 0 })`
struct ContentView: View {
    enum Field { case name, phone }
    @State private var name = ""
    @State private var phone = ""
    @FocusState private var focus: Field?
    var body: some View {
        Form {
            TextField("Tên", text: $name)
                .focused($focus, equals: .name)
                .submitLabel(.next)
                .onSubmit { focus = .phone }
            TextField("Điện thoại", text: $phone)
                .focused($focus, equals: .phone)
                .onSubmit { focus = nil }
        }
        .onAppear { focus = .name }
    }
}`, frames: [
        { l: [16], s: { f: 'name' }, n: 'Màn hình hiện ra, con trỏ vào ngay ô Tên.' },
        { l: [9, 10], s: { f: 'name', a: 'An' }, n: 'Gõ tên. Phím Return hiện chữ “Tiếp”.' },
        { l: [11], s: { f: 'phone', a: 'An' }, n: 'Bấm Return: đổi «focus», con trỏ nhảy sang ô sau, bàn phím không hạ.' },
        { l: [14], s: { f: 'nil', a: 'An', b: '090…' }, n: 'Xong ô cuối: gán «nil», bàn phím hạ xuống.' }] }] },
    { t: 'Kiểm tra và báo lỗi', s: 'Kiểm tra', g: 'm', d: [`
Tính “hợp lệ chưa” từ dữ liệu, khoá nút khi chưa đủ. Báo lỗi **sau khi** người dùng đã gõ, đừng đỏ ngay từ đầu.

~ Nhân viên quầy đợi bạn đọc xong số điện thoại rồi mới nói “thiếu một số”. Không ai ngắt lời từ chữ số đầu tiên.`,
      ui({ crop: 'top' })`
struct ContentView: View {
    @State private var phone = "0901"
    private var isValid: Bool {
        phone.count == 10 && phone.allSatisfy(\.isNumber)
    }
    var body: some View {
        Form {
            Section {
                TextField("Số điện thoại", text: $phone)
            } footer: {
                if !phone.isEmpty && !isValid {
                    Text("Số điện thoại gồm 10 chữ số.")
                        .foregroundStyle(.red)
                }
            }
            Button("Đặt vé") { }
                .disabled(!isValid)
        }
    }
}`,
      apple('documentation/swiftui/focus', 'Focus')], crop: 'top' }],
  quiz: [
    { q: 'Làm sao hạ bàn phím bằng code?', a: ['Gán «focus = nil»', 'Gọi «dismiss()»', 'Không làm được'], c: 0, w: 'Không ô nào giữ con trỏ thì bàn phím hạ.' },
    { q: '«isValid» nên là gì?', a: ['«@State»', 'Computed property'], c: 1, w: 'Nó tính ra được từ ô nhập.' },
    { q: '«.textContentType» để làm gì?', a: ['Chặn chữ sai', 'Giúp hệ thống gợi ý điền sẵn', 'Đổi màu chữ'], c: 1, w: 'Nó không kiểm tra gì cả, chỉ gợi ý.' },
    { q: 'Nút Đặt vé bị khoá mà khách không hiểu vì sao. Thiếu gì?', a: ['Một alert khi mở màn hình', 'Dòng giải thích ô nào chưa đúng, hiện sau khi khách đã gõ', 'Bỏ kiểm tra đi'], c: 1, w: 'Khoá nút mà không nói lý do thì khách bí. Phải chỉ đúng ô và đúng lỗi.' }]
},
{
  id: 'tim-kiem', name: 'Tìm kiếm và thanh công cụ', sum: 'Ô tìm có sẵn, nút trên thanh, và màn hình khi không có gì.',
  steps: [
    { t: 'searchable', s: 'Ô tìm kiếm', g: 'm', d: [`
«.searchable» gắn ô tìm kiếm vào thanh điều hướng. Nó chỉ **đưa chữ cho bạn**, việc lọc là của bạn.

Việc lọc viết thành computed property như ở chương 6: danh sách gốc giữ nguyên, «found» tính ra từ chữ đang gõ. Đừng xoá bớt mảng gốc khi lọc, vì xoá chữ đi là không lấy lại được.`,`
! Tiếng Việt có một chỗ hở: máy coi **đ** là chữ khác **d**, nên gõ “den” không ra “Đèn”. Đổi đ thành d ở cả hai phía rồi mới so:`,
      swift({ run: 'false\ntrue' })`
import Foundation

func plain(_ text: String) -> String {
    text.replacingOccurrences(of: "đ", with: "d")
        .replacingOccurrences(of: "Đ", with: "D")
}

let title = "Người Giữ Đèn"
print(title.localizedStandardContains("den"))
print(plain(title).localizedStandardContains("den"))`],
      v: turns('Gõ vào ô tìm', 'full', x => ui`
struct ContentView: View {
    @State private var text = "${x}"
    private var found: [Movie] {
        text.isEmpty ? Movie.all : Movie.all.filter {
            $0.title.localizedStandardContains(text)
        }
    }
    var body: some View {
        NavigationStack {
            List(found) { MovieRow(movie: $0) }
                .navigationTitle("Phim")
                .searchable(text: $text, prompt: "Tên phim")
                .overlay {
                    if found.isEmpty {
                        ContentUnavailableView.search(text: text)
                    }
                }
        }
    }
}`, [
        ['Chưa gõ', '', 'Ô trống thì hiện tất cả.'],
        ['Gõ “mua”', 'mua', 'Gõ “mua” vẫn ra “Mưa”: «localizedStandardContains» bỏ qua hoa thường và dấu của nguyên âm.'],
        ['Không thấy', 'xyz', '«ContentUnavailableView.search» là màn hình trống có sẵn cho việc tìm.']]) },
    { t: 'Nút trên thanh', s: 'toolbar', g: 'm', d: [`
«.toolbar» khai báo nút theo **ý nghĩa**, hệ thống tự đặt chỗ cho đúng kiểu máy:

Vì sao không ghi “góc phải”? Nút Xong trên iPhone nằm bên phải, trên máy khác có thể nằm chỗ khác. Nói ý nghĩa thì mỗi máy tự đặt đúng thói quen của nó.

- «.topBarTrailing»: góc trên bên phải.
- «.cancellationAction», «.confirmationAction»: nút Huỷ và Xong của một sheet.
- «.bottomBar»: thanh dưới.`,
      ui({ crop: 'full' })`
struct ContentView: View {
    var body: some View {
        NavigationStack {
            List(Movie.all) { MovieRow(movie: $0) }
                .navigationTitle("Phim")
                .toolbar {
                    ToolbarItem(placement: .topBarTrailing) {
                        Button("Lọc", systemImage:
                            "line.3.horizontal.decrease") { }
                    }
                    ToolbarItem(placement: .bottomBar) {
                        Button("Gần tôi", systemImage:
                            "location") { }
                    }
                }
        }
    }
}`, `
Từ iOS 27, khi thanh chật thì nút phụ tự gom vào menu “…”. «.visibilityPriority» cho biết nút nào phải giữ lại.`], crop: 'full' },
    { t: 'Menu và bộ lọc', s: 'Menu', g: 'm', crop: 'top', d: [`
Lọc theo thể loại, sắp theo giờ, chỉ hiện phim còn vé… Bày hết ra thì thanh công cụ không đủ chỗ.

«Menu» gom nhiều lựa chọn vào một nút. Đặt một «Picker» bên trong là có dấu tích ở mục đang chọn.`,
      ui({ crop: 'top' })`
struct ContentView: View {
    @State private var genre = "Phiêu lưu"
    private let genres = ["Tất cả", "Phiêu lưu", "Hài"]
    private var shown: [Movie] {
        Movie.all.filter {
            genre == "Tất cả" || $0.genre == genre
        }
    }
    var body: some View {
        NavigationStack {
            List(shown) { MovieRow(movie: $0) }
                .navigationTitle(genre)
                .toolbar {
                    Menu("Thể loại", systemImage: "tag") {
                        Picker("Thể loại", selection: $genre) {
                            ForEach(genres, id: \.self) {
                                Text($0)
                            }
                        }
                    }
                }
        }
    }
}`] },
    { t: 'Khi không có gì để hiện', s: 'Màn hình trống', g: 'm', d: [`
Màn hình trắng làm người dùng tưởng app hỏng. **ContentUnavailableView** nói rõ vì sao trống và nên làm gì tiếp.

Có ba kiểu trống, và mỗi kiểu cần một lời khác: **chưa có gì** (mời làm việc đầu tiên), **tìm không ra** (gợi ý đổi chữ), **tải hỏng** (cho nút thử lại).`,
      ui`
struct ContentView: View {
    var body: some View {
        ContentUnavailableView {
            Label("Chưa có vé", systemImage: "ticket")
        } description: {
            Text("Vé bạn đặt sẽ nằm ở đây.")
        } actions: {
            Button("Xem phim đang chiếu") { }
                .buttonStyle(.borderedProminent)
        }
    }
}`,
      apple('documentation/swiftui/search', 'Search', 'documentation/swiftui/toolbars', 'Toolbars')] }],
  quiz: [
    { q: '«.searchable» có tự lọc danh sách không?', a: ['Có', 'Không, bạn lọc theo chữ nó đưa'], c: 1, w: 'Nó chỉ lo ô nhập.' },
    { q: 'Vì sao dùng «localizedStandardContains»?', a: ['Nhanh hơn', 'Bỏ qua hoa thường và dấu', 'Bắt buộc'], c: 1, w: 'Người dùng hay gõ không dấu.' },
    { q: 'Nút Xong của một sheet nên đặt ở đâu?', a: ['«.confirmationAction»', '«.bottomBar»', 'Tự đặt bằng «HStack»'], c: 0, w: 'Nói ý nghĩa, hệ thống lo vị trí và kiểu chữ.' },
    { q: 'Khách gõ “trạm”, xoá đi, và danh sách chỉ còn một phim. Lỗi ở đâu?', a: ['Code đã gán kết quả lọc đè lên mảng gốc', '«.searchable» bị hỏng', 'Thiếu «ContentUnavailableView»'], c: 0, w: 'Lọc là **tính ra** một danh sách khác. Mảng gốc phải còn nguyên để quay lại.' }]
});
