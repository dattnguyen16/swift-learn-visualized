// Phần III, dữ liệu nằm trong điện thoại: kho trong máy, cache, ảnh, tải lên, hàng chờ, đồng bộ và xung đột
part('Dữ liệu nằm trong điện thoại',
{
  id: 'nguon-du-lieu', name: 'Màn hình đọc từ dữ liệu trong máy', sum: 'Màn hình chỉ đọc dữ liệu có sẵn trong máy, còn phần gọi mạng lo cập nhật dữ liệu đó.',
  goals: ['Chỉ ra được vì sao hai màn hình của một app hiện hai kết quả khác nhau', 'Viết được luồng mở màn hình, hiện bản trong máy trước rồi mới cập nhật', 'Chọn được nơi cất cho từng loại dữ liệu trong máy'],
  mine: 'Bật chế độ máy bay rồi mở app của bạn. Ghi lại màn hình nào trắng, màn hình nào vẫn dùng được. Với mỗi màn hình trắng, tự hỏi xem lần cuối app hiện nó là lúc nào và dữ liệu lúc đó đi đâu mất.',
  steps: [
    { t: 'Hai màn hình của một app nói hai điều khác nhau', s: 'Mỗi nơi một bản', g: 'v', src: ['and-data', 'msd', 'chay'], d: [`
Khách xem danh sách thì thấy đơn 88 “đang nấu”, bấm vào chi tiết lại thấy “đang giao”. Họ quay ra, danh sách vẫn “đang nấu”. Không có dòng code nào sai cả, chỉ là mỗi màn hình tự gọi mạng và tự giữ kết quả của mình:`, swift({ title: 'Hai lần gọi, hai bản dữ liệu', run: `danh sách: đang nấu
chi tiết: đang giao` })`
struct Order { let id: Int; var status: String }

var server = Order(id: 88, status: "đang nấu")
let inList = server                 // danh sách tải lúc 11:00
server.status = "đang giao"
let inDetail = server               // chi tiết tải lúc 11:05

print("danh sách:", inList.status)
print("chi tiết:", inDetail.status)`, `
Cách làm này còn hỏng ở một chỗ nữa. Khách vào thang máy, mở app lên, và màn hình trắng trơn vì chưa có gì từ mạng về. Trong khi mới năm phút trước, app vừa hiện đúng cái đơn đó.

Hai chuyện có chung một gốc. Màn hình đang coi câu trả lời của mạng là dữ liệu của mình, nên có bao nhiêu màn hình là có bấy nhiêu bản, và hết mạng là hết dữ liệu.`],
      v: sys('Mỗi màn hình tự gọi mạng', 'ui1=Danh_sách wire api / ui2=Chi_tiết . .', 'ui1-wire ui2-wire wire-api', {
        'Có mạng': [['Lúc 11:00 danh sách tải về, đơn 88 đang nấu.', 'api>wire ans đang nấu; wire>ui1 ans đang nấu', { tag: { ui1: ['đang nấu', 'amber'] }, dim: 'ui2' }], ['Lúc 11:05 shipper đã lấy hàng. Khách bấm vào chi tiết, và màn hình này tự tải bản của nó.', 'api>wire ans đang giao; wire>ui2 ans đang giao', { tag: { ui1: ['đang nấu', 'amber'], ui2: ['đang giao', 'fin'] } }], ['Khách quay ra. Không ai báo cho danh sách biết là đơn đã đổi.', '', { hot: 'ui1', tag: { ui1: ['đang nấu', 'bad'], ui2: ['đang giao', 'fin'] } }]],
        'Trong thang máy': [['Khách mở app. Danh sách hỏi mạng rồi đợi.', 'ui1>wire ask đơn của tôi', { dim: 'ui2' }], ['Không có câu trả lời nên không có gì để hiện, dù app từng hiện đơn này rồi.', '', { cut: ['wire-api'], tag: { ui1: ['trắng trơn', 'bad'] }, hot: 'ui1', dim: 'ui2' }]] }) },
    { t: 'Chỉ giữ một bản, mọi màn hình cùng đọc từ đó', s: 'Một bản duy nhất', g: 'k', src: ['and-offline', 'and-data', 'fb-lightspeed', 'chay'], new: { 'single source of truth': 'Nơi duy nhất trong app được coi là giữ dữ liệu đúng, mọi màn hình đều đọc từ đó.', Room: 'Thư viện database trong máy của Android, xây trên SQLite.' }, d: [`
Cách chữa là giao dữ liệu cho một kho nằm trong máy. Màn hình chỉ đọc từ kho và được báo mỗi khi có thay đổi. Phần gọi mạng không nói chuyện với màn hình nữa, nó lấy dữ liệu về rồi ghi vào kho. Nơi giữ dữ liệu duy nhất đó gọi là **single source of truth**.`, swift({ title: 'Một kho, hai màn hình', run: `danh sách: đang nấu
chi tiết: đang nấu
danh sách: đang giao
chi tiết: đang giao` })`
@MainActor final class OrderStore {
    private var orders: [Int: String] = [:]
    private var screens: [([Int: String]) -> Void] = []

    func watch(_ show: @escaping ([Int: String]) -> Void) {
        screens.append(show)
        show(orders)                    // trong máy có gì hiện nấy
    }
    func save(_ fresh: [Int: String]) {
        orders.merge(fresh) { _, new in new }
        for show in screens { show(orders) }
    }
}

let store = OrderStore()
store.save([88: "đang nấu"])            // đã lưu từ lần trước
store.watch { print("danh sách:", $0[88] ?? "trống") }
store.watch { print("chi tiết:", $0[88] ?? "trống") }
store.save([88: "đang giao"])           // mạng vừa trả về`, `
~ Bưu cục có một cuốn sổ ghi thư tới, đặt ngay ở quầy. Người giao thư ghi vào sổ, còn khách hỏi thì nhân viên mở sổ ra đọc. Nếu mỗi nhân viên giữ một cuốn riêng, khách hỏi hai người sẽ được hai câu trả lời.

Dữ liệu giờ chỉ chạy theo một chiều, từ mạng vào kho rồi từ kho ra màn hình. Khi màn hình hiện sai, bạn chỉ cần tìm xem ai đã ghi vào kho.

Trên iOS, kho thường là SwiftData hoặc Core Data, và «@Query» lo sẵn phần báo cho màn hình. Android dùng Room, thư viện database trong máy, kèm «Flow». Khi viết lại Messenger cho iOS, Meta cũng dồn mọi tính năng về chung một database SQLite, và code lõi giảm từ 1,7 triệu dòng còn 360 nghìn.`],
      v: sys('Mạng ghi vào kho, màn hình đọc từ kho', 'ui1=Danh_sách local=Kho_trong_máy wire api / ui2=Chi_tiết . . .', 'ui1-local ui2-local local-wire wire-api', [
        ['Mở app là có ngay dữ liệu của lần trước, chưa cần tới mạng.', 'local>ui1 ans đang nấu; local>ui2 ans đang nấu', { dim: 'wire api', tag: { ui1: ['đang nấu', 'amber'], ui2: ['đang nấu', 'amber'] } }],
        ['Phần gọi mạng lấy bản mới về và ghi vào kho. Nó không cần biết có màn hình nào đang mở.', 'api>wire ans đang giao; wire>local data đang giao', { tag: { ui1: ['đang nấu', 'amber'], ui2: ['đang nấu', 'amber'] } }],
        ['Kho báo cho mọi màn hình cùng lúc, nên không bao giờ có hai câu trả lời.', 'local>ui1 ans đang giao; local>ui2 ans đang giao', { dim: 'wire api', tag: { ui1: ['đang giao', 'fin'], ui2: ['đang giao', 'fin'] } }]]) },
    { t: 'Hiện bản trong máy trước, bản mới về thì thay', s: 'Hiện trước, thay sau', g: 'c', src: ['and-offline', 'msd', 'chay'], d: [`
Có kho rồi thì mở một màn hình gồm hai việc chạy riêng nhau. Việc thứ nhất đọc kho và hiện ngay, không phải đợi lượt đi về nào. Việc thứ hai gọi mạng rồi ghi vào kho, và màn hình tự đổi theo. Việc thứ hai có hỏng thì việc thứ nhất vẫn xong.

Nhiều app gói trạng thái màn hình vào một «enum» ba trường hợp, gồm đang tải, đã tải và bị lỗi. Viết vậy thì lần làm mới nào bị lỗi, trạng thái nhảy sang “bị lỗi” và danh sách đang hiện biến mất theo. Hãy tách thành hai phần, một là dữ liệu đang có, hai là lần tải gần nhất ra sao:`, swift({ title: 'Dữ liệu và tình trạng tải là hai chuyện', run: `lần đầu mở app: vòng quay
lần đầu mà lỗi: chưa tải được, nút thử lại
đang làm mới: ["đơn 88"]
làm mới bị lỗi: ["đơn 88"], kèm dòng “chưa cập nhật”` })`
struct Screen {
    enum Refresh { case done, loading, failed }
    var rows: [String] = []
    var refresh = Refresh.done

    var text: String {
        switch (rows.isEmpty, refresh) {
        case (true, .loading): "vòng quay"
        case (true, .failed): "chưa tải được, nút thử lại"
        case (true, .done): "bạn chưa có đơn nào"
        case (false, .failed): "\(rows), kèm dòng “chưa cập nhật”"
        case (false, _): "\(rows)"
        }
    }
}

print("lần đầu mở app:", Screen(refresh: .loading).text)
print("lần đầu mà lỗi:", Screen(refresh: .failed).text)
var screen = Screen(rows: ["đơn 88"], refresh: .loading)
print("đang làm mới:", screen.text)
screen.refresh = .failed
print("làm mới bị lỗi:", screen.text)`, `
Vòng quay che cả màn hình giờ chỉ còn cần cho một lúc, là lần đầu tiên mở app khi trong máy chưa có gì. Những lần sau, khách luôn thấy nội dung ngay.

! Đang hiện bản cũ thì phải nói cho khách biết. Một dòng nhỏ như “cập nhật lúc 11:05” là đủ, và nó tránh được chuyện khách đứng đợi shipper theo một vị trí của 20 phút trước.`],
      v: ['timeline', { title: 'Khách bấm vào tab Đơn hàng', unit: 'ms', tick: 100, keys: { run: 'Thấy nội dung', wait: 'Nhìn vòng quay', other: 'Gọi mạng', block: 'Không tới nơi' }, modes: [
        { name: 'Đợi mạng rồi mới hiện', lanes: [{ n: 'Khách', segs: [[0, 400, 'đợi', 'wait'], [400, 200, 'bản mới', 'run']] }, { n: 'Mạng', segs: [[0, 400, 'tải đơn hàng', 'other']] }], note: 'Lần nào mở cũng đợi 400 ms, dù dữ liệu gần như không đổi. Con số là minh hoạ cho mạng 4G.' },
        { name: 'Hiện bản trong máy', lanes: [{ n: 'Khách', segs: [[0, 20, '', 'wait'], [20, 380, 'thấy bản cũ', 'run'], [400, 200, 'bản mới', 'run']] }, { n: 'Mạng', segs: [[0, 400, 'tải đơn hàng', 'other']] }], note: 'Mạng vẫn mất 400 ms như cũ, nhưng khách đọc được nội dung gần như ngay.' },
        { name: 'Mất mạng', lanes: [{ n: 'Khách', segs: [[0, 20, '', 'wait'], [20, 580, 'thấy bản cũ, kèm giờ cập nhật', 'run']] }, { n: 'Mạng', segs: [[0, 600, 'không tới', 'block']] }], note: 'Khách vẫn xem được mã đơn và địa chỉ quán. Dòng giờ cập nhật cho họ biết đây là bản cũ.' }] }] },
    { t: 'Tách ba kiểu dữ liệu để đổi một chỗ không kéo theo cả app', s: 'Ba kiểu dữ liệu', g: 'm', src: ['and-data', 'and-offline', 'chay'], d: [`
Ở chương 11, backend đổi tên một trường là app hỏng. Hỏng nhiều hay ít còn tuỳ kiểu dữ liệu đọc từ JSON đi xa tới đâu. Nếu ba mươi màn hình cùng dùng nó thì bạn phải sửa ba mươi nơi. Vì vậy người ta tách ra ba kiểu, và chuyển đổi ở đúng một nơi:`, swift({ title: 'Một đơn hàng, ba kiểu', run: `Đơn 88: Shipper đang tới` })`
// 1. Giống hệt những gì server gửi
struct OrderJSON: Decodable { let id: Int; let status: String }
// 2. Giống hệt những gì cất trong máy
struct OrderRow { let id: Int; let status: String; let savedAt: Date }
// 3. Đúng những gì màn hình cần
struct OrderItem { let title: String; let note: String }

extension OrderRow {
    init(_ json: OrderJSON) {
        self.init(id: json.id, status: json.status, savedAt: .now)
    }
}
extension OrderItem {
    init(_ row: OrderRow) {
        title = "Đơn \(row.id)"
        note = row.status == "dang-giao" ? "Shipper đang tới"
                                         : "Quán đang nấu"
    }
}

let body = Data(#"{"id": 88, "status": "dang-giao"}"#.utf8)
let json = try JSONDecoder().decode(OrderJSON.self, from: body)
let item = OrderItem(OrderRow(json))
print("\(item.title): \(item.note)")`, `
Ba kiểu trông như viết lặp, nhưng chúng đổi vì ba lý do khác nhau. Kiểu thứ nhất đổi khi backend đổi. Kiểu thứ hai đổi khi app cần nhớ thêm điều gì đó mà server không biết, như giờ lưu hay “đang chờ gửi”. Kiểu thứ ba đổi khi thiết kế đổi.

Nhờ vậy, backend đổi «status» thành «state» thì bạn chỉ sửa kiểu thứ nhất và một hàm chuyển. Kho trong máy và mọi màn hình vẫn y nguyên.`],
      v: sys('Một đơn hàng đi vào app', 'api wire local ui', 'api-wire wire-local local-ui', {
        'Đường đi': [['Server gửi JSON.', 'api>wire data', { tag: { wire: ['OrderJSON'] }, dim: 'local ui' }], ['Hàm chuyển thứ nhất đổi sang kiểu cất trong máy, thêm giờ lưu.', 'wire>local data ghi', { tag: { wire: ['OrderJSON'], local: ['OrderRow'] }, dim: 'ui' }], ['Hàm chuyển thứ hai đổi sang đúng hai dòng chữ mà màn hình cần.', 'local>ui ans', { tag: { wire: ['OrderJSON'], local: ['OrderRow'], ui: ['OrderItem'] } }]],
        'Backend đổi tên trường': [['Server đổi «status» thành «state», nên bản JSON mới không khớp với kiểu cũ nữa.', 'api>wire data', { hot: 'wire', tag: { wire: ['đọc không được', 'bad'] }, dim: 'local ui' }], ['Chỉ «OrderJSON» và hàm chuyển của nó phải sửa. Từ kho trở đi không ai biết có thay đổi.', '', { hot: 'wire', tag: { wire: ['sửa ở đây', 'bad'], local: ['y nguyên', 'fin'], ui: ['y nguyên', 'fin'] } }]],
        'Thiết kế đổi câu chữ': [['Bản thiết kế mới muốn ghi “Đang giao tới bạn” thay cho “Shipper đang tới”.', '', { hot: 'ui', tag: { ui: ['câu chữ mới', 'amber'] }, dim: 'api wire' }], ['Chỉ «OrderItem» phải sửa. Bạn không đụng tới kho nên khỏi lo chuyển dữ liệu cũ.', '', { hot: 'ui', tag: { wire: ['y nguyên', 'fin'], local: ['y nguyên', 'fin'], ui: ['sửa ở đây', 'bad'] } }]] }) },
    { t: 'Chọn nơi cất cho từng loại dữ liệu', s: 'Cất ở đâu', g: 'm', src: ['msd', 'and-offline', 'ap-keychain', 'ap-urlcache'], new: { 'key-value': 'Kiểu cất dữ liệu theo cặp tên và giá trị, đưa tên thì lấy được giá trị.' }, d: [`
Kho trong máy không nhất thiết là database. Bạn chọn nơi cất theo cách mình sẽ đọc lại, và theo hậu quả khi mất hoặc lộ. Bảng này trả lời câu hỏi “loại dữ liệu này để ở đâu”:

${grid('Dữ liệu|iOS|Android|Vì sao', [
  ['Đơn hàng, menu, tin nhắn', 'SwiftData, Core Data', 'Room', 'Cần tìm, lọc, sắp xếp, và chỉ đọc phần đang hiện'],
  ['Nền tối, bộ lọc vừa chọn', '«UserDefaults»', '«DataStore»', 'Vài giá trị nhỏ, cất kiểu key-value cho gọn'],
  ['Token, chìa khoá', 'Keychain', 'Mã hoá bằng Keystore', 'Lộ ra là mất tài khoản'],
  ['Ảnh, video đã tải', 'Thư mục «Caches»', '«cacheDir»', 'Mất thì tải lại được, nên cho máy tự dọn'],
  ['Tệp do khách tạo ra', 'Thư mục «Documents»', '«filesDir»', 'Mất là mất hẳn, cần nằm trong bản sao lưu']], 'Năm loại dữ liệu, nơi cất trên iOS và Android, và lý do')}

! Máy sắp hết chỗ thì hệ điều hành có quyền xoá thư mục cache lúc app không chạy. Bức ảnh khách chụp mà chưa gửi được thì đừng để ở đó, vì đó là bản duy nhất.

Còn một câu hỏi hay bị quên là **đọc cả hay đọc một phần**. Một tệp JSON chứa 3.000 đơn thì muốn lấy một đơn cũng phải đọc hết tệp. Database có mục lục nên chỉ đọc đúng 20 đơn mà màn hình cần.`],
      v: ['decide', { title: 'Cất dữ liệu này ở đâu?', nodes: {
        start: { q: 'Lộ ra có làm khách mất tài khoản hay mất tiền không?', y: 'khoa', n: 'tim' },
        khoa: { r: 'Keychain hoặc Keystore', d: 'Dữ liệu được mã hoá và app khác không đọc được. Đừng để chúng lẫn trong nhật ký hay cache.' },
        tim: { q: 'Có cần tìm, lọc, sắp xếp, hay chỉ đọc một phần không?', y: 'db', n: 'tep' },
        db: { r: 'Database trong máy', d: 'SwiftData, Core Data hoặc Room. Nhớ tạo mục lục theo đúng cách màn hình đọc.' },
        tep: { q: 'Có phải tệp lớn như ảnh hay video không?', y: 'mat', n: 'kv' },
        mat: { q: 'Mất tệp này thì tải lại từ server được không?', y: 'cache', n: 'doc' },
        cache: { r: 'Thư mục cache', d: 'Hệ điều hành được phép dọn khi máy hết chỗ, và app phải chịu được điều đó.' },
        doc: { r: 'Thư mục dữ liệu của app', d: 'Tệp nằm trong bản sao lưu và không bị dọn. Gửi lên server xong thì tự xoá cho đỡ tốn chỗ.' },
        kv: { r: 'Cất kiểu key-value', d: 'Dùng cho vài lựa chọn nhỏ. Danh sách dài dần theo ngày tháng thì đừng để ở đây.' } } }] },
    { t: 'Vẽ phần trong app thành năm khối', s: 'Bản vẽ của app', g: 'm', src: ['msd', 'bbg-khung', 'and-arch'], d: [`
Trong một buổi thiết kế dành cho dev mobile, phần bên trong app là nơi người ta nghe bạn nói kỹ nhất. Một ô ghi chữ “App” không nói được gì, mà ghi tên mẫu thiết kế như «MVVM» cũng vậy. Hãy vẽ ra **ai đọc của ai, ai ghi vào đâu**. Phần lớn app gói gọn trong năm khối:

- **Màn hình** chỉ đọc kho và gửi ý muốn của khách đi.
- **Kho trong máy** giữ bản dữ liệu duy nhất.
- **Phần gọi mạng** lo token, thử lại và đổi JSON sang kiểu của app.
- **Hàng chờ gửi** giữ những việc khách đã làm mà server chưa biết, chương 16 nói kỹ.
- **Phần đồng bộ** quyết định lúc nào gửi, lúc nào lấy về, chương 17 nói kỹ.

Vẽ xong, bạn kể lần lượt một lượt đọc và một lượt ghi, chỉ tay theo từng mũi tên. Cách kể đó tự nó trả lời câu “mất mạng thì sao”, vì người nghe thấy ngay khối nào còn chạy.

@ Kho trong máy cũng có lúc hỏng. Máy hết chỗ thì ghi không vào, còn bản app mới đổi cấu trúc thì có khi không mở được kho cũ. Bạn cứ coi kho là bản sao tải lại được, nên cùng lắm thì xoá đi dựng lại. Riêng hàng chờ gửi thì không được xoá, vì chưa ở đâu khác có nó.

# Không phải màn hình nào cũng cần đi qua kho. Kết quả tìm kiếm, trang thanh toán, hay nội dung xem một lần rồi thôi thì đọc thẳng từ mạng cho đơn giản. App chỉ có vài màn hình và luôn dùng trong văn phòng có Wi-Fi cũng vậy.`],
      v: sys('Năm khối bên trong app', 'ui local wire api / wait box . .', 'ui-local ui-wait local-wire wire-api wait-box box-wire box-local', {
        'Đọc': [['Màn hình đọc kho và hiện ngay.', 'local>ui ans đơn 88', { dim: 'wait box' }], ['Cùng lúc đó, phần gọi mạng lấy bản mới.', 'api>wire ans đơn 88 mới', { dim: 'wait box' }], ['Bản mới vào kho, kho báo cho màn hình.', 'wire>local data ghi; local>ui ans bản mới', { dim: 'wait box' }]],
        'Ghi': [['Khách sửa ghi chú. Kho đổi ngay nên màn hình đổi ngay.', 'ui>local data ghi chú', { dim: 'wire api box' }], ['Việc cần gửi được xếp vào hàng chờ.', 'ui>wait data cần gửi', { dim: 'wire api box' }], ['Có mạng thì phần đồng bộ lấy việc ra và gửi đi.', 'wait>box data việc 1; box>wire ask gửi; wire>api ask ghi chú']],
        'Mất mạng': [['Chỉ đường ra server bị đứt. Đọc và ghi trong máy vẫn chạy, còn việc gửi thì nằm đợi.', 'local>ui ans đơn 88; ui>wait data cần gửi', { cut: ['wire-api'], tag: { wait: ['đang đợi', 'amber'], api: ['không tới được', 'bad'] } }], ['Có mạng lại, phần đồng bộ tự gửi việc đang đợi. Khách không phải làm lại gì.', 'wait>box data việc 1; box>wire ask gửi; wire>api ask ghi chú', { tag: { api: ['đã nhận', 'fin'] } }]] }) }
  ],
  quiz: [
    { q: 'Khách huỷ đơn ở màn hình chi tiết. Quay ra danh sách, đơn vẫn “đang nấu”, kéo xuống làm mới thì mới đúng. Nguyên nhân nào hợp lý nhất?', a: ['Danh sách đang giữ một bản dữ liệu riêng', 'Server còn đang ghi dở việc huỷ đơn', 'Mạng chậm nên màn hình danh sách vẽ lại trễ'], c: 0, g: 0, at: 1, w: 'Màn hình chi tiết biết đơn đã huỷ, tức là server đã trả lời rồi. Danh sách không ai báo nên giữ nguyên bản cũ, tới khi tự tải lại.' },
    { q: 'Khách đang xem 20 đơn, kéo xuống làm mới thì rớt mạng, và cả danh sách biến thành màn hình lỗi. Nên sửa ở đâu?', a: ['Tăng thời gian chờ của lần làm mới lên gấp đôi', 'Tách dữ liệu đang có khỏi kết quả lần tải', 'Tự gọi lại cho tới khi máy có mạng'], c: 1, g: 1, at: 3, w: 'Lần tải hỏng không làm 20 đơn kia sai đi. Khi hai chuyện nằm chung một «enum», trạng thái lỗi đè mất dữ liệu.' },
    { q: 'App cất 3.000 đơn vào «UserDefaults» dưới dạng một chuỗi JSON. Mở app càng ngày càng chậm. Nên chuyển sang đâu?', a: ['Một tệp JSON trong thư mục cache', 'Keychain, vì là dữ liệu của khách', 'Database trong máy, có mục lục theo ngày'], c: 2, g: 2, at: 5, w: 'Chuyển sang tệp JSON thì vẫn phải đọc đủ 3.000 đơn mỗi lần mở. Database chỉ đọc 20 đơn đang cần, nên số đơn tăng gấp mười cũng không chậm đi bao nhiêu.' },
    { q: 'Kể lại từng việc app làm, từ lúc khách bấm vào tab Đơn hàng tới lúc thấy bản mới nhất. Sau đó nói xem việc nào không xảy ra nếu đang mất mạng.', g: 1, at: 3, own: 'Màn hình đọc kho trong máy và hiện ngay danh sách của lần trước, kèm giờ cập nhật. Cùng lúc, phần gọi mạng xin danh sách mới. Có câu trả lời thì nó đổi JSON sang kiểu của app và ghi vào kho. Kho báo có thay đổi nên màn hình tự vẽ lại. Khi mất mạng thì chỉ hai việc giữa không xảy ra, khách vẫn thấy danh sách cũ và một dòng nói là chưa cập nhật được.' },
    { q: 'Server gửi một trạng thái mới mà bản app này chưa biết, và app hiện “đang xử lý”. Nên cất gì vào kho trong máy?', old: 'doi-api', at: 3, a: ['Nguyên chuỗi server gửi, dù app thấy lạ', 'Chữ “đang xử lý”, cho khớp với màn hình', 'Bỏ qua đơn này, đợi khách cập nhật app'], c: 0, w: 'Khi khách lên bản app mới, bản mới đọc lại chuỗi gốc và hiểu ngay, không cần tải lại. Cất câu chữ của màn hình là đánh mất thông tin gốc.' }
  ]
},
{
  id: 'cache-trong-app', name: 'Cache trong app: giữ gì, bao lâu, khi nào xoá', sum: 'Đọc lời dặn của server, đặt thời hạn theo hậu quả khi dữ liệu cũ, và biết bốn lúc phải xoá.',
  goals: ['Đọc được header cache và biết lúc nào app khỏi phải tải lại', 'Đặt được thời hạn cho từng loại dữ liệu theo hậu quả khi nó cũ', 'Nói được lúc nào phải xoá cache và xoá phần nào'],
  mine: 'Mở công cụ xem mạng của app rồi vào một màn hình hai lần liên tiếp. Lần thứ hai có lời gọi nào tải lại nguyên vẹn dữ liệu cũ không? Ghi lại số byte đã tải thừa và header «Cache-Control» mà server gửi về.',
  steps: [
    { t: 'Quán đã tăng giá mà app vẫn hiện giá cũ', s: 'Bản cũ gây hại', g: 'v', src: ['msd-cache', 'bl-cache', 'tinh'], d: [`
Từ chương 12, màn hình đọc thẳng từ kho trong máy nên mở ra là có ngay. Đổi lại, bản trong máy có lúc đã cũ. Khách thấy tô phở 45.000 đồng, bấm đặt thì bị tính 50.000. Quán đã đổi giá từ sáng, nhưng menu trong máy là bản của hôm qua. Họ nghĩ app gian lận và gọi tổng đài.

Phản xạ đầu tiên là bỏ cache, lần nào mở menu cũng tải lại. Thử nhân ra xem sao. Hai triệu người, mỗi người mở menu năm lần một ngày, mỗi menu 50 KB:

- Mỗi ngày server gửi đi ${calc('2e6 * 5 * 50e3 / 1e9', '500')} GB, mà gần hết là gửi lại đúng những gì máy khách đang có.
- Khách thì đợi thêm một lượt đi về cho mỗi lần mở, và vào thang máy là không xem được gì.

Vậy là giữ thì có lúc sai, mà không giữ thì chậm và tốn. Cache nào cũng phải trả lời ba câu hỏi, đó là giữ gì, giữ bao lâu, và khi nào thì xoá. Cả chương này đi trả lời ba câu đó.

! Chọn bừa “cache năm phút cho chắc” thường chẳng được lợi gì. Khách mở menu cách nhau cả tiếng thì thời hạn năm phút lần nào cũng đã hết, nên app vẫn tải lại y như không có cache. Bạn kéo hai thanh trong hình sẽ thấy.`],
      v: ['sum', { title: 'Một khách mở menu mười lần trong ngày', in: [['Mở cách nhau', [5, 10, 30, 60, 120], 3, x => `${x} phút`], ['Thời hạn giữ', [0, 5, 30, 60, 240, 1440], 1, x => x ? x < 60 ? `${x} phút` : `${x / 60} giờ` : 'không giữ']],
        out: (gap, keep) => { const n = keep ? Math.ceil(10 / Math.max(1, Math.ceil(keep / gap))) : 10; return [['Số lần tải', `${n} lần`, n > 7 ? C.coral : C.sage], ['Đỡ được', `${10 - n} lần`, C.sage], ['Giá cũ tới', keep ? keep < 60 ? `${keep} phút` : `${keep / 60} giờ` : 'không cũ', keep > 240 ? C.coral : C.cream]]; },
        say: (gap, keep) => !keep ? 'Lần nào cũng tải, nên không bao giờ thấy giá cũ, và lần nào cũng phải đợi.' : keep <= gap ? 'Thời hạn ngắn hơn khoảng cách giữa hai lần mở, nên lần nào mở cũng đã hết hạn. **Có cache mà như không.**' : keep > 240 ? 'Gần như không phải tải lại, nhưng khách có thể nhìn giá của hôm qua suốt cả ngày.' : 'Vài lần mở liền nhau dùng chung một lần tải, và giá chỉ cũ trong một khoảng ngắn.' }] },
    { t: 'Server dặn giữ bao lâu, và cách hỏi lại cho rẻ', s: 'Lời dặn của server', g: 'c', src: ['rfc-cache', 'ap-urlcache', 'okhttp-cache', 'chay'], new: { 'max-age': 'Số giây mà một bản tải về được dùng luôn, khỏi hỏi lại server.', ETag: 'Dấu của một bản dữ liệu, nội dung đổi thì dấu đổi theo.' }, d: [`
Người biết menu bao lâu mới đổi một lần là backend, chứ không phải app. Vì vậy HTTP có sẵn chỗ để server dặn. Bạn xin một quán, rồi hỏi lại kèm dấu của bản đang giữ:`, http({ title: 'Lần hai chỉ hỏi là có đổi không', run: `HTTP/1.1 200 OK
Content-Type: application/json
ETag: "d85b5e20"
Cache-Control: max-age=60, stale-while-revalidate=300
Content-Length: 66

{"id": 1, "name": "Phở Góc Phố", "open": true, "fee": 15000}
--- hỏi lại, kèm dấu của bản đang giữ
HTTP/1.1 304 Not Modified
ETag: "d85b5e20"
Cache-Control: max-age=60, stale-while-revalidate=300` })`
curl -i localhost:8080/shops/1

echo "--- hỏi lại, kèm dấu của bản đang giữ"
curl -i localhost:8080/shops/1 -H 'If-None-Match: "d85b5e20"'`, `
- «max-age=60» nghĩa là trong 60 giây tới app cứ dùng bản này, khỏi hỏi gì cả.
- «ETag» là dấu của bản này. Hết 60 giây, app gửi dấu ấy lên trong «If-None-Match».
- Mã **304** nghĩa là chưa đổi gì, bản đang giữ vẫn đúng. Phản hồi này không có phần thân.

Bạn được lợi ở số byte, còn thời gian thì không. Menu 50 KB chưa đổi thì khỏi tải lại 50 KB, nhưng app vẫn phải đợi một lượt đi về để nghe chữ “chưa đổi”.

Trên iOS, «URLSession» tự làm những việc này khi server gửi đúng header, vì «URLCache» bật sẵn. OkHttp của Android thì mặc định tắt, bạn phải chỉ cho nó một thư mục.

! «no-cache» không có nghĩa là cấm giữ. Nó cho giữ, nhưng lần nào dùng cũng phải hỏi lại server trước. Muốn cấm giữ hẳn thì server phải gửi «no-store».`],
      v: seq('Xin lại menu của một quán', 'app=App api=Server', {
        'Còn hạn': [['0 amber mở lại sau 20 giây', 'Bản trong máy mới 20 giây, còn trong hạn 60 giây.', [['Tải về', '0 byte'], ['Phải đợi', '0 ms']]], ['0 safe dùng luôn bản đang có', 'Không có lời gọi nào cả. Đây là lần nhanh nhất.', [['Tải về', '0 byte'], ['Phải đợi', '0 ms', 1]]]],
        'Hết hạn, chưa đổi': [['0>1 ask bản d85b còn đúng?', 'App gửi dấu của bản đang giữ.', [['Tải về', '0 byte'], ['Phải đợi', '100 ms']]], ['1>0 ans 304 chưa đổi', 'Phản hồi chỉ có header. App dùng tiếp bản cũ thêm 60 giây nữa.', [['Tải về', 'vài trăm byte', 1], ['Phải đợi', '100 ms', 1]]]],
        'Hết hạn, đã đổi': [['0>1 ask bản d85b còn đúng?', 'Câu hỏi y hệt lần trước.', [['Tải về', '0 byte'], ['Phải đợi', '100 ms']]], ['1>0 ans 200 menu mới', 'Dấu không còn khớp nên server gửi luôn bản mới kèm dấu mới. App không phải hỏi thêm lần nữa.', [['Tải về', '50 KB', 1], ['Phải đợi', '100 ms và tải', 1]]]] }) },
    { t: 'Hiện bản hơi cũ trong lúc đi lấy bản mới', s: 'Hai mốc thời hạn', g: 'm', src: ['rfc-stale', 'bl-cache', 'msd-cache', 'chay'], new: { 'stale-while-revalidate': 'Cho phép dùng bản đã quá hạn thêm một lúc, trong khi lấy bản mới ở phía sau.' }, d: [`
Một thời hạn thì chỉ có hai kết cục, dùng luôn hoặc bắt khách đợi. Đặt **hai mốc** sẽ có thêm lựa chọn ở giữa, là hiện bản đang có rồi âm thầm lấy bản mới. HTTP gọi cách này là **stale-while-revalidate**, và bạn vừa thấy nó trong header ở bước trước.`, swift({ title: 'Bản trong máy dùng được tới đâu', run: `chưa có gì: đợi mạng
30 giây: dùng luôn
3600 giây: hiện rồi cập nhật
200000 giây: đợi mạng` })`
struct Rule { let fresh: Double; let keep: Double }  // giây

func plan(age: Double?, _ rule: Rule) -> String {
    guard let age, age < rule.keep else { return "đợi mạng" }
    return age < rule.fresh ? "dùng luôn" : "hiện rồi cập nhật"
}

let menu = Rule(fresh: 60, keep: 86_400)
print("chưa có gì:", plan(age: nil, menu))
for age in [30.0, 3_600, 200_000] {
    print("\(Int(age)) giây:", plan(age: age, menu))
}`, `
Hai mốc đó đặt bao nhiêu thì xét **hậu quả khi dữ liệu cũ**, chứ đừng xét nó hay đổi hay không:

${grid('Dữ liệu|Dùng luôn trong|Còn hiện được trong|Nếu cũ thì sao', [
  ['Tên và ảnh quán', '1 ngày', '30 ngày', 'Khách khó mà nhận ra'],
  ['Menu và giá', '1 phút', '1 ngày', 'Xem thì được, lúc đặt server tính lại giá'],
  ['Trạng thái đơn đang giao', 'Không', '10 phút, kèm giờ', 'Khách xuống đường đợi nhầm lúc'],
  ['Số dư ví', 'Không', 'Không', 'Khách tưởng còn tiền để trả']], 'Hai mốc thời hạn cho bốn loại dữ liệu và hậu quả khi dữ liệu cũ')}

Dòng thứ hai chữa đúng câu chuyện ở đầu chương. Menu cũ vẫn được hiện, nhưng lúc đặt thì app gửi kèm giá mà khách đang thấy. Server thấy khác giá hiện tại thì trả lỗi, và app hỏi lại khách “giá đã đổi thành 50.000, bạn vẫn đặt chứ?”.`],
      v: ['sum', { title: 'Bản trong máy cũ tới đâu thì còn dùng', in: [['Đã lưu cách đây', [10, 45, 300, 3600, 43200, 172800], 2, x => x < 60 ? `${x} giây` : x < 3600 ? `${x / 60} phút` : `${x / 3600} giờ`]],
        out: age => [['Ảnh quán', 86400, 2592000], ['Menu', 60, 86400], ['Đơn đang giao', 0, 600], ['Số dư ví', 0, 0]].map(([n, fresh, keep]) => age < fresh ? [n, 'dùng luôn', C.sage] : age < keep ? [n, 'hiện, cập nhật', C.amber] : [n, 'đợi mạng', C.coral]),
        say: age => age < 60 ? 'Mới lưu nên ba loại đầu đều hiện ngay. Số dư ví thì lúc nào cũng phải hỏi server.' : age < 600 ? 'Menu và đơn hàng đã quá mốc thứ nhất, nên app hiện ra rồi cập nhật ở phía sau.' : age < 86400 ? 'Trạng thái đơn cũ quá 10 phút thì không nên hiện nữa. Menu vẫn xem tạm được.' : 'Chỉ còn ảnh quán là hiện được. Menu của hai hôm trước dễ làm khách tính nhầm tiền.' }] },
    { t: 'Đầy bộ nhớ thì bỏ bản lâu không dùng nhất', s: 'Bỏ bản nào đi', g: 'c', src: ['msd-cache', 'msd-anh', 'ap-urlcache', 'chay'], new: { LRU: 'Cách dọn cache bằng việc bỏ đi bản lâu nhất chưa ai dùng tới.' }, d: [`
Bộ nhớ có hạn nên giữ thêm một bản thì phải bỏ một bản khác. Người ta hay chọn bỏ bản **lâu nhất chưa ai dùng tới**, gọi tắt là LRU, vì cái vừa xem thường được xem lại. Mỗi lần một bản được dùng, nó nhảy lên đầu hàng, và lúc đầy thì bản đứng cuối bị bỏ:`, swift({ title: 'Giữ được ba quán', run: `["Chè", "Phở", "Cơm"] tải 4 lần` })`
struct Recent {
    private(set) var names: [String] = []      // mới dùng đứng đầu
    private(set) var downloads = 0
    let limit: Int

    init(limit: Int) { self.limit = limit }

    mutating func open(_ name: String) {
        if let i = names.firstIndex(of: name) {
            names.remove(at: i)                // có sẵn, đưa lên đầu
        } else {
            downloads += 1
            if names.count == limit { names.removeLast() }
        }
        names.insert(name, at: 0)
    }
}

var cache = Recent(limit: 3)
for shop in ["Phở", "Bún", "Cơm", "Phở", "Chè"] { cache.open(shop) }
print(cache.names, "tải \(cache.downloads) lần")`, `
Bún bị bỏ dù được tải sau Phở, vì Phở vừa được mở lại. Nếu bỏ theo thứ tự tải về thì quán khách hay ghé nhất lại là quán bị bỏ sớm nhất.

App thường có **hai lớp**. Lớp trong bộ nhớ rất nhanh nhưng tắt app là mất, iOS có «NSCache» và Android có «LruCache». Lớp trên ổ đĩa chậm hơn, bù lại mở app lần sau vẫn còn. Tìm thì tìm lớp nhanh trước, không có mới xuống lớp chậm, sau cùng mới ra mạng.

Giới hạn nên tính theo **dung lượng**, đừng tính theo số món. Một trăm tấm ảnh nhỏ và một trăm tấm ảnh chụp bằng máy xịn khác nhau cả trăm lần.

Database trong máy cũng cần một luật dọn, vì nó chỉ có lớn thêm. Chẳng hạn mỗi lần mở app, bạn xoá những đơn đã giao quá 90 ngày. Khách cần xem lại thì app tải từ server.`],
      v: strips('Cache giữ được ba quán', 'Vừa_mở Cache', [
        ['Khách mở Phở, Bún rồi Cơm. Quán mới mở nhất đứng đầu.', ['Phở Bún Cơm', 'Cơm Bún Phở'], [['Số lần tải', '3']]],
        ['Mở lại Phở. Có sẵn trong máy nên không phải tải, và nó nhảy lên đầu.', ['Phở Bún Cơm =Phở', '=Phở Cơm Bún'], [['Số lần tải', '3']]],
        ['Mở Chè. Cache đầy nên Bún, quán đứng cuối, bị bỏ đi.', ['Phở Bún Cơm Phở +Chè', '+Chè Phở Cơm -Bún'], [['Số lần tải', '4', 1]]]]) },
    { t: 'Bốn lúc phải xoá cache mà không đợi hết hạn', s: 'Khi nào phải xoá', g: 'm', src: ['msd-cache', 'bl-cache', 'ap-urlcache'], d: [`
Thời hạn lo được những thay đổi mà app không hay biết. Còn có bốn lúc app biết chắc là bản đang giữ đã sai, nên phải xoá ngay:

- **Khách vừa sửa.** Đổi địa chỉ xong thì bỏ hồ sơ đang giữ, không thì màn hình lại hiện địa chỉ cũ.
- **Khách đăng xuất.** Người đăng nhập sau không được thấy đơn của người trước. Xoá cả ổ đĩa lẫn bộ nhớ.
- **App lên bản mới.** Kiểu dữ liệu đã đổi thì bản cũ đọc lên không được. Ghi số phiên bản vào tên thư mục cache, đổi số là coi như xoá sạch.
- **Server báo có thay đổi**, qua thông báo hoặc qua lần đồng bộ, như chương 17 và 21 sẽ nói.

Tên dùng để tìm trong cache cũng hay sai. Nếu chỉ đặt tên theo địa chỉ «/orders» thì đổi tài khoản, đổi ngôn ngữ, đổi thành phố vẫn ra cùng một bản. Mọi điều làm câu trả lời khác đi đều phải nằm trong tên đó.

@ Cache sai rất khó tìm, vì máy của bạn chạy đúng và khách chỉ thấy lạ một lúc rồi hết. Hãy cho app một nút xoá cache trong trang cài đặt, để tổng đài có cách hướng dẫn. Và ghi nhật ký mỗi lần hiện dữ liệu cũ hơn mức cho phép.

# Dữ liệu nhỏ, ít xem lại, hoặc lộ ra có hại thì đừng cache. Kết quả tìm kiếm, mã xác nhận, số thẻ đều thuộc nhóm này. «URLCache» ghi cả phản hồi HTTPS xuống ổ đĩa, nên những lời gọi nhạy cảm thì server phải gửi «no-store».`],
      v: ['sorter', { title: 'Có phải xoá cache lúc này không?', ask: 'Chuyện này vừa xảy ra. Phải xoá bản đang giữ không?', yes: 'Xoá', no: 'Cứ để', items: [
        { txt: 'Khách đăng xuất để người khác dùng máy.', yes: true, why: 'Đơn hàng và địa chỉ của người trước nằm trong đó. Xoá cả bộ nhớ lẫn ổ đĩa.' },
        { txt: 'Khách tắt hẳn app rồi mở lại sau 10 phút.', yes: false, why: 'Dữ liệu không sai đi vì app bị tắt. Thời hạn vẫn tính như bình thường.' },
        { txt: 'Khách vừa đổi số điện thoại nhận hàng.', yes: true, why: 'Bản hồ sơ đang giữ chắc chắn đã cũ. Tốt nhất là ghi đè luôn bằng bản server vừa trả về.' },
        { txt: 'Máy chuyển từ Wi-Fi sang 4G.', yes: false, why: 'Đổi mạng không làm dữ liệu đổi. Trên 4G thì cache còn quý hơn vì khách trả tiền dung lượng.' },
        { txt: 'Bản app mới thêm trường “ghi chú” vào kiểu dữ liệu đã cất.', yes: true, why: 'Bản cũ thiếu trường này nên có thể không đọc được. Dựng lại từ server là chắc nhất.' }] }] }
  ],
  quiz: [
    { q: 'Menu có header «max-age=60» và «ETag». Khách mở lại menu sau 5 phút, quán chưa đổi gì. App phải làm gì và tốn bao nhiêu?', a: ['Tải lại đủ menu, vì đã quá hạn 60 giây', 'Hỏi lại một lượt, nhận 304 rồi dùng bản cũ', 'Dùng luôn bản cũ, vì menu vẫn như vậy'], c: 1, g: 0, at: 2, w: 'App không thể tự biết là menu chưa đổi, nên vẫn mất một lượt đi về. Phần đỡ được là 50 KB dữ liệu.' },
    { q: 'Bạn đặt thời hạn cho trạng thái đơn đang giao. Nên dựa vào điều gì trước?', a: ['Trạng thái đơn đổi mấy lần trong một giờ', 'Phản hồi này nặng bao nhiêu KB', 'Khách làm sai chuyện gì nếu thấy bản cũ'], c: 2, g: 1, at: 3, w: 'Ảnh quán có đổi hằng tuần thì hiện bản cũ cũng không sao. Trạng thái đơn chỉ đổi bốn lần mà hiện sai một lần là khách xuống đường đợi giữa trưa nắng.' },
    { q: 'Hai anh em dùng chung một máy tính bảng. Người em đăng nhập vào thì thấy đơn của người anh trong vài giây rồi mới hết. Lỗi ở đâu?', a: ['Cache đặt tên theo địa chỉ, thiếu mã người dùng', 'Server trả nhầm đơn của người đăng nhập trước đó', 'Token của người anh vẫn còn hạn dùng'], c: 0, g: 2, at: 5, w: 'App hiện bản đang có trước rồi mới cập nhật, và bản đó là của người anh. Phải xoá lúc đăng xuất, và đưa mã người dùng vào tên của cache.' },
    { q: 'App cần giữ danh sách voucher của khách. Bạn đặt hai mốc thời hạn là bao nhiêu, và làm gì để voucher đã dùng không gây rắc rối?', g: 1, at: 3, own: 'Dùng luôn trong khoảng một phút, còn hiện được trong một ngày kèm giờ cập nhật. Khách xem danh sách voucher cũ thì chưa mất gì. Rắc rối chỉ nằm ở lúc áp voucher vào đơn, nên việc kiểm tra phải do server làm lúc đặt. Voucher hết hạn hoặc đã dùng thì server trả lỗi riêng, app báo cho khách và cập nhật lại danh sách. Dùng xong một voucher thì xoá ngay bản đang giữ.' },
    { q: 'Đọc cache trong máy mất 5 ms, gọi mạng mất 200 ms. Chín trong mười lần mở là có sẵn. Khách thuộc nhóm chậm nhất, tức p99, thấy bao nhiêu?', old: 'do-tre', at: 2, a: ['Khoảng 5 ms, vì phần lớn là có sẵn', 'Khoảng 25 ms, vì tính trung bình ra vậy', 'Khoảng 200 ms, vì một phần mười vẫn ra mạng'], c: 2, w: 'Cứ một trăm lần thì mười lần ra mạng, nên lần chậm thứ 99 chắc chắn nằm trong nhóm đó. Cache kéo trung bình xuống rất đẹp mà không cứu được p99.' }
  ]
},
{
  id: 'anh-video', name: 'Tải ảnh và video vừa đủ nét', sum: 'Xin ảnh đúng cỡ khung hình, tải một lần cho nhiều ô, tải sẵn đúng lúc, và để video tự đổi mức nét theo mạng.',
  goals: ['Tính được một tấm ảnh chiếm bao nhiêu bộ nhớ và chọn đúng cỡ cần tải', 'Vẽ được đường đi của một tấm ảnh trong danh sách đang cuộn', 'Nói được lúc nào nên tải sẵn, lúc nào chỉ tốn dữ liệu của khách'],
  mine: 'Chọn một màn hình có danh sách ảnh trong app của bạn. Xem ảnh tải về rộng bao nhiêu điểm ảnh, rồi so với khung đang hiện nó (nhớ nhân với 2 hoặc 3). Tính thử xem số ảnh đang hiện cùng lúc chiếm bao nhiêu bộ nhớ.',
  steps: [
    { t: 'Tệp ảnh 3 MB nhưng chiếm 49 MB bộ nhớ', s: 'Ảnh nặng hơn tưởng', g: 'v', src: ['msd-anh', 'ap-jetsam', 'tinh'], d: [`
Quán chụp tô phở bằng điện thoại rồi đăng lên. Tệp JPEG chỉ 3 MB nên không ai để ý. Nhưng muốn vẽ ra màn hình, app phải giải nén tệp đó thành từng điểm ảnh, và mỗi điểm chiếm 4 byte:

- Ảnh chụp rộng 4.032 và cao 3.024 điểm ảnh, nên chiếm ${calc('4032 * 3024 * 4 / 1e6', '48,8')} MB bộ nhớ.
- Ô ảnh trong danh sách rộng 120 điểm, trên màn hình 3x là 360 điểm ảnh. Nó chỉ cần ${calc('360 * 360 * 4 / 1e3', '518')} KB.
- Tám quán đang hiện mà ô nào cũng giữ ảnh gốc thì hết ${calc('8 * 4032 * 3024 * 4 / 1e6', '390')} MB.

Dùng nhiều tới mức đó thì hệ điều hành tắt app để lấy lại bộ nhớ. Khách thấy app tự thoát giữa lúc đang cuộn. Còn bạn thì tìm không ra lỗi, vì báo cáo của những lần bị tắt kiểu này không chỉ ra dòng code nào cả.

! Nén JPEG mạnh tay hơn không cứu được chuyện này. Tệp nhỏ đi nên tải nhanh hơn, nhưng số điểm ảnh vẫn y nguyên, mà bộ nhớ thì tính theo số điểm ảnh.`],
      v: ['sum', { title: 'Bộ nhớ cho ảnh trong một danh sách', in: [['Ảnh tải về', [0, 1, 2, 3], 3, i => ['360 × 360', '800 × 600', '1600 × 1200', '4032 × 3024'][i], true], ['Số ảnh đang giữ', [4, 8, 20, 40], 1, x => `${x} tấm`]],
        out: (i, n) => { const one = [360 * 360, 800 * 600, 1600 * 1200, 4032 * 3024][i] * 4, all = one * n; return [['Mỗi tấm', bytes(one), i > 2 ? C.coral : C.cream], ['Tất cả', bytes(all), all > 3e8 ? C.coral : all > 1e8 ? C.amber : C.sage], ['Gấp ô cần', `${round3(one / 518400)} lần`, C.lav]]; },
        say: (i, n) => { const all = [360 * 360, 800 * 600, 1600 * 1200, 4032 * 3024][i] * 4 * n; return all > 3e8 ? 'Nhiều máy sẽ tắt app ở mức này. **Khách thấy app tự thoát** trong lúc cuộn.' : i ? 'Vẫn chạy được, nhưng phần lớn điểm ảnh bị thu nhỏ rồi vứt đi ngay trước khi vẽ.' : 'Vừa đúng số điểm ảnh mà ô cần, không thừa điểm nào.'; } }] },
    { t: 'Xin ảnh đúng cỡ khung đang hiện nó', s: 'Xin đúng cỡ', g: 'c', src: ['msd-anh', 'msd-api', 'mdn-cache', 'chay'], d: [`
Cách chữa là đừng tải ảnh gốc về. Lúc quán đăng ảnh, server cắt sẵn vài cỡ. App biết khung của mình rộng bao nhiêu nên nó chọn cỡ, lấy bản nhỏ nhất mà vẫn đủ nét:`, swift({ title: 'Chọn trong bốn cỡ có sẵn', run: `ô trong danh sách: 400
màn hình chi tiết: 1600
ảnh đại diện: 200` })`
let sizes = [200, 400, 800, 1600]       // bề rộng, server cắt sẵn

func pick(points: Double, scale: Double) -> Int {
    let need = Int(points * scale)      // số điểm ảnh thật của khung
    return sizes.first { $0 >= need } ?? 1600
}

print("ô trong danh sách:", pick(points: 120, scale: 3))
print("màn hình chi tiết:", pick(points: 393, scale: 3))
print("ảnh đại diện:", pick(points: 48, scale: 3))`, `
Sao không cho app xin đúng 360, 1.179 hay 144? Vì mỗi dòng máy có một bề rộng khác nhau, và server sẽ phải cắt rồi cất hàng trăm bản cho một tấm ảnh. Chỉ có bốn cỡ thì khách nào cũng dùng chung bốn tệp đó, nên hầu như lúc nào cũng có sẵn.

Địa chỉ ảnh nên chứa một đoạn mã tính từ nội dung, kiểu «/anh/7f3a-400.webp». Quán đổi ảnh thì địa chỉ đổi theo. Nhờ vậy một địa chỉ không bao giờ đổi nội dung, và server dặn được là cứ giữ một năm, khỏi hỏi lại: «max-age=31536000, immutable». Bạn cũng không phải nghĩ lúc nào xoá cache ảnh nữa.`],
      v: ['tabs', { title: 'Ba khung hình trên cùng một điện thoại', tabs: [
        { name: 'Danh sách', s: { 'khung hình': '120 điểm', 'điểm ảnh': '360', 'nên tải': 'bản 400' }, n: 'Dư một chút, và mười mấy ô trong danh sách dùng chung một cỡ.', alt: 'Khung 120 điểm trên màn hình 3x cần 360 điểm ảnh, nên tải bản rộng 400.' },
        { name: 'Chi tiết', s: { 'khung hình': '393 điểm', 'điểm ảnh': '1.179', 'nên tải': 'bản 1600' }, n: 'Bản 800 sẽ bị mờ. Trong lúc đợi bản lớn, app hiện tạm bản 400 đang có sẵn từ danh sách.', alt: 'Khung 393 điểm cần 1.179 điểm ảnh, nên tải bản rộng 1600.' },
        { name: 'Ảnh đại diện', s: { 'khung hình': '48 điểm', 'điểm ảnh': '144', 'nên tải': 'bản 200' }, n: 'Ảnh đại diện hiện ở khắp nơi, nên tải nhầm bản lớn là phí nhiều nhất.', alt: 'Khung 48 điểm cần 144 điểm ảnh, nên tải bản rộng 200.' }] }] },
    { t: 'Ba ô cùng cần một ảnh thì chỉ tải một lần', s: 'Đường đi của ảnh', g: 'c', src: ['msd-anh', 'chay'], d: [`
Mỗi ô ảnh đi tìm theo thứ tự ở chương trước. Đầu tiên là bộ nhớ, nơi giữ ảnh **đã giải nén** nên vẽ được ngay. Không có thì xuống ổ đĩa, nơi giữ tệp còn nén cho đỡ tốn chỗ. Cuối cùng mới ra mạng.

Khi danh sách hiện lên, nhiều ô có thể xin cùng một ảnh trong cùng một lúc, chẳng hạn logo của một chuỗi quán. Bạn đã gặp chuyện này với token ở chương 10, và cách chữa cũng vậy. Người tới sau đợi chung với người tới trước:`, swift({ title: 'Ba lời xin, một lần tải', run: `["ảnh 7", "ảnh 7", "ảnh 7"]
tải 1 lần` })`
actor ImageLoader {
    private var memory: [Int: String] = [:]
    private var running: [Int: Task<String, Never>] = [:]
    private(set) var downloads = 0

    func image(_ id: Int) async -> String {
        if let ready = memory[id] { return ready }
        if let task = running[id] { return await task.value }
        let task = Task { await download(id) }
        running[id] = task
        let image = await task.value
        memory[id] = image
        running[id] = nil
        return image
    }
    private func download(_ id: Int) async -> String {
        downloads += 1
        try? await Task.sleep(for: .milliseconds(20))
        return "ảnh \(id)"
    }
}

let loader = ImageLoader()
async let a = loader.image(7)
async let b = loader.image(7)
async let c = loader.image(7)
print(await [a, b, c])
print("tải \(await loader.downloads) lần")`, `
Bộ tải ảnh còn ba việc nữa, và thư viện nào cũng làm sẵn. Nó giải nén ở luồng nền để màn hình không khựng, bỏ những lời xin mà khách đã cuộn qua, và cho ảnh đang thấy đi trước ảnh tải sẵn.

! Danh sách hay dùng lại ô cũ cho dòng mới. Ảnh của dòng cũ về muộn sẽ đè lên dòng mới, và quán bún hiện ảnh phở. Trước khi gắn ảnh vào ô, phải hỏi lại xem ô này còn đang đợi đúng tấm ảnh đó không.`],
      v: sys('Ba ô cùng xin một tấm ảnh', 'ui1=Ô_1 . cache=Bộ_nhớ / ui2=Ô_2 wire=Bộ_tải_ảnh file=Ổ_đĩa / ui3=Ô_3 . cdn=Kho_ảnh', 'ui1-wire ui2-wire ui3-wire wire-cache wire-file wire-cdn', [
        ['Danh sách vừa hiện, ba ô cùng xin ảnh số 7.', 'ui1>wire ask ảnh 7; ui2>wire ask ảnh 7; ui3>wire ask ảnh 7', { kv: [['Lời xin', '3'], ['Số lần tải', '0']] }],
        ['Bộ tải tìm trong bộ nhớ rồi tới ổ đĩa. Cả hai nơi đều chưa có.', 'wire>cache ask có chưa?; wire>file ask', { kv: [['Lời xin', '3'], ['Số lần tải', '0']] }],
        ['Chỉ có một lời gọi đi ra mạng. Hai ô kia đợi chung kết quả đó.', 'wire>cdn ask ảnh 7', { kv: [['Lời xin', '3'], ['Số lần tải', '1', 1]] }],
        ['Tệp về được cất xuống ổ đĩa. Bản đã giải nén nằm trong bộ nhớ, và cả ba ô cùng có ảnh.', 'cdn>wire data 40 KB; wire>file data; wire>cache data đã giải nén; wire>ui1 ans ảnh; wire>ui2 ans ảnh; wire>ui3 ans ảnh', { kv: [['Lời xin', '3'], ['Số lần tải', '1', 1]] }]]) },
    { t: 'Gửi kèm một bản mờ 200 byte để khách khỏi nhìn ô xám', s: 'Bản mờ hiện trước', g: 'm', src: ['fb-preview', 'msd-anh', 'tinh'], d: [`
Tải ảnh đúng cỡ rồi thì mạng yếu vẫn phải đợi. Ứng dụng Facebook từng gặp cảnh này với ảnh bìa nặng khoảng 100 KB. Trên mạng 2G chạy 32 KB mỗi giây, một tấm ảnh mất hơn ${calc('100 / 32', '3')} giây mới xong. Trước đó còn một lượt gọi API để biết địa chỉ ảnh.

Meta giải quyết bằng cách nhét luôn một bản rất nhỏ của ảnh vào phản hồi đầu tiên. Họ thu ảnh xuống 42 × 42 điểm, nén lại còn khoảng **200 byte**, rồi app phóng to và làm mờ. Khách thấy ngay màu và hình khối của tấm ảnh, sau đó bản nét mới thay vào.

Riêng phần đầu tệp JPEG đã dài hơn 200 byte. Họ để phần đầu đó nằm sẵn trong app vì ảnh nào cũng giống nhau, và chỉ gửi phần ruột. Meta đo được trang cá nhân hiện nhanh hơn 30% trên mạng chậm.

~ Bưu phẩm lớn chưa tới, nhưng thư báo đã dán sẵn một tấm hình nhỏ. Người nhận biết ngay đó là gói gì, nên thấy đỡ sốt ruột hơn hẳn.

App của bạn có thể dùng bản đơn giản hơn. Server tính màu chính của ảnh rồi gửi kèm một mã màu 7 ký tự, và app tô nền ô bằng màu đó trong lúc đợi.`],
      v: seq('Mở trang của một quán trên mạng yếu', 'app=App api=Server cdn=Kho_ảnh', {
        'Không có bản mờ': [['0>1 ask thông tin quán', 'App hỏi thông tin quán.', [['Khách thấy', 'vòng quay']]], ['1>0 ans tên, giá, địa chỉ ảnh', 'Có chữ rồi, nhưng chỗ của ảnh là một ô xám.', [['Khách thấy', 'chữ và ô xám']]], ['0>2 ask ảnh 100 KB', 'App đi tải ảnh, mất thêm hơn ba giây.', [['Khách thấy', 'chữ và ô xám', 1]]], ['2>0 data 100 KB', 'Ảnh hiện ra sau cùng.', [['Khách thấy', 'ảnh nét']]]],
        'Có bản mờ': [['0>1 ask thông tin quán', 'Vẫn là lời hỏi đó.', [['Khách thấy', 'vòng quay']]], ['1>0 ans thêm 200 byte', 'Phản hồi chỉ nặng thêm 200 byte, mà ảnh mờ hiện ra cùng lúc với chữ.', [['Khách thấy', 'chữ và ảnh mờ', 1]]], ['0>2 ask ảnh 100 KB', 'App đi tải bản nét trong lúc khách đã đọc được trang.', [['Khách thấy', 'chữ và ảnh mờ', 1]]], ['2>0 data 100 KB', 'Bản nét thay chỗ bản mờ.', [['Khách thấy', 'ảnh nét']]]] }) },
    { t: 'Tải sẵn phần khách sắp xem, và biết lúc nào nên dừng', s: 'Tải sẵn', g: 'm', src: ['msd-prefetch', 'msd-anh', 'ap-lowdata', 'tinh'], d: [`
Khách cuộn tới cuối danh sách mới đi tải trang sau thì lần nào họ cũng phải đợi. Nếu app tải trước khi họ tới nơi, danh sách sẽ liền mạch như không có hồi kết. Tải trước bao nhiêu thì tính được:

- Khách cuộn 6 dòng mỗi giây, một trang mất 0,5 giây để tải.
- Trong lúc tải, khách đi thêm ${calc('6 * 0.5', '3')} dòng, nên phải bắt đầu khi còn ít nhất 3 dòng nữa.
- Mạng yếu mất 2 giây thì phải bắt đầu khi còn ${calc('6 * 2', '12')} dòng.

Nhưng cái gì tải sẵn mà khách không xem tới là tốn tiền của họ và tốn pin. Bốn quy tắc sau giữ cho việc tải sẵn khỏi thành phí phạm:

- **Xếp sau** mọi ảnh đang hiện trên màn hình.
- **Tải ít một**, cuộn tới đâu thì thêm tới đó, thay vì tải trước cả danh sách.
- **Dừng hẳn** khi khách bật chế độ dữ liệu thấp hoặc máy yếu pin. Trên iOS, đặt «allowsConstrainedNetworkAccess» bằng «false» cho những lời gọi này.
- **Đo** xem bao nhiêu phần trăm ảnh tải sẵn được xem tới. Dưới một nửa thì bớt đi.

# Màn hình ít người vào, danh sách chỉ vài dòng, hay trang chi tiết mà khách chỉ mở một trong hai mươi quán, đều không đáng tải sẵn. Và đừng bao giờ tải sẵn những địa chỉ làm thay đổi dữ liệu trên server.`],
      v: ['sum', { title: 'Bắt đầu tải trang sau lúc nào', in: [['Khách cuộn', [1, 3, 6, 12], 2, x => `${x} dòng/giây`], ['Tải một trang', [200, 500, 1000, 2000], 1, x => `${x} ms`], ['Bắt đầu khi còn', [0, 3, 6, 12, 24], 0, x => x ? `${x} dòng` : 'hết dòng']],
        out: (v, ms, left) => { const wait = Math.max(0, ms - left / v * 1000); return [['Tới cuối sau', `${round3(left / v)} giây`, C.cream], ['Khách phải đợi', wait ? `${Math.round(wait)} ms` : 'không', wait ? C.coral : C.sage], ['Dư ra', `${Math.max(0, left - Math.ceil(v * ms / 1000))} dòng`, left > v * ms / 500 ? C.amber : C.cream]]; },
        say: (v, ms, left) => left / v * 1000 < ms ? 'Khách tới cuối danh sách trước khi trang sau kịp về, nên họ thấy vòng quay.' : left > v * ms / 500 ? 'Khách không phải đợi, nhưng app tải sớm hơn cần thiết. Nếu họ dừng lại ở đây thì trang đó tải phí.' : '**Vừa kịp.** Trang sau về tới đúng lúc khách cần.' }] },
    { t: 'Video chia thành từng khúc, mỗi khúc chọn lại độ nét', s: 'Video theo khúc', g: 'c', src: ['ap-hls', 'rfc-hls', 'chay'], new: { HLS: 'Cách phát video của Apple, cắt video thành nhiều khúc ngắn và có sẵn vài mức nét cho app chọn.' }, d: [`
Video dài thì không thể đợi tải xong mới xem. HLS cắt video thành những khúc vài giây, và mỗi khúc có sẵn vài mức nét. App tải một tệp mục lục trước, rồi lấy lần lượt từng khúc.

Điểm hay nằm ở chỗ mỗi khúc là một lần chọn lại. App đo xem khúc vừa rồi tải nhanh cỡ nào, chừa ra một ít cho chắc, rồi chọn mức nét cao nhất mà mạng chịu được:`, swift({ title: 'Chọn mức nét cho khúc kế tiếp', run: `mạng 7000 → 1080p
mạng 4000 → 720p
mạng 900 → 360p` })`
struct Level { let name: String; let kbps: Double }
let levels = [Level(name: "1080p", kbps: 5_000),
              Level(name: "720p", kbps: 2_500),
              Level(name: "360p", kbps: 800)]

func next(measured: Double) -> String {
    let safe = measured * 0.8           // chừa 20% phòng khi mạng tụt
    return levels.first { $0.kbps <= safe }?.name ?? "360p"
}

for speed in [7_000.0, 4_000, 900] {
    print("mạng \(Int(speed)) →", next(measured: speed))
}`, `
Nhờ vậy, khách đi vào hầm thì hình mờ đi chứ không đứng lại. «AVPlayer» của Apple và ExoPlayer trên Android làm hết việc này, bạn chỉ đưa cho chúng địa chỉ của tệp mục lục.

@ Ảnh là phần hay hỏng nhất mà lại ít quan trọng nhất trong app đặt món. Kho ảnh hỏng thì app nên hiện ô màu với tên món, và nút đặt vẫn bấm được. Nếu cả màn hình phải đợi đủ ảnh mới hiện, thì kho ảnh hỏng là quán ngừng bán.

# Video dưới mười giây, như hình động của món ăn, thì một tệp nhỏ là đủ. Cắt khúc cho nó chỉ thêm tệp mục lục và thêm lượt gọi.`],
      v: ['timeline', { title: 'Xem video 24 giây, mạng yếu đi ở giữa', unit: 'giây', tick: 6, keys: { run: 'Đang phát', block: 'Đứng hình', wait: 'Đang tải', other: 'Đang tải khúc nhẹ' }, modes: [
        { name: 'Một tệp nét cao', lanes: [{ n: 'Khách', segs: [[0, 2, '', 'block'], [2, 10, 'phát 1080p', 'run'], [12, 14, 'đứng hình', 'block'], [26, 14, 'phát tiếp', 'run']] }, { n: 'Mạng', segs: [[0, 12, 'mạng khoẻ', 'wait'], [12, 14, 'mạng yếu, vẫn tải 1080p', 'wait']] }], note: 'Mạng yếu đi thì tệp 1080p về chậm hơn tốc độ phát, nên hình đứng lại để đợi. Con số là minh hoạ.' },
        { name: 'Chia khúc, nhiều mức nét', lanes: [{ n: 'Khách', segs: [[0, 1, '', 'block'], [1, 11, 'phát 1080p', 'run'], [12, 12, 'phát 360p', 'run'], [24, 1, '', 'run']] }, { n: 'Mạng', segs: [[0, 10, 'khúc 1080p', 'wait'], [10, 12, 'khúc 360p', 'other']] }], note: 'Khúc sau tải chậm nên app chuyển sang 360p. Hình mờ hơn nhưng không đứng lại giây nào.' }] }] }
  ],
  quiz: [
    { q: 'Bạn nén ảnh JPEG mạnh tay hơn, tệp từ 3 MB còn 300 KB. Cuộn danh sách vẫn bị hệ điều hành tắt app. Vì sao?', a: ['Số điểm ảnh còn nguyên nên bộ nhớ vẫn vậy', 'Tệp 300 KB vẫn còn quá nặng cho mạng 4G', 'Ảnh nén mạnh thì lúc giải nén tốn chỗ hơn'], c: 0, g: 0, at: 1, w: 'Bộ nhớ bằng rộng nhân cao nhân 4, không liên quan gì tới dung lượng tệp. Phải thu nhỏ chính bề rộng và chiều cao.' },
    { q: 'Cuộn nhanh thì ô của quán bún hiện ảnh phở chừng nửa giây rồi mới đổi lại. Lỗi nằm ở đâu?', a: ['Server gửi nhầm ảnh khi bị hỏi dồn dập', 'Ảnh của dòng cũ về muộn và gắn vào ô đã đổi dòng', 'Hai quán trùng tên nên đọc chung một ảnh trong cache'], c: 1, g: 1, at: 3, w: 'Ô được dùng lại, còn lời xin cũ thì chưa bị huỷ. Lỗi này chỉ lộ ra khi mạng chậm, nên thử trên Wi-Fi văn phòng sẽ không thấy.' },
    { q: 'App tải sẵn ảnh của 30 quán phía dưới. Số đo cho thấy khách trung bình chỉ cuộn thêm 4 quán. Nên đổi thế nào?', a: ['Vẫn tải sẵn cả 30, nhưng dùng bản mờ hơn nhiều', 'Bỏ hẳn việc tải sẵn để đỡ tốn dữ liệu', 'Tải sẵn vài quán, khách cuộn tiếp thì thêm'], c: 2, g: 2, at: 5, w: 'Tải sẵn 30 mà dùng 4 là phí 87%. Bỏ hẳn thì khách lại thấy ô xám, nên cách vừa phải là tải theo tốc độ cuộn.' },
    { q: 'Khách vuốt mạnh qua 50 quán rồi dừng lại. Hãy kể bộ tải ảnh của bạn làm gì với 50 lời xin đó, và khách thấy gì nếu mạng đang yếu.', g: 1, at: 3, own: 'Mỗi ô tìm trong bộ nhớ, rồi ổ đĩa, rồi mới xin tải. Ô nào trôi khỏi màn hình thì lời xin của nó bị huỷ, nên khi dừng lại chỉ còn chừng tám ảnh phải tải. Những ảnh đang hiện được đi trước, hai ba ảnh kế tiếp đi sau. Trong lúc đợi, khách thấy bản mờ hoặc màu chính của ảnh, còn tên quán và giá thì đã đọc được. Ảnh về được giải nén ở luồng nền, và chỉ gắn vào ô nếu ô đó vẫn đang đợi đúng ảnh này.' },
    { q: 'Địa chỉ ảnh có mã tính từ nội dung, quán đổi ảnh thì địa chỉ đổi. Server nên dặn app giữ ảnh bao lâu?', old: 'cache-trong-app', at: 2, a: ['Một phút, để ảnh mới của quán hiện ra sớm', 'Một năm, vì địa chỉ này luôn trỏ tới một ảnh', 'Dùng xong bỏ ngay, vì ảnh chiếm nhiều chỗ'], c: 1, w: 'Ảnh mới có địa chỉ mới nên không dính gì tới bản đang giữ. Đặt một phút thì khách phải hỏi lại server suốt, mà câu trả lời lúc nào cũng là “chưa đổi”.' }
  ]
},
{
  id: 'tai-len', name: 'Tải tệp lớn lên khi mạng hay rớt', sum: 'Nối tiếp từ phần server đã nhận, gửi thẳng lên kho tệp, và để hệ điều hành gửi nốt khi khách rời app.',
  goals: ['Nói được vì sao gửi lại từ đầu thì tệp lớn có khi không bao giờ xong', 'Viết được luồng nối tiếp, hỏi server đã nhận tới đâu rồi gửi phần còn lại', 'Vẽ được đường đi của tệp từ app lên kho tệp mà không qua server API'],
  mine: 'Tìm một nơi trong app của bạn có gửi ảnh, video hoặc tệp. Bắt đầu gửi rồi tắt mạng giữa chừng, bật lại, và thoát hẳn app. Ghi lại xem lần nào phải gửi lại từ đầu và lần nào thì mất luôn.',
  steps: [
    { t: 'Gửi được 90% thì rớt mạng, rồi lại từ đầu', s: 'Gửi lại từ đầu', g: 'v', src: ['msd-upload', 'dr-upload', 'chay', 'tinh'], d: [`
Món giao tới bị đổ, khách quay một đoạn video 100 MB để khiếu nại. Mạng 4G gửi lên được 5 Mbps, tính như ở chương 3 thì cần ${calc('100 * 8 / 5', '160')} giây liền mạch. Khách đang đi xe buýt, cứ trung bình 60 giây lại rớt một lần. Mỗi lần rớt, app gửi lại từ đầu.

Bạn thử đoán xem bao lâu thì xong. Đoạn code này gửi thử 2.000 lần rồi lấy trung bình:`, swift({ title: 'Gửi lại từ đầu và gửi nối tiếp', run: `từ đầu: 13.1 phút
nối tiếp: 2.7 phút` })`
// mỗi lần rớt, khoảng yên kế tiếp dài trung bình 60 giây
func minutes(resume: Bool, _ dice: inout Dice) -> Double {
    var left = 160.0, spent = 0.0
    while true {
        let calm = dice.gap(60)
        if calm >= left { return (spent + left) / 60 }
        spent += calm
        if resume { left -= calm }      // giữ lại phần đã gửi
    }
}

var dice = Dice(state: 1)
for resume in [false, true] {
    let all = (1...2_000).map { _ in minutes(resume: resume, &dice) }
    let mean = all.reduce(0, +) / 2_000
    print(resume ? "nối tiếp:" : "từ đầu:",
          String(format: "%.1f phút", mean))
}`, `
Muốn xong thì phải gặp được một khoảng yên dài 160 giây, mà khoảng yên trung bình chỉ có 60. Trong lúc chờ gặp may, app gửi đi gửi lại cùng một đoạn đầu, và tốn gần gấp năm lần dữ liệu lẫn pin của khách.

! Tăng thời gian chờ không giúp gì cả. Lời gọi hỏng vì kết nối bị cắt, chứ không phải vì hết giờ.`],
      v: ['timeline', { title: 'Gửi video cần 160 giây, rớt mạng hai lần', unit: 'giây', tick: 60, keys: { run: 'Gửi phần mới', wait: 'Gửi lại phần đã gửi rồi', block: 'Rớt mạng', other: 'Hỏi vị trí' }, modes: [
        { name: 'Gửi lại từ đầu', lanes: [{ n: 'App gửi', segs: [[0, 70, '44 MB', 'run'], [70, 6, '', 'block'], [76, 50, 'lại từ đầu', 'wait'], [126, 6, '', 'block'], [132, 70, 'lại từ đầu', 'wait'], [202, 90, 'phần còn lại', 'run']] }], note: 'Phải tới lần thứ ba, và lần này không rớt nữa, mới xong ở giây 292. Chỉ cần rớt thêm một lần là lại về số không.' },
        { name: 'Nối tiếp', lanes: [{ n: 'App gửi', segs: [[0, 70, '44 MB', 'run'], [70, 6, '', 'block'], [76, 2, '', 'other'], [78, 48, '30 MB', 'run'], [126, 6, '', 'block'], [132, 2, '', 'other'], [134, 42, '26 MB', 'run']] }], note: 'Mỗi lần rớt chỉ tốn vài giây để nối lại và hỏi server đã có tới đâu. Xong ở giây 176.' }] }] },
    { t: 'Hỏi server đã nhận tới đâu, rồi gửi phần còn lại', s: 'Hỏi rồi gửi tiếp', g: 'c', src: ['dr-upload', 'tus', 'ap-resume', 'chay'], new: { 'resumable upload': 'Cách tải lên mà khi đứt giữa chừng thì gửi tiếp được từ phần server đã nhận.', tus: 'Giao thức mở để tải tệp lên nối tiếp, có sẵn thư viện cho nhiều ngôn ngữ.' }, d: [`
Muốn nối tiếp thì hai bên phải thống nhất được là đã tới byte thứ mấy. Cách làm gọi là **resumable upload**, gồm ba lời gọi. App xin một chỗ để gửi, gửi từng phần kèm vị trí bắt đầu, và khi đứt thì hỏi lại vị trí. Dưới đây, khúc thứ hai tới nơi rồi nhưng câu trả lời bị rớt:`, http({ title: 'Đứt ở khúc thứ hai', run: `HTTP/1.1 201 Created
Location: /uploads/1
Upload-Offset: 0
Content-Length: 0

--- khúc 2 tới nơi, nhưng câu trả lời bị rớt
curl báo lỗi 52
--- hỏi xem server có tới đâu rồi
HTTP/1.1 204 No Content
Upload-Offset: 200000
Cache-Control: no-store

--- gửi khúc cuối từ đúng vị trí đó
HTTP/1.1 204 No Content
Upload-Offset: 300000` })`
head -c 300000 /dev/zero > video.bin     # tệp giả, 300 KB
split -b 100000 video.bin khuc-          # khuc-aa, -ab, -ac
to=localhost:8080/uploads/1

curl -i -X POST localhost:8080/uploads
curl -X PATCH $to -H 'Upload-Offset: 0' --data-binary @khuc-aa

echo "--- khúc 2 tới nơi, nhưng câu trả lời bị rớt"
curl -X PATCH "$to?hong=sau" -H 'Upload-Offset: 100000' \
  --data-binary @khuc-ab
echo "curl báo lỗi $?"
echo "--- hỏi xem server có tới đâu rồi"
curl -I $to
echo "--- gửi khúc cuối từ đúng vị trí đó"
curl -i -X PATCH $to -H 'Upload-Offset: 200000' \
  --data-binary @khuc-ac`, `
Đứng từ phía app thì khúc thứ hai đã thất bại. Nhưng server nói nó có 200.000 byte rồi, nên app gửi tiếp luôn khúc thứ ba. Nếu app tin vào con số của mình và gửi lại khúc hai, server sẽ trả 409 vì vị trí không khớp.

! Vị trí phải do **server** nói ra. App chỉ biết mình đã đẩy bao nhiêu byte vào kết nối, không biết bao nhiêu byte đã tới nơi.

IETF đang chuẩn hoá đúng ba lời gọi này, hiện vẫn là bản nháp. «URLSession» từ iOS 17 đã tự nối tiếp được nếu server hiểu bản nháp đó. Với Android hoặc server chưa hỗ trợ thì giao thức mở tus làm gần giống hệt, và có sẵn thư viện.`],
      v: strips('Tệp chia thành sáu khúc', 'App Server', [
        ['App gửi ba khúc đầu. Khúc nào tới nơi thì server ghi lại.', ['[1 2 3] 4 5 6', '1 2 3 _ _ _'], [['App nghĩ', '3 khúc'], ['Server có', '3 khúc']]],
        ['Khúc 4 tới nơi nhưng câu trả lời bị rớt. Hai bên hiểu khác nhau.', ['1 2 3 !4 5 6', '1 2 3 +4 _ _'], [['App nghĩ', '3 khúc', 1], ['Server có', '4 khúc', 1]]],
        ['App hỏi lại, và lấy theo con số của server.', ['1 2 3 =4 5 6', '1 2 3 =4 _ _'], [['App nghĩ', '4 khúc'], ['Server có', '4 khúc']]],
        ['App chỉ gửi hai khúc còn thiếu.', ['1 2 3 4 [5 6]', '1 2 3 4 +5 +6'], [['App nghĩ', '6 khúc'], ['Server có', '6 khúc']]]]) },
    { t: 'Chọn cỡ khúc: nhỏ thì nhiều lượt, to thì mất nhiều khi rớt', s: 'Cỡ của một khúc', g: 'm', src: ['msd-upload', 'gc-resum', 'tinh'], d: [`
Nhiều kho tệp chỉ giữ những khúc đã tới trọn vẹn. Đang gửi dở mà rớt thì mất cả khúc đó, nên cỡ khúc trở thành một lựa chọn có được có mất. Với tệp 100 MB và mỗi lượt đi về 100 ms:

- Khúc 256 KB thì phải gửi ${calc('100e6 / 256e3', '391')} lượt, riêng thời gian chờ trả lời đã là ${calc('100e6 / 256e3 * 0.1', '39')} giây.
- Khúc 5 MB thì chỉ có ${calc('100 / 5', '20')} lượt, tức là chờ ${calc('20 * 0.1', '2')} giây. Đổi lại, mỗi lần rớt mất trung bình nửa khúc, tức 2,5 MB.
- Khúc 50 MB thì gần như không tốn lượt nào, nhưng một lần rớt có thể mất 25 MB.

Với điện thoại, người ta hay chọn **1 tới 5 MB**. Mạng khoẻ thì lấy khúc to hơn, mạng yếu thì nhỏ lại. Bạn cũng gửi được hai ba khúc cùng lúc, và mỗi khúc cần nằm trong bộ nhớ hoặc đọc từ tệp, nên đừng mở quá nhiều.

~ Chuyển nhà mà dùng thùng nhỏ thì đi lại rất nhiều chuyến. Dùng thùng thật to thì ít chuyến hơn, nhưng làm rơi một thùng là vỡ gần hết bát đĩa.

# Ảnh 300 KB thì một lời gọi là xong, cắt khúc chỉ thêm việc. Hãy bắt đầu nghĩ tới nối tiếp khi tệp lớn hơn chừng 5 MB. Và trước đó nữa, xem có thu nhỏ được tệp ngay trong máy không, vì byte nhanh nhất là byte không phải gửi.`],
      v: ['sum', { title: 'Gửi tệp 100 MB, mạng gửi lên 5 Mbps', in: [['Cỡ khúc', [.256, 1, 5, 20, 100], 2, x => x < 1 ? '256 KB' : `${x} MB`], ['Một lượt đi về', [30, 100, 400], 1, x => `${x} ms`], ['Số lần rớt', [0, 2, 5, 10], 1, x => `${x} lần`]],
        out: (mb, rtt, drops) => { const n = Math.ceil(100 / mb), wait = n * rtt / 1000, lost = Math.min(drops * mb / 2, 999); return [['Số lượt', vn(n), n > 200 ? C.amber : C.cream], ['Chờ trả lời', `${round3(wait)} giây`, wait > 20 ? C.coral : C.sage], ['Phải gửi lại', `${round3(lost)} MB`, lost > 30 ? C.coral : C.sage], ['Tổng cộng', `${Math.round(160 + wait + lost * 8 / 5)} giây`, C.lav]]; },
        say: (mb, rtt, drops) => { const wait = Math.ceil(100 / mb) * rtt / 1000, lost = drops * mb / 2; return lost > 30 ? 'Khúc to quá so với số lần rớt, nên phần gửi lại chiếm nhiều thời gian nhất.' : wait > 20 ? 'Khúc nhỏ quá. App ngồi chờ câu trả lời nhiều hơn là gửi dữ liệu.' : '**Cân bằng.** Cả thời gian chờ lẫn phần gửi lại đều nhỏ so với 160 giây phải gửi.'; } }] },
    { t: 'Gửi thẳng lên kho tệp bằng một địa chỉ có hạn dùng', s: 'Thẳng lên kho tệp', g: 'c', src: ['az-valet', 'gc-signed', 'tinh'], new: { 'signed URL': 'Địa chỉ có kèm chữ ký và hạn dùng. Ai cầm nó cũng làm được đúng một việc với đúng một tệp, tới khi hết hạn.' }, d: [`
Mỗi đơn giao xong có một ảnh xác nhận 400 KB. Nếu ảnh đi qua server API thì mỗi ngày server nhận vào ${calc('500e3 * 400e3 / 1e9', '200')} GB, rồi lại đẩy ra kho tệp thêm 200 GB nữa. Nó không làm gì với những byte đó, chỉ chuyển tay, mà lại chiếm đường của những lần đặt đơn.

Cách làm hợp lý hơn là để app gửi thẳng lên kho. Nhưng app không được cầm chìa khoá của kho, vì ai mở app ra xem cũng lấy được. Nên server cấp cho app một **signed URL**, tức là một địa chỉ có chữ ký và hạn dùng:

- App hỏi server API “tôi cần gửi một ảnh JPEG cho đơn 88”.
- Server kiểm tra người này đúng là shipper của đơn 88, rồi trả về một địa chỉ dùng được trong 15 phút.
- App gửi ảnh thẳng lên địa chỉ đó. Server API không thấy byte nào đi qua.
- App báo lại là đã gửi xong, hoặc kho tệp tự báo cho server.

! Ai cầm được địa chỉ này cũng dùng được, không cần đăng nhập. Vì vậy hạn dùng nên ngắn, chỉ cho ghi đúng một tệp, và đừng ghi địa chỉ đó vào nhật ký. Tệp gửi lên cũng phải được kiểm tra lại, vì có người sẽ gửi tệp không phải ảnh.`],
      v: sys('Ảnh xác nhận giao hàng đi đường nào', 'app . api / . file .', 'app-api app-file api-file', {
        'Qua server API': [['App gửi cả ảnh lên server API.', 'app>api data ảnh 400 KB', { kv: [['Server API phải chuyển', '400 KB', 1]] }], ['Server lại gửi đúng những byte đó sang kho tệp.', 'api>file data ảnh 400 KB', { kv: [['Server API phải chuyển', '800 KB', 1]], tag: { api: ['chuyển tay', 'bad'] } }], ['Giờ trưa có 28 đơn mỗi giây, nên hàng chục tấm ảnh chen với các lần đặt đơn.', 'app>api data ảnh và đơn; api>file data ảnh', { hot: 'api', tag: { api: ['nghẽn', 'bad'] }, kv: [['Server API phải chuyển', '22 MB mỗi giây', 1]] }]],
        'Thẳng lên kho': [['App xin một chỗ để gửi. Lời hỏi này chỉ vài trăm byte.', 'app>api ask gửi ảnh đơn 88?', { kv: [['Server API phải chuyển', 'vài trăm byte']] }], ['Server kiểm tra quyền rồi trả về địa chỉ dùng được trong 15 phút.', 'api>app ans địa chỉ đã ký', { kv: [['Server API phải chuyển', 'vài trăm byte']] }], ['Ảnh đi thẳng lên kho, không qua server API.', 'app>file data ảnh 400 KB', { hot: 'file', kv: [['Server API phải chuyển', 'vài trăm byte', 1]] }], ['Kho báo cho server là đã nhận đủ. Server ghi đường dẫn ảnh vào đơn 88.', 'file>api ans đã có tệp', { tag: { api: ['đơn 88 có ảnh', 'fin'] }, kv: [['Server API phải chuyển', 'vài trăm byte']] }]] }) },
    { t: 'Để hệ điều hành gửi nốt khi khách rời app', s: 'Gửi tiếp ở nền', g: 'm', src: ['ap-nen', 'ap-resume', 'msd-upload', 'and-data'], new: { WorkManager: 'Thư viện của Android để giao những việc phải làm xong kể cả khi app bị tắt.' }, d: [`
Khách bấm gửi video rồi chuyển sang app khác. Vài giây sau hệ điều hành cho app của bạn ngủ, và việc gửi dừng theo. Muốn việc đó tiếp tục, bạn phải **giao nó cho hệ điều hành**. Trên iOS là một phiên «URLSession» chạy nền:`, swift({ title: 'Giao việc gửi cho iOS', lib: 1 })`
import Foundation

@MainActor final class Uploader: NSObject, URLSessionTaskDelegate {
    private lazy var session: URLSession = {
        let config = URLSessionConfiguration
            .background(withIdentifier: "gui-tep")
        config.sessionSendsLaunchEvents = true   // xong thì gọi app dậy
        return URLSession(configuration: config,
                          delegate: self, delegateQueue: nil)
    }()

    func send(_ file: URL, to signedURL: URL) {
        var request = URLRequest(url: signedURL)
        request.httpMethod = "PUT"
        session.uploadTask(with: request, fromFile: file).resume()
    }
}`, `
Phiên chạy nền chỉ gửi được từ **tệp**, không gửi được từ dữ liệu đang nằm trong bộ nhớ. Lý do là lúc gửi thì app có khi đã bị tắt, và bộ nhớ của nó không còn. Vì vậy hãy lưu video thành tệp trong thư mục của app trước, rồi mới giao đi. Android có WorkManager lo loại việc này.

Còn một mảnh nữa mà hệ điều hành không nhớ giúp bạn, là tệp này thuộc về khiếu nại nào. App nên ghi một dòng vào database gồm tên tệp, đơn hàng, địa chỉ nhận và tình trạng. Mở app lại thì đọc dòng đó ra để vẽ tiếp thanh tiến độ.

@ Rớt mạng giữa chừng không phải là lỗi, nên đừng hiện màu đỏ. Hãy giữ nguyên thanh tiến độ và ghi “đang đợi mạng”. Cho khách gửi phần chữ của khiếu nại trước, video nối vào sau. Chỉ báo lỗi khi việc không tự hết được, như tệp gốc đã bị xoá hoặc server không nhận loại tệp này.`],
      v: sys('Khách gửi video rồi chuyển sang app khác', 'user app file / . work=Hệ_điều_hành .', 'user-app app-work work-file app-file', {
        'App tự gửi': [['Khách bấm gửi. App mở kết nối và đẩy dữ liệu đi.', 'user>app ask gửi video; app>file data 30%', { dim: 'work' }], ['Khách chuyển sang app khác. App bị cho ngủ và kết nối đứt.', '', { cut: ['app-file'], dim: 'work', tag: { app: ['đang ngủ', 'bad'], file: ['dở dang', 'bad'] } }]],
        'Giao cho hệ điều hành': [['App lưu video thành tệp, ghi một dòng vào database, rồi giao việc.', 'user>app ask gửi video; app>work data tệp và địa chỉ', { tag: { app: ['đã ghi việc', 'amber'] } }], ['App bị cho ngủ, thậm chí bị tắt. Hệ điều hành vẫn gửi tiếp.', 'work>file data 30% … 100%', { tag: { app: ['đang ngủ'] } }], ['Gửi xong, hệ điều hành gọi app dậy ở nền để ghi lại kết quả.', 'work>app ans xong rồi', { tag: { app: ['đánh dấu xong', 'fin'], file: ['đủ tệp', 'fin'] } }]] }) }
  ],
  quiz: [
    { q: 'Video cần 100 giây để gửi. Mạng trung bình 50 giây rớt một lần, và app gửi lại từ đầu sau mỗi lần rớt. Chuyện gì dễ xảy ra nhất?', a: ['Xong sau khoảng hai lần thử, vì 100 gấp đôi 50', 'Gửi đi gửi lại nhiều lần, có khi mãi vẫn dở dang', 'Gửi xong, nhưng tệp trên server bị thiếu một nửa'], c: 1, g: 0, at: 1, w: `Phải gặp một khoảng yên dài gấp đôi bình thường. Tính ra trung bình cần khoảng ${calc('Math.exp(100 / 50)', '7,4')} lần thử mới có một lần như vậy.` },
    { q: 'App đã đẩy đi 40 MB thì rớt mạng. Có mạng lại, nó gửi tiếp từ byte thứ 40 triệu và nhận mã 409. Vì sao?', a: ['Server đã xoá mất phần nhận được lúc trước', 'Địa chỉ gửi hết hạn trong lúc mất mạng', 'Server nhận được ít hơn con số của app'], c: 2, g: 1, at: 2, w: 'Một phần dữ liệu còn nằm trên đường khi kết nối đứt. Vì vậy phải hỏi vị trí trước, đừng lấy con số của mình.' },
    { q: 'Buổi trưa, shipper nào cũng gửi ảnh xác nhận, và việc đặt đơn chậm hẳn đi. Nên sửa ở đâu trước?', a: ['Cho app gửi ảnh thẳng lên kho tệp', 'Thêm máy cho server API vào buổi trưa', 'Bắt shipper gửi ảnh sau giờ cao điểm'], c: 0, g: 2, at: 4, w: 'Thêm máy thì cũng đỡ, nhưng là trả tiền để chuyển tay những byte mà server không dùng. Ảnh đi thẳng lên kho thì server API chỉ còn vài trăm byte mỗi ảnh.' },
    { q: 'Thiết kế việc gửi video khiếu nại 100 MB: app làm gì trước khi gửi, trong lúc gửi, khi rớt mạng, và khi khách tắt hẳn app?', g: 1, at: 2, own: 'Trước khi gửi, app nén video xuống mức xem rõ là đủ, lưu thành tệp trong thư mục của mình và ghi một dòng việc vào database. Nó xin server một địa chỉ có hạn rồi giao cho hệ điều hành gửi ở nền, chia khúc vài MB. Rớt mạng thì hỏi kho đã nhận tới đâu và gửi tiếp phần còn lại. Khách tắt hẳn app thì lần mở sau, app đọc dòng việc ra, hỏi vị trí rồi nối tiếp. Địa chỉ hết hạn thì xin địa chỉ mới.' },
    { q: 'App vừa gửi khúc cuối thì mất câu trả lời, nên không biết video đã đủ chưa. Làm sao để không có hai video cho một khiếu nại?', old: 'dat-mot-don', at: 4, a: ['Gửi lại cả video dưới một tên khác cho chắc', 'Đợi vài phút rồi tìm video trong danh sách', 'Hỏi lại đúng lần gửi cũ xem đã nhận tới đâu'], c: 2, w: 'Mã của lần gửi đóng vai trò giống khoá của đơn hàng. Hỏi lại bao nhiêu lần thì server vẫn hiểu là đang nói về cùng một video.' }
  ]
},
{
  id: 'mat-mang', name: 'Dùng được khi mất mạng rồi gửi sau', sum: 'Chọn kiểu ghi cho từng thao tác, cất việc cần gửi vào hàng chờ, và sửa lại màn hình khi server không nhận.',
  goals: ['Chọn được một trong ba kiểu ghi cho từng thao tác của người dùng', 'Thiết kế được hàng chờ gửi không mất khi app bị tắt và không làm hai lần', 'Xử lý được lúc server từ chối một việc mà màn hình đã hiện là xong'],
  mine: 'Liệt kê năm thao tác làm thay đổi dữ liệu trong app của bạn. Với mỗi thao tác, ghi xem lúc mất mạng thì app đang làm gì, và khách có biết việc của họ đã tới server hay chưa.',
  steps: [
    { t: 'Shipper bấm “Đã giao” dưới tầng hầm', s: 'Bấm khi mất mạng', g: 'v', src: ['and-offline', 'msd', 'msd-lib', 'tinh'], d: [`
Shipper giao đồ ở tầng hầm chung cư rồi bấm “Đã giao”. Dưới đó không có sóng, nên nút quay vòng 30 giây và báo lỗi. Họ bấm lại, vẫn lỗi. Cuối cùng họ lên mặt đất, chạy sang đơn khác và quên mất. Khách thì nhận đồ rồi mà app vẫn báo đang giao, còn tiền của chuyến đó chưa được tính.

Hầm xe và thang máy thì toà nhà nào cũng có. Cứ cho là 20 đơn có một đơn giao ở nơi mất sóng, thì mỗi ngày có ${calc('500000 / 20', '25.000')} lần bấm “Đã giao” rơi vào cảnh này.

Shipper không làm gì sai. Họ đã giao thật, và điện thoại đã biết điều đó từ lúc họ bấm. Chỉ có app là bắt họ đứng đợi server gật đầu mới chịu ghi nhận.

Nhiều app chữa bằng cách kiểm tra xem máy có mạng không rồi mới cho bấm. Cách này không ăn thua:

! Biểu tượng Wi-Fi không nói được là lời gọi có tới nơi hay không. Wi-Fi quán cà phê có thể bắt đăng nhập, sóng có thể tắt ngay sau khi bạn vừa hỏi. Cách duy nhất để biết là cứ gửi, và chuẩn bị sẵn cho lúc không tới.

Chương này đi theo hướng khác. App ghi việc của shipper vào máy trước, coi như đã xong, rồi tự lo phần gửi đi.`],
      v: seq('Bấm “Đã giao” ở nơi không có sóng', 'user=Shipper app=App api=Server', {
        'Đợi server': [['0>1 ask đã giao', 'Shipper bấm nút. App gọi server rồi đợi.', [['Shipper thấy', 'vòng quay']]], ['1x2 bad đã giao', 'Lời gọi không ra khỏi tầng hầm.', [['Shipper thấy', 'vòng quay']]], ['1>0 bad không kết nối được', 'Sau 30 giây app báo lỗi. Việc vừa bấm không được ghi ở đâu cả.', [['Shipper thấy', 'lỗi', 1]]], ['0 amber đi giao đơn khác', 'Không ai nhớ tới đơn này nữa, kể cả app.', [['Đơn trên server', 'đang giao', 1]]]],
        'Ghi vào máy trước': [['0>1 ask đã giao', 'Shipper bấm nút.', [['Shipper thấy', 'đã giao']]], ['1 amber ghi vào máy', 'App ghi trạng thái mới và một việc cần gửi, rồi trả lời ngay.', [['Shipper thấy', 'đã giao, chờ gửi', 1]]], ['1x2 bad đã giao', 'Gửi thử thì không tới. App giữ việc này lại.', [['Shipper thấy', 'đã giao, chờ gửi']]], ['1>2 ask đã giao', 'Lên khỏi hầm, có sóng, app tự gửi lại.', [['Shipper thấy', 'đã giao']]], ['2>1 ans đã ghi', 'Server nhận. Shipper không phải làm gì thêm.', [['Đơn trên server', 'đã giao', 1]]]] }) },
    { t: 'Ba kiểu ghi, chọn theo hậu quả khi việc tới trễ', s: 'Ba kiểu ghi', g: 'k', src: ['and-offline', 'msd-lib'], d: [`
Không phải việc nào cũng nên ghi trước rồi gửi sau. Tài liệu của Android chia ra ba kiểu, và câu hỏi để chọn là “việc này tới server trễ một giờ thì sao”:

${grid('Kiểu ghi|Màn hình phản ứng lúc nào|Hợp với|Không hợp với', [
  ['**Chỉ khi có mạng**', 'Sau khi server trả lời', 'Trả tiền, đặt món, nhận đơn mà người khác cũng nhận được', 'Việc nhỏ, làm nhiều lần'],
  ['**Ghi trong máy trước**', 'Ngay khi bấm', 'Ghi chú, đánh dấu đã giao, bỏ vào yêu thích', 'Việc cần server duyệt mới tính'],
  ['**Xếp hàng rồi quên**', 'Không cần phản ứng', 'Số liệu sử dụng, nhật ký', 'Việc mà mất đi thì có hại']], 'Ba kiểu ghi, lúc màn hình phản ứng, việc hợp và không hợp')}

Trả tiền thuộc kiểu thứ nhất, vì khách cần biết chắc là đã trả hay chưa. Hiện “đã thanh toán” trong khi chưa ai trừ tiền là nói dối. Lúc mất mạng thì báo thẳng, giữ nguyên giỏ hàng, và để khách bấm lại khi có sóng.

Kiểu thứ hai là kiểu khó nhất và cũng được việc nhất, nên phần còn lại của chương nói về nó.`],
      v: ['decide', { title: 'Thao tác này nên ghi kiểu nào?', nodes: {
        start: { q: 'Khách có cần server gật đầu mới dám làm bước tiếp theo không?', y: 'mang', n: 'mat' },
        mang: { r: 'Chỉ khi có mạng', d: 'Khoá nút, hiện đang xử lý, và gửi kèm khoá để gửi lại không thành hai lần. Mất mạng thì báo thẳng và giữ nguyên những gì khách đã nhập.' },
        mat: { q: 'Việc này mất đi thì có ai bị thiệt không?', y: 'tranh', n: 'quen' },
        quen: { r: 'Xếp hàng rồi quên', d: 'Gom lại vài chục dòng rồi gửi một lần. Hàng dài quá thì bỏ bớt dòng cũ, không cần báo ai.' },
        tranh: { q: 'Có người khác cũng làm được đúng việc này cùng lúc không?', y: 'mang2', n: 'truoc' },
        mang2: { r: 'Chỉ khi có mạng', d: 'Nhận đơn hay giữ chỗ thì phải hỏi server, vì hai máy đều tưởng mình được. Chương 34 nói kỹ.' },
        truoc: { r: 'Ghi trong máy trước', d: 'Màn hình đổi ngay, việc cần gửi nằm trong hàng chờ, có mạng thì app tự gửi.' } } }] },
    { t: 'Ghi việc cần gửi vào chung database với đơn hàng', s: 'Hàng chờ gửi', g: 'c', src: ['and-offline', 'msd-lib', 'az-outbox', 'chay'], new: { outbox: 'Bảng chứa những việc đã làm trong máy mà chưa gửi đi, nằm chung database với dữ liệu.' }, d: [`
Để dành việc gửi trong một mảng ở bộ nhớ thì app tắt là mất. Vì vậy hàng chờ phải nằm trên ổ đĩa, và tốt nhất là một bảng ngay trong database đang giữ đơn hàng. Người ta gọi bảng đó là **outbox**, giống khay thư đi.

Lý do nên để chung một database là hai lệnh ghi phải cùng xảy ra. Đơn đổi thành “đã giao” mà quên ghi việc cần gửi thì server không bao giờ biết. Transaction ở chương 7 lo đúng chuyện này, và SQLite trong điện thoại cũng có:`, pg({ title: 'Một transaction, hai lệnh ghi', run: `88 | da-giao
9f2c | PATCH /orders/88 | {"status": "da-giao"}` })`
CREATE TABLE orders (id int PRIMARY KEY, status text);
CREATE TABLE outbox (key text PRIMARY KEY, call text, body text);
INSERT INTO orders VALUES (88, 'dang-giao');

-- shipper bấm "Đã giao"
BEGIN;
UPDATE orders SET status = 'da-giao' WHERE id = 88;
INSERT INTO outbox
VALUES ('9f2c', 'PATCH /orders/88', '{"status": "da-giao"}');
COMMIT;

-- app bị tắt, mở lại thì cả hai vẫn còn
SELECT * FROM orders;
SELECT * FROM outbox;`, `
Cột «key» là khoá idempotency của chương 7, sinh ra đúng lúc shipper bấm. Nhờ nó nằm trong bảng, app gửi lại hôm nay hay ngày mai vẫn dùng đúng khoá đó. Server đã nhận rồi thì chỉ trả lại kết quả cũ.

Khi server trả lời là đã ghi, app xoá dòng này khỏi hàng chờ. Có câu trả lời rồi mới xoá, đừng xoá lúc vừa gửi đi.

~ Bưu cục có một khay thư đi. Thư bỏ vào khay rồi thì ai trực ca cũng thấy, kể cả khi người nhận thư đã về. Thư chỉ rời khay khi xe đã ký nhận.`],
      v: sys('Bấm nút, tắt app, mở lại', 'ui local api / . wait .', 'ui-local ui-wait local-api wait-api', [
        ['Shipper bấm “Đã giao”. Hai lệnh ghi nằm trong một transaction.', 'ui>local data da-giao; ui>wait data việc 9f2c', { dim: 'api', tag: { local: ['da-giao', 'fin'], wait: ['1 việc', 'amber'] } }],
        ['Máy hết pin, app tắt ngang. Cả hai đã nằm trên ổ đĩa.', '', { dim: 'api ui', cut: ['local-api', 'wait-api'], tag: { local: ['da-giao', 'fin'], wait: ['1 việc', 'amber'] } }],
        ['Tối về cắm sạc, mở app. App đọc hàng chờ và gửi, kèm đúng khoá cũ.', 'wait>api ask việc 9f2c', { tag: { local: ['da-giao', 'fin'], wait: ['đang gửi', 'amber'] } }],
        ['Server ghi xong thì trả lời. Lúc này dòng việc mới được xoá.', 'api>wait ans đã ghi', { tag: { local: ['da-giao', 'fin'], wait: ['trống', 'fin'], api: ['da-giao', 'fin'] } }]]) },
    { t: 'Màn hình bằng bản của server cộng với việc đang chờ', s: 'Hiện ngay, sửa sau', g: 'c', src: ['and-offline', 'msd-lib', 'chay'], new: { 'optimistic UI': 'Hiện kết quả ngay như thể server đã đồng ý, rồi sửa lại nếu sau đó server từ chối.' }, d: [`
Hiện kết quả trước khi server đồng ý gọi là **optimistic UI**. Phần khó nằm ở lúc server từ chối, vì phải trả màn hình về như cũ. Nếu app ghi đè lên bản đang có, nó phải nhớ giá trị cũ để hoàn lại. Có ba việc chờ chồng lên nhau thì việc hoàn lại rối ngay.

Có một cách nghĩ gọn hơn nhiều. App giữ nguyên bản server gửi về, và giữ danh sách việc đang chờ. Màn hình là kết quả của việc **áp lần lượt các việc đó lên bản của server**:`, swift({ title: 'Không cần viết code hoàn tác', run: `vừa bấm: da-giao, gửi bảo vệ
server nhận việc 1: da-giao, gửi bảo vệ
server từ chối việc 2: da-giao, không ghi chú` })`
struct Order {
    var status = "dang-giao", note = "không ghi chú"
}
enum Change { case status(String), note(String) }

func shown(_ server: Order, _ waiting: [Change]) -> String {
    var order = server
    for change in waiting {
        switch change {
        case .status(let s): order.status = s
        case .note(let n): order.note = n
        }
    }
    return "\(order.status), \(order.note)"
}

var server = Order()
var waiting: [Change] = [.status("da-giao"), .note("gửi bảo vệ")]
print("vừa bấm:", shown(server, waiting))

waiting.removeFirst()                    // server nhận việc 1
server.status = "da-giao"
print("server nhận việc 1:", shown(server, waiting))

waiting.removeFirst()                    // server từ chối việc 2
print("server từ chối việc 2:", shown(server, waiting))`, `
Việc nào bị từ chối thì chỉ cần bỏ nó ra khỏi danh sách, màn hình tự về đúng. Trong lúc đó, bản mới của server có về cũng không đè mất những gì khách vừa sửa, vì các việc đang chờ lại được áp lên trên.

Nếu database trong máy lưu luôn kết quả đã áp, như ở bước trước, thì bạn cần giữ thêm bản gốc của server ở một cột khác. Thiếu bản gốc là không biết quay về đâu.`],
      v: ['tabs', { title: 'Ba thời điểm của cùng một đơn', tabs: [
        { name: 'Vừa bấm', s: { chờ: ['da-giao', 'gửi bảo vệ'], server: 'dang-giao', hiện: 'da-giao, gửi bảo vệ' }, n: 'Bản của server chưa đổi gì. Màn hình áp cả hai việc lên trên nên shipper thấy ngay kết quả.', alt: 'Đang chờ hai việc: da-giao và gửi bảo vệ. Bản của server là dang-giao. Màn hình hiện da-giao, gửi bảo vệ.' },
        { name: 'Server nhận việc 1', s: { chờ: ['gửi bảo vệ'], server: 'da-giao', hiện: 'da-giao, gửi bảo vệ' }, n: 'Việc thứ nhất rời danh sách, còn bản của server đã mang giá trị mới. Cộng lại vẫn như cũ nên màn hình không nháy.', alt: 'Còn chờ một việc: gửi bảo vệ. Bản của server là da-giao. Màn hình vẫn hiện da-giao, gửi bảo vệ.' },
        { name: 'Server từ chối việc 2', s: { chờ: [], server: 'da-giao', hiện: 'da-giao' }, n: 'Đơn đã đóng nên server không nhận ghi chú. Bỏ việc đó ra là màn hình tự trở về đúng, không cần đoạn code hoàn tác nào.', alt: 'Không còn việc nào chờ. Bản của server là da-giao, và màn hình cũng hiện da-giao.' }] }] },
    { t: 'Lỗi nào thì đợi gửi lại, lỗi nào thì bỏ', s: 'Gửi lại hay bỏ', g: 'm', src: ['and-offline', 'msd-lib', 'chay'], d: [`
Hàng chờ mà gặp lỗi nào cũng gửi lại thì có ngày kẹt cứng. Một việc bị server từ chối vĩnh viễn sẽ nằm chặn ở đầu hàng, còn những việc phía sau không bao giờ tới lượt. Chương 9 đã chia lỗi ra ba loại, giờ là lúc dùng tới:`, swift({ title: 'Server trả lời gì thì làm gì', run: `không có phản hồi: giữ lại, đợi rồi gửi tiếp
503: giữ lại, đợi rồi gửi tiếp
200: xong, xoá khỏi hàng
401: đổi token rồi gửi lại ngay
409: bỏ ra, báo cho người dùng` })`
func handle(_ status: Int?) -> String {
    switch status ?? 0 {
    case 0, 429, 500...: "giữ lại, đợi rồi gửi tiếp"
    case 200..<300: "xong, xoá khỏi hàng"
    case 401: "đổi token rồi gửi lại ngay"
    default: "bỏ ra, báo cho người dùng"
    }
}

for status in [nil, 503, 200, 401, 409] as [Int?] {
    print("\(status.map(String.init) ?? "không có phản hồi"):", handle(status))
}`, `
Còn thứ tự gửi thì có hai điều cần nhớ:

- Các việc **của cùng một đơn** phải đi đúng thứ tự khách đã làm. Sửa ghi chú rồi mới huỷ đơn thì server cũng phải nhận theo thứ tự đó.
- Việc **của những đơn khác nhau** thì không phải đợi nhau. Đơn 88 kẹt vì server báo lỗi, đơn 89 vẫn đi bình thường.

Đợi bao lâu giữa hai lần gửi lại, và gửi lại mấy lần thì thôi, là chuyện của chương 36. Giờ bạn chỉ cần nhớ là lần sau phải đợi lâu hơn lần trước.

! Bỏ một việc ra khỏi hàng thì phải báo cho người dùng. Họ đã thấy màn hình hiện là xong, nên im lặng sửa lại là họ mất việc mà không hay.`],
      v: ['sorter', { title: 'Việc trong hàng chờ vừa gửi, server trả lời thế này', ask: 'Giữ việc này lại để gửi tiếp không?', yes: 'Giữ lại', no: 'Bỏ ra', items: [
        { txt: 'Hết giờ, không có phản hồi nào.', yes: true, why: 'Chưa ai từ chối cả. Có khi server đã làm rồi, và khoá sẽ lo chuyện gửi trùng.' },
        { txt: '409: đơn này đã bị khách huỷ.', yes: false, why: 'Gửi lại bao nhiêu lần thì đơn vẫn huỷ. Bỏ ra và báo cho shipper biết đơn đã bị huỷ.' },
        { txt: '429 kèm lời dặn đợi 30 giây.', yes: true, why: 'Server chỉ xin thêm thời gian. Giữ cả hàng lại và gửi tiếp sau 30 giây.' },
        { txt: '422: ghi chú dài quá 200 chữ.', yes: false, why: 'Lỗi nằm trong nội dung nên phải sửa mới qua. Đưa ghi chú về ô nhập để khách rút ngắn.' },
        { txt: '500: server gặp lỗi lạ.', yes: true, why: 'Nhiều khả năng chỉ là tạm thời. Nhưng nên có giới hạn số lần, để một việc hỏng không gửi lại mãi mãi.' }] }] },
    { t: 'Cho người dùng biết việc nào chưa gửi', s: 'Nói rõ đang chờ', g: 'm', src: ['msd-lib', 'and-offline', 'and-data'], d: [`
App ghi trước gửi sau vẫn cần thành thật. Shipper phải phân biệt được “đã ghi trong máy” với “công ty đã biết”, nhất là khi tiền công tính theo đó. Một dấu nhỏ là đủ, miễn là nó có mặt đúng lúc:

- Cạnh từng dòng, một chữ “chờ gửi” biến mất khi server đã nhận.
- Đầu màn hình, “3 việc chưa gửi” khi mất mạng lâu.
- Lúc đăng xuất, cảnh báo nếu hàng chờ chưa trống, vì đăng xuất là xoá dữ liệu trong máy.

App nên thử gửi vào ba lúc. Đó là ngay khi khách bấm, khi app được mở lên, và khi máy báo có mạng trở lại. Muốn gửi cả khi app đang đóng thì giao cho hệ điều hành như ở chương 15, chương 22 sẽ nói kỹ giới hạn của việc chạy nền.

@ Hỏng kiểu này rất khó thấy, vì máy của người dùng luôn trông như bình thường. Hãy gửi về server hai con số là hàng chờ đang dài bao nhiêu và việc cũ nhất đã đợi mấy phút. Nhiều máy cùng có hàng chờ dài ra là dấu hiệu server đang từ chối mà không ai biết.

# App chỉ đọc, như xem tin tức, thì không cần hàng chờ, có dữ liệu trong máy là đủ. Và nếu dữ liệu nằm trọn trên Firestore, bộ thư viện của nó đã có sẵn cả bản trong máy lẫn hàng chờ, bạn đừng viết thêm một lớp nữa.`],
      v: ['timeline', { title: 'Một ca làm việc có hai lần mất sóng', unit: 'phút', tick: 30, keys: { run: 'Có mạng', block: 'Mất mạng', wait: 'Chờ gửi', other: 'Đã gửi' }, modes: [
        { name: 'Có hàng chờ', lanes: [{ n: 'Mạng', segs: [[0, 25, 'có', 'run'], [25, 30, 'tầng hầm', 'block'], [55, 45, 'có', 'run'], [100, 10, '', 'block'], [110, 10, '', 'run']] }, { n: 'Đơn 88', segs: [[30, 25, 'chờ gửi', 'wait'], [55, 6, 'xong', 'other']] }, { n: 'Đơn 89', segs: [[45, 10, 'chờ', 'wait'], [61, 6, 'xong', 'other']] }, { n: 'Đơn 90', segs: [[102, 8, '', 'wait'], [110, 6, 'xong', 'other']] }], note: 'Shipper bấm lúc nào cũng được. Có sóng lại thì app gửi lần lượt, theo đúng thứ tự đã bấm.' },
        { name: 'Không có hàng chờ', lanes: [{ n: 'Mạng', segs: [[0, 25, 'có', 'run'], [25, 30, 'tầng hầm', 'block'], [55, 45, 'có', 'run'], [100, 10, '', 'block'], [110, 10, '', 'run']] }, { n: 'Đơn 88', segs: [[30, 90, 'bấm hỏng, rồi quên', 'block']] }, { n: 'Đơn 89', segs: [[45, 10, 'bấm lại', 'block'], [55, 6, 'xong', 'other']] }, { n: 'Đơn 90', segs: [[102, 18, 'bấm hỏng', 'block']] }], note: 'Đơn nào shipper nhớ bấm lại thì mới xong. Hai trong ba đơn chưa được ghi nhận khi hết ca.' }] }] }
  ],
  quiz: [
    { q: 'Khách bấm “Thanh toán” lúc vừa vào hầm, không có sóng. App nên làm gì?', a: ['Báo đang mất mạng và giữ nguyên giỏ hàng', 'Hiện “đã thanh toán” rồi gửi khi có sóng', 'Xếp vào hàng chờ, có sóng thì tự trừ tiền'], c: 0, g: 0, at: 2, w: 'Khách có thể đã trả tiền mặt cho quán trong lúc đó. Một giờ sau app mới tự trừ tiền thì họ bị trả hai lần.' },
    { q: 'Shipper bấm “Đã giao” trong hầm, màn hình hiện đã giao. Họ tắt hẳn app rồi về nhà. Sáng hôm sau server vẫn ghi “đang giao”. Nguyên nhân nào hợp lý nhất?', a: ['Server từ chối vì việc gửi lên quá muộn', 'Hàng chờ chỉ nằm trong bộ nhớ nên mất theo app', 'Khoá của việc này trùng với một việc khác'], c: 1, g: 1, at: 3, w: 'Màn hình đổi là vì trạng thái đơn được ghi xuống ổ đĩa, còn việc cần gửi thì không. Hai lệnh ghi phải nằm chung một transaction.' },
    { q: 'Khách sửa ghi chú khi mất mạng. Có mạng lại, server từ chối vì quán đã nấu xong. App nên làm gì?', a: ['Gửi lại đều đặn cho tới khi server nhận', 'Cứ để ghi chú mới trên màn hình cho khách yên tâm', 'Bỏ việc đó ra, hiện bản của server và báo lý do'], c: 2, g: 2, at: 4, w: 'Để nguyên ghi chú mới thì khách tưởng quán đã đọc. Báo rõ thì họ còn kịp gọi điện cho quán.' },
    { q: 'Kể đường đi của một lần bấm “Đã giao” trong hầm, từ lúc bấm tới lúc server ghi nhận, kể cả khi app bị tắt giữa chừng và câu trả lời bị rớt một lần.', g: 1, at: 3, own: 'Lúc bấm, app sinh một khoá rồi ghi hai dòng trong một transaction, một dòng là trạng thái mới của đơn, dòng kia nằm trong hàng chờ. Màn hình hiện đã giao, kèm chữ chờ gửi. App bị tắt thì cả hai vẫn nằm trên ổ đĩa. Mở lại và có sóng, app gửi việc đó đi kèm khoá. Câu trả lời bị rớt nên app gửi lại với đúng khoá cũ, server nhận ra và trả lại kết quả lần trước. Có câu trả lời rồi app mới xoá dòng việc và bỏ chữ chờ gửi.' },
    { q: 'Hàng chờ có năm việc. Việc đầu tiên nhận mã 503 kèm «Retry-After: 30». App nên làm gì?', old: 'bao-loi', at: 2, a: ['Đợi 30 giây rồi gửi tiếp cả năm việc', 'Bỏ việc đầu và gửi luôn bốn việc còn lại', 'Gửi lại ngay việc đầu, thử tới 30 lần'], c: 0, w: 'Con số 30 tính bằng giây, và lời dặn đó nói về cả server chứ không riêng việc đầu tiên. Gửi tiếp bốn việc kia ngay là góp thêm tải cho một server đang đuối.' }
  ]
},
{
  id: 'dong-bo', name: 'Đồng bộ lại khi có mạng', sum: 'Chỉ lấy phần đã đổi, xếp thứ tự bằng số của server thay vì giờ của điện thoại, và nhớ cả những gì đã xoá.',
  goals: ['Thiết kế được lời gọi chỉ trả về phần đã đổi, kể cả phần đã xoá', 'Nói được vì sao giờ của điện thoại không dùng để xếp thứ tự được', 'Chọn được lúc đồng bộ và cách làm khi mốc đồng bộ đã quá cũ'],
  mine: 'Tìm lời gọi API trả về nhiều dữ liệu nhất mỗi khi app của bạn mở lên. Ước lượng xem bao nhiêu phần trăm trong đó đã đổi so với lần trước, và ghi lại số KB sẽ đỡ được nếu server chỉ gửi phần đổi.',
  steps: [
    { t: 'Mở app là tải lại 500 đơn để biết một đơn vừa đổi', s: 'Tải lại tất cả', g: 'v', src: ['msd', 'and-offline', 'tinh'], d: [`
App giữ 500 đơn gần nhất của khách trong máy, mỗi đơn 2 KB. Mỗi lần mở lên, nó xin lại cả 500 đơn cho chắc. Với một người thì không đáng kể, với cả hệ thống thì khác:

- Mỗi lần mở tốn ${calc('500 * 2e3 / 1e6', '1')} MB dữ liệu của khách.
- Hai triệu người mở mười lần một ngày là ${calc('2e6 * 10 * 1e6 / 1e12', '20')} TB, chỉ để gửi lại những gì máy họ đã có.
- Trung bình mỗi lần chỉ có hai đơn đổi, nên phần thật sự cần là ${calc('2 * 2', '4')} KB.

Cache với «ETag» ở chương 13 không giúp được. Một đơn đổi thì cả danh sách mang dấu mới, và server lại gửi đủ 500 đơn.

Điều app thật sự muốn hỏi là “từ lần trước tới giờ có gì mới”. Nghe đơn giản, nhưng để server trả lời đúng thì phải giải được ba câu đố. Lần trước là lúc nào? Đơn đã xoá thì báo ra sao? Và lỡ đâu lần trước đã cách đây nửa năm?`],
      v: ['sum', { title: 'Mỗi lần mở app tải bao nhiêu', in: [['Đơn trong máy', [50, 200, 500, 2000], 2, x => vn(x)], ['Đơn đã đổi', [0, 2, 20, 200], 1, x => vn(x)]],
        out: (all, diff) => { const d = Math.min(all, diff); return [['Tải tất cả', bytes(all * 2000), all > 400 ? C.coral : C.amber], ['Chỉ phần đổi', d ? bytes(d * 2000) : 'vài trăm byte', C.sage], ['Đỡ được', `${Math.round((1 - d / all) * 100)}%`, C.lav]]; },
        say: (all, diff) => diff >= all ? 'Đổi hết thì chỉ phần đổi cũng là tất cả. Khi máy lâu quá không mở, tải lại từ đầu còn nhanh hơn.' : `Hai triệu người mở mười lần một ngày: tải tất cả là ${bytes(all * 2000 * 2e7)}, chỉ phần đổi là ${bytes(Math.max(diff * 2000, 300) * 2e7)}.` }] },
    { t: 'Hỏi theo giờ của điện thoại thì có lúc sót đơn', s: 'Đồng hồ không khớp', g: 'c', src: ['cam-ds', 'chay'], new: { NTP: 'Giao thức để máy hỏi giờ chuẩn qua mạng rồi chỉnh đồng hồ của mình.', 'monotonic clock': 'Đồng hồ chỉ đếm tới, không bao giờ bị chỉnh lùi, dùng để đo một việc mất bao lâu.' }, d: [`
Cách nghĩ ra đầu tiên thường là gửi giờ của lần đồng bộ trước: “cho tôi những đơn đổi sau 11:01”. Vấn đề là 11:01 theo đồng hồ của ai. Máy này chạy nhanh năm phút, và nó bỏ sót một đơn:`, swift({ title: 'Đơn 89 đổi lúc 11:03', run: `theo giờ của máy: []
theo mốc server đưa: [89]` })`
struct Order { let id: Int; let changed: Int }   // phút, giờ server
let orders = [Order(id: 88, changed: 660), Order(id: 89, changed: 663)]

let syncedAt = 661                      // lần trước, theo giờ server
let phoneClock = syncedAt + 5           // máy này chạy nhanh 5 phút

print("theo giờ của máy:",
      orders.filter { $0.changed > phoneClock }.map(\.id))
print("theo mốc server đưa:",
      orders.filter { $0.changed > syncedAt }.map(\.id))`, `
Đồng hồ sai là chuyện thường ngày. Tinh thể thạch anh trong máy lệch cỡ 50 phần triệu, tức khoảng ${calc('50 / 1e6 * 86400', '4')} giây mỗi ngày nếu không được chỉnh. Máy chỉnh lại qua mạng bằng **NTP**, và lúc chỉnh thì giờ có thể nhảy tới hoặc nhảy lùi. Chưa kể có người tự vặn giờ để chơi game.

Vì vậy mỗi việc cần một loại đồng hồ riêng:

- **Hiện cho người xem** thì dùng giờ trong ngày, sai vài giây không sao.
- **Đo một việc mất bao lâu** thì dùng monotonic clock, vì nó không bị chỉnh lùi. Swift có «ContinuousClock», Android có «SystemClock.elapsedRealtime()».
- **Xếp thứ tự giữa nhiều máy** thì đừng dùng đồng hồ. Hãy để server đánh số.

! Đổi sang giờ của server thì đỡ hơn nhưng vẫn chưa kín. Hai đơn có thể đổi trong cùng một phần nghìn giây, và chính các máy chủ cũng lệch nhau. Bước sau dùng số đếm thay cho giờ.`],
      v: ['timeline', { title: 'Cùng những việc đó, nhìn theo hai đồng hồ', unit: 'phút', tick: 1, keys: { run: 'Đồng bộ', wait: 'Đơn đổi', block: 'Bị bỏ sót', other: 'App hỏi từ mốc này' }, modes: [
        { name: 'Hỏi theo giờ máy', lanes: [{ n: 'Server', segs: [[1, .5, '', 'run'], [3, .5, '89', 'block'], [8, .5, '', 'run']] }, { n: 'App hỏi', segs: [[6, 2.5, 'từ phút 6', 'other']] }], note: 'Lần đầu đồng bộ ở phút 1, nhưng máy ghi là phút 6. Lần sau nó hỏi những gì đổi sau phút 6, nên đơn 89 đổi ở phút 3 không bao giờ được nhắc tới.' },
        { name: 'Hỏi theo mốc của server', lanes: [{ n: 'Server', segs: [[1, .5, '', 'run'], [3, .5, '89', 'wait'], [8, .5, '', 'run']] }, { n: 'App hỏi', segs: [[1, 7.5, 'từ mốc server đã đưa', 'other']] }], note: 'App gửi lại đúng mốc nhận được lần trước mà không cần hiểu nó là gì. Đồng hồ của máy sai bao nhiêu cũng không ảnh hưởng.' }] }] },
    { t: 'Server ghi một cuốn sổ thay đổi, app giữ số trang', s: 'Sổ thay đổi', g: 'c', src: ['relay', 'ap-ckse', 'fb-messenger', 'chay'], new: { 'sync token': 'Chuỗi server đưa cho app để lần sau app nói được là mình đã nhận tới đâu.' }, d: [`
Server giữ một cuốn sổ, cứ có thay đổi là viết thêm một dòng ở cuối và đánh số. App chỉ việc nhớ mình đã đọc tới dòng nào. Mốc đó gọi là **sync token**, và app không cần hiểu bên trong có gì, giống cursor ở chương 8:`, http({ title: 'Lần đầu lấy hết, lần sau lấy phần mới', run: `{"changed": [{"id": 88, "shop": 1, "dish": "Phở tái", "status": "moi", "version": 1}, {"id": 89, "shop": 4, "dish": "Bánh mì", "status": "moi", "version": 1}], "deleted": [], "token": "c3luYzoy"}
--- đơn 88 đổi trạng thái, đơn 89 bị xoá
{"changed": [{"id": 88, "shop": 1, "dish": "Phở tái", "status": "dang-nau", "version": 2}], "deleted": [89], "token": "c3luYzo0"}` })`
api=localhost:8080
curl $api/orders -d '{"shop": 1, "dish": "Phở tái"}' -o /dev/null
curl $api/orders -d '{"shop": 4, "dish": "Bánh mì"}' -o /dev/null
curl $api/changes

echo "--- đơn 88 đổi trạng thái, đơn 89 bị xoá"
curl -X PATCH $api/orders/88 -d '{"status": "dang-nau"}' -o /dev/null
curl -X DELETE $api/orders/89
curl "$api/changes?since=c3luYzoy"`, `
Bạn để ý hai điều trong câu trả lời thứ hai. Server chỉ gửi bản mới nhất của mỗi đơn, nên đơn đổi năm lần cũng chỉ có một dòng. Và nó đưa kèm mốc mới cho lần sau.

App phải ghi dữ liệu và mốc mới **trong cùng một transaction**. Ghi mốc trước rồi app bị tắt thì những thay đổi đó mất luôn, vì lần sau app sẽ nói là mình đã nhận rồi.

~ Bưu cục đánh số từng lá thư gửi tới một địa chỉ. Đi xa về, bạn chỉ cần báo “tôi nhận tới lá số 40”, và nhân viên đưa cho bạn từ lá 41 trở đi. Không ai cần nhớ bạn đã ghé hôm nào.`],
      v: strips('Sổ thay đổi và mốc của app', 'Sổ_server Đã_nhận', [
        ['Lần đầu app chưa có gì, nên nhận hết và giữ mốc 2.', ['[+88 +89]', '88 89'], [['Mốc của app', '2']]],
        ['Có thêm hai dòng ở cuối sổ, là đơn 88 đổi và đơn 89 bị xoá.', ['88 89 +88 !89', '88 89'], [['Mốc của app', '2']]],
        ['App gửi mốc 2. Server chỉ đọc từ dòng 3.', ['88 89 [88 !89]', '88 89'], [['Mốc của app', '2', 1]]],
        ['App ghi thay đổi và mốc mới trong cùng một transaction.', ['88 89 88 !89', '=88 -89'], [['Mốc của app', '4', 1]]]]) },
    { t: 'Xoá thì phải để lại dấu, không thì app giữ mãi', s: 'Dấu đã xoá', g: 'c', src: ['cam-ds', 'relay', 'ap-ckse'], new: { tombstone: 'Dấu để lại cho biết một dòng đã bị xoá, nhờ đó các máy khác biết mà xoá theo.' }, d: [`
Khách xoá một địa chỉ trên web. Nếu server xoá hẳn dòng đó khỏi database thì lần đồng bộ sau nó không còn gì để nói với app. Nó chỉ gửi những dòng đang có, còn app thấy không ai nhắc tới địa chỉ kia nên cứ giữ nguyên. Địa chỉ đã xoá sống mãi trong điện thoại.

Vì vậy khi xoá, server không bỏ hẳn mà để lại một dấu gọi là **tombstone**, tức là bia mộ. Dòng này chỉ còn mã và chữ “đã xoá”, nội dung thì bỏ đi. Khi app hỏi có gì mới, dấu đó nằm trong danh sách «deleted» như bạn vừa thấy.

Dấu đã xoá không giữ mãi được, vì sổ sẽ dài vô tận. Server thường dọn những dòng quá một thời hạn, ví dụ 90 ngày. Máy nào không mở lâu hơn mức đó sẽ cầm một mốc mà sổ không còn giữ. Lúc ấy server phải nói rõ là mốc hết dùng được, và app **tải lại từ đầu**.

! Tải lại từ đầu là thay dữ liệu lấy từ server, không phải xoá sạch cả máy. Hàng chờ gửi chứa những việc server chưa biết, nên phải giữ nguyên và gửi đi trước.`],
      v: strips('Khách xoá địa chỉ B trên web', 'Server App', {
        'Xoá hẳn': [['Server xoá địa chỉ B khỏi database, không để lại gì.', ['A -B C', 'A B C'], [['App hiện', '3 địa chỉ']]], ['App hỏi có gì mới. Server xem những gì nó đang có và trả lời là không.', ['[A C]', 'A B C'], [['App hiện', '3 địa chỉ']]], ['Địa chỉ B nằm lại trong app. Khách xoá bao nhiêu lần trên web cũng vậy.', ['A C', 'A !B C'], [['App hiện', '3 địa chỉ', 1]]]],
        'Để lại dấu': [['Server bỏ nội dung của B nhưng giữ lại một dấu đã xoá.', ['A !B C', 'A B C'], [['App hiện', '3 địa chỉ']]], ['App hỏi có gì mới. Server đưa dấu của B ra.', ['A [!B] C', 'A =B C'], [['App hiện', '3 địa chỉ']]], ['App xoá B, và hai bên khớp nhau.', ['A !B C', 'A -B C'], [['App hiện', '2 địa chỉ', 1]]]] }) },
    { t: 'Đánh số từng thay đổi để biết mình có bị sót không', s: 'Phát hiện bị sót', g: 'c', src: ['fb-messenger', 'cam-ds', 'chay'], d: [`
Khi app đang mở, server hay đẩy thay đổi xuống ngay chứ không đợi app hỏi. Tin đẩy xuống có thể tới hai lần, hoặc rơi mất một tin ở giữa. Nếu mỗi thay đổi mang một số liên tiếp, app tự phát hiện được cả hai chuyện:`, swift({ title: 'Nhận, bỏ qua, hoặc hỏi lại', run: `số 41: nhận
số 42: nhận
số 42: có rồi, bỏ qua
số 44: thiếu số 43, hỏi lại server` })`
struct Feed {
    var seen = 40

    mutating func receive(_ number: Int) -> String {
        if number <= seen { return "có rồi, bỏ qua" }
        if number > seen + 1 {
            return "thiếu số \(seen + 1), hỏi lại server"
        }
        seen = number
        return "nhận"
    }
}

var feed = Feed()
for number in [41, 42, 42, 44] {
    print("số \(number):", feed.receive(number))
}`, `
Messenger chạy theo đúng cách này. Mỗi người có một hàng thay đổi được đánh số, và mỗi thiết bị giữ con trỏ riêng của nó. Điện thoại đã đọc tới 120 trong khi máy tính mới tới 97 thì mỗi máy lấy phần của mình. Lần đầu mở, máy tải một bản chụp đầy đủ, từ đó về sau chỉ nhận phần thêm vào.

Nhờ con số, việc đẩy và việc hỏi chung được một đường. Tin đẩy xuống chỉ là cách nhanh hơn để nhận dòng kế tiếp. Bị sót thì app quay về hỏi từ số cuối cùng mình có, và không phải tải lại từ đầu.

Lâu lâu, vẫn nên có một lần đối chiếu. App gửi số lượng đơn và mốc hiện tại, server thấy không khớp thì bảo tải lại. Lỗi nào lọt qua mọi lớp trên cũng tự hết sau lần đối chiếu đó.`],
      v: seq('Server đẩy thay đổi xuống khi app đang mở', 'app=App api=Server', {
        'Đủ cả': [['1>0 data số 41', 'Đúng là số kế tiếp. App ghi vào kho.', [['App đã có tới', '41']]], ['1>0 data số 42', 'Tiếp theo, vẫn đúng thứ tự.', [['App đã có tới', '42']]], ['1>0 data số 42', 'Server không chắc app đã nhận nên gửi lại. App thấy số này có rồi và bỏ qua.', [['App đã có tới', '42', 1]]]],
        'Rơi mất một tin': [['1>0 data số 41', 'Đúng là số kế tiếp.', [['App đã có tới', '41']]], ['1x0 data số 42', 'Tin này rơi mất. App không hay biết gì.', [['App đã có tới', '41']]], ['1>0 data số 43', 'App đang đợi 42 mà nhận 43, nên biết mình bị sót.', [['App đã có tới', '41', 1]]], ['0>1 ask từ sau số 41', 'App hỏi phần còn thiếu, bằng đúng lời gọi đồng bộ thường ngày.', [['App đã có tới', '41']]], ['1>0 ans số 42 và 43', 'Đủ lại, và đúng thứ tự.', [['App đã có tới', '43', 1]]]] }) },
    { t: 'Gửi việc của mình trước, rồi mới lấy phần mới về', s: 'Thứ tự và thời điểm', g: 'm', src: ['ap-ckse', 'fs-offline', 'and-offline', 'dbx-sync'], new: { CKSyncEngine: 'Bộ đồng bộ có sẵn của Apple cho dữ liệu nằm trên iCloud.' }, d: [`
Một lần đồng bộ gồm hai việc, gửi hàng chờ đi và lấy thay đổi về. Nên **gửi trước, lấy sau**. Làm ngược lại thì app lấy về bản chưa có những gì khách vừa sửa, và màn hình nhảy về cũ một lúc rồi mới đúng lại.

Lúc nào thì đồng bộ:

- Khi app được mở lên, và khi có mạng trở lại.
- Ngay sau khi khách sửa gì đó, để người khác thấy sớm.
- Khi server báo có thay đổi, qua đường kết nối đang mở hoặc qua thông báo đẩy.
- Khi khách kéo xuống để làm mới. Nút này nên có, vì nó cho họ một việc để làm lúc sốt ruột.

Bạn không nhất thiết phải tự viết. **CKSyncEngine** của Apple lo việc gửi, nhận, giữ mốc và chọn thời điểm cho dữ liệu trên iCloud. Firestore lo cả bản trong máy lẫn hàng chờ. Dropbox từng phải viết lại toàn bộ phần đồng bộ của họ, và một lý do lớn là mô hình dữ liệu cũ thiếu mã số cố định cho từng tệp.

@ Đồng bộ hỏng thì app vẫn chạy, chỉ là chạy với dữ liệu cũ, nên khách không báo gì cho bạn. Hãy hiện giờ đồng bộ gần nhất ở một góc, và gửi về server xem mỗi máy đang tụt lại bao xa. Hãy nghi ngờ khi một máy đồng bộ thành công mà không bao giờ thấy thay đổi nào.

# Dữ liệu chỉ thuộc về một màn hình và nhỏ hơn vài chục KB thì cứ tải lại hết. Đồng bộ từng phần chỉ đáng làm khi danh sách dài, khi app cần dùng lúc mất mạng, hoặc khi nhiều thiết bị cùng sửa.`],
      v: ['decide', { title: 'Nên lấy dữ liệu về kiểu nào?', nodes: {
        start: { q: 'Mở màn hình này lúc mất mạng thì có cần thấy dữ liệu không?', y: 'dai', n: 'thang' },
        thang: { r: 'Gọi mạng rồi hiện', d: 'Thêm cache theo thời hạn ở chương 13 nếu muốn nhanh hơn. Chưa cần đồng bộ gì cả.' },
        dai: { q: 'Danh sách có dài hơn vài trăm dòng, hoặc nhiều máy cùng sửa không?', y: 'san', n: 'het' },
        het: { r: 'Tải lại hết, ghi đè vào kho', d: 'Đơn giản và khó sai. Dòng nào không có trong câu trả lời thì xoá khỏi kho, trừ những dòng còn việc chờ gửi.' },
        san: { q: 'Dữ liệu có nằm trên iCloud hoặc Firestore không?', y: 'dung', n: 'tu' },
        dung: { r: 'Dùng bộ đồng bộ có sẵn', d: 'CKSyncEngine hoặc thư viện của Firestore. Việc của bạn là quyết định khi hai bên cùng sửa thì giữ bản nào.' },
        tu: { r: 'Sổ thay đổi và sync token', d: 'Server đánh số thay đổi, giữ dấu đã xoá, và nói rõ khi mốc quá cũ. App gửi việc của mình trước rồi mới lấy về.' } } }] }
  ],
  quiz: [
    { q: 'Khách xoá một địa chỉ trên web. App vẫn hiện địa chỉ đó cả tuần, dù ngày nào cũng đồng bộ thành công. Vì sao?', a: ['Cache của app được đặt thời hạn dài hơn một tuần', 'Server chỉ gửi dòng đang có, bỏ sót dòng đã xoá', 'App đồng bộ trước khi web kịp ghi xuống'], c: 1, g: 0, at: 4, w: 'Đồng bộ thành công chỉ có nghĩa là câu trả lời đã về tới nơi. Câu trả lời thiếu mất một chuyện thì app không có cách nào đoán ra.' },
    { q: 'App hỏi “đơn nào đổi từ 11:05” và lấy 11:05 từ đồng hồ của máy. Một số khách thỉnh thoảng thiếu vài đơn. Máy của họ có gì chung?', a: ['Đồng hồ chạy nhanh hơn giờ của server', 'Đồng hồ chạy chậm hơn giờ của server', 'Múi giờ khác với múi giờ của server'], c: 0, g: 1, at: 2, w: 'Máy chạy nhanh hỏi từ một mốc ở tương lai, nên bỏ qua khoảng ở giữa. Máy chạy chậm thì chỉ nhận trùng vài đơn, phí một chút nhưng không sót.' },
    { q: 'Khách mở lại app sau bốn tháng. Server trả lời rằng mốc đồng bộ không còn dùng được. App nên làm gì?', a: ['Xoá sạch dữ liệu trong máy rồi mời đăng nhập lại', 'Gửi lại mốc cũ vài lần, cách nhau một lúc', 'Gửi hàng chờ đi, rồi tải lại từ đầu'], c: 2, g: 2, at: 4, w: 'Mốc hết hạn chỉ nói về dữ liệu lấy từ server. Những việc khách làm mà chưa gửi thì chỉ có trong máy này, xoá là mất hẳn.' },
    { q: 'Thiết kế lời gọi đồng bộ danh sách địa chỉ của khách. App gửi gì, server trả gì, và app ghi vào máy theo thứ tự nào?', g: 0, at: 3, own: 'App gửi hàng chờ trước, rồi gửi sync token của lần trước, lần đầu thì để trống. Server trả ba phần, gồm các địa chỉ đã thêm hoặc đổi ở bản mới nhất, mã của những địa chỉ đã xoá, và token mới. Nhiều quá thì trả từng trang. App ghi phần đổi, xoá những mã đã xoá và lưu token mới trong cùng một transaction. Token quá cũ thì server trả lỗi riêng, và app tải lại từ đầu.' },
    { q: 'Từ lần đồng bộ trước đã có 3.000 đơn thay đổi. Server nên trả lời thế nào?', old: 'phan-trang', at: 3, a: ['Trả từng trang, kèm mốc để lấy trang tiếp theo', 'Trả cả 3.000 đơn trong một phản hồi cho nhanh gọn', 'Trả 100 đơn mới nhất rồi bỏ qua phần còn lại'], c: 0, w: 'Mỗi trang ghi xong là lưu luôn mốc của trang đó. Rớt mạng ở trang 20 thì lần sau đi tiếp từ trang 20, không phải làm lại.' }
  ]
},
{
  id: 'xung-dot', name: 'Hai máy cùng sửa một đơn', sum: 'Phát hiện hai bên sửa mà không biết nhau, gộp theo từng trường, và chọn cách xử lý khi không gộp được.',
  goals: ['Nói được vì sao ghi sau đè ghi trước làm mất việc của người khác', 'Dùng được số phiên bản để phát hiện xung đột rồi gộp lại', 'Chọn được cách xử lý xung đột cho từng loại dữ liệu'],
  mine: 'Tìm một màn hình trong app của bạn mà hai người, hoặc một người trên hai máy, có thể sửa cùng lúc. Mở nó trên hai máy, sửa hai trường khác nhau rồi lưu lần lượt. Ghi lại xem thay đổi nào còn, thay đổi nào mất.',
  steps: [
    { t: 'Ghi chú “ít hành” biến mất mà không ai xoá', s: 'Việc của ai bị mất', g: 'v', src: ['cam-ds', 'and-offline', 'chay', 'tinh'], new: { 'last write wins': 'Cách xử lý mà lần ghi tới sau đè lên lần ghi trước, bất kể trong đó có gì.' }, d: [`
Khách thêm ghi chú “ít hành” vào đơn. Cùng lúc đó quán đổi món, vì phở tái vừa hết. Hai app đều đang giữ bản cũ của đơn, đều gửi **cả đơn** lên, và server ghi lần lượt:`, swift({ title: 'Bản tới sau đè lên bản tới trước', run: `Phở chín, ghi chú: trống` })`
struct Order { var dish: String; var note: String }

var server = Order(dish: "Phở tái", note: "trống")
var customer = server                   // hai máy cùng mở đơn
var shop = server

customer.note = "ít hành"
shop.dish = "Phở chín"

server = customer                       // khách lưu trước
server = shop                           // quán lưu sau
print("\(server.dish), ghi chú: \(server.note)")`, `
Quán không hề xoá ghi chú. App của quán chỉ gửi lại nguyên bản mà nó đang giữ, trong đó ghi chú còn trống. Server làm đúng những gì được bảo, và ghi chú của khách mất mà không có lỗi nào được báo ra.

Chuyện này xảy ra nhiều hơn khi app dùng được lúc mất mạng, nhờ hàng chờ gửi ở chương 16. Khách sửa đơn trong thang máy, ba phút sau mới gửi, và ba phút đó đủ cho quán làm bao nhiêu việc khác. Cứ cho là 1.000 đơn mới có một đơn bị sửa chồng lên nhau, thì với 500.000 đơn vẫn là ${calc('500000 / 1000', '500')} lần mỗi ngày.

Cách để ai ghi sau thì thắng gọi là **last write wins**, và nhiều hệ thống dùng nó làm mặc định.`],
      v: seq('Hai người cùng mở đơn 88', 'app1=Khách api=Server app2=Quán', [
        ['1>0 ans Phở tái, ghi chú trống', 'Khách mở đơn.', [['Trên server', 'Phở tái, trống']]],
        ['1>2 ans Phở tái, ghi chú trống', 'Quán cũng mở đơn, và nhận cùng một bản.', [['Trên server', 'Phở tái, trống']]],
        ['0>1 ask Phở tái, ít hành', 'Khách lưu trước. Ghi chú đã nằm trên server.', [['Trên server', 'Phở tái, ít hành']]],
        ['2>1 ask Phở chín, ghi chú trống', 'Quán lưu sau, gửi cả đơn. Bản này còn mang ghi chú trống của lúc nãy.', [['Trên server', 'Phở chín, trống', 1]]],
        ['1 bad mất ghi chú của khách', 'Không ai làm sai, và không có lỗi nào được báo ra.', [['Trên server', 'Phở chín, trống', 1]]]]) },
    { t: 'Gửi kèm số phiên bản để server biết bạn đang sửa bản nào', s: 'Số phiên bản', g: 'c', src: ['rfc-http', 'cam-ds', 'chay'], d: [`
Muốn xử lý thì trước hết phải biết là có xung đột. Hai lần sửa gọi là đồng thời khi **không bên nào biết tới bên kia** lúc sửa, dù chúng cách nhau một giây hay ba tiếng. Giờ giấc không cho biết điều đó, còn số phiên bản thì có.

Mỗi lần đơn đổi, server tăng số phiên bản lên một. App gửi thay đổi kèm số của bản mình đã xem, trong header «If-Match». Không khớp thì server từ chối bằng mã 412:`, http({ title: 'Quán lưu trước, khách lưu sau', run: `quán đổi món:
{"id": 88, "shop": 1, "dish": "Phở chín", "status": "moi", "version": 2}
khách thêm ghi chú, vẫn cầm bản 1:
{"type": "/loi/ban-da-doi", "title": "Đơn đã đổi từ lúc bạn mở", "status": 412, "now": {"id": 88, "shop": 1, "dish": "Phở chín", "status": "moi", "version": 2}}
khách gửi lại theo bản 2:
{"id": 88, "shop": 1, "dish": "Phở chín", "status": "moi", "version": 3, "note": "ít hành"}` })`
order=localhost:8080/orders
curl $order -d '{"shop": 1, "dish": "Phở tái"}' -o /dev/null

echo "quán đổi món:"
curl -X PATCH $order/88 -H 'If-Match: "1"' -d '{"dish": "Phở chín"}'
echo "khách thêm ghi chú, vẫn cầm bản 1:"
curl -X PATCH $order/88 -H 'If-Match: "1"' -d '{"note": "ít hành"}'
echo "khách gửi lại theo bản 2:"
curl -X PATCH $order/88 -H 'If-Match: "2"' -d '{"note": "ít hành"}'`, `
Server gửi kèm bản hiện tại trong phần «now», nên app có đủ dữ liệu để quyết định ngay. Ở đây quán đổi món còn khách thêm ghi chú, hai việc không đụng nhau. App chỉ cần gửi lại ghi chú theo bản mới, và khách không phải biết chuyện gì vừa xảy ra.

! Lời gọi này gửi **đúng trường đã đổi** chứ không gửi cả đơn. Chỉ riêng việc đó đã tránh được chuyện ở bước 1, vì quán không gửi ghi chú thì không thể làm mất ghi chú.`],
      v: strips('Số phiên bản của đơn 88', 'Server Khách', [
        ['Khách mở đơn ở bản 1.', ['=1', '=1'], [['Khách đang cầm', 'bản 1']]],
        ['Quán đổi món. Server lên bản 2, khách chưa biết.', ['1 +2', '1'], [['Khách đang cầm', 'bản 1', 1]]],
        ['Khách gửi ghi chú theo bản 1. Server đang ở bản 2 nên từ chối.', ['1 =2', '!1'], [['Server trả lời', '412', 1]]],
        ['App nhận bản 2, đặt ghi chú lên trên rồi gửi lại. Lần này khớp.', ['1 2 +3', '2 +3'], [['Server trả lời', '200, bản 3']]]]) },
    { t: 'Gộp theo từng trường nhờ so với bản gốc', s: 'Gộp từng trường', g: 'm', src: ['cam-ds', 'and-offline', 'chay'], d: [`
Khi hai bên cùng đổi nhiều trường, app phải biết mỗi bên đã đổi **những gì**. Chỉ nhìn hai bản thì không biết được. Bản của khách ghi món là “Phở tái”, vậy khách chọn phở tái, hay chỉ là chưa ai đụng vào? Phải có bản thứ ba, là bản gốc mà cả hai cùng bắt đầu từ đó:`, swift({ title: 'So với bản gốc để biết ai đổi gì', run: `gộp được: dish=Phở chín, note=ít hành
cả hai cùng đổi: ["phone"]` })`
typealias Fields = [String: String]

func merge(base: Fields, mine: Fields, theirs: Fields)
    -> (merged: Fields, conflicts: [String]) {
    var merged = theirs, conflicts: [String] = []
    for key in mine.keys.sorted() where mine[key] != base[key] {
        if theirs[key] == base[key] {
            merged[key] = mine[key]     // chỉ mình đổi
        } else if theirs[key] != mine[key] {
            conflicts.append(key)       // cả hai đổi, khác nhau
        }
    }
    return (merged, conflicts)
}

let base = ["dish": "Phở tái", "note": "trống", "phone": "0901"]
let mine = ["dish": "Phở tái", "note": "ít hành", "phone": "0902"]
let theirs = ["dish": "Phở chín", "note": "trống", "phone": "0903"]

let (merged, conflicts) = merge(base: base, mine: mine, theirs: theirs)
print("gộp được: dish=\(merged["dish"]!), note=\(merged["note"]!)")
print("cả hai cùng đổi:", conflicts)`, `
Git gộp code cũng theo cách này, bằng tổ tiên chung của hai nhánh. Vì vậy kho trong máy nên giữ bản gốc của mỗi đơn từ lúc khách bắt đầu sửa, tới khi server nhận xong.

Trường nào cả hai cùng đổi thì máy không tự quyết được, và bạn phải đặt luật. Trạng thái đơn thì bản của quán thắng. Số điện thoại thì hỏi khách. Ghi chú thì nối cả hai lại cũng được, vì thừa một câu còn hơn mất một câu.

~ Hai nhân viên cùng cầm bản sao của một tờ khai và mỗi người điền thêm. Muốn ghép lại, họ đặt cả hai cạnh tờ trống ban đầu để biết ai đã điền ô nào.`],
      v: ['tabs', { title: 'Từng trường của đơn 88', tabs: [
        { name: 'Món', s: { 'bản gốc': 'Phở tái', 'bản của khách': 'Phở tái', 'bản của quán': 'Phở chín' }, o: 'Phở chín', n: 'Khách để nguyên, chỉ quán đổi, nên lấy bản của quán.', alt: 'Món: gốc và khách là Phở tái, quán đổi thành Phở chín, kết quả là Phở chín.' },
        { name: 'Ghi chú', s: { 'bản gốc': 'trống', 'bản của khách': 'ít hành', 'bản của quán': 'trống' }, o: 'ít hành', n: 'Chỉ khách đổi, nên lấy bản của khách.', alt: 'Ghi chú: gốc và quán để trống, khách ghi ít hành, kết quả là ít hành.' },
        { name: 'Số điện thoại', s: { 'bản gốc': '0901', 'bản của khách': '0902', 'bản của quán': '0903' }, o: 'phải hỏi', n: 'Cả hai cùng đổi và ra hai số khác nhau. Máy không biết số nào đúng, nên hỏi khách.', alt: 'Số điện thoại: gốc 0901, khách đổi thành 0902, quán đổi thành 0903, phải hỏi khách.' }] }] },
    { t: 'Đếm số lần sửa theo từng máy khi không có server ở giữa', s: 'Đếm theo từng máy', g: 'c', src: ['cam-ds', 'chay'], new: { 'version vector': 'Bảng ghi mỗi máy đã sửa mấy lần, dùng để biết hai bản có nối tiếp nhau hay đã rẽ nhánh.' }, d: [`
Một số phiên bản duy nhất chỉ đủ dùng khi mọi thay đổi đều đi qua server. Còn khi hai máy sửa lúc mất mạng rồi trao đổi thẳng với nhau, cả hai đều tự tăng lên “bản 2” và hai bản 2 đó khác nhau hoàn toàn.

Cách chữa là mỗi máy đếm riêng phần của mình. Bảng đếm đó gọi là **version vector**. So hai bảng thì biết ngay bản nào mới hơn, hay hai bên đã rẽ nhánh:`, swift({ title: 'So hai bảng đếm', run: `điện thoại sửa thêm: bản sau mới hơn
hai máy cùng sửa: rẽ nhánh, phải gộp` })`
typealias Versions = [String: Int]

func compare(_ a: Versions, _ b: Versions) -> String {
    let devices = Set(a.keys).union(b.keys)
    let aAhead = devices.contains { a[$0, default: 0] > b[$0, default: 0] }
    let bAhead = devices.contains { a[$0, default: 0] < b[$0, default: 0] }
    return switch (aAhead, bAhead) {
    case (true, true): "rẽ nhánh, phải gộp"
    case (true, false): "bản trước mới hơn"
    case (false, true): "bản sau mới hơn"
    case (false, false): "giống nhau"
    }
}

print("điện thoại sửa thêm:",
      compare(["phone": 1], ["phone": 2]))
print("hai máy cùng sửa:",
      compare(["phone": 2, "tablet": 1], ["phone": 1, "tablet": 2]))`, `
Ở dòng thứ hai, mỗi bên hơn bên kia một ô. Điện thoại có một lần sửa mà máy tính bảng chưa biết, và ngược lại. Đó chính là định nghĩa của đồng thời ở bước 2, chỉ khác là lần này không cần server đứng ra đánh số.

Trong app thường ngày, bạn sẽ ít khi tự viết phần này. Biết nó để hiểu vì sao có hệ thống trả về **hai bản** cho cùng một dòng rồi bắt app chọn. Bạn cũng sẽ hiểu vì sao không nên so “giờ sửa cuối” giữa hai máy.`],
      v: strips('Bảng đếm của hai máy', 'Điện_thoại Máy_tính_bảng', {
        'Nối tiếp nhau': [['Hai máy đang giống nhau, mỗi máy đã sửa một lần.', ['đt1 mtb1', 'đt1 mtb1'], [['So ra', 'giống nhau']]], ['Điện thoại sửa thêm một lần, ô của nó lên 2.', ['+đt2 mtb1', 'đt1 mtb1'], [['So ra', 'điện thoại mới hơn', 1]]], ['Gặp nhau, máy tính bảng chỉ việc nhận bản mới.', ['đt2 mtb1', '=đt2 mtb1'], [['So ra', 'giống nhau']]]],
        'Rẽ nhánh': [['Hai máy đang giống nhau, rồi cả hai cùng mất mạng.', ['đt1 mtb1', 'đt1 mtb1'], [['So ra', 'giống nhau']]], ['Mỗi bên tự sửa một lần.', ['+đt2 mtb1', 'đt1 +mtb2'], [['So ra', 'mỗi bên hơn một ô', 1]]], ['Gặp nhau thì phải gộp nội dung. Bảng đếm lấy số lớn hơn ở từng ô.', ['=đt2 =mtb2', '=đt2 =mtb2'], [['So ra', 'giống nhau']]]] }) },
    { t: 'Kiểu dữ liệu tự gộp được, dù gộp theo thứ tự nào', s: 'Dữ liệu tự gộp', g: 'c', src: ['local-first', 'cam-ds', 'yjs', 'automerge', 'chay'], new: { CRDT: 'Kiểu dữ liệu mà nhiều máy cùng sửa rồi gộp lại, theo thứ tự nào cũng ra một kết quả.', 'Yjs, Automerge': 'Hai thư viện CRDT mã nguồn mở, lo phần văn bản và danh sách nhiều người cùng sửa.', 'operational transformation': 'Cách gộp chữ của nhiều người cùng gõ mà Google Docs dùng. Server xếp hàng các thao tác rồi chỉnh lại vị trí của từng cái.' }, d: [`
Với những dữ liệu bị sửa liên tục, như một đoạn văn nhiều người cùng gõ, ngồi viết luật cho từng xung đột là không xuể. Người ta đổi hẳn cách lưu, để phép gộp lúc nào cũng làm được. Những kiểu dữ liệu đó gọi chung là **CRDT**.

Ví dụ dễ nhất là bộ đếm. Hai máy cùng thêm món vào giỏ khi mất mạng. Lưu một con số tổng thì gộp kiểu gì cũng sai, nhưng lưu **riêng phần của từng máy** thì lại rất dễ:`, swift({ title: 'Bộ đếm của hai máy', run: `điện thoại thấy 5, máy tính bảng thấy 5` })`
struct Counter {
    private var parts: [String: Int] = [:]
    var total: Int { parts.values.reduce(0, +) }

    mutating func add(_ n: Int, on device: String) {
        parts[device, default: 0] += n
    }
    mutating func merge(_ other: Counter) {
        parts.merge(other.parts) { max($0, $1) }
    }
}

var phone = Counter(), tablet = Counter()
phone.add(2, on: "phone")               // cả hai đang mất mạng
tablet.add(3, on: "tablet")

let sent = phone                        // bản gửi sang máy kia
phone.merge(tablet)
phone.merge(tablet)                     // nhận trùng cũng không sao
tablet.merge(sent)
print("điện thoại thấy \(phone.total), máy tính bảng thấy \(tablet.total)")`, `
Phép gộp lấy số lớn hơn của từng máy, nên gộp trước hay sau, một lần hay ba lần đều ra 5. Nhờ tính chất đó, các máy không cần thống nhất với nhau về thứ tự.

Với văn bản, mỗi ký tự được gắn một mã riêng và nhớ mình đứng sau ký tự nào. Phần này khó viết đúng, nên hãy dùng thư viện như Yjs hoặc Automerge. Google Docs đi theo một hướng lâu đời hơn là **operational transformation**, trong đó server xếp hàng các thao tác rồi chỉnh lại vị trí của từng cái.

! CRDT đảm bảo mọi máy ra **cùng một kết quả**, chứ không đảm bảo kết quả đó đúng ý ai. Hai người cùng đặt chiếc ghế cuối cùng thì gộp kiểu gì cũng chỉ có một ghế.`],
      v: strips('Hai người cùng gõ khi mất mạng', 'Máy_A Máy_B', [
        ['Cả hai đang có cùng một dòng chữ.', ['ít hành', 'ít hành'], []],
        ['Mất mạng. A thêm một chữ ở cuối, B thêm một chữ ở đầu.', ['ít hành +nhé', '+cho ít hành'], []],
        ['Có mạng lại, hai máy trao đổi những chữ vừa thêm. Chữ nào cũng nhớ mình đứng cạnh chữ nào.', ['+cho ít hành nhé', 'cho ít hành +nhé'], []],
        ['Hai bên ra cùng một câu, không ai mất chữ nào và không phải hỏi server.', ['=cho =ít =hành =nhé', '=cho =ít =hành =nhé'], []]]) },
    { t: 'Chọn cách xử lý theo loại dữ liệu', s: 'Chọn cách nào', g: 'm', src: ['and-offline', 'fs-offline', 'local-first', 'dbx-sync'], d: [`
Không có cách nào đúng cho mọi trường hợp, nên hãy chọn theo hậu quả khi chọn sai:

${grid('Cách làm|Hợp với|Phải chịu', [
  ['Ghi sau thắng', 'Nút thích, chế độ tối, vị trí shipper', 'Thỉnh thoảng mất một lần sửa mà không ai hay'],
  ['Server có quyền quyết định', 'Trạng thái đơn, giá, số lượng còn', 'App phải xử lý khi bị từ chối'],
  ['Gộp theo từng trường', 'Hồ sơ, đơn hàng, form nhiều ô', 'Phải giữ bản gốc, và phải có luật cho ô bị đụng'],
  ['Hỏi người dùng', 'Dữ liệu quan trọng, ít khi đụng nhau', 'Khách phải dừng lại và hiểu chuyện gì xảy ra'],
  ['CRDT', 'Văn bản, bảng vẽ, danh sách nhiều người cùng sửa', 'Lưu thêm nhiều dữ liệu phụ, khó tự viết']], 'Năm cách xử lý xung đột, hợp với dữ liệu nào và phải chịu gì')}

Trước khi chọn, thử xem có tránh được xung đột từ đầu không. Tách một đơn thành phần của khách và phần của quán thì hai bên không bao giờ sửa cùng một ô. Gửi thao tác như “thêm hai phần” thay vì gửi kết quả “năm phần” cũng làm hết nhiều xung đột.

@ Khách bị mất chữ vừa gõ thì khó tha thứ hơn là gặp báo lỗi. Khi app buộc phải bỏ một thay đổi, hãy giữ lại bản đó ở đâu đấy và cho khách xem lại. Đừng tự đổi nội dung ô mà con trỏ của khách đang nằm trong đó.

# App chỉ có một người dùng trên một máy thì không có xung đột nào để lo. Dữ liệu mà mỗi lần chỉ một bên được sửa cũng vậy, chẳng hạn đơn đã vào bếp thì khách không sửa được nữa.`],
      v: ['decide', { title: 'Hai bên cùng sửa thì xử lý ra sao?', nodes: {
        start: { q: 'Mất một trong hai lần sửa có làm ai thiệt không?', y: 'luat', n: 'cuoi' },
        cuoi: { r: 'Ghi sau thắng', d: 'Đơn giản nhất. Nhớ dùng số của server để biết cái nào sau, đừng dùng giờ của máy.' },
        luat: { q: 'Có bên nào hiển nhiên có quyền quyết định không, như server hay quán?', y: 'quyen', n: 'chu' },
        quyen: { r: 'Bên có quyền thắng', d: 'Server từ chối bên còn lại, và app nói rõ lý do cho người dùng.' },
        chu: { q: 'Có phải văn bản dài hoặc bảng vẽ nhiều người cùng làm không?', y: 'crdt', n: 'truong' },
        crdt: { r: 'Thư viện CRDT', d: 'Yjs hoặc Automerge. Server chỉ chuyển thay đổi qua lại và giữ bản lưu.' },
        truong: { r: 'Gộp theo từng trường', d: 'So với bản gốc. Trường nào cả hai cùng đổi thì theo luật bạn đặt, không có luật thì hỏi người dùng.' } } }] }
  ],
  quiz: [
    { q: 'Quán đổi món đúng lúc khách thêm ghi chú. Món được đổi, còn ghi chú thì mất. Hai app đều gửi cả đơn khi lưu. Vì sao mất?', a: ['Quán gửi cả ghi chú trống của bản cũ', 'Server chỉ lưu được một trường mỗi lần', 'Ghi chú tới server trước khi có đơn'], c: 0, g: 0, at: 1, w: 'App của quán không định đụng tới ghi chú, nhưng gửi cả đơn thì cũng là ghi lại mọi trường. Chỉ gửi trường đã đổi thì chuyện này không xảy ra.' },
    { q: 'App gửi ghi chú kèm «If-Match: "1"» và nhận 412, trong đó bản hiện tại chỉ khác ở tên món. App nên làm gì?', a: ['Báo lỗi và mời khách mở lại đơn rồi gõ lại', 'Gửi lại mà bỏ «If-Match» để ghi cho bằng được', 'Đặt ghi chú lên bản mới rồi gửi lại theo số mới'], c: 2, g: 1, at: 2, w: 'Hai bên đổi hai trường khác nhau nên không có gì để hỏi khách. Bỏ «If-Match» thì chạy được lần này, nhưng lần sau sẽ đè mất việc của người khác.' },
    { q: 'Cả nhóm cùng gõ vào một ghi chú dài, kể cả lúc mất mạng. Cách nào hợp nhất?', a: ['Giữ bản được lưu sau cùng', 'Lưu bằng một thư viện CRDT', 'Khoá ghi chú khi có người mở'], c: 1, g: 2, at: 6, w: 'Khoá thì người mất mạng không biết ghi chú đang bị giữ, và người giữ khoá mà mất mạng thì cả nhóm phải đợi. Giữ bản cuối thì mất cả đoạn văn của người khác.' },
    { q: 'Khách sửa địa chỉ và số điện thoại lúc mất mạng. Cùng lúc, tổng đài sửa số điện thoại giúp họ trên web. Có mạng lại thì app làm từng bước gì?', g: 1, at: 3, own: 'App gửi hai trường đã đổi kèm số phiên bản của bản gốc. Server thấy số cũ nên trả 412 và gửi bản hiện tại. App so ba bản. Địa chỉ thì chỉ có khách đổi, nên lấy bản của khách. Số điện thoại thì cả hai cùng đổi, nên theo luật đã đặt, hoặc hỏi khách “tổng đài vừa đổi thành số này, bạn muốn giữ số nào”. Chọn xong, app gửi lại theo số phiên bản mới, và nếu lại gặp 412 thì làm lại từ đầu.' },
    { q: 'Hai máy cùng sửa số điện thoại của một đơn. App giữ bản có giờ sửa muộn hơn, tính theo đồng hồ từng máy. Có gì không ổn?', old: 'dong-bo', at: 2, a: ['So giờ thì chậm hơn so số phiên bản', 'Máy chạy nhanh giờ sẽ thắng dù sửa trước', 'Giờ của điện thoại chỉ chính xác tới phút'], c: 1, w: 'Đồng hồ của một máy chạy nhanh năm phút thì mọi thay đổi của nó trong năm phút đó đều được coi là mới nhất. Để server đánh số thì đồng hồ không còn liên quan.' }
  ]
});
three('anh-video-2', 'khung hình', 'điểm ảnh', 'nên tải');
three('xung-dot-3', 'bản gốc', 'bản của khách', 'bản của quán');
stage('mat-mang-4', [['việc đang chờ', s => s.chờ?.length ? row(s.chờ, C.amber, 104) : slot(0, 0, 70, 44), 'chờ', { size: [250, 108] }], val('server', C.peach, 'bản của server'), val('hiện', C.sage, 'màn hình')], { rods: [[0, 2], [1, 2]] });

Object.assign(EX, {
'nguon-du-lieu': [
  ex('Mở màn hình lúc mất mạng', [EASY, 1], `
Trong máy đang có đơn 88 từ lần trước, vậy mà mất mạng là màn hình báo lỗi. Bạn sửa «open» để màn hình hiện bản trong máy trước, rồi mới xử lý câu trả lời của mạng.`,
    'Dòng đầu tiên của hàm nên là hiện những gì đang có. Mất mạng thì chỉ thêm một lời nhắc, đừng thay thế danh sách.', `
Hai việc đã tách rời nhau. Việc hiện dữ liệu cũ không còn phụ thuộc vào mạng, nên mất mạng thì khách chỉ thiếu bản mới, chứ không thiếu cả màn hình.`, swift({ now: `có mạng: ["hiện đơn 88, đơn 89"]
mất mạng: ["màn hình lỗi"]` })`
struct OrderScreen {
    var saved = "đơn 88"                  // còn từ lần trước
    var log: [String] = []

    mutating func open(network: String?) {     // nil là mất mạng
        guard let fresh = network else {
            log.append("màn hình lỗi")
            return
        }
        saved = fresh
        log.append("hiện \(saved)")
    }
}

for (name, network) in [("có mạng", "đơn 88, đơn 89"), ("mất mạng", nil)] {
    var screen = OrderScreen()
    screen.open(network: network)
    print("\(name):", screen.log)
}`, swift({ run: `có mạng: ["hiện đơn 88", "hiện đơn 88, đơn 89"]
mất mạng: ["hiện đơn 88", "nhắc: chưa cập nhật"]` })`
struct OrderScreen {
    var saved = "đơn 88"                  // còn từ lần trước
    var log: [String] = []

    mutating func open(network: String?) {     // nil là mất mạng
        log.append("hiện \(saved)")
        guard let fresh = network else {
            log.append("nhắc: chưa cập nhật")
            return
        }
        saved = fresh
        log.append("hiện \(saved)")
    }
}

for (name, network) in [("có mạng", "đơn 88, đơn 89"), ("mất mạng", nil)] {
    var screen = OrderScreen()
    screen.open(network: network)
    print("\(name):", screen.log)
}`),
  ex('Huỷ ở màn hình này, màn hình kia không biết', [MID, 0], `
Khách huỷ đơn 88 ở màn hình chi tiết, quay ra danh sách vẫn thấy “đang nấu”. Bạn sửa để cả hai màn hình cùng đọc từ một kho.`,
    'Hai kiểu màn hình không nên giữ dữ liệu của riêng mình. Cho chúng giữ một tham chiếu tới cùng một «class».', `
«Detail» không còn thuộc tính lưu trạng thái, nó hỏi kho mỗi lần cần. Nhờ vậy không có bản thứ hai nào để lệch.

Trong app thật, kho còn báo cho màn hình biết lúc nào phải vẽ lại. Với SwiftUI thì chỉ cần đánh dấu kho là «@Observable».`, swift({ now: `chi tiết: đã huỷ
danh sách: đang nấu` })`
struct List { var orders = [88: "đang nấu", 87: "đã giao"] }
struct Detail {
    var status: String
    mutating func cancel() { status = "đã huỷ" }
}

let list = List()
var detail = Detail(status: list.orders[88]!)
detail.cancel()
print("chi tiết:", detail.status)
print("danh sách:", list.orders[88]!)`, swift({ run: `chi tiết: đã huỷ
danh sách: đã huỷ` })`
@MainActor final class Store {
    var orders = [88: "đang nấu", 87: "đã giao"]
}
@MainActor struct List {
    let store: Store
    func status(_ id: Int) -> String { store.orders[id] ?? "không có" }
}
@MainActor struct Detail {
    let store: Store, id: Int
    var status: String { store.orders[id] ?? "không có" }
    func cancel() { store.orders[id] = "đã huỷ" }
}

let store = Store()
let list = List(store: store)
let detail = Detail(store: store, id: 88)
detail.cancel()
print("chi tiết:", detail.status)
print("danh sách:", list.status(88))`),
  ex('Sáu loại dữ liệu của app shipper', [HARD, 2], `
Bạn chọn nơi cất cho từng loại dưới đây, và nói thêm dữ liệu nào được phép mất:

- Token đăng nhập.
- Ảnh xác nhận giao hàng đã chụp nhưng chưa gửi.
- 200 đơn trong tuần, có tìm theo mã và lọc theo trạng thái.
- Bản đồ của thành phố, nặng 80 MB, tải từ server.
- Lựa chọn “chỉ nhận đơn dưới 3 km”.
- Vị trí ghi mỗi 4 giây trong ca, mỗi phút gửi lên một lần.`,
    'Hỏi ba câu cho từng loại. Lộ ra có hại không, mất thì lấy lại được không, và có cần đọc từng phần không?', `
Một cách chọn:

- **Token** vào Keychain hoặc mã hoá bằng Keystore, vì lộ là mất tài khoản.
- **Ảnh chưa gửi** vào thư mục dữ liệu của app. Đây là bản duy nhất nên không được để trong thư mục cache. Gửi xong mới xoá.
- **200 đơn** vào database, có mục lục theo mã và trạng thái. Mất thì tải lại được.
- **Bản đồ** vào thư mục cache. Máy hết chỗ thì hệ điều hành dọn, app tải lại sau.
- **Lựa chọn 3 km** vào «UserDefaults» hoặc «DataStore». Nếu muốn đổi máy vẫn còn thì lưu thêm trên server.
- **Vị trí** vào database, thành một bảng riêng. Mỗi phút có 15 dòng, gửi xong thì xoá. Giữ trong bộ nhớ thì app bị tắt là mất cả đoạn đường chưa gửi.

Hai loại không được phép mất là ảnh chưa gửi và vị trí chưa gửi. Chúng giống nhau ở một điểm, đó là server chưa hề biết tới.`)],
'cache-trong-app': [
  ex('Dùng luôn, hỏi lại hay tải lại', [EASY, 0], `
Hàm «action» đang bắt app tải lại mọi lúc. Bạn viết lại theo lời dặn của server: còn hạn thì dùng luôn, hết hạn mà có «ETag» thì hỏi lại, không có thì mới tải lại.`,
    'So tuổi của bản đang giữ với «maxAge» trước. Hết hạn rồi mới xét tới «ETag».', `
Thứ tự hai câu hỏi rất quan trọng. Còn hạn thì không gọi mạng gì cả, dù có «ETag» hay không. Nhiều app làm ngược lại, lần nào cũng hỏi server, nên có cache mà màn hình vẫn phải đợi một lượt đi về.`, swift({ now: 'cả ba đều tải lại' })`
struct Saved { let age: Int; let maxAge: Int; let etag: String? }

func action(_ saved: Saved) -> String {
    "tải lại"
}

let cases = [Saved(age: 20, maxAge: 60, etag: "d85b"),
             Saved(age: 90, maxAge: 60, etag: "d85b"),
             Saved(age: 90, maxAge: 60, etag: nil)]
for saved in cases { print(action(saved)) }`, swift({ run: `dùng luôn
hỏi lại bằng d85b
tải lại` })`
struct Saved { let age: Int; let maxAge: Int; let etag: String? }

func action(_ saved: Saved) -> String {
    if saved.age < saved.maxAge { return "dùng luôn" }
    if let etag = saved.etag { return "hỏi lại bằng \(etag)" }
    return "tải lại"
}

let cases = [Saved(age: 20, maxAge: 60, etag: "d85b"),
             Saved(age: 90, maxAge: 60, etag: "d85b"),
             Saved(age: 90, maxAge: 60, etag: nil)]
for saved in cases { print(action(saved)) }`),
  ex('Hai mốc thời hạn cho app xem phim', [MID, 1], `
Bạn đặt hai mốc cho bốn loại dữ liệu trong một app đặt vé xem phim. Mốc đầu là “dùng luôn trong”, mốc sau là “còn hiện được trong”. Nói kèm lý do.

- Danh sách phim đang chiếu.
- Sơ đồ ghế còn trống của một suất chiếu.
- Vé khách đã mua, có mã để soát vé.
- Điểm đánh giá của phim.`,
    'Với mỗi loại, hỏi khách sẽ làm sai chuyện gì nếu nhìn vào bản cũ, và lúc cần dùng thì họ có mạng không.', `
Một cách đặt:

- **Danh sách phim**: dùng luôn 1 giờ, còn hiện được 1 ngày. Thiếu một phim mới thêm thì khách không mất gì.
- **Sơ đồ ghế**: không dùng luôn, còn hiện được chừng 1 phút và phải ghi rõ là đang cập nhật. Khách chọn nhầm ghế đã bán thì bị từ chối ở bước sau, và họ sẽ bực.
- **Vé đã mua**: dùng luôn, và giữ tới khi phim chiếu xong. Rạp thường nằm dưới hầm, không có sóng. Đây là loại duy nhất mà không hiện được mới là lỗi nặng.
- **Điểm đánh giá**: dùng luôn 1 ngày, còn hiện được 30 ngày. Lệch 0,1 điểm thì không ai để ý.

Vé cho thấy một điều hay. Có dữ liệu cần thời hạn dài không phải vì nó ít đổi, mà vì lúc cần tới thì thường không có mạng.`),
  ex('Cache tính theo dung lượng', [HARD, 2], `
Cache ảnh đang giới hạn ba tấm, nhưng ba tấm lớn thì vẫn tràn bộ nhớ. Bạn sửa để giới hạn theo dung lượng là 4.000 KB, và bỏ những tấm lâu nhất chưa dùng cho tới khi vừa.`,
    'Một lần bỏ có thể chưa đủ, nên phải lặp. Và nhớ chừa lại tấm vừa thêm vào.', `
Thêm tấm «c» làm tổng thành 5.500 KB. Bỏ «a» còn 5.000, vẫn quá nên bỏ tiếp «b», còn 2.000. Vì vậy phải dùng «while» chứ không phải «if».

Điều kiện «items.count > 1» giữ lại tấm vừa thêm, kể cả khi riêng nó đã lớn hơn giới hạn. Khách đang nhìn vào tấm đó, bỏ nó đi thì màn hình trống.`, swift({ now: '["d", "c", "b"] 5800 KB' })`
struct ImageCache {
    private var items: [(name: String, kb: Int)] = []  // mới dùng đứng đầu
    let limit = 3
    var names: [String] { items.map(\.name) }
    var total: Int { items.map(\.kb).reduce(0, +) }

    mutating func add(_ name: String, kb: Int) {
        items.removeAll { $0.name == name }
        items.insert((name, kb), at: 0)
        if items.count > limit { items.removeLast() }
    }
}

var cache = ImageCache()
for (name, kb) in [("a", 500), ("b", 3_000), ("c", 2_000), ("d", 800)] {
    cache.add(name, kb: kb)
}
print(cache.names, cache.total, "KB")`, swift({ run: '["d", "c"] 2800 KB' })`
struct ImageCache {
    private var items: [(name: String, kb: Int)] = []  // mới dùng đứng đầu
    let limit = 4_000                                  // KB
    var names: [String] { items.map(\.name) }
    var total: Int { items.map(\.kb).reduce(0, +) }

    mutating func add(_ name: String, kb: Int) {
        items.removeAll { $0.name == name }
        items.insert((name, kb), at: 0)
        while total > limit, items.count > 1 { items.removeLast() }
    }
}

var cache = ImageCache()
for (name, kb) in [("a", 500), ("b", 3_000), ("c", 2_000), ("d", 800)] {
    cache.add(name, kb: kb)
}
print(cache.names, cache.total, "KB")`)],
'anh-video': [
  ex('Ba khung hình, ba cỡ ảnh', [EASY, 0], `
App đang tải bản 1600 cho mọi khung. Bạn viết lại «pick» để chọn cỡ vừa đủ nét trên màn hình 3x, rồi xem bộ nhớ giảm bao nhiêu.`,
    'Nhân bề rộng của khung với 3, rồi lấy cỡ nhỏ nhất mà không bé hơn số đó.', `
Ảnh bìa vẫn cần bản 1600 vì khung của nó thật sự rộng. Hai khung nhỏ thì giảm từ 10,2 MB xuống còn 0,6 và 0,2 MB mỗi tấm. Danh sách nào cũng có nhiều khung nhỏ hơn khung lớn, nên phần đỡ được nằm gần hết ở đó.`, swift({ now: 'khung nào cũng 1600, 10.2 MB' })`
func pick(points: Int) -> Int {
    1600
}

for (name, points) in [("ảnh bìa", 360), ("ô vuông", 110), ("ảnh người", 24)] {
    let width = pick(points: points)
    let memory = Double(width * width * 4) / 1e6
    print("\(name): \(width), \(String(format: "%.1f", memory)) MB")
}`, swift({ run: `ảnh bìa: 1600, 10.2 MB
ô vuông: 400, 0.6 MB
ảnh người: 200, 0.2 MB` })`
func pick(points: Int) -> Int {
    [200, 400, 800, 1600].first { $0 >= points * 3 } ?? 1600
}

for (name, points) in [("ảnh bìa", 360), ("ô vuông", 110), ("ảnh người", 24)] {
    let width = pick(points: points)
    let memory = Double(width * width * 4) / 1e6
    print("\(name): \(width), \(String(format: "%.1f", memory)) MB")
}`),
  ex('Ô đã đổi quán mà ảnh cũ vẫn chen vào', [MID, 1], `
Ô này vừa hiện quán phở thì khách cuộn, và nó được dùng lại cho quán bún. Ảnh phở về muộn nên đè lên ảnh bún. Bạn sửa «Cell» để ô chỉ nhận đúng tấm ảnh mà nó đang đợi.`,
    'Cho ô nhớ quán nó đang đợi. Ảnh về tới thì so lại trước khi gắn.', `
Lúc ảnh phở về, «wanted» đã là “bún” nên tấm ảnh đó bị bỏ qua. Trong app thật bạn còn nên huỷ luôn «Task» cũ để đỡ tốn dữ liệu, nhưng việc so lại thì vẫn phải có. Huỷ không phải lúc nào cũng kịp.`, swift({ now: 'ảnh phở' })`
@MainActor final class Cell {
    private(set) var shown = "trống"

    func show(_ shop: String, after ms: Int) {
        Task {
            try? await Task.sleep(for: .milliseconds(ms))
            shown = "ảnh \(shop)"
        }
    }
}

let cell = Cell()
cell.show("phở", after: 80)          // mạng chậm
cell.show("bún", after: 10)          // ô được dùng lại
try await Task.sleep(for: .milliseconds(200))
print(cell.shown)`, swift({ run: 'ảnh bún' })`
@MainActor final class Cell {
    private(set) var shown = "trống"
    private var wanted = ""

    func show(_ shop: String, after ms: Int) {
        wanted = shop
        Task {
            try? await Task.sleep(for: .milliseconds(ms))
            guard wanted == shop else { return }
            shown = "ảnh \(shop)"
        }
    }
}

let cell = Cell()
cell.show("phở", after: 80)          // mạng chậm
cell.show("bún", after: 10)          // ô được dùng lại
try await Task.sleep(for: .milliseconds(200))
print(cell.shown)`),
  ex('Tải sẵn video mà không đốt tiền của khách', [HARD, 2], `
App có mục xem video ngắn về món ăn, vuốt lên là sang video kế. Mỗi video 20 giây, nặng 8 MB. Một khách xem 30 video mỗi ngày, và 60% số đó bị vuốt qua sau 2 giây.

Bạn tính xem mỗi ngày phí bao nhiêu MB nếu tải sẵn trọn video kế tiếp. Rồi đề ra một quy tắc tải sẵn đỡ phí hơn mà khách vẫn không phải đợi.`,
    'Một giây video nặng bao nhiêu MB? Khách vuốt qua sau 2 giây thì phần còn lại của video đó là phí.', `
Mỗi giây video nặng ${calc('8 / 20', '0,4')} MB. Có ${calc('30 * 0.6', '18')} video bị vuốt qua, mỗi video phí 18 giây còn lại. Tổng cộng phí ${calc('18 * 18 * 0.4', '130')} MB mỗi ngày trên ${calc('30 * 8', '240')} MB đã tải.

Quy tắc đỡ phí hơn là chỉ tải sẵn **3 giây đầu** của hai video kế tiếp, mỗi đoạn ${calc('3 * 0.4', '1,2')} MB. Khách vuốt sang là phát được ngay, và trong 3 giây đó app tải tiếp phần sau. Video bị vuốt qua chỉ phí chừng một giây tới vài giây, thay vì 18.

Kèm theo ba điều kiện. Mạng tính tiền hoặc máy yếu pin thì chỉ tải sẵn một video. Bật chế độ dữ liệu thấp thì không tải sẵn. Và đo tỷ lệ video tải sẵn được xem, để chỉnh lại con số 3 giây theo khách thật.`)],
'tai-len': [
  ex('Ảnh xác nhận đi qua server có nghẽn không', [EASY, 2], `
Giờ trưa có 28 đơn giao xong mỗi giây, mỗi đơn một ảnh 3 MB. Đường mạng của máy chủ API chịu được 125 MB mỗi giây. Bạn tính tải khi ảnh đi qua server, rồi tính lại sau khi app thu nhỏ ảnh còn 400 KB. Cuối cùng, nói cách nào tốt nhất và vì sao.`,
    'Ảnh đi qua server thì mỗi byte bị tính hai lần, một lần vào và một lần ra kho tệp.', `
Ảnh gốc cần ${calc('28 * 3 * 2', '168')} MB mỗi giây, vượt sức của đường mạng, nên những lần đặt đơn cũng phải chờ theo. Thu nhỏ rồi thì còn ${calc('28 * 0.4 * 2', '22')} MB mỗi giây, chịu được.

Tốt nhất là làm **cả hai**. Thu nhỏ trong app thì khách và shipper đỡ tốn dữ liệu. Gửi thẳng lên kho tệp thì server API không phải chuyển byte nào, và sau này ảnh có to gấp mười cũng không ảnh hưởng tới việc đặt đơn.`),
  ex('Kẹt mãi ở khúc thứ hai', [MID, 1], `
Kho tệp nhận xong khúc thứ hai nhưng câu trả lời bị rớt. App tưởng chưa gửi được nên cứ gửi lại từ vị trí 100, và lần nào cũng bị từ chối. Bạn sửa «upload» để nó tự thoát ra được.`,
    'Khi không chắc thì hỏi kho xem nó đang có bao nhiêu, đừng tin con số của mình.', `
Chỉ thêm một nhánh «else» là đủ. Dù mất câu trả lời hay bị báo sai vị trí, app đều làm cùng một việc, đó là hỏi lại rồi đi tiếp từ con số của kho.

Trong app thật, chỗ «storage.have» là một lời gọi «HEAD», và nó cũng có thể hỏng. Lúc đó app đợi một lúc rồi hỏi lại, chứ không được gửi bừa.`, swift({ now: 'kẹt ở 100' })`
final class Storage {
    private(set) var have = 0
    private var calls = 0

    // true: đã nhận, false: sai vị trí, nil: câu trả lời bị rớt
    func append(from offset: Int, count: Int) -> Bool? {
        calls += 1
        guard offset == have else { return false }
        have += count
        return calls == 2 ? nil : true
    }
}

func upload(_ total: Int, to storage: Storage) -> String {
    var sent = 0
    for _ in 1...10 where sent < total {
        if storage.append(from: sent, count: 100) == true { sent += 100 }
    }
    return sent == total ? "gửi xong" : "kẹt ở \(sent)"
}

print(upload(300, to: Storage()))`, swift({ run: 'gửi xong' })`
final class Storage {
    private(set) var have = 0
    private var calls = 0

    // true: đã nhận, false: sai vị trí, nil: câu trả lời bị rớt
    func append(from offset: Int, count: Int) -> Bool? {
        calls += 1
        guard offset == have else { return false }
        have += count
        return calls == 2 ? nil : true
    }
}

func upload(_ total: Int, to storage: Storage) -> String {
    var sent = 0
    for _ in 1...10 where sent < total {
        if storage.append(from: sent, count: 100) == true {
            sent += 100
        } else {
            sent = storage.have        // hỏi lại kho
        }
    }
    return sent == total ? "gửi xong" : "kẹt ở \(sent)"
}

print(upload(300, to: Storage()))`),
  ex('Gửi 20 ảnh lúc cuối ca', [HARD, 1], `
Shipper chạy cả ngày trong khu sóng yếu, tới cuối ca còn 20 ảnh xác nhận chưa gửi. Họ mở app, bấm “Gửi tất cả” rồi bỏ điện thoại vào túi. Bạn thiết kế phần gửi này. Nói rõ gửi mấy ảnh cùng lúc, thứ tự nào, app bị tắt thì sao, và shipper thấy gì.`,
    'Mỗi ảnh là một việc trong hàng chờ, có trạng thái riêng. Bắt đầu từ câu “nếu app chết ngay bây giờ thì còn lại gì”.', `
Một thiết kế chạy được:

- **Trong máy.** Mỗi ảnh đã được thu nhỏ và lưu thành tệp ngay lúc chụp, kèm một dòng trong database gồm mã đơn, tên tệp, địa chỉ nhận và trạng thái.
- **Gửi.** Giao cả 20 tệp cho hệ điều hành, cho phép ba tệp chạy cùng lúc. Ảnh chỉ 400 KB nên không cần chia khúc. Đơn sắp tới hạn đối soát thì đi trước.
- **App bị tắt.** Hệ điều hành gửi tiếp. Mở lại, app hỏi hệ điều hành việc nào đã xong rồi cập nhật từng dòng. Dòng nào không rõ thì hỏi server xem ảnh của đơn đó đã có chưa.
- **Địa chỉ hết hạn.** Địa chỉ có hạn 15 phút dễ quá giờ khi mạng yếu. Gặp lỗi này thì xin địa chỉ mới, và không tính là một lần thất bại.
- **Shipper thấy.** “Đã gửi 14 trên 20, đang đợi mạng”, và chỉ hiện nút thử lại cho ảnh nào hỏng thật.

Điểm hay thiếu trong câu trả lời là lúc app mở lại. Nếu app chỉ tin vào trạng thái của mình thì ảnh đã gửi xong sẽ bị gửi lần nữa.`),
  ex('Thiết kế thư viện gửi tệp', [HARD, 1], `
Đề phỏng vấn. “Ba app của công ty đều phải gửi ảnh và video lên server, và app nào cũng tự viết một kiểu. Em thiết kế một thư viện gửi tệp dùng chung.”

Hãy viết các hàm mà app khác sẽ gọi, kể tên các khối bên trong, rồi nói rõ ba trường hợp: mạng đứt giữa chừng, app bị tắt, và người dùng bấm gửi hai lần.`,
    'Trước khi gửi byte đầu tiên, thư viện phải ghi gì xuống ổ đĩa để lỡ app chết thì mở lại vẫn biết đường làm tiếp?', `
Một cách làm:

- **Cách gọi.** «upload(file, to: order)» trả về ngay một mã việc. Màn hình nào cầm mã đó cũng xem được tiến độ, tạm dừng hoặc huỷ, kể cả sau khi app được mở lại.
- **Ghi trước, gửi sau.** Thư viện chép tệp vào thư mục của mình, ghi một dòng vào database, rồi mới gửi. Người dùng có xoá ảnh gốc thì việc gửi vẫn chạy.
- **Các khối bên trong** gồm sổ việc, bộ xếp hàng cho ba tệp cùng lúc, phần xin địa chỉ có hạn, phần gửi từng khúc, và phần giao việc cho hệ điều hành.
- **Mạng đứt.** Hỏi server đã nhận tới byte nào rồi gửi tiếp từ đó. Địa chỉ hết hạn thì xin địa chỉ mới, và không tính là một lần hỏng.
- **App bị tắt.** Hệ điều hành gửi nốt. Lúc mở lại, thư viện so sổ việc của mình với danh sách của hệ điều hành, việc nào không rõ thì hỏi server.
- **Bấm gửi hai lần.** Mỗi tấm ảnh có mã riêng từ lúc chụp, và mã đó làm luôn khoá chống trùng như chương 7. Lần bấm thứ hai nhận lại đúng mã việc cũ.
- **Phần để app tự chỉnh** là chỉ gửi bằng wifi hay không, và việc nào gấp hơn. Cả hai đều có sẵn giá trị hợp lý, nên gọi một dòng là chạy.

Người chấm hay hỏi thêm “đang gửi mà người dùng xoá đơn thì sao”. Thư viện không biết đơn hàng là gì, nên nó chỉ cần cho app huỷ theo mã việc, và huỷ xong thì dọn cả tệp đã chép.`)],
'mat-mang': [
  ex('Sáu thao tác, ba kiểu ghi', [EASY, 0], `
Bạn xếp từng thao tác vào một trong ba kiểu, gồm chỉ khi có mạng, ghi trong máy trước, và xếp hàng rồi quên:

- Shipper nhận một đơn mới.
- Khách đổi ảnh đại diện.
- Khách chấm sao cho quán.
- Shipper rút tiền về ngân hàng.
- App ghi lại màn hình nào được mở nhiều.
- Khách đánh dấu đã đọc một thông báo.`,
    'Hỏi hai câu. Người dùng có cần server gật đầu mới làm bước sau không, và mất việc này thì ai bị thiệt?', `
- **Nhận đơn** thì chỉ khi có mạng, vì shipper khác cũng đang bấm.
- **Đổi ảnh đại diện** thì ghi trong máy trước. Khách thấy ảnh mới ngay, còn việc tải lên chạy sau.
- **Chấm sao** thì ghi trong máy trước. Khách chấm xong là đóng app, đừng bắt họ đợi.
- **Rút tiền** thì chỉ khi có mạng, và phải thấy kết quả thật.
- **Đếm màn hình** thì xếp hàng rồi quên, mất vài dòng không sao.
- **Đánh dấu đã đọc** thì ghi trong máy trước. Có người xếp vào kiểu quên luôn cũng hợp lý, vì cùng lắm khách thấy lại chấm đỏ.

Câu cuối có hai đáp án đều đúng, tuỳ sản phẩm coi chấm đỏ quan trọng tới đâu. Điều cần nói được là hậu quả của mỗi lựa chọn.`),
  ex('Hàng chờ bay mất khi app tắt', [MID, 1], `
Hàng chờ này nằm trong bộ nhớ, nên app tắt là mất việc. Bạn sửa để nó ghi xuống tệp, và mở lại vẫn còn đủ.`,
    'Ghi xuống tệp trước rồi mới đổi mảng trong bộ nhớ. «Data.write» có tuỳ chọn «.atomic» để không bao giờ có tệp ghi dở.', `
Thứ tự ghi có ý nghĩa. Nếu ghi tệp bị lỗi, hàm ném lỗi ra và mảng trong bộ nhớ chưa đổi, nên màn hình không báo nhầm là đã nhận việc. Tuỳ chọn «.atomic» ghi ra một tệp tạm rồi mới đổi tên, nhờ vậy máy tắt giữa chừng thì tệp cũ vẫn nguyên.

Tệp hợp với bài tập này vì hàng chờ đứng một mình. Trong app thật, hàng chờ nên là một bảng trong database để ghi chung transaction với đơn hàng.`, swift({ now: 'còn 0 việc' })`
struct Job: Codable { let key: String; let call: String }

struct Outbox {
    private(set) var jobs: [Job] = []
    mutating func add(_ job: Job) { jobs.append(job) }
}

var outbox = Outbox()
outbox.add(Job(key: "9f2c", call: "PATCH /orders/88"))
outbox = Outbox()                       // app bị tắt rồi mở lại
print("còn \(outbox.jobs.count) việc")`, swift({ run: 'còn 1 việc' })`
struct Job: Codable { let key: String; let call: String }

struct Outbox {
    private(set) var jobs: [Job] = []
    private let file: URL

    init(file: URL) throws {
        self.file = file
        guard let data = try? Data(contentsOf: file) else { return }
        jobs = try JSONDecoder().decode([Job].self, from: data)
    }
    mutating func add(_ job: Job) throws {
        let all = jobs + [job]
        try JSONEncoder().encode(all).write(to: file, options: .atomic)
        jobs = all
    }
}

let file = FileManager.default.temporaryDirectory
    .appending(path: "outbox-\(UUID().uuidString).json")
var outbox = try Outbox(file: file)
try outbox.add(Job(key: "9f2c", call: "PATCH /orders/88"))
outbox = try Outbox(file: file)         // app bị tắt rồi mở lại
print("còn \(outbox.jobs.count) việc")`),
  ex('Một việc hỏng chặn cả hàng', [HARD, 2], `
Việc của đơn 88 bị server từ chối vĩnh viễn, và nó làm cả hàng kẹt lại. Bạn viết lại «drain» theo ba luật. Bị từ chối thì bỏ ra và báo. Lỗi tạm thì giữ lại, kèm mọi việc sau của **cùng đơn đó**. Việc của đơn khác vẫn đi tiếp.`,
    'Giữ một «Set» các đơn đang bị kẹt. Gặp việc của đơn trong đó thì cho nó ở lại, không gửi.', `
Đơn 89 đang lỗi tạm nên việc “gửi ảnh” của nó cũng phải đợi, dù bản thân việc này chưa hề được gửi. Nếu gửi ảnh trước khi server biết đơn đã giao, server có thể từ chối và ảnh đó mất.

Đơn 90 không liên quan gì nên đi bình thường. Nhờ vậy một đơn trục trặc không làm chậm cả ca làm việc.`, swift({ now: `còn chờ: ["88 sửa ghi chú", "89 đã giao", "89 gửi ảnh", "90 đã giao"]` })`
struct Job { let order: Int; let what: String }

func send(_ job: Job) -> Int { [88: 409, 89: 503][job.order] ?? 200 }

func drain(_ jobs: [Job]) -> [Job] {
    var jobs = jobs
    while let job = jobs.first {
        guard send(job) == 200 else { break }
        print("\(job.order) \(job.what): xong")
        jobs.removeFirst()
    }
    return jobs
}

let left = drain([Job(order: 88, what: "sửa ghi chú"),
                  Job(order: 89, what: "đã giao"),
                  Job(order: 89, what: "gửi ảnh"),
                  Job(order: 90, what: "đã giao")])
print("còn chờ:", left.map { "\($0.order) \($0.what)" })`, swift({ run: `88 sửa ghi chú: bỏ ra, báo người dùng
90 đã giao: xong
còn chờ: ["89 đã giao", "89 gửi ảnh"]` })`
struct Job { let order: Int; let what: String }

func send(_ job: Job) -> Int { [88: 409, 89: 503][job.order] ?? 200 }

func drain(_ jobs: [Job]) -> [Job] {
    var left: [Job] = [], stuck: Set<Int> = []
    for job in jobs {
        if stuck.contains(job.order) { left.append(job); continue }
        switch send(job) {
        case 200..<300:
            print("\(job.order) \(job.what): xong")
        case 429, 500...:
            stuck.insert(job.order)
            left.append(job)
        default:
            print("\(job.order) \(job.what): bỏ ra, báo người dùng")
        }
    }
    return left
}

let left = drain([Job(order: 88, what: "sửa ghi chú"),
                  Job(order: 89, what: "đã giao"),
                  Job(order: 89, what: "gửi ảnh"),
                  Job(order: 90, what: "đã giao")])
print("còn chờ:", left.map { "\($0.order) \($0.what)" })`)],
'dong-bo': [
  ex('Chọn đồng hồ cho năm việc', [EASY, 1], `
Mỗi việc dưới đây nên dùng giờ trong ngày, monotonic clock, hay số do server đánh?

- Đo xem màn hình mất bao lâu để hiện.
- Hiện “5 phút trước” cạnh một thông báo.
- Xếp thứ tự tin nhắn trong một cuộc trò chuyện.
- Biết access token còn dùng được không, khi server nói nó sống 15 phút.
- Tính một chuyến giao mất bao lâu để trả tiền công.`,
    'Hỏi xem con số đó để so giữa mấy máy, và nếu ai đó vặn lại giờ thì có hại không.', `
- **Đo màn hình** thì dùng monotonic clock. Đồng hồ bị chỉnh giữa chừng là ra số âm.
- **“5 phút trước”** thì dùng giờ trong ngày, nhưng nên tính từ độ lệch giữa giờ máy và giờ server lúc nhận phản hồi. Không thì máy sai giờ sẽ hiện “sau 3 phút nữa”.
- **Thứ tự tin nhắn** thì dùng số của server, vì nhiều máy cùng gửi.
- **Access token** thì đếm 15 phút bằng monotonic clock từ lúc nhận. Đằng nào cũng phải xử lý khi server trả 401, nên phép đếm này chỉ để đỡ một lượt gọi hỏng.
- **Tiền công** thì để server ghi giờ lúc nhận từng sự kiện. Con số dính tới tiền thì không lấy từ một chiếc đồng hồ mà người dùng vặn được.`),
  ex('Địa chỉ đã xoá vẫn sống trong app', [MID, 0], `
Khách xoá địa chỉ “Công ty”, nhưng app đồng bộ xong vẫn còn. Bạn sửa cả server lẫn app để dòng đã xoá được báo xuống.`,
    'Lúc xoá cũng phải ghi vào sổ. Khi trả lời, mã nào có trong sổ mà không còn trong bảng là mã đã xoá.', `
Sổ thay đổi chỉ cần ghi mã của dòng bị đụng tới. Lúc trả lời, server tra bảng để biết mã đó còn hay mất, nên dòng đổi năm lần cũng chỉ có một mục, và dòng đã xoá thì vào danh sách «deleted».

Bạn không cần nói với app vì sao dòng đó mất. Với app thì bị xoá, bị ẩn hay hết quyền xem đều xử lý như nhau.`, swift({ now: '["Công ty", "Nhà"]' })`
struct Server {
    private var rows: [Int: String] = [:]
    private var log: [Int] = []              // mã của dòng đã đổi

    mutating func save(_ id: Int, _ text: String) {
        rows[id] = text
        log.append(id)
    }
    mutating func delete(_ id: Int) { rows[id] = nil }

    func changes(since mark: Int) -> (changed: [Int: String], mark: Int) {
        let ids = Set(log.dropFirst(mark))
        return (rows.filter { ids.contains($0.key) }, log.count)
    }
}
struct App {
    private(set) var rows: [Int: String] = [:]
    private var mark = 0
    mutating func sync(_ server: Server) {
        let reply = server.changes(since: mark)
        rows.merge(reply.changed) { $1 }
        mark = reply.mark
    }
}

var server = Server(), app = App()
server.save(1, "Nhà"); server.save(2, "Công ty")
app.sync(server)
server.delete(2)
app.sync(server)
print(app.rows.values.sorted())`, swift({ run: '["Nhà"]' })`
struct Server {
    private var rows: [Int: String] = [:]
    private var log: [Int] = []              // mã của dòng đã đổi

    mutating func save(_ id: Int, _ text: String) {
        rows[id] = text
        log.append(id)
    }
    mutating func delete(_ id: Int) {
        rows[id] = nil
        log.append(id)
    }
    func changes(since mark: Int)
        -> (changed: [Int: String], deleted: Set<Int>, mark: Int) {
        let ids = Set(log.dropFirst(mark))
        return (rows.filter { ids.contains($0.key) },
                ids.subtracting(rows.keys), log.count)
    }
}
struct App {
    private(set) var rows: [Int: String] = [:]
    private var mark = 0
    mutating func sync(_ server: Server) {
        let reply = server.changes(since: mark)
        rows.merge(reply.changed) { $1 }
        for id in reply.deleted { rows[id] = nil }
        mark = reply.mark
    }
}

var server = Server(), app = App()
server.save(1, "Nhà"); server.save(2, "Công ty")
app.sync(server)
server.delete(2)
app.sync(server)
print(app.rows.values.sorted())`),
  ex('Mốc đồng bộ đã quá cũ', [HARD, 2], `
Server chỉ giữ sổ thay đổi từ dòng 100. Máy này nửa năm không mở, đang giữ mốc 40, và server trả về «nil». App hiện lờ đi nên dữ liệu cũ mãi. Bạn sửa «sync» để nó tải lại từ đầu mà không làm mất việc đang chờ gửi.`,
    'Khi mốc hết dùng được thì thay toàn bộ dữ liệu lấy từ server và nhận mốc mới. Hàng chờ là chuyện khác, đừng đụng tới.', `
«rows» được thay chứ không gộp. Nếu gộp thì những dòng đã bị xoá trong nửa năm qua sẽ ở lại, vì không còn ai nhắc tới chúng.

«waiting» giữ nguyên vì đó là dữ liệu mà server chưa có. Nút “xoá hết dữ liệu và đồng bộ lại” trong phần cài đặt cũng phải theo luật này, không thì khách mất việc mà không biết.`, swift({ now: '["Nhà cũ"], mốc 40, 1 việc chờ' })`
struct Server {
    let rows = [1: "Nhà mới", 3: "Trường học"], mark = 160
    func changes(since: Int) -> [Int: String]? {
        since < 100 ? nil : [:]          // nil: mốc quá cũ
    }
}
struct App {
    var rows = [1: "Nhà cũ"], mark = 40, waiting = ["thêm Phòng gym"]

    mutating func sync(_ server: Server) {
        guard let changed = server.changes(since: mark) else { return }
        rows.merge(changed) { $1 }
        mark = server.mark
    }
}

var app = App()
app.sync(Server())
print("\(app.rows.values.sorted()), mốc \(app.mark),",
      "\(app.waiting.count) việc chờ")`, swift({ run: '["Nhà mới", "Trường học"], mốc 160, 1 việc chờ' })`
struct Server {
    let rows = [1: "Nhà mới", 3: "Trường học"], mark = 160
    func changes(since: Int) -> [Int: String]? {
        since < 100 ? nil : [:]          // nil: mốc quá cũ
    }
}
struct App {
    var rows = [1: "Nhà cũ"], mark = 40, waiting = ["thêm Phòng gym"]

    mutating func sync(_ server: Server) {
        if let changed = server.changes(since: mark) {
            rows.merge(changed) { $1 }
        } else {
            rows = server.rows           // thay hẳn, không gộp
        }
        mark = server.mark
    }
}

var app = App()
app.sync(Server())
print("\(app.rows.values.sorted()), mốc \(app.mark),",
      "\(app.waiting.count) việc chờ")`)],
'xung-dot': [
  ex('Chỉ ghi ô đã đổi', [EASY, 0], `
Khách thêm ghi chú, quán đổi món, và lệnh của quán làm mất ghi chú. Bạn sửa hai lệnh «UPDATE» để không ai đè lên ai.`,
    'Quán chỉ đổi món, vậy lệnh của quán không cần nhắc tới cột «note».', `
Mỗi lệnh chỉ nói tới đúng cột mình đổi nên thứ tự trước sau không còn quan trọng. Đây là cách rẻ nhất để tránh xung đột, và nên là thói quen với mọi lời gọi «PATCH».

Nó không cứu được trường hợp cả hai cùng sửa một cột. Lúc đó bạn cần số phiên bản.`, pg({ now: 'món đã đổi, ghi chú bị mất' })`
CREATE TABLE orders (id int PRIMARY KEY, dish text, note text);
INSERT INTO orders VALUES (88, 'Phở tái', '');

-- khách lưu
UPDATE orders SET dish = 'Phở tái', note = 'ít hành' WHERE id = 88;
-- quán lưu, app của quán vẫn giữ ghi chú trống
UPDATE orders SET dish = 'Phở chín', note = '' WHERE id = 88;

SELECT dish, note FROM orders;`, pg({ run: 'Phở chín | ít hành' })`
CREATE TABLE orders (id int PRIMARY KEY, dish text, note text);
INSERT INTO orders VALUES (88, 'Phở tái', '');

-- khách lưu
UPDATE orders SET note = 'ít hành' WHERE id = 88;
-- quán lưu
UPDATE orders SET dish = 'Phở chín' WHERE id = 88;

SELECT dish, note FROM orders;`),
  ex('Gửi lại theo bản mới', [MID, 1], `
Đơn đang bận nên hai lần đầu đều có người khác sửa trước. App hiện bỏ cuộc ngay lần 412 đầu tiên. Bạn viết vòng lặp nhận bản mới rồi gửi lại, tối đa 5 lần.`,
    'Khi bị từ chối, server đưa luôn bản hiện tại. Lấy số phiên bản trong đó cho lần gửi kế tiếp.', `
Vòng lặp này an toàn vì mỗi lần gửi lại đều dựa trên bản mới nhất, và ghi chú thì không đụng tới việc của người khác. Nếu thay đổi của bạn phụ thuộc vào nội dung, như “cộng thêm một phần”, thì phải tính lại từ bản mới chứ đừng gửi lại con số cũ.

Giới hạn 5 lần là cần thiết. Đơn nào có quá nhiều người cùng sửa thì gửi lại mãi chỉ làm nó bận thêm.`, swift({ now: 'chưa lưu được' })`
struct Server {
    private(set) var note = "", version = 1
    private var busy = 2                 // hai lần đầu có người sửa trước

    mutating func save(_ text: String, ifMatch: Int) -> (ok: Bool, version: Int) {
        if busy > 0 { busy -= 1; version += 1 }
        guard ifMatch == version else { return (false, version) }
        note = text
        version += 1
        return (true, version)
    }
}

func save(_ text: String, on server: inout Server) -> String {
    let reply = server.save(text, ifMatch: 1)
    return reply.ok ? "đã lưu, bản \(reply.version)" : "chưa lưu được"
}

var server = Server()
print(save("ít hành", on: &server))`, swift({ run: 'lưu ở lần 3, bản 4' })`
struct Server {
    private(set) var note = "", version = 1
    private var busy = 2                 // hai lần đầu có người sửa trước

    mutating func save(_ text: String, ifMatch: Int) -> (ok: Bool, version: Int) {
        if busy > 0 { busy -= 1; version += 1 }
        guard ifMatch == version else { return (false, version) }
        note = text
        version += 1
        return (true, version)
    }
}

func save(_ text: String, on server: inout Server) -> String {
    var seen = 1
    for attempt in 1...5 {
        let reply = server.save(text, ifMatch: seen)
        if reply.ok { return "lưu ở lần \(attempt), bản \(reply.version)" }
        seen = reply.version             // nhận bản mới rồi gửi lại
    }
    return "chưa lưu được"
}

var server = Server()
print(save("ít hành", on: &server))`),
  ex('Ghi chú chung có ba loại nội dung', [HARD, 2], `
Bạn làm một ghi chú chung cho gia đình, dùng được cả khi mất mạng. Mỗi ghi chú có tiêu đề, một danh sách việc có ô đánh dấu, và một đoạn mô tả dài. Bạn chọn cách xử lý xung đột cho từng loại, và nói xem dữ liệu phải lưu thế nào để làm được vậy.`,
    'Đừng coi cả ghi chú là một khối. Hỏi từng phần xem hai người cùng sửa thì điều gì xảy ra trong đời thật.', `
Một cách chọn:

- **Tiêu đề** thì ghi sau thắng, theo số thứ tự của server. Tiêu đề ngắn và ít sửa, có mất thì gõ lại vài giây.
- **Danh sách việc** thì gộp theo từng dòng. Mỗi dòng có mã riêng do máy sinh ra, nên hai người cùng thêm việc thì cả hai cùng còn. Chữ và ô đánh dấu là hai trường riêng, để người này sửa chữ còn người kia đánh dấu vẫn không đụng nhau. Xoá thì để lại dấu đã xoá.
- **Đoạn mô tả** thì dùng thư viện CRDT nếu nhiều người hay cùng viết. Nếu hiếm khi, có thể giữ cả hai bản và cho người dùng ghép lại.

Phần quan trọng nhất là **mã riêng cho từng dòng**. Lưu danh sách thành một chuỗi hay một mảng không có mã thì mọi lần sửa đều là sửa cả danh sách, và không còn cách nào gộp cho đúng.`)]
});
