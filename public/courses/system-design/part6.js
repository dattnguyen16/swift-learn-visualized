part('Nhiều máy cùng làm một việc',
{
  id: 'hang-doi', name: 'Để việc chậm vào hàng đợi', sum: 'Khách không phải đợi email hay điểm thưởng. Chương này đưa việc chậm ra phía sau mà không làm mất, và xử lý lúc một việc bị làm hai lần.',
  goals: ['Tách được việc phải xong trước khi trả lời khách với việc để sau được', 'Viết được phần xử lý mà nhận trùng một việc cũng không gây hại', 'Đoán được app sẽ thấy gì khi hàng đợi bị dồn, và biết gỡ từ đâu'],
  mine: 'Tìm lời gọi API chậm nhất trong app của bạn rồi hỏi người làm server xem trong đó có những việc gì. Đánh dấu việc nào khách phải thấy kết quả ngay, việc nào để sau được, và tính lại xem khách còn phải đợi bao lâu.',
  steps: [
    { t: 'Khách phải đợi cả những việc họ không cần', s: 'Đợi việc thừa', g: 'v', src: ['az-level', 'slack-job', 'tinh'], d: [`
Khách bấm “Đặt đơn”. Server ghi đơn, báo cho quán, gửi hoá đơn qua email, cộng điểm thưởng, ghi số liệu thống kê, xong hết mới trả lời. Giả sử năm việc đó mất 5, 120, 600, 10 và 40 ms thì khách phải nhìn vòng quay ${calc('5 + 120 + 600 + 10 + 40', '775')} ms. Điều họ muốn biết chỉ là đơn đã được nhận hay chưa, mà việc đó xong ngay từ mili giây thứ 5.

Chậm chưa phải chuyện tệ nhất. Một việc trong chuỗi bị hỏng thì cả đơn hỏng theo. Mỗi phần chạy tốt 99,9% thời gian, nhưng cả năm phần phải cùng tốt thì đơn mới xong, nên chỉ còn ${calc('0.999 ** 5 * 100', '99,5')}%. Mỗi tháng có ${calc('(1 - 0.999 ** 5) * 30 * 24', '3,6')} giờ khách không đặt được đơn, nhiều khi chỉ vì dịch vụ gửi email đang bảo trì.

Vậy trước hết hãy chia việc ra làm hai loại:

- **Phải xong rồi mới trả lời**, là những việc mà thiếu nó thì câu “đặt thành công” thành ra nói sai. Ghi đơn và giữ lượt voucher thuộc loại này.
- **Để sau được**, là những việc mà chậm vài giây khách cũng không thấy khác. Email, điểm thưởng và thống kê thuộc loại này.

Báo cho quán thì chậm vài giây không sao, nhưng tuyệt đối không được quên. Cả chương này đi tìm cách để việc lại phía sau mà không làm rơi mất nó.

~ Ở bưu cục, bạn chỉ đứng ở quầy tới lúc cầm được biên nhận. Phân loại, đóng túi, chất lên xe là việc của phòng sau, không ai bắt bạn đợi cho tới khi thư lên đường.`],
      v: ['timeline', { title: 'Khách đợi bao lâu sau khi bấm “Đặt đơn”?', unit: 'ms', tick: 500, keys: { wait: 'Khách đang đợi', run: 'Khách đã thấy đơn', other: 'Việc phía sau', block: 'Lỗi' }, modes: [
        { name: 'Làm hết rồi trả lời', note: 'Khách đợi 775 ms, trong đó 600 ms là đợi gửi một email mà họ chưa định mở.', lanes: [{ n: 'Khách', segs: [[0, 775, 'đang đợi', 'wait'], [775, 600, 'thấy đơn', 'run']] }, { n: 'Server', segs: [[0, 125, '', 'other'], [125, 600, 'gửi email', 'other'], [725, 50, '', 'other']] }] },
        { name: 'Dịch vụ email bị treo', note: 'Server đợi email tới hết 2 giây rồi bỏ cuộc. Khách nhận lỗi, dù đơn đã được ghi từ mili giây thứ 5.', lanes: [{ n: 'Khách', segs: [[0, 2125, 'đang đợi', 'wait'], [2125, 300, 'lỗi', 'block']] }, { n: 'Server', segs: [[0, 125, '', 'other'], [125, 2000, 'đợi email', 'block']] }] },
        { name: 'Để việc sau cho worker', note: 'Khách thấy đơn sau 10 ms. Email có treo thì máy phía sau thử lại, khách không hề biết.', lanes: [{ n: 'Khách', segs: [[0, 10, '', 'wait'], [10, 1365, 'thấy đơn', 'run']] }, { n: 'Máy phía sau 1', segs: [[10, 120, '', 'other'], [130, 50, '', 'other']] }, { n: 'Máy phía sau 2', segs: [[10, 600, 'gửi email', 'other']] }] }] }] },
    { t: 'Hàng đợi giữ việc cho tới khi có máy báo xong', s: 'Hàng đợi', g: 'c', src: ['bl-queue', 'gc-pubsub', 'pg-select', 'az-level', 'do-pg', 'tinh'], new: { 'message queue': 'Hàng đợi việc: giữ những việc cần làm, giao cho máy đang rảnh, và chỉ xoá khi máy đó báo xong.', worker: 'Máy chạy phía sau, chỉ làm những việc lấy ra từ hàng đợi.', 'RabbitMQ, Amazon SQS': 'Hai hàng đợi hay gặp. Cái đầu tự cài lấy, cái sau thuê của AWS.' }, d: [`
Server không tự gửi email nữa. Nó ghi một dòng “gửi hoá đơn của đơn 88” vào **message queue**, tức là hàng đợi, rồi trả lời khách ngay. Một máy khác gọi là **worker** sẽ lấy việc ra làm.

Phần đáng chú ý nằm ở lúc lấy việc ra. Hàng đợi không xoá việc ngay mà chỉ giấu nó đi một lúc, chẳng hạn 30 giây. Worker làm xong thì báo lại một tiếng, lúc ấy việc mới bị xoá. Worker chết giữa chừng thì không có tiếng báo nào, và hết 30 giây việc lại hiện ra cho worker khác nhặt.

Hàng đợi còn san phẳng giờ cao điểm. Phút đông nhất có 83 đơn mỗi giây, trong khi cả giờ trưa trung bình là 28. Nếu worker chỉ đủ sức gửi 30 email mỗi giây thì phút đó dư ra ${calc('(83 - 30) * 60', '3.180')} email, chúng nằm đợi rồi được gửi dần. Không đơn nào bị từ chối.

Bạn chưa cần cài thêm gì cả, vì một bảng trong PostgreSQL cũng làm được hàng đợi. Chữ «SKIP LOCKED» có nghĩa là dòng nào đang có người giữ thì bỏ qua, nên hai worker không bao giờ cầm chung một việc:`, pg({ title: 'Hai worker cùng lấy việc', run: `A: BEGIN
A: 1 | gửi hoá đơn 88
B: BEGIN
B: 2 | gửi hoá đơn 89
A: DELETE 1
A: COMMIT` })`
CREATE TABLE jobs (
  id int GENERATED ALWAYS AS IDENTITY,
  what text
);
INSERT INTO jobs (what) VALUES
  ('gửi hoá đơn 88'), ('gửi hoá đơn 89');

-- máy A
BEGIN;
SELECT * FROM jobs ORDER BY id LIMIT 1
FOR UPDATE SKIP LOCKED;
-- máy B
BEGIN;
SELECT * FROM jobs ORDER BY id LIMIT 1
FOR UPDATE SKIP LOCKED;
-- máy A
DELETE FROM jobs WHERE id = 1;
COMMIT;`, `
Worker nào chết thì transaction của nó bị huỷ, và việc nó đang giữ lại hiện ra. Thêm một cột ghi giờ chạy là có luôn việc hẹn giờ, chẳng hạn “15 phút nữa mà đơn 88 chưa trả tiền thì huỷ”. Bài tập cuối chương sẽ làm cái này. Khi cần nhiều hơn thì có **RabbitMQ** để tự cài, hoặc **Amazon SQS** để thuê.`],
      v: sys('Gửi hoá đơn qua hàng đợi', 'app api queue work1 / . db . work2', 'app-api api-db api-queue queue-work1 queue-work2', {
        'Bình thường': [['Server ghi đơn, bỏ một việc vào hàng đợi rồi trả lời khách.', 'app>api ask đặt đơn; api>db data đơn 88; api>queue data hoá đơn 88', { dim: 'work2', name: { work1: 'Worker 1', work2: 'Worker 2' }, kv: [['Khách đã thấy đơn', 'rồi'], ['Việc trong hàng đợi', '1']] }], ['Worker 1 lấy việc ra. Hàng đợi giấu việc đi chứ chưa xoá.', 'queue>work1 data hoá đơn 88', { dim: 'work2', name: { work1: 'Worker 1', work2: 'Worker 2' }, kv: [['Khách đã thấy đơn', 'rồi'], ['Việc trong hàng đợi', '1, đang giấu', 1]] }], ['Gửi email xong, worker báo lại. Lúc này việc mới bị xoá.', 'work1>queue ans đã xong', { dim: 'work2', name: { work1: 'Worker 1', work2: 'Worker 2' }, kv: [['Khách đã thấy đơn', 'rồi'], ['Việc trong hàng đợi', '0']] }]],
        'Worker chết giữa chừng': [['Worker 1 lấy việc ra rồi mất điện.', 'queue>work1 data hoá đơn 88', { cut: ['queue-work1'], tag: { work1: ['mất điện', 'bad'] }, name: { work1: 'Worker 1', work2: 'Worker 2' }, kv: [['Việc trong hàng đợi', '1, đang giấu']] }], ['Hết 30 giây không ai báo xong. Việc hiện ra lại, worker 2 nhận làm.', 'queue>work2 data hoá đơn 88', { cut: ['queue-work1'], tag: { work1: ['mất điện', 'bad'] }, name: { work1: 'Worker 1', work2: 'Worker 2' }, kv: [['Việc trong hàng đợi', '1, đang giấu', 1]] }], ['Worker 2 báo xong. Khách vẫn nhận được hoá đơn, chỉ muộn hơn nửa phút.', 'work2>queue ans đã xong', { cut: ['queue-work1'], tag: { work1: ['mất điện', 'bad'] }, name: { work1: 'Worker 1', work2: 'Worker 2' }, kv: [['Việc trong hàng đợi', '0']] }]] }) },
    { t: 'Vì sao có lúc một việc bị làm hai lần', s: 'Làm hai lần', g: 'c', src: ['cam-ds', 'kafka', 'gc-pubsub', 'chay'], new: { 'at-least-once, at-most-once': 'Hai kiểu giao việc: giao ít nhất một lần, nên có thể trùng; và giao nhiều nhất một lần, nên có thể mất.', 'exactly-once': 'Giao đúng một lần. Hàng đợi nào quảng cáo vậy thì cũng chỉ bảo đảm bên trong phạm vi của nó.' }, d: [`
Worker cộng 5 điểm cho An, rồi mất điện đúng lúc sắp báo xong. Hết 30 giây, hàng đợi giao lại việc đó cho worker khác và An được cộng thêm 5 điểm nữa. Hàng đợi không làm gì sai. Nó không có cách nào biết worker đã làm xong hay chưa, giống hệt lời gọi đặt đơn bị mất phản hồi ở chương 1.

Đổi thứ tự thì lại hỏng kiểu khác. Báo xong trước rồi mới làm, mà mất điện ở giữa, thì việc mất luôn. Kiểu đầu gọi là **at-least-once**, không mất nhưng có thể trùng. Kiểu sau gọi là **at-most-once**, không trùng nhưng có thể mất. Hàng đợi thường chọn kiểu đầu, nên phần xử lý của bạn phải chịu được việc bị giao hai lần:

- Việc kiểu “đặt trạng thái thành đã giao” thì làm lại bao nhiêu lần cũng ra kết quả đó.
- Việc kiểu “cộng thêm” thì ghi số của việc vào một bảng đã làm, **trong cùng transaction** với phép cộng.
- Việc phải gọi ra ngoài, như trừ tiền, thì gửi kèm số của việc làm idempotency key (chương 7).`, swift({ title: 'Cùng một việc được giao hai lần', run: `không ghi nhớ: An được 10 điểm
có ghi nhớ: An được 5 điểm` })`
struct Job { let id: Int, customer: String, points: Int }

// dữ liệu này còn nguyên khi worker chết
struct Database {
    var points: [String: Int] = [:]
    var handled: Set<Int> = []
}

// hàng đợi chỉ xoá việc khi được báo là xong
struct JobQueue {
    private var jobs: [Job] = []
    var next: Job? { jobs.first }
    mutating func put(_ job: Job) { jobs.append(job) }
    mutating func finish(_ job: Job) {
        jobs.removeAll { $0.id == job.id }
    }
}

func run(remembering: Bool) -> Int {
    var db = Database(), queue = JobQueue()
    func handle(_ job: Job) {
        if remembering && !db.handled.insert(job.id).inserted {
            return              // việc này đã làm rồi
        }
        db.points[job.customer, default: 0] += job.points
    }
    queue.put(Job(id: 88, customer: "An", points: 5))

    handle(queue.next!)         // làm xong, chết trước khi báo
    while let job = queue.next {
        handle(job)             // worker khác nhận lại việc cũ
        queue.finish(job)
    }
    return db.points["An"]!
}

print("không ghi nhớ: An được \(run(remembering: false)) điểm")
print("có ghi nhớ: An được \(run(remembering: true)) điểm")`, `
! Có hàng đợi quảng cáo **exactly-once**, tức là giao đúng một lần. Lời đó chỉ đúng bên trong hàng đợi. Google Pub/Sub có tính năng này mà tài liệu vẫn dặn bạn tự nhớ mình làm tới đâu, vì email đã gửi đi thì không hàng đợi nào thu về được.`],
      v: seq('Worker chết ngay sau khi cộng điểm', 'queue=Hàng_đợi work=Worker db=Database', {
        'Làm rồi mới báo': [['0>1 data việc 88', 'Hàng đợi giao việc 88, cộng 5 điểm cho An.', [['Điểm của An', '100']]], ['1>2 data cộng 5', 'Worker cộng điểm.', [['Điểm của An', '105']]], ['1 bad mất điện', 'Worker tắt trước khi kịp báo xong.', [['Điểm của An', '105']]], ['0>1 data việc 88', 'Hàng đợi tưởng chưa ai làm nên giao lại.', [['Điểm của An', '105']]], ['1>2 bad cộng 5', 'An được cộng hai lần cho một đơn.', [['Điểm của An', '110', 1]]]],
        'Báo rồi mới làm': [['0>1 data việc 88', 'Hàng đợi giao việc 88.', [['Điểm của An', '100']]], ['1>0 ans đã xong', 'Worker báo xong trước, việc bị xoá khỏi hàng đợi.', [['Điểm của An', '100']]], ['1 bad mất điện', 'Worker tắt trước khi cộng điểm. Không còn ai nhớ tới việc này nữa.', [['Điểm của An', '100', 1]]]],
        'Có bảng đã làm': [['0>1 data việc 88', 'Hàng đợi giao việc 88.', [['Điểm của An', '100']]], ['1>2 data cộng 5, ghi 88', 'Cộng điểm và ghi “đã làm 88” trong cùng một transaction.', [['Điểm của An', '105']]], ['1 bad mất điện', 'Worker tắt trước khi kịp báo xong.', [['Điểm của An', '105']]], ['0>1 data việc 88', 'Hàng đợi giao lại.', [['Điểm của An', '105']]], ['2>1 ans đã làm 88 rồi', 'Database cho biết việc 88 đã làm, worker chỉ còn báo xong. Điểm vẫn đúng.', [['Điểm của An', '105']]]] }) },
    { t: 'Đơn đã ghi mà tin không tới hàng đợi', s: 'Ghi hai nơi', g: 'v', src: ['az-outbox', 'debezium', 'chay'], new: { 'transactional outbox': 'Ghi tin cần gửi vào một bảng cùng database, cùng transaction với dữ liệu, rồi có tiến trình riêng chuyển tin đi.', 'change data capture, Debezium': 'Đọc nhật ký thay đổi của database để phát ra thành tin cho nơi khác. Debezium là công cụ hay dùng cho việc này.' }, d: [`
Mỗi tuần có vài đơn khách đặt thành công mà quán không hề nhận được, và lần nào cũng rơi vào lúc đưa bản mới lên server. Lý do nằm ở hai dòng code đứng cạnh nhau, một dòng ghi đơn vào database, một dòng gửi tin vào hàng đợi. Server bị tắt đúng ở giữa thì đơn có mà tin không có.

Đảo hai dòng cũng không cứu được. Gửi tin trước mà sau đó database từ chối thì quán nấu một đơn không tồn tại. Database và hàng đợi là hai hệ thống riêng, nên không transaction nào bọc được cả hai.

Cách gỡ là đừng ghi vào hai nơi nữa. Tin được ghi vào **một bảng nằm cùng database**, trong cùng transaction với đơn. Có đơn thì chắc chắn có tin, còn huỷ thì huỷ cả đôi:`, pg({ title: 'Đơn và tin đi cùng nhau', run: `có đơn | 88
có tin | báo quán đơn 88` })`
CREATE TABLE orders (id int PRIMARY KEY, dish text);
CREATE TABLE outbox (
  id int GENERATED ALWAYS AS IDENTITY,
  message text
);

BEGIN;
INSERT INTO orders VALUES (88, 'phở bò');
INSERT INTO outbox (message) VALUES ('báo quán đơn 88');
COMMIT;

BEGIN;
INSERT INTO orders VALUES (89, 'bún chả');
INSERT INTO outbox (message) VALUES ('báo quán đơn 89');
ROLLBACK;   -- như khi server chết giữa chừng

SELECT 'có đơn', id FROM orders;
SELECT 'có tin', message FROM outbox;`, `
Một tiến trình riêng đọc bảng này, chuyển từng tin sang hàng đợi rồi đánh dấu đã gửi. Cách làm này tên là **transactional outbox**. Bạn đã dựng đúng hình này trong app ở chương 16, khi ghi việc cần gửi vào chung database với đơn hàng, chỉ khác là giờ nó nằm ở server.

Tiến trình chuyển tin cũng có thể chết sau khi gửi mà chưa kịp đánh dấu, nên có tin vẫn tới hai lần. Bước trước đã lo xong chuyện đó.

Nếu không muốn thêm bảng thì có thể đọc thẳng nhật ký mà database dùng để chép sang bản sao (chương 25), rồi phát mỗi thay đổi ra thành một tin. Cách đó gọi là **change data capture**, và **Debezium** là công cụ hay dùng.`],
      v: strips('Server bị tắt giữa hai lần ghi', 'Bảng_đơn Bảng_tin Hàng_đợi', {
        'Ghi vào hai nơi': [['Server vừa ghi đơn 88 vào database. Việc tiếp theo là gửi tin vào hàng đợi.', ['86 87 +88', '', '86 87'], [['Khách thấy', 'đặt thành công']]], ['Server bị tắt để đưa bản mới lên. Dòng gửi tin không bao giờ được chạy.', ['86 87 88', '', '86 87 -88'], [['Khách thấy', 'đặt thành công'], ['Quán thấy', 'không có gì', 1]]]],
        'Ghi chung transaction': [['Đơn 88 và tin của nó được ghi cùng lúc, vào cùng một database.', ['86 87 +88', '+88', '86 87'], [['Khách thấy', 'đặt thành công']]], ['Server bị tắt. Đơn và tin đều còn nguyên trong database.', ['86 87 88', '88', '86 87'], [['Khách thấy', 'đặt thành công']]], ['Bật lại, tiến trình chuyển tin đọc bảng tin và gửi nốt.', ['86 87 88', '=88', '86 87 +88'], [['Khách thấy', 'đặt thành công'], ['Quán thấy', 'đơn 88']]]] }) },
    { t: 'Việc mất vài phút thì app theo dõi thế nào', s: 'Việc kéo dài', g: 'm', src: ['az-async', 'ap-timeout', 'ap-pushserver', 'chay'], d: [`
Một công ty đặt cơm trưa cho nhân viên và muốn tải hoá đơn cả năm. Gom 4.000 đơn thành một tệp mất chừng hai phút. Trong khi đó «URLSession» chỉ chờ 60 giây mà không nhận thêm dữ liệu là báo hết giờ, và khách chỉ cần khoá màn hình là kết nối coi như xong. Kéo dài thời gian chờ không giải quyết được gì.

Server nên nhận việc rồi trả lời ngay bằng «202 Accepted», nghĩa là “đã nhận, chưa làm xong”, kèm theo địa chỉ để hỏi thăm. Phần làm thì đưa vào hàng đợi. Bạn thử với server nhỏ của khoá:`, http({ title: 'Nhận việc trước, lấy kết quả sau', run: `HTTP/1.1 202 Accepted
Content-Type: application/json
Location: /exports/1
Retry-After: 3
Content-Length: 31

{"id": 1, "state": "dang-lam"}
{"id": 1, "state": "dang-lam", "done": 2000, "total": 4000}
{"id": 1, "state": "xong", "url": "/files/hoa-don-1.pdf"}` })`
curl -i -X POST localhost:8080/exports -d '{"year": 2026}'

curl localhost:8080/exports/1

curl localhost:8080/exports/1`, `
Phần còn lại là việc của app:

- **Cất mã của việc xuống máy** ngay khi nhận «202», để tắt app mở lại vẫn theo dõi tiếp được.
- **Hỏi lại đúng nhịp server dặn.** Ở đây «Retry-After» là 3 giây, và chỉ hỏi khi màn hình đó đang mở.
- **Khách rời đi thì thôi hỏi.** Khi tệp xong, server gửi một thông báo (chương 21).
- **Bấm hai lần chỉ ra một việc.** Gửi kèm idempotency key thì server trả lại đúng việc đang làm dở.

Màn hình cũng dễ chịu hơn. Khách thấy “đã gom 2.000 trên 4.000 đơn” và được làm việc khác, thay vì ngồi canh một vòng quay.`],
      v: seq('Tải hoá đơn cả năm', 'app=App api=Server work=Worker', {
        'Đợi luôn': [['0>1 ask tải hoá đơn', 'App gửi yêu cầu rồi ngồi đợi trên cùng kết nối đó.', [['Đã trôi qua', '0 giây']]], ['1 amber gom 4.000 đơn', 'Server làm mải miết, không gửi byte nào về.', [['Đã trôi qua', '59 giây']]], ['0 bad hết giờ chờ', 'Quá 60 giây không có dữ liệu, app báo lỗi. Khách bấm lại, và server phải làm thêm một lần nữa từ đầu.', [['Đã trôi qua', '60 giây', 1]]]],
        'Nhận trước, hỏi sau': [['0>1 ask tải hoá đơn', 'App gửi yêu cầu kèm idempotency key.', [['Đã trôi qua', '0 giây']]], ['1>0 ans 202, việc số 1', 'Server trả lời ngay và bỏ việc vào hàng đợi. App cất số 1 xuống máy.', [['Đã trôi qua', '0,1 giây']]], ['1>2 data gom hoá đơn', 'Worker nhận việc.', [['Đã trôi qua', '0,2 giây']]], ['0>1 ask việc 1 tới đâu?', 'Khách còn đứng ở màn hình đó nên app hỏi thăm. Server trả lời “2.000 trên 4.000”.', [['Đã trôi qua', '60 giây']]], ['1>0 ans thông báo: đã xong', 'Khách đã qua màn hình khác. Tệp xong thì có thông báo, bấm vào là mở được.', [['Đã trôi qua', '120 giây']]]] }) },
    { t: 'Hàng đợi giao một lần, luồng sự kiện cho nhiều bên đọc', s: 'Hàng đợi hay luồng', g: 'c', src: ['kafka', 'slack-job', 'tinh'], new: { 'event stream': 'Luồng sự kiện: cuốn sổ chỉ ghi thêm vào cuối, tin nằm lại vài ngày, mỗi bên đọc tự nhớ mình đọc tới đâu.' }, d: [`
“Đơn 88 đã giao” là tin mà nhiều phần của hệ thống cùng cần: điểm thưởng, thống kê, gợi ý món cho lần sau. Với hàng đợi thì mỗi tin chỉ về tay một worker rồi bị xoá, nên phải gửi ba bản vào ba hàng đợi.

**Event stream**, tức là luồng sự kiện, làm khác. Tin được ghi nối vào cuối một cuốn sổ và nằm lại đó vài ngày. Mỗi bên đọc tự nhớ mình đã đọc tới dòng nào, nên bên chậm không cản bên nhanh. Bên mới thêm vào tháng sau vẫn đọc lại được từ đầu. Kafka là phần mềm quen thuộc nhất cho kiểu này.

${grid('So sánh về|Hàng đợi việc|Luồng sự kiện', [
  ['**Tin đã xử lý**', 'Bị xoá', 'Nằm lại tới khi hết hạn'],
  ['**Ai nhận**', 'Một worker', 'Mọi bên đã đăng ký'],
  ['**Làm lại từ đầu**', 'Không được', 'Lùi vị trí đọc là được'],
  ['**Hợp với**', 'Gửi email, đổi cỡ ảnh, việc hẹn giờ', 'Báo một chuyện vừa xảy ra cho nhiều nơi, đếm liên tục']], 'So sánh hàng đợi việc và luồng sự kiện')}

Luồng lớn được chia thành nhiều phần cho nhiều máy cùng đọc, và **thứ tự chỉ được giữ trong từng phần**. Vì vậy hãy chia theo mã đơn, để mọi tin của một đơn nằm chung một phần. Không thì có lúc “đã giao” được đọc trước cả “đang giao”.

Luồng còn hợp để đếm ngay khi tin tới. Muốn có 10 quán bán chạy nhất trong một giờ vừa qua, bạn giữ một bảng đếm cho mỗi 5 phút, rồi cứ 5 phút lại cộng ${calc('60 / 5', '12')} bảng mới nhất. Con số trễ vài phút, đổi lại không phải quét bảng đơn hàng.`],
      v: strips('Ba tin về đơn hàng, ba bên cần đọc', 'Tin Điểm_thưởng Thống_kê Gợi_ý', {
        'Một hàng đợi chung': [['Ba tin nằm trong một hàng đợi, và ba bên cùng lấy ra.', ['86 87 88', '', '', ''], [['Tin còn lại', '3']]], ['Mỗi tin chỉ về tay một bên rồi bị xoá. Bên nào cũng thiếu hai tin.', ['-86 -87 -88', '86', '87', '88'], [['Tin còn lại', '0', 1]]]],
        'Luồng sự kiện': [['Tin nằm yên trong sổ. Điểm thưởng đã đọc hết, thống kê mới đọc một tin.', ['86 87 88', '86 87 +88', '+86', ''], [['Tin còn lại', '3']]], ['Thống kê chậm hơn nhưng không cản ai, nó đọc tiếp từ dòng mình đang dở.', ['86 87 88', '86 87 88', '86 +87 +88', ''], [['Tin còn lại', '3']]], ['Tháng sau mới có phần gợi ý. Nó đọc lại từ đầu sổ.', ['86 87 88', '86 87 88', '86 87 88', '+86 +87 +88'], [['Tin còn lại', '3']]]] }) },
    { t: 'Khi việc vào nhanh hơn việc ra', s: 'Hàng đợi bị dồn', g: 'm', src: ['bl-queue', 'slack-job', 'az-level', 'do-pg', 'tinh'], new: { 'dead letter queue': 'Hàng đợi riêng cho những việc thử nhiều lần vẫn hỏng, để người vào xem.' }, d: [`
Một bản cập nhật hỏng làm worker ngừng một giờ, còn việc thì vẫn vào đều. Khi chạy lại, worker vừa phải làm việc mới vừa phải trả nợ cũ. Muốn hết nợ trong một giờ nữa thì cần sức gấp đôi bình thường. Chỉ khoẻ hơn bình thường 10% thì mất ${calc('60 / (1.1 - 1) / 60', '10')} giờ, và suốt thời gian đó mọi hoá đơn đều đến muộn.

Con số cần theo dõi là **việc cũ nhất đã đợi bao lâu**, vì đó chính là độ trễ mà khách đang chịu. Đếm số việc trong hàng thì không nói lên điều gì, 10.000 việc có khi chỉ là nửa phút. Lúc bị dồn, bạn có bốn cách:

- **Bỏ việc đã hết hạn.** “Shipper tới rồi” mà trễ 40 phút thì đừng gửi nữa. Mỗi việc nên ghi sẵn giờ hết hạn.
- **Tách hàng đợi theo độ gấp.** Báo quán có đơn mới không thể xếp sau hai triệu tin khuyến mãi.
- **Đưa việc hỏng mãi ra riêng.** Sau vài lần thử thì chuyển nó sang **dead letter queue**, không thì nó cứ quay vòng và chiếm phần của việc khác.
- **Thêm worker có chừng mực.** Database phía sau vẫn chỉ có chừng đó sức (chương 23).

Slack từng gặp đủ cả. Mỗi ngày họ chạy 1,4 tỉ việc. Có lần database chậm lại, việc dồn lên tới đầy bộ nhớ của Redis, là nơi họ để hàng đợi. Lấy việc ra cũng cần thêm một ít bộ nhớ, nên họ kẹt cứng, thêm vào không được mà lấy ra cũng không xong.

~ Cái tên dead letter lấy thẳng từ bưu điện. Thư sai địa chỉ mà cũng không trả lại được cho ai thì nằm ở phòng thư chết, đợi người mở ra xem.

@ Hàng đợi bị dồn thì app không nhận được lỗi nào. Khách chỉ thấy mọi chuyện đến muộn, như đơn cứ nằm ở “đang báo quán”, hoá đơn mãi không về. Màn hình nên nói thật là đang xử lý, kèm giờ đặt, và đừng hứa một con số mà server không giữ được.

# Việc nào xong trong vài chục mili giây và khách cần kết quả thì cứ làm luôn trong lời gọi. Còn khi cần để việc lại phía sau mà chỉ có vài trăm việc mỗi giây thì một bảng trong PostgreSQL là đủ. Trên máy đo thử, tám worker lấy ra được khoảng 20.000 việc mỗi giây.`],
      v: ['sum', { title: 'Worker ngừng một lúc, bao lâu thì hết nợ?', in: [['Worker ngừng', [10, 30, 60, 180], 2, x => x < 60 ? `${x} phút` : `${x / 60} giờ`], ['Sức worker so với việc vào', [1.1, 1.25, 1.5, 2, 4], 3, x => `gấp ${vn(x)} lần`]],
        out: (t, k) => { const m = t / (k - 1), h = x => x < 60 ? `${vn(Math.round(x))} phút` : `${vn(round3(x / 60))} giờ`; return [['Việc tồn lúc chạy lại', vn(28 * 60 * t), C.amber], ['Việc đầu hàng đã đợi', h(t), t > 30 ? C.coral : C.sage], ['Hết nợ sau', h(m), m > 60 ? C.coral : C.sage]]; },
        say: (t, k) => { const m = t / (k - 1); return `Giờ trưa có 28 việc mỗi giây. ${m > t ? `Trả nợ lâu hơn cả lúc hỏng, vì worker chỉ dư ra một ít sức.` : m === t ? 'Sức gấp đôi thì hỏng bao lâu là mất thêm bấy lâu để trả nợ.' : 'Dư nhiều sức nên trả nợ nhanh hơn lúc hỏng. Nhớ xem database phía sau có chịu nổi không.'}`; } }] }],
  quiz: [
    { q: 'Lời gọi đặt đơn mất 3 giây trong buổi chiều dịch vụ gửi email chạy chậm. Database và báo quán vẫn nhanh như thường. Bạn sửa ở đâu?', a: ['Đưa việc gửi email ra sau, bằng hàng đợi', 'Tăng số server để gửi được nhiều email hơn', 'Tăng thời gian chờ trong app lên 10 giây'], c: 0, g: 0, at: 1, w: 'Khách không cần đợi email mới biết đơn đã được nhận. Thêm server thì mỗi khách vẫn đợi đủ 3 giây, còn tăng thời gian chờ chỉ làm lỗi hiện ra muộn hơn. Đưa email ra sau thì dịch vụ đó có chết hẳn, đơn vẫn đặt được.' },
    { q: 'Vài khách được cộng điểm hai lần cho một đơn. Nhật ký cho thấy worker bị khởi động lại đúng vào những lúc đó. Sửa thế nào?', a: ['Báo xong trước, rồi mới cộng điểm cho khách', 'Ghi số của việc cùng transaction với phép cộng', 'Giấu việc đang làm lâu hơn, từ 30 giây lên 1 giờ'], c: 1, g: 1, at: 3, w: 'Hàng đợi giao lại vì không nghe tiếng báo xong, nên phần xử lý phải tự nhận ra việc cũ. Báo trước thì đổi lỗi trùng thành lỗi mất điểm. Giấu lâu hơn thì một giờ sau việc vẫn hiện ra lại, và trong lúc đó nếu worker chết thật thì khách phải đợi cả giờ.' },
    { q: 'Mỗi lần đưa bản mới lên là có vài đơn khách thấy “thành công” mà quán không nhận được. Code đang ghi đơn rồi gửi tin vào hàng đợi. Nên đổi gì?', a: ['Gửi tin vào hàng đợi trước rồi mới ghi đơn', 'Gửi tin hai lần liền nhau cho chắc', 'Ghi tin vào một bảng, chung transaction với đơn'], c: 2, g: 0, at: 4, w: 'Server bị tắt ở giữa hai lần ghi thì lần sau không bao giờ chạy, dù bạn viết gửi mấy lần. Đảo thứ tự thì có lúc quán nấu một đơn không tồn tại. Ghi chung một transaction là cách duy nhất ở đây để đơn và tin cùng có hoặc cùng không.' },
    { q: 'Sếp mở bảng theo dõi, thấy hàng đợi có 200.000 việc và đòi thêm ngay 50 worker. Bạn sẽ hỏi hay kiểm tra gì trước khi làm?', g: 2, at: 7, own: 'Trước hết tôi xem việc cũ nhất đã đợi bao lâu, vì 200.000 việc có thể chỉ là nửa phút hàng tồn, cũng có thể là hai giờ. Tiếp theo tôi xem việc vào có đang nhanh hơn việc ra không, và vì sao: worker hỏng, hay một dịch vụ phía sau chậm. Nếu nghẽn ở database thì thêm 50 worker chỉ làm nó chậm hơn. Trong lúc chờ, tôi bỏ những việc đã hết hạn và cho việc gấp như báo quán đi hàng riêng.' },
    { q: 'Khách tắt máy lúc 11 giờ, hai giờ sau mới bật và nhận được “Shipper đang ở dưới nhà”. Hàng đợi ở server chạy đúng giờ. Phải đặt thêm gì cho thông báo này?', old: 'push', at: 3, a: ['Hạn dùng ngắn, quá giờ thì APNs tự bỏ', 'Độ ưu tiên cao, để tin tới máy nhanh hơn', 'Mã gộp riêng, để các tin nằm tách nhau ra'], c: 0, w: 'Tin đã rời server đúng giờ, nhưng máy tắt nên Apple giữ lại chờ. Hạn dùng nói cho APNs biết sau lúc nào thì tin hết giá trị. Cùng một ý với giờ hết hạn của việc trong hàng đợi, chỉ khác nơi giữ tin.' }]
}
,
{
  id: 'tach-khoi', name: 'Khi nào nên tách thành nhiều khối', sum: 'Tách server ra thành nhiều server nhỏ giúp nhiều nhóm làm việc cùng lúc, nhưng cái giá không nhỏ. Chương này chọn lúc để tách, cách tách dần, và làm y như vậy trong app.',
  goals: ['Quyết định được lúc nào nên giữ một server, lúc nào nên tách, dựa trên lý do cụ thể', 'Vẽ được cách chuyển dần một phần sang server mới mà app không phải cập nhật', 'Chia được app thành các khối nối với nhau qua lời khai'],
  mine: 'Vẽ các khối trong app của bạn ra giấy và nối mũi tên từ khối này sang khối nó đang dùng. Khoanh tròn những cặp có mũi tên đi cả hai chiều, và những khối mà sửa một dòng là phải dịch lại gần hết app. Đó là chỗ đáng tách trước.',
  steps: [
    { t: 'Mười nhóm cùng sửa vào một khối code', s: 'Đông người một khối', g: 'v', src: ['az-micro', 'distsys', 'tinh'], d: [`
Lúc đầu cả phía server là một chương trình do ba người viết, sửa gì cũng nhanh. Ba năm sau có mười nhóm cùng sửa vào đó, mỗi tuần phát hành một lần. Giả sử mỗi nhóm có 5% khả năng gây ra lỗi khiến cả bản phải dừng, thì ${calc('(1 - 0.95 ** 10) * 100', '40')}% số tuần không ai phát hành được gì, kể cả chín nhóm chẳng làm sai điều gì.

Phiền phức còn tới theo hai đường khác:

- **Hỏng lây.** Phần làm báo cáo dùng hết bộ nhớ, cả chương trình tắt theo, và khách không đặt được đơn.
- **Không lớn riêng được.** Chỉ phần xử lý ảnh cần thêm máy, nhưng muốn thêm thì phải nhân cả chương trình lên.

Cả ba chuyện này không phải do máy yếu, vì ở chương 23 một máy vẫn thừa sức. Đây là chuyện của con người. Quá đông người chạm vào cùng một khối thì ai cũng phải đợi nhau, và đó mới là lý do chính để tách.

~ Bưu cục nhỏ thì một người vừa bán tem vừa phân loại thư. Đông khách lên thì mở thêm phòng, mỗi phòng lo một việc. Có điều từ hôm đó, tờ giấy nào cũng phải đi qua một cánh cửa, và có ngày cánh cửa bị kẹt.`],
      v: ['sum', { title: 'Bao nhiêu bản phát hành phải dừng lại?', in: [['Cùng sửa một khối', [1, 3, 6, 10, 20], 3, x => `${x} nhóm`], ['Một nhóm làm hỏng', [1, 2, 5, 10], 2, x => `${x}% số bản`]],
        out: (n, q) => { const p = 1 - (1 - q / 100) ** n; return [['Bản phải dừng', `${vn(Math.round(p * 100))}%`, p > .3 ? C.coral : p > .1 ? C.amber : C.sage], ['Tuần bị kẹt mỗi năm', `${vn(Math.round(p * 52))} tuần`, p > .3 ? C.coral : C.sage], ['Nhóm phải đợi oan', n > 1 ? `${n - 1} nhóm` : 'không có', C.sky]]; },
        say: (n, q) => { const p = 1 - (1 - q / 100) ** n; return n === 1 ? 'Chỉ một nhóm thì ai làm người đó chịu. Chưa có lý do gì để tách.' : p > .3 ? 'Cứ ba tuần thì ít nhất một tuần cả công ty phải dừng. Lúc này tách ra mới đáng công.' : 'Vẫn chịu được. Kiểm thử kỹ hơn rẻ hơn nhiều so với tách server.'; } }] },
    { t: 'Chia khối ngay bên trong một chương trình', s: 'Khối trong một server', g: 'c', src: ['distsys', 'az-micro'], new: { monolith: 'Cả phía server là một chương trình, đưa lên chạy cùng một lúc.', 'modular monolith': 'Vẫn là một chương trình, nhưng bên trong chia thành khối có ranh giới, khối nào giữ dữ liệu của khối nấy.' }, d: [`
Cả phía server nằm trong một chương trình thì gọi là **monolith**. Tên này hay bị nhắc như một điều xấu. Thật ra phần lớn chuyện khó chịu ở bước trước đến từ việc bên trong nó không có ranh giới nào, chứ không phải vì nó là một khối.

Cho nên trước khi tách server, hãy chia khối **ngay bên trong**: đơn hàng, quán, voucher, giao hàng. Mỗi khối có vài hàm cho khối khác gọi vào, còn lại thì giấu đi. Quan trọng nhất là mỗi khối có bảng của mình, và không khối nào đọc thẳng bảng của khối khác. Cách viết này gọi là **modular monolith**.

Có một kỹ sư chuyên đi tìm lỗi trong các hệ thống nhiều máy khuyên rằng ban đầu mọi khối chỉ nên là thư viện nằm trong một chương trình. Ranh giới đã rõ thì sau này nhấc nó ra thành server riêng rất nhẹ nhàng. Ranh giới chưa rõ mà đã tách thì bạn chỉ đổi một mớ rối trong code lấy một mớ rối đi qua mạng, và mớ sau khó gỡ hơn nhiều.

! Hai khối dùng chung một bảng thì coi như chưa tách. Nhóm voucher đổi tên một cột, phần đơn hàng hỏng, mà trình biên dịch không hề báo trước.`],
      v: ['sorter', { title: 'Khối nào giữ dữ liệu của khối nấy', ask: 'Làm vậy có giữ được ranh giới giữa các khối không?', yes: 'Giữ được', no: 'Vượt ranh giới', items: [
        { txt: 'Khối đơn hàng gọi hàm «vouchers.hold("TRUA30")» của khối voucher.', yes: 1, why: 'Đó là cửa mà khối voucher mở ra. Bên trong nó đổi bảng thế nào cũng không ảnh hưởng tới đơn hàng.' },
        { txt: 'Khối đơn hàng viết «SELECT * FROM vouchers» để xem còn lượt không.', yes: 0, why: 'Khối voucher đổi tên một cột là câu này hỏng, mà không ai biết cho tới lúc chạy.' },
        { txt: 'Khối giao hàng ghi mã đơn 88 vào bảng của mình để nhớ đang giao đơn nào.', yes: 1, why: 'Chỉ giữ mã số thôi. Cần thêm gì về đơn 88 thì hỏi khối đơn hàng.' },
        { txt: 'Khối báo cáo nối bảng đơn, bảng khách và bảng quán trong một câu SQL.', yes: 0, why: 'Ba khối khác không dám đổi bảng của mình nữa. Báo cáo nên đọc từ bản chép riêng, như chương 28.' },
        { txt: 'Khối quán đổi cách lưu giờ mở cửa, và không khối nào khác phải sửa theo.', yes: 1, why: 'Đây chính là dấu hiệu cho thấy ranh giới đang làm tốt việc của nó.' }] }] },
    { t: 'Tách ra rồi thì lời gọi hàm phải đi qua mạng', s: 'Cái giá của mạng', g: 'c', src: ['az-micro', 'bl-kho', 'do-ham', 'hi-numbers'], new: { microservices: 'Phía server chia thành nhiều chương trình nhỏ, mỗi chương trình có dữ liệu riêng và tự phát hành.', federation: 'Chia dữ liệu theo việc: bảng của phần nào thì nằm ở database của phần đó.' }, d: [`
Giờ ta đưa khối voucher ra thành một server riêng, có database riêng. Nhiều server nhỏ như vậy gọi là **microservices**. Nhóm voucher tự phát hành lúc nào cũng được, và phần của họ có sập thì đơn hàng vẫn chạy.

Đổi lại, mỗi lần hỏi voucher là một lần đi qua mạng. Trên máy đo thử, gọi một hàm mất 11 phần tỷ giây, còn hỏi cùng việc đó qua HTTP mất 0,08 ms. Hai chương trình nằm chung một máy mà đã lâu gấp hơn ${calc('80000 / 11', '7.000', { cut: 1 })} lần. Chậm hơn còn chịu được. Khó hơn là có thêm những chuyện trước đây không thể xảy ra:

${grid('Chuyện|Cùng một chương trình|Hai server', [
  ['**Giữ voucher và ghi đơn cùng lúc**', 'Một transaction', 'Hai database, phải làm từng bước rồi hoàn lại nếu hỏng (chương 35)'],
  ['**Bên kia im lặng**', 'Không có. Chết thì chết cả hai', 'Phải chọn đợi bao lâu, và không biết voucher đã giữ hay chưa'],
  ['**Ghép đơn với tên khách**', 'Một câu «join»', 'Hỏi thêm một server, hoặc giữ sẵn một bản'],
  ['**Tìm lý do một đơn bị chậm**', 'Đọc một cuốn nhật ký', 'Ghép nhật ký của nhiều server (chương 39)']], 'Bốn chuyện đổi khác khi tách một chương trình thành hai server')}

Mỗi server giữ dữ liệu của mình, nên tách server cũng là chia dữ liệu theo việc, gọi là **federation**. Nó khác sharding ở chương 27. Sharding cắt một bảng thành nhiều mảnh, còn federation để bảng nào về nhà nấy.

@ Phía server chia ra nhiều phần thì cũng hỏng từng phần. Có lúc phần gợi ý món chết mà đơn hàng vẫn chạy, nên màn hình phải biết vẽ khi thiếu một khối. Giấu phần gợi ý đi là đủ, đừng để cả trang thành trang lỗi.`],
      v: sys('Đặt đơn 88 có kèm voucher', 'app api1 db1 / . api2 db2', 'app-api1 api1-db1 api1-api2 api2-db2', {
        'Một chương trình': [['Khối đơn hàng gọi khối voucher như gọi một hàm. Cả hai dùng chung một database.', 'app>api1 ask đặt đơn 88; api1 amber giữ voucher', { dim: 'api2 db2', name: { api1: 'Server', api2: 'Chưa có', db1: 'Database', db2: 'Chưa có' }, kv: [['Hỏi voucher mất', 'gần như 0']] }], ['Ghi đơn và giữ voucher trong cùng một transaction. Hỏng thì huỷ cả hai.', 'api1>db1 data đơn 88, voucher', { dim: 'api2 db2', name: { api1: 'Server', api2: 'Chưa có', db1: 'Database', db2: 'Chưa có' }, kv: [['Hỏi voucher mất', 'gần như 0'], ['Số transaction', '1']] }]],
        'Hai server': [['Server đơn hàng phải hỏi server voucher qua mạng.', 'app>api1 ask đặt đơn 88; api1>api2 ask giữ TRUA30', { name: { api1: 'Đơn hàng', api2: 'Voucher', db1: 'Database đơn', db2: 'Database voucher' }, kv: [['Hỏi voucher mất', '1 ms']] }], ['Mỗi bên ghi vào database của mình. Không transaction nào bọc được cả hai.', 'api1>db1 data đơn 88; api2>db2 data trừ 1 lượt', { name: { api1: 'Đơn hàng', api2: 'Voucher', db1: 'Database đơn', db2: 'Database voucher' }, kv: [['Hỏi voucher mất', '1 ms'], ['Số transaction', '2', 1]] }]],
        'Voucher im lặng': [['Server voucher đã trừ lượt, nhưng câu trả lời bị rơi trên đường về.', 'api1>api2 ask giữ TRUA30; api2>db2 data trừ 1 lượt', { name: { api1: 'Đơn hàng', api2: 'Voucher', db1: 'Database đơn', db2: 'Database voucher' }, kv: [['Lượt đã trừ', 'rồi']] }], ['Hết giờ chờ. Server đơn hàng không biết voucher đã trừ hay chưa, y như app của bạn khi mất mạng ở chương 7.', 'api1 bad hết giờ chờ', { cut: ['api1-api2'], name: { api1: 'Đơn hàng', api2: 'Voucher', db1: 'Database đơn', db2: 'Database voucher' }, kv: [['Lượt đã trừ', 'rồi'], ['Đơn hàng biết', 'không rõ', 1]] }]] }) },
    { t: 'App chỉ nên biết một địa chỉ', s: 'Cổng vào', g: 'm', src: ['az-gateway', 'gh-primer', 'k8s-svc', 'az-micro'], new: { 'reverse proxy': 'Máy đứng trước server, nhận lời gọi thay rồi chuyển vào trong, nên bên ngoài không thấy phía sau có gì.', 'API gateway': 'Cổng vào chung đứng trước các server nhỏ, nhìn đường dẫn rồi chuyển lời gọi tới đúng nơi.', 'service discovery': 'Cách để các server tìm ra nhau, qua một cuốn sổ luôn ghi đúng những máy đang khoẻ.' }, d: [`
Phía server giờ có sáu chương trình. Nếu app gọi thẳng từng cái thì trong app nằm sẵn sáu địa chỉ, và mọi bản app đã phát hành đều dính chặt vào cách chia của ngày hôm nay. Tháng sau nhóm server gộp hai phần lại là bản cũ hỏng, mà bản đã nằm trong máy khách thì không gọi về được (chương 11).

**API gateway** là cổng vào đứng trước tất cả. App chỉ biết một địa chỉ, cổng nhìn đường dẫn rồi chuyển cho đúng server. Những việc mà nơi nào cũng cần thì làm luôn ở đây:

- kiểm tra access token (chương 10),
- giới hạn số lời gọi của mỗi người (chương 37),
- gắn cho mỗi lời gọi một mã để về sau lần theo được (chương 39),
- gom vài câu hỏi thành một, giống BFF ở chương 6.

Máy đứng trước, nhận lời gọi thay cho server phía sau, có tên chung là **reverse proxy**. Load balancer, CDN và API gateway đều thuộc loại này, chỉ khác nhau ở những việc làm thêm.

Cổng biết phải gửi đi đâu nhờ **service discovery**. Máy được thêm bớt liên tục nên địa chỉ không thể viết cứng. Thay vào đó có một cuốn sổ, máy nào bật lên thì được ghi tên, máy nào hỏng thì bị gạch đi. Kubernetes gộp cả nhóm máy lại dưới một cái tên, gọi tên đó là tới được một máy đang khoẻ.

! Đừng nhét luật kinh doanh vào cổng, kiểu “đơn trên 200.000 đồng thì không tính phí giao”. Mọi nhóm đều đi qua đây, nên thêm luật vào là bạn lại có một khối ai cũng phải sửa, và nó hỏng thì đứt hết.`],
      v: strips('Nhóm server gộp phần voucher vào phần đơn hàng', 'App_bản_4_biết Cổng_vào_biết Đang_chạy', {
        'App gọi thẳng': [['Trong app viết sẵn ba địa chỉ, mỗi phần một nơi.', ['đơn→A quán→B voucher→C', '', 'A B C'], [['Bản app 4', 'chạy tốt']]], ['Voucher chuyển vào A, máy C bị tắt. Địa chỉ trong app vẫn trỏ tới C.', ['đơn→A quán→B !voucher→C', '', 'A B -C'], [['Bản app 4', 'mất phần voucher', 1]]]],
        'Qua cổng vào': [['App chỉ biết địa chỉ của cổng. Cổng giữ bảng chỉ đường.', ['cổng', 'đơn→A quán→B voucher→C', 'A B C'], [['Bản app 4', 'chạy tốt']]], ['Voucher chuyển vào A. Nhóm server sửa một dòng ở cổng.', ['cổng', 'đơn→A quán→B +voucher→A', 'A B -C'], [['Bản app 4', 'vẫn chạy tốt']]]] }) },
    { t: 'Chuyển từng phần sang server mới mà app không hay', s: 'Chuyển dần', g: 'm', src: ['az-strangler', 'chay'], new: { 'strangler fig': 'Cách thay một hệ thống cũ từng phần một, với cổng vào đứng trước để chuyển dần lời gọi sang hệ mới.' }, d: [`
Viết lại cả phía server rồi một đêm chuyển hết sang là cách dễ thất bại nhất. Hàng tháng trời không ra được tính năng nào, rồi tới ngày chuyển thì mọi lỗi hiện ra cùng lúc.

Có cổng vào thì làm khác được. Ban đầu cổng gửi hết lời gọi về hệ cũ. Viết xong phần tìm quán ở server mới thì cổng chuyển riêng đường dẫn «/search» sang đó, còn lại vẫn như cũ. Chạy ổn thì làm tiếp phần khác, không ổn thì trả «/search» về chỗ cũ trong một phút:`, swift({ title: 'Cổng vào chia lời gọi cho hai hệ', run: `/search/pho → hệ cũ
/orders/88 → hệ cũ
sau khi chuyển phần tìm quán:
/search/pho → hệ mới
/orders/88 → hệ cũ` })`
struct Gateway {
    // phần nào đã chuyển thì ghi vào đây
    var moved: Set<String> = []

    func target(for path: String) -> String {
        let parts = path.split(separator: "/")
        let part = String(parts.first ?? "")
        return moved.contains(part) ? "hệ mới" : "hệ cũ"
    }
}

var gateway = Gateway()
let calls = ["/search/pho", "/orders/88"]

for path in calls { print(path, "→", gateway.target(for: path)) }
gateway.moved.insert("search")
print("sau khi chuyển phần tìm quán:")
for path in calls { print(path, "→", gateway.target(for: path)) }`, `
Hệ cũ cứ teo dần cho tới khi không còn ai gọi thì tắt. Cách này tên là **strangler fig**, theo loài đa mọc quấn quanh cây chủ rồi từ từ thay hẳn nó.

Nên chuyển trước những phần ít dính dáng tới phần khác và lỡ sai cũng không mất tiền, như tìm quán, vì nó chỉ đọc. Đặt đơn thì để cuối cùng. Trong lúc chuyển, có dữ liệu phải nằm ở cả hai nơi, và chương 43 sẽ nói cách giữ cho hai bên khớp nhau.

Suốt quá trình đó app không phải phát hành bản nào. Khách dùng bản của nửa năm trước cũng được chuyển sang hệ mới mà không biết.`],
      v: sys('Thay hệ cũ trong nửa năm', 'app gate api1 / . . api2', 'app-gate gate-api1 gate-api2', [
        ['Tháng 1. Cổng vào vừa dựng xong, mọi lời gọi vẫn về hệ cũ.', 'app>gate ask tìm quán, đặt đơn; gate>api1 ask tìm quán, đặt đơn', { dim: 'api2', name: { api1: 'Hệ cũ', api2: 'Hệ mới' }, kv: [['Đã chuyển', '0 phần'], ['Bản app phải phát hành', '0']] }],
        ['Tháng 2. Phần tìm quán chuyển sang hệ mới. Các phần khác chưa đụng tới.', 'app>gate ask tìm quán; gate>api2 ask tìm quán', { name: { api1: 'Hệ cũ', api2: 'Hệ mới' }, kv: [['Đã chuyển', '1 phần', 1], ['Bản app phải phát hành', '0']] }],
        ['Tìm quán ở hệ mới bị chậm. Đổi lại một dòng ở cổng, một phút sau mọi thứ như cũ.', 'app>gate ask tìm quán; gate>api1 ask tìm quán', { name: { api1: 'Hệ cũ', api2: 'Hệ mới' }, tag: { api2: ['đang sửa', 'amber'] }, kv: [['Đã chuyển', '0 phần', 1], ['Bản app phải phát hành', '0']] }],
        ['Tháng 6. Phần cuối cùng là đặt đơn cũng đã chuyển. Hệ cũ không còn ai gọi nên tắt.', 'app>gate ask tìm quán, đặt đơn; gate>api2 ask tìm quán, đặt đơn', { name: { api1: 'Hệ cũ', api2: 'Hệ mới' }, dim: 'api1', cut: ['gate-api1'], kv: [['Đã chuyển', 'tất cả', 1], ['Bản app phải phát hành', '0', 1]] }]]) },
    { t: 'Chia app thành khối để sửa một nơi khỏi dịch lại hết', s: 'Khối trong app', g: 'c', src: ['slack-duplo', 'and-mod', 'and-modpat', 'ap-packages', 'chay'], new: { 'dependency injection': 'Đưa sẵn những gì một khối cần vào cho nó, thay vì để nó tự đi tạo, nhờ vậy lúc kiểm thử thay được bằng bản giả.' }, d: [`
App lớn lên cũng gặp đúng chuyện của server. Ở Slack, gần hết code iOS từng nằm trong một khối. Sửa một dòng là phải đợi dịch lại rất lâu, còn sửa chỗ này thì hỏng chỗ kia. Họ chia app ra ba loại khối:

- **Tính năng** là một màn hình hay một nhóm màn hình, như Giỏ hàng hoặc Theo dõi đơn.
- **Dịch vụ** là phần không có giao diện, như gọi mạng, kho trong máy, đăng nhập.
- **Thư viện** là kiểu dữ liệu và hàm nhỏ, không dựa vào khối nào khác.

Quan trọng nhất là cách nối các khối. Giỏ hàng muốn mở màn hình Theo dõi, nhưng nếu gọi thẳng vào code của nó thì mỗi lần sửa bản đồ là phải dịch lại cả giỏ hàng. Vì vậy mỗi khối được tách làm hai nửa. Một nửa chỉ có **lời khai**, nửa kia là code làm việc, và khối khác chỉ được dựa vào lời khai:`, swift({ title: 'Giỏ hàng mở bản đồ mà không biết bản đồ nằm đâu', run: `đã đặt đơn 88, mở bản đồ
đã đặt đơn 1, bản giả` })`
// khối lời khai: chỉ có khuôn, không có code làm việc
protocol TrackingScreens {
    func open(order: Int) -> String
}

// khối Giỏ hàng: chỉ biết lời khai ở trên
struct Checkout {
    let tracking: any TrackingScreens
    func pay(order: Int) -> String {
        "đã đặt đơn \(order), \(tracking.open(order: order))"
    }
}

// khối Theo dõi: không biết có khối Giỏ hàng
struct MapTracking: TrackingScreens {
    func open(order: Int) -> String { "mở bản đồ" }
}

// app chính: nơi duy nhất biết cả hai, và lắp chúng lại
let real = Checkout(tracking: MapTracking())
print(real.pay(order: 88))

// lúc kiểm thử thì lắp một bản giả, không cần bản đồ
struct FakeTracking: TrackingScreens {
    func open(order: Int) -> String { "bản giả" }
}
let test = Checkout(tracking: FakeTracking())
print(test.pay(order: 1))`, `
Đưa sẵn «tracking» vào cho giỏ hàng như trên gọi là **dependency injection**. Trên iPhone, mỗi khối là một Swift package nằm ngay trong dự án, còn bên Android là một module.

Giữa hai màn hình chỉ nên truyền mã đơn, đừng truyền cả đối tượng đơn hàng. Màn hình mới tự đọc đơn từ kho trong máy, nên không bao giờ hiện một bản đã cũ (chương 12).

! Chia nhỏ quá cũng khổ. Mỗi khối kéo theo tệp cấu hình riêng, và mở một tính năng phải sửa năm nơi. App chỉ có vài màn hình thì chưa cần tách.`],
      v: strips('Sửa một dòng vẽ bản đồ, khối nào phải dịch lại?', 'Theo_dõi Lời_khai Giỏ_hàng Đơn_của_tôi', {
        'Gọi thẳng vào nhau': [['Giỏ hàng và Đơn của tôi đều dùng thẳng code của khối Theo dõi.', ['đã_dịch', '', 'đã_dịch', 'đã_dịch'], [['Phải dịch lại', '0 khối']]], ['Bạn sửa một dòng vẽ bản đồ. Hai khối kia dựa vào nó nên phải dịch lại theo.', ['=dịch_lại', '', '!dịch_lại', '!dịch_lại'], [['Phải dịch lại', '3 khối', 1]]]],
        'Qua lời khai': [['Giỏ hàng và Đơn của tôi chỉ biết lời khai «open(order:)».', ['đã_dịch', 'đã_dịch', 'đã_dịch', 'đã_dịch'], [['Phải dịch lại', '0 khối']]], ['Sửa bản đồ thì lời khai vẫn y nguyên, nên không ai khác phải làm gì.', ['=dịch_lại', 'đã_dịch', 'đã_dịch', 'đã_dịch'], [['Phải dịch lại', '1 khối', 1]]]] }) },
    { t: 'Có nên viết chung code cho iPhone và Android', s: 'Viết chung hay riêng', g: 'm', src: ['dbx-share', 'fb-lightspeed', 'cs2023'], new: { 'cross-platform, React Native, Flutter': 'Viết một lần chạy trên cả iPhone và Android. React Native và Flutter là hai bộ công cụ viết chung cả giao diện.', 'Kotlin Multiplatform': 'Cách viết chung phần tính toán bằng Kotlin cho hai app, còn giao diện vẫn viết riêng.' }, d: [`
Hai app làm cùng một việc, nên ý nghĩ viết một lần chạy cả hai nơi lúc nào cũng hấp dẫn. Từ năm 2013, Dropbox viết phần lõi bằng C++ để dùng chung. Tới năm 2019 họ bỏ hẳn và quay về Swift với Kotlin, vì tính ra còn đắt hơn viết hai lần. Họ phải tự làm lại những công cụ mà mỗi hệ điều hành có sẵn, tìm lỗi khó hơn, hai bên chạy nền khác hẳn nhau, và tuyển người rất khó.

Không phải vì thế mà viết chung luôn dở. Có nhiều mức để chọn:

${grid('Viết chung phần nào|Được gì|Mất gì', [
  ['**Đưa luật lên server**', 'Không app nào phải viết, sửa không cần phát hành', 'Cần có mạng mới chạy'],
  ['**Phần tính toán**, như Kotlin Multiplatform', 'Một chỗ sửa, giao diện vẫn đúng kiểu từng máy', 'Thêm một tầng ở giữa, tìm lỗi khó hơn'],
  ['**Cả giao diện**, như React Native, Flutter', 'Một đội làm được cả hai app', 'Tính năng mới của hệ điều hành tới chậm, màn hình phức tạp tốn công'],
  ['**Không chung gì**, chỉ chung bộ ví dụ kiểm thử', 'Dùng được hết sức của từng máy', 'Viết hai lần, dễ lệch nhau']], 'Bốn mức viết chung giữa hai app, cái được và cái mất')}

Dòng đầu tiên hay bị quên. Khi viết lại Messenger, Facebook giảm code của app từ 1,7 triệu dòng còn 360.000, và một phần là nhờ chuyển việc về server.

# Cả đội ngồi vừa một bàn họp thì chưa ai phải đợi ai, nên cũng chưa có gì để tách. Hãy giữ một server, một database, một dự án app, chia khối cho rõ bên trong, và đợi tới khi chính bạn thấy việc phát hành bị kẹt.`],
      v: ['decide', { title: 'Phần này nên viết ở đâu?', nodes: {
        start: { q: 'Phần này là giao diện khách nhìn thấy?', y: 'ui', n: 'off' },
        ui: { q: 'Nó có dùng nhiều đến camera, bản đồ, widget hay chuyển động?', y: 'native', n: 'share' },
        off: { q: 'Nó có phải chạy được khi mất mạng không?', y: 'hard', n: 'server' },
        hard: { q: 'Tính sai thì có mất tiền hay mất dữ liệu không?', y: 'core', n: 'twice' },
        native: { r: 'Viết riêng cho từng máy', d: 'Đây là phần hai hệ điều hành khác nhau nhiều nhất. Viết chung thì cuối cùng vẫn phải viết riêng từng nhánh.' },
        share: { r: 'Viết chung được', d: 'Màn hình đơn giản như form hay danh sách thì cross-platform làm tốt. Cân nhắc thêm xem đội của bạn quen công cụ nào.' },
        server: { r: 'Để ở server', d: 'Một nơi duy nhất, sửa là mọi bản app đổi theo ngay. Tính giá, luật khuyến mãi, xếp hạng quán đều nên ở đây.' },
        core: { r: 'Viết chung phần tính toán', d: 'Đồng bộ và gộp thay đổi là ví dụ. Hai bên mà viết lệch nhau thì dữ liệu hỏng, nên một bản được kiểm thử kỹ là đáng công.' },
        twice: { r: 'Viết hai lần, chung bộ ví dụ kiểm thử', d: 'Viết vài chục dòng hai lần vẫn rẻ hơn dựng một tầng dùng chung. Cùng một tệp ví dụ đầu vào và kết quả giữ cho hai bên khớp nhau.' } } }] }],
  quiz: [
    { q: 'Công ty mới mở, năm người viết server, app đã có 3.000 đơn mỗi ngày. Có người đề nghị chia ngay thành mười hai server nhỏ cho “dễ lớn”. Bạn chọn gì?', a: ['Tách ngay, vì sau này tách sẽ tốn công hơn', 'Một server, bên trong chia khối có bảng riêng', 'Hai server, một cho iPhone và một cho Android'], c: 1, g: 0, at: 2, w: 'Năm người chưa phải đợi nhau, và 3.000 đơn mỗi ngày thì một máy gánh nhẹ tênh. Tách ngay là trả giá của mạng mà chưa được lợi gì. Khối đã rõ ràng thì ngày cần tách, bạn nhấc riêng nó ra được.' },
    { q: 'App đang gọi thẳng sáu địa chỉ, mỗi server nhỏ một cái. Nhóm server muốn gộp hai cái làm một mà 30% khách vẫn dùng bản app cũ. Đáng ra nên có gì từ đầu?', a: ['Một cổng vào, app chỉ biết địa chỉ của cổng', 'Một tệp cấu hình ghi sẵn sáu địa chỉ trong app', 'Sáu tên miền ngắn gọn để sau này dễ đổi'], c: 0, g: 1, at: 4, w: 'Có cổng thì cách chia phía sau là chuyện riêng của nhóm server, đổi lúc nào cũng được. Địa chỉ nằm trong app, dù ở tệp cấu hình hay tên miền đẹp, vẫn là lời dặn đã phát hành và không gọi về được.' },
    { q: 'Sửa màu một nút trong màn hình Theo dõi mà cả app phải dịch lại sáu phút. Giỏ hàng, Đơn của tôi và Trang chủ đều dùng thẳng code của khối này. Nên làm gì trước?', a: ['Gộp cả bốn màn hình vào chung một khối', 'Chép code của Theo dõi vào từng khối đang cần', 'Tách lời khai ra, để khối khác dựa vào đó'], c: 2, g: 2, at: 6, w: 'Lời khai ít khi đổi, nên sửa bên trong Theo dõi không còn kéo ba khối kia theo. Gộp lại thì lần nào sửa cũng dịch hết. Chép ra thì hôm sau có bốn bản khác nhau phải sửa.' },
    { q: 'Nhóm bạn muốn đưa phần tìm quán ra một server mới, viết bằng ngôn ngữ khác. Hãy kể các bước, và nói app phải làm gì ở mỗi bước.', g: 1, at: 5, own: 'Bước một là đặt cổng vào ở trước, mọi lời gọi vẫn về hệ cũ. App chỉ cần gọi vào địa chỉ của cổng, và nếu tên miền không đổi thì app chẳng phải làm gì. Bước hai là viết phần tìm quán ở server mới, giữ nguyên đường dẫn và dạng dữ liệu trả về. Bước ba là cho cổng chuyển đường dẫn tìm quán sang, lúc đầu một ít người rồi tăng dần, thấy lỗi hoặc chậm thì trả về hệ cũ. Bước cuối là xoá phần tìm quán khỏi hệ cũ. Cả quá trình không cần phát hành bản app nào.' },
    { q: 'Khi viết lại ở server mới, trường «total» đổi từ số «45000» sang chữ «"45.000đ"» cho dễ đọc. Bản app của ba tháng trước sẽ ra sao?', old: 'doi-api', at: 2, a: ['Hiện đẹp hơn, vì đã có sẵn chữ để in ra', 'Đọc tới giá thì hỏng, màn hình đơn báo lỗi', 'Tự đổi chữ về số rồi hiện như thường lệ'], c: 1, w: 'Bản cũ chờ một con số nên «JSONDecoder» báo lỗi ngay. Đổi kiểu của một trường là thay đổi làm hỏng, dù đường dẫn vẫn y nguyên. Thay hệ thống phía sau thì cái phải giữ chính là dạng dữ liệu mà bản cũ đang đọc.' }]
}
,
{
  id: 'khop-nhau', name: 'Các bản sao có khớp nhau không', sum: 'Một đơn hàng nằm ở nhiều máy, nên có lúc hai người nhìn vào thấy hai chuyện khác nhau. Chương này chọn xem dữ liệu nào phải khớp ngay, dữ liệu nào khớp muộn cũng được, và mỗi cách chọn phải trả giá gì.',
  goals: ['Chọn được mức khớp cho từng dữ liệu trong app, và nói được giá của mức đó', 'Mô tả được app sẽ thấy gì khi hai trung tâm dữ liệu mất liên lạc, theo từng cách chọn', 'Tính được cần bao nhiêu máy và bao nhiêu phiếu để chịu được một hay hai máy hỏng'],
  mine: 'Liệt kê năm dữ liệu hiện trên các màn hình chính của app bạn. Với mỗi dữ liệu, ghi xem người dùng thấy bản cũ 10 giây thì có chuyện gì xảy ra không. Dữ liệu nào khiến bạn ngại trả lời thì hỏi backend xem nó đang được đọc từ đâu.',
  steps: [
    { t: 'Khách đã huỷ mà quán vẫn thấy đơn', s: 'Hai người thấy khác', g: 'v', src: ['mk-cap', 'cam-ds'], d: [`
An bấm huỷ đơn 88, thấy app báo “đã huỷ”, rồi gọi cho quán để nói một tiếng. Chị chủ quán nhìn vào máy tính bảng và bảo đơn vẫn đang nấu. Cả hai đều đọc đúng những gì màn hình của mình ghi, chỉ là họ đang xem hai bản khác nhau của cùng một đơn.

Đếm lại thì đơn 88 đang nằm ở khá nhiều nơi:

- database chính và các bản sao của nó (chương 25),
- cache của server (chương 26),
- kho trong máy của khách, của quán và của shipper (chương 12).

Sửa ở một nơi thì những nơi kia không đổi theo ngay được. Bình thường chẳng ai để ý, vì hai người dùng app hiếm khi ngồi so màn hình với nhau. Họ vừa gọi điện cho nhau thì chỗ lệch lộ ra.

Chương 25 đã lo cho người vừa bấm thấy việc mình làm. Lần này ta lo tới **người khác** sẽ thấy gì, thấy lúc nào, và khi các máy không liên lạc được với nhau thì phải nghe theo máy nào.

~ Bạn báo đổi địa chỉ nhận thư ở bưu cục quận Một, rồi ghé ngay bưu cục quận Bảy để hỏi. Người ta mở sổ ra và đọc cho bạn địa chỉ cũ, vì tờ báo đổi còn đang nằm trên xe thư.`],
      v: strips('An huỷ đơn 88 lúc 12 giờ', 'Database_chính Bản_sao Cache Máy_quán', [
        ['Trước khi huỷ, cả bốn nơi đều ghi là đang nấu.', ['đang_nấu', 'đang_nấu', 'đang_nấu', 'đang_nấu'], [['An thấy', 'đang nấu'], ['Quán thấy', 'đang nấu']]],
        ['An bấm huỷ. Database chính đổi ngay, và An được báo là xong.', ['+đã_huỷ', 'đang_nấu', 'đang_nấu', 'đang_nấu'], [['An thấy', 'đã huỷ'], ['Quán thấy', 'đang nấu', 1]]],
        ['Nửa giây sau, bản sao đã chép xong. Cache thì vẫn giữ bản cũ thêm một lúc.', ['đã_huỷ', '+đã_huỷ', 'đang_nấu', 'đang_nấu'], [['An thấy', 'đã huỷ'], ['Quán thấy', 'đang nấu', 1]]],
        ['Đúng lúc này An gọi điện. Máy quán đang hiện bản lấy về từ mười giây trước.', ['đã_huỷ', 'đã_huỷ', 'đang_nấu', '!đang_nấu'], [['An thấy', 'đã huỷ'], ['Quán thấy', 'đang nấu', 1]]],
        ['Cache hết hạn, máy quán hỏi lại, và bốn nơi lại giống nhau.', ['đã_huỷ', 'đã_huỷ', '+đã_huỷ', '+đã_huỷ'], [['An thấy', 'đã huỷ'], ['Quán thấy', 'đã huỷ', 1]]]]) },
    { t: 'Bốn mức khớp, từ chặt tới lỏng', s: 'Bốn mức khớp', g: 'c', src: ['cam-ds', 'mk-cap', 'distsys'], new: { 'strong consistency, linearizability': 'Mức khớp chặt nhất: ghi xong rồi thì từ lúc đó ai đọc cũng thấy, như thể chỉ có một bản duy nhất.', 'causal consistency': 'Ai đã thấy một việc thì chắc chắn thấy cả những việc dẫn tới nó, chẳng hạn thấy câu trả lời thì phải thấy câu hỏi.', 'eventual consistency': 'Mức lỏng nhất: khi không còn ai sửa nữa thì rồi các bản sẽ giống nhau, nhưng không nói trước là bao lâu.' }, d: [`
Khớp hay không khớp không phải chuyện có hoặc không, mà có nhiều mức. Mức càng chặt thì người dùng càng ít gặp chuyện lạ, và các máy càng phải đợi nhau nhiều hơn. Bạn sẽ gặp bốn mức này:

${grid('Mức|Bảo đảm điều gì|Hợp với', [
  ['**Strong consistency**', 'Ghi xong là ai đọc cũng thấy, như thể chỉ có một bản', 'Lượt voucher cuối cùng, shipper nào được nhận đơn'],
  ['**Causal consistency**', 'Thấy câu trả lời thì đã thấy câu hỏi', 'Tin nhắn giữa khách và shipper'],
  ['**Read your writes**', 'Mình vừa sửa thì chính mình thấy (chương 25)', 'Đơn của tôi, hồ sơ của tôi'],
  ['**Eventual consistency**', 'Rồi sẽ giống nhau, không nói bao lâu', 'Số sao của quán, vị trí shipper']], 'Bốn mức khớp giữa các bản sao, từ chặt tới lỏng')}

Mức chặt nhất còn có một tên chính xác hơn là **linearizability**. Muốn biết hệ thống có đạt mức đó không thì thử như sau. Một người ghi xong, rồi mới có người khác bắt đầu đọc. Nếu người đọc thấy bản cũ, dù chỉ một lần, là không đạt. Cuộc gọi của An ở bước trước chính là một phép thử như vậy.

**Eventual consistency** nghe thì yếu, nhưng phần lớn màn hình trong app chỉ cần tới đó. Miễn là bạn biết thường nó trễ bao lâu, và đã nghĩ trước màn hình sẽ làm gì trong lúc trễ.

! Đừng lẫn với chữ C trong ACID ở chương 23. Chữ C ấy nói về luật của dữ liệu trong một database, như số dư không được âm. Còn ở đây ta hỏi nhiều bản sao có giống nhau hay không.`],
      v: seq('Cùng một đơn, nhìn từ máy của An và máy của quán', 'app=App_An db1=Máy_chính db2=Bản_sao app2=App_quán', {
        'Strong': [['0>1 ask huỷ đơn 88', 'An bấm huỷ.', [['An phải đợi', 'thêm một lượt']]], ['1>2 data đã huỷ', 'Máy chính chưa vội báo cho An, mà chép sang bản sao trước.', [['An phải đợi', 'thêm một lượt']]], ['2>1 ans chép rồi', 'Bản sao xác nhận đã chép.', [['An phải đợi', 'thêm một lượt']]], ['1>0 ans đã huỷ', 'Bây giờ An mới được báo.', [['An phải đợi', 'thêm một lượt', 1]]], ['2>3 ans đã huỷ', 'Quán hỏi máy nào cũng thấy đơn đã huỷ.', [['Quán thấy', 'đã huỷ', 1]]]],
        'Causal': [['1>2 data “ok, anh quay lại”', 'Shipper trả lời tin nhắn của An. Câu trả lời tới bản sao trước câu hỏi.', [['Bản sao có', '1 tin']]], ['2 amber giữ lại', 'Bản sao biết tin này trả lời cho một tin mà nó chưa có, nên chưa cho ai xem.', [['Bản sao có', '1 tin']]], ['1>2 data “em huỷ đơn rồi”', 'Câu hỏi của An tới sau.', [['Bản sao có', '2 tin']]], ['2>3 ans đủ hai tin', 'Quán thấy cả hai, câu của An nằm trước.', [['Thứ tự', 'đúng', 1]]]],
        'Read your writes': [['0>1 ask huỷ đơn 88', 'An bấm huỷ.', [['An thấy', 'chưa có gì']]], ['1>0 ans đã huỷ', 'An được báo ngay.', [['An thấy', 'đã huỷ']]], ['0>1 ask đơn của tôi', 'An mở lại danh sách, và được đọc từ máy chính vì vừa sửa.', [['An thấy', 'đã huỷ', 1]]], ['2>3 bad đang nấu', 'Quán vẫn có thể thấy bản cũ. Mức này chỉ lo cho người vừa sửa.', [['An thấy', 'đã huỷ'], ['Quán thấy', 'đang nấu', 1]]]],
        'Eventual': [['0>1 ask huỷ đơn 88', 'An bấm huỷ.', [['An phải đợi', 'không thêm gì']]], ['1>0 ans đã huỷ', 'Máy chính báo ngay, chưa chép cho ai.', [['An phải đợi', 'không thêm gì', 1]]], ['2>3 bad đang nấu', 'Quán hỏi trúng bản sao chưa kịp chép.', [['Quán thấy', 'đang nấu', 1]]], ['1>2 data đã huỷ', 'Một lúc sau bản sao mới nhận được.', [['Quán thấy', 'đang nấu']]], ['2>3 ans đã huỷ', 'Lần làm mới sau thì quán thấy đúng.', [['Quán thấy', 'đã huỷ', 1]]]] }) },
    { t: 'Hai trung tâm dữ liệu mất liên lạc thì phải chọn', s: 'Khi mạng đứt', g: 'c', src: ['mk-cap', 'sre-critical', 'tinh'], new: { CAP: 'Định lý nói rằng khi các máy mất liên lạc với nhau, hệ thống chỉ giữ được một trong hai: luôn khớp, hoặc luôn trả lời.' }, d: [`
App mở rộng sang Singapore, nên giờ có hai trung tâm dữ liệu, nơi nào cũng giữ một bản đầy đủ. Một hôm đường cáp nối hai nơi bị đứt. Máy ở cả hai bên vẫn sống, khách vẫn gọi tới, chỉ là hai bên không hỏi nhau được nữa. Đúng lúc đó có một voucher còn đúng một lượt, và hai khách ở hai nước cùng bấm dùng.

Server ở Singapore chỉ có hai cách trả lời, mà cách nào cũng mất một điều:

- **Giữ cho khớp.** Nó báo “chưa làm được, bạn thử lại sau”, vì không hỏi được Hà Nội xem còn lượt hay không. Voucher không bị dùng quá, nhưng khách Singapore bị từ chối.
- **Giữ cho chạy.** Nó cứ nhận, dựa vào bản đang có trong tay. Khách nào cũng vui, tới khi cáp nối lại mới biết voucher đã bị dùng hai lần.

Nội dung của định lý **CAP** chỉ có vậy. Ba chữ cái là khớp (C), luôn trả lời (A) và chịu được đứt mạng (P).

! Câu “chọn hai trong ba” làm nhiều người hiểu sai. Cáp đứt hay không thì bạn đâu có quyền chọn, nên thật ra chỉ còn chọn một trong hai, và chỉ trong lúc đang đứt. Cũng không ai phải chọn cho cả hệ thống. Lượt voucher có thể giữ cho khớp, trong khi danh sách quán thì cứ giữ cho chạy.

CAP cũng không nói gì về lúc cáp vẫn tốt, mà lúc đó bạn vẫn phải trả giá. Muốn chắc hai nơi giống nhau thì lần ghi nào cũng đợi một lượt sang Singapore rồi quay về, ít nhất ${calc('2200 * 2 / 200000 * 1000', '22')} ms.

@ Phía server giữ cho khớp thì app nhận mã 503, và phải có sẵn câu “chưa làm được, thử lại sau” để hiện. Phía server giữ cho chạy thì app nhận 200 rồi vài phút sau kết quả có thể bị đổi lại, nên màn hình cần có cách báo tin đó cho khách.`],
      v: sys('Cáp giữa hai nước bị đứt, voucher còn một lượt', 'user1 db1 / user2 db2', 'user1-db1 user2-db2 db1-db2', {
        'Giữ cho khớp': [['Hai khách cùng bấm dùng voucher. Singapore không hỏi được Hà Nội.', 'user1>db1 ask dùng voucher; user2>db2 ask dùng voucher', { cut: ['db1-db2'], name: { user1: 'Khách Hà Nội', user2: 'Khách Singapore', db1: 'Hà Nội', db2: 'Singapore' }, kv: [['Lượt còn lại', '1']] }], ['Hà Nội giữ bản chính nên trừ được. Singapore không chắc nên từ chối.', 'db1>user1 ans được; db2>user2 bad thử lại sau', { cut: ['db1-db2'], name: { user1: 'Khách Hà Nội', user2: 'Khách Singapore', db1: 'Hà Nội', db2: 'Singapore' }, kv: [['Đã dùng', '1 lượt'], ['Khách bị từ chối', '1 người', 1]] }], ['Cáp nối lại. Singapore biết voucher đã hết, và không có gì phải sửa.', 'db1>db2 data hết lượt', { name: { user1: 'Khách Hà Nội', user2: 'Khách Singapore', db1: 'Hà Nội', db2: 'Singapore' }, kv: [['Đã dùng', '1 lượt', 1], ['Khách bị từ chối', '1 người']] }]],
        'Giữ cho chạy': [['Vẫn hai khách ấy, vẫn chưa liên lạc được với nhau.', 'user1>db1 ask dùng voucher; user2>db2 ask dùng voucher', { cut: ['db1-db2'], name: { user1: 'Khách Hà Nội', user2: 'Khách Singapore', db1: 'Hà Nội', db2: 'Singapore' }, kv: [['Hà Nội ghi', 'còn 1'], ['Singapore ghi', 'còn 1']] }], ['Hai nơi đều nhận, vì bản nào cũng ghi là còn một lượt.', 'db1>user1 ans được; db2>user2 ans được', { cut: ['db1-db2'], name: { user1: 'Khách Hà Nội', user2: 'Khách Singapore', db1: 'Hà Nội', db2: 'Singapore' }, kv: [['Hà Nội ghi', 'còn 0'], ['Singapore ghi', 'còn 0'], ['Khách bị từ chối', '0 người', 1]] }], ['Cáp nối lại. Gộp hai bên mới thấy một lượt đã bị dùng hai lần.', 'db2>db1 bad đã dùng 1 lượt', { name: { user1: 'Khách Hà Nội', user2: 'Khách Singapore', db1: 'Hà Nội', db2: 'Singapore' }, kv: [['Đã dùng', '2 lượt', 1], ['Khách bị từ chối', '0 người']] }]] }) },
    { t: 'Hỏi quá nửa số máy thì luôn gặp bản mới', s: 'Hỏi quá nửa', g: 'c', src: ['cass-dynamo', 'cam-ds', 'tinh', 'chay'], new: { quorum: 'Số máy tối thiểu phải trả lời thì một lần ghi hoặc đọc mới được coi là xong, thường là quá nửa.' }, d: [`
Nếu lần ghi nào cũng đợi đủ mọi bản sao thì chỉ một máy hỏng là không ghi được gì nữa. Còn nếu chỉ đợi một máy, lượt đọc sau có thể hỏi trúng máy chưa kịp chép. Ở giữa có một cách tránh được cả hai.

Giả sử có ba bản sao. Lúc ghi thì đợi hai máy xác nhận, lúc đọc thì hỏi hai máy rồi lấy bản mới hơn. Hai cộng hai là bốn, nhiều hơn ba, nên nhóm vừa ghi và nhóm đang hỏi thế nào cũng **có chung ít nhất một máy**, và máy đó cầm bản mới. Số máy phải trả lời như vậy gọi là **quorum**. Đoạn code dưới đây thử hết mọi cách chọn máy:`, swift({ title: 'Có cách hỏi nào gặp toàn máy cũ không?', run: `ghi 1, hỏi 1: 6 trên 9 cách đọc phải bản cũ
ghi 2, hỏi 1: 3 trên 9 cách đọc phải bản cũ
ghi 2, hỏi 2: 0 trên 9 cách đọc phải bản cũ
ghi 3, hỏi 1: 0 trên 3 cách đọc phải bản cũ` })`
// mọi cách chọn k máy trong n máy
func choices(_ k: Int, of n: Int) -> [Set<Int>] {
    (0..<(1 << n))
        .map { bits in
            Set((0..<n).filter { bits >> $0 & 1 == 1 })
        }
        .filter { $0.count == k }
}

func missed(write: Int, read: Int, copies: Int) -> String {
    var bad = 0, all = 0
    for wrote in choices(write, of: copies) {
        for asked in choices(read, of: copies) {
            all += 1
            // không máy nào vừa được ghi lại vừa được hỏi
            if wrote.isDisjoint(with: asked) { bad += 1 }
        }
    }
    return "\(bad) trên \(all) cách đọc phải bản cũ"
}

print("ghi 1, hỏi 1:", missed(write: 1, read: 1, copies: 3))
print("ghi 2, hỏi 1:", missed(write: 2, read: 1, copies: 3))
print("ghi 2, hỏi 2:", missed(write: 2, read: 2, copies: 3))
print("ghi 3, hỏi 1:", missed(write: 3, read: 1, copies: 3))`, `
Dòng thứ ba hay được dùng nhất, vì khi một máy hỏng thì ghi hay đọc vẫn đủ hai máy. Nếu mỗi máy hỏng 1% thời gian, và hỏng độc lập với nhau, thì hai trong ba máy cùng hỏng chỉ khoảng ${calc('(3 * 0.01 ** 2 * 0.99 + 0.01 ** 3) * 100', '0,03')}% thời gian.

Cassandra ở chương 27 cho bạn chọn số máy theo từng câu lệnh. Đọc số sao của quán thì hỏi một máy cho nhanh, còn đọc số lượt voucher thì hỏi quá nửa.

! Hỏi quá nửa chỉ bảo đảm bạn có gặp bản mới, chưa bảo đảm hai người cùng ghi thì ai trước ai sau. Muốn chắc điều đó thì phải có một máy đứng ra xếp thứ tự, và bước sau nói cách chọn máy ấy.`],
      v: ['sum', { title: 'Chọn số máy phải trả lời', in: [['Số bản sao', [3, 5, 7], 0, x => `${x} máy`], ['Ghi thì đợi', [1, 2, 3, 4], 1, x => `${x} máy`], ['Đọc thì hỏi', [1, 2, 3, 4], 1, x => `${x} máy`]],
        out: (n, w, r) => { w = Math.min(w, n); r = Math.min(r, n); return [['Gặp phải bản cũ', w + r > n ? 'không' : 'có thể', w + r > n ? C.sage : C.coral], ['Vẫn ghi được', n > w ? `khi hỏng ${n - w}` : 'phải đủ máy', n > w ? C.sky : C.amber], ['Vẫn đọc được', n > r ? `khi hỏng ${n - r}` : 'phải đủ máy', n > r ? C.sky : C.amber]]; },
        say: (n, w, r) => { w = Math.min(w, n); r = Math.min(r, n); const half = Math.floor(n / 2) + 1; return w + r <= n ? `${w} cộng ${r} chưa lớn hơn ${n}, nên có thể hỏi trúng toàn máy chưa kịp chép.` : w === half && r === half ? `Cả ghi lẫn đọc đều quá nửa. Hỏng ${n - half} máy thì hệ thống vẫn làm việc như thường.` : w > r ? `Đọc nhanh vì hỏi ít máy, nhưng hỏng ${n - w + 1} máy là không ghi được nữa.` : `Ghi nhanh vì đợi ít máy, nhưng hỏng ${n - r + 1} máy là không đọc được nữa.`; } }] },
    { t: 'Các máy bỏ phiếu để chỉ có một máy làm chủ', s: 'Bầu máy chủ', g: 'c', src: ['raft', 'etcd-faq', 'sre-critical', 'k8s-comp', 'gc-spanner'], new: { consensus: 'Cách để nhiều máy cùng đồng ý về một điều, dù vài máy đang hỏng hoặc mất liên lạc.', 'Raft, etcd, ZooKeeper': 'Raft là một cách bỏ phiếu giữa các máy. etcd và ZooKeeper là hai kho nhỏ làm sẵn việc đó cho hệ thống khác dùng.', Spanner: 'Database của Google giữ cho dữ liệu khớp chặt ngay cả khi nằm ở nhiều châu lục.' }, d: [`
Ở chương 25, máy chính đứt mạng vài giây là có thể sinh ra hai máy cùng nhận đơn. Chuyện đó xảy ra vì bản sao tự quyết định một mình. Muốn tránh thì mọi máy phải **bỏ phiếu**, theo mấy luật rất đơn giản:

- Máy chủ phải liên tục báo cho cả nhóm biết mình còn sống. Máy nào quá lâu không nghe thấy máy chủ, khoảng 150 tới 300 ms, thì đứng ra xin phiếu.
- Mỗi kỳ bầu, mỗi máy chỉ được bỏ một phiếu.
- Ai được **quá nửa tổng số máy**, tính cả máy đang hỏng, thì làm chủ. Không thể có hai nhóm cùng quá nửa, nên mỗi kỳ có nhiều nhất một máy chủ.
- Máy chủ chỉ báo “ghi xong” khi quá nửa số máy đã chép.

Các máy cùng đồng ý một điều theo kiểu này gọi là **consensus**, còn bộ luật vừa kể là của Raft. Vì phải quá nửa nên người ta hay dùng số máy lẻ. Ba máy chịu được một máy hỏng, bốn máy thì quá nửa là ba nên cũng chỉ chịu được một, phải năm máy mới chịu được hai.

! Đừng tự viết phần này. Google khuyên dùng những hệ thống đã được chứng minh và thử kỹ, vì bản tự chế thường chạy tốt cả năm rồi hỏng đúng hôm mạng chập chờn. Kubernetes nhớ mọi thứ trong etcd, và nhiều database có sẵn phần bầu chọn bên trong. Việc của bạn là đếm đúng số máy và đừng đặt cả nhóm vào một nơi có thể hỏng cùng lúc.

Dữ liệu ở nhiều châu lục cũng giữ khớp chặt được. Spanner của Google làm vậy nhờ một loại đồng hồ chung rất chính xác đặt trong các trung tâm dữ liệu, và đổi lại lần ghi nào cũng phải đợi những máy ở xa trả lời.`],
      v: sys('Năm máy, mạng đứt làm hai phần', 'db1 db2 db3 / db4 db5 .', 'db1-db2 db2-db3 db1-db4 db2-db5 db3-db5 db4-db5', [
        ['Máy 1 đang làm chủ, và liên tục báo cho cả nhóm biết mình còn sống.', 'db1>db2 ask còn đây; db1>db4 ask còn đây', { tag: { db1: ['chủ', 'fin'] }, name: { db1: 'Máy 1', db2: 'Máy 2', db3: 'Máy 3', db4: 'Máy 4', db5: 'Máy 5' }, kv: [['Kỳ bầu', '1'], ['Máy nhận ghi', 'máy 1']] }],
        ['Mạng đứt. Máy 1 và máy 4 bị tách khỏi ba máy còn lại.', '', { cut: ['db1-db2', 'db4-db5'], tag: { db1: ['chủ', 'fin'] }, name: { db1: 'Máy 1', db2: 'Máy 2', db3: 'Máy 3', db4: 'Máy 4', db5: 'Máy 5' }, kv: [['Kỳ bầu', '1'], ['Máy nhận ghi', 'máy 1']] }],
        ['Ba máy kia không nghe thấy máy 1 nên bầu lại. Máy 2 có ba phiếu trên năm, quá nửa.', 'db3>db2 ans 1 phiếu; db5>db2 ans 1 phiếu', { cut: ['db1-db2', 'db4-db5'], tag: { db1: ['chủ cũ', 'amber'] }, name: { db1: 'Máy 1', db2: 'Máy 2', db3: 'Máy 3', db4: 'Máy 4', db5: 'Máy 5' }, kv: [['Kỳ bầu', '2', 1], ['Máy nhận ghi', 'máy 2']] }],
        ['Khách vẫn gửi đơn 89 tới máy 1. Nó chỉ chép được cho một máy nữa, chưa quá nửa, nên không dám nhận.', 'db1>db4 data đơn 89', { cut: ['db1-db2', 'db4-db5'], tag: { db1: ['từ chối', 'bad'], db2: ['chủ', 'fin'] }, name: { db1: 'Máy 1', db2: 'Máy 2', db3: 'Máy 3', db4: 'Máy 4', db5: 'Máy 5' }, kv: [['Kỳ bầu', '2'], ['Máy nhận ghi', 'chỉ máy 2', 1]] }],
        ['Mạng nối lại. Máy 1 thấy đã có kỳ bầu thứ hai nên tự lui xuống, rồi chép những gì mình thiếu.', 'db2>db1 data kỳ 2, đơn 90', { tag: { db2: ['chủ', 'fin'] }, name: { db1: 'Máy 1', db2: 'Máy 2', db3: 'Máy 3', db4: 'Máy 4', db5: 'Máy 5' }, kv: [['Kỳ bầu', '2'], ['Máy nhận ghi', 'máy 2', 1]] }]]) },
    { t: 'Chọn mức khớp cho từng dữ liệu trong app', s: 'Chọn cho từng loại', g: 'm', src: ['mk-cap', 'distsys', 'fs-offline', 'hi-patterns'], d: [`
Không ai chọn một mức cho cả app. Bạn đi qua từng dữ liệu và hỏi một câu. **Người dùng nhìn thấy bản cũ vài giây thì có chuyện gì xảy ra?**

${grid('Dữ liệu|Thấy bản cũ thì sao|Nên chọn', [
  ['**Lượt voucher, ai nhận được đơn**', 'Mất tiền, hai shipper cùng chạy tới một quán', 'Khớp chặt, hỏi một nơi duy nhất'],
  ['**Đơn của tôi**', 'Khách tưởng chưa đặt được nên đặt lại', 'Read your writes, app tự giữ'],
  ['**Tin nhắn với shipper**', 'Câu trả lời hiện trước câu hỏi', 'Causal, mỗi tin ghi rõ nó trả lời tin nào'],
  ['**Vị trí shipper, số sao, danh sách quán**', 'Gần như không ai nhận ra', 'Eventual, đọc ở bản sao gần nhất']], 'Bốn nhóm dữ liệu trong app giao đồ ăn và mức khớp nên chọn')}

Có một cách làm rất tiện là **lúc xem thì lỏng, lúc chốt thì chặt**. Menu cứ hiện “còn 3 suất” lấy từ cache, sai một chút cũng không sao. Tới khi khách bấm Đặt thì server mới hỏi nơi giữ bản thật, và được quyền trả lời “vừa hết mất rồi”.

Điện thoại cũng là một bản sao, và nó mất mạng suốt nên lúc nào cũng phải giữ cho chạy. Vì vậy app được phép hiện bản cũ, được phép ghi “đang chờ gửi”, nhưng đừng báo “đã xong” khi server chưa trả lời.

@ Hai lời gọi liền nhau có thể rơi vào hai bản sao, nên thỉnh thoảng app nhận được dữ liệu cũ hơn cái nó đang hiện. Đừng để đơn nhảy từ “đang giao” về “đang nấu”. Mỗi đơn có số phiên bản (chương 18), thấy số nhỏ hơn thì bỏ qua.

# Cả hệ thống chỉ có một database ở một nơi thì đọc từ máy chính là đã khớp, chưa cần hỏi quá nửa hay bầu chọn gì cả. Loại database khớp chặt trên toàn cầu rất đắt, đừng mua nó để phục vụ một thành phố.`],
      v: ['sorter', { title: 'Có phải khớp ngay không?', ask: 'Đọc phải bản cũ vài giây thì có sao không?', yes: 'Phải khớp ngay', no: 'Trễ một chút cũng được', items: [
        { txt: 'Số tiền trong ví, đúng lúc khách bấm Trả tiền.', yes: 1, why: 'Đọc phải số cũ thì cùng một số tiền trả được hai đơn.' },
        { txt: 'Số tiền trong ví, lúc khách chỉ mở ra xem.', yes: 0, why: 'Cùng một con số, nhưng xem thì lỏng được. Lúc trừ tiền mới cần chắc chắn.' },
        { txt: 'Chấm tròn của shipper trên bản đồ.', yes: 0, why: 'Bốn giây nữa có vị trí mới rồi. Hiện bản cũ vẫn hơn là không hiện gì.' },
        { txt: 'Đơn 88 đã có ai nhận chưa, đúng lúc shipper bấm Nhận.', yes: 1, why: 'Sai là hai người cùng chạy tới một quán. Chương 34 nói kỹ cách chốt.' },
        { txt: 'Khách vừa khoá tài khoản vì mất điện thoại.', yes: 1, why: 'Người nhặt được máy chỉ cần vài giây. Việc gì dính tới quyền thì phải có tác dụng ngay.' },
        { txt: 'Số lượt đặt của một món, hiện trong menu.', yes: 0, why: '1.204 hay 1.207 lượt thì cũng không làm ai đổi ý.' }] }] }],
  quiz: [
    { q: 'Quán vừa đổi giá món phở từ 45.000 lên 50.000 đồng, mà khách vẫn thấy giá cũ thêm 30 giây. Có người đòi mọi lần mở menu phải hỏi database chính. Bạn làm gì?', a: ['Làm theo, vì giá dính tới tiền nên phải khớp ngay', 'Để menu như cũ, tính lại giá ở server lúc đặt đơn', 'Bỏ hẳn cache trong app để khách thấy giá mới hơn'], c: 1, g: 0, at: 6, w: 'Xem thì lỏng, chốt thì chặt. Lúc khách bấm Đặt, server tính lại và báo “giá đã đổi, bạn đồng ý không”. Bắt 880 lượt mở menu mỗi giây đi hỏi máy chính chỉ để đúng thêm 30 giây là quá đắt.' },
    { q: 'Cáp giữa hai trung tâm dữ liệu đứt. Phần nhận đơn được thiết kế để giữ cho khớp. Shipper ở phía không hỏi được máy chính bấm “Nhận đơn 88” thì app nên hiện gì?', a: ['Đã nhận đơn, rồi báo lại nếu có người trùng', 'Đơn này đã có người khác nhận mất rồi', 'Đang mất liên lạc, bạn thử lại sau ít phút'], c: 2, g: 1, at: 3, w: 'Server không biết đơn còn trống hay không nên chỉ có thể từ chối. Nói “đã có người nhận” là đoán bừa, và shipper sẽ bỏ qua một đơn có thể vẫn còn.' },
    { q: 'Cụm etcd đang có ba máy. Nhóm bạn thêm máy thứ tư cho chắc chắn hơn. Được gì?', a: ['Vẫn chỉ chịu được một máy hỏng như trước', 'Giờ chịu được hai máy hỏng cùng một lúc', 'Mỗi lần ghi nhanh hơn vì có thêm máy đỡ'], c: 0, g: 2, at: 5, w: 'Bốn máy thì quá nửa là ba, nên hỏng hai là dừng. Thêm máy còn làm ghi chậm đi, vì phải đợi nhiều máy hơn. Muốn chịu được hai máy hỏng thì phải lên năm.' },
    { q: 'Chị chủ quán phàn nàn: “Khách bảo huỷ rồi mà máy tôi vẫn hiện đang nấu, làm tôi mất một tô phở.” Hãy giải thích cho chị bằng lời dễ hiểu, rồi nêu hai cách sửa kèm giá phải trả của từng cách.', g: 0, at: 1, own: 'Máy của khách và máy của quán giữ hai bản riêng. Khách huỷ thì bản của khách đổi ngay, còn máy quán phải đợi lần hỏi sau mới biết. Cách một là báo cho quán ngay khi có người huỷ, bằng WebSocket hoặc push, và cho máy quán đọc trạng thái đơn từ database chính. Giá là máy chính bận hơn và phải giữ kết nối tới từng quán. Cách hai là chốt ở lúc quan trọng, nghĩa là quán bấm “Bắt đầu nấu” thì server kiểm tra ở bản thật rồi mới cho nấu, đồng thời khách không huỷ được nữa sau lúc đó. Giá là quán phải bấm thêm một lần, và mất mạng thì phải gọi điện cho khách.' },
    { q: 'App vừa nhận tin đơn 88 “đang giao”, phiên bản 7. Một giây sau lại nhận tin “đang nấu”, phiên bản 6. App nên hiện gì?', old: 'xung-dot', at: 2, a: ['Hiện “đang giao”, vì phiên bản 7 mới hơn', 'Hiện “đang nấu”, vì tin này tới sau cùng', 'Hiện vòng xoay cho tới khi có phiên bản 8'], c: 0, w: 'Tới sau chưa chắc đã mới hơn, vì hai tin đến từ hai bản sao khác nhau. Số phiên bản do máy chính tăng mỗi lần sửa nên so được, còn thứ tự tới nơi thì không nói lên điều gì.' }]
}
,
{
  id: 'tranh-nhau', name: 'Hai shipper cùng nhận một đơn', sum: 'Nhiều người cùng giành một đơn, một voucher hay một chỗ ngồi thì chỉ một người được thắng. Chương này chỉ ra lỗi nằm ở đâu và các cách chốt để không ai bị báo nhầm.',
  goals: ['Tìm ra đoạn đọc rồi mới ghi khiến hai người cùng được, và sửa bằng điều kiện nằm ngay trong câu lệnh', 'Chọn được giữa điều kiện khi sửa, khoá dòng, số phiên bản và khoá giữa nhiều server, kèm cách thử lại khi đụng nhau', 'Thiết kế được việc giữ chỗ có thời hạn, gồm cả đồng hồ đếm ngược trong app và lúc hết giờ'],
  mine: 'Tìm trong app của bạn một nút mà hai người có thể cùng bấm cho cùng một vật, như nhận việc, đặt bàn hay dùng mã. Mở hai máy, bấm cùng lúc vài lần, rồi xem cả hai màn hình nói gì. Nếu cả hai cùng báo thành công thì bạn vừa tìm được một lỗi thật.',
  steps: [
    { t: 'Hai shipper cùng được báo là nhận đơn 88', s: 'Hai người, một đơn', g: 'v', src: ['pg-mvcc', 'chay', 'tinh'], new: { 'race condition': 'Lỗi chỉ hiện ra khi hai việc chạy xen vào nhau, nên thử một mình thì không bao giờ gặp.', 'lost update': 'Lần ghi sau đè mất lần ghi trước mà không ai được báo.' }, d: [`
Đơn 88 được mời cho năm shipper ở gần. Bình và Cường bấm Nhận gần như cùng lúc, cả hai máy đều hiện “bạn đã nhận đơn”, và mười phút sau họ gặp nhau trước cửa quán. Server viết rất dễ hiểu, xem đơn còn trống không, còn trống thì ghi tên người bấm vào. Hai server chạy xen vào nhau thì thành ra thế này:`, pg({ title: 'Đọc thấy còn trống rồi mới ghi', run: `A: chưa ai nhận
B: chưa ai nhận
A: UPDATE 1
B: UPDATE 1
B: Cường` })`
CREATE TABLE orders (id int PRIMARY KEY, rider text);
INSERT INTO orders VALUES (88, NULL);

-- máy A
SELECT coalesce(rider, 'chưa ai nhận')
FROM orders WHERE id = 88;
-- máy B
SELECT coalesce(rider, 'chưa ai nhận')
FROM orders WHERE id = 88;
-- máy A
UPDATE orders SET rider = 'Bình' WHERE id = 88;
-- máy B
UPDATE orders SET rider = 'Cường' WHERE id = 88;
SELECT rider FROM orders WHERE id = 88;`, `
Cường đọc trước khi Bình kịp ghi, nên cả hai đều thấy đơn còn trống. Tên Bình bị đè mất mà không câu lệnh nào báo lỗi, và lỗi kiểu này gọi là **lost update**. Nói chung hơn, những lỗi chỉ hiện ra khi hai việc chạy xen vào nhau được gọi là **race condition**.

Khoảng hở chỉ rộng vài ms nên nghe như hiếm lắm. Thử tính xem. Năm người bấm trong vòng một giây, server mất 5 ms từ lúc đọc tới lúc ghi, thì khoảng ${calc('(1 - (1 - 4 * 0.005) ** 5) * 100', '10')}% số đơn có hai người lọt vào cùng một khoảng hở. Giờ trưa có 28 đơn mỗi giây, vậy là cứ mỗi giây lại có gần ba đơn bị hai người nhận. Trong khi lúc bạn thử một mình ở văn phòng thì nó không xảy ra lần nào.

~ Bưu cục còn đúng một tủ thư cho thuê. Nhân viên quầy một mở sổ thấy còn trống, nhân viên quầy hai cũng vừa nhìn thấy vậy. Cả hai quay ra bán cho khách của mình, và chiều hôm đó có hai người cầm chìa khoá của cùng một tủ.`],
      v: seq('Bình và Cường bấm Nhận đơn 88', 'api1=Server_của_Bình db=Database api2=Server_của_Cường', {
        'Bấm cách xa nhau': [['0>1 ask còn trống không?', 'Bình bấm trước.', [['Bình thấy', 'đang gửi']]], ['1>0 ans còn trống', 'Database trả lời.', [['Bình thấy', 'đang gửi']]], ['0>1 data ghi tên Bình', 'Server ghi tên Bình.', [['Bình thấy', 'nhận được']]], ['2>1 ask còn trống không?', 'Hai giây sau Cường mới bấm.', [['Bình thấy', 'nhận được'], ['Cường thấy', 'đang gửi']]], ['1>2 ans của Bình rồi', 'Cường được báo đơn đã có người nhận.', [['Bình thấy', 'nhận được'], ['Cường thấy', 'hết rồi', 1]]]],
        'Bấm sát nhau': [['0>1 ask còn trống không?', 'Bình bấm.', [['Bình thấy', 'đang gửi']]], ['2>1 ask còn trống không?', 'Hai phần nghìn giây sau, Cường cũng bấm.', [['Bình thấy', 'đang gửi'], ['Cường thấy', 'đang gửi']]], ['1>0 ans còn trống', 'Bình được trả lời là còn trống.', [['Bình thấy', 'đang gửi'], ['Cường thấy', 'đang gửi']]], ['1>2 ans còn trống', 'Cường cũng vậy, vì chưa ai ghi gì.', [['Bình thấy', 'đang gửi'], ['Cường thấy', 'đang gửi']]], ['0>1 data ghi tên Bình', 'Server của Bình ghi tên.', [['Bình thấy', 'nhận được'], ['Trong database', 'Bình']]], ['2>1 bad ghi tên Cường', 'Server của Cường ghi đè lên. Không ai báo lỗi.', [['Bình thấy', 'nhận được'], ['Cường thấy', 'nhận được'], ['Trong database', 'Cường', 1]]]] }) },
    { t: 'Đặt điều kiện ngay trong câu sửa', s: 'Điều kiện khi sửa', g: 'c', src: ['pg-mvcc', 'chay'], d: [`
Lỗi nằm ở khoảng hở giữa đọc và ghi, nên cách chữa gọn nhất là bỏ khoảng hở đó đi. Đừng hỏi trước nữa, mà nhét luôn câu hỏi vào lệnh sửa. Lệnh dưới đây chỉ ghi tên **nếu lúc ghi đơn vẫn còn trống**:`, pg({ title: 'Chỉ ghi khi đơn còn trống', run: `A: BEGIN
A: UPDATE 1
B: đang đợi
A: COMMIT
B: UPDATE 0
B: Bình` })`
CREATE TABLE orders (id int PRIMARY KEY, rider text);
INSERT INTO orders VALUES (88, NULL);

-- máy A
BEGIN;
UPDATE orders SET rider = 'Bình'
WHERE id = 88 AND rider IS NULL;
-- máy B
UPDATE orders SET rider = 'Cường'
WHERE id = 88 AND rider IS NULL;
-- máy A
COMMIT;
-- máy B
SELECT rider FROM orders WHERE id = 88;`, `
Câu của Cường phải đợi vì dòng đơn 88 đang bị câu của Bình khoá. Bình xong thì database **xem lại điều kiện** trên bản mới nhất, thấy đơn đã có tên, và không sửa dòng nào. Con số sau chữ «UPDATE» là số dòng đã sửa. Được 1 là thắng, được 0 là đã có người nhanh hơn.

Cách này dùng được cho rất nhiều việc. Trừ lượt voucher thì viết «left = left - 1» kèm điều kiện «left > 0». Huỷ đơn thì kèm điều kiện đơn chưa nấu. Đó cũng là lý do ở chương 31, việc tự huỷ đơn chưa trả tiền đặt điều kiện ngay trong lệnh.

! Nhớ đọc số dòng đã sửa. Lệnh sửa 0 dòng vẫn chạy thành công, không báo lỗi gì. Quên xem con số đó thì server vẫn trả 200, và Cường lại được báo là đã nhận đơn.

Cẩn thận hơn thì thêm một luật vào bảng, như «CHECK (left >= 0)». Lỡ sau này có ai viết thêm một lệnh quên điều kiện, database sẽ chặn lại chứ không để số lượt xuống âm.`],
      v: sys('Hai câu lệnh cùng nhắm vào dòng 88', 'rider1 api1 db / rider2 api2 .', 'rider1-api1 rider2-api2 api1-db api2-db', {
        'Có xem số dòng': [['Bình và Cường bấm gần như cùng lúc.', 'rider1>api1 ask nhận 88; rider2>api2 ask nhận 88', { name: { rider1: 'Bình', rider2: 'Cường', api1: 'Server 1', api2: 'Server 2' }, kv: [['Đơn 88', 'còn trống']] }], ['Lệnh của Bình tới trước và khoá dòng 88. Lệnh của Cường phải đợi.', 'api1>db data ghi tên Bình', { name: { rider1: 'Bình', rider2: 'Cường', api1: 'Server 1', api2: 'Server 2' }, tag: { api2: ['đang đợi', 'amber'] }, kv: [['Đơn 88', 'của Bình']] }], ['Database xem lại điều kiện cho lệnh của Cường, và sửa 0 dòng.', 'db>api2 bad 0 dòng', { name: { rider1: 'Bình', rider2: 'Cường', api1: 'Server 1', api2: 'Server 2' }, kv: [['Đơn 88', 'của Bình']] }], ['Mỗi người được báo đúng kết quả của mình.', 'api1>rider1 ans nhận được; api2>rider2 bad có người nhận rồi', { name: { rider1: 'Bình', rider2: 'Cường', api1: 'Server 1', api2: 'Server 2' }, kv: [['Đơn 88', 'của Bình', 1], ['Số người tưởng mình được', '1', 1]] }]],
        'Quên xem số dòng': [['Database vẫn làm đúng, chỉ ghi tên Bình.', 'db>api1 ans 1 dòng; db>api2 bad 0 dòng', { name: { rider1: 'Bình', rider2: 'Cường', api1: 'Server 1', api2: 'Server 2' }, kv: [['Đơn 88', 'của Bình']] }], ['Server 2 chỉ thấy lệnh không báo lỗi nên trả về 200. Cường vẫn chạy tới quán.', 'api1>rider1 ans nhận được; api2>rider2 bad cũng nhận được', { name: { rider1: 'Bình', rider2: 'Cường', api1: 'Server 1', api2: 'Server 2' }, kv: [['Đơn 88', 'của Bình'], ['Số người tưởng mình được', '2', 1]] }]] }) },
    { t: 'Khoá dòng trước khi luật cần xem nhiều nơi', s: 'Khoá trước khi sửa', g: 'c', src: ['pg-mvcc', 'pg-select', 'pg-config', 'chay'], new: { 'pessimistic lock, optimistic lock': 'Khoá trước rồi mới làm, và cứ làm rồi lúc ghi mới kiểm tra có ai sửa chưa.', deadlock: 'Hai bên cùng giữ một khoá và đợi khoá của nhau, nên không bên nào đi tiếp được.' }, d: [`
Có khi luật dài hơn một câu. Muốn nhận đơn 88 thì Bình phải đang trong ca, đang giữ ít hơn ba đơn, và quán không nằm trong danh sách anh đã chặn. Server cần đọc vài bảng, nghĩ một chút rồi mới ghi, mà trong lúc đó không ai được đổi những dòng nó vừa đọc.

Lệnh «SELECT … FOR UPDATE» đọc dòng nào thì khoá luôn dòng đó tới hết transaction. Khoá trước như vậy gọi là **pessimistic lock**. Còn cách dùng số phiên bản ở chương 18 thì ngược lại, cứ làm bình thường rồi lúc ghi mới kiểm tra, gọi là **optimistic lock**.

${grid('Cách chốt|Hợp với|Đổi lại', [
  ['**Điều kiện khi sửa**', 'Luật gói gọn trong một lệnh', 'Không viết được luật dài'],
  ['**Khoá trước**, «FOR UPDATE»', 'Phải xem vài bảng, hay đụng nhau', 'Người sau đợi, và có thể deadlock'],
  ['**Số phiên bản**', 'Người dùng sửa cả phút mới bấm Lưu, ít khi đụng', 'Đụng thì phải làm lại']], 'Ba cách để chỉ một người sửa được, trong cùng một database')}

Khoá nhiều dòng thì phải coi chừng **deadlock**. Ở đây hai việc cùng đổi đơn giữa hai shipper, một việc khoá người số 1 trước, việc kia khoá người số 2 trước:`, pg({ title: 'Hai việc khoá ngược thứ tự', run: `A: BEGIN
A: 2
B: BEGIN
B: 2
A: đang đợi
B: 2
A: ERROR:  deadlock detected` })`
CREATE TABLE riders (id int PRIMARY KEY, orders int);
INSERT INTO riders VALUES (1, 2), (2, 2);

-- máy A
BEGIN;
SELECT orders FROM riders WHERE id = 1 FOR UPDATE;
-- máy B
BEGIN;
SELECT orders FROM riders WHERE id = 2 FOR UPDATE;
-- máy A
SELECT orders FROM riders WHERE id = 2 FOR UPDATE;
-- máy B
SELECT orders FROM riders WHERE id = 1 FOR UPDATE;`, `
A giữ dòng 1 và đợi dòng 2, B giữ dòng 2 và đợi dòng 1, nên sẽ không ai đi tiếp được. PostgreSQL đợi một giây rồi mới kiểm tra, thấy hai bên vướng nhau thì huỷ một bên cho bên kia chạy tiếp.

Tránh được chuyện này bằng một thói quen. Lúc nào cũng khoá các dòng **theo cùng một thứ tự**, chẳng hạn từ mã nhỏ tới mã lớn. Lỡ vẫn bị thì server chạy lại cả transaction từ đầu, vì bên bị huỷ chưa để lại thay đổi nào.`],
      v: ['timeline', { title: 'Đổi đơn giữa shipper số 1 và số 2', unit: 'ms', tick: 200, keys: { run: 'Đang giữ khoá và làm', wait: 'Đợi khoá', block: 'Bị huỷ', other: 'Chưa ai giữ' }, modes: [
        { name: 'Khoá ngược thứ tự', note: 'Cả hai đứng im một giây, rồi database huỷ việc A. Việc B được chạy tiếp, còn việc A phải làm lại từ đầu.', lanes: [{ n: 'Việc A', segs: [[0, 200, 'giữ số 1', 'run'], [200, 1000, 'đợi số 2', 'wait'], [1200, 200, 'bị huỷ', 'block']] }, { n: 'Việc B', segs: [[0, 200, 'giữ số 2', 'run'], [200, 1000, 'đợi số 1', 'wait'], [1200, 200, 'có đủ hai', 'run']] }] },
        { name: 'Khoá cùng thứ tự', note: 'Cả hai đều xin dòng số 1 trước. Việc B đợi một chút ngay từ đầu, và không ai bị huỷ.', lanes: [{ n: 'Việc A', segs: [[0, 200, 'giữ số 1', 'run'], [200, 200, 'giữ cả hai', 'run']] }, { n: 'Việc B', segs: [[0, 400, 'đợi số 1', 'wait'], [400, 400, 'giữ cả hai', 'run']] }] }] }] },
    { t: 'Hai người sửa hai dòng khác nhau vẫn phá được luật', s: 'Mức cách ly', g: 'c', src: ['pg-mvcc', 'chay'], new: { 'isolation level': 'Mức độ mà một transaction được che khỏi những transaction khác đang chạy cùng lúc.', 'write skew': 'Hai transaction cùng đọc một điều kiện rồi sửa hai dòng khác nhau, và gộp lại thì điều kiện bị phá.' }, d: [`
Luật của app là mỗi khu lúc nào cũng phải có ít nhất một shipper trong ca. Khu Cầu Giấy còn Bình và Cường, và hai người cùng bấm Nghỉ ca. Server của ai cũng đếm được hai người, thấy vẫn còn một người ở lại nên cho nghỉ. Kết quả là cả khu không còn ai.

Hai lệnh sửa hai dòng khác nhau nên khoá dòng không giúp được, và điều kiện nằm ở **những dòng chỉ đọc**. Lỗi này tên là **write skew**. Cách chữa là đổi **isolation level**, tức mức độ các transaction được che khỏi nhau. PostgreSQL mặc định dùng mức «READ COMMITTED», còn mức cao nhất là «SERIALIZABLE». Ở mức đó, kết quả luôn giống như các transaction chạy lần lượt, và ai không xếp vào được thì bị báo lỗi:`, pg({ title: 'Hai người cùng xin nghỉ, ở mức cao nhất', run: `A: BEGIN
A: 2
B: BEGIN
B: 2
A: UPDATE 1
A: COMMIT
B: ERROR:  could not serialize access due to read/write dependencies among transactions
B: ROLLBACK` })`
CREATE TABLE riders (name text, on_duty boolean);
INSERT INTO riders
VALUES ('Bình', true), ('Cường', true);

-- máy A
BEGIN ISOLATION LEVEL SERIALIZABLE;
SELECT count(*) FROM riders WHERE on_duty;
-- máy B
BEGIN ISOLATION LEVEL SERIALIZABLE;
SELECT count(*) FROM riders WHERE on_duty;
-- máy A
UPDATE riders SET on_duty = false WHERE name = 'Bình';
COMMIT;
-- máy B
UPDATE riders SET on_duty = false WHERE name = 'Cường';
COMMIT;`, `
Bạn thử bỏ dòng «ISOLATION LEVEL SERIALIZABLE» đi thì cả hai cùng được nghỉ, và không có lỗi nào hiện ra.

! Lỗi ở trên không phải là hỏng. Nó có nghĩa là “hãy chạy lại từ đầu”. Server chạy lại transaction của Cường, lần này đếm được một người và trả lời là chưa nghỉ được. Dùng mức này mà không viết phần chạy lại thì khách sẽ thấy lỗi 500 vào đúng giờ đông.

Mức cao nhất tốn thêm công theo dõi, nên người ta chỉ bật cho vài transaction có luật kiểu này. Còn một cách rẻ hơn là tạo sẵn một dòng cho mỗi khu, rồi ai muốn nghỉ thì phải khoá dòng của khu đó trước.`],
      v: strips('Khu Cầu Giấy phải luôn có ít nhất một người trong ca', 'Bình_thấy Cường_thấy Trong_ca', {
        'Mức mặc định': [['Hai người cùng bấm Nghỉ ca. Server của ai cũng đếm được hai.', ['=2_người', '=2_người', 'Bình Cường'], [['Còn trong ca', '2 người']]], ['Bình được nghỉ, vì vẫn còn Cường.', ['được_nghỉ', '2_người', '-Bình Cường'], [['Còn trong ca', '1 người']]], ['Cường cũng được nghỉ, vì server của anh vẫn tin con số hai lúc nãy.', ['được_nghỉ', '!được_nghỉ', '-Bình -Cường'], [['Còn trong ca', '0 người', 1]]]],
        'Mức cao nhất': [['Vẫn hai người bấm cùng lúc, vẫn cùng đếm được hai.', ['=2_người', '=2_người', 'Bình Cường'], [['Còn trong ca', '2 người']]], ['Bình được nghỉ.', ['được_nghỉ', '2_người', '-Bình Cường'], [['Còn trong ca', '1 người']]], ['Database thấy Cường đã dựa vào một con số không còn đúng, nên báo lỗi.', ['được_nghỉ', '!làm_lại', '-Bình Cường'], [['Còn trong ca', '1 người']]], ['Server chạy lại từ đầu. Lần này đếm được một, nên Cường phải ở lại.', ['được_nghỉ', '=1_người', '-Bình Cường'], [['Còn trong ca', '1 người', 1]]]] }) },
    { t: 'Khoá dùng chung cho nhiều server có thể hết hạn', s: 'Khoá có hạn', g: 'c', src: ['mk-lock', 'redis-lock', 'bl-leader', 'chay'], new: { 'distributed lock': 'Khoá nằm ở một nơi chung như Redis, để nhiều server cùng tôn trọng, và luôn có thời hạn.', 'fencing token': 'Con số tăng dần được phát kèm mỗi lần lấy khoá, để nơi lưu dữ liệu từ chối người cầm khoá cũ.' }, d: [`
Có những việc không nằm gọn trong một database. Chẳng hạn mỗi đêm một trong bốn server phải gộp doanh thu rồi ghi một tệp vào kho tệp, và chỉ một máy được làm. Khi đó người ta dùng **distributed lock**, một cái khoá đặt ở nơi cả bốn máy cùng hỏi được. Với Redis thì đó là một lệnh:

«SET khoa:doanh-thu may-1 NX PX 30000»

«NX» nghĩa là chỉ ghi khi chưa ai giữ khoá, còn «PX 30000» cho khoá tự hết hạn sau 30 giây. Phải có hạn, vì máy giữ khoá mà chết thì không ai mở ra được nữa.

Nhưng chính cái hạn ấy lại sinh ra một chuyện khó thấy. Máy 1 lấy khoá, đang làm thì **bị đứng hình 40 giây**, do máy quá tải hoặc ngôn ngữ đang dọn bộ nhớ. Khoá hết hạn, máy 2 vào làm. Rồi máy 1 tỉnh dậy, vẫn tưởng mình giữ khoá, và ghi đè lên bản của máy 2. Kiểm tra lại giờ trước khi ghi cũng không cứu được, vì máy có thể đứng hình ngay sau lúc kiểm tra.

Cách chữa là phát kèm khoá một con số tăng dần, gọi là **fencing token**, và để nơi lưu dữ liệu xem số đó:`, swift({ title: 'Kho tệp từ chối người cầm số cũ', run: `máy 2: đã ghi bản mới
máy 1: từ chối, số 33 đã cũ` })`
struct Storage {
    var newest = 0      // số lớn nhất từng thấy

    mutating func write(_ text: String, token: Int) -> String {
        guard token >= newest else {
            return "từ chối, số \(token) đã cũ"
        }
        newest = token
        return "đã ghi \(text)"
    }
}

var storage = Storage()
// máy 1 lấy khoá số 33 rồi bị đứng hình 40 giây
// khoá hết hạn, máy 2 lấy được khoá số 34
print("máy 2:", storage.write("bản mới", token: 34))
// máy 1 tỉnh dậy, vẫn tưởng mình còn giữ khoá
print("máy 1:", storage.write("bản cũ", token: 33))`, `
Trước khi dùng khoá kiểu này, hãy hỏi nếu nó hỏng thì mất gì. Chỉ là làm thừa một lần, như gửi hai email giống nhau, thì một khoá Redis là đủ. Còn sai dữ liệu hay sai tiền thì phải có con số kia, hoặc để database chốt bằng điều kiện như bước 2.

~ Phòng phân loại thư cho mượn thẻ ra vào, mỗi thẻ có số và chỉ dùng được một giờ. Có người ngủ quên trong phòng nghỉ, tỉnh dậy vẫn cầm thẻ số 33, trong khi thẻ số 34 đã phát cho người khác. Bảo vệ không cần biết ai ngủ quên, chỉ nhìn số nhỏ hơn là không cho vào.`],
      v: ['timeline', { title: 'Khoá có hạn 30 giây', unit: 'giây', tick: 10, keys: { run: 'Đang làm việc', wait: 'Đợi khoá', block: 'Hỏng', other: 'Khoá đang có chủ' }, modes: [
        { name: 'Chạy bình thường', note: 'Máy 1 làm xong trong hạn rồi trả khoá. Máy 2 vào thấy việc đã xong nên nghỉ.', lanes: [{ n: 'Khoá', segs: [[0, 20, 'của máy 1', 'other']] }, { n: 'Máy 1', segs: [[0, 20, 'gộp và ghi', 'run']] }, { n: 'Máy 2', segs: [[0, 20, 'đợi', 'wait']] }, { n: 'Kho tệp', segs: [[20, 50, 'có bản đúng', 'run']] }] },
        { name: 'Máy 1 bị đứng hình', note: 'Khoá hết hạn ở giây 30. Máy 1 tỉnh dậy ở giây 50 mà không biết, và ghi bản cũ đè lên bản của máy 2.', lanes: [{ n: 'Khoá', segs: [[0, 30, 'của máy 1', 'other'], [30, 30, 'của máy 2', 'other']] }, { n: 'Máy 1', segs: [[0, 10, 'gộp', 'run'], [10, 40, 'đứng hình', 'block'], [50, 5, 'ghi', 'run']] }, { n: 'Máy 2', segs: [[0, 30, 'đợi', 'wait'], [30, 10, 'gộp, ghi', 'run']] }, { n: 'Kho tệp', segs: [[40, 15, 'bản đúng', 'run'], [55, 15, 'bị đè', 'block']] }] },
        { name: 'Có số tăng dần', note: 'Vẫn bị đứng hình y như vậy. Nhưng máy 1 cầm số 33, còn kho tệp đã thấy số 34, nên lần ghi muộn bị từ chối.', lanes: [{ n: 'Khoá', segs: [[0, 30, 'máy 1, số 33', 'other'], [30, 30, 'máy 2, số 34', 'other']] }, { n: 'Máy 1', segs: [[0, 10, 'gộp', 'run'], [10, 40, 'đứng hình', 'block'], [50, 5, 'ghi', 'run']] }, { n: 'Máy 2', segs: [[0, 30, 'đợi', 'wait'], [30, 10, 'gộp, ghi', 'run']] }, { n: 'Kho tệp', segs: [[40, 30, 'vẫn là bản đúng', 'run']] }] }] }] },
    { t: 'Giữ chỗ có thời hạn trong lúc đợi người dùng', s: 'Giữ chỗ có hạn', g: 'm', src: ['pg-mvcc', 'hi-patterns', 'chay'], d: [`
Mời năm shipper một lúc thì bốn người bấm hụt, ngày nào cũng vậy nên họ rất bực. Nhiều app đổi sang mời từng người, giữ đơn cho Bình trong 30 giây, anh không bấm thì mời người kế tiếp. Rạp phim giữ ghế và khách sạn giữ phòng cũng làm y như thế.

Đừng giữ transaction mở trong 30 giây đó, vì mỗi transaction chiếm một kết nối, mà cả hệ thống chỉ có vài chục cái (chương 23). Hãy ghi hẳn xuống bảng là **đang giữ cho ai, tới mấy giờ**:`, pg({ title: 'Giữ đơn 88 cho Bình trong 30 giây', run: `A: UPDATE 1
B: UPDATE 0
A: UPDATE 1
A: UPDATE 0
B: UPDATE 1` })`
CREATE TABLE offers (
    id int PRIMARY KEY, rider text, until timestamptz
);
INSERT INTO offers VALUES (88, NULL, NULL);

-- máy A
-- mời Bình, giữ đơn cho anh trong 30 giây
UPDATE offers
SET rider = 'Bình', until = now() + interval '30 s'
WHERE id = 88 AND (rider IS NULL OR until < now());

-- máy B
-- một server khác định mời Cường
UPDATE offers
SET rider = 'Cường', until = now() + interval '30 s'
WHERE id = 88 AND (rider IS NULL OR until < now());

-- máy A
-- giả như 30 giây đã trôi qua
UPDATE offers SET until = now() - interval '1 s'
WHERE id = 88;
-- Bình bấm Nhận, nhưng đã muộn
UPDATE offers SET until = NULL
WHERE id = 88 AND rider = 'Bình' AND until > now();

-- máy B
UPDATE offers
SET rider = 'Cường', until = now() + interval '30 s'
WHERE id = 88 AND (rider IS NULL OR until < now());`, `
Hết giờ thì không cần ai đi dọn. Dòng cũ tự mất tác dụng, vì điều kiện của lệnh sau đã tính tới nó.

Trong app thì đếm ngược theo **số giây còn lại mà server gửi**, cộng với đồng hồ chỉ biết đi tới (chương 17), chứ đừng so với giờ trên máy. Phía server nên giữ dư ra một hai giây, để người bấm ở giây cuối không mất đơn chỉ vì gói tin đi chậm.

@ Người thua nhận mã 409, và đó là chuyện bình thường chứ không phải lỗi. App nói “đơn này vừa có người nhận”, bỏ đơn khỏi danh sách rồi hiện đơn kế tiếp. Nút Nhận phải đợi server trả lời xong mới báo. Kiểu hiện ngay rồi sửa sau ở chương 16 không hợp với những gì phải tranh nhau.

# Giỏ hàng, ghi chú, địa chỉ nhà chỉ có một người sửa thì không cần khoá gì cả. Và khi mọi dữ liệu nằm trong một database thì đừng dựng thêm khoá Redis, vì điều kiện trong lệnh sửa vừa đủ vừa chắc hơn.`],
      v: seq('Đơn 88 được giữ cho Bình 30 giây', 'rider1=App_của_Bình api=Server rider2=App_của_Cường', {
        'Bình nhận kịp': [['1>0 data mời, còn 30 giây', 'Server giữ đơn cho Bình, và gửi kèm số giây còn lại.', [['Đang giữ cho', 'Bình'], ['Còn', '30 giây']]], ['0 amber đếm ngược', 'App đếm từ con số đó, không cần biết bây giờ là mấy giờ.', [['Đang giữ cho', 'Bình'], ['Còn', '12 giây']]], ['0>1 ask nhận đơn', 'Bình bấm Nhận.', [['Đang giữ cho', 'Bình'], ['Còn', '11 giây']]], ['1>0 ans của bạn', 'Vẫn trong hạn nên anh được đơn.', [['Đơn 88', 'của Bình', 1]]]],
        'Bình không bấm': [['1>0 data mời, còn 30 giây', 'Bình đang chạy xe nên không nhìn máy.', [['Đang giữ cho', 'Bình'], ['Còn', '30 giây']]], ['0 amber hết giờ, ẩn đi', 'App tự ẩn lời mời khi đếm về 0.', [['Đang giữ cho', 'không ai']]], ['1>2 data mời, còn 30 giây', 'Server mời người gần thứ hai.', [['Đang giữ cho', 'Cường'], ['Còn', '30 giây']]], ['2>1 ask nhận đơn', 'Cường bấm ngay.', [['Đơn 88', 'của Cường', 1]]]],
        'Bấm ở giây cuối': [['1>0 data mời, còn 30 giây', 'Server gửi con số 30, nhưng trong bảng thì giữ tới 32 giây.', [['App đếm', '30 giây'], ['Server giữ', '32 giây']]], ['0>1 ask nhận đơn', 'Bình bấm khi app còn 1 giây. Sóng yếu nên lời gọi tới sau hơn một giây.', [['App đếm', 'đã hết'], ['Server giữ', 'còn 1 giây']]], ['1>0 ans của bạn', 'Nhờ hai giây dư ra mà anh vẫn được đơn.', [['Đơn 88', 'của Bình', 1]]]] }) }],
  quiz: [
    { q: 'Shipper bấm Nhận đơn 88. Server chạy lệnh sửa có kèm điều kiện đơn còn trống, và database báo «UPDATE 0». Server nên trả lời gì?', a: ['200 kèm đơn 88, vì lệnh đã chạy xong suôn sẻ', '409, và nói rõ là đơn này đã có người nhận', '503 kèm «Retry-After», để app gửi lại sau ít giây'], c: 1, g: 0, at: 2, w: 'Sửa 0 dòng nghĩa là điều kiện không còn đúng, tức là có người nhanh hơn. Trả 200 thì hai shipper cùng chạy tới quán. Bảo app gửi lại cũng vô ích, vì gửi bao nhiêu lần đơn cũng không trống lại.' },
    { q: 'Vài lần mỗi ngày, trang quản trị báo «deadlock detected». Một việc sửa đơn 12 rồi đơn 88, việc kia sửa đơn 88 rồi đơn 12. Nên sửa gì trước?', a: ['Cho cả hai việc sửa đơn theo thứ tự mã tăng dần', 'Tăng thời gian đợi khoá từ một giây lên một phút', 'Chuyển bảng đơn sang mức cách ly thấp hơn hiện tại'], c: 0, g: 1, at: 3, w: 'Cùng xin đơn 12 trước thì người tới sau chỉ việc đợi, không ai giữ dòng mà người kia cần. Đợi lâu hơn chỉ làm cả hai đứng im một phút rồi vẫn phải huỷ. Mức cách ly không liên quan, vì ở mức nào lệnh sửa cũng khoá dòng.' },
    { q: 'App giữ ghế 10 phút và đếm ngược bằng cách so giờ hết hạn với giờ trên máy. Một khách có đồng hồ chạy chậm 5 phút. Khách đó gặp chuyện gì?', a: ['Được giữ ghế thêm 5 phút so với người khác', 'App báo hết giờ sớm mất 5 phút so với thật', 'App còn đếm mà ghế đã được mở cho người khác'], c: 2, g: 2, at: 6, w: 'Server nhả ghế theo đồng hồ của nó, nên khách không được thêm phút nào. Màn hình thì vẫn đếm, tới lúc bấm mới biết là đã muộn. Nếu server gửi số giây còn lại và app đếm từ đó thì giờ trên máy sai bao nhiêu cũng không sao.' },
    { q: 'Mỗi đêm một trong bốn server chạy báo cáo doanh thu, dùng một khoá Redis có hạn 5 phút. Đêm qua dữ liệu nhiều nên báo cáo chạy mất 8 phút. Kể xem chuyện gì đã xảy ra, và đề nghị hai cách sửa.', g: 1, at: 5, own: 'Sau 5 phút khoá hết hạn trong khi máy thứ nhất vẫn đang chạy, nên một máy khác lấy được khoá và chạy cùng một báo cáo. Hai máy cùng ghi, máy xong sau đè lên máy xong trước, và có thể gửi hai email cho kế toán. Cách một là máy đang giữ khoá gia hạn đều đặn trong lúc còn làm việc, và dừng ngay khi không gia hạn được. Cách hai chắc hơn là phát kèm một con số tăng dần, nơi lưu báo cáo chỉ nhận số lớn hơn hoặc bằng số đã thấy. Hoặc bỏ hẳn khoá, thêm một dòng cho mỗi ngày vào bảng báo cáo với ràng buộc không trùng ngày, máy nào thêm được dòng đó thì máy ấy làm.' },
    { q: 'Khách bấm Đặt hai lần, hai lời gọi mang cùng idempotency key rơi vào hai server cùng một lúc. Điều gì bảo đảm chỉ có một đơn được tạo?', old: 'dat-mot-don', at: 4, a: ['Mỗi server tự tra bảng khoá rồi mới tạo đơn', 'Load balancer gửi cả hai lời gọi về cùng một máy', 'Database chỉ nhận một dòng cho mỗi khoá'], c: 2, w: 'Hai server cùng kiểm tra thì cùng thấy chưa có, y như hai shipper cùng thấy đơn còn trống. Chỉ có database nhìn được cả hai lần ghi, nên luật không trùng khoá phải đặt ở đó.' }]
}
,
{
  id: 'thanh-toan', name: 'Thanh toán qua nhiều bước', sum: 'Đặt một đơn có trả tiền phải chạm vào voucher, ngân hàng và database, mà nơi nào cũng có thể hỏng. Chương này giữ cho tiền và đơn khớp nhau, kể cả lúc chưa rõ kết quả.',
  goals: ['Vẽ được các trạng thái của một lần trả tiền, kể cả lúc chưa rõ kết quả', 'Kể được cách quay lại khi hỏng giữa chừng, và cách phát hiện những khoản bị lệch', 'Thiết kế được màn hình trả tiền không báo sai và không trừ tiền hai lần'],
  mine: 'Nếu app của bạn có trả tiền, hãy làm việc này ở môi trường thử. Bấm trả, bật chế độ máy bay ngay sau đó, đợi một phút rồi mở mạng lại. Ghi lại app đã nói gì ở từng lúc, và nó có tự sửa lại cho đúng hay không.',
  steps: [
    { t: 'Tiền đã trừ mà đơn thì không có', s: 'Mất tiền, mất đơn', g: 'v', src: ['st-lowlevel', 'st-idem', 'tinh'], d: [`
An trả 120.000 đồng cho đơn 88. Server nhờ **cổng thanh toán**, tức công ty đứng giữa app và các ngân hàng, trừ tiền giúp. Bên đó trừ xong, nhưng câu trả lời rơi mất giữa đường. Server đợi hết giờ thì báo “đặt không thành công”, An bấm lại, và ngân hàng trừ thêm 120.000 đồng nữa.

Ở chương 7, hai lần bấm được gộp làm một nhờ database giữ khoá không trùng. Lần này thì khó hơn, vì tiền nằm trong sổ của ngân hàng, còn đơn nằm trong database của bạn. Không có transaction nào bọc được cả hai, nên lúc nào cũng có những khoảnh khắc mà bên này đã xong còn bên kia thì chưa.

Đừng nghĩ đó là chuyện hiếm. Giả sử 40% trong 500.000 đơn mỗi ngày trả qua thẻ hoặc ví, và cứ một nghìn lần gọi thì một lần mất câu trả lời. Vậy là mỗi ngày có ${calc('500000 * 0.4 * 0.001', '200')} khách không biết tiền của mình đang ở đâu. Hai trăm cuộc gọi lên tổng đài, và cuộc nào cũng bực.

Cả chương này xoay quanh ba câu hỏi. Làm sao biết chắc tiền đã đi hay chưa, hỏng giữa chừng thì quay lại thế nào, và trong lúc chưa biết thì app nói gì với khách.`],
      v: seq('An trả 120.000 đồng cho đơn 88', 'app=App api=Server pay=Cổng_thanh_toán', {
        'Suôn sẻ': [['0>1 ask đặt đơn 88', 'An bấm trả tiền.', [['Đã trừ', '0 đồng']]], ['1>2 ask trừ 120.000', 'Server nhờ cổng thanh toán trừ tiền.', [['Đã trừ', '0 đồng']]], ['2>1 ans đã trừ', 'Bên đó trừ xong và báo lại.', [['Đã trừ', '120.000']]], ['1 amber ghi đơn 88', 'Bây giờ server mới ghi đơn.', [['Đã trừ', '120.000'], ['Đơn 88', 'có']]], ['1>0 ans đặt xong', 'An thấy đơn của mình.', [['Đã trừ', '120.000'], ['Đơn 88', 'có', 1]]]],
        'Mất câu trả lời': [['1>2 ask trừ 120.000', 'Server nhờ trừ tiền như bình thường.', [['Đã trừ', '0 đồng']]], ['2x1 ans đã trừ', 'Tiền đã trừ, nhưng câu trả lời rơi mất.', [['Đã trừ', '120.000'], ['Đơn 88', 'không có']]], ['1>0 bad không thành công', 'Server đợi hết giờ rồi đoán là hỏng.', [['Đã trừ', '120.000'], ['Đơn 88', 'không có']]], ['0>1 ask đặt lại', 'An tin app và bấm lại.', [['Đã trừ', '120.000'], ['Đơn 88', 'không có']]], ['1>2 ask trừ 120.000', 'Ngân hàng trừ thêm lần nữa.', [['Đã trừ', '240.000', 1], ['Đơn 88', 'có']]]],
        'Server chết': [['1>2 ask trừ 120.000', 'Server nhờ trừ tiền.', [['Đã trừ', '0 đồng']]], ['2>1 ans đã trừ', 'Câu trả lời tới nơi.', [['Đã trừ', '120.000']]], ['1 bad khởi động lại', 'Server tắt đúng lúc chưa kịp ghi đơn.', [['Đã trừ', '120.000'], ['Đơn 88', 'không có', 1]]], ['0 amber quay mãi', 'Không còn ai nhớ là đã có một lần trừ tiền.', [['Đã trừ', '120.000'], ['Đơn 88', 'không có', 1]]]] }) },
    { t: 'Ghi lại ý định trước khi gọi ngân hàng', s: 'Ghi trước, gọi sau', g: 'c', src: ['st-lowlevel', 'st-idem', 'st-intent', 'chay'], d: [`
Server chết mà mất dấu vì nó gọi trước rồi mới ghi. Chỉ cần đổi thứ tự lại. **Ghi vào database là “sắp trừ 120.000 cho đơn 88”, kèm một idempotency key**, rồi mới gọi cổng thanh toán với đúng khoá đó, cuối cùng ghi kết quả.

Từ giờ dòng ấy đi qua vài trạng thái, và đi theo chiều nào thì đã định sẵn:`, swift({ title: 'Một lần trả tiền đi qua những trạng thái nào', run: `mới tạo → đang trả
đang trả → chưa rõ
chưa rõ → đã trả
bỏ qua tin “không trả được”` })`
enum Payment: String {
    case created = "mới tạo", sent = "đang trả"
    case unknown = "chưa rõ"
    case paid = "đã trả", failed = "không trả được"

    var next: [Payment] {
        switch self {
        case .created: [.sent]
        case .sent: [.paid, .failed, .unknown]
        case .unknown: [.paid, .failed]
        case .paid, .failed: []      // điểm cuối
        }
    }
}

func move(_ now: Payment, to new: Payment) -> Payment {
    guard now.next.contains(new) else {
        print("bỏ qua tin “\(new.rawValue)”")
        return now
    }
    print(now.rawValue, "→", new.rawValue)
    return new
}

var payment = Payment.created
payment = move(payment, to: .sent)
payment = move(payment, to: .unknown)   // hết giờ chờ
payment = move(payment, to: .paid)      // hỏi lại thì đã trừ
payment = move(payment, to: .failed)    // một tin cũ tới muộn`, `
Trạng thái đáng chú ý nhất là **chưa rõ**. Hết giờ chờ, hay nhận mã 500, đều không có nghĩa là chưa trừ tiền. Stripe viết thẳng trong tài liệu rằng gặp 500 thì phải coi như chưa biết kết quả. Lúc đó server hỏi lại bằng **đúng khoá cũ**. Đã trừ rồi thì bên kia trả lại kết quả cũ, chưa trừ thì bây giờ mới trừ, đằng nào cũng chỉ một lần.

Server chết giữa chừng cũng không sao nữa. Một việc chạy mỗi phút sẽ tìm những dòng “đang trả” quá lâu và hỏi lại y như vậy.

! Đừng tạo khoá mới khi chưa rõ kết quả của khoá cũ. Khoá mới là một lần trừ tiền mới.`],
      v: seq('Ghi trước, gọi sau', 'app=App api=Server db=Database pay=Cổng_thanh_toán', {
        'Suôn sẻ': [['1>2 data đang trả, khoá k1', 'Server ghi ý định trước.', [['Dòng k1', 'đang trả']]], ['1>3 ask trừ 120.000, k1', 'Rồi mới gọi cổng thanh toán, kèm khoá k1.', [['Dòng k1', 'đang trả']]], ['3>1 ans đã trừ', 'Bên đó báo xong.', [['Dòng k1', 'đang trả'], ['Đã trừ', '120.000']]], ['1>2 data đã trả', 'Server đổi trạng thái và ghi đơn trong một transaction.', [['Dòng k1', 'đã trả', 1], ['Đã trừ', '120.000']]]],
        'Mất câu trả lời': [['1>3 ask trừ 120.000, k1', 'Dòng k1 đã nằm trong database từ trước.', [['Dòng k1', 'đang trả']]], ['3x1 ans đã trừ', 'Câu trả lời rơi mất.', [['Dòng k1', 'đang trả'], ['Đã trừ', '120.000']]], ['1>2 data chưa rõ', 'Hết giờ chờ, server ghi là chưa rõ chứ không đoán.', [['Dòng k1', 'chưa rõ'], ['Đã trừ', '120.000']]], ['1>3 ask trừ 120.000, k1', 'Hỏi lại bằng đúng khoá k1.', [['Dòng k1', 'chưa rõ'], ['Đã trừ', '120.000']]], ['3>1 ans đã trừ lúc nãy', 'Bên kia nhận ra khoá cũ nên không trừ thêm.', [['Dòng k1', 'đã trả', 1], ['Đã trừ', 'vẫn 120.000', 1]]]],
        'Server chết': [['1>2 data đang trả, khoá k1', 'Ý định đã được ghi lại.', [['Dòng k1', 'đang trả']]], ['1>3 ask trừ 120.000, k1', 'Gọi xong thì server tắt.', [['Dòng k1', 'đang trả'], ['Đã trừ', '120.000']]], ['2>1 data dòng k1 đã 2 phút', 'Một server khác quét thấy dòng k1 đang trả quá lâu.', [['Dòng k1', 'đang trả'], ['Đã trừ', '120.000']]], ['1>3 ask trừ 120.000, k1', 'Nó hỏi lại bằng khoá k1.', [['Dòng k1', 'đang trả'], ['Đã trừ', '120.000']]], ['1>2 data đã trả', 'Đơn 88 được tạo, dù muộn hai phút.', [['Dòng k1', 'đã trả', 1], ['Đã trừ', '120.000']]]] }) },
    { t: 'Cổng thanh toán tự báo lại cho server', s: 'Webhook', g: 'c', src: ['st-webhook', 'st-asyncpay', 'chay'], new: { webhook: 'Địa chỉ trên server của bạn mà hệ thống khác gọi tới khi bên họ có chuyện mới.' }, d: [`
Nhiều cách trả tiền không có kết quả ngay. Chuyển khoản hay quét mã thì khách còn phải mở app ngân hàng, có khi vài phút sau mới xong. Server không thể đứng đợi. Thay vào đó bạn đưa cho cổng thanh toán một địa chỉ, lúc nào có kết quả thì họ gọi tới đó. Địa chỉ như vậy gọi là **webhook**.

Địa chỉ này mở ra Internet, nên ai cũng gọi được, kể cả người muốn tự báo là mình đã trả tiền. Vì thế mỗi tin phải kèm một **chữ ký**, tính từ nội dung tin và một khoá bí mật chỉ hai bên biết. Server tự tính lại rồi so:`, sh({ title: 'Sửa một con số là chữ ký khác hẳn', run: `cổng gửi kèm:  30efafd6b524c1ca
server tự tính: 30efafd6b524c1ca
tin bị sửa:    6082d21371c7094f` })`
secret='khoa-bi-mat'
sign() {
  printf '%s' "$1" |
    openssl dgst -sha256 -hmac "$secret" -r | cut -c1-16
}

body='{"id":"tin-1","order":88,"amount":120000}'
echo "cổng gửi kèm:  $(sign "$body")"
echo "server tự tính: $(sign "$body")"

# kẻ xấu sửa số tiền nhưng không có khoá bí mật
fake='{"id":"tin-1","order":88,"amount":1000}'
echo "tin bị sửa:    $(sign "$fake")"`, `
Chữ ký đúng rồi vẫn còn ba điều phải lo:

- **Một tin có thể tới nhiều lần.** Stripe gửi lại suốt ba ngày cho tới khi server trả 200. Ghi mã tin đã xử lý vào một bảng không cho trùng, gặp lại thì bỏ qua.
- **Tin tới không theo thứ tự.** Bảng trạng thái ở bước trước lo việc này, vì chuyển sai chiều là bị bỏ qua.
- **Phải trả lời nhanh.** Cất tin vào database, trả 200, rồi để worker xử lý sau (chương 31). Làm hết mọi việc mới trả lời thì bên kia tưởng hỏng và gửi lại.

@ App cũng nhận được kết quả từ bộ thư viện của cổng thanh toán, và thường nhận trước server. Hãy coi đó là lời gợi ý để đi hỏi server, đừng tự mở khoá món hàng. Khách có thể tắt app ngay sau khi trả, và lúc đó chỉ còn webhook là kể lại được chuyện đã xảy ra.`],
      v: seq('Tin báo tới webhook', 'pay=Cổng_thanh_toán api=Server db=Database', {
        'Bình thường': [['0>1 data tin-1, đơn 88 đã trả', 'Khách vừa trả xong ở app ngân hàng.', [['Đơn 88', 'chờ trả']]], ['1 amber chữ ký đúng', 'Server tính lại chữ ký, thấy khớp.', [['Đơn 88', 'chờ trả']]], ['1>2 data cất tin-1', 'Cất tin vào bảng trước khi làm gì khác.', [['Đơn 88', 'chờ trả']]], ['1>0 ans 200', 'Trả lời ngay, chưa cần xử lý xong.', [['Đơn 88', 'chờ trả']]], ['2 amber worker đổi trạng thái', 'Một giây sau đơn được đánh dấu đã trả.', [['Đơn 88', 'đã trả', 1]]]],
        'Tới hai lần': [['0>1 data tin-1, đơn 88 đã trả', 'Lần trước server trả lời chậm quá.', [['Đơn 88', 'đã trả']]], ['1>2 bad tin-1 có rồi', 'Bảng không cho hai tin trùng mã.', [['Đơn 88', 'đã trả']]], ['1>0 ans 200', 'Vẫn trả 200 để bên kia thôi gửi. Không làm gì thêm.', [['Đơn 88', 'đã trả'], ['Số lần cộng điểm', '1', 1]]]],
        'Tin giả': [['0>1 bad đơn 88 đã trả', 'Có người tự gửi một tin tới địa chỉ này.', [['Đơn 88', 'chờ trả']]], ['1 bad chữ ký sai', 'Họ không có khoá bí mật nên chữ ký không khớp.', [['Đơn 88', 'chờ trả']]], ['1>0 bad 400', 'Server từ chối, không đụng tới đơn.', [['Đơn 88', 'chờ trả', 1]]]] }) },
    { t: 'Hỏng giữa chừng thì làm ngược lại từng bước', s: 'Hoàn lại từng bước', g: 'c', src: ['az-saga', 'cam-ds', 'chay'], new: { saga: 'Chia một việc lớn thành nhiều bước nhỏ, bước nào cũng có sẵn việc làm ngược lại để dùng khi hỏng giữa chừng.', 'two-phase commit': 'Cách để nhiều database cùng ghi hoặc cùng huỷ, bằng cách bắt tất cả giữ khoá và đợi một máy điều phối.', 'orchestration, choreography': 'Hai cách chạy một saga: có một nơi ra lệnh từng bước, hoặc mỗi phần tự làm khi nghe tin của phần khác.' }, d: [`
Đơn 88 đã giữ một lượt voucher, đã trừ tiền, rồi quán báo hết món. Transaction thì chỉ cần huỷ là như chưa có gì. Còn ở đây ba việc nằm ở ba nơi, nên phải **làm ngược lại từng việc đã làm**, từ việc gần nhất:`, swift({ title: 'Làm lần lượt, hỏng thì đi ngược lại', run: `giữ voucher
trừ 120.000
hỏng ở bước: quán nhận đơn
   hoàn 120.000
   trả lại lượt voucher` })`
struct Step {
    let name: String, undo: String
    var fails = false
}

func run(_ steps: [Step]) {
    var done: [Step] = []
    for step in steps {
        if step.fails {
            print("hỏng ở bước:", step.name)
            // làm ngược lại, từ việc gần nhất
            for old in done.reversed() {
                print("  ", old.undo)
            }
            return
        }
        print(step.name)
        done.append(step)
    }
    print("xong cả đơn")
}

run([
    Step(name: "giữ voucher", undo: "trả lại lượt voucher"),
    Step(name: "trừ 120.000", undo: "hoàn 120.000"),
    Step(name: "quán nhận đơn", undo: "báo quán bỏ đơn",
         fails: true),
])`, `
Cách làm này gọi là **saga**. Hoàn tiền không phải là xoá đi lần trừ. Trên sao kê của An sẽ có hai dòng, một dòng trừ và một dòng hoàn. Vì vậy khi thiết kế saga cần để ý ba điều:

- Việc dễ quay lại thì làm trước, việc khó quay lại để sau. Giữ voucher trước, trừ tiền sau.
- Có một bước mà **qua rồi thì không quay lại nữa**, ở đây là lúc quán bắt đầu nấu. Sau bước đó, việc nào hỏng thì phải làm lại tới khi được.
- Chính việc hoàn cũng có thể hỏng, nên nó phải nằm trong hàng đợi và làm lại được nhiều lần.

Để một nơi đứng ra chỉ huy từng bước thì gọi là **orchestration**, còn mỗi phần tự nghe tin rồi tự làm thì gọi là **choreography**. Với chuyện tiền bạc nên chọn cách đầu, vì luôn có một chỗ để hỏi đơn 88 đang ở bước nào.

! **Two-phase commit** nghe có vẻ gọn hơn, vì mọi database cùng ghi hoặc cùng huỷ. Nhưng trong lúc đợi thì nơi nào cũng phải giữ khoá, máy điều phối mà chết thì tất cả đứng im, và ngân hàng thì không đời nào cho bạn giữ khoá trong sổ của họ.

~ Kiện hàng đi qua ba trạm rồi trạm cuối không giao được. Không ai xoá được chuyện nó đã từng được gửi. Nó đi ngược lại từng trạm về tay người gửi, và sổ của trạm nào cũng ghi đủ hai chiều.`],
      v: strips('Đơn 88 đi qua ba nơi', 'Voucher Tiền_của_An Quán', {
        'Trôi chảy': [['Giữ voucher trước, vì trả lại rất dễ.', ['+giữ_1_lượt', '', ''], [['An mất', '0 đồng']]], ['Rồi mới trừ tiền.', ['giữ_1_lượt', '+trừ_120k', ''], [['An mất', '120.000']]], ['Quán nhận và bắt đầu nấu. Từ đây không quay lại nữa.', ['giữ_1_lượt', 'trừ_120k', '+nhận_đơn'], [['An mất', '120.000'], ['An có', 'một tô phở', 1]]]],
        'Quán từ chối': [['Voucher đã giữ, tiền đã trừ.', ['giữ_1_lượt', 'trừ_120k', ''], [['An mất', '120.000']]], ['Quán báo hết món.', ['giữ_1_lượt', 'trừ_120k', '!hết_món'], [['An mất', '120.000']]], ['Làm ngược lại từ việc gần nhất, nên hoàn tiền trước.', ['giữ_1_lượt', 'trừ_120k +hoàn_120k', 'hết_món'], [['An mất', '0 đồng']]], ['Rồi trả lại lượt voucher. Sổ vẫn còn đủ mọi dòng.', ['giữ_1_lượt +trả_lại', 'trừ_120k hoàn_120k', 'hết_món'], [['An mất', '0 đồng', 1], ['Voucher', 'dùng lại được', 1]]]],
        'Hoàn tiền bị lỗi': [['Quán báo hết món, nhưng ngân hàng đang bảo trì.', ['giữ_1_lượt', 'trừ_120k !hoàn_lỗi', 'hết_món'], [['An mất', '120.000']]], ['Việc hoàn nằm trong hàng đợi nên lát sau được làm lại, với đúng khoá cũ.', ['giữ_1_lượt', 'trừ_120k !hoàn_lỗi !hoàn_lỗi', 'hết_món'], [['An mất', '120.000']]], ['Lần thứ ba thì được. Trong lúc đó app nói với An là tiền đang được hoàn.', ['giữ_1_lượt +trả_lại', 'trừ_120k !hoàn_lỗi !hoàn_lỗi +hoàn_120k', 'hết_món'], [['An mất', '0 đồng', 1]]]] }) },
    { t: 'So sổ của mình với sổ ngân hàng mỗi ngày', s: 'Đối chiếu', g: 'm', src: ['st-ledger', 'st-lowlevel', 'owasp', 'chay'], new: { ledger: 'Sổ ghi mọi lần tiền di chuyển, chỉ thêm dòng mới chứ không sửa hay xoá dòng cũ.', reconciliation: 'Đối chiếu sổ của mình với sổ của bên kia để tìm những khoản không khớp.' }, d: [`
Làm đúng cả ba bước trên thì vẫn có khoản lệch. Một webhook không tới, một người sửa nhầm bằng tay, một lần ngân hàng gửi sai. Nên hệ thống nào dính tới tiền cũng có một việc chạy mỗi ngày để **đối chiếu**, tiếng Anh là **reconciliation**. Cổng thanh toán gửi danh sách các khoản họ đã thu, bạn đem so với sổ của mình:`, pg({ title: 'Đơn nào có hai sổ không khớp?', run: `88 | 120000 | 240000
90 | 45000 | 0
91 | 0 | 70000` })`
CREATE TABLE ours (order_id int, amount int);
CREATE TABLE bank (order_id int, amount int);
INSERT INTO ours VALUES
    (87, 90000), (88, 120000), (90, 45000);
INSERT INTO bank VALUES
    (87, 90000), (88, 120000), (88, 120000),
    (91, 70000);

WITH o AS (
    SELECT order_id, sum(amount) AS total
    FROM ours GROUP BY order_id
), b AS (
    SELECT order_id, sum(amount) AS total
    FROM bank GROUP BY order_id
)
-- đơn, số tiền trong sổ mình, số tiền trong sổ ngân hàng
SELECT order_id, coalesce(o.total, 0), coalesce(b.total, 0)
FROM o FULL JOIN b USING (order_id)
WHERE o.total IS DISTINCT FROM b.total
ORDER BY order_id;`, `
Ba dòng là ba kiểu lệch khác nhau. Đơn 88 bị trừ hai lần nên phải hoàn một lần. Đơn 90 thì mình tưởng đã thu mà ngân hàng không có, quán đã nấu rồi nên công ty chịu lỗ. Đơn 91 thì ngân hàng đã thu mà mình không có đơn, phải tìm xem tiền của ai.

Muốn so được thì sổ của mình phải đáng tin. Đừng lưu một ô “số dư” rồi sửa đi sửa lại. Hãy dùng một **ledger**, mỗi lần tiền di chuyển là thêm dòng mới, và tổng của một lần di chuyển luôn bằng 0. An mất 120.000 thì quán được 96.000 và app được 24.000. Hoàn tiền cũng là thêm dòng. Sổ của Stripe nhận khoảng năm tỷ sự kiện mỗi ngày, và không dòng nào được sửa hay xoá.

! Dữ liệu từ bên thứ ba cũng phải kiểm tra như dữ liệu từ app. Một tin “đã trả” có chữ ký đúng nhưng số tiền là 1.000 đồng cho đơn 120.000 đồng thì không được nhận.`],
      v: strips('Đối chiếu cuối ngày', 'Sổ_của_app Sổ_ngân_hàng Phải_làm', [
        ['Hai sổ đặt cạnh nhau, xếp theo mã đơn.', ['đơn_87 đơn_88 đơn_90', 'đơn_87 đơn_88_×2 đơn_91', ''], [['Khoản lệch', 'chưa biết']]],
        ['Đơn 87 có ở cả hai bên, số tiền bằng nhau. Bỏ qua.', ['=đơn_87 đơn_88 đơn_90', '=đơn_87 đơn_88_×2 đơn_91', ''], [['Khoản lệch', '0']]],
        ['Đơn 88 bị ngân hàng thu hai lần.', ['đơn_87 =đơn_88 đơn_90', 'đơn_87 !đơn_88_×2 đơn_91', '+hoàn_một_lần'], [['Khoản lệch', '1']]],
        ['Đơn 90 có trong sổ của app mà ngân hàng không hề thu.', ['đơn_87 đơn_88 !đơn_90', 'đơn_87 đơn_88_×2 đơn_91', 'hoàn_một_lần +hỏi_lại_cổng'], [['Khoản lệch', '2']]],
        ['Đơn 91 thì ngược lại, có tiền mà không có đơn.', ['đơn_87 đơn_88 đơn_90', 'đơn_87 đơn_88_×2 !đơn_91', 'hoàn_một_lần hỏi_lại_cổng +tìm_khách'], [['Khoản lệch', '3', 1]]]]) },
    { t: 'App nói gì khi chưa biết tiền đã đi hay chưa', s: 'Màn hình trả tiền', g: 'm', src: ['st-asyncpay', 'st-lowlevel', 'st-idem'], d: [`
Người dùng tha thứ cho việc phải đợi, nhưng rất khó tha thứ khi app báo sai về tiền. Màn hình trả tiền vì vậy cần bốn trạng thái chứ không phải hai:

${grid('Server biết|App hiện|Khách làm được gì', [
  ['**Đang trả**, dưới 30 giây', 'Đang xác nhận với ngân hàng', 'Đợi, hoặc rời đi mà không mất gì'],
  ['**Chưa rõ**, quá 30 giây', 'Chưa có kết quả. Đừng trả lại, chúng tôi sẽ báo bạn', 'Xem đơn, gọi hỗ trợ. Nút Trả bị khoá'],
  ['**Đã trả**', 'Đã trả 120.000 đồng, lúc 12:03', 'Theo dõi đơn'],
  ['**Không trả được**', 'Thẻ hết hạn, chưa trừ đồng nào', 'Chọn cách trả khác']], 'Bốn trạng thái của một lần trả tiền và điều app nên hiện')}

Vài điều làm khác đi so với màn hình thường:

- Nút Trả chỉ mở lại khi **server chắc chắn** lần trước không trừ được đồng nào. Lần trả sau mới dùng khoá mới.
- Khách quay lại từ app ngân hàng qua một đường link. Đừng tin chữ «status=success» trong link đó, vì ai cũng gõ ra được. App hỏi server rồi mới hiện kết quả.
- Trạng thái nằm trong kho của máy và trên server, nên khách tắt app, đổi máy rồi mở lại vẫn thấy đúng. Khi có kết quả thì gửi thêm một push.
- Đơn chờ trả tiền quá 15 phút thì server tự huỷ. Nếu tiền tới sau lúc đó, server thấy đơn đã huỷ nên hoàn lại ngay, và app nói rõ là đang hoàn.

Số thẻ thì để form của cổng thanh toán nhận thẳng. App và server của bạn chỉ cầm một mã thay cho tấm thẻ, không bao giờ chạm tới dãy số thật.

# App chỉ nhận tiền mặt lúc giao thì phần lớn chương này chưa cần tới. Khi bắt đầu, hãy dùng sẵn cổng thanh toán và trang trả tiền của họ, đừng tự viết. Phần không bỏ qua được dù app nhỏ tới đâu là khoá chống trừ hai lần và việc đối chiếu mỗi ngày, làm bằng tay cũng được.`],
      v: ['decide', { title: 'Khách vừa quay lại app, màn hình hiện gì?', nodes: {
        start: { q: 'Server đã biết kết quả của lần trả này chưa?', y: 'known', n: 'wait' },
        known: { q: 'Kết quả có phải là đã trừ tiền?', y: 'paid', n: 'failed' },
        wait: { q: 'Đã đợi quá 30 giây chưa?', y: 'unknown', n: 'spin' },
        paid: { r: 'Đã trả 120.000 đồng', d: 'Hiện số tiền và giờ trả, rồi chuyển sang theo dõi đơn. Nên có biên nhận để khách xem lại sau.' },
        failed: { r: 'Chưa trừ đồng nào, chọn cách khác', d: 'Nói rõ là chưa mất tiền, kèm lý do mà khách sửa được, như thẻ hết hạn. Lần bấm sau dùng một khoá mới.' },
        unknown: { r: 'Chưa có kết quả, đừng trả lại', d: 'Khoá nút Trả, cho khách rời màn hình, và báo bằng push khi server biết. Nói thật là chưa biết vẫn hơn là đoán sai.' },
        spin: { r: 'Đang xác nhận với ngân hàng', d: 'Hỏi lại server mỗi vài giây. Khách tắt app thì cũng không sao, vì server tự đi hỏi cổng thanh toán.' } } }] }],
  quiz: [
    { q: 'Server gọi cổng thanh toán để trừ 120.000 đồng rồi đợi 30 giây mà không thấy trả lời. Nên ghi lần trả này là gì, và làm gì tiếp?', a: ['“Chưa rõ”, rồi hỏi lại bằng đúng idempotency key cũ', '“Không trả được”, rồi mời khách bấm trả lần nữa', '“Đã trả”, rồi hoàn lại tiền nếu sau này thấy sai'], c: 0, g: 0, at: 2, w: 'Im lặng không nói lên điều gì về số tiền. Ghi là hỏng thì khách bấm lại và bị trừ hai lần, ghi là đã trả thì quán nấu một tô phở không ai trả tiền. Khoá cũ cho phép hỏi lại bao nhiêu lần cũng được.' },
    { q: 'Đơn đã giữ voucher và trừ tiền, rồi quán báo hết món. Hệ thống nên làm gì với phần tiền?', a: ['Xoá dòng trừ tiền để sổ sách trở về như cũ', 'Đợi cuối ngày đối chiếu rồi mới xử lý một thể', 'Thêm một dòng hoàn tiền, hỏng thì tự làm lại'], c: 2, g: 1, at: 4, w: 'Tiền đã rời tài khoản khách nên xoá dòng trong sổ của mình chẳng trả lại được đồng nào, mà còn làm mất dấu. Việc hoàn nằm trong hàng đợi thì ngân hàng có đang bảo trì cũng không sao, lát sau nó được làm lại.' },
    { q: 'Khách trả xong ở app ngân hàng và được đưa về app của bạn qua một link có ghi «status=success». App nên làm gì?', a: ['Hiện “đã trả”, vì link do app ngân hàng mở', 'Hỏi server trạng thái trả tiền của đơn này', 'Gửi lại lời gọi trả tiền để chắc là đã trừ'], c: 1, g: 2, at: 6, w: 'Link chỉ là một dòng chữ mà ai cũng gõ ra được, nên dùng nó để biết là đã đến lúc hỏi server thôi. Server nghe từ webhook có chữ ký. Gọi trả thêm lần nữa mà lỡ dùng khoá mới thì mất tiền hai lần.' },
    { q: 'Sáng nay việc đối chiếu báo ba khoản lệch: một khoản ngân hàng thu hai lần, một khoản app ghi đã thu mà ngân hàng không có, một khoản ngân hàng có mà app không có đơn. Với từng khoản, hãy đoán chuyện gì đã xảy ra và nói cách xử lý.', g: 1, at: 5, own: 'Khoản thu hai lần thường do ai đó gọi lại bằng một khoá mới khi chưa rõ kết quả của khoá cũ. Hoàn một lần, rồi sửa code để giữ nguyên khoá. Khoản app có mà ngân hàng không có thường do server đánh dấu đã trả quá sớm, chẳng hạn tin vào app thay vì webhook. Hỏi lại cổng bằng mã của lần trả đó, nếu đúng là chưa thu thì đơn đã giao phải chịu lỗ, và sửa chỗ đánh dấu. Khoản ngân hàng có mà app không có đơn thường do server chết trước khi ghi, hoặc tiền tới sau khi đơn đã bị huỷ. Tìm khách theo mã gửi kèm lúc gọi, rồi hoàn tiền hoặc dựng lại đơn. Cả ba lần sửa đều là thêm dòng vào sổ, không sửa dòng cũ.' },
    { q: 'Tin “đơn 88 đã trả” tới webhook hai lần, cách nhau một phút. Mỗi lần nhận tin, server lại cộng 12 điểm thưởng cho khách. Cần thêm gì?', old: 'hang-doi', at: 3, a: ['Trả về mã lỗi ở lần thứ hai để họ thôi gửi', 'Ghi lại mã tin đã xử lý, gặp lại thì bỏ qua', 'Chỉ nhận tin tới trong vòng một phút đầu tiên'], c: 1, w: 'Cùng một chuyện với worker làm một việc hai lần, nên cũng chữa bằng cách nhớ mã đã làm. Trả mã lỗi thì bên kia tưởng bạn chưa nhận được và càng gửi thêm.' }]
}
);


Object.assign(EX, {
'hang-doi': [
  ex('Bỏ những việc đã hết hạn', [EASY, 2], `
Worker vừa chạy lại sau 40 phút ngừng. Nó đang gửi hết mọi tin tồn, kể cả tin “shipper tới rồi” của nửa tiếng trước. Bạn sửa để worker bỏ qua việc đã quá hạn, và đếm xem đã bỏ bao nhiêu.`,
    'So «expires» của việc với giờ hiện tại trước khi làm.', `
Bỏ việc cũ vừa đỡ làm phiền khách, vừa giúp worker trả nợ nhanh hơn, đúng lúc nó đang cần. Con số đã bỏ cũng nên đưa lên bảng theo dõi. Ngày thường nó gần bằng 0, tăng vọt nghĩa là hàng đợi đang bị dồn.`, swift({ now: `gửi: hoá đơn 80
gửi: shipper tới, đơn 81
gửi: shipper tới, đơn 95` })`
struct Job { let what: String, expires: Int }

// giờ tính bằng phút, worker chạy lại ở phút 40
let now = 40
let jobs = [
    Job(what: "hoá đơn 80", expires: 1440),
    Job(what: "shipper tới, đơn 81", expires: 12),
    Job(what: "shipper tới, đơn 95", expires: 45),
]

for job in jobs {
    print("gửi:", job.what)
}`, swift({ run: `gửi: hoá đơn 80
gửi: shipper tới, đơn 95
bỏ 1 việc hết hạn` })`
struct Job { let what: String, expires: Int }

// giờ tính bằng phút, worker chạy lại ở phút 40
let now = 40
let jobs = [
    Job(what: "hoá đơn 80", expires: 1440),
    Job(what: "shipper tới, đơn 81", expires: 12),
    Job(what: "shipper tới, đơn 95", expires: 45),
]

var dropped = 0
for job in jobs {
    if job.expires < now {
        dropped += 1
        continue
    }
    print("gửi:", job.what)
}
print("bỏ \(dropped) việc hết hạn")`),
  ex('Cộng điểm một lần dù việc tới hai lần', [MID, 1], `
Hàng đợi vừa giao việc 88 hai lần. Hàm «handle» dưới đây cộng 5 điểm cho An mỗi lần được gọi, nên An có 110 điểm. Bạn sửa «handle» để lần thứ hai không cộng nữa. Bảng «done» đã có sẵn.`,
    'Lệnh «INSERT … ON CONFLICT DO NOTHING RETURNING job» chỉ trả về dòng khi ghi được dòng mới. Đặt nó trong «WITH» rồi cho «UPDATE» chạy khi có dòng đó.', `
Ghi số của việc và cộng điểm nằm trong cùng một câu lệnh, nên cũng cùng một transaction. Hoặc cả hai cùng xong, hoặc không có gì xảy ra. Tách thành hai lần gọi thì worker chết ở giữa lại sinh ra đúng cái lỗi đang sửa. Bảng «done» lớn dần theo thời gian, nên mỗi ngày xoá bớt những dòng cũ hơn thời gian hàng đợi còn có thể giao lại.`, pg({ now: 'An | 110' })`
CREATE TABLE points (customer text PRIMARY KEY, total int);
CREATE TABLE done (job int PRIMARY KEY);
INSERT INTO points VALUES ('An', 100);

CREATE FUNCTION handle(job_id int) RETURNS void
LANGUAGE sql AS $$
  UPDATE points SET total = total + 5
  WHERE customer = 'An';
$$;

DO $$ BEGIN
  perform handle(88);
  perform handle(88);
END $$;
SELECT customer, total FROM points;`, pg({ run: 'An | 105' })`
CREATE TABLE points (customer text PRIMARY KEY, total int);
CREATE TABLE done (job int PRIMARY KEY);
INSERT INTO points VALUES ('An', 100);

CREATE FUNCTION handle(job_id int) RETURNS void
LANGUAGE sql AS $$
  WITH new AS (
    INSERT INTO done VALUES (job_id)
    ON CONFLICT DO NOTHING RETURNING job
  )
  UPDATE points SET total = total + 5
  WHERE customer = 'An' AND EXISTS (SELECT FROM new);
$$;

DO $$ BEGIN
  perform handle(88);
  perform handle(88);
END $$;
SELECT customer, total FROM points;`),
  ex('Tự huỷ đơn chưa trả tiền sau 15 phút', [MID, 0], `
Mỗi đơn mới bỏ kèm một việc hẹn giờ vào bảng «jobs», chạy sau 15 phút. Câu lệnh dưới đây lấy mọi việc, kể cả việc chưa tới giờ, và huỷ cả đơn khách đã trả tiền. Bạn sửa để chỉ lấy việc đã tới giờ, và chỉ huỷ đơn còn «cho-tra-tien».`,
    'Thêm điều kiện «run_at <= now()» lúc lấy việc, và điều kiện về «state» lúc sửa đơn.', `
Lúc bỏ việc vào hàng đợi, bạn chưa biết 15 phút sau khách có trả tiền hay không. Vì vậy việc hẹn giờ nên mang nghĩa “tới giờ thì kiểm tra lại”, đừng mang nghĩa “tới giờ thì huỷ”. Điều kiện nằm ngay trong câu «UPDATE» nên khách có trả tiền đúng giây cuối thì đơn vẫn an toàn, và chương 34 sẽ nói kỹ vì sao.`, pg({ now: `87 | huy
88 | huy
89 | huy` })`
CREATE TABLE orders (id int PRIMARY KEY, state text);
CREATE TABLE jobs ("order" int, run_at timestamptz);
INSERT INTO orders VALUES
  (87, 'da-tra-tien'), (88, 'cho-tra-tien'), (89, 'cho-tra-tien');
INSERT INTO jobs VALUES
  (87, now() - interval '1 minute'),
  (88, now() - interval '1 minute'),
  (89, now() + interval '10 minutes');

WITH due AS (
  DELETE FROM jobs
  RETURNING "order"
)
UPDATE orders SET state = 'huy'
FROM due WHERE orders.id = due."order";

SELECT * FROM orders ORDER BY id;`, pg({ run: `87 | da-tra-tien
88 | huy
89 | cho-tra-tien` })`
CREATE TABLE orders (id int PRIMARY KEY, state text);
CREATE TABLE jobs ("order" int, run_at timestamptz);
INSERT INTO orders VALUES
  (87, 'da-tra-tien'), (88, 'cho-tra-tien'), (89, 'cho-tra-tien');
INSERT INTO jobs VALUES
  (87, now() - interval '1 minute'),
  (88, now() - interval '1 minute'),
  (89, now() + interval '10 minutes');

WITH due AS (
  DELETE FROM jobs WHERE run_at <= now()
  RETURNING "order"
)
UPDATE orders SET state = 'huy'
FROM due WHERE orders.id = due."order"
  AND state = 'cho-tra-tien';

SELECT * FROM orders ORDER BY id;`),
  ex('Đường đi của một tấm ảnh món ăn', [HARD, 0], `
Quán chụp món mới và bấm Lưu. Server phải tạo bốn cỡ ảnh, kiểm tra ảnh có hợp lệ không, rồi món mới hiện cho khách. Mỗi ảnh mất khoảng 4 giây xử lý. Có hôm đội kinh doanh đưa vào một lúc 3.000 quán, mỗi quán 40 món. Bạn vẽ đường đi của tấm ảnh từ app của quán tới app của khách, và nói rõ mỗi lúc quán nhìn thấy gì.`,
    'Hỏi xem quán cần thấy gì ngay, khách cần thấy gì, và ngày có 3.000 quán vào thì ai bị ảnh hưởng. Xem lại cả chương 14 và 15.', `
Một cách làm:

- **App tải ảnh thẳng lên kho tệp** bằng signed URL, rồi báo cho server “món 512 có ảnh mới”. Server ghi món ở trạng thái đang xử lý và bỏ một việc vào hàng đợi, cả hai trong cùng transaction.
- **Quán thấy ngay** tấm ảnh vừa chụp, lấy từ máy của họ, kèm dòng “đang xử lý, khách sẽ thấy sau ít phút”. Không có vòng quay nào chặn màn hình.
- **Worker** đổi cỡ ảnh. Tên tệp sinh ra từ mã món và cỡ ảnh, nên làm lại lần hai thì ghi đè đúng tệp cũ, không thừa rác.
- **Khách** chỉ thấy món khi mọi cỡ đã xong. Worker đổi trạng thái món ở bước cuối cùng.
- **Ngày có 3.000 quán.** Số ảnh là ${calc('3000 * 40', '120.000')}, cần ${calc('3000 * 40 * 4 / 3600', '133')} giờ của một worker. Chạy 20 worker thì gần ${calc('3000 * 40 * 4 / 3600 / 20', '6,7')} giờ. Đưa đợt này vào một hàng đợi riêng, ít gấp hơn, để quán đang sửa một món không phải xếp sau 120.000 ảnh.
- **Ảnh hỏng** thì thử ba lần rồi vào dead letter queue, và app của quán hiện “ảnh này không dùng được, chụp lại giúp nhé”.

Hai chỗ hay bị quên là việc làm lại phải vô hại, và một đợt việc lớn không được chặn những việc nhỏ hằng ngày.`),
],
'tach-khoi': [
  ex('Gỡ khối Voucher khỏi khối Giỏ hàng', [EASY, 2], `
Khối Giỏ hàng đang tự tạo «VoucherAPI», nên muốn kiểm thử là phải gọi mạng thật. Bạn thêm một lời khai ở giữa, để lúc kiểm thử lắp được một bản giả luôn giảm 10%.`,
    'Viết một «protocol» có hàm «percent(for:)», rồi đưa nó vào «Cart» qua hàm khởi tạo.', `
«Cart» giờ không biết voucher tới từ đâu, chỉ biết mình hỏi được phần trăm giảm giá. Kiểm thử chạy trong vài mili giây, không cần mạng, và đội Voucher đổi API thế nào cũng không làm «Cart» phải sửa. Đây là cách rẻ nhất để vẽ một ranh giới, làm được ngay hôm nay mà chưa cần tách ra khối riêng.`, swift({ now: 'phải trả: 70000' })`
struct VoucherAPI {
    // giả như đang gọi mạng thật
    func percent(for code: String) -> Int { 30 }
}

struct Cart {
    let total: Int
    func price(with code: String) -> Int {
        let api = VoucherAPI()
        return total * (100 - api.percent(for: code)) / 100
    }
}

let cart = Cart(total: 100_000)
print("phải trả:", cart.price(with: "TRUA30"))`, swift({ run: `phải trả: 70000
bản giả: 90000` })`
protocol Vouchers {
    func percent(for code: String) -> Int
}

struct VoucherAPI: Vouchers {
    // giả như đang gọi mạng thật
    func percent(for code: String) -> Int { 30 }
}

struct Cart {
    let total: Int
    let vouchers: any Vouchers
    func price(with code: String) -> Int {
        total * (100 - vouchers.percent(for: code)) / 100
    }
}

let cart = Cart(total: 100_000, vouchers: VoucherAPI())
print("phải trả:", cart.price(with: "TRUA30"))

struct TenPercent: Vouchers {
    func percent(for code: String) -> Int { 10 }
}
let test = Cart(total: 100_000, vouchers: TenPercent())
print("bản giả:", test.price(with: "GÌ CŨNG ĐƯỢC"))`),
  ex('Hệ mới hỏng thì quay về hệ cũ', [MID, 1], `
Phần tìm quán đã chuyển sang hệ mới, nhưng hệ mới vừa hỏng và khách không tìm được gì. Bạn sửa cổng vào để đếm số lỗi liên tiếp của từng phần, hỏng ba lần liền thì tự trả phần đó về hệ cũ.`,
    'Giữ một bảng đếm lỗi theo tên phần. Gọi được thì đặt về 0, hỏng thì cộng 1, đủ 3 thì xoá phần đó khỏi «moved».', `
Hai lần đầu khách vẫn gặp lỗi, từ lần thứ tư thì mọi người lại tìm được quán, mà không ai phải thức dậy lúc nửa đêm. Quay về được là nhờ hệ cũ vẫn đang chạy và còn đúng dữ liệu, nên đừng tắt nó ngay sau ngày chuyển. Cách ngắt mạch sau vài lần hỏng này sẽ gặp lại ở chương 37.`, swift({ now: `lần 1: lỗi
lần 2: lỗi
lần 3: lỗi
lần 4: lỗi
lần 5: lỗi` })`
struct Gateway {
    var moved: Set<String> = ["search"]

    mutating func call(_ part: String) -> String {
        moved.contains(part) ? newSystem(part) : "hệ cũ trả lời"
    }
    func newSystem(_ part: String) -> String { "lỗi" }
}

var gateway = Gateway()
for i in 1...5 { print("lần \(i):", gateway.call("search")) }`, swift({ run: `lần 1: lỗi
lần 2: lỗi
lần 3: lỗi
lần 4: hệ cũ trả lời
lần 5: hệ cũ trả lời` })`
struct Gateway {
    var moved: Set<String> = ["search"]
    var failures: [String: Int] = [:]

    mutating func call(_ part: String) -> String {
        guard moved.contains(part) else { return "hệ cũ trả lời" }
        let answer = newSystem(part)
        if answer == "lỗi" {
            failures[part, default: 0] += 1
            if failures[part]! >= 3 { moved.remove(part) }
        } else {
            failures[part] = 0
        }
        return answer
    }
    func newSystem(_ part: String) -> String { "lỗi" }
}

var gateway = Gateway()
for i in 1...5 { print("lần \(i):", gateway.call("search")) }`),
  ex('Tách hay chưa tách', [HARD, 0], `
Một app giao đồ ăn khác có 45 người viết server, chia thành bảy nhóm, cùng sửa một chương trình. Tuần nào cũng phát hành vào thứ Năm, tháng vừa rồi hai lần phải dừng vì lỗi ở phần báo cáo. Riêng phần xử lý ảnh chiếm nửa số CPU của cả 20 máy. Sếp hỏi bạn có nên chuyển sang microservices không. Bạn trả lời thế nào, và làm gì trước?`,
    'Đừng trả lời có hoặc không cho cả hệ thống. Tìm xem khối nào đang gây ra chuyện gì, và tách riêng khối đó thì được lợi gì.', `
Một cách làm:

- **Có lý do thật để tách**, nhưng chỉ cho vài khối. Bảy nhóm đang phải đợi nhau, và có hai chuyện chỉ rõ thủ phạm.
- **Phần ảnh tách trước.** Nó cần nhiều CPU, không dính tới tiền, và vốn đã chạy phía sau qua hàng đợi (chương 31). Đưa ra riêng thì mười máy còn lại phục vụ khách nhẹ hơn hẳn, và phần ảnh tự thêm bớt máy.
- **Phần báo cáo tách tiếp theo**, vì nó làm hỏng ngày phát hành của mọi người. Cho nó đọc từ một bản chép riêng, không đọc thẳng bảng đơn hàng.
- **Đơn hàng và thanh toán để lại một khối.** Hai phần này cần chung transaction, tách ra là phải làm từng bước rồi hoàn lại khi hỏng (chương 35), mà chưa được lợi gì.
- **Trong lúc đó**, chia khối bên trong chương trình còn lại, cấm đọc bảng của nhau, và cho mỗi nhóm bật tắt tính năng của mình bằng cờ (chương 42) để một nhóm sai không chặn sáu nhóm kia.
- **App không phải đổi gì** nếu mọi thứ đi qua một cổng vào. Việc đầu tiên thật ra là dựng cái cổng đó.

Người chấm muốn nghe bạn gắn từng khối được tách với một chuyện khó chịu cụ thể, và nói được khối nào không nên tách.`),
],
'khop-nhau': [
  ex('Đơn hàng không được đi lùi', [EASY, 0], `
App hỏi trạng thái đơn 88 mỗi vài giây, và mỗi lần có thể rơi vào một bản sao khác. Khách thấy đơn đang giao bỗng quay lại đang nấu rồi hốt hoảng gọi tổng đài. Hãy sửa để màn hình chỉ đi tới.`,
    'Mỗi câu trả lời có số phiên bản. So với bản đang hiện, nhỏ hơn hoặc bằng thì bỏ qua.', `
Bản sao thứ hai chép chậm hơn nên trả lời bản số 3 sau khi app đã thấy bản số 4. App không cần biết máy nào nhanh máy nào chậm, chỉ cần so số. Đây là cách rẻ nhất để có mức “không đi lùi” mà không phải bắt server đọc máy chính.`, swift({ now: `màn hình: đang nấu
màn hình: đang giao
màn hình: đang nấu
màn hình: đã tới` })`
struct Order { let version: Int, state: String }

let answers = [
    Order(version: 3, state: "đang nấu"),
    Order(version: 4, state: "đang giao"),
    Order(version: 3, state: "đang nấu"),
    Order(version: 5, state: "đã tới"),
]

var shown = Order(version: 0, state: "")
for answer in answers {
    shown = answer
    print("màn hình:", shown.state)
}`, swift({ run: `màn hình: đang nấu
màn hình: đang giao
màn hình: đã tới` })`
struct Order { let version: Int, state: String }

let answers = [
    Order(version: 3, state: "đang nấu"),
    Order(version: 4, state: "đang giao"),
    Order(version: 3, state: "đang nấu"),
    Order(version: 5, state: "đã tới"),
]

var shown = Order(version: 0, state: "")
for answer in answers {
    guard answer.version > shown.version else { continue }
    shown = answer
    print("màn hình:", shown.state)
}`),
  ex('Chỉ tin khi quá nửa số máy trả lời', [MID, 2], `
Ba máy cùng giữ số lượt voucher, lần ghi nào cũng đợi hai máy. Hàm «ask» đang lấy câu trả lời đầu tiên nhận được, nên có lúc báo còn lượt trong khi đã hết. Sửa để nó chờ đủ quá nửa số máy rồi lấy bản mới nhất, còn không đủ thì nói thẳng là chưa chắc.`,
    'Đếm số câu trả lời khác «nil», rồi so với một nửa của «replies.count». Trong những câu nhận được thì lấy câu có «version» lớn nhất.', `
Lần hỏi đầu tiên có hai máy trả lời, một cũ một mới, và bản mới thắng. Ở lần cuối chỉ còn một máy sống, nên hàm trả về «unsure» chứ không đoán. App nhận được câu đó thì hiện “chưa kiểm tra được, thử lại sau”, vì báo còn lượt rồi lại thu hồi thì khách bực hơn nhiều.`, swift({ now: `left(1)
left(0)
left(1)` })`
struct Reply { let version: Int, left: Int }
enum Answer { case left(Int), unsure }

// nil là máy không trả lời
func ask(_ replies: [Reply?]) -> Answer {
    let first = replies.compactMap { $0 }.first!
    return .left(first.left)
}

let old = Reply(version: 7, left: 1)
let new = Reply(version: 8, left: 0)
print(ask([old, new, nil]))
print(ask([new, new, old]))
print(ask([old, nil, nil]))`, swift({ run: `left(0)
left(0)
unsure` })`
struct Reply { let version: Int, left: Int }
enum Answer { case left(Int), unsure }

// nil là máy không trả lời
func ask(_ replies: [Reply?]) -> Answer {
    let got = replies.compactMap { $0 }
    guard got.count > replies.count / 2,
          let newest = got.max(by: { $0.version < $1.version })
    else { return .unsure }
    return .left(newest.left)
}

let old = Reply(version: 7, left: 1)
let new = Reply(version: 8, left: 0)
print(ask([old, new, nil]))
print(ask([new, new, old]))
print(ask([old, nil, nil]))`),
  ex('Đặt năm máy ở đâu', [HARD, 2], `
Nhóm bạn chạy một cụm etcd năm máy, ba máy ở trung tâm dữ liệu A và hai máy ở trung tâm B. Sếp hỏi nếu một trung tâm mất điện hoàn toàn thì cụm còn chạy không, và muốn chịu được mất bất kỳ trung tâm nào thì phải đặt lại thế nào. Bạn trả lời ra sao?`,
    'Quá nửa của năm là ba. Thử cho từng trung tâm mất điện rồi đếm số máy còn lại.', `
Một cách làm:

- **Mất B** thì còn ba máy ở A, vẫn quá nửa nên cụm chạy tiếp.
- **Mất A** thì còn hai máy ở B, chưa quá nửa. Cụm ngừng nhận ghi, dù hai máy đó hoàn toàn khoẻ mạnh.
- **Chia lại thành hai và ba** chỉ đổi chỗ yếu từ A sang B. Có hai trung tâm thì luôn có một nơi giữ quá nửa, mất nơi đó là dừng.
- **Phải có nơi thứ ba.** Chia hai, hai, một. Mất nơi nào cũng còn ít nhất ba máy. Nơi thứ ba chỉ cần một máy nhỏ, nhưng phải có nguồn điện và đường mạng riêng.
- **Cái giá** là mỗi lần ghi phải đợi ít nhất một máy ở trung tâm khác xác nhận. Ba nơi nên cách nhau chừng vài chục cây số, để đường dây chỉ mất chưa tới 1 ms mỗi lượt.

Người chấm muốn thấy bạn đếm được quá nửa tính trên tổng số máy, không phải trên số máy còn sống.`),
  ex('Đứt cáp giữa hai nước', [HARD, 1], `
App chạy ở Việt Nam và Singapore, mỗi nước một trung tâm dữ liệu. Cáp giữa hai nơi đứt 40 phút. Với năm việc sau, hãy chọn giữ cho khớp hay giữ cho chạy, và nói app hiện gì: xem menu, đặt đơn ở quán trong nước, dùng voucher chung cho cả hai nước, đổi mật khẩu, chấm sao cho quán.`,
    'Hỏi từng việc: nếu hai bên cùng làm mà không biết nhau thì sau đó gộp lại được không, và sai thì mất gì.', `
Một cách làm:

- **Xem menu** thì giữ cho chạy. Bản cũ 40 phút vẫn dùng được, app không cần nói gì. Giá sẽ được tính lại lúc đặt.
- **Đặt đơn ở quán trong nước** thì giữ cho chạy, và thật ra không phải hy sinh gì. Nếu đơn của nước nào có bản chính nằm ngay ở nước đó thì cáp đứt không ảnh hưởng. Đây là lý do nên chia dữ liệu theo nước.
- **Voucher dùng chung** thì giữ cho khớp, app hiện “chưa dùng được voucher lúc này, bạn có muốn đặt không kèm voucher?”. Cách khác là chia trước số lượt cho mỗi nước, để lúc đứt cáp nơi nào cũng trừ được phần của mình.
- **Đổi mật khẩu** thì giữ cho khớp. Bên kia chưa biết mà vẫn nhận mật khẩu cũ là một lỗ hổng.
- **Chấm sao** thì giữ cho chạy. Gộp lại sau chỉ là cộng hai danh sách, và trễ 40 phút chẳng ai biết.

Người chấm muốn thấy bạn chọn riêng cho từng việc, và nghĩ ra cách chia dữ liệu để khỏi phải chọn.`),
],
'tranh-nhau': [
  ex('Voucher còn đúng một lượt', [EASY, 0], `
Hai khách cùng dùng voucher «TRUA30» khi chỉ còn một lượt. Cả hai câu lệnh đều chạy thành công và số lượt xuống âm. Hãy sửa hai câu lệnh trừ lượt, và thêm một luật vào bảng để số lượt không bao giờ xuống dưới 0.`,
    'Thêm điều kiện «left > 0» vào lệnh sửa. Luật của bảng viết là «CHECK (left >= 0)».', `
Khách thứ hai nhận về 0 dòng nên server biết là đã hết lượt. Phần «CHECK» không dùng tới trong ví dụ này. Nó nằm đó để chặn người viết thêm một lệnh khác vào năm sau mà quên điều kiện.`, pg({ now: `A: UPDATE 1
B: UPDATE 1
B: -1` })`
CREATE TABLE vouchers (code text, left_uses int);
INSERT INTO vouchers VALUES ('TRUA30', 1);

-- máy A
UPDATE vouchers SET left_uses = left_uses - 1
WHERE code = 'TRUA30';
-- máy B
UPDATE vouchers SET left_uses = left_uses - 1
WHERE code = 'TRUA30';
SELECT left_uses FROM vouchers;`, pg({ run: `A: UPDATE 1
B: UPDATE 0
B: 0` })`
CREATE TABLE vouchers (
    code text PRIMARY KEY,
    left_uses int CHECK (left_uses >= 0)
);
INSERT INTO vouchers VALUES ('TRUA30', 1);

-- máy A
UPDATE vouchers SET left_uses = left_uses - 1
WHERE code = 'TRUA30' AND left_uses > 0;
-- máy B
UPDATE vouchers SET left_uses = left_uses - 1
WHERE code = 'TRUA30' AND left_uses > 0;
SELECT left_uses FROM vouchers;`),
  ex('Đấu giá, lần trả giá tới muộn', [MID, 0], `
App thêm phần đấu giá một bữa tối với đầu bếp. An trả 120, Bảo trả 150, nhưng lời gọi của An bị kẹt mạng nên tới server sau. Giá đang bị kéo tụt từ 150 về 120. Sửa để giá chỉ có thể đi lên, và cho biết ai đang dẫn đầu.`,
    'Lệnh sửa chỉ được chạy khi giá mới cao hơn giá đang có trong bảng.', `
Lệnh của An sửa 0 dòng, và server trả 409 kèm giá hiện tại để app hiện “đã có người trả 150”. Cách này không cần biết ai bấm trước theo đồng hồ, vì chỉ có mức giá là quyết định. Mọi lần trả giá vẫn nên được ghi thêm vào một bảng riêng, để sau này có ai khiếu nại thì còn xem lại được.`, pg({ now: `B: UPDATE 1
A: UPDATE 1
A: An | 120` })`
CREATE TABLE auctions (id int, bidder text, price int);
INSERT INTO auctions VALUES (1, 'Chưa có ai', 100);

-- máy B
UPDATE auctions SET bidder = 'Bảo', price = 150
WHERE id = 1;
-- máy A
UPDATE auctions SET bidder = 'An', price = 120
WHERE id = 1;
SELECT bidder, price FROM auctions;`, pg({ run: `B: UPDATE 1
A: UPDATE 0
A: Bảo | 150` })`
CREATE TABLE auctions (id int, bidder text, price int);
INSERT INTO auctions VALUES (1, 'Chưa có ai', 100);

-- máy B
UPDATE auctions SET bidder = 'Bảo', price = 150
WHERE id = 1 AND price < 150;
-- máy A
UPDATE auctions SET bidder = 'An', price = 120
WHERE id = 1 AND price < 120;
SELECT bidder, price FROM auctions;`),
  ex('Chạy lại khi database báo đụng nhau', [MID, 1], `
Phần xin nghỉ ca chạy ở mức «SERIALIZABLE», nên thỉnh thoảng database báo lỗi và muốn server chạy lại. Hiện giờ lỗi đó đi thẳng ra app thành mã 500. Viết hàm «retrying» để tự chạy lại tối đa ba lần, và chỉ chạy lại với đúng loại lỗi này.`,
    'Dùng vòng lặp từ 1 tới số lần tối đa. Trong «do» thì gọi «work», còn «catch» đúng «Conflict» thì đi tiếp vòng sau, lỗi khác thì để nó bay ra ngoài.', `
Hai lần đầu đụng nhau, lần thứ ba thì qua. Phải chạy lại **cả** transaction từ câu đọc đầu tiên, vì chính con số đọc được lúc trước đã sai. Lỗi khác như mất kết nối thì không chạy lại mù quáng, vì có thể transaction đã xong mà bạn không biết. Và phải có giới hạn, vì khi quá đông người đụng nhau thì chạy lại mãi chỉ làm mọi thứ chậm thêm.`, swift({ now: 'app nhận: 500' })`
struct Conflict: Error {}

// giả làm transaction, hai lần đầu bị đụng nhau
final class Shift {
    var tries = 0
    func leave() throws -> String {
        tries += 1
        if tries <= 2 { throw Conflict() }
        return "được nghỉ ca, sau \(tries) lần"
    }
}

let shift = Shift()
do {
    print("app nhận:", try shift.leave())
} catch {
    print("app nhận: 500")
}`, swift({ run: 'app nhận: được nghỉ ca, sau 3 lần' })`
struct Conflict: Error {}

// giả làm transaction, hai lần đầu bị đụng nhau
final class Shift {
    var tries = 0
    func leave() throws -> String {
        tries += 1
        if tries <= 2 { throw Conflict() }
        return "được nghỉ ca, sau \(tries) lần"
    }
}

func retrying<T>(_ limit: Int, _ work: () throws -> T) throws -> T {
    for _ in 1..<limit {
        do { return try work() } catch is Conflict { continue }
    }
    // lần cuối cùng, vẫn đụng thì để lỗi bay ra
    return try work()
}

let shift = Shift()
do {
    print("app nhận:", try retrying(3) { try shift.leave() })
} catch {
    print("app nhận: 500")
}`),
  ex('Đặt vé xem phim', [HARD, 2], `
Rạp có 200 ghế, phim hot mở bán lúc 9 giờ và 5.000 người cùng vào chọn ghế. Hãy thiết kế từ lúc khách chạm vào một ghế cho tới khi cầm vé. Nói rõ bảng ghi những gì, giữ ghế bao lâu, app hiện gì khi ghế bị mất, và chuyện gì xảy ra nếu ngân hàng báo đã trừ tiền khi giờ giữ ghế vừa hết.`,
    'Tách ba lúc: chạm vào ghế, đang trả tiền, đã trả tiền. Mỗi lúc là một lệnh sửa có điều kiện.', `
Một cách làm:

- **Bảng ghế** có mã suất chiếu, số ghế, trạng thái (trống, đang giữ, đã bán), giữ cho ai và giữ tới mấy giờ.
- **Chạm vào ghế** là một lệnh sửa có điều kiện “ghế trống, hoặc đang giữ nhưng đã hết hạn”. Sửa được 1 dòng thì ghế thành của khách trong 5 phút, sửa 0 dòng thì trả 409 và app tô ghế đó thành màu đã có người.
- **Chọn nhiều ghế một lúc** thì sửa theo thứ tự số ghế trong cùng một transaction để tránh deadlock, và thiếu một ghế thì trả lại hết.
- **App** nhận số giây còn lại rồi đếm bằng đồng hồ chỉ đi tới. Sơ đồ ghế được làm mới vài giây một lần, cũ một chút cũng không sao vì lúc chạm mới chốt.
- **Trước khi trừ tiền**, server gia hạn giữ ghế thêm vài phút, đủ cho ngân hàng trả lời. Lệnh gia hạn sửa 0 dòng thì không trừ tiền nữa.
- **Tiền đã trừ mà ghế đã mất** vẫn có thể xảy ra, vì ngân hàng trả lời rất muộn. Lúc đó server ghi đơn là cần hoàn tiền và đưa vào hàng đợi, còn app nói rõ “ghế đã hết hạn giữ, tiền sẽ được hoàn lại”. Chương 35 nói kỹ phần này.
- **5.000 người cho 200 ghế** thì phần lớn sẽ hụt. Cho họ xếp hàng ở ngoài và vào từng nhóm (chương 48), sẽ dễ chịu hơn là để ai cũng chạm hụt mười lần.

Người chấm muốn nghe bạn không giữ transaction trong lúc đợi người dùng, và có câu trả lời cho lúc tiền với ghế lệch nhau.`),
],
'thanh-toan': [
  ex('Tin báo tới hai lần, ví bị cộng hai lần', [EASY, 0], `
Khách nạp 100.000 đồng vào ví rồi trả 30.000 đồng cho một đơn. Cổng thanh toán gửi lại tin nạp tiền vì lần đầu server trả lời chậm. Ví đang ra 170.000 đồng thay vì 70.000. Sửa để mỗi tin chỉ có tác dụng một lần.`,
    'Giữ một «Set» các mã tin đã xử lý. «insert» trả về «inserted» cho biết mã đó có mới không.', `
Tin thứ hai có cùng mã «tin-1» nên bị bỏ qua, còn số tiền và thời điểm giống nhau thì không nói lên điều gì, vì khách có thể nạp đúng 100.000 hai lần thật. Ở server thật, mã tin nằm trong một bảng không cho trùng, và được ghi **cùng transaction** với việc cộng tiền. Ghi ở hai nơi khác nhau thì server chết ở giữa là lại lệch.`, swift({ now: 'số dư: 170000' })`
struct Event { let id: String, amount: Int }

let events = [
    Event(id: "tin-1", amount: 100_000),
    Event(id: "tin-1", amount: 100_000),
    Event(id: "tin-2", amount: -30_000),
]

var balance = 0
for event in events {
    balance += event.amount
}
print("số dư:", balance)`, swift({ run: 'số dư: 70000' })`
struct Event { let id: String, amount: Int }

let events = [
    Event(id: "tin-1", amount: 100_000),
    Event(id: "tin-1", amount: 100_000),
    Event(id: "tin-2", amount: -30_000),
]

var balance = 0
var handled: Set<String> = []
for event in events {
    guard handled.insert(event.id).inserted else { continue }
    balance += event.amount
}
print("số dư:", balance)`),
  ex('Tìm lần chuyển tiền không cân', [MID, 1], `
Sổ của app ghi mỗi lần tiền di chuyển bằng vài dòng, và tổng các dòng của một lần phải bằng 0. Kế toán báo sổ đang lệch 18.000 đồng. Câu lệnh hiện tại chỉ cho biết tổng cả sổ. Sửa để nó chỉ ra lần di chuyển nào bị thiếu.`,
    'Gộp theo «move», rồi dùng «HAVING» để giữ lại những nhóm có tổng khác 0.', `
Lần thứ 3 thiếu dòng của app, tức 18.000 đồng tiền phí không được ghi. Nhờ luật “tổng phải bằng 0” mà lỗi lộ ra ngay, dù từng dòng nhìn riêng đều hợp lý. Sửa thì thêm dòng còn thiếu và ghi rõ là bù cho lần thứ 3, đừng sửa hai dòng đã có.`, pg({ now: '-18000' })`
CREATE TABLE ledger (move int, account text, amount int);
INSERT INTO ledger VALUES
    (1, 'khách An', -120000), (1, 'quán phở', 96000),
    (1, 'app', 24000),
    (2, 'khách An', 120000), (2, 'quán phở', -96000),
    (2, 'app', -24000),
    (3, 'khách Bảo', -90000), (3, 'quán phở', 72000);

SELECT sum(amount) FROM ledger;`, pg({ run: '3 | -18000' })`
CREATE TABLE ledger (move int, account text, amount int);
INSERT INTO ledger VALUES
    (1, 'khách An', -120000), (1, 'quán phở', 96000),
    (1, 'app', 24000),
    (2, 'khách An', 120000), (2, 'quán phở', -96000),
    (2, 'app', -24000),
    (3, 'khách Bảo', -90000), (3, 'quán phở', 72000);

SELECT move, sum(amount) FROM ledger
GROUP BY move
HAVING sum(amount) <> 0;`),
  ex('Hoàn tiền mà ngân hàng cũng đang hỏng', [MID, 1], `
Quán báo hết món, server gọi hoàn tiền nhưng ngân hàng đang bảo trì nên lời gọi hỏng, và code hiện tại bỏ luôn. Sửa để việc hoàn được làm lại tới khi xong, lần nào cũng dùng đúng một khoá. Hàm «refund» giả lập ngân hàng, hỏng hai lần đầu.`,
    'Đặt việc hoàn vào một mảng làm hàng đợi. Lấy ra làm, hỏng thì cho lại vào cuối hàng, và giữ nguyên «key».', `
Hoàn tiền là bước phải làm cho bằng được, nên nó nằm trong hàng đợi chứ không nằm trong đoạn code xử lý lời gọi. Khoá giữ nguyên để lỡ lần thứ hai thật ra đã hoàn mà mất câu trả lời thì lần thứ ba không hoàn thêm. Ở hệ thống thật, giữa hai lần thử có một khoảng nghỉ dài dần, và quá một ngày vẫn chưa xong thì phải báo cho người trực.`, swift({ now: `hoàn với khoá hoan-88: ngân hàng đang bảo trì
khách nhận lại: 0` })`
final class Bank {
    var tries = 0, refunded = 0
    func refund(_ amount: Int, key: String) -> Bool {
        tries += 1
        guard tries > 2 else { return false }
        refunded = amount
        return true
    }
}

let bank = Bank()
if !bank.refund(120_000, key: "hoan-88") {
    print("hoàn với khoá hoan-88: ngân hàng đang bảo trì")
}
print("khách nhận lại:", bank.refunded)`, swift({ run: `hoàn với khoá hoan-88: ngân hàng đang bảo trì
hoàn với khoá hoan-88: ngân hàng đang bảo trì
hoàn với khoá hoan-88: xong
khách nhận lại: 120000` })`
final class Bank {
    var tries = 0, refunded = 0
    func refund(_ amount: Int, key: String) -> Bool {
        tries += 1
        guard tries > 2 else { return false }
        refunded = amount
        return true
    }
}

struct Refund { let amount: Int, key: String }

let bank = Bank()
var queue = [Refund(amount: 120_000, key: "hoan-88")]
while !queue.isEmpty {
    let job = queue.removeFirst()
    let ok = bank.refund(job.amount, key: job.key)
    print("hoàn với khoá \(job.key):",
          ok ? "xong" : "ngân hàng đang bảo trì")
    if !ok { queue.append(job) }    // để dành làm lại
}
print("khách nhận lại:", bank.refunded)`),
  ex('Máy hết pin đúng lúc đang trả tiền', [HARD, 2], `
Khách bấm Trả 120.000 đồng, app chuyển sang app ngân hàng, khách xác nhận bằng vân tay rồi máy hết pin. Mười lăm phút sau khách cắm sạc và mở lại app của bạn. Hãy kể từng việc đã xảy ra ở cổng thanh toán, ở server, ở quán, và nói app hiện gì khi mở lên.`,
    'Hỏi từng nơi: lúc máy tắt thì nơi đó đang biết gì, và ai sẽ báo cho nó phần còn thiếu.', `
Một cách làm:

- **Trước khi rời app**, server đã có dòng “đang trả” kèm khoá, còn kho trong máy ghi đơn 88 đang chờ kết quả. Máy tắt thì hai nơi này vẫn còn nguyên.
- **Ngân hàng** đã nhận vân tay nên cứ trừ tiền. Nó không cần biết điện thoại còn sống hay không.
- **Cổng thanh toán** gọi webhook của server, thường chỉ vài giây sau. Server kiểm tra chữ ký và số tiền, ghi mã tin, đổi dòng thành “đã trả” rồi báo cho quán. Quán bắt đầu nấu bình thường.
- **Lỡ webhook không tới**, việc quét mỗi phút của server thấy dòng “đang trả” quá lâu và tự đi hỏi.
- **Push** báo “đã nhận thanh toán” được gửi, nhưng máy đang tắt. Không sao, vì push chỉ là lời nhắc.
- **Khi mở lại**, app đọc kho trong máy, thấy một đơn đang chờ nên hỏi server ngay. Server nói đã trả, đơn đang nấu. App vẽ thẳng màn hình theo dõi đơn, kèm một dòng “đã trả 120.000 đồng lúc 12:03”.
- **Nếu lúc đó mất mạng**, app hiện “đang chờ kết quả, đừng trả lại”, nút Trả vẫn khoá.

Người chấm muốn thấy không bước nào phải dựa vào việc app còn chạy, và app không bao giờ mời khách trả lần nữa khi chưa rõ kết quả.`),
],
});
