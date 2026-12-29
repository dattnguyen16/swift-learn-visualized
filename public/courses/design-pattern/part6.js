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

Trường hợp cuối có tên là **speculative generality**, tức là code viết sẵn phòng khi cần. Nó còn hiện ra ở những tham số mà nơi nào cũng để giá trị mặc định, những hàm không ai gọi, hay class cha chỉ có một class con.

Có hai loại protocol chỉ có một kiểu làm theo mà bạn **vẫn giữ**. Một loại đảo chiều phụ thuộc giữa hai tầng, như «BookingStore» ở chương 28. Loại kia là protocol của delegate, vì nhờ nó mà hai bên không phải biết nhau.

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
    { t: 'Thay cả một phần lớn mà tuần nào cũng phát hành', s: 'Thay phần lớn', g: 'c', src: ['mf-branch', 'mf-strangler', 'gh-scientist', 'chay'], new: { 'branch by abstraction': 'Đặt một lớp trung gian trước phần cũ, để bản cũ và bản mới cùng nằm trong app rồi thay dần.', 'strangler fig': 'Cách thay một hệ thống cũ bằng cách dựng phần mới bên cạnh và chuyển sang từng mẩu.' }, d: [`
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
Bản mới sai ở 7 đêm, và bạn biết trước khi có ai bị tính nhầm. Sửa xong, theo dõi một thời gian không thấy lệch nữa thì chuyển hẳn sang bản mới, rồi xoá bản cũ. App thật gửi lần lệch về server, vì bạn không đọc được «print» trên máy khách.

! Chỉ cho chạy kèm phần tính toán hoặc phần chỉ đọc. Hai bản cùng gửi đơn hay cùng trừ tiền thì khách có hai đơn thật.

<p>Chuyển sang rồi vẫn có lúc phải lùi. Muốn lùi ngay thì app phải đọc ${over('system-design', 'phat-hanh-3', 'một công tắc trên server')}, không thì bạn lại đợi Apple duyệt bản mới.</p>

<p><strong>Strangler fig</strong> cũng làm như vậy, nhưng cho cả app chứ không chỉ một phần. Tên lấy từ loài cây đa bóp cổ, mọc quanh thân một cây khác rồi dần thay chỗ nó. App UIKit cũ thường được thay kiểu này, mỗi đợt chuyển một màn hình sang SwiftUI và ${over('swiftui', 'uikit-4', 'nhúng nó vào phần UIKit còn lại')}.</p>`, `
! «CheckedPrices» viết ra là để xoá. Ghi luôn ngày bỏ nó vào danh sách việc, không thì năm sau nó thành một lớp thừa đúng kiểu ở chương trước.`],
      v: deps('Thay bảng giá trong ba tuần', 'man1=Màn_đặt_phòng . that1=Bảng_giá_cũ / man2=Màn_chi_tiết o=PriceQuoting that2=Bảng_giá_mới', [
        ['**Lúc đầu.** Màn hình nào cũng gọi thẳng bảng giá cũ.', 'man1!that1; man2!that1', { gone: 'o that2', kv: [['Phát hành được', 'có']] }],
        ['**Tuần 1.** Đặt protocol ở giữa, rồi chuyển từng màn hình sang gọi nó. Giá vẫn do bản cũ tính.', 'man1>o; man2>o; that1~o', { gone: 'that2', hot: 'o', kv: [['Phát hành được', 'có']] }],
        ['**Tuần 2.** Viết bản mới theo cùng protocol và cho chạy kèm. Khách chưa thấy gì khác.', 'man1>o; man2>o; that1~o; that2~o', { hot: 'that2', tag: { that1: ['khách trả theo bản này', 'act'], that2: ['chạy kèm để so', 'amber'] }, kv: [['Phát hành được', 'có']] }],
        ['**Tuần 3.** Không còn lệch, nên bật công tắc cho khách dùng bản mới. Bản cũ vẫn nằm trong app, có gì thì gạt công tắc về.', 'man1>o; man2>o; that1~o; that2~o', { hot: 'that2', dim: 'that1', tag: { that2: ['khách trả theo bản này', 'fin'] }, kv: [['Phát hành được', 'có']] }],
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
    { q: 'Viết test cho hàm cũ, bạn thấy đơn 0 đêm vẫn được gửi với giá 0đ. Nên làm gì với trường hợp này?', a: ['Sửa hàm cho báo lỗi rồi mới viết test', 'Ghi lại đúng như vậy rồi đi hỏi', 'Bỏ qua vì hiếm ai đặt 0 đêm'], c: 1, g: 0, at: 3, w: 'Có thể lễ tân đang dùng đơn 0đ để giữ phòng cho khách quen. Hỏi xong mà đúng là bug thì bạn sửa sau, trong một commit riêng, không lẫn với việc tách code.' },
    { q: 'Giữa một hàm 200 dòng có lời gọi «PaymentSDK.charge()» trừ tiền thật. Bạn cần viết bài test đầu tiên. Nên bắt đầu từ đâu?', a: ['Cho lời gọi đó đi qua một closure có sẵn giá trị', 'Tách hàm thành năm kiểu rồi viết test từng kiểu', 'Để test trừ tiền thật rồi hoàn lại sau mỗi lần chạy'], c: 0, g: 1, at: 2, w: 'Tách trước khi có test thì không có gì canh lúc tách. Closure có sẵn giá trị giữ cho app chạy như cũ, còn test thay nó bằng một bản chỉ ghi lại số tiền.' },
    { q: 'Trong cùng một lần sửa, bạn đổi «kind» sang «enum», dời phép tính sang tệp mới và bỏ một câu «if». Ba bài test đỏ. Nên làm gì?', a: ['Sửa ba con số trong test cho khớp', 'In từng biến ra rồi dò từng dòng', 'Lùi lại rồi làm từng ý trong một lần sửa'], c: 2, g: 2, at: 4, w: 'Ba ý nằm chung nên không biết ý nào làm hỏng. Lùi lại mất vài phút, và lần sửa đầu tiên làm test đỏ sẽ chỉ thẳng ra thủ phạm. Còn sửa con số trong test là bỏ mất đúng phần đang canh.' },
    { q: 'Cả nhóm muốn ngừng một tháng để viết lại màn hình từ đầu. Bạn thuyết phục mọi người thay dần bằng cách nào?', g: 2, at: 5, own: 'Viết lại từ đầu thì cả tháng khách không có gì mới, mà bản cũ làm những gì cũng chưa ai liệt kê hết nên dễ sót. Tôi đề nghị đặt một protocol trước phần cần thay, chuyển dần nơi gọi sang đó, rồi cho bản mới chạy kèm để so. Tuần nào app cũng phát hành được. Bản nào được dùng thì để một công tắc trên server quyết định, nên hỏng là lùi lại được ngay.' },
    { q: 'Ở lần sửa cuối, closure «send» gán được từ ngoài đã nhường cho «api» đưa vào qua «init». Được lợi gì?', old: 'dependency-injection', at: 2, g: 1, a: ['App gửi đơn nhanh hơn một chút', 'Quên đưa vào thì build đỏ ngay', 'Test gọi được thẳng server thật'], c: 1, w: 'Property có sẵn giá trị rất tiện lúc mở lối, nhưng quên thay trong test thì đơn thật vẫn bay đi. Tham số của «init» thì không quên được.' }
  ]
},
{
  id: 'phong-van', name: 'Chọn pattern và trả lời phỏng vấn', sum: 'Nghe một rắc rối rồi nói được vấn đề, cách giải, cái giá, và lúc nào chưa cần pattern.',
  goals: ['Nghe một rắc rối thì chọn được pattern hợp với nó, hoặc nói được vì sao chưa cần', 'Phân biệt được những cặp pattern hay bị nhầm với nhau', 'Trả lời một câu hỏi về pattern bằng ví dụ từ chính app của mình'],
  mine: 'Mở lại câu bạn ghi ở chương 1 về đoạn code từng khiến nhóm tranh cãi. Viết thêm ba câu nữa, nói cách nhóm đã chọn, cái giá phải trả, và lúc nào cách đó không hợp. Đọc to cả bốn câu rồi ghi âm nghe lại, đó là câu chuyện bạn mang đi phỏng vấn.',
  steps: [
    { t: 'Thuộc định nghĩa mà vẫn tắc ở câu hỏi thứ hai', s: 'Tắc ở câu thứ hai', g: 'v', src: ['hws-note', 'viblo'], d: [`
Người phỏng vấn hỏi singleton là gì. Bạn đáp ngay rằng đó là một class chỉ có một object, kèm luôn dòng «static let shared». Đúng cả. Câu tiếp theo là “thế lúc nào bạn **không** dùng nó”, và tới đây thì nhiều người im lặng.

Bộ hơn 150 câu hỏi của Hacking with Swift có ghi lời khuyên ngay dưới từng câu. Người phỏng vấn giỏi muốn gợi ra một cuộc trò chuyện, nên họ chờ lý do và ví dụ. Trả lời xong định nghĩa rồi dừng thì cuộc trò chuyện cũng dừng theo.

Một câu trả lời đủ ý có bốn phần, mỗi phần chỉ cần một câu:

- **Vấn đề** khiến bạn cần tới nó, kể bằng một tình huống thật.
- **Cách làm** gồm những phần nào.
- **Cái giá** phải trả khi dùng.
- **Lúc không dùng**, và khi đó bạn làm gì thay.

Chương nào trong khoá cũng đi đúng thứ tự này, nên bạn đã có sẵn nguyên liệu. Việc còn lại là nói nó thành lời.

~ Hai người cùng đi xin việc lễ tân và được hỏi thế nào là chăm sóc khách tốt. Một người đọc lại sổ tay. Người kia kể đêm có khách tới lúc 2 giờ sáng mà phòng chưa dọn, rồi nói mình đã xoay xở ra sao.`],
      v: mix_('Người nghe sẽ hỏi tiếp câu gì?', [['Câu hỏi', ['Singleton', 'Delegate', 'MVVM'], 0], ['Bạn đã nói', ['vấn đề', 'cách làm', 'cái giá', 'lúc không dùng'], [1]]], (q, got) => {
        const A = [['Cả app phải dùng chung một phiên đăng nhập.', 'Một static let, còn init thì để private.', 'Test này để lại dấu vết cho test kia.', 'Chỉ ngại truyền object vào init thì không dùng.'], ['Lịch chọn ngày phải báo lại mà không biết ai đang mở nó.', 'Lịch giữ một biến weak, kiểu là protocol.', 'Quên weak thì hai bên giữ nhau mãi.', 'Chỉ báo một lần rồi thôi thì dùng closure.'], ['Luật đặt phòng nằm trong view nên không test được.', 'View model giữ trạng thái, view chỉ hiện ra.', 'Thêm một kiểu cho mỗi màn hình.', 'Màn hình chỉ có chữ thì viết thẳng.']][q];
        const ask = ['“Không có nó thì hỏng gì?”', '“Nó gồm những phần nào?”', '“Dùng nó thì phiền ở điểm nào?”', '“Thế lúc nào bạn không dùng?”'], miss = [0, 1, 2, 3].find(i => !got.includes(i)), few = ['', 'một', 'hai', 'ba', 'cả bốn'][4 - got.length];
        return { defs: ['Vấn đề', 'Cách làm', 'Cái giá', 'Lúc không dùng'].map((n, i) => [n, got.includes(i) ? 'đã nói' : null, C.sage, i === miss]), rods: [], n: miss === undefined ? 'Đủ bốn phần. Thêm một ví dụ từ chính app của bạn nữa là người nghe nhớ.' : `Còn thiếu ${few} phần, nên câu tiếp theo dễ là ${ask[miss]}`, o: got.map(i => A[i]).join('\n') || '(im lặng)' };
      }, { lines: 4, hint: 'Bật từng phần để ghép thành câu trả lời, bệ sáng lên là phần sẽ bị hỏi tiếp.' }) },
    { t: 'Đi từ dấu hiệu trong code tới pattern', s: 'Dấu hiệu tới pattern', g: 'm', src: ['smell', 'rg-nhom'], d: [`
Đề bài ít khi nói tên pattern. Bạn nghe kể một rắc rối, và phải nhận ra nó thuộc dạng nào. Bảng này gom lại những dấu hiệu đã gặp trong khoá:

${grid('Nghe thấy|Nghĩ tới|Hỏi lại trước khi chọn', [
  ['Thêm một loại phòng là phải sửa «switch» ở nhiều nơi', `${to('solid-soi-4', '«enum» hoặc protocol')}, rồi mới tới Factory`, 'Nhóm khác có cần tự thêm loại mới không?'],
  ['Có nhiều cách tính, và khách được chọn', `${to('strategy-2', 'Strategy')}`, 'Các cách có cùng đầu vào và đầu ra không?'],
  ['Bấm hai lần ra hai đơn, trạng thái chồng chéo', `${to('state-2', '«enum» trạng thái')} hoặc State`, 'Từ trạng thái nào được sang trạng thái nào?'],
  ['SDK đổi hàm, app hỏng theo', `${to('adapter-2', 'Adapter')}`, 'Mấy nơi đang gọi thẳng SDK?'],
  ['Muốn ghi log hay nhớ kết quả mà không sửa lớp cũ', `${to('decorator-2', 'Decorator')}`, 'Lớp nào phải chạy trước?'],
  ['Nhiều màn hình cùng cần biết khi đơn đổi', `${to('observer-3', 'Observer')}`, 'Cần giá trị mới nhất, hay cần biết từng lần đổi?'],
  ['Mở từ link thì ra sai màn hình', `${to('coordinator-2', 'Coordinator')}`, 'Màn này đang mở thẳng màn kia phải không?'],
  ['Không viết được test vì gọi mạng thật', `${to('dependency-injection-2', 'Dependency injection')}`, 'Có bao nhiêu lời gọi ra ngoài?']], 'Tám rắc rối hay gặp, pattern nên nghĩ tới và câu nên hỏi lại')}

Cột cuối đáng nhớ nhất. Hỏi xong, có khi bạn thấy chưa cần pattern nào, và nói ra được điều đó cũng là một câu trả lời tốt.

! Đừng mở lời bằng tên pattern. Nói “giá đang có bốn cách tính, mỗi lần thêm lại phải mở hàm cũ ra sửa” trước, rồi hãy nói “nên tôi dùng Strategy”. Người nghe cần thấy bạn chọn vì vấn đề.`],
      v: ['decide', { title: 'Rắc rối này cần gì?', nodes: {
        start: { q: 'Rắc rối này đã gặp thật, hoặc chắc chắn sắp gặp, chưa?', y: 'ngoai', n: 'thang' },
        thang: { r: 'Viết thẳng', d: 'Chưa gặp thì chưa biết phần nào sẽ đổi. Nói rõ dấu hiệu nào xuất hiện thì bạn sẽ tách.' },
        ngoai: { q: 'Phần hay đổi có nằm ngoài tầm tay, như SDK hay server, không?', y: 'adapter', n: 'quanh' },
        adapter: { r: 'Adapter, hoặc Repository', d: 'SDK thì bọc bằng Adapter. Dữ liệu từ server thì đổi sang kiểu của app trong Repository.' },
        quanh: { q: 'Bạn muốn làm thêm việc quanh một lời gọi đang chạy đúng?', y: 'decorator', n: 'bao' },
        decorator: { r: 'Decorator', d: 'Thêm log, cache hay thử lại bằng một lớp bọc cùng protocol, lớp cũ không phải sửa.' },
        bao: { q: 'Một nơi đổi thì nhiều nơi khác phải biết theo?', y: 'observer', n: 'doi' },
        observer: { r: 'Observer', d: 'Trong app SwiftUI thì thường chỉ cần «@Observable». Cần biết từng lần đổi thì dùng «AsyncStream».' },
        doi: { q: 'Cách làm tự đổi theo việc vừa xảy ra, không do ai chọn?', y: 'state', n: 'strategy' },
        state: { r: 'State', d: 'Bắt đầu bằng một «enum» và một hàm chuyển trạng thái. Đủ dùng cho phần lớn màn hình.' },
        strategy: { r: 'Strategy', d: 'Nơi gọi chọn cách làm rồi đưa vào. Mỗi cách chỉ là một phép tính thì đưa một closure là xong.' } } }] },
    { t: 'Phân biệt những cặp pattern hay bị nhầm', s: 'Cặp hay nhầm', g: 'c', src: ['rg-strategy', 'rg-state', 'rg-adapter', 'rg-facade', 'rg-decorator', 'rg-proxy'], d: [`
Nhiều pattern vẽ ra gần như cùng một sơ đồ. Chúng khác nhau ở **lý do** bạn viết ra, nên nhìn code chưa đủ, phải hỏi thêm một câu:

${grid('Cặp|Giống ở|Câu hỏi để tách ra', [
  [`${to('state-4', 'Strategy và State')}`, 'Một biến kiểu protocol, thay được lúc đang chạy', 'Ai thay nó? Bên ngoài chọn thì là Strategy, tự chuyển thì là State'],
  [`${to('facade-4', 'Adapter và Facade')}`, 'Đứng trước code của người khác', 'Đổi cho khớp với protocol của app, hay gom nhiều bước cho dễ gọi?'],
  [`${to('proxy-5', 'Decorator và Proxy')}`, 'Cùng protocol với object bên trong', 'Làm thêm việc, hay quyết định có cho gọi không và khi nào mới tạo?'],
  [`${to('delegate-5', 'Delegate và Observer')}`, 'Báo tin mà không cần biết rõ bên nhận', 'Báo cho một nơi hay nhiều nơi?'],
  [`${to('builder-6', 'Factory và Builder')}`, 'Đưa việc tạo object ra riêng', 'Khó ở việc chọn kiểu nào, hay ở việc điền nhiều phần?'],
  [`${to('mvvm-4', 'MVP và MVVM')}`, 'Rút phần xử lý ra khỏi màn hình', 'Nó ra lệnh cho view, hay chỉ đổi trạng thái để view tự đọc?']], 'Sáu cặp pattern hay nhầm, điểm giống và câu hỏi để phân biệt')}

~ Ở sảnh có hai người cùng mặc đồng phục. Người gác cửa quyết định bạn có được vào không, giống Proxy. Người xách hành lý thì làm thêm việc cho bạn sau khi bạn đã vào, giống Decorator.

! Gọi nhầm tên không đáng ngại bằng việc không giải thích được. Bạn cứ nói “lớp này nhớ lại kết quả để khỏi gọi mạng lần nữa”, người nghe hiểu ngay, còn tên thì có thể sửa sau.`],
      v: ['sorter', { title: 'Câu trả lời này đúng chưa?', ask: 'Bạn nghe một người trả lời như trên. Đúng hay nhầm?', yes: 'Đúng', no: 'Nhầm', items: [
        { txt: '“Strategy với State cùng là một biến kiểu protocol. Strategy thì bên ngoài chọn, còn State thì tự chuyển sang trạng thái sau.”', yes: true, why: 'Sơ đồ giống nhau, khác ở ai là người thay.' },
        { txt: '“Facade và Adapter đều là lớp bọc, nên gọi tên nào cũng được.”', yes: false, why: 'Adapter làm cho một kiểu khớp với protocol app đang cần. Facade thì gom nhiều kiểu lại sau một lời gọi, và không có protocol nào phải khớp.' },
        { txt: '“Dependency injection nghĩa là dùng một thư viện container.”', yes: false, why: 'Đưa object vào qua tham số của «init» đã là dependency injection rồi. Container chỉ làm hộ phần ghép khi app có rất nhiều object.' },
        { txt: '“Delegate báo cho một nơi. Nhiều nơi cùng cần thì tôi dùng Observer.”', yes: true, why: 'Biến «delegate» chỉ giữ được một object, gán lần hai là mất lần đầu.' },
        { txt: '“MVVM hơn MVP vì view model test được, còn presenter thì không.”', yes: false, why: 'Cả hai đều test được mà không cần dựng màn hình. Presenter gọi hàm của view qua một protocol, còn view model không biết view nào đang đọc nó.' },
        { txt: '“Tôi dùng Builder vì phiếu đặt có mười phần, trong đó sáu phần có thể bỏ trống.”', yes: true, why: 'Khó ở việc điền nhiều phần. Trong Swift thì tham số có giá trị mặc định thường đã đủ, và nói thêm được ý này thì càng tốt.' }] }] },
    { t: 'Nhận đề thiết kế thì hỏi lại rồi mới vẽ', s: 'Hỏi rồi mới vẽ', g: 'm', src: ['mob-design', 'chay'], d: [`
“Thiết kế phần tải ảnh cho danh sách phòng.” Đề chỉ có vậy. Lao vào vẽ năm tầng ngay thì dễ giải nhầm bài. Hãy dành vài phút đầu để hỏi, và nói rõ bạn đang giả định những gì:

- Danh sách dài cỡ nào, ảnh nặng bao nhiêu?
- Mất mạng thì có cần hiện ảnh đã xem không?
- Khách cuộn qua rồi thì có huỷ việc tải không?

Có câu trả lời rồi thì viết **nơi gọi** trước, tiếp theo là protocol, rồi tới bản nhỏ nhất chạy được. Danh sách cuộn lên cuộn xuống thì cần nhớ ảnh đã tải, nên bạn thêm một lớp bọc:`, swift({ title: 'Mỗi địa chỉ chỉ tải một lần', run: 'tải 201.jpg\nảnh 201.jpg | ảnh 201.jpg\ntải 301.jpg\nảnh 301.jpg' })`
protocol PhotoLoading: Sendable {
    func photo(_ url: String) async throws -> String
}

struct NetworkPhotos: PhotoLoading {
    func photo(_ url: String) async throws -> String {
        print("tải", url)
        return "ảnh \(url)"
    }
}

actor CachedPhotos: PhotoLoading {
    let inner: any PhotoLoading
    var tasks: [String: Task<String, any Error>] = [:]

    init(_ inner: any PhotoLoading) {
        self.inner = inner
    }

    func photo(_ url: String) async throws -> String {
        let task = tasks[url] ?? Task { [inner] in
            try await inner.photo(url)
        }
        tasks[url] = task
        do {
            return try await task.value
        } catch {
            tasks[url] = nil  // lần sau tải lại
            throw error
        }
    }
}

let photos = CachedPhotos(NetworkPhotos())
async let first = photos.photo("201.jpg")
async let again = photos.photo("201.jpg")
print(try await first, "|", try await again)
print(try await photos.photo("301.jpg"))`, `
Hai ô cùng xin một ảnh mà chỉ có một lần tải, vì lớp bọc giữ lại **việc đang chạy** chứ không chỉ giữ ảnh đã xong.

Vừa viết vừa nói ra điều còn thiếu. Bản này chưa giới hạn bộ nhớ, và chưa huỷ khi khách cuộn qua. Nói xong, bạn hỏi người nghe muốn đi sâu vào phần nào, vì họ quan tâm cách bạn nghĩ hơn là một bản hoàn hảo.

! Đừng viết sẵn protocol cho mọi lớp chỉ để tỏ ra bài bản. Mỗi lần thêm một lớp, hãy nói được nó trả lời câu hỏi nào ở đầu buổi.`],
      v: deps('Bốn mươi lăm phút cho một đề thiết kế', 'man=Danh_sách_phòng o=PhotoLoading / boc=CachedPhotos that=NetworkPhotos', [
        ['**Hỏi lại đề.** Danh sách có vài trăm phòng, khách hay cuộn lên cuộn xuống. Chưa vẽ gì cả.', '', { gone: 'o boc that', kv: [['Phút thứ', '0 tới 5'], ['Đang nói về', 'yêu cầu']] }],
        ['**Nơi gọi trước.** Màn hình đưa địa chỉ vào và nhận ảnh về, không biết ảnh tới từ đâu.', 'man>o', { hot: 'o', gone: 'boc that', kv: [['Phút thứ', '5 tới 10'], ['Đang nói về', 'các khối lớn']] }],
        ['**Bản nhỏ nhất chạy được.** Tải thẳng từ mạng, cuộn lại thì tải lại.', 'man>o; that~o', { hot: 'that', gone: 'boc', kv: [['Phút thứ', '10 tới 20'], ['Đang nói về', 'bản đơn giản']] }],
        ['**Thêm theo câu trả lời lúc đầu.** Khách hay cuộn lên cuộn xuống, nên có thêm một lớp nhớ ảnh theo cùng protocol.', 'man>o; boc~o; boc>that', { hot: 'boc', tag: { boc: ['khỏi tải lại', 'fin'] }, kv: [['Phút thứ', '20 tới 35'], ['Đang nói về', 'phần khó']] }],
        ['**Nói phần còn thiếu.** Bộ nhớ chưa có giới hạn. Bạn nêu ra trước, kèm cách sẽ làm.', 'man>o; boc~o; boc>that', { hot: 'boc', tag: { boc: ['đầy thì sao?', 'amber'] }, kv: [['Phút thứ', '35 tới 45'], ['Đang nói về', 'cái giá']] }]]) },
    { t: 'Để compiler chặn việc đưa nhầm mã phòng', s: 'Phantom type', g: 'm', src: ['hws-phantom', 'sundell', 'chay'], new: { generic: 'Kiểu hoặc hàm nhận thêm một kiểu làm tham số, như «Array<Int>».', 'phantom type': 'Kiểu generic có tham số chỉ để compiler phân biệt, bên trong không giữ giá trị nào thuộc kiểu đó.' }, d: [`
Phantom type nằm trong nhóm câu khó của bộ câu hỏi trên, nhưng vấn đề nó giải thì ngày nào bạn cũng gặp. Mã phòng, mã đơn và mã khách đều là «String», nên đưa nhầm mà app vẫn build:`, swift({ title: 'Đưa mã phòng vào hàm huỷ đơn', run: 'huỷ đơn 201' })`
func cancel(booking code: String) {
    print("huỷ đơn", code)
}

let room = "201", booking = "HA-201"
cancel(booking: room)  // lẽ ra là booking`, `
Bạn cho mỗi loại mã một kiểu riêng, bằng cách thêm một tham số generic mà bên trong không dùng tới:`, swift({ title: 'Đưa nhầm thì không build được', bad: "cannot convert value of type 'ID<Room>' to expected argument type 'ID<Booking>'" })`
struct Room {}
struct Booking {}

struct ID<Owner>: Hashable {
    let raw: String
}

func cancel(_ id: ID<Booking>) {
    print("huỷ đơn", id.raw)
}

let room = ID<Room>(raw: "201")
let booking = ID<Booking>(raw: "HA-201")
cancel(booking)
cancel(room)`, `
«Owner» không có mặt trong property nào. Lúc chạy, «ID<Room>» và «ID<Booking>» đều chỉ giữ một chuỗi và nặng như nhau. Tham số ấy sinh ra để compiler phân biệt, nên mới có tên **phantom type**, nghĩa là kiểu bóng ma.

«Measurement» của Foundation cũng chặn nhầm loại theo cách gần giống, nên cộng số đo chiều dài với cân nặng thì không build được. Nó có giữ đơn vị đo bên trong, nên chưa phải phantom type.

! Gói mã vào «ID» ngay lúc đọc dữ liệu từ server. Đợi tới lúc gọi hàm mới gói thì bạn vẫn gói nhầm được, và compiler tin bạn.

# Màn hình chỉ cầm một loại mã, tên tham số lại rõ ràng, thì «String» vẫn ổn. Kiểu riêng đáng công khi một hàm nhận hai ba loại mã cùng lúc.`],
      v: mix_('Đưa nhầm mã thì ai phát hiện?', [['Kiểu của mã', ['String', 'ID riêng từng loại'], 0], ['Gọi hàm', ['huỷ đơn', 'mở cửa phòng'], 0], ['Đưa vào', ['mã đơn', 'mã phòng'], 1]], (k, f, x) => {
        const ok = f === x, stop = k && !ok;
        return { defs: [['Đang đưa vào', x ? '201' : 'HA-201', C.cream], ['Compiler', stop ? 'báo lỗi' : 'cho qua', stop ? C.coral : C.sage, stop], ['Lúc khách dùng', stop ? null : ok ? 'chạy đúng' : f ? 'cửa không mở' : 'huỷ nhầm', ok ? C.sage : C.red, !stop && !ok]], n: ok ? 'Đưa đúng loại thì hai cách như nhau.' : stop ? 'Bạn thấy lỗi ngay trong Xcode, trước khi app chạy.' : 'Compiler chỉ thấy một chuỗi nên cho qua. Người phát hiện ra là khách.' };
      }, { hint: 'Chọn một lần đưa nhầm, rồi đổi kiểu của mã.' }) },
    { t: 'Luyện nói thành lời mười câu hay gặp', s: 'Luyện mười câu', g: 'q', src: ['hws-iv', 'viblo', 'ap-kvo', 'ap-progress'], new: { KVO: 'Key-value observing, cách có từ thời Objective-C để object này theo dõi một property của object kia.' }, d: [`
Bộ của Hacking with Swift để riêng một nhóm cho design pattern, còn một bài trên Viblo gom những câu hay gặp bằng tiếng Việt. Ghép hai danh sách lại thì có sáu nhóm:

${grid('Nhóm|Câu hay gặp|Ôn ở', [
  ['Tổ chức app', 'MVC trên iOS, MVVM, phần gọi mạng để ở đâu', `${to('mvc-4', 'chương 23')}, ${to('mvvm-2', '24')}, ${to('repository-3', '26')}`],
  ['Báo tin', 'Delegate, notification, KVO', `${to('delegate-5', 'chương 17')}, ${to('observer-6', '18')}`],
  ['Tạo và đưa object', 'Singleton, dependency injection', `${to('dependency-injection-2', 'chương 6')}, ${to('singleton-5', '7')}`],
  ['Bọc object', 'Adapter, Facade, Decorator', `${to('adapter-2', 'chương 10')}, ${to('facade-3', '11')}, ${to('decorator-2', '12')}`],
  ['Lập trình với protocol', 'Protocol khác kế thừa ở đâu', `${to('ghep-thay-ke-thua-4', 'chương 5')}`],
  ['Ít gặp hơn', 'Memento, phantom type', `${to('command-3', 'chương 19')}, ${to('phong-van-5', 'bước trước')}`]], 'Sáu nhóm câu hỏi về design pattern và chương để ôn')}

Trong đó chỉ còn **KVO** là khoá chưa nhắc. Đây là bản Observer có từ thời Objective-C, trước cả Swift. Bạn theo dõi được một property của object khác, miễn là object đó kế thừa «NSObject» và property có ghi «@objc dynamic». Ví dụ quen nhất là theo dõi «estimatedProgress» của «WKWebView» để vẽ thanh tải trang. Code mới của bạn thì dùng «@Observable» hoặc «AsyncStream».

Đọc thầm thấy hiểu chưa có nghĩa là nói được. Phần luyện kèm theo có mười câu. Gặp câu nào bạn nói to câu trả lời trước, rồi mới mở ý chính ra so.

! Gặp câu không biết thì nói thẳng phần mình biết, và nói bạn sẽ tìm hiểu tiếp thế nào. Đoán bừa cho xong thường lộ ra ngay ở câu hỏi sau.`],
      v: talk('Mười câu, mỗi câu một phút', [
        ['Giải thích MVC, và Apple dùng nó thế nào?', ['Model giữ dữ liệu và luật, view hiện ra, controller nối hai bên.', 'Trên iOS, view controller dính chặt với view nên hay phình to.', 'Kể một việc bạn từng đưa ra khỏi view controller.'], 'mvc-4'],
        ['MVVM khác MVC ở đâu? Phần gọi mạng để ở đâu?', ['View model giữ trạng thái của màn hình và không biết view nào đang đọc.', 'Nhờ vậy test được mà không phải dựng màn hình.', 'Phần gọi mạng nằm sau một protocol, view model chỉ gọi nó.'], 'mvvm-2'],
        ['Giải thích delegate cho một bạn mới vào nghề.', ['Object này nhờ object kia trả lời hoặc nhận tin, qua một protocol.', 'Ví dụ «UITableViewDelegate», hoặc lịch chọn ngày báo về màn hình.', 'Biến «delegate» để «weak», không thì hai bên giữ nhau.'], 'delegate-2'],
        ['Dependency injection là gì, có cần thư viện không?', ['Đưa object cần dùng vào từ ngoài, thay vì tự tạo bên trong.', 'Nhờ vậy test đưa được bản giả vào.', 'Tham số của «init» là đủ, chưa cần thư viện.'], 'dependency-injection-2'],
        ['Khi nào singleton là lựa chọn hợp lý?', ['Khi cả app chỉ được có một, như «UIApplication» hay nơi ghi log.', 'Cái giá là các bài test ảnh hưởng nhau.', 'Vẫn đưa nó vào qua «init» để test thay được.'], 'singleton-5'],
        ['Chọn một chữ trong SOLID và cho ví dụ từ app của bạn.', ['Nói một chữ thôi, đừng đọc cả năm.', 'Kể một tệp từng phải sửa vì hai lý do khác nhau.', 'Nói bạn tách nó ra sao, và lần sửa sau nhẹ hơn thế nào.'], 'solid-soi-2'],
        ['Vì sao trong Swift hay ghép các phần nhỏ thay vì kế thừa?', ['Class cha đổi thì class con có thể hỏng theo.', 'Struct và enum không kế thừa được, nhưng làm theo protocol được.', 'Vẫn kế thừa khi framework cần, như «UIViewController».'], 'ghep-thay-ke-thua-4'],
        ['Delegate, closure và notification, chọn cái nào?', ['Nhiều loại tin về một nơi thì delegate.', 'Một kết quả rồi thôi thì closure hoặc «async».', 'Nhiều nơi không biết nhau cùng cần thì notification.'], 'observer-6'],
        ['KVO là gì, bây giờ còn dùng không?', ['Theo dõi một property của object khác, chỉ với class kế thừa «NSObject».', 'Còn gặp khi theo dõi tiến độ tải trang của «WKWebView».', 'Code mới dùng «@Observable» hoặc «AsyncStream».'], 'phong-van-6'],
        ['Kể một lần bạn quyết định không dùng pattern.', ['Lúc đó vấn đề mới nhỏ tới mức nào.', 'Bạn viết thẳng ra sao.', 'Dấu hiệu nào xuất hiện thì bạn sẽ tách.'], 'giup-gi-5']]) }
  ],
  quiz: [
    { q: 'App cần xuất hoá đơn ra PDF. Sếp nói thêm “biết đâu sau này có cả Excel”. Người phỏng vấn hỏi bạn sẽ thiết kế ra sao. Câu trả lời nào hợp lý?', a: ['Protocol «Exporter» và một factory để dễ thêm Excel', 'Viết hàm xuất PDF, khi có Excel thật thì tách ra', 'Đợi sếp chốt xong danh sách định dạng rồi mới viết'], c: 1, g: 0, at: 2, w: 'Mới có một bản nên chưa biết PDF và Excel sẽ chung nhau phần nào. Nói thêm được dấu hiệu khiến bạn tách, ở đây là yêu cầu Excel có ngày giao, thì câu trả lời càng chắc.' },
    { q: 'Màn hình đặt phòng giữ một biến kiểu protocol «Phase». Khách trả tiền xong thì chính «PayingPhase» gán biến đó sang «DonePhase». Bạn gọi tên cách viết này là gì?', a: ['Strategy', 'Delegate', 'State'], c: 2, g: 1, at: 3, w: 'Strategy cũng là một biến kiểu protocol, nhưng bên ngoài chọn rồi để yên. Ở đây object bên trong tự quyết bước sau, và đó là dấu hiệu của State.' },
    { q: '“Bạn đã dùng singleton chưa?” Hãy trả lời trong khoảng một phút, có ví dụ từ app của bạn.', g: 2, at: 1, own: 'Tôi có dùng cho phiên đăng nhập, vì trước đó hai màn hình tự tạo hai object và một bên vẫn thấy khách chưa đăng nhập. Object chung nằm trong một «static let» với «init» riêng tư. Cái giá là các bài test ảnh hưởng lẫn nhau, nên tôi vẫn đưa nó vào view model qua «init». Còn nơi nào chỉ ngại truyền tham số thì tôi không dùng singleton.' },
    { q: 'Bạn nhận đề “thiết kế màn hình tìm phòng” trong 45 phút. Vài phút đầu nên dùng vào việc gì?', a: ['Hỏi có bao nhiêu phòng, và mất mạng thì sao', 'Vẽ đủ các tầng theo Clean Architecture', 'Kể những thư viện bạn hay dùng cho việc này'], c: 0, g: 0, at: 4, w: 'Vài chục phòng thì lọc ngay trên máy, còn vài nghìn phòng thì phải hỏi server theo từng trang. Hai bài đó có lời giải khác hẳn nhau, nên chưa hỏi mà vẽ thì dễ giải nhầm bài.' },
    { q: 'Ba màn hình cùng hiện số đơn chưa trả. Khách trả xong mà chỉ màn hình đang mở đổi số. Bạn nghĩ tới pattern nào đầu tiên?', old: 'observer', at: 2, g: 0, a: ['Mediator, để ba màn hình hỏi nhau qua một nơi', 'Observer, để nơi giữ đơn báo cho ai đang xem', 'Factory, để ba màn hình được tạo cùng một kiểu'], c: 1, w: 'Ba màn hình không cần biết nhau, chúng chỉ cần biết khi số đơn đổi. Giữ số đơn ở một nơi có «@Observable» thì cả ba tự vẽ lại.' }
  ]
},
{
  id: 'du-an', name: 'Làm app đặt phòng có test từ đầu tới cuối', sum: 'Ghép tám pattern đã học vào một app ba màn hình, và nói được vì sao chọn từng cái.',
  goals: ['Chia được một app nhỏ thành các phần, mỗi phần đổi vì một lý do', 'Viết được test cho luật giá và việc đặt phòng mà không cần mạng', 'Ghép mọi phần ở một nơi để đổi giữa bản thật và bản demo'],
  mine: 'Chép dự án này vào một app mới rồi đổi khách sạn thành chủ đề của bạn, như phòng gym hay quán cà phê. Thêm một luật giá, một màn hình, và một bài test cho mỗi phần thêm vào. Viết README năm dòng, nói vì sao bạn chọn từng pattern.',
  steps: [
    { t: 'Viết ra phần nào sẽ đổi trước khi chọn pattern', s: 'Phần nào sẽ đổi', g: 'v', src: ['srp', 'sm-divergent'], d: [`
Dự án cuối khoá là một app nhỏ mà đủ dùng. Khách xem danh sách phòng, chọn số đêm, thấy giá, bấm đặt, rồi xem lại chuyến đi. App có ba màn hình.

Chưa viết dòng code nào vội. Bạn ghi ra phần nào rồi sẽ đổi và **ai là người xin đổi**, đúng cách tách ở chương 3. Pattern đi theo sau, vì lúc này bạn đã biết mỗi pattern phải giải việc gì:

${grid('Phần sẽ đổi|Ai xin đổi|Cách tách', [
  ['Luật giảm giá', 'Kinh doanh', `Mỗi luật là một giá trị, ${to('strategy-3', 'Strategy')}`],
  ['Tên trường trong JSON', 'Nhóm server', `${to('repository-2', 'DTO và Repository')}`],
  ['Rớt mạng thì hiện gì', 'Khách', `Lớp bọc nhớ lần trước, ${to('decorator-2', 'Decorator')}`],
  ['Cách hiện từng màn hình', 'Designer', `${to('mvvm-2', 'MVVM')} với một ${to('state-5', '«enum» trạng thái')}`],
  ['Danh sách chuyến đi', 'Khách, vì đặt xong là muốn thấy ngay', `«@Observable», tức ${to('observer-3', 'Observer')}`],
  ['Đường đi giữa các màn', 'Người lo sản phẩm', `${to('coordinator-2', 'Coordinator')}`],
  ['Server thật hay demo', 'Nhóm của bạn', `${to('dependency-injection-4', 'Ghép ở một nơi')}`]], 'Bảy phần hay đổi của app, ai xin đổi và cách tách')}

Mỗi bước sau đây viết một phần và chạy được ngay. Xong bước nào thì commit bước đó.

~ Trước ngày mở cửa, quản lý khách sạn liệt kê những gì hay đổi. Thực đơn đổi theo mùa nên in trên giấy rời. Số phòng thì gần như không đổi, nên gắn hẳn bảng đồng.`],
      v: ripple('Yêu cầu mới tới thì mở những tệp nào?', ['Giảm thêm 3% từ 14 đêm', 'Server đổi tên trường giá', 'Chạy app khi chưa có server'], {
        'Chia theo người xin đổi': ['RateRule RoomDTO AppParts BookingModel RoomListView Flow', ['0', '1', '2'], ['Thêm một luật vào «RateRule». View model và màn hình không biết có luật mới.', 'Tên trường chỉ có mặt trong «RoomDTO». Phần còn lại của app dùng «Room».', '«AppParts» có sẵn bản demo, đọc JSON ngay trong app.']],
        'Một màn hình ôm hết': ['HomeScreen BookingScreen TripsScreen', ['1 2', '0 1', '0 1 2'], ['Phép tính nằm trong màn đặt phòng, và màn chuyến đi có một bản chép lại.', 'Hai màn hình cùng đọc JSON nên cùng phải sửa.', 'Màn nào cũng gọi mạng, nên màn nào cũng phải thêm một nhánh «if».']] }) },
    { t: 'Viết luật giá trước vì nó chạy được một mình', s: 'Luật giá', g: 'm', src: ['rg-strategy', 'chay', 'tinh'], d: [`
Phần tính tiền không cần mạng, cũng không cần màn hình, nên viết được và thử được ngay. Đây cũng là phần sai một dấu là mất tiền thật. Mỗi luật là một giá trị có tên, kèm một closure cho biết phải cộng hay trừ bao nhiêu:`, swift({ title: 'Room, Stay và các luật giá', run: '6 đêm 4.800.000đ\n7 đêm 5.040.000đ' })`
struct Room: Identifiable, Hashable, Sendable {
    let id: Int
    let name: String
    let price: Int
}

struct Stay: Hashable, Sendable {
    var room: Room
    var nights = 1
    var isMember = false
}

struct RateRule: Sendable {
    let name: String
    let change: @Sendable (Stay, Int) -> Int

    static let longStay = RateRule(
        name: "ở từ 7 đêm",
        change: { stay, total in
            stay.nights >= 7 ? -total * 10 / 100 : 0
        }
    )
    static let member = RateRule(
        name: "thẻ thành viên",
        change: { stay, total in
            stay.isMember ? -total * 5 / 100 : 0
        }
    )
}

struct Pricing: Sendable {
    var rules: [RateRule] = [.longStay, .member]

    func total(_ stay: Stay) -> Int {
        let base = stay.room.price * stay.nights
        return rules.reduce(base) { total, rule in
            total + rule.change(stay, total)
        }
    }
}

let room = Room(
    id: 201, name: "Phòng đôi", price: 800_000
)
for nights in [6, 7] {
    let stay = Stay(room: room, nights: nights)
    print(nights, "đêm", vnd(Pricing().total(stay)))
}`, `
Bài test đi kèm giữ hai bên mốc 7 đêm, và một trường hợp có cả hai luật cùng chạy:`, swift({ title: 'Test luật giá', run: '✔ Test "Giá ở hai bên mốc 7 đêm" with 3 test cases passed.\n✔ Test run with 1 test in 0 suites passed.' })`
import Testing

@Test("Giá ở hai bên mốc 7 đêm", arguments: [
    (6, false, 4_800_000),
    (7, false, 5_040_000),
    (7, true, 4_788_000)
])
func totals(nights: Int, member: Bool, total: Int) {
    let room = Room(
        id: 201, name: "Phòng đôi", price: 800_000
    )
    let stay = Stay(
        room: room, nights: nights, isMember: member
    )
    #expect(Pricing().total(stay) == total)
}`, `
Luật sau tính trên số tiền mà luật trước để lại, nên thẻ thành viên bớt 5% của ${calc('5600000 * 0.9', '5.040.000')}đ chứ không phải của giá gốc. Dòng cuối của bài test giữ đúng điều đó.

Hai luật này đổi chỗ cho nhau thì vẫn ra cùng một số. Thứ tự trong mảng chỉ quan trọng khi có thêm luật chặn mức giảm, như ở bài tập 1.`],
      v: mix_('Tiền đi qua từng luật', [['Số đêm', ['6', '7'], 1], ['Thẻ thành viên', ['không', 'có'], 1], ['Luật đang dùng', ['ở từ 7 đêm', 'thẻ thành viên'], [0, 1]]], (d, m, got) => {
        const nights = 6 + d, base = 8e5 * nights, a = got.includes(0) && nights >= 7 ? -base * .1 : 0, b = got.includes(1) && m ? -(base + a) * .05 : 0, cut_ = x => x ? tien(x) : '0đ';
        return { defs: [['Giá gốc', tien(base), C.cream], ['Ở từ 7 đêm', got.includes(0) ? cut_(a) : null, a ? C.sage : C.steel, a], ['Thẻ thành viên', got.includes(1) ? cut_(b) : null, b ? C.sage : C.steel, b], ['Khách trả', tien(base + a + b), C.peach]], n: a && b ? `Thẻ bớt 5% của ${tien(base + a)}, là số còn lại sau luật trước.` : a || b ? 'Chỉ một luật có tác dụng, luật kia trả về 0.' : 'Không luật nào có tác dụng nên khách trả giá gốc.' };
      }, { hint: 'Tắt bớt một luật cũng như bỏ một phần tử khỏi mảng «rules».' }) },
    { t: 'Lấy phòng từ server mà rớt mạng vẫn xem được', s: 'Lấy danh sách phòng', g: 'm', src: ['mf-repo', 'mf-dto', 'rg-decorator', 'chay'], d: [`
«RoomDTO» chép đúng hình dạng JSON của server, kể cả cái tên «price_vnd» không hợp kiểu Swift. Ra khỏi repository thì chỉ còn «Room». Phần gọi mạng là một closure đưa từ ngoài vào, nên thử được mà không cần server:`, swift({ title: 'Lần gọi thứ hai bị rớt mạng', run: '["Phòng đôi"]\ndùng bản lần trước, vì Offline()\n["Phòng đôi"]' })`
import Foundation

struct RoomDTO: Decodable {
    let number: Int
    let title: String
    let price_vnd: Int

    var room: Room {
        Room(id: number, name: title, price: price_vnd)
    }
}

protocol RoomRepository: Sendable {
    func rooms() async throws -> [Room]
}

struct RemoteRooms: RoomRepository {
    let fetch: @Sendable () async throws -> Data

    func rooms() async throws -> [Room] {
        let data = try await fetch()
        return try JSONDecoder()
            .decode([RoomDTO].self, from: data)
            .map(\.room)
    }
}

/// Nhớ danh sách lần trước để dùng khi rớt mạng
actor SavedRooms: RoomRepository {
    let inner: any RoomRepository
    var saved: [Room] = []

    init(_ inner: any RoomRepository) {
        self.inner = inner
    }

    func rooms() async throws -> [Room] {
        do {
            saved = try await inner.rooms()
        } catch where !saved.isEmpty {
            print("dùng bản lần trước, vì", error)
        }
        return saved
    }
}

// Server giả, chỉ trả lời được lần đầu
actor ShakyServer {
    var calls = 0

    func get() throws -> Data {
        calls += 1
        if calls > 1 { throw Offline() }
        return Data("""
            [{"number": 201, "title": "Phòng đôi",
              "price_vnd": 800000}]
            """.utf8)
    }
}

let server = ShakyServer()
let repository = SavedRooms(RemoteRooms {
    try await server.get()
})
for _ in 1...2 {
    let rooms = try await repository.rooms()
    print(rooms.map(\.name))
}`, `
Rớt mạng ngay lần đầu thì chưa có gì để dùng lại, nên lỗi đi tiếp lên trên. Màn hình sẽ nói thật với khách thay vì hiện một danh sách trống.

! Đừng bỏ dòng ghi lại lỗi trong «SavedRooms». Server đổi tên một trường cũng đi qua đúng nhánh đó, và khi ấy khách cứ xem giá cũ mà đội bạn không hay. App thật gửi dòng này về cho đội, vì bạn không đọc được «print» trên máy khách.

<p>Bản này nhớ trong bộ nhớ, nên tắt app là mất. Muốn mở lại vẫn còn thì ${over('swiftdata', 'tu-server-1', 'lưu bằng SwiftData')}. Lúc đó bạn viết thêm một lớp bọc mới, còn «RemoteRooms» giữ nguyên.</p>`],
      v: sys('Mở danh sách phòng', 'man=Màn_danh_sách boc=SavedRooms / . api=RemoteRooms', 'man-boc boc-api', {
        'Có mạng': [['Màn hình hỏi, lớp bọc hỏi tiếp server.', 'man>boc ask rooms(); boc>api ask rooms()'], ['Server trả về 12 phòng. Lớp bọc giữ lại một bản rồi mới trả.', 'api>boc data 12 phòng; boc>man data 12 phòng', { tag: { boc: 'giữ 12 phòng' } }]],
        'Rớt mạng, đã từng tải': [['Màn hình hỏi như mọi lần.', 'man>boc ask rooms(); boc>api ask rooms()', { tag: { boc: 'giữ 12 phòng' } }], ['Lời gọi hỏng, nhưng lớp bọc còn bản lần trước nên khách vẫn xem được.', 'boc>man data 12 phòng', { tag: { boc: 'giữ 12 phòng' }, cut: ['boc-api'] }]],
        'Rớt mạng ngay lần đầu': [['App vừa cài, chưa tải được lần nào.', 'man>boc ask rooms(); boc>api ask rooms()'], ['Không có gì để đưa ra, nên lỗi đi tiếp lên màn hình.', 'boc>man bad Offline', { cut: ['boc-api'] }]] }) },
    { t: 'Bấm Đặt hai lần vẫn chỉ ra một đơn', s: 'Đặt phòng một lần', g: 'm', src: ['rg-state', 'ap-observation', 'st-idem', 'chay'], new: { 'idempotency key': 'Mã tạo sẵn cho một việc và gửi kèm mọi lần thử. Server thấy mã cũ thì biết vẫn là việc đó, nên không làm thêm lần nữa.' }, d: [`
Màn đặt phòng giữ «Stay» đang chọn, tính tổng tiền bằng «Pricing», và gửi đơn đi. Đặt xong thì ghi vào «Trips», một object «@Observable» mà màn nào cần cũng đọc được:`, swift({ title: 'View model của màn đặt phòng', run: 'tổng 5.040.000đ\ndone ["HA-201"]' })`
import Foundation
import Observation

struct Trip: Identifiable, Hashable, Sendable {
    let id: String
    let stay: Stay
    let paid: Int
}

protocol BookingService: Sendable {
    /// Gửi lại cùng key thì server không ghi thêm đơn
    func book(
        _ stay: Stay, total: Int, key: UUID
    ) async throws -> Trip
}

@MainActor @Observable
final class Trips {
    private(set) var all: [Trip] = []
    func add(_ trip: Trip) { all.append(trip) }
}

@MainActor @Observable
final class BookingModel {
    enum Phase { case editing, sending, done, failed }
    var stay: Stay
    private(set) var phase = Phase.editing
    private let key = UUID()  // mỗi đơn đúng một mã
    private let pricing: Pricing
    private let service: any BookingService
    private let trips: Trips

    init(
        stay: Stay, pricing: Pricing,
        service: any BookingService, trips: Trips
    ) {
        self.stay = stay
        self.pricing = pricing
        self.service = service
        self.trips = trips
    }

    var total: Int { pricing.total(stay) }

    func confirm() async {
        guard phase == .editing || phase == .failed
        else { return }
        phase = .sending
        do {
            let trip = try await service.book(
                stay, total: total, key: key
            )
            trips.add(trip)
            phase = .done
        } catch {
            phase = .failed
        }
    }
}

let room = Room(
    id: 201, name: "Phòng đôi", price: 800_000
)
let trips = Trips()
let model = BookingModel(
    stay: Stay(room: room, nights: 7),
    pricing: Pricing(), service: DemoBooking(),
    trips: trips
)
print("tổng", vnd(model.total))
await model.confirm()
print(model.phase, trips.all.map(\.id))`, `
Dòng «guard» chặn hai lần bấm liền nhau, vì đang gửi thì lần bấm sau bị bỏ qua. Nó không chặn được lúc server đã ghi đơn mà câu trả lời bị rớt. App tưởng là hỏng, khách bấm lại, và thế là có hai đơn.

Vì vậy mỗi «BookingModel» tạo sẵn một «key», gửi lại thì vẫn dùng đúng mã đó. Server thấy mã cũ thì trả lại đơn đã ghi. Mã này gọi là **idempotency key**, và các hãng thanh toán như Stripe cũng làm như vậy. Hai bài test canh cả hai chuyện:`, swift({ title: 'Test bấm hai lần và gửi lại', run: '✔ Test doubleTapSendsOnce() passed.\n✔ Test retryKeepsTheKey() passed.\n✔ Test run with 2 tests in 1 suite passed.' })`
import Foundation
import Testing

/// Nhớ các mã đã nhận, rớt câu trả lời nếu được dặn
actor SpyBooking: BookingService {
    var keys: [UUID] = []
    var lost: Int
    init(lost: Int = 0) { self.lost = lost }

    func book(
        _ stay: Stay, total: Int, key: UUID
    ) async throws -> Trip {
        keys.append(key)
        if keys.count <= lost { throw Offline() }
        return Trip(
            id: "HA-201", stay: stay, paid: total
        )
    }
}

@MainActor
struct BookingTests {
    func makeModel(_ spy: SpyBooking) -> BookingModel {
        let room = Room(
            id: 201, name: "Phòng đôi", price: 800_000
        )
        return BookingModel(
            stay: Stay(room: room), pricing: Pricing(),
            service: spy, trips: Trips()
        )
    }

    @Test func doubleTapSendsOnce() async {
        let spy = SpyBooking()
        let model = makeModel(spy)
        async let first: Void = model.confirm()
        async let second: Void = model.confirm()
        _ = await (first, second)
        #expect(await spy.keys.count == 1)
    }

    @Test func retryKeepsTheKey() async {
        let spy = SpyBooking(lost: 1)
        let model = makeModel(spy)
        await model.confirm()
        #expect(model.phase == .failed)
        await model.confirm()
        #expect(model.phase == .done)
        let keys = await spy.keys
        #expect(keys.count == 2 && keys[0] == keys[1])
    }
}`, `
! Khoá nút bấm trên màn hình cũng nên làm, nhưng đừng chỉ dựa vào nó. Màn hình phải vẽ lại thì nút mới khoá, còn «phase» đổi ngay trong lần bấm đầu tiên.`, `
<p>Phần server làm gì với mã đó, và mã nên sống bao lâu, có ở ${over('system-design', 'dat-mot-don-3', 'chương 7 khoá System design')}.</p>`],
      v: fsm('Bấm thử theo kiểu vội vàng', 'Khách đang chọn số đêm. Bạn thử bấm Đặt liền hai lần.', { editing: [-196, -96, 'Đang điền', C.cream], sending: [0, -96, 'Đang gửi', C.amber], done: [196, -96, 'Đã xong', C.sage], failed: [0, 92, 'Gửi hỏng', C.peach] },
        'editing tap sending; sending ok done; sending bad failed; failed tap sending', { tap: 'Bấm Đặt', ok: 'Server nhận', bad: 'Rớt mạng' },
        { 'editing tap': 'Đơn bắt đầu gửi. Giờ bấm Đặt thêm lần nữa xem sao.', 'sending ok': 'Đơn được ghi vào «Trips», màn hình nào đang đọc nó cũng tự vẽ lại.', 'sending bad': 'Không có chuyến đi nào được ghi. Khách bấm lại được.', 'failed tap': 'Gửi lại với đúng mã đơn cũ, nên server đã ghi rồi thì không ghi thêm.' },
        (at_, e) => `Đơn đang là “${at_.toLowerCase()}” nên việc “${e.toLowerCase()}” bị bỏ qua. Không có lời gọi nào đi tới server.`) },
    { t: 'Ghép mọi phần ở một nơi rồi chạy thử cả luồng', s: 'Ghép cả app', g: 'm', src: ['ploeh', 'kh-coord', 'chay'], d: [`
Từng phần đã chạy, giờ tới lúc nối chúng lại. «Flow» giữ đường đi giữa các màn, còn «AppParts» là **nơi duy nhất** biết bản thật của mọi phần. Màn danh sách dùng lại «RoomListModel» của chương 24, có trong phần sao chép kèm:`, swift({ title: 'Từ danh sách phòng tới chuyến đi', run: 'Phòng đôi 7 đêm 4.788.000đ\n["HA-201"]\nmở chuyến đi: true' })`
import Foundation
import Observation

enum Screen: Hashable { case booking(Room), trips }

@MainActor @Observable
final class Flow {
    var path: [Screen] = []
    func open(_ room: Room) {
        path.append(.booking(room))
    }
    func finishBooking() { path = [.trips] }
    func openTrips() { path = [.trips] }
}

/// Đóng vai server, nhớ từng đơn theo mã gửi kèm
actor DemoBooking: BookingService {
    private var trips: [UUID: Trip] = [:]

    func book(
        _ stay: Stay, total: Int, key: UUID
    ) async throws -> Trip {
        if let old = trips[key] { return old }
        let trip = Trip(
            id: "HA-\(201 + trips.count)",
            stay: stay, paid: total
        )
        trips[key] = trip
        return trip
    }
}

@MainActor
struct AppParts {
    let repository: any RoomRepository
    let service: any BookingService
    var pricing = Pricing()
    let trips = Trips()
    let flow = Flow()

    static func demo() -> AppParts {
        let json = """
            [{"number": 101, "title": "Phòng đơn",
              "price_vnd": 500000},
             {"number": 201, "title": "Phòng đôi",
              "price_vnd": 800000}]
            """
        let remote = RemoteRooms { Data(json.utf8) }
        return AppParts(
            repository: SavedRooms(remote),
            service: DemoBooking()
        )
    }

    func listModel() -> RoomListModel {
        RoomListModel(repository: repository)
    }
    func bookingModel(for room: Room) -> BookingModel {
        BookingModel(
            stay: Stay(room: room), pricing: pricing,
            service: service, trips: trips
        )
    }
}

// Đi hết một lượt như khách, chưa cần màn hình nào
let parts = AppParts.demo()
let list = parts.listModel()
await list.load()
if case .loaded(let rooms) = list.phase {
    parts.flow.open(rooms[1])
    let booking = parts.bookingModel(for: rooms[1])
    booking.stay.nights = 7
    booking.stay.isMember = true
    print(rooms[1].name, "7 đêm", vnd(booking.total))
    await booking.confirm()
    parts.flow.finishBooking()
}
print(parts.trips.all.map(\.id))
print("mở chuyến đi:", parts.flow.path == [.trips])`, `
Cả luồng chạy xong mà chưa có màn hình nào. Đây là lúc đáng ăn mừng nhất của dự án, vì từ giờ hỏng ở đâu thì bài test của phần đó chỉ ra.

Bản thật chỉ khác hai dòng. «RemoteRooms» nhận một closure gọi «URLSession», và «DemoBooking» nhường cho kiểu gửi đơn lên server. View model và màn hình không biết bạn vừa đổi.

! Đừng cất «AppParts» vào một biến «static let shared» cho tiện. Ai cũng với tay lấy được mọi phần thì nó thành service locator, và bạn không còn biết phần nào đang cần gì.`, `
<p>«Screen» ở đây cất cả «Room», nên màn đặt phòng có sẵn giá để hiện. Cách này ngắn, nhưng khác lời dặn chỉ cất mã phòng ở ${to('coordinator-3', 'chương 25')}. Khi cần mở thẳng một phòng từ link, bạn đổi sang mã phòng, vì trong link chỉ có mã.</p>`],
      v: deps('Ai tạo ra ai trong ba lúc chạy app', 'man=Màn_danh_sách vm=RoomListModel o=RoomRepository / xuong=AppParts boc=SavedRooms that=RemoteRooms', {
        'App thật': [
          ['Lúc mở app, «AppParts» tạo các phần rồi lồng chúng vào nhau.', 'xuong>boc tạo; boc>that', { hot: 'xuong', dim: 'man vm o' }],
          ['View model nhận repository qua «init», và chỉ thấy protocol.', 'man>vm; vm>o; boc~o; boc>that', { hot: 'vm o', tag: { that: ['gọi URLSession', 'act'] } }]],
        'Bản demo': [
          ['Chỉ đổi closure bên trong «RemoteRooms». Mọi mũi tên giữ nguyên.', 'man>vm; vm>o; boc~o; boc>that', { hot: 'that', tag: { that: ['JSON có sẵn trong app', 'amber'] } }]],
        'Bài test': [
          ['Test của view model không cần «AppParts». Nó đưa thẳng một bản giả vào.', 'man>vm; vm>o; that~o', { gone: 'xuong boc', hot: 'that', name: { man: 'Bài test', that: 'StubRooms' }, tag: { that: ['trả lời theo ý test', 'fin'] } }]] }) },
    { t: 'Dựng màn hình SwiftUI trên những phần đã có test', s: 'Màn hình SwiftUI', g: 'm', src: ['ap-navstack', 'ap-state', 'ap-model-data'], d: [`
Màn hình được viết sau cùng, và nhờ vậy nó rất mỏng. Bạn tạo một dự án iOS App mới, xoá hết code trong tệp App mà Xcode viết sẵn, rồi bấm Sao chép ở khung này và dán vào đó. Nút Sao chép đưa kèm mọi phần của các bước trước, nên dán xong là chạy được. Chạy rồi thì bạn chuyển dần từng kiểu sang tệp riêng cho dễ đọc:`, swift({ title: 'App, đường đi và màn đặt phòng', lib: 1, want: 'Chọn phòng, đặt xong thì app chuyển sang danh sách chuyến đi' })`
import SwiftUI

@main
struct HotelApp: App {
    @State private var parts = AppParts.demo()

    var body: some Scene {
        WindowGroup { HomeView(parts: parts) }
    }
}

struct HomeView: View {
    let parts: AppParts

    var body: some View {
        @Bindable var flow = parts.flow
        NavigationStack(path: $flow.path) {
            RoomListView(model: parts.listModel()) {
                parts.flow.open($0)
            }
            .toolbar {
                Button("Chuyến đi") {
                    parts.flow.openTrips()
                }
            }
            .navigationDestination(for: Screen.self) {
                view(for: $0)
            }
        }
    }

    @ViewBuilder
    private func view(for screen: Screen) -> some View {
        switch screen {
        case .booking(let room):
            let model = parts.bookingModel(for: room)
            BookingView(model: model) {
                parts.flow.finishBooking()
            }
        case .trips:
            TripsView(trips: parts.trips)
        }
    }
}

struct BookingView: View {
    @State private var model: BookingModel
    let onDone: () -> Void

    init(
        model: BookingModel, onDone: @escaping () -> Void
    ) {
        self.model = model
        self.onDone = onDone
    }

    var body: some View {
        Form {
            Section {
                Stepper(
                    "\(model.stay.nights) đêm",
                    value: $model.stay.nights, in: 1...30
                )
                Toggle(
                    "Thẻ thành viên",
                    isOn: $model.stay.isMember
                )
            }
            .disabled(model.phase != .editing)
            if model.phase == .failed {
                Text("Chưa nhận được trả lời, bấm lại nhé")
            }
            Button("Đặt phòng, \(vnd(model.total))") {
                Task { await model.confirm() }
            }
            .disabled(model.phase == .sending)
        }
        .navigationTitle(model.stay.room.name)
        .onChange(of: model.phase) {
            if model.phase == .done { onDone() }
        }
    }
}`, `
«RoomListView» và «TripsView» nằm trong phần sao chép kèm, mở dòng dưới khung code là thấy. Không View nào tính tiền hay gọi mạng. Chúng đọc view model, và khách làm gì thì báo lại.

Hai chi tiết dưới đây dành cho lúc mạng chậm:

- Số đêm và thẻ thành viên bị khoá từ lúc bấm Đặt, kể cả khi gửi hỏng. Mã gửi kèm chỉ đi với một nội dung đơn, nên muốn đổi số đêm thì khách lùi ra rồi chọn phòng lại.
- Khách lùi ra lúc đơn đang gửi thì đơn vẫn được ghi. Nút Chuyến đi ở màn danh sách cho khách xem lại mình đã đặt gì, khỏi đặt thêm lần nữa.

<p>View cha vẽ lại thì «parts.listModel()» chạy thêm một lần, nhưng «@State» chỉ giữ model của <strong>lần đầu</strong>, như ${over('swiftui', 'state-4', 'khoá SwiftUI')} đã dạy. Nhờ vậy khách quay lại vẫn thấy đúng danh sách cũ.</p>

! Đừng để server tin số tiền do app gửi lên. Danh sách phòng trên máy có thể là bản lần trước, và ai cũng bật được ô “Thẻ thành viên”. Server phải tự tính lại, tự kiểm thẻ, rồi từ chối đơn nếu số tiền khác với số khách đã thấy.`],
      v: reducer('Khách đi qua ba màn hình', [], { open: ['Chọn phòng 201', p => p.length ? p : ['booking(201)'], 'flow.open(room)'], done: ['Đặt xong', p => p[0] === 'booking(201)' ? ['trips'] : p, 'flow.finishBooking()'], back: ['Bấm Quay lại', p => p.slice(0, -1), 'nút Quay lại'], trips: ['Bấm Chuyến đi', p => p.length ? p : ['trips'], 'flow.openTrips()'] },
        p => [['Danh sách phòng', p.length ? 'nằm dưới' : 'đang hiện', p.length ? C.steel : C.sage, !p.length], ['Đặt phòng', p[0] === 'booking(201)' ? 'đang hiện' : 'không có', p[0] === 'booking(201)' ? C.sage : C.steel, p[0] === 'booking(201)'], ['Chuyến đi', p[0] === 'trips' ? 'đang hiện' : 'không có', p[0] === 'trips' ? C.sage : C.steel, p[0] === 'trips'], ['flow.path', p.length ? p[0] : 'trống', C.lav]],
        (k, was, p) => !k ? 'Mới mở app, «path» còn trống nên khách thấy danh sách phòng.' : was.join() === p.join() ? 'Bấm lúc này không có tác dụng, «path» giữ nguyên.' : k === 'open' ? '«Flow» thêm một màn vào «path», và NavigationStack mở màn đó ra.' : k === 'trips' ? 'Nút này nằm ở màn danh sách, nên khách mở lại được chuyến đi mà không phải đặt thêm phòng.' : k === 'done' ? '«path» được thay bằng màn chuyến đi. Bấm Quay lại từ đây về thẳng danh sách, không về lại đơn đã gửi.' : 'SwiftUI tự bỏ phần tử cuối khỏi «path», không cần viết dòng nào.', { lines: 3, none: '(chưa bấm gì)' }) },
    { t: 'Kể được vì sao chọn và vì sao bỏ qua', s: 'Chọn và bỏ qua', g: 'q', src: ['yagni', 'metz'], d: [`
App có tám pattern mà chỉ hơn ba trăm dòng, tính cả ba màn hình, vì pattern nào cũng ngắn khi dùng đúng việc. Lúc giới thiệu dự án, phần người nghe tò mò thường là những pattern bạn **không** dùng:

${grid('Không dùng|Vì sao|Khi nào sẽ thêm', [
  ['Singleton', '«AppParts» giữ đúng một «Trips» và đưa cho nơi cần', 'Chưa thấy lý do'],
  ['Factory', 'Mới có một loại màn đặt phòng', 'Có thêm phòng họp, với màn hình riêng'],
  ['Adapter', 'Chưa gọi SDK của hãng nào', `Gắn cổng thanh toán, ${to('adapter-2', 'chương 10')}`],
  ['Command', 'Chưa có việc nào cần hoàn tác', `Cho sửa đơn và hoàn tác, ${to('command-3', 'chương 19')}`],
  ['Use case, VIPER', 'View model gọi thẳng service là đủ', `Hai màn cùng cần một quy trình, ${to('clean-viper-3', 'chương 28')}`]], 'Năm pattern app không dùng, lý do và lúc nên thêm')}

Muốn đi tiếp thì làm lần lượt từng việc dưới đây, việc nào cũng kèm test:

- Cho khách huỷ chuyến, hoàn đủ nếu báo trước 3 ngày. Đây là bài tập cuối của chương.
- Thêm ngày nhận phòng vào «Stay» và một ô chọn ngày vào màn đặt phòng. Có ngày rồi mới phụ thu được ngày lễ, và mới biết khách huỷ trước mấy hôm.
- Cho màn Chuyến đi hỏi server mỗi lần mở, để thấy cả đơn đã ghi mà câu trả lời bị rớt.
- Lưu danh sách phòng để hôm sau mở app khi không có mạng vẫn xem được.
- Mở thẳng một phòng từ link trong email.

# App chỉ có một màn hình và không gọi mạng thì viết thẳng vào View cũng ổn. Tách sẵn bảy phần cho một app như vậy chỉ làm người sau mất công đọc.`],
      v: ['sorter', { title: 'Yêu cầu này có cần thêm pattern không?', ask: 'App đang như ở bước trước. Bạn chọn thế nào?', yes: 'Cần thêm', no: 'Chưa cần', items: [
        { txt: 'Kinh doanh muốn giảm thêm 3% cho khách ở từ 14 đêm.', yes: false, why: 'Thêm một «RateRule» vào mảng là xong. Phần này đã được tách sẵn cho đúng loại yêu cầu đó.' },
        { txt: 'App phải nhận tiền qua SDK của một hãng ngoài.', yes: true, why: 'SDK có kiểu và mã lỗi riêng. Một Adapter làm theo protocol của app giữ cho phần còn lại không biết tới hãng.' },
        { txt: 'Đồng nghiệp muốn «Pricing» cũng có protocol cho đồng bộ với các phần khác.', yes: false, why: '«Pricing» chỉ tính toán nên test dùng luôn bản thật. Chưa có bản thứ hai thì protocol chỉ thêm một tệp phải mở.' },
        { txt: 'Lời gọi lấy phòng hay hỏng một lần rồi lại được, cần tự thử lại.', yes: true, why: 'Thêm một lớp bọc thử lại quanh «RemoteRooms», đúng kiểu Decorator đang dùng. Hai lớp kia không phải sửa.' },
        { txt: 'Khách muốn sửa số đêm nhiều lần rồi hoàn tác từng bước.', yes: true, why: 'Mỗi lần sửa cần được nhớ lại để làm ngược. Đó là việc của Command.' },
        { txt: 'Thêm màn hình giới thiệu khách sạn, chỉ có chữ và ảnh.', yes: false, why: 'Thêm một «case» vào «Screen» và một View. Không có trạng thái nào để giữ nên cũng không cần view model.' }] }] }
  ],
  quiz: [
    { q: 'Server đổi tên trường «title» thành «name» trong JSON. Bạn mở kiểu nào ra sửa?', a: ['«Room»', '«RoomDTO»', '«SavedRooms»'], c: 1, g: 0, at: 3, w: 'JSON chỉ được nhắc tới trong DTO, nên thay đổi của server dừng lại ở đó. «Room» là kiểu của app, tên trong đó do bạn đặt.' },
    { q: 'Bài test của «BookingModel» lúc xanh lúc đỏ, và chạy mất ba giây. Bạn nghi điều gì trước?', a: ['Các bài test đang chạy cùng một lúc', 'Máy chạy test chậm hơn máy của bạn', 'Test đang đưa vào một service thật'], c: 2, g: 1, at: 4, w: 'Ba giây là thời gian của mạng, và lúc xanh lúc đỏ cũng là do mạng. Đưa «SpyBooking» vào thì bài test không chờ ai cả.' },
    { q: 'Vì sao cả app chỉ có một nơi tạo ra các bản thật? Trả lời như đang giải thích cho người mới vào nhóm.', g: 2, at: 5, own: '«AppParts» là nơi duy nhất biết dùng server nào và dịch vụ đặt phòng nào. Các phần khác nhận đồ cần dùng qua «init» và chỉ thấy protocol. Nhờ vậy muốn có bản demo thì đổi đúng một nơi, test thì đưa thẳng bản giả vào mà không cần tới «AppParts», và đọc tệp này là thấy cả app gồm những gì.' },
    { q: 'Khách bấm Đặt hai lần thật nhanh mà server chỉ nhận một đơn. Nhờ đâu mà chắc chắn được như vậy?', old: 'state', at: 3, g: 1, a: ['Model đang ở «sending» nên bỏ qua lần hai', 'Nút bấm đã khoá lại sau lần bấm đầu tiên', 'Actor chỉ cho một lời gọi vào mỗi lúc'], c: 0, w: 'Nút chỉ khoá sau khi màn hình vẽ lại, nên có thể chậm một nhịp. Actor thì cho hai lời gọi vào lần lượt, và như vậy vẫn là hai đơn.' },
    { q: 'Khách sạn thứ hai dùng chung app nhưng không giảm giá cho thành viên. Cách nào gọn nhất?', a: ['Thêm câu «if» theo tên khách sạn vào «Pricing»', 'Viết class con của «Pricing» cho khách sạn đó', 'Đưa cho «Pricing» một danh sách luật khác'], c: 2, g: 0, at: 2, w: '«Pricing(rules: [.longStay])» là đủ, và được viết ở nơi ghép app. «Pricing» là struct nên cũng không có class con nào để viết.' }
  ]
},
{
  id: 'tra-cuu', name: 'Tra cứu', sum: 'Đủ 23 pattern, tám cách chia app, dấu hiệu code có vấn đề, thuật ngữ và nguồn để đọc tiếp.',
  steps: [
    { t: 'Đủ 23 pattern, dùng khi nào và Swift có sẵn gì', s: 'Đủ 23 pattern', g: 't', src: ['gof', 'rg-nhom', 'rg-swift'], d: [`
Bạn dò cột bên phải để tìm theo vấn đề đang gặp, rồi bấm vào số chương để về đúng bước đã dạy. Năm pattern đầu lo việc **tạo object**:

${grid('Pattern|Dùng khi, và Swift có sẵn gì', [
  [`**Factory Method**, ${to('factory-3', 'chương 8')}`, 'Quy trình chung cần một object, mà mỗi kiểu tự tạo một loại khác nhau. Có sẵn ở «makeUIView(context:)» và «ButtonStyle»'],
  [`**Abstract Factory**, ${to('factory-4', 'chương 8')}`, 'Phải đổi cả bộ object một lượt, như bộ thật và bộ demo. Không có sẵn, bạn viết một struct giữ cả bộ'],
  [`**Builder**, ${to('builder-3', 'chương 9')}`, 'Object có nhiều phần tuỳ chọn mà chưa biết đủ ngay. Có sẵn ở «URLComponents» và «@ViewBuilder»'],
  [`**Prototype**, ${to('swift-co-san-4', 'chương 21')}`, 'Cần một bản sao để sửa mà không đụng bản gốc. Struct chỉ cần gán, class của Apple thì có «NSCopying»'],
  [`**Singleton**, ${to('singleton-2', 'chương 7')}`, 'Cả app phải dùng chung đúng một object. Có sẵn «static let», và «URLSession.shared» là một ví dụ']], 'Năm pattern tạo object')}

Bảy pattern tiếp theo lo việc **ghép các phần** với nhau:

${grid('Pattern|Dùng khi, và Swift có sẵn gì', [
  [`**Adapter**, ${to('adapter-2', 'chương 10')}`, 'Kiểu có sẵn không khớp với protocol của app. Hay viết bằng «extension», còn callback thì có «withCheckedContinuation»'],
  [`**Bridge**, ${to('it-gap-1', 'chương 22')}`, 'Hai chiều phân loại làm số class nhân lên. Không có sẵn, bạn dùng một protocol và một thuộc tính'],
  [`**Composite**, ${to('composite-2', 'chương 14')}`, 'Dữ liệu là cây, và một phần tử hay cả nhóm được dùng như nhau. Có sẵn «indirect enum», «UIView.subviews»'],
  [`**Decorator**, ${to('decorator-2', 'chương 12')}`, 'Thêm việc quanh một object mà không sửa nó. Có sẵn «ViewModifier» và mọi modifier như «.padding()»'],
  [`**Facade**, ${to('facade-2', 'chương 11')}`, 'Một việc phải gọi nhiều object theo đúng thứ tự. Không có sẵn, bạn viết một struct vài hàm'],
  [`**Flyweight**, ${to('it-gap-2', 'chương 22')}`, 'Hàng nghìn object mang cùng một phần dữ liệu nặng. Có sẵn ở «UIImage(named:)», nó giữ lại ảnh đã nạp'],
  [`**Proxy**, ${to('proxy-2', 'chương 13')}`, 'Cần chặn, hoãn hay làm thay trước khi tới object thật. Có sẵn «lazy var», «LazyVStack», «AsyncImage»']], 'Bảy pattern ghép các phần với nhau')}

Mười một pattern còn lại lo việc **chia việc và báo tin**:

${grid('Pattern|Dùng khi, và Swift có sẵn gì', [
  [`**Chain of Responsibility**, ${to('chain-2', 'chương 20')}`, 'Nhiều nơi có thể nhận một việc, ai nhận được thì làm. Có sẵn responder chain và «onKeyPress»'],
  [`**Command**, ${to('command-2', 'chương 19')}`, 'Cần hoàn tác, xếp hàng hay lưu lại một việc. Có sẵn «UndoManager», việc đơn giản thì chỉ cần một closure'],
  [`**Interpreter**, ${to('it-gap-5', 'chương 22')}`, 'Luật là dữ liệu gửi từ ngoài vào, app đọc rồi tính. Viết bằng «indirect enum» và một hàm đọc cây'],
  [`**Iterator**, ${to('swift-co-san-2', 'chương 21')}`, 'Duyệt dữ liệu mà không cần biết nó được cất thế nào. Có sẵn «for-in», «Sequence», «AsyncSequence»'],
  [`**Mediator**, ${to('it-gap-4', 'chương 22')}`, 'Các phần trên một màn hình cứ gọi chéo nhau. Không có sẵn, view model thường làm luôn việc này'],
  [`**Memento**, ${to('command-3', 'chương 19')}`, 'Chụp lại trạng thái để sau này quay về. Trạng thái là struct thì chỉ cần gán vào một mảng'],
  [`**Observer**, ${to('observer-2', 'chương 18')}`, 'Dữ liệu đổi thì nhiều nơi phải biết. Có sẵn «@Observable», «NotificationCenter» và KVO'],
  [`**State**, ${to('state-2', 'chương 16')}`, 'Object chỉ được đổi theo những đường có sẵn. Viết bằng «enum» mang dữ liệu và một câu «switch»'],
  [`**Strategy**, ${to('strategy-2', 'chương 15')}`, 'Một việc có nhiều cách làm, chọn lúc đang chạy. Có sẵn ở «sorted(by:)» và «dateDecodingStrategy»'],
  [`**Template Method**, ${to('strategy-4', 'chương 15')}`, 'Quy trình cố định, chỉ vài bước khác nhau. Có sẵn ở «viewWillAppear» và các hàm cùng nhóm'],
  [`**Visitor**, ${to('swift-co-san-5', 'chương 21')}`, 'Thêm phép tính mới mà không sửa các kiểu có sẵn. Dùng «enum» với «switch», còn thư viện của Swift có «SyntaxVisitor»']], 'Mười một pattern chia việc và báo tin')}

<p>Vài cái tên bạn gặp suốt khi đọc dự án iOS lại không nằm trong 23 pattern này, vì chúng tới từ nguồn khác. Đó là delegate ở ${to('delegate-2', 'chương 17')}, dependency injection ở ${to('dependency-injection-2', 'chương 6')}, coordinator ở ${to('coordinator-2', 'chương 25')} và repository ở ${to('repository-3', 'chương 26')}.</p>`],
      v: catalog('Bấm một pattern để xem khung của nó', {
        'Tạo object': [
          ['Factory Method', 'factory-3', 3, 'Tới lúc cần, SwiftUI gọi một hàm «make…» và bạn trả về object.', 'sdk=SwiftUI . map=MKMapView / . view=HotelMap .', 'sdk>view makeUIView; view>map tạo', { hot: 'view' }],
          ['Abstract Factory', 'factory-4', 3, 'Một kiểu có nhiều hàm «make…» đi thành bộ. App chọn bộ đúng một lần.', 'app xuong=DemoKit / that1=DemoStore that2=DemoPayment', 'app>xuong chọn; xuong>that1 tạo; xuong>that2 tạo', { hot: 'xuong' }],
          ['Builder', 'builder-3', 3, 'Nhiều lời gọi thêm từng phần, rồi một lời gọi cuối mới ráp thành object.', 'man=Màn_lọc . net=URL / . xuong=RoomQuery .', 'man>xuong thêm từng phần; xuong>net ráp lại', { hot: 'xuong' }],
          ['Prototype', 'swift-co-san-4', 2, 'Struct thì chỉ cần gán. Class thì phải viết hàm chép, và dễ quên chép object nằm bên trong.', 'hop1=Đơn_cũ hop2=Đơn_mới', 'hop1>hop2 chép', { hot: 'hop2' }],
          ['Singleton', 'singleton-2', 2, 'Có «static let shared» và một «private init». Nơi nào cũng gọi thẳng được nên khó thay khi test.', 'man1=Đăng_nhập man2=Giỏ_hàng man3=Trang_chủ / . hop=SessionStore .', 'man1>hop; man2>hop .shared; man3>hop', { hot: 'hop' }]],
        'Ghép các phần': [
          ['Adapter', 'adapter-2', 3, 'Một kiểu của app gọi SDK bên trong, rồi dịch tên hàm, đơn vị và mã lỗi.', 'man=PayButton o=Payment / sdk=VendorPay that=VendorAdapter', 'man>o gọi; that~o; that>sdk dịch', { hot: 'that' }],
          ['Bridge', 'it-gap-1', 1, 'Nhóm loại tin giữ một thuộc tính là kênh gửi. Bên nào cũng thêm kiểu mới được mà bên kia không đổi.', 'thu=Notice o=Channel / that1=Email that2=Push', 'thu>o gửi qua; that1~o; that2~o', { hot: 'o' }],
          ['Composite', 'composite-2', 2, 'Kiểu nhóm chứa một mảng phần tử có cùng protocol với chính nó.', '. ds1=Cả_đoàn . / phong1=Phòng_101 phong2=Phòng_201 ds2=Nhóm_nhỏ', 'ds1>phong1; ds1>phong2 cùng một câu hỏi; ds1>ds2', { hot: 'ds1' }],
          ['Decorator', 'decorator-2', 2, 'Lớp bọc có đúng protocol của object bên trong. Nó chuyển lời gọi vào và làm thêm một việc trước hoặc sau đó.', 'man boc1=LoggedAPI / api=RealAPI boc2=CachedAPI', 'man>boc1 gọi; boc1>boc2 ghi rồi chuyển; boc2>api chưa có thì hỏi', { hot: 'boc1 boc2' }],
          ['Facade', 'facade-2', 2, 'Vài hàm dễ gọi đứng trước một nhóm object phải gọi đúng thứ tự.', 'man quay=BookingDesk . / that1=Giữ_phòng that2=Trả_tiền that3=Gửi_email', 'man>quay gọi; quay>that1; quay>that2; quay>that3', { hot: 'quay' }],
          ['Flyweight', 'it-gap-2', 0, 'Một kho giữ object dùng chung. Hỏi cùng một tên thì nhận về cùng một object.', 'map1=Ghim_1 map2=Ghim_2 map3=Ghim_2000 / . file=Một_ảnh_ghim .', 'map1>file; map2>file dùng chung; map3>file', { hot: 'file' }],
          ['Proxy', 'proxy-2', 1, 'Nhìn từ ngoài giống hệt object thật, nhưng nó tự quyết định khi nào tạo hoặc có cho gọi không.', 'ds . that=RoomPhoto / . boc=PhotoProxy .', 'ds>boc show(); boc>that lần đầu mới tạo', { hot: 'boc' }]],
        'Chia việc': [
          ['Chain of Responsibility', 'chain-2', 2, 'Một mảng các phần nhận. Phần này trả về «nil» thì tới phần kế tiếp.', 'thu=Link o1=PhotoLinks / o3=Trang_chủ o2=RoomLinks', 'thu>o1 hỏi; o1>o2 không nhận; o2>o3 không nhận', { hot: 'o1' }],
          ['Command', 'command-2', 3, 'Mỗi việc là một giá trị có tên và hàm chạy, nên xếp được vào mảng.', 'view=Nút_bấm thu=AddNight / ds=Lịch_sử hop=Đơn_nháp', 'view>thu tạo; thu>hop sửa; ds>thu giữ', { hot: 'thu' }],
          ['Interpreter', 'it-gap-5', null, 'Một cây điều kiện, kèm một hàm đi từ gốc xuống để ra kết quả.', '. luat=allows . / tep1=Từ_3_đêm . tep2=Không_phải_suite', 'luat>tep1 hỏi; luat>tep2 hỏi', { hot: 'luat', name: { luat: 'Tất cả' } }],
          ['Iterator', 'swift-co-san-2', 3, 'Hàm «next()» đưa ra từng phần tử, hết thì trả về «nil». Viết «for-in» là đang dùng nó.', 'tep=for-in . ds=Stay / . hop=Days .', 'tep>hop next(); ds>hop tạo', { hot: 'hop' }],
          ['Mediator', 'it-gap-4', 0, 'Mỗi phần chỉ giữ một object ở giữa, không phần nào giữ phần nào.', 'view1=Số_khách ctrl=BookingForm view2=Giường_phụ / . view3=Nút_Đặt .', 'view1>ctrl báo; ctrl>view2 cập nhật; ctrl>view3', { hot: 'ctrl' }],
          ['Memento', 'command-3', 1, 'Trước mỗi lần sửa thì cất một bản chụp vào mảng. Lùi lại là lấy bản cuối ra gán vào.', 'hop=Đơn_đang_sửa ds=Các_bản_chụp', 'hop>ds chụp; ds>hop trả lại', { hot: 'ds' }],
          ['Observer', 'observer-2', 3, 'Nơi phát tin giữ danh sách người nghe và báo cho tất cả, không cần biết họ là kiểu gì.', '. loa=BookingNews . / view1=Huy_hiệu view2=Danh_sách view3=Điểm_thưởng', 'loa>view1; loa>view2 báo; loa>view3', { hot: 'loa' }],
          ['State', 'state-2', 2, 'Một «enum» mang dữ liệu, kèm câu «switch» nói từ trạng thái này đi được tới đâu.', 'phong1=Đang_giữ . phong3=Đang_ở / . phong2=Đã_trả_tiền .', 'phong1>phong2 trả tiền; phong2>phong3 nhận phòng', { hot: 'phong2' }],
          ['Strategy', 'strategy-2', 3, 'Cách làm là một thuộc tính hay tham số. Gán cách khác vào là đổi kết quả.', 'hop=Quote o=PriceRule / luat1=Normal luat2=Holiday', 'hop>o giữ một cách; luat1~o; luat2~o', { hot: 'o' }],
          ['Template Method', 'strategy-4', 2, 'Hàm «final» ở class cha gọi xuống vài hàm, và class con ghi đè đúng những hàm đó.', 'tep1=Receipt tep2=CompanyReceipt', 'tep2~tep1 kế thừa; tep1>tep2 gọi footer()', { hot: 'tep1' }],
          ['Visitor', 'swift-co-san-5', 1, 'Một kiểu có đủ một hàm cho từng loại phần tử. Với «enum» thì nó chỉ còn là một câu «switch».', '. luat=Tính_tổng . / phong=Một_phòng . ds=Một_nhóm', 'phong>luat accept; ds>luat accept', { hot: 'luat' }]]
      }, 'Số sao do Refactoring.Guru chấm, nhiều nhất là 3.') },
    { t: 'Chọn cách chia app theo điều đang gây khó', s: 'Cách chia app', g: 't', src: ['ap-mvc', 'mf-pm', 'ms-mvvm', 'kh-coord', 'an-arch', 'tca-faq', 'ub-clean', 'ob-viper'], d: [`
Tám cái tên dưới đây trả lời những câu hỏi khác nhau, nên một app có thể dùng vài cái cùng lúc. App ở chương 32 dùng MVVM cho từng màn, «Flow» lo đường đi, còn repository lo dữ liệu.

${grid('Cách chia|Hợp khi|Cái giá', [
  [`**MVC**, ${to('mvc-2', 'chương 23')}`, 'Màn ít quyết định, chủ yếu nối dữ liệu với nhãn và nút', 'Controller dài dần nếu không rút bớt việc ra'],
  [`**MVP**, ${to('mvvm-4', 'chương 24')}`, 'Màn UIKit cần test được phần quyết định', 'Mỗi màn thêm một protocol cho view'],
  [`**MVVM**, ${to('mvvm-2', 'chương 24')}`, 'Màn tải dữ liệu, kiểm biểu mẫu hay có nhiều trạng thái', 'View model cũng phình ra được như controller'],
  [`**MVVM-C**, ${to('coordinator-4', 'chương 25')}`, 'Nhiều đường dẫn tới một màn, hoặc phải mở từ link', 'Thêm một object lo đường đi cho mỗi luồng'],
  [`**Repository**, ${to('repository-3', 'chương 26')}`, 'Dữ liệu ở cả server và máy, hoặc nhiều màn cùng đọc', 'Thêm DTO và hàm đổi sang kiểu của app'],
  [`**Một chiều, TCA**, ${to('mot-chieu-3', 'chương 27')}`, 'Nhiều chuyện xảy ra cùng lúc, lỗi khó làm lại được', 'Viết dài hơn, cả đội phải theo một khuôn'],
  [`**Clean Architecture**, ${to('clean-viper-2', 'chương 28')}`, 'Nhiều luật riêng cần sống lâu, nhiều người cùng sửa', 'Một thay đổi nhỏ đi qua ba bốn tệp'],
  [`**VIPER**, ${to('clean-viper-4', 'chương 28')}`, 'Chủ yếu là khi dự án bạn vào đang dùng nó', 'Năm vai cho mỗi màn hình']], 'Tám cách chia app, hợp khi nào và cái giá phải trả')}

Khi chưa biết chọn gì, bạn bắt đầu bằng MVVM với một protocol gọi server. Gặp đúng khó khăn ở cột giữa thì hãy thêm phần tiếp theo, như màn thứ hai cần cùng dữ liệu thì thêm repository.

# Đổi cả app sang một cách chia mới chỉ vì nó đang được nhắc tới nhiều thì khách không được lợi gì. Hãy đổi từng màn, bắt đầu từ màn đang hay sinh lỗi nhất.`],
      v: catalog('Cùng màn đặt phòng, chia theo sáu cách', { '': [
        ['MVC', 'mvc-2', [['Ai quyết định hiện gì', 'Controller'], ['Nó có biết view không', 'Có, gán thẳng']], 'Controller đứng giữa. Nó đọc model rồi gán chữ cho từng nhãn.', 'view=View . model=Booking / . ctrl .', 'view>ctrl chạm; ctrl>view gán chữ; ctrl>model hỏi', { hot: 'ctrl' }],
        ['MVP', 'mvvm-4', [['Ai quyết định hiện gì', 'Presenter'], ['Nó có biết view không', 'Có, qua protocol']], 'Presenter ra lệnh cho view qua một protocol, nên test đưa được view giả vào.', 'view=View . model=Booking / . vm=Presenter .', 'view>vm chạm; vm>view show(); vm>model hỏi', { hot: 'vm' }],
        ['MVVM', 'mvvm-2', [['Ai quyết định hiện gì', 'View model'], ['Nó có biết view không', 'Không']], 'View model chỉ đổi trạng thái của chính nó, còn view tự đọc rồi vẽ lại.', 'view=View . model=Booking / . vm=BookingModel .', 'view>vm gọi, rồi đọc; vm>model hỏi', { hot: 'vm' }],
        ['MVVM-C', 'coordinator-4', [['Ai quyết định hiện gì', 'View model'], ['Ai mở màn khác', 'Coordinator']], 'Vẫn là MVVM, thêm một object lo đường đi. Màn hình chỉ báo chuyện vừa xảy ra.', 'view=View vm=BookingModel / chi=Coordinator model=Booking', 'view>vm gọi, rồi đọc; vm>model hỏi; view>chi vừa đặt xong', { hot: 'chi' }],
        ['Một chiều', 'mot-chieu-3', [['Ai quyết định hiện gì', 'Reducer'], ['Nó có biết view không', 'Không']], 'View gửi action vào store. Chỉ reducer được đổi state, và mọi thay đổi đều đi qua đó.', 'view=View . kho=Store / . hop=Reducer .', 'view>kho action; kho>hop state, action; hop>kho state mới', { hot: 'hop' }],
        ['VIPER', 'clean-viper-4', [['Ai quyết định hiện gì', 'Presenter'], ['Ai mở màn khác', 'Router']], 'Presenter nhờ interactor làm việc và nhờ router mở màn khác. Mỗi vai là một kiểu riêng.', 'view=View vm=Presenter hop=Interactor / . chi=Router model=Entity', 'view>vm chạm; vm>hop nhờ; hop>model hỏi; vm>chi mở màn', { hot: 'vm' }]]
      }, 'Bấm từng cách rồi so xem phần nào biết phần nào.') },
    { t: 'Thấy dấu hiệu này thì xem lại chương nào', s: 'Dấu hiệu trong code', g: 't', src: ['smell', 'sm-shotgun', 'sm-divergent', 'sm-primitive', 'sm-switch', 'sm-middle', 'sm-spec', 'metz'], d: [`
Lúc review hoặc sửa code cũ, bạn dò cột đầu để tìm đúng chuyện đang gặp. Có tên rồi thì nói với đồng đội ngắn hơn, và tra thêm cũng dễ hơn.

${grid('Bạn thấy|Tên gọi|Cách gỡ', [
  ['Một yêu cầu nhỏ phải sửa nhiều tệp', 'Shotgun surgery', `Gom phần hay đổi về một nơi, ${to('code-kho-sua-1', 'chương 2')}`],
  ['Yêu cầu nào cũng sửa vào cùng một tệp', 'Divergent change', `Tách theo người xin thay đổi, ${to('solid-soi-2', 'chương 3')}`],
  ['Một «switch» chép ở nhiều nơi', 'Switch lặp lại', `Gom về một factory, hoặc đưa vào «enum», ${to('factory-2', 'chương 8')}`],
  ['Đưa nhầm hai chuỗi mà vẫn build', 'Primitive obsession', `Cho mỗi loại dữ liệu một kiểu riêng, ${to('phong-van-5', 'chương 31')}`],
  ['Nhiều biến Bool chồng chéo', 'Trạng thái vô lý', `Một «enum» mang dữ liệu, ${to('state-2', 'chương 16')}`],
  ['View controller dài hàng trăm dòng', 'Massive view controller', `Rút dần từng việc, có test giữ, ${to('sua-dan-4', 'chương 30')}`],
  ['Đóng màn mà object vẫn còn', 'Retain cycle', `Viết «weak» ở một chiều, ${to('delegate-3', 'chương 17')}`],
  ['Chạy riêng thì xanh, chạy chung thì đỏ', 'Global state', `Nhận object qua «init», ${to('singleton-3', 'chương 7')}`],
  ['Sửa class cha làm class con tính sai', 'Fragile base class', `Ghép các phần nhỏ thay cho kế thừa, ${to('ghep-thay-ke-thua-3', 'chương 5')}`],
  ['Kiểu chỉ chuyển tiếp lời gọi', 'Middle man', `Gỡ bỏ, gọi thẳng, ${to('bo-bot-1', 'chương 29')}`],
  ['Phần viết sẵn mà chưa ai dùng', 'Speculative generality', `Xoá, cần thì viết lại sau, ${to('bo-bot-2', 'chương 29')}`],
  ['Hàm chung có quá nhiều tham số', 'Gộp sai', `Chép lại từng nơi, rồi mới gộp phần thật sự giống, ${to('bo-bot-4', 'chương 29')}`]], 'Mười hai dấu hiệu trong code, tên gọi, cách gỡ và chương đã dạy')}

! Dấu hiệu chỉ gợi ý nơi cần xem kỹ, chưa phải là lỗi. Một tệp dài mà cả năm không ai sửa thì để yên cũng không sao, như chương 2 đã nói.`],
      v: talk('Nói tên và cách gỡ trước khi mở đáp án', [
        ['Thêm phòng gia đình mà phải sửa bốn tệp ở bốn nơi.', ['Tên là shotgun surgery', 'Gom mọi điều về một loại phòng vào một nơi, như «enum» hoặc một struct'], 'code-kho-sua-1'],
        ['Hàm nhận tên khách rồi mã phòng, cả hai là «String». Có người truyền ngược mà vẫn build.', ['Tên là primitive obsession', 'Cho mã phòng một kiểu riêng, truyền ngược là build đỏ'], 'phong-van-5'],
        ['Đơn vừa có «isPaid» vừa có «isCancelled», và có lúc cả hai cùng đúng.', ['Hai biến Bool cho ra bốn tổ hợp, trong đó có tổ hợp vô nghĩa', 'Đổi thành một «enum», mỗi trạng thái mang dữ liệu của nó'], 'state-2'],
        ['Chạy riêng bài test nào cũng xanh, chạy cả bộ thì có bài đỏ.', ['Các bài cùng sửa một dữ liệu dùng chung, tức là global state', 'Cho kiểu nhận object qua «init», mỗi bài test tạo bản riêng'], 'singleton-3'],
        ['Đóng màn chọn ngày rồi mà «deinit» không in ra dòng nào.', ['Hai object giữ mạnh lẫn nhau, tức là retain cycle', 'Viết «weak var delegate», hoặc «[weak self]» trong closure'], 'delegate-3'],
        ['«RoomManager» có mười hàm, hàm nào cũng gọi đúng một hàm của «RoomAPI».', ['Tên là middle man', 'Gỡ nó đi và gọi thẳng, trừ khi nó dịch, chặn hay ghi lại điều gì'], 'bo-bot-1'],
        ['Một protocol chỉ có một kiểu làm theo, và test cũng dùng đúng kiểu đó.', ['Tên là speculative generality', 'Bỏ protocol, trừ khi nó đảo chiều phụ thuộc giữa hai tầng hoặc là protocol của delegate'], 'bo-bot-2'],
        ['Hàm «row» dùng chung có năm tham số Bool, mỗi màn gọi một kiểu.', ['Đây là một lần gộp sai', 'Chép lại vào từng nơi, xoá nhánh không dùng, rồi mới gộp phần thật sự giống'], 'bo-bot-4']],
        undefined, 'Tự nói tên và cách gỡ, rồi hãy mở ý chính ra so.') },
    { t: 'Tra một từ và xem nó được dạy ở đâu', s: 'Thuật ngữ', g: 't', src: ['mf-di', 'mf-double', 'mf-dto', 'ob-viper'], d: [`
Ô tra gom mọi từ đã được giải nghĩa trong khoá. Gõ vài chữ để lọc, không cần gõ dấu. Bấm vào số chương thì về đúng bước dạy từ đó.

Bảng này dành cho những từ nghe gần giống nhau nên hay bị dùng lẫn:

${grid('Những từ hay lẫn|Khác nhau ở đâu', [
  ['Dependency injection, dependency inversion', `Một bên là cách đưa object vào từ ngoài. Bên kia là nguyên tắc nói ai được biết ai. Xem ${to('solid-ld-5', 'chương 4')}`],
  ['Coupling, cohesion', `Coupling đo mức dính **giữa** các phần, nên thấp thì tốt. Cohesion đo mức liên quan **trong** một phần, nên cao thì tốt. Xem ${to('code-kho-sua-2', 'chương 2')}`],
  ['Stub, spy, mock', `Stub chỉ trả lời sẵn. Spy còn ghi lại đã bị gọi thế nào. Mock được dặn trước, gọi khác đi là hỏng. Xem ${to('dependency-injection-3', 'chương 6')}`],
  ['Factory method, abstract factory', `Một bên là một hàm tạo một object. Bên kia là một kiểu tạo cả bộ. Xem ${to('factory-4', 'chương 8')}`],
  ['Template method, hook', `Template method là hàm giữ thứ tự các bước. Hook là bước được phép ghi đè. Xem ${to('strategy-4', 'chương 15')}`],
  ['Coordinator, router, wireframe', `Cùng lo việc mở màn hình, tên đổi theo từng dự án. Wireframe là tên trong bài gốc về VIPER. Xem ${to('clean-viper-4', 'chương 28')}`],
  ['DTO, model, entity', `DTO chép đúng JSON của server. Model là dữ liệu và luật của app. Entity là phần model chung nhất, tên dùng trong Clean Architecture. Xem ${to('clean-viper-2', 'chương 28')}`],
  ['Side effect, effect', `Side effect là việc chạm ra ngoài, như gọi server. Effect là phần việc đó khi reducer trả ra cho store chạy. Xem ${to('mot-chieu-4', 'chương 27')}`]], 'Tám nhóm từ hay bị dùng lẫn và điểm khác nhau')}`],
      v: terms('Tra nhanh một thuật ngữ') },
    { t: 'Đọc code thật và học tiếp phần nào', s: 'Đọc và học tiếp', g: 't', src: ['oss-ice', 'oss-ks', 'oss-iso', 'gof', 'metz'], d: [`
Bước tiếp theo là nhận ra những pattern này trong code của người khác. Ba app dưới đây mở mã nguồn, và trang giới thiệu nói rõ chúng được viết thế nào:

${grid('App|Viết theo kiểu|Nên mở trước', [
  ['Ice Cubes', 'SwiftUI, phần lớn là MVVM, chia thành nhiều package', '«Router.swift», nơi giữ mảng «path» giống «Flow» ở chương 32'],
  ['Kickstarter', 'View model nhận sự kiện vào, cho kết quả ra, có rất nhiều test', 'Thư mục «Library/ViewModels»'],
  ['isowords', 'TCA cho cả app, app và server chia thành 86 module', '«Package.swift», để xem các module dựa vào nhau ra sao']], 'Ba app iOS mã nguồn mở, cách viết và tệp nên mở trước')}

<p>Đừng đọc hết. Bạn chọn một nút bấm rồi lần theo nó, như đã làm ở ${to('clean-viper-6', 'chương 28')}. Sau đó mở lại app của mình, chọn màn hay phải sửa nhất và tách nó theo từng bước ở ${to('sua-dan-4', 'chương 30')}.</p>

Muốn tra thêm thì đây là những nguồn được dùng nhiều nhất khi viết khoá này:

${grid('Nguồn|Có gì', [
  ['<a href="https://refactoring.guru/design-patterns/swift">Refactoring.Guru</a>', 'Từng pattern kèm sơ đồ và code mẫu Swift, cùng danh sách các dấu hiệu code có vấn đề'],
  ['<a href="https://developer.apple.com/documentation/swiftui/model-data">Apple, Model data</a>', 'Cách Apple khuyên giữ dữ liệu trong SwiftUI'],
  ['<a href="https://docs.swift.org/swift-book/documentation/the-swift-programming-language/protocols/">Sách của Swift, phần Protocols</a>', 'Delegate, extension và những phần của ngôn ngữ mà pattern nào cũng dùng tới'],
  ['<a href="https://martinfowler.com/bliki/">Martin Fowler</a>', 'Bài ngắn về YAGNI, code smell, repository, bản giả trong test'],
  ['<a href="https://sandimetz.com/blog/2016/1/20/the-wrong-abstraction">Sandi Metz</a>', 'Vì sao chép lại còn rẻ hơn gộp sai, và cách gỡ một lần gộp sai']], 'Năm nguồn chính của khoá')}

<p>Trong trang này còn vài khoá đi tiếp được ngay. Gặp lỗi về «Sendable» hay «@MainActor» khi tách code thì học ${over('swift-concurrency', 'bat-dau-1', 'Swift Concurrency')}. Muốn hiểu phần gọi mạng nằm sau repository thì học ${over('networking', 'bat-dau-1', 'Mạng máy tính')}. Còn phỏng vấn có vòng thiết kế cả một tính năng, từ app tới server, thì học ${over('system-design', 'bat-dau-1', 'System design cho dev mobile')}.</p>`],
      v: ['sorter', { title: 'Hiểu đúng hay hiểu nhầm?', ask: 'Câu này đúng hay là một hiểu nhầm hay gặp?', yes: 'Đúng', no: 'Hiểu nhầm', items: [
        { txt: 'Swift có closure và «enum» rồi, nên học tên pattern là thừa.', yes: false, why: 'Code ngắn đi nhưng vấn đề thì vẫn còn. Đồng đội và người phỏng vấn vẫn gọi chúng bằng tên cũ.' },
        { txt: 'Màn này dùng MVVM, màn chỉ hiện chữ thì viết thẳng trong View cũng được.', yes: true, why: 'Mỗi màn chọn theo số quyết định nó phải ra. Cả app không cần giống hệt nhau.' },
        { txt: 'Singleton thì lúc nào cũng xấu.', yes: false, why: 'Có một object dùng chung là chuyện bình thường. Khó là khi nơi nào cũng tự gọi «.shared», nên test không thay được.' },
        { txt: 'Class nào cũng cần một protocol đi kèm để test được.', yes: false, why: 'Protocol đáng viết khi có bản thứ hai, kể cả bản giả. Kiểu chỉ tính toán thì test dùng luôn bản thật.' },
        { txt: 'Chép lại vài dòng ở hai nơi có khi tốt hơn gộp chung quá sớm.', yes: true, why: 'Sandi Metz viết rằng chép lại rẻ hơn nhiều so với gộp sai. Đợi thấy rõ phần nào thật sự giống rồi hãy gộp.' },
        { txt: 'MVC, MVVM rồi Clean Architecture là ba bậc, app lớn lên thì phải leo dần.', yes: false, why: 'Chúng giải quyết những khó khăn khác nhau. Màn nào chưa gặp khó khăn đó thì chưa cần đổi.' },
        { txt: 'Trước khi tách một màn hình cũ, nên có test ghi lại nó đang chạy thế nào.', yes: true, why: 'Không có test thì bạn không biết mình vừa đổi cấu trúc hay vừa đổi luôn kết quả.' },
        { txt: 'Nhớ đủ 23 định nghĩa là qua được vòng phỏng vấn.', yes: false, why: 'Người hỏi muốn nghe bạn gặp vấn đề gì, chọn thế nào và cái giá ra sao. Hai ba ví dụ của chính bạn có ích hơn 23 định nghĩa.' }] }] },
    { t: 'Khoá này đã kiểm những gì, và chưa kiểm gì', s: 'Đã kiểm gì', g: 't', src: ['chay'], d: [
      () => { const all = AUDIT.every(), [got, goals] = AUDIT.goals(), apart = AUDIT.apart().length; return `Trước khi tin một khoá học, bạn nên biết nó được kiểm bằng cách nào. Đây là kết quả lần soát cuối, tháng 12/2026:

${grid('Phần|Kết quả|Kiểm bằng gì', [
  ['**Nguồn**', `${all.filter(x => x.s.src?.length).length} trên ${all.length} bước có ghi nguồn`, 'Máy soát từng bước. Nguồn nào cũng được mở ra đọc trước khi ghi vào'],
  ['**Code**', `${SNIPPETS.length - apart} trên ${SNIPPETS.length} đoạn cho đúng kết quả ghi trong bài`, 'Chạy bằng Swift 6.4 trên cả Linux lẫn macOS, thử cả hai kiểu dự án là app mới và chương trình thường. Riêng gói ở bước 28.5 thì dựng tay'],
  ['**Mục tiêu**', `${got} trên ${goals} mục tiêu có câu ôn hoặc bài tập`, 'Máy soát từng chương'],
  ['**Từ mới**', 'Từ tiếng Anh nào cũng được dạy trước khi dùng', 'Máy đọc cả khoá theo đúng thứ tự học'],
  ['**Hình**', 'Hình nào cũng có lời tả bằng chữ', 'Máy bấm từng nút rồi xem lời tả có đổi theo'],
  ['**Giao diện**', 'Không lỗi, không trang nào phải cuộn ngang', 'Năm cỡ màn hình, trên Chrome và trên Safari 15.4, 16.4'],
  ['**Truy cập**', 'Không còn lỗi nào mà máy bắt được', 'Đo độ rõ của chữ, rồi đi hết từng chương bằng bàn phím, ở nền sáng và nền tối']], 'Bảy phần đã kiểm, kết quả và cách kiểm')}

Có những điều chưa kiểm được, và bạn nên biết trước khi tin hẳn:

- **${apart} đoạn code chưa chạy trong app thật.** Phần lớn là màn hình SwiftUI và UIKit. Máy đã dựng thử chúng với SDK của iPhone và không thấy lỗi, nhưng chưa ai mở lên xem. Riêng đoạn viết bằng TCA thì mới được đối chiếu với tài liệu. Danh sách ở ngay dưới.
- **Khoá tự chấm.** Bên viết cũng là bên kiểm, chưa có ai khác chấm lại từ đầu.
- **Chưa đo được người học.** Chưa ai học hết khoá rồi đi phỏng vấn, nên chưa biết học xong thật sự làm được tới đâu.
- **Có lời khuyên chỉ là lựa chọn của khoá**, như khi nào thì thêm repository hay coordinator. Nhiều đội giỏi làm khác, và đội bạn có quy ước rồi thì cứ theo quy ước đó.
- **Trình đọc màn hình** thì chưa có người dùng thật nào thử giúp.`; },
      () => AUDIT.folds()],
      v: ['sorter', { title: 'Điều này đã được kiểm chưa?', ask: 'Khoá đã kiểm được điều này, hay chưa?', yes: 'Đã kiểm', no: 'Chưa kiểm', items: [
        { txt: 'Chạy đoạn tính giá ở chương 15 thì ra đúng những dòng in dưới nó.', yes: true, why: 'Máy chép đúng những gì nút Sao chép đưa ra, chạy thử rồi so từng chữ.' },
        { txt: 'Màn đặt phòng viết bằng SwiftUI ở chương 32 hiện đúng trên iPhone thật.', yes: false, why: 'Đoạn này đã dựng được với SDK của iPhone, nhưng chưa ai mở lên xem. Phần tính toán của app thì đã chạy, kể cả các bài test.' },
        { txt: 'Câu “chép lại rẻ hơn gộp sai” đúng là ý của Sandi Metz.', yes: true, why: 'Nguồn ghi ở cuối bước đã được mở ra đọc. Bạn bấm vào đó là tới đúng bài gốc.' },
        { txt: 'Học xong khoá này thì phỏng vấn đậu.', yes: false, why: 'Chưa có ai học hết rồi đi phỏng vấn để mà biết. Máy chỉ kiểm được rằng mục tiêu nào cũng có câu ôn hoặc bài tập.' },
        { txt: 'MVVM là cách chia hợp nhất cho app của bạn.', yes: false, why: 'Khoá khuyên bắt đầu bằng MVVM vì có ít thứ phải học thêm. Hợp hay không thì phải nhìn vào những màn hay sinh lỗi của chính app đó.' },
        { txt: 'Mở bằng điện thoại thì không trang nào phải cuộn ngang.', yes: true, why: 'Máy mở từng trang ở năm cỡ màn hình rồi đo bề rộng.' }] }] }
  ],
  quiz: []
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
Gỡ xong mới thấy phần chung thật là bảng giá ngày lễ, vì app và quầy luôn đổi nó cùng lúc. Đối tác không dùng tới nó nên đứng riêng. Hàm cũ gộp cả ba lại chỉ vì trông giống nhau.`,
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
  ex('Viết test cho màn hình mà chưa đụng tới init', [MID, 1], `
Màn «CheckoutController» được vẽ trong một tệp giao diện cũ (storyboard), và UIKit tự tạo nó lúc app chạy. Muốn đưa thêm tham số vào «init» thì phải sửa mọi nơi mở màn này, nên hôm nay bạn **để yên** «init». Hàm «pay» gọi thẳng SDK trừ tiền thật, và chạy thử là chương trình dừng. Mở một lối nhỏ để thử được cả hai câu trả lời của ngân hàng.`,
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
    init() {}  // dự án mới cần dòng này cho class con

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
Bản đề bài bật ngay bảng giá mới nên khách ở 7 đêm trả thừa. Viết lại «SafeSwitch» để khách nhận giá cũ cho tới khi hai bản khớp nhau **3 lần**, sau đó mới chuyển sang bản mới. Chỉ cần lệch một lần là ở hẳn lại bản cũ, vì bảng giá mới đang có lỗi và phải có người sửa.`,
    'Giữ một biến đếm số lần khớp, và một biến nhớ đã từng lệch hay chưa.', `
Dãy đầu chưa có đơn 7 đêm nào nên khớp ba lần là chuyển, và đơn 7 đêm tới sau đó sẽ bị tính sai. Số lần khớp chỉ cho biết những đơn **đã gặp** là ổn. Mốc 7 đêm vẫn phải có characterization test canh riêng, hai cách bù cho nhau.`,
    swift({ title: 'Đề bài', run: '2 đêm 1.600.000đ, bản mới\n3 đêm 2.400.000đ, bản mới\n4 đêm 3.200.000đ, bản mới\n5 đêm 4.000.000đ, bản mới\ndãy có đơn 7 đêm:\n2 đêm 1.600.000đ, bản mới\n7 đêm 5.600.000đ, bản mới\n3 đêm 2.400.000đ, bản mới\n4 đêm 3.200.000đ, bản mới\n5 đêm 4.000.000đ, bản mới' })`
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

func run(_ stays: [Int]) {
    var prices = SafeSwitch()
    for nights in stays {
        let total = prices.total(nights)
        print("\(nights) đêm \(vnd(total)), \(prices.source)")
    }
}
run([2, 3, 4, 5])
print("dãy có đơn 7 đêm:")
run([2, 7, 3, 4, 5])`,
    swift({ title: 'Lời giải', run: '2 đêm 1.600.000đ, bản cũ\n3 đêm 2.400.000đ, bản cũ\n4 đêm 3.200.000đ, bản cũ\n5 đêm 4.000.000đ, bản mới\ndãy có đơn 7 đêm:\n2 đêm 1.600.000đ, bản cũ\n7 đêm 5.040.000đ, bản cũ\n3 đêm 2.400.000đ, bản cũ\n4 đêm 3.200.000đ, bản cũ\n5 đêm 4.000.000đ, bản cũ' })`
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
    private var hasMismatch = false
    private let needed = 3

    mutating func total(_ nights: Int) -> Int {
        let fresh = newPrice(nights)
        if matches >= needed, !hasMismatch {
            source = "bản mới"
            return fresh
        }
        let known = oldPrice(nights)
        if known == fresh {
            matches += 1
        } else {
            hasMismatch = true  // phải có người sửa
        }
        return known
    }
}

func run(_ stays: [Int]) {
    var prices = SafeSwitch()
    for nights in stays {
        let total = prices.total(nights)
        print("\(nights) đêm \(vnd(total)), \(prices.source)")
    }
}
run([2, 3, 4, 5])
print("dãy có đơn 7 đêm:")
run([2, 7, 3, 4, 5])`)
],
'phong-van': [
  ex('Không cho cộng tiền đô với tiền đồng', [MID, 0], `
Tiền phòng tính bằng đồng, còn vé tham quan của hãng nước ngoài tính bằng đô la. Cộng thẳng thì ra 1.600.040đ, và không ai báo lỗi. Sửa để **quên đổi tỉ giá thì không build được**.`,
    'Cho «Money» một tham số generic để ghi loại tiền. Hàm đổi tỉ giá chỉ có ở tiền đô.', `
Dấu «+» chỉ nhận hai số tiền cùng loại, nên muốn cộng thì phải đổi trước. Tỉ giá là tham số bắt buộc, người viết buộc phải nghĩ xem lấy nó ở đâu. Đây cũng là một ví dụ hay để kể khi được hỏi về phantom type.`,
    swift({ title: 'Đề bài', run: '1.600.040đ' })`
struct Money {
    let amount: Int

    static func + (a: Money, b: Money) -> Money {
        Money(amount: a.amount + b.amount)
    }
}

let room = Money(amount: 1_600_000)  // đồng
let tour = Money(amount: 40)         // đô la
print(vnd((room + tour).amount))`,
    swift({ title: 'Lời giải', run: '2.600.000đ' })`
enum VND {}
enum USD {}

struct Money<Currency> {
    let amount: Int

    static func + (a: Money, b: Money) -> Money {
        Money(amount: a.amount + b.amount)
    }
}
extension Money where Currency == USD {
    func inVND(rate: Int) -> Money<VND> {
        Money<VND>(amount: amount * rate)
    }
}

let room = Money<VND>(amount: 1_600_000)
let tour = Money<USD>(amount: 40)
// room + tour không build được nữa
let total = room + tour.inVND(rate: 25_000)
print(vnd(total.amount))`),
  ex('Một delegate mà hai nơi cùng cần nghe', [MID, 1], `
Khoá cửa phòng báo qua «delegate». Màn hình đang nghe thì phần ghi nhật ký cũng đăng ký, và màn hình **mất tin luôn**. Sửa «Door» để nhiều nơi cùng nghe được, mà vẫn không giữ màn hình sống mãi sau khi khách đóng nó.`,
    'Giữ một mảng, nhưng mỗi phần tử là một struct nhỏ có biến «weak» bên trong.', `
Mảng thường giữ chặt từng phần tử, nên màn hình đã đóng vẫn nằm lại trong bộ nhớ. Bọc mỗi object trong một struct có biến «weak» thì mảng không giữ ai cả. Tới đây delegate đã thành Observer, và nói được điều đó là bạn đã phân biệt được hai pattern này.`,
    swift({ title: 'Đề bài', run: 'nhật ký: mở phòng 201' })`
protocol DoorDelegate: AnyObject {
    func doorDidOpen(_ room: Int)
}

final class Door {
    weak var delegate: (any DoorDelegate)?
    func open() { delegate?.doorDidOpen(201) }
}

final class RoomScreen: DoorDelegate {
    func doorDidOpen(_ room: Int) {
        print("màn hình: mở phòng \(room)")
    }
}
final class DoorLog: DoorDelegate {
    func doorDidOpen(_ room: Int) {
        print("nhật ký: mở phòng \(room)")
    }
}

let door = Door()
let screen = RoomScreen(), log = DoorLog()
door.delegate = screen
door.delegate = log  // màn hình mất tin từ đây
door.open()`,
    swift({ title: 'Lời giải', run: 'màn hình: mở phòng 201\nnhật ký: mở phòng 201\nnhật ký: mở phòng 201' })`
protocol DoorDelegate: AnyObject {
    func doorDidOpen(_ room: Int)
}

final class Door {
    private struct Weak {
        weak var value: (any DoorDelegate)?
    }
    private var listeners: [Weak] = []

    func add(_ listener: any DoorDelegate) {
        listeners.removeAll { $0.value == nil }
        listeners.append(Weak(value: listener))
    }
    func open() {
        for listener in listeners {
            listener.value?.doorDidOpen(201)
        }
    }
}

final class RoomScreen: DoorDelegate {
    func doorDidOpen(_ room: Int) {
        print("màn hình: mở phòng \(room)")
    }
}
final class DoorLog: DoorDelegate {
    func doorDidOpen(_ room: Int) {
        print("nhật ký: mở phòng \(room)")
    }
}

let door = Door()
let log = DoorLog()
var screen: RoomScreen? = RoomScreen()
if let screen { door.add(screen) }
door.add(log)
door.open()

screen = nil  // khách đóng màn hình
door.open()`),
  ex('Chỉ giữ ba ảnh vừa xem gần nhất', [HARD, 0], `
Đây là câu hỏi tiếp theo của đề tải ảnh. Bộ nhớ ảnh đang giữ hết mọi ảnh. Sửa để nó giữ **nhiều nhất ba ảnh**, đầy thì bỏ ảnh lâu nhất chưa ai xem. Xem lại một ảnh cũ thì ảnh đó được tính là vừa xem.`,
    'Giữ thêm một mảng tên theo thứ tự, ảnh vừa xem thì dời về cuối. Đầy thì bỏ phần tử đầu mảng.', `
Ảnh 101 vào trước nhất nhưng vừa được xem lại, nên ảnh 201 mới là ảnh bị bỏ. Cách này có tên là LRU (least recently used). Mỗi lần xem phải dò cả mảng để dời một tên, ba ảnh thì không đáng kể. Khi được hỏi “nếu giữ mười nghìn ảnh thì sao”, bạn nói tới danh sách liên kết đôi, kèm một dictionary trỏ từ tên ảnh tới đúng nút của nó, nên tìm và dời đều không phải dò. App iOS thật hay dùng «NSCache», nó tự bỏ bớt ảnh khi máy thiếu bộ nhớ nhưng không hứa bỏ ảnh nào trước.`,
    swift({ title: 'Đề bài', run: 'ảnh 101\n["101", "201", "301", "401"]' })`
struct PhotoMemory {
    private var photos: [String: String] = [:]
    var names: [String] { photos.keys.sorted() }

    mutating func save(_ photo: String, for name: String) {
        photos[name] = photo
    }
    mutating func photo(_ name: String) -> String? {
        photos[name]
    }
}

var memory = PhotoMemory()
for name in ["101", "201", "301"] {
    memory.save("ảnh \(name)", for: name)
}
print(memory.photo("101") ?? "chưa có")
memory.save("ảnh 401", for: "401")
print(memory.names)`,
    swift({ title: 'Lời giải', run: 'ảnh 101\n["101", "301", "401"]' })`
struct PhotoMemory {
    private var photos: [String: String] = [:]
    private var order: [String] = []  // lâu nhất đứng đầu
    private let limit = 3
    var names: [String] { photos.keys.sorted() }

    mutating func save(_ photo: String, for name: String) {
        photos[name] = photo
        touch(name)
        if order.count > limit {
            photos[order.removeFirst()] = nil
        }
    }
    mutating func photo(_ name: String) -> String? {
        guard let photo = photos[name] else { return nil }
        touch(name)
        return photo
    }
    private mutating func touch(_ name: String) {
        order.removeAll { $0 == name }
        order.append(name)
    }
}

var memory = PhotoMemory()
for name in ["101", "201", "301"] {
    memory.save("ảnh \(name)", for: name)
}
print(memory.photo("101") ?? "chưa có")
memory.save("ảnh 401", for: "401")
print(memory.names)`)
],
'du-an': [
  ex('Chặn tổng mức giảm ở 12% giá gốc', [EASY, 0], `
Khách ở 7 đêm có thẻ thành viên đang được giảm 14,5%. Kinh doanh muốn tổng các khoản giảm **không quá 12% giá gốc**. Viết thêm một luật đứng cuối mảng, không sửa «Pricing».`,
    'Tính mức thấp nhất được phép từ giá gốc, rồi trả về phần còn thiếu để lên tới mức đó.', `
Luật nhận vào cả «Stay» lẫn số tiền đang có, nên tự tính được giá gốc và biết đã giảm bao nhiêu. Nó phải đứng cuối mảng mới thấy đủ các khoản giảm trước đó. Đây là lúc thứ tự trong mảng có ý nghĩa.`,
    swift({ title: 'Đề bài', run: /✘ Test "Tổng giảm không quá 12%"/, want: '✘ Test "Tổng giảm không quá 12%" recorded an issue: Expectation failed', now: 'Trường hợp 7 đêm có thẻ ra 4.788.000đ, thấp hơn mức cho phép' })`
import Testing

extension RateRule {
    static let cap = RateRule(
        name: "giảm nhiều nhất 12%",
        change: { stay, total in 0 }  // sửa ở đây
    )
}

@Test("Tổng giảm không quá 12%", arguments: [
    (7, false, 5_040_000),
    (7, true, 4_928_000)
])
func capped(nights: Int, member: Bool, total: Int) {
    let room = Room(
        id: 201, name: "Phòng đôi", price: 800_000
    )
    let stay = Stay(
        room: room, nights: nights, isMember: member
    )
    let pricing = Pricing(
        rules: [.longStay, .member, .cap]
    )
    #expect(pricing.total(stay) == total)
}`,
    swift({ title: 'Lời giải', run: '✔ Test "Tổng giảm không quá 12%" with 2 test cases passed.\n✔ Test run with 1 test in 0 suites passed.' })`
import Testing

extension RateRule {
    static let cap = RateRule(
        name: "giảm nhiều nhất 12%",
        change: { stay, total in
            let base = stay.room.price * stay.nights
            let lowest = base * 88 / 100
            return max(0, lowest - total)
        }
    )
}

@Test("Tổng giảm không quá 12%", arguments: [
    (7, false, 5_040_000),
    (7, true, 4_928_000)
])
func capped(nights: Int, member: Bool, total: Int) {
    let room = Room(
        id: 201, name: "Phòng đôi", price: 800_000
    )
    let stay = Stay(
        room: room, nights: nights, isMember: member
    )
    let pricing = Pricing(
        rules: [.longStay, .member, .cap]
    )
    #expect(pricing.total(stay) == total)
}`),
  ex('Ghi lại mọi lần đặt phòng mà không sửa màn hình nào', [MID, 2], `
Nhóm chăm sóc khách cần biết từng lần gửi đơn, kể cả lần hỏng. Thêm phần ghi lại đó vào app mà **chỉ sửa nơi ghép**, không mở «BookingModel» hay «DemoBooking».`,
    'Viết một kiểu cũng làm theo «BookingService», bên trong giữ dịch vụ thật.', `
«BookingModel» vẫn gọi «book» như cũ và không biết có thêm một lớp ở giữa. Lỗi được ghi lại rồi ném tiếp lên, nên view model vẫn chuyển sang «failed» đúng lúc. Quên dòng «throw error» thì app không build được, vì nhánh «catch» không có «Trip» nào để trả về. Nhớ chuyển cả «key» vào trong, không thì đơn gửi lại mất mã.`,
    swift({ title: 'Đề bài', run: '["HA-201"]' })`
let demo = AppParts.demo()
let parts = AppParts(
    repository: demo.repository,
    service: demo.service  // bọc thêm ở đây
)

let room = Room(
    id: 201, name: "Phòng đôi", price: 800_000
)
await parts.bookingModel(for: room).confirm()
print(parts.trips.all.map(\.id))`,
    swift({ title: 'Lời giải', run: 'gửi đơn phòng 201 800.000đ\nserver nhận HA-201\n["HA-201"]' })`
import Foundation

struct LoggedBooking: BookingService {
    let inner: any BookingService

    func book(
        _ stay: Stay, total: Int, key: UUID
    ) async throws -> Trip {
        print(
            "gửi đơn phòng", stay.room.id, vnd(total)
        )
        do {
            let trip = try await inner.book(
                stay, total: total, key: key
            )
            print("server nhận", trip.id)
            return trip
        } catch {
            print("gửi hỏng:", error)
            throw error
        }
    }
}

let demo = AppParts.demo()
let parts = AppParts(
    repository: demo.repository,
    service: LoggedBooking(inner: demo.service)
)

let room = Room(
    id: 201, name: "Phòng đôi", price: 800_000
)
await parts.bookingModel(for: room).confirm()
print(parts.trips.all.map(\.id))`),
  ex('Đơn gửi hỏng mà vẫn hiện trong chuyến đi', [MID, 1], `
Bản này của «BookingModel» do đồng nghiệp viết. Hai bài test bắt được **hai lỗi khác nhau**. Đọc tên test, đoán xem khách đang gặp chuyện gì, rồi sửa cho cả hai cùng xanh.`,
    'Lỗi thứ nhất nằm ở thứ tự hai dòng. Lỗi thứ hai nằm ở điều kiện của «guard».', `
Chuyến đi được ghi trước khi server nhận, nên rớt mạng vẫn thấy có đơn. Còn «guard» chỉ cho gửi khi đang điền, nên hỏng một lần là nút Đặt không bao giờ chạy nữa. Cả hai lỗi chỉ lộ ra khi mạng hỏng, và đó là lúc ít ai chạy thử bằng tay.`,
    swift({ title: 'Đề bài', run: /✘ Test failedBookingLeavesNoTrip[\s\S]*✘ Test canRetryAfterFailure/, want: '✘ Test failedBookingLeavesNoTrip() recorded an issue: Expectation failed: trips.all.isEmpty\n✘ Test canRetryAfterFailure() recorded an issue: Expectation failed: trips.all.count == 1', now: 'Cả hai bài test đều đỏ' })`
import Foundation
import Observation
import Testing

@MainActor @Observable
final class BookingModel {
    enum Phase { case editing, sending, done, failed }
    private(set) var phase = Phase.editing
    private let key = UUID()
    private let service: any BookingService
    private let trips: Trips

    init(service: any BookingService, trips: Trips) {
        self.service = service
        self.trips = trips
    }

    func confirm(_ stay: Stay) async {
        guard phase == .editing else { return }
        phase = .sending
        let total = Pricing().total(stay)
        let trip = Trip(
            id: "HA-201", stay: stay, paid: total
        )
        trips.add(trip)
        do {
            _ = try await service.book(
                stay, total: total, key: key
            )
            phase = .done
        } catch {
            phase = .failed
        }
    }
}

/// Hỏng ở lần gọi đầu, từ lần sau thì chạy được
actor FlakyBooking: BookingService {
    var calls = 0

    func book(
        _ stay: Stay, total: Int, key: UUID
    ) async throws -> Trip {
        calls += 1
        if calls == 1 { throw Offline() }
        return Trip(
            id: "HA-201", stay: stay, paid: total
        )
    }
}

@MainActor
struct BookingTests {
    let trips = Trips()
    let stay = Stay(room: Room(
        id: 201, name: "Phòng đôi", price: 800_000
    ))

    @Test func failedBookingLeavesNoTrip() async {
        let model = BookingModel(
            service: FlakyBooking(), trips: trips
        )
        await model.confirm(stay)
        #expect(trips.all.isEmpty)
    }

    @Test func canRetryAfterFailure() async {
        let model = BookingModel(
            service: FlakyBooking(), trips: trips
        )
        await model.confirm(stay)
        await model.confirm(stay)
        #expect(model.phase == .done)
        #expect(trips.all.count == 1)
    }
}`,
    swift({ title: 'Lời giải', run: '✔ Test failedBookingLeavesNoTrip() passed.\n✔ Test canRetryAfterFailure() passed.\n✔ Test run with 2 tests in 1 suite passed.' })`
import Foundation
import Observation
import Testing

@MainActor @Observable
final class BookingModel {
    enum Phase { case editing, sending, done, failed }
    private(set) var phase = Phase.editing
    private let key = UUID()
    private let service: any BookingService
    private let trips: Trips

    init(service: any BookingService, trips: Trips) {
        self.service = service
        self.trips = trips
    }

    func confirm(_ stay: Stay) async {
        guard phase == .editing || phase == .failed
        else { return }
        phase = .sending
        let total = Pricing().total(stay)
        do {
            let trip = try await service.book(
                stay, total: total, key: key
            )
            trips.add(trip)
            phase = .done
        } catch {
            phase = .failed
        }
    }
}

/// Hỏng ở lần gọi đầu, từ lần sau thì chạy được
actor FlakyBooking: BookingService {
    var calls = 0

    func book(
        _ stay: Stay, total: Int, key: UUID
    ) async throws -> Trip {
        calls += 1
        if calls == 1 { throw Offline() }
        return Trip(
            id: "HA-201", stay: stay, paid: total
        )
    }
}

@MainActor
struct BookingTests {
    let trips = Trips()
    let stay = Stay(room: Room(
        id: 201, name: "Phòng đôi", price: 800_000
    ))

    @Test func failedBookingLeavesNoTrip() async {
        let model = BookingModel(
            service: FlakyBooking(), trips: trips
        )
        await model.confirm(stay)
        #expect(trips.all.isEmpty)
    }

    @Test func canRetryAfterFailure() async {
        let model = BookingModel(
            service: FlakyBooking(), trips: trips
        )
        await model.confirm(stay)
        await model.confirm(stay)
        #expect(model.phase == .done)
        #expect(trips.all.count == 1)
    }
}`),
  ex('Thêm tính năng huỷ chuyến, từ luật tới test', [HARD, 1], `
Khách huỷ được chuyến đi, báo trước **từ 3 ngày thì hoàn đủ**, trễ hơn thì không hoàn. Server từ chối thì chuyến đi phải còn nguyên, và khách phải được báo. Bốn bài test đã viết sẵn, bạn viết phần còn thiếu trong «Trips» và «CancelModel». App chưa có ngày nhận phòng, nên số ngày còn lại được đưa thẳng vào «confirm».`,
    'Gọi server trước, server đồng ý rồi mới bỏ chuyến đi khỏi danh sách. Nhớ cả lúc khách bấm hai lần.', `
Gọi server xong mới sửa danh sách, nên bị từ chối thì chuyến đi còn nguyên. «phase» lo hai việc, chặn lần bấm thứ hai và cho màn hình biết mà báo “chưa huỷ được”. Câu trả lời rớt giữa đường thì khách bấm lại, và server huỷ lại đúng mã đơn đó cũng không sao. Luật hoàn tiền nằm riêng trong một hàm, nên mai kia đổi thành hoàn một nửa thì chỉ sửa một dòng.`,
    swift({ title: 'Đề bài', run: /✘ Test earlyCancelRefundsAll/, want: '✘ Test earlyCancelRefundsAll() recorded an issue: Expectation failed: model.phase == .done(refund: 1_600_000)', now: 'Cả bốn bài test đều đỏ, vì hàm confirm còn trống' })`
import Observation
import Testing

protocol CancelService: Sendable {
    func cancel(_ id: String) async throws
}

@MainActor @Observable
final class Trips {
    private(set) var all: [Trip] = []
    func add(_ trip: Trip) { all.append(trip) }
    // viết thêm: bỏ một chuyến theo mã
}

@MainActor @Observable
final class CancelModel {
    enum Phase: Equatable {
        case idle, sending, done(refund: Int), failed
    }
    private(set) var phase = Phase.idle
    private let trip: Trip
    private let trips: Trips
    private let service: any CancelService

    init(
        trip: Trip, trips: Trips,
        service: any CancelService
    ) {
        self.trip = trip
        self.trips = trips
        self.service = service
    }

    func confirm(daysLeft: Int) async {
        // viết ở đây
    }
}

actor SpyCancel: CancelService {
    var calls = 0
    let accepts: Bool
    init(accepts: Bool = true) {
        self.accepts = accepts
    }

    func cancel(_ id: String) async throws {
        calls += 1
        if !accepts { throw Offline() }
    }
}

@MainActor
struct CancelTests {
    let trips = Trips()
    let trip = Trip(
        id: "HA-201",
        stay: Stay(room: Room(
            id: 201, name: "Phòng đôi", price: 800_000
        )),
        paid: 1_600_000
    )
    init() { trips.add(trip) }

    @Test func earlyCancelRefundsAll() async {
        let model = CancelModel(
            trip: trip, trips: trips,
            service: SpyCancel()
        )
        await model.confirm(daysLeft: 3)
        #expect(model.phase == .done(refund: 1_600_000))
        #expect(trips.all.isEmpty)
    }
    @Test func lateCancelRefundsNothing() async {
        let model = CancelModel(
            trip: trip, trips: trips,
            service: SpyCancel()
        )
        await model.confirm(daysLeft: 2)
        #expect(model.phase == .done(refund: 0))
        #expect(trips.all.isEmpty)
    }
    @Test func refusedCancelKeepsTrip() async {
        let model = CancelModel(
            trip: trip, trips: trips,
            service: SpyCancel(accepts: false)
        )
        await model.confirm(daysLeft: 5)
        #expect(model.phase == .failed)
        #expect(trips.all == [trip])
    }
    @Test func doubleTapCancelsOnce() async {
        let spy = SpyCancel()
        let model = CancelModel(
            trip: trip, trips: trips, service: spy
        )
        async let one: Void = model.confirm(daysLeft: 5)
        async let two: Void = model.confirm(daysLeft: 5)
        _ = await (one, two)
        #expect(await spy.calls == 1)
    }
}`,
    swift({ title: 'Lời giải', run: '✔ Test earlyCancelRefundsAll() passed.\n✔ Test lateCancelRefundsNothing() passed.\n✔ Test refusedCancelKeepsTrip() passed.\n✔ Test doubleTapCancelsOnce() passed.\n✔ Test run with 4 tests in 1 suite passed.' })`
import Observation
import Testing

protocol CancelService: Sendable {
    func cancel(_ id: String) async throws
}

@MainActor @Observable
final class Trips {
    private(set) var all: [Trip] = []
    func add(_ trip: Trip) { all.append(trip) }
    func remove(_ id: String) {
        all.removeAll { $0.id == id }
    }
}

/// Báo trước từ 3 ngày thì hoàn đủ
func refundAmount(paid: Int, daysLeft: Int) -> Int {
    daysLeft >= 3 ? paid : 0
}

@MainActor @Observable
final class CancelModel {
    enum Phase: Equatable {
        case idle, sending, done(refund: Int), failed
    }
    private(set) var phase = Phase.idle
    private let trip: Trip
    private let trips: Trips
    private let service: any CancelService

    init(
        trip: Trip, trips: Trips,
        service: any CancelService
    ) {
        self.trip = trip
        self.trips = trips
        self.service = service
    }

    func confirm(daysLeft: Int) async {
        guard phase == .idle || phase == .failed
        else { return }
        phase = .sending
        do {
            try await service.cancel(trip.id)
            trips.remove(trip.id)
            phase = .done(refund: refundAmount(
                paid: trip.paid, daysLeft: daysLeft
            ))
        } catch {
            phase = .failed  // chuyến đi vẫn còn nguyên
        }
    }
}

actor SpyCancel: CancelService {
    var calls = 0
    let accepts: Bool
    init(accepts: Bool = true) {
        self.accepts = accepts
    }

    func cancel(_ id: String) async throws {
        calls += 1
        if !accepts { throw Offline() }
    }
}

@MainActor
struct CancelTests {
    let trips = Trips()
    let trip = Trip(
        id: "HA-201",
        stay: Stay(room: Room(
            id: 201, name: "Phòng đôi", price: 800_000
        )),
        paid: 1_600_000
    )
    init() { trips.add(trip) }

    @Test func earlyCancelRefundsAll() async {
        let model = CancelModel(
            trip: trip, trips: trips,
            service: SpyCancel()
        )
        await model.confirm(daysLeft: 3)
        #expect(model.phase == .done(refund: 1_600_000))
        #expect(trips.all.isEmpty)
    }
    @Test func lateCancelRefundsNothing() async {
        let model = CancelModel(
            trip: trip, trips: trips,
            service: SpyCancel()
        )
        await model.confirm(daysLeft: 2)
        #expect(model.phase == .done(refund: 0))
        #expect(trips.all.isEmpty)
    }
    @Test func refusedCancelKeepsTrip() async {
        let model = CancelModel(
            trip: trip, trips: trips,
            service: SpyCancel(accepts: false)
        )
        await model.confirm(daysLeft: 5)
        #expect(model.phase == .failed)
        #expect(trips.all == [trip])
    }
    @Test func doubleTapCancelsOnce() async {
        let spy = SpyCancel()
        let model = CancelModel(
            trip: trip, trips: trips, service: spy
        )
        async let one: Void = model.confirm(daysLeft: 5)
        async let two: Void = model.confirm(daysLeft: 5)
        _ = await (one, two)
        #expect(await spy.calls == 1)
    }
}`)
]
});
