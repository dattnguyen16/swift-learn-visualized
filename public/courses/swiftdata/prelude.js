// Các kiểu và hàm phụ mà những đoạn code ngắn trong bài dùng tới. Mỗi khối cách nhau một dòng trống.
// Nút "Sao chép" và tools/check-code.mjs chỉ lấy khối nào đoạn code cần.
const swift = code('swift'), sql = code('sql');   // sql chỉ để in câu truy vấn, không chạy
prelude('swift', String.raw`
@Model
final class Comic {
    var title: String
    var price: Int      // giá thuê một ngày, nghìn đồng
    var stock: Int
    init(title: String, price: Int, stock: Int = 1) {
        self.title = title
        self.price = price
        self.stock = stock
    }
}

@Model
final class Customer {
    var name: String
    @Relationship(deleteRule: .cascade, inverse: \Rental.customer)
    var rentals: [Rental] = []
    init(name: String) { self.name = name }
}

@Model
final class Rental {
    var title: String
    var days: Int
    var customer: Customer?
    init(title: String, days: Int) {
        self.title = title
        self.days = days
    }
}

// một kho chỉ nằm trong bộ nhớ, để chạy thử
func openShop(_ models: any PersistentModel.Type...) throws -> ModelContext {
    let memory = ModelConfiguration(isStoredInMemoryOnly: true)
    let container = try ModelContainer(for: Schema(models), configurations: memory)
    return ModelContext(container)
}

// bày sẵn năm cuốn lên kệ
func fillShelf(_ context: ModelContext) throws {
    context.insert(Comic(title: "Doraemon", price: 3, stock: 4))
    context.insert(Comic(title: "Conan", price: 5, stock: 0))
    context.insert(Comic(title: "Tý Quậy", price: 2, stock: 6))
    context.insert(Comic(title: "Thám tử Kindaichi", price: 5, stock: 1))
    context.insert(Comic(title: "Dragon Ball", price: 4, stock: 2))
    try context.save()
}

// đường dẫn tới một tệp kho mới tinh trong thư mục tạm
func newStore(_ name: String) -> URL {
    let folder = URL.temporaryDirectory.appending(path: "tiem-truyen")
    try? FileManager.default.createDirectory(at: folder, withIntermediateDirectories: true)
    for end in ["", "-wal", "-shm"] {
        try? FileManager.default.removeItem(at: folder.appending(path: "\(name).store\(end)"))
    }
    return folder.appending(path: "\(name).store")
}
`);
// dòng dẫn về nguồn của Apple, đặt cuối chương: apple('documentation/swiftdata', 'SwiftData', …)
const apple = (...a) => `<p>Nguồn: ${a.reduce((r, x, i) => i % 2 ? r : [...r, `<a href="https://developer.apple.com/${x}">${a[i + 1]}</a>`], []).join(', ')}</p>`;
