part('Tạo và huỷ task',
{
  id: 'async-let', name: 'async let', sum: 'Chạy cùng lúc một số việc biết trước.',
  steps: [
    { t: 'Bắt đầu trước, chờ sau', s: 'Chạy cùng lúc', g: 'c', d: [`
«async let» tạo một **task con** chạy ngay lập tức. Bạn chỉ «await» khi cần đến kết quả.`, swift({ go: 'print(try await servePho())' })`
func servePho() async throws -> Bowl {
    // cả ba bắt đầu ngay, không chờ nhau
    async let broth = heatBroth()
    async let noodles = boilNoodles()
    async let beef = sliceBeef()

    return try await Bowl(broth: broth,
                          noodles: noodles,
                          beef: beef)
}`, `
- «try await» viết ở chỗ **dùng** giá trị, không viết ở dòng khai báo.
- Tổng thời gian bằng việc **lâu nhất**, chứ không phải tổng các việc.
- Bạn dùng cách này khi biết trước số việc lúc viết code, kể cả khi kiểu trả về khác nhau.

~ Bật cả ba bếp một lượt rồi mới đứng đợi thì tô phở ra ngay sau nồi lâu nhất.

! Chỉ dùng khi các việc **độc lập** với nhau. Nếu B cần kết quả của A thì hai «await» tuần tự mới đúng.`],
      v: ['timeline', { title: 'Cùng một tô phở, hai cách viết', modes: [
        { name: 'async let', lanes: [{ n: 'servePho', segs: [[0, 4, 'Chờ cả ba', 'wait'], [4, 0.5, 'Bày', 'run']] }, { n: 'heatBroth', segs: [[0, 4, 'Nước dùng', 'run']] }, { n: 'boilNoodles', segs: [[0, 3, 'Bánh phở', 'run']] }, { n: 'sliceBeef', segs: [[0, 2, 'Thịt bò', 'run']] }], note: 'Việc lâu nhất mất 4 giây, cộng 0,5 giây bày tô là **4,5 giây**.' },
        { name: 'await lần lượt', lanes: [{ n: 'servePho', segs: [[0, 9, 'Chờ từng việc', 'wait'], [9, 0.5, '', 'run']] }, { n: 'heatBroth', segs: [[0, 4, 'Nước dùng', 'run']] }, { n: 'boilNoodles', segs: [[4, 3, 'Bánh phở', 'run']] }, { n: 'sliceBeef', segs: [[7, 2, 'Thịt bò', 'run']] }], note: 'Tổng là 4 + 3 + 2 + 0,5 = **9,5 giây**.' }] }] },
    { t: 'Task con không sống lâu hơn scope', s: 'Trong scope', g: 'k', d: [`
Cách này gọi là **structured** (có cấu trúc) vì giống như biến cục bộ, task con gắn với cặp ngoặc «{ }» nơi nó sinh ra, gọi là **scope**. Scope chỉ kết thúc khi **mọi** task con đã kết thúc.

Bạn được sẵn ba điều mà không phải làm gì thêm:

- Không có task nào bị bỏ quên chạy ngầm.
- Lỗi từ task con luôn có đường lên task cha.
- Huỷ cha thì con tự nhận cờ huỷ (chương 7).

Nếu thoát scope mà chưa «await» một «async let», Swift tự **huỷ rồi chờ** nó kết thúc:`, swift({ go: 'print(try await quickServe())', run: 'Gói quà: bị huỷ\nBroth()' })`
func quickServe() async throws -> Broth {
    async let broth = heatBroth()
    // không ai await gift: trình biên dịch cảnh báo
    async let gift = wrapGift()
    return try await broth
    // gift bị huỷ, hàm chờ nó dừng hẳn rồi mới trả về
}`, `
! Vì vậy «async let» không dùng để “bắn rồi quên” được. Nếu «wrapGift» lờ đi việc huỷ, nó vẫn làm hàm trả về chậm.`],
      v: ['trace', { title: 'sliceBeef ném lỗi', code: swift({ go: 'print(try await serve())' })`
func serve() async throws -> Bowl {
    async let broth = heatBroth()
    async let beef = sliceBeef()
    let meat = try await beef
    return try await Bowl(broth: broth, beef: meat)
}`, frames: [
        { l: [2], s: { serve: 'chạy', broth: 'đang chạy', beef: 'chưa có' }, n: 'Tạo task con đầu tiên.' },
        { l: [3], s: { serve: 'chạy', broth: 'đang chạy', beef: 'đang chạy' }, n: 'Hàm tạo task con thứ hai. Giờ có ba luồng công việc cùng tiến triển.' },
        { l: [4], s: { serve: 'tạm dừng', broth: 'đang chạy', beef: 'ném lỗi' }, n: 'Hết thịt! Lỗi được ném ra đúng tại dòng «try await beef».' },
        { l: [4, 6], s: { serve: 'đang thoát scope', broth: 'nhận cờ huỷ', beef: 'kết thúc' }, n: 'Hàm thoát vì lỗi. «broth» chưa được «await» nên bị huỷ tự động.' },
        { l: [6], s: { serve: 'ném lỗi ra ngoài', broth: 'kết thúc', beef: 'kết thúc' }, n: 'Sau khi «broth» kết thúc hẳn, lỗi mới tới nơi gọi. Lúc này không còn gì chạy ngầm.' }] }] }],
  quiz: [
    { q: 'async let image = download(). Việc tải bắt đầu khi nào?', a: ['Khi gặp await image', 'Ngay tại dòng khai báo', 'Khi hàm kết thúc'], c: 1, w: 'Task con được tạo ngay, còn await chỉ để lấy kết quả.' },
    { q: 'Thoát hàm mà chưa await một async let thì sao?', a: ['Nó chạy tiếp ngầm tới khi xong', 'Trình biên dịch báo lỗi thiếu await', 'Nó bị huỷ và được chờ kết thúc'], c: 2, w: 'Structured concurrency bảo đảm task con không sống lâu hơn task cha.' }]
},
{
  id: 'task-group', name: 'TaskGroup', sum: 'Số việc chỉ biết lúc chạy, và cách giới hạn chúng.',
  steps: [
    { t: 'Khi số việc là động', s: 'Số việc động', g: 'c', d: [`
Với một mảng 20 URL, bạn không thể viết 20 dòng «async let». Lúc này ta dùng **task group**, gồm một vòng lặp thêm việc và một vòng lặp nhận kết quả.

Đoạn code trong mô phỏng có ba phần:

- «withThrowingTaskGroup(of: Int.self)» mở một group mà mỗi task con trả về một «Int». Nếu việc không ném lỗi thì dùng «withTaskGroup».
- «group.addTask { … }» thêm một task con, và task đó bắt đầu ngay.
- «for try await size in group» nhận từng kết quả, **ai xong trước tới trước**.

~ Chủ quán phát 20 phiếu cho cả bếp rồi đứng ở cửa sổ trả món, tô nào ra trước thì bưng trước.

! Bạn chỉ cộng vào «total» ở vòng lặp nhận kết quả, **không** cộng bên trong «addTask», vì các closure đó chạy song song. Viết sai thì Swift 6 báo lỗi (chương 8).`],
      v: ['trace', { title: 'Ba ảnh nặng nhẹ khác nhau', hint: 'Ảnh 3 nặng nhất nhưng được thêm đầu tiên.', code: swift({ go: 'print("Tổng", try await totalSize(of: photoURLs))' })`
func totalSize(of urls: [URL]) async throws -> Int {
    try await withThrowingTaskGroup(of: Int.self) { group in
        for url in urls {
            group.addTask {
                try await fetchImage(url).count
            }
        }
        var total = 0
        for try await size in group {
            print("Nhận", size)
            total += size
        }
        return total
    }
}`, frames: [
        { l: [3, 4, 5, 6], s: { 'Ảnh 3': 'đang tải', 'Ảnh 1': 'đang tải', 'Ảnh 2': 'đang tải', total: 'chưa có' }, n: 'Vòng «for» đầu chỉ **thêm** task con, nên chạy xong gần như tức thì.' },
        { l: [9, 10, 11], s: { 'Ảnh 3': 'đang tải', 'Ảnh 1': 'xong', 'Ảnh 2': 'đang tải', total: '100' }, o: 'Nhận 100', n: 'Ảnh 1 nhẹ nhất nên xong trước, dù được thêm thứ hai.' },
        { l: [9, 10, 11], s: { 'Ảnh 3': 'đang tải', 'Ảnh 1': 'xong', 'Ảnh 2': 'xong', total: '300' }, o: 'Nhận 200', n: 'Rồi tới ảnh 2.' },
        { l: [9, 10, 11], s: { 'Ảnh 3': 'xong', 'Ảnh 1': 'xong', 'Ảnh 2': 'xong', total: '600' }, o: 'Nhận 300', n: 'Cuối cùng là ảnh 3. Khi hết task con, vòng lặp tự kết thúc.' },
        { l: [13], s: { 'Ảnh 3': 'xong', 'Ảnh 1': 'xong', 'Ảnh 2': 'xong', total: '600' }, n: 'Ra khỏi group nghĩa là chắc chắn mọi task con đã kết thúc.' }] }] },
    { t: 'Kết quả này của việc nào?', s: 'Ghép kết quả', g: 'm', d: [`
Kết quả tới theo thứ tự hoàn thành, nên bạn cần biết nó thuộc về URL nào. Cách gọn nhất là cho mỗi task con trả về **một cặp** «(url, data)», rồi gom vào dictionary.

- Nếu cần một mảng đúng thứ tự ban đầu thì tra lại bằng «urls.compactMap { images[$0] }».
- Từ Swift 6.1 bạn bỏ được «of:», vì trình biên dịch tự suy ra kiểu từ «addTask».

~ Phiếu nào dán lên tô nấy, nên tô ra lộn xộn vẫn bưng đúng bàn.`],
      v: ['trace', { title: 'Gom vào dictionary', code: swift({ go: 'let images = try await load(photoURLs)\nprint(photoURLs.compactMap { images[$0]?.count })' })`
func load(_ urls: [URL]) async throws -> [URL: Data] {
    try await withThrowingTaskGroup { group in
        for url in urls {
            group.addTask {
                (url, try await fetchImage(url))
            }
        }
        var images: [URL: Data] = [:]
        for try await (url, data) in group {
            images[url] = data
        }
        return images
    }
}`, frames: [
        { l: [3, 4, 5, 6], s: { 'Đang tải': '3, 1, 2', images: 'chưa có' }, n: 'Mỗi task con cầm theo «url» của mình.' },
        { l: [9, 10], s: { 'Đang tải': '3, 2', images: '[1.jpg]' }, n: 'Cặp đầu tiên về là của «1.jpg». Có khoá đi kèm nên dữ liệu được cất đúng chỗ.' },
        { l: [9, 10], s: { 'Đang tải': '3', images: '[1.jpg, 2.jpg]' }, n: 'Chỉ thân group ghi vào «images», mỗi lần một cặp, nên không cần khoá.' },
        { l: [9, 10], s: { 'Đang tải': 'xong hết', images: '[1.jpg, 2.jpg, 3.jpg]' }, n: 'Đã đủ ba ảnh, và thứ tự về không còn quan trọng.' }] }] },
    { t: 'Giới hạn số việc cùng lúc', s: 'Giới hạn', g: 'm', d: [`
Thêm 5000 task tải cùng lúc sẽ ngốn bộ nhớ và làm server từ chối. TaskGroup không có tham số giới hạn, nhưng có một mẫu rất gọn: **thêm vài việc đầu, cứ xong một thì thêm một**.`, swift({ go: 'print(try await loadAll(photoURLs, limit: 2).count, "ảnh")' })`
func loadAll(
    _ urls: [URL], limit: Int = 4
) async throws -> [URL: Data] {
    try await withThrowingTaskGroup { group in
        // thêm vài việc đầu
        for url in urls.prefix(limit) {
            group.addTask {
                (url, try await fetchImage(url))
            }
        }
        var waiting = urls.dropFirst(limit)
        var images: [URL: Data] = [:]

        // xong một thì thêm một
        while let (url, data) = try await group.next() {
            images[url] = data
            if let next = waiting.popFirst() {
                group.addTask {
                    (next, try await fetchImage(next))
                }
            }
        }
        return images
    }
}`, `
«group.next()» lấy **một** kết quả, của việc nào xong trước. Khi hết việc, nó trả về «nil» và vòng «while» dừng.`],
      v: ['limit', { title: 'Tải 8 ảnh với số suất khác nhau', hint: 'Kéo để đổi giới hạn.' }] },
    { t: 'Lỗi, và nhóm không cần kết quả', s: 'Khi có lỗi', g: 'v', d: [`
Trong «withThrowingTaskGroup», khi một task con ném lỗi:

- Lỗi chỉ lộ ra khi bạn gọi «next()», «waitForAll()» hoặc duyệt «for try await». Nếu thêm task rồi không làm gì trong số đó thì **lỗi biến mất im lặng**.
- Nếu lỗi thoát khỏi thân group, các con còn lại bị **huỷ**, group **chờ** chúng, rồi mới ném lỗi ra ngoài.

Khi muốn “ảnh nào hỏng thì bỏ qua”, bạn bắt lỗi ngay trong task con:`, swift({ go: 'print(await loadAvailable(photoURLs).count, "ảnh")' })`
func loadAvailable(_ urls: [URL]) async -> [Data] {
    await withTaskGroup(of: Data?.self) { group in
        for url in urls {
            group.addTask { try? await fetchImage(url) }
        }
        var photos: [Data] = []
        for await photo in group {
            if let photo { photos.append(photo) }
        }
        return photos
    }
}`, `
Với một server chạy mãi mãi và không cần kết quả, bạn dùng **discarding group**. Nó giải phóng từng task con ngay khi xong, thay vì giữ kết quả chờ ai đó lấy. («AsyncStream» là một chuỗi giá trị đến dần, học ở chương 15.)`, swift({ go: 'let (orders, source) = AsyncStream.makeStream(of: Order.self)\nfor id in 1...2 { source.yield(Order(id: id)) }\nsource.finish()\nawait acceptOrders(orders)' })`
func acceptOrders(_ orders: AsyncStream<Order>) async {
    await withDiscardingTaskGroup { group in
        for await order in orders {
            group.addTask { await cook(order) }
        }
    }
}`] }],
  quiz: [
    { q: 'Kết quả trong for await của group ra theo thứ tự nào?', a: ['Thứ tự addTask', 'Thứ tự hoàn thành', 'Ngẫu nhiên hoàn toàn'], c: 1, w: 'Nếu cần thứ tự ban đầu, bạn trả kèm chỉ số hoặc khoá rồi sắp lại.' },
    { q: 'Bạn cần tải 3 dữ liệu khác kiểu là hồ sơ, menu và khuyến mãi. Cách nào gọn nhất?', a: ['async let', 'TaskGroup', 'Ba Task.detached'], c: 0, w: 'Số việc cố định mà kiểu trả về khác nhau thì hợp nhất với async let.' }]
},
{
  id: 'task', name: 'Task và Task.detached', sum: 'Cầu nối từ code đồng bộ, và cái giá của tự do.',
  steps: [
    { t: 'Bước vào thế giới async', s: 'Từ nút bấm', g: 'k', d: [`
Nút bấm, delegate, «viewDidLoad» đều là code đồng bộ. Muốn gọi hàm async từ đó, bạn dùng «Task { }» để tạo một task mới.`, swift({ go: 'let screen = OrderScreen()\nscreen.didTapOrder()\ntry await Task.sleep(for: .milliseconds(300))\nprint(screen.status)' })`
@MainActor   // luôn chạy trên main thread (chương 10)
final class OrderScreen {
    private(set) var status = "Chưa đặt"

    func didTapOrder() {   // hàm đồng bộ
        Task {
            status = "Đang nấu"
            await cook(Order(id: 1))   // giao diện mượt
            status = "Xong"
        }
    }
}`, `
~ Nhân viên đứng quầy không bỏ khách để vào nấu được. Người đó viết một phiếu đưa vào bếp rồi tiếp khách khác. Có giữ cuống phiếu thì sau này mới hỏi được kết quả hay huỷ món.

Đây là **unstructured task**, nghĩa là nó không có cha và sống độc lập với scope tạo ra nó. Vì vậy bạn phải tự lo ba việc:

- **Lỗi**: ném lỗi bên trong mà không ai đọc «.value» thì lỗi biến mất. Từ Swift 6.4, trình biên dịch cảnh báo trường hợp này (SE-0520).
- **Huỷ**: bạn phải giữ biến task rồi gọi «cancel()».
- **Vòng đời**: closure giữ «self» tới khi task xong.`, swift({ title: 'Giữ cuống phiếu', go: 'print(broth)' })`
let task = Task { try await heatBroth() }

// đợi kết quả, nhận cả lỗi nếu có
let broth = try await task.value

// không cần nữa thì xin huỷ (chương 7)
task.cancel()`],
      v: ['timeline', { title: 'Task con và Task độc lập', modes: [
        { name: 'async let', lanes: [{ n: 'Hàm gọi', segs: [[0, 1, 'Chạy', 'run'], [1, 4, 'Chờ con kết thúc', 'wait'], [5, 1, 'Trả về', 'run']] }, { n: 'Task con', segs: [[0.5, 4.5, 'Nằm gọn trong hàm gọi', 'run']] }], note: 'Với task có cấu trúc, con luôn kết thúc **trước** khi hàm gọi trả về.' },
        { name: 'Task { }', lanes: [{ n: 'Hàm gọi', segs: [[0, 1.5, 'Chạy, trả về', 'run']] }, { n: 'Task mới', segs: [[0.5, 5.5, 'Sống tiếp, không ai trông', 'other']] }], note: 'Với task không cấu trúc, hàm gọi trả về ngay, còn task mới tự chạy tới hết.' }] }] },
    { t: 'Thừa hưởng hay cắt đứt', s: 'Thừa hưởng', g: 'c', d: [`
<div class="wrap"><table class="stack"><thead><tr><th>Thừa hưởng</th><th>async let, group</th><th>Task { }</th><th>Task.detached</th></tr></thead><tbody><tr><td>Actor nơi tạo</td><td>Không</td><td>Có, xem lưu ý</td><td>Không</td></tr><tr><td>Độ ưu tiên</td><td>Có</td><td>Có</td><td>Không</td></tr><tr><td>Task-local</td><td>Có</td><td>Có</td><td>Không</td></tr><tr><td>Huỷ từ cha</td><td>Có</td><td>Không</td><td>Không</td></tr></tbody></table></div>

Khi viết «Task { }» trong code «@MainActor», thân của nó **cũng chạy trên MainActor**. Như vậy tiện để cập nhật giao diện, nhưng tính toán nặng ở đó vẫn làm đơ app.`, swift({ title: 'Đưa phần nặng ra khỏi main thread', go: 'showThumbnail(for: Data(count: 100))\ntry await Task.sleep(for: .milliseconds(200))' })`
// việc nặng, không gắn với main thread
nonisolated func resize(_ photo: Data) -> Data {
    photo.prefix(50)
}

@MainActor
func showThumbnail(for photo: Data) {
    Task {
        // gọi thẳng resize(photo) ở đây thì đơ app
        let small = await Task.detached {
            resize(photo)   // chạy trên thread pool
        }.value
        display(small)      // trở lại main thread
    }
}`, `
Chữ «nonisolated» nghĩa là hàm không thuộc actor nào. Trong app mới của Xcode 26, nếu thiếu chữ này thì «resize» tự thuộc MainActor và không gọi được từ «Task.detached».

! Đừng dùng «Task.detached» theo phản xạ. Nó mất ưu tiên, mất task-local, và không tự huỷ theo task ngoài. Từ Swift 6.2, tách việc nặng ra một hàm «@concurrent» thường rõ ràng hơn (chương 12).

**Lưu ý về actor:** với «@MainActor» thì «Task { }» luôn thừa hưởng. Còn trong một «actor» thường (chương 9), nó chỉ thừa hưởng khi thân của nó có dùng «self» hoặc thành viên của actor.`],
      v: ['sorter', { title: 'Thân closure có chạy trên MainActor không?', ask: 'Đoạn code nằm trong một hàm @MainActor, còn resize là nonisolated.', yes: 'Có, MainActor', no: 'Không', items: [
        { code: 'Task {\n    label = "Xong"\n}', yes: true, why: '«Task { }» thừa hưởng actor của nơi tạo ra nó.' },
        { code: 'Task.detached {\n    resize(photo)\n}', yes: false, why: '«Task.detached» không thừa hưởng gì cả, chạy trên thread pool.' },
        { code: 'async let small = resize(photo)', yes: false, why: 'Biểu thức của «async let» không thừa hưởng actor nơi tạo.' },
        { code: 'Task { @MainActor in\n    label = "Xong"\n}', yes: true, why: 'Ghi rõ «@MainActor» thì luôn đúng, dù tạo từ đâu.' }] }] },
    { t: 'Độ ưu tiên và task-local', s: 'Ưu tiên', g: 'c', d: [`
**Độ ưu tiên** chỉ là gợi ý cho bộ lập lịch, không cam kết thứ tự. Từ cao xuống thấp có «.high» (bằng «.userInitiated»), «.medium», «.low» (bằng «.utility») và «.background».

Nếu một task ưu tiên cao chờ một task ưu tiên thấp, Swift **nâng** task thấp lên để tránh đảo ngược ưu tiên.

**Task-local** là giá trị đi theo cây task. Nó hợp cho mã truy vết hay ngữ cảnh log, bạn đừng dùng nó để truyền tham số ngầm.`, swift({ run: 'đơn 42: nấu xong' })`
enum Trace {
    @TaskLocal static var orderID = 0
}

func log(_ message: String) {
    print("đơn \(Trace.orderID): \(message)")
}

await Trace.$orderID.withValue(42) {
    // task con cũng thấy orderID = 42
    async let done: Void = log("nấu xong")
    await done
}`, `
Từ Swift 6.2 còn có «Task.immediate { }». Nó chạy ngay trên ngữ cảnh hiện tại tới điểm tạm dừng đầu tiên, thay vì xếp hàng.`] }],
  quiz: [
    { q: 'Bạn huỷ task A. Bên trong A đã tạo Task { B }. B có bị huỷ không?', a: ['Có, vì B được tạo bên trong A', 'Không, vì B không phải con của A', 'Có, nhưng chỉ khi A đang await B.value'], c: 1, w: 'Task { } không có cấu trúc. Chỉ async let và task group mới nhận lệnh huỷ từ cha.' },
    { q: 'Trong hàm @MainActor, viết Task { nặngCPU() }, app có đơ không?', a: ['Không, vì Task luôn chạy ở background', 'Có, vì thân Task vẫn trên MainActor', 'Không, miễn là hàm đó không ném lỗi'], c: 1, w: 'Task { } thừa hưởng MainActor. Hãy tách việc nặng ra hàm @concurrent hoặc Task.detached.' }]
},
{
  id: 'cancellation', name: 'Huỷ task', sum: 'Huỷ là lời đề nghị: ai gửi, ai nghe, ai dọn dẹp.',
  steps: [
    { t: 'Huỷ là hợp tác', s: 'Cờ huỷ', g: 'k', d: [`
«cancel()» không giết task mà chỉ bật một **cờ**. Task phải tự kiểm tra và tự dừng, nhờ vậy nó kịp dọn dẹp.

Cờ này lan **từ cha xuống con** trong cây structured, và không bao giờ lan ngược lên.

~ Khi khách huỷ đơn, phục vụ gạch phiếu. Đầu bếp nhìn phiếu trước mỗi công đoạn, thấy gạch thì tắt bếp và cất nguyên liệu. Ai không nhìn phiếu thì vẫn nấu tới cùng.`, swift({ go: 'print(try await process([Data(count: 100), Data(count: 80)]))' })`
func process(_ photos: [Data]) async throws -> [Data] {
    var result: [Data] = []
    for photo in photos {
        // ném CancellationError nếu đã bị huỷ
        try Task.checkCancellation()
        result.append(resize(photo))
    }
    return result
}`, `
Nếu muốn trả về phần đã làm được, bạn dùng «if Task.isCancelled { break }».

«Task.sleep», «URLSession» và nhiều API của hệ thống đã tự nghe cờ huỷ và ném lỗi sớm.`],
      v: ['tree', { title: 'Cờ huỷ đi trong cây task', hint: 'Bạn thử cả khi tắt ô kiểm tra huỷ.' }] },
    { t: 'Phản ứng ngay khi bị huỷ', s: 'onCancel', g: 'm', d: [`
Kiểm tra cờ chỉ có tác dụng khi code đang chạy. Nếu task đang **tạm dừng** chờ một API kiểu cũ, dùng «withTaskCancellationHandler» để được báo tức thì:`,
      swift({ go: 'let job = Task { try await download(menuURL) }\ntry await Task.sleep(for: .milliseconds(100))\njob.cancel()\nprint(await job.result)' })`
func download(_ url: URL) async throws -> Data {
    let request = LegacyRequest(url)
    return try await withTaskCancellationHandler {
        try await request.start()
    } onCancel: {
        request.stop()
    }
}`, `
! «onCancel» có thể chạy trên thread bất kỳ, **cùng lúc** với phần thân, thậm chí trước cả khi thân bắt đầu. Đối tượng dùng chung, ở đây là «request», phải an toàn khi truy cập từ nhiều thread.`],
      v: ['timeline', { title: 'Người dùng rời màn hình ở giây thứ 2', modes: [
        { name: 'Có onCancel', lanes: [{ n: 'Màn hình', segs: [[0, 2, 'Đang mở', 'run']] }, { n: 'onCancel', segs: [[2, 0.5, '', 'run']] }, { n: 'request', segs: [[0, 2.5, 'Đang tải', 'other']] }], note: '«request.stop()» được gọi ngay ở giây thứ 2, lượt tải dừng luôn.' },
        { name: 'Không có', lanes: [{ n: 'Màn hình', segs: [[0, 2, 'Đang mở', 'run']] }, { n: 'onCancel', segs: [] }, { n: 'request', segs: [[0, 6, 'Tải tới hết, không ai cần', 'other']] }], note: 'Cờ đã bật nhưng thư viện cũ không biết nhìn cờ, nên vẫn tải đủ **6 giây**.' }], keys: { run: 'App', other: 'Thư viện cũ' } }] },
    { t: 'Bị huỷ không phải là lỗi', s: 'Không phải lỗi', g: 'v', d: [`
Khi người dùng rời màn hình, task bị huỷ và hàm đang chờ sẽ ném lỗi. Nếu «catch» gom hết, app hiện “Không tải được” đúng lúc chẳng có gì hỏng.

Vì vậy bạn cần tách việc bị huỷ ra trước. Cùng một chuyện này có **hai** kiểu lỗi:`, swift({ go: 'await refresh()' })`
@MainActor
func refresh() async {
    do {
        show(try await api.menu(of: 1))
    } catch is CancellationError {
        // Task.sleep, checkCancellation() báo huỷ
    } catch URLError.cancelled {
        // URLSession báo huỷ bằng lỗi riêng của nó
    } catch {
        showAlert("Không tải được menu, hãy thử lại.")
    }
}`, `
~ Khách tự huỷ món thì không ai chạy ra xin lỗi vì “bếp gặp sự cố”.`],
      v: ['sorter', { title: 'Có nên báo cho người dùng không?', ask: 'catch vừa nhận được lỗi này.', yes: 'Hiện thông báo', no: 'Im lặng', items: [
        { code: 'CancellationError()', yes: false, why: 'Task bị huỷ, thường vì người dùng đã rời màn hình.' },
        { code: 'URLError(.notConnectedToInternet)', yes: true, why: 'Mất mạng thì người dùng cần biết để thử lại.' },
        { code: 'URLError(.cancelled)', yes: false, why: 'Đây vẫn là bị huỷ, nhưng «URLSession» dùng kiểu lỗi riêng nên hay bị sót nhất.' },
        { code: 'URLError(.timedOut)', yes: true, why: 'Server không trả lời kịp. Hết giờ thì khác với bị huỷ.' }] }] },
    { t: 'Tự đặt giới hạn thời gian', s: 'Timeout', g: 'm', d: [`
**Timeout** là cuộc đua giữa công việc và một giấc ngủ, ai xong trước thì thắng, còn người thua bị huỷ. («Sendable» và «@Sendable» nghĩa là an toàn khi gửi sang task khác, chương 11.)`, swift({ go: 'print(broth)' })`
struct TimeoutError: Error {}

func withTimeout<T: Sendable>(
    _ limit: Duration,
    _ work: @escaping @Sendable () async throws -> T
) async throws -> T {
    try await withThrowingTaskGroup { group in
        group.addTask { try await work() }
        group.addTask {
            try await Task.sleep(for: limit)
            throw TimeoutError()
        }
        defer { group.cancelAll() }
        return try await group.next()!
    }
}

let broth = try await withTimeout(.seconds(5)) {
    try await heatBroth()
}`, `
! Group luôn chờ mọi con. Nếu «work» lờ đi việc huỷ, timeout này cũng phải đợi nó.`],
      v: ['timeline', { title: 'Timeout 3 giây', modes: [
        { name: 'Việc chậm', lanes: [{ n: 'work', segs: [[0, 3, 'Đang tải', 'run'], [3, 0.4, '', 'block']] }, { n: 'sleep', segs: [[0, 3, 'Ngủ 3 giây', 'wait']] }, { n: 'Kết quả', segs: [[3.4, 1.4, 'Hết giờ', 'block']] }], note: '«sleep» xong trước và ném «TimeoutError». «work» nhận cờ huỷ rồi dừng.' },
        { name: 'Việc nhanh', lanes: [{ n: 'work', segs: [[0, 1.8, 'Đang tải', 'run']] }, { n: 'sleep', segs: [[0, 1.8, 'Ngủ', 'wait'], [1.8, 0.3, '', 'block']] }, { n: 'Kết quả', segs: [[2.1, 1.4, 'Dữ liệu', 'run']] }], note: '«work» về trước. «sleep» bị huỷ ngay nên không phải đợi đủ 3 giây.' }], keys: { block: 'Bị huỷ hoặc lỗi' } }] },
    { t: 'Dọn dẹp cho trọn', s: 'Dọn dẹp', g: 'm', d: [`
Cờ huỷ đã bật thì không tắt được. Nếu phần **dọn dẹp** cũng gọi hàm biết nghe cờ, như «URLSession» hay «Task.sleep», hàm đó ném lỗi ngay và việc dọn dẹp bị cắt ngang.

Swift 6.4 thêm «withTaskCancellationShield { }» (cần iOS 27, macOS 27) để code bên trong tạm thời **không thấy** cờ huỷ.`, swift({ min: 6.4, title: 'Swift 6.4', run: 'Ngoài khiên: true\nTrong khiên: false' })`
let job = Task {
    try? await Task.sleep(for: .seconds(60))
    print("Ngoài khiên:", Task.isCancelled)

    withTaskCancellationShield {
        print("Trong khiên:", Task.isCancelled)
    }
}

job.cancel()
await job.value`, `
Nếu còn phải hỗ trợ iOS cũ, bạn làm phần dọn dẹp trong một «Task { }» riêng rồi «await» nó, vì task đó không nhận cờ huỷ của task ngoài.

~ Bàn đã huỷ món, nhưng đầu bếp vẫn phải tắt bếp và cất dao cho xong. Không ai được giục trong lúc đó.`],
      v: ['timeline', { title: 'Bị huỷ ở giây thứ 3', modes: [
        { name: 'Không có khiên', lanes: [{ n: 'Task', segs: [[0, 3, 'Làm việc', 'run'], [3, 0.4, '', 'block']] }, { n: 'Kết nối', segs: [[0, 6, 'Đang mở, không ai đóng', 'block']] }], note: 'Lệnh «await» đầu tiên trong phần dọn dẹp ném lỗi ngay, nên kết nối bị bỏ quên.' },
        { name: 'Có khiên', lanes: [{ n: 'Task', segs: [[0, 3, 'Làm việc', 'run'], [3, 1.6, 'Dọn dẹp', 'other']] }, { n: 'Kết nối', segs: [[0, 4.6, 'Đang mở', 'run']] }], note: 'Phần dọn dẹp chạy trọn, rồi task mới kết thúc.' }], keys: { run: 'Bình thường', block: 'Bị cắt ngang, bỏ quên', other: 'Trong khiên' } }] }],
  quiz: [
    { q: 'Gọi task.cancel() trên một vòng for tính toán không có kiểm tra gì. Chuyện gì xảy ra?', a: ['Vòng lặp dừng ngay', 'App crash', 'Vòng lặp chạy tới hết'], c: 2, w: 'Huỷ chỉ bật cờ. Khi không ai đọc cờ thì không có gì thay đổi.' },
    { q: 'Task con ném lỗi trong withThrowingTaskGroup và lỗi thoát ra ngoài. Các task con khác sẽ thế nào?', a: ['Bị huỷ, group chờ chúng rồi mới ném lỗi', 'Tiếp tục chạy ngầm sau khi group kết thúc', 'Bị dừng tức thì, group ném lỗi ngay'], c: 0, w: 'Group vừa huỷ vừa chờ, nên không task con nào còn sống sau group.' }]
});
