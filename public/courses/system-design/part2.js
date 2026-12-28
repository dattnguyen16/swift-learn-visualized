part('API cho app chạy trên mạng chập chờn',
{
  id: 'goi-api', name: 'Một màn hình nên gọi API mấy lần', sum: 'Gom lời gọi cho từng màn hình, đặt tên API cho dễ đoán, và chọn giữa REST, GraphQL với gRPC.',
  goals: ['Đếm được số lượt đi về của một màn hình và gom lại còn một hai lượt', 'Viết được danh sách API cho một tính năng theo lối REST', 'Chọn được giữa REST, GraphQL và gRPC cho hoàn cảnh của nhóm mình'],
  mine: 'Mở màn hình chính của app bạn cùng với Network trong Instruments, hoặc Network Inspector của Android Studio. Đếm xem có bao nhiêu lời gọi xong thì khách mới thấy nội dung, và lời gọi nào phải đợi lời gọi khác về rồi mới gửi được.',
  steps: [
    { t: 'Màn hình đợi nhiều lời gọi thì chậm trên mạng thật', s: 'Gọi nhiều thì chậm', g: 'v', src: ['az-chatty', 'tinh'], new: { 'N+1': 'Lấy một danh sách rồi lại gọi thêm một lần cho từng dòng, nên 20 dòng thành 21 lời gọi.' }, d: [`
Màn hình chi tiết đơn cần thông tin đơn, tên quán, tên shipper và vị trí của shipper. Backend đã có sẵn bốn API cho bốn loại dữ liệu ấy, nên cách làm nhanh nhất là để app gọi cả bốn. Ngồi ở văn phòng dùng Wi-Fi thì màn hình mở rất êm.

Ra ngoài đường mới thấy chậm. App phải lấy đơn về trước thì mới biết hỏi quán nào và shipper nào, rồi phải có shipper mới hỏi được vị trí. Ba lượt đi về nối đuôi nhau như vậy, mỗi lượt 100 ms, là đã mất ${calc('3 * 100', '300')} ms trước khi vẽ được gì. Chương 4 cũng cho thấy càng đợi nhiều API thì càng dễ dính một lần chậm.

Màn hình danh sách còn tốn hơn. App lấy về 20 đơn, thấy mỗi đơn chỉ có mã quán, thế là gọi thêm 20 lần để hỏi tên. Lỗi này hay gặp tới mức có tên riêng là **N+1**, tức một lần lấy danh sách cộng với N lần cho N dòng. Ở máy bạn chỉ có 3 đơn để thử nên không ai nhận ra, tới tay khách có 50 đơn thì danh sách hiện ra từng dòng một.

~ Bạn ra bưu cục hỏi giá cước, về nhà cân lại gói hàng, quay lại hỏi giờ gửi, rồi về nhà lần nữa lấy căn cước. Việc nào ở quầy cũng chỉ mất nửa phút, vậy mà hết cả buổi sáng vì đi đường.`],
      v: ['timeline', { title: 'Mở màn hình chi tiết đơn', unit: 'ms', tick: 100, keys: { run: 'Đi về qua mạng', wait: 'Chưa gửi được', other: 'Server gom' }, modes: [
        { name: 'Gọi lần lượt', lanes: [{ n: 'Đơn', segs: [[0, 100, 'đơn', 'run']] }, { n: 'Quán', segs: [[0, 100, '', 'wait'], [100, 100, 'quán', 'run']] }, { n: 'Shipper', segs: [[0, 200, '', 'wait'], [200, 100, 'shipper', 'run']] }, { n: 'Vị trí', segs: [[0, 300, '', 'wait'], [300, 100, 'vị trí', 'run']] }], note: 'Bốn lượt nối đuôi nhau, khách chờ **400 ms**. Đây là số minh hoạ với mỗi lượt đi về 100 ms.' },
        { name: 'Gọi cùng lúc', lanes: [{ n: 'Đơn', segs: [[0, 100, 'đơn', 'run']] }, { n: 'Quán', segs: [[0, 100, '', 'wait'], [100, 100, 'quán', 'run']] }, { n: 'Shipper', segs: [[0, 100, '', 'wait'], [100, 100, 'shipper', 'run']] }, { n: 'Vị trí', segs: [[0, 200, '', 'wait'], [200, 100, 'vị trí', 'run']] }], note: 'Quán và shipper gửi cùng lúc được, nhưng vẫn phải đợi có đơn trước. Còn **300 ms**, và không giảm thêm được nữa.' },
        { name: 'Một lời gọi', lanes: [{ n: 'Đơn', segs: [[0, 104, 'đủ bốn', 'run']] }, { n: 'Quán', segs: [] }, { n: 'Shipper', segs: [] }, { n: 'Vị trí', segs: [] }], note: 'Server tự hỏi bốn nơi rồi trả về một lần. Khách chờ khoảng **104 ms**, vì các máy ở gần nhau nên phần gom chỉ tốn vài ms.' }] }] },
    { t: 'Đặt tên API theo danh từ, động từ thì để cho HTTP', s: 'Đặt tên kiểu REST', g: 'm', src: ['ms-api', 'rfc-http', 'chay'], new: { REST: 'Lối đặt API mà địa chỉ là tên dữ liệu, còn việc cần làm thì nói bằng phương thức HTTP.' }, d: [`
Trước khi gom lời gọi, bạn cần cách đặt tên để cả nhóm đọc là hiểu. Lối phổ biến nhất cho app là **REST**. Địa chỉ nói tới một dữ liệu, chẳng hạn các đơn hàng hay một đơn cụ thể, còn phương thức HTTP nói bạn muốn làm gì với nó.

${grid('Việc cần làm|Lời gọi|Nhận về', [
  ['Xem các quán', '«GET /shops»', 'Danh sách, và cách lấy trang sau'],
  ['Xem một quán', '«GET /shops/1»', 'Một quán'],
  ['Đặt đơn', '«POST /orders»', 'Mã 201 và địa chỉ của đơn mới'],
  ['Sửa ghi chú của đơn', '«PATCH /orders/88»', 'Đơn sau khi sửa'],
  ['Huỷ đơn', '«POST /orders/88/cancel»', 'Đơn với trạng thái đã huỷ']], 'Năm việc của khách, lời gọi API tương ứng và kết quả nhận về')}

Bạn thử một vòng tạo, sửa rồi đọc lại:`, http({ title: 'Một đơn, ba lời gọi', run: `{"id": 88, "shop": 1, "dish": "Phở tái", "status": "moi", "version": 1}
{"id": 88, "shop": 1, "dish": "Phở tái", "status": "moi", "version": 2, "note": "ít hành"}
{"id": 88, "shop": 1, "dish": "Phở tái", "status": "moi", "version": 2, "note": "ít hành"}` })`
order='{"shop": 1, "dish": "Phở tái"}'
curl localhost:8080/orders -d "$order"

curl -X PATCH localhost:8080/orders/88 \
  -d '{"note": "ít hành"}'

curl localhost:8080/orders/88`, `
Người mới vào nhóm nhìn ba lệnh này là đoán được cách xoá đơn hay cách xem mọi đơn, mà không cần hỏi ai. Đó là cái lợi lớn nhất của REST.

Có việc khó gọi bằng danh từ, như huỷ đơn, vì nó kéo theo báo cho quán và hoàn tiền. Khi đó thêm một động từ ở cuối như «/orders/88/cancel» là cách nhiều nơi chấp nhận, miễn cả nhóm làm giống nhau.

! Đừng để «GET» làm thay đổi dữ liệu. Trình duyệt, phần tải sẵn và nhiều máy ở giữa đường được phép gọi lại «GET» bất cứ lúc nào, nên một địa chỉ như «GET /orders/88/delete» có thể tự xoá đơn mà không ai bấm gì.`],
      v: ['sorter', { title: 'Đặt tên vậy ổn chưa?', ask: 'Bạn có nhận lời gọi này vào API không?', yes: 'Nhận', no: 'Sửa lại', items: [
        { txt: '«GET /getAllOrders»', yes: false, why: 'Động từ đã nằm ở «GET» rồi. Chỉ cần «GET /orders».' },
        { txt: '«GET /shops/1/menu»', yes: true, why: 'Đọc là hiểu ngay, đây là menu của quán số 1.' },
        { txt: '«GET /orders/88/accept» để quán nhận đơn.', yes: false, why: 'Nhận đơn làm thay đổi dữ liệu, mà «GET» có thể bị gọi lại tự động. Phải dùng «POST» hoặc «PATCH».' },
        { txt: '«PATCH /orders/88» kèm phần thân chỉ có trường cần sửa.', yes: true, why: '«PATCH» gửi đúng phần thay đổi, nên không vô tình đè lên những trường khác.' },
        { txt: '«POST /orders» để đặt đơn mới, trả về mã 201.', yes: true, why: 'Thêm một phần tử vào danh sách đơn. Mã 201 cho biết đã tạo, và địa chỉ của đơn nằm ở header «Location».' }] }] },
    { t: 'Để server gom sẵn dữ liệu cho màn hình', s: 'Server gom giúp', g: 'm', src: ['az-bff', 'az-chatty', 'hi-numbers', 'tinh'], new: { 'backend for frontend, BFF': 'Server nhỏ làm riêng cho một app, lo gom và cắt gọn dữ liệu đúng như màn hình của app đó cần.' }, d: [`
Bốn lời gọi mà đi qua sóng di động thì tốn mấy trăm ms. Cũng bốn lời gọi ấy mà để server gọi thì mỗi lần chưa tới 1 ms, vì các máy nằm cùng một trung tâm dữ liệu. Vậy nên cách chữa là thêm một địa chỉ trả đủ dữ liệu cho cả màn hình, như «GET /screens/order/88», rồi để server chạy đi gom.

Khi công ty có app cho khách, app cho quán và trang web, mỗi bên lại cần một kiểu gom. Nhồi hết vào một server thì nhóm này sửa làm hỏng nhóm kia. Nhiều nơi tách cho mỗi app một server nhỏ, và gọi nó là **backend for frontend**, viết tắt là BFF. Người viết app thường cũng là người viết luôn server đó.

Cách này có được có mất:

- Khách chờ ít hơn, tốn ít dữ liệu hơn, và bạn đổi cách gom mà không cần phát hành app mới.
- Đổi lại, bạn có thêm một server phải trông coi, và địa chỉ ấy chỉ hợp với đúng một màn hình.

@ Có lúc phần vị trí hỏng trong khi đơn và quán vẫn ổn. Server gom nên trả về những gì đã có và ghi rõ phần nào đang thiếu, để khách vẫn xem được đơn. Nếu một phần hỏng mà trả lỗi cho cả màn hình thì gom lại còn tệ hơn để rời.`],
      v: seq('Ai là người đi gom dữ liệu?', 'app gate=Server_gom api=Các_server', {
        'App tự gọi': [['0>2 ask đơn 88', 'App hỏi đơn, qua sóng di động.', [['Lượt qua sóng', '1'], ['Đã chờ', '100 ms']]], ['2>0 ans đơn, mã quán', 'Có đơn rồi mới biết hỏi quán nào và shipper nào.', [['Lượt qua sóng', '1'], ['Đã chờ', '100 ms']]], ['0>2 ask quán, shipper', 'App hỏi tiếp hai thông tin cùng lúc.', [['Lượt qua sóng', '2'], ['Đã chờ', '200 ms']]], ['2>0 ans tên quán, shipper', 'Có shipper rồi mới hỏi được vị trí.', [['Lượt qua sóng', '2'], ['Đã chờ', '200 ms']]], ['0>2 ask vị trí', 'Lượt thứ ba.', [['Lượt qua sóng', '3', 1], ['Đã chờ', '300 ms', 1]]]],
        'Server gom': [['0>1 ask màn hình đơn 88', 'App chỉ hỏi một câu.', [['Lượt qua sóng', '1'], ['Đã chờ', '50 ms']]], ['1>2 ask đơn, quán, shipper, vị trí', 'Server gom hỏi các nơi. Các máy ở cạnh nhau nên mỗi lần chưa tới 1 ms.', [['Lượt qua sóng', '1'], ['Đã chờ', '52 ms']]], ['2>1 data đủ bốn phần', 'Nó nhặt đúng những trường mà màn hình cần.', [['Lượt qua sóng', '1'], ['Đã chờ', '54 ms']]], ['1>0 ans đủ cho màn hình', 'App nhận một lần là vẽ được ngay.', [['Lượt qua sóng', '1', 1], ['Đã chờ', '104 ms', 1]]]],
        'Một phần hỏng': [['0>1 ask màn hình đơn 88', 'App vẫn hỏi một câu như cũ.', [['Có trong tay', 'chưa có gì']]], ['1>2 ask đơn, quán, shipper, vị trí', 'Lần này nơi giữ vị trí không trả lời.', [['Có trong tay', 'chưa có gì']]], ['2>1 data đơn, quán, shipper', 'Server gom đợi vị trí một chút rồi thôi, không bắt khách chờ thêm.', [['Có trong tay', 'ba phần']]], ['1>0 ans ba phần, thiếu vị trí', 'Khách xem được đơn. Ở phần bản đồ, app hiện “chưa có vị trí” và tự hỏi lại sau.', [['Có trong tay', 'ba phần', 1]]]] }) },
    { t: 'REST, GraphQL và gRPC khác nhau ở đâu', s: 'Ba kiểu API', g: 'c', src: ['ms-graphql', 'ms-grpc', 'ms-api', 'chay'], new: { GraphQL: 'Kiểu API mà app gửi lên một câu hỏi liệt kê đúng những trường mình cần.', gRPC: 'Kiểu API mà hai bên dùng chung một tệp mô tả, máy sinh ra code cho cả hai và dữ liệu đi ở dạng nhị phân.' }, d: [`
Bạn sẽ nghe ba cái tên này trong mọi buổi bàn về API. Chúng khác nhau trước hết ở chỗ **ai quyết định dữ liệu trả về gồm những gì**.

- **REST** để server quyết. App hỏi một quán thì nhận về cả quán, kể cả những trường mà màn hình không dùng tới.
- **GraphQL** để app quyết. App gửi lên một câu hỏi liệt kê từng trường, và nhận về đúng những trường đó, lấy từ nhiều loại dữ liệu trong một lần.
- **gRPC** để hai bên quyết trước. Cả nhóm viết chung một tệp mô tả, rồi máy sinh ra code gọi cho app và code nhận cho server.

gRPC còn khác ở cách viết dữ liệu xuống dây. JSON là chữ, lần nào cũng viết lại tên trường. gRPC gửi số nhị phân, và thay tên trường bằng số thứ tự đã ghi trong tệp mô tả. Bạn thử viết vị trí của một shipper theo cả hai cách:`, swift({ title: 'Cùng một vị trí, hai cách viết', run: `JSON: 63 byte
Nhị phân: 19 byte` })`
struct Packet {
    var bytes: [UInt8] = []
    mutating func number(_ value: UInt64) {     // số nhỏ tốn ít byte
        var v = value
        while v > 127 {
            bytes.append(UInt8(v & 127) | 128)
            v >>= 7
        }
        bytes.append(UInt8(v))
    }
    mutating func int(_ field: UInt64, _ v: UInt64) {
        number(field << 3)                      // chỉ ghi số thứ tự
        number(v)
    }
    mutating func decimal(_ field: UInt64, _ v: Float) {
        number(field << 3 | 5)
        let bits = v.bitPattern
        for i in 0..<4 { bytes.append(UInt8(bits >> (i * 8) & 255)) }
    }
}

let json = """
{"shipper":4242,"lat":21.0285,"lng":105.8542,"time":1767225600}
"""
var packet = Packet()
packet.int(1, 4242)
packet.decimal(2, 21.0285)
packet.decimal(3, 105.8542)
packet.int(4, 1_767_225_600)

print("JSON:", json.utf8.count, "byte")
print("Nhị phân:", packet.bytes.count, "byte")`, `
Mỗi lần gửi bớt được hai phần ba, mà vị trí thì cứ 4 giây lại gửi một lần. Với một đơn hàng toàn chữ thì phần bớt được ít hơn nhiều, vì tên món dài bao nhiêu vẫn phải gửi bấy nhiêu.

Bù lại, bạn không mở gói nhị phân ra đọc bằng mắt được, trình duyệt thì không gọi thẳng gRPC được, còn «curl» cũng không giúp gì khi tìm lỗi.`],
      v: ['tabs', { title: 'Ba kiểu API', tabs: [
        { name: 'REST', s: { 'ai chọn trường': 'server', 'trên dây': 'chữ JSON', 'địa chỉ': 'nhiều' }, n: 'Dễ thử bằng trình duyệt và «curl», và câu trả lời của «GET» có thể được giữ lại để dùng lần sau. Bù lại, màn hình hay nhận thừa hoặc thiếu dữ liệu.' },
        { name: 'GraphQL', s: { 'ai chọn trường': 'app', 'trên dây': 'chữ JSON', 'địa chỉ': 'chỉ một' }, n: 'Màn hình nào cần trường nào thì hỏi đúng trường đó. Server phải làm nhiều hơn, và khó giữ lại câu trả lời để dùng chung.' },
        { name: 'gRPC', s: { 'ai chọn trường': 'hai bên', 'trên dây': 'nhị phân', 'địa chỉ': 'theo hàm' }, n: 'Gói nhỏ, code được sinh sẵn, gửi liên tục theo cả hai chiều được. Khó soi bằng mắt và trình duyệt không gọi thẳng được.' }] }] },
    { t: 'Chọn kiểu API cho nhóm của bạn', s: 'Chọn kiểu API', g: 'm', src: ['ms-grpc', 'ms-graphql', 'az-bff', 'msd'], d: [`
Bạn không phải chọn một kiểu cho cả đời. Nhiều app dùng REST cho hầu hết màn hình, và chỉ dùng gRPC cho đúng một luồng cần gửi liên tục. Bảng này trả lời câu “hoàn cảnh của mình hợp với kiểu nào”:

${grid('Hoàn cảnh|Nên dùng|Phải chịu', [
  ['Một app, một nhóm lo cả hai đầu', 'REST, thêm địa chỉ gom cho màn hình nặng', 'Mỗi màn hình mới có khi phải sửa server'],
  ['Nhiều app đọc chung dữ liệu, mỗi bên cần một kiểu', 'GraphQL, hoặc mỗi app một server gom', 'Thêm một lớp phải có người trông'],
  ['Gửi liên tục gói nhỏ, hoặc server gọi server', 'gRPC', 'Khó tìm lỗi bằng mắt, web phải có lớp chuyển đổi'],
  ['Mở API cho công ty khác dùng', 'REST', 'Trả thừa một ít để phục vụ được nhiều bên']], 'Hoàn cảnh của nhóm, kiểu API nên dùng và điều phải chịu')}

Khi trình bày, bạn nói hoàn cảnh trước rồi mới nói tên. “Em dùng REST vì chỉ có một app và năm màn hình, màn hình đơn hàng thì em gom lại thành một lời gọi” là câu trả lời đủ ý. Còn “em dùng GraphQL vì nó hiện đại” thì chưa nói được gì.

# Nếu app chỉ có vài màn hình và cùng một nhóm viết cả app lẫn server, bạn chưa cần GraphQL, cũng chưa cần tách server gom. Thêm một địa chỉ trả đúng dữ liệu cho màn hình nặng nhất là xong. Bạn chỉ nên đổi khi có từ hai app trở lên kéo API về hai hướng khác nhau.`],
      v: ['decide', { title: 'Nhóm mình hợp với kiểu nào?', nodes: {
        start: { q: 'Có từ hai app trở lên đọc chung dữ liệu, mà mỗi app cần một kiểu khác nhau?', y: 'nhom', n: 'luong' },
        nhom: { q: 'Có đủ người để nuôi một server GraphQL lâu dài không?', y: 'gql', n: 'bff' },
        gql: { r: 'GraphQL', d: 'Mỗi app hỏi đúng phần mình cần. Nhớ giới hạn độ phức tạp của câu hỏi, để không ai gửi một câu làm server đứng hình.' },
        bff: { r: 'REST, thêm một server gom cho mỗi app', d: 'Dễ làm hơn, và mỗi nhóm tự lo server gom của mình.' },
        luong: { q: 'Có luồng nào gửi liên tục những gói rất nhỏ, như vị trí shipper 4 giây một lần?', y: 'grpc', n: 'rest' },
        grpc: { r: 'gRPC cho luồng đó, REST cho phần còn lại', d: 'Không ai bắt bạn dùng một kiểu cho tất cả. Màn hình bình thường vẫn dùng REST cho dễ thử.' },
        rest: { r: 'REST', d: 'Kèm một địa chỉ gom cho màn hình nặng nhất. Phần lớn app dừng ở đây và chạy tốt nhiều năm.' } } }] }
  ],
  quiz: [
    { q: 'Mở danh sách 30 đơn, công cụ xem mạng đếm được 31 lời gọi, trong đó 30 lời gọi là hỏi tên quán. Sửa thế nào là hợp lý nhất?', a: ['Để API danh sách trả luôn tên quán', 'Cho 30 lời gọi chạy cùng một lúc', 'Tăng thời gian chờ của từng lời gọi'], c: 0, g: 0, at: 1, w: 'Đây là lỗi N+1. Cho chạy cùng lúc thì đỡ chờ, nhưng server vẫn phải nhận 31 request cho mỗi lần mở, và chỉ cần một cái chậm là danh sách còn thiếu tên.' },
    { q: 'Server gom của màn hình đơn hàng hỏi bốn nơi, và nơi giữ vị trí shipper đang chết. Nó nên trả về gì?', a: ['Mã 500, để app cho khách bấm thử lại', 'Đơn hàng, kèm ghi chú là đang thiếu vị trí', 'Vị trí của hôm qua, coi như là mới'], c: 1, g: 0, at: 3, w: 'Khách mở màn hình chủ yếu để xem đơn. Trả lỗi cho cả màn hình là lấy mất phần vẫn đang chạy tốt, còn đưa vị trí cũ mà không nói thì khách bị đánh lừa.' },
    { q: 'Nhóm ba người, một app, sáu màn hình. Có bạn đề nghị chuyển hết sang GraphQL vì hai API đang trả thừa vài trường. Bạn khuyên gì?', a: ['Chuyển luôn, làm sớm thì đỡ phải làm lại', 'Chuyển sang gRPC, vì nó gửi ít byte nhất', 'Cứ giữ REST, sửa lại hai API trả thừa đó'], c: 2, g: 2, at: 5, w: 'GraphQL đáng giá khi nhiều app kéo API về nhiều hướng. Ở đây chỉ có một app, nên sửa hai API mất một buổi, còn chuyển cả hệ thống thì mất nhiều tuần và thêm một server phải trông.' },
    { q: 'App của shipper cần xem các đơn đang chờ người giao, nhận một đơn, và báo đã giao xong. Bạn viết ra các lời gọi API kèm phương thức HTTP, và nói mỗi lời gọi trả về gì.', g: 1, at: 2, own: 'Một cách làm: «GET /orders?status=cho-giao» trả về danh sách đơn ở gần và cách lấy trang sau. «POST /orders/88/claim» để nhận đơn, trả về đơn nếu nhận được, hoặc mã 409 nếu người khác đã nhận trước. «PATCH /orders/88» với trạng thái đã giao, trả về đơn sau khi sửa. Dùng địa chỉ khác cũng được, miễn là lời gọi làm thay đổi dữ liệu thì không dùng «GET», và bạn nói được chuyện gì xảy ra khi có người nhận trước.' },
    { q: 'Bạn vừa thêm một server gom vào giữa app và các server cũ. Theo cách soát bản vẽ đã học thì phải hỏi thêm câu nào?', old: 've-so-do', at: 5, a: ['Server gom chết thì khách thấy gì', 'Server gom viết bằng ngôn ngữ gì', 'Server gom thuê của hãng nào'], c: 0, w: 'Khối nào thêm vào cũng là một khối có thể hỏng. Server gom đứng trước mọi màn hình, nên nó chết là cả app dừng, và phải có ít nhất hai máy.' }
  ]
},
{
  id: 'dat-mot-don', name: 'Bấm hai lần mà chỉ tạo một đơn', sum: 'App đánh số cho từng đơn từ trước khi gửi, để server nhận ra lần gửi lại và không tạo thêm đơn.',
  goals: ['Nhận ra lời gọi nào gửi trùng thì gây hại, và đổi nó thành lời gọi gửi trùng không sao', 'Gắn idempotency key đúng lúc trong app, để tự gửi lại mà không sợ trùng', 'Giải thích được vì sao server phải ghi khoá và đơn trong cùng một transaction'],
  mine: 'Tìm trong app của bạn một nút bấm làm thay đổi dữ liệu. Bật Network Link Conditioner (hoặc chỉnh mạng chậm trong máy ảo Android), bấm nút rồi tắt mạng đúng lúc đang chờ, sau đó bật mạng lại và bấm lần nữa. Xem server có mấy bản ghi.',
  steps: [
    { t: 'Gửi lại một đơn thì thành hai đơn', s: 'Gửi lại thành hai', g: 'v', src: ['stripe-idem', 'bl-idem', 'chay', 'tinh'], d: [`
Chương 1 để lại một chuyện dang dở. App báo hết giờ, không ai biết đơn đã có hay chưa, và việc tự nhiên nhất là gửi lại. Bạn thử gửi lại một đơn, rồi thử xoá một đơn hai lần:`, http({ title: 'Gửi trùng hai loại lệnh', run: `{"id": 88, "shop": 1, "dish": "Phở tái", "status": "moi", "version": 1}
{"id": 89, "shop": 1, "dish": "Phở tái", "status": "moi", "version": 1}
204
204
{"orders": [{"id": 89, "shop": 1, "dish": "Phở tái", "status": "moi", "version": 1}]}` })`
order='{"shop": 1, "dish": "Phở tái"}'
curl localhost:8080/orders -d "$order"
curl localhost:8080/orders -d "$order"

xoa='-o /dev/null -w %{http_code}\n -X DELETE'
curl $xoa localhost:8080/orders/88
curl $xoa localhost:8080/orders/88
curl localhost:8080/orders`, `
Đặt đơn hai lần thì có hai đơn, 88 và 89. Còn xoá đơn 88 hai lần thì vẫn chỉ mất đúng đơn 88, lần thứ hai không gây thêm chuyện gì.

Nhiều người chữa bằng cách khoá nút bấm sau lần bấm đầu tiên. Bạn vẫn nên làm vậy vì nó chặn được ngón tay bấm vội. Thế nhưng nó không chặn được những lần gửi lại khác:

- App tự gửi lại khi hết giờ, mà không có ngón tay nào bấm cả.
- Khách tắt hẳn app rồi mở lại, giỏ hàng còn nguyên, và khách bấm đặt lần nữa.
- Khách mở máy tính bảng lên đặt lại, vì điện thoại báo là thất bại.

Nghe thì hiếm, nhưng cứ cho là 1.000 lần đặt mới có một lần mất câu trả lời. Với 500.000 đơn mỗi ngày, vậy là **${calc('500000 / 1000', '500')} khách mỗi ngày** đứng trước màn hình báo lỗi, và ai gửi lại cũng có thể nhận hai tô phở.

! Cũng đừng để server chặn những đơn có nội dung giống hệt nhau. Hai tô phở giống nhau gửi cách nhau mười giây có thể là một lần gửi lại, mà cũng có thể là khách thật sự muốn ăn hai tô. Nhìn vào nội dung thì không phân biệt được.`],
      v: seq('Một lần đặt, hai tô phở', 'app api db', {
        'Bấm vội hai lần': [['0>1 ask đặt đơn', 'Lần bấm thứ nhất.', [['Đơn trong database', 'chưa có']]], ['0>1 ask đặt đơn', 'Màn hình chưa kịp đổi nên khách bấm thêm cái nữa.', [['Đơn trong database', 'chưa có']]], ['1>2 data ghi đơn 88', 'Server làm yêu cầu thứ nhất.', [['Đơn trong database', '88']]], ['1>2 bad ghi đơn 89', 'Rồi làm luôn yêu cầu thứ hai, vì với nó đây là hai đơn khác nhau.', [['Đơn trong database', '88 và 89', 1]]]],
        'App tự gửi lại': [['0>1 ask đặt đơn', 'App gửi đơn đi.', [['Đơn trong database', 'chưa có']]], ['1>2 data ghi đơn 88', 'Server ghi xong.', [['Đơn trong database', '88']]], ['1x0 ans đơn 88', 'Phản hồi rớt trên đường về, nên app chỉ thấy hết giờ.', [['Đơn trong database', '88']]], ['0>1 ask đặt đơn', 'App tử tế nên tự gửi lại giúp khách.', [['Đơn trong database', '88']]], ['1>2 bad ghi đơn 89', 'Khách bấm đúng một lần mà vẫn có hai đơn.', [['Đơn trong database', '88 và 89', 1]]]] }) },
    { t: 'Có những lời gọi gửi trùng cũng không sao', s: 'Gửi trùng không sao', g: 'k', src: ['rfc-http', 'aip-compat', 'stripe-idem'], new: { idempotent: 'Làm một lần hay làm nhiều lần thì kết quả trên server vẫn như nhau.', RFC: 'Văn bản mô tả một chuẩn của Internet, mỗi văn bản có một số.' }, d: [`
Lời gọi mà làm một lần hay mười lần thì server vẫn ra cùng một kết quả được gọi là **idempotent**. Xoá đơn 88 là idempotent, còn tạo đơn mới thì không.

Chuẩn HTTP, nằm trong văn bản RFC 9110, quy ước sẵn điều này cho từng phương thức. «GET», «PUT» và «DELETE» là idempotent, nên app và cả hệ điều hành được phép tự gửi lại khi mạng đứt. «POST» với «PATCH» thì không có quy ước đó, và chuẩn dặn đừng tự gửi lại nếu bạn không chắc là an toàn.

Quy ước chỉ có tác dụng khi server làm đúng theo nó. Nhiều lúc bạn chỉ cần đổi cách hỏi là một lời gọi nguy hiểm trở nên vô hại, bằng cách **nói trạng thái mình muốn có, thay vì nói việc cần làm thêm**:

${grid('Gửi trùng là hỏng|Gửi trùng vẫn đúng', [
  ['Đảo trạng thái yêu thích', 'Đặt yêu thích thành có'],
  ['Cộng thêm 1 tô', 'Đặt số lượng thành 2'],
  ['Chuyển sang bước tiếp theo', 'Chuyển đơn sang “đang giao”'],
  ['Thêm địa chỉ mới', 'Ghi địa chỉ vào đúng mã do app sinh ra']], 'Bốn cách hỏi dễ hỏng khi gửi trùng, và cách hỏi thay thế')}

! Idempotent nói về kết quả **trên server**, không nói về phản hồi. Xoá đơn lần đầu có nơi trả 204, lần hai trả 404. Đơn vẫn mất đúng một lần, nên app cứ coi 404 lúc đang xoá là đã xong, đừng báo lỗi cho khách.`],
      v: ['sorter', { title: 'Gửi trùng thì sao?', ask: 'Lỡ gửi hai lần thì kết quả trên server có như gửi một lần không?', yes: 'Vẫn như vậy', no: 'Bị lệch', items: [
        { txt: 'Đánh dấu thông báo số 12 là đã đọc.', yes: true, why: 'Đã đọc rồi mà đánh dấu lần nữa thì vẫn là đã đọc.' },
        { txt: 'Nạp thêm 50.000 đồng vào ví.', yes: false, why: 'Gửi hai lần là cộng 100.000 đồng. Lời gọi này cần khoá ở bước sau.' },
        { txt: 'Bấm nút tim, server đảo từ chưa thích sang thích.', yes: false, why: 'Lần thứ hai đảo ngược trở lại thành chưa thích. Hãy gửi hẳn trạng thái “thích”.' },
        { txt: 'Đổi địa chỉ nhận của đơn 88 thành “12 Hàng Bạc”.', yes: true, why: 'Ghi cùng một địa chỉ hai lần thì vẫn là địa chỉ đó.' },
        { txt: 'Gửi một tin nhắn “Em tới chưa?” cho shipper.', yes: false, why: 'Shipper thấy hai tin giống hệt nhau. Chat cũng cần khoá cho từng tin, và chương 46 sẽ dùng lại ý này.' }] }] },
    { t: 'App tự đánh số cho mỗi đơn trước khi gửi', s: 'Idempotency key', g: 'm', src: ['dr-idem', 'stripe-idem', 'bl-idem', 'chay'], new: { 'idempotency key': 'Mã do app sinh ra cho một việc, gửi kèm mọi lần thử, để server biết đó vẫn là một việc.', IETF: 'Tổ chức viết ra các chuẩn của Internet.' }, d: [`
Với những việc như đặt đơn hay trả tiền, bạn không né được bằng cách đổi câu hỏi. Lúc này app cần cho server biết “đây vẫn là đơn lúc nãy”.

~ Ở bưu cục, tờ phiếu gửi có in sẵn một số. Bạn điền phiếu, đưa cho nhân viên thì điện vụt tắt, không rõ họ đã nhập máy chưa. Bạn đưa lại **đúng tờ phiếu ấy**. Họ gõ số phiếu, thấy đã có, và chỉ in lại biên nhận cho bạn.

Số in trên phiếu chính là **idempotency key**. App sinh ra một mã ngẫu nhiên cho mỗi đơn rồi gửi kèm trong header, và mọi lần thử lại của đơn đó đều dùng đúng mã ấy:`, http({ title: 'Cùng một khoá, gửi hai lần', run: `curl báo lỗi 52
HTTP/1.1 201 Created
Content-Type: application/json
Location: /orders/88
Idempotent-Replayed: true
Content-Length: 75

{"id": 88, "shop": 1, "dish": "Phở tái", "status": "moi", "version": 1}
{"orders": [{"id": 88, "shop": 1, "dish": "Phở tái", "status": "moi", "version": 1}]}` })`
order='{"shop": 1, "dish": "Phở tái"}'
key='Idempotency-Key: 9f2c'

curl 'localhost:8080/orders?hong=sau' -H "$key" -d "$order"
echo "curl báo lỗi $?"

curl -i localhost:8080/orders -H "$key" -d "$order"
curl localhost:8080/orders`, `
Lần đầu đứt mạng sau khi đơn đã được tạo. Lần thứ hai mang cùng khoá, nên server lấy lại kết quả cũ mà trả, và danh sách vẫn chỉ có một đơn. Header «Idempotent-Replayed» cho biết đây là câu trả lời được phát lại.

Phản hồi của lần gửi lại phải **giống như lần đầu**, tức là 201 kèm đơn 88. Nếu server trả lỗi “đơn đã tồn tại” thì app lại phải viết thêm một nhánh riêng, và nhiều nhóm sẽ quên nhánh đó.

Tên header «Idempotency-Key» hiện mới nằm trong bản nháp của IETF, tổ chức viết chuẩn cho Internet, nhưng nhiều dịch vụ thanh toán đã dùng từ lâu. Bạn đặt tên khác cũng được, miễn hai bên thống nhất.`],
      v: seq('Đơn có số phiếu', 'app api db', {
        'Phản hồi rớt': [['0>1 ask đặt đơn, khoá 9f2c', 'App gửi đơn kèm khoá.', [['Khoá server đã ghi', 'chưa có'], ['Số đơn', '0']]], ['1>2 data ghi 9f2c và đơn 88', 'Server ghi cả hai.', [['Khoá server đã ghi', '9f2c → 88'], ['Số đơn', '1']]], ['1x0 ans đơn 88', 'Phản hồi rớt trên đường về.', [['Khoá server đã ghi', '9f2c → 88'], ['Số đơn', '1']]], ['0>1 ask đặt đơn, khoá 9f2c', 'App gửi lại, vẫn khoá cũ.', [['Khoá server đã ghi', '9f2c → 88'], ['Số đơn', '1']]], ['1>0 ans đơn 88', 'Server nhận ra khoá, và trả lại đúng kết quả cũ.', [['Khoá server đã ghi', '9f2c → 88'], ['Số đơn', '1', 1]]]],
        'Bấm vội hai lần': [['0>1 ask khoá 9f2c', 'Lần bấm thứ nhất.', [['Số đơn', '0']]], ['0>1 ask khoá 9f2c', 'Lần bấm thứ hai. Vẫn là giỏ hàng đó nên vẫn là khoá đó.', [['Số đơn', '0']]], ['1>2 data ghi 9f2c và đơn 88', 'Yêu cầu tới trước được ghi.', [['Số đơn', '1']]], ['1>0 ans đơn 88', 'Cả hai lần bấm đều nhận về đơn 88.', [['Số đơn', '1', 1]]]],
        'Muốn ăn thêm': [['0>1 ask phở tái, khoá 9f2c', 'Đơn thứ nhất.', [['Số đơn', '1']]], ['1>0 ans đơn 88', 'Đã đặt xong.', [['Số đơn', '1']]], ['0>1 ask phở tái, khoá 51ab', 'Mười phút sau khách gọi thêm một tô y hệt. Đây là giỏ hàng mới nên có khoá mới.', [['Số đơn', '1']]], ['1>0 ans đơn 89', 'Server tạo đơn mới, đúng như khách muốn.', [['Số đơn', '2', 1]]]] }) },
    { t: 'Server phải ghi khoá và đơn cùng một lúc', s: 'Ghi cùng một lúc', g: 'c', src: ['bl-idem', 'dr-idem', 'chay'], new: { transaction: 'Một nhóm lệnh ghi vào database mà hoặc xảy ra hết, hoặc không lệnh nào xảy ra.' }, d: [`
Bạn không phải viết phần này, nhưng nên hiểu để hỏi đúng câu khi làm việc với backend. Cách dễ nghĩ ra nhất là tìm khoá trong bảng, chưa có thì tạo đơn. Cách đó hở ở hai điểm.

Điểm thứ nhất là hai yêu cầu cùng khoá tới gần như một lúc. Cả hai đều tìm, cả hai đều thấy chưa có, và cả hai cùng tạo đơn. Điểm thứ hai là server tạo đơn xong thì chết, chưa kịp ghi khoá, nên lần gửi sau tạo thêm một đơn nữa.

Database có sẵn công cụ cho cả hai. **Transaction** gom vài lệnh ghi thành một, hoặc xảy ra hết hoặc không gì cả. Còn cột khoá được khai báo là duy nhất, nên hai người không thể cùng ghi một khoá. Đây là hai máy chủ cùng nhận khoá «9f2c»:`, pg({ title: 'Hai máy cùng ghi một khoá', run: `A: BEGIN
A: INSERT 0 1
A: INSERT 0 1
B: BEGIN
B: đang đợi
A: COMMIT
B: INSERT 0 0
B: đơn 88
B: COMMIT
B: 88 | Phở tái` })`
CREATE TABLE saved (key text PRIMARY KEY, answer text);
CREATE TABLE orders (id int PRIMARY KEY, dish text);

-- máy A
BEGIN;
INSERT INTO saved VALUES ('9f2c', 'đơn 88')
  ON CONFLICT DO NOTHING;
INSERT INTO orders VALUES (88, 'Phở tái');

-- máy B
BEGIN;
INSERT INTO saved VALUES ('9f2c', 'đơn 89')
  ON CONFLICT DO NOTHING;

-- máy A
COMMIT;

-- máy B
SELECT answer FROM saved WHERE key = '9f2c';
COMMIT;
SELECT id, dish FROM orders;`, `
Máy B phải đợi, vì database thấy có người đang ghi đúng khoá đó mà chưa xong. Khi A xong, B nhận về «INSERT 0 0», nghĩa là không ghi được dòng nào. B hiểu là đã có người làm, nên đọc kết quả cũ rồi trả cho app. Nếu A chết giữa chừng thì cả khoá lẫn đơn của A đều biến mất, và B được ghi như chưa có gì.

Có server không bắt máy B đợi mà trả luôn mã 409, ý là “đơn này đang được xử lý”. App gặp mã đó thì chờ một chút rồi hỏi lại, chứ đừng báo thất bại.`],
      v: seq('Hai server cùng nhận khoá 9f2c', 'api1=Server_1 db api2=Server_2', {
        'Tìm trước, ghi sau': [['0>1 ask có 9f2c chưa?', 'Server 1 tìm khoá, chưa thấy.', [['Số đơn', '0']]], ['2>1 ask có 9f2c chưa?', 'Server 2 cũng tìm, và cũng chưa thấy, vì server 1 chưa kịp ghi.', [['Số đơn', '0']]], ['0>1 data tạo đơn 88', 'Server 1 yên tâm tạo đơn.', [['Số đơn', '1']]], ['2>1 bad tạo đơn 89', 'Server 2 cũng yên tâm tạo đơn. Khoá có đó mà không chặn được gì.', [['Số đơn', '2', 1]]]],
        'Ghi luôn khoá': [['0>1 data ghi 9f2c', 'Server 1 ghi khoá trước, trong một transaction.', [['Số đơn', '0']]], ['2>1 ask ghi 9f2c', 'Server 2 cũng muốn ghi khoá đó. Cột này không cho trùng, nên nó phải đợi.', [['Số đơn', '0']]], ['0>1 data ghi đơn 88, xong', 'Server 1 ghi đơn rồi kết thúc transaction.', [['Số đơn', '1']]], ['1>2 ans đã có khoá này', 'Server 2 được báo là có người làm rồi.', [['Số đơn', '1']]], ['2 amber đọc lại đơn 88', 'Nó đọc kết quả cũ và trả cho app. Chỉ có một đơn.', [['Số đơn', '1', 1]]]] }) },
    { t: 'Sinh khoá lúc nào và giữ trong bao lâu', s: 'Khi nào sinh khoá', g: 'm', src: ['stripe-idem', 'st-idem', 'dr-idem', 'chay'], d: [`
Backend làm đúng rồi mà app sinh khoá sai lúc thì vẫn có hai đơn. Khoá phải đi theo **ý định của khách**, tức là theo giỏ hàng, chứ không theo lần gửi. Bạn bấm qua các nút trong hình để thấy từng kiểu hỏng.

Khoá cũng phải được ghi xuống máy **trước khi** gửi, cùng với nội dung đơn. App có thể bị tắt trong lúc chờ, và khi mở lại nó phải còn nhớ khoá cũ:`, swift({ title: 'Ghi khoá xuống máy rồi mới gửi', run: `88
88
số đơn: 1` })`
struct Draft: Codable {
    var key = UUID().uuidString   // sinh một lần cho mỗi giỏ hàng
    let dish: String
}

func place(_ draft: Draft, on server: FakeServer) -> Int? {
    for _ in 1...3 {              // không thấy trả lời thì gửi lại
        if let id = server.post(draft.dish, key: draft.key) {
            return id
        }
    }
    return nil
}

let server = FakeServer(lost: 2)  // rớt hai phản hồi đầu tiên
let draft = Draft(dish: "Phở tái")
let onDisk = try JSONEncoder().encode(draft)
print(place(draft, on: server) ?? 0)

// app bị tắt rồi mở lại, đọc bản đã ghi và gửi lần nữa
let again = try JSONDecoder().decode(Draft.self, from: onDisk)
print(place(again, on: server) ?? 0)
print("số đơn:", server.orders.count)`, `
Ba điều cần chốt với backend:

- **Khoá sống bao lâu.** Stripe giữ ít nhất 24 giờ rồi xoá. Sau hạn đó mà app gửi lại thì server coi là việc mới, nên với đơn đã để quá lâu, app phải hỏi khách trước chứ đừng tự gửi.
- **Cùng khoá mà khác nội dung thì sao.** Server nên từ chối bằng mã 422, vì gần như chắc chắn app đang có lỗi.
- **Khoá sinh từ đâu.** Dùng mã ngẫu nhiên như «UUID», đừng ghép từ email hay số điện thoại.

@ Khi phần này hỏng, app chẳng nhận được lỗi nào cả, chỉ có khách gọi điện hỏi sao có hai đơn. Vì vậy bạn nên thử bằng cách cố ý làm rớt phản hồi như ở bước 3, và đếm số đơn trong database.

# Lời gọi chỉ đọc, hoặc đã nói rõ trạng thái muốn có như ở bước 2, thì không cần khoá. Những việc trùng cũng chẳng hại ai, như ghi nhận một lượt xem, cũng vậy. Mỗi khoá là một dòng phải ghi và phải dọn, nên chỉ đáng dùng cho việc mà làm hai lần là có người bị thiệt.`],
      v: ['tabs', { title: 'Sinh khoá lúc nào?', tabs: [
        { name: 'Mỗi lần gửi', s: { 'bấm vội hai lần': '2 đơn', 'app tự gửi lại': '2 đơn', 'tối đặt tiếp': 'đơn mới' }, n: 'Lần gửi lại mang khoá khác nên server tưởng là đơn khác. Có khoá mà như không.' },
        { name: 'Mỗi lần bấm', s: { 'bấm vội hai lần': '2 đơn', 'app tự gửi lại': '1 đơn', 'tối đặt tiếp': 'đơn mới' }, n: 'Tự gửi lại thì ổn, nhưng hai ngón tay bấm vội vẫn sinh ra hai khoá.' },
        { name: 'Mỗi giỏ hàng', s: { 'bấm vội hai lần': '1 đơn', 'app tự gửi lại': '1 đơn', 'tối đặt tiếp': 'đơn mới' }, n: 'Đúng cả ba. Khoá sinh ra cùng giỏ hàng, và chỉ thay khi khách bắt đầu một giỏ mới.' },
        { name: 'Mỗi điện thoại', s: { 'bấm vội hai lần': '1 đơn', 'app tự gửi lại': '1 đơn', 'tối đặt tiếp': 'bị từ chối' }, n: 'Đơn buổi tối mang khoá buổi trưa. Server thấy cùng khoá mà khác nội dung nên trả 422, còn nếu nội dung giống nhau thì khách nhận lại biên lai của đơn trưa.' }] }] }
  ],
  quiz: [
    { q: 'Khách bấm nút tim, mạng chập chờn nên app tự gửi lại, và cuối cùng quán bị bỏ khỏi danh sách yêu thích. Sửa thế nào cho gọn nhất?', a: ['Gửi trạng thái khách muốn, thay cho lệnh đảo', 'Hiện hộp thoại hỏi khách trước mỗi lần gửi lại', 'Đợi 10 giây rồi mới gửi lại'], c: 0, g: 0, at: 2, w: 'Lệnh đảo mà chạy hai lần thì về như cũ. Nói rõ trạng thái muốn có thì gửi bao nhiêu lần cũng ra một kết quả, và không cần tới khoá.' },
    { q: 'App đã gửi idempotency key mà vẫn có đơn trùng. Trong code, hàm gửi đơn sinh «UUID()» ở dòng đầu, và khi hết giờ thì tự gọi lại chính nó. Lỗi nằm ở đâu?', a: ['Mỗi lần gửi lại mang một khoá mới', '«UUID» có thể sinh ra hai mã giống nhau', 'Server xoá khoá quá sớm nên quên mất'], c: 0, g: 1, at: 5, w: 'Khoá phải được sinh ở bên ngoài, đi theo giỏ hàng. Khả năng «UUID» trùng thì có, nhưng nhỏ tới mức bạn sẽ không gặp trong đời.' },
    { q: 'Server tìm khoá trong bảng, thấy chưa có thì tạo đơn rồi ghi khoá. Hai yêu cầu cùng khoá tới cách nhau 3 ms và vẫn sinh ra hai đơn. Vì sao?', a: ['Hai yêu cầu đi qua hai mạng khác nhau', 'Yêu cầu sau đi tìm lúc yêu cầu trước còn đang ghi', 'Database làm mất khoá vì có quá nhiều việc'], c: 1, g: 2, at: 4, w: 'Giữa lúc tìm và lúc ghi có một khe hở. Cách chữa là ghi khoá trước tiên vào một cột không cho trùng, và để database quyết định ai tới trước.' },
    { q: 'Anh backend nói “bên anh không làm phần khoá đâu, em khoá nút bấm lại là xong”. Bạn trả lời thế nào để anh ấy hiểu vì sao như vậy chưa đủ?', g: 1, at: 1, own: 'Khoá nút chỉ chặn được ngón tay bấm hai lần. Khi mạng đứt lúc phản hồi đang về, app không biết đơn đã có chưa, và khách hay chính app sẽ gửi lại. Khách cũng có thể tắt app mở lại, hoặc đặt bằng máy khác. Chỉ server mới biết đơn nào đã tạo, nên app gửi kèm một mã cho mỗi giỏ hàng, còn server ghi mã đó cùng lúc với đơn, thấy mã cũ thì trả lại kết quả cũ.' },
    { q: 'Có bạn đề nghị trước mỗi lần đặt đơn, app hỏi server “đơn này có chưa” cho chắc. Làm vậy thì mất gì?', old: 'goi-api', at: 1, a: ['Thêm một lượt đi về cho mọi lần đặt', 'Server phải lưu mỗi đơn hai lần', 'App phải đổi lời gọi «POST» thành «PUT»'], c: 0, w: 'Lượt hỏi ấy tốn cả trăm ms trên mạng di động, mà vẫn không chắc, vì đơn có thể tới ngay sau khi hỏi xong. Gửi kèm khoá thì chỉ mất một lượt.' }
  ]
},
{
  id: 'phan-trang', name: 'Phân trang một danh sách đang thay đổi', sum: 'Lấy tiếp từ dòng cuối đã có thay vì theo số trang, để kéo xuống không thấy trùng và không bị sót.',
  goals: ['Chỉ ra được vì sao đánh số trang làm danh sách bị trùng hoặc bị sót dòng', 'Thiết kế được lời gọi lấy trang sau bằng cursor, kể cả khi nhiều dòng cùng một thời điểm', 'Viết được phần tải thêm trong app, không gọi trùng và không mất danh sách khi lỗi'],
  mine: 'Mở một danh sách dài trong app của bạn, tải trang đầu, rồi nhờ đồng nghiệp thêm một dòng mới từ máy khác. Kéo xuống trang hai và xem có dòng nào lặp lại không. Sau đó tắt mạng giữa lúc đang tải thêm, và xem các dòng đang có còn nguyên không.',
  steps: [
    { t: 'Kéo xuống mà thấy lại đơn vừa xem', s: 'Trùng và sót dòng', g: 'v', src: ['slack-page', 'msd-trang', 'chay', 'tinh'], new: { offset: 'Số dòng server phải bỏ qua trước khi bắt đầu lấy.' }, d: [`
Một đơn nặng 2 KB như đã tính ở chương 3, mà quán đông có tới 3.000 đơn cũ. Gửi hết một lần là ${calc('3000 * 2 / 1000', '6')} MB, nên API chỉ trả mỗi lần một phần. Cách dễ nghĩ ra nhất là đánh số trang: trang 1 lấy ba đơn đầu, trang 2 bỏ qua ba đơn rồi lấy ba đơn kế. Số dòng phải bỏ qua đó gọi là **offset**.

Cách này đúng khi danh sách đứng yên, mà danh sách trong app thì hiếm khi đứng yên. Bạn xem trang 1 xong thì có khách đặt thêm đơn 89:`, swift({ title: 'Có đơn mới chen vào giữa hai lần tải', run: `trang 1: [88, 87, 86]
trang 2: [86, 85, 84]` })`
func page(_ all: [Int], skip: Int) -> [Int] {
    Array(all.dropFirst(skip).prefix(3))
}

var orders = [88, 87, 86, 85, 84]   // đơn mới đứng đầu
print("trang 1:", page(orders, skip: 0))

orders.insert(89, at: 0)            // có khách vừa đặt thêm
print("trang 2:", page(orders, skip: 3))`, `
Đơn 86 hiện ra hai lần. Đơn 89 đã đẩy mọi dòng lùi xuống một chỗ, nên dòng cuối của trang 1 trở thành dòng đầu của trang 2.

Chiều ngược lại còn khó thấy hơn. Nếu có một đơn ở trang 1 bị xoá, các đơn phía sau nhích lên, và một đơn sẽ lọt qua kẽ giữa hai trang. Chủ quán không báo lỗi này cho bạn được, vì họ có biết là mình đang thiếu đâu.`],
      v: strips('Danh sách thay đổi giữa hai lần tải', 'Server App', {
        'Có đơn mới': [['Trang 1: app xin ba đơn, bỏ qua 0.', ['[88 87 86] 85 84 83', '88 87 86'], [['Offset', '0']]], ['Trong lúc chủ quán đang đọc thì có đơn 89. Mọi đơn khác lùi xuống một chỗ.', ['+89 88 87 86 85 84 83', '88 87 86'], [['Offset', '0']]], ['Trang 2: app xin bỏ qua ba đơn đầu. Ba đơn đó giờ là 89, 88, 87, nên đơn 86 về tay app lần nữa.', ['89 88 87 [86 85 84] 83', '88 87 86 !86 85 84'], [['Offset', '3', 1]]]],
        'Một đơn bị xoá': [['Trang 1 vẫn như cũ.', ['[88 87 86] 85 84 83', '88 87 86'], [['Offset', '0']]], ['Đơn 87 bị xoá. Các đơn phía sau nhích lên một chỗ.', ['88 86 85 84 83', '88 87 86'], [['Offset', '0']]], ['Trang 2 bỏ qua ba đơn đầu, là 88, 86 và 85. Đơn 85 không tới được app, và cũng không ai hay.', ['88 86 =85 [84 83]', '88 87 86 -85 84 83'], [['Offset', '3', 1]]]] }) },
    { t: 'Bỏ qua 50.000 dòng thì vẫn phải đọc 50.000 dòng', s: 'Càng sâu càng chậm', g: 'c', src: ['slack-page', 'do-pg', 'chay'], d: [`
Offset còn một chuyện nữa mà app không thấy, nhưng server thì chịu. Database không biết nhảy thẳng tới dòng thứ 50.000. Nó đi từ đầu, đếm từng dòng rồi vứt đi, tới khi đủ số mới bắt đầu lấy.

«EXPLAIN ANALYZE» cho ta xem nó thật sự đã đọc bao nhiêu dòng. Bạn chỉ cần nhìn con số sau chữ «actual rows» ở dòng thứ hai của mỗi kết quả:`, pg({ title: 'Đếm số dòng database phải đọc', run: `Limit (actual rows=20 loops=1)
  ->  Index Scan using orders_minute_id_idx on orders (actual rows=50020 loops=1)
Limit (actual rows=20 loops=1)
  ->  Index Scan using orders_minute_id_idx on orders (actual rows=20 loops=1)
        Index Cond: (ROW(minute, id) < ROW(16666, 50000))` })`
CREATE TABLE orders (id int PRIMARY KEY, minute int, dish text);
INSERT INTO orders
  SELECT n, n / 3, 'món ' || n FROM generate_series(1, 100000) n;
CREATE INDEX ON orders (minute DESC, id DESC);
ANALYZE orders;

-- bỏ qua 50.000 đơn đầu
EXPLAIN (ANALYZE, COSTS OFF, TIMING OFF, SUMMARY OFF)
SELECT * FROM orders ORDER BY minute DESC, id DESC
OFFSET 50000 LIMIT 20;

-- đi tiếp từ đơn cuối của trang trước
EXPLAIN (ANALYZE, COSTS OFF, TIMING OFF, SUMMARY OFF)
SELECT * FROM orders WHERE (minute, id) < (16666, 50000)
ORDER BY minute DESC, id DESC LIMIT 20;`, `
Cùng lấy về 20 dòng mà câu đầu đọc 50.020 dòng, câu sau chỉ đọc đúng 20. Câu sau nhanh vì nó nói rõ phải bắt đầu từ đơn nào, và bảng đã có mục lục xếp sẵn theo đúng thứ tự ấy.

Trên bảng 2 triệu đơn của khoá, bỏ qua một triệu dòng mất 838 ms, còn đi tiếp từ một đơn cho trước chỉ mất 0,2 ms. Đó là số đo trên một máy nhỏ, máy bạn sẽ khác, nhưng khoảng cách giữa hai cách thì vẫn vậy. Slack cũng từng bỏ offset vì các danh sách của họ lớn dần từ vài trăm lên hàng trăm nghìn dòng.

~ Bạn hỏi nhân viên bưu cục lá thư thứ 5.000 trong kho. Họ phải đếm từ lá đầu tiên. Còn nếu bạn hỏi “những lá sau lá số 88 của tuần trước”, họ tra sổ rồi đi thẳng tới kệ.`],
      v: ['sum', { title: 'Lật tới trang thứ mấy', in: [['Trang', [1, 10, 100, 1000, 10000, 50000], 2], ['Số dòng mỗi trang', [10, 20, 50], 1]],
        out: (p, n) => [['Khách nhận', `${vn(n)} dòng`, C.sage], ['Offset phải đọc', `${vn(p * n)} dòng`, p * n > 10000 ? C.coral : C.amber], ['Cursor phải đọc', `${vn(n)} dòng`, C.sage]],
        say: (p, n) => p <= 10 ? 'Mấy trang đầu thì hai cách như nhau, nên lúc thử ở máy mình bạn không nhận ra khác biệt.' : p * n < 100000 ? 'Database đọc hàng nghìn dòng rồi vứt gần hết đi, chỉ để lấy một trang.' : 'Chỉ cần vài người, hoặc một con bot, lật tới cuối danh sách là đủ làm database bận suốt.' }] },
    { t: 'Nói dòng cuối mình đang có, đừng nói số trang', s: 'Lấy tiếp bằng cursor', g: 'm', src: ['relay', 'aip-page', 'slack-page', 'chay'], new: { cursor: 'Dấu ghi lại dòng cuối cùng app đã nhận, gửi lên để lấy tiếp những dòng sau nó.' }, d: [`
Cách chữa cả hai chuyện trên là thay câu hỏi “bỏ qua mấy dòng” bằng “cho tôi những dòng sau dòng này”. Dấu của dòng cuối ấy gọi là **cursor**. Server trả nó về cùng mỗi trang, app giữ lại rồi gửi lên để xin trang kế:`, http({ title: 'Đi hết danh sách quán', run: `{"shops": [{"id": 1, "name": "Phở Góc Phố", "open": true, "fee": 15000}, {"id": 2, "name": "Cơm Tấm Đầu Ngõ", "open": true, "fee": 12000}], "next": "c2hvcDoy"}
{"shops": [{"id": 3, "name": "Bún Chả Sân Sau", "open": true, "fee": 18000}, {"id": 4, "name": "Bánh Mì Bến Xe", "open": true, "fee": 10000}], "next": "c2hvcDo0"}
{"shops": [{"id": 5, "name": "Chè Cuối Tuần", "open": false, "fee": 9000}], "next": null}` })`
curl 'localhost:8080/shops?limit=2'
curl 'localhost:8080/shops?limit=2&after=c2hvcDoy'
curl 'localhost:8080/shops?limit=2&after=c2hvcDo0'`, `
Trang cuối có «next» là «null», và đó là cách duy nhất để biết đã hết. Đừng đoán theo số dòng nhận về, vì server được phép trả ít hơn số bạn xin mà vẫn còn trang sau.

Khi bàn API với backend, bạn kiểm ba điểm:

- **Cursor là chuỗi mờ.** App giữ nguyên rồi gửi lại, không đọc, không tự ghép. Nhờ vậy server đổi cách bên trong lúc nào cũng được.
- **Thứ tự phải phân được thắng thua.** Nhiều đơn cùng một giây mà cursor chỉ ghi giờ thì các đơn cùng giây sẽ bị bỏ sót. Cursor cần ghi cả giờ lẫn mã đơn.
- **Đổi bộ lọc thì bỏ cursor cũ.** Cursor của danh sách “đang giao” không dùng được cho danh sách “đã huỷ”.`],
      v: strips('Vẫn hai tình huống ấy, nhưng dùng cursor', 'Server App Cursor', {
        'Có đơn mới': [['Trang 1 về kèm cursor, chỉ vào đơn 86 là đơn cuối cùng.', ['[88 87 86] 85 84 83', '88 87 86', '=86']], ['Đơn 89 chen vào đầu. Cursor vẫn chỉ vào đơn 86.', ['+89 88 87 86 85 84 83', '88 87 86', '=86']], ['Trang 2 là ba đơn đứng sau đơn 86. Không có dòng nào lặp lại.', ['89 88 87 86 [85 84 83]', '88 87 86 85 84 83', '=83']]],
        'Một đơn bị xoá': [['Trang 1 và cursor như cũ.', ['[88 87 86] 85 84 83', '88 87 86', '=86']], ['Đơn 87 bị xoá. Cursor không quan tâm phía trước có bao nhiêu dòng.', ['88 86 85 84 83', '88 87 86', '=86']], ['Trang 2 vẫn bắt đầu ngay sau đơn 86, nên đơn 85 không bị sót.', ['88 86 [85 84 83]', '88 87 86 85 84 83', '=83']]] }) },
    { t: 'Bốn việc app phải lo khi tải thêm', s: 'Phần trong app', g: 'm', src: ['msd-trang', 'msd-api', 'tinh', 'chay'], d: [`
API tốt rồi thì phần còn lại nằm ở app. Lúc khách vuốt nhanh, màn hình có thể báo “sắp hết dòng” chục lần trong một giây, và mạng thì vẫn hay rớt. Lớp dưới đây lo ba việc: không gọi trùng, bỏ dòng lặp, và giữ nguyên danh sách khi lỗi.`, swift({ title: 'Tải thêm mà không gọi trùng', run: `gọi 1 lần: [90, 89, 88]
rớt mạng: [90, 89, 88]
thử lại: [90, 89, 88, 87, 86, 85]` })`
struct Page { let ids: [Int]; let next: Int? }

@MainActor final class Pager {
    private(set) var items: [Int] = []
    private var seen: Set<Int> = []
    private var cursor: Int?, done = false, loading = false
    private let fetch: (Int?) async throws -> Page
    init(fetch: @escaping (Int?) async throws -> Page) {
        self.fetch = fetch
    }

    func more() async {
        guard !loading, !done else { return }   // đang tải hoặc đã hết
        loading = true
        defer { loading = false }
        guard let page = try? await fetch(cursor) else { return }
        items += page.ids.filter { seen.insert($0).inserted }
        cursor = page.next                      // chỉ dời khi đã nhận đủ
        done = page.next == nil
    }
}

var calls = 0
let pager = Pager { after in
    calls += 1
    try await Task.sleep(for: .milliseconds(20))
    if calls == 2 { throw URLError(.timedOut) }   // lần thứ hai rớt
    let top = after ?? 91
    let ids = Array((top - 3..<top).reversed())
    return Page(ids: ids, next: top - 3 > 85 ? top - 3 : nil)
}

async let a: Void = pager.more()   // vuốt nhanh nên gọi hai lần
async let b: Void = pager.more()
_ = await (a, b)
print("gọi \(calls) lần:", pager.items)

await pager.more()
print("rớt mạng:", pager.items)
await pager.more()
print("thử lại:", pager.items)`, `
Việc thứ tư là **gọi sớm bao nhiêu**, và bạn tính được chứ không cần đoán. Khách vuốt qua chừng 10 dòng mỗi giây, còn trang sau ở mức p95 mất 0,8 giây mới về. Vậy phải gọi khi còn ít nhất ${calc('10 * 0.8', '8')} dòng nữa mới tới đáy. Lấy dư thành 10 dòng, tức nửa trang, là phần lớn khách không bao giờ thấy vòng quay.

Bên Android đã có thư viện «Paging 3» lo sẵn những việc này. Trên iOS thì bạn tự viết một lớp như trên, và cả app dùng chung.`],
      v: ['timeline', { title: 'Gọi trang sau lúc nào?', unit: 'ms', tick: 500, keys: { run: 'Khách đang xem', wait: 'Đang tải', block: 'Khách phải chờ', other: 'Tải xong mà không ai xem' }, modes: [
        { name: 'Tới đáy mới gọi', lanes: [{ n: 'Khách', segs: [[0, 1000, 'xem trang 1', 'run'], [1000, 800, 'chờ', 'block'], [1800, 700, 'xem trang 2', 'run']] }, { n: 'Trang 2', segs: [[1000, 800, 'đang tải', 'wait']] }], note: 'Khách đọc hết dòng cuối rồi app mới gọi, nên lần nào cũng gặp vòng quay **800 ms**.' },
        { name: 'Còn nửa trang thì gọi', lanes: [{ n: 'Khách', segs: [[0, 1000, 'xem trang 1', 'run'], [1000, 1000, 'xem trang 2', 'run']] }, { n: 'Trang 2', segs: [[100, 800, 'đang tải', 'wait']] }], note: 'Trang 2 về tới nơi trước khi khách cần. Khách vuốt một mạch mà không biết là có phân trang.' },
        { name: 'Tải sẵn cả năm trang', lanes: [{ n: 'Khách', segs: [[0, 1000, 'xem trang 1', 'run'], [1000, 400, 'thoát', 'block']] }, { n: 'Trang 2', segs: [[0, 800, 'đang tải', 'wait']] }, { n: 'Trang 3 tới 6', segs: [[0, 900, 'tải rồi bỏ đi', 'other']] }], note: 'Phần lớn khách không xem tới trang 6. Bốn trang tải thừa tốn dữ liệu di động của khách và sức của server.' }] }] },
    { t: 'Đơn mới ở đầu danh sách, và lúc nào offset vẫn ổn', s: 'Tin mới ở đầu', g: 'm', src: ['msd-api', 'msd-trang', 'slack-page', 'aip-page'], d: [`
Cursor ở cuối danh sách lo phần cũ hơn. Còn khi khách kéo từ trên xuống để làm mới, app cần phần **mới hơn** những gì đang có. Danh sách vì thế có hai đầu, và bạn giữ hai cursor.

Khi làm mới, app lấy trang đầu rồi so với danh sách đang có. Nếu hai bên có dòng chung thì ghép vào là liền. Nếu không có dòng nào chung, tức là ở giữa còn một khoảng chưa tải, bạn đừng ghép bừa. Cách đơn giản nhất là bỏ danh sách cũ và hiện trang mới.

Khi khách đang đọc giữa chừng thì cũng đừng chèn dòng mới lên đầu, vì chữ sẽ nhảy ngay dưới ngón tay họ. Hiện một nút “3 đơn mới” để họ tự bấm thì dễ chịu hơn nhiều.

@ Cursor cũng có lúc bị từ chối, chẳng hạn khi server đổi cách sắp xếp, và app nhận về mã 400. Với khách thì đây không phải lỗi. App bỏ cursor, tải lại từ trang đầu, và đừng hiện hộp thoại nào cả.

# Offset vẫn dùng tốt cho danh sách ngắn và ít đổi, như hai mươi quận huyện hay lịch sử của một khách chỉ có vài chục đơn. Trang quản trị cần nhảy tới “trang 7” cũng nên dùng offset, vì cursor chỉ biết đi tiếp chứ không biết nhảy. Danh sách nào dưới một trăm dòng thì khỏi phân trang, nhưng API nên có sẵn tham số ấy từ đầu, vì thêm vào sau sẽ làm hỏng bản app cũ.`],
      v: strips('Kéo xuống để làm mới', 'Server App', {
        'Vài đơn mới': [['App đang có ba đơn. Khách kéo xuống để làm mới.', ['+91 +90 89 88 87 86', '89 88 87']], ['Trang đầu gồm 91, 90 và 89. App đã có 89, nên biết hai bên liền nhau.', ['[91 90 89] 88 87 86', '=89 88 87']], ['Ghép vào là xong. Phần đã tải trước đó còn nguyên.', ['91 90 89 88 87 86', '+91 +90 89 88 87']]],
        'Quá nhiều đơn mới': [['Khách để app cả buổi. Trong lúc đó có thêm bảy đơn.', ['+96 +95 +94 +93 +92 +91 +90 89 88', '89 88']], ['Trang đầu gồm 96, 95, 94, không có đơn nào trùng với danh sách đang có.', ['[96 95 94] 93 92 91 90 89 88', '89 88']], ['Ghép bừa thì khách thấy 94 rồi tới 89, và không biết là thiếu bốn đơn.', ['96 95 94 93 92 91 90 89 88', '96 95 94 -93 -92 -91 -90 89 88']], ['Bỏ phần cũ, giữ trang mới. Kéo xuống tiếp là lấy được đủ.', ['96 95 94 93 92 91 90 89 88', '96 95 94']]] }) }
  ],
  quiz: [
    { q: 'Giờ trưa, chủ quán kéo danh sách đơn thì thỉnh thoảng thấy một đơn hiện hai lần. Buổi tối vắng thì không bị. API dùng số trang. Vì sao?', a: ['Đơn mới chen vào đầu, đẩy các dòng lùi xuống', 'Mạng giờ trưa chậm nên phản hồi bị lặp lại', 'Database trả về sai khi có nhiều người đọc'], c: 0, g: 0, at: 1, w: 'Càng nhiều đơn mới thì càng dễ có một đơn chen vào giữa hai lần tải. Bỏ dòng trùng ở app che được chuyện này, nhưng không cứu được chuyện sót dòng khi có đơn bị xoá.' },
    { q: 'Cursor chỉ ghi giờ đặt. Quán có ba đơn cùng lúc 12:00:05, và một trong ba đơn không hiện trong app. Sửa thế nào?', a: ['Ghi giờ đặt chi tiết tới phần nghìn giây', 'Ghi thêm mã đơn bên cạnh giờ đặt', 'Bắt app tải trang trước đó một lần nữa'], c: 1, g: 1, at: 3, w: 'Trang 1 dừng giữa ba đơn cùng giờ, rồi trang 2 lại xin những đơn “trước 12:00:05” nên bỏ luôn đơn còn lại. Ghi giờ chi tiết hơn chỉ làm chuyện này hiếm đi, còn có mã đơn thì lúc nào cũng phân được trước sau.' },
    { q: 'Khách đang xem tới dòng 60 thì trang kế tải lỗi. App nên làm gì?', a: ['Hiện màn hình lỗi toàn trang kèm nút tải lại', 'Tự gọi lại ngay, tới khi được mới thôi', 'Giữ phần đang có, đặt nút thử lại ở cuối'], c: 2, g: 2, at: 4, w: 'Khách vẫn đọc được phần đang có, và cursor chưa dời nên bấm thử lại là lấy đúng trang đó. Còn gọi lại liên tục thì tốn pin, và làm server đang yếu càng yếu thêm.' },
    { q: 'Bạn cần API cho lịch sử đơn của khách, có lọc theo trạng thái. Bạn viết ra request của trang đầu, request của trang sau, và nói app biết đã hết danh sách bằng cách nào.', g: 1, at: 3, own: 'Trang đầu: «GET /orders?status=da-giao&limit=20». Phản hồi có danh sách đơn và một trường «next». Trang sau: gửi lại đúng địa chỉ đó, thêm «after» bằng giá trị «next» vừa nhận. Hết danh sách khi «next» là «null», chứ không đoán theo số dòng. Khi khách đổi bộ lọc thì bỏ cursor cũ và gọi lại từ trang đầu. Bên trong cursor có giờ đặt và mã đơn, nhưng app không cần biết điều đó.' },
    { q: 'Trang 2 tải bị hết giờ. Trước khi gọi lại, app cần chuẩn bị gì?', old: 'dat-mot-don', at: 2, a: ['Gắn idempotency key, để trang 2 chỉ về một lần', 'Tải lại trang 1 để xin một cursor mới', 'Cứ gọi lại, vì đọc mấy lần cũng như nhau'], c: 2, w: 'Đọc bao nhiêu lần cũng không làm đổi gì trên server, và cursor cũ vẫn dùng lại được. Khoá chỉ dành cho việc mà làm hai lần là có người bị thiệt.' }
  ]
},
{
  id: 'bao-loi', name: 'Báo lỗi để app biết phải làm gì', sum: 'Chia lỗi thành ba nhóm, thống nhất một khuôn lỗi với backend, và viết câu báo mà khách làm theo được.',
  goals: ['Xếp được một lỗi vào đúng nhóm: app tự thử lại, hỏi khách, hoặc dừng', 'Thống nhất được với backend một khuôn lỗi mà app đọc bằng code', 'Viết được câu báo lỗi nói rõ chuyện gì đã xảy ra và khách làm gì tiếp'],
  mine: 'Tìm trong code của bạn mọi nơi hiện câu “Có lỗi xảy ra” hoặc câu tương tự. Với mỗi nơi, ghi ra ba nguyên nhân có thể có, và xem khách có biết phải làm gì trong từng trường hợp không. Chọn một nơi tệ nhất để sửa trước.',
  steps: [
    { t: 'Câu “Có lỗi xảy ra” không giúp được ai', s: 'Một câu cho mọi lỗi', g: 'v', src: ['aip-error', 'rfc-problem'], d: [`
Chương 1 đã tách được “chưa biết” ra khỏi “hỏng”. Nhưng riêng chuyện hỏng cũng có nhiều kiểu. Khách bấm “Đặt đơn” và thấy hộp thoại “Có lỗi xảy ra, vui lòng thử lại”. Đằng sau câu đó có thể là bốn chuyện chẳng liên quan gì tới nhau. Điện thoại mất sóng, quán vừa đóng cửa, server đang quá tải, hoặc bản app này đã quá cũ.

Bấm thử lại chỉ có ích trong hai trường hợp. Quán đóng cửa thì bấm tới tối cũng vậy, còn app quá cũ thì phải cập nhật. Khách không biết điều đó nên cứ bấm mãi, rồi gọi tổng đài. Tổng đài cũng không biết gì hơn, vì khách chỉ đọc lại được đúng câu ấy.

Một thông báo lỗi có tới ba người đọc:

- **Code của app** cần biết nên tự gửi lại, nên mở màn hình khác, hay nên dừng.
- **Khách** cần biết đơn của mình ra sao và phải làm gì tiếp.
- **Bạn và backend** cần đủ dấu vết để tìm ra nguyên nhân.

Câu “Có lỗi xảy ra” không phục vụ được ai trong ba người đó. Các bước sau sẽ đi lần lượt từng người.`],
      v: ['tabs', { title: 'Cùng một hộp thoại “Có lỗi xảy ra”', tabs: [
        { name: 'Mất sóng', s: { 'chuyện thật': 'chưa có mạng', 'khách nên': 'đợi có sóng', 'app nên': 'tự gửi sau' }, n: 'Đơn còn chưa rời khỏi máy. App giữ lại rồi tự gửi khi có mạng, khách không phải bấm gì.' },
        { name: 'Quán đóng cửa', s: { 'chuyện thật': 'quán đã đóng', 'khách nên': 'chọn quán khác', 'app nên': 'gợi ý quán' }, n: 'Bấm lại bao nhiêu lần cũng vô ích. Khách cần được nói thẳng, và cần một lối đi tiếp.' },
        { name: 'Server quá tải', s: { 'chuyện thật': 'server bận', 'khách nên': 'đợi một chút', 'app nên': 'đợi rồi gửi lại' }, n: 'App tự lo được, miễn là chờ một lúc. Nếu khách nào cũng bấm liên tục thì server càng bận thêm.' },
        { name: 'App quá cũ', s: { 'chuyện thật': 'API đã đổi', 'khách nên': 'cập nhật app', 'app nên': 'mở cửa hàng' }, n: 'Chỉ có cập nhật mới giải quyết được. Câu “thử lại” ở đây là chỉ sai đường.' }] }] },
    { t: 'Mọi lỗi rơi vào một trong ba nhóm', s: 'Ba nhóm lỗi', g: 'k', src: ['rfc-http', 'rfc-429', 'aip-error', 'tinh'], d: [`
Code của app không cần hiểu từng lỗi. Nó chỉ cần biết lỗi này thuộc nhóm nào trong ba nhóm:

- **Tự thử lại.** Lỗi do hoàn cảnh, chờ một lát thì có thể hết.
- **Hỏi khách.** Dữ liệu gửi lên có vấn đề, và chỉ khách mới sửa được.
- **Dừng.** Gửi lại y như cũ thì kết quả vẫn thế, còn khách thì không sửa được gì.

Xếp nhầm nhóm thì server là bên phải gánh. Giả sử lúc trưa có 2% lời gọi hỏng vì lỗi thuộc hai nhóm sau, mà app nào cũng tự thử thêm ba lần. Server nhận thêm ${calc('2200 * .02 * 3', '132')} lời gọi mỗi giây, và không lời gọi nào có ích.

Mã trạng thái cho bạn biết nhóm nào trong phần lớn trường hợp. Mã bắt đầu bằng 5 là lỗi phía server nên thường thử lại được. Mã bắt đầu bằng 4 là lỗi ở yêu cầu nên gửi lại y nguyên là vô ích, trừ vài mã dưới đây:

${grid('Mã|Nghĩa là|App làm gì', [
  ['400', 'Yêu cầu viết sai', '**Dừng.** Đây là lỗi trong code của app, ghi lại để sửa'],
  ['401', 'Chưa đăng nhập, hoặc phiên hết hạn', 'Đổi phiên mới rồi gửi lại một lần, xem ' + to('dang-nhap-1', 'chương 10')],
  ['403', 'Không được phép', '**Dừng**, và nói rõ là không có quyền'],
  ['404, 410', 'Không có, hoặc đã bị gỡ', 'Bỏ khỏi danh sách, không báo như một sự cố'],
  ['409, 412', 'Dữ liệu trên server đã khác', '**Hỏi khách**, kèm tình trạng mới nhất'],
  ['422', 'Đọc được nhưng nội dung không hợp lệ', '**Hỏi khách**, chỉ đúng ô phải sửa'],
  ['429', 'Gửi quá nhiều', '**Thử lại** sau khoảng thời gian server dặn'],
  ['500, 502, 503, 504', 'Server hỏng, bận, hoặc trả lời quá chậm', '**Thử lại** vài lần, nếu gửi trùng không gây hại']], 'Các mã trạng thái hay gặp, ý nghĩa và việc app nên làm')}

! Không phải lỗi nào của server cũng được gửi lại. Mã 500 cho lời gọi đặt đơn có thể tới sau khi đơn đã được ghi. Chỉ tự gửi lại khi lời gọi ấy gửi trùng không sao, hoặc đã có idempotency key.`],
      v: ['decide', { title: 'Nhận lỗi rồi thì làm gì?', nodes: {
        start: { q: 'App có nhận được mã trạng thái nào không?', y: 'bon', n: 'trung' },
        bon: { q: 'Mã bắt đầu bằng 4, và không phải 401 hay 429?', y: 'khach', n: 'trung' },
        khach: { q: 'Khách có sửa được gì không, như chọn món khác hay điền thêm ô?', y: 'hoi', n: 'dung' },
        hoi: { r: 'Hỏi khách', d: 'Chỉ đúng chỗ cần sửa và giữ nguyên những gì họ đã nhập.' },
        dung: { r: 'Dừng', d: 'Nói ngắn gọn, ghi lại dấu vết cho bạn, và để khách quay về màn hình trước.' },
        trung: { q: 'Gửi trùng có gây hại không, và lời gọi này chưa có khoá?', y: 'hoilai', n: 'thu' },
        hoilai: { r: 'Hỏi server trước', d: 'Hỏi xem việc đó đã làm chưa rồi mới quyết định. Với đặt đơn thì tốt nhất là thêm idempotency key để không rơi vào nhánh này.' },
        thu: { r: 'Tự thử lại', d: 'Chờ đúng thời gian server dặn, thử vài lần rồi thôi. Chương 36 nói kỹ nên chờ bao lâu và thử mấy lần.' } } }] },
    { t: 'Một khuôn chung cho mọi lỗi của API', s: 'Khuôn lỗi chung', g: 'c', src: ['rfc-problem', 'aip-error', 'chay'], new: { 'problem details': 'Khuôn JSON chuẩn để server báo lỗi, gồm loại lỗi, tên lỗi và mã trạng thái.' }, d: [`
Mã trạng thái chỉ nói được nhóm. Mã 409 có thể là quán đóng cửa, món đã hết, hay đơn đã bị huỷ, mà mỗi chuyện lại cần một màn hình khác nhau. App cần thêm một trường nữa trong phần thân.

Nếu mỗi API báo lỗi một kiểu thì app phải viết mỗi nơi một đoạn đọc riêng. RFC 9457 đưa ra một khuôn chung, gọi là **problem details**, và server của khoá theo đúng khuôn đó:`, http({ title: 'Hai lỗi, một khuôn', run: `{"type": "/loi/thieu-thong-tin", "title": "Đơn chưa đủ thông tin", "status": 422, "errors": [{"pointer": "#/dish", "detail": "Chưa chọn món"}]}
{"type": "/loi/quan-dong-cua", "title": "Quán đang đóng cửa", "status": 409, "shop": 5}` })`
curl localhost:8080/orders -d '{"shop": 1}'
curl localhost:8080/orders \
  -d '{"shop": 5, "dish": "Chè bưởi"}'`, `
Mỗi trường có một người đọc riêng:

- «type» là tên cố định của loại lỗi, dành cho **code**. App rẽ nhánh theo trường này.
- «title» là câu cho **người** đọc. Backend được sửa câu chữ lúc nào cũng được, nên code không nên so sánh nó.
- Phần thêm vào như «errors» hay «shop» mang dữ liệu cho app dùng, chẳng hạn «pointer» chỉ đúng ô còn thiếu.

App phải bỏ qua những trường mà nó không biết. Nhờ quy ước này, backend thêm thông tin mới vào lỗi mà bản app cũ vẫn chạy.

! Đừng chắc rằng lỗi nào cũng tới từ server của bạn. Máy đứng trước server có thể tự trả một trang lỗi bằng HTML, và lúc đó đọc JSON sẽ hỏng. Hãy đọc mã trạng thái trước, đọc phần thân sau, và nếu phần thân không đúng khuôn thì xử lý theo mã.`],
      v: ['sorter', { title: 'App nên rẽ nhánh theo gì?', ask: 'Viết code dựa vào điều này có bền không?', yes: 'Bền', no: 'Dễ hỏng', items: [
        { txt: 'Nếu «type» là «/loi/quan-dong-cua» thì hiện màn hình gợi ý quán khác.', yes: true, why: 'Tên loại lỗi là phần hai bên đã thống nhất, và không đổi theo câu chữ.' },
        { txt: 'Nếu «title» có chữ “đóng cửa” thì hiện màn hình gợi ý quán khác.', yes: false, why: 'Hôm sau ai đó sửa thành “Quán tạm nghỉ” là nhánh này chết, mà trình biên dịch không báo gì.' },
        { txt: 'Gặp «type» lạ thì xử lý theo mã trạng thái.', yes: true, why: 'Bản app cũ sẽ gặp những loại lỗi chưa có lúc nó ra đời. Mã trạng thái là lưới đỡ.' },
        { txt: 'Phần thân có trường lạ thì coi là phản hồi hỏng.', yes: false, why: 'Quy ước là bỏ qua trường lạ. Làm ngược lại thì backend không thêm được gì nữa.' }] }] },
    { t: 'Đọc mã lỗi rồi chọn việc cần làm', s: 'Từ mã ra việc', g: 'm', src: ['rfc-http', 'rfc-429', 'chay'], new: { 'retry after': 'Header server dùng để dặn app chờ bao lâu rồi hãy gửi lại.' }, d: [`
Khi bận, server có thể dặn luôn là nên quay lại sau bao lâu, bằng header «Retry-After». Bạn thử bảo server của khoá giả vờ quá tải:`, http({ title: 'Server dặn chờ 2 giây', run: `HTTP/1.1 503 Service Unavailable
Content-Type: application/problem+json
Retry-After: 2
Content-Length: 76

{"type": "/loi/qua-tai", "title": "Server đang quá tải", "status": 503}` })`
curl -i 'localhost:8080/shops?hong=ban'`, `
Cả bảng ở bước 2 gói lại được trong một hàm. Mọi lời gọi trong app dùng chung hàm này, thay vì mỗi màn hình tự đoán:`, swift({ title: 'Một hàm quyết định cho cả app', run: `503 retry(after: 2.0)
409 askUser
471 stop
599 retry(after: 1.0)` })`
enum Action { case retry(after: Double), askUser, login, stop }

func action(for status: Int, retryAfter: String?) -> Action {
    switch status {
    case 401: .login
    case 409, 412, 422: .askUser
    case 429, 500...599: .retry(after: Double(retryAfter ?? "") ?? 1)
    default: .stop              // mã 4xx lạ, gửi lại cũng vậy
    }
}

print(503, action(for: 503, retryAfter: "2"))
print(409, action(for: 409, retryAfter: nil))
print(471, action(for: 471, retryAfter: nil))
print(599, action(for: 599, retryAfter: nil))`, `
Hai dòng cuối là những mã không ai định nghĩa. Chuẩn HTTP dặn rằng gặp mã lạ thì coi như mã đầu nhóm, tức 471 xử lý như 400 và 599 xử lý như 500. Nhờ vậy, server dùng thêm mã mới mà bản app cũ vẫn làm đúng.

«Retry-After» có thể là số giây, mà cũng có thể là một ngày giờ cụ thể. Hàm trên chỉ đọc số giây, gặp ngày giờ thì chờ 1 giây. App thật nên đọc được cả hai.`],
      v: seq('Server dặn chờ bao lâu', 'app api', {
        'Nghe lời dặn': [['0>1 ask danh sách quán', 'App hỏi lúc server đang bận.', [['Số lần gọi', '1']]], ['1>0 bad 503, chờ 2 giây', 'Server từ chối ngay, và nói rõ bao giờ nên quay lại.', [['Số lần gọi', '1']]], ['0 amber chờ 2 giây', 'App giữ danh sách cũ trên màn hình và chờ.', [['Số lần gọi', '1']]], ['0>1 ask danh sách quán', 'Hết 2 giây mới gọi lại.', [['Số lần gọi', '2']]], ['1>0 ans danh sách quán', 'Server đã rảnh hơn và trả lời được.', [['Số lần gọi', '2', 1]]]],
        'Gọi lại ngay': [['0>1 ask danh sách quán', 'App hỏi lúc server đang bận.', [['Số lần gọi', '1']]], ['1>0 bad 503', 'Bị từ chối.', [['Số lần gọi', '1']]], ['0>1 ask danh sách quán', 'App gọi lại liền.', [['Số lần gọi', '2']]], ['1>0 bad 503', 'Lại bị từ chối, vì mới có vài chục ms trôi qua.', [['Số lần gọi', '2']]], ['0>1 ask danh sách quán', 'Hàng nghìn máy cùng làm thế này thì server không bao giờ rảnh ra được.', [['Số lần gọi', '3', 1]]]] }) },
    { t: 'Viết câu báo lỗi mà khách làm theo được', s: 'Câu báo cho khách', g: 'm', src: ['aip-error', 'rfc-429'], d: [`
Khách đọc câu báo lỗi trong lúc đang đói và đang vội. Một câu tốt trả lời đủ ba điều: chuyện gì xảy ra, việc của mình ra sao rồi, và giờ làm gì tiếp.

${grid('Đang viết|Nên viết', [
  ['Có lỗi xảy ra. Mã 409.', 'Quán vừa đóng cửa nên đơn chưa được đặt. Xem các quán gần đây còn mở?'],
  ['Lỗi mạng.', 'Bạn đang mất mạng. Đơn vẫn còn trong giỏ, có mạng thì bấm đặt lại.'],
  ['Dữ liệu không hợp lệ.', 'Bạn chưa chọn món. (và viền đỏ đúng ô đó)'],
  ['Hết giờ chờ, vui lòng thử lại.', 'Chưa rõ đơn đã tới quán chưa. Đang kiểm tra giúp bạn…'],
  ['Phiên bản không được hỗ trợ.', 'Bản app này đã cũ. Cập nhật mất khoảng một phút, giỏ hàng vẫn được giữ.']], 'Năm câu báo lỗi hay gặp và cách viết lại')}

Đừng đưa tên lỗi trong code hay chi tiết về server lên màn hình. Thay vào đó hiện một mã ngắn để khách đọc cho tổng đài, và ghi cùng mã đó vào nhật ký. Chương 39 sẽ dùng mã này để lần theo một yêu cầu qua nhiều máy.

Cũng có những lỗi không nên báo. Khi app tự làm mới danh sách ở phía sau mà hỏng, khách vẫn đang đọc bản cũ. Một dòng nhỏ “cập nhật lúc 10:32” là đủ, còn hộp thoại chỉ làm họ giật mình.

@ Có một lỗi trông rất lạ và chỉ app mới gặp. Khách vào Wi-Fi quán cà phê mà chưa bấm đồng ý ở trang chào, nên mọi lời gọi HTTPS đều hỏng vì chứng chỉ không khớp. Lúc này câu đúng là “Wi-Fi này cần bạn đăng nhập”, chứ không phải “server đang gặp sự cố”.

# App nội bộ có vài màn hình và mươi người dùng thì chưa cần tới khuôn lỗi chung. Mã trạng thái kèm một câu dễ hiểu là đủ. Khuôn chung bắt đầu đáng công khi có từ hai app gọi cùng một API, hoặc khi app cần rẽ nhánh theo từng loại lỗi.`],
      v: ['tabs', { title: 'Ba phần của một câu báo lỗi', tabs: [
        { name: 'Quán đóng cửa', s: { 'chuyện gì': 'quán đóng cửa', 'đơn ra sao': 'chưa đặt', 'làm gì tiếp': 'xem quán khác' }, n: '“Quán vừa đóng cửa nên đơn chưa được đặt. Xem các quán gần đây còn mở?”' },
        { name: 'Mất mạng', s: { 'chuyện gì': 'mất mạng', 'đơn ra sao': 'còn trong giỏ', 'làm gì tiếp': 'có mạng đặt lại' }, n: '“Bạn đang mất mạng. Đơn vẫn còn trong giỏ, có mạng thì bấm đặt lại.”' },
        { name: 'Hết giờ', s: { 'chuyện gì': 'chưa có trả lời', 'đơn ra sao': 'chưa rõ', 'làm gì tiếp': 'app tự kiểm tra' }, n: '“Chưa rõ đơn đã tới quán chưa. Đang kiểm tra giúp bạn…” Ở đây khách không phải làm gì, nhưng vẫn cần được cho biết.' }] }] }
  ],
  quiz: [
    { q: 'Khách đặt chè ở quán vừa đóng cửa. App nhận mã 409, tự gửi lại năm lần, rồi báo “Có lỗi xảy ra”. Sai ở đâu?', a: ['Năm lần là quá ít, nên thử lâu hơn', 'Lỗi này phải để khách chọn lại', 'Mã 409 đáng ra phải đăng nhập lại'], c: 1, g: 0, at: 2, w: 'Mã 409 nghĩa là tình trạng trên server không cho phép, và gửi lại y nguyên thì quán vẫn đóng. App nên nói rõ rồi gợi ý quán khác, thay vì bắt khách chờ năm lần thử.' },
    { q: 'App có đoạn code: nếu «title» bằng “Quán đang đóng cửa” thì mở màn hình gợi ý. Tuần sau màn hình này không bao giờ mở nữa. Vì sao?', a: ['Backend viết lại câu này cho dễ hiểu hơn', 'Backend đổi mã lỗi từ 409 thành 422', 'App mới ra đọc JSON chậm hơn bản trước'], c: 0, g: 1, at: 3, w: 'Câu cho người đọc thì ai cũng thấy mình được quyền sửa cho hay hơn. Code nên rẽ nhánh theo «type», là phần mà hai bên coi như đã chốt.' },
    { q: 'Bản app ra từ năm ngoái gặp mã 471, một mã nó chưa từng biết. Theo chuẩn HTTP thì app nên xử lý ra sao?', a: ['Coi như thành công, vì đây là mã lạ', 'Coi như mã 500 và thử lại vài lần', 'Coi như mã 400 và thôi gửi lại'], c: 2, g: 0, at: 4, w: 'Chữ số đầu cho biết nhóm. Số 4 là lỗi ở yêu cầu, nên gửi lại y nguyên sẽ nhận đúng câu trả lời ấy.' },
    { q: 'Màn hình thanh toán hiện «Error 504: Gateway Timeout». Bạn viết lại câu này cho khách, và nói app nên làm gì phía sau câu đó.', g: 2, at: 5, own: '“Chưa rõ thanh toán đã xong chưa, đang kiểm tra giúp bạn. Bạn đừng thanh toán lại nhé.” Phía sau, app hỏi server tình trạng của lần thanh toán này bằng chính mã đã gửi. Nếu đã xong thì hiện biên lai, nếu chưa thì cho khách bấm lại với cùng mã đó. Kèm một mã ngắn để khách đọc cho tổng đài nếu cần.' },
    { q: 'Lời gọi đặt đơn có gắn idempotency key và nhận về mã 503. App tự gửi lại với đúng khoá đó. Rủi ro là gì?', old: 'dat-mot-don', at: 3, a: ['Rất nhỏ, vì server nhận ra khoá', 'Có thể tạo hai đơn nếu gửi quá nhanh', 'Server sẽ trả 422 vì khoá đã dùng rồi'], c: 0, w: 'Đơn đã có thì server trả lại kết quả cũ, chưa có thì tạo mới. Mã 422 chỉ xuất hiện khi cùng khoá mà nội dung lại khác.' }
  ]
},
{
  id: 'dang-nhap', name: 'Giữ người dùng đăng nhập', sum: 'Hai loại token, cách đổi token khi mạng rớt giữa chừng, và lúc nào mới được bắt khách đăng nhập lại.',
  goals: ['Giải thích được vì sao cần hai token, và vì sao token dài chỉ dùng được một lần', 'Viết được phần đổi token trong app, chỉ đổi một lần dù nhiều lời gọi cùng hết hạn', 'Quyết định được lúc nào phải đưa khách về màn hình đăng nhập'],
  mine: 'Hỏi backend xem access token của bạn sống bao lâu và refresh token có đổi sau mỗi lần dùng không. Sau đó thử tắt mạng đúng lúc app đang đổi token, bật lại, và xem khách có bị đá ra màn hình đăng nhập không.',
  steps: [
    { t: 'Cất mật khẩu trong máy thì lộ một lần là mất hết', s: 'Vì sao cần token', g: 'v', src: ['rfc-oauth2', 'rfc-oauth', 'tinh'], new: { 'access token': 'Mã sống ngắn, app gửi kèm mọi lời gọi để chứng minh mình đã đăng nhập.', 'refresh token': 'Mã sống dài, chỉ dùng để đổi lấy access token mới.' }, d: [`
Khách đăng nhập một lần rồi muốn dùng app cả năm. Vậy app phải giữ một bằng chứng nào đó để gửi kèm mỗi lời gọi. Cách dễ nhất là lưu luôn mật khẩu và gửi nó đi mỗi lần, nhưng đó cũng là cách tệ nhất.

Người ta hay dùng chung một mật khẩu cho nhiều nơi, nên app của bạn làm lộ là khách mất luôn cả email. Mật khẩu lại không tự hết hạn. Muốn chặn một chiếc điện thoại bị mất, khách phải đổi mật khẩu và đăng nhập lại trên mọi máy khác.

Vì thế, sau khi đăng nhập, server phát cho app hai mã để thay cho mật khẩu:

- **Access token** đi kèm mọi lời gọi và chỉ sống vài phút tới một giờ. Nó đi qua nhiều nơi nên dễ lộ hơn, bù lại lộ ra thì cũng sắp hết hạn.
- **Refresh token** sống nhiều tuần, nhưng chỉ được gửi tới đúng một địa chỉ để đổi lấy access token mới. Nó ít đi ra ngoài nên khó lộ hơn.

Tách làm hai còn nhẹ cho server. Access token thường có chữ ký ngay bên trong, nên máy nào cũng tự kiểm được mà không cần hỏi database. Đổi lại, token đã phát ra thì không thu về được, và đó là lý do nó phải sống ngắn.

~ Nhân viên bưu cục đeo thẻ ra vào có ghi ngày, hết ngày là vứt. Thẻ đeo trước ngực nên ai cũng nhìn thấy, nhưng nhặt được thẻ hôm qua thì chẳng làm gì được. Còn tờ giấy để đổi thẻ mỗi sáng thì họ cất trong tủ, và chỉ đưa cho đúng một người.`],
      v: ['tabs', { title: 'Nếu bằng chứng bị lộ', tabs: [
        { name: 'Giữ mật khẩu', s: { 'thứ bị lộ': 'mật khẩu', 'bị dùng trong': 'không giới hạn', 'cách chặn': 'đổi mật khẩu' }, n: 'Kẻ lấy được mật khẩu vào được tài khoản, và có khi cả những nơi khác khách dùng chung mật khẩu đó.' },
        { name: 'Một token dài', s: { 'thứ bị lộ': 'token 60 ngày', 'bị dùng trong': 'tới 60 ngày', 'cách chặn': 'tra từng lần gọi' }, n: 'Muốn chặn sớm thì lời gọi nào server cũng phải tra xem token còn được phép không, tức là thêm một lượt hỏi database.' },
        { name: 'Hai token', s: { 'thứ bị lộ': 'access token', 'bị dùng trong': 'tối đa 15 phút', 'cách chặn': 'tự hết hạn' }, n: 'Phần hay đi ra ngoài thì sống ngắn, phần sống dài thì ít đi ra ngoài.' }] }] },
    { t: 'Đăng nhập bằng trình duyệt thay vì ô mật khẩu tự vẽ', s: 'Đăng nhập an toàn', g: 'm', src: ['rfc-native', 'rfc-pkce', 'rfc-oauth', 'chay'], new: { OAuth: 'Chuẩn để một app xin quyền thay mặt người dùng mà không bao giờ chạm vào mật khẩu của họ.', PKCE: 'Cách để app chứng minh rằng chính nó đã bắt đầu lần đăng nhập này.' }, d: [`
Khách bấm “Đăng nhập bằng Google”. Nếu app tự mở một trang web nhúng bên trong mình, app đọc được mọi phím khách gõ, kể cả mật khẩu Google. Khách không có cách nào biết app có làm thế không. Vì vậy chuẩn cho app di động yêu cầu mở **trình duyệt của hệ thống**: trên iOS là «ASWebAuthenticationSession», trên Android là «Custom Tabs».

Mọi chuyện diễn ra theo chuẩn **OAuth**. Khách đăng nhập trong trình duyệt, máy đăng nhập trả về một **mã tạm**, rồi app đem mã tạm đó đổi lấy hai token.

Mã tạm quay về app bằng một địa chỉ dạng «giaodoan://…», mà một app khác trong máy cũng có thể khai báo đúng địa chỉ ấy để hứng. **PKCE** chặn việc này. Trước khi mở trình duyệt, app tự nghĩ ra một chuỗi bí mật và chỉ gửi đi bản băm của nó. Lúc đổi mã, app mới đưa chuỗi gốc ra:`, sh({ title: 'Bản băm gửi đi trước, chuỗi gốc đưa ra sau', run: `E9Melhoa2OwvFrEMTJguCHaoeK1t8URWbuGJSstw-cM` })`
bi_mat=dBjftJeZ4CVP-mB92K27uhbUJU1p1r_wW1gFWFOEjXk

printf %s "$bi_mat" | openssl dgst -sha256 -binary |
  base64 | tr '+/' '-_' | tr -d '='`, `
Biết bản băm thì không suy ngược ra chuỗi gốc được, nên app lạ có hứng được mã tạm cũng không đổi được token. Cặp chuỗi trên lấy từ chính ví dụ trong RFC 7636, bạn chạy ra đúng dòng này là đã làm đúng.

App của chính công ty mình thì nhiều nơi vẫn vẽ ô mật khẩu riêng. Bạn nên biết là chuẩn mới không cho đổi thẳng mật khẩu lấy token theo kiểu OAuth nữa, vì cách đó khó thêm các bước như mã một lần hay khuôn mặt.`],
      v: seq('Đăng nhập qua trình duyệt', 'app web auth=Máy_đăng_nhập app2=App_lạ', {
        'Đăng nhập': [['0 amber nghĩ ra chuỗi bí mật', 'App tạo một chuỗi ngẫu nhiên cho lần đăng nhập này.', [['Bí mật nằm ở', 'chỉ trong app']]], ['0>1 ask mở trang, kèm bản băm', 'App nhờ trình duyệt mở trang đăng nhập.', [['Bí mật nằm ở', 'chỉ trong app']]], ['1>2 ask khách nhập mật khẩu', 'Khách gõ mật khẩu trong trình duyệt. App không thấy gì.', [['Bí mật nằm ở', 'chỉ trong app']]], ['2>0 ans mã tạm', 'Máy đăng nhập trả mã tạm về app.', [['Bí mật nằm ở', 'chỉ trong app']]], ['0>2 ask mã tạm và chuỗi gốc', 'App đưa chuỗi gốc ra. Máy đăng nhập băm lại, thấy khớp với lúc đầu.', [['Bí mật nằm ở', 'app và máy đăng nhập']]], ['2>0 ans hai token', 'Đăng nhập xong.', [['Bí mật nằm ở', 'không cần nữa', 1]]]],
        'Mã tạm bị hứng mất': [['0>1 ask mở trang, kèm bản băm', 'Bắt đầu như thường.', [['App lạ có', 'chưa có gì']]], ['1>2 ask khách nhập mật khẩu', 'Khách đăng nhập trong trình duyệt.', [['App lạ có', 'chưa có gì']]], ['2>3 bad mã tạm', 'App lạ khai báo trùng địa chỉ nên hứng được mã.', [['App lạ có', 'mã tạm', 1]]], ['3>2 bad mã tạm, không có chuỗi gốc', 'Nó đem mã đi đổi, nhưng không biết chuỗi bí mật.', [['App lạ có', 'mã tạm']]], ['2 safe từ chối', 'Bản băm không khớp, nên không phát token.', [['App lạ có', 'không gì dùng được', 1]]]] }) },
    { t: 'Mỗi refresh token chỉ dùng được một lần', s: 'Đổi rồi bỏ', g: 'c', src: ['rfc-oauth', 'rfc-dpop', 'chay'], new: { DPoP: 'Cách gắn token với một chìa khoá nằm trong máy, để token lộ ra cũng không dùng được ở máy khác.' }, d: [`
Refresh token sống dài, nên lộ là nguy. Trang web có server riêng để giữ bí mật, còn app thì không, vì ai cũng tải app về mở ra xem được. Vậy làm sao server biết người đang cầm token có phải là app thật không?

Cách phổ biến là bắt đổi liên tục. Mỗi lần app đưa refresh token, server trả về **cả hai token mới** và huỷ token cũ. Nếu một token đã huỷ mà lại xuất hiện, chắc chắn có hai người đang cầm nó:`, http({ title: 'Dùng lại token đã đổi', run: `{"access": "a1", "refresh": "r1", "expires_in": 900}
{"access": "a2", "refresh": "r2", "expires_in": 900}
{"type": "/loi/dang-nhap-lai", "title": "Phiên đã bị thu hồi", "status": 401}
{"type": "/loi/dang-nhap-lai", "title": "Phiên đã bị thu hồi", "status": 401}` })`
curl -X POST localhost:8080/login
curl localhost:8080/token/refresh -d '{"refresh": "r1"}'

sleep 2.1    # một lúc sau, có người đưa lại r1
curl localhost:8080/token/refresh -d '{"refresh": "r1"}'
curl localhost:8080/token/refresh -d '{"refresh": "r2"}'`, `
Lần thứ ba server từ chối, và tới «r2» còn mới tinh cũng bị từ chối theo. Lý do là server không phân biệt được ai là chủ thật. Có thể kẻ trộm đã đổi trước, còn app thật đang cầm «r1». Nó chọn cách an toàn là huỷ hết, và chủ thật đăng nhập lại.

Có một cách chặt hơn là gắn token với một chìa khoá nằm trong chip bảo mật của điện thoại. Mỗi lần gọi, app ký bằng chìa khoá ấy, nên ai lấy được token mà không có chiếc điện thoại thì cũng chịu. Cách này tên là DPoP, và thường gặp ở app ngân hàng hơn là app giao đồ ăn.`],
      v: seq('Hai người cùng cầm một token', 'app auth=Máy_đăng_nhập app2=Kẻ_trộm', {
        'Bình thường': [['0>1 ask đổi r1', 'App đưa r1.', [['Token còn dùng được', 'r1']]], ['1>0 ans a2 và r2', 'Server phát cặp mới, huỷ r1.', [['Token còn dùng được', 'r2']]], ['0>1 ask đổi r2', 'Lần sau app đưa r2.', [['Token còn dùng được', 'r2']]], ['1>0 ans a3 và r3', 'Cứ thế nối tiếp nhau.', [['Token còn dùng được', 'r3', 1]]]],
        'Token bị lấy trộm': [['2>1 bad đổi r1', 'Kẻ trộm có được r1 và đổi trước.', [['Token còn dùng được', 'r1']]], ['1>2 bad a2 và r2', 'Server chưa biết gì nên vẫn phát.', [['Token còn dùng được', 'r2']]], ['0>1 ask đổi r1', 'App thật cũng đưa r1, là token đã huỷ.', [['Token còn dùng được', 'r2']]], ['1 bad huỷ tất cả', 'Server biết có hai người cầm chung, nên huỷ cả r2.', [['Token còn dùng được', 'không còn', 1]]], ['1>0 ans mời đăng nhập lại', 'Chủ thật phải đăng nhập lại, còn kẻ trộm thì mất quyền.', [['Token còn dùng được', 'không còn', 1]]]] }) },
    { t: 'Phản hồi rớt một lần là khách bị đăng xuất', s: 'Đăng xuất oan', g: 'v', src: ['chay', 'rfc-oauth', 'cam-ds'], d: [`
Bạn ghép bước vừa rồi với chương 1 là thấy ngay vấn đề. App gửi «r1» đi đổi, server đổi xong, nhưng phản hồi rớt vì khách vào thang máy. App chưa thấy gì nên vẫn giữ «r1». Lần tới nó lại đưa «r1» ra, server tưởng là trộm, và khách bị đá về màn hình đăng nhập mà không hiểu vì sao.

Lỗi này rất khó tìm, vì nó chỉ xảy ra với mạng di động và mỗi khách chỉ bị vài tháng một lần. Cách chữa nằm ở server. Trong một khoảng ngắn sau khi đổi, thấy token cũ quay lại thì server **trả đúng cặp đã phát**, thay vì huỷ phiên:`, http({ title: 'Đổi token đúng lúc mạng rớt', run: `{"access": "a1", "refresh": "r1", "expires_in": 900}
curl báo lỗi 52
{"access": "a2", "refresh": "r2", "expires_in": 900}` })`
curl -X POST localhost:8080/login

curl 'localhost:8080/token/refresh?hong=sau' \
  -d '{"refresh": "r1"}'
echo "curl báo lỗi $?"

curl localhost:8080/token/refresh -d '{"refresh": "r1"}'`, `
Server của khoá đặt khoảng đó là 2 giây cho dễ thử. App thật nên để dài hơn thời gian chờ của lời gọi cộng với một lần gửi lại, ví dụ ${calc('10 * 2 + 10', '30')} giây nếu app chờ 10 giây.

Khoảng này cũng là một cái giá phải trả. Trong 30 giây ấy, kẻ trộm cầm «r1» cũng đổi được mà không bị phát hiện. Vì vậy đừng để nó kéo dài hàng giờ, và khi bàn với backend thì nói rõ con số cùng lý do.

Về phía app, nhận được cặp mới thì ghi ngay xuống máy rồi mới dùng. Nếu app bị tắt giữa lúc đã nhận mà chưa kịp ghi, bạn lại rơi vào đúng tình huống trên.`],
      v: seq('Vào thang máy đúng lúc đổi token', 'app auth=Máy_đăng_nhập', {
        'Không có khoảng chờ': [['0>1 ask đổi r1', 'App xin đổi token.', [['App đang giữ', 'r1']]], ['1 amber phát r2, huỷ r1', 'Server làm xong phần mình.', [['App đang giữ', 'r1']]], ['1x0 ans a2 và r2', 'Phản hồi rớt trong thang máy.', [['App đang giữ', 'r1']]], ['0>1 ask đổi r1', 'Ra khỏi thang máy, app thử lại với token duy nhất nó có.', [['App đang giữ', 'r1']]], ['1>0 bad 401, đăng nhập lại', 'Server tưởng bị lộ nên huỷ phiên. Khách không làm gì sai cả.', [['App đang giữ', 'không còn gì', 1]]]],
        'Có khoảng chờ': [['0>1 ask đổi r1', 'App xin đổi token.', [['App đang giữ', 'r1']]], ['1 amber phát r2, nhớ lại cặp này', 'Server nhớ đã phát gì cho r1.', [['App đang giữ', 'r1']]], ['1x0 ans a2 và r2', 'Phản hồi rớt.', [['App đang giữ', 'r1']]], ['0>1 ask đổi r1', 'Vài giây sau app thử lại.', [['App đang giữ', 'r1']]], ['1>0 ans a2 và r2', 'Còn trong khoảng cho phép, nên server trả lại đúng cặp cũ.', [['App đang giữ', 'r2', 1]]]] }) },
    { t: 'Mười lời gọi cùng hết hạn thì chỉ đổi một lần', s: 'Đổi chung một lần', g: 'm', src: ['rfc-oauth', 'chay'], d: [`
Khách mở app vào buổi sáng, access token đã hết hạn từ đêm qua. Màn hình chính bắn ra mười lời gọi, và cả mười đều nhận 401. Nếu lời gọi nào cũng tự đi đổi thì chín lần sau sẽ đưa ra một token đã bị huỷ, và khách lại bị đăng xuất oan.

App cần một nơi duy nhất lo việc đổi. Ai tới trước thì đi đổi, còn người tới sau thì đợi chung kết quả đó. Trong Swift, một «actor» giữ sẵn «Task» đang chạy là đủ:`, swift({ title: 'Người tới sau đợi chung kết quả', run: `mười lời gọi nhận về: ["a2"]
số lần đổi token: 1
tới muộn: a2` })`
actor Session {
    private var access = "a1"
    private var renewing: Task<String, any Error>?
    private(set) var renewals = 0

    func renew(insteadOf old: String) async throws -> String {
        if old != access { return access }   // đã có người đổi xong
        if let renewing { return try await renewing.value }
        let task = Task { try await callServer() }
        renewing = task
        defer { renewing = nil }
        return try await task.value
    }

    private func callServer() async throws -> String {
        try await Task.sleep(for: .milliseconds(50))
        renewals += 1
        access = "a\(renewals + 1)"
        return access
    }
}

let session = Session()
var received: Set<String> = []
try await withThrowingTaskGroup(of: String.self) { group in
    for _ in 1...10 {                        // cùng gặp 401
        group.addTask { try await session.renew(insteadOf: "a1") }
    }
    for try await token in group { received.insert(token) }
}
print("mười lời gọi nhận về:", received)
print("số lần đổi token:", await session.renewals)
print("tới muộn:", try await session.renew(insteadOf: "a1"))`, `
Dòng đầu của «renew» lo một trường hợp dễ quên. Có lời gọi đi chậm, nhận 401 sau khi mọi người đã đổi xong. Nó đưa token cũ ra, thấy khác token hiện tại, nên lấy luôn cái mới thay vì đổi thêm lần nữa.

Đổi xong thì mỗi lời gọi được gửi lại **đúng một lần**. Nếu token mới mà vẫn bị 401, vấn đề không nằm ở hạn dùng, và gửi tiếp chỉ tạo ra một vòng lặp.

Trên Android, bạn làm y như vậy bằng một «Mutex» của Kotlin đặt trong «Authenticator» của OkHttp.`],
      new: { OkHttp: 'Thư viện gọi mạng phổ biến nhất trên Android.', Mutex: 'Ổ khoá cho mỗi lúc chỉ một luồng việc đi qua.' },
      v: ['timeline', { title: 'Buổi sáng mở app, token đã hết hạn', unit: 'ms', tick: 50, keys: { run: 'Gọi API', wait: 'Đợi chung', other: 'Đổi token', block: 'Bị từ chối' }, modes: [
        { name: 'Ai nấy tự đổi', lanes: [{ n: 'Đơn hàng', segs: [[0, 60, '401', 'block'], [60, 80, 'đổi r1', 'other'], [140, 60, 'gọi lại', 'run']] }, { n: 'Hồ sơ', segs: [[0, 65, '401', 'block'], [65, 90, 'đổi r1', 'block']] }, { n: 'Ưu đãi', segs: [[0, 70, '401', 'block'], [70, 95, 'đổi r1', 'block']] }], note: 'Người đầu tiên đổi được. Hai người sau đưa ra r1 đã bị huỷ, nên server nghi là lộ và **huỷ cả phiên**.' },
        { name: 'Đổi chung một lần', lanes: [{ n: 'Đơn hàng', segs: [[0, 60, '401', 'block'], [60, 80, 'đổi r1', 'other'], [140, 60, 'gọi lại', 'run']] }, { n: 'Hồ sơ', segs: [[0, 65, '401', 'block'], [65, 75, 'đợi', 'wait'], [140, 60, 'gọi lại', 'run']] }, { n: 'Ưu đãi', segs: [[0, 70, '401', 'block'], [70, 70, 'đợi', 'wait'], [140, 60, 'gọi lại', 'run']] }], note: 'Một người đi đổi, hai người kia đợi. Cả ba gọi lại bằng cùng một token mới.' }] }] },
    { t: 'Cất token ở đâu, và khi nào mới đăng xuất', s: 'Cất và đăng xuất', g: 'm', src: ['ap-keychain', 'rfc-oauth', 'rfc-http'], new: { Keychain: 'Kho được mã hoá của iOS để cất mật khẩu, token và chìa khoá.', Keystore: 'Nơi Android giữ chìa khoá mã hoá, app khác không lấy ra được.' }, d: [`
Token là chìa khoá vào tài khoản, nên nơi cất phải là kho được mã hoá của hệ điều hành. Trên iOS là **Keychain**, trên Android là khoá trong Keystore dùng để mã hoá phần dữ liệu bạn tự lưu. Đừng để token trong «UserDefaults» hay một tệp thường, vì ai lấy được bản sao lưu của máy là đọc được.

Hai nơi nữa hay làm lộ token mà ít ai để ý. Một là địa chỉ web, vì địa chỉ được ghi vào nhật ký của mọi máy nó đi qua, nên token chỉ được nằm trong header. Hai là chính nhật ký của app.

Phần khó hơn là quyết định lúc nào thì đăng xuất. Bị đá ra giữa lúc đang đặt cơm là một trong những chuyện làm khách bực nhất. Chỉ có một lý do chính đáng là **server trả lời rõ rằng refresh token không còn dùng được**. Mất mạng, hết giờ chờ hay server hỏng đều chưa nói gì về phiên của khách.

@ Khi máy đăng nhập ngừng chạy, access token của mọi người lần lượt hết hạn trong 15 phút. App viết đúng sẽ giữ khách ở lại, cho xem dữ liệu trong máy và thử đổi lại sau. App viết sai sẽ đá tất cả ra ngoài, và khi máy đăng nhập sống lại thì cả triệu người cùng đăng nhập một lúc.

# App chỉ xem tin, không có tài khoản, thì không cần phần này. Nếu bạn dùng dịch vụ đăng nhập có sẵn, như của Firebase, thì thư viện của họ đã lo việc đổi và cất token. Bạn vẫn nên tắt mạng để thử hai tình huống ở bước 4 và bước 5, vì khách trách app của bạn chứ không trách thư viện.`],
      v: ['sorter', { title: 'Có nên đưa khách về màn hình đăng nhập?', ask: 'App vừa thử đổi token. Có nên đăng xuất khách không?', yes: 'Đăng xuất', no: 'Giữ lại', items: [
        { txt: 'Máy đăng nhập trả về 401 kèm loại lỗi «dang-nhap-lai».', yes: true, why: 'Server nói rõ là phiên không còn. Đây là lý do chính đáng duy nhất trong năm trường hợp.' },
        { txt: 'Lời gọi hết giờ sau 10 giây.', yes: false, why: 'Hết giờ không nói gì về phiên cả. Giữ token cũ và thử lại sau.' },
        { txt: 'Máy đăng nhập trả về 503.', yes: false, why: 'Server đang bận. Đá khách ra lúc này thì lát nữa họ phải đăng nhập lại, và server càng bận thêm.' },
        { txt: 'Khách mở app trên máy bay, access token hết hạn từ hôm qua.', yes: false, why: 'Không có mạng thì không đổi được, nhưng khách vẫn xem được dữ liệu trong máy.' },
        { txt: 'Lời gọi lấy danh sách quán nhận 403.', yes: false, why: '403 là không được phép làm việc này, còn phiên thì vẫn đúng. Đăng nhập lại cũng không có thêm quyền.' }] }] }
  ],
  quiz: [
    { q: 'Vài khách kể rằng cứ đi thang máy xong là bị đăng xuất. Refresh token của bạn chỉ dùng được một lần. Nguyên nhân dễ xảy ra nhất là gì?', a: ['Phản hồi mang token mới bị rớt, app gửi lại token cũ', 'Mạng yếu làm token hết hạn sớm hơn bình thường', 'Thang máy chặn sóng nên app xoá token'], c: 0, g: 0, at: 4, w: 'Server đã đổi xong còn app thì không biết. Cho server nhận lại token vừa đổi trong khoảng vài chục giây, và trả đúng cặp đã phát, là hết lỗi này.' },
    { q: 'Sáng nào mở app cũng có lúc bị đăng xuất. Nhật ký cho thấy tám lời gọi cùng đổi token trong một phần mười giây. Sửa ở đâu?', a: ['Tăng thời gian sống của access token lên', 'Cho cả tám lời gọi đợi chung một lần đổi', 'Bỏ hẳn refresh token, chỉ dùng một loại'], c: 1, g: 1, at: 5, w: 'Token sống lâu hơn chỉ làm lỗi thưa đi. Khi chỉ có một lần đổi, bảy lời gọi kia nhận chung kết quả và không ai đưa ra token đã huỷ.' },
    { q: 'Khách mở app trong hầm để xe. Access token đã hết hạn, app không gọi được máy đăng nhập. Màn hình nên hiện gì?', a: ['Màn hình đăng nhập, vì phiên đã hết hạn', 'Màn hình báo lỗi kèm nút thử lại', 'Đơn hàng đang có trong máy, có sóng rồi tính'], c: 2, g: 2, at: 6, w: 'Không có mạng không có nghĩa là phiên sai. Dữ liệu trong máy vốn là của chính khách này, nên cứ cho xem, và đổi token khi có sóng.' },
    { q: 'Quản lý hỏi “sao không cho token sống một năm, khỏi phải đổi qua đổi lại?”. Bạn trả lời sao cho người không làm kỹ thuật cũng hiểu?', g: 0, at: 1, own: 'Token giống thẻ ra vào, ai nhặt được cũng dùng được. Thẻ có hạn một năm mà lộ thì người nhặt vào được cả năm, và mình khó thu lại. Nên mình phát thẻ 15 phút để dùng hằng ngày, còn tờ giấy đổi thẻ thì cất kỹ và chỉ dùng được một lần. Khách không phải làm gì thêm vì app tự đổi ở phía sau, họ vẫn đăng nhập một lần rồi dùng cả năm.' },
    { q: 'Lời gọi đặt đơn bị 401. App đổi token xong rồi gửi lại lời gọi đó. Idempotency key nên thế nào?', old: 'dat-mot-don', at: 5, a: ['Sinh khoá mới, vì token đã đổi', 'Dùng lại khoá cũ của giỏ hàng này', 'Bỏ khoá đi, vì lần đầu đã bị từ chối'], c: 1, w: 'Khoá đi theo ý định của khách, không theo lần gửi hay theo token. Vẫn là giỏ hàng đó thì vẫn là khoá đó.' }
  ]
},
{
  id: 'doi-api', name: 'Đổi API khi bản app cũ vẫn còn người dùng', sum: 'Thay đổi nào an toàn, thay đổi nào làm hỏng app cũ, và cách đi từ bản cũ sang bản mới mà không ai bị bỏ rơi.',
  goals: ['Nhận ra được thay đổi nào của API làm hỏng bản app cũ', 'Viết được app bỏ qua trường lạ và giá trị lạ', 'Lên được kế hoạch đổi API qua nhiều bản app, tới lúc tắt bản cũ'],
  mine: 'Tìm một «enum» trong app của bạn được đọc thẳng từ JSON. Thử đưa vào một giá trị chưa có trong «enum» và xem màn hình ra sao. Rồi hỏi backend xem hiện có bao nhiêu phiên bản app đang gọi tới API.',
  steps: [
    { t: 'Backend đổi tên một trường, app cũ hiện màn hình trắng', s: 'App cũ bị hỏng', g: 'v', src: ['stripe-ver', 'aip-compat', 'chay'], d: [`
Từ chương 6 tới giờ, bạn và backend đã chốt xong cách gọi, cách phân trang và cách báo lỗi. Rồi một buổi chiều, backend thấy trường «status» đặt tên chưa khéo nên đổi thành «state». Trang web được sửa cùng lúc, thử thấy ổn, và mọi người ra về. Tối đó tổng đài nhận hàng trăm cuộc gọi báo màn hình đơn hàng trắng trơn.`, swift({ title: 'Bản app cũ đọc phản hồi mới', run: `trước khi đổi → moi
sau khi đổi → thiếu trường status` })`
struct Order: Decodable { let id: Int; let status: String }

let before = Data(#"{"id": 88, "status": "moi"}"#.utf8)
let after = Data(#"{"id": 88, "state": "moi"}"#.utf8)

for (name, body) in [("trước", before), ("sau", after)] {
    do {
        let order = try JSONDecoder().decode(Order.self, from: body)
        print(name, "khi đổi →", order.status)
    } catch DecodingError.keyNotFound(let key, _) {
        print(name, "khi đổi → thiếu trường", key.stringValue)
    }
}`, `
Trang web không gặp chuyện này vì ai mở trang cũng tải về bản mới nhất. Bản app thì nằm trong máy của khách. Bạn sửa xong còn phải đợi duyệt, rồi đợi từng người cập nhật, mà có người tắt cập nhật tự động, có người máy cũ quá không lên được bản mới.

Kết quả là lúc nào cũng có vài phiên bản app cùng gọi tới một server. Bạn hãy coi API như ổ cắm điện trên tường. Đồ điện mới ra hằng năm, nhưng không ai đổi hình cái ổ cắm, vì trong nhà còn bao nhiêu món đồ cũ đang cắm vào đó.

! Một trường thiếu làm hỏng cả danh sách, chứ không chỉ hỏng một dòng. «JSONDecoder» gặp lỗi ở một phần tử là bỏ luôn cả mảng, nên khách có 20 đơn mà chỉ một đơn lạ là màn hình trống không.`],
      v: ['timeline', { title: 'Đổi API vào ngày 0', unit: 'ngày', tick: 10, keys: { run: 'Dùng được', block: 'Bị hỏng', wait: 'Đợi bản mới' }, modes: [
        { name: 'Đổi thẳng tên trường', lanes: [{ n: 'Trang web', segs: [[0, 60, 'mở lại trang là có bản mới', 'run']] }, { n: 'Khách cập nhật ngay', segs: [[0, 3, '', 'block'], [3, 57, 'dùng bản mới', 'run']] }, { n: 'Khách để máy vậy', segs: [[0, 60, 'màn hình trắng suốt', 'block']] }], note: 'Số ngày là minh hoạ. Người cập nhật sớm nhất cũng phải chịu vài ngày, vì bản sửa còn đợi duyệt.' },
        { name: 'Thêm trường mới, giữ trường cũ', lanes: [{ n: 'Trang web', segs: [[0, 60, 'dùng trường mới', 'run']] }, { n: 'Khách cập nhật ngay', segs: [[0, 3, 'cũ', 'run'], [3, 57, 'dùng trường mới', 'run']] }, { n: 'Khách để máy vậy', segs: [[0, 60, 'vẫn đọc trường cũ', 'run']] }], note: 'Server trả cả hai trường trong một thời gian. Không ai bị hỏng, và cũng không ai phải vội.' }] }] },
    { t: 'Thêm thì an toàn, bớt hoặc đổi thì hỏng', s: 'Đổi gì thì hỏng', g: 'k', src: ['aip-compat', 'stripe-ver', 'ms-api'], d: [`
Khi backend báo sắp đổi API, bạn chỉ cần hỏi một câu là “bản app từ ba tháng trước còn chạy không?”. Phần lớn trường hợp trả lời được theo một quy tắc: thêm thì an toàn, còn bớt đi, đổi tên hay đổi kiểu thì hỏng.

${grid('Thay đổi|App cũ|Làm sao cho an toàn', [
  ['Thêm trường vào phản hồi', 'Chạy bình thường', 'Miễn là app bỏ qua trường lạ'],
  ['Bỏ hoặc đổi tên trường trong phản hồi', '**Hỏng**', 'Thêm tên mới, giữ tên cũ một thời gian'],
  ['Đổi kiểu, như số thành chuỗi', '**Hỏng**', 'Thêm trường mới có kiểu mới'],
  ['Thêm giá trị vào danh sách trạng thái', '**Hỏng** nếu app không chừa đường', 'App đọc giá trị lạ thành “chưa biết”'],
  ['Thêm trường bắt buộc vào yêu cầu', '**Hỏng**', 'Để không bắt buộc, kèm giá trị mặc định'],
  ['Danh sách bắt đầu chia trang', '**Sai lặng lẽ**', 'Không có tham số trang thì trả đủ như cũ']], 'Sáu kiểu thay đổi API, ảnh hưởng tới app cũ và cách làm an toàn')}

Dòng cuối nguy hiểm nhất vì không ai thấy lỗi. App cũ xin danh sách quán, nhận về 20 quán đầu và tưởng là hết. Không có dòng lỗi nào trong nhật ký, chỉ có những quán từ thứ 21 trở đi tự nhiên vắng khách.

Đổi **ý nghĩa** cũng là đổi, dù tên và kiểu vẫn y nguyên. Trường «fee» đang tính bằng đồng mà đổi sang nghìn đồng thì app cũ đọc vẫn ngon lành, rồi hiện phí giao 15 đồng.`],
      v: ['sorter', { title: 'App bản cũ còn chạy không?', ask: 'Bản app từ ba tháng trước gặp thay đổi này thì có sao không?', yes: 'Vẫn chạy', no: 'Bị hỏng', items: [
        { txt: 'Phản hồi của đơn hàng có thêm trường «tip».', yes: true, why: '«JSONDecoder» bỏ qua trường mà kiểu dữ liệu không khai báo, nên app cũ không hề hay biết.' },
        { txt: 'Trường «price» đổi từ số «45000» thành chuỗi «"45.000 đ"».', yes: false, why: 'Kiểu dữ liệu khai báo là số, gặp chuỗi là đọc hỏng cả đơn.' },
        { txt: 'Đơn hàng có thêm trạng thái mới là “chờ khách xác nhận”.', yes: false, why: 'Nếu app đọc thẳng vào «enum» thì giá trị lạ làm hỏng cả danh sách. Bước sau chữa chuyện này.' },
        { txt: 'Lời gọi đặt đơn giờ bắt buộc phải có số điện thoại người nhận.', yes: false, why: 'App cũ không biết để mà gửi, nên mọi đơn từ app cũ đều bị từ chối.' },
        { txt: 'Thêm hẳn một API mới để đánh giá shipper.', yes: true, why: 'App cũ không gọi tới nó nên không bị ảnh hưởng.' }] }] },
    { t: 'Viết app chịu được dữ liệu của tương lai', s: 'Chừa đường cho cái lạ', g: 'm', src: ['aip-compat', 'rfc-problem', 'chay'], d: [`
Bản app bạn phát hành hôm nay sẽ gặp những phản hồi chưa ai nghĩ ra. Trường lạ thì Swift bỏ qua sẵn rồi. Phần phải tự lo là **giá trị lạ**, vì một «enum» đọc thẳng từ chuỗi sẽ ném lỗi khi gặp trường hợp nó không biết.

Cách làm là chừa sẵn một trường hợp cho những gì chưa biết, và giữ lại chuỗi gốc để còn ghi nhật ký:`, swift({ title: 'Một enum không sợ giá trị lạ', run: `88 cooking
89 unknown("cho-robot-giao")` })`
enum Status: Decodable {
    case new, cooking, delivering, unknown(String)

    init(from decoder: any Decoder) throws {
        let raw = try decoder.singleValueContainer().decode(String.self)
        self = switch raw {
        case "moi": .new
        case "dang-nau": .cooking
        case "dang-giao": .delivering
        default: .unknown(raw)      // ra đời sau bản app này
        }
    }
}
struct Order: Decodable { let id: Int; let status: Status }

let body = Data("""
[{"id": 88, "status": "dang-nau", "tip": 5000},
 {"id": 89, "status": "cho-robot-giao"}]
""".utf8)
for order in try JSONDecoder().decode([Order].self, from: body) {
    print(order.id, order.status)
}`, `
Danh sách vẫn đọc được trọn vẹn. Với đơn 89, màn hình hiện một câu trung tính như “Đang xử lý”, kèm lời mời cập nhật app để xem chi tiết.

Tốt hơn nữa là server gửi kèm luôn câu để hiện. App cần «status» để quyết định, còn chữ trên màn hình thì lấy từ trường «status_text». Khi có trạng thái mới, app cũ vẫn hiện đúng chữ dù không hiểu nó nghĩa là gì.

! Đừng biến mọi trường thành không bắt buộc cho chắc ăn. Lúc đó thiếu mã đơn app cũng im lặng nhận, rồi hỏng ở một màn hình khác xa hơn. Trường nào không có thì màn hình vô nghĩa, cứ để bắt buộc.`],
      v: ['tabs', { title: 'Đơn 89 mang trạng thái chưa ai biết', tabs: [
        { name: 'Enum đọc thẳng', s: { 'đơn 88': 'không hiện', 'đơn 89': 'không hiện', 'khách thấy': 'màn hình trắng' }, n: 'Một giá trị lạ làm hỏng cả mảng. Đơn 88 không có lỗi gì mà cũng biến mất theo.' },
        { name: 'Bỏ qua dòng lạ', s: { 'đơn 88': 'đang nấu', 'đơn 89': 'không hiện', 'khách thấy': 'thiếu một đơn' }, n: 'Đỡ hơn, nhưng khách vừa đặt đơn 89 mà không thấy đâu, nên họ sẽ đặt lại.' },
        { name: 'Có trường hợp chưa biết', s: { 'đơn 88': 'đang nấu', 'đơn 89': 'đang xử lý', 'khách thấy': 'đủ hai đơn' }, n: 'Khách thấy đủ đơn. Chi tiết của đơn 89 thì mời họ cập nhật app để xem.' }] }] },
    { t: 'Server phục vụ nhiều phiên bản cùng lúc', s: 'Nhiều phiên bản', g: 'c', src: ['stripe-ver', 'ms-api', 'chay'], d: [`
Có lúc bạn buộc phải đổi theo kiểu làm hỏng app cũ. Khi đó server phải biết ai đang hỏi để trả lời theo cách người đó hiểu. App gửi kèm số phiên bản trong header, và server của khoá đang làm đúng như vậy:`, http({ title: 'Cùng một đơn, hai bản app', run: `{"id": 88, "shop": 1, "dish": "Phở tái", "status": "moi", "version": 1}
app bản 3:
{"id": 88, "shop": 1, "dish": "Phở tái", "status": "moi", "version": 1}
app bản 2:
{"id": 88, "state": "MOI"}` })`
curl localhost:8080/orders -d '{"shop": 1, "dish": "Phở tái"}'

echo "app bản 3:"
curl localhost:8080/orders/88 -H 'App-Version: 3.1'
echo "app bản 2:"
curl localhost:8080/orders/88 -H 'App-Version: 2.4'`, `
Cách hay gặp là đặt số vào địa chỉ, như «/v1/orders» và «/v2/orders». Dễ hiểu, nhưng mỗi lần lên số là phải viết lại cả bộ, và rồi hai bộ code cứ sống song song.

Stripe làm khác. Bên trong server chỉ có **một bản mới nhất**. Mỗi lần có thay đổi làm hỏng app cũ, họ viết một đoạn nhỏ biết cách đổi từ bản mới về bản ngay trước đó. Khách ở bản nào thì phản hồi đi qua lần lượt từng đoạn cho tới bản ấy. Theo bài viết của họ, cách này đã đỡ được gần một trăm lần đổi trong sáu năm, và khách từ năm 2011 vẫn gọi được.

Điều đáng học nằm ở chỗ code chính không có dòng «if» nào về phiên bản. Muốn bỏ một bản cũ thì chỉ cần xoá đúng đoạn đổi của nó.`],
      v: sys('Phản hồi đi ngược về phiên bản của app', 'app1=App_bản_1 app2=App_bản_2 app3=App_bản_3 / turn1=Đổi_về_bản_1 turn2=Đổi_về_bản_2 api', 'api-app3 api-turn2 turn2-app2 turn2-turn1 turn1-app1', {
        'App bản 3 hỏi': [['App hỏi đơn 88 và gửi kèm số phiên bản của mình.', 'app3>api ask bản 3', { dim: 'turn1 turn2 app1 app2' }], ['Server luôn làm việc với bản mới nhất, nên app mới nhận thẳng, không qua đoạn đổi nào.', 'api>app3 ans status', { dim: 'turn1 turn2 app1 app2' }]],
        'App bản 2 hỏi': [['Server tạo phản hồi theo bản 3 trước.', 'api>turn2 data status', { dim: 'turn1 app1 app3' }], ['Đoạn đổi thứ nhất biết cách biến bản 3 thành bản 2.', 'turn2>app2 ans state', { dim: 'turn1 app1 app3' }]],
        'App bản 1 hỏi': [['Vẫn bắt đầu từ bản mới nhất.', 'api>turn2 data bản 3', { dim: 'app2 app3' }], ['Lùi một bước về bản 2.', 'turn2>turn1 data bản 2', { dim: 'app2 app3' }], ['Lùi thêm một bước nữa là tới bản 1. Mỗi đoạn chỉ cần biết bản ngay trước nó.', 'turn1>app1 ans bản 1', { dim: 'app2 app3' }]] }) },
    { t: 'Dọn bản cũ: đo trước, báo sau, rồi mới tắt', s: 'Tắt bản cũ', g: 'm', src: ['rfc-dep', 'rfc-sunset', 'and-update', 'owasp', 'chay', 'tinh'], d: [`
Giữ bản cũ mãi thì cũng không được. Mỗi bản là thêm code phải thử, và những API bị bỏ quên là nơi kẻ xấu rất thích tìm tới, vì không ai còn vá lỗi cho chúng. Muốn tắt êm thì đi bốn bước:

- **Thêm bản mới chạy song song.** App mới dùng trường mới, app cũ dùng trường cũ.
- **Đo.** Đếm mỗi ngày còn bao nhiêu lời gọi từ từng bản app. Bạn phải biết là 0,3% hay 12% rồi mới quyết định được. Với hai triệu người dùng, một bên là ${calc('2e6 * .003', '6.000')} người, bên kia là ${calc('2e6 * .12', '240.000')} người.
- **Báo.** Server gắn vào phản hồi hai header, một nói API này đã cũ từ ngày nào, một nói bao giờ sẽ tắt. App thấy thì nhắc khách cập nhật.
- **Tắt.** Khi số người còn lại đủ nhỏ, bắt những bản quá cũ phải cập nhật, rồi mới xoá code.`, http({ title: 'Server báo trước ngày tắt', run: `Deprecation: @1767225600
Sunset: Fri, 01 Jan 2027 00:00:00 GMT` })`
curl localhost:8080/orders -o /dev/null \
  -d '{"shop": 1, "dish": "Phở tái"}'

curl -i localhost:8080/orders/88 -H 'App-Version: 2.4' |
  grep -E 'Deprecation|Sunset'`, `
Số «1767225600» là số giây tính từ năm 1970, ứng với ngày 1 tháng 1 năm 2026. Từ ngày đó API này được coi là cũ, và một năm sau thì tắt.

Bắt cập nhật là việc phải chuẩn bị **từ bản đầu tiên**. App hỏi server lúc mở lên xem bản của mình còn được dùng không, và nếu không thì hiện màn hình mời cập nhật. Bản app nào thiếu phần hỏi đó thì về sau bạn không có cách nào nói chuyện với nó. Android có sẵn «In-App Updates» cho việc này, còn iOS thì bạn tự làm và dẫn khách sang App Store. Chương 42 nói kỹ hơn.

@ App cũ gọi vào một API đã tắt thì thường nhận 404 hoặc 410, và nếu bạn không xử lý thì khách thấy một màn hình trống khó hiểu. Khi tắt, hãy để địa chỉ cũ trả về một loại lỗi riêng kèm mã 410, để app biết mà mời cập nhật.

# API chỉ có trang web của chính bạn gọi thì sửa hai bên cùng lúc là xong, khỏi cần phiên bản. App nội bộ mà công ty đẩy bản mới xuống mọi máy trong một ngày cũng vậy. Phần này chỉ đáng công khi bạn không điều khiển được lúc nào khách cập nhật.`],
      new: { deprecation: 'Tình trạng vẫn dùng được nhưng đã bị coi là cũ, nên chuyển sang bản mới.', sunset: 'Ngày mà một API sẽ ngừng hoạt động.' },
      v: ['decide', { title: 'Tắt bản cũ được chưa?', nodes: {
        start: { q: 'Bạn có đếm được mỗi ngày còn bao nhiêu lời gọi từ bản cũ không?', y: 'con', n: 'do' },
        do: { r: 'Chưa, đo đã', d: 'Gắn số phiên bản vào mọi lời gọi rồi đếm trong vài tuần. Không có số thì mọi quyết định đều là đoán.' },
        con: { q: 'Số người còn dùng bản cũ có đáng kể không?', y: 'len', n: 'tat' },
        len: { q: 'Những người đó có lên bản mới được không, hay máy họ quá cũ?', y: 'nhac', n: 'giu' },
        nhac: { r: 'Báo ngày tắt và nhắc cập nhật', d: 'Đặt hai header, hiện lời nhắc trong app, và đợi thêm. Đo lại sau vài tuần.' },
        giu: { r: 'Giữ thêm cho nhóm đó', d: 'Bản cũ nên chỉ còn các việc chính như xem đơn và đặt đơn. Tắt ngang là mất hẳn những khách này.' },
        tat: { r: 'Tắt, và để lại lời nhắn', d: 'Địa chỉ cũ trả mã 410 kèm loại lỗi riêng, để app còn sót lại biết đường mời cập nhật.' } } }] }
  ],
  quiz: [
    { q: 'Backend muốn đổi «price» từ số «45000» thành một khối có số tiền và loại tiền. Làm thế nào để app cũ không hỏng?', a: ['Thêm trường mới bên cạnh, giữ nguyên «price»', 'Đổi luôn, rồi phát hành app mới cùng ngày', 'Trả «price» dạng chuỗi để đọc kiểu gì cũng được'], c: 0, g: 0, at: 2, w: 'Phát hành cùng ngày không có nghĩa là khách cập nhật cùng ngày. Trường mới nằm cạnh trường cũ thì bản nào đọc phần bản đó hiểu.' },
    { q: 'Hôm nay có đơn đầu tiên mang trạng thái “chờ robot giao”. Bản app cũ mở danh sách thì trắng cả màn hình, dù khách có 20 đơn. Vì sao?', a: ['App cũ vẫn giữ phản hồi của hôm qua', 'Một giá trị lạ làm hỏng việc đọc cả mảng', 'Server gửi thiếu đơn cho bản app cũ'], c: 1, g: 1, at: 3, w: '«enum» đọc thẳng từ chuỗi sẽ ném lỗi khi gặp giá trị nó không có, và lỗi ở một phần tử làm hỏng cả mảng. Chừa một trường hợp “chưa biết” là đủ.' },
    { q: 'Bạn muốn tắt API cũ. Số liệu cho thấy còn 4% lời gọi từ bản cũ, phần lớn là shipper dùng điện thoại không lên được iOS mới. Nên làm gì?', a: ['Tắt luôn, vì 4% là số nhỏ', 'Hiện màn hình bắt cập nhật cho nhóm này', 'Giữ bản cũ cho họ, chỉ để lại việc chính'], c: 2, g: 2, at: 5, w: 'Nhóm này có muốn cũng không cập nhật được, nên bắt cập nhật là đuổi họ đi. Mất 4% khách thì còn đỡ, mất 4% shipper thì giờ trưa thiếu người giao.' },
    { q: 'Backend muốn thêm trường bắt buộc “số nhà” vào lời gọi đặt đơn từ tuần sau. Bạn đề nghị cách làm khác thế nào, và cần mấy bước?', g: 2, at: 5, own: 'Để trường mới không bắt buộc trước đã. Server nhận đơn không có số nhà như cũ, và tự lấy từ địa chỉ dạng chữ nếu tách được. App bản mới gửi thêm số nhà. Sau đó đếm xem còn bao nhiêu đơn thiếu trường này theo từng bản app. Khi chỉ còn rất ít thì nhắc cập nhật, rồi mới chuyển thành bắt buộc, và trả một loại lỗi riêng để app cũ biết mà mời khách cập nhật.' },
    { q: 'API danh sách quán xưa nay trả hết 80 quán. Tuần này nó bắt đầu trả mỗi lần 20 quán kèm «next». Khách dùng bản app cũ sẽ thấy gì?', old: 'phan-trang', at: 3, a: ['Đủ 80 quán, vì app tự xin tiếp', 'Chỉ 20 quán, nhìn vẫn như thường', 'Màn hình lỗi, vì «next» là trường lạ'], c: 1, w: 'App cũ không biết có «next», nên coi 20 quán là tất cả. Đây là lý do API danh sách nên có phân trang ngay từ bản đầu tiên.' }
  ]
});

three('goi-api-4', 'ai chọn trường', 'trên dây', 'địa chỉ');
three('dat-mot-don-5', 'bấm vội hai lần', 'app tự gửi lại', 'tối đặt tiếp');
three('bao-loi-1', 'chuyện thật', 'khách nên', 'app nên');
three('bao-loi-5', 'chuyện gì', 'đơn ra sao', 'làm gì tiếp');
three('dang-nhap-1', 'thứ bị lộ', 'bị dùng trong', 'cách chặn');
three('doi-api-3', 'đơn 88', 'đơn 89', 'khách thấy');

Object.assign(EX, {
'goi-api': [
  ex('Đếm số lời gọi của một màn hình', [EASY, 0], `
Màn hình danh sách đơn đang gọi 21 lần. Bạn sửa hàm «open» để chỉ còn hai lần gọi, mà vẫn in ra đủ tên quán.`,
    'Gom các mã quán lại, bỏ mã trùng, rồi hỏi một lần cho tất cả.', `
Hai mươi đơn chỉ thuộc năm quán, nên gom mã lại rồi hỏi một lần là đủ. Cách tốt hơn nữa là để API đơn hàng trả luôn tên quán, lúc đó chỉ còn một lời gọi. Bạn chọn cách nào tuỳ vào việc có sửa được server hay không.`, swift({ now: 'gọi 21 lần, 20 dòng' })`
final class Api {
    private(set) var calls = 0
    func orders() -> [Int] { calls += 1; return (0..<20).map { $0 % 5 + 1 } }
    func shop(_ id: Int) -> String { calls += 1; return "Quán \(id)" }
    func shops(_ ids: Set<Int>) -> [Int: String] {
        calls += 1
        return Dictionary(uniqueKeysWithValues: ids.map { ($0, "Quán \($0)") })
    }
}

func open(_ api: Api) -> [String] {
    api.orders().map { api.shop($0) }     // mỗi đơn một lần hỏi
}

let api = Api()
let rows = open(api)
print("gọi \(api.calls) lần, \(rows.count) dòng")`, swift({ run: 'gọi 2 lần, 20 dòng' })`
final class Api {
    private(set) var calls = 0
    func orders() -> [Int] { calls += 1; return (0..<20).map { $0 % 5 + 1 } }
    func shop(_ id: Int) -> String { calls += 1; return "Quán \(id)" }
    func shops(_ ids: Set<Int>) -> [Int: String] {
        calls += 1
        return Dictionary(uniqueKeysWithValues: ids.map { ($0, "Quán \($0)") })
    }
}

func open(_ api: Api) -> [String] {
    let ids = api.orders()
    let names = api.shops(Set(ids))
    return ids.map { names[$0] ?? "Quán \($0)" }
}

let api = Api()
let rows = open(api)
print("gọi \(api.calls) lần, \(rows.count) dòng")`),
  ex('Viết API cho app của quán', [MID, 1], `
App dành cho quán có bốn việc: xem đơn đang chờ, nhận hoặc từ chối một đơn, báo đã nấu xong, và tạm tắt một món đã hết. Bạn viết ra giấy các lời gọi API, gồm phương thức, địa chỉ và phản hồi. Mỗi việc gửi trùng hai lần thì có sao không?`,
    'Trạng thái của đơn chỉ đi theo một chiều. Thử nghĩ xem bạn gửi “việc cần làm” hay gửi “trạng thái muốn có”.', `
Một cách làm:

- «GET /shops/1/orders?status=moi» trả danh sách đơn và cách lấy trang sau.
- «PATCH /orders/88» với trạng thái “đang nấu” là nhận đơn, với trạng thái “từ chối” kèm lý do là không nhận. Trả về đơn sau khi sửa.
- «PATCH /orders/88» với trạng thái “đã nấu xong”.
- «PATCH /shops/1/menu/12» với trường còn hàng là không.

Cả bốn đều nói trạng thái muốn có, nên gửi trùng không gây hại. Chỗ cần bàn thêm là khi quán bấm nhận một đơn mà khách vừa huỷ. Server nên trả mã 409 kèm trạng thái mới nhất, để app hiện “khách đã huỷ đơn này”.`),
  ex('Một phần hỏng thì vẫn hiện phần còn lại', [HARD, 0], `
Màn hình đơn hàng gom ba phần: đơn, tên quán và vị trí shipper. Hiện chỉ cần phần vị trí hỏng là cả màn hình báo lỗi. Bạn sửa «load» để đơn là phần bắt buộc, còn hai phần kia hỏng thì vẫn hiện được màn hình.`,
    'Phần nào không bắt buộc thì để kiểu «Optional», và dùng «try?» đúng ở những phần đó.', `
Bạn phải chọn phần nào là bắt buộc. Không có đơn thì màn hình vô nghĩa nên cứ để lỗi ném ra, còn thiếu vị trí thì chỉ ẩn bản đồ. Dùng «try?» cho tất cả lại là sai theo hướng ngược lại, vì khách sẽ thấy một màn hình trống mà không biết là đang lỗi.

Ba lời gọi vẫn chạy cùng lúc nhờ «async let», nên không chậm hơn trước.`, swift({ now: 'lỗi cả màn hình' })`
struct Screen { let order: String; let shop: String?; let rider: String? }

func fetch(_ part: String) async throws -> String {
    try await Task.sleep(for: .milliseconds(20))
    if part == "vị trí" { throw URLError(.timedOut) }
    return part
}

func load() async throws -> Screen {
    async let order = fetch("đơn 88")
    async let shop = fetch("Phở Góc Phố")
    async let rider = fetch("vị trí")
    return try await Screen(order: order, shop: shop, rider: rider)
}

do {
    let screen = try await load()
    print(screen.order, screen.shop ?? "?", screen.rider ?? "chưa có vị trí")
} catch {
    print("lỗi cả màn hình")
}`, swift({ run: 'đơn 88 Phở Góc Phố chưa có vị trí' })`
struct Screen { let order: String; let shop: String?; let rider: String? }

func fetch(_ part: String) async throws -> String {
    try await Task.sleep(for: .milliseconds(20))
    if part == "vị trí" { throw URLError(.timedOut) }
    return part
}

func load() async throws -> Screen {
    async let order = fetch("đơn 88")
    async let shop = fetch("Phở Góc Phố")
    async let rider = fetch("vị trí")
    return try await Screen(order: order,           // bắt buộc
                            shop: try? shop, rider: try? rider)
}

do {
    let screen = try await load()
    print(screen.order, screen.shop ?? "?", screen.rider ?? "chưa có vị trí")
} catch {
    print("lỗi cả màn hình")
}`)],
'dat-mot-don': [
  ex('Đổi lệnh đảo thành trạng thái', [EASY, 0], `
Nút tim đang gửi lệnh đảo. Phản hồi của lần đầu bị rớt nên app gửi lại, và kết quả là quán bị bỏ thích. Bạn sửa server lẫn lời gọi để gửi mấy lần cũng ra “đã thích”.`,
    'Lời gọi nên mang theo trạng thái khách muốn thấy sau khi bấm.', `
Khách nhìn thấy tim trống và bấm vào, tức là họ muốn “thích”. Gửi đúng ý muốn đó thì gửi lại bao nhiêu lần cũng không sao, và cũng không cần khoá nào cả.`, swift({ now: 'đã thích: false' })`
struct Likes {
    private var shops: Set<Int> = []
    mutating func toggle(_ shop: Int) {
        if shops.remove(shop) == nil { shops.insert(shop) }
    }
    func has(_ shop: Int) -> Bool { shops.contains(shop) }
}

var server = Likes()
server.toggle(1)      // lần đầu, phản hồi bị rớt
server.toggle(1)      // app gửi lại
print("đã thích:", server.has(1))`, swift({ run: 'đã thích: true' })`
struct Likes {
    private var shops: Set<Int> = []
    mutating func set(_ shop: Int, liked: Bool) {
        if liked { shops.insert(shop) } else { shops.remove(shop) }
    }
    func has(_ shop: Int) -> Bool { shops.contains(shop) }
}

var server = Likes()
server.set(1, liked: true)      // lần đầu, phản hồi bị rớt
server.set(1, liked: true)      // app gửi lại
print("đã thích:", server.has(1))`),
  ex('Khoá sinh sai chỗ', [MID, 1], `
Hàm «place» tự gửi lại tối đa ba lần, và có gửi kèm khoá. Vậy mà mạng rớt hai lần là có ba đơn. Bạn tìm chỗ sai và sửa để chỉ còn một đơn.`,
    'Đếm xem «UUID()» được gọi mấy lần.', `
Khoá sinh bên trong vòng lặp nên mỗi lần gửi mang một khoá mới, và server thấy ba việc khác nhau. Đưa khoá ra khỏi vòng lặp là hết lỗi này.

Trong app thật thì còn phải đưa ra xa hơn nữa, tới tận giỏ hàng. Nếu khoá sinh ở đầu hàm «place» thì khách bấm hai lần vẫn thành hai đơn.`, swift({ now: 'số đơn: 3' })`
func place(_ dish: String, on server: FakeServer) -> Int? {
    for _ in 1...3 {
        let key = UUID().uuidString
        if let id = server.post(dish, key: key) { return id }
    }
    return nil
}

let server = FakeServer(lost: 2)
_ = place("Phở tái", on: server)
print("số đơn:", server.orders.count)`, swift({ run: 'số đơn: 1' })`
func place(_ dish: String, key: String, on server: FakeServer) -> Int? {
    for _ in 1...3 {
        if let id = server.post(dish, key: key) { return id }
    }
    return nil
}

let server = FakeServer(lost: 2)
let key = UUID().uuidString        // sinh cùng lúc với giỏ hàng
_ = place("Phở tái", key: key, on: server)
print("số đơn:", server.orders.count)`),
  ex('Server chết giữa hai lệnh ghi', [HARD, 2], `
Server ghi đơn xong thì chết, chưa kịp ghi khoá. App gửi lại cùng khoá và server tạo thêm một đơn. Đoạn SQL dưới đây diễn lại đúng chuyện đó, với «ROLLBACK» đóng vai lúc máy chết. Bạn sửa để cuối cùng chỉ có một đơn.`,
    'Hai lệnh ghi phải cùng xảy ra hoặc cùng không. Ghi khoá trước rồi mới ghi đơn.', `
Trong bản sai, đơn được ghi thành công một mình, còn khoá nằm ở nhóm lệnh thứ hai và mất khi máy chết. Lần gửi lại không thấy khoá nên tạo đơn mới.

Gom hai lệnh vào một transaction thì máy chết là mất cả hai. Lần gửi lại bắt đầu từ con số không và ghi đủ. Bạn để ý là khách không mất gì cả, vì lần đầu app cũng chưa nhận được câu trả lời nào.`, pg({ now: 'số đơn là 2' })`
CREATE TABLE saved (key text PRIMARY KEY, answer int);
CREATE TABLE orders (
  id int GENERATED ALWAYS AS IDENTITY PRIMARY KEY, dish text);

-- lần đầu
BEGIN;
INSERT INTO orders (dish) VALUES ('Phở tái');
COMMIT;
BEGIN;
INSERT INTO saved VALUES ('9f2c', 88);
ROLLBACK;                      -- máy chết ở đây

-- app gửi lại, server không thấy khoá nên làm lại từ đầu
BEGIN;
INSERT INTO orders (dish) VALUES ('Phở tái');
INSERT INTO saved VALUES ('9f2c', 89);
COMMIT;

SELECT count(*) FROM orders;`, pg({ run: '1' })`
CREATE TABLE saved (key text PRIMARY KEY, answer int);
CREATE TABLE orders (
  id int GENERATED ALWAYS AS IDENTITY PRIMARY KEY, dish text);

-- lần đầu
BEGIN;
INSERT INTO saved VALUES ('9f2c', 88);
INSERT INTO orders (dish) VALUES ('Phở tái');
ROLLBACK;                      -- máy chết ở đây

-- app gửi lại, server không thấy khoá nên làm lại từ đầu
BEGIN;
INSERT INTO saved VALUES ('9f2c', 88);
INSERT INTO orders (dish) VALUES ('Phở tái');
COMMIT;

SELECT count(*) FROM orders;`)],
'phan-trang': [
  ex('Một đơn lọt qua kẽ hai trang', [EASY, 0], `
Giữa hai lần tải có một đơn bị xoá, và đơn 85 không bao giờ hiện trong app. Bạn viết lại hàm lấy trang theo cursor để không sót đơn nào.`,
    'Trang sau là ba đơn đầu tiên có mã nhỏ hơn đơn cuối cùng mà app đang có.', `
Hàm mới không quan tâm phía trên còn bao nhiêu đơn. Nó chỉ hỏi “đơn nào đứng sau đơn 86”, nên xoá hay thêm ở phần đầu đều không ảnh hưởng.`, swift({ now: '[88, 87, 86, 84, 83]' })`
func page(_ all: [Int], skip: Int) -> [Int] {
    Array(all.dropFirst(skip).prefix(3))
}

var orders = [88, 87, 86, 85, 84, 83]
var seen = page(orders, skip: 0)
orders.removeAll { $0 == 87 }        // có người xoá đơn 87
seen += page(orders, skip: seen.count)
print(seen)`, swift({ run: '[88, 87, 86, 85, 84, 83]' })`
func page(_ all: [Int], after last: Int?) -> [Int] {
    Array(all.filter { last == nil || $0 < last! }.prefix(3))
}

var orders = [88, 87, 86, 85, 84, 83]
var seen = page(orders, after: nil)
orders.removeAll { $0 == 87 }        // có người xoá đơn 87
seen += page(orders, after: seen.last)
print(seen)`),
  ex('Ba đơn trong cùng một phút', [MID, 1], `
Ba đơn 88, 87 và 86 cùng đặt ở phút 700. Trang 1 lấy hai đơn, trang 2 xin những đơn trước phút 700, và đơn 86 biến mất. Bạn sửa câu lệnh của trang 2.`,
    'PostgreSQL so sánh được cả cặp giá trị: «(a, b) < (x, y)».', `
Cặp được so từ trái qua phải, giống xếp tên theo họ rồi mới tới tên. Đơn 86 có cùng phút 700 nhưng mã nhỏ hơn 87, nên lọt vào trang 2 đúng như mong muốn.

Phần «ORDER BY» phải xếp theo đúng cặp đó. Nếu chỉ xếp theo phút thì thứ tự của ba đơn cùng phút không được đảm bảo, và mỗi lần hỏi có thể ra một kiểu.`, pg({ now: 'trang 2 chỉ có 85, thiếu 86' })`
CREATE TABLE orders (id int PRIMARY KEY, minute int);
INSERT INTO orders VALUES (88, 700), (87, 700), (86, 700), (85, 699);

-- trang 1
SELECT id FROM orders ORDER BY minute DESC, id DESC LIMIT 2;

-- trang 2
SELECT id FROM orders WHERE minute < 700
ORDER BY minute DESC, id DESC LIMIT 2;`, pg({ run: `88
87
86
85` })`
CREATE TABLE orders (id int PRIMARY KEY, minute int);
INSERT INTO orders VALUES (88, 700), (87, 700), (86, 700), (85, 699);

-- trang 1
SELECT id FROM orders ORDER BY minute DESC, id DESC LIMIT 2;

-- trang 2
SELECT id FROM orders WHERE (minute, id) < (700, 87)
ORDER BY minute DESC, id DESC LIMIT 2;`),
  ex('Vuốt nhanh nên tải hai lần', [HARD, 2], `
Khách vuốt nhanh, màn hình gọi «more» hai lần gần như cùng lúc, và danh sách bị lặp. Bạn sửa lớp «Pager» để lần gọi thứ hai không làm gì khi lần thứ nhất chưa xong. Khi tải lỗi thì lần sau vẫn phải gọi được.`,
    'Cần một cờ báo đang tải. Nhớ hạ cờ xuống cả khi có lỗi, «defer» lo được việc đó.', `
Giữa lúc gửi và lúc nhận, hàm đang tạm dừng ở «await», nên lời gọi thứ hai chen vào được và thấy cursor vẫn cũ. Cờ «loading» đóng khe hở ấy lại.

Đặt việc hạ cờ trong «defer» để dù thoát ra theo đường nào cũng chạy. Nếu quên, chỉ một lần rớt mạng là danh sách không bao giờ tải thêm được nữa, mà lỗi này lại rất khó thấy lúc thử.`, swift({ now: '[90, 89, 90, 89]' })`
@MainActor final class Pager {
    private(set) var items: [Int] = []
    private var cursor = 91

    func more() async {
        let page = await fetch(after: cursor)
        items += page
        cursor = page.last ?? cursor
    }
    private func fetch(after last: Int) async -> [Int] {
        try? await Task.sleep(for: .milliseconds(20))
        return [last - 1, last - 2]
    }
}

let pager = Pager()
async let a: Void = pager.more()
async let b: Void = pager.more()
_ = await (a, b)
print(pager.items)`, swift({ run: '[90, 89]' })`
@MainActor final class Pager {
    private(set) var items: [Int] = []
    private var cursor = 91
    private var loading = false

    func more() async {
        guard !loading else { return }
        loading = true
        defer { loading = false }
        let page = await fetch(after: cursor)
        items += page
        cursor = page.last ?? cursor
    }
    private func fetch(after last: Int) async -> [Int] {
        try? await Task.sleep(for: .milliseconds(20))
        return [last - 1, last - 2]
    }
}

let pager = Pager()
async let a: Void = pager.more()
async let b: Void = pager.more()
_ = await (a, b)
print(pager.items)`)],
'bao-loi': [
  ex('Không phải lỗi nào cũng thử lại', [EASY, 0], `
App đang tự gửi lại với mọi mã lỗi. Bạn viết lại hàm «retries» để chỉ thử lại khi việc đó có ích.`,
    'Nhóm 5xx là lỗi phía server. Trong nhóm 4xx chỉ có một mã nên thử lại, và phải chờ trước.', `
Mã 400 và 422 gửi lại y nguyên thì server trả lời y nguyên. Mã 429 thì có ích, vì server chỉ bảo là bạn đang gửi hơi dày.

Trong app thật còn một điều kiện nữa là lời gọi ấy gửi trùng không gây hại. Hàm này chỉ trả lời câu “thử lại có ích không”, chưa trả lời câu “thử lại có an toàn không”.`, swift({ now: 'thử lại cả năm mã' })`
func retries(_ status: Int) -> Bool {
    status >= 400
}

for status in [400, 422, 429, 500, 503] {
    print(status, retries(status) ? "thử lại" : "thôi")
}`, swift({ run: `400 thôi
422 thôi
429 thử lại
500 thử lại
503 thử lại` })`
func retries(_ status: Int) -> Bool {
    status == 429 || status >= 500
}

for status in [400, 422, 429, 500, 503] {
    print(status, retries(status) ? "thử lại" : "thôi")
}`),
  ex('Tô đỏ đúng ô bị thiếu', [MID, 1], `
Server trả về lỗi theo khuôn problem details, trong đó «errors» chỉ ra từng ô có vấn đề. Bạn viết kiểu «Problem» và in ra câu báo cho từng ô. Phản hồi có một trường «trace» mà app chưa biết, và app phải bỏ qua được.`,
    'Khai báo đúng những trường bạn cần, phần còn lại «JSONDecoder» tự bỏ qua. Để «errors» là «Optional» vì không phải lỗi nào cũng có.', `
Phần đầu của «pointer» là «#/», phần sau là tên ô, nên bỏ hai ký tự đầu là ra tên để so với ô trên màn hình.

«errors» phải là «Optional». Lỗi “quán đóng cửa” không có trường này, và nếu bạn khai báo bắt buộc thì chính đoạn đọc lỗi lại sinh ra một lỗi khác.`, swift({ now: 'mới đọc được tên lỗi' })`
let body = Data("""
{"type": "/loi/thieu-thong-tin", "title": "Đơn chưa đủ thông tin",
 "status": 422, "trace": "7F3A",
 "errors": [{"pointer": "#/dish", "detail": "Chưa chọn món"},
            {"pointer": "#/phone", "detail": "Thiếu số điện thoại"}]}
""".utf8)

struct Problem: Decodable { let type: String; let title: String }

let problem = try JSONDecoder().decode(Problem.self, from: body)
print(problem.title)`, swift({ run: `dish: Chưa chọn món
phone: Thiếu số điện thoại` })`
let body = Data("""
{"type": "/loi/thieu-thong-tin", "title": "Đơn chưa đủ thông tin",
 "status": 422, "trace": "7F3A",
 "errors": [{"pointer": "#/dish", "detail": "Chưa chọn món"},
            {"pointer": "#/phone", "detail": "Thiếu số điện thoại"}]}
""".utf8)

struct Problem: Decodable {
    struct Field: Decodable { let pointer: String; let detail: String }
    let type: String
    let title: String
    let errors: [Field]?
}

let problem = try JSONDecoder().decode(Problem.self, from: body)
for field in problem.errors ?? [] {
    print("\(field.pointer.dropFirst(2)): \(field.detail)")
}`),
  ex('Viết lại bốn câu báo lỗi', [HARD, 2], `
Đây là bốn câu có thật trong một app giao đồ ăn. Bạn viết lại từng câu cho khách, và nói thêm app nên tự làm gì.

- “Lỗi 422.” Khách nhập mã giảm giá đã hết hạn.
- “Không thể kết nối.” Khách đang xem lại đơn hôm qua.
- “Phiên đã hết hạn.” Hiện ra lúc khách đang gõ địa chỉ giao hàng.
- “Thử lại sau.” Server trả mã 429 và dặn chờ 30 giây.`,
    'Với mỗi câu, hỏi ba điều: chuyện gì xảy ra, việc của khách ra sao rồi, và giờ làm gì tiếp.', `
Một cách viết:

- “Mã này đã hết hạn hôm qua. Đơn vẫn đặt được với giá thường.” App giữ nguyên giỏ hàng và mở sẵn danh sách mã còn dùng được.
- Không cần báo gì. App hiện đơn hôm qua từ dữ liệu trong máy, kèm dòng nhỏ “chưa cập nhật được”.
- Đừng để câu này hiện ra. App tự xin lại phiên mới ở phía sau, chương 10 sẽ dạy cách làm. Nếu buộc phải đăng nhập lại thì giữ nguyên địa chỉ đang gõ, và đưa khách về đúng màn hình đó sau khi xong.
- “Đang có nhiều người đặt, app sẽ tự thử lại sau 30 giây.” Hiện đồng hồ đếm ngược và khoá nút, để khách biết là không cần bấm.

Hai trong bốn câu có đáp án là đừng hiện gì cả. Câu báo lỗi tốt nhất thường là câu mà khách không bao giờ phải đọc.`)],
'dang-nhap': [
  ex('Lúc nào mới đăng xuất', [EASY, 2], `
App đang đăng xuất khách mỗi khi đổi token thất bại, bất kể lý do. Bạn sửa «shouldSignOut» để chỉ đăng xuất khi server nói rõ là phiên không còn.`,
    'Chỉ có một trường hợp trong ba là server đã trả lời về phiên của khách.', `
Hết giờ và mã 503 đều có nghĩa là chưa ai trả lời câu hỏi “phiên này còn không”. Khi chưa biết thì giữ nguyên, vì đăng xuất nhầm làm khách mất công, còn giữ nhầm thì lần đổi token kế tiếp sẽ phát hiện ra.`, swift({ now: 'cả ba đều đăng xuất' })`
enum RefreshError: Error { case timedOut, status(Int) }

func shouldSignOut(_ error: RefreshError) -> Bool {
    true
}

let errors: [RefreshError] = [.timedOut, .status(503), .status(401)]
for error in errors {
    print(error, shouldSignOut(error) ? "→ đăng xuất" : "→ giữ lại")
}`, swift({ run: `timedOut → giữ lại
status(503) → giữ lại
status(401) → đăng xuất` })`
enum RefreshError: Error { case timedOut, status(Int) }

func shouldSignOut(_ error: RefreshError) -> Bool {
    if case .status(401) = error { return true }
    return false
}

let errors: [RefreshError] = [.timedOut, .status(503), .status(401)]
for error in errors {
    print(error, shouldSignOut(error) ? "→ đăng xuất" : "→ giữ lại")
}`),
  ex('Năm lời gọi, năm lần đổi', [MID, 1], `
Năm màn hình cùng gặp 401 và cùng gọi «token()». Hiện mỗi lời gọi tự đi đổi một lần. Bạn sửa «actor» để cả năm đợi chung một lần đổi.`,
    'Giữ lại «Task» đang chạy trong một thuộc tính. Ai tới sau thấy đã có thì chờ giá trị của nó.', `
Dùng «actor» thôi chưa đủ. Mỗi lần gặp «await», «actor» cho lời gọi khác chen vào, nên cả năm đều kịp bắt đầu đổi trước khi lần đầu xong. Giữ lại «Task» thì người tới sau thấy ngay là đã có người đi.

Xong việc phải xoá «Task» đi, không thì lần hết hạn sau mọi người nhận lại token cũ.`, swift({ now: 'đổi 5 lần' })`
actor Session {
    private(set) var renewals = 0

    func token() async -> String {
        await renew()
    }
    private func renew() async -> String {
        try? await Task.sleep(for: .milliseconds(20))
        renewals += 1
        return "a\(renewals)"
    }
}

let session = Session()
await withTaskGroup(of: Void.self) { group in
    for _ in 1...5 { group.addTask { _ = await session.token() } }
}
print("đổi \(await session.renewals) lần")`, swift({ run: 'đổi 1 lần' })`
actor Session {
    private(set) var renewals = 0
    private var running: Task<String, Never>?

    func token() async -> String {
        if let running { return await running.value }
        let task = Task { await renew() }
        running = task
        defer { running = nil }
        return await task.value
    }
    private func renew() async -> String {
        try? await Task.sleep(for: .milliseconds(20))
        renewals += 1
        return "a\(renewals)"
    }
}

let session = Session()
await withTaskGroup(of: Void.self) { group in
    for _ in 1...5 { group.addTask { _ = await session.token() } }
}
print("đổi \(await session.renewals) lần")`),
  ex('Khoảng chờ cho token vừa đổi', [HARD, 0], `
Bạn đóng vai backend. «TokenStore» huỷ cả phiên ngay khi thấy token cũ quay lại, nên khách rớt mạng là bị đăng xuất. Bạn thêm khoảng chờ 30 giây: token vừa đổi mà quay lại trong khoảng đó thì trả đúng token đã phát, còn muộn hơn thì huỷ phiên như cũ.`,
    'Với mỗi token đã đổi, nhớ hai điều: đã phát token nào thay cho nó, và lúc nào.', `
Giờ được truyền vào làm tham số thay vì đọc đồng hồ bên trong hàm. Nhờ vậy bạn thử được trường hợp 31 giây mà không phải ngồi đợi.

Trả lại **đúng token đã phát** là điểm quan trọng. Nếu phát thêm một token mới nữa thì có hai token cùng dùng được, và việc phát hiện trộm mất tác dụng.`, swift({ now: 'gửi lại sau 5 giây cũng bị huỷ phiên' })`
struct TokenStore {
    private var live: Set<String> = ["r1"]
    private var count = 1

    mutating func renew(_ token: String, at now: Double) -> String? {
        guard live.remove(token) != nil else {
            live = []
            return nil            // coi như bị lộ
        }
        count += 1
        live.insert("r\(count)")
        return "r\(count)"
    }
}

for late in [5.0, 31.0] {
    var store = TokenStore()
    _ = store.renew("r1", at: 0)       // phản hồi này bị rớt
    print("sau \(Int(late)) giây:", store.renew("r1", at: late) ?? "huỷ phiên")
}`, swift({ run: `sau 5 giây: r2
sau 31 giây: huỷ phiên` })`
struct TokenStore {
    private var live: Set<String> = ["r1"]
    private var given: [String: (next: String, at: Double)] = [:]
    private var count = 1

    mutating func renew(_ token: String, at now: Double) -> String? {
        if let old = given[token], now - old.at <= 30 {
            return old.next       // vừa đổi xong, trả lại đúng cặp đó
        }
        guard live.remove(token) != nil else {
            live = []
            return nil            // coi như bị lộ
        }
        count += 1
        let next = "r\(count)"
        live.insert(next)
        given[token] = (next, now)
        return next
    }
}

for late in [5.0, 31.0] {
    var store = TokenStore()
    _ = store.renew("r1", at: 0)       // phản hồi này bị rớt
    print("sau \(Int(late)) giây:", store.renew("r1", at: late) ?? "huỷ phiên")
}`)],
'doi-api': [
  ex('Thêm một cách trả tiền mới', [EASY, 1], `
Server vừa thêm cách trả tiền bằng thẻ quà tặng, và app cũ không đọc được lịch sử nữa. Bạn sửa «Payment» để danh sách vẫn hiện đủ, dòng lạ thì ghi “cách khác”.`,
    'Một «enum» có giá trị gốc là chuỗi vẫn tự viết được «init(from:)». Gặp chuỗi lạ thì chọn trường hợp dự phòng.', `
«Payment(rawValue:)» trả về «nil» khi gặp chuỗi lạ, nên chỉ cần thêm «?? .other». Cách này gọn hơn cách viết «switch», bù lại bạn không giữ được chuỗi gốc để ghi nhật ký.`, swift({ now: 'không đọc được lịch sử' })`
enum Payment: String, Decodable { case cash, card, other }

let body = Data(#"["cash", "gift_card", "card"]"#.utf8)
if let list = try? JSONDecoder().decode([Payment].self, from: body) {
    print(list.map { $0 == .other ? "cách khác" : $0.rawValue })
} else {
    print("không đọc được lịch sử")
}`, swift({ run: '["cash", "cách khác", "card"]' })`
enum Payment: String, Decodable {
    case cash, card, other

    init(from decoder: any Decoder) throws {
        let raw = try decoder.singleValueContainer().decode(String.self)
        self = Payment(rawValue: raw) ?? .other
    }
}

let body = Data(#"["cash", "gift_card", "card"]"#.utf8)
if let list = try? JSONDecoder().decode([Payment].self, from: body) {
    print(list.map { $0 == .other ? "cách khác" : $0.rawValue })
} else {
    print("không đọc được lịch sử")
}`),
  ex('Lùi về từng phiên bản', [MID, 2], `
Server đang ở bản 3. Bản 3 đổi «status» từ chữ hoa thành chữ thường, còn bản 2 đổi tên «state» thành «status». Bạn viết «render» để app ở bản nào cũng nhận đúng dạng của nó, mà mỗi thay đổi chỉ nằm ở một nơi.`,
    'Viết mỗi thay đổi thành một hàm biết lùi đúng một bản. Rồi chạy các hàm ấy lần lượt cho tới bản của app.', `
Hàm lùi của bản 3 không cần biết bản 1 trông ra sao, nó chỉ lo việc của mình. Khi có bản 4, bạn thêm một dòng vào mảng và không phải đụng tới những dòng cũ. Khi bỏ bản 1, bạn xoá đúng dòng của bản 2.`, swift({ now: 'app nào cũng nhận bản 3' })`
typealias Body = [String: String]

func render(_ body: Body, for version: Int) -> Body {
    body
}

let newest: Body = ["id": "88", "status": "dang-nau"]
for version in [3, 2, 1] {
    let body = render(newest, for: version)
    print("bản \(version):", body.sorted { $0.key < $1.key }
        .map { "\($0.key)=\($0.value)" }.joined(separator: " "))
}`, swift({ run: `bản 3: id=88 status=dang-nau
bản 2: id=88 status=DANG-NAU
bản 1: id=88 state=DANG-NAU` })`
typealias Body = [String: String]

// mỗi dòng: thay đổi của bản nào, và cách lùi về trước đó
let changes: [(version: Int, undo: @Sendable (inout Body) -> Void)] = [
    (3, { $0["status"] = $0["status"]?.uppercased() }),
    (2, { $0["state"] = $0.removeValue(forKey: "status") })
]

func render(_ body: Body, for version: Int,
            changes: [(version: Int, undo: @Sendable (inout Body) -> Void)]) -> Body {
    var body = body
    for change in changes where change.version > version {
        change.undo(&body)
    }
    return body
}

let newest: Body = ["id": "88", "status": "dang-nau"]
for version in [3, 2, 1] {
    let body = render(newest, for: version, changes: changes)
    print("bản \(version):", body.sorted { $0.key < $1.key }
        .map { "\($0.key)=\($0.value)" }.joined(separator: " "))
}`),
  ex('Tách một trường địa chỉ thành ba', [HARD, 2], `
Đơn hàng hiện có «address» là một chuỗi. Nhóm bản đồ cần tách thành số nhà, phường và toạ độ để shipper tìm nhanh hơn. App cũ vừa đọc trường này để hiện, vừa gửi nó lên khi đặt đơn. Bạn viết kế hoạch từng bước, và nói mỗi bước thì app cũ, app mới và server đang làm gì.`,
    'Nhớ là có hai chiều: phản hồi server gửi xuống và yêu cầu app gửi lên. Chiều nào cũng phải chạy được với cả hai loại app.', `
Một kế hoạch chạy được:

- **Bước 1, server đi trước.** Phản hồi có thêm khối «place» gồm ba phần mới, và vẫn giữ «address». Khi nhận đơn, server chấp nhận cả hai kiểu. Gặp đơn chỉ có «address» thì nó tự tách, tách không được thì để trống toạ độ.
- **Bước 2, app mới ra mắt.** App mới đọc «place», không có thì đọc «address». Khi gửi lên, nó gửi cả hai.
- **Bước 3, đo.** Đếm số đơn chỉ có «address» theo từng bản app trong vài tuần.
- **Bước 4, báo.** Server gắn ngày tắt vào phản hồi cho bản cũ, app nhắc cập nhật.
- **Bước 5, tắt.** Khi số đơn kiểu cũ đủ nhỏ thì bắt cập nhật, rồi bỏ «address».

Điểm hay bị quên là app mới phải ra **sau** server. Nếu app mới gửi «place» lên trong khi server chưa hiểu, địa chỉ giao hàng sẽ mất. Chương 43 dùng lại đúng cách nghĩ này cho cấu trúc của database.`)]
});
