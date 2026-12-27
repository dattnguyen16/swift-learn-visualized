// Các kiểu và hàm minh hoạ mà những đoạn code ngắn trong bài dùng tới, ví dụ Bowl hay fetchImage.
// Mỗi khối cách nhau một dòng trống. Nút "Sao chép" và tools/check-code.mjs chỉ lấy khối nào đoạn code cần.
// Ghi nonisolated để dùng được cả trong app mới của Xcode 26, nơi code không ghi gì thì thuộc MainActor.
const swift = code('swift');
prelude('swift', String.raw`
nonisolated struct Broth {}

nonisolated struct Noodles {}

nonisolated struct Beef {}

nonisolated struct Gift {}

nonisolated struct Bowl {
    var broth = Broth()
    var noodles = Noodles()
    var beef = Beef()
}

nonisolated struct Dish: Codable, Identifiable {
    let id: Int
    let name: String
}

nonisolated struct Order: Identifiable {
    let id: Int
}

nonisolated func heatBroth() async throws -> Broth {
    try await Task.sleep(for: .milliseconds(200))
    return Broth()
}

nonisolated func boilNoodles() async throws -> Noodles {
    try await Task.sleep(for: .milliseconds(100))
    return Noodles()
}

nonisolated func sliceBeef() async throws -> Beef { Beef() }

nonisolated func wrapGift() async -> Gift {
    try? await Task.sleep(for: .seconds(5))
    print("Gói quà:", Task.isCancelled ? "bị huỷ" : "xong")
    return Gift()
}

// kiểu cũ: báo kết quả qua callback
nonisolated func startBroth(_ done: @escaping (Result<Broth, Error>) -> Void) {
    done(.success(Broth()))
}

nonisolated func startNoodles(_ done: @escaping (Noodles) -> Void) {
    done(Noodles())
}

nonisolated func cook(_ order: Order) async {
    try? await Task.sleep(for: .milliseconds(100))
    print("Nấu xong đơn", order.id)
}

// đơn tới lần lượt, hết đơn thì trả về nil
actor OrderLine {
    private var left = [Order(id: 1), Order(id: 2)]
    func next() -> Order? { left.isEmpty ? nil : left.removeFirst() }
}
let orderLine = OrderLine()

nonisolated func nextOrder() async -> Order? { await orderLine.next() }

nonisolated func chargeCard() async -> Bool {
    try? await Task.sleep(for: .milliseconds(50))
    return true
}

nonisolated func askIfOpen() async -> Bool {
    try? await Task.sleep(for: .milliseconds(50))
    return true
}

let photoURLs = [3, 1, 2].map { URL(string: "https://example.com/\($0).jpg")! }

// ảnh này đã bị xoá khỏi server
let brokenURL = URL(string: "https://example.com/404.jpg")!

let cachedPhotos = [photoURLs[0]: Data(count: 300)]

nonisolated struct PhotoMissing: Error {}

// 1.jpg nặng 100 byte và tải 100 ms, 3.jpg thì gấp ba, 404.jpg thì báo lỗi ngay
nonisolated func fetchImage(_ url: URL) async throws -> Data {
    let size = Int(url.deletingPathExtension().lastPathComponent) ?? 1
    if size == 404 { throw PhotoMissing() }
    try await Task.sleep(for: .milliseconds(100 * size))
    return Data(count: 100 * size)
}

nonisolated func resize(_ photo: Data) -> Data { photo.prefix(50) }

@MainActor func display(_ photo: Data) { print("Hiện ảnh \(photo.count) byte") }

@MainActor func show(_ dishes: [Dish]) { print("Hiện menu:", dishes.map { $0.name }) }

@MainActor func showAlert(_ text: String) { print("Thông báo:", text) }

// tên miền không có thật, nên URLSession luôn báo mất kết nối
let menuURL = URL(string: "https://quan-pho.invalid/menu")!

let cachedMenu = [Dish(id: 0, name: "Phở bò (bản đã lưu)")]

nonisolated struct API {
    func menu(of id: Int) async throws -> [Dish] { [Dish(id: 1, name: "Phở bò")] }
    func search(_ text: String) async throws -> [Dish] { [Dish(id: 1, name: text)] }
}
let api = API()

nonisolated final class LegacyRequest: Sendable {
    init(_ url: URL) {}
    func start() async throws -> Data {
        try await Task.sleep(for: .seconds(5))
        return Data()
    }
    func stop() { print("Đã dừng tải") }
}

// thư viện cũ: start() xong thì gọi lại đúng một lần, kể cả khi bị huỷ
nonisolated final class Download: @unchecked Sendable {
    private let lock = NSLock()
    private var done: ((Result<String, Error>) -> Void)?
    init(_ done: @escaping @Sendable (Result<String, Error>) -> Void) { self.done = done }
    func start() {
        DispatchQueue.global().asyncAfter(deadline: .now() + 1) { self.finish(.success("menu.pdf")) }
    }
    func cancel() {
        print("Đã dừng tải")
        finish(.failure(CancellationError()))
    }
    private func finish(_ result: Result<String, Error>) {
        let call = lock.withLock { defer { done = nil }; return done }
        call?(result)
    }
}

nonisolated struct Location {
    var lat = 10.77, lon = 106.69
    static let zero = Location(lat: 0, lon: 0)
}

nonisolated enum GPSError: Error { case unknown }

nonisolated enum LegacyGPS {
    static func request(_ done: @escaping @Sendable (Location?, Error?) -> Void) {
        done(Location(), nil)
    }
}

nonisolated final class GPSTracker: Sendable {
    private let update: @Sendable (Location) -> Void
    init(_ update: @escaping @Sendable (Location) -> Void) { self.update = update }
    func start() { update(Location()) }
    func stop() { print("Đã tắt GPS") }
}

nonisolated class Cart { var items: [String] = [] }

actor Cashier {
    func check(_ cart: sending Cart) { print("Tính tiền", cart.items) }
}

// gọi lại từ một thread nền, như nhiều thư viện cũ
nonisolated final class OldPlayer: Sendable {
    func onFinish(_ done: @escaping () -> Void) {
        nonisolated(unsafe) let done = done
        DispatchQueue.global().async { done() }
    }
}

nonisolated func tell(_ note: String) async {
    try? await Task.sleep(for: .milliseconds(20))
    print("Bếp nhận:", note)
}

nonisolated func callOut(_ id: Int) {
    let name = Notification.Name("orderReady")
    NotificationCenter.default.post(name: name, object: nil, userInfo: ["id": id])
}

@MainActor final class Board {
    var ready: [Int] = []
    func listen() async {
        let name = Notification.Name("orderReady")
        let ids = NotificationCenter.default.notifications(named: name)
            .compactMap { $0.userInfo?["id"] as? Int }
        for await id in ids { ready.append(id) }
    }
}

nonisolated func loadPage(_ page: Int) async throws -> [String]? {
    print("Tải trang", page)
    try await Task.sleep(for: .milliseconds(50))
    let pages = [["Phở", "Bún"], ["Cơm", "Bánh mì"], ["Chè", "Trà"]]
    return page <= pages.count ? pages[page - 1] : nil
}

nonisolated class Radio {
    func stop() { print("Đã tắt nhạc") }
}

nonisolated func sendReport<T: Sendable>(_ item: T) async {
    try? await Task.sleep(for: .milliseconds(100))
    print("Gửi xong báo cáo")
}

actor Pantry {
    private var stock = 10
    func take() -> Bool {
        guard stock > 0 else { return false }
        stock -= 1
        return true
    }
}

@MainActor @Observable final class MenuModel {
    var dishes: [Dish] = []
    var failed = false
    func load() async {
        do { dishes = try await api.menu(of: 1) } catch { failed = true }
    }
}

// tính toán 300 ms, không có await nào
nonisolated func longWork() async {
    let start = ContinuousClock.now
    while ContinuousClock.now - start < .milliseconds(300) {}
}

// làm tròn tới trăm mili giây cho dễ so
nonisolated func about(_ time: Duration) -> String {
    "khoảng \(Int((time / .milliseconds(100)).rounded()) * 100) ms"
}

import Synchronization
final class FakeClock: Clock {
    struct Instant: InstantProtocol {
        var offset = Duration.zero
        func advanced(by step: Duration) -> Self { Self(offset: offset + step) }
        func duration(to other: Self) -> Duration { other.offset - offset }
        static func < (a: Self, b: Self) -> Bool { a.offset < b.offset }
    }
    private let time = Mutex(Instant())
    var now: Instant { time.withLock { $0 } }
    var minimumResolution: Duration { .zero }
    func sleep(until deadline: Instant, tolerance: Duration?) async throws {
        try Task.checkCancellation()
        time.withLock { $0 = max($0, deadline) }
    }
}

func withRetry<T: Sendable>(attempts: Int = 3, _ work: @Sendable () async throws -> T) async throws -> T {
    for attempt in 1..<attempts {
        do { return try await work() } catch {
            try Task.checkCancellation()
            try await Task.sleep(for: .seconds(1 << attempt))
        }
    }
    return try await work()
}

actor ImageLoader {
    typealias Fetch = @Sendable (URL) async throws -> Data
    private enum Entry { case loading(Task<Data, Error>), ready(Data) }
    private var entries: [URL: Entry] = [:]
    private let fetch: Fetch
    private(set) var downloads = 0
    init(fetch: @escaping Fetch) { self.fetch = fetch }
    func image(at url: URL) async throws -> Data {
        switch entries[url] {
        case .ready(let data): return data
        case .loading(let task): return try await task.value
        case nil: break
        }
        downloads += 1
        let task = Task { [fetch] in try await fetch(url) }
        entries[url] = .loading(task)
        do {
            let data = try await task.value
            entries[url] = .ready(data)
            return data
        } catch {
            entries[url] = nil
            throw error
        }
    }
}

nonisolated func runSteps(_ count: Int, _ tick: () -> Void) async {
    for _ in 0..<count { tick() }
}
`);
