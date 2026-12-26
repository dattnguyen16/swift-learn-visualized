part('Hàm và closure',
{
  id: 'ham', name: 'Hàm', sum: 'Nhãn tham số, giá trị mặc định, inout, guard và defer.',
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
print(sum(35, 40, 20))`, `
Còn khi cần trả về nhiều giá trị, bạn trả về một tuple, ví dụ «-> (min: Int, max: Int)».`] },
    { t: 'Sửa biến của nơi gọi bằng inout', s: 'inout', g: 'm', d: [`
Bên trong hàm, tham số là **hằng**, nên sửa nó sẽ bị báo lỗi. Nếu muốn hàm sửa được biến ở bên ngoài, bạn khai báo tham số là «inout», còn nơi gọi phải viết thêm dấu «&». Ai đọc tới dòng gọi đó cũng biết biến này có thể bị đổi.

~ Bạn đưa ly cho nhân viên rót thêm rồi nhận lại **đúng chiếc ly đó**, chứ không phải một ly mới.

Hàm chỉ **mượn** biến trong lúc chạy và trả lại ngay khi xong. Vì vậy một closure sẽ chạy sau khi hàm kết thúc không được phép giữ tham số «inout».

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
    { t: 'Thoát sớm với guard, dọn dẹp với defer', s: 'guard, defer', g: 'm', d: [`
Hàm nào nhận dữ liệu từ ngoài vào cũng phải kiểm tra vài điều kiện trước khi làm việc chính. Nếu dùng «if» lồng nhau, phần việc chính bị đẩy dần sang phải, còn dòng báo lỗi thì nằm cách xa điều kiện của nó.

**guard** sinh ra cho đúng việc này. Bạn viết điều kiện phải có, và nếu không đạt thì khối «else» **bắt buộc** phải thoát, bằng «return», «throw» hoặc «break». Khi đạt, giá trị vừa mở ra dùng được trong **suốt phần còn lại** của hàm mà không phải thụt vào thêm lớp nào.

~ Người soát vé đứng ngay ở cửa. Ai không có vé thì mời ra từ đó, còn ai đã vào trong rồi thì không bị hỏi vé nữa.

**defer** thì hẹn sẵn một đoạn code sẽ chạy khi ra khỏi khối, dù bạn thoát ra bằng đường nào. Nó rất hợp cho việc dọn dẹp, như đóng một tệp đã mở.`, book('functions', 'Functions', 'controlflow#Early-Exit', 'Early Exit')],
      v: ['trace', { title: 'Nhận đơn', code: swift({ run: 'Nhận 3 ly\nĐóng phiếu\nSai số lượng\nĐóng phiếu' })`
func order(_ text: String) {
    defer { print("Đóng phiếu") }
    guard let cups = Int(text), cups > 0 else {
        print("Sai số lượng")
        return
    }
    print("Nhận \(cups) ly")
}
order("3")
order("ba")`, frames: [
        { l: [9, 2], s: { at: 1 }, n: 'Vừa vào hàm. «defer» mới chỉ được hẹn chứ chưa chạy.' },
        { l: [3], s: { at: 1, ok: 1 }, n: '«"3"» đổi được thành số nên đi qua được «guard».' },
        { l: [7], s: { at: 1, ok: 1 }, o: 'Nhận 3 ly', n: 'Từ đây «cups» dùng được như một «Int» bình thường.' },
        { l: [2], s: { d: 'Đóng phiếu', ok: 1 }, o: 'Đóng phiếu', n: 'Lúc ra khỏi hàm, «defer» mới chạy.' },
        { l: [10, 3], s: { at: 1, ok: 0 }, n: '«"ba"» không phải số nên vào nhánh «else».' },
        { l: [4, 5], s: { at: 1, ok: 0 }, o: 'Sai số lượng', n: 'Báo rồi thoát sớm.' },
        { l: [2], s: { d: 'Đóng phiếu', ok: 0 }, o: 'Đóng phiếu', n: 'Dù thoát sớm, «defer» vẫn chạy.' }] }] }],
  quiz: [
    { q: '«func add(topping name: String)» được gọi thế nào?', a: ['add(name: "Thạch")', 'add(topping: "Thạch")', 'add("Thạch")'], c: 1, w: 'Trong hai tên, tên đứng trước là nhãn dùng khi gọi hàm.' },
    { q: 'Dấu «&» trong «refill(&cup)» cho biết gì?', a: ['«cup» có thể bị hàm sửa', '«cup» là optional', '«cup» là hằng'], c: 0, w: 'Dấu này luôn đi cùng tham số «inout».' },
    { q: 'Khác biệt chính giữa «guard let» và «if let»?', a: ['guard chạy nhanh hơn', 'Giá trị mở bằng guard dùng được ở phần sau của hàm', 'guard không cần else'], c: 1, w: 'Ngoài ra, khối «else» của «guard» lúc nào cũng phải thoát ra ngoài.' }]
},
{
  id: 'closure', name: 'Closure', sum: 'Hàm không tên, cách viết gọn dần, và map, filter, reduce trên mảng.',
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

Đây cũng là cách «sorted» sắp xếp được mọi loại dữ liệu dù chỉ được viết một lần: phần sắp xếp nó tự lo, còn **so sánh thế nào** thì bạn đưa vào.`],
      v: ['tabs', { title: 'Đổi hàm trong biến', tabs: [
        { name: 'normal', s: { f: 'normal', r: 40 }, n: 'Sau tên hàm không có ngoặc, vì ta đang đưa **chính cái hàm** cho biến chứ chưa gọi nó.' },
        { name: 'member', s: { f: 'member', r: 32 }, n: 'Vẫn là lời gọi «pricing(40)», nhưng kết quả khác vì bên trong đã là hàm khác.' }] }] },
    { t: 'Các cách viết gọn một closure', s: 'Viết gọn', g: 'c', d: [`
Có những hàm chỉ dùng đúng một lần, và đặt tên cho chúng thì hơi phí công. **Closure** cho phép bạn viết luôn phần thân vào chỗ cần, không cần tên. Cả năm cách dưới đây đều làm **cùng một việc** là xếp giá từ cao xuống thấp, cách sau gọn hơn cách trước:`, swift({ run: '[50, 40, 35]' })`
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

Gặp một closure khó hiểu do người khác viết, bạn cứ làm ngược lại: thêm dần tên và kiểu vào, ý nghĩa của nó sẽ hiện ra.`],
      v: ['tabs', { title: 'Bỏ bớt từng phần', tabs: [
        { name: '1', s: { v: '(a: Int, b: Int) -> Bool in return a > b', w: 236, cut: 'dạng đầy đủ' }, n: 'Bản đầy đủ nhất, có kiểu tham số, kiểu trả về và «return».' },
        { name: '2', s: { v: 'a, b in return a > b', w: 180, cut: 'bỏ kiểu' }, n: '«prices» là mảng «Int», nên Swift tự biết «a» và «b» là «Int».' },
        { name: '3', s: { v: 'a, b in a > b', w: 140, cut: 'bỏ return' }, n: 'Thân closure chỉ có một biểu thức, nên giá trị của nó chính là giá trị trả về.' },
        { name: '4', s: { v: '$0 > $1', w: 96, cut: 'bỏ tên tham số' }, n: '«$0» là tham số thứ nhất, còn «$1» là tham số thứ hai.' },
        { name: '5', s: { v: 'sorted { $0 > $1 }', w: 160, cut: 'đưa ra ngoài ngoặc' }, n: 'Khi closure là tham số cuối, bạn viết nó ra ngoài ngoặc tròn được. Cách này gọi là **trailing closure** và được dùng nhiều nhất.' }] }] },
    { t: 'Biến đổi mảng với map, filter, reduce', s: 'map, filter, reduce', g: 'm', d: [`
Khi dùng vòng lặp để đổi một mảng, bạn phải viết ra từng bước: tạo mảng rỗng, đi qua từng phần tử, thêm kết quả vào. Người đọc phải lần theo cả ba bước mới hiểu bạn định làm gì. «map» thì nói thẳng ý định đó: đổi mỗi phần tử thành một giá trị khác.

Ba hàm dưới đây thay được phần lớn vòng lặp trên mảng. Chúng giữ nguyên mảng gốc và trả về kết quả mới.`, swift({ run: '[70, 100, 80]\n[40, 50]\n125\n[3]' })`
let prices = [35, 50, 40]
print(prices.map { $0 * 2 })
print(prices.filter { $0 >= 40 }.sorted())
print(prices.reduce(0) { $0 + $1 })
print(["3", "ba"].compactMap { Int($0) })`, `
«compactMap» giống «map» nhưng bỏ luôn các kết quả «nil». Còn «forEach» chỉ chạy qua từng phần tử chứ không trả về gì.

! Bạn cũng đừng cố dồn hết vào một dòng. Khi khối «reduce» dài hơn một phép tính, một vòng «for» bình thường thường dễ đọc hơn.`, book('closures', 'Closures')],
      v: ['tabs', { title: 'Từng phần tử đi qua closure', tabs: [
        { name: 'map', s: { f: 'map', g: '$0 * 2', r: [70, 100, 80] }, n: '«map» biến đổi từng phần tử, đưa vào ba thì nhận về ba.' },
        { name: 'filter', s: { f: 'filter', g: '$0 >= 40', r: [50, 40] }, n: '«filter» giữ những phần tử cho kết quả «true», thứ tự vẫn như cũ.' },
        { name: 'reduce', s: { f: 'reduce(0)', g: '$0 + $1', r: [125] }, n: '«reduce» gộp tất cả thành một giá trị, bắt đầu từ 0. «$0» là phần đã gộp được, còn «$1» là phần tử mới.' }] }] }],
  quiz: [
    { q: 'Kiểu nào nhận hai «Int» và trả về «Bool»?', a: ['(Int, Int) -> Bool', 'Int, Int: Bool', 'Bool(Int, Int)'], c: 0, w: 'Các tham số nằm trong ngoặc, rồi tới mũi tên và kiểu trả về.' },
    { q: 'Muốn đổi mảng tên món thành mảng độ dài tên, dùng gì?', a: ['filter', 'map', 'reduce'], c: 1, w: 'Mỗi phần tử cho ra một phần tử mới: «names.map { $0.count }».' },
    { q: '«$1» trong closure là gì?', a: ['Tham số đầu tiên', 'Tham số thứ hai', 'Giá 1 đô'], c: 1, w: 'Swift đếm từ 0, nên «$0» là tham số đầu tiên và «$1» là tham số thứ hai.' }]
},
{
  id: 'capture', name: 'Closure giữ biến bên ngoài', sum: 'Closure nhớ được các biến quanh nó, và có thể sống lâu hơn hàm đã tạo ra nó.',
  steps: [
    { t: 'Biến vẫn sống khi closure còn dùng', s: 'Capture', g: 'c', d: [`
Closure dùng được những biến nằm quanh chỗ nó được viết ra. Khi đó nó **giữ** (capture) chính biến ấy, chứ không phải một bản sao. Vì vậy dù hàm tạo ra biến đã chạy xong, biến vẫn còn sống chừng nào closure còn dùng tới.

~ Người pha chế nghỉ ở quầy cũ và mang theo tờ giấy ghi số của mình. Quầy đã dọn đi, tờ giấy thì vẫn nằm trong túi.

Bình thường, biến cục bộ mất đi ngay khi hàm kết thúc. Ở ví dụ bên cạnh, closure vẫn cần «cups», nên Swift đặt biến này ở heap, vùng nhớ sống lâu hơn hàm, và giữ nó tới khi không còn closure nào dùng.`],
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
Closure là **kiểu tham chiếu**. Khi bạn gán nó sang một tên khác, cả hai tên cùng trỏ tới một closure và dùng chung các biến mà nó giữ. Muốn có bộ biến mới, bạn phải gọi lại hàm đã tạo ra closure.`, swift({ title: 'Giữ giá trị lúc này thôi', run: '10' })`
var price = 10
let show = { [price] in print(price) }
price = 99
show()`, `
Phần «[price]» trong đoạn trên gọi là **capture list**. Nó chép lại giá trị ngay lúc closure được tạo ra, nên sau đó bên ngoài có đổi «price» thì closure cũng không bị ảnh hưởng.

Bạn cần tới capture list khi closure sẽ chạy **sau này**, còn giá trị bạn muốn dùng là giá trị của **lúc này**.`],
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
jobs[0]()`],
      v: ['sorter', { title: 'Có cần @escaping không?', ask: 'Tham số closure này có cần @escaping không?', yes: 'Cần', no: 'Không', items: [
        { txt: 'Hàm gọi closure cho từng phần tử của mảng rồi trả về, như «map».', yes: false, why: 'Hàm chạy xong thì không còn ai cần closure nữa.' },
        { txt: 'Hàm thêm closure vào một mảng để gọi khi trà pha xong.', yes: true, why: 'Closure được cất lại nên sống lâu hơn lời gọi hàm.' },
        { txt: 'Hàm trả về một closure mới, bên trong có dùng closure được truyền vào.', yes: true, why: 'Closure mới giữ closure cũ và mang nó ra khỏi hàm.' },
        { txt: 'Hàm gọi closure hai lần ngay trong thân.', yes: false, why: 'Gọi bao nhiêu lần cũng được, miễn là vẫn trong lúc hàm chạy.' }] }] },
    { t: 'Chỉ tính tham số khi cần với @autoclosure', s: '@autoclosure', g: 't', d: [`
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
        { l: [6], s: { debug: 0 }, o: 'Bỏ qua', n: '«debug» đang là sai nên «text()» không được gọi, và ta không tốn công tính.' },
        { l: [9, 6], s: { debug: 1 }, n: 'Lần này cần.' },
        { l: [2, 3, 6], s: { debug: 1, run: 1 }, o: 'Đang tính...\nBáo cáo', n: 'Bây giờ «report()» mới chạy.' }] }] }],
  quiz: [
    { q: 'Closure giữ biến «total» ở ngoài. Sau đó «total» đổi, closure đọc được giá trị nào?', a: ['Giá trị lúc tạo closure', 'Giá trị mới nhất', 'nil'], c: 1, w: 'Closure giữ chính biến đó chứ không giữ bản sao. Muốn giữ lại giá trị lúc tạo closure thì ghi thêm «[total]».' },
    { q: '«let b = a» với «a» là closure có biến đếm bên trong. Gọi «b()» thì bộ đếm của «a»?', a: ['Cũng tăng', 'Không đổi', 'Về 0'], c: 0, w: '«a» và «b» chỉ là hai cái tên của cùng một closure.' },
    { q: 'Khi nào phải ghi «@escaping»?', a: ['Khi closure có tham số', 'Khi closure có thể được gọi sau khi hàm kết thúc', 'Khi closure trả về giá trị'], c: 1, w: 'Chẳng hạn khi hàm cất closure vào một mảng hay một property.' }]
});
