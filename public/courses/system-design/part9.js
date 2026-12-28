part('Thiết kế trọn vẹn và tra cứu',
{
  id: 'phong-van', name: 'Đi hết buổi thiết kế 45 phút', sum: 'Chia thời gian ra sao, vừa nghĩ vừa nói thế nào, chọn phần nào để đào sâu, rồi vẽ lại đề đầu khoá và so điểm với lần trước.',
  goals: ['Đi hết một buổi thiết kế 45 phút đúng nhịp, không sa đà ở phần dễ', 'Nói ra được lý do của từng lựa chọn, kể cả khi bị hỏi vặn hay gặp câu chưa biết', 'Tự chấm một bản thiết kế theo phiếu, và biết mình đang ở mức nào'],
  mine: 'Chọn một tính năng khó mà bạn từng làm, rồi kể lại nó trong năm phút theo đúng năm đoạn của chương này. Ghi âm và nghe lại, đếm xem bạn đã nói ra bao nhiêu lý do, bao nhiêu con số.',
  steps: [
    { t: 'Làm giỏi mà trình bày vẫn trượt', s: 'Vì sao hay trượt', g: 'v', src: ['hi-intro', 'msd-loi'], d: [`
Minh làm iOS năm năm, app của Minh chạy tốt cả khi mất mạng. Vào phòng phỏng vấn, đề là “thiết kế màn hình chat”. Minh cầm bút vẽ luôn, nào màn hình, nào ViewModel, nào tên từng lớp, hết hai mươi phút. Người hỏi gợi ý “mất mạng thì tin nhắn đi đâu em?”, Minh đáp “để em vẽ nốt đã”. Hết giờ, phiếu chấm ghi là chưa thấy khả năng xử lý lúc mất mạng.

Người chấm chỉ chấm được những gì bạn nói ra. Mỗi công ty có phiếu riêng và không công bố. Nhưng những người từng ngồi ghế phỏng vấn ở Hello Interview gom lại thì thấy phiếu nào cũng xoay quanh bốn điều:

- **Tìm đúng bài toán**, tức là hỏi cho rõ, rồi chọn phần đáng làm trong một đề rất rộng.
- **Giải được nó** bằng một bản vẽ chạy được từ đầu tới cuối.
- **Biết công cụ nào hợp**, và hiểu bên dưới nó làm gì.
- **Nói cho người khác theo kịp**, và nghe khi người khác góp ý.

Minh hụt điều đầu và điều cuối, chứ không phải hụt kiến thức. Những ô như màn hình hay ViewModel thì app nào cũng có, nên vẽ ra chẳng nói lên điều gì về đề này.

~ Khách ôm một kiện hàng tới quầy. Nhân viên dán tem ngay cho nhanh, mà chưa hỏi gửi đi đâu, bên trong có gì dễ vỡ. Dán nhanh tới mấy thì lát nữa cũng phải bóc ra làm lại.`],
      v: ['sorter', { title: 'Câu này ghi điểm hay mất điểm?', ask: 'Bạn nói câu này trong buổi thiết kế. Người chấm sẽ nghĩ gì?', yes: 'Ghi điểm', no: 'Mất điểm', items: [
        { txt: '“App này cho shipper nên em giả sử mạng yếu và một tay đang giữ xe. Anh thấy vậy đúng chưa ạ?”', yes: true, why: 'Giả định được nói thành lời thì người hỏi sửa được ngay, trước khi bạn vẽ lên trên nó.' },
        { txt: '“Em dùng cách tách màn hình này vì Apple khuyên vậy.”', yes: false, why: 'Đó là lý do của Apple. Hãy nói nó giúp gì cho đề này, chẳng hạn thử được phần tính tiền mà không cần mở màn hình.' },
        { txt: '“Em xin thêm phần gợi ý món bằng AI cho hấp dẫn.”', yes: false, why: 'Không ai yêu cầu, mà bạn sẽ bị hỏi sâu vào đúng phần vừa tự thêm. Giờ đó nên để cho phần khó của đề.' },
        { txt: '“Kho này em chưa dùng bao giờ. Em cần một kho ghi thật nhanh và đọc theo thời gian.”', yes: true, why: 'Nhận là chưa biết, rồi nói ra tính chất mình cần. Người hỏi có thể gợi tên giúp, và bạn vẫn dẫn được bài.' },
        { txt: '“Báo từng lượt thích ngay lập tức thì phải mở kênh cho hai triệu người. Em đề nghị gộp 10 giây một lần.”', yes: true, why: 'Bạn từ chối một yêu cầu đắt tiền, có lý do và có cách thay thế. Đây là điều người ta trông đợi ở mức senior.' },
        { txt: '“Mất mạng thì mình chịu thôi, đâu làm gì được.”', yes: false, why: 'Lúc nào cũng còn việc để làm. Giữ màn hình cũ, cất việc vào hàng chờ, và nói rõ cho khách biết.' }] }] },
    { t: 'Chia 45 phút thành năm đoạn', s: 'Chia thời gian', g: 'm', src: ['bbg-khung', 'hi-delivery', 'msd-loi', 'tinh'], d: [`
Ba tài liệu về phỏng vấn mà khoá này dùng chia giờ hơi khác nhau, nhưng đều để gần nửa buổi cho phần đào sâu. Bản dưới đây gộp cả ba lại:

${grid('Đoạn|Phút|Xong khi bạn có', [
  ['**1. Hỏi và chốt yêu cầu**', '5', 'Ba tới năm việc phải làm, hai con số phải đạt, và một dòng “để ngoài”'],
  ['**2. Dữ liệu và API**', '7', 'Tên các loại dữ liệu chính, mỗi việc phải làm có một lời gọi'],
  ['**3. Bản vẽ chung**', '10', 'Một đường đi trọn vẹn từ lúc khách bấm tới lúc thấy kết quả'],
  ['**4. Đào sâu**', '18', 'Hai hoặc ba phần khó, phần nào cũng có hai cách làm và lý do chọn'],
  ['**5. Nhìn lại**', '5', 'Phần nào sẽ hỏng trước, và bạn làm gì tiếp nếu có thêm giờ']], 'Năm đoạn của buổi thiết kế, số phút và kết quả cần có')}

Đừng dồn hết phần tính toán vào đầu buổi. Tính ra một loạt con số rồi kết luận “vậy là nhiều” thì chẳng ai chấm được gì. Hãy để dành phép tính cho lúc nó quyết định một lựa chọn, chẳng hạn tính xem một database có ghi kịp không, rồi mới bàn chuyện chia ra.

! Đoạn ba là đoạn hay ngốn giờ nhất, vì vẽ thêm một màn hình lúc nào cũng dễ hơn nghĩ về lúc mất mạng. Tới phút ${calc('5 + 7 + 10', '22')} mà chưa bắt đầu đào sâu thì dừng bút, nói “phần còn lại em để ô trống” rồi đi tiếp.`],
      v: ['cols', { title: '45 phút đi đâu?', x: 'Đoạn', show: v => `${v}'`, at: 3, top: 26, modes: [
        { name: 'Nhịp nên đi', list: [['Hỏi', 5], ['API', 7], ['Vẽ', 10], ['Đào sâu', 18], ['Nhìn lại', 5]], note: n => ({ Hỏi: 'Năm phút, đủ để chốt nửa trang yêu cầu. Hỏi quá mười phút thì phần sau phải chạy.', API: 'Bảy phút cho tên dữ liệu và ba bốn lời gọi. Chi tiết từng trường thì chưa cần.', Vẽ: 'Mười phút để có một đường đi trọn vẹn. Khối nào chưa nghĩ tới thì để ô trống.', 'Đào sâu': 'Mười tám phút, đoạn dài nhất và cũng là đoạn người chấm ghi nhiều nhất.', 'Nhìn lại': 'Năm phút để tự chỉ ra phần yếu của bản vẽ, trước khi người khác chỉ.' })[n] },
        { name: 'Nhịp hay gặp', list: [['Hỏi', 1], ['API', 12], ['Vẽ', 24], ['Đào sâu', 8], ['Nhìn lại', 0]], note: n => ({ Hỏi: 'Một phút rồi vẽ ngay. Hai mươi phút sau mới biết đề chỉ cần phần app.', API: 'Mười hai phút viết từng trường JSON, thứ mà ai cũng tin là bạn viết được.', Vẽ: 'Hai mươi bốn phút cho màn hình và tên lớp. App nào cũng có chúng.', 'Đào sâu': 'Tám phút cuối vội vàng, chưa kịp nói lúc mất mạng thì đã hết giờ.', 'Nhìn lại': 'Không còn phút nào. Người chấm phải tự đoán xem bạn có thấy phần yếu không.' })[n] }] }] },
    { t: 'Vừa nghĩ vừa nói, và nghe ra lời gợi ý', s: 'Hỏi và nói thành lời', g: 'm', src: ['msd-loi', 'hi-intro', 'hi-delivery'], d: [`
Dưới đây là vài câu trong một buổi suôn sẻ. Đề vẫn là “thiết kế màn hình chat”:

${grid('Người hỏi nói|Bạn đáp|Hay ở đâu', [
  ['“Thiết kế cho anh màn hình chat.”', '“Chat giữa khách và shipper thôi, hay có cả nhóm đông ạ?”', 'Chỉ hỏi những câu làm đổi bản vẽ'],
  ['“Hai người thôi.”', '“Vậy em làm ba việc, là gửi chữ và ảnh, nhận ngay khi đang mở, xem lại được lúc mất mạng. Gọi điện thì em để ngoài.”', 'Tự chốt, không xin phép từng ý'],
  ['“Sao em không dùng WebSocket?”', '“Dùng được ạ. Nó gửi được hai chiều, đổi lại phải tự lo nối lại. Khách mở chat có vài phút, nên em thấy SSE là đủ.”', 'Nói cả điều được lẫn điều mất của hai cách'],
  ['“Em có chắc là đủ không?”', '“Nếu sau này cần hiện đang gõ từng chữ thì em đổi, vì lúc đó app gửi lên liên tục.”', 'Nói trước khi nào mình sẽ đổi ý']], 'Bốn câu hỏi trong buổi thiết kế, câu đáp và lý do câu đáp đó tốt')}

Câu hỏi vặn thường là lời gợi ý. Người ta hỏi “mất mạng thì sao” vì phần đó đang trống trên bản vẽ của bạn. Hãy ngừng vẽ, nghe hết câu, rồi trả lời ngay phần đó.

Lúc bí, đừng im lặng. Có ba câu giúp bạn đi tiếp:

- “Em nhắc lại điều mình đang cần giải.” Nhiều khi nhắc xong thì tự thấy đường.
- “Em thử với một khách và một máy trước.” Làm được bản nhỏ nhất rồi mới hỏi nó vỡ ở đâu.
- “Em cho phần này hỏng rồi xem chuyện gì xảy ra.” Câu này gần như lần nào cũng mở ra một phần đáng đào sâu.

! Đừng xin phép liên tục kiểu “em làm offline được không ạ”. Hãy nói quyết định kèm lý do, “em cho xem được lúc mất mạng, vì shipper hay ở tầng hầm”. Người hỏi không đồng ý thì họ sẽ nói.`],
      v: seq('Hai buổi thiết kế cùng một đề', 'user1=Người_hỏi user2=Bạn', {
        'Cắm cúi vẽ': [['0>1 ask thiết kế chat', 'Đề chỉ có vài chữ, thiếu gần hết thông tin.'], ['1 amber vẽ 20 phút', 'Bạn vẽ màn hình và tên lớp, không nói gì. Người hỏi không biết bạn đang nghĩ tới đâu.'], ['0>1 ask mất mạng thì sao?', 'Đây là lời gợi ý, vì phần khó nhất vẫn đang trống.'], ['1>0 bad để em vẽ nốt', 'Bạn bỏ qua. Hết giờ, phiếu chấm không có gì để ghi vào mục xử lý mất mạng.']],
        'Nói thành lời': [['0>1 ask thiết kế chat', 'Vẫn là đề đó.'], ['1>0 ans hai người hay nhóm?', 'Một câu hỏi thôi, nhưng câu trả lời làm đổi cả bản vẽ.'], ['0>1 ask hai người', 'Vậy là khỏi lo chuyện một tin phát cho hàng trăm máy.'], ['1>0 ans em làm ba việc', 'Bạn chốt ba việc và nói rõ phần để ngoài. Từ đây hai bên cùng nhìn một đề.'], ['0>1 ask mất mạng thì sao?', 'Vẫn lời gợi ý đó.'], ['1>0 ans em vẽ hàng chờ gửi', 'Bạn ngừng vẽ màn hình và đi thẳng vào phần khó. Mười tám phút sau dành cho nó.']] }) },
    { t: 'Chọn phần nào để đào sâu', s: 'Chọn phần đào sâu', g: 'm', src: ['bbg-khung', 'hi-patterns', 'msd-loi'], d: [`
Mười tám phút chỉ đủ cho hai, nhiều lắm là ba phần. Chọn phần nào thì hỏi ba câu. Phần nào làm khó yêu cầu nhất? Phần nào hỏng thì mất tiền hay mất dữ liệu? Và phần nào bạn từng làm thật? Phần trả lời “có” nhiều nhất thì làm trước.

Lời đề thường đã chỉ sẵn hướng đi:

${grid('Đề có ý này|Phần đáng đào sâu|Xem lại', [
  ['Mất mạng vẫn dùng được', 'Hàng chờ gửi, đồng bộ, hai máy cùng sửa', `${to('mat-mang-3', 'chương 16')}, ${to('dong-bo-3', '17')}, ${to('xung-dot-3', '18')}`],
  ['Thấy ngay, trực tiếp', 'Giữ kênh mở, nối lại, lấy phần đã lỡ', `${to('nhan-tin-6', 'chương 19')}, ${to('trieu-ket-noi-5', '20')}`],
  ['Đặt chỗ, mua, thanh toán', 'Gửi trùng, tranh nhau, hỏng giữa chừng', `${to('dat-mot-don-3', 'chương 7')}, ${to('tranh-nhau-6', '34')}, ${to('thanh-toan-2', '35')}`],
  ['Rất đông người cùng một lúc', 'Cache, giới hạn số lần gọi, từ chối bớt', `${to('cache-server-5', 'chương 26')}, ${to('qua-tai-4', '37')}`],
  ['Ảnh và video', 'Đúng cỡ, tải sẵn, tải lên nối tiếp', `${to('anh-video-5', 'chương 14')}, ${to('tai-len-2', '15')}`],
  ['Quanh đây, trên bản đồ', 'Chia ô, vị trí đổi liên tục', `${to('o-gan-2', 'chương 29')}`]], 'Ý trong đề, phần nên đào sâu và chương cần xem lại')}

Đào sâu một phần là đi đủ năm ý. Vấn đề là gì, có hai cách nào, con số nói gì, bạn chọn cách nào và mất gì, rồi nó hỏng thì app thấy gì. Kể thêm tính năng thì chỉ làm bản vẽ rộng ra chứ không sâu hơn.

! Đừng chọn phần mình thích mà đề không cần. Đề theo dõi shipper mà nói mười phút về đăng nhập thì dù nói hay, người chấm cũng không có ô nào để ghi điểm.`],
      v: ['sorter', { title: 'Đề là “theo dõi shipper trên bản đồ”', ask: 'Còn mười tám phút. Phần này có đáng đào sâu không?', yes: 'Đáng', no: 'Nói một câu thôi', items: [
        { txt: 'Vị trí đi từ máy shipper tới màn hình khách trong vài giây.', yes: true, why: 'Đây là yêu cầu chính của đề. Có đủ chuyện để nói, từ kênh mở cho tới lúc nối lại.' },
        { txt: 'Khách đăng nhập bằng số điện thoại.', yes: false, why: 'App nào cũng có và đề này không làm nó khó hơn. Vẽ một ô, nói “đã có sẵn” rồi đi tiếp.' },
        { txt: 'App shipper gửi vị trí cả ngày mà máy vẫn còn pin.', yes: true, why: 'Đúng phần việc của dev mobile, và ít người vẽ ra được. Nói tốt phần này thì rất nổi bật.' },
        { txt: 'Chia thư mục và đặt tên lớp trong dự án.', yes: false, why: 'Không yêu cầu nào của đề phụ thuộc vào nó. Người hỏi tin là bạn làm được.' },
        { txt: 'Shipper chui vào hầm, bản đồ của khách hiện gì.', yes: true, why: 'Lúc hỏng là lúc bản vẽ lộ ra hay dở. Câu trả lời cần cả phía app lẫn phía server.' },
        { txt: 'Hình đại diện của shipper bo tròn hay vuông.', yes: false, why: 'Đây là việc của người làm giao diện, không đổi gì trong hệ thống.' }] }] },
    { t: 'Cùng một đề, ba mức nói khác nhau', s: 'Mid, senior, staff', g: 'c', src: ['msd', 'msd-loi', 'hi-intro'], new: { 'mid, senior, staff': 'Ba bậc kỹ sư ở nhiều công ty. Mid tự làm trọn phần việc của mình, senior dẫn dắt cả một hệ thống, staff định hướng cho nhiều nhóm.' }, d: [`
Nhiều công ty xếp kỹ sư theo các bậc như **mid**, **senior** rồi **staff**, và đề thiết kế cho ba bậc này có khi giống hệt nhau. Khác nhau là ở những gì người ta trông đợi nghe bạn nói. Lấy nút “Đặt đơn” làm ví dụ:

${grid('Bậc|Trông đợi nghe được|Ví dụ', [
  ['**Mid**', 'Bản vẽ chạy được từ đầu tới cuối khi mọi việc suôn sẻ, có lý do cho từng khối', '“App gửi đơn, server ghi rồi trả mã đơn, app cất vào kho và hiện ra.”'],
  ['**Senior**', 'Tự dẫn buổi nói chuyện, và lo cả lúc trục trặc như mạng yếu, gửi trùng, server quá tải', '“Không thấy phản hồi thì app gửi lại đúng khoá cũ, nên không bao giờ thành hai đơn.”'],
  ['**Staff**', 'Lo cả phần quanh bản vẽ, như mở ra cho ai trước, tốn bao nhiêu, và rủi ro về dữ liệu khách', '“Em mở cho 1% khách trước, đo tỉ lệ đặt xong, và có công tắc quay về.”']], 'Ba bậc kỹ sư, điều người chấm trông đợi và ví dụ')}

Bậc trên không bỏ qua phần của bậc dưới, mà làm phần đó nhanh hơn để còn giờ cho phần khó. Vì vậy khi luyện, hãy tập cho phần suôn sẻ thật trôi chảy trước.

Bảng này được gom từ những tài liệu ghi ở cuối bài, vì các công ty không công bố phiếu chấm thật. Hãy coi nó là hướng để luyện tập hơn là thước đo chính xác.`],
      v: ['tabs', { title: 'Người chấm nghe được những gì?', tabs: [
        { name: 'Mid', s: { 'Bản vẽ': 'chạy được', 'Lúc trục trặc': 'có báo lỗi', 'Quanh bản vẽ': 'chưa nói tới' }, n: 'Đường đi suôn sẻ thì trọn vẹn. Lúc hỏng mới dừng ở mức hiện một dòng báo lỗi.' },
        { name: 'Senior', s: { 'Bản vẽ': 'chạy được', 'Lúc trục trặc': 'lo đủ', 'Quanh bản vẽ': 'nói sơ' }, n: 'Phần suôn sẻ đi nhanh, giờ còn lại dành cho mạng yếu, gửi trùng và quá tải.' },
        { name: 'Staff', s: { 'Bản vẽ': 'chạy được', 'Lúc trục trặc': 'lo đủ', 'Quanh bản vẽ': 'lo đủ' }, n: 'Thêm cách mở dần, cách đo, chi phí và việc của từng nhóm. Có khi họ còn hỏi lại xem tính năng này có đáng làm không.' }] }] },
    { t: 'Vẽ lại đề đầu khoá trong 45 phút', s: 'Vẽ lại đề đầu khoá', g: 'q', src: ['bbg-khung', 'hi-delivery'], d: [`
<p>Ở ${to('bat-dau-7', 'chương 0')} bạn đã vẽ thử một đề khi chưa học gì. Giờ làm lại đúng đề đó:</p>

**“Thiết kế phần đặt đơn và theo dõi đơn của một app giao đồ ăn.”**

Lấy giấy mới và **đừng mở bản cũ ra xem**. Bấm đồng hồ, rồi nói thành lời như đang có người ngồi trước mặt. Nếu có bạn cùng nghề thì nhờ họ đóng vai người hỏi, cứ năm phút lại chen vào một câu “rồi nếu nó hỏng thì sao”. Làm một mình thì bật máy ghi âm.

Đồng hồ trong hình nhắc việc cho từng đoạn. Bạn sang bước khác rồi quay lại thì nó vẫn chạy tiếp. Hết giờ thì dừng bút, dù đang dở câu nào, rồi sang bước sau để chấm.

! Lần đầu bấm giờ thường không kịp nửa đề, và đó chính là lý do phải bấm giờ. Đọc thì phần nào cũng thấy mình biết, còn nói ra trong 45 phút mới lộ phần nào chưa quen.`],
      v: examClock('phong-van') },
    { t: 'Chấm lại, rồi so với lần đầu', s: 'Chấm và so', g: 'q', src: ['hi-intro', 'msd', 'tinh'], d: [`
Chấm bản vừa vẽ bằng đúng cái phiếu ở chương 0. Trước khi bấm điểm, hãy dò xem bản của bạn có những điều này không:

${grid('Mục|Một bản tốt có|Xem lại', [
  ['Yêu cầu', 'Đặt đơn, theo dõi, xem đơn cũ. Bấm hai lần chỉ ra một đơn. 95% lần đặt xong dưới 1 giây', to('hoi-yeu-cau-5', 'chương 2')],
  ['Con số', `Giờ trưa ${calc('500000 * 0.4 / 7200', '28')} đơn mỗi giây, nên một database vẫn đủ sức`, to('uoc-luong-2', 'chương 3')],
  ['API và dữ liệu', 'Đặt đơn kèm khoá chống trùng, danh sách đơn theo cursor, lỗi có mã để app xử lý', `${to('dat-mot-don-3', 'chương 7')}, ${to('phan-trang-3', '8')}, ${to('bao-loi-3', '9')}`],
  ['Phần trong app', 'Màn hình đọc từ kho trong máy, việc chưa gửi nằm trong hàng chờ', `${to('nguon-du-lieu-2', 'chương 12')}, ${to('mat-mang-3', '16')}`],
  ['Khi hỏng', 'Ba kết cục của một cú bấm, hết giờ thì hỏi lại, kênh đứt thì lấy phần đã lỡ', `${to('mot-cu-bam-5', 'chương 1')}, ${to('thu-lai-6', '36')}`],
  ['Đánh đổi', 'Nói được mất gì, chẳng hạn không đợi bản sao thì nhanh hơn nhưng có thể mất vài đơn cuối', to('ve-so-do-4', 'chương 5')]], 'Sáu mục trong phiếu, điều một bản thiết kế tốt có và chương cần xem lại')}

Mục nào dưới 2 điểm thì học lại chương ghi ở cột cuối trước khi sang đề mới. Từ 12 điểm trở lên là bạn đã sẵn sàng cho bảy đề tiếp theo, mỗi đề có một phần khó riêng.`],
      v: ['grade', { title: 'Phiếu tự chấm, lần thứ hai', id: 'cuoi-khoa', old: 'dau-khoa', hint: 'Bấm mức khớp với bản vẽ vừa xong. Nếu bạn đã chấm ở chương 0 thì cột mờ là điểm của lần đó.', rows: RUBRIC, say: n => n < 8 ? 'Đừng vội sang đề mới. Chọn hai mục thấp nhất, học lại chương của nó rồi vẽ lại sau ba ngày.' : n < 12 ? 'Khung đã có. Hãy xem mục nào còn 1 điểm, vì kéo nó lên 2 dễ hơn kéo mục khác từ 2 lên 3.' : n < 16 ? 'Bạn đã đi trọn một đề. Các chương sau cho bạn những phần khó mà đề này chưa có.' : 'Rất chắc tay. Thử làm các đề sau trong 35 phút, và nhờ người khác hỏi vặn.' }] }],
  quiz: [
    { q: 'Tới phút 25, bạn vẫn đang vẽ thêm màn hình và đặt tên lớp. Bây giờ nên làm gì?', a: ['Để ô trống cho phần còn lại, rồi chuyển sang phần khó nhất', 'Vẽ nốt cho đủ, vì bản vẽ dở dang trông thiếu chuyên nghiệp', 'Quay lại hỏi thêm yêu cầu để chắc là mình vẽ đúng hướng'], c: 0, g: 0, at: 2, w: 'Còn hai mươi phút thì vẫn đủ cho hai phần đào sâu. Một ô trống kèm câu “phần này làm như thường lệ” chẳng mất gì, còn thiếu phần khó thì người chấm không có gì để ghi.' },
    { q: 'Bạn vẽ một kho dữ liệu, và người hỏi: “Sao em không dùng Cassandra?”. Bạn chưa từng dùng nó. Trả lời sao thì tốt?', a: ['Nói nó chậm hơn kho mình chọn, để giữ vững bản vẽ này', 'Đổi luôn sang nó, vì chắc người hỏi đang muốn vậy', 'Nhận là mình còn lạ, rồi so theo tính chất mình cần'], c: 2, g: 1, at: 3, w: 'Đoán bừa thì chỉ cần một câu hỏi tiếp theo là lộ. Kể được mình cần ghi nhanh cỡ nào, đọc theo cột nào thì hai bên bàn tiếp được, kể cả khi bạn chưa thuộc tên.' },
    { q: 'Hai bạn vẽ hai bản gần giống nhau và đều chạy được. An nói kỹ lúc suôn sẻ. Bình nói lúc suôn sẻ trong mười phút, rồi nói tới lúc mất phản hồi, lúc quá tải và cách mở dần. Người chấm sẽ xếp thế nào?', a: ['Như nhau, vì hai bản vẽ cuối cùng cho ra cùng một hệ thống', 'Bình cao hơn, vì lo được lúc trục trặc và lúc đưa ra cho khách', 'An cao hơn, vì đi kỹ vào phần mà mọi khách đều gặp hằng ngày'], c: 1, g: 2, at: 5, w: 'Phiếu chấm coi trọng cách nghĩ hơn hình vẽ cuối cùng. Phần suôn sẻ làm kỹ mấy cũng chỉ cho thấy mức mid, vì lúc trục trặc mới là lúc cần kinh nghiệm.' },
    { q: 'Đề là “app chấm công bằng vị trí cho 5.000 công nhân xây dựng”. Bạn chọn đào sâu hai phần nào, và vì sao lại là hai phần đó?', g: 0, at: 4, own: 'Tôi chọn phần chấm công lúc mất mạng trước, vì công trường hay mất sóng mà mất một lần chấm là mất tiền công. Tôi sẽ nói về hàng chờ gửi, khoá chống trùng, và giờ nào được tính khi đồng hồ máy bị sai. Phần thứ hai là chống gian lận vị trí, vì đây là lý do công ty mua app này. Tôi sẽ nói server xem lại những gì, dùng xác nhận app thật của Apple và Google, và khi nghi ngờ thì chuyển cho người duyệt chứ không tự trừ công. Số người chỉ có 5.000 nên tôi không đào phần chịu tải, một server và một database là thừa.' },
    { q: 'Bạn nói “em cache menu 60 giây” rồi dừng. Người hỏi vẫn nhìn bạn, chờ thêm. Câu đó còn thiếu gì?', old: 've-so-do', at: 4, a: ['Tên phần mềm cache, phiên bản và cỡ máy sẽ dùng', 'Điều phải chịu khi chọn cách này, và vì sao chịu được', 'Danh sách những công ty lớn cũng đang làm theo cách này'], c: 1, w: 'Một câu trọn vẹn sẽ là “giá có thể cũ tối đa một phút, em chấp nhận vì lúc đặt đơn server vẫn tính lại giá”. Có nửa sau thì người nghe mới biết bạn đã cân nhắc.' }]
}
,
{
  id: 'bang-tin', name: 'Thiết kế một bảng tin', sum: 'Khách theo dõi quán và bạn bè, mở tab ra là thấy bài mới của họ. Bạn tự vẽ trong 45 phút rồi so với một lời giải.',
  goals: ['Dùng con số để chọn giữa gộp bài lúc khách mở và chép sẵn cho từng người', 'Phân trang được một danh sách mà thứ tự do máy chấm điểm', 'Thiết kế phần trong app sao cho mở ra là có bài, và bài mới không làm khách mất chỗ đang đọc'],
  mine: 'Mở một app có bảng tin mà bạn hay dùng, bật chế độ máy bay, tắt hẳn app rồi mở lại. Ghi ra app còn giữ bao nhiêu bài, ảnh nào còn, bấm thả tim thì sao. Rồi làm y hệt với app của bạn.',
  steps: [
    { t: 'Đề bài, rồi bấm giờ 45 phút', s: 'Đề bài', g: 'q', src: ['msd-de', 'hi-de', 'bbg-khung'], d: [`
**“App giao đồ ăn của mình muốn thêm một tab bảng tin. Khách theo dõi quán và bạn bè, mở tab đó ra là thấy bài mới của họ, có chữ, có ảnh, có nút thả tim. Em thiết kế giúp anh, cả phần app lẫn phần server.”**

<p>Đề chỉ có vậy. Bạn lấy giấy, bấm đồng hồ rồi đi đủ năm đoạn của ${to('phong-van-2', 'chương 44')}. Không có ai ngồi trước mặt thì cứ viết câu hỏi ra, tự chọn một câu trả lời hợp lý và ghi rõ đó là giả định.</p>

Bảng tin là đề quen tới mức có mặt trong cả ba bộ đề mà khoá này tham khảo, nên đáp án chép sẵn trên mạng rất nhiều. Người hỏi cũng đọc những đáp án đó rồi. Điều họ muốn nghe là con số nào khiến bạn chọn cách này, và khi nào thì bạn đổi.

! Vẽ xong hãy sang bước 2. Đọc lời giải trước thì đề nào cũng có vẻ dễ, còn lượt luyện này coi như mất.`],
      v: examClock('bang-tin') },
    { t: 'Đọc nhiều hơn đăng bốn trăm lần', s: 'Yêu cầu và con số', g: 'm', src: ['gh-tw', 'tinh'], d: [`
Đây là những câu nên hỏi, và câu trả lời mà lời giải này dựa vào:

${grid('Bạn hỏi|Người hỏi đáp|Bản vẽ đổi ra sao', [
  ['Bài xếp theo giờ đăng hay theo mức hợp ý?', 'Trước mắt theo giờ, sau này theo mức hợp ý', 'Chừa một ô cho phần chấm điểm, chưa làm ngay'],
  ['Bài vừa đăng có phải hiện ngay không?', 'Trễ một phút cũng được', 'Không phải giữ kênh mở'],
  ['Quán đông nhất có bao nhiêu người theo dõi?', '500.000 người', 'Phải tính riêng cho những quán này'],
  ['Mất mạng có xem được không?', 'Xem lại được bài đã tải', 'Có kho trong máy']], 'Bốn câu hỏi về bảng tin, câu trả lời và ảnh hưởng tới bản vẽ')}

App phải làm ba việc là xem bảng tin, thả tim, và cho quán đăng bài. Bình luận, chia sẻ và quảng cáo thì để ngoài. Mức phải đạt là mở tab thấy bài trong một giây.

Hai triệu khách, mỗi người mở năm lần một ngày và xem hai trang, vậy là ${calc('2e6 * 5 * 2 / 1e6', '20')} triệu trang mỗi ngày. 40% dồn vào hai giờ trưa, nên lúc đó có ${calc('2e7 * 0.4 / 7200', '1.111')} trang mỗi giây. Còn bài mới thì khoảng 50.000 một ngày, giờ trưa chưa tới ${calc('50000 * 0.4 / 7200', '3')} bài mỗi giây.

Vậy đề này nặng ở phần đọc, gấp đăng bài ${calc('2e7 / 50000', '400')} lần. Nó còn một chỗ khó nữa mà số trung bình giấu mất, là có quán đông gấp hai nghìn lần quán thường.`],
      v: ['cols', { title: 'Đề này nặng ở đâu?', x: 'Bấm vào từng cột', modes: [
        { name: 'Số lần mỗi giây', x: 'Giờ trưa', top: 1300, show: v => v.toLocaleString('vi-VN'), list: [['Mở trang', 1111], ['Thả tim', 333], ['Đăng bài', 3]], note: n => ({ 'Mở trang': '1.111 lần mỗi giây. Mọi lựa chọn sau này phải làm cho việc này nhẹ đi trước.', 'Thả tim': 'Mỗi khách thả ba tim một ngày thì giờ trưa có 333 lần ghi mỗi giây, database ghi thoải mái.', 'Đăng bài': 'Ba bài mỗi giây. Việc này có chậm vài giây cũng không ai để ý.' })[n] },
        { name: 'Số người theo dõi', x: 'Mỗi quán', top: 580000, show: v => v.toLocaleString('vi-VN'), list: [['Quán thường', 200], ['Quán đông', 20000], ['Đông nhất', 500000]], note: n => ({ 'Quán thường': '200 người theo dõi. Con số trung bình sẽ nằm quanh đây, và nó khiến bạn tưởng đề này dễ.', 'Quán đông': '20.000 người theo dõi, chừng vài trăm quán như vậy.', 'Đông nhất': '500.000 người theo dõi. Một bài của quán này chạm tới một phần tư số khách.' })[n] }] }] },
    { t: 'Bản vẽ đủ dùng cho hai triệu người', s: 'API và bản vẽ', g: 'm', src: ['gh-tw', 'rfc-http', 'aip-page'], d: [`
Ba việc phải làm cần bốn lời gọi:

${grid('Việc|Gửi và nhận gì', [
  ['Mở tab', `«GET /feed?after=…» trả về 20 bài và «next». Bài nào cũng có chữ, ảnh theo hai cỡ, bản mờ, số tim, và khách đã thả tim chưa. Vẽ cả màn hình mà không phải gọi thêm (${to('goi-api-3', 'chương 6')})`],
  ['Thả tim', `«PUT /posts/88/like» trả về số tim mới. Gửi lại mấy lần thì vẫn là một tim (${to('dat-mot-don-2', 'chương 7')}). Bỏ tim thì gọi «DELETE»`],
  ['Đăng bài', `«POST /posts» với chữ, mã các ảnh và khoá chống trùng. Ảnh đã lên thẳng kho tệp từ trước (${to('tai-len-4', 'chương 15')})`],
  ['Theo dõi', '«PUT /follows/7» để theo dõi quán 7. Bấm hai lần cũng không sao']], 'Bốn lời gọi của bảng tin, dữ liệu gửi và nhận')}

<p>Phía server vẫn là bản vẽ của ${to('them-server-6', 'chương 24')}, gồm load balancer, vài server giống nhau, một database có bản sao, còn ảnh thì qua CDN. Database thêm ba bảng là bài, lượt theo dõi và lượt thả tim. Bảng thả tim lấy cặp «(bài, khách)» làm khoá, nên bấm hai lần vẫn chỉ có một dòng.</p>

Bản vẽ này chưa có hàng đợi hay cache nào cho bảng tin. Đừng vội thêm, vì bước sau sẽ tính xem có cần không.`],
      v: sys('Bản vẽ đầu tiên của bảng tin', 'local cdn . / app lb api / . . db', 'local-app app-cdn app-lb lb-api api-db', {
        'Mở bảng tin': [['Khách mở tab. App đọc kho trong máy trước, nên có bài để xem ngay.', 'local>app data bài cũ', { hot: 'local' }], ['App xin bài mới. Server hỏi database 20 bài mới nhất của những nơi khách theo dõi.', 'app>lb ask bài mới?; api>db ask 20 bài', { hot: 'db' }], ['Danh sách bài về tới app, chỉ có chữ và địa chỉ ảnh.', 'lb>app data 20 bài', { hot: 'app' }], ['Ảnh lấy từ CDN, đúng cỡ khung hình.', 'cdn>app data ảnh', { hot: 'cdn' }]],
        'Thả tim': [['Khách bấm tim. App tô đỏ ngay, chưa đợi server.', 'app>local data việc đang chờ', { hot: 'app' }], ['App gửi lời gọi. Mạng rớt thì gửi lại đúng lời gọi đó.', 'app>lb ask thả tim', { hot: 'lb' }], ['Database thêm một dòng (bài, khách). Dòng này có rồi thì bỏ qua.', 'api>db ask thêm một dòng', { hot: 'db' }]],
        'Đăng bài': [['Quán gửi bài sau khi ảnh đã tải xong lên kho tệp.', 'app>lb ask bài mới', { hot: 'app' }], ['Database thêm đúng một dòng. Ai mở bảng tin sau đó đều thấy bài này.', 'api>db ask thêm một bài', { hot: 'db' }]] }) },
    { t: 'Gộp bài lúc khách mở, hay chép sẵn cho từng người', s: 'Gộp hay chép sẵn', g: 'c', src: ['do-pg', 'fb-multifeed', 'gh-tw', 'tinh'], new: { 'fan-out on read, fan-out on write': 'Hai cách làm bảng tin. Gộp bài của mọi nơi đang theo dõi lúc khách mở (on read), hoặc chép mã bài vào danh sách riêng của từng người ngay khi bài được đăng (on write).' }, d: [`
Muốn có bảng tin của một khách thì có hai cách. **Gộp lúc đọc** (fan-out on read) là đợi khách mở rồi mới lấy bài mới nhất của 200 nơi họ theo dõi, trộn lại và cắt lấy 20 bài. **Chép sẵn** (fan-out on write) là khi quán đăng bài, server ghi luôn mã bài vào danh sách riêng của từng người theo dõi, lúc mở chỉ việc đọc ra.

Tôi dựng thử cả hai trên máy đã đo ở chương 23:

${grid('Việc|Gộp lúc đọc|Chép sẵn', [
  ['Một khách mở bảng tin', '1,9 ms, đọc 814 trang của database', '0,06 ms, đọc 4 trang'],
  ['Nhiều khách cùng mở', '3.855 lần mỗi giây', '122.226 lần mỗi giây'],
  ['Quán 500.000 người theo dõi đăng bài', 'Ghi một dòng', 'Ghi 500.000 dòng, mất 1,1 giây'],
  ['Khách vừa theo dõi thêm một quán', 'Thấy bài của quán ngay', 'Phải chép bù bài cũ']], 'So sánh gộp lúc đọc và chép sẵn bằng số đo')}

Giờ trưa có 1.111 trang mỗi giây, mà gộp lúc đọc chịu được 3.855. Vậy đề này chọn **gộp lúc đọc**, chỉ cần một index và không thêm khối nào. Khi lớn gấp hai mươi lần thì mỗi giây có ${calc('1111 * 20', '22.220')} trang, cần tới ${calc('Math.ceil(22220 / 3855)', '6')} máy, lúc ấy mới đáng chép sẵn.

Lúc đó người ta thường pha hai cách. Quán bình thường thì chép sẵn, còn vài quán quá đông thì để lúc khách mở mới trộn vào. Ai cả tháng không mở app thì khỏi chép, khi nào quay lại thì gộp một lần.

! Đừng nói “em chép sẵn vì công ty lớn làm vậy”. Bài viết năm 2015 của Facebook lại mô tả cách gộp lúc đọc. Mỗi lần có người mở, một máy hỏi hai mươi máy đang giữ bài mới trong bộ nhớ, rồi tự trộn và xếp hạng.`],
      v: ['sum', { title: 'Khi nào thì đáng chép sẵn?', in: [['Khách mỗi ngày', [2e6, 1e7, 4e7, 2e8], 0, v => `${vn(v / 1e6)} triệu`], ['Nơi theo dõi', [50, 200, 1000], 1]],
        out: (u, f) => { const o = u * 10 * .4 / 7200, w = u / 40 * f * .4 / 7200, a = Math.ceil(o / (3855 * 200 / f)), b = Math.ceil(o / 122226 + w / 475000); return [['Giờ trưa', `${Math.round(o).toLocaleString('vi-VN')}/giây`, C.cream], ['Gộp lúc đọc', `${a} máy`, a > 5 ? C.coral : C.sage], ['Chép sẵn', `${b} máy`, C.sky]]; },
        say: (u, f) => { const a = Math.ceil(u * 10 * .4 / 7200 / (3855 * 200 / f)), g = Math.round(u * 500 * 88 / 1e9); return a === 1 ? `Một database gộp kịp, nên chưa có lý do gì để chép sẵn. Chép sẵn thì phải giữ thêm ${vn(g)} GB danh sách.` : a < 6 ? `Gộp lúc đọc cần ${a} máy, vẫn dễ nuôi vì chỉ là thêm bản sao. Chép sẵn đổi mấy máy đó lấy ${vn(g)} GB danh sách, một hàng đợi và một nhóm worker.` : `Tới cỡ này chép sẵn rẻ hơn hẳn. Đổi lại phải giữ ${vn(g)} GB danh sách, nuôi hàng đợi, và lo riêng cho những quán quá đông.`; } }] },
    { t: 'Thứ tự do máy chấm điểm thì phân trang khác đi', s: 'Thứ tự và phân trang', g: 'c', src: ['fb-explore', 'x-algo', 'aip-page'], d: [`
Người hỏi nói tiếp: “Giờ anh muốn bài hợp ý khách nằm trên, không theo giờ nữa”.

Chấm điểm thật kỹ cho mọi bài thì quá đắt, nên người ta chấm làm hai lượt. Ở màn hình Khám phá, Instagram lấy ra vài nghìn bài đáng xét rồi dùng một mô hình nhẹ để chọn 100 bài. Chỉ 100 bài đó mới được mô hình nặng chấm kỹ. Mã nguồn mà X công bố cũng đi theo đường này, có lượt chấm nhẹ, lượt chấm nặng, rồi một bước lọc bỏ những bài không nên hiện.

<p>Đổi cách xếp thì phân trang hỏng theo. Cursor ở ${to('phan-trang-3', 'chương 8')} nói “cho tôi những bài sau bài 88”, và nó đúng vì thứ tự theo giờ không bao giờ đổi. Còn điểm thì mỗi phút một khác. Vài người vừa thả tim là bài đang ở cuối nhảy lên đầu. Khách kéo xuống sẽ gặp lại bài cũ, còn bài vừa nhảy lên thì không thấy đâu.</p>

Cách sửa là chấm một lần cho cả lượt xem. Lúc khách mở bảng tin, server chấm xong thì cất lại **danh sách 200 mã bài** theo đúng thứ tự đó trong 30 phút. Cursor bây giờ gồm mã của danh sách và vị trí đang đọc. Khách kéo xuống từ đầu trang để làm mới thì server mới chấm lại.

~ Bưu cục gọi khách theo số đã phát lúc vào cửa. Nếu cứ mỗi phút lại xếp hàng lại theo độ gấp của thư thì có người bị gọi hai lần, có người ngồi tới tối.`],
      v: strips('Khách đọc trang 1, vài phút sau kéo sang trang 2', 'Server App', {
        'Chấm lại mỗi trang': [['Mở bảng tin. Server xếp sáu bài theo điểm và trả về ba bài đầu.', ['[A B C] D E F', 'A B C']], ['Vài phút sau bài E được nhiều người thả tim nên nhảy lên đầu, đẩy mọi bài xuống một bậc.', ['E A B C D F', 'A B C'], [['Đổi thứ tự', 'E lên đầu', 1]]], ['Khách kéo sang trang 2, server lấy từ vị trí thứ tư. Bài C hiện lần nữa.', ['E A B [C D F]', 'A B C !C D F'], [['Trùng', 'bài C', 1]]], ['Còn bài E, bài đang được thích nhất, thì khách không hề thấy.', ['=E A B C D F', 'A B C C D F -E'], [['Sót', 'bài E', 1]]]],
        'Chốt danh sách': [['Mở bảng tin. Server chấm một lần rồi cất thứ tự này lại cho lượt xem.', ['[A B C] D E F', 'A B C'], [['Danh sách', 'giữ 30 phút']]], ['Vài phút sau bài E tăng điểm. Danh sách đã cất thì không đổi.', ['A B C D E F', 'A B C'], [['Thứ tự', 'giữ nguyên']]], ['Khách kéo sang trang 2, đọc tiếp đúng chỗ đã dừng.', ['A B C [D E F]', 'A B C +D +E +F'], [['Trùng', 'không có']]], ['Khách kéo xuống từ đầu trang để làm mới. Lúc này server mới chấm lại, và E lên đầu.', ['[E A B] C D F', '+E A B'], [['Danh sách', 'tạo mới']]]] }) },
    { t: 'Bài mới về mà không giật khỏi bài đang đọc', s: 'Phần trong app', g: 'm', src: ['and-offline', 'msd-anh', 'msd-trang', 'chay'], d: [`
<p>Màn hình vẫn đọc từ kho trong máy như ở ${to('nguon-du-lieu-3', 'chương 12')}, nên vừa mở là có bài, dù đang ở trong thang máy. Khó hơn là lúc bài mới về mà khách đang đọc dở bài thứ 40. Chèn thẳng lên đầu thì cả danh sách tụt xuống, và khách mất chỗ đang đọc.</p>

Vì vậy app giữ bài mới ở một chỗ riêng và hiện nút “2 bài mới”. Bài nào đã có trên màn hình thì chỉ cập nhật số tim, không đổi chỗ:`, swift({ title: 'Giữ chỗ đang đọc khi có bài mới', run: `đang đọc: [88, 87, 86], nút: 2 bài mới
tim của bài 88: 41
sau khi bấm nút: [90, 89, 88, 87, 86]
tải thêm: [90, 89, 88, 87, 86, 85]` })`
struct Post { let id: Int; var likes: Int }

struct Feed {
  var shown: [Post], waiting: [Post] = []

  // bài mới về trong lúc khách đang đọc
  mutating func fresh(_ page: [Post]) {
    for p in page {
      let same = { (x: Post) in x.id == p.id }
      if let i = shown.firstIndex(where: same) {
        shown[i] = p
      } else if !waiting.contains(where: same) {
        waiting.append(p)
      }
    }
  }
  mutating func reveal() {
    shown = waiting + shown
    waiting = []
  }
  // trang kế tiếp khi khách kéo xuống
  mutating func more(_ page: [Post]) {
    let have = Set(shown.map(\.id))
    shown += page.filter { !have.contains($0.id) }
  }
}

func post(_ id: Int, _ likes: Int) -> Post {
  Post(id: id, likes: likes)
}

var feed = Feed(shown: [post(88, 12), post(87, 3), post(86, 9)])
feed.fresh([post(90, 0), post(89, 5), post(88, 41)])
print("đang đọc: \(feed.shown.map(\.id)), "
  + "nút: \(feed.waiting.count) bài mới")
print("tim của bài 88: \(feed.shown[0].likes)")

feed.reveal()
print("sau khi bấm nút: \(feed.shown.map(\.id))")

feed.more([post(86, 9), post(85, 1)])
print("tải thêm: \(feed.shown.map(\.id))")
`, `
Ba việc còn lại thì đã học ở phần III:

- Nút tim đỏ lên ngay, còn lời gọi nằm trong hàng chờ gửi. Số tim trên màn hình là số của server cộng với tim đang chờ, nên không nhảy lùi.
- Ảnh tải đúng cỡ khung, có bản mờ hiện trước. App tải sẵn ba bài kế tiếp, và dừng khi khách vuốt nhanh.
- Kho trong máy giữ 200 bài mới nhất. Bài cũ hơn thì xoá, khách kéo tới thì tải lại.

@ Server hỏng thì bảng tin vẫn mở được với bài đã lưu, kèm dòng “cập nhật lúc 11:40”. Khách mất bài mới chứ không mất cả màn hình.`],
      v: ['tabs', { title: 'Khách đang đọc bài thứ 40', tabs: [
        { name: 'Mở app', s: { 'Đang hiện': '20 bài đã lưu', 'Để riêng': 'chưa có gì', 'Nút tim': 'theo server' }, n: 'Chưa gọi mạng mà đã có bài. Lời gọi xin bài mới chạy phía sau.' },
        { name: 'Bài mới về', s: { 'Đang hiện': 'giữ nguyên chỗ', 'Để riêng': '2 bài mới', 'Nút tim': 'theo server' }, n: 'Hai bài mới nằm riêng, màn hình chỉ thêm một cái nút. Ngón tay khách đang ở đâu thì bài vẫn ở đó.' },
        { name: 'Bấm nút', s: { 'Đang hiện': '22 bài, lên đầu', 'Để riêng': 'trống', 'Nút tim': 'theo server' }, n: 'Khách chủ động bấm nên việc nhảy lên đầu là điều họ đang chờ.' },
        { name: 'Thả tim', s: { 'Đang hiện': 'bài 88 đỏ tim', 'Để riêng': 'trống', 'Nút tim': 'server + 1' }, n: 'Tim đỏ ngay. Lời gọi hỏng hẳn thì bỏ phần cộng thêm, số về đúng như server nói.' }] }] },
    { t: 'Chấm bản vẽ, và những câu người ta hỏi thêm', s: 'Chấm và hỏi thêm', g: 'q', src: ['msd', 'gh-tw', 'fs-counter'], d: [`
Chấm bản của bạn trước, rồi che cột giữa của bảng dưới và thử trả lời thành lời. Đây là những câu hay được hỏi thêm khi bản vẽ đã xong:

${grid('Người hỏi nói|Ý chính nên có|Xem lại', [
  ['“Quán xoá một bài thì sao?”', 'Bản gộp lúc đọc thì bài biến mất ngay. Bản chép sẵn chỉ giữ mã bài, nên lúc đọc sẽ bỏ mã không còn. Máy khách thì cần một dấu đã xoá', to('dong-bo-4', 'chương 17')],
  ['“Một bài được cả nghìn người thả tim mỗi giây?”', 'Lượt thả tim vẫn ghi mỗi người một dòng. Con số tổng thì chia ra nhiều dòng để đếm, và app hiện số làm tròn', to('chia-du-lieu-4', 'chương 27')],
  ['“Phần chấm điểm bị sập?”', 'Xếp theo giờ đăng. Bảng tin kém hay hơn một chút nhưng vẫn mở được', to('qua-tai-6', 'chương 37')],
  ['“Đưa cách xếp mới ra cho khách ra sao?”', 'Mở cho 1% khách, so số đơn đặt từ bảng tin giữa hai nhóm rồi mới mở tiếp', to('phat-hanh-5', 'chương 42')]], 'Bốn câu hỏi thêm về bảng tin, ý trả lời và chương xem lại')}

Bản ở mức mid có đủ bài, trang và ảnh. Mức senior thêm hai con số ở bước 4, thứ tự ở bước 5, và chuyện bài mới về ở bước 6. Còn mức staff hỏi ngược lại một câu: tab này có làm khách đặt nhiều đơn hơn không, và đo bằng gì.`],
      v: examSheet('bang-tin', [
        ['Gộp hay chép sẵn', ['Chưa nói bài của quán tới bảng tin của khách bằng đường nào.', 'Chọn một cách nhưng chưa nói vì sao.', 'So hai cách bằng con số của đề rồi mới chọn.', 'Nói thêm được lúc nào thì đổi, và làm gì với quán có 500.000 người theo dõi.']],
        ['Thứ tự và phân trang', ['Chưa nói tới phân trang.', 'Có phân trang bằng số trang.', 'Dùng cursor, và nói được chuyện gì xảy ra khi có bài mới chen vào.', 'Nói được vì sao phải chốt danh sách khi thứ tự do máy chấm điểm.']],
        ['Phần nằm trong app', ['Chỉ vẽ màn hình.', 'Có tải ảnh và tải thêm khi kéo xuống.', 'Mở app là thấy bài đã lưu, bài mới không đẩy bài đang đọc đi chỗ khác.', 'Nói thêm được thả tim lúc mất mạng, tải sẵn ảnh, và khi nào thì xoá bớt.']]],
        ['Vẽ lại đề này sau ba ngày. Lần sau hãy bắt đầu từ con số ở bước 2, vì cả lời giải dựa vào nó.', 'Bạn đã có đường đi chính. Mục nào còn 1 điểm thì đọc lại đúng bước đó rồi thử nói thành lời.', 'Rất tốt. Thử đổi đề thành 200 triệu khách rồi xem những phần nào trong bản vẽ phải thay.']) }],
  quiz: [
    { q: 'App nội bộ của một công ty 3.000 người có bảng tin, ai cũng theo dõi tất cả đồng nghiệp. Làm phần server thế nào?', a: ['Chép mỗi bài vào danh sách riêng của 3.000 người', 'Mọi người đọc chung một danh sách, xếp theo giờ đăng', 'Gộp bài của 3.000 nơi mỗi khi có một người mở app'], c: 1, g: 0, at: 4, w: 'Ai cũng theo dõi như nhau thì bảng tin của mọi người giống hệt nhau, nên chỉ cần một danh sách và một lớp cache trước nó. Hỏi rõ ai theo dõi ai trước khi chọn cách thì đỡ được rất nhiều việc.' },
    { q: 'App đã lớn và đang chép sẵn. Mỗi lần quán 500.000 người theo dõi đăng bài, bài của các quán nhỏ lên trễ vài phút. Sửa sao cho gốc?', a: ['Thêm index cho bảng danh sách để ghi được nhanh hơn', 'Bắt quán đông chỉ được đăng bài vào lúc vắng khách', 'Bài của quán đông thì để lúc khách mở mới trộn vào'], c: 2, g: 0, at: 4, w: 'Nửa triệu dòng của một bài đứng chắn trước việc của quán nhỏ. Thêm index thì ghi còn chậm hơn, vì mỗi index là thêm một chỗ phải ghi. Cách khác là cho quán đông một hàng đợi riêng, để khỏi chặn ai.' },
    { q: 'Sau khi đổi sang xếp theo mức hợp ý, khách than kéo xuống hay gặp lại bài cũ. App đã lọc trùng theo mã bài, và khách hết thấy bài lặp. Còn lại vấn đề gì?', a: ['Những bài vừa nhảy lên trên vẫn bị sót trong im lặng', 'Hết rồi, vì mỗi bài giờ chỉ còn hiện đúng một lần', 'Bài đăng lại vẫn lọt, nên phải lọc thêm theo nội dung'], c: 0, g: 1, at: 5, w: 'Trùng và sót là hai mặt của cùng một lỗi, nhưng chỉ có trùng là nhìn thấy được. Lọc ở app che mất dấu hiệu, còn chốt danh sách ở server mới sửa được cả hai.' },
    { q: 'Khách đang đọc bài thứ 40 thì app lấy được 12 bài mới, trong đó có 2 bài đã nằm sẵn trên màn hình. Bạn làm gì với 12 bài này, và ghi gì vào kho trong máy?', g: 2, at: 6, own: 'Hai bài đã có thì tôi cập nhật số tim và chữ ngay tại chỗ, không đổi vị trí. Mười bài còn lại tôi ghi vào kho nhưng đánh dấu là chưa hiện, rồi cho màn hình hiện nút “10 bài mới”. Khách bấm nút thì tôi mới đưa chúng lên đầu và cuộn lên. Nếu khách thoát app rồi quay lại sau một lúc lâu thì tôi hiện thẳng danh sách mới, vì lúc đó không còn chỗ đang đọc nào để giữ. Kho đầy 200 bài thì tôi xoá từ bài cũ nhất.' },
    { q: 'Bảng tin cuộn mượt trên máy của bạn. Trên điện thoại 3 GB bộ nhớ thì tới bài thứ 30 app bị hệ điều hành tắt, dù ảnh tải về chỉ 300 KB mỗi tấm. Nghi điều gì trước?', old: 'anh-video', at: 1, a: ['Kho trong máy đã đầy nên app ghi thêm là hỏng', 'Server trả quá nhiều bài trong một trang nên app quá tải', 'Ảnh giải nén ra theo số điểm ảnh, lớn hơn tệp rất nhiều'], c: 2, w: 'Tệp 300 KB có thể là một tấm 4.000 × 3.000 điểm ảnh, trải ra bộ nhớ hết 48 MB. Ba mươi tấm như vậy thì máy nào cũng hết chỗ, nên phải giải nén theo cỡ khung và bỏ ảnh của ô đã cuộn qua.' }]
}
,
{
  id: 'chat', name: 'Thiết kế màn hình chat', sum: 'Khách nhắn với shipper, nhóm bạn đặt chung nhắn với nhau. Cái khó của đề là không mất tin, không lặp và không đảo thứ tự.',
  goals: ['Thiết kế đường đi của một tin nhắn sao cho không mất, không lặp và ai cũng thấy cùng một thứ tự', 'Hiện đã nhận, đã xem và số tin chưa đọc đúng trên mọi máy mà không phải ghi riêng cho từng tin', 'Ghép tin đang gửi, tin từ kênh và tin hỏi bù thành một danh sách trong app'],
  mine: 'Mở app chat bạn hay dùng, bật chế độ máy bay rồi gửi ba tin. Xem chúng nằm ở đâu trong danh sách, có biểu tượng gì. Tắt chế độ máy bay và để ý thứ tự lúc chúng được gửi đi, rồi mở cùng tài khoản trên máy thứ hai để so.',
  steps: [
    { t: 'Đề bài, rồi bấm giờ 45 phút', s: 'Đề bài', g: 'q', src: ['msd-de', 'hi-de'], d: [`
**“Em thiết kế phần chat cho app giao đồ ăn. Khách nhắn được với shipper đang giao đơn của mình, và nhóm bạn đặt chung một đơn thì nhắn được với nhau. Gửi được chữ và ảnh.”**

Bấm đồng hồ rồi vẽ như lần trước. Lần này thử thêm một việc, là cứ xong một đoạn thì đọc to lại điều mình vừa quyết định, bằng một câu có chữ “vì”.

Đề chat hay làm người ta vội vẽ thật nhiều server, vì nghĩ tới những app nhắn tin có hàng tỉ người. Bạn hãy tính số tin của đúng app này trước, rồi mới quyết định dành mười tám phút đào sâu cho phần nào.

! Đừng để hết giờ mà chưa nói tới lúc mạng rớt giữa chừng. Người dùng chat chịu được chậm, nhưng mất một tin là họ nhớ rất lâu.`],
      v: examClock('chat') },
    { t: 'Năm mươi tin mỗi giây thì lo điều gì', s: 'Yêu cầu và con số', g: 'm', src: ['do-pg', 'discord-msg', 'tinh'], d: [`
${grid('Bạn hỏi|Người hỏi đáp|Bản vẽ đổi ra sao', [
  ['Nhóm đông nhất bao nhiêu người?', '20 người', 'Một tin chỉ tới vài máy, không phải trăm nghìn máy'],
  ['Giao xong rồi còn xem lại được không?', 'Xem được 30 ngày, không nhắn thêm', 'Xoá theo ngày, dữ liệu không phình mãi'],
  ['Có cần hiện “đang gõ” không?', 'Không, chỉ cần đã nhận và đã xem', 'Gửi bằng «POST», nhận qua kênh đang có'],
  ['Công ty có được đọc tin không?', 'Có, khi khách khiếu nại', 'Không mã hoá riêng, và phải nói rõ với khách']], 'Bốn câu hỏi về chat, câu trả lời và ảnh hưởng tới bản vẽ')}

Mức phải đạt có hai điều. Hai bên cùng mở app thì tin tới trong một giây. Và mạng có rớt lúc nào thì cũng không mất tin, không lặp tin, không đảo thứ tự.

Mỗi ngày có 500.000 đơn, khoảng 30% đơn có nhắn, mỗi đơn chừng 6 tin. Vậy là ${calc('500000 * 0.3 * 6', '900.000')} tin mỗi ngày, giờ trưa ${calc('900000 * 0.4 / 7200', '50')} tin mỗi giây.

Một database ghi được hơn 45.000 dòng mỗi giây, nên sức máy không phải điều đáng lo ở đề này. Mười tám phút đào sâu nên dành cho vế thứ hai của mức phải đạt. Con số chỉ đổi hướng khi bạn làm app chat cho cả nước, lúc đó tin nhắn mới nhiều tới mức phải chia ra nhiều máy.`],
      v: ['sum', { title: 'Khi nào thì số tin mới đáng lo?', in: [['Người nhắn', [3e5, 3e6, 3e7, 3e8], 0, v => v < 1e6 ? '300 nghìn' : `${vn(v / 1e6)} triệu`], ['Tin mỗi người', [3, 20, 60], 0]],
        out: (u, t) => { const r = u * t * .4 / 7200, gb = u * t * 365 * 500 / 1e9, m = Math.max(1, Math.ceil(r / 45000), Math.ceil(gb / 4000)); return [['Lúc đông nhất', `${vn(r)}/giây`, C.cream], ['Tin một năm', gb >= 1000 ? `${vn(gb / 1000)} TB` : `${vn(gb)} GB`, gb >= 4000 ? C.coral : C.sage], ['Database', `${vn(m)} máy`, m > 1 ? C.coral : C.sage]]; },
        say: (u, t) => { const r = u * t * .4 / 7200, gb = u * t * 365 * 500 / 1e9, m = Math.max(1, Math.ceil(r / 45000), Math.ceil(gb / 4000)); return u === 3e5 && t === 3 ? 'Đây là app của đề bài. Một database còn dư sức gần nghìn lần, nên giờ đào sâu để dành cho việc khác.' : m === 1 ? 'Vẫn vừa một database. Tính mỗi tin 500 byte, gồm cả index.' : gb / 4000 > r / 45000 ? 'Chỗ chứa đầy trước khi máy ghi không kịp, nếu mỗi máy giữ 4 TB. Lúc này mới cần chia tin theo cuộc trò chuyện và theo tháng.' : 'Số lần ghi đã vượt một máy, phải chia tin theo cuộc trò chuyện.'; } }] },
    { t: 'Gửi bằng POST, nhận qua kênh đang mở', s: 'API và bản vẽ', g: 'm', src: ['slack-rt', 'mdn-sse', 'ap-apns'], d: [`
${grid('Việc|Gửi và nhận gì', [
  ['Gửi tin', '«POST /chats/88/messages» với mã tin do app sinh, chữ, và mã ảnh nếu có. Nhận về số thứ tự của tin trong cuộc trò chuyện'],
  ['Lấy tin', '«GET /chats/88/messages?after=41» cho những tin sau số 41, dùng khi mở lại app. Kéo lên xem tin cũ thì gọi với «before»'],
  ['Báo đã xem', '«POST /chats/88/seen» với số của tin cuối cùng đã xem'],
  ['Nhận ngay', 'Server đẩy tin mới và mốc đã xem của người khác qua kênh đang mở']], 'Bốn đường gửi nhận của phần chat')}

<p>App đã mở sẵn một kênh SSE để theo dõi đơn (${to('nhan-tin-3', 'chương 19')}), nên chat đi nhờ kênh đó. Gửi tin bằng «POST» thì có mã lỗi rõ ràng, và nằm chung hàng chờ gửi với những việc khác của app. Khi nào cần hiện “đang gõ” từng chữ thì mới đáng đổi sang WebSocket.</p>

Database có ba bảng, là cuộc trò chuyện, thành viên và tin nhắn. Người nhận đang khoá máy thì server nhờ APNs hoặc FCM hiện một thông báo. Thông báo chỉ gọi họ mở app ra, còn tin thật thì app tự hỏi lấy.`],
      v: sys('Khách nhắn “để ở bảo vệ nhé”', 'user api db / . gate=Giữ_kênh push / . rider .', 'user-api api-db api-gate api-push gate-rider push-rider', {
        'Shipper đang mở app': [['Khách bấm gửi. Tin hiện ngay trên máy khách với biểu tượng đang gửi.', 'user>api ask để ở bảo vệ', { hot: 'user' }], ['Server ghi tin và đánh số 41 trong cuộc trò chuyện này.', 'api>db ask ghi tin 41', { hot: 'db' }], ['Khách nhận được số 41 nên biểu tượng đổi thành đã gửi. Cùng lúc, server báo cho máy đang giữ kênh của shipper.', 'api>user ans số 41; api>gate data tin 41', { hot: 'api' }], ['Shipper thấy tin, chưa tới một giây sau khi khách bấm.', 'gate>rider data tin 41', { hot: 'rider' }]],
        'Shipper đã khoá máy': [['Khách gửi tin như thường lệ.', 'user>api ask để ở bảo vệ', { hot: 'user' }], ['Tin đã nằm trong database thì coi như xong phần khách. Shipper xem lúc nào cũng được.', 'api>db ask ghi tin 41', { hot: 'db' }], ['Không có kênh nào của shipper đang mở, nên server nhờ APNs hoặc FCM.', 'api>push ask có tin mới', { hot: 'push', cut: ['gate-rider'] }], ['Máy shipper rung. Tin chưa chắc đã đủ, vì thông báo có thể bị gộp hoặc tới trễ.', 'push>rider data thông báo', { hot: 'rider', cut: ['gate-rider'] }], ['Shipper mở app. Kênh nối lại, và app hỏi mọi tin sau số cuối cùng đang có.', 'gate>rider data tin 41', { hot: 'gate rider' }]] }) },
    { t: 'Mỗi tin có hai mã, app đặt một và server đánh một', s: 'Không mất, không lặp', g: 'c', src: ['fb-messenger', 'cam-ds', 'pg-mvcc', 'chay'], d: [`
Muốn không lặp thì cần một mã, muốn đúng thứ tự thì cần một mã khác:

- **Mã do app sinh** lúc khách bấm gửi. Mạng rớt thì app gửi lại đúng mã đó, và server nhận ra tin cũ.
- **Số do server đánh**, tăng đều 1, 2, 3 trong từng cuộc trò chuyện. Máy nào cũng xếp theo số này nên ai cũng thấy cùng một thứ tự. Đang có 41 mà nhận 43 thì app biết mình thiếu 42.

Đoạn dưới diễn lại lúc tệ nhất. Lời gọi đầu chưa xong mà app đã gửi lại, nên hai server cùng ghi một tin:`, pg({ title: 'Một tin tới hai server cùng lúc', run: `A: BEGIN
A: 41
A: UPDATE 1
B: BEGIN
B: đang đợi
A: INSERT 0 1
A: COMMIT
B: 42
B: UPDATE 1
B: ERROR:  duplicate key value violates unique constraint "messages_chat_id_key"
B: ROLLBACK
B: 41 | Để ở bảo vệ nhé
B: 41` })`
CREATE TABLE chats(id int PRIMARY KEY, last int);
CREATE TABLE messages(
  chat int, seq int, id text, body text,
  PRIMARY KEY (chat, seq), UNIQUE (chat, id));
INSERT INTO chats VALUES (88, 40);

-- máy A
BEGIN;
UPDATE chats SET last = last + 1
  WHERE id = 88 RETURNING last;
-- máy B
BEGIN;
UPDATE chats SET last = last + 1
  WHERE id = 88 RETURNING last;
-- máy A
INSERT INTO messages VALUES (88, 41, 'm-7', 'Để ở bảo vệ nhé');
COMMIT;
-- máy B
INSERT INTO messages VALUES (88, 42, 'm-7', 'Để ở bảo vệ nhé');
ROLLBACK;
SELECT seq, body FROM messages
  WHERE chat = 88 AND id = 'm-7';
SELECT last FROM chats WHERE id = 88;
`, `
Câu «UPDATE» khoá dòng của cuộc trò chuyện nên hai server phải lần lượt lấy số. Tin trùng mã thì cả giao dịch của máy B bị bỏ, kể cả số 42 vừa lấy, vì thế dãy số không bị thủng. Máy B chỉ việc đọc lại số 41 rồi trả cho app.

! Đừng xếp tin theo giờ của điện thoại. Máy nào chậm năm phút thì câu trả lời của người đó sẽ nằm trên câu hỏi. Giờ chỉ để hiện cho người đọc.`],
      v: seq('Ba lúc dễ hỏng của một tin nhắn', 'user=Khách api=Server rider=Shipper', {
        'Mất phản hồi': [['0>1 ask tin k-7', 'App sinh mã k-7 rồi gửi. Server ghi, đánh số 41.'], ['1x0 ans số 41', 'Phản hồi rơi mất. Khách vẫn thấy biểu tượng đang gửi.'], ['0>1 ask lại tin k-7', 'App gửi lại đúng mã cũ.'], ['1>0 ans số 41', 'Server thấy mã này có rồi nên trả lại số cũ, không ghi thêm dòng.'], ['1>2 data tin 41', 'Shipper chỉ thấy một tin.']],
        'Hai người gửi cùng lúc': [['0>1 ask để ở bảo vệ', 'Khách và shipper bấm gửi gần như cùng một lúc.'], ['2>1 ask em tới rồi', 'Tin nào chạm vào database trước thì lấy số trước.'], ['1 amber 41, 42', 'Tin của khách là 41, tin của shipper là 42.'], ['1>0 data 41, 42', 'Hai máy cùng xếp theo số.'], ['1>2 data 41, 42', 'Nên hai người đọc thấy cùng một câu chuyện.']],
        'Kênh rơi một tin': [['1>2 data tin 41', 'Shipper đang có tới số 41.'], ['1x2 data tin 42', 'Tin 42 rơi mất, app chưa hay biết.'], ['1>2 data tin 43', 'Nhận 43 trong khi đang đợi 42, app biết mình thiếu.'], ['2>1 ask sau số 41', 'App hỏi bù bằng lời gọi thường ngày.'], ['1>2 ans tin 42, 43', 'Đủ lại, và đúng thứ tự.']] }) },
    { t: 'Đã nhận, đã xem chỉ là hai con số cho mỗi người', s: 'Đã nhận, đã xem', g: 'c', src: ['fb-messenger', 'slack-rt', 'chay', 'tinh'], d: [`
Cách nghĩ ngay ra là ghi trạng thái cho từng tin và từng người. Nhóm 20 người nhắn 500 tin thì thành ${calc('20 * 500', '10.000')} dòng, và ai mở app ra là phải sửa hàng trăm dòng một lúc.

Vì tin đã có số tăng dần, nên mỗi người chỉ cần **hai con số**. Một số cho biết máy đã nhận tới đâu, một số cho biết người đó đã xem tới đâu. Xem tới 44 thì đương nhiên đã xem mọi tin trước đó. Cả nhóm hết ${calc('20 * 2', '40')} con số, dù nhắn bao nhiêu tin. Messenger cũng làm như vậy với hàng thay đổi của mỗi người, mỗi nơi nhận giữ một con trỏ riêng.

Ba thông tin trên màn hình đều tính ra được từ đó:`, swift({ title: 'Tính dấu đã xem và số tin chưa đọc', run: `tin 41: đã xem 2/3
tin 43: đã xem 1/3
tin 44: đã nhận 1/3
Chi còn 4 tin chưa đọc` })`
struct Member {
  let name: String
  var got = 0       // máy đã nhận tới
  var seen = 0      // người đã xem tới
}

func label(_ seq: Int, _ others: [Member]) -> String {
  let seen = others.filter { $0.seen >= seq }.count
  let got = others.filter { $0.got >= seq }.count
  if seen > 0 { return "đã xem \(seen)/\(others.count)" }
  if got > 0 { return "đã nhận \(got)/\(others.count)" }
  return "đã gửi"
}

// ba người bạn trong nhóm của An, tin cuối là 44
let others = [Member(name: "Bình", got: 44, seen: 43),
              Member(name: "Chi", got: 43, seen: 40),
              Member(name: "Dũng", got: 42, seen: 41)]
for seq in [41, 43, 44] {
  print("tin \(seq): \(label(seq, others))")
}
print("Chi còn \(44 - others[1].seen) tin chưa đọc")
`, `
Hai con số này chỉ được tăng. App gửi mốc tới trễ hay gửi trùng thì server lấy số lớn hơn là xong, không cần khoá chống trùng. Khách lướt nhanh qua mười tin thì app cũng chỉ gửi mốc cuối, mỗi giây một lần là đủ.

~ Sổ ký nhận ở bưu cục ghi “đã nhận hết thư tới số 44” cho mỗi nhà, chứ không bắt từng nhà ký vào từng lá.

# Chat một chiều, như kênh thông báo của quán, thì không cần mốc của từng người. Chỉ cần đếm có bao nhiêu người đã mở.`],
      v: strips('Nhóm của An, tin mới nhất nằm bên phải', 'Tin Bình_xem Chi_xem', [
        ['Bốn tin đầu, cả hai đều đã xem hết. Hai người có cùng một mốc là 43.', ['40 41 42 43', '40 41 42 43', '40 41 42 43'], [['Mốc của Bình', '43'], ['Mốc của Chi', '43']]],
        ['An nhắn thêm ba tin. Không ai phải ghi gì thêm ngoài ba tin đó.', ['40 41 42 43 +44 +45 +46', '40 41 42 43 _ _ _', '40 41 42 43 _ _ _'], [['Mốc của Bình', '43'], ['Mốc của Chi', '43']]],
        ['Bình mở app và kéo tới cuối. Server chỉ sửa một con số.', ['40 41 42 43 44 45 46', '40 41 42 43 +44 +45 +46', '40 41 42 43 _ _ _'], [['Mốc của Bình', '46', 1], ['Mốc của Chi', '43']]],
        ['Máy của Chi đang mất mạng. Mốc của Chi đứng yên ở 43, nên số tin chưa đọc là 46 trừ 43, tức là 3.', ['40 41 42 43 44 45 46', '40 41 42 43 44 45 46', '40 41 42 43 -44 -45 -46'], [['Mốc của Bình', '46'], ['Chi chưa đọc', '3 tin', 1]]]]) },
    { t: 'Một tin tới bằng ba đường mà chỉ hiện một lần', s: 'Phần trong app', g: 'm', src: ['and-offline', 'slack-rt', 'chay'], d: [`
Tin mà bạn vừa gửi có tới ba đường để về lại màn hình của chính bạn. App tự hiện nó lúc bấm gửi, phản hồi của «POST» báo số, và kênh cũng đẩy nó xuống. Đường nào tới trước thì không biết được. App nào cộng thêm một dòng mỗi lần nhận tin sẽ có lúc hiện hai bong bóng giống nhau.

Cách chữa là cho cả ba đường cùng gọi một hàm, và hàm đó ghi đè theo mã tin:`, swift({ title: 'Ghi đè theo mã, xếp theo số', run: `vừa bấm gửi: ["40 Em tới rồi", "… Để ở bảo vệ"]
kênh báo về: ["40 Em tới rồi", "41 Lầu mấy ạ?", "42 Để ở bảo vệ"]
POST trả lời: ["40 Em tới rồi", "41 Lầu mấy ạ?", "42 Để ở bảo vệ"]` })`
struct Message {
  let id: String        // app đặt
  var seq: Int?         // server đánh, nil là đang gửi
  let text: String
}

struct Chat {
  var rows: [Message] = []

  // cả ba đường cùng gọi hàm này
  mutating func save(_ m: Message) {
    let i = rows.firstIndex { $0.id == m.id }
    if let i {
      rows[i].seq = m.seq ?? rows[i].seq
    } else {
      rows.append(m)
    }
  }
  // tin có số xếp theo số, tin đang gửi nằm cuối
  var screen: [String] {
    let sent = rows.filter { $0.seq != nil }
      .sorted { $0.seq! < $1.seq! }
    let waiting = rows.filter { $0.seq == nil }
    return sent.map { "\($0.seq!) \($0.text)" }
      + waiting.map { "… \($0.text)" }
  }
}

var chat = Chat()
chat.save(Message(id: "s-1", seq: 40, text: "Em tới rồi"))
chat.save(Message(id: "k-7", seq: nil, text: "Để ở bảo vệ"))
print("vừa bấm gửi:", chat.screen)

chat.save(Message(id: "s-2", seq: 41, text: "Lầu mấy ạ?"))
chat.save(Message(id: "k-7", seq: 42, text: "Để ở bảo vệ"))
print("kênh báo về:", chat.screen)

chat.save(Message(id: "k-7", seq: 42, text: "Để ở bảo vệ"))
print("POST trả lời:", chat.screen)
`, `
Trong app thật, mảng này là một bảng trong database của máy, với mã tin làm khoá. Ba việc nữa cũng dựa vào bảng đó:

- **Ảnh** hiện ngay từ tệp trong máy. App tải ảnh lên kho tệp trước, xong mới gửi tin mang mã ảnh. Nhờ vậy người nhận không bao giờ thấy một tin trỏ tới tấm ảnh chưa có.
- **Mở từ thông báo** thì hiện ngay những tin đang có trong máy, rồi hỏi bù phần sau.
- **Rời màn hình chat** thì kênh vẫn dùng chung cho cả app, và chỉ đóng khi app xuống nền.

@ Server hỏng thì khách vẫn đọc được tin cũ và vẫn bấm gửi được. Tin nằm cuối danh sách với biểu tượng đồng hồ, và tự đi khi có mạng. Quá năm phút thì app hỏi khách có muốn gọi điện cho shipper không.`],
      v: ['sorter', { title: 'Khi có một tin về tới app', ask: 'App nên làm gì với tin này?', yes: 'Thêm dòng mới', no: 'Không thêm dòng', items: [
        { txt: 'Tin 43 của shipper, app chưa có mã này.', yes: true, why: 'Mã chưa có thì đúng là tin mới. Số 43 nối tiếp 42 nên cũng không thiếu gì.' },
        { txt: 'Phản hồi của «POST» cho tin k-7 mình vừa gửi.', yes: false, why: 'Mã k-7 đã nằm trong bảng, chỉ là chưa có số. Ghi số vào là biểu tượng đổi thành đã gửi.' },
        { txt: 'Kênh nối lại và server đẩy lần nữa tin 41.', yes: false, why: 'Có rồi thì bỏ qua. Nhờ vậy server cứ việc gửi lại khi không chắc.' },
        { txt: 'Tin 46, trong khi app mới có tới 43.', yes: true, why: 'Ghi tin 46 vào, đồng thời hỏi bù 44 và 45. Trong lúc đợi thì chừa một khoảng “đang tải tin” ở giữa.' },
        { txt: 'Shipper vừa xem tới tin 42.', yes: false, why: 'Đây là mốc chứ không phải tin. App sửa một con số rồi vẽ lại dấu đã xem.' }] }] },
    { t: 'Chấm bản vẽ, và những câu người ta hỏi thêm', s: 'Chấm và hỏi thêm', g: 'q', src: ['discord-elixir', 'discord-msg', 'fb-e2ee', 'slack-rt'], new: { 'mã hoá đầu cuối, end-to-end encryption': 'Tin được mã hoá ngay trên máy người gửi và chỉ máy người nhận mở được. Server chỉ chuyển và cất những byte mà nó không đọc nổi.' }, d: [`
Che cột giữa lại rồi thử trả lời trước:

${grid('Người hỏi nói|Ý chính nên có|Xem lại', [
  ['“Nhóm có 100.000 người thì sao?”', 'Tin vẫn chỉ ghi một lần. Mỗi máy giữ kênh đăng ký nhận tin của nhóm rồi tự chia cho người đang mở. Mốc đã xem của từng người thì bỏ', to('trieu-ket-noi-3', 'chương 20')],
  ['“Cả nước dùng, 3 tỉ tin mỗi ngày?”', 'Chia theo cuộc trò chuyện kèm khoảng thời gian, như Discord. Nhóm quá đông thì gộp những câu hỏi giống nhau lại', to('chia-du-lieu-4', 'chương 27')],
  ['“Hiện ai đang gõ, ai đang online?”', 'Đẩy thẳng qua kênh, không ghi vào database. Chỉ gửi cho người đang nhìn thấy cái tên đó, Slack cũng làm vậy', to('nhan-tin-4', 'chương 19')],
  ['“Công ty không đọc được tin thì sao?”', 'Cần mã hoá đầu cuối, xem đoạn bên dưới', to('bao-mat-3', 'chương 41')]], 'Bốn câu hỏi thêm về chat, ý trả lời và chương xem lại')}

**Mã hoá đầu cuối** (end-to-end encryption) là mã hoá tin ngay trên máy người gửi, để chỉ máy người nhận mở được. Khoá nằm trong từng máy, nên một người có ba máy thì tin phải mở được trên cả ba. Đổi lại server không tìm kiếm trong tin được, không tự tạo ảnh xem trước cho đường link, và máy mới thì chưa đọc được tin cũ.

Meta kể rằng vì lý do này mà họ phải làm lại nhiều tính năng của Messenger. Họ còn phải thiết kế riêng một kho để cất lịch sử tin ở dạng server không đọc nổi. Nên hãy hỏi kỹ trước khi nhận yêu cầu đó, nhất là khi công ty còn phải xử lý khiếu nại.`],
      v: examSheet('chat', [
        ['Không mất, không lặp, không đảo', ['Chỉ nói “gửi qua WebSocket”.', 'Có gửi lại khi mạng rớt, nhưng chưa nói làm sao để khỏi trùng.', 'Có mã do app sinh và số do server đánh, nói được mỗi cái để làm gì.', 'Diễn được lúc mất phản hồi, lúc hai người gửi cùng lúc và lúc kênh rơi tin.']],
        ['Đã xem và chưa đọc', ['Chưa nhắc tới.', 'Ghi trạng thái cho từng tin, từng người.', 'Dùng một mốc cho mỗi người rồi tính ra.', 'Nói thêm được chuyện nhiều máy của một người, và mốc tới trễ.']],
        ['Phần nằm trong app', ['Chỉ vẽ màn hình chat.', 'Có tin đang gửi và báo lỗi khi hỏng.', 'Tin nằm trong kho của máy, gửi sau được khi mất mạng.', 'Nói được vì sao một tin tới bằng ba đường mà không hiện ba lần, và ảnh đi trước tin.']]],
        ['Làm lại sau ba ngày, và lần này bắt đầu từ câu “mạng rớt đúng lúc bấm gửi thì sao”.', 'Đường đi chính đã có. Thử kể lại bước 4 cho một người bạn nghe mà không nhìn bài.', 'Rất tốt. Thử thêm yêu cầu sửa tin và thu hồi tin rồi xem bản vẽ phải đổi ở đâu.']) }],
  quiz: [
    { q: 'An và Dũng bấm gửi cùng một lúc vào nhóm. Máy của Bình hiện câu của An trước, máy của Chi lại hiện câu của Dũng trước. Bản thiết kế đang thiếu gì?', a: ['Đồng hồ khớp nhau hơn giữa các server nhận tin', 'Một nơi duy nhất đánh số cho mọi tin của nhóm đó', 'Một kênh riêng cho từng cặp người trong cùng nhóm'], c: 1, g: 0, at: 4, w: 'Mỗi máy đang hiện theo thứ tự tin tới tay nó, mà đường đi thì nhanh chậm khác nhau. Khi database đánh số cho từng nhóm thì tin tới trễ cũng tự chui về đúng chỗ. Đồng hồ khớp tới mấy vẫn còn lúc hai tin rơi vào cùng một mili giây.' },
    { q: 'Chi đọc hết tin trên iPad, nhưng iPhone của Chi vẫn hiện 5 tin chưa đọc. Sửa thế nào cho gọn?', a: ['Mỗi lần mở app thì iPhone tải lại hết tin để đếm', 'Khi iPad đọc xong thì server xoá luôn 5 tin đó', 'Giữ một mốc đã xem cho mỗi người, dùng chung mọi máy'], c: 2, g: 1, at: 5, w: 'Người xem là Chi chứ không phải cái iPad, nên mốc đã xem thuộc về Chi. Kênh đẩy mốc mới xuống thì iPhone tự tính lại còn 0. Riêng mốc đã nhận thì vẫn nên giữ theo từng máy.' },
    { q: 'Khách bấm gửi, tin hiện ngay với biểu tượng đồng hồ. Một giây sau có hai bong bóng giống nhau, dù database chỉ có một dòng. Một bạn đề nghị server đừng đẩy tin về cho chính người gửi. Làm vậy thì chuyện gì xảy ra?', a: ['iPad của chính người đó sẽ thiếu tin này', 'Chỉ có lợi, vì người gửi đã cầm sẵn tin rồi', 'Phản hồi của «POST» cũng bị chặn theo'], c: 0, g: 2, at: 6, w: 'Người gửi có thể đang đăng nhập trên hai máy, và máy kia chỉ biết tin này qua kênh. Lỗi thật nằm ở app, nó thêm dòng mới thay vì ghi đè theo mã tin.' },
    { q: 'Người hỏi nói: “Server ghi tin vào database xong thì chết, chưa kịp trả lời app. Kể cho anh nghe chuyện gì xảy ra tiếp, ở cả hai máy.”', g: 0, at: 4, own: 'App của khách không nhận được phản hồi nên vẫn để tin trong hàng chờ và gửi lại với đúng mã cũ. Server khác nhận, thấy mã đó đã có trong cuộc trò chuyện 88 nên không ghi thêm, chỉ trả về số 41 đã đánh lần trước. Phía shipper, có thể chưa ai đẩy tin 41 xuống vì server chết đúng lúc đó. Lần gửi lại sẽ đẩy tin này, hoặc khi tin 42 tới thì app shipper thấy thiếu 41 và tự hỏi bù. Khách chỉ thấy biểu tượng đồng hồ lâu hơn thường lệ một chút, còn shipper thấy đúng một tin.' },
    { q: 'App chat lớn tới 3 tỉ tin mỗi ngày. Gần như chỉ có ghi thêm, và người ta đọc phần mới nhất của từng cuộc trò chuyện. Lý do nào đủ vững để chọn kho dữ liệu?', old: 'chon-kho', at: 3, a: ['Kho cứ ghi thêm rồi gộp sau, vì ghi rất nhiều mà đọc theo một khoá', 'Kho có index trên mọi cột, vì sau này sẽ có lúc cần tìm trong tin cũ', 'Kho giữ hết trong bộ nhớ, vì tin phải tới tay người nhận thật nhanh'], c: 0, w: 'Cách đọc quyết định cách cất. Mọi câu hỏi ở đây đều có dạng “cuộc trò chuyện này, từ số kia trở đi”, nên xếp theo đúng hai cột đó là đủ. Tin tới nhanh là nhờ kênh, còn tìm trong tin cũ thì để cho một kho tìm kiếm riêng.' }]
}
,
{
  id: 'ban-do', name: 'Thiết kế bản đồ theo dõi shipper', sum: 'Khách thấy shipper đang tới đâu và mấy giờ thì tới nơi. Cái khó là chấm phải chạy mượt mà vẫn nói thật khi mất sóng hay khi điểm đo bị sai.',
  goals: ['Vẽ đường đi của một vị trí từ máy shipper tới màn hình của khách, và tính được mỗi giây phải ghi, phải đẩy bao nhiêu', 'Làm chấm trên bản đồ chạy mượt, bỏ được điểm sai, và nói thật khi dữ liệu đã cũ', 'Báo giờ tới sao cho khách tin được, cả khi máy đang khoá'],
  mine: 'Đặt một chuyến xe hoặc một đơn hàng có bản đồ theo dõi, rồi nhìn chấm chạy trong năm phút. Ghi lại mấy giây nó mới có điểm mới, lúc nào nó nhảy hay đứng im, và giờ tới đổi bao nhiêu lần. Sau đó khoá máy và xem màn hình khoá còn nói được những gì.',
  steps: [
    { t: 'Đề bài, rồi bấm giờ 45 phút', s: 'Đề bài', g: 'q', src: ['msd-de', 'hi-de'], d: [`
**“Em thiết kế màn hình theo dõi đơn. Khách thấy shipper đang ở đâu trên bản đồ, còn bao lâu nữa thì tới, và khoá máy rồi vẫn liếc xem được.”**

Bấm đồng hồ rồi vẽ. Đề này có ba chiếc máy cùng làm việc, là điện thoại của shipper, server và điện thoại của khách. Nhiều người dành gần hết giờ cho server, trong khi hai chiếc điện thoại mới là nơi một dev mobile có nhiều điều để nói nhất.

Trước khi vẽ, bạn thử hỏi mình một câu. Mỗi vị trí mà shipper gửi lên thì có bao nhiêu người đọc? Trả lời xong hãy nhớ lại đề bảng tin, rồi xem những khối đã dùng ở đó có còn giúp được gì không.

! Đề chỉ có hai câu, nên phần chưa nói ra khá nhiều. Hãy viết xuống ít nhất bốn câu bạn sẽ hỏi lại, trước khi cầm bút vẽ.`],
      v: examClock('ban-do') },
    { t: 'Ghi xuống năm nghìn lần, đọc ra một nửa', s: 'Yêu cầu và con số', g: 'm', src: ['do-redis', 'tinh'], d: [`
${grid('Bạn hỏi|Người hỏi đáp|Bản vẽ đổi ra sao', [
  ['Vị trí được trễ bao lâu?', 'Mười giây là cùng', 'Gửi 4 giây một lần là đủ'],
  ['Ai được xem?', 'Khách của đơn đó, từ lúc lấy món tới lúc giao', 'Phải kiểm quyền, và ngừng khi giao xong'],
  ['Có chở nhiều đơn một lượt không?', 'Có, tối đa ba đơn', 'Giờ tới phải cộng cả những nhà ghé trước'],
  ['Có xem lại đường đi không?', 'Có, trong 30 ngày', 'Gom điểm lại rồi cất vào kho rẻ']], 'Bốn câu hỏi về theo dõi shipper, câu trả lời và ảnh hưởng tới bản vẽ')}

Mức phải đạt có ba điều. Chấm chạy đều, giờ tới lệch không quá ba phút ở chín phần mười số đơn, và shipper chạy cả ngày không phải sạc giữa chừng.

20.000 shipper gửi 4 giây một lần là ${calc('20000 / 4', '5.000')} lần ghi mỗi giây. Giờ trưa có 50.400 đơn đang chạy, giả sử cứ năm khách thì một người đang mở bản đồ. Vậy mỗi giây server đẩy xuống ${calc('50400 / 5 / 4', '2.520')} vị trí.

Đề này ghi nhiều gấp đôi đọc, ngược hẳn với bảng tin. Mỗi vị trí chỉ có một khách quan tâm, và bốn giây sau là cũ. Cache cho nhiều người hay CDN vì thế không giúp được gì. Giờ đào sâu nên dành cho đường đi của một vị trí, và cho việc vẽ nó ra màn hình.`],
      v: ['sum', { title: 'Đổi nhịp gửi thì được gì, mất gì?', in: [['Gửi mỗi', [1, 2, 4, 10, 30], 2, x => `${x} giây`], ['Khách đang xem', [.05, .2, .6, 1], 1, x => `${x * 100}%`]],
        out: (s, p) => [['Ghi vị trí', `${vn(20000 / s)}/giây`, C.cream], ['Đẩy cho khách', `${vn(50400 * p / s)}/giây`, C.cream], ['Giữa hai điểm', `${8 * s} m`, s > 4 ? C.coral : C.sage]],
        say: (s, p) => s >= 10 ? `Giữa hai điểm shipper đã chạy ${8 * s} m, qua mấy ngã rẽ. Nhịp này hợp với lúc không ai mở bản đồ.` : s < 4 ? 'Chấm khít hơn một chút, đổi lại server ghi gấp mấy lần. Khách khó mà thấy khác, vì đằng nào app cũng phải tự vẽ phần ở giữa hai điểm.' : p === .2 ? 'Đây là con số của đề bài. Redis trên máy đã đo ghi được hơn 100.000 vị trí mỗi giây, nên còn rất dư.' : p > .2 ? 'Nhiều khách mở bản đồ hơn thì chỉ phần đẩy xuống tăng lên. Số lần ghi vẫn thế, vì shipper không chạy thêm vòng nào.' : 'Ít người xem mà shipper vẫn gửi đều. Lúc này nên cho shipper gửi thưa lại để đỡ hao pin.' }] },
    { t: 'Từ túi áo shipper tới màn hình của khách', s: 'API và bản vẽ', g: 'm', src: ['ap-live2', 'do-redis', 'tinh'], d: [`
${grid('Việc|Gửi và nhận gì', [
  ['Shipper gửi', `«POST /me/positions» với một cụm điểm. Điểm nào cũng có giờ đo, toạ độ và độ sai. Server đáp lại số giây cho lần gửi kế tiếp (${to('chay-nen-6', 'chương 22')})`],
  ['Khách mở bản đồ', '«GET /orders/88/tracking» trả về vị trí cuối, tuyến đường sẽ đi và giờ tới'],
  ['Nhận tiếp', 'Kênh đang mở đẩy xuống từng điểm mới, và giờ tới khi nó đổi'],
  ['Khoá máy', 'Server đẩy giờ tới lên màn hình khoá, qua APNs hoặc FCM']], 'Bốn đường gửi nhận của phần theo dõi shipper')}

<p>Vị trí cuối của từng shipper nằm trong Redis (${to('o-gan-4', 'chương 29')}), còn điểm cũ được gom lại rồi ghi vào kho lịch sử. Server biết khách của đơn 88 đang nối vào máy nào, nên đẩy thẳng điểm mới sang máy đó (${to('trieu-ket-noi-3', 'chương 20')}).</p>

Server cũng là nơi kiểm quyền. Khách chỉ xem được shipper của đơn mình, và chỉ từ lúc lấy món tới lúc giao xong. Shipper đang ghé nhà người khác trước thì app chỉ ghi “đang giao một đơn gần đây”, để khỏi lộ nhà của khách kia.

Hỏi đường thì tốn hơn ghi vị trí rất nhiều, nên server không hỏi theo từng điểm. Nó giữ sẵn tuyến đường của đơn, và chỉ hỏi lại khi shipper chạy lệch khỏi tuyến đó.`],
      v: sys('Theo dõi đơn 88', 'rider api cache=Vị_trí_cuối / push gate=Giữ_kênh map=Tính_đường / . app .', 'rider-api api-cache api-push api-gate api-map gate-app push-app', {
        'Khách đang xem': [['Shipper gửi vị trí mới. Server xem người này có đúng là đang giữ đơn 88 không.', 'rider>api data vị trí', { hot: 'rider', dim: 'push' }], ['Vị trí mới đè lên vị trí cũ, kèm giờ đo của điện thoại.', 'api>cache data ghi đè', { hot: 'cache', dim: 'push' }], ['Vẫn còn trên tuyến đã vạch nên server không hỏi đường nữa. Điểm mới sang thẳng máy đang giữ kênh của khách.', 'api>gate data vị trí', { hot: 'gate', dim: 'push map' }], ['Khách nhận được điểm mới, chưa tới một giây sau khi điện thoại shipper đo xong.', 'gate>app data vị trí', { hot: 'app', dim: 'push map' }]],
        'Khách khoá máy': [['Không còn ai mở bản đồ, nên server dặn shipper một phút mới gửi một cụm.', 'api>rider ans 60 giây nữa', { hot: 'rider', dim: 'gate', cut: ['gate-app'] }], ['Shipper rẽ sang đường khác để tránh kẹt xe. Server hỏi lại đường, giờ tới đổi từ 12:15 thành 12:19.', 'api>map ask đường mới', { hot: 'map', dim: 'gate', cut: ['gate-app'] }], ['Giờ tới đổi bốn phút là đáng báo, nên server nhờ APNs hoặc FCM.', 'api>push ask 12:19', { hot: 'push', dim: 'gate', cut: ['gate-app'] }], ['Màn hình khoá đổi số. Máy không rung, vì khách chưa phải làm gì.', 'push>app data 12:19', { hot: 'app', dim: 'gate', cut: ['gate-app'] }]],
        'Shipper mất sóng': [['Shipper chui vào hầm xe. Điện thoại vẫn đo, và ghi từng điểm xuống máy.', 'rider>api bad mất sóng', { hot: 'rider', dim: 'push map', cut: ['rider-api'] }], ['Vị trí cuối trong Redis cũ dần. App của khách thấy điểm cuối đã quá mười giây nên cho chấm xám lại.', 'gate>app bad không có gì mới', { hot: 'app', dim: 'push map', cut: ['rider-api'] }], ['Có sóng lại, shipper gửi cả cụm 15 điểm.', 'rider>api data 15 điểm', { hot: 'api', dim: 'push map' }], ['Chỉ điểm mới nhất tới máy khách. Những điểm cũ ghi vào lịch sử, để sau này còn xem lại.', 'gate>app data điểm mới nhất', { hot: 'app', dim: 'push map' }]] }) },
    { t: 'Chấm chạy mượt dù bốn giây mới có một điểm', s: 'Vẽ chấm cho mượt', g: 'c', src: ['chay', 'tinh'], d: [`
Shipper chạy chừng 29 km/giờ, tức 8 m mỗi giây, nên trong bốn giây đi được ${calc('8 * 4', '32')} m. Có điểm nào app dời chấm tới điểm đó thì khách thấy chấm đứng im, rồi nhảy một phát qua cả căn nhà.

Cách làm quen thuộc là **cho chấm đi sau thực tế một nhịp**. Điểm mới tới thì app chưa nhảy theo, mà cho chấm trượt từ điểm trước tới điểm mới trong đúng bốn giây. Trượt xong cũng là lúc điểm kế tiếp về tới. Chấm lúc nào cũng trễ bốn giây, nhưng khách không nhận ra, vì trên màn hình đâu có gì để so.`, swift({ title: 'Vẽ lại vị trí của bốn giây trước', run: `giây 8: chấm ở 32 m
giây 9: chấm ở 40 m
giây 10: chấm ở 48 m
giây 12: chấm ở 64 m
giây 15: chấm ở 64 m` })`
// giờ đo tính bằng giây, toạ độ tính bằng mét
struct Fix {
  let time: Double
  let x: Double, y: Double
}

struct Dot {
  var fixes: [Fix] = []
  let delay = 4.0     // đi sau thực tế một nhịp

  func place(at now: Double) -> (x: Double, y: Double)? {
    let t = now - delay
    guard let b = fixes.firstIndex(where: { $0.time > t })
    else { return fixes.last.map { ($0.x, $0.y) } }
    guard b > 0 else { return (fixes[0].x, fixes[0].y) }
    let from = fixes[b - 1], to = fixes[b]
    let k = (t - from.time) / (to.time - from.time)
    return (from.x + (to.x - from.x) * k,
            from.y + (to.y - from.y) * k)
  }
}

var dot = Dot()
dot.fixes = [Fix(time: 0, x: 0, y: 0),
             Fix(time: 4, x: 32, y: 0),
             Fix(time: 8, x: 64, y: 0)]
for now in [8.0, 9, 10, 12, 15] {
  let p = dot.place(at: now)!
  print("giây \(Int(now)): chấm ở \(Int(p.x)) m")
}
`, `
App gọi «place» mỗi lần vẽ lại màn hình. Tới giây 15 không còn điểm nào mới hơn, nên chấm dừng ở điểm cuối cùng.

! Có người chữa độ trễ bằng cách đoán shipper sẽ đi tiếp theo hướng cũ. Đường thẳng thì đoán đúng, còn tới ngã rẽ thì chấm đâm thẳng vào nhà người ta rồi giật ngược lại. Với bản đồ giao hàng, trễ bốn giây dễ chịu hơn sai ba mươi mét.

@ Mất sóng quá mười giây thì chấm chuyển sang màu xám, kèm chữ “12 giây trước”. Khách hiểu là mạng đang chậm, chứ không tưởng shipper đang ngồi uống cà phê.`],
      v: ['drive', { title: 'Bốn giây mới có một điểm, vẽ chấm ra sao?', from: 6, modes: [
        { name: 'Nhảy theo điểm', how: 'jump', note: (t, off) => off < 4 ? 'Điểm mới vừa về nên chấm nằm đúng chỗ shipper. Kéo thêm vài giây nữa xem.' : `Chấm đứng im ở điểm cuối, còn shipper thật đã chạy trước ${off} m. Điểm sau về thì chấm lại nhảy.` },
        { name: 'Trượt tới điểm mới', how: 'slide', note: (t, off) => t < 8 ? 'App đợi có đủ hai điểm rồi mới bắt đầu trượt.' : `Chấm chạy đều, đi sau shipper thật chừng ${off} m. Khách đang xem lại đúng những gì diễn ra bốn giây trước.` },
        { name: 'Đoán đi tiếp', how: 'guess', note: (t, off, age, out) => out > 5 ? `Shipper đã rẽ mà app chưa biết, nên chấm đâm vào dãy nhà, lệch tới ${off} m. Điểm sau về thì nó giật ngược lại.` : off < 5 ? 'Đường đang thẳng nên đoán trúng, chấm trùng với shipper thật. Thử bấm Chạy cho tới khúc cua.' : `App đang đoán theo hướng cũ nên lệch ${off} m.` },
        { name: 'Mất sóng', how: 'slide', gap: [16, 33], note: (t, off, age) => t < 16 ? 'Đang chạy bình thường. Từ giây 16 shipper vào đoạn mất sóng.' : age > 10 ? `Chấm xám lại và nói rõ điểm này đo từ ${age} giây trước. App không tự nghĩ ra chỗ shipper đang đứng.` : t > 33 ? (t < 36 ? 'Vẫn đang đợi điểm mới.' : 'Có sóng lại. Quãng trống dài quá nên app đặt thẳng chấm vào chỗ mới, rồi chạy đều như cũ.') : 'Chưa quá mười giây nên app cứ để chấm trượt nốt rồi dừng ở điểm cuối.' }] }] },
    { t: 'Có điểm đo sai cả một dãy nhà', s: 'Lọc điểm sai', g: 'c', src: ['ap-corelocation', 'ap-saiso', 'and-saiso', 'chay'], d: [`
Điện thoại ước lượng vị trí từ vệ tinh, Wi-Fi và trạm sóng. Đứng giữa hai dãy nhà cao tầng hay dưới hầm xe, nó có thể sai cả trăm mét. Vẽ hết những điểm đó ra thì khách thấy shipper bay qua sông.

Mỗi điểm đo đều kèm một bán kính sai số tính bằng mét, là «horizontalAccuracy» trên iOS và «getAccuracy()» trên Android. iOS trả về số âm khi toạ độ không dùng được. Còn Android nói rõ con số này chỉ đúng khoảng 68% số lần, tức là cứ ba điểm thì một điểm sai nhiều hơn mức nó tự nhận. Vì vậy phải lọc thêm bằng lẽ thường:`, swift({ title: 'Ba lý do để bỏ một điểm', run: `giây 0: vẽ
giây 4: vẽ
giây 8: bỏ, quá nhoè
giây 12: vẽ
giây 16: bỏ, phải chạy 108 km/giờ
giây 8: bỏ, cũ hơn điểm đang vẽ
giây 20: vẽ` })`
struct Fix {
  let time: Double
  let x: Double, y: Double
  let error: Double     // máy tự nhận sai mấy mét
}

struct Filter {
  var last: Fix?

  mutating func check(_ f: Fix) -> String {
    if f.error < 0 || f.error > 50 { return "bỏ, quá nhoè" }
    if let p = last {
      let dt = f.time - p.time
      if dt <= 0 { return "bỏ, cũ hơn điểm đang vẽ" }
      let kmh = hypot(f.x - p.x, f.y - p.y) / dt * 3.6
      if kmh > 90 { return "bỏ, phải chạy \(Int(kmh)) km/giờ" }
    }
    last = f
    return "vẽ"
  }
}

var filter = Filter()
let fixes = [Fix(time: 0, x: 0, y: 0, error: 10),
             Fix(time: 4, x: 32, y: 3, error: 12),
             Fix(time: 8, x: 60, y: -70, error: 90),
             Fix(time: 12, x: 96, y: 4, error: 14),
             Fix(time: 16, x: 190, y: 80, error: 15),
             Fix(time: 8, x: 64, y: 1, error: 10),
             Fix(time: 20, x: 160, y: 2, error: 11)]
for f in fixes {
  print("giây \(Int(f.time)): \(filter.check(f))")
}
`, `
Xe thì phải chạy trên đường, nên bước cuối là kéo mỗi điểm về con đường gần nhất.

Việc lọc nên nằm ở server. Máy shipper cứ gửi điểm thô kèm độ sai, để khi cần đổi con số 50 hay 90 thì sửa một nơi, khỏi đợi shipper cập nhật app. Điểm thô vẫn được giữ lại, vì đó là bằng chứng khi có khiếu nại.

~ Bưu tá gọi về báo đang ở cách đây hai mươi cây số, trong khi năm phút trước còn đứng ngay đầu phố. Người trực nghe là biết báo nhầm, nên chưa vội sửa tấm bảng.

# App chỉ cần biết shipper đã tới quán hay chưa thì khỏi lọc cầu kỳ. Cứ xem ba điểm gần nhất, có hai điểm nằm trong vòng 100 m quanh quán là coi như đã tới.`],
      v: ['drive', { title: 'Mười một điểm đo của một cuốc giao', raw: [[.1, .4, 10], [-.2, -.6, 12], [.6, -5.6, 90], [.2, .5, 12], [-.5, .3, 14], [.7, -.3, 12], [9.4, 4.5, 15], [-.6, .2, 12], [.2, .6, 13], [-.2, -.6, 11], [.3, .5, 12]], modes: [
        { name: 'Vẽ hết', note: 'Hai điểm sai làm shipper bay qua mấy dãy nhà. Vòng tròn quanh mỗi điểm là mức sai mà máy tự nhận.' },
        { name: 'Bỏ điểm quá nhoè', keep: r => r <= 50, note: 'Bỏ được điểm mà máy tự nhận là sai tới 90 m. Còn một điểm nữa sai xa mà vòng tròn của nó lại rất nhỏ.' },
        { name: 'Bỏ thêm điểm nhảy xa', keep: (r, kmh) => r <= 50 && kmh <= 90, note: 'Muốn tới điểm kia thì xe phải chạy gần 100 km/giờ trong hẻm, nên nó cũng bị bỏ. Đường vẽ hơi run, vì điểm nào cũng lệch vài mét.' },
        { name: 'Kéo về đường', keep: (r, kmh) => r <= 50 && kmh <= 90, snap: 1, note: 'Kéo từng điểm về con đường gần nhất. Đường vẽ ra giờ dài gần bằng đường đi thật.' }] }] },
    { t: 'Báo giờ tới, và chỉ báo lại khi nó đổi nhiều', s: 'Giờ tới và khoá máy', g: 'm', src: ['ap-live', 'ap-live2', 'and-liveup', 'chay', 'tinh'], d: [`
Khách nhìn bản đồ vài giây, còn điều họ dựa vào để xuống sảnh là giờ tới. Server tính nó bằng cách cộng những đoạn còn lại, gồm món nấu xong, shipper tới quán, những nhà phải ghé trước, rồi mới tới nhà khách.

Hãy gửi **giờ tới** như 12:15, đừng gửi “còn 8 phút”. Số phút vừa gửi xong đã cũ, còn giờ tới thì máy khách tự đếm ngược được, kể cả lúc mất sóng. Và đừng đổi theo từng lần tính lại. Con số cứ nhảy 15, 16, 14 thì khách không còn tin nữa.`, swift({ title: 'Đổi từ hai phút mới báo', run: `báo khách 12:15
báo khách 12:19` })`
struct Arrival {
  var shown: Int?   // phút trong ngày, 735 là 12:15

  // trả về nil khi chưa đáng báo
  mutating func update(_ fresh: Int) -> Int? {
    if let shown, abs(fresh - shown) < 2 { return nil }
    shown = fresh
    return fresh
  }
}

var arrival = Arrival()
for fresh in [735, 736, 734, 735, 739, 740, 738] {
  if let t = arrival.update(fresh) {
    print("báo khách \(t / 60):\(t % 60)")
  }
}
`, `
Màn hình khoá cũng theo đúng quy tắc này. Live Activity trên iOS không tự gọi mạng và không nhận được vị trí, nên mọi thay đổi phải do server đẩy qua APNs. Số tin ưu tiên 10 mỗi giờ lại có hạn mức, vượt quá thì iOS có thể hãm bớt.

${grid('Chuyện xảy ra|Server làm gì', [
  ['Đã lấy món, hoặc sắp tới nơi', 'Đẩy ngay ở mức ưu tiên 10'],
  ['Giờ tới đổi từ hai phút', 'Đẩy ở mức 5, không tính vào hạn mức'],
  ['Shipper chạy thêm 30 m', 'Không đẩy']], 'Chuyện nào thì đẩy lên màn hình khoá, ở mức ưu tiên nào')}

Đẩy theo từng điểm thì giờ trưa là ${calc('50400 / 4', '12.600')} tin mỗi giây. Theo bảng trên, một đơn 30 phút chỉ cần chừng 8 tin, nên cả hệ thống còn ${calc('50400 * 8 / 1800', '224')} tin mỗi giây.

@ Tin nào cũng nên kèm «stale-date». Quá giờ đó mà chưa có tin mới thì Live Activity chuyển sang trạng thái cũ. Lúc ấy app hiện “đang đợi cập nhật”, thay vì để khách nhìn một giờ tới đã trôi qua. Android 16 có kiểu thông báo riêng cho việc này, tên là «ProgressStyle».`],
      v: strips('Giờ tới qua bảy lần tính lại', 'Server_tính Khách_thấy', {
        'Lần nào cũng báo': [['Bốn lần tính đầu chỉ lệch nhau một phút, mà khách đã thấy số đổi ba lần.', ['12:15 12:16 12:14 12:15', '12:15 !12:16 !12:14 !12:15'], [['Số lần khách thấy đổi', '3', 1]]], ['Shipper gặp kẹt xe. Lần đổi đáng nói nhất lại chìm giữa những lần đổi vặt.', ['12:15 12:16 12:14 12:15 12:19 12:20 12:18', '12:15 !12:16 !12:14 !12:15 !12:19 !12:20 !12:18'], [['Số lần khách thấy đổi', '6', 1]]]],
        'Đổi hai phút mới báo': [['Lệch một phút thì khách không cần biết. Màn hình đứng yên ở 12:15.', ['12:15 12:16 12:14 12:15', '12:15 12:15 12:15 12:15'], [['Số lần khách thấy đổi', '0']]], ['Kẹt xe làm trễ bốn phút. Khách thấy đúng một lần đổi, và lần đó đáng để ý.', ['12:15 12:16 12:14 12:15 12:19 12:20 12:18', '12:15 12:15 12:15 12:15 +12:19 12:19 12:19'], [['Số lần khách thấy đổi', '1']]]] }) },
    { t: 'Chấm bản vẽ, và những câu người ta hỏi thêm', s: 'Chấm và hỏi thêm', g: 'q', src: ['do-redis', 'ap-vitri', 'tinh'], d: [`
Che cột giữa lại rồi thử trả lời trước:

${grid('Người hỏi nói|Ý chính nên có|Xem lại', [
  ['“Lớn gấp 20 lần thì sao?”', 'Thành 100.000 lần ghi mỗi giây, sát sức của một máy Redis. Chia theo thành phố, vì tìm shipper ở gần cũng chỉ hỏi trong một thành phố', to('chia-du-lieu-2', 'chương 27')],
  ['“Hai mươi người cùng chờ một đơn?”', 'Vị trí vẫn ghi một lần. Máy giữ kênh tự chia ra cho cả nhóm', to('trieu-ket-noi-3', 'chương 20')],
  ['“Shipper dùng app giả vị trí?”', 'Không tin hẳn điện thoại. So với tốc độ hợp lý và với giờ quán bấm “đã đưa món”, rồi xem lại những ai lệch nhiều lần', to('bao-mat-2', 'chương 41')],
  ['“Shipper ngại bị theo dõi?”', 'Chỉ lấy vị trí trong ca làm. Chỉ khách của đơn đang giao được xem, và xoá sau 30 ngày', to('bao-mat-6', 'chương 41')]], 'Bốn câu hỏi thêm về theo dõi shipper, ý trả lời và chương xem lại')}

Người ở mức mid thường dừng lại khi vị trí đã tới được máy khách. Mức senior kể được lúc mất sóng, lúc điểm đo sai, và giải thích vì sao chấm nên đi trễ một nhịp. Mức staff thì hỏi ngược lại một câu. Khách cần cái bản đồ, hay cần một giờ tới đáng tin? Hai việc này tốn công khác hẳn nhau, và giờ tới có khi đáng làm trước.`],
      v: examSheet('ban-do', [
        ['Đường đi của một vị trí', ['Chỉ nói “server gửi vị trí cho app”.', 'Có gửi, có lưu, có kênh đẩy xuống.', 'Tính được số lần ghi và số tin đẩy, nói được vì sao cache không giúp gì.', 'Nói thêm được nhịp gửi đổi theo lúc có người xem, lúc mất sóng, và ai được phép xem.']],
        ['Chấm trên bản đồ', ['Có điểm mới thì dời chấm.', 'Biết chấm sẽ nhảy và có nhắc tới việc cho nó trượt.', 'Cho chấm đi sau một nhịp, bỏ điểm nhoè và điểm nhảy xa.', 'Diễn được lúc mất sóng và lúc rẽ, nói được vì sao nên lọc ở server.']],
        ['Giờ tới và lúc khoá máy', ['Chưa nhắc tới.', 'Gửi số phút còn lại sau mỗi lần tính.', 'Gửi giờ tới, chỉ báo khi đổi đáng kể, có phần màn hình khoá.', 'Nói thêm được hạn mức đẩy, dữ liệu quá cũ và những nhà phải ghé trước.']]],
        ['Vẽ lại sau ba ngày, bắt đầu từ chiếc điện thoại của shipper rồi đi dần tới màn hình của khách.', 'Khung đã đúng. Thử kể lại cảnh shipper chui xuống hầm xe hai phút, và nói cả ba chiếc máy làm gì.', 'Rất tốt. Thử thêm yêu cầu khách chạm lên bản đồ để chỉ chỗ đón, xem bản vẽ phải đổi ra sao.']) }],
  quiz: [
    { q: 'Khách kêu chấm shipper cứ đứng im vài giây rồi nhảy sang con phố khác. Một bạn đề nghị gửi vị trí mỗi giây một lần cho mượt. Bạn chọn cách nào?', a: ['Giữ nhịp 4 giây, app cho chấm trượt dần tới điểm mới', 'Gửi mỗi giây một lần, vì điểm càng dày thì chấm càng mượt', 'Giữ nhịp 4 giây, app đoán trước hướng shipper sẽ đi tiếp'], c: 0, g: 1, at: 4, w: 'Gửi dày gấp bốn thì server ghi gấp bốn, mà chấm vẫn nhảy từng đoạn 8 m. Muốn mượt thì app phải tự vẽ phần ở giữa hai điểm. Đoán trước thì sai ngay ở ngã rẽ đầu tiên.' },
    { q: 'Shipper chui qua một đoạn hầm, ra ngoài có sóng thì app gửi một cụm 15 điểm. Trên máy khách, chấm chạy ngược về đầu hầm rồi mới chạy tới. Lỗi nằm ở đâu?', a: ['App của shipper vẫn đo vị trí trong lúc mất sóng', 'Kênh tới máy khách bị đứt nên các tin đảo lộn thứ tự', 'Server đẩy cho khách cả những điểm đo trước điểm đang vẽ'], c: 2, g: 1, at: 5, w: 'Trên bản đồ thì chỉ điểm mới nhất có ích, điểm nào đo trước điểm đang vẽ thì bỏ qua. Cả cụm vẫn được ghi vào lịch sử, để xem lại đường đi cho đủ.' },
    { q: 'Mười phút đầu, giờ tới trên màn hình khoá đổi rất đều. Sau đó nó gần như đứng yên, dù server vẫn tính lại đều đặn. Nhật ký cho thấy cứ có điểm mới là server gửi một tin ưu tiên 10. Bạn nghi điều gì trước?', a: ['Live Activity chỉ sống được mười phút rồi tự dừng', 'iOS đang hãm bớt tin vì app đã dùng quá hạn mức', 'Khách đã tắt thông báo của app trong lúc chờ đơn'], c: 1, g: 2, at: 6, w: 'Tin ưu tiên 10 nào cũng tính vào hạn mức mỗi giờ, mà bốn giây một tin thì hết rất nhanh. Mức 10 nên để dành cho lúc sắp tới nơi, những lần đổi nhỏ thì gửi mức 5. Live Activity sống được tới tám giờ.' },
    { q: 'Người hỏi nói: “Shipper chạy vào hầm xe hai phút, không có sóng. Kể cho anh nghe điện thoại shipper, server và điện thoại khách làm gì trong hai phút đó, rồi lúc có sóng lại.”', g: 0, at: 3, own: 'Điện thoại shipper vẫn đo và ghi điểm xuống máy, gửi chưa được thì để trong hàng chờ. Server không nhận được gì nên vị trí cuối trong Redis cũ dần, và quá 30 giây thì nó không giao thêm đơn cho shipper này. Máy khách cho chấm trượt tới điểm cuối rồi dừng, quá mười giây thì chấm xám lại, kèm chữ cho biết điểm này đo lúc nào. Giờ tới vẫn hiện được vì nó là một mốc giờ, không phải số phút. Có sóng lại, shipper gửi cả cụm. Điểm mới nhất lên bản đồ ngay, điểm cũ chỉ vào lịch sử, và server tính lại giờ tới một lần.' },
    { q: 'Hệ thống giao đơn cho shipper gần quán nhất, tính theo đường chim bay. Đơn nào gần bờ sông cũng trễ. Hỏi đường cho cả nghìn shipper quanh đó thì server chịu không nổi. Bạn sửa thế nào?', old: 'o-gan', at: 5, a: ['Lọc ra 20 người gần nhất rồi mới hỏi đường cho 20 người đó', 'Nhân khoảng cách chim bay với 1,5 rồi vẫn xếp như trước đây', 'Chia bản đồ thành ô nhỏ hơn để tính khoảng cách cho thật khít'], c: 0, w: 'Lượt đầu lọc cho rẻ, lượt sau mới hỏi câu đắt. Nhân với 1,5 thì thứ tự không đổi gì cả, và ô nhỏ tới mấy cũng không biết giữa hai người có một con sông.' }]
}
,
{
  id: 'voucher', name: 'Thiết kế đợt bán voucher giờ trưa', sum: 'Đúng 12 giờ mở bán 10.000 voucher, cả triệu người cùng bấm. Phải bán cho đủ, không bán lố, và nói sớm với 99 trên 100 người là họ hụt.',
  goals: ['Chỉ ra nút thắt thật của một đợt bán dồn, rồi dùng phòng chờ để dàn người ra theo sức của server', 'Bán đúng số lượng, mỗi người một cái, kể cả khi khách giữ chỗ rồi bỏ đi', 'Thiết kế màn hình đợi và lúc bán hết sao cho cả triệu máy không cùng gọi lại server'],
  mine: 'Tìm xem app của bạn có lúc nào mà rất nhiều người cùng làm một việc trong một phút không, như giờ mở bán, giờ có kết quả, hay lúc gửi push cho mọi người. Ước lượng số lời gọi trong mười giây đầu, rồi so với sức của server.',
  steps: [
    { t: 'Đề bài, rồi bấm giờ 45 phút', s: 'Đề bài', g: 'q', src: ['msd-de', 'hi-de'], d: [`
**“Đúng 12 giờ trưa thứ sáu, app bán 10.000 voucher. Voucher giảm 200.000 đồng mà chỉ bán giá 10.000 đồng, mỗi người một cái. Phòng marketing đoán có một triệu người chờ sẵn. Em thiết kế sao cho không bán lố, app không sập, và người mua hụt cũng không quá bực.”**

Bấm đồng hồ rồi vẽ. Đề này nghe là ai cũng nghĩ ngay tới chuyện database bị tranh nhau. Trước khi đào vào đó, bạn hãy tính hai con số. Một là database mất bao lâu để trừ xong 10.000 lần. Hai là có bao nhiêu lời gọi tới server trong mười giây đầu tiên.

Tính xong hai số đó, bạn sẽ biết nên dành mười tám phút đào sâu cho phần nào.

! Câu cuối của đề, về người mua hụt, cũng là một yêu cầu. Họ đông gấp chín mươi chín lần người mua được, nên màn hình của họ mới là màn hình chính.`],
      v: examClock('voucher') },
    { t: 'Bán hết trong hai giây, còn cả triệu người đứng ngoài', s: 'Yêu cầu và con số', g: 'm', src: ['do-pg', 'tinh'], d: [`
${grid('Bạn hỏi|Người hỏi đáp|Bản vẽ đổi ra sao', [
  ['Được bán lố vài cái không?', 'Không, một cái cũng không', 'Con số cuối cùng nằm ở database'],
  ['Ai bấm trước thì được trước à?', 'Không cần, miễn là công bằng', 'Bốc số ngẫu nhiên được, bot bấm nhanh cũng vô ích'],
  ['Giữ chỗ bao lâu để trả tiền?', 'Năm phút', 'Phải có cách trả voucher lại cho đợt bán'],
  ['Phần đặt món có được chậm không?', 'Không, đang giờ trưa', 'Chạy trên server và database riêng']], 'Bốn câu hỏi về đợt bán voucher, câu trả lời và ảnh hưởng tới bản vẽ')}

Trên máy đã đo ở chương 23, khi mọi người cùng tranh một dòng thì mỗi giây vẫn ghi tên và trừ được 4.908 lần. Bán 10.000 cái mất chừng ${calc('10000 / 4908', '2')} giây.

Còn ở ngoài cửa thì khác. Một triệu người, mỗi người bấm ba lần trong mười giây đầu, là ${calc('1e6 * 3 / 10', '300.000')} lời gọi mỗi giây. Mười hai server của app chịu được 4.800, tức là đông gấp ${calc('300000 / 4800', '62,5')} lần.

Vậy nút thắt là đám đông trước cửa, không phải câu trừ voucher. Chia nhỏ dòng voucher cho ghi nhanh hơn thì cũng chỉ rút hai giây xuống còn một giây, trong khi app vẫn sập.`],
      v: ['sum', { title: 'Nghẽn ở đâu trước?', in: [['Người chờ', [1e4, 1e5, 1e6, 1e7], 2, x => x < 1e6 ? `${vn(x / 1e3)} nghìn` : `${vn(x / 1e6)} triệu`], ['Voucher', [1e3, 1e4, 1e5], 1]],
        out: (n, k) => [['Lời gọi lúc mở', `${vn(n * 3 / 10)}/giây`, n * 3 / 10 > 4800 ? C.coral : C.sage], ['Database bán hết', k / 4908 < 1 ? 'dưới 1 giây' : `sau ${vn(Math.round(k / 4908))} giây`, C.sage], ['Người mua hụt', n <= k ? 'không ai' : `${String(Math.round((1 - k / n) * 1000) / 10).replace('.', ',')}%`]],
        say: (n, k) => n * 3 / 10 <= 4800 ? 'Ít người thế này thì mười hai server vẫn đỡ được. Bán như một món hàng bình thường, khỏi cần phòng chờ.' : n <= k ? 'Ai cũng mua được mà server vẫn nghẽn, vì mọi người cùng bấm trong mười giây.' : `Database chỉ bận trong chốc lát. Lời gọi ngoài cửa thì gấp ${vn(n * 3 / 10 / 4800)} lần sức của mười hai server.` }] },
    { t: 'Phòng chờ đứng trước, server bán đứng sau', s: 'API và bản vẽ', g: 'm', src: ['cf-cho', 'cf-cho2', 'tinh'], d: [`
${grid('Việc|Gửi và nhận gì', [
  ['Xem trước', '«GET /sales/9» trả về nội dung, giờ mở bán và giờ của server. Nằm ở CDN'],
  ['Lấy số', '«POST /sales/9/ticket» trả về số của khách, có chữ ký của server. Gọi lại thì vẫn là số đó'],
  ['Đợi tới lượt', '«GET /sales/9/now» trả về hai con số chung cho mọi người, là cửa đang mở tới số nào và còn mấy voucher. Cũng nằm ở CDN'],
  ['Mua', '«POST /sales/9/claims» gửi số kèm khoá chống trùng, nhận về hạn trả tiền']], 'Bốn lời gọi của một đợt bán voucher')}

**Phòng chờ** (waiting room) là một lớp mỏng đứng trước server bán hàng. Nó phát số, mở cửa dần cho từng nhóm, và chặn người chưa tới lượt. Cloudflare có sẵn dịch vụ này, ra đời từ hồi các trang đăng ký tiêm phòng Covid liên tục bị sập.

Hai server dành riêng cho đợt bán nhận được 800 lời gọi mỗi giây, mỗi người mua cần hai lời gọi. Vậy mỗi giây cho vào ${calc('800 / 2', '400')} người, và bán hết sau ${calc('10000 / 400', '25')} giây. Người mua thấy nhanh như nhau, còn server thì làm việc đều đều từ đầu tới cuối.

Phần bán chạy tách khỏi phần đặt món, có server và database riêng. Có trục trặc thì chỉ hỏng đợt voucher, còn bữa trưa của hai triệu khách vẫn bình thường.`], new: { 'phòng chờ, waiting room': 'Lớp đứng trước một hệ thống sắp quá tải. Nó phát số cho người tới, rồi cho vào từng nhóm vừa sức của phần bên trong.' },
      v: sys('Từ lúc xem trước tới lúc mua', 'app gate=Phòng_chờ api=Server_bán / cdn pay db', 'app-gate gate-api api-db api-pay app-cdn gate-cdn', {
        'Trước 12 giờ': [['Khách vào sớm. Trang bán và giờ mở bán đều nằm ở CDN, nên server chưa phải làm gì.', 'cdn>app ans trang bán', { hot: 'cdn', dim: 'api db pay' }], ['App xin số trong mười phút trước giờ bán. Xin sớm hay muộn cũng như nhau, vì số không đi theo thứ tự tới.', 'app>gate ask xin số', { hot: 'gate', dim: 'api db pay' }], ['Khách được số 950. Phòng chờ không ghi lại điều đó ở đâu cả.', 'gate>app ans số 950', { hot: 'app', dim: 'api db pay' }]],
        'Đúng 12 giờ': [['Mỗi giây cửa mở thêm 400 số, và phòng chờ báo con số mới cho CDN.', 'gate>cdn data mở tới 1.200', { hot: 'cdn', dim: 'api db pay' }], ['Cả triệu máy hỏi cùng một câu nên CDN trả lời hết. Số 950 thấy mình đã được vào.', 'cdn>app ans mở tới 1.200', { hot: 'app', dim: 'api db pay' }], ['Khách bấm Mua. Phòng chờ xem chữ ký và con số, rồi mới cho đi tiếp.', 'app>gate ask mua, số 950', { hot: 'gate', dim: 'db pay' }], ['Server giữ cho khách một voucher trong năm phút.', 'api>db ask giữ 1 cái', { hot: 'db' }], ['Giữ được rồi mới tới lúc thu tiền.', 'api>pay ask 10.000 đồng', { hot: 'pay' }]],
        'Đã bán hết': [['Voucher cuối cùng đã có người giữ.', 'db>api ans còn 0', { hot: 'db', dim: 'pay' }], ['Phòng chờ đóng cửa và báo cho CDN.', 'gate>cdn data đã hết', { hot: 'gate cdn', dim: 'pay' }], ['Một hai giây sau, cả triệu máy đều biết mà không ai phải gọi tới server bán.', 'cdn>app ans đã hết', { hot: 'app', dim: 'api db pay' }]] }) },
    { t: 'Phát số ngẫu nhiên, rồi mở cửa dần', s: 'Phòng chờ', g: 'c', src: ['cf-cho2', 'chay', 'tinh'], d: [`
Xếp hàng theo thứ tự tới nghe thì công bằng, nhưng lại bất lợi cho người mạng chậm và có lợi cho bot. Nó còn bắt server nhớ một triệu người theo đúng thứ tự.

Cách nhẹ hơn là **bốc số**. Số của mỗi khách được tính ra từ mã khách, mã đợt bán và một khoá bí mật. Cùng một khách thì tính lại lần nào cũng ra số đó, nên server không phải cất gì, và mở năm máy cũng không được năm số. Tới giờ bán, mỗi giây cửa mở thêm 400 số:`, swift({ title: 'Một triệu người, mỗi giây vào khoảng 400', run: `khách 7 hỏi: 169666
khách 7 hỏi lại: 169666
mở tới số 400: 399 người vào
mở tới số 800: 793 người vào
mở tới số 1200: 1185 người vào` })`
// cùng một khách thì lần nào cũng ra cùng một số
func number(of customer: Int, sale: Int) -> Int {
  let secret = "chỉ server biết"
  let hash = scramble("\(secret)|\(sale)|\(customer)")
  return Int(hash % 1_000_000)
}

print("khách 7 hỏi:", number(of: 7, sale: 9))
print("khách 7 hỏi lại:", number(of: 7, sale: 9))

let all = (1...1_000_000).map { number(of: $0, sale: 9) }
for second in 1...3 {
  let open = second * 400
  let inside = all.count { $0 < open }
  print("mở tới số \(open): \(inside) người vào")
}
`, `
Mỗi giây có xấp xỉ 400 người vào mà không ai phải đếm. App cũng không hỏi “tới lượt tôi chưa”. Nó tải về một con số chung cho mọi người, rồi tự so với số của mình. Câu trả lời giống nhau nên CDN trả giúp được hết. Một triệu máy hỏi 5 giây một lần là ${calc('1e6 / 5', '200.000')} lời gọi mỗi giây tới CDN, còn phòng chờ thì mỗi giây chỉ ghi một con số.

Ai tới sau 12 giờ thì cộng thêm một triệu vào số của họ, để không chen lên trước người đã đợi sẵn. Phòng chờ của Cloudflare cũng tránh theo dõi từng người, họ gom những ai tới trong cùng một phút thành một nhóm.

~ Ngày phát tem kỷ niệm, bưu cục cho mọi người bốc số trong nửa tiếng trước giờ mở. Bảng điện chỉ ghi “đang phục vụ tới số 1.200”. Ai cũng nhìn chung một tấm bảng, chứ không chen lên quầy hỏi tới lượt mình chưa.`],
      v: strips('Số của bảy khách, từ nhỏ tới lớn', 'Số_đã_bốc Cửa_mở_tới', [
        ['12:00:00, cửa chưa mở. Bảy người cầm bảy con số bốc được từ trước, và cùng nhìn con số ở hàng dưới.', ['120 377 950 1180 1950 2300 8700', '0'], [['Đã vào', '0 người'], ['Voucher còn', '10.000']]],
        ['Một giây sau, cửa mở tới số 400. Hai người đầu tự thấy mình được vào.', ['[120 377] 950 1180 1950 2300 8700', '+400'], [['Đã vào', '2 người'], ['Voucher còn', '9.600']]],
        ['Giây thứ ba, cửa mở tới 1.200. Không ai phải gọi server để hỏi xem đã tới lượt chưa.', ['[120 377 950 1180] 1950 2300 8700', '+1200'], [['Đã vào', '4 người'], ['Voucher còn', '8.800']]],
        ['Giây thứ sáu, cửa mở tới 2.400. Người mang số 8.700 còn phải đợi chừng 16 giây.', ['[120 377 950 1180 1950 2300] 8700', '+2400'], [['Đã vào', '6 người'], ['Voucher còn', '7.600']]]]) },
    { t: 'Giữ một voucher trong năm phút, mỗi người một cái', s: 'Không bán lố', g: 'c', src: ['do-pg', 'pg-mvcc', 'chay'], d: [`
Bên trong cửa thì mọi thứ quay về hai việc đã quen. Trừ số lượng bằng câu có điều kiện, và ghi tên khách với khoá chính là cặp (đợt bán, khách). Ở đây chỉ còn một voucher mà có hai người cùng mua:`, pg({ title: 'Voucher cuối cùng', run: `A: BEGIN
A: INSERT 0 1
A: UPDATE 1
B: BEGIN
B: INSERT 0 1
B: đang đợi
A: COMMIT
B: UPDATE 0
B: ROLLBACK
B: INSERT 0 0
B: 7
B: 0` })`
CREATE TABLE sales(id int PRIMARY KEY, remaining int);
CREATE TABLE claims(
  sale int, customer int, until timestamptz,
  PRIMARY KEY (sale, customer));
INSERT INTO sales VALUES (9, 1);

-- máy A
-- khách 7 mua
BEGIN;
INSERT INTO claims
  VALUES (9, 7, now() + interval '5 min')
  ON CONFLICT DO NOTHING;
UPDATE sales SET remaining = remaining - 1
  WHERE id = 9 AND remaining > 0;
-- máy B
-- khách 8 cũng mua
BEGIN;
INSERT INTO claims
  VALUES (9, 8, now() + interval '5 min')
  ON CONFLICT DO NOTHING;
UPDATE sales SET remaining = remaining - 1
  WHERE id = 9 AND remaining > 0;
-- máy A
COMMIT;
-- máy B
-- sửa được 0 dòng là đã hết, nên bỏ cả tên
ROLLBACK;
-- khách 7 bấm lần nữa
INSERT INTO claims
  VALUES (9, 7, now() + interval '5 min')
  ON CONFLICT DO NOTHING;
SELECT customer FROM claims;
SELECT remaining FROM sales;
`, `
Khách 8 nhận “đã hết”. Khách 7 bấm lại thì ghi được 0 dòng, nên server trả về đúng voucher đang giữ cho người đó.

Câu trừ nằm cuối cùng, vì từ lúc trừ tới lúc commit thì mọi người khác phải đợi. Với 64 người cùng bấm, mỗi giây bán được 4.908 cái. Giữ khoá thêm đúng 5 ms là chỉ còn 165 cái mỗi giây.

! Vì vậy đừng gọi cổng thanh toán giữa transaction này. Giữ voucher, commit, rồi mới thu tiền. Quá năm phút chưa trả thì một việc chạy định kỳ xoá tên và cộng voucher trở lại.

# Voucher phát thoải mái, ai bấm cũng có, thì không có gì để trừ. Ghi tên khách lại rồi kiểm lúc dùng là đủ.`],
      v: ['cols', { title: '64 người cùng bấm mua', x: 'Cách làm', at: 1, show: v => `${vn(v)}/giây`, list: [['Đợi 5 ms', 165], ['Ghi tên, trừ', 4908], ['Chỉ trừ', 5439], ['Chia 10 dòng', 17066]],
        note: (n, v, i) => ['Trừ xong mà chưa commit ngay, còn đợi một việc khác mất 5 ms. Mọi người xếp thành một hàng, và mỗi người mất gần 0,4 giây.', 'Cách đang dùng ở bài này. 10.000 voucher hết trong hai giây, nhanh hơn nhiều so với mức cần.', 'Bỏ phần ghi tên thì nhanh hơn một chút, nhưng một người mua được nhiều cái.', 'Cất voucher thành mười dòng, mỗi lần chọn đại một dòng. Nhanh gấp ba, đổi lại lúc gần hết phải tìm xem dòng nào còn.'][i] }] },
    { t: 'Màn hình cho người mua được và cho người hụt', s: 'Phần trong app', g: 'm', src: ['ow-flow', 'and-net', 'tinh'], d: [`
Đợt bán này có 990.000 người sẽ hụt. Phần việc của app là để họ biết sớm, và không làm server khổ thêm vì họ.

- **Đồng hồ đếm ngược** lấy giờ server một lần, rồi đếm bằng đồng hồ chỉ đi tới. Chỉnh giờ điện thoại cũng không mở được cửa sớm hơn.
- **Hỏi lại thưa hay dày** tuỳ còn cách bao xa. Còn 9.000 số thì nửa quãng đường nữa mới hỏi lại, sắp tới lượt thì mỗi giây một lần. Cộng thêm một chút ngẫu nhiên để các máy không hỏi cùng lúc.
- **Nút Mua** chỉ sáng khi số của khách nhỏ hơn số đang mở. Bấm rồi thì khoá lại cho tới khi có câu trả lời.
- **Thoát app giữa chừng** cũng không mất chỗ, vì số được tính ra từ mã khách. Sắp tới lượt thì có thể nhắc bằng push.
- **Bán hết** thì nói ngay là hết lúc mấy giờ, và ngừng hỏi lại. Có người bỏ không trả tiền thì vài phút sau sẽ dư ra một ít, nên hãy cho khách bấm “báo tôi nếu còn”.

@ Không tải được con số chung thì app giữ nguyên số cũ và ghi “đang kết nối lại”, chứ đừng tự mở nút Mua. Phòng chờ có sập thì cũng chỉ mất đợt voucher, còn tab đặt món vẫn chạy bình thường.`],
      v: ['tabs', { title: 'App làm gì ở từng lúc', tabs: [
        { name: 'Trước 12 giờ', s: { 'Màn hình': 'còn 02:10', 'App gọi': 'không gọi gì', 'Thoát app': 'không sao' }, n: 'Số đã lấy xong từ trước, nên hai phút cuối app không gọi gì nữa. Đây là lúc yên tĩnh nhất của server, dù một triệu người đang nhìn màn hình.' },
        { name: 'Đang đợi', s: { 'Màn hình': 'còn 3.100 số', 'App gọi': 'CDN, 4 giây', 'Thoát app': 'vẫn giữ số' }, n: 'Còn 3.100 số, mỗi giây mở 400, tức là chừng 8 giây nữa. App đợi 4 giây rồi mới hỏi lại CDN.' },
        { name: 'Tới lượt', s: { 'Màn hình': 'nút Mua sáng', 'App gọi': 'server, 1 lần', 'Thoát app': 'vào lại vẫn được' }, n: 'Khách bấm Mua, app gửi số và khoá chống trùng. Mạng rớt thì gửi lại đúng khoá đó.' },
        { name: 'Đang giữ', s: { 'Màn hình': 'trả tiền 04:59', 'App gọi': 'cổng thanh toán', 'Thoát app': 'giữ 5 phút' }, n: 'Voucher đã là của khách trong năm phút. App đếm ngược theo hạn mà server trả về.' },
        { name: 'Bán hết', s: { 'Màn hình': 'hết lúc 12:00:25', 'App gọi': 'ngừng hỏi', 'Thoát app': 'không sao' }, n: 'Ai cũng biết tin trong một hai giây. Màn hình nói thẳng là đã hết, kèm một lời mời khác cho bữa trưa.' }] }] },
    { t: 'Chấm bản vẽ, và những câu người ta hỏi thêm', s: 'Chấm và hỏi thêm', g: 'q', src: ['ow-flow', 'do-pg', 'tinh'], d: [`
Che cột giữa lại rồi thử trả lời trước:

${grid('Người hỏi nói|Ý chính nên có|Xem lại', [
  ['“Bot gom hết thì sao?”', 'Số bốc ngẫu nhiên nên bấm nhanh không có lợi. Phần còn lại là chặn nhiều tài khoản, bằng cách đòi máy thật, tài khoản có đơn cũ, và mỗi máy một cái', to('bao-mat-4', 'chương 41')],
  ['“Bán 100.000 cái thì sao?”', `Một dòng vẫn đủ, chừng ${calc('100000 / 4908', '20')} giây. Muốn nhanh hơn thì chia thành mười dòng`, to('chia-du-lieu-4', 'chương 27')],
  ['“Database chết ngay phút đầu?”', 'Giữ nguyên con số đang mở, coi như cửa tạm dừng. Mọi người đang đợi sẵn nên không ai thấy lỗi. Bản sao lên thay thì mở tiếp', to('ban-sao-5', 'chương 25')],
  ['“Khách trả tiền trễ mất rồi?”', 'Trước khi trừ tiền thì gia hạn giữ chỗ. Gia hạn không được thì không trừ', to('tranh-nhau-6', 'chương 34')]], 'Bốn câu hỏi thêm về đợt bán voucher, ý trả lời và chương xem lại')}

Mức mid giữ được cho khỏi bán lố. Mức senior tính ra database bán xong trong hai giây, nên dồn công cho cánh cửa. Mức staff thì hỏi một câu không nằm trên bản vẽ. Sao lại bán đúng 12 giờ trưa, khi cả hệ thống đang bận nhất trong ngày? Dời sang ba giờ chiều, hoặc cho đăng ký từ hôm trước rồi bốc thăm, thì phần lớn những khối vừa vẽ đều không cần nữa.`],
      v: examSheet('voucher', [
        ['Tìm đúng nút thắt', ['Lao vào chuyện khoá dòng trong database.', 'Có nói sẽ rất đông, nhưng không có con số.', 'Tính cả hai con số, và chỉ ra cánh cửa mới là nơi nghẽn.', 'Nói thêm được cách tách khỏi phần đặt món, và gợi ý đổi giờ bán.']],
        ['Phòng chờ', ['Không có, ai cũng gọi thẳng vào server.', 'Có hàng đợi, app hỏi server xem tới lượt chưa.', 'Mở cửa theo sức của server, câu trả lời chung nằm ở CDN.', 'Nói thêm được số ngẫu nhiên có chữ ký, người tới muộn và lúc phòng chờ hỏng.']],
        ['Bán đúng số lượng', ['Đọc số còn lại rồi mới trừ.', 'Trừ bằng câu có điều kiện.', 'Mỗi người một cái, giữ chỗ có hạn, thu tiền sau khi đã giữ.', 'Nói được khoá bị giữ bao lâu, voucher quay lại ra sao, trả tiền trễ thì thế nào.']]],
        ['Làm lại sau ba ngày, và lần này tính hai con số ở đề bài trước khi vẽ khối nào.', 'Đã thấy đúng nút thắt. Thử kể lại bước 4 mà không nhìn bài, nhất là phần vì sao CDN trả lời giúp được.', 'Rất tốt. Thử đổi đề thành bán vé có số ghế, rồi so với bài tập cuối chương.']) }],
  quiz: [
    { q: 'Đợt trước app sập ngay lúc 12 giờ, dù database chỉ dùng một phần mười sức. Đội định cất voucher thành mười dòng để ghi nhanh hơn. Đợt sau sẽ ra sao?', a: ['Vẫn sập, vì nghẽn ở lượng lời gọi đổ vào server', 'Qua được, vì mười dòng thì ghi được nhanh gấp ba', 'Bán lố, vì mỗi dòng tự đếm phần của riêng mình'], c: 0, g: 0, at: 2, w: 'Database còn chín phần mười sức nghĩa là phần lớn lời gọi chưa tới được đó. Ghi nhanh hơn chỉ rút hai giây xuống còn một giây. Phải giảm số người vào cùng một lúc.' },
    { q: 'Phòng chờ phát số cho từng người, app gọi «GET /queue/{số}» mỗi giây để hỏi tới lượt chưa. Một triệu người đợi thì chính phòng chờ sập. Nên sửa thế nào?', a: ['Mở kênh WebSocket để server báo cho từng người khi tới lượt', 'Để CDN trả một con số chung, app tự so với số của mình', 'Cho app hỏi thưa ra, mười giây một lần thay cho một giây'], c: 1, g: 2, at: 4, w: 'Hỏi thưa ra mười giây thì vẫn là 100.000 lời gọi mỗi giây. Một triệu kênh thì phải nuôi cả dàn máy chỉ để báo đúng một tin. Con số “đang mở tới đâu” giống nhau với mọi người, nên một bản ở CDN là đủ cho tất cả.' },
    { q: 'Server trừ voucher, gọi cổng thanh toán, trả tiền xong mới commit, để chắc chắn có tiền mới mất voucher. Thử với 64 người cùng bấm thì mỗi giây chỉ bán được vài cái. Vì sao?', a: ['Cổng thanh toán chỉ nhận được vài lời gọi trong mỗi giây', 'Database phải ghi mọi lần trả tiền xuống ổ đĩa rồi mới đi tiếp', 'Ai cũng phải đợi người trước trả tiền xong mới trừ được'], c: 2, g: 1, at: 5, w: 'Cả 64 người cùng sửa một dòng, mà dòng đó bị khoá suốt lúc gọi cổng thanh toán. Hãy giữ voucher rồi commit ngay, ghi rõ giữ tới mấy giờ, sau đó mới thu tiền.' },
    { q: 'Người hỏi nói: “Còn 990.000 người không mua được. Em làm gì cho họ?”', g: 2, at: 6, own: 'Điều họ cần nhất là biết sớm. Số voucher còn lại nằm chung trong câu trả lời ở CDN, nên một hai giây sau khi hết là mọi máy đều biết, không ai phải gọi server. App nói thẳng là đã hết lúc mấy giờ, dừng đồng hồ và ngừng hỏi lại. Sẽ có người giữ chỗ mà không trả tiền, nên tôi để nút “báo tôi nếu còn”. Voucher quay lại thì server mở cửa thêm cho đúng những số kế tiếp trong danh sách này, và nhắc họ bằng push. Cuối cùng, đây là gần một triệu người đang mở app lúc 12 giờ trưa, nên một mã giảm nhỏ cho bữa trưa có khi đáng giá hơn cả đợt voucher.' },
    { q: 'Đúng giờ mở bán, một phần lời gọi bị trả mã 503. App đợi đúng một giây rồi gọi lại, máy nào cũng vậy. Biểu đồ của server cứ mỗi giây lại vọt lên một lần. Sửa gì trong app?', old: 'trieu-ket-noi', at: 4, a: ['Gọi lại ngay lập tức để các máy tự lệch nhau ra', 'Đợi lâu dần sau mỗi lần, và chọn ngẫu nhiên trong khoảng đó', 'Tăng thời gian đợi lên ba giây cho mọi máy như nhau'], c: 1, w: 'Các máy hỏng cùng lúc rồi đợi một khoảng bằng nhau thì lại tới cùng lúc. Đợi ba giây cũng chỉ dời đỉnh ra xa hơn. Phần ngẫu nhiên mới làm đám đông tản ra.' }]
}
,
{
  id: 'ghi-chu', name: 'Thiết kế một app ghi chú', sum: 'Điện thoại, máy tính bảng và web cùng sửa một kho ghi chú, lúc có mạng lúc không. Khó ở phía app, và sợ nhất là làm mất chữ.',
  goals: ['Dựa vào dung lượng để chọn dữ liệu nào nằm sẵn trong máy, dữ liệu nào mở ra mới tải', 'Thiết kế cách gộp để hai máy cùng sửa lúc mất mạng mà không mất chữ nào, và thử được là nó đúng', 'Gửi tệp lớn theo khối, chỉ gửi những khối server chưa có'],
  mine: 'Tính xem toàn bộ phần chữ của một người dùng lâu năm trong app bạn nặng bao nhiêu MB. Nếu dưới 50 MB, hãy kể ra những màn hình sẽ chạy được không cần mạng khi để hết phần chữ đó trong máy.',
  steps: [
    { t: 'Đề bài, rồi bấm giờ 45 phút', s: 'Đề bài', g: 'q', src: ['msd-de', 'hi-de'], d: [`
**“Em thiết kế một app ghi chú. Một người có điện thoại, máy tính bảng và trang web. Ngồi trên máy bay vẫn viết được, sang máy khác là thấy. Trong ghi chú có chữ, có ảnh, có đoạn ghi âm. Ghi chú viết từ năm năm trước cũng phải tìm lại được.”**

Đề này không dính gì tới app giao đồ ăn nữa. Vào phòng phỏng vấn thì đề nào cũng có thể lạ, nên từ đây bạn tập mang những gì đã học sang một app khác hẳn.

Trước khi vẽ, hãy tự trả lời một câu. Toàn bộ chữ mà một người viết trong năm năm nặng chừng bao nhiêu MB? Con số đó quyết định gần hết bản vẽ của bạn.

! Đừng bắt đầu bằng server. Hãy thử kể lại chuyện gì xảy ra khi người dùng gõ một chữ trên máy bay, rồi vẽ những khối mà câu chuyện đó cần tới.`],
      v: examClock('ghi-chu') },
    { t: 'Chữ của cả năm năm chỉ nặng bằng mười tấm ảnh', s: 'Yêu cầu và con số', g: 'm', src: ['local-first', 'tinh'], d: [`
${grid('Bạn hỏi|Người hỏi đáp|Bản vẽ đổi ra sao', [
  ['Một người có bao nhiêu ghi chú?', 'Thường vài trăm, nhiều nhất chừng 10.000', 'Để hết chữ trong máy được'],
  ['Mất một dòng có sao không?', 'Có, đó là lỗi nặng nhất', 'Không dùng được cách ghi sau thắng'],
  ['Hai máy phải thấy nhau từng chữ?', 'Không, trễ vài giây cũng được', 'Chỉ cần báo là có đổi, rồi máy kia tự tải về'],
  ['Xoá nhầm có lấy lại được không?', 'Được, trong 30 ngày', 'Dấu đã xoá phải giữ kèm nội dung']], 'Bốn câu hỏi về app ghi chú, câu trả lời và ảnh hưởng tới bản vẽ')}

Mỗi ghi chú chừng 2 KB chữ, nên người viết nhiều nhất cũng chỉ có ${calc('10000 * 2 / 1000', '20')} MB. Vậy hãy để **toàn bộ chữ trong máy**. Mở, tìm và sửa từ đó không còn phụ thuộc vào mạng nữa.

Ảnh thì ngược lại. Ba nghìn ảnh, mỗi ảnh 2 MB, là ${calc('3000 * 2 / 1000', '6')} GB. Máy chỉ giữ bản thu nhỏ, mở ra mới tải ảnh gốc.

Mua máy mới thì cho chữ về trước. Với mạng 20 Mbps, toàn bộ chữ mất ${calc('20 * 8 / 20', '8')} giây, còn ảnh gốc mất ${calc('6000 * 8 / 20 / 60', '40')} phút nên để tải dần.

Phía server lại khá nhàn. Mười triệu người, mỗi người lưu 20 lần một ngày, là ${calc('10e6 * 20 / 86400', '2.315')} lần ghi mỗi giây. Cái khó của đề này nằm trong app, ngược hẳn với đợt bán voucher.`],
      v: ['sum', { title: 'Để gì trong máy?', in: [['Ghi chú', [200, 1000, 10000, 50000], 2, x => vn(x)], ['Ảnh kèm', [0, 300, 3000, 20000], 2, x => vn(x)]],
        out: (n, p) => [['Toàn bộ chữ', bytes(n * 2000), n * 2000 > 5e7 ? C.amber : C.sage], ['Toàn bộ ảnh', p ? bytes(p * 2e6) : 'không có', p * 2e6 > 1e9 ? C.coral : C.sage], ['Tải hết chữ', `${vn(Math.max(1, Math.round(n * 2000 * 8 / 20e6)))} giây`, C.sage], ['Tải hết ảnh', p ? `${vn(Math.max(1, Math.round(p * 2e6 * 8 / 20e6 / 60)))} phút` : 'không có', p * 2e6 > 1e9 ? C.coral : C.sage]],
        say: (n, p) => p * 2e6 > 1e9 ? `Chữ để hết trong máy. Ảnh thì ${bytes(p * 2e6)}, máy nào cũng tải đủ thì vừa lâu vừa hết chỗ, nên chỉ giữ bản thu nhỏ.` : n * 2000 > 5e7 ? 'Chữ đã khá nặng nhưng vẫn để hết trong máy được. Nhớ cho tiêu đề về trước để người dùng khỏi đợi.' : 'Ít thế này thì cả chữ lẫn ảnh đều để trong máy được, khỏi phải phân chia gì.' }] },
    { t: 'Chữ vừa gõ vào máy trước, lên server sau', s: 'API và bản vẽ', g: 'm', src: ['local-first', 'dbx-sync', 'and-offline'], d: [`
${grid('Việc|Gửi và nhận gì', [
  ['Gửi phần vừa sửa', '«POST /changes» gửi một lô thay đổi, mỗi thay đổi có mã riêng. Nhận về số thứ tự mà server đánh cho từng cái'],
  ['Lấy phần mới', '«GET /changes?since=…» trả về những đoạn đã đổi, dấu đã xoá và mốc mới'],
  ['Biết là có đổi', 'Kênh SSE khi app đang mở, push im lặng khi app đóng. Cả hai chỉ báo “có đổi” chứ không mang nội dung'],
  ['Gửi ảnh', '«POST /files» gửi danh sách khối, nhận về những khối còn thiếu và địa chỉ để gửi thẳng lên kho tệp']], 'Bốn lời gọi giữa app ghi chú và server')}

Màn hình chỉ đọc và ghi vào **kho trong máy**. Phần đồng bộ là một khối riêng, đứng giữa kho này với server. Mất mạng thì chỉ mình nó phải đợi, còn người dùng vẫn viết tiếp.

Có hai nhịp lưu khác nhau. Xuống kho trong máy thì nửa giây một lần, vì hệ điều hành có thể tắt app bất cứ lúc nào. Lên server thì đợi ngừng tay hai giây, để một phút gõ liền không biến thành hàng trăm lời gọi. Lúc người dùng rời app thì gửi ngay phần còn lại.

# App chỉ dùng trên một máy thì bỏ được cả phần đồng bộ. Mỗi đêm sao lưu cả kho lên iCloud là đủ.`],
      v: sys('Từ một chữ vừa gõ tới máy kia', 'local=Kho_trong_máy box=Phần_đồng_bộ api db / . app2=Máy_tính_bảng hub=Trạm_báo_tin .', 'local-box box-api api-db api-hub hub-app2 app2-api', {
        'Gõ trên điện thoại': [['Bạn gõ một dòng. App ghi xuống kho trong máy, và màn hình lấy chữ từ đó ra.', 'local data đoạn 3', { hot: 'local', dim: 'api db hub app2' }], ['Ngừng tay hai giây, phần đồng bộ lấy những đoạn vừa đổi ra. Nó không gửi cả ghi chú.', 'local>box data đoạn 3', { hot: 'box', dim: 'db hub app2' }], ['Thay đổi lên server kèm một mã riêng, nên có gửi lại cũng không bị tính hai lần.', 'box>api ask đoạn 3', { hot: 'api', dim: 'hub app2' }], ['Server ghi vào cuốn sổ thay đổi và đánh số 1.042.', 'api>db data số 1.042', { hot: 'db', dim: 'hub app2' }], ['App đánh dấu là đã gửi. Góc màn hình chuyển sang “Đã đồng bộ”.', 'api>box ans số 1.042', { hot: 'box', dim: 'hub app2' }]],
        'Máy kia nhận': [['Server báo cho những máy đang mở của cùng một người.', 'api>hub data có đổi', { hot: 'hub', dim: 'local box' }], ['Tin báo không mang nội dung, nên lỡ có rơi mất cũng không sao.', 'hub>app2 data có đổi', { hot: 'app2', dim: 'local box' }], ['Máy tính bảng hỏi những gì mới từ sau số 1.041.', 'app2>api ask từ 1.041', { hot: 'api', dim: 'local box' }], ['Nó nhận đoạn 3 và mốc mới, rồi ghi cả hai vào kho của mình trong một transaction.', 'api>app2 ans đoạn 3', { hot: 'app2', dim: 'local box' }]],
        'Trên máy bay': [['Mở, tìm, viết đều chạy bình thường, vì cả ba chỉ đụng tới kho trong máy.', 'local data 4 đoạn', { hot: 'local', cut: ['box-api'], dim: 'api db hub app2' }], ['Phần đồng bộ giữ bốn việc chưa gửi. Bốn việc này cũng nằm trong kho, nên tắt app không mất.', 'local>box amber 4 việc', { hot: 'box', cut: ['box-api'], dim: 'api db hub app2' }], ['Máy bay hạ cánh. Bốn việc đi chung một lời gọi.', 'box>api ask 4 việc', { hot: 'api', dim: 'hub app2' }], ['Gửi xong mới hỏi phần mới của các máy khác.', 'api>box ans 7 đoạn mới', { hot: 'box', dim: 'hub app2' }]] }) },
    { t: 'Gộp từng đoạn để hai máy không xoá chữ của nhau', s: 'Hai máy cùng sửa', g: 'c', src: ['cam-ds', 'npm-frac', 'chay'], new: { 'fractional indexing': 'Đánh vị trí bằng một giá trị nằm giữa hai hàng xóm, để chen hay kéo một dòng mà không phải đánh số lại cả danh sách.' }, d: [`
Lưu cả ghi chú thành một chuỗi dài thì hai máy cùng sửa là phải bỏ một bên. Chia ghi chú thành từng **đoạn** có mã riêng thì phần lớn xung đột tự hết, vì hai máy hiếm khi sửa đúng cùng một đoạn.

Chương 18 đã gộp từng trường của một đơn hàng bằng cách so với bản gốc. Ghi chú cũng gộp như vậy, chỉ khác là các đoạn còn phải nằm đúng thứ tự:`, swift({ title: 'Năm đoạn, hai máy cùng sửa lúc mất mạng', run: `1.0 gạo ST25
1.5 sữa
2.0 trứng gà + 10 trứng
3.0 (xoá)
4.0 trả tiền điện` })`
// nil là đoạn không có, chưa tạo hoặc đã xoá
func keep(base: String?, mine: String?,
          theirs: String?) -> [String] {
  if mine == theirs || mine == base {
    return [theirs].compactMap { $0 }  // mình không đổi
  }
  if theirs == base {
    return [mine].compactMap { $0 }    // chỉ mình đổi
  }
  return [theirs, mine].compactMap { $0 } // cả hai đổi
}

// vị trí, bản gốc, điện thoại, máy tính bảng
let blocks: [(Double, String?, String?, String?)] = [
  (1, "gạo", "gạo ST25", "gạo"),
  (1.5, nil, "sữa", nil),
  (2, "trứng", "10 trứng", "trứng gà"),
  (3, "báo", nil, "báo"),
  (4, "điện", nil, "trả tiền điện"),
]
for (place, base, phone, tablet) in blocks {
  let lines = keep(base: base, mine: phone, theirs: tablet)
  let text = lines.joined(separator: " + ")
  print(place, text.isEmpty ? "(xoá)" : text)
}
`, `
Dòng “sữa” được chen vào giữa dòng 1 và dòng 2, nên nó nhận vị trí 1,5 và không dòng nào khác phải sửa theo. Cách này gọi là **fractional indexing**. Số thập phân chia đôi chừng 52 lần là hết chỗ, nên thư viện thật dùng một chuỗi chữ, chen bao nhiêu lần cũng được.

Đoạn “trứng” bị cả hai máy sửa thì giữ cả hai dòng, người dùng tự xoá dòng thừa. Đoạn “điện” thì điện thoại xoá mà máy tính bảng lại sửa, nên giữ bản sửa. Luật chung ở đây là thà thừa một dòng còn hơn mất một dòng.`],
      v: strips('Danh sách đi chợ trên hai máy', 'Điện_thoại Máy_tính_bảng', {
        'Sửa khác đoạn': [['Hai máy đang có cùng một danh sách, rồi cùng mất mạng.', ['gạo trứng', 'gạo trứng'], [['Cần gộp', 'chưa']]], ['Điện thoại chen “sữa” vào giữa. Máy tính bảng ghi thêm “báo” ở cuối.', ['gạo +sữa trứng', 'gạo trứng +báo'], [['Cần gộp', '2 đoạn', 1]]], ['Có mạng lại. Hai đoạn khác nhau nên ghép vào là xong, không phải hỏi ai.', ['gạo sữa trứng +báo', 'gạo +sữa trứng báo'], [['Cần gộp', 'xong']]]],
        'Sửa cùng đoạn': [['Lần này cả hai đều sửa đoạn “trứng”.', ['gạo trứng', 'gạo trứng'], [['Cần gộp', 'chưa']]], ['Điện thoại ghi số lượng, máy tính bảng ghi loại.', ['gạo +10_trứng', 'gạo +trứng_gà'], [['Cần gộp', '1 đoạn', 1]]], ['Máy không biết ý nào đúng hơn, nên giữ cả hai dòng cạnh nhau.', ['gạo =trứng_gà =10_trứng', 'gạo =trứng_gà =10_trứng'], [['Cần gộp', 'giữ cả hai']]]],
        'Xoá gặp sửa': [['Hai máy đang giống nhau.', ['gạo điện', 'gạo điện'], [['Cần gộp', 'chưa']]], ['Điện thoại xoá đoạn “điện”. Máy tính bảng thì ghi rõ hơn.', ['gạo -điện', 'gạo +trả_điện'], [['Cần gộp', '1 đoạn', 1]]], ['Giữ bản sửa. Người đã xoá thấy nó hiện lại thì xoá thêm lần nữa, còn hơn là người kia mất chữ.', ['gạo +trả_điện', 'gạo trả_điện'], [['Cần gộp', 'giữ bản sửa']]]] }) },
    { t: 'Chia ảnh và ghi âm thành khối, chỉ gửi khối còn thiếu', s: 'Tệp lớn', g: 'c', src: ['dbx-stream', 'chay', 'tinh'], new: { rsync: 'Cách so hai bản của một tệp nằm trên hai máy, để chỉ gửi qua mạng phần khác nhau.' }, d: [`
Một đoạn ghi âm 100 MB vừa được ghi thêm nửa phút ở cuối. Gửi lại cả tệp thì phí, vì phần đầu không hề đổi.

Dropbox cắt mỗi tệp thành những **khối** 4 MB, rồi tính cho mỗi khối một mã băm từ chính nội dung của nó. Tệp 100 MB trở thành danh sách ${calc('100 / 4', '25')} mã, nặng chưa tới 1 KB. Máy gửi danh sách lên trước, server đáp là đang thiếu khối nào, rồi máy chỉ gửi những khối đó. Thử với khối 100 byte cho dễ nhìn:`, swift({ title: 'Sửa ở đâu thì phải gửi lại bao nhiêu', run: `ghi thêm ở cuối: gửi 1 trên 11 khối
sửa một chỗ ở giữa: gửi 1 trên 10 khối
chèn một byte ở đầu: gửi 11 trên 11 khối` })`
func blocks(of file: [UInt8]) -> [UInt64] {
  var rest = file[...], codes: [UInt64] = []
  while !rest.isEmpty {
    codes.append(scramble("\(rest.prefix(100))"))
    rest = rest.dropFirst(100)
  }
  return codes
}

let old = (0..<1000).map { UInt8($0 * 31 % 256) }
let server = Set(blocks(of: old))  // đã có sẵn

func send(_ name: String, _ file: [UInt8]) {
  let all = blocks(of: file)
  let missing = all.count { !server.contains($0) }
  print("\(name): gửi \(missing) trên \(all.count) khối")
}

send("ghi thêm ở cuối", old + [1, 2, 3])
var middle = old
middle[500] = 0
send("sửa một chỗ ở giữa", middle)
send("chèn một byte ở đầu", [9] + old)
`, `
Rớt mạng giữa chừng thì hỏi lại xem còn thiếu khối nào, rồi gửi tiếp. Một tấm ảnh dán vào ba ghi chú cũng chỉ nằm một bản trên server.

Máy thứ hai làm ngược lại, nhận danh sách rồi tải những khối mình chưa có. Dropbox còn cho nó tải ngay từ lúc máy thứ nhất chưa gửi xong. Họ đo với tệp 100 MB thì hai máy khớp nhau sau 64 giây, trước đó là 89 giây.

! Dòng cuối trong kết quả là điểm yếu của cách cắt theo độ dài. Chèn một byte ở đầu thì mọi khối đều lệch, nên phải gửi lại hết. Dropbox dùng thêm **rsync** cho những lúc như vậy. App ghi chú thì ít gặp, vì ảnh và ghi âm hầu như không bị chèn ở đầu.

~ Trước khi cho xe chở hàng chạy, bưu cục gửi sang kho bên kia danh sách số kiện. Bên đó dò lại, báo còn thiếu ba kiện, và xe chỉ chở đúng ba kiện này.`],
      v: strips('Một đoạn ghi âm bốn khối', 'Điện_thoại Server', {
        'Ghi thêm ở cuối': [['Server đã có đủ bốn khối từ lần trước.', ['a7 c2 f9 b4', 'a7 c2 f9 b4'], [['Phải gửi', 'chưa gì']]], ['Ghi thêm nửa phút, tệp có thêm khối thứ năm.', ['a7 c2 f9 b4 +e1', 'a7 c2 f9 b4'], [['Phải gửi', '1 khối']]], ['Điện thoại gửi danh sách mã. Server dò thấy bốn mã quen, thiếu mã e1.', ['[a7 c2 f9 b4 e1]', 'a7 c2 f9 b4 _'], [['Phải gửi', '1 khối', 1]]], ['Chỉ khối e1 đi qua mạng.', ['a7 c2 f9 b4 =e1', 'a7 c2 f9 b4 +e1'], [['Phải gửi', 'xong']]]],
        'Chèn ở đầu': [['Vẫn bốn khối đó.', ['a7 c2 f9 b4', 'a7 c2 f9 b4'], [['Phải gửi', 'chưa gì']]], ['Chèn một chút vào đầu tệp. Mọi byte phía sau bị đẩy lùi, nên khối nào cũng ra mã khác.', ['!d3 !08 !6b !91 !5e', 'a7 c2 f9 b4'], [['Phải gửi', '5 khối', 1]]], ['Server không nhận ra mã nào, nên cả tệp phải đi lại từ đầu.', ['=d3 =08 =6b =91 =5e', '+d3 +08 +6b +91 +5e'], [['Phải gửi', 'cả tệp', 1]]]] }) },
    { t: 'Để máy tự nghĩ ra mười nghìn tình huống mà thử', s: 'Thử đồng bộ', g: 'm', src: ['dbx-test', 'chay'], new: { seed: 'Con số khởi đầu của bộ sinh số ngẫu nhiên. Cùng một seed thì ra đúng một dãy số, nên chạy lại được y hệt lần trước.' }, d: [`
Lỗi đồng bộ hay nấp trong những thứ tự lạ, như máy này xoá, máy kia sửa, rồi mạng rớt giữa chừng. Người viết test khó mà nghĩ ra hết.

Dropbox để máy nghĩ thay. Mỗi lần thử, một bộ sinh số ngẫu nhiên quyết định ai sửa gì, xoá gì, lúc nào thì rớt mạng. Xong xuôi, họ kiểm rằng hai bên khớp nhau. Mỗi đêm họ chạy hàng chục triệu lần như vậy.

Để làm được thế thì mọi sự ngẫu nhiên phải bắt đầu từ một con số gọi là **seed**. Chạy lại đúng seed đó thì ra đúng chuỗi sự việc đó, nên lần hỏng nào cũng xem lại được. Đây là hàm «keep» ở bước 4, khi hai máy tự gộp với nhau mà không qua server:`, swift({ title: 'Tìm seed đầu tiên làm hai máy lệch nhau', run: `seed 6 làm hai máy lệch nhau
điện thoại: ["gạo", "sữa"]
máy tính bảng: ["sữa", "gạo"]` })`
func keep(base: String?, mine: String?,
          theirs: String?) -> [String] {
  if mine == theirs || mine == base {
    return [theirs].compactMap { $0 }
  }
  if theirs == base { return [mine].compactMap { $0 } }
  return [theirs, mine].compactMap { $0 }
}

let words: [String?] = ["gạo", "sữa", "trứng", nil]
for seed in 1...10_000 {
  var dice = Dice(state: UInt64(seed))
  let base = words.randomElement(using: &dice)!
  let phone = words.randomElement(using: &dice)!
  let tablet = words.randomElement(using: &dice)!

  let a = keep(base: base, mine: phone, theirs: tablet)
  let b = keep(base: base, mine: tablet, theirs: phone)
  if a != b {
    print("seed \(seed) làm hai máy lệch nhau")
    print("điện thoại: \(a)")
    print("máy tính bảng: \(b)")
    break
  }
}
`, `
Không mất chữ nào, nhưng thứ tự hai dòng ngược nhau. Máy nào cũng tưởng bên kia vừa sửa, và hai bên đồng bộ qua lại mãi không dừng. Cách sửa là xếp hai dòng theo một luật chung cho mọi máy, chẳng hạn theo mã của máy đã viết. Sửa xong thì chạy lại seed 6 trước, rồi mới chạy cả mười nghìn.

@ Lỗi đồng bộ mà lọt ra ngoài thì không có thông báo nào hiện lên. Người dùng chỉ thấy thiếu một dòng, và cũng không chắc mình đã viết nó hay chưa. Vì vậy hãy giữ lịch sử các bản cũ của mỗi ghi chú, để họ còn chỗ mà tìm lại.`],
      v: strips('Ba lần thử với hàm keep', 'Điện_thoại Máy_tính_bảng', {
        'seed 5': [['Bộ sinh số chọn bản gốc là “sữa”.', ['sữa', 'sữa'], [['Kết quả', 'chưa có']]], ['Nó cho điện thoại xoá dòng này, còn máy tính bảng đổi thành “gạo”.', ['-sữa', '+gạo'], [['Kết quả', 'chưa có']]], ['Xoá gặp sửa thì giữ bản sửa. Hai máy ra giống nhau, thử seed tiếp theo.', ['=gạo', '=gạo'], [['Kết quả', 'đạt']]]],
        'seed 6': [['Bản gốc là “trứng”.', ['trứng', 'trứng'], [['Kết quả', 'chưa có']]], ['Lần này cả hai máy cùng sửa.', ['+sữa', '+gạo'], [['Kết quả', 'chưa có']]], ['Máy nào cũng đặt dòng của bên kia lên trước, nên thứ tự ngược nhau.', ['!gạo !sữa', '!sữa !gạo'], [['Kết quả', 'hỏng', 1]]]],
        'seed 6, đã sửa': [['Chạy lại đúng seed 6. Bản gốc vẫn là “trứng”.', ['trứng', 'trứng'], [['Kết quả', 'chưa có']]], ['Hai lần sửa cũng y như trước. Nhờ vậy mới biết chắc là đang thử đúng chuyện đã hỏng.', ['+sữa', '+gạo'], [['Kết quả', 'chưa có']]], ['Xếp theo mã máy thì dòng của điện thoại lúc nào cũng đứng trước.', ['=sữa =gạo', '=sữa =gạo'], [['Kết quả', 'đạt']]]] }) },
    { t: 'Chấm bản vẽ, và những câu người ta hỏi thêm', s: 'Chấm và hỏi thêm', g: 'q', src: ['dbx-stream', 'dbx-sync', 'local-first'], d: [`
Che cột giữa lại rồi thử trả lời trước:

${grid('Người hỏi nói|Ý chính nên có|Xem lại', [
  ['“Chia sẻ một sổ cho người khác?”', 'Mỗi sổ có cuốn sổ thay đổi và mốc riêng. Người được mời theo dõi thêm một cuốn, còn cách gộp vẫn như cũ', to('dong-bo-3', 'chương 17')],
  ['“Hai người gõ cùng một câu?”', 'Riêng ghi chú đang có hai người mở thì gộp theo từng chữ bằng thư viện CRDT, và đẩy thay đổi qua kênh đang mở', to('xung-dot-5', 'chương 18')],
  ['“Server không được đọc nội dung?”', 'Mã hoá trong máy trước khi gửi, và phần gộp phải làm trong máy. Mất tìm kiếm trên server, quên khoá là mất hết', to('chat-7', 'chương 46')],
  ['“Lỡ tay xoá cả sổ thì sao?”', 'Dấu đã xoá giữ nội dung 30 ngày. Lấy lại là một thay đổi mới, nên máy nào cũng thấy', to('dong-bo-4', 'chương 17')]], 'Bốn câu hỏi thêm về app ghi chú, ý trả lời và chương xem lại')}

Mức mid làm được app viết không cần mạng, có mạng thì gửi, và ai ghi sau thì thắng. Mức senior tính ra chữ chỉ có 20 MB nên để hết trong máy, rồi dành thời gian cho phần gộp. Mức staff lo tới những gì khó đổi về sau. Dropbox từng phải viết lại cả phần đồng bộ, một phần vì tệp trong hệ thống cũ không có mã cố định. Mã của từng đoạn cũng vậy, thêm ngay từ bản đầu thì dễ, đợi có triệu người dùng rồi mới thêm thì rất khổ.`],
      v: examSheet('ghi-chu', [
        ['Kho trong máy', ['Màn hình gọi mạng, mất mạng là trống.', 'Đọc được khi mất mạng, còn sửa thì phải đợi có mạng.', 'Đọc, sửa, tìm đều trong máy, phần đồng bộ chạy riêng.', 'Nói thêm được máy mới tải gì trước, và lưu lúc nào để tắt app không mất chữ.']],
        ['Hai máy cùng sửa', ['Không nhắc tới.', 'Bản sửa sau cùng thắng.', 'Gộp theo đoạn, cùng một đoạn thì giữ cả hai.', 'Nói thêm được xoá gặp sửa, thứ tự các đoạn, và cách thử cho chắc.']],
        ['Ảnh và ghi âm', ['Gửi chung với chữ.', 'Gửi riêng lên kho tệp, rớt thì gửi lại từ đầu.', 'Chia khối và chỉ gửi khối còn thiếu.', 'Nói thêm được khi nào cách này tốn, và máy sắp đầy thì bỏ gì trước.']]],
        ['Làm lại sau ba ngày, và lần này kể câu chuyện một chữ vừa gõ trước khi vẽ khối đầu tiên.', 'Phần trong máy đã ổn. Thử làm bài tập thứ hai, vì nhiều người hỏng ở lần đồng bộ thứ hai.', 'Rất tốt. Thử đổi đề thành Dropbox ở bài tập cuối, xem phần nào còn dùng được.']) }],
  quiz: [
    { q: 'Người dùng có 8.000 ghi chú vừa đăng nhập trên máy mới. App hiện vòng xoay bốn mươi phút để tải đủ chữ lẫn ảnh rồi mới cho vào. Nên đổi thế nào?', a: ['Tải nhiều ảnh cùng lúc hơn để bốn mươi phút còn chừng mười phút', 'Tải chữ trước rồi cho vào ngay, còn ảnh gốc thì mở tới đâu tải tới đó', 'Chỉ tải ghi chú của 30 ngày gần nhất, ghi chú cũ thì xem trên web'], c: 1, g: 0, at: 2, w: '8.000 ghi chú chỉ có 16 MB chữ, tải xong trong vài giây. Gần như cả bốn mươi phút là của ảnh gốc, mà người dùng chưa cần tới chúng. Bỏ ghi chú cũ khỏi máy thì tìm lúc mất mạng sẽ thiếu.' },
    { q: 'App lưu mỗi ghi chú thành một chuỗi dài. Trên máy bay, bạn thêm một dòng ở cuối bằng điện thoại, rồi sửa dòng đầu trên máy tính bảng. Hạ cánh xong thì chỉ còn một trong hai. Sửa ở đâu?', a: ['Lưu theo từng đoạn có mã riêng, rồi gộp từng đoạn một', 'So giờ sửa của hai máy, rồi giữ lại bản được sửa sau cùng', 'Đồng bộ sớm hơn, ngay khi máy bay vừa bắt được sóng'], c: 0, g: 1, at: 4, w: 'Hai lần sửa nằm ở hai đoạn khác nhau, nên lẽ ra không đụng nhau. Chúng đụng vì cả ghi chú là một khối. So giờ thì vẫn mất một bên, chỉ là chọn xem mất bên nào.' },
    { q: 'Đội viết test đồng bộ ngẫu nhiên. Cứ vài hôm nó lại đỏ một lần, chạy lại thì xanh, nên mọi người quen bỏ qua. Nên làm gì trước?', a: ['Chạy lại ba lần, đỏ cả ba lần thì mới tính là hỏng', 'Bớt số tình huống ngẫu nhiên đi cho test ổn định hơn', 'In ra seed của lần đỏ để chạy lại được đúng lần đó'], c: 2, g: 1, at: 6, w: 'Một lần đỏ là một chuỗi sự việc có thật làm hỏng dữ liệu. Có seed thì tái hiện được ngay trên máy mình và thêm log vào xem. Chạy lại cho xanh thì chỉ là giấu lỗi đi.' },
    { q: 'Người dùng bấm đăng xuất trong lúc ba ghi chú vẫn chưa gửi được vì mất mạng. App nên làm gì?', g: 0, at: 3, own: 'Đăng xuất thường đi kèm với xoá kho trong máy, nên ba ghi chú đó sẽ mất hẳn vì server chưa hề thấy chúng. App thử gửi thêm một lần nữa. Không gửi được thì nói thẳng là còn ba ghi chú chưa lên server, rồi để người dùng chọn giữa ở lại đợi mạng và vẫn đăng xuất. Bị đăng xuất vì token hết hạn thì lại khác. Người dùng không hề chọn chuyện đó, nên app giữ nguyên kho, mời đăng nhập lại đúng tài khoản cũ rồi gửi tiếp. Người khác đăng nhập trên cùng máy thì kho phải để riêng, không được trộn vào.' },
    { q: 'Bản 3 của app ghi chú thêm vị trí cho từng đoạn trong kho của máy. Đội thử nâng từ bản 2 lên bản 3 thì ổn. Phát hành xong, nhiều máy mở app lên là trống trơn. Những máy đó có gì chung?', old: 'doi-du-lieu', at: 6, a: ['Đang mất mạng nên còn thiếu bản mới của các ghi chú', 'Đang ở bản 1, nên thiếu bước chuyển đổi của bản 2', 'Đang sắp đầy bộ nhớ nên ghi thêm vị trí là hỏng'], c: 1, w: 'Nhiều người bỏ qua vài bản cập nhật rồi lên thẳng bản mới nhất. Kho của họ phải đi lần lượt qua từng bước chuyển, từ 1 sang 2 rồi mới sang 3. Đội nào chỉ thử từ bản liền trước thì không thấy lỗi này.' }]
}
,
{
  id: 'video-ngan', name: 'Thiết kế màn hình video ngắn', sum: 'Vuốt lên là video kế phải chạy ngay, mà không ngốn hết 4G của người xem. Muốn vậy thì phải biết tải trước bao nhiêu là vừa.',
  goals: ['Tính được mỗi người xem tốn bao nhiêu dữ liệu, rồi chọn tải trước bao nhiêu để vuốt là phát mà ít phí nhất', 'Dùng vài trình phát cho một danh sách dài vô tận mà app không bị tắt vì hết bộ nhớ', 'Kể được đường đi của một video từ lúc quay xong tới lúc người khác xem được'],
  mine: 'Tắt wifi, mở một app video ngắn, lướt đúng 20 video rồi vào cài đặt xem app vừa dùng bao nhiêu MB. Chia cho 20, rồi thử ước lượng xem bao nhiêu phần trăm trong đó bạn chưa hề xem tới.',
  steps: [
    { t: 'Đề bài, rồi bấm giờ 45 phút', s: 'Đề bài', g: 'q', src: ['msd-de', 'hi-de'], d: [`
**“Em thiết kế màn hình video ngắn, kiểu vuốt lên là sang video kế. Vuốt tới đâu phát ngay tới đó, không được thấy màn hình đen. Người dùng tự quay rồi đăng lên. Mỗi ngày có 5 triệu người xem, mỗi người chừng 40 phút, đa số xem bằng 4G.”**

Đề có hai yêu cầu kéo về hai phía. Muốn vuốt là phát ngay thì phải tải trước. Tải trước nhiều thì hết dữ liệu của người xem, mà công ty cũng trả tiền cho từng byte đi ra.

Vì vậy đừng dừng ở câu “em sẽ tải trước video kế”. Ai cũng nói được câu đó. Người hỏi sẽ hỏi tiếp là tải trước mấy video, mỗi cái bao nhiêu giây, và sao lại là con số đó.

! Nhớ phân chia thời gian cho cả hai nửa. Xem video thì khó ở trong app, còn đăng video thì khó ở server.`],
      v: examClock('video-ngan') },
    { t: 'Bốn mươi phút xem là 750 MB', s: 'Yêu cầu và con số', g: 'm', src: ['ap-hls', 'tinh'], d: [`
${grid('Bạn hỏi|Người hỏi đáp|Bản vẽ đổi ra sao', [
  ['Video dài bao nhiêu?', 'Chừng 20 giây, dài nhất một phút', 'Mỗi video chỉ vài khúc, tải trước được'],
  ['Người ta xem hết hay vuốt đi?', 'Hay vuốt đi sau khoảng 8 giây', 'Tải trọn video là phí'],
  ['Đăng xong bao lâu thì người khác xem được?', 'Trong hai phút', 'Xử lý ở phía sau, qua hàng đợi'],
  ['Số lượt xem có cần đúng tuyệt đối không?', 'Không, trễ một phút cũng được', 'Đếm gộp, không ghi từng lượt xuống database']], 'Bốn câu hỏi về màn hình video ngắn, câu trả lời và ảnh hưởng tới bản vẽ')}

Video 720p cần chừng 2,5 Mbps, nên xem 40 phút thì hết ${calc('40 * 60 * 2.5 / 8', '750')} MB. Đây là con số mà người dùng thấy trên hoá đơn 4G, nên mỗi phần trăm bớt được đều đáng giá.

Nhìn từ phía công ty, 5 triệu người như vậy là ${calc('5e6 * 750 / 1e9', '3,75')} triệu GB mỗi ngày. Chia đều ra thì lúc nào cũng có ${calc('5e6 * 750e6 * 8 / 86400 / 1e9', '347')} tỷ bit mỗi giây chảy ra ngoài. Không dàn server nào của mình gánh được phần này, nên video phải đi từ CDN.

Trung bình 8 giây một video thì mỗi người lướt chừng ${calc('40 * 60 / 8', '300')} video một ngày. Hãy giữ lại con số 300, vì lát nữa mọi sai sót nhỏ đều nhân với nó.`],
      v: ['sum', { title: 'Mỗi người tốn bao nhiêu 4G?', in: [['Xem mỗi ngày', [10, 40, 90], 1, x => `${x} phút`], ['Mức nét', [0, 1, 2, 3], 2, i => ['360p', '480p', '720p', '1080p'][i]], ['Người xem', [1e5, 1e6, 5e6, 5e7], 2, x => x < 1e6 ? `${vn(x / 1e3)} nghìn` : `${vn(x / 1e6)} triệu`]],
        out: (m, i, n) => { const mb = m * 60 * [.8, 1.2, 2.5, 5][i] / 8; return [['Mỗi người', `${vn(Math.round(mb))} MB/ngày`, mb > 500 ? C.coral : mb > 250 ? C.amber : C.sage], ['Mỗi tháng', `${vn(Math.round(mb * 30 / 100) / 10)} GB`, mb > 500 ? C.coral : C.cream], ['CDN đưa ra', `${vn(Math.round(mb * n / 1e6))} TB/ngày`, C.lav]]; },
        say: (m, i, n) => { const mb = m * 60 * [.8, 1.2, 2.5, 5][i] / 8; return mb > 1000 ? `Mỗi tháng ${vn(Math.round(mb * 30 / 1000))} GB cho một app. Gói 4G thường không chịu nổi, và hoá đơn CDN cũng vậy.` : i > 0 && mb > 250 ? `Hạ xuống một mức nét thì còn chừng ${vn(Math.round(m * 60 * [.8, 1.2, 2.5, 5][i - 1] / 8))} MB. Trên màn hình nhỏ, nhiều người không nhận ra.` : 'Mức này thì xem bằng 4G cũng thoải mái.'; } }] },
    { t: 'Từ lúc quay xong tới lúc người khác xem được', s: 'API và bản vẽ', g: 'm', src: ['ap-hls', 'msd-upload', 'tinh'], d: [`
${grid('Việc|Gửi và nhận gì', [
  ['Lấy video kế', '«GET /videos/next?count=10» trả về mười video. Mỗi video có địa chỉ tệp mục lục, ảnh bìa và độ dài'],
  ['Đăng video', '«POST /uploads» rồi gửi từng khúc thẳng lên kho tệp. Gửi xong mới gọi «POST /videos»'],
  ['Theo dõi xử lý', 'Push khi video đã sẵn sàng. Mở app thì hỏi lại bằng «GET /videos/7»'],
  ['Báo lượt xem', '«POST /views» gửi một lô mỗi 30 giây. Mỗi dòng gồm mã lần xem, mã video và số giây đã xem']], 'Bốn lời gọi của màn hình video ngắn')}

Video vừa quay được app nén lại còn chừng 30 MB, và chỉ có một mức nét. Server phải làm ra bốn bản nặng nhẹ khác nhau thì mạng nào cũng xem được, và đây là việc tốn máy nhất. Mỗi ngày có 100.000 video, mỗi video 20 giây, bốn mức nét, tức là cứ một giây trôi qua thì có ${calc('100e3 * 20 * 4 / 86400', '93')} giây video cần nén. Giả sử một máy nén nhanh đúng bằng tốc độ phát thì phải có chừng trăm máy chạy suốt ngày, nên việc này nằm sau hàng đợi.

Người đăng thì không phải đợi. App phát luôn bản đang có trong máy, nên họ thấy video của mình ngay. Server nén **mức nhẹ nhất trước**, xong mức đó là người khác đã xem được, còn các mức nét hơn bổ sung sau.

Database ghi trạng thái của từng video, gồm đang tải lên, đang xử lý, xem được và bị chặn. Danh sách mười video kế chỉ lấy những video đã xem được.`],
      v: sys('Hai nửa của màn hình video', 'app api queue / cdn file work=Máy_nén', 'app-api app-cdn app-file api-queue queue-work file-work cdn-file', {
        'Đăng video': [['Quay xong, app nén lại rồi gửi từng khúc thẳng lên kho tệp. Rớt mạng thì gửi tiếp từ khúc đang dở.', 'app>file data 30 MB', { hot: 'file', dim: 'cdn queue work' }], ['Gửi đủ rồi app mới báo server. Video ở trạng thái đang xử lý.', 'app>api ask đã gửi xong', { hot: 'api', dim: 'cdn work' }], ['Server bỏ việc vào hàng đợi rồi trả lời ngay.', 'api>queue data nén video 7', { hot: 'queue', dim: 'cdn file' }], ['Máy nén lấy việc, làm mức nhẹ nhất trước, rồi cất lại vào kho.', 'work>file data bản 360p', { hot: 'work file', dim: 'cdn app' }], ['Từ lúc này người khác đã xem được. Các mức nét hơn bổ sung dần.', 'api>app ans đã sẵn sàng', { hot: 'app', dim: 'cdn' }]],
        'Xem video': [['App xin mười video một lần, để lúc nào cũng biết trước video nào sắp tới.', 'app>api ask 10 video kế', { hot: 'api', dim: 'queue work' }], ['Server trả về địa chỉ và ảnh bìa. Nó không đụng tới tệp video nào.', 'api>app ans 10 địa chỉ', { hot: 'app', dim: 'queue work' }], ['App tải khúc đầu của hai video kế từ CDN.', 'app>cdn ask 2 giây đầu', { hot: 'cdn', dim: 'queue work api' }], ['Video mới thì CDN chưa có, nên nó lấy từ kho một lần rồi giữ lại cho những người sau.', 'file>cdn data khúc đầu', { hot: 'cdn', dim: 'queue work api' }], ['Khúc đầu về tới máy trước khi người xem vuốt.', 'cdn>app data khúc đầu', { hot: 'app', dim: 'queue work api' }]] }) },
    { t: 'Tải trọn video đang xem mới là phí nhất', s: 'Tải trước bao nhiêu', g: 'c', src: ['and-plcon', 'and-plcreate', 'ap-buffer', 'chay', 'tinh'], d: [`
Vuốt lên mà màn hình đen nửa giây là thấy app chậm. Nửa giây đó gồm một lượt đi về để xin khúc đầu, cộng với thời gian tải nó. Muốn hết đợi thì khúc đầu của video kế phải nằm trong máy **trước khi** vuốt.

Nhiều app tải trọn video đang xem, xong rồi mới tới video kế. Cách này phí ở một nơi ít ai để ý, là đoạn đuôi của chính video đang xem. Đây là 10.000 lần xem, video dài 20 giây mà người ta hay vuốt đi sau khoảng 8 giây:`, swift({ title: 'Tải về mà không xem tới', run: `đệm trước 20 giây: phí 3.9 MB
đệm trước 10 giây: phí 2.6 MB
đệm trước 5 giây: phí 1.4 MB
đệm trước 2 giây: phí 0.6 MB` })`
var dice = Dice(state: 1)
// xem được mấy giây thì vuốt đi
let watched = (1...10_000).map { _ in
  min(20, dice.gap(8))
}

// video 2,5 Mbps, chia 8 để đổi ra MB
func waste(ahead: Double) -> Double {
  let extra = watched.map { min(20, $0 + ahead) - $0 }
  return extra.reduce(0, +) / 10_000 * 2.5 / 8
}

for ahead in [20.0, 10, 5, 2] {
  let mb = String(format: "%.1f", waste(ahead: ahead))
  print("đệm trước \(Int(ahead)) giây: phí \(mb) MB")
}
`, `
Nhân với 300 video một ngày, tải trọn thì phí ${calc('300 * 3.9', '1.170')} MB, còn nhiều hơn 750 MB thật sự được xem. Đệm trước 5 giây thì chỉ phí ${calc('300 * 1.4', '420')} MB, và mạng chập chờn vài giây vẫn chưa đứng hình.

Phần mạng dôi ra thì dành cho **hai giây đầu của hai video kế**. Phần này gần như không phí, vì vuốt lên là gặp đúng chúng. Android có sẵn «DefaultPreloadManager», app chỉ việc trả lời câu “video cách đây mấy cái thì tải bao nhiêu”. Trong bài mẫu, họ tải 3 giây cho video kế và 1 giây cho video vừa qua. Trên iOS thì đặt «preferredForwardBufferDuration» cho từng video.

~ Phát thư trong một toà nhà cao tầng, bưu tá không ôm cả bao thư đi từng tầng. Họ cầm xấp thư của tầng này với xấp của tầng kế tiếp, phần còn lại để dưới sảnh.`],
      v: ['timeline', { title: 'Người xem vuốt đi ở giây thứ 8', unit: 'giây', tick: 4, keys: { run: 'Đã xem', block: 'Tải rồi bỏ', wait: 'Nằm sẵn, đợi vuốt tới' }, modes: [
        { name: 'Tải trọn từng video', lanes: [{ n: 'Đang xem', segs: [[0, 8, 'đã xem', 'run'], [8, 12, 'tải rồi bỏ', 'block']] }, { n: 'Video kế', segs: [] }, { n: 'Kế nữa', segs: [] }], note: 'Mười hai giây cuối đã tải về mà không ai xem. Trong khi đó video kế chưa có gì, nên vuốt lên là màn hình đen.' },
        { name: 'Đệm 5 giây', lanes: [{ n: 'Đang xem', segs: [[0, 8, 'đã xem', 'run'], [8, 5, 'bỏ', 'block']] }, { n: 'Video kế', segs: [[0, 2, '', 'wait']] }, { n: 'Kế nữa', segs: [[0, 2, '', 'wait']] }], note: 'Phần bỏ đi còn chưa tới một nửa. Hai giây đầu của hai video kế đã nằm sẵn, vuốt lên là chạy ngay.' }] }] },
    { t: 'Ba trình phát xoay vòng cho cả nghìn video', s: 'Dùng lại trình phát', g: 'c', src: ['and-codec', 'and-plcon', 'chay', 'tinh'], d: [`
Mỗi trình phát giữ một bộ giải mã và vài khung hình đã giải nén. Một khung 1080p chiếm ${calc('1920 * 1080 * 1.5 / 1e6', '3,1')} MB, nên giữ chừng mười khung là 31 MB. Lướt qua 30 video mà video nào cũng có trình phát riêng thì hết gần 1 GB. Số bộ giải mã của máy cũng có hạn. Android cho hỏi con số đó qua «getMaxSupportedInstances()», và dặn là lúc chạy thật có khi còn ít hơn.

Màn hình chỉ hiện một video, nên **ba trình phát** là đủ. Một cái đang phát, một cái cầm sẵn video kế, cái còn lại giữ video vừa qua để vuốt ngược. Lấy số thứ tự của video chia cho 3, phần dư cho biết nó dùng trình phát nào:`, swift({ title: 'Mỗi lần vuốt chỉ mở một video', run: `xem video 5: C mở 5, A mở 6, B mở 4
xem video 6: B mở 7
xem video 7: C mở 8
xem video 6: C mở 5` })`
final class Player {
  let name: String
  var video = -1
  init(_ name: String) { self.name = name }
}

struct Pool {
  let players = [Player("A"), Player("B"), Player("C")]

  func show(_ now: Int) {
    var opened: [String] = []
    for video in [now, now + 1, now - 1] {
      let player = players[video % 3]
      if player.video != video {
        player.video = video
        opened.append("\(player.name) mở \(video)")
      }
    }
    print("xem video \(now):",
          opened.joined(separator: ", "))
  }
}

let pool = Pool()
for video in [5, 6, 7, 6] { pool.show(video) }
`, `
Ba số liên tiếp chia cho 3 không bao giờ trùng phần dư, nên hai video cạnh nhau không giành một trình phát. Vuốt một cái thì một trình phát đổi video, hai cái kia giữ nguyên.

Tệp đã tải thì để lại trên ổ đĩa, chừng vài trăm MB rồi bỏ bớt video lâu không xem. Nhờ vậy vuốt ngược lại mười video vẫn không phải tải lần nữa.

! Trình phát dùng lại thì phải dọn cho sạch. Dừng tiếng của video cũ, và bỏ qua tin “đã tải xong” về muộn của nó. Quên một trong hai là người xem nghe hai bài nhạc cùng lúc.`],
      v: strips('Ba trình phát A, B, C đi theo người xem', 'Video Trình_phát', [
        ['Đang xem video 5. B giữ video 4, C đang phát video 5, A cầm sẵn video 6.', ['2 3 4 =5 6 7 8 9', '_ _ +B +C +A _ _ _'], [['Phải mở', '3 video']]],
        ['Vuốt lên video 6. B bỏ video 4 để mở video 7. A và C không phải làm gì.', ['2 3 4 5 =6 7 8 9', '_ _ _ C A +B _ _'], [['Phải mở', '1 video']]],
        ['Vuốt tiếp lên video 7. Lần này tới lượt C chạy lên trước để mở video 8.', ['2 3 4 5 6 =7 8 9', '_ _ _ _ A B +C _'], [['Phải mở', '1 video']]],
        ['Vuốt ngược về video 6. C quay lại mở video 5, còn video 6 vẫn nằm sẵn ở A.', ['2 3 4 5 =6 7 8 9', '_ _ _ +C A B _ _'], [['Phải mở', '1 video']]]]) },
    { t: 'Mạng yếu thì bớt nét trước khi để đứng hình', s: 'Khi mạng yếu', g: 'm', src: ['ap-hls', 'ap-peak', 'ap-lowdata', 'tinh'], d: [`
Với video dài, trình phát đo vài khúc đầu rồi tự đổi mức nét. Video 20 giây thì không kịp, vì vừa đo xong là người ta đã vuốt qua. Vậy nên mức nét phải chọn **trước khi mở**, dựa vào tốc độ tải của vài video vừa xem.

Mạng càng yếu thì app càng bớt đi, theo thứ tự sau:

- **Bớt nét trước.** Từ 720p xuống 360p thì mỗi giây video chỉ còn một phần ba, mà người xem ít khi để ý.
- **Rồi bớt tải trước.** Từ hai video kế còn một, để dành đường mạng cho video đang xem.
- **Sau cùng mới tới đứng hình.** Video đang đứng thì giữ khung cuối và hiện vòng xoay nhỏ, đừng quay về màn hình đen.

Người dùng bật chế độ tiết kiệm dữ liệu thì đặt trần 480p, tức là «preferredPeakBitRate» trên iOS, và chỉ tải trước ảnh bìa. Xem 40 phút khi đó còn ${calc('40 * 60 * 1.2 / 8', '360')} MB.

Tệp của một video bị hỏng thì tự nhảy sang video sau và ghi lỗi lại. Cả dòng video không được dừng chỉ vì một cái.

@ CDN trả tệp bình thường thì server thấy mọi chuyện đều ổn, dù người xem đang nhìn màn hình đen. Vì vậy app phải tự đo hai con số rồi gửi về. Một là từ lúc vuốt tới lúc hiện hình mất bao lâu. Hai là đứng hình chiếm bao nhiêu phần trăm thời gian xem.`],
      v: ['tabs', { title: 'Cùng một app, năm loại mạng', tabs: [
        { name: 'Wifi', s: { 'Mức nét': '1080p', 'Tải trước': '3 video', 'Người xem': 'chạy ngay' }, n: 'Mạng khoẻ và không tính tiền theo MB, nên app thoải mái nhất.' },
        { name: '4G', s: { 'Mức nét': '720p', 'Tải trước': '2 video', 'Người xem': 'chạy ngay' }, n: 'Mỗi video kế chỉ tải trước hai giây đầu, chừng 0,6 MB.' },
        { name: 'Mạng yếu', s: { 'Mức nét': '360p', 'Tải trước': '1 video', 'Người xem': 'hơi mờ' }, n: 'Khúc đầu nhẹ còn một phần ba nên vẫn về kịp trước khi vuốt.' },
        { name: 'Tiết kiệm', s: { 'Mức nét': '480p', 'Tải trước': 'ảnh bìa', 'Người xem': 'đợi một chút' }, n: 'Người dùng đã nói rõ là muốn đỡ tốn, nên app chấp nhận để họ đợi thêm một chút.' },
        { name: 'Mất mạng', s: { 'Mức nét': 'bản đã có', 'Tải trước': 'dừng hẳn', 'Người xem': 'xem lại được' }, n: 'Những video còn trên ổ đĩa vẫn phát được. Một dòng nhỏ báo là đang không có mạng.' }] }] },
    { t: 'Chấm bản vẽ, và những câu người ta hỏi thêm', s: 'Chấm và hỏi thêm', g: 'q', src: ['fb-explore', 'and-plcon', 'tinh'], d: [`
Che cột giữa lại rồi thử trả lời trước:

${grid('Người hỏi nói|Ý chính nên có|Xem lại', [
  ['“Video nào hiện kế tiếp?”', 'Chọn hai lượt như bảng tin, lọc rẻ rồi chấm kỹ. App gửi lên số giây đã xem, vì vuốt đi sớm cũng là một câu trả lời', to('bang-tin-5', 'chương 45')],
  ['“Đếm lượt xem thế nào?”', 'App gửi theo lô, mỗi lần xem một mã. Server cộng dồn từ luồng sự kiện rồi mới ghi tổng', to('hang-doi-6', 'chương 31')],
  ['“Một video có mười triệu người xem?”', 'Tệp không đổi nên CDN lo hết. Phần nóng là con số lượt xem, chia ra nhiều dòng rồi cộng lại', to('chia-du-lieu-4', 'chương 27')],
  ['“Gỡ một video vi phạm cho nhanh?”', 'Đánh dấu bị chặn, xoá ở CDN. App hỏi lại trạng thái trước khi phát bản đã tải sẵn', to('cache-server-4', 'chương 26')]], 'Bốn câu hỏi thêm về màn hình video ngắn, ý trả lời và chương xem lại')}

Mức mid nói được CDN, nhiều mức nét và tải trước video kế. Mức senior chọn được con số tải trước và nói ra nó phí bao nhiêu, rồi giữ số trình phát cố định. Mức staff thì nhân con số đó lên. Mỗi video phí thêm 1 MB, với 5 triệu người xem 300 video, là ${calc('5e6 * 300 / 1e6', '1.500')} TB mỗi ngày. Một dòng cấu hình trong app làm đổi hoá đơn của cả công ty, nên con số đó phải chỉnh được từ xa và thử trên hai nhóm người dùng trước.`],
      v: examSheet('video-ngan', [
        ['Vuốt là phát', ['Vuốt tới đâu mới tải tới đó.', 'Tải trước trọn video kế.', 'Tải vài giây đầu của một hai video kế, và giới hạn phần đệm của video đang xem.', 'Nói được mỗi cách phí bao nhiêu MB, và lúc nào nên tải trước ít lại.']],
        ['Trình phát và bộ nhớ', ['Không nhắc tới.', 'Có nói là phải giải phóng khi vuốt qua.', 'Giữ ba trình phát rồi xoay vòng.', 'Nói thêm được tiếng của video cũ, tin về muộn và số bộ giải mã của máy.']],
        ['Đăng và xử lý', ['Gửi video qua server rồi cho xem luôn tệp gốc.', 'Gửi lên kho tệp, có nhắc tới việc nén lại.', 'Có hàng đợi, nhiều mức nét, và người đăng xem được ngay.', 'Tính được cần bao nhiêu máy nén, và biết làm mức nhẹ nhất trước.']]],
        ['Làm lại sau ba ngày, và lần này tính xem 40 phút tốn bao nhiêu MB trước khi vẽ.', 'Phần xem đã ổn. Thử kể lại đường đi của một video vừa đăng mà không nhìn hình.', 'Rất tốt. Thử đổi video 20 giây thành phim hai tiếng, xem quyết định nào phải đổi theo.']) }],
  quiz: [
    { q: 'App tải trọn video đang xem, xong rồi mới tải video kế. Người xem than là tốn 4G, mà vuốt lên vẫn phải đợi. Đổi thế nào?', a: ['Tải trọn video kế trước, vì đằng nào người xem cũng vuốt tới đó', 'Hạ mọi video xuống 360p để tải xong cả hai trong cùng lúc', 'Đệm vài giây cho video đang xem và vài giây đầu của video kế'], c: 2, g: 0, at: 4, w: 'Cả hai lời than đều do phần đuôi của video đang xem, tải về rồi bỏ mà còn chiếm mất đường mạng. Hạ xuống 360p thì bớt tốn, nhưng vẫn tải phần không ai xem.' },
    { q: 'App tạo cho mỗi video một trình phát, và giữ lại hết để vuốt ngược cho nhanh. Lướt chừng 30 video thì app tự tắt trên máy cũ. Sửa thế nào?', a: ['Giữ ba trình phát xoay vòng, video cũ chỉ còn tệp trên ổ đĩa', 'Nén video mạnh hơn để mỗi trình phát chiếm ít bộ nhớ hơn trước', 'Bỏ hết trình phát mỗi khi hệ điều hành báo là sắp hết bộ nhớ'], c: 0, g: 1, at: 5, w: 'Bộ nhớ tính theo số điểm ảnh của khung hình đã giải nén, nên nén tệp mạnh hơn không giúp gì. Đợi hệ điều hành báo mới bỏ thì nhiều lúc không kịp, và bỏ hết thì video đang xem cũng đứng.' },
    { q: 'Đăng video xong, người dùng mở trang cá nhân và thấy ô đen ghi “đang xử lý” suốt hai phút. Nhiều người tưởng hỏng nên đăng lại. App nên làm gì?', a: ['Giữ họ ở màn hình tải lên cho tới khi server xử lý xong mọi mức nét', 'Phát ngay bản trong máy, ghi rõ người khác sẽ thấy sau ít phút', 'Để điện thoại nén sẵn đủ bốn mức nét, server chỉ còn việc cất'], c: 1, g: 2, at: 3, w: 'Người đăng đang cầm tệp gốc trong máy nên không cần đợi ai cả. Bắt điện thoại nén bốn mức thì vừa nóng máy, vừa phải gửi lên nhiều hơn.' },
    { q: 'Người hỏi nói: “Đang lướt thì vào thang máy, mất mạng một phút. Người xem thấy gì?”', g: 0, at: 6, own: 'Video đang xem còn chừng 5 giây đệm nên vẫn chạy tiếp. Vuốt lên thì video kế có sẵn hai giây đầu, sau đó sẽ đứng. Lúc đó app giữ khung hình cuối, hiện một vòng xoay nhỏ và một dòng báo mất mạng, chứ không về màn hình đen. Vuốt ngược thì xem lại được những video còn nằm trên ổ đĩa. Lượt xem trong lúc này được ghi vào kho trong máy, có mạng lại thì gửi chung một lô. Vừa có mạng thì ưu tiên tải tiếp video đang đứng trước, rồi mới tới phần tải trước cho video kế.' },
    { q: 'Bản thử tải trước năm video thay vì hai. Nhóm dùng bản này có 1.000 người, sau một ngày thì xem lâu hơn 3%. Trưởng nhóm muốn bật cho tất cả. Bạn nói gì?', old: 'phat-hanh', at: 5, a: ['Nhóm còn nhỏ, chênh 3% có thể chỉ là tình cờ, nên chạy thêm rồi xem cả lượng 4G', 'Xem lâu hơn tức là người dùng thích, nên bật cho tất cả ngay trong hôm nay', 'Đợi đủ 5 triệu người dùng thử qua rồi hãy đọc kết quả cho chắc'], c: 0, w: 'Hai nhóm dùng cùng một bản cũng có lúc chênh nhau vài phần trăm. Ngoài con số muốn tăng, hãy nhìn cả con số không được xấu đi, ở đây là số MB mỗi người tốn.' }]
}
,
{
  id: 'thu-vien-anh', name: 'Thiết kế thư viện tải ảnh', sum: 'Đề này không có server. Người hỏi muốn xem bạn chia khối ra sao, và thư viện chạy thế nào khi người dùng cuộn thật nhanh.',
  goals: ['Viết được cách gọi thư viện trước khi viết phần bên trong, sao cho một dòng là chạy và khó gọi sai', 'Quyết định được ảnh nào tải trước, ảnh nào huỷ khi danh sách đang cuộn nhanh', 'Đặt hạn mức bộ nhớ theo byte, và chọn tên cất để không bao giờ hiện nhầm bản'],
  mine: 'Tìm trong app của bạn xem đang dùng thư viện ảnh nào, nó được giữ bao nhiêu MB trong bộ nhớ, và khi ô ảnh cuộn đi thì việc tải có bị huỷ không. App có hai thư viện ảnh cùng lúc thì đây là dịp bỏ bớt một.',
  steps: [
    { t: 'Đề bài, rồi bấm giờ 45 phút', s: 'Đề bài', g: 'q', src: ['msd-de', 'hi-de'], d: [`
**“Công ty có năm app, app nào cũng tự viết phần tải ảnh, và app nào cũng có lỗi riêng. Em thiết kế một thư viện tải ảnh dùng chung cho cả năm, kiểu như Kingfisher hay Glide. Danh sách phải cuộn mượt, và app không được tự thoát vì hết bộ nhớ. Server với kho ảnh có sẵn rồi, em không phải lo.”**

Dạng đề này hay gặp khi phỏng vấn dev mobile. Cả buổi chỉ nói về phần nằm trong điện thoại, nên đừng mất thời gian vẽ server. Lần này “khách hàng” của bạn là những lập trình viên khác, còn “API” là những dòng code mà họ sẽ gõ.

Bạn đã tập chia lại giờ cho kiểu đề này ở bài tập cuối của chương 44. Đoạn dữ liệu và API dài thêm một chút, vì cách gọi thư viện mà dở thì bên trong có hay tới đâu cũng không ai muốn dùng.

! Câu đầu tiên nên hỏi là “sao mình không dùng luôn một thư viện có sẵn?”. Người hỏi thường đáp là cứ coi như chưa có, nhưng họ sẽ nhớ là bạn có hỏi.`],
      v: examClock('thu-vien-anh') },
    { t: 'Cuộn nhanh là 30 ảnh mỗi giây', s: 'Yêu cầu và con số', g: 'm', src: ['msd-anh', 'and-size', 'do-anh', 'tinh'], d: [`
${grid('Bạn hỏi|Người hỏi đáp|Bản vẽ đổi ra sao', [
  ['Ảnh lấy từ đâu?', 'Từ mạng, sau này có thể thêm ảnh trong máy', 'Phần tải là một mảnh thay được'],
  ['Có cần sửa ảnh không?', 'Có, app thì bo góc, app thì làm mờ', 'Cách sửa cũng nằm trong tên cất'],
  ['Năm app viết bằng gì?', 'Có app UIKit, có app SwiftUI', 'Phần lõi không biết gì về màn hình'],
  ['Thư viện được nặng bao nhiêu?', 'Dưới 500 KB, không kéo theo thư viện khác', 'Dùng bộ giải nén có sẵn của hệ điều hành']], 'Bốn câu hỏi về thư viện tải ảnh, câu trả lời và ảnh hưởng tới bản vẽ')}

Câu cuối hay bị quên. Google nhận thấy nhiều người bỏ qua những app trông quá nặng, nhất là ở nơi mạng yếu hoặc gói dữ liệu có hạn. Một thư viện vài MB thì cả năm app cùng nặng thêm.

Khi cuộn nhanh, danh sách trôi qua chừng 10 hàng mỗi giây. Mỗi hàng ba ảnh thì thư viện nhận ${calc('10 * 3', '30')} lời xin trong một giây, mà phần lớn những ô đó chỉ hiện ra trong chốc lát.

<p>Nặng nhất là việc giải nén. Trên máy đo, <a href="do/giai-nen.py">một tấm ảnh chụp 12 triệu điểm</a> mất 48 ms. Ba mươi tấm như vậy cần ${calc('30 * 48', '1.440')} ms, tức là một giây làm không xong việc của một giây. Còn màn hình 120 Hz thì cứ ${calc('1000 / 120', '8,3')} ms lại vẽ một lần, nên chỉ một tấm giải nén trên main thread là đã lỡ gần sáu khung hình.</p>`],
      v: ['sum', { title: 'Mỗi giây thư viện phải làm bao nhiêu việc?', in: [['Cuộn', [2, 5, 10, 20], 2, x => `${x} hàng/giây`], ['Mỗi hàng', [1, 2, 3, 4], 2, x => `${x} ảnh`], ['Giải nén', [2, 8, 21, 48], 3, x => `${x} ms/ảnh`]],
        out: (r, k, ms) => { const all = r * k * ms, lost = Math.ceil(ms / (1000 / 120)) - 1; return [['Lời xin', `${r * k} ảnh/giây`, C.lav], ['Giải nén hết', `${all.toLocaleString('vi-VN')} ms/giây`, all > 1000 ? C.coral : all > 300 ? C.amber : C.sage], ['Ở main thread', lost ? `lỡ ${lost} khung` : 'vẫn kịp', lost ? C.coral : C.sage]]; },
        say: (r, k, ms) => { const all = r * k * ms; return all > 1000 ? 'Một luồng không làm xuể. Ảnh phải nhỏ lại trước, và ô nào cuộn qua rồi thì thôi, đừng giải nén nữa.' : ms > 8 ? 'Tổng thì kịp, nhưng từng tấm vẫn dài hơn một khung hình, nên **phải làm ở luồng nền**.' : 'Tới mức này thì danh sách cuộn mượt, kể cả khi người dùng vuốt thật mạnh.'; } }] },
    { t: 'Viết đoạn code của người gọi trước', s: 'Cách gọi và bản vẽ', g: 'm', src: ['msd-lib', 'chay'], d: [`
Một thư viện dễ dùng thì một dòng là chạy, vì những lựa chọn còn lại đã có sẵn giá trị hợp lý. Còn khó dùng sai nghĩa là gọi thiếu thì trình biên dịch báo ngay. Hãy viết đoạn code của người gọi trước, rồi mới nghĩ tới bên trong:`, swift({ title: 'Bộ khung của thư viện', run: `ảnh giả, rộng 400
ảnh giả, rộng 1600
cùng một tên cất: false` })`
// lời xin cũng là tên cất trong cache
struct ImageRequest: Hashable {
  let url: String
  var width = 400
  var edits: [String] = []
}

protocol Fetcher: Sendable {
  func load(_ url: String) async throws -> String
}

struct ImageLoader {
  let fetcher: any Fetcher
  var memoryMB = 24

  func image(_ request: ImageRequest)
    async throws -> String {
    let file = try await fetcher.load(request.url)
    return "\(file), rộng \(request.width)"
  }
}

// trong bài thử thì thay phần tải, khỏi cần mạng
struct FakeFetcher: Fetcher {
  func load(_ url: String) async throws -> String { "ảnh giả" }
}

let loader = ImageLoader(fetcher: FakeFetcher())
let small = ImageRequest(url: "/pho.jpg")
let large = ImageRequest(url: "/pho.jpg", width: 1600)
print(try await loader.image(small))
print(try await loader.image(large))
print("cùng một tên cất:", small == large)
`, `
«ImageRequest» gói lại mọi điều làm tấm ảnh khác đi, gồm địa chỉ, bề rộng và cách sửa. Hai lời xin khác nhau một chi tiết là ra hai tấm ảnh khác nhau, nên lấy luôn nó làm tên cất.

Bạn nên nói thêm ba quyết định sau:

- **Cấu hình một lần lúc tạo.** Nếu có biến toàn cục sửa được giữa chừng, nhóm này chỉnh cho màn hình của mình thì màn hình của nhóm khác hỏng theo.
- **Phần tải thay được.** Khi viết bài thử, bạn đưa bản giả vào. Sau này đổi cách gọi mạng thì năm app cũng không phải sửa dòng nào.
- **Phần vẽ là một lớp mỏng nằm ngoài**, một bản cho SwiftUI và một bản cho UIKit.

Bên trong có năm mảnh như trong hình. Mảnh điều phối nhớ những ảnh đang tải dở, nên ba ô cùng xin một tấm vẫn chỉ tải một lần, như ở chương 14.`],
      v: sys('Một lời xin đi qua thư viện', 'ui=Ô_ảnh wire=Điều_phối cache=Bộ_nhớ / net=Phần_tải turn=Giải_nén file=Ổ_đĩa', 'ui-wire wire-cache wire-net wire-turn wire-file', {
        'Có trong bộ nhớ': [['Ô ảnh vừa hiện ra và xin tấm phở rộng 400.', 'ui>wire ask phở 400', { dim: 'net turn file' }], ['Bộ nhớ có đúng bản đó, đã giải nén sẵn. Ô ảnh vẽ được ngay, không chớp lần nào.', 'cache>wire ans ảnh; wire>ui ans', { hot: 'cache', dim: 'net turn file' }]],
        'Có trên ổ đĩa': [['Bộ nhớ không có, nên tìm tiếp trên ổ đĩa.', 'wire>file ask phở', { hot: 'file', dim: 'net turn' }], ['Ổ đĩa giữ tệp còn nén. Nó được thu nhỏ và giải nén ở luồng nền.', 'file>wire data tệp; wire>turn data', { hot: 'turn', dim: 'net' }], ['Bản đã giải nén vào bộ nhớ, để lần cuộn ngược khỏi phải làm lại.', 'wire>cache data ảnh 400; wire>ui ans', { hot: 'cache', dim: 'net' }]],
        'Phải ra mạng': [['Cả hai nơi đều không có. Lời xin đứng vào hàng chờ của phần tải.', 'wire>net ask phở', { hot: 'net', dim: 'cache file turn' }], ['Tệp về tới. Nó được cất xuống ổ đĩa trước, còn nguyên dạng nén.', 'net>wire data 40 KB; wire>file data', { hot: 'file', dim: 'cache' }], ['Rồi giải nén ra đúng cỡ và đưa cho ô ảnh, nếu ô đó vẫn còn đợi.', 'turn>wire ans ảnh 400; wire>ui ans', { hot: 'ui', dim: 'net' }]] }) },
    { t: 'Ô vừa hiện ra thì được tải trước', s: 'Khi cuộn nhanh', g: 'c', src: ['ap-colfetch', 'msd-qos', 'chay', 'tinh'], d: [`
Người dùng cuộn một mạch qua 20 hàng rồi dừng. Lúc này hàng chờ còn đầy những ô đã khuất từ lâu, và chúng đứng trước vì xin trước. Người dùng nhìn 18 ô xám, trong khi app cặm cụi tải ảnh cho những ô không ai thấy:`, swift({ title: 'Dừng cuộn rồi phải đợi bao lâu', run: `xin trước tải trước: đợi 4.0 giây, tải 60 ảnh
ô mới nhất trước: đợi 1.2 giây, tải 60 ảnh
thêm việc huỷ: đợi 1.2 giây, tải 32 ảnh` })`
// mỗi nhịp 0,1 giây: hiện thêm ba ô, tải được một ảnh
// cuộn 20 hàng thì dừng, màn hình thấy 18 ô cuối
func scroll(newestFirst: Bool, cancel: Bool) -> String {
  var waiting: [Int] = [], loaded: Set<Int> = []
  var tick = 0, ready = 0

  while tick < 20 || !waiting.isEmpty {
    tick += 1
    let last = min(tick, 20) * 3        // ô mới nhất
    if tick <= 20 { waiting += (last - 2)...last }
    if cancel { waiting.removeAll { $0 <= last - 18 } }
    if waiting.isEmpty { continue }

    let next = newestFirst ? waiting.count - 1 : 0
    loaded.insert(waiting.remove(at: next))
    if ready == 0, loaded.isSuperset(of: 43...60) {
      ready = tick
    }
  }
  let wait = Double(ready - 20) / 10
  return "đợi \(wait) giây, tải \(loaded.count) ảnh"
}

print("xin trước tải trước:",
      scroll(newestFirst: false, cancel: false))
print("ô mới nhất trước:",
      scroll(newestFirst: true, cancel: false))
print("thêm việc huỷ:",
      scroll(newestFirst: true, cancel: true))
`, `
Cho ô mới nhất lên trước thì hết phải đợi lâu, nhưng app vẫn tải đủ 60 ảnh. Phải thêm việc huỷ mới bớt được ${calc('60 - 32', '28')} ảnh không ai nhìn. Mỗi ảnh 40 KB thì một lần vuốt mạnh đỡ được ${calc('28 * 40 / 1000', '1,1')} MB.

Việc huỷ có một cái bẫy. Hai ô có khi cùng đợi một tấm, như logo của một chuỗi quán. Ô trên cuộn đi mà huỷ luôn việc tải thì ô dưới không bao giờ có ảnh. Vì vậy phải đếm xem còn mấy ô đang đợi, và chỉ huỷ khi không còn ô nào.

Ảnh tải sẵn thì đứng ở một hàng riêng, chỉ được tải khi hàng của những ô đang thấy đã trống. Trên iOS, «UICollectionView» báo trước những ô sắp hiện, và báo cả lúc không cần chúng nữa.`],
      v: strips('Màn hình thấy bốn ô, mười hai ô vừa trôi qua', 'Hàng_chờ Đã_tải', {
        'Xin trước tải trước': [['Vừa mở màn hình, bốn ô đầu cùng xin ảnh.', ['=1 =2 =3 =4', '_'], [['Đang thấy', 'ô 1 tới 4']]], ['Cuộn một mạch thì màn hình hiện ô 9 tới 12, nhưng những ô đã khuất vẫn đứng trước.', ['3 4 5 6 7 8 =9 =10 =11 =12', '1 2'], [['Đang thấy', 'ô 9 tới 12']]], ['App tải tiếp ô 3, 4, 5. Người dùng dừng lại rồi mà vẫn nhìn bốn ô xám.', ['6 7 8 =9 =10 =11 =12', '1 2 !3 !4 !5'], [['Đang thấy', 'ô 9 tới 12'], ['Có ảnh', '0 trong 4', 1]]]],
        'Mới nhất trước': [['Lần này ô nào vừa hiện ra thì đứng lên đầu hàng.', ['=12 =11 =10 =9 7 6 5 3 2 1', '4 8'], [['Đang thấy', 'ô 9 tới 12']]], ['Bốn ô đang thấy có ảnh trước tiên.', ['7 6 5 3 2 1', '4 8 +12 +11 +10 +9'], [['Đang thấy', 'ô 9 tới 12'], ['Có ảnh', '4 trong 4']]], ['Nhưng hàng vẫn chưa trống, nên app tải tiếp cho những ô không ai nhìn.', ['3 2 1', '4 8 12 11 10 9 !7 !6 !5'], [['Tải phí', '3 ảnh', 1]]]],
        'Thêm việc huỷ': [['Ô nào vừa khuất thì rút lời xin của nó ra khỏi hàng.', ['=12 =11 =10 =9 -7 -6 -5 -3 -2 -1', '4 8'], [['Đang thấy', 'ô 9 tới 12']]], ['Tải xong bốn ô đang thấy là hết việc. Mạng rảnh để tải sẵn vài ô sắp tới.', ['+13 +14', '4 8 +12 +11 +10 +9'], [['Đang thấy', 'ô 9 tới 12'], ['Có ảnh', '4 trong 4']]]] }) },
    { t: 'Thu nhỏ ngay lúc giải nén, rồi giữ vừa hai màn hình', s: 'Giữ bao nhiêu', g: 'c', src: ['do-anh', 'libjpeg', 'and-bitmap', 'ap-thumb', 'ap-nscache', 'tinh'], d: [`
Không phải lúc nào kho ảnh cũng có sẵn cỡ mình cần, nhất là với ảnh người dùng vừa chụp. Đừng giải nén cả tấm rồi mới thu nhỏ. Bộ giải nén JPEG nhận được lời dặn “chỉ lấy một phần tám” ngay từ đầu, và đo ra thì khác nhau rất xa:

${grid('Cách làm|Mất|Chiếm nhiều nhất', [
  ['Cả tấm, rồi thu nhỏ', '70 ms', `${calc('4032 * 3024 * 4 / 1e6', '48,8')} MB`],
  ['Thu nhỏ khi giải nén', '21 ms', `${calc('504 * 378 * 4 / 1e6', '0,8')} MB`]], 'So hai cách lấy ảnh nhỏ từ một tệp JPEG 12 triệu điểm')}

Android làm việc này bằng «inSampleSize», còn iOS bằng hàm sau:`, swift({ title: 'Lấy thẳng bản nhỏ từ tệp', lib: 1 })`
import ImageIO

func thumbnail(_ file: URL, size: Int) -> CGImage? {
  guard let source = CGImageSourceCreateWithURL(
    file as CFURL, nil) else { return nil }
  let options: [CFString: Any] = [
    kCGImageSourceCreateThumbnailFromImageAlways: true,
    // xoay ảnh theo đúng chiều lúc chụp
    kCGImageSourceCreateThumbnailWithTransform: true,
    kCGImageSourceThumbnailMaxPixelSize: size,
  ]
  return CGImageSourceCreateThumbnailAtIndex(
    source, 0, options as CFDictionary)
}
`, `
Còn giữ bao nhiêu thì Android khuyên lấy đủ cho **hai màn hình**, một đang thấy và một sắp cuộn tới. Màn hình 1179 × 2556 cần ${calc('1179 * 2556 * 4 / 1e6', '12')} MB, nên hai màn hình là chừng 24 MB. Giữ thêm nữa cũng ít khi nhanh hơn, vì ổ đĩa của máy đời mới đọc rất nhanh.

Hạn mức phải tính theo byte. Đặt “200 tấm” thì với ô nhỏ là ${calc('200 * 518 / 1000', '104')} MB, còn với ảnh phủ kín màn hình là ${calc('200 * 12 / 1000', '2,4')} GB. «NSCache» của iOS nhận hạn mức này qua «totalCostLimit», nhưng Apple nói rõ đó không phải giới hạn chặt, và cũng không hứa bỏ tấm nào trước.

App xuống nền thì trả lại hết phần bộ nhớ này. Tệp vẫn còn trên ổ đĩa, nên mở lại chỉ chậm hơn một chút.

~ Mặt bàn của người chia thư chỉ để vừa hai khay, một khay đang chia và một khay kế tiếp. Chất thêm khay lên bàn không làm họ chia nhanh hơn, mà chỉ vướng tay. Những khay khác nằm trên kệ, với tay là tới.`],
      v: ['sum', { title: 'Đặt hạn mức bao nhiêu thì vừa?', in: [['Màn hình', [0, 1, 2], 1, i => ['720 × 1600', '1179 × 2556', '2064 × 2752'][i]], ['Giữ đủ cho', [1, 2, 4, 8], 1, x => `${x} màn hình`], ['Mỗi ảnh', [0, 1, 2], 0, i => ['360 × 360', 'kín màn hình', '4032 × 3024'][i], true]],
        out: (s, k, i) => { const one = [720 * 1600, 1179 * 2556, 2064 * 2752][s] * 4, all = one * k, img = [360 * 360 * 4, one, 4032 * 3024 * 4][i], n = Math.floor(all / img); return [['Hạn mức', bytes(all), all > 1e8 ? C.coral : all > 5e7 ? C.amber : C.sage], ['Mỗi ảnh chiếm', bytes(img), i === 2 ? C.coral : C.cream], ['Giữ được', `${n} tấm`, n ? C.lav : C.coral]]; },
        say: (s, k, i) => { const one = [720 * 1600, 1179 * 2556, 2064 * 2752][s] * 4, all = one * k, img = [360 * 360 * 4, one, 4032 * 3024 * 4][i]; return all < img ? 'Hạn mức không chứa nổi một tấm ảnh gốc. Tấm nào cất vào cũng bị bỏ ra ngay, nên coi như không có cache.' : k > 2 ? 'Nhiều hơn hai màn hình thì tốn bộ nhớ thêm mà ít khi nhanh hơn, vì đọc từ ổ đĩa cũng đã nhanh.' : i === 0 ? 'Ảnh vừa đúng ô thì hạn mức này đủ cho vài lượt cuộn tới cuộn lui.' : 'Mỗi tấm phủ kín màn hình nên chỉ giữ được vài tấm. Vậy là đủ để vuốt qua lại giữa hai ảnh.'; } }] },
    { t: 'Mỗi loại lỗi chữa một cách', s: 'Khi tải lỗi', g: 'm', src: ['msd-lib', 'srw-canary', 'ap-asyncimg'], d: [`
Người dùng app chỉ thấy một ô trống, lỗi nào trông cũng giống nhau. Thư viện thì phải phân biệt cho được. Làm sai là hoặc xin mãi một tấm không tồn tại, hoặc bỏ cuộc trong khi chỉ cần đợi thêm vài giây. Các câu hỏi trong hình đi qua đủ năm trường hợp.

Với người gọi, thư viện trả về một kiểu lỗi có sẵn vài trường hợp, và mỗi trường hợp nói luôn là có nên thử lại không. Đừng im lặng trả về ảnh rỗng, vì người gọi sẽ không biết hỏng ở đâu mà sửa.

Thư viện cũng nên tự đo ba con số rồi đưa cho app ghi lại. Ảnh hiện ra sau bao lâu, bao nhiêu phần trăm lấy được ngay trong máy, và bao nhiêu lời xin bị huỷ hay bị lỗi. Thiếu chúng thì không ai chứng minh được thư viện mới tốt hơn thư viện cũ.

@ Một lỗi trong thư viện là lỗi của cả năm app, mà app nào muốn sửa cũng phải đợi bản phát hành của riêng mình. Vì vậy bản mới nên đi qua từng app, app ít người dùng đi trước. Thư viện cũ để lại thêm vài tuần sau một công tắc như ở chương 42, có chuyện thì tắt bản mới ngay trong ngày.

# App chỉ có vài tấm ảnh mỗi màn hình thì «AsyncImage» hay một thư viện có sẵn là đủ. Tự viết chỉ đáng khi nhiều app cùng dùng, và có người lo cho nó lâu dài.`],
      v: ['decide', { title: 'Tải ảnh lỗi thì làm gì?', nodes: {
        start: { q: 'Ô ảnh còn trên màn hình không?', y: 'net', n: 'quit' },
        quit: { r: 'Dừng, không báo lỗi', d: 'Người dùng đã cuộn đi nên đây là lời xin bị huỷ. Ghi nó vào nhật ký lỗi thì biểu đồ sẽ đỏ rực mà chẳng có gì hỏng.' },
        net: { q: 'Máy đang có mạng không?', y: 'reply', n: 'wait' },
        wait: { r: 'Đợi có mạng rồi tải', d: 'Thử lại lúc này chỉ tốn pin. Hệ điều hành báo có mạng thì tải lại những ô đang thấy trước.' },
        reply: { q: 'Server có trả lời không?', y: 'gone', n: 'retry' },
        retry: { r: 'Thử lại tối đa hai lần', d: 'Hết giờ đợi hoặc rớt giữa chừng thường chỉ là nhất thời. Mỗi lần đợi lâu hơn một chút và lệch nhau ngẫu nhiên, để cả danh sách không cùng xin lại một lúc.' },
        gone: { q: 'Server nói là không có ảnh này?', y: 'note', n: 'whole' },
        note: { r: 'Nhớ lại trong 10 phút', d: 'Mã 404 thì hỏi nữa cũng vậy. Không nhớ lại thì cứ mỗi lần ô đó hiện ra là app lại hỏi.' },
        whole: { q: 'Tệp về đủ mà không giải nén được?', y: 'drop', n: 'retry' },
        drop: { r: 'Xoá tệp, tải lại một lần', d: 'Tệp trên ổ đĩa đã hỏng. Không xoá thì ô này trống mãi, kể cả sau khi mở lại app.' } } }] },
    { t: 'Chấm bản vẽ, và những câu người ta hỏi thêm', s: 'Chấm và hỏi thêm', g: 'q', src: ['msd-lib', 'and-bmcache', 'tinh'], d: [`
Che cột giữa lại rồi thử trả lời trước:

${grid('Người hỏi nói|Ý chính nên có|Xem lại', [
  ['“Có thêm ảnh động thì sao?”', 'Ảnh động là nhiều khung hình, nên chỉ giải nén vài khung sắp chiếu. Dài quá thì đổi sang video cho nhẹ', to('video-ngan-5', 'chương 50')],
  ['“Ảnh riêng tư phải kèm token?”', 'Phần tải nhận một hàm lấy token. Ảnh cất theo từng tài khoản, đăng xuất là xoá', to('cache-trong-app-5', 'chương 13')],
  ['“Quán đổi ảnh mà app hiện ảnh cũ?”', 'Địa chỉ chứa đoạn mã tính từ nội dung, nên ảnh mới có địa chỉ mới', to('anh-video-2', 'chương 14')],
  ['“Sao em biết bản mới tốt hơn?”', 'Bật cho 1% số máy, so thời gian hiện ảnh và số lần app bị tắt vì hết bộ nhớ', to('phat-hanh-5', 'chương 42')]], 'Bốn câu hỏi thêm về thư viện tải ảnh, ý trả lời và chương xem lại')}

Mức mid chia được các mảnh và nói tới hai tầng cache. Mức senior viết cách gọi trước, lo được lúc cuộn nhanh, và đặt hạn mức theo byte. Mức staff thì nghĩ cho cả năm app cùng lúc. Ai được sửa thư viện, bản mới thử ở đâu trước, và làm sao bỏ hẳn thư viện cũ mà không nhóm nào phải viết lại màn hình.

! Đừng để một app chạy lâu với hai thư viện ảnh. Google nhắc rằng mỗi thư viện giữ một phần bộ nhớ riêng, nên cùng một tấm ảnh có khi nằm ở cả hai nơi.`],
      v: examSheet('thu-vien-anh', [
        ['Cách gọi', ['Vẽ luôn các khối bên trong, không nói người khác gọi ra sao.', 'Có hàm lấy ảnh, nhưng phải cấu hình dài dòng mới dùng được.', 'Một dòng là chạy, cỡ ảnh và cách sửa nằm trong lời xin.', 'Thay được phần tải khi viết bài thử, và kiểu lỗi nói rõ có nên thử lại không.']],
        ['Lúc cuộn nhanh', ['Không nhắc tới.', 'Có giới hạn số ảnh tải cùng lúc.', 'Ô đang thấy được tải trước, ô đã khuất thì huỷ.', 'Nói thêm được lúc hai ô đợi chung một ảnh, và lúc ảnh về muộn.']],
        ['Bộ nhớ', ['Giữ lại mọi ảnh đã tải.', 'Có bỏ bớt, nhưng giới hạn theo số tấm.', 'Thu nhỏ khi giải nén, và hạn mức tính theo byte.', 'Tính được hạn mức từ cỡ màn hình, và trả lại khi app xuống nền.']]],
        ['Làm lại sau ba ngày. Lần này hãy viết năm dòng code của người gọi trước khi vẽ khối nào.', 'Cách gọi đã ổn. Thử kể lại chuyện gì xảy ra khi người dùng vuốt thật mạnh rồi dừng.', 'Rất tốt. Thử đổi đề thành thư viện tải tệp hay thư viện gọi mạng, xem mảnh nào dùng lại được.']) }],
  quiz: [
    { q: 'Nhóm Tìm kiếm sửa biến toàn cục của thư viện thành 200 MB cho màn hình của họ cuộn mượt. Từ đó màn hình của nhóm khác hay bị tự thoát. Nên đổi thư viện thế nào?', a: ['Khoá biến đó lại, để mỗi lúc chỉ có một nhóm sửa được', 'Viết thêm tài liệu, dặn các nhóm báo cho nhau trước khi sửa biến', 'Đặt hạn mức một lần lúc tạo, màn hình chỉ chọn cỡ ảnh cần xin'], c: 2, g: 0, at: 3, w: 'Hạn mức là chuyện của cả app nên phải quyết ở một nơi. Khoá biến chỉ ngăn hai luồng ghi cùng lúc, còn con số 200 MB thì vẫn nằm đó.' },
    { q: 'Vuốt mạnh rồi dừng, các ô đang thấy phải đợi gần bốn giây mới có ảnh, dù mạng không tệ. Chữa đúng gốc là làm gì?', a: ['Cho ô đang thấy lên đầu hàng, rút lời xin của những ô đã khuất', 'Mở thêm kết nối, để tải cả sáu mươi tấm ảnh trong cùng một lúc', 'Đợi người dùng dừng hẳn rồi mới bắt đầu tải tấm ảnh đầu tiên'], c: 0, g: 1, at: 4, w: 'Mở thêm kết nối thì sáu mươi tấm chia nhau cùng một đường mạng, tấm nào cũng chậm. Đợi dừng hẳn thì cuộn chậm cũng chỉ thấy ô xám.' },
    { q: 'Cache được giữ 200 tấm. Danh sách quán chạy tốt, nhưng mở màn hình xem ảnh phủ kín thì vuốt vài chục tấm là app tự thoát. Sai ở đâu?', a: ['Con số 200 nhỏ quá, nên ảnh cứ bị bỏ ra rồi giải nén lại liên tục', 'Giới hạn theo số tấm, trong khi mỗi tấm ở đây nặng gấp hai mươi lần', 'Ảnh phủ kín màn hình bị cất ra ổ đĩa, nên lần nào cũng phải đọc lại'], c: 1, g: 2, at: 5, w: 'Cùng là một tấm, ô nhỏ chiếm nửa MB còn ảnh kín màn hình chiếm 12 MB. Đếm theo byte thì cache tự giữ ít tấm lại khi ảnh to ra.' },
    { q: 'Người hỏi nói: “Bản 2.0 của thư viện ra buổi sáng, tới trưa một app báo là ảnh chụp dọc bị xoay ngang. Hôm nay em làm gì, và sau đó làm gì để khỏi lặp lại?”', g: 0, at: 6, own: 'Hôm nay thì tắt bản mới bằng công tắc để app đó quay về thư viện cũ, và báo bốn app còn lại khoan nâng lên. Sau đó tìm lỗi. Nhiều khả năng bản 2.0 thu nhỏ khi giải nén mà quên xoay theo chiều lúc chụp. Để khỏi lặp lại, tôi thêm một bộ ảnh mẫu chạy tự động mỗi lần sửa, có ảnh dọc, ảnh ngang, ảnh xoay ngược, ảnh trong suốt và tệp hỏng. Bản mới từ nay đi qua app ít người dùng nhất trước một tuần, và số ảnh lỗi được xem riêng theo từng phiên bản của thư viện.' },
    { q: 'Kho ảnh chập chờn mười phút. Ô ảnh nào lỗi cũng tự thử lại ba lần, nên kho vừa sống dậy đã nghẽn tiếp. Thư viện nên đổi gì?', old: 'thu-lai', at: 4, a: ['Tăng lên năm lần thử, để ảnh nào cũng có thêm cơ hội tải xong', 'Cho mọi ô đợi đúng một giây rồi cùng thử lại cho đều nhau', 'Đặt một hạn mức thử lại chung cho cả app, hết hạn mức thì dừng'], c: 2, w: 'Cùng đợi đúng một giây thì mọi máy vẫn gọi lại cùng lúc. Hạn mức chung làm tổng số lời gọi chỉ tăng thêm một ít, dù bao nhiêu ô đang lỗi.' }]
}
,
{
  id: 'tra-cuu', name: 'Tra cứu', sum: 'Con số, bản vẽ đầy đủ, 31 đề để luyện, thuật ngữ, nguồn và bảng điểm của khoá. Mở lại mỗi khi cần.',
  steps: [
    { t: 'Những con số nên nhớ khi ước lượng', s: 'Con số', g: 't', src: ['tinh', 'do-pg', 'do-redis', 'do-ketnoi', 'hi-numbers', 'sre-avail'], d: [`
Bạn không cần thuộc cả bảng. Nhớ được hàng nào hơn hàng nào bao nhiêu lần là đủ nhẩm trong lúc vẽ. Số của PostgreSQL và Redis được đo trên một máy 4 nhân, nên máy của bạn sẽ ra số khác, nhưng cùng cỡ.

${grid('Con số|Cỡ|Học ở', [
  ['**Một ngày**', '86.400 giây, nhẩm là 100.000', to('uoc-luong-2', 'chương 3')],
  ['**Giờ đông nhất**', 'Gấp 3 tới 5 lần trung bình', to('uoc-luong-2', 'chương 3')],
  ['**2 mũ 10, 20, 30**', 'Khoảng một nghìn, một triệu, một tỷ', to('uoc-luong-1', 'chương 3')],
  ['**Số nguyên 32 bit**', `Hết ở khoảng ${calc('2 ** 31', '2,1 tỷ')}, nên mã đơn phải dùng 64 bit`, to('doi-du-lieu-2', 'chương 43')],
  ['**Hai máy cạnh nhau**', 'Dưới 1 ms', to('uoc-luong-5', 'chương 3')],
  ['**Hai châu lục**', '50 tới 150 ms', to('uoc-luong-5', 'chương 3')],
  ['**Sóng di động**', '40 ms, có lúc cả chục giây', to('mot-cu-bam-1', 'chương 1')],
  ['**Một khung hình**', `${calc('1000 / 60', '16,7')} ms ở 60 Hz, ${calc('1000 / 120', '8,3')} ms ở 120 Hz`, to('thu-vien-anh-2', 'chương 51')],
  ['**Tìm một đơn**', 'Có index 0,13 ms, không có thì 38 ms', to('mot-may-2', 'chương 23')],
  ['**PostgreSQL**', 'Đọc 80.000 câu, ghi 45.000 đơn mỗi giây', to('mot-may-5', 'chương 23')],
  ['**Redis**', 'Ghi 110.000 vị trí mỗi giây', to('o-gan-4', 'chương 29')],
  ['**Một kết nối giữ sẵn**', '10 KB bộ nhớ', to('trieu-ket-noi-2', 'chương 20')],
  ['**Một đơn hàng**', '2 KB', to('uoc-luong-3', 'chương 3')],
  ['**Ảnh 12 triệu điểm**', 'Tệp 3 MB, mở ra thành 49 MB', to('anh-video-1', 'chương 14')],
  ['**Video 720p**', `Một phút nặng ${calc('2.5e6 * 60 / 8', '19 MB')}`, to('video-ngan-2', 'chương 50')],
  ['**Chạy được 99,9%**', `Hỏng tối đa ${calc('30 * 24 * 60 * 0.001', '43')} phút mỗi tháng`, to('theo-doi-2', 'chương 39')],
  ['**Chạy được 99,99%**', `Hỏng tối đa ${calc('30 * 24 * 60 * 0.0001', '4,3')} phút mỗi tháng`, to('theo-doi-2', 'chương 39')]], 'Mười bảy con số nên nhớ, cỡ của chúng và nơi đã học')}

Trong hình là máy tính nhẩm cho đề của bạn. Kéo bốn con số đầu vào là biết ngay cần lo số lời gọi hay lo dung lượng.`],
      v: ['sum', { title: 'Nhẩm nhanh cho đề của bạn', in: [['Người mỗi ngày', [1e4, 1e5, 5e5, 2e6, 1e7, 1e8], 3], ['Mỗi người gọi', [1, 5, 20, 50, 200], 2, x => `${x} lần`], ['Mỗi lần nặng', [200, 2e3, 2e4, 1e5, 5e5], 1, bytes], ['Giữ lại', [1, 30, 365, 1825], 2, x => ({ 1: '1 ngày', 30: '30 ngày', 365: '1 năm', 1825: '5 năm' })[x]]],
        out: (u, k, b, d) => [['Trung bình', `${vn(u * k / 86400)}/giây`, C.lav], ['Giờ đông nhất', `${vn(u * k / 86400 * 5)}/giây`, u * k / 86400 * 5 > 3e4 ? C.coral : u * k / 86400 * 5 > 3e3 ? C.amber : C.sage], ['Đường truyền', `${vn(u * k * b * 8 / 86400 * 5 / 1e6)} Mbps`, C.lav], ['Phải giữ', bytes(u * k * b * d), u * k * b * d > 2e13 ? C.coral : u * k * b * d > 2e12 ? C.amber : C.sage]],
        say: (u, k, b, d) => { const top = u * k / 86400 * 5, all = u * k * b * d; return `${top > 3e4 ? 'Giờ đông nhất đã vượt sức một database. Hãy nghĩ tới cache, bản sao để đọc, rồi mới tới chia dữ liệu.' : top > 3e3 ? 'Một database vẫn kham nổi, nhưng nên có cache đứng trước và vài server.' : 'Một database dư sức. Thêm máy chỉ để phòng khi hỏng.'} ${all > 2e13 ? 'Dung lượng thì quá lớn cho database, phải đưa sang kho tệp.' : all > 2e12 ? 'Dung lượng đã đáng kể, nên tách phần nặng ra kho tệp và xoá bớt bản cũ.' : 'Dung lượng thì vừa một ổ đĩa.'}`; } }] },
    { t: 'Bản vẽ đầy đủ, và vì sao có từng khối', s: 'Bản vẽ đầy đủ', g: 't', src: ['bai', 'tinh', 'do-pg'], d: [`
Khoá bắt đầu với một app, một server và một database. Tới đây bản vẽ đã có mười bốn khối, và khối nào cũng có mặt vì một con số hoặc vì một chuyện đã hỏng:

${grid('Khối|Vì sao phải có|Học ở', [
  ['**Kho trong máy**', 'Mất mạng vẫn mở được đơn, còn thao tác thì xếp hàng chờ gửi', to('mat-mang-3', 'chương 16')],
  ['**CDN, kho ảnh**', '6 TB ảnh được xem mỗi ngày', to('cache-server-4', 'chương 26')],
  ['**Load balancer**', '2.200 lời gọi mỗi giây, và thay được server ngay giữa trưa', to('them-server-1', 'chương 24')],
  ['**Cache**', 'Mỗi giây menu bị hỏi 880 lần, vị trí shipper đổi 5.000 lần', to('cache-server-2', 'chương 26')],
  ['**Bản dự phòng**', 'Máy chính chết thì có máy lên thay', to('ban-sao-5', 'chương 25')],
  ['**Cổng thanh toán**', '40% đơn trả bằng thẻ hoặc ví', to('thanh-toan-2', 'chương 35')],
  ['**Hàng đợi, worker**', 'Khách khỏi phải đợi hoá đơn và thông báo', to('hang-doi-2', 'chương 31')],
  ['**Giữ kênh**', '50.400 đơn cùng chạy lúc giờ trưa', to('trieu-ket-noi-3', 'chương 20')],
  ['**APNs, FCM**', 'Báo tin khi app đang đóng', to('push-2', 'chương 21')]], 'Các khối trong bản vẽ cuối cùng, lý do có mặt và nơi đã học')}

Những khối **không** có mặt cũng đáng kể ra. Database chưa phải chia, vì phút đông nhất mới có 83 đơn mỗi giây trong khi một máy ghi được 45.000. Server chưa phải tách thành nhiều dịch vụ, vì mới có một nhóm làm. Nói được vì sao chưa cần một khối cũng khó như nói vì sao phải thêm nó.`],
      v: sys('App giao đồ ăn sau 51 chương', 'local=Trong_máy cdn file cache pay=Thanh_toán / app lb api db db2=Dự_phòng / gate=Giữ_kênh push work queue .', 'app-local app-cdn cdn-file app-lb lb-api api-cache api-db db-db2 api-pay api-queue queue-work work-push push-app gate-app api-gate', {
        'Xem menu': [
          ['App hiện menu đã lưu trong máy trước, trong lúc đi hỏi bản mới.', 'local>app data menu đã lưu', { dim: 'pay db db2 gate push work queue', kv: [['Khách phải đợi', 'không', 1]] }],
          ['Server lấy menu từ cache nên database không phải làm gì.', 'app>lb ask; lb>api ask; cache>api data menu', { dim: 'pay db db2 gate push work queue', kv: [['Hỏi database', '0 lần', 1]] }],
          ['Ảnh thì app tải thẳng từ CDN, không đi qua server.', 'cdn>app data ảnh món', { dim: 'pay db db2 gate push work queue lb api cache', kv: [['Ảnh mỗi ngày', '6 TB']] }]],
        'Đặt đơn': [
          ['App đánh số cho đơn rồi mới gửi. Lỡ bấm hai lần thì vẫn là số đó.', 'app>lb ask đơn kèm khoá; lb>api ask', { dim: 'cdn file cache gate push work', kv: [['Idempotency key', 'app tự sinh', 1]] }],
          ['Server ghi đơn cùng các việc cần làm trong một transaction, và bản dự phòng chép theo.', 'api>db data đơn 88; db>db2 data', { dim: 'cdn file cache gate push work', kv: [['Phút đông nhất', '83 đơn mỗi giây', 1]] }],
          ['Tiền đi qua cổng thanh toán. Hoá đơn và thông báo thì để worker lo, khách không phải đợi.', 'api>pay ask; api>queue data hoá đơn', { dim: 'cdn file cache gate', run: ['queue-work'], kv: [['Đơn trả qua thẻ, ví', '40%']] }]],
        'Theo dõi đơn': [
          ['Shipper gửi vị trí bốn giây một lần. Server chỉ giữ vị trí mới nhất, trong cache.', 'app>lb ask vị trí; lb>api ask; api>cache data', { dim: 'cdn file pay db db2 push work queue', kv: [['Lúc đông', '5.000 lần mỗi giây', 1]] }],
          ['Khách đang mở bản đồ thì nhận vị trí qua kênh giữ sẵn.', 'api>gate data; gate>app data vị trí', { dim: 'cdn file pay db db2 push work queue', kv: [['Đơn đang chạy', '50.400', 1]] }],
          ['App đã đóng thì worker nhờ Apple hoặc Google báo giúp.', 'queue>work data; work>push ask; push>app amber shipper tới rồi', { dim: 'cdn file pay db db2 cache gate', kv: [['Push', 'chỉ là lời nhắc', 1]] }]],
        'Khi hỏng': [
          ['Mất mạng. Đơn cũ vẫn mở được, thao tác mới thì xếp hàng trong máy.', 'app>local amber chờ gửi', { cut: ['app-lb', 'app-cdn', 'gate-app', 'push-app'], dim: 'cdn file cache pay lb api db db2 gate push work queue', kv: [['Có mạng lại', 'tự gửi', 1]] }],
          ['Cache mất. Server gộp những câu hỏi giống nhau thành một rồi mới hỏi database.', 'db>api data menu', { tag: { cache: ['mất', 'bad'] }, cut: ['api-cache'], dim: 'cdn file pay gate push work queue', kv: [['Menu', 'chậm hơn, vẫn hiện', 1]] }],
          ['Cổng thanh toán treo. Server ngừng gọi một lúc, app mời khách trả tiền mặt.', 'api>app amber trả tiền mặt nhé', { tag: { pay: ['treo', 'bad'] }, cut: ['api-pay'], dim: 'cdn file gate push work queue', kv: [['Đặt đơn', 'vẫn được', 1]] }],
          ['Máy chính chết. Bản dự phòng lên thay, app thử lại lần nữa là xong.', 'api>db2 data đơn 89', { tag: { db: ['chết', 'bad'], db2: ['máy chính mới', 'fin'] }, cut: ['api-db', 'db-db2'], dim: 'cdn file pay gate push work queue', kv: [['Gửi lại', 'cùng một khoá', 1]] }]] }) },
    { t: 'App bị thế này thì mở lại chương nào', s: 'Tra theo triệu chứng', g: 't', src: ['bai'], d: [`
Lúc đi làm, bạn hiếm khi bắt đầu từ tên một kỹ thuật. Bạn bắt đầu từ một lời kêu của khách, nên bảng này xếp theo lời kêu:

${grid('Khách hoặc app bị thế này|Cách chữa chính|Học ở', [
  ['Bấm một lần mà ra hai đơn', 'App tự đánh số cho mỗi thao tác', to('dat-mot-don-3', 'chương 7')],
  ['Danh sách lặp dòng hoặc sót dòng', 'Phân trang theo dòng cuối đang có', to('phan-trang-3', 'chương 8')],
  ['Tự nhiên bị đăng xuất', 'Gộp các lần đổi token thành một', to('dang-nhap-5', 'chương 10')],
  ['Bản app cũ hiện màn hình trắng', 'API chỉ thêm, không bớt', to('doi-api-2', 'chương 11')],
  ['Hai màn hình nói hai điều khác nhau', 'Cùng đọc từ một kho trong máy', to('nguon-du-lieu-2', 'chương 12')],
  ['Giá đã đổi mà app hiện giá cũ', 'Đặt hạn dùng, hết hạn thì hỏi lại', to('cache-trong-app-2', 'chương 13')],
  ['Cuộn giật, app tự thoát', 'Tải ảnh đúng cỡ khung', to('anh-video-2', 'chương 14')],
  ['Gửi video mãi không xong', 'Hỏi server đã nhận tới đâu rồi gửi tiếp', to('tai-len-2', 'chương 15')],
  ['Thao tác lúc mất mạng biến mất', 'Hàng chờ gửi, ghi xuống ổ đĩa', to('mat-mang-3', 'chương 16')],
  ['Đã xoá rồi mà vẫn còn hiện', 'Để lại dấu đã xoá khi đồng bộ', to('dong-bo-4', 'chương 17')],
  ['Hai người sửa, mất phần của một người', 'Gửi kèm số phiên bản', to('xung-dot-2', 'chương 18')],
  ['Trạng thái đứng im, phải kéo mới đổi', 'Kênh giữ sẵn, đứt thì hỏi bù', to('trieu-ket-noi-5', 'chương 20')],
  ['Push tới trễ hoặc tới hai lần', 'Mã gộp, hạn dùng, và app tự hỏi lại', to('push-3', 'chương 21')],
  ['App hao pin', 'Gom việc lại, để hệ điều hành chọn giờ', to('chay-nen-3', 'chương 22')],
  ['Càng nhiều đơn càng chậm', 'Index đúng với câu hỏi', to('mot-may-2', 'chương 23')],
  ['Vừa đặt xong mà danh sách trống', 'Đọc ở máy chính trong vài giây đầu', to('ban-sao-3', 'chương 25')],
  ['Hai người cùng nhận một việc', 'Đặt điều kiện ngay trong câu sửa', to('tranh-nhau-2', 'chương 34')],
  ['Tiền đã trừ mà không thấy đơn', 'Ghi ý định trước, đối chiếu sau', to('thanh-toan-2', 'chương 35')],
  ['Server vừa sống lại đã sập tiếp', 'Thử lại có hạn, và mở cửa từ từ', to('sap-day-chuyen-6', 'chương 38')],
  ['Server báo tốt mà khách vẫn kêu', 'Đo từ phía khách', to('theo-doi-1', 'chương 39')],
  ['Bản mới bị lỗi, không thu về được', 'Phát dần, và có công tắc để tắt', to('phat-hanh-3', 'chương 42')]], 'Hai mươi mốt triệu chứng, cách chữa chính và chương cần mở lại')}`],
      v: ['decide', { title: 'Khoanh vùng trước, rồi mới sửa', nodes: {
        start: { q: 'Chuyện này chỉ xảy ra lúc mạng yếu hoặc mất mạng?', y: 'mang', n: 'dong' },
        mang: { q: 'Có thao tác nào của khách bị mất hoặc bị làm hai lần không?', y: 'ghi', n: 'doc' },
        ghi: { r: 'Hàng chờ gửi và khoá chống trùng', d: 'Bắt đầu từ chương 7 và chương 16. Hai phần này phải đi cùng nhau, vì có gửi lại thì mới có trùng.' },
        doc: { r: 'Kho trong máy', d: 'Màn hình trống khi mất mạng nghĩa là nó đang đợi server. Xem chương 12 và chương 13.' },
        dong: { q: 'Có phải nó chỉ xảy ra lúc đông khách?', y: 'day', n: 'moi' },
        day: { q: 'Server có trả mã 429 hoặc 503 không?', y: 'qua', n: 'cham' },
        qua: { r: 'Quá tải', d: 'App phải chậm lại trước đã, chương 36 và 37. Sau đó mới bàn chuyện thêm máy.' },
        cham: { r: 'Một câu hỏi chậm', d: 'Tìm câu hỏi chạy lâu nhất ở chương 23, rồi xem có cache được không ở chương 26.' },
        moi: { q: 'Nó bắt đầu ngay sau một lần phát hành app hoặc server?', y: 'phat', n: 'khop' },
        phat: { r: 'Hai phiên bản không hiểu nhau', d: 'Tắt công tắc hoặc quay lại bản cũ trước, chương 42. Sau đó xem chương 11 và chương 43.' },
        khop: { r: 'Hai nơi giữ hai bản khác nhau', d: 'Hỏi xem khách đang nhìn bản nào, trong máy, trong cache hay ở bản sao. Xem chương 17, 25 và 33.' } } }] },
    { t: 'Ba mươi mốt đề để luyện', s: '31 đề để luyện', g: 'q', src: ['msd-de', 'hi-de', 'bbg-khung'], d: [`
Các đề này lấy từ ba nơi ai cũng xem được là Hello Interview, ByteByteGo và kho đề của weeeBox. Đề nào cũng có lời giải trong khoá, dựng từ những gì bạn đã học. Cột giữa là phần dễ mất điểm nhất, nên bạn hãy che lại và tự đoán trước.

Mỗi tuần luyện một đề thì vừa. Bấm giờ 45 phút, nói thành lời, rồi chấm bằng tờ phiếu ở chương 44.`, () => fold('22 đề về app và cả hệ thống', problemTable(PROBLEMS.slice(0, 22))) + fold('9 đề về thư viện dùng chung', problemTable(PROBLEMS.slice(22)))],
      v: ['deck', { title: 'Bốc một đề', id: 'de', cards: () => PROBLEMS.map(([n, hard, at, no]) => [n, hard, at, `Xem lời giải ở chương ${no}`]), piles: ['Chưa luyện', 'Đang làm', 'Đã luyện'], go: ['Bốc một đề', 'Xem phần khó nhất', 'Đã luyện xong'], later: 'Để lần khác',
        start: 'Bốc một đề bất kỳ, giống như lúc vào phòng phỏng vấn. Đề nào luyện rồi thì trang này nhớ giúp bạn.', ask: 'Theo bạn thì phần khó nhất của đề này là gì? Hãy nói thành lời rồi mới bấm xem.', end: 'Bạn đã đi hết cả 31 đề. Xếp lại từ đầu rồi luyện lần hai, lần này nhờ một người bạn ngồi nghe.' }] },
    { t: 'Các từ đã học, kèm thẻ để tự hỏi', s: 'Thuật ngữ', g: 't', src: ['bai'], d: [
      () => `Khoá đã dạy ${allTerms().length} thuật ngữ, và từ nào cũng nằm ở đúng bước dùng nó lần đầu. Quên từ nào thì mở nhóm chữ cái của nó ra, bấm vào số chương là về lại bài cũ.

Đọc lướt cả bảng thì từ nào trông cũng quen, nhưng quen mặt chưa phải là nhớ. Bộ thẻ trong hình chỉ cho bạn thấy từ trước. Hãy nói nghĩa của nó thành lời, kèm một ví dụ trong app của bạn, rồi mới lật thẻ. Mỗi ngày mười thẻ là chưa tới một tháng đã đi hết.`,
      () => glossary()],
      v: ['deck', { title: 'Lật thẻ thuật ngữ', id: 'tu', cards: () => allTerms().map(x => [x.t, x.mean, x.at, `Xem lại ở chương ${x.no}`]), piles: ['Chưa hỏi', 'Đang hỏi', 'Đã nhớ'], go: ['Rút một thẻ', 'Lật thẻ', 'Nhớ rồi'], later: 'Chưa nhớ',
        start: 'Rút một thẻ, nói nghĩa thành lời rồi mới lật. Thẻ nào đã nhớ thì trang này để riêng cho bạn.', ask: 'Từ này nghĩa là gì, và bạn gặp nó ở đâu trong app của mình?', end: 'Bạn đã nhớ hết các từ trong khoá. Tháng sau xếp lại từ đầu để thử lần nữa.' }] },
    { t: 'Học tiếp ở đâu', s: 'Học tiếp', g: 'k', src: ['msd', 'mit', 'sre-toc', 'hi-assess'], d: [`
Khoá này cố ý để lại vài phần, vì đã có nơi dạy kỹ hơn:

${grid('Muốn biết thêm|Học ở đâu|Xem trước phần nào', [
  ['**Mạng chạy ra sao**', '<a href="../networking/">Khoá Mạng máy tính</a>', 'Tên miền, kết nối và chứng chỉ, tức là ba đoạn làm app chậm ở lần gọi đầu tiên'],
  ['**Dựng màn hình**', '<a href="../swiftui/">Khoá SwiftUI</a>', 'Trạng thái, danh sách dài, và làm app dùng được cho người khiếm thị'],
  ['**Nhiều việc cùng lúc**', '<a href="../swift-concurrency/">Khoá Swift Concurrency</a>', 'Huỷ một việc đang chạy, và giữ dữ liệu chung cho an toàn'],
  ['**Kho trong máy**', '<a href="../swiftdata/">Khoá SwiftData</a>', 'Đổi cấu trúc dữ liệu mà người dùng cũ không mất gì'],
  ['**Vận hành hệ thống lớn**', `<a href="${SRC['sre-toc'][0]}">Sách của Google</a>, đọc tự do trên web`, 'Hai chương về quá tải và lỗi dây chuyền'],
  ['**Nhiều máy đồng ý với nhau**', `<a href="${SRC.mit[0]}">Môn 6.5840 của MIT</a>, có bài giảng và bài tập`, 'Bài về Raft, nếu bạn muốn tự viết nó']], 'Sáu hướng học tiếp, nơi học và phần nên xem trước')}

Có một cuốn sách rất đáng đọc mà khoá này không dùng làm nguồn, vì sách bán chứ không mở trên mạng. Đó là «Designing Data-Intensive Applications» của Martin Kleppmann và Chris Riccomini, bản thứ hai. Bạn đã qua phần V và phần VI rồi thì đọc cuốn đó sẽ thấy dễ hơn nhiều.

Dù chọn hướng nào, việc nên làm trước vẫn là mở app của bạn ra. Mỗi chương đều có một việc nhỏ gợi ý sẵn ở đầu trang. Sửa được một lỗi thật thì nhớ lâu hơn đọc thêm mười chương.`],
      v: ['decide', { title: 'Học xong rồi thì làm gì tiếp?', nodes: {
        start: { q: 'Bạn có buổi phỏng vấn trong vòng một tháng không?', y: 'pv', n: 'app' },
        pv: { q: 'Bạn đã từng nói trọn một đề thành lời, có người ngồi nghe chưa?', y: 'deu', n: 'noi' },
        noi: { r: 'Rủ một người bạn ngồi nghe', d: 'Đưa họ tờ phiếu ở chương 44 để chấm. Nói cho người khác nghe mới lộ ra đoạn nào mình chưa hiểu.' },
        deu: { r: 'Mỗi tuần hai đề', d: 'Bốc ở bước 4, một đề về app và một đề về cả hệ thống. Chấm xong thì ghi lại đúng một điều phải sửa cho lần sau.' },
        app: { q: 'App bạn đang làm có lần nào gửi trùng, mất dữ liệu hoặc hiện sai không?', y: 'sua', n: 'be' },
        sua: { r: 'Sửa ngay trong app của bạn', d: 'Tìm triệu chứng ở bước 3, viết nửa trang về cách sửa rồi đưa cho cả nhóm đọc. Đó cũng là system design.' },
        be: { q: 'Bạn có muốn tự viết phần server không?', y: 'server', n: 'doc' },
        server: { r: 'Viết lại server nhỏ của khoá', d: 'Lấy «server.py» ở chương 0 làm mẫu. Thay phần giữ dữ liệu trong bộ nhớ bằng PostgreSQL, rồi chạy hai bản sau một load balancer.' },
        doc: { r: 'Đọc báo cáo sự cố', d: 'Mỗi tháng đọc một bản, như những bản ở chương 40. Đọc tới đâu thử đoán bước kế tiếp tới đó.' } } }] },
    { t: 'Nguồn của từng bài', s: 'Nguồn', g: 't', src: ['bai'], d: [
      () => `Bước nào trong khoá cũng ghi nguồn ở cuối bài. Đây là toàn bộ ${Object.keys(SRC).filter(k => SRC[k][0]).length} nguồn, gom theo nơi viết ra và kèm những chương đã dùng. Nguồn nào cũng đã được mở ra đọc trong tháng 12/2026.

${grid('Nếu chỉ đọc năm bài|Được gì', [
  [`<a href="${SRC['bl-timeout'][0]}">Chờ và thử lại cho đúng</a>, Amazon`, 'Đọc xong là sửa được phần gọi mạng của app ngay'],
  [`<a href="${SRC['and-offline'][0]}">Dựng app dùng được khi mất mạng</a>, Android`, 'Viết cho Android, nhưng dân iOS cũng theo được từng bước'],
  [`<a href="${SRC['stripe-idem'][0]}">API gọi lại mà không sợ trùng</a>, Stripe`, 'Vì sao khoá chống trùng phải do app sinh ra'],
  [`<a href="${SRC['sre-overload'][0]}">Xử lý khi quá tải</a>, Google`, 'Server từ chối thế nào, và app nên nghe lời ra sao'],
  [`<a href="${SRC['mk-lock'][0]}">Khoá dùng chung và thẻ có số</a>, Martin Kleppmann`, 'Một lỗi khó thấy, được giảng rất dễ hiểu']], 'Năm bài nên đọc trước và điều học được từ mỗi bài')}

Vài chương của Hello Interview, ByteByteGo và mấy cuốn sách phải trả tiền mới đọc được. Khoá chỉ xem mục lục của chúng để biết mình có bỏ sót chủ đề nào không, chứ không lấy làm nguồn cho bài nào.`,
      () => sourceList()],
      v: ['sorter', { title: 'Có tin được để đem vào bản vẽ không?', ask: 'Dùng luôn được chưa, hay phải tìm bản gốc?', yes: 'Dùng được', no: 'Tìm bản gốc', items: [
        { txt: 'Tài liệu của Apple ghi rằng push chạy nền không chắc tới đúng giờ.', yes: true, why: 'Người làm ra hệ thống nói về chính nó. Chỉ cần xem câu đó viết cho iOS bản nào.' },
        { txt: 'Một bài blog tóm tắt lại bài của Discord, có kèm con số.', yes: false, why: 'Con số hay bị chép sai hoặc đã cũ. Bài gốc của Discord vẫn mở được, và có ghi ngày.' },
        { txt: 'Số do chính bạn đo trên máy chủ của công ty.', yes: true, why: 'Đây là nguồn đáng tin nhất cho app của bạn. Nhớ ghi lại cách đo để nửa năm sau còn đo lại.' },
        { txt: 'Câu trả lời của trợ lý AI, viết rất trơn tru nhưng không có link.', yes: false, why: 'Nghe xuôi tai chưa chắc đã đúng. Xin nó link rồi tự mở ra đọc.' },
        { txt: 'Một RFC về khuôn báo lỗi của API.', yes: true, why: 'RFC đã ban hành thì không đổi nữa. Bản nháp thì khác, có thể đổi hoặc bị bỏ, nên phải xem ngày.' },
        { txt: 'Báo cáo của chính công ty bị sập, có ghi từng mốc giờ.', yes: true, why: 'Người trong cuộc viết nên rất cụ thể. Chỉ nhớ rằng họ viết cho khách hàng của họ đọc.' }] }] },
    { t: 'Khoá này được chấm ra sao, và còn thiếu gì', s: 'Bảng điểm', g: 't', src: ['bai', 'tinh', 'chay', 'oscqr-4'], d: [
      () => { const n = everyStep().length, [cov, all] = AUDIT.topicCount(), [got, goals] = AUDIT.goals(), deep = AUDIT.deep().length, made = AUDIT.taught().length, app = SNIPPETS.filter(s => s.lib).length, setup = SNIPPETS.filter(s => s.skip).length, na = AUDIT.wcagAll() - AUDIT.wcagPass(); return `Mười ba tiêu chí này được chốt từ trước khi viết bài đầu tiên. Hỏng một dòng là khoá chưa được đưa lên mạng. Đây là lần chấm cuối, trong tháng 12/2026:

${AUDIT.fixed(20, 36, grid('Tiêu chí|Kết quả|Kiểm bằng gì', [
  ['**Nguồn**', `${everyStep().filter(s => s.src?.length).length} trên ${n} bước có ghi nguồn`, 'Máy soát, bước nào thiếu là báo lỗi'],
  ['**Code**', `${SNIPPETS.length - app - setup} đoạn chạy ra đúng kết quả ghi trong bài. Còn ${app} đoạn cho iPhone chỉ biên dịch, và ${setup} đoạn là lệnh cài đặt`, 'Chạy lại trên Linux và macOS'],
  ['**Con số**', `${CALCS.length} phép tính, khớp hết`, 'Máy tính lại từng phép'],
  ['**Độ phủ**', `${cov} trên ${all} chủ đề, tức ${(cov / all * 100).toLocaleString('vi-VN', { maximumFractionDigits: 1 })}%`, 'So với 27 danh sách của sách, khoá học và công ty khác'],
  ['**Dùng được**', `${PROBLEMS.length} trên ${PROBLEMS.length} đề phỏng vấn công khai`, 'Giải từng đề, chỉ dùng những gì khoá đã dạy'],
  ['**Chiều sâu**', `${AUDIT.full()} trên ${deep} chương về kỹ thuật`, 'Đủ vấn đề, cách chạy bên dưới, con số, khi nào không cần, và app thấy gì khi hỏng'],
  ['**Mục tiêu**', `${got} trên ${goals} mục tiêu có bài kiểm`, 'Máy soát từng câu ôn và bài tập'],
  ['**Câu ôn**', '204 câu trắc nghiệm, câu nào cũng kể một tình huống', '31 quy tắc viết câu trắc nghiệm của nhóm Haladyna, máy soát trước rồi đọc lại từng câu'],
  ['**Cách dạy**', `${AUDIT.whole()} trên ${made} chương`, 'Năm nguyên tắc dạy học của Merrill, gồm bài toán thật, gợi bài cũ, làm mẫu, tự làm, và dùng vào việc của mình'],
  ['**Dễ hiểu**', 'Không từ nào dùng trước khi dạy, mỗi câu trung bình 15 chữ', 'Máy soát, rồi đọc lại cả khoá'],
  ['**Truy cập**', `${AUDIT.wcagPass()} tiêu chí đạt, ${na} tiêu chí không áp dụng`, 'WCAG 2.2, chuẩn quốc tế để ai cũng dùng được trang web, mức A và AA'],
  ['**Khoá trực tuyến**', `${AUDIT.oscqrAll()} trên ${AUDIT.oscqrAll()} tiêu chuẩn`, 'OSCQR, bộ tiêu chuẩn chấm khoá học của Đại học bang New York, bỏ phần cần có thầy cô'],
  ['**Giao diện**', 'Không lỗi, không trang nào phải cuộn ngang', 'Năm cỡ màn hình, nền sáng và nền tối']], 'Mười ba tiêu chí, kết quả và cách kiểm'))}

Đạt đủ mười ba dòng vẫn chưa phải là hoàn hảo. Có những điều chưa kiểm được, và bạn nên biết trước khi tin vào bảng:

- **Khoá tự chấm.** Bên viết cũng là bên chấm, chưa có ai khác chấm lại từ đầu.
- **Chưa đo được người học.** Chưa ai học hết khoá rồi làm bài kiểm tra, nên chưa biết học xong thật sự làm được tới đâu.
- **Số đo từ một máy.** Máy thuê 4 nhân, nên cỡ của con số thì tin được, còn từng con số thì máy của bạn sẽ khác.
- **Bốn đoạn code cho iPhone** mới chỉ được biên dịch, chưa chạy trên máy thật.
- **Người dùng trình đọc màn hình** chưa có ai thử giúp. Khoá mới soát bằng công cụ và bằng bàn phím.
- **Chữ trong hình** nhỏ hơn chữ trong bài. Trên điện thoại nó chỉ to bằng chừng hai phần ba, nên có lúc bạn phải phóng to.
- **86 liên kết nguồn** không mở lại được ở lần soát cuối, vì mạng của máy kiểm chỉ cho vào một số trang. Nội dung của chúng đã được đọc từ tệp gốc trước đó.

Muốn xem từng dòng được chấm ra sao thì bạn mở các phiếu này:`; },
      () => AUDIT.folds()],
      v: ['sorter', { title: 'Điều này đã được kiểm chưa?', ask: 'Khoá đã kiểm được điều này, hay chưa?', yes: 'Đã kiểm', no: 'Chưa kiểm', items: [
        { txt: 'Chạy đoạn code trong bài thì ra đúng dòng chữ ghi ở phần kết quả.', yes: true, why: 'Máy chép đúng những gì nút Sao chép đưa ra, chạy thử rồi so từng chữ.' },
        { txt: 'Học xong khoá này thì phỏng vấn đậu.', yes: false, why: 'Chưa có ai học hết rồi đi phỏng vấn để mà biết. Khoá chỉ chắc được là 31 đề công khai đều giải được.' },
        { txt: 'Server của công ty bạn cũng ghi được 45.000 đơn mỗi giây.', yes: false, why: 'Số đó đo trên một máy 4 nhân với bảng rất đơn giản. Trước khi tin, bạn hãy đo lại trên máy của mình.' },
        { txt: 'Mở bằng điện thoại thì không trang nào phải cuộn ngang.', yes: true, why: 'Máy mở từng trang ở năm cỡ màn hình rồi đo bề rộng.' },
        { txt: 'Người khiếm thị học được trọn khoá này bằng trình đọc màn hình.', yes: false, why: 'Hình nào cũng có lời tả và nút nào cũng bấm được bằng phím, nhưng chưa có người dùng thật nào thử giúp.' },
        { txt: 'Từ tiếng Anh nào cũng được giải thích trước khi dùng.', yes: true, why: 'Máy đi từng bước theo thứ tự học, gặp từ chưa dạy là báo lỗi.' }] }] }
  ],
  quiz: []
}
);

three('phong-van-5', 'Bản vẽ', 'Lúc trục trặc', 'Quanh bản vẽ');
three('bang-tin-6', 'Đang hiện', 'Để riêng', 'Nút tim');
three('voucher-6', 'Màn hình', 'App gọi', 'Thoát app');
three('video-ngan-6', 'Người xem', 'Mức nét', 'Tải trước');

Object.assign(EX, {
'phong-van': [
  ex('Rút một đoạn mô tả dài còn nửa trang yêu cầu', [EASY, 0], `
Khách hàng gửi bạn đoạn sau. “Bên anh có 40 phòng gym. Anh muốn app cho hội viên đặt lớp, xem lịch của huấn luyện viên, nhắc trước giờ tập, có bảng xếp hạng ai tập chăm nhất, tích điểm đổi quà, sau này bán cả đồ tập. Tối thứ hai mở lịch tuần mới là loạn, ai cũng giành lớp yoga. Cửa ra vào ở tầng hầm hay mất sóng mà hội viên phải đưa mã mới vào được.”

Bấm giờ năm phút, viết ra ba việc phải làm, hai mức phải đạt bằng con số, và một dòng để ngoài.`,
    'Tìm những câu có kèm nỗi khổ thật, như “loạn”, “giành”, “mất sóng”. Phần khó của đề nằm ở đó, không nằm ở câu dài nhất.', `
Một cách làm:

- **Phải làm.** Xem lịch tuần, đặt và huỷ chỗ trong lớp, vào cửa bằng mã kể cả khi mất sóng.
- **Phải đạt.** Lớp 20 chỗ thì không bao giờ nhận người thứ 21. Tối thứ hai, 5.000 người cùng mở lịch mà vẫn thấy trong một giây.
- **Để ngoài.** Bảng xếp hạng, điểm thưởng và bán đồ tập.

Con số 5.000 là giả định nên phải nói rõ cách tính. Mỗi phòng cứ cho 500 hội viên thì tất cả là ${calc('40 * 500', '20.000')} người, và một phần tư vào cùng lúc.

Người chấm muốn thấy bạn nhặt ra được hai câu nằm lẫn trong danh sách tính năng, một câu dẫn tới chuyện giành chỗ, một câu dẫn tới chuyện mất mạng. Dám để bảng xếp hạng ra ngoài cũng là một điểm cộng.`),
  ex('Sửa bốn câu trả lời nghe chưa ổn', [MID, 1], `
Bốn câu dưới đây nghe được trong các buổi phỏng vấn thử. Mỗi câu hãy viết lại sao cho có lý do, và có cả điều phải chịu hoặc lúc sẽ đổi ý:

- “Em dùng microservices cho dễ mở rộng.”
- “Phần đồng bộ thì chắc backend lo ạ.”
- “Em lưu 5.000 đơn vào «UserDefaults» cho đơn giản.”
- “Hỏi định kỳ hay mở kênh thì cũng tuỳ ạ.”`,
    'Thử hỏi lại từng câu “vì sao” và “rồi mất gì”. Câu nào không trả lời được là câu cần viết lại.', `
Một cách làm:

- “Nhóm có sáu người nên em để một server cho dễ sửa. Khi nào phần báo cáo làm chậm phần đặt đơn thì em tách riêng nó ra.”
- “Server giữ một cuốn sổ thay đổi, app nhớ mình đã đọc tới đâu. Có mạng lại thì app gửi việc đang chờ trước, rồi mới lấy phần mới. Đổi lại server phải giữ cuốn sổ đó 90 ngày.”
- “Em dùng SQLite, vì 5.000 đơn cần lọc theo ngày và theo trạng thái. «UserDefaults» chỉ hợp với vài cài đặt nhỏ. Đổi lại em phải lo nâng cấp cấu trúc khi app lên bản mới.”
- “Khách mở màn hình này vài phút mỗi ngày nên em hỏi 15 giây một lần. Nếu sau này họ để mở cả ngày thì em chuyển sang giữ kênh.”

Câu thứ hai là câu người làm mobile hay nói nhất, và cũng mất điểm nhiều nhất. Đồng bộ cần cả hai phía, mà phía app lại là phần của bạn.`),
  ex('Ngồi ghế người chấm', [MID, 2], `
Đề là “app ghi chú dùng trên nhiều máy”. Dưới đây là những gì Minh nói được trong 45 phút. Hãy chấm theo phiếu sáu mục ở bước 7, rồi chọn hai mục mà Minh sửa nhanh nhất.

- Minh hỏi có cần chia sẻ ghi chú không, người hỏi nói không. Minh chốt là tạo, sửa, xoá, tìm, xem được lúc mất mạng, và để phần chia sẻ ra ngoài.
- Minh nói app sẽ có “rất nhiều người dùng”.
- API gồm «GET /notes», «POST /notes», «PUT /notes/{id}» và «DELETE /notes/{id}».
- App có SQLite và màn hình đọc từ đó. Có mạng thì app tải lại toàn bộ ghi chú.
- “Hai máy cùng sửa thì bản lưu sau thắng. Cách này đơn giản, đổi lại có thể mất đoạn vừa viết ở máy kia.”
- “Mất mạng lúc đang lưu thì app báo lỗi và có nút thử lại.”`,
    'Đọc kỹ từng mức trong phiếu, đừng chấm theo cảm giác. Mục nào Minh mới kể tên mà chưa nói rõ thì chỉ được 1 điểm.', `
Một cách chấm:

- **Hỏi và chốt yêu cầu, 2 điểm.** Có việc phải làm, có phần để ngoài, nhưng chưa có mức nào bằng con số.
- **Tính ra con số, 1 điểm.** “Rất nhiều” chưa phải là con số.
- **API và dữ liệu, 1 điểm.** Mới kể địa chỉ, chưa nói gửi gì, nhận gì.
- **Phần nằm trong app, 2 điểm.** Có kho trong máy và màn hình đọc từ kho.
- **Khi hỏng, 1 điểm.** Báo lỗi rồi bắt khách tự thử lại.
- **Nói ra đánh đổi, 2 điểm.** Câu về bản lưu sau thắng nói được cả điều phải chịu.

Tổng cộng ${calc('2 + 1 + 1 + 2 + 1 + 2', '9')} trên 18. Hai mục sửa nhanh nhất là “Khi hỏng” và “Tính ra con số”. Chỉ cần nói “ghi chú lưu vào máy trước, kèm một việc trong hàng chờ gửi” thì mục đầu lên 2. Còn mục sau, thử nhẩm 500 ghi chú, mỗi cái 2 KB, là ${calc('500 * 2 / 1000', '1')} MB. Tải lại từng ấy mỗi lần mở app là phí, và con số đó dẫn thẳng tới việc chỉ lấy phần đã đổi.

Chấm bài người khác vài lần, bạn sẽ tự nghe ra mình đang thiếu gì khi nói.`),
  ex('Đề chỉ có phần app, chia giờ lại', [HARD, 0], `
Đề là “thiết kế một thư viện tải tệp cho các app trong công ty dùng chung”. Người hỏi nói thêm rằng server đã có sẵn, bạn chỉ lo phần trong điện thoại.

Hãy chia lại 45 phút, nói rõ đoạn nào phải đổi so với khung quen thuộc. Sau đó viết ra các hàm mà app khác sẽ gọi, vẽ các khối bên trong và chọn hai phần để đào sâu.`,
    'Với một thư viện thì “khách hàng” là lập trình viên khác, còn “API” là những hàm họ gọi. Hãy thử viết đoạn code của người dùng thư viện trước.', `
Một cách làm:

- **Hỏi, 5 phút.** Tệp lớn cỡ nào, tải mấy tệp cùng lúc, có phải tải tiếp khi app bị tắt không, có cần tạm dừng không, tệp hỏng thì sao. Chốt là tệp tới 2 GB, tắt app mở lại vẫn tải tiếp.
- **API, 8 phút.** Đoạn này đổi nhiều nhất, từ lời gọi tới server thành hàm cho người khác dùng. Hàm «download(url, priority)» trả về một phiếu. Trên phiếu có «pause()», «resume()», «cancel()» và một dòng tiến độ để vẽ thanh phần trăm.
- **Bản vẽ, 10 phút.** Danh sách việc cất trong máy, bộ xếp hàng cho tối đa ba tệp cùng lúc, phần tải, tệp tạm, bước kiểm tra, rồi mới đổi tên thành tệp thật. Nhờ đổi tên ở cuối mà không app nào đọc phải tệp dở.
- **Đào sâu 1, tải tiếp.** Đã có 700 MB thì chỉ xin phần còn lại bằng header «Range», kèm «If-Range» mang «ETag» cũ. Tệp trên server đã đổi thì server gửi lại từ đầu, nhờ vậy không bao giờ ghép hai nửa của hai bản khác nhau.
- **Đào sâu 2, chạy khi app không mở.** Giao cho phần tải nền của hệ điều hành, là «URLSession» chạy nền trên iOS và «WorkManager» trên Android. Đổi lại, thư viện không quyết được lúc nào chạy.
- **Nhìn lại, 5 phút.** Ổ đĩa đầy giữa chừng, hai màn hình cùng xin một tệp thì chỉ tải một lần, và tệp tạm bị bỏ quên thì ai dọn. Đổi tên hàm sẽ làm hỏng mọi app đang dùng, nên phải giữ hàm cũ một thời gian.

Người chấm muốn thấy bạn đứng vào chỗ người gọi hàm, và nói về lỗi mà không có server nào để đổ cho. Chương 51 đi trọn một đề cùng kiểu.`),
],
'bang-tin': [
  ex('Chỉ chép cho người còn mở app', [EASY, 0], `
Đoạn dưới chép sẵn bài của một quán cho cả bốn người theo dõi, trong khi Bình và Dũng lâu rồi không mở app. Hãy sửa để chỉ chép cho người có mở app trong 30 ngày qua, nhưng khi Bình quay lại thì vẫn thấy đủ bài.`,
    'Người không được chép thì chưa có danh sách. Lúc họ mở app, hãy lấy bài từ bảng bài gốc đúng một lần rồi cất lại.', `
Mỗi bài giờ chỉ ghi hai lần thay vì bốn. Ở app thật tỉ lệ còn chênh hơn nhiều, vì số tài khoản từng tạo thường gấp mấy lần số người mở app mỗi tháng.

Bình quay lại thì lần mở đầu chậm hơn một chút, vì server phải gộp như cách đọc trực tiếp. Từ lần sau Bình có danh sách như mọi người. Trong đoạn này Bình chỉ theo dõi một quán, còn app thật thì gộp bài của mọi nơi Bình theo dõi.`,
    swift({ now: `số lần ghi: 12
Bình mở app: [88, 87, 86]` })`
struct Fan { let name: String; let idleDays: Int }

struct Feeds {
  var posts: [Int] = []
  var lists: [String: [Int]] = [:]
  var writes = 0

  mutating func publish(_ id: Int, to fans: [Fan]) {
    posts.insert(id, at: 0)
    for fan in fans {
      lists[fan.name, default: []].insert(id, at: 0)
      writes += 1
    }
  }
  mutating func open(_ name: String) -> [Int] {
    lists[name] ?? []
  }
}

let fans = [Fan(name: "An", idleDays: 0),
            Fan(name: "Bình", idleDays: 45),
            Fan(name: "Chi", idleDays: 3),
            Fan(name: "Dũng", idleDays: 200)]
var feeds = Feeds()
for id in [86, 87, 88] { feeds.publish(id, to: fans) }
print("số lần ghi: \(feeds.writes)")
print("Bình mở app: \(feeds.open("Bình"))")
`,
    swift({ run: `số lần ghi: 6
Bình mở app: [88, 87, 86]` })`
struct Fan { let name: String; let idleDays: Int }

struct Feeds {
  var posts: [Int] = []
  var lists: [String: [Int]] = [:]
  var writes = 0

  mutating func publish(_ id: Int, to fans: [Fan]) {
    posts.insert(id, at: 0)
    for fan in fans where fan.idleDays <= 30 {
      lists[fan.name, default: []].insert(id, at: 0)
      writes += 1
    }
  }
  mutating func open(_ name: String) -> [Int] {
    if let list = lists[name] { return list }
    let list = Array(posts.prefix(20))
    lists[name] = list
    return list
  }
}

let fans = [Fan(name: "An", idleDays: 0),
            Fan(name: "Bình", idleDays: 45),
            Fan(name: "Chi", idleDays: 3),
            Fan(name: "Dũng", idleDays: 200)]
var feeds = Feeds()
for id in [86, 87, 88] { feeds.publish(id, to: fans) }
print("số lần ghi: \(feeds.writes)")
print("Bình mở app: \(feeds.open("Bình"))")
`),
  ex('Trộn bài của quán đông vào danh sách đã chép', [MID, 0], `
Hệ thống đang pha hai cách. Bài của quán thường đã chép sẵn vào danh sách của khách, còn bài của quán đông thì lấy lúc khách mở. Đoạn dưới ghép hai phần lại nhưng ghép sai, nên quán đông chiếm hết trang đầu.

Hãy trộn hai danh sách theo thứ tự mới nhất trước, lấy 5 bài, và đừng sắp xếp lại từ đầu. Mã bài lớn hơn là bài mới hơn.`,
    'Hai danh sách đều đã xếp sẵn. Mỗi lần chỉ cần nhìn bài đầu của hai bên rồi lấy bài mới hơn.', `
Vì cả hai phần đã xếp sẵn nên server chỉ cần đọc nhiều nhất 5 bài ở mỗi bên, dù quán đông có nửa triệu người theo dõi hay hàng nghìn bài cũ. Số việc phụ thuộc vào cỡ trang, không phụ thuộc vào độ đông của quán.

Khách theo dõi ba quán đông thì trộn bốn danh sách, cũng theo cách này. Còn khi thứ tự do máy chấm điểm, đây trở thành bước lấy bài đáng xét, rồi phần chấm điểm mới xếp lại.`,
    swift({ now: `Trà sữa 88: 97
Trà sữa 88: 93
Trà sữa 88: 90
Trà sữa 88: 89
Bún cô Ba: 95` })`
struct Post { let id: Int; let shop: String }

func feed(_ a: [Post], _ b: [Post], limit: Int) -> [Post] {
  Array((b + a).prefix(limit))
}

let copied = [Post(id: 95, shop: "Bún cô Ba"),
              Post(id: 91, shop: "Cơm tấm Lan"),
              Post(id: 84, shop: "Bún cô Ba")]
let busy = [97, 93, 90, 89].map {
  Post(id: $0, shop: "Trà sữa 88")
}
for p in feed(copied, busy, limit: 5) {
  print("\(p.shop): \(p.id)")
}
`,
    swift({ run: `Trà sữa 88: 97
Bún cô Ba: 95
Trà sữa 88: 93
Cơm tấm Lan: 91
Trà sữa 88: 90` })`
struct Post { let id: Int; let shop: String }

func feed(_ a: [Post], _ b: [Post], limit: Int) -> [Post] {
  var out: [Post] = [], i = 0, j = 0
  while out.count < limit {
    let x = i < a.count ? a[i] : nil
    let y = j < b.count ? b[j] : nil
    if let x, x.id > (y?.id ?? 0) {
      out.append(x); i += 1
    } else if let y {
      out.append(y); j += 1
    } else { break }
  }
  return out
}

let copied = [Post(id: 95, shop: "Bún cô Ba"),
              Post(id: 91, shop: "Cơm tấm Lan"),
              Post(id: 84, shop: "Bún cô Ba")]
let busy = [97, 93, 90, 89].map {
  Post(id: $0, shop: "Trà sữa 88")
}
for p in feed(copied, busy, limit: 5) {
  print("\(p.shop): \(p.id)")
}
`),
  ex('Cursor trỏ vào danh sách đã chốt', [MID, 1], `
Server trong đoạn dưới chấm điểm lại mỗi lần app xin một trang. Giữa hai trang, bài E được nhiều người thả tim nên trang 2 lặp lại bài C, còn bài E thì khách không thấy.

Hãy sửa để thứ tự được chốt lúc mở bảng tin. Cursor phải cho biết đang đọc danh sách nào và tới vị trí thứ mấy. Danh sách hết hạn rồi mà app vẫn xin trang kế thì sao?`,
    'Cất mảng đã xếp vào một từ điển theo mã danh sách. Trang kế chỉ đọc từ mảng đó, không chấm lại.', `
Trang 2 đọc tiếp đúng danh sách của lượt xem đó, nên không lặp cũng không sót. Đổi lại server phải cất 200 mã cho mỗi lượt xem. Nửa tiếng giờ trưa có chừng ${calc('2e6 * 5 * 0.4 / 4 / 1e6', '1')} triệu lượt mở, mỗi mã 8 byte, nên tất cả chỉ hết ${calc('1e6 * 200 * 8 / 1e9', '1,6')} GB, đủ nằm trong bộ nhớ của một máy Redis.

Danh sách hết hạn thì server báo cho app biết. App đừng tự lấy lại từ đầu rồi nối vào cuối, vì như vậy lại sinh ra bài trùng. Nó nên mời khách tải lại bảng tin.`,
    swift({ now: `trang 1: ["A", "B", "C"]
trang 2: ["C", "D", "F"]` })`
struct Server {
  var score = ["A": 9, "B": 8, "C": 7,
               "D": 6, "E": 5, "F": 4]

  func ranked() -> [String] {
    score.sorted { $0.value > $1.value }.map(\.key)
  }
  func page(skip n: Int) -> [String] {
    Array(ranked().dropFirst(n).prefix(3))
  }
}

var server = Server()
print("trang 1: \(server.page(skip: 0))")
server.score["E"] = 99
print("trang 2: \(server.page(skip: 3))")
`,
    swift({ run: `trang 1: ["A", "B", "C"]
trang 2: ["D", "E", "F"]
hết hạn: mời khách tải lại` })`
struct Cursor { let list: Int; let at: Int }

struct Server {
  var score = ["A": 9, "B": 8, "C": 7,
               "D": 6, "E": 5, "F": 4]
  var saved: [Int: [String]] = [:]

  func ranked() -> [String] {
    score.sorted { $0.value > $1.value }.map(\.key)
  }
  mutating func open() -> Cursor {
    let id = saved.count + 1
    saved[id] = ranked()
    return Cursor(list: id, at: 0)
  }
  func page(_ c: Cursor) -> (posts: [String], next: Cursor)? {
    guard let list = saved[c.list] else { return nil }
    let part = Array(list.dropFirst(c.at).prefix(3))
    return (part, Cursor(list: c.list, at: c.at + part.count))
  }
}

var server = Server()
var cursor = server.open()
if let p = server.page(cursor) {
  print("trang 1: \(p.posts)"); cursor = p.next
}
server.score["E"] = 99
if let p = server.page(cursor) {
  print("trang 2: \(p.posts)"); cursor = p.next
}
server.saved = [:]        // 30 phút sau, danh sách bị xoá
if server.page(cursor) == nil {
  print("hết hạn: mời khách tải lại")
}
`),
  ex('App công thức nấu ăn', [HARD, 2], `
Đề phỏng vấn. “Thiết kế app công thức nấu ăn. Khách tìm món, xem từng bước nấu có ảnh, lưu món yêu thích, hẹn giờ cho từng bước. Họ mở app trong bếp, tay ướt, có khi sóng yếu. Công ty tự soạn 5.000 công thức, mỗi tuần thêm vài chục.”

Hãy đi đủ năm đoạn của buổi thiết kế rồi mới mở lời giải.`,
    'Tính xem phần chữ của 5.000 công thức nặng bao nhiêu. Con số đó quyết định có cần ô tìm kiếm ở server hay không.', `
Một cách làm:

- **Chốt lại.** App tìm món, nấu theo từng bước, lưu món và hẹn giờ. Khách tự đăng công thức thì để ngoài. Phải đạt là món đã lưu nấu được trọn vẹn khi không có mạng.
- **Con số.** Chữ của một công thức khoảng 4 KB, nên cả kho chỉ ${calc('5000 * 4 / 1000', '20')} MB, tải hết về máy được. Ảnh thì không, vì mười tấm 150 KB cho mỗi món là ${calc('5000 * 10 * 0.15 / 1000', '7,5')} GB.
- **Bản vẽ.** Chữ nằm trong SQLite của máy, nên tìm món ngay tại chỗ, gõ tới đâu ra tới đó. Server chỉ còn hai việc là gửi phần thay đổi kể từ mốc lần trước, và đưa ảnh qua CDN.
- **Đào sâu 1, lưu để nấu.** Khách bấm lưu thì app tải đủ ảnh các bước của món đó rồi ghim lại, bộ nhớ có đầy cũng không xoá. Món chỉ xem qua thì ảnh nằm trong cache thường.
- **Đào sâu 2, hẹn giờ.** App bị dừng khi khoá màn hình, nên đừng tự đếm từng giây. Hãy ghi giờ kết thúc vào kho, rồi nhờ hệ điều hành hiện thông báo đúng lúc đó. Mở lại app thì tính số phút còn lại từ giờ đã ghi.
- **Nhìn lại.** Công thức được sửa lúc khách đang nấu dở thì giữ bản cũ tới khi nấu xong. Lưu và bỏ lưu là hai việc gửi lại mấy lần cũng được, nên đồng bộ giữa hai máy khá dễ.

Người chấm muốn thấy bạn nhận ra dữ liệu này nhỏ và ít đổi, nên gần như cả hệ thống nằm gọn trong máy khách. Vẽ một kho tìm kiếm riêng cho 5.000 công thức là dấu hiệu chưa tính thử.`),
],
'chat': [
  ex('Đã xem trên iPad, iPhone vẫn báo chưa đọc', [EASY, 1], `
Mỗi máy của Chi đang giữ mốc đã xem riêng, nên iPhone vẫn báo 5 tin chưa đọc dù Chi đã xem hết trên iPad. Hãy sửa để cả hai máy dùng chung một mốc. Cẩn thận với mốc của iPhone, nó tới trễ sau khi iPad đã xem xong.`,
    'Mốc đã xem chỉ được tăng. Nhận một mốc nhỏ hơn mốc đang có thì sao?', `
Người xem là Chi, nên server chỉ giữ một mốc cho Chi. Mốc 39 của iPhone tới trễ, và «max» giữ cho số không bị kéo lùi về 39.

Vì lấy số lớn hơn nên mốc gửi trùng hay tới lộn xộn đều cho ra cùng một kết quả. Loại dữ liệu này khỏi cần khoá chống trùng, cũng không cần hàng chờ gửi riêng. App chỉ gửi mốc mới nhất là đủ.`,
    swift({ now: `iPhone: 5 tin chưa đọc
iPad: 0 tin chưa đọc` })`
struct Reader {
  var seen: [String: Int] = [:]    // mỗi máy một mốc

  mutating func see(_ seq: Int, on device: String) {
    seen[device] = seq
  }
  func unread(on device: String, last: Int) -> Int {
    last - (seen[device] ?? 0)
  }
}

var chi = Reader()
chi.see(44, on: "iPad")
chi.see(39, on: "iPhone")          // tới trễ
for device in ["iPhone", "iPad"] {
  let n = chi.unread(on: device, last: 44)
  print("\(device): \(n) tin chưa đọc")
}
`,
    swift({ run: `iPhone: 0 tin chưa đọc
iPad: 0 tin chưa đọc` })`
struct Reader {
  private(set) var seen = 0        // một mốc cho cả người

  mutating func see(_ seq: Int) {
    seen = max(seen, seq)
  }
  func unread(last: Int) -> Int {
    last - seen
  }
}

var chi = Reader()
chi.see(44)                        // từ iPad
chi.see(39)                        // từ iPhone, tới trễ
for device in ["iPhone", "iPad"] {
  print("\(device): \(chi.unread(last: 44)) tin chưa đọc")
}
`),
  ex('Câu trả lời nằm trên câu hỏi', [MID, 0], `
Điện thoại của Chi chạy chậm năm phút. App đang xếp tin theo giờ của máy gửi nên câu trả lời của Chi nằm trên câu hỏi của An, và tin An đang gửi dở cũng chen vào giữa.

Hãy đổi cách xếp để mọi máy thấy cùng một thứ tự, và tin đang gửi luôn nằm cuối.`,
    'Tin đã gửi thì có số do server đánh. Tin đang gửi chưa có số, vậy so sánh thế nào?', `
Tin có số thì xếp theo số. Tin chưa có số thì coi như số rất lớn, nên nằm cuối, và giữa chúng với nhau thì theo thứ tự bấm gửi trên chính máy này. Ở đây so sánh giờ của điện thoại không sao, vì chỉ có một chiếc đồng hồ.

Giờ gửi vẫn được giữ lại để hiện cho người đọc. Nhiều app dùng giờ server nhận được tin cho việc này, để khỏi hiện một câu trả lời “gửi lúc 11:55” cho câu hỏi “gửi lúc 12:00”.`,
    swift({ now: `Mình tới sảnh rồi
Bạn tới đâu rồi?
Đợi mình xíu` })`
struct Message {
  let seq: Int?          // server đánh, nil là đang gửi
  let phoneTime: Int     // phút, theo máy người gửi
  let text: String
}

let list = [
  Message(seq: 41, phoneTime: 720, text: "Bạn tới đâu rồi?"),
  Message(seq: 42, phoneTime: 716, text: "Mình tới sảnh rồi"),
  Message(seq: nil, phoneTime: 722, text: "Đợi mình xíu"),
]
for m in list.sorted(by: { $0.phoneTime < $1.phoneTime }) {
  print(m.text)
}
`,
    swift({ run: `Bạn tới đâu rồi?
Mình tới sảnh rồi
… Đợi mình xíu` })`
struct Message {
  let seq: Int?          // server đánh, nil là đang gửi
  let phoneTime: Int     // phút, theo máy người gửi
  let text: String

  // so số trước, bằng nhau (cùng đang gửi) mới so giờ
  var order: (Int, Int) { (seq ?? .max, phoneTime) }
}

let list = [
  Message(seq: 41, phoneTime: 720, text: "Bạn tới đâu rồi?"),
  Message(seq: 42, phoneTime: 716, text: "Mình tới sảnh rồi"),
  Message(seq: nil, phoneTime: 722, text: "Đợi mình xíu"),
]
for m in list.sorted(by: { $0.order < $1.order }) {
  print(m.seq == nil ? "… \(m.text)" : m.text)
}
`),
  ex('Danh bạ hiện ai đang online', [MID, 1], `
Đề phỏng vấn. “Thiết kế danh bạ của công ty, mỗi người có chấm xanh nếu đang online, và dòng ‘hoạt động 5 phút trước’ nếu không. Mỗi người có khoảng 500 liên hệ, lúc đông có một triệu người online.”

Hãy tính số tin phải đẩy nếu cứ ai đổi trạng thái là báo cho mọi liên hệ, rồi tìm cách giảm con số đó.`,
    'Một màn hình điện thoại hiện được bao nhiêu dòng danh bạ? Và có bao nhiêu người đang mở đúng màn hình đó?', `
Một cách làm:

- **Con số.** Mỗi người đổi trạng thái chừng 20 lần một ngày. Báo cho cả 500 liên hệ thì mỗi giây có ${calc('1e6 * 20 * 500 / 86400', '115.741')} tin, mà gần như không ai đang nhìn.
- **Chỉ báo cho người đang nhìn.** App gửi lên danh sách 12 người đang hiện trên màn hình, kéo tới đâu thì đổi danh sách tới đó. Server hỏi trạng thái của 12 người này một lần, rồi chỉ đẩy thay đổi của họ. Rời màn hình là bỏ đăng ký.
- **Thế nào là online.** Người đó có ít nhất một kênh đang mở. Kênh vừa đứt thì đợi 30 giây rồi mới báo tắt, không thì ai đi thang máy cũng nhấp nháy.
- **Cất ở đâu.** Trong Redis, mỗi người một dòng có hạn dùng 60 giây, và kênh còn sống thì gia hạn. Máy giữ kênh chết đột ngột thì dòng tự hết hạn. Chỉ giờ hoạt động cuối cùng mới ghi xuống database.
- **Khi hỏng.** Phần trạng thái sập thì danh bạ vẫn mở được từ kho trong máy, chỉ là không có chấm xanh. Đừng hiện mọi người thành offline, vì đó là thông tin sai.
- **Riêng tư.** Cho người dùng tắt chấm xanh của mình. Server phải lọc trước khi gửi đi, chứ không để app tự giấu.

Người chấm muốn nghe con số ở dòng đầu, vì nó khiến cách làm đơn giản nhất trở thành cách không dùng được.`),
  ex('Chat với trợ lý AI trả lời dần từng chữ', [HARD, 2], `
Đề phỏng vấn. “Thiết kế app chat với một trợ lý AI. Câu trả lời hiện dần từng chữ, dừng giữa chừng được, xem lại được các cuộc trò chuyện cũ trên mọi máy. Mô hình AI có sẵn rồi, em cứ coi nó là một dịch vụ trả lời chậm và đắt tiền.”

Lấy một triệu người mỗi ngày, mỗi người hỏi 10 câu, mỗi câu trả lời kéo dài khoảng 20 giây.`,
    'Con số đáng tính không phải số câu hỏi mỗi giây, mà là số câu trả lời đang chạy cùng một lúc.', `
Một cách làm:

- **Con số.** Lúc đông có ${calc('1e6 * 10 * 0.4 / 7200', '556')} câu hỏi mỗi giây, mỗi câu chạy 20 giây, nên có ${calc('556 * 20', '11.120')} câu trả lời đang chạy cùng lúc. Chính con số này quyết định cần bao nhiêu máy chạy mô hình.
- **API.** «POST /chats/{id}/messages» kèm mã tin do app sinh. Server ghi câu hỏi rồi trả lời bằng SSE, mỗi mẩu chữ có một số thứ tự. Chỉ có server nói nhiều nên chưa cần WebSocket.
- **Đào sâu 1, rớt mạng giữa câu.** Mô hình vẫn chạy tiếp ở server, các mẩu chữ được ghi tạm vào Redis. App nối lại, nói số mẩu cuối đã nhận, lấy phần thiếu rồi nghe tiếp. Gửi lại câu hỏi như câu mới thì tốn tiền thêm lần nữa, nên mã tin phải giữ nguyên.
- **Đào sâu 2, đông quá sức.** Câu hỏi vào hàng đợi, app hiện “đang đợi tới lượt”. Hạn mức tính theo số chữ đã dùng chứ không theo số lần hỏi. Người dùng bấm dừng thì phải báo tới tận máy chạy mô hình, không thì nó vẫn chạy tiếp cho không ai đọc.
- **Trong app.** Gom các mẩu chữ rồi vẽ khoảng 10 lần mỗi giây, vì vẽ lại theo từng chữ sẽ giật và tốn pin. Màn hình tự cuộn theo chữ mới, nhưng khách vừa kéo lên đọc lại thì ngừng cuộn.
- **Khi hỏng.** Mô hình lỗi giữa chừng thì giữ phần đã có và hiện nút “viết tiếp”. Câu trả lời xong rồi mới ghi vào database, thành một tin bình thường như chat với người.

Người chấm muốn thấy bạn nhận ra đây vẫn là bài chat, chỉ khác là tin nhắn tới từng mẩu và mỗi tin tốn tiền thật.`),
  ex('Hệ thống gửi thông báo dùng chung cho cả công ty', [HARD, 0], `
Đề phỏng vấn. “Công ty có mười nhóm, nhóm nào cũng tự gửi push, SMS và email cho khách. Khách than là bị làm phiền, có lúc nhận trùng, trong khi mã đăng nhập thì tới trễ. Em thiết kế giúp anh một hệ thống gửi thông báo dùng chung.”

Mỗi ngày có 500.000 đơn, mỗi đơn báo 4 lần. Mỗi tuần có vài đợt khuyến mãi gửi cho hai triệu khách.`,
    'Mã đăng nhập và khuyến mãi đi chung một hàng thì chuyện gì xảy ra? Và ai là người biết khách hôm nay đã nhận bao nhiêu thông báo?', `
Một cách làm:

- **Chốt lại.** Ba kênh, ba mức gấp là mã đăng nhập, tin về đơn hàng và khuyến mãi. Khách tắt được từng loại. Mã đăng nhập phải tới trong 5 giây.
- **Con số.** Tin đơn hàng chỉ ${calc('500000 * 4 * 0.4 / 7200', '111')} cái mỗi giây lúc trưa. Một đợt khuyến mãi rải trong 30 phút lại là ${calc('2e6 / 1800', '1.111')} cái mỗi giây, đủ sức chắn đường mã đăng nhập.
- **API.** «POST /notify» gồm mã yêu cầu, người nhận, loại tin và dữ liệu điền vào mẫu. Nhóm gọi tự sinh mã, nên gửi lại không thành hai thông báo.
- **Bản vẽ.** Ghi yêu cầu rồi đưa vào hàng đợi, mỗi mức gấp một hàng. Worker xem khách có cho phép loại này không, hôm nay đã nhận mấy cái, rồi chọn kênh. Mỗi kênh lại có hàng đợi riêng để gọi APNs, FCM, nhà mạng hay nhà gửi email.
- **Đào sâu 1, không làm phiền và không trùng.** Đếm số tin khuyến mãi của từng khách trong ngày, quá hai cái thì bỏ, ban đêm thì để tới sáng. Worker có thể nhận một việc hai lần, nên ghi cặp (mã yêu cầu, kênh) trước khi gửi.
- **Đào sâu 2, một kênh bị hỏng.** Nhà mạng chậm thì chỉ hàng đợi SMS dài ra, push vẫn đi. Mã đăng nhập đợi quá 10 giây thì chuyển sang nhà mạng thứ hai. Mã đã hết hạn thì bỏ, đừng gửi nữa.
- **Nhìn lại.** Đo phần trăm tới tay trong 5 giây, tách riêng từng loại. APNs hay FCM báo token không còn thì xoá token.

Người chấm muốn thấy hai hàng đợi tách nhau, vì lời than thứ ba của khách nằm đúng ở đó. Nếu bạn còn hỏi “nhóm nào được quyền gửi tin gấp” thì đó là câu hỏi của mức staff.`),
],
'ban-do': [
  ex('Chấm chạy lùi sau khi ra khỏi hầm', [EASY, 1], `
Shipper vừa ra khỏi đoạn mất sóng. Điểm mới nhất về trước, còn cụm điểm cũ về sau, nên chấm đang ở mét thứ 224 lại quay về 96 rồi mới chạy tới. Hãy sửa để chấm không chạy lùi.`,
    'Mỗi điểm đều có giờ đo. Điểm vừa nhận đo trước điểm đang hiện thì có nên hiện nó không?', `
Giờ đo mới cho biết điểm nào mới hơn, chứ thứ tự tới tay app thì không. Điểm cũ vẫn có ích cho phần lịch sử, chỉ là đừng đem ra vẽ.

Hãy so giờ đo của cùng một chiếc điện thoại với nhau. Lấy giờ của máy khách ra so thì hai đồng hồ lệch nhau vài phút là hỏng hết.`,
    swift({ now: '[0, 32, 64, 224, 96, 128, 160, 192, 256]' })`
struct Fix {
  let time: Int   // giây, đo trên máy shipper
  let x: Int      // mét
}

struct Screen {
  var dot = Fix(time: -1, x: 0)

  mutating func receive(_ f: Fix) {
    dot = f
  }
}

var screen = Screen()
var seen: [Int] = []
for t in [0, 4, 8, 28, 12, 16, 20, 24, 32] {
  screen.receive(Fix(time: t, x: t * 8))
  seen.append(screen.dot.x)
}
print(seen)
`,
    swift({ run: '[0, 32, 64, 224, 224, 224, 224, 224, 256]' })`
struct Fix {
  let time: Int   // giây, đo trên máy shipper
  let x: Int      // mét
}

struct Screen {
  var dot = Fix(time: -1, x: 0)

  mutating func receive(_ f: Fix) {
    guard f.time > dot.time else { return }
    dot = f
  }
}

var screen = Screen()
var seen: [Int] = []
for t in [0, 4, 8, 28, 12, 16, 20, 24, 32] {
  screen.receive(Fix(time: t, x: t * 8))
  seen.append(screen.dot.x)
}
print(seen)
`),
  ex('Chấm cắt qua góc nhà ở ngã tư', [MID, 1], `
Ở khúc cua, chấm trượt thẳng từ điểm trước tới điểm sau nên cắt chéo qua một căn nhà. App đã có sẵn tuyến đường của đơn trong tay. Hãy cho chấm trượt dọc theo tuyến đường đó.

Điểm trước nằm cách đầu tuyến 14 m, điểm sau cách đầu tuyến 46 m, và khúc cua ở mét thứ 30.`,
    'Nếu biết shipper đã đi được bao nhiêu mét trên tuyến, thì chỉ cần trượt con số đó. Đổi từ số mét ra toạ độ là việc của tuyến đường.', `
Khi đã có tuyến đường, vị trí của shipper gói lại thành một con số, là số mét đã đi. Trượt con số đó từ 14 tới 46 thì chấm tự biết rẽ ở mét thứ 30.

Cách này còn cho hai lợi ích nữa. Tin đẩy xuống nhỏ hơn, vì chỉ cần một con số thay cho cặp toạ độ. Và quãng đường còn lại tính được ngay bằng một phép trừ. Lúc shipper rời khỏi tuyến thì con số này hết đúng, nên server gửi lại toạ độ và một tuyến mới.`,
    swift({ now: `(18, 4) trong nhà
(22, 8) trong nhà
(26, 12) trong nhà` })`
struct Point { let x: Double, y: Double }

let a = Point(x: 14, y: 0)
let b = Point(x: 30, y: 16)
for k in [0.25, 0.5, 0.75] {
  let x = a.x + (b.x - a.x) * k
  let y = a.y + (b.y - a.y) * k
  let onRoad = y == 0 || x == 30
  print("(\(Int(x)), \(Int(y))) \(onRoad ? "trên đường" : "trong nhà")")
}
`,
    swift({ run: `(22, 0) trên đường
(30, 0) trên đường
(30, 8) trên đường` })`
struct Point { let x: Double, y: Double }

struct Route {
  let points: [Point]

  // toạ độ của điểm cách đầu tuyến bấy nhiêu mét
  func at(_ meters: Double) -> Point {
    var left = meters
    for (a, b) in zip(points, points.dropFirst()) {
      let long = hypot(b.x - a.x, b.y - a.y)
      if left <= long {
        let k = left / long
        return Point(x: a.x + (b.x - a.x) * k,
                     y: a.y + (b.y - a.y) * k)
      }
      left -= long
    }
    return points.last!
  }
}

let route = Route(points: [Point(x: 0, y: 0),
                           Point(x: 30, y: 0),
                           Point(x: 30, y: 60)])
let from = 14.0, to = 46.0
for k in [0.25, 0.5, 0.75] {
  let p = route.at(from + (to - from) * k)
  let onRoad = p.y == 0 || p.x == 30
  print("(\(Int(p.x)), \(Int(p.y))) \(onRoad ? "trên đường" : "trong nhà")")
}
`),
  ex('Bảng giá cổ phiếu đổi liên tục', [MID, 0], `
Đề phỏng vấn. “Thiết kế app xem giá cổ phiếu. Khách theo dõi khoảng 30 mã, giá trên màn hình phải đổi theo sàn, và đặt lệnh mua bán được ngay ở đó.”

Lúc cao điểm, sàn phát ra 50.000 lần đổi giá mỗi giây cho 2.000 mã, và có một triệu khách đang mở app. Hãy bắt đầu bằng cách so với đề shipper, xem mỗi con số ở đây có bao nhiêu người đọc.`,
    'Mỗi mã đổi giá 25 lần một giây. Mắt người đọc kịp mấy lần?', `
Một cách làm:

- **So với đề shipper.** Vị trí thì một người đọc, còn giá của một mã nóng có cả trăm nghìn người đọc. Vì vậy giá phải ghi một lần rồi phát ra cho thật nhiều người.
- **Con số.** Mỗi mã đổi ${calc('50000 / 2000', '25')} lần mỗi giây, 30 mã là ${calc('25 * 30', '750')} tin mỗi giây cho một khách. Mắt người không đọc kịp, mà máy thì nóng lên.
- **Phát giá.** Mỗi máy giữ kênh nhận đủ 2.000 mã, nhớ giá mới nhất của từng mã, rồi 4 lần mỗi giây mới gửi cho khách một gói. Gói chỉ gồm những mã đang nằm trên màn hình. Từ 750 tin còn 4 tin, và giá hiện ra vẫn là giá mới nhất.
- **Trong app.** Cuộn tới đâu thì báo danh sách mã tới đó. Mất kênh quá năm giây thì giá chuyển màu xám kèm giờ cập nhật.
- **Đặt lệnh đi đường khác.** Lệnh gửi bằng «POST» với khoá chống trùng, kèm mức giá mà khách đã nhìn thấy. Lúc khớp mà giá lệch quá mức khách cho phép thì từ chối. Đang mất kênh thì khoá nút mua, vì khách đang nhìn giá cũ.
- **Biểu đồ.** Giá của những ngày trước không đổi nữa nên để ở CDN, chỉ phần hôm nay mới hỏi server.

Người chấm muốn nghe bạn tách hai loại giá. Giá để xem thì bỏ bớt được, còn giá để khớp lệnh thì phải đúng từng đồng.`),
  ex('Thư viện chia sẻ vị trí cho app khác nhúng vào', [HARD, 1], `
Đề phỏng vấn. “Viết một thư viện để app nào nhúng vào cũng có tính năng chia sẻ vị trí với bạn bè trong một khoảng thời gian. Người dùng thư viện là lập trình viên của các công ty khác.”

Phần server của họ tự lo. Bạn thiết kế những hàm họ sẽ gọi, và những gì thư viện tự làm bên trong.`,
    'Người nhúng thư viện không biết gì về pin hay sai số. Họ chỉ biết nói “đang đi xe” hay “đang đi bộ”.', `
Một cách làm:

- **Chốt lại.** Chạy được khi khoá máy, tự tắt khi hết giờ, và không làm app của người ta bị treo hay hao pin quá mức.
- **Hàm để gọi.** Ba hàm là đủ, gồm «start(until:mode:)», «stop()» và một dòng trạng thái để app vẽ màn hình. «mode» có ba kiểu là đi xe, đi bộ và tự nhận biết. Đừng bắt họ chọn sai số bao nhiêu mét hay mấy giây gửi một lần.
- **Phần gửi để họ thay được.** Thư viện đưa ra từng cụm điểm qua một giao diện nhỏ, app muốn gửi về đâu thì tự viết. Thư viện chỉ kèm sẵn một bản gửi bằng HTTP.
- **Đào sâu 1, quyền và pin.** Thư viện không tự hiện hộp xin quyền, vì app mới biết lúc nào nên hỏi. Chưa có quyền thì trả lỗi nói rõ thiếu quyền gì. Đứng yên thì ngừng đo, app gọi «start» hai lần thì vẫn chỉ có một nguồn vị trí.
- **Đào sâu 2, mất mạng.** Điểm ghi xuống máy, có trần 5.000 điểm, gửi theo cụm. Hết giờ chia sẻ thì xoá phần chưa gửi, vì người kia không còn quyền xem nữa.
- **Riêng tư.** Hạn chia sẻ phải do server giữ, vì app bị tắt thì không ai bấm «stop». Màn hình luôn có dấu hiệu là đang chia sẻ.
- **Nhìn lại.** Có một nguồn vị trí giả để họ viết test, có công tắc ghi nhật ký. Hàm cũ chỉ bỏ sau khi đã báo trước một bản lớn.

Người chấm muốn thấy bạn đứng ở vai người nhúng thư viện. Hàm nào cũng phải trả lời được “gọi sai thì chuyện gì xảy ra”.`),
  ex('Gọi xe, từ lúc bấm đặt tới lúc có tài xế', [HARD, 0], `
Đề phỏng vấn. “Thiết kế app gọi xe. Khách chọn điểm đến, thấy giá, bấm đặt, và có tài xế trong vòng một phút.”

Có một triệu tài xế đang bật app, giờ cao điểm có 3.000 chuyến mỗi giây. Phần theo dõi xe trên bản đồ thì chương này đã làm, bạn tập trung vào phần ghép khách với tài xế.`,
    'Mời cùng lúc hai mươi tài xế thì nhanh có người nhận. Mười chín người còn lại thấy gì?', `
Một cách làm:

- **Con số.** Một triệu tài xế gửi 4 giây một lần là ${calc('1e6 / 4', '250.000')} vị trí mỗi giây. Một máy Redis đã đo nhận được 110.000, nên cần ít nhất ${calc('Math.ceil(250000 / 110000)', '3')} máy. Chia theo thành phố là vừa, vì không ai ghép tài xế ở thành phố khác.
- **API.** «POST /quotes» trả về giá kèm một mã báo giá có hạn năm phút. «POST /rides» gửi mã đó cùng khoá chống trùng, và trả về ngay trạng thái “đang tìm”. Kết quả thì tới sau, qua kênh đang mở.
- **Đào sâu 1, chọn ai.** Lọc 20 tài xế gần nhất theo ô, hỏi đường cho 20 người đó rồi xếp theo thời gian tới. Mời lần lượt từng người, mỗi người 10 giây. Mời cả 20 thì nhanh hơn, nhưng 19 người bấm vào rồi thấy “đã có người nhận”. Vài lần như vậy là họ hết muốn mở app.
- **Đào sâu 2, một tài xế chỉ một chuyến.** Lúc mời thì giữ chỗ tài xế trong 10 giây. Lúc nhận thì sửa bằng một câu có điều kiện là tài xế còn rảnh, sửa được không dòng nào nghĩa là đã muộn.
- **Trong app.** Khách thoát ra rồi vào lại vẫn thấy đang tìm, vì trạng thái nằm ở server. Tài xế bấm nhận đúng lúc rớt mạng thì app gửi lại với cùng mã, và nhận lại đúng câu trả lời cũ.
- **Khi hỏng.** Dịch vụ tính đường chết thì ghép tạm theo đường chim bay. Quá một phút chưa có ai thì nói thật với khách, đừng để vòng xoay chạy mãi.

Người chấm muốn thấy bạn nghĩ cho cả tài xế. Một lựa chọn nhanh cho khách mà làm tài xế bực thì vài tháng sau khách cũng không có xe.`),
],
'voucher': [
  ex('Sắp tới lượt mới cần hỏi dày', [EASY, 2], `
App đang hỏi CDN mỗi giây một lần để biết cửa mở tới số nào. Người mang số 9.000 phải hỏi 24 lần, trong khi 20 lần đầu chắc chắn chưa tới lượt. Hãy sửa hàm «pause» để càng gần tới lượt thì hỏi càng dày, mà vẫn vào đúng lúc như cũ.`,
    'Biết còn cách bao nhiêu số và mỗi giây mở bao nhiêu số thì đoán được còn bao nhiêu giây. Đợi hết chừng đó thì hơi liều, vậy đợi một nửa thôi.', `
Đợi một nửa quãng còn lại thì không bao giờ ngủ quên quá giờ, kể cả khi cửa mở chậm hơn dự tính. Người số 9.000 chỉ hỏi 8 lần mà vẫn vào ở giây 23.

CDN thừa sức trả lời cả khi hỏi dày. Bên được lợi là điện thoại, vì mỗi lần hỏi là một lần sóng phải thức. Trong app thật hãy cộng thêm một khoảng ngẫu nhiên ngắn, để những người có số gần nhau không hỏi cùng một lúc.`,
    swift({ now: `số 950: hỏi 4 lần, vào ở giây 3
số 5000: hỏi 14 lần, vào ở giây 13
số 9000: hỏi 24 lần, vào ở giây 23` })`
// còn bao nhiêu giây nữa thì hỏi lại
func pause(mine: Int, open: Int) -> Int {
  1
}

for mine in [950, 5_000, 9_000] {
  var now = 0, calls = 0
  while true {
    let open = now * 400             // CDN trả về
    calls += 1
    if open > mine { break }
    now += pause(mine: mine, open: open)
  }
  print("số \(mine): hỏi \(calls) lần, vào ở giây \(now)")
}
`,
    swift({ run: `số 950: hỏi 4 lần, vào ở giây 3
số 5000: hỏi 7 lần, vào ở giây 13
số 9000: hỏi 8 lần, vào ở giây 23` })`
// còn bao nhiêu giây nữa thì hỏi lại
func pause(mine: Int, open: Int) -> Int {
  let left = (mine - open) / 400     // số giây còn lại
  return max(1, left / 2)
}

for mine in [950, 5_000, 9_000] {
  var now = 0, calls = 0
  while true {
    let open = now * 400             // CDN trả về
    calls += 1
    if open > mine { break }
    now += pause(mine: mine, open: open)
  }
  print("số \(mine): hỏi \(calls) lần, vào ở giây \(now)")
}
`),
  ex('Voucher hết hạn giữ mà không quay lại', [MID, 1], `
Đợt bán báo còn 0 voucher, trong khi có hai khách đã giữ quá năm phút mà không trả tiền. Việc chạy định kỳ có xoá tên hai người này, nhưng số voucher vẫn là 0.

Hãy viết lại thành **một câu lệnh** vừa xoá vừa cộng trả đúng số voucher, sao cho chạy hai lần liên tiếp cũng không cộng dư.`,
    'Câu «DELETE … RETURNING» cho biết đã xoá những ai. Đặt nó trong «WITH», rồi đếm số dòng đó để cộng.', `
Xoá và cộng nằm trong một câu nên hoặc cả hai cùng xảy ra, hoặc không việc nào xảy ra. Chạy lần thứ hai thì xoá được 0 dòng, nên cộng thêm 0. Hai server cùng chạy câu này một lúc cũng không sao, vì mỗi dòng chỉ có một bên xoá được.

Còn một khe hở là khách bấm trả tiền đúng giây cuối. Vì vậy trước khi trừ tiền, server phải gia hạn cho dòng giữ chỗ, và gia hạn được 0 dòng thì không trừ nữa.`,
    pg({ now: `0
1
4` })`
CREATE TABLE sales(id int PRIMARY KEY, remaining int);
CREATE TABLE claims(
  sale int, customer int, until timestamptz, paid boolean,
  PRIMARY KEY (sale, customer));
INSERT INTO sales VALUES (9, 0);
INSERT INTO claims VALUES
  (9, 1, now() - interval '1 min', true),
  (9, 2, now() - interval '2 min', false),
  (9, 3, now() - interval '1 min', false),
  (9, 4, now() + interval '3 min', false);

DELETE FROM claims
WHERE sale = 9 AND NOT paid AND until < now();

SELECT remaining FROM sales WHERE id = 9;
SELECT customer FROM claims ORDER BY customer;
`,
    pg({ run: `2
1
4` })`
CREATE TABLE sales(id int PRIMARY KEY, remaining int);
CREATE TABLE claims(
  sale int, customer int, until timestamptz, paid boolean,
  PRIMARY KEY (sale, customer));
INSERT INTO sales VALUES (9, 0);
INSERT INTO claims VALUES
  (9, 1, now() - interval '1 min', true),
  (9, 2, now() - interval '2 min', false),
  (9, 3, now() - interval '1 min', false),
  (9, 4, now() + interval '3 min', false);

WITH gone AS (
  DELETE FROM claims
  WHERE sale = 9 AND NOT paid AND until < now()
  RETURNING customer)
UPDATE sales
SET remaining = remaining + (SELECT count(*) FROM gone)
WHERE id = 9;

SELECT remaining FROM sales WHERE id = 9;
SELECT customer FROM claims ORDER BY customer;
`),
  ex('Đặt phòng khách sạn theo đêm', [MID, 1], `
Đề phỏng vấn. “Thiết kế phần đặt phòng cho một app khách sạn. Khách chọn ngày đến, ngày đi, loại phòng rồi trả tiền.”

Có 5.000 khách sạn, mỗi nơi bốn loại phòng, và không có lúc nào đông đột biến. Hãy bắt đầu bằng câu hỏi món hàng đang bán ở đây là gì.`,
    'Khách ở ba đêm 10, 11 và 12. Đêm 11 đã hết phòng thì hai đêm kia còn bán cho người này được không?', `
Một cách làm:

- **Món hàng là một đêm.** Mỗi dòng trong bảng là một cặp (loại phòng, đêm) kèm số phòng còn lại. Bán trước một năm thì có ${calc('5000 * 4 * 365', '7.300.000')} dòng, một database dư sức. Số phòng cụ thể thì lúc khách tới mới giao.
- **Đặt ba đêm** là một transaction trừ ba dòng, theo thứ tự ngày để hai khách không khoá chéo nhau. Có một đêm trừ được 0 dòng thì bỏ cả ba.
- **Tìm phòng và đặt phòng là hai việc khác nhau.** Tìm thì đọc từ cache hoặc bản sao, trễ vài phút cũng được. Con số phải đúng chỉ vào lúc bấm đặt.
- **Giữ phòng 15 phút** trong lúc nhập thẻ, và giữ luôn cả giá, để khách không thấy giá nhảy ở màn hình cuối.
- **Ngày thì theo lịch của khách sạn.** App gửi chữ «2027-03-12», đừng gửi một thời điểm. Khách ở Hà Nội đặt phòng bên Mỹ mà đổi sang giờ địa phương thì rất dễ lệch mất một đêm.
- **Bán quá số phòng** một chút là chuyện nhiều khách sạn cố ý làm, vì luôn có người huỷ. Hãy để đó là một con số mà chủ khách sạn tự đặt.
- **Trong app.** Giữ lại những gì khách đã chọn. Mất mạng lúc trả tiền thì hỏi lại bằng mã đặt phòng.

Người chấm muốn thấy bạn nhận ra món hàng là một đêm chứ không phải một căn phòng. Nhận ra rồi thì những phần còn lại gần giống chương này.`),
  ex('Đặt vé máy bay, đang điền dở thì có điện thoại', [MID, 2], `
Đề phỏng vấn. “Đặt vé máy bay có năm màn hình, là chọn chuyến, nhập tên hành khách, chọn ghế, mua hành lý và trả tiền. Khách hay bỏ dở để nghe điện thoại hoặc mở app ngân hàng, rồi quay lại thì mất hết. Em sửa giúp anh.”

Hãy nói rõ phần nào nằm trong máy, phần nào nằm ở server, và chuyện gì xảy ra khi trả tiền hỏng.`,
    'Có những dữ liệu khách tự gõ vào, và có những dữ liệu do hãng bay quyết định. Loại nào cũ đi thì gây ra chuyện?', `
Một cách làm:

- **Bản nháp nằm trong máy.** Mỗi lần sang màn hình mới, app ghi cả bản nháp xuống database của máy, gồm đang ở bước nào và những gì đã điền. Hệ điều hành có tắt app thì mở lại vẫn còn.
- **Dữ liệu nhạy cảm.** Số hộ chiếu thì mã hoá, và xoá khi đặt xong hoặc sau một ngày. Số thẻ thì không ghi xuống máy.
- **Giá và ghế thuộc về server.** Khách quay lại thì app gửi mã giữ chỗ lên hỏi trước. Còn hạn thì đi tiếp. Hết hạn thì giữ nguyên tên hành khách, chỉ mời khách chọn lại ghế.
- **Giá đổi giữa chừng** thì hiện giá cũ, giá mới và đợi khách đồng ý. Đừng lặng lẽ thay con số ở màn hình cuối.
- **Trả tiền.** App ngân hàng mở ra thì app của mình có thể bị tắt. Mã của lần trả tiền đã nằm trong máy, nên mở lại là hỏi được kết quả. Thẻ bị từ chối thì chỉ làm lại màn hình cuối, và lần trả mới dùng một mã mới.
- **Đồng hồ giữ ghế** đếm theo hạn mà server trả về, và vẫn đúng khi khách rời app mười phút rồi quay lại.

Người chấm muốn thấy một ranh giới rõ ràng. Máy giữ những gì khách đã gõ, còn server giữ giá, ghế và tiền.`),
  ex('Mở bán vé concert có chọn ghế', [HARD, 0], `
Đề phỏng vấn. “Sân vận động có 50.000 ghế, hai triệu người chờ mở bán lúc 10 giờ. Khách tự chọn ghế trên sơ đồ, mỗi người tối đa bốn vé, và mất chừng bốn phút từ lúc vào tới lúc trả tiền xong.”

Hệ thống bán chịu được 8.000 người cùng chọn ghế một lúc. Hãy so với đợt voucher, xem cánh cửa của phòng chờ phải khác đi thế nào.`,
    'Mua voucher thì bấm một cái là xong, còn ở đây mỗi người ở trong đó bốn phút. Vậy nên giới hạn số người vào mỗi giây, hay số người đang ở bên trong?', `
Một cách làm:

- **Con số.** Có 8.000 chỗ, mỗi người ở 240 giây, nên mỗi giây có thêm ${calc('8000 / 240', '33')} người được vào. Trung bình mỗi người mua 2,5 vé thì cần ${calc('50000 / 2.5', '20.000')} người mua, tức là bán hết trong chừng ${calc('20000 / 33 / 60', '10')} phút.
- **Cánh cửa.** Đếm số người đang ở bên trong, có người ra thì mới cho người khác vào. Ai ngồi im hai phút thì mời ra, vì họ đang chiếm chỗ của người khác.
- **Sơ đồ ghế chia hai phần.** Hình vẽ sân không đổi nên nằm ở CDN. Tình trạng 50.000 ghế, mỗi ghế một bit, chỉ nặng ${calc('50000 / 8 / 1000', '6,25')} KB. Mỗi giây gộp một bản mới rồi gửi cho 8.000 người bên trong.
- **Giữ ghế.** Mỗi ghế là một dòng nên ít tranh nhau hơn voucher nhiều, trừ vài khu ghế đẹp. Thêm nút “chọn giúp tôi ghế tốt nhất” để server tự lấy ghế còn trống, đỡ cho khách bấm hụt mười lần.
- **Trong app.** Chỉ vẽ khu ghế đang nhìn thấy, vì vẽ cả 50.000 ghế thì máy giật. Khách thoát ra vẫn giữ số, sắp tới lượt thì nhắc bằng push.
- **Chống gom vé.** Tối đa bốn vé mỗi người, vé ghi tên, đổi tên thì phải qua app.
- **Khi hỏng.** Database của phần giữ ghế chết thì đóng cửa phòng chờ trước, rồi mới lo sửa.

Người chấm muốn nghe sự khác nhau giữa hai cánh cửa. Voucher thì giới hạn số người vào mỗi giây, còn chọn ghế thì giới hạn số người đang ở bên trong.`),
],
'ghi-chu': [
  ex('Gõ một phút mà gửi 180 lần', [EASY, 0], `
App gửi thay đổi lên server sau **mỗi phím bấm**. Trong một phút, người dùng gõ 180 phím và dừng tay hai lần. Hãy sửa hàm «sends» để app chỉ gửi khi đã ngừng gõ hai giây. Nếu cứ gõ liền không nghỉ thì mười giây cũng phải gửi một lần.`,
    'Cả hai điều kiện đều là một khoảng cách. Một cái đo từ phím này tới phím kế tiếp, cái kia đo từ phím đầu tiên chưa gửi tới phím này.', `
Từ 180 lần gửi còn 5 lần, mà máy kia chỉ thấy trễ thêm vài giây. Điều kiện mười giây vẫn cần, vì có người gõ một mạch năm phút không nghỉ. Nếu chỉ đợi họ ngừng tay thì suốt năm phút đó server chưa có chữ nào.

Nhịp này chỉ dành cho mạng. Kho trong máy vẫn được ghi nửa giây một lần, và khi người dùng rời app thì gửi ngay chứ không đợi đủ hai giây.`,
    swift({ now: 'bấm 180 phím, gửi 180 lần' })`
// mỗi đơn vị là 1/4 giây, có hai lần dừng tay
let keys = Array(0..<80) + Array(100..<160) + Array(200..<240)

func sends(_ keys: [Int]) -> Int {
  var count = 0
  for _ in keys {
    count += 1
  }
  return count
}

print("bấm \(keys.count) phím, gửi \(sends(keys)) lần")
`,
    swift({ run: 'bấm 180 phím, gửi 5 lần' })`
// mỗi đơn vị là 1/4 giây, có hai lần dừng tay
let keys = Array(0..<80) + Array(100..<160) + Array(200..<240)

func sends(_ keys: [Int]) -> Int {
  var count = 0
  var first: Int?                    // phím đầu tiên chưa gửi
  for (i, key) in keys.enumerated() {
    let start = first ?? key
    first = start
    let next = i + 1 < keys.count ? keys[i + 1] : .max
    if next - key >= 8 || key - start >= 40 {
      count += 1                     // ngừng 2 giây, hoặc đủ 10 giây
      first = nil
    }
  }
  return count
}

print("bấm \(keys.count) phím, gửi \(sends(keys)) lần")
`),
  ex('Đồng bộ lần hai thì một dòng thành hai', [MID, 1], `
Người dùng báo rằng họ chỉ sửa trên một máy mà ghi chú cứ hiện ra hai dòng. Đội viết một đoạn thử ngẫu nhiên, trong đó mỗi vòng chỉ có **một** máy sửa, và nó hỏng ngay ở seed 1. Lỗi nằm trong «sync», và thêm một dòng là hết. Bạn tìm xem dòng đó là gì.`,
    'Hàm «keep» so với bản gốc để biết ai đã đổi. Đồng bộ xong vòng một rồi thì bản gốc của vòng hai phải là bản nào?', `
Gộp xong thì bản vừa gộp phải trở thành **bản gốc mới**. Thiếu dòng đó, vòng hai vẫn so với bản của ngày đầu tiên. Nó thấy cả hai máy đều khác bản gốc, nên tưởng là cả hai cùng sửa và giữ lại hai dòng.

Nếu chỉ đồng bộ một lần thì lỗi này không lộ ra, nên test viết tay rất dễ bỏ sót. Trong app thật, bản gốc mới phải được ghi chung một transaction với nội dung vừa gộp. Tắt app giữa hai lần ghi là lỗi quay lại y như cũ.`,
    swift({ now: 'seed 1, vòng 2: trứng + sữa' })`
func keep(base: String, mine: String, theirs: String) -> [String] {
  if mine == theirs || mine == base { return [theirs] }
  if theirs == base { return [mine] }
  return [theirs, mine]
}

struct Line {
  var base = "gạo", phone = "gạo", tablet = "gạo"

  mutating func sync() {
    let lines = keep(base: base, mine: phone, theirs: tablet)
    phone = lines.joined(separator: " + ")
    tablet = phone
  }
}

// mỗi vòng chỉ một máy sửa, nên không bao giờ được ra hai dòng
func check(seed: Int) -> String? {
  var dice = Dice(state: UInt64(seed)), line = Line()
  for round in 1...3 {
    let word = ["gạo", "sữa", "trứng"].randomElement(using: &dice)!
    if Bool.random(using: &dice) { line.phone = word }
    else { line.tablet = word }
    line.sync()
    if line.phone.contains("+") {
      return "seed \(seed), vòng \(round): \(line.phone)"
    }
  }
  return nil
}

let bad = (1...10_000).lazy.compactMap(check).first
print(bad ?? "10.000 tình huống đều ổn")
`,
    swift({ run: '10.000 tình huống đều ổn' })`
func keep(base: String, mine: String, theirs: String) -> [String] {
  if mine == theirs || mine == base { return [theirs] }
  if theirs == base { return [mine] }
  return [theirs, mine]
}

struct Line {
  var base = "gạo", phone = "gạo", tablet = "gạo"

  mutating func sync() {
    let lines = keep(base: base, mine: phone, theirs: tablet)
    phone = lines.joined(separator: " + ")
    tablet = phone
    base = phone                     // bản gốc của lần sau
  }
}

// mỗi vòng chỉ một máy sửa, nên không bao giờ được ra hai dòng
func check(seed: Int) -> String? {
  var dice = Dice(state: UInt64(seed)), line = Line()
  for round in 1...3 {
    let word = ["gạo", "sữa", "trứng"].randomElement(using: &dice)!
    if Bool.random(using: &dice) { line.phone = word }
    else { line.tablet = word }
    line.sync()
    if line.phone.contains("+") {
      return "seed \(seed), vòng \(round): \(line.phone)"
    }
  }
  return nil
}

let bad = (1...10_000).lazy.compactMap(check).first
print(bad ?? "10.000 tình huống đều ổn")
`),
  ex('App chỉnh ảnh, sửa mấy lần vẫn quay lại được', [MID, 0], `
Đề phỏng vấn. “Thiết kế app chỉnh ảnh. Người dùng cắt, xoay, chỉnh sáng, thêm bộ lọc. Hoàn tác bao nhiêu lần cũng được, và mở trên máy tính bảng thì sửa tiếp được từ chỗ đang dở.”

Ảnh của máy đời mới có 48 triệu điểm ảnh. Trước khi vẽ, hãy tính xem mở một tấm ra trong bộ nhớ thì nặng bao nhiêu.`,
    'Hoàn tác mà phải giữ mười bản ảnh thì bộ nhớ chịu không nổi. Vậy nên giữ gì để từ đó vẽ lại được mọi bản?', `
Một cách làm:

- **Con số.** Mỗi điểm ảnh 4 byte, nên mở cả tấm ra là ${calc('48 * 4', '192')} MB. Giữ mười bản để hoàn tác thì gần 2 GB, và hệ điều hành sẽ tắt app.
- **Ảnh gốc không bao giờ bị sửa.** App chỉ ghi lại danh sách việc đã làm, như “cắt vùng này”, “sáng thêm 10”. Hoàn tác là bỏ dòng cuối. Danh sách nặng vài trăm byte nên gửi sang máy khác rất nhanh.
- **Xem trước thì vẽ trên bản thu nhỏ** vừa màn hình, nên kéo thanh trượt vẫn mượt. Lúc xuất ra mới áp danh sách lên ảnh gốc, theo từng mảng để khỏi mở cả tấm.
- **Đồng bộ.** Hai máy cùng chỉnh một ảnh thì giữ cả hai danh sách và cho người dùng chọn. Trộn hai lần cắt ảnh vào nhau thì ra kết quả chẳng ai muốn.
- **Nối với thư viện ảnh.** iPhone có «PHAdjustmentData» để cất danh sách này cạnh tấm ảnh, nhờ vậy máy khác cũng quay về ảnh gốc được. Trên Android thì cất trong database của app.
- **Bộ lọc cũng có phiên bản.** Hãy ghi số phiên bản vào danh sách, để ảnh chỉnh từ năm ngoái mở lại vẫn ra đúng màu cũ.

Người chấm muốn nghe câu “ảnh gốc không bao giờ bị sửa”. Có câu đó rồi thì hoàn tác, đồng bộ và bộ nhớ đều dễ hẳn đi.

${srcLine(['ap-adjust', 'tinh'])}`),
  ex('Sao lưu 8.000 ảnh có sẵn trong máy', [HARD, 2], `
Đề phỏng vấn. “Thiết kế phần sao lưu ảnh. Người dùng có sẵn 8.000 ảnh trong máy, bật lên là cả ảnh cũ lẫn ảnh mới chụp đều được đưa lên server. Đừng làm nóng máy, cũng đừng ăn hết dung lượng mạng của họ.”

Tính thời gian gửi trước, với ảnh 2,5 MB và đường gửi lên 20 Mbps. Con số đó cho bạn biết đây là việc của một phút hay của cả đêm.`,
    'Ba câu cần trả lời là làm sao biết ảnh nào mới, ảnh nào đi trước, và cài lại app thì có phải gửi lại từ đầu không.', `
Một cách làm:

- **Con số.** Tổng cộng ${calc('8000 * 2.5 / 1000', '20')} GB, gửi liền một mạch cũng mất ${calc('20e9 * 8 / 20e6 / 3600', '2,2')} giờ. Vậy đây là việc của cả đêm, giao cho hệ điều hành làm lúc có wifi và đang sạc.
- **Biết ảnh nào mới.** Thư viện ảnh của iPhone cho app giữ một mốc, rồi trả về những gì đã đổi từ mốc đó, y như sync token ở chương 17. Android có «MediaStore.getGeneration()», một con số chỉ tăng chứ không giảm. Đừng dựa vào ngày chụp, vì người dùng chỉnh lại giờ máy là sai hết.
- **Thứ tự.** Bản thu nhỏ của mọi ảnh đi trước, để người dùng xem được trên web ngay. Sau đó tới ảnh gốc, mới nhất trước. Ảnh vừa chụp thì chen lên đầu.
- **Không gửi trùng.** Mỗi ảnh có mã băm từ nội dung. Server có rồi thì bỏ qua, nên cài lại app không phải gửi lại 20 GB. Video dài thì chia khối như bước 5.
- **Giải phóng chỗ trống.** Chỉ xoá bản trong máy khi server đã xác nhận có đủ ảnh gốc, và phải hỏi trước. Sai ở đây một lần là mất ảnh thật.
- **Quyền truy cập.** Người dùng có thể chỉ cho app xem vài chục tấm. Phần sao lưu phải chạy đúng với danh sách đó và không đòi thêm mãi.
- **Người dùng thấy** “Còn 1.240 ảnh, đang đợi wifi”, kèm nút gửi ngay bằng mạng di động.

Người chấm muốn thấy bạn coi việc này là một công việc chạy nhiều đêm, tắt máy giữa chừng vẫn tiếp tục được, chứ không phải một vòng lặp chạy khi app đang mở.

${srcLine(['ap-photos', 'and-media', 'tinh'])}`),
  ex('Thiết kế Dropbox', [HARD, 1], `
Đề phỏng vấn. “Thiết kế Dropbox. Bỏ một tệp vào thư mục thì mọi máy của người đó đều có, tệp nặng tới 50 GB cũng được. Thư mục còn chia sẻ được cho người khác.”

Hãy dành phần đào sâu cho hai câu. Một máy biết có gì mới bằng cách nào, và hai người cùng sửa một tệp thì sao?`,
    'Ghi chú thì gộp theo đoạn được, còn một tệp bất kỳ thì app không hiểu bên trong có gì. Vậy lúc hai người cùng sửa, còn cách nào không làm mất phần của ai?', `
Một cách làm:

- **Con số.** Tệp 50 GB qua đường gửi 100 Mbps mất ${calc('50e9 * 8 / 100e6 / 3600', '1,1')} giờ, nên phải chia khối và gửi tiếp được sau khi rớt mạng.
- **Tách làm hai kho.** Một kho chỉ giữ các khối theo mã băm, không biết gì về tên tệp. Một database giữ tên, thư mục và danh sách khối của từng phiên bản.
- **Biết có gì mới.** Mỗi thư mục chia sẻ có một cuốn sổ thay đổi đánh số riêng, và mỗi máy nhớ mình đã đọc tới đâu trong từng cuốn. Máy đang rảnh thì giữ một kênh để server báo là có dòng mới.
- **Gửi một tệp.** Đưa danh sách khối lên, server đáp còn thiếu gì, gửi khối thẳng lên kho, rồi cuối cùng mới ghi một dòng vào sổ. Ghi sổ sau cùng thì không máy nào thấy tệp dở dang.
- **Hai người cùng sửa.** Giữ cả hai tệp, tệp tới sau mang thêm tên người sửa. App không hiểu nội dung bên trong nên không được tự gộp.
- **Chuyển thư mục.** Tệp có mã cố định, nên chuyển chỗ chỉ là sửa một dòng. Nếu làm thành xoá rồi tạo lại thì rớt mạng ở giữa là mất tệp.
- **Trên điện thoại** thì không tải hết về. App hiện danh sách, bấm vào mới tải, và cho đánh dấu những tệp cần mở lúc mất mạng.
- **Có mã băm chưa phải là có quyền.** Server phải kiểm người này được xem tệp đó rồi mới đưa khối ra.

Người chấm muốn thấy hai kho tách rời, và cuốn sổ được ghi sau cùng. Đó cũng là hai ý giữ cho Dropbox không bao giờ đưa ra một tệp hỏng.`),
],
'video-ngan': [
  ex('Vừa mở màn hình đã tải 30 MB', [EASY, 0], `
App tải trước **trọn** năm video kế, nên vừa mở màn hình là hết 30 MB, kể cả khi người dùng đang bật chế độ tiết kiệm dữ liệu. Hãy viết lại hàm «plan» theo luật sau.

- Hai video gần nhất thì tải trước 2 giây đầu.
- Video thứ ba tới thứ năm thì chỉ tải ảnh bìa, xa hơn nữa thì không tải gì.
- Đang tiết kiệm dữ liệu thì hai video gần nhất cũng chỉ tải ảnh bìa.`,
    'Hàm này chỉ trả lời một câu, là video cách đây mấy cái thì tải bao nhiêu. «switch» trên một khoảng số như «1...2» là vừa gọn.', `
Từ 30 MB còn hơn 1 MB, và lúc tiết kiệm thì còn 250 KB. Người vuốt lên vẫn thấy hình ngay, vì hai giây đầu là đủ để bắt đầu phát trong khi phần sau đang về.

Viết thành một hàm riêng như thế này còn có cái lợi là dễ thử. Muốn đổi luật thì sửa một nơi, và mấy con số trong đó có thể lấy từ cấu hình trên server.`,
    swift({ now: `bình thường: 30000 KB
tiết kiệm: 30000 KB` })`
enum Load { case seconds(Int), cover, nothing }

// distance: cách video đang xem mấy cái
func plan(distance: Int, saving: Bool) -> Load {
  distance <= 5 ? .seconds(20) : .nothing
}

func total(saving: Bool) -> Int {
  (1...10).reduce(0) { sum, distance in
    switch plan(distance: distance, saving: saving) {
    case .seconds(let count): sum + count * 300
    case .cover: sum + 50
    case .nothing: sum
    }
  }
}

print("bình thường: \(total(saving: false)) KB")
print("tiết kiệm: \(total(saving: true)) KB")
`,
    swift({ run: `bình thường: 1350 KB
tiết kiệm: 250 KB` })`
enum Load { case seconds(Int), cover, nothing }

// distance: cách video đang xem mấy cái
func plan(distance: Int, saving: Bool) -> Load {
  switch distance {
  case 1...2: saving ? .cover : .seconds(2)
  case 3...5: .cover
  default: .nothing
  }
}

func total(saving: Bool) -> Int {
  (1...10).reduce(0) { sum, distance in
    switch plan(distance: distance, saving: saving) {
    case .seconds(let count): sum + count * 300
    case .cover: sum + 50
    case .nothing: sum
    }
  }
}

print("bình thường: \(total(saving: false)) KB")
print("tiết kiệm: \(total(saving: true)) KB")
`),
  ex('Vuốt nhanh thì nghe hai bài nhạc cùng lúc', [MID, 1], `
App đã dùng ba trình phát xoay vòng. Nhưng khi vuốt nhanh từ video 5 sang video 6, video 5 vẫn cất tiếng, vì trình phát của nó vừa báo “tải xong” hơi muộn. Hãy sửa để lúc nào cũng chỉ có video đang xem phát ra tiếng.`,
    'Có hai nơi cần sửa. Khi vuốt đi thì cái đang phát phải dừng. Khi tin “tải xong” về thì phải hỏi lại xem nó còn đúng là video đang xem không.', `
Tin báo về muộn là chuyện bình thường, vì việc tải chạy song song với ngón tay người dùng. Đừng tin rằng tin nào về cũng còn đúng lúc. Bạn đã gặp đúng lỗi này với ô ảnh ở chương 14 và ô tìm kiếm ở chương 30, và cách chữa vẫn là so lại với trạng thái hiện tại trước khi làm.

Dòng dừng các trình phát khác cũng phải có. Thiếu nó thì trường hợp video 5 đang phát rồi mới vuốt vẫn ra hai tiếng.`,
    swift({ now: 'đang phát tiếng của video: [5, 6]' })`
final class Player { var video = -1; var playing = false }

struct Stage {
  let players = [Player(), Player(), Player()]
  var now = 0

  mutating func swipe(to video: Int) {
    now = video
    players[video % 3].video = video
  }

  // trình phát báo là đã tải xong hai giây đầu
  func ready(_ video: Int) {
    players[video % 3].playing = true
  }
}

var stage = Stage()
stage.swipe(to: 5)
stage.swipe(to: 6)
stage.ready(5)                       // về muộn
stage.ready(6)
let heard = stage.players.filter(\.playing).map(\.video)
print("đang phát tiếng của video:", heard.sorted())
`,
    swift({ run: 'đang phát tiếng của video: [6]' })`
final class Player { var video = -1; var playing = false }

struct Stage {
  let players = [Player(), Player(), Player()]
  var now = 0

  mutating func swipe(to video: Int) {
    now = video
    for player in players { player.playing = false }
    players[video % 3].video = video
  }

  // trình phát báo là đã tải xong hai giây đầu
  func ready(_ video: Int) {
    guard video == now else { return } // về muộn thì bỏ
    players[video % 3].playing = true
  }
}

var stage = Stage()
stage.swipe(to: 5)
stage.swipe(to: 6)
stage.ready(5)                       // về muộn
stage.ready(6)
let heard = stage.players.filter(\.playing).map(\.video)
print("đang phát tiếng của video:", heard.sorted())
`),
  ex('Phần tin chỉ sống 24 giờ', [MID, 0], `
Đề phỏng vấn. “Thêm phần tin ngắn ở đầu bảng tin. Mỗi người một vòng tròn, bấm vào thì xem lần lượt từng tin của họ, mỗi tin năm giây. Tin tự biến mất sau 24 giờ. Người nào mình xem rồi thì vòng tròn đổi màu xám, và đổi trên mọi máy.”

Tin gồm cả ảnh lẫn video. Hãy nghĩ kỹ hai câu là tải trước cái gì, và ai quyết định một tin đã hết hạn.`,
    'Bấm vào một vòng tròn thì chắc chắn sẽ xem tin đầu tiên của người đó. Xem hết người này thì tự sang người kế.', `
Một cách làm:

- **Chốt lại.** Có xem lại được tin của chính mình sau 24 giờ không? Người đăng có thấy ai đã xem không? Câu sau làm tăng số lần ghi rất nhiều.
- **API.** Một lời gọi trả về danh sách người có tin, mỗi người kèm ảnh bìa của tin đầu tiên chưa xem, giờ hết hạn, và mã tin mới nhất mình đã xem.
- **Tải trước theo hướng đi.** Mở bảng tin thì tải tin đầu của ba bốn người đầu hàng. Đang xem người này thì tải tin kế của họ, rồi tới tin đầu của người kế. Mỗi tin chỉ có năm giây để xem, nên tải trễ là thấy ngay.
- **Đã xem tới đâu** là một con số cho mỗi cặp (người xem, người đăng), giống “đã xem” trong chat ở chương 46. Ghi trong máy trước, gửi theo lô, và số lớn hơn thì thắng, nên máy nào gửi sau cũng không kéo lùi.
- **Hết hạn theo giờ server.** Server lọc những tin đã quá 24 giờ. App cũng giữ giờ hết hạn, để lúc mất mạng vẫn biết mà giấu đi. Việc xoá tệp thì để kho tệp tự dọn sau một hai ngày.
- **Trong app** dùng lại ba trình phát như bước 5. Ngón tay giữ màn hình thì dừng cả đồng hồ năm giây lẫn video.
- **Khi hỏng.** Tin nào tải không được thì nhảy qua sau hai giây, và vòng tròn chưa chuyển xám.

Người chấm muốn nghe thứ tự tải trước. Ở đây app đoán được bước kế tiếp gần như chắc chắn, nên tải trước đúng thì không phí gì.`),
  ex('Thiết kế YouTube', [HARD, 2], `
Đề phỏng vấn. “Thiết kế YouTube. Người dùng đăng video dài tới mười hai tiếng, người khác xem trên điện thoại, máy tính và TV. Bỏ dở giữa chừng thì hôm sau mở lại xem tiếp đúng chỗ.”

Hãy so với màn hình video ngắn, xem quyết định nào giữ nguyên, quyết định nào phải đổi. Tính thử nén một video hai tiếng mất bao lâu nếu chỉ có một máy.`,
    'Một video dài cắt được thành hàng nghìn khúc. Các khúc có cần nén lần lượt không?', `
Một cách làm:

- **Con số.** Hai tiếng với năm mức nét là mười tiếng nén, nếu một máy nén bằng đúng tốc độ phát. Cắt thành ${calc('7200 / 6', '1.200')} khúc 6 giây rồi giao cho 100 máy thì còn ${calc('7200 * 5 / 100 / 60', '6')} phút.
- **Đăng.** Tệp gốc có khi vài chục GB nên phải gửi theo khúc và gửi tiếp được qua nhiều ngày. Gửi tới đâu có thể nén tới đó, không cần đợi đủ.
- **Xử lý.** Một việc cắt khúc, hàng nghìn việc nén, một việc ghép tệp mục lục. Khúc nào hỏng thì làm lại đúng khúc đó. Mức 360p xong trước là cho xem được.
- **Xem.** Lần này trình phát có đủ thời gian để tự đổi mức nét, nên giao hẳn cho nó. Không cần tải trước video khác, vì không ai biết người xem bấm vào đâu. Tải trước ảnh bìa là đủ.
- **CDN.** Một phần nhỏ video chiếm phần lớn lượt xem và luôn có sẵn ở CDN. Hàng triệu video ít người xem thì để ở kho, lần xem đầu chậm hơn một chút cũng được.
- **Xem tiếp hôm sau.** Mười giây một lần, app ghi vị trí vào máy, rồi gửi lên server khi dừng hoặc thoát. Hai máy lệch nhau thì lấy lần ghi mới nhất theo số của server.
- **Tải về xem lúc mất mạng.** Giao cho hệ điều hành tải, ghi rõ ngày hết hạn, và cho chọn mức nét kèm số MB.

Người chấm muốn thấy bạn đổi đúng những phần cần đổi. Video ngắn thì khó ở giây đầu tiên, còn video dài thì khó ở khâu xử lý và ở việc giữ cho hình chạy đều.`),
  ex('Mười video được xem nhiều nhất trong một giờ qua', HARD, `
Đề phỏng vấn. “Trang chủ có mục mười video được xem nhiều nhất trong một giờ vừa qua, cập nhật mỗi phút. Mỗi ngày có 1,5 tỷ lượt xem. Em làm phần đếm.”

Nhiều người vẽ ngay một dàn máy cho đề này. Trước khi vẽ, hãy tính xem mỗi giây có bao nhiêu lượt, và muốn nhớ số đếm của mọi video trong một giờ thì cần bao nhiêu bộ nhớ.`,
    'Một video tốn một mã và sáu mươi con số, mỗi phút một số. Có chừng hai triệu video được xem trong một giờ.', `
Một cách làm:

- **Con số.** Trung bình ${calc('1.5e9 / 86400', '17.361')} lượt mỗi giây, giờ đông gấp ba. Hai triệu video, mỗi video sáu mươi ô đếm 4 byte, là ${calc('2e6 * 60 * 4 / 1e6', '480')} MB. Một máy là chứa đủ, và cũng đếm kịp.
- **Đường đi.** App gửi lượt xem theo lô, server đẩy vào luồng sự kiện, máy đếm đọc từ luồng đó. Trang chủ thì đọc danh sách mười video từ cache, mỗi phút ghi lại một lần.
- **Một giờ vừa qua** là tổng của sáu mươi ô phút. Sang phút mới thì cộng ô mới, trừ ô cũ nhất, khỏi phải đếm lại từ đầu.
- **Lượt xem về muộn.** Điện thoại mất mạng có khi gửi lên sau mười phút. Trễ dưới năm phút thì cộng vào đúng ô của nó, trễ hơn thì chỉ tính vào tổng cả ngày.
- **Máy đếm chết.** Cứ mỗi phút ghi lại các ô đếm cùng vị trí đang đọc trong luồng. Máy khác lên thay thì đọc tiếp từ vị trí đó.
- **Khi lớn gấp mười.** Chia luồng theo mã video cho mười máy. Một video chỉ nằm ở một máy, nên lấy mười video đứng đầu của mỗi máy, gộp lại rồi chọn tiếp là đúng. Chia ngẫu nhiên thì không gộp kiểu này được.
- **Chống bơm lượt xem.** Mỗi tài khoản xem một video chỉ tính vài lượt mỗi giờ, và lượt dưới hai giây thì bỏ.

Người chấm muốn nghe hai điều. Con số cho thấy một máy là đủ để bắt đầu, và khi phải chia thì chia theo mã video để kết quả vẫn đúng.`),
],
'thu-vien-anh': [
  ex('Mở trang chi tiết thì ảnh bị mờ', [EASY, 2], `
Ảnh trong danh sách rõ nét, nhưng bấm vào trang chi tiết thì đúng tấm đó lại mờ. Tắt app, mở thẳng trang chi tiết thì ảnh nét. Hãy tìm xem cache nhầm ở đâu và sửa lại.`,
    'Hai màn hình xin cùng một địa chỉ nhưng khác bề rộng. Hãy xem cache đang lấy gì làm tên cất.', `
Cache chỉ dùng địa chỉ làm tên, nên bản rộng 400 cất trước bị đem ra cho cả lời xin 1600. Mọi điều làm tấm ảnh khác đi đều phải nằm trong tên, gồm cả bề rộng và cách sửa ảnh. Ở đây cả «ImageRequest» đã là «Hashable», nên dùng luôn nó.

Bạn cũng có thể đi thêm một bước. Trong lúc đợi bản 1600, app hiện tạm bản 400 đang có sẵn, người dùng thấy ảnh mờ một chút rồi nét dần thay vì thấy ô xám.`,
    swift({ now: `danh sách: ảnh rộng 400
chi tiết: ảnh rộng 400` })`
struct ImageRequest: Hashable { let url: String; let width: Int }

struct ImageCache {
  private var saved: [String: Int] = [:]  // tên cất: bề rộng

  mutating func image(_ request: ImageRequest) -> Int {
    if let width = saved[request.url] { return width }
    saved[request.url] = request.width    // tải rồi cất
    return request.width
  }
}

var cache = ImageCache()
let list = cache.image(ImageRequest(url: "/pho", width: 400))
let detail = cache.image(ImageRequest(url: "/pho", width: 1600))
print("danh sách: ảnh rộng \(list)")
print("chi tiết: ảnh rộng \(detail)")
`,
    swift({ run: `danh sách: ảnh rộng 400
chi tiết: ảnh rộng 1600` })`
struct ImageRequest: Hashable { let url: String; let width: Int }

struct ImageCache {
  private var saved: [ImageRequest: Int] = [:]

  mutating func image(_ request: ImageRequest) -> Int {
    if let width = saved[request] { return width }
    saved[request] = request.width        // tải rồi cất
    return request.width
  }
}

var cache = ImageCache()
let list = cache.image(ImageRequest(url: "/pho", width: 400))
let detail = cache.image(ImageRequest(url: "/pho", width: 1600))
print("danh sách: ảnh rộng \(list)")
print("chi tiết: ảnh rộng \(detail)")
`),
  ex('Ô trên cuộn đi, ô dưới mất ảnh', [MID, 1], `
Hai ô trong danh sách cùng đợi một tấm logo. Ô trên cuộn khuất nên gọi «cancel», và ô dưới không bao giờ có ảnh. Hãy sửa để việc tải chỉ dừng khi không còn ô nào đợi.`,
    'Cần nhớ thêm một con số cho mỗi địa chỉ, là bao nhiêu ô đang đợi. Con số đó tăng ở đâu và giảm ở đâu?', `
Gộp nhiều lời xin thành một lần tải thì cũng phải gộp luôn việc huỷ. Mỗi ô chỉ được rút phần của mình, ô cuối cùng rút đi thì việc tải mới dừng.

Cách nghĩ này dùng được ở nhiều nơi khác. Kết nối dùng chung cho ba màn hình, lần xin token dùng chung cho mười lời gọi, đều chỉ dừng khi người cuối cùng thôi cần.`,
    swift({ now: 'ô dưới nhận: không có gì' })`
actor ImageLoader {
  private var running: [String: Task<String, any Error>] = [:]

  func start(_ url: String) -> Task<String, any Error> {
    if let task = running[url] { return task }
    let task = Task {
      try await Task.sleep(for: .milliseconds(30))
      return "ảnh \(url)"
    }
    running[url] = task
    return task
  }

  // một ô ảnh vừa cuộn ra khỏi màn hình
  func cancel(_ url: String) {
    running[url]?.cancel()
    running[url] = nil
  }
}

let loader = ImageLoader()
let top = await loader.start("logo")
let bottom = await loader.start("logo")
await loader.cancel("logo")          // ô trên cuộn đi
let image = try? await bottom.value
print("ô dưới nhận:", image ?? "không có gì")
`,
    swift({ run: 'ô dưới nhận: ảnh logo' })`
actor ImageLoader {
  private var running: [String: Task<String, any Error>] = [:]
  private var waiting: [String: Int] = [:]

  func start(_ url: String) -> Task<String, any Error> {
    waiting[url, default: 0] += 1
    if let task = running[url] { return task }
    let task = Task {
      try await Task.sleep(for: .milliseconds(30))
      return "ảnh \(url)"
    }
    running[url] = task
    return task
  }

  // một ô ảnh vừa cuộn ra khỏi màn hình
  func cancel(_ url: String) {
    waiting[url, default: 1] -= 1
    guard waiting[url] == 0 else { return }
    running[url]?.cancel()
    running[url] = nil
  }
}

let loader = ImageLoader()
let top = await loader.start("logo")
let bottom = await loader.start("logo")
await loader.cancel("logo")          // ô trên cuộn đi
let image = try? await bottom.value
print("ô dưới nhận:", image ?? "không có gì")
`),
  ex('Thư viện phân trang cho mọi danh sách', [MID, 0], `
Đề phỏng vấn. “Màn hình nào trong app cũng có danh sách dài, mà nhóm nào cũng tự viết phần tải thêm. Em thiết kế một thư viện phân trang dùng chung. Cuộn gần tới cuối thì tải thêm, kéo xuống thì làm mới, và trang nào lỗi thì cho bấm thử lại.”

Hãy viết cách gọi trước, rồi liệt kê mọi trạng thái mà một danh sách có thể ở vào.`,
    'Hãy nghĩ xem người dùng kéo làm mới đúng lúc trang thứ ba đang tải dở thì chuyện gì xảy ra.', `
Một cách làm:

- **Cách gọi.** Người gọi chỉ đưa vào một hàm, nhận cursor và trả về một trang gồm các dòng cùng cursor kế tiếp. Thư viện đưa ra một luồng trạng thái cho màn hình vẽ.
- **Trạng thái** gồm các dòng đang có, cộng với tình trạng ở cuối danh sách là đang nghỉ, đang tải, bị lỗi hoặc đã hết. Gói bốn tình trạng này vào một kiểu thì không thể vừa đang tải vừa báo lỗi.
- **Tải thêm.** Màn hình báo dòng nào vừa hiện ra. Còn dưới mười dòng thì thư viện đi tải, và đang tải rồi thì bỏ qua mọi lời báo khác.
- **Làm mới** thì huỷ trang đang tải dở. Mỗi lần làm mới mang một số lượt, trang về muộn mà mang số lượt cũ thì bỏ.
- **Dòng trùng** được lọc theo mã, vì dữ liệu hay đổi giữa hai trang (chương 8).
- **Khi lỗi.** Trang đầu lỗi thì báo giữa màn hình kèm nút thử lại. Trang sau lỗi thì chỉ hiện một dòng ở cuối, còn những dòng đã có vẫn nằm yên.
- **Mất mạng.** Cho gắn thêm kho trong máy. Màn hình đọc từ kho, còn thư viện chỉ lo đổ trang mới vào kho (chương 12).
- **Bài thử.** Đưa vào một hàm giả trả về trang một, rồi lỗi, rồi trang hai, và so dãy trạng thái nhận được.

Người chấm muốn thấy bạn liệt kê trạng thái trước khi viết hàm. Lỗi của màn hình danh sách phần lớn là do hai việc xảy ra cùng lúc mà không ai nghĩ tới.`),
  ex('Thư viện gọi mạng dùng chung', [HARD, 0], `
Đề phỏng vấn. “Trong app có ba nhóm, mỗi nhóm gọi server một kiểu. Em thiết kế một thư viện gọi mạng dùng chung, để việc đăng nhập, thử lại và ghi nhật ký chỉ phải viết một lần.”

Hãy viết cách gọi, rồi vẽ đường đi của một lời gọi qua từng lớp. Nói rõ lớp nào nằm ngoài, lớp nào nằm trong, và vì sao xếp như vậy.`,
    'Hãy hình dung lời gọi đi qua một dãy trạm. Trạm nào cũng được sửa lời gọi lúc đi và xem câu trả lời lúc về. Trạm thử lại nên đứng trước hay đứng sau trạm gắn token?', `
Một cách làm:

- **Cách gọi.** Mỗi lời gọi là một giá trị, ghi đường dẫn, kiểu dữ liệu nhận về, và gọi hai lần thì có sao không. Người gọi nhận đúng kiểu đó, hoặc một trong vài loại lỗi.
- **Dãy trạm, từ ngoài vào trong.** Giới hạn tổng thời gian, thử lại, gắn token, gắn mã theo dõi (chương 39), rồi mới ra mạng. App nào cần thì chèn thêm trạm của mình.
- **Vì sao xếp vậy.** Trạm thử lại nằm ngoài trạm gắn token, nên lần thử sau được gắn token mới. Trạm giới hạn thời gian nằm ngoài cùng, nên thử lại mấy lần cũng không quá mức mà người dùng chịu đợi.
- **Token hết hạn.** Mười lời gọi cùng nhận mã 401 thì chỉ một lời đi đổi token, chín lời kia đợi chung (chương 10).
- **Thử lại** chỉ dành cho lời gọi an toàn hoặc có idempotency key. Tối đa hai lần, đợi lệch nhau ngẫu nhiên, và cả app chung một hạn mức (chương 36).
- **Giấu phần bên trong.** «URLSession» hay OkHttp không xuất hiện trong những kiểu đưa ra ngoài, để sau này thay được mà ba nhóm không phải sửa gì.
- **Nhật ký** ghi đường dẫn, mã trả về và thời gian, còn token với thông tin của khách thì che đi.
- **Bài thử.** Thay trạm cuối bằng một bản giả chạy theo kịch bản, chẳng hạn lỗi hai lần rồi mới thành công.
- **Đưa vào dùng.** Mỗi lần chuyển một nhóm, hai cách gọi sống cùng nhau một thời gian. Đếm số lời gọi còn đi đường cũ để biết khi nào xoá được nó.

Người chấm muốn nghe lý do của thứ tự các trạm. Vẽ đủ trạm mà xếp sai chỗ thì token hết hạn một lần là cả app đứng hình.`),
  ex('Thư viện cache cho mọi loại dữ liệu', [HARD, 2], `
Đề phỏng vấn. “Em thiết kế một thư viện cache dùng chung, cất được đủ loại dữ liệu trong app, từ cấu hình vài trăm byte tới danh sách món vài MB. Tắt app mở lại vẫn còn.”

Hãy viết cách gọi, nói rõ khi đầy thì bỏ gì, rồi kể ba tình huống khiến dữ liệu trong đó bị hỏng hoặc bị lộ.`,
    'Ba tình huống đáng nghĩ là app bị tắt đúng lúc đang ghi, app lên bản mới nên kiểu dữ liệu đổi, và một người khác đăng nhập trên cùng máy.', `
Một cách làm:

- **Cách gọi.** «save(value, for: key)» và «value(for: key, maxAge: 600)». Tên cất mang theo kiểu dữ liệu, nên cất kiểu gì thì lấy ra đúng kiểu đó.
- **Hai tầng.** Bộ nhớ giữ giá trị đã đọc sẵn, ổ đĩa giữ tệp. Cả hai cùng bỏ theo LRU và có hạn mức riêng tính theo byte.
- **Danh mục.** Một bảng SQLite ghi tên, cỡ, lần dùng cuối và hạn dùng. Dữ liệu nhỏ nằm luôn trong bảng, dữ liệu lớn ra tệp riêng.
- **Bị tắt giữa lúc ghi.** Ghi ra tệp tạm, xong rồi mới đổi tên. Có bị tắt giữa chừng thì chỉ mất tệp tạm, không bao giờ đọc phải nửa tệp.
- **Lên bản mới.** Tên thư mục có số phiên bản của kiểu dữ liệu. Tệp nào đọc không được thì coi như không có, rồi xoá đi.
- **Đổi người dùng.** Mỗi tài khoản một thư mục, đăng xuất là xoá cả thư mục. Token và số thẻ thì không nằm ở đây, mà ở Keychain hay Keystore.
- **Hai nơi cùng ghi.** Mọi thao tác xếp hàng qua một nơi, trong Swift là một «actor», nên danh mục không bị hai luồng cùng sửa.
- **Đo.** Ghi lại tỉ lệ trúng của từng loại dữ liệu. Loại nào hiếm khi trúng thì thôi, đừng cất nữa.

Người chấm muốn nghe một câu, là cache chỉ là bản chép nên mất lúc nào cũng được. Chấp nhận điều đó thì mọi lỗi đều có chung một cách chữa, là xoá đi rồi tải lại.`),
],
});
