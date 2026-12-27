part('Nền tảng',
{
  id: 'bat-dau', name: 'Trước khi bắt đầu', sum: 'Khoá này dạy gì, bạn cần biết gì trước, và chạy thử code ở đâu.',
  steps: [
    { t: 'Swift là gì và bạn sẽ học những gì', s: 'Swift là gì', g: 'k', d: [`
**Swift** là ngôn ngữ của Apple, dùng để viết app cho iPhone, Mac và cả phần mềm chạy trên server. Swift được thiết kế để **bắt lỗi ngay lúc biên dịch**, thay vì để lỗi lộ ra khi app đang chạy trên máy của khách. Vì thế nó khó tính ở nhiều điểm mà ngôn ngữ khác cho qua, và mỗi lần gặp một điểm như vậy, khoá học sẽ chỉ ra nó đang ngăn giúp bạn lỗi gì.

Học xong, bạn đọc được code Swift của người khác, tự viết được phần xử lý dữ liệu của một app, và hiểu trình biên dịch đang phàn nàn chuyện gì để sửa cho đúng. Khoá này không dạy vẽ giao diện, phần đó nằm ở khoá SwiftUI.

Năm khái niệm sau chiếm phần lớn thời gian của khoá, vì chúng làm Swift khác với những ngôn ngữ bạn đã biết:

- **Optional** là kiểu dành cho giá trị có thể không có. Swift bắt bạn tính tới trường hợp đó trước khi dùng.
- **Closure** là một đoạn code cất được vào biến, hoặc đưa cho một hàm khác để nó gọi giúp.
- **struct** là kiểu dữ liệu mà mỗi lần gán sang biến khác lại có thêm một bản sao riêng.
- **class** thì ngược lại, gán sang biến khác là hai biến cùng dùng chung một object.
- **protocol** là danh sách những gì một kiểu phải có, nhờ đó nhiều kiểu khác nhau được dùng theo cùng một cách.

~ Ví dụ trong khoá đều lấy từ một tiệm trà sữa: ly trà, phiếu công thức, thẻ thành viên, quầy pha chế. Bạn sẽ gặp lại tiệm này tới tận chương cuối.`] },
    { t: 'Bạn cần biết gì trước', s: 'Cần biết trước', g: 'q', d: [`
Khoá này viết cho người đã từng lập trình bằng **một ngôn ngữ bất kỳ**. Bạn chỉ cần quen với biến, điều kiện, vòng lặp và hàm, còn Swift hay làm app thì chưa biết gì cũng không sao.

Để biết mình đã sẵn sàng chưa, bạn thử trả lời bốn câu đi kèm bước này. Code viết bằng Swift nhưng ngôn ngữ nào cũng có những ý này. Nếu sai từ hai câu trở lên, bạn nên học một khoá lập trình nhập môn trước rồi quay lại.`],
      v: ['sorter', { title: 'Bạn đã sẵn sàng chưa?', ask: 'Chú thích ở dòng cuối đúng hay sai?', yes: 'Đúng', no: 'Sai', items: [
        { code: swift({ solo: 1, run: '3' })`
var cups = 1
cups = cups + 2
print(cups)      // in ra 3`, yes: true, why: '«cups» đang là 1, cộng 2 thành 3.' },
        { code: swift({ solo: 1, run: 'Còn trà' })`
let stock = 4
if stock > 0 {
    print("Còn trà")
} else {
    print("Hết trà")
}                // in ra Hết trà`, yes: false, why: '4 lớn hơn 0 nên chạy nhánh đầu, in ra “Còn trà”.' },
        { code: swift({ solo: 1, run: '6' })`
var total = 0
for n in [1, 2, 3] {
    total += n
}
print(total)     // in ra 6`, yes: true, why: 'Vòng lặp cộng lần lượt 1, 2 và 3.' },
        { code: swift({ solo: 1, run: '10' })`
func double(x: Int) -> Int {
    return x * 2
}
print(double(x: 5))   // in ra 25`, yes: false, why: 'Hàm nhân đôi số đưa vào, nên 5 thành 10.' }] }] },
    { t: 'Viết chương trình Swift đầu tiên', s: 'Chương trình đầu', g: 'c', d: [`
Swift là ngôn ngữ **biên dịch**. Công cụ «swiftc» đọc cả tệp, kiểm tra kiểu của từng dòng rồi mới tạo ra chương trình, nên chỉ cần một dòng sai là chưa có gì được chạy cả. Với Python hay JavaScript, gọi nhầm tên hàm hay cộng chữ với số thì phải tới lúc chương trình chạy qua dòng đó mới lộ ra, có khi là trên máy của khách.

~ Giống như nhân viên đọc hết tờ đơn trước khi pha. Thấy một món không có trong thực đơn, họ trả đơn lại ngay chứ không đợi pha được nửa ly mới nhận ra.

Bạn không cần viết dấu chấm phẩy, cũng không cần hàm «main». Code trong tệp «main.swift» chạy từ dòng đầu tới dòng cuối.

Trong ví dụ của bước này, «print» in ra một dòng, còn phần «\\(...)» nằm trong chuỗi sẽ được thay bằng giá trị bên trong ngoặc. «print» cũng nhận nhiều giá trị một lúc, chẳng hạn «print("Còn", 3, "ly")» in ra “Còn 3 ly”.

Phần đứng sau dấu «//» là **chú thích** dành cho người đọc, Swift bỏ qua nó. Chú thích dài nhiều dòng thì đặt giữa «/*» và «*/».`],
      v: ['trace', { title: 'Tính tiền một đơn', code: swift({ run: 'Trà olong: 70000đ' })`
let name = "Trà olong"
let price = 35_000
var quantity = 1
quantity += 1
print("\(name): \(price * quantity)đ")`, frames: [
        { l: [1], s: { name: 'Trà olong' }, n: '«let» đặt tên cho một giá trị không đổi.' },
        { l: [2], s: { name: 'Trà olong', price: 35000 }, n: 'Dấu gạch dưới chỉ giúp mắt dễ đọc số, Swift bỏ qua nó.' },
        { l: [3], s: { name: 'Trà olong', price: 35000, quantity: 1 }, n: '«var» đặt tên cho một giá trị đổi được.' },
        { l: [4], s: { name: 'Trà olong', price: 35000, quantity: 2 }, n: 'Thêm một ly.' },
        { l: [5], s: { name: 'Trà olong', price: 35000, quantity: 2 }, o: 'Trà olong: 70000đ', n: 'Swift tính phần trong ngoặc trước, rồi ghép kết quả vào chuỗi.' }] }] },
    { t: 'Tạo dự án để chạy thử code', s: 'Dự án tập', g: 'm', d: [`
Chỉ đọc thôi thì rất chóng quên, nên bạn hãy tạo sẵn một dự án để tập. Trong Xcode, chọn **File → New → Project → macOS → Command Line Tool**, rồi vào Build Settings đổi **Swift Language Version** thành **Swift 6**.

Dán đoạn dưới đây vào «main.swift» rồi chạy, nếu thấy đúng dòng chữ này là dự án đã sẵn sàng:`, swift({ title: 'Kiểm tra dự án tập', run: 'Xin chào Swift 6' })`
#if swift(>=6)
print("Xin chào Swift 6")
#else
print("Dự án đang ở chế độ Swift 5")
#endif`, `
Nếu không dùng Xcode, bạn mở Terminal và gõ «swiftc -swift-version 6 main.swift -o thu && ./thu». **Playground** của Xcode cũng tiện để thử vài dòng. Có điều kết quả ghi trong khoá là của dự án Command Line Tool, nên khi thấy khác, bạn hãy chạy lại trong dự án tập cho chắc.

Các đoạn code trong khoá có kèm một nút bấm và hai loại nhãn:

- Nút **Sao chép** lấy đoạn code kèm luôn những kiểu phụ mà nó cần, nên dán vào một tệp «main.swift» trống là chạy được.
- Nhãn **Cố ý sai** cho biết đoạn đó phải báo lỗi hoặc dừng giữa chừng, và phần lời sẽ giải thích vì sao.
- Nhãn **Trong app mới** cho biết đoạn đó khác đi thế nào khi bạn đặt nó vào dự án app tạo từ Xcode 26 trở lên, và đã đổi dự án đó sang Swift 6.`, book('aboutswift', 'About Swift', 'guidedtour', 'A Swift Tour')] }],
  quiz: []
},
{
  id: 'hang-bien', name: 'Hằng, biến và kiểu', sum: 'Khi nào dùng let, khi nào dùng var, và cách Swift tự biết kiểu của một giá trị.',
  steps: [
    { t: 'Khi nào dùng let, khi nào dùng var', s: 'let và var', g: 'k', d: [`
Nhiều lỗi khó tìm bắt đầu từ một giá trị bị sửa ở nơi bạn không ngờ tới. Swift giảm bớt chuyện này bằng cách bắt bạn nói ngay từ đầu là giá trị có được phép đổi hay không.

- «let» tạo ra một **hằng**, chỉ gán được một lần.
- «var» tạo ra một **biến**, gán lại bao nhiêu lần cũng được.

Bạn cứ viết «let» trước, tới khi thật sự phải sửa giá trị thì mới đổi sang «var». Người đọc code thấy «let» sẽ yên tâm rằng từ đó trở đi giá trị này giữ nguyên. Nếu bạn viết «var» mà chẳng sửa lần nào, trình biên dịch cũng sẽ nhắc bạn đổi lại thành «let».

~ Tên tiệm thì khắc lên biển gỗ, còn số ly đã bán thì viết trên bảng phấn để xoá đi viết lại.`, swift({ title: 'Gán lại cho let', bad: "cannot assign to value: 'shop' is a 'let' constant" })`
let shop = "Tiệm Mây"
shop = "Tiệm Nắng"`],
      v: ['trace', { title: 'Gán lại hằng và biến', at: 3, code: swift({ run: 'Tiệm Mây: 3 ly' })`
let shop = "Tiệm Mây"
var cups = 0
cups = 1
cups += 2
print("\(shop): \(cups) ly")`, frames: [
        { l: [1], s: { shop: 'Tiệm Mây' }, n: 'Gán xong là «shop» bị khoá luôn.' },
        { l: [2], s: { shop: 'Tiệm Mây', cups: 0 }, n: '«cups» bắt đầu từ 0.' },
        { l: [3], s: { shop: 'Tiệm Mây', cups: 1 }, n: 'Khi gán lại, bạn không viết «var» lần nữa.' },
        { l: [4], s: { shop: 'Tiệm Mây', cups: 3 }, n: '«+=» là cộng rồi gán.' },
        { l: [5], s: { shop: 'Tiệm Mây', cups: 3 }, o: 'Tiệm Mây: 3 ly', n: 'Hằng hay biến thì cũng đọc ra như nhau.' }] }] },
    { t: 'Swift tự suy ra kiểu', s: 'Suy ra kiểu', g: 'c', d: [`
Giá trị nào trong Swift cũng có một **kiểu**, được xác định lúc biên dịch và giữ nguyên từ đó. Phần lớn trường hợp bạn không phải viết kiểu ra, vì Swift nhìn vào giá trị ở vế phải là đoán được. Khả năng này gọi là **type inference**.

Bạn chỉ cần ghi kiểu khi Swift đoán khác ý mình, hoặc khi chưa có gì để đoán, chẳng hạn một mảng còn rỗng. Lúc đó kiểu được viết sau dấu hai chấm:`, swift({ run: '4.0' })`
let rating: Double = 4   // muốn Double, không phải Int
print(rating)`, `
! Swift tự đoán kiểu **không** có nghĩa là biến đổi kiểu được như trong JavaScript hay Python. Biến «var cups = 3» mãi mãi là «Int», bạn chỉ được miễn phần viết chữ «Int» ra mà thôi.

Vì vậy, gán một giá trị khác kiểu vào biến đã có sẽ bị báo lỗi:`, swift({ bad: "cannot assign value of type 'String' to type 'Int'" })`
var cups = 3
cups = "ba"`],
      v: ['tabs', { title: 'Swift đoán ra kiểu gì?', tabs: [
        { name: '3', s: { v: '3', t: 'Int' }, n: 'Số nguyên thì là «Int».' },
        { name: '3.0', s: { v: '3.0', t: 'Double' }, n: 'Số có phần thập phân là «Double», không phải «Float».' },
        { name: '"ba"', s: { v: '"ba"', t: 'String' }, n: 'Chữ trong nháy kép là «String», kể cả khi chỉ có một ký tự như «"a"».' },
        { name: 'true', s: { v: 'true', t: 'Bool' }, n: 'Chỉ có «true» và «false» là «Bool». Bạn không dùng số 1 thay cho «true» được.' }] }] },
    { t: 'Gộp vài giá trị vào một tuple', s: 'Tuple', g: 'k', d: [`
Một hàm chỉ trả về được **một** giá trị, trong khi có lúc bạn muốn trả về cả món rẻ nhất lẫn món đắt nhất. Tạo hẳn một kiểu mới chỉ để dùng một lần thì hơi thừa.

**Tuple** giải quyết đúng chuyện đó: nó gộp vài giá trị thành một, và mỗi phần có thể thuộc một kiểu khác nhau.`, swift({ run: 'Olong\n2\nOlong x2' })`
let order = (name: "Olong", quantity: 2)
print(order.name)
print(order.quantity)

let (drink, count) = order   // tách ra hai hằng
print("\(drink) x\(count)")`, `
Phần nào không dùng tới, bạn thay tên của nó bằng dấu gạch dưới, ví dụ «let (drink, _) = order».

! Tuple chỉ hợp để gộp tạm. Khi dữ liệu được dùng ở nhiều nơi, bạn nên tạo một kiểu riêng bằng «struct», sẽ học ở chương 12.`, book('thebasics', 'The Basics')] }],
  quiz: [
    { q: 'Tạo «let price = 35», rồi muốn tăng giá bằng «price += 5». Chuyện gì xảy ra?', a: ['Chạy bình thường', 'Lỗi biên dịch', 'Chạy tới đó thì crash'], c: 1, w: 'Swift phát hiện lỗi này ngay lúc biên dịch. Muốn tăng giá được thì phải khai báo bằng «var».' },
    { q: '«let x = 5.0» có kiểu gì?', a: ['Int', 'Float', 'Double'], c: 2, w: 'Khi bạn viết một số có phần thập phân mà không ghi kiểu, Swift chọn «Double».' },
    { q: 'Lý do chính để viết «let» trước là gì?', a: ['Người đọc biết chắc giá trị đó không đổi', 'Chương trình chạy nhanh hơn hẳn so với «var»', 'Biến tạo bằng «var» tốn thêm bộ nhớ'], c: 0, w: 'Càng ít giá trị thay đổi thì khi có lỗi, bạn càng ít nơi phải dò.' },
    { q: '«var cups = 3», dòng sau viết «cups = 2.5». Kết quả?', a: ['«cups» thành 2.5', '«cups» thành 2', 'Lỗi biên dịch'], c: 2, w: '«cups» đã là «Int» từ lúc khai báo. «var» cho bạn đổi **giá trị** chứ không cho đổi **kiểu**.' }]
},
{
  id: 'so', name: 'Số và toán tử', sum: 'Đổi qua lại giữa các kiểu số, phép chia lấy dư, khoảng giá trị, và chuyện gì xảy ra khi tràn số.',
  steps: [
    { t: 'Đổi kiểu để tính Int với Double', s: 'Đổi kiểu số', g: 'v', d: [`
Nhiều ngôn ngữ âm thầm đổi số nguyên thành số thập phân khi bạn nhân hai số khác kiểu. Swift không làm vậy, vì đổi ngầm rất dễ làm mất dữ liệu mà không ai hay.

Với những **số viết thẳng** trong code như 3 hay 2.5, Swift vẫn chọn kiểu giúp bạn. Nhưng một khi giá trị đã nằm trong **biến**, kiểu của nó là cố định, và muốn đổi thì bạn phải tự viết ra. Người đọc nhờ thế thấy ngay chỗ nào có thể mất phần lẻ.`, swift({ bad: "binary operator '*' cannot be applied to operands of type 'Int' and 'Double'" })`
let price = 35_000
let rate = 0.9
print(price * rate)`, swift({ title: 'Đổi rõ ràng', run: '31500.0\n31500' })`
let price = 35_000
let rate = 0.9
let total = Double(price) * rate
print(total)
print(Int(total))   // bỏ phần thập phân`, `
! «Int(3.9)» cho ra 3, vì phần thập phân bị cắt bỏ chứ không được làm tròn. Muốn làm tròn, bạn dùng «3.9.rounded()».

! Đừng dùng «Double» để giữ tiền. Máy không lưu được chính xác những số như 0.1, nên «0.1 + 0.2» ra tới «0.30000000000000004». Hãy dùng số nguyên (đồng, xu) như trong khoá này, hoặc kiểu «Decimal».`],
      v: ['sorter', { title: 'Biên dịch được không?', ask: 'Đoạn này biên dịch được không?', yes: 'Được', no: 'Lỗi', items: [
        { code: swift({ solo: 1, run: '7.5' })`
print(3 * 2.5)`, yes: true, why: 'Số viết thẳng chưa có kiểu cố định, nên Swift hiểu luôn «3» là «Double».' },
        { code: swift({ solo: 1, bad: 'cannot be applied' })`
let cups = 3
print(cups * 2.5)`, yes: false, why: '«cups» đã là «Int» rồi, nên phải viết «Double(cups) * 2.5».' },
        { code: swift({ solo: 1, run: '2' })`
print(Int(2.99))`, yes: true, why: 'Đoạn này chạy được và in ra 2, vì phần thập phân bị cắt bỏ.' }] }] },
    { t: 'Toán tử hay dùng', s: 'Toán tử', g: 't', d: [`
Phần lớn toán tử giống hệt các ngôn ngữ khác, bạn chỉ cần lưu ý vài điểm sau:

- «/» giữa hai «Int» cho ra «Int», phần dư bị bỏ đi.
- «%» lấy phần dư, và kết quả mang dấu của số bị chia.
- Swift không có «++» và «--», bạn viết «+= 1».
- Phép gán «=» không trả về giá trị, nên lỡ viết «if x = 5» là bị báo lỗi ngay.
- Phép ba ngôi «a ? b : c» và các phép «&&», «||», «!» vẫn hoạt động như bạn đã quen.

Phép chia số nguyên là điểm gây lỗi nhiều nhất. Giả sử bạn tính phần trăm bằng «done / total * 100» với hai số «Int»: ngay ở bước đầu, «3 / 10» đã ra 0, nên thanh tiến độ cứ nằm im ở 0 cho tới tận lúc xong. Bạn chỉ cần nhân trước rồi mới chia, tức là «done * 100 / total».`],
      v: ['tabs', { title: 'Đoán trước kết quả', tabs: [
        { name: '7 / 2', s: { e: '7 / 2', r: '3' }, n: 'Cả hai vế đều là «Int» nên phần dư bị bỏ.' },
        { name: '7.0 / 2', s: { e: '7.0 / 2', r: '3.5' }, n: 'Có một vế là «Double», nên số 2 viết thẳng cũng được hiểu là «Double».' },
        { name: '7 % 2', s: { e: '7 % 2', r: '1' }, n: '7 chia 2 dư 1. Phép này hay dùng để kiểm tra chẵn lẻ.' },
        { name: '-7 % 2', s: { e: '-7 % 2', r: '-1' }, n: 'Kết quả mang dấu của số bị chia. Cùng phép tính này, Python cho ra 1 còn Swift cho ra -1.' }] }] },
    { t: 'Viết một khoảng giá trị bằng ... và ..<', s: 'Khoảng giá trị', g: 'k', d: [`
Tiệm tặng thạch cho đơn từ 50 nghìn tới dưới 100 nghìn. Viết bằng hai phép so sánh «total >= 50 && total < 100» cũng được, nhưng rất dễ nhầm «<» với «<=». Swift có toán tử để viết cả khoảng đó thành **một** giá trị:`, swift({ run: 'true\nfalse' })`
let gift = 50..<100
print(gift.contains(75))
print(gift.contains(100))`, `
Có hai toán tử, và chúng khác nhau ở con số cuối:

- «1...5» lấy cả số 5, nên gồm 1, 2, 3, 4, 5.
- «0..<5» dừng ngay trước số 5, nên gồm 0, 1, 2, 3, 4. Dạng này hợp với mảng, vì vị trí trong mảng được đánh số từ 0.

Bạn cũng bỏ trống được một đầu. «100...» là từ 100 trở lên, còn «..<50» là mọi số nhỏ hơn 50.

Khoảng giá trị sẽ còn quay lại nhiều lần, khi bạn cắt một đoạn mảng ở chương 5, lặp ở chương 6 và so khớp ở chương 7.

! Số đầu không được lớn hơn số cuối. Viết «5...1» vẫn biên dịch được, nhưng chạy tới đó là crash. Muốn đếm ngược thì bạn viết «(1...5).reversed()».`],
      v: ['tabs', { title: 'Những số nào nằm trong khoảng?', tabs: [
        { name: '1...5', s: { e: '1...5', in: [1, 2, 3, 4, 5] }, n: 'Cả số đầu lẫn số cuối đều được tính.' },
        { name: '1..<5', s: { e: '1..<5', in: [1, 2, 3, 4] }, n: 'Dấu «<» cho biết khoảng dừng ngay trước số 5.' },
        { name: '4...', s: { e: '4...', in: [4, 5, 6, 7] }, n: 'Từ 4 trở lên và không có điểm dừng. Hình chỉ vẽ tới số 7.' },
        { name: '..<3', s: { e: '..<3', in: [0, 1, 2] }, n: 'Mọi số nhỏ hơn 3, kể cả số âm. Hình chỉ vẽ từ số 0.' }] }] },
    { t: 'Tràn số thì chương trình dừng', s: 'Tràn số', g: 'v', d: [`
«Int» chứa được số lớn tới khoảng 9 tỉ tỉ nên hiếm khi tràn. Những kiểu nhỏ hơn như «UInt8» thì chỉ lên tới 255. Khi một phép tính vượt quá giới hạn đó, Swift **dừng chương trình** chứ không cho ra một số vô lý.

Nghe hơi đáng sợ, nhưng dừng lại vẫn tốt hơn. Chương trình dừng thì bạn biết ngay là có lỗi, còn nếu một số tiền âm được lặng lẽ lưu xuống, có khi mấy tháng sau mới có người phát hiện, và lúc đó chẳng ai nhớ nó từ đâu ra.

Muốn biết một kiểu chứa được tới đâu, bạn hỏi thẳng nó bằng «UInt8.min» và «UInt8.max». Khi dữ liệu từ bên ngoài có thể vượt quá giới hạn, hãy tính bằng kiểu lớn hơn, thường «Int» là đủ.

Cũng có vài trường hợp bạn thật sự muốn số quay vòng về đầu, ví dụ khi viết thuật toán mã hoá. Khi đó bạn dùng những toán tử có dấu «&» như «&+», «&-», «&*».`, book('basicoperators', 'Basic Operators', 'advancedoperators', 'Overflow Operators')],
      v: ['trace', { title: 'Bộ đếm một byte', code: swift({ crash: 'Program crashed' })`
var counter: UInt8 = 254
counter += 1
print(counter)
print(counter &+ 1)
counter += 1
print("Không bao giờ tới đây")`, frames: [
        { l: [1], s: { v: 254 }, n: '«UInt8» là số nguyên không âm dài 8 bit, chứa được từ 0 tới 255.' },
        { l: [2, 3], s: { v: 255, add: '+ 1' }, o: '255', n: 'Đúng giá trị lớn nhất.' },
        { l: [4], s: { v: 255, add: '&+ 1', wrap: 1 }, o: '0', n: '«&+» cố ý cho quay vòng nên kết quả là 0. Bản thân «counter» vẫn là 255.' },
        { l: [5], s: { v: 255, add: '+ 1', bad: 1 }, n: 'Còn dấu «+» bình thường thì **crash** ngay tại đây, vẫn tốt hơn là tính sai tiền.' }] }] }],
  quiz: [
    { q: '«let a = 10, b = 4». «a / b» bằng mấy?', a: ['2.5', '2', '3'], c: 1, w: 'Hai «Int» chia cho nhau thì kết quả cũng là «Int», phần dư bị bỏ đi.' },
    { q: 'Có «cups: Int» và «price: Double». Viết thế nào để nhân?', a: ['cups * price', 'Double(cups) * price', '(Double) cups * price'], c: 1, w: 'Muốn đổi kiểu, bạn gọi tên kiểu mới như gọi một hàm.' },
    { q: '«0..<3» gồm những số nào?', a: ['0, 1, 2', '0, 1, 2, 3', '1, 2'], c: 0, w: 'Dấu «<» cho biết số cuối không được tính vào.' },
    { q: '«let done = 3, total = 10» (đều là «Int»). «done / total * 100» bằng mấy?', a: ['30', '0', '0.3'], c: 1, w: '«3 / 10» là phép chia số nguyên nên ra 0, và 0 nhân 100 vẫn là 0. Bạn đổi thành «done * 100 / total» thì ra 30.' }]
},
{
  id: 'chuoi', name: 'Chuỗi và ký tự', sum: 'Ghép, tách, thay và tìm chữ trong chuỗi, và lý do Swift không cho viết s[0].',
  steps: [
    { t: 'Ghép giá trị vào chuỗi', s: 'Ghép chuỗi', g: 'm', d: [`
Cách ghép chuỗi hay dùng nhất là đặt giá trị vào trong «\\(...)», gọi là **string interpolation**. Trong ngoặc bạn viết được cả một phép tính.

Dấu «+» thì chỉ nối được «String» với «String». Swift vẫn giữ nguyên tắc không đổi kiểu ngầm mà bạn gặp ở chương trước, nên «"Hết " + 70000» là lỗi biên dịch, trong khi «\\(...)» nhận mọi kiểu.`, swift({ run: 'Olong size L\nHết 70000đ\nOlong!' })`
let name = "Olong"
var label = name + " size L"
print(label)
print("Hết \(35_000 * 2)đ")

label = name
label.append("!")
print(label)`] },
    { t: 'Viết chuỗi nhiều dòng và ký tự đặc biệt', s: 'Nhiều dòng, ký tự lạ', g: 'm', d: [`
Hoá đơn thường có nhiều dòng. Nếu dồn cả vào một chuỗi bình thường, bạn phải tự chèn ký tự xuống dòng, và nhìn code rất khó hình dung tờ hoá đơn ra sao. Đặt chuỗi trong ba dấu nháy kép thì bạn gõ thế nào, chuỗi ra đúng như vậy:`, swift({ run: 'Tiệm Mây\n  Olong x2' })`
let bill = """
    Tiệm Mây
      Olong x2
    """
print(bill)`, `
Swift bỏ phần thụt vào ở đầu mỗi dòng, tính theo vị trí của ba dấu nháy đóng. Nhờ vậy đoạn chữ vẫn thẳng hàng với code xung quanh mà không bị thừa khoảng trắng.

Có những ký tự không gõ thẳng vào chuỗi được, nên bạn viết chúng bằng một dấu gạch chéo ngược:

- «\\n» là xuống dòng, còn «\\t» là một khoảng tab.
- «\\"» là dấu nháy kép nằm bên trong chuỗi, và «\\\\» là chính dấu gạch chéo ngược.
- «\\u{1F9CB}» là ký tự có mã Unicode ghi trong ngoặc.

Chuỗi nào có quá nhiều dấu nháy, như một đoạn JSON, thì bạn đặt dấu «#» ở hai đầu. Khi đó dấu nháy và gạch chéo bên trong chỉ còn là chữ bình thường:`, swift({ run: '{"name": "Olong", "price": 35}' })`
let json = #"{"name": "Olong", "price": 35}"#
print(json)`],
      v: ['tabs', { title: 'Bạn gõ và chuỗi nhận được', tabs: [
        { name: '\\n', s: { v: '"Olong\\nĐào"', r: ['Olong', 'Đào'] }, n: 'Hai chữ cái «\\n» trong code trở thành **một** ký tự xuống dòng trong chuỗi.' },
        { name: '\\"', s: { v: '"Ly \\"to\\""', r: ['Ly "to"'] }, n: 'Không có dấu gạch chéo thì dấu nháy thứ hai đã kết thúc chuỗi mất rồi.' },
        { name: '\\u{…}', s: { v: '"\\u{1F9CB}"', r: ['🧋'] }, n: 'Cách này hữu ích với những ký tự khó gõ hoặc không nhìn thấy được. Emoji thì bạn dán thẳng vào chuỗi cũng được.' },
        { name: '#"…"#', s: { v: '#"a\\nb"#', r: ['a\\nb'] }, n: 'Có dấu «#» thì «\\n» chỉ là hai chữ bình thường. Muốn chèn giá trị vào chuỗi loại này, bạn viết «\\#(...)».' }] }] },
    { t: 'Swift đếm ký tự theo mắt người nhìn', s: 'Đếm ký tự', g: 'c', d: [`
Trong máy, chữ “à” tốn hai byte, còn một emoji gia đình tốn tới 18 byte. Người dùng thì không quan tâm, họ chỉ thấy đó là **một** chữ. Swift đếm theo cách của người dùng. Một «String» là một dãy «Character», và mỗi «Character» là đúng một chữ mà mắt nhìn thấy.

Vì vậy «count» luôn cho ra con số bạn mong đợi, kể cả với tiếng Việt và emoji:`, swift({ run: '3\n4\ntrue' })`
let word = "Trà"
print(word.count)
print(word.utf8.count)
print(word.contains("à"))`, `
Nếu cần từng ký tự một, bạn dùng «for ch in word» hoặc đổi cả chuỗi thành mảng bằng «Array(word)».

Tiếng Việt còn được lợi thêm một điều. Chữ “à” có hai cách lưu trong máy, một cách dùng một mã duy nhất, cách kia dùng chữ “a” kèm một dấu huyền rời. Dữ liệu gom từ nhiều nguồn có thể lẫn cả hai. Swift coi hai cách là một, nên so sánh bằng «==» vẫn ra «true», còn JavaScript và Python thì báo là khác nhau.

Hỏi độ dài của «"👨‍👩‍👧"» thì JavaScript trả lời 8, Python trả lời 5, còn Swift trả lời 1. Bù lại, Swift phải đi từ đầu tới cuối chuỗi mới đếm xong. Vì thế khi chỉ muốn biết chuỗi có rỗng hay không, bạn nên dùng «isEmpty» thay vì so «count» với 0.`],
      v: ['tabs', { title: 'Số chữ và số byte', tabs: [
        { name: 'Tra', s: { v: 'Tra', n: 3, b: 3 }, n: 'Chữ không dấu thì mỗi chữ tốn một byte.' },
        { name: 'Trà', s: { v: 'Trà', n: 3, b: 4 }, n: 'Chữ «à» tốn 2 byte, nhưng vẫn là một ký tự.' },
        { name: '🧋', s: { v: '🧋', n: 1, b: 4 }, n: 'Một emoji, 4 byte.' },
        { name: '👨‍👩‍👧', s: { v: '👨‍👩‍👧', n: 1, b: 18 }, n: 'Emoji này gồm ba người ghép lại bằng một ký tự nối vô hình. Nó dài 18 byte nhưng vẫn đếm là 1.' }] }] },
    { t: 'Lấy một ký tự bằng String.Index', s: 'String.Index', g: 'c', d: [`
Mỗi ký tự chiếm một số byte khác nhau, nên máy không tính ngay được ký tự thứ năm nằm ở đâu mà phải đi qua bốn ký tự đứng trước. Swift muốn bạn thấy rõ việc này tốn công, nên nó không cho viết số vào ngoặc vuông mà bắt bạn đi lấy một **String.Index**.

~ Nếu mọi chiếc ly trên kệ đều cùng cỡ, bạn đo một cái là biết ly thứ năm đứng ở đâu. Kệ lẫn lộn ly to ly nhỏ thì bạn chỉ còn cách đếm từ đầu.

Khi cắt một phần chuỗi, bạn nhận được một «Substring» dùng chung bộ nhớ với chuỗi gốc. Muốn giữ phần đó lâu dài, bạn nên đổi nó thành «String(...)».

! Nếu chỉ cần phần đầu hay phần cuối thì bạn không phải đụng tới index. Swift đã có sẵn «name.first», «name.prefix(3)», «name.suffix(2)» và «name.dropFirst()».`],
      v: ['trace', { title: 'Đi tới ký tự thứ hai', code: swift({ run: 'O\nl\nlong' })`
let name = "Olong"
let start = name.startIndex
print(name[start])
let second = name.index(after: start)
print(name[second])
let rest = String(name[second...])
print(rest)`, frames: [
        { l: [1], s: {}, n: 'Năm ký tự.' },
        { l: [2, 3], s: { i: 0, got: 'O' }, o: 'O', n: '«startIndex» trỏ vào ký tự đầu.' },
        { l: [4, 5], s: { i: 1, got: 'l' }, o: 'l', n: '«index(after:)» đi tới một bước. Muốn đi nhiều bước thì có «index(_:offsetBy:)».' },
        { l: [6, 7], s: { from: 0, got: 'long' }, o: 'long', n: '«second...» là khoảng giá trị bỏ trống đầu cuối, nghĩa là lấy từ đó tới hết chuỗi.' }] }] },
    { t: 'Tách, nối và thay chữ trong chuỗi', s: 'Tách, nối, thay', g: 'm', d: [`
Phần lớn việc với chuỗi trong một app là nhận vào một dòng chữ rồi tách, dọn, thay cho ra dữ liệu dùng được. Swift có sẵn hàm cho từng việc đó, nên bạn gần như không phải tự duyệt từng ký tự:`,
      `<div>${table('Bạn muốn|Viết', [
        ['Tách chuỗi thành mảng', '«s.split(separator: ", ")»'],
        ['Nối mảng chuỗi thành một chuỗi', '«names.joined(separator: " + ")»'],
        ['Thay mọi chữ này bằng chữ kia', '«s.replacing("đá", with: "nóng")»'],
        ['Xem có chứa, bắt đầu, kết thúc bằng gì', '«s.contains("rà")», «s.hasPrefix("T")», «s.hasSuffix("a")»'],
        ['Đổi thành chữ hoa, chữ thường', '«s.uppercased()», «s.lowercased()»'],
        ['Bỏ khoảng trắng thừa ở hai đầu', '«s.trimmingCharacters(in: .whitespaces)»']])}</div>`, `
Những hàm này đều trả về một chuỗi **mới**, còn chuỗi gốc vẫn y nguyên. Riêng dòng cuối trong bảng cần thêm «import Foundation» ở đầu tệp. Foundation là thư viện của Apple đi kèm Swift, có sẵn ngày tháng, JSON, tệp và mạng.

! «split» bỏ luôn những phần rỗng, nên «"a,,b"» chỉ tách ra hai phần. Khi dữ liệu có cột để trống, bạn thêm «omittingEmptySubsequences: false» để giữ đủ ba phần.`],
      v: ['trace', { title: 'Xử lý một dòng đơn', code: swift({ run: '3 Olong\nOlong + Đào + Dâu\nOlong, Đào, Vải' })`
let text = "Olong, Đào, Dâu"
let names = text.split(separator: ", ")
print(names.count, names[0])
print(names.joined(separator: " + "))
print(text.replacing("Dâu", with: "Vải"))`, frames: [
        { l: [1], s: { text: 'Olong, Đào, Dâu' }, n: 'Một dòng chữ, chưa phải danh sách món.' },
        { l: [2], s: { text: 'Olong, Đào, Dâu', names: ['Olong', 'Đào', 'Dâu'] }, n: '«split» cắt ở mỗi chỗ có dấu phẩy và dấu cách. Mỗi phần là một «Substring» như ở bước trước.' },
        { l: [3], s: { text: 'Olong, Đào, Dâu', names: ['Olong', 'Đào', 'Dâu'], r: '3 Olong' }, o: '3 Olong', n: 'Bây giờ bạn đếm được món và lấy từng món ra.' },
        { l: [4], s: { text: 'Olong, Đào, Dâu', names: ['Olong', 'Đào', 'Dâu'], r: 'Olong + Đào + Dâu' }, o: 'Olong + Đào + Dâu', n: '«joined» làm việc ngược lại, nối các phần bằng chuỗi bạn đưa vào.' },
        { l: [5], s: { text: 'Olong, Đào, Dâu', names: ['Olong', 'Đào', 'Dâu'], r: 'Olong, Đào, Vải' }, o: 'Olong, Đào, Vải', n: '«replacing» trả về chuỗi mới. «text» vẫn còn chữ “Dâu” như lúc đầu.' }] }] },
    { t: 'Tìm chữ theo mẫu với Regex', s: 'Regex', g: 'm', d: [`
Bạn cần lấy mọi mức giá trong một tin nhắn, mà giá nào thì không biết trước, chỉ biết nó gồm vài chữ số rồi tới chữ “k”. Những hàm ở bước trước đều cần bạn đưa đúng chuỗi phải tìm, nên không giúp được. Lúc này bạn dùng **regex**, tức là mô tả **hình dạng** của đoạn chữ, viết giữa hai dấu gạch chéo:`, swift({ run: 'Olong 2 90\nĐào 1 40\nOlong x2 ?, Đào x1 ?' })`
let text = "Olong x2 90k, Đào x1 40k"
for m in text.matches(of: /(\w+) x(\d+) (\d+)k/) {
    print(m.1, m.2, m.3)
}
print(text.replacing(/\d+k/, with: "?"))`, `
Các ký hiệu trong mẫu có nghĩa như sau:

- «\\d» khớp với một chữ số, còn «\\w» khớp với một chữ cái hoặc chữ số, kể cả chữ có dấu.
- «+» là lặp lại một hay nhiều lần, «{3}» là đúng ba lần.
- Cặp ngoặc tròn đánh dấu phần bạn muốn lấy riêng ra.

Mỗi kết quả là một tuple. «m.0» là cả đoạn khớp được, còn «m.1», «m.2», «m.3» là phần trong ba cặp ngoặc, tính từ trái sang.

Regex trong Swift được kiểm tra ngay lúc biên dịch. Quên một dấu ngoặc là bạn thấy lỗi liền, không phải đợi chạy:`, swift({ bad: 'cannot parse regular expression' })`
let price = /(\d+k/`, `
! Ở chế độ Swift 5, dự án cũ có thể chưa bật cách viết «/.../», và bạn gặp một lỗi khó hiểu như “'/' is not a prefix unary operator”. Khi đó hãy viết «#/.../#», cách này ở chế độ nào cũng chạy.`, book('stringsandcharacters', 'Strings and Characters')],
      v: ['tabs', { title: 'Mẫu nào khớp phần nào?', tabs: [
        { name: '\\d+k', s: { p: '/\\d+k/', m: [2, 5] }, n: 'Một hay nhiều chữ số rồi tới chữ «k», nên chỉ lấy hai mức giá.' },
        { name: 'x\\d+', s: { p: '/x\\d+/', m: [1, 4] }, n: 'Chữ «x» rồi tới số, tức là số lượng của từng món.' },
        { name: '\\d+', s: { p: '/\\d+/', m: [1, 2, 4, 5] }, n: 'Mẫu này rộng quá. Nó khớp với mọi con số, cả số lượng lẫn giá tiền.' },
        { name: 'Olong', s: { p: '/Olong/', m: [0] }, n: 'Chữ bình thường trong mẫu thì khớp với đúng chữ đó. Trường hợp này dùng «contains("Olong")» còn gọn hơn.' }] }] }],
  quiz: [
    { q: '«"Đá".count» bằng mấy?', a: ['2', '4', 'Tuỳ máy'], c: 0, w: '«count» đếm số chữ mà mắt nhìn thấy, không đếm số byte.' },
    { q: 'Cách nào ghép số vào chuỗi?', a: ['"Có " + 3 + " ly"', '"Có \\(3) ly"', '"Có $3 ly"'], c: 1, w: 'Dấu «+» không cộng được chuỗi với số nên viết như vậy là lỗi biên dịch. Còn «$3» thì Swift in ra y nguyên.' },
    { q: 'Vì sao «name[0]» bị báo lỗi?', a: ['Vì ký tự dài ngắn khác nhau nên không nhảy thẳng tới được', 'Vì vị trí trong chuỗi được đánh số từ 1 chứ không phải từ 0', 'Vì «name» là «let» nên không lấy từng ký tự ra được'], c: 0, w: 'Nếu bạn chỉ cần ký tự đầu thì dùng «name.first».' },
    { q: 'Khách gõ “ olong ” vào ô tìm kiếm mà không ra món Olong. Bạn sửa thế nào?', a: ['Bỏ khoảng trắng hai đầu, đổi cả hai bên về chữ thường rồi so', 'Đổi phép so «==» thành «contains» để tìm cả đoạn nằm bên trong', 'Hiện thông báo để khách tự gõ lại cho đúng tên món'], c: 0, w: 'Khoảng trắng và chữ hoa đều được tính khi so chuỗi. Đổi sang «contains» vẫn không khớp, vì trong «"Olong"» không có đoạn chữ «" olong "» nào.' },
    { q: 'Dòng nhập là «"Olong,,35"», cột giữa để trống. «split(separator: ",")» cho ra mấy phần?', a: ['3', '2', '1'], c: 1, w: '«split» bỏ các phần rỗng, nên giá 35 bị dồn lên cột thứ hai và chương trình đọc nhầm. Thêm «omittingEmptySubsequences: false» thì đủ ba phần.' }]
},
{
  id: 'optional', name: 'Optional', sum: 'Khi một giá trị có thể không có, và những cách lấy nó ra an toàn.',
  steps: [
    { t: 'Khai báo giá trị có thể không có', s: 'nil là gì', g: 'k', d: [`
Khách không gọi topping thì bạn lưu gì vào ô topping? Có người để chuỗi rỗng, có người ghi số -1, người khác lại viết chữ “không”. Quy ước nào cũng chạy được, cho tới khi ai đó quên kiểm tra và chương trình tính sai.

Swift đưa hẳn chuyện “không có” vào **kiểu** của giá trị để không ai quên được. Một «Int» bình thường thì **lúc nào cũng** có giá trị. Khi giá trị có thể vắng mặt, bạn thêm dấu hỏi vào sau kiểu thành «Int?», gọi là **optional**. Biến như vậy hoặc giữ một số, hoặc giữ «nil», nghĩa là không có gì.`, swift({ run: 'nil' })`
var topping: String? = "Trân châu"
topping = nil          // khách đổi ý
print(topping as Any)`, `
Chữ «as Any» ở dòng cuối cho Swift biết bạn cố ý in cả optional. Bỏ nó đi thì chương trình vẫn chạy, nhưng trình biên dịch sẽ cảnh báo, vì in thẳng một optional thường là do quên lấy giá trị ra.

~ Ly nào cũng có size nên «size» là «String». Topping thì ly có ly không, giống như một chiếc hộp nhỏ dán kèm: phải mở ra mới biết bên trong có gì. Kiểu của nó là «String?».

«Int?» và «Int» là hai kiểu khác nhau, nên bạn không cộng trừ thẳng với một optional được. Phải lấy giá trị bên trong ra trước đã, tiếng Anh gọi là **unwrap**:`, swift({ title: 'Cộng thẳng optional với một số', bad: "value of optional type 'Int?' must be unwrapped" })`
let discount: Int? = 5
print(discount + 1)`, `
Ở nhiều ngôn ngữ khác, biến nào cũng có thể rỗng và bạn chỉ phát hiện khi chương trình crash. Trong Swift, kiểu không có dấu hỏi thì **chắc chắn** có giá trị, còn kiểu có dấu hỏi thì trình biên dịch sẽ bắt bạn xử lý trường hợp rỗng trước khi dùng.`] },
    { t: 'Lấy giá trị ra bằng if let', s: 'if let', g: 'm', d: [`
«if let» kiểm tra xem optional có giá trị hay không, và nếu có thì đặt giá trị đó vào một hằng mới để bạn dùng. Tiếng Anh gọi cách này là **optional binding**.

Hằng mới có kiểu «Int» chứ không còn là «Int?». Nhờ vậy, bên trong khối «if» bạn cộng trừ «cups» thoải mái mà không phải kiểm tra lại lần nào nữa.

~ Bạn mở nắp hộp, thấy có đồ thì lấy ra đặt lên bàn. Từ lúc đó bạn dùng món đồ trên bàn, không cần để ý tới cái hộp nữa.

Khi muốn hằng mới trùng tên với biến cũ, bạn viết gọn thành «if let topping { ... }».`],
      v: ['trace', { title: 'Đọc số từ chữ', at: 1, code: swift({ run: 'Mua 3 ly\nKhông phải số' })`
let typed = "3"
if let cups = Int(typed) {
    print("Mua \(cups) ly")
}

let wrong = "ba"
if let cups = Int(wrong) {
    print("Mua \(cups) ly")
} else {
    print("Không phải số")
}`, frames: [
        { l: [1], s: { text: '"3"' }, n: 'Khách gõ vào là chữ, chưa phải số.' },
        { l: [2], s: { text: '"3"', box: 3, got: 'cups = 3' }, n: '«Int(...)» trả về «Int?» vì không phải chữ nào cũng đổi thành số được. Lần này đổi được, nên «cups» là 3.' },
        { l: [3], s: { text: '"3"', box: 3, got: 'cups = 3' }, o: 'Mua 3 ly', n: 'Trong khối này «cups» đã là «Int» bình thường, không còn dấu hỏi.' },
        { l: [6, 7], s: { text: '"ba"', box: 'nil' }, n: 'Chữ “ba” không đổi thành số được nên kết quả là «nil», và khối «if» bị bỏ qua.' },
        { l: [9, 10], s: { text: '"ba"', box: 'nil' }, o: 'Không phải số', n: 'Chạy nhánh «else».' }] }] },
    { t: 'Lấy giá trị bằng ?? và dấu !', s: '?? và !', g: 'm', d: [`
Ngoài «if let», Swift còn hai cách lấy giá trị ra ngắn hơn nhiều:

- «a ?? b» lấy giá trị trong «a», còn nếu «a» là «nil» thì lấy «b» thay vào. Tên của toán tử này là **nil-coalescing**.
- «a!» lấy thẳng giá trị ra vì bạn tin chắc là có, gọi là **force unwrap**. Nếu bạn tin nhầm, chương trình **crash**.`, swift({ run: 'Không topping' })`
let topping: String? = nil
print(topping ?? "Không topping")`, swift({ title: 'Dùng ! khi giá trị là nil', crash: 'Unexpectedly found nil' })`
let topping: String? = nil
print(topping!)`, `
! Mỗi lần viết «!» là bạn tự đứng ra bảo đảm, trình biên dịch không kiểm tra giúp nữa. Có thể hôm nay giá trị luôn có mặt thật, nhưng tuần sau một người khác sửa code ở nơi khác và app của khách bỗng dưng tắt ngang. Khi «??» hoặc «if let» dùng được, bạn hãy chọn chúng.`],
      v: ['tabs', { title: 'So sánh ?? và !', tabs: [
        { name: 'có, ??', s: { box: 'Thạch', r: 'Thạch' }, n: '«topping» đã có giá trị nên vế phải không được dùng tới.' },
        { name: 'nil, ??', s: { box: 'nil', r: 'Không topping' }, n: '«topping» là «nil» nên Swift lấy giá trị thay thế.' },
        { name: 'có, !', s: { box: 'Thạch', r: 'Thạch' }, n: 'Lần này chạy được, nhưng chỉ vì may mắn là có giá trị.' },
        { name: 'nil, !', s: { box: 'nil', r: 'crash' }, n: 'Chương trình dừng ngay với thông báo «Unexpectedly found nil while unwrapping an Optional value».' }] }] },
    { t: 'Kiểu String! tự lấy giá trị ra khi dùng', s: 'Kiểu String!', g: 'k', d: [`
Đọc code UIKit, bạn sẽ gặp những dòng như «@IBOutlet var label: UILabel!». Dấu chấm than ở đây nằm sau **kiểu**, không phải sau giá trị.

Có những giá trị chưa có ngay lúc tạo ra màn hình, nhưng chắc chắn đã có trước khi bạn dùng tới. Khai báo là «UILabel?» thì dòng nào cũng phải «if let», rất phiền. Kiểu «UILabel!» vẫn là một optional, chỉ khác là khi bạn dùng nó như giá trị thường, Swift tự lấy giá trị bên trong ra giúp. Tên đầy đủ của nó là **implicitly unwrapped optional**.

~ Quán giao hẹn sáu giờ sáng đã có người đứng quầy, nên khách cứ tới là gọi món, không hỏi “có ai không”. Hôm nào nhân viên ngủ quên thì khách đứng chưng hửng.

! Swift lấy giá trị ra giúp chứ không kiểm tra giúp. Đúng lúc nó là «nil» thì chương trình crash y như khi bạn viết «!». Trong code của mình, bạn hầu như không cần kiểu này, chỉ cần nhận ra nó khi đọc code cũ.`],
      v: ['trace', { title: 'Dùng như không phải optional', at: 2, code: swift({ crash: 'Unexpectedly found nil while implicitly unwrapping' })`
var barista: String! = nil
barista = "An"
let name: String = barista
print(name.count)
barista = nil
print(barista.count)`, frames: [
        { l: [1], s: { b: 'nil' }, n: 'Lúc đầu chưa có ai, và điều đó hợp lệ vì «String!» vẫn là optional.' },
        { l: [2], s: { b: 'An' }, n: 'Gán giá trị như bình thường.' },
        { l: [3, 4], s: { b: 'An', r: 'An' }, o: '2', n: '«name» có kiểu «String», mà bạn không phải viết «if let» hay «!». Swift tự lấy giá trị ra.' },
        { l: [5], s: { b: 'nil' }, n: 'Có ai đó gán lại thành «nil», và trình biên dịch không nhắc gì.' },
        { l: [6], s: { b: 'nil', r: 'crash' }, n: 'Dòng này trông hoàn toàn bình thường, nhưng chạy tới là crash. Vì vậy kiểu này chỉ hợp khi bạn chắc chắn về thứ tự.' }] }] },
    { t: 'Nên lấy giá trị ra bằng cách nào', s: 'Chọn cách lấy', g: 't', d: [`
Bạn trả lời vài câu hỏi đi kèm là ra cách phù hợp. Trong code thật, bạn sẽ gặp nhiều nhất là «??», khi có sẵn một giá trị mặc định hợp lý, và «guard let» ở đầu hàm.

Sơ đồ có nhắc trước hai cách bạn chưa học:

- «guard let» dùng để thoát khỏi hàm sớm khi thiếu dữ liệu, sẽ có ở chương 8.
- «?.» dùng để gọi tiếp vào bên trong nếu có giá trị, sẽ có ở chương 17.`, book('thebasics#Optionals', 'Optionals')],
      v: ['decide', { title: 'Chọn cách lấy giá trị ra', nodes: {
        start: { q: 'Khi rỗng, có giá trị nào thay vào hợp lý không?', y: 'thay', n: 'b' }, thay: { r: '??', d: '«let size = chosen ?? "M"»' },
        b: { q: 'Thiếu giá trị này thì cả hàm không làm tiếp được?', y: 'guard', n: 'c' }, guard: { r: 'guard let', d: 'Hàm thoát sớm, còn phần sau dùng giá trị như bình thường.' },
        c: { q: 'Bạn chỉ muốn đọc hay gọi một phần bên trong?', y: 'chain', n: 'd' }, chain: { r: '?.', d: '«topping?.count» cho ra «nil» nếu «topping» rỗng.' },
        d: { q: 'Nếu rỗng thì chắc chắn là do bạn viết sai code?', y: 'bang', n: 'iflet' }, bang: { r: '!', d: 'Bạn chấp nhận crash. Trước khi dùng hãy tự hỏi lại một lần nữa.' }, iflet: { r: 'if let', d: 'Có giá trị thì làm một việc, không có thì làm việc khác.' } } }] }],
  quiz: [
    { q: '«Int("12a")» trả về gì?', a: ['12', 'nil', 'Lỗi biên dịch'], c: 1, w: 'Trong chuỗi có một chữ cái, nên cả chuỗi không đổi thành số được.' },
    { q: '«let a: Int? = 4». «a ?? 0» có kiểu gì?', a: ['Int?', 'Int', 'Any'], c: 1, w: 'Trường hợp rỗng đã có số 0 thay vào, nên kết quả chắc chắn là một số và không còn dấu hỏi.' },
    { q: 'Khi nào «a!» làm chương trình dừng?', a: ['Khi «a» bằng 0', 'Khi «a» là «nil»', 'Khi «a» là «let»'], c: 1, w: 'Số 0 vẫn là một giá trị bình thường. Chỉ «nil» mới có nghĩa là không có gì.' },
    { q: '«var name: String?». Muốn in tên, rỗng thì in “Khách lạ”. Cách nào hợp nhất?', a: ['print(name!)', 'print(name ?? "Khách lạ")', 'print(name)'], c: 1, w: 'Khi có sẵn giá trị thay thế hợp lý thì «??» vừa ngắn vừa không thể crash. Còn «print(name)» sẽ in ra cả chữ «Optional(...)».' },
    { q: 'App crash ở dòng «label.text = "Xong"», trong khi dòng này không có dấu «!» nào. Bạn nên xem gì trước?', a: ['«label» có được khai báo là «UILabel!» không', 'Chuỗi «"Xong"» có lẫn ký tự đặc biệt nào không', 'Máy đang chạy có còn đủ bộ nhớ trống không'], c: 0, w: 'Kiểu có dấu «!» tự lấy giá trị ra ở mọi nơi dùng tới, nên dòng gây crash trông rất bình thường. Thường là «label» chưa được nối với giao diện.' }]
},
{
  id: 'bo-suu-tap', name: 'Array, Set và Dictionary', sum: 'Thêm, xếp, cắt và tra dữ liệu với Array, Set, Dictionary, và khi nào dùng loại nào.',
  steps: [
    { t: 'Array giữ các phần tử theo thứ tự', s: 'Array', g: 'k', d: [`
**Array** giữ các phần tử cùng kiểu theo thứ tự, đánh số từ 0. Kiểu của nó viết là «[String]». Nếu khai báo bằng «let» thì bạn không thêm, bớt hay sửa phần tử nào được.`, swift({ title: 'Lấy quá cuối mảng', crash: 'Index out of range' })`
let menu = ["Olong", "Đào"]
print(menu[2])`, `
Có thể bạn thắc mắc sao ở đây Swift lại cho crash thay vì trả về «nil». Lý do là vị trí thường do **chính code của bạn** tính ra. Vị trí sai tức là code sai, và Swift muốn bạn thấy lỗi ngay tại dòng đó. Còn khi bạn không chắc mảng có phần tử hay không, hãy dùng «menu.first» và «menu.last», chúng trả về optional.

Với mảng rỗng, Swift không có phần tử nào để đoán kiểu, nên bạn phải ghi rõ: «var orders: [String] = []».`],
      v: ['trace', { title: 'Sửa thực đơn', at: 1, code: swift({ run: '3\nOlong\n["Trà sữa", "Đào"]' })`
var menu = ["Olong", "Đào"]
menu.append("Dâu")
print(menu.count)
print(menu[0])
menu[0] = "Trà sữa"
menu.removeLast()
print(menu)`, frames: [
        { l: [1], s: { menu: ['Olong', 'Đào'] }, n: 'Mảng có hai phần tử, ở vị trí 0 và 1.' },
        { l: [2, 3], s: { menu: ['Olong', 'Đào', 'Dâu'] }, o: '3', n: '«append» thêm vào cuối.' },
        { l: [4], s: { menu: ['Olong', 'Đào', 'Dâu'] }, o: 'Olong', n: 'Phần tử đầu tiên nằm ở vị trí 0.' },
        { l: [5], s: { menu: ['Trà sữa', 'Đào', 'Dâu'] }, n: 'Gán vào vị trí 0 là thay phần tử đó.' },
        { l: [6, 7], s: { menu: ['Trà sữa', 'Đào'] }, o: '["Trà sữa", "Đào"]', n: 'Bỏ phần tử cuối.' }] }] },
    { t: 'Sửa mảng tại chỗ hay tạo mảng mới', s: 'Sửa hay tạo mới', g: 'v', d: [`
Bạn gọi «menu.sorted()», rồi in «menu» ra và thấy thứ tự vẫn y như cũ. Người mới học Swift gần như ai cũng gặp chuyện này, vì có hai nhóm hàm tên na ná nhau mà làm hai việc khác nhau:

- Nhóm **sửa tại chỗ** thay đổi chính mảng đó, như «sort()», «append(_:)», «insert(_:at:)», «remove(at:)». Mảng phải là «var» thì mới gọi được.
- Nhóm **trả về mảng mới** giữ nguyên mảng gốc, như «sorted()» hay phép nối «a + b». Bạn phải cất kết quả vào một biến thì mới dùng được.

Nhìn tên là đoán được. Tên là động từ như «sort» thì sửa tại chỗ, còn tên có đuôi «-ed» như «sorted» thì trả về bản mới. Quy ước này đúng cho cả thư viện của Swift, nên nhớ một lần là đủ.`, swift({ run: '[35, 30, 40]\n[30, 35, 40]\nOptional(40)' })`
var prices = [35, 30, 40]
let ordered = prices.sorted()
print(prices)
prices.sort()
print(prices)
print(prices.max() as Any)`,
      `<div>${table('Bạn muốn|Viết', [
        ['Chèn vào giữa, bỏ một vị trí', '«menu.insert("Vải", at: 1)», «menu.remove(at: 0)»'],
        ['Tìm vị trí của một phần tử', '«menu.firstIndex(of: "Đào")», không có thì ra «nil»'],
        ['Hỏi có chứa phần tử đó không', '«menu.contains("Đào")»'],
        ['Tìm số nhỏ nhất, lớn nhất', '«prices.min()», «prices.max()», mảng rỗng thì ra «nil»'],
        ['Tạo mảng có sẵn bảy số 0', '«Array(repeating: 0, count: 7)»'],
        ['Đảo ngược', '«menu.reverse()», hoặc «Array(menu.reversed())» để có mảng mới']])}</div>`, `
! «sorted()» xếp chuỗi theo mã Unicode chứ không theo bảng chữ cái tiếng Việt, nên «Đào» đứng sau cả «Olong». Cách xếp đúng cần tới closure, sẽ có ở chương 9.`],
      v: ['tabs', { title: 'Sau lời gọi này thì menu ra sao?', tabs: [
        { name: 'sort()', s: { m: ['Cam', 'Dâu', 'Olong'] }, n: '«menu» đã được xếp lại. Lời gọi này không trả về gì cả.' },
        { name: 'sorted()', s: { m: ['Olong', 'Cam', 'Dâu'], r: ['Cam', 'Dâu', 'Olong'] }, n: '«menu» vẫn như cũ. Bản đã xếp là kết quả trả về, không cất lại thì coi như mất.' },
        { name: 'append("Vải")', s: { m: ['Olong', 'Cam', 'Dâu', 'Vải'] }, n: 'Thêm vào cuối chính mảng này.' },
        { name: 'menu + ["Vải"]', s: { m: ['Olong', 'Cam', 'Dâu'], r: ['Olong', 'Cam', 'Dâu', 'Vải'] }, n: 'Dấu «+» tạo ra một mảng khác. Muốn nối thẳng vào «menu» thì dùng «+=».' }] }] },
    { t: 'Cắt một đoạn của mảng', s: 'Cắt mảng', g: 'c', d: [`
Muốn bỏ món đầu, bạn viết «menu[1...]», tức là lấy từ vị trí 1 tới hết. Kết quả không phải một mảng mới mà là một **ArraySlice**. Nó nhìn vào đúng vùng bộ nhớ của mảng gốc chứ không chép ra, nên cắt một mảng triệu phần tử cũng xong ngay.

Cũng vì nhìn vào mảng gốc, ArraySlice **giữ nguyên số vị trí cũ**. Phần tử đầu tiên của «menu[1...]» nằm ở vị trí 1, chứ không phải 0:`, swift({ title: 'Lấy vị trí 0 của phần đã cắt', crash: 'Index out of bounds' })`
let menu = ["Olong", "Đào", "Dâu"]
let rest = menu[1...]
print(rest[0])`, `
~ Bạn lấy tay che món đầu trên bảng thực đơn. Món thứ hai vẫn mang số 2 trên bảng, chứ không đổi thành số 1.

Muốn đánh số lại từ 0, bạn đổi nó thành mảng bình thường bằng «Array(menu[1...])». Còn nếu chỉ cần phần tử đầu thì «rest.first» là đủ.

! «menu[0..<5]» crash khi mảng có ít hơn năm phần tử. Khi không chắc mảng dài bao nhiêu, bạn dùng «prefix(5)» và «dropFirst()», chúng lấy được bao nhiêu thì lấy.`],
      v: ['tabs', { title: 'Vị trí của từng phần tử', tabs: [
        { name: 'menu[1...]', s: { r: ['Đào', 'Dâu'], f: 1, e: 'menu[1...]' }, n: 'Vị trí vẫn là 1 và 2 như trong mảng gốc.' },
        { name: 'Array(menu[1...])', s: { r: ['Đào', 'Dâu'], f: 0, e: 'Array(…)' }, n: 'Đây là một mảng mới, nên vị trí bắt đầu lại từ 0.' },
        { name: 'prefix(2)', s: { r: ['Olong', 'Đào'], f: 0, e: 'prefix(2)' }, n: 'Tối đa hai phần tử đầu. Mảng chỉ có một món thì nó lấy một món.' },
        { name: 'dropFirst()', s: { r: ['Đào', 'Dâu'], f: 1, e: 'dropFirst()' }, n: 'Bỏ phần tử đầu, và cũng giữ số vị trí cũ như «menu[1...]». Mảng rỗng thì nó trả về rỗng chứ không crash.' }] }] },
    { t: 'Set không chứa phần tử trùng nhau', s: 'Set', g: 'k', d: [`
**Set** giữ các phần tử **không trùng nhau** và **không theo thứ tự nào**. Bạn mất thứ tự, nhưng được một điểm rất đáng giá: hỏi xem một phần tử có trong đó hay không gần như tức thì, dù Set chứa cả triệu phần tử.

~ Ở quầy có dán danh sách khách quen. An tới mười lần thì trên đó vẫn chỉ có một cái tên An, và nhân viên liếc qua là biết ngay.

Array cũng có «contains», nhưng nó phải dò **từng phần tử một**. Với một mảng 10.000 món, hỏi 10.000 lần có thể tốn tới 100 triệu phép so sánh. Để làm nhanh được như vậy, Set yêu cầu phần tử phải «Hashable» (chương 23). Số và chuỗi thì có sẵn khả năng này rồi.`, swift({ run: '2\ntrue' })`
var fans: Set = ["An", "Bình", "An"]
print(fans.count)  // An chỉ tính một lần
print(fans.contains("An"))
fans.insert("Chi")`, `
Bạn nhớ ghi chữ «Set» khi khai báo, nếu không Swift sẽ hiểu «["An", "Bình"]» là một Array.

! Vì không có thứ tự nên mỗi lần chạy, Set có thể in ra một kiểu khác. Cần đúng thứ tự thì gọi «sorted()», bạn sẽ nhận về một Array đã xếp.`],
      v: ['tabs', { title: 'Phép toán giữa hai Set', tabs: [
        { name: 'intersection', s: { r: ['olong', 'matcha'] }, n: '«an.intersection(binh)» lấy những món cả hai cùng thích.' },
        { name: 'union', s: { r: ['đào', 'olong', 'matcha', 'dâu'] }, n: '«an.union(binh)» lấy tất cả, món nào cũng chỉ xuất hiện một lần.' },
        { name: 'subtracting', s: { r: ['đào'] }, n: '«an.subtracting(binh)» lấy những món An thích mà Bình không thích.' },
        { name: 'symmetricDifference', s: { r: ['đào', 'dâu'] }, n: '«an.symmetricDifference(binh)» lấy những món chỉ một trong hai người thích.' }] }] },
    { t: 'Dictionary tra giá trị theo khoá', s: 'Dictionary', g: 'k', d: [`
**Dictionary** nối mỗi **khoá** với một **giá trị**, giống như bảng giá nối tên món với số tiền. Kiểu của nó viết là «[String: Int]».

Mỗi lần tra một khoá, bạn nhận về **optional**, vì khoá đó có thể không có trong bảng. Muốn xoá một khoá, bạn gán «nil» cho nó.

Lấy sai vị trí trong Array thì crash, còn tra khoá lạ trong Dictionary lại chỉ ra «nil». Swift đối xử khác nhau vì khoá thường đến **từ bên ngoài**, chẳng hạn từ chữ khách gõ, nên không tìm thấy là chuyện bình thường chứ không hẳn code của bạn viết sai.

Bạn cũng có thể đưa giá trị thay thế ngay lúc tra, bằng cách viết «prices["Đào", default: 0]». Cách này đặc biệt tiện khi đếm, chỉ cần viết «count[name, default: 0] += 1».

Để in cả bảng giá, bạn duyệt từng cặp bằng «for (name, price) in prices». Dictionary không có thứ tự, nên mỗi lần chạy các cặp có thể hiện ra khác đi. Muốn thứ tự cố định thì bạn duyệt theo các khoá đã xếp:`, swift({ run: 'Cam 30\nOlong 35' })`
let prices = ["Olong": 35, "Cam": 30]
for name in prices.keys.sorted() {
    print(name, prices[name, default: 0])
}`],
      v: ['trace', { title: 'Bảng giá', code: swift({ run: 'Optional(35)\nnil\n40' })`
var prices = ["Olong": 35, "Đào": 40]
print(prices["Olong"] as Any)
print(prices["Dâu"] as Any)
prices["Dâu"] = 45
prices["Olong"] = nil
print(prices["Đào"] ?? 0)`, frames: [
        { l: [1], s: { p: { Olong: 35, 'Đào': 40 } }, n: 'Khoá là tên món, còn giá trị là giá tiền tính bằng nghìn đồng.' },
        { l: [2], s: { p: { Olong: 35, 'Đào': 40 }, got: '35' }, o: 'Optional(35)', n: 'Tìm thấy rồi, nhưng kết quả vẫn là một optional.' },
        { l: [3], s: { p: { Olong: 35, 'Đào': 40 }, got: 'nil' }, o: 'nil', n: 'Bảng không có khoá này. Chương trình không crash mà trả về «nil».' },
        { l: [4], s: { p: { Olong: 35, 'Đào': 40, 'Dâu': 45 } }, n: 'Gán vào một khoá chưa có nghĩa là thêm mới.' },
        { l: [5], s: { p: { 'Đào': 40, 'Dâu': 45 } }, n: 'Gán «nil» là xoá.' },
        { l: [6], s: { p: { 'Đào': 40, 'Dâu': 45 }, got: '40' }, o: '40', n: '«??» lấy giá trị ra, và có sẵn số 0 để thay nếu không tìm thấy.' }] }] },
    { t: 'Khi nào dùng Array, Set hay Dictionary', s: 'Chọn loại nào', g: 't', d: [`
Bạn hãy nghĩ xem mình sẽ **tìm** dữ liệu bằng cách nào. Tìm theo vị trí thì dùng Array, tìm theo một khoá thì dùng Dictionary, còn nếu chỉ cần biết nó có ở trong hay không thì Set là hợp nhất.

Dù chọn loại nào thì cả ba đều là **giá trị**. Gán sang một biến khác là bạn có một bản riêng, sửa bản này không đụng tới bản kia. Chương 12 sẽ nói kỹ hơn về chuyện này.`, book('collectiontypes', 'Collection Types')],
      v: ['decide', { title: 'Array, Set hay Dictionary?', nodes: {
        start: { q: 'Bạn có tra dữ liệu theo một khoá, như tên hay mã không?', y: 'dic', n: 'b' }, dic: { r: 'Dictionary', d: 'Ví dụ tra giá theo tên món, tra khách theo số điện thoại.' },
        b: { q: 'Thứ tự có quan trọng, hoặc có cho phép trùng không?', y: 'arr', n: 'c' }, arr: { r: 'Array', d: 'Ví dụ hàng khách đang đợi, danh sách món trong đơn.' },
        c: { q: 'Bạn có thường xuyên phải hỏi “có trong đó chưa” không?', y: 'set', n: 'arr2' }, set: { r: 'Set', d: 'Ví dụ các mã giảm giá đã dùng.' }, arr2: { r: 'Array', d: 'Nếu không có yêu cầu gì đặc biệt, bạn cứ dùng Array.' } } }] }],
  quiz: [
    { q: 'Tra một khoá không có trong Dictionary thì sao?', a: ['Crash', 'Nhận «nil»', 'Nhận chuỗi rỗng'], c: 1, w: 'Array thì khác, lấy quá cuối mảng là crash.' },
    { q: 'Muốn bỏ các món trùng trong một mảng, nhanh nhất là?', a: ['Set(menu)', 'menu.removeAll()', 'menu.first'], c: 0, w: 'Đưa vào Set thì các phần tử trùng tự mất đi, nhưng thứ tự ban đầu cũng mất theo.' },
    { q: 'Vì sao «let menu = []» bị báo lỗi?', a: ['Swift không biết phần tử thuộc kiểu gì', 'Mảng khai báo bằng «let» thì không được để rỗng', 'Mảng rỗng chỉ khai báo được bằng «var»'], c: 0, w: 'Bạn phải ghi rõ kiểu: «let menu: [String] = []».' },
    { q: 'Có 50.000 mã giảm giá đã dùng. Mỗi đơn hàng phải hỏi “mã này dùng chưa?”. Lưu bằng gì?', a: ['Array, vì có «contains»', 'Set', 'Dictionary, giá trị để trống'], c: 1, w: 'Ở đây chỉ cần biết mã có trong danh sách hay không, thứ tự không quan trọng. Set trả lời gần như tức thì, còn Array phải dò từng mã một.' },
    { q: 'Gọi «menu.sorted()» xong rồi in «menu», thứ tự vẫn như cũ. Vì sao?', a: ['«sorted()» trả về mảng mới, «menu» giữ nguyên', '«sorted()» chỉ xếp được mảng số, không xếp chuỗi', '«menu» là «let» nên lời gọi này không có tác dụng'], c: 0, w: 'Muốn xếp chính «menu» thì gọi «menu.sort()», và «menu» phải là «var».' }]
},
{
  id: 're-nhanh', name: 'Điều kiện và vòng lặp', sum: 'if trả về giá trị, for đi qua từng phần tử, và cách dừng vòng lặp giữa chừng.',
  steps: [
    { t: 'if cũng trả về giá trị', s: 'if', g: 'k', d: [`
Trong Swift, điều kiện của «if» không cần ngoặc tròn, nhưng khối lệnh thì **bắt buộc** có ngoặc nhọn. Điều kiện cũng phải đúng là «Bool». Nếu «cups» là một số thì viết «if cups» sẽ bị báo lỗi, vì Swift không theo quy ước ngầm “0 là sai, khác 0 là đúng” mà muốn bạn viết hẳn ra «if cups > 0».

«if» còn có thể đứng ở vế phải của phép gán. Khi đó mỗi nhánh đưa ra một giá trị, các nhánh phải cùng kiểu và phải có «else»:`, swift({ run: 'Vàng' })`
let points = 120
let rank = if points >= 100 {
    "Vàng"
} else {
    "Thường"
}
print(rank)`, `
Viết như vậy thì không nhánh nào quên gán được, và «rank» vẫn giữ là «let».

Khi có nhiều điều kiện, bạn nối chúng bằng dấu phẩy, và khối lệnh chỉ chạy khi tất cả đều đúng. Bạn trộn được cả «if let» vào đó:`, swift({ run: 'Giảm 10%' })`
let points = 120
let coupon: Int? = 10
if let coupon, points >= 100 {
    print("Giảm \(coupon)%")
}`] },
    { t: 'Đi qua từng phần tử với for-in', s: 'for-in', g: 'k', d: [`
«for ... in» đi lần lượt qua từng phần tử của một khoảng số, một mảng, set, dictionary hay chuỗi. Swift không có kiểu «for (i = 0; i < n; i++)» như C.

Bỏ kiểu cũ đi cũng đáng, vì lỗi của nó gần như luôn nằm ở mấy câu hỏi quen thuộc: «<» hay «<=», bắt đầu từ 0 hay từ 1. Với «for ... in», bạn chỉ cần nói “với mỗi phần tử, hãy làm việc này” và không còn phải tính vị trí.

Khi cần cả số thứ tự lẫn phần tử, bạn gọi thêm «enumerated()». Còn «stride» dùng để nhảy cách quãng, và số ở «to» không được tính vào:`, swift({ run: '1. Olong\n2. Đào\n8 giờ lau quầy\n11 giờ lau quầy' })`
let menu = ["Olong", "Đào"]
for (i, name) in menu.enumerated() {
    print("\(i + 1). \(name)")   // i đếm từ 0
}
for hour in stride(from: 8, to: 14, by: 3) {
    print("\(hour) giờ lau quầy")
}`, `
Nếu chỉ muốn lặp ba lần mà không cần biến đếm, bạn viết «for _ in 1...3». Còn khi chỉ quan tâm tới những phần tử thoả một điều kiện, bạn thêm «where» ngay trên dòng «for» như ở mô phỏng.`],
      v: ['trace', { title: 'Chỉ lấy số chẵn', code: swift({ run: 'Ly 2\nLy 4\nXong' })`
for cup in 1...5 where cup % 2 == 0 {
    print("Ly \(cup)")
}
print("Xong")`, frames: [
        { l: [1], s: { cup: 1, done: [] }, n: '1 là số lẻ nên «where» bỏ qua.' },
        { l: [1, 2], s: { cup: 2, done: ['Ly 2'] }, o: 'Ly 2', n: '2 là số chẵn nên thân vòng lặp được chạy.' },
        { l: [1], s: { cup: 3, done: ['Ly 2'] }, n: 'Bỏ qua 3.' },
        { l: [1, 2], s: { cup: 4, done: ['Ly 2', 'Ly 4'] }, o: 'Ly 4', n: 'Chạy với 4.' },
        { l: [1], s: { cup: 5, done: ['Ly 2', 'Ly 4'] }, n: '5 cũng bị bỏ qua, và khoảng số tới đây là hết.' },
        { l: [4], s: { done: ['Ly 2', 'Ly 4'] }, o: 'Xong', n: '«cup» chỉ tồn tại trong vòng lặp, ra ngoài là không còn nữa.' }] }] },
    { t: 'Lặp và dừng với while, break, continue', s: 'while', g: 'm', d: [`
Khi biết trước mình sẽ đi qua những gì, bạn dùng «for». Còn khi phải lặp **cho tới lúc** một điều kiện thay đổi, bạn dùng «while».

- «while» kiểm tra điều kiện trước rồi mới chạy, còn «repeat { } while» chạy ít nhất một lần rồi mới kiểm tra.
- «while let» lặp cho tới khi không lấy được giá trị nữa. Chẳng hạn «while let name = queue.popLast()» lấy dần từng người ở cuối hàng ra, hết người thì dừng.
- «break» thoát hẳn khỏi vòng lặp.
- «continue» bỏ phần còn lại của lượt này và sang lượt kế tiếp.

! Trong vòng «while» phải có một dòng đưa nó tới gần lúc dừng. Trong mô phỏng của bước này, nếu bạn bỏ dòng «stock -= 1» thì vòng lặp sẽ chạy mãi không dứt.

Khi các vòng lặp lồng nhau, bạn đặt **nhãn** cho vòng ngoài để nói rõ mình muốn thoát vòng nào:`, swift({ run: 'Bàn 1 ghế 2' })`
search: for table in 1...3 {
    for seat in 1...4 where table * seat == 2 {
        print("Bàn \(table) ghế \(seat)")
        break search   // thoát cả hai vòng
    }
}`, book('controlflow', 'Control Flow')],
      v: ['trace', { title: 'Bán tới khi hết', at: 2, code: swift({ run: 'Bán 1, còn 1\nBán 2, còn 0\nHết hàng' })`
var stock = 2
var sold = 0
while true {
    if stock == 0 { break }
    stock -= 1
    sold += 1
    print("Bán \(sold), còn \(stock)")
}
print("Hết hàng")`, frames: [
        { l: [1, 2], s: { stock: 2, sold: 0 }, n: 'Còn 2 ly.' },
        { l: [4], s: { stock: 2, sold: 0 }, n: 'Chưa hết nên không «break».' },
        { l: [5, 6, 7], s: { stock: 1, sold: 1 }, o: 'Bán 1, còn 1', n: 'Bán ly đầu.' },
        { l: [5, 6, 7], s: { stock: 0, sold: 2 }, o: 'Bán 2, còn 0', n: 'Bán ly thứ hai.' },
        { l: [4], s: { stock: 0, sold: 2 }, n: 'Hết hàng nên «break» thoát khỏi vòng lặp.' },
        { l: [9], s: { stock: 0, sold: 2 }, o: 'Hết hàng', n: 'Chạy tiếp sau vòng lặp.' }] }] }],
  quiz: [
    { q: 'Với «let n = 3», viết «if n { }» thì sao?', a: ['Đúng vì 3 khác 0', 'Lỗi biên dịch', 'Luôn sai'], c: 1, w: 'Điều kiện phải là «Bool», nên bạn viết hẳn ra là «if n != 0».' },
    { q: '«continue» làm gì?', a: ['Bỏ phần còn lại của lượt này, sang lượt sau', 'Thoát hẳn khỏi vòng lặp, chạy tiếp phía dưới', 'Quay lại chạy lượt này thêm một lần nữa'], c: 0, w: 'Muốn thoát hẳn vòng lặp thì dùng «break».' },
    { q: 'Vòng nào chạy ít nhất một lần?', a: ['while', 'repeat-while', 'for-in'], c: 1, w: 'Nó chạy phần thân trước rồi mới kiểm tra điều kiện.' },
    { q: 'Bạn in thực đơn bằng «for (i, name) in menu.enumerated()» và thấy món đầu mang số 0. Sửa thế nào?', a: ['Đổi thành «for i in 1...menu.count»', 'In «i + 1»', 'Thêm một phần tử rỗng vào đầu mảng'], c: 1, w: '«enumerated()» luôn đếm từ 0. Vòng «1...menu.count» cũng ra số đúng, nhưng bạn phải tự lấy «menu[i - 1]», và mảng rỗng thì «1...0» crash ngay.' }]
},
{
  id: 'switch', name: 'switch và pattern', sum: 'Xét đủ mọi trường hợp, và so khớp theo hình dạng của dữ liệu.',
  steps: [
    { t: 'switch phải xét đủ mọi trường hợp', s: 'Xét đủ', g: 'k', d: [`
Nếu từng dùng «switch» trong C, Java hay JavaScript, bạn sẽ thấy bản của Swift khác ở hai điểm:

- Chạy xong một case là thoát luôn, **không rơi xuống** case bên dưới, nên bạn không cần viết «break».
- Bạn **phải xét đủ** mọi giá trị có thể xảy ra. Thiếu một trường hợp là lỗi biên dịch, vì vậy thường phải có «default».`, swift({ title: 'Quên trường hợp còn lại', bad: 'switch must be exhaustive' })`
let status = "ready"
switch status {
case "ready": print("Mời nhận trà")
case "brewing", "shaking": print("Đang làm")
}`, `
«switch» cũng đứng được ở vế phải phép gán, giống như «if».

Phải xét đủ nghe có vẻ phiền, nhưng tới khi học enum bạn sẽ thấy đây là phần đáng giá nhất. Có ai thêm một trạng thái mới, trình biên dịch chỉ ra từng «switch» chưa xử lý trạng thái đó, bạn khỏi phải tự đi tìm.

! Cũng vì vậy, nếu liệt kê hết được các trường hợp thì đừng viết «default» cho nhanh. Khi đã có «default», trình biên dịch coi như bạn đã xử lý tất cả và sẽ không nhắc gì nữa.`],
      v: ['tabs', { title: 'Vào case nào?', tabs: [
        { name: 'ready', s: { v: 'ready', c: 'Mời nhận trà' }, n: 'Khớp ngay case đầu, chạy xong là thoát luôn.' },
        { name: 'shaking', s: { v: 'shaking', c: 'Đang làm' }, n: 'Một case nhận được nhiều giá trị, ngăn cách bằng dấu phẩy.' },
        { name: 'lost', s: { v: 'lost', c: 'default' }, n: 'Không khớp case nào nên vào «default». Nếu thiếu «default» thì đoạn này đã không biên dịch được.' }] }] },
    { t: 'So khớp khoảng, tuple và điều kiện', s: 'Các loại mẫu', g: 'm', d: [`
Một chuỗi «if ... else if ...» dài thường phải làm hai việc ở mỗi nhánh: xem dữ liệu **có dạng thế nào**, rồi **lấy một phần** của nó ra dùng. Trong «switch», mỗi «case» là một **mẫu** (pattern) làm được cả hai việc đó trên một dòng:`, swift({ run: 'Size L giảm giá' })`
let cup = (size: "L", ml: 700)
switch cup {
case (_, 0):
    print("Ly rỗng")
case ("L", let ml) where ml >= 700:
    print("Size L giảm giá")
case (let size, 1..<700):
    print("Ly \(size) thường")
default:
    print("Không rõ")
}`, `
Đoạn trên dùng bốn loại mẫu:

- «_» khớp với mọi giá trị và bỏ qua nó.
- «1..<700» khớp khi giá trị nằm trong khoảng.
- «let ml» cũng khớp với mọi giá trị, nhưng đặt tên để bạn dùng tiếp.
- «where» thêm một điều kiện nữa cho mẫu đứng trước nó.

Các case được thử **từ trên xuống**, và Swift chạy case đầu tiên khớp được, nên bạn hãy đặt trường hợp cụ thể lên trước.`],
      v: ['sorter', { title: 'Có vào “Size L giảm giá” không?', ask: 'Ly này có khớp case thứ hai không?', yes: 'Có', no: 'Không', items: [
        { txt: '«("L", 700)»', yes: true, why: 'Đúng là size L, và 700 thì không nhỏ hơn 700.' },
        { txt: '«("L", 500)»', yes: false, why: 'Điều kiện «where» không thoả, nên Swift thử tiếp và vào “Ly L thường”.' },
        { txt: '«("L", 0)»', yes: false, why: 'Case đầu tiên «(_, 0)» đã khớp trước rồi.' },
        { txt: '«("M", 900)»', yes: false, why: 'Đây không phải size L, và 900 nằm ngoài khoảng «1..<700», nên vào «default».' }] }] },
    { t: 'Dùng mẫu với if case và for case', s: 'if case, for case', g: 'm', d: [`
Nếu chỉ quan tâm tới một mẫu, bạn không cần viết cả «switch»:

- «if case 1...3 = cups { }» vào khối khi «cups» khớp với mẫu.
- «for case let x? in list» chỉ đi qua những phần tử khớp.

Cách viết này lạ mắt vì mẫu đứng trước còn dữ liệu đứng sau, ở giữa lại là «=» chứ không phải «==». Bạn thử đọc nó thành “nếu 1...3 khớp với «cups»” thì sẽ dễ nhớ hơn.

Mẫu «let x?» khớp với những optional **có** giá trị, nên vòng lặp ở trên tự bỏ qua các «nil».`, book('controlflow#Patterns', 'Patterns')],
      v: ['trace', { title: 'Bỏ qua đơn trống', code: swift({ run: 'Đơn 5 ly\nĐơn 2 ly\nĐơn cuối nhỏ' })`
let orders: [Int?] = [5, nil, 2]
for case let cups? in orders {
    print("Đơn \(cups) ly")
}
if case 1...3 = orders[2] ?? 0 {
    print("Đơn cuối nhỏ")
}`, frames: [
        { l: [1], s: {}, n: 'Mảng các optional.' },
        { l: [2, 3], s: { i: 0, got: 'cups = 5' }, o: 'Đơn 5 ly', n: 'Có giá trị nên khớp.' },
        { l: [2], s: { i: 1, got: 'bỏ qua' }, n: '«nil» không khớp với «cups?» nên vòng lặp bỏ qua.' },
        { l: [2, 3], s: { i: 2, got: 'cups = 2' }, o: 'Đơn 2 ly', n: 'Khớp.' },
        { l: [5, 6], s: { i: 2, got: '1...3' }, o: 'Đơn cuối nhỏ', n: '2 nằm trong khoảng từ 1 tới 3.' }] }] }],
  quiz: [
    { q: 'Chạy xong một «case» thì sao?', a: ['Chạy tiếp case dưới', 'Thoát khỏi switch', 'Lỗi nếu thiếu break'], c: 1, w: 'Nếu thật sự muốn chạy tiếp xuống dưới, bạn viết «fallthrough», nhưng rất hiếm khi cần.' },
    { q: 'Vì sao switch trên «String» hầu như luôn cần «default»?', a: ['Vì có vô số chuỗi, không liệt kê hết được', 'Vì so sánh chuỗi chậm, cần có đường thoát sớm', 'Vì chuỗi có thể là «nil», phải có nhánh cho nó'], c: 0, w: 'Với «Bool» hay enum (chương 11), bạn liệt kê hết được các giá trị nên không cần «default».' },
    { q: 'Hai case cùng khớp thì chạy case nào?', a: ['Cả hai', 'Case đứng trên', 'Case cụ thể hơn'], c: 1, w: 'Swift thử từ trên xuống, vì vậy bạn nên đặt case cụ thể lên trước.' },
    { q: 'Một «switch» trên enum có đủ mọi case. Vì sao không nên thêm «default»?', a: ['Vì khi thêm case mới, trình biên dịch không nhắc nữa', 'Vì «default» làm «switch» chạy chậm hơn hẳn các case', 'Vì «switch» trên enum không được phép có «default»'], c: 0, w: 'Nếu có «default», case mới sẽ lặng lẽ rơi vào đó. Không có «default» thì trình biên dịch báo lỗi ở đúng nơi bạn cần sửa.' }]
});
