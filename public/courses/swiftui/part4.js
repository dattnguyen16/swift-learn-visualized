part('Làm cho sống động',
{
  id: 'chuyen-dong', name: 'Chuyển động', sum: 'Bạn đổi dữ liệu, SwiftUI vẽ những khung hình ở giữa.',
  steps: [
    { t: 'Chuyển động là thay đổi có thời gian', s: 'withAnimation', g: 'k', d: [`
Bạn không vẽ từng khung hình. Bạn nói **trạng thái đầu, trạng thái cuối**, SwiftUI tự điền phần ở giữa.

Bọc chỗ đổi dữ liệu trong «withAnimation»: mọi thứ thay đổi vì nó đều chuyển động.`,
      ui({ shot: 0 })`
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
        { name: 'Không animation', f: 'none', n: 'Nhảy thẳng sang trạng thái cuối.' },
        { name: 'linear', f: 'linear', n: 'Đều đều từ đầu tới cuối. Trông như máy, chỉ hợp với vòng xoay.' },
        { name: 'smooth', f: 'smooth', n: 'Vào nhanh rồi dừng êm. Đây là dáng mặc định của SwiftUI.' },
        { name: 'bouncy', f: 'bouncy', n: 'Vượt quá một chút rồi về. Hợp với phản hồi vui, như bấm thích.' }] }] },
    { t: 'Đường cong và lò xo', s: 'Lò xo', g: 'c', d: [`
Mặc định SwiftUI dùng **lò xo** (spring). Ưu điểm: đang chạy mà đổi hướng giữa chừng thì nó nối tiếp **vận tốc hiện có**, không bị giật.

- «.smooth»: không nảy. «.snappy»: nảy rất nhẹ. «.bouncy»: nảy rõ.
- «.spring(duration: 0.5, bounce: 0.3)»: tự chỉnh.
- «.easeInOut», «.linear»: đường cong theo thời gian, không phải lò xo.

Thêm «.delay(0.2)» hoặc «.repeatForever()» ở cuối nếu cần.`],
      v: ['motion', { title: 'Bốn viên bi, cùng quãng đường', race: 1, modes: [
        { name: 'Thả cùng lúc', all: ['linear', 'smooth', 'snappy', 'bouncy'], n: 'Cả bốn đều dài 0,8 giây. Bấm lại để xem lần nữa.' }] }] },
    { t: 'Hai cách gắn', s: 'Hai cách gắn', g: 'm', d: [`
- «withAnimation { … }»: bọc **thay đổi**. Mọi View đổi vì thay đổi đó đều chuyển động.
- «.animation(.smooth, value: x)»: gắn vào **View**. Chỉ View đó, và chỉ khi «x» đổi.

Muốn phần này động còn phần kia không thì dùng cách thứ hai.`,
      ui({ shot: 0 })`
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
«.contentTransition(.numericText())» làm chữ số lăn như đồng hồ thay vì chớp đổi.

! Đừng viết «.animation(.smooth)» không có «value»: cách cũ này đã bị bỏ vì làm chuyển động lan ra lung tung.`],
      v: ['sorter', { title: 'Có chuyển động không?', ask: 'Thay đổi này có mượt khi bọc trong withAnimation?', yes: 'Có', no: 'Không', items: [
        { txt: 'Độ mờ từ 0 sang 1', yes: true, why: 'Số thì điền được các giá trị ở giữa.' },
        { txt: 'Đổi tên biểu tượng từ "heart" sang "heart.fill"', yes: false, why: 'Hai hình khác nhau thì không có “ở giữa”. Dùng «.contentTransition(.symbolEffect(.replace))».' },
        { txt: 'Màu từ xám sang tím', yes: true, why: 'Màu cũng là các con số.' },
        { txt: 'Vị trí khi thêm Spacer vào đầu HStack', yes: true, why: 'View cũ vẫn là nó, chỉ đổi chỗ, nên trượt được.' }] }] },
    { t: 'Biểu tượng biết cử động', s: 'symbolEffect', g: 'm', d: [`
SF Symbols có sẵn hiệu ứng: «.bounce», «.pulse», «.wiggle», «.replace»… Gắn «value:» để chạy một lần mỗi khi giá trị đổi.`,
      ui({ shot: 0 })`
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
«.sensoryFeedback» thêm một nhịp rung khi giá trị đổi. Chỉ cảm được trên máy thật.`,
      apple('documentation/swiftui/animations', 'Animations')],
      v: ['motion', { title: 'Bấm thích', heart: 1, modes: [
        { name: 'Bấm', f: 'bouncy', n: 'Tim rỗng thu nhỏ, tim đầy bật ra. Đây là hình minh hoạ, hãy chạy thử để thấy bản thật.' }] }] }],
  quiz: [
    { q: 'Vì sao lò xo hợp với giao diện hơn đường cong thời gian?', a: ['Nảy cho vui', 'Đổi hướng giữa chừng vẫn mượt vì giữ vận tốc', 'Tốn ít pin'], c: 1, w: 'Người dùng hay bấm liên tiếp khi chuyển động chưa xong.' },
    { q: 'Chỉ muốn một chữ số chuyển động, phần còn lại không. Dùng gì?', a: ['«withAnimation»', '«.animation(_:value:)» trên chữ đó'], c: 1, w: 'Nó chỉ tác động lên View được gắn.' },
    { q: 'Muốn chuyển động thì bạn phải làm gì?', a: ['Vẽ từng khung hình', 'Đổi dữ liệu và nói nó diễn ra thế nào'], c: 1, w: 'SwiftUI điền phần ở giữa.' }]
},
{
  id: 'chuyen-canh', name: 'Chuyển cảnh', sum: 'Khi View xuất hiện, biến mất, hoặc bay từ chỗ này sang chỗ khác.',
  steps: [
    { t: 'transition: vào và ra', s: 'transition', g: 'k', d: [`
Một View vừa xuất hiện thì không có “trạng thái trước” để nối. **«.transition»** nói nó **vào từ đâu và ra bằng cách nào**. Mặc định là mờ dần.`,
      ui({ shot: 0 })`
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
}`],
      v: ['motion', { title: 'Thông báo giữ vé', toast: 1, modes: [
        { name: '.opacity', f: 'smooth', w: 'opacity', n: 'Mặc định: hiện mờ dần.' },
        { name: '.scale', f: 'bouncy', w: 'scale', n: 'Phóng từ nhỏ ra.' },
        { name: '.move(edge: .top)', f: 'bouncy', w: 'move', n: 'Trượt từ mép trên. Kết hợp với mờ dần bằng «.combined».' }] }] },
    { t: 'Một thứ, hai chỗ', s: 'matchedGeometry', g: 'm', d: [`
Vé bay từ danh sách xuống giỏ: thật ra là **hai View**, nhưng «matchedGeometryEffect» nói “đây là cùng một thứ”, nên SwiftUI nối hai khung lại.

«@Namespace» là chỗ để hai bên hẹn nhau bằng mã.`,
      ui`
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
}`] },
    { t: 'Phóng to vào màn chi tiết', s: 'Phóng vào', g: 'm', d: [`
Từ iOS 18, màn mới có thể **nở ra từ đúng tấm áp phích vừa bấm**, và vuốt để thu về. Cần hai dòng khớp mã nhau:

- «.matchedTransitionSource» trên áp phích trong lưới.
- «.navigationTransition(.zoom(…))» trên màn đích.`,
      ui({ crop: 'top' })`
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
    { t: 'Chuỗi nhiều nhịp', s: 'phaseAnimator', g: 'm', d: [`
Chuyển động qua **vài chặng nối nhau** thì dùng «phaseAnimator» (iOS 17): đưa danh sách chặng, nói mỗi chặng trông ra sao. Có «trigger» thì chạy một vòng mỗi khi nó đổi.`,
      ui({ shot: 0 })`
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
Cần chỉnh từng thuộc tính theo mốc thời gian riêng thì có «keyframeAnimator».

! Có người chóng mặt vì chuyển động. Đọc «\.accessibilityReduceMotion» và thay chuyển động lớn bằng mờ dần.`,
      apple('documentation/swiftui/controlling-the-timing-and-movements-of-your-animations', 'Controlling timing and movements')],
      v: ['tabs', { title: 'Ba chặng của tấm vé', tabs: [
        { name: 'Chặng 0', s: { k: 0 }, n: 'Đứng yên.' }, { name: 'Chặng 1', s: { k: 1 }, n: 'To lên 1,4 lần và nghiêng 12 độ, kiểu nảy.' }, { name: 'Chặng 2', s: { k: 2 }, n: 'Về như cũ, dừng êm.' }] }] }],
  quiz: [
    { q: '«.transition» chạy khi nào?', a: ['Khi màu đổi', 'Khi View xuất hiện hoặc biến mất', 'Luôn luôn'], c: 1, w: 'Và thay đổi đó phải nằm trong một animation.' },
    { q: 'Đã có «.transition» mà View vẫn hiện đột ngột. Thiếu gì?', a: ['«withAnimation» quanh chỗ đổi', '«@Namespace»', '«Spacer»'], c: 0, w: 'Transition chỉ nói hình dáng, còn phải có animation cho nó thời gian.' },
    { q: 'Lưới phóng vào màn chi tiết cần cặp nào?', a: ['«matchedTransitionSource» và «navigationTransition»', '«onAppear» và «onDisappear»'], c: 0, w: 'Hai bên cùng mã, cùng «@Namespace».' }]
},
{
  id: 'cu-chi', name: 'Cử chỉ', sum: 'Chạm, kéo, chụm, và khi nào nên để hệ thống tự lo.',
  steps: [
    { t: 'Kéo theo ngón tay', s: 'DragGesture', g: 'm', d: [`
«DragGesture» báo quãng đường đã kéo. **@GestureState** giữ giá trị trong lúc kéo và **tự về ban đầu** khi nhấc tay.`],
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
        { l: [2, 3], s: { d: 0, p: 0 }, n: 'Chưa kéo: cả hai bằng 0.' },
        { l: [11, 12], s: { d: 40, p: 0 }, n: 'Đang kéo: «drag» theo sát ngón tay.' },
        { l: [11, 12], s: { d: 90, p: 0 }, n: 'Vẫn đang kéo. «place» chưa đổi.' },
        { l: [14, 15, 16], s: { d: 0, p: 90 }, n: 'Nhấc tay: cộng vào «place», còn «drag» tự về 0. Áp phích ở nguyên chỗ mới.' }] }] },
    { t: 'Các cử chỉ khác', s: 'Chạm, giữ, chụm', g: 't', d: [
      table('Muốn|Dùng', [['Chạm', '«Button», hoặc «.onTapGesture» cho thứ không phải nút'], ['Chạm hai lần', '«.onTapGesture(count: 2)»'], ['Nhấn giữ ra menu', '«.contextMenu»'], ['Nhấn giữ', '«.onLongPressGesture»'], ['Chụm để phóng', '«MagnifyGesture»'], ['Xoay hai ngón', '«RotateGesture»'], ['Kéo thả giữa các chỗ', '«.draggable», «.dropDestination»']]), `
Trước khi tự viết cử chỉ, xem hệ thống đã có chưa: vuốt xoá, kéo tải lại, nhấn giữ ra menu đều có sẵn và quen tay người dùng.`,
      ui({ shot: 0 })`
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
}`],
      v: ['sorter', { title: 'Có sẵn chưa?', ask: 'Việc này đã có sẵn, không cần tự viết cử chỉ?', yes: 'Có sẵn', no: 'Phải tự viết', items: [
        { txt: 'Vuốt trái để xoá dòng', yes: true, why: '«.onDelete» hoặc «.swipeActions».' },
        { txt: 'Vuốt thẻ phim sang trái, phải để chọn thích hay không', yes: false, why: '«DragGesture» rồi xét quãng đường khi nhấc tay.' },
        { txt: 'Lướt ngang giữa các ảnh, dừng từng tấm', yes: true, why: '«ScrollView» với «.scrollTargetBehavior(.viewAligned)».' }] }] },
    { t: 'Hai cử chỉ cùng chỗ', s: 'Tranh nhau', g: 'v', d: [`
Khi cha và con cùng có cử chỉ, **con được ưu tiên**. Muốn khác đi:

- «.highPriorityGesture»: cha thắng.
- «.simultaneousGesture»: cả hai cùng chạy.

Kéo ngang trong một danh sách cuộn dọc dễ bị giành mất. Đặt «DragGesture(minimumDistance: 20)» để chạm và cuộn nhẹ không bị hiểu thành kéo.

! Vùng trống của «HStack» không bắt được chạm. Thêm «.contentShape(.rect)» để cả dòng bấm được.`,
      ui`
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
}`,
      apple('documentation/swiftui/gestures', 'Gestures')],
      v: ['tabs', { title: 'Cha và con cùng có onTapGesture', tabs: [
        { name: 'Mặc định', s: { w: ['con'] }, n: 'Chạm vào con thì chỉ con chạy.' },
        { name: 'highPriority', s: { w: ['cha'] }, n: 'Gắn «.highPriorityGesture» ở cha: chỉ cha chạy.' },
        { name: 'simultaneous', s: { w: ['cha', 'con'] }, n: 'Cả hai cùng chạy.' }] }] }],
  quiz: [
    { q: 'Nhấc tay xong View nhảy về chỗ cũ. Vì sao?', a: ['Dùng «@GestureState» mà chưa lưu lại ở «.onEnded»', 'Lỗi hệ thống'], c: 0, w: '«@GestureState» luôn tự về ban đầu.' },
    { q: 'Dòng có «Spacer» ở giữa, chạm vào khoảng trống không ăn. Thêm gì?', a: ['«.background»', '«.contentShape(.rect)»', '«.frame»'], c: 1, w: 'Nó nói vùng nào được tính là chạm.' },
    { q: 'Cha và con cùng có «.onTapGesture», chạm vào con thì ai chạy?', a: ['Cha', 'Con', 'Cả hai'], c: 1, w: 'Cử chỉ bên trong được ưu tiên.' }]
},
{
  id: 've', name: 'Vẽ và biểu đồ', sum: 'Hình có sẵn, hình tự vẽ, Canvas cho nhiều chi tiết, và biểu đồ.',
  steps: [
    { t: 'Hình có sẵn và chuyển màu', s: 'Shape', g: 'k', d: [`
«Circle», «Capsule», «RoundedRectangle»… đều là **Shape**: tô bằng «.fill», viền bằng «.stroke». Dùng được cả làm nền, làm khuôn cắt.`,
      ui`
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
«.trim» chỉ lấy một phần đường viền, nên một vòng tròn thành thanh tiến độ.`] },
    { t: 'Tự vẽ một hình', s: 'Path', g: 'm', d: [`
Theo protocol «Shape» và trả về một «Path»: đi từng nét trong khung được giao. Đây là tấm vé có hai vết khuyết.

SwiftUI có thể gọi «path» ngoài main thread. Dự án mới mặc định gắn mọi kiểu vào MainActor, nên phải ghi «nonisolated».`,
      ui`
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
}`] },
    { t: 'Canvas: vẽ hàng trăm thứ', s: 'Canvas', g: 'm', d: [`
Sơ đồ 200 ghế thì đừng tạo 200 View chỉ để vẽ. **Canvas** vẽ thẳng lên một mặt giấy, rất nhẹ. Đổi lại, từng ghế không phải View riêng nên không tự bắt chạm.`,
      ui`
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
}`] },
    { t: 'Biểu đồ với Swift Charts', s: 'Charts', g: 'm', d: [`
**Swift Charts** là khung riêng, viết theo cùng kiểu với SwiftUI. Cần thêm «import Charts».

Mỗi **mark** là một kiểu vẽ: «BarMark», «LineMark», «PointMark», «SectorMark».`,
      ui`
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
«preset: .extended» để tên phim nằm ngoài vùng vẽ, không đè lên cột. VoiceOver đọc được từng cột mà bạn không phải làm gì thêm.`,
      apple('documentation/swiftui/drawing-and-graphics', 'Drawing and graphics', 'documentation/charts', 'Swift Charts')] }],
  quiz: [
    { q: 'Làm vòng tròn tiến độ 70% bằng cách nào?', a: ['«.trim(from: 0, to: 0.7)»', '«.frame(width: 70)»', '«.opacity(0.7)»'], c: 0, w: 'Nó chỉ giữ 70% đường viền.' },
    { q: 'Vẽ 500 chấm chuyển động, không cần chạm. Dùng gì?', a: ['500 «Circle»', '«Canvas»'], c: 1, w: 'Một mặt vẽ duy nhất nhẹ hơn hàng trăm View.' },
    { q: 'Khi nào «Canvas» không hợp?', a: ['Khi mỗi phần tử cần bấm và cần VoiceOver', 'Khi có nhiều màu'], c: 0, w: 'Những thứ đó cần View thật.' }]
},
{
  id: 'phong-cach', name: 'Phong cách riêng', sum: 'Gói kiểu dáng để dùng lại, và Liquid Glass của iOS 26.',
  steps: [
    { t: 'ViewModifier: gói một chuỗi', s: 'ViewModifier', g: 'm', d: [`
Cùng một chuỗi modifier xuất hiện lần thứ ba thì gói lại. Thêm một hàm trong «extension View» để gọi cho gọn.`,
      ui`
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
}`] },
    { t: 'ButtonStyle: nút của riêng bạn', s: 'ButtonStyle', g: 'm', d: [`
**ButtonStyle** chỉ lo **vẻ ngoài**, còn hành vi bấm vẫn của «Button». Bạn biết được nút có đang bị nhấn không để vẽ cho khác.`,
      ui`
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
Gắn một lần ở ngoài, mọi nút bên trong đều theo. «ToggleStyle», «LabelStyle», «ProgressViewStyle» cũng làm y như vậy.`] },
    { t: 'Màu và vật liệu', s: 'Màu, vật liệu', g: 'm', d: [`
Dùng màu theo **vai trò** thay vì mã màu, thì nền tối tự đúng:

- «.primary», «.secondary»: chữ chính, chữ phụ.
- «.tint»: màu nhấn của app.
- «.background»: màu nền hiện tại.
- «.ultraThinMaterial»: lớp mờ nhìn xuyên thấy phía sau.

Màu thương hiệu thì tạo trong **Assets**, khai báo cả bản sáng và bản tối.`],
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
    { t: 'Liquid Glass', s: 'Liquid Glass', g: 'm', d: [`
Từ iOS 26, thanh và nút của hệ thống dùng **Liquid Glass**: lớp kính bẻ cong những gì phía sau. Dùng thanh, tab, sheet chuẩn thì **có sẵn, không phải làm gì**.

Muốn cho phần tự vẽ thì gắn «.glassEffect» hoặc «.buttonStyle(.glass)». Nhiều mảnh kính gần nhau thì bọc trong «GlassEffectContainer» để chúng hoà vào nhau.`,
      ui`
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
Kính dành cho **lớp điều khiển nổi bên trên**, đừng phủ lên nội dung như dòng danh sách.`,
      apple('documentation/swiftui/applying-liquid-glass-to-custom-views', 'Applying Liquid Glass to custom views')] }],
  quiz: [
    { q: 'Muốn đổi dáng mọi nút trong app mà giữ cách bấm?', a: ['«ButtonStyle»', '«.onTapGesture»', 'Viết View mới thay «Button»'], c: 0, w: 'Nó tách vẻ ngoài khỏi hành vi.' },
    { q: 'Chữ phụ nên dùng màu gì?', a: ['«.gray»', '«.secondary»', '«Color(white: 0.5)»'], c: 1, w: 'Tự hợp với nền sáng, nền tối và chế độ tương phản cao.' },
    { q: 'Có nên phủ «.glassEffect» lên từng dòng danh sách?', a: ['Nên', 'Không, kính dành cho lớp nút nổi'], c: 1, w: 'Nội dung bên dưới phải rõ thì kính mới có tác dụng.' }]
});
