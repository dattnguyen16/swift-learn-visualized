part('An toàn dữ liệu',
{
  id: 'data-race', name: 'Data race', sum: 'Hai thread cùng sửa một dữ liệu thì hỏng thế nào, và ba cách để tránh.',
  steps: [
    { t: 'Vì sao value += 1 làm mất một lượt cộng', s: 'Mất lượt cộng', g: 'v', d: [`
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

Swift 6 phòng từ trước thay vì đợi app hỏng rồi mới tìm. Nó kiểm tra ngay **lúc biên dịch**, và chỉ cho qua khi chắc chắn code không có data race.`],
      v: ['race', { title: 'Tự tay tạo một data race', hint: 'Bạn thử bấm theo thứ tự A, B, A, B, A, B.' }] },
    { t: 'Ba cách tránh data race', s: 'Cách tránh', g: 'm', d: [`
Data race cần cả **chia sẻ** lẫn **thay đổi**. Bạn chỉ cần bỏ một trong hai:

- **Không thay đổi** thì dùng «let» và struct bất biến.
- **Không chia sẻ** thì cho mỗi task một bản riêng (struct tự sao chép), hoặc chuyển hẳn quyền sở hữu (chương 11).
- **Phải có cả hai** thì xếp hàng, bằng actor (chương 9), MainActor (chương 10) hoặc «Mutex» (chương 11).

Trong ba cách, không chia sẻ thường gọn nhất. Mỗi task con **trả về** phần của mình, rồi task cha gộp lại.`, swift({ run: '1000' })`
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
    { q: 'Hai thread cùng đọc một mảng «let», không ai ghi. Có data race không?', a: ['Có, vì hai thread cùng truy cập một vùng nhớ', 'Không, vì không có bên nào ghi', 'Có, trừ khi bọc trong actor'], c: 1, w: 'Nếu chỉ đọc thì an toàn. Phải có ít nhất một bên ghi thì mới thành data race.' },
    { q: 'Swift 6 language mode phát hiện data race vào lúc nào?', a: ['Lúc biên dịch', 'Lúc chạy, bằng Thread Sanitizer', 'Khi app crash'], c: 0, w: 'Nhờ vậy lỗi bị chặn trước khi app chạy. Thread Sanitizer vẫn hữu ích cho code C, Objective-C hoặc phần «@unchecked».' },
    { q: 'App thỉnh thoảng crash ở dòng «photos[id] = data», mỗi tuần vài lần, không ai làm lại được. Nên nghi điều gì trước?', a: ['Khoá «id» bị trùng nên dictionary báo lỗi khi ghi', 'Dữ liệu ảnh quá lớn, dictionary không chứa nổi', 'Hai thread cùng ghi vào «photos» mà không xếp hàng'], c: 2, w: 'Hiếm và khó làm lại là dấu hiệu quen của data race. Bạn bật Thread Sanitizer trong scheme rồi chạy lại, nó chỉ ra đúng hai dòng đang tranh nhau.' }]
},
{
  id: 'actor', name: 'Actor', sum: 'Actor cho từng việc vào một, nhưng dữ liệu vẫn có thể đổi sau await.',
  steps: [
    { t: 'Actor mỗi lúc chỉ chạy một việc', s: 'Một ô cửa', g: 'k', d: [`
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
    { t: 'Dữ liệu của actor có thể đổi sau await', s: 'Reentrancy', g: 'v', d: [`
Khi một hàm trong actor gặp «await», nó tạm dừng và **nhường ô cửa** cho lời gọi khác. Tính chất này gọi là **reentrancy**. Nhờ nó mà actor không deadlock, nhưng dữ liệu có thể đã thay đổi khi bạn quay lại.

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
    { t: 'Phần nào của actor không cần await', s: 'nonisolated', g: 'm', d: [`
Muốn in tên của một cache ra màn hình mà cũng phải «await» thì phiền, trong khi tên đó là hằng số, chẳng ai sửa được. **nonisolated** đánh dấu những phần như vậy, tức là không đụng tới dữ liệu được bảo vệ, để nơi nào cũng gọi thẳng được:`, swift({ run: 'Cache món ăn' })`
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
- «nonisolated let» đọc được từ cả module khác, còn «let» thường chỉ đọc thẳng được khi ở cùng module.
- Hàm «nonisolated» nằm trong actor nhưng chạy bên ngoài, nên muốn dùng «storage» thì nó cũng phải «await» như mọi nơi khác.
- Cách này cũng giúp actor khớp những protocol có hàm đồng bộ, chẳng hạn «CustomStringConvertible» (chương 13).

~ Tên quầy ghi trên biển hiệu thì ai đi ngang cũng đọc được. Chỉ khi hỏi trong kho còn bao nhiêu mới phải xếp hàng.`] },
    { t: 'Làm nhiều việc liền mạch trong actor', s: 'Liền một lượt', g: 'm', d: [`
Sổ quỹ ghi mỗi khoản thành hai dòng, một cộng một trừ, và tổng các dòng luôn phải bằng 0. Nếu bạn ghi từ bên ngoài bằng hai lời gọi «await» thì ở giữa, một task khác có thể vào đọc và thấy sổ đang lệch.

Cách gọn nhất là viết một hàm làm cả hai việc ngay trong actor. Khi không sửa được actor đó, bạn viết hàm ở ngoài với tham số **isolated**. Hàm được chạy **bên trong** actor ấy, nên các dòng đi liền nhau và cũng không cần «await»:`, swift({ go: 'print(await ledger.entries)', run: '[50, -50]' })`
actor Ledger { var entries: [Int] = [] }

func addPair(_ value: Int, to ledger: isolated Ledger) {
    // không ai xen được vào giữa hai dòng này
    ledger.entries.append(value)
    ledger.entries.append(-value)
}

let ledger = Ledger()
await addPair(50, to: ledger)`, `
Nếu việc cần làm mỗi nơi một khác, bạn cho actor nhận hẳn một closure:`, swift({ go: 'actor Ledger { var entries: [Int] = [] }\nlet ledger = Ledger()\nawait ledger.inOneGo { book in\n    book.entries.append(70)\n    book.entries.append(-70)\n}\nprint(await ledger.entries)', run: '[70, -70]' })`
extension Ledger {
    func inOneGo(_ work: @Sendable (isolated Ledger) -> Void) {
        work(self)
    }
}`, `
! Chỉ những dòng **không có «await»** ở giữa mới chắc chắn đi liền nhau. Nếu hàm này có «await» thì vẫn gặp reentrancy như bước 2.`],
      v: ['timeline', { title: 'Kế toán đọc sổ giữa chừng', unit: 'nhịp', modes: [
        { name: 'Hai lời gọi await', lanes: [{ n: 'Ghi sổ', segs: [[0, 1, '+50', 'run'], [1, 1.6, 'Chờ lượt', 'wait'], [2.6, 1, '-50', 'run']] }, { n: 'Kế toán', segs: [[0, 1, 'Chờ lượt', 'wait'], [1, 1.6, 'Đọc: lệch 50', 'block']] }], note: 'Giữa hai lời gọi, actor trống nên kế toán vào đọc. Sổ lúc đó mới có một dòng.' },
        { name: 'Một lượt', lanes: [{ n: 'Ghi sổ', segs: [[0, 2, '+50 rồi -50', 'run']] }, { n: 'Kế toán', segs: [[0, 2, 'Chờ lượt', 'wait'], [2, 1.6, 'Đọc: đúng 0', 'other']] }], note: 'Cả hai dòng được ghi trong một lượt. Kế toán chỉ vào được khi sổ đã cân.' }], keys: { run: 'Đang ghi', wait: 'Chờ vào actor', block: 'Đọc ra số sai', other: 'Đọc ra số đúng' } }] },
    { t: 'Khi nào dùng actor, khi nào không', s: 'Khi nào dùng', g: 'm', d: [`
Mỗi actor thêm vào là thêm một nơi phải «await». Trước khi viết một actor mới, bạn xem dữ liệu của mình thuộc loại nào:

<div class="wrap"><table class="stack"><thead><tr><th>Dữ liệu</th><th>Nên dùng</th></tr></thead><tbody><tr><td>Chỉ để hiện lên màn hình</td><td>«@MainActor» (chương 10)</td></tr><tr><td>Một con số, một cờ, cần đọc từ code đồng bộ</td><td>«Mutex» (chương 11)</td></tr><tr><td>Nạp một lần rồi không đổi</td><td>struct với «let»</td></tr><tr><td>Nhiều nơi cùng sửa, có việc phải chờ, như kho ảnh hay database</td><td>«actor»</td></tr><tr><td>Phải xử lý đúng thứ tự gửi tới</td><td>«AsyncStream» (chương 15)</td></tr></tbody></table></div>

Khi đã dùng actor thì gọi càng ít lần càng tốt. Mỗi lời gọi từ ngoài là một lần xếp hàng và có thể đổi thread, nên thêm từng thùng một chậm hơn hẳn đưa cả lô:`, swift({ run: 'Đưa cả lô nhanh hơn 10 lần: true' })`
actor Stock {
    private var total = 0
    func add(_ n: Int) { total += n }
    func add(all boxes: [Int]) {
        for n in boxes { total += n }
    }
}

let stock = Stock()
let boxes = Array(1...20_000)
let clock = ContinuousClock()

let oneByOne = await clock.measure {
    for n in boxes { await stock.add(n) }
}
let together = await clock.measure {
    await stock.add(all: boxes)
}
print("Đưa cả lô nhanh hơn 10 lần:", together * 10 < oneByOne)`, `
! Hai dữ liệu phải khớp với nhau thì để chung **một** actor. Nếu tách ra hai actor, giữa hai lần «await» chúng có thể lệch nhau mà không ai báo lỗi.`],
      v: ['sorter', { title: 'Có nên viết một actor không?', ask: 'Nhìn vào ai dùng và dùng thế nào.', yes: 'Dùng actor', no: 'Cách khác', items: [
        { txt: 'Danh sách món đang hiện trên màn hình.', yes: false, why: 'Chỉ giao diện dùng nên để trên MainActor. Đưa vào actor riêng thì mỗi lần vẽ lại phải «await».' },
        { txt: 'Kho ảnh đã tải, mọi màn hình cùng dùng, thiếu ảnh nào thì tải về.', yes: true, why: 'Nhiều nơi cùng đọc và ghi, lại có lúc phải chờ mạng.' },
        { txt: 'Một cờ cho biết app đã gửi báo cáo hay chưa, đọc từ mọi thread.', yes: false, why: 'Một biến nhỏ, đọc ghi rất nhanh thì «Mutex» gọn hơn, và nơi gọi khỏi «await».' },
        { txt: 'Bảng giá nạp một lần lúc mở app rồi không đổi.', yes: false, why: 'Không ai sửa thì không có gì để tranh nhau. Struct với «let» là đủ.' },
        { txt: 'Sổ đặt bàn, nhiều nhân viên cùng thêm và xoá.', yes: true, why: 'Phải xem bàn còn trống rồi mới ghi, và actor giữ cho hai việc đó đi liền nhau.' }] }] }],
  quiz: [
    { q: 'Hàm trong actor gặp «await». Lời gọi khác có thể chen vào không?', a: ['Không, actor khoá lại tới khi hàm chạy xong', 'Có, actor nhận việc khác trong lúc hàm chờ', 'Chỉ khi lời gọi đó có độ ưu tiên cao hơn'], c: 1, w: 'Tính chất này gọi là reentrancy. Actor chỉ bảo đảm không ai xen ngang giữa hai điểm tạm dừng.' },
    { q: '«actor.count += 1» viết từ bên ngoài actor thì sao?', a: ['Chạy đúng, miễn là thêm «await» phía trước', 'Lỗi biên dịch, cần một hàm trong actor', 'Biên dịch được nhưng có data race'], c: 1, w: 'Trạng thái của actor không sửa được từ ngoài, nên bạn viết một hàm như «increment()».' },
    { q: 'Từ một thread nền, bạn tạo lần lượt ba Task, mỗi task gọi «await log.add» với A, B, C. Có lúc log ghi B, A, C. Vì sao?', a: ['Ba task độc lập, không hẹn trước ai vào actor trước', 'Actor bị data race nên các dòng log ghi lộn chỗ', 'Actor xếp lại theo độ dài của từng dòng log'], c: 0, w: 'Actor chỉ bảo đảm mỗi lúc một việc. Muốn đúng thứ tự thì gọi cả ba trong cùng một task, hoặc gửi qua «AsyncStream» (chương 15).' },
    { q: 'Hai ô cùng xin một ảnh chưa có trong cache. Actor xem trong kho, không thấy, rồi «await» tải về. Server ghi nhận hai lượt tải. Vì sao?', a: ['Hai ô gọi từ hai thread nên có hai bản cache', 'Actor tự tải lại lần nữa khi ảnh lớn hơn bộ đệm', 'Ô thứ hai vào actor đúng lúc ô thứ nhất đang «await»'], c: 2, w: 'Lúc đó cache vẫn trống nên ô thứ hai cũng tải, và đây là reentrancy. Muốn hết thì ghi lại lượt tải đang chạy trước khi «await», như bài ở chương 21.' }]
},
{
  id: 'main-actor', name: 'MainActor', sum: 'Giữ code giao diện trên main thread, và đưa kết quả từ nơi khác về đó.',
  steps: [
    { t: 'Giữ code giao diện trên main thread', s: 'Main thread', g: 'k', d: [`
Giao diện chỉ được sửa trên main thread. Với GCD, bạn phải tự nhớ bọc «DispatchQueue.main.async» ở từng nơi, quên một lần là màn hình cập nhật chậm hoặc app crash.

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
Trong Swift 6, gọi từ nơi khác mà thiếu «await» là lỗi biên dịch, nên không còn chuyện quên. (Riêng callback từ thư viện cũ thì trình biên dịch không nhìn thấu được, xem chương 18.)

~ MainActor là nhân viên đứng quầy, người duy nhất nói chuyện với khách. Bếp làm gì thì làm, muốn đưa món cho khách phải qua người này.

! «@MainActor» không làm code nhanh hơn. Vòng lặp nặng trong lớp này vẫn chạy trên main thread và làm đơ app.`],
      v: ['timeline', { title: 'Giải mã JSON lớn ở đâu?', modes: [
        { name: 'Ở thread pool', lanes: [{ n: 'MainActor', segs: [[0, 0.6, '', 'run'], [0.7, 4.2, 'Cuộn, vẽ, nhận chạm', 'other'], [5, 0.8, 'Gán', 'run']] }, { n: 'load()', segs: [[0.6, 4.4, 'Tạm dừng', 'wait']] }, { n: 'Thread pool', segs: [[3.4, 1.5, 'Giải mã', 'run']] }], note: 'MainActor chỉ làm hai đoạn rất ngắn là bật vòng xoay và gán «dishes». Ở giữa, giao diện rảnh tay.' },
        { name: 'Trên MainActor', lanes: [{ n: 'MainActor', segs: [[0, 0.6, '', 'run'], [0.7, 2.6, 'Cuộn, vẽ', 'other'], [3.4, 1.5, 'Đơ', 'block'], [5, 0.8, 'Gán', 'run']] }, { n: 'load()', segs: [[0.6, 2.8, 'Tạm dừng', 'wait']] }], note: 'JSON lớn được giải mã ngay trên MainActor nên giao diện mất khung hình đúng lúc đó.' }] }] },
    { t: 'Cập nhật giao diện từ code chạy nền', s: 'Về MainActor', g: 'm', d: [`
Có ba cách, ưu tiên từ trên xuống:`, swift({ go: 'let dish = Dish(id: 1, name: "Phở bò")\nshow(dish)\nawait finish(dish)\nlegacyCallback()' })`
// 1. Tốt nhất: hàm tự khai báo nơi nó thuộc về
@MainActor func show(_ dish: Dish) {
    print("Hiện", dish.name)
}

// 2. Một đoạn ngắn trong hàm không thuộc MainActor
func finish(_ dish: Dish) async {
    await MainActor.run { print("Xong", dish.name) }
}

// 3. Callback cũ: tài liệu nói là ở main thread
//    mà khai báo thì không. Nói sai là crash ngay.
nonisolated func legacyCallback() {
    MainActor.assumeIsolated { print("Đang ở main") }
}`, `
- Bạn nên đặt «@MainActor» ở **kiểu** (view model, controller) thay vì ở từng hàm, vì như vậy ít bị sót hơn.
- Nhiều thay đổi đi cùng nhau thì gom vào một hàm «@MainActor». Gọi «MainActor.run» hai lần là hai lượt riêng, màn hình có thể vẽ xen vào giữa và hiện ra trạng thái dở dang.`] },
    { t: 'Gom nhiều kiểu vào một global actor', s: 'Global actor', g: 'm', d: [`
Một actor chỉ bảo vệ dữ liệu của chính nó. Còn với database, code chạm vào nó nằm rải ở nhiều lớp và nhiều hàm, mà tất cả đều phải xếp chung một hàng. Lúc đó bạn cần một nhãn dán được lên mọi nơi, giống như «@MainActor». Đó là **global actor** tự định nghĩa:`, swift({ run: '1 đơn', go: 'let store = OrderStore()\nawait save(Order(id: 1), in: store)\nprint(await store.orders.count, "đơn")' })`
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
}`, `
- «@globalActor» đòi phải có «static let shared», vì cả app dùng chung đúng một actor này.
- Kiểu và hàm cùng nhãn gọi nhau thẳng, không cần «await». Từ nhãn khác gọi vào thì phải «await».

! Đừng tạo cho mỗi lớp một global actor. Hai nhãn khác nhau là hai hàng riêng, gọi qua lại phải «await» và dữ liệu có thể đổi giữa chừng.`] }],
  quiz: [
    { q: 'Hàm «@MainActor» async đang chờ mạng. Main thread có bị chiếm không?', a: ['Có, tới khi có phản hồi', 'Không, hàm tạm dừng và main thread rảnh', 'Có, vì «@MainActor» giữ main thread suốt hàm'], c: 1, w: 'Chỉ những đoạn nằm giữa các «await» mới chạy trên main thread.' },
    { q: 'Với một view model, nên đặt «@MainActor» ở đâu?', a: ['Trên cả lớp', 'Chỉ trên hàm gán dữ liệu', 'Bọc «MainActor.run» quanh mỗi lệnh gán'], c: 0, w: 'Đặt ở lớp thì mọi thuộc tính và hàm đều được bảo vệ.' },
    { q: 'Code nền gọi «MainActor.run» để gán menu, rồi gọi «MainActor.run» lần nữa để tắt vòng xoay. Có lúc màn hình hiện cả menu lẫn vòng xoay. Sửa thế nào?', a: ['Thêm «Task.sleep» vào giữa hai lời gọi', 'Bọc mỗi lời gọi trong một «Task { }»', 'Gom hai lệnh gán vào một hàm «@MainActor»'], c: 2, w: 'Mỗi lời gọi là một lượt riêng nên màn hình có thể vẽ xen vào giữa. Gom lại thì hai thay đổi hiện ra cùng lúc. Còn tách ra hai Task thì tới thứ tự cũng không chắc.' }]
},
{
  id: 'sendable', name: 'Sendable', sum: 'Giá trị nào gửi được từ task này sang task khác, và làm gì khi không gửi được.',
  steps: [
    { t: 'Kiểu nào gửi được sang task khác', s: 'Sendable', g: 'k', d: [`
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
    { t: 'Gửi một object rồi không dùng lại nữa', s: 'sending', g: 'c', d: [`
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
    { t: 'Khoá dữ liệu bằng Mutex, không cần await', s: 'Mutex', g: 'm', d: [`
Khi cần một class dùng được từ mọi nơi **mà không «await»**, bạn dùng «Mutex» của thư viện «Synchronization» (iOS 18, macOS 15 trở lên).`, swift({ go: 'let counter = HitCounter()\nawait withTaskGroup(of: Void.self) { group in\n    for _ in 0..<100 { group.addTask { counter.add() } }\n}\nprint(counter.total)', alt: 'Phải ghi «nonisolated final class». Nếu không, lớp này tự thuộc MainActor và nơi khác gọi vào phải «await».' })`
import Synchronization

final class HitCounter: Sendable {
    private let hits = Mutex(0)

    func add() { hits.withLock { $0 += 1 } }
    var total: Int { hits.withLock { $0 } }
}`, `
<div class="wrap"><table class="stack"><thead><tr><th>Điểm so sánh</th><th>Actor</th><th>Mutex</th></tr></thead><tbody><tr><td>Gọi từ code đồng bộ</td><td>Không</td><td>Được</td></tr><tr><td>Khi phải chờ</td><td>Tạm dừng task</td><td>Chặn thread, nên phải rất ngắn</td></tr><tr><td>Có «await» bên trong</td><td>Được</td><td>Không</td></tr><tr><td>Hợp với</td><td>Tài nguyên có hành vi async</td><td>Bộ đếm, cache nhỏ, cờ</td></tr></tbody></table></div>

- Chỉ có đúng một con số hay một cờ thì «Atomic» trong cùng thư viện còn gọn hơn, ví dụ «hits.add(1, ordering: .relaxed)».
- iOS 16 và 17 chưa có «Mutex». Ở đó bạn dùng «OSAllocatedUnfairLock» của module «os», cách viết gần như y hệt.

! Bên trong «withLock» chỉ nên đọc ghi vài biến. Đừng làm việc lâu, cũng đừng gọi lại chính «Mutex» đó, vì khoá chồng lên khoá thì app treo hoặc dừng ngay.`] },
    { t: 'Ba cách tắt kiểm tra khi biết chắc mình đúng', s: 'Tắt kiểm tra', g: 'm', d: [`
Có khi code an toàn thật mà trình biên dịch không chứng minh nổi, chẳng hạn một class đã tự khoá bằng «NSLock». Lúc đó bạn thêm một từ khoá để Swift thôi kiểm tra riêng phần ấy:`, swift({ go: 'let counter = OldCounter()\nawait withTaskGroup(of: Void.self) { group in\n    for _ in 0..<100 { group.addTask { counter.add() } }\n}\nprint(counter.total)', run: '100', alt: 'Phải ghi «nonisolated final class», như «HitCounter» ở bước trước.' })`
// 1. Class tự khoá lấy, như khi còn hỗ trợ iOS 15
final class OldCounter: @unchecked Sendable {
    private let lock = NSLock()
    private var hits = 0   // chỉ chạm vào khi đã khoá

    func add() { lock.withLock { hits += 1 } }
    var total: Int { lock.withLock { hits } }
}

// 2. Biến gán đúng một lần lúc mở app,
//    trước khi có task nào đọc
nonisolated(unsafe) var apiKey = ""`, `
Cách thứ ba là «@preconcurrency import», dành cho thư viện cũ chưa khai báo Sendable. Lỗi do kiểu của thư viện đó gây ra sẽ chỉ còn là cảnh báo.

! Những từ khoá này **tắt kiểm tra** chứ không làm code an toàn hơn. Bạn luôn ghi chú vì sao nó đúng, và đừng dùng chỉ để hết báo lỗi.

Thường thì vẫn còn một cách đúng luật, nên bạn thử những cách này trước:

- Object chỉ trao tay một lần thì dùng «sending» (bước 2).
- «static var» dùng chung thì đổi thành «static let», hoặc ghi «@MainActor».
- «weak var delegate» làm cả class không Sendable được. Từ Swift 6.3, bạn đổi thành «weak let» là xong.`] }],
  quiz: [
    { q: 'Vì sao struct có «var» vẫn «Sendable» được?', a: ['Vì mỗi bên nhận một bản sao', 'Vì struct luôn bất biến', 'Vì Swift tự thêm lock'], c: 0, w: 'Kiểu giá trị không chia sẻ vùng nhớ, miễn là thành phần bên trong cũng «Sendable».' },
    { q: 'Bạn cần một bộ đếm đọc được từ hàm đồng bộ, ở nhiều thread. Nên chọn gì?', a: ['actor', '«Mutex» trong «final class»', '«@unchecked Sendable» và «var» thường'], c: 1, w: 'Actor buộc nơi gọi phải «await». Còn «@unchecked Sendable» với «var» thường thì chỉ giấu data race đi.' },
    { q: 'Đồng nghiệp thêm «@unchecked Sendable» vào một class có «var total» để hết báo lỗi. Tuần sau, tổng tiền thỉnh thoảng bị sai. Vì sao?', a: ['«@unchecked» chỉ tắt kiểm tra, data race vẫn còn', '«@unchecked» làm class bị sao chép mỗi khi gửi đi', '«@unchecked» không còn tác dụng từ Swift 6 trở đi'], c: 0, w: '«@unchecked Sendable» nghĩa là bạn tự nhận đã lo phần khoá. Chưa khoá thì phải thêm «Mutex» hoặc «NSLock».' },
    { q: 'Bên trong «withLock» của một «Mutex» có đoạn đọc file lớn. Tám task cùng gọi thì sao?', a: ['Bảy task tạm dừng và trả lại thread như với actor', 'Bảy task đứng chờ mà vẫn giữ lấy thread', '«Mutex» chia file thành tám phần cho tám thread'], c: 1, w: 'Chờ «Mutex» là chặn thread, nên cả pool có thể kẹt. Bạn đọc file ở ngoài trước, rồi chỉ vào «withLock» để cất kết quả.' }]
},
{
  id: 'isolation', name: 'Isolation và nơi chạy của code', sum: 'Đọc khai báo để biết code chạy ở đâu, và đưa việc nặng ra khỏi main thread.',
  steps: [
    { t: 'Đọc khai báo để biết hàm chạy ở đâu', s: 'Chạy ở đâu', g: 'k', d: [`
Với mỗi đoạn code, bạn hãy hỏi xem **nó thuộc vùng cô lập nào**. Câu trả lời nằm ở khai báo, đọc được mà không cần chạy.

<div class="wrap"><table class="stack"><thead><tr><th>Khai báo</th><th>Chạy ở</th></tr></thead><tbody><tr><td>«@MainActor func»</td><td>Main thread</td></tr><tr><td>Hàm trong «actor»</td><td>Actor đó</td></tr><tr><td>«nonisolated func» (đồng bộ)</td><td>Ngay tại nơi gọi</td></tr><tr><td>«nonisolated(nonsending) func … async»</td><td>Ở lại actor của nơi gọi</td></tr><tr><td>«@concurrent func … async»</td><td>Luôn trên thread pool</td></tr></tbody></table></div>

Dễ nhầm nhất là «nonisolated func … async» không ghi gì thêm. Theo mặc định cũ, nó luôn rời sang thread pool. Còn khi bật cờ «NonisolatedNonsendingByDefault» (SE-0461), nó ở lại nơi gọi.

Swift đổi như vậy vì mặc định cũ khiến một hàm async bình thường của class cũng gây lỗi “gửi giá trị không Sendable”, dù bạn chẳng định chạy song song gì cả.

Trong khai báo của thư viện chuẩn, như «withTaskGroup» hay «measure», bạn sẽ gặp tham số «isolation: isolated (any Actor)? = #isolation». Đó là cách viết có trước của cùng một ý, tức là hàm ở lại actor của nơi gọi.`],
      v: ['isolation', { title: 'f() chạy ở đâu?', hint: 'Chọn khai báo và nơi gọi, rồi bật tắt cờ để so sánh.' }] },
    { t: 'Hai thiết lập đổi nơi chạy của code', s: 'Thiết lập', g: 'c', d: [`
Xcode 26 có hai thiết lập **độc lập** với nhau, quyết định những gì xảy ra khi bạn **không ghi gì**:

- **Default Actor Isolation** (SE-0466): khi đặt «MainActor», mọi kiểu và hàm không ghi gì đều thuộc MainActor. Mặc định này hợp lý vì phần lớn code app vốn là code giao diện.
- **Approachable Concurrency** gộp năm cờ làm một. Ba cờ trong đó Swift 6 đã bật sẵn, nên với dự án Swift 6 nó chỉ thêm hai cờ là «NonisolatedNonsendingByDefault» ở bước trước và «InferIsolatedConformances» (chương 13).

Dự án **app** mới tạo từ Xcode 26 bật sẵn cả hai. Nhờ vậy app chạy trên một thread cho tới khi **bạn** nói khác.

~ Quán mới mở thì mặc định người đứng quầy làm hết, khỏi lo tranh nhau. Đông khách rồi mới giao bớt việc xuống bếp.

Hai thiết lập này nằm trong Build Settings của từng target. Dự án tập ở chương 0 đặt «nonisolated» và «No», nên cùng một đoạn code có thể chạy khác với app mới.`],
      v: ['settings', { title: 'Code này chạy ở đâu?', hint: 'Bạn đổi hai thiết lập và xem từng dòng chuyển sang chạy ở đâu.', rows: [
        { code: 'func f() async', from: 'Gọi từ MainActor', main: [0, 1, 1, 1] },
        { code: 'nonisolated func f() async', from: 'Gọi từ MainActor', main: [0, 1, 0, 1] },
        { code: '@concurrent func f() async', from: 'Gọi từ MainActor', main: [0, 0, 0, 0] },
        { code: 'func helper()', from: 'Gọi từ một hàm @concurrent', main: [0, 0, 1, 1] }], notes: [
        'Dự án tạo trước Xcode 26, và dự án tập của khoá này.',
        'Hợp với thư viện và server: không gắn với main thread, còn hàm async thì ở lại nơi gọi.',
        'Dễ nhầm nhất: thêm chữ «nonisolated» là hàm async rời hẳn main thread.',
        '**Dự án app mới từ Xcode 26.** Muốn rời main thread, phải ghi rõ «@concurrent».'] }] },
    { t: 'Đưa hàm nặng ra khỏi main thread', s: '@concurrent', g: 'm', d: [`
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
    { t: 'Chọn thiết lập cho từng loại dự án', s: 'Chọn thiết lập', g: 'm', d: [`
- Với **app**, bạn để «MainActor» và bật Approachable Concurrency, rồi ghi «@concurrent» lên vài hàm mà bạn đo thấy nặng.
- Với **thư viện, server, module xử lý dữ liệu**, bạn để «nonisolated» và vẫn bật Approachable Concurrency.

Trong app mới, kiểu dữ liệu thuần (model, «Codable») nên ghi «nonisolated struct». Nếu không, nó thuộc MainActor và bạn không giải mã JSON ngoài main thread được.

Với SwiftPM, bạn bật cho từng target. Package tạo bằng Swift 6.4 đã có sẵn dòng «ApproachableConcurrency». Các bản trước chưa biết tên này, nên ở đó bạn ghi từng cờ, như «NonisolatedNonsendingByDefault».`, swift({ raw: 1, skip: 'manifest', title: 'Package.swift (Swift 6.4)' })`
.target(
    name: "App",
    swiftSettings: [
        .defaultIsolation(MainActor.self),
        .enableUpcomingFeature("ApproachableConcurrency")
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
    { q: 'Theo mặc định cũ (chưa bật cờ), bạn gọi «nonisolated func parse() async» từ MainActor. Hàm «parse» chạy ở đâu?', a: ['Main thread', 'Thread pool chung', 'Tuỳ hàm có tính toán nặng hay không'], c: 1, w: 'Bật «NonisolatedNonsendingByDefault» thì câu trả lời đổi thành main thread.' },
    { q: 'Khi đã bật cờ mới, muốn giải mã JSON lớn ngoài main thread thì viết gì?', a: ['«nonisolated»', '«@concurrent»', '«Task { }»'], c: 1, w: '«@concurrent» luôn rời sang thread pool. Còn «nonisolated async» nay ở lại nơi gọi, và «Task { }» thừa hưởng MainActor.' },
    { q: 'Trong app mới, hàm «@concurrent» gọi hàm phụ «half()» không ghi gì. Trình biên dịch gợi ý thêm «await». Nên làm gì?', a: ['Thêm «await» như gợi ý', 'Ghi «nonisolated» ở «half()»', 'Bỏ «@concurrent» đi'], c: 1, w: 'Nếu thêm «await», «half()» vẫn chạy trên main thread, đúng điều bạn đang muốn tránh.' }]
},
{
  id: 'ke-thua', name: 'Protocol, class con, deinit', sum: 'Sửa lỗi khi lớp @MainActor khớp protocol, kế thừa lớp khác hoặc dọn dẹp trong deinit.',
  steps: [
    { t: 'Vì sao lớp @MainActor không khớp được protocol', s: 'Protocol', g: 'v', d: [`
Một protocol bình thường không nhắc gì tới vùng cô lập, nên **ở đâu cũng gọi được** hàm của nó. Trong khi đó lớp «@MainActor» chỉ cho gọi trên main thread. Hai điều này mâu thuẫn với nhau:`, swift({ min: 6.2, bad: 'crosses into main actor-isolated code', title: 'Lỗi ngay ở dòng khai báo', alt: 'Không báo lỗi. Khi Approachable Concurrency bật, Swift tự hiểu thành «@MainActor CustomStringConvertible», tức là cách 2 ở bước sau.' })`
@MainActor
final class Table: CustomStringConvertible {
    var guests = 2
    var description: String { "\(guests) khách" }
}`, `
«print(table)» gọi «description» ngay tại chỗ, ở bất kỳ thread nào, mà đúng lúc đó main thread có thể đang sửa «guests». Vì vậy trình biên dịch chặn từ dòng khai báo, dù bạn chưa gọi «print» lần nào.

Bạn hay gặp lỗi này nhất với «Equatable», «Hashable», «Comparable», «Codable» và các delegate cũ.

~ Protocol giống tấm biển “ở đâu hỏi tôi cũng trả lời”. Nhân viên đứng quầy chỉ trả lời được khi đang ở quầy, nên không đeo tấm biển ấy được.`] },
    { t: 'Bốn cách sửa lỗi khớp protocol', s: 'Bốn cách', g: 'm', d: [`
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
        { name: '@preconcurrency', code: 'class Table: @preconcurrency Named', main: 'ok', back: 'crash', n: 'Trình biên dịch cho qua, rồi Swift kiểm tra lúc chạy. Gọi từ thread nền là **dừng app ngay**.' },
        { name: '@MainActor protocol', code: '@MainActor protocol Named: Sendable', main: 'ok', back: 'hop', n: 'Ai cầm «Named» cũng biết nó thuộc MainActor, nên từ thread nền phải «await».' }] }] },
    { t: 'Protocol có hàm async thì kiểu nào cũng khớp', s: 'Hàm async', g: 'm', d: [`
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

~ Phiếu ghi “làm xong thì gọi tôi” đưa cho ai cũng được. Còn câu “trả lời ngay đi” thì chỉ người đang đứng cạnh mới đáp nổi.`] },
    { t: 'Protocol chỉ dành cho actor', s: 'Chỉ cho actor', g: 'm', d: [`
Vài actor trong app cùng cần một đoạn code giống nhau, như đếm số lượt, mà actor thì không kế thừa được. Bạn viết đoạn đó vào «extension» của một protocol, và ghi thêm «: Actor» để chỉ actor mới khớp được:`, swift({ run: '3', go: 'let drinks = Drinks()\nawait drinks.add(3)\nprint(await drinks.count)' })`
protocol Counting: Actor {
    var count: Int { get set }
}

extension Counting {
    func add(_ n: Int) { count += n }
}

actor Drinks: Counting { var count = 0 }`, `
- Nhờ «: Actor», Swift biết code trong «extension» đang chạy bên trong actor. Vì vậy «count += n» không cần «await», và không ai xen vào giữa được.
- Struct hay class mà khai báo khớp «Counting» thì bị báo lỗi ngay.
- Từ bên ngoài, gọi «add» vẫn phải «await» như với mọi hàm của actor.

Nếu những kiểu cần dùng chung code là lớp giao diện thì «@MainActor protocol» (cách 4 ở bước 2) cho kết quả tương tự.`] },
    { t: 'Lớp con chạy ở đâu là do lớp cha', s: 'Class con', g: 'c', d: [`
- Lớp con **thừa hưởng** vùng cô lập của lớp cha. «UIViewController» thuộc MainActor nên mọi màn hình kế thừa nó cũng vậy, bạn khỏi ghi lại.
- Lớp con không đổi sang actor khác được, vì nơi đang cầm lớp cha sẽ gọi nó từ sai actor.
- Lớp «@MainActor» thường tự là Sendable, nhưng nếu lớp cha không Sendable thì lớp con cũng không.
- Actor không có kế thừa. Muốn dùng chung code thì viết protocol như bước trước.

Trường hợp hay vướng là lớp cha **không ghi gì**, còn lớp con ghi «@MainActor». Hàm «override» phải gọi được từ mọi nơi như hàm của lớp cha, nên nó **không** thuộc MainActor:`, swift({ bad: "main actor-isolated property 'pages' can not be mutated from a nonisolated context", title: 'Hàm override phải gọi được từ mọi nơi' })`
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
    { t: 'Dọn dẹp trong deinit', s: 'deinit', g: 'v', d: [`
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
    { q: 'Lớp «@MainActor» cần nằm trong một «Set» mà code nền cũng dùng. Khớp «Hashable» thế nào?', a: ['Ghi «@MainActor» trước chữ «Hashable»', 'Ghi «nonisolated» ở «==» và «hash(into:)»', 'Ghi «@preconcurrency» trước chữ «Hashable»'], c: 1, w: 'Hai hàm đó chỉ được đọc thuộc tính «let». Code nền không ở MainActor, nên «@MainActor Hashable» bị chặn lúc biên dịch, còn «@preconcurrency Hashable» crash lúc chạy.' },
    { q: 'Lớp cha của thư viện cũ không ghi gì, lớp con ghi «@MainActor». Hàm override thuộc vùng nào?', a: ['MainActor, theo khai báo của lớp con', 'Không thuộc actor nào, theo lớp cha', 'Tuỳ thread đang gọi nó lúc chạy'], c: 1, w: 'Có thể ai đó đang cầm lớp cha và gọi từ bất kỳ đâu, nên hàm của lớp con cũng phải gọi được như vậy.' },
    { q: '«deinit» thường của một lớp «@MainActor» chạy ở đâu?', a: ['Luôn trên main thread, như mọi hàm của lớp', 'Luôn ở thread pool, để không làm chậm giao diện', 'Ở nơi buông tham chiếu cuối cùng'], c: 2, w: 'Muốn chắc chắn ở MainActor thì viết «isolated deinit».' },
    { q: 'Màn hình giữ một «any Kitchen». Bếp thật là actor, bếp giả để test là struct. Hàm trong protocol khai báo thế nào để cả hai cùng khớp?', a: ['«@MainActor func cook()»', '«nonisolated func cook()»', '«func cook() async»'], c: 2, w: 'Hàm async thì nơi gọi luôn phải «await», nên Swift có dịp chuyển sang actor trước khi chạy. Struct vẫn khớp được bằng một hàm thường.' }]
});
