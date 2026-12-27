part('Tạo và huỷ task',
{
  id: 'async-let', name: 'async let', sum: 'Chạy cùng lúc một số việc biết trước.',
  steps: [
    { t: 'Chạy vài việc cùng lúc bằng async let', s: 'Chạy cùng lúc', g: 'c', d: [`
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
- «try await» viết ở nơi **dùng** giá trị, không viết ở dòng khai báo.
- Tổng thời gian bằng việc **lâu nhất**, chứ không phải tổng các việc.
- Bạn dùng cách này khi biết trước số việc lúc viết code, kể cả khi kiểu trả về khác nhau.

~ Bật cả ba bếp một lượt rồi mới đứng đợi thì tô phở ra ngay sau nồi lâu nhất.

! Chỉ dùng khi các việc **độc lập** với nhau. Nếu B cần kết quả của A thì hai «await» tuần tự mới đúng.`],
      v: ['timeline', { title: 'Cùng một tô phở, hai cách viết', modes: [
        { name: 'async let', lanes: [{ n: 'servePho', segs: [[0, 4, 'Chờ cả ba', 'wait'], [4, 0.5, 'Bày', 'run']] }, { n: 'heatBroth', segs: [[0, 4, 'Nước dùng', 'run']] }, { n: 'boilNoodles', segs: [[0, 3, 'Bánh phở', 'run']] }, { n: 'sliceBeef', segs: [[0, 2, 'Thịt bò', 'run']] }], note: 'Việc lâu nhất mất 4 giây, cộng 0,5 giây bày tô là **4,5 giây**.' },
        { name: 'await lần lượt', lanes: [{ n: 'servePho', segs: [[0, 9, 'Chờ từng việc', 'wait'], [9, 0.5, '', 'run']] }, { n: 'heatBroth', segs: [[0, 4, 'Nước dùng', 'run']] }, { n: 'boilNoodles', segs: [[4, 3, 'Bánh phở', 'run']] }, { n: 'sliceBeef', segs: [[7, 2, 'Thịt bò', 'run']] }], note: 'Tổng là 4 + 3 + 2 + 0,5 = **9,5 giây**.' }] }] },
    { t: 'Task con luôn kết thúc trước khi hàm trả về', s: 'Trong scope', g: 'k', d: [`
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
! Vì vậy «async let» không hợp với việc giao đi rồi khỏi đợi, như gửi thống kê. Nếu «wrapGift» lờ đi việc huỷ, nó vẫn làm hàm trả về chậm.`],
      v: ['trace', { title: 'sliceBeef ném lỗi', code: swift({ go: 'print(try await serve())' })`
func serve() async throws -> Bowl {
    async let broth = heatBroth()
    async let beef = sliceBeef()
    let meat = try await beef
    return try await Bowl(broth: broth, beef: meat)
}`, frames: [
        { l: [2], s: { serve: 'chạy', broth: 'đang chạy', beef: 'chưa có' }, n: 'Tạo task con đầu tiên.' },
        { l: [3], s: { serve: 'chạy', broth: 'đang chạy', beef: 'đang chạy' }, n: 'Hàm tạo task con thứ hai. Giờ có ba việc cùng tiến triển, gồm «serve» và hai task con.' },
        { l: [4], s: { serve: 'tạm dừng', broth: 'đang chạy', beef: 'ném lỗi' }, n: 'Hết thịt! Lỗi được ném ra đúng tại dòng «try await beef».' },
        { l: [4, 6], s: { serve: 'đang thoát scope', broth: 'nhận cờ huỷ', beef: 'kết thúc' }, n: 'Hàm thoát vì lỗi. «broth» chưa được «await» nên bị huỷ tự động.' },
        { l: [6], s: { serve: 'ném lỗi ra ngoài', broth: 'kết thúc', beef: 'kết thúc' }, n: 'Sau khi «broth» kết thúc hẳn, lỗi mới tới nơi gọi. Lúc này không còn gì chạy ngầm.' }] }] },
    { t: 'Đo xem chạy cùng lúc nhanh hơn bao nhiêu', s: 'Đo thời gian', g: 'm', d: [`
Nhẩm trên giấy thì cách nào cũng có vẻ nhanh. Khi các việc tranh nhau một server hay một nhân CPU, kết quả thật có thể khác hẳn, nên bạn hãy đo. Swift có sẵn đồng hồ cho việc này:`, swift({ run: /^Cùng lúc: khoảng [23]00 ms\nLần lượt: khoảng [345]00 ms$/, want: 'Cùng lúc: khoảng 200 ms\nLần lượt: khoảng 300 ms' })`
let clock = ContinuousClock()

let together = try await clock.measure {
    async let broth = heatBroth()      // 200 ms
    async let noodles = boilNoodles()  // 100 ms
    _ = try await (broth, noodles)
}
let oneByOne = try await clock.measure {
    _ = try await heatBroth()
    _ = try await boilNoodles()
}

print("Cùng lúc:", about(together))
print("Lần lượt:", about(oneByOne))`, `
«measure» trả về một «Duration». Kiểu này so sánh, cộng và nhân được, còn muốn ra số mili giây thì viết «time / .milliseconds(1)».

- «ContinuousClock» đếm cả lúc máy ngủ, nên hợp để đo thời gian người dùng phải đợi. «Task.sleep» cũng dùng đồng hồ này.
- «SuspendingClock» đứng lại khi máy ngủ, hợp cho đồng hồ trong game hay đo công sức máy đã bỏ ra.

! Đừng lấy hai mốc «Date()» rồi trừ nhau. «Date» là giờ trên đồng hồ của máy, mà giờ đó có thể bị chỉnh giữa chừng, nên hiệu số có khi ra số âm.

Con số ở bản Debug chỉ để so hai cách viết với nhau. Muốn biết người dùng thật sự phải đợi bao lâu thì đo bản Release trên điện thoại (chương 19).`],
      v: ['timeline', { title: 'Đo một việc dài 8 giây', modes: [
        { name: 'Máy ngủ 3 giây', lanes: [{ n: 'Thực tế', segs: [[0, 2, 'Chạy', 'run'], [2, 3, 'Máy ngủ', 'wait'], [5, 3, 'Chạy tiếp', 'run']] }, { n: 'Continuous', segs: [[0, 8, 'Đếm đủ 8 giây', 'other']] }, { n: 'Suspending', segs: [[0, 2, '2 giây', 'other'], [5, 3, '3 giây nữa', 'other']] }], note: 'Người dùng bấm nút rồi khoá máy một lúc. «ContinuousClock» đo được **8 giây**, còn «SuspendingClock» chỉ đếm **5 giây** máy còn thức.' },
        { name: 'Giờ bị chỉnh lùi', lanes: [{ n: 'Thực tế', segs: [[0, 8, 'Chạy', 'run']] }, { n: 'Continuous', segs: [[0, 8, 'Đếm đủ 8 giây', 'other']] }, { n: 'Hai mốc Date()', segs: [[0, 4, '4 giây', 'other'], [4, 0.4, '', 'block'], [4.4, 3.6, 'thêm 4 giây', 'other']] }], note: 'Ở giây thứ 4, máy đồng bộ lại giờ và lùi 3 giây. Trừ hai mốc «Date()» ra **5 giây**, trong khi việc này mất 8 giây.' }], keys: { run: 'Việc đang chạy', wait: 'Máy ngủ', other: 'Đồng hồ đang đếm', block: 'Giờ bị chỉnh' } }] }],
  quiz: [
    { q: '«async let image = download()». Việc tải bắt đầu khi nào?', a: ['Khi chạy tới dòng «await image»', 'Ngay tại dòng khai báo', 'Khi hàm chứa nó sắp kết thúc'], c: 1, w: 'Task con được tạo ngay, còn «await» chỉ để lấy kết quả.' },
    { q: 'Thoát hàm mà chưa «await» một «async let» thì sao?', a: ['Nó chạy tiếp ngầm tới khi xong', 'Trình biên dịch báo lỗi thiếu «await»', 'Nó bị huỷ và được chờ kết thúc'], c: 2, w: 'Structured concurrency bảo đảm task con không sống lâu hơn task cha.' },
    { q: 'Hàm mở đầu bằng «async let log = sendAnalytics()», sau đó trả về menu đã có sẵn. Vậy mà màn hình vẫn đợi thêm 2 giây. Vì sao?', a: ['«async let» chạy trên main thread nên bị chậm', 'Gửi thống kê chiếm hết đường truyền của menu', 'Hàm phải đợi «sendAnalytics» dừng hẳn mới trả về'], c: 2, w: 'Không ai «await» thì task con bị huỷ, nhưng hàm vẫn đợi nó dừng. Việc không cần đợi thì giao cho «Task { }», học ở chương 6.' },
    { q: 'Bạn đo thời gian tải bằng hai mốc «Date()» rồi trừ nhau. Thỉnh thoảng log ghi số âm. Nguyên nhân là gì?', a: ['Giờ của máy bị chỉnh lại giữa hai mốc', '«Date()» chỉ chính xác tới giây', 'Hàm chạy tiếp trên thread khác nên giờ bị lệch'], c: 0, w: 'Máy tự đồng bộ giờ qua mạng nên giờ có thể lùi lại. «ContinuousClock» chỉ đếm tới, không bao giờ lùi.' }]
},
{
  id: 'task-group', name: 'TaskGroup', sum: 'Số việc chỉ biết lúc chạy, và cách giới hạn chúng.',
  steps: [
    { t: 'Chạy cả một danh sách việc', s: 'Cả danh sách', g: 'c', d: [`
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
    { t: 'Biết mỗi kết quả là của việc nào', s: 'Ghép kết quả', g: 'm', d: [`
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
    { t: 'Giới hạn số việc chạy cùng lúc', s: 'Giới hạn', g: 'm', d: [`
Thêm 5000 task tải cùng lúc sẽ ngốn bộ nhớ và làm server từ chối. TaskGroup không có tham số giới hạn, nên bạn tự làm bằng một cách viết khá gọn. Bạn **thêm vài việc đầu, rồi cứ xong một việc thì thêm một việc**.`, swift({ go: 'print(try await loadAll(photoURLs, limit: 2).count, "ảnh")' })`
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
    { t: 'Khi một task con ném lỗi', s: 'Khi có lỗi', g: 'v', d: [`
Lỗi của task con nằm yên trong group cho tới khi bạn đọc nó bằng «next()», «waitForAll()» hoặc vòng «for try await». Lúc đó bạn có ba cách xử lý, tuỳ màn hình cần gì:

<div class="wrap"><table class="stack"><thead><tr><th>Bạn muốn</th><th>Cách viết</th></tr></thead><tbody><tr><td>Một việc hỏng thì dừng hết</td><td>Để lỗi thoát khỏi thân group. Các con còn lại bị huỷ, group chờ chúng dừng hẳn, rồi mới ném lỗi ra</td></tr><tr><td>Việc nào hỏng thì bỏ qua</td><td>«try?» ngay trong task con</td></tr><tr><td>Làm hết rồi báo việc nào hỏng</td><td>Đọc bằng «nextResult()», nó trả về «Result» chứ không ném lỗi</td></tr></tbody></table></div>

Ba bước trước đều dùng cách đầu tiên, còn đây là hai cách kia:`, swift({ title: 'Ảnh hỏng thì bỏ qua', go: 'let urls = photoURLs + [brokenURL]\nprint(await loadAvailable(urls).count, "ảnh")', run: '3 ảnh' })`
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
}`, swift({ title: 'Làm hết rồi báo', go: 'print(await checkAll(photoURLs + [brokenURL]))', run: 'Tải được 3, hỏng 1' })`
func checkAll(_ urls: [URL]) async -> String {
    await withThrowingTaskGroup(of: Data.self) { group in
        for url in urls {
            group.addTask { try await fetchImage(url) }
        }
        var ok = 0, failed = 0
        while let result = await group.nextResult() {
            switch result {
            case .success: ok += 1
            case .failure: failed += 1
            }
        }
        return "Tải được \(ok), hỏng \(failed)"
    }
}`, `
! Thêm task rồi không đọc kết quả thì group vẫn chờ mọi con xong, nhưng lỗi của chúng **biến mất im lặng**.`],
      v: ['tabs', { title: 'Bốn ảnh, một ảnh đã bị xoá', tabs: [
        { name: 'Dừng hết', s: { 3: 'huỷ', 1: 'huỷ', 404: 'hỏng', 2: 'huỷ', ra: 'ném lỗi' }, n: 'Ảnh 404 báo lỗi trước tiên. Lỗi thoát khỏi group nên ba ảnh còn lại bị huỷ, và nơi gọi không nhận được ảnh nào.' },
        { name: 'Bỏ qua ảnh hỏng', s: { 3: 'xong', 1: 'xong', 404: 'hỏng', 2: 'xong', ra: '3 ảnh' }, n: 'Task con tự bắt lỗi và trả về «nil», nên group không hề biết có lỗi. Màn hình hiện ba ảnh.' },
        { name: 'Làm hết rồi báo', s: { 3: 'xong', 1: 'xong', 404: 'hỏng', 2: 'xong', ra: '3 được, 1 hỏng' }, n: 'Lỗi được đọc ra như một giá trị bình thường. Bạn đếm được ảnh hỏng để hỏi người dùng có muốn tải lại không.' }] }] },
    { t: 'Nhận việc liên tục mà không giữ kết quả', s: 'Không giữ kết quả', g: 'm', d: [`
Một server nhận đơn chạy từ tháng này sang tháng khác. Với group thường, task con xong rồi vẫn nằm lại cùng kết quả của nó, chờ ai đó gọi «next()». Không ai gọi thì bộ nhớ cứ phình lên theo số đơn.

**Discarding group** (iOS 17) không giữ kết quả. Việc nào xong là được dọn ngay, nên bộ nhớ chỉ tăng theo số việc **đang** chạy:`, swift({ go: 'await acceptOrders()' })`
func acceptOrders() async {
    await withDiscardingTaskGroup { group in
        while let order = await nextOrder() {
            group.addTask { await cook(order) }
        }
    }
}`, `
- Chạy thử 2000 việc, mỗi việc trả về 100 KB, thì group thường giữ khoảng 200 MB, còn discarding group chỉ thêm khoảng 4 MB.
- Không có kết quả để đọc nên cũng không có «next()». Trong «withThrowingDiscardingTaskGroup», một con ném lỗi là các con khác bị huỷ ngay, rồi lỗi được ném ra khi group kết thúc.
- Bạn vẫn dùng group thường mỗi khi cần tới kết quả.

~ Quầy mang về giao xong tô nào là xong tô đó. Không ai xếp vỏ hộp lại để cuối tháng đếm.`] }],
  quiz: [
    { q: 'Kết quả trong «for await» của group ra theo thứ tự nào?', a: ['Thứ tự «addTask»', 'Thứ tự hoàn thành', 'Ngẫu nhiên hoàn toàn'], c: 1, w: 'Nếu cần thứ tự ban đầu, bạn trả kèm chỉ số hoặc khoá rồi sắp lại.' },
    { q: 'Bạn cần tải 3 dữ liệu khác kiểu là hồ sơ, menu và khuyến mãi. Cách nào gọn nhất?', a: ['«async let»', 'TaskGroup', 'Ba «Task.detached»'], c: 0, w: 'Số việc cố định mà kiểu trả về khác nhau thì hợp nhất với «async let».' },
    { q: 'Album tải 20 ảnh bằng «withThrowingTaskGroup». Một ảnh đã bị xoá khỏi server, thế là cả album trống trơn. Vì sao?', a: ['Server chặn luôn app sau một lần báo lỗi không tìm thấy', 'Lỗi thoát khỏi group nên 19 ảnh kia bị huỷ theo', 'Group chỉ trả kết quả về khi đã nhận đủ cả 20 ảnh'], c: 1, w: 'Muốn ảnh nào hỏng thì chỉ thiếu ảnh đó, bạn dùng «try?» ngay trong task con, hoặc đọc bằng «nextResult()».' },
    { q: 'App thêm 5000 ảnh vào group cùng một lúc rồi bị hệ điều hành tắt vì hết bộ nhớ. Pool chỉ có 6 thread, sao vẫn hết bộ nhớ?', a: ['Pool chỉ giới hạn số thread, không giới hạn số task', 'Mỗi ảnh đang tải được cấp riêng một thread ở ngoài pool', 'Group chép lại cả danh sách 5000 URL cho từng task con'], c: 0, w: 'Task đang chờ mạng không chiếm thread nhưng vẫn giữ dữ liệu của nó. Bạn thêm vài việc đầu, xong một việc mới thêm một việc.' }]
},
{
  id: 'task', name: 'Task và Task.detached', sum: 'Gọi hàm async từ code đồng bộ, và những gì bạn phải tự lo khi task không có cha.',
  steps: [
    { t: 'Gọi hàm async từ nút bấm', s: 'Từ nút bấm', g: 'k', d: [`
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
- **Vòng đời**: closure giữ «self» tới khi task xong. Task nào lặp mãi mà không bị huỷ thì «self» không bao giờ được giải phóng.`, swift({ title: 'Giữ cuống phiếu', go: 'print(broth)' })`
let task = Task { try await heatBroth() }

// đợi kết quả, nhận cả lỗi nếu có
let broth = try await task.value

// không cần nữa thì xin huỷ (chương 7)
task.cancel()`],
      v: ['timeline', { title: 'Task con và Task độc lập', modes: [
        { name: 'async let', lanes: [{ n: 'Hàm gọi', segs: [[0, 1, 'Chạy', 'run'], [1, 4, 'Chờ con kết thúc', 'wait'], [5, 1, 'Trả về', 'run']] }, { n: 'Task con', segs: [[0.5, 4.5, 'Nằm gọn trong hàm gọi', 'run']] }], note: 'Với task có cấu trúc, con luôn kết thúc **trước** khi hàm gọi trả về.' },
        { name: 'Task { }', lanes: [{ n: 'Hàm gọi', segs: [[0, 1.5, 'Chạy, trả về', 'run']] }, { n: 'Task mới', segs: [[0.5, 5.5, 'Sống tiếp, không ai trông', 'other']] }], note: 'Với task không cấu trúc, hàm gọi trả về ngay, còn task mới tự chạy tới hết.' }] }] },
    { t: 'Task nhận gì từ nơi tạo ra nó', s: 'Thừa hưởng', g: 'c', d: [`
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
Chữ «nonisolated» nghĩa là hàm không thuộc actor nào. Trong app mới, nếu thiếu chữ này thì «resize» tự thuộc MainActor và không gọi được từ «Task.detached».

! Đừng dùng «Task.detached» theo phản xạ. Nó mất ưu tiên, mất task-local, và không tự huỷ theo task ngoài. Từ Swift 6.2, tách việc nặng ra một hàm «@concurrent» thường rõ ràng hơn (chương 12).

**Lưu ý về actor:** với «@MainActor» thì «Task { }» luôn thừa hưởng. Còn trong một «actor» thường (chương 9), nó chỉ thừa hưởng khi thân của nó có dùng «self» hoặc thành viên của actor. Viết «[weak self]» thì không được tính là có dùng.`],
      v: ['sorter', { title: 'Thân closure có chạy trên MainActor không?', ask: 'Đoạn code nằm trong một hàm @MainActor, còn resize là nonisolated.', yes: 'Có, MainActor', no: 'Không', items: [
        { code: 'Task {\n    label = "Xong"\n}', yes: true, why: '«Task { }» thừa hưởng actor của nơi tạo ra nó.' },
        { code: 'Task.detached {\n    resize(photo)\n}', yes: false, why: '«Task.detached» không thừa hưởng gì cả, chạy trên thread pool.' },
        { code: 'async let small = resize(photo)', yes: false, why: 'Biểu thức của «async let» không thừa hưởng actor nơi tạo.' },
        { code: 'Task { @MainActor in\n    label = "Xong"\n}', yes: true, why: 'Ghi rõ «@MainActor» thì luôn đúng, dù tạo từ đâu.' }] }] },
    { t: 'Cho việc gấp chạy trước bằng độ ưu tiên', s: 'Độ ưu tiên', g: 'c', d: [`
Khi số việc nhiều hơn số thread, runtime phải chọn việc nào chạy trước. **Độ ưu tiên** là gợi ý cho lựa chọn đó, chứ không bảo đảm thứ tự:

<div class="wrap"><table class="stack"><thead><tr><th>Mức</th><th>Hợp với</th></tr></thead><tbody><tr><td>«.high», còn gọi là «.userInitiated»</td><td>Người dùng đang đứng đợi kết quả, như mở một bài viết</td></tr><tr><td>«.medium»</td><td>Mức mặc định, khi nơi tạo cũng không có mức nào</td></tr><tr><td>«.low», còn gọi là «.utility»</td><td>Việc dài mà người dùng không đợi, như tải trước tập phim</td></tr><tr><td>«.background»</td><td>Việc người dùng không nhìn thấy, như dọn cache</td></tr></tbody></table></div>

«Task { }» không ghi gì thì lấy mức của nơi tạo ra nó. Muốn khác thì bạn ghi «Task(priority: .background)».

Rắc rối xảy ra khi việc gấp phải đợi một việc không gấp, mà việc không gấp lại cứ bị việc khác chen lên trước. Người ta gọi đó là **đảo ngược ưu tiên** (priority inversion). Swift tránh nó bằng cách **nâng** task đang được đợi lên ngang với người đợi:`, swift({ run: 'Lúc đầu: TaskPriority.background\nKhi có người đợi: TaskPriority.high' })`
// dọn cache ở nền, không ai vội
let cleanup = Task.detached(priority: .background) {
    print("Lúc đầu:", Task.currentPriority)
    await longWork()
    print("Khi có người đợi:", Task.currentPriority)
}
try await Task.sleep(for: .milliseconds(100))

// người dùng bấm nút rồi đứng đợi
let button = Task(priority: .high) {
    await cleanup.value
}
await button.value`, `
! Đừng đặt «.high» cho mọi task. Khi việc nào cũng gấp thì runtime không còn căn cứ nào để chọn.`],
      v: ['timeline', { title: 'Ba việc, chỉ một thread rảnh', modes: [
        { name: 'Nếu không nâng', lanes: [{ n: 'Việc gấp', segs: [[1, 7, 'Đợi dọn cache', 'wait'], [8, 1, '', 'run']] }, { n: 'Việc vừa', segs: [[1, 5, 'Chen lên trước', 'other']] }, { n: 'Dọn cache', segs: [[0, 1, '', 'run'], [6, 2, 'Làm nốt', 'run']] }], note: 'Việc vừa có mức cao hơn dọn cache nên được chạy trước. Việc gấp phải đợi cả hai, tới giây thứ **9** mới xong.' },
        { name: 'Swift nâng lên', lanes: [{ n: 'Việc gấp', segs: [[1, 2, 'Đợi', 'wait'], [3, 1, '', 'run']] }, { n: 'Việc vừa', segs: [[4, 5, 'Tới lượt sau', 'other']] }, { n: 'Dọn cache', segs: [[0, 1, '', 'run'], [1, 2, 'Làm nốt', 'run']] }], note: 'Có việc gấp đang đợi nên dọn cache được nâng lên và làm nốt ngay. Việc gấp xong ở giây thứ **4**.' }], keys: { other: 'Việc mức vừa' } }] },
    { t: 'Gắn mã đơn vào mọi dòng log bằng task-local', s: 'Task-local', g: 'm', d: [`
Quán nấu mười đơn cùng lúc nên log của các đơn in ra lẫn vào nhau, và bạn không biết dòng nào của đơn nào. Truyền mã đơn qua từng hàm thì được, nhưng hàm nào cũng phải thêm một tham số chỉ để ghi log.

**Task-local** là giá trị gắn vào task. Mọi hàm và mọi task con chạy bên trong «withValue» đều đọc được nó:`, swift({ run: 'đơn 42: bắt đầu nấu\nđơn 42: thái hành\nđơn 0: dọn bếp' })`
enum Trace {
    @TaskLocal static var orderID = 0
}

func log(_ message: String) {
    print("đơn \(Trace.orderID): \(message)")
}

func cookPho() async {
    log("bắt đầu nấu")
    // task con cũng thấy mã đơn
    async let garnish: Void = log("thái hành")
    await garnish
}

await Trace.$orderID.withValue(42) {
    await cookPho()
}
log("dọn bếp")`, `
- Ra khỏi «withValue» thì giá trị trở về như cũ, nên dòng cuối in ra đơn 0.
- «Task { }» mang theo giá trị lúc nó được tạo, còn «Task.detached» thì không.

! Chỉ dùng task-local cho thông tin phụ như mã truy vết. Nếu một hàm cần giá trị đó để chạy đúng thì hãy viết thành tham số, vì nhìn khai báo hàm không ai biết nó đang đọc task-local.`] },
    { t: 'Chạy ngay bằng Task.immediate', s: 'Task.immediate', g: 'm', d: [`
Khi bạn viết «Task { }» trong code «@MainActor», thân của nó phải đợi hàm đang chạy trả về rồi mới tới lượt. Thường như vậy không sao, nhưng có lúc chậm một nhịp là thấy ngay, chẳng hạn ảnh đã có sẵn trong cache mà ô ảnh vẫn nháy trắng một cái.

«Task.immediate { }» (Swift 6.2, iOS 26) chạy thân task **ngay tại đó**, tới điểm tạm dừng đầu tiên mới trả quyền lại cho nơi gọi:`, swift({ min: 6.2, go: 'let cell = PhotoCell()\ncell.show(photoURLs[0])\nprint(cell.photo == nil ? "Ô trống" : "Có ảnh ngay")', run: 'Có ảnh ngay' })`
@MainActor
final class PhotoCell {
    private(set) var photo: Data?

    func show(_ url: URL) {
        Task.immediate {
            // có trong cache thì hiện luôn trong lượt này
            photo = cachedPhotos[url]
            if photo == nil {
                photo = try? await fetchImage(url)
            }
        }
    }
}`, `
Đổi lại thành «Task { }» thì đoạn chạy thử in ra “Ô trống”, vì lúc «show» trả về, thân task còn chưa bắt đầu.

- Đoạn trước «await» đầu tiên chạy đồng bộ trên main thread, nên bạn đừng đặt việc nặng ở đó.
- Nếu tra cache bằng một hàm thường trước khi tạo «Task» mà đủ thì cách đó còn đơn giản hơn.`],
      v: ['timeline', { title: 'Main thread khi hiện ảnh đã có trong cache', unit: 'nhịp', modes: [
        { name: 'Task { }', lanes: [{ n: 'show()', segs: [[0, 1, 'Chạy', 'run']] }, { n: 'Thân task', segs: [[1, 1.4, 'Xếp hàng', 'wait'], [2.4, 1, 'Đặt ảnh', 'run']] }, { n: 'Màn hình', segs: [[1.2, 1, 'Ô trống', 'block'], [3.6, 1, 'Có ảnh', 'other']] }], note: 'Thân task đợi trong hàng nên màn hình có thể vẽ một khung hình trống trước khi có ảnh.' },
        { name: 'Task.immediate { }', lanes: [{ n: 'show()', segs: [[0, 0.5, '', 'run'], [1.5, 0.5, '', 'run']] }, { n: 'Thân task', segs: [[0.5, 1, 'Đặt ảnh', 'run']] }, { n: 'Màn hình', segs: [[2.2, 1, 'Có ảnh', 'other']] }], note: 'Thân task chạy xen vào giữa «show()». Khi «show()» trả về thì ảnh đã được đặt, nên không có khung hình trống nào.' }], keys: { wait: 'Xếp hàng', block: 'Người dùng thấy ô trống', other: 'Người dùng thấy ảnh' } }] }],
  quiz: [
    { q: 'Bạn huỷ task A. Bên trong A đã tạo «Task { B }». B có bị huỷ không?', a: ['Có, vì B được tạo bên trong A', 'Không, vì B không phải con của A', 'Có, nhưng chỉ khi A đang «await B.value»'], c: 1, w: '«Task { }» không có cấu trúc. Chỉ «async let» và task group mới nhận lệnh huỷ từ cha.' },
    { q: 'Trong hàm «@MainActor», viết «Task { nặngCPU() }», app có đơ không?', a: ['Không, vì Task luôn chạy ở background', 'Có, vì thân Task vẫn trên MainActor', 'Không, miễn là hàm đó không ném lỗi'], c: 1, w: '«Task { }» thừa hưởng MainActor. Hãy tách việc nặng ra hàm «@concurrent» hoặc «Task.detached».' },
    { q: 'Người dùng bấm Tải video rồi thoát màn hình. «Task { }» tạo trong nút bấm đó sẽ ra sao?', a: ['Bị huỷ ngay khi màn hình đóng lại', 'Tạm dừng tới khi màn hình mở lại', 'Vẫn chạy tới hết, vì không ai huỷ nó'], c: 2, w: '«Task { }» không thuộc về màn hình nào. Muốn dừng thì bạn phải giữ biến task rồi gọi «cancel()». SwiftUI có «.task» tự huỷ khi view biến mất, học ở chương 17.' },
    { q: 'Một task «.background» đang ghi dữ liệu. Người dùng bấm nút, và một task «.high» phải đợi nó ghi xong. Swift làm gì?', a: ['Nâng task «.background» lên cho tới khi nó xong', 'Huỷ task «.background» để nhường chỗ', 'Bắt task «.high» đợi tới khi máy rảnh hẳn'], c: 0, w: 'Nhờ được nâng lên mà việc đang ghi không bị các việc mức vừa chen ngang, nên task «.high» không phải đợi thêm.' }]
},
{
  id: 'cancellation', name: 'Huỷ task', sum: 'cancel() chỉ bật cờ, nên task phải tự kiểm tra, tự dừng và tự dọn dẹp.',
  steps: [
    { t: 'cancel() chỉ bật cờ, task phải tự dừng', s: 'Cờ huỷ', g: 'k', d: [`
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

«Task.sleep», «URLSession» và nhiều API của hệ thống đã tự nghe cờ huỷ và ném lỗi sớm.

Với group thì có «group.cancelAll()». Sau đó «addTask» vẫn thêm được việc, chỉ là việc đó sinh ra đã mang sẵn cờ huỷ. Muốn thôi không thêm nữa, bạn dùng «addTaskUnlessCancelled».`],
      v: ['tree', { title: 'Cờ huỷ đi trong cây task', hint: 'Bạn thử cả khi tắt ô kiểm tra huỷ.' }] },
    { t: 'Dừng ngay khi task đang chờ', s: 'onCancel', g: 'm', d: [`
Kiểm tra cờ chỉ có tác dụng khi code đang chạy. Nếu task đang **tạm dừng** chờ một API kiểu cũ thì chẳng có dòng nào chạy để đọc cờ. «withTaskCancellationHandler» gọi «onCancel» ngay lúc cờ bật, để bạn bảo API đó dừng lại:`,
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
    { t: 'Đừng hiện thông báo lỗi khi task bị huỷ', s: 'Không phải lỗi', g: 'v', d: [`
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
    { t: 'Giới hạn thời gian cho một việc', s: 'Timeout', g: 'm', d: [`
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
! Group luôn chờ mọi con. Nếu «work» lờ đi việc huỷ, timeout này cũng phải đợi nó.

Swift Evolution đã duyệt một hàm làm sẵn việc này tên «withDeadline» (SE-0526), nhưng Swift 6.4 chưa có, nên hiện giờ bạn vẫn phải tự viết.`],
      v: ['timeline', { title: 'Timeout 3 giây', modes: [
        { name: 'Việc chậm', lanes: [{ n: 'work', segs: [[0, 3, 'Đang tải', 'run'], [3, 0.4, '', 'block']] }, { n: 'sleep', segs: [[0, 3, 'Ngủ 3 giây', 'wait']] }, { n: 'Kết quả', segs: [[3.4, 1.4, 'Hết giờ', 'block']] }], note: '«sleep» xong trước và ném «TimeoutError». «work» nhận cờ huỷ rồi dừng.' },
        { name: 'Việc nhanh', lanes: [{ n: 'work', segs: [[0, 1.8, 'Đang tải', 'run']] }, { n: 'sleep', segs: [[0, 1.8, 'Ngủ', 'wait'], [1.8, 0.3, '', 'block']] }, { n: 'Kết quả', segs: [[2.1, 1.4, 'Dữ liệu', 'run']] }], note: '«work» về trước. «sleep» bị huỷ ngay nên không phải đợi đủ 3 giây.' }], keys: { block: 'Bị huỷ hoặc lỗi' } }] },
    { t: 'Dọn dẹp xong dù task đã bị huỷ', s: 'Dọn dẹp', g: 'm', d: [`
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
Nếu còn phải hỗ trợ iOS cũ, bạn viết «await Task { await close() }.value». Task mới không nhận cờ huỷ của task ngoài, nên phần dọn dẹp chạy được tới hết.

~ Bàn đã huỷ món, nhưng đầu bếp vẫn phải tắt bếp và cất dao cho xong. Không ai được giục trong lúc đó.`],
      v: ['timeline', { title: 'Bị huỷ ở giây thứ 3', modes: [
        { name: 'Không có khiên', lanes: [{ n: 'Task', segs: [[0, 3, 'Làm việc', 'run'], [3, 0.4, '', 'block']] }, { n: 'Kết nối', segs: [[0, 6, 'Đang mở, không ai đóng', 'block']] }], note: 'Lệnh «await» đầu tiên trong phần dọn dẹp ném lỗi ngay, nên kết nối bị bỏ quên.' },
        { name: 'Có khiên', lanes: [{ n: 'Task', segs: [[0, 3, 'Làm việc', 'run'], [3, 1.6, 'Dọn dẹp', 'other']] }, { n: 'Kết nối', segs: [[0, 4.6, 'Đang mở', 'run']] }], note: 'Phần dọn dẹp chạy trọn, rồi task mới kết thúc.' }], keys: { run: 'Bình thường', block: 'Bị cắt ngang, bỏ quên', other: 'Trong khiên' } }] }],
  quiz: [
    { q: 'Gọi «task.cancel()» trên một vòng «for» tính toán không có kiểm tra gì. Chuyện gì xảy ra?', a: ['Vòng lặp dừng ngay ở lượt đang chạy', 'App crash vì task bị dừng giữa chừng', 'Vòng lặp vẫn chạy tới hết'], c: 2, w: 'Huỷ chỉ bật cờ. Khi không ai đọc cờ thì không có gì thay đổi.' },
    { q: 'Task con ném lỗi trong «withThrowingTaskGroup» và lỗi thoát ra ngoài. Các task con khác sẽ thế nào?', a: ['Bị huỷ, group chờ chúng rồi mới ném lỗi', 'Tiếp tục chạy ngầm sau khi group kết thúc', 'Bị dừng tức thì, group ném lỗi ngay'], c: 0, w: 'Group vừa huỷ vừa chờ, nên không task con nào còn sống sau group.' },
    { q: 'Ô tìm kiếm huỷ lượt tìm cũ mỗi khi có phím mới. Người dùng gõ nhanh thì app cứ nháy “Không tải được”. Nguyên nhân hay gặp nhất là gì?', a: ['Server giới hạn số lượt tìm trong mỗi giây', '«catch» coi «URLError.cancelled» như một lỗi thật', 'Lượt cũ bị huỷ nhưng không chịu dừng'], c: 1, w: '«URLSession» báo bị huỷ bằng «URLError.cancelled» chứ không phải «CancellationError», nên hay bị sót.' },
    { q: 'Task bị huỷ giữa lúc ghi tệp. Trong «defer» có «await removeTempFile()», vậy mà tệp tạm vẫn còn đó. Vì sao?', a: ['«defer» không chạy khi task đã bị huỷ', 'Tệp tạm bị hệ điều hành khoá tới khi app đóng', '«removeTempFile()» cũng thấy cờ huỷ nên dừng luôn'], c: 2, w: '«defer» vẫn chạy, nhưng cờ huỷ còn bật nên hàm nào kiểm tra cờ cũng dừng ngay. Bạn bọc nó trong «withTaskCancellationShield», hoặc làm nó trong một Task riêng.' }]
});
