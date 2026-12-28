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
Chỉ đông hơn sức một phần năm mà mỗi giây còn 35 người được phục vụ kịp. Con số bên phải là cùng server đó, nhưng khi hàng đã có 200 người thì nó **từ chối người tới sau ngay lập tức**. Lúc nào cũng có 100 người xong việc, còn người bị từ chối thì biết liền chứ không phải đợi.

Cả chương này là các cách để nói “không” cho đúng người và đúng lúc.

~ Bưu cục mỗi giờ chỉ phục vụ được trăm người. Bảo vệ đứng ở cửa nói “hết số rồi, 3 giờ bác quay lại” thì trăm người bên trong vẫn xong việc. Cho tất cả vào thì ai cũng đợi tới lúc phải đi đón con, và khi gọi tới số của họ thì không còn ai đứng đó.`],
      v: ['cols', { title: 'Server làm được 100 việc mỗi giây', x: 'Số khách tới mỗi giây', at: 3, top: 110, modes: [
        { name: 'Cho tất cả vào hàng', list: [['50', 50], ['80', 80], ['100', 100], ['120', 35], ['150', 17], ['200', 11], ['300', 8]], note: (n, v) => +n <= 100 ? `Mỗi giây có ${n} khách tới và ai cũng được phục vụ kịp.` : `${n} khách tới thì chỉ còn ${v} người mỗi giây được phục vụ kịp. Server vẫn làm đủ 100 việc, phần lớn cho người đã đi.` },
        { name: 'Giữ hàng ngắn', list: [['50', 50], ['80', 80], ['100', 100], ['120', 100], ['150', 100], ['200', 100], ['300', 100]], note: (n, v) => +n <= 100 ? `Mỗi giây có ${n} khách tới và ai cũng được phục vụ kịp.` : `${n} khách tới, 100 người được phục vụ và ${n - 100} người bị từ chối ngay.` }] }] },
    { t: 'Mỗi người chỉ được gọi một số lần nhất định', s: 'Giới hạn từng người', g: 'c', src: ['stripe-rate', 'bl-fair', 'rfc-429', 'rfc-share', 'cf-count', 'dr-rate', 'chay'], new: { 'rate limit': 'Số lần tối đa một người được gọi trong một khoảng thời gian. Quá thì server trả mã 429.', 'token bucket': 'Cách đếm bằng một cái xô: gọi một lần thì lấy ra một lượt, và lượt mới được thêm vào đều đặn theo thời gian.' }, d: [`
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
    { t: 'Mười hai server phải đếm chung một con số', s: 'Đếm ở đâu', g: 'c', src: ['redis-rate', 'stripe-rate', 'cf-count', 'do-redis', 'tinh'], d: [`
Giả sử mỗi người được gọi 10 lần mỗi giây, và mỗi server tự đếm lấy. Load balancer chia lời gọi của một người ra cả 12 server, nên thật ra người đó gọi được ${calc('10 * 12', '120')} lần. Vì vậy con số phải nằm ở một nơi chung, thường là Redis. Việc đếm thì đặt ngay ở cổng vào (chương 32), để request thừa không chạm tới server nào bên trong.

Hai điều dễ làm sai:

- **Đọc rồi mới ghi.** Hai cổng cùng đọc thấy còn một lượt thì cùng cho qua, y hệt lỗi hai shipper nhận một đơn ở chương 34. Tăng số đếm và kiểm tra phải gói trong một lệnh duy nhất, như «INCR» của Redis.
- **Quên nghĩ tới lúc kho đếm bị mất.** Cho qua hết hay chặn hết là điều phải chọn trước. Tìm quán thì cho qua, vì thà chịu tải còn hơn để cả app không tìm được gì. Gửi tin nhắn xác nhận thì chặn, vì mỗi tin tốn tiền thật.

Đếm như vậy không đắt. Trên máy đo của khoá, Redis đếm được khoảng 130.000 lần mỗi giây, mỗi lần chừng 0,3 ms. Cả app lúc giờ trưa mới có 2.200 request mỗi giây.`],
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
- **Để server chỉnh được nhịp hỏi.** App hỏi trạng thái đơn mỗi 30 giây, và con số này nằm trong một file cấu hình ở server. Đổi thành 120 giây thì số lần hỏi giảm còn một phần ${calc('120 / 30', '4')}, không cần phát hành bản mới (chương 42).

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
);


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
create table job_run (job text, day date, server text);

insert into job_run values ('voucher', '2026-12-28', 'A')
returning server || ' phát voucher';

insert into job_run values ('voucher', '2026-12-28', 'B')
returning server || ' phát voucher';

insert into job_run values ('voucher', '2026-12-28', 'C')
returning server || ' phát voucher';`, pg({ run: 'A phát voucher' })`
create table job_run (
  job text, day date, server text,
  primary key (job, day)
);

insert into job_run values ('voucher', '2026-12-28', 'A')
on conflict do nothing
returning server || ' phát voucher';

insert into job_run values ('voucher', '2026-12-28', 'B')
on conflict do nothing
returning server || ' phát voucher';

insert into job_run values ('voucher', '2026-12-28', 'C')
on conflict do nothing
returning server || ' phát voucher';`),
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
});
