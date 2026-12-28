/* Phần VI. Dùng cho đúng */
part('Dùng cho đúng',
{
  id: 'bo-bot', name: 'Gỡ pattern thừa mà không làm hỏng app', sum: 'Nhận ra lớp chỉ chuyển tiếp và hàm gộp sai, rồi gỡ từng bước nhỏ mà lúc nào app cũng build được.',
  goals: ['Chỉ ra được lớp nào trong một dự án không làm việc gì', 'Gỡ được một hàm gộp sai theo ba bước', 'Xoá được một kiểu thừa mà app vẫn build được sau mỗi bước'],
  mine: 'Chọn một con số đang hiện trong app của bạn, rồi lần theo nó từ màn hình tới nơi nó sinh ra. Ghi lại từng tệp đi qua, kèm việc mà tệp đó làm thêm. Tệp nào phải để trống phần việc làm thêm thì đó là ứng viên đầu tiên để gỡ.',
  steps: [
    { t: 'Sửa một chữ mà phải mở sáu tệp', s: 'Một chữ, sáu tệp', g: 'v', src: ['sm-middle', 'chay'], new: { 'middle man': 'Kiểu chỉ nhận lời gọi rồi chuyển y nguyên cho kiểu khác, không làm thêm việc gì.' }, d: [`
Khách sạn muốn đổi chữ “Phòng 101” thành “Phòng số 101”. Bạn mở màn hình ra thì thấy nó gọi «RoomTitleManager». Kiểu này hỏi «RoomTitleFactory», factory tạo ra «RoomTitleProvider», và tới kiểu cuối cùng đó mới gặp dòng chữ cần sửa:`, swift({ title: 'Đường đi của một dòng chữ', run: 'Phòng 101' })`
protocol RoomTitleProviding {
    func title(for number: Int) -> String
}
struct RoomTitleProvider: RoomTitleProviding {
    func title(for number: Int) -> String {
        "Phòng \(number)"
    }
}

protocol RoomTitleMaking {
    func makeProvider() -> any RoomTitleProviding
}
struct RoomTitleFactory: RoomTitleMaking {
    func makeProvider() -> any RoomTitleProviding {
        RoomTitleProvider()
    }
}

struct RoomTitleManager {
    let factory: any RoomTitleMaking

    func title(for number: Int) -> String {
        factory.makeProvider().title(for: number)
    }
}

let manager = RoomTitleManager(
    factory: RoomTitleFactory()
)
print(manager.title(for: 101))`, `
Từng kiểu ở đây đều viết đúng sách, có protocol, có factory, có dependency đưa từ ngoài vào. Rắc rối là không kiểu nào giải một vấn đề có thật. Ngày trước có người nghe nói mỗi khách sạn sẽ gọi tên phòng một kiểu nên dựng sẵn khung, rồi khách sạn thứ hai không bao giờ tới.

Kiểu chỉ nhận lời gọi rồi chuyển y nguyên cho kiểu khác được gọi là **middle man**. Mỗi lớp như vậy tốn thêm một lần nhảy khi đọc code. Người mới vào nhóm phải đi hết cả đường mới dám chắc là dọc đường không có gì.

! Đừng đếm số lớp rồi kết luận ngay. Cũng năm kiểu, mà kiểu nào cũng có việc thật thì vẫn đáng giữ.`],
      v: deps('Tìm dòng chữ “Phòng” ở đâu?', 'man boc=RoomTitleManager / that=RoomTitleProvider xuong=RoomTitleFactory', {
        'Đang có': [
          ['Bạn bắt đầu từ màn hình. Nó chỉ gọi «RoomTitleManager», chưa thấy chữ nào.', 'man>boc', { hot: 'boc', tag: { boc: ['chuyển tiếp', 'amber'] }, kv: [['Tệp đã mở', '2'], ['Dòng cần sửa', 'chưa thấy']] }],
          ['Manager gọi factory qua một protocol, nên bạn mở protocol rồi mới tìm ra kiểu thật.', 'man>boc; boc>xuong', { hot: 'xuong', tag: { boc: ['chuyển tiếp', 'amber'], xuong: ['luôn tạo một kiểu', 'amber'] }, kv: [['Tệp đã mở', '4'], ['Dòng cần sửa', 'chưa thấy']] }],
          ['Thêm một protocol nữa rồi mới tới nơi. Sáu tệp đã mở, và chỉ tệp cuối có nội dung.', 'man>boc; boc>xuong; xuong>that', { hot: 'that', tag: { boc: ['chuyển tiếp', 'amber'], xuong: ['luôn tạo một kiểu', 'amber'], that: ['chữ nằm ở đây', 'fin'] }, kv: [['Tệp đã mở', '6'], ['Dòng cần sửa', '1']] }]],
        'Sau khi gỡ': [
          ['Màn hình gọi thẳng kiểu có nội dung. Bấm vào tên hàm một lần là tới dòng cần sửa.', 'man>that', { hot: 'that', gone: 'boc xuong', tag: { that: ['chữ nằm ở đây', 'fin'] }, kv: [['Tệp đã mở', '2'], ['Dòng cần sửa', '1']] }]] }) },
    { t: 'Lớp nào đáng giữ, lớp nào gỡ được', s: 'Giữ hay gỡ', g: 'c', src: ['sm-middle', 'sm-spec'], new: { 'speculative generality': 'Code viết sẵn cho một nhu cầu chưa có thật, nên không nơi nào dùng tới.' }, d: [`
Decorator và proxy cũng nhận lời gọi rồi chuyển cho object bên trong, mà không ai bảo chúng thừa. Muốn biết một lớp có đáng giữ không, bạn hỏi **nó làm thêm được gì** trên đường chuyển lời gọi đi.

${grid('Lớp đó làm gì|Ví dụ đã gặp|Nên', [
  ['Làm thêm một việc thật', `${to('decorator-2', '«CachedAPI»')} nhớ kết quả, ${to('proxy-3', '«GuardedAdmin»')} kiểm quyền`, '**Giữ**'],
  ['Dịch sang kiểu của app', `${to('adapter-2', '«VendorAdapter»')}, hay ${to('repository-2', 'DTO đổi sang «Room»')}`, '**Giữ**'],
  ['Gom nhiều bước thành một lời gọi', `${to('facade-3', '«BookingDesk»')}`, '**Giữ**'],
  ['Cho test đưa bản giả vào', 'Protocol «RoomAPI» đứng trước lớp gọi mạng', '**Giữ**'],
  ['Chuyển tiếp y nguyên', '«RoomTitleManager» ở bước trước', '**Gỡ**'],
  ['Để dành cho sau này', 'Protocol có một kiểu làm theo, và test cũng dùng đúng kiểu đó', '**Gỡ**']], 'Sáu lý do một lớp tồn tại, bốn lý do đầu nên giữ và hai lý do cuối nên gỡ')}

Trường hợp cuối có tên là **speculative generality**, tức là code viết sẵn phòng khi cần. Nó còn hiện ra ở những tham số không ai truyền khác giá trị mặc định, những hàm không ai gọi, hay class cha chỉ có một class con.

~ Bạn gọi xin thêm khăn, và lễ tân ghi số phòng, báo đúng bộ phận, dặn mang lên trước 8 giờ. Người này đáng có. Còn nếu có thêm một tổng đài viên chỉ nối máy sang lễ tân, khách sạn nên in luôn số của lễ tân lên bàn.

! Trước khi xoá một hàm mà app không gọi, hãy tìm cả trong thư mục «Tests». Có những hàm được viết ra chỉ để bài test xem được bên trong một kiểu.`],
      v: ['sorter', { title: 'Lớp này đáng giữ không?', ask: 'Bạn chọn thế nào?', yes: 'Giữ', no: 'Gỡ', items: [
        { txt: '«BookingManager» có tám hàm. Hàm nào cũng gọi đúng một hàm cùng tên của «BookingService».', yes: false, why: 'Không hàm nào làm thêm gì. Màn hình gọi thẳng «BookingService» thì bớt được một tệp và tám hàm phải giữ cho khớp.' },
        { txt: '«LoggedAPI» ghi lại từng lời gọi rồi chuyển nó cho «HotelAPI».', yes: true, why: 'Ghi lại lời gọi là việc thật. Bỏ lớp này đi thì mất log, hoặc phải viết log vào từng nơi gọi.' },
        { txt: 'Protocol «RoomAPI» chỉ có một bản thật, còn bài test nào cũng đưa vào một bản giả.', yes: true, why: 'Bản giả chính là kiểu thứ hai. Không có protocol này thì test phải gọi mạng thật.' },
        { txt: 'Protocol «PriceFormatting» có một kiểu làm theo. Cả app lẫn test đều dùng đúng kiểu đó.', yes: false, why: 'Chưa ai cần kiểu thứ hai. Ngày nào cần thì tách protocol ra chỉ mất vài phút.' },
        { txt: 'Factory xem loại phòng rồi tạo một trong ba loại thẻ.', yes: true, why: 'Có ba loại thật để chọn. Bỏ factory thì câu «switch» này sẽ nằm rải ở mọi màn hình cần tạo thẻ.' },
        { txt: 'Use case «GetRooms» có một dòng, gọi thẳng «repository.rooms()».', yes: false, why: 'Nó chỉ đổi tên lời gọi. View model gọi thẳng repository là đủ, tới khi tải phòng cần thêm bước khác thì hãy viết use case.' }] }] },
    { t: 'Hàm dùng chung có tám cách gọi mà app chỉ cần ba', s: 'Hàm gộp sai', g: 'v', src: ['metz', 'sm-dup', 'chay'], d: [`
Tháng 1, hai màn hình viết giống hệt nhau một dòng tóm tắt đơn, nên có người gộp lại thành hàm «row». Tháng 3 widget cũng cần dòng đó nhưng hẹp hơn, thế là hàm có thêm tham số. Tháng 6 lễ tân muốn thấy số điện thoại thay cho giá, và hàm lại thêm tham số nữa:`, swift({ title: 'Một hàm chiều nhiều nơi gọi', run: 'khách: HA-201 Lan 1.600.000đ\nwidget: HA-201\nlễ tân: HA-201 Lan, máy lẻ 204\nlễ tân, bản gọn: HA-201' })`
struct Booking {
    var code = "HA-201", guest = "Lan"
    var paid = 1_600_000, phone = "máy lẻ 204"
}

func row(
    _ booking: Booking, showsPrice: Bool = true,
    compact: Bool = false, forStaff: Bool = false
) -> String {
    var text = booking.code
    if !compact { text += " \(booking.guest)" }
    if showsPrice && !forStaff {
        text += " \(vnd(booking.paid))"
    }
    if forStaff && !compact {
        text += ", \(booking.phone)"
    }
    return text
}

let booking = Booking()
print("khách:", row(booking))
print("widget:",
      row(booking, showsPrice: false, compact: true))
print("lễ tân:", row(booking, forStaff: true))
// lễ tân xin thêm bản gọn cho máy cầm tay
print("lễ tân, bản gọn:",
      row(booking, compact: true, forStaff: true))`, `
Dòng cuối không có số điện thoại, đúng phần mà lễ tân cần nhất. Ba tham số «Bool» tạo ra ${calc('2 * 2 * 2', '8')} cách gọi, trong khi app mới dùng ba. Cách thứ tư này chưa ai thử bao giờ, nên cũng chưa ai biết nó in thiếu.

<p>Sandi Metz kể đúng câu chuyện này để giải thích vì sao ${to('code-kho-sua-6', 'gộp sai còn đắt hơn để trùng nhau')}. Người đầu tiên thấy code lặp lại nên gộp. Người thứ hai có nhu cầu gần giống nên thêm một tham số và một câu «if». Cứ thế cho tới lúc hàm chung không còn nói lên một việc chung nào nữa.</p>

! Dấu hiệu dễ nhận ra nhất là tham số «Bool» hoặc «enum» chỉ để cho hàm biết **ai đang gọi nó**, như «forStaff» hay «inWidget». Hàm đang làm hai việc khác nhau và nhờ nơi gọi chọn giùm.`],
      v: mix_('Tám cách gọi hàm «row»'.replace(/[«»]/g, ''), [['Hiện giá', ['có', 'không'], 0], ['Bản gọn', ['không', 'có'], 0], ['Cho lễ tân', ['không', 'có'], 0]], (p, k, l) => {
        const guest = !k, price = !p && !l, phone = l && !k, who = { '000': 'Danh sách của khách đang gọi kiểu này.', 110: 'Widget đang gọi kiểu này.', '001': 'Danh sách của lễ tân đang gọi kiểu này.', '011': 'Lễ tân vừa xin kiểu này. Số điện thoại mất, vì «compact» đã giấu nó đi.', 111: 'Chưa ai gọi. Kết quả trống trơn giống hệt bản của widget, dù đã chọn cho lễ tân.', 101: 'Chưa ai gọi. Tắt giá đi mà kết quả vẫn như cũ, vì «forStaff» đã giấu giá từ trước.', '010': 'Chưa ai gọi. Bản gọn mà vẫn có giá, không biết là cố ý hay sót.', 100: 'Chưa ai gọi kiểu này, nên cũng chưa ai kiểm kết quả.' }[`${p}${k}${l}`];
        return { defs: [['Mã đơn', 'HA-201', C.sage, 1], ['Tên khách', guest ? 'Lan' : null, C.sage, guest], ['Giá', price ? '1.600.000đ' : null, C.sage, price], ['Điện thoại', phone ? 'máy lẻ 204' : null, C.sage, phone]], rods: [], n: who, o: ['HA-201', guest && ' Lan', price && ' 1.600.000đ', phone && ', máy lẻ 204'].filter(Boolean).join('') };
      }, { lines: 1, hint: 'Đổi từng tham số rồi xem dòng in ra có hợp lý không.' }) },
    { t: 'Gỡ một lần gộp sai theo ba bước', s: 'Ba bước để gỡ', g: 'm', src: ['metz', 'rg-when', 'chay'], new: { 'rule of three': 'Lời khuyên gặp phần giống nhau lần thứ ba rồi mới tách nó ra dùng chung.' }, d: [`
Thêm một tham số nữa thì xong việc hôm nay, và hàm có ${calc('2 * 2 * 2 * 2', '16')} cách gọi. Sandi Metz khuyên lùi lại trước khi đi tiếp:

- **Chép** nguyên thân hàm chung về từng nơi đang gọi nó.
- **Xoá bớt** ở mỗi nơi, dựa vào tham số nơi đó vẫn truyền. Nhánh nào không bao giờ chạy thì bỏ.
- **Xoá hàm chung** khi không còn ai gọi.`, swift({ title: 'Mỗi nơi giữ đúng phần mình dùng', run: 'khách: HA-201 Lan 1.600.000đ\nwidget: HA-201\nlễ tân: HA-201 Lan, máy lẻ 204\nlễ tân, bản gọn: HA-201, máy lẻ 204' })`
struct Booking {
    var code = "HA-201", guest = "Lan"
    var paid = 1_600_000, phone = "máy lẻ 204"
}

struct TripList {
    func row(_ booking: Booking) -> String {
        let who = "\(booking.code) \(booking.guest)"
        return "\(who) \(vnd(booking.paid))"
    }
}
struct TripWidget {
    func row(_ booking: Booking) -> String {
        booking.code
    }
}
struct StaffList {
    var compact = false

    func row(_ booking: Booking) -> String {
        var text = booking.code
        if !compact { text += " \(booking.guest)" }
        return text + ", \(booking.phone)"
    }
}

let booking = Booking()
print("khách:", TripList().row(booking))
print("widget:", TripWidget().row(booking))
print("lễ tân:", StaffList().row(booking))
print("lễ tân, bản gọn:",
      StaffList(compact: true).row(booking))`, `
Ba dòng đầu in ra y như cũ, còn dòng cuối đã có số điện thoại. Giờ lễ tân đổi ý thì bạn mở đúng «StaffList», không phải lo widget hỏng theo.

Vài chữ bị lặp lại ở ba nơi, và như vậy không sao. Muốn gộp nữa thì đợi theo **rule of three**. Lần đầu cứ viết, lần thứ hai chấp nhận chép lại, tới lần thứ ba mới tách. Lúc đó bạn có ba ví dụ thật để thấy phần nào đúng là chung.

~ Khách sạn từng gộp phiếu ăn sáng, phiếu giặt ủi và phiếu đưa đón vào một tờ hai mươi ô. Ai cũng phải đọc hết để biết ô nào dành cho mình. Tách lại thành ba tờ thì dòng họ tên in lặp ba lần, nhưng không còn ai điền nhầm.

! Nhiều người không dám gỡ vì hàm chung đã tốn bao nhiêu công. Công đó bỏ ra rồi, giữ hay gỡ cũng không lấy lại được. Bạn chỉ cần xét xem lần sửa sau làm trên bản nào thì nhanh hơn.`],
      v: edits('Gỡ hàm row khỏi danh sách của lễ tân', [
        ['Hàm chung đang phục vụ ba nơi. Lễ tân luôn truyền «forStaff: true» và không bao giờ truyền «showsPrice».', 'SharedRow.swift', `
 var text = booking.code
 if !compact { text += " \\(booking.guest)" }
 if showsPrice && !forStaff {
     text += " \\(vnd(booking.paid))"
 }
 if forStaff && !compact {
     text += ", \\(booking.phone)"
 }
 return text`, [['TripList', 'dùng chung', C.peach], ['TripWidget', 'dùng chung', C.peach], ['StaffList', 'dùng chung', C.peach], ['Hàm chung', '3 nơi gọi', C.amber, 1]]],
        ['Bước 1, chép nguyên thân hàm vào «StaffList». Chưa sửa gì, nên kết quả chắc chắn như cũ.', 'StaffList.swift', `
+var text = booking.code
+if !compact { text += " \\(booking.guest)" }
+if showsPrice && !forStaff {
+    text += " \\(vnd(booking.paid))"
+}
+if forStaff && !compact {
+    text += ", \\(booking.phone)"
+}
+return text`, [['TripList', 'dùng chung', C.peach], ['TripWidget', 'dùng chung', C.peach], ['StaffList', 'bản riêng', C.sage, 1], ['Hàm chung', '2 nơi gọi', C.amber]]],
        ['Bước 2, thay «forStaff» bằng «true» trong đầu. Nhánh in giá không bao giờ chạy ở đây, nên xoá.', 'StaffList.swift', `
 var text = booking.code
 if !compact { text += " \\(booking.guest)" }
-if showsPrice && !forStaff {
-    text += " \\(vnd(booking.paid))"
-}
-if forStaff && !compact {
+if !compact {
     text += ", \\(booking.phone)"
 }
 return text`, [['TripList', 'dùng chung', C.peach], ['TripWidget', 'dùng chung', C.peach], ['StaffList', 'bản riêng', C.sage, 1], ['Hàm chung', '2 nơi gọi', C.amber]]],
        ['Code còn vài dòng nên lỗi lộ ra ngay. Bản gọn cũng phải có số điện thoại, và sửa ở đây không đụng tới ai khác.', 'StaffList.swift', `
 var text = booking.code
 if !compact { text += " \\(booking.guest)" }
-if !compact {
-    text += ", \\(booking.phone)"
-}
+text += ", \\(booking.phone)"
 return text`, [['TripList', 'dùng chung', C.peach], ['TripWidget', 'dùng chung', C.peach], ['StaffList', 'đã sửa lỗi', C.sage, 1], ['Hàm chung', '2 nơi gọi', C.amber]]],
        ['Bước 3, làm nốt hai nơi kia rồi xoá hàm chung. Cả ba tham số «Bool» biến mất cùng với nó.', 'SharedRow.swift', `
-func row(
-    _ booking: Booking, showsPrice: Bool = true,
-    compact: Bool = false, forStaff: Bool = false
-) -> String {
-    …
-}`, [['TripList', 'bản riêng', C.sage], ['TripWidget', 'bản riêng', C.sage], ['StaffList', 'bản riêng', C.sage], ['Hàm chung', null, C.amber, 1]]]], { at: 2 }) },
    { t: 'Xoá một kiểu có hai mươi nơi gọi', s: 'Gỡ từng nơi', g: 'm', src: ['sb-attr', 'mf-refactor', 'chay'], new: { refactoring: 'Đổi cấu trúc bên trong cho dễ hiểu và dễ sửa hơn, mà không đổi những gì người dùng thấy.' }, d: [`
«BookingManager» không làm gì, và hai mươi nơi đang gọi nó. Xoá luôn thì hai mươi lỗi hiện ra cùng lúc, và app không build được cho tới khi bạn sửa xong lỗi cuối cùng. Giữa chừng mà có lỗi gấp phải gửi thì đành đợi.

Bạn giữ nó lại thêm vài hôm, nhưng đánh dấu là sắp bỏ:`, swift({ title: 'Đánh dấu rồi chuyển dần', run: 'huỷ HA-201\nhuỷ HA-202' })`
struct BookingService {
    func cancel(_ code: String) { print("huỷ", code) }
}

@available(*, deprecated,
    message: "Gọi thẳng BookingService")
struct BookingManager {
    let service = BookingService()
    func cancel(_ code: String) { service.cancel(code) }
}

BookingManager().cancel("HA-201")  // nơi gọi cũ
BookingService().cancel("HA-202")  // nơi đã đổi`, `
Chữ «deprecated» khiến Xcode hiện cảnh báo vàng ở từng nơi còn gọi, kèm đúng lời nhắn bạn viết. App vẫn build và chạy bình thường, nên hôm nay bạn đổi năm nơi, mai đổi năm nơi nữa. Hết cảnh báo thì xoá kiểu đi.

Đổi cấu trúc bên trong mà người dùng không thấy gì khác như vậy gọi là **refactoring**. Protocol thừa cũng gỡ theo cách này. Bạn đổi từng nơi từ «any PriceFormatting» sang «PriceFormatter», build lại, rồi xoá protocol sau cùng.

! Đừng gỡ lớp thừa và thêm tính năng trong cùng một commit. Khi có gì đó hỏng, bạn sẽ không biết nó hỏng vì phần nào, và muốn quay lại thì phải bỏ cả hai.`],
      v: ['timeline', { title: 'Gỡ BookingManager khỏi hai mươi nơi gọi', unit: 'ngày', tick: 1, keys: { run: 'bình thường', block: 'app không build được', wait: 'lỗi gấp phải đợi', other: 'nơi còn gọi kiểu cũ' }, modes: [
        { name: 'Xoá luôn một lần', note: 'Ngày 2 khách báo lỗi gấp. Bạn sửa xong ngay, nhưng app đang vỡ dở nên tới ngày 4 mới gửi được.', lanes: [
          { n: 'App', segs: [[0, 1, 'build được', 'run'], [1, 3, '20 lỗi, giảm dần', 'block'], [4, 1, 'build được', 'run']] },
          { n: 'Lỗi gấp', segs: [[2, 2, 'đợi', 'wait'], [4, 1, 'gửi', 'run']] }] },
        { name: 'Đánh dấu rồi chuyển dần', note: 'Mỗi ngày đổi năm nơi rồi gộp về nhánh chính. Lỗi gấp ngày 2 gửi được ngay trong ngày.', lanes: [
          { n: 'App', segs: [[0, 5, 'lúc nào cũng build được', 'run']] },
          { n: 'Còn gọi', segs: [[0, 1, '20', 'other'], [1, 1, '15', 'other'], [2, 1, '10', 'other'], [3, 1, '5', 'other'], [4, 1, 'xoá kiểu', 'run']] },
          { n: 'Lỗi gấp', segs: [[2, 1, 'gửi', 'run']] }] }] }] },
    { t: 'Bốn câu hỏi khi review một thiết kế', s: 'Bốn câu khi review', g: 't', src: ['mf-beck', 'sm-spec', 'metz'], d: [`
Kent Beck có bốn luật cho một thiết kế đơn giản, xếp theo thứ tự quan trọng. Đổi chúng thành câu hỏi thì bạn dùng được ngay khi xem code của đồng nghiệp:

${grid('Thứ tự|Luật|Câu hỏi khi review', [
  ['1', 'Chạy đúng mọi test', 'Bài test nào cho thấy phần này chạy đúng?'],
  ['2', 'Nói rõ ý định', 'Đọc tên kiểu và tên hàm, người mới có hiểu nó để làm gì không?'],
  ['3', 'Không lặp lại', 'Có ý nào mà mai kia phải sửa ở hai nơi không?'],
  ['4', 'Ít phần tử nhất', 'Bỏ kiểu này đi thì mất gì?']], 'Bốn luật thiết kế đơn giản của Kent Beck, mỗi luật kèm một câu hỏi')}

Luật thứ tư đứng cuối, nên nó không có nghĩa là càng ít tệp càng tốt. Phần nào không giúp gì cho ba luật trên thì mới bỏ. Một protocol giúp viết được test thì đang phục vụ luật thứ nhất, và nó ở lại.

Hỏi “bỏ đi thì mất gì” cũng dễ nghe hơn hẳn câu “cái này thừa”. Người viết thường nhớ ra lý do mà bạn chưa biết, hoặc tự thấy là không cần nữa.

# Gỡ bớt cũng tốn công và có rủi ro. Lớp thừa nằm ở phần hai năm nay không ai sửa, hoặc nằm trong thư viện mà nhóm khác đang dùng, thì cứ để yên tới khi có việc phải mở nó ra.`],
      v: ['decide', { title: 'Nên làm gì với lớp này?', nodes: {
        start: { q: 'Bỏ nó đi thì app hoặc test có mất việc gì không?', y: 'giu', n: 'dung' },
        giu: { q: 'Trong đó có tham số chỉ để biết ai đang gọi, như «forStaff», không?', y: 'tach', n: 'yen' },
        tach: { r: 'Chép về từng nơi rồi xoá bớt', d: 'Làm theo ba bước của Sandi Metz. Tách xong, phần nào thật sự chung sẽ tự lộ ra.' },
        yen: { r: 'Giữ nguyên', d: 'Lớp này có việc thật. Nếu người mới hay hỏi nó để làm gì thì đổi tên cho rõ hơn.' },
        dung: { q: 'Mấy tháng nay có ai phải mở phần này ra sửa không?', y: 'nhieu', n: 'de' },
        de: { r: 'Để yên, ghi vào danh sách việc', d: 'Chưa ai bị nó làm chậm. Lần tới phải sửa phần này thì gỡ luôn thể.' },
        nhieu: { q: 'Số nơi gọi có nhiều hơn mức sửa xong trong một buổi không?', y: 'dan', n: 'luon' },
        dan: { r: 'Đánh dấu «deprecated» rồi chuyển dần', d: 'App lúc nào cũng build được, và cả nhóm cùng thấy phần nào sắp bỏ.' },
        luon: { r: 'Xoá luôn trong một commit riêng', d: 'Compiler chỉ ra mọi nơi cần sửa. Chạy lại test rồi gộp về ngay trong ngày.' } } }] }
  ],
  quiz: [
    { q: '«UserManager» có mười hai hàm, và hàm nào cũng chỉ gọi hàm cùng tên của «UserService». Bước tiếp theo nào hợp lý?', a: ['Cho màn hình gọi thẳng «UserService»', 'Thêm một protocol cho «UserManager»', 'Đổi tên nó thành «UserFacade» cho rõ'], c: 0, g: 0, at: 2, w: 'Facade gom nhiều bước thành một lời gọi, còn ở đây một lời gọi vẫn là một lời gọi. Đổi tên không làm nó có thêm việc, và thêm protocol thì đường đi chỉ dài ra.' },
    { q: 'Hàm «card(_:big:showsPrice:inWidget:)» đang được bốn màn hình gọi. Màn hình thứ năm cần gần giống vậy, chỉ khác cách hiện giá. Nên làm gì trước?', a: ['Thêm tham số thứ tư có giá trị mặc định', 'Chép về từng màn hình rồi bỏ nhánh thừa', 'Gói các tham số vào struct «CardOptions»'], c: 1, g: 1, at: 4, w: 'Gói vào struct thì lời gọi ngắn hơn, còn số tổ hợp vẫn y nguyên. Tách về từng nơi xong, bạn mới thấy phần nào thật sự giống nhau để gộp lại cho đúng.' },
    { q: 'Bạn gỡ một lớp có ba mươi nơi gọi, làm xen với việc khác trong hai tuần. Nên bắt đầu thế nào?', a: ['Xoá lớp đó ngay rồi sửa từng lỗi build', 'Làm trên nhánh riêng, hai tuần sau gộp về', 'Đánh dấu «deprecated» rồi đổi từng nơi gọi'], c: 2, g: 2, at: 5, w: 'Nhánh sống hai tuần thì tới ngày gộp sẽ xung đột với mọi thay đổi của người khác. Đánh dấu rồi thì mỗi ngày đổi vài nơi và gộp về luôn, lúc nào app cũng build được.' },
    { q: 'Vì sao có lúc hai đoạn code bị lặp lại dễ sửa hơn một hàm dùng chung? Bạn lấy ví dụ từ app của mình.', g: 1, at: 3, own: 'Hai đoạn chép riêng thì sửa bên này không ảnh hưởng bên kia, và đọc đoạn nào hiểu đoạn đó. Hàm dùng chung mà hai nơi cần khác nhau thì phải thêm tham số và câu «if», rồi mỗi lần sửa lại phải kiểm hết mọi tổ hợp. Dòng tóm tắt đơn là ví dụ, khách cần giá còn lễ tân cần số điện thoại, nên gộp lại thì hàm chung cứ phình ra.' },
    { q: '«CachedAPI» cũng nhận lời gọi rồi chuyển cho API thật. Vì sao không ai coi nó là lớp thừa?', old: 'decorator', at: 2, g: 0, a: ['Nó bớt được những lời gọi lên server', 'Nó có một protocol riêng đi kèm', 'Nó được viết thành một kiểu riêng'], c: 0, w: 'Lớp nào cũng có thể có protocol hay nằm riêng một kiểu, kể cả lớp thừa. Điều đáng hỏi là nó làm thêm gì, và ở đây là nhớ kết quả để khỏi hỏi server lần nữa.' }
  ]
},
{
  id: 'sua-dan', name: 'Tách dần một màn hình quá dài', sum: 'Ghi lại hành vi đang có bằng test, rồi tách từng phần nhỏ mà khách không thấy gì khác.',
  goals: ['Viết được test ghi lại hành vi hiện có của đoạn code không ai dám sửa', 'Mở được lối cho bản giả chen vào mà chỉ sửa vài dòng', 'Tách một màn hình dài qua nhiều lần sửa nhỏ, lần nào app cũng chạy được'],
  mine: 'Mở tệp dài nhất trong app của bạn và tìm trong đó một phép tính. Viết một bài test ghi lại kết quả hiện nay của nó, kể cả khi bạn ngờ là nó sai. Có bài test ấy canh rồi thì mới tách phép tính ra một kiểu riêng.',
  steps: [
    { t: 'Viết lại cho gọn rồi tính sai đúng một trường hợp', s: 'Gọn mà sai', g: 'v', src: ['mf-refactor', 'chay', 'tinh'], d: [`
<p>Ở ${to('bat-dau-5', 'chương 0')} bạn đã soi một màn hình đặt phòng và ghi câu trả lời ra giấy. Giờ là lúc sửa nó. Một đồng nghiệp xung phong viết lại phần tính tiền cho gọn, và đặt cạnh nhau thì hai bản đọc y như nhau:</p>`, swift({ title: 'Chạy hai bản cạnh nhau', run: '2 đêm: 1.632.000đ 1.632.000đ\n6 đêm: 4.896.000đ 4.896.000đ\n7 đêm: 5.140.800đ 5.712.000đ\n8 đêm: 5.875.200đ 5.875.200đ' })`
func oldTotal(_ kind: String, _ nights: Int) -> Int {
    var price = 500_000
    if kind == "doi" { price = 800_000 }
    if kind == "suite" { price = 2_000_000 }
    var total = price * nights
    if nights >= 7 { total = total * 90 / 100 }
    total += total * 2 / 100  // phí quẹt thẻ
    return total
}

// Bản viết lại cho gọn
func newTotal(_ kind: String, _ nights: Int) -> Int {
    let prices = ["doi": 800_000, "suite": 2_000_000]
    let price = prices[kind] ?? 500_000
    let percent = nights > 7 ? 90 : 100
    return price * nights * percent / 100 * 102 / 100
}

for nights in [2, 6, 7, 8] {
    print("\(nights) đêm:", vnd(oldTotal("doi", nights)),
          vnd(newTotal("doi", nights)))
}`, `
Khách ở đúng 7 đêm phải trả thừa ${calc('5712000 - 5140800', '571.200')}đ, vì dấu «>=» đã thành dấu «>». App build bình thường, người viết cũng đã chạy thử với 2 đêm và thấy đúng.

Refactoring là đổi cấu trúc mà **giữ nguyên hành vi**. Không có gì canh phần giữ nguyên ấy thì mỗi lần dọn code là một lần đoán. Vì vậy cả chương này đi theo một thứ tự, có bài test canh trước rồi mới động vào code.

@ Khách không thấy lỗi nào hiện ra, chỉ thấy số tiền lạ. Mà đúng nhóm khách ở dài ngày, nhóm được hứa giảm 10%, lại là nhóm trả thừa.`],
      v: mix_('Tìm trường hợp hai bản lệch nhau', [['Số đêm', ['2', '6', '7', '8'], 0], ['Loại phòng', ['đơn', 'đôi', 'suite'], 1], ['Trả bằng', ['thẻ', 'tiền mặt'], 0]], (d, r, p) => {
        const nights = [2, 6, 7, 8][d], base = [5e5, 8e5, 2e6][r] * nights, fee = x => p ? x : x * 1.02, a = Math.round(fee(nights >= 7 ? base * .9 : base)), b = Math.round(fee(nights > 7 ? base * .9 : base));
        return { defs: [['Bản cũ', tien(a), C.sage], ['Bản viết lại', tien(b), a === b ? C.sage : C.coral, a !== b]], rods: [], n: a === b ? 'Hai bản ra cùng một số. Chọn trường hợp khác xem sao.' : `Lệch ${tien(b - a)}. Bản viết lại chỉ giảm giá khi ở **hơn** 7 đêm.`, kv: [['Số cách chọn', '24'], ['Cách bị lệch', '6']] };
      }, { kv: 1, hint: 'Thử như người viết đã thử, rồi đi tìm trường hợp bị sót.' }) },
    { t: 'Mở một lối nhỏ cho test chen vào', s: 'Mở lối cho test', g: 'c', src: ['mf-seam', 'ft-char', 'chay'], new: { seam: 'Nơi bạn đổi được cách chạy của chương trình mà không phải sửa code ngay tại đó.' }, d: [`
Muốn có test cho màn hình cũ thì phải gọi được «confirm()». Mà gọi là nó gửi một đơn thật lên server, còn tổng tiền chỉ in ra chứ không trả về. Code cũ hay kẹt ở vòng này, muốn sửa an toàn thì cần test, muốn viết test thì lại phải sửa.

Cách thoát ra là sửa **thật ít**, chỉ đủ cho test chen vào. Michael Feathers gọi một nơi chen vào được như thế là **seam**. Bạn đổi được cách chương trình chạy mà không phải sửa code ngay tại đó.`, swift({ title: 'Một closure có sẵn giá trị mặc định', run: '✔ Test confirmSendsTheTotal() passed.\n✔ Test run with 1 test in 0 suites passed.' })`
import Testing

final class BookingScreen {
    var nights = 2
    var kind = "don"
    var pay = "the"

    // lối cho test chen vào, app không phải đổi gì
    var send: (Int) -> Void = { total in
        print("GỬI https://api.example.com/bookings \(total)")
    }

    func confirm() {
        var price = 500_000
        if kind == "doi" { price = 800_000 }
        if kind == "suite" { price = 2_000_000 }
        var total = price * nights
        if nights >= 7 { total = total * 90 / 100 }
        if pay == "the" { total += total * 2 / 100 }
        send(total)
        print("Tổng cộng", vnd(total))
    }
}

@Test func confirmSendsTheTotal() {
    let screen = BookingScreen()
    screen.kind = "doi"
    var sent: [Int] = []
    screen.send = { sent.append($0) }

    screen.confirm()

    #expect(sent == [1_632_000])
}`, `
Phần thêm vào là một property, cộng với dòng «print» đổi thành «send(total)». Property có sẵn giá trị nên app vẫn gửi đơn như cũ, và phần tính tiền chưa ai đụng tới.

Trong Swift bạn hay dùng ba lối này:

- **Closure hoặc tham số có giá trị mặc định**, như đoạn trên. Nơi gọi cũ không phải sửa.
- **Protocol** đứng trước phần gọi ra ngoài, hợp khi màn hình cần từ hai ba lời gọi trở lên.
- **Class con nằm trong test**, ghi đè đúng hàm gọi ra ngoài. Cách này hợp với view controller mà bạn không đổi được «init».

! Đang mở lối thì đừng tiện tay dọn luôn phần tính tiền. Lúc này chưa có bài test nào canh, nên đổi càng ít càng tốt.`],
      v: deps('Test gọi confirm() thì chuyện gì xảy ra?', 'test man=BookingScreen / gia=Bản_ghi_lại api=Server_thật', {
        'Chưa có lối': [
          ['Bài test gọi «confirm()» như một nơi gọi bình thường.', 'test>man', { hot: 'man', gone: 'gia' }],
          ['Màn hình gọi thẳng server nên có thêm một đơn thật. Tổng tiền thì chỉ in ra, test không lấy được để so.', 'test>man; man!api', { gone: 'gia', tag: { api: ['thêm một đơn thật', 'bad'], test: ['không có gì để so', 'bad'] } }]],
        'Đã mở lối': [
          ['Trong app, không ai gán lại «send», nên đơn vẫn đi tới server như trước.', 'man>api', { hot: 'api', dim: 'test gia' }],
          ['Trong test, «send» được thay bằng một closure ghi số tiền vào mảng. Server không nhận gì.', 'test>man; man>gia', { hot: 'gia', dim: 'api', tag: { gia: ['sent = [1632000]', 'fin'] } }]] }) },
    { t: 'Ghi lại đúng những gì code đang làm', s: 'Ghi lại hành vi', g: 'm', src: ['ft-char', 'chay'], new: { 'characterization test': 'Bài test ghi lại đúng những gì code đang làm, kể cả phần trông như sai, để biết ngay khi hành vi bị đổi.' }, d: [`
Bài test thường xem code có làm **đúng ý mình** không. Với code cũ thì nhiều khi chẳng ai còn nhớ ý đó là gì. Bạn cần một loại khác, gọi là **characterization test**, chỉ ghi lại code đang làm gì.

Cách làm của Michael Feathers nghe hơi buồn cười. Đặt tên bài test là «x», so kết quả với một số bịa ra, rồi chạy cho nó đỏ:`, swift({ title: 'Hỏi code đang trả về bao nhiêu', run: /✘ Test x\(\)/, want: '✘ Test x() recorded an issue: Expectation failed: sentTotal("doi", 7, "the") == 0\n↳ sentTotal("doi", 7, "the") → 5140800' })`
import Testing

/// Chạy màn hình rồi trả về số tiền nó định gửi đi
func sentTotal(
    _ kind: String, _ nights: Int, _ pay: String
) -> Int? {
    let screen = BookingScreen()
    screen.kind = kind
    screen.nights = nights
    screen.pay = pay
    var sent: Int?
    screen.send = { sent = $0 }
    screen.confirm()
    return sent
}

@Test func x() {
    #expect(sentTotal("doi", 7, "the") == 0)
}`, `
Số thật nằm ngay trong thông báo lỗi. Bạn chép nó vào, đặt lại tên, rồi làm tiếp với những trường hợp khác. Nhớ lấy cả hai bên ranh giới, ở đây là 6 đêm và 7 đêm.`, swift({ title: 'Năm trường hợp canh cả màn hình', run: '✔ Test "Giữ nguyên số tiền đang gửi" with 5 test cases passed.\n✔ Test run with 1 test in 0 suites passed.' })`
import Testing

@Test("Giữ nguyên số tiền đang gửi", arguments: [
    ("don", 2, "the", 1_020_000),
    ("doi", 6, "the", 4_896_000),
    ("doi", 7, "the", 5_140_800),
    ("suite", 1, "tienmat", 2_000_000),
    ("don", 0, "the", 0)
])
func keepsTotal(
    kind: String, nights: Int, pay: String, total: Int
) {
    #expect(sentTotal(kind, nights, pay) == total)
}`, `
Dòng cuối cho thấy đơn 0 đêm vẫn được gửi đi với giá 0đ. Trông như bug, nhưng cứ **ghi lại đúng như vậy** rồi đi hỏi. Feathers kể hồi mới vào nghề được giao sửa một bug, sửa xong thì người dùng kêu, vì họ đang dựa vào đúng hành vi đó.

~ Quản lý mới về nhận khách sạn. Tuần đầu người đó chỉ đi ghi lại nhân viên đang làm gì, kể cả việc chiều nào cũng có người đặt một xô nước ở chân cầu thang. Hỏi ra mới biết mái đoạn đó dột.`],
      v: mix_('Ghi mấy trường hợp thì đủ canh?', [['Đã ghi', ['2 đêm, thẻ', '6 đêm, thẻ', '7 đêm, thẻ', 'suite, tiền mặt', '0 đêm'], [0]]], got => {
        const has = k => got.includes(k), bugs = [['Quên phí quẹt thẻ', has(0) || has(1) || has(2)], ['Giảm từ 6 đêm', has(1)], ['Giảm từ 8 đêm', has(2)], ['Quên phòng suite', has(3)], ['Chặn đơn 0 đêm', has(4)]], out = bugs.filter(b => !b[1]);
        return { defs: bugs.map(([n, ok]) => [n, ok ? 'bắt được' : 'lọt', ok ? C.sage : C.coral, !ok]), rods: [], n: !got.length ? 'Chưa ghi trường hợp nào thì sửa sai kiểu gì cũng lọt.' : out.length ? `Còn ${out.length} kiểu sửa sai lọt qua, ví dụ “${out[0][0].toLowerCase()}”.` : 'Cả năm kiểu sửa sai đều bị bắt. Hai trường hợp 6 đêm và 7 đêm canh hai phía của cùng một dấu «>=».', kv: [['Trường hợp đã ghi', got.length], ['Sửa sai bị bắt', `${5 - out.length} / 5`]] };
      }, { kv: 1, hint: 'Năm bệ là năm cách sửa sai hay gặp. Bấm để ghi thêm từng trường hợp.' }) },
    { t: 'Tách từng phần, mỗi lần đổi một ý', s: 'Mỗi lần một ý', g: 'm', src: ['mf-refactor', 'chay'], d: [`
Có năm con số canh rồi, bạn bắt đầu tách. Mỗi lần chỉ đổi một ý, chạy lại test, xanh thì commit. Bấm qua năm lần sửa trong hình, còn đây là màn hình sau lần cuối cùng:`, swift({ title: 'Sau năm lần sửa', run: 'GỬI https://api.example.com/bookings 1632000\nTổng cộng 1.632.000đ' })`
enum RoomKind {
    case single, double, suite

    var price: Int {
        switch self {
        case .single: 500_000
        case .double: 800_000
        case .suite: 2_000_000
        }
    }
}
enum Payment { case card, cash }

struct Quote {
    var kind = RoomKind.single
    var nights = 2
    var pay = Payment.card

    var total: Int {
        var total = kind.price * nights
        if nights >= 7 { total = total * 90 / 100 }
        if pay == .card { total += total * 2 / 100 }
        return total
    }
}

protocol BookingSending {
    func send(total: Int)
}
struct BookingAPI: BookingSending {
    func send(total: Int) {
        print("GỬI https://api.example.com/bookings \(total)")
    }
}

final class BookingScreen {
    var quote = Quote()
    private let api: any BookingSending
    init(api: any BookingSending) { self.api = api }

    func confirm() {
        api.send(total: quote.total)
        print("Tổng cộng", vnd(quote.total))
    }
}

let screen = BookingScreen(api: BookingAPI())
screen.quote.kind = .double
screen.confirm()`, `
Hai dòng in ra giống hệt bản ở chương 0. Thứ tự tách đi từ phần dễ tới phần khó:

- Phép tính không dính gì ở ngoài nên rút ra trước, chỉ là cắt và dán.
- Chuỗi đổi thành «enum» ở giữa, và compiler chỉ ra từng nơi phải sửa theo.
- Phần gọi ra ngoài để sau cùng, lúc mọi phần khác đã yên. Closure «send» tạm ở bước 2 nhường lại cho «init».

Bài test cũng phải viết lại lời gọi khi «kind» thành «enum». Chỉ có **năm con số là không được đổi**, vì chúng chính là hành vi đang giữ.

! Test đỏ thì lùi hẳn lần sửa vừa rồi, đừng ngồi vá tiếp. Mỗi lần chỉ vài dòng nên làm lại nhanh hơn đi tìm lỗi.`],
      v: edits('Năm lần sửa, lần nào test cũng xanh', [
        ['Màn hình cũ, vừa mở xong lối cho test. Năm con số đã được ghi lại.', 'BookingScreen.swift', `
 func confirm() {
     var price = 500_000
     if kind == "doi" { price = 800_000 }
     if kind == "suite" { price = 2_000_000 }
     var total = price * nights
     if nights >= 7 { total = total * 90 / 100 }
     if pay == "the" { total += total * 2 / 100 }
     send(total)
     print("Tổng cộng", vnd(total))
 }`, [['Test', '5 xanh', C.sage], ['BookingScreen', '19 dòng', C.peach, 1], ['RoomKind', null], ['Quote', null], ['BookingAPI', null]]],
        ['Rút phép tính ra một hàm, chép nguyên từng dòng. Tệp còn dài hơn lúc đầu, và như vậy là bình thường.', 'BookingScreen.swift', `
 func confirm() {
-    var price = 500_000
-    …  // năm dòng tính tiền
+    let total = quoteTotal()
     send(total)
     print("Tổng cộng", vnd(total))
 }
+func quoteTotal() -> Int {
+    var price = 500_000
+    …  // vẫn năm dòng ấy
+    return total
+}`, [['Test', '5 xanh', C.sage], ['BookingScreen', '23 dòng', C.peach, 1], ['RoomKind', null], ['Quote', null], ['BookingAPI', null]]],
        ['Đổi loại phòng từ chuỗi sang «enum». Build đỏ ở đúng những nơi còn gõ chuỗi, sửa hết là xong.', 'BookingScreen.swift', `
-var kind = "don"
+var kind = RoomKind.single

 func quoteTotal() -> Int {
-    var price = 500_000
-    if kind == "doi" { price = 800_000 }
-    if kind == "suite" { price = 2_000_000 }
-    var total = price * nights
+    var total = kind.price * nights
     …
 }`, [['Test', '5 xanh', C.sage], ['BookingScreen', '20 dòng', C.peach], ['RoomKind', '11 dòng', C.sage, 1], ['Quote', null], ['BookingAPI', null]]],
        ['Cách trả tiền cũng đổi sang «enum», trong một lần sửa riêng.', 'BookingScreen.swift', `
-var pay = "the"
+var pay = Payment.card

 func quoteTotal() -> Int {
     …
-    if pay == "the" { total += total * 2 / 100 }
+    if pay == .card { total += total * 2 / 100 }
     return total
 }`, [['Test', '5 xanh', C.sage], ['BookingScreen', '20 dòng', C.peach, 1], ['RoomKind', '11 dòng', C.sage], ['Quote', null], ['BookingAPI', null]]],
        ['Dời ba biến và phép tính sang «Quote». Từ giờ test phần tính tiền không cần màn hình nữa.', 'BookingScreen.swift', `
-var nights = 2
-var kind = RoomKind.single
-var pay = Payment.card
+var quote = Quote()

 func confirm() {
-    let total = quoteTotal()
-    send(total)
+    send(quote.total)
     …
 }
-func quoteTotal() -> Int { … }`, [['Test', '5 xanh', C.sage], ['BookingScreen', '11 dòng', C.sage], ['RoomKind', '11 dòng', C.sage], ['Quote', '12 dòng', C.sage, 1], ['BookingAPI', null]]],
        ['Thay closure tạm bằng một protocol đưa vào qua «init». Quên đưa thì không build được.', 'BookingScreen.swift', `
-var send: (Int) -> Void = { total in
-    print("GỬI https://api.example.com/bookings …")
-}
+private let api: any BookingSending
+init(api: any BookingSending) { self.api = api }

 func confirm() {
-    send(quote.total)
+    api.send(total: quote.total)
     …
 }`, [['Test', '5 xanh', C.sage], ['BookingScreen', '10 dòng', C.sage], ['RoomKind', '11 dòng', C.sage], ['Quote', '12 dòng', C.sage], ['BookingAPI', '8 dòng', C.sage, 1]]]], { at: 1 }) },
    { t: 'Thay cả một phần lớn mà tuần nào cũng phát hành', s: 'Thay phần lớn', g: 'c', src: ['mf-branch', 'mf-strangler', 'chay'], new: { 'branch by abstraction': 'Đặt một lớp trung gian trước phần cũ, để bản cũ và bản mới cùng nằm trong app rồi thay dần.', 'strangler fig': 'Cách thay một hệ thống cũ bằng cách dựng phần mới bên cạnh và chuyển sang từng mẩu.' }, d: [`
Có việc không gói được trong một buổi. Cả app đang gọi bảng giá cũ ở mười hai nơi, còn bảng giá mới cần ba tuần mới xong. Dừng mọi việc để viết lại thì không ai chịu. Theo Martin Fowler, phần lớn những lần thay cả hệ thống một lượt đều đổ vỡ, vì rất khó biết hết bản cũ đang làm gì.

**Branch by abstraction** là cách thay dần. Bạn đặt một protocol trước phần cũ rồi chuyển hết nơi gọi sang protocol đó. Sau đó mới viết bản mới theo cùng protocol. Hai bản cùng nằm trong app, nên tuần nào cũng phát hành được.

Chưa tin bản mới thì cho nó **chạy kèm** mà chưa dùng kết quả:`, swift({ title: 'Bản mới chạy kèm để so', run: 'khách trả 1.600.000đ\nlệch ở 7 đêm: 5.600.000đ\nkhách trả 5.040.000đ' })`
protocol PriceQuoting {
    func total(nights: Int) -> Int
}
struct OldPrices: PriceQuoting {
    func total(nights: Int) -> Int {
        let total = 800_000 * nights
        return nights >= 7 ? total * 90 / 100 : total
    }
}
struct NewPrices: PriceQuoting {
    func total(nights: Int) -> Int {
        800_000 * nights * (nights > 7 ? 90 : 100) / 100
    }
}

/// Khách vẫn nhận giá của bản cũ
struct CheckedPrices: PriceQuoting {
    let old: any PriceQuoting
    let new: any PriceQuoting

    func total(nights: Int) -> Int {
        let known = old.total(nights: nights)
        let fresh = new.total(nights: nights)
        if known != fresh {
            print("lệch ở \(nights) đêm:", vnd(fresh))
        }
        return known
    }
}

let prices: any PriceQuoting = CheckedPrices(
    old: OldPrices(), new: NewPrices()
)
for nights in [2, 7] {
    let total = prices.total(nights: nights)
    print("khách trả", vnd(total))
}`, `
Bản mới sai ở 7 đêm, và bạn biết trước khi có ai bị tính nhầm. Sửa xong, theo dõi một thời gian không thấy lệch nữa thì chuyển hẳn sang bản mới, rồi xoá bản cũ.

<p><strong>Strangler fig</strong> là cùng ý đó ở cỡ cả app. Tên lấy từ loài cây đa bóp cổ, mọc quanh thân một cây khác rồi dần thay chỗ nó. App UIKit cũ thường được thay kiểu này, mỗi đợt chuyển một màn hình sang SwiftUI và ${over('swiftui', 'uikit-4', 'nhúng nó vào phần UIKit còn lại')}.</p>`, `
! «CheckedPrices» viết ra là để xoá. Ghi luôn ngày bỏ nó vào danh sách việc, không thì năm sau nó thành một lớp thừa đúng kiểu ở chương trước.`],
      v: deps('Thay bảng giá trong ba tuần', 'man1=Màn_đặt_phòng . that1=Bảng_giá_cũ / man2=Màn_chi_tiết o=PriceQuoting that2=Bảng_giá_mới', [
        ['**Lúc đầu.** Màn hình nào cũng gọi thẳng bảng giá cũ.', 'man1!that1; man2!that1', { gone: 'o that2', kv: [['Phát hành được', 'có']] }],
        ['**Tuần 1.** Đặt protocol ở giữa, rồi chuyển từng màn hình sang gọi nó. Giá vẫn do bản cũ tính.', 'man1>o; man2>o; that1~o', { gone: 'that2', hot: 'o', kv: [['Phát hành được', 'có']] }],
        ['**Tuần 2.** Viết bản mới theo cùng protocol và cho chạy kèm. Khách chưa thấy gì khác.', 'man1>o; man2>o; that1~o; that2~o', { hot: 'that2', tag: { that1: ['khách trả theo bản này', 'act'], that2: ['chạy kèm để so', 'amber'] }, kv: [['Phát hành được', 'có']] }],
        ['**Tuần 3.** Không còn lệch, nên chuyển sang bản mới. Bản cũ vẫn còn đó, có gì thì chuyển lại ngay.', 'man1>o; man2>o; that1~o; that2~o', { hot: 'that2', dim: 'that1', tag: { that2: ['khách trả theo bản này', 'fin'] }, kv: [['Phát hành được', 'có']] }],
        ['**Dọn dẹp.** Xoá bản cũ. Protocol chỉ còn một kiểu làm theo, test không cần thì xoá nốt cả nó.', 'man1>o; man2>o; that2~o', { gone: 'that1', tag: { that2: ['đang dùng', 'fin'] }, kv: [['Phát hành được', 'có']] }]]) },
    { t: 'Tách tới đâu thì dừng', s: 'Tách tới đâu', g: 't', src: ['mf-prep', 'chay'], d: [`
Bạn lấy tờ giấy của chương 0 ra và trả lời lại ba câu ngày đó:

${grid('Câu hỏi ở chương 0|Lúc ấy|Bây giờ', [
  ['Viết test riêng cho phần tính tiền', 'Chưa được, vì gọi là gửi đơn thật', 'Gọi thẳng «Quote().total»'],
  ['Thêm phòng gia đình', 'Quên một nhánh thì khách trả giá phòng đơn', 'Thêm một «case», compiler bắt điền giá'],
  ['Gõ nhầm «"dôi"» thay cho «"doi"»', 'Khách phát hiện', 'Không build được']], 'Ba câu hỏi ở chương 0, câu trả lời lúc đầu và sau khi tách')}

Màn hình này ngắn nên tách một buổi là xong. Gặp màn hình 600 dòng thì đừng đặt mục tiêu dọn hết. Kent Beck có một câu được nhiều nhóm làm theo, đại ý là **làm cho thay đổi trở nên dễ trước, rồi hãy làm thay đổi dễ đó**.

Tuần này phải thêm phòng gia đình thì tách phần tính tiền, trong một commit riêng, rồi mới thêm phòng. Tháng sau đổi server thì tách phần gọi mạng. Phần không ai đụng tới cứ để nguyên, và nhờ vậy lúc nào bạn cũng có việc giao được cho khách.

# Màn hình sắp bỏ, hoặc chạy đúng và cả năm không ai sửa, thì không cần tách. Ghi lại vài characterization test là đủ yên tâm.`],
      v: lines('Màn hình 610 dòng sau ba tính năng', [
        ['Đây là «BookingScreen» ở chương 2, tuần nào cũng có ba người cùng sửa.', 'BookingScreen 610 coral', [['Việc giao cho khách', 'chưa có']]],
        ['**Thêm phòng gia đình.** Tách phần tính tiền trước, rồi thêm một «case».', 'BookingScreen 520 peach; Quote 75 sage', [['Việc giao cho khách', 'phòng gia đình']]],
        ['**Đổi sang server mới.** Phần gọi mạng ra riêng, nên chỉ viết lại một tệp.', 'BookingScreen 390 peach; Quote 75 sage; BookingAPI 110 lav', [['Việc giao cho khách', 'đặt phòng nhanh hơn']]],
        ['**Nhớ đơn đang điền dở.** Phần lưu tạm có tệp riêng, kèm test.', 'BookingScreen 300 amber; Quote 75 sage; BookingAPI 110 lav; DraftStore 80 stone', [['Việc giao cho khách', 'mở lại app vẫn còn đơn']]],
        ['Màn hình vẫn còn 300 dòng, mà phần còn lại nửa năm nay không ai phải sửa. Dừng ở đây được rồi.', 'BookingScreen 300 sage; Quote 75 sage; BookingAPI 110 lav; DraftStore 80 stone', [['Việc giao cho khách', 'làm tính năng khác']]]]) }
  ],
  quiz: [
    { q: 'Viết test cho hàm cũ, bạn thấy đơn 0 đêm vẫn được gửi với giá 0đ. Nên làm gì với trường hợp này?', a: ['Sửa hàm cho báo lỗi rồi mới viết test', 'Ghi lại đúng như vậy rồi đi hỏi', 'Bỏ qua vì không ai đặt 0 đêm cả'], c: 1, g: 0, at: 3, w: 'Có thể lễ tân đang dùng đơn 0đ để giữ phòng cho khách quen. Hỏi xong mà đúng là bug thì bạn sửa sau, trong một commit riêng, không lẫn với việc tách code.' },
    { q: 'Giữa một hàm 200 dòng có lời gọi «PaymentSDK.charge()» trừ tiền thật. Bạn cần viết bài test đầu tiên. Nên bắt đầu từ đâu?', a: ['Cho lời gọi đó đi qua một closure có sẵn giá trị', 'Tách hàm thành năm kiểu rồi viết test từng kiểu', 'Để test trừ tiền thật rồi hoàn lại sau mỗi lần chạy'], c: 0, g: 1, at: 2, w: 'Tách trước khi có test thì không có gì canh lúc tách. Closure có sẵn giá trị giữ cho app chạy như cũ, còn test thay nó bằng một bản chỉ ghi lại số tiền.' },
    { q: 'Trong cùng một lần sửa, bạn đổi «kind» sang «enum», dời phép tính sang tệp mới và bỏ một câu «if». Ba bài test đỏ. Nên làm gì?', a: ['Sửa ba con số trong test cho khớp', 'In từng biến ra rồi dò từng dòng', 'Lùi lại rồi làm từng ý trong một lần sửa'], c: 2, g: 2, at: 4, w: 'Ba ý nằm chung nên không biết ý nào làm hỏng. Lùi lại mất vài phút, và lần sửa đầu tiên làm test đỏ sẽ chỉ thẳng ra thủ phạm. Còn sửa con số trong test là bỏ mất đúng phần đang canh.' },
    { q: 'Cả nhóm muốn ngừng một tháng để viết lại màn hình từ đầu. Bạn thuyết phục mọi người thay dần bằng cách nào?', g: 2, at: 5, own: 'Viết lại từ đầu thì cả tháng khách không có gì mới, mà bản cũ làm những gì cũng chưa ai liệt kê hết nên dễ sót. Tôi đề nghị đặt một protocol trước phần cần thay, chuyển dần nơi gọi sang đó, rồi cho bản mới chạy kèm để so. Tuần nào app cũng phát hành được, và hỏng thì chuyển lại bản cũ ngay.' },
    { q: 'Ở lần sửa cuối, closure «send» gán được từ ngoài đã nhường cho «api» đưa vào qua «init». Được lợi gì?', old: 'dependency-injection', at: 2, g: 1, a: ['App gửi đơn nhanh hơn một chút', 'Quên đưa vào thì không build được', 'Test không còn cần tới bản giả'], c: 1, w: 'Property có sẵn giá trị rất tiện lúc mở lối, nhưng quên thay trong test thì đơn thật vẫn bay đi. Tham số của «init» thì không quên được.' }
  ]
}
);

Object.assign(EX, {
'bo-bot': [
  ex('Gỡ lớp chuyển tiếp quanh phí gửi xe', [EASY, 0], `
Phí gửi xe đi qua bốn kiểu mới ra tới màn hình. Bạn gỡ những kiểu không làm gì, giữ lại kiểu có việc thật, và in ra **đúng hai số tiền cũ**. Nhớ đọc kỹ thân từng hàm trước khi xoá.`,
    'Có một kiểu trông như chỉ chuyển tiếp, mà thật ra đổi dữ liệu một chút trên đường đi.', `
«ParkingManager» chuyển tiếp y nguyên nên xoá được ngay. «ParkingRepository» trông cũng vậy, nhưng nó đổi mã đơn sang chữ hoa. Bạn phải chuyển việc đó tới nơi khác rồi mới xoá, không thì khách gõ “ha-201” sẽ được gửi xe mà không mất tiền.`,
    swift({ title: 'Đề bài', run: '60.000đ\n60.000đ' })`
struct ParkingService {
    let hours = ["HA-201": 5]
    func hours(for code: String) -> Int { hours[code] ?? 0 }
}
struct ParkingRepository {
    let service = ParkingService()
    func hours(for code: String) -> Int {
        service.hours(for: code.uppercased())
    }
}
struct ParkingUseCase {
    let repository = ParkingRepository()
    func fee(for code: String) -> Int {
        max(0, repository.hours(for: code) - 2) * 20_000
    }
}
struct ParkingManager {
    let useCase = ParkingUseCase()
    func fee(for code: String) -> Int {
        useCase.fee(for: code)
    }
}

let parking = ParkingManager()
print(vnd(parking.fee(for: "HA-201")))
print(vnd(parking.fee(for: "ha-201")))`,
    swift({ title: 'Lời giải', run: '60.000đ\n60.000đ' })`
struct ParkingService {
    let hours = ["HA-201": 5]

    // khách hay gõ mã đơn bằng chữ thường
    func hours(for code: String) -> Int {
        hours[code.uppercased()] ?? 0
    }
}
struct ParkingFee {
    let service = ParkingService()

    // hai giờ đầu không tính tiền
    func fee(for code: String) -> Int {
        max(0, service.hours(for: code) - 2) * 20_000
    }
}

let parking = ParkingFee()
print(vnd(parking.fee(for: "HA-201")))
print(vnd(parking.fee(for: "ha-201")))`),
  ex('Tách một hàm giá đang chiều ba nơi bán phòng', [MID, 1], `
Hợp đồng mới ghi rằng đối tác trả 85% giá gốc, **kể cả ngày lễ**, tức là 680.000đ cho phòng 800.000đ. Thay vì thêm một điều kiện vào hàm chung, bạn đưa phép tính về ba nơi bán, mỗi nơi chỉ giữ phần của mình. Giá của app và của quầy phải y như cũ.`,
    'Thay từng tham số bằng giá trị mà nơi đó vẫn truyền, rồi bỏ những nhánh không chạy. Làm xong cả ba, xem có dòng nào giống hệt nhau không.', `
Gỡ xong mới thấy phần chung thật là bảng giá ngày lễ, thứ mà app và quầy luôn đổi cùng nhau. Đối tác không dùng tới nó nên đứng riêng. Hàm cũ gộp cả ba lại chỉ vì trông giống nhau.`,
    swift({ title: 'Đề bài', run: 'app: 988.000đ\nquầy: 1.040.000đ\nđối tác: 884.000đ' })`
func price(
    _ base: Int, holiday: Bool,
    atDesk: Bool = false, partner: Bool = false
) -> Int {
    var total = base
    if holiday { total = total * 130 / 100 }
    if partner { total = total * 85 / 100 }
    if !atDesk && !partner { total = total * 95 / 100 }
    return total
}

let base = 800_000  // đêm giao thừa
print("app:", vnd(price(base, holiday: true)))
print("quầy:",
      vnd(price(base, holiday: true, atDesk: true)))
print("đối tác:",
      vnd(price(base, holiday: true, partner: true)))`,
    swift({ title: 'Lời giải', run: 'app: 988.000đ\nquầy: 1.040.000đ\nđối tác: 680.000đ' })`
// phần thật sự chung của app và quầy
func listPrice(_ base: Int, holiday: Bool) -> Int {
    holiday ? base * 130 / 100 : base
}

struct AppSales {
    func price(_ base: Int, holiday: Bool) -> Int {
        listPrice(base, holiday: holiday) * 95 / 100
    }
}
struct FrontDesk {
    func price(_ base: Int, holiday: Bool) -> Int {
        listPrice(base, holiday: holiday)
    }
}
struct PartnerSales {
    func price(_ base: Int) -> Int { base * 85 / 100 }
}

let base = 800_000  // đêm giao thừa
print("app:", vnd(AppSales().price(base, holiday: true)))
print("quầy:", vnd(FrontDesk().price(base, holiday: true)))
print("đối tác:", vnd(PartnerSales().price(base)))`),
  ex('Bỏ một lớp mà nơi gọi cũ vẫn build được', [HARD, 2], `
«BookingManager» vừa bị xoá, và nhóm khác còn hai mươi nơi gọi nó mà bạn **không được sửa**. Viết phần tạm giữ để code cũ build được, chạy ra đúng như trước, và có cảnh báo chỉ sang tên mới. Hàm cũ trả về «Bool», còn hàm mới thì ném lỗi.`,
    'Một «typealias» giữ được tên kiểu cũ. Tên hàm cũ thì viết trong «extension» của kiểu mới.', `
Cả lớp cũ rút lại còn một dòng «typealias» và một hàm, đều có cảnh báo. Nơi gọi cũ vẫn nhận «Bool» nên không phải sửa vội. Người làm thư viện hay dùng đúng cách này để đổi tên mà app của người khác không vỡ.`,
    swift({ title: 'Đề bài', bad: `cannot find 'BookingManager' in scope` })`
struct NotFound: Error {}
struct BookingService {
    let codes = ["HA-201"]
    func cancel(_ code: String) throws {
        guard codes.contains(code) else { throw NotFound() }
        print("đã huỷ", code)
    }
}

// Viết phần tạm giữ ở đây

// Nơi gọi cũ, không được sửa
let manager = BookingManager()
print(manager.cancelBooking(id: "HA-201"))
print(manager.cancelBooking(id: "HA-999"))`,
    swift({ title: 'Lời giải', run: 'đã huỷ HA-201\ntrue\nfalse' })`
struct NotFound: Error {}
struct BookingService {
    let codes = ["HA-201"]
    func cancel(_ code: String) throws {
        guard codes.contains(code) else { throw NotFound() }
        print("đã huỷ", code)
    }
}

@available(*, deprecated, renamed: "BookingService")
typealias BookingManager = BookingService

extension BookingService {
    @available(*, deprecated,
        message: "Dùng cancel(_:) và bắt lỗi")
    func cancelBooking(id: String) -> Bool {
        do {
            try cancel(id)
            return true
        } catch {
            return false
        }
    }
}

// Nơi gọi cũ, không được sửa
let manager = BookingManager()
print(manager.cancelBooking(id: "HA-201"))
print(manager.cancelBooking(id: "HA-999"))`)
],
'sua-dan': [
  ex('Viết test cho màn hình không đổi được init', [MID, 1], `
«CheckoutController» do Xcode tạo ra từ một tệp giao diện cũ (storyboard), nên bạn **không thêm được tham số** vào «init». Hàm «pay» gọi thẳng SDK trừ tiền thật, và chạy thử là chương trình dừng. Mở một lối nhỏ để thử được cả hai câu trả lời của ngân hàng.`,
    'Đưa dòng gọi SDK vào một hàm riêng, rồi cho một class con ghi đè đúng hàm đó.', `
Lần sửa trong app chỉ là cắt một dòng ra thành hàm, nên gần như không thể sai. Class con nằm trong thư mục «Tests», app không hề biết tới nó. Sau này dọn tiếp được thì thay lối này bằng một protocol.`,
    swift({ title: 'Đề bài', crash: 1 })`
enum VendorSDK {  // của hãng, không sửa được
    static func charge(_ amount: Int) -> Bool {
        fatalError("đang trừ tiền thật")
    }
}

class CheckoutController {
    func pay(_ amount: Int) -> String {
        let ok = VendorSDK.charge(amount)
        return ok ? "đã trả \(vnd(amount))" : "thẻ bị từ chối"
    }
}

// Phần thử, không được trừ tiền thật
let screen = CheckoutController()
print(screen.pay(1_600_000))`,
    swift({ title: 'Lời giải', run: 'đã trả 1.600.000đ\nthẻ bị từ chối' })`
enum VendorSDK {  // của hãng, không sửa được
    static func charge(_ amount: Int) -> Bool {
        fatalError("đang trừ tiền thật")
    }
}

class CheckoutController {
    init() {}

    func pay(_ amount: Int) -> String {
        let ok = charge(amount)
        return ok ? "đã trả \(vnd(amount))" : "thẻ bị từ chối"
    }
    func charge(_ amount: Int) -> Bool {  // lối cho test
        VendorSDK.charge(amount)
    }
}

// Chỉ nằm trong thư mục Tests
final class TestCheckout: CheckoutController {
    var accepts = true
    override func charge(_ amount: Int) -> Bool { accepts }
}

let screen = TestCheckout()
print(screen.pay(1_600_000))
screen.accepts = false
print(screen.pay(1_600_000))`),
  ex('Ghi lại một hàm mà không ai nhớ vì sao viết thế', [EASY, 0], `
Hàm này cắt tên khách để in lên thẻ từ, viết từ mấy năm trước. Bạn **không sửa hàm**, chỉ điền vào bài test những gì nó đang trả về. Chạy cho đỏ rồi chép kết quả thật vào.`,
    'Thông báo lỗi của từng trường hợp có dòng cho biết giá trị thật. Trường hợp cuối có hai dấu cách ở giữa.', `
Trường hợp cuối giữ nguyên hai dấu cách, trong khi tên bốn chữ thì không. Có thể là bug, có thể máy in thẻ cần đúng như vậy. Bài test giữ lại sự thật này, để người sửa sau biết mình đang đổi điều gì.`,
    swift({ title: 'Đề bài', run: /✘ Test "In tên lên thẻ"/, want: '✘ Test "In tên lên thẻ" recorded an issue with 2 arguments name → "Lan", card → "?": Expectation failed: cardName(name) == card', now: 'Cả bốn trường hợp đều đỏ' })`
import Testing

func cardName(_ name: String) -> String {
    let parts = name.split(separator: " ")
    guard let last = parts.last else { return "KHACH" }
    if parts.count > 3 {
        return "\(parts[0].prefix(1)). \(last)".uppercased()
    }
    return name.uppercased()
}

@Test("In tên lên thẻ", arguments: [
    ("Lan", "?"),
    ("Nguyen Thi Thu Ha", "?"),
    ("", "?"),
    ("Le  Minh", "?")
])
func keepsCardName(name: String, card: String) {
    #expect(cardName(name) == card)
}`,
    swift({ title: 'Lời giải', run: '✔ Test "In tên lên thẻ" with 4 test cases passed.\n✔ Test run with 1 test in 0 suites passed.', want: 'Bốn trường hợp đều xanh, và hàm không đổi một chữ' })`
import Testing

func cardName(_ name: String) -> String {
    let parts = name.split(separator: " ")
    guard let last = parts.last else { return "KHACH" }
    if parts.count > 3 {
        return "\(parts[0].prefix(1)). \(last)".uppercased()
    }
    return name.uppercased()
}

@Test("In tên lên thẻ", arguments: [
    ("Lan", "LAN"),
    ("Nguyen Thi Thu Ha", "N. HA"),
    ("", "KHACH"),
    ("Le  Minh", "LE  MINH")  // cần hỏi máy in thẻ
])
func keepsCardName(name: String, card: String) {
    #expect(cardName(name) == card)
}`),
  ex('Chỉ dùng bảng giá mới khi đã khớp đủ nhiều', [HARD, 2], `
Bản đề bài bật ngay bảng giá mới nên khách ở 7 đêm trả thừa. Viết lại «SafeSwitch» để khách nhận giá cũ cho tới khi hai bản khớp nhau **3 lần liên tiếp**, sau đó mới chuyển sang bản mới. Lệch một lần thì đếm lại từ đầu.`,
    'Giữ một biến đếm. Lần nào cũng tính cả hai bản, tới khi đủ 3 thì thôi hỏi bản cũ.', `
Ba lần khớp chưa chứng minh được gì nếu cả ba đều là đơn 2 đêm. Đếm số lần khớp chỉ cho biết đơn thật của khách đang ổn. Mốc 7 đêm vẫn phải có characterization test canh riêng, hai cách bù cho nhau.`,
    swift({ title: 'Đề bài', run: '2 đêm: 1.600.000đ, bản mới\n7 đêm: 5.600.000đ, bản mới\n3 đêm: 2.400.000đ, bản mới\n4 đêm: 3.200.000đ, bản mới\n5 đêm: 4.000.000đ, bản mới\n6 đêm: 4.800.000đ, bản mới' })`
func oldPrice(_ nights: Int) -> Int {
    let total = 800_000 * nights
    return nights >= 7 ? total * 90 / 100 : total
}
func newPrice(_ nights: Int) -> Int {
    800_000 * nights * (nights > 7 ? 90 : 100) / 100
}

struct SafeSwitch {
    private(set) var source = "bản mới"

    mutating func total(_ nights: Int) -> Int {
        newPrice(nights)
    }
}

var prices = SafeSwitch()
for nights in [2, 7, 3, 4, 5, 6] {
    let total = prices.total(nights)
    print("\(nights) đêm: \(vnd(total)), \(prices.source)")
}`,
    swift({ title: 'Lời giải', run: '2 đêm: 1.600.000đ, bản cũ\n7 đêm: 5.040.000đ, bản cũ\n3 đêm: 2.400.000đ, bản cũ\n4 đêm: 3.200.000đ, bản cũ\n5 đêm: 4.000.000đ, bản cũ\n6 đêm: 4.800.000đ, bản mới' })`
func oldPrice(_ nights: Int) -> Int {
    let total = 800_000 * nights
    return nights >= 7 ? total * 90 / 100 : total
}
func newPrice(_ nights: Int) -> Int {
    800_000 * nights * (nights > 7 ? 90 : 100) / 100
}

struct SafeSwitch {
    private(set) var source = "bản cũ"
    private var matches = 0
    private let needed = 3

    mutating func total(_ nights: Int) -> Int {
        let fresh = newPrice(nights)
        if matches >= needed {
            source = "bản mới"
            return fresh
        }
        let known = oldPrice(nights)
        matches = known == fresh ? matches + 1 : 0
        return known
    }
}

var prices = SafeSwitch()
for nights in [2, 7, 3, 4, 5, 6] {
    let total = prices.total(nights)
    print("\(nights) đêm: \(vnd(total)), \(prices.source)")
}`)
]
});
