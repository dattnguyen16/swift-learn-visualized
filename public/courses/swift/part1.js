part('Nền tảng',
{
  id: 'bat-dau', name: 'Trước khi bắt đầu', sum: 'Toàn cảnh khoá học, những gì cần biết trước, và chỗ để chạy thử code.',
  steps: [
    { t: 'Swift trong một hình', s: 'Toàn cảnh', g: 'k', d: [`
**Swift** là ngôn ngữ của Apple cho iPhone, Mac và cả server. Ý tưởng xuyên suốt của nó: **lỗi bắt được lúc biên dịch thì đừng để tới lúc chạy**. Vì vậy Swift hay “khó tính” ở những chỗ ngôn ngữ khác bỏ qua. Mỗi lần khó tính đều có lý do, và khoá này sẽ nói rõ lý do đó.

Mọi thứ xoay quanh năm ý:

- **Optional**: giá trị có thể không có, và Swift bắt bạn xử lý chuyện đó.
- **Hàm và closure**: đoạn code đặt tên hoặc không, chuyền tay nhau được.
- **struct**: mỗi người cầm một bản riêng.
- **class**: nhiều người cùng cầm một món.
- **protocol**: bản cam kết mà nhiều kiểu cùng làm theo.

~ Ly trà, phiếu công thức, thẻ thành viên, quầy pha chế. Tiệm này theo bạn tới hết khoá.`] },
    { t: 'Bạn cần biết gì trước', s: 'Cần biết trước', g: 'q', d: [`
Khoá này dành cho người đã lập trình bằng **một ngôn ngữ bất kỳ**. Bạn chỉ cần hiểu bốn thứ: biến, điều kiện, vòng lặp, hàm. Chưa cần biết gì về Swift hay làm app.

Thử bốn câu bên cạnh. Code viết bằng Swift nhưng ý tưởng ngôn ngữ nào cũng có. Sai từ hai câu trở lên thì nên học một khoá lập trình nhập môn trước.`],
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
print(total)     // in ra 6`, yes: true, why: 'Vòng lặp lần lượt cộng 1, 2 và 3.' },
        { code: swift({ solo: 1, run: '10' })`
func double(x: Int) -> Int {
    return x * 2
}
print(double(x: 5))   // in ra 25`, yes: false, why: 'Hàm nhân đôi, nên 5 thành 10.' }] }] },
    { t: 'Một chương trình Swift đầu tiên', s: 'Chương trình đầu', g: 'c', d: [`
Swift là ngôn ngữ **biên dịch**: «swiftc» đọc cả tệp, kiểm tra kiểu của từng dòng, rồi mới tạo ra chương trình. Sai một chỗ thì không dòng nào được chạy. Python hay JavaScript thì khác: dòng sai chỉ lộ ra khi chạy tới nó, có khi là trên máy của khách.

~ Kiểm cả tờ đơn trước khi pha. Có món không tồn tại thì trả đơn lại ngay, không đợi pha được nửa ly mới biết.

Không cần dấu chấm phẩy, không cần hàm «main». Trong «main.swift», code chạy từ dòng đầu tới dòng cuối.

«\\(...)» đặt trong chuỗi sẽ được thay bằng giá trị bên trong. «print» in ra một dòng.`],
      v: ['trace', { title: 'Tính tiền một đơn', code: swift({ run: 'Trà olong: 70000đ' })`
let name = "Trà olong"
let price = 35_000
var quantity = 1
quantity += 1
print("\(name): \(price * quantity)đ")`, frames: [
        { l: [1], s: { name: 'Trà olong' }, n: '«let» đặt tên cho một giá trị không đổi.' },
        { l: [2], s: { name: 'Trà olong', price: 35000 }, n: 'Dấu gạch dưới chỉ để dễ đọc số, Swift bỏ qua nó.' },
        { l: [3], s: { name: 'Trà olong', price: 35000, quantity: 1 }, n: '«var» đặt tên cho một giá trị đổi được.' },
        { l: [4], s: { name: 'Trà olong', price: 35000, quantity: 2 }, n: 'Thêm một ly.' },
        { l: [5], s: { name: 'Trà olong', price: 35000, quantity: 2 }, o: 'Trà olong: 70000đ', n: 'Tính trong ngoặc trước, rồi ghép vào chuỗi.' }] }] },
    { t: 'Chỗ để chạy thử code', s: 'Dự án tập', g: 'm', d: [`
Đọc suông rất chóng quên. Hãy tạo một dự án tập: trong Xcode chọn **File → New → Project → macOS → Command Line Tool**, rồi vào Build Settings đặt **Swift Language Version** thành **Swift 6**.

Dán đoạn này vào «main.swift» và chạy để kiểm tra.`,
      swift({ title: 'Kiểm tra dự án tập', run: 'Xin chào Swift 6' })`
#if swift(>=6)
print("Xin chào Swift 6")
#else
print("Dự án đang ở chế độ Swift 5")
#endif`, `
Không dùng Xcode thì mở Terminal và gõ «swiftc -swift-version 6 main.swift -o thu && ./thu».

- Nút **Sao chép** lấy đoạn code kèm những kiểu phụ nó cần. Dán vào «main.swift» trống là chạy được.
- Nhãn **Cố ý sai** nghĩa là đoạn đó phải báo lỗi, hoặc dừng giữa chừng. Bài sẽ nói vì sao.
- Nhãn **Trong app mới** nói đoạn đó khác thế nào trong dự án app tạo từ Xcode 26 trở lên.`, book('aboutswift', 'About Swift', 'guidedtour', 'A Swift Tour')] }],
  quiz: []
},
{
  id: 'hang-bien', name: 'Hằng, biến và kiểu', sum: 'let, var, và cách Swift tự biết kiểu của giá trị.',
  steps: [
    { t: 'let là mặc định, var khi cần đổi', s: 'let và var', g: 'k', d: [`
Rất nhiều lỗi khó tìm bắt đầu từ một giá trị bị đổi ở chỗ bạn không ngờ. Swift bắt bạn nói trước: thứ này có được đổi hay không.

- «let» tạo **hằng**: gán một lần rồi thôi.
- «var» tạo **biến**: gán lại được.

Hãy viết «let» trước, chỉ đổi sang «var» khi thật sự phải sửa. Người đọc thấy «let» là biết giá trị này không đổi ở đâu nữa.

Lỡ viết «var» mà không sửa lần nào, trình biên dịch sẽ nhắc bạn đổi sang «let».

~ Tên tiệm khắc trên biển gỗ, số ly đã bán viết trên bảng phấn. Khắc hay viết phấn là chọn ngay từ đầu.`,
      swift({ title: 'Gán lại cho let', bad: "cannot assign to value: 'shop' is a 'let' constant" })`
let shop = "Tiệm Mây"
shop = "Tiệm Nắng"`],
      v: ['trace', { title: 'Hai loại tên', at: 3, code: swift({ run: 'Tiệm Mây: 3 ly' })`
let shop = "Tiệm Mây"
var cups = 0
cups = 1
cups += 2
print("\(shop): \(cups) ly")`, frames: [
        { l: [1], s: { shop: 'Tiệm Mây' }, n: '«shop» bị khoá ngay sau khi gán.' },
        { l: [2], s: { shop: 'Tiệm Mây', cups: 0 }, n: '«cups» bắt đầu từ 0.' },
        { l: [3], s: { shop: 'Tiệm Mây', cups: 1 }, n: 'Gán lại, không viết «var» lần nữa.' },
        { l: [4], s: { shop: 'Tiệm Mây', cups: 3 }, n: '«+=» là cộng rồi gán.' },
        { l: [5], s: { shop: 'Tiệm Mây', cups: 3 }, o: 'Tiệm Mây: 3 ly', n: 'Đọc thì cái nào cũng đọc được.' }] }] },
    { t: 'Swift tự suy ra kiểu', s: 'Suy ra kiểu', g: 'c', d: [`
Giá trị nào cũng có **kiểu**, xác định lúc biên dịch và không bao giờ đổi. Bạn thường không phải viết ra, vì Swift nhìn vế phải để đoán. Đó là **type inference**.

Chỉ cần viết ra trong hai trường hợp: Swift đoán khác ý bạn, như dòng dưới, hoặc chưa có giá trị nào để đoán, như một mảng rỗng.

Cần chỉ rõ thì viết sau dấu hai chấm:`,
      swift({ run: '4.0' })`
let rating: Double = 4   // muốn Double, không phải Int
print(rating)`, `
! Đoán kiểu **không** có nghĩa là kiểu thay đổi được như trong JavaScript hay Python. «var cups = 3» là «Int» mãi mãi, chỉ là bạn khỏi phải viết ra.

Kiểu đã định rồi thì không nhét kiểu khác vào được:`,
      swift({ bad: "cannot assign value of type 'String' to type 'Int'" })`
var cups = 3
cups = "ba"`],
      v: ['tabs', { title: 'Swift đoán ra kiểu gì?', tabs: [
        { name: '3', s: { v: '3', t: 'Int' }, n: 'Số nguyên thì là «Int».' },
        { name: '3.0', s: { v: '3.0', t: 'Double' }, n: 'Có phần thập phân thì là «Double», không phải «Float».' },
        { name: '"ba"', s: { v: '"ba"', t: 'String' }, n: 'Chữ trong nháy kép là «String». Một ký tự như «"a"» cũng vẫn là «String».' },
        { name: 'true', s: { v: 'true', t: 'Bool' }, n: 'Chỉ «true» và «false» là «Bool». Số 1 không thay cho «true» được.' }] }] },
    { t: 'Tuple: gộp vài giá trị', s: 'Tuple', g: 'k', d: [`
Hàm chỉ trả về **một** giá trị. Nhưng “món rẻ nhất và món đắt nhất” là hai. Tạo hẳn một kiểu mới cho một lần dùng thì quá tay.

**Tuple** gộp vài giá trị thành một, mỗi phần có thể một kiểu khác nhau. Tiện khi hàm muốn trả về hai thứ.`,
      swift({ run: 'Olong\n2\nOlong x2' })`
let order = (name: "Olong", quantity: 2)
print(order.name)
print(order.quantity)

let (drink, count) = order   // tách ra hai hằng
print("\(drink) x\(count)")`, `
Không cần một phần nào đó thì thay bằng dấu gạch dưới: «let (drink, _) = order».

! Tuple hợp với việc gộp tạm. Dữ liệu dùng ở nhiều nơi thì nên tạo kiểu riêng bằng «struct», ở chương 12.`, book('thebasics', 'The Basics')] }],
  quiz: [
    { q: 'Tạo «let price = 35», rồi muốn tăng giá bằng «price += 5». Chuyện gì xảy ra?', a: ['Chạy bình thường', 'Lỗi biên dịch', 'Chạy tới đó thì crash'], c: 1, w: 'Swift phát hiện từ lúc biên dịch. Muốn sửa thì dùng «var».' },
    { q: '«let x = 5.0» có kiểu gì?', a: ['Int', 'Float', 'Double'], c: 2, w: 'Số thập phân mặc định là «Double».' },
    { q: 'Vì sao nên viết «let» trước?', a: ['Vì chạy nhanh hơn hẳn', 'Vì người đọc biết ngay nó không đổi, và Swift giữ lời hứa đó', 'Vì «var» sắp bị bỏ'], c: 1, w: 'Ít thứ thay đổi thì ít chỗ phải dò khi có lỗi.' },
    { q: '«var cups = 3», dòng sau viết «cups = 2.5». Kết quả?', a: ['«cups» thành 2.5', '«cups» thành 2', 'Lỗi biên dịch'], c: 2, w: '«cups» là «Int» từ lúc khai báo. «var» cho đổi **giá trị**, không cho đổi **kiểu**.' }]
},
{
  id: 'so', name: 'Số và toán tử', sum: 'Đổi kiểu số, chia lấy dư, khoảng giá trị và tràn số.',
  steps: [
    { t: 'Int và Double không tự trộn', s: 'Đổi kiểu số', g: 'v', d: [`
Nhiều ngôn ngữ âm thầm đổi số nguyên thành số thập phân. Swift thì không, vì đổi ngầm dễ mất dữ liệu mà không ai biết.

Quy tắc cần nhớ: Swift chọn kiểu giúp **số viết thẳng** như 3 hay 2.5, nhưng không bao giờ tự đổi kiểu của **biến**. Muốn đổi thì viết ra, để người đọc thấy đúng chỗ có thể mất phần lẻ.`,
      swift({ bad: "binary operator '*' cannot be applied to operands of type 'Int' and 'Double'" })`
let price = 35_000
let rate = 0.9
print(price * rate)`,
      swift({ title: 'Đổi rõ ràng', run: '31500.0\n31500' })`
let price = 35_000
let rate = 0.9
let total = Double(price) * rate
print(total)
print(Int(total))   // bỏ phần thập phân`, `
! «Int(3.9)» là 3: phần thập phân bị cắt, không làm tròn. Muốn làm tròn thì dùng «3.9.rounded()».

! Đừng giữ tiền bằng «Double». Máy lưu 0.1 không chính xác tuyệt đối, nên «0.1 + 0.2» ra «0.30000000000000004». Dùng số nguyên (đồng, xu) như trong khoá này, hoặc kiểu «Decimal».`],
      v: ['sorter', { title: 'Biên dịch được không?', ask: 'Đoạn này biên dịch được không?', yes: 'Được', no: 'Lỗi', items: [
        { code: swift({ solo: 1, run: '7.5' })`
print(3 * 2.5)`, yes: true, why: 'Số viết thẳng chưa có kiểu cố định, nên «3» được hiểu luôn là «Double».' },
        { code: swift({ solo: 1, bad: 'cannot be applied' })`
let cups = 3
print(cups * 2.5)`, yes: false, why: '«cups» đã là «Int». Phải viết «Double(cups) * 2.5».' },
        { code: swift({ solo: 1, run: '2' })`
print(Int(2.99))`, yes: true, why: 'Được, và in ra 2 vì phần thập phân bị cắt.' }] }] },
    { t: 'Toán tử hay dùng', s: 'Toán tử', g: 't', d: [`
Phần lớn giống các ngôn ngữ khác. Vài điểm nên để ý:

- «/» giữa hai «Int» cho ra «Int», phần dư bị bỏ.
- «%» là số dư, mang dấu của số bị chia.
- Không có «++» và «--». Viết «+= 1».
- «=» không trả về giá trị, nên lỡ viết «if x = 5» sẽ bị báo lỗi ngay.
- Phép toán ba ngôi «a ? b : c» và các phép «&&», «||», «!» như thường lệ.

Điểm đầu tiên gây lỗi nhiều nhất. Tính phần trăm bằng «done / total * 100» với hai «Int» sẽ ra 0 cho tới tận lúc xong, vì «3 / 10» đã là 0 rồi. Nhân trước, chia sau: «done * 100 / total».`],
      v: ['tabs', { title: 'Đoán trước kết quả', tabs: [
        { name: '7 / 2', s: { e: '7 / 2', r: '3' }, n: 'Hai vế đều là «Int» nên bỏ phần dư.' },
        { name: '7.0 / 2', s: { e: '7.0 / 2', r: '3.5' }, n: 'Có một vế là «Double», số 2 viết thẳng cũng thành «Double».' },
        { name: '7 % 2', s: { e: '7 % 2', r: '1' }, n: '7 chia 2 dư 1. Hay dùng để biết chẵn lẻ.' },
        { name: '-7 % 2', s: { e: '-7 % 2', r: '-1' }, n: 'Dấu đi theo số bị chia. Python cho ra 1, Swift cho ra -1.' }] }] },
    { t: 'Tràn số thì dừng, không sai âm thầm', s: 'Tràn số', g: 'v', d: [`
«Int» chứa được số tới khoảng 9 tỉ tỉ, nên hiếm khi tràn. Các kiểu nhỏ như «UInt8» chỉ tới 255. Vượt quá thì Swift **dừng chương trình** thay vì cho ra một số vô lý.

Vì sao dừng lại tốt hơn? Chương trình dừng thì bạn biết ngay hôm nay. Còn một số tiền âm vô lý lặng lẽ lưu xuống thì có khi mấy tháng sau mới lộ ra, và không ai nhớ nó từ đâu tới.

Nếu thật sự muốn quay vòng, dùng toán tử có dấu «&»: «&+», «&-», «&*».

**Khoảng giá trị** cũng có toán tử riêng, sẽ gặp lại ở vòng lặp:

- «1...5» gồm cả 1 và 5.
- «0..<5» gồm 0 tới 4, không có 5.`, book('basicoperators', 'Basic Operators', 'advancedoperators', 'Overflow Operators')],
      v: ['trace', { title: 'Bộ đếm một byte', code: swift({ crash: 'Program crashed' })`
var counter: UInt8 = 254
counter += 1
print(counter)
print(counter &+ 1)
counter += 1
print("Không bao giờ tới đây")`, frames: [
        { l: [1], s: { v: 254 }, n: '«UInt8» là số nguyên không âm, dài 8 bit: từ 0 tới 255.' },
        { l: [2, 3], s: { v: 255, add: '+ 1' }, o: '255', n: 'Đúng giá trị lớn nhất.' },
        { l: [4], s: { v: 255, add: '&+ 1', wrap: 1 }, o: '0', n: '«&+» cố ý quay vòng: kết quả là 0. «counter» vẫn là 255.' },
        { l: [5], s: { v: 255, add: '+ 1', bad: 1 }, n: '«+» thường thì **crash** ngay tại đây. Thà dừng còn hơn tính sai tiền.' }] }] }],
  quiz: [
    { q: '«let a = 10, b = 4». «a / b» bằng mấy?', a: ['2.5', '2', '3'], c: 1, w: 'Hai «Int» chia nhau cho ra «Int», phần dư bị bỏ.' },
    { q: 'Có «cups: Int» và «price: Double». Viết thế nào để nhân?', a: ['cups * price', 'Double(cups) * price', '(Double) cups * price'], c: 1, w: 'Đổi kiểu bằng cách gọi tên kiểu như một hàm.' },
    { q: '«0..<3» gồm những số nào?', a: ['0, 1, 2', '0, 1, 2, 3', '1, 2'], c: 0, w: 'Dấu «<» nghĩa là không lấy số cuối.' },
    { q: '«let done = 3, total = 10» (đều là «Int»). «done / total * 100» bằng mấy?', a: ['30', '0', '0.3'], c: 1, w: '«3 / 10» chia nguyên ra 0, rồi 0 × 100 vẫn là 0. Viết «done * 100 / total» thì ra 30.' }]
},
{
  id: 'chuoi', name: 'Chuỗi và ký tự', sum: 'Ghép chuỗi, đếm ký tự, và vì sao không viết được s[0].',
  steps: [
    { t: 'Ghép giá trị vào chuỗi', s: 'Ghép chuỗi', g: 'm', d: [`
Cách thường dùng nhất là «\\(...)», gọi là **string interpolation**. Trong ngoặc đặt được cả phép tính.

Dấu «+» chỉ nối «String» với «String», đúng quy tắc “không đổi ngầm” ở chương trước. «"Hết " + 70000» là lỗi biên dịch, còn «\\(...)» thì nhận mọi kiểu.`,
      swift({ run: 'Olong size L\nHết 70000đ\nOlong!' })`
let name = "Olong"
var label = name + " size L"
print(label)
print("Hết \(35_000 * 2)đ")

label = name
label.append("!")
print(label)`, `
Chuỗi nhiều dòng đặt trong ba dấu nháy kép. Khoảng thụt vào tính theo dấu đóng:`,
      swift({ run: 'Tiệm Mây\n  Olong x2' })`
let bill = """
    Tiệm Mây
      Olong x2
    """
print(bill)`] },
    { t: 'Một ký tự là thứ mắt nhìn thấy', s: 'Đếm ký tự', g: 'c', d: [`
«String» là một dãy «Character». Một «Character» là thứ mắt bạn thấy là **một chữ**, dù máy lưu nó bằng nhiều byte.

Vì vậy «count» cho con số bạn mong đợi, kể cả với tiếng Việt và emoji:`,
      swift({ run: '3\n4\ntrue' })`
let word = "Trà"
print(word.count)
print(word.utf8.count)
print(word.contains("à"))`, `
«Array(word)» hoặc «for ch in word» cho bạn từng ký tự một.

Hỏi độ dài của «"👨‍👩‍👧"», JavaScript trả lời 8, Python trả lời 5, Swift trả lời 1, đúng như người dùng nhìn thấy. Cái giá phải trả: «count» phải đi từ đầu tới cuối chuỗi mới biết. Chỉ muốn biết chuỗi có rỗng không thì dùng «isEmpty».`],
      v: ['tabs', { title: 'Số chữ và số byte', tabs: [
        { name: 'Tra', s: { v: 'Tra', n: 3, b: 3 }, n: 'Chữ không dấu: mỗi chữ một byte.' },
        { name: 'Trà', s: { v: 'Trà', n: 3, b: 4 }, n: 'Chữ «à» tốn 2 byte, nhưng vẫn là một ký tự.' },
        { name: '🧋', s: { v: '🧋', n: 1, b: 4 }, n: 'Một emoji, 4 byte.' },
        { name: '👨‍👩‍👧', s: { v: '👨‍👩‍👧', n: 1, b: 18 }, n: 'Ba người ghép bằng ký tự nối vô hình: 18 byte, vẫn đếm là 1.' }] }] },
    { t: 'Vì sao không có s[0]', s: 'String.Index', g: 'c', d: [`
Các ký tự dài ngắn khác nhau, nên muốn tới ký tự thứ năm thì phải đi qua bốn ký tự trước. Swift không giấu chi phí đó: bạn phải xin một **String.Index** thay vì viết số.

~ Kệ xếp ly cùng cỡ thì tính được ngay ly thứ năm nằm ở đâu. Kệ ly to nhỏ lẫn lộn thì chỉ có cách đếm từ đầu.

Phần cắt ra là «Substring», dùng chung bộ nhớ với chuỗi gốc. Muốn giữ lâu thì đổi thành «String(...)».

! Chỉ cần đầu hoặc cuối chuỗi thì khỏi dùng index: «name.first», «name.prefix(3)», «name.dropFirst()», «name.hasPrefix("O")».`, book('stringsandcharacters', 'Strings and Characters')],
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
        { l: [4, 5], s: { i: 1, got: 'l' }, o: 'l', n: '«index(after:)» đi tới một bước. Muốn đi nhiều bước thì dùng «index(_:offsetBy:)».' },
        { l: [6, 7], s: { from: 0, got: 'long' }, o: 'long', n: '«second...» là từ đó tới hết.' }] }] }],
  quiz: [
    { q: '«"Đá".count» bằng mấy?', a: ['2', '4', 'Tuỳ máy'], c: 0, w: '«count» đếm ký tự nhìn thấy, không đếm byte.' },
    { q: 'Cách nào ghép số vào chuỗi?', a: ['"Có " + 3 + " ly"', '"Có \\(3) ly"', '"Có $3 ly"'], c: 1, w: 'Cách đầu lỗi vì không cộng được chuỗi với số.' },
    { q: 'Vì sao «name[0]» bị báo lỗi?', a: ['Vì chuỗi đếm từ 1', 'Vì ký tự dài ngắn khác nhau, không nhảy thẳng tới vị trí được', 'Vì «name» là «let»'], c: 1, w: 'Dùng «name.first» nếu chỉ cần ký tự đầu.' }]
},
{
  id: 'optional', name: 'Optional', sum: 'Giá trị có thể không có, và các cách mở ra an toàn.',
  steps: [
    { t: 'Có thể không có', s: 'nil là gì', g: 'k', d: [`
Khách không gọi topping. Bạn lưu gì vào ô topping? Chuỗi rỗng, số -1, hay chữ “không”? Mỗi người một quy ước, và chỉ cần một chỗ quên kiểm tra là chương trình sai.

Swift đưa chuyện “không có” vào thẳng **kiểu**, để không ai quên được.

Kiểu thường như «Int» **luôn** có giá trị. Muốn nói “có thể không có”, thêm dấu hỏi: «Int?». Lúc đó nó là số, hoặc là «nil».`,
      swift({ run: 'nil' })`
var topping: String? = "Trân châu"
topping = nil          // khách đổi ý
print(topping as Any)`, `
«Int?» giống một chiếc hộp: bên trong có thể có số, có thể rỗng. Phải mở hộp mới dùng được số.`,
      swift({ title: 'Chưa mở hộp mà đã dùng', bad: "value of optional type 'Int?' must be unwrapped" })`
let discount: Int? = 5
print(discount + 1)`, `
~ Ly nào cũng có size. Topping thì có ly có, có ly không. «size» là «String», «topping» là «String?».

Ở nhiều ngôn ngữ, biến nào cũng có thể rỗng và bạn chỉ biết khi chương trình crash. Swift chia hẳn thành hai loại: không có dấu hỏi thì **chắc chắn** có giá trị, có dấu hỏi thì trình biên dịch bắt bạn xử lý trường hợp rỗng.`] },
    { t: 'Mở hộp bằng if let', s: 'if let', g: 'm', d: [`
«if let» làm hai việc cùng lúc: hỏi xem có giá trị không, và nếu có thì đưa nó ra thành một hằng bình thường.

Vì sao phải đưa ra một hằng mới? Vì trong khối đó Swift cần một thứ chắc chắn có giá trị. «cups» ở bên trong là «Int» chứ không phải «Int?», nên cộng trừ thoải mái, không phải kiểm tra lại lần nào.

~ Mở nắp hộp xem. Có đồ thì lấy ra đặt lên bàn, từ đó dùng món đồ chứ không dùng cái hộp nữa.

Tên mới trùng tên cũ thì viết gọn: «if let topping { ... }».`],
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
        { l: [1], s: { text: '"3"' }, n: 'Khách gõ chữ, không phải số.' },
        { l: [2], s: { text: '"3"', box: 3, got: 'cups = 3' }, n: '«Int(...)» trả về «Int?» vì chữ có thể không phải là số. Ở đây có, nên «cups» là 3.' },
        { l: [3], s: { text: '"3"', box: 3, got: 'cups = 3' }, o: 'Mua 3 ly', n: 'Trong khối này «cups» là «Int» thường, không còn dấu hỏi.' },
        { l: [6, 7], s: { text: '"ba"', box: 'nil' }, n: 'Đổi không được nên là «nil». Khối «if» bị bỏ qua.' },
        { l: [9, 10], s: { text: '"ba"', box: 'nil' }, o: 'Không phải số', n: 'Chạy nhánh «else».' }] }] },
    { t: 'Giá trị thay thế và dấu chấm than', s: '?? và !', g: 'm', d: [`
- «a ?? b»: có thì lấy «a», rỗng thì lấy «b».
- «a!»: khẳng định chắc chắn có. Nói sai thì chương trình **crash**.`,
      swift({ run: 'Không topping' })`
let topping: String? = nil
print(topping ?? "Không topping")`,
      swift({ title: 'Mở ép một hộp rỗng', crash: 'Unexpectedly found nil' })`
let topping: String? = nil
print(topping!)`, `
! Mỗi dấu «!» là một lời hứa mà trình biên dịch không kiểm tra giúp. “Chỗ này chắc chắn có mà” đúng hôm nay, nhưng mai có người sửa chỗ khác là sai, và chương trình dừng trước mặt khách. Có «??» hoặc «if let» thay được thì luôn thay.`],
      v: ['tabs', { title: 'Một hộp, hai cách mở', tabs: [
        { name: 'có, ??', s: { box: 'Thạch', r: 'Thạch' }, n: 'Có giá trị thì vế phải không được dùng tới.' },
        { name: 'nil, ??', s: { box: 'nil', r: 'Không topping' }, n: 'Rỗng thì lấy giá trị thay thế.' },
        { name: 'có, !', s: { box: 'Thạch', r: 'Thạch' }, n: 'Lần này đúng, nhưng chỉ vì may mắn.' },
        { name: 'nil, !', s: { box: 'nil', r: 'crash' }, n: 'Chương trình dừng ngay: «Unexpectedly found nil while unwrapping an Optional value».' }] }] },
    { t: 'Chọn cách mở nào', s: 'Chọn cách mở', g: 't', d: [`
Trả lời vài câu bên cạnh là ra. Trong code thật, hai cách gặp nhiều nhất là «??» khi có giá trị mặc định hợp lý, và «guard let» ở đầu hàm.

Hai cách bạn sẽ học sau cũng có trong cây:

- «guard let» ở chương Hàm, để thoát sớm khi thiếu.
- «?.» ở chương Optional chaining, để gọi tiếp nếu có.`, book('thebasics#Optionals', 'Optionals')],
      v: ['decide', { title: 'Mở optional thế nào?', nodes: {
        start: { q: 'Có giá trị thay thế hợp lý khi rỗng không?', y: 'thay', n: 'b' }, thay: { r: '??', d: '«let size = chosen ?? "M"»' },
        b: { q: 'Thiếu nó thì cả hàm không làm tiếp được?', y: 'guard', n: 'c' }, guard: { r: 'guard let', d: 'Thoát sớm, phần sau dùng giá trị như bình thường.' },
        c: { q: 'Chỉ muốn đọc hay gọi một thứ bên trong?', y: 'chain', n: 'd' }, chain: { r: '?.', d: '«topping?.count» cho ra «nil» nếu «topping» rỗng.' },
        d: { q: 'Rỗng nghĩa là chính bạn viết sai?', y: 'bang', n: 'iflet' }, bang: { r: '!', d: 'Chấp nhận crash. Hãy tự hỏi lại lần nữa trước khi dùng.' }, iflet: { r: 'if let', d: 'Làm một việc khi có, việc khác khi không.' } } }] }],
  quiz: [
    { q: '«Int("12a")» trả về gì?', a: ['12', 'nil', 'Lỗi biên dịch'], c: 1, w: 'Chữ có một phần không phải số nên đổi không được.' },
    { q: '«let a: Int? = 4». «a ?? 0» có kiểu gì?', a: ['Int?', 'Int', 'Any'], c: 1, w: 'Đã có giá trị thay thế nên chắc chắn có số, không còn dấu hỏi.' },
    { q: 'Khi nào «a!» làm chương trình dừng?', a: ['Khi «a» bằng 0', 'Khi «a» là «nil»', 'Khi «a» là «let»'], c: 1, w: 'Số 0 vẫn là một giá trị. «nil» mới là không có gì.' },
    { q: '«var name: String?». Muốn in tên, rỗng thì in “Khách lạ”. Cách nào hợp nhất?', a: ['print(name!)', 'print(name ?? "Khách lạ")', 'print(name)'], c: 1, w: 'Có giá trị thay thế hợp lý thì «??» ngắn và không thể crash. «print(name)» in ra cả chữ «Optional(...)».' }]
},
{
  id: 'bo-suu-tap', name: 'Array, Set, Dictionary', sum: 'Ba loại bộ sưu tập và khi nào chọn loại nào.',
  steps: [
    { t: 'Array: có thứ tự', s: 'Array', g: 'k', d: [`
**Array** giữ các phần tử cùng kiểu, theo thứ tự, đếm từ 0. Kiểu viết là «[String]». Khai báo bằng «let» thì cả mảng không sửa được.`,
      swift({ title: 'Lấy quá cuối mảng', crash: 'Index out of range' })`
let menu = ["Olong", "Đào"]
print(menu[2])`, `
Không chắc có phần tử không thì dùng «menu.first», «menu.last»: chúng trả về optional.

Vì sao crash mà không trả về «nil»? Vì vị trí thường do **chính code của bạn** tính ra. Sai vị trí nghĩa là code sai, và Swift muốn bạn thấy ngay chỗ sai đó.

Mảng rỗng không có gì để Swift đoán kiểu, nên phải viết rõ: «var orders: [String] = []».`],
      v: ['trace', { title: 'Sửa thực đơn', at: 1, code: swift({ run: '3\nOlong\n["Trà sữa", "Đào"]' })`
var menu = ["Olong", "Đào"]
menu.append("Dâu")
print(menu.count)
print(menu[0])
menu[0] = "Trà sữa"
menu.removeLast()
print(menu)`, frames: [
        { l: [1], s: { menu: ['Olong', 'Đào'] }, n: 'Hai phần tử, vị trí 0 và 1.' },
        { l: [2, 3], s: { menu: ['Olong', 'Đào', 'Dâu'] }, o: '3', n: '«append» thêm vào cuối.' },
        { l: [4], s: { menu: ['Olong', 'Đào', 'Dâu'] }, o: 'Olong', n: 'Phần tử đầu ở vị trí 0.' },
        { l: [5], s: { menu: ['Trà sữa', 'Đào', 'Dâu'] }, n: 'Thay phần tử ở vị trí 0.' },
        { l: [6, 7], s: { menu: ['Trà sữa', 'Đào'] }, o: '["Trà sữa", "Đào"]', n: 'Bỏ phần tử cuối.' }] }] },
    { t: 'Set: không trùng', s: 'Set', g: 'k', d: [`
**Set** giữ các phần tử **không trùng nhau** và **không có thứ tự**. Đổi lại, hỏi “có trong đó không” rất nhanh, dù có hàng triệu phần tử.

~ Danh sách khách quen dán ở quầy. An tới mười lần vẫn chỉ một cái tên, và liếc một cái là biết An có trong đó không.

Array cũng có «contains», nhưng nó dò **từng phần tử một**. Mảng 10.000 món mà hỏi 10.000 lần là tới 100 triệu lần so sánh. Với Set, mỗi lần hỏi gần như tức thì. Điều kiện là phần tử phải «Hashable» (chương 23), số và chuỗi có sẵn.`,
      swift({ run: '2\ntrue' })`
var fans: Set = ["An", "Bình", "An"]
print(fans.count)          // An chỉ tính một lần
print(fans.contains("An"))
fans.insert("Chi")`, `
Swift hiểu «["An", "Bình"]» là Array nếu bạn không ghi «Set».

! In một Set ra thì thứ tự mỗi lần chạy có thể khác nhau. Cần thứ tự thì gọi «sorted()», nó trả về Array.`],
      v: ['tabs', { title: 'Phép toán giữa hai Set', tabs: [
        { name: 'intersection', s: { r: ['olong', 'matcha'] }, n: '«an.intersection(binh)»: món cả hai cùng thích.' },
        { name: 'union', s: { r: ['đào', 'olong', 'matcha', 'dâu'] }, n: '«an.union(binh)»: tất cả, mỗi món một lần.' },
        { name: 'subtracting', s: { r: ['đào'] }, n: '«an.subtracting(binh)»: món chỉ An thích.' },
        { name: 'symmetricDifference', s: { r: ['đào', 'dâu'] }, n: '«an.symmetricDifference(binh)»: món chỉ một trong hai người thích.' }] }] },
    { t: 'Dictionary: tra theo khoá', s: 'Dictionary', g: 'k', d: [`
**Dictionary** nối mỗi **khoá** với một **giá trị**. Kiểu viết là «[String: Int]».

Tra một khoá luôn trả về **optional**, vì khoá có thể không tồn tại. Gán «nil» là xoá khoá đó.

Array thì crash, Dictionary thì ra optional, vì khoá thường đến **từ bên ngoài**, như chữ khách gõ. Không có khoá đó là chuyện bình thường, không phải lỗi của bạn.

«prices["Đào", default: 0]» cho giá trị thay thế ngay khi tra, rất tiện để đếm: «count[name, default: 0] += 1».

! Dictionary cũng không có thứ tự. Duyệt bằng «for» thì mỗi lần chạy có thể ra một thứ tự khác.`],
      v: ['trace', { title: 'Bảng giá', code: swift({ run: 'Optional(35)\nnil\n40' })`
var prices = ["Olong": 35, "Đào": 40]
print(prices["Olong"] as Any)
print(prices["Dâu"] as Any)
prices["Dâu"] = 45
prices["Olong"] = nil
print(prices["Đào"] ?? 0)`, frames: [
        { l: [1], s: { p: { Olong: 35, 'Đào': 40 } }, n: 'Khoá là tên món, giá trị là giá (nghìn đồng).' },
        { l: [2], s: { p: { Olong: 35, 'Đào': 40 }, got: '35' }, o: 'Optional(35)', n: 'Có, nhưng vẫn nằm trong hộp optional.' },
        { l: [3], s: { p: { Olong: 35, 'Đào': 40 }, got: 'nil' }, o: 'nil', n: 'Không có khoá này. Không crash, chỉ là «nil».' },
        { l: [4], s: { p: { Olong: 35, 'Đào': 40, 'Dâu': 45 } }, n: 'Gán vào khoá chưa có là thêm mới.' },
        { l: [5], s: { p: { 'Đào': 40, 'Dâu': 45 } }, n: 'Gán «nil» là xoá.' },
        { l: [6], s: { p: { 'Đào': 40, 'Dâu': 45 }, got: '40' }, o: '40', n: '«??» mở hộp kèm giá trị thay thế.' }] }] },
    { t: 'Chọn loại nào', s: 'Chọn loại nào', g: 't', d: [`
Hỏi mình sẽ **tìm** dữ liệu bằng cách nào: theo vị trí, theo khoá, hay chỉ cần biết có hay không.

Cả ba đều là **giá trị**: gán sang biến khác là có một bản riêng, sửa bản này không ảnh hưởng bản kia. Chương 12 nói kỹ hơn.`, book('collectiontypes', 'Collection Types')],
      v: ['decide', { title: 'Array, Set hay Dictionary?', nodes: {
        start: { q: 'Bạn tra dữ liệu theo một khoá, như tên hay mã?', y: 'dic', n: 'b' }, dic: { r: 'Dictionary', d: 'Ví dụ giá theo tên món, khách theo số điện thoại.' },
        b: { q: 'Thứ tự có quan trọng, hoặc cho phép trùng?', y: 'arr', n: 'c' }, arr: { r: 'Array', d: 'Ví dụ hàng đợi khách, danh sách món trong đơn.' },
        c: { q: 'Hay phải hỏi “có trong đó chưa”?', y: 'set', n: 'arr2' }, set: { r: 'Set', d: 'Ví dụ mã giảm giá đã dùng.' }, arr2: { r: 'Array', d: 'Không có gì đặc biệt thì cứ dùng Array.' } } }] }],
  quiz: [
    { q: 'Tra một khoá không có trong Dictionary thì sao?', a: ['Crash', 'Nhận «nil»', 'Nhận chuỗi rỗng'], c: 1, w: 'Khác với Array: lấy quá cuối mảng thì crash.' },
    { q: 'Muốn bỏ các món trùng trong một mảng, nhanh nhất là?', a: ['Set(menu)', 'menu.removeAll()', 'menu.first'], c: 0, w: 'Đưa vào Set thì phần trùng tự mất. Thứ tự cũng mất theo.' },
    { q: 'Vì sao «let menu = []» bị báo lỗi?', a: ['Mảng không được rỗng', 'Swift không biết phần tử thuộc kiểu gì', 'Phải dùng «var»'], c: 1, w: 'Viết rõ kiểu: «let menu: [String] = []».' },
    { q: 'Có 50.000 mã giảm giá đã dùng. Mỗi đơn hàng phải hỏi “mã này dùng chưa?”. Lưu bằng gì?', a: ['Array, vì có «contains»', 'Set', 'Dictionary, giá trị để trống'], c: 1, w: 'Chỉ cần biết có hay không, không cần thứ tự. Set trả lời gần như tức thì, Array phải dò từng mã.' }]
},
{
  id: 're-nhanh', name: 'Điều kiện và vòng lặp', sum: 'if trả về giá trị, for đi qua mọi thứ, và cách dừng giữa chừng.',
  steps: [
    { t: 'if cũng trả về giá trị', s: 'if', g: 'k', d: [`
Điều kiện không cần ngoặc tròn, nhưng **bắt buộc** có ngoặc nhọn. Điều kiện phải là «Bool»: viết «if cups» với «cups» là số sẽ báo lỗi. “Số 0 là sai, số khác là đúng” là một quy ước ngầm, còn Swift muốn bạn viết ra điều mình hỏi: «if cups > 0».

Viết thế này thì không nhánh nào quên gán, và «rank» vẫn là «let».

«if» có thể đứng ở vế phải phép gán. Khi đó mỗi nhánh là một giá trị cùng kiểu, và phải có «else»:`,
      swift({ run: 'Vàng' })`
let points = 120
let rank = if points >= 100 {
    "Vàng"
} else {
    "Thường"
}
print(rank)`, `
Nối nhiều điều kiện bằng dấu phẩy, đúng hết mới vào. Dùng được cả với «if let»:`,
      swift({ run: 'Giảm 10%' })`
let points = 120
let coupon: Int? = 10
if let coupon, points >= 100 {
    print("Giảm \(coupon)%")
}`] },
    { t: 'for đi qua mọi thứ', s: 'for-in', g: 'k', d: [`
«for ... in» đi qua khoảng số, mảng, set, dictionary, chuỗi. Không có kiểu «for (i = 0; i < n; i++)».

Gần như mọi lỗi của vòng «for» kiểu cũ nằm ở chỗ «<» hay «<=», bắt đầu từ 0 hay từ 1. «for ... in» bỏ hẳn phần đó: bạn nói “với mỗi phần tử”, không phải “với mỗi vị trí”.

- Không cần biến đếm thì viết «for _ in 1...3».
- Cần cả vị trí lẫn phần tử: «for (i, name) in menu.enumerated()».
- Nhảy cách quãng: «stride(from: 0, to: 10, by: 2)».
- «where» lọc ngay trên dòng «for».`],
      v: ['trace', { title: 'Chỉ lấy số chẵn', code: swift({ run: 'Ly 2\nLy 4\nXong' })`
for cup in 1...5 where cup % 2 == 0 {
    print("Ly \(cup)")
}
print("Xong")`, frames: [
        { l: [1], s: { cup: 1, done: [] }, n: '1 là số lẻ, «where» bỏ qua.' },
        { l: [1, 2], s: { cup: 2, done: ['Ly 2'] }, o: 'Ly 2', n: '2 là số chẵn nên chạy thân vòng lặp.' },
        { l: [1], s: { cup: 3, done: ['Ly 2'] }, n: 'Bỏ qua 3.' },
        { l: [1, 2], s: { cup: 4, done: ['Ly 2', 'Ly 4'] }, o: 'Ly 4', n: 'Chạy với 4.' },
        { l: [1], s: { cup: 5, done: ['Ly 2', 'Ly 4'] }, n: 'Bỏ qua 5, và cũng hết khoảng.' },
        { l: [4], s: { done: ['Ly 2', 'Ly 4'] }, o: 'Xong', n: '«cup» chỉ sống trong vòng lặp, ra ngoài là hết.' }] }] },
    { t: 'while, break và continue', s: 'while', g: 'm', d: [`
Biết trước sẽ đi qua những gì thì dùng «for». Lặp **tới khi** một điều kiện đổi thì dùng «while».

- «while» kiểm tra trước rồi mới chạy. «repeat { } while» chạy ít nhất một lần.
- «break» thoát hẳn vòng lặp.
- «continue» bỏ lượt này, sang lượt sau.

! Vòng «while» nào cũng cần một dòng đưa nó tới gần lúc dừng. Bỏ dòng «stock -= 1» trong mô phỏng là nó lặp mãi.

Vòng lặp lồng nhau thì đặt **nhãn** để nói rõ thoát vòng nào:`,
      swift({ run: 'Bàn 1 ghế 2' })`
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
        { l: [4], s: { stock: 0, sold: 2 }, n: 'Hết hàng: «break» thoát vòng lặp.' },
        { l: [9], s: { stock: 0, sold: 2 }, o: 'Hết hàng', n: 'Chạy tiếp sau vòng lặp.' }] }] }],
  quiz: [
    { q: 'Với «let n = 3», viết «if n { }» thì sao?', a: ['Đúng vì 3 khác 0', 'Lỗi biên dịch', 'Luôn sai'], c: 1, w: 'Điều kiện phải là «Bool», viết «if n != 0».' },
    { q: '«continue» làm gì?', a: ['Thoát vòng lặp', 'Bỏ phần còn lại của lượt này, sang lượt sau', 'Chạy lại lượt này'], c: 1, w: '«break» mới là thoát hẳn.' },
    { q: 'Vòng nào chạy ít nhất một lần?', a: ['while', 'repeat-while', 'for-in'], c: 1, w: 'Nó chạy thân trước rồi mới kiểm tra.' }]
},
{
  id: 'switch', name: 'switch và pattern', sum: 'Xét đủ mọi trường hợp, và khớp theo hình dạng của dữ liệu.',
  steps: [
    { t: 'switch phải xét đủ', s: 'Xét đủ', g: 'k', d: [`
Hai điểm khác với C, Java hay JavaScript:

- **Không rơi xuống** case dưới. Chạy xong một case là thoát, không cần «break».
- **Phải xét đủ** mọi giá trị có thể. Thiếu là lỗi biên dịch, nên thường cần «default».`,
      swift({ title: 'Quên trường hợp còn lại', bad: 'switch must be exhaustive' })`
let status = "ready"
switch status {
case "ready": print("Mời nhận trà")
case "brewing", "shaking": print("Đang làm")
}`, `
«switch» cũng đứng được ở vế phải phép gán, giống «if».

Xét đủ nghe phiền, nhưng đó là phần đáng giá nhất của «switch». Mai này thêm một trạng thái mới, trình biên dịch dẫn bạn tới đúng những chỗ chưa xử lý.

! Vì vậy, liệt kê hết được thì đừng viết «default» cho nhanh. Đã có «default» thì trình biên dịch không còn gì để nhắc.`],
      v: ['tabs', { title: 'Vào case nào?', tabs: [
        { name: 'ready', s: { v: 'ready', c: 'Mời nhận trà' }, n: 'Khớp case đầu, chạy xong thoát luôn.' },
        { name: 'shaking', s: { v: 'shaking', c: 'Đang làm' }, n: 'Một case nhận nhiều giá trị, cách nhau bằng dấu phẩy.' },
        { name: 'lost', s: { v: 'lost', c: 'default' }, n: 'Không khớp gì thì vào «default». Không có «default» thì đã không biên dịch được.' }] }] },
    { t: 'Khớp khoảng, tuple và điều kiện', s: 'Các loại mẫu', g: 'm', d: [`
Một chuỗi «if ... else if ...» dài thường hỏi hai thứ cùng lúc: dữ liệu **có dạng gì**, và **lấy phần nào** ra dùng. Mỗi «case» là một **mẫu** (pattern) làm cả hai việc trong một dòng:`,
      swift({ run: 'Size L giảm giá' })`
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
- «_» khớp mọi thứ và bỏ qua giá trị.
- «1..<700» khớp nếu nằm trong khoảng.
- «let ml» khớp mọi thứ và đặt tên cho giá trị.
- «where» thêm một điều kiện.

Case được thử **từ trên xuống**, cái nào khớp trước thì chạy.`],
      v: ['sorter', { title: 'Có vào “Size L giảm giá” không?', ask: 'Ly này có khớp case thứ hai không?', yes: 'Có', no: 'Không', items: [
        { txt: '«("L", 700)»', yes: true, why: 'Size L và 700 không nhỏ hơn 700.' },
        { txt: '«("L", 500)»', yes: false, why: '«where» không thoả, nên thử tiếp và vào “Ly L thường”.' },
        { txt: '«("L", 0)»', yes: false, why: 'Case đầu «(_, 0)» khớp trước rồi.' },
        { txt: '«("M", 900)»', yes: false, why: 'Không phải L, và 900 nằm ngoài «1..<700», nên vào «default».' }] }] },
    { t: 'Dùng mẫu ở ngoài switch', s: 'if case, for case', g: 'm', d: [`
Chỉ quan tâm một mẫu thì không cần cả «switch»:

- «if case 1...3 = cups { }»: vào khối nếu khớp.
- «for case let x? in list»: chỉ lặp qua phần tử khớp.

Cú pháp này lạ mắt vì mẫu đứng trước, dữ liệu đứng sau, và ở giữa là «=» chứ không phải «==». Hãy đọc thành “nếu «cups» khớp với mẫu 1...3”.

«let x?» là mẫu khớp với optional **có** giá trị.`, book('controlflow#Patterns', 'Patterns')],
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
        { l: [2], s: { i: 1, got: 'bỏ qua' }, n: '«nil» không khớp «cups?», vòng lặp bỏ qua.' },
        { l: [2, 3], s: { i: 2, got: 'cups = 2' }, o: 'Đơn 2 ly', n: 'Khớp.' },
        { l: [5, 6], s: { i: 2, got: '1...3' }, o: 'Đơn cuối nhỏ', n: '2 nằm trong khoảng 1 tới 3.' }] }] }],
  quiz: [
    { q: 'Chạy xong một «case» thì sao?', a: ['Chạy tiếp case dưới', 'Thoát khỏi switch', 'Lỗi nếu thiếu break'], c: 1, w: 'Muốn chạy tiếp thật thì viết «fallthrough», rất hiếm khi cần.' },
    { q: 'Vì sao switch trên «String» hầu như luôn cần «default»?', a: ['Vì có vô số chuỗi, không liệt kê hết được', 'Vì chuỗi so sánh chậm', 'Vì chuỗi là optional'], c: 0, w: 'Với «Bool» hay enum (chương 11) thì liệt kê đủ được, không cần «default».' },
    { q: 'Hai case cùng khớp thì chạy case nào?', a: ['Cả hai', 'Case đứng trên', 'Case cụ thể hơn'], c: 1, w: 'Swift thử từ trên xuống, nên đặt case cụ thể lên trước.' },
    { q: 'Một «switch» trên enum có đủ mọi case. Vì sao không nên thêm «default»?', a: ['Vì «default» chạy chậm', 'Vì sau này thêm case mới, trình biên dịch sẽ không nhắc bạn xử lý', 'Vì Swift không cho phép'], c: 1, w: 'Case mới sẽ lặng lẽ rơi vào «default». Không có «default» thì nó thành lỗi biên dịch, chỉ đúng chỗ phải sửa.' }]
});
