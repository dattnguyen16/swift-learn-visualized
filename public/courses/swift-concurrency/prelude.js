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

nonisolated func chargeCard() async -> Bool {
    try? await Task.sleep(for: .milliseconds(50))
    return true
}

let photoURLs = [3, 1, 2].map { URL(string: "https://example.com/\($0).jpg")! }

// 1.jpg nặng 100 byte và tải 100 ms, 3.jpg thì gấp ba
nonisolated func fetchImage(_ url: URL) async throws -> Data {
    let size = Int(url.deletingPathExtension().lastPathComponent) ?? 1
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

nonisolated func runSteps(_ count: Int, _ tick: () -> Void) async {
    for _ in 0..<count { tick() }
}
`);
