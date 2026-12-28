/* Phần III. Ghép các phần với nhau */
part('Ghép các phần với nhau',
{
  id: 'adapter', name: 'Adapter: bọc thư viện ngoài', sum: 'Đứng giữa app và SDK của hãng khác, để hãng đổi gì thì bạn cũng chỉ sửa một tệp.',
  goals: ['Viết được adapter để cả app không còn biết tên SDK', 'Dịch được số liệu, mã lỗi và callback của SDK sang lời của app', 'Quyết định được SDK nào nên bọc, SDK nào dùng thẳng'],
  mine: 'Tìm trong app mọi dòng «import» tên một SDK không phải của Apple. SDK nào có mặt ở hơn hai tệp thì ghi lại con số đó, vì đấy là số tệp bạn phải mở ra khi hãng đổi API. Chọn SDK có con số lớn nhất và viết thử protocol mà app của bạn thật sự cần từ nó.',
  steps: [
    { t: 'SDK đổi một hàm, ba màn hình cùng hỏng', s: 'SDK đổi hàm', g: 'v', src: ['mf-gateway', 'chay'], d: [`
Hãng thanh toán ra bản 5 và bỏ bản 4 trong ba tháng tới. Bạn cập nhật SDK, rồi build:`, swift({ title: 'Ba màn hình viết từ thời bản 4', bad: "has no member 'pay'" })`
// SDK của hãng, vừa lên bản 5
enum VendorPay {
    static func charge(minorUnits: Int) -> String {
        "đã thu \(vnd(minorUnits / 100))"
    }
}
// ba tệp khác nhau trong app
func payRoom() { print(VendorPay.pay(amount: 800_000)) }
func payBreakfast() {
    print(VendorPay.pay(amount: 120_000))
}
func payPickup() { print(VendorPay.pay(amount: 300_000)) }`, `
Tên hàm đổi thì compiler chỉ ra đủ cả ba nơi. Nhưng bản 5 còn đổi **đơn vị tiền**. Số tiền giờ tính theo đơn vị bằng một phần trăm đồng, nên phải nhân 100. Người vội sẽ chỉ thay tên hàm cho hết lỗi đỏ:`, swift({ title: 'Build xanh, mà thu sai một trăm lần', run: 'đã thu 8.000đ' })`
enum VendorPay {
    static func charge(minorUnits: Int) -> String {
        "đã thu \(vnd(minorUnits / 100))"
    }
}
// phòng 800.000đ
print(VendorPay.charge(minorUnits: 800_000))`, `
Mỗi màn hình gọi thẳng SDK là thêm một nơi phải nhớ quy ước của hãng. Ba nơi thì còn soát được, ba mươi nơi thì sớm muộn cũng sót.

@ Loại lỗi này không làm app dừng. Khách trả tiền xong, thấy chữ “Thành công”, và cuối tháng kế toán mới thấy thiếu tiền.`],
      v: deps('Cập nhật SDK lên bản 5', 'man1=Trả_tiền_phòng man2=Gọi_ăn_sáng man3=Đón_sân_bay / . sdk=VendorPay .', [
        ['Bản 4. Ba màn hình gọi thẳng SDK, và mọi việc vẫn chạy.', 'man1>sdk; man2>sdk; man3>sdk', { kv: [['Nơi biết SDK', '3']] }],
        ['Lên bản 5. Tên hàm đổi, nên cả ba nơi build đỏ.', 'man1!sdk; man2!sdk; man3!sdk', { tag: { sdk: ['bản 5', 'bad'] }, kv: [['Nơi biết SDK', '3'], ['Phải sửa', '3', 1]] }],
        ['Bạn thay tên hàm ở cả ba nơi, nhưng quên nhân 100 ở màn gọi ăn sáng. Build xanh.', 'man1>sdk; man2!sdk; man3>sdk', { hot: 'man2', tag: { man2: ['thu 1.200đ', 'bad'] }, kv: [['Nơi biết SDK', '3'], ['Sai mà không ai báo', '1', 1]] }]]) },
    { t: 'Viết protocol theo nhu cầu của app rồi mới bọc SDK', s: 'Protocol của app trước', g: 'm', src: ['rg-adapter', 'mf-gateway', 'chay'], new: { adapter: 'Kiểu đứng giữa hai bên không khớp nhau, nhận lời gọi theo ý bên này rồi dịch sang cách gọi của bên kia.', gateway: 'Lớp bọc quanh một hệ thống bên ngoài, với giao diện do chính app đặt ra theo nhu cầu của mình.' }, d: [`
Bạn bắt đầu từ phía app, không phải từ phía SDK. App chỉ cần nói một câu là “thu ngần này tiền”, nên protocol cũng chỉ có một hàm. Sau đó mới viết một kiểu làm theo protocol và gọi SDK ở bên trong. Kiểu ấy là **adapter**:`, swift({ title: 'VendorAdapter là nơi duy nhất biết SDK', run: 'đã thu 800.000đ' })`
protocol Payment {  // lời của app
    func pay(_ amount: Int) -> String
}

struct VendorAdapter: Payment {  // dịch sang lời của hãng
    func pay(_ amount: Int) -> String {
        VendorPay.charge(minorUnits: amount * 100)
    }
}

struct PayButton {  // màn hình chỉ biết Payment
    let payment: any Payment
    func tap(_ amount: Int) { print(payment.pay(amount)) }
}

enum VendorPay {  // SDK, không sửa được
    static func charge(minorUnits: Int) -> String {
        "đã thu \(vnd(minorUnits / 100))"
    }
}
PayButton(payment: VendorAdapter()).tap(800_000)`, `
Phép nhân 100 nay chỉ được viết đúng một lần. Lần sau hãng đổi tiếp, bạn mở một tệp. Test cũng có lợi, vì màn hình nhận được một «FakePayment» không trừ tiền ai.

Martin Fowler gọi lớp bọc như thế là **gateway** khi bạn tự đặt ra giao diện theo nhu cầu của mình. Ông cũng nói nhiều người vẫn gọi nó là adapter, và khoá này theo cách gọi phổ biến đó.

~ Khách nước ngoài mang bộ sạc có phích cắm lạ. Khách sạn không đục tường thay ổ điện, khách cũng không cắt dây sạc. Lễ tân đưa ra một cục chuyển, một đầu vừa ổ trong phòng, đầu kia vừa phích của khách.`],
      v: deps('Ai còn biết tên SDK?', 'man=PayButton o=Payment that=VendorAdapter / test=Test gia=FakePayment sdk=VendorPay', {
        'App chạy thật': [['Màn hình chỉ biết protocol «Payment». Trong protocol không có chữ nào của hãng.', 'man>o gọi', { dim: 'test gia sdk that' }],
          ['Adapter làm theo protocol đó, và là kiểu duy nhất gọi tới SDK.', 'man>o gọi; that~o; that>sdk', { hot: 'that', dim: 'test gia', kv: [['Nơi biết SDK', '1', 1]] }],
          ['Hãng đổi tên hàm và đổi đơn vị. Chỉ adapter phải sửa, màn hình không hay biết.', 'man>o; that~o; that!sdk', { hot: 'that', dim: 'test gia', name: { sdk: 'VendorPay 5' }, tag: { that: ['sửa ở đây', 'bad'] }, kv: [['Nơi phải sửa', '1', 1]] }]],
        'Lúc test': [['Test đưa vào một bản giả cũng làm theo «Payment». SDK không được gọi tới, nên không ai mất tiền.', 'test>man; man>o gọi; gia~o', { hot: 'gia', dim: 'that sdk', kv: [['Tiền bị trừ', '0đ', 1]] }]] }) },
    { t: 'Dịch cả mã lỗi và callback, không chỉ tên hàm', s: 'Dịch lỗi và callback', g: 'm', src: ['se-0300', 'chay'], new: { callback: 'Closure bạn đưa cho một hàm, để hàm đó gọi lại khi việc đã xong.', continuation: 'Vật giữ chỗ cho một hàm «async» đang đợi, gọi «resume» trên nó thì hàm chạy tiếp.' }, d: [`
SDK thật hiếm khi trả kết quả ngay. Nó báo về bằng **callback**, kèm những mã số như 51 hay 24. Để nguyên như vậy thì màn hình lại phải học quy ước của hãng, chỉ khác là học ở phần kết quả. Adapter dịch nốt cả hai:`, swift({ title: 'Mã 51 thành notEnoughMoney, callback thành async', run: 'TX-9\nnotEnoughMoney' })`
struct VendorPay: Sendable {  // SDK, không sửa được
    func charge(minorUnits: Int,
                done: @Sendable (String?, Int) -> Void) {
        if minorUnits > 100_000_000 { done(nil, 51) }
        else { done("TX-9", 0) }
    }
}
enum PayError: Error {
    case notEnoughMoney, cancelled, other(Int)
}

struct VendorAdapter {
    let sdk = VendorPay()

    func pay(_ amount: Int) async throws -> String {
        try await withCheckedThrowingContinuation { next in
            sdk.charge(minorUnits: amount * 100) { id, code in
                if let id { return next.resume(returning: id) }
                switch code {
                case 51:
                    next.resume(throwing: PayError.notEnoughMoney)
                case 24:
                    next.resume(throwing: PayError.cancelled)
                default:
                    next.resume(throwing: PayError.other(code))
                }
            }
        }
    }
}
print(try await VendorAdapter().pay(800_000))
do { _ = try await VendorAdapter().pay(2_000_000) }
catch { print(error) }`, `
«next» ở đây là một **continuation**. Hàm «pay» dừng lại đợi, tới khi callback gọi «next.resume» thì chạy tiếp với kết quả hoặc với lỗi. Chữ «@Sendable» trước closure báo rằng SDK có thể gọi nó từ một thread khác.

! Phải gọi «resume» **đúng một lần** trên mọi nhánh. Quên một nhánh thì nút Trả tiền quay mãi, còn gọi hai lần thì app dừng.

<p>Khoá Concurrency có một bước riêng về cách bọc callback như thế này, ở ${over('swift-concurrency', 'continuation-2', 'chương 14')}.</p>

@ Không dịch lỗi thì khách nhận hộp thoại “Lỗi 51”. Dịch rồi thì app nói được “Thẻ không đủ tiền” và mở sẵn màn chọn thẻ khác.`],
      v: seq('Một lần trả tiền đi qua adapter', 'man=Màn_hình boc=VendorAdapter sdk=VendorPay', {
        'Trả được': [['0>1 ask pay(800.000)', 'Màn hình nói theo lời của app, là số tiền tính bằng đồng.'], ['1>2 data 80.000.000', 'Adapter nhân 100 rồi gọi hàm của hãng.'], ['2>1 ans TX-9, mã 0', 'SDK gọi callback. Mã 0 nghĩa là xong.'], ['1>0 ans "TX-9"', 'Adapter gọi «resume(returning:)», và màn hình nhận về mã giao dịch.']],
        'Thẻ hết tiền': [['0>1 ask pay(2.000.000)', 'Khách trả tiền suite bằng một thẻ gần hết hạn mức.'], ['1>2 data 200.000.000', 'Vẫn phép nhân đó, vẫn hàm đó.'], ['2>1 bad nil, mã 51', 'SDK chỉ trả về con số 51.'], ['1>0 bad notEnoughMoney', 'Adapter đổi 51 thành một «case» có tên. Màn hình «switch» theo nó và mở màn chọn thẻ.']],
        'Quên một nhánh': [['0>1 ask pay(800.000)', 'Khách bấm trả tiền, rồi bấm Huỷ trong màn hình của hãng.'], ['1>2 data 80.000.000', 'SDK mở màn hình nhập thẻ.'], ['2>1 bad nil, mã 24', 'Khách huỷ, SDK báo mã 24.'], ['1 bad quên resume', 'Adapter không xử lý mã 24 nên không gọi «resume». Màn hình đợi mãi, nút cứ quay.']] }) },
    { t: 'Extension cũng làm được adapter', s: 'Dùng extension', g: 'c', src: ['sb-extension', 'sb-protocol', 'se-0364', 'chay'], d: [`
Có khi hai bên đã gần khớp nhau, chỉ khác tên gọi. SDK bản đồ vẽ được mọi kiểu có «title» và «at», còn «Hotel» của app có «name» với hai số toạ độ. Khi đó một «extension» là đủ, không cần thêm kiểu mới:`, swift({ title: 'Hotel cắm thẳng được vào SDK bản đồ', run: '📍 Hải Âu (16.06, 108.22)' })`
// SDK bản đồ
protocol MapPin {
    var title: String { get }
    var at: (Double, Double) { get }
}
func draw(_ pin: any MapPin) {
    print("📍 \(pin.title) \(pin.at)")
}

// kiểu của app
struct Hotel { let name: String, lat: Double, long: Double }

extension Hotel: MapPin {  // extension làm adapter
    var title: String { name }
    var at: (Double, Double) { (lat, long) }
}
draw(Hotel(name: "Hải Âu", lat: 16.06, long: 108.22))`, `
Swift cho bạn thêm protocol vào cả những kiểu mà bạn không có mã nguồn. Nhờ vậy mà nhiều adapter trong sách chỉ còn là vài dòng «extension». Chọn cách nào thì tuỳ kiểu và protocol đó **là của ai**:

- Một trong hai là của app thì viết «extension» được. Riêng kiểu của SDK mà bạn phải giữ thêm dữ liệu cho nó, như mã cửa hàng, thì vẫn cần một struct bọc ngoài.
- Cả hai đều là của người khác thì hãy bọc bằng một struct riêng.

! Trường hợp sau, Swift 6 cảnh báo ngay. Hôm nay bạn viết «extension Date: Identifiable», mai kia Apple tự thêm đúng cái đó thì có hai bản cùng tồn tại, và không ai chắc bản nào được dùng. Thêm chữ «@retroactive» chỉ tắt cảnh báo, chứ chuyện kia vẫn có thể xảy ra.`],
      v: mix_('Viết extension được không?', [['Kiểu dữ liệu', ['của app', 'của SDK'], 0], ['Protocol', ['của app', 'của SDK'], 1]], (t, p) => {
        const both = t && p, ex_ = [['Hotel: RoomLike', 'Hotel: MapPin'], ['VendorPay: Payment', 'Date: Identifiable']][t][p];
        return { defs: [['extension', ex_, both ? C.peach : C.sage, 1], ['Lúc build', both ? 'cảnh báo' : 'xanh', both ? C.red : C.sage]],
          n: ['Cả hai của app thì viết đâu cũng được.', 'Đây là đoạn code ở trên. Kiểu của bạn học nói lời của SDK.', 'SDK được dạy nói lời của app. Hợp khi SDK chỉ khác tên hàm, và không phải giữ thêm dữ liệu gì.', 'Cả hai của người khác. Compiler cảnh báo, vì chủ của chúng có thể thêm đúng phần này ở bản sau. Bạn nên bọc bằng một struct của mình.'][t * 2 + p] };
      }) },
    { t: 'Chuyển sang hãng khác bằng một tệp mới', s: 'Đổi sang hãng khác', g: 'm', src: ['rg-adapter', 'ploeh', 'chay'], d: [`
Phí của hãng cũ tăng, và sếp muốn thử một hãng khác với một phần khách. SDK mới có hàm khác hẳn, nhưng app không phải biết điều đó:`, swift({ title: 'Hai hãng, cùng một protocol', run: 'QuickPay nhận đơn 800000 VND\nQP-1' })`
protocol Payment {
    func pay(_ amount: Int) throws -> String
}
enum PayError: Error { case refused }

// SDK thứ hai: nhận từ điển, trả về Bool
struct QuickPay {
    func submit(_ order: [String: String]) -> Bool {
        print("QuickPay nhận đơn",
              order["amount"]!, order["cur"]!)
        return true
    }
}
struct QuickPayAdapter: Payment {
    func pay(_ amount: Int) throws -> String {
        let order = ["amount": String(amount), "cur": "VND"]
        guard QuickPay().submit(order)
        else { throw PayError.refused }
        return "QP-1"
    }
}

// dòng duy nhất đổi
let payment: any Payment = QuickPayAdapter()
print(try payment.pay(800_000))`, `
Dòng gần cuối thường nằm ở composition root mà bạn đã gặp ở chương 6. Muốn thử với một phần khách thì nơi đó chọn adapter theo một điều kiện, còn các màn hình vẫn đứng yên.

Bạn viết một bộ test chung cho «Payment» như ở chương 4, rồi chạy nó với từng adapter trong môi trường thử của hãng. Hãng mới mà làm khác điều protocol yêu cầu thì lộ ra trước khi tới tay khách.`],
      v: ripple('Hãng thanh toán thay đổi thì sửa mấy tệp?', ['Đổi tên hàm', 'Thêm mã lỗi mới', 'Chuyển sang hãng khác'], {
        'Gọi thẳng SDK': ['Trả_phòng Ăn_sáng Sân_bay Hoàn_tiền', ['0 1 2 3', '0 1 2 3', '0 1 2 3'], ['Nơi nào gọi SDK thì nơi đó sửa.', 'Bốn màn hình đều «switch» theo mã số của hãng, nên cả bốn phải thêm một nhánh.', 'Viết lại cả bốn, từ tên hàm tới cách đọc kết quả, rồi test lại từ đầu.']],
        'Qua adapter': ['Trả_phòng Ăn_sáng Sân_bay Hoàn_tiền Adapter Adapter_mới', ['4', '4', '+5'], ['Sửa bên trong adapter. Protocol giữ nguyên nên các màn hình đứng yên.', 'Dịch mã mới sang một lỗi đã có tên, hoặc thêm một «case» nếu app cần xử lý riêng.', 'Viết một tệp mới, rồi đổi một dòng ở composition root. Hãng cũ vẫn còn đó phòng khi phải quay lại.']] }) },
    { t: 'SDK nào nên bọc, SDK nào dùng thẳng', s: 'Có nên bọc không', g: 't', src: ['mf-gateway', 'rg-adapter', 'yagni'], d: [`
Bọc cũng tốn công. Bạn viết thêm một protocol, một kiểu, và người đọc phải nhảy qua một tệp nữa. Công đó đáng bỏ ra khi bài test cần điều khiển được SDK, hoặc khi nó đi khắp app và có thể bị thay.

Một adapter chỉ có ích khi nó **che kín**. Bạn nhìn vào protocol và tìm xem còn sót kiểu nào của SDK không:

${grid('Protocol viết thế này|Che kín chưa', [
  ['«pay(_ amount: Int) -> Receipt»', 'Rồi, vì «Receipt» do app đặt ra'],
  ['«pay(_ amount: Int) -> VendorReceipt»', 'Chưa, nơi nào dùng kết quả cũng biết tới hãng'],
  ['«pay(_ order: VendorOrder)»', 'Chưa, nơi nào gọi cũng phải «import» SDK'],
  ['Ném ra «VendorError»', 'Chưa, màn hình phải học bảng mã lỗi của hãng']], 'Bốn cách viết protocol và cách nào che được SDK')}

# Phần chỉ tính toán hay vẽ của Apple, như «JSONDecoder», «URLComponents» hay các View, thì bạn gọi thẳng. Phần chạm ra ngoài app như mạng, Keychain hay vị trí thì xét như ở chương 7, bài test cần điều khiển được nó thì bạn đặt nó sau một protocol.`],
      v: ['decide', { title: 'Có nên viết adapter cho SDK này không?', nodes: {
        start: { q: 'Bài test có cần chạy mà không đụng tới SDK thật không, như khi nó trừ tiền, gọi mạng hay đọc vị trí?', y: 'boc', n: 'hang' },
        hang: { q: 'SDK này của hãng ngoài, có thể bị đổi hoặc bị thay không?', y: 'noi', n: 'thang' },
        noi: { q: 'Nó được gọi ở hơn một tệp, hoặc sắp như vậy không?', y: 'boc', n: 'mot' },
        boc: { r: 'Viết protocol của app, rồi một adapter', d: 'Không để kiểu nào của SDK lọt ra ngoài adapter, kể cả mã lỗi và kiểu trả về.' },
        mot: { r: 'Dùng thẳng, giữ trong đúng một tệp', d: 'Tệp thứ hai cần tới nó là lúc viết adapter.' },
        thang: { r: 'Dùng thẳng', d: '«JSONDecoder», các View của SwiftUI hay một package của chính đội bạn thì gọi thẳng cho gọn.' } } }] }
  ],
  quiz: [
    { q: 'SDK bản đồ được gọi ở mười hai tệp. Hãng báo ba tháng nữa sẽ ngừng bản đang dùng. Bạn làm gì trước?', a: ['Sửa lần lượt từng tệp theo tài liệu mới', 'Gom mười hai nơi về sau một protocol', 'Đợi gần hết hạn rồi sửa một thể'], c: 1, g: 0, at: 2, w: 'Khi mọi nơi đã đi qua protocol, việc lên bản mới chỉ còn nằm trong một adapter. Sửa từng tệp thì lần đổi sau bạn lại mở đủ mười hai tệp.' },
    { q: 'Khách bấm Huỷ trong màn hình của SDK, và nút Trả tiền của app quay mãi. Bạn tìm lỗi ở đâu trước?', a: ['Nhánh huỷ trong adapter', 'Tốc độ mạng của khách', 'Server của hãng trả lời chậm'], c: 0, g: 1, at: 3, w: 'Hàm «async» chỉ chạy tiếp khi continuation được «resume». Nhánh huỷ mà quên gọi thì nó đợi mãi, dù mạng nhanh hay chậm.' },
    { q: 'Protocol của app có hàm «pay(_:) throws -> VendorReceipt». Khi đổi sang hãng khác thì sao?', a: ['Chỉ phải viết thêm một adapter', 'Nơi nào dùng kết quả cũng phải sửa', 'Build xanh nhưng app dừng khi chạy'], c: 1, g: 0, at: 6, w: '«VendorReceipt» là kiểu của hãng, và nó đã lọt ra ngoài qua protocol. Bạn đổi nó thành một kiểu do app đặt ra, rồi để adapter chuyển đổi.' },
    { q: 'Dự án dùng một thư viện tải ảnh ở bốn mươi màn hình. Đồng nghiệp hỏi có đáng bọc lại không. Bạn trả lời thế nào?', g: 2, at: 6, own: 'Nên bọc, vì thư viện này của bên ngoài và đang có mặt ở bốn mươi nơi. Tôi viết một view riêng như «RoomImage» nhận vào URL, bên trong mới gọi thư viện, và không để kiểu nào của nó lọt ra. Bốn mươi màn chuyển dần sang view đó, lần sau đổi thư viện chỉ sửa một tệp. Còn nếu nó chỉ được dùng ở một màn thì tôi để nguyên.' },
    { q: 'App có «FakePayment» ghi lại số tiền mỗi lần được gọi, rồi bài test đọc lại con số đó. Đây là loại bản giả nào?', old: 'dependency-injection', at: 3, a: ['Dummy', 'Spy', 'Mock'], c: 1, w: 'Spy ghi lại những lần được gọi để bài test đọc sau. Mock thì được dặn trước sẽ bị gọi thế nào, và tự báo hỏng khi khác lời dặn.' }
  ]
},
{
  id: 'facade', name: 'Facade: giấu API rườm rà', sum: 'Gom những lời gọi dài dòng và phải đúng thứ tự vào vài hàm ngắn, như cất mã đăng nhập vào Keychain.',
  goals: ['Viết được facade che một API nhiều bước bằng vài hàm ngắn', 'Phân biệt được Facade với Adapter trong code có sẵn', 'Nhận ra facade đã phình to và tách nó theo nơi dùng'],
  mine: 'Tìm trong app một chuỗi từ ba lời gọi trở lên luôn đi cùng nhau, như bật vòng xoay, gọi API, rồi tắt vòng xoay. Đếm xem chuỗi ấy được chép ở mấy nơi, và có nơi nào thiếu một bước không. Chuỗi bị chép nhiều nhất là ứng viên đầu tiên cho một facade.',
  steps: [
    { t: 'Cất một mã đăng nhập mất hai mươi dòng', s: 'Hai mươi dòng', g: 'v', src: ['ap-keychain', 'ap-dup'], new: { Keychain: 'Nơi iOS cất những dữ liệu cần giữ kín của app, như mật khẩu và mã đăng nhập, và mã hoá sẵn cho bạn.' }, d: [`
Mã đăng nhập phải cất ở **Keychain**, vì nơi đó được mã hoá. API của nó thì ra đời từ lâu, nhận vào một từ điển toàn những khoá dài, và trả về một con số:`, swift({ title: 'Chỉ để cất một chuỗi', lib: 1 })`
import Foundation
import Security

func keep(token: String) throws {
    let item: [String: Any] = [
        kSecClass as String: kSecClassGenericPassword,
        kSecAttrService as String: "com.example.hotel",
        kSecAttrAccount as String: "token"
    ]
    let data = Data(token.utf8)
    var add = item
    add[kSecValueData as String] = data
    var status = SecItemAdd(add as CFDictionary, nil)

    // đã có thì phải sửa
    if status == errSecDuplicateItem {
        let change = [kSecValueData as String: data]
        status = SecItemUpdate(item as CFDictionary,
                               change as CFDictionary)
    }
    guard status == errSecSuccess
    else { throw NSError(domain: "Keychain", code: Int(status)) }
}`, `
Nhánh ở giữa là nơi hay bị quên nhất. «SecItemAdd» không ghi đè lên mục đã có, nó chỉ trả về «errSecDuplicateItem» rồi thôi. Bạn không đọc con số trả về thì lần đăng nhập thứ hai trông vẫn êm, nhưng Keychain còn nguyên mã cũ.

Màn đăng nhập cần cất, lớp gọi API cần đọc, màn đăng xuất cần xoá. Ba nơi cùng chép đoạn này là ba cơ hội để quên một nhánh.`],
      v: mix_('Khách đăng nhập lần nữa, app giữ mã nào?', [['Trong Keychain', ['chưa có gì', 'đã có mã cũ'], 1], ['Code của bạn', ['chỉ gọi SecItemAdd', 'có thêm nhánh sửa'], 0]], (old, ok) => {
        const bad = old && !ok;
        return { defs: [['SecItemAdd trả về', old ? 'đã có rồi' : 'thành công', old ? C.peach : C.sage], ['Keychain giữ', bad ? 'mã cũ' : 'mã mới', bad ? C.red : C.sage, 1], ['Lần gọi API sau', bad ? 'bị từ chối' : 'chạy đúng', bad ? C.red : C.sage]],
          n: bad ? 'Mã cũ đã hết hạn mà app vẫn gửi nó đi. Khách vừa đăng nhập xong lại bị đẩy ra ngoài, và không dòng code nào báo lỗi.' : old ? 'Thấy «errSecDuplicateItem» thì gọi «SecItemUpdate». Mã mới thay cho mã cũ.' : 'Lần đầu thì cách nào cũng chạy, nên lúc thử trên máy mình bạn khó thấy lỗi này.' };
      }) },
    { t: 'Gom hai mươi dòng vào ba hàm dễ gọi', s: 'Ba hàm dễ gọi', g: 'm', src: ['rg-facade', 'ap-updkey', 'ap-secadd', 'ap-unlocked'], new: { facade: 'Kiểu đưa ra vài hàm dễ gọi và tự lo phần rườm rà của một hay nhiều object nằm phía sau.' }, d: [`
App chỉ cần cất, đọc và xoá. Bạn viết một kiểu có đúng ba hàm đó, rồi để phần rườm rà nằm bên trong. Kiểu ấy là **facade**:`, swift({ title: 'SecretStore, viết một lần cho cả app', lib: 1 })`
import Foundation
import Security

struct SecretStore {
    struct Failure: Error { let status: OSStatus }

    func save(_ value: String, as name: String) throws {
        let data = [kSecValueData as String: Data(value.utf8)]
        var status = SecItemAdd(
            item(name).merging(data) { $1 } as CFDictionary, nil)
        if status == errSecDuplicateItem {
            status = SecItemUpdate(item(name) as CFDictionary,
                                   data as CFDictionary)
        }
        try check(status)
    }
    func read(_ name: String) throws -> String? {
        var query = item(name), found: CFTypeRef?
        query[kSecReturnData as String] = true
        let status = SecItemCopyMatching(
            query as CFDictionary, &found)
        if status == errSecItemNotFound { return nil }
        try check(status)
        guard let data = found as? Data else { return nil }
        return String(decoding: data, as: UTF8.self)
    }
    func remove(_ name: String) throws {
        let status = SecItemDelete(item(name) as CFDictionary)
        if status != errSecItemNotFound { try check(status) }
    }
    private func check(_ status: OSStatus) throws {
        guard status == errSecSuccess
        else { throw Failure(status: status) }
    }
    private func item(_ name: String) -> [String: Any] {
        [kSecClass as String: kSecClassGenericPassword,
         kSecAttrService as String: "com.example.hotel",
         kSecAttrAccount as String: name]
    }
}`, `
Nơi dùng giờ viết «try secrets.save(token, as: "token")», và không còn cách nào quên nhánh “đã có rồi”. Hàm «read» chỉ trả về «nil» khi chưa từng cất. Lỗi khác, như đọc lúc máy đang khoá, thì nó ném ra để app khỏi tưởng nhầm là khách chưa đăng nhập.

@ Apple ghi rõ «SecItemAdd» bắt thread đang gọi phải đợi, nên gọi từ main thread thì màn hình có thể khựng lại. Khi mọi nơi đã đi qua «SecretStore», bạn đổi nó từ «struct» thành «actor» là việc này rời khỏi main thread. Compiler sẽ chỉ ra từng nơi gọi còn thiếu «await».

~ Khách gọi lễ tân đúng một câu là cần thêm giường. Lễ tân tự báo buồng phòng, lấy chăn trong kho, rồi ghi vào hoá đơn. Khách không phải biết khách sạn có mấy bộ phận, và gọi ai trước.`],
      v: lines('Mỗi tệp phải viết bao nhiêu dòng?', [
        ['Mới có màn đăng nhập cần cất mã, nên bạn viết thẳng vào đó.', 'Đăng_nhập 20 coral', [['Nơi phải nhớ quy ước', '1']]],
        ['Lớp gọi API cần đọc mã. Bạn chép lại từ điển và thêm vài dòng để lấy dữ liệu ra.', 'Đăng_nhập 20 coral; Gọi_API 17 coral', [['Nơi phải nhớ quy ước', '2']]],
        ['Màn đăng xuất cần xoá. Gõ sai tên dịch vụ ở đây thì xoá hụt, và lỗi ấy chỉ lộ ra khi người khác đăng nhập trên cùng máy.', 'Đăng_nhập 20 coral; Gọi_API 17 coral; Đăng_xuất 9 coral', [['Nơi phải nhớ quy ước', '3', 1]]],
        ['Gom vào «SecretStore». Tổng số dòng bớt đi một ít, nhưng đáng kể hơn là quy ước của Keychain chỉ còn nằm ở một nơi.', 'Đăng_nhập 1 sage; Gọi_API 1 sage; Đăng_xuất 1 sage; SecretStore 36 lav', [['Nơi phải nhớ quy ước', '1', 1]]]]) },
    { t: 'Gọi nhiều phần đúng thứ tự, hỏng thì dọn lại', s: 'Đúng thứ tự', g: 'c', src: ['rg-facade', 'chay'], d: [`
Facade còn hữu ích hơn khi phía sau là **nhiều object** phải chạy theo thứ tự. Đặt một phòng cần giữ phòng, thu tiền, rồi gửi email. Thu tiền hỏng thì phải nhả phòng ra cho người khác:`, swift({ title: 'BookingDesk giữ thứ tự, và dọn khi hỏng', run: 'giữ phòng 201\nthu 800.000đ\ngửi email cho Lan\ngiữ phòng 301\nnhả phòng 301' })`
struct RoomStock {
    func hold(_ room: String) { print("giữ phòng \(room)") }
    func release(_ room: String) {
        print("nhả phòng \(room)")
    }
}
struct CardGate {
    struct Refused: Error {}
    func charge(_ amount: Int) throws {
        guard amount <= 1_000_000 else { throw Refused() }
        print("thu \(vnd(amount))")
    }
}
struct Mailer {
    func send(to guest: String) {
        print("gửi email cho \(guest)")
    }
}

struct BookingDesk {  // facade
    let stock = RoomStock(), gate = CardGate(), mailer = Mailer()

    func book(_ room: String, for guest: String,
              price: Int) throws {
        stock.hold(room)
        do { try gate.charge(price) }
        catch { stock.release(room); throw error }
        mailer.send(to: guest)
    }
}
try BookingDesk().book("201", for: "Lan", price: 800_000)
try? BookingDesk().book("301", for: "Minh", price: 2_000_000)`, `
Màn hình chỉ gọi «book» và nhận về một trong hai kết quả, xong hoặc lỗi. Ba phần phía sau không hề biết có «BookingDesk», chúng vẫn dùng riêng được như trước.

App cũng có thể bị tắt giữa chừng, và lúc đó nhánh «catch» không chạy. Vì vậy server vẫn phải đặt hạn cho việc giữ phòng, quá vài phút chưa trả tiền thì tự nhả.

! Facade gom lời gọi, nó không nên tự nghĩ thêm luật. Nếu «book» bắt đầu tính giảm giá hay kiểm hạng khách, bạn đưa phần đó về một kiểu riêng rồi để «book» gọi tới. Không thì vài tháng sau nó thành một tệp ôm hết mọi việc.`],
      v: seq('Khách bấm Đặt phòng', 'man=Màn_hình quay=BookingDesk kho=RoomStock pay=CardGate', {
        'Thuận lợi': [['0>1 ask book 201', 'Màn hình chỉ gọi một hàm.'], ['1>2 data giữ phòng', 'Giữ phòng trước, để không ai đặt mất trong lúc khách trả tiền.'], ['1>3 data thu 800.000đ', 'Thẻ qua được.'], ['3>1 ans xong', 'Phòng vẫn được giữ, giờ đã trả tiền.'], ['1>0 ans đã đặt', '«BookingDesk» gửi email rồi báo xong. Màn hình không biết bên trong có mấy bước.']],
        'Thẻ bị từ chối': [['0>1 ask book 301', 'Vẫn một lời gọi như lần trước.'], ['1>2 data giữ phòng', 'Phòng 301 tạm thời không ai đặt được.'], ['1>3 data thu 2.000.000đ', 'Suite đắt hơn hạn mức của thẻ.'], ['3>1 bad từ chối', 'Cổng thanh toán ném lỗi.'], ['1>2 amber nhả phòng', '«BookingDesk» nhả phòng ngay. Quên bước này thì phòng 301 bị khoá mà không ai ở.'], ['1>0 bad báo lỗi', 'Lỗi được chuyển lên cho màn hình báo với khách.']] }) },
    { t: 'Facade khác Adapter ở đâu', s: 'Khác với Adapter', g: 'c', src: ['rg-facade', 'rg-adapter', 'mf-gateway'], d: [`
Cả hai đều đứng trước code của người khác, nên người mới hay gọi lẫn. Bạn phân biệt bằng cách hỏi **vì sao phải có nó**:

${grid('Câu hỏi|Adapter|Facade', [
  ['Vì sao phải có', 'Hai bên không khớp nhau', 'Phía sau quá nhiều việc'],
  ['Giao diện mới từ đâu ra', 'Từ protocol app đã có', 'Do bạn đặt ra cho dễ gọi'],
  ['Thường bọc', 'Một object', 'Cả một nhóm object'],
  ['Bỏ nó đi thì', 'Code không build được', 'Code vẫn chạy, chỉ dài và dễ sai']], 'So sánh Adapter với Facade qua bốn câu hỏi')}

Một kiểu làm cả hai việc cũng bình thường. «SecretStore» vừa đổi con số lỗi thành «Error», vừa gom nhiều lời gọi lại. Khi nói với đồng nghiệp, bạn gọi nó theo lý do chính khiến bạn viết ra nó.`],
      v: ['sorter', { title: 'Adapter hay Facade?', ask: 'Lớp bọc này là gì?', yes: 'Adapter', no: 'Facade', items: [
        { txt: 'Protocol của app nhận số tiền bằng đồng. SDK đòi số tiền nhân 100. Bạn viết một struct đứng giữa.', yes: 1, why: 'Hai bên đều đã có sẵn và không khớp nhau. Struct này chỉ dịch.' },
        { txt: 'Gửi một tấm ảnh cần nén, xin địa chỉ, tải lên rồi báo xong. Bạn viết «PhotoUploader» có đúng một hàm «upload».', yes: 0, why: 'Không có gì lệch nhau cả, chỉ là quá nhiều bước. Bạn gom chúng lại cho dễ gọi.' },
        { txt: 'SDK bản đồ chỉ vẽ kiểu có «title» và «at». Bạn viết «extension» cho «Hotel» để có đủ hai thuộc tính đó.', yes: 1, why: 'Kiểu của app được sửa cho vừa protocol của SDK. Extension cũng là adapter.' },
        { txt: 'Khi khách đăng xuất, app phải xoá mã, dọn cache, huỷ thông báo và về màn đầu. Bạn viết «signOut()» gọi cả bốn phần.', yes: 0, why: 'Bốn phần độc lập, phải chạy đủ. Có một hàm chung thì không nơi nào quên dọn cache.' }] }] },
    { t: 'Một facade cho cả app thì lại thành tệp ôm hết', s: 'Facade phình to', g: 'v', src: ['rg-facade', 'sm-large', 'chay'], d: [`
«BookingDesk» tiện tới mức ai cũng thêm hàm vào nó. Một năm sau nó tên là «HotelManager», có bốn mươi hàm, và màn gọi taxi cũng phải kéo theo cả cổng thanh toán. Bạn tách nó **theo nơi dùng**, không theo số dòng:`, swift({ title: 'Hai facade nhỏ, mỗi màn hình cầm một', run: 'xe tới lúc 9 giờ\nphòng 201 thêm tiền xe\ngiữ phòng 301\nphòng 301 thêm tiền phòng' })`
struct TaxiLine {
    func call(at hour: Int) {
        print("xe tới lúc \(hour) giờ")
    }
}
struct RoomStock {
    func hold(_ room: String) { print("giữ phòng \(room)") }
}
struct RoomBill {
    func add(_ item: String, to room: String) {
        print("phòng \(room) thêm \(item)")
    }
}

struct Concierge {  // cho màn dịch vụ
    let taxi = TaxiLine(), bill = RoomBill()
    func ride(at hour: Int, for room: String) {
        taxi.call(at: hour)
        bill.add("tiền xe", to: room)
    }
}
struct BookingDesk {  // cho màn đặt phòng
    let stock = RoomStock(), bill = RoomBill()
    func book(_ room: String) {
        stock.hold(room)
        bill.add("tiền phòng", to: room)
    }
}

struct ServiceScreen {
    let concierge: Concierge
    func tapRide() { concierge.ride(at: 9, for: "201") }
}
ServiceScreen(concierge: Concierge()).tapRide()
BookingDesk().book("301")`, `
<p>Bạn đã gặp lối tách này ở ${to('solid-soi-5', 'chương 3')}, khi chia một protocol lớn theo nơi dùng. Dấu hiệu cũng giống nhau: màn hình nhận về một object có bốn mươi hàm mà chỉ gọi hai.</p>

Tên gọi cũng nói lên nhiều điều. Những cái tên như «Manager», «Helper» hay «Service» không cho biết kiểu đó lo việc gì, nên ai có hàm lạc lõng cũng gửi vào. «Concierge» thì khác, không ai nghĩ tới chuyện đặt hàm hoàn tiền trong đó.`],
      v: deps('Màn hình nào kéo theo những gì?', 'man1=Đặt_phòng man2=Gọi_xe man3=Tài_khoản / hop1=BookingDesk hop2=HotelManager hop3=Account', {
        'Một facade': [['Ba màn hình cùng giữ «HotelManager», vì nó có mọi hàm.', 'man1>hop2; man2>hop2; man3>hop2', { gone: 'hop1 hop3', kv: [['Màn gọi xe kéo theo', 'cả ba phần']] }],
          ['Bạn sửa phần thanh toán. Cả ba màn hình phải build lại và thử lại, kể cả màn gọi xe.', 'man1!hop2; man2!hop2; man3!hop2', { gone: 'hop1 hop3', tag: { hop2: ['đang sửa', 'bad'] }, kv: [['Màn hình phải thử lại', '3', 1]] }]],
        'Mỗi nơi một facade': [['Mỗi màn hình giữ đúng phần nó cần.', 'man1>hop1; man2>hop2; man3>hop3', { name: { hop2: 'Concierge' }, kv: [['Màn gọi xe kéo theo', 'chỉ phần gọi xe']] }],
          ['Sửa phần thanh toán thì chỉ màn đặt phòng phải thử lại.', 'man1!hop1; man2>hop2; man3>hop3', { name: { hop2: 'Concierge' }, tag: { hop1: ['đang sửa', 'bad'] }, kv: [['Màn hình phải thử lại', '1', 1]] }]] }) },
    { t: 'Lúc nào thì đáng viết một facade', s: 'Lúc nào đáng viết', g: 't', src: ['rg-facade', 'yagni'], d: [`
Facade là pattern rẻ nhất trong phần này, vì bạn không cần protocol hay kiểu nào mới ở phía sau. Dù vậy, một hàm bọc mà không giấu được gì thì chỉ thêm một lần nhảy tệp.

Bạn hỏi ba câu trước khi viết:

- Chuỗi lời gọi này có được chép ở nơi thứ hai chưa?
- Có thứ tự nào mà người mới dễ làm sai không?
- Có nhánh dọn dẹp nào dễ bị quên không?

Một câu “có” là đủ để viết. Facade cũng không khoá cửa sau, nên nơi nào cần quyền sâu hơn vẫn gọi thẳng vào phần phía sau được.

# Hàm chỉ gọi đúng một hàm khác, cùng tham số, cùng kết quả, thì đừng viết. Người đọc phải mở nó ra để biết là nó chẳng làm gì, và lần nào thêm tham số cũng phải sửa hai nơi.`],
      v: ['decide', { title: 'Đoạn code này có cần facade không?', nodes: {
        start: { q: 'Đoạn này có từ hai lời gọi trở lên phải đi cùng nhau không?', y: 'chep', n: 'lech' },
        lech: { q: 'Lời gọi đó có khác đơn vị, khác kiểu hay khác mã lỗi so với app không?', y: 'adapter', n: 'thang' },
        adapter: { r: 'Viết adapter', d: 'Một lời gọi mà hai bên không khớp là việc của chương trước.' },
        thang: { r: 'Gọi thẳng', d: 'Bọc một lời gọi vốn đã gọn thì chỉ thêm một tệp phải mở.' },
        chep: { q: 'Có thứ tự hoặc nhánh dọn dẹp nào mà quên là hỏng không?', y: 'facade', n: 'may' },
        facade: { r: 'Viết facade', d: 'Đặt tên theo nơi dùng, như «BookingDesk», và đừng cho nó thêm luật riêng.' },
        may: { q: 'Đoạn này đã được chép ở nơi thứ hai chưa?', y: 'facade', n: 'cho' },
        cho: { r: 'Để nguyên tại nơi đang dùng', d: 'Khi nơi thứ hai cần tới thì gom lại, lúc đó bạn cũng biết rõ nên đặt hàm thế nào.' } } }] }
  ],
  quiz: [
    { q: 'Thẻ bị từ chối mà phòng vẫn báo “đã có người giữ”. Ba màn hình đang tự gọi giữ phòng, thu tiền và gửi email. Sửa thế nào?', a: ['Thêm lời gọi nhả phòng vào từng màn hình', 'Gom ba bước vào một hàm rồi nhả phòng ở đó', 'Cho server tự nhả mọi phòng lúc nửa đêm'], c: 1, g: 0, at: 3, w: 'Sửa từng màn thì màn thứ tư lại quên. Gom vào một hàm thì nhánh dọn dẹp chỉ viết một lần, và màn hình nào gọi cũng có. Đợi tới nửa đêm thì khách sạn mất cả buổi tối không bán được phòng. Server vẫn nên tự nhả sau vài phút, phòng khi app bị tắt giữa chừng.' },
    { q: 'SDK có đúng một hàm, nhưng nhận ngày kiểu «"20260430"» còn app dùng «Date». Bạn viết một struct đứng giữa. Đó là gì?', a: ['Facade', 'Builder', 'Adapter'], c: 2, g: 1, at: 4, w: 'Phía sau không có gì rườm rà, chỉ là hai bên viết ngày khác nhau. Lớp đứng giữa để dịch là adapter.' },
    { q: '«AppManager» có bốn mươi hàm và màn hình nào cũng giữ nó. Bạn bắt đầu tách từ đâu?', a: ['Chia đều bốn mươi hàm ra bốn tệp', 'Nhóm hàm theo màn hình gọi chúng', 'Đổi tên nó thành «AppService»'], c: 1, g: 2, at: 5, w: 'Chia theo số lượng thì mỗi màn hình lại phải giữ cả bốn phần. Nhóm theo nơi gọi thì mỗi màn chỉ cầm đúng phần của nó, và sửa phần này không ảnh hưởng màn khác.' },
    { q: 'Người phỏng vấn hỏi: “Facade với Adapter khác nhau thế nào? Bạn cho một ví dụ trong app của mình.”', g: 1, at: 4, own: 'Adapter dùng khi hai bên không khớp nhau, ví dụ protocol của app nhận tiền bằng đồng còn SDK đòi nhân 100. Facade dùng khi phía sau quá nhiều bước, ví dụ một hàm «signOut()» xoá mã đăng nhập, dọn cache và huỷ thông báo. Bỏ adapter đi thì code không build, bỏ facade đi thì code vẫn chạy nhưng dài và dễ quên bước.' },
    { q: 'Bạn viết «extension URL: Identifiable», và Swift 6 cảnh báo. Cách nào yên tâm nhất về lâu dài?', old: 'adapter', at: 4, a: ['Bọc «URL» trong một struct của app', 'Thêm «@retroactive» cho hết cảnh báo', 'Chép extension đó vào từng tệp'], c: 0, w: 'Kiểu và protocol đều là của Apple, nên bản iOS sau có thể tự thêm đúng phần này. «@retroactive» chỉ tắt lời cảnh báo. Struct của app thì không ai khác đụng tới.' }
  ]
},
{
  id: 'decorator', name: 'Decorator: thêm việc quanh lời gọi API', sum: 'Thêm log, cache, thử lại và token cho mọi lời gọi API mà không sửa phần gọi mạng.',
  goals: ['Viết được một lớp bọc thêm việc mà nơi gọi không phải sửa gì', 'Đoán được kết quả khi đổi thứ tự các lớp bọc, trong API lẫn trong SwiftUI', 'Chọn được giữa bọc thêm lớp, kế thừa và sửa thẳng'],
  mine: 'Mở hàm gọi API trong app của bạn và đánh dấu từng dòng theo việc nó làm, như gọi mạng, ghi log, thêm token, cache, thử lại. Nếu có từ ba loại dấu trở lên thì chọn một việc dễ tách nhất, thường là log, rồi thử chuyển nó ra một lớp bọc riêng.',
  steps: [
    { t: 'Một hàm gọi API ôm luôn bốn việc khác', s: 'Hàm ôm năm việc', g: 'v', src: ['rg-decorator', 'chay', 'tinh'], d: [`
Hàm lấy danh sách phòng ban đầu chỉ có một dòng gọi mạng. Rồi người thêm log, người thêm cache, người thêm thử lại, và mỗi người thêm một công tắc để màn hình khác tắt đi được:`, swift({ title: 'Phần gọi mạng chìm giữa bốn việc khác', run: 'gọi hue, lần 1\ngọi hue, lần 2\n["101", "201"]\n["101", "201"]' })`
struct Server {
    var calls = 0
    mutating func rooms(_ city: String,
                        token: String) -> [String]? {
        calls += 1
        return calls == 1
            ? nil
            : ["101", "201"]  // lần đầu rớt mạng
    }
}
struct RoomClient {
    var server = Server(), saved: [String: [String]] = [:]

    mutating func rooms(in city: String, cache: Bool = true,
                        log: Bool = true, retry: Bool = true) -> [String] {
        if cache, let old = saved[city] { return old }
        for attempt in 1...(retry ? 3 : 1) {
            if log { print("gọi \(city), lần \(attempt)") }
            if let list = server.rooms(city, token: "T1") {
                if cache { saved[city] = list }
                return list
            }
        }
        return []
    }
}
var client = RoomClient()
print(client.rooms(in: "hue"))
print(client.rooms(in: "hue"))`, `
Hàm huỷ đơn cũng cần log và token, nhưng tuyệt đối không được cache. Thế là bạn chép lại hàm này rồi xoá đi vài dòng, và từ nay sửa cách ghi log thì phải nhớ sửa cả hai nơi.

Ba công tắc cũng khó test hơn bạn nghĩ. Mỗi công tắc có hai trạng thái, nên ba công tắc cho ${calc('2 * 2 * 2', '8')} đường chạy khác nhau, thêm một công tắc nữa là ${calc('2 * 2 * 2 * 2', '16')}.`],
      v: mix_('Phải test bao nhiêu đường chạy?', [['Việc kèm theo', ['cache', 'log', 'thử lại', 'token'], [0, 1, 2]], ['Cách viết', ['công tắc trong một hàm', 'mỗi việc một lớp'], 0]], (k, split) => {
        const n = k.length, paths = split ? 2 * n + 1 : 2 ** n;
        return { defs: [['Số việc kèm theo', String(n), C.amber], ['Đường phải test', String(paths), !split && paths > 4 ? C.red : C.sage, 1]],
          n: !n ? 'Chỉ còn phần gọi mạng, có đúng một đường chạy.' : split ? 'Mỗi lớp được test riêng với một bản giả ở trong. Mỗi lớp hai trường hợp, cộng với phần gọi mạng, nên số bài test tăng đều chứ không nhân lên.' : `Mỗi công tắc nhân đôi số đường chạy, nên ${n} công tắc cho ${paths} đường.${n > 2 ? ' Hiếm ai viết đủ từng ấy bài test, và lỗi thường nằm ở tổ hợp chưa ai thử.' : ''}` };
      }) },
    { t: 'Mỗi lớp bọc lo một việc và chuyển lời gọi vào trong', s: 'Mỗi lớp một việc', g: 'm', src: ['rg-decorator', 'chay'], new: { decorator: 'Lớp bọc có cùng protocol với object bên trong, chuyển lời gọi vào trong và làm thêm một việc trước hoặc sau đó.' }, d: [`
Bạn cho mỗi việc một kiểu riêng. Các kiểu này đều làm theo «RoomAPI», và đều giữ bên trong một «RoomAPI» khác. Kiểu như vậy là **decorator**:`, swift({ title: 'Log bọc cache, cache bọc phần gọi mạng', run: '→ server: Huế\nlog: Huế có 2 phòng\nlog: Huế có 2 phòng' })`
protocol RoomAPI: Sendable {
    func rooms(in city: String) async throws -> [String]
}
struct RealAPI: RoomAPI {  // chỉ gọi mạng
    func rooms(in city: String) async throws -> [String] {
        print("→ server: \(city)")
        return ["101", "201"]
    }
}
struct LoggedAPI: RoomAPI {  // chỉ ghi log
    let inner: any RoomAPI
    func rooms(in city: String) async throws -> [String] {
        do {
            let list = try await inner.rooms(in: city)
            print("log: \(city) có \(list.count) phòng")
            return list
        } catch {
            print("log: \(city) hỏng, \(error)")
            throw error
        }
    }
}
actor CachedAPI: RoomAPI {  // chỉ nhớ kết quả
    let inner: any RoomAPI
    private var saved: [String: [String]] = [:]
    init(_ inner: any RoomAPI) { self.inner = inner }

    func rooms(in city: String) async throws -> [String] {
        if let old = saved[city] { return old }
        let fresh = try await inner.rooms(in: city)
        saved[city] = fresh
        return fresh
    }
}
let api: any RoomAPI = LoggedAPI(inner: CachedAPI(RealAPI()))
_ = try await api.rooms(in: "Huế")
_ = try await api.rooms(in: "Huế")`, `
Màn hình nhận về «any RoomAPI» và không biết bên trong có mấy lớp. Bật hay tắt một việc giờ là thêm hay bớt một lớp ở nơi ghép app, không phải truyền công tắc đi khắp nơi. «LoggedAPI» ghi cả khi lời gọi hỏng rồi ném tiếp lỗi đó ra, vì lúc hỏng là lúc bạn cần đọc log nhất.

! «CachedAPI» ở đây nhớ mãi, nên chỉ hợp với dữ liệu ít đổi như địa chỉ khách sạn. Với phòng trống hay giá, bạn cất kèm giờ lấy, quá vài phút thì hỏi lại server. Chương 26 có cách hiện bản cũ trước rồi thay bằng bản mới.

~ Khách bấm số 9 để gọi đồ ăn lên phòng. Người trực ghi lời gọi vào sổ rồi chuyển cho bếp. Bếp vẫn chỉ lo nấu, còn khách không biết ở giữa có thêm một người.`],
      v: ['wraps', { title: 'App hỏi phòng ở Huế hai lần', rows: 'man boc1=LoggedAPI boc2=CachedAPI that=RealAPI', links: 'man-boc1 boc1-boc2 boc2-that', layers: ['boc1', 'boc2'], start: [true, true], out: (log, cache) => {
        const L = []; for (let i = 0; i < 2; i++) { if (!cache || !i) L.push('→ server: Huế'); if (log) L.push('log: Huế có 2 phòng'); }
        return { n: log && cache ? 'Lần hai lấy từ cache nên server chỉ bị hỏi một lần, còn log vẫn ghi đủ hai lần app hỏi.' : cache ? 'Bỏ lớp log đi. Phần gọi mạng và cache không phải sửa dòng nào.' : log ? 'Bỏ lớp cache đi thì server bị hỏi cả hai lần.' : 'Không lớp nào cả. App nói chuyện thẳng với «RealAPI», và vẫn đúng protocol đó.', o: L.join('\n'), kv: [['Lần gọi server', String(cache ? 1 : 2), 1], ['Dòng log', String(log ? 2 : 0)]] };
      } }] },
    { t: 'Đổi thứ tự bọc thì kết quả cũng đổi', s: 'Thứ tự bọc', g: 'c', src: ['rg-decorator', 'chay'], new: { middleware: 'Hàm đứng giữa nơi gọi và nơi xử lý, chuyển yêu cầu cho hàm kế tiếp và làm thêm một việc trước hoặc sau đó.' }, d: [`
Hai lớp log và cache, bạn cho lớp nào ở ngoài? Trong đoạn này mỗi lớp được viết gọn thành một hàm nhận vào một hàm khác. Nhiều thư viện gọi kiểu viết đó là **middleware**:`, swift({ title: 'Cùng hai lớp, hai thứ tự', run: 'log: Huế\n→ server: Huế\nlog: Huế\n---\nlog: Huế\n→ server: Huế' })`
typealias Load = (String) -> String

func logged(_ next: @escaping Load) -> Load {
    { city in
        print("log: \(city)")
        return next(city)
    }
}
func cached(_ next: @escaping Load) -> Load {
    var saved: [String: String] = [:]
    return { city in
        if let old = saved[city] { return old }
        let fresh = next(city)
        saved[city] = fresh
        return fresh
    }
}
func server(_ city: String) -> String {
    print("→ server: \(city)")
    return "2 phòng"
}

let logOutside = logged(cached(server))
_ = logOutside("Huế"); _ = logOutside("Huế")
print("---")
let logInside = cached(logged(server))
_ = logInside("Huế"); _ = logInside("Huế")`, `
Từ khoá «@escaping» báo rằng closure sẽ được giữ lại để gọi sau khi hàm đã chạy xong. Ở đây closure mới giữ «next» để gọi về sau.

Log ở ngoài ghi mọi lần **app hỏi**. Log ở trong chỉ ghi những lần **server bị gọi**. Cả hai đều đúng, chỉ là trả lời hai câu hỏi khác nhau, nên bạn phải quyết định trước mình muốn biết điều gì.

Lời gọi đi từ lớp ngoài cùng vào trong. Bảng này gợi ý một thứ tự hợp với phần lớn app:

${grid('Từ ngoài vào|Vì sao đứng ở đó', [
  ['cache', 'Đã nhớ rồi thì khỏi làm những việc phía sau'],
  ['log', 'Ghi một dòng cho mỗi lần phải hỏi server'],
  ['thử lại', 'Chỉ thử lại phần đi ra mạng'],
  ['token', 'Lần thử nào cũng gửi kèm token mới nhất'],
  ['gọi mạng', 'Object thật, nằm trong cùng']], 'Thứ tự các lớp bọc từ ngoài vào trong và lý do')}`],
      v: mix_('App hỏi Huế ba lần, log ghi gì?', [['Thứ tự', ['log ở ngoài', 'cache ở ngoài'], 0], ['App hỏi', ['1 lần', '2 lần', '3 lần'], 2]], (o, t) => {
        const n = t + 1, L = Array.from({ length: n }, (_, i) => [(!o || !i) && 'log: Huế', !i && '→ server: Huế']).flat().filter(Boolean);
        return { defs: [['App hỏi', `${n} lần`, C.amber], [o ? 'Cache' : 'Log', o ? 'nhớ kết quả' : `ghi ${n} dòng`, C.lav, !o], [o ? 'Log' : 'Cache', o ? 'ghi 1 dòng' : 'nhớ kết quả', C.lav, o], ['Server', 'bị gọi 1 lần', C.sage]], rods: [[0, 1], [1, 2], [2, 3]],
          n: o ? 'Cache đứng ngoài nên chặn luôn từ lần thứ hai. Log nằm bên trong chỉ thấy lần đầu, đúng bằng số lần server bị gọi.' : 'Log đứng ngoài nên thấy mọi lần app hỏi, kể cả những lần cache trả lời.', o: L.join('\n') };
      }, { lines: 4 }) },
    { t: 'Token hết hạn thì xin mới rồi gửi lại', s: 'Làm mới token', g: 'm', src: ['rg-decorator', 'chay'], d: [`
Token đăng nhập thường chỉ sống một thời gian ngắn. Khi nó hết hạn, server trả về mã 401. Nếu từng màn hình tự lo chuyện này thì bạn có mấy chục nơi phải nhớ. Một lớp bọc lo được cho tất cả:`, swift({ title: 'Màn hình không hề biết token đã hết hạn', run: 'server nhận /rooms, token cu\nxin token mới\nserver nhận /rooms, token moi\n200\nserver nhận /bookings, token moi\n200' })`
struct Request: Sendable {
    let path: String; var token = ""
}
protocol HTTP: Sendable {
    func send(_ request: Request) async throws -> Int
}
struct Server: HTTP {
    func send(_ request: Request) async throws -> Int {
        let token = request.token
        print("server nhận \(request.path), token \(token)")
        return token == "moi" ? 200 : 401
    }
}

actor TokenHTTP: HTTP {
    let inner: any HTTP
    private var token = "cu"
    init(_ inner: any HTTP) { self.inner = inner }

    func send(_ request: Request) async throws -> Int {
        var request = request
        request.token = token
        let status = try await inner.send(request)
        guard status == 401 else { return status }

        // chưa ai thay token thì mới đi xin
        if token == request.token { token = await freshToken() }
        request.token = token
        // gửi lại đúng một lần
        return try await inner.send(request)
    }
    private func freshToken() async -> String {
        print("xin token mới")
        return "moi"
    }
}
let http: any HTTP = TokenHTTP(Server())
print(try await http.send(Request(path: "/rooms")))
print(try await http.send(Request(path: "/bookings")))`, `
Lớp này gửi lại **đúng một lần**. Nếu lần hai vẫn là 401 thì nó trả 401 ra ngoài, và app mới đưa khách về màn đăng nhập. Viết thành vòng lặp thì app có thể hỏi server mãi không dừng.

Câu «if» đứng trước việc xin token là vì có lời gọi nhận 401 muộn, lúc token đã được thay rồi. Khi đó token vừa gửi khác với token đang giữ, và lớp này chỉ cần gửi lại.

Lớp này bọc «HTTP» chứ không bọc «RoomAPI» như ở bước 2, vì cả việc hỏi phòng lẫn huỷ đơn đều đi qua hàm «send». Việc nào lời gọi nào cũng cần, như token và log, thì bọc ở đây một lần là đủ. Cache chỉ dành cho danh sách phòng nên vẫn bọc ở «RoomAPI».

! Đoạn trên còn thiếu một chuyện. Năm lời gọi nhận 401 **cùng lúc** thì cả năm cùng đi xin token, và nhiều server coi token vừa phát trước đó là hết giá trị. Bài tập khó nhất của chương này cho bạn sửa nốt.

@ Không có lớp này, khách đang chọn phòng thì bị đẩy về màn đăng nhập, dù mười phút trước họ vừa đăng nhập xong.`],
      v: seq('Hỏi danh sách phòng khi token vừa hết hạn', 'man=Màn_hình boc=TokenHTTP api=Server', {
        'Có lớp token': [['0>1 ask /rooms', 'Màn hình hỏi như bình thường, không nhắc gì tới token.'], ['1>2 data token cũ', 'Lớp bọc gắn token rồi gửi đi.'], ['2>1 bad 401', 'Token đã hết hạn.'], ['1>2 amber xin token mới', 'Lớp bọc tự xin token khác. Màn hình vẫn đang đợi, chưa biết gì.'], ['1>2 data token mới', 'Gửi lại đúng yêu cầu cũ.'], ['2>1 ans 200', 'Lần này được.'], ['1>0 ans 3 phòng', 'Khách chỉ thấy danh sách hiện chậm hơn một chút.']],
        'Không có': [['0>1 ask /rooms', 'Vẫn yêu cầu đó, nhưng «TokenHTTP» chỉ gắn token rồi chuyển đi.'], ['1>2 data token cũ', 'Token cũ được gửi đi.'], ['2>1 bad 401', 'Server từ chối.'], ['1>0 bad 401', 'Màn hình nhận 401. Nó không biết làm gì hơn ngoài đưa khách về màn đăng nhập.']] }) },
    { t: 'Mỗi modifier của SwiftUI cũng là một lớp bọc', s: 'Modifier của SwiftUI', g: 'c', src: ['ap-configview', 'ap-modifier'], new: { modifier: 'Hàm gọi trên một View để nhận về một View mới bọc quanh nó, như «.padding()».' }, d: [`
Bạn đã dùng decorator từ ngày đầu học SwiftUI. Tài liệu của Apple viết rằng mỗi modifier trả về một View mới **bọc quanh** View cũ, và thứ tự bọc có ý nghĩa. Muốn gom vài modifier thành một lớp bọc của riêng mình, bạn viết một «ViewModifier»:`, swift({ title: 'Một nhãn dùng lại được ở mọi màn hình', lib: 1 })`
import SwiftUI

struct Badge: ViewModifier {
    func body(content: Content) -> some View {
        content  // View được bọc
            .font(.caption.bold())
            .padding(8)
            .background(.orange, in: .capsule)
    }
}
extension View {
    func badge() -> some View { modifier(Badge()) }
}

struct ContentView: View {
    var body: some View {
        Text("Còn 1 phòng").badge()
    }
}`, `
«content» trong đoạn này đóng vai «inner» ở các bước trước. «Badge» không biết và cũng không cần biết mình đang bọc một «Text» hay cả một màn hình.

Đổi chỗ «.padding» với «.background» thì nhãn trông khác hẳn, vì lớp viết sau bọc lấy mọi lớp viết trước. Nền viết sau phần đệm sẽ phủ cả phần đệm. Nền viết trước thì chỉ ôm sát chữ.`],
      v: mix_('Nền cam phủ tới đâu?', [['Thứ tự viết', ['padding rồi background', 'background rồi padding'], 0], ['Thêm border ở cuối', ['không', 'có'], 0]], (o, b) => ({
        defs: [['Trên màn hình', () => (b ? box(-66, -42, 0, 132, 84, 1, C.dark) : '') + (o ? box(-62, -38, 0, 124, 76, 2, '#fffaf5') + box(-48, -14, 2, 96, 28, 3, C.peach) + word('T', 0, 5, 5, 'Còn 1 phòng', 14, { w: 86 }) : box(-62, -38, 0, 124, 76, 3, C.peach) + word('T', 0, 5, 3, 'Còn 1 phòng', 14, { w: 86 }))]],
        n: `${o ? 'Nền bọc lấy chữ trước, rồi phần đệm trong suốt mới bọc ra ngoài. Nền cam chỉ ôm sát chữ.' : 'Phần đệm bọc lấy chữ trước, rồi nền bọc ra ngoài. Nền cam phủ cả phần đệm.'}${b ? ' Viền viết cuối cùng nên luôn ôm lớp ngoài cùng.' : ''}`,
        o: ['Text("Còn 1 phòng")', ...(o ? ['    .background(.orange)', '    .padding(12)'] : ['    .padding(12)', '    .background(.orange)']), ...(b ? ['    .border(.black)'] : [])].join('\n') }), { lines: 4 }) },
    { t: 'Bọc thêm lớp, kế thừa hay sửa thẳng', s: 'Bọc hay sửa thẳng', g: 't', src: ['rg-decorator', 'yagni'], new: { 'stack trace': 'Danh sách những hàm đang gọi lồng nhau lúc app dừng lại, hàm vừa được gọi đứng trên cùng.' }, d: [`
Có ba cách để một hàm làm thêm việc. Bảng này giúp bạn chọn theo số việc sẽ thêm và quyền sửa code:

${grid('Cách|Hợp khi|Vướng ở đâu', [
  ['Sửa thẳng vào hàm', 'Một việc, luôn đi cùng hàm này', 'Việc thứ hai, thứ ba tới là hàm phình ra'],
  ['Class con ghi đè', 'Code cũ đã có sẵn cây kế thừa', 'Muốn vừa log vừa cache thì phải viết class thứ ba'],
  ['Lớp bọc', 'Nhiều việc, mỗi nơi cần một tổ hợp khác', 'Phải nghĩ về thứ tự. Protocol có mười hàm thì lớp nào cũng viết đủ mười']], 'Ba cách để một hàm làm thêm việc')}

Lớp bọc còn có một điểm yếu mà bạn sẽ gặp khi tìm lỗi. Bốn lớp thì trong stack trace có bốn hàm cùng tên «rooms(in:)», nên bạn nhớ đặt tên kiểu cho rõ, như «LoggedAPI» hay «CachedAPI».

# App chỉ có một hàm gọi API thì thêm một dòng «print» vào đó là xong. Đừng dựng bốn lớp cho một lời gọi. Khi hàm thứ hai cũng cần log, bạn hãy tách lớp đầu tiên.`],
      v: ['decide', { title: 'Thêm việc này vào hàm gọi API bằng cách nào?', nodes: {
        start: { q: 'Có từ hai hàm trở lên cùng cần việc này không?', y: 'tuy', n: 'thang' },
        thang: { r: 'Viết thẳng vào hàm', d: 'Một nơi dùng thì chưa cần thêm kiểu. Hàm thứ hai cần tới thì tách ra.' },
        tuy: { q: 'Có nơi cần việc này, có nơi phải bỏ nó đi không?', y: 'boc', n: 'chung' },
        boc: { r: 'Viết một decorator', d: 'Nơi ghép app quyết định bọc những lớp nào, theo thứ tự nào.' },
        chung: { q: 'Mọi lời gọi đều đi qua cùng một hàm «send» rồi phải không?', y: 'mot', n: 'boc' },
        mot: { r: 'Viết vào hàm «send» chung', d: 'Việc nào lời gọi nào cũng cần thì nơi chung là hợp nhất. Khi hàm đó dài ra, bạn tách nó thành các lớp.' } } }] }
  ],
  quiz: [
    { q: 'App đang bọc cả log lẫn cache quanh «RoomAPI». Phần huỷ đơn dùng một protocol khác, cũng cần log nhưng không được cache. Bạn làm gì?', a: ['Thêm tham số «skipCache» vào mọi lớp', 'Chuyển lớp log xuống bọc quanh «HTTP»', 'Chép «LoggedAPI» ra rồi đổi tên hàm bên trong'], c: 1, g: 0, at: 4, w: 'Hỏi phòng và huỷ đơn cùng đi qua «send» của «HTTP», nên một lớp log ở đó ghi được cả hai, còn cache vẫn nằm riêng ở «RoomAPI». Chép «LoggedAPI» ra thì từ nay sửa cách ghi log phải nhớ sửa hai nơi.' },
    { q: 'Log của app ghi 10 lượt hỏi phòng, còn server nói chỉ nhận 2 lượt. Lớp log đang nằm ở đâu?', a: ['Bên ngoài lớp cache', 'Bên trong lớp cache', 'Bên trong «RealAPI»'], c: 0, g: 1, at: 3, w: 'Đứng ngoài cache thì log thấy cả những lần cache tự trả lời. Muốn hai con số khớp nhau, bạn chuyển nó vào trong cache.' },
    { q: 'Nhãn viết là «Text("Còn 1 phòng").background(.orange).padding(8)», và nền cam ôm sát chữ. Thiết kế muốn nền rộng hơn chữ một chút. Sửa thế nào?', a: ['Tăng con số trong «.padding»', 'Bọc «Text» trong một «VStack»', 'Đưa «.background» xuống sau «.padding»'], c: 2, g: 1, at: 5, w: 'Lớp viết sau bọc lấy các lớp viết trước. Nền viết trước thì phần đệm nằm ngoài nó, nên tăng số đệm chỉ làm khoảng trống quanh nhãn rộng thêm.' },
    { q: 'Đồng nghiệp hỏi: “Sao không viết «class LoggedAPI: RealAPI» rồi ghi đè hàm «rooms»?” Bạn trả lời thế nào?', g: 2, at: 6, own: 'Kế thừa thì chạy được khi chỉ thêm một việc. Nhưng muốn vừa log vừa cache lại phải viết thêm một class nữa, và mỗi việc mới làm số class tăng gấp đôi. Với lớp bọc, mỗi việc là một kiểu riêng, ghép thế nào cũng được, bỏ lớp nào cũng được. Lớp bọc còn dùng được cả khi «RealAPI» là struct hoặc thuộc thư viện ngoài.' },
    { q: 'Hàm «book()» của «BookingDesk» bắt đầu có thêm phần tính giảm giá theo hạng khách. Bạn góp ý gì?', old: 'facade', at: 3, a: ['Đưa phần giảm giá ra một kiểu riêng', 'Chuyển phần giảm giá vào «CardGate»', 'Giữ nguyên vì facade được làm mọi việc'], c: 0, w: 'Facade chỉ nên gọi các phần theo đúng thứ tự. Luật tính giá nằm riêng thì test được một mình, và màn hình khác cũng dùng lại được.' }
  ]
},
{
  id: 'proxy', name: 'Proxy: tạo muộn và hỏi quyền', sum: 'Đặt một object nhẹ đứng thay object thật, để tạo nó đúng lúc cần, chặn người không có quyền, hoặc gọi sang server.',
  goals: ['Viết được proxy chỉ tạo object nặng ở lần dùng đầu tiên', 'Đặt được một lớp hỏi quyền trước object thật mà không sửa object đó', 'Phân biệt được Proxy với Decorator, Adapter và Facade trong code có sẵn'],
  mine: 'Mở màn hình khởi động chậm nhất trong app của bạn và liệt kê những object được tạo ngay lúc mở. Đánh dấu object nào khách có thể không bao giờ dùng tới trong lần mở đó. Object nặng nhất trong số ấy là nơi đầu tiên nên thử tạo muộn.',
  steps: [
    { t: 'Mở danh sách là tải luôn 200 tấm ảnh', s: 'Tải thừa 195 ảnh', g: 'v', src: ['rg-proxy', 'chay', 'tinh'], d: [`
Màn danh sách có 200 phòng, mỗi phòng một tấm ảnh nặng 3 MB. Class «RoomPhoto» tải ảnh ngay trong «init», nên danh sách vừa dựng xong là máy đã tải hết:`, swift({ title: 'Ba phòng thì đã thấy vấn đề', run: 'tải ảnh 101\ntải ảnh 201\ntải ảnh 301\nmở danh sách\nhiện ảnh 101' })`
final class RoomPhoto {
    let room: String
    init(room: String) {
        self.room = room
        print("tải ảnh \(room)")  // 3 MB, chạy ngay khi tạo
    }
    func show() { print("hiện ảnh \(room)") }
}
let list = ["101", "201", "301"].map { RoomPhoto(room: $0) }
print("mở danh sách")
list[0].show()`, `
Khách thường lướt năm phòng đầu rồi bấm vào một phòng. App đã tải ${calc('200 * 3', '600')} MB cho một việc chỉ cần ${calc('5 * 3', '15')} MB.

Bạn có thể bắt mỗi màn hình tự nhớ “khi nào hiện mới tạo”, nhưng thế thì màn hình nào cũng phải có thêm một biến Optional và một câu «if». Sửa thẳng «RoomPhoto» thì gọn hơn, chỉ tiếc là class này nằm trong một thư viện mà bạn không sửa được.`],
      v: mix_('Một lần mở danh sách tải bao nhiêu?', [['Khách lướt qua', ['5 phòng', '40 phòng', '200 phòng'], 0], ['Ảnh được tạo', ['sẵn cả danh sách', 'lúc hiện ra'], 0]], (s, lazy) => {
        const see = [5, 40, 200][s], load = lazy ? see : 200, waste = load - see;
        return { defs: [['Khách xem', `${see} ảnh`, C.amber], ['App tải', `${load * 3} MB`, waste ? C.red : C.sage, 1], ['Tải thừa', `${waste * 3} MB`, waste ? C.red : C.sage]],
          n: waste ? `App tải đủ 200 ảnh nên ${waste} ảnh không ai nhìn tới. Khách dùng 4G trả tiền cho phần này.` : lazy ? 'Chỉ ảnh nào hiện lên màn hình mới được tải.' : 'Khách lướt hết cả danh sách thì tạo sẵn không thừa ảnh nào. Có điều rất ít người làm vậy.' };
      }) },
    { t: 'Cho một object nhẹ đứng thay ảnh thật', s: 'Tạo khi cần', g: 'm', src: ['rg-proxy', 'ap-lazyv', 'ap-vstack', 'ap-asyncimage', 'chay'], new: { proxy: 'Object có cùng protocol với object thật và đứng thay nó, tự quyết định khi nào gọi và có gọi tới object thật không.' }, d: [`
Bạn viết một kiểu có cùng protocol với ảnh thật, nhưng chỉ nhớ số phòng. Tới lần «show()» đầu tiên nó mới tạo ảnh thật. Kiểu đứng thay như vậy là **proxy**:`, swift({ title: 'Ba ảnh trong danh sách, chỉ một ảnh được tải', run: 'mở danh sách\ntải ảnh 101\nhiện ảnh 101\nhiện ảnh 101' })`
protocol Photo: AnyObject { func show() }

final class RoomPhoto {  // của thư viện, nặng 3 MB
    let room: String
    init(room: String) {
        self.room = room
        print("tải ảnh \(room)")
    }
    func show() { print("hiện ảnh \(room)") }
}
extension RoomPhoto: Photo {}

final class PhotoProxy: Photo {  // nhẹ, chỉ nhớ số phòng
    let room: String
    private lazy var real = RoomPhoto(room: room)
    init(room: String) { self.room = room }

    func show() { real.show() }
}
let list: [any Photo] = ["101", "201", "301"]
    .map { PhotoProxy(room: $0) }
print("mở danh sách")
list[0].show()
list[0].show()`, `
Class trong thư viện thì bạn không mở ra sửa được, nhưng vẫn cho nó làm theo «Photo» bằng một dòng «extension», như ở chương 10. Danh sách cầm «any Photo» và không biết trong tay là ảnh thật hay bản đứng thay. Dòng «lazy var» làm phần việc chính, vì Swift chỉ chạy vế phải ở lần đọc đầu tiên rồi giữ kết quả cho những lần sau.

SwiftUI đã làm sẵn chuyện này ở hai nơi. «LazyVStack» chưa tạo một hàng khi hàng đó chưa cần vẽ lên màn hình. Còn «AsyncImage» hiện một hình tạm cho tới khi ảnh tải xong.

~ Khách trả tiền phòng bằng thẻ ngân hàng. Thẻ đứng thay cho xấp tiền mặt, quầy nào nhận tiền cũng nhận thẻ, và tiền trong tài khoản chỉ bị đụng tới lúc quẹt.`],
      v: deps('Khách cuộn danh sách', 'boc1=Proxy_101 ds=Danh_sách boc2=Proxy_201 / that1=Ảnh_101 . that2=Ảnh_201', [
        ['Danh sách vừa mở. Nó chỉ giữ những bản đứng thay rất nhẹ, chưa có ảnh nào được tạo.', 'ds>boc1; ds>boc2', { gone: 'that1 that2', kv: [['Ảnh đã tải', '0 MB']] }],
        ['Hàng 101 hiện ra và gọi «show()». Bản đứng thay tạo ảnh thật rồi chuyển lời gọi vào trong.', 'ds>boc1; ds>boc2; boc1>that1 tạo', { gone: 'that2', hot: 'that1', kv: [['Ảnh đã tải', '3 MB', 1]] }],
        ['Khách cuộn tới hàng 201, và ảnh thứ hai giờ mới được tạo.', 'ds>boc1; ds>boc2; boc1>that1; boc2>that2 tạo', { hot: 'that2', kv: [['Ảnh đã tải', '6 MB', 1]] }],
        ['Khách cuộn ngược về 101. Ảnh thật đã có sẵn nên không phải tải nữa.', 'ds>boc1; ds>boc2; boc1>that1 dùng lại; boc2>that2', { hot: 'that1', kv: [['Ảnh đã tải', '6 MB']] }]]) },
    { t: 'Hỏi quyền trước khi cho huỷ đơn', s: 'Hỏi quyền trước', g: 'm', src: ['rg-proxy', 'chay'], new: { 'protection proxy': 'Proxy kiểm tra người gọi có quyền không, đủ quyền mới chuyển lời gọi tới object thật.', 'virtual proxy': 'Proxy hoãn việc tạo object nặng cho tới lần dùng đầu tiên.' }, d: [`
Proxy có quyền **không gọi vào trong**. Nhờ vậy bạn chặn được những người không có quyền mà không phải sửa object thật:`, swift({ title: 'Chỉ lễ tân mới huỷ được đơn', run: 'đã huỷ đơn 7\nBạn không có quyền huỷ' })`
enum Role { case guest, staff }
struct Denied: Error {}

protocol BookingAdmin { func cancel(_ id: Int) throws }
struct RealAdmin: BookingAdmin {
    func cancel(_ id: Int) { print("đã huỷ đơn \(id)") }
}
struct GuardedAdmin: BookingAdmin {
    let real: any BookingAdmin, role: Role
    func cancel(_ id: Int) throws {
        guard role == .staff else { throw Denied() }
        try real.cancel(id)
    }
}
func tapCancel(_ admin: any BookingAdmin) {
    do { try admin.cancel(7) }
    catch { print("Bạn không có quyền huỷ") }
}
tapCancel(GuardedAdmin(real: RealAdmin(), role: .staff))
tapCancel(GuardedAdmin(real: RealAdmin(), role: .guest))`, `
Sách gọi loại này là **protection proxy**, còn loại tạo muộn ở bước trước là **virtual proxy**. Đặt câu «guard» ở một lớp riêng thì mọi màn hình đều đi qua nó, không màn nào quên hỏi.

! Lớp chặn trong app chỉ giúp app cư xử đúng, nó không bảo vệ được dữ liệu. Người ta có thể gửi thẳng yêu cầu huỷ tới server mà không cần mở app, nên server vẫn phải tự kiểm quyền.`],
      v: seq('Ai được huỷ đơn số 7?', 'man=Màn_hình boc=GuardedAdmin api=Server', {
        'Lễ tân bấm': [['0>1 ask huỷ đơn 7', 'Màn hình gọi «cancel» như thường.'], ['1>2 data huỷ đơn 7', 'Đúng là lễ tân, nên lời gọi được chuyển tiếp.'], ['2>1 ans đã huỷ', 'Server cũng kiểm quyền rồi mới huỷ.'], ['1>0 ans xong', 'Màn hình báo cho lễ tân.']],
        'Khách bấm': [['0>1 ask huỷ đơn 7', 'Vẫn lời gọi đó, từ máy của khách.'], ['1>0 bad không có quyền', 'Bị chặn ngay trong app. Server không bị làm phiền.']],
        'Gửi thẳng tới server': [['0 amber mở công cụ khác', 'Người này không bấm nút nào trong app. Họ dùng một công cụ gửi yêu cầu HTTP.'], ['0>2 bad huỷ đơn 7', 'Yêu cầu đi thẳng tới server, không qua «GuardedAdmin».'], ['2>0 bad 403', 'Server tự kiểm quyền thì mới chặn được. Bỏ bước này là đơn bị huỷ thật.']] }) },
    { t: 'Gọi server như gọi một object trong máy', s: 'Đại diện cho server', g: 'c', src: ['rg-proxy', 'chay'], new: { 'remote proxy': 'Object trong máy đứng thay cho một dịch vụ ở xa, tự lo phần gửi và nhận qua mạng.' }, d: [`
Loại thứ ba bạn dùng hằng ngày mà ít ai gọi tên, đó là **remote proxy**. «RemoteRooms» trông như một object có sẵn danh sách phòng. Thật ra nó đổi lời gọi thành một yêu cầu qua mạng, rồi đổi câu trả lời về kiểu của Swift:`, swift({ title: 'Nơi gọi chỉ thấy một hàm trả về mảng', run: 'GET https://api.example.com/rooms?city=hue\n["101", "201"]' })`
import Foundation

protocol Rooms: Sendable {
    func free(in city: String) async throws -> [String]
}
struct RemoteRooms: Rooms {
    let base = URL(string: "https://api.example.com/rooms")!
    let get: @Sendable (URL) async throws -> String

    func free(in city: String) async throws -> [String] {
        let url = base.appending(queryItems: [
            URLQueryItem(name: "city", value: city)])
        let text = try await get(url)
        return try JSONDecoder().decode([String].self,
                                        from: Data(text.utf8))
    }
}
let rooms: any Rooms = RemoteRooms { url in
    print("GET", url)
    return #"["101","201"]"#  // app thật gọi URLSession
}
print(try await rooms.free(in: "hue"))`, `
Màn hình không biết gì về đường dẫn hay JSON. Closure «get» được đưa vào từ ngoài, nên bài test chỉ cần đưa một chuỗi có sẵn như ở trên là chạy được, không cần mạng.

! Đừng giấu kỹ tới mức nơi gọi quên mất phía sau là mạng. Một hàm trông như đọc biến mà mất ba giây, hoặc hỏng giữa chừng, sẽ làm người dùng nó trở tay không kịp. Hai chữ «async throws» trong protocol nhắc họ chuẩn bị cho cả hai chuyện đó.`],
      v: sys('Một lời gọi đi qua những đâu?', 'man boc=RemoteRooms . / . api=Server db', 'man-boc boc-api api-db', [
        ['Màn hình gọi «free(in:)» trên một object nằm ngay trong máy.', 'man>boc ask free(in: hue)', { kv: [['Màn hình biết', 'một hàm']] }],
        ['«RemoteRooms» đổi lời gọi thành một yêu cầu HTTP và gửi đi.', 'boc>api ask GET /rooms', { kv: [['Màn hình biết', 'một hàm']] }],
        ['Server hỏi database rồi trả về một chuỗi JSON.', 'api>db ask đọc phòng; api>boc data JSON', { kv: [['Màn hình biết', 'một hàm']] }],
        ['«RemoteRooms» đổi JSON thành «[String]» rồi trả cho màn hình.', 'boc>man ans [101, 201]', { kv: [['Màn hình nhận', 'mảng của Swift', 1]] }],
        ['Mất mạng thì lỗi cũng về qua đúng đường đó. Nhờ «throws» trong protocol, màn hình buộc phải nghĩ tới trường hợp này.', 'boc>man bad lỗi mạng', { cut: ['boc-api'], kv: [['Màn hình nhận', 'một lỗi', 1]] }]]) },
    { t: 'Phân biệt bốn pattern cùng bọc một object', s: 'Bốn kiểu lớp bọc', g: 'c', src: ['rg-proxy', 'rg-decorator', 'rg-adapter', 'rg-facade'], d: [`
Bốn pattern vừa học đều đặt một kiểu đứng trước object khác. Bảng này giúp bạn gọi đúng tên khi đọc code:

${grid('Pattern|Nơi gọi thấy gì|Việc chính|Đã gặp', [
  ['Adapter', 'Protocol của app, khác hẳn object bên trong', 'Dịch cho hai bên khớp nhau', '«VendorAdapter»'],
  ['Facade', 'Vài hàm mới, ngắn hơn', 'Giấu nhiều bước', '«BookingDesk»'],
  ['Decorator', 'Đúng protocol của object bên trong', 'Luôn gọi vào, và làm thêm một việc', '«LoggedAPI»'],
  ['Proxy', 'Đúng protocol của object bên trong', 'Quyết định có gọi vào không, và lúc nào', '«PhotoProxy»']], 'So sánh Adapter, Facade, Decorator và Proxy')}

Decorator và Proxy dễ lẫn nhất, vì nhìn từ ngoài thì giống hệt nhau. Bạn xem lớp bọc **có quyền không gọi vào trong**, hoặc hoãn việc đó lại không. Có quyền đó thì là proxy, còn luôn gọi vào và chỉ làm thêm một việc thì là decorator.

Hai dấu hiệu hay được nhắc tới lại không chắc bằng. Proxy thường tự tạo object thật, nhưng «GuardedAdmin» vẫn nhận nó từ ngoài. Còn object thật của remote proxy nằm trên server, nên trong app bạn chỉ thấy protocol và lớp đứng thay.

«CachedAPI» ở chương trước nằm ngay ranh giới. Bạn chồng nó với lớp log như một decorator, nhưng nó lại có quyền không gọi vào trong như proxy, và trang «refactoring.guru» xếp cache vào proxy. Khi đọc code, biết lớp đó có thể bỏ qua lời gọi thì có ích hơn là tranh nhau cái tên.`],
      v: ['decide', { title: 'Lớp bọc này là pattern nào?', nodes: {
        start: { q: 'Object thật nằm ở xa, như trên server, và lớp này lo việc gọi qua mạng không?', y: 'xa', n: 'dung' },
        xa: { r: 'Remote proxy', d: 'Trong app chỉ có protocol và lớp đứng thay, như «RemoteRooms».' },
        dung: { q: 'Nơi gọi có dùng đúng protocol của object bên trong không?', y: 'cung', n: 'khac' },
        cung: { q: 'Lớp bọc có thể không gọi vào trong, hoặc hoãn việc đó lại không?', y: 'proxy', n: 'deco' },
        proxy: { r: 'Proxy', d: 'Nó kiểm soát lúc nào và ai được gọi tới object thật, như «PhotoProxy» hay «GuardedAdmin».' },
        deco: { r: 'Decorator', d: 'Nó luôn gọi vào trong, chỉ làm thêm một việc trước hoặc sau đó, như «LoggedAPI».' },
        khac: { q: 'Phía sau có nhiều object hoặc nhiều bước không?', y: 'facade', n: 'adapter' },
        facade: { r: 'Facade', d: 'Nó đặt ra vài hàm mới cho dễ gọi, như «BookingDesk.book».' },
        adapter: { r: 'Adapter', d: 'Nó đổi giao diện của một object cho vừa với protocol app đã có.' } } }] },
    { t: 'Tạo muộn thì phải đợi lúc nào', s: 'Cái giá tạo muộn', g: 't', src: ['rg-proxy', 'chay'], d: [`
Tạo muộn không làm việc nặng nhẹ đi, nó chỉ dời việc đó sang lúc khác. Danh sách mở nhanh hơn, đổi lại lần đầu cuộn tới một ảnh thì phải đợi. Bạn chọn theo khả năng khách cần tới object đó:

- Gần như chắc chắn cần ngay thì tạo sẵn.
- Có thể cả buổi không ai dùng thì tạo muộn.
- Sắp cần trong vài giây tới thì cho chạy nền để tạo sẵn.

«lazy var» còn một giới hạn. Nó không quay lại trạng thái chưa tạo, nên khi máy thiếu bộ nhớ, bạn không trả ảnh lại được. Muốn làm vậy thì giữ ảnh thật trong một biến Optional:`, swift({ title: 'Bỏ ảnh đi, lần sau cần thì tải lại', run: 'tải ảnh\nhiện ảnh\nhiện ảnh\ntải ảnh\nhiện ảnh' })`
final class RoomPhoto {
    init() { print("tải ảnh") }
    func show() { print("hiện ảnh") }
}
final class PhotoProxy {
    private var real: RoomPhoto?

    func show() {
        let photo = real ?? RoomPhoto()
        real = photo
        photo.show()
    }
    func lowMemory() { real = nil }  // lần sau tải lại
}
let photo = PhotoProxy()
photo.show()
photo.show()
photo.lowMemory()
photo.show()`, `
@ Nếu việc tạo ảnh chạy trên main thread thì danh sách mở nhanh nhưng cuộn lại giật, vì hàng nào hiện ra cũng bắt màn hình đứng đợi. Với ảnh, bạn để phần tải và giải mã chạy nền, xong mới gán vào hàng.

# Chỉ một kiểu cần tạo muộn thì viết «lazy var» ngay trong kiểu đó là đủ, không cần thêm protocol và một kiểu đứng thay. Proxy đáng viết khi nhiều nơi cùng cần, hoặc khi bạn không sửa được object thật.`],
      v: ['timeline', { title: 'Mở danh sách rồi cuộn', unit: 'giây', keys: { run: 'Khách cuộn được', block: 'Màn hình đứng', other: 'Tải ảnh ở nền' }, modes: [
        { name: 'Tạo sẵn cả', note: 'Khách đợi hết một lần lúc mở, sau đó cuộn thoải mái. Các con số ở đây chỉ để minh hoạ.', lanes: [{ n: 'Màn hình', segs: [[0, 4, 'tải 200 ảnh', 'block'], [4, 4, 'cuộn', 'run']] }, { n: 'Chạy nền', segs: [] }] },
        { name: 'Tạo muộn trên main thread', note: 'Mở là thấy danh sách ngay, nhưng cứ gặp ảnh mới là màn hình khựng một nhịp.', lanes: [{ n: 'Màn hình', segs: [[0, .7, 'đứng', 'block'], [.7, 1.3, 'cuộn', 'run'], [2, .7, 'đứng', 'block'], [2.7, 1.3, 'cuộn', 'run'], [4, .7, 'đứng', 'block'], [4.7, 3.3, 'cuộn', 'run']] }, { n: 'Chạy nền', segs: [] }] },
        { name: 'Tạo muộn, tải ở nền', note: 'Khách cuộn được từ đầu. Hàng mới hiện hình tạm trước, có ảnh thì thay vào.', lanes: [{ n: 'Màn hình', segs: [[0, 8, 'cuộn', 'run']] }, { n: 'Chạy nền', segs: [[0, 1.2, 'ảnh 101', 'other'], [2, 1.2, 'ảnh 201', 'other'], [4, 1.2, 'ảnh 301', 'other']] }] }] }] }
  ],
  quiz: [
    { q: 'Bạn đã thay ảnh thật bằng «PhotoProxy», nhưng đặt 200 hàng trong một «VStack» thường. App vẫn tải đủ 200 ảnh. Vì sao?', a: ['«lazy var» chỉ có tác dụng khi kiểu là «struct»', '«VStack» dựng mọi hàng nên hàng nào cũng gọi «show()»', 'Proxy cần thêm hàm «load()» thì mới tạo muộn được'], c: 1, g: 0, at: 2, w: '«VStack» vẽ mọi View con ngay một lượt, dù hàng đó đang nằm ngoài màn hình. Proxy chỉ hoãn tới lúc có người gọi, nên muốn tiết kiệm thật thì nơi gọi cũng phải lười, như «LazyVStack».' },
    { q: 'App đã có «GuardedAdmin» và ẩn luôn nút Huỷ với khách. Một người gửi thẳng yêu cầu huỷ tới server. Chuyện gì xảy ra?', a: ['Yêu cầu bị «GuardedAdmin» chặn lại trên máy', 'iOS từ chối vì yêu cầu đến từ ngoài app', 'Đơn bị huỷ nếu server tin mọi yêu cầu'], c: 2, g: 1, at: 3, w: 'Yêu cầu đó không hề đi qua code của app. Lớp chặn trong app để trải nghiệm gọn gàng, còn bảo vệ dữ liệu là việc của server.' },
    { q: 'Một lớp cùng protocol với «RoomAPI», gặp lúc mất mạng thì trả lỗi ngay mà không gọi vào trong. Nó giống pattern nào nhất?', a: ['Proxy', 'Adapter', 'Facade'], c: 0, g: 2, at: 5, w: 'Protocol không đổi nên không phải adapter hay facade. Nó quyết định có gọi vào trong hay không, và đó là việc của proxy.' },
    { q: 'Người phỏng vấn hỏi: “Decorator với Proxy đều cùng protocol với object bên trong, vậy khác nhau ở đâu?”', g: 2, at: 5, own: 'Khác ở mục đích. Decorator luôn gọi vào trong và làm thêm một việc, như ghi log. Proxy quyết định có gọi vào không và gọi lúc nào, như chờ tới khi cần mới tạo ảnh, hoặc chặn người không có quyền. Proxy cũng thường tự tạo object bên trong, còn decorator nhận nó từ ngoài nên chồng được nhiều lớp. Cache nằm ở ranh giới, có người gọi là decorator, có người gọi là proxy.' },
    { q: '«TokenHTTP» vừa xin token mới và gửi lại, mà server vẫn trả 401. Nó nên làm gì tiếp?', old: 'decorator', at: 4, a: ['Trả 401 ra ngoài để app mời đăng nhập lại', 'Xin thêm token nữa cho tới khi được', 'Trả về danh sách rỗng cho màn hình khỏi lỗi'], c: 0, w: 'Token mới tinh mà vẫn bị từ chối thì thử thêm cũng vậy, app sẽ hỏi server mãi. Danh sách rỗng còn tệ hơn, vì khách tưởng khách sạn hết phòng.' }
  ]
},
{
  id: 'composite', name: 'Composite: tính cả nhóm như một phần tử', sum: 'Phòng, nhóm và đoàn khách lồng nhau bao nhiêu tầng cũng hỏi giá được bằng một lời gọi.',
  goals: ['Viết được kiểu chứa chính nó và một hàm chạy đúng ở mọi tầng', 'Chọn được giữa protocol và enum khi dữ liệu có hình cây', 'Tránh được cảnh app dừng vì cây bị nối thành vòng'],
  mine: 'Tìm trong app một danh sách có mục con, như danh mục sản phẩm, bình luận trả lời nhau hay menu cài đặt. Đếm xem code đang có mấy vòng «for» lồng nhau, rồi thử nghĩ khi có thêm một tầng thì phải sửa những hàm nào.',
  steps: [
    { t: 'Thêm một tầng là thêm một vòng lặp', s: 'Mỗi tầng một vòng lặp', g: 'v', src: ['rg-composite', 'chay'], d: [`
Một đoàn khách chia thành nhiều nhóm, mỗi nhóm ở vài phòng. Muốn biết cả đoàn trả bao nhiêu, bạn viết hai vòng lặp lồng nhau:`, swift({ title: 'Mỗi tầng một kiểu, mỗi kiểu một vòng lặp', run: '3.300.000đ' })`
struct Room { let name: String, price: Int }
struct Team { let rooms: [Room] }
struct Tour { let teams: [Team] }

func total(_ tour: Tour) -> Int {
    var sum = 0
    for team in tour.teams {
        for room in team.rooms { sum += room.price }
    }
    return sum
}
let hue = Tour(teams: [
    Team(rooms: [Room(name: "101", price: 500_000),
                 Room(name: "201", price: 800_000)]),
    Team(rooms: [Room(name: "301", price: 2_000_000)])
])
print(vnd(total(hue)))`, `
Tuần này có hai yêu cầu mới. Trưởng đoàn muốn ở riêng một phòng, không thuộc nhóm nào. Còn một công ty muốn gom ba đoàn vào chung một hoá đơn.

Yêu cầu đầu buộc bạn dựng một nhóm giả chỉ có đúng một phòng. Yêu cầu sau buộc bạn thêm kiểu «Company» và một vòng lặp nữa. Hàm đếm phòng và hàm in danh sách cũng có sẵn hai vòng lặp y như vậy, nên phải sửa theo.`],
      v: mix_('Hỏi tổng tiền phải viết mấy vòng lặp?', [['Hoá đơn của', ['một nhóm', 'một đoàn', 'một công ty'], 1], ['Cách viết', ['mỗi tầng một kiểu', 'một kiểu cho mọi tầng'], 0]], (d, one) => {
        const n = d + 1, names = ['team', 'tour', 'company'];
        return { defs: [['Số tầng', String(n), C.amber], ['Số kiểu', String(one ? 2 : n + 1), !one && n > 2 ? C.red : C.sage], ['Số vòng lặp', String(one ? 1 : n), !one && n > 2 ? C.red : C.sage, 1]],
          n: one ? 'Bao nhiêu tầng cũng chỉ hai kiểu và một vòng lặp. Bước sau bạn viết như vậy.' : n > 2 ? 'Mỗi tầng thêm một kiểu và một vòng lặp, ở mọi hàm đọc dữ liệu này.' : 'Ít tầng thì viết thế này vẫn dễ đọc.',
          o: one ? 'parts.reduce(0) { $0 + $1.total }' : Array.from({ length: n }, (_, i) => '  '.repeat(i) + `for ${i === n - 1 ? 'room' : names[n - 2 - i]} in ${i ? names[n - 1 - i] : names[d]}.${i === n - 1 ? 'rooms' : names[n - 2 - i] + 's'} {`).join('\n') };
      }, { lines: 3 }) },
    { t: 'Cho phòng và nhóm làm theo cùng một protocol', s: 'Chung một protocol', g: 'm', src: ['rg-composite', 'chay'], new: { composite: 'Kiểu chứa nhiều phần tử mà chính nó cũng dùng được như một phần tử, nhờ có cùng protocol.', leaf: 'Phần tử ở cuối nhánh cây, không chứa phần tử nào khác.', recursion: 'Cách viết hàm tự gọi lại chính nó trên phần dữ liệu nhỏ hơn, tới khi gặp phần tử cuối thì dừng.' }, d: [`
Bạn cho cả phòng lẫn nhóm trả lời được cùng một câu hỏi, là «total». Bên trong, nhóm chứa những phần tử biết trả lời câu hỏi đó, chứ không ghi rõ đó là phòng hay nhóm:`, swift({ title: 'Trưởng đoàn đứng ngang hàng với cả một nhóm', run: '2.000.000đ\n1.300.000đ\n3.300.000đ' })`
protocol Stay { var total: Int { get } }

struct Room: Stay {
    let name: String, price: Int
    var total: Int { price }
}
struct RoomGroup: Stay {
    let name: String, parts: [any Stay]
    var total: Int { parts.reduce(0) { $0 + $1.total } }
}
let leader = Room(name: "301", price: 2_000_000)
let team = RoomGroup(name: "Nhóm 1", parts: [
    Room(name: "101", price: 500_000),
    Room(name: "201", price: 800_000)
])
let tour = RoomGroup(name: "Đoàn Huế", parts: [leader, team])

for stay in [leader, team, tour] as [any Stay] {
    print(vnd(stay.total))
}`, `
Kiểu chứa nhiều phần tử, mà chính nó cũng dùng được như một phần tử, gọi là **composite**. Phần tử cuối nhánh như «Room» gọi là **leaf**. Hoá đơn của công ty giờ là thêm một «RoomGroup» nữa, bạn không viết thêm kiểu hay vòng lặp nào.

Khi nhóm tính «total», nó gọi «total» của từng phần bên trong. Phần nào lại là nhóm thì nó gọi tiếp vào trong nữa, cho tới khi gặp phòng. Cách viết này gọi là đệ quy (**recursion**).

~ Quầy muốn biết cả công ty trả bao nhiêu thì hỏi từng trưởng đoàn. Trưởng đoàn hỏi từng trưởng nhóm, trưởng nhóm hỏi từng phòng, rồi con số được cộng ngược lên. Không ai phải biết công ty có mấy tầng.`],
      v: ['tree', { title: 'Lời hỏi đi xuống, con số đi lên', tree: ['Công ty', [['Đoàn Huế', [['P.301', 2000000], ['Nhóm 1', [['P.101', 500000], ['P.201', 800000]]]]], ['P.102', 500000]]], ask: ['Công ty', 'Nhóm 1'], fmt: v => `${String(v / 1e6).replace('.', ',')} triệu`,
        leaf: (n, v) => `${n} là phòng, nên trả lời ngay giá của nó, ${v}.`, node: (n, k) => `${n} chưa biết con số nào. Nó đi hỏi ${k} phần bên trong.`, done: (n, v) => `${n} đã có đủ câu trả lời, cộng lại được ${v}.` }] },
    { t: 'Viết cây bằng enum khi các loại đã cố định', s: 'Viết cây bằng enum', g: 'm', src: ['sb-enum', 'chay'], d: [`
Nếu bạn biết chắc cây chỉ có vài loại phần tử thì enum gọn hơn. Ở đây có thêm loại thứ ba là giảm giá cho cả một phần:`, swift({ title: 'Ba loại phần tử trong một enum', run: '1.300.000đ\n1.170.000đ' })`
indirect enum Stay {
    case room(String, price: Int)
    case group(String, [Stay])
    case discount(Stay, percent: Int)

    var total: Int {
        switch self {
        case let .room(_, price): price
        case let .group(_, parts):
            parts.reduce(0) { $0 + $1.total }
        case let .discount(stay, percent):
            stay.total * (100 - percent) / 100
        }
    }
}
let team = Stay.group("Nhóm 1", [
    .room("101", price: 500_000),
    .room("201", price: 800_000)
])
print(vnd(team.total))
print(vnd(Stay.discount(team, percent: 10).total))`, `
Chữ «indirect» có mặt vì case «discount» chứa thẳng một «Stay» khác. Nếu giá trị nằm trọn bên trong nhau thì compiler không tính nổi kiểu này lớn bao nhiêu. «indirect» bảo nó cất phần bên trong ở nơi khác và chỉ giữ địa chỉ. Case «group» thì không cần, vì mảng vốn đã làm như vậy.

Chọn cách nào tuỳ bạn sắp phải thêm điều gì:

${grid('Sắp phải thêm|Viết bằng protocol|Viết bằng enum', [
  ['Một loại phần tử', 'Viết thêm một kiểu, không sửa kiểu cũ', 'Sửa enum và mọi «switch», compiler chỉ ra đủ'],
  ['Một phép tính', 'Sửa protocol rồi sửa mọi kiểu', 'Viết thêm một hàm'],
  ['Loại do app khác thêm', 'Được', 'Không được']], 'Chọn protocol hay enum theo thứ sắp phải thêm')}`, `
<p>Cách chọn này giống ở ${to('solid-soi-4', 'chương 3')}, vì cây chỉ là một nhóm kiểu biết chứa lẫn nhau.</p>`],
      v: ripple('Yêu cầu mới phải sửa bao nhiêu phần?', ['Thêm giường phụ', 'Đếm số phòng'], {
        'Protocol': ['Stay Room RoomGroup ExtraBed', ['+3', '0 1 2'], ['Bạn viết thêm «ExtraBed» có «total» của riêng nó. Ba phần cũ giữ nguyên.', '«Stay» có thêm «count», nên kiểu nào cũng phải viết thêm.']],
        'Enum': ['Các_case total count', ['0 1', '+2'], ['Thêm một case, rồi sửa «total» vì compiler báo «switch» còn thiếu.', 'Bạn viết thêm «count». Các case và «total» giữ nguyên.']] }, undefined, 'Phần') },
    { t: 'Màn hình SwiftUI cũng là một cây', s: 'Cây View', g: 'c', src: ['ap-view', 'ap-layout', 'ap-listtree', 'ap-subviews'], d: [`
Bạn viết «VStack» chứa một «Text» và một «VStack» khác, rồi lại đặt cả cụm vào một «VStack» nữa. «VStack» chứa nhiều View mà chính nó cũng là một View, nên nó là composite.

Khi cần biết màn hình cao bao nhiêu, «VStack» ngoài cùng hỏi kích thước từng View con. View con nào lại chứa View khác thì nó hỏi tiếp, y như cách tính tiền cả đoàn. Bên UIKit cũng vậy, mỗi «UIView» có một mảng «subviews», và mỗi phần tử trong đó lại là một «UIView».

Dữ liệu của bạn có hình cây thì SwiftUI vẽ được luôn. Bạn chỉ cho «List» biết phải tìm các phần con ở thuộc tính nào:`, swift({ title: 'Danh sách mở ra được nhiều tầng', lib: 1 })`
import SwiftUI

struct Area: Identifiable {
    let id = UUID()
    let name: String
    var parts: [Area]?  // nil là không mở ra được
}
struct ContentView: View {
    let areas = [
        Area(name: "Tầng 1", parts: [
            Area(name: "Phòng 101"), Area(name: "Phòng 102")
        ]),
        Area(name: "Hồ bơi")
    ]
    var body: some View {
        List(areas, children: \.parts) { Text($0.name) }
    }
}`, `
Kiểu «Area» chứa một mảng «Area», nên bao nhiêu tầng cũng khai báo được. Hàng nào có phần con thì tự có mũi tên để mở ra.`],
      v: ['tree', { title: 'Màn chi tiết phòng cao bao nhiêu?', tree: ['VStack', [['Ảnh', 200], ['Cụm chữ', [['Tên phòng', 24], ['Giá', 20]]], ['Nút Đặt', 44]]], ask: ['VStack'], fmt: v => `cao ${v}`, icons: [() => DEV.list(C.lav), () => card('', C.sage)],
        leaf: (n, v) => `${n} tự biết kích thước của mình, ${v}.`, node: (n, k) => `${n} hỏi ${k} View con xem mỗi View cao bao nhiêu.`, done: (n, v) => `${n} xếp các View con thành cột, nên cộng lại ${v}. Ví dụ này để khoảng cách giữa chúng bằng 0.` }] },
    { t: 'Tìm và đếm phòng ở mọi tầng', s: 'Tìm ở mọi tầng', g: 'm', src: ['rg-composite', 'chay'], d: [`
Cây xong rồi thì câu hỏi nào cũng kéo tới. Khách sạn hỏi có bao nhiêu phòng, phòng nào dưới một triệu, phòng nào đắt nhất. Viết mỗi câu một hàm đệ quy thì được, nhưng có cách gọn hơn. Bạn viết đúng một hàm trải cây ra thành mảng phẳng:`, swift({ title: 'Đệ quy một lần, sau đó là mảng thường', run: '3\n["101", "201"]\n301' })`
protocol Stay { var rooms: [Room] { get } }

struct Room: Stay {
    let name: String, price: Int
    var rooms: [Room] { [self] }
}
struct RoomGroup: Stay {
    let name: String, parts: [any Stay]
    var rooms: [Room] { parts.flatMap { $0.rooms } }
}
let team = RoomGroup(name: "Nhóm 1", parts: [
    Room(name: "101", price: 500_000),
    Room(name: "201", price: 800_000)
])
let tour = RoomGroup(name: "Đoàn Huế", parts: [
    Room(name: "301", price: 2_000_000), team
])
let rooms = tour.rooms
print(rooms.count)
print(rooms.filter { $0.price < 1_000_000 }.map(\.name))
print(rooms.max { $0.price < $1.price }!.name)`, `
Phòng trả về mảng chỉ có chính nó. Nhóm thì gộp mảng của các phần bên trong lại bằng «flatMap». Từ đó trở đi, mọi câu hỏi là việc của «filter», «map» và «max» mà bạn đã quen.

Cách này làm mất thông tin phòng nào thuộc nhóm nào. Nếu câu hỏi cần tới nhóm, như “phòng 201 nằm trong đoàn nào”, thì bạn vẫn phải viết hàm đệ quy riêng.`],
      v: mix_('Hỏi cây một câu, nhận về một mảng', [['Hỏi từ', ['Công ty', 'Đoàn Huế', 'Nhóm 1'], 0], ['Câu hỏi', ['mọi phòng', 'dưới 1 triệu', 'đắt nhất'], 0]], (f, q) => {
        const all = [['301', 2e6], ['101', 5e5], ['201', 8e5], ['102', 5e5]], mine = f === 0 ? all : f === 1 ? all.slice(0, 3) : all.slice(1, 3), top = Math.max(...mine.map(r => r[1])), hit = mine.filter(r => q === 0 || (q === 1 ? r[1] < 1e6 : r[1] === top)), who = ['company', 'tour', 'team'][f];
        return { defs: all.map(r => [`Phòng ${r[0]}`, hit.includes(r) ? `${String(r[1] / 1e6).replace('.', ',')} triệu` : null, C.sage, hit.includes(r)]), rods: [],
          n: `${['Công ty gộp phòng của đoàn Huế và phòng 102 đặt lẻ.', 'Đoàn Huế gộp phòng của trưởng đoàn với hai phòng của nhóm 1.', 'Nhóm 1 chỉ có hai phòng.'][f]} ${['Bạn nhận về đủ mọi phòng.', 'Rồi «filter» bỏ những phòng từ một triệu trở lên.', 'Rồi «max» chọn ra phòng giá cao nhất.'][q]}`,
          o: `${who}.rooms${['', '\n  .filter { $0.price < 1_000_000 }', '\n  .max { $0.price < $1.price }'][q]}\n→ ${hit.map(r => r[0]).join(', ')}` };
      }, { lines: 3 }) },
    { t: 'Cây nối thành vòng thì app dừng', s: 'Cây nối thành vòng', g: 't', src: ['rg-composite', 'ap-badaccess', 'chay'], new: { 'stack overflow': 'Lỗi làm app dừng khi các hàm gọi lồng nhau quá sâu, dùng hết phần bộ nhớ dành cho lời gọi hàm.' }, d: [`
Nhóm trong các bước trước là «struct», nên thêm một nhóm vào nhóm khác là thêm một bản chép, không bao giờ thành vòng. Đổi sang «class» thì khác. Chỉ cần ai đó kéo công ty thả vào một nhóm con của chính nó:`, swift({ title: 'Công ty hỏi nhà An, nhà An lại hỏi công ty', crash: 1 })`
final class RoomGroup {
    let name: String, rooms: Int
    var parts: [RoomGroup] = []
    init(_ name: String, rooms: Int) {
        self.name = name
        self.rooms = rooms
    }
    var total: Int {
        rooms + parts.reduce(0) { $0 + $1.total }
    }
}
let company = RoomGroup("Công ty", rooms: 3)
let family = RoomGroup("Nhà An", rooms: 2)
company.parts.append(family)
family.parts.append(company)  // nối thành vòng
print(company.total)`, `
Mỗi lời gọi hàm chiếm một phần bộ nhớ, và phần này có hạn. Hai nhóm cứ hỏi qua hỏi lại thì hết chỗ, và app dừng. Lỗi này tên là **stack overflow**, nhưng Xcode chỉ hiện «EXC_BAD_ACCESS». Bạn nhận ra nó nhờ một hàm lặp lại hàng nghìn lần trong danh sách lời gọi.

Bạn chặn từ lúc thêm, bằng cách hỏi xem nhóm sắp thêm có đang chứa mình không. Bài tập khó của chương này viết phần đó.

@ Bình luận trả lời nhau quá sâu cũng là một cái cây. Server gửi về nghìn tầng thì app có thể dừng, hoặc thụt lề tới mức không còn chỗ cho chữ. Nhiều app chỉ hiện vài tầng rồi có nút “Xem thêm”.

# Dữ liệu luôn có đúng hai tầng, như tầng lầu và phòng, thì hai mảng lồng nhau dễ đọc hơn. Composite đáng viết khi số tầng thay đổi theo dữ liệu.`],
      v: deps('Vì sao tính tổng mãi không xong?', 'hop1=Công_ty hop2=Đoàn_Huế / . hop3=Nhóm_1', {
        'Chưa chặn': [['Công ty chứa đoàn Huế, đoàn Huế chứa nhóm 1. Tới đây dữ liệu vẫn là một cái cây.', 'hop1>hop2 chứa; hop2>hop3 chứa', { kv: [['Số lần gọi total', '3']] }],
          ['Có người kéo công ty thả vào nhóm 1. Ba nhóm giờ nối thành một vòng.', 'hop1>hop2 chứa; hop2>hop3 chứa; hop3!hop1 chứa', { kv: [['Số lần gọi total', 'chưa hỏi']] }],
          ['Hỏi tổng tiền thì công ty hỏi đoàn Huế, đoàn hỏi nhóm 1, nhóm 1 lại hỏi công ty.', 'hop1!hop2 hỏi; hop2!hop3 hỏi; hop3!hop1 hỏi', { tag: { hop1: ['bị hỏi lần 2', 'bad'] }, kv: [['Số lần gọi total', 'tăng mãi', 1]] }]],
        'Chặn lúc thêm': [['Công ty đang chứa đoàn Huế và nhóm 1.', 'hop1>hop2 chứa; hop2>hop3 chứa', { kv: [['Kết quả', 'vẫn là cây']] }],
          ['Trước khi nhận công ty vào, nhóm 1 hỏi xem công ty có đang chứa mình không.', 'hop1>hop2 chứa; hop2>hop3 chứa; hop3>hop1 hỏi', { hot: 'hop3', kv: [['Kết quả', 'đang kiểm']] }],
          ['Có, nên nhóm 1 từ chối và báo lỗi. Cây giữ nguyên như cũ.', 'hop1>hop2 chứa; hop2>hop3', { tag: { hop3: ['từ chối', 'fin'] }, kv: [['Kết quả', 'vẫn là cây', 1]] }]] }) }
  ],
  quiz: [
    { q: 'Công ty có thêm một tầng “khu vực” đứng trên các đoàn. Với «Stay» và «RoomGroup», bạn viết thêm gì để có tổng tiền?', a: ['Kiểu «Region» có vòng lặp của riêng nó', 'Chỉ tạo một «RoomGroup» chứa các đoàn', 'Câu «if» kiểm xem phần tử là phòng hay nhóm'], c: 1, g: 0, at: 2, w: 'Nhóm chỉ hỏi «total» của những phần bên trong, không quan tâm bên trong là gì. Vì vậy thêm bao nhiêu tầng cũng chỉ là lồng thêm nhóm.' },
    { q: 'Thư viện của bạn vẽ sơ đồ khách sạn. Các app dùng nó sẽ tự thêm loại phòng riêng. Bạn viết cây bằng gì?', a: ['Enum có «indirect»', 'Ba mảng lồng nhau', 'Protocol'], c: 2, g: 1, at: 3, w: 'App khác không thêm được case vào enum của bạn, còn viết thêm một kiểu làm theo protocol thì được. Enum hợp khi mọi loại nằm trong tay bạn.' },
    { q: 'App dừng lúc tính tổng tiền, và stack trace lặp lại một hàm hàng nghìn lần. Bạn kiểm điều gì trước?', a: ['Nhóm nào đang chứa lại chính nó', 'Phòng nào còn để trống phần giá tiền', 'Hàm này đang chạy trên thread nào'], c: 0, g: 2, at: 6, w: 'Một hàm lặp lại hàng nghìn lần là dấu hiệu của đệ quy không có điểm dừng. Cây có vòng là lý do hay gặp nhất, nhất là khi nhóm được viết bằng «class».' },
    { q: 'Đồng nghiệp viết bốn hàm đệ quy trên cùng một cây, để đếm phòng, tìm phòng rẻ, lấy tên và tìm giá cao nhất. Bạn góp ý thế nào?', g: 0, at: 5, own: 'Nên viết một thuộc tính «rooms» trải cây thành mảng phẳng, đệ quy đúng một lần ở đó. Bốn câu hỏi kia còn lại một dòng mỗi câu, dùng «count», «filter», «map» và «max». Chỉ những câu cần biết phòng nằm trong nhóm nào mới phải viết hàm đệ quy riêng.' },
    { q: 'Nơi ghép app đổi từ «RoomPhoto» sang «PhotoProxy». Màn hình đang nhận «any Photo» phải sửa gì?', old: 'proxy', at: 2, a: ['Gọi thêm «load()» trước khi hiện', 'Đổi kiểu biến thành «PhotoProxy»', 'Giữ nguyên như cũ'], c: 2, w: 'Proxy có cùng protocol với ảnh thật, nên nơi dùng không biết nó đang cầm bản nào. Đó cũng là lý do bạn đổi qua đổi lại được ở một nơi duy nhất.' }
  ]
}
);

Object.assign(EX, {
'adapter': [
  ex('Đưa SDK đo lường ra khỏi hai màn hình', [EASY, 0], `
Hai màn hình gọi thẳng «Tracker» của hãng, và mỗi nơi tự gõ tên sự kiện. Bạn viết protocol «Analytics» theo lời của app rồi bọc SDK lại, sao cho **hai màn hình không còn chữ «Tracker» nào**. Kết quả in ra giữ nguyên.`,
    'App muốn nói “khách vừa mở phòng 201”, nên protocol có thể có hàm «roomOpened(_:)» và «roomBooked(_:)».', `
Tên sự kiện như «mo_phong» giờ chỉ nằm trong adapter, nên không còn cảnh mỗi màn hình gõ một kiểu. Muốn đổi sang hãng đo lường khác, bạn viết thêm một adapter và không động tới màn hình nào.`,
    swift({ title: 'Đề bài', run: 'Tracker: mo_phong 201\nTracker: dat_phong 201' })`
enum Tracker {  // SDK, không sửa được
    static func logEvent(_ name: String,
                         params: [String: String]) {
        print("Tracker:", name, params["phong"] ?? "-")
    }
}
struct RoomScreen {
    func open(_ room: String) {
        Tracker.logEvent("mo_phong", params: ["phong": room])
    }
}
struct BookingScreen {
    func book(_ room: String) {
        Tracker.logEvent("dat_phong", params: ["phong": room])
    }
}
RoomScreen().open("201")
BookingScreen().book("201")`,
    swift({ title: 'Lời giải', run: 'Tracker: mo_phong 201\nTracker: dat_phong 201' })`
enum Tracker {  // SDK, không sửa được
    static func logEvent(_ name: String,
                         params: [String: String]) {
        print("Tracker:", name, params["phong"] ?? "-")
    }
}
protocol Analytics {
    func roomOpened(_ room: String)
    func roomBooked(_ room: String)
}
struct TrackerAdapter: Analytics {
    func roomOpened(_ room: String) {
        log("mo_phong", room)
    }
    func roomBooked(_ room: String) {
        log("dat_phong", room)
    }
    private func log(_ event: String, _ room: String) {
        Tracker.logEvent(event, params: ["phong": room])
    }
}
struct RoomScreen {
    let analytics: any Analytics
    func open(_ room: String) { analytics.roomOpened(room) }
}
struct BookingScreen {
    let analytics: any Analytics
    func book(_ room: String) { analytics.roomBooked(room) }
}
let analytics = TrackerAdapter()
RoomScreen(analytics: analytics).open("201")
BookingScreen(analytics: analytics).book("201")`),
  ex('Đổi “Lỗi 51” thành câu khách hiểu được', [MID, 1], `
Khách đang nhận những dòng như «Lỗi 51». Bạn cho adapter ném ra một lỗi do app đặt tên, rồi để màn hình viết câu cho từng trường hợp. Màn hình **chỉ được biết** một protocol của app. Mã 51 là **thẻ không đủ tiền**, mã 24 là **khách tự huỷ**, còn mã khác thì mời khách thử lại sau.`,
    'Hai phần tách nhau: adapter đổi con số thành một «case», còn màn hình đổi «case» thành câu tiếng Việt.', `
Màn hình không cần biết con số 51 từ đâu ra. Khi chuyển sang hãng khác, nơi hết tiền là mã 116 chẳng hạn, bạn chỉ sửa bảng dịch trong adapter mới.`,
    swift({ title: 'Đề bài', run: 'Lỗi 51\nLỗi 24\nLỗi 99' })`
struct VendorPay {  // SDK, không sửa được
    let answer: Int
    func charge(minorUnits: Int) -> Int { answer }
}
struct PayScreen {
    let sdk: VendorPay
    func tap() {
        let code = sdk.charge(minorUnits: 80_000_000)
        print(code == 0 ? "Đã trả tiền" : "Lỗi \(code)")
    }
}
for answer in [51, 24, 99] {
    PayScreen(sdk: VendorPay(answer: answer)).tap()
}`,
    swift({ title: 'Lời giải', run: 'Thẻ không đủ tiền, bạn thử thẻ khác nhé\nBạn đã huỷ, chưa trừ tiền\nChưa trả được, bạn thử lại sau ít phút' })`
struct VendorPay {  // SDK, không sửa được
    let answer: Int
    func charge(minorUnits: Int) -> Int { answer }
}
enum PayError: Error {
    case notEnoughMoney, cancelled, other(Int)
}
protocol Payment {
    func pay(_ amount: Int) throws(PayError)
}

struct VendorAdapter: Payment {
    let sdk: VendorPay
    func pay(_ amount: Int) throws(PayError) {
        switch sdk.charge(minorUnits: amount * 100) {
        case 0: return
        case 51: throw .notEnoughMoney
        case 24: throw .cancelled
        case let code: throw .other(code)
        }
    }
}
struct PayScreen {
    let payment: any Payment
    func tap() {
        do {
            try payment.pay(800_000)
            print("Đã trả tiền")
        } catch {
            switch error {
            case .notEnoughMoney:
                print("Thẻ không đủ tiền, bạn thử thẻ khác nhé")
            case .cancelled:
                print("Bạn đã huỷ, chưa trừ tiền")
            case .other:
                print("Chưa trả được, bạn thử lại sau ít phút")
            }
        }
    }
}
for answer in [51, 24, 99] {
    let sdk = VendorPay(answer: answer)
    PayScreen(payment: VendorAdapter(sdk: sdk)).tap()
}`),
  ex('Chữa nút Trả tiền quay mãi khi khách huỷ', [HARD, 1], `
Khách trả tiền thì mọi việc êm, còn khách bấm Huỷ thì chương trình **đợi mãi không xong**. Bạn tìm nhánh bị quên trong adapter và cho nó báo về một lỗi, để màn hình in được “Khách đã huỷ”.`,
    'Đếm xem SDK có mấy đường báo về, rồi đếm xem adapter gọi «resume» ở mấy nơi.', `
Hai closure mà chỉ một nơi gọi «resume» là dấu hiệu dễ soát nhất. Lúc chạy, Swift có in ra dòng nhắc «leaked its continuation». Khi thấy nút quay mãi, bạn mở phần log của Xcode và tìm dòng đó đầu tiên.`,
    swift({ title: 'Đề bài', hang: 1, now: 'Khách huỷ thì chương trình đứng đợi, không in ra dòng nào nữa' })`
struct VendorSheet: Sendable {  // màn hình trả tiền của SDK
    let tap: String
    func show(onDone: @Sendable (String) -> Void,
              onCancel: @Sendable () -> Void) {
        if tap == "Huỷ" {
            onCancel()
        } else {
            onDone("TX-9")
        }
    }
}
func pay(_ sheet: VendorSheet) async throws -> String {
    try await withCheckedThrowingContinuation { next in
        sheet.show(onDone: { next.resume(returning: $0) },
                   onCancel: { print("khách bấm Huỷ") })
    }
}
print(try await pay(VendorSheet(tap: "Trả tiền")))
print(try await pay(VendorSheet(tap: "Huỷ")))`,
    swift({ title: 'Lời giải', run: 'TX-9\nKhách đã huỷ' })`
struct VendorSheet: Sendable {  // màn hình trả tiền của SDK
    let tap: String
    func show(onDone: @Sendable (String) -> Void,
              onCancel: @Sendable () -> Void) {
        if tap == "Huỷ" {
            onCancel()
        } else {
            onDone("TX-9")
        }
    }
}
struct Cancelled: Error {}

func pay(_ sheet: VendorSheet) async throws -> String {
    try await withCheckedThrowingContinuation { next in
        sheet.show(onDone: { next.resume(returning: $0) },
                   onCancel: { next.resume(throwing: Cancelled()) })
    }
}
print(try await pay(VendorSheet(tap: "Trả tiền")))
do {
    print(try await pay(VendorSheet(tap: "Huỷ")))
} catch is Cancelled {
    print("Khách đã huỷ")
}`)
],
'facade': [
  ex('Nhận phòng bằng một lời gọi', [EASY, 0], `
Khách nhận phòng qua điện thoại thì lên tới nơi thấy tối om, vì nhánh đó **quên bật điện**. Bạn gom ba bước vào một hàm, rồi cho cả hai nơi cùng gọi hàm đó.`,
    'Viết «CheckInDesk» có hàm «checkIn(_:)» gọi đủ ba phần. Hai hàm cũ chỉ còn một dòng.', `
Bạn sửa được lỗi mà không cần dò từng nơi gọi. Tuần sau khách sạn thêm bước thứ tư, như bật máy lạnh trước, thì cũng chỉ có một hàm phải mở.`,
    swift({ title: 'Đề bài', run: 'làm thẻ 101\nbật điện 101\nxếp tủ lạnh 101\nlàm thẻ 201\nxếp tủ lạnh 201' })`
struct KeyMaker {
    func make(_ room: String) { print("làm thẻ \(room)") }
}
struct Power {
    func on(_ room: String) { print("bật điện \(room)") }
}
struct Minibar {
    func fill(_ room: String) {
        print("xếp tủ lạnh \(room)")
    }
}

func arriveAtDesk(_ room: String) {
    KeyMaker().make(room)
    Power().on(room)
    Minibar().fill(room)
}
func arriveByPhone(_ room: String) {
    KeyMaker().make(room)
    Minibar().fill(room)
}
arriveAtDesk("101")
arriveByPhone("201")`,
    swift({ title: 'Lời giải', run: 'làm thẻ 101\nbật điện 101\nxếp tủ lạnh 101\nlàm thẻ 201\nbật điện 201\nxếp tủ lạnh 201' })`
struct KeyMaker {
    func make(_ room: String) { print("làm thẻ \(room)") }
}
struct Power {
    func on(_ room: String) { print("bật điện \(room)") }
}
struct Minibar {
    func fill(_ room: String) {
        print("xếp tủ lạnh \(room)")
    }
}

struct CheckInDesk {
    func checkIn(_ room: String) {
        KeyMaker().make(room)
        Power().on(room)
        Minibar().fill(room)
    }
}
func arriveAtDesk(_ room: String) {
    CheckInDesk().checkIn(room)
}
func arriveByPhone(_ room: String) {
    CheckInDesk().checkIn(room)
}

arriveAtDesk("101")
arriveByPhone("201")`),
  ex('Gửi tin nhắn qua một SDK ba bước', [MID, 0], `
SDK gửi tin bắt bạn mở kết nối, gửi, rồi đóng. Nó còn đòi số điện thoại dạng «+84…», trong khi app lưu dạng «09…». Bạn viết «Texting» có đúng một hàm «send(_:to:)» lo cả hai chuyện, và **gửi hỏng thì vẫn phải đóng kết nối**.`,
    'Có một từ khoá của Swift chạy đoạn dọn dẹp khi thoát khỏi hàm, dù thoát bình thường hay vì lỗi.', `
«Texting» vừa gom ba bước như facade, vừa đổi dạng số điện thoại như adapter. Nhờ «defer», đường lỗi và đường thuận lợi cùng đi qua một nhánh dọn dẹp.`,
    swift({ title: 'Đề bài', run: 'mở kết nối\nKhông gửi được\nmở kết nối\nKhông gửi được' })`
final class TextSDK {  // không sửa được
    struct BadNumber: Error {}
    func open() { print("mở kết nối") }
    func push(_ text: String, _ number: String) throws {
        guard number.hasPrefix("+84")
        else { throw BadNumber() }
        print("gửi \(number): \(text)")
    }
    func close() { print("đóng kết nối") }
}
func notify(_ number: String, _ text: String) {
    let sdk = TextSDK()
    do {
        sdk.open()
        try sdk.push(text, number)
        sdk.close()
    } catch { print("Không gửi được") }
}
// dạng app đang lưu
notify("0903111222", "Phòng đã sẵn sàng")
// số sai, gửi hỏng thật
notify("lễ tân", "Phòng đã sẵn sàng")`,
    swift({ title: 'Lời giải', run: 'mở kết nối\ngửi +84903111222: Phòng đã sẵn sàng\nđóng kết nối\nmở kết nối\nđóng kết nối\nKhông gửi được' })`
final class TextSDK {  // không sửa được
    struct BadNumber: Error {}
    func open() { print("mở kết nối") }
    func push(_ text: String, _ number: String) throws {
        guard number.hasPrefix("+84")
        else { throw BadNumber() }
        print("gửi \(number): \(text)")
    }
    func close() { print("đóng kết nối") }
}
struct Texting {
    func send(_ text: String, to number: String) throws {
        let sdk = TextSDK()
        sdk.open()
        defer { sdk.close() }  // lỗi hay không cũng chạy
        try sdk.push(text, international(number))
    }
    private func international(_ number: String) -> String {
        number.hasPrefix("0") ? "+84" + number.dropFirst() : number
    }
}
func notify(_ number: String, _ text: String) {
    do { try Texting().send(text, to: number) }
    catch { print("Không gửi được") }
}
// dạng app đang lưu
notify("0903111222", "Phòng đã sẵn sàng")
// số sai, gửi hỏng thật
notify("lễ tân", "Phòng đã sẵn sàng")`),
  ex('Tách HotelManager để màn gọi xe nhẹ bớt', [HARD, 2], `
Khách chỉ bấm gọi xe, mà app mở cả cổng thanh toán lẫn máy chủ email. Bạn tách «HotelManager» theo nơi dùng, sao cho màn gọi xe **chỉ tạo đúng phần nó cần**, còn màn đặt phòng vẫn chạy như cũ.`,
    'Nhìn từng hàm và hỏi màn hình nào gọi nó. Mỗi nhóm hàm thành một kiểu riêng, giữ đúng object mà nhóm đó dùng tới.', `
Bạn vừa làm cho màn gọi xe mở nhanh hơn mà không tối ưu dòng nào, chỉ nhờ nó thôi giữ những object không dùng. Bài test của màn này cũng không còn mở cổng thanh toán thật.`,
    swift({ title: 'Đề bài', run: 'mở cổng thanh toán\nnối máy chủ email\nxe tới lúc 9 giờ\nghi tiền xe vào hoá đơn' })`
struct CardGate {
    init() { print("mở cổng thanh toán") }
    func charge(_ amount: Int) {
        print("thu \(vnd(amount))")
    }
}
struct MailServer {
    init() { print("nối máy chủ email") }
    func send(_ guest: String) {
        print("gửi email cho \(guest)")
    }
}
struct TaxiLine {
    func call(at hour: Int) {
        print("xe tới lúc \(hour) giờ")
    }
}
struct RoomBill {
    func add(_ item: String) { print("ghi \(item) vào hoá đơn") }
}
struct HotelManager {
    let gate = CardGate(), mail = MailServer()
    let taxi = TaxiLine(), bill = RoomBill()
    func book(for guest: String, price: Int) {
        gate.charge(price)
        mail.send(guest)
    }
    func ride(at hour: Int) {
        taxi.call(at: hour)
        bill.add("tiền xe")
    }
}
struct ServiceScreen {
    let hotel: HotelManager
    func tapRide() { hotel.ride(at: 9) }
}
ServiceScreen(hotel: HotelManager()).tapRide()`,
    swift({ title: 'Lời giải', run: 'xe tới lúc 9 giờ\nghi tiền xe vào hoá đơn\nmở cổng thanh toán\nnối máy chủ email\nthu 800.000đ\ngửi email cho Lan' })`
struct CardGate {
    init() { print("mở cổng thanh toán") }
    func charge(_ amount: Int) {
        print("thu \(vnd(amount))")
    }
}
struct MailServer {
    init() { print("nối máy chủ email") }
    func send(_ guest: String) {
        print("gửi email cho \(guest)")
    }
}
struct TaxiLine {
    func call(at hour: Int) {
        print("xe tới lúc \(hour) giờ")
    }
}
struct RoomBill {
    func add(_ item: String) { print("ghi \(item) vào hoá đơn") }
}
struct Concierge {
    let taxi = TaxiLine(), bill = RoomBill()
    func ride(at hour: Int) {
        taxi.call(at: hour)
        bill.add("tiền xe")
    }
}
struct BookingDesk {
    let gate = CardGate(), mail = MailServer()
    func book(for guest: String, price: Int) {
        gate.charge(price)
        mail.send(guest)
    }
}
struct ServiceScreen {
    let concierge: Concierge
    func tapRide() { concierge.ride(at: 9) }
}
ServiceScreen(concierge: Concierge()).tapRide()
BookingDesk().book(for: "Lan", price: 800_000)`)
],
'decorator': [
  ex('Đếm số lần gọi server mà không sửa RealAPI', [EASY, 0], `
Sếp hỏi mở màn hình chính thì app gọi server mấy lần. Bạn viết «CountedAPI» bọc quanh «RealAPI» để đếm, **không sửa** «RealAPI» và «HomeScreen».`,
    'Vì phải giữ một con số đổi được và được gọi từ nhiều nơi, «CountedAPI» nên là «actor», giống «CachedAPI» trong bài.', `
Bài test cũng dùng được lớp này để chắc rằng màn hình không gọi thừa. Đếm xong thì bỏ lớp bọc ra, app trở lại như chưa có gì.`,
    swift({ title: 'Đề bài', run: 'chưa biết đã gọi mấy lần' })`
protocol RoomAPI: Sendable {
    func rooms(in city: String) async -> [String]
}
struct RealAPI: RoomAPI {
    func rooms(in city: String) async -> [String] {
        ["101", "201"]
    }
}
struct HomeScreen {
    let api: any RoomAPI
    func open() async {
        _ = await api.rooms(in: "Huế")
        _ = await api.rooms(in: "Đà Nẵng")
        _ = await api.rooms(in: "Huế")
    }
}
await HomeScreen(api: RealAPI()).open()
print("chưa biết đã gọi mấy lần")`,
    swift({ title: 'Lời giải', run: 'đã gọi 3 lần' })`
protocol RoomAPI: Sendable {
    func rooms(in city: String) async -> [String]
}
struct RealAPI: RoomAPI {
    func rooms(in city: String) async -> [String] {
        ["101", "201"]
    }
}
struct HomeScreen {
    let api: any RoomAPI
    func open() async {
        _ = await api.rooms(in: "Huế")
        _ = await api.rooms(in: "Đà Nẵng")
        _ = await api.rooms(in: "Huế")
    }
}
actor CountedAPI: RoomAPI {
    let inner: any RoomAPI
    private(set) var count = 0
    init(_ inner: any RoomAPI) { self.inner = inner }

    func rooms(in city: String) async -> [String] {
        count += 1
        return await inner.rooms(in: city)
    }
}
let api = CountedAPI(RealAPI())
await HomeScreen(api: api).open()
print("đã gọi \(await api.count) lần")`),
  ex('Chỉ thử lại khi rớt mạng', [MID, 0], `
Mạng ở sân bay hay rớt, nên lúc hỏi danh sách phòng bạn cần một lớp thử tối đa ba lần. Nhưng khi server nói không có thành phố này thì thử lại là vô ích, phải **báo ngay ở lần đầu**. Bạn viết «RetryAPI» làm đúng hai điều đó.`,
    'Vòng «for» thử hai lần, bắt riêng «NetworkDown» để thử tiếp, lỗi khác thì để nó đi ra ngoài. Lần thứ ba gọi ở sau vòng, nên nếu vẫn hỏng thì lỗi tới được màn hình.', `
Phân biệt hai loại lỗi là phần quan trọng nhất của mọi lớp thử lại. Bỏ qua nó thì khách phải đợi gấp ba lần chỉ để nhận cùng một câu báo lỗi. App thật còn đợi một chút giữa hai lần thử, để mạng kịp có lại.

Lớp này chỉ dùng cho **việc đọc**. Đặt phòng hay trả tiền mà tự gửi lại thì khách có thể bị tính hai lần, vì có khi server đã ghi xong rồi câu trả lời mới rớt. Bài tập khó ở chương 19 gắn mã cho từng việc để chữa chuyện đó.`,
    swift({ title: 'Đề bài', run: 'hỏi phòng ở Huế\nLỗi: NetworkDown()\nhỏi phòng ở Huế\nLỗi: NetworkDown()\nhỏi phòng ở Atlantis\nLỗi: NoSuchCity()' })`
struct NetworkDown: Error {}
struct NoSuchCity: Error {}
protocol RoomAPI: Sendable {
    func rooms(in city: String) async throws -> [String]
}

actor FakeServer: RoomAPI {
    var drops: Int  // còn rớt mạng mấy lần nữa
    init(drops: Int) { self.drops = drops }

    func rooms(in city: String) async throws -> [String] {
        print("hỏi phòng ở \(city)")
        if city == "Atlantis" { throw NoSuchCity() }
        drops -= 1
        if drops >= 0 { throw NetworkDown() }
        return ["101", "201"]
    }
}
func show(_ city: String, _ api: any RoomAPI) async {
    do { print(try await api.rooms(in: city)) }
    catch { print("Lỗi:", error) }
}
await show("Huế", FakeServer(drops: 2))
await show("Huế", FakeServer(drops: 9))
await show("Atlantis", FakeServer(drops: 0))`,
    swift({ title: 'Lời giải', run: 'hỏi phòng ở Huế\nhỏi phòng ở Huế\nhỏi phòng ở Huế\n["101", "201"]\nhỏi phòng ở Huế\nhỏi phòng ở Huế\nhỏi phòng ở Huế\nLỗi: NetworkDown()\nhỏi phòng ở Atlantis\nLỗi: NoSuchCity()' })`
struct NetworkDown: Error {}
struct NoSuchCity: Error {}
protocol RoomAPI: Sendable {
    func rooms(in city: String) async throws -> [String]
}

actor FakeServer: RoomAPI {
    var drops: Int  // còn rớt mạng mấy lần nữa
    init(drops: Int) { self.drops = drops }

    func rooms(in city: String) async throws -> [String] {
        print("hỏi phòng ở \(city)")
        if city == "Atlantis" { throw NoSuchCity() }
        drops -= 1
        if drops >= 0 { throw NetworkDown() }
        return ["101", "201"]
    }
}
struct RetryAPI: RoomAPI {
    let inner: any RoomAPI
    func rooms(in city: String) async throws -> [String] {
        for _ in 1...2 {
            do { return try await inner.rooms(in: city) }
            // lỗi khác thì ném ra luôn
            catch is NetworkDown { continue }
        }
        // lần cuối, hỏng thì báo
        return try await inner.rooms(in: city)
    }
}
func show(_ city: String, _ api: any RoomAPI) async {
    do { print(try await api.rooms(in: city)) }
    catch { print("Lỗi:", error) }
}
await show("Huế", RetryAPI(inner: FakeServer(drops: 2)))
await show("Huế", RetryAPI(inner: FakeServer(drops: 9)))
await show("Atlantis",
           RetryAPI(inner: FakeServer(drops: 0)))`),
  ex('Năm lời gọi cùng hết hạn, chỉ xin token một lần', [HARD, 0], `
Màn hình chính gọi năm API cùng lúc. Token hết hạn thì cả năm cùng đi xin token mới, và server khoá tài khoản vì tưởng bị dò mật khẩu. Bạn sửa «TokenBox» để năm lời gọi **dùng chung một lần xin**.`,
    'Cất lại chính «Task» đang xin token, trong một biến kiểu «Task<String, any Error>?». Ai tới sau mà thấy đã có task thì đọc «try await task.value», và nhận đúng kết quả của lần xin đó.', `
Dòng «if let refreshing» phải nằm trước mọi «await». Actor cho lời gọi khác chen vào ở mỗi «await», nên nếu cất task sau khi đã đợi thì cả năm vẫn kịp tạo task riêng. Xin token cũng có lúc hỏng, và nhờ «defer» mà «refreshing» được dọn cả khi có lỗi, nên lần sau app còn xin lại được.`,
    swift({ title: 'Đề bài', run: 'đã xin token 5 lần' })`
actor TokenBox {
    private(set) var asked = 0

    func fresh() async throws -> String {
        asked += 1
        // server trả lời
        try await Task.sleep(for: .milliseconds(50))
        return "moi"
    }
}
let box = TokenBox()
await withTaskGroup(of: Void.self) { group in
    for _ in 1...5 {
        group.addTask { _ = try? await box.fresh() }
    }
}
print("đã xin token \(await box.asked) lần")`,
    swift({ title: 'Lời giải', run: 'đã xin token 1 lần' })`
actor TokenBox {
    private(set) var asked = 0
    private var refreshing: Task<String, any Error>?

    func fresh() async throws -> String {
        if let refreshing {
            return try await refreshing.value
        }
        asked += 1
        let task = Task { () -> String in
            try await Task.sleep(for: .milliseconds(50))
            return "moi"
        }
        refreshing = task  // cất trước khi đợi
        defer { refreshing = nil }  // hỏng cũng dọn
        return try await task.value
    }
}
let box = TokenBox()
await withTaskGroup(of: Void.self) { group in
    for _ in 1...5 {
        group.addTask { _ = try? await box.fresh() }
    }
}
print("đã xin token \(await box.asked) lần")`)
],
'proxy': [
  ex('Chỉ dựng bản đồ khi khách bấm xem', [EASY, 0], `
Màn chi tiết phòng mở chậm vì dựng sẵn bản đồ, trong khi ít khách bấm vào đó. Bạn viết «MapProxy» để bản đồ chỉ được dựng ở **lần bấm đầu tiên**, còn «RoomScreen» không phải sửa dòng nào.`,
    '«MapProxy» cần cùng protocol với «BigMap» và giữ bản đồ thật trong một «lazy var».', `
Khách bấm hai lần mà bản đồ chỉ dựng một lần. Màn hình vẫn nhận «any HotelMap», nên hôm nào muốn quay lại cách cũ, bạn đổi đúng một dòng ở nơi ghép.`,
    swift({ title: 'Đề bài', run: 'dựng bản đồ, mất 2 giây\nhiện phòng' })`
protocol HotelMap: AnyObject { func show() }

final class BigMap: HotelMap {
    init() { print("dựng bản đồ, mất 2 giây") }
    func show() { print("hiện bản đồ") }
}
struct RoomScreen {
    let map: any HotelMap
    func open() { print("hiện phòng") }
    func tapMap() { map.show() }
}
let screen = RoomScreen(map: BigMap())
screen.open()`,
    swift({ title: 'Lời giải', run: 'hiện phòng\ndựng bản đồ, mất 2 giây\nhiện bản đồ\nhiện bản đồ' })`
protocol HotelMap: AnyObject { func show() }

final class BigMap: HotelMap {
    init() { print("dựng bản đồ, mất 2 giây") }
    func show() { print("hiện bản đồ") }
}
final class MapProxy: HotelMap {
    private lazy var real = BigMap()
    func show() { real.show() }
}
struct RoomScreen {
    let map: any HotelMap
    func open() { print("hiện phòng") }
    func tapMap() { map.show() }
}
let screen = RoomScreen(map: MapProxy())
screen.open()
screen.tapMap()
screen.tapMap()`),
  ex('Chỉ chủ đơn mới xem được hoá đơn', [MID, 1], `
Minh đang đăng nhập mà mở được cả hoá đơn của Lan, chỉ cần đoán đúng số. Bạn thêm một proxy để **mỗi người chỉ xem được hoá đơn của mình**, không sửa «AllInvoices» và hàm «open».`,
    'Proxy cần giữ hai thuộc tính, là kho hoá đơn thật và tên người đang đăng nhập. So tên trước rồi mới đọc hoá đơn.', `
Kiểm quyền xong mới đọc. Nếu đọc trước rồi mới kiểm thì hoá đơn của người khác đã nằm trong bộ nhớ của app, và có khi đã bị ghi vào log. Ngoài đời, server cũng phải kiểm y như vậy.`,
    swift({ title: 'Đề bài', run: 'hoá đơn 2 của Minh\nhoá đơn 1 của Lan' })`
struct NotYours: Error {}
protocol Invoices { func text(of id: Int) throws -> String }

struct AllInvoices: Invoices {
    let owners = [1: "Lan", 2: "Minh"]
    func text(of id: Int) -> String {
        "hoá đơn \(id) của \(owners[id] ?? "khách lạ")"
    }
}
func open(_ id: Int, _ invoices: any Invoices) {
    do { print(try invoices.text(of: id)) }
    catch { print("Đây không phải đơn của bạn") }
}
open(2, AllInvoices())  // Minh đang đăng nhập
open(1, AllInvoices())`,
    swift({ title: 'Lời giải', run: 'hoá đơn 2 của Minh\nĐây không phải đơn của bạn' })`
struct NotYours: Error {}
protocol Invoices { func text(of id: Int) throws -> String }

struct AllInvoices: Invoices {
    let owners = [1: "Lan", 2: "Minh"]
    func text(of id: Int) -> String {
        "hoá đơn \(id) của \(owners[id] ?? "khách lạ")"
    }
}
struct MyInvoices: Invoices {
    let all: AllInvoices, guest: String
    func text(of id: Int) throws -> String {
        guard all.owners[id] == guest
        else { throw NotYours() }
        return all.text(of: id)
    }
}
func open(_ id: Int, _ invoices: any Invoices) {
    do { print(try invoices.text(of: id)) }
    catch { print("Đây không phải đơn của bạn") }
}
let mine = MyInvoices(all: AllInvoices(), guest: "Minh")
open(2, mine)
open(1, mine)`),
  ex('Tách một lớp bọc đang ôm ba việc', [HARD, 2], `
«SmartAdmin» vừa kiểm quyền, vừa ghi log, vừa đổi số đơn sang mã của server cũ. Quản lý muốn log ghi **cả những lần bị từ chối**. Bạn tách nó thành ba lớp nhỏ, mỗi lớp là một pattern, rồi xếp chúng cho đúng thứ tự.`,
    'Lớp đổi mã nằm trong cùng. Muốn log thấy cả lần bị từ chối thì log phải nằm ngoài lớp kiểm quyền.', `
Ba lớp là adapter, proxy và decorator, và bạn gọi được tên từng lớp vì mỗi lớp chỉ còn một việc. Log đứng ngoài cùng nên biết cả kết quả, nhờ vậy ghi được lần nào bị từ chối.`,
    swift({ title: 'Đề bài', run: 'log: huỷ đơn 8\nxoá DH-8' })`
struct Denied: Error {}
struct OldServer {  // không sửa được
    func remove(code: String) { print("xoá \(code)") }
}
protocol BookingAdmin { func cancel(_ id: Int) throws }

struct SmartAdmin: BookingAdmin {
    let isStaff: Bool
    func cancel(_ id: Int) throws {
        guard isStaff else { throw Denied() }
        print("log: huỷ đơn \(id)")
        OldServer().remove(code: "DH-\(id)")
    }
}
try? SmartAdmin(isStaff: false).cancel(7)
try? SmartAdmin(isStaff: true).cancel(8)`,
    swift({ title: 'Lời giải', run: 'log: đơn 7 không huỷ được, Denied()\nxoá DH-8\nlog: đã huỷ đơn 8' })`
struct Denied: Error {}
struct OldServer {  // không sửa được
    func remove(code: String) { print("xoá \(code)") }
}
protocol BookingAdmin { func cancel(_ id: Int) throws }

struct ServerAdmin: BookingAdmin {  // adapter
    func cancel(_ id: Int) {
        OldServer().remove(code: "DH-\(id)")
    }
}
struct GuardedAdmin: BookingAdmin {  // proxy
    let inner: any BookingAdmin, isStaff: Bool
    func cancel(_ id: Int) throws {
        guard isStaff else { throw Denied() }
        try inner.cancel(id)
    }
}
struct LoggedAdmin: BookingAdmin {  // decorator
    let inner: any BookingAdmin
    func cancel(_ id: Int) throws {
        do { try inner.cancel(id) }
        catch {
            print("log: đơn \(id) không huỷ được, \(error)")
            throw error
        }
        print("log: đã huỷ đơn \(id)")
    }
}
func makeAdmin(isStaff: Bool) -> any BookingAdmin {
    LoggedAdmin(inner: GuardedAdmin(inner: ServerAdmin(),
                                    isStaff: isStaff))
}
try? makeAdmin(isStaff: false).cancel(7)
try? makeAdmin(isStaff: true).cancel(8)`)
],
'composite': [
  ex('Đếm món trong thực đơn nhiều tầng', [EASY, 0], `
Nhà hàng khách sạn thêm mục “Chay” nằm bên trong mục “Món nước”. Hàm «count» vẫn báo có một món, vì nó **chỉ đếm món ở tầng ngoài cùng**. Bạn sửa để nó đếm đủ mọi tầng.`,
    'Số món của một mục là số món nằm ngay trong nó, cộng với số món của từng mục con. Hàm «count» gọi lại chính nó cho mục con.', `
Bạn không cần biết thực đơn có mấy tầng. Mục nào không có mục con thì «reduce» trên mảng rỗng trả về 0, nên hàm tự dừng mà không phải viết câu «if».`,
    swift({ title: 'Đề bài', run: '1' })`
struct Dish { let name: String }
struct Section {
    let name: String
    var dishes: [Dish] = []
    var sections: [Section] = []
}
let menu = Section(
    name: "Thực đơn",
    dishes: [Dish(name: "Bánh mì")],
    sections: [
        Section(name: "Món nước",
                dishes: [Dish(name: "Phở"), Dish(name: "Bún bò")],
                sections: [Section(name: "Chay",
                                   dishes: [Dish(name: "Phở chay")])])
    ])
func count(_ section: Section) -> Int {
    section.dishes.count
}
print(count(menu))`,
    swift({ title: 'Lời giải', run: '4' })`
struct Dish { let name: String }
struct Section {
    let name: String
    var dishes: [Dish] = []
    var sections: [Section] = []
}
let menu = Section(
    name: "Thực đơn",
    dishes: [Dish(name: "Bánh mì")],
    sections: [
        Section(name: "Món nước",
                dishes: [Dish(name: "Phở"), Dish(name: "Bún bò")],
                sections: [Section(name: "Chay",
                                   dishes: [Dish(name: "Phở chay")])])
    ])
func count(_ section: Section) -> Int {
    section.dishes.count
        + section.sections.reduce(0) { $0 + count($1) }
}
print(count(menu))`),
  ex('Cho đội khác thêm biệt thự vào cây', [MID, 1], `
Đội khu nghỉ dưỡng muốn tính tiền biệt thự theo cách riêng, là tiền thuê cộng tiền dọn hồ bơi. Họ **không được sửa tệp của bạn**, nên chép tạm biệt thự thành một phòng và tính thiếu tiền. Bạn viết lại cây để họ tự thêm được loại này.`,
    'Enum đóng kín, nơi khác không thêm được case. Protocol thì ai cũng viết thêm kiểu làm theo được.', `
Đội kia viết «Villa» trong tệp của họ và đặt nó cạnh các phòng thường. Đổi lại, sau này bạn thêm một phép tính mới vào «Stay» thì họ cũng phải viết theo, nên protocol này càng ít yêu cầu càng tốt.`,
    swift({ title: 'Đề bài', run: '5.500.000đ' })`
enum Stay {  // tệp của bạn
    case room(price: Int)
    case group([Stay])

    var total: Int {
        switch self {
        case let .room(price): price
        case let .group(parts):
            parts.reduce(0) { $0 + $1.total }
        }
    }
}
// tệp của đội khu nghỉ dưỡng, thiếu 300.000đ tiền dọn hồ bơi
let party = Stay.group([.room(price: 500_000),
                        .room(price: 5_000_000)])
print(vnd(party.total))`,
    swift({ title: 'Lời giải', run: '5.800.000đ' })`
protocol Stay { var total: Int { get } }  // tệp của bạn

struct Room: Stay {
    let price: Int
    var total: Int { price }
}
struct RoomGroup: Stay {
    let parts: [any Stay]
    var total: Int { parts.reduce(0) { $0 + $1.total } }
}
// tệp của đội khu nghỉ dưỡng
struct Villa: Stay {
    let rent: Int, poolCleaning: Int
    var total: Int { rent + poolCleaning }
}
let party = RoomGroup(parts: [
    Room(price: 500_000),
    Villa(rent: 5_000_000, poolCleaning: 300_000)
])
print(vnd(party.total))`),
  ex('Không cho một nhóm chứa lại chính nó', [HARD, 2], `
Màn quản lý cho kéo nhóm này thả vào nhóm kia. Có người kéo “Công ty” thả vào “Nhóm 1” của chính công ty đó, và app dừng. Bạn sửa «add» để nó **từ chối ngay lúc thêm** nếu việc đó tạo thành vòng.`,
    'Viết hàm «contains(_:)» hỏi xem một nhóm có chứa nhóm khác ở tầng nào không, kể cả chính nó. Trước khi thêm, hỏi phần sắp thêm có đang chứa mình không.', `
Bạn chặn ở nơi vòng được tạo ra, nên hàm đọc cây nào cũng chạy tới cùng. Còn nếu chặn ở từng hàm đọc thì hàm nào mới viết cũng phải nhớ. «parts» để «private(set)» cho không ai thêm thẳng vào mảng mà bỏ qua bước kiểm.

Kéo thả thật còn phải gỡ nhóm khỏi nơi cũ, nếu không nó nằm ở hai nhóm và bị đếm hai lần.`,
    swift({ title: 'Đề bài', crash: 1 })`
final class RoomGroup {
    let name: String
    private(set) var parts: [RoomGroup] = []
    init(_ name: String) { self.name = name }

    func add(_ part: RoomGroup) { parts.append(part) }
    var count: Int { 1 + parts.reduce(0) { $0 + $1.count } }
}
let company = RoomGroup("Công ty")
let hue = RoomGroup("Đoàn Huế"), team = RoomGroup("Nhóm 1")
company.add(hue)
hue.add(team)
team.add(company)
print(company.count)`,
    swift({ title: 'Lời giải', run: 'Không thêm được, Công ty đang chứa Nhóm 1\n3' })`
struct Loop: Error {}
final class RoomGroup {
    let name: String
    private(set) var parts: [RoomGroup] = []
    init(_ name: String) { self.name = name }

    func contains(_ other: RoomGroup) -> Bool {
        self === other || parts.contains { $0.contains(other) }
    }
    func add(_ part: RoomGroup) throws {
        if part.contains(self) { throw Loop() }
        parts.append(part)
    }
    var count: Int { 1 + parts.reduce(0) { $0 + $1.count } }
}
let company = RoomGroup("Công ty")
let hue = RoomGroup("Đoàn Huế"), team = RoomGroup("Nhóm 1")
try company.add(hue)
try hue.add(team)
do { try team.add(company) }
catch {
    print("Không thêm được,",
          "\(company.name) đang chứa \(team.name)")
}
print(company.count)`)
]
});
