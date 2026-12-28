part('Server lớn dần lên',
{
  id: 'mot-may', name: 'Một máy chịu được bao nhiêu', sum: 'Cùng một database, câu này chạy được bốn chục lần mỗi giây, câu kia chạy được bốn chục nghìn lần. Khác nhau ở bản mục lục, ở transaction và ở số kết nối.',
  goals: ['Đọc được vì sao một câu hỏi database bị chậm, rồi đặt index đúng thứ tự cột cho nó', 'Gói những thay đổi phải đi cùng nhau vào một transaction, và giữ cho transaction đó ngắn', 'Ước lượng được một máy có đủ sức hay không, và nói được lý do thật sự để thêm máy thứ hai'],
  mine: 'Mở màn hình danh sách quan trọng nhất trong app của bạn. Hỏi người làm backend câu SQL nằm sau nó, index nào đang phục vụ câu đó, và lần chạy chậm nhất tuần này mất bao lâu. Nếu chưa ai biết thì bạn vừa tìm ra việc đáng làm đầu tiên.',
  steps: [
    { t: 'Một câu hỏi chậm làm cả app chậm theo', s: 'Một câu làm nghẽn', g: 'v', src: ['do-pg', 'tinh'], d: [`
Giờ trưa, khách mở “Đơn của tôi” thì vòng xoay quay mãi. Một lúc sau menu cũng chậm, rồi đặt đơn cũng chậm, dù chẳng ai đụng tới code của hai màn hình đó. Nhìn vào server thì CPU còn rảnh. Nhìn vào database thì cả bốn nhân đều bận hết.

Thủ phạm là một câu SQL duy nhất, câu lấy 20 đơn gần nhất của một khách. Bảng đơn có hai triệu dòng, và câu này phải đọc hết cả hai triệu. Đo trên một máy 4 nhân, database chỉ trả lời được **43 câu như vậy mỗi giây**.

Theo chương 3, giờ trưa có 2.200 request mỗi giây. Chỉ cần một phần mười trong đó mở danh sách đơn là đã có ${calc('2200 * 0.1', '220')} câu, gấp ${calc('220 / 43', '5')} lần sức của máy. Câu tới sau phải xếp hàng, mà câu của menu và câu đặt đơn cũng đứng chung hàng đó. Vì vậy một câu chậm kéo chậm cả app.

Chỉ cần thêm cho bảng một bản mục lục đúng kiểu, vẫn máy đó trả lời được khoảng **44.000 câu mỗi giây**, gấp hơn một nghìn lần. Cho nên trước khi nghĩ tới chuyện mua thêm máy, hãy đi tìm câu chậm.`],
      v: ['sum', { title: 'Database còn theo kịp không?', in: [['Số lần mở “Đơn của tôi” mỗi giây', [10, 20, 40, 100, 220, 1000, 5000], 4], ['Mục lục cho bảng đơn', [0, 1], 0, x => x ? 'có' : 'chưa có']],
        out: (n, ix) => { const cap = ix ? 44000 : 43, u = n / cap; return [['Máy làm được mỗi giây', vn(cap), ix ? C.sage : C.coral], ['Database bận', u > 1 ? 'quá sức' : u < .01 ? 'dưới 1%' : `${Math.round(u * 100)}%`, u > .8 ? C.coral : C.sage], ['Đợi trong hàng sau 1 phút', u > 1 ? `${vn((n - cap) * 60)} câu` : 'không ai', u > 1 ? C.coral : C.sage]]; },
        say: (n, ix) => n > (ix ? 44000 : 43) ? `Mỗi giây tới ${vn(n)} câu mà chỉ làm được ${ix ? '44.000' : 43}. Hàng đợi dài thêm mãi, tới lúc mọi màn hình đều hết giờ chờ.` : ix ? 'Có mục lục thì cả giờ trưa cũng chỉ làm database bận chưa tới một phần trăm. Khỏi cần máy nào thêm.' : 'Còn theo kịp, nhưng thêm vài chục khách nữa là không.' }] },
    { t: 'Index giúp tìm một đơn giữa hai triệu đơn', s: 'Index', g: 'c', src: ['do-pg', 'pg-idx', 'pg-btree', 'chay'], new: { index: 'Bản mục lục mà database xếp sẵn theo một vài cột, để tìm đúng dòng mà không phải đọc cả bảng.' }, d: [`
Database cất bảng đơn thành từng trang 8 KB. Hai triệu đơn của ta chiếm 14.820 trang, còn đơn của khách 4242 thì nằm rải rác trong số đó. Không có gì chỉ đường thì phải đọc hết.

**Index** là một bản mục lục xếp sẵn theo cột bạn chọn, có hình cái cây. Trang ở gốc nói khách nào nằm ở nhánh nào, trang nhánh chỉ tới trang lá, và trang lá chỉ thẳng tới dòng trong bảng. Mỗi trang chứa được chừng 260 mục, nên ba tầng là đủ cho ${calc('260 ** 3 / 1e6', '17,6')} triệu đơn. Câu của ta giờ chỉ đọc **23 trang**, gồm 3 trang đi từ gốc xuống lá và 20 trang cho 20 đơn.`, pg({ title: 'Cùng một câu, trước và sau khi có index', run: `Limit (actual rows=5 loops=1)
  ->  Sort (actual rows=5 loops=1)
        Sort Key: created DESC
        Sort Method: top-N heapsort  Memory: 25kB
        ->  Seq Scan on orders (actual rows=50 loops=1)
              Filter: (customer = 42)
              Rows Removed by Filter: 49950
Limit (actual rows=5 loops=1)
  ->  Index Scan using orders_customer_created_idx on orders (actual rows=5 loops=1)
        Index Cond: (customer = 42)` })`
CREATE TABLE orders (id int PRIMARY KEY, customer int, created int);
INSERT INTO orders
  SELECT n, n % 1000, n FROM generate_series(1, 50000) n;
ANALYZE orders;

-- chưa có index cho khách
EXPLAIN (ANALYZE, COSTS OFF, TIMING OFF, SUMMARY OFF)
SELECT * FROM orders WHERE customer = 42
ORDER BY created DESC LIMIT 5;

CREATE INDEX ON orders (customer, created DESC);

EXPLAIN (ANALYZE, COSTS OFF, TIMING OFF, SUMMARY OFF)
SELECT * FROM orders WHERE customer = 42
ORDER BY created DESC LIMIT 5;`, `
«Seq Scan» nghĩa là đọc cả bảng, và 49.950 dòng đọc xong thì bỏ. «Index Scan» chỉ đọc đúng năm dòng cần. Gặp câu nào chậm, bạn cứ chạy «EXPLAIN» rồi tìm hai chữ đó trước.

**Thứ tự cột** quyết định index giúp được câu nào. Index này xếp theo khách trước, trong mỗi khách mới xếp theo ngày. Vì vậy nó trả lời ngay câu “đơn gần nhất của khách này”. Còn với câu “mọi đơn của hôm nay” thì đơn nằm rải ở khắp các khách, nên database lại phải đọc cả bảng.

Index cũng có giá. Mỗi lần thêm một đơn là phải sửa mọi index của bảng. Ghi 300.000 đơn vào bảng chỉ có khoá chính mất 0,38 giây, thêm bốn index nữa thì mất 1,8 giây.

~ Sổ nhận thư của bưu cục ghi theo thứ tự thư tới, muốn tìm thư của một người thì phải lật hết sổ. Bưu cục bèn chép thêm một quyển xếp theo tên người nhận. Từ đó tìm rất nhanh, đổi lại mỗi lá thư phải ghi vào hai quyển.

<p>Các số đo trong phần này lấy từ PostgreSQL 16 trên một máy đám mây 4 nhân, dữ liệu nằm sẵn trong bộ nhớ. Máy của bạn sẽ ra số khác, và bạn tự đo lại được bằng <a href="do/database.sh">script này</a>.</p>`],
      v: strips('Tìm đơn của khách 4242', 'Gốc Trang_nhánh Trang_lá Bảng_đơn', {
        'Có index': [['Trang gốc cho biết khách từ 4.000 tới 7.999 nằm ở nhánh giữa.', ['0+ =4000+ 8000+', '4000+ 4200+ 4400+', '4241 4242 4243', '··· ··· ···'], [['Đã đọc', '1 trang']]], ['Trang nhánh chỉ tiếp tới trang lá có khách 4200 trở lên.', ['0+ 4000+ 8000+', '4000+ =4200+ 4400+', '4241 4242 4243', '··· ··· ···'], [['Đã đọc', '2 trang']]], ['Trang lá có đúng khách 4242, các đơn đã xếp sẵn từ mới tới cũ.', ['0+ 4000+ 8000+', '4000+ 4200+ 4400+', '4241 =4242 4243', '··· ··· ···'], [['Đã đọc', '3 trang']]], ['Trang lá chỉ thẳng tới từng dòng. Lấy đủ 20 đơn thì dừng.', ['0+ 4000+ 8000+', '4000+ 4200+ 4400+', '4241 =4242 4243', '+đơn_1 +đơn_2 +đơn_20'], [['Đã đọc', '23 trang', 1]]]],
        'Không có index': [['Không biết đơn nằm đâu nên đọc từ trang đầu tiên của bảng.', ['', '', '', '=tr.1 tr.2 ···'], [['Đã đọc', '1 trang']]], ['Đọc hết trang này tới trang khác, phần lớn là đơn của người khác.', ['', '', '', 'tr.1 =tr.2 ···'], [['Đã đọc', '7.000 trang']]], ['Tới trang cuối cùng mới biết chắc là đã đủ, rồi mới xếp theo ngày.', ['', '', '', 'tr.1 tr.2 =cuối'], [['Đã đọc', '14.820 trang', 1]]]] }) },
    { t: 'Các thay đổi đi cùng nhau, và khoá lại trong bao lâu', s: 'Transaction', g: 'c', src: ['pg-mvcc', 'gh-primer', 'chay', 'tinh'], new: { ACID: 'Bốn tính chất của một transaction. Hoặc xảy ra hết, dữ liệu luôn hợp lệ, không giẫm lên nhau, và đã xong thì không mất.' }, d: [`
Đặt một đơn là ghi vào ba bảng. Thêm một dòng vào bảng đơn, thêm vài dòng món, và trừ một lượt của mã giảm giá. Server chết giữa chừng thì có thể còn lại một đơn không có món nào. Chương 7 đã dùng transaction cho chuyện này. Các lệnh nằm giữa «BEGIN» và «COMMIT» hoặc xảy ra hết, hoặc coi như chưa từng chạy. Đã báo «COMMIT» xong thì mất điện cũng không mất dữ liệu. Khi đi phỏng vấn bạn sẽ nghe người ta gọi gộp những tính chất này là **ACID**.

Có một điều ít người để ý. Trong lúc transaction còn mở, những dòng nó đã sửa bị **khoá lại**, ai muốn sửa cùng dòng đó thì phải đợi:`, pg({ title: 'Hai server cùng ghi vào một quán', run: `A: BEGIN
A: UPDATE 1
B: đang đợi
A: COMMIT
B: UPDATE 1
B: 2` })`
CREATE TABLE shops (id int PRIMARY KEY, taken int);
INSERT INTO shops VALUES (5, 0);

-- máy A
BEGIN;
UPDATE shops SET taken = taken + 1 WHERE id = 5;

-- máy B
UPDATE shops SET taken = taken + 1 WHERE id = 5;

-- máy A
-- (hai giây sau, cổng thanh toán trả lời)
COMMIT;

-- máy B
SELECT taken FROM shops WHERE id = 5;`, `
Máy A giữ dòng của quán 5 trong lúc đợi cổng thanh toán, nên máy B phải đứng chờ. Nếu cổng thanh toán mất hai giây thì quán này chỉ nhận được ${calc('60 / 2', '30')} đơn mỗi phút, dù database gần như không phải làm gì.

Cho nên transaction càng ngắn càng tốt. Những việc gọi ra ngoài, như thanh toán hay gửi thông báo, thì làm trước khi mở hoặc sau khi đóng transaction. Người chỉ đọc thì không phải đợi, vì PostgreSQL cho họ xem bản cũ trong lúc có người đang sửa.

! Với cài đặt mặc định, đọc hai lần trong cùng một transaction vẫn có thể ra hai số khác nhau, vì máy khác vừa ghi xen vào. Vậy đọc thấy “còn 1 lượt” rồi mới trừ là chưa an toàn. Chương 34 sẽ xử lý chuyện này.`],
      v: ['timeline', { title: 'Ba đơn cùng dùng một mã giảm giá', unit: 'giây', tick: 1, keys: { run: 'Giữ khoá của mã', wait: 'Gọi cổng thanh toán', block: 'Đứng đợi khoá' }, modes: [
        { name: 'Thanh toán ở trong', lanes: [{ n: 'Đơn 1', segs: [[0, 2.2, 'giữ khoá suốt', 'run']] }, { n: 'Đơn 2', segs: [[.3, 1.9, 'đợi', 'block'], [2.2, 2.2, 'giữ khoá suốt', 'run']] }, { n: 'Đơn 3', segs: [[.6, 3.8, 'đợi đơn 1 và đơn 2', 'block'], [4.4, 2.2, 'giữ khoá suốt', 'run']] }], note: 'Đơn nào cũng giữ khoá suốt lúc đợi cổng thanh toán, nên các đơn phải nối đuôi nhau. Đơn thứ ba xong sau 6,6 giây.' },
        { name: 'Thanh toán ở ngoài', lanes: [{ n: 'Đơn 1', segs: [[0, .2, '', 'run'], [.2, 2, 'cổng thanh toán', 'wait'], [2.2, .2, '', 'run']] }, { n: 'Đơn 2', segs: [[.3, .2, '', 'run'], [.5, 2, 'cổng thanh toán', 'wait'], [2.5, .2, '', 'run']] }, { n: 'Đơn 3', segs: [[.6, .2, '', 'run'], [.8, 2, 'cổng thanh toán', 'wait'], [2.8, .2, '', 'run']] }], note: 'Mỗi đơn chỉ giữ khoá một thoáng để trừ lượt, rồi gọi thanh toán bên ngoài. Cả ba gần như xong cùng lúc. Thanh toán hỏng thì trả lại lượt.' }] }] },
    { t: 'Thêm kết nối không làm database nhanh hơn', s: 'Số kết nối', g: 'c', src: ['do-pg', 'pg-config', 'pgbouncer', 'tinh'], new: { 'connection pool': 'Phần giữ sẵn một số ít kết nối tới database rồi cho các server mượn theo lượt.' }, d: [`
Mỗi server giữ sẵn vài kết nối tới database, để khỏi phải mở lại từ đầu. Lúc chậm, nhiều người nghĩ ngay tới việc cho mở thêm kết nối. Bạn kéo thanh trong hình để xem kết quả đo trên máy 4 nhân.

Từ 1 lên 8 kết nối thì số câu trả lời được tăng ${calc('74856 / 13854', '5,4')} lần. Từ 16 trở đi thì đứng yên. Tới 256 kết nối thì còn giảm, mà mỗi câu phải đợi 4,4 ms thay vì 0,1 ms. Máy chỉ có bốn nhân nên mỗi lúc chỉ có bốn câu được làm thật, các câu khác thay nhau đợi. Với PostgreSQL, mỗi kết nối còn là một tiến trình riêng, tốn chừng 1,6 MB.

Mặc định PostgreSQL chỉ nhận khoảng 100 kết nối. Có 20 server, mỗi server giữ 10 kết nối là đã ${calc('20 * 10', '200')}, và nửa số server không vào được. Cách thường dùng là đặt một **connection pool** ở giữa. Nó chỉ giữ vài chục kết nối tới database, rồi cho các server mượn từng lượt, mỗi lượt vừa đúng một transaction.

~ Bưu cục có bốn quầy. Cho cả trăm người chen sát vào quầy thì bốn nhân viên cũng không làm nhanh hơn, chỉ thêm ồn. Phát số rồi mời mọi người ngồi đợi thì trật tự hơn, mà số khách được phục vụ vẫn vậy.`],
      v: ['cols', { title: 'Số câu trả lời được mỗi giây', x: 'Số kết nối', at: 2, list: [['1', 13854], ['4', 48712], ['8', 74856], ['16', 81311], ['32', 82053], ['64', 74372], ['128', 66192], ['256', 58095]],
        note: (n, v, i) => { const ms = ['0,07', '0,08', '0,11', '0,2', '0,39', '0,86', '1,93', '4,41'][i]; return `${n} kết nối thì mỗi câu mất ${ms} ms. ` + (i < 2 ? 'Còn nhân đang rảnh, thêm kết nối thì được thêm việc.' : i < 5 ? 'Bốn nhân đã bận hết. Thêm kết nối gần như không được thêm gì.' : 'Các kết nối giành nhau bốn nhân, nên tổng số giảm mà ai cũng phải đợi lâu hơn.'); } }] },
    { t: 'Một máy đủ sức, nhưng không đủ yên tâm', s: 'Khi nào thêm máy', g: 'm', src: ['do-pg', 'hi-numbers', 'srw-nalsd', 'gh-primer', 'tinh'], new: { 'vertical scaling, horizontal scaling': 'Hai cách để chịu thêm tải. Đổi sang một máy to hơn, hoặc thêm nhiều máy cùng làm.' }, d: [`
Giờ ta ghép các số đo với tờ yêu cầu ở chương 2, để xem một máy 4 nhân có gánh nổi app này không:

${grid('Việc|App cần|Một máy đo được', [
  ['Đọc lúc giờ trưa', `${calc('2200 * 3', '6.600')} câu mỗi giây, nếu mỗi request hỏi ba câu`, 'Khoảng 80.000 câu mỗi giây'],
  ['Ghi đơn, phút đông nhất', '83 đơn mỗi giây', 'Khoảng 45.000 đơn mỗi giây'],
  ['Ghi vị trí shipper', '5.000 lần mỗi giây', 'Khoảng 43.000 lần mỗi giây'],
  ['Dung lượng đơn hàng', '365 GB mỗi năm', 'Thuê được máy có ổ 60 TB']], 'So nhu cầu của app giao đồ ăn với sức của một máy database 4 nhân')}

Dư sức, miễn là câu nào cũng có index. Mà đó mới là máy nhỏ, vì bây giờ thuê được cả máy có 128 nhân ảo và 512 GB bộ nhớ. Nhiều nhóm chia dữ liệu ra cả chục database (**horizontal scaling**) trong khi chỉ cần đổi sang một máy lớn hơn (**vertical scaling**) là xong.

Vậy lý do thật sự để có máy thứ hai thường không phải là tốc độ. Máy nào rồi cũng có lúc hỏng, và tuần nào cũng có bản mới cần đưa lên. Nếu mỗi lần khởi động lại mất 2 phút, mỗi tuần hai lần, thì riêng việc đó đã mất ${calc('2 * 2 * 4', '16')} phút trong 43 phút được phép hỏng mỗi tháng. Hai chương sau lo chuyện này.

! Các số trên đo với ổ đĩa rất nhanh nằm ngay trong máy. Ổ đĩa nối qua mạng có thể chậm hơn nhiều, nhất là khi ghi. Bạn nên đo trên đúng loại máy mình thuê.

@ Database nghẽn thì mọi màn hình chậm cùng lúc, rồi bắt đầu có lỗi «503» hoặc hết giờ chờ. Khách kéo xuống tải lại chỉ làm hàng đợi dài thêm. Lúc này app nên hiện dữ liệu sẵn trong máy, và giãn dần các lần thử như ở chương 20.

# Bảng chỉ có vài nghìn dòng thì đọc hết cũng rất nhanh, chưa cần index. Cũng đừng thêm cache, bản sao hay chia bảng chỉ vì sợ mai mốt lớn. Mỗi khối thêm vào là một khối có thể hỏng.`],
      v: ['decide', { title: 'Database bận quá, làm gì trước?', nodes: {
        start: { q: 'Có câu nào phải đọc nhiều dòng hơn hẳn số dòng nó trả về không?', y: 'idx', n: 'nho' },
        idx: { r: 'Thêm hoặc sửa index', d: 'Chạy «EXPLAIN ANALYZE» rồi tìm «Seq Scan». Đây là việc rẻ nhất, và thường nhanh hơn cả trăm lần.' },
        nho: { q: 'Có màn hình nào gọi hàng chục câu nhỏ giống nhau không?', y: 'gom', n: 'khoa' },
        gom: { r: 'Gom thành một câu', d: 'Đây là lỗi N+1 ở chương 6. Hai mươi đơn hỏi tên quán hai mươi lần thì đổi thành hỏi một lần cho cả hai mươi.' },
        khoa: { q: 'Có nhiều câu đứng đợi khoá của nhau không?', y: 'ngan', n: 'to' },
        ngan: { r: 'Rút ngắn transaction', d: 'Đưa việc gọi ra ngoài ra khỏi transaction, như ở bước 3.' },
        to: { q: 'Bạn đã dùng tới cỡ máy lớn nhất có thể thuê chưa?', y: 'chia', n: 'mua' },
        mua: { r: 'Đổi sang máy lớn hơn', d: 'Không phải sửa dòng code nào, và mua được thêm nhiều tháng để tính tiếp.' },
        chia: { r: 'Đọc nhiều thì thêm bản sao hoặc cache, ghi nhiều thì chia', d: 'Chương 25, 26 và 27 nói về ba cách này. Cách nào cũng làm hệ thống phức tạp hơn.' } } }] }
  ],
  quiz: [
    { q: 'Bảng đơn có index «(customer, created)». Màn hình của quán hỏi 20 đơn mới nhất «WHERE shop = 7» và mất 40 ms. Vì sao index kia không giúp được?', a: ['Index chỉ giúp được những câu lấy dưới 10 dòng', 'Đơn của quán nằm rải khắp nơi trong index đó', 'Index phải tạo lại mỗi khi có đơn mới được thêm'], c: 1, g: 0, at: 2, w: 'Index xếp theo khách nên không có đoạn nào gom đơn của quán 7. Cần thêm index «(shop, created DESC)», và nhớ là mỗi đơn mới giờ phải ghi vào thêm một index nữa.' },
    { q: 'Server mở transaction, trừ lượt của mã giảm giá, gọi cổng thanh toán mất ba giây rồi mới «COMMIT». Giờ cao điểm, ai dùng mã đó cũng bị treo. Sửa ở đâu?', a: ['Đưa lời gọi thanh toán ra ngoài transaction', 'Tăng số kết nối để mỗi khách có một đường riêng', 'Thêm index vào bảng mã giảm giá'], c: 0, g: 1, at: 3, w: 'Dòng của mã bị khoá suốt ba giây nên cả hệ thống chỉ dùng được mã đó 20 lần mỗi phút. Trừ lượt trước rồi «COMMIT» ngay, thanh toán hỏng thì trả lại lượt.' },
    { q: 'Database 4 nhân đang chậm. Đồng nghiệp muốn tăng số kết nối từ 32 lên 300. Bạn đoán chuyện gì sẽ xảy ra?', a: ['Số câu làm được mỗi giây tăng gần gấp mười', 'Database tự chia đều việc nên không có gì thay đổi', 'Mỗi câu đợi lâu hơn, còn tổng số câu thì giảm nhẹ'], c: 2, g: 2, at: 4, w: 'Bốn nhân thì mỗi lúc chỉ làm được bốn câu. Kết nối thêm vào chỉ đứng đợi, tốn bộ nhớ, và còn giành nhau thời gian chạy.' },
    { q: 'App đặt lịch cắt tóc có 50.000 người dùng mỗi ngày, mỗi người chừng 20 request. Phía sau là một server và một database. Sếp hỏi có cần chuyển sang nhiều máy không, bạn trả lời thế nào?', g: 2, at: 5, own: '50.000 người nhân 20 là một triệu request mỗi ngày, chừng 12 request mỗi giây, giờ cao điểm gấp năm cũng chỉ 60. Một máy nhỏ còn dư sức rất nhiều, nên thêm máy để chạy nhanh hơn là không cần. Nhưng tôi vẫn xin thêm một server và một bản sao database, vì máy hỏng hay khởi động lại thì cả app dừng. Tôi cũng sẽ xem các câu chậm nhất đã có index chưa, và kiểm tra việc sao lưu.' },
    { q: 'Database đang bận 95% suốt giờ trưa mà chưa ai kêu chậm. Quảng cáo sắp chạy, dự kiến thêm 4% khách. Bạn nên nói gì với nhóm?', old: 'do-tre', at: 4, a: ['Vẫn còn dư 5% nên cứ để chiến dịch chạy như dự kiến', 'Sẽ chậm hẳn đi, vì hàng đợi dài ra rất nhanh khi gần đầy', 'Chỉ cần tăng thời gian chờ trong app là qua được'], c: 1, w: 'Từ 95% lên 99% bận thì thời gian đợi trung bình dài ra khoảng năm lần. Cần giảm việc trước khi quảng cáo chạy, thường là bằng cách sửa câu tốn nhất.' }
  ]
},
{
  id: 'them-server', name: 'Thêm server sau load balancer', sum: 'Load balancer chia việc ra sao, server phải viết thế nào thì mới nhân lên được, và cách đưa bản mới lên giữa giờ trưa mà khách không hay biết.',
  goals: ['Giải thích được load balancer chọn máy thế nào, và khi nào thì nó rút một máy ra', 'Tìm ra phần nào trong server đang giữ trạng thái, rồi đưa phần đó ra ngoài', 'Lên được kế hoạch thay máy mà không rớt lời gọi nào, và tính được số máy cần có'],
  mine: 'Hỏi nhóm backend hai câu. Lần đưa bản mới lên gần nhất có làm đứt lời gọi nào không, và nếu tắt hẳn một server ngay bây giờ thì khách có thấy gì không. Rồi tìm trong log của app xem quanh giờ đó có đợt «502» hay «503» nào không.',
  steps: [
    { t: 'Khởi động lại một máy là cả app báo lỗi', s: 'Một máy là đứt', g: 'v', src: ['tinh', 'sre-lbfe'], d: [`
Backend vừa sửa xong một lỗi nhỏ và muốn đưa lên ngay giữa trưa. Server khởi động lại mất 30 giây. Với 2.200 request mỗi giây thì trong nửa phút đó có ${calc('2200 * 30', '66.000')} lời gọi không ai trả lời.

Có máy thứ hai thì khác hẳn. Ta đặt một load balancer phía trước, và app chỉ biết địa chỉ của nó. Server nào nghỉ thì load balancer đưa hết việc sang server còn lại, app không cần biết phía sau có mấy máy.

Nhiều máy thì cũng gánh được nhiều việc hơn, nhưng đó là lý do đứng thứ hai. Chương 23 cho thấy một máy thường đã đủ sức. Điều mà một máy không bao giờ cho bạn là **được phép dừng lại**.`],
      v: sys('Khởi động lại một server giữa trưa', 'app lb api1 db / . . api2 .', 'app-lb lb-api1 lb-api2 api1-db api2-db', {
        'Chỉ có một server': [['Mọi lời gọi đều vào server duy nhất.', 'app>lb ask mở menu; lb>api1 ask mở menu', { dim: 'api2', name: { api1: 'Server' } }], ['Server đang khởi động lại. Load balancer không còn máy nào để giao việc.', 'app>lb ask mở menu; lb bad không có máy', { dim: 'api2', name: { api1: 'Server' }, cut: ['lb-api1'], tag: { api1: ['đang bật lại', 'amber'] } }], ['App nhận «503» trong suốt 30 giây.', 'lb>app bad 503', { dim: 'api2', name: { api1: 'Server' }, cut: ['lb-api1'], kv: [['Lời gọi bị lỗi', '66.000', 1]] }]],
        'Có hai server': [['Load balancer chia việc cho cả hai.', 'app>lb ask mở menu; lb>api1 ask mở menu; lb>api2 ask đặt đơn', { name: { api1: 'Server 1', api2: 'Server 2' } }], ['Server 1 khởi động lại. Load balancer rút nó ra và dồn việc sang server 2.', 'app>lb ask mở menu; lb>api2 ask mở menu', { cut: ['lb-api1'], tag: { api1: ['đang bật lại', 'amber'] }, name: { api1: 'Server 1', api2: 'Server 2' } }], ['Xong server 1 thì tới lượt server 2. Khách không biết gì.', 'app>lb ask đặt đơn; lb>api1 ask đặt đơn', { cut: ['lb-api2'], tag: { api2: ['đang bật lại', 'amber'] }, kv: [['Lời gọi bị lỗi', '0', 1]], name: { api1: 'Server 1', api2: 'Server 2' } }]] }) },
    { t: 'Load balancer chọn máy nào cho lời gọi kế tiếp', s: 'Chia việc', g: 'c', src: ['sre-lbdc', 'envoy-lb', 'gh-primer', 'chay'], new: { 'L4, L7': 'Hai loại load balancer. L4 chỉ chuyển tiếp kết nối, L7 đọc được từng lời gọi HTTP bên trong.' }, d: [`
Cách dễ nhất là chia lần lượt, hết vòng thì quay lại máy đầu. Nhưng chia đều số lời gọi chưa chắc đã đều việc. Có lời gọi mất 5 ms, có lời gọi mất 500 ms, và thỉnh thoảng có máy tự nhiên chậm hơn hẳn các máy khác. Google kể rằng với cách này, máy bận nhất có khi dùng CPU gấp đôi máy rảnh nhất.

Cách tốt hơn là để ý xem máy nào đang làm dở ít việc hơn. Cũng không cần so hết mọi máy. Bốc ngẫu nhiên hai máy rồi chọn máy ít việc hơn là đã gần tốt bằng rồi. Ta chạy thử với tám server, trong đó có một máy chậm gấp năm lần:`, swift({ title: 'Một máy chậm trong tám máy', run: `lần lượt từng máy: p99 là 858 ms
chọn máy rảnh hơn trong hai máy: p99 là 168 ms` })`
enum Pick { case inTurn, betterOfTwo }

func p99(_ pick: Pick) -> Int {
    var dice = Dice(state: 7), now = 0.0, waits: [Double] = []
    // tám server, máy cuối cùng chậm gấp năm
    let speed = Array(repeating: 20.0, count: 7) + [100]
    var ends = Array(repeating: [Double](), count: 8)
    for i in 0..<20_000 {
        now += dice.gap(1000 / 80)      // 80 lời gọi mỗi giây
        for s in ends.indices { ends[s].removeAll { $0 <= now } }
        var s = i % 8
        if pick == .betterOfTwo {
            s = Int.random(in: 0..<8, using: &dice)
            let other = Int.random(in: 0..<8, using: &dice)
            if ends[other].count < ends[s].count { s = other }
        }
        let start = max(now, ends[s].last ?? now)
        ends[s].append(start + speed[s])
        waits.append(start + speed[s] - now)
    }
    return Int(waits.sorted()[waits.count * 99 / 100])
}

print("lần lượt từng máy: p99 là \(p99(.inTurn)) ms")
print("chọn máy rảnh hơn trong hai máy:",
      "p99 là \(p99(.betterOfTwo)) ms")`, `
Không thêm máy nào mà p99 giảm còn một phần năm. Máy chậm không còn bị giao việc đều như các máy khác, vì hàng của nó vừa dài ra là load balancer tự né.

Muốn chia theo từng lời gọi như vậy thì load balancer phải đọc được HTTP, loại này gọi là **L7**. Loại đơn giản hơn là **L4**, chỉ biết chuyển cả kết nối sang một máy. Nó nhẹ hơn, nhưng một app giữ kết nối lâu thì mọi lời gọi của app đó dồn hết vào một máy.`],
      v: strips('Việc đang chờ ở mỗi server, server 4 bị chậm', 'Server_1 Server_2 Server_3 Server_4', {
        'Lần lượt từng máy': [['Bốn lời gọi đầu tiên, mỗi máy nhận một.', ['+1', '+2', '+3', '+4'], [['Server 4 đang giữ', '1 việc']]], ['Ba máy kia đã làm xong. Server 4 chưa xong việc cũ mà vẫn nhận thêm việc mới.', ['+5', '+6', '+7', '4 +8'], [['Server 4 đang giữ', '2 việc']]], ['Chia đều nên hàng của server 4 dài ra mãi.', ['+9', '+10', '+11', '4 8 +12'], [['Server 4 đang giữ', '3 việc']]], ['Khách của lời gọi 16 phải đợi ba việc đứng trước.', ['+13', '+14', '+15', '4 8 12 !16'], [['Server 4 đang giữ', '4 việc', 1]]]],
        'Chọn máy ít việc hơn': [['Lúc đầu máy nào cũng rảnh nên chia như cũ.', ['+1', '+2', '+3', '+4'], [['Server 4 đang giữ', '1 việc']]], ['Bốc trúng server 1 và server 4. Server 1 rảnh hơn nên nhận lời gọi 8.', ['+5 +8', '+6', '+7', '4'], [['Server 4 đang giữ', '1 việc']]], ['Server 4 còn bận thì không được giao thêm.', ['+9', '+10 +12', '+11', '4'], [['Server 4 đang giữ', '1 việc']]], ['Làm xong việc cũ rồi nó mới nhận việc mới. Không khách nào phải đợi lâu.', ['+13', '+14', '+15', '+16'], [['Server 4 đang giữ', '1 việc', 1]]]] }) },
    { t: 'Server không được giữ riêng điều gì của khách', s: 'Không giữ riêng', g: 'c', src: ['msd-api', 'gh-primer', 'chay'], new: { stateless: 'Server không giữ riêng điều gì giữa hai lời gọi, nên máy nào cũng trả lời được mọi lời gọi.' }, d: [`
Vừa có hai server thì một lỗi lạ xuất hiện. Khách thêm món vào giỏ, mở giỏ ra thấy trống, mở lại lần nữa thì món lại hiện. Giỏ hàng đang nằm trong bộ nhớ của server 1, còn lần mở vừa rồi load balancer đưa sang server 2.

Muốn nhân server lên thì những gì cần nhớ phải nằm **ngoài server**, ở nơi máy nào cũng đọc được. Server như vậy gọi là **stateless**. Thêm hay bớt một máy thì không khách nào mất gì.

${grid('Server đang giữ|Sang máy khác thì|Nên đem ra đâu', [
  ['Giỏ hàng trong bộ nhớ', 'Giỏ trống', 'Database, hoặc kho dữ liệu trong máy khách'],
  ['Phiên đăng nhập', 'Khách bị bắt đăng nhập lại', 'Access token tự mang đủ thông tin, như chương 10'],
  ['Tệp khách vừa tải lên', 'Ảnh lúc có lúc không', 'Kho tệp, như chương 15'],
  ['Việc hẹn giờ', 'Hai máy cùng làm, hoặc không máy nào làm', 'Hàng đợi, sẽ học ở chương 31']], 'Bốn thứ server hay giữ riêng, hậu quả khi sang máy khác và nơi nên cất')}

Có hai ngoại lệ. Cache trong bộ nhớ của server thì được, vì mất cũng chỉ chậm đi một lúc. Còn những máy giữ kết nối ở chương 20 buộc phải nhớ ai đang nối với mình, nên thay chúng thì phải làm từ từ.

~ Bưu cục có hai quầy. Nếu nhân viên quầy một ghi sổ bưu phẩm vào cuốn tay riêng của mình thì khách sang quầy hai không ai biết gì. Để cuốn sổ ở giữa, quầy nào cũng mở được, thì khách ra quầy nào cũng như nhau.`],
      v: seq('Giỏ hàng của An', 'app=App api1=Server_1 api2=Server_2 cache=Kho_chung', {
        'Giữ trong server': [['0>1 ask thêm phở bò', 'Load balancer đưa lời gọi này vào server 1.', [['Server 1 nhớ', '1 món'], ['Server 2 nhớ', 'trống']]], ['1 amber nhớ trong bộ nhớ', 'Server 1 giữ giỏ cho riêng mình.', [['Server 1 nhớ', '1 món'], ['Server 2 nhớ', 'trống']]], ['0>2 ask mở giỏ', 'Lần này vào server 2.', [['Server 1 nhớ', '1 món'], ['Server 2 nhớ', 'trống']]], ['2>0 bad giỏ trống', 'Server 2 chưa từng nghe tới giỏ của An.', [['Server 1 nhớ', '1 món'], ['Server 2 nhớ', 'trống', 1]]]],
        'Giữ ở kho chung': [['0>1 ask thêm phở bò', 'Vẫn vào server 1.', [['Kho chung có', 'trống']]], ['1>3 data ghi giỏ của An', 'Server 1 ghi ra ngoài rồi quên luôn.', [['Kho chung có', '1 món']]], ['0>2 ask mở giỏ', 'Lần này vào server 2.', [['Kho chung có', '1 món']]], ['2>3 ask đọc giỏ của An', 'Server 2 không nhớ gì, nhưng biết hỏi ở đâu.', [['Kho chung có', '1 món']]], ['2>0 ans phở bò', 'Khách thấy đúng món vừa thêm.', [['Kho chung có', '1 món', 1]]]] }) },
    { t: 'Kiểm tra kỹ quá thì rút nhầm cả loạt máy', s: 'Kiểm tra máy', g: 'c', src: ['bl-health', 'k8s-probe'], new: { 'health check': 'Lời gọi nhỏ mà load balancer gửi đều đặn tới từng máy để biết máy đó còn làm việc được không.', 'fail open': 'Khi máy nào cũng báo hỏng thì coi như phép kiểm tra sai, và vẫn chia việc cho tất cả.' }, d: [`
Load balancer biết máy nào còn sống nhờ **health check**, một lời gọi nhỏ gửi đều đặn tới từng máy. Máy nào vài lần liền không trả lời thì bị rút ra.

Vậy nên kiểm tra kỹ tới đâu? Chỉ hỏi “còn chạy không” thì bỏ sót những máy đã hỏng ở bên trong. Nhiều nhóm bèn cho kiểm tra luôn xem máy có nối được database không. Nghe hợp lý, nhưng database là của chung. Nó chậm một lúc là **mọi server cùng báo không ổn**, load balancer rút hết, và một chuyện đáng lẽ chỉ làm chậm lại thành sập cả app.

Cách Amazon làm là để load balancer chỉ kiểm tra những gì riêng của từng máy, như ổ đĩa có ghi được không, tiến trình có còn không. Còn lỗi của phần dùng chung thì báo cho người trực xem.

Nhiều load balancer có thêm một chốt cuối gọi là **fail open**. Nếu máy nào cũng báo hỏng thì nó coi như phép kiểm tra sai và vẫn chia việc cho tất cả. Có chốt này thì đỡ, nhưng đừng trông vào nó, vì database chập chờn làm từng máy lần lượt ra rồi vào thì chốt này không bật.`],
      v: sys('Database chậm trong 20 giây', 'app lb api1 db / . . api2 .', 'app-lb lb-api1 lb-api2 api1-db api2-db', {
        'Hỏi luôn cả database': [['Bình thường, máy nào cũng báo ổn.', 'lb>api2 plain ổn không?; lb>api1 plain', { kv: [['Máy đang nhận việc', '2']] }], ['Database chậm. Cả hai máy cùng trả lời “không ổn”.', 'api2>lb bad không ổn; api1>lb bad', { tag: { db: ['đang chậm', 'amber'] }, kv: [['Máy đang nhận việc', '2']] }], ['Load balancer rút cả hai. App lỗi hoàn toàn, kể cả màn hình không cần database.', 'app>lb ask mở menu; lb bad hết máy', { cut: ['lb-api1', 'lb-api2'], tag: { db: ['đang chậm', 'amber'] }, kv: [['Máy đang nhận việc', '0', 1]] }]],
        'Chỉ hỏi máy mình': [['Mỗi máy chỉ trả lời về ổ đĩa và tiến trình của chính nó.', 'lb>api2 plain ổn không?; lb>api1 plain', { kv: [['Máy đang nhận việc', '2']] }], ['Database chậm nhưng hai máy vẫn khoẻ, nên vẫn báo ổn.', 'api2>lb safe ổn; api1>lb safe', { tag: { db: ['đang chậm', 'amber'] }, kv: [['Máy đang nhận việc', '2']] }], ['App chậm đi 20 giây rồi tự hồi. Menu lấy từ cache thì vẫn nhanh.', 'app>lb ask mở menu; lb>api1 ask mở menu', { tag: { db: ['đang chậm', 'amber'] }, kv: [['Máy đang nhận việc', '2', 1]] }]] }) },
    { t: 'Thay từng máy mà không rớt lời gọi nào', s: 'Thay máy', g: 'm', src: ['sre-lbdc', 'k8s-term', 'gc-drain', 'k8s-deploy'], new: { Kubernetes: 'Phần mềm lo việc bật, tắt, thay và theo dõi hàng loạt server cho mình.' }, d: [`
Đưa bản mới lên nghĩa là tắt từng server rồi bật lại. Tắt ngang thì những lời gọi đang làm dở bị đứt giữa chừng. Còn làm đúng thứ tự thì không rớt lời gọi nào:

- **Ngừng nhận việc mới.** Server báo cho load balancer biết mình sắp nghỉ, nhưng cửa vẫn mở.
- **Làm nốt việc đang dở.** Kubernetes, phần mềm quản lý server được dùng rộng rãi nhất, mặc định cho 30 giây rồi mới tắt hẳn.
- **Bật bản mới.** Nó nạp cấu hình, mở sẵn kết nối tới database, xong xuôi mới báo là sẵn sàng.
- **Nhận việc trở lại**, rồi mới tới lượt máy kế tiếp.

Trong vài phút đó, **bản cũ và bản mới chạy song song**. Một khách có thể gọi vào bản mới, rồi lời gọi sau lại rơi vào bản cũ. Vì vậy hai bản phải đọc được dữ liệu của nhau, giống chuyện hai phiên bản app ở chương 11.

Thay xong máy đầu tiên thì dừng lại nhìn số lỗi một lúc. Nếu lỗi tăng thì quay về bản cũ ngay, lúc đó mới có một phần nhỏ khách bị ảnh hưởng.`],
      v: ['timeline', { title: 'Đưa bản mới lên bốn server', unit: 'giây', tick: 20, keys: { run: 'Đang phục vụ', wait: 'Làm nốt việc dở', other: 'Đang khởi động', block: 'Khách gặp lỗi' }, modes: [
        { name: 'Tắt cả loạt', lanes: [1, 2, 3, 4].map(i => ({ n: `Server ${i}`, segs: [[0, 20, 'bản cũ', 'run'], [20, 30, 'khởi động', 'other'], [50, 90, 'bản mới', 'run']] })).concat([{ n: 'Khách', segs: [[20, 30, 'lỗi hết', 'block']] }]), note: 'Nhanh nhất, nhưng 30 giây liền không còn máy nào nhận việc.' },
        { name: 'Từng máy, tắt ngang', lanes: [0, 1, 2, 3].map(i => ({ n: `Server ${i + 1}`, segs: [[0, 10 + i * 30, 'bản cũ', 'run'], [10 + i * 30, 30, 'khởi động', 'other'], ...(i < 3 ? [[40 + i * 30, 100 - i * 30, 'bản mới', 'run']] : [])] })).concat([{ n: 'Khách', segs: [0, 1, 2, 3].map(i => [10 + i * 30, 3, '', 'block']) }]), note: 'Luôn còn ba máy phục vụ. Nhưng mỗi lần tắt là đứt những lời gọi máy đó đang làm dở, và vài lời gọi tới trước khi load balancer kịp biết.' },
        { name: 'Từng máy, rút dần', lanes: [0, 1, 2, 3].map(i => ({ n: `Server ${i + 1}`, segs: [[0, 5 + i * 33, 'bản cũ', 'run'], [5 + i * 33, 8, '', 'wait'], [13 + i * 33, 24, 'khởi động', 'other'], [37 + i * 33, 103 - i * 33, i < 3 ? 'bản mới' : '', 'run']].filter(s => s[1] > 0) })).concat([{ n: 'Khách', segs: [] }]), note: 'Mỗi máy ngừng nhận việc mới, làm nốt việc dở rồi mới tắt. Lâu hơn một chút, và không khách nào gặp lỗi.' }] }] },
    { t: 'Tính số máy, kể cả lúc hỏng mất một máy', s: 'Bao nhiêu máy', g: 'm', src: ['slack-outage', 'aws-cold', 'tinh'], new: { 'AWS Lambda': 'Dịch vụ chạy từng hàm khi có lời gọi, không phải tự thuê và trông server.', 'cold start': 'Lần chạy phải dựng máy mới trước nên chậm hơn hẳn những lần sau.' }, d: [`
Giả sử bạn đo được một server chịu được 400 lời gọi mỗi giây trước khi chậm hẳn. Giờ trưa có 2.200, chia ra là ${calc('2200 / 400', '5,5')}, vậy sáu máy là đủ?

Chưa đủ, vì chương 4 đã cho thấy máy chạy gần đầy thì hàng đợi dài ra rất nhanh. Muốn mỗi máy chỉ bận chừng 60% thì cần ${calc('2200 / (400 * 0.6)', '9,2')}, làm tròn thành 10 máy. Cộng thêm một máy phòng khi có máy hỏng, và một máy đang được thay, thành **12 máy**.

Dịch vụ đám mây có thể tự thêm máy khi đông. Cách này hợp với lúc khách tăng từ từ, chứ không cứu được lúc khách ập tới, vì bật một máy cũng mất một lúc. Nó còn có thể hiểu nhầm. Tháng 1 năm 2021 mạng của Slack bị nghẽn, các server ngồi đợi nên CPU thấp. Hệ thống tưởng là rảnh và **tắt bớt máy** đúng lúc đang cần. Sau đó nó lại cố bật 1.200 máy trong 14 phút, và làm quá tải luôn phần cấp máy mới.

Bản thân load balancer cũng phải có ít nhất hai bản, không thì nó lại thành nơi duy nhất làm đứt cả app.

@ Server chết giữa chừng thì app thấy kết nối bị đứt, hoặc nhận «502», «503». Gọi lại ngay thường là được, vì lời gọi sau vào máy khác. Lời gọi chỉ đọc thì cứ tự thử lại một lần. Lời gọi ghi thì phải kèm idempotency key, vì có thể máy kia đã làm xong rồi mới chết.

# App nội bộ vài trăm người thì một server là đủ. Chọn lúc vắng mà khởi động lại, và viết sẵn script dựng được máy mới trong vài phút. Ít việc hơn nữa thì dùng dịch vụ như **AWS Lambda**. Bạn chỉ đưa lên một hàm, có lời gọi thì nó mới chạy, và chạy bao nhiêu trả tiền bấy nhiêu. Đổi lại, lời gọi nào rơi đúng lúc phải dựng máy mới (**cold start**) thì chậm hơn hẳn. AWS nói chuyện này gặp ở dưới 1% số lời gọi, nhưng app càng vắng khách thì càng hay gặp.`],
      v: ['sum', { title: 'Cần bao nhiêu server?', in: [['Lời gọi mỗi giây', [300, 900, 2200, 6000, 20000], 2], ['Một server chịu được', [100, 200, 400, 1000], 2, x => `${vn(x)} mỗi giây`], ['Muốn mỗi máy bận tối đa', [50, 60, 75, 90, 100], 1, x => `${x}%`]],
        out: (n, cap, u) => { const m = Math.ceil(n / (cap * u / 100)); return [['Số server nên có', `${m + 2} máy`, C.amber], ['Lúc bình thường, mỗi máy bận', `${Math.round(n / ((m + 2) * cap) * 100)}%`, C.sage], ['Mất hai máy thì bận', `${Math.round(n / (m * cap) * 100)}%`, n / (m * cap) > .8 ? C.coral : C.sage]]; },
        say: (n, cap, u) => { const m = Math.ceil(n / (cap * u / 100)); return u > 80 ? `Mất hai máy thì các máy còn lại bận ${Math.round(n / (m * cap) * 100)}%. Lúc đó hàng đợi dài ra, máy nào cũng chậm rồi lần lượt bị rút.` : `${m} máy để gánh việc, cộng một máy phòng hỏng và một máy đang được thay. Mất hai máy thì vẫn còn thở được.`; } }] }
  ],
  quiz: [
    { q: 'Database chậm trong 20 giây. Đúng lúc đó load balancer rút cả tám server ra, và app lỗi hoàn toàn. Nguyên nhân dễ gặp nhất là gì?', a: ['Phép kiểm tra máy hỏi luôn cả database', 'Tám server cùng hết bộ nhớ vào đúng lúc đó', 'Load balancer hỏi thăm từng máy quá thưa'], c: 0, g: 0, at: 4, w: 'Phần dùng chung mà nằm trong phép kiểm tra của từng máy thì nó hỏng là mọi máy cùng “hỏng”. Load balancer chỉ nên hỏi những gì riêng của máy đó.' },
    { q: 'Từ lúc có server thứ hai, vài khách kêu ảnh đại diện vừa đổi lúc hiện lúc không, dù kéo tải lại nhiều lần. Bạn tìm ở đâu trước?', a: ['Kích thước tối đa của ảnh được phép tải lên', 'Số kết nối mỗi server mở tới database', 'Nơi server cất tệp ảnh sau khi khách tải lên'], c: 2, g: 1, at: 3, w: 'Ảnh nằm trên ổ đĩa của máy đã nhận nó, nên chỉ hiện khi lời gọi vào trúng máy đó. Đưa ảnh sang kho tệp chung thì máy nào cũng thấy.' },
    { q: 'Mỗi lần đưa bản mới lên, log lại có vài chục lời gọi bị đứt ngang, dù nhóm đã thay từng máy một. Còn thiếu bước nào?', a: ['Xoá cache trong app trước khi bật bản mới', 'Để máy làm nốt việc đang dở rồi mới tắt', 'Thêm máy để mỗi máy có ít lời gọi hơn'], c: 1, g: 2, at: 5, w: 'Máy phải báo ngừng nhận việc trước, đợi các lời gọi đang làm xong hoặc hết hạn chờ, rồi mới tắt. Nhiều nền tảng có sẵn cài đặt này, chỉ là chưa ai bật.' },
    { q: 'Giờ cao điểm app có 900 request mỗi giây, mỗi server chịu được 300. Bạn xin mấy máy, và giải thích với người trả tiền thế nào?', g: 2, at: 6, own: '900 chia 300 là ba máy, nhưng khi đó máy nào cũng chạy 100% nên chỉ cần hơi đông là chậm hẳn. Tôi muốn mỗi máy bận khoảng 60%, tức là 900 chia 180, ra năm máy. Tôi xin thêm một máy nữa thành sáu, để một máy hỏng hoặc đang được thay thì năm máy kia vẫn đủ. Phần dư không phải lãng phí. Nó mua được việc khách không thấy gì khi có máy hỏng.' },
    { q: 'Bạn cần thay một máy đang giữ 50.000 kết nối WebSocket. Việc này khác gì so với thay một server thường?', old: 'trieu-ket-noi', at: 6, a: ['Phải đóng dần từng nhóm để các app không nối lại cùng lúc', 'Không khác gì, chỉ cần làm nốt các lời gọi đang dở', 'Phải bắt mọi khách cập nhật app trước khi tắt máy đó'], c: 0, w: 'Kết nối này không tự xong như một lời gọi thường. Tắt ngang thì 50.000 app cùng nối lại trong một giây, nên phải bảo app nối sang máy khác theo từng đợt.' }
  ]
}
,
{
  id: 'ban-sao', name: 'Thêm bản sao cho database', sum: 'Bản sao giúp đọc nhanh hơn và đỡ lo mất máy, nhưng nó luôn chậm hơn máy chính một chút. Chương này lo khoảng chậm đó, rồi lo ngày máy chính chết.',
  goals: ['Giải thích được vì sao khách vừa đặt xong mà chưa thấy đơn, và chọn được cách sửa ở app hoặc ở server', 'Nói được bản sao giúp gì cho việc đọc, và vì sao nó không giúp gì cho việc ghi', 'Kể được app và dữ liệu sẽ ra sao khi máy chính chết, và vì sao có bản sao rồi vẫn phải sao lưu'],
  mine: 'Tìm trong app của bạn một màn hình tải lại danh sách ngay sau khi người dùng vừa thêm hoặc sửa. Hỏi người làm backend xem lời gọi đó đọc ở máy chính hay ở bản sao. Rồi hỏi thêm lần gần nhất nhóm thử khôi phục từ bản sao lưu là khi nào.',
  steps: [
    { t: 'Vừa đặt xong mà danh sách đơn vẫn trống', s: 'Vừa đặt đã mất', g: 'v', src: ['pg-ha', 'cam-ds'], new: { 'primary, replica': 'Máy chính là nơi duy nhất nhận ghi. Bản sao chép lại từ máy chính và chỉ cho đọc.' }, d: [`
Nhóm backend vừa thêm một database thứ hai để chia bớt việc. Mọi lần ghi vào **máy chính** (primary), còn các màn hình xem danh sách thì đọc ở **bản sao** (replica). Số đo đẹp hẳn lên, và ngay chiều hôm đó có khách gọi điện.

Khách kể là đặt đơn xong, app báo thành công, mở “Đơn của tôi” thì trống trơn. Khách sợ đơn chưa vào nên đặt thêm lần nữa. Kết quả là hai phần cơm tới cùng lúc.

Đơn đầu tiên không mất đi đâu cả. Nó nằm ở máy chính, còn màn hình danh sách thì hỏi bản sao, mà bản sao lúc đó chưa kịp chép. Chỉ lệch vài phần trăm giây, nhưng app của ta mở danh sách ngay sau khi đặt, tức là hỏi đúng vào lúc lệch.`],
      v: sys('Đặt đơn 88 rồi mở danh sách', 'app api db=Máy_chính / . . db2=Bản_sao', 'app-api api-db api-db2 db-db2', [
        ['Server ghi đơn 88 vào máy chính, xong là báo thành công cho app.', 'app>api ask đặt đơn; api>db data ghi đơn 88', { kv: [['Máy chính', 'có đơn 88'], ['Bản sao', 'chưa có']] }],
        ['App mở “Đơn của tôi”. Để máy chính đỡ việc, server đi hỏi bản sao.', 'app>api ask đơn của tôi; api>db2 ask đơn của An', { kv: [['Máy chính', 'có đơn 88'], ['Bản sao', 'chưa có']] }],
        ['Bản sao chưa nhận được đơn 88 nên trả về danh sách cũ.', 'db2>api bad không có gì; api>app bad trống', { kv: [['Máy chính', 'có đơn 88'], ['Bản sao', 'chưa có', 1]] }],
        ['Một thoáng sau đơn 88 mới được chép sang. Nhưng khách đã nhìn thấy màn hình trống rồi.', 'db>db2 data đơn 88', { kv: [['Máy chính', 'có đơn 88'], ['Bản sao', 'có đơn 88']] }]]) },
    { t: 'Bản sao làm lại từng thay đổi của máy chính', s: 'Chép thế nào', g: 'c', src: ['pg-ha', 'do-pg', 'tinh'], new: { 'replication lag': 'Khoảng thời gian bản sao chậm hơn máy chính.' }, d: [`
Trước khi sửa dữ liệu, database luôn ghi thay đổi đó vào một **nhật ký**, theo đúng thứ tự xảy ra. Ban đầu nhật ký này chỉ để máy tự sửa mình sau khi mất điện. Bản sao tận dụng luôn nó. Máy chính gửi nhật ký sang, bản sao làm lại y hệt từng dòng, nên lúc nào nó cũng giống máy chính của một thoáng trước đó.

Mặc định thì máy chính **không đợi** bản sao. Ghi xong vào ổ đĩa của mình là nó báo xong. Khoảng chậm còn lại gọi là **replication lag**, và tài liệu PostgreSQL nói thường dưới một giây. Trong hình là kết quả đo thử của khoá, ghi ở máy chính rồi quay sang hỏi bản sao. Hai máy này nằm sát nhau, nên ngoài đời còn cộng thêm thời gian đi trên mạng.

Bản sao giúp được **việc đọc**. Ba máy cùng trả lời thì đọc được gần gấp ba. Nhưng nó không giúp gì cho **việc ghi**, vì máy nào cũng phải ghi lại đủ mọi thay đổi. Nếu ghi đã chiếm 70% sức của một máy thì thêm bao nhiêu bản sao, mỗi máy cũng chỉ còn 30% để đọc.`],
      v: ['cols', { title: 'Bao nhiêu lần hỏi bản sao mà chưa thấy', x: 'Đợi bao lâu sau khi ghi mới hỏi', show: v => `${v}%`, modes: [
        { name: 'Máy đang rảnh', list: [['0 ms', 12], ['1 ms', 0], ['5 ms', 0], ['20 ms', 0], ['100 ms', 0]], note: (n, v) => v ? `Hỏi ngay lập tức thì cứ 100 lần có ${v} lần chưa thấy. Ít, nhưng app nhiều khách thì ngày nào cũng có người gặp.` : `Đợi ${n} là lần nào cũng thấy. Lúc vắng thì bản sao theo kịp rất nhanh.` },
        { name: 'Đang ghi rất nhiều', list: [['0 ms', 95], ['1 ms', 52], ['5 ms', 22], ['20 ms', 5], ['100 ms', 0]], note: (n, v) => v ? `Đợi ${n} mà vẫn còn ${v} trên 100 lần chưa thấy. Bản sao phải làm lại hết mọi lần ghi khác rồi mới tới đơn của bạn.` : `Phải đợi tới ${n} mới chắc là thấy.` }] }] },
    { t: 'Để khách luôn thấy điều mình vừa làm', s: 'Thấy việc vừa làm', g: 'm', src: ['cam-ds', 'distsys', 'fs-offline', 'chay'], new: { 'read your writes': 'Bảo đảm rằng ai vừa ghi xong thì chính người đó đọc lại sẽ thấy.' }, d: [`
Bản sao chậm một chút thì người khác không ai biết. Chỉ người vừa bấm nút mới thấy lạ. Cho nên không cần mọi người đều thấy ngay, chỉ cần **người vừa ghi thấy được điều mình ghi**. Tên tiếng Anh của mức này là **read your writes**, và có ba cách làm:

- **App tự giữ.** Phản hồi của lời gọi đặt đơn đã có sẵn cả đơn. App cất nó vào kho trong máy rồi vẽ từ đó, như chương 12. Cách này rẻ nhất mà mở danh sách cũng nhanh nhất.
- **Server đọc máy chính một lúc.** Trong 5 giây sau khi An ghi, mọi lời gọi của An đều đọc ở máy chính. Sau đó thì về lại bản sao.
- **Mang theo vị trí.** Server trả kèm vị trí vừa ghi trong nhật ký. Lần sau app gửi lại vị trí đó, server chỉ hỏi bản sao khi bản sao đã chép tới đó.`, swift({ title: 'Chọn nơi đọc theo vị trí trong nhật ký', run: `không gửi vị trí: ("bản sao", [])
gửi vị trí 1: ("máy chính", ["đơn 88"])
bản sao chép xong: ("bản sao", ["đơn 88"])` })`
struct Database {
    var log: [String] = []        // máy chính đã ghi tới đâu
    var copied = 0                // bản sao đã chép tới đâu

    mutating func insert(_ order: String) -> Int {
        log.append(order)
        return log.count
    }
    // position: app đã biết dữ liệu tới vị trí này
    func orders(from position: Int) -> (String, [String]) {
        copied >= position
            ? ("bản sao", Array(log.prefix(copied)))
            : ("máy chính", log)
    }
}

var database = Database()
let position = database.insert("đơn 88")
print("không gửi vị trí:", database.orders(from: 0))
print("gửi vị trí \(position):", database.orders(from: position))
database.copied = 1
print("bản sao chép xong:", database.orders(from: position))`, `
Bạn nên làm cách đầu tiên dù backend có làm gì hay không. Chỉ cần nhớ một điều, khi danh sách mới tải về mà thiếu đơn vừa đặt thì đừng vội xoá đơn đó khỏi máy. Rất có thể câu trả lời ấy cũ hơn những gì app đang biết. So số phiên bản như ở chương 18 là phân biệt được.`],
      v: seq('Ba cách để An thấy đơn 88', 'app=App api=Server db=Máy_chính db2=Bản_sao', {
        'App tự giữ': [['0>1 ask đặt đơn', 'App gửi đơn lên như bình thường.'], ['1>2 data ghi đơn 88', 'Server ghi vào máy chính.'], ['1>0 ans cả đơn 88', 'Phản hồi mang theo cả đơn vừa tạo.'], ['0 amber cất vào máy', 'App cất đơn vào kho trong máy rồi vẽ danh sách từ kho. Khỏi phải hỏi lại ai.']],
        'Đọc máy chính một lúc': [['1>2 data ghi đơn 88', 'Server ghi đơn, đồng thời nhớ là An vừa ghi.'], ['0>1 ask đơn của tôi', 'Hai giây sau, An mở danh sách.'], ['1>2 ask đơn của An', 'Chưa quá 5 giây nên server hỏi máy chính.'], ['1>0 ans có đơn 88', 'An thấy đơn của mình. Những khách khác vẫn đọc ở bản sao.']],
        'Mang theo vị trí': [['1>0 ans đơn 88, vị trí 501', 'Server cho app biết đơn này nằm ở vị trí 501.'], ['0>1 ask đơn, từ vị trí 501', 'App gửi kèm vị trí đó khi mở danh sách.'], ['3>1 bad mới tới 500', 'Bản sao mới chép tới 500 nên chưa dùng được.'], ['1>2 ask đơn của An', 'Lần này server hỏi máy chính. Lần sau bản sao kịp rồi thì hỏi bản sao.'], ['1>0 ans có đơn 88', 'An thấy đơn, mà máy chính chỉ phải trả lời khi thật sự cần.']] }) },
    { t: 'Kéo tải lại thì đơn hiện ra rồi lại mất', s: 'Lúc có lúc không', g: 'v', src: ['distsys', 'cam-ds', 'pg-ha'], new: { 'monotonic reads': 'Bảo đảm rằng đã thấy bản mới rồi thì lần đọc sau không bị quay về bản cũ.' }, d: [`
Có hai bản sao thì thêm một lỗi khó chịu hơn. Quán mở màn hình đơn, thấy đơn 88. Kéo xuống tải lại, đơn 88 biến mất. Kéo lần nữa, nó hiện ra. Nhìn như app bị ma ám, trong khi mỗi lần tải lại chỉ là rơi vào một bản sao khác, một máy đã chép tới, một máy thì chưa.

Mỗi câu trả lời đọc riêng ra đều chấp nhận được. Điều làm người dùng khó chịu là **thời gian đi lùi**. Yêu cầu đừng đi lùi có tên là **monotonic reads**, và cách giữ cũng không khó:

- **Server ghim mỗi khách vào một bản sao**, chẳng hạn tính từ mã khách. Máy đó có chậm thì khách cũng chỉ thấy chậm, không thấy lùi.
- **App tự bỏ câu trả lời cũ hơn** cái mình đang có, dựa vào số phiên bản hoặc vị trí trong nhật ký. Cần thêm lớp này vì có lúc bản sao được ghim bị hỏng, khách phải chuyển sang máy khác.

~ Bưu cục có hai bảng thông báo thư tới. Nhân viên dán xong bảng bên trái rồi mới sang dán bảng bên phải. Ai cứ quay qua quay lại nhìn cả hai bảng thì thấy thư mình lúc có lúc không. Chọn một bảng rồi chỉ xem bảng đó là hết.`],
      v: sys('Quán kéo tải lại ba lần', 'shop api db2=Bản_sao_1 / . . db3=Bản_sao_2', 'shop-api api-db2 api-db3', {
        'Lần nào cũng chọn đại': [['Lần đầu rơi vào bản sao 1, máy này đã chép tới đơn 88.', 'shop>api ask đơn mới; api>db2 ask đơn mới', { kv: [['Bản sao 1', 'tới đơn 88'], ['Bản sao 2', 'tới đơn 87'], ['Quán thấy', 'đơn 88']] }], ['Tải lại thì rơi vào bản sao 2, máy này chậm hơn.', 'shop>api ask đơn mới; api>db3 ask đơn mới', { kv: [['Bản sao 1', 'tới đơn 88'], ['Bản sao 2', 'tới đơn 87'], ['Quán thấy', 'mất đơn 88', 1]] }], ['Tải lần nữa thì về bản sao 1. Đơn lại hiện ra.', 'shop>api ask đơn mới; api>db2 ask đơn mới', { kv: [['Bản sao 1', 'tới đơn 88'], ['Bản sao 2', 'tới đơn 87'], ['Quán thấy', 'đơn 88']] }]],
        'Ghim vào một máy': [['Quán 7 luôn được đưa tới bản sao 2.', 'shop>api ask đơn mới; api>db3 ask đơn mới', { dim: 'db2', kv: [['Bản sao 2', 'tới đơn 87'], ['Quán thấy', 'tới đơn 87']] }], ['Tải lại vẫn là bản sao 2, giờ nó đã chép xong.', 'shop>api ask đơn mới; api>db3 ask đơn mới', { dim: 'db2', kv: [['Bản sao 2', 'tới đơn 88'], ['Quán thấy', 'đơn 88', 1]] }], ['Đơn 88 tới trễ một chút, nhưng đã hiện là không mất nữa.', 'api>shop ans đơn 88', { dim: 'db2', kv: [['Bản sao 2', 'tới đơn 88'], ['Quán thấy', 'đơn 88', 1]] }]] }) },
    { t: 'Khi máy chính chết thì bản sao lên thay', s: 'Máy chính chết', g: 'c', src: ['gc-sqlha', 'pg-ha', 'hi-numbers', 'do-pg', 'tinh'], new: { failover: 'Việc đưa một bản sao lên làm máy chính khi máy chính hỏng.', 'split brain': 'Hai máy cùng tưởng mình là máy chính, và cùng nhận ghi.' }, d: [`
Máy chính hỏng thì một bản sao được đưa lên làm máy chính mới, gọi là **failover**. Các dịch vụ database cho thuê làm việc này tự động. Google Cloud nói rằng trong khoảng 60 giây đó database không dùng được và mọi kết nối cũ bị đóng. Địa chỉ thì giữ nguyên, nên server chỉ việc nối lại.

Trong một phút ấy khách vẫn xem được dữ liệu ở các bản sao còn lại, còn **đặt đơn thì lỗi hết**. Có hai chuyện khó phải tính trước.

**Có thể mất vài đơn.** Máy chính không đợi bản sao, nên lúc chết sẽ có những đơn chưa kịp chép. Bản sao đang chậm nửa giây mà đúng phút đông nhất thì mất ${calc('83 * 0.5', '42')} đơn, và cả 42 khách đều đã được báo là thành công. Muốn không mất thì bảo máy chính đợi ít nhất một bản sao ghi xong rồi mới báo. Đổi lại lần ghi nào cũng chậm thêm một lượt đi về. Hai máy sát nhau thì từ 0,16 ms lên 0,25 ms, chẳng đáng kể. Hai máy ở hai châu lục thì cộng thêm 50 tới 150 ms.

**Có thể có hai máy chính.** Đôi khi máy chính không chết mà chỉ đứt mạng vài giây. Bản sao vội lên thay, thế là hai nơi cùng nhận đơn, và không ai ghép lại được cho đúng. Lỗi này gọi là **split brain**. Vì vậy hệ thống phải chắc chắn tắt được máy cũ rồi mới đưa máy mới lên, và đó là lý do nó đợi chừng nửa phút thay vì vài giây.`],
      v: ['timeline', { title: 'Máy chính có chuyện ở giây thứ 20', unit: 'giây', tick: 20, keys: { run: 'Nhận ghi được', other: 'Chép theo', wait: 'Đợi cho chắc rồi lên thay', block: 'Hỏng hoặc báo lỗi' }, modes: [
        { name: 'Máy chính chết thật', note: 'Khoảng một phút không đặt được đơn. Màn hình xem đơn cũ vẫn chạy nhờ bản sao thứ hai.', lanes: [{ n: 'Máy chính cũ', segs: [[0, 20, 'nhận ghi', 'run'], [20, 80, 'chết', 'block']] }, { n: 'Bản sao 1', segs: [[0, 20, 'chép', 'other'], [20, 60, 'đợi rồi lên thay', 'wait'], [80, 20, 'nhận ghi', 'run']] }, { n: 'Bản sao 2', segs: [[0, 100, 'vẫn cho đọc', 'other']] }, { n: 'Đặt đơn', segs: [[0, 20, 'được', 'run'], [20, 60, 'lỗi', 'block'], [80, 20, 'được', 'run']] }] },
        { name: 'Chỉ đứt mạng 5 giây', note: 'Bản sao lên thay quá vội. Từ giây 23 có hai máy cùng nhận đơn, và số đơn bị chia làm hai phần không khớp nhau.', lanes: [{ n: 'Máy chính cũ', segs: [[0, 20, 'nhận ghi', 'run'], [20, 5, '', 'block'], [25, 75, 'vẫn nhận ghi', 'run']] }, { n: 'Bản sao 1', segs: [[0, 20, 'chép', 'other'], [20, 3, '', 'wait'], [23, 77, 'cũng nhận ghi', 'run']] }, { n: 'Bản sao 2', segs: [[0, 100, 'không biết theo ai', 'other']] }, { n: 'Đặt đơn', segs: [[0, 20, 'được', 'run'], [20, 3, '', 'block'], [23, 77, 'mỗi máy giữ một phần', 'block']] }] }] }] },
    { t: 'Có bản sao rồi vẫn phải sao lưu', s: 'Sao lưu', g: 'm', src: ['pg-backup', 'pg-ha', 'tinh'], new: { 'point-in-time recovery': 'Dựng lại database đúng như ở một thời điểm bất kỳ, từ bản sao lưu cộng với nhật ký.' }, d: [`
Một chiều thứ ba, có người chạy lệnh huỷ đơn mà quên điều kiện, thế là cả bảng thành “đã huỷ”. Bản sao chép rất đúng và rất nhanh, nên chỉ vài phần nghìn giây sau nó cũng “đã huỷ” hết. Bản sao cứu bạn khi **máy hỏng**. Còn khi **dữ liệu bị sửa sai** thì nó sai theo.

Trường hợp đó cần bản sao lưu. Cách làm phổ biến là mỗi ngày chụp lại cả database một lần, rồi cất liên tục nhật ký ghi sang một nơi khác. Có hai phần này thì dựng lại được đúng thời điểm mình muốn, chẳng hạn 17 giờ 14 phút, ngay trước lúc lệnh kia chạy. Cách này gọi là **point-in-time recovery**.

Dựng lại cũng mất thời gian. Dữ liệu của app sau một năm là 365 GB, chép về với tốc độ 100 MB mỗi giây thì mất ${calc('365e9 / 100e6 / 3600', '1')} giờ, chưa kể chạy lại nhật ký. Vì vậy hãy thử khôi phục thật vài tháng một lần. Lúc đó mới biết bản sao lưu có dùng được không, và mất bao lâu.

@ Trong phút đổi máy, app vẫn mở được danh sách nhưng đặt đơn thì nhận «503». Hãy giữ đơn trong hàng chờ gửi (chương 16) và nói rõ là đơn chưa được gửi. Còn khi dữ liệu được khôi phục về một giờ trước, app sẽ giữ những đơn mà server không còn biết, nên lần đồng bộ kế tiếp phải lấy lại từ đầu.

# App nhỏ thì một database có sao lưu là đủ, miễn là bạn chịu được nửa giờ ngừng khi máy hỏng. Nếu cần bản sao, hãy bắt đầu bằng một bản chỉ để thay thế, và cứ đọc ở máy chính. Đỡ hẳn chuyện lệch, mà một máy thường vẫn đọc dư sức.`],
      v: ['sorter', { title: 'Có bản sao rồi, chuyện này có cứu được không?', ask: 'Chỉ có bản sao mà không có sao lưu thì có qua được không?', yes: 'Bản sao là đủ', no: 'Phải có sao lưu', items: [
        { txt: 'Ổ đĩa của máy chính cháy', yes: true, why: 'Bản sao có gần đủ dữ liệu và lên thay trong khoảng một phút. Có thể mất vài đơn cuối.' },
        { txt: 'Ai đó xoá nhầm bảng khách hàng', yes: false, why: 'Lệnh xoá cũng được chép sang bản sao gần như ngay lập tức. Phải khôi phục về lúc trước khi xoá.' },
        { txt: 'Bản server mới tính sai giá cho 5.000 đơn', yes: false, why: 'Giá sai được ghi vào mọi bản sao. Cần bản sao lưu để biết giá đúng trước đó là bao nhiêu.' },
        { txt: 'Khởi động lại máy chính để nâng cấp', yes: true, why: 'Đưa bản sao lên thay trước, nâng cấp máy cũ sau. Khách chỉ thấy lỗi một lúc ngắn.' },
        { txt: 'Kẻ xấu chiếm được quyền và mã hoá hết dữ liệu', yes: false, why: 'Bản sao cũng bị mã hoá theo. Bản sao lưu phải nằm ở nơi mà tài khoản đó không xoá được.' }] }] }
  ],
  quiz: [
    { q: 'Từ khi có bản sao, vài khách đặt xong không thấy đơn trong danh sách nên đặt thêm lần nữa. Cách nào sửa được ngay ở phía app?', a: ['Cất đơn trong phản hồi vào kho trong máy rồi vẽ từ đó', 'Đợi năm giây rồi mới cho khách mở danh sách đơn', 'Gọi API danh sách ba lần liền rồi gộp kết quả lại'], c: 0, g: 0, at: 3, w: 'App đã có sẵn đơn trong tay, khỏi cần hỏi lại. Đợi năm giây vừa bắt khách chờ vừa không chắc, vì lúc server đang bận thì bản sao có thể chậm hơn thế.' },
    { q: 'Việc ghi vị trí shipper chiếm 70% sức của máy chính. Nhóm muốn thêm ba bản sao cho đỡ tải. Kết quả sẽ thế nào?', a: ['Mỗi máy chỉ còn phải gánh một phần tư số lần ghi', 'Máy nào cũng vẫn mất 70% sức cho việc ghi', 'Máy chính rảnh hẳn vì các bản sao ghi thay nó'], c: 1, g: 1, at: 2, w: 'Bản sao phải làm lại mọi lần ghi của máy chính. Muốn bớt ghi thì phải gom bớt lần ghi, chuyển phần vị trí sang kho khác, hoặc chia dữ liệu ra (chương 27 và 29).' },
    { q: 'Một lệnh viết thiếu điều kiện làm mọi đơn thành “đã huỷ”. Nhóm đang có hai bản sao. Bạn làm gì để lấy lại dữ liệu?', a: ['Đưa bản sao nào chậm hơn lên làm máy chính', 'Tắt máy chính để hai bản sao giữ lại dữ liệu cũ', 'Khôi phục từ bản sao lưu về ngay trước lúc đó'], c: 2, g: 2, at: 6, w: 'Lệnh sai chạy sang bản sao chỉ sau vài phần nghìn giây, không ai kịp chặn. Chỉ bản sao lưu cộng nhật ký ghi mới đưa bạn về được phút trước đó.' },
    { q: 'Máy chính của database chết lúc 12 giờ trưa. Hãy kể cho sếp nghe trong phút đầu tiên khách thấy gì, dữ liệu nào có thể mất, và app nên làm gì.', g: 2, at: 5, own: 'Khoảng một phút, khách vẫn xem được menu và đơn cũ vì các bản sao còn chạy, nhưng đặt đơn thì lỗi. Những đơn ghi trong nửa giây cuối có thể chưa kịp sang bản sao nên sẽ mất, chừng vài chục đơn. App nên giữ đơn trong hàng chờ, nói rõ là chưa gửi được, rồi thử lại với cùng một khoá. Khi máy chính mới lên, hàng chờ tự gửi nốt. Sau đó cần dò lại các đơn cuối, vì có khách đã thấy báo thành công mà đơn không còn.' },
    { q: 'Trong một phút đổi máy chính, lần gửi đơn nào cũng nhận «503». App nên xử lý những đơn đó thế nào?', old: 'mat-mang', at: 5, a: ['Báo lỗi rồi xoá đơn để khách nhập lại từ đầu', 'Giữ trong hàng chờ và thử lại với cùng một khoá', 'Mỗi lần thử lại thì tạo một đơn mới, khoá mới'], c: 1, w: '«503» là lỗi tạm thời nên đáng để thử lại. Giữ nguyên khoá vì có thể đơn đã được ghi ngay trước lúc máy chính chết và đã kịp chép sang bản sao.' }
  ]
},
{
  id: 'cache-server', name: 'Cache ở server và CDN', sum: 'Cùng một menu thì chỉ nên hỏi database một lần. Chương này đặt cache vào giữa, giữ cho giá không bị cũ, và lo trước cho ngày cache biến mất.',
  goals: ['Tính được cache đỡ cho database bao nhiêu, và database phải gánh gì khi cache mất', 'Giữ cho khách không thấy giá cũ quá lâu, kể cả khi đọc và ghi chen vào nhau', 'Chọn được dữ liệu nào nên cache, đặt ở đâu và giữ bao lâu'],
  mine: 'Mở công cụ xem mạng, tải lại màn hình đầu tiên của app rồi đọc «Cache-Control» của từng phản hồi. Phản hồi nào giống nhau với mọi khách mà lại ghi «no-store» thì đem hỏi backend. Phản hồi nào riêng của một khách mà ghi «public» thì báo ngay.',
  steps: [
    { t: 'Một menu bị hỏi 880 lần mỗi giây', s: 'Hỏi mãi một câu', g: 'v', src: ['tinh', 'bl-cache', 'az-cache'], new: { 'hit ratio': 'Tỉ lệ số lần hỏi mà cache có sẵn câu trả lời.' }, d: [`
Trong giờ trưa, cứ mười request thì có bốn request là mở menu. Tính ra là ${calc('2200 * 0.4', '880')} lần mỗi giây database phải ghép quán, món, giá và ảnh lại thành menu. Mà cả ngày quán chỉ sửa menu đôi ba lần. Database đang làm đi làm lại một việc mà câu trả lời không hề đổi.

**Cache** là nơi giữ sẵn câu trả lời đó, thường nằm trong bộ nhớ của một máy riêng nên trả lời chưa tới 1 ms. Con số đáng để ý nhất là **hit ratio**, tức tỉ lệ số lần hỏi mà cache có sẵn.

Con số này dễ đọc nhầm. Từ 90% lên 99% nghe như chỉ khá hơn một chút. Nhưng nếu cả 2.200 request mỗi giây lúc trưa đều hỏi cache, phần rơi xuống database giảm từ ${calc('2200 * 0.1', '220')} còn ${calc('2200 * 0.01', '22')} câu mỗi giây, tức là nhẹ đi **mười lần**. Vì vậy hãy nhìn vào phần không có sẵn, đừng nhìn phần có sẵn.

Cũng theo cách đó, cache từ 99% tụt xuống 90% thì database đột nhiên nặng gấp mười. Bước 5 sẽ nói kỹ chuyện này.`],
      v: ['sum', { title: 'Cache đỡ cho database bao nhiêu?', in: [['Số lần hỏi mỗi giây', [100, 880, 2200, 6000, 20000], 2], ['Cache có sẵn', [0, 50, 80, 90, 95, 99], 3, x => `${x}% số lần`]],
        out: (n, h) => { const m = Math.round(n * (100 - h) / 100); return [['Database phải trả lời', `${vn(m)} mỗi giây`, m > 1000 ? C.coral : C.sage], ['Khách đợi trung bình', `${vn(round3(h / 100 * 1 + (100 - h) / 100 * 20))} ms`, C.amber], ['Lúc cache mất hết', `${vn(n)} mỗi giây`, n > 1000 ? C.coral : C.sage]]; },
        say: (n, h) => `Tính với cache trả lời trong 1 ms, database trong 20 ms. ` + (h === 0 ? 'Chưa có cache thì database gánh hết.' : `Cứ 100 lần hỏi thì ${100 - h} lần rơi xuống database. ` + (h >= 95 ? 'Nhẹ hẳn, nhưng cũng vì thế mà không ai nhận ra database đã yếu so với lượng khách.' : 'Tăng thêm vài phần trăm nữa sẽ đỡ hơn nhiều so với bạn nghĩ.')) }] },
    { t: 'Hỏi cache trước, không có mới hỏi database', s: 'Hỏi cache trước', g: 'c', src: ['az-cache', 'bl-cache', 'gh-primer', 'chay'], new: { 'cache-aside': 'Cách dùng cache phổ biến nhất. Server hỏi cache trước, không có thì đọc database rồi tự cất vào cache.', TTL: 'Thời gian một mục được giữ trong cache trước khi bị coi là hết hạn.', 'write-through, write-behind, refresh-ahead': 'Ba cách khác để giữ cache khớp với database. Ghi cả hai nơi cùng lúc, ghi cache trước rồi database sau, hoặc lấy bản mới trước khi hết hạn.' }, d: [`
Cách dùng phổ biến nhất gọi là **cache-aside**. Cần menu của quán 7 thì server hỏi cache trước. Có thì trả về luôn. Không có thì đọc database, cất vào cache một bản, rồi trả về. Mỗi bản cất vào kèm một thời hạn gọi là **TTL**, hết hạn thì lần hỏi sau phải đọc lại.`, swift({ title: 'Ba phút, 1.800 lần mở menu', run: '1.800 lần mở menu, hỏi database 3 lần' })`
struct MenuCache {
    private var saved: [Int: (menu: String, until: Int)] = [:]
    private(set) var asked = 0    // số lần hỏi database

    mutating func menu(of shop: Int, now: Int) -> String {
        if let hit = saved[shop], now < hit.until {
            return hit.menu
        }
        asked += 1
        let menu = "menu quán \(shop)"  // đọc từ database
        saved[shop] = (menu, now + 60)  // giữ 60 giây
        return menu
    }
}

var cache = MenuCache()
for second in 0..<180 {
    for _ in 1...10 { _ = cache.menu(of: 7, now: second) }
}
print("1.800 lần mở menu, hỏi database \(cache.asked) lần")`, `
Cache thường nằm ở một máy riêng như Redis, cho mọi server dùng chung. Mỗi server giữ riêng một bản cũng được và còn nhanh hơn, nhưng mười hai server thì phải hỏi database mười hai lần, và mỗi máy có thể giữ một giá khác nhau.

Bạn có thể nghe thêm vài tên khác, mỗi tên là một cách xếp thứ tự việc ghi:

${grid('Tên|Làm thế nào|Đổi lại', [
  ['Write-through', 'Ghi vào cache và database cùng lúc', 'Cache luôn mới, nhưng lần ghi nào cũng chậm hơn'],
  ['Write-behind', 'Ghi vào cache trước, database ghi sau', 'Ghi rất nhanh, nhưng cache mất là mất dữ liệu'],
  ['Refresh-ahead', 'Tự lấy bản mới trước khi hết hạn', 'Khách không phải đợi, nhưng tốn công lấy cả mục không ai hỏi']], 'Ba cách dùng cache khác ngoài cache-aside')}

~ Nhân viên quầy chép bảng cước ra một tờ giấy để ngay trước mặt. Khách hỏi thì nhìn tờ giấy, khỏi vào kho mở sổ. Mỗi sáng bỏ tờ cũ, chép tờ mới.`],
      v: sys('Mở menu quán 7', 'app api cache / . . db', 'app-api api-cache api-db', {
        'Có sẵn': [['Server hỏi cache trước.', 'app>api ask menu 7; api>cache ask menu 7', { dim: 'db', kv: [['Đã mất', '1 ms']] }], ['Cache có sẵn nên trả về luôn. Database không biết gì.', 'cache>api ans menu 7; api>app ans menu 7', { dim: 'db', kv: [['Đã mất', '2 ms', 1]] }]],
        'Chưa có': [['Cache không có menu của quán này.', 'app>api ask menu 7; api>cache ask menu 7', { kv: [['Đã mất', '1 ms']] }], ['Server đành hỏi database.', 'cache>api bad không có; api>db ask menu 7', { kv: [['Đã mất', '2 ms']] }], ['Có câu trả lời rồi thì vừa trả cho app, vừa cất vào cache kèm hạn 60 giây.', 'db>api data menu 7; api>cache data menu 7, 60 giây; api>app ans menu 7', { kv: [['Đã mất', '22 ms', 1]] }]],
        'Vừa hết hạn': [['Bản trong cache đã quá 60 giây nên không dùng nữa.', 'app>api ask menu 7; api>cache ask menu 7', { tag: { cache: ['hết hạn', 'amber'] }, kv: [['Đã mất', '1 ms']] }], ['Khách này chịu đợi lâu hơn một chút. Những khách sau lại nhanh như cũ.', 'api>db ask menu 7; api>cache data menu mới', { kv: [['Đã mất', '22 ms', 1]] }]] }) },
    { t: 'Quán sửa giá mà khách vẫn thấy giá cũ', s: 'Cache bị cũ', g: 'c', src: ['fb-memcache', 'az-cache', 'bl-cache'], new: { lease: 'Tờ phiếu cache đưa cho người đang đi lấy dữ liệu mới. Dữ liệu bị xoá giữa chừng thì phiếu mất hiệu lực.' }, d: [`
Quán tăng giá phở từ 45.000 lên 50.000 đồng. Nếu chỉ trông vào TTL thì trong tối đa một phút nữa khách vẫn thấy giá cũ. Muốn nhanh hơn, server **ghi database xong thì xoá luôn bản trong cache**. Lần hỏi kế tiếp sẽ tự lấy giá mới.

Nên xoá chứ đừng ghi đè giá mới vào cache. Hai nhân viên cùng sửa giá thì hai lần ghi đè có thể tới cache ngược thứ tự, còn xoá thì xoá hai lần cũng như một.

Vẫn còn một khe hở nhỏ. Server A đọc giá cũ từ database rồi bị chậm một nhịp. Đúng lúc đó server B ghi giá mới và xoá cache. Xong xuôi, server A mới cất giá cũ vào. Từ đó **không còn ai xoá nó nữa**.

Facebook gặp chuyện này và giải bằng một tờ phiếu, gọi là **lease**. Khi không có sẵn dữ liệu, cache đưa cho server một phiếu để đi lấy. Có người xoá mục đó thì phiếu bị huỷ, và lần cất đến muộn sẽ bị từ chối. Phiếu này còn được việc thứ hai, là trong lúc một server đang đi lấy thì các server khác chỉ cần đợi. Nhờ vậy, với những khoá hay bị hỏi dồn, đỉnh truy vấn của họ giảm từ 17.000 xuống 1.300 câu mỗi giây.

! Dù có xoá cẩn thận, bạn vẫn nên đặt TTL cho mọi mục. Lệnh xoá có thể thất lạc trên đường, và TTL là chốt cuối để dữ liệu sai tự mất đi.`],
      v: seq('Tăng giá phở từ 45 lên 50 nghìn', 'api1=Server_A cache=Cache db=Database api2=Server_B', {
        'Ghi xong rồi xoá': [['3>2 data ghi giá 50', 'Quán sửa giá. Server B ghi vào database trước.', [['Cache', '45'], ['Database', '50']]], ['3>1 amber xoá menu 7', 'Rồi mới xoá bản trong cache.', [['Cache', 'trống'], ['Database', '50']]], ['0>2 ask đọc menu 7', 'Khách sau vào server A. Cache trống nên đọc database.', [['Cache', 'trống'], ['Database', '50']]], ['0>1 data cất giá 50', 'Giá mới vào cache. Từ đây ai cũng thấy đúng.', [['Cache', '50', 1], ['Database', '50']]]],
        'Đọc chen vào giữa': [['2>0 ans giá 45', 'Server A đọc được giá cũ, rồi bị chậm một nhịp.', [['Cache', 'trống'], ['Database', '45']]], ['3>2 data ghi giá 50', 'Đúng lúc đó quán sửa giá.', [['Cache', 'trống'], ['Database', '50']]], ['3>1 amber xoá menu 7', 'Cache đang trống nên không có gì để xoá.', [['Cache', 'trống'], ['Database', '50']]], ['0>1 bad cất giá 45', 'Giờ server A mới cất giá cũ vào. Khách thấy giá sai tới khi hết hạn.', [['Cache', '45', 1], ['Database', '50']]]],
        'Có phiếu': [['1>0 ans phiếu số 5', 'Cache trống nên đưa server A một tờ phiếu để đi lấy.', [['Cache', 'trống'], ['Phiếu số 5', 'còn hiệu lực']]], ['2>0 ans giá 45', 'Server A đọc được giá cũ.', [['Cache', 'trống'], ['Phiếu số 5', 'còn hiệu lực']]], ['3>1 amber xoá menu 7', 'Quán vừa sửa giá. Xoá menu thì phiếu số 5 cũng bị huỷ.', [['Cache', 'trống'], ['Phiếu số 5', 'đã huỷ']]], ['0x1 bad giá 45, phiếu 5', 'Cache thấy phiếu đã huỷ nên không nhận. Lần hỏi sau sẽ lấy giá mới.', [['Cache', 'trống', 1], ['Phiếu số 5', 'đã huỷ']]]] }) },
    { t: 'CDN trả lời ngay từ thành phố của khách', s: 'CDN', g: 'c', src: ['mdn-cache', 'rfc-cache', 'cf-tiered', 'gh-primer', 'tinh'], new: { CDN: 'Mạng lưới máy đặt ở nhiều thành phố, giữ sẵn bản sao của các phản hồi để trả lời ở gần khách.', 'push CDN, pull CDN': 'Hai cách đưa tệp lên CDN. Mình đẩy lên từ trước, hoặc CDN tự về lấy khi có người hỏi lần đầu.' }, d: [`
Cache vừa rồi nằm cạnh server, mà server của ta đặt ở Singapore. Khách ở Hà Nội mở app vẫn phải đi một vòng qua Singapore cho từng tấm ảnh. **CDN** là rất nhiều cụm máy đặt sẵn ở các thành phố khắp thế giới, giữ bản sao của các phản hồi HTTP. Khách hỏi thì cụm máy gần nhất trả lời, không có mới về hỏi server của ta.

CDN không đoán xem được giữ gì, mà làm theo lời dặn trong phản hồi, giống như app ở chương 13:

${grid('Phản hồi|Lời dặn nên ghi|Nghĩa là', [
  ['Ảnh món, tên tệp có phiên bản', '«public, max-age=31536000»', 'Giữ cả năm. Đổi ảnh thì đổi tên tệp'],
  ['Menu của quán', '«public, max-age=0, s-maxage=30»', 'CDN giữ 30 giây, còn app thì hỏi lại mỗi lần'],
  ['Đơn của tôi', '«private, no-cache»', 'CDN không được giữ. Máy khách giữ được nhưng phải hỏi lại']], 'Ba loại phản hồi và lời dặn cho CDN')}

Ảnh là phần được lợi nhất. Chương 3 tính ra mỗi ngày app tải 6 TB ảnh, và gần hết sẽ do CDN gánh. Tệp lớn thì có thể đẩy lên CDN từ trước (push CDN), còn thường thì cứ để CDN tự về lấy khi có người hỏi lần đầu (pull CDN).

Mỗi thành phố một cụm máy thì lần đầu ở thành phố nào cũng phải về hỏi server. Các CDN lớn xếp thêm một tầng ở giữa. Cụm ở gần khách không có thì hỏi cụm tầng trên, chỉ tầng trên mới được về hỏi server của ta.

! Ghi nhầm «public» cho phản hồi riêng của một khách là lộ dữ liệu thật sự. Người thứ hai hỏi cùng địa chỉ sẽ nhận được đơn hàng, tên và số điện thoại của người thứ nhất. Mọi phản hồi cần đăng nhập nên mặc định là «private».`],
      v: sys('Khách ở Hà Nội, server ở Singapore', 'app cdn=CDN_Hà_Nội api db', 'app-cdn cdn-api api-db', {
        'Ảnh món': [['Người đầu tiên xem ảnh. CDN ở Hà Nội chưa có nên về hỏi server.', 'app>cdn ask pho-v3.webp; cdn>api ask pho-v3.webp', { dim: 'db', kv: [['CDN giữ', 'chưa có gì'], ['Đường đi và về', '4.400 km']] }], ['CDN giữ lại một bản vì phản hồi ghi được giữ cả năm.', 'api>cdn data ảnh 60 KB; cdn>app ans ảnh 60 KB', { dim: 'db', kv: [['CDN giữ', 'ảnh pho-v3'], ['Đường đi và về', '4.400 km']] }], ['Từ người thứ hai trở đi, ảnh tới từ ngay trong thành phố.', 'app>cdn ask pho-v3.webp; cdn>app ans ảnh 60 KB', { dim: 'api db', kv: [['CDN giữ', 'ảnh pho-v3'], ['Đường đi và về', 'trong thành phố', 1]] }]],
        'Đơn của tôi': [['Phản hồi này riêng của An nên CDN chỉ chuyển tiếp.', 'app>cdn ask đơn của An; cdn>api ask đơn của An', { kv: [['CDN giữ', 'không gì cả']] }], ['Server ghi «private». CDN đưa về cho An rồi quên luôn.', 'api>cdn ans đơn của An; cdn>app ans đơn của An', { kv: [['CDN giữ', 'không gì cả', 1]] }]],
        'Ghi nhầm public': [['Đơn của An bị ghi «public». CDN giữ lại một bản như với ảnh.', 'api>cdn data đơn của An; cdn>app ans đơn của An', { kv: [['CDN giữ', 'đơn của An'], ['Bình thấy', 'chưa mở app']] }], ['Bình mở màn hình đơn của mình. Địa chỉ giống hệt nên CDN đưa bản đang giữ.', 'app>cdn ask đơn của Bình; cdn>app bad đơn của An', { dim: 'api db', kv: [['CDN giữ', 'đơn của An'], ['Bình thấy', 'đơn của An', 1]] }]] }) },
    { t: 'Cache biến mất thì database sập theo', s: 'Cache biến mất', g: 'v', src: ['bl-cache', 'fb-memcache', 'redis-evict', 'tinh'], new: { 'thundering herd': 'Rất nhiều lời gọi cùng ùa vào một lúc vì cùng đợi một điều.', 'request coalescing': 'Nhiều người cùng hỏi một câu thì chỉ một người đi hỏi, những người còn lại đợi chung câu trả lời.' }, d: [`
Cache chạy êm cả năm, 90% số câu được trả lời ở đó. Trong năm ấy khách tăng gấp ba mà không ai để ý database, vì nó vẫn nhàn. Rồi một tối cache khởi động lại, trống trơn. Database đang quen 220 câu mỗi giây bỗng nhận đủ ${calc('220 / 0.1', '2.200')}, mà câu ghép menu khá nặng nên máy chỉ làm được chừng 1.000. Nó chậm đi, khách bấm lại, và càng chậm hơn.

Amazon gọi tình trạng này là **nghiện cache**. Cache từ chỗ giúp cho nhanh đã thành phần bắt buộc phải có, mà không ai quyết định như vậy cả.

Có một dạng nhỏ hơn mà hay gặp hơn. Quán đang nổi có menu bị hỏi 880 lần mỗi giây. Bản trong cache vừa hết hạn thì cả trăm lời gọi cùng thấy trống, cùng chạy xuống database hỏi đúng một câu. Người ta gọi cảnh này là **thundering herd**. Bốn việc nên làm sẵn:

- **Gộp lời gọi** (request coalescing). Nhiều người hỏi cùng một câu thì một người đi, cả nhóm đợi. Bạn đã làm đúng cách này với refresh token ở chương 10.
- **Cho TTL lệch nhau.** Thay vì 60 giây thì lấy ngẫu nhiên từ 50 tới 70, để hàng nghìn mục không hết hạn cùng một giây.
- **Giữ bản cũ để phòng.** Quá 60 giây thì thử lấy bản mới. Nếu database không trả lời thì cứ dùng bản cũ, tối đa một giờ.
- **Thử tắt cache khi vắng khách**, để biết database chịu được bao nhiêu. Cache mới bật thì cho khách vào từ từ.`],
      v: ['cols', { title: 'Số câu hỏi rơi xuống database', x: 'Cache còn', cap: [1000, 'sức của database'], modes: [
        { name: 'Mất dần cache', list: [['đủ máy', 220], ['9 phần 10', 418], ['một nửa', 1210], ['trống trơn', 2200]], at: 0, note: (n, v) => `Cache còn ${n} thì mỗi giây có ${vn(v)} câu rơi xuống database. ` + (v > 1000 ? 'Quá sức. Từ đây câu nào cũng chậm, kể cả câu đặt đơn vốn không liên quan gì tới cache.' : 'Vẫn trong sức chịu.') },
        { name: 'Một menu hết hạn', x: 'Database trả lời', list: [['trong 20 ms', 18], ['trong 100 ms', 88], ['trong 500 ms', 440], ['trong 2 giây', 1760]], at: 2, note: (n, v) => `Database trả lời ${n} thì trong lúc đó đã có ${vn(v)} lời gọi cùng hỏi một menu. Database càng chậm thì càng bị hỏi nhiều hơn.` },
        { name: 'Có gộp lời gọi', x: 'Database trả lời', list: [['trong 20 ms', 1], ['trong 100 ms', 1], ['trong 500 ms', 1], ['trong 2 giây', 1]], at: 2, note: n => `Database trả lời ${n} hay lâu hơn nữa thì cũng chỉ bị hỏi một lần. Những khách khác đợi chung câu trả lời đó.` }] }] },
    { t: 'Nên cache gì, và giữ trong bao lâu', s: 'Cache gì, bao lâu', g: 'm', src: ['bl-cache', 'az-cache', 'mdn-cache', 'redis-evict'], d: [`
Trước khi cache một dữ liệu, bạn hỏi ba câu. Nó được đọc nhiều hơn ghi bao nhiêu lần? Nhiều người có dùng chung một bản không? Và nếu nó cũ một phút thì ai thiệt?

${grid('Dữ liệu|Giữ ở đâu, bao lâu|Nếu bị cũ thì sao', [
  ['Ảnh món', 'CDN và máy khách, cả năm', 'Không cũ được, vì đổi ảnh là đổi tên'],
  ['Menu và giá', 'Cache ở server 5 phút, quán sửa là xoá', 'Khách thấy giá cũ, lúc đặt phải tính lại'],
  ['Quán đang mở hay đóng', 'Cache ở server, 30 giây', 'Khách chọn món rồi mới biết quán đóng'],
  ['Kết quả “không tìm thấy”', 'Cache ở server, vài giây', 'Quán vừa mở chưa hiện ra ngay'],
  ['Số lượt mã giảm giá còn lại', 'Không cache để quyết định', 'Phát quá số lượt, mất tiền thật'],
  ['Tổng tiền lúc đặt đơn', 'Không cache, tính từ database', 'Thu sai tiền']], 'Sáu loại dữ liệu, nơi giữ và hậu quả khi bị cũ')}

Cache đầy thì phải bỏ bớt, và cách hay dùng là bỏ mục lâu nhất chưa ai hỏi tới, giống LRU ở chương 13. Nếu thấy mục mới vào đã bị bỏ ngay thì cache quá nhỏ, và tỉ lệ có sẵn sẽ thấp dù bạn chỉnh TTL kiểu gì.

@ Cache cũ thì app hiện giá 45.000 mà đến lúc đặt server tính 50.000. Đừng âm thầm thu 50.000. Server nên trả lỗi “giá đã đổi” kèm giá mới, app hiện cả hai giá rồi để khách bấm lại. Còn cache chết thì mọi màn hình cùng chậm, và dữ liệu cất sẵn trong máy khách sẽ cứu được phần lớn.

# Câu hỏi đã có index và chạy dưới 1 ms thì cache không nhanh hơn được bao nhiêu, mà lại thêm một nơi có thể cũ. Dữ liệu mỗi khách một khác và chỉ được đọc một lần thì cache cũng vô ích, vì hiếm khi có người hỏi lại.`],
      v: ['sorter', { title: 'Có nên đặt cache ở server không?', ask: 'Dữ liệu này có nên giữ trong cache dùng chung không?', yes: 'Nên', no: 'Không nên', items: [
        { txt: 'Danh sách 50 quán nổi bật ở trang chủ, ai xem cũng như nhau', yes: true, why: 'Đọc hàng nghìn lần mỗi giây, đổi vài lần mỗi ngày, cũ một phút không ai thiệt. Trường hợp đẹp nhất của cache.' },
        { txt: 'Số lượt còn lại của mã giảm giá, dùng để quyết định cho dùng hay không', yes: false, why: 'Cũ một giây là phát quá số lượt. Quyết định phải dựa vào database. Con số để hiện cho vui thì cache được.' },
        { txt: 'Hồ sơ của một khách, mỗi ngày họ mở một lần', yes: false, why: 'Lần sau hỏi tới thì đã hết hạn từ lâu. Hãy giữ trong máy của chính khách đó.' },
        { txt: 'Phí giao hàng theo quận, mỗi tuần đổi một lần', yes: true, why: 'Bảng nhỏ, ai cũng dùng, ít khi đổi. Nhớ xoá cache khi đổi giá, và tính lại lúc đặt đơn.' },
        { txt: 'Câu tìm đơn theo mã, đã có index, mất 0,2 ms', yes: false, why: 'Đã nhanh sẵn. Thêm cache chỉ thêm một nơi để dữ liệu bị cũ.' }] }] }
  ],
  quiz: [
    { q: 'Hit ratio của cache tụt từ 99% xuống 95% sau một bản cập nhật. Người trực nói “vẫn trên 90% nên ổn”. Bạn thấy sao?', a: ['Ổn thật, vì khách chỉ chậm đi khoảng bốn phần trăm', 'Không ổn, vì database đang phải trả lời gấp năm lần', 'Chưa biết được, phải đợi tới khi khách phàn nàn'], c: 1, g: 0, at: 1, w: 'Phần không có sẵn tăng từ 1% lên 5%. Hãy đặt báo động theo số câu rơi xuống database, đừng theo hit ratio, vì nhìn 95% thì ai cũng thấy đẹp.' },
    { q: 'Quán sửa giá, server ghi database rồi xoá cache. Vậy mà thỉnh thoảng giá cũ vẫn nằm trong cache suốt nhiều giờ. Vì sao?', a: ['Database của quán chép sang bản sao bị chậm', 'App của khách không chịu kéo xuống để tải lại', 'Một server đọc giá cũ rồi cất vào sau lúc xoá'], c: 2, g: 1, at: 3, w: 'Lần cất đến muộn đè giá cũ vào chỗ vừa xoá, và mục này lại không có TTL. Dùng phiếu (lease) thì chặn được, còn đặt TTL thì ít nhất giá sai cũng tự hết hạn.' },
    { q: 'Mỗi ngày đúng 0 giờ, database lại nghẽn vài phút dù rất ít khách. Bạn thấy mọi menu được nạp vào cache lúc 0 giờ với TTL 24 giờ. Sửa thế nào?', a: ['Cho mỗi mục một TTL lệch nhau một chút', 'Tăng TTL của mọi mục lên thành 48 giờ', 'Dời giờ nạp sang 3 giờ sáng cho vắng hơn'], c: 0, g: 0, at: 5, w: 'Mọi mục hết hạn cùng một giây nên cả đàn cùng chạy xuống database. Đổi giờ hay kéo dài TTL chỉ dời chuyện đó sang lúc khác.' },
    { q: 'Bạn thiết kế màn hình chi tiết sản phẩm có ảnh, mô tả, giá, số hàng còn lại và “sản phẩm bạn vừa xem”. Mỗi phần nên giữ ở đâu và bao lâu?', g: 2, at: 6, own: 'Ảnh để ở CDN và giữ rất lâu, đổi ảnh thì đổi tên tệp. Mô tả và giá giống nhau với mọi người nên cache ở server vài phút, sửa thì xoá, và lúc thanh toán thì tính lại giá từ database. Số hàng còn lại có thể cache vài giây để hiện “sắp hết”, nhưng lúc đặt thì phải trừ ở database. “Sản phẩm bạn vừa xem” là của riêng từng người, tôi giữ luôn trong máy, khỏi cần hỏi server.' },
    { q: 'App nhận menu có «Cache-Control: max-age=60». Khách mở lại menu sau 40 giây trong lúc mất mạng. App hiện gì?', old: 'cache-trong-app', at: 2, a: ['Vẫn hiện menu, vì bản đang giữ còn trong hạn', 'Báo lỗi, vì menu lúc nào cũng phải hỏi lại server', 'Hiện menu trống cho tới khi khách có mạng lại'], c: 0, w: 'Còn trong hạn thì app dùng luôn mà không cần hỏi ai. Quá hạn mà vẫn mất mạng thì cũng nên hiện bản cũ, kèm một dòng nói rõ nó cũ từ lúc nào.' }
  ]
}
,
{
  id: 'chia-du-lieu', name: 'Chia dữ liệu ra nhiều database', sum: 'Khi việc ghi đã vượt sức mọi máy thì phải chia dữ liệu ra. Chương này chọn cột để chia, thêm máy mà ít phải dời, và gỡ chỗ bị dồn tải.',
  goals: ['Chọn được cột để chia dữ liệu, và nói trước câu nào sẽ phải hỏi mọi máy', 'Giải thích được vì sao thêm một máy mà chỉ phải dời một phần nhỏ dữ liệu', 'Nhận ra phần bị dồn tải và biết vài cách rải nó ra'],
  mine: 'Chọn bảng lớn nhất phía sau app của bạn và tưởng tượng phải chia nó ra tám máy. Viết ra ba câu app hỏi bảng đó nhiều nhất, rồi thử chia theo từng cột xem câu nào phải hỏi cả tám máy. Kết quả thường khác hẳn dự đoán ban đầu.',
  steps: [
    { t: 'Khi một máy không ghi kịp nữa', s: 'Ghi không kịp', g: 'v', src: ['do-pg', 'az-shard', 'pg-part', 'tinh'], new: { sharding: 'Chia một bảng lớn ra nhiều database, mỗi máy giữ một phần các dòng.' }, d: [`
Hai năm sau, app chạy trên cả nước và lớn gấp 20 lần. Việc đọc đã có cache và bản sao gánh giúp. Việc ghi thì không nhờ ai được, vì chương 25 đã cho thấy bản sao nào cũng phải ghi lại đủ mọi thay đổi.

Ta nhân các con số cũ lên. Đơn hàng lúc đông nhất thành ${calc('83 * 20', '1.660')} đơn mỗi giây, vẫn nhẹ so với mức 45.000 đã đo. Nhưng vị trí shipper thành ${calc('5000 * 20', '100.000')} lần ghi mỗi giây, gấp hơn hai lần sức của cái máy đó. Dữ liệu đơn mỗi năm thêm ${calc('365 * 20 / 1000', '7,3')} TB, vẫn vừa một ổ đĩa, có điều dựng lại từ bản sao lưu thì mất ${calc('7.3e12 / 100e6 / 3600', '20')} giờ.

Khi không máy nào đủ lớn thì phải **chia**. Mỗi database giữ một phần các dòng, và cách này gọi là **sharding**. Nó làm khó gần như mọi việc về sau, nên hãy để nó ở cuối danh sách. Có ba việc rẻ hơn nên thử trước:

- **Đổi sang máy lớn hơn.** Máy đo thử chỉ có 4 nhân, trong khi thuê được máy 128 nhân.
- **Đưa phần nặng nhất ra riêng.** Vị trí shipper chỉ cần bản mới nhất, để trong bộ nhớ là đủ (chương 29). Bỏ được phần này thì database lại nhàn.
- **Dọn dữ liệu cũ.** Đơn đã hơn một năm hiếm khi có người mở, nên chuyển sang kho rẻ hơn. PostgreSQL có sẵn cách cắt một bảng thành từng tháng, xoá cả tháng cũ chỉ mất một lệnh.`],
      v: ['sum', { title: 'Mỗi máy phải gánh bao nhiêu?', in: [['App lớn gấp', [1, 5, 20, 50, 100], 2, x => `${x} lần`], ['Chia ra', [1, 2, 4, 8, 16], 0, x => `${x} máy`]],
        out: (k, n) => { const w = 5083 * k / n, g = 365 * k / n; return [['Ghi vào mỗi máy', `${vn(round3(w))} mỗi giây`, w > 43000 ? C.coral : C.sage], ['Đơn sau một năm, mỗi máy', g >= 1000 ? `${vn(round3(g / 1000))} TB` : `${vn(round3(g))} GB`, C.amber], ['Dựng lại một máy mất', `${vn(round3(g * 1e9 / 100e6 / 3600))} giờ`, g * 1e9 / 100e6 / 3600 > 6 ? C.coral : C.sage]]; },
        say: (k, n) => { const w = 5083 * k / n; return w > 43000 ? 'Quá mức 43.000 lần ghi mỗi giây đã đo được ở chương 23. Phải đưa bớt việc ra ngoài, dùng máy lớn hơn, hoặc chia thêm.' : n === 1 ? 'Một máy vẫn ghi kịp. Chưa có lý do gì để chia.' : `Ghi kịp. Nhưng giờ có ${n} database phải theo dõi, sao lưu và nâng cấp, còn câu nào không biết dữ liệu nằm ở đâu thì phải hỏi cả ${n}.`; } }] },
    { t: 'Chia theo cột nào thì câu nào chạy nhanh', s: 'Chọn cột để chia', g: 'c', src: ['az-shard', 'ddb-hot', 'tinh'], new: { 'shard key': 'Cột dùng để quyết định mỗi dòng nằm ở máy nào.' }, d: [`
Cột dùng để chia gọi là **shard key**. Chọn cột này là chọn luôn câu nào sẽ nhanh và câu nào sẽ chậm. Với bảng đơn hàng của ta có bốn cách:

${grid('Chia theo|Chỉ hỏi một máy|Phải hỏi mọi máy', [
  ['Khách', 'Đơn của tôi', 'Đơn mới của một quán'],
  ['Quán', 'Đơn mới của quán', 'Đơn của tôi'],
  ['Mã đơn', 'Mở một đơn theo mã', 'Cả hai danh sách trên'],
  ['Tháng', 'Doanh thu tháng này', 'Đơn của tôi. Mọi đơn mới còn dồn hết vào một máy']], 'Bốn cách chia bảng đơn, câu được lợi và câu bị thiệt')}

Hỏi mọi máy thì được, nhưng phải đợi máy chậm nhất. Mỗi máy chỉ chậm 1% số lần, mà hỏi cả tám thì có ${calc('(1 - 0.99 ** 8) * 100', '7,7')}% số lần gặp phải ít nhất một máy chậm. Máy càng nhiều thì màn hình đó càng tệ.

App của ta có hai người cùng cần xem một đơn, là khách và quán. Cách hay dùng là chia theo khách, rồi chép thêm một bản gọn sang bảng thứ hai chia theo quán. Mỗi đơn phải ghi hai lần, đổi lại màn hình nào cũng chỉ hỏi một máy.

Một shard key tốt có rất nhiều giá trị khác nhau, chia đều việc, và không bao giờ đổi. Tránh dùng ngày tháng hay số tăng dần, vì dòng mới lúc nào cũng rơi vào cùng một máy. Cũng nên nghĩ kỹ ngay từ đầu. Đổi cột về sau là dời lại toàn bộ dữ liệu trong khi khách vẫn đang dùng.`],
      v: strips('Bảy đơn chia ra bốn máy', 'Máy_1 Máy_2 Máy_3 Máy_4', {
        'Theo khách': [['An mở “Đơn của tôi”. Từ mã khách biết ngay là máy 1.', ['[An_81 An_88]', 'Bình_82 Bình_87', 'Chi_83', 'Dũng_84 Dũng_86'], [['Số máy phải hỏi', '1', 1]]], ['Quán phở muốn xem đơn mới. Khách của quán nằm rải trên cả bốn máy.', ['[An_81 An_88]', '[Bình_82 Bình_87]', '[Chi_83]', '[Dũng_84 Dũng_86]'], [['Số máy phải hỏi', '4', 1]]]],
        'Theo quán': [['Quán phở xem đơn mới của mình. Chỉ hỏi máy 1.', ['[Phở_81 Phở_83 Phở_88]', 'Cơm_82 Cơm_84', 'Bún_86', 'Chè_87'], [['Số máy phải hỏi', '1', 1]]], ['An mở “Đơn của tôi”. An đặt ở nhiều quán nên phải hỏi cả bốn máy.', ['[Phở_81 Phở_83 Phở_88]', '[Cơm_82 Cơm_84]', '[Bún_86]', '[Chè_87]'], [['Số máy phải hỏi', '4', 1]]]],
        'Theo tháng': [['Hôm nay là tháng 12. Đơn mới nào cũng rơi vào máy 4.', ['T9_11 T9_12', 'T10_30 T10_31', 'T11_52', 'T12_86 +T12_87 +T12_88'], [['Máy đang phải ghi', '1 trên 4', 1]]], ['Tới tháng sau thì máy 1 nhận tháng 1, và lại chịu hết một mình.', ['+T1_89 +T1_90 +T1_91', 'T10_30 T10_31', 'T11_52', 'T12_86 T12_87 T12_88'], [['Máy đang phải ghi', '1 trên 4', 1]]]] }) },
    { t: 'Thêm một máy mà không phải dời gần hết dữ liệu', s: 'Vòng tròn băm', g: 'c', src: ['az-shard', 'discord-msg', 'chay'], new: { 'consistent hashing': 'Cách chia mà khi thêm hay bớt một máy thì chỉ một phần nhỏ dữ liệu phải đổi chỗ.' }, d: [`
Có bốn máy thì cách dễ nghĩ ra nhất là biến mã khách thành một con số, chia cho 4 rồi lấy số dư. Viết một dòng là xong, mà chia cũng rất đều. Rắc rối chỉ hiện ra vào ngày bạn thêm máy thứ năm. Phép chia đổi từ 4 sang 5, gần như khách nào cũng ra một số dư khác, và gần hết dữ liệu phải chuyển nhà trong một đêm.

**Consistent hashing** xếp các máy lên một vòng tròn. Mã khách cũng rơi vào một điểm trên vòng, rồi từ đó đi tiếp tới máy đầu tiên gặp được. Thêm một máy vào vòng thì chỉ những khách nằm ngay trước nó phải dời, còn lại không ai phải nhúc nhích.`, swift({ title: 'Thêm máy thứ năm, bao nhiêu khách phải dời?', run: `chia lấy dư: phải dời 79%
vòng tròn: phải dời 18%` })`
// mỗi máy đứng ở 100 vị trí trên vòng tròn
struct Ring {
    private var points: [(at: UInt64, machine: Int)] = []
    init(machines: Int) {
        for machine in 1...machines {
            for copy in 1...100 {
                let at = scramble("máy \(machine), \(copy)")
                points.append((at, machine))
            }
        }
        points.sort { $0.at < $1.at }
    }
    // đi tiếp tới máy đầu tiên gặp được
    func machine(for key: String) -> Int {
        let at = scramble(key)
        return (points.first { $0.at >= at } ?? points[0]).machine
    }
}

let customers = (1...10_000).map { "khách \($0)" }
let four = Ring(machines: 4), five = Ring(machines: 5)

let byRemainder = customers.count {
    scramble($0) % 4 != scramble($0) % 5
}
let byRing = customers.count {
    four.machine(for: $0) != five.machine(for: $0)
}
print("chia lấy dư: phải dời \(byRemainder * 100 / 10_000)%")
print("vòng tròn: phải dời \(byRing * 100 / 10_000)%")`, `
Mỗi máy đứng ở 100 vị trí chứ không phải một. Nhờ vậy các phần đều nhau hơn, và máy mới nhận một ít từ mỗi máy cũ thay vì trút hết việc lên một máy.

Có một cách khác dễ quản lý hơn, là cắt sẵn dữ liệu thành 1.024 phần ngay từ đầu, rồi xếp các phần đó lên vài máy. Khi thêm máy thì chuyển nguyên từng phần sang. Bài tập cuối chương sẽ làm cách này.

~ Bưu cục chia thư theo mã bưu chính. Khi mở thêm một bưu cục mới, họ chỉ cắt vài phường ở gần giao cho nó. Nếu đánh số lại toàn bộ mã bưu chính thì cả nước phải học lại địa chỉ.`],
      v: ['ring', { title: 'Đổi số máy, bao nhiêu đơn phải dời?' }] },
    { t: 'Một quán nổi tiếng làm nghẽn cả một máy', s: 'Phần bị dồn tải', g: 'v', src: ['discord-msg', 'fs-counter', 'ddb-hot', 'tinh'], new: { 'hot partition': 'Phần dữ liệu bị đọc hoặc ghi nhiều hơn hẳn các phần khác, làm nghẽn máy đang giữ nó.', DynamoDB: 'Kho dữ liệu cho thuê của AWS, tự chia ra nhiều máy theo khoá bạn chọn.' }, d: [`
Bạn chia đều theo quán ra tám máy, mỗi máy gánh 12,5% số việc. Rồi một quán của người nổi tiếng mở bán, và 30% số đơn cả nước trong phút đó là của họ. Quán này nằm trọn trên một máy, nên máy đó phải gánh ${calc('30 + 70 / 8', '38,75')}% số việc. Bảy máy kia thì thong thả.

Phần như vậy gọi là **hot partition**. Chia đều số dòng không có nghĩa là chia đều số việc, và thêm máy cũng không giúp gì, vì một quán thì vẫn chỉ nằm ở một nơi.

Discord gặp đúng chuyện này với những kênh chat có hàng trăm nghìn người. Mọi người cùng mở một kênh, máy giữ kênh đó nghẽn, và những kênh khác nằm chung máy bị chậm lây. Có vài cách gỡ:

- **Gộp các lần đọc giống nhau.** Discord đặt một lớp ở trước database. Nhiều người cùng hỏi một tin thì chỉ hỏi database một lần, và mọi lời gọi về cùng một kênh đều đi vào cùng một máy của lớp này để dễ gộp.
- **Đặt cache ở trước**, nếu phần nóng là do đọc.
- **Cắt nhỏ khoá nóng**, nếu phần nóng là do ghi. Lượt xem của một quán được cộng vào 10 dòng khác nhau, lúc cần thì cộng cả 10 dòng lại. Tài liệu Firestore nói cách này chịu được số lần ghi gấp 10.
- **Dành riêng một máy** cho vài khách rất lớn.

Kho nào cũng có giới hạn cho một khoá. Như ở DynamoDB, kho dữ liệu cho thuê của AWS, một khoá chỉ chịu được khoảng 3.000 lần đọc hoặc 1.000 lần ghi mỗi giây, dù cả bảng có mạnh tới đâu.`],
      v: ['cols', { title: 'Phần việc mỗi máy phải gánh', x: 'Máy', show: v => `${String(v).replace('.', ',')}%`, cap: [20, 'bắt đầu chậm'], modes: [
        { name: 'Ngày thường', at: 2, list: [1, 2, 3, 4, 5, 6, 7, 8].map(i => [`${i}`, 12.5]), note: 'Tám máy gánh đều nhau. Nhìn vào đây ai cũng nghĩ là đã chia xong.' },
        { name: 'Một quán nổi tiếng', at: 2, list: [1, 2, 3, 4, 5, 6, 7, 8].map(i => [`${i}`, i === 3 ? 38.75 : 8.75]), note: (n, v) => v > 20 ? 'Máy 3 đang giữ quán nổi tiếng. Những quán khác nằm chung máy 3 cũng chậm theo, dù họ không bán gì đặc biệt.' : `Máy ${n} còn rảnh, nhưng không đỡ được cho máy 3 vì dữ liệu của quán kia không nằm ở đây.` },
        { name: 'Cắt nhỏ khoá nóng', at: 2, list: [1, 2, 3, 4, 5, 6, 7, 8].map(i => [`${i}`, i < 3 ? 14.75 : 11.75]), note: (n, v) => `Quán nổi tiếng được cắt thành 10 phần rải khắp tám máy. Máy ${n} gánh ${v > 12 ? 'hai phần' : 'một phần'}. Không máy nào bị nghẽn, nhưng muốn biết tổng thì phải cộng cả 10 phần.` }] }] },
    { t: 'Mã đơn không còn do một database cấp nữa', s: 'Cấp mã đơn', g: 'c', src: ['snowflake', 'rfc-uuid', 'chay', 'tinh'], new: { Snowflake: 'Kiểu mã 64 bit do Twitter đặt ra, ghép từ thời gian, số của máy và một số đếm.', 'UUID, UUIDv7': 'Mã 128 bit mà máy nào cũng tự sinh được, không phải hỏi ai. Bản v7 mở đầu bằng thời gian nên xếp được theo thứ tự.' }, d: [`
Với một database thì đơn mới lấy số kế tiếp, 88 rồi 89, rồi 90. Có tám database thì máy nào cũng muốn cấp số 88. Bắt cả tám máy hỏi chung một nơi thì nơi đó lại thành điểm nghẽn, nên phải có cách để mỗi máy **tự cấp mà không trùng nhau**.

Twitter ghép ba con số thành một mã 64 bit, gọi là **Snowflake**. Phần đầu 41 bit là số mili giây, đủ dùng ${calc('Math.floor(2 ** 41 / 1000 / 86400 / 365.25)', '69')} năm. Kế đó là 10 bit cho số của máy, được ${calc('2 ** 10', '1.024')} máy. Cuối cùng là 12 bit để đếm, nên mỗi máy cấp được ${calc('2 ** 12', '4.096')} mã trong cùng một mili giây.`, swift({ title: 'Hai máy cùng cấp mã', run: `20975616: ms 5, máy 1, số 0
20975617: ms 5, máy 1, số 1
20979712: ms 5, máy 2, số 0
25169920: ms 6, máy 1, số 0
xếp theo mã là xếp theo thời gian: true` })`
struct IDMaker {
    let machine: Int              // từ 0 tới 1.023
    private var last = 0, count = 0
    init(machine: Int) { self.machine = machine }

    mutating func next(at ms: Int) -> Int {
        count = ms == last ? count + 1 : 0
        last = ms
        return ms << 22 | machine << 12 | count
    }
}

var a = IDMaker(machine: 1), b = IDMaker(machine: 2)
let ids = [a.next(at: 5), a.next(at: 5), b.next(at: 5), a.next(at: 6)]
for id in ids {
    print("\(id): ms \(id >> 22), máy \(id >> 12 & 1023),",
          "số \(id & 4095)")
}
print("xếp theo mã là xếp theo thời gian:", ids == ids.sorted())`, `
Thời gian đứng đầu nên mã lớn hơn là đơn tới sau, hợp với cách phân trang ở chương 8. Riêng trong cùng một mili giây thì thứ tự giữa hai máy không có nghĩa gì.

**UUIDv7** cũng theo ý đó nhưng dài 128 bit, phần sau là số ngẫu nhiên. Nó không cần cấp số cho máy, nên **điện thoại cũng tự sinh được**. App có mã ngay cả khi mất mạng, vẽ đơn lên màn hình trước rồi gửi sau, và mã đó dùng luôn làm idempotency key.

! Mã tăng dần như 88, 89 còn làm lộ chuyện kinh doanh. Đối thủ đặt một đơn buổi sáng, một đơn buổi tối, trừ hai mã cho nhau là biết hôm nay bạn bán được bao nhiêu. Dù dùng loại mã nào, server vẫn phải kiểm tra người hỏi có quyền xem đơn đó hay không (chương 41).`],
      v: ['tabs', { title: 'Ba phần trong một mã Snowflake', tabs: [
        { name: 'Đơn đầu', s: { 'Mili giây': '5', 'Số của máy': '1', 'Số đếm': '0' }, o: '20975616', n: 'Máy 1 nhận đơn ở mili giây thứ 5. Ba con số ghép lại thành một mã duy nhất.' },
        { name: 'Cùng máy', s: { 'Mili giây': '5', 'Số của máy': '1', 'Số đếm': '1' }, o: '20975617', n: 'Vẫn máy 1, vẫn mili giây đó. Số đếm tăng lên 1 nên mã không trùng.' },
        { name: 'Máy khác', s: { 'Mili giây': '5', 'Số của máy': '2', 'Số đếm': '0' }, o: '20979712', n: 'Máy 2 cũng nhận đơn đúng lúc đó. Hai máy không hỏi nhau câu nào, số của máy đã tách chúng ra.' },
        { name: 'Một lúc sau', s: { 'Mili giây': '6', 'Số của máy': '1', 'Số đếm': '0' }, o: '25169920', n: 'Sang mili giây thứ 6. Thời gian đứng đầu nên mã này lớn hơn mọi mã trước đó.' }] }] },
    { t: 'Những việc trở nên khó sau khi chia', s: 'Cái giá phải trả', g: 'm', src: ['az-shard', 'pg-part', 'ddb-hot'], new: { Cassandra: 'Kho dữ liệu chạy trên nhiều máy ngang hàng, tự chia và tự chép dữ liệu, ghi rất nhanh.' }, d: [`
Chia rồi mới thấy trước đây một database làm giúp mình bao nhiêu việc. Bảng dưới là những việc hay làm người ta bất ngờ nhất:

${grid('Việc|Một database|Sau khi chia', [
  ['Sửa hai dòng cùng lúc', 'Một transaction', 'Hai dòng ở hai máy thì phải làm nhiều bước, hỏng thì hoàn lại (chương 35)'],
  ['Cấm trùng số điện thoại', 'Một index', 'Cần thêm một bảng chia theo số điện thoại'],
  ['Ghép đơn với quán', 'Một câu «JOIN»', 'Hỏi hai lần, hoặc chép sẵn tên quán vào đơn'],
  ['Đếm đơn cả nước hôm nay', 'Một câu «COUNT»', 'Hỏi mọi máy, hoặc đọc ở một bản tính sẵn'],
  ['Đổi cấu trúc bảng', 'Làm một lần', 'Làm trên từng máy, có lúc máy mới máy cũ khác nhau']], 'Năm việc dễ khi có một database và khó sau khi chia')}

Vì vậy, nếu có thể thì hãy chọn cách chia sao cho dữ liệu hay sửa cùng nhau nằm chung một máy. Chia theo khách thì đơn, món trong đơn, địa chỉ và ví của khách đó ở cùng một nơi, và transaction vẫn dùng được như cũ.

Nhiều kho dữ liệu đời mới tự lo việc chia và dời, như DynamoDB, Cassandra hay Firestore. Chúng làm giúp bạn phần thêm máy. Còn chọn cột nào để chia thì vẫn là việc của bạn, và vẫn sai được y như vậy.

@ Một máy trong tám máy hỏng thì một phần tám khách gặp lỗi, bảy phần còn lại không hay biết. Báo cáo lỗi nghe rất lạ, vì người này dùng được còn người kia thì không, và cài lại app không khỏi. App nên gửi kèm mã khách trong báo cáo lỗi để backend biết ngay là máy nào.

# Còn mua được máy lớn hơn, hoặc còn bớt được việc bằng cache, thì chưa nên chia. Dữ liệu dưới vài TB và dưới vài chục nghìn lần ghi mỗi giây thường vẫn vừa một máy.`],
      v: ['decide', { title: 'Đã tới lúc phải chia dữ liệu chưa?', nodes: {
        start: { q: 'Máy đang nghẽn vì đọc hay vì ghi? Bấm Có nếu là vì ghi.', y: 'ghi', n: 'doc' },
        doc: { r: 'Chưa cần chia', d: 'Đọc nhiều thì sửa index, thêm cache rồi thêm bản sao. Cả ba đều dễ gỡ ra hơn là chia.' },
        ghi: { q: 'Có loại dữ liệu nào chiếm phần lớn số lần ghi mà không cần giữ lâu không?', y: 'rieng', n: 'to' },
        rieng: { r: 'Đưa loại đó ra kho riêng', d: 'Như vị trí shipper hay lượt xem. Phần còn lại thường đủ nhẹ cho một máy.' },
        to: { q: 'Bạn đã dùng máy lớn nhất thuê được chưa?', y: 'cot', n: 'mua' },
        mua: { r: 'Đổi sang máy lớn hơn', d: 'Không phải sửa code, và có thêm thời gian để chuẩn bị nếu sau này vẫn phải chia.' },
        cot: { q: 'Có cột nào mà hầu hết các câu hỏi đều nhắc tới không?', y: 'chia', n: 'hai' },
        chia: { r: 'Chia theo cột đó', d: 'Cắt sẵn thật nhiều phần nhỏ từ đầu để sau này dễ dời. Viết ra trước những câu sẽ phải hỏi mọi máy.' },
        hai: { r: 'Chia theo cột chính, chép thêm bản thứ hai', d: 'Bản chính chia theo khách, bản gọn chia theo quán. Mỗi lần ghi tốn gấp đôi, đổi lại màn hình nào cũng nhanh.' } } }] }
  ],
  quiz: [
    { q: 'App chat chia tin nhắn theo tháng ra mười hai máy. Máy của tháng này nghẽn suốt, mười một máy kia gần như không có việc. Vì sao?', a: ['Tin nhắn cũ nhẹ hơn nên các máy kia chạy nhanh hơn', 'Mọi tin nhắn mới đều rơi vào phần của tháng này', 'Mười hai máy là quá ít cho một app chat đông người'], c: 1, g: 0, at: 2, w: 'Thời gian là shard key tệ cho việc ghi, vì dòng mới lúc nào cũng nằm ở cuối. Chia theo cuộc trò chuyện thì tin mới rải đều, mà mở một cuộc cũng chỉ hỏi một máy.' },
    { q: 'Nhóm chia khách ra 8 máy bằng cách lấy số dư, và tuần tới sẽ thêm máy thứ 9. Điều gì đáng lo nhất?', a: ['Gần như mọi khách phải dời sang một máy khác', 'Máy thứ 9 sẽ không được giao khách nào hết', 'Mọi khách cũ phải đăng nhập lại từ đầu'], c: 0, g: 1, at: 3, w: 'Đổi phép chia từ 8 sang 9 thì khoảng tám trên chín khách ra số dư khác. Dùng vòng tròn băm, hoặc cắt sẵn nhiều phần nhỏ, thì chỉ phải dời khoảng một phần chín.' },
    { q: 'Dữ liệu đã chia đều theo quán ra 8 máy. Một quán nổi tiếng phát trực tiếp và máy giữ quán đó nghẽn. Thêm máy thứ 9 thì sao?', a: ['Mỗi máy nhẹ đi một phần chín nên sẽ hết nghẽn', 'Hết nghẽn nếu nhóm đang dùng vòng tròn băm', 'Vẫn nghẽn, vì cả quán đó nằm trên một máy'], c: 2, g: 2, at: 4, w: 'Thêm máy chỉ rải thêm các quán, không cắt nhỏ được một quán. Phải gộp lần đọc, đặt cache, hoặc cắt riêng khoá nóng đó thành nhiều phần.' },
    { q: 'App ghi chú có 10 triệu người, mỗi người vài trăm ghi chú, và có tính năng chia sẻ ghi chú cho người khác. Bạn chia theo cột nào, và câu nào sẽ trở nên khó?', g: 0, at: 2, own: 'Tôi chia theo chủ của ghi chú, vì màn hình mở nhiều nhất là “ghi chú của tôi”, và mọi ghi chú của một người nằm chung máy nên sửa vài cái cùng lúc vẫn dùng được transaction. Câu khó là “những ghi chú được chia sẻ với tôi”, vì chúng nằm rải trên máy của nhiều chủ khác nhau. Tôi thêm một bảng nhỏ chia theo người nhận, chỉ giữ mã ghi chú, mã chủ và tiêu đề. Khi chủ đổi tiêu đề thì phải cập nhật bảng đó, chậm vài giây cũng được.' },
    { q: 'Một màn hình phải hỏi cả mười máy rồi mới vẽ được. Mỗi máy chỉ chậm trong 1% số lần. Khách sẽ gặp màn hình chậm bao nhiêu phần trăm số lần?', old: 'do-tre', at: 3, a: ['Khoảng 0,1% số lần', 'Khoảng 1% số lần', 'Khoảng 10% số lần'], c: 2, w: 'Chỉ cần một trong mười máy chậm là cả màn hình chậm, nên tỉ lệ là 1 trừ 0,99 mũ 10, chừng 9,6%. Đây là lý do nên tránh những câu phải hỏi mọi máy.' }
  ]
},
{
  id: 'chon-kho', name: 'Chọn kho dữ liệu theo cách đọc', sum: 'Bảng, document, key-value, kho cho báo cáo. Thay vì chọn cái tên nghe quen, chương này viết ra những câu app sẽ hỏi rồi để chính các câu đó chọn kho.',
  goals: ['Viết ra được những câu app sẽ hỏi, rồi từ đó chọn loại kho dữ liệu', 'Giải thích được vì sao có kho ghi rất nhanh mà đọc lại tốn công hơn', 'Quyết định được lúc nào nên chép dữ liệu ra nhiều nơi, và ai giữ cho các bản khớp nhau'],
  mine: 'Viết ra năm câu mà app của bạn hỏi server nhiều nhất. Bên cạnh mỗi câu ghi là tra theo một khoá hay phải quét nhiều dòng. Nếu có câu quét nhiều dòng đang chạy chung database với chỗ đặt hàng thì bạn vừa tìm ra một nguyên nhân làm app chậm lúc cuối tháng.',
  steps: [
    { t: 'Viết ra những câu app sẽ hỏi trước khi chọn', s: 'Liệt kê câu hỏi', g: 'v', src: ['gh-primer', 'az-cqrs', 'fs-model'], new: { NoSQL: 'Tên gọi chung cho các loại kho dữ liệu không dùng bảng quan hệ.', MongoDB: 'Một kho NoSQL cất từng cụm dữ liệu giống tệp JSON.' }, d: [`
“Mình dùng MongoDB cho nhanh nhé?” Câu này hay xuất hiện ở buổi họp đầu tiên, và thường dựa trên cái tên nghe quen. Ba tháng sau nhóm cần một báo cáo doanh thu theo quận thì mới thấy phải đọc hết mọi đơn.

Kho nào cũng cất được mọi dữ liệu. Chúng khác nhau ở chỗ **câu hỏi nào thì nhanh**. Vậy nên việc đầu tiên là viết ra những câu app sẽ hỏi. Với app giao đồ ăn thì có:

${grid('Câu app hỏi|Cách đọc|Bao lâu một lần', [
  ['Đơn 88 đang tới đâu', 'Tra đúng một khoá', 'Rất thường xuyên'],
  ['20 đơn gần nhất của An', 'Một đoạn liền nhau', 'Rất thường xuyên'],
  ['Menu của quán 7', 'Trọn một cụm dữ liệu', 'Rất thường xuyên'],
  ['Shipper 12 đang ở đâu', 'Bản mới nhất, ghi liên tục', 'Vài giây một lần'],
  ['Doanh thu theo quận tháng này', 'Quét hàng triệu dòng, cộng lại', 'Vài lần mỗi ngày']], 'Năm câu app giao đồ ăn hỏi và cách đọc của từng câu')}

Bốn câu đầu chỉ chạm vào vài dòng, còn câu cuối phải quét cả bảng. Khi hai loại này dùng chung một database thì câu cuối làm bốn câu kia chậm theo. Phần lớn việc chọn kho chỉ xoay quanh sự khác nhau đó.

Nếu chưa biết chọn gì, hãy bắt đầu bằng một database quan hệ như PostgreSQL. Nó làm khá tốt gần như mọi loại câu, và trả lời được cả những câu bạn chưa nghĩ ra. Những kho gọi chung là **NoSQL** nhanh hơn ở một vài loại câu, đổi lại bạn phải biết trước mình sẽ hỏi gì.`],
      v: ['sorter', { title: 'Câu này chạm vào vài dòng hay phải quét cả bảng?', ask: 'Câu này có tra được ngay theo một khoá không?', yes: 'Tra theo khoá', no: 'Quét nhiều dòng', items: [
        { txt: 'Mở đơn 88', yes: true, why: 'Có đúng một khoá. Kho nào cũng làm tốt câu này.' },
        { txt: 'Mười món bán chạy nhất tuần này trên cả nước', yes: false, why: 'Phải đếm mọi đơn trong tuần. Nên tính sẵn mỗi giờ một lần, đừng đếm lúc khách mở màn hình.' },
        { txt: 'Hai mươi tin nhắn mới nhất của cuộc trò chuyện 5', yes: true, why: 'Tin của một cuộc nằm liền nhau và đã xếp theo thời gian. Nhảy tới cuối đoạn rồi đọc hai mươi dòng.' },
        { txt: 'Những khách chưa đặt đơn nào trong 30 ngày', yes: false, why: 'Phải xét từng khách một. Câu này để gửi khuyến mãi nên chạy ban đêm, trên một bản sao dành riêng.' },
        { txt: 'Vị trí mới nhất của shipper 12', yes: true, why: 'Một khoá, một giá trị, và chỉ cần bản mới nhất. Rất hợp với kho nằm trong bộ nhớ.' }] }] },
    { t: 'Chia thành bảng, hay gom cả đơn vào một document', s: 'Bảng hay document', g: 'c', src: ['fs-model', 'gh-primer', 'chay'], new: { document: 'Một cụm dữ liệu có cấu trúc, giống một tệp JSON, được cất và đọc nguyên khối.', denormalization: 'Cố ý chép cùng một dữ liệu ra nhiều nơi để lúc đọc khỏi phải ghép.' }, d: [`
Database quan hệ giữ **mỗi sự việc ở một nơi**. Tên quán nằm trong bảng quán, đơn chỉ ghi mã quán. Quán đổi tên thì sửa một dòng là xong, còn đọc một đơn thì phải ghép từ ba bảng.

Kho **document** như Firestore hay MongoDB thì gom cả đơn vào một khối, gồm món, tên quán và địa chỉ. App đọc một lần là có đủ để vẽ màn hình. Đổi lại, tên quán bị chép vào hàng nghìn đơn, và quán đổi tên thì bạn phải quyết định có sửa hết hay không.

Chép ra nhiều nơi như vậy gọi là **denormalization**, và không phải lúc nào cũng là đánh đổi. Có những dữ liệu **bắt buộc phải chép**. Giá lúc đặt là một ví dụ:`, pg({ title: 'Giá trong đơn cũ phải đứng yên', run: `giá trong menu | 50
giá đã chép | 45` })`
CREATE TABLE dishes (id int PRIMARY KEY, name text, price int);
CREATE TABLE order_items (order_id int, dish_id int, price int);
INSERT INTO dishes VALUES (1, 'Phở tái', 45);
INSERT INTO order_items VALUES (88, 1, 45);  -- chép giá lúc đặt

-- hôm sau quán tăng giá
UPDATE dishes SET price = 50 WHERE id = 1;

SELECT 'giá trong menu', d.price FROM order_items i
  JOIN dishes d ON d.id = i.dish_id WHERE i.order_id = 88;
SELECT 'giá đã chép', price FROM order_items WHERE order_id = 88;`, `
Đơn 88 là chuyện đã xảy ra. Nếu nó đi tìm giá trong menu thì mỗi lần quán tăng giá, hoá đơn tháng trước cũng tăng theo.

Cách nghĩ chung là hỏi xem dữ liệu này **ghi lại quá khứ hay nói về hiện tại**. Giá, địa chỉ giao và tên món trong đơn là quá khứ, nên chép. Số điện thoại của quán là hiện tại, nên chỉ ghi mã rồi đi tìm bản mới nhất. Nếu vẫn chép cho nhanh thì phải ghi rõ ai lo cập nhật khi nó đổi.`],
      v: strips('Ba đơn của cùng một quán', 'Bảng_quán Bảng_đơn Document', [
        ['Hai bảng ở trên giữ tên quán một lần. Các document ở dưới giữ tên quán trong từng đơn.', ['7:Phở_Hà', '88→7 89→7 90→7', '88_Phở_Hà 89_Phở_Hà 90_Phở_Hà']],
        ['Mở đơn 88. Kiểu bảng phải đọc hai nơi rồi ghép lại, kiểu document đọc một lần là đủ.', ['=7:Phở_Hà', '=88→7 89→7 90→7', '=88_Phở_Hà 89_Phở_Hà 90_Phở_Hà'], [['Bảng phải đọc', '2 nơi'], ['Document phải đọc', '1 nơi', 1]]],
        ['Quán đổi tên thành Phở Hoa. Kiểu bảng sửa một dòng, kiểu document phải sửa cả ba.', ['+7:Phở_Hoa', '88→7 89→7 90→7', '+88_Phở_Hoa +89_Phở_Hoa +90_Phở_Hoa'], [['Bảng phải sửa', '1 dòng', 1], ['Document phải sửa', '3 khối']]],
        ['Đang sửa dở thì máy chết. Kiểu document còn lại hai tên khác nhau cho cùng một quán.', ['7:Phở_Hoa', '88→7 89→7 90→7', '88_Phở_Hoa !89_Phở_Hà !90_Phở_Hà'], [['Tên quán trong document', 'không khớp', 1]]]]) },
    { t: 'Sửa tại chỗ, hay cứ ghi thêm rồi gộp sau', s: 'Hai cách ghi', g: 'c', src: ['pg-btree', 'rocks', 'cass-store', 'discord-msg'], new: { 'LSM tree': 'Cách cất dữ liệu mà mỗi lần ghi chỉ thêm bản mới, còn máy gộp các tệp lại ở phía sau.', compaction: 'Việc gộp nhiều tệp thành một và bỏ đi những bản cũ.', 'ScyllaDB, RocksDB': 'Hai kho cất dữ liệu cùng kiểu với Cassandra. ScyllaDB chạy trên nhiều máy, còn RocksDB nằm gọn trong một máy.' }, d: [`
PostgreSQL và SQLite cất dữ liệu theo cây như chương 23, và mỗi lần sửa thì tìm đúng trang đó để **sửa tại chỗ**. Đọc rất gọn, vì mỗi dòng chỉ nằm ở một nơi. Ghi thì phải nhảy tới nhiều trang khác nhau.

Cassandra, ScyllaDB hay RocksDB làm ngược lại, gọi là **LSM tree**. Lần ghi nào cũng chỉ nằm trong bộ nhớ, kèm một dòng nối vào cuối nhật ký phòng khi mất điện. Bộ nhớ đầy thì cả cụm được xếp thứ tự rồi xả ra thành một tệp mới. Tệp đã xả thì **không ai sửa nữa**. Đơn 88 đổi trạng thái ba lần thì có ba bản nằm ở ba tệp.

Nhờ chỉ ghi nối đuôi nên nó ghi rất nhanh. Giá phải trả nằm ở việc đọc, vì có thể phải tìm qua vài tệp, từ mới tới cũ. Do đó máy phải làm thêm **compaction**, tức là gộp các tệp lại lúc rảnh và bỏ những bản cũ đi. Một dòng bạn ghi một lần có thể bị chép lại nhiều lần nữa trong lúc gộp.

Discord từng giữ hàng nghìn tỉ tin nhắn trong Cassandra. Họ kể rằng đọc tốn công hơn ghi, và những lúc máy gộp không kịp thì việc đọc càng chậm. Sau này họ chuyển sang ScyllaDB và số máy giảm từ 177 xuống 72.

Vì thế app nào ghi liên tục mà ít đọc lại, như nhật ký, số đo, vị trí hay tin nhắn, thì hợp với kiểu ghi thêm. App nào đọc nhiều và hay sửa thì hợp với kiểu sửa tại chỗ.`],
      v: strips('Bốn lần ghi trong một kho kiểu LSM', 'Bộ_nhớ Tệp_mới Tệp_cũ', [
        ['Hai lần ghi đầu nằm trong bộ nhớ, kèm một dòng nối vào nhật ký.', ['+88_nấu +89_nấu', '', '']],
        ['Bộ nhớ đầy nên xả cả cụm ra một tệp đã xếp thứ tự.', ['', '+88_nấu +89_nấu', '']],
        ['Đơn 88 bắt đầu giao. Máy không sửa tệp cũ, chỉ ghi thêm bản mới.', ['+88_giao +90_nấu', '88_nấu 89_nấu', '']],
        ['Xả thêm một lần. Giờ đơn 88 có mặt ở cả hai tệp.', ['', '88_giao 90_nấu', '!88_nấu 89_nấu']],
        ['Đọc đơn 89 phải tìm trong bộ nhớ, rồi tệp mới, rồi mới tới tệp cũ.', ['', '[88_giao 90_nấu]', '88_nấu =89_nấu'], [['Số nơi phải tìm', '3', 1]]],
        ['Lúc rảnh máy gộp hai tệp thành một, bản cũ của đơn 88 bị bỏ đi.', ['', '88_giao 89_nấu 90_nấu', ''], [['Số nơi phải tìm', '2', 1]]]]) },
    { t: 'Bảng chọn kho dữ liệu', s: 'Bảng chọn kho', g: 't', src: ['gh-primer', 'fs-model', 'cass-store', 'redis-persist', 'ddb-hot', 'fb-tao'], new: { 'TAO': 'Lớp cache của Facebook đứng trước MySQL, giữ mạng bạn bè và các lượt thích.', 'wide column': 'Kho xếp mỗi khoá thành một dãy dòng liền nhau, hợp với dữ liệu ghi nhiều theo thời gian.', 'graph database, Neo4j': 'Kho giữ các mối quan hệ, dùng khi phải đi qua nhiều tầng như bạn của bạn của bạn. Neo4j là một kho như vậy.', 'S3, Cloud Storage': 'Kho tệp của AWS và của Google.', 'BigQuery, ClickHouse': 'Hai kho dành cho báo cáo, cộng dồn hàng trăm triệu dòng rất nhanh.', Elasticsearch: 'Kho tìm kiếm chữ, hay dùng làm ô tìm kiếm.' }, d: [`
Bảng này trả lời câu “loại kho nào hợp với cách đọc của mình”. Hãy đọc cột giữa trước, thấy giống câu hỏi của app thì mới nhìn sang tên.

${grid('Loại kho|Hợp khi|Khó khi', [
  ['**Quan hệ** PostgreSQL, MySQL', 'Dữ liệu liên quan nhau, cần transaction, chưa biết hết sẽ hỏi gì', 'Ghi vượt sức một máy'],
  ['**Key-value** Redis, DynamoDB', 'Tra theo đúng một khoá, rất nhiều, rất nhanh', 'Muốn lọc theo điều kiện khác'],
  ['**Document** Firestore, MongoDB', 'Màn hình đọc trọn một cụm', 'Một dữ liệu có mặt trong nhiều cụm'],
  ['**Wide column** Cassandra, ScyllaDB', 'Ghi rất nhiều, đọc từng đoạn theo thời gian', 'Hỏi tự do, sửa đi sửa lại'],
  ['**Kho tệp** S3, Cloud Storage', 'Ảnh, video, bản sao lưu', 'Tìm bên trong tệp'],
  ['**Kho cho báo cáo** BigQuery, ClickHouse', 'Cộng dồn hàng trăm triệu dòng', 'Đọc hay sửa từng dòng'],
  ['**Kho tìm kiếm** Elasticsearch', 'Tìm chữ, gõ sai vẫn ra', 'Làm bản gốc duy nhất'],
  ['**Graph database** Neo4j', 'Đi qua nhiều tầng quan hệ', 'Những việc bình thường khác']], 'Tám loại kho dữ liệu, khi nào hợp và khi nào khó')}

Kho nằm trong bộ nhớ như Redis vẫn cất được xuống ổ đĩa, nhưng tuỳ cài đặt mà mất điện có thể mất vài giây hoặc vài phút dữ liệu cuối. Vì vậy hãy coi nó là nơi giữ bản sao, và để bản gốc của đơn hàng ở database.

Tên gọi nghe hợp chưa chắc đã là lựa chọn đúng. Mạng bạn bè của Facebook là một đồ thị khổng lồ, vậy mà họ giữ nó trong MySQL. Phía trước là **TAO**, lớp cache họ tự viết, trả lời hơn một tỷ lượt đọc mỗi giây.

Mỗi loại kho thêm vào là một hệ thống phải học, theo dõi, sao lưu và trực đêm. Nhóm nhỏ thì một PostgreSQL cộng một kho tệp đã đủ cho rất nhiều app.`],
      v: ['decide', { title: 'Dữ liệu này nên nằm ở đâu?', nodes: {
        start: { q: 'Đây có phải là tệp lớn như ảnh hoặc video không?', y: 'tep', n: 'goc' },
        tep: { r: 'Kho tệp', d: 'Database chỉ giữ địa chỉ của tệp. Ảnh đưa qua CDN, như chương 26.' },
        goc: { q: 'Mất dữ liệu này thì có ai mất tiền hoặc mất công không?', y: 'quet', n: 'tam' },
        tam: { r: 'Kho trong bộ nhớ', d: 'Vị trí mới nhất, giỏ hàng tạm, số người đang xem. Mất thì vài giây sau có lại.' },
        quet: { q: 'Câu hỏi chính có phải quét hàng triệu dòng rồi cộng lại không?', y: 'bc', n: 'nhieu' },
        bc: { r: 'Kho cho báo cáo, chép từ bản gốc', d: 'Chậm vài phút cũng được. Đừng để báo cáo chạy trên database đang nhận đơn.' },
        nhieu: { q: 'Có ghi vượt quá sức một máy lớn, và chỉ đọc theo một khoá không?', y: 'wide', n: 'sql' },
        wide: { r: 'Wide column hoặc key-value', d: 'Tin nhắn, nhật ký, số đo. Phải thiết kế theo từng câu hỏi, và chọn cột để chia như chương 27.' },
        sql: { r: 'Database quan hệ', d: 'Chọn mặc định cho phần lớn dữ liệu của app, gồm khách, quán, đơn và tiền.' } } }] },
    { t: 'Báo cáo nặng thì đọc ở một bản khác', s: 'Tách ghi và đọc', g: 'm', src: ['az-cqrs', 'pg-matview', 'chay'], new: { CQRS: 'Cách tách hẳn bản dùng để ghi với bản dùng để đọc, mỗi bản có hình dạng riêng.', 'materialized view': 'Kết quả của một câu hỏi được tính sẵn và cất như một bảng.' }, d: [`
Cuối tháng, kế toán mở báo cáo doanh thu của từng quán. Câu này đọc hết hàng triệu đơn, chạy hai phút, và trong hai phút đó khách đặt đơn chậm hẳn. Không ai làm sai cả. Chỉ là hai người có nhu cầu trái ngược đang dùng chung một máy.

Cách gỡ là giữ **hai bản với hai hình dạng**. Bản để ghi thì gọn, đúng, có transaction. Bản để đọc thì được tính sẵn theo đúng màn hình cần xem. Khi hai bản tách hẳn nhau, người ta gọi cách này là **CQRS**. Dạng đơn giản nhất nằm ngay trong PostgreSQL, tên là **materialized view**:`, pg({ title: 'Doanh thu tính sẵn', run: `bản tính sẵn | 30000
sau khi làm mới | 30001` })`
CREATE TABLE orders (id int PRIMARY KEY, shop int, total int);
INSERT INTO orders
  SELECT n, n % 3 + 1, 50 FROM generate_series(1, 90000) n;

-- bản tính sẵn cho màn hình doanh thu
CREATE MATERIALIZED VIEW revenue AS
  SELECT shop, count(*) AS orders, sum(total) AS total
  FROM orders GROUP BY shop;

INSERT INTO orders VALUES (90001, 1, 50);
SELECT 'bản tính sẵn', orders FROM revenue WHERE shop = 1;

REFRESH MATERIALIZED VIEW revenue;
SELECT 'sau khi làm mới', orders FROM revenue WHERE shop = 1;`, `
Đơn vừa thêm chưa có trong bản tính sẵn cho tới khi nó được làm mới. Đây lại là câu chuyện quen thuộc của mọi bản sao, nó **luôn cũ hơn một chút**. Bạn cần nói rõ hai điều. Cũ tối đa bao lâu thì chấp nhận được, và bản nào là bản gốc khi hai bản khác nhau.

Trong app của bạn cũng có sẵn ý này. Kho trong máy ở chương 12 chính là một bản để đọc, được xếp theo đúng hình dạng của màn hình.

@ Màn hình đọc từ bản tính sẵn sẽ có lúc không khớp với chi tiết. Tổng ghi 120 đơn mà danh sách đếm được 121. Hãy ghi “tính tới 14:30” ngay cạnh con số, người dùng sẽ hiểu và thôi báo lỗi.

# Báo cáo chạy dưới một giây, hoặc chỉ mình bạn xem mỗi tuần một lần, thì cứ hỏi thẳng một bản sao của database. Tách hai bản kéo theo việc giữ cho chúng khớp nhau, và việc đó không bao giờ hết.`],
      v: sys('Kế toán mở báo cáo giữa giờ trưa', 'app api db=Bản_để_ghi / user=Kế_toán api2=Báo_cáo db2=Bản_để_đọc', 'app-api api-db user-api2 api2-db api2-db2 db-db2', {
        'Chung một bản': [['Khách đặt đơn, mọi việc bình thường.', 'app>api ask đặt đơn; api>db data ghi đơn', { dim: 'db2', kv: [['Đặt đơn mất', '40 ms']] }], ['Kế toán mở báo cáo. Database phải đọc hết hàng triệu đơn.', 'user>api2 ask doanh thu; api2>db ask cộng 15 triệu đơn', { dim: 'db2', kv: [['Đặt đơn mất', '40 ms']] }], ['Trong lúc đó, lần ghi đơn nào cũng phải chờ.', 'app>api ask đặt đơn; api>db bad phải chờ', { dim: 'db2', kv: [['Đặt đơn mất', 'vài giây', 1]] }]],
        'Hai bản riêng': [['Mỗi đơn mới được chép sang bản để đọc và cộng sẵn vào tổng của quán.', 'app>api ask đặt đơn; api>db data ghi đơn; db>db2 data cộng 1 đơn', { kv: [['Bản để đọc chậm', '2 giây'], ['Đặt đơn mất', '40 ms']] }], ['Kế toán mở báo cáo. Kết quả có sẵn nên trả về ngay.', 'user>api2 ask doanh thu; api2>db2 ask doanh thu', { kv: [['Báo cáo mất', '20 ms'], ['Đặt đơn mất', '40 ms']] }], ['Khách vẫn đặt đơn như bình thường, không biết có ai đang xem báo cáo.', 'app>api ask đặt đơn; api>db data ghi đơn', { kv: [['Báo cáo mất', '20 ms'], ['Đặt đơn mất', '40 ms', 1]] }]] }) }
  ],
  quiz: [
    { q: 'Nhóm định dùng Cassandra cho app đặt phòng họp vì “nó ghi rất nhanh”. App có 500 người, và cần tìm phòng trống theo giờ, theo tầng, theo số ghế. Bạn góp ý gì?', a: ['Dùng được, miễn là chia dữ liệu theo tầng', 'Nên dùng database quan hệ vì cần lọc nhiều kiểu', 'Nên dùng kho trong bộ nhớ cho nhanh hơn nữa'], c: 1, g: 0, at: 4, w: 'Tốc độ ghi không phải vấn đề của app này. Cái nó cần là hỏi theo nhiều điều kiện và không để hai người đặt trùng một phòng, hai việc mà database quan hệ làm sẵn.' },
    { q: 'Trong một kho kiểu LSM, việc ghi vẫn nhanh nhưng mấy hôm nay việc đọc chậm dần. Máy cũng bận suốt dù ít khách. Bạn nghi điều gì trước?', a: ['Bộ nhớ của server gọi tới nó quá ít', 'Các index đang bị sửa quá nhiều lần', 'Việc gộp các tệp đang làm không kịp'], c: 2, g: 1, at: 3, w: 'Tệp chưa gộp thì chồng lên nhau, mỗi lần đọc phải tìm qua nhiều tệp hơn. Cần cho việc gộp thêm sức, hoặc bớt ghi trong lúc nó đuổi theo.' },
    { q: 'Khách mở lại hoá đơn tháng trước và thấy tổng tiền khác với số đã trả. Đơn chỉ ghi mã món, còn giá thì lấy từ menu hiện tại. Sửa thế nào?', a: ['Chép giá lúc đặt vào từng dòng của đơn', 'Cấm quán đổi giá khi vẫn còn đơn cũ', 'Cho app giữ hoá đơn trong máy khách'], c: 0, g: 2, at: 2, w: 'Hoá đơn ghi lại một chuyện đã xảy ra nên không được trỏ tới giá hiện tại. Tên món và địa chỉ giao cũng nên chép cùng lúc đó.' },
    { q: 'App theo dõi sức khoẻ ghi nhịp tim 5 giây một lần, có màn hình “hôm nay” và màn hình “trung bình mỗi tháng trong một năm”. Bạn cất dữ liệu thế nào?', g: 0, at: 5, own: 'Hai màn hình có hai cách đọc rất khác nhau. Màn hình hôm nay đọc một đoạn liền nhau của một người, chừng 17.000 điểm mỗi ngày, nên tôi cất theo người rồi theo thời gian. Màn hình một năm mà cộng từ dữ liệu thô thì phải đọc hơn sáu triệu điểm, nên tôi tính sẵn trung bình từng ngày vào một bảng nhỏ, mỗi năm chỉ 365 dòng. Dữ liệu thô cũ hơn ba tháng thì gom lại theo phút. Phần tính sẵn này làm ngay trong máy cũng được, vì dữ liệu của mỗi người là riêng.' },
    { q: 'Nhóm vừa chuyển bảng đơn sang document, mỗi đơn có kèm tên quán. App cũ vẫn đọc trường «shop_id» để gọi thêm API lấy tên. Nên làm gì với trường đó?', old: 'doi-api', at: 2, a: ['Bỏ luôn cho gọn, vì tên quán đã có sẵn trong đơn', 'Giữ lại, vì bản app cũ vẫn còn đang cần tới nó', 'Đổi tên thành «shop» để app mới dễ đọc hơn'], c: 1, w: 'Đổi cách cất dữ liệu là chuyện riêng của server, còn phản hồi thì app cũ đang dựa vào. Thêm trường tên quán, giữ «shop_id», rồi đo xem còn ai dùng trước khi bỏ.' }
  ]
}
,
{
  id: 'o-gan', name: 'Tìm quán và shipper ở gần', sum: 'Tính khoảng cách tới từng quán thì chậm. Chương này chia bản đồ thành ô, chỉ tìm trong vài ô quanh khách, và giữ vị trí shipper luôn mới.',
  goals: ['Giải thích được vì sao index thường không đủ cho câu “quán nào ở gần”, và chia ô gỡ việc đó ra sao', 'Chọn được cỡ ô, và cách tìm rộng ra khi khu vực thưa quán', 'Giữ được vị trí shipper đang chạy, và lo cho lúc shipper im lặng hoặc khách chưa cho phép lấy vị trí'],
  mine: 'Mở một màn hình có chữ “gần bạn” trong app của bạn. Tắt quyền vị trí rồi mở lại, sau đó bật quyền nhưng chọn vị trí gần đúng. Ghi lại màn hình hiện gì ở mỗi trường hợp, và danh sách có còn đúng hay không.',
  steps: [
    { t: 'Tính khoảng cách tới 200.000 quán cho mỗi khách', s: 'Quán nào gần tôi', g: 'v', src: ['do-pg', 'pg-idx', 'tinh'], d: [`
Màn hình đầu tiên của app hỏi một câu rất ngắn, là có quán nào trong vòng 2 km quanh tôi. Cách làm dễ nghĩ ra nhất là tính khoảng cách từ khách tới từng quán rồi giữ lại những quán gần. Với 200.000 quán, câu này mất 23 ms trên cái máy đã đo ở chương 23.

Một khách thì không sao. Nhưng giờ trưa có ${calc('2e6 * 0.4 / 7200', '111')} người mở trang chủ mỗi giây, nên ${calc('111 * 0.023', '2,6')} trong bốn nhân của máy chỉ ngồi tính khoảng cách. Chương 23 đã có cách chữa việc đọc cả bảng, đó là index. Vậy ta thử đánh index theo vĩ độ.

Index đó giúp máy nhảy tới đúng dải nằm ngang có khách. Khổ nỗi dải này **chạy suốt từ đông sang tây**, nên trong 4.565 quán phải xem chỉ có 1.050 quán thật sự ở gần. Thêm index theo kinh độ cũng không gỡ được, vì nó lại cho ra một dải dọc dài y như vậy.

Index xếp mọi dòng thành một hàng thẳng, còn bản đồ thì có hai chiều. Muốn tìm nhanh, ta cần một cách xếp sao cho những quán gần nhau trên bản đồ cũng nằm gần nhau trong index.`],
      v: ['near', { title: 'Phải xem bao nhiêu quán để tìm ra những quán ở gần?', modes: [
        { name: 'Xem hết', how: 'all', note: (look, hit) => `Máy tính khoảng cách tới cả ${look} quán, kể cả quán ở tận góc kia thành phố, chỉ để giữ lại ${hit} quán.` },
        { name: 'Index vĩ độ', how: 'band', note: (look, hit) => `Dải ngang bỏ được những quán ở phía trên và phía dưới. Vẫn phải xem ${look} quán để lấy ra ${hit}, vì dải chạy dài hết bản đồ.` }] }] },
    { t: 'Chia bản đồ thành ô, rồi tìm trong chín ô', s: 'Chia ô', g: 'c', src: ['do-pg', 'h3-geohash', 'chay', 'tinh'], new: { geohash: 'Cách ghi một ô trên bản đồ bằng một chuỗi chữ. Cắt bớt chữ cuối thì được ô to hơn chứa nó.' }, d: [`
Hãy kẻ lên bản đồ một lưới ô vuông, mỗi ô 2 km, và ghi cho mỗi quán số của ô chứa nó. Số của ô là một giá trị bình thường nên đánh index được như mọi cột khác. Khi khách hỏi, server xem khách đang đứng ở ô nào rồi lấy các quán trong ô đó.

! Chỉ lấy đúng ô của khách là sai. Khách đứng sát mép ô thì quán ngay bên kia đường đã thuộc ô khác, và app sẽ giấu mất đúng quán gần nhất. Vì vậy phải xem thêm **tám ô xung quanh**.`, swift({ title: 'Hai cách tìm, cùng một kết quả', run: `xem hết: 20000 quán, ở gần 85
chia ô: 255 quán, ở gần 85` })`
struct Shop { let name: String; let x, y: Double }   // tính bằng km
struct Cell: Hashable { let column, row: Int }

struct ShopGrid {
    let size: Double                       // cạnh mỗi ô
    private let cells: [Cell: [Shop]]
    init(_ shops: [Shop], size: Double) {
        self.size = size
        cells = Dictionary(grouping: shops) {
            Cell(column: Int($0.x / size), row: Int($0.y / size))
        }
    }
    // ô của khách và tám ô xung quanh
    func around(x: Double, y: Double) -> [Shop] {
        let column = Int(x / size), row = Int(y / size)
        return (-1...1).flatMap { i in
            (-1...1).flatMap { j in
                cells[Cell(column: column + i, row: row + j)] ?? []
            }
        }
    }
}

var dice = Dice(state: 7)
let shops = (1...20_000).map {
    Shop(name: "Quán \($0)", x: .random(in: 0..<50, using: &dice),
         y: .random(in: 0..<50, using: &dice))
}
func isNear(_ shop: Shop) -> Bool {
    hypot(shop.x - 20.3, shop.y - 31.9) <= 2
}
let grid = ShopGrid(shops, size: 2)
let few = grid.around(x: 20.3, y: 31.9)
print("xem hết: \(shops.count) quán, ở gần \(shops.count(where: isNear))")
print("chia ô: \(few.count) quán, ở gần \(few.count(where: isNear))")`, `
Phép tính khoảng cách vẫn còn đó, chỉ là giờ nó làm trên 255 quán thay vì 20.000. Đo thật trên PostgreSQL với 200.000 quán thì câu 23 ms còn 2,3 ms.

Cỡ ô phải cân nhắc. Ô to thì chín ô chứa quá nhiều quán thừa. Ô nhỏ thì phải hỏi nhiều ô mới phủ hết vòng tròn 2 km, chẳng hạn ô nửa cây số thì cần ${calc('(2 * 2 / 0.5 + 1) ** 2', '81')} ô. Lấy cạnh ô gần bằng bán kính hay tìm là một điểm khởi đầu tốt.

Khi phỏng vấn bạn sẽ nghe tên **geohash**. Đó cũng là chia ô, nhưng mỗi ô được ghi bằng một chuỗi chữ, và cắt bớt chữ cuối thì được ô to hơn chứa nó. Nhờ vậy, tìm quán ở gần trở thành tìm các chuỗi có chung phần đầu, việc mà index nào cũng làm được.`],
      v: ['near', { title: 'Đổi cỡ ô thì phải xem bao nhiêu quán?', knob: ['size', 'Cạnh mỗi ô', [0.5, 1, 2, 4, 8], s => `${String(s).replace('.', ',')} km`, 2], modes: [
        { name: 'Chia ô', how: 'cell', note: (look, hit, cells) => cells > 25 ? `Vừa khít vòng tròn nên gần như không xem thừa quán nào, nhưng phải hỏi index tới ${cells} lần.` : cells > 9 ? `${cells} ô, xem ${look} quán để lấy ra ${hit}. Hỏi nhiều ô hơn, bù lại ít quán thừa.` : look < 180 ? `Chín ô, xem ${look} quán để lấy ra ${hit}. Cạnh ô bằng đúng bán kính cần tìm.` : look < 300 ? `Ô to quá nên phải xem tới ${look} quán để lấy ra ${hit}, hơn một nửa là thừa.` : `Ô to tới mức vài ô đã phủ kín bản đồ. Vậy là lại quay về cách xem hết.` }] }] },
    { t: 'Khu đông thì ô nhỏ, khu thưa thì tìm rộng ra', s: 'Mở rộng vòng tìm', g: 'c', src: ['h3-over', 'h3-agg', 'pg-idx', 'do-pg', 'chay', 'tinh'], new: { H3: 'Bộ chia bản đồ của Uber, dùng ô sáu cạnh với 16 cỡ lồng vào nhau.', PostGIS: 'Phần mở rộng của PostgreSQL để làm việc với bản đồ, tính khoảng cách bằng mét trên mặt đất cong.' }, d: [`
Trung tâm thành phố có cả trăm quán trong một ô, còn ngoại thành thì chín ô có khi không có quán nào. Chọn một cỡ ô cho mọi nơi thì kiểu gì cũng có một bên chịu thiệt.

Cách gỡ thứ nhất là **mở rộng dần**. Tìm chín ô trước, chưa đủ mười quán thì xem thêm vòng ô bên ngoài, cứ thế cho tới khi đủ hoặc chạm giới hạn giao hàng. Khách ở khu đông có câu trả lời ngay từ vòng đầu, còn khách ở khu thưa đợi thêm vài lần hỏi.

Cách thứ hai là dùng **nhiều cỡ ô lồng nhau**. Bộ **H3** của Uber có 16 cỡ, cỡ sau rộng bằng một phần bảy cỡ trước, nên ô cỡ 8 rộng chừng ${calc('510e6 / 122 / 7 ** 8', '0,7', { cut: 1 })} km². Ô của H3 có sáu cạnh, nhờ vậy sáu ô bên cạnh đều cách ô ở giữa một khoảng như nhau. Với ô vuông thì bốn ô ở góc xa hơn bốn ô kề cạnh.

Phần lớn app không phải tự viết gì cả. Database đã có loại index dành riêng cho điểm trên bản đồ. Nó gom những điểm gần nhau vào cùng một trang, nên nơi đông thì mỗi trang chỉ phủ một vùng nhỏ:`, pg({ title: 'Hai quán gần khách nhất', run: `Chè Ba
Phở Hà` })`
CREATE TABLE shops (id int PRIMARY KEY, name text, at point);
INSERT INTO shops VALUES
  (1, 'Phở Hà',  point(106.7010, 10.7769)),
  (2, 'Cơm Tấm', point(106.6950, 10.7810)),
  (3, 'Bún Bò',  point(106.7300, 10.8000)),
  (4, 'Chè Ba',  point(106.7025, 10.7750));
CREATE INDEX ON shops USING gist (at);

-- gần trước, xa sau
SELECT name FROM shops
ORDER BY at <-> point(106.7020, 10.7760) LIMIT 2;`, `
Trên bảng 200.000 quán, câu này lấy ra 10 quán gần nhất trong 0,1 ms và chỉ đọc 14 trang. Ví dụ đang tính khoảng cách bằng độ cho gọn. App thật nên dùng **PostGIS**, vì nó tính bằng mét và biết mặt đất cong.`],
      v: ['near', { title: 'Mở rộng tới khi đủ quán', knob: ['ring', 'Số vòng ô quanh khách', [0, 1, 2, 3, 4], k => k ? `${k} vòng` : 'chỉ ô của khách', 1], modes: [
        { name: 'Khu thưa quán', how: 'cell', at: [3.1, 14.2], where: 'khu thưa quán', free: 1, note: (look, hit, cells) => look >= 40 ? `${cells} ô có ${look} quán. Vòng trước đã đủ mười quán rồi, tìm thêm chỉ tốn công.` : look >= 10 ? `Đã có ${look} quán, đủ mười quán để hiện nên dừng lại. Phải hỏi ${cells} ô.` : look ? `Mới có ${look} quán. Chưa đủ mười nên xem thêm một vòng nữa.` : 'Chưa có quán nào. Xem thêm một vòng nữa.' },
        { name: 'Khu đông quán', how: 'cell', where: 'khu đông quán', free: 1, note: (look, hit, cells) => look >= 10 && cells <= 9 ? `${cells > 1 ? 'Chín ô' : 'Một ô'} đã có ${look} quán. Dừng được rồi.` : `${cells} ô có tới ${look} quán. Tìm rộng thế này là phí công, vì khách chỉ xem được mười quán đầu.` }] }] },
    { t: 'Vị trí shipper đổi liên tục nên để trong bộ nhớ', s: 'Vị trí shipper', g: 'm', src: ['do-redis', 'redis-geo', 'redis-geoadd', 'do-pg', 'tinh'], d: [`
Quán thì đứng yên, còn shipper thì chạy suốt. 20.000 shipper gửi vị trí 4 giây một lần là ${calc('20000 / 4', '5.000')} lần ghi mỗi giây, và lần sau đè lên lần trước. Khi cần giao đơn mới, không ai hỏi mười giây trước shipper 12 đứng ở đâu.

Dữ liệu kiểu này hợp với kho nằm trong bộ nhớ. Redis có lệnh «GEOADD» để ghi một vị trí và «GEOSEARCH» để tìm trong một bán kính. Trên cùng cái máy 4 nhân, nó nhận 110.000 vị trí mỗi giây, còn tìm 10 shipper gần nhất thì được 7.300 lần mỗi giây. Cả 20.000 vị trí chỉ chiếm 2,3 MB.

Bạn phải tự lo hai việc:

- **Shipper im lặng.** Người đã hết pin vẫn nằm yên trên bản đồ, vì Redis không đặt được hạn cho từng người trong danh sách. Server phải ghi thêm giờ nhận, bỏ qua ai im quá 30 giây và dọn họ đi.
- **Mất sạch dữ liệu.** Redis khởi động lại thì bản đồ trống trơn, nhưng chừng 4 giây sau mọi shipper đã gửi vị trí mới. Phần này không cần sao lưu.

Riêng đường đi của từng đơn thì có lúc phải xem lại, chẳng hạn khi khách khiếu nại. Server gom các điểm trong 30 giây rồi ghi một lượt vào kho rẻ, thay vì bắt database ghi từng điểm.

~ Bưu cục có tấm bảng ghi xe thư nào đang ở tuyến nào, ai đi ngang thì sửa lại. Tấm bảng bị lau mất cũng không sao, vì lát nữa các xe lại gọi về. Còn sổ hành trình để đối chiếu thì cuối buổi mới chép một lần.`],
      v: sys('Giữ vị trí của shipper', 'rider api cache=Redis / app . db=Lịch_sử', 'rider-api api-cache app-api api-db', {
        'Đang chạy': [['Shipper 12 gửi vị trí mới. Server ghi đè lên vị trí cũ, kèm giờ nhận.', 'rider>api data vị trí mới; api>cache data ghi đè', { dim: 'db app', kv: [['Tin cuối của shipper 12', 'vừa xong', 1]] }], ['Khách đặt đơn. Server hỏi Redis ai đang ở trong 2 km quanh quán.', 'app>api ask đặt đơn; api>cache ask 2 km quanh quán', { dim: 'db', kv: [['Tin cuối của shipper 12', '3 giây trước']] }], ['Cứ 30 giây một lần, các điểm đã đi qua được gom lại rồi ghi một lượt.', 'api>db data 8 điểm một lượt', { dim: 'app', kv: [['Số lần ghi vào kho lịch sử', 'ít đi 8 lần', 1]] }]],
        'Shipper hết pin': [['Điện thoại của shipper 12 tắt. Vị trí cuối cùng vẫn nằm trong Redis.', 'rider>api bad không còn tin', { dim: 'db app', cut: ['rider-api'], kv: [['Tin cuối của shipper 12', '5 phút trước', 1]] }], ['Có đơn mới ngay cạnh đó. Trên bản đồ thì shipper 12 vẫn là người gần nhất.', 'app>api ask đặt đơn; api>cache ask 2 km quanh quán', { dim: 'db', cut: ['rider-api'], kv: [['Tin cuối của shipper 12', '5 phút trước', 1]] }], ['Server thấy đã im quá 30 giây nên bỏ qua, và giao cho người gần thứ hai.', 'cache>api ans shipper 27; api>app ans đã có shipper', { dim: 'db', cut: ['rider-api'], kv: [['Người được giao', 'shipper 27', 1]] }]],
        'Redis khởi động lại': [['Redis vừa bật lại và không nhớ ai cả.', 'app>api ask đặt đơn; api>cache bad không có ai', { dim: 'db', kv: [['Shipper trên bản đồ', '0', 1]] }], ['Bốn giây sau, mọi shipper đang chạy đã gửi vị trí mới. Bản đồ tự đầy lại.', 'rider>api data vị trí mới; api>cache data ghi lại', { dim: 'db app', kv: [['Shipper trên bản đồ', '20.000', 1]] }]] }) },
    { t: 'Gần trên bản đồ chưa chắc gần trên đường', s: 'Theo đường đi', g: 'm', src: ['tinh'], d: [`
Có quán cách khách 800 m theo đường chim bay nhưng nằm bên kia sông, phải vòng qua cầu mất hơn 4 km. Quán khác cách 1,1 km mà đi thẳng một mạch. Xếp theo khoảng cách chim bay thì quán bên kia sông đứng đầu danh sách, và khách sẽ đợi lâu hơn hẳn số phút app ghi.

Muốn xếp cho đúng thì phải hỏi một dịch vụ tính đường đi, và câu hỏi đó đắt hơn phép tính khoảng cách rất nhiều. Hỏi cho cả 1.050 quán trong 2 km thì giờ trưa thành ${calc('111 * 1050', '116.550')} câu mỗi giây. Vì vậy người ta làm **hai lượt**:

- **Lượt đầu lọc cho rẻ.** Dùng ô và khoảng cách chim bay để lấy ra 20 quán có vẻ gần.
- **Lượt sau tính cho kỹ.** Chỉ hỏi đường đi cho 20 quán đó, rồi xếp lại theo số phút. Giờ trưa chỉ còn ${calc('111 * 20', '2.220')} câu mỗi giây.

Hai khách đứng chung một ô thì đường tới quán gần như giống nhau, nên kết quả tính đường đi còn cất vào cache được theo cặp ô. Khách mở sau gần như không phải tính lại.

Cách làm hai lượt này sẽ còn quay lại nhiều lần. Bảng tin, ô tìm kiếm hay gợi ý món đều lọc nhanh ra vài trăm ứng viên trước, rồi mới chấm điểm kỹ từng cái.`],
      v: ['cols', { title: 'Năm quán, hai cách đo', x: 'Quán', show: v => `${String(v).replace('.', ',')} km`, modes: [
        { name: 'Chim bay', at: 0, list: [['Phở', .8], ['Cơm', 1.1], ['Bún', 1.5], ['Chè', 1.9], ['Xôi', 2]], note: (n, v) => `Quán ${n} cách khách ${String(v).replace('.', ',')} km theo đường thẳng. ${n === 'Phở' ? 'Nhìn bản đồ thì đây là quán gần nhất.' : 'Con số này chưa biết gì về sông, cầu và đường một chiều.'}` },
        { name: 'Theo đường đi', at: 0, list: [['Phở', 4.2], ['Cơm', 1.4], ['Bún', 1.8], ['Chè', 2.3], ['Xôi', 5.1]], note: (n, v) => ({ Phở: 'Quán Phở ở bên kia sông. Đang đứng đầu danh sách, giờ nó xuống gần cuối.', Cơm: 'Quán Cơm mới là quán shipper tới nhanh nhất.', Xôi: 'Quán Xôi nằm sau đường một chiều nên phải vòng rất xa.' }[n] || `Quán ${n} đi ${String(v).replace('.', ',')} km, gần đúng với khoảng cách chim bay.`) }] }] },
    { t: 'Khi khách chưa cho phép lấy vị trí', s: 'Chưa có vị trí', g: 'm', src: ['ap-loc', 'ap-locgan', 'and-loc', 'and-perm', 'tinh'], d: [`
Mọi cách ở trên đều bắt đầu từ vị trí của khách, mà đó lại là thông tin app không chắc có được. Trên điện thoại có ba trường hợp, và màn hình phải vẽ được cả ba:

${grid('Khách chọn|iPhone|Android', [
  ['Vị trí chính xác', 'Đúng chỗ khách đang đứng', 'Thường lệch không quá 50 m'],
  ['Vị trí gần đúng', 'Lệch 1 tới 20 km, mỗi giờ chỉ đổi vài lần', 'Đúng trong vùng khoảng 3 km²'],
  ['Từ chối', 'Không hỏi lại được, khách phải tự mở Cài đặt', 'Từ chối tới lần thứ hai thì không hỏi lại được']], 'Ba lựa chọn về quyền vị trí trên iPhone và Android')}

Với vị trí gần đúng, vòng tròn 2 km không còn nghĩa gì vì tâm của nó đã lệch cả cây số. Lúc này app nên hiện quán theo quận và mời khách nhập địa chỉ. Thật ra điểm cần đúng là **địa chỉ giao**, không phải chỗ khách đang đứng, vì chuyện đặt đồ ăn cho mẹ ở nhà là bình thường.

Hãy hỏi quyền đúng lúc khách bấm “Quán gần tôi”, đừng hỏi ngay khi mở app. Apple ghi rõ rằng hỏi quá sớm thì khách dễ hiểu lầm và từ chối, mà iPhone thì chỉ cho hỏi một lần.

@ Vị trí máy đưa ra ngay lập tức có khi là của một tiếng trước, lúc khách còn ở nhà. Hãy xem giờ ghi kèm vị trí đó, cũ quá thì xin vị trí mới. Trong lúc đợi, hiện danh sách theo địa chỉ giao gần nhất thay vì để màn hình trắng.

# Cả vùng phục vụ chỉ có vài trăm quán thì không cần ô hay index gì cả. 300 quán, mỗi quán 100 byte, là ${calc('300 * 100 / 1000', '30')} KB. App tải hết về một lần, tính khoảng cách ngay trong máy, và vẫn chạy được khi mất mạng.`],
      v: ['decide', { title: 'Màn hình “Quán gần tôi” nên hiện gì?', nodes: {
        start: { q: 'Khách đã có địa chỉ giao trong app chưa?', y: 'diachi', n: 'quyen' },
        diachi: { r: 'Hiện quán quanh địa chỉ giao', d: 'Không cần hỏi quyền gì cả. Ghi rõ “Giao tới: 12 Lê Lợi” ở đầu màn hình để khách đổi được.' },
        quyen: { q: 'Khách có vừa bấm vào nút “Quán gần tôi” không?', y: 'hoi', n: 'nhap' },
        nhap: { r: 'Mời khách nhập địa chỉ', d: 'Khoan hỏi quyền. Hiện ô nhập địa chỉ, và một nút “Dùng vị trí của tôi” ở ngay bên cạnh.' },
        hoi: { q: 'Hệ điều hành hỏi, và khách đồng ý. Đó có phải là vị trí chính xác không?', y: 'xong', n: 'gan' },
        xong: { r: 'Hiện quán trong 2 km', d: 'Dùng cách chia ô ở trên, rồi xếp lại theo đường đi.' },
        gan: { r: 'Hiện quán theo quận', d: 'Tâm có thể lệch cả cây số nên đừng ghi “cách bạn 300 m”. Mời khách nhập địa chỉ khi đặt đơn.' } } }] }
  ],
  quiz: [
    { q: 'Bảng có 3 triệu trạm sạc, đã đánh index cho cả vĩ độ lẫn kinh độ. Tìm trạm trong vòng 1 km vẫn chậm. Vì sao?', a: ['Index chỉ dùng được cho số nguyên, còn toạ độ là số lẻ', 'Mỗi index chỉ lọc ra một dải dài, phần lớn trạm trong đó ở xa', 'Ba triệu dòng là quá nhiều cho một index của database'], c: 1, g: 0, at: 1, w: 'Dải ngang và dải dọc đều chạy suốt bản đồ, nên máy phải đọc cả hai rồi mới tìm phần chung. Chia ô, hoặc dùng loại index dành cho điểm, thì chỉ chạm vào vùng quanh khách.' },
    { q: 'Khách đứng đúng ở ranh giới hai ô, mà app chỉ lấy quán trong ô chứa khách. Khách sẽ thấy gì?', a: ['Danh sách trống, vì khách không thuộc ô nào', 'Đủ quán, nhưng thứ tự gần xa bị đảo ngược', 'Thiếu những quán ở ngay bên kia ranh giới'], c: 2, g: 1, at: 2, w: 'Lỗi này rất khó thấy khi thử, vì chỉ người đứng gần mép ô mới gặp. Xem thêm tám ô xung quanh là hết, miễn là cạnh ô không nhỏ hơn bán kính cần tìm.' },
    { q: 'Từ sáng tới giờ đơn nào ở Quận 3 cũng giao cho shipper 12, còn máy của người này đã tắt lúc 8 giờ. Vị trí đang nằm trong Redis. Nên sửa thế nào?', a: ['Bỏ qua vị trí đã quá 30 giây chưa có tin mới', 'Khởi động lại Redis mỗi sáng để dọn danh sách', 'Bắt app shipper gửi vị trí mỗi giây một lần'], c: 0, g: 2, at: 4, w: 'Vị trí không có giờ kèm theo thì không phân biệt được người đang đứng yên với người đã biến mất. Gửi dày hơn chỉ tốn pin, vì máy đã tắt thì không gửi gì nữa.' },
    { q: 'Bạn làm app tìm bạn chơi cầu lông quanh đây. Ở Quận 1 có 5.000 người, ở một huyện xa chỉ có 12 người. App cần trả về 20 người gần nhất, mà không để ai biết chính xác nhà của người khác. Bạn làm thế nào?', g: 1, at: 3, own: 'Tôi chia bản đồ thành ô 2 km và tìm từ ô của người hỏi, chưa đủ 20 người thì mở thêm vòng ngoài, tối đa 30 km. Ở Quận 1 một ô đã dư nên chỉ lấy 20 người đầu, còn ở huyện xa thì trả về 12 người kèm khoảng cách. Tôi không gửi toạ độ của người khác về app. Server làm tròn khoảng cách thành “khoảng 2 km”, và cũng lấy vị trí theo tâm của ô chứ không theo điểm thật. Nếu gửi khoảng cách chính xác thì chỉ cần đứng hỏi ở ba nơi là tính ra được nhà.' },
    { q: 'Khách mở lại app sau hai giờ. Màn hình hiện ngay danh sách quán quanh công ty, ba giây sau mới đổi sang quán quanh nhà. Có nên bỏ danh sách cũ đi, để màn hình trắng cho tới khi có danh sách mới không?', old: 'nguon-du-lieu', at: 3, a: ['Nên bỏ, vì danh sách cũ là thông tin sai', 'Nên giữ, và ghi rõ đó là quán quanh địa chỉ nào', 'Nên giữ, và khoá màn hình trong ba giây đó'], c: 1, w: 'Hiện bản có sẵn trước rồi thay sau là cách của chương 12. Chỉ cần dòng chữ “Quanh 12 Lê Lợi” là khách hiểu ngay, và không ai đặt nhầm về công ty.' }
  ]
},
{
  id: 'tim-kiem', name: 'Ô tìm kiếm gợi ý khi đang gõ', sum: 'Ô tìm kiếm có hai lỗi hay gặp là hiện kết quả của chữ gõ trước, và gõ không dấu thì không ra gì. Chương này sửa cả hai, rồi xem server tìm chữ bằng cách nào.',
  goals: ['Làm được ô tìm kiếm không gọi server theo từng phím và không hiện kết quả cũ', 'Giải thích được vì sao tìm chữ cần một loại index riêng, và index đó trông thế nào', 'Xử lý được chữ gõ không dấu, và biết app hiện gì khi kho tìm kiếm chậm hoặc hỏng'],
  mine: 'Mở ô tìm kiếm trong app của bạn, bật chế độ mạng chậm rồi gõ một từ thật nhanh, xoá đi, gõ từ khác. Nếu kết quả của từ đầu hiện lên sau cùng thì bạn vừa tìm ra lỗi của chương này. Sau đó gõ tên một món không dấu, nhất là món có chữ “đ”.',
  steps: [
    { t: 'Gõ “phở bò” mà hiện kết quả của “ph”', s: 'Kết quả đến muộn', g: 'v', src: ['tinh', 'sre-overload'], d: [`
Khách gõ “phở bò”, và app gọi server sau mỗi phím. Mấy lời gọi bay đi gần như cùng lúc, cho “p”, “ph”, “phở”, rồi tới “phở bò”. Chữ “ph” khớp với hàng nghìn món nên server làm lâu nhất. Câu trả lời của “phở bò” về trước và hiện đúng, nửa giây sau câu trả lời của “ph” mới về và **đè lên**.

Khách nhìn thấy ô đang ghi “phở bò”, còn bên dưới là phá lấu với phi lê cá. Lỗi này gần như không gặp ở văn phòng vì mạng nhanh, nên nó thường theo app ra tới tay khách.

Phía server cũng khổ. Giả sử 30% số người tìm hai lần mỗi ngày, mỗi lần sáu phím, thì giờ trưa có ${calc('2e6 * 0.3 * 2 * 6 * 0.4 / 7200', '400')} lời gọi mỗi giây chỉ cho ô tìm kiếm. Năm phần sáu trong số đó là công cốc, vì chưa ai kịp đọc kết quả thì chữ đã đổi.

Như vậy ô tìm kiếm có hai việc phải giải. Một là gọi ít đi. Hai là không để câu trả lời của một câu hỏi cũ hiện lên màn hình. Nhiều app chỉ làm việc thứ nhất, và lỗi vẫn còn đó.`],
      v: seq('Hai câu trả lời về ngược thứ tự', 'app=App api=Server', [['0>1 ask ph', 'Khách gõ tới “ph”. App hỏi server.', [['Trong ô', 'ph'], ['Màn hình', 'đang tải']]], ['0>1 ask phở bò', 'Khách gõ tiếp. App hỏi thêm một câu nữa.', [['Trong ô', 'phở bò'], ['Màn hình', 'đang tải']]], ['1 amber tìm “ph”, rất nhiều món', 'Server còn đang gom mấy nghìn món khớp với “ph”.', [['Trong ô', 'phở bò'], ['Màn hình', 'đang tải']]], ['1>0 ans 12 món phở bò', 'Câu hỏi sau dễ hơn nên có câu trả lời trước. Màn hình đang đúng.', [['Trong ô', 'phở bò'], ['Màn hình', '12 món phở bò', 1]]], ['1>0 bad phá lấu, phi lê…', 'Câu trả lời của “ph” về muộn và đè lên. Khách không hiểu app bị làm sao.', [['Trong ô', 'phở bò'], ['Màn hình', 'phá lấu, phi lê', 1]]]]) },
    { t: 'Đợi khách ngừng gõ, và bỏ câu trả lời đến muộn', s: 'Đợi ngừng gõ', g: 'm', src: ['kt-debounce', 'chay'], new: { debounce: 'Đợi một khoảng yên lặng rồi mới làm, để nhiều lần gõ liền nhau chỉ tính là một.' }, d: [`
Việc thứ nhất gọi là **debounce**. Mỗi khi khách gõ một phím, app đặt lại đồng hồ 300 ms. Khách ngừng gõ đủ 300 ms thì app mới gọi server. Gõ liền một mạch năm phím thì chỉ có một lời gọi.

Việc thứ hai là nhớ xem câu trả lời này của câu hỏi nào, và **bỏ nó đi nếu chữ trong ô đã đổi**. Với Swift, cả hai việc nằm gọn trong một «Task» bị huỷ mỗi khi khách gõ tiếp:`, swift({ title: 'Năm phím, một lần gọi', run: `số lần gọi server: 1
màn hình: kết quả của “phở bò”` })`
@MainActor final class SearchBox {
    private(set) var shown = "", calls: [String] = []
    private var task: Task<Void, Never>?

    func typed(_ text: String) {
        task?.cancel()                      // bỏ việc của lần gõ trước
        task = Task {
            try? await Task.sleep(for: .milliseconds(300))
            if Task.isCancelled { return }  // khách còn đang gõ
            let found = await search(text)
            if Task.isCancelled { return }  // về muộn, chữ đã đổi
            shown = found
        }
    }
    private func search(_ text: String) async -> String {
        calls.append(text)
        try? await Task.sleep(for: .milliseconds(80))
        return "kết quả của “\(text)”"
    }
}

let box = SearchBox()
for text in ["p", "ph", "phở", "phở b", "phở bò"] {
    box.typed(text)
    try await Task.sleep(for: .milliseconds(50))
}
try await Task.sleep(for: .seconds(1))
print("số lần gọi server:", box.calls.count)
print("màn hình:", box.shown)`, `
Dòng «isCancelled» thứ hai là dòng hay bị quên nhất. Huỷ «Task» không chắc kéo lại được câu trả lời đang trên đường về, nên lúc nhận được vẫn phải hỏi lại xem mình còn cần nó hay không.

Trong SwiftUI, gắn «.task(id: text)» vào ô tìm kiếm là việc cũ tự bị huỷ mỗi khi chữ đổi. Bên Android thì nối «debounce(300)» với «mapLatest» trên một «Flow», cũng được đúng hai việc này.

Con số 300 ms là để bắt đầu thử. Ngắn quá thì chẳng gộp được phím nào, dài quá thì khách thấy app lì ra. Khách bấm nút tìm trên bàn phím thì gọi ngay, không đợi nữa.`],
      v: ['timeline', { title: 'Từ lúc gõ tới lúc thấy kết quả', unit: 'ms', tick: 300, keys: { other: 'khách đang gõ', wait: 'đang đợi', run: 'đúng chữ trong ô', block: 'kết quả của chữ cũ' }, modes: [
        { name: 'Gọi sau mỗi phím', note: 'Ba lời gọi chạy song song. Lời gọi cho “ph” về cuối cùng nên màn hình dừng lại ở kết quả sai.', lanes: [{ n: 'Khách gõ', segs: [[0, 600, 'phở bò', 'other']] }, { n: 'Gọi “ph”', segs: [[150, 950, 'server tìm rất lâu', 'wait']] }, { n: 'Gọi “phở b”', segs: [[450, 250, '', 'wait']] }, { n: 'Gọi “phở bò”', segs: [[600, 220, '', 'wait']] }, { n: 'Màn hình', segs: [[820, 280, 'phở bò', 'run'], [1100, 300, 'ph', 'block']] }] },
        { name: 'Chỉ đợi 300 ms', note: 'Khách dừng tay một chút sau chữ “ph” nên vẫn có hai lời gọi. Bớt được nhiều, nhưng câu trả lời đến muộn vẫn đè lên.', lanes: [{ n: 'Khách gõ', segs: [[0, 150, 'ph', 'other'], [500, 200, 'ở bò', 'other']] }, { n: 'Gọi “ph”', segs: [[150, 300, 'đợi', 'other'], [450, 850, 'server tìm rất lâu', 'wait']] }, { n: 'Gọi “phở bò”', segs: [[700, 300, 'đợi', 'other'], [1000, 200, '', 'wait']] }, { n: 'Màn hình', segs: [[1200, 100, '', 'run'], [1300, 200, 'ph', 'block']] }] },
        { name: 'Đợi và bỏ câu cũ', note: 'Khách gõ tiếp thì lời gọi cho “ph” bị huỷ luôn. Câu trả lời của nó có về cũng không được hiện.', lanes: [{ n: 'Khách gõ', segs: [[0, 150, 'ph', 'other'], [500, 200, 'ở bò', 'other']] }, { n: 'Gọi “ph”', segs: [[150, 300, 'đợi', 'other'], [450, 50, '', 'wait']] }, { n: 'Gọi “phở bò”', segs: [[700, 300, 'đợi', 'other'], [1000, 200, '', 'wait']] }, { n: 'Màn hình', segs: [[1200, 300, 'phở bò', 'run']] }] }] }] },
    { t: 'Tìm chữ ở giữa tên món cần một loại index khác', s: 'Index cho chữ', g: 'c', src: ['do-pg', 'pg-trgm', 'pg-idx', 'es-sayt', 'chay'], new: { 'inverted index': 'Index đi từ mỗi từ tới danh sách những dòng có từ đó, giống bảng tra từ ở cuối một cuốn sách.', trigram: 'Cụm ba ký tự liền nhau, dùng để tìm một đoạn chữ nằm ở bất cứ đâu trong tên.' }, d: [`
Index ở chương 23 xếp tên món theo thứ tự chữ cái. Nó tìm “bánh tráng…” rất nhanh, vì những tên bắt đầu giống nhau thì nằm cạnh nhau. Nhưng khi khách gõ “mỡ hành”, chữ đó lại nằm ở giữa tên món, và thứ tự chữ cái không giúp được gì. Trên bảng 300.000 món, câu này đọc cả bảng và mất 14 ms, có index hay không cũng vậy.

**Inverted index** lật ngược cách ghi. Thay vì đi từ món tới chữ, nó đi từ **mỗi từ tới danh sách những món có từ đó**. Tìm hai từ thì lấy hai danh sách rồi giữ lại phần chung:`, swift({ title: 'Từ nào nằm trong món nào', run: `bò nằm ở: [0, 2]
bún nằm ở: [2, 3]
tìm “bún bò”: ["bún bò"]` })`
struct DishIndex {
    let menu: [String]
    private var places: [String: Set<Int>] = [:]   // từ → vị trí

    init(_ menu: [String]) {
        self.menu = menu
        for (place, dish) in menu.enumerated() {
            for word in dish.split(separator: " ") {
                places[String(word), default: []].insert(place)
            }
        }
    }
    func places(of word: String) -> [Int] {
        (places[word] ?? []).sorted()
    }
    func find(_ text: String) -> [String] {
        let lists = text.split(separator: " ").map {
            places[String($0)] ?? []
        }
        let first = lists.first ?? []
        let hits = lists.reduce(first) { $0.intersection($1) }
        return hits.sorted().map { menu[$0] }
    }
}

let index = DishIndex(["phở bò", "phở gà", "bún bò", "bún chả"])
print("bò nằm ở:", index.places(of: "bò"))
print("bún nằm ở:", index.places(of: "bún"))
print("tìm “bún bò”:", index.find("bún bò"))`, `
Cách này đòi khách gõ đủ cả từ. Muốn khớp ngay khi mới gõ “hàn”, người ta cắt chữ thành từng cụm ba ký tự, gọi là **trigram**, rồi cũng lật ngược y như vậy. PostgreSQL có sẵn loại index này, và câu 14 ms ở trên chỉ còn 0,25 ms. Gõ sai một chữ cái vẫn tìm ra được, vì phần lớn các cụm vẫn trùng nhau.

Đổi lại, index chiếm 14 MB cho một bảng 30 MB, và thêm một món là phải ghi vào nhiều danh sách. Khi cần xếp theo độ hợp, hiểu từ đồng nghĩa, hoặc tìm trong hàng trăm triệu dòng thì mới cần một kho tìm kiếm riêng như Elasticsearch. Bên trong nó cũng là inverted index.`],
      v: strips('Tìm “bún bò” trong bốn món', 'Menu bò bún Kết_quả', [
        ['Bốn món trong menu, mỗi món có một số.', ['0_phở_bò 1_phở_gà 2_bún_bò 3_bún_chả', '', '', '']],
        ['Không có index thì phải đọc từng tên món một. Menu có 300.000 món thì đọc cả 300.000.', ['[0_phở_bò 1_phở_gà 2_bún_bò 3_bún_chả]', '', '', ''], [['Phải đọc', '4 món', 1]]],
        ['Index lật ngược lại. Mỗi từ có danh sách số của những món chứa nó.', ['0_phở_bò 1_phở_gà 2_bún_bò 3_bún_chả', '+0 +2', '+2 +3', '']],
        ['Khách tìm “bún bò”. Lấy đúng hai danh sách, không đụng tới menu.', ['0_phở_bò 1_phở_gà 2_bún_bò 3_bún_chả', '[0 2]', '[2 3]', ''], [['Phải đọc', '2 danh sách', 1]]],
        ['Số có mặt trong cả hai danh sách là số 2. Mở đúng món đó ra.', ['0_phở_bò 1_phở_gà =2_bún_bò 3_bún_chả', '0 =2', '=2 3', '+2_bún_bò'], [['Phải đọc', '2 danh sách, 1 món', 1]]]]) },
    { t: 'Gõ “pho bo” vẫn phải tìm ra “phở bò”', s: 'Gõ không dấu', g: 'm', src: ['ap-folding', 'ap-nfc', 'pg-unaccent', 'do-pg', 'chay'], new: { 'NFC, NFD': 'Hai cách ghi cùng một chữ có dấu. NFC gộp chữ với dấu làm một, NFD để rời ra.' }, d: [`
Khách vội thì gõ “pho bo” cho nhanh. Trên bảng 300.000 món, tìm “pho” ở cột tên có dấu ra 0 món, còn tìm ở cột đã bỏ dấu thì ra 25.080. Với người dùng Việt Nam, thiếu phần này là ô tìm kiếm coi như hỏng.

Cách làm là cất **thêm một cột đã bỏ dấu và viết thường**, rồi tìm trên cột đó, còn màn hình vẫn hiện tên có dấu. Chữ khách gõ cũng phải đi qua đúng cách đổi ấy thì hai bên mới khớp:`, swift({ title: 'Lọc menu trong máy, có dấu hay không đều ra', run: `pho → ["Phở bò"]
dui ga → ["Đùi gà rán"]
BUN DAU → ["Bún đậu"]` })`
func plain(_ text: String) -> String {
    text.folding(options: [.diacriticInsensitive, .caseInsensitive],
                 locale: nil)
        .replacingOccurrences(of: "đ", with: "d")
}

let menu = ["Phở bò", "Đùi gà rán", "Bún đậu"]
for typed in ["pho", "dui ga", "BUN DAU"] {
    let found = menu.filter { plain($0).contains(plain(typed)) }
    print(typed, "→", found)
}`, `
Chữ “đ” là cái bẫy riêng của tiếng Việt. Swift coi nó là một chữ cái khác hẳn, không phải chữ “d” có dấu, nên «folding» để nguyên và bạn phải tự đổi. Hàm «unaccent» của PostgreSQL thì đổi sẵn. App lọc một kiểu mà server lọc một kiểu là khách sẽ gặp món có trong menu nhưng tìm không thấy.`, pg({ title: 'Cùng là chữ “phở”', run: 'f | 5 | 7' })`
SELECT 'phở' = normalize('phở', NFD) AS "bằng nhau",
       octet_length('phở') AS "gộp dấu",
       octet_length(normalize('phở', NFD)) AS "để rời dấu";`, `
! Hai chữ “phở” nhìn y hệt nhau vẫn có thể dài 5 byte hoặc 7 byte, tuỳ dấu được gộp vào chữ (**NFC**) hay để rời ra (**NFD**). Swift so sánh thấy bằng nhau, còn PostgreSQL thì không. App nên gọi «precomposedStringWithCanonicalMapping» để gộp dấu lại trước khi gửi chữ lên server.`],
      v: ['tabs', { title: 'Chữ khách gõ đi qua những đâu', tabs: [
        { name: 'Không đổi gì', s: { 'Khách gõ': 'pho bo', 'Đem đi tìm': 'pho bo', 'Tìm thấy': '0 món' }, n: 'Cột tên chỉ có “phở bò”. Máy so từng ký tự nên không thấy món nào khớp.' },
        { name: 'Bỏ dấu cả hai', s: { 'Khách gõ': 'pho bo', 'Đem đi tìm': 'pho bo', 'Tìm thấy': 'Phở bò' }, n: 'Tên món cũng đã được đổi thành “pho bo” ở cột thứ hai, nên hai bên khớp nhau.' },
        { name: 'Quên chữ đ', s: { 'Khách gõ': 'dui ga', 'Đem đi tìm': 'dui ga', 'Tìm thấy': '0 món' }, n: 'Tên món đổi thành “đui ga ran”, vì «folding» không đụng tới chữ “đ”. Khách gõ “d” nên không khớp.' },
        { name: 'Đã lo chữ đ', s: { 'Khách gõ': 'Đùi gà', 'Đem đi tìm': 'dui ga', 'Tìm thấy': 'Đùi gà rán' }, n: 'Gõ có dấu hay không đều đổi về “dui ga”. Màn hình vẫn hiện tên có dấu.' }] }] },
    { t: 'Có gợi ý ngay từ chữ đầu tiên', s: 'Gợi ý tính sẵn', g: 'm', src: ['es-compl', 'sre-overload', 'tinh'], new: { trie: 'Cây mà mỗi nhánh là một chữ cái. Đi theo những chữ khách gõ thì tới đúng danh sách gợi ý.' }, d: [`
Kết quả tìm kiếm chậm nửa giây thì còn đợi được, còn gợi ý phải hiện ngay trong lúc khách gõ, muộn hơn là vô ích. Mà câu hỏi lại thuộc loại khó nhất, vì một chữ “p” khớp với hàng chục nghìn món.

Vì vậy người ta không đợi khách gõ mới đi tìm, mà **tính sẵn từ trước**. Mỗi giờ một lần, lấy 100.000 cụm từ được tìm nhiều nhất. Với từng phần đầu như “p”, “ph”, “pho”, cất sẵn mười cụm hay gặp nhất. Khách gõ tới “pho” thì chỉ cần tra đúng một khoá.

Cất nhiều vậy nghe tốn, nhưng tính ra thì nhỏ. Mỗi cụm chừng 12 ký tự nên có nhiều nhất ${calc('100000 * 12 / 1e6', '1,2')} triệu phần đầu. Mỗi phần giữ mười cụm, tổng cộng là ${calc('1.2e6 * 10 * 12 / 1e6', '144')} MB, vừa trong bộ nhớ của một máy. Cấu trúc hay dùng để tra kiểu này là **trie**, một cây mà mỗi nhánh là một chữ cái. Elasticsearch có sẵn kiểu trường «completion» cho đúng việc này.

App cũng góp được một phần, vì có những gợi ý không cần hỏi ai:

- **Hiện ngay** những lần tìm gần đây và quán đã từng đặt, lọc ngay trong máy.
- **Nối thêm** gợi ý của server vào bên dưới khi nó về. Đừng chen lên trên, vì khách đang đưa tay bấm sẽ bấm nhầm dòng.

Khi server quá tải thì gợi ý là phần **nên bỏ đầu tiên**. Sách của Google về vận hành hệ thống cũng lấy đúng ví dụ này, vì thiếu gợi ý thì khách vẫn gõ hết chữ và tìm được.`],
      v: strips('Mỗi phần đầu có sẵn ba gợi ý', 'p ph pho pho_c', [
        ['Bảng này được tính từ trước, mỗi giờ một lần. Càng gõ thêm thì danh sách càng sát ý khách.', ['phở_bò pizza phở_gà', 'phở_bò phở_gà phở_cuốn', 'phở_bò phở_gà phở_cuốn', 'phở_cuốn phở_chay']],
        ['Khách gõ “p”. Tra một khoá là có ngay ba cụm được tìm nhiều nhất.', ['[phở_bò pizza phở_gà]', 'phở_bò phở_gà phở_cuốn', 'phở_bò phở_gà phở_cuốn', 'phở_cuốn phở_chay'], [['Khách đã gõ', 'p'], ['Số lần tra', '1', 1]]],
        ['Khách gõ tới “pho”. Vẫn chỉ tra một khoá, không phải lọc lại từ đầu.', ['phở_bò pizza phở_gà', 'phở_bò phở_gà phở_cuốn', '[phở_bò phở_gà phở_cuốn]', 'phở_cuốn phở_chay'], [['Khách đã gõ', 'pho'], ['Số lần tra', '1', 1]]],
        ['Khách gõ “pho c”. Những cụm ít người tìm hơn giờ mới có dịp hiện ra.', ['phở_bò pizza phở_gà', 'phở_bò phở_gà phở_cuốn', 'phở_bò phở_gà phở_cuốn', '[phở_cuốn phở_chay]'], [['Khách đã gõ', 'pho c'], ['Số lần tra', '1', 1]]]]) },
    { t: 'Món vừa thêm chưa tìm thấy ngay', s: 'Kho tìm là bản sao', g: 'm', src: ['az-cqrs', 'pg-text', 'sre-overload'], d: [`
Quán vừa thêm món bún riêu, mở app khách lên tìm thì không ra. Món đã nằm trong database rồi. Nhưng kho tìm kiếm là một bản sao dùng để đọc, vài giây sau mới được cập nhật. Đây lại là cái giá quen thuộc ở chương 28.

Đã biết trước như vậy thì nên sắp xếp cho khéo:

- **Màn hình của quán đọc món từ database**, đừng đọc từ kho tìm kiếm. Quán phải thấy ngay món mình vừa thêm, không thì họ thêm lần nữa.
- **Kho tìm kiếm phải dựng lại được từ đầu.** Đổi cách bỏ dấu hay cách xếp hạng là phải dựng lại cả kho. Hãy thử một lần để biết việc đó mất bao lâu.
- **Đặt đơn không được dính tới kho tìm kiếm.** Kho này chết thì khách vẫn phải mở được quán quen và đặt như thường.

Khi kho tìm kiếm không trả lời, app hiện danh mục, quán đã đặt và những lần tìm gần đây, kèm một dòng nói rằng tìm kiếm đang tạm ngưng. Như vậy app chỉ mất đi một tính năng chứ không mất cả màn hình.

@ “Không tìm thấy” và “chưa tìm được” là hai màn hình khác nhau. Server lỗi mà app ghi “Không có món nào” thì khách tin là quán không bán, và mở app khác. Hãy để riêng một màn hình cho lúc lỗi, có nút thử lại.

# Danh sách dưới chừng một nghìn dòng thì tải hết về máy rồi lọc ngay trong đó. Không cần đợi khách ngừng gõ, không sợ câu trả lời về ngược thứ tự, và mất mạng vẫn tìm được.`],
      v: sys('Từ lúc thêm món tới lúc khách tìm ra', 'shop api db / app find .', 'shop-api api-db api-find app-api', {
        'Vừa thêm món': [['Quán thêm món bún riêu. Database ghi xong thì báo thành công.', 'shop>api ask thêm bún riêu; api>db data bún riêu', { kv: [['Kho tìm kiếm', 'chưa biết món này', 1]] }], ['Khách tìm ngay lúc đó và không thấy gì.', 'app>api ask tìm bún riêu; api>find bad không có', { kv: [['Kho tìm kiếm', 'chưa biết món này', 1]] }], ['Vài giây sau thay đổi được chép sang. Giờ thì tìm ra.', 'db>api data món mới; api>find data bún riêu; api>app ans bún riêu', { kv: [['Kho tìm kiếm', 'chậm 3 giây']] }]],
        'Kho tìm kiếm hỏng': [['Kho tìm kiếm không trả lời.', 'app>api ask tìm phở; api>find bad hết giờ chờ', { cut: ['api-find'], kv: [['Tìm kiếm', 'tạm ngưng', 1], ['Đặt đơn', 'bình thường']] }], ['App hiện danh mục và quán đã đặt. Khách vẫn mở được quán quen.', 'app>api ask danh mục; api>db ask danh mục; api>app ans danh mục', { cut: ['api-find'], kv: [['Tìm kiếm', 'tạm ngưng', 1], ['Đặt đơn', 'bình thường']] }]] }) }
  ],
  quiz: [
    { q: 'Ô tìm kiếm đã đợi 300 ms sau phím cuối rồi mới gọi server. Vậy mà lúc mạng yếu, thỉnh thoảng khách vẫn thấy kết quả của chữ gõ trước đó. Còn thiếu gì?', a: ['Tăng thời gian đợi lên một giây cho chắc', 'Giữ kết quả của chữ trước trong cache lâu hơn', 'Bỏ câu trả lời về muộn khi chữ trong ô đã đổi'], c: 2, g: 0, at: 2, w: 'Debounce chỉ giảm số lần gọi, chứ không bảo đảm câu trả lời về đúng thứ tự. Khách dừng tay nửa giây rồi gõ tiếp là đã có hai lời gọi, và lời gọi đầu vẫn có thể về sau.' },
    { q: 'Bảng món đã có index ở cột tên. Tìm tên bắt đầu bằng “bánh” thì nhanh, tìm tên có chữ “hành” ở giữa lại đọc cả bảng. Vì sao?', a: ['Chữ “hành” có mặt trong quá nhiều món nên máy bỏ qua index', 'Index xếp theo chữ đầu, nên không biết chữ ở giữa nằm đâu', 'Index chưa kịp cập nhật những món được thêm gần đây'], c: 1, g: 1, at: 3, w: 'Giống như cuốn danh bạ xếp theo họ, tìm người tên lót “Thị” thì phải lật từng trang. Index theo từ hoặc theo cụm ba ký tự mới trả lời được loại câu này.' },
    { q: 'Mất mạng, app lọc menu trong máy thì “dui ga” ra món “Đùi gà rán”. Có mạng, app hỏi server thì không ra gì. Bạn xem gì trước?', a: ['Hai bên có bỏ dấu giống nhau không, nhất là chữ “đ”', 'Server có đang bị quá tải vào lúc đó hay không', 'Menu trong máy có mới hơn menu ở server không'], c: 0, g: 2, at: 4, w: 'Cách đổi chữ phải giống hệt nhau ở mọi nơi. Nên có một bảng ví dụ chung, chừng hai mươi chữ khó, để cả app lẫn server đều chạy thử.' },
    { q: 'Quản lý muốn ô tìm kiếm “hiện gợi ý ngay lập tức, kể cả khi mạng yếu”. App có 40.000 món, khách thường đặt lại quán quen. Bạn thiết kế thế nào?', g: 2, at: 5, own: 'Gợi ý có hai nguồn. Nguồn thứ nhất nằm trong máy, gồm 20 lần tìm gần đây, quán đã đặt và menu của những quán đó, lọc ngay mỗi khi khách gõ nên không cần mạng. Nguồn thứ hai là danh sách tính sẵn của server, gọi sau khi khách ngừng gõ 300 ms và nối vào bên dưới, không chen lên trên. Tôi giữ thêm trong máy gợi ý cho 30 chữ đầu hay gõ nhất, vì phần này giống nhau với mọi người. Mạng yếu thì khách vẫn thấy nguồn thứ nhất. Server báo bận thì app thôi hỏi gợi ý trong một phút, còn nút tìm vẫn dùng được.' },
    { q: 'Gợi ý cho chữ “p” giống hệt nhau với mọi khách và mỗi giờ mới đổi một lần. Đặt nó ở đâu thì server của bạn đỡ việc nhất?', old: 'cache-server', at: 4, a: ['Ở CDN, giữ trong vài phút', 'Ở database, có thêm index', 'Ở bộ nhớ của từng server'], c: 0, w: 'Câu trả lời giống nhau cho mọi người và chịu được cũ vài phút thì rất hợp với CDN. Phần lớn lời gọi cho một, hai chữ đầu sẽ không bao giờ tới server của bạn.' }
  ]
}
);

three('chia-du-lieu-5', 'Mili giây', 'Số của máy', 'Số đếm');
three('tim-kiem-4', 'Khách gõ', 'Đem đi tìm', 'Tìm thấy');

Object.assign(EX, {
'mot-may': [
  ex('Index cho màn hình của quán', [EASY, 0], `
Màn hình của quán hỏi ba đơn mới nhất của mình. Bảng đơn đã có một index, vậy mà «EXPLAIN» cho thấy database đọc 100 đơn, xếp lại rồi mới lấy ra ba. Bạn sửa index để database chỉ đọc đúng ba đơn.`,
    'Cột nào nằm trong «WHERE»? Cột nào nằm trong «ORDER BY»? Cột lọc bằng dấu «=» đứng trước, cột để xếp thứ tự đứng sau.', `
Index cũ xếp theo khách trước nên đơn của quán 7 nằm rải rác. Index mới gom hết đơn của một quán vào một đoạn, lại xếp sẵn từ mới tới cũ. Database chỉ việc nhảy tới đầu đoạn đó, lấy ba dòng rồi dừng, khỏi phải xếp lại.`, pg({ now: `Limit (actual rows=3 loops=1)
  ->  Sort (actual rows=3 loops=1)
        Sort Key: created DESC
        Sort Method: top-N heapsort  Memory: 25kB
        ->  Bitmap Heap Scan on orders (actual rows=100 loops=1)
              Recheck Cond: (shop = 7)
              Heap Blocks: exact=100
              ->  Bitmap Index Scan on orders_customer_shop_idx (actual rows=100 loops=1)
                    Index Cond: (shop = 7)` })`
CREATE TABLE orders (id int PRIMARY KEY, customer int,
                     shop int, created int);
INSERT INTO orders
  SELECT n, n % 1000, n % 500, n FROM generate_series(1, 50000) n;
CREATE INDEX ON orders (customer, shop);
ANALYZE orders;

EXPLAIN (ANALYZE, COSTS OFF, TIMING OFF, SUMMARY OFF)
SELECT * FROM orders WHERE shop = 7
ORDER BY created DESC LIMIT 3;`, pg({ run: `Limit (actual rows=3 loops=1)
  ->  Index Scan using orders_shop_created_idx on orders (actual rows=3 loops=1)
        Index Cond: (shop = 7)` })`
CREATE TABLE orders (id int PRIMARY KEY, customer int,
                     shop int, created int);
INSERT INTO orders
  SELECT n, n % 1000, n % 500, n FROM generate_series(1, 50000) n;
CREATE INDEX ON orders (shop, created DESC);
ANALYZE orders;

EXPLAIN (ANALYZE, COSTS OFF, TIMING OFF, SUMMARY OFF)
SELECT * FROM orders WHERE shop = 7
ORDER BY created DESC LIMIT 3;`),
  ex('Mã giảm giá bị khoá quá lâu', [MID, 1], `
Hai khách cùng dùng mã «TRUA». Server A trừ lượt rồi gọi cổng thanh toán, xong mới «COMMIT», nên khách của server B phải đứng đợi. Bạn sắp xếp lại để B không phải đợi, mà nếu server A chết giữa chừng thì vẫn biết đơn nào còn dang dở.`,
    'Ghi đơn với trạng thái «chờ trả tiền» ngay trong transaction đầu. Đợi cổng thanh toán xong thì sửa trạng thái bằng một lệnh riêng.', `
Giờ khoá chỉ bị giữ trong một thoáng. Đổi lại, có một khoảng thời gian đơn ở trạng thái «chờ trả tiền», nên bạn cần một việc chạy định kỳ để dọn. Đơn nào chờ quá mười phút thì hỏi lại cổng thanh toán, chưa trả tiền thì huỷ đơn và trả lại lượt. Chương 35 sẽ làm kỹ phần này.`, pg({ now: `A: BEGIN
A: UPDATE 1
B: đang đợi
A: INSERT 0 1
A: COMMIT
B: UPDATE 1` })`
CREATE TABLE vouchers (code text PRIMARY KEY, remaining int);
CREATE TABLE orders (id int PRIMARY KEY, state text);
INSERT INTO vouchers VALUES ('TRUA', 100);

-- máy A
BEGIN;
UPDATE vouchers SET remaining = remaining - 1 WHERE code = 'TRUA';

-- máy B
UPDATE vouchers SET remaining = remaining - 1 WHERE code = 'TRUA';

-- máy A
-- (hai giây sau, cổng thanh toán trả lời)
INSERT INTO orders VALUES (88, 'đã trả tiền');
COMMIT;`, pg({ run: `A: BEGIN
A: UPDATE 1
A: INSERT 0 1
A: COMMIT
B: UPDATE 1
A: UPDATE 1` })`
CREATE TABLE vouchers (code text PRIMARY KEY, remaining int);
CREATE TABLE orders (id int PRIMARY KEY, state text);
INSERT INTO vouchers VALUES ('TRUA', 100);

-- máy A
BEGIN;
UPDATE vouchers SET remaining = remaining - 1 WHERE code = 'TRUA';
INSERT INTO orders VALUES (88, 'chờ trả tiền');
COMMIT;

-- máy B
UPDATE vouchers SET remaining = remaining - 1 WHERE code = 'TRUA';

-- máy A
-- (hai giây sau, cổng thanh toán trả lời)
UPDATE orders SET state = 'đã trả tiền' WHERE id = 88;`),
  ex('Đo rồi mới quyết', [HARD, 2], `
Một app đọc truyện có 300.000 người dùng mỗi ngày, mỗi người mở khoảng 40 trang truyện. Danh sách truyện mất ba giây mới hiện. Nhóm đang bàn chuyển sang một loại database khác và chia dữ liệu ra tám máy. Bạn được hỏi ý kiến. Bạn tính nhẩm những con số nào, xin xem những gì, và đề nghị làm việc gì trước?`,
    'Đổi ra số request mỗi giây lúc đông nhất. So nó với sức của một máy ở bước 5. Rồi hỏi vì sao một câu lại mất tới ba giây.', `
Một cách làm:

- **Tính nhẩm.** 300.000 người nhân 40 trang là 12 triệu request mỗi ngày, trung bình ${calc('12e6 / 86400', '139')} mỗi giây, giờ cao điểm gấp năm thì khoảng 700. Một máy nhỏ trả lời được hàng chục nghìn câu mỗi giây, vậy số người dùng không phải là nguyên nhân.
- **Xin xem.** Câu SQL phía sau danh sách truyện và kết quả «EXPLAIN ANALYZE» của nó, số câu mà một lần mở màn hình tạo ra, CPU của database lúc đông nhất, và thời gian đợi khoá.
- **Đoán trước.** Ba giây thường là vì đọc hết bảng để xếp theo lượt xem, hoặc hỏi thêm từng truyện một (N+1).
- **Đề nghị.** Thêm index hoặc gom câu trong tuần này rồi đo lại. Nếu vẫn chưa đủ thì đổi máy lớn hơn, sau đó mới tính tới cache cho danh sách truyện, vì danh sách này ai xem cũng như nhau.
- **Nói với nhóm.** Chia ra tám máy không làm câu chậm thành nhanh, vì mỗi máy vẫn phải đọc hết phần của mình. Nó còn làm mọi việc sau này khó hơn.

Khi trình bày, hãy đưa con số trước rồi mới đưa đề nghị, để người nghe tự thấy chưa cần làm lớn.`)],
'them-server': [
  ex('Chọn máy ít việc hơn', [EASY, 0], `
Load balancer bốc ngẫu nhiên hai server rồi luôn giao việc cho server bốc được trước, dù máy đó đang bận hơn. Bạn sửa «choose» để nó chọn máy đang làm dở ít việc hơn, bằng nhau thì lấy máy đầu.`,
    'So «busy[first]» với «busy[second]».', `
Chỉ thêm một phép so sánh mà server 2, máy đang ôm chín việc, không bị giao thêm việc nào. Load balancer không cần biết máy đó chậm vì đâu. Hàng của nó dài ra là đủ để né.`, swift({ now: `bốc 0 và 2: giao cho server 0
bốc 2 và 1: giao cho server 2
bốc 2 và 3: giao cho server 2
bốc 0 và 1: giao cho server 0
đang làm dở: [5, 0, 11, 1]` })`
// busy là số việc mỗi server đang làm dở
func choose(_ first: Int, _ second: Int, busy: [Int]) -> Int {
    first
}

var busy = [3, 0, 9, 1]
for (a, b) in [(0, 2), (2, 1), (2, 3), (0, 1)] {
    let server = choose(a, b, busy: busy)
    busy[server] += 1
    print("bốc \(a) và \(b): giao cho server \(server)")
}
print("đang làm dở:", busy)`, swift({ run: `bốc 0 và 2: giao cho server 0
bốc 2 và 1: giao cho server 1
bốc 2 và 3: giao cho server 3
bốc 0 và 1: giao cho server 1
đang làm dở: [4, 2, 9, 2]` })`
// busy là số việc mỗi server đang làm dở
func choose(_ first: Int, _ second: Int, busy: [Int]) -> Int {
    busy[second] < busy[first] ? second : first
}

var busy = [3, 0, 9, 1]
for (a, b) in [(0, 2), (2, 1), (2, 3), (0, 1)] {
    let server = choose(a, b, busy: busy)
    busy[server] += 1
    print("bốc \(a) và \(b): giao cho server \(server)")
}
print("đang làm dở:", busy)`),
  ex('Giỏ hàng bị chia đôi', [MID, 1], `
Mỗi server giữ giỏ hàng trong bộ nhớ của mình. An thêm hai món, mỗi lần gọi vào một server khác nhau, nên server nào cũng chỉ thấy một món. Bạn sửa để server nào cũng thấy đủ giỏ của An.`,
    'Tạo một «Store» nằm ngoài server, rồi đưa cùng một «Store» đó cho cả hai server.', `
«Server» giờ không nhớ gì về khách nữa, nên thêm hay bớt server cũng không ảnh hưởng tới ai. Trong hệ thống thật, «Store» là database, hoặc kho dữ liệu nằm trong máy khách nếu giỏ hàng chưa cần đồng bộ sang máy khác.`, swift({ now: `server 1 thấy: ["Phở bò"]
server 2 thấy: ["Trà đá"]` })`
final class Server {
    private var carts: [String: [String]] = [:]
    func add(_ dish: String, for user: String) {
        carts[user, default: []].append(dish)
    }
    func cart(of user: String) -> [String] {
        carts[user] ?? []
    }
}

let servers = [Server(), Server()]
servers[0].add("Phở bò", for: "an")
servers[1].add("Trà đá", for: "an")
for (i, server) in servers.enumerated() {
    print("server \(i + 1) thấy:", server.cart(of: "an"))
}`, swift({ run: `server 1 thấy: ["Phở bò", "Trà đá"]
server 2 thấy: ["Phở bò", "Trà đá"]` })`
final class Store {
    var carts: [String: [String]] = [:]
}

final class Server {
    private let store: Store
    init(store: Store) { self.store = store }
    func add(_ dish: String, for user: String) {
        store.carts[user, default: []].append(dish)
    }
    func cart(of user: String) -> [String] {
        store.carts[user] ?? []
    }
}

let store = Store()
let servers = [Server(store: store), Server(store: store)]
servers[0].add("Phở bò", for: "an")
servers[1].add("Trà đá", for: "an")
for (i, server) in servers.enumerated() {
    print("server \(i + 1) thấy:", server.cart(of: "an"))
}`),
  ex('Đưa bản mới lên lúc 11 giờ trưa', [HARD, 2], `
App giao đồ ăn có mười server. Backend cần đưa một bản sửa lỗi gấp lên lúc 11 giờ trưa. Bản mới thêm một trường vào phản hồi của đơn hàng. Bạn viết ra từng bước sẽ làm, chỗ nào thì dừng lại nhìn, nhìn vào số nào, và khi nào thì quay về bản cũ.`,
    'Nghĩ tới ba câu hỏi. Một máy vắng mặt thì chín máy kia có gánh nổi không? Bản cũ và bản mới chạy cùng lúc có hiểu nhau không? Và nếu bản mới có lỗi thì bao nhiêu khách đã gặp?', `
Một cách làm:

- **Trước khi làm.** Mười máy đang bận bao nhiêu phần trăm? Nếu đang 60% thì mất một máy, mỗi máy còn lại lên ${calc('60 * 10 / 9', '67')}%, vẫn ổn. Nếu đang 85% thì thêm máy trước đã.
- **Kiểm tra hai bản có sống chung được không.** Chỉ thêm trường nên app cũ bỏ qua được, và server bản cũ cũng không cần trường đó.
- **Máy đầu tiên.** Rút ra, đợi làm nốt việc dở, bật bản mới, đợi nó báo sẵn sàng rồi cho nhận việc. Lúc này khoảng 10% khách dùng bản mới.
- **Dừng năm phút.** So riêng máy này với chín máy kia ở ba con số, gồm tỉ lệ lỗi, p95 và số đơn đặt thành công.
- **Đi tiếp từng máy một**, cứ vài máy lại nhìn lại một lần.
- **Quay về bản cũ** khi tỉ lệ lỗi của máy mới cao hơn hẳn. Lúc này không cố tìm nguyên nhân ngay trên máy đang phục vụ khách.

Phần nhiều người quên là chuyện quay về. Nếu bản mới đã ghi ra dữ liệu mà bản cũ không đọc được thì hết đường lui, nên phải nghĩ tới nó trước khi bắt đầu.`)],
'ban-sao': [
  ex('Năm giây đọc ở máy chính', [EASY, 0], `
Khách vừa ghi xong mà đọc lại vẫn vào bản sao, nên không thấy đơn của mình. Bạn sửa «source» để trong 5 giây sau khi ghi, chính khách đó được đọc ở máy chính. Những khách khác vẫn đọc ở bản sao.`,
    '«wrote» đã nhớ giây cuối cùng mỗi khách ghi. So nó với giây hiện tại.', `
Chỉ người vừa ghi mới phải nhờ tới máy chính, nên máy chính nặng thêm không đáng kể. Mỗi giây có 83 người đặt đơn thì nhiều nhất cũng chỉ có ${calc('83 * 5', '415')} người đang trong năm giây đó.`, swift({ now: `An, giây 1: bản sao
Bình, giây 1: bản sao
An, giây 7: bản sao` })`
struct Router {
    private var lastWrite: [String: Int] = [:]
    mutating func wrote(_ customer: String, at second: Int) {
        lastWrite[customer] = second
    }
    func source(for customer: String, at second: Int) -> String {
        "bản sao"
    }
}

var router = Router()
router.wrote("An", at: 0)
print("An, giây 1:", router.source(for: "An", at: 1))
print("Bình, giây 1:", router.source(for: "Bình", at: 1))
print("An, giây 7:", router.source(for: "An", at: 7))`, swift({ run: `An, giây 1: máy chính
Bình, giây 1: bản sao
An, giây 7: bản sao` })`
struct Router {
    private var lastWrite: [String: Int] = [:]
    mutating func wrote(_ customer: String, at second: Int) {
        lastWrite[customer] = second
    }
    func source(for customer: String, at second: Int) -> String {
        guard let last = lastWrite[customer], second - last < 5 else {
            return "bản sao"
        }
        return "máy chính"
    }
}

var router = Router()
router.wrote("An", at: 0)
print("An, giây 1:", router.source(for: "An", at: 1))
print("Bình, giây 1:", router.source(for: "Bình", at: 1))
print("An, giây 7:", router.source(for: "An", at: 7))`),
  ex('Bỏ câu trả lời cũ hơn', [MID, 0], `
Mỗi câu trả lời của server ghi kèm vị trí trong nhật ký mà nó đọc được. App vừa đặt đơn 88 (vị trí 12), rồi nhận một danh sách đọc từ bản sao mới tới vị trí 11, thế là đơn 88 biến mất. Bạn sửa «receive» để app bỏ qua câu trả lời cũ hơn những gì nó đang biết.`,
    'Giữ lại vị trí lớn nhất từng thấy. Câu trả lời nào nhỏ hơn vị trí đó thì không dùng.', `
App không cần biết có bao nhiêu bản sao hay máy nào đang chậm. Chỉ cần mỗi câu trả lời nói được nó mới tới đâu. Nếu API của bạn chưa có con số này, hãy xin backend thêm vào. Dùng giờ của server cũng được, miễn đừng dùng giờ của điện thoại.`, swift({ now: `đặt xong: ["đơn 87", "đơn 88"]
kéo tải lại: ["đơn 87"]
kéo lần nữa: ["đơn 87", "đơn 88", "đơn 89"]` })`
struct OrderList {
    private(set) var orders: [String] = []
    private var position = 0
    mutating func receive(_ list: [String], at newPosition: Int) {
        orders = list
        position = newPosition
    }
}

var list = OrderList()
list.receive(["đơn 87", "đơn 88"], at: 12)
print("đặt xong:", list.orders)
list.receive(["đơn 87"], at: 11)
print("kéo tải lại:", list.orders)
list.receive(["đơn 87", "đơn 88", "đơn 89"], at: 14)
print("kéo lần nữa:", list.orders)`, swift({ run: `đặt xong: ["đơn 87", "đơn 88"]
kéo tải lại: ["đơn 87", "đơn 88"]
kéo lần nữa: ["đơn 87", "đơn 88", "đơn 89"]` })`
struct OrderList {
    private(set) var orders: [String] = []
    private var position = 0
    mutating func receive(_ list: [String], at newPosition: Int) {
        guard newPosition >= position else { return }
        orders = list
        position = newPosition
    }
}

var list = OrderList()
list.receive(["đơn 87", "đơn 88"], at: 12)
print("đặt xong:", list.orders)
list.receive(["đơn 87"], at: 11)
print("kéo tải lại:", list.orders)
list.receive(["đơn 87", "đơn 88", "đơn 89"], at: 14)
print("kéo lần nữa:", list.orders)`),
  ex('Thêm hai bản sao có đủ không?', [HARD, 1], `
Database của một app bán vé xem phim bận 80% lúc cao điểm, trong đó 60 phần là đọc và 20 phần là ghi. Nhóm muốn thêm hai bản sao và chia đều việc đọc cho cả ba máy. Sau khi thêm, mỗi máy bận bao nhiêu phần trăm? Màn hình nào vẫn nên đọc ở máy chính? Và nếu dịp Tết khách tăng gấp bốn thì ba máy này có qua nổi không?`,
    'Việc đọc chia được cho ba, còn việc ghi thì máy nào cũng phải làm đủ.', `
Một cách làm:

- **Sau khi thêm.** Mỗi máy ghi đủ 20 phần và đọc một phần ba, tức là ${calc('20 + 60 / 3', '40')}%. Từ 80 xuống 40, rất đáng.
- **Vẫn đọc ở máy chính.** Sơ đồ ghế ngay lúc khách bấm giữ chỗ, và vé vừa mua. Danh sách phim, giờ chiếu, bình luận thì đọc ở bản sao, chậm nửa giây không ai biết.
- **Khách gấp bốn.** Riêng việc ghi đã là ${calc('20 * 4', '80')}% trên mọi máy, cộng phần đọc ${calc('60 * 4 / 3', '80')}% nữa thành 160%. Không qua nổi.
- **Thêm bản sao nữa có được không?** Không. Dù có mười máy thì máy nào cũng đã mất 80% cho việc ghi. Phải bớt đọc bằng cache cho danh sách phim, đổi sang máy lớn hơn, rồi tính tới chuyện chia dữ liệu theo rạp hoặc theo suất chiếu.
- **Khi máy chính hỏng.** Ba máy còn hai, mỗi máy bận ${calc('20 + 60 / 2', '50')}%. Vẫn ổn, nên đây là lý do tốt để có hai bản sao thay vì một.

Điều quan trọng nhất trong câu trả lời là tách riêng đọc với ghi. Chỉ nói “thêm máy cho nhẹ” thì chưa đủ.`)],
'cache-server': [
  ex('Dữ liệu hết hạn vẫn được dùng', [EASY, 1], `
Cache này không hề nhìn tới thời hạn, nên giá phở được giữ mãi. Bạn sửa «price» để bản đã quá hạn thì phải đọc lại từ database.`,
    'Mỗi mục có «until», là giây mà từ đó trở đi không được dùng nữa.', `
Đây là chốt cuối cùng của mọi loại cache. Dù lệnh xoá có thất lạc, giá sai cũng tự mất sau 60 giây. Hãy chọn TTL bằng câu hỏi “sai trong bao lâu thì còn chấp nhận được”, đừng chọn theo số cho tròn.`, swift({ now: `giây 0: 45
giây 30: 45
giây 61: 45` })`
struct PriceCache {
    private var saved: (price: Int, until: Int)?
    mutating func price(now: Int, database: Int) -> Int {
        if let saved { return saved.price }
        saved = (database, now + 60)
        return database
    }
}

var cache = PriceCache()
print("giây 0:", cache.price(now: 0, database: 45))
// quán tăng giá ở giây thứ 10
print("giây 30:", cache.price(now: 30, database: 50))
print("giây 61:", cache.price(now: 61, database: 50))`, swift({ run: `giây 0: 45
giây 30: 45
giây 61: 50` })`
struct PriceCache {
    private var saved: (price: Int, until: Int)?
    mutating func price(now: Int, database: Int) -> Int {
        if let saved, now < saved.until { return saved.price }
        saved = (database, now + 60)
        return database
    }
}

var cache = PriceCache()
print("giây 0:", cache.price(now: 0, database: 45))
// quán tăng giá ở giây thứ 10
print("giây 30:", cache.price(now: 30, database: 50))
print("giây 61:", cache.price(now: 61, database: 50))`),
  ex('Trăm người cùng hỏi một menu', [MID, 0], `
Menu của quán 7 vừa hết hạn đúng lúc một trăm khách cùng mở. Cache trống nên cả trăm lời gọi đều chạy xuống database. Bạn sửa «menu» để database chỉ bị hỏi một lần, còn mọi người đợi chung câu trả lời đó.`,
    'Cất lại chính «Task» đang chạy, theo mã quán. Người tới sau thấy có «Task» rồi thì đợi nó.', `
Cache cất kết quả, còn «running» cất **việc đang làm dở**. Thiếu phần thứ hai thì cache càng quan trọng càng dễ làm sập database lúc hết hạn. Trong hệ thống nhiều server, mỗi server gộp riêng cũng đã đủ tốt, vì mười hai server thì nhiều nhất là mười hai câu hỏi.`, swift({ now: 'database bị hỏi 100 lần' })`
actor MenuCache {
    private var saved: [Int: String] = [:]
    private(set) var asked = 0

    private func readDatabase(_ shop: Int) async -> String {
        asked += 1
        try? await Task.sleep(for: .milliseconds(50))
        return "menu quán \(shop)"
    }

    func menu(of shop: Int) async -> String {
        if let hit = saved[shop] { return hit }
        let menu = await readDatabase(shop)
        saved[shop] = menu
        return menu
    }
}

let cache = MenuCache()
await withTaskGroup(of: Void.self) { group in
    for _ in 1...100 {
        group.addTask { _ = await cache.menu(of: 7) }
    }
}
print("database bị hỏi \(await cache.asked) lần")`, swift({ run: 'database bị hỏi 1 lần' })`
actor MenuCache {
    private var saved: [Int: String] = [:]
    private var running: [Int: Task<String, Never>] = [:]
    private(set) var asked = 0

    private func readDatabase(_ shop: Int) async -> String {
        asked += 1
        try? await Task.sleep(for: .milliseconds(50))
        return "menu quán \(shop)"
    }

    func menu(of shop: Int) async -> String {
        if let hit = saved[shop] { return hit }
        if let task = running[shop] { return await task.value }
        let task = Task { await readDatabase(shop) }
        running[shop] = task
        let menu = await task.value
        saved[shop] = menu
        running[shop] = nil
        return menu
    }
}

let cache = MenuCache()
await withTaskGroup(of: Void.self) { group in
    for _ in 1...100 {
        group.addTask { _ = await cache.menu(of: 7) }
    }
}
print("database bị hỏi \(await cache.asked) lần")`),
  ex('Trang giảm giá lúc 12 giờ trưa', [HARD, 2], `
Đúng 12 giờ trưa, 1 triệu khách cùng mở một trang gồm 50 món giảm giá. Trang có ảnh món, giá, đồng hồ đếm ngược và số suất còn lại. Bạn quyết định phần nào giữ ở đâu và bao lâu, tính xem database phải gánh bao nhiêu, rồi nói chuyện gì xảy ra nếu cache hỏng lúc 12 giờ 1 phút.`,
    'Phần nào giống nhau với cả triệu người? Phần nào sai một chút thì không sao, phần nào sai là mất tiền?', `
Một cách làm:

- **Ảnh.** Để ở CDN, giữ cả năm. App tải sẵn từ trước 12 giờ, rải ra trong nửa giờ để không dồn vào một lúc.
- **Tên, giá, giờ bắt đầu.** Giống nhau với mọi người, nên là một phản hồi «public» giữ ở CDN 10 giây. Một triệu khách trong một phút là ${calc('1e6 / 60', '16.700')} lời gọi mỗi giây, mà server chỉ thấy vài lời gọi từ CDN.
- **Đồng hồ đếm ngược.** App tự đếm, theo giờ của server gửi kèm. Đừng dùng giờ của điện thoại (chương 17).
- **Số suất còn lại.** Hiện con số cũ vài giây, ghi là “sắp hết”. Còn lúc bấm mua thì phải trừ ở database, và không bao giờ quyết định dựa vào cache.
- **Cache hỏng lúc 12 giờ 1 phút.** CDN vẫn giữ bản cũ nên trang vẫn mở được. Server gộp các lời gọi trùng, nên database cũng chỉ nhận vài câu mỗi giây. Phần nặng thật sự là số người bấm mua, chương 48 sẽ làm kỹ.

Điểm hay ở đề này là gần như cả trang có thể để ở CDN. Phần phải chính xác chỉ có một con số, và nó chỉ cần chính xác vào lúc bấm mua.`)],
'chia-du-lieu': [
  ex('Đếm lượt xem của quán nổi tiếng', [EASY, 2], `
Quán nổi tiếng có 10.000 lượt xem trong một phút, lượt nào cũng ghi vào cùng một dòng. Bạn sửa để mỗi lượt được cộng vào một trong 10 dòng, chọn ngẫu nhiên, mà tổng vẫn đúng.`,
    'Giữ một mảng 10 số. Lúc ghi thì chọn đại một ô, lúc đọc thì cộng cả 10 ô.', `
Dòng bận nhất giờ chỉ nhận khoảng một phần mười số lần ghi. Đổi lại, muốn biết tổng thì phải đọc 10 dòng, nên cách này hợp với số ghi nhiều mà đọc ít. Đọc cũng nhiều thì cất tổng vào cache vài giây.`, swift({ now: `tổng: 10000 lượt xem
dòng bận nhất: 10000 lần ghi` })`
struct ViewCounter {
    private(set) var pieces = [0]
    mutating func add(using dice: inout Dice) {
        pieces[0] += 1
    }
    var total: Int { pieces.reduce(0, +) }
}

var dice = Dice(state: 3), counter = ViewCounter()
for _ in 1...10_000 { counter.add(using: &dice) }
print("tổng: \(counter.total) lượt xem")
print("dòng bận nhất: \(counter.pieces.max()!) lần ghi")`, swift({ run: `tổng: 10000 lượt xem
dòng bận nhất: 1050 lần ghi` })`
struct ViewCounter {
    private(set) var pieces = Array(repeating: 0, count: 10)
    mutating func add(using dice: inout Dice) {
        pieces[Int.random(in: 0..<10, using: &dice)] += 1
    }
    var total: Int { pieces.reduce(0, +) }
}

var dice = Dice(state: 3), counter = ViewCounter()
for _ in 1...10_000 { counter.add(using: &dice) }
print("tổng: \(counter.total) lượt xem")
print("dòng bận nhất: \(counter.pieces.max()!) lần ghi")`),
  ex('Cắt sẵn 1.024 phần', [MID, 1], `
Dữ liệu được cắt sẵn thành 1.024 phần, «owner» ghi phần nào thuộc máy nào. Lúc thêm máy, code này xếp lại từ đầu nên gần như phần nào cũng đổi chủ. Bạn sửa «add» để máy mới chỉ lấy một ít phần từ các máy cũ.`,
    'Có năm máy thì máy mới cần khoảng một phần năm số phần. Cứ năm phần thì lấy một.', `
Khoá của khách thì không đổi, chỉ có quyển sổ ghi chủ của từng phần là đổi. Nhờ vậy bạn dời từng phần một, lúc nào cũng dừng lại được, và có thể chuyển riêng một phần nóng sang máy mạnh hơn. Nên cắt nhiều phần ngay từ đầu, vì đổi con số 1.024 về sau thì lại phải dời hết.`, swift({ now: 'phải dời 79% số khách' })`
struct Shards {
    // owner[phần] là máy đang giữ phần đó
    private var owner: [Int]
    init(machines: Int) {
        owner = (0..<1024).map { $0 % machines }
    }
    func machine(for key: String) -> Int {
        owner[Int(scramble(key) % 1024)]
    }
    mutating func add(machine new: Int) {
        for part in 0..<1024 {
            owner[part] = part % (new + 1)
        }
    }
}

let before = Shards(machines: 4)
var after = before
after.add(machine: 4)                // máy thứ năm

let customers = (1...10_000).map { "khách \($0)" }
let moved = customers.count {
    before.machine(for: $0) != after.machine(for: $0)
}
print("phải dời \(moved * 100 / 10_000)% số khách")`, swift({ run: 'phải dời 19% số khách' })`
struct Shards {
    // owner[phần] là máy đang giữ phần đó
    private var owner: [Int]
    init(machines: Int) {
        owner = (0..<1024).map { $0 % machines }
    }
    func machine(for key: String) -> Int {
        owner[Int(scramble(key) % 1024)]
    }
    mutating func add(machine new: Int) {
        for part in stride(from: 0, to: 1024, by: new + 1) {
            owner[part] = new
        }
    }
}

let before = Shards(machines: 4)
var after = before
after.add(machine: 4)                // máy thứ năm

let customers = (1...10_000).map { "khách \($0)" }
let moved = customers.count {
    before.machine(for: $0) != after.machine(for: $0)
}
print("phải dời \(moved * 100 / 10_000)% số khách")`),
  ex('Chia dữ liệu cho app gọi xe', [HARD, 0], `
Một app gọi xe có 40 triệu chuyến mỗi tháng ở 30 thành phố, riêng một thành phố chiếm 40% số chuyến. Màn hình hay dùng là “chuyến của tôi” cho khách, “chuyến hôm nay” cho tài xế, và bản đồ các chuyến đang chạy trong một thành phố cho người điều phối. Bạn chọn cột nào để chia, chỉ ra câu nào phải hỏi mọi máy, và xử lý thành phố lớn kia thế nào?`,
    'Thử lần lượt ba cột là khách, tài xế, thành phố. Với mỗi cột, ghi xem ba màn hình kia phải hỏi mấy máy.', `
Một cách làm:

- **Trước hết, có cần chia không?** 40 triệu chuyến mỗi tháng là ${calc('40e6 / 30 / 86400', '15')} chuyến mỗi giây, một máy vẫn ghi dư sức. Nếu người phỏng vấn muốn đi tiếp thì mới chia. Nói ra được điều này đã là một điểm cộng.
- **Theo thành phố.** Bản đồ điều phối hỏi một máy. “Chuyến của tôi” cũng gần như một máy, vì ít ai đi xe ở hai thành phố trong một ngày. Nhưng một máy phải gánh 40%.
- **Theo khách.** “Chuyến của tôi” nhanh và chia rất đều. Bản đồ điều phối phải hỏi mọi máy.
- **Tôi chọn** chia chuyến đã xong theo khách, vì phần này lớn và ở lại mãi. Chuyến đang chạy thì để riêng theo thành phố, vì ít hơn nhiều, thay đổi liên tục và xong là chuyển đi.
- **Thành phố lớn.** Cắt nó thành các quận, mỗi quận một phần. Bản đồ của cả thành phố phải hỏi vài phần, nhưng người điều phối thường chỉ nhìn một khu.
- **Màn hình tài xế.** Chép một bản gọn của chuyến sang bảng chia theo tài xế, chậm một hai giây cũng không sao.

Ý chính là không bắt mọi câu dùng chung một cách chia. Chuyến đang chạy và chuyến đã xong có cách đọc khác hẳn nhau, nên chúng được để ở hai nơi.`)],
'chon-kho': [
  ex('Hoá đơn cũ đổi giá', [EASY, 2], `
Hoá đơn của đơn 88 lấy giá từ bảng món, nên hôm quán tăng giá thì hoá đơn cũ cũng tăng theo. Bạn sửa để hoá đơn giữ đúng số tiền khách đã trả.`,
    'Thêm một cột «price» vào «order_items» và ghi giá vào đó ngay lúc đặt.', `
Cùng là số tiền nhưng hai cột có ý nghĩa khác nhau. Giá trong «dishes» là giá bán bây giờ, còn giá trong «order_items» là giá đã thoả thuận. Khi hai dữ liệu trông giống nhau mà nghĩa khác nhau thì chép ra là đúng, không phải là thừa.`, pg({ now: 'đơn 88 | 100' })`
CREATE TABLE dishes (id int PRIMARY KEY, name text, price int);
CREATE TABLE order_items (order_id int, dish_id int, quantity int);
INSERT INTO dishes VALUES (1, 'Phở tái', 45);
INSERT INTO order_items VALUES (88, 1, 2);

UPDATE dishes SET price = 50 WHERE id = 1;  -- hôm sau tăng giá

SELECT 'đơn 88', sum(d.price * i.quantity)
FROM order_items i JOIN dishes d ON d.id = i.dish_id
WHERE i.order_id = 88;`, pg({ run: 'đơn 88 | 90' })`
CREATE TABLE dishes (id int PRIMARY KEY, name text, price int);
CREATE TABLE order_items (order_id int, dish_id int, quantity int,
                          price int);
INSERT INTO dishes VALUES (1, 'Phở tái', 45);
INSERT INTO order_items
  SELECT 88, id, 2, price FROM dishes WHERE id = 1;

UPDATE dishes SET price = 50 WHERE id = 1;  -- hôm sau tăng giá

SELECT 'đơn 88', sum(price * quantity)
FROM order_items WHERE order_id = 88;`),
  ex('Đọc từ tệp mới tới tệp cũ', [MID, 1], `
Đây là một kho kiểu LSM thu nhỏ. Mỗi lần bộ nhớ có đủ hai dòng thì xả ra một tệp. Đơn 88 đã chuyển sang “đang giao”, vậy mà đọc ra vẫn là “đang nấu”. Bạn sửa «read» cho đúng.`,
    'Cùng một khoá có thể nằm ở nhiều tệp. Bản nào mới nhất thì tệp đó được xả ra sau cùng.', `
Kho thật cũng tìm đúng theo thứ tự này. Để khỏi phải mở từng tệp, mỗi tệp có thêm một bảng tóm tắt nhỏ cho biết khoá nào chắc chắn không nằm trong đó. Còn việc gộp tệp thì chạy ở phía sau để số tệp không tăng mãi.`, swift({ now: `đơn 88: đang nấu
đơn 89: đang nấu` })`
struct LogStore {
    private var memory: [String: String] = [:]
    private var files: [[String: String]] = []   // cũ trước, mới sau

    mutating func write(_ key: String, _ value: String) {
        memory[key] = value
        if memory.count == 2 {                   // đầy thì xả ra tệp
            files.append(memory)
            memory = [:]
        }
    }
    func read(_ key: String) -> String? {
        if let value = memory[key] { return value }
        for file in files {
            if let value = file[key] { return value }
        }
        return nil
    }
}

var store = LogStore()
store.write("đơn 88", "đang nấu")
store.write("đơn 89", "đang nấu")
store.write("đơn 88", "đang giao")
store.write("đơn 90", "đang nấu")
print("đơn 88:", store.read("đơn 88") ?? "không có")
print("đơn 89:", store.read("đơn 89") ?? "không có")`, swift({ run: `đơn 88: đang giao
đơn 89: đang nấu` })`
struct LogStore {
    private var memory: [String: String] = [:]
    private var files: [[String: String]] = []   // cũ trước, mới sau

    mutating func write(_ key: String, _ value: String) {
        memory[key] = value
        if memory.count == 2 {                   // đầy thì xả ra tệp
            files.append(memory)
            memory = [:]
        }
    }
    func read(_ key: String) -> String? {
        if let value = memory[key] { return value }
        for file in files.reversed() {
            if let value = file[key] { return value }
        }
        return nil
    }
}

var store = LogStore()
store.write("đơn 88", "đang nấu")
store.write("đơn 89", "đang nấu")
store.write("đơn 88", "đang giao")
store.write("đơn 90", "đang nấu")
print("đơn 88:", store.read("đơn 88") ?? "không có")
print("đơn 89:", store.read("đơn 89") ?? "không có")`),
  ex('Chọn kho cho app học tiếng Anh', [HARD, 0], `
App học tiếng Anh có bài học kèm âm thanh, tiến độ của từng người, chuỗi ngày học liên tục, bảng xếp hạng tuần của nhóm 30 người, và một trang thống kê cho nhóm nội dung xem từ nào hay bị sai. Có 2 triệu người học mỗi ngày, mỗi người trả lời khoảng 50 câu. Bạn chọn kho cho từng loại dữ liệu và nói rõ vì sao.`,
    'Viết ra câu hỏi của từng màn hình trước. Màn hình nào tra theo một khoá, màn hình nào phải quét nhiều dòng?', `
Một cách làm:

- **Tính trước.** 2 triệu người nhân 50 câu là 100 triệu câu trả lời mỗi ngày, trung bình ${calc('100e6 / 86400', '1.160')} lần ghi mỗi giây. App gom cả bài rồi mới gửi thì còn chừng một phần mười.
- **Bài học, âm thanh.** Nội dung giống nhau với mọi người và ít đổi. Âm thanh ở kho tệp, đi qua CDN, còn danh sách bài thì cache lâu.
- **Tiến độ, chuỗi ngày, điểm.** Database quan hệ, tra theo mã người học. Chuỗi ngày học mất là người dùng rất buồn, nên phải có sao lưu.
- **Bảng xếp hạng 30 người.** Đọc 30 dòng rồi xếp là xong. Không cần kho riêng, và khoan nghĩ tới bảng xếp hạng cho cả 2 triệu người.
- **Từng câu trả lời.** Ghi nhiều, ít đọc lại, nên ghi nối đuôi vào một kho rẻ rồi đưa sang kho báo cáo mỗi giờ. Trang thống kê đọc ở kho báo cáo, chậm một giờ cũng không sao.
- **Trong máy.** Bài hôm nay và tiến độ phải có sẵn khi mất mạng, vì nhiều người học trên tàu.

Người phỏng vấn sẽ hỏi tiếp là vì sao không để hết vào một nơi. Câu trả lời tốt là lúc đầu để hết trong PostgreSQL vẫn được, và phần tách ra đầu tiên sẽ là các câu trả lời, vì nó chiếm gần hết số lần ghi.`)],
'o-gan': [
  ex('Quán bên kia đường biến mất', [EASY, 1], `
Để cho dễ, ta xét một con phố thẳng chia thành từng đoạn 2 km. Khách đứng ở km 9,9 và quán Cơm Tấm chỉ cách 200 m, vậy mà app báo quán gần nhất cách 1,5 km. Bạn sửa «around» cho đúng.`,
    'Khách đang ở đoạn số 4, còn quán Cơm Tấm ở km 10,1 nằm trong đoạn số 5.', `
Trên một con phố thì xem ba đoạn, trên bản đồ thì xem chín ô. Cách này chỉ đúng khi mỗi ô rộng ít nhất bằng bán kính cần tìm. Muốn tìm trong 5 km với ô 2 km thì phải xem ba vòng ô chứ không phải một.`, swift({ now: 'gần nhất: Phở Hà, cách 1.5 km' })`
struct Shop { let name: String; let x: Double }   // km trên phố

struct Street {
    let size = 2.0
    private let parts: [Int: [Shop]]
    init(_ shops: [Shop]) {
        parts = Dictionary(grouping: shops) { Int($0.x / 2) }
    }
    func around(_ me: Double) -> [Shop] {
        parts[Int(me / size)] ?? []
    }
}

let street = Street([Shop(name: "Phở Hà", x: 8.4),
                     Shop(name: "Cơm Tấm", x: 10.1),
                     Shop(name: "Bún Bò", x: 13.0)])
let me = 9.9
let best = street.around(me).min { abs($0.x - me) < abs($1.x - me) }!
let far = String(format: "%.1f", abs(best.x - me))
print("gần nhất: \(best.name), cách \(far) km")`, swift({ run: 'gần nhất: Cơm Tấm, cách 0.2 km' })`
struct Shop { let name: String; let x: Double }   // km trên phố

struct Street {
    let size = 2.0
    private let parts: [Int: [Shop]]
    init(_ shops: [Shop]) {
        parts = Dictionary(grouping: shops) { Int($0.x / 2) }
    }
    func around(_ me: Double) -> [Shop] {
        let mine = Int(me / size)
        return (mine - 1...mine + 1).flatMap { parts[$0] ?? [] }
    }
}

let street = Street([Shop(name: "Phở Hà", x: 8.4),
                     Shop(name: "Cơm Tấm", x: 10.1),
                     Shop(name: "Bún Bò", x: 13.0)])
let me = 9.9
let best = street.around(me).min { abs($0.x - me) < abs($1.x - me) }!
let far = String(format: "%.1f", abs(best.x - me))
print("gần nhất: \(best.name), cách \(far) km")`),
  ex('Giao đơn cho người đã tắt máy', [MID, 2], `
Shipper 12 gửi vị trí lần cuối ở giây thứ 100 rồi hết pin. Tới giây thứ 400 có đơn mới, và đơn đó vẫn được giao cho người này. Bạn sửa để bỏ qua ai đã im quá 30 giây.`,
    'Mỗi vị trí đã có sẵn «seen», là giây nhận được tin cuối.', `
Lọc lúc đọc thì luôn đúng, kể cả khi việc dọn dẹp chạy chậm. Vẫn nên có thêm một việc chạy mỗi phút để xoá hẳn những người đã im lâu, không thì danh sách cứ dài mãi. Con số 30 giây tới từ nhịp gửi 4 giây, nghĩa là mất bảy lần gửi liên tiếp mới coi như đã đi khỏi.`, swift({ now: 'giao cho shipper 12, cách 0.4 km' })`
struct Rider { let id: Int; let km: Double; let seen: Int }

struct LiveRiders {
    private var latest: [Int: Rider] = [:]
    mutating func update(_ rider: Rider) {
        latest[rider.id] = rider
    }
    func nearest(at now: Int) -> Rider? {
        latest.values.min { $0.km < $1.km }
    }
}

var riders = LiveRiders()
riders.update(Rider(id: 12, km: 0.4, seen: 100))   // rồi hết pin
riders.update(Rider(id: 27, km: 1.1, seen: 398))
if let rider = riders.nearest(at: 400) {
    print("giao cho shipper \(rider.id), cách \(rider.km) km")
}`, swift({ run: 'giao cho shipper 27, cách 1.1 km' })`
struct Rider { let id: Int; let km: Double; let seen: Int }

struct LiveRiders {
    private var latest: [Int: Rider] = [:]
    mutating func update(_ rider: Rider) {
        latest[rider.id] = rider
    }
    func nearest(at now: Int) -> Rider? {
        latest.values
            .filter { now - $0.seen <= 30 }
            .min { $0.km < $1.km }
    }
}

var riders = LiveRiders()
riders.update(Rider(id: 12, km: 0.4, seen: 100))   // rồi hết pin
riders.update(Rider(id: 27, km: 1.1, seen: 398))
if let rider = riders.nearest(at: 400) {
    print("giao cho shipper \(rider.id), cách \(rider.km) km")
}`),
  ex('Màn hình “Quanh đây” cho 10 triệu địa điểm', [HARD, 0], `
Một app đánh giá địa điểm có 10 triệu quán, tiệm và cửa hàng trên cả nước, và 100 triệu lượt tìm mỗi ngày. Khách lọc được theo loại, theo điểm đánh giá, và theo “đang mở cửa”. Mỗi ngày có 200.000 đánh giá mới. Bạn thiết kế màn hình “Quanh đây” và trang của một địa điểm.`,
    'So số lượt đọc với số lượt ghi trước. Rồi tự hỏi điểm đánh giá trung bình nên tính lúc nào.', `
Một cách làm:

- **Con số.** 100 triệu lượt tìm mỗi ngày là ${calc('100e6 / 86400', '1.157')} lượt mỗi giây, còn đánh giá mới chỉ ${calc('200000 / 86400', '2,3')} cái mỗi giây. Đọc gấp khoảng 500 lần ghi, nên mọi lựa chọn đều nghiêng về phía đọc cho nhanh.
- **Dữ liệu.** 10 triệu địa điểm, mỗi cái 1 KB, là 10 GB. Vừa một máy, chưa cần chia.
- **Tìm quanh đây.** Index cho điểm trên bản đồ, kèm lọc theo loại. Lấy 200 ứng viên gần nhất rồi mới lọc “đang mở cửa” và xếp hạng, vì giờ mở cửa thay đổi theo từng phút nên khó đánh index.
- **Điểm trung bình.** Đừng cộng lại mọi đánh giá mỗi lần mở trang. Cất sẵn tổng điểm và số đánh giá ngay ở dòng của địa điểm, có đánh giá mới thì sửa hai số đó trong cùng một transaction với việc ghi đánh giá.
- **Cache.** Trang của một địa điểm giống nhau với mọi người nên để ở CDN vài phút. Kết quả “quanh đây” thì cất theo ô chứ không theo toạ độ của từng khách, nhờ vậy những người đứng gần nhau dùng chung được.
- **Trong app.** Giữ kết quả lần trước, hiện ngay khi mở lại, và ghi rõ danh sách này quanh địa chỉ nào. Khách kéo bản đồ thì đợi tay dừng lại rồi mới hỏi, giống ô tìm kiếm ở chương sau.

Người phỏng vấn sẽ hỏi hai người cùng chấm điểm một quán thì sao. Vì hai số tổng được sửa trong transaction nên không mất lượt nào. Mỗi người chỉ được chấm một lần thì dùng một index cấm trùng theo cặp người và quán.`)],
'tim-kiem': [
  ex('Chữ “đ” không chịu thành “d”', [EASY, 2], `
Khách gõ “dui ga” mà không ra món “Đùi gà rán”, còn gõ “pho” thì vẫn ra “Phở bò”. Bạn sửa hàm «plain».`,
    'In thử «plain("Đùi gà")» ra xem còn chữ nào chưa đổi.', `
Dấu sắc, huyền, mũ hay móc thì được coi là dấu, còn nét gạch ngang của chữ “đ” thì không, nên phải đổi riêng. Đổi sau khi đã viết thường thì chỉ cần lo chữ “đ”, khỏi lo thêm chữ “Đ”.`, swift({ now: `pho → ["Phở bò"]
dui ga → []` })`
func plain(_ text: String) -> String {
    text.folding(options: [.diacriticInsensitive, .caseInsensitive],
                 locale: nil)
}

let menu = ["Phở bò", "Đùi gà rán", "Bún đậu"]
for typed in ["pho", "dui ga"] {
    let found = menu.filter { plain($0).contains(plain(typed)) }
    print(typed, "→", found)
}`, swift({ run: `pho → ["Phở bò"]
dui ga → ["Đùi gà rán"]` })`
func plain(_ text: String) -> String {
    text.folding(options: [.diacriticInsensitive, .caseInsensitive],
                 locale: nil)
        .replacingOccurrences(of: "đ", with: "d")
}

let menu = ["Phở bò", "Đùi gà rán", "Bún đậu"]
for typed in ["pho", "dui ga"] {
    let found = menu.filter { plain($0).contains(plain(typed)) }
    print(typed, "→", found)
}`),
  ex('Đánh số câu hỏi để bỏ câu trả lời cũ', [MID, 0], `
Màn hình này không dùng «Task», nó nhận câu trả lời qua một hàm gọi lại. Câu trả lời của “ph” về sau cùng và đè lên. Bạn dùng con số mà «ask» trả về để bỏ câu trả lời cũ đi.`,
    'Nhớ số của lần hỏi mới nhất. Câu trả lời mang số khác thì không hiện.', `
Cách đánh số dùng được với mọi kiểu gọi mạng, kể cả thư viện không cho huỷ. Nó cũng đúng khi khách gõ “ph”, xoá đi rồi gõ lại “ph”, vì hai lần đó là hai số khác nhau. So sánh bằng chữ thì không phân biệt được.`, swift({ now: 'ô ghi phở bò, màn hình hiện: món bắt đầu bằng ph' })`
struct SearchScreen {
    private(set) var shown = "", text = ""
    private var latest = 0

    mutating func ask(_ new: String) -> Int {
        text = new
        latest += 1
        return latest
    }
    mutating func receive(_ reply: String, for number: Int) {
        shown = reply
    }
}

var screen = SearchScreen()
let first = screen.ask("ph")
let second = screen.ask("phở bò")
screen.receive("12 món phở bò", for: second)
screen.receive("món bắt đầu bằng ph", for: first)   // về muộn
print("ô ghi \(screen.text), màn hình hiện: \(screen.shown)")`, swift({ run: 'ô ghi phở bò, màn hình hiện: 12 món phở bò' })`
struct SearchScreen {
    private(set) var shown = "", text = ""
    private var latest = 0

    mutating func ask(_ new: String) -> Int {
        text = new
        latest += 1
        return latest
    }
    mutating func receive(_ reply: String, for number: Int) {
        guard number == latest else { return }
        shown = reply
    }
}

var screen = SearchScreen()
let first = screen.ask("ph")
let second = screen.ask("phở bò")
screen.receive("12 món phở bò", for: second)
screen.receive("món bắt đầu bằng ph", for: first)   // về muộn
print("ô ghi \(screen.text), màn hình hiện: \(screen.shown)")`),
  ex('Tính sẵn ba gợi ý cho mỗi phần đầu', [MID, 1], `
Bạn có danh sách cụm từ kèm số lần được tìm. Hãy viết «init» để cất sẵn ba cụm được tìm nhiều nhất cho từng phần đầu, sao cho «start» chỉ cần tra một khoá.`,
    'Xếp các cụm theo số lần tìm, từ nhiều xuống ít. Với mỗi cụm, đi qua từng phần đầu của nó và thêm vào nếu danh sách chưa đủ ba.', `
Vì đã xếp từ nhiều xuống ít nên ba cụm vào trước luôn là ba cụm đứng đầu, không cần xếp lại lần nào nữa. Việc nặng làm một lần lúc dựng, còn lúc khách gõ thì chỉ tra một khoá. Server thật cũng dựng lại cả bảng theo giờ rồi thay bản cũ bằng bản mới trong một nhịp.`, swift({ now: `p: []
pho: []
pho c: []` })`
struct Suggestions {
    private var top: [String: [String]] = [:]
    init(_ searches: [(text: String, times: Int)]) {
        // cất sẵn ba cụm đứng đầu cho mỗi phần đầu
    }
    func start(with prefix: String) -> [String] {
        top[prefix] ?? []
    }
}

let list = Suggestions([("pho bo", 900), ("pho ga", 500),
                        ("pho cuon", 80), ("pho chay", 60),
                        ("pizza", 700)])
for prefix in ["p", "pho", "pho c"] {
    print("\(prefix): \(list.start(with: prefix))")
}`, swift({ run: `p: ["pho bo", "pizza", "pho ga"]
pho: ["pho bo", "pho ga", "pho cuon"]
pho c: ["pho cuon", "pho chay"]` })`
struct Suggestions {
    private var top: [String: [String]] = [:]
    init(_ searches: [(text: String, times: Int)]) {
        for item in searches.sorted(by: { $0.times > $1.times }) {
            for end in item.text.indices {
                let prefix = String(item.text[...end])
                if top[prefix, default: []].count < 3 {
                    top[prefix, default: []].append(item.text)
                }
            }
        }
    }
    func start(with prefix: String) -> [String] {
        top[prefix] ?? []
    }
}

let list = Suggestions([("pho bo", 900), ("pho ga", 500),
                        ("pho cuon", 80), ("pho chay", 60),
                        ("pizza", 700)])
for prefix in ["p", "pho", "pho c"] {
    print("\(prefix): \(list.start(with: prefix))")
}`),
  ex('Ô tìm kiếm cho app nghe nhạc', [HARD, 1], `
App nghe nhạc có 80 triệu bài hát và 5 triệu ca sĩ. Khách gõ tên bài, tên ca sĩ, một câu trong lời, hoặc gõ sai chính tả. Mỗi ngày có 20 triệu lượt tìm. Khách hay nghe nhạc đã tải về khi đi máy bay. Bạn thiết kế ô tìm kiếm từ app tới server.`,
    'Có ba nguồn trả lời khác nhau về tốc độ. Nguồn nào có trong máy, nguồn nào tính sẵn được, nguồn nào phải tìm thật?', `
Một cách làm:

- **Con số.** 20 triệu lượt mỗi ngày là ${calc('20e6 / 86400', '231')} lượt mỗi giây, giờ cao điểm chừng 700. Mỗi lượt có thêm vài lần hỏi gợi ý nên cỡ 2.000 lời gọi mỗi giây.
- **Trong máy.** Bài đã tải, danh sách phát và 50 lần tìm gần đây được lọc ngay khi gõ, đã bỏ dấu sẵn. Trên máy bay thì đây là nguồn duy nhất, và app nói rõ là đang tìm trong nhạc đã tải.
- **Gợi ý.** Cụm từ và ca sĩ được tìm nhiều thì tính sẵn cho từng phần đầu. Vài chữ đầu để ở CDN.
- **Tìm thật.** Kho tìm kiếm riêng, vì cần gõ sai vẫn ra và cần xếp hạng. Lấy vài trăm ứng viên rồi chấm điểm theo độ khớp, số lượt nghe và gu của khách. Tên bài khớp thì điểm cao hơn lời bài hát khớp.
- **Chia kho.** 80 triệu bài, mỗi bài chừng 2 KB chữ, là ${calc('80e6 * 2000 / 1e9', '160')} GB. Chia ra vài máy theo mã bài, mỗi lần tìm phải hỏi hết các máy rồi gộp lại, vì không biết trước bài nằm ở đâu.
- **Khi hỏng.** Kho tìm kiếm chậm thì trả về kết quả của những máy đã kịp trả lời. Hỏng hẳn thì app hiện nhạc trong máy, và phần nghe nhạc vẫn chạy bình thường.

Người phỏng vấn hay hỏi bài mới phát hành lúc nửa đêm thì bao lâu tìm ra. Hãy nói thẳng là chậm khoảng một phút, và với ca sĩ lớn thì đưa bài đó vào danh sách gợi ý từ trước.`)],
});
