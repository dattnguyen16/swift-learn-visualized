part('Dựng màn hình',
{
  id: 'danh-sach', name: 'Danh sách', sum: 'ForEach tạo ra các dòng, List lo phần cuộn, chia mục, vuốt để xoá và kéo để đổi chỗ.',
  steps: [
    { t: 'ForEach và List khác nhau thế nào', s: 'ForEach và List', g: 'k', crop: 'top', d: [`
Hai cái tên này hay đi cùng nhau nên dễ bị lẫn, nhưng chúng làm hai việc khác hẳn:

- **ForEach** tạo ra một View cho mỗi phần tử. Nó không cuộn và cũng không vẽ khung.
- **List** xếp các View thành danh sách kiểu iOS, cuộn được, có vạch ngăn, và chỉ dựng những dòng đang thấy.

Nói cách khác, «ForEach» quyết định **có những dòng nào**, còn «List» quyết định **bày chúng ra thế nào**. Vì vậy bạn cũng dùng được «ForEach» trong «VStack», trong lưới hay trong menu.`, ui`
struct ContentView: View {
    var body: some View {
        List(Movie.all) { movie in
            MovieRow(movie: movie)
        }
    }
}`, `
Khi kiểu dữ liệu theo «Identifiable», SwiftUI biết dòng nào là dòng nào, như bạn đã học ở chương 10.`] },
    { t: 'Chia mục và đổi kiểu danh sách', s: 'Section, listStyle', g: 'm', d: [`
«Section» gom các dòng thành nhóm có tiêu đề, còn «.listStyle» đổi dáng của cả danh sách mà không đụng tới nội dung.

Màn hình Cài đặt trên iPhone cũng chỉ là một «List» có nhiều «Section». Khi dùng đồ có sẵn như vậy, bạn được luôn cách cuộn, khoảng cách và cách VoiceOver đọc mà không phải làm gì thêm.`],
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
    { t: 'Vuốt để xoá, kéo xuống để tải lại', s: 'Vuốt, kéo để tải lại', g: 'm', d: [`
Có ba thao tác quen thuộc trên danh sách, và mỗi thao tác gắn vào một nơi khác nhau:

- «.onDelete» gắn vào **ForEach**. Người dùng vuốt để xoá, còn bạn nhận được vị trí các dòng.
- «.swipeActions» gắn vào **từng dòng**. Bạn tự đặt các nút, ở bên trái hoặc bên phải.
- «.refreshable» gắn vào **List**. Người dùng kéo xuống để tải lại, và vòng xoay tự tắt khi việc «async» xong.

Nếu chỉ cần xoá thì «.onDelete» ngắn nhất. Khi cần nhiều nút, hoặc muốn hỏi lại trước khi xoá, bạn dùng «.swipeActions».

! Cả ba chỉ **báo** cho bạn biết người dùng muốn gì, còn sửa dữ liệu là việc của bạn. Nếu quên sửa, dòng vừa vuốt sẽ quay lại chỗ cũ.`],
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
        { l: [8], s: { r: ['Mưa Đầu Mùa', 'Trạm Cuối', 'Người Giữ Đèn'], w: 1 }, n: 'Người dùng vuốt dòng thứ hai rồi bấm Xoá. «spots» chứa vị trí 1.' },
        { l: [9], s: { r: ['Mưa Đầu Mùa', 'Người Giữ Đèn'] }, n: 'Bạn xoá phần tử trong **dữ liệu**, và danh sách tự khớp theo, có cả chuyển động.' },
        { l: [12, 13, 14], s: { r: ['Mưa Đầu Mùa', 'Trạm Cuối', 'Người Giữ Đèn'], z: 1 }, n: 'Kéo xuống để tải lại thì dữ liệu về đủ, nên dòng cũ hiện lại.' }] }] },
    { t: 'Kéo để đổi thứ tự các dòng', s: 'Đổi thứ tự', g: 'm', d: [`
Trong «List», cách quen thuộc là «.onMove»: người dùng nhấn giữ một dòng rồi kéo tới chỗ mới.

**Từ iOS 27**, «.reorderable()» và «.reorderContainer» cho kéo đổi chỗ trong **mọi kiểu xếp**, kể cả lưới. Bạn nhận được mã của những phần tử được kéo và nơi thả chúng:`, ui({ shot: 0 })`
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
Cũng từ iOS 27, «.swipeActions» dùng được cả ngoài «List», miễn là bạn bọc vùng cuộn bằng «.swipeActionsContainer()».`, apple('documentation/swiftui/displaying-data-in-lists', 'Displaying data in lists', 'documentation/swiftui/view/reordercontainer(for:isenabled:move:)', 'reorderContainer')],
      v: ['tabs', { title: 'Kéo C lên trước A', tabs: [
        { name: 'Trước', s: { r: ['A', 'B', 'C'] }, n: 'Thứ tự lúc đầu.' },
        { name: 'Đang kéo', s: { r: ['▢', 'A', 'B'] }, n: 'SwiftUI tự chừa chỗ trống tại nơi sắp thả.' },
        { name: 'Thả', s: { r: ['C', 'A', 'B'] }, n: '«sources» là [C] còn «position» là «.before(A)». Bạn dựa vào đó để sửa mảng.' }] }] }],
  quiz: [
    { q: 'Người dùng vuốt xoá xong mà dòng đó cứ hiện lại. Vì sao?', a: ['Chưa xoá trong mảng dữ liệu', 'List bị lỗi', 'Thiếu Section'], c: 0, w: 'Danh sách được vẽ theo dữ liệu, nên dữ liệu còn thì dòng vẫn còn.' },
    { q: '«.onDelete» gắn vào đâu?', a: ['«List»', '«ForEach»', 'Từng dòng'], c: 1, w: 'Còn khi muốn tự đặt nút cho từng dòng thì bạn dùng «.swipeActions».' },
    { q: '«ForEach» khác «List» thế nào?', a: ['«ForEach» chỉ tạo View, không cuộn', 'Giống nhau'], c: 0, w: 'Vì vậy bạn dùng được «ForEach» bên trong mọi loại View chứa, không riêng gì «List».' },
    { q: 'Danh sách có 300 phim và có thể có phim trùng tên. Viết «ForEach(movies, id: \\.title)» thì sao?', a: ['Không sao', 'Hai phim trùng tên bị coi là một dòng, hiện sai và nhầm state', 'Chậm hơn'], c: 1, w: 'Mã phải là duy nhất, nên bạn dùng «id» của phim chứ đừng dùng một giá trị có thể trùng.' }]
},
{
  id: 'luoi', name: 'Cuộn và lưới', sum: 'Lưới áp phích, cuộn ngang từng tấm, và chỉ dựng những gì sắp hiện ra.',
  steps: [
    { t: 'Xếp áp phích thành lưới', s: 'LazyVGrid', g: 'k', d: [`
Danh sách một cột hợp với chữ. Còn với áp phích, người ta thích liếc nhiều tấm cùng lúc, nên bạn cần một cái lưới.

Khi tạo lưới dọc, bạn phải mô tả các **cột**. Có ba loại:

- «.adaptive(minimum:)» xếp được bao nhiêu cột thì xếp bấy nhiêu, nên iPhone có vài cột còn iPad có nhiều hơn mà bạn không phải sửa gì.
- «.flexible» dùng khi bạn muốn **đúng một số cột** nhất định.
- «.fixed» dùng khi cột phải rộng đúng một con số.`],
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
    { t: 'Lazy chỉ dựng những gì sắp hiện ra', s: 'Lazy', g: 'c', d: [`
«VStack» đặt trong «ScrollView» dựng **tất cả** các View con ngay từ đầu. Còn «LazyVStack» và «LazyVGrid» chỉ dựng những gì **sắp hiện ra**.

Với vài chục dòng, bạn sẽ không thấy khác biệt gì. Với vài trăm dòng có ảnh thì phải dùng bản lazy, hoặc dùng «List».

~ Rạp không in sẵn vé cho cả năm, mà sắp bán tới suất nào thì in suất đó.

! Trong stack lazy, một dòng đã cuộn đi xa có thể bị bỏ cùng với «@State» của nó. Vì vậy những gì quan trọng thì bạn nên lưu trong dữ liệu.`],
      v: ['tabs', { title: '100 dòng, màn hình thấy 4', tabs: [
        { name: 'VStack', s: { n: 100, z: 0 }, n: 'Phải dựng đủ 100 dòng rồi mới hiện được dòng đầu tiên.' },
        { name: 'LazyVStack', s: { n: 5, z: 0 }, n: 'Chỉ dựng những dòng đang thấy và một ít ở phía trước.' },
        { name: 'Cuộn xuống', s: { n: 9, z: 1 }, n: 'Người dùng cuộn tới đâu thì dựng tới đó.' }] }] },
    { t: 'Cuộn ngang từng tấm', s: 'Cuộn từng tấm', g: 'm', d: [`
Bạn có thể làm một dải áp phích lướt ngang và luôn dừng ngay ngắn ở từng tấm (iOS 17). Trước hết đánh dấu các điểm dừng bằng «.scrollTargetLayout()», rồi thêm «.scrollTargetBehavior(.viewAligned)».`, ui`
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
- «.contentMargins» chừa lề hai bên để hai tấm kế cận ló ra một chút.
- «.scrollTransition» đổi dáng tấm áp phích khi nó đi vào hoặc đi ra khỏi vùng nhìn.

Cho hai tấm bên cạnh ló ra là có chủ ý. Người dùng nhìn vào là biết **vẫn còn nữa**, bạn không cần thêm mũi tên hay chữ hướng dẫn.`] },
    { t: 'Đọc và điều khiển vị trí cuộn', s: 'Vị trí cuộn', g: 'm', d: [`
Từ iOS 18, bạn dùng «ScrollPosition» để ra lệnh cuộn về đầu, xuống cuối, hoặc tới một phần tử theo mã của nó. Vẫn là ý quen thuộc của SwiftUI: vị trí cuộn cũng là **dữ liệu**, bạn đổi dữ liệu thì màn hình cuộn theo.`, ui({ crop: 'low' })`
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
Trong ví dụ, «.safeAreaInset» đặt một nút nổi ở đáy và **chừa thêm chỗ cuộn**, nên dòng cuối cùng không bị nút che mất.`, apple('documentation/swiftui/scroll-views', 'Scroll views')] }],
  quiz: [
    { q: 'Lưới tự đổi số cột theo bề ngang thì dùng gì?', a: ['«.fixed»', '«.flexible»', '«.adaptive(minimum:)»'], c: 2, w: 'Loại cột này tự xếp nhiều cột nhất có thể trong bề ngang hiện có.' },
    { q: '«ScrollView» có 1000 dòng kèm ảnh và mở lên thì bị khựng. Bạn làm gì?', a: ['Đổi «VStack» sang «LazyVStack»', 'Thêm «.frame»', 'Bỏ «ForEach»'], c: 0, w: 'Bản lazy chỉ dựng những dòng sắp hiện ra.' },
    { q: 'Nút nổi ở đáy che mất dòng cuối. Dùng gì?', a: ['«ZStack»', '«.safeAreaInset(edge: .bottom)»'], c: 1, w: 'Vùng cuộn tự chừa thêm một khoảng bằng đúng chiều cao của nút.' },
    { q: 'Trong «LazyVStack», mỗi dòng có một nút tim lưu bằng «@State». Cuộn đi xa rồi quay lại thì tim mất. Bạn sửa ở đâu?', a: ['Đổi «LazyVStack» thành «VStack»', 'Lưu tim trong dữ liệu của phim, không trong state của dòng', 'Thêm «.id(UUID())» cho dòng'], c: 1, w: 'Dòng đã cuộn đi xa có thể bị bỏ cùng state của nó. Việc yêu thích một phim vốn là dữ liệu, nên phải lưu trong dữ liệu.' }]
},
{
  id: 'dieu-huong', name: 'Điều hướng', sum: 'Mở màn hình này chồng lên màn hình kia, và điều khiển cả chồng đó bằng dữ liệu.',
  steps: [
    { t: 'Mở màn hình mới với NavigationStack', s: 'NavigationStack', g: 'k', d: [`
**NavigationStack** giữ một chồng các màn hình. Khi người dùng bấm vào «NavigationLink», một màn mới được đặt lên trên cùng, còn khi bấm Quay lại thì màn trên cùng được gỡ ra.

~ Bạn đi vào sảnh, qua hành lang, rồi vào phòng chiếu. Lúc ra thì đi ngược lại đúng con đường đó.

Màn hình ở dưới không mất đi mà vẫn nằm đó cùng state của nó. Nhờ vậy khi quay lại, danh sách vẫn đứng ở đúng chỗ bạn đã cuộn tới.`],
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
    { t: 'Khai báo màn hình đích theo giá trị', s: 'Giá trị và đích', g: 'c', d: [`
Theo cách cũ, bạn ghi luôn màn hình đích vào trong link. Với danh sách 500 phim, app phải tạo ra 500 màn chi tiết, trong khi khách chỉ xem một.

Cách mới tách việc này làm hai. Link chỉ mang theo **một giá trị**, còn «.navigationDestination(for:)» cho biết **giá trị kiểu đó thì mở màn hình nào**. Nhờ vậy màn hình đích chỉ được dựng khi thật sự có người bấm, và từ bất cứ đâu trong app cũng dẫn tới nó theo cùng một cách.

- Giá trị trong link phải theo «Hashable».
- «navigationDestination» đặt bên trong «NavigationStack», nhưng **ở ngoài** «List» và các stack lazy.`],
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
        { l: [2, 4], s: { p: [] }, n: '«path» đang rỗng, tức là đang ở màn gốc.' },
        { l: [6], s: { p: ['Trạm Cuối'] }, n: 'Bấm vào link thì phim đó được thêm vào cuối «path».' },
        { l: [8, 9], s: { p: ['Trạm Cuối'], d: 1 }, n: 'SwiftUI tìm đích dành cho kiểu «Movie» và dựng màn chi tiết.' },
        { l: [2], s: { p: [] }, n: 'Bấm Quay lại thì phần tử cuối bị gỡ khỏi «path».' }] }] },
    { t: 'Mở thẳng màn hình nằm sâu bằng path', s: 'path', g: 'm', d: [`
Khách bấm vào thông báo “Vé của bạn đã sẵn sàng”, và app phải mở thẳng màn hình vé, nằm sâu ba lớp. Bạn không thể giả vờ bấm ba cái link được.

May là chồng màn hình chỉ là một **mảng**, tên thường đặt là «path». Bạn sửa mảng thì app đi tới màn hình khác:

- «path.append(movie)» mở thêm một màn hình.
- «path = []» đưa về thẳng màn hình gốc.
- Gán cả một mảng thì mở sẵn nhiều lớp, dùng khi app được mở từ một đường link.

Nếu có nhiều kiểu màn hình khác nhau, bạn gom chúng vào một enum:`, ui({ shot: 0 })`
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
}`, `
Khi đó mọi đường đi trong app nằm gọn ở một nơi, và nếu thêm màn hình mới mà quên xử lý thì trình biên dịch nhắc ngay.`],
      v: ['tabs', { title: 'Chồng màn hình là một mảng', tabs: [
        { name: 'Gốc', s: { p: [] }, n: '«path = []»' },
        { name: 'Xem phim', s: { p: ['phim'] }, n: '«path = [.movie]»' },
        { name: 'Chọn ghế', s: { p: ['phim', 'ghế'] }, n: '«path = [.movie, .seats]»' },
        { name: 'Xong', s: { p: ['phim', 'ghế', 'xong'] }, n: '«path = [.movie, .seats, .done]». Bấm “Về đầu” chỉ đơn giản là gán một mảng rỗng.' }] }] },
    { t: 'Hiện danh sách và chi tiết cạnh nhau', s: 'SplitView', g: 'm', d: [`
**NavigationSplitView** đặt danh sách và phần chi tiết cạnh nhau khi màn hình đủ rộng. Trên iPhone, nó tự gập lại thành một chồng.

Khi dùng nó, bạn không ra lệnh “mở màn chi tiết”. Bạn chỉ cho biết **đang chọn phim nào** bằng một «@State» optional, còn đặt hai phần cạnh nhau hay chồng lên nhau thì tuỳ chỗ rộng hẹp.`, ui`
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
Ảnh này chụp trên iPhone. Vì đã có sẵn một phim được chọn nên app mở luôn màn chi tiết.`, apple('documentation/swiftui/understanding-the-navigation-stack', 'Understanding the navigation stack')], crop: 'full' }],
  quiz: [
    { q: 'Đang ở màn thứ ba, muốn về thẳng màn đầu thì làm thế nào?', a: ['Gọi «dismiss()» ba lần', 'Gán «path = []»'], c: 1, w: 'Chồng màn hình là một mảng, nên xoá hết mảng là về màn gốc.' },
    { q: 'Bấm «NavigationLink(value:)» mà không có gì xảy ra. Thường do đâu?', a: ['Chưa có «navigationDestination» cho kiểu đó', 'Thiếu «@State»', 'List quá dài'], c: 0, w: 'Link chỉ mang theo giá trị, còn phải có một nơi cho biết kiểu đó mở màn hình nào.' },
    { q: '«NavigationSplitView» trên iPhone ra sao?', a: ['Lỗi', 'Hai cột rất hẹp', 'Gập thành một chồng'], c: 2, w: 'Nhờ vậy cùng một đoạn code chạy được cho cả iPhone và iPad.' },
    { q: 'Đặt vé xong, khách bấm Quay lại thì lại rơi vào màn thanh toán cũ. Bạn sửa thế nào?', a: ['Ẩn nút Quay lại ở mọi màn', 'Đặt vé xong thì gán «path» chỉ còn màn vé, bỏ các màn thanh toán', 'Dùng «dismiss» ba lần'], c: 1, w: 'Chồng màn hình là dữ liệu, nên muốn khách không quay lại màn thanh toán thì bạn gỡ các màn đó khỏi mảng.' }]
},
{
  id: 'tab-sheet', name: 'Tab, sheet và hộp thoại', sum: 'Chia app thành tab, mở tấm trượt lên, và hỏi lại trước khi xoá.',
  steps: [
    { t: 'Chia app thành các tab', s: 'Tab', g: 'k', crop: 'full', d: [`
**TabView** chia app thành vài khu ngang hàng nhau. Mỗi khu có một «NavigationStack» **riêng**, nên khi đổi tab rồi quay về, người dùng vẫn ở đúng chỗ cũ.`, ui({ crop: 'full' })`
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
! Bạn đừng bọc cả «TabView» trong một «NavigationStack». Khi đó, mở thêm một màn hình là che mất thanh tab, và mọi tab phải dùng chung một chồng.

«Tab» có từ iOS 18, còn trong code cũ bạn sẽ gặp «.tabItem». Từ iOS 26, thanh tab nổi trên nội dung và có thể thu nhỏ khi cuộn, nếu bạn thêm «.tabBarMinimizeBehavior(.onScrollDown)».`] },
    { t: 'Mở một việc ngắn bằng sheet', s: 'sheet', g: 'm', d: [`
**Sheet** dành cho một việc ngắn, làm xong thì đóng lại. Bạn mở nó bằng một giá trị optional: có giá trị thì sheet hiện ra, về «nil» thì sheet đóng.

Bạn cũng có thể mở bằng một biến «Bool», nhưng khi đó phải giữ thêm một biến nữa cho biết là phim nào. Hai biến này có lúc lệch nhau, sheet đã mở mà phim vẫn còn trống. Một giá trị optional thì nói được cả hai điều cùng lúc.`],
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
    { t: 'Báo lỗi và hỏi lại trước khi xoá', s: 'alert, confirmation', g: 'm', d: [`
Khi cần người dùng dừng lại để đọc hoặc quyết định, bạn có hai loại hộp thoại:

- **alert** báo một điều cần biết ngay, hoặc hỏi một câu quan trọng.
- **confirmationDialog** cho chọn giữa vài việc, thường dùng trước khi xoá.`, ui({ crop: 'full' })`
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
Người dùng bấm nút nào thì hộp thoại cũng tự đóng, và «asking» về lại «false».

! Hộp thoại chặn mọi việc khác của người dùng, nên đừng dùng alert chỉ để báo “Đã lưu”, hiện một dòng chữ nhỏ là đủ. Bạn để dành alert cho những việc **không lấy lại được**.`], crop: 'full' },
    { t: 'Chọn tab, sheet hay mở thêm màn hình', s: 'Chọn cách mở', g: 'q', d: [`
Khi người dùng đi **sâu hơn** vào cùng một nội dung, bạn mở thêm màn hình trong stack. Khi đó là một **việc riêng**, làm xong rồi quay lại, bạn dùng sheet.`, apple('documentation/swiftui/modal-presentations', 'Modal presentations', 'documentation/swiftui/tabview', 'TabView')],
      v: ['decide', { title: 'Mở màn hình này bằng gì?', nodes: {
        start: { q: 'Đây có phải một khu chính của app, lúc nào cũng cần tới không?', y: 'tab', n: 'deep' },
        deep: { q: 'Có phải người dùng muốn xem kỹ hơn thứ vừa bấm không?', y: 'push', n: 'ask' },
        ask: { q: 'Có phải chỉ là một câu hỏi hay thông báo ngắn không?', y: 'warn', n: 'full' },
        full: { q: 'Có cần che kín màn hình, như khi xem phim hay đăng nhập không?', y: 'cover', n: 'sheet' },
        tab: { r: 'Tab', d: 'Một mục trong «TabView».' }, push: { r: 'NavigationLink', d: 'Mở thêm một màn hình trong stack.' },
        warn: { r: 'alert', d: 'Nếu có vài lựa chọn thì dùng «confirmationDialog».' },
        cover: { r: 'fullScreenCover', d: 'Bạn phải tự làm nút đóng, vì kiểu này không vuốt xuống được.' },
        sheet: { r: 'sheet', d: 'Nếu nội dung ngắn, bạn thêm «.presentationDetents».' } } }] }],
  quiz: [
    { q: 'Mỗi tab có một «NavigationStack» riêng để làm gì?', a: ['Bắt buộc theo cú pháp', 'Giữ vị trí riêng của từng tab', 'Chạy nhanh hơn'], c: 1, w: 'Nhờ vậy khi đổi tab rồi quay về, người dùng vẫn ở màn hình đang xem.' },
    { q: 'Với «.sheet(item: $picked)», khi người dùng vuốt đóng thì «picked» bằng gì?', a: ['Giữ nguyên', '«nil»'], c: 1, w: 'SwiftUI ghi ngược giá trị này qua binding.' },
    { q: 'Màn hình chọn bộ lọc rồi bấm Áp dụng thì nên mở bằng gì?', a: ['Sheet', 'Tab', 'Alert'], c: 0, w: 'Đây là một việc riêng, làm xong rồi quay lại chỗ cũ.' },
    { q: '«.sheet(isPresented: $show)» với «picked!» bên trong thỉnh thoảng crash. Cách chắc chắn hơn?', a: ['Đợi một giây rồi mới mở', 'Dùng «.sheet(item: $picked)»', 'Dùng «fullScreenCover»'], c: 1, w: 'Với «item», sheet chỉ mở khi đã có phim và đưa thẳng phim đó cho bạn, nên không còn hai biến để lệch nhau.' }]
},
{
  id: 'nhap-lieu', name: 'Nhập liệu', sum: 'Form, ô chữ, bàn phím, và báo lỗi đúng lúc.',
  steps: [
    { t: 'Xếp các ô nhập với Form', s: 'Form', g: 'k', crop: 'full', d: [`
Màn hình đặt vé có tới năm sáu ô nhập khác nhau. Nếu tự căn từng nhãn, từng khoảng cách thì vừa lâu, vừa khó giống các app của Apple.

**Form** là một dạng danh sách dành riêng cho ô nhập. Bạn chỉ cần đặt «TextField», «Toggle», «Picker», «DatePicker» vào là có ngay dáng chuẩn iOS.`, ui({ crop: 'full' })`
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
    { t: 'Chọn bàn phím cho từng ô nhập', s: 'TextField', g: 'm', d: [`
Bạn nên cho hệ thống biết mỗi ô nhập **loại dữ liệu gì**, để nó chọn bàn phím và gợi ý cho phù hợp:

- «.keyboardType(.phonePad)» chọn loại bàn phím hiện ra.
- «.textContentType(.telephoneNumber)» cho phép gợi ý điền sẵn từ danh bạ.
- «.textInputAutocapitalization» và «.autocorrectionDisabled()» chỉnh việc viết hoa và sửa lỗi chính tả.
- «SecureField» là ô nhập mật khẩu.
- «format:» cho gõ chữ nhưng nhận về số.

Khi làm đủ những phần này, khách đặt vé chỉ bằng vài cú chạm vì số điện thoại đã tự điền. Có thì chẳng ai để ý, nhưng thiếu thì ai cũng thấy khó chịu.

! «.keyboardType(.phonePad)» chỉ đổi bàn phím. Khách vẫn **dán** được chữ vào ô, nên bạn vẫn phải kiểm tra lại.`, ui({ shot: 0 })`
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
      v: ['sorter', { title: 'Có nên đặt không?', ask: 'Có nên tắt tự sửa lỗi chính tả ở ô này không?', yes: 'Tắt', no: 'Để nguyên', items: [
        { txt: 'Email', yes: true, why: 'Địa chỉ email không phải từ có nghĩa, bị sửa là sai ngay.' },
        { txt: 'Lời nhắn cho rạp', yes: false, why: 'Đây là câu văn, nên sửa lỗi lại có ích.' },
        { txt: 'Mã giảm giá', yes: true, why: 'Đi kèm «.textInputAutocapitalization(.characters)» càng tốt.' }] }] },
    { t: 'Chuyển con trỏ giữa các ô nhập', s: '@FocusState', g: 'm', d: [`
**@FocusState** vừa cho biết người dùng đang gõ ở ô nào, vừa cho bạn chuyển sang ô khác.

Con trỏ nằm ở đâu cũng là dữ liệu, giống như mọi phần khác trong SwiftUI. Vì vậy khi muốn hạ bàn phím, bạn không ra lệnh cho bàn phím mà gán «nil», tức là “không ô nào đang được nhập”.`],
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
        { l: [16], s: { f: 'name' }, n: 'Màn hình vừa hiện ra, con trỏ đã nằm sẵn ở ô Tên.' },
        { l: [9, 10], s: { f: 'name', a: 'An' }, n: 'Người dùng gõ tên. Phím Return hiện chữ “Tiếp”.' },
        { l: [11], s: { f: 'phone', a: 'An' }, n: 'Bấm Return thì «focus» đổi, con trỏ nhảy sang ô sau mà bàn phím không hạ.' },
        { l: [14], s: { f: 'nil', a: 'An', b: '090…' }, n: 'Xong ô cuối, code gán «nil» và bàn phím hạ xuống.' }] }] },
    { t: 'Kiểm tra dữ liệu và báo lỗi', s: 'Kiểm tra', g: 'm', d: [`
Bạn tính xem dữ liệu đã hợp lệ chưa ngay từ những gì người dùng nhập, và khoá nút khi còn thiếu. Lỗi thì chỉ nên báo **sau khi** họ đã gõ, đừng tô đỏ từ lúc màn hình vừa mở.

~ Nhân viên ở quầy đợi bạn đọc xong số điện thoại rồi mới nói là thiếu một số. Không ai ngắt lời bạn ngay từ chữ số đầu tiên.`, ui({ crop: 'top' })`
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
}`, apple('documentation/swiftui/focus', 'Focus')], crop: 'top' }],
  quiz: [
    { q: 'Làm sao hạ bàn phím bằng code?', a: ['Gán «focus = nil»', 'Gọi «dismiss()»', 'Không làm được'], c: 0, w: 'Khi không còn ô nào giữ con trỏ thì bàn phím tự hạ xuống.' },
    { q: '«isValid» nên là gì?', a: ['«@State»', 'Computed property'], c: 1, w: 'Nó tính được từ những gì đang có trong ô nhập, nên không cần lưu riêng.' },
    { q: '«.textContentType» để làm gì?', a: ['Chặn chữ sai', 'Giúp hệ thống gợi ý điền sẵn', 'Đổi màu chữ'], c: 1, w: 'Nó chỉ giúp gợi ý chứ không kiểm tra xem người dùng nhập đúng hay sai.' },
    { q: 'Nút Đặt vé bị khoá mà khách không hiểu vì sao. Thiếu gì?', a: ['Một alert khi mở màn hình', 'Dòng giải thích ô nào chưa đúng, hiện sau khi khách đã gõ', 'Bỏ kiểm tra đi'], c: 1, w: 'Khoá nút mà không nói lý do thì khách không biết phải làm gì. Bạn phải chỉ ra đúng ô và đúng lỗi.' }]
},
{
  id: 'tim-kiem', name: 'Tìm kiếm và thanh công cụ', sum: 'Ô tìm kiếm có sẵn, nút trên thanh, và nên hiện gì khi không có dữ liệu.',
  steps: [
    { t: 'Thêm ô tìm kiếm với searchable', s: 'Ô tìm kiếm', g: 'm', d: [`
«.searchable» gắn một ô tìm kiếm vào thanh điều hướng. Nó chỉ **đưa cho bạn những chữ người dùng gõ**, còn lọc thế nào là việc của bạn.

Bạn viết phần lọc thành computed property như ở chương 6, tính «found» ra từ chữ đang gõ và giữ nguyên danh sách gốc. Đừng xoá bớt mảng gốc khi lọc, vì tới lúc người dùng xoá chữ đi, bạn không lấy lại được các phim đã bỏ.

! Riêng với tiếng Việt, máy coi **đ** là một chữ khác **d**, nên gõ “den” sẽ không ra “Đèn”. Bạn đổi đ thành d ở cả hai phía rồi mới so sánh:`, swift({ run: 'false\ntrue' })`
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
    { t: 'Đặt nút lên thanh công cụ', s: 'toolbar', g: 'm', d: [`
Với «.toolbar», bạn khai báo vị trí nút theo **ý nghĩa** của nó, chẳng hạn đây là nút Xong, thay vì nói “đặt ở góc phải”. Nút Xong trên iPhone nằm bên phải, nhưng trên máy khác có thể nằm nơi khác, và hệ thống sẽ tự đặt đúng theo thói quen của từng loại máy.

- «.cancellationAction» và «.confirmationAction» dành cho nút Huỷ và nút Xong của một sheet.
- «.topBarTrailing» là góc trên bên phải.
- «.bottomBar» là thanh dưới.`, ui({ crop: 'full' })`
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
Từ iOS 27, khi thanh quá chật thì các nút phụ tự gom vào menu “…”. Bạn dùng «.visibilityPriority» để cho biết nút nào phải được giữ lại.`], crop: 'full' },
    { t: 'Gom các lựa chọn lọc vào menu', s: 'Menu', g: 'm', crop: 'top', d: [`
Lọc theo thể loại, sắp theo giờ, chỉ hiện phim còn vé… nếu bày hết ra thì thanh công cụ không đủ chỗ. «Menu» gom nhiều lựa chọn vào sau một nút, và khi bạn đặt «Picker» bên trong, mục đang chọn sẽ có dấu tích.`, ui({ crop: 'top' })`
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
    { t: 'Màn hình khi không có dữ liệu', s: 'Màn hình trống', g: 'm', d: [`
Một màn hình trắng trơn làm người dùng tưởng app bị hỏng. **ContentUnavailableView** giúp bạn nói rõ vì sao đang trống và họ nên làm gì tiếp.`, ui`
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
}`, `
Màn hình trống vì những lý do khác nhau thì cũng cần những lời khác nhau. Nếu **chưa có gì**, bạn mời người dùng làm việc đầu tiên. Nếu **tìm không ra**, bạn gợi ý họ đổi từ khoá. Nếu **tải bị lỗi**, bạn đưa ra nút thử lại.`, apple('documentation/swiftui/search', 'Search', 'documentation/swiftui/toolbars', 'Toolbars')] }],
  quiz: [
    { q: '«.searchable» có tự lọc danh sách không?', a: ['Có', 'Không, bạn lọc theo chữ nó đưa'], c: 1, w: 'Nó chỉ lo phần ô nhập, còn lọc thế nào là việc của bạn.' },
    { q: 'Vì sao dùng «localizedStandardContains»?', a: ['Nhanh hơn', 'Bỏ qua hoa thường và dấu', 'Bắt buộc'], c: 1, w: 'Người Việt hay gõ tìm kiếm không dấu, nên so sánh kiểu này rất tiện.' },
    { q: 'Nút Xong của một sheet nên đặt ở đâu?', a: ['«.confirmationAction»', '«.bottomBar»', 'Tự đặt bằng «HStack»'], c: 0, w: 'Bạn cho biết ý nghĩa của nút, còn vị trí và kiểu chữ thì hệ thống lo.' },
    { q: 'Khách gõ “trạm” rồi xoá đi, nhưng danh sách vẫn chỉ còn một phim. Lỗi ở đâu?', a: ['Code đã gán kết quả lọc đè lên mảng gốc', '«.searchable» bị hỏng', 'Thiếu «ContentUnavailableView»'], c: 0, w: 'Lọc là **tính ra** một danh sách khác, còn mảng gốc phải giữ nguyên để có cái mà quay lại.' }]
});
