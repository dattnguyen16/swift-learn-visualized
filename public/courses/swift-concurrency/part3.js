part('An toàn dữ liệu',
{
  id: 'data-race', name: 'Data race', sum: 'Vì sao value += 1 có thể cộng sai.',
  steps: [
    { t: 'Ba bước trông như một', s: 'Ba bước', g: 'v', d: [`
**Data race** xảy ra khi có đủ ba điều:

- Hai thread cùng truy cập một vùng nhớ,
- vào cùng một lúc mà không có gì đồng bộ,
- và ít nhất một bên **ghi**.

«value += 1» trông như một thao tác nhưng thực ra là ba: đọc, cộng, ghi. Khi hai thread chen vào giữa nhau, một lần cộng sẽ biến mất.

~ Hai đầu bếp cùng sửa một tờ kiểm kê. Cả hai đọc thấy “còn 10”, mỗi người lấy một phần rồi ghi 9, trong khi kho thật ra chỉ còn 8.`, swift({ bad: 'data race', title: 'Chặn ngay khi biên dịch' })`
class Counter { var value = 0 }

func countUp() async {
    let counter = Counter()
    await withTaskGroup(of: Void.self) { group in
        for _ in 0..<1000 {
            group.addTask { counter.value += 1 }
        }
    }
}`, `
Data race là **hành vi không xác định**, nên không chỉ sai số mà còn có thể crash hoặc hỏng bộ nhớ. Nó lại hiếm và phụ thuộc thời điểm, vì vậy rất khó tái hiện.

Swift 6 chọn cách phòng thay vì chữa, tức là chứng minh ngay **lúc biên dịch** rằng không có data race.`],
      v: ['race', { title: 'Tự tay tạo một data race', hint: 'Bạn thử bấm theo thứ tự A, B, A, B, A, B.' }] },
    { t: 'Ba cách để an toàn', s: 'Cách tránh', g: 'm', d: [`
Data race cần cả **chia sẻ** lẫn **thay đổi**. Bạn chỉ cần bỏ một trong hai:

- **Không thay đổi** thì dùng «let» và struct bất biến.
- **Không chia sẻ** thì cho mỗi task một bản riêng (struct tự sao chép), hoặc chuyển hẳn quyền sở hữu (chương 11).
- **Phải có cả hai** thì xếp hàng, bằng actor (chương 9), MainActor (chương 10) hoặc «Mutex» (chương 11).

Ở nhiều chỗ, cách hay nhất là thiết kế lại để không phải chia sẻ. Mỗi task con **trả về** phần của mình, rồi task cha gộp lại.`, swift({ run: '1000' })`
func countUp() async -> Int {
    await withTaskGroup(of: Int.self) { group in
        for _ in 0..<1000 {
            group.addTask { 1 }
        }
        // chỉ một nơi cộng, nên không cần khoá
        var total = 0
        for await part in group { total += part }
        return total
    }
}

print(await countUp())`, `
! Hết **data race** chưa phải là hết **race condition**. Lỗi logic do thứ tự (như bán món cuối cùng hai lần) vẫn có thể xảy ra trong code không có data race. Chương sau có ví dụ.`],
      v: ['sorter', { title: 'Có data race không?', ask: 'Hai task cùng chạy đoạn này một lúc.', yes: 'An toàn', no: 'Data race', items: [
        { code: 'let menu = ["Phở", "Bún"]\n\n// trong mỗi task\nprint(menu.count)', yes: true, why: 'Cả hai chỉ đọc một hằng số. Không ai ghi thì không có data race.' },
        { code: 'final class Bill { var total = 0 }\nlet bill = Bill()\n\n// trong mỗi task\nbill.total += 45_000', yes: false, why: 'Hai task dùng chung một đối tượng, cùng ghi, và không ai xếp hàng. Vậy là đủ cả ba điều kiện.' },
        { code: 'struct Bill { var total = 0 }\nlet bill = Bill()\n\n// trong mỗi task\nvar mine = bill\nmine.total += 45_000', yes: true, why: 'Mỗi task sửa **bản sao** của riêng nó.' },
        { code: 'final class Bill { var total = 0 }\nlet bill = Bill()\n\n// task A\nbill.total += 45_000\n// task B\nprint(bill.total)', yes: false, why: 'Chỉ một bên ghi thôi cũng đủ thành data race.' }] }] }],
  quiz: [
    { q: 'Hai thread cùng đọc một mảng let, không ai ghi. Có data race không?', a: ['Có, vì hai thread cùng truy cập một vùng nhớ', 'Không, vì không có bên nào ghi', 'Có, trừ khi bọc trong actor'], c: 1, w: 'Nếu chỉ đọc thì an toàn. Phải có ít nhất một bên ghi thì mới thành data race.' },
    { q: 'Swift 6 language mode phát hiện data race vào lúc nào?', a: ['Lúc biên dịch', 'Lúc chạy, bằng Thread Sanitizer', 'Khi app crash'], c: 0, w: 'Nhờ vậy lỗi bị chặn trước khi app chạy. Thread Sanitizer vẫn hữu ích cho code C, Objective-C hoặc phần @unchecked.' }]
},
{
  id: 'actor', name: 'Actor', sum: 'Quầy chỉ phục vụ từng người, và cái bẫy reentrancy.',
  steps: [
    { t: 'Mỗi lúc một việc', s: 'Một ô cửa', g: 'k', d: [`
**Actor** là kiểu tham chiếu tự bảo vệ dữ liệu của mình. Mỗi thời điểm chỉ một đoạn code được chạy bên trong nó.`, swift({ go: 'print(gotIt)' })`
actor Pantry {
    private var stock = 10

    // bên trong: truy cập thẳng, không cần await
    func take() -> Bool {
        guard stock > 0 else { return false }
        stock -= 1
        return true
    }
}

let pantry = Pantry()

// bên ngoài: phải await, vì có thể phải chờ lượt
let gotIt = await pantry.take()`, `
- Từ ngoài, muốn dùng thuộc tính hay hàm của actor thì phải «await». Riêng «let» có kiểu Sendable thì đọc được thẳng khi ở cùng module.
- Bạn không **gán** được thuộc tính từ ngoài, phải viết một hàm trong actor.
- Actor không có kế thừa.

~ Kho nguyên liệu chỉ có một ô cửa. Ai cần thì xếp hàng, thủ kho phục vụ từng người. Người chờ được đi làm việc khác, không đứng chắn lối.

Actor khác «DispatchQueue» nối tiếp ở hai điểm. Trình biên dịch **bắt buộc** bạn đi qua ô cửa, và actor không bảo đảm phục vụ đúng thứ tự đến, vì còn xét độ ưu tiên.`],
      v: ['mailbox', { title: 'Ba task cùng gọi pantry.take()', hint: 'Bạn bấm nhanh nhiều lần sẽ thấy stock không bao giờ sai.' }] },
    { t: 'Reentrancy: dữ liệu đổi sau await', s: 'Reentrancy', g: 'v', d: [`
Khi một hàm trong actor gặp «await», nó tạm dừng và **nhường ô cửa** cho lời gọi khác. Nhờ vậy actor không deadlock, nhưng dữ liệu có thể đã thay đổi khi bạn quay lại.

Điều bạn vừa kiểm tra **trước** «await» không còn chắc đúng **sau** «await». Đây là race condition chứ không phải data race, nên trình biên dịch không báo.`, swift({ title: 'Cách sửa: giữ chỗ trước, hoàn lại nếu hỏng', run: 'bowls = 0', go: 'let shop = Shop()\nasync let an = shop.order()\nasync let binh = shop.order()\n_ = await (an, binh)\nprint("bowls =", await shop.bowls)' })`
actor Shop {
    var bowls = 1

    func order() async -> Bool {
        guard bowls > 0 else { return false }
        bowls -= 1   // trừ ngay, chưa await gì

        if await chargeCard() { return true }

        bowls += 1   // thanh toán hỏng: trả lại
        return false
    }
}`, `
Vì vậy bạn hãy **đọc, kiểm tra và ghi trong cùng một đoạn không có «await»**. Nếu buộc phải «await» ở giữa thì kiểm tra lại sau đó.`],
      v: ['trace', { title: 'Bán hai tô khi chỉ còn một', code: swift({ go: 'let shop = Shop()\nasync let an = shop.order()\nasync let binh = shop.order()\n_ = await (an, binh)\nprint("bowls =", await shop.bowls)' })`
actor Shop {
    var bowls = 1
    func order() async -> Bool {
        guard bowls > 0 else { return false }
        let paid = await chargeCard()
        if paid { bowls -= 1 }
        return paid
    }
}`, frames: [
        { l: [4], s: { bowls: '1', An: 'kiểm tra: còn 1, ổn', Bình: 'chờ lượt' }, n: 'An vào actor trước, lúc này còn một tô.' },
        { l: [5], s: { bowls: '1', An: 'tạm dừng, chờ thẻ', Bình: 'được vào actor' }, n: 'An gặp «await» và nhường actor, trong khi chưa trừ tô nào.' },
        { l: [4], s: { bowls: '1', An: 'tạm dừng, chờ thẻ', Bình: 'kiểm tra: còn 1, ổn' }, n: 'Bình cũng thấy còn một tô.' },
        { l: [6], s: { bowls: '0', An: 'trừ 1, mua được', Bình: 'tạm dừng, chờ thẻ' }, n: 'Thẻ của An xong, trừ một tô. Tới đây vẫn đúng.' },
        { l: [6], s: { bowls: '-1', An: 'xong', Bình: 'trừ 1, mua được' }, o: 'bowls = -1', n: 'Bình quay lại và trừ tiếp mà không kiểm tra lại. **Âm một tô.**' }] }] },
    { t: 'Chi tiết hay dùng', s: 'nonisolated', g: 'm', d: [`
**nonisolated** đánh dấu phần không đụng tới dữ liệu được bảo vệ, nên gọi được mà không cần «await».`, swift({ run: 'Cache món ăn' })`
actor ImageCache {
    nonisolated let name: String
    private var storage: [URL: Data] = [:]

    init(name: String) { self.name = name }

    nonisolated var label: String { "Cache \(name)" }

    func image(for url: URL) -> Data? { storage[url] }
    func store(_ data: Data, for url: URL) {
        storage[url] = data
    }
}

let cache = ImageCache(name: "món ăn")
print(cache.label)   // không cần await`, `
**isolated** cho một hàm bên ngoài “bước vào” actor, để làm nhiều việc liền mạch mà không bị xen ngang.`, swift({ go: 'print(await ledger.entries)' })`
actor Ledger { var entries: [Int] = [] }

func addPair(_ value: Int, to ledger: isolated Ledger) {
    // hai dòng này chắc chắn đi liền nhau
    ledger.entries.append(value)
    ledger.entries.append(-value)
}

let ledger = Ledger()
await addPair(50, to: ledger)`, `
**Có lúc bạn không cần actor.** Dữ liệu chỉ phục vụ giao diện thì để trên MainActor (chương 10), còn trạng thái nhỏ cần đọc đồng bộ thì «Mutex» hợp hơn (chương 11). Mỗi actor thêm vào là thêm một ranh giới phải «await».`] }],
  quiz: [
    { q: 'Hàm trong actor gặp await. Lời gọi khác có thể chen vào không?', a: ['Không, actor khoá tới khi hàm xong', 'Có, actor cho phép reentrancy'], c: 1, w: 'Actor chỉ bảo đảm không ai xen ngang giữa hai điểm tạm dừng.' },
    { q: 'actor.count += 1 viết từ bên ngoài actor thì sao?', a: ['Chạy đúng, miễn là thêm await phía trước', 'Lỗi biên dịch, cần một hàm trong actor', 'Biên dịch được nhưng có data race'], c: 1, w: 'Trạng thái của actor không sửa được từ ngoài, nên bạn viết một hàm như increment().' }]
},
{
  id: 'main-actor', name: 'MainActor', sum: 'Global actor cho giao diện.',
  steps: [
    { t: 'Actor gắn với main thread', s: 'Main thread', g: 'k', d: [`
«MainActor» là một actor đặc biệt, việc của nó luôn chạy trên **main thread**. Bạn gắn «@MainActor» lên hàm, thuộc tính hoặc cả kiểu, còn lại trình biên dịch lo.`, swift({ go: 'let model = MenuModel()\nawait model.load()\nprint(model.dishes.map { $0.name })' })`
@MainActor
final class MenuModel {
    private(set) var dishes: [Dish] = []
    private(set) var isLoading = false

    func load() async {
        isLoading = true
        defer { isLoading = false }

        // tạm dừng ở đây, main thread rảnh tay
        let menu = try? await api.menu(of: 1)

        // chạy tiếp, vẫn trên main thread
        dishes = menu ?? []
    }
}`, `
Nhờ vậy code không còn «DispatchQueue.main.async» rải rác. Trong Swift 6, gọi từ nơi khác mà thiếu «await» là lỗi biên dịch. (Riêng callback từ thư viện cũ thì trình biên dịch không nhìn thấu được, xem chương 18.)

~ MainActor là nhân viên đứng quầy, người duy nhất nói chuyện với khách. Bếp làm gì thì làm, muốn đưa món cho khách phải qua người này.

! «@MainActor» không làm code nhanh hơn. Vòng lặp nặng trong lớp này vẫn chạy trên main thread và làm đơ app.`],
      v: ['timeline', { title: 'Giải mã JSON lớn ở đâu?', modes: [
        { name: 'Ở thread pool', lanes: [{ n: 'MainActor', segs: [[0, 0.6, '', 'run'], [0.7, 4.2, 'Cuộn, vẽ, nhận chạm', 'other'], [5, 0.8, 'Gán', 'run']] }, { n: 'load()', segs: [[0.6, 4.4, 'Tạm dừng', 'wait']] }, { n: 'Thread pool', segs: [[3.4, 1.5, 'Giải mã', 'run']] }], note: 'MainActor chỉ làm hai đoạn rất ngắn là bật vòng xoay và gán «dishes». Ở giữa, giao diện rảnh tay.' },
        { name: 'Trên MainActor', lanes: [{ n: 'MainActor', segs: [[0, 0.6, '', 'run'], [0.7, 2.6, 'Cuộn, vẽ', 'other'], [3.4, 1.5, 'Đơ', 'block'], [5, 0.8, 'Gán', 'run']] }, { n: 'load()', segs: [[0.6, 2.8, 'Tạm dừng', 'wait']] }], note: 'JSON lớn được giải mã ngay trên MainActor nên giao diện mất khung hình đúng lúc đó.' }] }] },
    { t: 'Đưa việc về MainActor', s: 'Về MainActor', g: 'm', d: [`
Có ba cách, ưu tiên từ trên xuống:`, swift({ go: 'let dish = Dish(id: 1, name: "Phở bò")\nshow(dish)\nawait finish(dish)\nlegacyCallback()' })`
// 1. Tốt nhất: hàm tự khai báo nơi nó thuộc về
@MainActor func show(_ dish: Dish) {
    print("Hiện", dish.name)
}

// 2. Một đoạn ngắn trong hàm không thuộc MainActor
func finish(_ dish: Dish) async {
    await MainActor.run { print("Xong", dish.name) }
}

// 3. API cũ hứa gọi lại trên main thread nhưng
//    khai báo không nói vậy. Hứa sai thì crash ngay.
nonisolated func legacyCallback() {
    MainActor.assumeIsolated { print("Đang ở main") }
}`, `
Bạn nên đặt «@MainActor» ở **kiểu** (view model, controller) thay vì ở từng hàm, vì như vậy ít bị sót hơn.

**Global actor tự định nghĩa** hữu ích khi nhiều kiểu cần chung một ô cửa, chẳng hạn mọi đoạn code chạm vào database:`, swift({ go: 'let store = OrderStore()\nawait save(Order(id: 1), in: store)\nprint(await store.orders.count, "đơn")' })`
@globalActor
actor DatabaseActor {
    static let shared = DatabaseActor()
}

@DatabaseActor
final class OrderStore {
    var orders: [Order] = []
}

@DatabaseActor
func save(_ order: Order, in store: OrderStore) {
    // cùng một actor nên không cần await
    store.orders.append(order)
}`] }],
  quiz: [
    { q: 'Hàm @MainActor async đang chờ mạng. Main thread có bị chiếm không?', a: ['Có, tới khi có phản hồi', 'Không, hàm tạm dừng và main thread rảnh', 'Có, vì @MainActor giữ main thread suốt hàm'], c: 1, w: 'Chỉ những đoạn nằm giữa các await mới chạy trên main thread.' },
    { q: 'Với một view model, nên đặt @MainActor ở đâu?', a: ['Trên cả lớp', 'Chỉ trên hàm gán dữ liệu', 'Bọc MainActor.run quanh mỗi lệnh gán'], c: 0, w: 'Đặt ở lớp thì mọi thuộc tính và hàm đều được bảo vệ.' }]
},
{
  id: 'sendable', name: 'Sendable', sum: 'Cái gì được phép đi qua ranh giới giữa các task.',
  steps: [
    { t: 'Hộp mang đi phải đậy kín', s: 'Sendable', g: 'k', d: [`
Mỗi actor, mỗi task là một **vùng cô lập**. Giá trị đi từ vùng này sang vùng khác phải an toàn khi cả hai cùng dùng. Kiểu có tính chất đó thì tuân theo «Sendable».

~ Món mang đi phải đóng hộp kín. Photo tờ menu ra phát cho mỗi người một bản thì an toàn, còn chung một nồi lẩu mà ai cũng thò đũa vào thì không.

<div class="wrap"><table class="stack"><thead><tr><th>Kiểu</th><th>Sendable?</th></tr></thead><tbody><tr><td>«Int», «String», «Bool», «URL»</td><td>Có</td></tr><tr><td>struct, enum chỉ chứa thành phần Sendable</td><td>Có. Tự suy ra nếu không «public»</td></tr><tr><td>actor</td><td>Có, tự bảo vệ</td></tr><tr><td>class gắn «@MainActor»</td><td>Có, được actor bảo vệ</td></tr><tr><td>«final class» chỉ có «let» Sendable</td><td>Có, nếu bạn khai báo</td></tr><tr><td>class có «var»</td><td>Không</td></tr></tbody></table></div>

Closure đi qua ranh giới được đánh dấu «@Sendable». Nó không được dùng chung biến «var» bên ngoài (chép giá trị vào bằng «[x]» thì được) hay bắt giữ đối tượng không Sendable.`],
      v: ['sorter', { title: 'Kiểu này có Sendable không?', ask: 'Đoán xem trình biên dịch có chấp nhận không.', yes: 'Sendable', no: 'Không', items: [
        { code: 'struct Dish: Sendable {\n    let name: String\n    var price: Int\n}', yes: true, why: 'Có «var» vẫn được, vì struct bị **sao chép** khi gửi đi và mỗi bên có một bản.' },
        { code: 'class Cart: Sendable {\n    var items: [String] = []\n}', yes: false, why: 'Class là tham chiếu dùng chung, lại có «var» không ai bảo vệ, và còn kế thừa được.' },
        { code: 'final class Config: Sendable {\n    let baseURL: URL\n    init(_ url: URL) { baseURL = url }\n}', yes: true, why: 'Class này «final» và mọi thuộc tính đều là «let» Sendable, nên không có gì để thay đổi.' },
        { code: '@MainActor\nfinal class Model {\n    var count = 0\n}', yes: true, why: 'Tham chiếu tới nó gửi đi đâu cũng được, vì muốn chạm vào «count» phải qua MainActor.' },
        { code: 'struct Box: Sendable {\n    var cart: Cart   // class có var\n}', yes: false, why: 'Sao chép struct chỉ sao chép **tham chiếu**. Hai bản vẫn trỏ về cùng một «Cart».' }] }] },
    { t: 'Trình biên dịch theo dõi vùng', s: 'sending', g: 'c', d: [`
Từ Swift 6.0, bạn gửi được cả giá trị **không** Sendable, miễn là bên gửi **không dùng lại** nó. Trình biên dịch tự lần theo điều này (region-based isolation, SE-0414).`, swift({ go: 'await ok(Cashier())', alt: 'Bị cảnh báo (lỗi, nếu là Swift 6), vì «Cart» tự thuộc MainActor. Ghi «nonisolated class Cart» là chạy như ở đây.' })`
class Cart {   // không Sendable
    var items: [String] = []
}

actor Cashier {
    func check(_ cart: sending Cart) {
        print("Tính tiền", cart.items)
    }
}

func ok(_ cashier: Cashier) async {
    let cart = Cart()
    cart.items.append("Phở bò")
    // được: sau dòng này không ai dùng cart nữa
    await cashier.check(cart)
}`, swift({ bad: 'data race', title: 'Thêm một dòng là lỗi' })`
func notOK(_ cashier: Cashier) async {
    let cart = Cart()
    await cashier.check(cart)
    // vẫn dùng sau khi đã gửi đi
    cart.items.append("Trà đá")
}`, `
Từ khoá «sending» ở tham số hoặc kết quả nghĩa là **chuyển giao hẳn**, người đưa cam kết không đụng tới nữa.

~ Đưa cả nồi lẩu cho bàn khác cũng được, miễn là bạn không quay lại gắp nữa.`] },
    { t: 'Mutex và lối thoát hiểm', s: 'Mutex', g: 'm', d: [`
Khi cần một class dùng được từ mọi nơi **mà không «await»**, bạn dùng «Mutex» của thư viện «Synchronization» (iOS 18, macOS 15 trở lên).`, swift({ go: 'let counter = HitCounter()\nawait withTaskGroup(of: Void.self) { group in\n    for _ in 0..<100 { group.addTask { counter.add() } }\n}\nprint(counter.total)', alt: 'Phải ghi «nonisolated final class». Nếu không, lớp này tự thuộc MainActor và nơi khác gọi vào phải «await».' })`
import Synchronization

final class HitCounter: Sendable {
    private let hits = Mutex(0)

    func add() { hits.withLock { $0 += 1 } }
    var total: Int { hits.withLock { $0 } }
}`, `
<div class="wrap"><table class="stack"><thead><tr><th></th><th>Actor</th><th>Mutex</th></tr></thead><tbody><tr><td>Gọi từ code đồng bộ</td><td>Không</td><td>Được</td></tr><tr><td>Khi phải chờ</td><td>Tạm dừng task</td><td>Chặn thread, nên phải rất ngắn</td></tr><tr><td>Có «await» bên trong</td><td>Được</td><td>Không</td></tr><tr><td>Hợp với</td><td>Tài nguyên có hành vi async</td><td>Bộ đếm, cache nhỏ, cờ</td></tr></tbody></table></div>

Có khi bạn biết chắc code an toàn còn trình biên dịch thì không. Lúc đó có ba **lối thoát hiểm**:

- «@unchecked Sendable» khi bạn tự bảo vệ class bằng lock.
- «nonisolated(unsafe)» cho một biến riêng lẻ.
- «@preconcurrency import» cho thư viện cũ chưa khai báo Sendable.

! Những từ khoá này **tắt kiểm tra** chứ không làm code an toàn hơn. Bạn luôn ghi chú vì sao nó đúng, và đừng dùng chỉ để hết báo lỗi.`] }],
  quiz: [
    { q: 'Vì sao struct có var vẫn Sendable được?', a: ['Vì mỗi bên nhận một bản sao', 'Vì struct luôn bất biến', 'Vì Swift tự thêm lock'], c: 0, w: 'Kiểu giá trị không chia sẻ vùng nhớ, miễn là thành phần bên trong cũng Sendable.' },
    { q: 'Bạn cần một bộ đếm đọc được từ hàm đồng bộ, ở nhiều thread. Nên chọn gì?', a: ['actor', 'Mutex trong final class', '@unchecked Sendable và var thường'], c: 1, w: 'Actor buộc nơi gọi phải await, còn phương án cuối chỉ giấu data race đi.' }]
},
{
  id: 'isolation', name: 'Isolation từ Swift 6.2', sum: 'Hàm này chạy ở đâu? nonisolated, @concurrent, MainActor mặc định.',
  steps: [
    { t: 'Câu hỏi quan trọng nhất', s: 'Chạy ở đâu', g: 'k', d: [`
Với mỗi đoạn code, bạn hãy hỏi xem **nó thuộc vùng cô lập nào**. Câu trả lời nằm ở khai báo, đọc được mà không cần chạy.

<div class="wrap"><table class="stack"><thead><tr><th>Khai báo</th><th>Chạy ở</th></tr></thead><tbody><tr><td>«@MainActor func»</td><td>Main thread</td></tr><tr><td>Hàm trong «actor»</td><td>Actor đó</td></tr><tr><td>«nonisolated func» (đồng bộ)</td><td>Ngay tại nơi gọi</td></tr><tr><td>«nonisolated(nonsending) func … async»</td><td>Ở lại actor của nơi gọi</td></tr><tr><td>«@concurrent func … async»</td><td>Luôn trên thread pool</td></tr></tbody></table></div>

Chỗ gây nhầm là «nonisolated func … async» không ghi gì thêm. Theo mặc định cũ, nó luôn rời sang thread pool. Còn khi bật cờ «NonisolatedNonsendingByDefault» (SE-0461), nó ở lại nơi gọi.

Swift đổi như vậy vì mặc định cũ khiến một hàm async bình thường của class cũng gây lỗi “gửi giá trị không Sendable”, dù bạn chẳng định chạy song song gì cả.`],
      v: ['isolation', { title: 'f() chạy ở đâu?', hint: 'Chọn khai báo và nơi gọi, rồi bật tắt cờ để so sánh.' }] },
    { t: 'Hai thiết lập của Xcode', s: 'Thiết lập', g: 'c', d: [`
Xcode 26 có hai thiết lập **độc lập** với nhau, quyết định những gì xảy ra khi bạn **không ghi gì**:

- **Default Actor Isolation** (SE-0466): khi đặt «MainActor», mọi kiểu và hàm không ghi gì đều thuộc MainActor. Mặc định này hợp lý vì phần lớn code app vốn là code giao diện.
- **Approachable Concurrency**: đây là một nhóm cờ, trong đó có «NonisolatedNonsendingByDefault» ở bước trước.

Dự án **app** mới tạo từ Xcode 26 bật sẵn cả hai. Nhờ vậy app chạy trên một thread cho tới khi **bạn** nói khác.

~ Quán mới mở thì mặc định người đứng quầy làm hết, khỏi lo tranh nhau. Đông khách rồi mới giao bớt việc xuống bếp.

Hai thiết lập này nằm trong Build Settings của từng target. Dự án tập ở chương 0 đặt «nonisolated», vì vậy nó cư xử khác với app mới.`],
      v: ['settings', { title: 'Code này chạy ở đâu?', hint: 'Bạn đổi hai thiết lập và xem từng dòng nhảy chỗ.', rows: [
        { code: 'func f() async', from: 'Gọi từ MainActor', main: [0, 1, 1, 1] },
        { code: 'nonisolated func f() async', from: 'Gọi từ MainActor', main: [0, 1, 0, 1] },
        { code: '@concurrent func f() async', from: 'Gọi từ MainActor', main: [0, 0, 0, 0] },
        { code: 'func helper()', from: 'Gọi từ một hàm @concurrent', main: [0, 0, 1, 1] }], notes: [
        'Dự án tạo trước Xcode 26, và dự án tập của khoá này.',
        'Hợp với thư viện và server: không gắn với main thread, còn hàm async thì ở lại nơi gọi.',
        'Dễ nhầm nhất: thêm chữ «nonisolated» là hàm async rời hẳn main thread.',
        '**Dự án app mới từ Xcode 26.** Muốn rời main thread, phải ghi rõ «@concurrent».'] }] },
    { t: 'Rời main thread có chủ đích', s: '@concurrent', g: 'm', d: [`
Trong app mới, mọi đoạn code ở main thread cho tới khi bạn ghi «@concurrent» (Swift 6.2) lên đúng hàm nặng:`, swift({ min: 6.2, go: 'let gallery = Gallery()\nawait gallery.add(Photo(bytes: [10, 20, 30]))\nprint(gallery.thumbnails)' })`
// dữ liệu thuần, không gắn với main thread
nonisolated struct Photo { var bytes: [UInt8] }

@MainActor   // app mới tự hiểu, không cần ghi
final class Gallery {
    var thumbnails: [Photo] = []

    func add(_ photo: Photo) async {
        let small = await shrink(photo)  // rời main
        thumbnails.append(small)         // về lại main
    }

    @concurrent
    func shrink(_ photo: Photo) async -> Photo {
        Photo(bytes: photo.bytes.map(half))
    }
}

nonisolated func half(_ byte: UInt8) -> UInt8 {
    byte / 2
}`, `
~ «@concurrent» là tờ giấy giao việc xuống bếp. Nhưng nếu bếp cứ phải chạy ra hỏi quầy từng chút thì quầy vẫn kẹt.

! **Cẩn thận với hàm phụ.** Trong app mới, nếu bạn quên «nonisolated» ở «half» thì nó thuộc MainActor. Trình biên dịch báo lỗi và gợi ý thêm «await», nhưng bạn đừng thêm, vì phần nặng sẽ quay lại chạy trên main thread. Hãy ghi «nonisolated».`],
      v: ['timeline', { title: 'Thu nhỏ một ảnh lớn', modes: [
        { name: '@concurrent', lanes: [{ n: 'MainActor', segs: [[0, 0.5, '', 'run'], [0.6, 3.2, 'Cuộn, vẽ, nhận chạm', 'other'], [4, 0.7, 'Thêm', 'run']] }, { n: 'Thread pool', segs: [[0.5, 3.4, 'shrink() và half()', 'run']] }], note: 'Phần nặng nằm trọn ở thread pool. Giao diện vẫn mượt.' },
        { name: 'Quên @concurrent', lanes: [{ n: 'MainActor', segs: [[0, 0.5, '', 'run'], [0.5, 3.4, 'shrink() và half(), app đơ', 'block'], [4, 0.7, 'Thêm', 'run']] }, { n: 'Thread pool', segs: [] }], note: 'Chữ «async» không tự đưa hàm đi đâu. Trong app mới, nó ở lại main thread.' },
        { name: 'await half()', lanes: [{ n: 'MainActor', segs: [[0, 0.5, '', 'run'], [0.9, 2.7, 'half(), app đơ', 'block'], [4, 0.7, 'Thêm', 'run']] }, { n: 'Thread pool', segs: [[0.5, 0.4, '', 'run'], [0.9, 2.7, 'shrink() ngồi chờ', 'wait'], [3.6, 0.3, '', 'run']] }], note: '«shrink» đã rời đi, nhưng «await half(…)» kéo phần nặng về lại main thread.' }], keys: { block: 'Chiếm main thread' } }] },
    { t: 'Chọn thiết lập nào', s: 'Chọn gì', g: 'm', d: [`
- Với **app**, bạn để «MainActor» và bật Approachable Concurrency, rồi ghi «@concurrent» ở vài chỗ nặng đo được.
- Với **thư viện, server, module xử lý dữ liệu**, bạn để «nonisolated» và vẫn bật Approachable Concurrency.

Trong app mới, kiểu dữ liệu thuần (model, «Codable») nên ghi «nonisolated struct». Nếu không, nó thuộc MainActor và bạn không giải mã JSON ngoài main thread được.

Với SwiftPM, bạn bật cho từng target:`, swift({ raw: 1, skip: 'manifest', title: 'Package.swift (tools-version 6.2)' })`
.target(
    name: "App",
    swiftSettings: [
        .defaultIsolation(MainActor.self),
        .enableUpcomingFeature(
            "NonisolatedNonsendingByDefault"
        )
    ]
)`, `
Khi đọc bất kỳ bài viết nào về Swift Concurrency, bạn nên xem trước nó giả định thiết lập nào.

! «Task { }» tạo trong hàm «nonisolated(nonsending)» **không** thừa hưởng actor của nơi gọi, dù hàm đó đang chạy trên MainActor.`],
      v: ['sorter', { title: 'Đặt MainActor mặc định?', ask: 'Module này nên để Default Actor Isolation là gì?', yes: 'MainActor', no: 'nonisolated', items: [
        { txt: 'App SwiftUI có vài màn hình, gọi API rồi hiện danh sách.', yes: true, why: 'Hầu hết code là giao diện. Phần nặng, nếu có, chỉ cần vài chữ «@concurrent».' },
        { txt: 'Package giải nén và xử lý ảnh, nhiều app dùng chung.', yes: false, why: 'Không có giao diện, và người dùng thư viện sẽ gọi nó từ mọi nơi.' },
        { txt: 'Server viết bằng Swift.', yes: false, why: 'Server không có giao diện. Nếu dồn mọi việc về một thread thì chẳng khác gì server một nhân.' },
        { txt: 'Module chứa các view và view model của một app lớn.', yes: true, why: 'Đây đúng là loại code mà mặc định này sinh ra để phục vụ.' }] }] }],
  quiz: [
    { q: 'Theo mặc định cũ (chưa bật cờ), bạn gọi nonisolated func parse() async từ MainActor. Hàm parse chạy ở đâu?', a: ['Main thread', 'Thread pool chung', 'Tuỳ hàm có tính toán nặng hay không'], c: 1, w: 'Bật NonisolatedNonsendingByDefault thì câu trả lời đổi thành main thread.' },
    { q: 'Khi đã bật cờ mới, muốn giải mã JSON lớn ngoài main thread thì viết gì?', a: ['nonisolated', '@concurrent', 'Task { }'], c: 1, w: '@concurrent luôn rời sang thread pool. Còn nonisolated async nay ở lại nơi gọi, và Task { } thừa hưởng MainActor.' },
    { q: 'Trong app mới, hàm @concurrent gọi hàm phụ half() không ghi gì. Trình biên dịch gợi ý thêm await. Nên làm gì?', a: ['Thêm await như gợi ý', 'Ghi nonisolated ở half()', 'Bỏ @concurrent đi'], c: 1, w: 'Nếu thêm await, half() vẫn chạy trên main thread, đúng điều bạn đang muốn tránh.' }]
},
{
  id: 'ke-thua', name: 'Protocol, class con, deinit', sum: 'Ba chỗ mà vùng cô lập của hai bên hay mâu thuẫn với nhau.',
  steps: [
    { t: 'Protocol không nói gọi từ đâu', s: 'Protocol', g: 'v', d: [`
Một protocol bình thường không nhắc gì tới vùng cô lập, nên **chỗ nào cũng gọi được** hàm của nó. Trong khi đó lớp «@MainActor» chỉ cho gọi trên main thread. Hai điều này mâu thuẫn với nhau:`, swift({ min: 6.2, bad: 'crosses into main actor-isolated code', title: 'Lỗi ngay ở dòng khai báo', alt: 'Không báo lỗi: app mới tự hiểu thành «@MainActor CustomStringConvertible», tức là cách 2 ở bước sau.' })`
@MainActor
final class Table: CustomStringConvertible {
    var guests = 2
    var description: String { "\(guests) khách" }
}`, `
«print(table)» gọi «description» ngay tại chỗ, ở bất kỳ thread nào, mà đúng lúc đó main thread có thể đang sửa «guests». Vì vậy trình biên dịch chặn từ dòng khai báo, dù bạn chưa gọi «print» lần nào.

Bạn hay gặp lỗi này nhất với «Equatable», «Hashable», «Comparable», «Codable» và các delegate cũ.

~ Protocol giống tấm biển “hỏi đâu trả lời đó”, còn nhân viên đứng quầy chỉ trả lời tại quầy. Đeo tấm biển ấy vào là hứa quá khả năng của mình.`] },
    { t: 'Bốn cách để khớp', s: 'Bốn cách', g: 'm', d: [`
Bạn chọn cách dựa vào hai câu hỏi: phần trả lời có đụng dữ liệu thay đổi được không, và ai sẽ gọi nó.`, swift({ min: 6.2, run: 'Chào An\nChào Bàn 5\nChào Hoá đơn', go: '@MainActor func hello(_ x: some Named) { print("Chào", x.name) }\nhello(Staff())\nhello(Table())\nhello(Bill())' })`
protocol Named { var name: String { get } }

// 1. Chỉ là let: ai hỏi cũng trả lời được
@MainActor final class Staff: Named {
    nonisolated let name = "An"
}

// 2. Chỉ khớp khi đang ở MainActor
@MainActor final class Table: @MainActor Named {
    var name = "Bàn 5"
}

// 3. Cho khớp, nhưng kiểm tra lúc chạy
@MainActor final class Bill: @preconcurrency Named {
    var name = "Hoá đơn"
}

// 4. Sửa từ gốc, khi protocol là của bạn
@MainActor protocol Screen {
    var title: String { get }
}`, `
- **«nonisolated»** là tốt nhất nếu làm được, vì gọi ở đâu cũng xong.
- **«@MainActor Named»** (Swift 6.2) thì dùng ngoài MainActor là lỗi biên dịch. App mới tự hiểu cách này khi bạn không ghi gì.
- **«@preconcurrency Named»** dành cho delegate của thư viện cũ, khi tài liệu cam kết gọi trên main thread. Nếu cam kết đó sai thì app crash ngay.
- **«@MainActor protocol»** hợp khi mọi kiểu khớp đều là giao diện. Nếu code nền cũng cần gọi thì thêm «: Sendable».`],
      v: ['conform', { title: 'Gọi được từ đâu?', hint: 'Chọn cách khớp, rồi đổi nơi gọi.', ways: [
        { name: 'Không ghi gì', code: 'class Table: Named', main: 'decl', back: 'decl', n: 'Lỗi ở ngay dòng khai báo, chưa cần ai gọi.' },
        { name: 'nonisolated', code: 'nonisolated let name', main: 'ok', back: 'ok', n: 'Phần trả lời không đụng dữ liệu của MainActor, nên gọi ở đâu cũng được.' },
        { name: '@MainActor Named', code: 'class Table: @MainActor Named', main: 'ok', back: 'use', n: 'Ở thread nền, «Table» **không được tính** là «Named». Lỗi biên dịch nằm ở nơi dùng.' },
        { name: '@preconcurrency', code: 'class Table: @preconcurrency Named', main: 'ok', back: 'crash', n: 'Trình biên dịch cho qua, rồi Swift kiểm tra lúc chạy. Gọi sai chỗ là **dừng app ngay**.' },
        { name: '@MainActor protocol', code: '@MainActor protocol Named: Sendable', main: 'ok', back: 'hop', n: 'Ai cầm «Named» cũng biết nó thuộc MainActor, nên từ thread nền phải «await».' }] }] },
    { t: 'Hàm async: kiểu nào cũng khớp', s: 'Hàm async', g: 'm', d: [`
Nếu hàm trong protocol là «async» thì nơi gọi đằng nào cũng phải «await». Swift có dịp chuyển sang đúng vùng trước khi chạy, nên struct, actor hay lớp «@MainActor» đều khớp:`, swift({ run: 'Phở\nBún\nCơm', go: '@MainActor func printMenu(_ store: any MenuStore) async {\n    for dish in await store.dishes() { print(dish) }\n}\nawait printMenu(FixedStore())\nawait printMenu(CachedStore())\nawait printMenu(ScreenStore())' })`
protocol MenuStore: Sendable {
    func dishes() async -> [String]
}

struct FixedStore: MenuStore {   // bản giả để test
    func dishes() -> [String] { ["Phở"] }
}

actor CachedStore: MenuStore {
    private var saved = ["Bún"]
    func dishes() -> [String] { saved }
}

@MainActor final class ScreenStore: MenuStore {
    var shown = ["Cơm"]
    func dishes() -> [String] { shown }
}`, `
Đây là cách hay để giấu một dịch vụ sau protocol, chẳng hạn bản thật là actor còn bản dùng khi test là struct. Vì dịch vụ, tham số và kết quả đều đi qua ranh giới, bạn hãy thêm «: Sendable» cho protocol và chọn kiểu Sendable cho phần còn lại.

~ Phiếu ghi “làm xong thì gọi tôi” đưa cho ai cũng được. Còn câu “trả lời ngay đi” thì chỉ người đang đứng cạnh mới đáp nổi.

**Protocol chỉ dành cho actor** thì thêm «: Actor». Code trong «extension» đã ở bên trong actor nên không cần «await»:`, swift({ run: '3', go: 'let drinks = Drinks()\nawait drinks.add(3)\nprint(await drinks.count)' })`
protocol Counting: Actor {
    var count: Int { get set }
}

extension Counting {
    func add(_ n: Int) { count += n }
}

actor Drinks: Counting { var count = 0 }`] },
    { t: 'Class con theo lớp cha', s: 'Class con', g: 'c', d: [`
- Lớp con **thừa hưởng** vùng cô lập của lớp cha. «UIViewController» thuộc MainActor nên mọi màn hình kế thừa nó cũng vậy, bạn khỏi ghi lại.
- Lớp con không đổi sang actor khác được, vì nơi đang cầm lớp cha sẽ gọi sai chỗ.
- Actor không có kế thừa. Muốn dùng chung code thì viết protocol như bước trước.

Chỗ hay vướng là lớp cha **không ghi gì**, còn lớp con ghi «@MainActor». Hàm «override» phải gọi được từ mọi nơi như hàm của lớp cha, nên nó **không** thuộc MainActor:`, swift({ bad: "main actor-isolated property 'pages' can not be mutated from a nonisolated context", title: 'Override giữ lời hứa của lớp cha' })`
class Job {          // thư viện cũ, không ghi gì
    func run() {}
}

@MainActor
final class PrintJob: Job {
    var pages = 0
    override func run() { pages += 1 }
}`, `
- Nếu lớp cha có bản «async» của hàm đó, bạn override bản «async» để Swift tự chuyển về MainActor trước khi chạy. Ví dụ quen thuộc là «setUp() async throws» của «XCTestCase».
- Nếu không có thì đừng kế thừa, mà để «Job» làm một thuộc tính bên trong lớp của bạn.

! Trong app mới, kế thừa một lớp **không viết «init»** sẽ bị báo “init() has different actor isolation”. Bạn viết rõ «init() {}» ở lớp cha là hết.`] },
    { t: 'deinit chạy ở đâu?', s: 'deinit', g: 'v', d: [`
Đối tượng được dọn **ngay tại nơi buông tham chiếu cuối cùng**. Nơi đó có thể là một task nền, nên «deinit» của lớp «@MainActor» không được tính là đang ở MainActor:`, swift({ bad: 'from nonisolated deinit', title: 'deinit thường' })`
@MainActor
final class RadioScreen {
    let radio = Radio()   // class, không Sendable
    deinit { radio.stop() }
}`, `
**«isolated deinit»** (Swift 6.2, cần iOS 18.4 hoặc macOS 15.4) đưa việc dọn về đúng actor. Nó có thể trễ một nhịp vì phải xếp hàng.

~ Ai về cuối thì tắt đèn, nhưng công tắc nằm ở quầy, nên người về cuối phải ghé quầy mà tắt.

- Nếu chỉ cần huỷ task thì «deinit { job?.cancel() }» là đủ, vì «Task» là Sendable.
- «Task { await self.close() }» trong «deinit» là lỗi biên dịch, vì không giữ lại được một đối tượng đang bị dọn.
- Nếu phải lưu dữ liệu hay đóng kết nối thì bạn viết hẳn hàm «close() async» rồi gọi. «deinit» không chờ được ai và cũng không báo lỗi được cho ai.`],
      v: ['trace', { title: 'Ai buông tay sau cùng?', code: swift({ min: 6.2 })`
@MainActor
final class RadioScreen {
    let radio = Radio()
    isolated deinit { radio.stop() }
}

var screen: RadioScreen? = RadioScreen()
let report = Task.detached { [screen] in
    await sendReport(screen)
}
screen = nil
await report.value`, frames: [
        { l: [7], s: { main: 'đang giữ', nền: 'chưa giữ', count: '1', where: '' }, n: 'Màn hình vừa mở, và chỉ main thread giữ nó.' },
        { l: [8, 9], s: { main: 'đang giữ', nền: 'đang giữ', count: '2', where: '' }, n: 'Task nền giữ thêm một tham chiếu để gửi báo cáo.' },
        { l: [11], s: { main: 'đã buông', nền: 'đang giữ', count: '1', where: '' }, n: 'Màn hình đóng nhưng đối tượng **chưa mất**, vì task nền còn giữ.' },
        { l: [9], s: { main: 'đã buông', nền: 'buông sau cùng', count: '0', where: 'nền' }, o: 'Gửi xong báo cáo', n: 'Task nền gửi xong và buông tay, **ngay trên thread nền**. «deinit» thường sẽ chạy tại đây.' },
        { l: [4], s: { main: 'đang dọn', nền: 'đã buông', count: '0', where: 'main' }, o: 'Đã tắt nhạc', n: '«isolated deinit» đưa đối tượng về MainActor rồi mới gọi «radio.stop()».' }] }] }],
  quiz: [
    { q: 'Lớp @MainActor cần nằm trong một Set mà code nền cũng dùng. Khớp Hashable thế nào?', a: ['@MainActor Hashable', 'Ghi nonisolated ở == và hash(into:), chỉ dùng thuộc tính let', '@preconcurrency Hashable'], c: 1, w: 'Code nền không ở MainActor, nên @MainActor Hashable bị chặn lúc biên dịch, còn @preconcurrency Hashable crash lúc chạy.' },
    { q: 'Lớp cha của thư viện cũ không ghi gì, lớp con ghi @MainActor. Hàm override thuộc vùng nào?', a: ['MainActor, theo lớp con', 'Không thuộc actor nào, theo lớp cha', 'Tuỳ thread đang gọi nó'], c: 1, w: 'Có thể ai đó đang cầm lớp cha và gọi từ bất kỳ đâu, nên hàm của lớp con cũng phải gọi được như vậy.' },
    { q: 'deinit thường của một lớp @MainActor chạy ở đâu?', a: ['Luôn trên main thread', 'Luôn ở thread pool', 'Ở nơi buông tham chiếu cuối cùng'], c: 2, w: 'Muốn chắc chắn ở MainActor thì viết isolated deinit.' }]
});
