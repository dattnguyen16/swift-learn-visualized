part('Dựng màn hình',
{
  id: 'danh-sach', name: 'Danh sách', sum: 'ForEach tạo ra các dòng, List lo phần cuộn, chia mục, chỉnh dáng từng dòng, vuốt để xoá và kéo để đổi chỗ.',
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
        ['insetGrouped', '.insetGrouped', 'Đây là kiểu mặc định trên iPhone, mỗi nhóm nằm trong một thẻ.'],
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
    { t: 'Chỉnh vạch ngăn, lề và nền của dòng', s: 'Chỉnh dáng dòng', g: 'm', d: [`
Bản thiết kế muốn mỗi phim là một thẻ rời, không có vạch ngăn, trên nền tím nhạt. Nhiều người thấy khác danh sách mặc định quá liền bỏ «List» để tự dựng, rồi mất luôn vuốt để xoá và kéo để tải lại.

«List» vẫn chỉnh được những phần đó, chỉ cần bạn gắn đúng nơi. Có modifier gắn vào **từng dòng**:

- «.listRowSeparator(.hidden)» bỏ vạch ngăn.
- «.listRowInsets(…)» đổi lề quanh nội dung của dòng.
- «.listRowBackground(…)» đổi nền của dòng.

Còn hai modifier này thì gắn vào **cả List**:

- «.listRowSpacing(10)» tách các dòng ra xa nhau.
- «.scrollContentBackground(.hidden)» bỏ nền xám có sẵn, sau đó nền của bạn mới lộ ra.

! Đặt «.background(.indigo)» lên «List» mà không thấy gì đổi là vì nền xám của danh sách đang che ở phía trước.`],
      v: turns('Vẫn là List', 'top', x => ui`
struct ContentView: View {
    var body: some View {
${x}
    }
}`, [
        ['Mặc định', `        List(Movie.all) { movie in
            MovieRow(movie: movie)
        }`, 'Các dòng nằm chung một thẻ, có vạch ngăn ở giữa.'],
        ['Bỏ vạch ngăn', `        List(Movie.all) { movie in
            MovieRow(movie: movie)
                .listRowSeparator(.hidden)
        }`, 'Modifier nằm bên trong, gắn vào từng dòng.'],
        ['Tách thành thẻ', `        List(Movie.all) { movie in
            MovieRow(movie: movie)
        }
        .listRowSpacing(10)`, 'Mỗi dòng thành một thẻ riêng.'],
        ['Đổi cả nền', `        List(Movie.all) { movie in
            MovieRow(movie: movie)
                .listRowBackground(Color.indigo.opacity(0.2))
        }
        .listRowSpacing(10)
        .scrollContentBackground(.hidden)
        .background(.indigo.opacity(0.1))`, 'Nền xám bị ẩn đi nên màu tím nhạt của bạn mới hiện ra.']]) },
    { t: 'Mở ra, thu gọn từng nhóm', s: 'Thu gọn nhóm', g: 'm', crop: 'top', d: [`
Rạp có bốn mươi phim thuộc sáu thể loại, mà mỗi khách chỉ quan tâm một hai loại. Nếu hiện hết thì họ phải cuộn qua rất nhiều phim không cần xem.

**DisclosureGroup** là một dòng có mũi tên, bấm vào thì phần bên trong mở ra hoặc thu lại:`, ui({ crop: 'top' })`
struct ContentView: View {
    @State private var isOpen = true
    private let adventure = Movie.all.filter {
        $0.genre == "Phiêu lưu"
    }
    var body: some View {
        List {
            DisclosureGroup("Phiêu lưu", isExpanded: $isOpen) {
                ForEach(adventure) { MovieRow(movie: $0) }
            }
            DisclosureGroup("Hài") {
                MovieRow(movie: Movie.all[4])
            }
        }
    }
}`, `
Bạn chỉ cần «isExpanded» khi muốn tự quyết định nhóm nào mở sẵn, hoặc muốn có nút “Thu gọn tất cả”. Nhóm thứ hai trong ví dụ không ghi gì, nên SwiftUI tự nhớ nó đang mở hay đóng.

Nếu dữ liệu lồng nhiều tầng như cây thư mục, «List(items, children: \\.children)» tự dựng mũi tên cho mọi tầng.`] },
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
    { q: 'Người dùng vuốt xoá xong mà dòng đó cứ hiện lại. Vì sao?', a: ['Chưa xoá phim trong mảng dữ liệu', '«List» chỉ ẩn dòng đi vài giây', 'Các dòng chưa nằm trong «Section»'], c: 0, w: 'Danh sách được vẽ theo dữ liệu, nên dữ liệu còn thì dòng vẫn còn.' },
    { q: '«.onDelete» gắn vào đâu?', a: ['«List»', '«ForEach»', 'Từng dòng'], c: 1, w: 'Còn khi muốn tự đặt nút cho từng dòng thì bạn dùng «.swipeActions».' },
    { q: '«ForEach» khác «List» thế nào?', a: ['«ForEach» chỉ tạo View, không cuộn', '«ForEach» dựng dòng nhanh hơn «List»', '«ForEach» chỉ dùng được trong «List»'], c: 0, w: 'Vì vậy bạn dùng được «ForEach» bên trong mọi loại View chứa, không riêng gì «List».' },
    { q: 'Bạn đặt nền tím cho «List» mà màn hình vẫn xám. Thiếu gì?', a: ['«.listRowBackground(Color.indigo)»', '«.scrollContentBackground(.hidden)»', '«.listRowSeparator(.hidden)»'], c: 1, w: 'Nền tím vẫn nằm đó, chỉ là bị nền xám có sẵn của danh sách che mất.' },
    { q: 'Danh sách có 300 phim và có thể có phim trùng tên. Viết «ForEach(movies, id: \\.title)» thì sao?', a: ['Vẫn đúng, chỉ là danh sách mở chậm hơn', 'Hai phim trùng tên bị coi là một dòng', 'Không biên dịch được vì «title» là «String»'], c: 1, w: 'Khi đó dòng hiện sai và nhầm cả state. Mã phải là duy nhất, nên bạn dùng «id» của phim chứ đừng dùng một giá trị có thể trùng.' }]
},
{
  id: 'luoi', name: 'Cuộn và lưới', sum: 'Lưới áp phích, cuộn ngang từng tấm, chỉ dựng những gì sắp hiện ra, và tải thêm khi cuộn tới cuối.',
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

! Trong stack lazy, một dòng đã cuộn đi xa có thể bị bỏ cùng với «@State» của nó. Vì vậy những gì quan trọng thì bạn nên lưu trong dữ liệu. «List» trên iOS 27 thì vẫn giữ, nhưng bạn cũng đừng dựa vào điều đó.`],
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
        .contentMargins(.horizontal, 100)
        .scrollIndicators(.hidden)
        .frame(height: 320)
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
Trong ví dụ, «.safeAreaInset» đặt một nút nổi ở đáy và **chừa thêm chỗ cuộn**, nên dòng cuối cùng không bị nút che mất.

Chiều ngược lại cũng có. Khi cần **biết** người dùng đã cuộn tới đâu, chẳng hạn để chỉ hiện nút Về đầu sau khi họ đi xa, bạn dùng «.onScrollGeometryChange».`, apple('documentation/swiftui/scroll-views', 'Scroll views')] },
    { t: 'Tải thêm khi cuộn gần tới cuối', s: 'Tải thêm', g: 'm', d: [`
Máy chủ có hai nghìn lời đánh giá phim nhưng mỗi lần chỉ trả về 20. Bạn cần tải trang tiếp theo đúng lúc người dùng sắp đọc hết trang này.

Stack lazy chỉ dựng View khi nó sắp hiện ra, nên bạn đặt một vòng xoay ở **cuối danh sách** rồi gắn việc tải vào chính nó. Vòng xoay hiện ra tức là người dùng đã tới cuối:`],
      v: ['trace', { title: 'Cuộn tới cuối thì tải trang tiếp', code: ui({ shot: 0 })`
struct ContentView: View {
    @State private var reviews = Array(1...20)
    var body: some View {
        ScrollView {
            LazyVStack(spacing: 24) {
                ForEach(reviews, id: \.self) { number in
                    Text("Đánh giá \(number)")
                }
                if reviews.count < 60 {
                    ProgressView()
                        .task(id: reviews.count) {
                            await loadMore()
                        }
                }
            }
        }
    }
    private func loadMore() async {
        do {
            try await Task.sleep(for: .seconds(1))
            let last = reviews.count
            reviews += (last + 1)...(last + 20)
        } catch { }   // bị huỷ thì không thêm gì
    }
}`, frames: [
        { l: [2, 6, 7], s: { n: '20', r: ['Đánh giá 1', 'Đánh giá 2', 'Đánh giá 3', 'Đánh giá 4'] }, n: 'Đang có 20 lời đánh giá. Vòng xoay nằm sau dòng 20, còn ở xa nên chưa được dựng.' },
        { l: [9, 10, 11, 12], s: { n: '20', r: ['Đánh giá 18', 'Đánh giá 19', 'Đánh giá 20', '⟳'] }, n: 'Người dùng cuộn tới cuối. Vòng xoay được dựng, nên «.task» gắn trên nó bắt đầu chạy.' },
        { l: [20, 21, 22], s: { n: '40', r: ['Đánh giá 18', 'Đánh giá 19', 'Đánh giá 20', 'Đánh giá 21'] }, n: 'Có thêm 20 dòng nằm trước vòng xoay và đẩy nó ra khỏi màn hình. Người dùng cứ thế đọc tiếp.' },
        { l: [11], s: { n: '40', r: ['Đánh giá 38', 'Đánh giá 39', 'Đánh giá 40', '⟳'] }, n: 'Tới cuối lần nữa thì lại tải. Nhờ «id: reviews.count», nếu trang vừa tải quá ngắn và vòng xoay vẫn còn trên màn hình thì việc tải cũng chạy tiếp.' },
        { l: [9], s: { n: '60', r: ['Đánh giá 57', 'Đánh giá 58', 'Đánh giá 59', 'Đánh giá 60'] }, n: 'Đã đủ 60 thì điều kiện không còn đúng, vòng xoay biến mất và không ai gọi tải nữa.' }] }] }],
  quiz: [
    { q: 'Lưới tự đổi số cột theo bề ngang thì dùng gì?', a: ['«.fixed(110)»', '«.flexible(minimum: 110)»', '«.adaptive(minimum: 110)»'], c: 2, w: 'Loại cột này tự xếp nhiều cột nhất có thể trong bề ngang hiện có.' },
    { q: '«ScrollView» có 1000 dòng kèm ảnh và mở lên thì bị khựng. Bạn làm gì?', a: ['Đổi «VStack» sang «LazyVStack»', 'Đặt «.frame» cố định cho mỗi dòng', 'Gộp các dòng vào một «Group»'], c: 0, w: 'Bản lazy chỉ dựng những dòng sắp hiện ra.' },
    { q: 'Nút nổi ở đáy che mất dòng cuối. Dùng gì?', a: ['«ZStack(alignment: .bottom)»', '«.safeAreaInset(edge: .bottom)»', '«.overlay(alignment: .bottom)»'], c: 1, w: 'Vùng cuộn tự chừa thêm một khoảng bằng đúng chiều cao của nút.' },
    { q: 'Bạn chép đoạn tải thêm sang dùng với «VStack» thường, và app tải liền một mạch hết mọi trang ngay lúc mở. Vì sao?', a: ['«VStack» dựng cả vòng xoay ngay từ đầu', '«.task» trong «VStack» chạy lại mỗi giây một lần', 'Máy chủ trả về nhiều trang một lượt'], c: 0, w: 'Cách này dựa vào việc vòng xoay chỉ được dựng khi sắp hiện ra, nên phải dùng stack lazy hoặc «List».' },
    { q: 'Trong «LazyVStack», mỗi dòng có một nút tim lưu bằng «@State». Cuộn đi xa rồi quay lại thì tim mất. Bạn sửa thế nào?', a: ['Đánh dấu «@State» của dòng là «private»', 'Lưu tim trong dữ liệu của từng phim', 'Gắn «.id(UUID())» cho mỗi dòng phim'], c: 1, w: 'Dòng đã cuộn đi xa có thể bị bỏ cùng state của nó. Đổi sang «VStack» thì tim còn, nhưng danh sách dài sẽ mở chậm. Việc yêu thích một phim vốn là dữ liệu, nên phải lưu trong dữ liệu.' }]
},
{
  id: 'bo-cuc-them', name: 'Bố cục khi Stack chưa đủ', sum: 'Bảng thẳng cột, căn theo vạch tự chọn, đổi cách xếp theo chỗ rộng hẹp, đo kích thước, và tự viết một cách xếp.',
  steps: [
    { t: 'Xếp thành bảng có cột thẳng hàng', s: 'Grid', g: 'm', d: [`
Bảng giá vé có ba cột là loại ghế, giá và số ghế còn. Nếu mỗi hàng là một «HStack» thì các cột so le nhau, vì hàng nào cũng tự chia chỗ theo chữ của riêng nó.

**Grid** xét cả bảng cùng lúc. Cột nào cũng rộng bằng ô **rộng nhất** trong cột đó, nên mọi hàng thẳng với nhau.

- «GridRow» là một hàng, và mỗi View bên trong là một ô.
- View đặt thẳng trong «Grid», không nằm trong «GridRow», thì kéo dài qua mọi cột.
- «.gridColumnAlignment(.trailing)» đổi cách căn của cả cột, còn «.gridCellColumns(2)» cho một ô chiếm hai cột.

Khác với «LazyVGrid» ở chương trước, «Grid» dựng hết mọi ô ngay từ đầu, đổi lại nó tự đo chữ để chia cột. Vì vậy bạn dùng «Grid» cho bảng nhỏ, còn lưới dài phải cuộn thì vẫn dùng bản lazy.`],
      v: turns('Cùng một bảng giá', 'mid', x => ui`
struct ContentView: View {
    var body: some View {
${x}
        .font(.title3)
    }
}`, [
        ['HStack', `        VStack(alignment: .leading, spacing: 8) {
            HStack(spacing: 20) {
                Text("Thường"); Text("75.000"); Text("40 ghế")
            }
            HStack(spacing: 20) {
                Text("Đôi"); Text("160.000"); Text("6 ghế")
            }
            HStack(spacing: 20) {
                Text("VIP"); Text("120.000"); Text("12 ghế")
            }
        }`, 'Mỗi hàng tự chia chỗ nên cột giá so le.'],
        ['Grid', `        Grid(alignment: .leading,
             horizontalSpacing: 20, verticalSpacing: 8) {
            GridRow {
                Text("Thường"); Text("75.000"); Text("40 ghế")
            }
            GridRow {
                Text("Đôi"); Text("160.000"); Text("6 ghế")
            }
            GridRow {
                Text("VIP"); Text("120.000"); Text("12 ghế")
            }
        }`, 'Ba cột thẳng hàng mà bạn không phải ghi con số nào.'],
        ['Căn phải cột giá', `        Grid(alignment: .leading,
             horizontalSpacing: 20, verticalSpacing: 8) {
            GridRow {
                Text("Loại"); Text("Giá"); Text("Còn")
            }
            .bold()
            Divider()
            GridRow {
                Text("Thường")
                Text("75.000").gridColumnAlignment(.trailing)
                Text("40 ghế")
            }
            GridRow {
                Text("Đôi"); Text("160.000"); Text("6 ghế")
            }
        }
        .fixedSize()`, 'Chỉ cần ghi ở một ô là cả cột giá căn phải. «Divider» nằm ngoài «GridRow» nên kéo dài qua ba cột.']]) },
    { t: 'Dời một View khỏi chỗ của nó', s: 'offset, position', g: 'c', d: [`
Có hai modifier cùng dời được một View, và chúng hay bị dùng lẫn:

- «.offset(x:y:)» chỉ đổi **nơi vẽ**. Trong bố cục, View vẫn giữ chỗ cũ nên các View bên cạnh đứng yên.
- «.position(x:y:)» đặt **tâm** của View vào một toạ độ, và chiếm hết chỗ được đề nghị.

Khi hai View đè lên nhau thì View viết sau nằm trên. Muốn đổi thứ tự đó, bạn dùng «.zIndex(1)».

~ «.offset» giống khách nhoài người sang ghế bên. Người thì nghiêng sang đó, còn chỗ ngồi vẫn là ghế của mình.

! Đừng dựng cả màn hình bằng «.offset» với những con số đoán chừng. Nó đúng trên máy của bạn nhưng lệch ngay khi sang máy khác hoặc khi chữ to lên. Modifier này hợp với việc nhích vài điểm, hoặc với chuyển động và kéo thả ở phần sau.`],
      v: turns('Dời áp phích ở giữa', 'mid', x => ui`
struct ContentView: View {
    var body: some View {
        HStack {
            Poster(movie: Movie.all[0])
            Poster(movie: Movie.all[1])${x}
            Poster(movie: Movie.all[2])
        }
        .frame(height: 140)
        .border(.red)
    }
}`, [
        ['Để yên', '', 'Khung đỏ là phạm vi của «HStack».'],
        ['offset', '\n                .offset(x: 40, y: -50)', 'Áp phích dời đi nhưng chỗ của nó vẫn bỏ trống. Tấm thứ ba viết sau nên đè lên nó.'],
        ['thêm zIndex', '\n                .offset(x: 40, y: -50)\n                .zIndex(1)', 'Giờ nó nằm trên cả tấm thứ ba.'],
        ['position', '\n                .position(x: 0, y: 0)', 'Tâm áp phích nằm ở góc trên bên trái của phần chỗ được chia, và nó đẩy hai tấm kia ra hai mép.']]) },
    { t: 'Căn View theo một vạch tự chọn', s: 'alignmentGuide', g: 'c', d: [`
Nhãn đỏ ghi số vé phải nằm **đè lên góc** của biểu tượng, một nửa trong, một nửa ngoài. Nếu dùng «.offset» thì bạn phải đoán con số, mà số vé thêm một chữ số là nhãn rộng ra và lệch ngay.

Bạn làm được chắc chắn hơn nếu biết SwiftUI căn thế nào. Với mỗi cách căn, View nào cũng đưa ra **một vạch** của mình, rồi SwiftUI dời các View sao cho những vạch đó trùng nhau. «.topTrailing» dùng vạch mép trên và vạch mép phải.

Với «.alignmentGuide», bạn nói lại vạch của một View nằm ở đâu. Trong ví dụ, vạch của nhãn được dời vào chính giữa nó.

Cũng theo cách nghĩ này, «HStack(alignment: .firstTextBaseline)» lấy vạch là chân dòng chữ đầu tiên. Nhờ vậy số tiền viết to và chữ “đồng” viết nhỏ đứng trên cùng một hàng chân, thay vì chữ nhỏ lơ lửng ở giữa.`],
      v: turns('Nhãn số vé trên giỏ', 'mid', x => ui`
struct ContentView: View {
    var body: some View {
        Image(systemName: "cart.fill")
            .font(.system(size: 90))
            .foregroundStyle(.indigo)
            .overlay(alignment: .topTrailing) {
                Text("12")
                    .font(.title.bold())
                    .foregroundStyle(.white)
                    .padding(8)
                    .background(.red, in: .capsule)${x}
            }
    }
}`, [
        ['Căn theo mép', '', 'Mép trên và mép phải của nhãn trùng với mép của biểu tượng, nên cả nhãn nằm lọt vào trong.'],
        ['Căn theo tâm', `
                    .alignmentGuide(.top) {
                        $0[VerticalAlignment.center]
                    }
                    .alignmentGuide(.trailing) {
                        $0[HorizontalAlignment.center]
                    }`, 'Tâm nhãn trùng đúng góc biểu tượng. Số vé có mấy chữ số thì vẫn vậy.']]) },
    { t: 'Đổi cách xếp khi không vừa chỗ', s: 'ViewThatFits', g: 'm', d: [`
Tên phim, giờ chiếu và nút Đặt vé nằm vừa một hàng trên máy của bạn. Khách để cỡ chữ lớn nhất thì hàng đó không đủ chỗ nữa, và co chữ lại thì đi ngược ý họ. Lúc này bạn nên đổi hẳn từ hàng ngang sang hàng dọc.

**ViewThatFits** nhận vài cách xếp, thử lần lượt từ trên xuống rồi lấy cách đầu tiên **vừa chỗ**. Vì vậy bạn viết cách rộng nhất trước, cách hẹp nhất sau cùng.

! Mỗi cách xếp là một nhánh riêng, giống như «if» và «else». Khi SwiftUI đổi sang cách khác, những «@State» nằm bên trong bắt đầu lại từ đầu, nên bạn giữ dữ liệu ở bên ngoài «ViewThatFits».`],
      v: turns('Cùng một đoạn code', 'mid', x => ui`
struct ContentView: View {
    var body: some View {
        ViewThatFits(in: .horizontal) {
            HStack {
                Text("Đảo Sương, 19:30").font(.title2)
                Button("Đặt vé") { }
            }
            VStack {
                Text("Đảo Sương, 19:30").font(.title2)
                Button("Đặt vé") { }
            }
        }
        .buttonStyle(.borderedProminent)
        .padding()
        .frame(width: ${x})
        .background(.yellow.opacity(0.4))
    }
}`, [
        ['Chỗ rộng 360', '360', 'Hàng ngang vừa, nên cách đầu tiên được chọn.'],
        ['Chỗ rộng 260', '260', 'Hàng ngang không vừa nữa, nên SwiftUI thử tới hàng dọc.']]) },
    { t: 'Làm một màn hình cho cả iPhone và iPad', s: 'Size class', g: 'm', d: [`
Trên iPad, áp phích và phần giới thiệu nên nằm cạnh nhau. Trên iPhone thì phải xếp dọc. Bạn đừng hỏi “đây có phải iPad không”, vì cửa sổ trên iPad cũng có lúc bị kéo hẹp như một chiếc iPhone.

Câu cần hỏi là **chỗ đang rộng hay hẹp**, và environment trả lời sẵn qua «horizontalSizeClass»: «.regular» khi rộng, «.compact» khi hẹp.`, ui`
struct ContentView: View {
    @Environment(\.horizontalSizeClass) private var width
    var body: some View {
        let layout = width == .regular
            ? AnyLayout(HStackLayout(spacing: 24))
            : AnyLayout(VStackLayout(spacing: 12))
        layout {
            Poster(movie: Movie.all[2])
                .frame(width: 150)
            Text("Người Giữ Đèn")
                .font(.title)
        }
    }
}`, `
Bạn cũng có thể viết «if width == .regular { HStack … } else { VStack … }», nhưng như thế là hai nhánh khác nhau, và ở chương 10 bạn đã thấy đổi nhánh thì mất trạng thái. **AnyLayout** chỉ thay **cách xếp**, còn các View bên trong vẫn là một. Nhờ vậy khách kéo to nhỏ cửa sổ mà chữ đang gõ vẫn còn, và các View trượt tới chỗ mới một cách mượt mà.`] },
    { t: 'Lấy kích thước thật của một View', s: 'Đo kích thước', g: 'm', d: [`
Bạn muốn kẻ một vạch dài đúng bằng tên phim, mà tên phim thì dài ngắn khác nhau. Con số đó chỉ có **sau khi** SwiftUI đã xếp xong.

Modifier «.onGeometryChange» đo View mà nó gắn vào, rồi báo cho bạn mỗi khi số đo thay đổi:`, ui`
struct ContentView: View {
    @State private var width = 0.0
    var body: some View {
        VStack {
            Text("Người Giữ Đèn")
                .font(.largeTitle)
                .onGeometryChange(for: Double.self) { area in
                    area.size.width
                } action: { new in
                    width = new
                }
            Capsule()
                .fill(.orange)
                .frame(width: width, height: 6)
            Text("Vạch dài \(Int(width)) điểm")
                .foregroundStyle(.secondary)
        }
    }
}`, `
Closure đầu rút ra con số bạn cần, closure sau chỉ chạy khi con số đó khác đi. Nhờ vậy View không phải vẽ lại vì những thay đổi mà bạn không quan tâm.

«GeometryReader» trong code cũ thì khác. Nó là một **View** chiếm hết chỗ được cho rồi đưa kích thước đó cho phần bên trong, nên đặt nó vào giữa màn hình là bố cục quanh nó thay đổi theo. Bạn chỉ cần tới nó khi muốn tự tay đặt vị trí từng View trong một vùng.

! Đừng lấy số đo của một View để đổi kích thước của **chính nó**. Đổi kích thước thì lại đo, đo xong lại đổi, và màn hình có thể nhấp nháy không dừng.`] },
    { t: 'Tự viết một cách xếp mới', s: 'Layout', g: 'm', d: [`
Các nhãn thể loại phim phải xếp nối tiếp nhau, hết hàng thì xuống dòng như chữ trong một đoạn văn. «HStack» không biết xuống dòng, còn lưới thì bắt các cột đều nhau, nên không cách nào có sẵn làm được.

Khi đó bạn viết một struct theo protocol **Layout**. Nó có hai hàm, và chính là ba bước bố cục ở chương 3, chỉ khác là lần này bạn đóng vai cha. «sizeThatFits» trả lời “cả nhóm cần bao nhiêu chỗ”, còn «placeSubviews» đặt từng View con vào vị trí:`, ui`
struct FlowLayout: Layout {
    func sizeThatFits(proposal: ProposedViewSize,
                      subviews: Subviews,
                      cache: inout ()) -> CGSize {
        let width = proposal.width ?? 300
        let height = spots(subviews, width).height
        return CGSize(width: width, height: height)
    }

    func placeSubviews(in bounds: CGRect,
                       proposal: ProposedViewSize,
                       subviews: Subviews, cache: inout ()) {
        let points = spots(subviews, bounds.width).points
        for (view, point) in zip(subviews, points) {
            view.place(at: CGPoint(x: bounds.minX + point.x,
                                   y: bounds.minY + point.y),
                       proposal: .unspecified)
        }
    }

    // đi từng View, hết chỗ thì xuống dòng
    private func spots(_ subviews: Subviews, _ width: CGFloat)
        -> (points: [CGPoint], height: CGFloat) {
        var points: [CGPoint] = []
        var x: CGFloat = 0, y: CGFloat = 0, line: CGFloat = 0
        for view in subviews {
            let size = view.sizeThatFits(.unspecified)
            if x > 0, x + size.width > width {
                x = 0
                y += line + 8
                line = 0
            }
            points.append(CGPoint(x: x, y: y))
            x += size.width + 8
            line = max(line, size.height)
        }
        return (points, y + line)
    }
}

struct ContentView: View {
    let tags = ["Phiêu lưu", "Gia đình", "Biển", "Phụ đề",
                "Hoạt hình", "Từ 13 tuổi", "Việt Nam"]
    var body: some View {
        FlowLayout {
            ForEach(tags, id: \.self) { tag in
                Text(tag)
                    .padding(8)
                    .background(.orange.opacity(0.3), in: .capsule)
            }
        }
        .padding()
    }
}`, `
Dùng «FlowLayout» y như dùng «HStack». Nhờ viết riêng phần tính toán vào «spots», hai hàm kia luôn khớp nhau, và đó cũng là lỗi hay gặp nhất khi tự viết: hàm đo tính một kiểu, hàm đặt lại xếp một kiểu khác.

Bạn chỉ nên viết «Layout» khi các cách có sẵn thật sự không làm được. Phần lớn màn hình không cần tới nó.`, apple('documentation/swiftui/custom-layout', 'Custom layout', 'documentation/swiftui/composing-custom-layouts-with-swiftui', 'Composing custom layouts with SwiftUI')] }],
  quiz: [
    { q: 'Bảng giờ chiếu có 5 hàng, 3 cột, dựng bằng «HStack» lồng trong «VStack» nên các cột so le. Cách sửa gọn nhất?', a: ['Ghi «.frame(width: 100)» cho mọi ô', 'Đổi sang «Grid» với «GridRow»', 'Thêm «Spacer» giữa các ô'], c: 1, w: '«Grid» lấy ô rộng nhất làm bề rộng của cả cột. Ghi cứng 100 thì sẽ sai khi chữ dài hơn hoặc to hơn.' },
    { q: 'Bạn «.offset(y: -40)» cho một áp phích trong «VStack». Các View bên dưới có dời lên theo không?', a: ['Có, chúng lấp ngay vào chỗ trống', 'Không, chỗ của áp phích vẫn được giữ', 'Có, nhưng chỉ những View chưa có «.frame»'], c: 1, w: '«.offset» chỉ đổi nơi vẽ. Muốn các View khác dời theo thì phải thay đổi bố cục, như bớt «.padding» hoặc «spacing».' },
    { q: 'Khách kéo cửa sổ iPad rộng ra, app đổi từ «VStack» sang «HStack» bằng «if», và ô ghi chú đang gõ bị xoá trắng. Bạn sửa thế nào?', a: ['Dùng «AnyLayout» để chỉ đổi cách xếp', 'Bọc cả hai nhánh trong một «Group»', 'Dùng «GeometryReader» để đo bề rộng'], c: 0, w: 'Hai nhánh «if» là hai View khác nhau nên state mất. «AnyLayout» giữ nguyên các View bên trong.' },
    { q: 'Trong «ViewThatFits», bạn viết «VStack» trước rồi mới tới «HStack». Chuyện gì xảy ra trên màn hình rộng?', a: ['Hiện «HStack», vì nó rộng hơn', 'Hiện «VStack», vì nó được thử trước', 'Hiện cả hai, cách này nằm trên cách kia'], c: 1, w: 'Nó lấy cách **đầu tiên** vừa chỗ chứ không tìm cách đẹp nhất, nên cách rộng nhất phải viết trước.' },
    { q: 'Muốn biết một đoạn chữ rộng bao nhiêu để kẻ vạch bên dưới, mà không làm bố cục xung quanh thay đổi, bạn dùng gì?', a: ['«GeometryReader» bọc quanh đoạn chữ', '«.onGeometryChange»', '«UIScreen.main.bounds»'], c: 1, w: 'Nó chỉ đo chứ không chiếm chỗ. Bọc bằng «GeometryReader» thì đoạn chữ bỗng chiếm hết khoảng trống được cho.' }]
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
Theo cách cũ, bạn ghi luôn màn hình đích vào trong link, nên dòng nào được tạo thì màn chi tiết của dòng đó cũng được tạo theo. Thử với 500 phim, khách chưa bấm gì mà «List» đã tạo sẵn hơn 30 màn chi tiết, còn «VStack» trong «ScrollView» thì tạo đủ cả 500.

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
Khi đó mọi đường đi trong app nằm gọn ở một nơi, và nếu thêm màn hình mới mà quên xử lý thì trình biên dịch nhắc ngay.

Trong code của người khác, bạn cũng sẽ gặp «NavigationPath», một chồng chứa được nhiều kiểu giá trị lẫn lộn. Nó đỡ phải viết enum, nhưng bạn không đọc lại được bên trong đang có những màn nào.`],
      v: ['tabs', { title: 'Chồng màn hình là một mảng', tabs: [
        { name: 'Gốc', s: { p: [] }, n: '«path = []»' },
        { name: 'Xem phim', s: { p: ['phim'] }, n: '«path = [.movie]»' },
        { name: 'Chọn ghế', s: { p: ['phim', 'ghế'] }, n: '«path = [.movie, .seats]»' },
        { name: 'Xong', s: { p: ['phim', 'ghế', 'xong'] }, n: '«path = [.movie, .seats, .done]». Bấm “Về đầu” chỉ là gán một mảng rỗng.' }] }] },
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
Ảnh này chụp trên iPhone. Vì đã có sẵn một phim được chọn nên app mở luôn màn chi tiết.`], crop: 'full' },
    { t: 'Mở app đúng màn từ một đường link', s: 'Mở từ link', g: 'm', d: [`
Rạp gửi tin nhắn có đường link tới phim mới. Khách bấm vào thì app phải mở lên và hiện **đúng phim đó**, chứ không phải dừng ở danh sách.

Bạn nhận đường link bằng «.onOpenURL», đọc ra mã phim rồi sửa «path». Phần còn lại vẫn là cách điều hướng bạn đã biết.

Để iOS biết đường link «rapphim://» là của app bạn, vào phần **Info** của target, mở **URL Types** và thêm chữ «rapphim» vào ô URL Schemes. Muốn thử trên máy giả lập, bạn gõ lệnh dưới đây trong Terminal, rồi bấm Open khi máy hỏi có mở app không:

<div class="wrap"><code>xcrun simctl openurl booted "rapphim://phim/3"</code></div>

Link dạng «https://» mở thẳng được app cũng đi qua «.onOpenURL», nhưng bạn phải có tên miền riêng và đặt thêm một tệp xác nhận trên trang web đó.`, apple('documentation/swiftui/understanding-the-navigation-stack', 'Understanding the navigation stack', 'documentation/xcode/allowing-apps-and-websites-to-link-to-your-content', 'Allowing apps and websites to link to your content')],
      v: ['trace', { title: 'Khách bấm rapphim://phim/3', code: ui({ shot: 0 })`
struct ContentView: View {
    @State private var path: [Movie] = []
    var body: some View {
        NavigationStack(path: $path) {
            List(Movie.all) { movie in
                NavigationLink(movie.title, value: movie)
            }
            .navigationDestination(for: Movie.self) { movie in
                Text(movie.title).font(.largeTitle)
            }
        }
        .onOpenURL { url in
            guard url.host() == "phim",
                  let id = Int(url.lastPathComponent),
                  let movie = Movie.all.first(where: {
                      $0.id == id
                  })
            else { return }
            path = [movie]
        }
    }
}`, frames: [
        { l: [12], s: { u: 'rapphim://phim/3', p: [] }, n: 'iOS mở app rồi đưa cả đường link vào «url».' },
        { l: [13, 14], s: { u: 'phim, 3', p: [] }, n: '«host()» là phần ngay sau «//», còn «lastPathComponent» là phần cuối cùng.' },
        { l: [15, 16, 17, 18], s: { u: 'phim, 3', p: [] }, n: 'Tìm phim có mã 3. Nếu không có thì thoát ra, app vẫn ở màn đang xem.' },
        { l: [19], s: { u: 'phim, 3', p: ['Người Giữ Đèn'], d: 1 }, n: 'Gán «path» là màn chi tiết mở ra, y như khách tự bấm vào phim đó.' }] }] }],
  quiz: [
    { q: 'Đang ở màn thứ ba, muốn về thẳng màn đầu thì làm thế nào?', a: ['Gọi «dismiss()» ba lần', 'Gán «path = []»', 'Gán «path = nil»'], c: 1, w: 'Chồng màn hình là một mảng, nên xoá hết mảng là về màn gốc.' },
    { q: 'Bấm «NavigationLink(value:)» mà không có gì xảy ra. Thường do đâu?', a: ['Chưa có «navigationDestination» cho kiểu đó', 'Giá trị trong link chưa theo «Identifiable»', 'Link nằm trong «List» chứ không nằm trong «VStack»'], c: 0, w: 'Link chỉ mang theo giá trị, còn phải có một nơi cho biết kiểu đó mở màn hình nào.' },
    { q: '«NavigationSplitView» trên iPhone ra sao?', a: ['Báo lỗi, vì nó chỉ dành cho iPad', 'Gập lại thành một chồng màn hình', 'Hiện hai cột rất hẹp cạnh nhau'], c: 1, w: 'Nhờ vậy cùng một đoạn code chạy được cho cả iPhone và iPad.' },
    { q: 'Khách bấm link «rapphim://phim/99» mà rạp không có phim 99. App nên làm gì?', a: ['Mở phim đầu tiên để màn hình khỏi trống', 'Ở lại màn hiện tại nếu không tìm thấy mã', 'Dùng dấu «!» để lấy phim ra cho chắc'], c: 1, w: 'Ai cũng tự viết được một đường link, nên bạn phải coi nó như chữ do người lạ gõ vào và kiểm tra trước khi dùng.' },
    { q: 'Đặt vé xong, khách bấm Quay lại thì lại rơi vào màn thanh toán cũ. Bạn sửa thế nào?', a: ['Ẩn nút Quay lại ở mọi màn hình trong app', 'Gán «path» chỉ còn màn vé khi đặt xong', 'Gọi «dismiss» ba lần trước khi hiện vé'], c: 1, w: 'Chồng màn hình là dữ liệu, nên muốn khách không quay lại màn thanh toán thì bạn gỡ các màn đó khỏi mảng.' }]
},
{
  id: 'tab-sheet', name: 'Tab, sheet và hộp thoại', sum: 'Chia app thành tab, mở một tấm trượt lên, hỏi lại trước khi xoá, và giữ nội dung đang nhập dở.',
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

Bạn đổi dáng của cả nhóm bằng «.tabViewStyle». Với «.page», các tab thành những trang lướt ngang, hay gặp ở màn giới thiệu app. Với «.sidebarAdaptable», khách dùng iPad mở được thanh tab thành một thanh bên.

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
- **confirmationDialog** cho chọn giữa vài việc, thường dùng trước khi xoá.

Cũng như sheet, bạn mở hộp thoại bằng một giá trị optional, và nhận lại chính giá trị đó để viết nội dung:`, ui({ crop: 'full' })`
struct ContentView: View {
    @State private var leaving: Movie? = Movie.all[1]
    var body: some View {
        List(Movie.all) { movie in
            Button(movie.title) { leaving = movie }
        }
        .alert("Huỷ vé này?", item: $leaving) { movie in
            Button("Huỷ vé", role: .destructive) { }
            Button("Giữ lại", role: .cancel) { }
        } message: { movie in
            Text("Rạp sẽ hoàn tiền vé \(movie.title).")
        }
    }
}`, `
Người dùng bấm nút nào thì hộp thoại cũng tự đóng, và «leaving» về lại «nil». Cách viết với «item:» cần Xcode 27. Ở dự án cũ hơn, bạn sẽ gặp «.alert(_:isPresented:)» với một biến «Bool».

! Hộp thoại chặn mọi việc khác của người dùng, nên đừng dùng alert chỉ để báo “Đã lưu”, hiện một dòng chữ nhỏ là đủ. Bạn để dành alert cho những việc **không lấy lại được**.`], crop: 'full' },
    { t: 'Giữ nội dung đang nhập khi khách đóng sheet', s: 'Chặn vuốt đóng', g: 'v', d: [`
Khách viết được nửa lời nhắn cho rạp thì lỡ tay vuốt xuống. Sheet đóng lại, và mọi chữ vừa gõ mất theo.

Với «.interactiveDismissDisabled», bạn cho biết **lúc nào không được vuốt để đóng**, ở đây là khi đã có chữ. Khoá vuốt rồi thì phải còn một lối ra, nên nút Đóng hỏi lại một câu trước khi bỏ.

~ Nhân viên dọn phòng chiếu thấy trên ghế còn túi xách thì hỏi chủ của nó trước, chứ không dọn luôn.

Hộp thoại được gắn vào đúng nút Đóng, vì từ iOS 26, «confirmationDialog» bật ra ngay tại View mà bạn gắn nó vào.`],
      v: turns('Sheet đang có lời nhắn', 'full', x => ui`
struct NoteSheet: View {
    @Environment(\.dismiss) private var dismiss
    @State private var note = "Cho mình ghế gần lối đi"
    @State private var asking = ${x}
    var body: some View {
        VStack(spacing: 24) {
            TextField("Lời nhắn", text: $note)
                .textFieldStyle(.roundedBorder)
            Button("Đóng") {
                if note.isEmpty { dismiss() }
                else { asking = true }
            }
            .confirmationDialog("Bỏ lời nhắn này?",
                                isPresented: $asking,
                                titleVisibility: .visible) {
                Button("Bỏ lời nhắn", role: .destructive) {
                    dismiss()
                }
            }
        }
        .padding()
        .presentationDetents([.medium])
        .interactiveDismissDisabled(!note.isEmpty)
    }
}

struct ContentView: View {
    @State private var isOpen = true
    var body: some View {
        Button("Nhắn rạp") { isOpen = true }
            .sheet(isPresented: $isOpen) { NoteSheet() }
    }
}`, [
        ['Đang viết', 'false', 'Đã có chữ nên vuốt xuống thì sheet chỉ nhún rồi trở về chỗ cũ.'],
        ['Bấm Đóng', 'true', 'App hỏi lại một câu. Bấm ra ngoài thì khách quay về viết tiếp.']]) },
    { t: 'Chọn tab, sheet hay mở thêm màn hình', s: 'Chọn cách mở', g: 'q', d: [`
Khi người dùng đi **sâu hơn** vào cùng một nội dung, bạn mở thêm màn hình trong stack. Khi đó là một **việc riêng**, làm xong rồi quay lại, bạn dùng sheet.

Trên iPad còn có «.popover», một khung nhỏ chỉ vào đúng nút vừa bấm. Cùng đoạn code đó chạy trên iPhone thì khung này tự thành sheet.`, apple('documentation/swiftui/modal-presentations', 'Modal presentations', 'documentation/swiftui/tabview', 'TabView')],
      v: ['decide', { title: 'Mở màn hình này bằng gì?', nodes: {
        start: { q: 'Đây có phải một khu chính của app, lúc nào cũng cần tới không?', y: 'tab', n: 'deep' },
        deep: { q: 'Có phải người dùng muốn xem kỹ hơn mục vừa bấm không?', y: 'push', n: 'ask' },
        ask: { q: 'Có phải chỉ là một câu hỏi hay thông báo ngắn không?', y: 'warn', n: 'full' },
        full: { q: 'Có cần che kín màn hình, như khi xem phim hay đăng nhập không?', y: 'cover', n: 'sheet' },
        tab: { r: 'Tab', d: 'Một mục trong «TabView».' }, push: { r: 'NavigationLink', d: 'Mở thêm một màn hình trong stack.' },
        warn: { r: 'alert', d: 'Nếu có vài lựa chọn thì dùng «confirmationDialog».' },
        cover: { r: 'fullScreenCover', d: 'Bạn phải tự làm nút đóng, vì kiểu này không vuốt xuống được.' },
        sheet: { r: 'sheet', d: 'Nếu nội dung ngắn, bạn thêm «.presentationDetents».' } } }] }],
  quiz: [
    { q: 'Mỗi tab có một «NavigationStack» riêng để làm gì?', a: ['Vì «TabView» bắt buộc phải có', 'Để mỗi tab giữ vị trí của riêng nó', 'Để các tab dùng chung một tiêu đề'], c: 1, w: 'Nhờ vậy khi đổi tab rồi quay về, người dùng vẫn ở màn hình đang xem.' },
    { q: 'Với «.sheet(item: $picked)», khi người dùng vuốt đóng thì «picked» bằng gì?', a: ['Vẫn là phim đang xem', '«nil»', 'Phim đầu tiên trong danh sách'], c: 1, w: 'SwiftUI ghi ngược giá trị này qua binding.' },
    { q: 'Màn hình chọn bộ lọc rồi bấm Áp dụng thì nên mở bằng gì?', a: ['Sheet', 'Tab', 'Alert'], c: 0, w: 'Đây là một việc riêng, làm xong rồi quay lại chỗ cũ.' },
    { q: 'Khách đang điền dở đơn trong sheet, lỡ vuốt xuống là mất hết. Bạn thêm gì?', a: ['«.presentationDetents([.large])» để sheet cao hơn', '«.interactiveDismissDisabled» khi đơn đã có chữ', '«.alert» báo mất dữ liệu sau khi sheet đóng'], c: 1, w: 'Chặn vuốt mà không để lại lối ra thì khách bị kẹt, nên lúc nào cũng phải có nút đóng đi kèm, và nút đó hỏi lại trước khi bỏ.' },
    { q: '«.sheet(isPresented: $show)» với «picked!» bên trong thỉnh thoảng crash. Cách chắc chắn hơn?', a: ['Đợi một giây rồi mới mở sheet', 'Dùng «.sheet(item: $picked)»', 'Đổi sang «fullScreenCover(isPresented:)»'], c: 1, w: 'Với «item», sheet chỉ mở khi đã có phim và đưa thẳng phim đó cho bạn, nên không còn hai biến để lệch nhau.' }]
},
{
  id: 'nhap-lieu', name: 'Nhập liệu', sum: 'Form, các kiểu ô chọn, ô chữ, bàn phím, và báo lỗi đúng lúc.',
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
    { t: 'Chọn đúng kiểu ô cho từng dữ liệu', s: 'Chọn kiểu ô', g: 'm', d: [`
Muốn biết khách ngồi phòng nào, bạn có thể bắt họ gõ chữ, hoặc cho họ chạm một cái là xong. Dữ liệu càng ít lựa chọn thì càng nên để khách **chọn** thay vì gõ:

- «Toggle» dành cho chuyện có hoặc không.
- «Picker» dành cho một trong vài lựa chọn.
- «Stepper» dành cho con số nhỏ, tăng giảm từng nấc, như số ghế.
- «Slider» dành cho con số không cần chính xác, như âm lượng.
- «DatePicker» dành cho ngày và giờ.

Riêng «Picker» có nhiều dáng, đổi bằng «.pickerStyle». Khi chỉ có hai tới bốn lựa chọn ngắn thì «.segmented» tiện nhất, vì khách thấy hết mà không phải mở ra.

! Giá trị trong «.tag» phải **cùng kiểu** với «selection». Nếu một bên là «Int», một bên là «String» thì code vẫn biên dịch được, nhưng khách bấm mãi mà không mục nào được chọn.`],
      v: turns('Cùng một Picker', 'top', x => ui`
struct ContentView: View {
    @State private var room = 1
    var body: some View {
        Form {
            Picker("Phòng", selection: $room) {
                Text("Thường").tag(1)
                Text("IMAX").tag(2)
                Text("Ghế đôi").tag(3)
            }
            .pickerStyle(${x})
        }
    }
}`, [
        ['menu', '.menu', 'Mặc định trong «Form». Gọn một dòng, bấm vào thì mở ra danh sách.'],
        ['segmented', '.segmented', 'Thấy hết mọi lựa chọn. Chỉ hợp khi ít và chữ ngắn.'],
        ['inline', '.inline', 'Mỗi lựa chọn một dòng, có dấu tích. Hợp khi chữ dài.'],
        ['wheel', '.wheel', 'Bánh xe quay. Hợp với dãy số dài mà khách đã quen thứ tự, như giờ và phút.']]) },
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
      v: ['sorter', { title: 'Nên tắt tự sửa lỗi ở ô nào?', ask: 'Có nên tắt tự sửa lỗi chính tả ở ô này không?', yes: 'Tắt', no: 'Để nguyên', items: [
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
        { l: [9, 10], s: { f: 'name', a: 'An' }, n: 'Người dùng gõ tên. «.submitLabel(.next)» đổi phím Return thành mũi tên sang phải, báo là còn ô tiếp theo.' },
        { l: [11], s: { f: 'phone', a: 'An' }, n: 'Bấm Return thì «focus» đổi, con trỏ nhảy sang ô sau mà bàn phím không hạ.' },
        { l: [14], s: { f: 'nil', a: 'An', b: '090…' }, n: 'Xong ô cuối, code gán «nil» và bàn phím hạ xuống.' }] }] },
    { t: 'Nhập nhiều dòng và thêm nút hạ bàn phím', s: 'Nhiều dòng', g: 'm', crop: 'full', d: [`
Bàn phím số không có phím Return, còn ở ô nhiều dòng thì Return lại dùng để xuống dòng. Khách gõ xong không biết làm sao hạ bàn phím, trong khi nó đang che mất nút Đặt vé.

Bạn thêm một nút Xong ngay trên bàn phím, bằng «.toolbar» với vị trí «.keyboard» (chương sau sẽ nói kỹ về «.toolbar»):`, ui({ crop: 'full' })`
struct ContentView: View {
    @State private var note = "Cho mình ghế gần lối đi, vì mẹ mình đi lại chậm."
    @FocusState private var isTyping: Bool
    var body: some View {
        NavigationStack {
            Form {
                TextField("Lời nhắn", text: $note,
                          axis: .vertical)
                    .lineLimit(3...6)
                    .focused($isTyping)
            }
            .navigationTitle("Nhắn rạp")
            .scrollDismissesKeyboard(.interactively)
            .toolbar {
                ToolbarItemGroup(placement: .keyboard) {
                    Spacer()
                    Button("Xong") { isTyping = false }
                }
            }
        }
        .onAppear { isTyping = true }
    }
}`, `
- «axis: .vertical» cho ô cao dần theo chữ, còn «.lineLimit(3...6)» giữ nó trong khoảng ba tới sáu dòng.
- «.scrollDismissesKeyboard(.interactively)» cho khách kéo màn hình xuống để đẩy bàn phím đi theo ngón tay.

Khi khách cần cả một trang để viết, như bài đánh giá phim, bạn dùng «TextEditor». Từ iOS 26, nó soạn được cả chữ đậm, chữ nghiêng nếu bạn đưa vào một «AttributedString».`] },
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
    { q: 'Làm sao hạ bàn phím bằng code?', a: ['Gán «focus = nil»', 'Gọi «dismiss()»', 'Gọi «Keyboard.hide()»'], c: 0, w: 'Khi không còn ô nào giữ con trỏ thì bàn phím tự hạ xuống.' },
    { q: '«isValid» nên là gì?', a: ['Một «@State» cập nhật khi gõ', 'Một computed property', 'Một «@Binding» từ View cha'], c: 1, w: 'Nó tính được từ những gì đang có trong ô nhập, nên không cần lưu riêng.' },
    { q: '«.textContentType» để làm gì?', a: ['Chặn không cho gõ sai định dạng', 'Giúp hệ thống gợi ý điền sẵn', 'Đổi bàn phím cho hợp với ô đó'], c: 1, w: 'Nó chỉ giúp gợi ý chứ không kiểm tra xem người dùng nhập đúng hay sai.' },
    { q: 'Khách bấm vào «Picker» nhưng không mục nào được chọn, app cũng không báo lỗi. Bạn kiểm tra gì trước?', a: ['«.pickerStyle» có hợp với số lựa chọn không', '«.tag» có cùng kiểu với «selection» không', '«Picker» đã nằm trong «Section» chưa'], c: 1, w: 'SwiftUI so giá trị trong «.tag» với «selection». Khác kiểu thì không bao giờ bằng nhau, nên không mục nào khớp.' },
    { q: 'Nút Đặt vé bị khoá mà khách không hiểu vì sao. Thiếu gì?', a: ['Một alert liệt kê lỗi khi vừa mở màn', 'Dòng chữ nói rõ ô nào chưa đúng', 'Màu đỏ cho nút thay vì màu xám nhạt'], c: 1, w: 'Khoá nút mà không nói lý do thì khách không biết phải làm gì. Bạn phải chỉ ra đúng ô và đúng lỗi, và chỉ hiện sau khi khách đã gõ.' }]
},
{
  id: 'tim-kiem', name: 'Tìm kiếm và thanh công cụ', sum: 'Ô tìm kiếm có sẵn, nút trên thanh, chọn nhiều dòng, và nên hiện gì khi không có dữ liệu.',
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
        ['Gõ “mua”', 'mua', 'Phim “Mưa Đầu Mùa” vẫn hiện ra, vì «localizedStandardContains» bỏ qua hoa thường và dấu của nguyên âm.'],
        ['Không thấy', 'xyz', '«ContentUnavailableView.search» là màn hình trống có sẵn cho việc tìm.']]) },
    { t: 'Gợi ý từ khoá và thu hẹp phạm vi tìm', s: 'Gợi ý, phạm vi', g: 'm', crop: 'full', d: [`
Khách mở ô tìm kiếm rồi ngồi nghĩ xem nên gõ gì. Bạn giúp họ bằng hai cách, đều gắn ngay sau «.searchable»:

- «.searchSuggestions» hiện vài gợi ý. Bấm vào gợi ý nào thì chữ trong «.searchCompletion» được điền vào ô.
- «.searchScopes» thêm một hàng nút để thu hẹp phạm vi. Mặc định, hàng này chờ tới lúc khách gõ chữ mới hiện. Với «.onSearchPresentation» thì nó hiện ngay khi ô tìm được mở.`, ui({ crop: 'full' })`
struct ContentView: View {
    @State private var text = ""
    @State private var onlyShort = false
    @State private var isSearching = false
    private var found: [Movie] {
        Movie.all.filter {
            (!onlyShort || $0.minutes < 100)
                && (text.isEmpty
                    || $0.title.localizedStandardContains(text))
        }
    }
    var body: some View {
        NavigationStack {
            List(found) { MovieRow(movie: $0) }
                .navigationTitle("Phim")
                .searchable(text: $text, isPresented: $isSearching)
                .searchScopes($onlyShort,
                              activation: .onSearchPresentation) {
                    Text("Tất cả").tag(false)
                    Text("Dưới 100 phút").tag(true)
                }
                .searchSuggestions {
                    if text.isEmpty {
                        Label("Đảo Sương", systemImage: "clock")
                            .searchCompletion("Đảo Sương")
                        Label("Trạm Cuối", systemImage: "clock")
                            .searchCompletion("Trạm Cuối")
                    }
                }
                .task {
                    try? await Task.sleep(for: .seconds(1))
                    isSearching = true
                }
        }
    }
}`, `
Khi khách bắt đầu gõ, danh sách gợi ý rỗng đi nên kết quả tìm được hiện ra.

«isPresented» cho code tự mở và đóng ô tìm kiếm. Trong app thật, bạn thường gán nó khi khách bấm một nút, còn ở đây ô tìm tự mở để bạn thấy ngay hai phần trên.

! Trên iOS 27, để «isSearching» bằng «true» từ đầu, hoặc gán ngay trong «.onAppear», thì ô tìm vẫn đóng. Vì vậy đoạn code này chờ một giây cho màn hình hiện xong rồi mới mở.`] },
    { t: 'Đặt nút lên thanh công cụ', s: 'toolbar', g: 'm', d: [`
Với «.toolbar», bạn khai báo vị trí nút theo **ý nghĩa** của nó, chẳng hạn đây là nút Xong, thay vì nói “đặt ở góc phải”. Nút Xong trên iPhone nằm bên phải, nhưng trên máy khác có thể nằm nơi khác, và hệ thống sẽ tự đặt đúng theo thói quen của từng loại máy.

- «.cancellationAction» và «.confirmationAction» dành cho nút Huỷ và nút Xong của một sheet.
- «.topBarTrailing» là góc trên bên phải.
- «.bottomBar» là thanh dưới.

Tiêu đề to hay nhỏ thì chỉnh bằng «.navigationBarTitleDisplayMode». Màn chi tiết thường dùng «.inline» để nhường chỗ cho nội dung.`, ui({ crop: 'full' })`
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
    { t: 'Chọn nhiều dòng rồi xử lý một lượt', s: 'Chọn nhiều dòng', g: 'm', crop: 'full', d: [`
Muốn xoá mười vé cũ mà phải vuốt từng vé thì rất nản. Khách cần một chế độ cho phép đánh dấu nhiều dòng, rồi bấm một nút.

«List» đã có sẵn chế độ này. Bạn đưa vào một «Set» các mã qua «selection», và đặt «EditButton» lên thanh để bật tắt nó:`, ui({ crop: 'full' })`
struct ContentView: View {
    @State private var movies = Movie.all
    @State private var picked: Set<Movie.ID> = [2, 3]
    @State private var mode = EditMode.active
    var body: some View {
        NavigationStack {
            List(movies, selection: $picked) { movie in
                MovieRow(movie: movie)
            }
            .navigationTitle("Đã chọn \(picked.count)")
            .toolbar {
                ToolbarItem(placement: .topBarLeading) {
                    Button("Xoá") {
                        movies.removeAll {
                            picked.contains($0.id)
                        }
                        picked = []
                    }
                    .disabled(picked.isEmpty)
                }
                ToolbarItem(placement: .topBarTrailing) {
                    EditButton()
                }
            }
            .environment(\.editMode, $mode)
        }
    }
}`, `
Biến «mode» trong ví dụ chỉ để chế độ chọn bật sẵn. Bình thường bạn bỏ nó đi, và «EditButton» tự lo phần bật tắt.

Kiểu của «selection» quyết định khách chọn được mấy dòng. Một giá trị optional thì chọn được một dòng, còn «Set» thì chọn được nhiều.`] },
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
    { q: '«.searchable» có tự lọc danh sách không?', a: ['Có, nó so chữ với mọi «Text» trong dòng', 'Không, nó chỉ đưa chữ cho bạn lọc', 'Có, miễn là dùng kèm với «List»'], c: 1, w: 'Nó chỉ lo phần ô nhập, còn lọc thế nào là việc của bạn.' },
    { q: 'Vì sao dùng «localizedStandardContains»?', a: ['Nó tìm nhanh hơn «contains» thường', 'Nó bỏ qua hoa thường và dấu', 'Nó tự sửa lỗi chính tả khi tìm'], c: 1, w: 'Người Việt hay gõ tìm kiếm không dấu, nên so sánh kiểu này rất tiện.' },
    { q: 'Nút Xong của một sheet nên đặt ở đâu?', a: ['«.confirmationAction»', '«.cancellationAction»', 'Tự đặt bằng «HStack»'], c: 0, w: 'Bạn cho biết ý nghĩa của nút, còn vị trí và kiểu chữ thì hệ thống lo.' },
    { q: 'Danh sách vé cần cho chọn nhiều dòng để xoá một lần. «selection» của «List» nên là gì?', a: ['«Ticket?»', '«Set<Ticket.ID>»', 'Một «Bool» cho mỗi dòng'], c: 1, w: 'Kiểu optional chỉ giữ được một dòng. «Set» giữ được nhiều mã, và «EditButton» bật chế độ đánh dấu.' },
    { q: 'Khách gõ “trạm” rồi xoá đi, nhưng danh sách vẫn chỉ còn một phim. Lỗi ở đâu?', a: ['Code đã gán kết quả lọc đè lên mảng gốc', '«.searchable» không báo khi ô bị xoá trống', 'Danh sách còn thiếu «ContentUnavailableView»'], c: 0, w: 'Lọc là **tính ra** một danh sách khác, còn mảng gốc phải giữ nguyên để có cái mà quay lại.' }]
});
