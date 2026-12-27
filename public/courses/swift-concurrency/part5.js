part('Thực chiến',
{
  id: 'migration', name: 'Lên Swift 6 và viết test', sum: 'Chuyển dự án cũ sang Swift 6 từng module một, rồi viết test cho code async.',
  steps: [
    { t: 'Bật Swift 6 cho từng module', s: 'Lộ trình', g: 'm', d: [`
Bật thẳng Swift 6 cho một app đang chạy thì có khi ra vài trăm lỗi, và phải sửa hết mới biên dịch lại được. Bạn không cần đi đường đó, vì **trình biên dịch** Swift 6 và **language mode** Swift 6 là hai chuyện khác nhau. Bạn dùng trình biên dịch mới nhất ở mode 5, rồi bật kiểm tra dần:

- **Bước 1.** Cập nhật Xcode, giữ language mode 5.
- **Bước 2.** Đặt Strict Concurrency Checking = Complete. Vi phạm sẽ hiện ra dưới dạng **cảnh báo**.
- **Bước 3.** Dọn từ module lá (ít phụ thuộc nhất) lên. Với app, bật Default Actor Isolation = MainActor trước sẽ bớt rất nhiều cảnh báo.
- **Bước 4.** Module nào sạch thì chuyển sang mode 6 để khoá lại, từ đó cảnh báo thành lỗi.

Các module ở mode khác nhau vẫn làm việc được với nhau.

~ Sửa quán thì sửa từng gian, vừa sửa vừa bán. Đập hết một lượt thì không biết bao giờ mới mở cửa lại.

! Bật Approachable Concurrency cho code cũ có thể làm màn hình đơ. Trước đây hàm «nonisolated async» rời khỏi main thread, còn giờ nó chạy ngay trên actor của nơi gọi (chương 12), nên hàm nào nặng thì phải ghi thêm «@concurrent». Với package, lệnh «swift package migrate --to-feature NonisolatedNonsendingByDefault» tự ghi thêm chữ đó giúp bạn.`],
      v: ['trace', { title: 'Lộ trình một app 4 module', code: swift({ raw: 1, skip: 'sơ đồ' })`
// Models      chỉ có kiểu dữ liệu
// Networking  dùng Models
// Features    dùng cả hai ở trên
// App         ghép tất cả lại`, frames: [
        { l: [1, 2, 3, 4], s: { Models: 'mode 5', Networking: 'mode 5', Features: 'mode 5', App: 'mode 5' }, n: 'Bạn dùng trình biên dịch mới với mode cũ, nên app vẫn chạy như trước.' },
        { l: [1], s: { Models: 'mode 6', Networking: 'mode 5', Features: 'mode 5', App: 'mode 5' }, n: 'Models chủ yếu là struct, nên thêm «Sendable» cho kiểu «public» là gần xong.' },
        { l: [2], s: { Models: 'mode 6', Networking: 'mode 6', Features: 'mode 5', App: 'mode 5' }, n: 'Ở Networking, cache chuyển thành actor, còn callback được bọc bằng continuation.' },
        { l: [3], s: { Models: 'mode 6', Networking: 'mode 6', Features: 'MainActor mặc định', App: 'mode 5' }, n: 'Ở Features, bạn bật MainActor mặc định trước thì phần lớn cảnh báo biến mất.' },
        { l: [3, 4], s: { Models: 'mode 6', Networking: 'mode 6', Features: 'mode 6', App: 'mode 6' }, n: 'Phần còn lại lên mode 6. Từ đây, data race mới bị chặn ngay khi biên dịch.' }] }] },
    { t: 'Sửa ba lỗi hay gặp nhất', s: 'Ba lỗi', g: 'v', d: [`
**1. Biến toàn cục hoặc «static var».** Đoạn code nào cũng sửa được nó, từ mọi thread:`, swift({ bad: 'not concurrency-safe', title: 'Biến toàn cục thay đổi được', alt: 'Không báo lỗi, vì «currency» tự thuộc MainActor. Lỗi chỉ hiện ở nơi khác gọi vào.' })`
struct Settings {
    static var currency = "VND"
}`, swift({ title: 'Chọn một trong ba', go: 'print(FixedSettings.currency, UISettings.currency, await SharedSettings.shared.currency)' })`
// không cần đổi
struct FixedSettings {
    static let currency = "VND"
}

// chỉ giao diện dùng
@MainActor struct UISettings {
    static var currency = "VND"
}

// nhiều nơi cùng sửa
actor SharedSettings {
    static let shared = SharedSettings()
    var currency = "VND"
}`, `
**2. “Sending … risks causing data races”.** Bạn gửi đi một đối tượng rồi vẫn dùng tiếp (chương 11). Hãy cho kiểu đó thành struct, hoặc giữ cả hai bên trong cùng một actor.

**3. Delegate cũ không có «@MainActor».** Lớp của bạn thuộc MainActor, còn protocol thì không nói gì về nơi gọi. Nếu tài liệu của thư viện ghi rõ là luôn gọi trên main thread, bạn viết:`, swift({ title: 'Khi chắc chắn đang ở main thread', go: 'let screen = PlayerScreen()\nscreen.didFinish()\nprint(screen.title)' })`
protocol PlayerDelegate: AnyObject {   // thư viện cũ
    func didFinish()
}

@MainActor
final class PlayerScreen: PlayerDelegate {
    var title = "Đang phát"

    // bị gọi sai thread thì crash ngay tại đây
    nonisolated func didFinish() {
        MainActor.assumeIsolated { title = "Hết bài" }
    }
}`, `
Viết «@preconcurrency PlayerDelegate» thì được đúng như vậy mà ngắn hơn. Chương 13 có đủ bốn cách khớp protocol.`] },
    { t: 'Biên dịch sạch vẫn có thể crash', s: 'Crash lúc chạy', g: 'v', d: [`
Trình biên dịch chỉ nhìn thấy code của bạn. Thư viện cũ (Objective-C, hoặc Swift ở mode 5) không ghi closure sẽ được gọi từ thread nào, nên nó đành **cho qua**.

Bù lại, Swift 6 kiểm tra lúc chạy. Nếu một closure thuộc MainActor bị gọi từ thread khác, **app dừng ngay** thay vì để data race lọt qua.

Để sửa, bạn ghi «@Sendable» để closure không thuộc MainActor nữa, rồi tự quay về bằng «Task»:`, swift({ title: 'Cách sửa', go: 'let screen = PlayerScreen()\nscreen.listen(to: OldPlayer())\ntry await Task.sleep(for: .milliseconds(100))\nprint(screen.title)' })`
@MainActor
final class PlayerScreen {
    var title = "Đang phát"

    func listen(to player: OldPlayer) {
        player.onFinish { @Sendable in
            Task { @MainActor in
                self.title = "Hết bài"
            }
        }
    }
}`, `
! Vì vậy, sau khi lên mode 6 bạn hãy **chạy thử** kỹ mọi luồng có dùng SDK cũ như âm thanh, bluetooth, bản đồ, thanh toán. Chỉ nhìn vào việc không có lỗi biên dịch là chưa đủ.`],
      v: ['trace', { title: 'Từ dòng code sạch tới crash', code: swift({ skip: 'chỉ crash khi OldPlayer nằm trong thư viện mode 5' })`
@MainActor
final class PlayerScreen {
    var title = "Đang phát"

    func listen(to player: OldPlayer) {
        player.onFinish {
            self.title = "Hết bài"
        }
    }
}`, frames: [
        { l: [1, 6, 7], s: { closure: 'thuộc MainActor', 'Trình biên dịch': 'cho qua', App: 'đang chạy' }, n: 'Closure viết trong lớp «@MainActor» nên nó cũng thuộc MainActor. Trình biên dịch không báo lỗi nào.' },
        { l: [6], s: { closure: 'thư viện đang giữ', 'Trình biên dịch': 'cho qua', App: 'đang chạy' }, n: 'Thư viện chỉ thấy một «() -> Void». Lời dặn “chỉ gọi trên main thread” đã rơi mất.' },
        { l: [6], s: { closure: 'bị gọi từ thread nền', 'Trình biên dịch': 'cho qua', App: 'đang chạy' }, n: 'Khi hết bài, thư viện gọi closure ngay trên thread đang phát nhạc của nó.' },
        { l: [7], s: { closure: 'bị gọi từ thread nền', 'Trình biên dịch': 'cho qua', App: 'crash' }, n: 'Swift 6 kiểm tra ngay khi vào closure và thấy đây không phải main thread. **App dừng tại chỗ.**' }] }] },
    { t: 'Viết test cho code async', s: 'Viết test', g: 'm', d: [`
Hàm test có thể là «async», nên bạn «await» code cần thử như ở mọi nơi khác. Dưới đây là hai test viết bằng Swift Testing. Test đầu cho 50 task cùng giành 10 phần ăn, test sau kiểm tra callback được gọi đúng ba lần:`, swift({ run: '✔ Test pantryNeverGoesNegative() passed.\n✔ Test reportsProgress() passed.\n✔ Test run with 2 tests in 0 suites passed.' })`
import Testing

@Test func pantryNeverGoesNegative() async {
    let pantry = Pantry()   // có 10 phần
    let served = await withTaskGroup { group in
        for _ in 0..<50 {
            group.addTask { await pantry.take() }
        }
        var count = 0
        for await ok in group where ok { count += 1 }
        return count
    }
    #expect(served == 10)
}

// callback phải được gọi đúng 3 lần
@Test func reportsProgress() async {
    await confirmation(expectedCount: 3) { tick in
        await runSteps(3) { tick() }
    }
}`, `
- **Đừng** dùng «Task.sleep» để “chờ cho chắc”, vì test sẽ chậm và lúc đỗ lúc trượt. Bạn hãy «await» đúng việc mình cần.
- Hàm có tạo «Task { }» bên trong rất khó test. Bạn để hàm là «async», và chỉ tạo «Task» ở lớp giao diện ngoài cùng.
- «confirmation» chỉ đếm những lần gọi tới **trước khi** closure của nó kết thúc. Callback nào tới muộn hơn thì bạn bọc bằng continuation (chương 14) rồi «await».
- Các test chạy song song với nhau, nên mỗi test phải tự tạo đối tượng của mình, đừng dùng chung một biến «static».
- Bật **Thread Sanitizer** cho phần còn dùng C, Objective-C hoặc «@unchecked».`] },
    { t: 'Test thời gian mà không phải chờ thật', s: 'Đồng hồ giả', g: 'm', d: [`
Món để ở quầy quá 15 phút thì máy của quán nhắc nhân viên gọi khách. Nếu test phải đợi đủ 15 phút thì chẳng ai chạy test nữa, còn rút xuống 1 giây thì lại không biết con số thật có đúng không.

Cách làm là để «Pickup» **nhận đồng hồ từ bên ngoài** thay vì gọi thẳng «Task.sleep». App dùng đồng hồ thật, còn test đưa vào đồng hồ giả:`, swift({ run: '✔ Test remindsAfter15Minutes() passed.\n✔ Test run with 1 test in 0 suites passed.' })`
import Testing

struct Pickup {
    var clock: any Clock<Duration> = ContinuousClock()

    func remind(_ order: Order) async throws -> String {
        try await clock.sleep(for: .seconds(900))
        return "Gọi khách của đơn \(order.id)"
    }
}

@Test func remindsAfter15Minutes() async throws {
    let clock = FakeClock()
    let pickup = Pickup(clock: clock)

    let text = try await pickup.remind(Order(id: 7))

    #expect(text == "Gọi khách của đơn 7")
    #expect(clock.now.offset == .seconds(900))
}`, `
Test xong gần như tức thì mà vẫn biết hàm đã hẹn đúng 900 giây. Đồng hồ giả chỉ dài chừng này, viết một lần rồi dùng cho mọi test:`, swift({ title: 'Đồng hồ giả', run: 'Kim đã chạy: 900.0 seconds', go: 'let clock = FakeClock()\ntry await clock.sleep(for: .seconds(900))\nprint("Kim đã chạy:", clock.now.offset)' })`
import Synchronization

final class FakeClock: Clock {
    struct Instant: InstantProtocol {
        var offset = Duration.zero

        func advanced(by step: Duration) -> Self {
            Self(offset: offset + step)
        }
        func duration(to other: Self) -> Duration {
            other.offset - offset
        }
        static func < (a: Self, b: Self) -> Bool {
            a.offset < b.offset
        }
    }

    private let time = Mutex(Instant())
    var now: Instant { time.withLock { $0 } }
    var minimumResolution: Duration { .zero }

    // vặn kim tới giờ hẹn rồi trả về ngay
    func sleep(until deadline: Instant,
               tolerance: Duration?) async throws {
        try Task.checkCancellation()
        time.withLock { $0 = max($0, deadline) }
    }
}`, `
~ Muốn biết chuông hẹn giờ của nồi nước dùng có kêu không, chẳng ai ngồi đợi đủ sáu tiếng. Vặn kim tới giờ là nghe chuông ngay.

! Đồng hồ giả chỉ lo phần thời gian. Hai task chạy cùng lúc thì thứ tự vẫn không cố định, nên test đừng dựa vào thứ tự đó. Khi cần vặn kim từng nấc, bạn có thể dùng «TestClock» trong gói **swift-clocks**.`],
      v: ['timeline', { title: 'Cùng một test, hai đồng hồ', unit: 'phút', modes: [
        { name: 'Đồng hồ giả', lanes: [{ n: 'remind()', segs: [[0, 1, 'Vặn kim', 'run']] }, { n: 'Test', segs: [[0, 1, '', 'wait'], [1, 1, 'So kết quả', 'other']] }], note: '«sleep» ghi lại giờ hẹn rồi trả về luôn, nên test xong trong chưa tới một phần nghìn giây. Hình vẽ kéo dài ra cho dễ nhìn.' },
        { name: 'Đồng hồ thật', lanes: [{ n: 'remind()', segs: [[0, 15, 'Ngủ 15 phút', 'wait'], [15, 1, '', 'run']] }, { n: 'Test', segs: [[0, 16, 'Đợi theo', 'wait'], [16, 1, '', 'other']] }], note: 'Test đúng nhưng mất **15 phút**. Có thêm mười test như vậy thì không ai muốn chạy nữa.' }], keys: { run: 'Hàm đang chạy', other: 'So kết quả' } }] }],
  quiz: [
    { q: 'Dùng trình biên dịch Swift 6 có buộc phải sửa hết lỗi concurrency ngay không?', a: ['Có, trình biên dịch mới luôn báo lỗi', 'Không, vẫn chọn được language mode 5', 'Có, trừ các module viết bằng Objective-C'], c: 1, w: 'Chỉ language mode 6 mới biến cảnh báo thành lỗi, và bạn chọn được mode cho từng module.' },
    { q: 'Nên bắt đầu chuyển từ module nào?', a: ['Module App ở trên cùng', 'Module ít phụ thuộc nhất', 'Module có nhiều cảnh báo nhất'], c: 1, w: 'Khi kiểu dữ liệu ở đáy đã «Sendable», các tầng trên bớt lỗi theo.' },
    { q: 'App đã lên mode 6 và biên dịch sạch lỗi. Mở màn hình nghe nhạc, tới lúc hết bài thì crash. Vì sao?', a: ['Thư viện cũ gọi closure của MainActor từ thread khác', 'Thư viện viết ở mode 5 không chạy được trong app mode 6', 'Closure thiếu «[weak self]»'], c: 0, w: 'Thư viện cũ không ghi closure sẽ bị gọi ở đâu nên trình biên dịch cho qua, tới lúc chạy Swift mới phát hiện. Bạn sửa bằng «@Sendable» và «Task { @MainActor in }».' },
    { q: 'Một test chờ «Task.sleep» 1 giây rồi mới so kết quả. Máy bạn luôn đạt, máy build chung thì lúc đạt lúc hỏng. Sửa thế nào?', a: ['Tăng thời gian chờ lên 5 giây cho chắc', 'Cho hàm thành async rồi «await» nó trong test', 'Cho test tự chạy lại ba lần khi hỏng'], c: 1, w: 'Máy chậm thì chờ bao nhiêu giây cũng có lúc thiếu. Khi «await» đúng việc cần chờ, test chạy tiếp ngay lúc việc đó xong.' }]
},
{
  id: 'doc-loi', name: 'Đọc lỗi và debug', sum: 'Đọc một câu lỗi dài, tìm nguyên nhân app treo, và đọc một bản crash.',
  steps: [
    { t: 'Đọc một câu lỗi bằng ba câu hỏi', s: 'Ba câu hỏi', g: 'c', d: [`
Câu lỗi concurrency nào cũng dài, nhưng luôn kể cùng một chuyện. Bạn chỉ cần tìm ra ba điều:

- **Cái gì** bị chặn? Đó là tên biến hay hàm nằm trong dấu nháy.
- Nó **thuộc vùng nào**: MainActor, một actor khác, hay không thuộc actor nào?
- **Ai chạm vào**, từ đâu?

<div class="wrap"><table class="stack half"><thead><tr><th>Trong câu lỗi</th><th>Nghĩa là</th></tr></thead><tbody>
<tr><td>«main actor-isolated»</td><td>Thuộc MainActor</td></tr>
<tr><td>«actor-isolated»</td><td>Thuộc một actor bạn viết</td></tr>
<tr><td>«nonisolated context»</td><td>Nơi không thuộc actor nào, có thể ở bất kỳ thread nào</td></tr>
<tr><td>«synchronous … context»</td><td>Hàm không «async», nên không có chỗ để «await»</td></tr>
<tr><td>«'@Sendable' closure»</td><td>Closure có thể bị gọi ở thread khác</td></tr>
<tr><td>«sending 'x'»</td><td>«x» đang được đưa sang vùng khác</td></tr>
<tr><td>«non-Sendable type»</td><td>Kiểu không an toàn khi hai vùng cùng giữ</td></tr>
</tbody></table></div>

~ Quản lý nhắc: “Sổ này của quầy thu ngân, sao phụ bếp lại viết vào?” Câu đó có cuốn sổ, có chủ của nó và có người chạm vào. Đủ ba điều là biết phải nói với ai.`],
      v: ['errors', { title: 'Tập đọc năm câu lỗi thật', items: [
        { msg: [['main actor-isolated', 1], [' '], ["property 'title'", 0], [' can not be mutated '], ['from a nonisolated context', 2]],
          thing: 'title', own: ['main', 'MainActor'], from: 'Ngoài mọi actor',
          say: ['Thuộc tính tên «title».', 'Của **MainActor**.', 'Code không thuộc actor nào.'],
          read: 'Hàm nằm ngoài MainActor mà lại sửa «title» của MainActor.',
          fix: { join: 1, n: 'Ghi «@MainActor» cho hàm đang viết. Khi hai bên vào chung một vùng thì hết lỗi.' } },
        { msg: [['call to '], ['main actor-isolated', 1], [' '], ["instance method 'show()'", 0], [' '], ['in a synchronous nonisolated context', 2]],
          thing: 'show()', own: ['main', 'MainActor'], from: 'Hàm không async',
          say: ['Lời gọi hàm «show()».', 'Của **MainActor**.', '«synchronous»: hàm này không «async».'],
          read: 'Muốn vào MainActor thì phải chờ, mà hàm đồng bộ không có chỗ để chờ.',
          fix: { wait: 1, n: 'Cho hàm đang viết thành «async» rồi «await show()». Còn nếu hàm chỉ phục vụ giao diện thì ghi «@MainActor» cho nó.' } },
        { msg: [['sending '], ["'cart'", 0], [' '], ["to actor-isolated instance method 'check'", 1], [' risks causing data races between actor-isolated and '], ['local nonisolated uses', 2]],
          ask: [0, 'Nó được **gửi đi đâu**?', 'Ai **vẫn còn dùng** nó?'], thing: 'cart', own: ['actor', 'actor Cashier'], from: 'Nơi gửi',
          say: ['Đối tượng «cart».', 'Vào hàm «check» của một actor.', '«local … uses» là những dòng bên dưới, ngay ở nơi vừa gửi.'],
          read: 'Một đối tượng, hai bên cùng giữ: actor đang đọc mà nơi gửi vẫn sửa được.',
          fix: { copy: 1, n: 'Đổi «Cart» thành struct để mỗi bên có một bản riêng, hoặc đừng dùng «cart» nữa sau khi gửi.' } },
        { msg: [['capture of '], ["'self'", 0], [' '], ["with non-Sendable type 'Model'", 1], [' '], ["in a '@Sendable' closure", 2]],
          ask: [0, '**Vì sao** nó không được đi theo?', 'Nó đang bị đem **đi đâu**?'], thing: 'self', own: ['none', 'Không của ai'], from: 'Thread khác',
          say: ['«self», chính đối tượng đang chạy hàm.', '«Model» không Sendable: hai thread cùng dùng thì không ai bảo vệ nó.', 'Vào một closure có thể chạy ở thread khác.'],
          read: 'Closure sang thread khác mà cầm theo một đối tượng không được bảo vệ.',
          fix: { own: ['main', 'MainActor'], wait: 1, n: 'Ghi «@MainActor» cho «Model» để nó có chủ, rồi trong closure mở «Task { await … }» để gọi vào.' } },
        { msg: [["static property 'currency'", 0], [' is not concurrency-safe because it is '], ['nonisolated', 1], [' '], ['global shared mutable state', 2]],
          thing: 'currency', own: ['none', 'Không của ai'], from: 'Mọi thread',
          say: ['Biến «static» tên «currency».', '«nonisolated»: không vùng nào giữ nó.', '«global shared mutable»: đâu cũng thấy, ai cũng sửa được.'],
          read: 'Biến toàn cục không có chủ, hai thread cùng sửa là thành data race.',
          fix: { lock: 1, n: 'Nếu biến không bao giờ đổi thì dùng «let». Nếu cần đổi thì ghi «@MainActor», hoặc bọc trong «Mutex».' } }] }] },
    { t: 'Bảng tra các câu lỗi hay gặp', s: 'Bảng tra lỗi', g: 't', d: [`
Khi đã biết ai chạm vào cái gì, bạn tra bảng này để biết nên sửa theo hướng nào:

<div class="wrap"><table class="stack half"><thead><tr><th>Câu lỗi có đoạn</th><th>Hướng sửa</th></tr></thead><tbody>
<tr><td>«not marked with 'await'»</td><td>Thêm «await» (chương 2)</td></tr>
<tr><td>«called from outside of the actor»</td><td>Cũng thêm «await», để chờ tới lượt (chương 9)</td></tr>
<tr><td>«can not be mutated from…»</td><td>Viết một hàm bên trong actor để sửa, rồi «await» hàm đó (chương 9)</td></tr>
<tr><td>«in a synchronous nonisolated context»</td><td>Thêm «async» hoặc «@MainActor» cho hàm đang viết (chương 10)</td></tr>
<tr><td>«does not support concurrency»</td><td>Cho hàm thành «async», hoặc mở một «Task» (chương 6)</td></tr>
<tr><td>«sending 'x' risks causing data races»</td><td>Đừng dùng lại «x», hoặc đổi sang struct (chương 11)</td></tr>
<tr><td>«passing closure as a 'sending' parameter»</td><td>Closure đang sửa chung một biến với bên ngoài. Hãy trả kết quả ra thay vì ghi thẳng vào biến đó (chương 5), hoặc ghi «@MainActor» cho lớp chứa nó (chương 10)</td></tr>
<tr><td>«reference to captured var»</td><td>Chép sang một «let» trước khi tạo task, hoặc ghi «[count]» ở đầu closure (chương 17)</td></tr>
<tr><td>«result can not be returned from actor-isolated»</td><td>Trả về struct thay vì đối tượng của actor, hoặc làm luôn việc đó bên trong actor (chương 11)</td></tr>
<tr><td>«of 'Sendable'-conforming class … is mutable»</td><td>Đổi «var» thành «let», hoặc cất dữ liệu trong «Mutex» (chương 11)</td></tr>
<tr><td>«with non-Sendable type … '@Sendable' closure»</td><td>Đưa kiểu đó vào actor, hoặc chỉ bắt phần Sendable: «{ [id] in … }» (chương 11)</td></tr>
<tr><td>«crosses into main actor-isolated code»</td><td>Chọn một trong bốn cách khớp protocol (chương 13)</td></tr>
<tr><td>«conformance … cannot be used in nonisolated context»</td><td>Đem việc đó về đúng actor, hoặc cho kiểu dữ liệu thành «nonisolated» (chương 13)</td></tr>
<tr><td>«from nonisolated deinit»</td><td>«isolated deinit» (chương 13)</td></tr>
<tr><td>«global shared mutable state»</td><td>«let», «@MainActor» hoặc «Mutex» (chương 18)</td></tr>
<tr><td>«unstructured throwing task … is not used»</td><td>Lỗi ném ra trong task đang bị bỏ rơi. Bắt lỗi ngay trong đó (chương 6)</td></tr>
<tr><td>«unavailable from asynchronous contexts»</td><td>Hàm này chặn thread. Đổi «lock()» thành «withLock», «wait()» thành «await» (chương 3)</td></tr>
</tbody></table></div>

- **Bạn sửa từ trên xuống, xong lại biên dịch.** Lỗi «sending» chỉ hiện ra khi các lỗi khác trong file đã hết, nên đang ba lỗi mà sửa xong lại thấy một lỗi mới là chuyện thường.
- Bản Swift mới in thêm mã ở cuối câu, ví dụ «[#MutableGlobalVariable]». Tìm mã đó trên docs.swift.org sẽ có trang giải thích kèm ví dụ.
- Nút Fix của Xcode chỉ làm cho **hết lỗi**. Bạn hãy dừng lại đọc kỹ nếu nó đề nghị «nonisolated(unsafe)», «@unchecked Sendable» hay «@preconcurrency».`],
      v: ['sorter', { title: 'Thêm await là xong?', ask: 'Chỉ cần thêm chữ await vào chỗ gọi thì đoạn này có hết lỗi không?', yes: 'Xong', no: 'Chưa xong', items: [
        { code: swift({ bad: 'from outside of' })`
actor Shop { func open() {} }

func start(_ shop: Shop) async {
    shop.open()
}`, yes: true, why: 'Nơi gọi đã «async», chỉ thiếu «await» để chờ tới lượt trong actor.' },
        { code: swift({ bad: "'stock' can not be mutated" })`
actor Shop { var stock = 10 }

func sell(_ shop: Shop) async {
    shop.stock -= 1
}`, yes: false, why: 'Từ bên ngoài, bạn chỉ **đọc** được bằng «await» chứ không ghi được. Phải thêm một hàm «sell()» vào trong actor.' },
        { code: swift({ bad: ['accessed from outside of', "not marked with 'await'"] })`
actor Shop { var stock = 10 }

func report(_ shop: Shop) async {
    print(shop.stock)
}`, yes: true, why: 'Đọc thuộc tính của actor từ bên ngoài thì «await shop.stock» là đủ.' },
        { code: swift({ bad: 'in a synchronous nonisolated context' })`
@MainActor func show() {}

nonisolated func done() {
    show()
}`, yes: false, why: '«done()» không «async» nên không viết «await» trong đó được. Bạn cho nó thành «async», hoặc ghi «@MainActor».' },
        { code: swift({ bad: "sending 'cart' risks", alt: '«Cart» tự thuộc MainActor nên không lỗi.' })`
class Cart { var items: [String] = [] }
actor Till { func check(_ cart: Cart) {} }

func pay(_ till: Till) async {
    let cart = Cart()
    await till.check(cart)
    cart.items.append("Trà")
}`, yes: false, why: 'Chỗ này đã có «await» rồi. Lỗi là «cart» vẫn được dùng sau khi gửi đi, nên bạn bỏ dòng cuối hoặc đổi «Cart» thành struct. (Trong app mới, «Cart» tự thuộc MainActor nên không có lỗi này.)' }] }] },
    { t: 'Tìm nguyên nhân app treo hoặc chậm', s: 'App treo', g: 'm', d: [`
Lỗi biên dịch còn có chữ để đọc, còn app treo thì phải khoanh vùng trước. Bạn trả lời vài câu trong mô phỏng rồi mới mở công cụ. Khi viết code, nên đặt tên cho task để sau này còn nhận ra nó:`, swift({ min: 6.2, run: 'Đang chạy: Mở quán', go: 'await job.value' })`
// Tên này hiện ra trong Instruments và LLDB
let job = Task(name: "Mở quán") {
    await openShop()
}

@MainActor func openShop() async {
    // bản debug: sai chỗ là dừng ngay tại đây
    MainActor.assertIsolated()
    print("Đang chạy:", Task.name ?? "không tên")
}`, `
Khi app dừng ở breakpoint hoặc sau khi bấm Pause, bạn gõ vào ô lệnh của Xcode (hai lệnh đầu cần Xcode 26):

<div class="wrap"><table class="stack half"><thead><tr><th>Lệnh LLDB</th><th>Cho biết</th></tr></thead><tbody>
<tr><td>«language swift task info»</td><td>Task đang chạy: tên, độ ưu tiên, các task con</td></tr>
<tr><td>«language swift task backtrace job»</td><td>Task trong biến «job» đang chờ ở hàm nào, kể cả khi nó không nằm trên thread nào</td></tr>
<tr><td>«thread backtrace all»</td><td>Mỗi thread đang đứng ở đâu, hợp để tìm deadlock</td></tr>
</tbody></table></div>

- **Instruments**, mẫu Swift Concurrency, cho thấy bao nhiêu task đang chạy, đang chờ, và hàng chờ trước mỗi actor. Từ Xcode 27, các task cùng tên được gom lại một nhóm, và có thêm mục Swift Executors để xem pool với main thread đang bận việc gì.
- Bạn cũng nên chạy thử với biến môi trường «LIBDISPATCH_COOPERATIVE_POOL_STRICT=1». Pool chỉ còn một thread, nên chỗ nào chặn thread sẽ lộ ra ngay.

~ Khách kêu chờ lâu thì phải xem chậm ở khâu nào, vì bếp tắc, phiếu thất lạc hay một người ôm hết việc thì mỗi trường hợp xử lý một kiểu.`],
      v: ['decide', { title: 'Khoanh vùng nguyên nhân', nodes: {
        start: { q: 'Giao diện còn cuộn và bấm được không?', y: 'wait', n: 'stuck' },
        stuck: { q: 'Đợi vài giây thì app có tự chạy lại không?', y: 'heavy', n: 'dead' },
        heavy: { r: 'Việc nặng nằm trên MainActor', d: 'Bạn mở Instruments xem hàm nào chiếm main thread, rồi đưa nó ra ngoài bằng «@concurrent» (chương 12).' },
        dead: { r: 'Main thread bị chặn', d: 'Bạn bấm Pause rồi xem Thread 1 đứng ở đâu. Thường là «semaphore.wait()» hoặc «DispatchQueue.main.sync», và bạn đổi sang «await» (chương 3).' },
        wait: { q: 'Có task nào chờ mãi không xong không?', y: 'leak', n: 'slow' },
        leak: { q: 'Console có dòng “leaked its continuation” không?', y: 'cont', n: 'loop' },
        cont: { r: 'Continuation bị quên', d: 'Có một nhánh không gọi «resume» (chương 14).' },
        loop: { q: 'Task đó có đang đứng ở một vòng for await không?', y: 'stream', n: 'ask' },
        stream: { r: 'Stream không kết thúc', d: 'Nguồn chưa gọi «finish()», hoặc chưa ai huỷ task (chương 15).' },
        ask: { r: 'Hỏi thẳng task đó', d: 'Bạn đặt breakpoint ở nơi thấy được biến «job», rồi gõ «language swift task backtrace job» để xem nó chờ ở hàm nào.' },
        slow: { q: 'Có phải các việc chạy lần lượt trong khi đáng ra phải cùng lúc không?', y: 'serial', n: 'pool' },
        serial: { r: 'Đang xếp hàng', d: 'Nếu các «await» nối đuôi nhau thì đổi sang «async let» hoặc task group (chương 4, 5). Nếu mọi việc đều qua một actor thì tách bớt việc ra khỏi actor.' },
        pool: { r: 'Thread pool bị chiếm hết', d: 'Bạn tìm code chặn thread như «Thread.sleep», khoá giữ lâu, đọc file lớn (chương 3).' } } }] },
    { t: 'Đọc một bản crash', s: 'Đọc crash', g: 'v', d: [`
Bạn đọc từ trên xuống. Mấy dòng đầu là của hệ thống, cho biết **vì sao** app dừng. Dòng đầu tiên là **hàm bạn viết** mới là nơi cần mở ra xem, còn dòng ngay dưới nó cho biết ai đã gọi.

<div class="wrap"><table class="stack half"><thead><tr><th>Thấy dòng</th><th>Nghĩa là</th></tr></thead><tbody>
<tr><td>«_dispatch_assert_queue_fail»</td><td>Code của MainActor bị chạy ở thread khác. Ghi «@Sendable» cho closure (chương 18), hoặc bỏ «assumeIsolated»</td></tr>
<tr><td>«Incorrect actor executor assumption»</td><td>«assumeIsolated» của một actor bị gọi từ bên ngoài. Đổi sang «await»</td></tr>
<tr><td>«CONTINUATION MISUSE … more than once»</td><td>Gọi «resume» hai lần (chương 14)</td></tr>
<tr><td>«EXC_BAD_ACCESS», mỗi lần một chỗ</td><td>Hay gặp nhất là data race trong phần code chưa lên Swift 6. Bật Thread Sanitizer</td></tr>
<tr><td>«0x8BADF00D»</td><td>Main thread đứng quá lâu nên hệ thống tắt app (bước 3)</td></tr>
</tbody></table></div>

**Thread Sanitizer** nằm ở Edit Scheme, Run, Diagnostics. Nó chạy được trên máy Mac và Simulator, không chạy trên iPhone thật. Nó cũng chỉ bắt được race xảy ra đúng trong lần chạy đó, nên không báo gì chưa chắc đã sạch.`],
      v: ['trace', { title: 'Nhật ký crash, đã lược bớt', code: swift({ log: 1, skip: 'nhật ký crash' })`
Thread 4 name:  Dispatch queue:
    com.apple.root.default-qos
Thread 4 Crashed:
0 libdispatch _dispatch_assert_queue_fail
1 libdispatch dispatch_assert_queue
2 libswift_Concurrency
              swift_task_isCurrentExec…
3 QuanPho     closure #1 in
              PlayerScreen.listen(to:)
4 OldPlayer   OldPlayer.finish()`, frames: [
        { l: [1, 2, 3], s: { at: '' }, n: 'Bạn xem tên hàng đợi trước. Nó không phải «com.apple.main-thread», vậy đoạn này đang chạy ở **thread nền**.' },
        { l: [4, 5], s: { at: '01' }, n: 'Hai dòng trên cùng cho thấy có ai đó hỏi “đang ở đúng hàng đợi không?”, và câu trả lời là không. App dừng tại đây.' },
        { l: [6, 7], s: { at: '2' }, n: 'Người hỏi là Swift. Trước khi vào một closure của MainActor, nó kiểm tra xem có đang ở main thread không.' },
        { l: [8, 9], s: { at: '3' }, n: 'Dòng đầu tiên là **code của bạn**: closure trong «listen(to:)». Nó nằm trong một lớp «@MainActor» nên được hiểu là thuộc MainActor.' },
        { l: [10], s: { at: '4' }, n: 'Dòng ngay dưới là **ai đã gọi**: thư viện cũ, từ thread nền của nó. Ghi «@Sendable» cho closure rồi mở «Task { @MainActor in … }» bên trong, như chương 18.' }] }] }],
  quiz: [
    { q: 'Lỗi “sending cart risks causing data races” muốn nói gì?', a: ['«cart» phải được khai báo bằng «let» thay vì «var»', '«cart» đã gửi sang vùng khác mà nơi gửi vẫn dùng', 'Lời gọi hàm gửi «cart» còn thiếu chữ «await»'], c: 1, w: 'Bạn bỏ chỗ dùng lại phía sau, hoặc đổi «Cart» thành struct để mỗi bên có một bản.' },
    { q: 'Màn hình vẫn cuộn mượt nhưng vòng xoay không bao giờ tắt. Console có dòng “leaked its continuation”. Nguyên nhân là gì?', a: ['Main thread đang bị chặn', 'Một nhánh quên gọi «resume»', 'Thread pool đã hết thread'], c: 1, w: 'Nếu main thread bị chặn thì đã không cuộn được. Ở đây task đang chờ một lần «resume» không bao giờ tới.' },
    { q: 'Bạn mở một bản crash dài. Dòng nào chỉ ra chỗ cần mở ra xem?', a: ['Dòng số 0 ở trên cùng của bản crash', 'Dòng đầu tiên là hàm bạn viết', 'Dòng cuối cùng, nơi chương trình bắt đầu'], c: 1, w: 'Các dòng phía trên là của hệ thống, cho biết vì sao app dừng. Dòng ngay dưới cho biết ai đã gọi.' }]
},
{
  id: 'loi-thuong-gap', name: 'Lỗi thường gặp', sum: 'Những lỗi vẫn biên dịch được mà chạy thì sai, và cách nhận ra khi đọc code.',
  steps: [
    { t: 'Tìm lỗi trong code vẫn biên dịch được', s: 'Tìm lỗi', g: 'q', d: [`
Phần lớn những lỗi này **biên dịch được**, nên trình biên dịch không cứu bạn. Điều cần xem là code có làm đúng ý người viết không.

~ Món vẫn ra đúng, nhưng đốt gấp ba gas. Lúc quán vắng chẳng ai để ý, tới giờ cao điểm mới lộ.

Bạn có thể dùng danh sách này để soát lại code của mình:

- Có «await» trong vòng «for» khi các lượt độc lập với nhau. Hãy dùng TaskGroup.
- Có «Task { }» trong hàm vốn đã «async». Thường thì nên «await» trực tiếp.
- Task giữ «self» và lặp vô hạn, nên đối tượng không bao giờ được giải phóng.
- Bắt mọi lỗi rồi hiện thông báo, kể cả khi bị huỷ.
- Dùng «Task.detached» ở khắp nơi để hết đơ, thay vì tách đúng phần nặng.
- Kiểm tra trong actor, «await», rồi mới ghi.
- Gọi actor cho từng phần tử trong vòng lặp, thay vì đưa cả mảng vào một lần.
- Mỗi sự kiện mở một «Task» rồi mong chúng chạy đúng thứ tự.
- Dùng actor cho mọi kiểu dữ liệu, trong khi mỗi actor là thêm một lần chờ và một điểm reentrancy.
- Ghi «@unchecked Sendable» chỉ để trình biên dịch thôi báo lỗi.`],
      v: ['sorter', { title: 'Đoạn này ổn hay có vấn đề?', ask: 'Bạn nghĩ xem người viết mong gì, và điều gì thực sự xảy ra.', yes: 'Ổn', no: 'Có vấn đề', items: [
        { code: 'for url in urls {\n    images.append(try await fetchImage(url))\n}', yes: false, why: 'Code chạy đúng nhưng **tuần tự**, nên 20 ảnh, mỗi ảnh 1 giây, mất 20 giây. Các ảnh độc lập thì dùng TaskGroup.' },
        { code: 'func save() async {\n    Task { try await api.upload(order) }\n}', yes: false, why: 'Lỗi upload biến mất, lệnh huỷ không tới được, và «save()» trả về trước khi lưu xong. Bạn bỏ «Task» rồi «await» thẳng.' },
        { code: 'Task { [weak self] in\n    for await place in tracker.places {\n        guard let self else { return }\n        self.show(place)\n    }\n}', yes: true, why: '«guard let self» đặt **bên trong** vòng lặp nên «self» chỉ được giữ trong từng lượt. Nếu đặt trước vòng lặp thì lại giữ mãi.' },
        { code: 'lock.lock()\nlet data = try await fetchImage(url)\nlock.unlock()', yes: false, why: 'Giữ lock qua «await» có thể khiến nó được nhả ở thread khác hoặc deadlock, và nếu ném lỗi thì không bao giờ nhả. Swift 6 báo lỗi «NSLock.lock()» trong hàm async.' },
        { code: 'async let a = fetchImage(u1)\nasync let b = fetchImage(u2)\nlet both = try await (a, b)', yes: true, why: 'Hai việc độc lập chạy cùng lúc và chỉ chờ một lần, đúng cách nên làm.' },
        { code: 'actor Cache {\n    func get(_ u: URL) async throws -> Data {\n        if let d = store[u] { return d }\n        let d = try await fetchImage(u)\n        store[u] = d\n        return d\n    }\n}', yes: false, why: 'Đây là reentrancy. Hai lời gọi cùng URL đều thấy cache trống và tải **hai lần**. Chương 21 sửa bằng cách lưu lại task đang chạy.' },
        { code: '// lines có 20.000 dòng\nfor line in lines {\n    await log.add(line)\n}', yes: false, why: 'Mỗi lượt là một lần xin vào actor «log», mà có tới 20.000 lượt. Viết một hàm nhận cả mảng rồi gọi một lần thì nhanh hơn hàng trăm lần (chương 9).' },
        { code: 'func load() async throws {\n    isLoading = true\n    defer { isLoading = false }\n    dishes = try await api.menu(of: 1)\n}', yes: true, why: '«defer» chạy ở mọi lối ra, kể cả khi lỗi hay bị huỷ, nên vòng xoay lúc nào cũng tắt.' },
        { code: 'func textChanged(_ text: String) {\n    Task { await draft.save(text) }\n}', yes: false, why: 'Gõ nhanh thì bản lưu trước có thể chạy sau và **đè lên** bản mới. Bạn bỏ từng bản vào một «AsyncStream» để một task lưu lần lượt (chương 15).' }] }] }],
  quiz: [
    { q: 'Cách nào tốt nhất để hàm «save()» async báo lỗi cho nơi gọi?', a: ['Bọc trong «Task { }» rồi in lỗi ra console', 'Khai báo «async throws» và «await» trực tiếp', 'Dùng «Task.detached» rồi bỏ qua giá trị trả về'], c: 1, w: 'Khi giữ nguyên cấu trúc, lỗi và lệnh huỷ tự đi đúng đường.' },
    { q: 'Người dùng rời màn hình, app hiện “Không tải được dữ liệu”. Nguyên nhân hay gặp nhất?', a: ['Task bị huỷ và «catch» coi việc huỷ là lỗi', 'Server trả dữ liệu về chậm hơn thời hạn', 'MainActor bị chặn lúc màn hình đóng lại'], c: 0, w: 'Bạn cần tách «CancellationError» và «URLError.cancelled» ra khỏi các lỗi thật.' }]
},
{
  id: 'du-an', name: 'Dự án: bộ tải ảnh', sum: 'Viết một bộ tải ảnh có cache, biết thử lại khi mạng lỗi, rồi dùng nó trong SwiftUI.',
  steps: [
    { t: 'Cache ảnh không tải trùng', s: 'Cache', g: 'm', d: [`
Mục tiêu là khi nhiều ô ảnh cùng xin một URL thì chỉ tải **một lần**, xong rồi thì lấy từ cache.

Mẹo ở đây là cất **task đang chạy** vào actor **trước** khi «await». Người đến sau thấy task đó và cùng chờ. Reentrancy không còn đáng sợ, vì trạng thái đã đúng trước điểm tạm dừng.

~ Hai bàn cùng gọi món đang ninh dở thì chờ chung một nồi, không ai bật thêm bếp.`, swift({ run: 'Số lần tải: 1', go: '// hai nơi cùng xin một ảnh\nlet loader = ImageLoader(fetch: fetchImage)\nlet url = photoURLs[0]\nasync let first = loader.image(at: url)\nasync let second = loader.image(at: url)\n_ = try await (first, second)\nprint("Số lần tải:", await loader.downloads)' })`
actor ImageLoader {
    typealias Fetch =
        @Sendable (URL) async throws -> Data

    private enum Entry {
        case loading(Task<Data, Error>)
        case ready(Data)
    }

    private var entries: [URL: Entry] = [:]
    private let fetch: Fetch
    private(set) var downloads = 0

    init(fetch: @escaping Fetch) { self.fetch = fetch }

    func image(at url: URL) async throws -> Data {
        switch entries[url] {
        case .ready(let data):
            return data
        case .loading(let task):   // đi nhờ
            return try await task.value
        case nil:
            break
        }

        downloads += 1
        let task = Task { [fetch] in
            try await fetch(url)
        }
        entries[url] = .loading(task) // ghi TRƯỚC await

        do {
            let data = try await task.value
            entries[url] = .ready(data)
            return data
        } catch {
            entries[url] = nil   // lần sau thử lại
            throw error
        }
    }
}`],
      v: ['trace', { title: 'Hai ô ảnh cùng xin pho.jpg', code: swift({ raw: 1, skip: 'rút gọn từ ImageLoader' })`
case .ready(let data): return data
case .loading(let task):
    return try await task.value
// chưa có gì
let task = Task { try await fetch(url) }
entries[url] = .loading(task)
let data = try await task.value
entries[url] = .ready(data)`, frames: [
        { l: [4, 5], s: { 'entries[pho.jpg]': 'trống', 'Ô 1': 'trong actor', 'Ô 2': 'chờ lượt', 'Số lần tải': '1' }, n: 'Ô 1 vào trước, thấy chưa có gì nên tạo task tải.' },
        { l: [6], s: { 'entries[pho.jpg]': 'loading', 'Ô 1': 'trong actor', 'Ô 2': 'chờ lượt', 'Số lần tải': '1' }, n: 'Ô 1 ghi lại **ngay**, trước mọi «await». Đây là dòng quan trọng nhất.' },
        { l: [7], s: { 'entries[pho.jpg]': 'loading', 'Ô 1': 'tạm dừng', 'Ô 2': 'được vào actor', 'Số lần tải': '1' }, n: 'Ô 1 chờ và nhường actor.' },
        { l: [2, 3], s: { 'entries[pho.jpg]': 'loading', 'Ô 1': 'tạm dừng', 'Ô 2': 'chờ cùng task', 'Số lần tải': '1' }, n: 'Ô 2 thấy «.loading» nên đi nhờ, không tải thêm.' },
        { l: [8], s: { 'entries[pho.jpg]': 'ready', 'Ô 1': 'có ảnh', 'Ô 2': 'có ảnh', 'Số lần tải': '1' }, n: 'Tải xong thì cả hai cùng có ảnh. Lần sau lấy thẳng từ cache.' }] }] },
    { t: 'Thử lại khi mạng chập chờn', s: 'Thử lại', g: 'm', d: [`
Mạng di động hay đứt một lúc rồi có lại, nên hỏng lượt đầu thì chưa cần báo lỗi ngay. Bạn cho nó **thử lại, và mỗi lần chờ lâu gấp đôi lần trước**. Việc huỷ gần như không phải làm gì thêm, vì «Task.sleep» tự ném lỗi khi bị huỷ:`, swift({ go: 'print(data.count, "byte")' })`
func withRetry<T: Sendable>(
    attempts: Int = 3,
    _ work: @Sendable () async throws -> T
) async throws -> T {
    precondition(attempts > 0)
    for attempt in 1..<attempts {
        do {
            return try await work()
        } catch {
            // bị huỷ thì thôi, đừng thử lại
            try Task.checkCancellation()
            // chờ 2 giây, rồi 4 giây…
            let wait = 1 << attempt
            try await Task.sleep(for: .seconds(wait))
        }
    }
    // lượt cuối: để lỗi thoát ra ngoài
    return try await work()
}

let data = try await withRetry {
    try await fetchImage(menuURL)
}`, `
- Khi server vừa sống lại mà hàng nghìn máy cùng thử lại một lúc thì nó dễ sập tiếp. Cộng thêm vào thời gian chờ một khoảng **ngẫu nhiên** thì các máy sẽ tự giãn ra.
- Lượt cuối nằm ngoài vòng lặp để lỗi thật thoát ra ngoài, nhờ vậy màn hình biết mà báo cho người dùng.

! Để cho ngắn, đoạn này thử lại với mọi lỗi. Trong app thật, bạn chỉ thử lại những lỗi có thể tự hết, như mất kết nối hay server quá tải. Ảnh đã bị xoá thì thử bao nhiêu lần cũng vậy.`],
      v: ['timeline', { title: 'Mạng chập chờn, thử tối đa ba lượt', modes: [
        { name: 'Lượt 3 được', lanes: [{ n: 'withRetry', segs: [[0, 0.7, '', 'block'], [0.7, 2, '2 giây', 'wait'], [2.7, 0.7, '', 'block'], [3.4, 4, '4 giây', 'wait'], [7.4, 0.8, '', 'run']] }], note: 'Sau mỗi lần hỏng, thời gian chờ gấp đôi, nên server đang quá tải có thêm thời gian hồi lại.' },
        { name: 'Bị huỷ lúc chờ', lanes: [{ n: 'withRetry', segs: [[0, 0.7, '', 'block'], [0.7, 2, '2 giây', 'wait'], [2.7, 0.7, '', 'block'], [3.4, 1.4, 'Chờ', 'wait']] }], note: 'Người dùng rời màn hình ở giây 4,8. «Task.sleep» ném lỗi ngay, không có lượt thứ ba.' }], keys: { block: 'Lượt hỏng', run: 'Lượt thành công' } }] },
    { t: 'Ghép lại và dùng trong SwiftUI', s: 'Ghép lại', g: 'm', d: [`
Hai phần vừa viết không biết gì về nhau, nên ghép lại rất gọn. «ImageLoader» nhận hàm tải từ bên ngoài, và bạn đưa cho nó một hàm đã bọc «withRetry»:`, swift({ lib: 1 })`
import SwiftUI

// một bộ tải dùng chung cho cả app
let photos = ImageLoader { url in
    try await withRetry {
        try await fetchImage(url)
    }
}

struct DishPhoto: View {
    let url: URL
    @State private var image: UIImage?

    var body: some View {
        ZStack {
            Color.gray.opacity(0.2)
            if let image {
                Image(uiImage: image).resizable()
            }
        }
        .task(id: url) { await load() }
    }

    func load() async {
        image = nil
        let data = try? await photos.image(at: url)
        // ô đã chuyển sang món khác thì bỏ
        if let data, !Task.isCancelled {
            image = UIImage(data: data)
        }
    }
}`, `
- «.task(id: url)» bị huỷ khi ô cuộn khỏi màn hình hoặc chuyển sang món khác (chương 17).
- Muốn tải trước ảnh của cả menu mà không nghẽn mạng, bạn lấy hàm «loadAll» ở chương 5 rồi thay «fetchImage» bằng «photos.image(at:)».
- Khi viết test, bạn đưa cho «ImageLoader» một hàm tải giả rồi xem «downloads» đếm được bao nhiêu, không cần tới mạng.

! «Task { }» trong loader là unstructured, nên một ô ảnh bị huỷ **không** huỷ lượt tải. Ở đây như vậy là đúng ý, vì ô khác có thể đang đi nhờ. Muốn huỷ khi **không còn ai** chờ thì phải đếm số người chờ, và đó là bài tập cuối của chương.`] }],
  quiz: [
    { q: 'Vì sao lưu Task vào từ điển trước khi «await»?', a: ['Để lời gọi tới sau thấy mà dùng chung', 'Để tránh data race khi ghi vào từ điển', 'Để task không bị huỷ giữa chừng khi ô ảnh cuộn đi'], c: 0, w: 'Actor đã chặn data race rồi. Việc này chặn race condition do reentrancy.' },
    { q: 'Ô ảnh 1 và 2 cùng chờ một lượt tải, rồi ô 1 bị huỷ. Lượt tải đó ra sao?', a: ['Vẫn chạy tiếp cho ô 2', 'Bị huỷ, ô 2 nhận lỗi', 'Bị huỷ rồi tự tải lại cho ô 2'], c: 0, w: 'Lượt tải nằm trong «Task { }» không có cấu trúc, nên việc huỷ ô 1 không lan tới nó.' },
    { q: 'Ảnh của một món đã bị xoá trên server. Người dùng mở món đó và phải đợi hơn 6 giây mới thấy ô trống. Sửa ở đâu?', a: ['Rút thời gian chờ trong «withRetry» xuống 0 giây', 'Chỉ thử lại với lỗi có khả năng tự hết', 'Bỏ hẳn «withRetry», lượt tải nào cũng chỉ chạy một lần'], c: 1, w: 'Server đã trả lời rõ là không có ảnh thì thử thêm cũng vô ích, nên báo ngay. Hơn 6 giây kia là 2 giây cộng 4 giây chờ giữa ba lượt thử.' }]
},
{
  id: 'executor', name: 'Custom executor', sum: 'Chọn nơi chạy cho actor, khi thật sự cần.',
  steps: [
    { t: 'Executor quyết định thread nào chạy', s: 'Executor', g: 'c', d: [`
Actor chỉ bảo đảm một điều là **mỗi lúc một việc**. Còn việc đó chạy **ở đâu** là do **executor** của nó quyết định.

- Mỗi đoạn code giữa hai «await» là một **job**. Actor có job thì đưa cho executor, rồi executor cho job lên một thread.
- Actor bình thường dùng executor mặc định, thread nào trong pool rảnh thì chạy. Việc sau có thể ở thread khác việc trước.
- MainActor có executor riêng, chỉ chạy trên main thread.
- Bạn cũng có thể tự chỉ định nơi chạy, và chương này nói về trường hợp đó.

~ Bếp trưởng giữ luật mỗi lúc một món, còn người xếp ca mới nói món đó nấu ở bếp nào. Thường thì bếp nào trống cũng được, riêng hoá đơn phải in đúng chỗ đặt máy in.

! Đây là phần nâng cao, hầu hết app không bao giờ phải viết custom executor. Bạn đọc để biết, rồi quay lại khi cần.`],
      v: ['executor', { title: 'Việc của actor chạy ở đâu?', hint: 'Máy in cũ chỉ nhận lệnh trên hàng đợi «may-in». Bạn thử cả ba lựa chọn.' }] },
    { t: 'Gắn actor vào một hàng đợi', s: 'Gắn hàng đợi', g: 'm', d: [`
Nhiều thư viện cũ (camera, Bluetooth, máy in) chỉ nhận lệnh trên một dispatch queue nhất định. Thay vì rải «queue.async» khắp actor, bạn cho actor chạy thẳng trên hàng đợi đó:`, swift({ run: 'Còn chờ: 1', go: 'let printer = Printer()\nawait printer.printBill()\nawait printer.printBill()\nawait withCheckedContinuation { done in\n    printer.queue.async {\n        printer.pageDone()\n        done.resume()\n    }\n}\nprint("Còn chờ:", await printer.waiting)' })`
import Dispatch

actor Printer {
    // hàng đợi mà máy in cũ bắt phải dùng
    nonisolated let queue =
        DispatchSerialQueue(label: "may-in")

    // nói với Swift: việc của tôi chạy ở đây
    nonisolated var unownedExecutor: UnownedSerialExecutor {
        queue.asUnownedSerialExecutor()
    }

    var waiting = 0
    func printBill() { waiting += 1 }

    // máy in báo xong, cũng trên hàng đợi này
    nonisolated func pageDone() {
        assumeIsolated { $0.waiting -= 1 }
    }
}`, `
- Code trong actor vẫn viết như bình thường, và bên ngoài vẫn gọi bằng «await».
- Khi máy in gọi lại trên hàng đợi đó, code **đã ở sẵn trong actor**, nên «assumeIsolated» là đủ, khỏi mở thêm «Task».
- Hàng đợi không phải là thread. Việc trong đó chạy lần lượt, đúng thứ tự, nhưng mỗi việc có thể rơi vào một thread khác nhau.

Apple cũng làm vậy trong app mẫu AVCam, ở đó actor điều khiển camera chạy ngay trên hàng đợi dành cho camera.

! Dùng hàng đợi làm executor cần iOS 17. Riêng «assumeIsolated» ở đây phải từ iOS 18, vì bản cũ hơn không biết hỏi hàng đợi nên luôn cho là sai chỗ và crash.`] },
    { t: 'Tự viết một executor', s: 'Tự viết', g: 'c', d: [`
Khi nơi chạy không phải dispatch queue (một thread riêng, event loop của server), bạn tự viết executor. «SerialExecutor» chỉ bắt buộc một hàm là «enqueue», nhận job rồi cho nó chạy ở nơi bạn muốn. Ví dụ này vẫn dùng một hàng đợi cho dễ theo dõi.

- «enqueue» phải giữ đúng luật của actor, tức là chạy **từng job một** và không bỏ sót job nào.
- «checkIsolated» trả lời khi «assumeIsolated» hỏi “có đang ở đúng chỗ không?”. Thiếu hàm này thì gọi «assumeIsolated» từ bên ngoài sẽ crash.`],
      v: ['trace', { title: 'Đường đi của một job', code: swift`
final class PrinterLine: SerialExecutor {
    let queue = DispatchQueue(label: "may-in")

    func enqueue(_ job: consuming ExecutorJob) {
        let job = UnownedJob(job)
        queue.async {
            job.runSynchronously(
                on: self.asUnownedSerialExecutor())
        }
    }

    func checkIsolated() {
        dispatchPrecondition(condition: .onQueue(queue))
    }
}

actor Printer {
    let line = PrinterLine()
    nonisolated var unownedExecutor: UnownedSerialExecutor {
        line.asUnownedSerialExecutor()
    }

    var pages = 0
    func printBill() { pages += 1 }
}

let printer = Printer()
await printer.printBill()
print("Đã in:", await printer.pages)`, frames: [
        { l: [28], s: { job: 'gọi', pages: '0' }, n: 'Ở «await printer.printBill()», nơi gọi tạm dừng. Phần việc cần làm trong actor được gói thành một **job**.' },
        { l: [19, 20, 21], s: { job: 'hỏi', pages: '0' }, n: 'Swift hỏi actor xem ai xếp chỗ chạy cho nó, và «unownedExecutor» trả lời là «PrinterLine».' },
        { l: [4, 5], s: { job: 'nhận', pages: '0' }, n: 'Swift gọi «enqueue» và giao job. Từ đây **bạn** quyết định nó chạy ở đâu, lúc nào.' },
        { l: [6], s: { job: 'chờ', pages: '0' }, n: 'Job nằm trong hàng đợi «may-in», chờ tới lượt.' },
        { l: [7, 8, 24], s: { job: 'chạy', pages: '1' }, n: 'Tới lượt thì «runSynchronously» chạy job, và lúc này code của actor mới thật sự chạy.' },
        { l: [28, 29], s: { job: 'xong', pages: '1' }, o: 'Đã in: 1', n: 'Xong việc, nơi gọi được chạy tiếp. Dòng «print» đọc «pages» cũng đi đúng con đường đó một lần nữa.' }] }] },
    { t: 'Dồn việc chặn thread ra một chỗ riêng', s: 'Task executor', g: 'm', d: [`
Có những hàm viết bằng C cứ đứng chờ ổ cứng hay thiết bị, mà không có bản «async» nào để thay. Gọi chúng trong code async là chiếm mất một thread của pool, trong khi cả pool chỉ có vài thread (chương 3).

Lúc này bạn dùng **task executor** (iOS 18). Nó chọn nơi chạy cho cả một đoạn việc, kể cả những hàm không thuộc actor nào. Những lời gọi chặn thread được dồn sang một hàng đợi riêng, còn pool chung thì rảnh cho các task khác:`, swift({ min: 6.2, run: 'Phở bò, Trà đá' })`
final class DiskExecutor: TaskExecutor {
    let queue = DispatchQueue(label: "o-cung")

    func enqueue(_ job: consuming ExecutorJob) {
        let job = UnownedJob(job)
        queue.async {
            job.runSynchronously(
                on: self.asUnownedTaskExecutor())
        }
    }
}

@concurrent func readMenu() async -> String {
    // hàm C, đứng chờ ổ cứng
    usleep(100_000)
    return "Phở bò, Trà đá"
}

let disk = DiskExecutor()
let menu = await withTaskExecutorPreference(disk) {
    await readMenu()
}
print(menu)`, `
- **Đi theo** executor này là hàm «@concurrent», task con («async let», task group) và actor bình thường được gọi ở bên trong.
- **Không đi theo** là MainActor, actor đã có executor riêng, và «Task { }» mở ở bên trong.

~ Món nào cũng nấu ở bếp chung. Riêng nồi hầm chiếm bếp cả buổi thì bê ra bếp than ngoài sân, để bếp trong còn chỗ cho món khác.`],
      v: ['timeline', { title: 'Hai lượt đọc ổ cứng, pool có hai thread', modes: [
        { name: 'Chạy trong pool', lanes: [{ n: 'Thread 1', segs: [[0, 4, 'Chờ ổ cứng', 'block'], [4, 1, 'Món A', 'run']] }, { n: 'Thread 2', segs: [[0, 4, 'Chờ ổ cứng', 'block'], [4, 1, 'Món B', 'run']] }], note: 'Cả hai thread đều đứng chờ ổ cứng, nên những task khác của app phải đợi tới giây thứ **4** mới được chạy.' },
        { name: 'Có executor riêng', lanes: [{ n: 'Thread 1', segs: [[0, 1, 'Món A', 'run']] }, { n: 'Thread 2', segs: [[0, 1, 'Món B', 'run']] }, { n: 'Hàng o-cung', segs: [[0, 4, 'Đọc file 1', 'block'], [4, 4, 'Đọc file 2', 'block']] }], note: 'Hai lượt đọc xếp hàng với nhau nên lâu hơn, nhưng phần còn lại của app chạy ngay từ đầu.' }], keys: { run: 'Task khác của app', block: 'Chặn thread' } }] },
    { t: 'Khi nào cần tự chọn executor', s: 'Khi nào cần', g: 'k', d: [`
Bạn chỉ dùng executor riêng khi **nơi chạy** là yêu cầu bắt buộc. Phần lớn trường hợp đã có cách đơn giản hơn:

<div class="wrap"><table class="stack"><thead><tr><th>Bạn cần</th><th>Dùng</th></tr></thead><tbody><tr><td>Sửa giao diện</td><td>«@MainActor» (chương 10)</td></tr><tr><td>Rời khỏi main thread, chạy ở đâu cũng được</td><td>«@concurrent» (chương 12)</td></tr><tr><td>Gọi một thư viện chỉ nhận lệnh trên hàng đợi của nó</td><td>Actor có «unownedExecutor» (bước 2)</td></tr><tr><td>Chạy trên một thread riêng hay một event loop</td><td>Tự viết «SerialExecutor» (bước 3)</td></tr><tr><td>Gọi nhiều lần một hàm C chặn thread</td><td>Task executor (bước 4)</td></tr></tbody></table></div>

! Executor chỉ đổi **nơi** chạy chứ không làm code nhanh lên. App chậm thì bạn đo trước đã (chương 19).`],
      v: ['sorter', { title: 'Có cần custom executor không?', ask: 'Nơi chạy có phải là yêu cầu bắt buộc không?', yes: 'Cần', no: 'Không cần', items: [
        { txt: 'Thư viện camera bắt mọi lệnh phải gọi trên hàng đợi «sessionQueue» của nó.', yes: true, why: 'Cho actor điều khiển camera chạy thẳng trên «sessionQueue», khỏi phải nhớ «queue.async» ở từng hàm.' },
        { txt: 'Nén một tấm ảnh mất 2 giây làm giao diện đứng hình.', yes: false, why: 'Ở đây chỉ cần rời khỏi main thread, thread nào cũng được, nên «@concurrent» là đủ (chương 12).' },
        { txt: 'Nửa app còn dùng «DispatchQueue», nửa kia đã đổi sang actor. Cả hai cùng sửa một kho hàng.', yes: true, why: 'Cho actor chạy trên chính hàng đợi cũ. Code cũ và mới xếp chung một hàng nên không có data race.' },
        { txt: 'Tải xong thì đổi chữ trên màn hình.', yes: false, why: 'Đó là việc của «@MainActor». Nó đã gắn sẵn với main thread.' },
        { txt: 'Actor xử lý hơi chậm, muốn nó nhanh hơn.', yes: false, why: 'Executor đổi **nơi** chạy chứ không làm code nhanh lên. Bạn mở Instruments xem chậm ở đâu trước đã (chương 19).' },
        { txt: 'Một hàm C đọc ổ cứng, mỗi lần chặn thread nửa giây, gọi hàng trăm lần.', yes: true, why: 'Cho nó một task executor riêng, để những lần chờ đó không chiếm hết thread của pool chung (chương 3).' }] }] }],
  quiz: [
    { q: 'Actor bình thường, không khai báo gì thêm, chạy việc của nó ở đâu?', a: ['Luôn trên một thread cố định của riêng nó', 'Thread nào trong pool rảnh thì chạy', 'Trên main thread'], c: 1, w: 'Actor chỉ bảo đảm mỗi lúc một việc, nên việc sau có thể ở thread khác việc trước.' },
    { q: 'SDK bluetooth đòi mọi lời gọi phải ở trên hàng đợi của nó. Cách nào gọn nhất?', a: ['Bọc từng hàm của actor trong «queue.async»', 'Cho actor dùng hàng đợi đó làm executor', 'Đổi actor thành lớp «@MainActor»'], c: 1, w: 'Dùng «queue.async» bên trong actor vừa dài dòng, vừa đưa code ra khỏi actor. Còn MainActor thì là một hàng đợi khác.' },
    { q: 'Một thư viện C đọc file, mỗi lần chặn thread nửa giây. App gọi nó liên tục trong code async, và mọi màn hình đều chậm theo. Cách nào hợp nhất?', a: ['Đưa mọi lời gọi đó vào MainActor', 'Thêm «Task.yield()» trước mỗi lời gọi', 'Chạy các lời gọi đó trên một task executor riêng'], c: 2, w: 'Thread đứng chờ trong hàm C thì không ai lấy lại được, kể cả «Task.yield()». Chuyển việc đó sang chỗ khác thì pool chung mới rảnh.' }]
},
{
  id: 'tra-cuu', name: 'Tra cứu nhanh', sum: 'Chọn công cụ, đổi từ GCD, bảng thuật ngữ và mốc phiên bản.',
  steps: [
    { t: 'Chọn công cụ theo tình huống', s: 'Chọn công cụ', g: 't', d: [`
Bạn biết mình cần làm gì mà chưa nhớ ra công cụ thì tra ở đây, còn phân vân thì trả lời mấy câu ở phần mô phỏng.

<div class="wrap"><table class="stack"><thead><tr><th>Bạn muốn</th><th>Dùng</th><th>Chương</th></tr></thead><tbody><tr><td>Chờ một kết quả</td><td>«await»</td><td>${chap(2, 'async-await-1')}</td></tr><tr><td>Vài việc cố định cùng lúc</td><td>«async let»</td><td>${chap(4, 'async-let-1')}</td></tr><tr><td>N việc cùng lúc</td><td>«withTaskGroup»</td><td>${chap(5, 'task-group-1')}</td></tr><tr><td>Gọi async từ nút bấm</td><td>«Task { }»</td><td>${chap(6, 'task-1')}</td></tr><tr><td>Cho việc gấp chạy trước</td><td>«Task(priority: .high)»</td><td>${chap(6, 'task-3')}</td></tr><tr><td>Biết dòng log nào của đơn nào</td><td>«@TaskLocal»</td><td>${chap(6, 'task-4')}</td></tr><tr><td>Giới hạn thời gian cho một việc</td><td>Task group, thêm một task chỉ ngủ</td><td>${chap(7, 'cancellation-4')}</td></tr><tr><td>Thử lại khi mạng lỗi</td><td>«withRetry», mỗi lần chờ lâu hơn</td><td>${chap(21, 'du-an-2')}</td></tr><tr><td>Tải dữ liệu theo view</td><td>«.task», «.task(id:)»</td><td>${chap(17, 'swiftui-1')}</td></tr><tr><td>Đẩy việc nặng khỏi main</td><td>«@concurrent» (6.2+), trước đó «nonisolated async»</td><td>${chap(12, 'isolation-3')}</td></tr><tr><td>Bảo vệ trạng thái dùng chung</td><td>«actor» hoặc «Mutex»</td><td>${chap(9, 'actor-1')}, ${chap(11, 'sendable-3')}</td></tr><tr><td>Trạng thái giao diện</td><td>«@MainActor»</td><td>${chap(10, 'main-actor-1')}</td></tr><tr><td>Khớp protocol cũ với lớp «@MainActor»</td><td>«nonisolated», hoặc «@MainActor» trước tên protocol (6.2+)</td><td>${chap(13, 'ke-thua-2')}</td></tr><tr><td>Gọi hàm callback của Apple</td><td>Bản «async» có sẵn</td><td>${chap(14, 'continuation-1')}</td></tr><tr><td>Bọc callback một lần</td><td>«withCheckedThrowingContinuation»</td><td>${chap(14, 'continuation-2')}</td></tr><tr><td>Bọc callback nhiều lần</td><td>«AsyncStream»</td><td>${chap(15, 'async-stream-2')}</td></tr><tr><td>Xử lý sự kiện đúng thứ tự</td><td>Một stream, một task đọc</td><td>${chap(15, 'async-stream-3')}</td></tr><tr><td>Nghe thông báo hệ thống</td><td>«notifications(named:)»</td><td>${chap(16, 'cau-noi-1')}</td></tr><tr><td>Đọc publisher của Combine</td><td>«.values», thường kèm «.buffer»</td><td>${chap(16, 'cau-noi-2')}</td></tr><tr><td>Test hàm có chờ thời gian</td><td>Nhận «any Clock<Duration>» từ ngoài</td><td>${chap(18, 'migration-5')}</td></tr><tr><td>Thư viện đòi đúng một hàng đợi</td><td>Actor có «unownedExecutor»</td><td>${chap(22, 'executor-2')}</td></tr></tbody></table></div>`],
      v: ['decide', { title: 'Trả lời vài câu để chọn', nodes: {
        start: { q: 'Bạn đang cần **chạy** công việc (chứ không phải **bảo vệ** dữ liệu) phải không?', y: 'sync', n: 'ui' },
        sync: { q: 'Nơi gọi có phải code đồng bộ (nút bấm, delegate) không?', y: 'view', n: 'many' },
        view: { q: 'Công việc có gắn với một view SwiftUI đang hiện không?', y: 'rTask', n: 'rT' },
        many: { q: 'Có nhiều việc độc lập, muốn chạy cùng lúc không?', y: 'fixed', n: 'cpu' },
        fixed: { q: 'Bạn có biết trước số việc khi viết code không?', y: 'rLet', n: 'rGroup' },
        cpu: { q: 'Việc đó có nặng CPU, mà nơi gọi lại ở MainActor không?', y: 'rConc', n: 'stream' },
        stream: { q: 'Kết quả có đến nhiều lần theo thời gian không?', y: 'rStream', n: 'rAwait' },
        ui: { q: 'Dữ liệu có phục vụ giao diện không?', y: 'rMain', n: 'share' },
        share: { q: 'Nhiều task cùng **sửa** nó?', y: 'syncAcc', n: 'rStruct' },
        syncAcc: { q: 'Có cần đọc ghi từ code đồng bộ, với thao tác rất ngắn không?', y: 'rMutex', n: 'rActor' },
        rTask: { r: '.task hoặc .task(id:)', d: 'Task tự huỷ khi view biến mất. Xem chương 17.' },
        rT: { r: 'Task { }', d: 'Bạn giữ lại biến task nếu có lúc cần huỷ. Xem chương 6.' },
        rLet: { r: 'async let', d: 'Đây là cách gọn nhất cho số việc cố định. Xem chương 4.' },
        rGroup: { r: 'withTaskGroup', d: 'Bạn nhớ giới hạn số việc đồng thời. Xem chương 5.' },
        rConc: { r: 'Hàm @concurrent', d: 'Trước Swift 6.2 thì viết «nonisolated func … async». Xem chương 12.' },
        rStream: { r: 'AsyncStream', d: 'Bạn đặt «onTermination» và chọn chính sách đệm (chương 15). Nếu nguồn là thông báo hay Combine thì xem chương 16.' },
        rAwait: { r: 'await thẳng', d: 'Cách đơn giản là tốt nhất. Xem chương 2.' },
        rMain: { r: '@MainActor', d: 'Bạn đặt nó ở cả lớp. Xem chương 10.' },
        rStruct: { r: 'struct với let, Sendable', d: 'Không ai sửa chung thì không cần khoá. Xem chương 11.' },
        rMutex: { r: 'Mutex', d: 'Bạn đừng giữ khoá qua «await». Xem chương 11.' },
        rActor: { r: 'actor', d: 'Bạn cẩn thận với reentrancy. Xem chương 9.' } } }] },
    { t: 'Đổi từ GCD sang Swift Concurrency', s: 'Đổi từ GCD', g: 't', d: [`
Bảng này dành cho lúc bạn mở một file cũ đầy «DispatchQueue» và muốn biết từng dòng nên viết lại thành gì:

<div class="wrap"><table class="stack"><thead><tr><th>Trong GCD</th><th>Viết lại thành</th><th>Chương</th></tr></thead><tbody><tr><td>«main.async»</td><td>Hàm hoặc lớp «@MainActor»</td><td>${chap(10, 'main-actor-2')}</td></tr><tr><td>«global().async»</td><td>Hàm «@concurrent»</td><td>${chap(12, 'isolation-3')}</td></tr><tr><td>«asyncAfter»</td><td>«try await Task.sleep(for:)»</td><td>${chap(2, 'async-await-2')}</td></tr><tr><td>«DispatchGroup» và «notify»</td><td>«async let» hoặc task group</td><td>${chap(4, 'async-let-1')}, ${chap(5, 'task-group-1')}</td></tr><tr><td>Hàng đợi nối tiếp để bảo vệ dữ liệu</td><td>«actor», hoặc «Mutex» khi không «await» được</td><td>${chap(9, 'actor-1')}, ${chap(11, 'sendable-3')}</td></tr><tr><td>Hàng đợi nối tiếp để giữ thứ tự</td><td>«AsyncStream» với một task đọc</td><td>${chap(15, 'async-stream-3')}</td></tr><tr><td>«semaphore.wait()» để chờ kết quả</td><td>«await»</td><td>${chap(3, 'thread-pool-2')}</td></tr><tr><td>Semaphore hoặc «OperationQueue» để giới hạn số việc</td><td>Task group, xong một việc mới thêm một việc</td><td>${chap(5, 'task-group-3')}</td></tr><tr><td>«DispatchWorkItem.cancel()»</td><td>«task.cancel()»</td><td>${chap(7, 'cancellation-1')}</td></tr><tr><td>«qos: .userInitiated»</td><td>«Task(priority: .userInitiated)»</td><td>${chap(6, 'task-3')}</td></tr><tr><td>«dispatchPrecondition» với hàng đợi chính</td><td>«MainActor.assertIsolated()»</td><td>${chap(19, 'doc-loi-3')}</td></tr></tbody></table></div>

! Đừng đổi từng dòng một. Ba hàng đợi lồng nhau thường gom lại được thành một hàm «async» đọc từ trên xuống, nên bạn xem cả hàm trước rồi mới sửa. File nào đang chạy tốt và không đụng tới actor thì cứ để yên.`] },
    { t: 'Bảng thuật ngữ', s: 'Thuật ngữ', g: 't', d: [`
Đang đọc mà quên mất một từ thì bạn tra ở đây. Cột cuối dẫn về chương giải thích kỹ từ đó.

<div class="wrap"><table class="stack"><thead><tr><th>Thuật ngữ</th><th>Nghĩa ngắn gọn</th><th>Chương</th></tr></thead><tbody><tr><td>Thread</td><td>Người làm, do hệ điều hành cấp. Mỗi lúc chỉ một việc</td><td>${chap(0, 'bat-dau-3')}</td></tr><tr><td>Main thread</td><td>Thread duy nhất được vẽ giao diện và nhận cú chạm</td><td>${chap(0, 'bat-dau-3')}</td></tr><tr><td>Task</td><td>Một công việc bất đồng bộ, do Swift xếp vào các thread</td><td>${chap(0, 'bat-dau-3')}</td></tr><tr><td>Suspension point</td><td>Chỗ hàm có thể tạm dừng, đánh dấu bằng «await»</td><td>${chap(2, 'async-await-1')}</td></tr><tr><td>Cooperative thread pool</td><td>Nhóm thread dùng chung, số lượng xấp xỉ số nhân CPU</td><td>${chap(3, 'thread-pool-1')}</td></tr><tr><td>Task con (child task)</td><td>Task tạo bằng «async let» hoặc group, có cha trông</td><td>${chap(4, 'async-let-1')}</td></tr><tr><td>Structured concurrency</td><td>Task con không sống lâu hơn scope tạo ra nó</td><td>${chap(4, 'async-let-2')}</td></tr><tr><td>Unstructured task</td><td>Task tạo bằng «Task { }», không có cha, sống tới khi xong hoặc bị huỷ</td><td>${chap(6, 'task-1')}</td></tr><tr><td>Priority inversion</td><td>Việc gấp phải đợi việc không gấp, mà việc không gấp lại bị chen ngang</td><td>${chap(6, 'task-3')}</td></tr><tr><td>Task-local</td><td>Giá trị gắn vào task, hàm nào chạy bên trong cũng đọc được</td><td>${chap(6, 'task-4')}</td></tr><tr><td>Data race</td><td>Truy cập đồng thời không đồng bộ, có bên ghi</td><td>${chap(8, 'data-race-1')}</td></tr><tr><td>Race condition</td><td>Kết quả sai do thứ tự, kể cả khi không có data race</td><td>${chap(8, 'data-race-2')}</td></tr><tr><td>Actor</td><td>Kiểu tự bảo vệ dữ liệu của mình, mỗi lúc chỉ một đoạn code chạy bên trong</td><td>${chap(9, 'actor-1')}</td></tr><tr><td>Reentrancy</td><td>Actor nhận việc khác khi việc hiện tại đang «await»</td><td>${chap(9, 'actor-2')}</td></tr><tr><td>MainActor</td><td>Actor gắn với main thread, dành cho giao diện</td><td>${chap(10, 'main-actor-1')}</td></tr><tr><td>Global actor</td><td>Actor dùng làm nhãn cho nhiều kiểu và hàm, như «@MainActor»</td><td>${chap(10, 'main-actor-3')}</td></tr><tr><td>Sendable</td><td>Kiểu đi qua ranh giới cô lập an toàn</td><td>${chap(11, 'sendable-1')}</td></tr><tr><td>«sending»</td><td>Gửi hẳn một đối tượng đi, nơi gửi không được dùng lại nữa</td><td>${chap(11, 'sendable-2')}</td></tr><tr><td>Isolation domain</td><td>Vùng cô lập: một actor, MainActor, hoặc không thuộc actor nào</td><td>${chap(12, 'isolation-1')}</td></tr><tr><td>«nonisolated»</td><td>Không thuộc actor nào, nên không chạm thẳng vào dữ liệu của actor được</td><td>${chap(9, 'actor-3')}</td></tr><tr><td>Isolated conformance</td><td>Chỉ khớp protocol khi đang ở đúng actor, như «@MainActor Named»</td><td>${chap(13, 'ke-thua-2')}</td></tr><tr><td>Isolated deinit</td><td>«deinit» được đưa về actor của lớp rồi mới chạy</td><td>${chap(13, 'ke-thua-6')}</td></tr><tr><td>Continuation</td><td>Phần còn lại của hàm, cất đi để chạy tiếp khi có kết quả</td><td>${chap(14, 'continuation-2')}</td></tr><tr><td>Publisher</td><td>Nguồn phát giá trị của Combine, đọc bằng «.values»</td><td>${chap(16, 'cau-noi-2')}</td></tr><tr><td>Job</td><td>Đoạn code giữa hai «await», đơn vị mà executor nhận để chạy</td><td>${chap(22, 'executor-1')}</td></tr><tr><td>Executor</td><td>Bộ phận quyết định code của một actor chạy ở đâu</td><td>${chap(22, 'executor-1')}</td></tr></tbody></table></div>`] },
    { t: 'Phiên bản và nguồn đọc thêm', s: 'Phiên bản', g: 't', d: [`
Xcode của bạn đi kèm một bản Swift, và code dùng tính năng của bản mới hơn thì không biên dịch được. Bảng này cho biết mỗi bản thêm những gì:

<div class="wrap"><table class="stack"><thead><tr><th>Phiên bản</th><th>Đáng chú ý</th></tr></thead><tbody><tr><td>5.5</td><td>«async/await», «Task», task group, actor, «@MainActor», «AsyncStream»</td></tr><tr><td>5.9</td><td>Discarding task group, custom executor cho actor</td></tr><tr><td>6.0</td><td>Language mode 6, region-based isolation, «sending», «Mutex», task executor</td></tr><tr><td>6.2</td><td>«@concurrent», «nonisolated(nonsending)», MainActor mặc định, isolated conformance, «isolated deinit», «Task.immediate», «Task(name:)», «Observations»</td></tr><tr><td>6.3</td><td>«weak let», nên class «Sendable» giữ được tham chiếu yếu</td></tr><tr><td>6.4</td><td>«await» trong «defer», «withTaskCancellationShield», «withContinuation», «~Sendable», cảnh báo khi lỗi trong «Task» bị bỏ qua</td></tr></tbody></table></div>

Có đủ bản Swift rồi, bạn còn phải xem **hệ điều hành**. Những API dưới đây nằm trong iOS chứ không nằm trong trình biên dịch, nên dùng được hay không là tuỳ bản iOS thấp nhất bạn hỗ trợ:

<div class="wrap"><table class="stack"><thead><tr><th>Dùng được từ</th><th>API</th></tr></thead><tbody><tr><td>iOS 13</td><td>«async/await», «Task», task group, actor, «@MainActor», «AsyncStream»</td></tr><tr><td>iOS 15</td><td>«.task» và «.refreshable» của SwiftUI, «notifications(named:)», «.values» của Combine</td></tr><tr><td>iOS 16</td><td>«Task.sleep(for:)», «Clock», «Duration»</td></tr><tr><td>iOS 17</td><td>Discarding task group, «@Observable», custom executor cho actor</td></tr><tr><td>iOS 18</td><td>«Mutex», task executor</td></tr><tr><td>iOS 18.4</td><td>«isolated deinit»</td></tr><tr><td>iOS 26</td><td>«Task.immediate», «Task.name», «Observations», thông báo có kiểu riêng</td></tr><tr><td>iOS 27</td><td>«withTaskCancellationShield», «withContinuation(of:)»</td></tr><tr><td>Mọi bản</td><td>«@concurrent», «nonisolated(nonsending)», MainActor mặc định, «await» trong «defer»: chỉ cần trình biên dịch mới</td></tr></tbody></table></div>

Khoá này không nói tới **distributed actor**, loại actor gọi được từ máy khác qua mạng, vì nó chủ yếu dùng cho server.

Đọc thêm từ nguồn gốc:

<ul><li><a href="https://docs.swift.org/swift-book/documentation/the-swift-programming-language/concurrency/">The Swift Programming Language: Concurrency</a></li><li><a href="https://www.swift.org/migration/documentation/migrationguide/">Hướng dẫn chuyển sang Swift 6</a></li><li><a href="https://docs.swift.org/compiler/documentation/diagnostics/">Giải thích từng nhóm lỗi của trình biên dịch</a></li><li><a href="https://github.com/swiftlang/swift-evolution/blob/main/proposals/0304-structured-concurrency.md">SE-0304: Structured concurrency</a></li><li><a href="https://github.com/swiftlang/swift-evolution/blob/main/proposals/0306-actors.md">SE-0306: Actors</a></li><li><a href="https://github.com/swiftlang/swift-evolution/blob/main/proposals/0461-async-function-isolation.md">SE-0461: Isolation của hàm async</a></li><li><a href="https://github.com/swiftlang/swift-evolution/blob/main/proposals/0470-isolated-conformances.md">SE-0470: Khớp protocol theo actor</a></li><li><a href="https://github.com/swiftlang/swift-evolution/blob/main/proposals/0392-custom-actor-executors.md">SE-0392: Custom executor</a></li><li><a href="https://github.com/swiftlang/swift-evolution/blob/main/proposals/0504-task-cancellation-shields.md">SE-0504: Task cancellation shields</a></li><li><a href="https://github.com/apple/swift-async-algorithms">Gói AsyncAlgorithms</a></li><li><a href="https://developer.apple.com/videos/play/wwdc2022/110350/">WWDC22: Soi Swift Concurrency bằng Instruments</a></li><li><a href="https://developer.apple.com/videos/play/wwdc2025/268/">WWDC25: Làm quen với Swift Concurrency</a></li><li><a href="https://developer.apple.com/videos/play/wwdc2025/266/">WWDC25: Concurrency trong SwiftUI</a></li></ul>`] }],
  quiz: []
});
