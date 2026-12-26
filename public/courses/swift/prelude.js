// Các kiểu và hàm phụ mà những đoạn code ngắn trong bài dùng tới. Mỗi khối cách nhau một dòng trống.
// Nút "Sao chép" và tools/check-code.mjs chỉ lấy khối nào đoạn code cần.
const swift = code('swift');
prelude('swift', String.raw`
struct Topping {
    let name: String
    let price: Int
}

enum CupSize: Int, CaseIterable {
    case medium = 0, large = 10   // raw value là phụ thu
}

struct MenuItem: Hashable {
    let name: String
    let price: Int
}

struct OrderLine {
    let item: MenuItem
    var size = CupSize.medium
    var count = 1
    var total: Int { (item.price + size.rawValue) * count }
}

func serve(
    _ name: String,
    done: (String) -> Void,
    failed: () -> Void
) {
    if name == "Olong" { done(name) } else { failed() }
}

class BaseTea {
    var name: String
    init(name: String) { self.name = name }
    convenience init() { self.init(name: "Trà") }
}

enum CartError: Error {
    case empty
    case badCount(Int)
}

protocol Voucher {
    var name: String { get }
    func discount(for total: Int) -> Int
}

struct PercentOff: Voucher {
    let percent: Int
    let limit: Int
    var name: String { "Giảm \(percent)%" }
    func discount(for total: Int) -> Int {
        min(total * percent / 100, limit)
    }
}

struct AmountOff: Voucher {
    let amount: Int
    let from: Int
    var name: String { "Bớt \(amount)" }
    func discount(for total: Int) -> Int {
        total >= from ? amount : 0
    }
}

struct Cart {
    private(set) var lines: [OrderLine] = []
    var subtotal: Int { lines.reduce(0) { $0 + $1.total } }
    init() {}
    mutating func add(
        _ item: MenuItem, size: CupSize = .medium, count: Int = 1
    ) throws {
        guard count > 0 else { throw CartError.badCount(count) }
        lines.append(OrderLine(item: item, size: size, count: count))
    }
    func discount(_ vouchers: [any Voucher]) -> Int {
        // chỉ dùng phiếu có lợi nhất
        vouchers.map { $0.discount(for: subtotal) }.max() ?? 0
    }
    func pay(_ vouchers: [any Voucher] = []) throws -> Int {
        guard !lines.isEmpty else { throw CartError.empty }
        return subtotal - discount(vouchers)
    }
}
`);
// dòng dẫn về trang gốc, đặt cuối mỗi chương: book('closures', 'Closures', …)
const book = (...a) => `<p>Trang gốc: ${a.reduce((r, x, i) => i % 2 ? r : [...r, `<a href="${BOOK}${x}">${a[i + 1]}</a>`], []).join(', ')}</p>`;
const BOOK = 'https://docs.swift.org/latest/documentation/the-swift-programming-language/';
