// Bài tập từng chương. start = đề bài, sol = lời giải; cả hai đều được tools/check-code.mjs chạy thử.
// run: kết quả in ra, bad: lỗi biên dịch phải có, hang: chương trình phải treo.
// Phần chỉ để gọi và đo thì đặt dưới dòng "Khung chạy thử", người học không cần đọc.
Object.assign(EX, {
'vi-sao': [
  ex('Chờ hay tính?', EASY, `
Với mỗi việc dưới đây, cách làm nhanh hơn là **concurrency** (tận dụng lúc chờ) hay **parallelism** (thêm nhân CPU)?

- Tải 20 ảnh đại diện từ server.
- Làm mờ 20 ảnh đã nằm trong bộ nhớ.
- Gửi cùng một câu hỏi tới ba server, lấy câu trả lời đầu tiên.
- Tìm số nguyên tố trong 100 triệu số.`,
    'Bạn tự hỏi xem trong lúc việc đó diễn ra, CPU đang bận hay đang rảnh.', `
- **Tải ảnh** cần concurrency, vì CPU gần như rảnh, chỉ chờ mạng.
- **Làm mờ ảnh** cần parallelism, vì CPU bận từ đầu tới cuối.
- **Hỏi ba server** cần concurrency. Ba lần chờ chồng lên nhau nên một thread cũng đủ.
- **Tìm số nguyên tố** cần parallelism, bằng cách chia khoảng số cho nhiều nhân.`),
  ex('Lên lịch cho bếp', EASY, `
Hâm nước dùng mất 4 phút, trần bánh 3 phút, thái thịt 2 phút. Bày tô mất 1 phút và **phải đợi xong cả ba việc trên**.

- Làm tuần tự mất bao lâu?
- Nhanh nhất có thể là bao lâu, nếu ba việc đầu chạy cùng lúc được?
- Mua bếp nhanh gấp đôi cho nồi **bánh** thì tổng thời gian giảm bao nhiêu?`,
    'Bạn vẽ các việc thành thanh ngang như ở mô phỏng dòng thời gian. Tổng thời gian do chuỗi việc dài nhất quyết định.', `
- Làm tuần tự mất 4 + 3 + 2 + 1 = **10 phút**.
- Nhanh nhất là đợi việc lâu nhất trong ba việc rồi mới bày, tức 4 + 1 = **5 phút**.
- Tổng giảm **0 phút**, vì nồi bánh không nằm trên chuỗi dài nhất. Muốn nhanh hơn thì phải tối ưu nước dùng.

Vì vậy bạn nên đo trước khi tối ưu. Làm nhanh một việc không phải nút thắt thì vô ích.`)],

'async-await': [
  ex('Gỡ callback lồng nhau', EASY, `
Viết hàm «loadSummary()» làm đúng việc của «loadSummary(completion:)», dùng hai hàm async có sẵn. Lỗi phải được ném ra cho nơi gọi.`,
    '«fetchOrderCount» cần tên người dùng, nên hai «await» phải nối tiếp nhau.',
    'Bạn không còn nhánh «switch» nào để quên. «throws» lo phần lỗi, và thứ tự đọc từ trên xuống đúng bằng thứ tự chạy.',
    swift({ solo: 1, bad: "cannot find 'loadSummary'", title: 'Đề bài' })`
func fetchName() async throws -> String { "An" }
func fetchOrderCount(of name: String) async throws -> Int { 3 }

// Bản cũ, để tham khảo:
// func loadSummary(
//     completion: @escaping (Result<String, Error>) -> Void
// ) {
//     fetchName { result in
//         switch result {
//         case .failure(let error):
//             completion(.failure(error))
//         case .success(let name):
//             fetchOrderCount(of: name) { ... }
//         }
//     }
// }

// Viết loadSummary() ở đây

print(try await loadSummary())`,
    swift({ solo: 1, run: 'An có 3 đơn', title: 'Lời giải' })`
func fetchName() async throws -> String { "An" }
func fetchOrderCount(of name: String) async throws -> Int { 3 }

func loadSummary() async throws -> String {
    let name = try await fetchName()
    let count = try await fetchOrderCount(of: name)
    return "\(name) có \(count) đơn"
}

print(try await loadSummary())`),
  ex('Phương án dự phòng', MID, `
Sửa «loadMenu()» để:

- Khi mất mạng («MenuError.offline») thì trả về menu đã lưu.
- Với lỗi khác thì **ném tiếp** cho nơi gọi xử lý, không được giấu.`,
    'Bắt riêng một trường hợp bằng «catch MenuError.offline». Khi có «catch» không bao hết mọi lỗi thì hàm vẫn phải là «throws».',
    '«try?» gọn nhưng gộp mọi lỗi thành «nil», nên lỗi dữ liệu hỏng cũng bị coi như mất mạng. Bạn chỉ nên bắt đúng lỗi mà mình biết cách xử lý.',
    swift({ solo: 1, run: 'Menu đã lưu\nMenu đã lưu', title: 'Đề bài: lỗi dữ liệu hỏng đang bị giấu' })`
enum MenuError: Error { case offline, corrupted }

func fetchMenu(failWith error: MenuError) async throws -> String {
    throw error
}

func loadMenu(_ error: MenuError) async throws -> String {
    (try? await fetchMenu(failWith: error)) ?? "Menu đã lưu"
}

for error in [MenuError.offline, .corrupted] {
    do {
        print(try await loadMenu(error))
    } catch {
        print("Báo lỗi:", error)
    }
}`,
    swift({ solo: 1, run: 'Menu đã lưu\nBáo lỗi: corrupted', title: 'Lời giải' })`
enum MenuError: Error { case offline, corrupted }

func fetchMenu(failWith error: MenuError) async throws -> String {
    throw error
}

func loadMenu(_ error: MenuError) async throws -> String {
    do {
        return try await fetchMenu(failWith: error)
    } catch MenuError.offline {
        return "Menu đã lưu"
    }
    // lỗi khác tự đi tiếp ra ngoài
}

for error in [MenuError.offline, .corrupted] {
    do {
        print(try await loadMenu(error))
    } catch {
        print("Báo lỗi:", error)
    }
}`)],

'thread-pool': [
  ex('Chặn hay tạm dừng?', EASY, `
Các dòng dưới đây đều nằm trong một hàm «async». Dòng nào **chặn** thread, dòng nào chỉ **tạm dừng** task?

- «try await Task.sleep(for: .seconds(1))»
- «Thread.sleep(forTimeInterval: 1)»
- «semaphore.wait()»
- «try await URLSession.shared.data(from: url)»
- «try Data(contentsOf: fileURL)», file nặng 500 MB
- Vòng lặp cộng một tỉ con số`,
    'Bạn tìm chữ «await». Không có «await» thì thread không có dịp nào được trả lại.', `
- «Task.sleep» chỉ **tạm dừng**, nên thread đi làm việc khác trong một giây đó.
- «Thread.sleep» **chặn**. Swift 6 báo lỗi khi gặp nó trong hàm async.
- «semaphore.wait()» **chặn**, và dễ deadlock nhất.
- «URLSession … data(from:)» chỉ **tạm dừng**, hệ điều hành lo việc chờ mạng.
- «Data(contentsOf:)» **chặn** tới khi đọc xong file.
- Vòng lặp **chiếm** thread tới khi tính xong. Nó không chờ ai, nhưng hậu quả như nhau vì việc khác vẫn phải đợi.`),
  ex('Nhường đường', EASY, `
«heavy()» chiếm main thread một mạch nên giao diện chỉ phản hồi sau khi tính xong. Thêm **một dòng** vào «heavy()» để giao diện được chen vào giữa.`,
    'Có một hàm của «Task» chỉ để nói “ai đang chờ thì chạy trước đi”.',
    '«Task.yield()» tạo một điểm tạm dừng. Đây chỉ là cách chữa nhanh. Nếu việc thật sự nặng, tốt hơn là đưa hẳn nó ra khỏi main thread (chương 10 và 12).',
    swift({ solo: 1, run: 'Tính xong\nGiao diện phản hồi', title: 'Đề bài' })`
// @MainActor: luôn chạy trên main thread (chương 10)
@MainActor func heavy() async {
    var sum = 0
    for step in 1...5 {
        for i in 0..<100_000 { sum &+= i * step }
    }
    print("Tính xong")
}

// ---- Khung chạy thử, chưa cần hiểu Task (chương 6) ----
@MainActor func demo() async {
    let work = Task { await heavy() }
    let ui = Task { print("Giao diện phản hồi") }
    await work.value
    await ui.value
}

await demo()`,
    swift({ solo: 1, run: 'Giao diện phản hồi\nTính xong', title: 'Lời giải' })`
// @MainActor: luôn chạy trên main thread (chương 10)
@MainActor func heavy() async {
    var sum = 0
    for step in 1...5 {
        for i in 0..<100_000 { sum &+= i * step }
        await Task.yield()   // nhường sau mỗi bước
    }
    print("Tính xong")
}

// ---- Khung chạy thử, chưa cần hiểu Task (chương 6) ----
@MainActor func demo() async {
    let work = Task { await heavy() }
    let ui = Task { print("Giao diện phản hồi") }
    await work.value
    await ui.value
}

await demo()`),
  ex('Tám phiếu, bốn đầu bếp', MID, `
Máy có 4 nhân nên pool có 4 thread. Tám task bắt đầu cùng lúc, mỗi task **tính 1 giây** rồi **chờ mạng 3 giây**.

- Chờ bằng «await» thì task cuối cùng xong ở giây thứ mấy?
- Chờ bằng cách chặn thread thì sao?
- Trong trường hợp chặn, CPU ngồi không bao nhiêu phần thời gian?`,
    'Bạn vẽ bốn hàng ngang cho bốn thread. Với «await», thread chỉ bận trong lúc tính.', `
- Với «await» là **giây thứ 5**. Bốn task đầu tính xong ở giây 1 và trả thread. Bốn task sau tính từ giây 1 tới giây 2, rồi chờ thêm 3 giây.
- Khi chặn thread là **giây thứ 8**. Mỗi task giữ một thread suốt 4 giây, nên bốn task sau tới giây thứ 4 mới được bắt đầu.
- CPU ngồi không **ba phần tư** thời gian, vì mỗi thread chỉ tính 2 trong 8 giây, còn lại là đứng chờ.`)],

'async-let': [
  ex('Từ 3 giây xuống 1 giây', EASY, `
Màn hình buổi sáng tải ba phần **không liên quan** tới nhau, mỗi phần 1 giây. Sửa «loadMorning()» để tổng chỉ còn khoảng 1 giây.`,
    'Bắt đầu cả ba bằng «async let», rồi «await» một lần ở cuối.',
    'Ba task con chạy cùng lúc, nên tổng thời gian bằng việc lâu nhất.',
    swift({ solo: 1, run: 'Nắng, Thông thoáng, 2 cuộc họp\nMất 3 giây', title: 'Đề bài' })`
func fetch(_ value: String) async throws -> String {
    try await Task.sleep(for: .seconds(1))
    return value
}

func loadMorning() async throws -> String {
    let weather = try await fetch("Nắng")
    let traffic = try await fetch("Thông thoáng")
    let calendar = try await fetch("2 cuộc họp")
    return "\(weather), \(traffic), \(calendar)"
}

// ---- Khung chạy thử: gọi hàm và đo thời gian ----
let start = ContinuousClock.now
print(try await loadMorning())
let seconds = (ContinuousClock.now - start) / .seconds(1)
print("Mất \(Int(seconds)) giây")`,
    swift({ solo: 1, run: 'Nắng, Thông thoáng, 2 cuộc họp\nMất 1 giây', title: 'Lời giải' })`
func fetch(_ value: String) async throws -> String {
    try await Task.sleep(for: .seconds(1))
    return value
}

func loadMorning() async throws -> String {
    async let weather = fetch("Nắng")
    async let traffic = fetch("Thông thoáng")
    async let calendar = fetch("2 cuộc họp")
    return try await "\(weather), \(traffic), \(calendar)"
}

// ---- Khung chạy thử: gọi hàm và đo thời gian ----
let start = ContinuousClock.now
print(try await loadMorning())
let seconds = (ContinuousClock.now - start) / .seconds(1)
print("Mất \(Int(seconds)) giây")`),
  ex('Vừa tuần tự vừa song song', MID, `
Lần này các việc phụ thuộc nhau: «orders» và «coupons» đều cần «userID», và mỗi lời gọi mất 1 giây. Viết «loadProfile()» sao cho chỉ mất khoảng **2 giây**.`,
    'Việc nào mà việc khác phải đợi thì «await» trước. Hai việc còn lại độc lập với nhau.',
    'Bạn nên vẽ phụ thuộc trước khi viết: userID trước, rồi tới hai nhánh song song. Chuỗi dài nhất có hai mắt xích nên không thể dưới 2 giây.',
    swift({ solo: 1, run: 'User 7: 3 đơn, 5 mã\nMất 3 giây', title: 'Đề bài' })`
func call(_ value: Int) async throws -> Int {
    try await Task.sleep(for: .seconds(1))
    return value
}
func fetchUserID() async throws -> Int { try await call(7) }
func fetchOrders(of id: Int) async throws -> Int {
    try await call(3)
}
func fetchCoupons(of id: Int) async throws -> Int {
    try await call(5)
}

func loadProfile() async throws -> String {
    let id = try await fetchUserID()
    let orders = try await fetchOrders(of: id)
    let coupons = try await fetchCoupons(of: id)
    return "User \(id): \(orders) đơn, \(coupons) mã"
}

// ---- Khung chạy thử: gọi hàm và đo thời gian ----
let start = ContinuousClock.now
print(try await loadProfile())
let seconds = (ContinuousClock.now - start) / .seconds(1)
print("Mất \(Int(seconds)) giây")`,
    swift({ solo: 1, run: 'User 7: 3 đơn, 5 mã\nMất 2 giây', title: 'Lời giải' })`
func call(_ value: Int) async throws -> Int {
    try await Task.sleep(for: .seconds(1))
    return value
}
func fetchUserID() async throws -> Int { try await call(7) }
func fetchOrders(of id: Int) async throws -> Int {
    try await call(3)
}
func fetchCoupons(of id: Int) async throws -> Int {
    try await call(5)
}

func loadProfile() async throws -> String {
    // phải có trước
    let id = try await fetchUserID()
    // hai việc này độc lập với nhau
    async let orders = fetchOrders(of: id)
    async let coupons = fetchCoupons(of: id)
    return try await "User \(id): \(orders) đơn, \(coupons) mã"
}

// ---- Khung chạy thử: gọi hàm và đo thời gian ----
let start = ContinuousClock.now
print(try await loadProfile())
let seconds = (ContinuousClock.now - start) / .seconds(1)
print("Mất \(Int(seconds)) giây")`)],

'task-group': [
  ex('Giữ đúng thứ tự', MID, `
Kết quả đang ra theo thứ tự hoàn thành. Sửa «translate(_:)» để trả về **đúng thứ tự đầu vào**, vẫn dịch song song.`,
    'Bạn cho mỗi task con trả về cả chỉ số lẫn kết quả, kiểu «(Int, String)». «enumerated()» cho bạn chỉ số.',
    'Task group không bảo đảm thứ tự. Mang theo chỉ số rồi đặt vào đúng ô là cách rẻ nhất, không cần sắp xếp lại.',
    swift({ solo: 1, run: '["BA", "HAI", "MỘT"]', title: 'Đề bài' })`
func translate(_ word: String, delay: Int) async -> String {
    try? await Task.sleep(for: .milliseconds(delay))
    return word.uppercased()
}

func translate(_ words: [String]) async -> [String] {
    await withTaskGroup(of: String.self) { group in
        for (i, word) in words.enumerated() {
            group.addTask {
                await translate(word, delay: 600 - i * 200)
            }
        }
        var result: [String] = []
        for await word in group { result.append(word) }
        return result
    }
}

print(await translate(["một", "hai", "ba"]))`,
    swift({ solo: 1, run: '["MỘT", "HAI", "BA"]', title: 'Lời giải' })`
func translate(_ word: String, delay: Int) async -> String {
    try? await Task.sleep(for: .milliseconds(delay))
    return word.uppercased()
}

func translate(_ words: [String]) async -> [String] {
    await withTaskGroup(of: (Int, String).self) { group in
        for (i, word) in words.enumerated() {
            group.addTask {
                (i, await translate(word, delay: 600 - i * 200))
            }
        }
        var result = words   // đủ chỗ sẵn, chỉ việc thay
        for await (i, word) in group { result[i] = word }
        return result
    }
}

print(await translate(["một", "hai", "ba"]))`),
  ex('Không quá hai việc cùng lúc', HARD, `
Server chỉ cho hai kết nối. Sửa «uploadAll» để không lúc nào có quá **2** lượt tải lên cùng chạy. «Meter» sẽ báo số lượt cao nhất.`,
    'Thêm trước 2 việc. Sau đó cứ «await group.next()» xong một việc thì thêm một việc mới.',
    'Mẫu “xong một thì thêm một” giữ các suất luôn bận. Bạn đừng chia mảng thành từng cặp rồi chờ cả cặp, vì cặp nào cũng phải đợi người chậm nhất.',
    swift({ solo: 1, run: 'Cao nhất 6 lượt cùng lúc', title: 'Đề bài' })`
// Máy đếm số lượt đang chạy. Chưa cần hiểu actor (chương 9).
actor Meter {
    private var now = 0
    private(set) var peak = 0
    func enter() { now += 1; peak = max(peak, now) }
    func leave() { now -= 1 }
}
let meter = Meter()

func upload(_ id: Int) async {
    await meter.enter()
    try? await Task.sleep(for: .milliseconds(100))
    await meter.leave()
}

func uploadAll(_ ids: [Int]) async {
    await withTaskGroup(of: Void.self) { group in
        for id in ids { group.addTask { await upload(id) } }
    }
}

// ---- Khung chạy thử ----
await uploadAll([1, 2, 3, 4, 5, 6])
print("Cao nhất \(await meter.peak) lượt cùng lúc")`,
    swift({ solo: 1, run: 'Cao nhất 2 lượt cùng lúc', title: 'Lời giải' })`
// Máy đếm số lượt đang chạy. Chưa cần hiểu actor (chương 9).
actor Meter {
    private var now = 0
    private(set) var peak = 0
    func enter() { now += 1; peak = max(peak, now) }
    func leave() { now -= 1 }
}
let meter = Meter()

func upload(_ id: Int) async {
    await meter.enter()
    try? await Task.sleep(for: .milliseconds(100))
    await meter.leave()
}

func uploadAll(_ ids: [Int], limit: Int = 2) async {
    await withTaskGroup(of: Void.self) { group in
        for id in ids.prefix(limit) {
            group.addTask { await upload(id) }
        }
        var waiting = ids.dropFirst(limit)
        while await group.next() != nil {
            if let id = waiting.popFirst() {
                group.addTask { await upload(id) }
            }
        }
    }
}

// ---- Khung chạy thử ----
await uploadAll([1, 2, 3, 4, 5, 6])
print("Cao nhất \(await meter.peak) lượt cùng lúc")`),
  ex('Hết một món mà hỏng cả đơn', MID, `
Khách gọi bốn món, trong đó chè đã hết. Hiện giờ cả đơn hỏng theo. Sửa «check(_:)» để đơn vẫn nhận ba món kia và báo đúng **tên** món đã hết.`,
    '«nextResult()» chỉ cho biết có lỗi chứ không cho biết lỗi của món nào. Hãy để mỗi task con tự bắt lỗi của mình, rồi trả về cả tên món lẫn kết quả.',
    'Lỗi không ra khỏi task con nữa nên group không huỷ ai. Tên món phải đi cùng kết quả, vì bản thân lỗi «SoldOut» không nói món nào hết. Các món về theo thứ tự hoàn thành, nên khi có nhiều món hết, «sorted()» giữ cho danh sách không đổi chỗ sau mỗi lần chạy.',
    swift({ solo: 1, run: 'Cả đơn hỏng', title: 'Đề bài' })`
struct SoldOut: Error {}

// kho báo lỗi nếu món đã hết
func reserve(_ dish: String) async throws {
    try await Task.sleep(for: .milliseconds(100))
    if dish == "Chè" { throw SoldOut() }
}

func check(_ dishes: [String]) async throws -> String {
    try await withThrowingTaskGroup(of: String.self) { group in
        for dish in dishes {
            group.addTask {
                try await reserve(dish)
                return dish
            }
        }
        var ok = 0
        for try await _ in group { ok += 1 }
        return "Nhận \(ok) món"
    }
}

do {
    print(try await check(["Phở", "Bún", "Chè", "Trà"]))
} catch {
    print("Cả đơn hỏng")
}`,
    swift({ solo: 1, run: 'Nhận 3 món, hết ["Chè"]', title: 'Lời giải' })`
struct SoldOut: Error {}

// kho báo lỗi nếu món đã hết
func reserve(_ dish: String) async throws {
    try await Task.sleep(for: .milliseconds(100))
    if dish == "Chè" { throw SoldOut() }
}

func check(_ dishes: [String]) async -> String {
    await withTaskGroup(of: (String, Bool).self) { group in
        for dish in dishes {
            group.addTask {
                do {
                    try await reserve(dish)
                    return (dish, true)
                } catch {
                    return (dish, false)
                }
            }
        }
        var ok = 0
        var missing: [String] = []
        for await (dish, found) in group {
            if found { ok += 1 } else { missing.append(dish) }
        }
        return "Nhận \(ok) món, hết \(missing.sorted())"
    }
}

print(await check(["Phở", "Bún", "Chè", "Trà"]))`)],

'task': [
  ex('Đoán thứ tự in ra', EASY, `
Bạn đừng chạy vội. Hãy viết ra giấy bốn chữ cái theo thứ tự mình nghĩ, rồi mới mở lời giải.`,
    '«Task { }» ở đây thuộc MainActor. Main thread có rảnh để chạy nó ngay không?',
    'In ra **A, C, B, D**. «Task { }» chỉ xếp hàng trên MainActor. Hàm «demo» vẫn đang chiếm MainActor nên in C trước. Tới «await task.value», nó tạm dừng và nhường chỗ, lúc đó B mới chạy.',
    swift({ solo: 1, run: 'A\nC\nB\nD', title: 'Đề bài' })`
@MainActor func demo() async {
    print("A")
    let task = Task { print("B") }
    print("C")
    await task.value
    print("D")
}

await demo()`),
  ex('Lỗi mất tích', MID, `
Lưu thất bại mà app vẫn báo “Đã lưu”. Tìm nguyên nhân và sửa để nơi gọi nhận được lỗi.`,
    'Ai đang đọc kết quả của «Task { }»? Hàm này có cần tạo task mới không?',
    '«Task { }» tách công việc khỏi nơi gọi, nên lỗi không có đường ra và hàm trả về trước khi lưu xong. Hàm đã là «async» thì bạn cứ «await» thẳng.',
    swift({ solo: 1, run: 'Đã lưu', title: 'Đề bài' })`
enum DiskError: Error { case full }

func write(_ text: String) async throws { throw DiskError.full }

func save(_ text: String) async {
    Task { try await write(text) }
}

await save("Ghi chú")
print("Đã lưu")`,
    swift({ solo: 1, run: 'Lưu thất bại: full', title: 'Lời giải' })`
enum DiskError: Error { case full }

func write(_ text: String) async throws { throw DiskError.full }

func save(_ text: String) async throws {
    try await write(text)
}

do {
    try await save("Ghi chú")
    print("Đã lưu")
} catch {
    print("Lưu thất bại:", error)
}`),
  ex('Dòng log lạc mất mã đơn', MID, `
Mọi dòng log của đơn 42 đều phải có số 42, vậy mà dòng “gửi hoá đơn” lại ghi là đơn 0. Vì sao? Sửa cho đúng mà không thêm tham số vào hàm nào.`,
    'Hoá đơn được gửi trong một task khác. Task đó được tạo bằng cách nào, và nó mang theo những gì từ nơi tạo ra nó?',
    '«Task.detached» không nhận gì từ nơi tạo ra nó, kể cả task-local, nên «Trace.orderID» trở về giá trị mặc định là 0. «Task { }» thì chép lại các giá trị đó ngay lúc được tạo. Nếu thật sự cần «detached», bạn đọc mã đơn ra một «let» trước, rồi gọi lại «withValue» ở bên trong.',
    swift({ solo: 1, run: 'đơn 42: nấu xong\nđơn 0: gửi hoá đơn', title: 'Đề bài' })`
enum Trace {
    @TaskLocal static var orderID = 0
}

func log(_ message: String) async {
    print("đơn \(Trace.orderID): \(message)")
}

func finish() async {
    await log("nấu xong")
    let bill = Task.detached { await log("gửi hoá đơn") }
    await bill.value
}

await Trace.$orderID.withValue(42) { await finish() }`,
    swift({ solo: 1, run: 'đơn 42: nấu xong\nđơn 42: gửi hoá đơn', title: 'Lời giải' })`
enum Trace {
    @TaskLocal static var orderID = 0
}

func log(_ message: String) async {
    print("đơn \(Trace.orderID): \(message)")
}

func finish() async {
    await log("nấu xong")
    // Task { } chép lại task-local lúc được tạo
    let bill = Task { await log("gửi hoá đơn") }
    await bill.value
}

await Trace.$orderID.withValue(42) { await finish() }`)],

'cancellation': [
  ex('Huỷ mà không chịu dừng', MID, `
Task bị huỷ sau 100 ms nhưng vẫn làm đủ 50 bước. Vì sao? Sửa để nó dừng sớm và vẫn báo được số bước đã làm.`,
    'Khi bị huỷ, «Task.sleep» ném lỗi. Dấu «?» sau «try» đang làm gì với lỗi đó?',
    '«try?» nuốt mất «CancellationError» nên vòng lặp chạy tiếp, và còn nhanh hơn vì «sleep» trả về ngay lập tức. Bạn kiểm tra cờ ở đầu mỗi vòng, hoặc dùng «try» để lỗi thoát ra.',
    swift({ solo: 1, run: 'Dừng sớm: false', title: 'Đề bài' })`
func bake() async -> Int {
    var steps = 0
    for _ in 1...50 {
        try? await Task.sleep(for: .milliseconds(20))
        steps += 1
    }
    return steps
}

let task = Task { await bake() }
try await Task.sleep(for: .milliseconds(100))
task.cancel()
print("Dừng sớm:", await task.value < 50)`,
    swift({ solo: 1, run: 'Dừng sớm: true', title: 'Lời giải' })`
func bake() async -> Int {
    var steps = 0
    for _ in 1...50 {
        do {
            try await Task.sleep(for: .milliseconds(20))
        } catch {
            break   // bị huỷ: trả về phần đã làm
        }
        steps += 1
    }
    return steps
}

let task = Task { await bake() }
try await Task.sleep(for: .milliseconds(100))
task.cancel()
print("Dừng sớm:", await task.value < 50)`),
  ex('Ai nhanh thì lấy', HARD, `
Hỏi hai server cùng lúc, lấy câu trả lời **đầu tiên** và huỷ lượt còn lại. Cả hàm không được đợi server chậm (3 giây).`,
    'Thêm hai task vào «withThrowingTaskGroup», gọi «next()» đúng một lần, rồi «cancelAll()».',
    'Group luôn chờ mọi task con trước khi trả về. Nếu quên «cancelAll()», bạn vẫn nhận đúng kết quả nhưng phải đợi đủ 3 giây. Việc huỷ có tác dụng vì «Task.sleep» (cũng như «URLSession») biết nghe cờ huỷ.',
    swift({ solo: 1, bad: "cannot find 'fastest'", title: 'Đề bài' })`
func ask(_ server: String, seconds: Int) async throws -> String {
    try await Task.sleep(for: .seconds(seconds))
    return server
}

// Viết func fastest() async throws -> String
// hỏi ask("Hà Nội", seconds: 1) và ask("Singapore", seconds: 3)

// ---- Khung chạy thử: gọi hàm và đo thời gian ----
let start = ContinuousClock.now
print("Trả lời từ", try await fastest())
let seconds = (ContinuousClock.now - start) / .seconds(1)
print("Mất \(Int(seconds)) giây")`,
    swift({ solo: 1, run: 'Trả lời từ Hà Nội\nMất 1 giây', title: 'Lời giải' })`
func ask(_ server: String, seconds: Int) async throws -> String {
    try await Task.sleep(for: .seconds(seconds))
    return server
}

func fastest() async throws -> String {
    try await withThrowingTaskGroup(of: String.self) { group in
        group.addTask { try await ask("Hà Nội", seconds: 1) }
        group.addTask { try await ask("Singapore", seconds: 3) }
        defer { group.cancelAll() }
        // có hai việc nên chắc chắn có kết quả đầu tiên
        return try await group.next()!
    }
}

// ---- Khung chạy thử: gọi hàm và đo thời gian ----
let start = ContinuousClock.now
print("Trả lời từ", try await fastest())
let seconds = (ContinuousClock.now - start) / .seconds(1)
print("Mất \(Int(seconds)) giây")`),
  ex('Khách về mà bàn vẫn bị giữ', MID, `
Khách đứng dậy giữa chừng nên task phục vụ bị huỷ. Hàm «serve(_:)» có gọi «release(_:)» để trả bàn, vậy mà bàn vẫn bị giữ. Vì sao? Sửa «serve(_:)», và để nguyên «release(_:)».`,
    'Lúc gọi «release(_:)», cờ huỷ của task đang bật hay tắt? «Task.sleep» bên trong nó làm gì khi thấy cờ đó?',
    'Cờ huỷ đã bật thì không tắt được, nên «Task.sleep» trong «release» ném lỗi ngay và lời gọi lên server không bao giờ được gửi. Một «Task» mới có cờ riêng, còn nằm trong một task con thì vẫn bị huỷ theo. App chỉ chạy từ iOS 27 trở lên thì dùng «withTaskCancellationShield» còn gọn hơn.',
    swift({ solo: 1, run: 'Bàn 7 vẫn bị giữ', title: 'Đề bài' })`
// báo lên server là bàn đã trống
func release(_ table: Int) async {
    do {
        try await Task.sleep(for: .milliseconds(50))
        print("Đã trả bàn \(table)")
    } catch {
        print("Bàn \(table) vẫn bị giữ")
    }
}

func serve(_ table: Int) async {
    // khách ngồi ăn
    try? await Task.sleep(for: .seconds(5))
    await release(table)
}

// ---- Khung chạy thử: khách về sau 100 ms ----
let visit = Task { await serve(7) }
try await Task.sleep(for: .milliseconds(100))
visit.cancel()
await visit.value`,
    swift({ solo: 1, run: 'Đã trả bàn 7', title: 'Lời giải' })`
// báo lên server là bàn đã trống
func release(_ table: Int) async {
    do {
        try await Task.sleep(for: .milliseconds(50))
        print("Đã trả bàn \(table)")
    } catch {
        print("Bàn \(table) vẫn bị giữ")
    }
}

func serve(_ table: Int) async {
    // khách ngồi ăn
    try? await Task.sleep(for: .seconds(5))
    // task mới không mang theo cờ huỷ
    await Task { await release(table) }.value
}

// ---- Khung chạy thử: khách về sau 100 ms ----
let visit = Task { await serve(7) }
try await Task.sleep(for: .milliseconds(100))
visit.cancel()
await visit.value`)],

'data-race': [
  ex('Cộng tiền không cần khoá', EASY, `
Trình biên dịch từ chối đoạn này. Sửa để tính đúng tổng, **không** dùng actor hay khoá.`,
    'Lỗi nằm ở chỗ nhiều task cùng sửa «total». Nếu mỗi task chỉ **trả về** phần của nó thì sao?',
    'Không chia sẻ thì không cần bảo vệ. Mỗi task con trả về một con số, chỉ thân group cộng lại, mà thân group thì chạy tuần tự.',
    swift({ solo: 1, bad: 'risks causing data races', title: 'Đề bài: lỗi biên dịch' })`
func price(of dish: String) async -> Int { dish.count * 10_000 }

func bill(_ dishes: [String]) async -> Int {
    var total = 0
    await withTaskGroup(of: Void.self) { group in
        for dish in dishes {
            group.addTask { total += await price(of: dish) }
        }
    }
    return total
}

print("Tổng:", await bill(["Phở", "Nem", "Trà"]))`,
    swift({ solo: 1, run: 'Tổng: 90000', title: 'Lời giải' })`
func price(of dish: String) async -> Int { dish.count * 10_000 }

func bill(_ dishes: [String]) async -> Int {
    await withTaskGroup(of: Int.self) { group in
        for dish in dishes {
            group.addTask { await price(of: dish) }
        }
        var total = 0
        for await part in group { total += part }
        return total
    }
}

print("Tổng:", await bill(["Phở", "Nem", "Trà"]))`),
  ex('Data race hay race condition?', MID, `
Phân loại từng tình huống: **data race**, **race condition**, hay **an toàn**?

- Hai thread cùng «append» vào một mảng không có gì bảo vệ.
- Actor kiểm tra còn vé, «await» thanh toán, rồi trừ vé. Bán lố một vé.
- Mười task cùng đọc một «let config».
- Gõ “ph” rồi “phở”. Kết quả của “ph” về sau và đè lên kết quả của “phở”.`,
    'Data race là chuyện **bộ nhớ**, khi hai bên cùng chạm một chỗ và có bên ghi. Race condition là chuyện **thứ tự**.', `
- Đây là **data race**, rất dễ làm app crash. Swift 6 chặn ngay khi biên dịch.
- Đây là **race condition**. Actor đã loại data race, nhưng dữ liệu đổi trong lúc «await».
- Trường hợp này **an toàn**, vì không ai ghi.
- Đây là **race condition**. Mọi đoạn code chạy trên MainActor, chỉ là kết quả đến sai thứ tự. Trình biên dịch không giúp được, bạn phải huỷ lượt tìm cũ.`)],

'actor': [
  ex('Tài khoản dùng chung', EASY, `
Viết actor «Account» có số dư ban đầu và hàm «withdraw(_:)» trả về «true» nếu rút được. Mười task cùng rút 30 từ số dư 100, nên chỉ ba task được thành công.`,
    'Kiểm tra và trừ tiền trong cùng một hàm, không có «await» ở giữa.',
    'Actor cho từng lời gọi vào một. Giữa «guard» và phép trừ không có «await», nên không ai chen vào được.',
    swift({ solo: 1, bad: "cannot find 'Account'", title: 'Đề bài' })`
// Viết actor Account ở đây

// ---- Khung chạy thử: mười người cùng rút 30 ----
func rush(_ account: Account) async -> Int {
    await withTaskGroup(of: Bool.self) { group in
        for _ in 0..<10 {
            group.addTask { await account.withdraw(30) }
        }
        var count = 0
        for await ok in group where ok { count += 1 }
        return count
    }
}

let account = Account(balance: 100)
let times = await rush(account)
print("Rút được \(times) lần, còn \(await account.balance)")`,
    swift({ solo: 1, run: 'Rút được 3 lần, còn 10', title: 'Lời giải' })`
actor Account {
    private(set) var balance: Int
    init(balance: Int) { self.balance = balance }

    func withdraw(_ amount: Int) -> Bool {
        guard balance >= amount else { return false }
        balance -= amount
        return true
    }
}

// ---- Khung chạy thử: mười người cùng rút 30 ----
func rush(_ account: Account) async -> Int {
    await withTaskGroup(of: Bool.self) { group in
        for _ in 0..<10 {
            group.addTask { await account.withdraw(30) }
        }
        var count = 0
        for await ok in group where ok { count += 1 }
        return count
    }
}

let account = Account(balance: 100)
let times = await rush(account)
print("Rút được \(times) lần, còn \(await account.balance)")`),
  ex('Vé cuối cùng', HARD, `
Còn đúng một vé mà bán được cho cả hai người. Sửa «buy()» để chỉ bán một vé, và **trả lại vé** nếu thanh toán hỏng.`,
    'Sau «await», điều bạn kiểm tra trước đó không còn chắc đúng. Trừ vé **trước** khi «await».',
    'Đây là reentrancy. Cách chung là thay đổi trạng thái trước điểm tạm dừng, và hoàn tác nếu bước sau thất bại.',
    swift({ solo: 1, run: 'Bán 2 vé, còn -1', title: 'Đề bài' })`
actor BoxOffice {
    var tickets = 1

    func pay() async -> Bool {
        try? await Task.sleep(for: .milliseconds(50))
        return true
    }

    func buy() async -> Bool {
        guard tickets > 0 else { return false }
        guard await pay() else { return false }
        tickets -= 1
        return true
    }
}

// ---- Khung chạy thử: hai người cùng mua ----
let office = BoxOffice()
async let an = office.buy()
async let binh = office.buy()
let sold = await [an, binh].filter { $0 }.count
print("Bán \(sold) vé, còn \(await office.tickets)")`,
    swift({ solo: 1, run: 'Bán 1 vé, còn 0', title: 'Lời giải' })`
actor BoxOffice {
    var tickets = 1

    func pay() async -> Bool {
        try? await Task.sleep(for: .milliseconds(50))
        return true
    }

    func buy() async -> Bool {
        guard tickets > 0 else { return false }
        tickets -= 1       // giữ chỗ trước khi tạm dừng
        guard await pay() else {
            tickets += 1   // thanh toán hỏng: trả lại vé
            return false
        }
        return true
    }
}

// ---- Khung chạy thử: hai người cùng mua ----
let office = BoxOffice()
async let an = office.buy()
async let binh = office.buy()
let sold = await [an, binh].filter { $0 }.count
print("Bán \(sold) vé, còn \(await office.tickets)")`)],

'main-actor': [
  ex('Về lại quầy', EASY, `
«download()» không thuộc actor nào nên không được chạm vào «label». Sửa để cập nhật đúng cách, giữ «download()» ngoài MainActor.`,
    'Bạn cần chuyển sang MainActor cho một đoạn ngắn, và có hàm «run» dành cho việc này.',
    '«MainActor.run» hợp khi chỉ có một đoạn ngắn. Nếu phải lặp lại ở nhiều nơi, bạn hãy viết hẳn một hàm «@MainActor func setLabel(_:)» rồi «await» nó.',
    swift({ solo: 1, bad: "main actor-isolated", title: 'Đề bài: lỗi biên dịch' })`
// biến ở main.swift tự thuộc MainActor
var label = "Đang tải"

nonisolated func download() async {
    let text = "Phở bò"   // giả sử vừa tải xong
    label = text
}

await download()
print(label)`,
    swift({ solo: 1, run: 'Phở bò', title: 'Lời giải' })`
// biến ở main.swift tự thuộc MainActor
var label = "Đang tải"

nonisolated func download() async {
    let text = "Phở bò"
    await MainActor.run { label = text }
}

await download()
print(label)`),
  ex('Giữ giao diện sống', MID, `
«ticker» giả làm giao diện, mỗi 20 ms cập nhật một lần. «crunch()» chiếm main thread 300 ms nên giao diện đứng. Sửa **chỉ hàm «open()»** để giao diện vẫn chạy.`,
    '«Task { }» trong lớp này vẫn thuộc MainActor. Bạn cần loại task không thừa hưởng gì cả, rồi «await» giá trị của nó.',
    '«Task.detached» đưa «crunch()» sang thread pool, còn «open()» tạm dừng nên main thread rảnh. Chương 12 có cách gọn hơn từ Swift 6.2 là «@concurrent».',
    swift({ solo: 1, run: 'Kết quả 42, giao diện sống: false', title: 'Đề bài' })`
nonisolated func crunch() -> Int {   // nặng CPU, 300 ms
    let end = ContinuousClock.now + .milliseconds(300)
    while ContinuousClock.now < end {}
    return 42
}

@MainActor final class Screen {
    var frames = 0

    func open() async -> Int {
        crunch()
    }
}

// ---- Khung chạy thử: ticker đóng vai giao diện ----
let screen = Screen()
let ticker = Task {
    while !Task.isCancelled {
        try? await Task.sleep(for: .milliseconds(20))
        screen.frames += 1
    }
}
await Task.yield()
let answer = await screen.open()
print("Kết quả \(answer), giao diện sống: \(screen.frames > 3)")
ticker.cancel()`,
    swift({ solo: 1, run: 'Kết quả 42, giao diện sống: true', title: 'Lời giải' })`
nonisolated func crunch() -> Int {
    let end = ContinuousClock.now + .milliseconds(300)
    while ContinuousClock.now < end {}
    return 42
}

@MainActor final class Screen {
    var frames = 0

    func open() async -> Int {
        await Task.detached { crunch() }.value
    }
}

// ---- Khung chạy thử: ticker đóng vai giao diện ----
let screen = Screen()
let ticker = Task {
    while !Task.isCancelled {
        try? await Task.sleep(for: .milliseconds(20))
        screen.frames += 1
    }
}
await Task.yield()
let answer = await screen.open()
print("Kết quả \(answer), giao diện sống: \(screen.frames > 3)")
ticker.cancel()`),
  ex('Vì sao app đứng hình?', MID, `
Đoạn này biên dịch được nhưng **treo vĩnh viễn**. Bạn giải thích vì sao, rồi sửa lại. (Nếu chạy thử thì bấm Ctrl+C để thoát.)`,
    '«Task { }» tạo trong hàm «@MainActor» sẽ chạy ở đâu? Lúc đó main thread đang làm gì?',
    'Main thread đứng ở «wait()» để đợi «signal()». Nhưng task sẽ gọi «signal()» lại cần chính main thread để chạy, nên hai bên đợi nhau mãi: **deadlock**. Không có cách nào biến async thành đồng bộ một cách an toàn, vì vậy bạn để hàm là «async» và «await» nó.',
    swift({ solo: 1, hang: 1, title: 'Đề bài: chương trình này treo' })`
import Dispatch

func fetchPrice() async -> Int { 45_000 }

// biến ở main.swift tự thuộc MainActor
var price = 0

@MainActor func loadPrice() {
    let done = DispatchSemaphore(value: 0)
    Task {
        price = await fetchPrice()
        done.signal()
    }
    done.wait()   // đợi task xong
}

loadPrice()
print("Giá:", price)`,
    swift({ solo: 1, run: 'Giá: 45000', title: 'Lời giải' })`
func fetchPrice() async -> Int { 45_000 }

// biến ở main.swift tự thuộc MainActor
var price = 0

@MainActor func loadPrice() async {
    // tạm dừng, main thread được trả lại
    price = await fetchPrice()
}

await loadPrice()
print("Giá:", price)`)],

'sendable': [
  ex('Đóng hộp mang đi', EASY, `
«Receipt» không gửi được sang task khác. Sửa **khai báo kiểu** để đoạn này biên dịch, không dùng «@unchecked».`,
    'Hoá đơn chỉ là dữ liệu. Vậy nó có cần là class không?',
    'Struct gồm toàn thành phần Sendable thì tự động Sendable, vì mỗi bên giữ một bản sao. Nếu buộc phải là class thì dùng «final class» với toàn «let», và khai báo «Sendable».',
    swift({ solo: 1, bad: 'data race', title: 'Đề bài: lỗi biên dịch' })`
class Receipt {
    var dish: String
    var total: Int
    init(dish: String, total: Int) {
        self.dish = dish
        self.total = total
    }
}

func send() async {
    let receipt = Receipt(dish: "Phở bò", total: 50_000)
    let upload = Task.detached { print("Gửi", receipt.dish) }
    print("Lưu", receipt.total)
    await upload.value
}

await send()`,
    swift({ solo: 1, run: /^(Gửi Phở bò\nLưu 50000|Lưu 50000\nGửi Phở bò)$/, want: 'Lưu 50000\nGửi Phở bò\n(hai dòng có thể đổi chỗ)', title: 'Lời giải' })`
struct Receipt {
    var dish: String
    var total: Int
}

func send() async {
    let receipt = Receipt(dish: "Phở bò", total: 50_000)
    let upload = Task.detached { print("Gửi", receipt.dish) }
    print("Lưu", receipt.total)
    await upload.value
}

await send()`),
  ex('Máy phát số thứ tự', MID, `
Viết «final class NumberMachine: Sendable» có hàm **đồng bộ** «next()» trả về 1, 2, 3… Gọi từ 1000 task cùng lúc không được trùng số nào.`,
    'Hàm phải đồng bộ nên không dùng actor được. Trong «withLock», bạn được sửa giá trị qua «$0».',
    'Tăng và đọc phải nằm trong **cùng một** «withLock». Khoá hai lần (một lần tăng, một lần đọc) thì vẫn có thể trùng, dù không có data race.',
    swift({ solo: 1, bad: "cannot find 'NumberMachine'", title: 'Đề bài' })`
import Synchronization

// Viết NumberMachine ở đây

// ---- Khung chạy thử: 1000 task cùng lấy số ----
func takeNumbers(from machine: NumberMachine) async -> Set<Int> {
    await withTaskGroup(of: Int.self) { group in
        for _ in 0..<1000 {
            group.addTask { machine.next() }
        }
        var seen: Set<Int> = []
        for await number in group { seen.insert(number) }
        return seen
    }
}

let numbers = await takeNumbers(from: NumberMachine())
print("\(numbers.count) số khác nhau, lớn nhất \(numbers.max()!)")`,
    swift({ solo: 1, run: '1000 số khác nhau, lớn nhất 1000', title: 'Lời giải', alt: 'Phải ghi «nonisolated final class», nếu không «next()» tự thuộc MainActor.' })`
import Synchronization

final class NumberMachine: Sendable {
    private let last = Mutex(0)

    func next() -> Int {
        last.withLock {
            $0 += 1
            return $0
        }
    }
}

// ---- Khung chạy thử: 1000 task cùng lấy số ----
func takeNumbers(from machine: NumberMachine) async -> Set<Int> {
    await withTaskGroup(of: Int.self) { group in
        for _ in 0..<1000 {
            group.addTask { machine.next() }
        }
        var seen: Set<Int> = []
        for await number in group { seen.insert(number) }
        return seen
    }
}

let numbers = await takeNumbers(from: NumberMachine())
print("\(numbers.count) số khác nhau, lớn nhất \(numbers.max()!)")`)],

'isolation': [
  ex('Chạy ở đâu?', MID, `
Dự án **đã bật** «NonisolatedNonsendingByDefault». Từ một hàm «@MainActor», bạn gọi lần lượt các hàm sau. Mỗi thân hàm chạy trên main thread hay thread pool?

- «nonisolated func a() async»
- «@concurrent func b() async»
- «nonisolated func c()»
- «func d()» nằm trong «actor Store»
- Thân của «Task.detached { … }»`,
    'Mở lại mô phỏng “f() chạy ở đâu?” ở bước 1, bật ô cờ rồi thử từng dòng.', `
- **a** chạy ở main thread, vì với cờ này nó ở lại nơi gọi.
- **b** luôn chạy ở thread pool.
- **c** chạy ở main thread, vì hàm đồng bộ không bao giờ tự đổi chỗ.
- **d** chạy trong actor «Store», tức là trên thread pool chứ không phải main thread.
- **detached** chạy ở thread pool, vì không thừa hưởng gì.

Nếu **tắt** cờ, chỉ có **a** đổi, chuyển sang thread pool.`),
  ex('Một từ khoá để hết đơ', MID, `
«decode()» đang ở lại MainActor vì là «nonisolated(nonsending)». Bạn đổi **một** từ khoá ở khai báo của nó để giao diện sống lại, không sửa chỗ khác.`,
    'Từ khoá này có từ Swift 6.2, nghĩa là “luôn chạy trên thread pool”.',
    'So với «Task.detached» ở chương 10, cách này đặt quyết định ở **nơi khai báo**. Nhờ vậy ai gọi cũng đúng, task vẫn giữ ưu tiên và vẫn nhận được lệnh huỷ.',
    swift({ solo: 1, min: 6.2, run: 'Kết quả 42, giao diện sống: false', title: 'Đề bài (Swift 6.2 trở lên)' })`
nonisolated(nonsending) func decode() async -> Int {
    let end = ContinuousClock.now + .milliseconds(300)
    while ContinuousClock.now < end {}   // việc nặng
    return 42
}

// ---- Khung chạy thử: ticker đóng vai giao diện ----
var frames = 0

let ticker = Task {
    while !Task.isCancelled {
        try? await Task.sleep(for: .milliseconds(20))
        frames += 1
    }
}
await Task.yield()
let answer = await decode()
print("Kết quả \(answer), giao diện sống: \(frames > 3)")
ticker.cancel()`,
    swift({ solo: 1, min: 6.2, run: 'Kết quả 42, giao diện sống: true', title: 'Lời giải' })`
@concurrent func decode() async -> Int {
    let end = ContinuousClock.now + .milliseconds(300)
    while ContinuousClock.now < end {}
    return 42
}

// ---- Khung chạy thử: ticker đóng vai giao diện ----
var frames = 0

let ticker = Task {
    while !Task.isCancelled {
        try? await Task.sleep(for: .milliseconds(20))
        frames += 1
    }
}
await Task.yield()
let answer = await decode()
print("Kết quả \(answer), giao diện sống: \(frames > 3)")
ticker.cancel()`)],

'ke-thua': [
  ex('Đếm bàn không trùng', MID, `
Code nền muốn đếm số bàn khác nhau bằng «Set», nhưng «Table» không khớp được «Hashable». Sửa **trong lớp Table** cho chạy.`,
    'Bước 2 có bốn cách. Ở đây «countUnique» chạy ở thread nền, và hai bàn bằng nhau khi cùng «id», mà «id» là «let».',
    '«==» và «hash(into:)» chỉ đọc «id», một «let» kiểu Sendable, nên ghi «nonisolated» là gọi được ở mọi nơi. Bạn đừng đưa «guests» vào «hash», vì vừa không biên dịch được, vừa làm «Set» lạc mất phần tử khi số khách đổi.',
    swift({ solo: 1, bad: 'main actor-isolated', title: 'Đề bài: lỗi biên dịch' })`
@MainActor final class Table: Hashable {
    let id: Int
    var guests = 0
    init(id: Int) { self.id = id }

    static func == (a: Table, b: Table) -> Bool {
        a.id == b.id
    }
    func hash(into hasher: inout Hasher) {
        hasher.combine(id)
    }
}

// chạy ở thread nền
nonisolated func countUnique(_ tables: [Table]) -> Int {
    Set(tables).count
}

// ---- Khung chạy thử ----
let tables = [1, 2, 2, 5].map { Table(id: $0) }
let count = await Task.detached { countUnique(tables) }.value
print(count, "bàn khác nhau")`,
    swift({ solo: 1, run: '3 bàn khác nhau', title: 'Lời giải', alt: 'Ghi thêm «nonisolated Hashable» ở dòng khai báo, vì ở đó «Hashable» được hiểu là «@MainActor Hashable».' })`
@MainActor final class Table: Hashable {
    let id: Int
    var guests = 0
    init(id: Int) { self.id = id }

    nonisolated static func == (a: Table, b: Table) -> Bool {
        a.id == b.id
    }
    nonisolated func hash(into hasher: inout Hasher) {
        hasher.combine(id)
    }
}

// chạy ở thread nền
nonisolated func countUnique(_ tables: [Table]) -> Int {
    Set(tables).count
}

// ---- Khung chạy thử ----
let tables = [1, 2, 2, 5].map { Table(id: $0) }
let count = await Task.detached { countUnique(tables) }.value
print(count, "bàn khác nhau")`),
  ex('Bếp giả để test', MID, `
«OrderScreen» gọi thẳng bếp thật, nên lần test nào cũng phải chờ 3 giây. Viết protocol «Kitchen» để bếp thật (actor) và «FakeKitchen» (struct, trả lời ngay) cùng khớp, rồi cho «OrderScreen» nhận bếp từ bên ngoài.`,
    'Hàm trong protocol phải là «async» thì actor mới khớp được. Màn hình gửi lời gọi sang bếp ở vùng khác, nên bếp phải Sendable.',
    'Yêu cầu «async» nhận cả hàm đồng bộ của struct lẫn hàm của actor. Đây là cách phổ biến để test code dùng actor mà không cần mạng hay phải chờ. «FakeKitchen» còn có thể trả lỗi hoặc món sai theo ý bạn.',
    swift({ solo: 1, bad: "cannot find 'FakeKitchen'", title: 'Đề bài' })`
actor RealKitchen {
    private var served = 0

    func cook(_ dish: String) async -> String {
        try? await Task.sleep(for: .seconds(3))
        served += 1
        return "\(dish), tô số \(served)"
    }
}

// Viết protocol Kitchen và FakeKitchen ở đây

@MainActor final class OrderScreen {
    let kitchen = RealKitchen()
    var text = ""

    func order(_ dish: String) async {
        text = await kitchen.cook(dish)
    }
}

// ---- Khung chạy thử ----
let screen = OrderScreen(kitchen: FakeKitchen())
await screen.order("Phở")
print(screen.text)`,
    swift({ solo: 1, run: 'Phở giả', title: 'Lời giải' })`
protocol Kitchen: Sendable {
    func cook(_ dish: String) async -> String
}

actor RealKitchen: Kitchen {
    private var served = 0

    func cook(_ dish: String) async -> String {
        try? await Task.sleep(for: .seconds(3))
        served += 1
        return "\(dish), tô số \(served)"
    }
}

struct FakeKitchen: Kitchen {
    func cook(_ dish: String) -> String { "\(dish) giả" }
}

@MainActor final class OrderScreen {
    let kitchen: any Kitchen
    var text = ""

    init(kitchen: any Kitchen) { self.kitchen = kitchen }

    func order(_ dish: String) async {
        text = await kitchen.cook(dish)
    }
}

// ---- Khung chạy thử ----
let screen = OrderScreen(kitchen: FakeKitchen())
await screen.order("Phở")
print(screen.text)`),
  ex('Crash khi đóng màn hình', HARD, `
Đoạn này biên dịch được nhưng thỉnh thoảng crash lúc đóng màn hình, và khung chạy thử dựng lại đúng tình huống đó. Vì sao crash? Bạn sửa cho hết, không dùng «assumeIsolated» hay «nonisolated(unsafe)».`,
    'Ai là người buông «screen» sau cùng, và người đó đang ở thread nào?',
    '«assumeIsolated» chỉ là một lời cam kết của bạn. Khi task nền buông tay sau cùng, «deinit» chạy ngay trên thread nền, cam kết đó sai và app dừng. Còn «isolated deinit» thật sự đưa việc dọn về MainActor rồi mới chạy. Nếu app còn chạy trên máy cũ hơn iOS 18.4 thì viết hàm «close()» và gọi nó lúc màn hình biến mất.',
    swift({ solo: 1, min: 6.2, crash: 1, title: 'Đề bài: crash lúc chạy' })`
class Speaker {
    func stop() { print("Đã tắt nhạc") }
}

@MainActor final class MusicScreen {
    nonisolated(unsafe) let speaker = Speaker()

    deinit {
        MainActor.assumeIsolated { speaker.stop() }
    }
}

// ---- Khung chạy thử: task nền giữ màn hình lâu hơn ----
@MainActor func openAndClose() -> Task<Void, Never> {
    let screen = MusicScreen()
    return Task.detached {
        try? await Task.sleep(for: .milliseconds(50))
        _ = screen
    }
}

await openAndClose().value
try await Task.sleep(for: .milliseconds(50))
print("App vẫn chạy")`,
    swift({ solo: 1, min: 6.2, run: 'Đã tắt nhạc\nApp vẫn chạy', title: 'Lời giải' })`
class Speaker {
    func stop() { print("Đã tắt nhạc") }
}

@MainActor final class MusicScreen {
    let speaker = Speaker()

    isolated deinit {
        speaker.stop()
    }
}

// ---- Khung chạy thử: task nền giữ màn hình lâu hơn ----
@MainActor func openAndClose() -> Task<Void, Never> {
    let screen = MusicScreen()
    return Task.detached {
        try? await Task.sleep(for: .milliseconds(50))
        _ = screen
    }
}

await openAndClose().value
try await Task.sleep(for: .milliseconds(50))
print("App vẫn chạy")`)],

'continuation': [
  ex('Bọc máy dịch cũ', EASY, `
Viết «translate(_:)» dạng «async throws», bọc quanh «legacyTranslate».`,
    'Dùng «withCheckedThrowingContinuation». Callback đưa sẵn một «Result», và continuation có hàm nhận thẳng «Result».',
    '«resume(with:)» nhận thẳng «Result» nên chỉ cần một dòng, không thể quên nhánh nào.',
    swift({ solo: 1, bad: "cannot find 'translate'", title: 'Đề bài' })`
import Dispatch

struct UnknownWord: Error {}

func legacyTranslate(
    _ word: String,
    done: @escaping @Sendable (Result<String, Error>) -> Void
) {
    DispatchQueue.global().async {
        if word == "phở" {
            done(.success("noodle soup"))
        } else {
            done(.failure(UnknownWord()))
        }
    }
}

// Viết translate(_:) ở đây

print(try await translate("phở"))
do {
    print(try await translate("xyz"))
} catch {
    print("Không dịch được")
}`,
    swift({ solo: 1, run: 'noodle soup\nKhông dịch được', title: 'Lời giải' })`
import Dispatch

struct UnknownWord: Error {}

func legacyTranslate(
    _ word: String,
    done: @escaping @Sendable (Result<String, Error>) -> Void
) {
    DispatchQueue.global().async {
        if word == "phở" {
            done(.success("noodle soup"))
        } else {
            done(.failure(UnknownWord()))
        }
    }
}

func translate(_ word: String) async throws -> String {
    try await withCheckedThrowingContinuation { continuation in
        legacyTranslate(word) { continuation.resume(with: $0) }
    }
}

print(try await translate("phở"))
do {
    print(try await translate("xyz"))
} catch {
    print("Không dịch được")
}`),
  ex('Nhánh quên trả lời', MID, `
Đoạn này treo khi không tìm thấy món. Bạn tìm nhánh bị bỏ sót và sửa để ném «NotFound». (Khi chạy, console sẽ in ra một dòng cảnh báo.)`,
    'API cũ gọi lại với «(nil, nil)» khi không có kết quả. Nhánh nào đang xử lý trường hợp đó?',
    'Phải «resume» đúng một lần trên **mọi** nhánh. Viết kiểu «if … else if …» mà thiếu «else» cuối là lỗi kinh điển. Bản checked in ra “leaked its continuation” để bạn lần ra.',
    swift({ solo: 1, hang: 'leaked its continuation', title: 'Đề bài: chương trình này treo' })`
struct NotFound: Error {}

func legacyFind(
    _ name: String,
    done: @escaping @Sendable (Int?, Error?) -> Void
) {
    // không thấy thì gọi done(nil, nil)
    done(name == "phở" ? 50_000 : nil, nil)
}

func price(of name: String) async throws -> Int {
    try await withCheckedThrowingContinuation { continuation in
        legacyFind(name) { price, error in
            if let price {
                continuation.resume(returning: price)
            } else if let error {
                continuation.resume(throwing: error)
            }
        }
    }
}

print(try await price(of: "phở"))
do {
    print(try await price(of: "bún"))
} catch {
    print("Lỗi:", error)
}`,
    swift({ solo: 1, run: '50000\nLỗi: NotFound()', title: 'Lời giải' })`
struct NotFound: Error {}

func legacyFind(
    _ name: String,
    done: @escaping @Sendable (Int?, Error?) -> Void
) {
    done(name == "phở" ? 50_000 : nil, nil)
}

func price(of name: String) async throws -> Int {
    try await withCheckedThrowingContinuation { continuation in
        legacyFind(name) { price, error in
            if let price {
                continuation.resume(returning: price)
            } else {
                // không còn khe hở
                continuation.resume(throwing: error ?? NotFound())
            }
        }
    }
}

print(try await price(of: "phở"))
do {
    print(try await price(of: "bún"))
} catch {
    print("Lỗi:", error)
}`),
  ex('Huỷ xong thì treo', HARD, `
«waitForBell(_:)» chờ khách bấm chuông. Khi task bị huỷ, nó đã gọi «stop()» đúng như chương này dạy, vậy mà task vẫn treo. Bạn tìm nguyên nhân rồi sửa để nơi gọi nhận được «CancellationError».`,
    'Sau «stop()», ai sẽ gọi «resume»? Bạn phải tự làm việc đó, nhưng chuông có thể kêu đúng lúc bạn huỷ, mà mỗi continuation chỉ được «resume» một lần.',
    '«Download» trong bài gọi lại cả khi bị huỷ, còn «Bell» thì im luôn, nên phải có người khác «resume». Cất continuation vào «Mutex» rồi **lấy hẳn ra** trước khi dùng thì ai tới trước mới lấy được. Người tới sau thấy «nil» nên không làm gì, nhờ vậy không bao giờ có hai lần «resume».',
    swift({ solo: 1, hang: 'leaked its continuation', title: 'Đề bài: chương trình này treo' })`
import Synchronization

// Thư viện cũ, không sửa được.
// stop() xong là nó im luôn, không gọi lại.
nonisolated final class Bell: Sendable {
    typealias Ring = @Sendable () -> Void
    private let onRing = Mutex<Ring?>(nil)

    func wait(_ ring: @escaping Ring) {
        onRing.withLock { $0 = ring }
    }
    func stop() { onRing.withLock { $0 = nil } }
}

func waitForBell(_ bell: Bell) async throws {
    try await withTaskCancellationHandler {
        try await withCheckedThrowingContinuation { next in
            bell.wait { next.resume() }
        }
    } onCancel: {
        bell.stop()
    }
}

// ---- Khung chạy thử: huỷ sau 100 ms ----
let bell = Bell()
let task = Task { try await waitForBell(bell) }
try await Task.sleep(for: .milliseconds(100))
task.cancel()
do {
    try await task.value
    print("Có chuông")
} catch {
    print("Đã thôi chờ")
}`,
    swift({ solo: 1, run: 'Đã thôi chờ', title: 'Lời giải' })`
import Synchronization

// Thư viện cũ, không sửa được.
// stop() xong là nó im luôn, không gọi lại.
nonisolated final class Bell: Sendable {
    typealias Ring = @Sendable () -> Void
    private let onRing = Mutex<Ring?>(nil)

    func wait(_ ring: @escaping Ring) {
        onRing.withLock { $0 = ring }
    }
    func stop() { onRing.withLock { $0 = nil } }
}

typealias Next = CheckedContinuation<Void, Error>

func waitForBell(_ bell: Bell) async throws {
    let slot = Mutex<Next?>(nil)

    // lấy hẳn ra, nên chỉ một người lấy được
    let take: @Sendable () -> Next? = {
        slot.withLock { next in
            defer { next = nil }
            return next
        }
    }

    try await withTaskCancellationHandler {
        try await withCheckedThrowingContinuation { next in
            slot.withLock { $0 = next }
            bell.wait { take()?.resume() }
            // lệnh huỷ tới trước khi kịp cất
            if Task.isCancelled {
                bell.stop()
                take()?.resume(throwing: CancellationError())
            }
        }
    } onCancel: {
        bell.stop()
        take()?.resume(throwing: CancellationError())
    }
}

// ---- Khung chạy thử: huỷ sau 100 ms ----
let bell = Bell()
let task = Task { try await waitForBell(bell) }
try await Task.sleep(for: .milliseconds(100))
task.cancel()
do {
    try await task.value
    print("Có chuông")
} catch {
    print("Đã thôi chờ")
}`)],

'async-stream': [
  ex('Đếm ngược', EASY, `
Viết «countdown(from:)» trả về «AsyncStream<Int>», phát ra n, n-1, …, 1, mỗi 100 ms một số, rồi kết thúc.`,
    'Trong closure của «AsyncStream { continuation in … }», bạn tạo một «Task» để «yield» từng số, và đừng quên báo hết.',
    'Nếu thiếu «finish()», vòng «for await» đợi mãi và “Hết giờ” không bao giờ được in. «onTermination» dừng task bên trong khi người nghe bỏ đi giữa chừng.',
    swift({ solo: 1, bad: "cannot find 'countdown'", title: 'Đề bài' })`
// Viết countdown(from:) ở đây

for await number in countdown(from: 3) { print(number) }
print("Hết giờ")`,
    swift({ solo: 1, run: '3\n2\n1\nHết giờ', title: 'Lời giải' })`
func countdown(from start: Int) -> AsyncStream<Int> {
    AsyncStream { continuation in
        let task = Task {
            for number in stride(from: start, to: 0, by: -1) {
                continuation.yield(number)
                try? await Task.sleep(for: .milliseconds(100))
            }
            continuation.finish()
        }
        continuation.onTermination = { _ in task.cancel() }
    }
}

for await number in countdown(from: 3) { print(number) }
print("Hết giờ")`),
  ex('Đồng hồ không chịu tắt', MID, `
Người nghe chỉ lấy hai số rồi «break», nhưng «Ticker» vẫn chạy ngầm và tốn pin. Bạn sửa «ticks(of:)».`,
    'Continuation có một thuộc tính là closure, được gọi khi stream kết thúc vì **bất kỳ** lý do gì.',
    'Khi rời vòng lặp thì không còn ai giữ stream, nên nó kết thúc và gọi «onTermination». Nếu bạn cất stream vào một biến sống lâu hơn, nguồn sẽ chạy tới khi biến đó được giải phóng. Mọi stream bọc một nguồn bên ngoài (GPS, thông báo, socket) đều cần dòng này.',
    swift({ solo: 1, run: '1\n2\nCòn chạy: true', title: 'Đề bài' })`
import Synchronization

// Nguồn phát số, có sẵn. Chỉ cần sửa ticks(of:) bên dưới.
final class Ticker: Sendable {
    private let task = Mutex<Task<Void, Never>?>(nil)
    var isRunning: Bool { task.withLock { $0 != nil } }

    func start(_ tick: @escaping @Sendable (Int) -> Void) {
        let loop = Task {
            var n = 0
            while !Task.isCancelled {
                n += 1
                tick(n)
                try? await Task.sleep(for: .milliseconds(20))
            }
        }
        task.withLock { $0 = loop }
    }
    func stop() { task.withLock { $0?.cancel(); $0 = nil } }
}

func ticks(of ticker: Ticker) -> AsyncStream<Int> {
    AsyncStream { continuation in
        ticker.start { continuation.yield($0) }
    }
}

// ---- Khung chạy thử ----
func listen(to ticker: Ticker) async {
    for await n in ticks(of: ticker) {
        print(n)
        if n == 2 { break }
    }
}

let ticker = Ticker()
await listen(to: ticker)
try await Task.sleep(for: .milliseconds(100))
print("Còn chạy:", ticker.isRunning)`,
    swift({ solo: 1, run: '1\n2\nCòn chạy: false', title: 'Lời giải', alt: 'Phải ghi «nonisolated final class», nếu không «stop()» tự thuộc MainActor.' })`
import Synchronization

// Nguồn phát số, có sẵn. Chỉ cần sửa ticks(of:) bên dưới.
final class Ticker: Sendable {
    private let task = Mutex<Task<Void, Never>?>(nil)
    var isRunning: Bool { task.withLock { $0 != nil } }

    func start(_ tick: @escaping @Sendable (Int) -> Void) {
        let loop = Task {
            var n = 0
            while !Task.isCancelled {
                n += 1
                tick(n)
                try? await Task.sleep(for: .milliseconds(20))
            }
        }
        task.withLock { $0 = loop }
    }
    func stop() { task.withLock { $0?.cancel(); $0 = nil } }
}

func ticks(of ticker: Ticker) -> AsyncStream<Int> {
    AsyncStream { continuation in
        // đặt trước khi bắt đầu
        continuation.onTermination = { _ in ticker.stop() }
        ticker.start { continuation.yield($0) }
    }
}

// ---- Khung chạy thử ----
func listen(to ticker: Ticker) async {
    for await n in ticks(of: ticker) {
        print(n)
        if n == 2 { break }
    }
}

let ticker = Ticker()
await listen(to: ticker)
try await Task.sleep(for: .milliseconds(100))
print("Còn chạy:", ticker.isRunning)`),
  ex('Tin nhắn tới quán lộn thứ tự', MID, `
Khách nhắn ba tin liên tiếp, nhưng quán nhận tin ngắn trước, tin dài sau. Sửa «ChatBox» để quán luôn nhận đúng thứ tự gửi. «send(_:)» vẫn phải là hàm đồng bộ, vì nút bấm gọi nó.`,
    'Mỗi tin đang có một task riêng nên tin nào gửi nhanh thì tới trước. Nếu chỉ một task lo việc gửi thì các tin nằm chờ ở đâu?',
    '«yield» không phải chờ nên «send(_:)» vẫn đồng bộ. Các tin nằm trong stream theo thứ tự được bỏ vào, còn task duy nhất ở đầu kia gửi xong một tin mới lấy tin kế tiếp. «finish()» trong «deinit» để vòng «for» kết thúc khi màn hình chat đóng lại, nếu không task đó chờ mãi.',
    swift({ solo: 1, run: 'à, bỏ hành\nmột tô chay\nhai tô phở bò', title: 'Đề bài' })`
actor Shop {
    private(set) var inbox: [String] = []
    func receive(_ text: String) { inbox.append(text) }
}

// tin càng dài thì gửi càng lâu
func upload(_ text: String, to shop: Shop) async {
    let time = Duration.milliseconds(text.count * 40)
    try? await Task.sleep(for: time)
    await shop.receive(text)
}

final class ChatBox {
    private let shop: Shop

    init(shop: Shop) { self.shop = shop }

    func send(_ text: String) {
        Task { [shop] in await upload(text, to: shop) }
    }
}

// ---- Khung chạy thử: khách bấm gửi ba lần ----
let shop = Shop()
let box = ChatBox(shop: shop)
box.send("hai tô phở bò")
box.send("một tô chay")
box.send("à, bỏ hành")
try await Task.sleep(for: .seconds(2))
for text in await shop.inbox { print(text) }`,
    swift({ solo: 1, run: 'hai tô phở bò\nmột tô chay\nà, bỏ hành', title: 'Lời giải' })`
actor Shop {
    private(set) var inbox: [String] = []
    func receive(_ text: String) { inbox.append(text) }
}

// tin càng dài thì gửi càng lâu
func upload(_ text: String, to shop: Shop) async {
    let time = Duration.milliseconds(text.count * 40)
    try? await Task.sleep(for: time)
    await shop.receive(text)
}

final class ChatBox {
    private let outbox: AsyncStream<String>.Continuation

    init(shop: Shop) {
        let (texts, outbox) = AsyncStream.makeStream(
            of: String.self
        )
        self.outbox = outbox
        Task {
            // gửi xong tin này mới tới tin sau
            for await text in texts {
                await upload(text, to: shop)
            }
        }
    }

    func send(_ text: String) { outbox.yield(text) }

    deinit { outbox.finish() }
}

// ---- Khung chạy thử: khách bấm gửi ba lần ----
let shop = Shop()
let box = ChatBox(shop: shop)
box.send("hai tô phở bò")
box.send("một tô chay")
box.send("à, bỏ hành")
try await Task.sleep(for: .seconds(2))
for text in await shop.inbox { print(text) }`)],

'cau-noi': [
  ex('Đếm ngược mở cửa', MID, `
Viết «Countdown» để vòng for bên dưới lần lượt nhận 3, 2, 1, mỗi số cách nhau 100 mili giây.`,
    'Bạn cần hai kiểu. «Countdown» có «makeAsyncIterator()», còn iterator có «mutating func next() async -> Int?». Trả về «nil» nghĩa là hết.',
    'Trạng thái (còn mấy giây) nằm trong iterator chứ không nằm trong «Countdown», nên hai vòng for trên cùng một «Countdown» vẫn đếm riêng. «isCancelled» giúp vòng for dừng khi task bị huỷ, vì «try?» đã nuốt mất lỗi huỷ của «sleep».',
    swift({ solo: 1, bad: "cannot find 'Countdown'", title: 'Đề bài' })`
// Viết Countdown ở đây

// ---- Khung chạy thử ----
for await second in Countdown(from: 3) {
    print(second)
}
print("Mở cửa!")`,
    swift({ solo: 1, run: '3\n2\n1\nMở cửa!', title: 'Lời giải' })`
struct Countdown: AsyncSequence {
    let from: Int

    struct AsyncIterator: AsyncIteratorProtocol {
        var left: Int

        mutating func next() async -> Int? {
            guard left > 0, !Task.isCancelled else { return nil }
            defer { left -= 1 }
            try? await Task.sleep(for: .milliseconds(100))
            return left
        }
    }

    func makeAsyncIterator() -> AsyncIterator {
        AsyncIterator(left: from)
    }
}

// ---- Khung chạy thử ----
for await second in Countdown(from: 3) {
    print(second)
}
print("Mở cửa!")`),
  ex('Màn hình mở muộn', HARD, `
«OrderBoard» phát đơn cho nhiều màn hình. Thu ngân mở màn hình muộn nên thiếu những đơn đã tới trước. Sửa để **ai mở lúc nào cũng nhận đủ**, theo đúng thứ tự.`,
    'Actor phải nhớ các đơn đã phát. Lúc có người nghe mới, đẩy các đơn cũ vào stream của họ trước khi ghi tên.',
    'Trong «orders()» không có «await» nào, nên không đơn mới nào chen được vào giữa lúc phát lại đơn cũ và lúc ghi tên. Nếu thêm một «await» ở giữa thì gặp ngay lỗi reentrancy của chương 9, tức là sót đơn hoặc sai thứ tự.',
    swift({ solo: 1, run: 'Bếp: [1, 2, 3]\nThu ngân: [3]', title: 'Đề bài: thu ngân thiếu đơn' })`
import Foundation

actor OrderBoard {
    private var listeners: [UUID: AsyncStream<Int>.Continuation] = [:]

    func orders() -> AsyncStream<Int> {
        let (stream, continuation) = AsyncStream.makeStream(of: Int.self)
        listeners[UUID()] = continuation
        return stream
    }

    func add(_ order: Int) {
        for listener in listeners.values { listener.yield(order) }
    }

    func close() {
        for listener in listeners.values { listener.finish() }
        listeners = [:]
    }
}

// ---- Khung chạy thử ----
func collect(_ stream: AsyncStream<Int>) -> Task<[Int], Never> {
    Task {
        var got: [Int] = []
        for await order in stream { got.append(order) }
        return got
    }
}

let board = OrderBoard()
let kitchen = collect(await board.orders())
await board.add(1)
await board.add(2)
let cashier = collect(await board.orders())   // mở muộn
await board.add(3)
await board.close()
print("Bếp:", await kitchen.value)
print("Thu ngân:", await cashier.value)`,
    swift({ solo: 1, run: 'Bếp: [1, 2, 3]\nThu ngân: [1, 2, 3]', title: 'Lời giải' })`
import Foundation

actor OrderBoard {
    private var past: [Int] = []
    private var listeners: [UUID: AsyncStream<Int>.Continuation] = [:]

    func orders() -> AsyncStream<Int> {
        let (stream, continuation) = AsyncStream.makeStream(of: Int.self)
        for order in past { continuation.yield(order) }
        listeners[UUID()] = continuation
        return stream
    }

    func add(_ order: Int) {
        past.append(order)
        for listener in listeners.values { listener.yield(order) }
    }

    func close() {
        for listener in listeners.values { listener.finish() }
        listeners = [:]
    }
}

// ---- Khung chạy thử ----
func collect(_ stream: AsyncStream<Int>) -> Task<[Int], Never> {
    Task {
        var got: [Int] = []
        for await order in stream { got.append(order) }
        return got
    }
}

let board = OrderBoard()
let kitchen = collect(await board.orders())
await board.add(1)
await board.add(2)
let cashier = collect(await board.orders())   // mở muộn
await board.add(3)
await board.close()
print("Bếp:", await kitchen.value)
print("Thu ngân:", await cashier.value)`)],

'swiftui': [
  ex('Vòng xoay không chịu tắt', EASY, `
Khi tải lỗi, vòng xoay quay mãi vì «isLoading» không bao giờ về «false». Sửa «load()» sao cho đúng ở **mọi** đường thoát.`,
    'Có một từ khoá Swift chạy một đoạn code khi rời hàm, dù rời bằng cách nào.',
    'Khi đặt «defer» cạnh dòng bật lên, bạn không thể quên tắt, kể cả khi sau này có thêm «return» hay «throw».',
    swift({ solo: 1, run: 'Đang xoay: true', title: 'Đề bài' })`
struct Offline: Error {}
func fetchDishes() async throws -> [String] { throw Offline() }

@MainActor final class MenuModel {
    var dishes: [String] = []
    var isLoading = false

    func load() async throws {
        isLoading = true
        dishes = try await fetchDishes()
        isLoading = false
    }
}

let model = MenuModel()
try? await model.load()
print("Đang xoay:", model.isLoading)`,
    swift({ solo: 1, run: 'Đang xoay: false', title: 'Lời giải' })`
struct Offline: Error {}
func fetchDishes() async throws -> [String] { throw Offline() }

@MainActor final class MenuModel {
    var dishes: [String] = []
    var isLoading = false

    func load() async throws {
        isLoading = true
        defer { isLoading = false }
        dishes = try await fetchDishes()
    }
}

let model = MenuModel()
try? await model.load()
print("Đang xoay:", model.isLoading)`),
  ex('Debounce không cần SwiftUI', HARD, `
Đôi khi logic tìm kiếm nằm ở view model, không dùng được «.task(id:)». Sửa «type(_:)» để gõ nhanh bốn lần chỉ gửi **một** request, chờ 100 ms sau phím cuối.`,
    'Bạn giữ lại «Task» của lần gõ trước để «cancel()». Trong task mới, ngủ trước rồi mới gửi.',
    'Phải dùng «try await Task.sleep» để việc huỷ thoát ra khỏi task. Nếu viết «try?», các task bị huỷ tỉnh dậy ngay và **vẫn** gửi request, tức là debounce mất tác dụng.',
    swift({ solo: 1, run: 'Đã gửi: ["p", "ph", "phở", "phở bò"]', title: 'Đề bài' })`
@MainActor final class SearchModel {
    private(set) var requests: [String] = []

    func type(_ text: String) {
        requests.append(text)   // giả làm gửi request
    }
}

// ---- Khung chạy thử: gõ bốn phím liên tiếp ----
let model = SearchModel()
for text in ["p", "ph", "phở", "phở bò"] {
    model.type(text)
    try await Task.sleep(for: .milliseconds(20))
}
try await Task.sleep(for: .milliseconds(300))
print("Đã gửi:", model.requests)`,
    swift({ solo: 1, run: 'Đã gửi: ["phở bò"]', title: 'Lời giải' })`
@MainActor final class SearchModel {
    private(set) var requests: [String] = []
    private var pending: Task<Void, Error>?

    func type(_ text: String) {
        pending?.cancel()
        pending = Task {
            // bị huỷ thì thoát tại đây
            try await Task.sleep(for: .milliseconds(100))
            requests.append(text)
        }
    }
}

// ---- Khung chạy thử: gõ bốn phím liên tiếp ----
let model = SearchModel()
for text in ["p", "ph", "phở", "phở bò"] {
    model.type(text)
    try await Task.sleep(for: .milliseconds(20))
}
try await Task.sleep(for: .milliseconds(300))
print("Đã gửi:", model.requests)`)],

'migration': [
  ex('Singleton kiểu cũ', MID, `
Khi lên Swift 6, lớp nhật ký này bị báo lỗi. Nó được gọi từ mọi nơi, kể cả code đồng bộ, nên **không** thể đổi thành actor. Bạn hãy sửa nó.`,
    'Lỗi nói kiểu này không «Sendable». Bạn đã có công cụ cho “trạng thái dùng chung, gọi đồng bộ” ở chương 11.',
    '«static let» chưa đủ, vì bản thân đối tượng cũng phải an toàn khi dùng chung. «Mutex» cho phép giữ nguyên cách gọi «Log.shared.add(…)» ở khắp nơi, nên thay đổi gói gọn trong một file.',
    swift({ solo: 1, bad: 'not concurrency-safe', title: 'Đề bài: lỗi biên dịch' })`
class Log {
    static let shared = Log()
    private var lines: [String] = []

    func add(_ line: String) { lines.append(line) }
    var count: Int { lines.count }
}

// ---- Khung chạy thử: 100 task cùng ghi ----
await withTaskGroup(of: Void.self) { group in
    for i in 0..<100 {
        group.addTask { Log.shared.add("dòng \(i)") }
    }
}
print("Có \(Log.shared.count) dòng")`,
    swift({ solo: 1, run: 'Có 100 dòng', title: 'Lời giải', alt: 'Phải ghi «nonisolated final class», nếu không «add(_:)» tự thuộc MainActor.' })`
import Synchronization

final class Log: Sendable {
    static let shared = Log()
    private let lines = Mutex<[String]>([])

    func add(_ line: String) { lines.withLock { $0.append(line) } }
    var count: Int { lines.withLock { $0.count } }
}

// ---- Khung chạy thử: 100 task cùng ghi ----
await withTaskGroup(of: Void.self) { group in
    for i in 0..<100 {
        group.addTask { Log.shared.add("dòng \(i)") }
    }
}
print("Có \(Log.shared.count) dòng")`),
  ex('Làm cho test được', EASY, `
Test của «refresh()» luôn thấy 0 món, và đồng nghiệp định thêm «sleep(1)» vào test. Bạn hãy sửa **hàm** thay vì sửa test.`,
    'Nơi gọi không có cách nào biết khi nào việc bên trong xong. Bạn hãy sửa để nơi gọi «await» được.',
    'Hàm giấu «Task { }» bên trong thì không ai chờ được. Bạn để hàm là «async», còn «Task { }» chỉ xuất hiện ở lớp ngoài cùng, chẳng hạn trong nút bấm.',
    swift({ solo: 1, run: 'Có 0 món', title: 'Đề bài' })`
func fetchDishes() async -> [String] { ["Phở", "Bún", "Nem"] }

@MainActor final class MenuModel {
    var dishes: [String] = []

    func refresh() {
        Task { dishes = await fetchDishes() }
    }
}

let model = MenuModel()
model.refresh()
print("Có \(model.dishes.count) món")`,
    swift({ solo: 1, run: 'Có 3 món', title: 'Lời giải' })`
func fetchDishes() async -> [String] { ["Phở", "Bún", "Nem"] }

@MainActor final class MenuModel {
    var dishes: [String] = []

    func refresh() async {
        dishes = await fetchDishes()
    }
}

let model = MenuModel()
await model.refresh()   // test đọc như code thường
print("Có \(model.dishes.count) món")`),
  ex('Test phải đợi sáu giây', MID, `
Kho hay bận máy nên «callStore» gọi lại tối đa ba lần, lần đầu chờ 2 giây, lần sau chờ 4 giây. Test của nó vì thế mất 6 giây. Sửa hàm để test xong ngay mà vẫn kiểm tra được tổng thời gian chờ.`,
    'Hàm đang gọi thẳng «Task.sleep» nên test không can thiệp được. Bạn cho nó nhận đồng hồ từ bên ngoài, như ở bước 5.',
    'Tham số «clock» có sẵn giá trị mặc định nên những nơi đang gọi «callStore» không phải sửa gì. Test đưa «FakeClock» vào thì «sleep» trả về ngay, còn kim đồng hồ cho biết hàm đã hẹn chờ tổng cộng bao lâu. Mai mốt ai đổi 2 và 4 thành con số khác thì test này báo ngay.',
    swift({ solo: 1, run: 'Test mất 6 giây', title: 'Đề bài' })`
func callStore(
    _ call: () async throws -> String
) async throws -> String {
    for wait in [2, 4] {
        if let answer = try? await call() { return answer }
        try await Task.sleep(for: .seconds(wait))
    }
    return try await call()
}

// ---- Khung chạy thử: kho không bao giờ nghe máy ----
struct NoAnswer: Error {}

let start = ContinuousClock.now
_ = try? await callStore { throw NoAnswer() }
let took = (ContinuousClock.now - start) / .seconds(1)
print("Test mất \(Int(took)) giây")`,
    swift({ run: 'Test mất 0 giây\nHàm đã hẹn chờ 6 giây', title: 'Lời giải' })`
func callStore(
    clock: any Clock<Duration> = ContinuousClock(),
    _ call: () async throws -> String
) async throws -> String {
    for wait in [2, 4] {
        if let answer = try? await call() { return answer }
        try await clock.sleep(for: .seconds(wait))
    }
    return try await call()
}

// ---- Khung chạy thử: kho không bao giờ nghe máy ----
struct NoAnswer: Error {}
let clock = FakeClock()

let start = ContinuousClock.now
_ = try? await callStore(clock: clock) {
    throw NoAnswer()
}
let took = (ContinuousClock.now - start) / .seconds(1)
print("Test mất \(Int(took)) giây")

let waited = clock.now.offset / .seconds(1)
print("Hàm đã hẹn chờ \(Int(waited)) giây")`)],

'doc-loi': [
  ex('Ba lỗi, rồi thêm một', MID, `
Đoạn này có **bốn** lỗi, nhưng lần biên dịch đầu chỉ báo ba. Bạn sửa từng lỗi, biên dịch lại sau mỗi lần sửa, cho tới khi in đúng kết quả. Trước khi sửa mỗi lỗi, hãy trả lời ba câu hỏi ở bước 1.`,
    'Ba lỗi đầu là một biến toàn cục, một thuộc tính của MainActor bị sửa từ bên ngoài, và một lời gọi actor thiếu «await». Lỗi thứ tư là lỗi «sending».', `
- «currency» không bao giờ đổi nên chuyển thành «let».
- «title» phải do MainActor sửa, nên đưa việc đó vào «show(_:)».
- «cashier.add(50)» cần «await».
- Hết ba lỗi đó thì hiện ra lỗi thứ tư là «cart» đã gửi cho «cashier» mà vẫn được thêm món. Bạn đổi «Cart» thành struct để mỗi bên giữ một bản.`,
    swift({ solo: 1, bad: 'global shared mutable state', title: 'Đề bài: lỗi biên dịch' })`
class Cart {
    var items: [String] = []
}

actor Cashier {
    var total = 0
    func add(_ price: Int) { total += price }
    func check(_ cart: Cart) {
        print("Kiểm tra:", cart.items)
    }
}

@MainActor final class Screen {
    var title = ""
    func show() { print("Màn hình:", title) }
}

enum Shop {
    static var currency = "đ"
}

func pay(_ cashier: Cashier, _ screen: Screen) async {
    let cart = Cart()
    cart.items.append("Phở")
    await cashier.check(cart)
    cart.items.append("Trà")

    cashier.add(50)
    screen.title = "Đã trả 50\(Shop.currency)"
    await screen.show()
}

await pay(Cashier(), Screen())`,
    swift({ solo: 1, run: 'Kiểm tra: ["Phở"]\nMàn hình: Đã trả 50đ', title: 'Lời giải' })`
struct Cart {
    var items: [String] = []
}

actor Cashier {
    var total = 0
    func add(_ price: Int) { total += price }
    func check(_ cart: Cart) {
        print("Kiểm tra:", cart.items)
    }
}

@MainActor final class Screen {
    var title = ""
    func show(_ text: String) {
        title = text
        print("Màn hình:", title)
    }
}

enum Shop {
    static let currency = "đ"
}

func pay(_ cashier: Cashier, _ screen: Screen) async {
    var cart = Cart()
    cart.items.append("Phở")
    await cashier.check(cart)
    cart.items.append("Trà")

    await cashier.add(50)
    await screen.show("Đã trả 50\(Shop.currency)")
}

await pay(Cashier(), Screen())`),
  ex('Khám nghiệm một bản crash', MID, `
Người dùng gửi về bản crash này. Chưa cần viết code, trả lời bốn câu:

- Đoạn bị crash đang chạy ở main thread hay thread nền?
- App dừng vì lý do gì?
- Mở hàm nào ra xem trước?
- Ai đã làm hàm đó chạy, và sửa thế nào?`,
    'Bạn đọc tên hàng đợi trước. Dòng 3 tuy mang tên app nhưng «assumeIsolated» là hàm của Swift, được chép vào app lúc biên dịch.', `
- Đoạn này chạy ở **thread nền**. Tên hàng đợi có chữ «cooperative», tức là thread pool của Swift.
- Ở dòng 0 đến 2, Swift hỏi “có đang ở đúng actor không?” và câu trả lời là không. Dòng 3 cho biết câu hỏi đó đến từ «assumeIsolated», nơi người viết đã cam kết sai.
- Bạn mở «CartScreen.deinit», hàm đầu tiên do bạn viết.
- Dòng 5 và 6 cho thấy một task nền vừa chạy xong và buông tham chiếu cuối cùng, nên «deinit» chạy luôn trên thread của nó. Bạn đổi sang «isolated deinit» như chương 13.`,
    swift({ solo: 1, log: 1, skip: 'nhật ký crash', title: 'Nhật ký crash, đã lược bớt' })`
Thread 7 name:  Dispatch queue:
    com.apple.root.default-qos.cooperative
Thread 7 Crashed:
0 libdispatch _dispatch_assert_queue_fail
1 libdispatch dispatch_assert_queue
2 libswift_Concurrency
              swift_task_isCurrentExec…
3 QuanPho     MainActor.assumeIsolated
4 QuanPho     CartScreen.deinit
5 libswiftCore
              _swift_release_dealloc
6 libswift_Concurrency
              completeTaskWithClosure`)],
'loi-thuong-gap': [
  ex('Đọc code như người review', MID, `
Hàm này chạy được nhưng có **hai** vấn đề. Bạn tìm ra và viết lại. Ảnh hỏng vẫn được bỏ qua, còn thứ tự ảnh không quan trọng.`,
    'Vấn đề về **tốc độ** nằm ở vòng «for», còn vấn đề về **vòng đời** nằm ở dòng «Task».',
    'Tải tuần tự các ảnh độc lập là lãng phí. Còn «Task { }» khiến hàm trả về trước khi ghi nhật ký xong, nên nơi gọi thấy 0 dòng. Nếu thật sự muốn bắn rồi quên (chẳng hạn gửi thống kê), bạn hãy ghi chú rõ đó là chủ ý.',
    swift({ solo: 1, run: '4 ảnh, chậm, nhật ký 0 dòng', title: 'Đề bài' })`
actor Journal {
    var lines = 0
    func write() async {
        try? await Task.sleep(for: .milliseconds(50))
        lines += 1
    }
}
let journal = Journal()

func loadPhoto(_ id: Int) async throws -> String {
    try await Task.sleep(for: .milliseconds(400))
    return "ảnh \(id)"
}

func openGallery(_ ids: [Int]) async -> [String] {
    var photos: [String] = []
    for id in ids {
        if let photo = try? await loadPhoto(id) {
            photos.append(photo)
        }
    }
    Task { await journal.write() }
    return photos
}

// ---- Khung chạy thử: gọi hàm và đo thời gian ----
let start = ContinuousClock.now
let photos = await openGallery([1, 2, 3, 4])
let fast = ContinuousClock.now - start < .seconds(1)
let lines = await journal.lines
let speed = fast ? "nhanh" : "chậm"
print("\(photos.count) ảnh, \(speed), nhật ký \(lines) dòng")`,
    swift({ solo: 1, run: '4 ảnh, nhanh, nhật ký 1 dòng', title: 'Lời giải' })`
actor Journal {
    var lines = 0
    func write() async {
        try? await Task.sleep(for: .milliseconds(50))
        lines += 1
    }
}
let journal = Journal()

func loadPhoto(_ id: Int) async throws -> String {
    try await Task.sleep(for: .milliseconds(400))
    return "ảnh \(id)"
}

func openGallery(_ ids: [Int]) async -> [String] {
    let photos = await withTaskGroup(of: String?.self) { group in
        for id in ids {
            group.addTask { try? await loadPhoto(id) }
        }
        var result: [String] = []
        for await photo in group {
            if let photo { result.append(photo) }
        }
        return result
    }
    await journal.write()
    return photos
}

// ---- Khung chạy thử: gọi hàm và đo thời gian ----
let start = ContinuousClock.now
let photos = await openGallery([1, 2, 3, 4])
let fast = ContinuousClock.now - start < .seconds(1)
let lines = await journal.lines
let speed = fast ? "nhanh" : "chậm"
print("\(photos.count) ảnh, \(speed), nhật ký \(lines) dòng")`),
  ex('Màn hình không được giải phóng', HARD, `
Đóng màn hình rồi mà đối tượng vẫn nằm trong bộ nhớ, dù đã viết «[weak self]». Vì sao? Sửa bằng cách di chuyển **một dòng**.`,
    '«guard let self» tạo ra một tham chiếu mạnh. Nó sống bao lâu nếu đặt trước vòng lặp vô hạn?',
    'Khi đặt trước vòng lặp, «self» mạnh sống bằng cả vòng lặp, tức là mãi mãi. Khi đặt bên trong, nó được nhả sau mỗi lượt. Bạn cũng có thể giữ «Task» và «cancel()» khi đóng màn hình, hoặc dùng «.task» của SwiftUI.',
    swift({ solo: 1, run: 'Còn trong bộ nhớ: true', title: 'Đề bài' })`
@MainActor final class PlaceScreen {
    var last = 0

    func listen(to places: AsyncStream<Int>) {
        Task { [weak self] in
            guard let self else { return }
            for await place in places {
                self.last = place
            }
        }
    }
}

// ---- Khung chạy thử ----
let (places, source) = AsyncStream.makeStream(of: Int.self)
var screen: PlaceScreen? = PlaceScreen()
weak var leaked = screen
screen?.listen(to: places)
source.yield(1)
try await Task.sleep(for: .milliseconds(50))

screen = nil   // đóng màn hình
source.yield(2)
try await Task.sleep(for: .milliseconds(50))
print("Còn trong bộ nhớ:", leaked != nil)`,
    swift({ solo: 1, run: 'Còn trong bộ nhớ: false', title: 'Lời giải' })`
@MainActor final class PlaceScreen {
    var last = 0

    func listen(to places: AsyncStream<Int>) {
        Task { [weak self] in
            for await place in places {
                // chỉ giữ self trong một lượt
                guard let self else { return }
                self.last = place
            }
        }
    }
}

// ---- Khung chạy thử ----
let (places, source) = AsyncStream.makeStream(of: Int.self)
var screen: PlaceScreen? = PlaceScreen()
weak var leaked = screen
screen?.listen(to: places)
source.yield(1)
try await Task.sleep(for: .milliseconds(50))

screen = nil
source.yield(2)
try await Task.sleep(for: .milliseconds(50))
print("Còn trong bộ nhớ:", leaked != nil)`)],

'du-an': [
  ex('Cache có giới hạn', MID, `
Viết actor «PhotoCache» chỉ giữ tối đa «limit» ảnh. Khi đầy, bỏ ảnh **lâu chưa được dùng nhất**. Đọc một ảnh cũng tính là vừa dùng.`,
    'Bạn giữ thêm một mảng khoá theo thứ tự dùng. Khoá vừa dùng thì đưa xuống cuối, còn khi cần bỏ thì lấy phần tử đầu.',
    'Mảng khoá đủ tốt cho vài trăm ảnh. Trong app thật, bạn có thể dùng «NSCache». Nó còn tự dọn khi máy thiếu bộ nhớ, nhưng không bảo đảm bỏ theo thứ tự nào.',
    swift({ solo: 1, bad: "cannot find 'PhotoCache'", title: 'Đề bài' })`
// Viết actor PhotoCache ở đây

let cache = PhotoCache(limit: 2)
await cache.store("ảnh phở", for: "phở")
await cache.store("ảnh bún", for: "bún")
_ = await cache.photo(for: "phở")   // phở vừa được dùng
// đầy: phải bỏ bún
await cache.store("ảnh nem", for: "nem")
for key in ["phở", "bún", "nem"] {
    print(key, await cache.photo(for: key) ?? "không có")
}`,
    swift({ solo: 1, run: 'phở ảnh phở\nbún không có\nnem ảnh nem', title: 'Lời giải' })`
actor PhotoCache {
    private let limit: Int
    private var photos: [String: String] = [:]
    // đầu mảng: lâu chưa dùng nhất
    private var order: [String] = []

    init(limit: Int) { self.limit = limit }

    func photo(for key: String) -> String? {
        guard let photo = photos[key] else { return nil }
        touch(key)
        return photo
    }

    func store(_ photo: String, for key: String) {
        photos[key] = photo
        touch(key)
        if order.count > limit {
            photos[order.removeFirst()] = nil
        }
    }

    private func touch(_ key: String) {
        order.removeAll { $0 == key }
        order.append(key)
    }
}

let cache = PhotoCache(limit: 2)
await cache.store("ảnh phở", for: "phở")
await cache.store("ảnh bún", for: "bún")
_ = await cache.photo(for: "phở")
await cache.store("ảnh nem", for: "nem")
for key in ["phở", "bún", "nem"] {
    print(key, await cache.photo(for: key) ?? "không có")
}`),
  ex('Thanh tiến độ', MID, `
Viết «download(_:)» tải song song mọi ảnh và trả về «AsyncStream<Int>» phát ra **số ảnh đã xong** sau mỗi ảnh. Khi người nghe bỏ đi thì phải dừng tải.`,
    'Bạn ghép ba công cụ đã học: «AsyncStream», một «Task» bên trong, và task group trong task đó.',
    'Chỉ thân group tăng biến đếm nên không cần khoá. «onTermination» huỷ task ngoài, và nhờ có cấu trúc, lệnh huỷ lan tới mọi lượt tải trong group.',
    swift({ solo: 1, bad: "cannot find 'download'", title: 'Đề bài' })`
func fetchPhoto(_ id: Int) async {
    try? await Task.sleep(for: .milliseconds(id * 30))
}

// Viết func download(_ ids: [Int]) -> AsyncStream<Int>

let ids = [1, 2, 3, 4]
for await done in download(ids) {
    print("Đã tải \(done) trên \(ids.count)")
}
print("Xong")`,
    swift({ solo: 1, run: 'Đã tải 1 trên 4\nĐã tải 2 trên 4\nĐã tải 3 trên 4\nĐã tải 4 trên 4\nXong', title: 'Lời giải' })`
func fetchPhoto(_ id: Int) async {
    try? await Task.sleep(for: .milliseconds(id * 30))
}

func download(_ ids: [Int]) -> AsyncStream<Int> {
    AsyncStream { continuation in
        let task = Task {
            await withTaskGroup(of: Void.self) { group in
                for id in ids {
                    group.addTask { await fetchPhoto(id) }
                }
                var done = 0
                for await _ in group {
                    done += 1
                    continuation.yield(done)
                }
            }
            continuation.finish()
        }
        continuation.onTermination = { _ in task.cancel() }
    }
}

let ids = [1, 2, 3, 4]
for await done in download(ids) {
    print("Đã tải \(done) trên \(ids.count)")
}
print("Xong")`),
  ex('Huỷ khi không còn ai chờ', HARD, `
Hai ô ảnh cùng chờ một lượt tải. Một ô bị huỷ thì vẫn tải tiếp, còn **cả hai** bị huỷ thì phải dừng tải. Hiện giờ lượt tải không bao giờ dừng, bạn hãy hoàn thiện «SharedDownload».`,
    'Bạn đếm số người đang chờ. «onCancel» không phải «async» nên không gọi thẳng vào actor được, vì vậy phải tạo một «Task» nhỏ để gọi.',
    'Bước 3 đã nhắc trước tới bài này. Lời giải còn hai giới hạn: lượt tải đã dừng thì không tải lại được, và người bị huỷ vẫn phải đợi tới khi lượt tải kết thúc. Muốn họ rời đi ngay, bạn phải tự giữ continuation cho từng người chờ. Bạn thử làm nếu còn hứng nhé!',
    swift({ solo: 1, run: 'Huỷ một: xong\nHuỷ cả hai: xong', title: 'Đề bài' })`
actor SharedDownload {
    private var task: Task<String, Never>?

    func value() async -> String {
        let shared = task ?? Task {
            do {
                try await Task.sleep(for: .milliseconds(200))
                return "xong"
            } catch {
                return "đã dừng"
            }
        }
        task = shared
        return await shared.value
    }
}

// ---- Khung chạy thử: huỷ một hoặc cả hai người chờ ----
func demo(cancelBoth: Bool) async -> String {
    let download = SharedDownload()
    let first = Task { await download.value() }
    let second = Task { await download.value() }
    try? await Task.sleep(for: .milliseconds(50))
    first.cancel()
    if cancelBoth { second.cancel() }
    return await second.value
}

print("Huỷ một:", await demo(cancelBoth: false))
print("Huỷ cả hai:", await demo(cancelBoth: true))`,
    swift({ solo: 1, run: 'Huỷ một: xong\nHuỷ cả hai: đã dừng', title: 'Lời giải' })`
actor SharedDownload {
    private var task: Task<String, Never>?
    private var waiting = 0

    func value() async -> String {
        let shared = task ?? Task {
            do {
                try await Task.sleep(for: .milliseconds(200))
                return "xong"
            } catch {
                return "đã dừng"
            }
        }
        task = shared
        waiting += 1
        return await withTaskCancellationHandler {
            await shared.value
        } onCancel: {
            // onCancel đồng bộ nên phải đi vòng
            Task { await self.leave() }
        }
    }

    private func leave() {
        waiting -= 1
        if waiting == 0 { task?.cancel() }
    }
}

// ---- Khung chạy thử: huỷ một hoặc cả hai người chờ ----
func demo(cancelBoth: Bool) async -> String {
    let download = SharedDownload()
    let first = Task { await download.value() }
    let second = Task { await download.value() }
    try? await Task.sleep(for: .milliseconds(50))
    first.cancel()
    if cancelBoth { second.cancel() }
    return await second.value
}

print("Huỷ một:", await demo(cancelBoth: false))
print("Huỷ cả hai:", await demo(cancelBoth: true))`)],
'executor': [
  ex('Ai theo sang bếp khác?', MID, `
«here()» cho biết code đang chạy trên hàng đợi của «DiskExecutor» hay ở nơi khác. Bạn **đoán** trước bốn dòng in ra, rồi chạy thử để so. Bài này cần macOS 15 trở lên.`,
    'Task executor là một **sở thích** gửi kèm task. Đoạn code nào đã có nơi chạy riêng, hoặc không phải là một phần của task này, thì không theo.', `
Kết quả là: 1 ổ cứng, 2 ổ cứng, 3 nơi khác, 4 nơi khác.

- **1.** Hàm «@concurrent» không thuộc actor nào nên đi theo sở thích của task.
- **2.** Actor bình thường không có executor riêng, nên cũng đi theo.
- **3.** MainActor luôn ở main thread.
- **4.** «Task { }» mở một task mới, không thuộc cấu trúc của task này nên không thừa hưởng. Muốn nó theo thì viết «Task(executorPreference: disk) { … }».`,
    swift({ solo: 1, min: 6.2, run: '1. ổ cứng\n2. ổ cứng\n3. nơi khác\n4. nơi khác', title: 'Đề bài: bốn dòng này in ra gì?' })`
import Foundation

final class DiskExecutor: TaskExecutor {
    let queue = DispatchQueue(label: "o-cung")

    func enqueue(_ job: consuming ExecutorJob) {
        let job = UnownedJob(job)
        queue.async {
            // đánh dấu thread trong lúc chạy job
            let marks = Thread.current.threadDictionary
            marks["ổ cứng"] = true
            job.runSynchronously(
                on: self.asUnownedTaskExecutor())
            marks["ổ cứng"] = nil
        }
    }
}

nonisolated func here() -> String {
    let marks = Thread.current.threadDictionary
    return marks["ổ cứng"] == nil ? "nơi khác" : "ổ cứng"
}

@concurrent func read() async { print("1.", here()) }
actor Shop { func open() { print("2.", here()) } }
@MainActor func show() { print("3.", here()) }

nonisolated func demo() async {
    await withTaskExecutorPreference(DiskExecutor()) {
        await read()
        await Shop().open()
        await show()
        await Task { print("4.", here()) }.value
    }
}

await demo()`),
  ex('Máy in khó tính', HARD, `
«OldPrinter» là một thư viện cũ, gọi «send» ở sai hàng đợi là nó dừng app ngay. Actor «Printer» đang chạy trên pool chung nên crash ở lệnh đầu tiên.

Sửa «Printer» để mọi hàm của nó chạy trên hàng đợi của máy in. Bạn không dùng «queue.async» và không sửa «OldPrinter». Bài này cần macOS 14 trở lên.`,
    'Hàng đợi đã có sẵn trong «device.queue», và «DispatchSerialQueue» tự nó đã là một executor. Actor chỉ thiếu một thuộc tính để nói với Swift điều đó.', `
Actor hỏi «unownedExecutor» mỗi khi có việc, nên chỉ cần trỏ nó vào hàng đợi của máy in là cả «printBill» lẫn mọi hàm viết sau này đều chạy đúng chỗ.

Bản crash có dòng «_dispatch_assert_queue_fail», đúng dấu hiệu “sai hàng đợi” đã gặp ở chương 19.`,
    swift({ solo: 1, crash: 1, title: 'Đề bài: crash lúc chạy' })`
import Dispatch

// Thư viện cũ: gọi sai hàng đợi là dừng app
nonisolated final class OldPrinter: Sendable {
    let queue = DispatchSerialQueue(label: "may-in")

    func send(_ line: String) {
        dispatchPrecondition(condition: .onQueue(queue))
        print("In:", line)
    }
}

actor Printer {
    let device = OldPrinter()
    var count = 0

    func printBill(_ dish: String) {
        count += 1
        device.send("\(count). \(dish)")
    }
}

// ---- Khung chạy thử ----
let printer = Printer()
await printer.printBill("Phở bò")
await printer.printBill("Trà đá")`,
    swift({ solo: 1, run: 'In: 1. Phở bò\nIn: 2. Trà đá', title: 'Lời giải' })`
import Dispatch

// Thư viện cũ: gọi sai hàng đợi là dừng app
nonisolated final class OldPrinter: Sendable {
    let queue = DispatchSerialQueue(label: "may-in")

    func send(_ line: String) {
        dispatchPrecondition(condition: .onQueue(queue))
        print("In:", line)
    }
}

actor Printer {
    let device = OldPrinter()
    var count = 0

    nonisolated var unownedExecutor: UnownedSerialExecutor {
        device.queue.asUnownedSerialExecutor()
    }

    func printBill(_ dish: String) {
        count += 1
        device.send("\(count). \(dish)")
    }
}

// ---- Khung chạy thử ----
let printer = Printer()
await printer.printBill("Phở bò")
await printer.printBill("Trà đá")`)]
});
