part('Hàm và closure',
{
  id: 'ham', name: 'Hàm', sum: 'Đặt nhãn cho tham số, trả về nhiều giá trị, sửa biến của nơi gọi, thoát sớm và dọn dẹp.',
  steps: [
    { t: 'Đặt nhãn cho tham số', s: 'Nhãn tham số', g: 'k', d: [`
Nhìn vào «deliver(2, "An", true)», bạn khó mà đoán được «true» nghĩa là gì. Trong Swift, **nơi gọi** cũng phải ghi tên của tham số, nên đọc là hiểu ngay.

Mỗi tham số có thể có **hai tên**. Tên đứng trước là **nhãn**, dùng khi gọi hàm. Tên đứng sau dùng trong thân hàm. Nếu bạn chỉ viết một tên thì nó đóng cả hai vai.`, swift({ run: 'Đã giao 2 ly cho An' })`
func deliver(_ cups: Int, to name: String) -> String {
    "Đã giao \(cups) ly cho \(name)"
}
print(deliver(2, to: "An"))`, `
Trong khai báo ở trên:

- «_» nghĩa là khi gọi không cần ghi nhãn cho tham số này.
- «to» là nhãn, còn «name» là tên dùng bên trong.
- Kiểu trả về đứng sau «->». Vì thân hàm chỉ có một biểu thức nên bỏ được chữ «return».

Muốn chọn nhãn cho hay, bạn cứ đọc to lời gọi lên xem có giống một câu nói không. Nhãn còn là một phần của tên hàm, nên «move(to:)» và «move(by:)» là hai hàm khác nhau.`],
      v: ['tabs', { title: 'Khai báo và cách gọi', tabs: [
        { name: 'to name', s: { call: 'to: "An"', name: 'name = "An"' }, n: 'Với «func deliver(to name: String)», bạn gọi bằng «to», còn bên trong hàm dùng «name».' },
        { name: 'name', s: { call: 'name: "An"', name: 'name = "An"' }, n: 'Với «func deliver(name: String)», một tên dùng cho cả hai nơi.' },
        { name: '_ name', s: { call: '"An"', name: 'name = "An"' }, n: 'Với «func deliver(_ name: String)», khi gọi không cần ghi nhãn.' }] }] },
    { t: 'Đặt giá trị mặc định cho tham số', s: 'Giá trị mặc định', g: 'm', d: [`
Khi một tham số có sẵn giá trị mặc định, nơi gọi được phép bỏ qua nó. Nhờ vậy bạn chỉ cần viết một hàm, thay vì vài hàm gần giống nhau chỉ khác số tham số. Những tham số như thế nên đặt ở **cuối**, để phần bắt buộc đứng trước.`, swift({ run: 'Đào size M\nĐào size L' })`
func pour(_ name: String, size: String = "M") {
    print("\(name) size \(size)")
}
pour("Đào")
pour("Đào", size: "L")`, `
Nếu viết «...» sau kiểu, người gọi truyền bao nhiêu giá trị cũng được, và bên trong hàm bạn nhận về một mảng:`, swift({ run: '95' })`
func sum(_ prices: Int...) -> Int {
    var total = 0
    for price in prices { total += price }
    return total
}
print(sum(35, 40, 20))`] },
    { t: 'Trả về nhiều giá trị, hoặc bỏ qua kết quả', s: 'Giá trị trả về', g: 'm', d: [`
Hàm không ghi «->» thì không trả về gì. Còn khi cần trả về vài giá trị cùng lúc, bạn trả về một tuple và đặt tên cho từng phần để nơi gọi đọc cho dễ. Mảng có thể rỗng nên hàm dưới đây trả về một tuple optional:`, swift({ run: '35 50' })`
func bounds(_ prices: [Int]) -> (low: Int, high: Int)? {
    if let low = prices.min(), let high = prices.max() {
        return (low, high)
    }
    return nil
}
if let b = bounds([35, 50, 40]) {
    print(b.low, b.high)
}`, `
Gọi một hàm có trả về mà không dùng tới kết quả thì Swift cảnh báo ngay. Nhờ cảnh báo này, bạn không bị lỗi như gọi «sorted()» rồi quên cất kết quả ở chương 5.

Có lúc bạn thật sự không cần kết quả. Nếu chỉ là một lời gọi, bạn viết «_ = pay(70)» để nói rõ mình cố ý. Nếu hàm do bạn viết và phần lớn nơi gọi đều không cần kết quả, bạn thêm «@discardableResult» vào khai báo, và không ai bị nhắc nữa:`, swift({ run: 'Đã thu 70\nĐã thu 35\nHD-35' })`
@discardableResult
func pay(_ amount: Int) -> String {
    print("Đã thu \(amount)")
    return "HD-\(amount)"   // mã hoá đơn
}
pay(70)  // không cần mã hoá đơn
let code = pay(35)
print(code)`],
      v: ['tabs', { title: 'Kết quả của pay(35) đi đâu?', tabs: [
        { name: 'let code = pay(35)', s: { k: 'code = HD-35', c: 1 }, n: 'Nơi gọi cất kết quả để dùng tiếp.' },
        { name: 'pay(35)', s: { k: 'cảnh báo', c: 0 }, n: 'Kết quả bị bỏ rơi. Swift cảnh báo «result of call to pay is unused», trừ khi hàm có «@discardableResult».' },
        { name: '_ = pay(35)', s: { k: 'bỏ qua', c: 2 }, n: 'Dấu gạch dưới cho biết bạn cố ý bỏ qua, nên không còn cảnh báo.' }] }] },
    { t: 'Sửa biến của nơi gọi bằng inout', s: 'inout', g: 'm', d: [`
Bên trong hàm, tham số là **hằng**, nên sửa nó sẽ bị báo lỗi. Nếu muốn hàm sửa được biến ở bên ngoài, bạn khai báo tham số là «inout», còn nơi gọi phải viết thêm dấu «&». Ai đọc tới dòng gọi đó cũng biết biến này có thể bị đổi.

~ Bạn đưa ly cho nhân viên rót thêm rồi nhận lại **đúng chiếc ly đó**, chứ không phải một ly mới.

Hàm chỉ **mượn** biến trong lúc chạy và trả lại ngay khi xong. Bạn cũng chỉ cho mượn được một biến «var», chứ không đưa được một hằng hay một con số viết thẳng.

! Bạn nên dùng «inout» có chừng mực. Một hàm nhận giá trị vào rồi trả về giá trị mới thường dễ hiểu và dễ kiểm tra hơn.`],
      v: ['trace', { title: 'Giảm giá ngay trên biến', code: swift({ run: '45' })`
func discount(_ amount: inout Int, by value: Int) {
    amount -= value
}

var price = 50
discount(&price, by: 5)
print(price)`, frames: [
        { l: [5], s: { price: 50 }, n: 'Phải là «var» thì mới truyền «inout» được.' },
        { l: [6], s: { price: 50, amount: 50 }, n: 'Viết «&price» là cho hàm mượn chính biến này.' },
        { l: [2], s: { price: 45, amount: 45 }, n: 'Hàm sửa «amount» cũng chính là sửa «price».' },
        { l: [7], s: { price: 45 }, o: '45', n: 'Hàm chạy xong và trả biến lại, giá trị mới vẫn còn nguyên.' }] }] },
    { t: 'Thoát khỏi hàm sớm với guard', s: 'guard', g: 'm', d: [`
Hàm nào nhận dữ liệu từ ngoài vào cũng phải kiểm tra vài điều kiện trước khi làm việc chính. Nếu dùng «if» lồng nhau, phần việc chính bị đẩy dần sang phải, còn dòng báo lỗi thì nằm cách xa điều kiện của nó.

**guard** sinh ra cho đúng việc này. Bạn viết điều kiện phải có, và nếu không đạt thì khối «else» **bắt buộc** phải thoát ra ngoài. Trong hàm thì thoát bằng «return» hoặc «throw» (chương 18), còn trong vòng lặp thì «continue» hay «break» cũng được. Quên thoát là lỗi biên dịch.

~ Người soát vé đứng ngay ở cửa. Ai không có vé thì mời ra từ đó, còn ai đã vào trong rồi thì không bị hỏi vé nữa.

Giá trị lấy ra bằng «guard let» dùng được trong **suốt phần còn lại** của hàm. Đây là khác biệt lớn nhất so với «if let», vốn chỉ cho dùng giá trị bên trong khối của nó. Vì vậy, khi thiếu giá trị mà hàm không làm tiếp được thì bạn dùng «guard let», còn khi thiếu vẫn làm được việc khác thì dùng «if let».`],
      v: ['trace', { title: 'Nhận đơn', code: swift({ run: 'Nhận 3 ly\nSai số lượng' })`
func order(_ text: String) {
    guard let cups = Int(text), cups > 0 else {
        print("Sai số lượng")
        return
    }
    print("Nhận \(cups) ly")
}
order("3")
order("ba")`, frames: [
        { l: [8], s: { v: '"3"' }, n: 'Vừa vào hàm, trong tay mới chỉ có một chuỗi.' },
        { l: [2], s: { v: '"3"', ok: 1, w: 'cups = 3' }, n: '«"3"» đổi được thành số và lớn hơn 0, nên đi qua được «guard».' },
        { l: [6], s: { v: '"3"', ok: 1, w: 'cups = 3' }, o: 'Nhận 3 ly', n: 'Từ đây tới hết hàm, «cups» là một «Int» bình thường.' },
        { l: [9, 2], s: { v: '"ba"', ok: 0 }, n: '«"ba"» không phải số nên điều kiện không đạt, và chương trình vào khối «else».' },
        { l: [3, 4], s: { v: '"ba"', ok: 0 }, o: 'Sai số lượng', n: 'Báo lỗi rồi thoát. Dòng nhận đơn ở cuối hàm không bao giờ chạy với dữ liệu sai.' }] }] },
    { t: 'Hẹn trước việc dọn dẹp với defer', s: 'defer', g: 'm', d: [`
Hàm bán hàng mở két tiền ra thì phải đóng lại. Nhưng hàm có ba đường thoát, nên bạn phải viết dòng đóng két ba lần, và sớm muộn cũng có người thêm đường thoát thứ tư mà quên đóng.

**defer** hẹn trước một đoạn code sẽ chạy khi rời khỏi khối, dù rời đi bằng đường nào. Bạn viết nó ngay dưới dòng mở két, nên người đọc thấy mở và đóng nằm cạnh nhau.

~ Trước khi vào kho, bạn dán lên cửa tờ giấy “ra thì tắt đèn”. Bạn ra lúc nào, vì lý do gì, cũng thấy tờ giấy đó.

Có hai điều dễ nhầm. Chương trình phải chạy **qua** dòng «defer» thì lời hẹn mới có hiệu lực, nên thoát ở phía trên nó thì không có gì được dọn. Và khi hẹn nhiều việc, việc hẹn **sau** chạy **trước**:`, swift({ run: 'Lau quầy\nTắt đèn\nKhoá cửa' })`
func close() {
    defer { print("Khoá cửa") }
    defer { print("Tắt đèn") }
    print("Lau quầy")
}
close()`, book('functions', 'Functions', 'controlflow#Early-Exit', 'Early Exit', 'controlflow#Deferred-Actions', 'Deferred Actions')],
      v: ['trace', { title: 'Két luôn được đóng', at: 3, code: swift({ run: 'Mở két\nThu 70\nĐóng két\nMở két\nSai số lượng\nĐóng két' })`
func sell(_ text: String) {
    print("Mở két")
    defer { print("Đóng két") }
    guard let cups = Int(text) else {
        print("Sai số lượng")
        return
    }
    print("Thu \(cups * 35)")
}
sell("2")
sell("hai")`, frames: [
        { l: [10, 2], s: { open: 1 }, o: 'Mở két', n: 'Két đang mở.' },
        { l: [3], s: { open: 1, d: 'Đóng két' }, n: 'Dòng này chỉ **hẹn**, chưa chạy gì cả.' },
        { l: [4, 8], s: { open: 1, d: 'Đóng két', w: 'Thu 70' }, o: 'Thu 70', n: 'Việc chính chạy như bình thường.' },
        { l: [9, 3], s: { open: 0, w: 'Thu 70' }, o: 'Đóng két', n: 'Hết hàm thì đoạn đã hẹn mới chạy.' },
        { l: [11, 2, 3], s: { open: 1, d: 'Đóng két' }, o: 'Mở két', n: 'Lần gọi thứ hai cũng mở két rồi hẹn đóng.' },
        { l: [4, 5, 6], s: { open: 1, d: 'Đóng két', w: 'thoát sớm' }, o: 'Sai số lượng', n: 'Chữ “hai” không đổi thành số được nên hàm thoát ở giữa chừng.' },
        { l: [3], s: { open: 0, w: 'thoát sớm' }, o: 'Đóng két', n: 'Dù thoát bằng đường này, két vẫn được đóng.' }] }] }],
  quiz: [
    { q: '«func add(topping name: String)» được gọi thế nào?', a: ['add(name: "Thạch")', 'add(topping: "Thạch")', 'add("Thạch")'], c: 1, w: 'Trong hai tên, tên đứng trước là nhãn dùng khi gọi hàm.' },
    { q: 'Dấu «&» trong «refill(&cup)» cho biết gì?', a: ['«cup» có thể bị hàm sửa', '«cup» là optional', '«cup» là hằng'], c: 0, w: 'Dấu này luôn đi cùng tham số «inout».' },
    { q: 'Khác biệt chính giữa «guard let» và «if let»?', a: ['Giá trị lấy bằng «guard let» dùng được tới hết hàm', '«guard let» chạy nhanh hơn vì không tạo khối mới', '«guard let» không cần viết khối «else» như «if let»'], c: 0, w: 'Ngoài ra, khối «else» của «guard» lúc nào cũng phải thoát ra ngoài.' },
    { q: 'Hàm có «defer» đóng tệp ở dòng 5, nhưng thoát ngay ở dòng 3. Tệp có được đóng không?', a: ['Không, vì chưa chạy qua dòng «defer»', 'Có, vì «defer» luôn chạy khi thoát hàm', 'Không biên dịch được vì «defer» nằm sau «return»'], c: 0, w: 'Hãy đặt «defer» ngay sau dòng mở tệp, để không có đường thoát nào chen vào giữa.' },
    { q: 'Bạn viết hàm «save()» trả về số dòng đã lưu, và gần như không ai cần con số đó. Làm sao để viết mỗi «save()» cũng không bị cảnh báo, mà ai cần số vẫn lấy được?', a: ['Bắt nơi gọi nào cũng viết «_ = save()»', 'Đổi hàm thành không trả về gì', 'Thêm «@discardableResult» trước «func»'], c: 2, w: 'Dấu này báo trước rằng bỏ qua kết quả cũng không sao, nên Swift không nhắc nữa.' }]
},
{
  id: 'closure', name: 'Closure', sum: 'Truyền một đoạn code vào hàm khác, viết nó cho gọn, và dùng nó để đổi, lọc, xếp, gom dữ liệu.',
  steps: [
    { t: 'Dùng hàm như một giá trị', s: 'Hàm là giá trị', g: 'k', d: [`
Trong Swift, hàm cũng có kiểu như số hay chuỗi. «(Int) -> Int» là kiểu của những hàm nhận vào một «Int» và trả về một «Int». Đã có kiểu thì hàm gán được cho biến, và cũng truyền được vào một hàm khác.`, swift({ run: '40\n32' })`
func normal(_ price: Int) -> Int { price }
func member(_ price: Int) -> Int { price * 8 / 10 }

var pricing: (Int) -> Int = normal
print(pricing(40))
pricing = member
print(pricing(40))`, `
~ Hãy nghĩ tới tờ phiếu công thức. Bạn đưa phiếu nào thì người pha làm theo phiếu đó, muốn đổi cách pha thì đổi phiếu, còn quầy vẫn giữ nguyên.

Đây cũng là cách «sorted» sắp xếp được mọi loại dữ liệu dù chỉ được viết một lần. Phần sắp xếp nó tự lo, còn **so sánh thế nào** thì bạn đưa vào.

Kiểu của hàm viết ra khá dài. Nếu phải lặp lại nhiều lần, bạn đặt cho nó một cái tên bằng «typealias»:`, swift({ run: '35' })`
typealias Pricing = (Int) -> Int

let studentPrice: Pricing = { price in price - 5 }
print(studentPrice(40))`, `
«typealias» chỉ đặt thêm một tên gọi chứ không tạo ra kiểu mới, nên «Pricing» và «(Int) -> Int» dùng thay cho nhau được. Phần nằm giữa hai ngoặc nhọn ở vế phải là một hàm không có tên, và đó chính là **closure** mà bước sau sẽ nói kỹ.`],
      v: ['tabs', { title: 'Đổi hàm trong biến', tabs: [
        { name: 'normal', s: { f: 'normal', r: 40 }, n: 'Sau tên hàm không có ngoặc, vì bạn đang đưa **chính hàm đó** cho biến chứ chưa gọi nó.' },
        { name: 'member', s: { f: 'member', r: 32 }, n: 'Vẫn là lời gọi «pricing(40)», nhưng kết quả khác vì bên trong đã là hàm khác.' }] }] },
    { t: 'Các cách viết gọn một closure', s: 'Viết gọn', g: 'c', d: [`
Có những hàm chỉ dùng đúng một lần, và đặt tên cho chúng thì hơi phí công. **Closure** cho phép bạn viết luôn phần thân ngay tại nơi cần tới, không phải đặt tên. Cả năm cách dưới đây đều làm **cùng một việc** là xếp giá từ cao xuống thấp, cách sau gọn hơn cách trước:`, swift({ run: '[50, 40, 35]' })`
let prices = [35, 50, 40]

var r = prices.sorted(by: { (a: Int, b: Int) -> Bool in
    return a > b
})
r = prices.sorted(by: { a, b in return a > b })
r = prices.sorted(by: { a, b in a > b })
r = prices.sorted(by: { $0 > $1 })
r = prices.sorted { $0 > $1 }
print(r)`, `
Chữ «in» ngăn phần tham số với phần thân. Khi closure dài hơn một dòng, bạn nên đặt tên cho tham số, vì đọc «$0» rải rác khắp nơi rất mệt.

Toán tử cũng là một hàm, nên riêng trường hợp này còn viết ngắn hơn được nữa thành «prices.sorted(by: >)».

Gặp một closure khó hiểu do người khác viết, bạn cứ làm ngược lại, thêm dần tên và kiểu vào cho tới khi đọc ra được nó làm gì.`],
      v: ['tabs', { title: 'Năm cách viết cùng một closure', tabs: [
        { name: '1', s: { v: '(a: Int, b: Int) -> Bool in return a > b', w: 236, cut: 'dạng đầy đủ' }, n: 'Bản đầy đủ nhất, có kiểu tham số, kiểu trả về và «return».' },
        { name: '2', s: { v: 'a, b in return a > b', w: 180, cut: 'bỏ kiểu' }, n: '«prices» là mảng «Int», nên Swift tự biết «a» và «b» là «Int».' },
        { name: '3', s: { v: 'a, b in a > b', w: 140, cut: 'bỏ return' }, n: 'Thân closure chỉ có một biểu thức, nên giá trị của nó chính là giá trị trả về.' },
        { name: '4', s: { v: '$0 > $1', w: 96, cut: 'bỏ tên tham số' }, n: '«$0» là tham số thứ nhất, còn «$1» là tham số thứ hai.' },
        { name: '5', s: { v: 'sorted { $0 > $1 }', w: 160, cut: 'đưa ra ngoài ngoặc' }, n: 'Khi closure là tham số cuối, bạn viết nó ra ngoài ngoặc tròn được. Cách này gọi là **trailing closure** và được dùng nhiều nhất.' }] }] },
    { t: 'Biến đổi mảng với map, filter, reduce', s: 'map, filter, reduce', g: 'm', d: [`
Khi dùng vòng lặp để đổi một mảng, bạn phải viết ra từng bước: tạo mảng rỗng, đi qua từng phần tử, thêm kết quả vào. Người đọc phải lần theo cả ba bước mới hiểu bạn định làm gì, trong khi chữ «map» nói thẳng ra rằng mỗi phần tử sẽ được đổi thành một giá trị khác.

Ba hàm dưới đây thay được phần lớn vòng lặp trên mảng. Chúng giữ nguyên mảng gốc và trả về kết quả mới.`, swift({ run: '[70, 100, 80]\n[40, 50]\n125\n[3]' })`
let prices = [35, 50, 40]
print(prices.map { $0 * 2 })
print(prices.filter { $0 >= 40 }.sorted())
print(prices.reduce(0) { $0 + $1 })
print(["3", "ba"].compactMap { Int($0) })`, `
«compactMap» giống «map» nhưng bỏ luôn các kết quả «nil». Còn «forEach» chỉ chạy qua từng phần tử chứ không trả về gì.

! Bạn cũng đừng cố dồn hết vào một dòng. Khi khối «reduce» dài hơn một phép tính, một vòng «for» bình thường thường dễ đọc hơn.`],
      v: ['tabs', { title: 'Từng phần tử đi qua closure', tabs: [
        { name: 'map', s: { f: 'map', g: '$0 * 2', r: [70, 100, 80] }, n: '«map» biến đổi từng phần tử, đưa vào ba thì nhận về ba.' },
        { name: 'filter', s: { f: 'filter', g: '$0 >= 40', r: [50, 40] }, n: '«filter» giữ những phần tử cho kết quả «true», thứ tự vẫn như cũ.' },
        { name: 'reduce', s: { f: 'reduce(0)', g: '$0 + $1', r: [125] }, n: '«reduce» gộp tất cả thành một giá trị, bắt đầu từ 0. «$0» là phần đã gộp được, còn «$1» là phần tử mới.' }] }] },
    { t: 'Xếp danh sách theo thứ tự bạn muốn', s: 'Xếp theo ý mình', g: 'm', d: [`
Màn hình thực đơn cần xếp món từ rẻ tới đắt, và món nào cùng giá thì xếp theo tên. «sorted()» không tự đoán ra điều đó. Bạn đưa cho nó một closure trả lời đúng một câu hỏi, là phần tử thứ nhất có đứng **trước** phần tử thứ hai hay không:`, swift({ run: '["Cam", "Olong", "Dâu"]\n["Cam", "Dâu", "Olong"]' })`
let menu = [
    (name: "Olong", price: 35),
    (name: "Cam", price: 30),
    (name: "Dâu", price: 35)
]
let byPrice = menu.sorted { $0.price < $1.price }
print(byPrice.map { $0.name })

let both = menu.sorted {
    ($0.price, $0.name) < ($1.price, $1.name)
}
print(both.map { $0.name })`, `
Lần xếp thứ hai so sánh hai tuple. Swift so phần đầu trước, bằng nhau thì mới so tới phần sau, nên bạn không phải viết «if» cho trường hợp cùng giá.

Với tên tiếng Việt, đừng so bằng «<», vì khi đó «Đ» đứng sau mọi chữ cái không dấu. «localizedCompare» của Foundation so hai chuỗi theo ngôn ngữ của máy:`, swift({ run: '["Cam", "Olong", "Đào"]\n["Cam", "Đào", "Olong"]' })`
import Foundation

let names = ["Olong", "Đào", "Cam"]
print(names.sorted())
print(names.sorted {
    $0.localizedCompare($1) == .orderedAscending
})`, `
! Trong closure so sánh, bạn viết «<» chứ đừng viết «<=». Hai phần tử bằng nhau thì không phần tử nào đứng trước, nên closure phải trả về «false». Trả lời sai câu này thì thứ tự nhận được có thể lộn xộn.`],
      v: ['tabs', { title: 'Đổi closure, đổi thứ tự', tabs: [
        { name: 'chưa xếp', s: { o: ['Olong', 'Cam', 'Dâu', 'Vải'] }, n: 'Thứ tự lúc nhập vào.' },
        { name: '$0.price < $1.price', s: { o: ['Cam', 'Olong', 'Dâu', 'Vải'] }, n: 'Rẻ đứng trước. Olong và Dâu cùng giá 35 nên giữ nguyên thứ tự ban đầu.' },
        { name: '$0.price > $1.price', s: { o: ['Vải', 'Olong', 'Dâu', 'Cam'] }, n: 'Chỉ đổi chiều dấu so sánh là thành đắt đứng trước.' },
        { name: 'giá, rồi tới tên', s: { o: ['Cam', 'Dâu', 'Olong', 'Vải'] }, n: 'So hai tuple thì Dâu đứng trước Olong, vì cùng giá nên Swift so tiếp theo tên.' }] }] },
    { t: 'Tìm, kiểm tra và gom nhóm dữ liệu', s: 'Tìm và gom nhóm', g: 'm', d: [`
Có món nào dưới 30 không? Món đầu tiên còn hàng là món nào? Mỗi món đã bán được bao nhiêu ly? Câu nào cũng trả lời được bằng một vòng lặp kèm vài biến phụ, nhưng Swift đã có sẵn hàm, và tên hàm gần như chính là câu hỏi:`,
      `<div>${table('Bạn muốn biết|Viết', [
        ['Có phần tử nào thoả điều kiện không', '«prices.contains { $0 < 30 }»'],
        ['Mọi phần tử có thoả không', '«prices.allSatisfy { $0 > 0 }»'],
        ['Phần tử đầu tiên thoả điều kiện', '«prices.first { $0 >= 40 }», không có thì ra «nil»'],
        ['Có bao nhiêu phần tử thoả', '«prices.count { $0 >= 40 }»'],
        ['Trải các mảng con thành một mảng', '«[[1, 2], [3]].flatMap { $0 }» cho ra «[1, 2, 3]»']])}</div>`, `
Việc gom nhóm thì dùng «Dictionary(grouping:by:)». Closure cho biết mỗi phần tử thuộc nhóm nào, và bạn nhận về một Dictionary, trong đó mỗi khoá đi với **mảng** các phần tử của nhóm đó. Sau đấy «mapValues» đổi từng mảng thành con số bạn cần:`, swift({ run: '5 1' })`
let sales = [
    (name: "Đào", cups: 2),
    (name: "Olong", cups: 1),
    (name: "Đào", cups: 3)
]
let groups = Dictionary(grouping: sales) { $0.name }
let totals = groups.mapValues { list in
    list.reduce(0) { $0 + $1.cups }
}
print(totals["Đào", default: 0], totals["Olong", default: 0])`],
      v: ['tabs', { title: 'Đi tới đâu thì có câu trả lời?', tabs: [
        { name: 'contains { $0 >= 40 }', s: { i: 1, r: 'true' }, n: 'Gặp 50 là đã đủ kết luận, nên nó dừng ở đó và không xem hai số còn lại.' },
        { name: 'first { $0 >= 40 }', s: { i: 1, r: '50' }, n: 'Cũng dừng ở phần tử đầu tiên thoả, nhưng trả về chính phần tử đó dưới dạng optional.' },
        { name: 'allSatisfy { $0 >= 40 }', s: { i: 0, r: 'false' }, n: '35 không thoả, nên chỉ xem một phần tử là biết câu trả lời.' },
        { name: 'count { $0 >= 40 }', s: { i: 3, r: '2' }, n: 'Phải đếm thì mới biết, nên hàm này đi hết cả mảng.' }] }] },
    { t: 'Gọi hàm nhận nhiều closure', s: 'Nhiều closure', g: 'm', d: [`
Có những hàm cần tới hai closure, chẳng hạn một closure chạy khi pha xong và một closure chạy khi hết hàng. Closure đầu tiên vẫn viết ra ngoài ngoặc như bạn đã quen và **không** ghi nhãn, còn từ closure thứ hai trở đi thì phải ghi nhãn:`, swift({ run: 'Mời nhận Olong\nHết món này rồi' })`
func serve(
    _ name: String,
    done: (String) -> Void,
    failed: () -> Void
) {
    if name == "Olong" { done(name) } else { failed() }
}

serve("Olong") { cup in
    print("Mời nhận \(cup)")
} failed: {
    print("Hết món này rồi")
}
serve("Dâu") { cup in
    print("Mời nhận \(cup)")
} failed: {
    print("Hết món này rồi")
}`, `
«Void» nghĩa là không trả về gì, nên «() -> Void» là kiểu của closure không nhận gì và cũng không trả về gì.

Bạn sẽ gặp kiểu gọi này ngay khi học SwiftUI. Dòng «Button { save() } label: { Text("Lưu") }» không phải cú pháp riêng của giao diện, mà chỉ là một lời gọi có hai closure.

! Nhãn của closure đầu tiên biến mất ở nơi gọi, nên người đọc phải tự đoán nó dùng để làm gì. Nếu đoán không ra, bạn cứ viết cả hai vào trong ngoặc cho rõ.`, book('closures', 'Closures')],
      v: ['sorter', { title: 'Lời gọi nào viết đúng?', ask: 'Lời gọi này biên dịch được không?', yes: 'Được', no: 'Lỗi', items: [
        { code: swift({ run: 'Hết' })`
serve("Dâu") { print($0) } failed: { print("Hết") }`, yes: true, why: 'Closure đầu không nhãn, closure sau có nhãn «failed».' },
        { code: swift({ bad: "missing argument for parameter 'failed'" })`
serve("Dâu") { print($0) } { print("Hết") }`, yes: false, why: 'Từ closure thứ hai trở đi thì bắt buộc phải có nhãn.' },
        { code: swift({ run: 'Hết' })`
serve("Dâu", done: { print($0) }, failed: { print("Hết") })`, yes: true, why: 'Viết hết vào trong ngoặc thì mọi closure đều có nhãn như tham số bình thường.' },
        { code: swift({ run: 'Hết' })`
serve("Dâu", done: { print($0) }) { print("Hết") }`, yes: true, why: 'Bạn được phép đưa riêng closure cuối cùng ra ngoài. Tuy vậy, viết thế này thì không ai biết closure đó là «failed».' }] }] }],
  quiz: [
    { q: 'Kiểu nào nhận hai «Int» và trả về «Bool»?', a: ['(Int, Int) -> Bool', 'Int, Int: Bool', 'Bool(Int, Int)'], c: 0, w: 'Các tham số nằm trong ngoặc, rồi tới mũi tên và kiểu trả về.' },
    { q: 'Muốn đổi mảng tên món thành mảng độ dài tên, dùng gì?', a: ['filter', 'map', 'reduce'], c: 1, w: 'Mỗi phần tử cho ra một phần tử mới: «names.map { $0.count }».' },
    { q: '«$1» trong closure là gì?', a: ['Tham số đầu tiên', 'Tham số thứ hai', 'Giá 1 đô'], c: 1, w: 'Swift đếm từ 0, nên «$0» là tham số đầu tiên và «$1» là tham số thứ hai.' },
    { q: 'Muốn biết trong đơn có món nào hết hàng hay không, cách nào hợp nhất?', a: ['«items.filter { $0.stock == 0 }.count > 0»', '«items.contains { $0.stock == 0 }»', '«items.map { $0.stock == 0 }»'], c: 1, w: '«contains» dừng ngay khi gặp món đầu tiên hết hàng. Đếm bằng «filter» cũng ra kết quả đúng, nhưng phải đi hết mảng và tạo thêm một mảng tạm.' },
    { q: '«Dictionary(grouping: orders) { $0.guest }» cho ra kiểu gì, nếu «orders» là «[Order]» và «guest» là «String»?', a: ['«[String: Order]»', '«[String: [Order]]»', '«[Order: String]»'], c: 1, w: 'Một khách có thể có nhiều đơn, nên mỗi khoá đi với một mảng.' }]
},
{
  id: 'capture', name: 'Closure giữ biến bên ngoài', sum: 'Closure nhớ được các biến quanh nó, và có thể sống lâu hơn hàm đã tạo ra nó.',
  steps: [
    { t: 'Biến vẫn sống khi closure còn dùng', s: 'Capture', g: 'c', d: [`
Closure dùng được những biến nằm quanh chỗ nó được viết ra. Khi đó nó **giữ** (capture) chính biến ấy, chứ không phải một bản sao. Vì vậy dù hàm tạo ra biến đã chạy xong, biến vẫn còn sống chừng nào closure còn dùng tới.

~ Người pha chế nghỉ ở quầy cũ và mang theo tờ giấy ghi số của mình. Quầy đã dọn đi, tờ giấy thì vẫn nằm trong túi.

Bình thường, biến cục bộ mất đi ngay khi hàm kết thúc. Trong ví dụ của bước này, closure vẫn cần «cups», nên Swift đặt biến này ở heap, vùng nhớ sống lâu hơn hàm, và giữ nó tới khi không còn closure nào dùng.`],
      v: ['trace', { title: 'Máy lấy số', code: swift({ run: '1\n2' })`
func makeTicketMachine() -> () -> Int {
    var cups = 0
    return {
        cups += 1
        return cups
    }
}
let next = makeTicketMachine()
print(next())
print(next())`, frames: [
        { l: [8, 2], s: { cups: 0 }, n: 'Hàm tạo biến «cups».' },
        { l: [3], s: { cups: 0, next: 1 }, n: 'Hàm trả về closure rồi kết thúc, nhưng «cups» vẫn còn vì closure đang giữ nó.' },
        { l: [9, 4, 5], s: { cups: 1, next: 1 }, o: '1', n: 'Gọi lần thứ nhất, biến được giữ tăng lên 1.' },
        { l: [10, 4, 5], s: { cups: 2, next: 1 }, o: '2', n: 'Gọi lần thứ hai vẫn là biến đó, nên nó nhớ được số cũ.' }] }] },
    { t: 'Hai tên cùng trỏ tới một closure', s: 'Dùng chung', g: 'c', d: [`
Gán một số sang biến khác thì bạn có thêm một con số riêng. Closure thì không như vậy. Khi bạn gán nó sang một tên khác, cả hai tên cùng trỏ tới **một** closure và dùng chung các biến mà nó giữ. Những kiểu hoạt động như thế gọi là **kiểu tham chiếu**, và chương 12 sẽ gặp lại chúng ở class.

Muốn có một bộ biến mới, bạn phải gọi lại hàm đã tạo ra closure.

~ Hai nhân viên cùng bấm một máy lấy số thì số của họ nối tiếp nhau. Muốn mỗi người đếm riêng, tiệm phải mua thêm máy.`],
      v: ['trace', { title: 'Chung máy hay khác máy', at: 1, code: swift({ run: '1\n2\n1' })`
func makeTicketMachine() -> () -> Int {
    var cups = 0
    return { cups += 1; return cups }
}
let a = makeTicketMachine()
print(a())
var b = a
print(b())
b = makeTicketMachine()
print(b())`, frames: [
        { l: [5, 6], s: { x: 1 }, o: '1', n: 'Máy thứ nhất, số 1.' },
        { l: [7], s: { x: 1, b: 1 }, n: '«b» trỏ vào cùng một máy đếm.' },
        { l: [8], s: { x: 2, b: 1 }, o: '2', n: 'Bấm ở «b» thì ra số 2, vì cả hai dùng chung một biến «cups».' },
        { l: [9], s: { x: 2, y: 0, b: 2 }, n: 'Gọi lại hàm tạo thì có một máy mới với biến mới.' },
        { l: [10], s: { x: 2, y: 1, b: 2 }, o: '1', n: 'Máy mới đếm lại từ đầu.' }] }] },
    { t: 'Chép lại giá trị lúc tạo closure', s: 'Capture list', g: 'm', d: [`
Closure giữ chính biến ở bên ngoài, nên biến đổi thì nó cũng thấy giá trị mới. Có lúc đó không phải điều bạn muốn. Tiệm gửi báo giá cho khách với giá 35, tới lúc khách mở tin nhắn thì giá đã lên 50, mà lời báo giá thì phải giữ nguyên.

Bạn thêm tên biến vào trong ngoặc vuông ở đầu closure, gọi là **capture list**. Swift chép lại giá trị ngay lúc closure được tạo ra, nên sau đó bên ngoài có đổi thì closure cũng không bị ảnh hưởng.

Capture list cần tới khi closure chạy **sau này**, còn giá trị bạn muốn dùng là giá trị của **lúc này**. Chương 19 sẽ dùng lại đúng cú pháp đó dưới dạng «[weak self]» để tránh rò rỉ bộ nhớ.

! Giá trị đã chép thì thành hằng, nên trong closure bạn không gán lại cho nó được.`],
      v: ['trace', { title: 'Giữ biến hay giữ giá trị', at: 2, code: swift({ run: 'Đang bán: 50\nBáo giá: 35' })`
var price = 35
let live = { print("Đang bán: \(price)") }
let quote = { [price] in print("Báo giá: \(price)") }
price = 50
live()
quote()`, frames: [
        { l: [1], s: { p: 35 }, n: 'Giá lúc đầu.' },
        { l: [2], s: { p: 35, x: 'đọc price' }, n: '«live» giữ chính biến «price».' },
        { l: [3], s: { p: 35, x: 'đọc price', y: '35' }, n: '«quote» chép con số 35 về giữ riêng.' },
        { l: [4], s: { p: 50, x: 'đọc price', y: '35' }, n: 'Tiệm tăng giá.' },
        { l: [5], s: { p: 50, x: 'đọc price', y: '35' }, o: 'Đang bán: 50', n: '«live» đọc biến ở thời điểm này nên ra giá mới.' },
        { l: [6], s: { p: 50, x: 'đọc price', y: '35' }, o: 'Báo giá: 35', n: '«quote» dùng con số đã chép từ đầu.' }] }] },
    { t: 'Khi nào closure cần @escaping', s: '@escaping', g: 'k', d: [`
Khi bạn đưa closure vào một hàm, có hai chuyện có thể xảy ra: hàm gọi nó ngay, hoặc cất nó đi để gọi sau. Hai trường hợp này khác nhau nhiều, vì closure bị cất lại thì mọi biến nó giữ cũng phải sống theo.

Mặc định, Swift coi closure truyền vào chỉ được dùng **trong lúc** hàm đang chạy. Nếu hàm định **cất** nó lại, bạn phải ghi thêm «@escaping». Người đọc nhìn vào khai báo là biết closure này có thể còn chạy rất lâu sau khi hàm đã xong.`, swift({ title: 'Cất mà không khai báo', bad: 'non-escaping parameter' })`
func remind(_ job: () -> Void) -> [() -> Void] {
    [job]
}`, swift({ run: 'Đã nhận phiếu\nTrà xong rồi' })`
func keep(_ job: @escaping () -> Void) -> [() -> Void] {
    print("Đã nhận phiếu")
    return [job]
}
let jobs = keep { print("Trà xong rồi") }
jobs[0]()`, `
Tham số là closure optional, như «done: (() -> Void)?», thì mặc định đã được coi là escaping, nên bạn không ghi thêm gì.`],
      v: ['sorter', { title: 'Có cần @escaping không?', ask: 'Tham số closure này có cần @escaping không?', yes: 'Cần', no: 'Không', items: [
        { txt: 'Hàm gọi closure cho từng phần tử của mảng rồi trả về, như «map».', yes: false, why: 'Hàm chạy xong thì không còn ai cần closure nữa.' },
        { txt: 'Hàm thêm closure vào một mảng để gọi khi trà pha xong.', yes: true, why: 'Closure được cất lại nên sống lâu hơn lời gọi hàm.' },
        { txt: 'Hàm trả về một closure mới, bên trong có dùng closure được truyền vào.', yes: true, why: 'Closure mới giữ closure cũ và mang nó ra khỏi hàm.' },
        { txt: 'Hàm gọi closure hai lần ngay trong thân.', yes: false, why: 'Gọi bao nhiêu lần cũng được, miễn là vẫn trong lúc hàm chạy.' }] }] },
    { t: 'Chỉ tính tham số khi cần với @autoclosure', s: '@autoclosure', g: 'c', d: [`
Giả sử bạn viết «a ?? tinhRatLau()». Nếu «a» đã có giá trị mà vế phải vẫn được tính thì thật phí công. Nhưng bắt người dùng gõ «a ?? { tinhRatLau() }» thì lại rườm rà.

«@autoclosure» dung hoà hai chuyện đó. Nơi gọi vẫn viết như đang truyền một giá trị bình thường, còn Swift âm thầm gói biểu thức ấy vào một closure và chỉ tính khi hàm cần tới.

Thật ra bạn đã dùng nó từ mấy chương trước rồi: vế phải của «??» và «&&» hoạt động đúng như vậy. Trong code của mình thì bạn sẽ ít khi phải tự viết, và cũng nên hạn chế, vì người đọc nơi gọi không hề thấy là đoạn code đó bị hoãn lại.`, book('closures#Autoclosures', 'Autoclosures')],
      v: ['trace', { title: 'Chỉ tính khi cần', code: swift({ run: 'Bỏ qua\nĐang tính...\nBáo cáo' })`
func report() -> String {
    print("Đang tính...")
    return "Báo cáo"
}
func check(_ text: @autoclosure () -> String, debug: Bool) {
    print(debug ? text() : "Bỏ qua")
}
check(report(), debug: false)
check(report(), debug: true)`, frames: [
        { l: [8], s: { debug: 0 }, n: 'Nhìn thì tưởng «report()» được gọi ngay, nhưng thật ra chưa.' },
        { l: [6], s: { debug: 0 }, o: 'Bỏ qua', n: '«debug» đang là sai nên «text()» không được gọi, và chương trình không tốn công tính.' },
        { l: [9, 6], s: { debug: 1 }, n: 'Lần này cần.' },
        { l: [2, 3, 6], s: { debug: 1, run: 1 }, o: 'Đang tính...\nBáo cáo', n: 'Bây giờ «report()» mới chạy.' }] }] }],
  quiz: [
    { q: 'Closure giữ biến «total» ở ngoài. Sau đó «total» đổi, closure đọc được giá trị nào?', a: ['Giá trị lúc tạo closure', 'Giá trị mới nhất', 'nil'], c: 1, w: 'Closure giữ chính biến đó chứ không giữ bản sao. Muốn giữ lại giá trị lúc tạo closure thì ghi thêm «[total]».' },
    { q: '«let b = a» với «a» là closure có biến đếm bên trong. Gọi «b()» thì bộ đếm của «a»?', a: ['Cũng tăng', 'Không đổi', 'Về 0'], c: 0, w: '«a» và «b» chỉ là hai cái tên của cùng một closure.' },
    { q: 'Khi nào phải ghi «@escaping»?', a: ['Khi hàm cất closure lại để gọi về sau', 'Khi closure có tham số hoặc trả về giá trị', 'Khi hàm gọi closure nhiều hơn một lần'], c: 0, w: 'Chẳng hạn khi hàm cất closure vào một mảng hay một property.' }]
});
