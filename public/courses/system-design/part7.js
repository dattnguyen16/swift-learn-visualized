part('Khi một phần bị hỏng',
{
  id: 'thu-lai', name: 'Chờ bao lâu, thử lại mấy lần', sum: 'Lời gọi nào cũng có lúc bị treo. Chương này chọn thời gian chờ, số lần thử lại và cách báo hạn chót cho server, để app thoát ra sớm mà không làm server nặng thêm.',
  goals: ['Chọn được thời gian chờ cho lời gọi từ app và cho lời gọi giữa hai server, kèm lý do', 'Tính được database bị gọi mấy lần khi nhiều tầng cùng thử lại, và chặn được chuyện đó', 'Viết được luật thử lại cho từng loại việc trong app: tự thử, đợi mạng, hỏi khách hay dừng'],
  mine: 'Mở phần cấu hình mạng của app bạn đang làm rồi ghi ra thời gian chờ của từng loại lời gọi, số lần thử lại, và những nơi khác cũng đang thử lại, kể cả thư viện. Câu nào không trả lời được nghĩa là app đang dùng con số mặc định của người khác.',
  steps: [
    { t: 'Một dịch vụ bị treo làm cả server đứng theo', s: 'Treo rồi lan ra', g: 'v', src: ['sre-cascade', 'bl-timeout', 'tinh'], new: { timeout: 'Thời gian tối đa sẽ đợi một câu trả lời. Quá thời gian đó thì bỏ, và coi như chưa rõ kết quả.' }, d: [`
Giữa trưa, dịch vụ bản đồ bị treo. Nó không báo lỗi, chỉ là không bao giờ trả lời. Bạn đoán rằng chỉ phần tính phí giao gặp chuyện, vậy mà nửa phút sau khách mở menu cũng thấy quay mãi, dù menu chẳng dính gì tới bản đồ.

Lý do nằm ở số request mà một server làm được cùng lúc. Giả sử con số đó là 200. Giờ trưa có 2.200 request mỗi giây chia cho 12 server. Bình thường mỗi request xong trong 0,1 giây, nên lúc nào cũng chỉ có khoảng ${calc('2200 / 12 * 0.1', '18')} request đang làm dở. Còn dư rất nhiều.

Bây giờ 5% số request phải hỏi bản đồ, và chúng đứng đợi 60 giây. Số request bị giữ lại sẽ lên tới ${calc('2200 / 12 * 0.05 * 60', '550')}, gần gấp ba sức của server. Thật ra chỉ cần ${calc('200 / (2200 / 12 * 0.05)', '22')} giây là 200 suất đã bị giữ hết, và từ đó request nào tới cũng phải đợi, kể cả request xem menu.

Cách chữa là đặt **timeout**, tức thời gian tối đa sẽ đợi. Chờ 1 giây rồi bỏ thì chỉ có khoảng 9 request bị giữ, và khách vẫn xem menu bình thường. Vì thế **lời gọi nào qua mạng cũng phải có timeout**, kể cả khi hai máy nằm cạnh nhau.

~ Quầy bưu cục có bốn người. Một người gọi hỏi kho, đầu dây bên kia bảo giữ máy rồi im luôn. Thêm vài khách cần hỏi kho nữa là cả bốn người đều đang cầm điện thoại, và khách chỉ tới mua một con tem cũng không ai bán cho.`],
      v: ['sum', { title: 'Bao nhiêu request bị giữ lại?', in: [['Bản đồ trả lời sau', [.1, 1, 5, 30, 600], 4, x => x > 500 ? 'không bao giờ' : `${vn(x)} giây`], ['Server chịu đợi', [.5, 1, 3, 10, 60], 4, x => `tối đa ${vn(x)} giây`]],
        out: (slow, limit) => { const all = Math.round(2200 / 12 * (.95 * .1 + .05 * Math.min(slow, limit))); return [['Khách xem menu', all > 200 ? 'phải đợi' : 'bình thường', all > 200 ? C.coral : C.sage], ['Đang bị giữ', vn(all), all > 200 ? C.coral : C.amber], ['Server làm được', '200', C.cream]]; },
        say: (slow, limit) => { const all = 2200 / 12 * (.95 * .1 + .05 * Math.min(slow, limit)); return all > 200 ? 'Phần tính phí giao chỉ chiếm 5% số request, vậy mà nó giữ hết sức của server.' : slow > limit ? 'Bản đồ vẫn treo, nhưng server bỏ cuộc sớm nên các phần khác không bị ảnh hưởng.' : 'Bản đồ trả lời đủ nhanh nên chưa có gì đáng lo.'; } }] },
    { t: 'Chờ bao lâu là vừa', s: 'Chọn thời gian chờ', g: 'c', src: ['bl-timeout', 'ap-timeout', 'ap-timeres', 'okhttp-client', 'chay'], d: [`
Chờ quá lâu thì chẳng khác gì không có timeout. Còn chờ quá ngắn thì tệ hơn nữa, vì app cắt luôn những lời gọi vẫn đang chạy tốt, và mỗi lần cắt lại sinh ra một lần thử lại. Giữa hai server ở gần nhau, cách hay dùng là nhìn vào p99,9 của bên kia:`, swift({ title: 'Chờ bao lâu thì bao nhiêu lời gọi bị cắt oan?', run: `chờ 80 ms: cắt oan 2573 lần
chờ 150 ms: cắt oan 261 lần
chờ 250 ms: cắt oan 11 lần
chờ 400 ms: cắt oan 0 lần` })`
// 10.000 lời gọi, thời gian tính bằng mili giây
var dice = Dice(state: 36)
let times = (0..<10_000).map { _ in 40 + dice.gap(30) }

for limit in [80.0, 150, 250, 400] {
    let cut = times.count { $0 > limit }
    print("chờ \(Int(limit)) ms: cắt oan \(cut) lần")
}`, `
Chờ 250 ms thì cứ một nghìn lần chỉ cắt oan một lần. Chờ 80 ms thì hơn một phần tư số lời gọi khoẻ mạnh bị bỏ, và server phải làm lại từ đầu.

Lời gọi từ điện thoại thì không áp dụng cách này được, vì sóng yếu có thể cộng thêm vài giây. App thường chờ khoảng 10 tới 15 giây, và cho khách bấm huỷ. Thư viện nào cũng có sẵn một con số, nhưng ít khi đó là con số bạn muốn:

${grid('Đo cái gì|iPhone, URLSession|Android, OkHttp', [
  ['**Nối tới server**', 'tính chung với dòng dưới', '10 giây'],
  ['**Im lặng**, không có thêm byte nào', '60 giây', '10 giây'],
  ['**Cả lời gọi**, từ đầu tới cuối', '7 ngày', 'không giới hạn']], 'Thời gian chờ mặc định trên iPhone và Android')}

! Con số hay được đặt nhất, «timeoutIntervalForRequest», chỉ đo **khoảng im lặng**. Cứ có thêm một ít dữ liệu là đồng hồ đếm lại từ đầu, nên một server nhỏ giọt vài byte mỗi 5 giây có thể giữ màn hình quay mãi. Hãy đặt thêm giới hạn cho cả lời gọi, bằng «timeoutIntervalForResource» hoặc «callTimeout».`],
      v: ['timeline', { title: 'App đặt giới hạn im lặng là 10 giây', unit: 'giây', tick: 5, keys: { run: 'Có thêm dữ liệu', wait: 'Đang đợi', block: 'Báo hết giờ' }, modes: [
        { name: 'Im lặng hẳn', note: 'Không có byte nào trong 10 giây, nên app báo hết giờ đúng như mong đợi.', lanes: [{ n: 'Server', segs: [[0, .6, '', 'run']] }, { n: 'App', segs: [[0, 10.6, 'đợi', 'wait'], [10.6, 3, '', 'block']] }] },
        { name: 'Nhỏ giọt', note: 'Cứ 5 giây lại có vài byte, đồng hồ đếm lại từ đầu. Đã 30 giây mà app vẫn chưa báo gì.', lanes: [{ n: 'Server', segs: [0, 5, 10, 15, 20, 25].map(x => [x, .6, '', 'run']) }, { n: 'App', segs: [[0, 30, 'vẫn đợi', 'wait']] }] },
        { name: 'Giới hạn cả lời gọi', note: 'Vẫn nhỏ giọt như trên, nhưng cả lời gọi chỉ được 15 giây nên app thoát ra.', lanes: [{ n: 'Server', segs: [0, 5, 10].map(x => [x, .6, '', 'run']) }, { n: 'App', segs: [[0, 15, 'đợi', 'wait'], [15, 3, '', 'block']] }] }] }] },
    { t: 'Ba tầng cùng thử lại, database bị gọi 27 lần', s: 'Nhân lên qua các tầng', g: 'c', src: ['sre-cascade', 'sre-overload', 'bl-timeout', 'ap-qa1941', 'okhttp-client', 'tinh'], d: [`
Khách bấm một lần. App gọi tối đa ba lần, mỗi lần tới cổng vào thì cổng vào lại gọi ba lần, rồi server đơn hàng cũng gọi database ba lần. Nếu database đang đuối, một cú bấm biến thành ${calc('3 ** 3', '27')} lần gọi, và nó phải nhận thêm việc đúng vào lúc yếu nhất. Năm tầng như vậy thì thành ${calc('3 ** 5', '243')} lần.

Chẳng ai cố ý làm thế. Mỗi nhóm viết phần của mình, và nhìn riêng từng phần thì thử ba lần nghe rất hợp lý. Có khi chính thư viện đã thử lại mà bạn không hay. URLSession tự gửi lại những request lặp được an toàn như «GET» khi kết nối đứt giữa chừng, còn OkHttp tự nối lại nếu gặp một kết nối cũ đã chết.

Luật để tránh là **mỗi lỗi chỉ có một tầng thử lại**, và đó là tầng nằm ngay sát phía trên chỗ hỏng:

- Sóng điện thoại rớt thì app thử lại, vì chỉ có app biết.
- Một server đơn hàng vừa tắt thì cổng vào gửi sang server khác, app không cần hay.
- Cả nhóm server đều quá tải thì **không ai thử lại hết**. Server nói thẳng điều đó bằng mã «503» kèm «Retry-After», và các tầng phía trên chỉ việc chuyển lời.`],
      v: ['sum', { title: 'Khách bấm một lần', in: [['Số tầng cùng thử lại', [1, 2, 3, 4, 5], 2], ['Mỗi tầng gọi', [1, 2, 3, 4], 2, x => `tối đa ${x} lần`]],
        out: (t, n) => { const all = n ** t; return [['Database bị gọi', `${vn(all)} lần`, all > 5 ? C.coral : C.sage], ['Khách bấm', '1 lần', C.cream], ['Giờ trưa, mỗi giây', `${vn(28 * all)} lần`, all > 5 ? C.coral : C.cream]]; },
        say: (t, n) => n === 1 ? 'Không ai thử lại nên mỗi cú bấm chỉ là một lần gọi. Đổi lại, trục trặc nhỏ nào khách cũng thấy.' : t === 1 ? `Chỉ một tầng thử lại thì lúc tệ nhất database nhận gấp ${n}.` : `${t} tầng, mỗi tầng ${n} lần, nhân với nhau thành ${vn(n ** t)}. Giờ trưa có 28 đơn mỗi giây.` }] },
    { t: 'Giới hạn tổng số lần thử lại của cả app', s: 'Ngân sách thử lại', g: 'c', src: ['sre-overload', 'bl-timeout', 'chay'], new: { 'retry budget': 'Ngân sách thử lại: tổng số lần được phép thử lại, tính theo số lần gọi thành công gần đây.' }, d: [`
Ở chương 20, app đợi lâu dần rồi mới nối lại, và mỗi máy đợi một khoảng ngẫu nhiên. Làm vậy thì các lần thử được dàn ra cho đều, nhưng không bớt đi lần nào. Server hỏng mười phút thì việc nào cũng vẫn được gọi đủ ba lần, nên vừa sống lại nó đã phải gánh gấp ba.

Vì vậy cần thêm một **retry budget**, tức ngân sách thử lại. Cứ mười lần gọi thành công thì được thêm một lần thử lại. Lỗi lẻ tẻ thì lúc nào cũng đủ để thử, còn khi hỏng hàng loạt thì ngân sách cạn rất nhanh và app tự ngừng:`, swift({ title: '1.000 việc, mỗi việc thử tối đa ba lần', run: `hỏng 1%: 1007 lần gọi, có ngân sách 1007
hỏng 50%: 1762 lần gọi, có ngân sách 1060
hỏng 100%: 3000 lần gọi, có ngân sách 1010` })`
struct Budget {
    var tokens = 10.0
    mutating func succeeded() {
        tokens = min(10, tokens + 0.1)
    }
    mutating func mayRetry() -> Bool {
        guard tokens >= 1 else { return false }
        tokens -= 1
        return true
    }
}

func calls(failing rate: Double, budgeted: Bool) -> Int {
    var dice = Dice(state: 4), budget = Budget(), calls = 0
    for _ in 1...1_000 {
        for attempt in 1...3 {
            calls += 1
            if Double.random(in: 0..<1, using: &dice) >= rate {
                budget.succeeded()
                break
            }
            if budgeted, attempt < 3, !budget.mayRetry() { break }
        }
    }
    return calls
}

for rate in [0.01, 0.5, 1] {
    print("hỏng \(Int(rate * 100))%:",
          calls(failing: rate, budgeted: false),
          "lần gọi, có ngân sách",
          calls(failing: rate, budgeted: true))
}`, `
Hỏng 1% thì hai cách như nhau, khách vẫn được thử lại. Hỏng hẳn thì một bên gọi gấp ba, còn bên kia chỉ gọi thêm 1%. Google chỉ cho mỗi bên gọi thử lại tối đa 10% số request, và bộ thư viện của AWS đã có sẵn cơ chế tương tự từ năm 2016.

! Ngân sách phải nằm ở **một nơi dùng chung** cho cả app. Màn hình nào cũng tự có một ngân sách riêng thì mười màn hình vẫn là mười lần đập vào server.`],
      v: ['cols', { title: 'Server nhận bao nhiêu lần gọi cho 1.000 việc?', x: 'Tỷ lệ bị hỏng', at: 6, cap: [1500, 'server chịu được'], modes: [
        { name: 'Thử tối đa 3 lần', list: [0, .01, .05, .1, .2, .5, 1].map(r => [`${r * 100}%`, Math.round(1000 * (1 + r + r * r))]), note: (n, v) => v > 1500 ? `Hỏng ${n} thì server nhận ${vn(v)} lần gọi. Nó đang yếu mà lại phải gánh thêm.` : `Hỏng ${n} thì có ${vn(v)} lần gọi, server vẫn chịu được.` },
        { name: 'Có ngân sách 10%', list: [0, .01, .05, .1, .2, .5, 1].map(r => [`${r * 100}%`, Math.round(1000 + Math.min(1000 * (r + r * r), 10 + 100 * (1 - r)))]), note: (n, v) => `Hỏng ${n} thì có ${vn(v)} lần gọi. Dù hỏng nặng tới đâu, số lần gọi cũng chỉ tăng thêm cỡ một phần mười.` }] }] },
    { t: 'Báo cho server biết app còn đợi được bao lâu', s: 'Hạn chót đi theo', g: 'c', src: ['sre-cascade', 'grpc-dl', 'chay'], new: { 'deadline propagation': 'Gửi kèm thời gian còn lại theo từng lời gọi, để server phía trong biết khi nào làm tiếp là vô ích.' }, d: [`
App đợi 3 giây rồi thôi, khách đã thấy câu báo lỗi. Nhưng request vẫn nằm trong hàng của server. Vài giây sau tới lượt, server cặm cụi tính phí, ghi đơn, rồi trả lời vào một kết nối đã đóng. Lúc vắng thì không sao. Lúc đông thì server dồn sức làm cho những người đã bỏ đi, còn người đang đợi lại phải đợi thêm.

Cách chữa là gửi kèm **thời gian còn lại**, và mỗi chặng trừ đi phần mình đã dùng. Trước khi bắt tay vào một việc, server xem còn kịp hay không:`, swift({ title: 'App chỉ đợi 3 giây', run: `cổng vào: xong, còn 2800 ms
đợi trong hàng: xong, còn 800 ms
tính phí giao: xong, còn 200 ms
ghi đơn: cần 400 ms, chỉ còn 200 ms nên dừng` })`
let steps = [
    ("cổng vào", 200), ("đợi trong hàng", 2_000),
    ("tính phí giao", 600), ("ghi đơn", 400),
]
var left = 3_000

for (name, needs) in steps {
    guard needs <= left else {
        print("\(name): cần \(needs) ms,",
              "chỉ còn \(left) ms nên dừng")
        break
    }
    left -= needs
    print("\(name): xong, còn \(left) ms")
}`, `
Cách này gọi là **deadline propagation**. Hãy gửi **khoảng thời gian còn lại**, như “còn 2.800 ms”, chứ đừng gửi giờ trên đồng hồ, vì đồng hồ hai máy lệch nhau (chương 17). gRPC làm sẵn việc này, còn với REST thì app và server tự thống nhất một header.

! Chỉ được dừng **trước khi** bắt đầu việc có hậu quả thật. Đã nhờ ngân hàng trừ tiền rồi thì phải theo tới cùng, vì hết giờ không có nghĩa là chưa trừ (chương 35).`],
      v: ['timeline', { title: 'Hàng của server đang dài 4 giây', unit: 'giây', tick: 1, keys: { wait: 'Đang đợi', run: 'Làm có ích', block: 'Làm vô ích', other: 'Đã bỏ đi' }, modes: [
        { name: 'Không ai báo hạn', note: 'App bỏ đi từ giây thứ 3. Server không biết nên vẫn làm hết 2 giây, và khách sau phải đợi theo.', lanes: [{ n: 'Khách An', segs: [[0, 3, 'đợi', 'wait'], [3, 5, 'đã đi', 'other']] }, { n: 'Server', segs: [[4, 2, 'việc của An', 'block'], [6, 2, 'Bảo', 'run']] }, { n: 'Khách Bảo', segs: [[4, 4, 'đợi', 'wait']] }] },
        { name: 'Mang theo hạn 3 giây', note: 'Tới lượt An, server thấy đã quá hạn nên bỏ qua ngay và làm cho Bảo.', lanes: [{ n: 'Khách An', segs: [[0, 3, 'đợi', 'wait'], [3, 5, 'đã đi', 'other']] }, { n: 'Server', segs: [[4, 2, 'Bảo', 'run']] }, { n: 'Khách Bảo', segs: [[4, 2, 'đợi', 'wait']] }] }] }] },
    { t: 'App tự thử lại việc nào, và khi nào thì dừng', s: 'Luật cho cả app', g: 'm', src: ['ap-qa1941', 'ap-wait', 'az-storm', 'bl-timeout', 'and-work'], d: [`
Bảng mã lỗi ở chương 9 đã trả lời câu “lỗi này có đáng thử lại không”. Giờ thêm câu thứ hai là với **loại việc này** thì thử mấy lần, và hết lượt thì làm gì:

${grid('Việc|App tự làm|Hết lượt thì', [
  ['**Mở menu**, chỉ đọc', 'Hiện bản trong máy trước, gọi lại một lần sau nửa giây', 'Giữ bản cũ, ghi giờ cập nhật'],
  ['**Đặt đơn**, có khoá', 'Gọi lại một lần bằng đúng khoá cũ', 'Nói là chưa rõ, rồi hỏi server'],
  ['**Gửi vị trí** shipper', 'Không gửi lại, 4 giây nữa đã có vị trí mới', 'Không cần báo'],
  ['**Đồng bộ ở nền**', 'Đợi có mạng, nghỉ lâu dần tới vài giờ', 'Để lần mở app sau']], 'Luật thử lại cho bốn loại việc trong app')}

Ba điều áp dụng cho mọi dòng trong bảng:

- **Tính cả tổng thời gian.** Khách chịu đợi khoảng 10 giây, mà mỗi lần gọi chờ 4 giây, nên chỉ đủ chỗ cho hai lần. Lần thứ ba là làm cho một người đã tắt app.
- **Không có mạng thì đừng đếm giờ để thử.** Nhờ hệ điều hành báo khi có mạng lại, bằng «waitsForConnectivity» trên iPhone hoặc điều kiện mạng của WorkManager trên Android.
- **Ngón tay của khách cũng là một tầng thử lại.** Khoá nút trong lúc đang gọi, và khoá thêm vài giây nếu server vừa nói là đang bận.

@ Người gặp timeout nhiều nhất là khách ở nơi sóng yếu, và họ không có mặt trong số liệu của server vì request chưa tới nơi. Hãy đếm số lần hết giờ ngay trong app, theo loại mạng và theo màn hình (chương 39). Không đếm thì bạn sẽ tưởng mọi việc vẫn ổn.

# App vài nghìn người dùng, gọi thẳng tới một server, thì chưa cần ngân sách hay báo hạn chót. Đặt timeout cho mọi lời gọi, tự thử lại đúng một lần với việc chỉ đọc, và có nút Thử lại cho khách là đủ dùng rất lâu.`],
      v: ['sorter', { title: 'App có nên tự gọi lại ngay không?', ask: 'Gọi lại ngay có ích không?', yes: 'Gọi lại một lần', no: 'Đừng gọi lại', items: [
        { txt: 'Tải menu, kết nối đứt sau 2 giây.', yes: true, why: 'Việc chỉ đọc nên gọi lại không hại gì, mà lỗi này thường hết ngay.' },
        { txt: 'Máy đang ở chế độ máy bay.', yes: false, why: 'Gọi bao nhiêu lần cũng vậy. Đợi hệ điều hành báo có mạng.' },
        { txt: 'Đặt đơn hết giờ, app vẫn giữ idempotency key.', yes: true, why: 'Đúng khoá cũ thì server không tạo đơn thứ hai, nên gọi lại là cách hỏi kết quả nhanh nhất.' },
        { txt: 'Server trả «422», voucher đã hết hạn.', yes: false, why: 'Gửi lại y như cũ thì vẫn bị từ chối. Báo cho khách sửa.' },
        { txt: 'Server trả «503», ngân sách của app đã cạn.', yes: false, why: 'Ngân sách cạn nghĩa là nhiều lời gọi khác cũng đang hỏng. Dừng lại để server có dịp hồi phục.' },
        { txt: 'Gửi vị trí shipper bị lỗi.', yes: false, why: 'Bốn giây nữa có vị trí mới hơn, gửi lại vị trí cũ chỉ tốn pin.' }] }] }],
  quiz: [
    { q: 'App đã đặt «timeoutIntervalForRequest» là 10 giây, vậy mà trên mạng yếu màn hình chi tiết đơn có lúc quay hơn một phút. Điều gì giải thích được chuyện này?', a: ['Dữ liệu vẫn nhỏ giọt về, nên đồng hồ cứ đếm lại', 'iOS bỏ qua con số này khi máy dùng sóng di động', 'Con số này chỉ dùng cho lần gọi đầu tiên của app'], c: 0, g: 0, at: 2, w: 'Con số đó đo khoảng im lặng giữa hai lần có dữ liệu. Muốn chắc chắn thoát ra thì đặt thêm giới hạn cho cả lời gọi, và để khách bấm huỷ được.' },
    { q: 'Database đang chậm. Biểu đồ cho thấy nó nhận gấp chín lần số việc mà khách yêu cầu. Nên nghi điều gì trước tiên?', a: ['Cache bị xoá, nên câu nào cũng phải hỏi database', 'Hai tầng phía server đều gọi ba lần cho một lỗi', 'Load balancer gửi một request tới cả chín server'], c: 1, g: 1, at: 3, w: 'Chín là ba nhân ba, dấu hiệu rất quen của hai tầng cùng thử lại. Mất cache thì số lần hỏi cũng tăng, nhưng tăng theo tỷ lệ trúng cache chứ không tròn trịa như vậy. Biểu đồ số lần thử lại của từng tầng sẽ cho câu trả lời chắc chắn.' },
    { q: 'Lúc quá tải, một nửa số việc server làm xong là cho những request mà app đã bỏ từ trước. Sửa thế nào cho trúng?', a: ['Tăng thời gian chờ của app, để khách kịp nhận được kết quả', 'Xếp request tới trước lên đầu hàng, để không ai bị bỏ sót', 'Gửi kèm thời gian còn lại, hết hạn thì server bỏ việc đó'], c: 2, g: 1, at: 5, w: 'Bắt khách đợi lâu hơn thì hàng càng dài. Làm theo thứ tự tới trước thì luôn gặp đúng những người đợi lâu nhất, cũng là những người dễ bỏ đi nhất. Biết hạn chót thì server bỏ qua họ ngay, không tốn công.' },
    { q: 'Bạn nhận một app mà lời gọi nào hỏng cũng được gọi lại, cứ mỗi giây một lần, tới khi được thì thôi. Hãy viết lại luật cho ba việc: mở menu, đặt đơn, và đồng bộ ở nền.', g: 2, at: 6, own: 'Mở menu thì hiện bản trong máy trước, gọi mới với giới hạn khoảng 10 giây, hỏng thì gọi lại một lần sau nửa giây cộng thêm một khoảng ngẫu nhiên, rồi thôi và giữ bản cũ. Đặt đơn thì gọi lại một lần bằng đúng idempotency key cũ, vẫn chưa được thì nói là chưa rõ kết quả và hỏi server, không để khách bấm đặt mới. Đồng bộ ở nền thì đợi hệ điều hành báo có mạng, mỗi lần hỏng nghỉ lâu gấp đôi, tối đa vài giờ. Cả ba dùng chung một ngân sách thử lại, và luôn nghe theo «Retry-After» nếu server có dặn.' },
    { q: 'Server sập một phút rồi sống lại. Hai mươi nghìn app đều đợi đúng 5 giây rồi gọi lại, và server sập tiếp. Cần đổi gì trong app?', old: 'trieu-ket-noi', at: 4, a: ['Đợi 30 giây thay vì 5 giây, để server có thêm thời gian', 'Mỗi máy đợi một khoảng ngẫu nhiên, và lâu dần sau mỗi lần', 'Gọi lại ngay lập tức, để server biết là vẫn còn người dùng'], c: 1, w: 'Đợi 30 giây thì hai mươi nghìn máy vẫn tới cùng một lúc, chỉ là muộn hơn. Phần ngẫu nhiên mới là phần dàn chúng ra. Đây cũng là lý do nên cộng thêm một khoảng ngẫu nhiên vào mọi việc chạy theo giờ.' }]
}
,
{
  id: 'qua-tai', name: 'Khi quá nhiều người cùng vào', sum: 'Đông vượt sức thì server làm hết công suất mà gần như không ai được phục vụ. Chương này đặt giới hạn cho từng người, từ chối đúng việc, và để app vẫn dùng được khi thiếu vài phần.',
  goals: ['Thiết kế được giới hạn số lần gọi cho một API: đếm theo ai, đếm ở đâu, và trả lời app thế nào', 'Giải thích được vì sao phải từ chối sớm, và chọn được việc nào bị từ chối trước', 'Dùng cầu dao và bản trả lời rút gọn để một phần bị hỏng không kéo theo cả màn hình'],
  mine: 'Chọn màn hình đông người dùng nhất trong app của bạn, liệt kê những lời gọi nó cần. Đánh dấu lời gọi nào mất đi mà khách vẫn làm được việc chính, rồi tắt thử từng cái bằng một công cụ chặn mạng xem màn hình còn dùng được không.',
  steps: [
    { t: 'Đông hơn sức một chút, và gần như không ai được phục vụ', s: 'Làm nhiều mà uổng', g: 'v', src: ['bl-shed', 'sre-cascade', 'chay'], d: [`
Đúng 12 giờ, nhóm marketing gửi thông báo tặng voucher, số khách vào app tăng thêm một phần năm. Server chạy hết công suất mà gần như không ai đặt được đơn. Nghe rất vô lý, vì đáng lẽ nó vẫn phải phục vụ được bằng mọi ngày.

Hãy nhìn vào cái hàng. Mỗi giây server làm xong 100 việc mà có 120 người tới, nên hàng dài thêm 20 người sau mỗi giây. Chẳng mấy chốc, người đứng đầu hàng đã đợi quá 3 giây và tắt app rồi. Server không biết nên vẫn làm. Từ lúc đó, việc nào nó làm xong cũng là làm cho một người đã bỏ đi:`, swift({ title: 'Bao nhiêu khách được phục vụ kịp trong mỗi giây?', run: `80 khách tới: kịp 80, giữ hàng ngắn: 80
120 khách tới: kịp 35, giữ hàng ngắn: 100
150 khách tới: kịp 17, giữ hàng ngắn: 100
300 khách tới: kịp 8, giữ hàng ngắn: 100` })`
// server làm xong 100 việc mỗi giây, khách đợi 3 giây
func useful(_ load: Int, limit: Int) -> Int {
    var queue: [Int] = [], done = 0
    for now in 0..<60 {
        let room = max(0, limit - queue.count)
        queue += Array(repeating: now, count: min(load, room))
        let batch = queue.prefix(100)
        done += batch.count { now - $0 <= 3 }   // còn đợi
        queue.removeFirst(batch.count)
    }
    return done / 60
}

for load in [80, 120, 150, 300] {
    print("\(load) khách tới:",
          "kịp \(useful(load, limit: .max)),",
          "giữ hàng ngắn: \(useful(load, limit: 200))")
}`, `
Chỉ đông hơn sức một phần năm mà mỗi giây còn 35 người được phục vụ kịp. Con số thứ hai trên mỗi dòng là cùng server đó, nhưng khi hàng đã có 200 người thì nó **từ chối người tới sau ngay lập tức**. Lúc nào cũng có 100 người xong việc, còn người bị từ chối thì biết liền chứ không phải đợi.

Cả chương này là các cách để nói “không” cho đúng người và đúng lúc.

~ Bưu cục mỗi giờ chỉ phục vụ được trăm người. Bảo vệ đứng ở cửa nói “hết số rồi, 3 giờ bác quay lại” thì trăm người bên trong vẫn xong việc. Cho tất cả vào thì ai cũng đợi tới lúc phải đi đón con, và khi gọi tới số của họ thì không còn ai đứng đó.`],
      v: ['cols', { title: 'Server làm được 100 việc mỗi giây', x: 'Số khách tới mỗi giây', at: 3, top: 110, modes: [
        { name: 'Cho tất cả vào hàng', list: [['50', 50], ['80', 80], ['100', 100], ['120', 35], ['150', 17], ['200', 11], ['300', 8]], note: (n, v) => +n <= 100 ? `Mỗi giây có ${n} khách tới và ai cũng được phục vụ kịp.` : `${n} khách tới thì chỉ còn ${v} người mỗi giây được phục vụ kịp. Server vẫn làm đủ 100 việc, phần lớn cho người đã đi.` },
        { name: 'Giữ hàng ngắn', list: [['50', 50], ['80', 80], ['100', 100], ['120', 100], ['150', 100], ['200', 100], ['300', 100]], note: (n, v) => +n <= 100 ? `Mỗi giây có ${n} khách tới và ai cũng được phục vụ kịp.` : `${n} khách tới, 100 người được phục vụ và ${n - 100} người bị từ chối ngay.` }] }] },
    { t: 'Mỗi người chỉ được gọi một số lần nhất định', s: 'Giới hạn từng người', g: 'c', src: ['stripe-rate', 'bl-fair', 'rfc-429', 'rfc-share', 'cf-count', 'chay'], new: { 'rate limit': 'Số lần tối đa một người được gọi trong một khoảng thời gian. Quá thì server trả mã 429.', 'token bucket': 'Cách đếm bằng một cái xô: gọi một lần thì lấy ra một lượt, và lượt mới được thêm vào đều đặn theo thời gian.' }, d: [`
Đôi khi server mệt không phải vì đông khách. Có thể một bản app bị lỗi gọi tìm kiếm liên tục trong vòng lặp, hoặc ai đó viết công cụ quét hết menu. Một người như vậy chiếm phần của cả nghìn người khác. **Rate limit** đặt ra số lần tối đa cho từng người, quá thì server trả ngay mã «429».

Cách đếm hay dùng nhất là **token bucket**, một cái xô đựng lượt gọi. Xô của ô tìm kiếm trong server của khoá chứa được 3 lượt, và cứ 2 giây lại thêm một lượt. Bạn thử gọi liền năm lần:`, http({ title: 'Ba lần đầu được nhận, hai lần sau thì không', run: `200
200
200
429
429
sau 2 giây: 200` })`
for i in 1 2 3 4 5; do
  curl -o /dev/null -w '%{http_code}\n' \
    'localhost:8080/search?q=pho'
done
sleep 2
curl -o /dev/null -w 'sau 2 giây: %{http_code}\n' \
  'localhost:8080/search?q=pho'`, `
Cái xô cho phép gọi dồn một chút, vì người thật vẫn hay mở app rồi bấm vài cái liền. Cách đơn giản hơn là đếm trong từng phút rồi xoá về 0, nhưng nó hở đúng lúc sang phút mới. Dùng hết lượt ở giây cuối rồi dùng hết lượt mới ở giây kế tiếp là được gọi gấp đôi.

Quan trọng không kém là **đếm theo ai**. Đã đăng nhập thì đếm theo tài khoản, chưa đăng nhập thì đếm theo máy. Địa chỉ mạng chỉ nên dùng để chặn ở mức rất cao.

! Đếm theo địa chỉ mạng rất dễ chặn oan. Nhà mạng di động cho nhiều điện thoại đi ra Internet bằng chung một địa chỉ, nên một người quét menu có thể làm cả nghìn khách khác nhận «429».`],
      v: ['bucket', { title: 'Bạn thử gọi dồn xem', modes: [
        { name: 'Token bucket', cap: 5, per: 1, note: 'Xô có 5 lượt, mỗi giây được thêm một. Hãy gọi dồn cho tới khi bị từ chối, rồi đợi.' },
        { name: 'Đếm trong 10 giây', cap: 5, every: 10, at: 9, note: 'Mỗi 10 giây được 5 lần, và bây giờ là giây thứ 9. Gọi dồn 5 lần, đợi 1 giây, rồi gọi dồn 5 lần nữa.' }] }] },
    { t: 'Mười hai server phải đếm chung một con số', s: 'Đếm ở đâu', g: 'c', src: ['redis-rate', 'stripe-rate', 'cf-count', 'dr-rate', 'do-redis', 'tinh'], d: [`
Giả sử mỗi người được gọi 10 lần mỗi giây, và mỗi server tự đếm lấy. Load balancer chia lời gọi của một người ra cả 12 server, nên thật ra người đó gọi được ${calc('10 * 12', '120')} lần. Vì vậy con số phải nằm ở một nơi chung, thường là Redis. Việc đếm thì đặt ngay ở cổng vào (chương 32), để request thừa không chạm tới server nào bên trong.

Hai điều dễ làm sai:

- **Đọc rồi mới ghi.** Hai cổng cùng đọc thấy còn một lượt thì cùng cho qua, y hệt lỗi hai shipper nhận một đơn ở chương 34. Tăng số đếm và kiểm tra phải gói trong một lệnh duy nhất, như «INCR» của Redis.
- **Quên nghĩ tới lúc kho đếm bị mất.** Cho qua hết hay chặn hết là điều phải chọn trước. Tìm quán thì cho qua, vì thà chịu tải còn hơn để cả app không tìm được gì. Gửi tin nhắn xác nhận thì chặn, vì mỗi tin tốn tiền thật.

Đếm như vậy không đắt. Trên máy đo của khoá, Redis đếm được khoảng 130.000 lần mỗi giây, mỗi lần chừng 0,3 ms. Cả app lúc giờ trưa mới có 2.200 request mỗi giây.

Đã đếm rồi thì nên nói luôn cho app biết còn bao nhiêu lượt, để app tự chậm lại trước khi bị từ chối. IETF đang soạn header «RateLimit» cho việc này. Tới tháng 11/2026 nó vẫn là bản nháp, nên mỗi dịch vụ còn đặt một tên riêng.`],
      v: sys('An gọi 10 lần liền, giới hạn là 5', 'app gate1 cache / . gate2 api', 'app-gate1 app-gate2 gate1-cache gate2-cache gate1-api gate2-api', {
        'Mỗi cổng tự đếm': [['Năm lời gọi rơi vào cổng 1, năm lời gọi rơi vào cổng 2.', 'app>gate1 ask 5 lần; app>gate2 ask 5 lần', { name: { gate1: 'Cổng 1', gate2: 'Cổng 2', cache: 'Kho đếm' }, dim: 'cache', kv: [['Cổng 1 đếm', '5'], ['Cổng 2 đếm', '5']] }], ['Cổng nào cũng thấy chưa quá 5, nên cả mười lần đều đi qua.', 'gate1>api ask 5; gate2>api ask 5 lần', { name: { gate1: 'Cổng 1', gate2: 'Cổng 2', cache: 'Kho đếm' }, dim: 'cache', kv: [['Được nhận', '10 lần', 1]] }]],
        'Đếm chung': [['Mỗi lời gọi tới cổng nào thì cổng đó tăng số đếm chung.', 'gate1>cache ask tăng 5; gate2>cache ask tăng 5', { name: { gate1: 'Cổng 1', gate2: 'Cổng 2', cache: 'Kho đếm' }, kv: [['Kho đếm', '10']] }], ['Kho đếm trả về con số mới. Lần thứ sáu trở đi nhận 429.', 'cache>gate1 ans 3 được; gate1>api ask 3; gate2>api ask 2', { name: { gate1: 'Cổng 1', gate2: 'Cổng 2', cache: 'Kho đếm' }, kv: [['Được nhận', '5 lần', 1], ['Bị từ chối', '5 lần']] }]],
        'Kho đếm bị mất': [['Cả hai cổng hỏi kho đếm mà không ai trả lời.', 'gate1>cache bad tăng 5; gate2>cache bad tăng 5', { name: { gate1: 'Cổng 1', gate2: 'Cổng 2', cache: 'Kho đếm' }, tag: { cache: ['mất', 'bad'] }, kv: [['Đợi kho đếm', 'tối đa 5 ms']] }], ['Đây là API tìm quán, nên hai cổng cho qua hết và báo động cho người trực.', 'gate1>api ask 5; gate2>api ask 5 lần', { name: { gate1: 'Cổng 1', gate2: 'Cổng 2', cache: 'Kho đếm' }, tag: { cache: ['mất', 'bad'] }, kv: [['Được nhận', '10 lần'], ['Khách', 'không hề hay', 1]] }]] }) },
    { t: 'Ai cũng gọi vừa phải mà vẫn quá đông', s: 'Từ chối bớt việc', g: 'c', src: ['stripe-rate', 'sre-overload', 'bl-shed', 'chay', 'tinh'], new: { 'load shedding': 'Server tự từ chối bớt việc khi sắp quá sức, để những việc đã nhận vẫn xong đúng hạn.' }, d: [`
Rate limit chỉ chặn được người gọi quá nhiều. Lúc khuyến mãi thì ai cũng gọi vừa phải, chỉ là đông người quá. Server phải tự thấy mình sắp quá sức rồi **từ chối bớt**, tiếng Anh là **load shedding**. Nó trả «503» thật nhanh, trước khi đụng tới database, vì từ chối mà tốn công thì cũng chẳng cứu được gì.

Từ chối ai trước mới là phần đáng nghĩ. Stripe luôn chừa một phần server cho việc tạo giao dịch, còn xem danh sách thì bị cắt sớm hơn. Google xếp request thành bốn mức quan trọng. App giao đồ ăn thì ba mức là đủ:`, swift({ title: 'Càng bận thì càng nhiều loại việc bị từ chối', run: `bận 50%: suggest nhận, menu nhận, order nhận
bận 80%: suggest 503, menu nhận, order nhận
bận 95%: suggest 503, menu 503, order nhận` })`
enum Work: CaseIterable { case suggest, menu, order }

func accepts(_ work: Work, busy: Double) -> Bool {
    switch work {
    case .suggest: busy < 0.7      // gợi ý, tải sẵn
    case .menu: busy < 0.9         // khách đang xem
    case .order: busy < 1          // đặt đơn, trả tiền
    }
}

for busy in [0.5, 0.8, 0.95] {
    let list = Work.allCases.map {
        "\($0) \(accepts($0, busy: busy) ? "nhận" : "503")"
    }
    print("bận \(Int(busy * 100))%:",
          list.joined(separator: ", "))
}`, `
App là nơi biết rõ nhất một lời gọi phục vụ việc gì. Cũng là đường dẫn «/shops», khách đang nhìn vào màn hình thì quan trọng, còn app tải sẵn cho lần sau thì không. Vì thế app nên ghi mức quan trọng vào một header, và các server bên trong cứ thế chuyển tiếp.

! Mã «429» nghĩa là **bạn** gọi nhiều quá, còn «503» nghĩa là **server** đang quá sức. App xử lý hai mã này gần giống nhau, nhưng người trực nhìn vào thì thấy hai chuyện khác hẳn, nên server phải trả cho đúng.`],
      v: ['sum', { title: 'Server chỉ làm được 100 việc mỗi giây', in: [['Khách tới', [80, 120, 150, 200, 300], 4, x => `${x} việc mỗi giây`], ['Từ chối', [0, 1], 0, x => x ? 'theo mức quan trọng' : 'ai xui thì chịu']],
        out: (load, smart) => { const need = [.1, .6, .3].map(k => k * load); let left = 100; const got = need.map(n => { const g = smart ? Math.min(n, left) : n * Math.min(1, 100 / load); left -= g; return Math.round(g / n * 100); }); return [['Đặt đơn', `${got[0]}%`, got[0] < 100 ? C.coral : C.sage], ['Xem menu', `${got[1]}%`, got[1] < 100 ? C.amber : C.sage], ['Gợi ý', `${got[2]}%`, got[2] < 100 ? C.cream : C.sage]]; },
        say: (load, smart) => load <= 100 ? 'Chưa quá sức nên việc nào cũng được nhận.' : smart ? 'Đơn nào cũng được nhận. Phần bị cắt là gợi ý, rồi mới tới một số lượt xem menu.' : `Việc nào cũng có ${Math.round(10000 / load)}% cơ hội như nhau, nên nhiều khách đã chọn món xong mà không đặt được.` }] },
    { t: 'Hỏng vài lần liền thì ngừng gọi một lúc', s: 'Cầu dao', g: 'c', src: ['az-cb', 'bl-timeout', 'chay'], new: { 'circuit breaker': 'Cầu dao: hỏng vài lần liền thì ngừng gọi một lúc, rồi cho đúng một lời gọi đi thử trước khi nối lại.' }, d: [`
Timeout 1 giây ở chương 36 cứu server khỏi bị treo. Nhưng khi bản đồ hỏng cả tiếng, request nào cũng vẫn phải đợi đủ 1 giây rồi mới biết là không có. Còn bên bản đồ thì bị gọi dồn dập đúng lúc đang cố sống lại. Hỏng ba lần liền rồi thì nên thôi gọi, lát nữa hãy thử lại. Cách này gọi là **circuit breaker**, đặt theo tên cái cầu dao điện:`, swift({ title: 'Bản đồ hỏng tới giây 15 thì chạy lại', run: `giây 0: hỏng, closed
giây 1: hỏng, closed
giây 2: hỏng, open(until: 12)
giây 3: bỏ qua, dùng phí ước tính, open(until: 12)
giây 12: hỏng, open(until: 22)
giây 13: bỏ qua, dùng phí ước tính, open(until: 22)
giây 22: được, closed` })`
struct Breaker {
    enum State: Equatable {
        case closed, open(until: Int), halfOpen
    }
    var state = State.closed, failures = 0

    mutating func call(at now: Int,
                       _ work: () -> Bool) -> String {
        if case .open(let until) = state {
            if now < until {
                return "bỏ qua, dùng phí ước tính"
            }
            state = .halfOpen      // cho một lần đi thử
        }
        if work() {
            state = .closed
            failures = 0
            return "được"
        }
        failures += 1
        if state == .halfOpen || failures >= 3 {
            state = .open(until: now + 10)
        }
        return "hỏng"
    }
}

var breaker = Breaker()
for now in [0, 1, 2, 3, 12, 13, 22] {
    let result = breaker.call(at: now) { now >= 15 }
    print("giây \(now): \(result), \(breaker.state)")
}`, `
Từ giây 3 tới giây 12, khách nhận phí ước tính ngay lập tức chứ không phải đợi 1 giây nữa. Điều dễ quên là lúc đi thử chỉ được cho **một** lời gọi. Mở toang ra thì dịch vụ vừa ngóc dậy lại bị đè xuống.

~ Đường về xã bị ngập nên bưu cục giữ thư lại, không cho xe nào chạy. Mỗi sáng cho một chiếc đi thử. Chiếc đó qua được thì cả đội mới lên đường.

! Cầu dao làm hệ thống có thêm một kiểu chạy mà ngày thường không ai thấy. Amazon ngại điều này, vì kiểu chạy ít gặp thì cũng ít được thử. Đã đặt cầu dao thì phải thỉnh thoảng ngắt thử, xem khách có đúng là nhận được phí ước tính hay không.`],
      v: seq('Server hỏi bản đồ để tính phí giao', 'app=App api=Server map=Bản_đồ', {
        'Đang nối': [['0>1 ask mở trang đặt đơn', 'App cần phí giao.', [['Cầu dao', 'đang nối'], ['Hỏng liền', '2 lần']]], ['1x2 ask đường dài bao nhiêu', 'Bản đồ không trả lời, server đợi 1 giây.', [['Cầu dao', 'đang nối'], ['Hỏng liền', '3 lần']]], ['1 bad đủ 3 lần, ngắt', 'Đủ ba lần liền nên cầu dao ngắt trong 10 giây.', [['Cầu dao', 'đã ngắt', 1], ['Hỏng liền', '3 lần']]], ['1>0 ans phí ước tính', 'Khách vẫn đặt được, sau 1 giây.', [['Cầu dao', 'đã ngắt', 1], ['Khách đợi', '1 giây']]]],
        'Đã ngắt': [['0>1 ask mở trang đặt đơn', 'Một khách khác mở trang.', [['Cầu dao', 'đã ngắt', 1]]], ['1 amber không gọi bản đồ', 'Server không đợi ai cả.', [['Cầu dao', 'đã ngắt', 1]]], ['1>0 ans phí ước tính', 'Khách có câu trả lời ngay.', [['Cầu dao', 'đã ngắt', 1], ['Khách đợi', '0,01 giây']]]],
        'Đi thử một lần': [['0>1 ask mở trang đặt đơn', 'Đã hết 10 giây. Lời gọi này được chọn đi thử.', [['Cầu dao', 'thử một lần']]], ['1>2 ask đường dài bao nhiêu', 'Các lời gọi khác vẫn dùng phí ước tính.', [['Cầu dao', 'thử một lần']]], ['2>1 ans 3,2 km', 'Bản đồ đã sống lại.', [['Cầu dao', 'nối lại', 1]]], ['1>0 ans phí 16.000 đồng', 'Từ giờ ai cũng nhận phí chính xác.', [['Cầu dao', 'nối lại', 1]]]] }) },
    { t: 'App vẫn dùng được khi thiếu vài phần', s: 'Khi server báo bận', g: 'm', src: ['sre-cascade', 'distsys', 'az-storm', 'rfc-429', 'tinh'], new: { 'graceful degradation': 'Thiếu một phần thì hiện bản đơn giản hơn, thay vì để cả màn hình báo lỗi.', 'back pressure': 'Bên nhận báo ngược cho bên gửi là hãy gửi chậm lại.' }, d: [`
Bị từ chối không có nghĩa là màn hình phải trống trơn. Màn hình nào cũng có phần chính và phần phụ, và thiếu phần phụ thì khách vẫn xong việc. Chuẩn bị sẵn bản đơn giản hơn cho từng phần gọi là **graceful degradation**:

${grid('Khi thiếu|Hiện thay bằng|Khách có nhận ra không', [
  ['**Gợi ý** riêng cho từng người', 'Quán bán chạy trong khu, đã tính sẵn', 'Hầu như không'],
  ['**Phí giao** chính xác', 'Phí ước tính, có ghi rõ', 'Có, nhưng vẫn đặt được'],
  ['**Vị trí** mới của shipper', 'Vị trí cuối cùng, kèm giờ', 'Có, và chấp nhận được'],
  ['**Nút Đặt đơn**', 'Không có gì thay được', 'Rất rõ, nên phải giữ bằng mọi giá']], 'Bốn phần của app và bản đơn giản hơn khi thiếu')}

Khi nhận «429» hay «503», app cần làm bốn việc:

- **Đợi đúng khoảng «Retry-After»**, cộng thêm một chút ngẫu nhiên. Header đó là cách server báo ngược lại rằng hãy chậm lại, tiếng Anh gọi là **back pressure**.
- **Ngừng mọi việc phụ của cả app**, chứ không riêng lời gọi vừa bị từ chối. Tải sẵn, đồng bộ ở nền, đếm lượt xem đều để sau.
- **Nói thật với khách** là đang đông và app sẽ tự thử lại, kèm đồng hồ đếm ngược, và khoá nút trong lúc đó.
- **Để server chỉnh được nhịp hỏi.** App hỏi trạng thái đơn mỗi 30 giây, và con số này nằm trong một file cấu hình ở server. Đổi thành 120 giây thì số lần hỏi giảm ${calc('120 / 30', '4')} lần, không cần phát hành bản mới (chương 42).

@ Lúc server quá tải, app thấy «429», «503» và hết giờ lẫn lộn. Nếu cả ba đều hiện “Có lỗi xảy ra” thì khách bấm lại liên tục, và mỗi cú bấm lại làm server mệt thêm. Hãy có riêng một trạng thái cho lúc đông.

# App nhỏ chưa cần cầu dao hay từ chối theo mức quan trọng. Nên có từ đầu hai việc. Một là rate limit cho những API tốn tiền hoặc dễ bị phá, như đăng nhập và gửi tin nhắn xác nhận. Hai là một giới hạn cho độ dài của hàng ở server.`],
      v: ['sorter', { title: 'Đang quá đông. Phần nào được phép thiếu?', ask: 'Thiếu phần này khách có đặt được đơn không?', yes: 'Được thiếu', no: 'Phải giữ', items: [
        { txt: 'Hàng “Món bạn có thể thích” ở trang chủ.', yes: true, why: 'Thay bằng danh sách bán chạy, khách khó mà nhận ra.' },
        { txt: 'Số tiền phải trả ở nút Đặt đơn.', yes: false, why: 'Tiền thì không ước tính được. Chưa có con số chắc chắn thì chưa cho bấm.' },
        { txt: 'Vị trí shipper mới nhất trên bản đồ.', yes: true, why: 'Hiện vị trí cuối cùng kèm giờ. Đơn vẫn đang được giao.' },
        { txt: 'Menu của quán khách đang mở.', yes: false, why: 'Không có menu thì không chọn được món. Nhưng menu trong máy vẫn dùng tạm được, nên app nên có sẵn bản cũ.' },
        { txt: 'Số sao và lượt đánh giá của quán.', yes: true, why: 'Để trống cũng đặt được đơn.' },
        { txt: 'Lời gọi gửi đơn lên server.', yes: false, why: 'Đây là lý do app tồn tại. Mọi phần khác có thể nhường sức cho nó.' }] }] }],
  quiz: [
    { q: 'Giờ trưa, số khách vượt sức server một chút. Log cho thấy server vẫn trả lời xong đủ 100 việc mỗi giây, vậy mà gần như khách nào cũng báo app không chạy. Vì sao?', a: ['Tới lượt ai thì người đó đã đợi quá lâu và bỏ đi', 'Mạng di động giờ trưa nghẽn nên câu trả lời bị rơi', 'Database ghi quá chậm nên nhiều đơn không được lưu'], c: 0, g: 1, at: 1, w: 'Log đếm số việc làm xong, không đếm số việc làm kịp. Vì thế nên đo thêm số câu trả lời về trước khi khách bỏ cuộc, và từ chối ngay khi hàng đã dài.' },
    { q: 'Tìm kiếm giới hạn 100 lần mỗi phút cho một địa chỉ mạng. Khách ở một toà nhà văn phòng liên tục nhận «429» dù mỗi người chỉ tìm vài lần. Sửa thế nào?', a: ['Tăng giới hạn cho riêng địa chỉ của toà nhà đó', 'Bảo app gọi lại ngay mỗi khi nhận được «429»', 'Đếm theo tài khoản hoặc máy, thay vì địa chỉ'], c: 2, g: 0, at: 2, w: 'Cả toà nhà đi ra Internet bằng một địa chỉ, nên họ dùng chung một phần lượt gọi. Tăng riêng cho toà nhà này thì tuần sau tới lượt toà khác, và khách dùng mạng di động cũng gặp y như vậy.' },
    { q: 'Dịch vụ bản đồ hỏng suốt một tiếng. Server có timeout 1 giây nên không bị treo, nhưng trang đặt đơn của ai cũng chậm thêm 1 giây. Nên thêm gì?', a: ['Rút timeout xuống 50 ms, để khách đợi ít hơn', 'Cầu dao, hỏng vài lần liền thì dùng phí ước tính', 'Gọi bản đồ hai lần cùng lúc, lấy câu tới trước'], c: 1, g: 2, at: 5, w: 'Rút timeout xuống 50 ms thì khi bản đồ chạy lại, nhiều câu trả lời bình thường cũng bị cắt oan. Gọi hai lần thì càng làm bên kia khó sống lại.' },
    { q: 'Trưa nay server trả «503» kèm «Retry-After: 60» cho 40% số lời gọi. Hãy kể app nên làm gì trong 60 giây đó ở màn hình menu, ở nút Đặt đơn, và ở các việc chạy ngầm.', g: 2, at: 6, own: 'Màn hình menu hiện bản đã lưu trong máy, ghi giờ cập nhật, không che cả màn hình bằng thông báo lỗi, và chỉ gọi lại sau 60 giây cộng một khoảng ngẫu nhiên. Nút Đặt đơn vẫn cho khách bấm lần đầu vì server ưu tiên đơn hàng; nếu bị từ chối thì khoá nút, nói là đang đông, đếm ngược, rồi app tự gửi lại bằng đúng idempotency key cũ. Các việc chạy ngầm như tải sẵn ảnh, đồng bộ, gửi số liệu đều dừng hẳn, vì chúng dùng chung sức của server với đơn hàng. Cả app nhớ chung một mốc thời gian được gọi lại, để mười màn hình không cùng thức dậy một lúc.' },
    { q: 'Ô tìm kiếm chỉ cho 3 lượt gọi liền. Khách gõ nhanh tám chữ thì từ chữ thứ tư đã nhận «429» và không thấy kết quả. Nên sửa gì trước?', old: 'tim-kiem', at: 2, a: ['Nâng giới hạn của server, vừa đủ cho người gõ nhanh nhất', 'Cho app gọi lại những lần bị từ chối, đúng theo thứ tự gõ', 'Cho app đợi khách ngừng gõ một chút rồi mới gọi một lần'], c: 2, w: 'Bảy lời gọi đầu dù có được nhận thì kết quả cũng bị bỏ, vì khách chỉ cần kết quả của chữ cuối. Giới hạn ở server vẫn giữ nguyên, để dành cho những bản app quên làm việc này.' }]
}
,
{
  id: 'sap-day-chuyen', name: 'Lỗi nhỏ kéo sập cả hệ thống', sum: 'Có những sự cố mà lỗi ban đầu đã hết từ lâu, hệ thống vẫn không đứng dậy được. Chương này chỉ ra vòng lặp giữ cho nó hỏng, cách ngăn không cho lỗi lan ra, và cách bật lại từ từ.',
  goals: ['Giải thích được vì sao hệ thống vẫn hỏng khi lỗi ban đầu đã hết, và chỉ ra vòng lặp đang giữ cho nó hỏng', 'Giữ cho một server chết hay một dữ liệu lỗi chỉ ảnh hưởng tới một phần khách', 'Bật lại từ từ một hệ thống đang sập, và hẹn giờ cho app lẫn server mà không dồn vào một lúc'],
  mine: 'Tìm trong app của bạn mọi việc được hẹn giờ hay lặp lại đều đặn, như tải lại lúc nửa đêm, hỏi mỗi 60 giây, làm mới khi app được mở lên. Với từng việc, hãy tính xem nếu mọi máy cùng làm đúng một lúc thì server nhận bao nhiêu lời gọi mỗi giây.',
  steps: [
    { t: 'Một server chết, rồi lần lượt cả dàn', s: 'Đổ theo nhau', g: 'v', src: ['sre-cascade', 'chay', 'tinh'], new: { 'cascading failure': 'Kiểu sập lan dần: máy chết đẩy việc sang máy còn sống, máy đó quá sức rồi chết theo.' }, d: [`
Chương 24 tính ra cần 12 server, trong khi lấy 2.200 chia cho 400 thì sáu máy cũng vừa đủ. Trong nhóm thế nào cũng có người hỏi sao không chạy sáu máy cho rẻ. Ngày thường thì đúng là chạy được, vì mỗi máy chỉ gánh ${calc('2200 / 6', '367')} lời gọi mỗi giây.

Rồi một máy chết, chuyện sớm muộn cũng xảy ra. Load balancer chia phần của nó cho năm máy còn lại, mỗi máy thành ${calc('2200 / 5', '440')}, vượt quá sức chịu là 400. Máy yếu nhất trong năm máy gục trước, bốn máy sau đó phải gánh ${calc('2200 / 4', '550')}. Từ lúc này thì chỉ có nhanh hơn chứ không chậm lại:`, swift({ title: 'Thêm một máy là khác hẳn', run: `6 server, mất một thì còn 0
7 server, mất một thì còn 6
8 server, mất một thì còn 7
12 server, mất một thì còn 11` })`
// 2.200 lời gọi mỗi giây, mỗi server chịu được 400
func afterLosingOne(_ servers: Int) -> Int {
    var alive = servers - 1
    while alive > 0, 2200 / alive > 400 {
        alive -= 1          // quá sức nên chết theo
    }
    return alive
}

for n in [6, 7, 8, 12] {
    print("\(n) server, mất một thì còn", afterLosingOne(n))
}`, `
Sáu máy mà mất một là mất sạch, còn bảy máy thì không hề gì. Kiểu sập này có tên là **cascading failure**. Chết càng nhiều thì những máy còn lại càng dễ chết, nên hệ thống không dừng lại ở một mức hỏng vừa vừa mà rơi thẳng xuống đáy.

! Máy chưa chết hẳn cũng kéo được cả dàn xuống. Một máy bị chậm thì trượt health check và bị gỡ ra (chương 24), phần việc của nó dồn sang máy bên cạnh, máy bên cạnh lại chậm. Khi thấy nhiều máy cùng trượt một lúc, load balancer nên giữ chúng lại chứ đừng gỡ tiếp.`],
      v: sys('Bốn server chia nhau việc', 'api1 . api2 / . lb . / api3 . api4', 'lb-api1 lb-api2 lb-api3 lb-api4', {
        'Chạy sát sức': [['Mỗi server làm 340 việc mỗi giây, sức tối đa là 400.', 'lb>api1 ask 340; lb>api4 ask 340', { tag: { api1: ['85%', 'amber'], api2: ['85%', 'amber'], api3: ['85%', 'amber'], api4: ['85%', 'amber'] }, kv: [['Còn sống', '4 máy'], ['Mỗi máy bận', '85%']] }], ['Server 1 gặp lỗi rồi tắt. Phần của nó chia cho ba máy còn lại.', 'lb>api2 ask 453; lb>api3 ask 453', { cut: ['lb-api1'], tag: { api1: ['chết', 'bad'], api2: ['113%', 'bad'], api3: ['113%', 'bad'], api4: ['113%', 'bad'] }, kv: [['Còn sống', '3 máy'], ['Mỗi máy bận', '113%', 1]] }], ['Server 2 quá sức nên trượt health check và bị gỡ ra.', 'lb>api3 ask 680; lb>api4 ask 680', { cut: ['lb-api1', 'lb-api2'], tag: { api1: ['chết', 'bad'], api2: ['chết', 'bad'], api3: ['170%', 'bad'], api4: ['170%', 'bad'] }, kv: [['Còn sống', '2 máy'], ['Mỗi máy bận', '170%', 1]] }], ['Hai máy cuối gục gần như cùng lúc. Lỗi ban đầu chỉ là một máy.', 'lb>lb bad không còn ai', { cut: ['lb-api1', 'lb-api2', 'lb-api3', 'lb-api4'], tag: { api1: ['chết', 'bad'], api2: ['chết', 'bad'], api3: ['chết', 'bad'], api4: ['chết', 'bad'] }, kv: [['Còn sống', '0 máy', 1]] }]],
        'Có chừa sức': [['Mỗi server làm 240 việc mỗi giây, sức tối đa vẫn là 400.', 'lb>api1 ask 240; lb>api4 ask 240', { tag: { api1: ['60%', 'fin'], api2: ['60%', 'fin'], api3: ['60%', 'fin'], api4: ['60%', 'fin'] }, kv: [['Còn sống', '4 máy'], ['Mỗi máy bận', '60%']] }], ['Server 1 tắt. Ba máy còn lại bận hơn nhưng vẫn làm kịp.', 'lb>api2 ask 320; lb>api3 ask 320', { cut: ['lb-api1'], tag: { api1: ['chết', 'bad'], api2: ['80%', 'amber'], api3: ['80%', 'amber'], api4: ['80%', 'amber'] }, kv: [['Còn sống', '3 máy'], ['Mỗi máy bận', '80%', 1]] }]] }) },
    { t: 'Lỗi đã hết mà hệ thống vẫn không hồi', s: 'Vòng lặp tự nuôi', g: 'c', src: ['ux-metastable', 'sre-cascade', 'chay'], new: { 'metastable failure': 'Kiểu hỏng tự duy trì: lỗi ban đầu đã hết nhưng một vòng lặp vẫn giữ hệ thống ở trạng thái hỏng.' }, d: [`
Chương 26 kể chuyện cache khởi động lại làm database ngập. Lần này cache chỉ mất đúng một giây rồi chạy lại ngay, tuy trống trơn. Database trả lời được 1.000 câu mỗi giây, nên đáng lẽ chừng mười giây là nạp đủ 10.000 menu. Vậy mà mãi sau khách vẫn không mở được menu, dù chẳng còn phần nào đang hỏng.

Nguyên do là một vòng lặp. Câu hỏi dồn xuống database nên phải xếp hàng, và xếp quá 1 giây thì server thôi đợi. Câu trả lời tới sau đó không còn ai nhận, nên cũng không ai ghi nó vào cache. Cache vẫn trống thì giây tiếp theo câu hỏi lại dồn xuống y như cũ:`, swift({ title: 'Cùng một cú mất cache, ba kết cục', run: `1.100 khách mỗi giây: 19 giây là lại bình thường
2.200 khách mỗi giây: 5 phút sau vẫn hỏng
2.200, từ chối bớt: 11 giây là lại bình thường` })`
// 10.000 menu, database trả lời được 1.000 câu mỗi giây
func recovery(_ views: Double,
              limit: Int = .max) -> String {
    var cached = 0.9, queue: [Int] = []
    for now in 0..<300 {
        if now == 10 { cached = 0 }   // mất cache
        let miss = Int(views * (1 - cached))
        let room = max(0, limit - queue.count)
        queue += Array(repeating: now, count: min(miss, room))

        let batch = queue.prefix(1000)
        let inTime = batch.count { now - $0 <= 1 }
        queue.removeFirst(batch.count)
        cached = min(0.9, cached + Double(inTime) / 10_000)
        if now > 10, cached == 0.9, queue.isEmpty {
            return "\(now - 10) giây là lại bình thường"
        }
    }
    return "5 phút sau vẫn hỏng"
}

print("1.100 khách mỗi giây:", recovery(1100))
print("2.200 khách mỗi giây:", recovery(2200))
print("2.200, từ chối bớt:", recovery(2200, limit: 1000))`, `
Lúc vắng khách thì hệ thống tự đứng dậy, còn lúc đông thì không. Kiểu hỏng này gọi là **metastable failure**. Một nhóm nghiên cứu đọc hàng trăm báo cáo sự cố và nhận ra 22 vụ như vậy ở 11 tổ chức, trong đó có AWS, Google và Azure. Vụ dài nhất kéo hơn ba ngày, và quá nửa số vụ là do thử lại dồn dập giữ cho hỏng mãi.

Vì thế lúc ứng cứu phải tách riêng hai chuyện, điều gì đã châm ngòi và điều gì đang giữ cho lửa cháy. Ngòi thường đã tắt từ lâu. Dập lửa thì có một cách gần như lúc nào cũng dùng được, đó là cho ít khách vào hơn trong một lúc.

~ Sau một ngày nghỉ vì bão, bưu cục phát thư theo thứ tự cũ trước mới sau. Thư hôm nay phải đợi hết thư hôm qua, nên tới nơi thì giấy mời họp đã quá ngày. Người gửi bực mình gửi thêm lá nữa, hàng thư lại dài ra. Bão tan từ lâu mà bưu cục vẫn trễ đúng một ngày.`],
      v: ['fall', { title: 'Cache mất trong một giây rồi chạy lại', at: [10, 'mất cache'], load: [1100, 1500, 1800, 2200, 3000], from: 3, modes: [
        { name: 'Nhận hết', note: (n, v) => n ? `Với ${vn(v)} khách mỗi giây, database còn đủ sức nạp lại cache. Hãy kéo thanh trượt sang phải thêm chút nữa.` : `Với ${vn(v)} khách mỗi giây, hàng ở database cứ dài mãi. Cache đã chạy lại từ giây 11 mà cột đỏ không bao giờ hết.` },
        { name: 'Chỉ nhận vừa sức', limit: 1000, note: n => `Hàng đủ 1.000 câu thì từ chối ngay. Câu nào được nhận cũng về kịp và được ghi vào cache, nên ${n} giây sau là hết cột đỏ.` }] }] },
    { t: 'Đường dự phòng ít khi chạy là đường dễ hỏng nhất', s: 'Đường dự phòng', g: 'c', src: ['bl-fallback', 'bl-constant'], new: { fallback: 'Đường dự phòng: đường chính hỏng thì đi đường khác để ra kết quả gần giống.', 'constant work': 'Cách làm mà ngày nào cũng tốn đúng một lượng việc như nhau, kể cả khi có sự cố.' }, d: [`
Khoảng năm 2001, trang bán hàng của Amazon hiện thời gian giao cho từng món. Con số này lấy từ cache, và để chắc ăn, code có thêm một nhánh hỏi thẳng database khi cache hỏng. Nhánh đó nằm yên nhiều tháng. Tới ngày các cache cùng hỏng, mọi server cùng hỏi thẳng, database cứng đơ và cả trang web sập theo. Các kho hàng trên toàn thế giới cũng phải ngừng, vì họ dùng chung database đó.

Nếu không có nhánh dự phòng thì khách chỉ thiếu một dòng chữ. **Fallback** ở đây sai hai điểm. Nó nặng hơn đường chính, và không ai biết nó chịu được bao nhiêu vì nó chưa chạy bao giờ. Trước khi viết một đường dự phòng, bạn nên xem nó có qua được hai điều này không:

- **Nhẹ hơn đường chính.** Danh sách bán chạy tính sẵn ở chương 37 nhẹ hơn gợi ý riêng cho từng người, nên dùng nhiều tới đâu cũng không làm ai mệt thêm.
- **Chạy mỗi ngày.** Chẳng hạn luôn để 1% số lời gọi đi đường dự phòng, nó hỏng thì biết ngay trong ngày.

Amazon còn đi xa hơn với **constant work**, nghĩa là ngày nào cũng làm đúng một lượng việc. Server của khoá cứ 10 giây lại đọc trọn danh sách quán đang mở, dù có quán nào đổi hay không. Hôm bão về, 5.000 quán đóng cửa cùng lúc, nó vẫn đọc đúng một tệp như hôm trời đẹp. Không có lúc nào phải làm nhiều hơn thường lệ, nên cũng không có lúc nào quá sức.`],
      v: ['decide', { title: 'Có nên viết đường dự phòng này không?', nodes: {
        start: { q: 'Lúc đường chính hỏng, đường dự phòng có nhẹ hơn đường chính không?', y: 'run', n: 'heavy' },
        heavy: { r: 'Đừng viết', d: 'Đang hỏng mà việc lại nặng thêm thì chỉ sập nhanh hơn. Để trống phần đó, hoặc báo lỗi để app hiện bản đã lưu trong máy.' },
        run: { q: 'Ngày thường nó có được chạy không?', y: 'good', n: 'force' },
        good: { r: 'Viết', d: 'Nhẹ hơn, và ngày nào cũng được thử. Hàng “Bán chạy trong khu” thuộc loại này.' },
        force: { q: 'Có cho nó chạy đều đặn được không, dù chỉ 1% số lời gọi?', y: 'one', n: 'main' },
        one: { r: 'Viết, và luôn cho chạy 1%', d: 'Nó mà hỏng thì bạn biết từ hôm nay, không phải đợi tới đêm có sự cố.' },
        main: { r: 'Làm đường chính chắc hơn', d: 'Công sức viết một nhánh không ai thử, đem thêm một bản sao cho đường chính thì đáng hơn.' } } }] },
    { t: 'Một quán có menu lỗi không làm khổ mọi quán', s: 'Chia nhóm server', g: 'c', src: ['bl-shuffle', 'az-bulk', 'sre-cascade', 'chay', 'tinh'], new: { bulkhead: 'Vách ngăn: chia máy hoặc sức làm việc thành từng khoang, khoang này hỏng thì khoang kia vẫn chạy.', 'shuffle sharding': 'Cách chia mà mỗi khách được giao một nhóm máy chọn riêng, nên hai khách ít khi trùng cả nhóm.' }, d: [`
Một quán nhập nhầm menu thành 40.000 món, và server nào mở menu đó cũng hết bộ nhớ rồi chết. Khách bấm thử lại, load balancer chuyển sang server khác, server ấy cũng chết. Tám server lần lượt đi theo nhau, và khách của mọi quán đều chịu chung.

Tàu biển có vách ngăn để thủng một khoang thì chỉ khoang đó ngập. Phần mềm cũng làm vậy và mượn luôn tên gọi **bulkhead**. Chia tám server thành bốn nhóm, mỗi quán thuộc một nhóm, thì menu lỗi chỉ giết được hai server và làm khổ ${calc('100 / 4', '25')}% số quán.

Có một cách chia còn khéo hơn. Thay vì bốn nhóm cố định, mỗi quán được giao **một cặp riêng** trong tám server. Có ${calc('8 * 7 / 2', '28')} cặp khác nhau, nên hai quán ít khi trùng cả cặp:`, swift({ title: 'Quán bị lỗi dùng server 1 và 4', run: `số cặp: 28
mất cả hai server: 1
mất một, còn một: 12
không hề hấn gì: 15` })`
var pairs: [Set<Int>] = []
for a in 1...7 {
    for b in (a + 1)...8 { pairs.append([a, b]) }
}

let dead: Set = [1, 4]       // cặp của quán có menu lỗi
let both = pairs.count { $0 == dead }
let one = pairs.count { $0.intersection(dead).count == 1 }
print("số cặp:", pairs.count)
print("mất cả hai server:", both)
print("mất một, còn một:", one)
print("không hề hấn gì:", pairs.count - both - one)`, `
Chỉ còn ${calc('100 / 28', '3,6')}% số quán bị mất cả hai server. Quán nào mất một thì vẫn còn một, app gọi lại lần nữa là vào được. Cách này tên là **shuffle sharding**. Amazon dùng nó cho dịch vụ tên miền, để một khách hàng bị tấn công thì những khách hàng khác không bị vạ lây.

Trong app cũng nên có vách ngăn. Chẳng hạn mỗi lúc chỉ tải tối đa sáu ảnh, thì một trang hai trăm ảnh không giành hết đường mạng của nút Đặt đơn.`],
      v: strips('Quán Phở Lan có menu lỗi, 28 quán chia nhau 8 server', 'Server Quán_1_–_7 Quán_8_–_14 Quán_15_–_21 Quán_22_–_28', {
        'Dùng chung cả tám': [['Quán nào cũng dùng được cả tám server. Phở Lan là quán số 3.', ['1 2 3 4 5 6 7 8', '1–8 1–8 =1–8 1–8 1–8 1–8 1–8', '1–8 1–8 1–8 1–8 1–8 1–8 1–8', '1–8 1–8 1–8 1–8 1–8 1–8 1–8', '1–8 1–8 1–8 1–8 1–8 1–8 1–8'], [['Quán bị ảnh hưởng', '0']]], ['Menu lỗi giết server 1, khách thử lại thì tới server 2, rồi cứ thế.', ['!1 !2 !3 !4 !5 !6 !7 !8', '!1–8 !1–8 !1–8 !1–8 !1–8 !1–8 !1–8', '!1–8 !1–8 !1–8 !1–8 !1–8 !1–8 !1–8', '!1–8 !1–8 !1–8 !1–8 !1–8 !1–8 !1–8', '!1–8 !1–8 !1–8 !1–8 !1–8 !1–8 !1–8'], [['Quán bị ảnh hưởng', '28 trên 28', 1]]]],
        'Chia bốn nhóm': [['Cứ hai server là một nhóm, mỗi nhóm lo bảy quán.', ['1 2 3 4 5 6 7 8', '1·2 1·2 =1·2 1·2 1·2 1·2 1·2', '3·4 3·4 3·4 3·4 3·4 3·4 3·4', '5·6 5·6 5·6 5·6 5·6 5·6 5·6', '7·8 7·8 7·8 7·8 7·8 7·8 7·8'], [['Quán bị ảnh hưởng', '0']]], ['Server 1 và 2 chết. Bảy quán của nhóm đó mất hết, ba nhóm kia không biết gì.', ['!1 !2 3 4 5 6 7 8', '!1·2 !1·2 !1·2 !1·2 !1·2 !1·2 !1·2', '3·4 3·4 3·4 3·4 3·4 3·4 3·4', '5·6 5·6 5·6 5·6 5·6 5·6 5·6', '7·8 7·8 7·8 7·8 7·8 7·8 7·8'], [['Quán bị ảnh hưởng', '7 trên 28', 1]]]],
        'Mỗi quán một cặp': [['Hai mươi tám quán, hai mươi tám cặp khác nhau. Phở Lan dùng server 1 và 4.', ['1 2 3 4 5 6 7 8', '1·2 1·3 =1·4 1·5 1·6 1·7 1·8', '2·3 2·4 2·5 2·6 2·7 2·8 3·4', '3·5 3·6 3·7 3·8 4·5 4·6 4·7', '4·8 5·6 5·7 5·8 6·7 6·8 7·8'], [['Quán bị ảnh hưởng', '0']]], ['Server 1 và 4 chết. Quán màu vàng mất một server nhưng còn một, app gọi lại là được.', ['!1 2 3 !4 5 6 7 8', '=1·2 =1·3 !1·4 =1·5 =1·6 =1·7 =1·8', '2·3 =2·4 2·5 2·6 2·7 2·8 =3·4', '3·5 3·6 3·7 3·8 =4·5 =4·6 =4·7', '=4·8 5·6 5·7 5·8 6·7 6·8 7·8'], [['Mất cả hai server', '1 trên 28', 1], ['Mất một, còn một', '12 quán']]]] }) },
    { t: 'Đừng để cả triệu máy cùng hẹn một giờ', s: 'Việc hẹn giờ', g: 'c', src: ['sre-launch', 'sre-cron', 'bl-timeout', 'tinh'], d: [`
App cần tải bảng khuyến mãi mới mỗi đêm. Có người chọn 2 giờ sáng vì lúc đó khách đang ngủ, nghe rất hợp lý. Nhưng đồng hồ của hai triệu điện thoại đều chạy đúng, nên cả hai triệu máy cùng gọi trong một phút, tức ${calc('2e6 / 60', '33.333', { cut: 1 })} lần mỗi giây. Cả dàn 12 server chỉ chịu được ${calc('12 * 400', '4.800')}. Thế là đêm nào hệ thống cũng sập lúc 2 giờ, còn giờ trưa đông nghịt thì lại không sao.

Cách sửa là mỗi máy tự chọn một phút ngẫu nhiên từ 1 giờ tới 5 giờ, rồi đêm nào cũng dùng phút đó. Số lời gọi chỉ còn ${calc('2e6 / (4 * 3600)', '139')} mỗi giây. Trong app còn vài chỗ hay bị hẹn trùng mà không ai để ý:

- **Hẹn vào đầu giờ.** Người viết code nào cũng thích số tròn, nên đầu giờ lúc nào cũng đông nhất.
- **Làm ngay khi nhận thông báo.** Gửi thông báo cho hai triệu máy, app nào nhận được cũng gọi «/orders» liền, là tự mình tạo ra một cơn sóng.
- **Hết hạn cùng lúc.** Bắt mọi người đăng nhập lại trong một buổi sáng thì token của họ cũng sẽ hết hạn trong cùng một buổi sáng.

Server cũng có việc hẹn giờ, như phát voucher lúc 0 giờ. Mười hai server chạy cùng một code thì cả mười hai cùng phát, nên phải chọn ra một máy làm. Khi máy đó chết giữa chừng và không ai biết đã phát hay chưa, Google thà bỏ sót còn hơn làm hai lần. Phát thiếu thì mai bù được, phát thừa thì không thu về được. Bài tập 4 của chương này làm đúng chuyện đó.

~ Bưu cục phát lương hưu theo lịch, mỗi tổ dân phố một buổi. Hẹn cả phường đúng 8 giờ ngày mùng 5 thì hàng người dài ra tận ngoài đường, mà tới chiều quầy lại vắng tanh.`],
      v: ['cols', { title: 'Hai triệu máy tải bảng khuyến mãi', x: 'Giờ', at: 2, cap: [4800, 'sức của 12 server'], modes: [
        { name: 'Ai cũng hẹn 2 giờ', list: [['1:00', 0], ['1:30', 0], ['2:00', 33333], ['2:30', 0], ['3:00', 0], ['3:30', 0], ['4:00', 0], ['4:30', 0]], note: (n, v) => v ? `Lúc ${n} có ${vn(v)} lời gọi mỗi giây, gấp bảy lần sức của cả dàn. Phần lớn sẽ hỏng rồi thử lại.` : `Lúc ${n} server ngồi không.` },
        { name: 'Mỗi máy một phút riêng', list: [['1:00', 139], ['1:30', 139], ['2:00', 139], ['2:30', 139], ['3:00', 139], ['3:30', 139], ['4:00', 139], ['4:30', 139]], note: n => `Lúc ${n} có khoảng 139 lời gọi mỗi giây. Vẫn hai triệu máy, vẫn bấy nhiêu dữ liệu.` }] }] },
    { t: 'Cho hệ thống chạy lại từ từ', s: 'Bật lại từ từ', g: 'm', src: ['sre-cascade', 'aws-oct25', 'aws-kinesis', 'fb-outage', 'chay'], new: { Kinesis: 'Dịch vụ của AWS chuyên nhận những dòng sự kiện rất lớn rồi phát cho nhiều nơi đọc.' }, d: [`
Tìm ra lỗi và sửa xong rồi, ai cũng muốn mở cửa cho khách vào ngay. Nhưng lúc này cache còn trống, kết nối phải lập lại từ đầu, và hàng triệu app đang chờ sẵn để gọi. Mở hết một lúc thì sập lại liền. Ba sự cố lớn dưới đây đều vướng ở khúc này:

${grid('Sự cố|Vì sao không bật lại ngay được|Họ đã làm gì', [
  ['**AWS**, 10/2025', 'Database đã chạy lại, nhưng phần quản lý máy chủ xếp hàng thử lại nhiều hơn làm xong', 'Chặn bớt việc mới, khởi động lại từng máy để bỏ hàng cũ'],
  ['**Kinesis** của AWS, 11/2020', 'Server mới bật phải vừa nạp dữ liệu vừa trả lời khách, nên bật nhanh quá thì lại bị coi là hỏng', 'Mỗi giờ chỉ thêm vài trăm server'],
  ['**Facebook**, 10/2021', 'Mức dùng điện của các trung tâm dữ liệu đã tụt hẳn, tăng vọt trở lại thì từ điện tới cache đều nguy', 'Mở dần theo kịch bản đã diễn tập nhiều lần']], 'Ba sự cố thật, vì sao phải bật lại từ từ và họ đã làm gì')}

Kịch bản của cả ba gần giống nhau, và bạn có thể viết sẵn cho hệ thống của mình:

- **Chặn khách ngay ở cổng vào**, có khi chỉ cho 1% đi qua. Những người khác nhận «503» kèm «Retry-After».
- **Đổ bỏ hàng cũ.** Việc xếp hàng từ nửa tiếng trước không còn ai đợi, làm nó chỉ tốn sức.
- **Đợi cho máy nóng lên**, tức là cache đầy lại và kết nối đã lập xong.
- **Mở 30%, 60%, rồi 100%.** Tới mỗi nấc thì nhìn số lỗi vài phút rồi mới lên tiếp.

@ Lúc server đang bật lại, app thấy «503» xen với câu trả lời bình thường. Đây là lúc backoff và jitter ở chương 36 đáng giá nhất, vì hàng triệu app cùng gọi lại chính là cơn sóng đánh sập server lần nữa. Hàng chờ gửi cũng phải xả từng việc một, chứ đừng thấy một câu «200» rồi gửi dồn cả trăm việc.

# Một server và một database thì chưa có dàn nào để đổ theo nhau, khởi động lại là xong. Shuffle sharding chỉ đáng làm khi có hàng chục server và vài khách lớn tới mức làm phiền được người khác. Riêng giờ hẹn ngẫu nhiên thì nên có từ bản app đầu tiên, vì bản đã phát hành rồi thì không sửa lại được.`],
      v: ['fall', { title: 'Server đã sửa xong, cache đang trống', at: [5, 'mở cửa'], cold: 1, load: [2200], modes: [
        { name: 'Mở hết một lúc', door: t => t < 5 ? 0 : 1, note: () => 'Cả 2.200 khách mỗi giây ùa vào lúc cache còn trống. Hàng ở database dài ra và hệ thống rơi lại vào vòng lặp cũ.' },
        { name: 'Mở dần', door: t => t < 5 ? 0 : t < 15 ? .3 : t < 25 ? .6 : 1, note: n => `Cho 30% khách vào trong 10 giây, 60% trong 10 giây nữa, rồi mở hết. Phần xám là khách được mời quay lại sau. ${n} giây kể từ lúc mở cửa thì ai cũng vào được.` }] }] }],
  quiz: [
    { q: 'Đúng giờ trưa, Redis khởi động lại mất 2 giây. Nửa tiếng sau database vẫn quá tải dù Redis đã chạy bình thường. Điều gì đang giữ cho hệ thống hỏng?', a: ['Redis chạy lại nhưng mất hết cấu hình kết nối cũ', 'Câu trả lời về quá muộn nên không được ghi vào cache', 'Bảng menu vẫn còn bị khoá từ lúc Redis ngừng chạy'], c: 1, g: 0, at: 2, w: 'Cache chỉ đầy lại khi có câu trả lời về kịp. Cho ít khách vào hơn trong vài chục giây thì câu hỏi không phải xếp hàng nữa, cache đầy dần và vòng lặp tự đứt.' },
    { q: 'Một quán có menu lỗi, server nào mở nó cũng chết, nên cả tám server lần lượt gục. Làm sao để những quán khác vẫn mở được?', a: ['Giao cho mỗi quán một cặp server riêng', 'Thêm tám server nữa vào chung một nhóm', 'Cho app tự gọi lại ba lần sang máy khác'], c: 0, g: 1, at: 4, w: 'Thêm máy vào chung một nhóm thì menu lỗi chỉ mất lâu hơn để đi hết cả nhóm. Còn gọi lại ba lần thì mỗi khách mở quán đó giết được thêm ba server.' },
    { q: 'Lỗi làm sập app đã sửa xong. Nhóm mở lại cho toàn bộ khách, hai phút sau hệ thống lại sập dù code không sai gì. Lần tới nên làm khác đi thế nào?', a: ['Đợi tới nửa đêm rồi mới mở lại cho toàn bộ khách', 'Tăng thời gian chờ trong app để khách bớt gặp lỗi', 'Mở cho một ít khách, đợi cache đầy rồi mới mở thêm'], c: 2, g: 2, at: 6, w: 'Đợi tới nửa đêm cũng chạy được, nhưng mất cả ngày bán hàng. Tăng thời gian chờ thì mỗi request giữ chỗ lâu hơn, nên server càng dễ ngập lại.' },
    { q: 'Bản app cũ hẹn tải lại bảng giá đúng 0 giờ mỗi đêm, và còn khoảng 600.000 máy đang dùng bản đó. Hãy nói bạn sửa bản mới thế nào, và làm gì ở server để bản cũ không đánh sập hệ thống lúc 0 giờ.', g: 2, at: 5, own: 'Bản mới cho mỗi máy tự chọn một phút ngẫu nhiên trong vài giờ đêm, lưu lại để đêm nào cũng dùng phút đó, và nhận khoảng giờ từ cấu hình của server để sau này còn chỉnh được. Bản cũ thì không sửa được nữa nên phải đỡ ở server. Bảng giá giống nhau cho mọi người, vậy để CDN trả lời thay, 600.000 lời gọi sẽ không chạm tới database. Nếu vẫn quá đông thì trả 503 kèm Retry-After ngẫu nhiên từ 1 tới 60 phút cho riêng lời gọi này, vì nửa đêm hiếm ai nhìn vào bảng giá. Tôi cũng theo dõi xem còn bao nhiêu máy dùng bản cũ, để biết khi nào gỡ được phần đỡ này.' },
    { q: 'Đơn hàng chia ra 8 database theo mã quán. Một quán lên truyền hình, khách đổ vào xem, và chỉ database giữ quán đó bị nghẽn. Nên làm gì trước?', old: 'chia-du-lieu', at: 4, a: ['Đặt cache ở trước cho riêng những quán đang nóng', 'Thêm database thứ chín rồi chia lại đều các quán', 'Đổi sang chia theo ngày đặt, để quán nào cũng rải đều'], c: 0, w: 'Quán đang nóng vì được đọc nhiều, nên cache gánh được gần hết. Thêm máy thì quán đó vẫn nằm trọn trên một máy, còn chia theo ngày thì mọi đơn của hôm nay lại dồn vào một chỗ.' }]
}
,
{
  id: 'theo-doi', name: 'Đo xem khách có gặp lỗi không', sum: 'Bảng theo dõi server có thể xanh hết trong khi khách không đặt nổi một món. Chương này đo từ chính app, chọn mức lỗi chấp nhận được, và lần theo một request để tìm ra khúc bị chậm.',
  goals: ['Chọn được con số cho biết khách có làm được việc họ cần hay không, và đo nó ngay trong app', 'Đặt mức lỗi chấp nhận được, tính phần còn được phép hỏng, và biết lúc nào phải gọi người trực', 'Lần theo một lỗi khách báo, từ màn hình của app tới đúng server gây ra nó'],
  mine: 'Chọn việc quan trọng nhất trong app của bạn, như đăng nhập hay thanh toán. Viết ra hai con số cho nó, bao nhiêu phần trăm số lần bấm là thành công và mất bao lâu. Rồi thử xem hôm nay bạn trả lời được hai con số đó không, hay phải đợi khách phàn nàn mới biết.',
  steps: [
    { t: 'Server báo xanh hết mà khách không đặt được món', s: 'Xanh mà vẫn hỏng', g: 'v', src: ['sre-slo', 'srw-slo', 'tinh'], d: [`
Sáng thứ Hai, số đơn giảm gần một nửa. Người trực mở bảng theo dõi, CPU thấp, lỗi «500» gần như không có, ô nào cũng xanh. Hai tiếng sau mới có người nhận ra bản app vừa phát hành bị treo ngay ở màn hình thanh toán. Chẳng có lời gọi nào tới được server, nên cũng chẳng có gì để báo lỗi.

Server chỉ đếm được những lời gọi đã tới nơi. Hãy lấy 1.000 lần khách bấm Đặt đơn của một ngày bình thường, xem chúng rơi rụng ở đâu:

- 40 lần không ra khỏi điện thoại, vì khách đang ở hầm gửi xe hoặc mạng vừa chập chờn.
- 15 lần app hết giờ chờ, trong khi server vẫn làm xong và ghi là thành công.
- 10 lần app không đọc được phản hồi, vì server vừa đổi kiểu của một trường.
- 5 lần app bị đóng đột ngột ở màn hình xác nhận.
- 2 lần server trả «500».

Với server, tỉ lệ thành công là ${calc('(960 - 2) / 960 * 100', '99,8')}%. Với khách thì chỉ còn ${calc('(1000 - 40 - 15 - 10 - 5 - 2) / 10', '92,8')}%. Con số đầu làm cả nhóm yên tâm, còn con số sau mới là lý do khách bỏ đi.

Vì vậy hãy đo ở nơi gần khách nhất, tức là ngay trong app. Mỗi lần khách bấm Đặt đơn thì ghi lại là đã xong, hỏng ở khâu nào, hay khách tự bỏ ngang.

~ Bưu cục đếm số thư đã đưa lên xe và thấy đủ một trăm phần trăm. Muốn biết thư có tới tay hay không thì phải hỏi người nhận, hoặc tự gửi vài lá thư thử rồi đợi xem.`],
      v: ['sum', { title: '1.000 lần bấm Đặt đơn, đếm ở hai nơi', in: [['Không ra khỏi máy', [0, 20, 40, 80, 150], 2, x => `${x} lần`], ['Hết giờ chờ', [0, 15, 60, 150], 1, x => `${x} lần`], ['App đọc hỏng', [0, 10, 200, 700], 1, x => `${x} lần`]],
        out: (a, b, d) => { const ok = 1000 - a - b - d - 7; return [['Server thấy', `${vn((998 - a) / (1000 - a) * 100)}%`, C.sage], ['Khách thấy', `${vn(ok / 10)}%`, ok < 900 ? C.coral : ok < 980 ? C.amber : C.sage], ['Khách hỏng việc', `${1000 - ok} lần`, C.stone]]; },
        say: (a, b, d) => d >= 200 ? 'Một bản app đọc sai phản hồi có thể làm hỏng cả nghìn đơn mà server không hề biết. Nó đã trả lời đúng và ghi là thành công.' : `Dù kéo các thanh thế nào, con số của server gần như đứng yên. Còn khách thì hỏng việc ${a + b + d + 7} lần trên 1.000 lần bấm.` }] },
    { t: 'Chọn trước một mức lỗi chấp nhận được', s: 'Mức lỗi được phép', g: 'c', src: ['sre-slo', 'sre-risk', 'srw-slo', 'tinh'], new: { SLI: 'Con số đem ra đo, như phần trăm số lần bấm Đặt đơn thành công.', SLO: 'Mức mà nhóm tự nhắm tới cho một SLI, như 99,9% trong 30 ngày.', SLA: 'Cam kết với bên ngoài, không đạt thì phải đền.', 'error budget': 'Phần được phép hỏng trong một khoảng thời gian, bằng 100% trừ đi mức nhắm tới.' }, d: [`
Không hệ thống nào đúng được 100%, và cố cho bằng được cũng phí. Theo kinh nghiệm của Google, mỗi lần nâng độ tin cậy lên một bậc có thể tốn gấp trăm lần bậc trước. Trong khi đó khách cầm một chiếc điện thoại sóng chập chờn thì không phân biệt nổi 99,99% với 99,999%. Vì vậy nhóm chọn trước một mức rồi giữ cho đúng mức đó:

- **SLI** là con số đem ra đo. Ở đây là phần trăm số lần bấm Đặt đơn thành công, đếm từ app.
- **SLO** là mức nhóm tự nhắm tới. Phiếu yêu cầu ở chương 2 đã chốt 99,9% trong một tháng.
- **SLA** là cam kết với bên ngoài, chẳng hạn với các quán, và không đạt thì phải đền tiền. Người ta thường cam kết thấp hơn SLO một chút để còn đường lùi.

Điều hay nhất của SLO là nó **cho phép hỏng**. Mỗi tháng có ${calc('500000 * 30 / 1e6', '15')} triệu đơn, nên 0,1% là ${calc('500000 * 30 * 0.001', '15.000')} đơn. Đây là **error budget**, phần được phép tiêu trong tháng. Nó gỡ được cuộc cãi nhau muôn thuở giữa người muốn ra tính năng mới và người muốn hệ thống yên ổn. Còn nhiều thì cứ phát hành, sắp cạn thì cả nhóm dừng lại sửa cho chắc.

! Chọn nhầm việc để đo thì đạt 99,99% cũng vô ích. Khách vẫn phàn nàn mà con số vẫn đẹp thì phải xem lại mình đang đo việc gì, trước khi nghĩ tới chuyện nâng mức.`],
      v: ['sum', { title: 'Tháng này còn được hỏng bao nhiêu đơn?', in: [['Mục tiêu', [99, 99.5, 99.9, 99.95, 99.99], 2, x => `${String(x).replace('.', ',')}%`], ['Đã hỏng', [0, 1000, 6000, 14000, 40000, 100000], 2, x => `${vn(x)} đơn`]],
        out: (goal, bad) => { const all = Math.round(15e6 * (100 - goal) / 100), left = all - bad; return [['Được phép hỏng', `${vn(all)} đơn`, C.stone], ['Còn lại', left > 0 ? `${vn(left)} đơn` : 'đã hết', left <= 0 ? C.coral : left < all * .25 ? C.amber : C.sage], ['Việc nên làm', left <= 0 ? 'dừng, sửa' : left < all * .25 ? 'cẩn thận' : 'cứ phát hành', left <= 0 ? C.coral : left < all * .25 ? C.amber : C.sage]]; },
        say: (goal, bad) => { const all = 15e6 * (100 - goal) / 100; return goal >= 99.99 ? 'Mức 99,99% chỉ cho hỏng 1.500 đơn cả tháng. Một bản app lỗi trong vài phút là tiêu sạch.' : bad >= all ? 'Đã tiêu quá phần được phép. Tính năng mới đợi tháng sau, tháng này lo sửa.' : bad > all * .75 ? 'Sắp cạn. Vẫn phát hành được, nhưng nên mở dần cho từng nhóm nhỏ.' : 'Còn rộng rãi. Nếu tháng nào cũng còn nhiều thế này, có lẽ nhóm đang quá dè dặt.'; } }] },
    { t: 'Chỉ gọi người trực khi khách đang mất đơn thật', s: 'Khi nào báo động', g: 'c', src: ['srw-alert', 'sre-monitor', 'chay', 'tinh'], new: { 'burn rate': 'Tốc độ tiêu phần được phép hỏng. Bằng 1 là vừa hết tháng thì vừa hết phần đó.' }, d: [`
Nhóm nào mới làm cũng đặt báo động kiểu “CPU trên 90%” hoặc “có lỗi «500»”. Được một tuần thì không ai dậy nữa, vì máy bận mà khách vẫn mua bình thường, còn vài lỗi lẻ tẻ thì đêm nào chẳng có. Báo động nên kêu vì **khách đang khổ**, không phải vì máy đang bận.

Cách tính khéo nhất là xem phần được phép hỏng đang bị tiêu nhanh tới đâu. **Burn rate** bằng 1 nghĩa là cứ đà này thì vừa hết tháng là vừa hết phần đó. Bản mới làm hỏng 6% số đơn trong khi chỉ cho phép 0,1%, vậy là nhanh gấp ${calc('6 / 0.1', '60')} lần:`, swift({ title: 'Ba mức lỗi, ba cách xử lý', run: `ngày thường: nhanh gấp 0.5, hết sau 60.0 ngày, không làm gì
rò rỉ nhẹ: nhanh gấp 2.0, hết sau 15.0 ngày, sáng mai xem
bản mới lỗi: nhanh gấp 60.0, hết sau 0.5 ngày, gọi người trực` })`
// mục tiêu 99,9% nên phần được phép hỏng là 0,1%
func report(_ name: String, failing percent: Double) {
    let burn = percent / 0.1
    let days = 30 / burn
    let act = burn >= 14.4 ? "gọi người trực"
        : burn >= 1 ? "sáng mai xem" : "không làm gì"
    print("\(name): nhanh gấp \(burn),",
          "hết sau \(days) ngày, \(act)")
}

report("ngày thường", failing: 0.05)
report("rò rỉ nhẹ", failing: 0.2)
report("bản mới lỗi", failing: 6)`, `
Mức 14,4 là gợi ý của Google. Tiêu nhanh như vậy trong một giờ là mất ${calc('14.4 / (30 * 24) * 100', '2')}% phần của cả tháng, đủ để dựng một người dậy. Chậm hơn thì họ nhìn trong sáu giờ, và gấp 6 lần mới gọi. Chậm nữa thì chỉ ghi thành việc cho sáng hôm sau.

Báo động còn phải nói được cho người đang ngái ngủ biết **khách nào đang khổ và từ bao giờ**. “6% số lần đặt đơn hỏng, chỉ ở app 5.2, bắt đầu lúc 12:05” hữu ích hơn nhiều so với “«db-7» CPU 91%”.`],
      v: ['cols', { title: 'Phần được phép hỏng còn lại trong tháng', x: 'Ngày', at: 6, top: 104, show: v => `${Math.round(v)}%`, modes: [
        { name: 'Ngày thường', list: Array.from({ length: 16 }, (_, i) => [`${i * 2}`, 100 - i * 2 * 100 / 60]), note: (n, v) => `Tới ngày ${n} còn ${Math.round(v)}%. Mỗi ngày chỉ 0,05% số đơn hỏng thì cuối tháng vẫn dư một nửa, không ai phải dậy.` },
        { name: 'Rò rỉ nhẹ', list: Array.from({ length: 16 }, (_, i) => [`${i * 2}`, Math.max(0, i < 4 ? 100 - i * 2 * 100 / 60 : 90 - (i * 2 - 6) * 100 / 15)]), note: (n, v) => +n < 8 ? `Ngày ${n} chưa có gì lạ, còn ${Math.round(v)}%.` : v > 0 ? `Từ ngày 6 lỗi tăng lên 0,2%. Tới ngày ${n} còn ${Math.round(v)}%. Không cần gọi ai lúc nửa đêm, nhưng phải có người xem trong tuần.` : `Ngày ${n} đã hết sạch. Lỗi nhỏ mà kéo dài cũng tốn không kém gì lỗi lớn.` },
        { name: 'Bản mới lỗi', list: Array.from({ length: 16 }, (_, i) => [`${i * 2}`, i < 6 ? 100 - i * 2 * 100 / 60 : 0]), note: (n, v) => v ? `Ngày ${n} còn ${Math.round(v)}%.` : 'Bản mới ra ngày 10 làm hỏng 6% số đơn. Nửa ngày là tiêu sạch phần của cả tháng, nên báo động phải kêu trong vài phút đầu.' }] }] },
    { t: 'Bốn con số cho biết server khoẻ hay mệt', s: 'Bốn con số', g: 'c', src: ['sre-monitor'], new: { 'golden signals': 'Bốn con số nên đo ở mọi server: thời gian trả lời, số request, tỉ lệ lỗi và độ đầy.' }, d: [`
Biết khách đang khổ rồi thì phải tìm xem tại máy nào. Sách của Google khuyên rằng nếu mỗi server chỉ đo được bốn con số, hãy đo bốn con số dưới đây. Họ gọi chúng là **golden signals**:

${grid('Con số|Cho biết điều gì|Dễ hiểu nhầm ở đâu', [
  ['**Thời gian trả lời**', 'Khách phải đợi bao lâu', 'Số trung bình giấu mất người đợi lâu nhất, nên xem p99 (chương 4)'],
  ['**Số request**', 'Đang đông hay vắng', 'Tụt hẳn cũng đáng lo như tăng vọt'],
  ['**Tỉ lệ lỗi**', 'Bao nhiêu lời gọi bị hỏng', 'Có lỗi nấp trong mã 200, như trả về một danh sách trống'],
  ['**Độ đầy**', 'Còn bao nhiêu sức', 'Máy đã chậm từ trước khi đầy 100%']], 'Bốn con số nên đo ở mỗi server và chỗ dễ hiểu nhầm')}

Con số thứ tư hay bị bỏ quên, mà nó lại báo sớm nhất. Nó cho biết thứ gì sắp cạn, như bộ nhớ, ổ đĩa, hay số kết nối tới database. Trong sự cố ở hình của bước này, kết nối đã dùng tới 78% từ lúc 11 giờ 30, còn khách thì mãi 11 giờ 50 mới bắt đầu gặp lỗi. Hai mươi phút đó đủ để tắt bớt một việc phụ.

! Lời gọi hỏng thường được trả về rất nhanh. Trộn chúng với lời gọi thành công thì biểu đồ thời gian đẹp hẳn lên, đúng lúc hệ thống đang hỏng nặng nhất. Hãy đo riêng hai loại.`],
      v: ['cols', { title: 'Một sự cố giờ trưa, nhìn qua bốn con số (số minh hoạ)', x: 'Giờ', at: 3, modes: [
        ['Độ đầy', [45, 52, 63, 78, 91, 100, 100, 100], v => `${v}%`, 106, [90, 'sắp cạn'], (n, v) => v < 78 ? `Lúc ${n} đã dùng ${v}% số kết nối tới database.` : v < 100 ? `Lúc ${n} đã dùng ${v}% số kết nối. Đây là lúc nên ra tay, khách chưa thấy gì cả.` : `Lúc ${n} không còn kết nối nào trống. Request mới phải xếp hàng.`],
        ['Thời gian', [180, 185, 200, 260, 700, 3200, 5000, 5000], v => v < 1000 ? `${v} ms` : `${String(v / 1000).replace('.', ',')} giây`, 5300, [1000, 'mức đã chốt'], (n, v) => v < 300 ? `Lúc ${n} p99 là ${v} ms, nhìn riêng con số này thì chưa có gì lạ.` : v <= 1000 ? `Lúc ${n} p99 lên ${v} ms, khách tinh ý mới nhận ra.` : `Lúc ${n} cứ một trăm khách thì có một người đợi ${String(v / 1000).replace('.', ',')} giây trở lên.`],
        ['Lỗi', [0.05, 0.05, 0.06, 0.06, 0.3, 6, 22, 31], v => `${String(v).replace('.', ',')}%`, 34, null, (n, v) => v < 1 ? `Lúc ${n} tỉ lệ lỗi mới ${String(v).replace('.', ',')}%. Ai chỉ nhìn con số này thì vẫn thấy yên tâm.` : `Lúc ${n} đã có ${v}% lời gọi hỏng. Khách bắt đầu nhắn tin phàn nàn.`],
        ['Số request', [900, 1100, 1400, 1700, 1900, 1500, 900, 700], v => vn(v), 2000, null, (n, v) => v >= 1700 ? `Lúc ${n} có ${vn(v)} request mỗi giây, giờ trưa đang lên.` : ['11:50', '12:00', '12:10'].includes(n) ? `Lúc ${n} chỉ còn ${vn(v)} request mỗi giây giữa giờ cao điểm. Đó không phải là tin vui, khách đang bỏ đi.` : `Lúc ${n} có ${vn(v)} request mỗi giây.`]
      ].map(([name, vals, show, top, cap, note]) => ({ name, show, top, cap, note, list: vals.map((v, i) => [`${i < 6 ? 11 : 12}:${i % 6}0`, v]) })) }] },
    { t: 'Lần theo một request qua nhiều server', s: 'Lần theo một request', g: 'c', src: ['bl-instr', 'otel', 'otel-ctx', 'w3c-trace', 'chay'], new: { trace: 'Toàn bộ chặng đường của một request qua các server, kèm thời gian ở từng chặng.' }, d: [`
Một khách nhắn rằng lúc 12 giờ đặt đơn bị quay gần ba giây. Lời gọi đó đi qua cổng vào, phần đơn hàng, rồi phần thanh toán. Mỗi nơi ghi một cuốn nhật ký riêng, mỗi giây vài nghìn dòng, nên dò theo giờ thì không bao giờ ra.

Muốn lần được thì mỗi lời gọi phải có **một mã riêng, sinh ra ngay từ trong app**. App gửi mã đó trong một header. Server nào nhận được cũng ghi nó vào từng dòng nhật ký, rồi chuyển tiếp cho server sau. Lúc cần thì gom các cuốn nhật ký lại và lọc theo mã:`, swift({ title: 'Một request, ba server, tìm khúc chậm', run: `10 ms sau “cổng nhận đặt đơn”
10 ms sau “đơn ghi đơn 88”
2810 ms sau “tiền gọi ngân hàng”
10 ms sau “tiền đã giữ tiền”
5 ms sau “đơn xong”` })`
let logs = """
12.120 7f3a cổng nhận đặt đơn
12.121 91bc cổng nhận xem menu
12.130 7f3a đơn ghi đơn 88
12.132 91bc menu đọc cache
12.133 91bc cổng trả lời
12.140 7f3a tiền gọi ngân hàng
14.950 7f3a tiền đã giữ tiền
14.960 7f3a đơn xong
14.965 7f3a cổng trả lời
"""

let steps = logs.split(separator: "\n")
    .map { $0.split(separator: " ", maxSplits: 2) }
    .filter { $0[1] == "7f3a" }
for (now, next) in zip(steps, steps.dropFirst()) {
    let gap = Double(next[0])! - Double(now[0])!
    print("\(Int((gap * 1000).rounded())) ms sau “\(now[2])”")
}`, `
Chặng đường của một request như vậy gọi là **trace**, và khúc chậm hiện ra ngay. Các công cụ theo dõi thường vẽ nó thành những thanh ngang như trong hình. Header thì đã có chuẩn chung tên là «traceparent», nên server viết bằng ngôn ngữ nào cũng hiểu.

~ Kiện hàng nào cũng có một mã vận đơn, và trạm nào cũng quét đúng mã đó. Muốn biết kiện hàng kẹt ở đâu thì tra một mã là xong, không ai phải lật sổ của từng trạm.

@ Gặp lỗi không tự khỏi, app nên hiện vài ký tự đầu của mã, như “Mã hỗ trợ «7F3A-91C2»”. Khách đọc mã đó cho người chăm sóc, và bạn tìm ra đúng request của họ trong vài giây. Đừng hiện nguyên văn lỗi của server, vì khách đọc không hiểu mà kẻ xấu thì hiểu.`],
      v: ['timeline', { title: 'Cùng chậm 2,9 giây, vì hai lý do khác nhau', unit: 'giây', tick: 1, keys: { run: 'đang làm', wait: 'đang đợi phần sau' }, modes: [
        { name: 'Ngân hàng chậm', note: 'Bốn phần đầu đều đang ngồi đợi, chỉ ngân hàng là thật sự chậm. Có thêm bao nhiêu server cho mình thì cũng vậy, nên cách chữa là đừng bắt khách đợi bước này (chương 35).', lanes: [
          { n: 'App', segs: [[0, 2.93, 'đợi', 'wait']] }, { n: 'Cổng vào', segs: [[.03, .02, '', 'run'], [.05, 2.85, 'đợi', 'wait']] }, { n: 'Đơn hàng', segs: [[.05, .03, '', 'run'], [.08, 2.8, 'đợi', 'wait']] }, { n: 'Thanh toán', segs: [[.08, .02, '', 'run'], [.1, 2.77, 'đợi', 'wait']] }, { n: 'Ngân hàng', segs: [[.1, 2.76, 'giữ tiền', 'run']] }] },
        { name: 'Mình tự chậm', note: 'Lần này ngân hàng rất nhanh. Phần đơn hàng hỏi database 12 lần, câu sau đợi câu trước xong mới hỏi. Từng câu thì nhanh, cộng lại mới chậm. Gộp thành một câu là khỏi.', lanes: [
          { n: 'App', segs: [[0, 2.93, 'đợi', 'wait']] }, { n: 'Cổng vào', segs: [[.03, .02, '', 'run'], [.05, 2.85, 'đợi', 'wait']] }, { n: 'Đơn hàng', segs: [[.05, .05, '', 'run'], [.1, 2.78, 'đợi', 'wait']] }, { n: 'Database', segs: Array.from({ length: 12 }, (_, i) => [.1 + i * .2, .17, '', 'run']) }, { n: 'Ngân hàng', segs: [[2.55, .3, '', 'run']] }] }] }] },
    { t: 'Gửi số liệu từ app mà không hao pin, không lộ thông tin', s: 'Gửi số liệu từ app', g: 'm', src: ['ap-metrickit', 'ap-taskmetrics', 'and-vitals', 'okhttp-events', 'msd-qos', 'tinh'], new: { MetricKit: 'Khung có sẵn của Apple, gửi cho app báo cáo về lúc bị treo, bị đóng, thời gian mở app và mức dùng pin.', 'Android vitals': 'Bảng số liệu của Google Play về độ ổn định và mức dùng pin của app trên máy thật.' }, d: [`
Cả iPhone lẫn Android đều đo sẵn vài việc cho bạn, nên hãy dùng chúng trước khi tự viết:

${grid('Muốn biết|iPhone|Android', [
  ['App có bị treo hay bị đóng đột ngột không', '**MetricKit**, báo cáo tới ngay khi có', '**Android vitals** trên trang quản lý của Google Play'],
  ['Mở app mất bao lâu, tốn pin ra sao', '**MetricKit**, mỗi ngày một báo cáo', '**Android vitals**'],
  ['Một lời gọi chậm ở khúc nào', '«URLSessionTaskMetrics»', '«EventListener» của OkHttp']], 'Ba điều muốn biết và công cụ có sẵn trên iPhone, Android')}

Google Play còn làm app khó được tìm thấy hơn, nếu tính trung bình mỗi ngày có quá 1,09% người dùng bị đóng app đột ngột. Riêng việc của bạn, như bao nhiêu lần bấm Đặt đơn thành công, thì phải tự gửi. Giả sử mỗi khách tạo 200 sự kiện một ngày thì cả app là ${calc('2e6 * 200 / 1e6', '400')} triệu. Gửi từng cái một thì vừa hao pin, vừa tự làm server mình quá tải. Phần này cũng cần thiết kế đàng hoàng:

- **Gom lại rồi mới gửi.** Cất vào một tệp trong máy, đủ 50 sự kiện hoặc lúc app sắp ra nền thì gửi một lần. Mất mạng thì để lần sau.
- **Việc quan trọng thì gửi đủ và gửi ngay**, như một lần đặt đơn hỏng. Chuyện lặt vặt như cuộn danh sách thì lấy mẫu 1% số máy là đủ.
- **Nhường đường khi đông.** Server báo bận hoặc khách bật tiết kiệm dữ liệu thì số liệu là việc đầu tiên phải dừng.
- **Không ghi thông tin riêng.** Đừng ghi số điện thoại, địa chỉ hay chữ khách gõ vào ô tìm kiếm. Bản app, loại máy và loại mạng là đủ để tìm ra nhóm khách đang khổ.

# App nhỏ chưa cần trace hay burn rate. Vài năm đầu chỉ cần một công cụ báo lỗi đóng app, và một con số là tỉ lệ đặt đơn thành công, tách theo từng bản app. Đặt thêm một báo động cho lúc con số đó tụt là đủ.`],
      v: ['sum', { title: 'Phần gửi số liệu nặng tới đâu? (hai triệu khách mỗi ngày)', in: [['Mỗi khách', [50, 200, 1000], 1, x => `${vn(x)} sự kiện`], ['Gom', [1, 10, 50], 0, x => x === 1 ? 'gửi từng cái' : `${x} cái một lần`], ['Lấy mẫu', [1, 10, 100], 2, x => `${x}% số máy`]],
        out: (n, batch, take) => { const calls = 2e6 * n * take / 100 / batch / 86400; return [['Lời gọi mỗi giây', vn(calls), calls > 2000 ? C.coral : calls > 200 ? C.amber : C.sage], ['Dữ liệu mỗi ngày', bytes(2e6 * n * take / 100 * 300), C.stone], ['Mỗi máy bật sóng', `${vn(Math.ceil(n / batch))} lần`, n / batch > 50 ? C.coral : C.sage]]; },
        say: (n, batch, take) => batch === 1 ? 'Số liệu đang gọi server nhiều hơn cả khách. Trung bình cả app chỉ có 463 request mỗi giây.' : take < 100 ? `Chỉ ${take}% số máy gửi. Với hai triệu khách thì vẫn thừa để vẽ biểu đồ, nhưng đừng lấy mẫu những lần đặt đơn hỏng.` : 'Gom lại thì số lần bật sóng giảm hẳn, mà không mất một sự kiện nào.' }] },
    { t: 'Trong lúc có sự cố, ai làm việc gì', s: 'Khi có sự cố', g: 'm', src: ['sre-incident', 'sre-postmortem'], new: { postmortem: 'Bản kể lại một sự cố: diễn biến, nguyên nhân, việc sẽ làm để không lặp lại, và không trách ai.' }, d: [`
12 giờ 05, điện thoại người trực đổ chuông. Trong nửa tiếng sau đó, nhiều khi hệ thống hỏng nặng thêm chỉ vì năm người cùng sửa một lúc mà không ai nói với ai. Sách của Google kể đúng một chuyện như vậy, rồi khuyên chia vai ngay từ phút đầu:

- **Một người chỉ huy.** Người này không sửa gì cả, chỉ giữ bức tranh chung và quyết định.
- **Một nhóm sửa.** Chỉ nhóm này được đụng vào hệ thống.
- **Một người báo tin** cho bộ phận chăm sóc khách hàng và cho sếp, để nhóm sửa khỏi phải trả lời tin nhắn.

Sự cố kéo dài nhiều giờ thì thêm một người lo chuyện đổi ca và ghi lại những việc phải làm sau.

Việc đầu tiên là **làm cho khách hết khổ**, chưa phải là tìm nguyên nhân. Vừa đưa bản mới lên thì quay về bản cũ, vừa bật tính năng nào thì tắt tính năng đó. Riêng app đã nằm trong máy khách thì không quay về bản cũ được, nên mới cần công tắc tắt từ xa ở chương 42.

Xong xuôi thì viết **postmortem**. Kể lại diễn biến theo từng phút, nguyên nhân, và những việc sẽ làm, việc nào cũng có tên người và hạn. Điều quan trọng nhất là không tìm người để trách. Ai cũng sợ bị trách thì lần sau sẽ không còn ai kể thật.`],
      v: ['sorter', { title: '12:07, 6% số đơn đang hỏng', ask: 'Việc này nên làm ngay hay để sau?', yes: 'Làm ngay', no: 'Để sau', items: [
        { txt: 'Tắt tính năng vừa bật cho 10% khách lúc sáng.', yes: true, why: 'Tắt mất vài giây. Đúng là nó thì khách hết khổ, không phải thì cũng loại được một khả năng.' },
        { txt: 'Tìm xem ai đã viết dòng code gây lỗi.', yes: false, why: 'Biết tên cũng không cứu được đơn nào. Trong postmortem cũng chỉ cần hỏi vì sao lỗi lọt qua được các bước kiểm tra.' },
        { txt: 'Nhắn cho chăm sóc khách hàng biết là đang có sự cố.', yes: true, why: 'Họ đang nhận hàng trăm cuộc gọi. Có câu trả lời thống nhất thì khách bớt bấm lại.' },
        { txt: 'Khởi động lại cả 12 server cùng một lúc.', yes: false, why: 'Cache và kết nối mất sạch, rồi cả triệu app ùa vào. Có phải khởi động lại thì làm từng máy một.' },
        { txt: 'Đưa bản server của hôm qua chạy lại.', yes: true, why: 'Bản hôm qua đã chạy tốt. Tìm lỗi của bản mới thì để khi khách hết khổ.' },
        { txt: 'Viết lại hàm tính phí giao cho dễ đọc hơn.', yes: false, why: 'Sửa code lúc đang vội dễ sinh lỗi thứ hai. Ghi lại thành việc trong postmortem.' }] }] }],
  quiz: [
    { q: 'Sau khi phát hành app 5.2, biểu đồ lỗi của server đẹp như cũ nhưng số đơn giảm một nửa. Nên xem gì trước?', a: ['Tỉ lệ bấm Đặt đơn thành công, đo từ app 5.2', 'Mức CPU của từng server trong hai giờ vừa qua', 'Số lỗi «500» của hôm nay so với cả tuần trước'], c: 0, g: 0, at: 1, w: 'App hỏng trước khi gọi được server thì server chỉ thấy vắng khách. Tách con số theo từng bản app là nhìn ra ngay bản nào có vấn đề.' },
    { q: 'Mục tiêu là 99,9% số đơn thành công trong 30 ngày. Từ 10 giờ sáng nay có 5% số đơn bị hỏng, và vẫn đang tiếp diễn. Nên làm gì?', a: ['Ghi lại để họp cuối tuần, vì vẫn còn 95% số đơn thành công', 'Đợi hết tháng rồi cộng lại, xem tổng có quá 0,1% hay không', 'Gọi người trực ngay, vì chưa tới một ngày là hết phần được phép'], c: 2, g: 1, at: 3, w: 'Lỗi 5% là nhanh gấp 50 lần mức cho phép, nên phần của 30 ngày sẽ hết trong khoảng 14 giờ. Đợi tới cuối tháng thì con số chắc chắn đã hỏng, mà hàng trăm nghìn khách cũng đã bỏ đi.' },
    { q: 'Khách báo đặt đơn bị quay mãi. Cổng vào, phần đơn hàng và phần thanh toán đều ghi hàng nghìn dòng nhật ký mỗi giây. Phải có sẵn điều gì thì mới tìm ra request của khách này?', a: ['Đồng hồ của mọi server khớp nhau tới từng mili giây', 'Một mã do app sinh ra, có mặt trong mọi dòng nhật ký', 'Nhật ký ghi lại đầy đủ nội dung của mọi request'], c: 1, g: 2, at: 5, w: 'Đồng hồ khớp nhau thì trong một mili giây vẫn có nhiều request lẫn vào nhau. Còn ghi hết nội dung thì vừa tốn chỗ, vừa cất luôn địa chỉ và số điện thoại của khách vào nơi nhiều người đọc được.' },
    { q: 'Sếp muốn đặt mục tiêu 100% số lần đặt đơn thành công, vì “lỗi nào cũng là mất khách”. Bạn trả lời thế nào, và đề nghị con số nào?', g: 1, at: 2, own: 'Tôi đồng ý là lỗi nào cũng đáng tiếc, nhưng 100% là mức không đạt được, vì chỉ riêng chuyện khách mất sóng đã nằm ngoài tay mình. Đặt 100% thì ngày nào cũng trượt, và con số không còn giúp quyết định gì nữa. Tôi đề nghị 99,9% trong 30 ngày, đo từ app. Với 15 triệu đơn mỗi tháng thì được phép hỏng 15.000 đơn, và phần đó dùng để quyết định khi nào phát hành, khi nào dừng lại sửa. Nếu nhiều tháng liền còn dư mà khách vẫn hài lòng thì mới bàn chuyện nâng lên, kèm số tiền phải bỏ thêm cho mỗi số 9.' },
    { q: 'App gửi số liệu 10 giây một lần, mỗi lần chỉ 1 KB, mà khách kêu hao pin. Vì sao có 1 KB mà lại tốn đến vậy?', old: 'chay-nen', at: 2, a: ['Điện thoại phải nén rồi mã hoá lại từng KB trước khi gửi', 'Mỗi lần gửi là một lần bật sóng, rồi sóng còn thức thêm một lúc', 'Hệ điều hành ghi từng KB xuống bộ nhớ trước khi đưa ra mạng'], c: 1, w: 'Pin tốn theo số lần bật sóng nhiều hơn là theo số KB. Gom lại vài phút gửi một lần, hoặc đi kèm một lời gọi khác khi sóng đang bật sẵn, thì cùng lượng dữ liệu mà nhẹ hơn hẳn.' }]
}
,
{
  id: 'chiu-hong', name: 'Mất một máy, mất cả một vùng', sum: 'Máy cháy, toà nhà mất điện, hay một lệnh gõ nhầm làm đứt cả mạng. Chương này tính cần để dư bao nhiêu máy, đặt chúng ở đâu, và đọc lại sáu sự cố thật.',
  goals: ['Tính được cả hệ thống còn chạy bao nhiêu phần trăm thời gian, khi việc đặt đơn phải đi qua nhiều phần', 'Chọn chỗ đặt bản dự phòng và số máy để dư, sao cho mất cả một toà nhà vẫn phục vụ được', 'Nhìn ra những phần phụ thuộc ngầm vào nhau, và thử cho hỏng trước khi sự cố thật xảy ra'],
  mine: 'Vẽ lại đường đi của lần bấm quan trọng nhất trong app của bạn, rồi đánh dấu những phần mà hễ hỏng là khách chịu chết. Sau đó hỏi cả nhóm một câu. Nếu hệ thống đăng nhập sập, những ai còn vào được để sửa nó?',
  steps: [
    { t: 'Phần nào cũng tốt 99,9% mà ghép lại chỉ còn 99,3%', s: 'Ghép lại thì tụt', g: 'v', src: ['sre-avail', 'sre-risk', 'tinh'], d: [`
Một lần đặt đơn đi qua bảy phần: load balancer, server, đăng nhập, menu, đơn hàng, database và cổng thanh toán. Phần nào cũng chạy tốt 99,9% thời gian, đúng bằng mức đã chốt ở chương 2. Nghe thì yên tâm, nhưng cả bảy phải cùng chạy thì khách mới đặt được. Nhân bảy lần 99,9% với nhau chỉ còn ${calc('0.999 ** 7 * 100', '99,3')}%, tức là mỗi tháng hỏng chừng ${calc('(1 - 0.999 ** 7) * 30 * 24', '5')} giờ thay vì 43 phút.

Có ba cách kéo con số đó lên lại:

- **Bớt phần bắt buộc.** Phần tính voucher hỏng thì vẫn cho đặt đơn, chỉ là tạm thời không giảm giá. Cách này rẻ nhất, và phải bàn với người làm sản phẩm chứ không tự quyết được.
- **Thêm bản dự phòng.** Hai máy làm cùng một việc, máy nào cũng tốt 99,9%, thì cơ hội cả hai cùng hỏng một lúc chỉ còn một phần triệu.
- **Hồi lại nhanh hơn.** Cùng một lỗi mà sửa trong mười phút thay vì hai tiếng thì con số cả tháng khác hẳn. Muốn nhanh thì phải biết ngay (chương 39) và có sẵn đường quay về bản cũ (chương 42).

! Phép tính ở cách thứ hai chỉ đúng khi hai máy hỏng **không liên quan gì tới nhau**. Cắm chung một nguồn điện hoặc chạy chung một bản code lỗi thì chúng hỏng cùng lúc, và một phần triệu kia chỉ là con số đẹp trên giấy.

~ Lá thư nào cũng phải qua bảy trạm, và trạm nào cũng chỉ làm thất lạc một phần nghìn. Tính cả chặng đường thì cứ 1.000 lá lại mất bảy.`],
      v: ['sum', { title: 'Ghép nhiều phần lại thì còn bao nhiêu?', in: [['Phần bắt buộc', [1, 3, 5, 7, 10, 20], 3, x => `${x} phần`], ['Mỗi máy', [99, 99.5, 99.9, 99.99], 2, x => `tốt ${String(x).replace('.', ',')}%`], ['Mỗi phần có', [1, 2, 3], 0, x => `${x} máy`]],
        out: (n, p, k) => { const all = (1 - (1 - p / 100) ** k) ** n, off = (1 - all) * 43200; return [['Cả hệ thống', all > .99999 ? '99,999% trở lên' : `${vn(Math.round(all * 1e5) / 1e3)}%`, off <= 43.3 ? C.sage : off < 300 ? C.amber : C.coral], ['Hỏng mỗi tháng', off < 1 ? 'dưới 1 phút' : off < 100 ? `${Math.round(off)} phút` : `${vn(Math.round(off / 6) / 10)} giờ`, C.stone], ['Mức đã chốt', off <= 43.3 ? 'giữ được' : 'trượt', off <= 43.3 ? C.sage : C.coral]]; },
        say: (n, p, k) => k > 1 ? 'Thêm một máy dự phòng cho mỗi phần là con số vọt lên. Nhưng chỉ đúng khi hai máy không cùng hỏng một lúc, và bước sau nói về chuyện đó.' : n === 1 ? 'Chỉ có một phần thì cả hệ thống tốt đúng bằng phần đó.' : `Càng nhiều phần bắt buộc thì càng tụt. Thử bớt từ ${n} xuống ${Math.max(1, n - 2)} phần xem được thêm bao nhiêu.` }] },
    { t: 'Bản dự phòng phải nằm ngoài tầm của tai nạn', s: 'Hỏng cùng một lúc', g: 'c', src: ['bl-static', 'aws-az', 'gc-regions', 'cf-nov25'], new: { 'availability zone': 'Một hoặc vài toà nhà đặt máy có nguồn điện và mạng riêng, để nơi này hỏng thì nơi kia vẫn chạy.', region: 'Một khu vực địa lý gồm vài availability zone gần nhau, như Singapore hay Tokyo.' }, d: [`
Có hai server thì yên tâm, cho tới hôm cả toà nhà mất điện. Máy nào rồi cũng có lúc hỏng, nên điều cần hỏi là **những gì có thể hỏng cùng một lúc**. Bản dự phòng phải nằm ngoài phạm vi đó thì mới cứu được mình:

${grid('Hỏng tới đâu|Thường vì sao|Bản dự phòng phải ở đâu', [
  ['**Một máy**', 'Cháy ổ đĩa, hết bộ nhớ, treo', 'Máy khác'],
  ['**Một toà nhà**', 'Mất điện, hỏng máy lạnh, đứt cáp', 'Toà nhà khác trong cùng khu vực'],
  ['**Cả một vùng**', 'Động đất, hoặc phần quản lý chung của vùng bị lỗi', 'Vùng khác, cách hàng nghìn cây số'],
  ['**Mọi nơi**', 'Cùng một bản code hay tệp cấu hình lỗi được phát tới tất cả', 'Không nơi nào cứu được, chỉ có cách phát từ từ']], 'Bốn phạm vi hỏng, nguyên nhân thường gặp và chỗ đặt bản dự phòng')}

Các nhà cung cấp máy chủ gọi nơi có điện và mạng riêng là **availability zone**, còn vài zone gần nhau thì gộp thành một **region**. Các zone của AWS trong cùng một region cách nhau nhiều cây số nhưng không quá 100 km. Khoảng cách đó đủ xa để một trận lụt không ngập cả hai, mà vẫn đủ gần để hỏi nhau chỉ mất một, hai mili giây. Nhờ gần như vậy mà database chép kịp sang toà nhà bên kia trước khi báo cho khách là xong.

! Hàng cuối bảng mới là hàng đáng sợ nhất. Tháng 11/2025, một tệp cấu hình to gấp đôi bình thường được phát tới mọi máy của Cloudflare, và phần mềm đọc tệp thì sập ngay. Có bao nhiêu trung tâm dữ liệu cũng vô ích, vì tất cả cùng nhận một tệp lỗi.

~ Bưu cục cẩn thận chép thêm một cuốn sổ dự phòng, rồi cất vào cùng ngăn tủ với cuốn chính. Cháy tủ thì mất cả hai.`],
      v: sys('Hai bản dự phòng, ba kiểu tai nạn', 'app lb api1 db1 / . . api2 db2', 'app-lb lb-api1 lb-api2 api1-db1 api2-db2', {
        'Chung một toà nhà': [['Hai server, hai database, đều đặt trong toà A. Ngày thường thì chẳng có gì phải lo.', 'app>lb ask đặt đơn; lb>api1 ask; api1>db1 data ghi đơn', { name: { api1: 'Toà A, máy 1', api2: 'Toà A, máy 2', db1: 'Toà A', db2: 'Toà A, dự phòng' } }], ['Toà A mất điện. Bốn máy tắt cùng một lúc, có dự phòng cũng như không.', 'lb>app bad 503', { cut: ['lb-api1', 'lb-api2'], dim: 'api1 api2 db1 db2', tag: { api1: ['mất điện', 'bad'], api2: ['mất điện', 'bad'] }, name: { api1: 'Toà A, máy 1', api2: 'Toà A, máy 2', db1: 'Toà A', db2: 'Toà A, dự phòng' }, kv: [['Khách đặt được', 'không', 1]] }]],
        'Hai toà nhà': [['Vẫn bốn máy, nhưng một nửa đặt ở toà B cách đó vài chục cây số.', 'app>lb ask đặt đơn; lb>api1 ask; api1>db1 data ghi đơn', { name: { api1: 'Toà A', api2: 'Toà B', db1: 'Toà A', db2: 'Toà B, dự phòng' } }], ['Toà A mất điện. Load balancer dồn khách sang toà B, và database bên đó lên thay.', 'app>lb ask đặt đơn; lb>api2 ask; api2>db2 data', { cut: ['lb-api1'], dim: 'api1 db1', tag: { api1: ['mất điện', 'bad'], db2: ['lên thay', 'fin'] }, name: { api1: 'Toà A', api2: 'Toà B', db1: 'Toà A', db2: 'Toà B, máy chính' }, kv: [['Khách đặt được', 'có']] }]],
        'Cấu hình lỗi': [['Một tệp cấu hình mới được phát tới cả hai toà nhà trong cùng một phút.', 'lb>api1 amber tệp mới; lb>api2 amber tệp mới', { dim: 'db1 db2', name: { lb: 'Nơi phát tệp', api1: 'Toà A', api2: 'Toà B', db1: 'Toà A', db2: 'Toà B' } }], ['Tệp bị lỗi nên phần mềm ở đâu đọc nó cũng sập. Hai toà nhà cách nhau bao xa cũng vậy.', 'lb>app bad 503', { cut: ['lb-api1', 'lb-api2'], dim: 'db1 db2', tag: { api1: ['sập', 'bad'], api2: ['sập', 'bad'] }, name: { api1: 'Toà A', api2: 'Toà B', db1: 'Toà A', db2: 'Toà B' }, kv: [['Khách đặt được', 'không', 1]] }]] }) },
    { t: 'Máy dự phòng phải chạy sẵn từ trước', s: 'Để dư máy từ trước', g: 'c', src: ['bl-static', 'aws-oct25', 'tinh'], new: { 'static stability': 'Thiết kế để lúc một nơi hỏng thì phần còn lại vẫn chạy mà không phải làm gì thêm.', 'control plane, data plane': 'Control plane là phần tạo máy và đổi cấu hình. Data plane là phần phục vụ khách hằng ngày.' }, d: [`
Giờ trưa cần 10 server. Chia ra hai toà nhà, mỗi nơi 5 máy. Mất một nơi thì 5 máy còn lại phải gánh việc của 10, và chúng sẽ đổ theo như ở chương 38. Nhiều người tính rằng lúc đó sẽ bật thêm 5 máy nữa.

Đừng trông vào việc này. Tháng 10/2025, một region của AWS gặp sự cố. Những máy đang chạy từ trước vẫn chạy bình thường, nhưng trong hơn mười tiếng, khách của họ gần như **không bật được máy mới**. Ai định đợi có chuyện mới thêm máy thì hôm đó chỉ biết ngồi nhìn.

Đó là vì hai việc này do hai phần khác nhau lo. **Data plane** phục vụ khách hằng ngày, máy đang chạy thì cứ thế mà chạy. **Control plane** lo tạo máy và đổi cấu hình. Nó phức tạp hơn và phải hỏi nhiều nơi hơn, nên cũng dễ hỏng hơn.

Thiết kế sao cho lúc có chuyện **không phải làm thêm gì** gọi là **static stability**. Cần 10 máy thì chia ba toà nhà, mỗi nơi chạy sẵn 5. Mất một nơi vẫn còn đủ 10, mà máy nào cũng đã phục vụ khách từ trước nên chắc chắn là dùng được. Amazon cũng chia ba như vậy, chấp nhận trả thêm 50% số máy. Đổi lại, ngày thường máy nào cũng chỉ làm khoảng hai phần ba sức.

App cũng nên sống theo cách này. Mở lên mà không hỏi được cấu hình mới thì dùng tiếp bản đã lưu lần trước, đừng đứng đợi.`],
      v: ['cols', { title: 'Muốn mất một toà nhà vẫn đủ máy, phải thuê bao nhiêu?', x: 'Số toà nhà', at: 1, show: v => `${v} máy`, modes: [10, 30, 100].map(need => ({ name: `Cần ${need} máy`, top: need * 2.1, list: [2, 3, 4, 5, 6].map(k => [`${k}`, k * Math.ceil(need / (k - 1))]), note: (k, v) => `Chia ${k} toà nhà, mỗi nơi ${v / k} máy, tổng cộng ${v}. Mất một nơi vẫn còn ${v - v / k} máy. Phải trả thêm ${Math.round((v / need - 1) * 100)}% so với ${need} máy.${+k === 2 ? ' Hai nơi thì nơi nào cũng phải đủ sức gánh hết, nên tốn gấp đôi.' : ''}` })) }] },
    { t: 'Có cần thêm một vùng thứ hai không', s: 'Vùng thứ hai', g: 'c', src: ['gc-dr', 'aws-oct25', 'cf-fb', 'tinh'], new: { DNS: 'Danh bạ của Internet, nơi app tra tên miền để biết địa chỉ của server.', 'RTO, RPO': 'RTO là được phép ngừng tối đa bao lâu. RPO là được phép mất tối đa bao nhiêu phút dữ liệu.', 'active-passive, active-active': 'Một vùng phục vụ còn vùng kia nằm chờ, hoặc cả hai vùng cùng phục vụ một lúc.' }, d: [`
Trước khi bàn tới vùng thứ hai, hãy hỏi người làm sản phẩm hai câu. Được phép ngừng bao lâu, và được phép mất bao nhiêu phút dữ liệu? Dân trong nghề gọi hai con số này là **RTO** và **RPO**. Càng nhỏ thì càng đắt:

${grid('Vùng thứ hai có gì|Mất vùng chính thì sao|Cái giá', [
  ['**Chỉ cất bản sao lưu**', 'Dựng lại từ đầu, mất vài giờ. Mất dữ liệu kể từ lần cất gần nhất', 'Tiền chỗ chứa'],
  ['**Một dàn nhỏ chạy chờ** (active-passive)', 'Chuyển sang trong vài phút tới nửa giờ. Mất phần chưa kịp chép', 'Thêm database và vài server ngồi chờ'],
  ['**Một dàn đầy đủ** (active-active)', 'Khách của vùng kia không hay biết gì', 'Gấp đôi máy, và hai nơi có thể cùng sửa một đơn (chương 33)']], 'Ba cách dùng vùng thứ hai, chuyện gì xảy ra khi mất vùng chính và cái giá phải trả')}

Thử tính lúc trưa, 28 đơn mỗi giây. Nhật ký ghi được cất đi 5 phút một lần thì có thể mất tới ${calc('28 * 300', '8.400')} đơn. Bản sao ở vùng kia chậm một giây thì mất chừng 28 đơn.

Khách được chuyển sang vùng mới bằng cách đổi địa chỉ trong DNS. App hỏi lại địa chỉ khi bản cũ hết hạn, nên hạn này phải đặt ngắn **từ trước**, chừng một phút. Đợi tới lúc có chuyện mới rút ngắn thì không kịp nữa.

@ Khi mất cả vùng, app không nhận được «503» nào hết, vì chẳng còn ai trả lời. Nó chỉ thấy hết giờ hoặc không tìm ra địa chỉ, giống hệt lúc khách mất sóng. Vì thế hãy để sẵn một tệp tình trạng nhỏ ở một nhà cung cấp khác. Có mạng mà gọi server không được thì app đọc tệp đó, rồi nói rõ “Hệ thống đang gặp sự cố, đơn của bạn vẫn được giữ trong máy”. Và nhớ giãn các lần thử lại. Hôm Facebook sập, app và người dùng thử lại dồn dập tới mức máy chủ DNS khắp nơi phải trả lời gấp 30 lần ngày thường.`],
      v: ['decide', { title: 'App của bạn cần vùng thứ hai tới mức nào?', nodes: {
        start: { q: 'Ngừng nửa ngày, vài năm một lần, thì công việc của bạn có chịu nổi không?', y: 'save', n: 'q2' },
        q2: { q: 'Ngừng nửa giờ thì chịu được chứ?', y: 'wait', n: 'q3' },
        q3: { q: 'Có chia được khách để mỗi người chỉ thuộc về một vùng không?', y: 'split', n: 'hard' },
        save: { r: 'Cất bản sao lưu ở vùng khác', d: 'Rẻ nhất và hợp với phần lớn app. Nhớ tập khôi phục vài tháng một lần, để biết chắc nửa ngày là đủ.' },
        wait: { r: 'Một dàn nhỏ chạy chờ', d: 'Database chép sang liên tục, server chạy cầm chừng. Lúc chuyển thì phải thêm máy, nên hãy giữ sẵn một phần sức.' },
        split: { r: 'Hai vùng cùng chạy, chia theo khách', d: 'Khách ở đâu thì dữ liệu ở đó, nên không có chuyện hai nơi cùng sửa một đơn. App giao đồ ăn hợp với cách này, vì quán và khách luôn ở cùng một thành phố.' },
        hard: { r: 'Rất đắt, nên hỏi lại yêu cầu', d: 'Hai vùng cùng sửa một dữ liệu thì phải đợi nhau hoặc phải gộp (chương 33). Thường chỉ ngân hàng và những dịch vụ toàn cầu mới thật sự cần.' } } }] },
    { t: 'Sáu sự cố thật, năm vụ bắt đầu từ một thay đổi', s: 'Sáu sự cố thật', g: 'c', src: ['aws-s3-17', 'aws-kinesis', 'slack-outage', 'fb-outage', 'cf-fb', 'aws-oct25', 'cf-nov25'], d: [`
Dưới đây là sáu vụ lớn mà chính công ty gặp nạn đã kể lại. Đọc bảng xong bạn sẽ trả lời được một câu mà người phỏng vấn hay hỏi, là hệ thống lớn thường chết vì điều gì:

${grid('Sự cố|Bắt đầu từ đâu|Vì sao lan rộng, lâu hồi', [
  ['**AWS S3**, 2/2017', 'Gõ sai một tham số, gỡ nhầm quá nhiều server', 'Phần mục lục phải khởi động lại từ đầu, việc mà nhiều năm rồi chưa ai làm'],
  ['**Kinesis**, 11/2020', 'Thêm một ít server', 'Server nào cũng nối với mọi server khác, nên thêm máy là tất cả cùng vượt giới hạn của hệ điều hành'],
  ['**Slack**, 1/2021', 'Ngày đầu tiên khách đi làm lại sau kỳ nghỉ', 'Mạng nghẽn nên server ngồi đợi, CPU thấp. Máy tự động tưởng là vắng khách và tắt bớt server'],
  ['**Facebook**, 10/2021', 'Một lệnh bảo trì làm đứt hết mạng nội bộ', 'Công cụ để sửa cũng chạy trên mạng đó, kỹ sư phải tới tận nơi'],
  ['**AWS**, 10/2025', 'Hai chương trình tự động cùng sửa một bản ghi DNS, để lại bản ghi trống', 'Nhiều dịch vụ khác dựa vào database đó, kể cả phần tạo máy mới'],
  ['**Cloudflare**, 11/2025', 'Đổi quyền trong một database, làm tệp cấu hình to gấp đôi', 'Tệp được phát tới mọi máy vài phút một lần']], 'Sáu sự cố thật, điểm bắt đầu và lý do lan rộng')}

Không vụ nào bắt đầu từ một máy bị cháy. Năm trên sáu vụ bắt đầu từ **một thay đổi**, do người gõ hoặc do chương trình tự làm. Từ đó rút ra ba việc nên làm:

- Thay đổi nào cũng phải **đi từ từ**, kể cả một dòng cấu hình. Phát cho 1% số máy trước, đợi vài phút rồi mới đi tiếp.
- Đụng giới hạn thì phải **hỏng nhẹ**. Tệp to quá cỡ thì dùng lại tệp cũ và báo động, đừng sập cả chương trình.
- **Công cụ để sửa** không được dựa vào chính phần đang hỏng.`],
      v: ['cols', { title: 'Mỗi vụ kéo dài bao lâu? (theo báo cáo gốc)', x: 'Sự cố', at: 1, show: v => `${String(v).replace('.', ',')} giờ`, list: [['S3', 4.3], ['Kinesis', 17.1], ['Slack', 3.7], ['Facebook', 5.5], ['AWS', 14.5], ['Cloudflare', 5.8]], note: n => ({
        S3: 'Từ lúc gõ lệnh tới lúc chạy lại bình thường. Trang báo tình trạng của AWS cũng dựa vào S3, nên hai tiếng đầu họ phải báo tin qua Twitter.',
        Kinesis: 'Tính từ báo động đầu tiên. Hàng nghìn server phải bật lại, mà mỗi giờ chỉ dám thêm vài trăm.',
        Slack: 'Tính từ lúc khách bắt đầu gặp lỗi nặng. Bảng theo dõi cũng mất theo, vì nó nằm sau chính đoạn mạng bị nghẽn.',
        Facebook: 'Quãng thời gian tên miền của họ biến mất khỏi Internet, do Cloudflare ghi lại từ bên ngoài.',
        AWS: 'Database hồi sau gần ba tiếng. Phần tạo máy mới thì mất thêm hơn mười tiếng, vì hàng việc thử lại dài hơn số việc làm xong.',
        Cloudflare: 'Phần chính chạy lại sau khoảng ba tiếng, còn lại là dọn dẹp. Lúc đầu họ tưởng đang bị tấn công, vì hệ thống cứ sống rồi lại chết theo từng lần phát tệp.' })[n] }] },
    { t: 'Tập cho hỏng, trước khi nó hỏng thật', s: 'Tập cho hỏng', g: 'm', src: ['chaosmonkey', 'fb-outage', 'gc-dr', 'chay'], new: { 'chaos engineering': 'Cố ý làm hỏng một phần của hệ thống, có chuẩn bị, để xem phần còn lại phản ứng ra sao.' }, d: [`
Bản dự phòng chưa dùng thử lần nào thì chỉ là niềm tin. Netflix viết hẳn một chương trình tắt ngẫu nhiên các server đang phục vụ khách thật, để không ai dám viết code dựa vào một máy duy nhất. Facebook thì thỉnh thoảng tắt cả một trung tâm dữ liệu. Nhờ vậy mà tháng 10/2021 họ biết cách mở lại từ từ, không bị sập thêm lần nữa. Việc này gọi là **chaos engineering**.

Bạn có thể bắt đầu trên giấy. Ghi mỗi phần cần những phần nào, rồi hỏi xem tắt một phần thì mất theo những gì:`, swift({ title: 'Tắt một phần thì mất theo những gì?', run: `tắt cache, mất theo: xem menu
tắt đăng nhập, mất theo: bảng theo dõi, công cụ sửa lỗi, đặt đơn
tắt database, mất theo: bảng theo dõi, công cụ sửa lỗi, đăng nhập, đặt đơn` })`
let needs = [
    "đặt đơn": ["đăng nhập", "database"],
    "xem menu": ["cache"],
    "đăng nhập": ["database"],
    "bảng theo dõi": ["đăng nhập"],
    "công cụ sửa lỗi": ["đăng nhập"],
]

func lost(without part: String) -> String {
    var gone: Set = [part], before = 0
    while gone.count > before {
        before = gone.count
        for (name, list) in needs
        where !gone.isDisjoint(with: list) {
            gone.insert(name)
        }
    }
    return gone.subtracting([part]).sorted()
        .joined(separator: ", ")
}

for part in ["cache", "đăng nhập", "database"] {
    print("tắt \(part), mất theo: \(lost(without: part))")
}`, `
Hai dòng cuối là lời cảnh báo. Database hỏng thì người trực không đăng nhập được vào công cụ để sửa chính database đó. Nên có một lối vào riêng cho lúc nguy cấp, và thử nó mỗi quý.

Sau đó mới tập thật, trên bản thử nghiệm trước. Chọn một phần, viết ra dự đoán app sẽ hiện gì, tắt nó đi, rồi ghi lại chỗ nào khác dự đoán. Trong app cũng nên có một màn hình ẩn dành cho người phát triển, để làm cho từng lời gọi bị chậm hoặc bị lỗi theo ý mình.

# App nhỏ chỉ cần một region, server và database có bản dự phòng ở toà nhà thứ hai, bản sao lưu cất ở nơi khác, và mỗi quý một lần tập khôi phục. Như vậy đã đủ cho mức 99,9%. Hai region chạy cùng lúc tốn gấp đôi, mà còn đẻ thêm những kiểu hỏng mà nhóm nhỏ không kham nổi.`],
      v: ['sorter', { title: 'Cả hệ thống đặt đơn vừa sập', ask: 'Phần này còn dùng được không?', yes: 'Còn dùng được', no: 'Sập theo', items: [
        { txt: 'Công cụ đưa bản cũ trở lại, đòi đăng nhập bằng tài khoản của chính app.', yes: false, why: 'Cần dùng nhất thì lại không vào được. Facebook năm 2021 gặp đúng cảnh này với các công cụ nội bộ.' },
        { txt: 'Trang báo tình trạng đặt ở một nhà cung cấp khác.', yes: true, why: 'Nó không dùng chung gì với phần đang hỏng. Sau vụ năm 2017, AWS cũng cho trang của họ chạy ở nhiều region.' },
        { txt: 'Bảng theo dõi đọc số liệu từ database đang hỏng.', yes: false, why: 'Lúc cần nhìn nhất thì màn hình trắng. Số liệu theo dõi phải cất ở nơi khác.' },
        { txt: 'Đơn đang giao và menu vừa xem trong điện thoại khách.', yes: true, why: 'Màn hình đọc từ kho trong máy (chương 12), nên khách vẫn xem được địa chỉ quán và số điện thoại shipper.' },
        { txt: 'Phòng chat của nhóm kỹ thuật, chạy trên cùng dàn server.', yes: false, why: 'Mất luôn chỗ để bàn nhau cách sửa. Hãy hẹn trước một kênh dự phòng.' },
        { txt: 'Tờ giấy in số điện thoại của mọi người trực.', yes: true, why: 'Nghe buồn cười nhưng rất chắc. Giấy không cần đăng nhập.' }] }] }],
  quiz: [
    { q: 'Mỗi lần mở trang chủ, server phải hỏi được cả năm phần thì mới trả lời, phần nào cũng tốt 99,9%. Muốn trang chủ hỏng ít đi mà không tốn thêm máy thì nên làm gì?', a: ['Nâng thời gian chờ mỗi phần lên gấp đôi để bớt bị hết giờ', 'Gộp cả năm lời hỏi vào một request để đỡ tốn lượt đi về', 'Cho trang chủ hiện ra khi thiếu phần gợi ý và phần voucher'], c: 2, g: 0, at: 1, w: 'Bớt hai phần bắt buộc thì từ 99,5% lên 99,7%, mà không mua thêm máy nào. Gộp lời hỏi thì nhanh hơn, nhưng cả năm phần vẫn phải cùng chạy.' },
    { q: 'Giờ trưa cần 12 server. Nhóm đặt 6 máy ở toà A, 6 máy ở toà B, và tin rằng mất một toà vẫn ổn. Điều gì sẽ xảy ra khi toà A mất điện lúc 12 giờ?', a: ['Load balancer tắt theo, vì nó mất một nửa số server', 'Sáu máy ở toà B nhận gấp đôi việc rồi quá tải theo', 'Khách đợi lâu hơn một chút rồi mọi thứ trở lại như cũ'], c: 1, g: 1, at: 3, w: 'Muốn chịu được thì mỗi toà phải có đủ 12 máy, hoặc chia ba toà mỗi nơi 6 máy. Trông vào việc bật thêm máy đúng lúc đó cũng không chắc, vì phần tạo máy có thể đang hỏng cùng.' },
    { q: 'Nhóm vừa chép database sang một region khác, chậm hơn bản chính một giây. Có người xoá nhầm bảng khách hàng ở bản chính. Bản ở region kia giúp được gì?', a: ['Không giúp được gì, vì lệnh xoá cũng được chép sang sau một giây', 'Giúp được, vì nó nằm khác region nên không nhận lệnh xoá đó', 'Giúp được một nửa, vì nó còn giữ những khách mới trong ngày'], c: 0, g: 1, at: 4, w: 'Bản sao đặt xa tới đâu cũng chỉ cứu được khi hỏng máy hay mất vùng. Dữ liệu bị sửa sai thì phải có bản sao lưu để quay về lúc trước đó.' },
    { q: 'Cả nhóm sắp tập dượt lần đầu, định tắt hẳn phần đăng nhập trong mười phút ở bản thử nghiệm. Trước khi tắt, bạn sẽ viết ra những gì?', g: 2, at: 6, own: 'Tôi viết dự đoán trước, để tập xong có cái mà so. Khách đang đăng nhập vẫn xem được menu và đơn cũ, vì dữ liệu nằm trong máy. Khách có access token còn hạn vẫn đặt được đơn. Ai hết hạn đúng lúc đó thì app giữ đơn trong hàng chờ và nói là đang bận, chứ không đá ra màn hình đăng nhập. Tôi cũng ghi xem người trực còn vào được bảng theo dõi và công cụ sửa lỗi hay không. Cuối cùng là lúc nào thì dừng tập, ai bấm nút bật lại, và ai ghi chép những chỗ khác với dự đoán.' },
    { q: 'Mạng nội bộ chập chờn, cả 12 server cùng trượt bài kiểm tra sức khoẻ trong một phút. Load balancer nên làm gì?', old: 'them-server', at: 4, a: ['Ngừng chuyển khách cho tới khi có server qua được bài kiểm tra', 'Cứ chia đều cho cả 12 máy, vì khó có chuyện tất cả cùng hỏng', 'Khởi động lại cả 12 máy cùng lúc để chúng nối lại mạng'], c: 1, w: 'Tất cả cùng trượt thì thường là bài kiểm tra có vấn đề. Cứ chuyển khách tới thì may ra vẫn chạy, còn ngừng hẳn thì chắc chắn sập. Cách xử lý này gọi là fail open.' }]
}
,
{
  id: 'bao-mat', name: 'Server không nên tin hẳn vào app', sum: 'Ai cũng mở được app của bạn ra xem, sửa lại, rồi gọi thẳng vào server. Chương này kể những lỗi hay gặp nhất, cách chặn, và cách giữ ít dữ liệu riêng của khách hơn.',
  goals: ['Chỉ ra những gì server phải tự kiểm tra, dù app đã kiểm tra rồi', 'Biết khoá nào không được để trong app, và cách phân biệt app thật với chương trình giả làm app', 'Chọn dữ liệu nào cần giữ, cất ở đâu, trong bao lâu, và xoá sao cho hết'],
  mine: 'Cài một chương trình xem lời gọi mạng cho máy của chính bạn, mở app của bạn lên rồi xem nó gửi đi những gì. Tìm một lời gọi có mã số, giá tiền hoặc quyền, và hỏi backend xem server có kiểm tra lại con số đó không.',
  steps: [
    { t: 'Đổi một con số là xem được đơn của người khác', s: 'Xem trộm đơn', g: 'v', src: ['ow-bola', 'owasp', 'chay'], new: { OWASP: 'Tổ chức phi lợi nhuận về an toàn phần mềm, vài năm một lần công bố danh sách lỗi hay gặp nhất.' }, d: [`
Khách số 7 mở đơn 88 của mình và app gọi «GET /orders/88». Người này tò mò, đặt một chương trình đứng giữa điện thoại và mạng để xem app gọi những gì. Ai chịu khó tìm hiểu một buổi cũng làm được. Rồi họ tự gửi lại lời gọi đó, chỉ sửa 88 thành 89. Nếu server trả về địa chỉ nhà của khách số 9 thì bạn vừa dính lỗi đứng đầu danh sách của **OWASP**, một tổ chức phi lợi nhuận về an toàn phần mềm.

Lỗi này rất dễ lọt. Màn hình của app chỉ hiện đơn của chính khách, nên lúc thử chẳng ai thấy gì sai. Bắt đăng nhập cũng không giúp được, vì khách số 7 có đăng nhập đàng hoàng. Server biết đây là ai, nhưng quên hỏi **người này có được xem đơn này không**. Chữa thì chỉ cần thêm một điều kiện:`, pg({ title: 'Khách số 7 hỏi đơn 89', run: '89 | 5 Lý Thái Tổ' })`
CREATE TABLE orders
  (id int PRIMARY KEY, user_id int, address text);
INSERT INTO orders VALUES
  (88, 7, '12 Hàng Bông'), (89, 9, '5 Lý Thái Tổ');

-- quên kiểm tra, nên lộ địa chỉ của khách số 9
SELECT id, address FROM orders WHERE id = 89;

-- có kiểm tra thì không tìm thấy gì
SELECT id, address FROM orders
WHERE id = 89 AND user_id = 7;`, `
Con số 7 phải lấy từ token, đừng lấy từ nội dung lời gọi, vì phần đó khách cũng sửa được. Không tìm thấy thì trả «404», giống hệt khi đơn không tồn tại, để người dò không biết là có đơn 89 thật.

API nào nhận mã thì API đó phải kiểm tra, kể cả lúc huỷ đơn hay tải hoá đơn. Những API của trang quản trị cũng vậy. App của khách không có nút nào gọi «DELETE /shops/5», nhưng ai đoán ra địa chỉ đó thì vẫn gọi được, nên server phải xem vai trò của người gọi. Hãy viết một bài kiểm thử có hai tài khoản, cho tài khoản này gọi thử đơn của tài khoản kia, rồi chạy nó mỗi lần sửa code.

! Đổi mã đơn thành một chuỗi dài ngẫu nhiên thì khó đoán hơn, nhưng đó chỉ là lớp che thêm. Mã vẫn lộ qua ảnh chụp màn hình hay đường dẫn chia sẻ, nên server vẫn phải kiểm tra.

~ Bưu cục chỉ hỏi số bưu kiện rồi đưa hàng, không ai xem giấy tờ. Ai đoán trúng số thì người đó ôm hàng về.`],
      v: seq('Khách số 7 hỏi đơn 89', 'user=Khách_số_7 api=Server db=Database', {
        'Quên kiểm tra': [['0>1 ask cho xem đơn 89', 'Lời gọi kèm token của khách số 7. Token còn hạn, nên server cho qua.'], ['1>2 ask tìm đơn 89', 'Server chỉ hỏi theo mã đơn, không nhắc gì tới người đang hỏi.'], ['2>1 data đơn của khách 9', 'Database tìm thấy và đưa ra. Nó không biết ai đang hỏi.'], ['1>0 bad địa chỉ khách 9', 'Khách số 7 đọc được địa chỉ của người lạ. Viết một vòng lặp từ 1 tới 100.000 là có địa chỉ của tất cả mọi người.']],
        'Có kiểm tra': [['0>1 ask cho xem đơn 89', 'Vẫn lời gọi đó, vẫn token đó.'], ['1 amber token này là khách 7', 'Server lấy số khách từ token, không lấy từ nội dung lời gọi.'], ['1>2 ask đơn 89 của khách 7', 'Câu hỏi giờ có thêm điều kiện chủ đơn.'], ['1>0 ans 404', 'Không có đơn nào như vậy. Khách số 7 cũng không biết được là có đơn 89 hay không.']] }) },
    { t: 'Con số nào app gửi lên, server cũng phải xem lại', s: 'Xem lại mọi con số', g: 'c', src: ['owasp', 'ow-prop', 'ow-ssrf', 'ow-config'], new: { SSRF: 'Lỗi khiến server đi tải hộ kẻ xấu một địa chỉ mà chúng không tự vào được.' }, d: [`
App của bạn không cho gõ số lượng âm và cũng không cho sửa giá. Nhưng người ta đâu cần dùng app. Họ gửi thẳng cho server bất cứ nội dung nào họ thích:

${grid('App gửi lên|Kẻ xấu sửa thành|Server phải làm gì', [
  ['Tổng tiền 45.000', 'Tổng tiền 1.000', 'Tự cộng lại từ giá trong menu'],
  ['Tên mới trong hồ sơ', 'Tên mới, kèm thêm một trường «role: admin»', 'Chỉ nhận đúng những trường cho phép sửa'],
  ['Vị trí của shipper', 'Toạ độ ngay cửa nhà khách', 'So với vị trí 4 giây trước, xem có đi nhanh tới vậy được không'],
  ['Đường dẫn ảnh đại diện', 'Địa chỉ một máy nội bộ của công ty', 'Chỉ tải ảnh từ những nơi có trong danh sách']], 'Bốn con số app gửi lên, cách kẻ xấu sửa chúng và việc server phải làm')}

Dòng cuối gọi là **SSRF**. Kẻ xấu không vào được mạng nội bộ của bạn, nhưng server của bạn thì vào được. Nhờ server “tải giúp tấm ảnh” là họ mượn được chân của nó.

Có khi chẳng cần sửa gì, vì cửa đã mở sẵn. Kho ảnh giấy tờ để ai có link cũng xem được, câu báo lỗi kèm cả tên bảng và đường dẫn trong server, hay tin nhắn riêng thiếu «no-store» nên nằm lại trong ổ đĩa của máy. OWASP gọi nhóm này là **cấu hình sai**, và nó rất phổ biến.

App vẫn nên kiểm tra, vì khách gõ sai thì biết ngay, khỏi đợi mạng. Có điều phép kiểm tra đó là để khách đỡ mất công, còn phép kiểm tra để giữ tiền thì phải nằm ở server. Dữ liệu từ đối tác cũng vậy. Lời báo “đã trả tiền” phải có chữ ký đúng của cổng thanh toán thì mới tin (chương 35).

~ Người gửi tự ghi cân nặng lên kiện hàng, nhưng nhân viên bưu cục vẫn đặt nó lên cân rồi mới tính cước.`],
      v: ['sorter', { title: 'App gửi lên, server dùng luôn được không?', ask: 'Server có dùng thẳng giá trị này được không?', yes: 'Dùng luôn', no: 'Phải xem lại', items: [
        { txt: 'Ghi chú “ít đá, nhiều sữa” của khách.', yes: true, why: 'Đó là ý của khách, sai thì cũng chỉ khách chịu. Chỉ cần cắt bớt nếu quá dài.' },
        { txt: 'Dòng “khách này là số 7” trong nội dung lời gọi.', yes: false, why: 'Ai cũng ghi được số 7. Số khách phải lấy từ token mà chính server đã cấp.' },
        { txt: 'Ngôn ngữ hiển thị là tiếng Việt.', yes: true, why: 'Có gửi sai thì màn hình của chính họ hiện tiếng khác. Không ai thiệt.' },
        { txt: '“Đơn này đã thanh toán xong.”', yes: false, why: 'Phải hỏi cổng thanh toán, hoặc đợi lời báo có chữ ký của họ. App chỉ biết là khách đã bấm nút.' },
        { txt: 'Khoảng cách giao hàng là 1,2 km.', yes: false, why: 'Khoảng cách quyết định phí giao. Server tự tính từ địa chỉ quán và địa chỉ khách.' },
        { txt: 'Khách muốn xem danh sách quán trong khung 5 km.', yes: true, why: 'Menu và quán thì ai cũng xem được. Chỉ đặt trần cho con số, để không ai xin cả nghìn cây số.' }] }] },
    { t: 'Khoá để trong app thì ai cũng lấy ra được', s: 'Khoá trong app', g: 'c', src: ['and-secret', 'chay'], d: [`
Nhóm muốn app tự gọi dịch vụ gửi tin nhắn cho nhanh, nên để luôn khoá của dịch vụ đó trong code. Ai cũng nghĩ app đã dịch thành mã máy rồi thì chắc không đọc được. Đoạn code dưới đây đóng vai người tải app về. Nó mở tệp chạy của chính nó ra và tìm:`, swift({ title: 'Tìm khoá trong tệp chạy của app', run: 'tìm thấy KHOA-TIN-NHAN-7F3A91C2' })`
let key = "KHOA-TIN-NHAN-7F3A91C2"

// đóng vai người tải app về rồi mở tệp ra xem
let path = CommandLine.arguments[0]
let app = FileManager.default.contents(atPath: path)!

if let spot = app.range(of: Data("KHOA-".utf8)) {
    let text = app[spot.lowerBound...].prefix(key.count)
    let found = String(decoding: text, as: UTF8.self)
    print("tìm thấy", found)
}`, `
Chuỗi ký tự nằm nguyên trong tệp, chẳng cần công cụ gì đặc biệt. Đảo chữ hay mã hoá nó cũng chỉ làm người ta tốn thêm một buổi, vì app phải tự giải được thì họ cũng làm theo được. Vậy nên hãy chia khoá ra làm hai loại:

- **Khoá tiêu được tiền hoặc đọc được dữ liệu của mọi người** thì chỉ nằm ở server. App gọi server của bạn, server mới gọi dịch vụ kia, và ở giữa có chỗ để đếm và chặn.
- **Khoá buộc phải nằm trong app**, như khoá của bộ bản đồ, thì vào trang quản lý của nhà cung cấp mà giới hạn. Chỉ cho đúng app của bạn dùng, và đặt trần số lần gọi mỗi ngày.

! Lỡ phát hành rồi thì xoá khoá khỏi code là chưa đủ. Bản app cũ vẫn nằm trong máy của mọi người. Phải huỷ khoá đó ở nhà cung cấp và cấp khoá mới, dù app cũ sẽ mất tính năng ấy.`],
      v: seq('Kẻ xấu muốn gửi tin rác bằng tiền của bạn', 'user=Kẻ_xấu api=Server pay=Dịch_vụ_tin_nhắn', {
        'Khoá nằm trong app': [['0 amber mở app, lấy khoá', 'Kẻ xấu tải app về và tìm ra khoá trong tệp chạy.'], ['0>2 bad gửi 50.000 tin', 'Họ gọi thẳng dịch vụ bằng khoá của bạn. Server của bạn không hề biết.'], ['2>1 bad hoá đơn cuối tháng', 'Dịch vụ thấy khoá đúng nên cứ gửi. Bạn chỉ biết khi hoá đơn tới.']],
        'Khoá nằm ở server': [['0>1 ask gửi tin tới số này', 'Muốn gửi tin thì phải đi qua server, và phải có tài khoản.'], ['1 amber tài khoản này: 3 lần', 'Server đếm được, và quá ba lần trong mười phút thì dừng.'], ['1>0 ans 429', 'Kẻ xấu vẫn phá được đôi chút, nhưng chậm và rẻ hơn nhiều. Bạn còn biết là tài khoản nào.']] }) },
    { t: 'Nhờ Apple và Google xác nhận đây là app thật', s: 'App thật hay giả', g: 'c', src: ['ap-attest', 'ap-attest-server', 'ap-devicecheck', 'and-integrity', 'ow-flow'], new: { 'App Attest': 'Dịch vụ của Apple giúp server biết lời gọi đến từ bản app thật trên một máy thật.', 'Play Integrity': 'Dịch vụ của Google làm cùng việc với App Attest cho máy Android.', DeviceCheck: 'Dịch vụ của Apple giữ hộ hai ô đánh dấu cho mỗi máy, cài lại app vẫn còn.' }, d: [`
Voucher 50.000 đồng cho khách mới vừa mở được một giờ thì 8.000 tài khoản mới đã nhận sạch. Không có lỗi nào trong code cả. Có người viết chương trình tạo tài khoản hàng loạt, và server không phân biệt nổi chương trình đó với app của bạn. Để một mật khẩu chung trong app cũng vô ích, vì bước trước đã cho thấy ai cũng lấy ra được.

Trên iPhone, **App Attest** cho app sinh ra **một chìa khoá riêng nằm trong con chip bảo mật** của máy. Không ai đọc được chìa đó, kể cả app. Apple xác nhận chìa này thuộc về bản app thật, và từ đó server chỉ cần xem chữ ký là biết lời gọi có đáng tin không. Hình của bước này cho thấy ba bên nói gì với nhau. Android có **Play Integrity** làm việc tương tự.

Có điều xoá app rồi cài lại thì chìa cũ mất, máy lại thành máy mới. Muốn nhớ “máy này đã nhận voucher rồi” thì dùng **DeviceCheck**. Apple giữ hộ bạn hai ô đánh dấu cho mỗi chiếc máy, cài lại app vẫn còn. Phía Google có ba ô như vậy trong Play Integrity, hiện vẫn đang thử nghiệm.

Đừng bắt mọi lời gọi đi qua bước này. Hãy để dành cho những việc đáng để gian lận, như đăng ký tài khoản, xin mã xác nhận, nhận voucher.

! Kết quả chỉ là một dấu hiệu để cân nhắc. Có máy không hỗ trợ, và Apple nói rõ là App Attest không chỉ đích danh được một máy đã bị can thiệp hệ điều hành. Hãy cộng nó với những dấu hiệu khác, chẳng hạn bốn mươi tài khoản mới cùng đặt giao tới một địa chỉ.

@ Khi máy của khách không qua được bước này, app đừng hiện “ứng dụng giả mạo”. Người đó có thể là khách thật dùng máy cũ. Cứ để họ xem menu và đặt đơn như thường, riêng voucher thì mời nhắn cho bộ phận chăm sóc.`],
      v: seq('Xin voucher trên iPhone', 'app=App auth=Apple api=Server', {
        'Lần đầu trên máy này': [['0 amber sinh chìa khoá riêng', 'Chip bảo mật tạo một cặp chìa. App chỉ được giữ cái tên của nó, không đọc được chìa.'], ['2>0 ans chuỗi ngẫu nhiên', 'Server đưa một chuỗi chỉ dùng một lần, để không ai chép lại câu trả lời cũ mà gửi.'], ['0>1 ask chứng nhận chìa này', 'App nhờ Apple xác nhận chìa khoá thuộc về bản app thật.'], ['1>0 ans giấy chứng nhận', 'Apple ký lên một tờ giấy có gắn dấu của chuỗi ngẫu nhiên kia, nên không ai dùng lại tờ cũ được.'], ['0>2 data giấy chứng nhận', 'Server kiểm tra chữ ký của Apple rồi nhớ chìa của máy này.']],
        'Những lần sau': [['2>0 ans chuỗi mới', 'Mỗi lần xin voucher, server lại đưa một chuỗi khác.'], ['0 amber ký bằng chìa trong máy', 'Chip ký lên lời gọi. Không cần hỏi Apple nữa nên rất nhanh.'], ['0>2 data xin voucher + chữ ký', 'Server so chữ ký với chìa đã nhớ. Khớp thì đúng là chiếc máy đó, đúng là app thật.'], ['2>0 ans được voucher', 'Trước khi phát, server hỏi thêm DeviceCheck xem máy này đã được đánh dấu là nhận rồi chưa.']] }) },
    { t: 'Khách để quên điện thoại trên taxi', s: 'Khi mất điện thoại', g: 'm', src: ['ap-fileprot', 'ap-keychain-first', 'and-keystore', 'and-boot', 'and-pin'], new: { 'certificate pinning': 'App chỉ chấp nhận đúng một vài chứng chỉ đã ghi sẵn, chứ không theo danh sách của hệ điều hành.' }, d: [`
Người nhặt được máy có đọc được đơn hàng, địa chỉ nhà và token của khách không? Phần lớn việc này hệ điều hành đã lo. Máy có đặt mật mã thì tệp của app được mã hoá sẵn, còn token đã nằm trong Keychain hoặc Keystore từ chương 10. Phần bạn phải chọn là **mở khoá tới mức nào thì đọc được**.

Mặc định trên cả iPhone lẫn Android, app đọc được tệp của mình kể từ lần mở khoá đầu tiên sau khi bật máy, rồi cứ thế cho tới lúc tắt. iPhone có thêm mức cao hơn, hễ màn hình khoá là không đọc được nữa. Nghe an toàn hơn thật, nhưng những việc chạy nền ở chương 22 sẽ hỏng, vì lúc chúng chạy thì máy thường đang khoá. Vì vậy hãy để đơn hàng ở mức mặc định. Mức cao chỉ dành cho những gì thật nhạy cảm mà chỉ cần khi có người đang nhìn màn hình, như ảnh căn cước shipper chụp lúc đăng ký.

Ngoài ra còn mấy việc nhỏ hay bị quên:

- **Đăng xuất là phải xoá.** Đơn cũ, ảnh và hàng chờ gửi của tài khoản trước không được ở lại cho người sau.
- **Nhật ký không ghi thông tin riêng.** Token, số điện thoại, địa chỉ đều không được có mặt trong đó.
- **Cho đăng xuất từ xa.** Khách vào bằng máy khác, chọn chiếc máy đã mất, và server huỷ refresh token của nó.

! Có người khuyên dùng **certificate pinning** cho chắc. Tài liệu của Android lại khuyên không nên. Hôm nào server đổi chứng chỉ mà app chưa kịp cập nhật thì mọi máy đều mất kết nối, và bạn không có cách nào sửa từ xa.`],
      v: ['tabs', { title: 'Máy đang ở trạng thái nào?', tabs: [
        { name: 'Vừa bật máy', s: { 'Đơn hàng': 'chưa đọc được', 'Ảnh căn cước': 'chưa đọc được', 'Việc chạy nền': 'chưa thấy đơn' }, n: 'Máy vừa bật lại và chưa ai nhập mật mã. Cả hai mức đều chưa mở được, nên đây là lúc an toàn nhất.' },
        { name: 'Màn hình khoá', s: { 'Đơn hàng': 'đọc được', 'Ảnh căn cước': 'không đọc được', 'Việc chạy nền': 'cập nhật được' }, n: 'Máy đã được mở khoá ít nhất một lần. Việc chạy nền vẫn cập nhật được đơn, vì đơn nằm ở mức mặc định. Ảnh căn cước thì đã khoá lại.' },
        { name: 'Đang mở', s: { 'Đơn hàng': 'đọc được', 'Ảnh căn cước': 'đọc được', 'Việc chạy nền': 'cập nhật được' }, n: 'Máy đang mở thì app đọc được hết. Người đang cầm máy cũng xem được hết, nên trước khi cho đổi mật khẩu hay rút tiền, app nên hỏi lại khuôn mặt hoặc vân tay.' }] }] },
    { t: 'Chỉ giữ những gì cần, và xoá cho hết', s: 'Giữ ít và xoá hết', g: 'm', src: ['ap-delete', 'ap-privacy', 'gc-delete', 'tinh'], d: [`
Dữ liệu không giữ thì không bao giờ lộ. Với từng loại, hãy trả lời được hai câu là cần để làm gì, và giữ tới bao giờ:

${grid('Dữ liệu|Cần để làm gì|Giữ tới bao giờ', [
  ['**Địa chỉ giao hàng**', 'Shipper tìm đường', 'Giao xong thì shipper không xem được nữa'],
  ['**Đường đi của shipper**', 'Vẽ bản đồ, xử lý khiếu nại', '30 ngày, sau đó chỉ giữ tổng số cây số'],
  ['**Hoá đơn**', 'Pháp luật bắt lưu', 'Đúng số năm luật định, tách khỏi phần còn lại'],
  ['**Chữ gõ vào ô tìm kiếm**', 'Làm gợi ý tốt hơn', 'Bỏ mã khách ngay lúc ghi lại']], 'Bốn loại dữ liệu, mục đích và thời hạn giữ')}

Riêng vị trí của shipper, giữ 30 ngày là ${calc('18 * 30', '540')} GB, còn giữ cả năm là ${calc('18 * 365 / 1000', '6,6')} TB. Giữ lâu vừa tốn tiền, vừa thành một cuốn nhật ký đi lại của 20.000 người mà bạn phải canh.

App nào cho tạo tài khoản thì App Store bắt buộc phải cho khách **xoá tài khoản ngay trong app**. Xoá thật thì khó hơn ta tưởng, vì qua các chương trước dữ liệu đã được chép đi khắp nơi. Hãy vẽ một sơ đồ những nơi có dữ liệu của khách, rồi phát lệnh xoá tới từng nơi qua hàng đợi (chương 31).

Bản sao lưu thì không gỡ ra từng dòng được. Google Cloud cũng để các bản sao lưu cũ tự hết hạn sau một thời gian. Trong lúc đó bạn giữ riêng một danh sách mã khách đã xoá, để lỡ phải khôi phục thì xoá lại lần nữa.`],
      v: sys('Lan bấm “Xoá tài khoản”', 'app api db file / . queue find log', 'app-api api-db db-file api-queue queue-find queue-log', {
        'Chỉ xoá ở database': [['Server xoá Lan khỏi database rồi báo là xong.', 'app>api ask xoá tài khoản; api>db data xoá Lan', { dim: 'queue', name: { file: 'Bản sao lưu', find: 'Kho tìm kiếm', log: 'Kho phân tích' }, tag: { db: ['đã xoá', 'fin'] } }], ['Tên và địa chỉ của Lan vẫn nằm ở ba nơi khác. Vài hôm sau có người tìm “Lan” trong trang quản trị và vẫn thấy.', '', { dim: 'queue app', name: { file: 'Bản sao lưu', find: 'Kho tìm kiếm', log: 'Kho phân tích' }, tag: { db: ['đã xoá', 'fin'], file: ['còn Lan', 'bad'], find: ['còn Lan', 'bad'], log: ['còn Lan', 'bad'] }, kv: [['Còn sót ở', '3 nơi', 1]] }]],
        'Xoá theo sơ đồ': [['Server xoá ở database và bỏ một việc “xoá Lan” vào hàng đợi, trong cùng một transaction.', 'app>api ask xoá tài khoản; api>db data xoá Lan; api>queue data xoá Lan', { name: { file: 'Bản sao lưu', find: 'Kho tìm kiếm', log: 'Kho phân tích' }, tag: { db: ['đã xoá', 'fin'] } }], ['Từng nơi nhận việc và tự xoá phần của mình. Nơi nào đang hỏng thì việc vẫn nằm đợi trong hàng.', 'queue>find data xoá Lan; queue>log data', { name: { file: 'Bản sao lưu', find: 'Kho tìm kiếm', log: 'Kho phân tích' }, tag: { db: ['đã xoá', 'fin'], find: ['đã xoá', 'fin'], log: ['đã xoá', 'fin'] } }], ['Bản sao lưu tự hết hạn sau 30 ngày. Từ giờ tới đó, danh sách mã đã xoá lo việc xoá lại nếu phải khôi phục.', '', { dim: 'app queue', name: { file: 'Bản sao lưu', find: 'Kho tìm kiếm', log: 'Kho phân tích' }, tag: { db: ['đã xoá', 'fin'], find: ['đã xoá', 'fin'], log: ['đã xoá', 'fin'], file: ['đợi hết hạn', 'amber'] }, kv: [['Còn sót ở', '1 nơi, có ngày hết']] }]] }) },
    { t: 'Việc nào nên làm ngay trong máy, khỏi gửi đi', s: 'Trong máy hay gửi đi', g: 'm', src: ['ap-fm', 'ap-privacy'], new: { 'Foundation Models, Apple Intelligence': 'Apple Intelligence là các mô hình ngôn ngữ của Apple chạy ngay trong máy. Foundation Models là khung lập trình để app của bạn dùng chúng.' }, d: [`
Bạn muốn app đọc số nhà từ tấm ảnh khách chụp, hoặc tóm tắt 200 nhận xét về một quán. Nhiều điện thoại bây giờ đủ sức làm cả hai mà không cần hỏi server. Làm ở đâu thì tuỳ câu trả lời cho năm câu hỏi:

${grid('Câu hỏi|Làm trong máy|Gửi lên server', [
  ['Dữ liệu có rời khỏi máy không', 'Không', 'Có, nên phải nói rõ với khách và lo cả chuyện xoá'],
  ['Mất mạng thì sao', 'Vẫn chạy', 'Không chạy'],
  ['Máy cũ, máy yếu', 'Có thể không làm được', 'Máy nào cũng như nhau'],
  ['Muốn sửa cách làm', 'Đợi khách cập nhật app', 'Đổi trong vài phút'],
  ['Có gian lận được không', 'Được, vì app có thể bị sửa', 'Khó hơn nhiều']], 'So sánh làm việc trong máy với gửi lên server, theo năm câu hỏi')}

Từ bảng này có thể rút ra một cách chọn. Dữ liệu riêng tư mà kết quả chỉ một mình khách dùng, như ảnh trong máy hay gợi ý gõ chữ, thì làm trong máy. Kết quả dính tới tiền hoặc tới người khác, như phí giao hàng hay việc duyệt ảnh món ăn, thì để server làm.

Hai nơi cũng làm chung được. Khung **Foundation Models** của Apple cho app dùng một mô hình ngôn ngữ chạy sẵn trong máy, nhưng chỉ máy nào hỗ trợ **Apple Intelligence** mới có. App thử trong máy trước, máy không có thì hỏi khách có đồng ý gửi lên server không.

# App chỉ hiện những thông tin ai cũng xem được và không có tài khoản thì bỏ qua được App Attest lẫn chuyện xoá dữ liệu. App nội bộ dùng trong công ty cũng chưa cần tới App Attest. Nhưng hễ có tài khoản thì phải kiểm tra quyền như ở bước 1 ngay từ ngày đầu, dù app mới có mười khách.`],
      v: ['decide', { title: 'Làm trong máy hay gửi lên server?', nodes: {
        start: { q: 'Kết quả có quyết định tiền bạc, hoặc ảnh hưởng tới người khác không?', y: 'srv', n: 'q2' },
        q2: { q: 'Dữ liệu đầu vào có riêng tư không, như ảnh, giọng nói, danh bạ?', y: 'q3', n: 'q4' },
        q3: { q: 'Phần lớn máy của khách có đủ sức làm không?', y: 'dev', n: 'ask' },
        q4: { q: 'Có phải chạy được cả khi mất mạng không?', y: 'dev', n: 'srv2' },
        srv: { r: 'Server làm', d: 'App có thể tính trước cho khách xem ngay, nhưng con số cuối cùng là của server. Phí giao hàng là một ví dụ.' },
        dev: { r: 'Làm trong máy', d: 'Dữ liệu không đi đâu cả nên khỏi phải lo giữ và xoá. Nhớ thử trên chiếc máy yếu nhất mà app còn hỗ trợ.' },
        ask: { r: 'Trong máy trước, server sau', d: 'Máy nào làm được thì làm luôn. Máy nào không được thì hỏi khách trước khi gửi, và server xử lý xong là bỏ ngay.' },
        srv2: { r: 'Server làm cho gọn', d: 'Sửa một lần là mọi khách đều có bản mới, và app nhẹ hơn. Tóm tắt nhận xét công khai về một quán thuộc loại này.' } } }] }],
  quiz: [
    { q: 'Người kiểm thử đăng nhập bằng tài khoản của mình rồi gửi «PATCH /orders/89» để đổi địa chỉ giao của một đơn không phải của họ. Server trả «200». Phải sửa ở đâu?', a: ['Trong app, ẩn nút đổi địa chỉ với những đơn của người khác', 'Trong database, đổi mã đơn thành chuỗi dài ngẫu nhiên', 'Ở server, thêm điều kiện đơn phải là của chủ token này'], c: 2, g: 0, at: 1, w: 'Lời gọi này không đi qua màn hình nào của app, nên ẩn nút cũng vô ích. Mã ngẫu nhiên thì khó đoán hơn, nhưng ai có được mã vẫn sửa được đơn.' },
    { q: 'App gửi tổng tiền kèm theo đơn. Có người đặt mười món mà chỉ bị trừ 1.000 đồng. Cách sửa nào chắc chắn?', a: ['Mã hoá tổng tiền trong app trước khi gửi lên server', 'Để server tự cộng lại từ giá trong menu của quán', 'Kiểm tra tổng tiền thêm một lần trước khi bấm Đặt'], c: 1, g: 0, at: 2, w: 'App mã hoá được thì người ta cũng lấy cách mã hoá đó từ app ra mà dùng. Con số tổng tiền của app chỉ nên dùng để so. Nếu lệch với server thì báo khách là giá vừa đổi.' },
    { q: 'Khoá của dịch vụ gửi tin nhắn nằm trong app, và hoá đơn tháng này tăng gấp hai mươi lần. Việc nào phải làm trước nhất?', a: ['Huỷ khoá đó ở nhà cung cấp, cấp khoá mới và để ở server', 'Phát hành gấp bản app mới đã xoá dòng code có chứa khoá', 'Xáo trộn các chuỗi trong app để lần sau khó tìm ra hơn'], c: 0, g: 1, at: 3, w: 'Khoá cũ còn sống thì người ta còn dùng được, kể cả khi mọi khách đã cập nhật app. Huỷ khoá sẽ làm bản cũ mất tính năng gửi tin, nhưng để lâu thì còn mất tiền nhiều hơn.' },
    { q: 'Một khách bấm “Xoá tài khoản”. Kể những nơi còn dữ liệu của họ, và bạn xử lý từng nơi ra sao.', g: 2, at: 6, own: 'Tôi xoá ở database chính trước, và trong cùng transaction đó bỏ một việc vào hàng đợi. Các nơi khác nhận việc rồi tự xoá, gồm cache, kho tìm kiếm, kho ảnh, kho phân tích và những đối tác đã nhận dữ liệu. Hoá đơn thì luật bắt giữ, nên tôi tách riêng và bỏ những gì không bắt buộc. Bản sao lưu để tự hết hạn, kèm danh sách mã đã xoá phòng khi phải khôi phục. Trong app thì xoá kho dữ liệu, ảnh và token, huỷ hàng chờ gửi, rồi huỷ device token để máy không nhận thông báo nữa. Khách được báo rõ mất bao lâu thì xoá xong.' },
    { q: 'Đối thủ đặt một đơn lúc 8 giờ sáng, thấy mã 10.204. Tối đặt đơn nữa, thấy mã 10.950. Họ biết được điều gì, và nên đổi cách cấp mã ra sao?', old: 'chia-du-lieu', at: 5, a: ['Biết số khách đang mở app, nên thêm một số bí mật vào mã', 'Biết hôm đó có khoảng 746 đơn, nên dùng mã không đếm được', 'Biết địa chỉ của các đơn ở giữa, nên mã hoá cột địa chỉ'], c: 1, w: 'Mã tăng dần thì trừ cho nhau là ra số đơn. Muốn thấy địa chỉ thì họ còn phải gọi được những đơn đó, và bước 1 của chương này đã chặn rồi.' }]
}
);

three('bao-mat-5', 'Đơn hàng', 'Ảnh căn cước', 'Việc chạy nền');

Object.assign(EX, {
'thu-lai': [
  ex('Chọn thời gian chờ từ số liệu', [EASY, 0], `
Nhóm của bạn đặt thời gian chờ bằng hai lần thời gian trung bình, và khách ở nơi sóng yếu hay bị báo lỗi oan. Viết lại hàm «limit» để chỉ cắt oan tối đa 1% số lời gọi.`,
    'Xếp thời gian từ nhỏ tới lớn. Muốn bỏ tối đa 1% thì lấy con số đứng ngay trước 1% cuối cùng.', `
Trung bình bị 195 lời gọi nhanh kéo xuống, nên nó không cho biết phần chậm nhất chậm tới đâu. Nhìn vào p99 thì thấy ngay (chương 4). Sau khi đổi, vẫn còn hai lời gọi bị cắt là 2,5 giây và 9 giây. Muốn giữ cả hai thì mọi khách gặp server treo đều phải đợi 9 giây, nên đây là chỗ bạn chủ động chọn chứ không có con số đúng cho mọi app.`, swift({ now: 'chờ 412 ms, cắt oan 5 trên 200' })`
// mili giây của 200 lời gọi, vài lần gặp sóng yếu
let times = Array(repeating: 90, count: 150)
    + Array(repeating: 300, count: 45)
    + [800, 900, 1_000, 2_500, 9_000]

func limit(_ times: [Int]) -> Int {
    2 * times.reduce(0, +) / times.count
}

let ms = limit(times), cut = times.count { $0 > ms }
print("chờ \(ms) ms, cắt oan \(cut) trên \(times.count)")`, swift({ run: 'chờ 1000 ms, cắt oan 2 trên 200' })`
// mili giây của 200 lời gọi, vài lần gặp sóng yếu
let times = Array(repeating: 90, count: 150)
    + Array(repeating: 300, count: 45)
    + [800, 900, 1_000, 2_500, 9_000]

func limit(_ times: [Int]) -> Int {
    let allowed = times.count / 100      // tối đa 1%
    return times.sorted()[times.count - 1 - allowed]
}

let ms = limit(times), cut = times.count { $0 > ms }
print("chờ \(ms) ms, cắt oan \(cut) trên \(times.count)")`),
  ex('Chừa ngân sách cho việc quan trọng', [MID, 1], `
Cả app đã dùng chung một ngân sách thử lại. Khi server hỏng, trang chủ gọi lại liên tục và tiêu hết ngân sách, tới lúc khách bấm Đặt đơn thì không còn lượt nào. Sửa «mayRetry» để việc quan trọng luôn còn phần.`,
    'Cho hàm biết việc này có quan trọng không. Việc không quan trọng phải dừng sớm hơn, lúc ngân sách còn vài lượt.', `
Trang chủ dừng khi ngân sách còn 4 lượt, và 4 lượt đó để dành cho những việc như đặt đơn hay trả tiền. Tổng số lần thử lại vẫn không vượt quá 10, nên server không phải chịu thêm. Chương 37 làm đúng việc này ở phía server, khi nó phải chọn từ chối request nào trước.`, swift({ now: 'trang chủ thử lại 10 lần, đặt đơn 0 lần' })`
struct Budget {
    var tokens = 10.0
    mutating func mayRetry() -> Bool {
        guard tokens >= 1 else { return false }
        tokens -= 1
        return true
    }
}

var budget = Budget(), home = 0, order = 0
for _ in 1...30 {               // trang chủ hỏng 30 lần
    if budget.mayRetry() { home += 1 }
}
if budget.mayRetry() { order += 1 }    // rồi khách đặt đơn
print("trang chủ thử lại \(home) lần, đặt đơn \(order) lần")`, swift({ run: 'trang chủ thử lại 6 lần, đặt đơn 1 lần' })`
struct Budget {
    var tokens = 10.0
    mutating func mayRetry(important: Bool) -> Bool {
        let floor = important ? 1.0 : 5.0  // chừa 4 lượt
        guard tokens >= floor else { return false }
        tokens -= 1
        return true
    }
}

var budget = Budget(), home = 0, order = 0
for _ in 1...30 {               // trang chủ hỏng 30 lần
    if budget.mayRetry(important: false) { home += 1 }
}
if budget.mayRetry(important: true) { order += 1 }
print("trang chủ thử lại \(home) lần, đặt đơn \(order) lần")`),
  ex('Xếp các lần gọi cho vừa 10 giây', [MID, 2], `
Hàm «starts» trả về giây bắt đầu của từng lần gọi, giữa hai lần có nghỉ lâu dần. Hiện giờ nó luôn gọi đủ ba lần, nên có lần bắt đầu ở giây 9,5 trong khi khách chỉ đợi 10 giây. Sửa để không bắt đầu lần gọi nào mà chắc chắn không kịp xong.`,
    'Trước khi thêm một lần gọi, kiểm tra «now + perTry» có còn nằm trong «total» không.', `
Chờ 4 giây mỗi lần thì chỉ vừa hai lần, chờ 2 giây thì vừa ba lần. Hai con số này luôn đi với nhau, nên đổi thời gian chờ mà quên xem lại số lần thử thì tổng thời gian sẽ vượt ra ngoài lúc nào không hay. Trong app thật, khoảng nghỉ còn cộng thêm một phần ngẫu nhiên.`, swift({ now: `chờ 4 giây: [0.0, 4.5, 9.5]
chờ 2 giây: [0.0, 2.5, 5.5]` })`
func starts(total: Double, perTry: Double) -> [Double] {
    var now = 0.0, rest = 0.5, list: [Double] = []
    for _ in 1...3 {
        list.append(now)
        now += perTry + rest
        rest *= 2
    }
    return list
}

print("chờ 4 giây:", starts(total: 10, perTry: 4))
print("chờ 2 giây:", starts(total: 10, perTry: 2))`, swift({ run: `chờ 4 giây: [0.0, 4.5]
chờ 2 giây: [0.0, 2.5, 5.5]` })`
func starts(total: Double, perTry: Double) -> [Double] {
    var now = 0.0, rest = 0.5, list: [Double] = []
    while now + perTry <= total {
        list.append(now)
        now += perTry + rest
        rest *= 2
    }
    return list
}

print("chờ 4 giây:", starts(total: 10, perTry: 4))
print("chờ 2 giây:", starts(total: 10, perTry: 2))`),
  ex('Bên ngoài bỏ cuộc trước bên trong', [HARD, 0], `
App chờ tối đa 5 giây. Cổng vào chờ 30 giây. Server đơn hàng chờ database 60 giây và gọi lại ba lần. Hôm nay database chậm, câu nào cũng mất 8 giây. Hãy kể chuyện gì xảy ra trong 30 giây sau khi khách bấm Đặt đơn, rồi đặt lại các con số cho hợp lý.`,
    'Ở mỗi thời điểm, hỏi xem ai đã bỏ cuộc và ai vẫn còn đang làm.', `
Một cách làm:

- **Giây thứ 5.** App báo hết giờ. Ở phía trong không ai hay biết, câu hỏi database vẫn chạy.
- **Từ giây 5 tới 30.** Khách bấm lại, cứ 5 giây một lần. Tới giây 30 đã có sáu request của cùng một người chạy song song, mỗi request giữ một kết nối tới database. Database càng chậm thêm, và các khách khác bắt đầu bị vạ lây.
- **Gốc của lỗi.** Tầng ngoài bỏ cuộc trước tầng trong. Việc phía trong làm xong thì không còn ai nhận.
- **Đặt lại.** Thời gian chờ phải ngắn dần khi đi vào trong. App chờ 10 giây, cổng vào 8 giây, server đơn hàng 6 giây cho cả việc, còn database tự huỷ câu nào chạy quá 2 giây.
- **Thử lại.** Bỏ ba lần gọi lại ở server đơn hàng. Chỉ app gọi lại một lần, bằng đúng idempotency key cũ, nên sáu cú bấm cũng chỉ thành một đơn.
- **Báo hạn chót.** Mỗi tầng gửi kèm số mili giây còn lại, để tầng trong khỏi bắt đầu một việc chắc chắn không kịp.

Người chấm muốn nghe câu “chờ ngắn dần từ ngoài vào trong”, và muốn thấy bạn chỉ ra khách bấm lại cũng là một tầng thử lại.`),
],
'qua-tai': [
  ex('Cả toà nhà bị chặn oan', [EASY, 0], `
Mỗi người được gọi hai lần. Code đang đếm theo địa chỉ mạng, nên ba người dùng chung wifi chia nhau hai lượt đó. Sửa hàm «key» để đếm đúng người.`,
    'Có tài khoản thì dùng tài khoản. Chưa đăng nhập thì dùng mã của máy.', `
An gọi lần thứ ba nên vẫn bị chặn, còn Bảo và người khách chưa đăng nhập thì không bị vạ lây nữa. Hai tiền tố «u:» và «m:» để lỡ có tài khoản trùng tên với mã máy thì cũng không đếm chung. Mã máy do app gửi lên nên kẻ xấu đổi được, vì thế ở server vẫn giữ thêm một giới hạn rất cao theo địa chỉ mạng.`, swift({ now: `An 200
Bảo 200
khách 429
An 429
An 429` })`
struct Call { let user: String?, device: String, ip: String }

let calls = [
    Call(user: "An", device: "m1", ip: "1.2.3.4"),
    Call(user: "Bảo", device: "m2", ip: "1.2.3.4"),
    Call(user: nil, device: "m3", ip: "1.2.3.4"),
    Call(user: "An", device: "m1", ip: "1.2.3.4"),
    Call(user: "An", device: "m1", ip: "1.2.3.4"),
]

func key(_ call: Call) -> String { call.ip }

var count: [String: Int] = [:]
for call in calls {
    count[key(call), default: 0] += 1
    let ok = count[key(call), default: 0] <= 2
    print(call.user ?? "khách", ok ? 200 : 429)
}`, swift({ run: `An 200
Bảo 200
khách 200
An 200
An 429` })`
struct Call { let user: String?, device: String, ip: String }

let calls = [
    Call(user: "An", device: "m1", ip: "1.2.3.4"),
    Call(user: "Bảo", device: "m2", ip: "1.2.3.4"),
    Call(user: nil, device: "m3", ip: "1.2.3.4"),
    Call(user: "An", device: "m1", ip: "1.2.3.4"),
    Call(user: "An", device: "m1", ip: "1.2.3.4"),
]

func key(_ call: Call) -> String {
    if let user = call.user { return "u:" + user }
    return "m:" + call.device
}

var count: [String: Int] = [:]
for call in calls {
    count[key(call), default: 0] += 1
    let ok = count[key(call), default: 0] <= 2
    print(call.user ?? "khách", ok ? 200 : 429)
}`),
  ex('Đổ thêm lượt vào xô', [MID, 0], `
Cái xô dưới đây chỉ biết lấy ra, chưa biết đầy lại, nên khách dùng hết 3 lượt là bị chặn mãi. Thêm phần cộng lượt theo thời gian đã trôi qua, mỗi giây một lượt, và không bao giờ quá 3.`,
    'Không cần đồng hồ chạy nền. Mỗi lần có người gọi thì tính xem từ lần trước tới giờ đã qua bao lâu, rồi cộng bấy nhiêu lượt.', `
Cả cái xô chỉ gồm hai con số là còn bao nhiêu lượt và lần cuối tính là khi nào. Nhờ vậy giữ được cho hàng triệu người mà không cần việc nào chạy ngầm để đổ thêm. Ở giây 1,5 xô có 1,5 lượt nên chỉ nhận một lần, còn ở giây 10 nó đầy tới 3 rồi dừng, chứ không thành 8 lượt rưỡi.`, swift({ now: '200 200 200 429 429 429 429 429 429 429' })`
struct Limiter {
    let size = 3.0, perSecond = 1.0
    var left = 3.0

    mutating func allow(at now: Double) -> Bool {
        guard left >= 1 else { return false }
        left -= 1
        return true
    }
}

var limiter = Limiter()
let times = [0, 0, 0, 0, 1.5, 1.5, 10, 10, 10, 10]
let codes = times.map {
    limiter.allow(at: $0) ? "200" : "429"
}
print(codes.joined(separator: " "))`, swift({ run: '200 200 200 429 200 429 200 200 200 429' })`
struct Limiter {
    let size = 3.0, perSecond = 1.0
    var left = 3.0, last = 0.0

    mutating func allow(at now: Double) -> Bool {
        left = min(size, left + (now - last) * perSecond)
        last = now
        guard left >= 1 else { return false }
        left -= 1
        return true
    }
}

var limiter = Limiter()
let times = [0, 0, 0, 0, 1.5, 1.5, 10, 10, 10, 10]
let codes = times.map {
    limiter.allow(at: $0) ? "200" : "429"
}
print(codes.joined(separator: " "))`),
  ex('Từ chối ngay từ ngoài cửa', [MID, 1], `
Mỗi giây có 20 khách tới, mà server chỉ làm được 10 việc, và khách nào cũng chỉ đợi được 2 giây. Hiện giờ 250 trong 300 việc làm xong là uổng công. Sửa để server chỉ nhận người nào chắc chắn sẽ kịp.`,
    'Hàng đang có bao nhiêu người thì người mới phải đợi bấy nhiêu chia cho 10 giây. Quá 2 giây thì đừng nhận.', `
Sáu trăm khách vẫn là sáu trăm khách, nhưng giờ 300 người được phục vụ thay vì 50. Hơn 280 người bị từ chối thì biết ngay từ giây đầu, nên họ mở app lại sau, hoặc app tự hẹn giờ thử lại. Con số giới hạn không phải bốc thăm mà ra, nó bằng tốc độ làm việc nhân với thời gian khách chịu đợi.`, swift({ now: 'kịp 50, uổng công 250, từ chối ngay 0' })`
var queue: [Int] = [], served = 0, late = 0, refused = 0

for now in 0..<30 {
    for _ in 0..<20 {
        queue.append(now)
    }
    for came in queue.prefix(10) {
        let inTime = now - came <= 2
        if inTime { served += 1 } else { late += 1 }
    }
    queue.removeFirst(10)
}
print("kịp \(served), uổng công \(late),",
      "từ chối ngay \(refused)")`, swift({ run: 'kịp 300, uổng công 0, từ chối ngay 280' })`
var queue: [Int] = [], served = 0, late = 0, refused = 0

for now in 0..<30 {
    for _ in 0..<20 {
        let wait = queue.count / 10   // số giây phải đợi
        if wait <= 2 {
            queue.append(now)
        } else {
            refused += 1
        }
    }
    for came in queue.prefix(10) {
        let inTime = now - came <= 2
        if inTime { served += 1 } else { late += 1 }
    }
    queue.removeFirst(10)
}
print("kịp \(served), uổng công \(late),",
      "từ chối ngay \(refused)")`),
  ex('Chặn kẻ xấu gửi tin nhắn xác nhận', [HARD, 0], `
Mỗi tin nhắn xác nhận tốn 800 đồng. Đêm qua có người gọi API gửi tin 200.000 lần, mỗi lần một số điện thoại khác nhau, và sáng nay công ty nhận hoá đơn ${calc('800 * 200000 / 1e6', '160')} triệu đồng. Thiết kế lại giới hạn cho API này. Nói rõ đếm theo gì, đếm ở đâu, app hiện gì, và kho đếm hỏng thì làm sao.`,
    'Kẻ xấu đổi số điện thoại sau mỗi lần gọi, nên đếm theo số điện thoại thôi thì không đủ. Hãy đặt vài lớp.', `
Một cách làm:

- **Đếm nhiều lớp cùng lúc.** Mỗi số điện thoại 1 tin mỗi 60 giây và 5 tin mỗi ngày. Mỗi máy 5 số khác nhau mỗi ngày. Mỗi địa chỉ mạng ở mức cao hơn hẳn, chừng vài trăm tin mỗi giờ, vì nhiều khách dùng chung.
- **Một trần cho cả hệ thống.** Ngày thường gửi 20.000 tin thì đặt trần 60.000, chạm trần thì dừng và gọi người trực. Lớp này chặn được cả những kiểu phá mà bạn chưa nghĩ ra.
- **Đếm ở kho chung**, bằng một lệnh vừa tăng vừa kiểm tra, trước khi gọi tới nhà cung cấp tin nhắn.
- **Kho đếm hỏng thì chặn.** Khách mới phải đợi vài phút để đăng ký, còn hơn là mất thêm trăm triệu.
- **Trả lời app** bằng «429» kèm «Retry-After: 60». App khoá nút Gửi lại và đếm ngược, nên khách thật không bao giờ thấy mã lỗi.
- **Không để lộ thông tin.** Số có tài khoản hay không thì câu trả lời cũng giống nhau, không thì API này thành công cụ dò khách hàng.
- **Hỏi thêm khi nghi ngờ.** Kiểm tra xem lời gọi có đến từ app thật không (chương 41), và chỉ bắt giải câu đố với những lần gọi đáng ngờ.

Người chấm muốn thấy vài lớp đếm khác nhau, một trần tính bằng tiền, và lý do vì sao API này chặn khi kho đếm hỏng trong khi API tìm quán thì cho qua.`),
],
'sap-day-chuyen': [
  ex('Cần mấy server để mất hai máy vẫn đứng', [EASY, 1], `
Mỗi giây có 2.200 lời gọi, mỗi server chịu được 400. Đoạn code dưới đây tìm số server ít nhất, nhưng nó chỉ đúng khi không máy nào hỏng. Sửa để kết quả vẫn đủ khi một máy đang được thay và một máy khác bất ngờ chết.`,
    'Vẫn chừng ấy lời gọi, nhưng chỉ còn lại bao nhiêu máy để chia?', `
Phải chia cho số máy **còn lại**, không phải số máy đang trả tiền. Tám server nghe có vẻ thừa so với sáu, nhưng hai máy thừa đó chính là khoảng cách giữa “hơi chậm” và “sập cả dàn”. Chương 24 tính ra 12 vì còn muốn mỗi máy chỉ bận chừng 60%, để hàng đợi khỏi dài ra.`, swift({ now: 'cần 6 server' })`
func survives(_ servers: Int) -> Bool {
    2200 / servers <= 400
}

let need = (3...50).first(where: survives) ?? 0
print("cần \(need) server")`, swift({ run: 'cần 8 server' })`
func survives(_ servers: Int) -> Bool {
    let left = servers - 2     // một máy đang thay, một máy chết
    return 2200 / left <= 400
}

let need = (3...50).first(where: survives) ?? 0
print("cần \(need) server")`),
  ex('Rải giờ tải cho 200.000 máy', [MID, 2], `
Mỗi đêm app tải bảng khuyến mãi mới, và máy nào cũng hẹn đúng phút thứ 60, tức 2 giờ sáng. Hãy cho mỗi máy một phút riêng trong 240 phút, từ 1 giờ tới 5 giờ. Cùng một máy thì đêm nào cũng phải ra cùng một phút. Hàm «scramble» đổi một chuỗi thành con số trông như ngẫu nhiên, nhưng cùng chuỗi thì luôn ra cùng số.`,
    'Lấy số ra từ mã máy rồi chia lấy dư cho 240.', `
Chia đều tuyệt đối là ${calc('200000 / 240', '833')} máy mỗi phút, còn rải ngẫu nhiên thì phút đông nhất nhỉnh hơn một chút. Tính từ mã máy thay vì gọi «Int.random» có hai cái lợi. Không cần lưu con số đó ở đâu cả, và app bị tắt rồi mở lại cũng không tải hai lần trong một đêm. Trong app thật, khoảng 240 phút nên lấy từ cấu hình của server, để đêm nào cần thì nới rộng ra.`, swift({ now: 'phút đông nhất: 200000 máy' })`
func minute(for phone: String) -> Int {
    60                  // 2 giờ sáng
}

var load = Array(repeating: 0, count: 240)
for id in 1...200_000 {
    load[minute(for: "máy \(id)")] += 1
}
print("phút đông nhất: \(load.max()!) máy")`, swift({ run: 'phút đông nhất: 910 máy' })`
func minute(for phone: String) -> Int {
    Int(scramble(phone) % 240)
}

var load = Array(repeating: 0, count: 240)
for id in 1...200_000 {
    load[minute(for: "máy \(id)")] += 1
}
print("phút đông nhất: \(load.max()!) máy")`),
  ex('Bỏ những câu hỏi không còn ai đợi', [MID, 0], `
Đây là vòng lặp ở bước 2. Cache mất ở giây 10, và hệ thống không tự hồi vì database cứ mải trả lời những câu đã quá hạn. Không được từ chối khách ở cửa, hãy thêm một dòng để vòng lặp tự đứt.`,
    'Server đã thôi đợi sau 1 giây. Vậy trước khi làm, database chỉ cần xem câu hỏi này còn ai chờ không.', `
Khách tới vẫn đông như cũ, nhưng câu nào được làm cũng có người nhận, nên câu trả lời nào cũng vào được cache. Mười mấy giây sau cache đầy, và số câu hỏi rơi xuống database tự giảm. Đây chính là hạn chót đi theo request ở chương 36. Lần đó nó giúp đỡ tốn công, còn ở đây nó quyết định hệ thống có đứng dậy được hay không.`, swift({ now: '2 phút sau vẫn hỏng' })`
var cached = 0.9, queue: [Int] = [], fixed: Int?

for now in 0..<120 {
    if now == 10 { cached = 0 }        // cache khởi động lại
    let miss = Int(2200 * (1 - cached))
    queue += Array(repeating: now, count: miss)

    let batch = queue.prefix(1000)     // database làm 1.000 câu
    let inTime = batch.count { now - $0 <= 1 }
    queue.removeFirst(batch.count)
    cached = min(0.9, cached + Double(inTime) / 10_000)
    if fixed == nil, now > 10, cached == 0.9 { fixed = now - 10 }
}
print(fixed.map { "hồi sau \($0) giây" } ?? "2 phút sau vẫn hỏng")`, swift({ run: 'hồi sau 9 giây' })`
var cached = 0.9, queue: [Int] = [], fixed: Int?

for now in 0..<120 {
    if now == 10 { cached = 0 }        // cache khởi động lại
    let miss = Int(2200 * (1 - cached))
    queue += Array(repeating: now, count: miss)
    queue.removeAll { now - $0 > 1 }   // không còn ai đợi

    let batch = queue.prefix(1000)     // database làm 1.000 câu
    let inTime = batch.count { now - $0 <= 1 }
    queue.removeFirst(batch.count)
    cached = min(0.9, cached + Double(inTime) / 10_000)
    if fixed == nil, now > 10, cached == 0.9 { fixed = now - 10 }
}
print(fixed.map { "hồi sau \($0) giây" } ?? "2 phút sau vẫn hỏng")`),
  ex('Ba server cùng phát voucher lúc 0 giờ', [MID, 2], `
Ba server chạy cùng một code hẹn giờ, nên đúng 0 giờ cả ba cùng phát voucher và mỗi khách nhận ba tấm. Sửa bảng và câu lệnh để dù ba server cùng chạy thì cũng chỉ một máy được phát.`,
    'Mỗi ngày chỉ được có một dòng cho việc này. Ai ghi được dòng đó thì người ấy làm.', `
Khoá chính gồm tên việc và ngày, nên database chỉ nhận dòng đầu tiên. Hai server đến sau không nhận lại dòng nào từ «returning», và hiểu rằng đã có người làm. Bạn đã gặp đúng ý này ở idempotency key, chỉ khác là khoá ở đây do server tự đặt.

Nếu máy A ghi xong dòng đó rồi chết trước khi phát thì đêm nay không ai nhận voucher. Như vậy là bỏ sót chứ không làm hai lần, và sáng mai người trực thấy việc chưa có giờ hoàn thành thì cho phát bù.`, pg({ now: `A phát voucher
B phát voucher
C phát voucher` })`
CREATE TABLE job_run (job text, day date, server text);

INSERT INTO job_run VALUES ('voucher', '2026-12-28', 'A')
RETURNING server || ' phát voucher';

INSERT INTO job_run VALUES ('voucher', '2026-12-28', 'B')
RETURNING server || ' phát voucher';

INSERT INTO job_run VALUES ('voucher', '2026-12-28', 'C')
RETURNING server || ' phát voucher';`, pg({ run: 'A phát voucher' })`
CREATE TABLE job_run (
  job text, day date, server text,
  PRIMARY KEY (job, day)
);

INSERT INTO job_run VALUES ('voucher', '2026-12-28', 'A')
ON CONFLICT DO NOTHING
RETURNING server || ' phát voucher';

INSERT INTO job_run VALUES ('voucher', '2026-12-28', 'B')
ON CONFLICT DO NOTHING
RETURNING server || ' phát voucher';

INSERT INTO job_run VALUES ('voucher', '2026-12-28', 'C')
ON CONFLICT DO NOTHING
RETURNING server || ' phát voucher';`),
  ex('Viết kịch bản bật lại sau khi sập toàn bộ', [HARD, 2], `
App giao đồ ăn sập hoàn toàn từ 11 giờ 40. Nguyên nhân là một index bị xoá nhầm, và 12 giờ 05 thì index đã được tạo lại. Lúc này hàng đợi còn 90.000 việc, cache trống trơn, và khoảng 300.000 app đang mở, app nào cũng đang thử lại. Viết kịch bản cho 30 phút tiếp theo. Nói rõ làm gì trước, mở bao nhiêu phần trăm, nhìn con số nào để đi tiếp, và app hiện gì trong lúc đó.`,
    'Bắt đầu từ việc giảm số khách. Sau đó tự hỏi việc nào trong 90.000 việc kia vẫn còn đáng làm.', `
Một cách làm:

- **12:05, đóng bớt cửa.** Cổng vào cho 5% khách đi qua, ưu tiên người đang có đơn. Những người khác nhận «503» kèm «Retry-After» ngẫu nhiên từ 30 tới 120 giây.
- **12:06, dọn hàng đợi.** Thông báo “quán đã nhận đơn” từ 11 giờ 40 thì bỏ, vì giờ đọc chỉ thêm rối. Việc hoàn tiền thì giữ lại, chuyển sang một hàng riêng để làm chậm mà chắc.
- **12:08, hâm nóng cache.** Nạp sẵn menu của 2.000 quán đông nhất, thay vì đợi khách hỏi tới đâu nạp tới đó.
- **12:12, mở 25%, rồi 50%, 75%, 100%**, mỗi nấc ít nhất ba phút. Chỉ lên nấc khi p99 của database dưới 200 ms, tỉ lệ lỗi dưới 1% và hàng đợi không dài thêm. Thấy một trong ba con số xấu đi thì lùi lại một nấc, đừng đứng yên chờ.
- **App** hiện menu đã lưu trong máy, ghi rõ là đang có sự cố, và đếm ngược tới lần thử sau. Nút Đặt đơn tạm khoá cho tới khi server nhận lại. Đơn đang giao vẫn xem được số điện thoại của shipper vì đã có trong máy.
- **Sau đó** ghi lại dòng thời gian, và hẹn một buổi cố tình tắt cache lúc vắng khách để lần sau không phải mò.

Người chấm muốn thấy bạn giảm tải trước khi làm việc khác, biết việc cũ nào nên bỏ, có con số để quyết định lên hay lùi, và không quên 300.000 cái app đang gọi lại.`),
],
'theo-doi': [
  ex('Tháng này còn được hỏng bao nhiêu đơn', [EASY, 1], `
Mục tiêu là 99,9% trong 30 ngày, cả tháng dự kiến 15 triệu đơn. Hôm nay là ngày 18 và đã có 11.000 đơn hỏng. Đoạn code chỉ in ra tỉ lệ thành công, nhìn vào thì ai cũng thấy ổn. Hãy in thêm số đơn còn được phép hỏng, và ngày sẽ hết nếu cứ đà này.`,
    'Phần được phép của cả tháng là 15 triệu chia cho 1.000. Trừ đi số đã hỏng, rồi chia cho số đơn hỏng trung bình mỗi ngày.', `
99,88% nghe rất gần 99,9%, nhưng cứ đà này thì ngày 24 là hết phần được phép, sớm gần một tuần. Biết từ ngày 18 thì nhóm còn kịp hoãn một bản phát hành rủi ro. Một con số tỉ lệ không trả lời được câu “có nên lo không”, còn ngày hết hạn thì ai nghe cũng hiểu.`, swift({ now: 'thành công 99.88%' })`
let orders = 9_000_000, failed = 11_000, today = 18

let ok = Double(orders - failed) / Double(orders) * 100
print("thành công \((ok * 100).rounded() / 100)%")`, swift({ run: `thành công 99.88%
còn được hỏng 4000 đơn, hết vào ngày 24` })`
let orders = 9_000_000, failed = 11_000, today = 18

let ok = Double(orders - failed) / Double(orders) * 100
print("thành công \((ok * 100).rounded() / 100)%")

let left = 15_000_000 / 1000 - failed
let perDay = Double(failed) / Double(today)
let last = today + Int(Double(left) / perDay)
print("còn được hỏng \(left) đơn, hết vào ngày \(last)")`),
  ex('Con số chung giấu mất bản app bị lỗi', [MID, 0], `
App gửi về kết quả của 1.000 lần bấm Đặt đơn. Tính chung thì 95,2% thành công, hơi thấp nhưng chưa ai hốt hoảng. Hãy tách theo bản app để xem có gì bị giấu không.`,
    '«Dictionary(grouping:by:)» gom các lần bấm theo bản app. Sau đó tính tỉ lệ cho từng nhóm.', `
App 5.2 chỉ thành công 62%, nhưng mới có 100 trên 1.000 lần bấm đến từ bản này nên con số chung bị bản cũ che mất. Bản mới lúc nào cũng ít người dùng trong mấy ngày đầu, và đó lại đúng là lúc cần nhìn kỹ nó nhất. Vì thế mọi con số gửi từ app đều phải kèm bản app. Loại máy, phiên bản hệ điều hành và loại mạng cũng nên có.`, swift({ now: 'tất cả: 95.2%' })`
struct Tap { var app: String, ok: Bool }

var taps: [Tap] = []
taps += (1...900).map { Tap(app: "5.1", ok: $0 > 10) }
taps += (1...100).map { Tap(app: "5.2", ok: $0 > 38) }

func rate(_ taps: [Tap]) -> Double {
    let ok = taps.count { $0.ok }
    return (Double(ok) / Double(taps.count) * 1000).rounded() / 10
}

print("tất cả: \(rate(taps))%")`, swift({ run: `tất cả: 95.2%
5.1: 98.9%
5.2: 62.0%` })`
struct Tap { var app: String, ok: Bool }

var taps: [Tap] = []
taps += (1...900).map { Tap(app: "5.1", ok: $0 > 10) }
taps += (1...100).map { Tap(app: "5.2", ok: $0 > 38) }

func rate(_ taps: [Tap]) -> Double {
    let ok = taps.count { $0.ok }
    return (Double(ok) / Double(taps.count) * 1000).rounded() / 10
}

print("tất cả: \(rate(taps))%")
let groups = Dictionary(grouping: taps, by: \.app)
for (app, list) in groups.sorted(by: { $0.key < $1.key }) {
    print("\(app): \(rate(list))%")
}`),
  ex('Lấy mẫu mà không làm đứt trace', [MID, 2], `
Ghi lại trace của mọi request thì quá tốn, nên mỗi server chỉ giữ 10%. Nhưng mỗi server tự bốc thăm, thành ra gần như không request nào được giữ đủ ở cả ba nơi. Sửa hàm «keep» để ba server luôn chọn giống nhau mà không cần hỏi nhau. Hàm «scramble» có sẵn, biến một chuỗi thành một con số trông như ngẫu nhiên.`,
    'Cả ba server đều biết một điều giống nhau về request này, đó là mã của nó.', `
Tự bốc thăm thì cơ hội cả ba cùng giữ là 0,1 × 0,1 × 0,1, tức một phần nghìn. Tính từ mã thì server nào cũng ra cùng một kết quả, nên giữ là giữ trọn cả chặng đường. Một cách khác là cổng vào quyết định rồi ghi luôn vào header, và «traceparent» có sẵn một ô để làm việc đó.

Request bị lỗi hoặc quá chậm thì nên giữ hết, vì đó mới là những request bạn sẽ tìm.`, swift({ now: 'giữ đủ cả ba nơi: 7 trên 10000' })`
struct Server {
    var dice: Dice
    mutating func keep(_ id: String) -> Bool {
        Int.random(in: 0..<10, using: &dice) == 0
    }
}

var gate = Server(dice: Dice(state: 1))
var order = Server(dice: Dice(state: 2))
var pay = Server(dice: Dice(state: 3))

let whole = (1...10_000).count { n in
    let id = "req-\(n)"
    let kept = [gate.keep(id), order.keep(id), pay.keep(id)]
    return !kept.contains(false)
}
print("giữ đủ cả ba nơi: \(whole) trên 10000")`, swift({ run: 'giữ đủ cả ba nơi: 1019 trên 10000' })`
struct Server {
    func keep(_ id: String) -> Bool {
        scramble(id) % 10 == 0
    }
}

let gate = Server(), order = Server(), pay = Server()

let whole = (1...10_000).count { n in
    let id = "req-\(n)"
    let kept = [gate.keep(id), order.keep(id), pay.keep(id)]
    return !kept.contains(false)
}
print("giữ đủ cả ba nơi: \(whole) trên 10000")`),
  ex('Thiết kế thư viện gửi số liệu cho app', [HARD, 0], `
Đây là một đề phỏng vấn mobile hay gặp. Hãy thiết kế một thư viện để mọi nhóm trong công ty gọi khi muốn ghi lại sự kiện, như “đã xem món” hay “đặt đơn hỏng”. App có hai triệu người dùng mỗi ngày. Nói rõ người gọi viết gì, sự kiện nằm ở đâu trước khi gửi, gửi khi nào, và làm sao để thư viện này không bao giờ làm hỏng app.`,
    'Nghĩ về ba tình huống. App bị đóng ngay sau khi ghi, khách mất mạng cả ngày, và server số liệu bị sập.', `
Một cách làm:

- **Người gọi viết đúng một dòng**, kiểu «track(.orderFailed(reason: .timeout))». Tên sự kiện là một «enum» có sẵn chứ không phải chuỗi tự gõ, để không ai viết sai tên hay lỡ tay gửi số điện thoại.
- **Ghi xuống đĩa trước.** Hàm trả về ngay, việc ghi chạy trên một luồng riêng. App bị đóng thì lần mở sau gửi tiếp. Mỗi sự kiện có mã riêng để server bỏ được bản trùng.
- **Gửi theo gói.** Đủ 50 sự kiện, đủ 60 giây, hoặc lúc app ra nền. Đi kèm khi sóng đang bật, và lùi lại khi khách bật tiết kiệm dữ liệu.
- **Hai mức ưu tiên.** Đặt đơn hỏng thì gửi ngay và gửi đủ. Cuộn, chạm thì lấy mẫu, và tỉ lệ lấy từ cấu hình của server.
- **Có trần.** Tệp chờ tối đa 5 MB, đầy thì bỏ sự kiện cũ và ít quan trọng trước, rồi ghi lại đã bỏ bao nhiêu.
- **Không làm hại app.** Lỗi trong thư viện chỉ được làm mất số liệu, không được làm đóng app. Server báo bận thì backoff, và có công tắc tắt hẳn từ xa.
- **Kiểm thử** bằng cách đóng app giữa lúc ghi, tắt mạng, và cho server trả «503», rồi đếm xem tới nơi bao nhiêu sự kiện, có cái nào trùng không.

Người chấm muốn nghe bạn nói về lúc app bị đóng, lúc mất mạng, và cách giữ cho số liệu không bao giờ quan trọng hơn việc của khách.`),
],
'chiu-hong': [
  ex('Bớt phần bắt buộc thì được thêm bao nhiêu', [EASY, 0], `
Đặt đơn đang bắt buộc phải có đủ sáu phần. Đoạn code nhân chúng lại và cho thấy mỗi tháng hỏng tới 756 phút. Hãy chọn ra ba phần mà thiếu chúng khách vẫn đặt được đơn, rồi tính lại.`,
    'Voucher và gợi ý thì dễ thấy. Còn phần thứ ba, hãy nghĩ xem khách có thể trả tiền theo cách nào khác.', `
Từ hơn 12 giờ hỏng mỗi tháng xuống còn chừng 69 phút, mà không mua thêm máy nào. Bỏ voucher và gợi ý thì ai cũng nghĩ ra. Phần đáng tiền là cổng thanh toán. Khi nó hỏng, app chuyển sang cho khách trả tiền lúc nhận hàng, và quán vẫn bán được.

Đây là quyết định về sản phẩm nhiều hơn là về kỹ thuật, nên phải hỏi trước, đừng đợi tới lúc sập mới bàn.`, swift({ now: '98.2%, mỗi tháng hỏng 756 phút' })`
let parts = [
    "server": 0.9999, "database": 0.9995,
    "đăng nhập": 0.999, "cổng thanh toán": 0.999,
    "voucher": 0.995, "gợi ý món": 0.99,
]
let optional: Set<String> = []

let must = parts.filter { !optional.contains($0.key) }
let all = must.values.sorted().reduce(1, *)
let minutes = Int(((1 - all) * 43_200).rounded())
print("\((all * 1000).rounded() / 10)%,",
      "mỗi tháng hỏng \(minutes) phút")`, swift({ run: '99.8%, mỗi tháng hỏng 69 phút' })`
let parts = [
    "server": 0.9999, "database": 0.9995,
    "đăng nhập": 0.999, "cổng thanh toán": 0.999,
    "voucher": 0.995, "gợi ý món": 0.99,
]
let optional: Set = [
    "voucher", "gợi ý món",
    "cổng thanh toán",     // hỏng thì trả khi nhận hàng
]

let must = parts.filter { !optional.contains($0.key) }
let all = must.values.sorted().reduce(1, *)
let minutes = Int(((1 - all) * 43_200).rounded())
print("\((all * 1000).rounded() / 10)%,",
      "mỗi tháng hỏng \(minutes) phút")`),
  ex('Mất toà nhà đông máy nhất vào giờ trưa', [MID, 1], `
Ba toà nhà đang có 4, 4 và 7 server. Giờ trưa có 2.200 request mỗi giây, và một server chỉ nên nhận tối đa 240 (chương 24). Đoạn code cộng hết lại rồi báo là đủ. Hãy sửa để nó thử cho mất từng toà nhà một.`,
    'Với mỗi toà nhà, lấy tổng số máy trừ đi số máy ở đó, rồi xem mỗi máy còn lại phải nhận bao nhiêu.', `
Có 15 máy, thừa cả năm máy so với mức cần, mà vẫn không chịu được khi mất toà đông nhất. Chia lại thành 5, 5, 5 thì cũng 15 máy đó mà mất toà nào cũng còn 10, mỗi máy nhận 220. Số máy dư chỉ có ích khi chúng được **chia đều**. Vì vậy đừng hỏi “có bao nhiêu máy”, mà hỏi “sau khi mất nơi đông nhất thì còn bao nhiêu”.`, swift({ now: 'mỗi máy 147, đủ' })`
let buildings = ["A": 4, "B": 4, "C": 7]
let load = 2200, limit = 240

let machines = buildings.values.reduce(0, +)
let each = Int((Double(load) / Double(machines)).rounded())
print("mỗi máy \(each),", each <= limit ? "đủ" : "quá tải")`, swift({ run: `mất A: mỗi máy 200, đủ
mất B: mỗi máy 200, đủ
mất C: mỗi máy 275, quá tải` })`
let buildings = ["A": 4, "B": 4, "C": 7]
let load = 2200, limit = 240

let machines = buildings.values.reduce(0, +)
for (name, count) in buildings.sorted(by: <) {
    let left = Double(machines - count)
    let each = Int((Double(load) / left).rounded())
    print("mất \(name): mỗi máy \(each),",
          each <= limit ? "đủ" : "quá tải")
}`),
  ex('Bật lại từ đầu thì phần nào trước', [MID, 2], `
Cả hệ thống vừa tắt hẳn và phải bật lại. Phần nào cũng chỉ chạy được khi những phần nó cần đã chạy. Đoạn code bật theo thứ tự chữ cái nên hỏng ngay từ phần đầu. Hãy bật theo đúng thứ tự, và in ra những phần không bao giờ bật được.`,
    'Lặp lại một việc: tìm một phần chưa bật mà mọi phần nó cần đều đã bật. Hết phần như vậy thì dừng.', `
Đăng nhập cần kho khoá để lấy mật khẩu của database. Kho khoá lại đòi người mở phải đăng nhập. Ngày thường cả hai đang chạy nên không ai thấy gì lạ. Chỉ tới lúc tắt hết rồi bật lại từ đầu thì hai bên mới đứng chờ nhau mãi mãi.

Cách gỡ là cho kho khoá một lối mở riêng, chẳng hạn một chiếc chìa cất trong két do hai người giữ. Tìm ra vòng tròn này trên giấy thì mất mười phút. Tìm ra nó lúc 3 giờ sáng thì mất cả đêm.`, swift({ now: `bật database
đăng nhập hỏng, vì chưa có kho khoá` })`
let needs: [String: [String]] = [
    "database": [],
    "kho khoá": ["đăng nhập"],
    "đăng nhập": ["database", "kho khoá"],
    "xem menu": ["database"],
]
var on: Set<String> = []

for part in ["database", "đăng nhập", "kho khoá"] {
    let missing = needs[part]!.filter { !on.contains($0) }
    guard missing.isEmpty else {
        print("\(part) hỏng, vì chưa có", missing[0])
        break
    }
    on.insert(part)
    print("bật", part)
}`, swift({ run: `bật database
bật xem menu
chờ nhau mãi: kho khoá, đăng nhập` })`
let needs: [String: [String]] = [
    "database": [],
    "kho khoá": ["đăng nhập"],
    "đăng nhập": ["database", "kho khoá"],
    "xem menu": ["database"],
]
var on: Set<String> = []

func ready(_ on: Set<String>) -> String? {
    needs.keys.sorted().first { part in
        !on.contains(part) && on.isSuperset(of: needs[part]!)
    }
}

while let part = ready(on) {
    on.insert(part)
    print("bật", part)
}
let stuck = needs.keys.filter { !on.contains($0) }.sorted()
print("chờ nhau mãi:", stuck.joined(separator: ", "))`),
  ex('Đọc một bản báo cáo sự cố rồi đề nghị cách sửa', [HARD, 2], `
Đây là báo cáo của một app giao đồ ăn khác:

“12:02, một người đổi cấu hình để app hiện tấm quảng cáo mới, phát cho 100% khách. 12:04, app trên mọi iPhone tắt ngay khi mở, vì đường dẫn ảnh trong cấu hình bị trống. 12:10, muốn sửa cấu hình thì phải mở app quản trị, mà app quản trị cũng đọc cấu hình đó nên tắt theo. 12:40, có người sửa thẳng trong database. 13:30, vẫn còn nhiều khách không mở được app, vì cấu hình lỗi đã lưu trong máy và app tắt trước khi kịp tải bản mới.”

Hãy chỉ ra những phần phụ thuộc ngầm, và đề nghị ít nhất bốn thay đổi để lần sau không như vậy nữa.`,
    'Đi từng mốc giờ một. Ở mốc nào cũng hỏi xem có gì đáng lẽ phải chặn được chuyện này lại.', `
Một cách làm:

- **12:02, phát cho mọi người trong một lần.** Cấu hình cũng là một bản phát hành. Phát cho 1% trước, đợi mười phút, nhìn số lần app bị đóng đột ngột rồi mới đi tiếp. Nơi nhận cấu hình nên kiểm tra luôn, đường dẫn ảnh trống thì không cho lưu.
- **12:04, một trường trống làm app tắt.** App phải coi cấu hình như dữ liệu lạ từ ngoài vào. Trường nào đọc không được thì bỏ qua, và dùng giá trị viết sẵn trong app.
- **12:10, công cụ sửa cũng tắt theo.** Đây là phụ thuộc ngầm thứ nhất. App quản trị không được đọc chung cấu hình với app của khách, và phải có một cách sửa không cần tới app nào.
- **13:30, cấu hình lỗi nằm lại trong máy.** Đây là phụ thuộc ngầm thứ hai, vì muốn sửa thì app phải mở được, mà app thì tắt vì chính cấu hình đó. Cách gỡ là đếm số lần app bị đóng ngay sau khi mở. Hai lần liên tiếp thì xoá cấu hình đã lưu và chạy bằng giá trị viết sẵn.
- **Tập thử.** Mỗi quý đưa một cấu hình hỏng vào bản thử nghiệm, xem app có mở được không.

Người chấm muốn nghe bạn tách hai chuyện, ngăn lỗi xảy ra và hồi lại khi nó đã xảy ra. Nhiều người chỉ nói tới việc kiểm tra kỹ hơn trước khi phát, trong khi khách khổ lâu nhất là vì app không tự thoát ra được.`),
],
'bao-mat': [
  ex('Khách số 7 huỷ được đơn của khách số 9', [EASY, 0], `
Câu lệnh huỷ đơn chỉ nhìn mã đơn, nên khách số 7 vừa huỷ mất bữa trưa của khách số 9. Sửa lại để ai cũng chỉ huỷ được đơn của mình.`,
    'Câu «UPDATE» cũng có «WHERE» như câu «SELECT». Số khách lấy từ token.', `
Thêm một điều kiện là xong. Không dòng nào bị sửa thì server trả «404», khỏi cần hỏi database thêm câu nào. Phép kiểm tra và phép sửa nằm trong **cùng một câu lệnh** nên không có khe hở nào ở giữa. Tách làm hai câu, xem trước rồi mới sửa, thì giữa hai câu có thể có chuyện khác chen vào (chương 34).`, pg({ now: '89 | đã huỷ' })`
CREATE TABLE orders
  (id int PRIMARY KEY, user_id int, state text);
INSERT INTO orders VALUES
  (88, 7, 'đang làm'), (89, 9, 'đang làm');

-- khách số 7 gửi lời huỷ đơn 89
UPDATE orders SET state = 'đã huỷ' WHERE id = 89;

SELECT id, state FROM orders WHERE id = 89;`, pg({ run: '89 | đang làm' })`
CREATE TABLE orders
  (id int PRIMARY KEY, user_id int, state text);
INSERT INTO orders VALUES
  (88, 7, 'đang làm'), (89, 9, 'đang làm');

-- khách số 7 gửi lời huỷ đơn 89
UPDATE orders SET state = 'đã huỷ'
WHERE id = 89 AND user_id = 7;

SELECT id, state FROM orders WHERE id = 89;`),
  ex('Khách tự phong mình làm quản trị', [MID, 0], `
Màn hình hồ sơ chỉ cho sửa tên. Server nhận gói dữ liệu rồi chép hết vào hồ sơ, nên có người gửi kèm thêm «role» và tự thành quản trị. Sửa để server chỉ nhận đúng những gì khách được phép đổi.`,
    'Khai báo một kiểu riêng cho lời xin sửa, trong đó chỉ có những trường cho phép.', `
Kiểu «Edit» không có trường «role» nên bộ đọc JSON bỏ qua nó. Mai này ai thêm trường mới vào «Profile», ví dụ như hạn mức nợ, thì trường đó cũng tự động không sửa được từ ngoài.

Làm ngược lại, tức là nhận hết rồi chặn riêng «role», thì hôm nay cũng đúng. Có điều chỉ cần một người quên bổ sung danh sách chặn là lỗi quay lại. Cho phép từng trường luôn chắc hơn cấm từng trường.`, swift({ now: 'An Bùi, quản trị' })`
struct Profile: Codable { var name: String, role: String }

var me = Profile(name: "An", role: "khách")
let body = Data("""
{"name": "An Bùi", "role": "quản trị"}
""".utf8)

me = try JSONDecoder().decode(Profile.self, from: body)
print("\(me.name), \(me.role)")`, swift({ run: 'An Bùi, khách' })`
struct Profile: Codable { var name: String, role: String }
struct Edit: Decodable { var name: String? }

var me = Profile(name: "An", role: "khách")
let body = Data("""
{"name": "An Bùi", "role": "quản trị"}
""".utf8)

let edit = try JSONDecoder().decode(Edit.self, from: body)
me.name = edit.name ?? me.name
print("\(me.name), \(me.role)")`),
  ex('Một máy nhận voucher cho cả chục tài khoản', [MID, 1], `
Voucher dành cho khách mới, mỗi tài khoản một lần. Có người tạo ba tài khoản trên cùng một máy và nhận đủ ba phần. DeviceCheck cho server đánh dấu từng máy, và trong code này «device» đóng vai chiếc máy mà Apple nhận ra giúp. Hãy sửa để mỗi máy cũng chỉ nhận được một lần, mà không từ chối oan chị Lan.`,
    'Nhớ thêm những máy đã được đánh dấu. «Set.insert» trả về «inserted» cho biết có phải lần đầu không.', `
Đếm theo máy thì tạo bao nhiêu tài khoản cũng vậy. Kẻ gian giờ phải có nhiều máy thật, nên mỗi phần voucher tốn công hơn hẳn. Mục đích là làm cho việc gian lận **không còn đáng công**, chứ không ai chặn được tuyệt đối.

Vẫn có lúc oan, như hai vợ chồng dùng chung một máy, hoặc khách mua lại máy cũ. Vì vậy lời từ chối nên kèm một lối để nhắn cho bộ phận chăm sóc.`, swift({ now: `mới1: nhận
mới2: nhận
mới3: nhận
Lan: nhận` })`
struct Claim { let account: String, device: String }

let claims = [
    Claim(account: "mới1", device: "máy A"),
    Claim(account: "mới2", device: "máy A"),
    Claim(account: "mới3", device: "máy A"),
    Claim(account: "Lan", device: "máy B"),
]
var accounts: Set<String> = []

for c in claims {
    let ok = accounts.insert(c.account).inserted
    print("\(c.account): \(ok ? "nhận" : "từ chối")")
}`, swift({ run: `mới1: nhận
mới2: từ chối
mới3: từ chối
Lan: nhận` })`
struct Claim { let account: String, device: String }

let claims = [
    Claim(account: "mới1", device: "máy A"),
    Claim(account: "mới2", device: "máy A"),
    Claim(account: "mới3", device: "máy A"),
    Claim(account: "Lan", device: "máy B"),
]
var accounts: Set<String> = [], marked: Set<String> = []

for c in claims {
    let ok = accounts.insert(c.account).inserted
        && marked.insert(c.device).inserted
    print("\(c.account): \(ok ? "nhận" : "từ chối")")
}`),
  ex('Thiết kế đường dẫn “xem shipper tới đâu rồi”', [HARD, 2], `
Khách đặt đồ ăn tặng bạn, và muốn gửi cho bạn một đường dẫn để cùng xem shipper đang ở đâu. Người nhận không có tài khoản và mở bằng trình duyệt. Hãy thiết kế tính năng này sao cho không làm lộ dữ liệu của khách, của shipper và của quán.`,
    'Đặt mình vào vai người lạ nhặt được đường dẫn này một tuần sau. Họ nên thấy gì?', `
Một cách làm:

- **Đường dẫn không chứa mã đơn.** Nó chứa một chuỗi ngẫu nhiên dài, và server giữ bảng nối chuỗi đó với đơn. Chuỗi này chỉ mở được đúng một trang, không gọi được API nào khác.
- **Chỉ hiện những gì cần.** Vị trí shipper, giờ tới dự kiến, tên quán. Không hiện địa chỉ khách, số điện thoại, giá tiền hay món đã đặt.
- **Bảo vệ cả shipper.** Trang chỉ hiện vị trí trong lúc shipper đang giao đơn này. Trước và sau đó thì không, và cũng không cho xem lại đường đi cũ.
- **Tự hết hạn.** Giao xong 15 phút thì đường dẫn chỉ còn hiện “Đơn đã giao”. Khách cũng có nút thu hồi trong app.
- **Chống dò.** Chuỗi đủ dài để không đoán được, giới hạn số lần mở từ một địa chỉ mạng, và báo cho máy tìm kiếm đừng ghi lại trang này.
- **Không tốn sức server.** Trang hỏi lại 5 giây một lần và dùng chung một bản cache cho mọi người xem, nên gửi cho cả nhóm chat trăm người cũng không sao.
- **Nhật ký của server** đừng ghi nguyên đường dẫn, vì ai đọc được nhật ký là mở được trang.

Người chấm muốn thấy bạn nghĩ tới người thứ ba là shipper, và nói được đường dẫn này chết lúc nào. Nhiều bài làm rất kỹ phần vẽ bản đồ mà quên hẳn hai chuyện đó.`),
],
});
