part('Nền tảng',
{
  id: 'bat-dau', name: 'Trước khi bắt đầu', sum: 'Khoá này dạy gì, bạn cần biết gì trước, và chạy thử code ở đâu.',
  steps: [
    { t: 'SwiftUI là gì và bạn sẽ học những gì', s: 'SwiftUI là gì', g: 'k', d: [`
**SwiftUI** là bộ công cụ của Apple để dựng giao diện. Bạn chỉ cần **tả màn hình phải trông thế nào**, còn vẽ ra và cập nhật khi dữ liệu đổi là việc của nó. Cả khoá xoay quanh một ý: **màn hình là kết quả của dữ liệu**. Muốn màn hình đổi, bạn đổi dữ liệu chứ không bao giờ sửa thẳng lên màn hình.

Bạn sẽ gặp bốn khái niệm này suốt khoá:

- **View** là một mảnh giao diện, được viết bằng struct.
- **Stack, List** là cách xếp các mảnh đó cạnh nhau.
- **@State** giữ những dữ liệu mà khi đổi thì màn hình đổi theo.
- **Animation** giúp những thay đổi đó diễn ra mượt mà.

~ Ta sẽ dựng dần một app cho rạp phim, từ xem phim đang chiếu, chọn ghế cho tới giữ vé.`] },
    { t: 'Bạn cần biết gì trước', s: 'Tự kiểm tra', g: 'q', d: [`
Khoá này dành cho người đã viết được Swift cơ bản. Bạn thử đoán bốn câu trong hình xem sao.

<p>Sai từ hai câu trở lên thì xem trước khoá <a href="../swift/">Swift</a>.</p>`],
      v: ['sorter', { title: 'Đọc được Swift chưa?', ask: 'Chú thích ở dòng cuối đúng hay sai?', yes: 'Đúng', no: 'Sai', items: [
        { code: swift({ run: '3' })`
struct Seat { var row = 3 }
let a = Seat()
var b = a
b.row = 5
print(a.row)   // in ra 3`, yes: true, why: 'Struct được chép ra khi gán, nên sửa «b» thì «a» vẫn như cũ.' },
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
print(x.name)  // in ra Phim`, yes: true, why: '«Movie» có đủ thuộc tính mà protocol đòi, nên dùng được ở nơi cần «Named».' }] }] },
    { t: 'Tạo dự án để chạy thử code', s: 'Dự án tập', g: 'm', d: [`
Bạn cần một máy Mac có **Xcode 27**. Chọn **File → New → Project → iOS → App**, đặt tên cho dự án và để Interface là **SwiftUI**.

Sau đó mở «ContentView.swift» và dán đoạn này đè lên cả tệp:`, ui`
struct ContentView: View {
    var body: some View {
        Text("Xin chào rạp phim")
    }
}`, `
Khung **Preview** ở bên phải hiện ngay màn hình mà không cần chạy app. Nếu không thấy nó, bạn bấm **Editor → Canvas**.

Nút Sao chép luôn đưa ra một tệp đầy đủ. Nhiều đoạn code trong khoá dùng chung ba kiểu viết sẵn dưới đây, và khi cần thì nút này tự chép kèm:

- «Movie» là một phim, có «title», «genre», «minutes» và «price». Năm phim mẫu nằm trong «Movie.all».
- «Poster» vẽ áp phích của một phim.
- «MovieRow» là một dòng gồm áp phích nhỏ, tên phim và thể loại.`] },
    { t: 'Tính năng nào cần iOS mấy', s: 'Phiên bản', g: 't', d: [`
Mỗi năm SwiftUI lại có thêm tính năng mới, và phần lớn chỉ chạy được từ bản iOS ra năm đó. Khoá này viết theo **Xcode 27, iOS 27**, còn tính năng nào cần bản mới thì trong bài sẽ ghi rõ.`, table('Có từ|Đáng nhớ', [
        ['iOS 16', '«NavigationStack», «Grid», «Layout», Charts', 16, 'dieu-huong-1'],
        ['iOS 17', '«@Observable», «phaseAnimator», «containerRelativeFrame»', 8, 'observable-1'],
        ['iOS 18', '«Tab», «ScrollPosition», chuyển cảnh kiểu phóng to', 17, 'tab-sheet-1'],
        ['iOS 26', 'Liquid Glass, «WebView», «TabView» thu nhỏ khi cuộn', 24, 'phong-cach-5'],
        ['iOS 27', 'Kéo để đổi thứ tự trong mọi kiểu xếp, «swipeActions» ngoài List', 13, 'danh-sach-6']]), `
Riêng các macro như «@Entry» hay «@State» kiểu mới thì phụ thuộc vào **bản Xcode**. Chúng được dịch thành code bình thường ngay lúc biên dịch, nên app vẫn chạy được trên iOS cũ.

Ảnh màn hình trong khoá được chụp từ iPhone giả lập chạy iOS 27, đặt tiếng Việt. Trên bản iOS cũ hơn, nút và các thanh trông hơi khác, còn code thì vẫn vậy.`] }],
  quiz: []
},
{
  id: 'view', name: 'View là gì', sum: 'Một View là gì, body làm gì, và vì sao tạo lại View liên tục cũng không sao.',
  steps: [
    { t: 'Viết một View với body', s: 'body', g: 'k', d: [`
Mỗi View là một **struct** theo protocol «View». Nó phải có «body», phần tả xem bên trong gồm những gì.`, ui`
struct ContentView: View {
    var body: some View {
        VStack {
            Text("Mưa Đầu Mùa")
            Text("105 phút")
        }
    }
}`, `
- «Text» cũng là một View, do Apple làm sẵn.
- «VStack» xếp các View bên trong **từ trên xuống**.
- «some View» nghĩa là “một kiểu View nào đó, trình biên dịch tự biết”. Tên kiểu thật rất dài, nên Swift cho bạn viết tắt như vậy.

Màn hình nào cũng là một cái cây như vậy: View lớn chứa View nhỏ, cứ thế cho tới những View có sẵn như «Text» và «Image».`] },
    { t: 'Bạn tả kết quả, SwiftUI lo phần vẽ', s: 'Tả kết quả', g: 'k', d: [`
Với UIKit, cách làm cũ, bạn tạo một nhãn, thêm nó vào màn hình, rồi khi dữ liệu đổi thì tự tìm lại nhãn đó mà sửa. Chỉ cần quên một chỗ là màn hình hiện sai.

Với SwiftUI, bạn viết “nếu dữ liệu thế này thì màn hình trông thế này”. Khi dữ liệu đổi, SwiftUI đọc lại «body» và **tự sửa phần khác đi**.

~ Bạn đưa bảng giờ chiếu mới cho nhân viên. Họ đặt cạnh bảng cũ, so hai bên rồi chỉ thay đúng những dòng khác nhau.

Cách này nhẹ đầu hơn hẳn. Trước đây bạn phải lo từng **bước chuyển**, như từ còn vé sang hết vé, rồi từ hết vé sang mở bán lại. Bây giờ bạn chỉ tả từng **trạng thái**, còn đi từ trạng thái này sang trạng thái kia là việc của SwiftUI.`],
      v: ['tabs', { title: 'Phim hết vé', tabs: [
        { name: 'Còn vé', s: { d: 'còn 3', b: 'Nút Mua', u: 'Nút Mua' }, n: '«body» viết rằng còn vé thì hiện nút Mua.' },
        { name: 'Vé cuối vừa bán', s: { d: 'còn 0', b: 'Hết vé', u: 'Nút Mua' }, n: 'Dữ liệu vừa đổi. SwiftUI đọc lại «body» và nhận bản mô tả mới là “Hết vé”.' },
        { name: 'Màn hình cập nhật', s: { d: 'còn 0', b: 'Hết vé', u: 'Hết vé' }, n: 'So với bản cũ thì chỉ phần này khác, nên SwiftUI chỉ vẽ lại phần này.' }] }] },
    { t: 'Tách màn hình thành các View nhỏ', s: 'Tách nhỏ', g: 'm', d: [`
View nhận dữ liệu qua thuộc tính như mọi struct khác. Khi một đoạn lặp lại, khi «body» dài quá một màn hình, hoặc khi một phần có dữ liệu riêng, bạn nên tách nó thành View riêng.`, ui`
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
Nhiều người ngại tách vì sợ app chậm đi. Thật ra View chỉ là một struct nhỏ mang mô tả, còn phần vẽ thật nằm ở nơi khác, nên tạo thêm vài View **gần như không tốn gì**.

Tách ra thậm chí còn có lợi, vì mỗi View là một ranh giới. Nếu dữ liệu của «MovieLine» không đổi, SwiftUI bỏ qua luôn «body» của nó. Còn nếu bạn viết tất cả vào một «body» khổng lồ thì chỉ đổi một chữ cũng phải chạy lại toàn bộ.`] },
    { t: 'Những việc không nên làm trong body', s: 'Không làm trong body', g: 'v', d: [`
SwiftUI gọi «body» **bất cứ lúc nào, bao nhiêu lần cũng được**, và bạn không kiểm soát được chuyện đó. Vì vậy trong «body», bạn đừng:

- Tải dữ liệu, đọc tệp hay sắp xếp một mảng lớn.
- Sửa chính dữ liệu mà «body» đang đọc.
- Trông vào việc nó được gọi đúng mấy lần.

~ Bảng giờ chiếu chỉ để đọc. Nếu cứ có người nhìn vào là bảng tự bán đi một vé thì cuối ngày chẳng ai biết còn mấy chỗ.`],
      v: ['sorter', { title: 'Đặt trong body được không?', ask: 'Có nên làm việc này ngay trong body không?', yes: 'Ổn', no: 'Không', items: [
        { txt: 'Ghép tên phim và số phút thành một câu', yes: true, why: 'Việc này rất nhẹ và lần nào cũng ra cùng một kết quả.' },
        { txt: 'Tải danh sách phim từ máy chủ', yes: false, why: 'Mỗi lần vẽ lại là một lần tải. Bạn nên đặt nó trong «.task», ở chương 11.' },
        { txt: 'Chọn màu theo việc còn vé hay hết', yes: true, why: 'Tả giao diện theo dữ liệu đúng là việc của «body».' },
        { txt: 'Tăng một biến đếm rồi hiện nó ra', yes: false, why: 'Đổi dữ liệu trong lúc vẽ thì phải vẽ lại, rồi lại đổi tiếp, không bao giờ dừng.' }] }] }],
  quiz: [
    { q: 'View trong SwiftUI là gì?', a: ['Một object nằm sẵn trên màn hình', 'Một struct tả giao diện', 'Một tệp giao diện kéo thả'], c: 1, w: 'View chỉ là bản mô tả, tạo ra rồi bỏ đi đều rất rẻ.' },
    { q: 'Dữ liệu đổi thì ai sửa màn hình?', a: ['Bạn tìm nhãn rồi gán chữ mới vào', 'SwiftUI chạy «body» rồi sửa phần khác đi', 'iOS vẽ lại cả màn hình ở mỗi khung hình'], c: 1, w: 'Bạn chỉ tả màn hình ứng với dữ liệu, còn sửa chỗ nào là việc của SwiftUI.' },
    { q: 'Vì sao không tải dữ liệu trong «body»?', a: ['Swift không cho gọi mạng trong «body»', '«body» có thể chạy lại rất nhiều lần', '«body» chạy ở luồng riêng nên không có mạng'], c: 1, w: 'SwiftUI quyết định gọi «body» lúc nào và mấy lần, nên bạn có thể vô tình tải đi tải lại.' },
    { q: 'Bạn muốn đổi chữ trên nút sau khi khách đặt xong thì làm thế nào?', a: ['Tìm cái nút rồi gán chữ mới cho nó', 'Đổi dữ liệu mà «body» dùng để chọn chữ', 'Đổi chữ xong thì tự gọi lại «body»'], c: 1, w: 'Trong SwiftUI bạn không cầm được “cái nút” để sửa. Bạn đổi dữ liệu, và bản mô tả mới sẽ có chữ mới.' }]
},
{
  id: 'modifier', name: 'Modifier', sum: 'Thêm cỡ chữ, màu, khoảng đệm cho một View, và vì sao thứ tự thêm lại quan trọng.',
  steps: [
    { t: 'Mỗi modifier bọc thêm một lớp', s: 'Bọc thêm lớp', g: 'k', d: [`
**Modifier** là một hàm gọi trên View và trả về **một View mới** bọc lấy View cũ. Vì mỗi lần đều nhận lại một View nên bạn nối chúng thành chuỗi được.`, ui`
struct ContentView: View {
    var body: some View {
        Text("Mưa Đầu Mùa")
            .font(.title)
            .foregroundStyle(.white)
            .padding()
            .background(.indigo)
    }
}`, `
Bạn đọc đoạn trên từ trên xuống: lấy chữ, chỉnh cỡ, tô trắng, thêm khoảng đệm, rồi trải nền ra phía sau tất cả.

~ Giống như làm áp phích phim: dán tờ giấy lên bìa, viền khung, rồi lồng kính. Tờ giấy bên trong vẫn là tờ giấy ban đầu.

Bản thân View cũ không hề thay đổi. Muốn thấy kết quả, bạn phải dùng View mới mà modifier trả về, và đó là lý do các modifier luôn được viết nối tiếp nhau.`] },
    { t: 'Đổi thứ tự modifier thì kết quả khác', s: 'Thứ tự', g: 'c', d: [`
Mỗi modifier bọc lấy **những gì đứng trước nó**, nên chỉ cần đổi chỗ hai dòng là kết quả đã khác.

~ Bọc món quà rồi bỏ vào hộp thì khác với bỏ vào hộp rồi bọc cả chiếc hộp.

Khi màn hình trông không như ý, bạn đọc lại chuỗi modifier từng dòng một. Nếu vẫn chưa thấy, hãy gắn tạm «.border(.red)» vào giữa chuỗi, viền đỏ sẽ cho bạn thấy chính xác khung của View **tại chỗ đó**.`],
      v: turns('Đổi chỗ hai dòng', 'mid', x => ui`
struct ContentView: View {
    var body: some View {
        Text("Đặt vé")
            .font(.largeTitle)
${x}
    }
}`, [
        ['padding, background', '            .padding(30)\n            .background(.yellow)', '«.padding» đứng trước «.background» nên nền trải ra cả phần đệm.'],
        ['background, padding', '            .background(.yellow)\n            .padding(30)', 'Nền chỉ ôm chữ. Phần đệm vẫn có nhưng nằm ngoài nền nên trong suốt.'],
        ['hai lớp nền', '            .padding(20)\n            .background(.yellow)\n            .padding(20)\n            .background(.orange)', 'Lặp lại thì được nhiều lớp: đệm, nền vàng, đệm, nền cam.']]) },
    { t: 'Đặt modifier một lần cho cả nhóm', s: 'Truyền xuống', g: 'c', d: [`
Khi mười dòng chữ dùng chung một cỡ, chẳng ai muốn viết «.font» mười lần. Bạn chỉ cần đặt nó một lần ở nhóm, vì những modifier như «.font», «.foregroundStyle», «.tint» **truyền xuống mọi View bên trong**. View con nào tự đặt riêng thì vẫn giữ giá trị của mình.`, ui`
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
Không phải modifier nào cũng truyền xuống. Modifier về **kiểu chữ, màu chữ, kiểu nút** thì có. Còn modifier về **khung và vị trí**, như «.padding», «.background», «.frame», thì tác động lên cả nhóm **như một khối**.

Cơ chế truyền xuống này có tên là environment, chương 9 sẽ nói kỹ.`] },
    { t: 'Đổi modifier theo dữ liệu, không dùng if', s: 'Đổi theo dữ liệu', g: 'm', d: [`
Khi muốn modifier đổi theo dữ liệu, bạn đưa điều kiện vào **bên trong giá trị**:`, ui`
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
<p>Viết <code>if soldOut { Text(…) } else { Text(…) }</code> thì SwiftUI coi đó là <b>hai View khác nhau</b>. Đổi qua lại thì View cũ mờ đi, View mới hiện ra, và dữ liệu nằm trong View cũ cũng mất theo. Lý do nằm ở <a href="#danh-tinh-1">chương 10</a>.</p>`, apple('documentation/swiftui/configuring-views', 'Configuring views')] }],
  quiz: [
    { q: '«Text("A").background(.red).padding()» thì nền đỏ phủ tới đâu?', a: ['Chỉ sát chữ', 'Cả phần đệm', 'Cả màn hình'], c: 0, w: 'Nền được gắn khi chưa có phần đệm, nên nó chỉ phủ vừa tới chữ.' },
    { q: 'Gắn «.font(.title)» lên «VStack» thì chuyện gì xảy ra?', a: ['Không đổi gì, vì «VStack» không có chữ', 'Các chữ bên trong dùng cỡ đó', 'Chỉ dòng chữ đầu tiên đổi cỡ'], c: 1, w: 'Cỡ chữ truyền xuống qua environment, nhưng View con nào tự đặt riêng thì dùng cỡ của nó.' },
    { q: 'Modifier có sửa View cũ không?', a: ['Có, nó đổi thẳng các thuộc tính của View', 'Không, nó trả về một View mới bọc ngoài', 'Không, nó chép View cũ rồi vẽ đè lên trên'], c: 1, w: 'Mỗi modifier bọc thêm một lớp mới, và đó là lý do thứ tự lại quan trọng.' },
    { q: 'Bạn muốn nút có nền vàng rộng hơn chữ 16 điểm mỗi bên. Thứ tự nào đúng?', a: ['«.background(.yellow).padding()»', '«.padding().background(.yellow)»', 'Thứ tự nào cũng được'], c: 1, w: 'Nền phủ những gì đứng trước nó, nên phải thêm phần đệm trước thì nền mới phủ cả phần đệm.' }]
},
{
  id: 'bo-cuc', name: 'Bố cục với Stack', sum: 'Xếp dọc, xếp ngang, xếp chồng, và cách cha con thoả thuận với nhau về kích thước.',
  steps: [
    { t: 'Xếp View dọc, ngang hoặc chồng lên nhau', s: 'VStack HStack ZStack', g: 'k', d: [`
SwiftUI có ba cách xếp cơ bản:

- **VStack** xếp từ trên xuống.
- **HStack** xếp từ trái sang phải.
- **ZStack** xếp chồng lên nhau, View viết sau nằm trên.

Lồng ba kiểu này vào nhau là bạn dựng được hầu hết màn hình. Tham số «spacing» đặt khoảng cách giữa các View con.

Gặp một màn hình phức tạp, bạn chia từ ngoài vào trong: cả màn là một cột, trong cột có một hàng, trong hàng lại có hai cột nhỏ. Vẽ sơ các khung đó ra giấy trước, rồi viết code theo sẽ dễ hơn nhiều.`],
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
        ['VStack', 'VStack(spacing: 4)', 'Xếp dọc. «ForEach» tạo một áp phích cho mỗi phim, sẽ học kỹ ở chương 13.'],
        ['HStack', 'HStack(spacing: 12)', 'Xếp ngang.'],
        ['ZStack', 'ZStack', 'Xếp chồng. Phim cuối cùng nằm trên cùng.']]) },
    { t: 'Căn các View thẳng hàng', s: 'alignment', g: 'm', d: [`
Tham số «alignment» quyết định các View con thẳng hàng theo mép nào, **ở chiều còn lại** của stack. Nghĩa là «VStack» thì căn trái phải, còn «HStack» thì căn trên dưới.

Khung màu trong ảnh cho thấy phạm vi của «VStack». Nó chỉ rộng bằng View con rộng nhất, nên các dòng được căn **trong khung đó** chứ không phải trong cả màn hình.

Vì vậy, nếu bạn đã đặt «.leading» mà chữ vẫn nằm giữa màn hình thì cũng không có gì sai. Muốn sát mép trái, bạn phải cho stack rộng ra hết màn bằng «.frame(maxWidth: .infinity, alignment: .leading)», sẽ học ở chương 4.`],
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
    { t: 'SwiftUI tính kích thước View thế nào', s: 'Ba bước bố cục', g: 'c', d: [`
“Sao nó to thế này?”, “Sao nó không chịu giãn ra?”. Hầu hết những câu hỏi kiểu đó đều được trả lời ở đây, nên đây là bước quan trọng nhất chương.

SwiftUI lúc nào cũng xếp chỗ theo ba bước:

- Cha **đề nghị** cho con một kích thước.
- Con **tự chọn** kích thước của mình, cha không ép được.
- Cha **đặt** con vào vị trí.

Có View chỉ lấy vừa đủ, như «Text». Có View lấy hết những gì được đề nghị, như «Color» và «Rectangle».

~ Rạp đưa cho một nhóm khách cả hàng 10 ghế. Nhóm 3 người chỉ ngồi 3 ghế, nhóm đông thì ngồi kín. Rạp chỉ quyết định hàng ghế đó nằm ở đâu.`],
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
        { l: [5], s: { p: '300 × 60', t: '63 × 22', c: '237 × 60' }, n: 'Phần còn lại được đề nghị cho «Color», và nó lấy hết.' }] }] },
    { t: 'Đẩy các View ra xa nhau bằng Spacer', s: 'Spacer', g: 'm', d: [`
**Spacer** là một khoảng trống co giãn. Nó lấy hết phần thừa và đẩy những View ở hai bên ra xa nhau, theo chiều của stack chứa nó: trong «HStack» thì đẩy ngang, trong «VStack» thì đẩy dọc.

Nếu chỉ muốn đẩy một View ra sát mép, bạn cũng có thể dùng «.frame(maxWidth: .infinity, alignment:)» và đỡ phải thêm một View vô hình.`],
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
    { t: 'Khi thiếu chỗ, View nào bị co lại', s: 'layoutPriority', g: 'v', d: [`
Tên phim trên máy bạn thì ngắn, trên máy khách lại dài, chưa kể có người để cỡ chữ to gấp đôi. Vì vậy bạn nên quyết định trước, khi chật chội thì **phần nào phải được giữ trọn vẹn**.

Khi thiếu bề ngang, «Text» tự **xuống dòng**. Nó chỉ bị cắt bằng dấu “…” khi đã hết chiều cao, hoặc khi bạn giới hạn số dòng bằng «.lineLimit(1)» như trong ví dụ. Lúc đó bạn gắn «.layoutPriority(1)» cho View quan trọng để nó được chọn chỗ **trước** các View khác.

Nếu nhường nhau mà vẫn không vừa thì phải đổi hẳn cách xếp, chẳng hạn từ hàng ngang sang hàng dọc. Chương 15 sẽ nói về việc này.`, apple('documentation/swiftui/layout-fundamentals', 'Layout fundamentals')],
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
        ['Không ưu tiên', '', 'Hai chữ đều dài quá một nửa, nên mỗi chữ được một nửa và cả hai bị cắt.'],
        ['Ưu tiên phòng', '\n                .layoutPriority(1)', 'Phòng được lấy đủ chỗ trước, tên phim nhận phần còn lại.']]) }],
  quiz: [
    { q: 'Ai quyết định kích thước cuối cùng của một View?', a: ['View cha, con phải nhận đúng cỡ được giao', 'Chính nó, dựa trên đề nghị của cha', 'Màn hình, chia đều cho mọi View'], c: 1, w: 'View cha chỉ đề nghị một kích thước, rồi đặt View con vào vị trí.' },
    { q: 'Bạn đã dùng «VStack(alignment: .leading)» mà chữ vẫn nằm giữa màn hình. Vì sao?', a: ['Cả stack chỉ rộng bằng chữ rồi nằm giữa', '«.leading» chỉ có tác dụng trong «HStack»', 'Chữ còn thiếu «.multilineTextAlignment»'], c: 0, w: 'Stack chỉ rộng bằng View con rộng nhất, và cả stack được đặt vào giữa. Muốn nó rộng ra cả màn hình, bạn dùng «.frame(maxWidth: .infinity)», sẽ học ở chương sau.' },
    { q: 'Trong «ZStack», View nào nằm trên cùng?', a: ['View được viết đầu tiên', 'View được viết sau cùng', 'View có kích thước nhỏ nhất'], c: 1, w: 'View nào viết sau thì chồng lên trên View viết trước.' },
    { q: '«Color.red» đặt một mình trong «body» thì chiếm bao nhiêu?', a: ['Không hiện, vì chưa có «.frame»', 'Hết chỗ được đề nghị', 'Một ô vuông nhỏ ở giữa'], c: 1, w: 'Màu không có kích thước riêng nên lấy hết những gì View cha đề nghị. Muốn nó nhỏ lại, bạn đề nghị một khung nhỏ bằng «.frame».' }]
},
{
  id: 'khung', name: 'Khung và vùng an toàn', sum: 'frame, overlay, background, và phần màn hình bị camera che mất.',
  steps: [
    { t: 'frame chỉ thêm một khung quanh View', s: 'frame', g: 'k', d: [`
Tên gọi «.frame» dễ làm bạn nghĩ nó đổi kích thước của View. Thật ra nó chỉ thêm một khung vô hình bao quanh rồi đặt View vào bên trong.

- «.frame(width: 200, height: 80)» tạo khung có kích thước cố định.
- «.frame(maxWidth: .infinity)» tạo khung giãn hết chỗ được cho.
- «alignment:» đặt View vào góc nào của khung.

! Vì vậy «Image("phim").frame(width: 100)» không thu nhỏ được tấm ảnh. Khung rộng 100, còn ảnh vẫn to và tràn ra ngoài. Ảnh phải có «.resizable()» thì mới chịu theo kích thước được đề nghị.`],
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
    { t: 'Đặt View lên trên hoặc ra phía sau', s: 'Đặt trên, đặt sau', g: 'm', d: [`
«.overlay» đặt một View **lên trên** View chính, còn «.background» đặt **ra phía sau**. Cả hai lấy đúng kích thước của View chính và không làm nó to ra.

~ Dán nhãn “Mới” lên áp phích thì tấm áp phích đâu có to thêm.`, ui`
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
Đây cũng là điểm khác với «ZStack». Khi có một **View chính** và một View phụ dán lên nó, bạn dùng «.overlay». Khi hai View ngang vai nhau, bạn dùng «ZStack», và khung sẽ to theo View lớn hơn.

Để có một nền bo góc, cách gọn nhất là «.background(màu, in: hình)», trong đó «.capsule» là hình viên thuốc.`] },
    { t: 'Giữ nội dung trong vùng an toàn', s: 'Safe area', g: 'v', d: [`
**Safe area** là phần màn hình không bị camera, góc bo hay thanh vuốt che mất. Khi có thanh điều hướng, thanh tab hay bàn phím hiện ra thì phần này nhỏ lại theo. SwiftUI tự giữ nội dung của bạn trong vùng đó.

Riêng phần nền thì nên tràn ra tận mép cho đẹp. Nếu nền chỉ là một màu, bạn viết «.background(.indigo)» là nó **tự tràn** rồi. Còn khi nền là một View, như hình chữ nhật trong ví dụ hay một tấm ảnh, bạn phải gắn «.ignoresSafeArea()» cho **riêng phần nền** đó.

! Thấy hở mép mà gắn «.ignoresSafeArea()» cho cả màn thì đúng là hết hở, nhưng tiêu đề lại chui xuống dưới camera. Lỗi này hay bị bỏ sót, vì xem Preview của một máy đời cũ thì trông vẫn ổn.`],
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
        .background { Rectangle().fill(.indigo.opacity(0.3)).ignoresSafeArea() }`, 'Nền phủ hết màn hình mà chữ vẫn nằm ở chỗ đọc được, đúng như ý bạn.'],
        ['Cả nội dung tràn', `VStack {
            Text("Rạp phim").font(.largeTitle)
            Spacer()
            Text("Đặt vé").font(.title)
        }
        .frame(maxWidth: .infinity, maxHeight: .infinity)
        .background(.indigo.opacity(0.3))
        .ignoresSafeArea()`, 'Chữ chui vào chỗ camera và thanh vuốt. Tránh cách này.']]) },
    { t: 'Đặt kích thước theo chỗ chứa', s: 'Theo chỗ chứa', g: 'm', d: [`
Bạn đừng ghi cứng 390 điểm chỉ vì đó là chiều rộng của một chiếc iPhone. Người dùng còn có iPad, và cửa sổ trên đó còn kéo to nhỏ được.

Từ iOS 17, «.containerRelativeFrame» tính kích thước theo **chỗ chứa gần nhất**, chẳng hạn màn hình hoặc một vùng cuộn:`, ui`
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
Ở đây bề ngang được chia làm 5 phần và mỗi áp phích chiếm 2, nên người dùng luôn thấy hai tấm rưỡi. Nửa tấm bị khuất ngầm nhắc họ là còn kéo tiếp được.

! Trên mạng có nhiều bài dùng «GeometryReader» cho việc này. Nó cũng cho biết kích thước, nhưng **chiếm hết chỗ được đề nghị** nên dễ làm hỏng bố cục xung quanh. Chương 15 có cách đo gọn hơn.`, apple('documentation/swiftui/layout-adjustments', 'Layout adjustments')] }],
  quiz: [
    { q: '«Text("A").frame(width: 200)» làm gì?', a: ['Phóng chữ to lên cho rộng đủ 200 điểm', 'Đặt chữ vào một khung rộng 200 điểm', 'Thêm lề 200 điểm ở hai bên chữ'], c: 1, w: 'Chữ vẫn giữ nguyên cỡ. Bạn tô nền sau «.frame» thì sẽ nhìn thấy cái khung đó.' },
    { q: 'Gắn nhãn “Mới” lên góc áp phích thì dùng gì?', a: ['«.overlay(alignment:)»', '«HStack(alignment: .top)»', '«.frame(alignment: .top)»'], c: 0, w: 'Nhãn bám theo áp phích mà không làm áp phích to ra.' },
    { q: 'Muốn nền phủ cả màn hình thì đặt «.ignoresSafeArea()» ở đâu?', a: ['Gắn vào riêng phần nền', 'Gắn vào cả màn hình', 'Gắn vào từng dòng chữ'], c: 0, w: 'Phần nội dung vẫn phải nằm trong vùng an toàn, nếu không sẽ bị camera che mất.' },
    { q: 'Hai nút nằm cạnh nhau trong một «HStack», và mỗi nút phải rộng đúng một nửa trên mọi máy. Bạn gắn gì vào nhãn của mỗi nút?', a: ['«.frame(width: 195)»', '«.frame(maxWidth: .infinity)»', '«.padding(.horizontal, 90)»'], c: 1, w: 'Khi hai View con cùng muốn giãn hết cỡ, «HStack» chia đều chỗ cho chúng. Còn ghi 195 thì chỉ đúng với một cỡ máy.' }]
},
{
  id: 'chu-anh', name: 'Chữ, ảnh và nút', sum: 'Cỡ chữ lớn theo ý người dùng, biểu tượng có sẵn, ảnh từ mạng, và nút bấm.',
  steps: [
    { t: 'Chọn cỡ chữ theo vai trò', s: 'Cỡ chữ', g: 'm', d: [`
Bạn nên dùng «.title», «.headline», «.body» thay vì ghi một con số cụ thể. Khi người dùng chỉnh cỡ chữ trong Cài đặt, những cỡ có tên này **tự lớn theo** (gọi là Dynamic Type), còn số ghi cứng thì đứng yên.`, ui({ crop: 'mid' })`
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
Hai dòng cuối cho thấy thêm hai khả năng của «Text»: hiểu Markdown đơn giản, và nhờ «format:» mà tự viết số, tiền, ngày theo vùng của người dùng. Riêng Markdown chỉ có tác dụng khi bạn viết chữ ngay trong code. Nếu đưa vào một biến «String», chẳng hạn chữ tải từ máy chủ về, thì hai dấu sao vẫn hiện nguyên.

! Bạn đừng tự ghép «"\\(price)đ"». Có nơi viết 90.000, có nơi lại viết 90,000, và «format:» luôn chọn đúng kiểu quen thuộc với người dùng. Vì vậy từ đây về sau, số tiền nào lấy từ dữ liệu thì trong khoá đều viết bằng «format:».`] },
    { t: 'Chỉnh độ đậm, số dòng và căn chữ', s: 'Dáng chữ', g: 'm', d: [`
Cỡ chữ mới chỉ quyết định chữ to hay nhỏ. Những phần còn lại có modifier riêng:

- «.bold()», «.italic()», «.fontWeight(.heavy)» đổi nét chữ.
- «.lineLimit(2)» cho chữ hiện nhiều nhất hai dòng, phần dư thành dấu “…”.
- «.minimumScaleFactor(0.8)» cho phép thu chữ còn 80% trước khi phải cắt.
- «.monospacedDigit()» làm mọi chữ số rộng bằng nhau, nên đồng hồ đếm giây không bị giật qua giật lại.
- «.textSelection(.enabled)» cho người dùng chép chữ ra, rất hợp với mã vé.

! «VStack(alignment: .center)» chỉ căn **khung** của các «Text» với nhau. Khi một «Text» dài thành nhiều dòng, muốn từng dòng nằm giữa thì bạn phải thêm «.multilineTextAlignment(.center)». Hai chuyện này hay bị nhầm là một.`],
      v: turns('Một đoạn giới thiệu dài', 'mid', x => ui`
struct ContentView: View {
    var body: some View {
        VStack(spacing: 8) {
            Text("Trạm Cuối")
                .font(.title)
                .fontWeight(.heavy)
            Text("Một chuyến tàu đêm, năm hành khách, và một toa không có trong sơ đồ.")${x}
        }
        .padding(40)
    }
}`, [
        ['Để mặc định', '', 'Khung chữ nằm giữa «VStack», nhưng các dòng bên trong vẫn thẳng mép trái.'],
        ['Căn giữa', '\n                .multilineTextAlignment(.center)', 'Giờ từng dòng mới nằm giữa.'],
        ['Một dòng', '\n                .lineLimit(1)', 'Hết một dòng thì phần còn lại bị cắt, thay bằng dấu “…”.'],
        ['Một dòng, thu nhỏ', '\n                .lineLimit(1)\n                .minimumScaleFactor(0.5)', 'Cũng một dòng, nhưng chữ tự nhỏ lại cho vừa nên không bị cắt. Nhỏ nhất là còn một nửa.']]) },
    { t: 'Dùng biểu tượng có sẵn với SF Symbols', s: 'Biểu tượng', g: 'm', d: [`
Nếu tự vẽ biểu tượng, bạn phải xuất ra đủ cỡ, đủ độ đậm, mà đặt cạnh chữ thì vẫn hay bị lệch. **SF Symbols** là hàng nghìn biểu tượng Apple làm sẵn, vẽ khớp với chữ. Bạn gọi chúng bằng tên và chỉnh y như chỉnh chữ, bằng «.font» và «.foregroundStyle».`, ui`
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
«Label» là chữ kèm biểu tượng. Nó tốt hơn tự ghép bằng «HStack», vì khi nằm trong menu hay thanh công cụ, hệ thống biết ẩn bớt chữ hoặc hình cho vừa.

Để tìm tên biểu tượng, bạn tải ứng dụng **SF Symbols** của Apple.`] },
    { t: 'Hiện ảnh trong dự án và ảnh từ mạng', s: 'Image', g: 'm', d: [`
Với ảnh trong dự án, bạn kéo nó vào **Assets** rồi viết «Image(.tenAnh)», với tên do Xcode đặt theo tên ảnh, gõ sai là trình biên dịch báo ngay. Trong code cũ bạn sẽ gặp «Image("ten-anh")», gõ sai tên thì tới lúc chạy mới thấy trống. Mặc định ảnh giữ kích thước gốc, muốn nó co giãn thì phải thêm «.resizable()».

Với ảnh từ mạng, bạn dùng «AsyncImage». Đường dẫn dưới đây không có ảnh thật nên bạn sẽ thấy trường hợp lỗi:`, ui`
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
Khi ảnh và khung không cùng tỉ lệ, bạn phải chọn một trong hai cách:

- «.scaledToFit()» cho thấy trọn tấm ảnh, có thể hở hai bên.
- «.scaledToFill()» phủ kín khung, còn phần thừa bạn cắt bằng «.clipShape».

~ Một áp phích dọc treo vào khung ngang thì hoặc thấy trọn tấm nhưng hở hai bên, hoặc phóng to cho kín khung rồi mất phần đầu và phần chân.

**Từ iOS 27**, «AsyncImage» giữ lại ảnh đã tải theo quy tắc của máy chủ. Ở các bản cũ hơn thì bạn đừng trông vào việc đó, vì một dòng cuộn đi rồi cuộn lại có thể phải tải ảnh thêm lần nữa.`] },
    { t: 'Tạo nút bấm và chọn kiểu nút', s: 'Button', g: 'm', d: [`
Một «Button» gồm **việc cần làm** và **nhãn**, còn kiểu dáng thì để «.buttonStyle» lo. Bạn đừng tự vẽ nền rồi gắn «.onTapGesture», vì như vậy nút không có hiệu ứng nhấn, và VoiceOver cũng không biết đó là nút.`, ui`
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
- «role: .destructive» báo đây là việc xoá, và hệ thống tự tô đỏ.
- «.disabled» làm nút mờ đi và không bấm được.
- «.controlSize» và «.tint» gắn vào nhóm thì mọi nút bên trong đổi theo.

Nói cách khác, bạn khai báo **ý nghĩa** của nút, còn **vẻ ngoài** thì hệ thống lo. Nhờ vậy khi sang iOS mới, sang iPad hay Mac, nút tự trông đúng kiểu ở đó.

! Khi cần một nút có dáng riêng, bạn đặt khung và nền **vào trong** phần nhãn, theo kiểu «Button { … } label: { Text("Đặt vé").padding().background(.orange) }». Nếu gắn chúng ra ngoài nút, nền trông vẫn to nhưng phải bấm trúng chữ mới ăn.`, apple('documentation/swiftui/asyncimage', 'AsyncImage', 'documentation/swiftui/view-styles', 'View styles')] }],
  quiz: [
    { q: 'Vì sao nên dùng «.font(.body)» thay vì «.font(.system(size: 17))»?', a: ['Chữ nét hơn trên màn hình nhiều điểm ảnh', 'Chữ lớn theo cỡ mà người dùng đã chọn', 'Chữ hiện ra nhanh hơn khi danh sách dài'], c: 1, w: 'Có rất nhiều người dùng để chữ to hơn mặc định.' },
    { q: 'Ảnh to tràn cả màn hình dù đã «.frame(width: 100)». Thiếu gì?', a: ['«.resizable()»', '«.scaledToFit()»', '«.fixedSize()»'], c: 0, w: 'Thiếu «.resizable()» thì ảnh giữ kích thước gốc, còn khung chỉ bao quanh nó. «.scaledToFit()» cũng chỉ có tác dụng khi ảnh đã co giãn được.' },
    { q: 'Gắn «.onTapGesture» lên «Text» để làm nút có gì dở?', a: ['Bấm vào chữ thì không có gì xảy ra', 'VoiceOver không biết đó là một nút', 'Chữ tự đổi sang màu xanh như đường link'], c: 1, w: 'Nó cũng không có hiệu ứng khi nhấn. Cả hai phần này «Button» đã lo sẵn cho bạn.' },
    { q: 'Người dùng chỉnh cỡ chữ lớn nhất, và nhãn “Còn 3 ghế” bị cắt. Nên sửa thế nào?', a: ['Đổi nhãn này sang một cỡ chữ cố định', 'Cho chữ xuống dòng, hoặc xếp dọc lại', 'Thu nhỏ mọi chữ khác để nhường chỗ cho nó'], c: 1, w: 'Người dùng chọn chữ lớn vì họ cần đọc được, nên bố cục phải nhường chỗ cho chữ chứ không phải ngược lại. Chương 15 có cách để màn hình tự đổi cách xếp khi thiếu chỗ.' }]
});
