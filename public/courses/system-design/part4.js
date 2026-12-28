// Phần 4: nhận tin mới từ server
part('Nhận tin mới từ server', {
  id: 'nhan-tin', name: 'Chọn cách nhận tin mới từ server', sum: 'Hỏi định kỳ, giữ câu hỏi lại, SSE hay WebSocket. Mỗi cách tốn bao nhiêu, tin trễ bao lâu, và hợp với màn hình nào.',
  goals: ['Tính được hỏi định kỳ tốn bao nhiêu lời gọi và tin về trễ bao lâu', 'Chọn được cách nhận tin cho từng màn hình, và nói được vì sao không chọn cách khác', 'Nối lại mà không sót tin, và gộp tin dồn dập trước khi vẽ'],
  mine: 'Tìm một màn hình trong app của bạn tự làm mới. Nó đang hỏi server bao lâu một lần? Mở nhật ký mạng trong năm phút rồi đếm xem có bao nhiêu câu trả lời giống hệt câu ngay trước nó.',
  steps: [
    { t: 'Hỏi server năm giây một lần thì tốn bao nhiêu', s: 'Hỏi định kỳ', g: 'v', src: ['rfc-poll', 'tinh'], new: { polling: 'App tự hỏi server theo nhịp cố định xem có gì mới không.' }, d: [`
Khách đặt món xong thì để màn hình đơn hàng mở đó mà đợi. Server biết ngay lúc quán nhận đơn, nhưng nó không tự gọi tới app được, chỉ trả lời khi app hỏi. Cách dễ làm nhất là cho app hỏi lại vài giây một lần, gọi là **polling**.

Với vài trăm khách thì cách này chạy ổn. Còn theo tờ yêu cầu ở chương 2, giờ trưa có 28 đơn mới mỗi giây, và mỗi đơn kéo dài chừng 30 phút. Vậy lúc nào cũng có khoảng ${calc('28 * 1800', '50.400')} đơn đang chạy. App nào cũng hỏi 5 giây một lần thì server nhận ${calc('50400 / 5', '10.080')} lời gọi mỗi giây. Con số này gấp ${calc('10080 / 2200', '4,6')} lần toàn bộ lưu lượng giờ trưa mà ta tính lúc trước.

Phần lớn trong đó là công cốc. Một đơn chỉ đổi trạng thái bốn lần trong 30 phút, mà app hỏi tới ${calc('1800 / 5', '360')} lần, nên hầu hết câu trả lời giống hệt câu ngay trước.

Hỏi thưa ra thì đỡ tốn, nhưng tin lại về trễ. Hỏi 30 giây một lần thì tính trung bình tin trễ 15 giây, vì lúc có tin mới app thường đang ở giữa hai lần hỏi. Bạn kéo thử hai thanh trong hình để thấy được cái này thì mất cái kia.`],
      v: ['sum', { title: 'Hỏi dày hay hỏi thưa', in: [['Hỏi lại sau mỗi', [2, 5, 10, 30, 60], 1, x => `${x} giây`], ['Số đơn đang chạy', [5000, 20000, 50400, 100000], 2]],
        out: (t, n) => [['Lời gọi mỗi giây', vn(n / t), n / t > 2200 ? C.coral : C.sage], ['Tin trễ trung bình', `${t / 2 < 10 ? String(t / 2).replace('.', ',') : t / 2} giây`, t > 20 ? C.coral : C.sage], ['Hỏi mà không có gì mới', `${Math.round((1 - 4 * t / 1800) * 100)}%`]],
        say: (t, n) => n / t > 2200 ? `Riêng việc hỏi thăm đã cần **${vn(n / t)}** lời gọi mỗi giây, nhiều hơn cả phần còn lại của app cộng lại.` : t > 20 ? `Server nhẹ rồi, nhưng khách phải đợi trung bình **${t / 2} giây** mới biết quán đã nấu xong.` : `Với chừng này đơn thì hỏi định kỳ vẫn chạy được. Đơn tăng lên gấp mười thì lời gọi cũng tăng gấp mười.` }] },
    { t: 'Long polling: server giữ câu hỏi lại cho tới khi có tin', s: 'Long polling', g: 'c', src: ['rfc-poll'], new: { 'long polling': 'Server giữ lời gọi của app lại, có tin mới hoặc hết giờ thì mới trả lời.' }, d: [`
Có một cách vẫn dùng HTTP bình thường mà không phải hỏi liên tục. App hỏi như cũ, nhưng nếu chưa có gì mới thì server **chưa vội trả lời**, nó giữ lời gọi đó lại. Có tin thì server trả lời ngay, app nhận xong lại hỏi câu tiếp theo. Cách này gọi là **long polling**.

Nhờ vậy, số câu hỏi giờ gần bằng số lần có tin, và tin về gần như ngay lập tức. Đổi lại, có ba điều phải lo:

- Server phải giữ hàng chục nghìn lời gọi đang mở cùng lúc. Server nào dành riêng một thread cho mỗi lời gọi thì cạn thread rất nhanh.
- Không giữ mãi được. Những máy nằm giữa đường thấy một lời gọi im lặng quá lâu thì sẽ cắt. Đặc tả khuyên cứ sau khoảng 30 giây thì trả lời rỗng một lần, để app hỏi lại.
- Giữa hai câu hỏi có một khe hở. Tin đến đúng lúc app chưa kịp hỏi lại thì không có ai nhận. Vì vậy app phải gửi kèm mốc “tôi có tới tin số 40”, như ở chương 17.

~ Cứ năm phút bạn lại gọi ra bưu cục hỏi “có thư cho tôi chưa” thì cả hai bên cùng mệt. Long polling giống như người trực bảo bạn cứ giữ máy, bao giờ thư tới thì họ đọc tên cho nghe.`],
      v: seq('Cùng một đơn, hai cách hỏi', 'app=App api=Server', {
        'Hỏi định kỳ': [['0>1 ask có gì mới?', 'App hỏi lần thứ nhất.', [['Số lần hỏi', '1'], ['App biết', 'đã nhận']]], ['1>0 ans chưa có gì', 'Server trả lời ngay, mà không có gì để nói.', [['Số lần hỏi', '1'], ['App biết', 'đã nhận']]], ['0>1 ask có gì mới?', 'Năm giây sau app hỏi lại.', [['Số lần hỏi', '2'], ['App biết', 'đã nhận']]], ['1>0 ans chưa có gì', 'Vẫn như cũ.', [['Số lần hỏi', '2'], ['App biết', 'đã nhận']]], ['1 amber quán nấu xong', 'Tin có rồi, nhưng server phải đợi app hỏi mới nói được.', [['Số lần hỏi', '2'], ['App biết', 'đã nhận']]], ['0>1 ask có gì mới?', 'Tới nhịp kế tiếp app mới hỏi.', [['Số lần hỏi', '3'], ['App biết', 'đã nhận']]], ['1>0 ans nấu xong', 'Tin về trễ mất vài giây, sau ba lần hỏi.', [['Số lần hỏi', '3'], ['App biết', 'nấu xong', 1]]]],
        'Long polling': [['0>1 ask có gì mới?', 'App hỏi đúng như trước.', [['Số lần hỏi', '1'], ['App biết', 'đã nhận']]], ['1 amber giữ câu hỏi lại', 'Chưa có tin nên server chưa trả lời. Lời gọi vẫn mở.', [['Số lần hỏi', '1'], ['App biết', 'đã nhận']]], ['1 amber quán nấu xong', 'Có tin. Câu hỏi đang nằm sẵn ở đây.', [['Số lần hỏi', '1'], ['App biết', 'đã nhận']]], ['1>0 ans nấu xong', 'Server trả lời ngay, không phải đợi nhịp nào cả.', [['Số lần hỏi', '1'], ['App biết', 'nấu xong', 1]]], ['0>1 ask có gì sau tin này?', 'App hỏi tiếp luôn, kèm số của tin vừa nhận để không lọt tin nào ở giữa.', [['Số lần hỏi', '2'], ['App biết', 'nấu xong']]]] }) },
    { t: 'SSE: một câu trả lời mở mãi để gửi dần từng tin', s: 'SSE', g: 'c', src: ['mdn-sse', 'oa-sse', 'chay'], new: { SSE: 'Viết tắt của Server-Sent Events, là một câu trả lời HTTP không đóng lại để server gửi dần từng tin về.' }, d: [`
Long polling vẫn tốn một lời gọi cho mỗi tin. **SSE** bỏ luôn phần đó. App hỏi một lần, server trả lời nhưng **không đóng câu trả lời lại**, có tin nào thì viết tiếp tin đó vào. Server nhỏ của khoá có sẵn một địa chỉ như vậy, bạn thử được ngay:`, http({ title: 'Nhận hai tin, đứt, rồi nối lại', run: `id: 1
event: status
data: da-nhan

id: 2
event: status
data: dang-nau

id: 3
event: status
data: dang-giao

id: 4
event: status
data: da-giao` })`
curl -N localhost:8080/events
curl -N -H 'Last-Event-ID: 2' localhost:8080/events`, `
Mỗi tin là vài dòng chữ, tin này cách tin kia một dòng trống. Dòng «id» là số thứ tự của tin. Lần gọi đầu, server cố ý gửi hai tin rồi ngắt. Lần sau ta báo là đã có tới tin 2, nên nó phát tiếp từ tin 3. Kết nối đứt lúc nào cũng nối lại được đúng chỗ, miễn là app nhớ số cuối cùng.

Trình duyệt tự làm việc nối lại đó. Trong app thì bạn phải tự viết, nhưng phần đọc cũng chỉ vài dòng vì đây vẫn là HTTP:`, swift({ title: 'Đọc từng dòng khi nó vừa về', lib: 1 })`
let events = URL(string: "http://localhost:8080/events")!

func follow(after last: Int) async throws {
    var request = URLRequest(url: events)
    request.setValue("\(last)", forHTTPHeaderField: "Last-Event-ID")
    let (bytes, _) = try await URLSession.shared.bytes(for: request)
    for try await line in bytes.lines where line.hasPrefix("data: ") {
        print("trạng thái mới:", line.dropFirst(6))
    }
}`, `
Câu trả lời hiện dần từng chữ của các trợ lý AI cũng thường đi về theo cách này. Hạn chế của SSE là tin chỉ đi một chiều, từ server về app.`],
      v: seq('Một câu hỏi, nhiều tin trả lời', 'app=App api=Server', {
        'Nhận liền mạch': [['0>1 ask GET /events', 'App hỏi đúng một lần.', [['App nhớ', 'chưa có gì']]], ['1>0 data tin 1, đã nhận', 'Server trả lời, nhưng không đóng câu trả lời lại.', [['App nhớ', 'tin 1']]], ['1>0 data tin 2, đang nấu', 'Có tin nữa thì viết tiếp vào chính câu trả lời đó.', [['App nhớ', 'tin 2']]], ['1>0 data tin 3, đang giao', 'Ba tin đã về mà app không phải hỏi thêm câu nào.', [['App nhớ', 'tin 3', 1]]]],
        'Đứt giữa chừng': [['0>1 ask GET /events', 'App hỏi một lần.', [['App nhớ', 'chưa có gì']]], ['1>0 data tin 1, đã nhận', 'Tin về bình thường.', [['App nhớ', 'tin 1']]], ['1>0 data tin 2, đang nấu', 'App ghi lại số của tin mới nhất.', [['App nhớ', 'tin 2']]], ['1x0 data tin 3, đang giao', 'Khách bước vào thang máy. Kết nối đứt, tin này không tới.', [['App nhớ', 'tin 2']]], ['0>1 ask tôi có tới tin 2', 'Ra khỏi thang máy, app nối lại và nói rõ mình có tới đâu.', [['App nhớ', 'tin 2']]], ['1>0 data tin 3, đang giao', 'Server phát tiếp từ tin 3 nên không sót, mà cũng không trùng.', [['App nhớ', 'tin 3', 1]]]] }) },
    { t: 'WebSocket: cả hai bên cùng gửi được, lúc nào cũng được', s: 'WebSocket', g: 'c', src: ['rfc-ws', 'slack-rt', 'fb-messenger', 'msd'], new: { WebSocket: 'Kênh hai chiều giữa app và server, bên nào muốn gửi lúc nào cũng được.', MQTT: 'Giao thức đăng ký chủ đề rồi nhận tin, gói tin rất nhỏ.' }, d: [`
Có những màn hình mà app cũng phải gửi liên tục, như chơi game hay nhiều người cùng gõ một tài liệu. Khi đó người ta dùng **WebSocket**. Nó bắt đầu bằng một lời gọi HTTP xin chuyển sang kênh hai chiều. Từ đó về sau hai bên gửi gì cũng được, mỗi tin chỉ nặng thêm từ 2 tới 14 byte.

Hai chiều không có nghĩa là nên gửi mọi việc qua đó. WebSocket chỉ chuyển tin chứ không có mã trạng thái, không có khoá chống gửi trùng, cũng không có quy ước câu nào trả lời cho câu nào. Bạn cần những điều đó thì phải tự viết lại từ đầu.

${grid('Khi khách gửi một tin nhắn|Qua lời gọi HTTP|Qua WebSocket', [
  ['Biết server đã lưu chưa', 'Có mã trạng thái trả về', 'Phải tự đặt ra tin xác nhận'],
  ['Gửi lại mà không trùng', 'Dùng khoá như ở chương 7', 'Tự đánh số và tự nhớ'],
  ['Mất mạng giữa chừng', 'Nằm trong hàng chờ của chương 16', 'Mất theo kết nối nếu không tự cất'],
  ['Hợp với', 'Đặt đơn, gửi tin nhắn', '“An đang gõ”, con trỏ chuột, nước đi trong game']], 'So sánh việc gửi một tin nhắn qua HTTP và qua WebSocket')}

Slack là một ví dụ hay. App của họ luôn mở một WebSocket để **nhận**, nhưng khi bạn bấm gửi tin nhắn thì đó vẫn là một lời gọi HTTP. Chỉ những tin thoáng qua như “An đang gõ” mới đi qua kênh, và chúng không được lưu lại.

Bạn cũng sẽ gặp tên **MQTT**. Đó là giao thức hai chiều có gói tin rất nhỏ, app đăng ký chủ đề nào thì nhận tin của chủ đề đó. Messenger từng dùng nó để đẩy tin về điện thoại. Cách nghĩ thì vẫn như trên, chỉ khác phần đóng gói.`],
      v: sys('Khách nhắn shipper “để ở bảo vệ”', 'user api db / rider gate=Giữ_kênh .', 'user-api api-db api-gate user-gate rider-gate', {
        'Gửi qua HTTP': [
          ['Khách bấm gửi. Đây là lời gọi HTTP bình thường, có khoá, có mã trạng thái.', 'user>api ask để ở bảo vệ', { dim: 'rider gate' }],
          ['Server lưu xong mới trả lời, nên app biết chắc là đã gửi.', 'api>db data lưu; api>user ans 201', { dim: 'rider gate', tag: { user: ['đã gửi', 'fin'] } }],
          ['Shipper nhận tin qua kênh đang mở sẵn.', 'api>gate data tin mới; gate>rider data để ở bảo vệ', { tag: { user: ['đã gửi', 'fin'] } }]],
        'Gửi qua kênh': [
          ['Khách bấm gửi, tin đi thẳng vào kênh.', 'user>gate ask để ở bảo vệ', { dim: 'api db' }],
          ['Kênh đứt đúng lúc đó. Không có câu trả lời nào quay về, nên app không biết tin đã tới hay chưa.', 'gate bad tin này?', { dim: 'api db', cut: ['user-gate'], tag: { user: ['đã gửi chưa?', 'bad'] } }],
          ['Muốn chắc thì app phải tự đánh số từng tin, tự đợi xác nhận rồi tự gửi lại. Đó là viết lại những gì HTTP đã có sẵn.', 'user>gate amber tin số 7, gửi lại', { dim: 'db', tag: { user: ['tự lo hết', 'amber'] } }]] }) },
    { t: 'Tin về dồn dập thì gộp lại rồi mới vẽ', s: 'Gộp tin rồi mới vẽ', g: 'm', src: ['aa-throttle', 'chay'], d: [`
Kênh mở rồi thì tin về nhanh hơn mắt người đọc. Màn hình của một quán đông khách có 40 đơn đang giao, mỗi shipper gửi vị trí 4 giây một lần, nên mỗi giây có chừng 10 tin. Tin nào về cũng vẽ lại danh sách thì máy nóng lên và cuộn bị giật, trong khi không ai kịp nhìn.

Cách chữa là cho tin vào một ngăn chứa trước. Trong ngăn, mỗi đơn chỉ giữ tin mới nhất. Cứ nửa giây app mới lấy cả ngăn ra vẽ một lần:`, swift({ title: 'Gộp nửa giây một lần', run: `tin về trong 4 giây: 40
vẽ ngay từng tin: 40 lần
gộp nửa giây: 8 lần` })`
struct Position { let ms: Int, order: Int, km: Double }

struct Buffer {
    private var latest: [Int: Position] = [:]
    private var nextDraw = 500
    private(set) var draws = 0

    mutating func receive(_ p: Position) {
        if p.ms >= nextDraw { draw() }
        latest[p.order] = p        // tin mới đè tin cũ của cùng đơn
    }
    mutating func draw() {
        guard !latest.isEmpty else { return }
        draws += 1                 // cập nhật màn hình một lần
        latest.removeAll()
        nextDraw += 500
    }
}

let incoming = (0..<40).map {
    Position(ms: $0 * 100, order: 88 + $0, km: 2)
}
var buffer = Buffer()
for p in incoming { buffer.receive(p) }
buffer.draw()                      // vẽ nốt phần còn lại

print("tin về trong 4 giây:", incoming.count)
print("vẽ ngay từng tin:", incoming.count, "lần")
print("gộp nửa giây:", buffer.draws, "lần")`, `
Đè tin cũ như vậy chỉ hợp với những con số mà **giá trị mới nhất là đủ**, như vị trí, giá cổ phiếu hay số người đang xem. Tin nhắn thì khác, tin nào cũng phải giữ. Khi đó ngăn chứa là một mảng, và cả cụm được thêm vào danh sách trong một lần vẽ. Câu trả lời đang hiện dần từng chữ cũng nên gom theo cụm như vậy.

! Gộp ở phía app chỉ đỡ phần vẽ, còn pin và dung lượng mạng vẫn tốn như cũ. Nếu màn hình chỉ cần một giây một lần thì nên nhờ server gộp luôn trước khi gửi.`],
      v: strips('Năm tin về trong nửa giây', 'Tin_về Ngăn_chứa Màn_hình', {
        'Vẽ ngay từng tin': [
          ['Đơn 88 còn 2,1 km. Tin vừa về là vẽ luôn.', ['+88·2,1', '', '+88·2,1'], [['Số lần vẽ', '1']]],
          ['Đơn 89 cũng vậy.', ['88·2,1 +89·0,8', '', '88·2,1 +89·0,8'], [['Số lần vẽ', '2']]],
          ['Đơn 88 lại có tin mới, vẽ lại lần nữa dù số cũ chưa ai kịp đọc.', ['88·2,1 89·0,8 +88·2,0', '', '+88·2,0 89·0,8'], [['Số lần vẽ', '3']]],
          ['Thêm đơn 90.', ['88·2,1 89·0,8 88·2,0 +90·1,5', '', '88·2,0 89·0,8 +90·1,5'], [['Số lần vẽ', '4']]],
          ['Rồi lại đơn 88. Nửa giây mà vẽ năm lần.', ['88·2,1 89·0,8 88·2,0 90·1,5 +88·1,9', '', '+88·1,9 89·0,8 90·1,5'], [['Số lần vẽ', '5', 1]]]],
        'Gộp nửa giây': [
          ['Tin về thì vào ngăn chứa, màn hình chưa động gì.', ['+88·2,1', '+88·2,1', ''], [['Số lần vẽ', '0']]],
          ['Đơn 89 vào ngăn.', ['88·2,1 +89·0,8', '88·2,1 +89·0,8', ''], [['Số lần vẽ', '0']]],
          ['Đơn 88 có tin mới hơn, nên tin cũ bị thay ngay trong ngăn.', ['88·2,1 89·0,8 +88·2,0', '+88·2,0 89·0,8', ''], [['Số lần vẽ', '0']]],
          ['Đơn 90 và đơn 88 tới tiếp.', ['88·2,1 89·0,8 88·2,0 90·1,5 +88·1,9', '+88·1,9 89·0,8 +90·1,5', ''], [['Số lần vẽ', '0']]],
          ['Hết nửa giây, app lấy cả ngăn ra vẽ một lần. Màn hình ra đúng như cách kia.', ['88·2,1 89·0,8 88·2,0 90·1,5 88·1,9', '', '+88·1,9 +89·0,8 +90·1,5'], [['Số lần vẽ', '1', 1]]]] }) },
    { t: 'Chọn cách nhận tin cho từng màn hình', s: 'Bảng chọn', g: 'm', src: ['msd', 'hi-patterns', 'mdn-sse', 'rfc-poll', 'ap-ws', 'okhttp-sse'], d: [`
Một app thường dùng vài cách cùng lúc, mỗi màn hình một cách. Bảng này xếp từ dễ làm tới khó làm:

${grid('Cách|Viết bằng gì|Hợp với', [
  ['**Hỏi định kỳ**', 'iOS: «URLSession» trong một «Task»<br>Android: «OkHttp» trong một coroutine', 'Tin đổi chậm, ít người xem'],
  ['**Long polling**', 'Như trên, chỉ nới thời gian chờ ra', 'Hạ tầng cũ không cho giữ kênh'],
  ['**SSE**', 'iOS: «URLSession.bytes»<br>Android: «okhttp-sse»', 'Trạng thái đơn, tỉ số, câu trả lời AI'],
  ['**WebSocket**', 'iOS: «URLSessionWebSocketTask»<br>Android: «WebSocket» của «OkHttp»', 'Chat, game, cùng sửa một tài liệu'],
  ['**Push**', 'iOS: «APNs»<br>Android: «FCM»', 'Khi app đang đóng']], 'Năm cách nhận tin, thư viện trên từng hệ điều hành và việc hợp với')}

App giao đồ ăn dùng SSE cho màn hình đơn đang chạy, vì tin chỉ đi một chiều. Danh sách đơn cũ thì khách mở ra mới hỏi, còn lúc app đã đóng thì nhờ push. Hồi mới có vài nghìn khách, hỏi 30 giây một lần cũng đủ dùng, chưa cần tới kênh nào.

@ Kênh đứt thường không báo lỗi gì, màn hình chỉ đứng yên ở trạng thái cũ. Khách nhìn “đang nấu” suốt nửa tiếng và gọi điện mắng quán. App nên nhớ lần cuối nhận được tin là lúc nào. Quá một phút im lặng thì hiện “đang kết nối lại” và hỏi thẳng server một lần.

# Dữ liệu chỉ đổi vài lần một ngày, như menu hay lịch sử đơn, thì mở màn hình ra hỏi là đủ, thêm thao tác kéo xuống để làm mới. Ngay cả khi phỏng vấn, bạn cũng nên bắt đầu từ hỏi định kỳ. Khi con số cho thấy nó không kham nổi thì hãy đổi sang giữ kênh.`],
      v: ['decide', { title: 'Màn hình này nhận tin bằng cách nào?', nodes: {
        start: { q: 'Lúc có tin mới, người dùng có đang mở màn hình đó không?', y: 'mo', n: 'dong' },
        dong: { r: 'Push', d: 'App đang đóng thì không giữ được kết nối nào. Server phải nhờ Apple hoặc Google báo giúp, chương 21 nói kỹ.' },
        mo: { q: 'Dữ liệu có đổi trong lúc họ đang nhìn không?', y: 'nhieu', n: 'it' },
        it: { r: 'Mở ra thì hỏi', d: 'Menu, hồ sơ, lịch sử đơn. Hỏi một lần khi mở, kéo xuống thì hỏi lại. Không cần kênh nào.' },
        nhieu: { q: 'Tin về trễ nửa phút thì có hại gì không?', y: 'gap', n: 'cham' },
        cham: { r: 'Hỏi định kỳ', d: 'Khoảng 30 giây một lần, và ngừng hẳn khi màn hình bị che. Dễ làm nhất, server nào cũng chạy được.' },
        gap: { q: 'App có phải gửi lên nhiều lần mỗi giây không?', y: 'ws', n: 'sse' },
        ws: { r: 'WebSocket', d: 'Game, cùng vẽ, cùng gõ. Những việc quan trọng như đặt đơn vẫn nên đi qua HTTP.' },
        sse: { r: 'SSE', d: 'Tin một chiều là đủ, và nó vẫn là HTTP nên dễ gỡ lỗi. Khách bấm gì thì gửi bằng lời gọi bình thường.' } } }] }
  ],
  quiz: [
    { q: 'App xem tỉ số bóng đá có 200.000 người mở cùng lúc, cứ 10 giây hỏi server một lần. Server phải trả lời bao nhiêu lời gọi mỗi giây?', a: ['Khoảng 20.000', 'Khoảng 200.000', 'Khoảng 2.000.000'], c: 0, g: 0, at: 1, w: 'Lấy 200.000 chia cho 10. Cả trận chỉ có vài bàn thắng, nên gần như câu trả lời nào cũng giống hệt câu trước nó.' },
    { q: 'Màn hình xem shipper trên bản đồ chỉ nhận vị trí, khách không gửi gì lên. Cách nào vừa đủ dùng?', a: ['SSE, vì tin chỉ đi từ server về app', 'WebSocket, vì bản đồ cần kênh hai chiều', 'Push, vì khách có thể đóng app giữa chừng'], c: 0, g: 1, at: 6, w: 'WebSocket cũng chạy, nhưng bạn trả thêm công sức cho chiều gửi mà không dùng tới. Push thì không hợp với tin về vài giây một lần.' },
    { q: 'Kênh SSE đứt 20 giây rồi nối lại. Trong lúc đó đơn chuyển từ “đang nấu” sang “đang giao”, mà màn hình vẫn ghi “đang nấu”. App đã quên điều gì?', a: ['Đăng nhập lại trước khi mở kênh', 'Mở thêm một kênh dự phòng', 'Gửi kèm số của tin cuối đã nhận'], c: 2, g: 2, at: 3, w: 'Không có số đó thì server tưởng đây là máy mới và chỉ phát tin từ lúc này trở đi. Tin trong 20 giây kia không ai gửi lại.' },
    { q: 'Chọn cách nhận tin cho ba trường hợp của app giao đồ ăn: màn hình đơn đang chạy, menu quán, và lúc app đang đóng. Nói rõ vì sao bạn không chọn cách khác.', g: 1, at: 6, own: 'Màn hình đơn đang chạy dùng SSE. Tin chỉ đi một chiều nên không cần WebSocket, còn hỏi 5 giây một lần thì tốn hơn 10.000 lời gọi mỗi giây vào giờ trưa. Menu quán chỉ đổi vài lần một ngày nên mở ra thì hỏi, và dùng cache như chương 13. Lúc app đóng thì hệ điều hành không cho giữ kết nối, nên phải nhờ push báo cho khách, rồi khi mở lên app tự hỏi lại server.' },
    { q: 'Kênh đứt, app nối lại và xin “những gì mới từ 12:05” theo đồng hồ của máy. Đồng hồ đó chạy nhanh 3 phút. Khách sẽ gặp chuyện gì?', old: 'dong-bo', at: 2, a: ['Sót những tin có trong 3 phút vừa rồi', 'Nhận trùng những tin của 3 phút trước đó', 'Vẫn nhận đủ, vì server tự chỉnh giờ'], c: 0, w: 'Giờ thật mới 12:02 mà app xin từ 12:05, nên mọi tin nằm giữa bị bỏ qua. Đồng hồ chạy chậm thì mới bị trùng. Gửi số thứ tự do server phát ra thì không phải tin vào đồng hồ nào.' }
  ]
},
{
  id: 'trieu-ket-noi', name: 'Giữ hàng triệu kết nối cùng lúc', sum: 'Giữ một kết nối tốn gì, tin đi tới đúng máy bằng cách nào, và nối lại sao cho cả trăm nghìn app không dồn vào một giây.',
  goals: ['Ước lượng được số kết nối phải giữ, số máy cần có và số tin phải phát ra', 'Viết được phần nối lại trong app: đợi ngẫu nhiên, lâu dần, có mức trần', 'Lấy lại được phần đã lỡ lúc kênh đứt, không sót mà cũng không hiện trùng'],
  mine: 'Mở đoạn code nối lại trong app của bạn, hoặc trong thư viện mà app đang dùng. Tìm ba con số: lần đầu đợi bao lâu, tối đa đợi bao lâu, và có phần ngẫu nhiên nào không.',
  steps: [
    { t: 'Một máy khởi động lại, trăm nghìn app nối lại cùng lúc', s: 'Nối lại ồ ạt', g: 'v', src: ['rfc-ws', 'discord-elixir', 'tinh'], d: [`
App giao đồ ăn giờ đã giữ kênh cho khách, quán và shipper. Giờ trưa có chừng 100.000 kênh cùng mở, và một máy lo hết vẫn thấy nhàn. Rồi một buổi trưa, bên backend cập nhật phần mềm và khởi động lại máy đó.

Cả 100.000 app thấy kênh đứt trong cùng một giây. App nào cũng được viết là “đứt thì nối lại ngay”, nên tất cả ập về cùng lúc. Nối xong, mỗi app còn gọi thêm ba lời gọi để tải lại đơn. Vậy là server nhận ${calc('100000 * 3', '300.000')} lời gọi trong một giây, gấp ${calc('300000 / 2200', '136')} lần giờ trưa bình thường.

Máy vừa dậy đã gục. App lại thấy đứt, lại nối ngay, và vòng này không tự hết. Đặc tả WebSocket nói thẳng rằng việc đó chẳng khác gì một cuộc tấn công từ chối dịch vụ, mà kẻ tấn công lại chính là app của bạn. Discord từng gặp gần 5 triệu phiên cùng đổ vào mười tiến trình, và server cứ thế nghẽn dần rồi sập theo dây chuyền.

Kênh mở sẵn cho tin về nhanh, nhưng kéo theo ba câu hỏi mà cách hỏi định kỳ không có. Giữ ngần ấy kênh tốn bao nhiêu, tin đi tới đúng kênh bằng cách nào, và kênh đứt thì nối lại ra sao?`],
      v: sys('Khởi động lại giữa giờ trưa', 'app=100.000_app gate=Máy_giữ_kênh / . api', 'app-gate app-api', [
        ['Máy này đang giữ 100.000 kênh, thỉnh thoảng mới có một tin đi qua.', 'gate>app data đang nấu', { kv: [['Kênh đang mở', '100.000'], ['Lời gọi mỗi giây', '2.200']] }],
        ['Nó khởi động lại để cập nhật. Cả 100.000 app thấy kênh đứt trong cùng một giây.', '', { cut: ['app-gate'], tag: { gate: ['đang khởi động', 'amber'], app: ['mất kênh', 'amber'] }, kv: [['Kênh đang mở', '0'], ['Lời gọi mỗi giây', '2.200']] }],
        ['Máy vừa dậy thì tất cả nối lại ngay, rồi mỗi app gọi thêm ba lời gọi để tải lại đơn.', 'app>gate bad 100.000 lần nối; app>api bad 300.000 lời gọi', { kv: [['Kênh đang mở', '0'], ['Lời gọi mỗi giây', '300.000', 1]] }],
        ['Quá tải nên máy lại gục. App lại thấy đứt, lại nối ngay, và cứ thế lặp lại.', '', { cut: ['app-gate', 'app-api'], tag: { gate: ['quá tải', 'bad'], api: ['quá tải', 'bad'], app: ['mất kênh', 'amber'] }, kv: [['Kênh đang mở', '0'], ['Lời gọi mỗi giây', 'chỉ toàn báo lỗi', 1]] }]]) },
    { t: 'Giữ một kết nối tốn gì, và làm sao biết nó đã chết', s: 'Giá của kết nối', g: 'c', src: ['do-ketnoi', 'discord-elixir', 'rfc-ws', 'tinh'], new: { 'ping, pong': 'Tin rất nhỏ hai bên gửi qua lại để biết kết nối còn sống.' }, d: [`
Một kết nối im lặng gần như không cần CPU, chỉ tốn bộ nhớ để nhớ nó là ai. Đo thử trên một server nhỏ viết bằng «Node.js», 10.000 kết nối im lặng làm bộ nhớ tăng khoảng 100 MB, tức là ${calc('100e6 / 10000', '10 KB')} cho mỗi kết nối. Vậy 100.000 kênh cần chừng ${calc('100000 * 10e3', '1 GB')}, một máy bình thường vẫn chứa được. Discord còn để tới 500.000 phiên trên một máy.

Cái khó hơn là biết **kết nối nào còn sống**. Điện thoại vào thang máy thì mất sóng đột ngột, không kịp chào ai. Server vẫn tưởng kết nối còn đó nên cứ gửi tin vào chỗ trống. Phía app cũng không hay gì, màn hình đứng im mà chẳng có báo lỗi nào.

Vì vậy hai bên phải hỏi thăm nhau theo nhịp. Một bên gửi **ping**, bên kia đáp **pong**, mỗi tin chỉ vài byte. Quá hai nhịp không thấy đáp thì coi như đứt. Server dọn chỗ đó đi, còn app thì nối lại. Nhịp hỏi thăm này còn giúp router và nhà mạng khỏi quên mất một kết nối đang im lặng.

Nhịp dày thì phát hiện nhanh, nhưng mỗi lần hỏi là sóng di động phải thức dậy, và chương 22 sẽ tính xem việc đó tốn pin cỡ nào. App của ta chọn 30 giây khi màn hình đơn đang mở. Màn hình tắt thì đóng kênh luôn, khỏi hỏi thăm.`],
      v: seq('Hỏi thăm để biết còn sống', 'app=App gate=Server', {
        'App còn đó': [['1>0 ask ping', 'Cứ 30 giây, server gửi một tin rất nhỏ.', [['Server nghĩ', 'còn sống']]], ['0>1 ans pong', 'App đáp ngay, thư viện tự làm việc này.', [['Server nghĩ', 'còn sống']]], ['1>0 data đang giao', 'Có tin thật thì gửi như thường.', [['Server nghĩ', 'còn sống']]], ['1>0 ask ping', 'Im lặng thêm 30 giây thì hỏi thăm tiếp.', [['Server nghĩ', 'còn sống']]], ['0>1 ans pong', 'Kết nối vẫn dùng được.', [['Server nghĩ', 'còn sống']]]],
        'App mất sóng': [['0 bad vào thang máy', 'Sóng mất đột ngột nên máy không kịp báo gì.', [['Server nghĩ', 'còn sống']]], ['1x0 data đang giao', 'Server gửi vào kết nối cũ. Tin mất mà nó không hay.', [['Server nghĩ', 'còn sống']]], ['1x0 ask ping', 'Nhịp thứ nhất không ai đáp.', [['Server nghĩ', 'chờ thêm một nhịp']]], ['1x0 ask ping', 'Nhịp thứ hai cũng im lặng.', [['Server nghĩ', 'có lẽ đã đứt']]], ['1 amber đóng kết nối', 'Quá hai nhịp thì server dọn chỗ. Khách quay lại sẽ mở một kết nối mới.', [['Server nghĩ', 'đã đứt', 1]]]] }) },
    { t: 'Đưa tin tới đúng máy đang giữ kênh của khách', s: 'Tìm đúng kênh', g: 'c', src: ['slack-rt', 'discord-elixir', 'hi-patterns', 'tinh'], new: { gateway: 'Máy chuyên giữ kết nối với app và chuyển tin, không làm việc gì khác.', 'pub/sub': 'Bên gửi đăng tin lên một chủ đề, ai đăng ký chủ đề đó thì nhận được.', 'fan-out': 'Một tin phải chép ra cho nhiều người nhận.' }, d: [`
Kênh nhiều lên thì phải chia cho nhiều máy, gọi là **gateway**, chuyên giữ kết nối và chuyển tin. Lúc này nảy ra một chuyện. Quán bấm “đã nấu xong”, lời gọi đó rơi vào một server API bất kỳ. Còn kênh của khách thì đang nằm ở gateway số 2. Server API làm sao biết mà gửi tới đó?

Cách hay dùng là đặt một trạm phát tin ở giữa, làm việc theo kiểu **pub/sub**:

- Khách mở màn hình đơn 88 thì gateway số 2 đăng ký chủ đề «don-88» với trạm.
- Server API ghi vào database xong thì đăng tin lên chủ đề «don-88», không cần biết ai đang nghe.
- Trạm chỉ chuyển tin cho gateway nào đã đăng ký, rồi gateway đưa xuống điện thoại.

Một tin phải chép ra cho nhiều người nhận gọi là **fan-out**. Đơn 88 chỉ có khách, quán và shipper nghe nên nhẹ tênh. Phòng chat 30.000 người thì khác. Discord từng mất từ 0,9 tới 2,1 giây chỉ để phát một sự kiện cho phòng cỡ đó, vì gửi lần lượt cho từng người. Họ chữa bằng cách gửi **mỗi máy một bản**, rồi máy đó tự chia cho những người nó đang giữ. Slack cũng làm như vậy.

~ Bưu điện trung tâm không phát thư tới từng nhà. Họ gửi mỗi phường một bao, phường nào có người nhận thì mới có bao, rồi bưu tá phường mới chia ra từng nhà.`],
      v: sys('Quán bấm “đã nấu xong”', 'shop api hub gate1=Gateway_1 / . db gate2=Gateway_2 user', 'shop-api api-db api-hub hub-gate1 hub-gate2 gate2-user', {
        'Ai đăng ký thì nhận': [
          ['Khách mở đơn 88. Gateway 2 đang giữ kênh của khách, nên nó đăng ký chủ đề «don-88».', 'user>gate2 ask xem đơn 88; gate2>hub ask đăng ký', { dim: 'gate1' }],
          ['Quán bấm “đã nấu xong”. Server ghi vào database trước đã.', 'shop>api ask đã nấu xong; api>db data ghi', { tag: { hub: ['don-88: Gateway 2', 'fin'] } }],
          ['Ghi xong, server đăng tin lên chủ đề. Nó không cần biết ai đang nghe.', 'api>hub data don-88', { tag: { hub: ['don-88: Gateway 2', 'fin'] } }],
          ['Trạm chuyển đúng một bản cho Gateway 2, rồi tin xuống điện thoại. Gateway 1 không phải làm gì.', 'hub>gate2 data don-88; gate2>user data nấu xong', { dim: 'gate1', tag: { hub: ['don-88: Gateway 2', 'fin'] } }]],
        'Gửi cho mọi gateway': [
          ['Không ai đăng ký gì cả, nên server đăng tin và trạm phải gửi cho tất cả.', 'api>hub data don-88'],
          ['Gateway 1 nhận về chỉ để bỏ đi. Có 20 gateway thì mỗi tin chép ra 20 bản, mà chỉ một bản có ích.', 'hub>gate1 bad; hub>gate2 data don-88', { tag: { gate1: ['không ai cần', 'bad'] } }]] }) },
    { t: 'Nối lại ngẫu nhiên, lần sau đợi lâu hơn lần trước', s: 'Đợi rồi mới nối', g: 'm', src: ['rfc-ws', 'aws-jitter', 'chay', 'tinh'], new: { backoff: 'Mỗi lần hỏng thì đợi lâu hơn lần trước rồi mới thử lại.', jitter: 'Phần ngẫu nhiên trong khoảng đợi, để các máy không thử lại cùng lúc.' }, d: [`
Quay lại với 100.000 app ở bước 1. Chỉ cần sửa hai điều trong app là server sống được.

**Đợi lâu dần.** Lần đầu đợi ít, hỏng nữa thì đợi gấp đôi, tới một mức trần thì thôi. Cách này gọi là **backoff**. Nếu chỉ làm có thế thì chưa đủ, vì cả 100.000 app vẫn đợi những khoảng giống hệt nhau rồi lại ập về cùng lúc.

**Đợi ngẫu nhiên.** Mỗi app tự bốc một con số trong khoảng đó, phần ngẫu nhiên này gọi là **jitter**. Rải đều 100.000 app trong 5 giây thì mỗi giây chỉ còn ${calc('100000 / 5', '20.000')} lần thử.`, swift({ title: 'Ba máy, năm lần thử, không máy nào giống máy nào', run: `máy 1: 2.8  7.5  19.4  17.8  26.7
máy 2: 3.0  7.5  11.9  30.6  18.7
máy 3: 0.6  7.0  12.3  2.9  13.0` })`
// chờ tối đa 5, 10, 20, 40 rồi 60 giây, và bốc ngẫu nhiên trong đó
func wait(_ tries: Int, _ dice: inout Dice) -> Double {
    let most = min(60, 5 * pow(2, Double(tries)))
    return .random(in: 0...most, using: &dice)
}

for phone in 1...3 {
    var dice = Dice(state: UInt64(phone))
    let waits = (0..<5).map { tries in
        String(format: "%.1f", wait(tries, &dice))
    }
    print("máy \(phone):", waits.joined(separator: "  "))
}`, `
Lần đầu bốc trong khoảng 0 tới 5 giây là theo đúng lời khuyên của đặc tả WebSocket. Còn vài điều nhỏ hay bị quên:

- Nối được rồi thì đưa số lần thử về 0, nhưng đợi kênh chạy yên vài giây đã. Kênh vừa mở lại đứt ngay thì không tính là nối được.
- Máy vừa có sóng trở lại, hoặc khách vừa mở app lên, thì bỏ qua khoảng đợi mà nối luôn. Lúc đó chỉ có một máy quay lại chứ không phải cả trăm nghìn.

Trong hình là mô phỏng 100.000 app trong một phút, với một server nhận nổi 10.000 app mỗi giây. Hình giả định rằng từ chối một app tốn bằng một phần mười việc nhận nó. Vì vậy khi quá nhiều app gõ cửa cùng lúc, server chỉ lo từ chối cũng hết sức.`],
      v: ['burst', { title: '100.000 app nối lại sau khi server khởi động lại', n: 1e5, cap: 1e4, secs: 60, modes: [
        { name: 'Nối lại ngay', next: k => k ? 1 : 0, note: 'Giây nào cả 100.000 app cũng gõ cửa. Server dành hết sức để từ chối nên không nhận được ai, và một phút sau vẫn y như vậy.' },
        { name: 'Đợi gấp đôi', next: k => k ? Math.min(60, 2 ** (k - 1)) : 0, note: 'Số lần thử giảm mười lần, nhưng tất cả vẫn đến trong cùng một giây. Giữa hai đợt thì server ngồi không, tới đợt thì lại nghẽn.' },
        { name: 'Đợi gấp đôi, có ngẫu nhiên', next: (k, r) => r() * Math.min(60, 5 * 2 ** k), note: 'Các app rải đều ra nên giây nào server cũng nhận được vài nghìn. Chừng hai mươi giây là gần như ai cũng có kênh trở lại.' }] }] },
    { t: 'Mở kênh trước, rồi mới hỏi xem đã lỡ những gì', s: 'Lấy phần đã lỡ', g: 'm', src: ['mdn-sse', 'fb-messenger', 'chay'], d: [`
Kênh nối lại được rồi, nhưng nó chỉ phát những tin có **từ lúc này trở đi**. Những gì xảy ra lúc kênh đứt thì app phải tự hỏi, bằng đúng mốc đồng bộ của chương 17.

Thứ tự hai việc này quan trọng hơn bạn nghĩ. Nhiều app hỏi phần lỡ trước, xong xuôi mới mở kênh. Giữa hai việc đó có một khe hở vài giây, và tin nào rơi vào khe thì không ai đưa cho app nữa:`, swift({ title: 'Cùng một tin, hai thứ tự', run: `hỏi lúc 10, mở kênh lúc 15: đang nấu, bỏ 0 tin trùng
mở kênh lúc 10, hỏi lúc 15: nấu xong, bỏ 1 tin trùng` })`
struct Change { let at: Int, version: Int, text: String }

// đơn 88 đổi hai lần, tính theo giây kể từ lúc kênh đứt
let log = [Change(at: 5, version: 4, text: "đang nấu"),
           Change(at: 12, version: 5, text: "nấu xong")]

func shown(askAt: Int, openAt: Int) -> String {
    let missed = log.filter { $0.at <= askAt }  // hỏi phần lỡ
    let live = log.filter { $0.at > openAt }    // tin qua kênh
    var have = Change(at: 0, version: 3, text: "đã nhận")
    var twice = 0
    for change in missed + live {
        if change.version > have.version { have = change }
        else { twice += 1 }                     // cũ hơn thì bỏ
    }
    return "\(have.text), bỏ \(twice) tin trùng"
}

print("hỏi lúc 10, mở kênh lúc 15:", shown(askAt: 10, openAt: 15))
print("mở kênh lúc 10, hỏi lúc 15:", shown(askAt: 15, openAt: 10))`, `
Mở kênh trước thì có tin về hai lần, nhưng trùng thì dễ xử lý. Mỗi đơn có số phiên bản, bản nào không mới hơn bản đang có thì bỏ qua. Còn sót một tin thì app không có cách nào tự biết.

Nếu trong hàng chờ của chương 16 còn việc chưa gửi thì gửi đi trước khi hỏi phần lỡ. Đứt kênh quá lâu, đến mức server không còn giữ sổ thay đổi, thì app tải lại từ đầu như chương 17 đã nói.`],
      v: seq('Quán nấu xong đúng lúc app đang nối lại', 'app=App api=Server', {
        'Hỏi trước, mở kênh sau': [['0>1 ask tôi lỡ gì?', 'Giây thứ 10, app hỏi phần lỡ.', [['Màn hình', 'đã nhận']]], ['1>0 ans đang nấu', 'Server trả lời những gì có tới lúc này.', [['Màn hình', 'đang nấu']]], ['1 amber quán nấu xong', 'Giây 12, đơn đổi. Kênh chưa mở nên không ai báo cho app.', [['Màn hình', 'đang nấu']]], ['0>1 ask mở kênh', 'Giây 15, kênh mở ra, nhưng nó chỉ phát tin từ đây về sau.', [['Màn hình', 'đang nấu']]], ['0 bad vẫn là đang nấu', 'Màn hình sai cho tới lần đổi kế tiếp.', [['Màn hình', 'đang nấu', 1]]]],
        'Mở kênh trước, hỏi sau': [['0>1 ask mở kênh', 'Giây thứ 10, app mở kênh trước.', [['Màn hình', 'đã nhận']]], ['1>0 data nấu xong, bản 5', 'Giây 12, đơn đổi và tin về ngay qua kênh.', [['Màn hình', 'nấu xong']]], ['0>1 ask tôi lỡ gì?', 'Giây 15, app mới hỏi phần lỡ.', [['Màn hình', 'nấu xong']]], ['1>0 ans nấu xong, bản 5', 'Server gửi lại cả bản mà app đã có.', [['Màn hình', 'nấu xong']]], ['0 safe bỏ bản trùng', 'App đang có bản 5 rồi nên bỏ qua. Màn hình đúng.', [['Màn hình', 'nấu xong', 1]]]] }) },
    { t: 'Đóng kênh đúng lúc, và thay máy mà khách không hay', s: 'Đóng và thay máy', g: 'm', src: ['slack-ws', 'slack-rt', 'discord-ws', 'tinh'], d: [`
Kênh rẻ nhất là kênh không cần mở. App nên đóng kênh khi vào nền, vì hệ điều hành cũng sắp dừng app lại, và từ đó trở đi push sẽ lo tiếp. Kênh đang mở thì chỉ nên nhận những gì đang nằm trên màn hình. Slack chỉ gửi trạng thái online của những người đang hiện ra trước mắt bạn. Discord thì gửi **phần thay đổi** thay cho cả danh sách. Cùng với một cách nén tốt hơn, họ giảm được gần 40% dữ liệu.

Còn khi cần thay một gateway thì đừng tắt ngang. Cho nó ngừng nhận kênh mới, rồi báo cho từng app “hãy nối sang máy khác trong 10 phút tới”. Mỗi app tự bốc một lúc ngẫu nhiên trong khoảng đó. Chừng ấy thời gian thì 100.000 app chỉ còn là ${calc('100000 / 600', '167')} lần nối lại mỗi giây, và khách không thấy gì khác.

Load balancer đứng trước cũng phải hợp với kênh sống lâu. Slack từng dùng một loại mà mỗi lần đổi danh sách máy là phải nạp lại. Tiến trình cũ phải nằm lại nhiều giờ để đợi các WebSocket rút hết. Sau này họ chuyển sang loại đổi được danh sách ngay lúc đang chạy.

@ Phần này hỏng thì khách thấy tin về chậm đúng vào giờ đông nhất, hoặc màn hình cứ nhấp nháy “đang kết nối lại”. App nên gửi về hai con số. Một là từ lúc server ghi tới lúc màn hình đổi mất bao lâu, hai là mỗi giờ phải nối lại mấy lần.

# Vài nghìn người mở cùng lúc thì một server và cách hỏi 30 giây một lần là đủ, chưa cần gateway hay trạm phát tin. Bạn cũng có thể thuê dịch vụ giữ kênh có sẵn, như Firestore, rồi tự dựng khi hoá đơn đắt hơn công làm.`],
      v: ['timeline', { title: 'Thay một gateway đang giữ 100.000 kênh', unit: 'phút', tick: 2, keys: { run: 'Phục vụ bình thường', wait: 'Đang chuyển', block: 'Hỏng hoặc đã tắt', other: 'Vừa bật, chờ khách' }, modes: [
        { name: 'Tắt ngang', lanes: [{ n: 'Gateway cũ', segs: [[0, 2, '100.000 kênh', 'run'], [2, 12, 'đã tắt', 'block']] }, { n: 'Gateway mới', segs: [[2, 5, 'nghẽn vì nối ồ ạt', 'block'], [7, 7, '100.000 kênh', 'run']] }, { n: 'Khách', segs: [[0, 2, 'bình thường', 'run'], [2, 5, 'đang kết nối lại', 'block'], [7, 7, 'bình thường', 'run']] }], note: 'Mọi app cùng đứt trong một giây. Máy mới phải chịu cả đợt nối lại một lúc, và khách thấy ngay.' },
        { name: 'Rút dần 10 phút', lanes: [{ n: 'Gateway cũ', segs: [[0, 2, '100.000 kênh', 'run'], [2, 10, 'rút dần', 'wait'], [12, 2, 'tắt', 'block']] }, { n: 'Gateway mới', segs: [[1, 1, '', 'other'], [2, 10, '167 kênh mỗi giây', 'wait'], [12, 2, '', 'run']] }, { n: 'Khách', segs: [[0, 14, 'bình thường, mỗi app chỉ đứt một chớp', 'run']] }], note: 'Mỗi app chuyển sang máy mới vào một lúc khác nhau. Lúc máy cũ tắt thì không còn ai ở đó.' }] }] }
  ],
  quiz: [
    { q: 'Phòng chat có 30.000 người đang mở, nằm rải trên 20 gateway. Có một tin nhắn mới. Trạm phát tin nên gửi đi bao nhiêu bản?', a: ['30.000 bản, mỗi người một bản', '20 bản, mỗi gateway một bản', 'Một bản, cho gateway gần nhất'], c: 1, g: 0, at: 3, w: `Mỗi gateway nhận một bản rồi tự chia cho những người nó đang giữ. Đường mạng giữa các server nhờ vậy nhẹ đi ${calc('30000 / 20', '1.500')} lần.` },
    { q: 'App của bạn nối lại sau 1, 2, 4 rồi 8 giây. Server giữ kênh vừa khởi động lại, và biểu đồ hiện những cột rất cao, xen giữa là khoảng trống. Đoạn nối lại đang thiếu điều gì?', a: ['Một mức trần cho khoảng đợi', 'Phần ngẫu nhiên trong khoảng đợi', 'Bước đưa số lần thử về 0'], c: 1, g: 1, at: 4, w: 'Các cột cao là lúc mọi app cùng thử. Khoảng đợi có dài ra thì chúng vẫn dài bằng nhau, chỉ có bốc ngẫu nhiên mới tách được chúng ra.' },
    { q: 'Khách ra khỏi hầm, kênh nối lại được ngay. Vậy mà đơn vẫn ghi “đang nấu” dù quán nấu xong từ năm phút trước. Vì sao?', a: ['Kênh chỉ phát những tin có từ lúc nó được mở', 'Kênh ưu tiên khách mới nên khách cũ phải đợi', 'Điện thoại đang tắt quyền nhận thông báo'], c: 0, g: 2, at: 5, w: 'Nối lại mới là một nửa công việc. Nửa còn lại là hỏi server phần đã lỡ, tính từ mốc cuối cùng app có.' },
    { q: 'Kể lại những việc app làm từ lúc kênh đứt tới lúc màn hình đúng trở lại. Nhắc tới khoảng đợi, thứ tự các việc sau khi nối lại, và điều khách nhìn thấy.', g: 2, at: 5, own: 'App thấy hai nhịp hỏi thăm không ai đáp thì coi như đứt, và hiện “đang kết nối lại”. Nó bốc một khoảng đợi ngẫu nhiên từ 0 tới 5 giây, hỏng nữa thì đợi lâu gấp đôi, tối đa 60 giây. Nối được rồi, nó để kênh mở, gửi các việc còn trong hàng chờ, rồi hỏi phần đã lỡ từ mốc đồng bộ cuối cùng. Tin về hai lần thì so số phiên bản mà bỏ bản cũ. Xong hết mới tắt dòng “đang kết nối lại”.' },
    { q: 'Kênh cứ mở ra là bị đóng ngay, kèm mã 401. App nên làm gì?', old: 'dang-nhap', at: 5, a: ['Đợi lâu dần rồi nối lại cho tới khi được', 'Xin token mới một lần rồi nối lại', 'Xoá dữ liệu và đưa về màn hình đăng nhập'], c: 1, w: 'Token hết hạn thì nối bao nhiêu lần cũng vậy, càng đợi càng phí. Chỉ khi xin token mới cũng bị từ chối thì mới bắt khách đăng nhập lại.' }
  ]
},
{
  id: 'push', name: 'Push notification chỉ là lời nhắc', sum: 'Một thông báo đi qua những đâu, mất ở chỗ nào, và vì sao app không nên lấy nội dung của nó làm dữ liệu.',
  goals: ['Kể được đường đi của một thông báo, và chỉ ra những nơi nó có thể mất hoặc tới trễ', 'Đặt được mã gộp, hạn dùng và độ ưu tiên cho từng loại thông báo', 'Thiết kế được phần server: cất địa chỉ của từng máy, không gửi trùng, và gửi cho hàng triệu người mà không tự làm mình sập'],
  mine: 'Mở phần nhận thông báo trong app của bạn. Có dòng nào lấy nội dung thông báo ghi thẳng vào dữ liệu, như cộng thêm một vào số tin chưa đọc không? Thử bật chế độ máy bay, gửi ba thông báo rồi tắt đi, và xem màn hình có còn đúng không.',
  steps: [
    { t: 'Gửi ba thông báo mà khách chỉ thấy một', s: 'Thông báo bị mất', g: 'v', src: ['ap-apns', 'fcm-collapse', 'ap-pushserver'], new: { APNs: 'Dịch vụ của Apple, nhận thông báo từ server của bạn rồi chuyển xuống máy.', FCM: 'Dịch vụ của Google làm cùng việc với APNs, dùng cho Android và gửi được cả sang iOS.' }, d: [`
Khách xuống hầm gửi xe và mất sóng mười phút. Trong lúc đó quán bắt đầu nấu, nấu xong, rồi shipper tới cửa, và server gửi đủ ba thông báo. Lên khỏi hầm, điện thoại rung đúng một lần rồi hiện “shipper đã tới”.

Không bên nào làm sai cả. Thông báo phải đi nhờ dịch vụ của hãng làm hệ điều hành, là **APNs** của Apple hoặc **FCM** của Google. Khi máy đang mất sóng, APNs cất giúp cho tới lúc máy trở lại, nhưng **mỗi app chỉ được cất một thông báo**, thường là cái gửi sau cùng. FCM rộng rãi hơn, giữ được 100 tin. Quá số đó thì nó bỏ hết và báo cho app tự hỏi lại từ đầu.

Vậy mà nhiều app vẫn lấy thông báo làm dữ liệu. Nhận được tin nào thì cộng một vào số chưa đọc, hoặc ghép thêm một dòng vào đoạn chat. App viết như vậy sẽ sai ngay lần đầu khách xuống hầm, và cứ sai mãi vì không có gì sửa lại cho nó.

Hãy coi thông báo như một **lời nhắc**, rằng đơn 88 có gì đó mới. Còn mới ra sao thì app hỏi server, tính từ mốc đồng bộ ở chương 17. Khi đó thông báo có rơi mất hai cái thì màn hình vẫn đúng.

~ Bưu tá tới mà nhà khoá cửa thì họ nhét lại một tờ giấy báo, nhắn bạn ra quầy lấy bưu phẩm. Tờ giấy có thể bay mất, có khi lại tới hai tờ, nhưng bưu phẩm vẫn nằm yên ở quầy.`],
      v: sys('Ba lần đổi trạng thái lúc khách ở dưới hầm', 'api push app / db . local', 'api-push push-app api-db app-local', {
        'Lấy thông báo làm dữ liệu': [
          ['Quán bắt đầu nấu. Khách đang mất sóng nên APNs cất tin lại.', 'api>push data đang nấu', { cut: ['push-app'], tag: { push: ['giữ: đang nấu', 'amber'] }, kv: [['Đơn trong máy', 'đã nhận']] }],
          ['Quán nấu xong. Mỗi app chỉ có một chỗ cất, nên tin mới thay tin cũ.', 'api>push data nấu xong', { cut: ['push-app'], tag: { push: ['giữ: nấu xong', 'amber'] }, kv: [['Đơn trong máy', 'đã nhận']] }],
          ['Shipper tới cửa. Tin này lại thay tin trước.', 'api>push data tới cửa', { cut: ['push-app'], tag: { push: ['giữ: tới cửa', 'amber'] }, kv: [['Đơn trong máy', 'đã nhận']] }],
          ['Khách lên khỏi hầm và nhận đúng một tin. App ghi thêm một dòng, còn hai dòng kia không bao giờ tới.', 'push>app data tới cửa; app>local bad ghi 1 trong 3', { kv: [['Đơn trong máy', 'thiếu hai lần đổi', 1]] }]],
        'Coi như lời nhắc': [
          ['Vẫn ba lần đổi đó, và APNs vẫn chỉ giữ tin cuối.', 'api>push data tới cửa', { cut: ['push-app'], tag: { push: ['giữ: tới cửa', 'amber'] }, kv: [['Đơn trong máy', 'đã nhận']] }],
          ['Khách lên khỏi hầm, máy rung một lần. App hiểu là đơn 88 có gì mới.', 'push>app data đơn 88', { kv: [['Đơn trong máy', 'đã nhận']] }],
          ['App hỏi server mọi thay đổi kể từ mốc nó đang có, và nhận đủ cả ba.', 'app>push ask có gì sau mốc 40?; db>api data 3 thay đổi', { hot: 'app api db', name: { push: 'Internet' }, kv: [['Đơn trong máy', 'đang hỏi']] }],
          ['Ghi cả ba vào kho trong máy. Hai thông báo đã mất không làm sai điều gì.', 'app>local safe ghi cả 3', { kv: [['Đơn trong máy', 'đủ ba lần đổi', 1]] }]] }) },
    { t: 'Một thông báo đi qua những đâu trước khi máy rung', s: 'Đường đi của push', g: 'c', src: ['ap-pushserver', 'ap-token', 'ap-apns', 'ap-bgtask', 'fcm-life'], new: { 'device token': 'Địa chỉ của một app trên một máy, dùng để gửi thông báo tới đúng nơi.' }, d: [`
Server của bạn không nối thẳng tới điện thoại được, nhất là khi app đang đóng. Bù lại, máy luôn giữ sẵn **một kết nối** với Apple hoặc Google, và mọi app trên máy dùng chung kết nối đó. Nhờ vậy, app của bạn nằm im trong nền mà vẫn được gọi dậy.

- Lúc mở lên, app xin hệ điều hành một **device token** rồi gửi về server của bạn. Đó là địa chỉ của riêng app này trên riêng máy này.
- Khi có tin, server gửi nội dung kèm token cho APNs hoặc FCM.
- Bên đó trả lời ngay là đã nhận, rồi tự tìm cách đưa tin xuống máy.

! APNs trả «200» thì mới chỉ có nghĩa là Apple **đã nhận để giao**. Lúc đó máy có thể đang tắt, đang tiết kiệm pin, hoặc khách đã tắt thông báo của app. Hai tin gửi sát nhau còn có thể tới ngược thứ tự. Không ai báo lại cho server là khách đã nhìn thấy.

Muốn biết tin có tới hay không thì bạn phải tự đo. Trên iOS có «Notification Service Extension», một đoạn code nhỏ được chạy mỗi khi có thông báo về, và nó kịp gọi server một câu “máy này nhận rồi”. So số đó với số đã gửi thì bạn thấy ngay push đang khoẻ hay yếu.`],
      v: seq('Server gửi “shipper đã tới”', 'api=Server push=APNs app=App', {
        'Máy đang có mạng': [['0>1 ask tới cửa, kèm token', 'Server gửi nội dung cùng địa chỉ của máy.', [['Server biết', 'chưa rõ']]], ['1>0 ans 200', 'Apple trả lời ngay, trước cả khi tin xuống tới máy.', [['Server biết', 'Apple đã nhận']]], ['1>2 data tới cửa', 'Tin đi theo kết nối mà máy luôn giữ với Apple.', [['Server biết', 'Apple đã nhận']]], ['2>0 safe máy nhận rồi', 'Muốn biết chắc thì app phải tự báo về.', [['Server biết', 'máy đã nhận', 1]]]],
        'Máy đang mất mạng': [['0>1 ask tới cửa, kèm token', 'Server gửi y như lần trước.', [['Server biết', 'chưa rõ']]], ['1>0 ans 200', 'Câu trả lời cũng y hệt, nên nhìn từ server thì không phân biệt được.', [['Server biết', 'Apple đã nhận']]], ['1x2 data tới cửa', 'Máy không có mạng. APNs cất tin lại, tối đa tới hạn dùng của nó.', [['Server biết', 'Apple đã nhận']]], ['1 amber hết hạn dùng', 'Quá hạn mà máy chưa trở lại thì tin bị bỏ, và không ai báo cho server.', [['Server biết', 'Apple đã nhận', 1]]]] }) },
    { t: 'Đặt mã gộp, hạn dùng và độ ưu tiên cho từng loại', s: 'Gộp, hạn, ưu tiên', g: 'm', src: ['ap-apns', 'ap-payload', 'fcm-collapse', 'fcm-prio', 'chay'], new: { payload: 'Nội dung đi kèm thông báo, tối đa 4 KB.' }, d: [`
Mỗi thông báo gửi đi có ba phần chỉnh được, mà nhiều app bỏ trống cả ba.

- **Mã gộp.** Tin sau có cùng mã thì thay chỗ tin trước trên màn hình khoá. Đơn 88 đổi ba lần cũng chỉ nên hiện một dòng, và dòng đó luôn mới.
- **Hạn dùng.** Quá giờ mà chưa giao được thì bỏ luôn. Khách mở máy lúc tối đâu cần thấy “giảm giá tới 13 giờ”.
- **Độ ưu tiên.** Mức cao thì máy báo ngay. Mức thường để máy chọn lúc tiện, và có thể gom nhiều tin lại cho đỡ tốn pin.

${grid('Loại tin|Mã gộp|Hạn dùng|Ưu tiên', [
  ['Đơn đổi trạng thái', '«don-88»', '30 phút', 'Cao'],
  ['Shipper nhắn tin', 'Không gộp, tin nào cũng hiện', '1 ngày', 'Cao'],
  ['Mã giảm giá buổi trưa', '«trua-20-3»', 'Tới 13 giờ', 'Thường'],
  ['Gọi app dậy tải dữ liệu', '«dong-bo»', '1 giờ', 'Thường, bắt buộc']], 'Mã gộp, hạn dùng và độ ưu tiên cho bốn loại thông báo của app giao đồ ăn')}`, swift({ title: 'Ba dòng đầu thư và nội dung gửi cho APNs', run: `apns-collapse-id: don-88
apns-expiration: 1800001800
apns-priority: 10
{"aps":{"alert":{"loc-key":"nau_xong"}},"order":88}` })`
struct Push {
    let order: Int, text: String     // tên câu chữ có sẵn trong app
    let group: String, minutes: Int, urgent: Bool

    func send(now: Int) {
        print("apns-collapse-id: \(group)")
        print("apns-expiration: \(now + minutes * 60)")
        print("apns-priority: \(urgent ? 10 : 5)")
        print(#"{"aps":{"alert":{"loc-key":"\#(text)"}},"order":\#(order)}"#)
    }
}

let cooked = Push(order: 88, text: "nau_xong",
                  group: "don-88", minutes: 30, urgent: true)
cooked.send(now: 1_800_000_000)`, `
Phần nội dung, gọi là **payload**, chỉ nên có mã đơn và loại tin. Apple cũng dặn đừng để dữ liệu riêng tư trong đó, nên số điện thoại và địa chỉ của khách thì để app tự hỏi server. Còn «loc-key» là tên của một câu có sẵn trong app, nhờ vậy máy đang để tiếng nào thì hiện tiếng đó.

FCM cũng có đủ ba phần này, với tên «collapse_key», «ttl» và «priority». Bạn cần nhớ thêm là FCM chỉ nhận bốn mã gộp cùng lúc cho mỗi máy.`],
      v: strips('Màn hình khoá sau ba lần đơn đổi trạng thái', 'Server_gửi Màn_hình_khoá', {
        'Không đặt mã gộp': [
          ['Tin đầu tiên hiện lên, khách thấy vui.', ['+đang_nấu', '+đang_nấu'], [['Số dòng của đơn 88', '1']]],
          ['Tin thứ hai nằm chồng lên. Dòng cũ vẫn còn đó dù không còn đúng.', ['đang_nấu +nấu_xong', 'đang_nấu +nấu_xong'], [['Số dòng của đơn 88', '2']]],
          ['Ba dòng cho một đơn. Khách phải đọc giờ mới biết dòng nào mới nhất.', ['đang_nấu nấu_xong +tới_cửa', '!đang_nấu !nấu_xong +tới_cửa'], [['Số dòng của đơn 88', '3', 1]]]],
        'Mã gộp là don-88': [
          ['Tin đầu tiên hiện lên, kèm mã «don-88».', ['+đang_nấu', '+đang_nấu'], [['Số dòng của đơn 88', '1']]],
          ['Tin thứ hai có cùng mã nên thay luôn chỗ tin trước.', ['đang_nấu +nấu_xong', '+nấu_xong'], [['Số dòng của đơn 88', '1']]],
          ['Đơn đổi bao nhiêu lần thì vẫn một dòng, và dòng đó luôn đúng.', ['đang_nấu nấu_xong +tới_cửa', '+tới_cửa'], [['Số dòng của đơn 88', '1', 1]]]] }) },
    { t: 'Cất token theo từng máy, và biết khi nào phải xoá', s: 'Bảng token', g: 'm', src: ['ap-token', 'ap-apnsloi', 'fcm-token', 'chay'], d: [`
Một người có thể dùng hai điện thoại và một máy tính bảng, nên token phải cất **theo máy**. Mỗi lần mở lên, app xin lại token rồi gửi về server. Đừng cất token trong máy để dùng dần, vì nó đổi khi khách khôi phục máy từ bản sao lưu hay cài lại hệ điều hành.

Bảng dưới đây lấy token làm khoá chính. Nhờ vậy, một máy đổi người đăng nhập thì dòng cũ được đổi chủ chứ không sinh thêm dòng mới:`, pg({ title: 'iPad của quán đổi từ An sang Bình', run: `ipad-quan | 2
iphone-an | 1` })`
CREATE TABLE devices (
  token   text PRIMARY KEY,
  user_id int NOT NULL,
  seen_at timestamp NOT NULL
);

-- app gọi mỗi lần mở lên
PREPARE seen AS
INSERT INTO devices VALUES ($1, $2, $3)
ON CONFLICT (token) DO UPDATE
SET user_id = EXCLUDED.user_id, seen_at = EXCLUDED.seen_at;

EXECUTE seen('ipad-quan', 1, '2027-03-01 08:00');  -- An
EXECUTE seen('iphone-an', 1, '2027-03-02 12:30');
EXECUTE seen('ipad-quan', 2, '2027-03-05 07:55');  -- Bình

SELECT token, user_id FROM devices ORDER BY token;`, `
Thêm được thì cũng phải biết xoá. Có ba lúc cần dọn:

- **Khách đăng xuất.** App báo server xoá dòng của máy đó, kẻo thông báo của họ vẫn hiện cho người dùng sau.
- **APNs trả mã «410».** Token đã hết hiệu lực, thường vì khách xoá app. Mã này kèm một mốc giờ, và ta chỉ xoá khi máy chưa gửi lại token nào sau mốc đó.
- **Một tháng không thấy máy mở app.** FCM khuyên dọn luôn những token như vậy. Gửi vào đó gần như chắc chắn không ai nhận, mà số liệu tỉ lệ nhận được lại xấu đi oan.`],
      v: ['tabs', { title: 'Ai nhận được thông báo của An?', tabs: [
        { name: 'An đăng nhập hai máy', s: { 'iPad quán': 'của An', 'iPhone của An': 'của An', 'Tin của An tới': '2 máy' }, n: 'Mỗi máy một dòng, và cả hai cùng thuộc về An. Đơn của An đổi thì cả hai máy cùng rung.' },
        { name: 'Bình vào iPad quán', s: { 'iPad quán': 'của Bình', 'iPhone của An': 'của An', 'Tin của An tới': '1 máy' }, n: 'Token của iPad vẫn như cũ, nên dòng đó chỉ đổi chủ. Từ giờ tin của An chỉ tới iPhone.' },
        { name: 'Nếu cất theo người', s: { 'iPad quán': 'của cả hai', 'iPhone của An': 'của An', 'Tin của An tới': '2 máy' }, n: 'Bảng có hai dòng cùng một token, một của An và một của Bình. Bình đang cầm iPad mà vẫn thấy thông báo của An, tức là lộ chuyện riêng của người khác.' },
        { name: 'An xoá app', s: { 'iPad quán': 'của Bình', 'iPhone của An': 'trả mã 410', 'Tin của An tới': 'không máy nào' }, n: 'Lần gửi kế tiếp, APNs trả mã «410» và server xoá dòng này. An cài lại app thì có token mới, và thêm một dòng mới.' }] }] },
    { t: 'Gửi cho hai triệu người mà không tự làm server sập', s: 'Gửi hàng loạt', g: 'm', src: ['fcm-scale', 'tinh'], d: [`
Phòng marketing muốn 11 giờ trưa gửi mã giảm giá cho cả 2 triệu khách. Gửi dồn trong một phút thì hai chuyện xảy ra cùng lúc.

Chuyện thứ nhất là hết lượt gửi. FCM cho mỗi dự án 600.000 tin mỗi phút, nên 2 triệu tin cần ít nhất ${calc('2e6 / 600000', '3,3')} phút.

Chuyện thứ hai đáng sợ hơn, là khách **cùng mở app**. Giả sử 5% người nhận bấm vào ngay, và mỗi lần mở app gọi server 4 lần. Vậy là có ${calc('2e6 * .05 * 4', '400.000')} lời gọi, dồn trong một phút thì thành ${calc('400000 / 60', '6.667')} mỗi giây, gấp ${calc('6667 / 2200', '3')} lần giờ trưa bình thường. Bạn vừa tự tấn công server của mình.

Người làm quen việc thường làm thế này:

- **Rải đều** trong 15 tới 30 phút. Khách không hề biết ai nhận trước ai nhận sau.
- **Tránh đúng đầu giờ.** Trong hai phút đầu mỗi giờ, FCM nhận gấp đôi lượng tin thường ngày, vì ai cũng hẹn 11:00. Gửi từ 11:05 thì đường thoáng hơn.
- **Tách đường cho tin gấp.** Tin đơn hàng mà xếp sau hai triệu tin quảng cáo thì shipper tới cửa rồi khách mới biết.
- **Ghi lại đã gửi cho máy nào**, theo mã của đợt gửi. Chương trình gửi bị tắt giữa chừng thì chạy tiếp từ đó, và không ai nhận hai lần.
- **Tính theo giờ của khách**, để người ở múi giờ khác không bị đánh thức lúc 3 giờ sáng.`],
      v: ['sum', { title: 'Gửi mã giảm giá cho 2 triệu khách', in: [['Gửi xong trong', [1, 3, 5, 15, 30], 0, x => `${x} phút`], ['Số người bấm mở ngay', [1, 5, 10, 20], 1, x => `${x}%`]],
        out: (t, p) => { const send = 2e6 / (t * 60), open = 2e6 * p / 100 * 4 / (t * 60); return [['Tin gửi mỗi giây', vn(send), send > 1e4 ? C.coral : C.sage], ['Lời gọi do mở app', `${vn(open)}/giây`, open > 2200 ? C.coral : C.sage], ['So với giờ trưa', `${open / 2200 < 1 ? 'thêm ' + Math.round(open / 22) + '%' : 'gấp ' + String(Math.round(open / 220) / 10).replace('.', ',')}`]]; },
        say: (t, p) => { const send = 2e6 / (t * 60), open = 2e6 * p / 100 * 4 / (t * 60); return send > 1e4 ? `FCM chỉ cho khoảng 10.000 tin mỗi giây, nên **${t} phút** là không gửi kịp, phần dư sẽ bị từ chối.` : open > 2200 ? `Gửi thì kịp, nhưng riêng việc khách mở app đã cần **${vn(open)}** lời gọi mỗi giây, hơn cả giờ trưa.` : `Server chỉ phải gánh thêm **${vn(open)}** lời gọi mỗi giây. Khách vẫn nhận được mã trước bữa trưa.`; } }] },
    { t: 'Chọn cách báo tin hợp với từng việc', s: 'Chọn cách báo tin', g: 'm', src: ['ap-live', 'ap-bgpush', 'ap-xinphep', 'fcm-prio', 'ap-bgtask'], new: { 'live activity': 'Ô nhỏ trên màn hình khoá của iPhone, tự cập nhật theo một việc đang diễn ra.' }, d: [`
Thông báo rung máy chỉ là một trong vài cách báo tin, và nó cũng là cách làm phiền người ta nhất.

${grid('Cách|Hợp với|Giới hạn', [
  ['**Thông báo thường**', 'Tin cần biết ngay dù app đang đóng', 'Khách tắt quyền là mất hẳn'],
  ['**Live Activity** trên iOS, thông báo thường trực trên Android', 'Việc kéo dài vài chục phút, như đơn đang giao', 'Mỗi lần chạy có một token riêng, và token đó đổi được giữa chừng'],
  ['**Push ngầm**, không hiện gì', 'Gọi app dậy tải sẵn dữ liệu', 'Không chắc tới. iOS dặn đừng quá hai, ba lần mỗi giờ, và khách vuốt tắt app thì tin bị bỏ'],
  ['**Thông báo hẹn trong máy**', 'Nhắc theo giờ đã biết trước, như giờ hẹn lấy món', 'Không cần mạng, nhưng nội dung đã cố định từ lúc hẹn']], 'Bốn cách báo tin, việc hợp với và giới hạn của từng cách')}

Muốn hiện thông báo thì phải xin quyền, và iOS **chỉ hỏi khách một lần**. Nhiều app hỏi ngay lần mở đầu tiên, khi khách còn chưa biết để làm gì, nên họ bấm từ chối. Đợi khách đặt xong đơn đầu tiên rồi hãy hỏi “báo cho bạn khi shipper tới cửa nhé?”, lúc đó câu hỏi mới có nghĩa.

@ Push hỏng thì app không hay biết gì, vì chẳng có lỗi nào hiện ra. Do đó app phải đúng kể cả khi không thông báo nào tới, tức là cứ mở lên là hỏi lại server. Còn ở phía server, hãy theo dõi hai con số là đã gửi bao nhiêu và máy báo đã nhận bao nhiêu.

# Tin chỉ có ích khi khách đang ở trong app thì để kênh SSE lo, đừng gửi push. App không có việc gì gấp thì cũng đừng xin quyền cho có. Mỗi thông báo vô bổ là một lý do để khách tắt hẳn, rồi tới lúc “shipper đã tới” cũng không hiện được nữa.`],
      v: ['decide', { title: 'Báo cho khách bằng cách nào?', nodes: {
        start: { q: 'Khách có cần biết ngay cả khi không mở app không?', y: 'can', n: 'khong' },
        khong: { q: 'App có cần tải sẵn dữ liệu để lúc mở lên là thấy không?', y: 'ngam', n: 'trong' },
        ngam: { r: 'Push ngầm', d: 'Gọi app dậy 30 giây để tải. Không chắc tới, nên lúc mở app vẫn phải hỏi lại server.' },
        trong: { r: 'Hiện trong app', d: 'Khách mở ra thì thấy. Không cần xin quyền, không làm phiền ai.' },
        can: { q: 'Có biết trước giờ báo ngay từ lúc này không?', y: 'hen', n: 'dai' },
        hen: { r: 'Thông báo hẹn trong máy', d: 'Như nhắc trước giờ hẹn lấy món 15 phút. Mất mạng vẫn chạy, và server không phải làm gì.' },
        dai: { q: 'Việc này có kéo dài và đổi liên tục trong vài chục phút không?', y: 'live', n: 'thuong' },
        live: { r: 'Live Activity', d: 'Đơn đang giao, trận bóng đang đá. Khách liếc màn hình khoá là thấy, máy khỏi rung mười lần.' },
        thuong: { r: 'Thông báo thường', d: 'Nhớ đặt mã gộp, hạn dùng và độ ưu tiên. Bấm vào thì mở đúng màn hình của đơn đó.' } } }] }
  ],
  quiz: [
    { q: 'iPhone của khách mất sóng 15 phút, trong lúc đó server gửi ba thông báo về ba đơn khác nhau. Có sóng trở lại thì khách thấy gì?', a: ['Đủ cả ba, xếp theo thứ tự server đã gửi', 'Thường chỉ một, là thông báo gửi sau cùng', 'Trống trơn, vì mỗi thông báo chỉ gửi một lần'], c: 1, g: 0, at: 1, w: 'APNs chỉ cất một thông báo cho mỗi app, và cũng không chắc đó là cái mới nhất. Mở app lên phải thấy đủ ba đơn, vì app hỏi lại server chứ không đếm thông báo.' },
    { q: 'Khách bật máy lúc 18 giờ và thấy “Giảm giá tới 13 giờ hôm nay”. Lúc gửi, server đã quên đặt gì?', a: ['Mã gộp', 'Hạn dùng', 'Độ ưu tiên'], c: 1, g: 1, at: 3, w: 'Quá hạn mà chưa giao được thì APNs bỏ luôn. Mã gộp chỉ giúp tin sau thay tin trước, còn ở đây không có tin nào đến sau.' },
    { q: 'Quán dùng chung một iPad. An đăng xuất, Bình đăng nhập, mà thông báo của An vẫn hiện trên đó. Phần server sai ở đâu?', a: ['Bảng token thêm dòng mới cho Bình mà vẫn giữ dòng cũ của An', 'Token của iPad đã hết hạn nên APNs gửi nhầm sang máy khác', 'Server gửi cho An trước khi biết Bình đã cấp quyền thông báo'], c: 0, g: 2, at: 4, w: 'Token đi theo máy chứ không theo người, nên An hay Bình đăng nhập thì iPad vẫn có một token. Lấy token làm khoá chính thì dòng đó tự đổi chủ.' },
    { q: 'Khách phàn nàn: “Shipper tới rồi mà app không báo gì.” Bạn dò từ server tới điện thoại theo thứ tự nào, và ở mỗi chặng thì xem gì?', g: 0, at: 2, own: 'Tôi xem nhật ký gửi trước, coi server có gửi cho đơn đó và gửi tới token nào. Kế đó xem APNs hoặc FCM trả lời gì. Mã 410 là token đã hỏng, khách phải mở app để gửi token mới. Nếu là 200 thì họ mới chỉ nhận để giao, nên tôi xem máy có báo về là đã nhận không. Không có thì nhiều khả năng máy mất mạng, đang tiết kiệm pin, hoặc khách đã tắt quyền. Cuối cùng tôi kiểm tra điều quan trọng nhất, là mở app lên có thấy “shipper đã tới” hay không, vì phần đó không được phụ thuộc vào push.' },
    { q: 'Chương trình gửi mã giảm giá bị tắt khi đang gửi dở, rồi chạy lại từ đầu danh sách. Nhiều khách nhận hai lần. Sửa thế nào cho gọn?', old: 'dat-mot-don', at: 3, a: ['Ghi lại cặp mã đợt gửi và token của những máy đã gửi', 'Hẹn 15 phút sau mới cho chương trình chạy lại', 'Tắt hẳn việc tự chạy lại, để người trực bấm bằng tay'], c: 0, w: 'Đây chính là khoá chống trùng của chương 7, chỉ khác là khoá ghép từ mã đợt gửi và máy nhận. Chạy lại bao nhiêu lần thì mỗi máy cũng chỉ nhận một lần.' }
  ]
},
{
  id: 'chay-nen', name: 'Chạy nền mà không hao pin', sum: 'Khách rời màn hình là app bị dừng. Những việc nào vẫn chạy tiếp được, chạy lúc nào, và mỗi lần chạy tốn bao nhiêu pin.',
  goals: ['Ước lượng được sóng di động phải thức bao lâu, và gom lời gọi lại cho đỡ tốn pin', 'Chọn được cách chạy nền cho từng việc trên iOS và Android, và nói được giới hạn của cách đó', 'Xếp được các lời gọi theo mức gấp, để việc không ai đợi khỏi chiếm chỗ của việc đang có người đợi'],
  mine: 'Liệt kê những việc app của bạn làm khi khách không mở app. Với từng việc, hãy thử nghĩ nếu cả ngày hôm nay hệ điều hành không cho nó chạy lần nào thì khách thấy gì sai. Việc nào khách sẽ thấy sai thì cần thêm một đường dự phòng lúc mở app.',
  steps: [
    { t: 'Khoá màn hình là code của bạn ngừng chạy', s: 'App bị dừng', g: 'v', src: ['ap-vitri', 'ap-bgtask', 'and-doze'], new: { Doze: 'Chế độ của Android khi máy nằm yên: cắt mạng của app và dồn việc hẹn giờ lại thành từng đợt.' }, d: [`
App của shipper có một bộ hẹn giờ, cứ năm phút thì tải lại danh sách đơn. Ngồi ở bàn thử thì chạy rất đều. Ra đường, shipper khoá màn hình rồi bỏ máy vào túi. Gần một tiếng sau mở ra, danh sách vẫn là của lúc trước khi khoá.

Code không có lỗi. Trên iPhone, app rời màn hình một lúc ngắn là bị hệ điều hành **cho dừng**. Nó vẫn nằm trong bộ nhớ nhưng không dòng code nào được chạy, bộ hẹn giờ cũng vậy. Khi máy thiếu bộ nhớ, app còn bị tắt hẳn mà không được báo trước.

Android để app sống lâu hơn một chút. Nhưng khi máy nằm yên, không cắm sạc và màn hình đã tắt một lúc, nó vào chế độ **Doze**. Từ đó app không được dùng mạng, mọi việc hẹn giờ bị dồn lại, và lâu lâu máy mới mở cho chạy một đợt ngắn. Máy nằm càng lâu thì các đợt càng thưa.

Cả hai hãng làm vậy để giữ pin. Máy nào cũng có vài chục app, app nào cũng tự chạy thì tới trưa là hết pin. Cho nên bạn đừng tìm cách giữ code chạy mãi. Hãy giao từng việc cho hệ điều hành, nói rõ việc đó cần gì, rồi để nó chọn lúc chạy.`],
      v: ['timeline', { title: 'Bộ hẹn giờ năm phút của app shipper', unit: 'phút', tick: 10, keys: { run: 'Đang chạy', block: 'Bị dừng, dữ liệu cũ dần', other: 'Màn hình tắt' }, modes: [
        { name: 'Thử ở bàn', lanes: [{ n: 'Màn hình', segs: [[0, 60, 'luôn mở', 'run']] }, { n: 'Hẹn giờ', segs: Array.from({ length: 12 }, (_, i) => [i * 5, 1.5, '', 'run']) }, { n: 'Danh sách đơn', segs: [[0, 60, 'luôn mới', 'run']] }], note: 'Màn hình mở suốt nên năm phút một lần, không trượt lần nào. Vì vậy lúc thử không ai thấy lỗi.' },
        { name: 'iPhone trong túi', lanes: [{ n: 'Màn hình', segs: [[0, 8, 'mở', 'run'], [8, 44, 'khoá', 'other'], [52, 8, 'mở', 'run']] }, { n: 'Hẹn giờ', segs: [[0, 1.5, '', 'run'], [5, 1.5, '', 'run'], [9, 43, 'app bị dừng', 'block'], [52, 1.5, '', 'run'], [57, 1.5, '', 'run']] }, { n: 'Danh sách đơn', segs: [[0, 9, 'mới', 'run'], [9, 43, 'cũ dần', 'block'], [52, 8, 'mới', 'run']] }], note: 'Khoá màn hình chừng vài giây là app dừng. Bộ hẹn giờ chỉ chạy lại khi khách mở app lên. Giờ giấc trong hình là ví dụ, mỗi máy một khác.' },
        { name: 'Android nằm trên bàn', lanes: [{ n: 'Màn hình', segs: [[0, 8, 'mở', 'run'], [8, 44, 'tắt', 'other'], [52, 8, 'mở', 'run']] }, { n: 'Hẹn giờ', segs: [[0, 1.5, '', 'run'], [5, 1.5, '', 'run'], [10, 1.5, '', 'run'], [15, 1.5, '', 'run'], [18, 14, 'Doze', 'block'], [32, 2, '', 'run'], [34, 18, 'Doze', 'block'], [52, 1.5, '', 'run'], [57, 1.5, '', 'run']] }, { n: 'Danh sách đơn', segs: [[0, 18, 'mới', 'run'], [18, 14, 'cũ dần', 'block'], [32, 5, 'mới', 'run'], [37, 15, 'cũ dần', 'block'], [52, 8, 'mới', 'run']] }], note: 'Máy nằm yên một lúc thì vào Doze. Giữa hai đợt nghỉ, máy mở cho mọi app chạy bù một lúc ngắn, rồi lại đóng.' }] }] },
    { t: 'Gọi mạng một giây, sóng di động thức mười tám giây', s: 'Sóng và pin', g: 'c', src: ['and-net', 'and-minbat', 'tinh'], d: [`
Khi dùng mạng di động, bộ phát sóng là một trong những phần ngốn pin nhất. Nó không tắt ngay khi dữ liệu về xong, vì bật lại từ đầu mất tới hai giây. Nó nán lại một lúc, phòng khi còn lời gọi tiếp theo. Theo số đo của mạng 3G mà Google đưa ra, sau mỗi lần truyền, sóng ở mức cao thêm 5 giây rồi ở mức thấp thêm 12 giây nữa mới nghỉ.

Vậy một lời gọi dài một giây làm sóng thức ${calc('1 + 5 + 12', '18')} giây. Ba lời gọi rải đều trong một phút là ${calc('3 * 18', '54')} giây, coi như không được nghỉ. Gộp cả ba thành một lần dài ba giây thì chỉ còn ${calc('3 + 5 + 12', '20')} giây.

Mạng 4G và 5G có con số khác, tuỳ máy và nhà mạng, nhưng cách nghĩ vẫn vậy. **Gọi bao nhiêu lần** quan trọng hơn mỗi lần tải bao nhiêu byte. Có vài cách bớt số lần gọi:

- Việc không gấp thì đi ké lúc sóng đang thức. Chẳng hạn gửi số liệu thống kê ngay sau khi khách vừa mở app.
- Tải một lần cho đủ dùng vài phút, như tải luôn ba trang đầu của menu.
- Màn hình tắt thì thôi hỏi thăm. Kênh ở chương 20 hỏi thăm 30 giây một lần, nên sóng thức ${calc('18 / 30 * 100', '60')}% thời gian dù chẳng có tin nào.

~ Xe thư đã nổ máy rời bến thì chở một lá hay một trăm lá cũng tốn xăng gần như nhau. Vì vậy bưu cục gom thư lại, tới giờ mới cho xe chạy.`],
      v: ['timeline', { title: 'Sóng di động trong một phút', unit: 'giây', tick: 10, keys: { run: 'Đang truyền', block: 'Nán lại, mức cao', wait: 'Nán lại, mức thấp', other: 'Được nghỉ' }, modes: [
        { name: 'Ba lần, mỗi lần 1 giây', lanes: [{ n: 'App gọi', segs: [[0, 1, '', 'run'], [20, 1, '', 'run'], [40, 1, '', 'run']] }, { n: 'Sóng', segs: [0, 20, 40].flatMap(x => [[x, 1, '', 'run'], [x + 1, 5, '', 'block'], [x + 6, 12, 'mức thấp', 'wait'], [x + 18, 2, '', 'other']]) }], note: 'Sóng vừa định nghỉ thì lại có lời gọi mới. Cả phút chỉ được nghỉ 6 giây.' },
        { name: 'Gộp thành một lần 3 giây', lanes: [{ n: 'App gọi', segs: [[0, 3, '', 'run']] }, { n: 'Sóng', segs: [[0, 3, '', 'run'], [3, 5, '', 'block'], [8, 12, 'mức thấp', 'wait'], [20, 40, 'được nghỉ', 'other']] }], note: 'Vẫn chừng đó dữ liệu, mà sóng được nghỉ 40 giây trong mỗi phút.' }] }] },
    { t: 'Các cách hệ điều hành cho app chạy nền', s: 'Các cách chạy nền', g: 'c', src: ['ap-bgtask', 'ap-bgcont', 'ap-bgui', 'and-work', 'and-bucket', 'and-fgs'], new: { 'foreground service': 'Phần của app Android được chạy tiếp khi rời màn hình, với điều kiện hiện một thông báo cho người dùng thấy.' }, d: [`
Mỗi hệ điều hành mở sẵn vài lối cho những loại việc khác nhau. Chọn nhầm lối thì việc bị cắt giữa chừng, hoặc đợi cả ngày không tới lượt. Bảng này giúp bạn tìm lối hợp với việc của mình:

${grid('Việc cần làm|Nhờ cách nào|Giới hạn', [
  ['Làm nốt việc dở khi khách vừa thoát', 'iOS: «beginBackgroundTask»<br>Android: WorkManager với «setExpedited»', 'Chỉ một lúc ngắn. iOS tắt luôn app nào quên báo đã xong'],
  ['Tải lên hoặc tải về tệp lớn', 'iOS: «URLSession» chạy nền<br>Android: WorkManager', 'Phải gửi từ tệp, như chương 15 đã nói'],
  ['Lâu lâu làm mới dữ liệu', 'iOS: «BGAppRefreshTask»<br>Android: WorkManager định kỳ', 'iOS cho tối đa 30 giây mỗi đợt. Android cách nhau ít nhất 15 phút'],
  ['Việc nặng mà không gấp', 'iOS: «BGProcessingTask»<br>Android: WorkManager, đợi lúc sạc', 'Thường chạy ban đêm, khi máy cắm sạc'],
  ['Việc dài mà khách vừa bấm', 'iOS 26: «BGContinuedProcessingTask»<br>Android: **foreground service**', 'Phải bắt đầu lúc app còn mở, và cho khách thấy tiến độ'],
  ['Server có tin mới', 'iOS: push ngầm<br>Android: tin dữ liệu của FCM', 'Không chắc tới, như chương 21 đã nói']], 'Sáu loại việc chạy nền, cách nhờ hệ điều hành và giới hạn của từng cách')}

Dù chọn lối nào thì **giờ chạy cũng do hệ điều hành quyết định**. App được mở thường xuyên thì được chạy nhiều hơn. Android chia app thành năm nhóm theo mức hay dùng, và nhóm thấp nhất mỗi ngày chỉ được chạy một đợt 10 phút.`],
      v: ['decide', { title: 'Giao việc này cho ai?', nodes: {
        start: { q: 'Khách có vừa bấm nút để làm việc này không?', y: 'bam', n: 'ngam' },
        bam: { q: 'Việc có xong trong vài giây không?', y: 'not', n: 'dai' },
        not: { r: 'Xin thêm ít giây', d: 'iOS dùng «beginBackgroundTask», Android dùng «setExpedited». Vẫn nên ghi việc vào hàng chờ trước, lỡ không kịp thì còn gửi lại.' },
        dai: { q: 'Việc đó có phải là gửi hay tải tệp không?', y: 'tep', n: 'nang' },
        tep: { r: 'Giao hẳn cho hệ điều hành', d: '«URLSession» chạy nền hoặc WorkManager. App có bị tắt thì tệp vẫn đi tiếp.' },
        nang: { r: 'Chạy tiếp và hiện tiến độ', d: 'Như xuất video. iOS 26 có «BGContinuedProcessingTask», Android có foreground service. Khách thấy và huỷ được.' },
        ngam: { q: 'Có phải đợi server có tin mới thì mới cần chạy không?', y: 'push', n: 'dinhky' },
        push: { r: 'Push ngầm', d: 'Server gọi app dậy khi có việc, đỡ phải tự hỏi. Nhớ là nó có thể không tới.' },
        dinhky: { r: 'Việc định kỳ', d: '«BGAppRefreshTask» hoặc WorkManager định kỳ. Hợp với việc trễ vài tiếng cũng không sao.' } } }] },
    { t: 'Làm mới đơn hàng khi khách không mở app', s: 'Làm mới ở nền', g: 'm', src: ['ap-bgui', 'ap-bgscene', 'ap-bgsubmit', 'ap-bgtask', 'and-work'], d: [`
App của shipper mở lên nên có sẵn đơn mới. Ta xin iOS cho chạy một đợt ngắn, sớm nhất là 30 phút nữa:`, swift({ title: 'Xin một đợt chạy nền trên iOS', lib: 1 })`
import SwiftUI
import BackgroundTasks

// tên này khai báo cả trong Info.plist
nonisolated let refresh = "lam-moi-don"

// Apple dặn đừng xin từ main thread, nên có @concurrent
@concurrent func askForNextRun() async {
    let request = BGAppRefreshTaskRequest(identifier: refresh)
    request.earliestBeginDate = .now.addingTimeInterval(30 * 60)
    let scheduler = BGTaskScheduler.shared
    do { try await scheduler.submitTaskRequest(request) }
    catch { print("iOS không nhận:", error) }
}

func syncOrders() async { /* hỏi thay đổi, ghi xuống kho */ }

@main struct RiderApp: App {
    @Environment(\.scenePhase) private var phase

    var body: some Scene {
        WindowGroup { Text("Đơn của tôi") }
            .onChange(of: phase) {
                guard phase == .background else { return }
                Task { await askForNextRun() }
            }
            .backgroundTask(.appRefresh(refresh)) {
                await askForNextRun()     // xin luôn đợt sau
                await syncOrders()        // có tối đa 30 giây
            }
    }
}`, `
«earliestBeginDate» chỉ nói **sớm nhất** là lúc nào. iOS có thể để tới tối mới chạy, cũng có thể hôm đó không chạy lần nào. Mỗi lần xin chỉ được một đợt, nên việc đầu tiên khi app được gọi dậy là xin đợt kế tiếp.

Hàm «submitTaskRequest» chỉ có từ iOS 27. Với máy cũ hơn thì app gọi «submit», hàm này vẫn chạy nhưng có vài lỗi nó không báo lại.

Hết 30 giây mà chưa xong thì việc bị huỷ. Vì vậy hãy tải từng phần nhỏ, phần nào về thì ghi xuống kho ngay, để đợt sau làm tiếp chứ không phải làm lại. Bên Android, WorkManager có việc định kỳ, cách nhau ít nhất 15 phút, và gắn thêm được điều kiện như phải có mạng.

! Đừng để tính năng nào **dựa hẳn vào** việc chạy nền. Nó chỉ giúp dữ liệu mới hơn một chút khi mở app. Còn lúc mở, app vẫn hiện bản trong máy rồi hỏi server như ở chương 12.`],
      v: seq('Một đợt làm mới ở nền', 'app=App os=iOS api=Server', {
        'Được chạy và kịp giờ': [['0>1 ask sớm nhất 30 phút nữa', 'Khách rời app. App xin một đợt chạy.', [['Đơn trong máy', 'lúc 11:00']]], ['1 amber đợi lúc tiện', 'iOS chọn giờ theo pin, theo mạng và thói quen mở app của khách.', [['Đơn trong máy', 'lúc 11:00']]], ['1>0 data dậy đi, có 30 giây', 'Hơn một tiếng sau app mới được gọi dậy.', [['Đơn trong máy', 'lúc 11:00']]], ['0>1 ask xin luôn đợt sau', 'Xin trước khi làm việc khác, kẻo hết giờ rồi quên.', [['Đơn trong máy', 'lúc 11:00']]], ['0>2 ask có gì sau mốc 40?', 'App chỉ hỏi phần thay đổi cho nhanh.', [['Đơn trong máy', 'lúc 11:00']]], ['2>0 ans 2 thay đổi', 'Ghi xuống kho. Shipper mở app là thấy ngay.', [['Đơn trong máy', 'lúc 12:10', 1]]]],
        'Không được chạy': [['0>1 ask sớm nhất 30 phút nữa', 'App xin y như trên.', [['Đơn trong máy', 'lúc 11:00']]], ['1 amber pin yếu, để sau', 'Hôm nay máy sắp hết pin nên iOS không cho app nào chạy nền.', [['Đơn trong máy', 'lúc 11:00']]], ['0 plain shipper mở app', 'Màn hình hiện ngay bản trong máy, dù đã cũ.', [['Đơn trong máy', 'lúc 11:00']]], ['0>2 ask có gì sau mốc 40?', 'Mở app là hỏi server, có chạy nền hay không cũng vậy.', [['Đơn trong máy', 'lúc 11:00']]], ['2>0 ans 2 thay đổi', 'Đơn đúng trở lại sau chưa đầy một giây.', [['Đơn trong máy', 'lúc 13:00', 1]]]] }) },
    { t: 'Việc có người đang đợi thì được đi trước', s: 'Xếp theo mức gấp', g: 'm', src: ['msd-qos', 'ap-uutien', 'ap-lowdata', 'chay'], d: [`
Khách mở menu có 12 món, và app gọi tải 12 tấm ảnh. Vừa lúc đó khách bấm “Đặt đơn”. App chỉ chạy bốn lời gọi cùng lúc, nên lời gọi đặt đơn phải xếp sau cả 12 tấm ảnh, và nút bấm cứ quay mãi.

Giới hạn số lời gọi cùng lúc là việc nên làm, thường từ 4 tới 10 là vừa. Phần còn thiếu là **xếp hạng**, để chỗ trống kế tiếp dành cho việc gấp nhất:`, swift({ title: 'Đặt đơn khi đang tải 12 ảnh', run: `ai tới trước đi trước: đợi 1000 ms
có xếp hạng: đợi 400 ms` })`
struct Call { let name: String, level: Int, ms: Int, at: Int }

// chạy thử các lời gọi, mỗi lúc nhiều nhất limit cái
func finished(_ calls: [Call], limit: Int, byLevel: Bool) -> [String: Int] {
    var waiting = calls, lanes = Array(repeating: 0, count: limit)
    var done: [String: Int] = [:]
    while !waiting.isEmpty {
        let lane = lanes.indices.min { lanes[$0] < lanes[$1] }!
        let now = max(lanes[lane], waiting.map(\.at).min()!)
        let ready = waiting.indices.filter { waiting[$0].at <= now }
        let next = byLevel
            ? ready.min { waiting[$0].level < waiting[$1].level }!
            : ready.first!
        let call = waiting.remove(at: next)
        lanes[lane] = now + call.ms
        done[call.name] = lanes[lane]
    }
    return done
}

var calls = (1...12).map { Call(name: "ảnh \($0)", level: 2, ms: 300, at: 0) }
calls.append(Call(name: "đặt đơn", level: 1, ms: 200, at: 100))

for byLevel in [false, true] {
    let end = finished(calls, limit: 4, byLevel: byLevel)["đặt đơn"]!
    print(byLevel ? "có xếp hạng:" : "ai tới trước đi trước:",
          "đợi \(end - 100) ms")
}`, `
Bốn mức là đủ cho hầu hết app:

- **Có người đang đợi**, như đặt đơn hay mở trang chi tiết. Luôn đi trước.
- **Màn hình đang cần**, như ảnh nhỏ của những món đang hiện.
- **Có thì đẹp hơn**, như ảnh nét, hoặc ảnh sắp cuộn tới. Khách cuộn qua rồi thì huỷ.
- **Không ai đợi**, như số liệu thống kê hay sao lưu. Để dành tới lúc có Wi-Fi hoặc đang sạc.

Khi mạng yếu hay pin yếu thì bớt số lời gọi cùng lúc lại. Khách bật chế độ tiết kiệm dữ liệu thì hai mức cuối nên ngừng hẳn, iOS có «allowsConstrainedNetworkAccess» cho việc này. «URLSessionTask» cũng có sẵn thuộc tính «priority», nhưng Apple ghi rõ đó chỉ là gợi ý. Muốn chắc thì hàng đợi phải nằm trong app của bạn.`],
      v: ['timeline', { title: 'Bốn đường gọi mạng của app', unit: 'ms', tick: 200, keys: { run: 'Đặt đơn', wait: 'Ảnh món' }, modes: [
        { name: 'Tới trước đi trước', lanes: [['ảnh 1', 'ảnh 5', 'ảnh 9'], ['ảnh 2', 'ảnh 6', 'ảnh 10'], ['ảnh 3', 'ảnh 7', 'ảnh 11'], ['ảnh 4', 'ảnh 8', 'ảnh 12']].map((r, i) => ({ n: `Đường ${i + 1}`, segs: [...r.map((x, k) => [k * 300, 300, x, 'wait']), ...(i ? [] : [[900, 200, 'đặt đơn', 'run']])] })), note: 'Khách bấm ở mili giây thứ 100, mà tới 900 lời gọi đặt đơn mới được đi. Khách đợi tròn một giây.' },
        { name: 'Có xếp hạng', lanes: [{ n: 'Đường 1', segs: [[0, 300, 'ảnh 1', 'wait'], [300, 200, 'đặt đơn', 'run'], [500, 300, 'ảnh 8', 'wait'], [800, 300, 'ảnh 12', 'wait']] }, ...[['ảnh 2', 'ảnh 5', 'ảnh 9'], ['ảnh 3', 'ảnh 6', 'ảnh 10'], ['ảnh 4', 'ảnh 7', 'ảnh 11']].map((r, i) => ({ n: `Đường ${i + 2}`, segs: r.map((x, k) => [k * 300, 300, x, 'wait']) }))], note: 'Vừa có đường trống là lời gọi đặt đơn được đi ngay. Ảnh cuối cùng vẫn về cùng lúc với cách kia.' }] }] },
    { t: 'Gửi vị trí cả ngày mà máy vẫn còn pin', s: 'Vị trí của shipper', g: 'm', src: ['ap-vitri', 'and-fgs', 'and-net', 'tinh'], d: [`
Theo tờ yêu cầu, shipper gửi vị trí 4 giây một lần. Chạy 10 giờ mỗi ngày là ${calc('10 * 3600 / 4', '9.000')} lần gửi, và sóng không có lúc nào được nghỉ. Nhưng đâu phải lúc nào cũng có người nhìn:

- **Khách đang mở bản đồ.** Gửi 4 giây một lần, vì có người đang xem.
- **Đang giao mà không ai xem.** Vẫn ghi vị trí vào máy, nhưng một phút mới gửi cả cụm một lần.
- **Đang đứng chờ đơn.** Hai phút một lần là đủ để server tìm ra shipper ở gần.

Giả sử một ngày có 4 giờ được xem, 2 giờ chạy mà không ai xem và 4 giờ đứng chờ. Số lần gửi còn ${calc('4 * 3600 / 4 + 2 * 3600 / 60 + 4 * 3600 / 120', '3.840')}, và thời gian sóng thức giảm từ 10 giờ xuống chừng ${calc('4 + 2 * 18 / 60 + 4 * 18 / 120', '5,2')} giờ.

App không biết khách có đang xem hay không, nên server phải nói. Mỗi lần nhận vị trí, server trả lời kèm số giây cho lần gửi kế tiếp. Mai mốt muốn đổi nhịp thì chỉ cần sửa ở server, không phải đợi mọi người cập nhật app.

Muốn lấy vị trí khi màn hình khoá thì phải khai báo rõ. iOS cần bật mục «Location updates» trong «Background Modes», và mở một «CLBackgroundActivitySession» lúc app còn trên màn hình. Android cần một foreground service loại «location», kèm một thông báo nằm thường trực.

@ Phần chạy nền hỏng thì không có lỗi nào hiện ra, khách chỉ thấy dữ liệu cũ hoặc máy nóng. App nên ghi lại lần chạy nền gần nhất, rồi gửi con số đó về khi được mở lên. Thấy phần lớn máy cả ngày không chạy được đợt nào thì đừng đặt tính năng nào lên trên nó.

# Dữ liệu chỉ cần mới lúc khách nhìn vào thì khỏi chạy nền. Mở app, hiện bản trong máy rồi hỏi server, khách chỉ đợi chừng nửa giây. Chạy nền chỉ đáng công khi lúc mở app có thể không có mạng, hoặc khi việc phải xong dù khách không quay lại.`],
      v: ['sum', { title: 'Một ngày 10 giờ của shipper', in: [['Khách đang xem, gửi mỗi', [2, 4, 10], 1, x => `${x} giây`], ['Không ai xem, gửi mỗi', [4, 20, 60, 120], 2, x => `${x} giây`], ['Đứng chờ, gửi mỗi', [4, 30, 120, 300], 2, x => `${x} giây`]],
        out: (a, b, c) => { const h = 4 * Math.min(1, 18 / a) + 2 * Math.min(1, 18 / b) + 4 * Math.min(1, 18 / c); return [['Số lần gửi mỗi ngày', vn(4 * 3600 / a + 2 * 3600 / b + 4 * 3600 / c), C.sage], ['Sóng thức', `${String(Math.round(h * 10) / 10).replace('.', ',')} giờ`, h > 8 ? C.coral : C.sage], ['Vị trí trễ khi có người xem', `${a} giây`]]; },
        say: (a, b, c) => { const h = 4 * Math.min(1, 18 / a) + 2 * Math.min(1, 18 / b) + 4 * Math.min(1, 18 / c); return h > 9.9 ? 'Sóng thức cả ngày. Thưa ra tới 20 giây vẫn chưa ăn thua, vì sau mỗi lần gửi nó còn thức thêm 17 giây.' : h > 7 ? `Đã đỡ, nhưng sóng vẫn thức **${String(Math.round(h * 10) / 10).replace('.', ',')} giờ**. Lúc đứng chờ là lúc dễ tiết kiệm nhất, và không ai thấy khác gì.` : `Sóng được nghỉ **${String(Math.round((10 - h) * 10) / 10).replace('.', ',')} giờ** mỗi ngày, mà khách đang xem bản đồ không thấy khác gì.`; } }] }
  ],
  quiz: [
    { q: 'App xem giá vé xin iOS chạy nền “sớm nhất 30 phút nữa” để tải giá mới. Có khách kêu mở app lên vẫn thấy giá của hôm qua. Vì sao?', a: ['iOS tự chọn giờ chạy, có hôm bỏ hẳn cả ngày', 'Khoảng 30 phút quá ngắn nên iOS từ chối yêu cầu', 'Khách đang tắt quyền hiện thông báo của app'], c: 0, g: 1, at: 4, w: 'Con số 30 phút chỉ nói sớm nhất là lúc nào. App vẫn phải hỏi giá ngay khi mở lên, và trong lúc đợi thì ghi rõ giá này cập nhật lúc mấy giờ.' },
    { q: 'App nghe nhạc gửi một gói thống kê rất nhỏ mỗi 15 giây, và khách kêu hao pin. Sửa gì thì đỡ nhiều nhất?', a: ['Nén gói thống kê cho nhỏ lại còn một nửa', 'Gom lại, vài phút mới gửi một lần', 'Gửi gói đó qua WebSocket thay cho HTTP'], c: 1, g: 0, at: 2, w: 'Mỗi lần gửi làm sóng thức thêm chừng 17 giây, nên 15 giây một gói là sóng thức suốt. Gói nhỏ đi một nửa thì sóng vẫn thức chừng đó.' },
    { q: 'Khách cuộn nhanh qua 200 ảnh rồi bấm vào một món. Trang chi tiết mất bốn giây mới hiện, dù server chỉ mất 0,1 giây để trả lời. Bạn nghi điều gì trước?', a: ['Database đang thiếu mục lục cho bảng món ăn', 'Lời gọi chi tiết phải xếp sau mớ ảnh kia', 'Điện thoại đang bật chế độ tiết kiệm pin'], c: 1, g: 2, at: 5, w: 'Server nhanh mà app chậm thì nên xem thứ tự các lời gọi trong app. Huỷ những ảnh đã cuộn qua và cho lời gọi chi tiết đi trước là hết.' },
    { q: 'App ghi chú có ba việc: gửi nốt ghi chú vừa gõ khi khách thoát app, lấy về thay đổi từ máy khác, và sao lưu 2 GB ảnh. Chọn cách chạy nền cho từng việc và nói giới hạn của nó.', g: 1, at: 3, own: 'Ghi chú vừa gõ thì ghi vào hàng chờ trên ổ đĩa trước, rồi xin thêm ít giây bằng «beginBackgroundTask» trên iOS hoặc «setExpedited» trên Android. Không kịp thì lần mở sau gửi tiếp. Thay đổi từ máy khác thì server báo bằng push ngầm, nhưng tin có thể không tới, nên mở app vẫn phải hỏi lại. Sao lưu 2 GB ảnh thì giao cho «URLSession» chạy nền hoặc WorkManager, đợi có Wi-Fi và đang sạc. Tôi chia ra từng ảnh để dừng giữa chừng không phải làm lại từ đầu.' },
    { q: 'Shipper bấm “đã giao” dưới hầm rồi khoá máy. Lên mặt đất có sóng, nhưng app chưa được chạy đợt nào. Việc “đã giao” lúc này ra sao?', old: 'mat-mang', at: 3, a: ['Còn nằm trong hàng chờ, app chạy lại thì gửi', 'Đã mất, vì app bị dừng trước khi kịp gửi đi', 'Đã gửi rồi, vì iOS tự gửi lại lời gọi bị hỏng'], c: 0, w: 'Việc đã ghi xuống ổ đĩa thì không mất, chỉ là chưa đi. Muốn nó đi sớm hơn thì giao cho «URLSession» chạy nền hoặc WorkManager, có mạng là hệ điều hành gửi mà không đợi khách mở app.' }
  ]
}
);
three('push-4', 'Tin của An tới', 'iPad quán', 'iPhone của An');

Object.assign(EX, {
'nhan-tin': [
  ex('Tính giá của việc hỏi định kỳ', [EASY, 0], `
App xem xe buýt có 30.000 người mở cùng lúc vào giờ tan tầm, và app hỏi server 15 giây một lần. Hàm dưới đây tính số lời gọi mỗi giây mà ra một con số vô lý. Bạn sửa lại, rồi in thêm mỗi máy hỏi bao nhiêu lần trong một giờ.`,
    'Hỏi thưa hơn thì server phải nhàn hơn. Hàm này đang cho kết quả ngược lại.', `
Mỗi máy hỏi một lần trong 15 giây, nên mỗi giây chỉ có một phần mười lăm số máy đang hỏi. Con số 240 lần mỗi giờ cũng đáng để nhìn lại. Xe buýt mười phút mới có một chuyến, tức là gần như cả 240 câu trả lời đều giống nhau.`, swift({ now: 'mỗi giây: 450000' })`
func callsPerSecond(people: Int, every seconds: Int) -> Int {
    people * seconds
}
print("mỗi giây:", callsPerSecond(people: 30_000, every: 15))`, swift({ run: `mỗi giây: 2000
mỗi máy, mỗi giờ: 240` })`
func callsPerSecond(people: Int, every seconds: Int) -> Int {
    people / seconds
}
print("mỗi giây:", callsPerSecond(people: 30_000, every: 15))
print("mỗi máy, mỗi giờ:", 3600 / 15)`),
  ex('Kênh hay đứt mà không được sót tin', [MID, 2], `
Server dưới đây mỗi lần mở kênh chỉ gửi được hai tin rồi đứt, giống server nhỏ của khoá. App nối lại ba lần nhưng cứ nhận đi nhận lại hai tin đầu. Bạn sửa phần của app để nó nhận đủ bốn tin, mỗi tin một lần.`,
    'Hàm «open» có sẵn tham số «after». App cần nhớ số của tin cuối cùng, và nhớ cả khi kênh đã đóng.', `
Biến «last» phải nằm ngoài vòng lặp nối lại, vì nó là trí nhớ của app chứ không phải của kết nối. Trong app thật thì nên ghi nó xuống ổ đĩa cùng với tin vừa nhận. Nếu không, app bị tắt rồi mở lại sẽ quên mất mình đã có tới đâu.`, swift({ now: 'da-nhan, dang-nau, da-nhan, dang-nau, da-nhan, dang-nau' })`
struct Event { let id: Int, text: String }
let all = [Event(id: 1, text: "da-nhan"), Event(id: 2, text: "dang-nau"),
           Event(id: 3, text: "dang-giao"), Event(id: 4, text: "da-giao")]

// mỗi lần mở chỉ gửi được hai tin rồi đứt
func open(after last: Int = 0) -> [Event] {
    Array(all.filter { $0.id > last }.prefix(2))
}

var seen: [String] = []
for _ in 1...3 {
    for event in open() { seen.append(event.text) }
}
print(seen.joined(separator: ", "))`, swift({ run: 'da-nhan, dang-nau, dang-giao, da-giao' })`
struct Event { let id: Int, text: String }
let all = [Event(id: 1, text: "da-nhan"), Event(id: 2, text: "dang-nau"),
           Event(id: 3, text: "dang-giao"), Event(id: 4, text: "da-giao")]

// mỗi lần mở chỉ gửi được hai tin rồi đứt
func open(after last: Int = 0) -> [Event] {
    Array(all.filter { $0.id > last }.prefix(2))
}

var seen: [String] = [], last = 0
for _ in 1...3 {
    for event in open(after: last) {
        seen.append(event.text)
        last = event.id              // nhớ ngay khi nhận
    }
}
print(seen.joined(separator: ", "))`),
  ex('Phút cuối của một phiên đấu giá', [HARD, 1], `
Một phiên đấu giá có 20.000 người đang xem. Trong phút cuối, giá đổi trung bình hai lần mỗi giây, và ai cũng bấm trả giá được. Bạn chọn cách nhận giá mới và cách gửi lượt trả giá, tính xem mỗi giây server phải phát bao nhiêu tin, rồi nói app làm gì nếu kênh đứt đúng phút đó.`,
    'Nhận và gửi là hai chuyện khác nhau. Với lượt trả giá, hãy hỏi xem gửi trùng hoặc gửi mất thì ai thiệt.', `
Một cách làm:

- **Nhận giá mới** qua SSE, vì tin chỉ đi một chiều. Mỗi giây server phát ${calc('20000 * 2', '40.000')} tin. Gộp nửa giây một lần thì cũng chừng đó, nhưng lúc giá nhảy mười lần mỗi giây con số không tăng thêm.
- **Trả giá** qua lời gọi HTTP có khoá như chương 7. Người mua cần biết chắc lượt của mình đã được nhận hay bị từ chối vì có người trả cao hơn.
- **Đồng hồ đếm ngược** tính theo giờ kết thúc do server gửi về, vì đồng hồ của máy có thể lệch.
- **Kênh đứt** thì hiện ngay “đang kết nối lại” và làm mờ con số giá, để không ai trả giá dựa trên số cũ. App vẫn cho bấm trả giá, vì server mới là nơi quyết định. Lượt nào thấp hơn giá hiện tại thì server từ chối và gửi kèm giá mới.

Nhiều người chọn WebSocket cho cả hai chiều. Vẫn chạy được, nhưng bạn sẽ phải tự viết phần xác nhận và chống trùng cho lượt trả giá, đúng vào chỗ không được phép sai.`)],
'trieu-ket-noi': [
  ex('Cần bao nhiêu gateway', [EASY, 0], `
App có 1.050.000 người mở cùng lúc, mỗi gateway giữ được 100.000 kênh. Hàm dưới đây trả lời là 10 máy. Bạn sửa để không ai bị bỏ lại, và để hỏng một máy thì các máy còn lại vẫn gánh nổi. Sau đó in xem một máy hỏng thì bao nhiêu kênh phải nối lại.`,
    'Phép chia số nguyên trong Swift bỏ phần dư. Tính cho đủ người trước, rồi mới thêm máy dự phòng.', `
Chia có dư nên phải làm tròn lên thành 11, rồi thêm một máy dự phòng là 12. Lúc bình thường mỗi máy chỉ giữ 87.500 kênh. Một máy hỏng thì 11 máy còn lại chia nhau, mỗi máy lên gần 95.500, vẫn dưới mức chịu được.

Nhiều máy hơn còn có một cái lợi nữa là mỗi lần hỏng thì ít người phải nối lại hơn.`, swift({ now: 'cần 10 máy' })`
func gateways(people: Int, each: Int) -> Int {
    people / each
}
print("cần", gateways(people: 1_050_000, each: 100_000), "máy")`, swift({ run: `cần 12 máy
một máy hỏng: 87500 kênh phải nối lại` })`
func gateways(people: Int, each: Int) -> Int {
    let enough = (people + each - 1) / each   // làm tròn lên
    return enough + 1                         // một máy dự phòng
}
let count = gateways(people: 1_050_000, each: 100_000)
print("cần", count, "máy")
print("một máy hỏng:", 1_050_000 / count, "kênh phải nối lại")`),
  ex('Ba lỗi trong đoạn nối lại', [MID, 1], `
Đoạn này đợi gấp đôi sau mỗi lần hỏng, nhưng có ba lỗi. Khoảng đợi tăng mãi không dừng, máy nào cũng đợi giống máy nào, và nối được rồi mà lần đứt sau vẫn đợi rất lâu. Bạn sửa cả ba.`,
    'Mỗi lỗi sửa trong một dòng: thêm «min», bốc ngẫu nhiên bằng «dice», và đưa «tries» về 0 trong «connected».', `
Mức trần giữ cho khách không phải đợi 17 phút chỉ vì đã hỏng mười lần. Phần ngẫu nhiên tách các máy ra khỏi nhau. Còn đưa số lần thử về 0 là để lần đứt tiếp theo được coi như một sự cố mới.

Trong app thật, hàm «connected» nên được gọi khi kênh đã chạy yên vài giây. Nếu gọi ngay lúc vừa mở, một server cứ mở rồi đóng sẽ khiến app nối lại liên tục mà khoảng đợi không bao giờ dài ra.`, swift({ now: `sau 10 lần hỏng: đợi 1024 giây
hai máy đợi giống nhau: true
vừa nối được rồi đứt: đợi 2048 giây` })`
struct Reconnect {
    var dice: Dice
    private var tries = 0
    init(phone: UInt64) { dice = Dice(state: phone) }

    mutating func next() -> Int {
        defer { tries += 1 }
        return Int(pow(2, Double(tries)))
    }
    mutating func connected() { }
}

var a = Reconnect(phone: 1), b = Reconnect(phone: 2)
for _ in 1...10 { _ = a.next(); _ = b.next() }
let wa = a.next(), wb = b.next()
print("sau 10 lần hỏng: đợi \(wa) giây")
print("hai máy đợi giống nhau:", wa == wb)
a.connected()
print("vừa nối được rồi đứt: đợi \(a.next()) giây")`, swift({ run: `sau 10 lần hỏng: đợi 24 giây
hai máy đợi giống nhau: false
vừa nối được rồi đứt: đợi 3 giây` })`
struct Reconnect {
    var dice: Dice
    private var tries = 0
    init(phone: UInt64) { dice = Dice(state: phone) }

    mutating func next() -> Int {
        defer { tries += 1 }
        let most = min(60, 5 * pow(2, Double(tries)))
        return Int(Double.random(in: 0...most, using: &dice))
    }
    mutating func connected() { tries = 0 }
}

var a = Reconnect(phone: 1), b = Reconnect(phone: 2)
for _ in 1...10 { _ = a.next(); _ = b.next() }
let wa = a.next(), wb = b.next()
print("sau 10 lần hỏng: đợi \(wa) giây")
print("hai máy đợi giống nhau:", wa == wb)
a.connected()
print("vừa nối được rồi đứt: đợi \(a.next()) giây")`),
  ex('Bình luận trong một trận bóng', [HARD, 0], `
Một trận bóng phát trực tiếp có 50.000 người cùng xem, và lúc có bàn thắng thì mỗi giây có 200 bình luận mới. Bạn tính xem nếu bình luận nào cũng gửi cho mọi người thì mỗi giây phải phát bao nhiêu tin. Sau đó nêu những cách làm con số đó nhỏ đi mà người xem không thấy thiệt.`,
    'Mắt người đọc được mấy bình luận mỗi giây? Và một bình luận bị mất thì có ai thắc mắc không?', `
Mỗi giây phải phát ${calc('200 * 50000', '10 triệu')} tin, dù chỉ có 200 bình luận. Có vài cách giảm, và nên dùng cùng lúc:

- **Lấy mẫu.** Người ta chỉ đọc kịp vài dòng mỗi giây, nên server chọn ra khoảng 10 bình luận mỗi giây cho cả phòng. Riêng bình luận của chính người gửi thì app tự hiện ngay cho họ.
- **Gộp theo nhịp.** Nửa giây gửi một cụm. Số tin còn ${calc('50000 * 2', '100.000')} mỗi giây, bằng một phần trăm lúc đầu.
- **Mỗi gateway một bản.** Phía sau, trạm phát tin chỉ chép cho mỗi gateway một bản, rồi gateway chia tiếp cho người xem.
- **Nối lại thì lấy ít thôi.** App chỉ xin vài chục bình luận mới nhất, không cần cả phần đã lỡ.

Bàn thắng và tỉ số thì ngược lại, không được mất. Những tin đó đi riêng, có số thứ tự, và nối lại thì phải lấy đủ. Cùng một màn hình mà hai loại tin cần hai mức chắc chắn khác nhau.`)],
'push': [
  ex('Mã giảm giá hiện lúc sáu giờ tối', [EASY, 1], `
Server gửi thông báo “giảm giá tới 13 giờ” lúc 11 giờ, với hạn dùng để mặc định là 30 ngày. Khách bật máy lúc 14 giờ hay 18 giờ vẫn thấy nó hiện lên. Bạn sửa để thông báo này tự mất khi chương trình kết thúc.`,
    'Hạn dùng là khoảng thời gian tính từ lúc gửi. Từ 11 giờ tới 13 giờ là bao nhiêu phút?', `
Hạn dùng nên tính từ chính lúc chương trình kết thúc, đừng đặt một con số cố định. Gửi rải trong 30 phút thì người nhận sau có hạn ngắn hơn người nhận trước, mà vẫn cùng hết lúc 13 giờ.`, swift({ now: `bật máy lúc 12 giờ: hiện
bật máy lúc 14 giờ: hiện
bật máy lúc 18 giờ: hiện` })`
struct Push {
    let sentAt: Int, lives: Int       // tính bằng phút
    // bật máy lên lúc này thì APNs còn giao không?
    func shows(at now: Int) -> Bool { now <= sentAt + lives }
}

let start = 11 * 60
let promo = Push(sentAt: start, lives: 30 * 24 * 60)
for hour in [12, 14, 18] {
    let ok = promo.shows(at: hour * 60)
    print("bật máy lúc \(hour) giờ:", ok ? "hiện" : "không hiện")
}`, swift({ run: `bật máy lúc 12 giờ: hiện
bật máy lúc 14 giờ: không hiện
bật máy lúc 18 giờ: không hiện` })`
struct Push {
    let sentAt: Int, lives: Int       // tính bằng phút
    // bật máy lên lúc này thì APNs còn giao không?
    func shows(at now: Int) -> Bool { now <= sentAt + lives }
}

let start = 11 * 60, end = 13 * 60
let promo = Push(sentAt: start, lives: end - start)
for hour in [12, 14, 18] {
    let ok = promo.shows(at: hour * 60)
    print("bật máy lúc \(hour) giờ:", ok ? "hiện" : "không hiện")
}`),
  ex('APNs trả lời gì thì server làm gì', [MID, 2], `
Hàm này xoá token mỗi khi APNs trả về mã khác «200». Hôm APNs bận một lúc, server xoá nhầm hàng nghìn token còn dùng tốt. Bạn viết lại cho đúng với năm mã trong danh sách.`,
    'Mã nào nói về cái máy, mã nào nói về lúc này, và mã nào là lỗi của chính bạn?', `
Mã «429» và nhóm 5xx chỉ là chuyện nhất thời, nên giữ token rồi gửi lại sau. Với nhóm 5xx, Apple dặn đợi 15 phút. Xoá nhầm token thì khách không nhận được gì nữa cho tới lần mở app kế tiếp.

Mã «400» là lỗi ở phía bạn, chẳng hạn gửi token của bản thử nghiệm lên máy chủ thật. Gửi lại bao nhiêu lần cũng vậy, mà APNs còn ngắt kết nối nếu gặp quá nhiều lỗi loại này.`, swift({ now: `200: xong
410: xoá token
429: xoá token
503: xoá token
400: xoá token` })`
func next(after status: Int) -> String {
    status == 200 ? "xong" : "xoá token"
}

for status in [200, 410, 429, 503, 400] {
    print("\(status):", next(after: status))
}`, swift({ run: `200: xong
410: xoá token
429: đợi rồi gửi lại
503: đợi rồi gửi lại
400: dừng, báo cho người viết code` })`
func next(after status: Int) -> String {
    switch status {
    case 200: "xong"
    case 410: "xoá token"
    case 429, 500...599: "đợi rồi gửi lại"
    default: "dừng, báo cho người viết code"
    }
}

for status in [200, 410, 429, 503, 400] {
    print("\(status):", next(after: status))
}`),
  ex('Bàn thắng ở phút 90', [HARD, 2], `
App bóng đá có 5 triệu người bật thông báo cho trận chung kết. Bàn thắng tới ở phút 90, và ai cũng muốn biết ngay. Bạn thiết kế việc gửi, gồm nội dung thông báo, mã gộp, hạn dùng, tốc độ gửi, và cách đón những người bấm vào.`,
    'Làm sao để người nhận đọc xong là đủ, khỏi cần mở app? Và người vẫn mở thì có nhất thiết phải hỏi database không?', `
Một cách làm:

- **Nội dung đủ để khỏi mở app.** Thông báo ghi luôn “2–1, phút 90”. Phần lớn người nhận đọc xong là thôi.
- **Mã gộp theo trận**, để ba bàn trong mười phút chỉ còn một dòng. Hạn dùng chừng 10 phút, vì sau đó trận đã xong.
- **Tốc độ gửi.** Với hạn mức mặc định của FCM, 5 triệu tin mất ${calc('5e6 / 600000', '8,3')} phút, quá trễ cho một bàn thắng. Phải xin tăng hạn mức từ trước trận, và gửi trước cho người theo dõi đúng hai đội đó.
- **Đón người bấm vào.** Nếu 10% mở app và mỗi lần mở gọi 3 lần thì có ${calc('5e6 * .1 * 3', '1.500.000')} lời gọi trong vài phút. Trang tỉ số giống nhau cho mọi người, nên cho nó nằm sẵn ở cache vài giây một lần cập nhật, để không ai phải hỏi tới database.
- **Người đang mở app** thì đã có kênh SSE, nhanh hơn push. App nên bỏ qua thông báo của trận mà khách đang xem.

Điều nên nói ra khi phỏng vấn là push không bảo đảm ai cũng nhận được, và cũng không bảo đảm nhận cùng lúc. Tính năng nào cần chắc chắn thì không đặt lên trên nó.`)],
'chay-nen': [
  ex('Sóng thức bao nhiêu phần trăm thời gian', [EASY, 0], `
Hàm này tính phần trăm thời gian sóng di động phải thức, nhưng chỉ đếm lúc đang truyền nên ra con số đẹp quá mức. Bạn sửa lại cho đúng với số đo ở bước 2, và nhớ là không có gì vượt quá 100%.`,
    'Sau mỗi lần truyền, sóng còn nán lại 5 giây ở mức cao và 12 giây ở mức thấp.', `
Gọi 15 giây một lần thì sóng không kịp nghỉ, dù mỗi lần chỉ truyền một giây. Giãn ra một phút thì còn 30%, năm phút thì còn 6%. Con số này của mạng 3G, nhưng thứ tự lớn bé giữa các cách thì mạng nào cũng giống nhau.`, swift({ now: `mỗi 15 giây: 7%
mỗi 30 giây: 3%
mỗi 60 giây: 2%
mỗi 300 giây: 0%` })`
// cứ gap giây gọi một lần, mỗi lần truyền trong call giây
func awake(every gap: Double, call: Double = 1) -> Int {
    Int((call / gap * 100).rounded())
}

for gap in [15.0, 30, 60, 300] {
    print("mỗi \(Int(gap)) giây: \(awake(every: gap))%")
}`, swift({ run: `mỗi 15 giây: 100%
mỗi 30 giây: 60%
mỗi 60 giây: 30%
mỗi 300 giây: 6%` })`
// cứ gap giây gọi một lần, mỗi lần truyền trong call giây
func awake(every gap: Double, call: Double = 1) -> Int {
    let busy = call + 5 + 12
    return Int((min(1, busy / gap) * 100).rounded())
}

for gap in [15.0, 30, 60, 300] {
    print("mỗi \(Int(gap)) giây: \(awake(every: gap))%")
}`),
  ex('Hàng đợi biết nhường việc gấp', [MID, 2], `
Hàng đợi này ai tới trước thì đi trước, nên lời gọi đặt đơn phải đợi cả gói số liệu. Bạn sửa «next» để việc có mức nhỏ nhất được lấy ra trước, còn cùng mức thì vẫn theo thứ tự tới.`,
    'Tìm vị trí của phần tử có «level» nhỏ nhất rồi lấy nó ra. «min(by:)» trả về phần tử đầu tiên nếu có nhiều phần tử bằng nhau.', `
Cách này có một điểm yếu mà app thật phải lo. Nếu việc mức 1 và mức 2 cứ tới liên tục, việc mức 4 sẽ không bao giờ được chạy. Người ta thường cho việc nào đợi quá lâu thì được lên một mức, để cuối cùng việc nào cũng tới lượt.`, swift({ now: `số liệu
ảnh 1
ảnh 2
đặt đơn` })`
struct Call { let name: String, level: Int }

struct CallQueue {
    private var waiting: [Call] = []
    mutating func add(_ call: Call) { waiting.append(call) }
    mutating func next() -> Call? {
        waiting.isEmpty ? nil : waiting.removeFirst()
    }
}

var queue = CallQueue()
queue.add(Call(name: "số liệu", level: 4))
queue.add(Call(name: "ảnh 1", level: 2))
queue.add(Call(name: "ảnh 2", level: 2))
queue.add(Call(name: "đặt đơn", level: 1))
while let call = queue.next() { print(call.name) }`, swift({ run: `đặt đơn
ảnh 1
ảnh 2
số liệu` })`
struct Call { let name: String, level: Int }

struct CallQueue {
    private var waiting: [Call] = []
    mutating func add(_ call: Call) { waiting.append(call) }
    mutating func next() -> Call? {
        let first = waiting.indices.min {
            waiting[$0].level < waiting[$1].level
        }
        guard let first else { return nil }
        return waiting.remove(at: first)
    }
}

var queue = CallQueue()
queue.add(Call(name: "số liệu", level: 4))
queue.add(Call(name: "ảnh 1", level: 2))
queue.add(Call(name: "ảnh 2", level: 2))
queue.add(Call(name: "đặt đơn", level: 1))
while let call = queue.next() { print(call.name) }`),
  ex('App ghi đường chạy bộ', [HARD, 1], `
Bạn làm app ghi lại đường chạy cho người chạy marathon. Họ chạy bốn tiếng, màn hình tắt gần hết thời gian, có đoạn đường không có sóng. Bạn chọn cách lấy vị trí, chỗ ghi, lúc nào thì gửi lên server, và nói app làm gì nếu bị hệ điều hành tắt giữa đường.`,
    'Có ai ngoài người chạy cần thấy vị trí ngay lúc đó không? Nếu không thì gửi sớm có ích gì?', `
Một cách làm:

- **Lấy vị trí.** Người chạy vừa bấm “Bắt đầu”, nên app xin chạy tiếp ngay lúc đó. Trên iOS là mục «Location updates» cùng một «CLBackgroundActivitySession», trên Android là foreground service loại «location».
- **Ghi xuống máy trước.** Mỗi điểm về là ghi ngay vào database trong máy. Bốn tiếng, hai giây một điểm, là ${calc('4 * 3600 / 2', '7.200')} điểm. Mỗi điểm 30 byte thì cả buổi chưa tới ${calc('7200 * 30 / 1000', '216')} KB.
- **Gửi lên sau.** Không ai xem trực tiếp thì đợi chạy xong mới gửi một lần. Sóng được nghỉ suốt bốn tiếng, và đoạn mất sóng không ảnh hưởng gì.
- **Khi app bị tắt.** Mở lại thì đọc buổi chạy đang dở từ database, bật lại phần lấy vị trí rồi ghi tiếp. Đoạn bị trống nên vẽ nét đứt, đừng nối thẳng rồi cộng vào quãng đường.
- **Nếu có tính năng cho người nhà xem trực tiếp**, chỉ khi bật nó thì mới gửi một phút một lần theo cụm.

Điểm cần nói ra là việc ghi không được phụ thuộc vào mạng. Bốn tiếng chạy mà mất dữ liệu thì không có cách nào chạy lại.`)]
});
