part('Nền tảng',
{
  id: 'bat-dau', name: 'Trước khi bắt đầu', sum: 'Toàn cảnh khoá học, những gì cần biết trước, và chỗ để chạy thử code.',
  steps: [
    { t: 'SwiftUI trong một hình', s: 'Toàn cảnh', g: 'k', d: [`
**SwiftUI** là bộ công cụ của Apple để dựng giao diện. Bạn **tả màn hình phải trông thế nào**, nó lo vẽ và lo cập nhật khi dữ liệu đổi. Cả khoá xoay quanh một câu: **màn hình là kết quả của dữ liệu**. Muốn màn hình đổi, bạn đổi dữ liệu, không bao giờ sửa thẳng màn hình.

- **View**: một mảnh giao diện, viết bằng struct.
- **Stack, List**: cách xếp các mảnh cạnh nhau.
- **@State**: dữ liệu mà đổi thì màn hình đổi theo.
- **Animation**: cho thay đổi đó diễn ra mượt mà.

~ Cả khoá dựng một app cho rạp phim: xem phim đang chiếu, chọn ghế, giữ vé.`] },
    { t: 'Bạn đã sẵn sàng chưa', s: 'Tự kiểm tra', g: 'q', d: [`
Khoá này cho rằng bạn đã viết Swift cơ bản. Đoán thử bốn câu bên cạnh.`, `
<p>Sai từ hai câu trở lên thì xem trước khoá <a href="../swift/">Swift từ gốc</a>.</p>`],
      v: ['sorter', { title: 'Đọc được Swift chưa?', ask: 'Chú thích ở dòng cuối đúng hay sai?', yes: 'Đúng', no: 'Sai', items: [
        { code: swift({ run: '3' })`
struct Seat { var row = 3 }
let a = Seat()
var b = a
b.row = 5
print(a.row)   // in ra 3`, yes: true, why: 'Struct được chép ra khi gán, nên sửa «b» không đụng tới «a».' },
        { code: swift({ run: '[2, 4]' })`
let seats = [1, 2, 3, 4]
let even = seats.filter { $0 % 2 == 0 }
print(even)    // in ra [2, 4]`, yes: true, why: '«{ … }» là closure, «$0» là phần tử đang xét.' },
        { code: swift({ run: 'chưa chọn' })`
let seat: String? = nil
print(seat ?? "chưa chọn")   // in ra nil`, yes: false, why: '«??» đưa ra giá trị thay thế khi optional là «nil».' },
        { code: swift({ run: 'Phim' })`
protocol Named { var name: String { get } }
struct Movie: Named { let name = "Phim" }
let x: any Named = Movie()
print(x.name)  // in ra Phim`, yes: true, why: '«Movie» có đủ thứ protocol đòi, nên dùng được ở chỗ cần «Named».' }] }] },
    { t: 'Chỗ để chạy thử code', s: 'Chạy thử', g: 'm', d: [`
Cần máy Mac có **Xcode 27**. Chọn **File → New → Project → iOS → App**, đặt tên, Interface để **SwiftUI**.

Mở «ContentView.swift», dán đè đoạn này lên cả tệp:`,
      ui`
struct ContentView: View {
    var body: some View {
        Text("Xin chào rạp phim")
    }
}`, `
Khung **Preview** bên phải hiện màn hình ngay, không cần chạy app. Không thấy thì bấm **Editor → Canvas**.

Nút Sao chép luôn đưa ra một tệp đầy đủ. Đoạn nào cần phim mẫu thì đã kèm sẵn kiểu «Movie» và áp phích «Poster».`] },
    { t: 'Bản nào có gì', s: 'Phiên bản', g: 't', d: [`
SwiftUI thêm tính năng mỗi năm. Khoá viết theo **Xcode 27, iOS 27**. Thứ nào cần bản mới thì trong bài có ghi.`,
      table('Có từ|Đáng nhớ', [
        ['iOS 16', '«NavigationStack», «Layout», Charts', 14, 'dieu-huong-1'],
        ['iOS 17', '«@Observable», «phaseAnimator», «containerRelativeFrame»', 8, 'observable-1'],
        ['iOS 18', '«Tab», «@Entry», chuyển cảnh kiểu phóng to', 15, 'tab-sheet-1'],
        ['iOS 26', 'Liquid Glass, «TabView» thu nhỏ khi cuộn', 22, 'phong-cach-4'],
        ['iOS 27', '«@State» thành macro, kéo thả đổi chỗ, «swipeActions» ngoài List', 12, 'danh-sach-4']]), `
Ảnh màn hình trong khoá chụp từ iPhone giả lập chạy iOS 27, máy và app đều đặt tiếng Việt. App chạy trên bản cũ hơn thì nút và thanh trông khác đôi chút, code không đổi.`] }],
  quiz: []
},
{
  id: 'view', name: 'View là gì', sum: 'Một struct tả giao diện, một body, và vì sao nó nhẹ tới mức tạo lại liên tục cũng được.',
  steps: [
    { t: 'Một View, một body', s: 'body', g: 'k', d: [`
View là một **struct** theo protocol «View». Nó phải có «body»: phần tả xem bên trong gồm những gì.`,
      ui`
struct ContentView: View {
    var body: some View {
        VStack {
            Text("Mưa Đầu Mùa")
            Text("105 phút")
        }
    }
}`, `
- «Text» cũng là một View, có sẵn của Apple.
- «VStack» xếp các View bên trong **từ trên xuống**.
- «some View» nghĩa là “một kiểu View nào đó, trình biên dịch tự biết”. Bạn không phải viết tên kiểu thật, vốn rất dài.

Màn hình nào cũng là một cây View: View lớn chứa View nhỏ, nhỏ nữa thì tới «Text», «Image» có sẵn của Apple là hết.`] },
    { t: 'Tả kết quả, không tả từng bước', s: 'Tả kết quả', g: 'k', d: [`
Cách cũ (UIKit): tạo nhãn, thêm vào màn hình, lúc dữ liệu đổi thì tự tìm nhãn đó mà sửa. Quên một chỗ là màn hình sai.

SwiftUI: bạn viết “với dữ liệu này, màn hình trông thế này”. Dữ liệu đổi, SwiftUI đọc lại «body» và **tự sửa phần khác đi**.

Lợi ở chỗ nào? Một màn có 5 thứ thay đổi được thì cách cũ phải nghĩ tới từng **bước chuyển**: từ còn vé sang hết vé, từ hết vé sang mở bán lại… Ở đây bạn chỉ tả từng **trạng thái**, còn đường đi giữa chúng là việc của SwiftUI.

~ Bạn dán bảng giờ chiếu mới lên cửa. Người soát vé nhìn hai bảng, chỉ thay đúng dòng khác nhau.`],
      v: ['tabs', { title: 'Phim hết vé', tabs: [
        { name: 'Còn vé', s: { d: 'còn 3', b: 'Nút Mua', u: 'Nút Mua' }, n: '«body» nói: còn vé thì hiện nút Mua.' },
        { name: 'Vé cuối vừa bán', s: { d: 'còn 0', b: 'Hết vé', u: 'Nút Mua' }, n: 'Dữ liệu đổi. SwiftUI đọc lại «body», bản mô tả mới nói “Hết vé”.' },
        { name: 'Màn hình cập nhật', s: { d: 'còn 0', b: 'Hết vé', u: 'Hết vé' }, n: 'So với bản cũ, chỉ chỗ này khác, nên chỉ chỗ này được vẽ lại.' }] }] },
    { t: 'Tách thành View nhỏ', s: 'Tách nhỏ', g: 'm', d: [`
View nhận dữ liệu qua thuộc tính, như mọi struct. Phần nào lặp lại hoặc dài thì tách ra.

Khi nào thì tách? Khi một đoạn lặp lại, khi «body» dài quá một màn hình, hoặc khi một phần có dữ liệu riêng của nó.`,
      ui`
struct MovieLine: View {
    let title: String
    let minutes: Int
    var body: some View {
        HStack {
            Text(title)
            Spacer()
            Text("\(minutes) phút")
        }
        .padding(.horizontal)
    }
}

struct ContentView: View {
    var body: some View {
        VStack(spacing: 16) {
            MovieLine(title: "Mưa Đầu Mùa", minutes: 105)
            MovieLine(title: "Trạm Cuối", minutes: 98)
        }
    }
}`, `
Tách View **không làm app chậm đi**. View chỉ là một struct nhỏ mang mô tả, còn phần vẽ thật nằm ở nơi khác. Tách ra còn giúp SwiftUI cập nhật ít hơn.

Lý do: mỗi View là một ranh giới. Dữ liệu của «MovieLine» không đổi thì SwiftUI bỏ qua cả «body» của nó. Viết hết vào một «body» khổng lồ thì đổi một chữ cũng phải chạy lại tất cả.`] },
    { t: 'body phải nhanh và trong sạch', s: 'Luật của body', g: 'v', d: [`
SwiftUI gọi «body» **lúc nào nó muốn, bao nhiêu lần tuỳ nó**. Vì vậy trong «body» đừng:

- Tải dữ liệu, đọc tệp, sắp xếp mảng lớn.
- Thay đổi dữ liệu mà chính nó đang đọc.
- Trông cậy vào số lần nó được gọi.

~ Bảng giờ chiếu chỉ để đọc. Nếu mỗi lần có người nhìn mà bảng lại tự bán một vé thì cuối ngày không ai biết còn mấy chỗ.`],
      v: ['sorter', { title: 'Đặt trong body được không?', ask: 'Việc này làm ngay trong body có ổn không?', yes: 'Ổn', no: 'Không', items: [
        { txt: 'Ghép tên phim và số phút thành một câu', yes: true, why: 'Rất nhẹ và lần nào cũng ra cùng kết quả.' },
        { txt: 'Tải danh sách phim từ máy chủ', yes: false, why: 'Mỗi lần vẽ lại sẽ tải một lần. Chỗ đúng là «.task», ở chương 11.' },
        { txt: 'Chọn màu theo việc còn vé hay hết', yes: true, why: 'Tả giao diện theo dữ liệu, đúng việc của «body».' },
        { txt: 'Tăng một biến đếm rồi hiện nó ra', yes: false, why: 'Đổi dữ liệu trong lúc vẽ thì phải vẽ lại, rồi lại đổi, không dứt.' }] }] }],
  quiz: [
    { q: 'View trong SwiftUI là gì?', a: ['Một object nằm sẵn trên màn hình', 'Một struct tả giao diện', 'Một tệp giao diện kéo thả'], c: 1, w: 'Nó chỉ là bản mô tả, tạo ra và bỏ đi rất rẻ.' },
    { q: 'Dữ liệu đổi thì ai sửa màn hình?', a: ['Bạn tìm nhãn rồi gán chữ mới', 'SwiftUI đọc lại «body» và sửa phần khác đi'], c: 1, w: 'Bạn chỉ tả kết quả ứng với dữ liệu.' },
    { q: 'Vì sao không tải dữ liệu trong «body»?', a: ['Swift không cho phép', '«body» có thể chạy lại rất nhiều lần'], c: 1, w: 'Số lần gọi do SwiftUI quyết định.' },
    { q: 'Muốn đổi chữ trên nút sau khi khách đặt xong. Làm thế nào?', a: ['Tìm cái nút rồi gán chữ mới cho nó', 'Đổi dữ liệu mà «body» dùng để chọn chữ', 'Gọi «body» lại bằng tay'], c: 1, w: 'Trong SwiftUI bạn không cầm được “cái nút”. Bạn đổi dữ liệu, bản mô tả mới có chữ mới.' }]
},
{
  id: 'modifier', name: 'Modifier', sum: 'Khoác thêm cỡ chữ, màu, khoảng đệm. Thứ tự khoác quyết định kết quả.',
  steps: [
    { t: 'Mỗi modifier bọc thêm một lớp', s: 'Bọc thêm lớp', g: 'k', d: [`
**Modifier** là hàm gọi trên một View và trả về **một View mới** bọc lấy View cũ. Vì vậy bạn nối chúng thành chuỗi được.`,
      ui`
struct ContentView: View {
    var body: some View {
        Text("Mưa Đầu Mùa")
            .font(.title)
            .foregroundStyle(.white)
            .padding()
            .background(.indigo)
    }
}`, `
Đọc từ trên xuống: lấy chữ, chỉnh cỡ, tô trắng, thêm khoảng đệm, rồi trải nền phía sau tất cả.

~ Áp phích phim: dán lên bìa, viền khung, rồi mới lồng kính. Tấm giấy bên trong vẫn là tấm giấy ban đầu.

Để ý: View cũ không hề thay đổi. Muốn thấy kết quả thì phải dùng đúng cái View mới mà modifier trả về. Đó là lý do các modifier luôn được nối thành một chuỗi.`] },
    { t: 'Thứ tự quan trọng', s: 'Thứ tự', g: 'c', d: [`
Vì mỗi modifier bọc lấy **những gì đứng trước nó**, đổi chỗ hai dòng là đổi kết quả.

~ Bọc quà rồi cho vào hộp khác với cho vào hộp rồi bọc cả hộp.

Khi màn hình không như ý, hãy đọc lại chuỗi modifier từng dòng một.

Mẹo dò lỗi: gắn tạm «.border(.red)» vào giữa chuỗi. Viền đỏ cho thấy chính xác khung của View **tại chỗ đó**.`],
      v: turns('Đổi chỗ hai dòng', 'mid', x => ui`
struct ContentView: View {
    var body: some View {
        Text("Đặt vé")
            .font(.largeTitle)
${x}
    }
}`, [
        ['padding, background', '            .padding(30)\n            .background(.yellow)', '«.padding» trước, «.background» sau: nền trải cả phần đệm.'],
        ['background, padding', '            .background(.yellow)\n            .padding(30)', 'Nền chỉ ôm chữ. Phần đệm vẫn có nhưng nằm ngoài nền nên trong suốt.'],
        ['hai lớp nền', '            .padding(20)\n            .background(.yellow)\n            .padding(20)\n            .background(.orange)', 'Lặp lại thì được nhiều lớp: đệm, nền vàng, đệm, nền cam.']]) },
    { t: 'Gắn vào nhóm thì truyền xuống', s: 'Truyền xuống', g: 'c', d: [`
Mười dòng chữ cùng một cỡ thì không ai muốn viết «.font» mười lần. Đặt một lần ở nhóm là đủ.

Một số modifier như «.font», «.foregroundStyle», «.tint» **truyền xuống mọi View bên trong**. View con tự đặt thì của con thắng.`,
      ui`
struct ContentView: View {
    var body: some View {
        VStack(spacing: 12) {
            Text("Suất chiếu 19:30")
            Text("Phòng 2")
            Text("Còn 3 ghế")
                .foregroundStyle(.red)
        }
        .font(.title2)
        .foregroundStyle(.indigo)
    }
}`, `
Còn «.padding», «.background», «.frame» thì chỉ tác động lên cả nhóm **như một khối**, không áp cho từng con.

Cách phân biệt: thứ nói về **kiểu chữ, màu, cách hiện** thì truyền xuống. Thứ nói về **khung và chỗ đứng** thì tác động lên cả khối. Phần truyền xuống chính là environment, chương 9 sẽ nói kỹ.`] },
    { t: 'Bật tắt bằng giá trị, đừng bằng if', s: 'Đổi theo dữ liệu', g: 'm', d: [`
Muốn modifier đổi theo dữ liệu thì đưa điều kiện vào **bên trong giá trị**:`,
      ui`
struct ContentView: View {
    let soldOut = true
    var body: some View {
        Text(soldOut ? "Hết vé" : "Đặt vé")
            .font(.title)
            .padding()
            .background(soldOut ? .gray : .indigo)
            .foregroundStyle(.white)
            .opacity(soldOut ? 0.6 : 1)
    }
}`, `
<p>Viết <code>if soldOut { Text(…) } else { Text(…) }</code> thì SwiftUI coi đó là <b>hai View khác nhau</b>. Đổi qua lại sẽ mất trạng thái và chuyển động bị giật. Lý do nằm ở <a href="#danh-tinh-1">chương 10</a>.</p>`,
      apple('documentation/swiftui/configuring-views', 'Configuring views')] }],
  quiz: [
    { q: '«Text("A").background(.red).padding()» thì nền đỏ phủ tới đâu?', a: ['Chỉ sát chữ', 'Cả phần đệm', 'Cả màn hình'], c: 0, w: 'Nền được gắn trước nên chỉ biết tới chữ.' },
    { q: 'Gắn «.font(.title)» lên «VStack» thì sao?', a: ['Lỗi', 'Mọi chữ bên trong dùng cỡ đó, trừ chữ nào tự đặt riêng', 'Chỉ chữ đầu tiên đổi'], c: 1, w: 'Font truyền xuống qua environment, con đặt riêng thì con thắng.' },
    { q: 'Modifier có sửa View cũ không?', a: ['Có', 'Không, nó trả về một View mới bọc ngoài'], c: 1, w: 'Vì vậy thứ tự mới quan trọng.' },
    { q: 'Muốn nút có nền vàng rộng hơn chữ 16 điểm mỗi bên. Thứ tự nào đúng?', a: ['«.background(.yellow).padding()»', '«.padding().background(.yellow)»', 'Thứ tự nào cũng được'], c: 1, w: 'Nền phủ những gì đứng trước nó. Có đệm trước thì nền mới phủ cả phần đệm.' }]
},
{
  id: 'bo-cuc', name: 'Bố cục với Stack', sum: 'Xếp dọc, xếp ngang, xếp chồng, và cuộc thương lượng kích thước giữa cha và con.',
  steps: [
    { t: 'Ba kiểu xếp', s: 'VStack HStack ZStack', g: 'k', d: [`
- **VStack**: từ trên xuống.
- **HStack**: từ trái sang.
- **ZStack**: chồng lên nhau, cái viết sau nằm trên.

Lồng chúng vào nhau là dựng được hầu hết màn hình. «spacing» là khoảng cách giữa các con.

Gặp màn hình phức tạp thì chia từ ngoài vào trong: cả màn là một cột, trong cột có một hàng, trong hàng có hai cột nhỏ. Vẽ các khung đó ra giấy trước rồi viết code theo.`],
      v: turns('Cùng ba tấm áp phích', 'mid', x => ui`
struct ContentView: View {
    var body: some View {
        ${x} {
            ForEach(Movie.all.prefix(3)) { movie in
                Poster(movie: movie)
                    .frame(width: 64)
                    .rotationEffect(.degrees(Double(movie.id * 8 - 16)))
            }
        }
    }
}`, [
        ['VStack', 'VStack(spacing: 4)', 'Xếp dọc. «ForEach» tạo một áp phích cho mỗi phim, sẽ học kỹ ở chương 12.'],
        ['HStack', 'HStack(spacing: 12)', 'Xếp ngang.'],
        ['ZStack', 'ZStack', 'Xếp chồng. Phim cuối cùng nằm trên cùng.']]) },
    { t: 'Căn lề', s: 'alignment', g: 'm', d: [`
«alignment» quyết định các con thẳng hàng theo mép nào, **ở chiều còn lại** của stack: «VStack» căn trái phải, «HStack» căn trên dưới.

Khung màu trong ảnh là phạm vi của «VStack». Để ý: stack chỉ rộng bằng con rộng nhất, nên căn lề là căn **trong khung đó**, không phải trong màn hình.

Vì vậy căn «.leading» mà chữ vẫn nằm giữa màn hình thì không phải lỗi. Cho stack rộng ra hết màn bằng «.frame(maxWidth: .infinity, alignment: .leading)», ở chương 4.`],
      v: turns('VStack(alignment: …)', 'mid', x => ui`
struct ContentView: View {
    var body: some View {
        VStack(alignment: ${x}) {
            Text("Người Giữ Đèn")
                .font(.title)
            Text("Phiêu lưu")
            Text("124 phút")
        }
        .padding()
        .background(.yellow.opacity(0.4))
    }
}`, [
        ['.leading', '.leading', 'Thẳng mép đầu dòng. Với tiếng Việt là bên trái, với tiếng Ả Rập thì tự đảo sang phải.'],
        ['.center', '.center', 'Mặc định.'],
        ['.trailing', '.trailing', 'Thẳng mép cuối dòng.']]) },
    { t: 'Cha đề nghị, con tự chọn', s: 'Ba bước bố cục', g: 'c', d: [`
Hầu hết lần “sao nó to thế”, “sao nó không giãn ra” đều có câu trả lời ở đây. Đây là bước quan trọng nhất chương.

Bố cục trong SwiftUI luôn qua ba bước:

- Cha **đề nghị** một kích thước.
- Con **tự chọn** kích thước của mình. Cha không ép được.
- Cha **đặt** con vào chỗ.

Có con chỉ lấy vừa đủ, như «Text». Có con lấy hết những gì được đề nghị, như «Color» và «Rectangle».

~ Rạp đưa cho nhóm khách một hàng 10 ghế. Nhóm 3 người ngồi 3 ghế, nhóm đông ngồi hết. Rạp chỉ quyết định hàng đó nằm ở đâu.`],
      v: ['trace', { title: 'Chữ và màu trong một HStack', code: ui({ shot: 0 })`
struct ContentView: View {
    var body: some View {
        HStack(spacing: 0) {
            Text("Phòng 2")
            Color.orange
        }
        .frame(width: 300, height: 60)
    }
}`, frames: [
        { l: [7], s: { p: '300 × 60' }, n: '«.frame» đề nghị cho «HStack» đúng 300 × 60.' },
        { l: [3], s: { p: '300 × 60', t: '?', c: '?' }, n: '«HStack» có hai con. Nó hỏi con **kém linh hoạt nhất** trước, ở đây là «Text».' },
        { l: [4], s: { p: '300 × 60', t: '63 × 22', c: '?' }, n: '«Text» chỉ lấy vừa đủ chữ, khoảng 63 × 22.' },
        { l: [5], s: { p: '300 × 60', t: '63 × 22', c: '237 × 60' }, n: 'Phần còn lại dành cho «Color». Nó lấy hết.' }] }] },
    { t: 'Spacer đẩy ra xa', s: 'Spacer', g: 'm', d: [`
**Spacer** là khoảng trống co giãn: nó lấy hết chỗ thừa, đẩy những thứ hai bên ra xa nhau.

«Spacer» đẩy theo chiều của stack chứa nó: trong «HStack» đẩy ngang, trong «VStack» đẩy dọc. Chỉ cần đẩy một thứ ra mép thì «.frame(maxWidth: .infinity, alignment:)» cũng được, và không thêm một View vô hình.`],
      v: turns('Spacer đặt ở đâu?', 'mid', x => ui`
struct ContentView: View {
    var body: some View {
        HStack {
${x}
        }
        .font(.title3)
        .padding()
        .background(.yellow.opacity(0.4))
        .padding()
    }
}`, [
        ['Không có', '            Text("Vé")\n            Text("90.000đ")', '«HStack» co lại vừa hai chữ.'],
        ['Ở giữa', '            Text("Vé")\n            Spacer()\n            Text("90.000đ")', 'Hai chữ dạt về hai mép, rất hay gặp ở một dòng hoá đơn.'],
        ['Ở đầu', '            Spacer()\n            Text("Vé")\n            Text("90.000đ")', 'Cả hai bị đẩy sang phải.']]) },
    { t: 'Chật thì ai nhường ai', s: 'layoutPriority', g: 'v', d: [`
Tên phim trên máy bạn ngắn, trên máy khách thì dài, lại có người để cỡ chữ to gấp đôi. Phải quyết định trước: khi chật, **phần nào được giữ trọn**.

Không đủ chỗ thì chữ bị cắt. «.layoutPriority(1)» cho View đó được chọn chỗ **trước** các con khác.

Còn «.lineLimit» giới hạn số dòng, và «ViewThatFits» thử lần lượt vài cách xếp rồi lấy cách đầu tiên vừa chỗ.`,
      apple('documentation/swiftui/layout-fundamentals', 'Layout fundamentals')],
      v: turns('Tên dài, chỗ chật', 'mid', x => ui`
struct ContentView: View {
    var body: some View {
        HStack {
            Text("Chuyến phiêu lưu của người giữ đèn biển")
                .lineLimit(1)
            Text("Phòng số 2, tầng 5, cổng B")
                .lineLimit(1)${x}
        }
        .font(.title3)
        .padding()
    }
}`, [
        ['Để mặc định', '', 'Hai chữ đều dài quá một nửa, nên mỗi chữ được một nửa và cả hai bị cắt.'],
        ['Ưu tiên phòng', '\n                .layoutPriority(1)', 'Phòng được lấy đủ chỗ trước, tên phim nhận phần còn lại.']]) }],
  quiz: [
    { q: 'Ai quyết định kích thước cuối cùng của một View?', a: ['Cha ép xuống', 'Chính nó, dựa trên đề nghị của cha', 'Màn hình'], c: 1, w: 'Cha chỉ đề nghị rồi đặt chỗ.' },
    { q: '«VStack(alignment: .leading)» mà chữ vẫn nằm giữa màn hình. Vì sao?', a: ['Stack chỉ rộng bằng con rộng nhất, và cả stack được đặt giữa', 'Lỗi của SwiftUI', 'Phải dùng HStack'], c: 0, w: 'Muốn stack rộng cả màn hình thì dùng «.frame(maxWidth: .infinity)», ở chương sau.' },
    { q: 'Trong «ZStack», View nào nằm trên cùng?', a: ['Viết đầu tiên', 'Viết cuối cùng'], c: 1, w: 'Viết sau thì chồng lên trên.' },
    { q: '«Color.red» đặt một mình trong «body» thì chiếm bao nhiêu?', a: ['Không hiện, vì chưa có «.frame»', 'Hết chỗ được đề nghị', 'Một ô vuông nhỏ'], c: 1, w: 'Màu không có kích thước riêng nên lấy hết những gì cha đề nghị. Muốn nhỏ thì đề nghị nhỏ bằng «.frame».' }]
},
{
  id: 'khung', name: 'Khung và vùng an toàn', sum: 'frame, overlay, background, và phần màn hình bị tai thỏ che mất.',
  steps: [
    { t: 'frame là một khung bao quanh', s: 'frame', g: 'k', d: [`
«.frame» **không đổi kích thước View**. Nó thêm một khung vô hình bao quanh, rồi đặt View vào trong khung.

- «.frame(width: 200, height: 80)»: khung cố định.
- «.frame(maxWidth: .infinity)»: khung giãn hết chỗ được cho.
- «alignment:» đặt View vào góc nào của khung.

! Vì thế «Image("phim").frame(width: 100)» không thu nhỏ tấm ảnh: khung rộng 100, còn ảnh vẫn to và tràn ra ngoài. Ảnh phải có «.resizable()» thì mới chịu theo kích thước được đề nghị.`],
      v: turns('Khung quanh một nút', 'mid', x => ui`
struct ContentView: View {
    var body: some View {
        Text("Đặt vé")
            .font(.title2)
            .background(.yellow)
${x}
            .background(.indigo.opacity(0.2))
            .padding()
    }
}`, [
        ['Không khung', '            // không có frame', 'Nền tím nằm sát sau nền vàng nên gần như không thấy.'],
        ['200 × 120', '            .frame(width: 200, height: 120)', 'Chữ vẫn nhỏ như cũ. Khung tím to ra xung quanh nó.'],
        ['maxWidth', '            .frame(maxWidth: .infinity)', 'Khung rộng hết chỗ. Đây là cách làm nút kéo dài hai mép.'],
        ['alignment', '            .frame(maxWidth: .infinity, minHeight: 120, alignment: .bottomTrailing)', 'Chữ được đặt vào góc dưới, cuối dòng của khung.']]) },
    { t: 'overlay và background', s: 'Đặt trên, đặt sau', g: 'm', d: [`
«.overlay» đặt thứ khác **lên trên**, «.background» đặt **ra sau**. Khác với «ZStack»: chúng lấy đúng kích thước của View chính và không làm nó to ra.

Vậy khi nào dùng cái nào? Có một **nhân vật chính** và một thứ phụ dán lên nó thì «.overlay». Hai thứ ngang hàng, cái nào to thì khung to theo cái đó, thì «ZStack».

~ Dán nhãn “Mới” lên áp phích: tấm áp phích không to thêm vì có cái nhãn.`,
      ui`
struct ContentView: View {
    var body: some View {
        Poster(movie: Movie.all[1])
            .frame(width: 180)
            .overlay(alignment: .topTrailing) {
                Text("Mới")
                    .font(.headline)
                    .padding(8)
                    .background(.yellow, in: .capsule)
                    .padding(8)
            }
    }
}`, `
«.background(màu, in: hình)» là cách gọn nhất để có nền bo góc. «.capsule» là hình viên thuốc.`] },
    { t: 'Vùng an toàn', s: 'Safe area', g: 'v', d: [`
**Safe area** là phần màn hình không bị camera, góc bo hay thanh vuốt che. SwiftUI tự giữ nội dung trong đó.

Nền thì ngược lại, nên tràn ra tận mép. Dùng «.ignoresSafeArea()» cho **riêng phần nền**, đừng cho cả màn hình.

! Thấy hở mép mà gắn «.ignoresSafeArea()» cho cả màn thì hết hở, nhưng tiêu đề chui xuống dưới camera. Lỗi này hay lọt vì trên Preview của máy đời cũ trông vẫn ổn.`],
      v: turns('Nền tím phủ tới đâu?', 'full', x => ui`
struct ContentView: View {
    var body: some View {
        ${x}
    }
}`, [
        ['Để mặc định', `VStack {
            Text("Rạp phim").font(.largeTitle)
            Spacer()
            Text("Đặt vé").font(.title)
        }
        .frame(maxWidth: .infinity)
        .background { Rectangle().fill(.indigo.opacity(0.3)) }`, 'Nền dừng ở vùng an toàn, hở hai đầu.'],
        ['Chỉ nền tràn ra', `VStack {
            Text("Rạp phim").font(.largeTitle)
            Spacer()
            Text("Đặt vé").font(.title)
        }
        .frame(maxWidth: .infinity)
        .background { Rectangle().fill(.indigo.opacity(0.3)).ignoresSafeArea() }`, 'Đúng ý: nền phủ hết, chữ vẫn nằm chỗ đọc được.'],
        ['Cả nội dung tràn', `VStack {
            Text("Rạp phim").font(.largeTitle)
            Spacer()
            Text("Đặt vé").font(.title)
        }
        .frame(maxWidth: .infinity, maxHeight: .infinity)
        .background(.indigo.opacity(0.3))
        .ignoresSafeArea()`, 'Chữ chui vào chỗ camera và thanh vuốt. Tránh cách này.']]) },
    { t: 'Kích thước theo chỗ chứa', s: 'Theo chỗ chứa', g: 'm', d: [`
Đừng ghi cứng 390 điểm vì đó là chiều rộng của một chiếc iPhone. Người dùng còn có iPad, và cửa sổ thì kéo được.

«containerRelativeFrame» (iOS 17) tính theo **chỗ chứa gần nhất**, như màn hình hay vùng cuộn:`,
      ui`
struct ContentView: View {
    var body: some View {
        ScrollView(.horizontal) {
            HStack {
                ForEach(Movie.all) { movie in
                    Poster(movie: movie)
                        .containerRelativeFrame(
                            .horizontal, count: 5, span: 2,
                            spacing: 8)
                }
            }
        }
        .contentMargins(.horizontal, 16)
    }
}`, `
Ở đây chia bề ngang làm 5 phần, mỗi áp phích chiếm 2, nên luôn thấy hai tấm rưỡi: gợi ý là còn kéo tiếp được.

! «GeometryReader» cũng cho biết kích thước, nhưng nó **chiếm hết chỗ được đề nghị** và dễ làm hỏng bố cục xung quanh. Chỉ dùng khi không còn cách nào khác.`,
      apple('documentation/swiftui/layout-adjustments', 'Layout adjustments')] }],
  quiz: [
    { q: '«Text("A").frame(width: 200)» làm gì?', a: ['Phóng chữ rộng 200', 'Đặt chữ vào một khung rộng 200, chữ giữ nguyên'], c: 1, w: 'Muốn thấy khung thì tô nền sau «.frame».' },
    { q: 'Gắn nhãn “Mới” lên góc áp phích thì dùng gì?', a: ['«.overlay(alignment:)»', 'Một «HStack»', '«Spacer»'], c: 0, w: 'Nhãn bám theo áp phích và không làm nó to ra.' },
    { q: 'Muốn nền phủ cả màn hình thì đặt «.ignoresSafeArea()» ở đâu?', a: ['Ở riêng phần nền', 'Ở cả màn hình'], c: 0, w: 'Nội dung phải nằm trong vùng an toàn.' },
    { q: 'Hai nút cạnh nhau, muốn mỗi nút rộng đúng một nửa màn hình trên mọi máy. Cách nào?', a: ['«.frame(width: 195)» cho mỗi nút', '«.frame(maxWidth: .infinity)» cho nhãn của mỗi nút, đặt trong «HStack»', 'Thêm «Spacer()» ở giữa'], c: 1, w: 'Hai con cùng muốn giãn hết cỡ thì «HStack» chia đều. Ghi 195 thì chỉ đúng với một cỡ máy.' }]
},
{
  id: 'chu-anh', name: 'Chữ, ảnh và nút', sum: 'Cỡ chữ tự lớn theo người dùng, biểu tượng có sẵn, ảnh từ mạng, và nút bấm.',
  steps: [
    { t: 'Dùng cỡ chữ có tên', s: 'Cỡ chữ', g: 'm', d: [`
Dùng «.title», «.headline», «.body»… thay vì số cụ thể. Người dùng chỉnh cỡ chữ trong Cài đặt thì những cỡ này **tự lớn theo** (gọi là Dynamic Type), còn số cứng thì không.`,
      ui({ crop: 'mid' })`
struct ContentView: View {
    var body: some View {
        VStack(alignment: .leading, spacing: 6) {
            Text("largeTitle").font(.largeTitle)
            Text("title").font(.title)
            Text("headline").font(.headline)
            Text("body").font(.body)
            Text("subheadline").font(.subheadline)
            Text("caption").font(.caption)
            Text("Vé **đã giữ** tới 19:15")
            Text(90_000, format: .currency(code: "VND"))
        }
    }
}`, `
Hai dòng cuối: «Text» hiểu Markdown đơn giản, và tự định dạng số, tiền, ngày theo vùng của người dùng nhờ «format:».

! Đừng tự ghép «"\\(price)đ"». Chỗ thì viết 90.000, chỗ thì 90,000. «format:» theo đúng thói quen của nơi người dùng sống.`] },
    { t: 'SF Symbols', s: 'Biểu tượng', g: 'm', d: [`
Tự vẽ biểu tượng thì phải xuất nhiều cỡ, nhiều độ đậm, và đặt cạnh chữ thì lệch.

**SF Symbols** là hàng nghìn biểu tượng có sẵn, vẽ cho khớp với chữ. Gọi bằng tên, và chỉnh như chỉnh chữ: «.font», «.foregroundStyle».`,
      ui`
struct ContentView: View {
    var body: some View {
        VStack(spacing: 24) {
            Image(systemName: "ticket.fill")
                .font(.largeTitle)
                .foregroundStyle(.indigo)
            Label("Phòng 2", systemImage: "popcorn")
            Label("Có phụ đề", systemImage: "captions.bubble")
                .symbolVariant(.fill)
        }
        .font(.title2)
    }
}`, `
«Label» là chữ kèm biểu tượng. Nên dùng nó thay cho tự ghép «HStack»: trong menu hay thanh công cụ, hệ thống biết tự ẩn chữ hoặc hình cho hợp.

Tải ứng dụng **SF Symbols** của Apple để tìm tên.`] },
    { t: 'Ảnh của bạn và ảnh từ mạng', s: 'Image', g: 'm', d: [`
Ảnh trong dự án: kéo vào **Assets**, rồi «Image("ten-anh")». Mặc định ảnh giữ kích thước gốc, muốn co giãn thì phải nói «.resizable()».`,
      ui`
struct ContentView: View {
    let url = URL(string: "https://example.com/phim.jpg")
    var body: some View {
        AsyncImage(url: url) { phase in
            if let image = phase.image {
                image
                    .resizable()
                    .scaledToFill()
            } else if phase.error != nil {
                Label("Không tải được", systemImage: "wifi.slash")
            } else {
                ProgressView()
            }
        }
        .frame(width: 220, height: 160)
        .background(.gray.opacity(0.2))
        .clipShape(.rect(cornerRadius: 16))
    }
}`, `
«AsyncImage» tải ảnh từ mạng. Đường dẫn ở đây không có ảnh thật nên bạn thấy trường hợp lỗi.

- «.scaledToFit()»: thấy trọn ảnh, có thể hở viền.
- «.scaledToFill()»: phủ kín khung, phần thừa phải cắt bằng «.clipShape».

~ Áp phích dọc treo vào khung ngang: hoặc treo trọn tấm và chịu hở hai bên, hoặc phóng to cho kín và chịu mất phần đầu, phần chân.

**Từ iOS 27**, «AsyncImage» tự nhớ ảnh đã tải theo quy tắc của máy chủ. Bản cũ hơn thì tải lại mỗi lần.`] },
    { t: 'Nút bấm', s: 'Button', g: 'm', d: [`
«Button» gồm **việc cần làm** và **nhãn**. Kiểu dáng do «.buttonStyle» lo, đừng tự vẽ nền rồi gắn «.onTapGesture»: bạn sẽ mất hiệu ứng nhấn và VoiceOver không biết đó là nút.`,
      ui`
struct ContentView: View {
    var body: some View {
        VStack(spacing: 16) {
            Button("Đặt vé") { print("đặt") }
                .buttonStyle(.borderedProminent)
            Button("Xem trailer", systemImage: "play") { }
                .buttonStyle(.bordered)
            Button("Huỷ giữ chỗ", role: .destructive) { }
            Button("Hết vé") { }
                .buttonStyle(.borderedProminent)
                .disabled(true)
        }
        .controlSize(.large)
        .tint(.indigo)
    }
}`, `
- «role: .destructive» báo đây là việc xoá, hệ thống tự tô đỏ.
- «.disabled» làm mờ và khoá nút.
- «.controlSize», «.tint» gắn vào nhóm thì mọi nút bên trong đổi theo.

Nút hay gặp có sẵn vai trò và kiểu dáng thì bạn nói **ý nghĩa**, còn hệ thống lo **vẻ ngoài**. Đổi sang iOS mới, sang iPad hay Mac, nút tự trông đúng kiểu của nơi đó.`,
      apple('documentation/swiftui/asyncimage', 'AsyncImage', 'documentation/swiftui/view-styles', 'View styles')] }],
  quiz: [
    { q: 'Vì sao nên dùng «.font(.body)» thay vì «.font(.system(size: 17))»?', a: ['Chữ đẹp hơn', 'Tự lớn theo cỡ chữ người dùng chọn', 'Chạy nhanh hơn'], c: 1, w: 'Rất nhiều người dùng chữ to hơn mặc định.' },
    { q: 'Ảnh to tràn cả màn hình dù đã «.frame(width: 100)». Thiếu gì?', a: ['«.resizable()»', '«.padding()»', '«Spacer()»'], c: 0, w: 'Không có nó thì ảnh giữ kích thước gốc, khung chỉ bao quanh.' },
    { q: 'Gắn «.onTapGesture» lên «Text» để làm nút có gì dở?', a: ['Không bấm được', 'Không có hiệu ứng nhấn, VoiceOver không biết là nút'], c: 1, w: '«Button» lo sẵn cả hai.' },
    { q: 'Người dùng chỉnh cỡ chữ lớn nhất, và nhãn “Còn 3 ghế” bị cắt. Nên sửa thế nào?', a: ['Đổi sang cỡ chữ cố định', 'Cho chữ được xuống dòng, hoặc đổi cách xếp bằng «ViewThatFits»', 'Thu nhỏ mọi chữ khác'], c: 1, w: 'Họ chọn chữ lớn vì cần đọc được. Bố cục phải nhường, không phải chữ.' }]
});
