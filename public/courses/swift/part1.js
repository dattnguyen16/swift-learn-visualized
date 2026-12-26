part('Nền tảng',
{
  id: 'bat-dau', name: 'Trước khi bắt đầu', sum: 'Khoá này dạy gì, bạn cần biết gì trước, và chạy thử code ở đâu.',
  steps: [
    { t: 'Swift là gì và bạn sẽ học những gì', s: 'Swift là gì', g: 'k', d: [`
**Swift** là ngôn ngữ của Apple, dùng để viết app cho iPhone, Mac và cả phần mềm chạy trên server. Người thiết kế Swift luôn giữ một ý: **lỗi nào bắt được lúc biên dịch thì đừng để lọt tới lúc chạy**. Vì thế bạn sẽ thấy Swift khó tính ở nhiều chỗ mà ngôn ngữ khác cho qua. Mỗi lần gặp một chỗ như vậy, khoá học sẽ nói rõ nó đang ngăn lỗi gì giúp bạn.

Cả khoá xoay quanh năm khái niệm:

- **Optional**: một giá trị có thể không có, và Swift bắt bạn tính tới trường hợp đó.
- **Hàm và closure**: những đoạn code truyền qua lại được như một giá trị.
- **struct**: gán cho ai thì người đó có bản sao riêng.
- **class**: nhiều nơi cùng dùng chung một đối tượng.
- **protocol**: bản cam kết mà nhiều kiểu khác nhau cùng làm theo.

~ Ví dụ trong khoá đều lấy từ một tiệm trà sữa: ly trà, phiếu công thức, thẻ thành viên, quầy pha chế. Bạn sẽ gặp lại tiệm này tới tận chương cuối.`] },
    { t: 'Bạn cần biết gì trước', s: 'Cần biết trước', g: 'q', d: [`
Khoá này viết cho người đã từng lập trình bằng **một ngôn ngữ bất kỳ**. Bạn chỉ cần quen với biến, điều kiện, vòng lặp và hàm, còn Swift hay làm app thì chưa biết gì cũng không sao.

Để biết mình đã sẵn sàng chưa, bạn thử bốn câu bên cạnh. Code viết bằng Swift nhưng ngôn ngữ nào cũng có những ý này. Nếu sai từ hai câu trở lên, bạn nên học một khoá lập trình nhập môn trước rồi quay lại.`],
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
Swift là ngôn ngữ **biên dịch**. Công cụ «swiftc» đọc cả tệp, kiểm tra kiểu của từng dòng rồi mới tạo ra chương trình, nên chỉ cần một dòng sai là chưa có gì được chạy cả. Với Python hay JavaScript, dòng sai chỉ lộ ra khi chương trình chạy tới nó, có khi là trên máy của khách.

~ Giống như nhân viên đọc hết tờ đơn trước khi pha. Thấy một món không có trong thực đơn, họ trả đơn lại ngay chứ không đợi pha được nửa ly mới nhận ra.

Bạn không cần viết dấu chấm phẩy, cũng không cần hàm «main». Code trong tệp «main.swift» chạy từ dòng đầu tới dòng cuối.

Trong ví dụ bên cạnh, «print» in ra một dòng, còn phần «\\(...)» nằm trong chuỗi sẽ được thay bằng giá trị bên trong ngoặc.`],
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
Nếu không dùng Xcode, bạn mở Terminal và gõ «swiftc -swift-version 6 main.swift -o thu && ./thu».

Trên các đoạn code trong khoá có vài thứ bạn sẽ gặp thường xuyên:

- Nút **Sao chép** lấy đoạn code kèm luôn những kiểu phụ mà nó cần, nên dán vào một tệp «main.swift» trống là chạy được.
- Nhãn **Cố ý sai** cho biết đoạn đó phải báo lỗi hoặc dừng giữa chừng, và phần lời sẽ giải thích vì sao.
- Nhãn **Trong app mới** cho biết đoạn đó chạy khác đi thế nào trong dự án app tạo từ Xcode 26 trở lên.`, book('aboutswift', 'About Swift', 'guidedtour', 'A Swift Tour')] }],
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
      v: ['trace', { title: 'Hai loại tên', at: 3, code: swift({ run: 'Tiệm Mây: 3 ly' })`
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
Một hàm chỉ trả về được **một** giá trị, trong khi có lúc bạn muốn trả về cả món rẻ nhất lẫn món đắt nhất. Tạo hẳn một kiểu mới chỉ để dùng một lần thì hơi quá tay.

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
    { q: 'Lý do chính để viết «let» trước là gì?', a: ['Code chạy nhanh hơn hẳn', 'Người đọc biết chắc giá trị này không đổi, vì trình biên dịch bảo đảm điều đó', '«var» sắp bị bỏ khỏi ngôn ngữ'], c: 1, w: 'Càng ít giá trị thay đổi thì khi có lỗi, bạn càng ít nơi phải dò.' },
    { q: '«var cups = 3», dòng sau viết «cups = 2.5». Kết quả?', a: ['«cups» thành 2.5', '«cups» thành 2', 'Lỗi biên dịch'], c: 2, w: '«cups» đã là «Int» từ lúc khai báo. «var» cho bạn đổi **giá trị** chứ không cho đổi **kiểu**.' }]
},
{
  id: 'so', name: 'Số và toán tử', sum: 'Đổi qua lại giữa các kiểu số, phép chia lấy dư, khoảng giá trị và chuyện tràn số.',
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
    { t: 'Tràn số thì chương trình dừng', s: 'Tràn số', g: 'v', d: [`
«Int» chứa được số lớn tới khoảng 9 tỉ tỉ nên hiếm khi tràn. Những kiểu nhỏ hơn như «UInt8» thì chỉ lên tới 255. Khi một phép tính vượt quá giới hạn đó, Swift **dừng chương trình** chứ không cho ra một số vô lý.

Nghe hơi đáng sợ, nhưng dừng lại vẫn tốt hơn. Chương trình dừng thì bạn biết ngay là có lỗi, còn nếu một số tiền âm được lặng lẽ lưu xuống, có khi mấy tháng sau mới có người phát hiện, và lúc đó chẳng ai nhớ nó từ đâu ra.

Trong vài trường hợp bạn thật sự muốn số quay vòng về đầu, ví dụ khi viết thuật toán mã hoá. Khi đó bạn dùng những toán tử có dấu «&» như «&+», «&-», «&*».

Swift còn có toán tử để viết **khoảng giá trị**, và bạn sẽ dùng chúng rất nhiều trong vòng lặp:

- «1...5» gồm cả 1 và 5.
- «0..<5» đi từ 0 tới 4, không có 5.`, book('basicoperators', 'Basic Operators', 'advancedoperators', 'Overflow Operators')],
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
  id: 'chuoi', name: 'Chuỗi và ký tự', sum: 'Ghép chuỗi, đếm ký tự, và lý do Swift không cho viết s[0].',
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
print(label)`, `
Chuỗi có nhiều dòng được đặt trong ba dấu nháy kép. Swift bỏ phần thụt vào ở đầu mỗi dòng, tính theo vị trí của ba dấu nháy đóng:`, swift({ run: 'Tiệm Mây\n  Olong x2' })`
let bill = """
    Tiệm Mây
      Olong x2
    """
print(bill)`] },
    { t: 'Swift đếm ký tự theo mắt người nhìn', s: 'Đếm ký tự', g: 'c', d: [`
Trong máy, chữ “à” tốn hai byte, còn một emoji gia đình tốn tới 18 byte. Người dùng thì không quan tâm, họ chỉ thấy đó là **một** chữ. Swift đứng về phía người dùng: một «String» là một dãy «Character», và mỗi «Character» là đúng một chữ mà mắt nhìn thấy.

Vì vậy «count» luôn cho ra con số bạn mong đợi, kể cả với tiếng Việt và emoji:`, swift({ run: '3\n4\ntrue' })`
let word = "Trà"
print(word.count)
print(word.utf8.count)
print(word.contains("à"))`, `
Nếu cần từng ký tự một, bạn dùng «for ch in word» hoặc đổi cả chuỗi thành mảng bằng «Array(word)».

Thử hỏi độ dài của «"👨‍👩‍👧"»: JavaScript trả lời 8, Python trả lời 5, còn Swift trả lời 1. Bù lại, Swift phải đi từ đầu tới cuối chuỗi mới đếm xong. Vì thế khi chỉ muốn biết chuỗi có rỗng hay không, bạn nên dùng «isEmpty» thay vì so «count» với 0.`],
      v: ['tabs', { title: 'Số chữ và số byte', tabs: [
        { name: 'Tra', s: { v: 'Tra', n: 3, b: 3 }, n: 'Chữ không dấu thì mỗi chữ tốn một byte.' },
        { name: 'Trà', s: { v: 'Trà', n: 3, b: 4 }, n: 'Chữ «à» tốn 2 byte, nhưng vẫn là một ký tự.' },
        { name: '🧋', s: { v: '🧋', n: 1, b: 4 }, n: 'Một emoji, 4 byte.' },
        { name: '👨‍👩‍👧', s: { v: '👨‍👩‍👧', n: 1, b: 18 }, n: 'Emoji này gồm ba người ghép lại bằng một ký tự nối vô hình. Nó dài 18 byte nhưng vẫn đếm là 1.' }] }] },
    { t: 'Lấy một ký tự bằng String.Index', s: 'String.Index', g: 'c', d: [`
Mỗi ký tự chiếm một số byte khác nhau, nên máy không tính ngay được ký tự thứ năm nằm ở đâu mà phải đi qua bốn ký tự đứng trước. Swift muốn bạn thấy rõ việc này tốn công, nên nó không cho viết số vào ngoặc vuông mà bắt bạn đi lấy một **String.Index**.

~ Nếu mọi chiếc ly trên kệ đều cùng cỡ, bạn đo một cái là biết ly thứ năm đứng ở đâu. Kệ lẫn lộn ly to ly nhỏ thì bạn chỉ còn cách đếm từ đầu.

Khi cắt một phần chuỗi, bạn nhận được một «Substring» dùng chung bộ nhớ với chuỗi gốc. Muốn giữ phần đó lâu dài, bạn nên đổi nó thành «String(...)».

! Nếu chỉ cần phần đầu hay phần cuối thì bạn không phải đụng tới index. Swift đã có sẵn «name.first», «name.prefix(3)», «name.dropFirst()» và «name.hasPrefix("O")».`, book('stringsandcharacters', 'Strings and Characters')],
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
        { l: [6, 7], s: { from: 0, got: 'long' }, o: 'long', n: '«second...» nghĩa là lấy từ đó tới hết chuỗi.' }] }] }],
  quiz: [
    { q: '«"Đá".count» bằng mấy?', a: ['2', '4', 'Tuỳ máy'], c: 0, w: '«count» đếm số chữ mà mắt nhìn thấy, không đếm số byte.' },
    { q: 'Cách nào ghép số vào chuỗi?', a: ['"Có " + 3 + " ly"', '"Có \\(3) ly"', '"Có $3 ly"'], c: 1, w: 'Cách đầu tiên bị lỗi vì dấu «+» không cộng được chuỗi với số.' },
    { q: 'Vì sao «name[0]» bị báo lỗi?', a: ['Vì chuỗi đếm từ 1', 'Vì ký tự dài ngắn khác nhau nên không nhảy thẳng tới một vị trí được', 'Vì «name» là «let»'], c: 1, w: 'Nếu bạn chỉ cần ký tự đầu thì dùng «name.first».' }]
},
{
  id: 'optional', name: 'Optional', sum: 'Khi một giá trị có thể không có, và những cách lấy nó ra an toàn.',
  steps: [
    { t: 'Khai báo giá trị có thể không có', s: 'nil là gì', g: 'k', d: [`
Khách không gọi topping thì bạn lưu gì vào ô topping? Người thì để chuỗi rỗng, người thì ghi số -1, người lại viết chữ “không”. Quy ước nào cũng được, cho tới khi có ai đó quên kiểm tra và chương trình chạy sai.

Swift đưa hẳn chuyện “không có” vào **kiểu** của giá trị để không ai quên được. Một «Int» bình thường thì **lúc nào cũng** có giá trị. Còn khi giá trị có thể vắng mặt, bạn thêm dấu hỏi vào sau kiểu: «Int?» là một số, hoặc là «nil», nghĩa là không có gì.`, swift({ run: 'nil' })`
var topping: String? = "Trân châu"
topping = nil          // khách đổi ý
print(topping as Any)`, `
Bạn có thể hình dung «Int?» như một chiếc hộp có thể đựng một số, cũng có thể rỗng. Muốn dùng con số thì phải mở hộp ra trước đã:`, swift({ title: 'Chưa mở hộp mà đã dùng', bad: "value of optional type 'Int?' must be unwrapped" })`
let discount: Int? = 5
print(discount + 1)`, `
~ Ly nào cũng có size nên «size» là «String». Topping thì ly có ly không, nên «topping» là «String?».

Ở nhiều ngôn ngữ khác, biến nào cũng có thể rỗng và bạn chỉ phát hiện khi chương trình crash. Trong Swift, kiểu không có dấu hỏi thì **chắc chắn** có giá trị, còn kiểu có dấu hỏi thì trình biên dịch sẽ bắt bạn xử lý trường hợp rỗng trước khi dùng.`] },
    { t: 'Lấy giá trị ra bằng if let', s: 'if let', g: 'm', d: [`
«if let» kiểm tra xem trong hộp có giá trị không, và nếu có thì lấy nó ra, đặt vào một hằng mới để bạn dùng.

Hằng mới này có kiểu «Int» chứ không còn là «Int?». Nhờ vậy, bên trong khối «if» bạn cộng trừ «cups» thoải mái mà không phải kiểm tra lại lần nào nữa.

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
Ngoài «if let», Swift còn hai cách mở hộp ngắn hơn nhiều:

- «a ?? b» lấy giá trị trong «a», nếu «a» rỗng thì lấy «b» thay vào.
- «a!» mở thẳng hộp ra vì bạn tin chắc bên trong có giá trị. Nếu bạn tin nhầm, chương trình **crash**.`, swift({ run: 'Không topping' })`
let topping: String? = nil
print(topping ?? "Không topping")`, swift({ title: 'Mở ép một hộp rỗng', crash: 'Unexpectedly found nil' })`
let topping: String? = nil
print(topping!)`, `
! Mỗi lần viết «!» là bạn tự đứng ra bảo đảm, trình biên dịch không kiểm tra giúp nữa. Có thể hôm nay giá trị luôn có mặt thật, nhưng tuần sau một người khác sửa code ở nơi khác và app của khách bỗng dưng tắt ngang. Khi «??» hoặc «if let» dùng được, bạn hãy chọn chúng.`],
      v: ['tabs', { title: 'Một hộp, hai cách mở', tabs: [
        { name: 'có, ??', s: { box: 'Thạch', r: 'Thạch' }, n: 'Trong hộp đã có giá trị nên vế phải không được dùng tới.' },
        { name: 'nil, ??', s: { box: 'nil', r: 'Không topping' }, n: 'Hộp rỗng nên Swift lấy giá trị thay thế.' },
        { name: 'có, !', s: { box: 'Thạch', r: 'Thạch' }, n: 'Lần này chạy được, nhưng chỉ vì may là trong hộp có giá trị.' },
        { name: 'nil, !', s: { box: 'nil', r: 'crash' }, n: 'Chương trình dừng ngay với thông báo «Unexpectedly found nil while unwrapping an Optional value».' }] }] },
    { t: 'Nên lấy giá trị ra bằng cách nào', s: 'Chọn cách lấy', g: 't', d: [`
Bạn trả lời vài câu hỏi bên cạnh là ra cách phù hợp. Trong code thật, bạn sẽ gặp nhiều nhất là «??», khi có sẵn một giá trị mặc định hợp lý, và «guard let» ở đầu hàm.

Sơ đồ có nhắc trước hai cách bạn chưa học:

- «guard let» dùng để thoát khỏi hàm sớm khi thiếu dữ liệu, sẽ có ở chương Hàm.
- «?.» dùng để gọi tiếp vào bên trong nếu có giá trị, sẽ có ở chương Optional chaining.`, book('thebasics#Optionals', 'Optionals')],
      v: ['decide', { title: 'Mở optional thế nào?', nodes: {
        start: { q: 'Khi rỗng, có giá trị nào thay vào hợp lý không?', y: 'thay', n: 'b' }, thay: { r: '??', d: '«let size = chosen ?? "M"»' },
        b: { q: 'Thiếu giá trị này thì cả hàm không làm tiếp được?', y: 'guard', n: 'c' }, guard: { r: 'guard let', d: 'Hàm thoát sớm, còn phần sau dùng giá trị như bình thường.' },
        c: { q: 'Bạn chỉ muốn đọc hay gọi một phần bên trong?', y: 'chain', n: 'd' }, chain: { r: '?.', d: '«topping?.count» cho ra «nil» nếu «topping» rỗng.' },
        d: { q: 'Nếu rỗng thì chắc chắn là do bạn viết sai code?', y: 'bang', n: 'iflet' }, bang: { r: '!', d: 'Bạn chấp nhận crash. Trước khi dùng hãy tự hỏi lại một lần nữa.' }, iflet: { r: 'if let', d: 'Có giá trị thì làm một việc, không có thì làm việc khác.' } } }] }],
  quiz: [
    { q: '«Int("12a")» trả về gì?', a: ['12', 'nil', 'Lỗi biên dịch'], c: 1, w: 'Trong chuỗi có một chữ cái, nên cả chuỗi không đổi thành số được.' },
    { q: '«let a: Int? = 4». «a ?? 0» có kiểu gì?', a: ['Int?', 'Int', 'Any'], c: 1, w: 'Trường hợp rỗng đã có số 0 thay vào, nên kết quả chắc chắn là một số và không còn dấu hỏi.' },
    { q: 'Khi nào «a!» làm chương trình dừng?', a: ['Khi «a» bằng 0', 'Khi «a» là «nil»', 'Khi «a» là «let»'], c: 1, w: 'Số 0 vẫn là một giá trị bình thường. Chỉ «nil» mới có nghĩa là không có gì.' },
    { q: '«var name: String?». Muốn in tên, rỗng thì in “Khách lạ”. Cách nào hợp nhất?', a: ['print(name!)', 'print(name ?? "Khách lạ")', 'print(name)'], c: 1, w: 'Khi có sẵn giá trị thay thế hợp lý thì «??» vừa ngắn vừa không thể crash. Còn «print(name)» sẽ in ra cả chữ «Optional(...)».' }]
},
{
  id: 'bo-suu-tap', name: 'Array, Set và Dictionary', sum: 'Array, Set, Dictionary khác nhau ra sao và khi nào dùng loại nào.',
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
    { t: 'Set không chứa phần tử trùng nhau', s: 'Set', g: 'k', d: [`
**Set** giữ các phần tử **không trùng nhau** và **không theo thứ tự nào**. Bạn mất thứ tự, nhưng được một điểm rất đáng giá: hỏi xem một phần tử có trong đó hay không gần như tức thì, dù Set chứa cả triệu phần tử.

~ Ở quầy có dán danh sách khách quen. An tới mười lần thì trên đó vẫn chỉ có một cái tên An, và nhân viên liếc qua là biết ngay.

Array cũng có «contains», nhưng nó phải dò **từng phần tử một**. Với một mảng 10.000 món, hỏi 10.000 lần là tới 100 triệu phép so sánh. Để làm nhanh được như vậy, Set yêu cầu phần tử phải «Hashable» (chương 23). Số và chuỗi thì có sẵn khả năng này rồi.`, swift({ run: '2\ntrue' })`
var fans: Set = ["An", "Bình", "An"]
print(fans.count)          // An chỉ tính một lần
print(fans.contains("An"))
fans.insert("Chi")`, `
Bạn nhớ ghi chữ «Set» khi khai báo, nếu không Swift sẽ hiểu «["An", "Bình"]» là một Array.

! Vì không có thứ tự nên mỗi lần chạy, Set có thể in ra một kiểu khác. Cần đúng thứ tự thì gọi «sorted()», bạn sẽ nhận về một Array đã xếp.`],
      v: ['tabs', { title: 'Phép toán giữa hai Set', tabs: [
        { name: 'intersection', s: { r: ['olong', 'matcha'] }, n: '«an.intersection(binh)» lấy những món cả hai cùng thích.' },
        { name: 'union', s: { r: ['đào', 'olong', 'matcha', 'dâu'] }, n: '«an.union(binh)» lấy tất cả, món nào cũng chỉ xuất hiện một lần.' },
        { name: 'subtracting', s: { r: ['đào'] }, n: '«an.subtracting(binh)»: món chỉ An thích.' },
        { name: 'symmetricDifference', s: { r: ['đào', 'dâu'] }, n: '«an.symmetricDifference(binh)» lấy những món chỉ một trong hai người thích.' }] }] },
    { t: 'Dictionary tra giá trị theo khoá', s: 'Dictionary', g: 'k', d: [`
**Dictionary** nối mỗi **khoá** với một **giá trị**, giống như bảng giá nối tên món với số tiền. Kiểu của nó viết là «[String: Int]».

Mỗi lần tra một khoá, bạn nhận về **optional**, vì khoá đó có thể không có trong bảng. Muốn xoá một khoá, bạn gán «nil» cho nó.

Lấy sai vị trí trong Array thì crash, còn tra khoá lạ trong Dictionary lại chỉ ra «nil». Swift đối xử khác nhau vì khoá thường đến **từ bên ngoài**, chẳng hạn từ chữ khách gõ, nên không tìm thấy là chuyện bình thường chứ không hẳn code của bạn viết sai.

Bạn cũng có thể đưa giá trị thay thế ngay lúc tra: «prices["Đào", default: 0]». Cách này đặc biệt tiện khi đếm, chỉ cần viết «count[name, default: 0] += 1».

! Giống Set, Dictionary không có thứ tự. Duyệt bằng «for» thì mỗi lần chạy các cặp có thể hiện ra theo một thứ tự khác.`],
      v: ['trace', { title: 'Bảng giá', code: swift({ run: 'Optional(35)\nnil\n40' })`
var prices = ["Olong": 35, "Đào": 40]
print(prices["Olong"] as Any)
print(prices["Dâu"] as Any)
prices["Dâu"] = 45
prices["Olong"] = nil
print(prices["Đào"] ?? 0)`, frames: [
        { l: [1], s: { p: { Olong: 35, 'Đào': 40 } }, n: 'Khoá là tên món, còn giá trị là giá tiền tính bằng nghìn đồng.' },
        { l: [2], s: { p: { Olong: 35, 'Đào': 40 }, got: '35' }, o: 'Optional(35)', n: 'Tìm thấy rồi, nhưng kết quả vẫn nằm trong hộp optional.' },
        { l: [3], s: { p: { Olong: 35, 'Đào': 40 }, got: 'nil' }, o: 'nil', n: 'Bảng không có khoá này. Chương trình không crash mà trả về «nil».' },
        { l: [4], s: { p: { Olong: 35, 'Đào': 40, 'Dâu': 45 } }, n: 'Gán vào một khoá chưa có nghĩa là thêm mới.' },
        { l: [5], s: { p: { 'Đào': 40, 'Dâu': 45 } }, n: 'Gán «nil» là xoá.' },
        { l: [6], s: { p: { 'Đào': 40, 'Dâu': 45 }, got: '40' }, o: '40', n: '«??» mở hộp và có sẵn giá trị thay thế nếu rỗng.' }] }] },
    { t: 'Khi nào dùng Array, Set hay Dictionary', s: 'Chọn loại nào', g: 't', d: [`
Bạn hãy nghĩ xem mình sẽ **tìm** dữ liệu bằng cách nào: theo vị trí, theo một khoá, hay chỉ cần biết nó có ở trong hay không. Trả lời được câu đó là chọn được loại.

Dù chọn loại nào thì cả ba đều là **giá trị**. Gán sang một biến khác là bạn có một bản riêng, sửa bản này không đụng tới bản kia. Chương 12 sẽ nói kỹ hơn về chuyện này.`, book('collectiontypes', 'Collection Types')],
      v: ['decide', { title: 'Array, Set hay Dictionary?', nodes: {
        start: { q: 'Bạn có tra dữ liệu theo một khoá, như tên hay mã không?', y: 'dic', n: 'b' }, dic: { r: 'Dictionary', d: 'Ví dụ tra giá theo tên món, tra khách theo số điện thoại.' },
        b: { q: 'Thứ tự có quan trọng, hoặc có cho phép trùng không?', y: 'arr', n: 'c' }, arr: { r: 'Array', d: 'Ví dụ hàng khách đang đợi, danh sách món trong đơn.' },
        c: { q: 'Bạn có thường xuyên phải hỏi “có trong đó chưa” không?', y: 'set', n: 'arr2' }, set: { r: 'Set', d: 'Ví dụ các mã giảm giá đã dùng.' }, arr2: { r: 'Array', d: 'Nếu không có yêu cầu gì đặc biệt, bạn cứ dùng Array.' } } }] }],
  quiz: [
    { q: 'Tra một khoá không có trong Dictionary thì sao?', a: ['Crash', 'Nhận «nil»', 'Nhận chuỗi rỗng'], c: 1, w: 'Array thì khác, lấy quá cuối mảng là crash.' },
    { q: 'Muốn bỏ các món trùng trong một mảng, nhanh nhất là?', a: ['Set(menu)', 'menu.removeAll()', 'menu.first'], c: 0, w: 'Đưa vào Set thì các phần tử trùng tự mất đi, nhưng thứ tự ban đầu cũng mất theo.' },
    { q: 'Vì sao «let menu = []» bị báo lỗi?', a: ['Mảng không được rỗng', 'Swift không biết phần tử thuộc kiểu gì', 'Phải dùng «var»'], c: 1, w: 'Bạn phải ghi rõ kiểu: «let menu: [String] = []».' },
    { q: 'Có 50.000 mã giảm giá đã dùng. Mỗi đơn hàng phải hỏi “mã này dùng chưa?”. Lưu bằng gì?', a: ['Array, vì có «contains»', 'Set', 'Dictionary, giá trị để trống'], c: 1, w: 'Ở đây chỉ cần biết mã có trong danh sách hay không, thứ tự không quan trọng. Set trả lời gần như tức thì, còn Array phải dò từng mã một.' }]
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

Vài cách viết bạn sẽ dùng nhiều:

- Chỉ muốn lặp ba lần, không cần biến đếm: «for _ in 1...3».
- Cần cả vị trí lẫn phần tử: «for (i, name) in menu.enumerated()».
- Muốn nhảy cách quãng: «stride(from: 0, to: 10, by: 2)».
- Chỉ lấy phần tử thoả một điều kiện: thêm «where» ngay trên dòng «for».`],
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
- «break» thoát hẳn khỏi vòng lặp.
- «continue» bỏ phần còn lại của lượt này và sang lượt kế tiếp.

! Trong vòng «while» phải có một dòng đưa nó tới gần lúc dừng. Ở mô phỏng bên cạnh, nếu bạn bỏ dòng «stock -= 1» thì vòng lặp sẽ chạy mãi không dứt.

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
    { q: '«continue» làm gì?', a: ['Thoát vòng lặp', 'Bỏ phần còn lại của lượt này, sang lượt sau', 'Chạy lại lượt này'], c: 1, w: 'Muốn thoát hẳn vòng lặp thì dùng «break».' },
    { q: 'Vòng nào chạy ít nhất một lần?', a: ['while', 'repeat-while', 'for-in'], c: 1, w: 'Nó chạy phần thân trước rồi mới kiểm tra điều kiện.' }]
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
    { q: 'Vì sao switch trên «String» hầu như luôn cần «default»?', a: ['Vì có vô số chuỗi, không liệt kê hết được', 'Vì chuỗi so sánh chậm', 'Vì chuỗi là optional'], c: 0, w: 'Với «Bool» hay enum (chương 11), bạn liệt kê hết được các giá trị nên không cần «default».' },
    { q: 'Hai case cùng khớp thì chạy case nào?', a: ['Cả hai', 'Case đứng trên', 'Case cụ thể hơn'], c: 1, w: 'Swift thử từ trên xuống, vì vậy bạn nên đặt case cụ thể lên trước.' },
    { q: 'Một «switch» trên enum có đủ mọi case. Vì sao không nên thêm «default»?', a: ['Vì «default» chạy chậm', 'Vì sau này thêm case mới, trình biên dịch sẽ không nhắc bạn xử lý', 'Vì Swift không cho phép'], c: 1, w: 'Nếu có «default», case mới sẽ lặng lẽ rơi vào đó. Không có «default» thì trình biên dịch báo lỗi ở đúng nơi bạn cần sửa.' }]
});
