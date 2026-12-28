part('Thay đổi khi hệ thống đang chạy',
{
  id: 'phat-hanh', name: 'Phát hành app mà vẫn sửa kịp', sum: 'App nằm trong máy khách rồi thì không rút lại được nữa. Chương này chuẩn bị trước ba đường lui, là phát dần, tắt từ xa và mời cập nhật.',
  goals: ['Phát một bản app mới cho ít người trước, và biết nhìn con số nào để dừng cho kịp', 'Đặt công tắc cho tính năng để mở dần hoặc tắt từ xa, mà app vẫn chạy khi không lấy được cấu hình', 'Chọn đúng lúc để nhắc hay bắt khách cập nhật, và chuẩn bị cho việc đó từ bản đầu tiên'],
  mine: 'Chọn tính năng mới nhất trong app của bạn rồi trả lời thử: nếu tối nay nó làm app tắt ngay khi mở, thì bao lâu nữa khách mới hết bị? Nhớ tính cả lúc sửa, lúc chờ duyệt và lúc chờ khách cập nhật. Sau đó viết ra một công tắc giúp rút xuống còn vài phút.',
  steps: [
    { t: 'Server sửa trong năm phút, app thì mất cả tuần', s: 'Không rút lại được', g: 'v', src: ['ap-review', 'sre-launch', 'bl-rollback'], d: [`
Chín giờ sáng, nhóm phát hành bản 4.2 với màn hình chọn món mới. Chín rưỡi, khách báo app cứ tắt ngang khi mở menu của quán có hơn trăm món. Nếu lỗi này nằm ở server, bạn cho máy chạy lại bản hôm qua là xong, mất chừng năm phút. Nhưng bản 4.2 đã nằm trong điện thoại của khách, và không ai với tay vào đó mà gỡ ra được.

Từ lúc này việc gì cũng chậm. Sửa và thử lại mất vài giờ. Gửi lên App Store thì theo Apple, 90% số bản được duyệt trong vòng 48 giờ, còn lỗi nặng có thể xin duyệt gấp. Duyệt xong, khách vẫn phải tải bản mới về, mà có người cả tháng mới cập nhật một lần. Suốt thời gian đó, bản lỗi vẫn chạy.

Vì vậy với app, đường lui phải được chuẩn bị **từ trước khi phát hành**. Chương này có ba đường, càng nhanh thì càng phải lo sớm:

${grid('Đường lui|Bao lâu thì có tác dụng|Phải chuẩn bị gì', [
  ['**Tắt từ xa**', 'Vài phút', 'Tính năng mới được bọc trong một công tắc'],
  ['**Ngừng phát bản mới**', 'Ngay, nhưng chỉ cứu được người chưa cài', 'Chọn phát dần ngay từ đầu'],
  ['**Phát bản sửa lỗi**', 'Vài ngày tới vài tuần', 'App biết tự nhắc khách cập nhật']], 'Ba đường lui khi bản app mới bị lỗi, thời gian và việc phải chuẩn bị')}

~ Bảng giờ làm việc dán ở cửa bưu cục thì sửa lúc nào cũng được. Còn tờ rơi đã phát tới từng nhà mà in nhầm giờ, thì chỉ còn cách in tờ khác rồi đi phát lại.`],
      v: ['timeline', { title: 'Từ lúc biết có lỗi tới lúc khách hết bị', unit: 'ngày', tick: 2, keys: { run: 'Nhóm đang làm', wait: 'Đợi duyệt', block: 'Còn khách bị lỗi' }, modes: [
        { name: 'Lỗi ở server', note: 'Chạy lại bản hôm qua, năm phút sau là hết. Trên hình chỉ còn một vạch mỏng.', lanes: [{ n: 'Nhóm server', segs: [[0, .15, '', 'run']] }, { n: 'Khách', segs: [[0, .15, '', 'block']] }] },
        { name: 'Lỗi ở app', note: 'Sửa nửa ngày, đợi duyệt có khi hai ngày, rồi đợi từng người cập nhật. Hai tuần sau vẫn có thể còn người dùng bản lỗi.', lanes: [{ n: 'Nhóm app', segs: [[0, .5, '', 'run']] }, { n: 'App Store', segs: [[.5, 2, 'duyệt', 'wait']] }, { n: 'Khách', segs: [[0, 14, 'vẫn còn người dùng bản lỗi', 'block']] }] },
        { name: 'App có công tắc', note: 'Gạt công tắc là khách quay về màn hình cũ. Sửa và duyệt vẫn mất chừng đó thời gian, nhưng không còn ai bị lỗi trong lúc đợi.', lanes: [{ n: 'Nhóm app', segs: [[0, .15, '', 'run'], [.3, .5, '', 'run']] }, { n: 'App Store', segs: [[.8, 2, 'duyệt', 'wait']] }, { n: 'Khách', segs: [[0, .2, '', 'block']] }] }] }] },
    { t: 'Đưa bản mới cho 1% số máy trước', s: 'Phát dần', g: 'c', src: ['ap-phased', 'and-testopt', 'and-staged', 'and-gp25', 'srw-canary', 'fb-chat', 'tinh'], new: { 'dark launch': 'Cho app âm thầm gọi server như thật để thử tải, còn người dùng chưa thấy tính năng.' }, d: [`
Một trăm người dùng thử trong công ty khó mà gặp hết lỗi. Giả sử cứ 1.000 khách thì có một người dính lỗi. Cả trăm người thử đều không dính là chuyện thường, vì khả năng có ít nhất một người gặp chỉ được ${calc('(1 - 0.999 ** 100) * 100', '9,5')}%. Còn đưa cho 20.000 khách thật thì bạn sẽ có chừng ${calc('20000 / 1000', '20')} báo cáo, quá đủ để biết là có chuyện.

Nên người ta đưa bản mới cho một phần nhỏ khách trước, xem số liệu rồi mới tăng dần. App Store có sẵn lịch phát trong bảy ngày, lần lượt 1%, 2%, 5%, 10%, 20%, 50% rồi 100%. Apple chọn ngẫu nhiên trong số máy bật tự cập nhật, và bạn được tạm ngừng tổng cộng 30 ngày. Bên Google Play thì bạn tự đặt phần trăm, và ngừng được cả khi đã phát tới 100%.

Trong những ngày đó, hãy so **hai nhóm khách của cùng một ngày**, bên dùng bản mới và bên còn dùng bản cũ. So với tuần trước thì dễ nhầm, vì hôm nay trời mưa hay đang có voucher cũng đủ làm con số đổi khác. Và phải so tỉ lệ chứ đừng so tổng số lỗi, vì hai nhóm đông ít khác nhau.

Tính năng nặng cho server thì còn thử trước được bằng **dark launch**. Trước ngày mở Facebook Chat cho 70 triệu người, Facebook cho trang web âm thầm nối tới server chat và gửi tin giả, còn trên màn hình không hiện gì. Khách không hay biết, mà nhóm server thì đã thấy đủ tải thật.

! Tạm ngừng chỉ có nghĩa là không đưa thêm cho ai. Người đã cài vẫn giữ bản lỗi, và ai tự vào App Store bấm cập nhật thì vẫn tải được nó. Muốn đưa mọi người ra khỏi bản lỗi, bạn vẫn phải gửi một bản sửa mang số phiên bản cao hơn.`],
      v: ['cols', { title: 'Bao nhiêu máy đã có bản mới?', x: 'Ngày thứ', show: v => `${v}%`, at: 2, top: 104, modes: [
        { name: 'Phát dần bảy ngày', list: [['1', 1], ['2', 2], ['3', 5], ['4', 10], ['5', 20], ['6', 50], ['7', 100]], note: (n, v) => v === 100 ? 'Tới ngày cuối thì cả **2 triệu** khách đều có bản mới. Lỗi nào hiện ra từ đây trở đi đã trễ để ngừng phát.' : `Ngày ${n} có khoảng **${vn(2e6 * v / 100)}** khách cầm bản mới. Thấy lỗi và ngừng ở đây thì ${vn(2e6 * (100 - v) / 100)} khách kia không hề bị gì.` },
        { name: 'Phát một lượt', list: ['1', '2', '3', '4', '5', '6', '7'].map(n => [n, 100]), at: 0, note: n => n === '1' ? 'Ngay ngày đầu cả **2 triệu** khách đã được mời tải bản mới. Có lỗi thì ai cập nhật rồi cũng dính.' : 'Không còn ai để ngừng phát nữa, chỉ còn cách gửi bản sửa lỗi.' }] }] },
    { t: 'Bọc tính năng mới trong một công tắc', s: 'Công tắc từ xa', g: 'c', src: ['sre-launch', 'fb-release', 'fb-rc', 'swift-hasher', 'chay'], new: { 'feature flag': 'Công tắc cho một tính năng, giá trị nằm ở server nên bật tắt được mà không cần phát hành lại app.' }, d: [`
Phát dần giúp bạn biết sớm, nhưng người đã cài thì vẫn kẹt. Muốn cứu cả họ, hãy viết sẵn một câu hỏi trong code. Trước khi mở màn hình mới, app xem công tắc của nó đang bật hay tắt. Công tắc này gọi là **feature flag**, và giá trị của nó nằm ở server. Bản app chứa cả màn hình cũ lẫn màn hình mới, nên lúc có chuyện bạn chỉ việc gạt sang tắt, không phải đợi ai duyệt. Facebook dùng cách này cho cả web lẫn app, nhờ vậy đưa code tới máy khách và mở tính năng là hai việc tách rời nhau.

Công tắc cũng mở dần được. Muốn mở cho 10% khách, app ghép tên công tắc với mã khách, băm ra một số từ 0 tới 99, rồi bật cho ai có số nhỏ hơn 10:`, swift({ title: 'Mở cho 10%, rồi 30%', run: `mở 10%: 1008 người
mở 30%: 3021 người
ai đã thấy thì vẫn thấy: true
trúng cả hai công tắc: 104 người` })`
// cùng một khách, cùng một công tắc thì luôn ra một số
func slot(_ user: Int, _ flag: String) -> Int {
    var h: UInt64 = 14_695_981_039_346_656_037
    for byte in "\(flag):\(user)".utf8 {
        h = (h ^ UInt64(byte)) &* 1_099_511_628_211
    }
    return Int(h % 100)
}
func on(_ flag: String, _ percent: Int) -> Set<Int> {
    Set((1...10_000).filter { slot($0, flag) < percent })
}

let few = on("live_map", 10), more = on("live_map", 30)
print("mở 10%: \(few.count) người")
print("mở 30%: \(more.count) người")
print("ai đã thấy thì vẫn thấy:", few.isSubset(of: more))

let both = few.intersection(on("new_pay", 10))
print("trúng cả hai công tắc: \(both.count) người")`, `
Nhờ băm theo mã khách nên mỗi người luôn ra đúng một số. Chị Lan hôm nay thấy màn hình mới thì mai vẫn thấy, và tăng từ 10% lên 30% cũng không làm ai mất nó. Còn tên công tắc được ghép vào để mỗi tính năng chọn một nhóm người khác nhau. Thiếu nó thì lần nào cũng vẫn 10% số khách đó phải thử trước mọi lỗi.

! Đừng dùng «hashValue» của Swift ở đây. Mỗi lần app khởi động, Swift trộn thêm một số ngẫu nhiên vào phép băm đó, nên cùng một khách mà sáng bật chiều lại tắt.`],
      v: ['flag', { title: 'Một trăm khách và một công tắc', modes: [
        { name: 'Băm theo mã khách', keep: 1, note: (p, on, lost) => lost ? `Bạn vừa giảm xuống ${p}% nên ${lost} khách bị tắt. Đó là do bạn muốn vậy.` : `Mỗi khách giữ nguyên một số, nên ai có số nhỏ hơn ${p} thì được mở. Bấm mở lại app bao nhiêu lần cũng vẫn là họ.` },
        { name: 'Bốc thăm mỗi lần mở', note: (p, on, lost) => lost ? `${lost} khách vừa thấy màn hình mới ở lần trước, giờ lại quay về màn hình cũ. Họ sẽ nghĩ app bị lỗi.` : `Mỗi lần mở app lại bốc thăm một lần. Hãy bấm “Mọi người mở lại app” vài lượt để xem chuyện gì xảy ra.` }] }] },
    { t: 'Không lấy được cấu hình thì app vẫn phải chạy', s: 'Khi thiếu cấu hình', g: 'c', src: ['fb-rc', 'fb-rc-load', 'cf-nov25', 'chay'], d: [`
Công tắc nằm ở server, mà server có lúc hỏng và khách có lúc mất sóng. App không nên đứng đợi, cũng không nên đoán bừa. Nó tìm lần lượt ở ba nơi:

- **Bản vừa tải từ server**, nếu đọc được và các giá trị trong đó hợp lý.
- **Bản tốt gần nhất đã lưu trong máy.**
- **Giá trị ghi sẵn trong code.** Nơi này luôn có, kể cả khi khách vừa cài app mà chưa có mạng. Tính năng mới thì nên ghi sẵn là tắt.`, http({ title: 'App hỏi cấu hình khi mở lên', run: `{"must_update": false, "flags": {"live_map": true, "voucher": false}, "poll_seconds": 30}` })`
curl localhost:8080/config -H 'App-Version: 4.2'`, `
Tải về rồi cũng khoan dùng ngay. Khách đang chọn món mà màn hình bỗng đổi kiểu thì rất khó chịu, nên app cất cấu hình mới lại và dùng từ lần mở sau. Riêng công tắc tắt khẩn cấp thì cho có tác dụng ngay.

Cấu hình cũng làm hỏng app được như code, mà nó tới mọi máy chỉ trong vài giây và ít ai thử trước. Sự cố của Cloudflare tháng 11 năm 2025 bắt đầu từ một tệp như vậy (chương 40). Vì thế hãy phát cấu hình theo từng phần trăm như phát app. Trong app cũng cần một chốt an toàn. Nếu app tắt ngang hai lần liền ngay lúc khởi động, thì lần thứ ba nó bỏ cấu hình đã lưu và quay về giá trị ghi sẵn.

! Thư viện của bên khác, như đăng nhập hay đo quảng cáo, cũng tự tải cấu hình từ server của họ. Họ đổi sai là app của bạn tắt, dù bạn không phát hành gì. Hãy khởi động chúng sau khi màn hình đầu tiên đã hiện, và có sẵn công tắc để khỏi gọi tới.`],
      v: ['tabs', { title: 'App lấy giá trị ở đâu?', tabs: [
        { name: 'Bình thường', s: { 'Từ server': 'dùng bản này', 'Đã lưu trong máy': 'cất bản mới vào', 'Ghi sẵn trong code': 'để dành' }, n: 'Tải được và đọc được. App dùng nó, đồng thời cất vào máy cho những lần mất mạng.' },
        { name: 'Mất mạng', s: { 'Từ server': 'không tới được', 'Đã lưu trong máy': 'dùng bản này', 'Ghi sẵn trong code': 'để dành' }, n: 'App không đợi. Nó dùng bản đã lưu hôm qua, và lát nữa có mạng thì hỏi lại.' },
        { name: 'Tệp bị lỗi', s: { 'Từ server': 'không đọc được', 'Đã lưu trong máy': 'dùng bản này', 'Ghi sẵn trong code': 'để dành' }, n: 'Tệp mới sai định dạng. App bỏ nó đi, giữ bản tốt gần nhất và báo lỗi về cho nhóm.' },
        { name: 'Vừa cài app', s: { 'Từ server': 'không tới được', 'Đã lưu trong máy': 'chưa có gì', 'Ghi sẵn trong code': 'dùng bản này' }, n: 'Khách cài app ở quán có wifi, về nhà mất mạng mới mở. Giá trị ghi sẵn giúp app vẫn chạy, với các tính năng mới đang tắt.' }] }] },
    { t: 'Chia hai nhóm khách để xem bản nào hơn', s: 'So hai nhóm', g: 'm', src: ['fb-ab', 'srw-canary', 'sre-launch', 'chay', 'tinh'], new: { 'A/B test': 'Chia khách ngẫu nhiên thành hai nhóm dùng hai bản khác nhau, rồi so kết quả của hai nhóm.' }, d: [`
Màn hình chọn món mới có làm khách đặt nhiều hơn không? Đã có công tắc thì bạn trả lời được luôn. Bật cho nhóm A, tắt cho nhóm B, rồi xem mỗi nhóm có bao nhiêu phần trăm đặt đơn. Cách làm này gọi là **A/B test**.

Điều dễ quên là hai nhóm lúc nào cũng lệch nhau một chút, kể cả khi chẳng có gì khác. Đoạn code sau cho hai nhóm 5.000 người dùng **cùng một bản app**, ai cũng có 5% khả năng đặt đơn, rồi làm lại 200 lần:`, swift({ title: 'Hai nhóm giống hệt nhau', run: 'lệch từ nửa điểm trở lên: 59 trong 200 lần' })`
var dice = Dice(state: 7), far = 0

for _ in 1...200 {
    let a = (1...5_000).count { _ in
        Int.random(in: 1...100, using: &dice) <= 5 }
    let b = (1...5_000).count { _ in
        Int.random(in: 1...100, using: &dice) <= 5 }
    // nửa điểm phần trăm của 5.000 người là 25 người
    if abs(a - b) >= 25 { far += 1 }
}
print("lệch từ nửa điểm trở lên: \(far) trong 200 lần")`, `
Cứ mười lần thì gần ba lần lệch nửa điểm, mà hoàn toàn do may rủi. Thấy 5% bên này và 5,5% bên kia mà vội kết luận bản mới hay hơn thì rất dễ nhầm. Muốn chắc hơn thì phải đông người hơn, và hình của bước này cho bạn thử từng cỡ nhóm.

Có thêm ba thói quen giúp con số đáng tin:

- **Chốt trước** sẽ nhìn con số nào và chạy bao lâu, rồi đợi đủ ngày mới kết luận. Ngày nào cũng ngó rồi dừng đúng lúc đẹp thì kiểu gì cũng có một ngày đẹp.
- **Chỉ đếm người đã mở màn hình đó.** Khách chưa hề thấy nó thì không nói lên điều gì.
- **Canh thêm những con số không được xấu đi**, như tỉ lệ app tắt ngang và số đơn bị huỷ.`],
      v: ['sum', { title: 'Chênh lệch này là thật hay may rủi?', in: [['Mỗi nhóm', [1000, 5000, 20000, 100000, 500000], 1, x => `${vn(x)} người`], ['Chênh nhau', [.1, .2, .3, .5, 1], 3, x => `${vn(x)} điểm`]], out: (n, d) => { const e = +(2 * Math.sqrt(2 * .05 * .95 / n) * 100).toPrecision(2); return [['May rủi lệch tới', `±${vn(e)} điểm`, C.lav], ['Bạn đang thấy', `${vn(d)} điểm`, C.amber], ['Kết luận', d > e ? 'khác thật' : 'chưa biết', d > e ? C.sage : C.peach]]; }, say: (n, d) => { const e = +(2 * Math.sqrt(2 * .05 * .95 / n) * 100).toPrecision(2); return d > e ? `Hai nhóm giống nhau hiếm khi lệch quá **${vn(e)} điểm**, nên chênh ${vn(d)} điểm nhiều khả năng là do bản mới.` : `Riêng may rủi đã có thể làm lệch **${vn(e)} điểm**. Thấy chênh ${vn(d)} điểm thì chưa nói được gì, cần thêm người.`; } }] },
    { t: 'Nhắc khách cập nhật, và khi nào thì bắt buộc', s: 'Nhắc và bắt cập nhật', g: 'm', src: ['and-update', 'ap-phased', 'chay', 'tinh'], d: [`
Có lúc công tắc không cứu được, chẳng hạn bản cũ có lỗ hổng bảo mật, hoặc nó gọi một API sắp tắt. Khi đó phải đưa khách sang bản mới. Muốn vậy thì ngay từ bản đầu tiên, app đã phải biết hỏi server xem mình còn được dùng không:`, http({ title: 'Bản 2.4 hỏi server', run: `{"must_update": true, "flags": {"live_map": false, "voucher": false}, "poll_seconds": 30}` })`
curl localhost:8080/config -H 'App-Version: 2.4'`, `
Android có sẵn hai kiểu. Một kiểu tải ngầm trong lúc khách vẫn dùng app, kiểu kia chiếm cả màn hình cho tới khi cập nhật xong. Bên iOS thì bạn tự vẽ màn hình rồi dẫn khách sang App Store.

Chặn cả màn hình là cách rất nặng tay, nên trước khi dùng hãy xem lại ba điều. Bản mới phải phát tới mọi người rồi, kẻo có khách bị chặn mà không tải được. Khách đang đợi shipper thì để họ xem đơn cho xong, lần mở sau hẵng chặn. Và có những máy không lên được iOS mới nên cũng không cài được bản app mới. Hãy đếm xem còn bao nhiêu người như vậy, rồi hoặc giữ API cũ cho họ, hoặc nói thẳng là app ngừng hỗ trợ máy này từ ngày nào.

@ Màn hình mời cập nhật cần nói rõ lý do, và vẫn cho xem đơn đang giao cùng số điện thoại của quán. Nếu chưa hỏi được server thì app cứ mở như thường. Đừng nhốt khách ở ngoài chỉ vì server cấu hình đang hỏng.

# App nội bộ mà công ty tự cài cho nhân viên thì không cần phát dần hay A/B test. App mới có vài trăm khách cũng vậy, vì 1% chỉ là vài người, chẳng nhìn ra được gì. Với họ, một công tắc tắt khẩn cấp và câu hỏi “bản này còn dùng được không” là đủ. Công tắc nào xong việc rồi thì xoá khỏi code, vì mười công tắc đã là ${calc('2 ** 10', '1.024')} cách kết hợp mà không ai thử hết được.`],
      v: ['decide', { title: 'Có nên bắt khách cập nhật không?', nodes: {
        start: { q: 'Bản cũ có gây hại thật không, như lộ dữ liệu, trừ tiền sai, hay không đặt được đơn?', y: 'flag', n: 'nudge' },
        flag: { q: 'Có công tắc nào tắt được riêng phần gây hại không?', y: 'off', n: 'able' },
        able: { q: 'Máy của những khách đó có cài được bản mới không?', y: 'force', n: 'old' },
        nudge: { r: 'Chỉ nhắc', d: 'Hiện một lời mời nhỏ, cho khách bỏ qua, và vài ngày sau mới nhắc lại. Chặn màn hình chỉ để khoe tính năng mới thì mất khách.' },
        off: { r: 'Tắt phần đó từ xa', d: 'Khách vẫn đặt đơn được trong lúc bạn sửa. Sau đó phát bản mới dần dần như bình thường.' },
        force: { r: 'Bắt cập nhật', d: 'Đợi bản mới phát tới mọi người, nói rõ lý do, và vẫn cho xem đơn đang giao.' },
        old: { r: 'Giữ API cũ, hoặc nói rõ ngày dừng', d: 'Nút Cập nhật với họ là ngõ cụt. Nếu buộc phải dừng thì báo trước, và chỉ sang trang web để họ vẫn đặt được.' } } }] }],
  quiz: [
    { q: 'Bản 4.2 phát dần tới ngày thứ ba thì tỉ lệ app tắt ngang tăng gấp ba, và nhóm đã tạm ngừng phát. Từ giờ, ai vẫn có thể gặp lỗi?', a: ['Người đang tải dở, vì các máy khác đã được App Store trả về bản cũ', 'Người đã cài 4.2, và cả người tự vào App Store bấm cập nhật', 'Chỉ những khách đã tắt chế độ tự cập nhật trên máy'], c: 1, g: 0, at: 2, w: 'Tạm ngừng chỉ làm máy tự cập nhật thôi nhận bản mới. Vì vậy vẫn phải gửi bản sửa thật nhanh, còn trong lúc đợi thì gạt công tắc nếu phần gây lỗi có công tắc.' },
    { q: 'Khách cài app xong thì lên máy bay, và mở app lần đầu ở trên đó. App chưa từng tải được cấu hình. Nó nên làm gì?', a: ['Dùng các giá trị ghi sẵn trong code, tắt tính năng mới', 'Hiện màn hình chờ cho tới khi tải được cấu hình đầu tiên', 'Bật hết mọi tính năng, lát nữa có mạng rồi tắt bớt đi'], c: 0, g: 1, at: 4, w: 'Đứng chờ thì khách không xem được cả những phần chẳng liên quan tới cấu hình. Bật hết thì khách có thể gặp đúng tính năng mà bạn vừa phải tắt khẩn cấp.' },
    { q: 'Tháng sau server bỏ một API. Còn 0,4% khách dùng bản 2.x, phần lớn vì điện thoại quá cũ, không cài được bản mới. Cách nào hợp lý hơn cả?', a: ['Hiện màn hình bắt cập nhật cho họ như với mọi khách khác', 'Cứ tắt đúng ngày đã định, vì số người này quá ít', 'Giữ API đó thêm cho họ, hoặc báo rõ ngày app dừng trên máy cũ'], c: 2, g: 2, at: 6, w: 'Trong 2 triệu khách thì 0,4% là 8.000 người, và nút Cập nhật chẳng đưa họ tới đâu. Nếu giữ API quá tốn kém thì báo trước vài tuần và chỉ họ sang đặt trên web.' },
    { q: 'Bạn sắp thay màn hình trả tiền cho hai triệu khách. Kể cách bạn mở nó ra, nhìn những con số nào, và khi nào thì tắt.', g: 1, at: 3, own: 'Tôi giữ cả màn hình cũ lẫn mới trong app, bọc màn hình mới trong một công tắc và để mặc định là tắt. Đầu tiên mở cho nhân viên, sau đó 1% khách, rồi 5%, 20%, 50%, mỗi nấc ít nhất một ngày và phải qua một giờ trưa. Tôi so hai nhóm trong cùng ngày theo tỉ lệ trả tiền thành công, thời gian trả xong, tỉ lệ app tắt ngang và số đơn bị trừ tiền hai lần. Tôi ghi sẵn ngưỡng, chẳng hạn tỉ lệ thành công thấp hơn nhóm cũ nửa điểm là tắt. Ai đang trả dở thì cho xong bằng màn hình họ đang dùng, còn lần sau mới đổi.' },
    { q: '12 giờ trưa, bạn bật bản đồ trực tiếp cho cả hai triệu khách cùng một lúc. Vừa thấy công tắc bật, app nào cũng tải ngay dữ liệu bản đồ, và server bản đồ sập. Lần sau nên bật thế nào?', old: 'sap-day-chuyen', at: 6, a: ['Bật cho 5%, xem server chịu được rồi mới tăng từng nấc', 'Bật lúc nửa đêm cho mọi khách, vì khi đó ít người mở app', 'Tăng gấp đôi số server bản đồ rồi lại bật cho tất cả'], c: 0, w: 'Bật dần giống như mở cửa lại sau sự cố, mỗi nấc là một lần hỏi xem phía sau có theo kịp không. Bật lúc nửa đêm thì sáng ra hai triệu người vẫn cùng tải, chỉ là bạn không ngồi canh nữa.' }]
}
,
{
  id: 'doi-du-lieu', name: 'Đổi bảng dữ liệu mà không dừng app', sum: 'Khách đặt đơn cả ngày lẫn đêm nên không có giờ nào đóng cửa để sửa. Chương này đổi cột, chép dữ liệu cũ và nâng cấp kho trong máy khi app vẫn chạy.',
  goals: ['Đổi một cột đang có người dùng mà bản code cũ lẫn bản code mới đều chạy được', 'Chép hàng trăm triệu dòng sang nơi mới trong lúc khách vẫn đặt đơn, và biết chắc hai bên khớp nhau', 'Nâng cấp dữ liệu trong điện thoại, kể cả cho khách đã bỏ qua nhiều phiên bản'],
  mine: 'Cài bản app cũ nhất mà bạn còn hỗ trợ, tạo vài dữ liệu rồi cài đè thẳng bản mới nhất lên. Dữ liệu còn đủ không, lần mở đầu tiên mất bao lâu, và những việc đang chờ gửi có còn không?',
  steps: [
    { t: 'Đổi tên một cột mà rơi mất bốn nghìn đơn', s: 'Đổi tên một cột', g: 'v', src: ['bl-rollback', 'chay', 'tinh'], d: [`
Cột «address» giờ chứa cả ghi chú cho shipper, nên nhóm muốn đổi tên nó thành «ship_to» cho đúng nghĩa. Lệnh đổi tên chạy chưa tới một phần mười giây, code cũng đã sửa hết. Vậy mà ngay sau đó, server báo lỗi hàng loạt:`, pg({ title: 'Code cũ gặp bảng mới', bad: 'column "address" does not exist' })`
CREATE TABLE orders (id int, address text);
INSERT INTO orders VALUES (88, '12 Hàng Bông');

ALTER TABLE orders
  RENAME COLUMN address TO ship_to;

-- server chạy bản cũ vẫn hỏi theo tên cũ
SELECT address FROM orders WHERE id = 88;`, `
Mười hai server không đổi bản cùng một lúc. Chúng được thay lần lượt (chương 24), nên trong khoảng năm phút có máy đã chạy code mới, có máy còn chạy code cũ. Database thì chỉ có một. Đổi cột trước thì code cũ hỏng, còn đổi cột sau thì code mới hỏng. Giờ trưa có 28 đơn mỗi giây, cứ cho là trung bình một nửa số máy bị lỗi, vậy năm phút đó rơi ${calc('28 * 300 / 2', '4.200')} đơn.

Muốn quay về bản cũ thì lại càng kẹt, vì bản cũ giờ không đọc nổi bảng nữa. Cần một cách đổi mà **lúc nào hai bản code cũng chạy chung được trên một bảng**.

! Nhiều người nghĩ chỉ cần làm lúc ba giờ sáng. Giờ đó ít đơn hơn thật, nhưng chuyện hai bản code cùng chạy thì giờ nào cũng có.

~ Bưu cục in lại phiếu gửi, chuyển ô địa chỉ sang chỗ khác. Trong ngăn kéo của mỗi nhà vẫn còn cả xấp phiếu cũ, nên suốt mấy tháng nhân viên ở quầy phải đọc được cả hai mẫu.`],
      v: sys('Đổi tên cột trong lúc thay máy', 'lb api1 db / . api2 .', 'lb-api1 lb-api2 api1-db api2-db', {
        'Đổi cột trước': [['Cột vừa đổi tên xong. Hai server đều còn chạy code cũ, nên câu nào cũng lỗi.', 'api1>db bad address?; api2>db bad', { name: { api1: 'Code cũ', api2: 'Code cũ' }, tag: { db: ['cột ship_to', 'amber'] }, kv: [['Đơn bị lỗi', 'tất cả', 1]] }], ['Thay được một máy. Khách nào rơi vào máy mới thì đặt được, rơi vào máy cũ thì vẫn lỗi.', 'api1>db ans ship_to; api2>db bad', { name: { api1: 'Code mới', api2: 'Code cũ' }, tag: { db: ['cột ship_to', 'amber'] }, kv: [['Đơn bị lỗi', 'một nửa', 1]] }], ['Thay xong cả hai thì hết lỗi. Còn những đơn rơi trong năm phút vừa rồi thì không lấy lại được.', 'api1>db ans ship_to; api2>db ans', { name: { api1: 'Code mới', api2: 'Code mới' }, tag: { db: ['cột ship_to', 'amber'] }, kv: [['Đơn bị lỗi', 'hết']] }]],
        'Đổi code trước': [['Máy đầu tiên lên code mới và hỏi cột «ship_to», mà bảng chưa có cột đó.', 'api1>db bad ship_to?; api2>db ans', { name: { api1: 'Code mới', api2: 'Code cũ' }, tag: { db: ['cột address', 'amber'] }, kv: [['Đơn bị lỗi', 'một nửa', 1]] }], ['Thay xong cả hai máy thì đơn nào cũng lỗi, cho tới khi có người chạy lệnh đổi tên cột.', 'api1>db bad ship_to?; api2>db bad', { name: { api1: 'Code mới', api2: 'Code mới' }, tag: { db: ['cột address', 'amber'] }, kv: [['Đơn bị lỗi', 'tất cả', 1]] }]] }) },
    { t: 'Một lệnh đổi bảng có thể chặn tất cả mọi người', s: 'Lệnh đổi bảng', g: 'c', src: ['pg-alter', 'pg-cridx', 'do-pg', 'chay'], d: [`
Muốn đổi một bảng, PostgreSQL phải giữ bảng đó cho riêng mình trong chốc lát, nên nó đợi những ai đang đọc bảng làm xong đã. Điều ít người ngờ tới là trong lúc nó đợi, **mọi câu hỏi đến sau cũng phải xếp hàng sau lưng nó**:`, pg({ title: 'Người thứ ba bị vạ lây', run: `A: BEGIN
A: 1
B: đang đợi
C: đang đợi
A: COMMIT
B: ALTER TABLE
C: ít đá` })`
CREATE TABLE orders (id int PRIMARY KEY, note text);
INSERT INTO orders VALUES (88, 'ít đá');

-- máy A
BEGIN;
SELECT count(*) FROM orders;
-- máy B
ALTER TABLE orders ADD COLUMN region text;
-- máy C
SELECT note FROM orders WHERE id = 88;
-- máy A
COMMIT;`, `
Máy A đang làm báo cáo. Máy B muốn thêm một cột nên phải đợi A. Máy C chỉ hỏi một đơn, vốn chẳng vướng gì máy A, vậy mà cũng đứng đợi sau B. Báo cáo chạy năm phút thì app đứng năm phút.

Cách phòng là đặt «lock_timeout», chẳng hạn hai giây. Quá hai giây mà chưa giữ được bảng thì lệnh tự bỏ cuộc, những người phía sau đi tiếp, và bạn chọn lúc khác thử lại.

Giữ được bảng rồi thì giữ lâu hay mau còn tuỳ lệnh. Bảng dưới đây đo trên 2 triệu đơn, cùng chiếc máy ở chương 23:

${grid('Lệnh|Chạy mất|Khách có phải đợi không', [
  ['**Thêm cột trống**, hoặc cột có sẵn một giá trị chung', '11 ms', 'Gần như không'],
  ['**Thêm cột mà mỗi dòng một giá trị riêng**', '4,7 giây', 'Đợi hết, vì máy phải viết lại cả bảng'],
  ['**Đổi kiểu** từ «int» sang «bigint»', '1,9 giây', 'Đợi hết, cũng vì viết lại cả bảng'],
  ['**Dựng index** thường', '0,9 giây', 'Đọc thì được, đặt đơn thì phải đợi'],
  ['**Dựng index** kiểu «CONCURRENTLY»', '1,3 giây', 'Không, lâu nhất 16 ms']], 'Năm lệnh đổi bảng, thời gian chạy trên 2 triệu đơn và việc khách có phải đợi')}

Bảng thật lớn hơn trăm lần thì những con số tính bằng giây kia thành phút.`],
      v: ['timeline', { title: 'Thêm một cột trong lúc báo cáo đang chạy', unit: 'giây', tick: 5, keys: { run: 'Đang chạy', wait: 'Lệnh đổi bảng đợi', block: 'Khách phải đợi' }, modes: [
        { name: 'Không đặt giờ', note: 'Báo cáo chạy 16 giây. Lệnh thêm cột đợi nó, còn mọi khách tới sau thì đợi lệnh thêm cột. App đứng 13 giây.', lanes: [{ n: 'Báo cáo', segs: [[0, 16, 'đọc cả bảng', 'run']] }, { n: 'Thêm cột', segs: [[3, 13, 'đợi báo cáo', 'wait'], [16, .4, '', 'run']] }, { n: 'Khách', segs: [[3.2, 13.2, 'đợi theo', 'block'], [16.4, 3, '', 'run']] }] },
        { name: 'Bỏ cuộc sau 2 giây', note: 'Sau hai giây lệnh tự bỏ cuộc và khách đi tiếp. Lần thử sau, lúc báo cáo đã xong, thì qua ngay.', lanes: [{ n: 'Báo cáo', segs: [[0, 16, 'đọc cả bảng', 'run']] }, { n: 'Thêm cột', segs: [[3, 2, '', 'wait'], [17, .4, '', 'run']] }, { n: 'Khách', segs: [[0, 3.2, '', 'run'], [3.2, 1.8, '', 'block'], [5, 12, 'đặt đơn như thường', 'run'], [17.4, 2, '', 'run']] }] }] }] },
    { t: 'Thêm cột mới, chuyển dần sang, rồi mới bỏ cột cũ', s: 'Thêm trước, bỏ sau', g: 'c', src: ['bl-rollback', 'stripe-migr'], new: { 'expand and contract': 'Cách đổi cấu trúc theo hai chặng. Thêm cái mới vào trước, đợi không ai dùng cái cũ nữa rồi mới bỏ.' }, d: [`
Thay vì đổi tên, hãy thêm hẳn một cột mới và để hai cột sống cùng nhau một thời gian. Cả quãng đường chia thành năm lần phát hành nhỏ:

${grid('Lần phát hành|Server ghi vào|Server đọc từ', [
  ['**1.** Thêm cột «ship_to», để trống', '«address»', '«address»'],
  ['**2.** Bắt đầu ghi cả hai cột', 'cả hai', '«address»'],
  ['**3.** Chép những đơn cũ sang cột mới', 'cả hai', '«address»'],
  ['**4.** Chuyển sang đọc cột mới', 'cả hai', '«ship_to»'],
  ['**5.** Thôi ghi cột cũ, vài tuần sau thì xoá nó', '«ship_to»', '«ship_to»']], 'Năm lần phát hành khi thay một cột, mỗi lần ghi và đọc cột nào')}

Cách này tên là **expand and contract**, nghĩa là nới ra rồi thu lại. Lấy hai dòng liền nhau bất kỳ trong bảng, bạn sẽ thấy code của hai dòng đó chạy chung được. Nhờ vậy lúc thay máy không ai bị lỗi, và đang ở dòng nào cũng lùi về được dòng ngay trước.

Amazon nói cùng ý đó bằng hai chặng. Ở chặng chuẩn bị, mọi máy học cách **đọc kiểu mới** nhưng vẫn ghi kiểu cũ. Tới khi không còn máy nào chưa biết đọc, chặng thứ hai mới bắt đầu **ghi kiểu mới**. Dữ liệu nào sống lâu hơn một lần phát hành cũng nên theo thứ tự này. Chẳng hạn việc nằm trong hàng đợi, bản ghi trong cache, hay phản hồi mà app cũ đang đọc (chương 11).

! Vội nhất thường là lần thứ năm. Trước khi xoá cột cũ, hãy chắc rằng báo cáo, trang quản trị và các script chạy đêm cũng không còn dùng nó. Xoá rồi thì chỉ còn cách lấy lại từ bản sao lưu.`],
      v: ['sorter', { title: 'Hai bản code này chạy chung được không?', ask: 'Số thứ tự là lần phát hành trong bảng của bài. Chạy chung được không?', yes: 'Được', no: 'Không', items: [
        { txt: 'Nửa số server ở lần 1, nửa kia vừa lên lần 2.', yes: true, why: 'Lần 2 vẫn ghi cột cũ, nên server ở lần 1 đọc được mọi đơn.' },
        { txt: 'Đang ở lần 2, chưa chép đơn cũ, mà đã lên thẳng lần 4.', yes: false, why: 'Đơn cũ chưa có gì trong cột mới. Đọc từ đó thì khách thấy địa chỉ trống.' },
        { txt: 'Đang ở lần 4, có lỗi nên quay về lần 3.', yes: true, why: 'Cả hai lần đều ghi đủ hai cột. Quay về lúc nào cũng được, không mất gì.' },
        { txt: 'Nửa số server ở lần 3, nửa kia lên thẳng lần 5.', yes: false, why: 'Đơn do lần 5 ghi không có địa chỉ ở cột cũ, mà lần 3 lại đọc đúng cột đó.' },
        { txt: 'Đã xoá cột «address», rồi muốn quay về lần 4.', yes: false, why: 'Lần 4 còn ghi vào cột cũ. Cột không còn thì mỗi lần đặt đơn là một lần lỗi.' },
        { txt: 'Lần 4 đang chạy, một script đêm vẫn đọc cột «address».', yes: true, why: 'Cột cũ vẫn được ghi đều. Nhưng phải sửa script này trước khi lên lần 5.' }] }] },
    { t: 'Chép đơn cũ sang theo từng lô nhỏ', s: 'Chép dữ liệu cũ', g: 'c', src: ['stripe-migr', 'do-pg', 'tinh'], new: { backfill: 'Việc điền dữ liệu cũ vào cột hay bảng mới, chạy ngầm trong lúc hệ thống vẫn phục vụ khách.' }, d: [`
Từ lúc server ghi cả hai cột, đơn mới nào cũng đủ. Còn hàng triệu đơn cũ thì phải có người đi điền, và việc đó gọi là **backfill**. Viết một câu «UPDATE» cho tất cả là cách ngắn nhất, và cũng là cách làm khách phải đợi lâu nhất. Đo với 2 triệu đơn, câu đó chạy 6,8 giây. Một khách sửa đơn đúng lúc ấy phải đợi 5,8 giây, vì đơn nào đã chép thì bị giữ cho tới khi cả câu lệnh xong.

Chia thành 400 lô, mỗi lô 5.000 đơn, thì tổng cộng mất 7,3 giây. Chậm hơn một chút, nhưng xong lô nào là nhả ra lô đó, nên khách đợi lâu nhất chỉ 48 ms.

Dữ liệu thật thì nhiều hơn hẳn. Đơn của cả năm là ${calc('500000 * 365 / 1e6', '182,5')} triệu, chia được ${calc('500000 * 365 / 5000', '36.500')} lô. Mỗi lô chạy khoảng 18 ms, rồi nghỉ 100 ms để nhường máy cho khách, vậy mất chừng ${calc('36500 * 0.118 / 60', '72')} phút. Hãy ghi lại đã chép tới mã nào, để đứt giữa chừng thì chạy tiếp được từ đó.

! Lô chép chỉ được điền vào chỗ còn trống, đừng đè lên chỗ đã có. Script đọc đơn 89 lúc 9:00:01, khách đổi địa chỉ lúc 9:00:02, script ghi lúc 9:00:03. Nếu ghi đè, địa chỉ mới của khách biến mất mà không có báo lỗi nào.`],
      v: strips('Hai cột trong lúc chép', 'Cột_address Cột_ship_to', [
        ['Vừa thêm cột mới. Ba đơn đang có chỉ nằm ở cột cũ.', ['88 89 90', '-88 -89 -90'], [['Đã khớp', '0 trên 3 đơn', 1]]],
        ['Server bắt đầu ghi cả hai cột. Đơn 91 vừa đặt thì có đủ hai bên, còn đơn cũ vẫn thiếu.', ['88 89 90 +91', '-88 -89 -90 +91'], [['Đã khớp', '1 trên 4 đơn', 1]]],
        ['Lô đầu tiên chép đơn 88 và 89, xong thì nhả ra ngay để khách sửa đơn được.', ['[88 89] 90 91', '+88 +89 -90 91'], [['Đã khớp', '3 trên 4 đơn', 1]]],
        ['Khách đổi địa chỉ đơn 90 trước khi lô sau tới. Server ghi cả hai cột, nên đơn này coi như chép xong.', ['88 89 +90 91', '88 89 +90 91'], [['Đã khớp', '4 trên 4 đơn']]],
        ['Lô sau tới nơi, thấy đơn 90 đã có giá trị nên bỏ qua. Nếu chép đè, địa chỉ khách vừa đổi có thể bị mất.', ['88 89 =90 91', '88 89 =90 91'], [['Đã khớp', '4 trên 4 đơn'], ['Bị đè mất', '0 đơn']]]]) },
    { t: 'So hai bên cho khớp rồi mới chuyển sang đọc', s: 'So hai bên', g: 'm', src: ['stripe-migr', 'gh-scientist', 'chay'], d: [`
Chép xong chưa chắc đã đúng. Có thể còn một đoạn code ở trang quản trị chỉ ghi vào cột cũ mà không ai nhớ ra. Trước khi chuyển sang đọc cột mới, hãy đếm xem còn bao nhiêu đơn mà hai cột khác nhau. Câu đếm này có một cái bẫy:`, pg({ title: 'Hai cách đếm số đơn lệch', run: `0
2` })`
CREATE TABLE orders
  (id int PRIMARY KEY, address text, ship_to text);
INSERT INTO orders VALUES
  (88, '12 Hàng Bông', '12 Hàng Bông'),
  (89, '5 Lý Thái Tổ', NULL),
  (90, '7 Nguyễn Huệ', NULL);

SELECT count(*) FROM orders WHERE ship_to <> address;

SELECT count(*) FROM orders
WHERE ship_to IS DISTINCT FROM address;`, `
Câu đầu báo 0, nghe rất yên tâm, trong khi hai đơn chưa hề được chép. Khi một bên là «NULL», SQL không trả lời đúng hay sai mà trả lời “không biết”, nên dòng đó bị bỏ qua. Còn «IS DISTINCT FROM» thì coi ô trống cũng là một giá trị, nên đếm ra đủ.

Với việc lớn hơn, như chuyển hẳn sang một bảng hay một database khác, Stripe cho code **đọc cả hai nơi** trong từng lời gọi thật. Khách vẫn nhận kết quả từ nơi cũ. Kết quả từ nơi mới chỉ dùng để so, lệch thì báo về cho nhóm. Khi không còn báo lệch nữa, họ chuyển việc đọc sang nơi mới, tiếp theo là việc ghi, và cuối cùng mới xoá dữ liệu cũ.

Mỗi lần chuyển như vậy cũng nên đi qua một công tắc (chương 42), mở cho 1% rồi mới tăng. Nhờ thế, sai thì gạt về trong vài giây. Bạn cũng nên quyết trước là phải bao nhiêu ngày không lệch mới đi tiếp. Nhớ tính cả ngày cuối tháng, vì có những việc mỗi tháng chỉ chạy một lần.`],
      v: seq('Đọc cả hai nơi rồi so', 'app api db1=Bảng_cũ db2=Bảng_mới', {
        'Khớp nhau': [['0>1 ask đơn 88?', 'Khách mở đơn 88 như thường lệ.'], ['1>2 ask đơn 88?', 'Server hỏi bảng cũ, nơi đang được tin.'], ['1>3 ask đơn 88?', 'Cùng lúc đó nó hỏi luôn bảng mới.'], ['1>0 ans từ bảng cũ', 'Khách nhận kết quả của bảng cũ, không phải đợi bảng mới.'], ['1 amber so: giống nhau', 'So xong thì ghi lại một lần khớp. Đủ nhiều ngày chỉ có khớp thì mới chuyển.']],
        'Lệch nhau': [['0>1 ask đơn 89?', 'Một khách khác mở đơn 89.'], ['1>2 ask đơn 89?', 'Server hỏi bảng cũ.'], ['1>3 ask đơn 89?', 'Và hỏi cả bảng mới.'], ['1>0 ans từ bảng cũ', 'Khách vẫn nhận đúng, vì kết quả lấy từ bảng cũ.'], ['1 bad so: thiếu ghi chú', 'Server báo về cho nhóm kèm mã đơn 89. Lần theo mã này sẽ tìm ra đoạn code nào quên ghi vào bảng mới.']] }) },
    { t: 'Khách nhảy từ bản 1 lên thẳng bản 3', s: 'Kho trong điện thoại', g: 'm', src: ['and-roommig', 'ap-schema', 'ap-watchdog', 'chay'], d: [`
Kho dữ liệu trong điện thoại cũng có cấu trúc, và mỗi lần cấu trúc đổi thì app phải tự nâng cấp kho ở lần mở đầu tiên. Hỏng ở đây thì bạn không ngồi đó mà sửa được. Khách cũng không đi từng bản một, có người bỏ qua cả năm rồi mới cập nhật. Vì vậy mỗi lần đổi cấu trúc, hãy viết một bước nâng cấp nhỏ rồi cho chúng chạy nối nhau:`, swift({ title: 'Chạy lần lượt từng bước', run: `Lan: bản 3, 12 Hàng Bông, trả tiền mặt
An: bản 3, 5 Lý Thái Tổ, trả tiền mặt` })`
struct Store {
    var version: Int, order: [String: String]

    mutating func upgrade() {
        if version == 1 {   // đổi tên trường địa chỉ
            let old = order.removeValue(forKey: "address")
            order["ship_to"] = old
            version = 2
        }
        if version == 2 {   // thêm cách trả tiền
            order["pay"] = "tiền mặt"
            version = 3
        }
    }
}
var lan = Store(version: 1,
                order: ["address": "12 Hàng Bông"])
var an = Store(version: 2,
               order: ["ship_to": "5 Lý Thái Tổ"])
lan.upgrade()
an.upgrade()

for (name, s) in [("Lan", lan), ("An", an)] {
    print("\(name): bản \(s.version),",
          "\(s.order["ship_to"] ?? "trống"),",
          "trả \(s.order["pay"] ?? "không rõ")")
}`, `
Lan bỏ qua một bản nên chạy cả hai bước, An chỉ chạy bước sau. SwiftData gọi bộ này là «SchemaMigrationPlan», còn Room trên Android gọi từng bước là «Migration». Đừng xoá bước nào khi còn khách dùng bản cũ, và nên giữ một kho mẫu của mỗi bản để thử.

Rồi cũng có lúc nâng cấp hỏng, vì máy hết chỗ trống hay bị tắt ngang. Khi đó đừng xoá sạch cho nhanh. Menu và đơn cũ thì tải lại được, còn **hàng chờ gửi** (chương 16) chỉ nằm trên đúng chiếc máy này, xoá là mất luôn việc khách đã bấm. Room có sẵn lựa chọn xoá hết làm lại từ đầu, và tài liệu của Android cảnh báo rõ là dữ liệu sẽ mất hẳn.

@ Kho lớn thì nâng cấp mất vài giây. Nếu làm việc đó trên main thread lúc khởi động, khách nhìn màn hình trắng, rồi iOS có thể tắt app vì tưởng nó treo. Lần mở sau lại nâng cấp từ đầu và lại bị tắt. Hãy vẽ màn hình trước, nâng cấp ở nền và hiện “Đang sắp xếp lại dữ liệu”.

# Dữ liệu nào cũng tải lại được từ server thì khỏi viết bước nâng cấp, cứ xoá kho rồi đồng bộ lại. Phía server cũng vậy. App chỉ phục vụ một quán, mười giờ đêm đóng cửa, thì dừng năm phút để đổi bảng rẻ hơn nhiều so với năm lần phát hành.`],
      v: ['sorter', { title: 'Nâng cấp hỏng, xoá phần này được không?', ask: 'App muốn xoá để làm lại từ đầu. Phần này xoá được không?', yes: 'Xoá được', no: 'Phải giữ', items: [
        { txt: 'Menu của các quán đã xem.', yes: true, why: 'Server có đủ, tải lại là xong. Lúc mất mạng thì khách chưa xem được, nhưng không mất gì.' },
        { txt: 'Việc “huỷ đơn 88” đang chờ có mạng để gửi.', yes: false, why: 'Chưa ai ngoài chiếc máy này biết khách đã bấm huỷ. Hãy chép nó ra trước khi đụng tới phần còn lại.' },
        { txt: 'Danh sách 500 đơn đã giao.', yes: true, why: 'Server giữ bản gốc. Nhớ xoá luôn dấu đồng bộ, kẻo app chỉ hỏi phần thay đổi mới và danh sách trống mãi.' },
        { txt: 'Ảnh xác nhận giao hàng mới tải lên được một nửa.', yes: false, why: 'Shipper không chụp lại được nữa. Giữ cả tệp ảnh lẫn chỗ đang gửi dở.' },
        { txt: 'Giỏ hàng khách đang chọn, chưa đặt.', yes: false, why: 'Nếu giỏ chỉ nằm trong máy thì mất là khách phải chọn lại từ đầu, và có khi họ bỏ luôn.' }] }] }],
  quiz: [
    { q: 'Bản code mới đã thôi ghi vào cột «address» và chỉ ghi «ship_to». Mười phút sau có lỗi khác nên nhóm quay về bản trước, vốn đọc «address». Khách sẽ thấy gì?', a: ['Đơn đặt trong mười phút đó hiện địa chỉ trống', 'Mọi thứ như cũ, vì cột «address» vẫn còn trong bảng', 'App báo lỗi cho tới khi thay xong tất cả server'], c: 0, g: 0, at: 3, w: 'Cột còn đó nhưng mười phút vừa rồi không ai ghi vào. Vì vậy giữa hai bản này phải có một bản vẫn ghi cả hai cột mà đã đọc cột mới, để quay về lúc nào cũng được.' },
    { q: 'Lệnh thêm một cột trống chạy thử mất 11 ms. Lúc chạy thật vào chín giờ sáng thì cả app đứng bốn phút. Chuyện gì có khả năng xảy ra nhất?', a: ['Bảng thật có nhiều dòng hơn nên phải viết lại rất lâu', 'Lệnh đợi một báo cáo dài, và mọi câu hỏi sau đợi theo nó', 'Thêm cột làm index hỏng nên câu nào cũng phải quét hết bảng'], c: 1, g: 0, at: 2, w: 'Thêm cột trống không viết lại bảng, dù bảng to cỡ nào. Đặt «lock_timeout» hai giây thì tệ nhất là lệnh bỏ cuộc, còn khách chỉ khựng lại hai giây.' },
    { q: 'App bản mới nâng cấp kho trong máy. Vài khách bản rất cũ mở lên thì app tắt sau chừng hai mươi giây màn hình trắng, và lần nào mở cũng vậy. Sửa ở đâu?', a: ['Nâng cấp ở nền sau khi đã vẽ màn hình, và ghi lại từng bước đã xong', 'Bỏ các bước nâng cấp cũ, để khách chạy thẳng bước mới nhất', 'Xoá sạch kho trong máy mỗi khi thấy phiên bản của nó quá cũ'], c: 0, g: 2, at: 6, w: 'Hệ điều hành tắt app vì main thread bị chiếm quá lâu, mà lần sau lại bắt đầu từ đầu nên không bao giờ xong. Xoá sạch thì hết treo, nhưng mất luôn những việc đang chờ gửi.' },
    { q: 'Đơn cũ đã chép xong sang bảng mới. Kể những gì bạn làm trước khi dám xoá bảng cũ.', g: 1, at: 5, own: 'Đầu tiên tôi đếm số đơn mà hai bên khác nhau, dùng «IS DISTINCT FROM» để không bỏ sót ô trống, và tìm nguyên nhân của từng kiểu lệch. Sau đó tôi cho server đọc cả hai nơi, trả kết quả cũ cho khách và báo về mỗi khi lệch. Khi hai tuần liền không còn báo lệch, có tính cả ngày cuối tháng, tôi chuyển 1% lời gọi sang đọc bảng mới bằng công tắc rồi tăng dần. Tiếp theo mới thôi ghi bảng cũ. Tôi đổi tên bảng cũ trước, đợi thêm vài ngày xem có ai kêu lỗi không, rồi sao lưu và xoá hẳn.' },
    { q: 'Để đỡ nặng máy chính, nhóm cho script chép đọc đơn từ bản sao rồi ghi vào bảng mới ở máy chính. Sau đó có 40 đơn ở bảng mới thiếu thay đổi cuối cùng của khách. Vì sao?', old: 'ban-sao', at: 2, a: ['Máy chính bỏ bớt lời ghi vì script gửi sang quá nhanh', 'Bản sao tự gộp những thay đổi sát nhau thành một lần', 'Bản sao chậm hơn máy chính, nên script đọc phải giá trị cũ'], c: 2, w: 'Bản sao thường chỉ chậm vài mili giây, nhưng lúc script đọc nhiều thì còn chậm hơn nữa. Đọc từ bản sao vẫn được, miễn là lúc ghi chỉ điền chỗ còn trống và sau đó đếm lại số đơn lệch.' }]
}
);

three('phat-hanh-4', 'Từ server', 'Đã lưu trong máy', 'Ghi sẵn trong code');

Object.assign(EX, {
'phat-hanh': [
  ex('Bản 2.10 bị đòi cập nhật lên bản 2.9', [EASY, 2], `
Server cần mọi khách dùng từ bản 2.9 trở lên. Khách đang dùng bản 2.10 mà vẫn bị màn hình cập nhật chặn lại. Sửa phép so sánh để bản 2.10 được dùng tiếp.`,
    'Máy đang so từng chữ một, và chữ “1” đứng trước chữ “9”. Hãy tách số phiên bản theo dấu chấm rồi so bằng số.', `
So hai chuỗi thì máy so từng ký tự từ trái sang. Tới ký tự thứ ba, “1” đứng trước “9”, nên nó cho là 2.10 nhỏ hơn 2.9. Tách ra thành các số 2 và 10 thì so đúng.

Lỗi này nằm im rất lâu, cho tới ngày bạn phát hành bản có số hai chữ số. Trong Swift còn một cách ngắn hơn là «compare(_:options:)» với lựa chọn «.numeric».`, swift({ now: `2.8.3: phải cập nhật
2.9: dùng tiếp
2.10: phải cập nhật` })`
let needed = "2.9"

for mine in ["2.8.3", "2.9", "2.10"] {
    let old = mine < needed
    print("\(mine): \(old ? "phải cập nhật" : "dùng tiếp")")
}`, swift({ run: `2.8.3: phải cập nhật
2.9: dùng tiếp
2.10: dùng tiếp` })`
func parts(_ version: String) -> [Int] {
    version.split(separator: ".").compactMap { Int($0) }
}
let needed = parts("2.9")

for mine in ["2.8.3", "2.9", "2.10"] {
    let old = parts(mine).lexicographicallyPrecedes(needed)
    print("\(mine): \(old ? "phải cập nhật" : "dùng tiếp")")
}`),
  ex('Bản mới ít lỗi hơn, hay chỉ ít người dùng hơn?', [MID, 0], `
Bản 4.2 đang phát cho 5% khách. Đoạn code này so số lần app tắt ngang của hai bản rồi quyết định, và nó bảo cứ phát tiếp. Sửa để nó so cho đúng, và chỉ kết luận khi bản mới đã có đủ người dùng.`,
    'Hai nhóm đông rất khác nhau, nên phải chia cho số người của từng nhóm. «100 * số lần / số người» ra phần trăm.', `
Bản cũ có 5.700 lần tắt ngang trên 1,9 triệu người, tức 0,3%. Bản mới chỉ có 1.200 lần, nhưng trên 100.000 người, nên là 1,2%, gấp bốn lần. Phát tiếp cho mọi người thì mỗi ngày sẽ có 24.000 khách bị.

Điều kiện “đủ 10.000 người” để tránh vội vàng ở ngày đầu. Khi mới có vài trăm người, một hai lần tắt ngang cũng đủ làm tỉ lệ nhảy vọt. Ngưỡng gấp đôi cũng nên ghi sẵn trước khi phát, kẻo tới lúc đó ai cũng muốn đợi thêm chút nữa.`, swift({ now: 'phát tiếp' })`
struct Group { let people: Int, crashes: Int }

let old = Group(people: 1_900_000, crashes: 5_700)
let new = Group(people: 100_000, crashes: 1_200)

let bad = new.crashes > old.crashes
print(bad ? "ngừng phát" : "phát tiếp")`, swift({ run: `bản cũ 0.3%, bản mới 1.2%
ngừng phát` })`
struct Group {
    let people: Int, crashes: Int
    var rate: Double { 100 * Double(crashes) / Double(people) }
}

let old = Group(people: 1_900_000, crashes: 5_700)
let new = Group(people: 100_000, crashes: 1_200)
print("bản cũ \(old.rate)%, bản mới \(new.rate)%")

let bad = new.people >= 10_000 && new.rate > old.rate * 2
print(bad ? "ngừng phát" : "phát tiếp")`),
  ex('Một trường ghi sai làm mất cả tệp cấu hình', [MID, 1], `
Có người gõ nhầm «poll_seconds» thành chữ. App không đọc được tệp nên dùng toàn giá trị ghi sẵn, và bản đồ trực tiếp bị tắt oan. Sửa để trường nào hỏng thì chỉ trường đó dùng giá trị ghi sẵn.`,
    'Viết «init(from:)» riêng. Mỗi trường một lần «try? … decode», không được thì lấy giá trị ghi sẵn.', `
Mỗi trường giờ tự lo phần mình, nên một lỗi gõ nhầm không kéo theo những công tắc khác. App vẫn nên báo về cho nhóm là có trường đọc không được, vì chạy êm quá thì không ai biết mà sửa.

Có một trường hợp nên bỏ cả tệp, là khi hai giá trị phải đi cùng nhau mới có nghĩa, chẳng hạn địa chỉ server mới và khoá đi kèm nó. Lấy một nửa thì còn tệ hơn là dùng bản cũ.`, swift({ now: 'bản đồ: false, hỏi lại sau 30 giây' })`
struct Config: Decodable {
    var live_map = false, poll_seconds = 30
}
let body = Data("""
{"live_map": true, "poll_seconds": "ba mươi"}
""".utf8)

let config = (try? JSONDecoder()
    .decode(Config.self, from: body)) ?? Config()
print("bản đồ: \(config.live_map),",
      "hỏi lại sau \(config.poll_seconds) giây")`, swift({ run: 'bản đồ: true, hỏi lại sau 30 giây' })`
struct Config: Decodable {
    var live_map = false, poll_seconds = 30
    enum Keys: CodingKey { case live_map, poll_seconds }

    init() {}
    init(from decoder: any Decoder) throws {
        let box = try decoder.container(keyedBy: Keys.self)
        live_map = (try? box.decode(
            Bool.self, forKey: .live_map)) ?? live_map
        poll_seconds = (try? box.decode(
            Int.self, forKey: .poll_seconds)) ?? poll_seconds
    }
}
let body = Data("""
{"live_map": true, "poll_seconds": "ba mươi"}
""".utf8)

let config = (try? JSONDecoder()
    .decode(Config.self, from: body)) ?? Config()
print("bản đồ: \(config.live_map),",
      "hỏi lại sau \(config.poll_seconds) giây")`),
  ex('Thiết kế thư viện công tắc cho app', [HARD, 1], `
Nhóm bạn không muốn phụ thuộc vào dịch vụ bên ngoài nên cần tự viết thư viện công tắc dùng chung cho iOS và Android. App có 60 công tắc, 2 triệu khách mỗi ngày. Hãy thiết kế từ API cho lập trình viên gọi, cách lấy và lưu cấu hình, cách chia nhóm, cho tới cách biết một công tắc đang làm hỏng app.`,
    'Bắt đầu từ dòng code mà lập trình viên trong nhóm sẽ gõ. Câu trả lời của nó phải có ngay, dù mạng ra sao.', `
Một cách làm:

- **Cách gọi.** Mỗi công tắc khai báo ở một nơi, gồm tên, giá trị ghi sẵn, người phụ trách và ngày phải dọn. Chỗ dùng chỉ hỏi «flags.liveMap» và có câu trả lời ngay, không phải đợi mạng.
- **Lấy cấu hình.** App hỏi lúc mở lên và lúc quay lại từ nền, cách nhau ít nhất 15 phút, đợi ngẫu nhiên thêm vài giây để hai triệu máy không gọi cùng lúc. Tệp để trên CDN, kèm ETag nên không đổi thì gần như không tốn gì. 60 công tắc chỉ nặng vài KB.
- **Dùng khi nào.** Bản mới có hiệu lực từ lần mở app sau. Riêng công tắc đánh dấu khẩn cấp thì có hiệu lực ngay khi tải về, và có thể đẩy xuống qua kết nối đang mở.
- **Lưu và phòng hờ.** Server, rồi bản đã lưu, rồi giá trị ghi sẵn. Hai lần tắt ngang liền lúc khởi động thì bỏ bản đã lưu.
- **Chia nhóm.** Băm tên công tắc và mã khách ra một số từ 0 tới 9.999 để mở được cả 0,1%. Khách chưa đăng nhập thì dùng một mã ngẫu nhiên cất trong máy. iOS và Android phải dùng cùng một phép băm, và có chung một bộ ví dụ để kiểm thử.
- **Biết công tắc nào có hại.** Mỗi báo cáo lỗi gửi kèm danh sách công tắc đang bật. Lúc khách thật sự thấy tính năng thì ghi một sự kiện, để so hai nhóm cho đúng.
- **Người đổi cấu hình.** Đổi phải có người thứ hai xem, tăng theo nấc, có nhật ký ai đổi gì lúc nào, và một nút quay về bản trước.
- **Khi hỏng.** Server cấu hình ngừng hẳn thì app vẫn chạy với bản đã lưu. Không được có màn hình nào phải đợi nó.

Người chấm muốn nghe bạn nói rõ điều gì xảy ra khi thư viện này hỏng, vì nó nằm dưới mọi tính năng khác. Họ cũng hay hỏi tiếp ai sẽ dọn công tắc cũ, và bao lâu một lần.`),
],
'doi-du-lieu': [
  ex('Thêm một cột bắt buộc, và khách hết đặt được đơn', [EASY, 0], `
Bảng đơn cần thêm cột «pay» để ghi khách trả bằng gì, và nhóm muốn cột này không bao giờ trống. Lệnh thêm cột vừa chạy xong thì những server còn chạy bản cũ không ghi nổi đơn nào. Hãy sửa lệnh thêm cột để bản cũ vẫn ghi được.`,
    'Bản cũ không hề biết có cột «pay». Bảng cần tự điền giúp khi không ai nói gì.', `
Có «DEFAULT» rồi thì bản cũ ghi đơn như thường, và bảng tự điền tiền mặt. Vì giá trị này giống nhau cho mọi dòng nên PostgreSQL cũng không phải viết lại bảng.

Nếu không có giá trị nào hợp lý để điền sẵn thì cứ để cột trống được. Đợi mọi server lên bản mới, điền nốt đơn cũ, rồi mới thêm luật cấm trống.`, pg({ bad: 'null value in column "pay"' })`
CREATE TABLE orders (id int PRIMARY KEY, dish text);

ALTER TABLE orders ADD COLUMN pay text NOT NULL;

-- server bản cũ không biết có cột pay
INSERT INTO orders (id, dish) VALUES (88, 'bún chả');
SELECT * FROM orders;`, pg({ run: '88 | bún chả | tiền mặt' })`
CREATE TABLE orders (id int PRIMARY KEY, dish text);

ALTER TABLE orders
  ADD COLUMN pay text NOT NULL DEFAULT 'tiền mặt';

-- server bản cũ không biết có cột pay
INSERT INTO orders (id, dish) VALUES (88, 'bún chả');
SELECT * FROM orders;`),
  ex('Script chép đè mất địa chỉ khách vừa sửa', [MID, 1], `
Đơn đang được chép sang bảng mới. Khách của đơn 89 vừa đổi địa chỉ, server đã ghi đúng vào cả hai bảng. Vài giây sau, script chép tới nơi với bản nó đọc từ trước, và địa chỉ mới biến mất. Sửa câu lệnh của script để đơn nào đã có ở bảng mới thì để yên.`,
    'Script đang dùng «DO UPDATE» khi gặp đơn đã có. Bảng mới có rồi nghĩa là server đã ghi, và bản đó mới hơn bản script đang cầm.', `
Từ lúc server ghi cả hai bảng, đơn nào đã nằm ở bảng mới thì chắc chắn không cũ hơn bản mà script đang cầm. Vì vậy script chỉ việc thêm đơn còn thiếu, gặp đơn đã có thì bỏ qua.

Thứ tự này rất quan trọng, **ghi cả hai nơi trước, chép đơn cũ sau**. Làm ngược lại thì những đơn khách sửa trong lúc chép sẽ thiếu ở bảng mới mà không ai biết.`, pg({ now: `88 | 12 Hàng Bông
89 | 5 Lý Thái Tổ` })`
CREATE TABLE orders_new (id int PRIMARY KEY, ship_to text);

-- khách vừa đổi địa chỉ đơn 89, server ghi luôn vào đây
INSERT INTO orders_new VALUES (89, '9 Hàng Gai');

-- script chép tới, tay cầm bản đọc từ trước đó
INSERT INTO orders_new VALUES
  (88, '12 Hàng Bông'), (89, '5 Lý Thái Tổ')
ON CONFLICT (id) DO UPDATE SET ship_to = excluded.ship_to;

SELECT * FROM orders_new ORDER BY id;`, pg({ run: `88 | 12 Hàng Bông
89 | 9 Hàng Gai` })`
CREATE TABLE orders_new (id int PRIMARY KEY, ship_to text);

-- khách vừa đổi địa chỉ đơn 89, server ghi luôn vào đây
INSERT INTO orders_new VALUES (89, '9 Hàng Gai');

-- script chép tới, tay cầm bản đọc từ trước đó
INSERT INTO orders_new VALUES
  (88, '12 Hàng Bông'), (89, '5 Lý Thái Tổ')
ON CONFLICT (id) DO NOTHING;

SELECT * FROM orders_new ORDER BY id;`),
  ex('Lan bỏ qua một bản, và app hỏng', [MID, 2], `
An cập nhật đều nên không sao. Lan bỏ qua bản 2, cập nhật thẳng lên bản 3 rồi mở app thì đơn hàng không có cách trả tiền. Tìm chỗ sai trong hàm nâng cấp.`,
    'Kho của Lan đang ở bản 1. Hãy đi theo từng nhánh xem hàm này dừng ở bản mấy.', `
«else if» chỉ cho chạy một nhánh, nên kho của Lan mới lên bản 2 thì dừng. Tách thành hai câu «if» nối nhau, bước nào xong thì ghi lại số bản, và bước kế tiếp tự nhận ra tới lượt mình.

Lỗi này rất khó thấy khi thử, vì máy của người viết app lúc nào cũng đi đủ từng bản. Hãy giữ kho mẫu của từng bản cũ, rồi cho kiểm thử nâng cấp thẳng mỗi kho đó lên bản mới nhất.`, swift({ now: `Lan: bản 2, trả không rõ
An: bản 3, trả tiền mặt` })`
struct Store {
    var version: Int, order: [String: String]

    mutating func upgrade() {
        if version == 1 {
            let old = order.removeValue(forKey: "address")
            order["ship_to"] = old
            version = 2
        } else if version == 2 {
            order["pay"] = "tiền mặt"
            version = 3
        }
    }
}
var lan = Store(version: 1,
                order: ["address": "12 Hàng Bông"])
var an = Store(version: 2,
               order: ["ship_to": "5 Lý Thái Tổ"])
lan.upgrade()
an.upgrade()
for (name, s) in [("Lan", lan), ("An", an)] {
    let pay = s.order["pay"] ?? "không rõ"
    print("\(name): bản \(s.version), trả \(pay)")
}`, swift({ run: `Lan: bản 3, trả tiền mặt
An: bản 3, trả tiền mặt` })`
struct Store {
    var version: Int, order: [String: String]

    mutating func upgrade() {
        if version == 1 {
            let old = order.removeValue(forKey: "address")
            order["ship_to"] = old
            version = 2
        }
        if version == 2 {
            order["pay"] = "tiền mặt"
            version = 3
        }
    }
}
var lan = Store(version: 1,
                order: ["address": "12 Hàng Bông"])
var an = Store(version: 2,
               order: ["ship_to": "5 Lý Thái Tổ"])
lan.upgrade()
an.upgrade()
for (name, s) in [("Lan", lan), ("An", an)] {
    let pay = s.order["pay"] ?? "không rõ"
    print("\(name): bản \(s.version), trả \(pay)")
}`),
  ex('Chuyển đơn sang tám database mà không dừng app', [HARD, 1], `
App lớn lên và một database không ghi kịp nữa. Nhóm quyết định chia đơn ra tám database theo mã khách (chương 27). Có 180 triệu đơn cũ, mỗi ngày thêm nửa triệu đơn, và không được dừng app phút nào. Hãy viết kế hoạch từng bước, mỗi bước nói rõ nếu hỏng thì lùi về đâu.`,
    'Đi theo đúng thứ tự của chương này, là ghi cả hai nơi, chép đơn cũ, so, chuyển đọc, chuyển ghi, rồi mới xoá.', `
Một cách làm:

- **Gom code lại trước.** Mọi nơi đọc ghi đơn phải đi qua một khối duy nhất, kể cả trang quản trị và việc chạy đêm. Không làm bước này thì sẽ luôn có một đoạn code quên ghi sang nơi mới.
- **Ghi cả hai nơi.** Đơn ghi vào database cũ trước, vì nó vẫn là bản gốc. Ghi xong thì đẩy sang nơi mới qua hàng đợi (chương 31), nên nơi mới chậm hay hỏng cũng không ảnh hưởng tới khách. Hỏng thì tắt công tắc, chẳng mất gì.
- **Chép đơn cũ.** Đi theo thứ tự mã đơn, mỗi lô 5.000 đơn, nghỉ giữa các lô, và ghi lại đã tới đâu. Đơn nào nơi mới đã có thì bỏ qua. Khi database cũ chậm hẳn thì tự dừng.
- **So hai bên.** Đọc cả hai nơi với 1% lời gọi thật, khách nhận kết quả của nơi cũ. Song song đó, mỗi đêm đếm số đơn và cộng tiền theo ngày ở hai bên. Lệch chỗ nào thì tìm tận gốc rồi mới chép lại.
- **Chuyển việc đọc.** Mở bằng công tắc cho 1%, 10%, 50% rồi 100% khách, băm theo mã khách để mỗi người chỉ thấy một nơi. Hỏng thì gạt về nơi cũ ngay.
- **Chuyển việc ghi.** Từ đây nơi mới là bản gốc, và **đổi chiều**, nơi mới ghi xong thì đẩy ngược về nơi cũ. Nhờ vậy vài ngày sau vẫn quay về được.
- **Dọn.** Hai tuần yên ổn, gồm cả ngày cuối tháng, thì thôi ghi ngược, sao lưu và tắt database cũ.

Người chấm hay hỏi hai điều. Thứ nhất là lúc nào thì không quay về được nữa, và câu trả lời là từ khi thôi ghi ngược. Thứ hai là câu hỏi nào sẽ chậm đi sau khi chia, như “đơn hôm nay của một quán”, vì khách của quán đó giờ nằm rải ở cả tám nơi.`),
],
});
