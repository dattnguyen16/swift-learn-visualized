part('Nền tảng',
{
  id: 'bat-dau', name: 'Trước khi bắt đầu', sum: 'Năm khái niệm chính của khoá, những gì cần biết trước, và cách tạo dự án để chạy thử code.',
  steps: [
    { t: 'Năm khái niệm chính của Swift Concurrency', s: 'Năm khái niệm', g: 'k', d: [`
**Swift Concurrency** là phần có sẵn trong Swift, giúp bạn làm nhiều việc cùng lúc và để trình biên dịch bắt lỗi giúp. Cả khoá học xoay quanh năm khái niệm:

- **Task** là một việc, có thể tạm dừng để chờ.
- **Thread pool** là nhóm thread chạy các task.
- **Actor** giữ dữ liệu và mỗi lúc chỉ cho một task vào.
- **MainActor** là actor lo phần giao diện.
- **AsyncStream** đưa từng giá trị tới nơi đang chờ.

~ Trong một quán phở, đó là phiếu gọi món, nhóm đầu bếp, ô cửa chỉ vừa một người, nhân viên quầy và băng chuyền. Quán này sẽ theo bạn tới hết khoá.

Học xong, bạn viết được code tải nhiều dữ liệu cùng lúc mà giao diện không đơ, đọc được câu lỗi của Swift 6 để biết phải sửa ở đâu, và chuyển được một dự án cũ sang Swift 6.`] },
    { t: 'Bạn cần biết gì trước', s: 'Cần biết trước', g: 'q', d: [`
Khoá này dành cho người đã viết Swift cơ bản và muốn hiểu concurrency từ đầu. Bạn **không** cần biết GCD hay từng làm việc với thread.

<div class="wrap"><table class="stack"><thead><tr><th>Nên biết trước</th><th>Dùng ở</th><th>Đọc lại</th></tr></thead><tbody><tr><td>Closure, «@escaping»</td><td>Mọi chương</td><td><a href="https://docs.swift.org/swift-book/documentation/the-swift-programming-language/closures/">Closures</a></td></tr><tr><td>«throws», «try», «catch»</td><td>Từ chương 2</td><td><a href="https://docs.swift.org/swift-book/documentation/the-swift-programming-language/errorhandling/">Error Handling</a></td></tr><tr><td>Struct khác class thế nào</td><td>Chương 8 tới 11</td><td><a href="https://docs.swift.org/swift-book/documentation/the-swift-programming-language/classesandstructures/">Structures and Classes</a></td></tr><tr><td>Protocol, generic ở mức đọc hiểu</td><td>Từ chương 7</td><td><a href="https://docs.swift.org/swift-book/documentation/the-swift-programming-language/protocols/">Protocols</a>, <a href="https://docs.swift.org/swift-book/documentation/the-swift-programming-language/generics/">Generics</a></td></tr><tr><td>SwiftUI hoặc UIKit cơ bản</td><td>Chỉ chương 17</td><td>Chưa biết thì bỏ qua chương đó</td></tr></tbody></table></div>

Nếu chưa chắc, bạn thử năm câu ở phần mô phỏng. Sai câu nào thì đọc lại mục đó rồi quay lại đây.`],
      v: ['sorter', { title: 'Bạn đã sẵn sàng chưa?', ask: 'Chú thích ở dòng cuối đúng hay sai?', yes: 'Đúng', no: 'Sai', items: [
        { code: swift({ solo: 1, run: '0' })`
struct Cart { var items = 0 }
let a = Cart()
var b = a
b.items = 5
print(a.items)   // in ra 0`, yes: true, why: 'Struct được **sao chép** khi gán, nên sửa «b» không đụng tới «a».' },
        { code: swift({ solo: 1, run: '5' })`
final class Cart { var items = 0 }
let a = Cart()
let b = a
b.items = 5
print(a.items)   // in ra 0`, yes: false, why: 'Đoạn này in ra 5. Với class, «a» và «b» cùng trỏ tới **một** đối tượng. Bạn xem lại Structures and Classes.' },
        { code: swift({ solo: 1, run: '7' })`
struct Closed: Error {}
func openDoor() throws -> Int { throw Closed() }

let seats = (try? openDoor()) ?? 7
print(seats)     // in ra 7`, yes: true, why: '«try?» biến lỗi thành «nil», rồi «??» thay bằng 7. Nếu thấy lạ, bạn xem lại Error Handling.' },
        { code: swift({ solo: 1, run: '' })`
func keep(_ job: @escaping () -> Void) -> () -> Void {
    job
}

let saved = keep { print("Xong") }
// chữ Xong đã được in ra`, yes: false, why: 'Closure mới chỉ được **cất lại** chứ chưa ai gọi. Phải có «saved()» thì mới in. Bạn xem lại Closures.' },
        { code: swift({ solo: 1, run: 'trống' })`
func first<T>(_ items: [T], or other: T) -> T {
    items.first ?? other
}
print(first([], or: "trống"))   // in ra trống`, yes: true, why: '«T» là một kiểu bất kỳ, và ở đây Swift hiểu là «String». Nếu thấy lạ, bạn xem lại Generics.' }] }] },
    { t: 'Thread khác task thế nào', s: 'Thread, task', g: 'k', d: [`
Hai từ này có mặt ở mọi chương, nên ta phân biệt ngay từ đầu:

- **Thread** (luồng) là **người làm**, do hệ điều hành cấp. Mỗi lúc một thread chỉ làm được một việc, và thread tốn bộ nhớ nên số lượng có hạn.
- **Main thread** là thread đặc biệt của app, nơi duy nhất vẽ giao diện và nhận cú chạm. Khi nó bận thì app đơ.
- **Task** là **công việc** bất đồng bộ, do Swift quản lý. Task rất nhẹ nên bạn có thể tạo hàng nghìn cái.

Task không gắn với thread nào. Nó chạy một đoạn, tạm dừng để chờ, rồi có thể chạy tiếp trên một thread khác.

~ Thread là đầu bếp, task là phiếu gọi món, còn main thread là nhân viên đứng quầy, người duy nhất nói chuyện với khách. Quán chỉ có vài người mà nhận được rất nhiều phiếu, miễn là không ai đứng canh nồi.

Việc của bạn là viết ra các task. Còn xếp task nào vào thread nào là việc của **runtime**, phần của Swift chạy kèm trong app.`],
      v: ['kitchen', { title: 'Một task đi qua các thread', hint: 'Bấm Bước tiếp, rồi đổi tên gọi để thấy hai bên khớp nhau.', frames: [
        { q: [1, 2, 3], n: ['Ba task đang xếp hàng. Hai thread còn rảnh.', 'Ba phiếu mới vào. Hai đầu bếp còn rảnh.'] },
        { q: [3], a: 'Task 1', b: 'Task 2', n: ['Mỗi thread nhận một task. Task 3 phải đợi.', 'Mỗi đầu bếp nhận một phiếu. Phiếu 3 phải đợi.'] },
        { q: [], a: 'Task 3', b: 'Task 2', pot: 1, n: ['Task 1 phải chờ, nên nó **tạm dừng** và trả lại Thread 1. Thread 1 làm luôn Task 3.', 'Phiếu 1 phải chờ nước sôi. Đầu bếp 1 **dán phiếu lên nồi** rồi làm luôn phiếu 3.'] },
        { q: [], a: 'Task 3', b: 'Task 1', n: ['Task 2 xong. Task 1 hết phải chờ, và Thread 2 đang rảnh nên chạy tiếp nó. **Đổi thread giữa chừng là bình thường.**', 'Phiếu 2 xong. Nước vừa sôi, đầu bếp 2 đang rảnh nên làm tiếp phiếu 1. **Ai làm nốt cũng được.**'] },
        { q: [], main: 1, n: ['Xong hết. Chỉ main thread được cập nhật giao diện, nên kết quả đi qua nó.', 'Món xong. Chỉ nhân viên đứng quầy được đưa cho khách.'] }] }] },
    { t: 'Tạo dự án để chạy thử code', s: 'Dự án tập', g: 'm', d: [`
Chỉ đọc thì rất chóng quên, nên bạn hãy tạo một dự án tập. Trong Xcode, chọn **File → New → Project → macOS → Command Line Tool**, mở Build Settings rồi đặt ba dòng:

<div class="wrap"><table class="stack"><thead><tr><th>Thiết lập</th><th>Đặt thành</th><th>Để làm gì</th></tr></thead><tbody><tr><td>Swift Language Version</td><td>Swift 6</td><td>Bật đủ kiểm tra data race</td></tr><tr><td>Default Actor Isolation</td><td>nonisolated</td><td>Code không ghi gì thì không gắn với main thread</td></tr><tr><td>Approachable Concurrency</td><td>No</td><td>Giữ cách chạy gốc của Swift, để kết quả giống trong bài</td></tr></tbody></table></div>

Hai dòng cuối là đề tài của chương 12. Bây giờ bạn chỉ cần đặt đúng, rồi dán đoạn này vào «main.swift» và chạy để kiểm tra. Bạn chưa cần hiểu nó.`, swift({ title: 'Kiểm tra dự án tập', run: 'Swift Language Version: 6\nDefault Actor Isolation: nonisolated\nApproachable Concurrency: No', alt: 'In ra «MainActor» và «Yes», còn phiên bản thường là 5. Đó là lý do nên có một dự án tập riêng.' })`
func home(
    _ actor: isolated (any Actor)? = #isolation
) -> String {
    actor == nil ? "nonisolated" : "MainActor"
}
func plain() -> String { home() }   // không ghi gì cả

#if swift(>=6)
print("Swift Language Version: 6")
#else
print("Swift Language Version: 5")
#endif
print("Default Actor Isolation:", plain())
#if hasFeature(NonisolatedNonsendingByDefault)
print("Approachable Concurrency: Yes")
#else
print("Approachable Concurrency: No")
#endif`, `
Nếu không dùng Xcode, bạn mở Terminal và gõ «swiftc -swift-version 6 main.swift -o thu && ./thu». Khi chạy kiểu này, cả ba thiết lập trên đã đúng sẵn.

Cả khoá dùng ba ký hiệu:

- Nút **Sao chép** lấy đoạn code kèm những kiểu và hàm minh hoạ mà nó cần, như «Bowl» hay «heatBroth». Bạn dán vào «main.swift» là chạy được.
- Nhãn **Lỗi ở Swift 6** nghĩa là đoạn đó cố ý sai. Ở Swift 5, nó chỉ bị cảnh báo hoặc không báo gì.
- Nhãn **Trong app mới** cho biết đoạn đó sẽ khác thế nào trong dự án **app** tạo từ Xcode 26 trở đi. Ở đó Default Actor Isolation là «MainActor», nên code không ghi gì sẽ chạy trên main thread (chương 12).

Khi gặp một câu lỗi chưa hiểu, bạn cứ tra bảng câu lỗi ở chương 19, không cần đợi học tới đó.`] }],
  quiz: [
    { q: 'Câu nào đúng về thread và task?', a: ['Mỗi task giữ riêng một thread cho tới khi xong', 'Một thread lần lượt chạy được nhiều task', 'Task là tên mới của thread, có từ Swift 6'], c: 1, w: 'Task là công việc, còn thread là nơi chạy. Nhờ vậy app có hàng nghìn task mà chỉ cần vài thread.' },
    { q: 'App đứng hình khi bạn vuốt màn hình. Thread nào đang bận?', a: ['Main thread', 'Một thread bất kỳ trong pool', 'Tất cả các thread'], c: 0, w: 'Chỉ main thread vẽ giao diện và nhận cú chạm, nên khi nó bận việc khác thì màn hình đứng yên.' },
    { q: 'Bạn dán một đoạn có nhãn “Lỗi ở Swift 6” mà nó vẫn biên dịch được. Bạn nên xem lại gì trước?', a: ['Swift Language Version của dự án', 'Phiên bản macOS đang cài trên máy', 'Dòng «import Foundation» ở đầu tệp'], c: 0, w: 'Ở Swift 5, phần lớn lỗi concurrency chỉ là cảnh báo hoặc không hiện. Bạn chạy lại đoạn kiểm tra ở bước 4.' }]
},
{
  id: 'vi-sao', name: 'Vì sao cần concurrency', sum: 'Chờ đợi, làm xen kẽ và làm song song khác nhau thế nào.',
  steps: [
    { t: 'App dành phần lớn thời gian để chờ', s: 'Chờ đợi', g: 'v', d: [`
Một app điển hình dành phần lớn thời gian để **chờ**, chẳng hạn chờ mạng, chờ đọc file hay chờ database. Trong lúc chờ, CPU gần như không làm gì.

Main thread là nơi vẽ giao diện và nhận cú chạm. Nếu nó phải đứng chờ một request 2 giây thì màn hình đơ đúng 2 giây.

~ Một đầu bếp bật bếp hâm nước dùng rồi đứng nhìn nồi suốt 4 phút, khách vào không ai tiếp. Lãng phí nằm ở lúc đứng nhìn, không phải ở lúc nấu.

**Concurrency** là cách tổ chức chương trình để nhiều việc cùng tiến triển, nhờ đó thời gian chờ của việc này được dùng cho việc khác.`],
      v: ['timeline', { title: 'Nấu một tô phở với một đầu bếp', hint: 'So sánh hai cách, bấm Chạy lại hoặc kéo thanh trượt.', modes: [
        { name: 'Đứng chờ từng việc', lanes: [{ n: 'Đầu bếp', segs: [[0, 4, 'Đứng canh nước dùng', 'block'], [4, 3, 'Đứng canh bánh phở', 'block'], [7, 2, 'Thái thịt', 'run']] }], note: 'Làm tuần tự và bị chặn thì mất 4 + 3 + 2 = **9 giây**.' },
        { name: 'Vừa chờ vừa làm', lanes: [{ n: 'Đầu bếp', segs: [[0, 0.3, '', 'run'], [0.3, 0.3, '', 'run'], [0.6, 2, 'Thái thịt', 'run'], [4, 0.4, '', 'run']] }, { n: 'Nồi nước', segs: [[0.3, 3.7, 'Tự sôi', 'wait']] }, { n: 'Nồi bánh', segs: [[0.6, 3, 'Tự chín', 'wait']] }], note: 'Vẫn một đầu bếp mà chỉ mất khoảng **4,4 giây**, vì hai nồi tự sôi trong lúc đầu bếp thái thịt.' }] }] },
    { t: 'Concurrency khác parallelism thế nào', s: 'Song song', g: 'k', d: [`
- **Concurrency (đồng thời)** là nhiều việc cùng đang dang dở. Một thread cũng làm được, bằng cách chuyển qua lại.
- **Parallelism (song song)** là nhiều việc chạy đúng cùng một lúc, nên cần nhiều nhân CPU.

Concurrency là cách **thiết kế**, còn parallelism là cách **thực thi**. Với Swift, bạn mô tả việc nào độc lập với việc nào, còn runtime quyết định có chạy song song hay không, tuỳ số nhân đang rảnh.

~ Một đầu bếp lo ba nồi là đồng thời. Ba đầu bếp, mỗi người thái một đĩa thịt, là song song.

Những việc **chờ I/O** được lợi từ concurrency. Còn những việc **nặng CPU** (giải nén, xử lý ảnh) chỉ nhanh hơn khi có parallelism.`],
      v: ['timeline', { title: 'Hai việc nặng CPU, mỗi việc 4 giây', modes: [
        { name: 'Tuần tự', lanes: [{ n: 'Nhân 1', segs: [[0, 4, 'Việc A', 'run'], [4, 4, 'Việc B', 'other']] }], note: 'Xong A mới tới B nên mất **8 giây**.' },
        { name: 'Đồng thời, 1 nhân', lanes: [{ n: 'Nhân 1', segs: [[0, 1, 'A', 'run'], [1, 1, 'B', 'other'], [2, 1, 'A', 'run'], [3, 1, 'B', 'other'], [4, 1, 'A', 'run'], [5, 1, 'B', 'other'], [6, 1, 'A', 'run'], [7, 1, 'B', 'other']] }], note: 'Cả hai cùng tiến triển nhưng tổng vẫn **8 giây**, vì CPU không có lúc nào rảnh để tận dụng.' },
        { name: 'Song song, 2 nhân', lanes: [{ n: 'Nhân 1', segs: [[0, 4, 'Việc A', 'run']] }, { n: 'Nhân 2', segs: [[0, 4, 'Việc B', 'other']] }], note: 'Hai nhân làm cùng lúc nên chỉ mất **4 giây**.' }] }] },
    { t: 'Callback và GCD dễ sai ở đâu', s: 'Callback, GCD', g: 'v', d: [`
Trước Swift 5.5, ta báo kết quả bằng **completion handler** (một closure được gọi khi xong) và dùng **GCD** để chuyển việc sang thread khác. Bạn đưa closure vào một «DispatchQueue», rồi hệ thống chạy nó trên một thread nào đó. Cách này chạy được, nhưng trình biên dịch không giúp gì khi bạn sai.`, swift({ title: 'Kiểu cũ: có một lỗi ẩn', go: 'makeBowl { print($0) }' })`
func makeBowl(
    completion: @escaping (Result<Bowl, Error>) -> Void
) {
    startBroth { result in
        switch result {
        case .failure:
            // quên gọi completion: màn hình xoay mãi
            return
        case .success(let broth):
            startNoodles { noodles in
                let bowl = Bowl(broth: broth, noodles: noodles)
                completion(.success(bowl))
            }
        }
    }
}`, `
- Bạn quên gọi «completion» ở một nhánh thì trình biên dịch vẫn im lặng.
- Code lồng dần sang phải, và không dùng được «try», «for», «defer» một cách tự nhiên.
- Muốn huỷ giữa chừng thì gần như phải tự làm từ đầu.
- Hai queue cùng sửa một biến là data race (chương 8), mà lỗi này chỉ lộ ra lúc chạy.

Swift Concurrency giải quyết cả bốn điểm này ngay trong ngôn ngữ.`, swift({ title: 'Kiểu mới', go: 'print(try await makeBowl())' })`
func makeBowl() async throws -> Bowl {
    let broth = try await heatBroth()
    let noodles = try await boilNoodles()
    return Bowl(broth: broth, noodles: noodles)
}`] }],
  quiz: [
    { q: 'App đang chờ 5 request mạng. Có cần 5 thread để chờ không?', a: ['Có, mỗi request phải giữ một thread tới khi xong', 'Không, chờ I/O không cần thread nào đứng đợi', 'Có, nếu muốn cả 5 request chạy cùng lúc'], c: 1, w: 'Hệ điều hành theo dõi socket và báo khi có dữ liệu. Chỉ khi có việc để tính thì mới cần tới thread.' },
    { q: 'Nén 4 video trên máy nhiều nhân. Điều gì làm tổng thời gian giảm rõ nhất?', a: ['Parallelism', 'Chỉ cần concurrency trên một thread', 'Thêm nhiều «await»'], c: 0, w: 'Nén video dùng hết CPU, không có thời gian chờ để tận dụng, nên phải chạy trên nhiều nhân.' },
    { q: 'Điện thoại chỉ có 2 nhân, mà tải 10 ảnh cùng lúc vẫn nhanh hơn hẳn tải lần lượt. Điều gì làm nó nhanh hơn?', a: ['Hệ điều hành tự bật thêm nhân khi có nhiều việc', 'Mười lượt chờ server diễn ra cùng lúc', 'Mỗi nhân tải được 5 ảnh trong cùng một lúc'], c: 1, w: 'Tải một ảnh gần như toàn là chờ, mà chờ thì không cần nhân CPU nào. Còn nén 10 video trên máy đó thì chỉ nhanh lên được khoảng hai lần, vì chỉ có 2 nhân để tính.' }]
},
{
  id: 'async-await', name: 'async và await', sum: 'Hàm có thể tạm dừng, và vì sao tạm dừng khác với chặn.',
  steps: [
    { t: 'Viết hàm async và gọi bằng await', s: 'Hàm async', g: 'c', d: [`
«async» trong khai báo cho biết hàm này **có thể tạm dừng** giữa chừng rồi chạy tiếp.

Còn «await» ở nơi gọi đánh dấu một **điểm tạm dừng** (suspension point). Hàm có thể dừng lại ở đó, nên khi chạy tới dòng sau thì dữ liệu xung quanh có thể đã đổi.`, swift({ go: 'print(try await servePho())' })`
func servePho() async throws -> Bowl {
    // mỗi await: có thể tạm dừng ở đây
    let broth = try await heatBroth()
    // chỉ bắt đầu khi đã có broth
    let noodles = try await boilNoodles()
    return Bowl(broth: broth, noodles: noodles)
}`, `
- Thứ tự luôn là «try await», còn trong khai báo là «async throws».
- Hàm «async» chỉ gọi được từ một ngữ cảnh «async». Muốn bắt đầu từ code đồng bộ thì dùng «Task» (chương 6).
- Hai «await» liên tiếp chạy **tuần tự**. Bản thân «await» không làm code nhanh hơn.

! «await» không có nghĩa là “chạy ở background”. Nó chỉ nói “tôi chờ kết quả, và có thể nhường chỗ trong lúc chờ”.`],
      v: ['trace', { title: 'Theo dõi một hàm async', hint: 'Bấm Bước tiếp để xem thread làm gì ở mỗi dòng.', code: swift({ go: 'try await servePho()' })`
func servePho() async throws {
    print("Nhận đơn")
    let broth = try await heatBroth()
    print("Có nước dùng")
    let noodles = try await boilNoodles()
    print("Xong:", broth, noodles)
}`, frames: [
        { l: [2], s: { 'servePho': 'đang chạy', 'Thread 1': 'chạy servePho' }, o: 'Nhận đơn', n: 'Hàm bắt đầu như mọi hàm khác, đồng bộ cho tới điểm tạm dừng đầu tiên.' },
        { l: [3], s: { 'servePho': 'tạm dừng', 'Thread 1': 'rảnh, làm việc khác' }, n: 'Khi gặp «await», trạng thái của hàm được cất đi và thread được **trả lại** cho runtime.' },
        { l: [3, 4], s: { 'servePho': 'đang chạy', 'Thread 1': 'đang bận việc khác', 'Thread 2': 'chạy servePho', 'broth': 'có giá trị' }, o: 'Có nước dùng', n: 'Khi có kết quả, hàm chạy tiếp. Hàm này không gắn với nơi chạy cố định nào, nên có thể tỉnh dậy trên **một thread khác**.' },
        { l: [5], s: { 'servePho': 'tạm dừng', 'Thread 1': 'đang bận việc khác', 'Thread 2': 'rảnh', 'broth': 'có giá trị' }, n: 'Hàm lại tạm dừng. «broth» vẫn được giữ nguyên, bạn không phải tự lưu gì.' },
        { l: [6], s: { 'servePho': 'xong', 'Thread 1': 'chạy servePho', 'broth': 'có giá trị', 'noodles': 'có giá trị' }, o: 'Xong: Broth() Noodles()', n: 'Hàm chạy tới hết. Từ ngoài nhìn vào, code vẫn tuần tự như bạn viết.' }] }] },
    { t: 'Tạm dừng task khác với chặn thread', s: 'Không chặn', g: 'k', d: [`
Đây là ý quan trọng nhất của cả khoá học.

<div class="wrap"><table class="stack"><thead><tr><th>Điểm so sánh</th><th>Chặn thread</th><th>Tạm dừng task</th></tr></thead><tbody><tr><td>Ví dụ</td><td>«Thread.sleep», «semaphore.wait()»</td><td>«Task.sleep», «await fetch()»</td></tr><tr><td>Thread lúc chờ</td><td>Bị giữ, không làm được gì</td><td>Được trả lại, chạy task khác</td></tr><tr><td>Trên main thread</td><td>Giao diện đơ</td><td>Giao diện vẫn mượt</td></tr></tbody></table></div>

~ Chặn là khi đầu bếp đứng ôm nồi. Tạm dừng là khi đầu bếp dán giấy nhớ “khi sôi thì cho bánh vào” lên nồi rồi đi làm món khác. Ai rảnh cũng có thể đọc giấy và làm tiếp.

Tờ giấy nhớ đó gọi là **continuation**, gồm phần còn lại của hàm cùng những biến cục bộ còn cần tới. Nó nằm ở vùng nhớ riêng của task chứ không nằm trên stack (vùng nhớ tạm) của thread, nhờ vậy thread nào rảnh cũng cầm lên làm tiếp được.`, swift({ bad: "unavailable from asynchronous contexts", title: 'Chặn thread' })`
func waitBadly() async {
    Thread.sleep(forTimeInterval: 2)
}`, swift({ title: 'Tạm dừng task', go: 'try await waitWell()\nprint("Xong, không chặn thread nào")' })`
func waitWell() async throws {
    try await Task.sleep(for: .seconds(2))
}`],
      v: ['timeline', { title: 'Main thread khi tải ảnh 3 giây', modes: [
        { name: 'Tạm dừng', lanes: [{ n: 'Main thread', segs: [[0, 0.5, 'Gọi', 'run'], [0.6, 2.8, 'Vẽ khung hình, nhận chạm', 'other'], [3.5, 0.7, 'Hiện ảnh', 'run']] }, { n: 'loadImage()', segs: [[0.5, 3, 'Tạm dừng ở await', 'wait']] }], note: 'Hàm dừng nhưng main thread **không dừng**. Người dùng vẫn cuộn được.' },
        { name: 'Chặn', lanes: [{ n: 'Main thread', segs: [[0, 0.5, 'Gọi', 'run'], [0.5, 3, 'Đứng im, app đơ', 'block'], [3.5, 0.7, 'Hiện ảnh', 'run']] }], note: 'Mọi cú chạm trong 3 giây đều phải đợi. Nếu đơ quá lâu, hệ điều hành có thể tắt app.' }] }] },
    { t: 'Bắt lỗi trong hàm async', s: 'Bắt lỗi', g: 'm', d: [`
Với callback, quên báo lỗi ở một nhánh là màn hình xoay mãi. Hàm «async throws» thì bắt buộc mỗi nhánh phải trả về hoặc ném lỗi, thiếu nhánh nào là không biên dịch được. Lỗi hiện ra ngay ở dòng «try await», và bạn bắt nó bằng «do» và «catch» như với hàm thường:`, swift({ go: 'print(await loadMenu().map { $0.name })' })`
func loadMenu() async -> [Dish] {
    do {
        let (data, _) = try await URLSession.shared
            .data(from: menuURL)
        return try JSONDecoder()
            .decode([Dish].self, from: data)
    } catch is URLError {
        return cachedMenu   // mất mạng: dùng bản lưu
    } catch {
        return []           // dữ liệu sai định dạng
    }
}`, `
- Các nhánh «catch» được thử lần lượt từ trên xuống, nên nhánh cụ thể đứng trước và nhánh bắt mọi lỗi đứng cuối.
- Hàm này đã tự xử lý hết lỗi nên khai báo chỉ còn «async», và nơi gọi viết «await loadMenu()», khỏi cần «try».

! Đừng bắt mọi lỗi rồi trả về mảng rỗng. Người dùng thấy “quán chưa có món nào”, còn bạn thì không biết server đang hỏng. Chỉ tự xử lý lỗi nào bạn có cách bù, còn lại nên ném tiếp cho nơi gọi.`] },
    { t: 'Thuộc tính, init và defer có await', s: 'Thuộc tính, defer', g: 'm', d: [`
Không chỉ hàm, thuộc tính chỉ đọc và «init» cũng tạm dừng được:`, swift({ go: 'let shop = try await Restaurant(id: 1)\nprint(shop.menu.map { $0.name })\nprint(await shop.isOpen ? "Đang mở" : "Đã đóng")', run: '["Phở bò"]\nĐang mở' })`
struct Restaurant {
    let menu: [Dish]
    init(id: Int) async throws {
        menu = try await api.menu(of: id)
    }
    var isOpen: Bool {
        get async { await askIfOpen() }
    }
}`, `
Mỗi lần đọc thuộc tính «async» là một lần chạy lại cả đoạn «get», nên việc tốn kém như tải menu thì nên viết thành hàm, để người gọi thấy rõ mình đang bắt đầu một việc dài.

Từ Swift 6.4, «defer» cũng chứa được «await». Trước đó, muốn dọn dẹp bằng một hàm async thì phải gọi nó ở từng lối ra, và rất dễ sót một lối.`, swift({ min: 6.4, go: '_ = try await cookOne(Gate())', run: 'Mở bếp\nNấu xong\nTắt bếp' })`
actor Gate {
    func open() { print("Mở bếp") }
    func close() { print("Tắt bếp") }
}

func cookOne(_ gate: Gate) async throws -> Bowl {
    await gate.open()
    defer { await gate.close() }
    let broth = try await heatBroth()
    let noodles = try await boilNoodles()
    print("Nấu xong")
    return Bowl(broth: broth, noodles: noodles)
}`],
      v: ['tabs', { title: 'Lối ra nào cũng đi qua defer', tabs: [
        { name: 'Nấu xong', s: { nấu: 'xong', ra: 'trả về' }, o: 'Mở bếp\nNấu xong\nTắt bếp', n: 'Hàm chạy hết rồi mới tới «defer». «close()» xong hẳn thì hàm mới trả về.' },
        { name: 'Nước dùng hỏng', s: { nấu: 'lỗi', ra: 'ném lỗi' }, o: 'Mở bếp\nTắt bếp', n: 'Dòng «heatBroth()» ném lỗi nên hàm thoát sớm. «defer» vẫn chạy, bếp vẫn được tắt, rồi lỗi mới ra tới nơi gọi.' }] }] }],
  quiz: [
    { q: 'Trong «let a = await f(); let b = await g()», «f» mất 2 giây còn «g» mất 3 giây. Tổng cộng mất bao lâu?', a: ['3 giây', '5 giây', 'Tuỳ số nhân CPU'], c: 1, w: 'Hai «await» liên tiếp chạy tuần tự. Muốn chạy cùng lúc thì phải dùng «async let» hoặc TaskGroup.' },
    { q: 'Khi hàm tạm dừng ở «await», thread đang chạy nó sẽ…', a: ['Ngủ tới khi có kết quả', 'Kiểm tra liên tục xem đã xong chưa', 'Được trả lại để chạy việc khác'], c: 2, w: 'Người tạm dừng là task, còn thread thì không phải đứng chờ.' },
    { q: 'Sau «await», một hàm async không gắn với nơi chạy cố định nào sẽ chạy tiếp ở đâu?', a: ['Luôn đúng thread đã chạy nó trước đó', 'Bất kỳ thread nào trong pool', 'Luôn là main thread'], c: 1, w: 'Vì vậy đừng giữ lock hay dựa vào dữ liệu gắn với thread qua một «await».' },
    { q: 'Một hàm async chỉ có vòng lặp tính toán, bên trong không có «await» nào. Nó nhả thread ra lúc nào?', a: ['Sau mỗi vòng lặp, vì hàm đã khai báo async', 'Khi hệ điều hành thấy có việc gấp hơn', 'Chỉ khi tính xong'], c: 2, w: 'Chữ async chỉ cho phép hàm tạm dừng, còn dừng ở đâu là do «await». Vì vậy thêm async vào một hàm nặng rồi gọi trên main thread thì app vẫn đơ.' }]
},
{
  id: 'thread-pool', name: 'Task chạy trên thread nào', sum: 'Vài thread chạy được hàng nghìn task, miễn là không ai chặn chúng.',
  steps: [
    { t: 'Vài thread chạy hàng nghìn task', s: 'Thread pool', g: 'c', d: [`
Swift không tạo thread mới cho mỗi task. Nó dùng một **cooperative thread pool** với số thread xấp xỉ **số nhân CPU**, và hàng nghìn task chia nhau số thread đó.

- Task rất nhẹ, chỉ là một ít bộ nhớ chứ không phải một thread với stack riêng.
- Chuyển giữa hai task chỉ tốn gần bằng một lời gọi hàm, rẻ hơn nhiều so với context switch của hệ điều hành (cất cả thread này để nạp thread khác).
- Với GCD, chặn nhiều block có thể sinh ra hàng chục thread (thread explosion). Ở đây chuyện đó không xảy ra.
- Main thread đứng riêng, không thuộc pool này. Chỉ code gắn với «@MainActor» mới chạy trên đó (chương 10).

~ Quán có 3 đầu bếp cố định và cả xấp phiếu gọi món. Không ai thuê thêm đầu bếp mỗi khi có phiếu mới.

! Pool chỉ hoạt động tốt khi mọi task đều **không chặn thread**. Bạn bật chế độ “chặn” ở mô phỏng sẽ thấy chỉ 3 task đứng chờ cũng làm cả quán tê liệt.`],
      v: ['pool', { title: '3 thread phục vụ 8 task', hint: 'Mỗi task chạy 2 nhịp, chờ 5 nhịp, rồi chạy tiếp 1 nhịp.' }] },
    { t: 'Những lệnh không được gọi trong code async', s: 'Đừng chặn', g: 'v', d: [`
Trong code async, bạn **không được**:

- Dùng «DispatchSemaphore.wait()» hay «DispatchGroup.wait()» (của GCD, đứng đợi tới khi có thread khác báo) để đợi một task khác. Nếu task đó cần chính thread bạn đang giữ thì hai bên đợi nhau mãi, gọi là **deadlock**.
- Gọi «Thread.sleep», đọc file đồng bộ rất lớn hay gọi mạng đồng bộ.
- Giữ «NSLock» qua một «await».

Bạn vẫn được dùng lock, miễn là giữ trong thời gian **rất ngắn** và nhả trước mọi «await» (xem «Mutex» ở chương 11).

Một đoạn tính toán dài mà không có «await» sẽ chiếm thread tới khi xong, nên bạn hãy chủ động nhường:`, swift({ go: 'print(await countWords(in: ["phở bò tái", "trà đá"]), "từ")' })`
func countWords(in pages: [String]) async -> Int {
    var total = 0
    for (i, page) in pages.enumerated() {
        total += page.split(separator: " ").count
        if i.isMultiple(of: 100) {
            await Task.yield()   // nhường task khác
        }
    }
    return total
}`, `
Nếu buộc phải gọi API chặn (thư viện C, driver cũ), hãy để nó chạy trên một «DispatchQueue» riêng rồi nối về bằng continuation (chương 14).`] }],
  quiz: [
    { q: 'Máy 8 nhân, app tạo 1000 task tải ảnh. Pool chung có khoảng bao nhiêu thread?', a: ['Khoảng 1000', 'Khoảng 8', 'Chỉ 1'], c: 1, w: 'Số thread phụ thuộc vào số nhân, không phụ thuộc vào số task.' },
    { q: 'Vì sao «semaphore.wait()» trong hàm async nguy hiểm?', a: ['Nó tạo thêm một thread mới mỗi lần «wait», làm tốn bộ nhớ', 'Nó giữ luôn thread mà task gọi «signal» đang cần', 'Nó chỉ hoạt động đúng khi được gọi trên main thread'], c: 1, w: 'Nếu mọi thread đều đang «wait» thì không còn thread nào để chạy task sẽ gọi «signal», và app bị deadlock.' },
    { q: 'Bốn hàm async cùng đếm chữ trong hàng nghìn tệp đã nạp sẵn, không có «await» nào bên trong. Trong lúc đó ảnh tải xong mà mãi không hiện. Sửa nhanh nhất thế nào?', a: ['Thêm «await Task.yield()» sau mỗi vài chục tệp', 'Gọi «Thread.sleep» để CPU nghỉ giữa chừng', 'Đổi bốn hàm đó thành hàm thường'], c: 0, w: 'Bốn hàm giữ gần hết thread của pool nên task khác không chen vào được. «Task.yield()» tạo điểm dừng để runtime xen việc khác vào. «Thread.sleep» thì ngược lại, vẫn giữ thread mà chẳng làm gì.' }]
});
