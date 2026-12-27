part('Nối với bên ngoài',
{
  id: 'continuation', name: 'Continuation', sum: 'Gọi API callback cũ bằng await, và huỷ được nó giữa chừng.',
  steps: [
    { t: 'Xem thư viện đã có bản async chưa', s: 'Có sẵn chưa', g: 'm', d: [`
Trước khi tự bọc một API callback, bạn xem nó đã có bản «async» chưa, vì phần lớn trường hợp là có rồi. Khi một hàm Objective-C kết thúc bằng completion handler, Swift tự tạo thêm một bản «async» của chính hàm đó. Nhờ vậy gần như mọi framework của Apple, và cả thư viện Objective-C cũ trong dự án của bạn, đều gọi được bằng «await»:`, swift({ lib: 1, title: 'Cùng một hàm, hai cách gọi' })`
import UserNotifications

// bản callback: kết quả nằm trong closure
func askOld() {
    let center = UNUserNotificationCenter.current()
    center.requestAuthorization(options: .alert) {
        ok, _ in
        print("Được phép:", ok)
    }
}

// bản async: hàm trả thẳng kết quả về
func askNew() async throws {
    let center = UNUserNotificationCenter.current()
    let ok = try await center.requestAuthorization(
        options: .alert)
    print("Được phép:", ok)
}`, `
Khi gõ tên hàm, Xcode gợi ý cả hai bản, và bản bạn cần có chữ «async». Mấy trường hợp hay gặp:

<div class="wrap"><table class="stack"><thead><tr><th>Đang dùng</th><th>Đổi thành</th></tr></thead><tbody><tr><td>«dataTask(with:)» có callback</td><td>«URLSession.shared.data(from:)»</td></tr><tr><td>«PHPhotoLibrary.requestAuthorization»</td><td>«await PHPhotoLibrary.requestAuthorization(for:)»</td></tr><tr><td>Delegate của «CLLocationManager»</td><td>«for try await» trên «CLLocationUpdate.liveUpdates()» (iOS 17)</td></tr><tr><td>«addObserver(forName:)»</td><td>«notifications(named:)» (chương 16)</td></tr></tbody></table></div>

Còn hàm callback do chính bạn viết thì Xcode làm giúp phần đầu. Bấm chuột phải vào tên hàm, chọn Refactor rồi **Add Async Wrapper**, Xcode sẽ viết thêm một bản «async» gọi lại bản cũ. Nhờ có cả hai bản, bạn đổi dần từng nơi gọi chứ không phải sửa hết một lượt.`],
      v: ['decide', { title: 'API này nên gọi thế nào?', nodes: {
        start: { q: 'Thư viện đã có bản «async» chưa?', y: 'have', n: 'once' },
        have: { r: 'Gọi thẳng bằng await', d: 'Bản có sẵn đã lo cả lỗi, và thường lo luôn việc huỷ. Đừng tự bọc lại.' },
        once: { q: 'Callback được gọi đúng một lần phải không?', y: 'stop', n: 'many' },
        many: { r: 'AsyncStream', d: 'Vị trí, tiến độ tải hay cảm biến gọi lại nhiều lần, nên đó là một dòng giá trị (chương 15).' },
        stop: { q: 'Thư viện có cách nào để dừng giữa chừng không?', y: 'both', n: 'plain' },
        both: { r: 'Continuation kèm onCancel', d: 'Task bị huỷ thì thư viện cũng dừng theo. Xem bước 3.' },
        plain: { r: 'withCheckedThrowingContinuation', d: 'Bọc lại bằng vài dòng, nhớ gọi «resume» ở mọi nhánh. Xem bước 2.' } } }] },
    { t: 'Bọc một hàm callback thành async', s: 'Bọc callback', g: 'c', d: [`
Thư viện nào chưa có bản «async» thì bạn tự bọc. «withCheckedThrowingContinuation» tạm dừng task và đưa bạn một “tay cầm” để đánh thức nó.`, swift({ go: 'print(try await currentLocation())' })`
func currentLocation() async throws -> Location {
    try await withCheckedThrowingContinuation { continuation in
        LegacyGPS.request { location, error in
            if let location {
                continuation.resume(returning: location)
            } else {
                let error = error ?? GPSError.unknown
                continuation.resume(throwing: error)
            }
        }
    }
}`, `
Luật duy nhất là gọi «resume» **đúng một lần** trên **mọi** nhánh.

~ Khách để lại số điện thoại rồi đi dạo, món xong thì quán gọi đúng một cuộc. Quên gọi thì khách chờ mãi, gọi hai cuộc thì bưng nhầm hai lần.

- **Không gọi lần nào** thì task treo mãi. Bản checked in cảnh báo ra console khi phát hiện.
- **Gọi hai lần** thì bản checked dừng chương trình ngay, còn bản «Unsafe» là hành vi không xác định.

Bạn cứ dùng bản checked. Swift 6.4 thêm «withContinuation(of:)» (cần iOS 27, macOS 27) an toàn hơn nữa: gọi «resume» hai lần là **lỗi biên dịch**, còn quên gọi thì chương trình dừng ngay (SE-0528).

! Continuation **không** tự biết là task đã bị huỷ. Muốn huỷ được thì phải làm thêm một việc nữa, ở bước sau.`],
      v: ['trace', { title: 'Hành trình của một callback', code: swift({ go: 'print(await currentLocation())' })`
func currentLocation() async -> Location {
    await withCheckedContinuation { continuation in
        LegacyGPS.request { location, _ in
            let place = location ?? .zero
            continuation.resume(returning: place)
        }
    }
}`, frames: [
        { l: [2], s: { Task: 'chạy', continuation: 'vừa tạo' }, n: 'Closure được chạy **ngay**, đồng bộ, trên thread hiện tại.' },
        { l: [3], s: { Task: 'chạy', continuation: 'được callback giữ' }, n: 'Hàm gọi API cũ. API trả về liền, còn kết quả sẽ tới sau.' },
        { l: [2], s: { Task: 'tạm dừng', continuation: 'được callback giữ' }, n: 'Closure xong mà chưa ai «resume», nên task tạm dừng và thread được trả lại.' },
        { l: [4, 5], s: { Task: 'sắp chạy tiếp', continuation: 'đã dùng' }, n: 'GPS gọi lại, có thể từ thread bất kỳ. «resume» đưa task vào hàng đợi.' },
        { l: [8], s: { Task: 'chạy', continuation: 'đã dùng' }, o: 'Location(lat: 10.77, lon: 106.69)', n: 'Task chạy tiếp với giá trị vừa nhận. Nơi gọi không hề biết có callback.' }] }] },
    { t: 'Bọc một API huỷ được', s: 'Huỷ được', g: 'm', d: [`
Hàm bọc ở bước trước có một chỗ hở. Khi task bị huỷ, nó vẫn ngồi chờ callback, còn thư viện thì vẫn làm tiếp. Hỏi vị trí một lần thì không sao, nhưng với một file 200 MB thì khách đã đóng màn hình mà máy vẫn tải tới hết.

Bạn bọc thêm «withTaskCancellationHandler» (chương 7), rồi cất đối tượng đang tải vào nơi «onCancel» lấy ra được:`, swift({ run: 'Đã dừng tải\nBị huỷ: true', go: 'let task = Task { try await download() }\ntry await Task.sleep(for: .milliseconds(100))\ntask.cancel()\ndo { print(try await task.value) }\ncatch { print("Bị huỷ:", error is CancellationError) }' })`
import Synchronization

func download() async throws -> String {
    let job = Mutex<Download?>(nil)

    return try await withTaskCancellationHandler {
        try await withCheckedThrowingContinuation {
            next in
            let item = Download {
                next.resume(with: $0)
            }
            job.withLock { $0 = item }
            item.start()
            // lệnh huỷ tới trước khi kịp cất item
            if Task.isCancelled { item.cancel() }
        }
    } onCancel: {
        job.withLock { $0 }?.cancel()
    }
}`, `
- «onCancel» chạy ở thread nào không biết trước, có khi ngay lúc closure ở trên còn đang chạy. Vì vậy «job» phải là «Mutex» (chương 11) chứ không thể là một «var» thường.
- Nếu lệnh huỷ tới quá sớm, «onCancel» thấy «job» còn trống và không làm gì cả. Dòng «if Task.isCancelled» lo trường hợp đó.

~ Khách gọi điện huỷ món. Muốn bếp dừng tay thì quầy phải biết món đó đang ở bếp nào, nên lúc giao phiếu phải ghi lại ngay.

! Cách này dựa vào việc «Download» gọi lại **đúng một lần**, kể cả khi bị huỷ. Có thư viện bị huỷ xong thì im luôn, khi đó task sẽ treo. Bạn đọc tài liệu hoặc chạy thử trước khi bọc.`],
      v: ['timeline', { title: 'Đóng màn hình khi file mới tải được một nửa', modes: [
        { name: 'Có onCancel', lanes: [{ n: 'Màn hình', segs: [[0, 3, 'Đang mở', 'run']] }, { n: 'Task', segs: [[0, 3, 'Chờ callback', 'wait'], [3, 0.6, '', 'block']] }, { n: 'Download', segs: [[0, 3, 'Đang tải', 'other']] }], note: '«onCancel» gọi «cancel()», lượt tải dừng ngay. Callback báo lỗi về nên task cũng kết thúc.' },
        { name: 'Chỉ có continuation', lanes: [{ n: 'Màn hình', segs: [[0, 3, 'Đang mở', 'run']] }, { n: 'Task', segs: [[0, 7, 'Chờ callback', 'wait'], [7, 0.6, '', 'run']] }, { n: 'Download', segs: [[0, 7, 'Vẫn tải, không ai cần nữa', 'other']] }], note: 'Cờ huỷ đã bật nhưng không ai nhìn tới. Task và lượt tải đều sống tới giây thứ **7**.' }], keys: { run: 'Đang chạy', block: 'Ném lỗi và kết thúc', other: 'Đang tải' } }] }],
  quiz: [
    { q: 'Một API gọi callback nhiều lần, như cập nhật vị trí liên tục. Bạn dùng gì?', a: ['Continuation', '«AsyncStream»', '«async let»'], c: 1, w: 'Continuation chỉ «resume» được một lần. Nhiều giá trị theo thời gian là việc của «AsyncStream».' },
    { q: 'Đoạn code bọc callback chạy tốt khi có mạng. Lúc mất mạng thì vòng xoay quay mãi, không báo lỗi gì. Bạn xem chỗ nào trước?', a: ['Nhánh lỗi của callback có gọi «resume» chưa', 'Server có trả lời đúng định dạng không', 'Nút bấm có bị bấm hai lần không'], c: 0, w: 'Nhánh nào quên «resume» thì task treo mãi ở đó. Console thường có dòng “leaked its continuation” kèm tên hàm.' },
    { q: 'Người dùng đóng màn hình, task bị huỷ, nhưng file vẫn tải tới hết. Hàm tải được bọc bằng continuation. Thiếu gì?', a: ['«try Task.checkCancellation()» ngay sau khi tải xong', '«[weak self]» trong callback', '«onCancel» để gọi «cancel()» của thư viện'], c: 2, w: 'Trong lúc chờ callback, task không chạy dòng nào nên không tự kiểm tra cờ huỷ được. Chỉ «onCancel» được gọi đúng lúc bị huỷ.' }]
},
{
  id: 'async-stream', name: 'AsyncSequence và AsyncStream', sum: 'Đọc và tự tạo một dòng giá trị đến dần theo thời gian.',
  steps: [
    { t: 'Đọc từng giá trị bằng for await', s: 'for await', g: 'k', d: [`
«AsyncSequence» giống «Sequence», chỉ khác ở chỗ lấy phần tử kế tiếp **có thể phải chờ**. Bạn duyệt nó bằng «for await».`, swift({ go: 'let file = FileManager.default.temporaryDirectory.appendingPathComponent("app.log")\ntry "mở app\\nlỗi mạng\\nđóng app".write(to: file, atomically: true, encoding: .utf8)\ntry await readLog(file)' })`
func readLog(_ url: URL) async throws {
    // đọc từng dòng, không nạp cả file vào bộ nhớ
    for try await line in url.lines {
        if line.contains("lỗi") { print(line) }
    }
}`, `
- Vòng lặp tạm dừng giữa các phần tử chứ không chặn thread.
- «break», «return» hoặc huỷ task đều thoát khỏi vòng lặp. Nguồn phát chỉ thật sự dừng khi stream không còn ai giữ, nên đừng cất stream vào thuộc tính nếu không cần.
- Bạn dùng được «map», «filter», «prefix»… như với mảng.

~ Với băng chuyền món ăn, món tới đâu lấy tới đó, chưa có thì đợi. Bếp phải treo biển **hết món**, nếu không khách cứ ngồi đợi.

! Code đặt **sau** một «for await» vô hạn sẽ không bao giờ chạy. Muốn nghe hai nguồn cùng lúc thì cho mỗi nguồn một task con, hoặc gộp lại bằng «merge» (chương 16).

<div class="wrap"><table class="stack"><thead><tr><th>Cách trả về</th><th>Một giá trị</th><th>Nhiều giá trị</th></tr></thead><tbody><tr><td>Đồng bộ</td><td>«T»</td><td>«Sequence»</td></tr><tr><td>Bất đồng bộ</td><td>«async -> T»</td><td>«AsyncSequence»</td></tr></tbody></table></div>`],
      v: ['timeline', { title: 'Vòng lặp nghỉ giữa các phần tử', modes: [
        { name: 'Ba giá trị rồi hết', lanes: [{ n: 'Nguồn', segs: [[1.2, 0.5, '1', 'other'], [3, 0.5, '2', 'other'], [4.8, 0.5, '3', 'other'], [6, 0.6, '', 'block']] }, { n: 'for await', segs: [[0, 1.7, 'Chờ', 'wait'], [1.7, 0.6, '1', 'run'], [2.3, 1.2, 'Chờ', 'wait'], [3.5, 0.6, '2', 'run'], [4.1, 1.2, 'Chờ', 'wait'], [5.3, 0.6, '3', 'run'], [5.9, 0.7, '', 'wait']] }, { n: 'Dòng bên dưới', segs: [[6.6, 1, 'Chạy', 'run']] }], note: 'Lúc chờ, thread rảnh để làm việc khác. Khi nguồn báo hết, vòng lặp mới dừng và code bên dưới mới chạy.' }], keys: { other: 'Nguồn phát ra một giá trị', block: 'Báo hết' } }] },
    { t: 'Tự tạo một AsyncStream', s: 'AsyncStream', g: 'm', d: [`
«AsyncStream» biến delegate, timer hay callback lặp lại thành một chuỗi duyệt được. «makeStream» trả về hai đầu, một đầu để **đọc** và một đầu để **đẩy**.`, swift({ go: 'func listen() async {\n    for await place in locations() {\n        print(place)\n        break\n    }\n}\nawait listen()\ntry await Task.sleep(for: .milliseconds(100))' })`
func locations() -> AsyncStream<Location> {
    let (stream, continuation) = AsyncStream.makeStream(
        of: Location.self,
        // chỉ quan tâm vị trí mới nhất
        bufferingPolicy: .bufferingNewest(1)
    )
    let gps = GPSTracker { continuation.yield($0) }
    // người nghe rời đi thì tắt GPS
    continuation.onTermination = { _ in gps.stop() }
    gps.start()
    return stream
}`, `
- «yield» đẩy một giá trị, còn «finish()» đóng luồng. Khác với continuation thường, «yield» gọi bao nhiêu lần cũng được.
- Nếu quên «finish()», vòng «for await» chờ mãi, **kể cả khi** không còn ai giữ continuation. Lúc đó chỉ huỷ task mới thoát ra được.
- Bạn **luôn** đặt «onTermination» để dọn dẹp.
- Nếu có thể có lỗi thì dùng «AsyncThrowingStream».

! «AsyncStream» dành cho **một** người nghe. Hai vòng «for await» trên cùng một stream sẽ **chia nhau** giá trị chứ không phải mỗi bên nhận đủ. Muốn phát cho nhiều người nghe thì xem chương 16.`],
      v: ['stream', { title: 'Khi bên đẩy nhanh hơn bên nhận' }] },
    { t: 'Xử lý từng việc theo đúng thứ tự gửi', s: 'Đúng thứ tự', g: 'm', d: [`
Khách dặn “thêm trứng” rồi dặn tiếp “bỏ hành”. Nếu mỗi lần như vậy bạn tạo một «Task» để báo xuống bếp thì không có gì bảo đảm lời dặn trước tới trước (chương 9). Cách chắc chắn là chỉ để **một** task nhận việc, còn những nơi khác bỏ việc vào stream:`, swift({ run: 'Bếp nhận: thêm trứng\nBếp nhận: bỏ hành' })`
// bỏ vào qua line, lấy ra từ notes
let (notes, line) = AsyncStream.makeStream(
    of: String.self
)

// một task duy nhất, làm lần lượt
let kitchen = Task {
    for await note in notes {
        await tell(note)
    }
}

line.yield("thêm trứng")
line.yield("bỏ hành")
line.finish()
await kitchen.value`, `
- «yield» không phải chờ ai, nên hàm đồng bộ như action của «Button» cũng gọi được.
- Việc tới nhanh hơn bếp làm thì nằm chờ trong bộ đệm. Mặc định bộ đệm này **không giới hạn**, nên nguồn phát quá nhanh sẽ tốn dần bộ nhớ.

Khi đã đặt giới hạn thì phải biết việc nào không vào được. Kết quả của «yield» cho bạn biết điều đó:`, swift({ run: 'Hết chỗ: ít cay' })`
let (notes, line) = AsyncStream.makeStream(
    of: String.self,
    bufferingPolicy: .bufferingOldest(2)
)

for note in ["thêm trứng", "bỏ hành", "ít cay"] {
    if case .dropped(let lost) = line.yield(note) {
        print("Hết chỗ:", lost)
    }
}`, `
~ Phiếu được kẹp lên thanh treo theo thứ tự, bếp gỡ từng tờ từ đầu bên kia. Ai kẹp cũng được, nhưng chỉ một người gỡ.

! Đừng mở «Task { }» trong thân vòng for để làm cho nhanh. Khi đó các việc lại chạy lẫn vào nhau, và thứ tự mất như ban đầu.`],
      v: ['timeline', { title: 'Hai lời dặn gửi sát nhau', unit: 'nhịp', modes: [
        { name: 'Mỗi lời dặn một Task', lanes: [{ n: 'Khách dặn', segs: [[0, 0.8, 'trứng', 'run'], [1, 0.8, 'hành', 'other']] }, { n: 'Task 1', segs: [[0.8, 2.4, 'Chờ thread rảnh', 'wait'], [3.2, 1, 'trứng', 'run']] }, { n: 'Task 2', segs: [[1.8, 0.4, '', 'wait'], [2.2, 1, 'hành', 'other']] }], note: 'Task 2 tạo sau mà được chạy trước, nên bếp nghe “bỏ hành” rồi mới nghe “thêm trứng”.' },
        { name: 'Một stream', lanes: [{ n: 'Khách dặn', segs: [[0, 0.8, 'trứng', 'run'], [1, 0.8, 'hành', 'other']] }, { n: 'Task của bếp', segs: [[0, 0.8, 'Chờ', 'wait'], [0.8, 1.2, 'trứng', 'run'], [2, 1.2, 'hành', 'other']] }], note: 'Chỉ một task đọc stream nên lời dặn nào vào trước được làm trước.' }], keys: { run: 'Thêm trứng', other: 'Bỏ hành', wait: 'Đang chờ' } }] }],
  quiz: [
    { q: 'Bạn theo dõi vị trí để vẽ một chấm trên bản đồ. Chính sách đệm nào hợp nhất?', a: ['«.unbounded»', '«.bufferingNewest(1)»', '«.bufferingOldest(1)»'], c: 1, w: 'Vị trí cũ không còn ý nghĩa, chỉ cần vị trí mới nhất.' },
    { q: 'Quên gọi «finish()» thì sao?', a: ['«for await» chờ mãi, trừ khi task bị huỷ', 'Stream tự đóng khi continuation được giải phóng', 'Stream tự đóng khi bộ đệm trống'], c: 0, w: 'Vòng lặp không tự biết là đã hết giá trị, kể cả khi continuation không còn ai giữ.' },
    { q: 'Mỗi lần bấm nút, app tạo một Task để gửi lời dặn xuống bếp. Bấm “thêm trứng” rồi “bỏ hành”, có lúc bếp nhận ngược. Sửa thế nào?', a: ['Cho task tạo sau một độ ưu tiên thấp hơn task trước', 'Bỏ lời dặn vào một «AsyncStream» cho một task đọc', 'Chờ 0,1 giây rồi mới gửi lời dặn thứ hai xuống bếp'], c: 1, w: 'Độ ưu tiên chỉ là gợi ý, còn chờ một chút thì chỉ làm lỗi hiếm đi. Một task đọc một stream mới giữ đúng thứ tự.' },
    { q: 'Đã đóng màn hình bản đồ mà biểu tượng định vị trên iPhone vẫn sáng. Stream bọc GPS thiếu gì?', a: ['«onTermination» để tắt GPS', '«finish()» sau mỗi lần «yield»', '«bufferingNewest(1)» để bỏ vị trí cũ'], c: 0, w: 'Khi vòng «for» dừng hoặc task bị huỷ, stream gọi «onTermination». Đó là lúc tắt GPS, gỡ delegate hay đóng kết nối.' }]
},
{
  id: 'cau-noi', name: 'NotificationCenter và Combine', sum: 'Đưa thông báo, publisher và dữ liệu theo trang về cùng một vòng for await.',
  steps: [
    { t: 'Nghe thông báo bằng for await', s: 'Thông báo', g: 'm', d: [`
«NotificationCenter» có sẵn một AsyncSequence cho mỗi loại thông báo, và bạn nghe nó y như nghe một «AsyncStream»:`, swift({ run: '[7]', go: 'let board = Board()\nlet listening = Task { await board.listen() }\ntry await Task.sleep(for: .milliseconds(50))\nNotificationCenter.default.post(\n    name: .orderReady, object: nil, userInfo: ["id": 7])\ntry await Task.sleep(for: .milliseconds(50))\nlistening.cancel()\nprint(board.ready)' })`
extension Notification.Name {
    static let orderReady = Notification.Name("orderReady")
}

@MainActor
final class Board {
    var ready: [Int] = []

    func listen() async {
        let ids = NotificationCenter.default
            .notifications(named: .orderReady)
            .compactMap { $0.userInfo?["id"] as? Int }

        for await id in ids { ready.append(id) }
    }
}`, `
- **Huỷ task là ngừng nghe.** Không còn «removeObserver» để mà quên.
- «Notification» không phải Sendable. Bạn lấy phần dữ liệu cần dùng ra ngay trong «compactMap», rồi mới đem đi nơi khác.
- Thông báo phát ra khi chưa ai nghe thì mất, nên bạn hãy nghe trước rồi mới làm việc sinh ra thông báo.

~ Loa gọi món chỉ có ích cho người đang ngồi nghe. Số vừa gọi xong thì không ai đọc lại.

Từ Swift 6.2 (cần iOS 26), thông báo có **kiểu riêng** nên bạn khỏi phải lục «userInfo»:`, swift({ min: 6.2, run: 'Món số 7', go: 'let listening = Task { await listen() }\ntry await Task.sleep(for: .milliseconds(50))\nNotificationCenter.default.post(OrderReady(id: 7))\ntry await Task.sleep(for: .milliseconds(50))\nlistening.cancel()' })`
struct OrderReady: NotificationCenter.AsyncMessage {
    typealias Subject = NSObject   // kiểu của nơi phát
    let id: Int
}

func listen() async {
    let center = NotificationCenter.default
    for await message in center.messages(for: OrderReady.self) {
        print("Món số", message.id)
    }
}`],
      v: ['trace', { title: 'Ai nghe được số nào?', at: 2, code: swift`
let board = Board()
callOut(1)

let listening = Task { await board.listen() }
try await Task.sleep(for: .milliseconds(50))
callOut(7)
try await Task.sleep(for: .milliseconds(50))

listening.cancel()
callOut(8)
print(board.ready)`, frames: [
        { l: [1], s: { nghe: 'chưa nghe', 1: 'bếp', 7: 'bếp', 8: 'bếp' }, n: 'Bảng gọi món đã có, nhưng **chưa ai nghe** loa.' },
        { l: [2], s: { nghe: 'chưa nghe', 1: 'mất', 7: 'bếp', 8: 'bếp' }, n: 'Loa gọi số 1. Không ai nghe nên thông báo trôi mất, không được giữ lại cho người tới sau.' },
        { l: [4, 5], s: { nghe: 'đang nghe', 1: 'mất', 7: 'bếp', 8: 'bếp' }, n: '«listen()» bắt đầu. Vòng for tạm dừng để chờ thông báo, không giữ thread nào.' },
        { l: [6, 7], s: { nghe: 'đang nghe', 1: 'mất', 7: 'bảng', 8: 'bếp' }, n: 'Loa gọi số 7. Vòng for thức dậy, «compactMap» lấy số ra, rồi số được ghi lên bảng.' },
        { l: [9], s: { nghe: 'đã huỷ', 1: 'mất', 7: 'bảng', 8: 'bếp' }, n: 'Khi huỷ task, vòng for kết thúc và việc nghe cũng được gỡ theo.' },
        { l: [10, 11], s: { nghe: 'đã huỷ', 1: 'mất', 7: 'bảng', 8: 'mất' }, o: '[7]', n: 'Số 8 phát ra khi không còn ai nghe, nên bảng chỉ có số 7.' }] }] },
    { t: 'Đọc publisher của Combine bằng .values', s: '.values', g: 'm', d: [`
Bạn không phải viết lại hết Combine trong một ngày. Publisher nào cũng có «.values» để biến nó thành một AsyncSequence. Chỉ cần cẩn thận một điều là «.values» xin **từng giá trị một**. Lúc vòng for đang bận thì không ai xin, và «PassthroughSubject» bỏ luôn giá trị vừa phát.`, swift({ title: 'Có bộ đệm nên không mất đơn', run: 'Nấu xong đơn 1\nNấu xong đơn 2\nNấu xong đơn 3', go: 'let kitchen = Kitchen()\nlet shift = Task { await kitchen.listen() }\ntry await Task.sleep(for: .milliseconds(50))\nfor id in 1...3 { kitchen.orders.send(Order(id: id)) }\ntry await Task.sleep(for: .milliseconds(600))\nshift.cancel()' })`
import Combine

@MainActor
final class Kitchen {
    let orders = PassthroughSubject<Order, Never>()

    func listen() async {
        let queue = orders
            .buffer(size: 100, prefetch: .byRequest,
                    whenFull: .dropOldest)
            .values
        for await order in queue { await cook(order) }
    }
}`, `
- «CurrentValueSubject» và «@Published» giữ lại **giá trị mới nhất**, nhưng các giá trị ở giữa vẫn mất.
- Với publisher có thể báo lỗi, bạn viết «for try await».
- Huỷ task là huỷ luôn việc đăng ký, không cần giữ «AnyCancellable».

~ Người phục vụ đang bưng phở thì khách gọi gì cũng không nghe. «.buffer» là cuốn sổ đặt sẵn ở quầy để khách ghi vào, rảnh tay thì ra đọc.`],
      v: ['timeline', { title: 'Mỗi giây một đơn, mỗi đơn nấu 2,5 giây', keys: { run: 'Được nấu', block: 'Bị mất', wait: 'Chờ đơn kế tiếp' }, modes: [
        { name: '.values', lanes: [{ n: 'Nguồn phát đơn', segs: [[0, .7, '1', 'run'], [1, .7, '2', 'block'], [2, .7, '3', 'block'], [3, .7, '4', 'run'], [4, .7, '5', 'block']] }, { n: 'Vòng for (bếp)', segs: [[0, 2.5, 'Đơn 1', 'run'], [2.5, .5, '', 'wait'], [3, 2.5, 'Đơn 4', 'run']] }], note: 'Bếp chỉ nấu được đơn 1 và 4. Đơn 2, 3, 5 tới đúng lúc bếp bận nên **mất hẳn**, và không có lỗi nào báo cho bạn.' },
        { name: '.buffer(…).values', lanes: [{ n: 'Nguồn phát đơn', segs: [[0, .7, '1', 'run'], [1, .7, '2', 'run'], [2, .7, '3', 'run'], [3, .7, '4', 'run'], [4, .7, '5', 'run']] }, { n: 'Vòng for (bếp)', segs: [1, 2, 3, 4, 5].map((k, i) => [i * 2.5, 2.5, `Đơn ${k}`, 'run']) }], note: 'Đơn tới lúc bếp bận thì nằm trong bộ đệm. Bếp nấu chậm hơn, nhưng **không sót đơn nào**.' }] }] },
    { t: 'Bảng đổi từ Combine', s: 'Bảng đổi', g: 't', d: [`
Bạn sửa tới đâu thì đổi tới đó. Đoạn Combine nào đang chạy tốt và không đụng tới actor thì cứ để yên.

<div class="wrap"><table class="stack"><thead><tr><th>Trong Combine</th><th>Viết lại thành</th></tr></thead><tbody>
<tr><td>«Future»</td><td>Hàm «async»</td></tr>
<tr><td>«sink { … }»</td><td>«for await» trong một task</td></tr>
<tr><td>«AnyCancellable»</td><td>«Task» và «cancel()», hoặc «.task» của SwiftUI</td></tr>
<tr><td>«PassthroughSubject»</td><td>«AsyncStream» (chương 15)</td></tr>
<tr><td>«CurrentValueSubject»<br>«@Published»</td><td>«@Observable», hoặc «Observations» ở bước 6</td></tr>
<tr><td>«map», «filter», «compactMap»</td><td>Có sẵn trên mọi AsyncSequence</td></tr>
<tr><td>«tryMap», «catch»</td><td>«throws» và «do / catch»</td></tr>
<tr><td>«merge», «zip», «combineLatest», «debounce», «removeDuplicates»</td><td>Gói AsyncAlgorithms ở bước 4</td></tr>
<tr><td>«Timer.publish»</td><td>Vòng lặp có «Task.sleep», hoặc «AsyncTimerSequence» của gói trên</td></tr>
<tr><td>«receive(on: RunLoop.main)»</td><td>«@MainActor»</td></tr>
<tr><td>«eraseToAnyPublisher()»</td><td>«some AsyncSequence<Dish, Never>» (iOS 18)</td></tr>
</tbody></table></div>`] },
    { t: 'Ghép nhiều nguồn', s: 'Ghép nguồn', g: 'c', d: [`
Khi cần nghe hai nguồn cùng lúc, bạn dùng gói chính thức **AsyncAlgorithms**. Trong Xcode, chọn File, Add Package Dependencies rồi dán địa chỉ «https://github.com/apple/swift-async-algorithms».`, swift({ skip: 'cần gói AsyncAlgorithms', title: 'Hai cửa nhận đơn, một bếp' })`
import AsyncAlgorithms

// phoneOrders, webOrders: hai AsyncStream<Order>
for await order in merge(phoneOrders, webOrders) {
    await cook(order)
}`, `
- «merge» cho bên nào có trước ra trước.
- «zip» ghép cặp theo thứ tự, nên bên nhanh phải chờ bên chậm.
- «combineLatest» thì bên nào có giá trị mới cũng ra một cặp, kèm giá trị mới nhất của bên kia.

Gói này còn có «debounce(for:)», «removeDuplicates()», «chunks(ofCount:)» và «AsyncTimerSequence».

~ «zip» là suất phở kèm trà, thiếu trà thì phở đứng chờ. «combineLatest» là màn hình tính tiền, đổi giá hay đổi số lượng thì tổng cũng được tính lại.`],
      v: ['ops', { title: 'Bấm cho từng bên ra món', hint: 'Bạn thử cho phở ra hai bát liền, rồi mới tới trà.' }] },
    { t: 'Tự viết một AsyncSequence', s: 'Tự viết', g: 'm', d: [`
«for await» chỉ là cách viết gọn của việc gọi «next()», chờ kết quả, chạy thân vòng lặp, rồi lặp lại tới khi nhận «nil». Kiểu nào cho ra một iterator có hàm «next()» như vậy đều dùng được.

- **Kéo**, như ở đây, là khi bên nhận cần thì mới lấy, nên không phải đệm gì cả. Cách này hợp với tải theo trang hay đọc file từng phần.
- **Đẩy**, như «AsyncStream», là khi nguồn tự nhả dữ liệu, nên bên nhận chậm thì phải có bộ đệm. Cách này hợp với vị trí, thông báo, sự kiện.

~ Khách ăn xong mới gọi thêm, nên bếp không nấu thừa bát nào.`],
      v: ['trace', { title: 'Tải menu theo từng trang', code: swift`
struct MenuPages: AsyncSequence {
    struct AsyncIterator: AsyncIteratorProtocol {
        var page = 1

        mutating func next() async throws -> [String]? {
            defer { page += 1 }
            return try await loadPage(page)
        }
    }

    func makeAsyncIterator() -> AsyncIterator {
        AsyncIterator()
    }
}

for try await dishes in MenuPages() {
    print(dishes)
    if dishes.contains("Cơm") { break }
}`, frames: [
        { l: [11, 12, 16], s: { page: '1', for: 'bắt đầu', 1: 'kho', 2: 'kho', 3: 'kho' }, n: 'Vòng for xin một iterator. **Chưa tải gì cả.**' },
        { l: [5, 6, 7, 16], s: { page: '1', for: 'chờ next()', 1: 'đường', 2: 'kho', 3: 'kho' }, o: 'Tải trang 1', n: 'Mỗi lượt lặp gọi «next()» một lần, rồi tạm dừng chờ trang về.' },
        { l: [16, 17], s: { page: '2', for: 'chạy thân', 1: 'khách', 2: 'kho', 3: 'kho' }, o: '["Phở", "Bún"]', n: '«next()» trả về trang 1. Trong lúc thân vòng lặp chạy, không ai tải trang 2.' },
        { l: [5, 6, 7, 16], s: { page: '2', for: 'chờ next()', 1: 'khách', 2: 'đường', 3: 'kho' }, o: 'Tải trang 2', n: 'Thân chạy xong thì mới tới lượt «next()» kế tiếp.' },
        { l: [17, 18], s: { page: '3', for: 'đã dừng', 1: 'khách', 2: 'khách', 3: 'kho' }, o: '["Cơm", "Bánh mì"]', n: 'Thấy món cần tìm thì «break». Không ai gọi «next()» nữa nên **trang 3 không bao giờ được tải**.' }] }] },
    { t: 'Một nguồn, nhiều người nghe', s: 'Nhiều người nghe', g: 'v', d: [`
Một «AsyncStream» chỉ dành cho **một** vòng for. Khi hai vòng for cùng đọc, mỗi phần tử chỉ tới một bên nên không ai nhận đủ. Muốn ai cũng có thì bạn phát cho mỗi người một stream riêng:`, swift({ run: 'Bếp nhận 42\nThu ngân nhận 42', go: 'let board = OrderBoard()\nlet kitchen = await board.orders()\nlet cashier = await board.orders()\nawait board.add(42)\nfor await order in kitchen { print("Bếp nhận", order); break }\nfor await order in cashier { print("Thu ngân nhận", order); break }' })`
actor OrderBoard {
    private var listeners:
        [UUID: AsyncStream<Int>.Continuation] = [:]

    func orders() -> AsyncStream<Int> {
        let (stream, continuation) =
            AsyncStream.makeStream(of: Int.self)
        let id = UUID()
        listeners[id] = continuation
        continuation.onTermination = { _ in
            Task { await self.remove(id) }
        }
        return stream
    }

    func add(_ order: Int) {
        for listener in listeners.values {
            listener.yield(order)
        }
    }

    private func remove(_ id: UUID) { listeners[id] = nil }
}`, `
- Gói AsyncAlgorithms có sẵn «share()» cho việc này (từ bản 1.1, cần iOS 18).
- Nếu chỉ cần **trạng thái mới nhất** thì đừng dùng stream, hãy dùng «@Observable». Ở ngoài SwiftUI, bạn viết «for await n in Observations({ cart.count })» (Swift 6.2, iOS 26).

~ Một tờ phiếu chỉ đưa được cho một người. Muốn bếp và thu ngân cùng có thì viết hai tờ.`],
      v: ['cast', { title: 'Đơn này tới tay ai?' }] }],
  quiz: [
    { q: 'Vòng «for await» đọc «subject.values» và đang nấu đơn 1. «PassthroughSubject» phát đơn 2. Chuyện gì xảy ra với đơn 2?', a: ['Được nấu ngay khi xong đơn 1', 'Mất, không có lỗi nào báo', 'App crash'], c: 1, w: '«.values» chỉ xin từng giá trị một. Nếu thêm «.buffer» trước «.values» thì đơn 2 mới được giữ lại.' },
    { q: 'Hai vòng «for» cùng đọc một «AsyncStream» phát ra 1, 2, 3, 4. Mỗi vòng nhận được gì?', a: ['Đủ cả bốn số, theo đúng thứ tự', 'Một phần, vì hai vòng chia nhau bốn số', 'Không gì cả, vì lỗi biên dịch'], c: 1, w: 'Mỗi phần tử chỉ được giao một lần. Muốn ai cũng nhận đủ thì cho mỗi người nghe một stream, hoặc dùng «share()».' },
    { q: 'Màn hình tính tiền phải cập nhật mỗi khi giá hoặc số lượng đổi. Bạn dùng gì?', a: ['Dùng «merge» để gộp hai nguồn', 'Dùng «zip» để ghép từng cặp một', 'Dùng «combineLatest»'], c: 2, w: '«zip» chờ đủ cặp nên khi chỉ giá đổi thì chưa ra gì. Còn «merge» ra từng giá trị rời, không kèm giá trị của bên kia.' }]
},
{
  id: 'swiftui', name: 'Dùng trong SwiftUI và UIKit', sum: 'Tải dữ liệu theo vòng đời màn hình, tìm kiếm khi đang gõ, và những đoạn code chạy ngoài main thread.',
  steps: [
    { t: 'Tải dữ liệu bằng .task', s: '.task', g: 'm', d: [`
Mở màn hình thì phải tải dữ liệu, còn thoát ra giữa chừng thì phải dừng tải. «.task» lo cả hai: nó bắt đầu khi view xuất hiện và **tự huỷ** khi view biến mất.

~ Khách đứng dậy ra về thì phiếu của bàn đó được gỡ ngay, bếp khỏi nấu tiếp.`, swift({ go: 'let model = MenuModel()\nawait model.load()\nprint(model.dishes.map { $0.name })' })`
import Observation

@MainActor @Observable
final class MenuModel {
    var dishes: [Dish] = []
    var failed = false

    func load() async {
        do {
            dishes = try await api.menu(of: 1)
        } catch is CancellationError {
            // view đã rời màn hình
        } catch URLError.cancelled {
            // cũng là bị huỷ, do URLSession báo
        } catch {
            failed = true
        }
    }
}`, swift({ lib: 1 })`
import SwiftUI

struct MenuView: View {
    @State private var model = MenuModel()

    var body: some View {
        List(model.dishes) { Text($0.name) }
            .task { await model.load() }
            .refreshable { await model.load() }
            .alert("Không tải được menu",
                   isPresented: $model.failed) {}
    }
}`, `
- «.task» thay cho «onAppear { Task { } }», vốn không tự huỷ.
- «.refreshable» giữ vòng xoay tới khi hàm async xong.
- «Button» nhận closure đồng bộ, nên ở đó vẫn cần «Task { }».

Kiểu «View» thuộc MainActor, nên khi gọi hàm «@MainActor» từ «body» và «.task» thì không phải chuyển sang nơi khác.

Các đoạn SwiftUI và UIKit trong chương này cần một dự án **App**. Bạn bấm Sao chép rồi dán vào một file mới. View SwiftUI thì xem ngay được trong Preview.`],
      v: ['timeline', { title: 'Mở màn hình rồi thoát ra sớm', modes: [
        { name: '.task', lanes: [{ n: 'Màn hình', segs: [[0, 3, 'Đang hiện', 'run']] }, { n: 'load()', segs: [[0, 3, 'Đang tải', 'other'], [3, 0.4, '', 'block']] }], note: 'Khi view biến mất, task bị huỷ theo và request dừng ngay.' },
        { name: 'onAppear + Task', lanes: [{ n: 'Màn hình', segs: [[0, 3, 'Đang hiện', 'run']] }, { n: 'load()', segs: [[0, 6, 'Vẫn tải, không ai xem', 'other']] }], note: 'Task không biết view đã biến mất nên tốn mạng, tốn pin và giữ model trong bộ nhớ.' }], keys: { run: 'Màn hình', other: 'Đang tải', block: 'Bị huỷ' } }] },
    { t: 'Tìm kiếm khi đang gõ', s: 'Debounce', g: 'm', d: [`
«.task(id:)» huỷ task cũ và chạy task mới mỗi khi «id» đổi. Ghép nó với «Task.sleep» là bạn có ngay **debounce**:`, swift({ lib: 1 })`
import SwiftUI

struct SearchView: View {
    @State private var query = ""
    @State private var results: [Dish] = []

    var body: some View {
        List(results) { Text($0.name) }
            .searchable(text: $query)
            .task(id: query) { await search() }
    }

    func search() async {
        if query.isEmpty { results = []; return }
        do {
            // gõ tiếp thì bị huỷ ngay ở dòng này
            try await Task.sleep(for: .seconds(0.3))
            results = try await api.search(query)
        } catch {
            // bị huỷ hoặc lỗi mạng: giữ kết quả đang có
        }
    }
}`, `
Nhờ vậy bạn tránh được hai lỗi hay gặp ở ô tìm kiếm, là gửi quá nhiều request và để kết quả cũ về muộn đè lên kết quả mới. Ở ngoài SwiftUI, gói AsyncAlgorithms có sẵn «debounce(for:)» (chương 16).

Debounce đợi người dùng dừng hẳn rồi mới chạy. Với dữ liệu tới liên tục không nghỉ, như vị trí khi đang chạy xe, bạn cần **throttle**, tức là mỗi khoảng thời gian chỉ lấy một giá trị. Cách gọn nhất là đọc một stream có «bufferingNewest(1)» (chương 15), và ngủ một nhịp ở cuối mỗi vòng lặp. Giá trị tới trong lúc ngủ thì bỏ qua, chỉ giữ cái mới nhất.`],
      v: ['debounce', { title: 'Mỗi phím bấm huỷ task trước', hint: 'Mô phỏng chờ 600 ms để bạn kịp nhìn.' }] },
    { t: 'Closure nào của SwiftUI chạy ngoài main thread', s: 'Ngoài main thread', g: 'v', d: [`
Hầu hết code trong «View» chạy trên main thread, kể cả «.task», «.refreshable» và action của «Button». Nhưng để cuộn và chạy animation cho mượt, SwiftUI có thể gọi vài đoạn code của bạn **từ thread khác**:

- closure của «visualEffect»,
- closure **đầu tiên** của «onGeometryChange»,
- hàm «path(in:)» của «Shape», và các hàm của «Layout».

Những đoạn đó không ở MainActor nên không đọc thẳng «@State» được. Nếu cố đọc, bạn sẽ gặp câu “main actor-isolated property 'pulse' can not be referenced from a Sendable closure”. Cách sửa là chép giá trị vào closure bằng «[pulse]»:`, swift({ lib: 1 })`
import SwiftUI

struct HotLabel: View {
    @State private var pulse = false

    var body: some View {
        Text("Phở nóng")
            // [pulse]: đem theo một bản sao
            .visualEffect { [pulse] content, _ in
                content.blur(radius: pulse ? 4 : 0)
            }
            .onTapGesture {
                withAnimation { pulse.toggle() }
            }
    }
}`, `
- Closure đem theo nên là những giá trị nhỏ và Sendable, như số, chữ, màu. Đừng gọi hàm của model trong đó, hãy tính trước ở «body».
- Trong dự án Swift 6 có MainActor mặc định, kiểu «Shape» tự viết phải ghi «nonisolated struct».
- Muốn biết một closure thuộc loại nào thì xem khai báo của nó. Có chữ «@Sendable» là nó có thể chạy ngoài main thread.

~ Người dựng rạp làm việc ngoài sân, không chạy vào quầy hỏi từng con số được. Bạn ghi sẵn kích thước ra giấy rồi đưa cho họ mang theo.`],
      v: ['sorter', { title: 'Đoạn này chạy ở đâu?', ask: 'Đoạn code này luôn chạy trên main thread, hay SwiftUI có thể gọi nó từ thread khác?', yes: 'Luôn ở main', no: 'Có thể khác', items: [
        { code: '.task {\n    await model.load()\n}', yes: true, why: 'Closure của «.task» thừa hưởng MainActor từ «body», nên gọi model thoải mái.' },
        { code: '.visualEffect { content, proxy in\n    content.offset(y: proxy.size.height / 2)\n}', yes: false, why: 'Hiệu ứng được tính lại ở từng khung hình khi cuộn, nên SwiftUI có thể làm việc đó ở thread khác.' },
        { code: 'Button("Gọi món") {\n    model.order()\n}', yes: true, why: 'Action của nút bấm luôn chạy trên main thread.' },
        { code: 'nonisolated struct Wave: Shape {\n    func path(in rect: CGRect) -> Path {\n        Path(ellipseIn: rect)\n    }\n}', yes: false, why: 'Khi hình có animation, «path(in:)» được gọi rất nhiều lần, nên SwiftUI có thể gọi nó từ thread khác.' },
        { code: '.onGeometryChange(for: CGFloat.self) {\n    $0.size.width\n} action: { newWidth in\n    width = newWidth   // dòng này\n}', yes: true, why: 'Closure đầu tiên đo kích thước và có thể ở thread khác. Còn «action» chạy trên main thread, nên gán «@State» ở đó được.' }] }] },
    { t: 'Giữ và huỷ task trong UIKit', s: 'UIKit', g: 'm', d: [`
UIKit không có «.task», nên bạn tự giữ task trong một thuộc tính và tự huỷ đúng lúc. Quên việc này ở danh sách ảnh là gặp ngay một lỗi quen mặt: cuộn nhanh thì ô của món này lại hiện ảnh của món kia, vì mỗi ô được dùng lại cho nhiều món.`, swift({ lib: 1 })`
import UIKit

final class PhotoCell: UICollectionViewCell {
    private let photo = UIImageView()
    private var loading: Task<Void, Never>?

    func show(_ url: URL) {
        loading = Task {
            let data = try? await fetchImage(url)
            // ảnh về đúng lúc vừa bị huỷ thì bỏ
            if let data, !Task.isCancelled {
                photo.image = UIImage(data: data)
            }
        }
    }

    // ô sắp được dùng cho món khác
    override func prepareForReuse() {
        super.prepareForReuse()
        loading?.cancel()
        photo.image = nil
    }
}`, `
- Các lớp của UIKit đều thuộc MainActor. «Task { }» viết trong đó cũng chạy trên main thread, nên gán «photo.image» được ngay.
- Với «UIViewController», bạn làm y như vậy: tạo task trong «viewWillAppear», huỷ trong «viewDidDisappear».

! Đừng trông vào «deinit» để huỷ. Task đang giữ «self», nên chừng nào nó chưa xong thì «deinit» còn chưa chạy.`],
      v: ['timeline', { title: 'Cuộn nhanh, một ô dùng cho hai món', modes: [
        { name: 'Có huỷ', lanes: [{ n: 'Ô số 1', segs: [[0, 2, 'Món Phở', 'run'], [2, 5, 'Món Bún', 'other']] }, { n: 'Tải ảnh Phở', segs: [[0, 2, 'Đang tải', 'run'], [2, 0.4, '', 'block']] }, { n: 'Tải ảnh Bún', segs: [[2, 2, 'Đang tải', 'other']] }], note: 'Ô được dùng lại thì lượt tải cũ bị huỷ. Giây thứ 4 ảnh Bún về và ở yên đó.' },
        { name: 'Không huỷ', lanes: [{ n: 'Ô số 1', segs: [[0, 2, 'Món Phở', 'run'], [2, 5, 'Món Bún', 'other']] }, { n: 'Tải ảnh Phở', segs: [[0, 5.5, 'Mạng chậm, vẫn tải', 'run']] }, { n: 'Tải ảnh Bún', segs: [[2, 2, 'Đang tải', 'other']] }], note: 'Ảnh Phở về sau cùng, ở giây 5,5, và **đè lên** ảnh Bún. Người dùng thấy sai ảnh.' }], keys: { run: 'Món Phở', other: 'Món Bún', block: 'Bị huỷ' } }] }],
  quiz: [
    { q: 'Người dùng rời màn hình khi «.task» đang tải. Chuyện gì xảy ra?', a: ['Task bị huỷ', 'Task chạy tiếp', 'App crash'], c: 0, w: '«.task» gắn với vòng đời view. «URLSession» nghe thấy huỷ và dừng request.' },
    { q: 'Trong «.task(id: query)», dòng nào tạo ra hiệu ứng debounce?', a: ['«api.search», vì nó tự gộp các request', '«Task.sleep», vì nó ném lỗi khi bị huỷ', '«.searchable», vì nó đợi gõ xong mới báo'], c: 1, w: 'Phím mới huỷ task cũ khi nó còn đang ngủ, nên request không bao giờ được gửi.' },
    { q: 'Trong «visualEffect», bạn đọc thẳng một «@State» và bị báo “can not be referenced from a Sendable closure”. Sửa thế nào?', a: ['Bọc closure trong «Task { @MainActor in }»', 'Ghi «[tên biến]» ở đầu closure để chép giá trị', 'Đổi «@State» thành «@Binding» ở view con'], c: 1, w: 'Closure đó có thể chạy ở thread khác, và phải trả lời ngay chứ không chờ được. Nó chỉ cần giá trị nên một bản sao là đủ.' },
    { q: 'Danh sách ảnh viết bằng UIKit, cuộn nhanh thì có ô hiện nhầm ảnh của món khác. Vì sao?', a: ['Ô được dùng lại mà lượt tải của món cũ chưa bị huỷ', '«UIImageView» không cập nhật được từ một Task', '«URLSession» trả ảnh về sai thứ tự nên phải tải lần lượt'], c: 0, w: 'Bạn giữ task trong ô rồi huỷ nó ở «prepareForReuse()». SwiftUI thì có «.task(id:)» lo việc này.' }]
});
