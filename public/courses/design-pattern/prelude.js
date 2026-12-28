// Thẻ code Swift, các khối code phụ và vài hàm viết tắt cho bài học. Mỗi khối cách nhau một dòng trống, đoạn nào dùng tới thì mới kéo theo.
const swift = code('swift');

prelude('swift', String.raw`
// viết tiền kiểu Việt Nam: 1_250_000 thành 1.250.000đ
nonisolated func vnd(_ amount: Int) -> String {
    var out = "", count = 0
    for digit in String(abs(amount)).reversed() {
        if count > 0, count % 3 == 0 { out.append(".") }
        out.append(digit)
        count += 1
    }
    return (amount < 0 ? "-" : "") + String(out.reversed()) + "đ"
}

// màn hình cũ của chương 30, đã mở lối cho test
final class BookingScreen {
    var nights = 2
    var kind = "don"
    var pay = "the"
    var send: (Int) -> Void = { total in
        print("GỬI https://api.example.com/bookings \(total)")
    }
    func confirm() {
        var price = 500_000
        if kind == "doi" { price = 800_000 }
        if kind == "suite" { price = 2_000_000 }
        var total = price * nights
        if nights >= 7 { total = total * 90 / 100 }
        if pay == "the" { total += total * 2 / 100 }
        send(total)
        print("Tổng cộng", vnd(total))
    }
}

// chạy màn hình cũ rồi trả về số tiền nó định gửi đi
func sentTotal(_ kind: String, _ nights: Int, _ pay: String) -> Int? {
    let screen = BookingScreen()
    screen.kind = kind
    screen.nights = nights
    screen.pay = pay
    var sent: Int?
    screen.send = { sent = $0 }
    screen.confirm()
    return sent
}

// ---- app của chương 32 ----
struct Room: Identifiable, Hashable, Sendable {
    let id: Int
    let name: String
    let price: Int
}

struct Stay: Hashable, Sendable {
    var room: Room
    var nights = 1
    var isMember = false
}

struct RateRule: Sendable {
    let name: String
    let change: @Sendable (Stay, Int) -> Int
    static let longStay = RateRule(
        name: "ở từ 7 đêm",
        change: { stay, total in
            stay.nights >= 7 ? -total * 10 / 100 : 0
        }
    )
    static let member = RateRule(
        name: "thẻ thành viên",
        change: { stay, total in
            stay.isMember ? -total * 5 / 100 : 0
        }
    )
}

struct Pricing: Sendable {
    var rules: [RateRule] = [.longStay, .member]
    func total(_ stay: Stay) -> Int {
        let base = stay.room.price * stay.nights
        return rules.reduce(base) { total, rule in
            total + rule.change(stay, total)
        }
    }
}

import Foundation
struct RoomDTO: Decodable {
    let number: Int
    let title: String
    let price_vnd: Int
    var room: Room {
        Room(id: number, name: title, price: price_vnd)
    }
}

protocol RoomRepository: Sendable {
    func rooms() async throws -> [Room]
}

import Foundation
struct RemoteRooms: RoomRepository {
    let fetch: @Sendable () async throws -> Data
    func rooms() async throws -> [Room] {
        let data = try await fetch()
        return try JSONDecoder()
            .decode([RoomDTO].self, from: data)
            .map(\.room)
    }
}

actor SavedRooms: RoomRepository {
    let inner: any RoomRepository
    var saved: [Room] = []
    init(_ inner: any RoomRepository) {
        self.inner = inner
    }
    func rooms() async throws -> [Room] {
        do {
            saved = try await inner.rooms()
        } catch where !saved.isEmpty {
            print("dùng bản lần trước, vì", error)
        }
        return saved
    }
}

struct Offline: Error {}

struct StubRooms: RoomRepository {
    let result: Result<[Room], any Error>
    func rooms() async throws -> [Room] {
        try result.get()
    }
}

import Observation
@MainActor @Observable
final class RoomListModel {
    enum Phase: Equatable {
        case loading, loaded([Room]), failed
    }
    private(set) var phase = Phase.loading
    private let repository: any RoomRepository
    init(repository: any RoomRepository) {
        self.repository = repository
    }
    func load() async {
        if phase == .failed { phase = .loading }
        do {
            phase = .loaded(
                try await repository.rooms()
            )
        } catch {
            phase = .failed
        }
    }
}

struct Trip: Identifiable, Hashable, Sendable {
    let id: String
    let stay: Stay
    let paid: Int
}

import Foundation
protocol BookingService: Sendable {
    /// Gửi lại cùng key thì server không ghi thêm đơn
    func book(
        _ stay: Stay, total: Int, key: UUID
    ) async throws -> Trip
}

import Observation
@MainActor @Observable
final class Trips {
    private(set) var all: [Trip] = []
    func add(_ trip: Trip) { all.append(trip) }
}

import Foundation
import Observation
@MainActor @Observable
final class BookingModel {
    enum Phase { case editing, sending, done, failed }
    var stay: Stay
    private(set) var phase = Phase.editing
    private let key = UUID()  // mỗi đơn đúng một mã
    private let pricing: Pricing
    private let service: any BookingService
    private let trips: Trips
    init(
        stay: Stay, pricing: Pricing,
        service: any BookingService, trips: Trips
    ) {
        self.stay = stay
        self.pricing = pricing
        self.service = service
        self.trips = trips
    }
    var total: Int { pricing.total(stay) }
    func confirm() async {
        guard phase == .editing || phase == .failed
        else { return }
        phase = .sending
        do {
            let trip = try await service.book(
                stay, total: total, key: key
            )
            trips.add(trip)
            phase = .done
        } catch {
            phase = .failed
        }
    }
}

enum Screen: Hashable { case booking(Room), trips }

import Observation
@MainActor @Observable
final class Flow {
    var path: [Screen] = []
    func open(_ room: Room) {
        path.append(.booking(room))
    }
    func finishBooking() { path = [.trips] }
    func openTrips() { path = [.trips] }
}

import Foundation
/// Đóng vai server, nhớ từng đơn theo mã gửi kèm
actor DemoBooking: BookingService {
    private var trips: [UUID: Trip] = [:]
    func book(
        _ stay: Stay, total: Int, key: UUID
    ) async throws -> Trip {
        if let old = trips[key] { return old }
        let trip = Trip(
            id: "HA-\(201 + trips.count)",
            stay: stay, paid: total
        )
        trips[key] = trip
        return trip
    }
}

import Foundation
@MainActor
struct AppParts {
    let repository: any RoomRepository
    let service: any BookingService
    var pricing = Pricing()
    let trips = Trips()
    let flow = Flow()
    static func demo() -> AppParts {
        let json = """
            [{"number": 101, "title": "Phòng đơn",
              "price_vnd": 500000},
             {"number": 201, "title": "Phòng đôi",
              "price_vnd": 800000}]
            """
        let remote = RemoteRooms { Data(json.utf8) }
        return AppParts(
            repository: SavedRooms(remote),
            service: DemoBooking()
        )
    }
    func listModel() -> RoomListModel {
        RoomListModel(repository: repository)
    }
    func bookingModel(for room: Room) -> BookingModel {
        BookingModel(
            stay: Stay(room: room), pricing: pricing,
            service: service, trips: trips
        )
    }
}

import SwiftUI
struct RoomListView: View {
    @State private var model: RoomListModel
    let open: (Room) -> Void
    init(
        model: RoomListModel,
        open: @escaping (Room) -> Void
    ) {
        self.model = model
        self.open = open
    }
    var body: some View {
        Group {
            switch model.phase {
            case .loading:
                ProgressView()
            case .failed:
                Button("Chưa tải được phòng, thử lại") {
                    Task { await model.load() }
                }
            case .loaded(let rooms):
                List(rooms) { room in
                    Button(
                        "\(room.name), \(vnd(room.price))"
                    ) {
                        open(room)
                    }
                }
            }
        }
        .navigationTitle("Khách sạn Hải Âu")
        .task { await model.load() }
    }
}

import SwiftUI
struct TripsView: View {
    let trips: Trips
    var body: some View {
        List(trips.all) { trip in
            Text("\(trip.id), \(vnd(trip.paid))")
        }
        .navigationTitle("Chuyến đi của tôi")
    }
}
`);

// code trong ô bảng hẹp chỉ xuống dòng trước dấu chấm, trước dấu mở ngoặc hoặc sau dấu hai chấm, không cắt giữa một tên
const tight = x => x.length < 14 ? `<code class="nb">${esc(x)}</code>` : `<code>${x.replace(/(\w)(?=\.\w|\()/g, '$1\n').replace(/([: ])(?!\))/g, '$1\n').split('\n').map(p => p.length < 17 ? `<span class="nb">${esc(p)}</span>` : cut(esc(p))).join('<wbr>')}</code>`;
// bảng nhiều cột, «…» là code, **…** là đậm. cap là lời tả bảng cho người nghe bằng trình đọc màn hình
const grid = (head, rows, cap) => { const h = head.split('|'), b = s => String(s).replace(/\*\*([^*]+)\*\*/g, '<strong>$1</strong>').replace(/«([^»]+)»/g, (_, x) => tight(x));
  return `<div class="wrap"><table class="stack">${cap ? `<caption class="sr">${esc(cap)}</caption>` : ''}<thead><tr>${h.map(x => `<th scope="col">${x}</th>`).join('')}</tr></thead><tbody>${rows.map(r => `<tr>${r.map((x, i) => i ? `<td>${h[i] ? `<span class="vh">${h[i]}: </span>` : ''}${b(x)}</td>` : `<th scope="row">${b(x)}</th>`).join('')}</tr>`).join('')}</tbody></table></div>`; };
// liên kết tới một bước: to('singleton-2', 'chương 7'). Khoá khác thì đưa mã khoá: over('swift', 'closure-2', 'chương 9 khoá Swift')
const to = (id, s) => `<a href="#${id}"${/^chương \d+$/.test(s) ? ' class="nb"' : ''}>${s}</a>`, over = (course_, id, s) => `<a href="../${course_}/#${id}">${s}</a>`;
// vài khối giá trị nối nhau, đứng yên: flowOf('lời tả', [['nhãn', 'chữ', màu], …])
const flowOf = (alt, list, rods) => pic(alt, () => scene(plan(list.map(([n, v, c]) => [n, v === null ? '' : typeof v === 'function' ? v() : sign(v, c)]), { rods: rods || list.slice(1).map((_, i) => [i, i + 1]) }, {}, () => false), VB));
// tiền trong hình và mô phỏng: tien(1250000) thành 1.250.000đ
const tien = n => String(Math.round(n)).replace(/\B(?=(\d{3})+$)/g, '.') + 'đ';
