part('Hàm và closure',
{
  id: 'ham', name: 'Hàm', sum: 'Nhãn tham số, giá trị mặc định, inout, guard và defer.',
  steps: [
    { t: 'Nhãn giúp lời gọi đọc như câu nói', s: 'Nhãn tham số', g: 'k', d: [`
Nhìn «deliver(2, "An", true)», không ai đoán được «true» là gì. Swift giải quyết bằng cách để **nơi gọi** cũng ghi tên.

Mỗi tham số có thể có **hai tên**: **nhãn** dùng ở nơi gọi, và **tên** dùng trong thân hàm. Chỉ viết một tên thì nó làm cả hai việc.`,
      swift({ run: 'Đã giao 2 ly cho An' })`
func deliver(_ cups: Int, to name: String) -> String {
    "Đã giao \(cups) ly cho \(name)"
}
print(deliver(2, to: "An"))`, `
- «_» nghĩa là không cần nhãn khi gọi.
- «to» là nhãn, «name» là tên bên trong.
- «->» đứng trước kiểu trả về. Thân chỉ có một biểu thức thì bỏ được chữ «return».

Chọn nhãn bằng cách đọc to lời gọi: nghe như một câu là được. Nhãn còn là một phần của tên hàm, nên «move(to:)» và «move(by:)» là hai hàm khác nhau.`],
      v: ['tabs', { title: 'Khai báo và cách gọi', tabs: [
        { name: 'to name', s: { call: 'to: "An"', name: 'name = "An"' }, n: '«func deliver(to name: String)»: gọi bằng «to», bên trong dùng «name».' },
        { name: 'name', s: { call: 'name: "An"', name: 'name = "An"' }, n: '«func deliver(name: String)»: một tên cho cả hai chỗ.' },
        { name: '_ name', s: { call: '"An"', name: 'name = "An"' }, n: '«func deliver(_ name: String)»: gọi không cần nhãn.' }] }] },
    { t: 'Giá trị mặc định', s: 'Mặc định', g: 'm', d: [`
Tham số có giá trị mặc định thì nơi gọi bỏ qua được. Nhờ vậy một hàm thay cho nhiều phiên bản gần giống nhau.

Nên đặt những tham số này ở **cuối**, để phần bắt buộc đứng trước.`,
      swift({ run: 'Đào size M\nĐào size L' })`
func pour(_ name: String, size: String = "M") {
    print("\(name) size \(size)")
}
pour("Đào")
pour("Đào", size: "L")`, `
Dấu «...» sau kiểu cho phép truyền bao nhiêu giá trị cũng được, bên trong nhận về một mảng:`,
      swift({ run: '95' })`
func sum(_ prices: Int...) -> Int {
    var total = 0
    for price in prices { total += price }
    return total
}
print(sum(35, 40, 20))`, `
Muốn trả về nhiều giá trị thì trả về một tuple: «-> (min: Int, max: Int)».`] },
    { t: 'inout: sửa biến của nơi gọi', s: 'inout', g: 'm', d: [`
Tham số bình thường là **hằng**, sửa nó trong hàm là lỗi. Muốn hàm sửa được biến bên ngoài thì khai báo «inout», và nơi gọi phải viết «&» để ai đọc cũng thấy biến này có thể bị đổi.

~ Đưa ly cho nhân viên rót thêm rồi nhận lại **chính ly đó**, thay vì nhận về một ly mới.

Hàm chỉ **mượn** biến trong lúc chạy, chạy xong là trả lại. Vì vậy closure chạy sau khi hàm xong không được giữ tham số «inout».

! Dùng «inout» có chừng mực. Hàm nhận vào rồi trả về giá trị mới thường dễ hiểu hơn.`],
      v: ['trace', { title: 'Giảm giá ngay trên biến', code: swift({ run: '45' })`
func discount(_ amount: inout Int, by value: Int) {
    amount -= value
}

var price = 50
discount(&price, by: 5)
print(price)`, frames: [
        { l: [5], s: { price: 50 }, n: 'Phải là «var» thì mới truyền «inout» được.' },
        { l: [6], s: { price: 50, amount: 50 }, n: '«&price» cho hàm mượn chính biến này.' },
        { l: [2], s: { price: 45, amount: 45 }, n: 'Sửa «amount» cũng là sửa «price».' },
        { l: [7], s: { price: 45 }, o: '45', n: 'Hàm xong thì trả lại quyền, giá trị mới còn nguyên.' }] }] },
    { t: 'guard và defer', s: 'guard, defer', g: 'm', d: [`
Hàm nào nhận dữ liệu từ ngoài cũng phải kiểm tra vài điều trước khi làm việc chính. Viết bằng «if» lồng nhau thì việc chính bị đẩy tít sang phải, còn dòng báo lỗi nằm xa điều kiện của nó.

**guard** kiểm tra điều kiện cần có. Không đạt thì **bắt buộc** thoát, bằng «return», «throw», «break»... Đạt thì giá trị vừa mở dùng được cho **cả phần còn lại** của hàm, không phải thụt vào thêm lớp nào.

~ Người soát vé đứng ở cửa. Thiếu vé thì mời ra ngay. Đã vào trong thì không ai hỏi vé nữa.

**defer** hẹn một đoạn chạy khi ra khỏi khối, dù ra bằng lối nào. Hợp để dọn dẹp.`, book('functions', 'Functions', 'controlflow#Early-Exit', 'Early Exit')],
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
        { l: [9, 2], s: { at: 1 }, n: 'Vào hàm. «defer» mới chỉ được hẹn, chưa chạy.' },
        { l: [3], s: { at: 1, ok: 1 }, n: '«"3"» đổi được thành số, nên đi qua «guard».' },
        { l: [7], s: { at: 1, ok: 1 }, o: 'Nhận 3 ly', n: '«cups» dùng được ở đây như một «Int» thường.' },
        { l: [2], s: { d: 'Đóng phiếu', ok: 1 }, o: 'Đóng phiếu', n: 'Ra khỏi hàm thì «defer» chạy.' },
        { l: [10, 3], s: { at: 1, ok: 0 }, n: '«"ba"» không phải số: vào «else».' },
        { l: [4, 5], s: { at: 1, ok: 0 }, o: 'Sai số lượng', n: 'Báo rồi thoát sớm.' },
        { l: [2], s: { d: 'Đóng phiếu', ok: 0 }, o: 'Đóng phiếu', n: 'Thoát sớm thì «defer» vẫn chạy.' }] }] }],
  quiz: [
    { q: '«func add(topping name: String)» được gọi thế nào?', a: ['add(name: "Thạch")', 'add(topping: "Thạch")', 'add("Thạch")'], c: 1, w: 'Tên đứng trước là nhãn dùng ở nơi gọi.' },
    { q: 'Dấu «&» trong «refill(&cup)» cho biết gì?', a: ['«cup» có thể bị hàm sửa', '«cup» là optional', '«cup» là hằng'], c: 0, w: 'Nó đi cùng tham số «inout».' },
    { q: 'Khác biệt chính giữa «guard let» và «if let»?', a: ['guard chạy nhanh hơn', 'Giá trị mở bằng guard dùng được ở phần sau của hàm', 'guard không cần else'], c: 1, w: 'Và khối «else» của guard luôn phải thoát ra.' }]
},
{
  id: 'closure', name: 'Closure', sum: 'Hàm không tên, viết gọn dần, và cách dùng với mảng.',
  steps: [
    { t: 'Hàm cũng là một giá trị', s: 'Hàm là giá trị', g: 'k', d: [`
Hàm có kiểu như mọi giá trị khác. «(Int) -> Int» là kiểu của hàm nhận một «Int» và trả về một «Int». Vì vậy hàm gán được cho biến, truyền được vào hàm khác.`,
      swift({ run: '40\n32' })`
func normal(_ price: Int) -> Int { price }
func member(_ price: Int) -> Int { price * 8 / 10 }

var pricing: (Int) -> Int = normal
print(pricing(40))
pricing = member
print(pricing(40))`, `
~ Phiếu công thức cầm trên tay được. Đưa phiếu cho ai thì người đó pha theo. Đổi phiếu là đổi cách pha, quầy không phải sửa gì.

Nhờ vậy những hàm như «sorted» chỉ phải viết một lần cho mọi trường hợp: phần **so sánh thế nào** do bạn đưa vào.`],
      v: ['tabs', { title: 'Đổi hàm trong biến', tabs: [
        { name: 'normal', s: { f: 'normal', r: 40 }, n: 'Không có ngoặc sau tên hàm: ta đang đưa **chính cái hàm**, chưa gọi nó.' },
        { name: 'member', s: { f: 'member', r: 32 }, n: 'Cùng một lời gọi «pricing(40)», kết quả khác vì bên trong là hàm khác.' }] }] },
    { t: 'Viết gọn dần tới $0', s: 'Viết gọn', g: 'c', d: [`
Đặt tên cho một hàm chỉ dùng đúng một lần thì phí. Closure cho phép viết luôn phần thân vào chỗ cần nó.

**Closure** là một đoạn code viết ngay tại chỗ, không cần đặt tên. Cả năm cách dưới đây làm **cùng một việc**: xếp giá từ cao xuống thấp.`,
      swift({ run: '[50, 40, 35]' })`
let prices = [35, 50, 40]

var r = prices.sorted(by: { (a: Int, b: Int) -> Bool in
    return a > b
})
r = prices.sorted(by: { a, b in return a > b })
r = prices.sorted(by: { a, b in a > b })
r = prices.sorted(by: { $0 > $1 })
r = prices.sorted { $0 > $1 }
print(r)`, `
Chữ «in» ngăn phần tham số với phần thân. Closure dài hơn một dòng thì nên đặt tên tham số, vì «$0» lúc đó khó đọc.

Gặp closure khó hiểu của người khác thì làm ngược lại: thêm dần tên và kiểu vào, nghĩa sẽ hiện ra.`],
      v: ['tabs', { title: 'Bỏ bớt từng phần', tabs: [
        { name: '1', s: { v: '(a: Int, b: Int) -> Bool in return a > b', w: 236, cut: 'dạng đầy đủ' }, n: 'Đủ kiểu tham số, kiểu trả về và «return».' },
        { name: '2', s: { v: 'a, b in return a > b', w: 180, cut: 'bỏ kiểu' }, n: '«prices» là mảng «Int», nên Swift tự biết «a» và «b» là «Int».' },
        { name: '3', s: { v: 'a, b in a > b', w: 140, cut: 'bỏ return' }, n: 'Chỉ có một biểu thức thì nó là giá trị trả về.' },
        { name: '4', s: { v: '$0 > $1', w: 96, cut: 'bỏ tên tham số' }, n: '«$0» là tham số thứ nhất, «$1» là thứ hai.' },
        { name: '5', s: { v: 'sorted { $0 > $1 }', w: 160, cut: 'đưa ra ngoài ngoặc' }, n: 'Closure là tham số cuối thì viết ra ngoài ngoặc tròn được. Đây là **trailing closure**, cách viết phổ biến nhất.' }] }] },
    { t: 'map, filter, reduce', s: 'map và bạn bè', g: 'm', d: [`
Vòng lặp nói **làm thế nào**: tạo mảng rỗng, đi từng phần tử, thêm vào. «map» nói thẳng **muốn gì**: đổi mỗi phần tử thành một thứ khác. Người đọc hiểu ngay mà không phải lần theo từng bước.

Ba hàm dưới đây thay cho phần lớn vòng lặp trên mảng. Chúng không sửa mảng gốc mà trả về kết quả mới.`,
      swift({ run: '[70, 100, 80]\n[40, 50]\n125\n[3]' })`
let prices = [35, 50, 40]
print(prices.map { $0 * 2 })
print(prices.filter { $0 >= 40 }.sorted())
print(prices.reduce(0) { $0 + $1 })
print(["3", "ba"].compactMap { Int($0) })`, `
«compactMap» giống «map» nhưng bỏ các «nil». Còn «forEach» chỉ chạy qua từng phần tử, không trả về gì.

! Đừng dồn mọi thứ vào một dòng. Khối «reduce» dài hơn một phép tính thì vòng «for» thường dễ đọc hơn.`, book('closures', 'Closures')],
      v: ['tabs', { title: 'Từng phần tử đi qua closure', tabs: [
        { name: 'map', s: { f: 'map', g: '$0 * 2', r: [70, 100, 80] }, n: 'Biến đổi từng phần tử. Ba vào, ba ra.' },
        { name: 'filter', s: { f: 'filter', g: '$0 >= 40', r: [50, 40] }, n: 'Giữ phần tử cho kết quả «true», thứ tự như cũ.' },
        { name: 'reduce', s: { f: 'reduce(0)', g: '$0 + $1', r: [125] }, n: 'Gộp lại thành một giá trị. «$0» là phần đã gộp, «$1» là phần tử mới, bắt đầu từ 0.' }] }] }],
  quiz: [
    { q: 'Kiểu nào nhận hai «Int» và trả về «Bool»?', a: ['(Int, Int) -> Bool', 'Int, Int: Bool', 'Bool(Int, Int)'], c: 0, w: 'Tham số trong ngoặc, mũi tên, rồi kiểu trả về.' },
    { q: 'Muốn đổi mảng tên món thành mảng độ dài tên, dùng gì?', a: ['filter', 'map', 'reduce'], c: 1, w: 'Mỗi phần tử thành một phần tử mới: «names.map { $0.count }».' },
    { q: '«$1» trong closure là gì?', a: ['Tham số đầu tiên', 'Tham số thứ hai', 'Giá 1 đô'], c: 1, w: 'Đếm từ 0, nên «$1» là thứ hai.' }]
},
{
  id: 'capture', name: 'Closure giữ biến', sum: 'Closure nhớ những gì quanh nó, và có thể sống lâu hơn hàm tạo ra nó.',
  steps: [
    { t: 'Closure giữ biến bên ngoài', s: 'Capture', g: 'c', d: [`
Closure dùng được biến ở nơi nó được viết ra. Nó **giữ** (capture) chính biến đó, không phải một bản sao. Hàm tạo ra biến đã chạy xong, biến vẫn sống vì closure còn giữ.

~ Người pha chế mang theo tờ ghi số của mình. Quầy cũ dọn đi rồi, tờ giấy vẫn nằm trong túi.

Bình thường biến cục bộ mất đi khi hàm xong. Ở đây closure còn cần «cups», nên Swift đặt nó ở vùng nhớ sống lâu hơn (heap) và giữ tới khi không còn closure nào dùng.`],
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
        { l: [3], s: { cups: 0, next: 1 }, n: 'Trả về closure. Hàm xong, nhưng «cups» vẫn còn vì closure giữ nó.' },
        { l: [9, 4, 5], s: { cups: 1, next: 1 }, o: '1', n: 'Gọi lần một: biến được giữ tăng lên 1.' },
        { l: [10, 4, 5], s: { cups: 2, next: 1 }, o: '2', n: 'Gọi lần hai: vẫn là biến đó, nên nhớ được số cũ.' }] }] },
    { t: 'Gán closure là dùng chung', s: 'Dùng chung', g: 'c', d: [`
Closure là **kiểu tham chiếu**. Gán sang tên khác thì hai tên cùng dùng một closure, chung luôn các biến đã giữ. Gọi lại hàm tạo thì mới có bộ biến mới.`,
      swift({ title: 'Giữ giá trị lúc này thôi', run: '10' })`
var price = 10
let show = { [price] in print(price) }
price = 99
show()`, `
«[price]» gọi là **capture list**: chụp lại giá trị ngay lúc tạo closure, sau đó đổi bên ngoài không ảnh hưởng.

Cần tới nó khi closure chạy **sau này** mà bạn muốn giá trị của **bây giờ**.`],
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
        { l: [7], s: { x: 1, b: 1 }, n: '«b» trỏ vào cùng một máy.' },
        { l: [8], s: { x: 2, b: 1 }, o: '2', n: 'Bấm ở «b» thì ra số 2, vì chung một biến «cups».' },
        { l: [9], s: { x: 2, y: 0, b: 2 }, n: 'Gọi hàm tạo lần nữa: có máy mới, biến mới.' },
        { l: [10], s: { x: 2, y: 1, b: 2 }, o: '1', n: 'Máy mới đếm lại từ đầu.' }] }] },
    { t: '@escaping: closure ở lại sau hàm', s: '@escaping', g: 'k', d: [`
Đưa closure vào một hàm thì có hai khả năng: hàm gọi nó ngay, hoặc cất đi để gọi sau. Khác nhau nhiều đấy: closure được cất lại thì mọi thứ nó giữ cũng phải sống theo.

Mặc định, closure truyền vào chỉ được dùng **trong lúc** hàm chạy. Nếu hàm **cất** nó để gọi sau, phải ghi «@escaping». Người đọc nhìn vào là biết: closure này có thể chạy rất lâu sau đó.`,
      swift({ title: 'Cất mà không khai báo', bad: 'non-escaping parameter' })`
func remind(_ job: () -> Void) -> [() -> Void] {
    [job]
}`,
      swift({ run: 'Đã nhận phiếu\nTrà xong rồi' })`
func keep(_ job: @escaping () -> Void) -> [() -> Void] {
    print("Đã nhận phiếu")
    return [job]
}
let jobs = keep { print("Trà xong rồi") }
jobs[0]()`],
      v: ['sorter', { title: 'Có cần @escaping không?', ask: 'Tham số closure này có cần @escaping không?', yes: 'Cần', no: 'Không', items: [
        { txt: 'Hàm gọi closure cho từng phần tử của mảng rồi trả về, như «map».', yes: false, why: 'Hàm xong là không ai còn cần closure nữa.' },
        { txt: 'Hàm thêm closure vào một mảng để gọi khi trà pha xong.', yes: true, why: 'Closure được cất lại, sống lâu hơn lời gọi hàm.' },
        { txt: 'Hàm trả về một closure mới có dùng closure được truyền vào.', yes: true, why: 'Closure mới giữ closure cũ, và nó đi ra khỏi hàm.' },
        { txt: 'Hàm gọi closure hai lần ngay trong thân.', yes: false, why: 'Gọi mấy lần cũng được, miễn là trong lúc hàm chạy.' }] }] },
    { t: '@autoclosure: để dành, chưa tính', s: '@autoclosure', g: 't', d: [`
Xem «a ?? tinhRatLau()». Nếu «a» có sẵn giá trị mà vẫn tính vế phải thì phí công. Nhưng bắt người dùng viết «a ?? { tinhRatLau() }» thì rườm rà.

«@autoclosure» tự gói biểu thức ở nơi gọi thành closure. Nơi gọi viết như truyền giá trị thường, nhưng biểu thức chỉ được tính khi hàm cần tới.

Bạn đã dùng nó rồi: vế phải của «??» và «&&» chỉ được tính khi cần. Tự viết thì hiếm, và nên viết ít, vì người đọc nơi gọi không thấy là code bị hoãn lại.`, book('closures#Autoclosures', 'Autoclosures')],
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
        { l: [8], s: { debug: 0 }, n: 'Trông như gọi «report()» ngay, nhưng thật ra chưa.' },
        { l: [6], s: { debug: 0 }, o: 'Bỏ qua', n: '«debug» sai nên «text()» không được gọi. Không tốn công tính.' },
        { l: [9, 6], s: { debug: 1 }, n: 'Lần này cần.' },
        { l: [2, 3, 6], s: { debug: 1, run: 1 }, o: 'Đang tính...\nBáo cáo', n: 'Bây giờ «report()» mới chạy.' }] }] }],
  quiz: [
    { q: 'Closure giữ biến «total» ở ngoài. Sau đó «total» đổi, closure đọc được giá trị nào?', a: ['Giá trị lúc tạo closure', 'Giá trị mới nhất', 'nil'], c: 1, w: 'Nó giữ chính biến đó. Muốn chụp giá trị thì ghi «[total]».' },
    { q: '«let b = a» với «a» là closure có biến đếm bên trong. Gọi «b()» thì bộ đếm của «a»?', a: ['Cũng tăng', 'Không đổi', 'Về 0'], c: 0, w: 'Hai tên, một closure.' },
    { q: 'Khi nào phải ghi «@escaping»?', a: ['Khi closure có tham số', 'Khi closure có thể được gọi sau khi hàm kết thúc', 'Khi closure trả về giá trị'], c: 1, w: 'Ví dụ khi cất vào mảng hoặc property.' }]
});
