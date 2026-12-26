part('Chuyển động và hình vẽ',
{
  id: 'chuyen-dong', name: 'Chuyển động', sum: 'Bạn đổi dữ liệu, còn SwiftUI vẽ những khung hình ở giữa.',
  steps: [
    { t: 'Tạo chuyển động với withAnimation', s: 'withAnimation', g: 'k', d: [`
Một tấm áp phích đang nhỏ bỗng nhiên to đùng thì người dùng phải mất một nhịp để hiểu chuyện gì vừa xảy ra. Nếu nó lớn lên từ từ, họ thấy ngay đó vẫn là tấm vừa rồi.

Bạn không phải vẽ từng khung hình. Bạn chỉ cho biết **trạng thái đầu và trạng thái cuối**, còn SwiftUI tự điền phần ở giữa. Để làm vậy, bạn bọc dòng đổi dữ liệu trong «withAnimation», và mọi thứ thay đổi theo dữ liệu đó đều sẽ chuyển động.`, ui({ shot: 0 })`
struct ContentView: View {
    @State private var big = false
    var body: some View {
        Poster(movie: Movie.all[2])
            .frame(width: big ? 260 : 120)
            .onTapGesture {
                withAnimation(.smooth(duration: 0.8)) {
                    big.toggle()
                }
            }
    }
}`],
      v: ['motion', { title: 'Áp phích lớn lên', modes: [
        { name: 'Không animation', f: 'none', n: 'View nhảy thẳng sang trạng thái cuối.' },
        { name: 'linear', f: 'linear', n: 'Chạy đều từ đầu tới cuối, trông như máy, nên chỉ hợp với vòng xoay.' },
        { name: 'smooth', f: 'smooth', n: 'Vào nhanh rồi dừng êm. Đây là kiểu mặc định của SwiftUI.' },
        { name: 'bouncy', f: 'bouncy', n: 'Vượt quá một chút rồi quay về, hợp với những phản hồi vui như bấm thích.' }] }] },
    { t: 'Chọn kiểu chuyển động', s: 'Lò xo', g: 'c', d: [`
Mặc định, SwiftUI dùng chuyển động kiểu **lò xo** (spring). Điểm hay của nó là khi đang chạy mà phải đổi hướng, nó đi tiếp từ **vận tốc hiện có** nên không bị giật.

~ Như chiếc ghế nệm trong rạp. Bạn vừa ngồi xuống đã đứng lên, ghế bật trở lại từ đúng chỗ đang lún, chứ không giật về vị trí ban đầu rồi mới bật.

- «.smooth» không nảy, «.snappy» nảy rất nhẹ, còn «.bouncy» nảy rõ.
- «.spring(duration: 0.5, bounce: 0.3)» cho bạn tự chỉnh.
- «.easeInOut» và «.linear» là đường cong theo thời gian, không phải lò xo.

Khi cần, bạn thêm «.delay(0.2)» hoặc «.repeatForever()» vào cuối.`],
      v: ['motion', { title: 'Bốn viên bi, cùng quãng đường', race: 1, modes: [
        { name: 'Thả cùng lúc', all: ['linear', 'smooth', 'snappy', 'bouncy'], n: 'Cả bốn đều dài 0,8 giây. Bấm lại để xem lần nữa.' }] }] },
    { t: 'withAnimation khác .animation thế nào', s: 'Hai cách gắn', g: 'm', d: [`
Có hai cách để cho một thay đổi chuyển động:

- «withAnimation { … }» bọc quanh **thay đổi**. Mọi View bị thay đổi đó ảnh hưởng đều chuyển động.
- «.animation(.smooth, value: x)» gắn vào **View**. Chỉ View đó chuyển động, và chỉ khi «x» đổi.

Nếu muốn phần này động còn phần kia đứng yên thì bạn dùng cách thứ hai.`, ui({ shot: 0 })`
struct ContentView: View {
    @State private var seats = 2
    var body: some View {
        VStack(spacing: 20) {
            Text("\(seats)")
                .font(.system(.largeTitle, design: .rounded))
                .contentTransition(.numericText())
                .animation(.snappy, value: seats)
            Stepper("Số ghế", value: $seats, in: 1...8)
        }
        .padding()
    }
}`, `
Ở ví dụ trên, «.contentTransition(.numericText())» làm chữ số lăn như đồng hồ thay vì đổi cái một.

! Đừng viết «.animation(.smooth)» mà thiếu «value». Cách cũ này đã bị bỏ, vì nó làm chuyển động lan sang cả những phần bạn không định cho động.`],
      v: ['sorter', { title: 'Có chuyển động không?', ask: 'Thay đổi này có mượt khi bọc trong withAnimation không?', yes: 'Có', no: 'Không', items: [
        { txt: 'Độ mờ từ 0 sang 1', yes: true, why: 'Đây là con số nên có các giá trị ở giữa để điền vào.' },
        { txt: 'Đổi tên biểu tượng từ "heart" sang "heart.fill"', yes: false, why: 'Hai hình khác nhau thì không có gì “ở giữa”. Bạn dùng «.contentTransition(.symbolEffect(.replace))».' },
        { txt: 'Màu từ xám sang tím', yes: true, why: 'Màu thật ra cũng là các con số.' },
        { txt: 'Vị trí khi thêm Spacer vào đầu HStack', yes: true, why: 'Vẫn là View cũ, chỉ đổi chỗ, nên nó trượt đi được.' }] }] },
    { t: 'Cho biểu tượng SF Symbols chuyển động', s: 'symbolEffect', g: 'm', d: [`
SF Symbols có sẵn các hiệu ứng như «.bounce», «.pulse», «.wiggle», «.replace». Khi bạn thêm «value:», hiệu ứng chạy một lần mỗi khi giá trị đổi.`, ui({ shot: 0 })`
struct ContentView: View {
    @State private var liked = false
    var body: some View {
        Button {
            liked.toggle()
        } label: {
            Image(systemName: liked ? "heart.fill" : "heart")
                .font(.system(size: 60))
                .foregroundStyle(liked ? .red : .gray)
                .contentTransition(.symbolEffect(.replace))
        }
        .sensoryFeedback(.success, trigger: liked)
    }
}`, `
«.sensoryFeedback» thêm một nhịp rung khi giá trị đổi, nhưng phải cầm máy thật mới cảm nhận được.

Bạn đừng cho mọi biểu tượng cùng cử động. Cử động nên dùng để đáp lại việc người dùng vừa làm, hoặc để báo có điều gì mới. Nếu thứ gì cũng nhảy thì chẳng ai biết phải nhìn vào đâu.`, apple('documentation/swiftui/animations', 'Animations')],
      v: ['motion', { title: 'Bấm thích', heart: 1, modes: [
        { name: 'Bấm', f: 'bouncy', n: 'Tim rỗng thu nhỏ rồi tim đầy bật ra. Đây chỉ là hình minh hoạ, bạn chạy thử để thấy bản thật.' }] }] }],
  quiz: [
    { q: 'Vì sao lò xo hợp với giao diện hơn đường cong thời gian?', a: ['Nảy cho vui', 'Đổi hướng giữa chừng vẫn mượt vì giữ vận tốc', 'Tốn ít pin'], c: 1, w: 'Người dùng hay bấm tiếp ngay khi chuyển động trước còn chưa xong.' },
    { q: 'Bạn chỉ muốn một chữ số chuyển động, phần còn lại đứng yên. Dùng gì?', a: ['«withAnimation»', '«.animation(_:value:)» trên chữ đó'], c: 1, w: 'Nó chỉ tác động lên đúng View được gắn.' },
    { q: 'Muốn chuyển động thì bạn phải làm gì?', a: ['Vẽ từng khung hình', 'Đổi dữ liệu và nói nó diễn ra thế nào'], c: 1, w: 'Phần ở giữa đã có SwiftUI tự điền.' },
    { q: 'Đổi «.id» của áp phích bên trong «withAnimation». Áp phích có lớn dần từ nhỏ sang to không?', a: ['Có, luôn mượt', 'Không, đó là hai View khác nhau, nên cái cũ mờ đi và cái mới hiện ra', 'Lỗi biên dịch'], c: 1, w: 'Muốn nối trạng thái đầu với trạng thái cuối thì hai bên phải là **cùng một View**, tức là cùng danh tính (chương 10).' }]
},
{
  id: 'chuyen-canh', name: 'Chuyển cảnh', sum: 'Khi một View xuất hiện, biến mất, hoặc bay từ chỗ này sang chỗ khác.',
  steps: [
    { t: 'Chuyển động khi View hiện ra, biến mất', s: 'transition', g: 'k', d: [`
Một View vừa mới xuất hiện thì không có “trạng thái trước đó” để SwiftUI nối vào. **«.transition»** cho biết nó **đi vào từ đâu và đi ra bằng cách nào**. Nếu bạn không ghi gì thì nó mờ dần.`, ui({ shot: 0 })`
struct ContentView: View {
    @State private var held = false
    var body: some View {
        VStack {
            if held {
                Text("Đã giữ ghế A2")
                    .padding()
                    .background(.green, in: .capsule)
                    .transition(.move(edge: .top)
                        .combined(with: .opacity))
            }
            Spacer()
            Button("Giữ ghế") {
                withAnimation(.bouncy) { held.toggle() }
            }
        }
    }
}`, `
! «.transition» chỉ mô tả **cách** vào ra chứ không tự làm gì chuyển động. Nếu thiếu «withAnimation» ở dòng đổi dữ liệu, View vẫn hiện ra đột ngột.`],
      v: ['motion', { title: 'Thông báo giữ vé', toast: 1, modes: [
        { name: '.opacity', f: 'smooth', w: 'opacity', n: 'Mặc định: hiện mờ dần.' },
        { name: '.scale', f: 'bouncy', w: 'scale', n: 'Phóng từ nhỏ ra.' },
        { name: '.move(edge: .top)', f: 'bouncy', w: 'move', n: 'Trượt từ mép trên xuống. Muốn thêm mờ dần thì dùng «.combined».' }] }] },
    { t: 'Nối hai View thành một chuyển động', s: 'matchedGeometry', g: 'm', d: [`
Khi khách bấm vào một chiếc vé, chiếc vé nhỏ biến mất ở đây và chiếc vé to hiện ra ở kia. Mắt người không tự nối được hai chuyện đó, trừ khi thấy chiếc vé **bay** từ chỗ này sang chỗ kia.

Bên trong thật ra là **hai View** khác nhau. «matchedGeometryEffect» báo cho SwiftUI biết hai View này là một, nhờ vậy nó nối khung của chúng lại. Hai bên nhận ra nhau bằng một mã chung, đặt trong «@Namespace».`, ui`
struct ContentView: View {
    @Namespace private var room
    @State private var big = true
    private let movie = Movie.all[3]
    var body: some View {
        VStack {
            if big {
                Poster(movie: movie)
                    .matchedGeometryEffect(id: "poster", in: room)
                    .frame(width: 220)
            } else {
                HStack {
                    Poster(movie: movie)
                        .matchedGeometryEffect(id: "poster", in: room)
                        .frame(width: 50)
                    Text(movie.title)
                    Spacer()
                }
            }
        }
        .padding()
        .onTapGesture { withAnimation(.smooth) { big.toggle() } }
    }
}`, `
! Bạn đặt «matchedGeometryEffect» **trước** «.frame», và mỗi lúc chỉ nên có một trong hai View trên màn hình. Nếu cả hai cùng hiện, SwiftUI không biết phải lấy khung của bên nào.`] },
    { t: 'Phóng to áp phích thành màn chi tiết', s: 'Phóng vào', g: 'm', d: [`
Bước trước nối hai chỗ trong **cùng một màn hình**. Còn khi chuyển giữa **hai màn hình** của «NavigationStack» hoặc mở một sheet, từ iOS 18 bạn có thể cho màn mới **nở ra từ đúng tấm áp phích vừa bấm**, và vuốt để thu về.

Bạn cần hai dòng dùng chung một mã:

- «.matchedTransitionSource» đặt trên áp phích trong lưới.
- «.navigationTransition(.zoom(…))» đặt trên màn hình đích.`, ui({ crop: 'top' })`
struct ContentView: View {
    @Namespace private var room
    var body: some View {
        NavigationStack {
            ScrollView {
                LazyVGrid(columns: [
                    GridItem(.adaptive(minimum: 100))
                ]) {
                    ForEach(Movie.all) { movie in
                        NavigationLink {
                            Poster(movie: movie)
                                .padding(60)
                                .navigationTransition(.zoom(
                                    sourceID: movie.id, in: room))
                        } label: {
                            Poster(movie: movie)
                                .matchedTransitionSource(
                                    id: movie.id, in: room)
                        }
                    }
                }
                .padding()
            }
            .navigationTitle("Phim")
        }
    }
}`], crop: 'top' },
    { t: 'Chuyển động qua nhiều chặng', s: 'phaseAnimator', g: 'm', d: [`
Khi chuyển động đi qua **vài chặng nối nhau**, bạn dùng «phaseAnimator» (iOS 17). Bạn đưa vào danh sách các chặng và cho biết mỗi chặng trông ra sao. Nếu có «trigger», chuỗi này chạy một vòng mỗi khi giá trị đó đổi.`, ui({ shot: 0 })`
struct ContentView: View {
    @State private var taps = 0
    var body: some View {
        Image(systemName: "ticket.fill")
            .font(.system(size: 60))
            .foregroundStyle(.indigo)
            .phaseAnimator([0, 1, 2], trigger: taps) { view, step in
                view
                    .scaleEffect(step == 1 ? 1.4 : 1)
                    .rotationEffect(.degrees(step == 1 ? 12 : 0))
            } animation: { step in
                step == 1 ? .bouncy : .smooth
            }
            .onTapGesture { taps += 1 }
    }
}`, `
Nếu cần chỉnh từng thuộc tính theo mốc thời gian riêng, bạn dùng «keyframeAnimator».

! Có những người bị chóng mặt vì chuyển động. Bạn nên đọc «\\.accessibilityReduceMotion» và thay các chuyển động lớn bằng mờ dần.`, apple('documentation/swiftui/controlling-the-timing-and-movements-of-your-animations', 'Controlling timing and movements')],
      v: ['tabs', { title: 'Ba chặng của tấm vé', tabs: [
        { name: 'Chặng 0', s: { k: 0 }, n: 'Đứng yên.' }, { name: 'Chặng 1', s: { k: 1 }, n: 'To lên 1,4 lần, nghiêng 12 độ, theo kiểu nảy.' }, { name: 'Chặng 2', s: { k: 2 }, n: 'Về như cũ, dừng êm.' }] }] }],
  quiz: [
    { q: '«.transition» chạy khi nào?', a: ['Khi màu đổi', 'Khi View xuất hiện hoặc biến mất', 'Luôn luôn'], c: 1, w: 'Ngoài ra, thay đổi đó còn phải nằm trong một animation.' },
    { q: 'Đã có «.transition» mà View vẫn hiện đột ngột. Thiếu gì?', a: ['«withAnimation» quanh chỗ đổi', '«@Namespace»', '«Spacer»'], c: 0, w: 'Transition chỉ mô tả cách vào ra, phải có animation thì nó mới diễn ra theo thời gian.' },
    { q: 'Để áp phích trong lưới phóng to thành màn chi tiết, bạn cần cặp nào?', a: ['«matchedTransitionSource» và «navigationTransition»', '«onAppear» và «onDisappear»'], c: 0, w: 'Hai bên phải dùng cùng một mã và cùng một «@Namespace».' },
    { q: 'Người dùng bật Giảm chuyển động trong Cài đặt. App nên làm gì với cảnh vé bay khắp màn hình?', a: ['Giữ nguyên cho đẹp', 'Thay bằng mờ dần', 'Tắt hết, không báo gì'], c: 1, w: 'Người dùng vẫn cần biết có gì vừa đổi, chỉ là đừng dùng chuyển động lớn làm họ chóng mặt.' }]
},
{
  id: 'cu-chi', name: 'Cử chỉ', sum: 'Chạm, kéo, chụm hai ngón, và khi nào nên để hệ thống tự lo.',
  steps: [
    { t: 'Kéo View theo ngón tay', s: 'DragGesture', g: 'm', d: [`
«DragGesture» báo cho bạn biết ngón tay đã kéo đi bao xa. **@GestureState** giữ quãng đường đó trong lúc kéo và **tự trở về ban đầu** khi người dùng nhấc tay.

Ở ví dụ bên cạnh có tới **hai** giá trị, vì mỗi lần kéo mới thì quãng đường lại được đếm từ 0. Nếu chỉ có một biến, tới lần kéo thứ hai áp phích sẽ nhảy về giữa màn hình. Vì vậy «place» nhớ chỗ đã đặt, còn «drag» chỉ là phần đang kéo thêm.`],
      v: ['trace', { title: 'Kéo áp phích', code: ui({ shot: 0 })`
struct ContentView: View {
    @GestureState private var drag = CGSize.zero
    @State private var place = CGSize.zero
    var body: some View {
        Poster(movie: Movie.all[0])
            .frame(width: 140)
            .offset(x: place.width + drag.width,
                    y: place.height + drag.height)
            .gesture(
                DragGesture()
                    .updating($drag) { value, state, _ in
                        state = value.translation
                    }
                    .onEnded { value in
                        place.width += value.translation.width
                        place.height += value.translation.height
                    })
    }
}`, frames: [
        { l: [2, 3], s: { d: 0, p: 0 }, n: 'Chưa kéo gì nên cả hai đều bằng 0.' },
        { l: [11, 12], s: { d: 40, p: 0 }, n: 'Đang kéo, «drag» theo sát ngón tay.' },
        { l: [11, 12], s: { d: 90, p: 0 }, n: 'Vẫn đang kéo, còn «place» chưa đổi.' },
        { l: [14, 15, 16], s: { d: 0, p: 90 }, n: 'Khi nhấc tay, quãng kéo được cộng vào «place» còn «drag» tự về 0, nên áp phích ở nguyên chỗ mới.' }] }] },
    { t: 'Chạm hai lần, nhấn giữ và chụm', s: 'Chạm, giữ, chụm', g: 't', d: [table('Muốn|Dùng', [['Chạm', '«Button», hoặc «.onTapGesture» cho thứ không phải nút'], ['Chạm hai lần', '«.onTapGesture(count: 2)»'], ['Nhấn giữ ra menu', '«.contextMenu»'], ['Nhấn giữ', '«.onLongPressGesture»'], ['Chụm để phóng', '«MagnifyGesture»'], ['Xoay hai ngón', '«RotateGesture»'], ['Kéo thả giữa các chỗ', '«.draggable», «.dropDestination»']]), `
Trước khi tự viết một cử chỉ, bạn xem hệ thống đã có sẵn chưa. Vuốt để xoá, kéo để tải lại hay nhấn giữ ra menu đều có rồi, và người dùng cũng quen tay.`, ui({ shot: 0 })`
struct ContentView: View {
    @State private var zoom = 1.0
    var body: some View {
        Poster(movie: Movie.all[1])
            .frame(width: 200)
            .scaleEffect(zoom)
            .gesture(MagnifyGesture().onChanged { value in
                zoom = min(max(value.magnification, 1), 3)
            })
            .contextMenu {
                Button("Giữ vé", systemImage: "ticket") { }
                Button("Chia sẻ", systemImage: "square.and.arrow.up") { }
            }
    }
}`, `
! Cử chỉ thì **vô hình**, nhìn vào màn hình không ai biết là chụm được hay vuốt được. Vì vậy việc nào quan trọng thì phải có thêm một nút nhìn thấy được.`],
      v: ['sorter', { title: 'Có sẵn chưa?', ask: 'Việc này đã có sẵn, không cần tự viết cử chỉ phải không?', yes: 'Có sẵn', no: 'Phải tự viết', items: [
        { txt: 'Vuốt trái để xoá dòng', yes: true, why: '«.onDelete» hoặc «.swipeActions».' },
        { txt: 'Vuốt thẻ phim sang trái, phải để chọn thích hay không', yes: false, why: 'Bạn dùng «DragGesture» rồi xét quãng đường khi nhấc tay.' },
        { txt: 'Lướt ngang giữa các ảnh, dừng từng tấm', yes: true, why: '«ScrollView» với «.scrollTargetBehavior(.viewAligned)».' }] }] },
    { t: 'Khi hai cử chỉ tranh nhau', s: 'Tranh nhau', g: 'v', d: [`
Khi cả View cha và View con đều có cử chỉ, **View con được ưu tiên**. Điều này thường đúng ý người dùng: họ chạm vào nút trong thẻ phim là muốn bấm **nút đó**, không phải mở cả thẻ.

Nếu muốn khác đi, bạn có hai lựa chọn:

- «.highPriorityGesture» cho View cha thắng.
- «.simultaneousGesture» cho cả hai cùng chạy.

Kéo ngang bên trong một danh sách cuộn dọc rất dễ bị danh sách giành mất. Bạn đặt «DragGesture(minimumDistance: 20)» để những cú chạm và cuộn nhẹ không bị hiểu thành kéo.

! Phần trống trong «HStack» không nhận được chạm. Bạn thêm «.contentShape(.rect)» để bấm vào đâu trên dòng cũng được.`, ui`
struct ContentView: View {
    @State private var taps = 0
    var body: some View {
        HStack {
            Text("Phòng 2")
            Spacer()
            Text("Chạm \(taps) lần")
        }
        .padding()
        .background(.yellow.opacity(0.3))
        .contentShape(.rect)
        .onTapGesture { taps += 1 }
        .padding()
    }
}`, apple('documentation/swiftui/gestures', 'Gestures')],
      v: ['tabs', { title: 'Cha và con cùng có onTapGesture', tabs: [
        { name: 'Mặc định', s: { w: ['con'] }, n: 'Chạm vào View con thì chỉ View con chạy.' },
        { name: 'highPriority', s: { w: ['cha'] }, n: 'Gắn «.highPriorityGesture» ở View cha thì chỉ cha chạy.' },
        { name: 'simultaneous', s: { w: ['cha', 'con'] }, n: 'Cả hai cùng chạy.' }] }] }],
  quiz: [
    { q: 'Vừa nhấc tay thì View nhảy về chỗ cũ. Vì sao?', a: ['Dùng «@GestureState» mà chưa lưu lại ở «.onEnded»', 'Lỗi hệ thống'], c: 0, w: '«@GestureState» luôn tự trở về giá trị ban đầu khi thao tác kết thúc.' },
    { q: 'Dòng có «Spacer» ở giữa, bấm vào khoảng trống thì không có gì xảy ra. Bạn thêm gì?', a: ['«.background»', '«.contentShape(.rect)»', '«.frame»'], c: 1, w: 'Nó cho biết vùng nào được tính là bấm trúng.' },
    { q: 'View cha và View con cùng có «.onTapGesture». Chạm vào con thì cử chỉ nào chạy?', a: ['Cha', 'Con', 'Cả hai'], c: 1, w: 'Mặc định, cử chỉ ở bên trong được ưu tiên.' },
    { q: 'Áp phích kéo được, nhưng lần kéo thứ hai nó nhảy về giữa rồi mới chạy theo tay. Vì sao?', a: ['Chưa cộng quãng đường cũ vào vị trí đã lưu', 'Thiếu «.contentShape»', 'Do «List» giành cử chỉ'], c: 0, w: 'Lần kéo mới lại đếm quãng đường từ 0, nên bạn phải cộng thêm vị trí đã lưu ở «.onEnded».' }]
},
{
  id: 've', name: 'Vẽ và biểu đồ', sum: 'Hình có sẵn, hình tự vẽ, Canvas khi có rất nhiều chi tiết, và biểu đồ.',
  steps: [
    { t: 'Vẽ bằng những hình có sẵn', s: 'Shape', g: 'k', d: [`
«Circle», «Capsule», «RoundedRectangle» đều là **Shape**. Bạn tô chúng bằng «.fill», viền bằng «.stroke», và dùng được cả làm nền lẫn làm khuôn cắt.`, ui`
struct ContentView: View {
    var body: some View {
        VStack(spacing: 20) {
            Circle()
                .trim(from: 0, to: 0.7)
                .stroke(.indigo, style: StrokeStyle(
                    lineWidth: 16, lineCap: .round))
                .rotationEffect(.degrees(-90))
                .overlay { Text("70%").font(.title.bold()) }
                .frame(width: 140, height: 140)
            RoundedRectangle(cornerRadius: 20)
                .fill(LinearGradient(
                    colors: [.orange, .pink],
                    startPoint: .leading, endPoint: .trailing))
                .frame(height: 80)
        }
        .padding()
    }
}`, `
Trong ví dụ, «.trim» chỉ lấy một phần đường viền, và thế là một vòng tròn trở thành thanh tiến độ.

Hình của SwiftUI là hình vector nên phóng to bao nhiêu cũng sắc nét, và những giá trị như «0.7» hay màu đều **chuyển động được**. Một tấm ảnh PNG thì không làm được như vậy.`] },
    { t: 'Tự vẽ một hình với Path', s: 'Path', g: 'm', d: [`
Để tự vẽ hình tấm vé có hai vết khuyết, bạn tạo một kiểu theo protocol «Shape» và trả về một «Path», tức là đi từng nét bên trong khung được giao.`, ui`
nonisolated struct TicketShape: Shape {
    func path(in rect: CGRect) -> Path {
        var card = Path(roundedRect: rect, cornerRadius: 16)
        for x in [rect.minX, rect.maxX] {
            let hole = Path(ellipseIn: CGRect(
                x: x - 14, y: rect.midY - 14,
                width: 28, height: 28))
            card = card.subtracting(hole)
        }
        return card
    }
}

struct ContentView: View {
    var body: some View {
        TicketShape()
            .fill(.indigo.gradient)
            .frame(width: 280, height: 130)
            .overlay {
                Text("Trạm Cuối\nGhế A2, 19:30")
                    .multilineTextAlignment(.center)
                    .font(.title2)
                    .foregroundStyle(.white)
            }
    }
}`, `
Mọi toạ độ ở đây đều tính từ «rect», không có con số nào ghi cứng. Nhờ vậy cùng một tấm vé dùng được cả cỡ nhỏ trong danh sách lẫn cỡ lớn ở màn chi tiết.

SwiftUI có thể gọi «path» ở ngoài main thread, trong khi dự án mới mặc định gắn mọi kiểu vào MainActor. Vì vậy bạn phải ghi thêm «nonisolated».`] },
    { t: 'Vẽ hàng trăm hình với Canvas', s: 'Canvas', g: 'm', d: [`
Với sơ đồ 200 ghế, bạn đừng tạo 200 View chỉ để vẽ. **Canvas** vẽ thẳng lên một mặt giấy nên rất nhẹ, nhưng từng ghế không còn là View riêng và không tự nhận được chạm.

~ Vẽ 200 ô ghế lên giấy thì nhanh, nhưng tờ giấy không biết đâu là ghế A2. Xếp 200 quân cờ thì lâu hơn, bù lại quân nào cũng nhấc lên được.`, ui`
struct ContentView: View {
    var body: some View {
        Canvas { context, size in
            let gap = size.width / 16
            for row in 0..<12 {
                for col in 0..<16 {
                    let seat = CGRect(
                        x: Double(col) * gap, y: Double(row) * gap,
                        width: gap - 5, height: gap - 5)
                    let taken = (row * 7 + col * 3) % 5 == 0
                    context.fill(
                        Path(roundedRect: seat, cornerRadius: 4),
                        with: .color(taken ? .gray : .green))
                }
            }
        }
        .frame(height: 280)
        .padding()
    }
}`, `
Vì vậy bạn chọn dựa theo nhu cầu của người dùng. Nếu họ cần **chạm vào từng ghế** thì dùng View, còn chỉ để nhìn thì dùng «Canvas».`] },
    { t: 'Vẽ biểu đồ với Swift Charts', s: 'Charts', g: 'm', d: [`
Chỉ có ba con số thì bạn viết ra chữ cũng được. Nhưng để thấy phim nào đắt nhất hay tuần nào đông nhất thì nhìn hình nhanh hơn đọc số nhiều.

**Swift Charts** là một thư viện riêng, viết theo cùng kiểu với SwiftUI, và bạn phải thêm «import Charts». Mỗi **mark** là một kiểu vẽ, như «BarMark», «LineMark», «PointMark», «SectorMark».`, ui`
import Charts

struct ContentView: View {
    var body: some View {
        Chart(Movie.all) { movie in
            BarMark(
                x: .value("Giá vé", movie.price),
                y: .value("Phim", movie.title))
            .foregroundStyle(by: .value("Thể loại", movie.genre))
            .annotation(position: .trailing) {
                Text("\(movie.price)")
                    .font(.caption)
            }
        }
        .chartXScale(domain: 0...100)
        .chartYAxis {
            AxisMarks(preset: .extended, position: .leading)
        }
        .frame(height: 280)
        .padding()
    }
}`, `
Dòng «preset: .extended» đưa tên phim ra ngoài vùng vẽ để không đè lên cột. VoiceOver cũng đọc được từng cột mà bạn không phải làm gì thêm.`, apple('documentation/swiftui/drawing-and-graphics', 'Drawing and graphics', 'documentation/charts', 'Swift Charts')] }],
  quiz: [
    { q: 'Bạn vẽ vòng tròn tiến độ 70% bằng cách nào?', a: ['«.trim(from: 0, to: 0.7)»', '«.frame(width: 70)»', '«.opacity(0.7)»'], c: 0, w: '«.trim» chỉ giữ lại 70% đường viền.' },
    { q: 'Vẽ 500 chấm chuyển động, không cần chạm. Dùng gì?', a: ['500 «Circle»', '«Canvas»'], c: 1, w: 'Vẽ tất cả lên một mặt giấy thì nhẹ hơn nhiều so với hàng trăm View.' },
    { q: 'Khi nào «Canvas» không hợp?', a: ['Khi mỗi phần tử cần bấm và cần VoiceOver', 'Khi có nhiều màu'], c: 0, w: 'Để bấm được và để VoiceOver đọc được thì mỗi phần tử phải là một View thật.' },
    { q: 'Sơ đồ rạp có 60 ghế, khách bấm vào ghế để chọn. Dùng gì?', a: ['«Canvas», vì nhẹ', 'Lưới các «Button»', 'Một tấm ảnh'], c: 1, w: '60 nút không phải là nhiều với SwiftUI. Bù lại bạn có sẵn phần chạm, trạng thái nhấn và VoiceOver.' }]
},
{
  id: 'phong-cach', name: 'Kiểu dáng riêng cho app', sum: 'Gói kiểu dáng lại để dùng nhiều nơi, và Liquid Glass của iOS 26.',
  steps: [
    { t: 'Gói nhiều modifier thành một', s: 'ViewModifier', g: 'm', d: [`
Khi thấy cùng một chuỗi modifier xuất hiện tới lần thứ ba, bạn nên gói nó lại thành một «ViewModifier». Thêm một hàm trong «extension View» nữa thì gọi sẽ gọn hơn.`, ui`
struct CardStyle: ViewModifier {
    func body(content: Content) -> some View {
        content
            .padding()
            .frame(maxWidth: .infinity, alignment: .leading)
            .background(.indigo.opacity(0.12),
                        in: .rect(cornerRadius: 16))
    }
}

extension View {
    func cardStyle() -> some View { modifier(CardStyle()) }
}

struct ContentView: View {
    var body: some View {
        VStack {
            Text("Phòng 2, ghế A2").cardStyle()
            Text("19:30 thứ Bảy").cardStyle()
        }
        .font(.title3)
        .padding()
    }
}`, `
Cái lợi không chỉ là code ngắn hơn. Sau này muốn đổi góc bo từ 16 thành 20, bạn chỉ sửa **một nơi** và không sợ sót màn hình nào.`] },
    { t: 'Tự tạo kiểu nút với ButtonStyle', s: 'ButtonStyle', g: 'm', d: [`
**ButtonStyle** chỉ lo **vẻ ngoài**, còn việc bấm vẫn do «Button» xử lý. Bên trong, bạn biết được nút có đang bị nhấn hay không để vẽ cho khác đi.

~ Nhân viên đổi đồng phục thì vẫn làm đúng việc cũ. Nút cũng vậy, bạn đổi dáng thoải mái mà VoiceOver vẫn đọc nó là nút.`, ui`
struct TicketButton: ButtonStyle {
    @Environment(\.isEnabled) private var isEnabled
    func makeBody(configuration: Configuration) -> some View {
        configuration.label
            .font(.headline)
            .frame(maxWidth: .infinity)
            .padding()
            .background(isEnabled ? .orange : .gray,
                        in: .rect(cornerRadius: 14))
            .foregroundStyle(.white)
            .scaleEffect(configuration.isPressed ? 0.95 : 1)
            .animation(.snappy, value: configuration.isPressed)
    }
}

struct ContentView: View {
    var body: some View {
        VStack {
            Button("Giữ vé") { }
            Button("Hết vé") { }.disabled(true)
        }
        .buttonStyle(TicketButton())
        .padding()
    }
}`, `
Bạn chỉ cần gắn một lần ở ngoài là mọi nút bên trong đều theo. «ToggleStyle», «LabelStyle» và «ProgressViewStyle» cũng hoạt động y như vậy.`] },
    { t: 'Chọn màu theo vai trò và lớp nền mờ', s: 'Màu, vật liệu', g: 'm', d: [`
Nếu bạn dùng màu theo **vai trò** thay vì theo mã màu, giao diện sẽ tự đúng cả khi người dùng bật nền tối:

- «.primary» và «.secondary» dành cho chữ chính và chữ phụ.
- «.tint» là màu nhấn của app.
- «.background» là màu nền hiện tại.
- «.ultraThinMaterial» là một lớp mờ, nhìn xuyên thấy phía sau.

Màu thương hiệu thì bạn tạo trong **Assets** và khai báo cả bản sáng lẫn bản tối.

! Nếu ghi «Color.white» làm nền, bạn đã quên mất những người đang dùng nền tối. Một là ghi cứng **cả cặp** màu chữ và màu nền, hai là để cả hai theo vai trò, đừng làm nửa này nửa kia.`],
      v: turns('Cùng một code, hai nền', 'mid', x => ui`
struct ContentView: View {
    var body: some View {
        VStack(alignment: .leading, spacing: 8) {
            Text("Trạm Cuối").font(.title2.bold())
            Text("Phòng 2, ghế A2")
                .foregroundStyle(.secondary)
            Text("90.000đ")
                .font(.title2.bold())
                .foregroundStyle(.tint)
        }
        .padding(30)
        .background(.ultraThinMaterial,
                    in: .rect(cornerRadius: 20))
        .frame(maxWidth: .infinity, maxHeight: .infinity)
        .background(.indigo.gradient)
        .tint(.orange)${x}
    }
}`, [
        ['Sáng', '', 'Chữ đen, thẻ mờ sáng.'],
        ['Tối', '\n        .preferredColorScheme(.dark)', 'Chữ trắng, thẻ mờ tối. Không sửa màu nào cả.']]) },
    { t: 'Dùng Liquid Glass từ iOS 26', s: 'Liquid Glass', g: 'm', d: [`
Từ iOS 26, thanh và nút của hệ thống dùng **Liquid Glass**, một lớp kính bẻ cong những gì nằm phía sau. Nếu bạn dùng thanh, tab, sheet chuẩn thì đã **có sẵn, không phải làm gì**.

Với phần tự vẽ, bạn gắn «.glassEffect» hoặc «.buttonStyle(.glass)». Khi có nhiều mảnh kính nằm gần nhau, bạn bọc chúng trong «GlassEffectContainer» để chúng hoà vào nhau.`, ui`
struct ContentView: View {
    var body: some View {
        ZStack(alignment: .bottom) {
            LinearGradient(colors: [.orange, .pink, .indigo],
                           startPoint: .topLeading,
                           endPoint: .bottomTrailing)
            GlassEffectContainer {
                VStack(spacing: 20) {
                    Text("Còn 3 ghế")
                        .font(.title2)
                        .padding()
                        .glassEffect()
                    Button("Giữ vé") { }
                        .buttonStyle(.glassProminent)
                }
            }
            .padding(30)
        }
        .frame(height: 280)
        .clipShape(.rect(cornerRadius: 24))
        .padding()
    }
}`, `
Kính chỉ nên dùng cho **lớp điều khiển nổi bên trên**, vì nó giúp người dùng phân biệt đâu là phần bấm được, đâu là nội dung nằm dưới. Phủ kính lên cả nội dung, như từng dòng của danh sách, thì không còn phân biệt được nữa mà chữ lại khó đọc.`, apple('documentation/swiftui/applying-liquid-glass-to-custom-views', 'Applying Liquid Glass to custom views')] }],
  quiz: [
    { q: 'Bạn muốn đổi dáng mọi nút trong app mà vẫn giữ cách bấm. Dùng gì?', a: ['«ButtonStyle»', '«.onTapGesture»', 'Viết View mới thay «Button»'], c: 0, w: 'Kiểu này tách vẻ ngoài của nút ra khỏi việc bấm.' },
    { q: 'Chữ phụ nên dùng màu gì?', a: ['«.gray»', '«.secondary»', '«Color(white: 0.5)»'], c: 1, w: 'Màu này tự hợp với nền sáng, nền tối và cả chế độ tương phản cao.' },
    { q: 'Có nên phủ «.glassEffect» lên từng dòng của danh sách không?', a: ['Nên', 'Không, kính dành cho lớp nút nổi'], c: 1, w: 'Kính chỉ có tác dụng khi nội dung nằm bên dưới nó vẫn rõ.' },
    { q: 'Bạn viết hàm «func bigButton() -> some View» vẽ một nút cam bằng «Text» và «.onTapGesture». Cách này thua «ButtonStyle» ở đâu?', a: ['Không thua gì', 'Mất hiệu ứng nhấn, trạng thái khoá và VoiceOver', 'Chạy chậm hơn'], c: 1, w: '«ButtonStyle» chỉ thay vẻ ngoài, còn bên dưới vẫn là một «Button» đúng nghĩa.' }]
});
