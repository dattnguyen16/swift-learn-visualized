part('Nền tảng',
{
  id: 'bat-dau', name: 'Trước khi bắt đầu', sum: 'Khoá này giúp được gì, nên học theo đường nào, và thử soi một màn hình trước khi học để cuối khoá so lại.',
  steps: [
    { t: 'Học xong khoá này bạn làm được gì', s: 'Toàn cảnh', g: 'k', src: ['rg-la-gi', 'rg-vi-sao'], new: { 'design pattern': 'Cách giải đã có tên cho một loại vấn đề hay gặp khi thiết kế code.' }, d: [`
Tuần đầu tiên, màn hình đặt phòng chỉ có 80 dòng và sửa gì cũng nhanh. Nửa năm sau nó dài 900 dòng. Mỗi lần thêm một cách trả tiền, bạn phải đụng vào năm tệp rồi cầu mong không làm hỏng màn hình khác. Code vẫn chạy, chỉ là không ai còn dám sửa.

**Design pattern** là những cách giải đã có tên cho đúng loại vấn đề đó. Khoá này dạy bạn nhận ra vấn đề trước, sau đó mới chọn pattern. Nhiều lúc câu trả lời là không cần pattern nào cả.

Học xong, bạn sẽ:

- Nhìn một màn hình dài và chỉ ra được nó sẽ hỏng ở đâu khi yêu cầu thay đổi.
- Chọn được pattern hợp với vấn đề, hoặc giải thích được vì sao viết thẳng là đủ.
- Đọc được dự án viết theo MVC, MVVM, Coordinator, VIPER hay Clean Architecture mà không bị lạc.
- Tách dần một màn hình dài thành nhiều phần nhỏ có test, trong lúc app vẫn phát hành đều.
- Trả lời được những câu phỏng vấn về SOLID, pattern và kiến trúc bằng ví dụ của chính mình.

~ App mà ta xây dần suốt khoá là một **app đặt phòng**. Còn mỗi khi gặp một ý khó, ta ghé qua chính **khách sạn** đó. Lễ tân, buồng phòng, bếp và bảo vệ mỗi người giữ một việc, còn khách chỉ cần biết quầy lễ tân. Code dễ sửa cũng chia việc như vậy.`],
      v: sys('Bấm để đi qua từng phần của khoá', 'man vm o=Khớp_nối / chi=Điều_hướng xuong=Nơi_tạo_object api', 'man-vm vm-o o-api xuong-vm chi-man', [
        ['**Phần I** dạy bạn nhận ra code khó sửa, rồi năm nguyên tắc SOLID giải thích vì sao nó khó sửa.', 'man amber 900 dòng', { hot: 'man', dim: 'vm o chi xuong api' }],
        ['**Phần II** lo chuyện tạo object ở đâu và đưa vào chỗ cần dùng thế nào, để thay được bằng bản giả khi test.', 'xuong>vm data đồ dùng', { hot: 'xuong vm', dim: 'o chi api' }],
        ['**Phần III** ghép các phần lại với nhau: bọc thư viện ngoài, giấu API rườm rà, thêm việc quanh lời gọi mạng.', 'vm>o ask; o>api ask', { hot: 'o api', dim: 'chi xuong' }],
        ['**Phần IV** chia việc và báo tin: đổi cách tính giá, giữ trạng thái đơn cho đúng, báo cho nhiều nơi cùng biết.', 'vm>man ans đơn đã đổi', { hot: 'vm man', dim: 'chi xuong api' }],
        ['**Phần V** tổ chức cả app theo MVC, MVVM, Coordinator, Repository, Redux và Clean Architecture.', '', { hot: 'man vm o chi xuong api', run: ['man-vm', 'vm-o', 'o-api', 'xuong-vm', 'chi-man'] }],
        ['**Phần VI** dạy cách dùng cho đúng: bỏ bớt pattern thừa, sửa dần một màn hình dài, trả lời phỏng vấn, rồi làm trọn một app.', 'man ans 120 dòng, có test', { hot: 'man vm', dim: '' }]]) },
    { t: 'Chọn đường học cho mình', s: 'Đường học', g: 'k', src: ['rg-vi-sao'], d: [`
Khoá có 32 chương bài học và một chương tra cứu. Có hai đường để đi:

- **Đường đầy đủ** đi lần lượt từ chương 1 tới chương 32. Mỗi ngày một chương thì mất khoảng một tháng.
- **Đường ôn phỏng vấn** có 18 chương, là những chương có hình cái bia ở mục lục. Phần còn lại để dành khi cần tra.

Bạn trả lời vài câu hỏi trong hình để xem nên bắt đầu từ đâu.

Chương nào cũng mở đầu bằng một rắc rối thật trong app, sau đó mới tới cách giải, cái giá phải trả, và lúc không nên dùng. Cuối chương có câu ôn, trong đó một câu bạn phải **tự trả lời thành lời** trước khi mở câu mẫu. Đừng bỏ qua câu đó. Đọc thấy hiểu thì dễ, còn kể lại được cho người khác mới là học xong.`],
      v: ['decide', { title: 'Nên bắt đầu từ đâu?', nodes: {
        start: { q: 'Bạn có buổi phỏng vấn trong khoảng một tháng tới không?', y: 'ngan', n: 'code' },
        ngan: { r: 'Đường ôn phỏng vấn, 18 chương', d: 'Bạn theo các chương có hình cái bia, mỗi ngày một chương. Tới chương 31 thì nói câu trả lời thành lời, đừng chỉ đọc.' },
        code: { q: 'Bạn đang phải sửa một dự án có sẵn, dài và ít test?', y: 'cu', n: 'kien' },
        cu: { r: 'Học phần I và II, rồi chương 30', d: 'Phần I giúp bạn chỉ ra nơi cần sửa, phần II giúp thay được bằng bản giả để test, còn chương 30 đi từng bước sửa một màn hình dài.' },
        kien: { q: 'Bạn sắp dựng một app mới và đang phân vân chọn kiến trúc?', y: 'moi', n: 'het' },
        moi: { r: 'Học chương 1, 3, 4, 6, rồi phần V', d: 'Bốn chương đó là nền của mọi kiến trúc. Phần V so MVC, MVVM, Redux và Clean Architecture trên cùng một app.' },
        het: { r: 'Đi lần lượt từ chương 1', d: 'Các chương nối tiếp nhau, và app đặt phòng cũng lớn dần lên theo từng phần.' } } }] },
    { t: 'Bạn cần biết gì trước', s: 'Cần biết trước', g: 'q', src: ['sb-protocol', 'sb-enum', 'chay'], d: [`
Khoá này nói về cách sắp xếp code, nên coi như bạn đã viết được code Swift. Bạn cần quen với những phần sau:

- «protocol», «struct», «class» và «enum» có giá trị đi kèm.
- Closure, tức là truyền một hàm như truyền một biến.
- Vài màn hình SwiftUI có «@State», và biết sơ «async/await».
- Một bài test nhỏ viết bằng «@Test» và «#expect».

<p>Phần nào còn lạ thì ghé khoá ${over('swift', 'protocol-1', 'Swift')} hoặc ${over('swiftui', 'state-1', 'SwiftUI')} trước. Chưa viết test bao giờ thì xem ${over('swift', 'package-4', 'chương 32 khoá Swift')}. Chương 7 có nhắc tới «actor» và «Sendable», bạn chưa học thì xem khoá ${over('swift-concurrency', 'actor-1', 'Swift Concurrency')}.</p>

Bạn chưa cần biết UIKit. Đoạn nào nhắc tới nó, bài sẽ giải thích đủ để bạn đọc được dự án cũ.

Thử năm câu trong hình. Sai một hai câu cũng không sao, bạn chỉ cần xem lại đúng phần đó.`],
      v: ['sorter', { title: 'Bạn đã sẵn sàng chưa?', ask: 'Câu này đúng hay sai?', yes: 'Đúng', no: 'Sai', items: [
        { txt: 'Biến có kiểu «any PaymentMethod» giữ được bất kỳ kiểu nào làm theo protocol «PaymentMethod».', yes: true, why: 'Protocol nói kiểu đó phải làm được gì, còn bên trong là «struct» hay «class» nào cũng được. Gần như cả khoá dựa trên ý này.' },
        { code: swift({ solo: 1, run: '800000' })`
import Foundation
struct Room { var price: Int }
let a = Room(price: 800_000)
var b = a
b.price = 500_000
print(a.price)  // in ra 800000`, yes: true, why: '«struct» được chép khi gán, nên sửa «b» không ảnh hưởng tới «a». Nếu «Room» là «class» thì «a» cũng đổi theo.' },
        { txt: 'Một «enum» trong Swift chỉ chứa được tên các trường hợp, không kèm thêm dữ liệu.', yes: false, why: 'Mỗi trường hợp có thể mang dữ liệu riêng, như «case paid(amount: Int)». Chương 16 dùng điều này để chặn những trạng thái vô lý.' },
        { txt: 'Hai object giữ nhau bằng tham chiếu thường thì cả hai không bao giờ được giải phóng.', yes: true, why: 'Đây là vòng giữ nhau. Muốn gỡ thì một bên phải giữ bằng «weak». Chương 17 gặp lại chuyện này.' },
        { txt: 'Hàm có «async» thì chắc chắn chạy ở một thread khác.', yes: false, why: '«async» chỉ nói rằng hàm có thể tạm dừng. Nó chạy ở đâu thì tuỳ nơi khai báo, xem khoá Swift Concurrency.' }] }] },
    { t: 'Chuẩn bị để chạy code trong khoá', s: 'Chuẩn bị máy', g: 'm', src: ['chay'], d: [`
Hầu hết code trong khoá là chương trình ngắn chạy được ngay. Kết quả in dưới mỗi đoạn là kết quả thật, bấm Sao chép rồi chạy là thấy giống. Có ba kiểu:

- **Chương trình thường**: tạo một dự án Command Line Tool trong Xcode, vào Build Settings đổi **Swift Language Version** thành **Swift 6**, rồi dán vào «main.swift».
- **Test**, là đoạn có dòng «import Testing»: gõ «swift package init» ở một thư mục trống, dán đè lên tệp có sẵn trong «Tests», rồi gõ «swift test».
- **Màn hình**, là đoạn có «View» hoặc «App»: dán vào một dự án app iOS. Đoạn nào có «@main» thì dán đè lên tệp App mà Xcode viết sẵn, vì một app chỉ có một «@main».

<p>Những đoạn có màn hình đã dựng được với SDK của iPhone, nhưng chưa ai mở lên xem. ${to('tra-cuu-6', 'Bước cuối của khoá')} liệt kê đủ từng đoạn.</p>`, swift({ title: 'main.swift', run: 'Phòng đôi 800.000đ một đêm' })`
print("Phòng đôi \(vnd(800_000)) một đêm")`, `
Hàm «vnd» để viết tiền cho dễ đọc. Nó không có sẵn trong Swift, nên nút Sao chép tự chép kèm. Mọi hàm phụ khác trong khoá cũng vậy.

! Đừng bỏ qua bước đổi sang Swift 6. Xcode 27 vẫn tạo dự án mới ở Swift 5, và khi đó nhiều đoạn về sau, nhất là ở chương 7, cho kết quả ngược với bài.

# Dự án app mới tạo từ Xcode 26 trở đi đặt mọi kiểu vào «MainActor» theo mặc định, còn Command Line Tool và package thì không. Vài đoạn vì vậy chạy khác nhau giữa hai bên. Gặp những đoạn đó, bài ghi thêm một dòng **Trong app mới** ngay dưới kết quả.`],
      v: flowOf('Ba kiểu dự án để chạy code: Command Line Tool với tệp main.swift, package chạy bằng swift test, và dự án app iOS cho đoạn có View.', [['Command Line Tool', 'main.swift', C.amber], ['Package', 'swift test', C.sage], ['Dự án app iOS', 'View, App', C.lav]], []) },
    { t: 'Soi thử một màn hình trước khi học', s: 'Soi thử trước', g: 'q', src: ['chay'], d: [`
Đây là một màn hình đặt phòng rút gọn. Nó chạy đúng, và rất giống những gì ta viết khi đang vội:`, swift({ title: 'Màn hình đặt phòng', run: 'GỬI https://api.example.com/bookings 1632000\nTổng cộng 1.632.000đ' })`
final class BookingScreen {
    var nights = 2
    var kind = "don"
    var pay = "the"

    func confirm() {
        var price = 500_000
        if kind == "doi" { price = 800_000 }
        if kind == "suite" { price = 2_000_000 }
        var total = price * nights
        if nights >= 7 { total = total * 90 / 100 }
        if pay == "the" { total += total * 2 / 100 }
        print("GỬI https://api.example.com/bookings \(total)")
        print("Tổng cộng", vnd(total))
    }
}

let screen = BookingScreen()
screen.kind = "doi"
screen.confirm()`, `
Bạn lấy giấy ra và trả lời ba câu, mỗi câu một hai dòng:

- Muốn viết test cho riêng phần tính tiền thì làm thế nào?
- Khách sạn mở thêm phòng gia đình. Bạn phải sửa những nơi nào, và quên một nơi thì khách thấy gì?
- Đồng nghiệp gõ nhầm «"dôi"» thay cho «"doi"». Ai phát hiện ra trước, compiler hay khách?

Viết xong thì **giữ tờ giấy lại**, rồi hãy bấm hình để so. Chương 30 sẽ quay lại đúng màn hình này và sửa nó từng bước.`],
      v: ripple('Mỗi yêu cầu đụng vào phần nào của hàm?', ['Thêm phòng gia đình', 'Đổi phí quẹt thẻ', 'Viết test phần tính tiền'], { x: ['Giá_theo_loại Giảm_ở_dài Phí_quẹt_thẻ Gửi_server In_kết_quả', ['0', '2', '0 1 2 3 4'], [
        'Chỉ một phần phải sửa, nhưng quên thì không ai báo. Gõ «"giadinh"» mà chưa thêm nhánh thì khách trả giá phòng đơn, 500.000đ.',
        'Chỉ sửa một dòng. Có điều dòng đó nằm giữa hàm, nên bạn vẫn phải đọc hết hàm mới dám chắc là không làm hỏng phần khác.',
        'Phải đụng vào mọi phần. Test gọi «confirm()» là gửi đơn thật lên server, còn kết quả thì chỉ in ra chứ không trả về để so.']] }, 'Bạn trả lời ra giấy trước rồi hãy bấm.', 'Phần') }
  ],
  quiz: []
},
{
  id: 'giup-gi', name: 'Design pattern giúp được gì', sum: 'Một cách giải có tên cho một vấn đề lặp lại, và những lúc viết thẳng lại tốt hơn.',
  goals: ['Kể được một pattern gồm những phần nào và khác một đoạn code mẫu ra sao', 'Xếp được một vấn đề vào đúng nhóm pattern theo việc cần làm', 'Quyết định được lúc nào viết thẳng tốt hơn dùng pattern'],
  mine: 'Tìm trong app của bạn một đoạn từng khiến hai người trong nhóm tranh cãi về cách viết. Ghi lại vấn đề của đoạn đó bằng đúng một câu, chưa cần nói tên pattern nào. Cuối khoá bạn đọc lại câu này.',
  steps: [
    { t: 'Ba người giải cùng một việc theo ba kiểu', s: 'Một việc, ba kiểu', g: 'v', src: ['rg-vi-sao', 'rg-lich-su'], d: [`
Nhóm bạn có ba người, và app đặt phòng cần thêm nhiều cách tính giá. Người thứ nhất viết thêm «if» vào hàm cũ. Người thứ hai tạo một class con cho từng loại phòng. Người thứ ba truyền vào một hàm tính giá. Cả ba bản đều chạy được, nhưng tới buổi xem code thì ai cũng phải đọc từ đầu mới hiểu người kia định làm gì.

Những vấn đề kiểu này không mới. Người đi trước đã gặp chúng rất nhiều lần, giữ lại cách giải nào chạy tốt rồi **đặt tên** cho nó. Nhờ có tên, một cuộc họp dài rút lại còn một câu “phần tính giá mình dùng Strategy nhé”. Người nghe biết ngay code được chia ra sao, nên mở tệp nào, và cách đó yếu ở đâu.

~ Lễ tân chỉ cần nói “phòng 201 trả muộn” là buồng phòng biết phải dời giờ dọn, còn kế toán biết phải tính thêm tiền. Không ai phải giải thích lại quy trình từ đầu, vì cả khách sạn dùng chung một câu.`],
      v: seq('Cùng một buổi xem code', 'khach=Bạn khach2=Đồng_nghiệp', {
        'Chưa có tên chung': [['0>1 ask xem giúp phần tính giá', 'Bạn nhờ đồng nghiệp xem phần tính giá vừa viết.', [['Đã mất', '0 phút']]], ['1>0 bad sao có bốn kiểu này?', 'Đồng nghiệp thấy bốn kiểu lạ, phải hỏi từng kiểu để làm gì.', [['Đã mất', '10 phút']]], ['0>1 data giải thích từng kiểu', 'Bạn kể lại từ đầu: kiểu này giữ công thức, kiểu kia chọn công thức…', [['Đã mất', '25 phút', 1]]], ['1>0 ask vậy sửa ở đâu?', 'Hiểu xong rồi mới bàn được tới chỗ cần góp ý.', [['Đã mất', '40 phút', 1]]]],
        'Có tên chung': [['0>1 ask phần giá dùng Strategy', 'Một câu đã nói xong cách chia code.', [['Đã mất', '0 phút']]], ['1 amber biết phải nhìn vào đâu', 'Đồng nghiệp biết sẽ có một protocol, vài kiểu làm theo, và một nơi chọn.', [['Đã mất', '1 phút']]], ['1>0 ans ai chọn công thức?', 'Câu hỏi đi thẳng vào điểm yếu của cách này: người chọn phải biết các công thức khác nhau ra sao.', [['Đã mất', '5 phút', 1]]]] }) },
    { t: 'Bốn phần cần nhớ của một pattern', s: 'Bốn phần', g: 'c', src: ['wiki-pattern', 'rg-la-gi', 'chay'], d: [`
Sách về pattern thường tả mỗi cái bằng hơn mười mục. Bạn chỉ cần nhớ bốn, là **tên**, **vấn đề** mà nó giải, **cách giải** nói những phần nào biết những phần nào, và **cái giá** phải trả. Thiếu phần vấn đề thì tên pattern chỉ còn là tiếng lóng.

Lấy Strategy làm ví dụ. Vấn đề là giá phòng tính theo nhiều công thức, mà công thức thì thay đổi theo mùa. Cách giải là để màn hình chỉ biết “một cách tính giá”, còn tính thế nào thì mỗi công thức tự lo:`, swift({ title: 'Strategy ở dạng ngắn nhất', run: '5.600.000đ\n5.040.000đ' })`
protocol PriceRule {
    func total(nightly: Int, nights: Int) -> Int
}
struct Normal: PriceRule {
    func total(nightly: Int, nights: Int) -> Int {
        nightly * nights
    }
}
struct LongStay: PriceRule {  // ở từ 7 đêm được bớt 10%
    func total(nightly: Int, nights: Int) -> Int {
        let full = nightly * nights
        return nights >= 7 ? full * 90 / 100 : full
    }
}

func showPrice(_ rule: any PriceRule) {
    print(vnd(rule.total(nightly: 800_000, nights: 7)))
}
showPrice(Normal())
showPrice(LongStay())`, `
Phần cái giá cũng nhìn thấy ngay: để nhân hai con số, ta phải viết một protocol và hai kiểu. Có hai công thức thật thì đáng, còn chỉ có một thì không.

! Pattern không phải đoạn code để chép. Nó giống bản thiết kế nhà hơn là công thức nấu ăn: bản thiết kế cho biết nhà có mấy phòng và phòng nào thông với phòng nào, còn xây bằng gì thì tuỳ mảnh đất của bạn.`],
      v: deps('Strategy qua bốn phần', 'man=showPrice o=PriceRule / luat=Normal luat2=LongStay', [
        ['**Vấn đề.** Nếu hàm hiện giá biết thẳng từng công thức thì mỗi công thức mới lại phải sửa hàm này.', 'man!luat; man!luat2 biết thẳng', { gone: 'o' }],
        ['**Cách giải.** Thêm một protocol ở giữa. Hàm hiện giá chỉ biết protocol, còn hai công thức làm theo protocol đó.', 'man>o hỏi giá; luat~o; luat2~o', { hot: 'o' }],
        ['**Tên.** Cách chia này gọi là Strategy. Nghe tên là biết phải tìm một protocol và vài kiểu làm theo nó.', 'man>o hỏi giá; luat~o; luat2~o', { tag: { o: 'Strategy' }, hot: 'o' }],
        ['**Cái giá.** Từ một hàm thành ba kiểu, và người đọc phải nhảy thêm một lần mới thấy công thức.', 'man>o hỏi giá; luat~o; luat2~o', { hot: 'o luat luat2', kv: [['Số kiểu phải đọc', '3', 1], ['Thêm công thức mới', 'không sửa kiểu cũ']] }]]) },
    { t: '23 pattern chia làm ba nhóm theo việc chúng làm', s: 'Ba nhóm', g: 'k', src: ['gof', 'rg-lich-su', 'rg-nhom', 'tinh'], new: { 'Gang of Four': 'Bốn tác giả của cuốn Design Patterns năm 1994, hay viết tắt là GoF.', creational: 'Nhóm pattern lo việc tạo object.', structural: 'Nhóm pattern lo việc ghép các kiểu và object lại với nhau.', behavioral: 'Nhóm pattern lo việc chia việc và trao đổi giữa các object.' }, d: [`
Ý tưởng ghi lại những cách giải hay đến từ nghề xây dựng, trong sách của kiến trúc sư Christopher Alexander. Năm 1994, Erich Gamma, Richard Helm, Ralph Johnson và John Vlissides mang ý đó sang lập trình bằng cuốn **Design Patterns**, gồm 23 pattern viết bằng C++ và Smalltalk. Dân trong nghề gọi bốn người là **Gang of Four**, viết tắt là GoF.

Sách chia ${calc('5 + 7 + 11', '23')} pattern làm ba nhóm. Bạn không cần thuộc tên ngay, chỉ cần biết mỗi nhóm trả lời câu hỏi nào:

${grid('Nhóm|Trả lời câu hỏi|Gồm những pattern', [
  ['**Creational**, tạo object', 'Ai tạo object này, tạo ở đâu?', 'Factory Method, Abstract Factory, Builder, Prototype, Singleton'],
  ['**Structural**, ghép lại', 'Hai phần này nối với nhau thế nào?', 'Adapter, Bridge, Composite, Decorator, Facade, Flyweight, Proxy'],
  ['**Behavioral**, chia việc', 'Việc này ai làm, làm xong báo cho ai?', 'Chain of Responsibility, Command, Interpreter, Iterator, Mediator, Memento, Observer, State, Strategy, Template Method, Visitor']], 'Ba nhóm pattern, câu hỏi mỗi nhóm trả lời và tên các pattern')}

Những tên bạn hay nghe trong nghề iOS như MVC, MVVM, Coordinator, Repository hay dependency injection **không nằm trong 23 pattern này**. Chúng ra đời ở nơi khác, và được dạy ở phần II và phần V.`],
      v: mix_('Vấn đề này nên tìm trong nhóm nào?', [['Vấn đề', ['Server gửi về nhiều loại phòng', 'SDK trả tiền đổi tên hàm', 'Ba màn hình cần biết đơn vừa đổi', 'Lời gọi API nào cũng cần ghi log', 'Cách tính giá đổi theo mùa']]], k => {
        const at_ = [0, 1, 2, 1, 2][k], why = ['Phải chọn đúng kiểu để tạo từ dữ liệu server, nên tìm trong nhóm **creational**. Chương 8 dạy Factory.', 'Hai bên không khớp nhau, phải có một phần đứng giữa để nối. Đó là việc của nhóm **structural**, cụ thể là Adapter ở chương 10.', 'Đây là chuyện báo tin giữa các object, thuộc nhóm **behavioral**. Chương 18 dạy Observer.', 'Thêm việc quanh một object có sẵn là ghép, nên thuộc nhóm **structural**. Chương 12 dạy Decorator.', 'Cùng một việc có nhiều cách làm và phải đổi qua lại, thuộc nhóm **behavioral**. Chương 15 dạy Strategy.'][k];
        return { defs: [['Creational', () => DEV.works(at_ ? C.stone : C.peach), 0, at_ === 0], ['Structural', () => at(-20, 0, 0, zoom(.8, DEV.plug(at_ === 1 ? C.sage : C.stone))) + at(26, 0, 0, zoom(.8, DEV.socket())), 0, at_ === 1], ['Behavioral', () => at_ === 2 ? DEV.horn() : ghost(DEV.horn(), .5), 0, at_ === 2]], rods: [], n: why };
      }) },
    { t: 'Swift đã làm sẵn nhiều pattern', s: 'Swift làm sẵn', g: 'c', src: ['norvig', 'rg-che', 'chay'], d: [`
Cuốn sách năm 1994 lấy ví dụ chủ yếu bằng C++, mà C++ thời đó chưa có closure. Hai năm sau, Peter Norvig thử làm lại 23 pattern bằng Lisp và Dylan. Ông thấy **16 trong 23 pattern** trở nên đơn giản hơn hẳn, hoặc biến mất vì ngôn ngữ đã lo.

Swift cũng vậy. Đoạn dưới đây dùng Strategy mà không cần một protocol hay class nào, vì closure đã là “một cách làm đưa từ ngoài vào”:`, swift({ title: 'Strategy chỉ bằng một closure', run: '["500.000đ", "800.000đ", "2.000.000đ"]\n["2.000.000đ", "800.000đ", "500.000đ"]' })`
let prices = [800_000, 2_000_000, 500_000]

let cheapFirst = prices.sorted { $0 < $1 }
let dearFirst = prices.sorted { $0 > $1 }
print(cheapFirst.map { vnd($0) })
print(dearFirst.map { vnd($0) })`, `
Bạn vẫn nên học tên của những pattern đã có sẵn, vì hai lý do. Thứ nhất, vấn đề thì vẫn còn đó, chỉ có cách viết là ngắn đi. Thứ hai, người khác vẫn gọi chúng bằng tên cũ, trong tài liệu, trong buổi xem code và trong phòng phỏng vấn.

Bảng này cho biết Swift đã lo phần nào, để khi đọc một bài mẫu viết bằng Java bạn biết nên viết lại ngắn ra sao:

${grid('Pattern|Swift đã có', [['Iterator', '«for-in» và «Sequence»'], ['Strategy', 'closure'], ['Prototype', '«struct» tự chép khi gán'], ['State', '«enum» có giá trị đi kèm'], ['Singleton', '«static let»'], ['Observer', '«@Observable»'], ['Decorator', '«ViewModifier» của SwiftUI']], 'Những pattern mà Swift và SwiftUI đã làm sẵn')}`],
      v: ['sorter', { title: 'Swift có sẵn hay phải tự viết?', ask: 'Việc này Swift đã làm sẵn phần lớn chưa?', yes: 'Có sẵn', no: 'Phải tự viết', items: [
        { txt: 'Đi lần lượt qua từng phòng trong danh sách mà không cần biết danh sách lưu ra sao.', yes: true, why: 'Đó là Iterator, và «for-in» làm sẵn. Kiểu nào làm theo «Sequence» cũng dùng được.' },
        { txt: 'Chép một đơn đặt phòng rồi sửa trên bản chép, bản gốc giữ nguyên.', yes: true, why: '«struct» tự chép khi gán. Ở ngôn ngữ chỉ có class thì phải viết pattern Prototype.' },
        { txt: 'Đổi hàm của SDK trả tiền thành hàm mà app đang mong đợi.', yes: false, why: 'Swift không biết hai bên nói gì với nhau, nên bạn phải tự viết Adapter. Chương 10 dạy cách làm.' },
        { txt: 'Cả app dùng chung một object, tạo đúng một lần dù nhiều thread gọi cùng lúc.', yes: true, why: '«static let» lo việc này. Còn có nên dùng chung hay không lại là chuyện khác, xem chương 7.' },
        { txt: 'Thử lại ba lần và ghi log quanh mọi lời gọi mạng.', yes: false, why: 'Bạn tự viết từng lớp bọc. Đó là Decorator ở chương 12.' }] }] },
    { t: 'Khi nào viết thẳng tốt hơn', s: 'Khi nào viết thẳng', g: 'm', src: ['yagni', 'rg-che', 'chay'], new: { YAGNI: 'Viết tắt của “You Aren’t Gonna Need It”, nhắc đừng làm trước phần chưa cần tới.' }, d: [`
Pattern nào cũng thêm kiểu, thêm tệp, và thêm một lần nhảy khi đọc code. Cái giá đó trả ngay hôm nay, còn cái lợi thì chỉ có khi thay đổi thật sự xảy ra.

Người ta gọi lời nhắc này là **YAGNI**, tức là đừng xây trước phần chưa cần. Theo Martin Fowler, làm trước một tính năng thì phải trả ba khoản. Đó là công viết nó, công của việc khác bị lùi lại, và công **mang nó theo**, vì phần thừa làm mọi lần sửa sau này khó hơn.

App chỉ có một cách tính giá thì đây là đủ:`, swift({ title: 'Đủ dùng khi chỉ có một công thức', run: '1.600.000đ' })`
func total(nightly: Int, nights: Int) -> Int {
    nightly * nights
}
print(vnd(total(nightly: 800_000, nights: 2)))`, `
Tháng sau có thêm giá ở dài ngày thì tách ra protocol cũng chưa muộn, vì sửa một hàm năm dòng rất nhanh. Còn nếu mùa giảm giá không bao giờ tới thì bạn đã không phải mang theo ba kiểu thừa.

Hai trường hợp đáng tách ngay từ đầu là khi đã có **hai cách làm thật**, và khi **test cần thay** phần đó bằng bản giả.

! Người mới học pattern hay thấy chỗ nào cũng dùng được. Có câu nói vui là khi trong tay chỉ có cái búa thì nhìn gì cũng ra cái đinh. Hãy bắt đầu từ vấn đề, đừng bắt đầu từ pattern.`],
      v: ['decide', { title: 'Có cần pattern không?', nodes: {
        start: { q: 'Vấn đề này có đang xảy ra thật trong app không?', y: 'swift', n: 'thang' },
        thang: { r: 'Viết thẳng', d: 'Để code ngắn và dễ đọc. Khi vấn đề tới, bạn sẽ biết rõ hơn cần tách ở đâu.' },
        swift: { q: 'Swift có sẵn cách làm ngắn hơn không, như closure, «enum» hay «struct»?', y: 'san', n: 'hai' },
        san: { r: 'Dùng cách có sẵn của Swift', d: 'Bạn vẫn gọi tên pattern khi trao đổi với nhóm, chỉ là không phải viết thêm kiểu.' },
        hai: { q: 'Có ít nhất hai cách làm khác nhau, hoặc test cần thay phần này bằng bản giả?', y: 'co', n: 'cho' },
        co: { r: 'Dùng pattern', d: 'Chọn pattern theo vấn đề, và viết ở dạng ngắn nhất còn giữ được ý.' },
        cho: { r: 'Viết thẳng, chờ thêm', d: 'Mới có một cách làm thì chưa biết phần nào sẽ thay đổi. Tách sớm rất dễ tách sai chỗ.' } } }] }
  ],
  quiz: [
    { q: 'Bạn thấy một bài mẫu Strategy viết bằng Java rồi chép cả năm class vào app, trong khi app chỉ có đúng một cách tính giá. Vấn đề của việc này là gì?', a: ['Có lời giải trước khi có vấn đề', 'Java và Swift có hai bộ pattern riêng', 'Còn thiếu một class cha cho năm class'], c: 0, g: 0, at: 2, w: 'Pattern luôn đi kèm vấn đề. Bỏ phần vấn đề ra thì năm class đó chỉ là năm tệp phải đọc thêm, kể cả khi chép đúng từng dòng.' },
    { q: 'Tuỳ dữ liệu server trả về, app phải tạo «SuiteCard», «RoomCard» hoặc một thẻ báo “loại phòng chưa hỗ trợ”. Bạn nên tìm cách giải ở nhóm nào?', a: ['Nhóm chia việc và báo tin', 'Nhóm tạo object', 'Nhóm ghép các phần lại'], c: 1, g: 1, at: 3, w: 'Câu hỏi ở đây là “ai quyết định tạo object nào”. Nhóm creational trả lời đúng câu đó, cụ thể là Factory ở chương 8.' },
    { q: 'Đồng nghiệp bảo: “Swift có closure rồi, khỏi cần học Strategy nữa.” Ý nào sát thực tế nhất?', a: ['Đúng, vì Strategy chỉ viết được bằng class', 'Closure chỉ làm cách viết ngắn đi', 'Sai, vì closure chỉ chạy được một lần'], c: 1, g: 0, at: 4, w: 'Vấn đề “một việc có nhiều cách làm” vẫn còn nguyên, và cả nhóm vẫn cần một cái tên để gọi nó. Closure là cách viết gọn, còn protocol hợp hơn khi mỗi cách làm có nhiều hàm hoặc cần giữ dữ liệu.' },
    { q: 'App có đúng một cổng thanh toán, chưa có kế hoạch thêm cổng khác. Một bạn đề nghị dựng sẵn khung cho năm cổng. Nên làm gì?', a: ['Dựng sẵn, vì để lâu thì sửa sẽ rất đắt', 'Dựng sẵn nhưng để trống bốn cổng kia', 'Viết cho một cổng, có cổng hai hãy tách'], c: 2, g: 2, at: 5, w: 'Khung cho năm cổng được đoán khi mới biết một cổng, nên rất dễ đoán sai hình dạng. Có cổng thứ hai rồi, bạn mới thấy hai bên giống nhau ở đâu.' },
    { q: 'Kể bằng lời của bạn: vì sao một nhóm ba người được lợi từ tên của pattern nhiều hơn một người làm một mình?', g: 0, at: 1, own: 'Tên pattern là cách nói ngắn. Nói “phần này là Strategy” thì hai người kia biết ngay có một protocol, vài kiểu làm theo và một nơi chọn, nên buổi xem code đi thẳng vào chỗ đáng bàn. Làm một mình thì mình đã nhớ sẵn ý định trong đầu, cái lợi chủ yếu đến khi vài tháng sau đọc lại.' }
  ]
},
{
  id: 'code-kho-sua', name: 'Nhận ra code khó sửa', sum: 'Năm dấu hiệu cho biết màn hình sắp khó sửa, và lúc nào nên để yên.',
  goals: ['Nhìn một yêu cầu rồi đếm được nó sẽ đụng những tệp nào', 'Chỉ ra được dấu hiệu nào đang có trong một đoạn code và cách chữa', 'Phân biệt được dấu hiệu nên sửa ngay với dấu hiệu nên để yên'],
  mine: 'Mở lịch sử sửa đổi của app, chọn lần thêm tính năng gần nhất rồi đếm xem nó đụng bao nhiêu tệp. Sau đó ghi ra ba tệp bị sửa nhiều nhất trong ba tháng qua, vì khoá này sẽ cần tới chúng.',
  steps: [
    { t: 'Một yêu cầu nhỏ mà phải sửa bốn tệp', s: 'Một việc, bốn tệp', g: 'v', src: ['sm-shotgun', 'smell', 'chay'], new: { 'code smell': 'Dấu hiệu nhìn thoáng qua là thấy trong code, gợi ý rằng bên dưới có thể có vấn đề về thiết kế.', 'shotgun surgery': 'Một thay đổi nhỏ mà phải sửa rải rác ở nhiều tệp.' }, d: [`
Khách sạn quyết định thu thêm 50.000đ phí dọn phòng cho mỗi lần ở. Nghe thì tưởng chỉ sửa một dòng. Mở dự án ra, bạn thấy tổng tiền được tính ở bốn nơi là màn hình chi tiết, giỏ đặt phòng, email xác nhận và widget. Bạn sửa ba nơi và quên email:`, swift({ title: 'Hai nơi cùng tính tổng', run: 'Tổng 1.650.000đ\nCảm ơn bạn. Tổng 1.600.000đ' })`
struct Stay { let nightly: Int, nights: Int }

func detailTitle(_ s: Stay) -> String {
    "Tổng \(vnd(s.nightly * s.nights + 50_000))"
}
func emailBody(_ s: Stay) -> String {
    "Cảm ơn bạn. Tổng \(vnd(s.nightly * s.nights))"
}

let stay = Stay(nightly: 800_000, nights: 2)
print(detailTitle(stay))
print(emailBody(stay))`, `
App vẫn build được và không có cảnh báo nào. Compiler không biết hai phép nhân kia phải luôn giống nhau, vì điều đó chỉ nằm trong đầu bạn.

Kent Beck gọi những dấu hiệu nhìn thoáng qua là thấy như vậy là **code smell**. Dấu hiệu này có tên riêng là **shotgun surgery**, nghĩa là một thay đổi nhỏ mà phải vá rải rác khắp nơi. Cách chữa là gom hiểu biết đó về một nơi, rồi để những nơi khác chỉ việc hỏi:`, swift({ title: 'Một nơi tính, các nơi khác hỏi', run: 'Tổng 1.650.000đ\nCảm ơn bạn. Tổng 1.650.000đ' })`
struct Stay {
    let nightly: Int, nights: Int
    var total: Int { nightly * nights + 50_000 }
}

let stay = Stay(nightly: 800_000, nights: 2)
print("Tổng \(vnd(stay.total))")
print("Cảm ơn bạn. Tổng \(vnd(stay.total))")`, `
~ Khách sạn dán giá phòng ở quầy, trong thang máy, trong từng phòng và trên tờ rơi. Mỗi lần đổi giá, có người phải đi thay từng tờ, và kiểu gì cũng sót một tờ. Lần sau họ chỉ để bảng giá ở quầy, còn các nơi khác ghi “xin hỏi lễ tân”.`],
      v: ripple('Bấm một yêu cầu để xem phải sửa mấy tệp', ['Thu phí dọn phòng', 'Giảm giá ở dài ngày', 'Thêm màn hình hoá đơn'], {
        'Mỗi nơi tự tính': ['Chi_tiết Giỏ Email Widget Hoá_đơn', ['0 1 2 3', '0 1 2 3', '+4'], [
          'Bốn tệp cùng phải sửa. Quên một tệp thì khách thấy hai số tiền cho một đơn.', 'Lại bốn tệp đó. Lần thứ hai thì ai cũng tưởng mình đã thuộc, nên càng dễ sót.', 'Chỉ viết thêm một tệp, nhưng là chép công thức thêm lần nữa. Lần đổi giá sau sẽ là năm tệp.']],
        'Một nơi tính': ['Stay Chi_tiết Giỏ Email Widget Hoá_đơn', ['0', '0', '+5'], [
          'Sửa một dòng trong «Stay». Bốn nơi kia tự đúng theo.', 'Vẫn chỉ sửa «Stay», và chỉ cần một bài test cho công thức mới.', 'Màn hình mới hỏi «stay.total» như mọi nơi khác, nên nó đúng ngay từ đầu.']] }) },
    { t: 'Tách nhiều tệp chưa chắc đã dễ sửa', s: 'Coupling, cohesion', g: 'k', src: ['srp', 'solid', 'chay'], new: { coupling: 'Mức độ hai phần code phải biết về nhau. Càng dính thì sửa bên này càng dễ hỏng bên kia.', cohesion: 'Mức độ các dòng nằm chung một kiểu cùng phục vụ một việc.' }, d: [`
Có nhóm chia một màn hình thành tám tệp cho gọn, rồi phát hiện sửa một dòng vẫn phải mở cả tám. Số tệp không nói lên gì. Muốn biết code chia đúng chưa, bạn hỏi hai câu:

- Hai phần này phải biết về nhau nhiều tới mức nào? Mức đó gọi là **coupling**, và ta muốn nó thấp.
- Những dòng nằm chung một kiểu có đổi vì cùng một lý do không? Mức đó gọi là **cohesion**, và ta muốn nó cao.

Robert C. Martin gói hai ý ấy vào một câu: gom những gì thay đổi vì cùng lý do, tách những gì thay đổi vì lý do khác nhau.

Dưới đây là một cách viết dính chặt rất hay gặp. Dòng in đầu tiên biết tên khoá trong JSON của server, dòng sau thì không:`, swift({ title: 'Ai phải biết tên khoá JSON?', run: 'Phòng 201\nPhòng 201' })`
let json = ["room_no": "201", "price_vnd": "800000"]

// dính chặt: nơi hiển thị biết cả tên khoá của server
print("Phòng", json["room_no"] ?? "?")

// rời ra: chỉ hàm parse biết tên khoá
struct Room { let number: String, price: Int }
func parse(_ json: [String: String]) -> Room? {
    guard let number = json["room_no"],
          let text = json["price_vnd"],
          let price = Int(text) else { return nil }
    return Room(number: number, price: price)
}
if let room = parse(json) { print("Phòng", room.number) }`, `
Một ngày server đổi «room_no» thành «number». Với cách đầu, mọi màn hình đọc JSON đều hỏng. Với cách sau, bạn chỉ sửa «parse».

! Coupling thấp không có nghĩa là bằng không. Hai phần không biết gì về nhau thì cũng không làm được việc chung. Điều ta muốn là chúng biết về nhau **ít và rõ ràng**, như «Room» ở trên chỉ có hai thuộc tính.`],
      v: deps('Server đổi tên khoá thì ai hỏng?', 'man1=Chi_tiết man2=Giỏ thu=Email / api=JSON tep=parse .', {
        'Dính chặt': [['Ba nơi cùng đọc thẳng JSON của server, nên cả ba đều phải nhớ đúng tên khoá.', 'man1!api; man2!api; thu!api', { gone: 'tep', kv: [['Nơi biết tên khoá', '3']] }], ['Server đổi «room_no» thành «number». Cả ba nơi cùng hiện dấu hỏi thay cho số phòng.', 'man1!api; man2!api; thu!api', { gone: 'tep', hot: 'api', tag: { man1: ['hỏng', 'bad'], man2: ['hỏng', 'bad'], thu: ['hỏng', 'bad'] }, kv: [['Nơi phải sửa', '3', 1]] }]],
        'Rời ra': [['Chỉ «parse» biết tên khoá. Ba nơi kia nhận «Room» đã đọc xong.', 'man1>tep; man2>tep; thu>tep; tep>api', { kv: [['Nơi biết tên khoá', '1']] }], ['Server đổi tên khoá thì chỉ «parse» hỏng, và bạn sửa đúng một hàm.', 'man1>tep; man2>tep; thu>tep; tep>api', { hot: 'api', tag: { tep: ['sửa ở đây', 'act'] }, kv: [['Nơi phải sửa', '1', 1]] }]] }) },
    { t: 'Một tệp mà yêu cầu nào cũng đụng tới', s: 'Một tệp ôm hết', g: 'c', src: ['sm-divergent', 'sm-large', 'chay'], new: { 'divergent change': 'Nhiều yêu cầu chẳng liên quan gì nhau cùng phải sửa vào một kiểu.' }, d: [`
Không ai chủ ý viết một màn hình 900 dòng. Mỗi lần có việc mới, thêm 30 dòng vào tệp đang mở luôn dễ hơn tạo tệp mới, nên nó cứ dài ra. Tới lúc ba người cùng sửa một tệp trong một tuần thì ngày nào cũng có xung đột khi gộp code.

Dấu hiệu này ngược với bước 1. Shotgun surgery là một yêu cầu chạy ra nhiều tệp. Còn **divergent change** là nhiều yêu cầu chẳng liên quan gì nhau cùng dồn vào một tệp.

Bạn có thể đo bằng lịch sử sửa đổi thay vì cãi nhau xem tệp này có dài không. Đếm xem mỗi tệp bị sửa vì **bao nhiêu lý do khác nhau**:`, swift({ title: 'Đếm lý do sửa của từng tệp', run: '4 lý do: BookingScreen.swift\n1 lý do: PriceTests.swift' })`
let commits = [
    ("BookingScreen.swift", "đổi phí quẹt thẻ"),
    ("BookingScreen.swift", "đổi địa chỉ API"),
    ("PriceTests.swift", "đổi phí quẹt thẻ"),
    ("BookingScreen.swift", "đổi màu nút"),
    ("BookingScreen.swift", "lưu đơn đang điền dở")
]
let byFile = Dictionary(grouping: commits, by: \.0)
for (file, list) in byFile.sorted(by: { $0.key < $1.key }) {
    let reasons = Set(list.map(\.1))
    print("\(reasons.count) lý do: \(file)")
}`, `
Trên dự án thật, lệnh «git log --name-only» cho bạn danh sách này.

! Đừng lấy số dòng làm thước đo duy nhất. Một tệp 600 dòng chứa toàn chữ dịch thì chỉ đổi vì một lý do và chẳng làm khổ ai. Tệp 200 dòng mà vừa gọi mạng vừa tính tiền mới đáng lo.

@ Khách không nhìn thấy tệp dài, nhưng họ thấy hậu quả. Bản cập nhật chỉ ghi “đổi màu nút” mà phần tính tiền lại sai, vì hai việc nằm chung một hàm.`],
      v: lines('Nửa năm của một màn hình', [
        ['**Tháng 1.** Màn hình chỉ hiện danh sách phòng. Đọc hai phút là hiểu.', 'BookingScreen 80 sage', [['Lý do phải sửa', '1']]],
        ['**Tháng 2.** Thêm gọi API và đọc JSON, viết ngay trong màn hình cho nhanh.', 'BookingScreen 260 amber', [['Lý do phải sửa', '2']]],
        ['**Tháng 4.** Thêm tính giá, phí quẹt thẻ, lưu đơn đang điền dở.', 'BookingScreen 610 peach', [['Lý do phải sửa', '4']]],
        ['**Tháng 6.** Thêm kiểm số thẻ là đủ 900 dòng. Sửa màu nút cũng phải cuộn qua công thức tính tiền.', 'BookingScreen 900 coral', [['Lý do phải sửa', '5', 1]]],
        ['Cùng bằng ấy việc, chia theo **lý do thay đổi**. Mỗi tệp giờ chỉ đổi vì một chuyện.', 'Màn_hình 210 sage; Giá 160 amber; Gọi_API 220 peach; Đơn_dở 130 lav; Kiểm_thẻ 120 cream', [['Lý do phải sửa mỗi tệp', '1', 1]]]]) },
    { t: 'Cùng một switch chép ở bốn nơi', s: 'switch lặp lại', g: 'c', src: ['sm-switch', 'sb-enum', 'chay'], d: [`
Khách sạn mở thêm phòng gia đình. Bạn thêm «family» vào «RoomKind», sửa hết những nơi compiler báo lỗi, build xong và phát hành. Khách đặt phòng gia đình rồi thấy app ghi “Phòng suite”:`, swift({ title: 'Một switch có default', run: 'Phòng suite 1.200.000đ' })`
enum RoomKind { case single, double, suite, family }

func price(of kind: RoomKind) -> Int {
    switch kind {
    case .single: 500_000
    case .double: 800_000
    case .suite: 2_000_000
    case .family: 1_200_000
    }
}
func title(of kind: RoomKind) -> String {
    switch kind {
    case .single: "Phòng đơn"
    case .double: "Phòng đôi"
    default: "Phòng suite"  // family rơi vào đây
    }
}
print(title(of: .family), vnd(price(of: .family)))`, `
Có hai chuyện chồng lên nhau. Cùng một «switch» bị chép ở nhiều nơi, nên thêm một loại phòng là phải đi tìm cho hết. Và nơi nào viết «default» thì compiler im lặng, vì với nó mọi trường hợp đều đã có đường đi.

Cách chữa gọn nhất trong Swift là đưa câu trả lời vào chính «enum» và bỏ «default». Mỗi câu hỏi như tên hay số khách tối đa chỉ còn đúng một «switch», nằm cạnh danh sách loại phòng. Phần thuộc về giao diện như hình và màu thì viết trong một «extension RoomKind» ở tệp giao diện, cũng đủ mọi nhánh. Thiếu một nhánh thì build không qua:`, swift({ title: 'Để compiler nhắc', bad: 'switch must be exhaustive' })`
enum RoomKind {
    case single, double, suite, family

    var title: String {
        switch self {
        case .single: "Phòng đơn"
        case .double: "Phòng đôi"
        case .suite: "Phòng suite"
        }
    }
}`, `
! Bản thân «switch» không phải là lỗi. Một «switch» đơn giản nằm đúng một nơi thì cứ để yên. Đáng lo là cùng một câu hỏi được trả lời bằng nhiều bản «switch» rời nhau.`],
      v: mix_('Thêm phòng gia đình thì ai nhắc bạn?', [['Viết switch', ['Có default', 'Đủ mọi nhánh'], 0], ['Câu trả lời nằm ở', ['Bốn tệp', 'Trong enum'], 0]], (d, e) => {
        const bad = !d, one = e === 1, names = one ? ['RoomKind'] : ['Tên phòng', 'Giá', 'Hình', 'Màu thẻ'];
        return { defs: names.map(n => [n, bad ? 'im lặng' : 'build đỏ', bad ? C.stone : C.sage, 1]), rods: [], kv: [['Nơi phải sửa', String(names.length), 1], ['Compiler nhắc', bad ? 'không' : 'có']],
          n: bad ? one ? 'Chỉ còn một nơi để sửa, nhưng «default» vẫn nuốt mất «family». Bạn quên thì khách là người phát hiện.' : 'Tệ nhất: bốn nơi cần sửa mà build vẫn xanh. Bạn phải tự nhớ cho đủ.' : one ? 'Tốt nhất: một nơi cần sửa, và chưa sửa thì chưa build được.' : 'Compiler chỉ ra đủ bốn nơi. Hơi mất công nhưng không sót.' };
      }, { kv: 1 }) },
    { t: 'Đưa nhầm tên khách vào số phòng mà app vẫn build', s: 'Chuỗi và số trần', g: 'c', src: ['sm-primitive', 'sm-params', 'chay'], new: { 'primitive obsession': 'Dùng toàn chuỗi và số có sẵn cho những dữ liệu đáng có kiểu riêng.' }, d: [`
Hàm đặt phòng nhận hai chuỗi và hai số. Người gọi đảo nhầm hai chuỗi, compiler không nói gì, và server nhận một đơn cho phòng tên là Lan:`, swift({ title: 'Hai tham số cùng là String', run: '201 ở phòng Lan, 2 đêm' })`
func book(room: String, guest: String, nights: Int) -> String {
    "\(guest) ở phòng \(room), \(nights) đêm"
}
let guest = "Lan", room = "201"
print(book(room: guest, guest: room, nights: 2))`, `
Dấu hiệu này gọi là **primitive obsession**, tức là việc gì cũng dùng chuỗi và số có sẵn. Với compiler, số phòng, tên khách và mã đơn đều là «String», nên đổi chỗ cho nhau vẫn hợp lệ.

Trong Swift, tạo một kiểu nhỏ rất rẻ. Khi số phòng có kiểu riêng, đưa nhầm là không build được:`, swift({ title: 'Mỗi loại dữ liệu một kiểu', bad: "cannot convert value of type 'Guest' to expected argument type 'RoomNumber'" })`
struct RoomNumber { let value: String }
struct Guest { let name: String }

func book(room: RoomNumber, guest: Guest, nights: Int) {
    print("\(guest.name) ở phòng \(room.value)")
}
let guest = Guest(name: "Lan")
book(room: guest, guest: guest, nights: 2)`, `
Kiểu riêng còn là nơi để đặt luật. Số phòng phải có ba chữ số thì kiểm một lần trong «init» của «RoomNumber», từ đó về sau không ai phải kiểm lại.

Danh sách tham số dài cũng cùng họ với dấu hiệu này. Khi một hàm nhận hơn ba bốn tham số, thường có vài cái luôn đi cùng nhau và đáng gom thành một kiểu, như ngày nhận, ngày trả và số khách.`],
      v: ['sorter', { title: 'Compiler có bắt được không?', ask: 'Người gọi đưa nhầm, compiler có báo lỗi không?', yes: 'Có báo', no: 'Im lặng', items: [
        { code: swift({ run: 'Huỷ đơn đổi lịch' })`
func cancel(order: String, reason: String) {
    print("Huỷ đơn", order)
}
cancel(order: "đổi lịch", reason: "HA-1024")`, yes: false, why: 'Hai tham số đều là «String», nên đảo cho nhau vẫn đúng kiểu. Lỗi chỉ lộ ra khi server không tìm thấy đơn tên “đổi lịch”.' },
        { code: swift({ bad: "cannot convert value of type 'String' to expected argument type 'OrderID'" })`
struct OrderID { let value: String }
func cancel(order: OrderID, reason: String) {
    print("Huỷ đơn", order.value)
}
cancel(order: "đổi lịch", reason: "HA-1024")`, yes: true, why: '«OrderID» không phải «String», nên dòng gọi này không build được.' },
        { code: swift({ run: '2 đêm, 3 khách' })`
func book(nights: Int, guests: Int) {
    print("\(nights) đêm, \(guests) khách")
}
let guests = 2, nights = 3
book(nights: guests, guests: nights)`, yes: false, why: 'Khách định ở 3 đêm, 2 người, mà đơn ghi ngược lại. Nhãn «nights» và «guests» chỉ nhắc người đọc, còn với compiler cả hai đều là «Int».' },
        { code: swift({ bad: "cannot convert value of type 'String' to expected argument type 'Payment'" })`
enum Payment { case card, cash }
func pay(_ method: Payment) { print(method) }
pay("the")`, yes: true, why: 'Tham số là «Payment» thì chỉ đưa được «.card» hoặc «.cash». Gõ sai chính tả cũng không build được.' }] }] },
    { t: 'Dấu hiệu nào nên để yên', s: 'Khi nào để yên', g: 'q', src: ['smell', 'metz', 'sm-switch', 'sm-spec'], d: [`
Học xong năm dấu hiệu, người ta hay về sửa một loạt rồi tạo ra lỗi mới. Dấu hiệu chỉ gợi ý nơi đáng nhìn kỹ, còn sửa hay không thì xem hai điều:

- **Nơi này có hay đổi không?** Code xấu mà hai năm không ai đụng thì sửa cũng không ai được lợi.
- **Các bản giống nhau có đổi cùng nhau không?** Hai đoạn giống hệt mà mỗi đoạn phục vụ một việc khác thì chỉ là tình cờ giống.

Điều thứ hai hay bị quên. Sandi Metz viết rằng code trùng nhau rẻ hơn nhiều so với một lần gộp sai. Gộp sai rồi thì mỗi yêu cầu mới lại thêm một tham số và một nhánh «if» vào hàm chung, cho tới khi không ai đọc nổi nó nữa.

# Bạn đang ở tuần cuối trước ngày phát hành, hoặc đoạn code sắp bị xoá, thì ghi lại dấu hiệu vào danh sách việc rồi đi tiếp. Sửa thiết kế lúc đó chỉ thêm rủi ro.

Năm tình huống trong hình đều có dấu hiệu. Bạn quyết định xem cái nào đáng sửa ngay.`],
      v: ['sorter', { title: 'Sửa ngay hay để yên?', ask: 'Bạn chọn thế nào?', yes: 'Sửa ngay', no: 'Để yên', items: [
        { txt: 'Công thức tính tiền chép ở bốn tệp, và mỗi tháng khách sạn đổi giá một lần.', yes: true, why: 'Bốn bản này phải đổi cùng nhau, mà lại hay đổi. Tháng nào cũng có cơ hội để quên một bản.' },
        { txt: 'Hàm 120 dòng đọc tệp cấu hình cũ, chạy đúng và hai năm nay không ai sửa.', yes: false, why: 'Dài thật, nhưng không ai phải mở nó ra. Sửa bây giờ chỉ có thể làm hỏng một phần đang chạy đúng.' },
        { txt: 'Hai hàm có ba dòng giống hệt nhau. Một hàm tính tiền phòng, một hàm tính giờ làm của nhân viên.', yes: false, why: 'Hai bên giống nhau do tình cờ và thay đổi vì hai lý do khác nhau. Gộp lại thì lần sau sửa lương sẽ đụng vào giá phòng.' },
        { txt: 'Tệp «BookingScreen» tuần nào cũng có ba người cùng sửa và gộp code ra xung đột.', yes: true, why: 'Tệp này đổi vì nhiều lý do khác nhau. Tách theo lý do thì ba người làm được song song.' },
        { txt: '«switch» năm nhánh đổi trạng thái đơn thành màu chữ, chỉ có ở đúng một tệp.', yes: false, why: 'Một «switch» đơn giản, nằm đúng một nơi, và thiếu nhánh thì compiler nhắc. Không có gì phải chữa.' }] }] }
  ],
  quiz: [
    { q: 'App vừa thêm loại phòng «.villa». Build xanh, nhưng thẻ phòng hiện chữ “Phòng suite”. Nguyên nhân dễ gặp nhất là gì?', a: ['Server trả về sai loại phòng', '«RoomKind» thiếu khai báo «CaseIterable»', 'Một «switch» có nhánh «default»'], c: 2, g: 1, at: 4, w: 'Nhánh «default» nhận luôn những trường hợp thêm vào sau này, nên compiler coi như mọi việc đã xong. Bỏ «default» đi thì chính lần thêm «.villa» đã làm build đỏ ở đúng nơi cần sửa.' },
    { q: 'Hàm «move(from: String, to: String, by: String)» hay bị gọi nhầm thứ tự mã phòng và tên nhân viên. Cách nào giúp phát hiện sớm nhất?', a: ['Tạo kiểu riêng cho mã phòng và nhân viên', 'Ghi chú thích thứ tự tham số ở đầu hàm', 'In ra log mỗi lần hàm được gọi'], c: 0, g: 1, at: 5, w: 'Khi mã phòng và nhân viên là hai kiểu khác nhau, đưa nhầm là không build được. Chú thích thì phải có người đọc, còn log chỉ cho biết khi chuyện đã xảy ra.' },
    { q: 'Bạn tìm thấy hai đoạn code giống hệt nhau. Một đoạn kiểm mã giảm giá, một đoạn kiểm mã thẻ nhân viên. Nên làm gì?', a: ['Gộp ngay vào một hàm dùng chung', 'Để hai đoạn riêng như hiện tại', 'Gộp lại, thêm tham số để phân biệt'], c: 1, g: 2, at: 6, w: 'Hai loại mã do hai bộ phận quyết định và sẽ đổi vào hai lúc khác nhau. Gộp bây giờ thì lần sau marketing đổi luật mã giảm giá, nhân viên có thể không quẹt được thẻ vào cửa.' },
    { q: 'Shotgun surgery và divergent change ngược nhau ở điểm nào, và mỗi bên chữa theo hướng nào? Bạn lấy một ví dụ trong app của mình.', g: 0, at: 3, own: 'Shotgun surgery là một yêu cầu phải sửa nhiều tệp, như công thức tính tiền chép ở bốn nơi, nên cách chữa là gom về một nơi. Divergent change là nhiều yêu cầu khác nhau cùng sửa một tệp, như một màn hình vừa gọi API vừa tính tiền, nên cách chữa là tách ra theo từng lý do thay đổi.' },
    { q: 'Một bạn đề nghị dùng Strategy cho phần tính giá, trong khi app chỉ có một công thức và chưa ai nói sẽ có thêm. Câu trả lời nào hợp lý nhất?', old: 'giup-gi', at: 5, a: ['Làm luôn, vì sau này kiểu gì cũng cần', 'Viết thẳng, có công thức thứ hai sẽ tách', 'Làm luôn, nhưng chỉ viết phần protocol'], c: 1, w: 'Một protocol chỉ có một kiểu làm theo thì người đọc phải nhảy thêm một lần mà chưa được lợi gì. Có công thức thứ hai rồi, bạn mới thấy hai bên khác nhau ở phần nào để vẽ protocol cho đúng.' }
  ]
},
{
  id: 'solid-soi', name: 'SOLID: chia việc và thêm mà không sửa', sum: 'Ba chữ S, O, I. Tách theo người xin sửa, thêm cách làm mới mà không đụng code cũ, và protocol vừa đủ dùng.',
  goals: ['Tách được một kiểu theo nhóm người có quyền yêu cầu sửa nó', 'Chọn được «enum» hay protocol tuỳ theo app sắp thêm loại mới hay việc mới', 'Chia được một protocol lớn theo nơi dùng'],
  mine: 'Chọn tệp bị sửa nhiều nhất mà bạn đã ghi ở chương 2. Viết ra tên những người từng xin sửa nó, như designer, kế toán hay đội server. Có từ ba nhóm trở lên thì tệp đó là ứng viên đầu tiên để tách.',
  steps: [
    { t: 'Kế toán xin sửa một dòng, lịch dọn phòng bị sai', s: 'Hai bên dùng chung', g: 'v', src: ['srp', 'solid-wiki', 'chay'], new: { SOLID: 'Năm nguyên tắc giúp code dễ hiểu và dễ sửa, viết tắt từ chữ cái đầu của từng nguyên tắc.', 'single responsibility principle': 'Mỗi kiểu chỉ nên phải thay đổi theo yêu cầu của một nhóm người.' }, d: [`
Kế toán xin một thay đổi rất hợp lý, là khách trả phòng sau 18 giờ thì tính thêm một đêm. Bạn sửa đúng một dòng. Sáng hôm sau, tổ buồng phòng nhận lịch dọn thừa một buổi cho mọi khách trả muộn, dù họ không xin đổi gì cả:`, swift({ title: 'Một con số, hai người dùng', run: 'Thu 3 đêm\nDọn 3 buổi' })`
struct Booking {
    let nights: Int, leavesLate: Bool

    // kế toán vừa xin: trả muộn thì tính thêm một đêm
    var countedNights: Int {
        leavesLate ? nights + 1 : nights
    }

    func invoice() -> String { "Thu \(countedNights) đêm" }
    func cleaning() -> String {
        "Dọn \(countedNights) buổi"
    }
}
let booking = Booking(nights: 2, leavesLate: true)
print(booking.invoice())
print(booking.cleaning())`, `
**SOLID** là năm nguyên tắc nhắc ta tránh những chuyện như vậy. Robert C. Martin giới thiệu các ý chính năm 2000, và khoảng năm 2004 Michael Feathers ghép chữ cái đầu của chúng thành cái tên dễ nhớ này. Chương này dạy ba chữ S, O, I, còn chương 4 dạy L và D.

Chữ S là **single responsibility principle**. Nguyên văn là mỗi kiểu chỉ nên có một lý do để thay đổi. Martin giải thích rõ “lý do” ở đây là **một nhóm người** có quyền yêu cầu sửa. «countedNights» đang phục vụ hai nhóm là kế toán và buồng phòng, nên chiều lòng nhóm này thì làm sai việc của nhóm kia.

! Nhiều người hiểu nguyên tắc này thành “mỗi class chỉ làm một việc” rồi chẻ code ra tới mức mỗi class một hàm. Đếm hàm không giúp được gì. Câu cần hỏi là ai sẽ xin sửa kiểu này.`],
      v: deps('Ai xin sửa, và ai bị ảnh hưởng?', 'khach1=Kế_toán . khach2=Buồng_phòng / . tep=Booking . / hop1=Hoá_đơn . ds=Lịch_dọn', [
        ['Hai nhóm người cùng dựa vào một kiểu. Chưa ai xin gì thì mọi việc đều ổn.', 'hop1>tep; ds>tep', { dim: 'khach1 khach2' }],
        ['Kế toán xin tính thêm một đêm khi trả muộn. Bạn sửa «countedNights».', 'khach1>tep xin sửa; hop1>tep; ds>tep', { hot: 'khach1 tep', dim: 'khach2' }],
        ['Hoá đơn đúng ý kế toán.', 'khach1>tep; hop1>tep 3 đêm; ds>tep', { hot: 'hop1', tag: { hop1: ['đúng', 'fin'] }, dim: 'khach2' }],
        ['Lịch dọn cũng đổi theo. Buồng phòng không xin mà vẫn nhận thêm một buổi dọn.', 'khach1>tep; hop1>tep 3 đêm; ds!tep 3 buổi', { hot: 'ds khach2', tag: { hop1: ['đúng', 'fin'], ds: ['sai', 'bad'] } }]]) },
    { t: 'Tách theo người xin sửa', s: 'Tách theo người xin', g: 'c', src: ['srp', 'solid', 'chay'], d: [`
Cách chữa là cho mỗi nhóm một kiểu riêng. «Booking» chỉ còn giữ dữ liệu thô mà cả hai bên đều đồng ý, là số đêm khách thật sự ở. Từ dữ liệu đó, mỗi bên tự tính theo luật của mình:`, swift({ title: 'Mỗi nhóm một kiểu', run: 'Thu 3 đêm\nDọn 2 buổi' })`
struct Booking { let nights: Int, leavesLate: Bool }

struct Billing {  // kế toán quyết định
    func nights(of b: Booking) -> Int {
        b.leavesLate ? b.nights + 1 : b.nights
    }
}
struct Housekeeping {  // buồng phòng quyết định
    func sessions(for b: Booking) -> Int { b.nights }
}

let booking = Booking(nights: 2, leavesLate: true)
print("Thu \(Billing().nights(of: booking)) đêm")
print("Dọn \(Housekeeping().sessions(for: booking)) buổi")`, `
Trong app iOS, những người hay xin sửa thường rơi vào vài nhóm quen. Bảng này giúp trả lời câu “đoạn code này nên nằm ở đâu?”:

${grid('Ai xin sửa|Họ hay xin gì|Nên nằm ở', [
  ['Designer', 'Màu, chữ, bố cục, chuyển động', 'View'],
  ['Kinh doanh, kế toán', 'Giá, phí, khuyến mãi, điều kiện huỷ', 'Kiểu tính toán thuần, không biết gì về màn hình'],
  ['Đội server', 'Đường dẫn, tên khoá JSON, mã lỗi', 'Lớp gọi API'],
  ['Pháp lý, bảo mật', 'Lưu gì, giữ bao lâu, che số thẻ', 'Lớp lưu trữ']], 'Bốn nhóm người hay xin sửa app và nơi nên đặt code của họ')}

# Khi cả app chỉ có một mình bạn làm và một đoạn code chỉ có một nơi dùng thì chưa cần tách. Đợi tới lúc có nhóm thứ hai bắt đầu xin sửa.

~ Khách sạn nhỏ có một cuốn sổ chung cho cả lễ tân, kế toán và buồng phòng. Kế toán gạch một con số thì buồng phòng đọc nhầm. Lớn lên một chút, mỗi tổ giữ sổ riêng, và chỉ chép từ sổ khách tới lễ tân những gì cả ba cùng cần.`],
      v: deps('Tách ra rồi, kế toán xin sửa thì sao?', 'khach1=Kế_toán tep=Booking khach2=Buồng_phòng / luat=Billing . ds=Housekeeping', [
        ['«Booking» chỉ giữ dữ liệu thô. Hai kiểu tính toán cùng đọc từ đó.', 'luat>tep số đêm; ds>tep số đêm', { dim: 'khach1 khach2' }],
        ['Kế toán xin đổi cách tính. Chỉ «Billing» phải sửa.', 'khach1>luat xin sửa; luat>tep; ds>tep', { hot: 'khach1 luat', dim: 'khach2' }],
        ['Lịch dọn không đổi một dòng nào, nên cũng không cần kiểm lại.', 'khach1>luat; luat>tep; ds>tep', { hot: 'ds', dim: 'khach1', tag: { ds: ['vẫn 2 buổi', 'fin'], luat: ['3 đêm', 'fin'] } }]]) },
    { t: 'Thêm ví điện tử mà không sửa phần đang chạy đúng', s: 'Thêm không sửa', g: 'c', src: ['ocp', 'sb-protocol', 'chay'], new: { 'open-closed principle': 'Thêm được hành vi mới cho hệ thống mà không phải sửa phần đang chạy đúng.' }, d: [`
Hàm tính phí quẹt thẻ đã chạy đúng một năm. Giờ app nhận thêm ví điện tử, và bạn mở chính hàm đó ra để chèn một nhánh «if». Từ lúc ấy, mọi cách trả tiền cũ đều phải kiểm lại, vì bạn vừa sửa vào code mà chúng đang dùng.

Chữ O là **open-closed principle**, do Bertrand Meyer đặt tên năm 1988. Martin tóm lại rằng bạn nên mở rộng được hành vi của hệ thống mà không phải sửa hệ thống. Phần không phải mở ra sửa khi có loại mới thì gọi là đã **đóng** với kiểu thay đổi đó. Trong Swift, cách làm quen nhất là để phần chung chỉ biết một protocol:`, swift({ title: 'Thêm một kiểu, không mở lại Checkout', run: 'Thẻ 816.000đ\nTiền mặt 800.000đ\nVí điện tử 805.000đ' })`
protocol PaymentMethod {
    var name: String { get }
    func fee(for amount: Int) -> Int
}
struct Card: PaymentMethod {
    let name = "Thẻ"
    func fee(for amount: Int) -> Int { amount * 2 / 100 }
}
struct Cash: PaymentMethod {
    let name = "Tiền mặt"
    func fee(for amount: Int) -> Int { 0 }
}
struct Checkout {  // không biết có bao nhiêu cách trả
    let methods: [any PaymentMethod]
    func show(_ amount: Int) {
        for method in methods {
            let total = amount + method.fee(for: amount)
            print(method.name, vnd(total))
        }
    }
}

// tuần này mới thêm, code phía trên không đổi dòng nào
struct Wallet: PaymentMethod {
    let name = "Ví điện tử"
    func fee(for amount: Int) -> Int { 5_000 }
}
let checkout = Checkout(methods: [Card(), Cash(), Wallet()])
checkout.show(800_000)`, `
Vẫn có một dòng phải sửa, là nơi lập danh sách «methods». Điều đó chấp nhận được, vì danh sách ấy chỉ nói app đang bật những gì, còn phần tính tiền thì không ai đụng vào.

~ Phòng nào cũng có một ổ cắm trên tường. Khách mang máy sấy, sạc điện thoại hay máy là tới đều dùng được, và khách sạn không phải đục tường đi lại dây mỗi khi có loại máy mới.`],
      v: ripple('Thêm ví điện tử thì phải mở lại tệp nào?', ['Thêm ví điện tử', 'Thêm trả góp', 'Tắt tiền mặt'], {
        'Một hàm nhiều if': ['Checkout Biên_lai Hoàn_tiền', ['0 1 2', '0 1 2', '0 1 2'], ['Ba tệp đều có nhánh «if» theo cách trả tiền, nên cả ba phải mở ra. Thẻ và tiền mặt cũng phải kiểm lại.', 'Thêm ba nhánh nữa. Mỗi hàm lại dài thêm và khó đọc hơn lần trước.', 'Xoá nhánh ở ba nơi. Sót một nơi thì vẫn còn đường trả tiền mặt.']],
        'Mỗi cách trả một kiểu': ['Danh_sách Checkout Thẻ Ví Trả_góp', ['0 +3', '0 +4', '0'], ['Viết thêm một tệp và ghi nó vào danh sách. «Checkout» và thẻ không ai động tới.', 'Lại thêm đúng một tệp. Công sức của lần thứ mười cũng bằng lần đầu.', 'Bỏ một phần tử khỏi danh sách.']] }) },
    { t: 'Sắp thêm loại mới hay việc mới?', s: 'enum hay protocol', g: 'c', src: ['ocp', 'sb-enum', 'sb-protocol', 'chay'], d: [`
Nghe tới đây, nhiều người đổi mọi «enum» thành protocol. Tuần sau, bộ phận chăm sóc khách xin thêm điểm thưởng cho từng cách trả tiền. Với protocol, bạn phải viết thêm hàm đó cho **từng kiểu**. Với «enum» thì chỉ viết một hàm mới:`, swift({ title: 'Thêm việc mới bằng enum', run: '16000\n80' })`
enum Payment { case card, cash, transfer }

extension Payment {  // việc cũ
    func fee(for amount: Int) -> Int {
        switch self {
        case .card: amount * 2 / 100
        case .cash, .transfer: 0
        }
    }
}
extension Payment {  // việc mới, việc cũ giữ nguyên
    func points(for amount: Int) -> Int {
        switch self {
        case .card: amount / 10_000
        case .transfer: amount / 20_000
        case .cash: 0
        }
    }
}
print(Payment.card.fee(for: 800_000))
print(Payment.card.points(for: 800_000))`, `
Không đoạn code nào đóng được với mọi kiểu thay đổi. Mỗi cách viết chỉ dễ thêm theo một chiều, nên bạn phải đoán xem chiều nào sẽ xảy ra. Bảng này so hai cách viết khi app cần thêm:

${grid('App sắp thêm|Viết bằng «enum»|Viết bằng protocol', [
  ['Loại mới, như ví điện tử', 'Sửa mọi «switch», compiler chỉ ra từng nơi', 'Thêm một kiểu, không sửa gì'],
  ['Việc mới, như tính điểm thưởng', 'Thêm một hàm, không sửa gì', 'Viết thêm cho mọi kiểu đang có, compiler chỉ ra kiểu còn thiếu']], 'So enum và protocol khi thêm loại mới hoặc việc mới')}

Trong app thật, bạn chọn theo câu hỏi **ai nắm danh sách**. Danh sách do chính bạn nắm và gần như cố định, như trạng thái đơn hay loại phòng, thì «enum» hợp hơn vì compiler nhắc đủ mọi nhánh. Danh sách do nơi khác thêm vào dần, như cổng thanh toán hay cách đăng nhập, thì protocol hợp hơn.`],
      v: ripple('Thêm loại, hay thêm việc?', ['Thêm loại: ví điện tử', 'Thêm việc: điểm thưởng'], {
        'enum': ['Phí Biên_lai Hoàn_tiền Điểm_thưởng', ['0 1 2', '+3'], ['Mỗi việc là một «switch», nên thêm một loại là phải sửa cả ba. May là compiler chỉ ra đủ.', 'Viết đúng một hàm mới. Ba việc cũ không ai đụng vào.']],
        'protocol': ['Thẻ Tiền_mặt Chuyển_khoản Ví', ['+3', '0 1 2'], ['Viết đúng một kiểu mới. Ba kiểu cũ không ai đụng vào.', 'Protocol có thêm một hàm, nên kiểu nào cũng phải viết thêm hàm đó.']] }) },
    { t: 'Test danh sách phòng mà phải giả mười hai hàm', s: 'Protocol vừa đủ', g: 'c', src: ['isp', 'solid', 'chay'], new: { 'interface segregation principle': 'Đừng bắt code phụ thuộc vào những hàm mà nó không dùng tới.' }, d: [`
Màn hình danh sách chỉ cần hỏi còn phòng nào. Nhưng nó nhận cả «HotelService», một protocol mười hai hàm gồm đặt phòng, huỷ, hoàn tiền và gửi ảnh hộ chiếu. Muốn test màn hình này, bạn phải viết bản giả đủ mười hai hàm, trong đó mười một hàm chỉ có «fatalError()».

Chữ I là **interface segregation principle**, nói rằng đừng bắt code phụ thuộc vào những hàm nó không dùng. Cứ protocol có thêm một hàm là mọi bản giả phải viết thêm, và màn hình này phải build lại, dù việc của nó không đổi.

Cách làm là chia protocol **theo nơi dùng**. Kiểu thật vẫn là một, chỉ có cửa vào là chia nhỏ:`, swift({ title: 'Nơi dùng chỉ xin đúng phần nó cần', run: 'Còn 3 phòng\nCòn 2 phòng' })`
protocol RoomListing { func rooms() -> [String] }
protocol RoomBooking { func book(_ room: String) -> String }

struct HotelAPI: RoomListing, RoomBooking {
    func rooms() -> [String] { ["101", "201", "301"] }
    func book(_ room: String) -> String { "HA-\(room)" }
}
struct RoomList {
    let source: any RoomListing  // chỉ xin một việc
    var title: String {
        "Còn \(source.rooms().count) phòng"
    }
}
struct TwoRooms: RoomListing {  // bản giả ngắn ngủn
    func rooms() -> [String] { ["101", "201"] }
}
print(RoomList(source: HotelAPI()).title)
print(RoomList(source: TwoRooms()).title)`, `
Màn hình nào cần cả hai thì ghi «any RoomListing & RoomBooking». Dấu «&» ghép hai protocol lại ngay tại nơi dùng, nên không cần tạo thêm cái tên thứ ba.

! Đừng chẻ tới mức protocol nào cũng một hàm. Những hàm luôn được dùng cùng nhau thì nên ở chung, như «save» và «load» của nơi lưu đơn.

~ Người dọn phòng chỉ cần thẻ mở cửa phòng khách. Nếu ai cũng được phát cả chùm chìa khoá có két sắt và phòng máy, thì mỗi lần thay ổ khoá phòng máy lại phải thu chùm của cả mười người.`],
      v: deps('Màn hình danh sách phụ thuộc vào gì?', 'man=RoomList o1=HotelService that=HotelAPI / gia=TwoRooms o2=RoomListing .', {
        'Một protocol lớn': [['Màn hình chỉ gọi một hàm nhưng phải biết cả mười hai.', 'man>o1 biết 12 hàm; that~o1', { gone: 'o2 gia', kv: [['Màn hình dùng', '1 hàm'], ['Màn hình phải biết', '12 hàm']] }], ['Bản giả cũng phải viết đủ mười hai hàm mới build được.', 'man>o1 biết 12 hàm; that~o1; gia~o1 11 hàm thừa', { gone: 'o2', hot: 'gia', kv: [['Hàm phải giả', '12', 1]] }]],
        'Chia theo nơi dùng': [['«RoomListing» chỉ có một hàm. «HotelAPI» vẫn làm đủ mọi việc, màn hình chỉ thấy phần mình cần.', 'man>o2 biết 1 hàm; that~o2; that~o1', { kv: [['Màn hình dùng', '1 hàm'], ['Màn hình phải biết', '1 hàm']], gone: 'gia' }], ['Bản giả viết trong ba dòng.', 'man>o2 biết 1 hàm; that~o2; that~o1; gia~o2', { hot: 'gia', kv: [['Hàm phải giả', '1', 1]] }]] }) },
    { t: 'Áp dụng S, O, I đúng mức', s: 'Đúng mức', g: 'q', src: ['srp', 'ocp', 'isp', 'sm-spec'], d: [`
Ba nguyên tắc này dễ bị dùng quá tay hơn là bị quên. Người mới học thường tách nhỏ mọi kiểu và thêm protocol ở khắp nơi, rồi mở tám tệp mới hiểu được một nút bấm.

Mỗi lần định áp dụng, bạn thử nói to lý do ra:

- Với chữ S, phải kể được tên **hai nhóm người** đang cùng xin sửa kiểu này.
- Với chữ O, phải kể được **loại mới** mà app sắp thêm, hoặc đã thêm từ trước.
- Với chữ I, phải chỉ ra được **nơi dùng** đang phải biết những hàm nó không gọi.

Không kể ra được thì chưa cần tách. Bạn thử với năm tình huống trong hình.`],
      v: ['sorter', { title: 'Có nên làm không?', ask: 'Đề nghị này hợp lý không?', yes: 'Hợp lý', no: 'Quá tay', items: [
        { txt: 'Tách phần tính tiền ra khỏi màn hình hoá đơn, vì kế toán và designer xin sửa vào những lúc khác nhau.', yes: true, why: 'Có hai nhóm người thật, và việc của họ không liên quan tới nhau. Đây đúng là chữ S.' },
        { txt: 'Đổi «enum OrderStatus» năm trường hợp thành một protocol và năm struct, để sau này dễ thêm trạng thái.', yes: false, why: 'Danh sách trạng thái do bạn nắm và ít khi đổi, còn việc làm với trạng thái thì tăng đều. Với «enum», compiler nhắc đủ mọi nhánh.' },
        { txt: 'Thêm cổng thanh toán mới bằng một kiểu mới, không mở lại «Checkout».', yes: true, why: 'Cổng thanh toán là loại danh sách cứ dài dần ra. Đây là trường hợp chữ O sinh ra để lo.' },
        { txt: 'Tách «Stay» có ba thuộc tính thành ba kiểu, vì mỗi kiểu chỉ nên giữ một việc.', yes: false, why: 'Ngày nhận, ngày trả và số khách luôn đi cùng nhau, và cùng đổi khi luật đặt phòng đổi. Tách ra chỉ làm cohesion thấp đi.' },
        { txt: 'Cho widget nhận «any RoomListing» thay vì cả «HotelAPI».', yes: true, why: 'Widget chỉ đọc danh sách phòng. Nó không cần và cũng không nên có quyền huỷ đơn.' }] }] }
  ],
  quiz: [
    { q: 'Marketing xin đổi lời chào trong email xác nhận. Bạn sửa «Booking.summary()», và hoá đơn gửi kế toán cũng đổi theo. Gốc của lỗi nằm ở đâu?', a: ['Hai nhóm người dùng chung một hàm', 'Hàm «summary()» viết quá dài', 'Email và hoá đơn nằm ở hai tệp'], c: 0, g: 0, at: 1, w: 'Hàm ngắn hay dài thì chuyện này vẫn xảy ra. Cho email và hoá đơn mỗi bên một hàm dựng chữ riêng, cùng đọc từ dữ liệu của «Booking», là hết.' },
    { q: 'Đơn đặt phòng có năm trạng thái cố định. Tháng nào cũng có việc mới cần làm với trạng thái, như đổi màu thẻ, gửi tin nhắn, tính phí huỷ. Nên biểu diễn trạng thái bằng gì?', a: ['Một protocol và năm struct', 'Một class cha và năm class con', 'Một «enum» có năm trường hợp'], c: 2, g: 1, at: 4, w: 'App này hay thêm việc chứ ít thêm loại. Với «enum», mỗi việc mới là một hàm mới, và nếu một ngày có trạng thái thứ sáu thì compiler chỉ ra đủ những nơi phải bổ sung.' },
    { q: 'Màn cài đặt chỉ bật tắt thông báo, nhưng nhận cả «AppServices», một protocol có đủ phần đặt phòng và trả tiền. Đội trả tiền thêm một hàm là bài test của màn cài đặt không build được. Nên sửa gì trước?', a: ['Dùng thư viện tự sinh bản giả', 'Chia protocol theo nơi dùng', 'Gọi thẳng server trong test'], c: 1, g: 2, at: 5, w: 'Bài test hỏng vì một việc mà màn cài đặt không hề dùng, tức là màn này đang phụ thuộc nhiều hơn nó cần. Cho nó một protocol chỉ có phần thông báo là hết. Thư viện sinh bản giả giúp build qua, còn màn hình vẫn phải biết đủ mọi hàm.' },
    { q: 'Vì sao không viết được một đoạn code “đóng” với mọi kiểu thay đổi? Bạn kể bằng ví dụ các cách trả tiền.', g: 1, at: 4, own: 'Viết bằng protocol thì thêm một cách trả tiền chỉ là thêm một kiểu, nhưng thêm một việc như tính điểm thưởng thì phải viết thêm cho mọi kiểu. Viết bằng «enum» thì ngược lại. Mỗi cách chỉ đóng theo một chiều, nên phải đoán xem app sắp thêm loại hay thêm việc rồi mới chọn.' },
    { q: 'Tổng tiền đang được tính ở bốn tệp, và tháng nào cũng có một tệp bị quên. Nên bắt đầu sửa từ đâu?', old: 'code-kho-sua', at: 1, a: ['Viết danh sách nhắc việc cho mỗi lần đổi giá', 'Đưa công thức về một kiểu, các nơi khác hỏi', 'Gộp cả bốn màn hình vào chung một tệp lớn'], c: 1, w: 'Danh sách nhắc việc vẫn cần có người nhớ mở ra. Còn gộp bốn màn hình thì đổi từ một yêu cầu chạy ra nhiều tệp sang nhiều yêu cầu dồn vào một tệp.' }
  ]
},
{
  id: 'solid-ld', name: 'SOLID: thay được cho nhau và đảo chiều phụ thuộc', sum: 'Hai chữ L, D. Thay một kiểu khác vào mà app vẫn đúng, và để màn hình thôi biết chi tiết của server.',
  goals: ['Kể được những điều một kiểu mới phải giữ để thay được vào nơi đang dùng protocol', 'Viết được một bộ test chạy cho mọi kiểu làm theo cùng một protocol', 'Đổi được chiều phụ thuộc giữa phần quyết định và phần chi tiết, và biết lúc nào không cần'],
  mine: 'Tìm trong app một protocol có từ hai kiểu làm theo. Viết ra một điều mà mọi nơi gọi đều tin là đúng nhưng protocol chưa ghi, như thứ tự sắp xếp hay khoảng giá trị. Ghi điều đó thành chú thích ngay trên hàm.',
  steps: [
    { t: 'Thay nguồn dữ liệu, mục “rẻ nhất” chỉ sai phòng', s: 'Thay vào là sai', g: 'v', src: ['lsp', 'solid', 'chay'], new: { 'Liskov substitution principle': 'Thay một kiểu con vào nơi đang dùng kiểu cha hay protocol thì chương trình vẫn phải đúng.' }, d: [`
App lấy phòng từ hệ thống của khách sạn, giờ thêm một đối tác bán phòng. Cả hai nguồn cùng làm theo «RoomStore», build xanh, test cũ vẫn đạt. Vậy mà mục “rẻ nhất” lại hiện phòng 900.000đ, trong khi đối tác có phòng 450.000đ:`, swift({ title: 'Cùng một protocol, hai kết quả', run: '500000\n900000' })`
protocol RoomStore {
    /// Trả giá các phòng còn trống, xếp từ thấp tới cao.
    func available() -> [Int]
}
struct HotelStore: RoomStore {
    func available() -> [Int] {
        [500_000, 800_000, 2_000_000]
    }
}
struct PartnerStore: RoomStore {
    func available() -> [Int] { [900_000, 450_000] }
}
func cheapest(in store: any RoomStore) -> Int {
    store.available().first ?? 0
}
print(cheapest(in: HotelStore()))
print(cheapest(in: PartnerStore()))`, `
Hàm «cheapest» không sai. Nó tin vào dòng chú thích “xếp từ thấp tới cao” và lấy phần tử đầu. Kiểu mới khớp tên hàm và kiểu trả về nên compiler cho qua, còn thứ tự thì compiler không kiểm được.

Đây là điều chữ L nói tới. **Liskov substitution principle** mang tên Barbara Liskov, người trình bày ý này năm 1987. Thay một kiểu khác vào đúng vị trí cũ thì chương trình vẫn phải đúng, chứ không chỉ build được.

! Nhiều người nghĩ chữ L chỉ nói về kế thừa class nên Swift dùng protocol thì khỏi lo. Martin nói rõ nguyên tắc này áp dụng cho mọi kiểu làm theo một interface, mà protocol chính là interface.`],
      v: deps('Thay nguồn dữ liệu', 'man=cheapest o=RoomStore / that=HotelStore that2=PartnerStore', [
        ['«cheapest» chỉ biết «RoomStore», và tin rằng danh sách đã xếp từ thấp tới cao.', 'man>o lấy phần tử đầu', { gone: 'that that2' }],
        ['«HotelStore» trả danh sách đã xếp. Phần tử đầu đúng là rẻ nhất.', 'man>o lấy phần tử đầu; that~o', { gone: 'that2', hot: 'that', o: '500.000đ', tag: { that: ['đã xếp', 'fin'] } }],
        ['Thêm «PartnerStore». Tên hàm khớp, kiểu trả về khớp, nên build vẫn xanh.', 'man>o lấy phần tử đầu; that~o; that2~o', { hot: 'that2', o: '500.000đ', tag: { that: ['đã xếp', 'fin'] } }],
        ['Lúc chạy mới lộ ra: danh sách chưa xếp, nên phần tử đầu không phải rẻ nhất.', 'man>o lấy phần tử đầu; that~o; that2~o', { hot: 'man that2', o: '900.000đ', tag: { that: ['đã xếp', 'fin'], that2: ['chưa xếp', 'bad'] } }]]) },
    { t: 'Ba điều một kiểu thay thế phải giữ', s: 'Ba điều phải giữ', g: 'c', src: ['lsp', 'chay'], d: [`
Phần tên hàm và kiểu dữ liệu đã có compiler lo. Người viết kiểu mới phải tự giữ phần còn lại, và ba điều dưới đây hay bị phạm nhất. Bạn dùng bảng này để soát mỗi khi viết thêm một kiểu cho protocol có sẵn:

${grid('Điều phải giữ|Ví dụ làm hỏng|Nơi gọi gặp chuyện gì', [
  ['Không **đòi hỏi thêm** ở nơi gọi', 'Nguồn cũ nhận từ 1 đêm, nguồn mới đòi ít nhất 3 đêm', 'Đơn 2 đêm vốn chạy được giờ bị từ chối'],
  ['Không **trả kém hơn** điều đã ghi', 'Danh sách đáng ra đã xếp theo giá thì lại lộn xộn', 'Phòng “rẻ nhất” không rẻ nhất'],
  ['Không **ném lỗi lạ**', 'Hàm chỉ có lỗi mất mạng giờ ném thêm lỗi hết hạn đăng nhập', 'Khách thấy “không rõ lỗi” thay vì màn hình đăng nhập']], 'Ba điều kiểu mới phải giữ, ví dụ làm hỏng và hậu quả')}

Đoạn dưới phạm điều thứ hai. Protocol ghi rõ tiền hoàn nằm trong khoảng từ 0 tới số đã trả, nhưng «VoucherBack» muốn thưởng thêm 10%:`, swift({ title: 'Hoàn nhiều hơn số đã trả', run: 'Hoàn 800.000đ, giữ lại 0đ\nHoàn 880.000đ, giữ lại -80.000đ' })`
protocol RefundPolicy {
    /// Trả số tiền hoàn cho khách, từ 0 tới paid.
    func refund(paid: Int, daysLeft: Int) -> Int
}
struct Flexible: RefundPolicy {
    func refund(paid: Int, daysLeft: Int) -> Int { paid }
}
struct VoucherBack: RefundPolicy {
    func refund(paid: Int, daysLeft: Int) -> Int {
        paid * 110 / 100
    }
}
func close(_ paid: Int, with policy: any RefundPolicy) {
    let back = policy.refund(paid: paid, daysLeft: 5)
    print("Hoàn \(vnd(back)), giữ lại \(vnd(paid - back))")
}
close(800_000, with: Flexible())
close(800_000, with: VoucherBack())`, `
Sổ kế toán có một dòng âm 80.000đ mà không ai hiểu từ đâu ra. Ý tưởng tặng thêm 10% thì hoàn toàn được, chỉ là nó không phải một «RefundPolicy». Nó là một việc riêng, nên có tên riêng và ghi sổ riêng.

~ Công ty cho thuê người đón khách đổi nhân viên mới. Người mới biết lái xe, mặc đúng đồng phục, nhưng đòi khách phải tự ra cổng số 5. Trên giấy tờ thì đủ điều kiện, còn khách thì đứng ở cổng số 1 đợi mãi.`],
      v: mix_('Kiểu mới có thay được kiểu cũ không?', [['Nguồn cũ nhận đơn', ['từ 1 đêm']], ['Nguồn mới nhận đơn', ['từ 1 đêm', 'từ 3 đêm', 'từ 1 đêm, cả đơn 0 đêm'], 1], ['Khách đặt', ['2 đêm', '3 đêm'], 0]], (_, k, n) => {
        const nights = [2, 3][n], min = [1, 3, 0][k], ok = nights >= min;
        return { defs: [['Khách đặt', `${nights} đêm`, C.amber], ['Nguồn cũ', 'nhận', C.sage, 1], ['Nguồn mới', ok ? 'nhận' : 'từ chối', ok ? C.sage : C.red, 1]], rods: [[0, 1], [0, 2]],
          n: k === 1 ? ok ? 'Đơn 3 đêm thì trót lọt, nên khi thử bạn rất dễ tưởng là ổn. Đổi sang 2 đêm để thấy chuyện.' : 'Nguồn mới **đòi hỏi thêm**. Mọi màn hình đang bán phòng 2 đêm tự nhiên bị từ chối mà không ai sửa gì.' : k === 2 ? 'Nguồn mới **dễ tính hơn** thì thay vào vẫn đúng, vì mọi đơn cũ đều được nhận.' : 'Điều kiện y như cũ nên thay vào là chạy.' };
      }) },
    { t: 'Viết một bộ test chạy cho mọi kiểu', s: 'Test chung mọi kiểu', g: 'm', src: ['lsp', 'ap-testing', 'chay'], d: [`
Chú thích thì phải có người đọc, mà người viết kiểu thứ năm có khi không đọc. Cách chắc hơn là biến ba điều ở bước trước thành test, rồi chạy **cùng một bộ test** cho mọi kiểu.

Swift Testing làm việc này rất gọn. Bạn đưa danh sách kiểu vào «arguments», và hàm test chạy một lần cho mỗi kiểu:`, swift({ title: 'Một bộ test, mọi cách hoàn tiền', run: /✘/, want: '✘ Test "Tiền hoàn từ 0 tới số đã trả" recorded an issue with 1 argument policy → VoucherBack()' })`
import Testing

protocol RefundPolicy: Sendable {
    func refund(paid: Int, daysLeft: Int) -> Int
}
struct Flexible: RefundPolicy {
    func refund(paid: Int, daysLeft: Int) -> Int { paid }
}
struct Saver: RefundPolicy {  // báo trước 7 ngày thì hoàn một nửa
    func refund(paid: Int, daysLeft: Int) -> Int {
        daysLeft >= 7 ? paid / 2 : 0
    }
}
struct VoucherBack: RefundPolicy {
    func refund(paid: Int, daysLeft: Int) -> Int {
        paid * 110 / 100
    }
}

@Test("Tiền hoàn từ 0 tới số đã trả",
      arguments: [Flexible(), Saver(), VoucherBack()]
          as [any RefundPolicy])
func staysInRange(policy: any RefundPolicy) {
    let back = policy.refund(paid: 800_000, daysLeft: 7)
    #expect((0...800_000).contains(back))
}`, `
Test hỏng và chỉ đúng tên «VoucherBack». Người viết cách hoàn tiền thứ năm chỉ cần thêm nó vào danh sách, không phải nghĩ lại từ đầu xem cần kiểm những gì.

Protocol phải kèm «Sendable» vì Swift Testing chạy các lượt test song song, và mỗi giá trị trong «arguments» được đưa sang một tác vụ khác.

! Bộ test này không thay cho test riêng của từng kiểu. Nó chỉ kiểm điều mọi kiểu phải giống nhau, còn luật 7 ngày của «Saver» thì vẫn cần một bài test cho riêng nó.`],
      v: mix_('Chạy bộ test chung cho', [['Cách hoàn tiền', ['Flexible', 'Saver', 'VoucherBack'], [0, 1, 2]]], k => {
        const T = [['Flexible', 800, 1], ['Saver', 400, 1], ['VoucherBack', 880, 0]], list = k.map(i => T[i]), bad = list.filter(x => !x[2]);
        return { defs: list.length ? list.map(([n, v, ok]) => [n, ok ? '✔ đạt' : '✘ hỏng', ok ? C.sage : C.red, 1]) : [['Chưa chọn', null]], rods: [], kv: [['Số lượt test', String(list.length)], ['Lượt hỏng', String(bad.length), 1]],
          n: !list.length ? 'Chọn ít nhất một cách hoàn tiền để chạy.' : bad.length ? '«VoucherBack» trả 880.000đ cho đơn 800.000đ, vượt khoảng cho phép. Test chỉ đúng tên kiểu bị sai.' : 'Mọi kiểu đang chọn đều giữ đúng khoảng từ 0 tới số đã trả.' };
      }, { kv: 1 }) },
    { t: 'Luật huỷ phòng nằm lẫn trong code gọi mạng', s: 'Dính vào chi tiết', g: 'v', src: ['dip', 'chay'], d: [`
Luật “huỷ trước 7 ngày thì hoàn đủ” là phần quý nhất của app. Nó sống lâu hơn mọi thư viện mạng. Vậy mà nó đang nằm trong một hàm phải biết địa chỉ server, tên khoá JSON và cách gửi:`, swift({ title: 'Luật và cách gửi lẫn một hàm', run: 'POST https://api.example.com/refunds {"vnd": 800000}' })`
struct CancelBooking {
    func run(paid: Int, daysLeft: Int) {
        let back = daysLeft >= 7 ? paid : 0  // luật
        let url = "https://api.example.com/refunds"
        let body = "{\"vnd\": \(back)}"  // chi tiết
        print("POST", url, body)
    }
}
CancelBooking().run(paid: 800_000, daysLeft: 10)`, `
Ta gọi phần giữ luật là **tầng cao**, vì nó quyết định app làm gì. Phần gửi, lưu, vẽ là **tầng thấp**, vì nó chỉ lo làm bằng cách nào. Ở đây tầng cao đang dính vào tầng thấp, và có ba hậu quả:

- Muốn test luật 7 ngày thì phải gửi thật, hoặc đọc chữ in ra.
- Server đổi địa chỉ thì phải mở tệp chứa luật ra sửa.
- Muốn dùng lại luật này trong widget thì phải mang theo cả phần gọi mạng.

@ Bạn thấy vấn đề này rõ nhất lúc viết test. Test một phép so sánh với số 7 mà phải dựng server giả, thì phần luật đang nằm sai nơi.`],
      v: deps('Tầng cao dính vào tầng thấp', 'test=Test luat=Luật_huỷ . / . api=URLSession tep=Khoá_JSON', [
        ['Luật huỷ phòng gọi thẳng «URLSession» và nhớ tên khoá JSON. Cả hai mũi tên đều đi từ luật xuống chi tiết.', 'luat!api; luat!tep', { gone: 'test' }],
        ['Server đổi tên khoá. Tệp chứa luật phải mở ra sửa, dù luật không đổi.', 'luat!api; luat!tep', { gone: 'test', hot: 'tep luat', tag: { luat: ['phải sửa', 'bad'] } }],
        ['Test muốn kiểm con số 7 ngày thì kéo theo cả phần gọi mạng.', 'test>luat; luat!api; luat!tep', { hot: 'test api', tag: { test: ['cần mạng', 'bad'] } }]]) },
    { t: 'Đặt một protocol ở phía luật để đảo mũi tên', s: 'Đảo mũi tên', g: 'c', src: ['dip', 'solid', 'chay'], new: { 'dependency inversion principle': 'Phần quyết định và phần chi tiết cùng dựa vào một protocol, và phần quyết định là bên đặt ra protocol đó.', container: 'Thư viện tự tạo object và đưa vào đúng nơi cần, dựa trên những gì bạn đăng ký trước.' }, d: [`
Chữ D là **dependency inversion principle**. Tầng cao không gọi thẳng tầng thấp nữa, mà cả hai cùng dựa vào một protocol. Điều quan trọng là **ai viết protocol đó**. Bên giữ luật viết, theo đúng nhu cầu và lời lẽ của mình, còn bên gọi mạng thì làm theo:`, swift({ title: 'Luật chỉ biết protocol của chính nó', run: 'POST /refunds 800000\n[0]' })`
// ---- phía luật ----
protocol RefundSending {
    func sendRefund(_ amount: Int)
}
struct CancelBooking {
    let sender: any RefundSending
    func run(paid: Int, daysLeft: Int) {
        sender.sendRefund(daysLeft >= 7 ? paid : 0)
    }
}

// ---- phía chi tiết ----
struct HotelAPI: RefundSending {
    func sendRefund(_ amount: Int) {
        print("POST /refunds", amount)
    }
}

// ---- bản giả trong test ----
final class SpySender: RefundSending {
    var sent: [Int] = []
    func sendRefund(_ amount: Int) { sent.append(amount) }
}

CancelBooking(sender: HotelAPI())
    .run(paid: 800_000, daysLeft: 10)
let spy = SpySender()
CancelBooking(sender: spy).run(paid: 800_000, daysLeft: 3)
print(spy.sent)`, `
Mũi tên phụ thuộc giờ đã quay ngược. Trước kia luật biết server, nay phần gọi server phải biết protocol do luật đặt ra. Tên hàm cũng nói lời của khách sạn là “gửi tiền hoàn”, không nhắc gì tới POST hay JSON.

! Ba cái tên nghe giống nhau nên hay bị lẫn. **Dependency inversion** là nguyên tắc nói mũi tên nên chỉ về đâu. **Dependency injection** là cách đưa «HotelAPI» vào «CancelBooking», chương 6 dạy kỹ. **Container** là thư viện làm hộ việc đưa vào, và bạn có thể không cần tới nó.

~ Khách sạn không viết quy trình theo thói quen của một hãng giặt là. Khách sạn đặt ra yêu cầu nhận đồ trước 9 giờ, trả trước 17 giờ, rồi hãng nào làm được thì ký. Đổi hãng thì lễ tân không phải học lại gì.`],
      v: deps('Mũi tên quay ngược', 'luat=CancelBooking o=RefundSending / api=HotelAPI gia=SpySender', {
        'Trước': [['Luật gọi thẳng «HotelAPI», nên mũi tên đi từ luật xuống chi tiết.', 'luat!api', { gone: 'o gia', kv: [['Luật biết về', 'URL, JSON, cách gửi']] }],
          ['Nhóm server đổi địa chỉ. Tệp chứa luật phải mở ra sửa cùng, dù luật không đổi chữ nào.', 'luat!api', { gone: 'o gia', hot: 'luat api', tag: { luat: ['phải sửa', 'bad'] }, kv: [['Luật biết về', 'URL, JSON, cách gửi']] }]],
        'Sau': [['Luật đặt ra «RefundSending» và chỉ biết protocol đó.', 'luat>o đặt ra', { gone: 'api gia', hot: 'o', kv: [['Luật biết về', 'một hàm sendRefund']] }],
          ['«HotelAPI» làm theo protocol của luật. Mũi tên giờ đi từ chi tiết **lên** phía luật.', 'luat>o đặt ra; api~o', { gone: 'gia', hot: 'api', kv: [['Luật biết về', 'một hàm sendRefund']] }],
          ['Test đưa bản giả vào đúng vị trí đó. Không cần mạng, không cần đọc chữ in ra.', 'luat>o đặt ra; api~o; gia~o', { hot: 'gia', kv: [['Luật biết về', 'một hàm sendRefund'], ['Test cần mạng', 'không', 1]] }]] }) },
    { t: 'Kiểu nào không cần protocol', s: 'Khi nào không cần', g: 'm', src: ['sm-spec', 'yagni', 'chay'], d: [`
Có nhóm đặt luật rằng kiểu nào cũng phải kèm một protocol. Dự án của họ có «PriceCalculator» đi đôi với «PriceCalculatorProtocol», và hai tệp ấy luôn phải sửa cùng nhau. Người đọc bấm vào một hàm thì rơi vào protocol, rồi phải tìm tiếp xem kiểu thật nằm đâu, trong khi chỉ có đúng một kiểu.

Kiểu chỉ tính toán thì test gọi thẳng được, không cần bản giả nào:`, swift({ title: 'Tính toán thuần thì gọi thẳng', run: 'true' })`
struct StayPrice {
    let nightly: Int
    func total(nights: Int) -> Int { nightly * nights }
}
print(StayPrice(nightly: 800_000).total(nights: 3) == 2_400_000)`, `
Protocol đáng công khi có một trong hai điều sau:

- Phần đó **ra khỏi app**, như gọi mạng, đọc đĩa, lấy vị trí hay gọi SDK. Test không điều khiển được chúng nên cần bản giả.
- Đã có **hai cách làm thật**, như hai nguồn phòng ở bước 1.

Nếu chỉ cần đúng một hàm, như đọc giờ trên máy, thì đưa vào một closure là đủ. Bài tập 1 của chương 6 làm theo cách đó.

# Kiểu dữ liệu như «Room» và «Stay», cùng các kiểu tính toán thuần, thì cứ dùng thẳng struct. Khi nào có cách làm thứ hai, bạn viết thêm một protocol cho cả hai cùng làm theo, cũng chỉ mất vài phút.`],
      v: ['decide', { title: 'Kiểu này có cần protocol không?', nodes: {
        start: { q: 'Kiểu này có chạm tới mạng, đĩa, đồng hồ, cảm biến hay SDK ngoài không?', y: 'ngoai', n: 'hai' },
        ngoai: { r: 'Cần một protocol, đặt ở phía dùng nó', d: 'Đặt tên theo việc nơi dùng cần, như «RefundSending», đừng đặt theo tên thư viện. Chỉ cần đúng một hàm thì một closure cũng đủ.' },
        hai: { q: 'Đã có hai kiểu thật cùng làm việc này, hoặc sắp có trong đợt này?', y: 'co', n: 'cham' },
        co: { r: 'Cần một protocol, kèm bộ test chung', d: 'Ghi rõ những điều mọi kiểu phải giữ, rồi viết test như bước 3.' },
        cham: { q: 'Phép tính bên trong có cho kết quả ngẫu nhiên, làm test khó lặp lại không?', y: 'dua', n: 'thang' },
        dua: { r: 'Đưa phần ngẫu nhiên vào từ ngoài', d: 'Thường chỉ cần một closure hoặc một tham số, chưa cần tới protocol.' },
        thang: { r: 'Dùng thẳng struct', d: 'Test gọi thẳng nó. Thêm protocol lúc này chỉ thêm một tệp phải đọc.' } } }] }
  ],
  quiz: [
    { q: 'Bạn thêm một nguồn phòng mới. Build xanh, nhưng màn hình báo “hết phòng” với mọi đơn 1 đêm. Kiểu mới đã phạm điều gì?', a: ['Đòi hỏi nhiều hơn kiểu cũ', 'Quên khai báo «associatedtype»', 'Dùng struct thay cho class'], c: 0, g: 0, at: 2, w: 'Nguồn cũ nhận đơn từ 1 đêm, nguồn mới âm thầm đòi nhiều hơn. Nơi gọi không sửa gì mà tự nhiên hỏng, nên rất khó đoán nếu chưa nghĩ tới chữ L.' },
    { q: 'App có bốn cách hoàn tiền và tháng sau có cách thứ năm do người khác viết. Cách nào giúp bắt lỗi sớm nhất?', a: ['Nhắc người đó đọc kỹ chú thích', 'Xem lại khi khách báo số tiền lạ', 'Đưa kiểu mới vào bộ test chung'], c: 2, g: 1, at: 3, w: 'Bộ test chung đã ghi sẵn những điều mọi cách hoàn tiền phải giữ. Người viết cách thứ năm chỉ thêm một dòng vào «arguments» là được kiểm đủ.' },
    { q: 'Phần huỷ phòng tính phí rồi gọi thẳng «URLSession» để gửi đi. Bạn muốn test rằng đúng số tiền ấy được gửi, mà không cần mạng. Nên làm gì?', a: ['Chuyển phép tính sang lớp gọi API', 'Để phần huỷ phòng đặt ra một protocol', 'Dựng một server riêng cho việc test'], c: 1, g: 2, at: 5, w: 'Phần huỷ phòng nói nó cần gửi gì, còn lớp gọi API làm theo. Khi đó test đưa vào một bản giả ghi lại số tiền rồi so. Nếu chỉ muốn kiểm phép tính thì còn gọn hơn, bạn tách nó thành một hàm trả về con số rồi gọi thẳng. Chuyển phép tính sang lớp API thì luật càng dính vào mạng.' },
    { q: 'Trong cụm dependency inversion, cái gì bị đảo ngược? Bạn nói bằng ví dụ huỷ phòng.', g: 2, at: 5, own: 'Chiều của mũi tên phụ thuộc bị đảo. Trước đây luật huỷ phòng biết về server, nên server đổi là luật phải sửa. Sau khi luật tự đặt ra protocol “gửi tiền hoàn”, phần gọi server mới là bên phải biết và làm theo protocol đó, còn luật không biết gì về server nữa.' },
    { q: 'Protocol «HotelService» có mười hai hàm, và widget chỉ dùng một. Cứ protocol thêm hàm mới là bản giả trong test của widget phải sửa theo. Nên làm gì?', old: 'solid-soi', at: 5, a: ['Tách phần widget cần thành protocol riêng', 'Cho widget gọi thẳng kiểu «HotelAPI» thật', 'Thêm bản mặc định trống cho mọi hàm mới'], c: 0, w: 'Gọi thẳng «HotelAPI» thì widget lại biết còn nhiều hơn. Bản mặc định trống giúp build qua, nhưng khi có người gọi nhầm thì hàm im lặng không làm gì, rất khó tìm.' }
  ]
},
{
  id: 'ghep-thay-ke-thua', name: 'Ghép phần nhỏ thay vì kế thừa', sum: 'Vì sao cây class phình ra và class cha làm hỏng class con, rồi cách ghép bằng struct và protocol.',
  goals: ['Giải thích được bốn tính chất của OOP bằng code Swift', 'Chỉ ra được hai rắc rối mà kế thừa gây ra và cách ghép tránh được chúng', 'Chọn được giữa kế thừa, ghép và protocol extension cho một tình huống'],
  mine: 'Tìm trong app một class do bạn viết mà có class con. Thử ghi «final» vào từng hàm của class cha rồi build. Hàm nào build đỏ là hàm đang bị class con ghi đè, và đó là danh sách những nơi dễ hỏng khi sửa class cha.',
  steps: [
    { t: 'Bốn tính chất của OOP trong Swift', s: 'Bốn tính chất OOP', g: 'k', src: ['oop', 'sb-ke-thua', 'chay'], new: { OOP: 'Viết tắt của object-oriented programming, cách viết chương trình bằng những object vừa giữ dữ liệu vừa có hàm.', encapsulation: 'Giấu dữ liệu bên trong một kiểu, bên ngoài chỉ đổi được qua những hàm cho phép.', abstraction: 'Bên ngoài chỉ biết một kiểu làm được gì, không cần biết nó làm bằng cách nào.', inheritance: 'Class con dùng lại phần của class cha và được sửa lại một vài hàm.', polymorphism: 'Cùng một lời gọi, mỗi kiểu chạy bản riêng của mình.' }, d: [`
Được hỏi về lập trình hướng đối tượng, nhiều người đọc vanh vách bốn cái tên rồi dừng. Người phỏng vấn thì muốn nghe bạn chỉ ra chúng nằm ở đâu trong code. Bạn đọc đoạn này trước đã:`, swift({ title: 'Đủ bốn tính chất', run: '101 500.000đ\n301 2.000.000đ\nLan' })`
class Room {
    let number: String
    private(set) var guest: String?
    init(number: String) { self.number = number }

    var price: Int { 500_000 }
    func book(for name: String) {
        guard guest == nil else { return }
        guest = name
    }
}
final class Suite: Room {
    override var price: Int { 2_000_000 }
}

let rooms = [Room(number: "101"), Suite(number: "301")]
for room in rooms { print(room.number, vnd(room.price)) }

rooms[0].book(for: "Lan")
rooms[0].book(for: "Minh")  // phòng đã có khách
print(rooms[0].guest ?? "trống")`, `
Các sách không hoàn toàn thống nhất danh sách này, nhưng bốn tên dưới đây là hay gặp nhất. Bảng chỉ ra mỗi tên nằm ở dòng nào:

${grid('Tính chất|Nghĩa là|Trong đoạn code', [
  ['Encapsulation', 'Giấu dữ liệu, chỉ cho đổi qua hàm', '«private(set)» buộc ai cũng phải đi qua «book», và «guard» trong đó không cho Minh đè lên Lan'],
  ['Abstraction', 'Biết làm được gì, không cần biết cách làm', 'Người gọi «book» không biết bên trong kiểm tra những gì'],
  ['Inheritance', 'Class con dùng lại phần của class cha', '«Suite» có sẵn «number», «guest» và «book»'],
  ['Polymorphism', 'Một lời gọi, mỗi kiểu một bản', '«room.price» ra hai giá khác nhau trong cùng một vòng «for»']], 'Bốn tính chất của OOP và dòng code tương ứng')}

Trong Swift, ba trong bốn tính chất này không cần tới class. «struct» cũng giấu được dữ liệu, còn protocol lo cả abstraction lẫn polymorphism. Riêng kế thừa thì chỉ class mới có, và nó cũng là phần gây rắc rối nhiều nhất. Phần còn lại của chương nói về nó.

! Encapsulation và abstraction hay bị kể lẫn. Encapsulation **bảo vệ bên trong** khỏi bị sửa bừa. Abstraction **bớt việc cho bên ngoài**, để nơi gọi biết càng ít càng tốt.`],
      v: mix_('Dòng code này là tính chất nào?', [['Dòng code', ['private(set) var guest', 'final class Suite: Room', 'for room in rooms { room.price }', 'let store: any RoomStore']]], k => ({
        defs: ['Encapsulation', 'Inheritance', 'Polymorphism', 'Abstraction'].map((n, i) => [n, i === k ? ['khoá lại', 'dùng lại', 'mỗi kiểu một bản', 'chỉ biết việc'][i] : null, C.sage, i === k]), rods: [],
        n: ['Ai cũng đọc được tên khách, nhưng chỉ code bên trong «Room» mới gán được. Đó là **encapsulation**.', '«Suite» nhận sẵn mọi thuộc tính và hàm của «Room» rồi chỉ sửa giá. Đó là **inheritance**.', 'Cùng một lời gọi «price», phòng thường trả 500.000đ còn suite trả 2.000.000đ. Đó là **polymorphism**.', 'Nơi này chỉ biết hỏi còn phòng nào, không biết dữ liệu tới từ server hay từ máy. Đó là **abstraction**.'][k] })) },
    { t: 'Thêm bốn dịch vụ mà phải viết mười sáu class', s: 'Số class nhân đôi', g: 'v', src: ['gof', 'ap-pop', 'tinh'], d: [`
Khách sạn bán thêm phòng kèm ăn sáng, nên bạn viết «RoomBreakfast» kế thừa «Room». Tuần sau có thêm đón sân bay, vậy là có «RoomPickup». Rồi một khách muốn cả hai, và bạn viết tiếp «RoomBreakfastPickup».

Mỗi dịch vụ mới có thể đi cùng hoặc không đi cùng mọi tổ hợp đã có, nên số class **nhân đôi** sau mỗi lần thêm. Bốn dịch vụ là ${calc('2 * 2 * 2 * 2', '16')} class. Mười dịch vụ là ${calc('2 ** 10', '1.024')} class.

Gốc của chuyện này là mỗi object chỉ thuộc đúng một class, và class đó phải viết sẵn từ trước. Vì vậy tổ hợp dịch vụ nào cũng cần một class riêng. Cây kế thừa chỉ mô tả được một cách phân loại, mà phòng khách sạn thì phân loại theo nhiều chiều cùng lúc, như hạng phòng, dịch vụ và chính sách huỷ. Cố nhét mọi chiều vào một cây thì chỉ còn cách nhân các chiều với nhau.

~ Lễ tân in sẵn một mẫu phiếu cho từng tổ hợp, là phòng không, phòng kèm ăn sáng, phòng kèm đón sân bay, rồi phòng kèm cả hai. Mỗi lần khách sạn có thêm một dịch vụ, xấp mẫu phiếu lại dày gấp đôi, và lục mãi mới thấy mẫu đúng.`],
      v: mix_('Khách sạn có những dịch vụ nào?', [['Dịch vụ khách được chọn thêm', ['Ăn sáng', 'Đón sân bay', 'Spa', 'Trả muộn'], [0, 1]]], k => {
        const N = ['Breakfast', 'Pickup', 'Spa', 'Late'], all = Array.from({ length: 2 ** k.length }, (_, b) => 'Room' + k.filter((_, i) => b >> i & 1).map(i => N[i]).join('')), few = all.slice(0, 4);
        return { defs: [['Khi kế thừa', `${all.length} class`, C.coral, 1], ['Khi ghép', `${k.length + 1} kiểu`, C.sage, 1]], rods: [], o: few.join('\n') + (all.length > 4 ? `\n… và ${all.length - 4} class nữa` : ''),
          n: k.length < 2 ? 'Mới có một dịch vụ thì hai cách như nhau. Vì vậy lúc đầu không ai thấy vấn đề.' : `${k.length} dịch vụ cho ra ${all.length} tổ hợp, và kế thừa cần một class cho mỗi tổ hợp. Ghép thì chỉ cần một kiểu phòng và ${k.length} kiểu dịch vụ.` };
      }, { lines: 5 }) },
    { t: 'Class cha gọi nhầm vào hàm của class con', s: 'Cha gọi hàm của con', g: 'c', src: ['sb-ke-thua', 'ap-pop', 'gof', 'chay'], new: { 'fragile base class': 'Sửa bên trong class cha làm hỏng class con, dù class con không đổi dòng nào.' }, d: [`
Rắc rối thứ hai khó thấy hơn nhiều. «Bill» giữ các dòng tiền của một hoá đơn. Bạn viết «CountingBill» kế thừa nó để đếm xem đã thêm bao nhiêu dòng, và ghi đè cả hai hàm cho chắc. Thêm hai dòng tiền, bộ đếm lại báo bốn.

Lý do nằm ở cách Swift tìm hàm. Hàm của class được tìm **theo object thật lúc chạy**. Khi «addAll» của class cha gọi «add», nó không gọi «add» của chính nó, mà gọi bản đã ghi đè trong «CountingBill». Bạn đi từng dòng trong hình để thấy bộ đếm tăng hai lần.

Đáng ngại hơn là kết quả đúng hay sai lại tuỳ vào cách class cha viết bên trong. Mai kia có người sửa «addAll» của «Bill» thành «lines += amounts», bộ đếm tự nhiên đúng trở lại. Người ta gọi đó là **fragile base class**, tức là class con vỡ theo từng thay đổi bên trong class cha.

Cuốn Design Patterns gọi kế thừa là dùng lại kiểu **hộp trắng**, vì class con nhìn thấy và phụ thuộc vào ruột của class cha. Ghép thì là **hộp đen**, bên ngoài chỉ gọi được những hàm đã mở ra.

! Gọi «super» đúng cách không cứu được chuyện này. «CountingBill» đã gọi «super» đầy đủ mà vẫn đếm sai.`],
      v: ['trace', { title: 'Bộ đếm báo 4 thay vì 2', code: swift({ run: '2 4' })`
class Bill {
    private(set) var lines: [Int] = []
    init() {}
    func add(_ amount: Int) { lines.append(amount) }
    func addAll(_ amounts: [Int]) {
        for amount in amounts { add(amount) }
    }
}
final class CountingBill: Bill {
    private(set) var count = 0
    override func add(_ amount: Int) {
        count += 1
        super.add(amount)
    }
    override func addAll(_ amounts: [Int]) {
        count += amounts.count
        super.addAll(amounts)
    }
}
let bill = CountingBill()
bill.addAll([800_000, 120_000])
print(bill.lines.count, bill.count)`, frames: [
        { l: [20], s: { lines: 0, count: 0, ham: 'main' }, n: 'Tạo một «CountingBill». Chưa có dòng tiền nào.' },
        { l: [21, 15], s: { lines: 0, count: 0, ham: 'addAll con' }, n: 'Gọi «addAll» với hai số tiền. Object thật là «CountingBill», nên bản ghi đè được chạy.' },
        { l: [16], s: { lines: 0, count: 2, ham: 'addAll con' }, n: 'Cộng luôn 2 vào bộ đếm. Tới đây vẫn đúng.' },
        { l: [17, 5], s: { lines: 0, count: 2, ham: 'addAll cha' }, n: 'Gọi «super.addAll» để class cha làm phần của nó.' },
        { l: [6, 11], s: { lines: 0, count: 2, ham: 'add con' }, n: 'Class cha gọi «add». Swift tìm theo object thật, nên chạy bản của «CountingBill» chứ không phải bản của «Bill».' },
        { l: [12, 13], s: { lines: 1, count: 3, ham: 'add cha' }, n: 'Bộ đếm tăng thêm lần nữa cho cùng một dòng tiền.' },
        { l: [6, 11, 12, 13], s: { lines: 2, count: 4, ham: 'add con' }, n: 'Dòng tiền thứ hai cũng vậy.' },
        { l: [22], s: { lines: 2, count: 4, ham: 'main' }, o: '2 4', n: 'Có 2 dòng tiền mà bộ đếm nói 4.' }] }] },
    { t: 'Ghép phòng từ những dịch vụ nhỏ', s: 'Ghép phần nhỏ', g: 'c', src: ['gof', 'ap-struct', 'chay'], new: { composition: 'Tạo một object lớn bằng cách cho nó giữ những object nhỏ hơn, thay vì kế thừa.' }, d: [`
Cách thoát khỏi mười sáu class là đổi câu hỏi. Đừng hỏi phòng này **là loại** phòng gì, hãy hỏi phòng này **có** những dịch vụ nào. Phòng giữ một danh sách dịch vụ, và mỗi dịch vụ là một kiểu nhỏ độc lập:`, swift({ title: 'Phòng có một danh sách dịch vụ', run: 'Phòng đôi + ăn sáng + đón sân bay\n1.220.000đ' })`
protocol Extra {
    var label: String { get }
    var price: Int { get }
}
struct Breakfast: Extra {
    let label = "ăn sáng", price = 120_000
}
struct Pickup: Extra {
    let label = "đón sân bay", price = 300_000
}
struct RoomStay {
    let room: String, nightly: Int
    var extras: [any Extra] = []

    var total: Int {
        extras.reduce(nightly) { $0 + $1.price }
    }
    var title: String {
        ([room] + extras.map(\.label)).joined(separator: " + ")
    }
}
let stay = RoomStay(room: "Phòng đôi", nightly: 800_000,
                    extras: [Breakfast(), Pickup()])
print(stay.title)
print(vnd(stay.total))`, `
Cách này gọi là **composition**, tiếng Việt là ghép. Thêm dịch vụ spa thì viết đúng một struct, và nó đi được với mọi hạng phòng. Bạn còn đổi được danh sách trong lúc app đang chạy, còn class cha thì đã cố định từ lúc viết code.

Ngay từ năm 1994, cuốn Design Patterns đã khuyên nên ưu tiên ghép object hơn kế thừa class. Tài liệu của Apple cũng đi theo hướng đó, khuyên mặc định chọn struct và dùng protocol để chia sẻ hành vi. Gần hết các pattern ở phần III và phần IV là những cách ghép có tên.

~ Lễ tân không cần một mẫu hợp đồng riêng cho “phòng đôi có ăn sáng và đón sân bay”. Họ có một phiếu phòng, và kẹp thêm từng phiếu dịch vụ vào đó.`],
      v: mix_('Tự ghép một lần ở', [['Hạng phòng', ['Đơn', 'Đôi', 'Suite'], 1], ['Kẹp thêm', ['Ăn sáng', 'Đón sân bay', 'Spa'], [0]]], (r, k) => {
        const R = [['Phòng đơn', 500000], ['Phòng đôi', 800000], ['Phòng suite', 2000000]][r], X = [['ăn sáng', 120000], ['đón sân bay', 300000], ['spa', 450000]], sum = k.reduce((a, i) => a + X[i][1], R[1]), f = n => n.toLocaleString('vi-VN').replace(/\u00a0/g, ' ') + 'đ';
        return { defs: [[R[0], () => DEV.bed(), 0, 1], ...k.map(i => [X[i][0], f(X[i][1]), C.amber])], rods: k.map((_, i) => [0, i + 1]), o: [R[0], ...k.map(i => X[i][0])].join(' + ') + '\n' + f(sum), n: k.length ? `Một kiểu phòng giữ ${k.length} phiếu dịch vụ. Không có class nào được viết thêm cho tổ hợp này.` : 'Phòng không kèm gì. Danh sách dịch vụ rỗng là đủ, không cần một class riêng.' };
      }, { lines: 2 }) },
    { t: 'Bản riêng bị bỏ qua khi viết trong extension', s: 'Extension và bản riêng', g: 'c', src: ['ap-pop', 'sb-protocol', 'chay'], new: { 'protocol extension': 'Phần viết thêm cho protocol, mọi kiểu làm theo protocol đều được dùng.' }, d: [`
Bỏ kế thừa thì phần code dùng chung để đâu? Swift có **protocol extension**, cho phép viết sẵn một bản mặc định để mọi kiểu làm theo protocol cùng dùng. Có điều nó giấu một cái bẫy. «Breakfast» viết nhãn riêng, vậy mà dòng thứ hai vẫn in ra nhãn chung:`, swift({ title: 'label chỉ có trong extension', run: 'Ăn sáng\nDịch vụ' })`
protocol Extra {
    var price: Int { get }
}
extension Extra {
    var label: String { "Dịch vụ" }
}
struct Breakfast: Extra {
    let price = 120_000
    var label: String { "Ăn sáng" }
}
let direct = Breakfast()
let asExtra: any Extra = Breakfast()
print(direct.label)
print(asExtra.label)`, `
Swift tìm hàm theo hai cách khác nhau, tuỳ nơi bạn khai báo nó:

- Hàm có tên **trong khai báo protocol** thì được tìm theo kiểu thật lúc chạy. Kiểu nào viết bản riêng thì bản riêng thắng.
- Hàm **chỉ có trong extension** thì được chọn ngay lúc build, theo kiểu ghi trong code. Biến ghi là «any Extra» nên nó lấy bản của «Extra».

Cách chữa là thêm một dòng «var label: String { get }» vào protocol. Bản trong extension khi đó thành giá trị mặc định đúng nghĩa, ai không viết gì thì dùng:`, swift({ title: 'Đưa label vào protocol', run: '["Ăn sáng", "Dịch vụ"]' })`
protocol Extra {
    var price: Int { get }
    var label: String { get }
}
extension Extra {
    var label: String { "Dịch vụ" }
}
struct Breakfast: Extra {
    let price = 120_000
    var label: String { "Ăn sáng" }
}
struct Parking: Extra { let price = 50_000 }

let extras: [any Extra] = [Breakfast(), Parking()]
print(extras.map(\.label))`, `
Khi viết extension, bạn tự hỏi có muốn cho kiểu khác viết bản riêng không. Muốn thì khai báo trong protocol. Không muốn thì cứ để trong extension, và đừng đặt trùng tên ở kiểu nào.`],
      v: mix_('Swift chọn bản nào?', [['label khai báo ở', ['Chỉ extension', 'Trong protocol'], 0], ['Biến có kiểu', ['Breakfast', 'any Extra'], 1]], (p, t) => {
        const own = p === 1 || t === 0;
        return { defs: [['Bản trong extension', 'Dịch vụ', own ? C.stone : C.amber, !own], ['Bản của Breakfast', 'Ăn sáng', own ? C.amber : C.stone, own]], rods: [], o: own ? 'Ăn sáng' : 'Dịch vụ',
          n: p ? 'Có tên trong protocol nên Swift tìm theo kiểu thật lúc chạy. Object thật là «Breakfast», và nó có bản riêng.' : t ? 'Compiler chỉ thấy «any Extra», mà protocol không nhắc tới «label», nên nó chọn luôn bản trong extension.' : 'Compiler thấy rõ biến là «Breakfast» nên chọn bản của «Breakfast». Vì vậy khi thử nhanh bạn dễ tưởng mọi việc ổn.' };
      }, { lines: 1 }) },
    { t: 'Khi nào vẫn nên kế thừa', s: 'Khi nào kế thừa', g: 'm', src: ['ap-struct', 'sb-ke-thua', 'ap-pop'], d: [`
Kế thừa không sai, chỉ là hay bị chọn đầu tiên. Có ba trường hợp nó vẫn là lựa chọn đúng:

- **Framework yêu cầu.** Màn hình UIKit phải là con của «UIViewController», nên không có cách khác.
- **Kiểu con thay được kiểu cha ở mọi nơi**, đúng nghĩa chữ L ở chương 4, và quan hệ đó sẽ không đổi.
- **Phần dùng chung là một quy trình có thứ tự cố định**, chỉ chừa vài bước cho class con điền vào. Đó là pattern Template Method, chương 15 dạy.

Ngoài ba trường hợp đó, muốn dùng lại code thì ghép hoặc viết protocol extension. Và khi viết một class không định cho ai kế thừa, bạn ghi «final» vào trước. Ai cố kế thừa thì build đỏ, nên chuyện ở bước 3 không thể xảy ra.

# Một cây kế thừa hai tầng, viết trong cùng một tệp và chạy ổn nhiều năm thì cứ để yên. Đổi sang ghép chỉ đáng khi bạn sắp thêm chiều phân loại thứ hai.`],
      v: ['decide', { title: 'Kế thừa, ghép hay extension?', nodes: {
        start: { q: 'Framework có bắt kiểu này phải là con của một class không?', y: 'ke', n: 'nhieu' },
        ke: { r: 'Kế thừa', d: 'Giữ class đó mỏng. Đưa phần tính toán và gọi API sang những kiểu riêng rồi ghép vào, như phần V sẽ làm.' },
        nhieu: { q: 'Các biến thể có trộn được với nhau không, như vừa có ăn sáng vừa có spa?', y: 'ghep', n: 'chung' },
        ghep: { r: 'Ghép', d: 'Cho object giữ một danh sách hoặc một thuộc tính kiểu protocol. Đây là lựa chọn mặc định.' },
        chung: { q: 'Bạn chỉ muốn nhiều kiểu có chung vài hàm nhỏ không cần giữ dữ liệu?', y: 'ext', n: 'thay' },
        ext: { r: 'Protocol extension', d: 'Hàm nào cho phép viết bản riêng thì khai báo cả trong protocol.' },
        thay: { q: 'Kiểu con có thay được kiểu cha ở mọi nơi, và quan hệ này sẽ không đổi?', y: 'cha', n: 'ghep' },
        cha: { r: 'Kế thừa được', d: 'Ghi «final» cho mọi class không ai cần kế thừa tiếp, và mọi hàm không cho ghi đè.' } } }] }
  ],
  quiz: [
    { q: 'Hôm qua có người sửa phần ruột của class cha. Hôm nay class con đếm mỗi dòng hai lần, dù không ai động vào nó. Giải thích nào đúng?', a: ['Class cha giờ gọi qua hàm đã bị ghi đè', 'Class con quên gọi «super» trong «init»', 'Hai class dùng chung một biến «static»'], c: 0, g: 1, at: 3, w: 'Hàm của class được tìm theo object thật lúc chạy, nên lời gọi bên trong class cha vẫn rơi vào bản của class con. Đổi sang ghép thì ruột của class cha không còn với tới được.' },
    { q: 'Phòng có năm dịch vụ tuỳ chọn, khách chọn bao nhiêu cũng được, và khách sạn sắp có dịch vụ thứ sáu. Cách viết nào để lần thêm đó chỉ tốn một kiểu mới, còn code đang chạy giữ nguyên?', a: ['Mỗi tổ hợp dịch vụ viết thành một class con', 'Phòng giữ một danh sách dịch vụ', 'Một class cha có năm biến «Bool» cho năm dịch vụ'], c: 1, g: 2, at: 4, w: 'Năm biến «Bool» thì gọn lúc đầu, nhưng thêm dịch vụ thứ sáu là phải sửa class phòng và mọi nơi tính tiền. Với danh sách, dịch vụ mới chỉ là một kiểu mới.' },
    { q: '«Parking» có «label» riêng, in thẳng thì đúng, nhưng in qua mảng «[any Extra]» lại ra chữ mặc định. Sửa ở đâu?', a: ['Thêm «override» vào «label» của «Parking»', 'Đổi «Parking» từ struct sang class', 'Khai báo «label» trong protocol «Extra»'], c: 2, g: 2, at: 5, w: '«label» chỉ nằm trong extension nên được chọn lúc build theo kiểu «any Extra». Có tên trong protocol rồi thì Swift mới tìm bản của kiểu thật lúc chạy.' },
    { q: 'Người phỏng vấn hỏi encapsulation và abstraction khác nhau thế nào. Bạn trả lời trong ba câu, lấy ví dụ từ app đặt phòng.', g: 0, at: 1, own: 'Encapsulation bảo vệ dữ liệu bên trong, như tên khách của phòng chỉ đổi được qua hàm «book», nên không ai đặt đè lên phòng đã có người. Abstraction giảm những gì bên ngoài phải biết, như màn hình chỉ thấy protocol «RoomStore» mà không biết dữ liệu tới từ đâu. Một bên lo sửa sai, một bên lo biết thừa.' },
    { q: 'Bạn viết thêm một nguồn phòng, khớp hết tên hàm của protocol, nhưng trả danh sách chưa xếp theo giá. Chuyện gì xảy ra ở màn hình “rẻ nhất trước”?', old: 'solid-ld', at: 1, a: ['Build đỏ ở kiểu mới viết', 'Build xanh, thứ tự hiện sai', 'Build xanh, app văng lúc mở'], c: 1, w: 'Compiler chỉ kiểm tên hàm và kiểu trả về. Thứ tự là điều ghi bằng lời trong chú thích, nên phải có bộ test chung mới bắt được.' }
  ]
});

stage('ghep-thay-ke-thua-3', [val('ham', C.lav, 'Đang chạy'), val('lines', C.amber), val('count', C.sage)]);

Object.assign(EX, {
'giup-gi': [
  ex('Thay chuỗi chọn cách xếp bằng closure', [EASY, 0], `
Hàm «show» nhận một chuỗi để chọn cách xếp phòng, nên gõ sai chính tả là nó im lặng xếp theo cách khác. Bạn sửa để nơi gọi đưa thẳng **cách so sánh** vào, và hàm không còn «if» nào.`,
    'Tham số mới có kiểu «(Int, Int) -> Bool», giống hệt kiểu mà «sorted(by:)» nhận.', `
Bạn vừa viết Strategy ở dạng ngắn nhất trong Swift. Hàm «show» giữ phần chung là in ra, còn cách xếp do nơi gọi quyết định. Thêm cách xếp mới cũng không phải mở «show» ra nữa.`,
    swift({ title: 'Đề bài', run: '[500000, 800000, 2000000]\n[2000000, 800000, 500000]' })`
let prices = [800_000, 2_000_000, 500_000]

func show(_ mode: String) {
    if mode == "rẻ trước" {
        print(prices.sorted { $0 < $1 })
    } else {
        print(prices.sorted { $0 > $1 })
    }
}
show("rẻ trước")
show("đắt trước")`,
    swift({ title: 'Lời giải', run: '[500000, 800000, 2000000]\n[2000000, 800000, 500000]' })`
let prices = [800_000, 2_000_000, 500_000]

func show(by inOrder: (Int, Int) -> Bool) {
    print(prices.sorted(by: inOrder))
}
show { $0 < $1 }
show { $0 > $1 }`),
  ex('Xếp năm vấn đề vào đúng nhóm', [MID, 1], `
Bạn đọc năm vấn đề dưới đây rồi ghi cho mỗi vấn đề một trong ba nhóm là **tạo object**, **ghép lại** hoặc **chia việc**. Chưa cần biết tên pattern.

- Màn hình thanh toán phải tạo đúng form theo loại thẻ mà server trả về.
- Thư viện bản đồ trả toạ độ theo kiểu của nó, còn app dùng kiểu «Place» của mình.
- Đơn vừa huỷ thì màn hình chi tiết, danh sách và huy hiệu ở tab đều phải đổi.
- Mỗi lời gọi API cần thêm token, ghi log và thử lại, mà không sửa hàm gọi API.
- Khách bấm nhầm và muốn quay lại đơn như trước lúc sửa.`,
    'Hỏi xem câu khó nằm ở đâu: ai tạo, nối thế nào, hay ai làm và báo cho ai.', `
Đáp án kèm chương sẽ dạy:

- Tạo form theo loại thẻ thuộc nhóm **tạo object**, chương 8.
- Đổi toạ độ sang kiểu của app thuộc nhóm **ghép lại**, chương 10.
- Một đơn đổi mà ba nơi phải biết thuộc nhóm **chia việc**, chương 18.
- Thêm việc quanh lời gọi API thuộc nhóm **ghép lại**, chương 12.
- Quay về trạng thái cũ thuộc nhóm **chia việc**, chương 19.

Nếu bạn xếp câu thứ tư vào nhóm chia việc thì cũng dễ hiểu, vì có nhiều việc thật. Nhưng cái khó ở đó là nối các việc ấy **quanh** một object có sẵn.`),
  ex('Bỏ bớt phần thừa', [HARD, 2], `
Đoạn này dùng protocol, struct và một kiểu chọn chỉ để nhân hai con số. App chỉ có một công thức và chưa có kế hoạch thêm. Bạn viết lại cho ngắn nhất mà kết quả vẫn y nguyên.`,
    'Thử bắt đầu từ dòng «print» và hỏi nó thật sự cần những gì.', `
Bốn kiểu rút lại còn một hàm. Nếu một ngày có công thức thứ hai, bạn tách lại trong vài phút, và lúc đó đã biết rõ hai công thức khác nhau ở đâu. Còn bây giờ, người đọc hiểu đoạn code này ngay lần đầu.`,
    swift({ title: 'Đề bài', run: '1.600.000đ' })`
protocol PriceStrategy {
    func compute(_ context: PriceContext) -> Int
}
struct PriceContext { let nightly: Int, nights: Int }
struct DefaultPriceStrategy: PriceStrategy {
    func compute(_ context: PriceContext) -> Int {
        context.nightly * context.nights
    }
}
struct PriceStrategyProvider {
    func strategy() -> any PriceStrategy {
        DefaultPriceStrategy()
    }
}
let context = PriceContext(nightly: 800_000, nights: 2)
let price = PriceStrategyProvider().strategy().compute(context)
print(vnd(price))`,
    swift({ title: 'Lời giải', run: '1.600.000đ' })`
func total(nightly: Int, nights: Int) -> Int {
    nightly * nights
}
print(vnd(total(nightly: 800_000, nights: 2)))`)],
'code-kho-sua': [
  ex('Tìm tệp bị sửa vì nhiều lý do nhất', [EASY, 0], `
Đoạn này đếm **số lần sửa** của mỗi tệp, và «Colors» đứng đầu. Nhưng cả bốn lần đều do designer đổi màu, nên nó không đáng lo. Bạn sửa để in ra tệp có nhiều **lý do khác nhau** nhất.`,
    'Gom theo tệp như cũ, rồi đưa lý do vào «Set» trước khi đếm.', `
Tệp bị sửa nhiều lần vì cùng một lý do là tệp có cohesion cao, đúng như ta muốn. Tệp đáng tách là tệp có nhiều lý do, dù số lần sửa ít hơn.`,
    swift({ title: 'Đề bài', run: 'Colors 4' })`
let commits = [
    ("Colors", "đổi màu"), ("Colors", "đổi màu"),
    ("Colors", "đổi màu"), ("Colors", "đổi màu"),
    ("Checkout", "đổi phí"), ("Checkout", "đổi API"),
    ("Checkout", "lưu đơn dở")
]
let groups = Dictionary(grouping: commits, by: \.0)
let top = groups.max { $0.value.count < $1.value.count }!
print(top.key, top.value.count)`,
    swift({ title: 'Lời giải', run: 'Checkout 3' })`
let commits = [
    ("Colors", "đổi màu"), ("Colors", "đổi màu"),
    ("Colors", "đổi màu"), ("Colors", "đổi màu"),
    ("Checkout", "đổi phí"), ("Checkout", "đổi API"),
    ("Checkout", "lưu đơn dở")
]
let reasons = Dictionary(grouping: commits, by: \.0)
    .mapValues { Set($0.map(\.1)).count }
let top = reasons.max { $0.value < $1.value }!
print(top.key, top.value)`),
  ex('Thêm phòng gia đình mà không sót nơi nào', [MID, 1], `
Khách đặt phòng gia đình thì thấy tên là “Phòng suite” và giới hạn 2 người. Bạn đưa hai câu trả lời đó vào trong «RoomKind» rồi sửa cho đúng, là “Phòng gia đình” và 5 người. Sau khi bạn sửa, lần sau ai thêm loại phòng mà quên thì build phải đỏ.`,
    'Chuyển hai hàm thành hai thuộc tính tính toán của «enum», và bỏ hết «default».', `
Giờ mỗi câu hỏi về loại phòng chỉ có một «switch», nằm ngay cạnh danh sách loại phòng. Bỏ «default» là phần quan trọng nhất, vì đó là lúc bạn cho phép compiler nhắc mình.`,
    swift({ title: 'Đề bài', run: 'Phòng suite, tối đa 2 người' })`
enum RoomKind { case single, double, suite, family }

func title(_ kind: RoomKind) -> String {
    switch kind {
    case .single: "Phòng đơn"
    case .double: "Phòng đôi"
    default: "Phòng suite"
    }
}
func maxGuests(_ kind: RoomKind) -> Int {
    switch kind {
    case .single: 1
    case .suite: 4
    default: 2
    }
}
let kind = RoomKind.family
print("\(title(kind)), tối đa \(maxGuests(kind)) người")`,
    swift({ title: 'Lời giải', run: 'Phòng gia đình, tối đa 5 người' })`
enum RoomKind {
    case single, double, suite, family

    var title: String {
        switch self {
        case .single: "Phòng đơn"
        case .double: "Phòng đôi"
        case .suite: "Phòng suite"
        case .family: "Phòng gia đình"
        }
    }
    var maxGuests: Int {
        switch self {
        case .single: 1
        case .double: 2
        case .suite: 4
        case .family: 5
        }
    }
}
let kind = RoomKind.family
print("\(kind.title), tối đa \(kind.maxGuests) người")`),
  ex('Cho số phòng một kiểu riêng biết tự kiểm', [HARD, 1], `
Hàm «key» nhận chuỗi nào cũng chạy, nên tên khách cũng mở được cửa. Bạn tạo kiểu «RoomNumber» sao cho:

- Chỉ tạo được từ chuỗi có đúng ba chữ số, sai thì «init» trả về «nil».
- «key» chỉ nhận «RoomNumber», nên bên trong không phải kiểm lại gì nữa.`,
    'Dùng «init?(_ text: String)», rồi kiểm từng ký tự bằng «allSatisfy». Nhớ rằng «isNumber» nhận cả “½”.', `
Luật ba chữ số giờ được kiểm đúng một lần, ở cửa vào. Có trong tay một «RoomNumber» nghĩa là nó đã hợp lệ, nên mọi hàm phía sau đều bớt được một lần kiểm. Người ta hay gọi cách này là kiểm ở biên rồi tin ở bên trong.

Một mình «isNumber» còn nhận cả “½” và “二”, nên lời giải kèm thêm «isASCII».`,
    swift({ title: 'Đề bài', run: 'Mở cửa 201\nMở cửa Lan' })`
func key(for room: String) -> String { "Mở cửa \(room)" }

for text in ["201", "Lan"] {
    print(key(for: text))
}`,
    swift({ title: 'Lời giải', run: 'Mở cửa 201\nLan không phải số phòng' })`
struct RoomNumber {
    let value: String
    init?(_ text: String) {
        guard text.count == 3,
              text.allSatisfy({ $0.isASCII && $0.isNumber })
        else { return nil }
        value = text
    }
}
func key(for room: RoomNumber) -> String {
    "Mở cửa \(room.value)"
}

for text in ["201", "Lan"] {
    if let room = RoomNumber(text) {
        print(key(for: room))
    } else {
        print(text, "không phải số phòng")
    }
}`)],
'solid-soi': [
  ex('Thêm trả góp mà không mở lại Checkout', [EASY, 1], `
App cần thêm cách trả góp, phí là 1% cộng 30.000đ. Bạn thêm vào mà không sửa dòng nào trong «Checkout», «Card» hay «Cash».`,
    'Viết một struct mới làm theo «PaymentMethod», rồi thêm nó vào mảng ở dòng cuối.', `
Bạn chỉ viết thêm một kiểu và một phần tử trong mảng. Hai cách trả cũ không ai động vào, nên cũng không cần kiểm lại chúng.`,
    swift({ title: 'Đề bài', run: 'Thẻ 816.000đ\nTiền mặt 800.000đ' })`
protocol PaymentMethod {
    var name: String { get }
    func fee(for amount: Int) -> Int
}
struct Card: PaymentMethod {
    let name = "Thẻ"
    func fee(for amount: Int) -> Int { amount * 2 / 100 }
}
struct Cash: PaymentMethod {
    let name = "Tiền mặt"
    func fee(for amount: Int) -> Int { 0 }
}
struct Checkout {
    let methods: [any PaymentMethod]
    func show(_ amount: Int) {
        for m in methods {
            print(m.name, vnd(amount + m.fee(for: amount)))
        }
    }
}
Checkout(methods: [Card(), Cash()]).show(800_000)`,
    swift({ title: 'Lời giải', run: 'Thẻ 816.000đ\nTiền mặt 800.000đ\nTrả góp 838.000đ' })`
protocol PaymentMethod {
    var name: String { get }
    func fee(for amount: Int) -> Int
}
struct Card: PaymentMethod {
    let name = "Thẻ"
    func fee(for amount: Int) -> Int { amount * 2 / 100 }
}
struct Cash: PaymentMethod {
    let name = "Tiền mặt"
    func fee(for amount: Int) -> Int { 0 }
}
struct Checkout {
    let methods: [any PaymentMethod]
    func show(_ amount: Int) {
        for m in methods {
            print(m.name, vnd(amount + m.fee(for: amount)))
        }
    }
}
struct Installment: PaymentMethod {
    let name = "Trả góp"
    func fee(for amount: Int) -> Int {
        amount / 100 + 30_000
    }
}
let methods: [any PaymentMethod] = [
    Card(), Cash(), Installment()
]
Checkout(methods: methods).show(800_000)`),
  ex('Chia nhỏ protocol nhân viên', [MID, 2], `
«HotelStaff» bắt ai cũng phải làm đủ hai việc, nên người dọn phòng có một hàm chỉ để văng app. Quầy lễ tân gọi nhầm một lần là app dừng. Bạn chia protocol sao cho không còn «fatalError», và «openDesk» chỉ nhận người biết đón khách.`,
    'Mỗi việc một protocol. Kiểu nào làm được nhiều việc thì ghi nhiều protocol, cách nhau bằng dấu phẩy.', `
Trước đây, đưa người dọn phòng ra quầy là lỗi lúc chạy. Bây giờ đó là lỗi lúc build, vì «Cleaner» không phải «CheckingIn». Protocol nhỏ hơn đã biến một lỗi khách gặp thành một lỗi bạn gặp.`,
    swift({ title: 'Đề bài', crash: 'Không biết đón khách' })`
protocol HotelStaff {
    func checkIn(_ guest: String)
    func clean(_ room: String)
}
struct Cleaner: HotelStaff {
    func clean(_ room: String) { print("Dọn phòng", room) }
    func checkIn(_ guest: String) {
        fatalError("Không biết đón khách")
    }
}
struct Receptionist: HotelStaff {
    func checkIn(_ guest: String) { print("Đón", guest) }
    func clean(_ room: String) {
        fatalError("Không biết dọn")
    }
}
func openDesk(_ staff: any HotelStaff) {
    staff.checkIn("Lan")
}
openDesk(Cleaner())`,
    swift({ title: 'Lời giải', run: 'Đón Lan\nDọn phòng 201' })`
protocol CheckingIn { func checkIn(_ guest: String) }
protocol Cleaning { func clean(_ room: String) }

struct Cleaner: Cleaning {
    func clean(_ room: String) { print("Dọn phòng", room) }
}
struct Receptionist: CheckingIn {
    func checkIn(_ guest: String) { print("Đón", guest) }
}
func openDesk(_ staff: any CheckingIn) {
    staff.checkIn("Lan")
}

openDesk(Receptionist())
// openDesk(Cleaner())  không build được nữa
Cleaner().clean("201")`),
  ex('Tách hoá đơn theo người xin sửa', [HARD, 0], `
«Receipt» đang chiều ba nhóm người là kế toán (công thức), marketing (lời văn) và đội kỹ thuật (nơi lưu). Bạn tách thành ba phần, sao cho mỗi nhóm xin sửa thì chỉ mở một phần. Dòng «LƯU:» phải y như cũ. Bạn in thêm một dòng «true» để thấy phần tính tiền kiểm riêng được.`,
    'Phần tính tiền trả về một con số. Phần lời văn nhận con số đó và trả về chuỗi. Phần lưu nhận chuỗi.', `
Dữ liệu đi một chiều, từ số tiền sang lời văn rồi tới nơi lưu, và mỗi phần không biết phần sau dùng kết quả của mình làm gì. Nhờ vậy phần tính tiền test được bằng một phép so sánh, không cần đọc chữ in ra.`,
    swift({ title: 'Đề bài', run: 'LƯU: Bạn ở 7 đêm, hết 5.040.000đ' })`
struct Receipt {
    let nightly: Int, nights: Int
    func save() {
        var total = nightly * nights
        if nights >= 7 { total = total * 90 / 100 }
        let text = "Bạn ở \(nights) đêm, hết \(vnd(total))"
        print("LƯU:", text)
    }
}
Receipt(nightly: 800_000, nights: 7).save()`,
    swift({ title: 'Lời giải', run: 'true\nLƯU: Bạn ở 7 đêm, hết 5.040.000đ' })`
struct Stay { let nightly: Int, nights: Int }

struct Pricing {  // kế toán
    func total(_ s: Stay) -> Int {
        let full = s.nightly * s.nights
        return s.nights >= 7 ? full * 90 / 100 : full
    }
}
struct ReceiptText {  // marketing
    func text(_ s: Stay, total: Int) -> String {
        "Bạn ở \(s.nights) đêm, hết \(vnd(total))"
    }
}
struct ReceiptStore {  // đội kỹ thuật
    func save(_ text: String) { print("LƯU:", text) }
}

let stay = Stay(nightly: 800_000, nights: 7)
let total = Pricing().total(stay)
print(total == 5_040_000)  // test chỉ cần một phép so
ReceiptStore().save(ReceiptText().text(stay, total: total))`)],
'solid-ld': [
  ex('Sửa nguồn phòng đối tác', [EASY, 0], `
«cheapest» đang chọn sai vì «PartnerStore» trả danh sách chưa xếp. Bạn sửa đúng nơi cần sửa, mà không đụng vào «cheapest».`,
    'Protocol đã ghi danh sách phải xếp từ thấp tới cao. Ai đang không giữ điều đó?', `
Sửa «cheapest» thành «min()» thì dòng này cũng đúng, nhưng mọi nơi khác đang tin vào thứ tự vẫn sai. Kiểu nào không giữ điều protocol đã ghi thì sửa kiểu đó.`,
    swift({ title: 'Đề bài', run: '900000' })`
protocol RoomStore {
    /// Trả giá các phòng còn trống, xếp từ thấp tới cao.
    func available() -> [Int]
}
struct PartnerStore: RoomStore {
    let raw = [900_000, 450_000, 1_200_000]
    func available() -> [Int] { raw }
}
func cheapest(in store: any RoomStore) -> Int {
    store.available().first ?? 0
}
print(cheapest(in: PartnerStore()))`,
    swift({ title: 'Lời giải', run: '450000' })`
protocol RoomStore {
    /// Trả giá các phòng còn trống, xếp từ thấp tới cao.
    func available() -> [Int]
}
struct PartnerStore: RoomStore {
    let raw = [900_000, 450_000, 1_200_000]
    func available() -> [Int] { raw.sorted() }
}
func cheapest(in store: any RoomStore) -> Int {
    store.available().first ?? 0
}
print(cheapest(in: PartnerStore()))`),
  ex('Một bộ test cho mọi nguồn phòng', [MID, 1], `
App có hai nguồn phòng và sắp có nguồn thứ ba. Bộ test hiện tại chỉ kiểm «HotelStore». Bạn sửa để cùng một hàm test chạy cho **cả hai nguồn**, và kiểm rằng danh sách luôn xếp từ thấp tới cao. Test phải chỉ ra nguồn nào sai.`,
    'Đưa danh sách nguồn vào «arguments» với kiểu «[any RoomStore]», và so danh sách với chính nó sau khi «sorted()».', `
Test hỏng, và đó là điều ta muốn, vì «PartnerStore» đang sai thật. Khi có nguồn thứ ba, bạn chỉ thêm một phần tử vào mảng là nó được kiểm y như hai nguồn kia.`,
    swift({ title: 'Đề bài', run: '✔ Test "Danh sách xếp từ thấp tới cao" passed.\n✔ Test run with 1 test in 0 suites passed.' })`
import Testing

protocol RoomStore: Sendable {
    func available() -> [Int]
}
struct HotelStore: RoomStore {
    func available() -> [Int] { [500_000, 800_000] }
}
struct PartnerStore: RoomStore {
    func available() -> [Int] { [900_000, 450_000] }
}

@Test("Danh sách xếp từ thấp tới cao")
func sorted() {
    let prices = HotelStore().available()
    #expect(prices == prices.sorted())
}`,
    swift({ title: 'Lời giải', run: /✘/, want: '✘ Test "Danh sách xếp từ thấp tới cao" recorded an issue with 1 argument store → PartnerStore()' })`
import Testing

protocol RoomStore: Sendable {
    func available() -> [Int]
}
struct HotelStore: RoomStore {
    func available() -> [Int] { [500_000, 800_000] }
}
struct PartnerStore: RoomStore {
    func available() -> [Int] { [900_000, 450_000] }
}

@Test("Danh sách xếp từ thấp tới cao",
      arguments: [HotelStore(), PartnerStore()] as [any RoomStore])
func sorted(store: any RoomStore) {
    let prices = store.available()
    #expect(prices == prices.sorted())
}`),
  ex('Đảo chiều phụ thuộc của phần nhắc lịch', [HARD, 2], `
«Reminder» giữ một luật là nhắc khách khi còn đúng 1 ngày. Nhưng nó gọi thẳng «PushServer», nên không test được luật nếu không gửi thật. Bạn đặt một protocol ở phía luật, cho «PushServer» làm theo, rồi viết một bản giả ghi lại những người đã được nhắc.`,
    'Đặt tên protocol theo việc mà luật cần, như «Notifying», với một hàm «notify(_ guest:)».', `
Luật giờ không còn chữ nào về server. Bản giả cho phép so thẳng danh sách người được nhắc, nên bạn kiểm được cả trường hợp **không** gửi, điều rất khó thấy khi chỉ nhìn chữ in ra.`,
    swift({ title: 'Đề bài', run: 'PUSH tới Lan' })`
struct PushServer {
    func send(to guest: String) { print("PUSH tới", guest) }
}
struct Reminder {
    func run(_ stays: [(guest: String, daysLeft: Int)]) {
        for stay in stays where stay.daysLeft == 1 {
            PushServer().send(to: stay.guest)
        }
    }
}
Reminder().run([("Lan", 1), ("Minh", 5)])`,
    swift({ title: 'Lời giải', run: 'PUSH tới Lan\n["Lan"]' })`
// phía luật
protocol Notifying { func notify(_ guest: String) }
struct Reminder {
    let notifier: any Notifying
    func run(_ stays: [(guest: String, daysLeft: Int)]) {
        for stay in stays where stay.daysLeft == 1 {
            notifier.notify(stay.guest)
        }
    }
}
// phía chi tiết
struct PushServer: Notifying {
    func notify(_ guest: String) {
        print("PUSH tới", guest)
    }
}
// bản giả trong test
final class SpyNotifier: Notifying {
    var notified: [String] = []
    func notify(_ guest: String) { notified.append(guest) }
}

let stays = [("Lan", 1), ("Minh", 5)]
Reminder(notifier: PushServer()).run(stays)
let spy = SpyNotifier()
Reminder(notifier: spy).run(stays)
print(spy.notified)`)],
'ghep-thay-ke-thua': [
  ex('Nhãn riêng bị bỏ qua', [EASY, 2], `
Hoá đơn in “Dịch vụ” cho mọi dòng, dù «Spa» đã viết nhãn riêng. Bạn sửa để «Spa» hiện đúng nhãn của nó, còn «Parking» vẫn dùng nhãn mặc định.`,
    'Swift chỉ tìm bản riêng lúc chạy nếu protocol có nhắc tới tên đó.', `
Một dòng thêm vào protocol là đủ. Khi đọc code của người khác, thấy extension có hàm mà protocol không nhắc tới thì bạn nên dừng lại xem có kiểu nào đang tự viết bản riêng không.`,
    swift({ title: 'Đề bài', run: 'Dịch vụ 450.000đ\nDịch vụ 50.000đ' })`
protocol Extra {
    var price: Int { get }
}
extension Extra {
    var label: String { "Dịch vụ" }
}
struct Spa: Extra {
    let price = 450_000
    var label: String { "Spa" }
}
struct Parking: Extra { let price = 50_000 }

let extras: [any Extra] = [Spa(), Parking()]
for extra in extras { print(extra.label, vnd(extra.price)) }`,
    swift({ title: 'Lời giải', run: 'Spa 450.000đ\nDịch vụ 50.000đ' })`
protocol Extra {
    var price: Int { get }
    var label: String { get }
}
extension Extra {
    var label: String { "Dịch vụ" }
}
struct Spa: Extra {
    let price = 450_000
    var label: String { "Spa" }
}
struct Parking: Extra { let price = 50_000 }

let extras: [any Extra] = [Spa(), Parking()]
for extra in extras { print(extra.label, vnd(extra.price)) }`),
  ex('Đổi cây kế thừa thành ghép', [MID, 1], `
Ba class này mới có hai dịch vụ mà đã thừa một class chỉ để ghép đôi. Khách sạn sắp thêm spa. Bạn viết lại bằng cách ghép, giữ nguyên tổng tiền của phòng có cả ăn sáng và đón sân bay, rồi in thêm tổng khi có cả spa giá 450.000đ.`,
    'Mỗi dịch vụ một struct có «price». Phòng giữ mảng «[any Extra]» và cộng lại.', `
Thêm spa chỉ mất một struct. Với cây kế thừa cũ, thêm spa thì số tổ hợp tăng từ bốn lên tám, mà mỗi tổ hợp cần một class.`,
    swift({ title: 'Đề bài', run: '1.220.000đ' })`
class Room {
    init() {}
    func total() -> Int { 800_000 }
}
class RoomBreakfast: Room {
    override func total() -> Int { super.total() + 120_000 }
}
final class RoomBreakfastPickup: RoomBreakfast {
    override func total() -> Int { super.total() + 300_000 }
}
print(vnd(RoomBreakfastPickup().total()))`,
    swift({ title: 'Lời giải', run: '1.220.000đ\n1.670.000đ' })`
protocol Extra { var price: Int { get } }
struct Breakfast: Extra { let price = 120_000 }
struct Pickup: Extra { let price = 300_000 }
struct Spa: Extra { let price = 450_000 }

struct RoomStay {
    let nightly: Int
    var extras: [any Extra] = []
    var total: Int {
        extras.reduce(nightly) { $0 + $1.price }
    }
}
var stay = RoomStay(nightly: 800_000,
                    extras: [Breakfast(), Pickup()])
print(vnd(stay.total))
stay.extras.append(Spa())
print(vnd(stay.total))`),
  ex('Đếm đúng dù class cha viết kiểu gì', [HARD, 1], `
«CountingBill» đếm sai vì class cha gọi ngược vào hàm đã ghi đè. Bạn viết lại bằng cách **giữ** một «Bill» bên trong thay vì kế thừa nó, sao cho bộ đếm luôn đúng, kể cả khi mai này «Bill» đổi cách viết bên trong. Không được sửa «Bill».`,
    'Kiểu mới có một thuộc tính «bill», tự đếm rồi chuyển việc cho nó. «Bill» không biết kiểu mới tồn tại.', `
«Bill» gọi «add» của chính nó, vì không còn ai ghi đè. Bộ đếm chỉ phụ thuộc vào những gì «CountedBill» tự làm.

Kiểu bọc cũng là class. Nếu nó là struct thì chép ra hai bản là cả hai giữ chung một «Bill», mà mỗi bản lại đếm riêng.

Cách bọc này gần giống Decorator ở chương 12. Decorator còn làm theo cùng protocol với object bên trong, nên nơi gọi không biết là đã có lớp bọc.`,
    swift({ title: 'Đề bài', run: '2 dòng, đếm được 4' })`
class Bill {
    private(set) var lines: [Int] = []
    init() {}
    func add(_ amount: Int) { lines.append(amount) }
    func addAll(_ amounts: [Int]) {
        for amount in amounts { add(amount) }
    }
}
final class CountingBill: Bill {
    private(set) var count = 0
    override func add(_ amount: Int) {
        count += 1
        super.add(amount)
    }
    override func addAll(_ amounts: [Int]) {
        count += amounts.count
        super.addAll(amounts)
    }
}
let bill = CountingBill()
bill.addAll([800_000, 120_000])
print("\(bill.lines.count) dòng, đếm được \(bill.count)")`,
    swift({ title: 'Lời giải', run: '2 dòng, đếm được 2' })`
class Bill {
    private(set) var lines: [Int] = []
    init() {}
    func add(_ amount: Int) { lines.append(amount) }
    func addAll(_ amounts: [Int]) {
        for amount in amounts { add(amount) }
    }
}
final class CountedBill {
    private let bill = Bill()
    private(set) var count = 0
    var lines: [Int] { bill.lines }

    func add(_ amount: Int) {
        count += 1
        bill.add(amount)
    }
    func addAll(_ amounts: [Int]) {
        count += amounts.count
        bill.addAll(amounts)
    }
}
let bill = CountedBill()
bill.addAll([800_000, 120_000])
print("\(bill.lines.count) dòng, đếm được \(bill.count)")`)]
});
