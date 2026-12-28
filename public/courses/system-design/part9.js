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
        { txt: 'Vị trí đi từ máy shipper tới màn hình khách trong vài giây.', yes: true, why: 'Đây là lời hứa chính của đề. Có đủ chuyện để nói, từ kênh mở cho tới lúc nối lại.' },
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
<p>Ở ${to('bat-dau-5', 'chương 0')} bạn đã vẽ thử một đề khi chưa học gì. Giờ làm lại đúng đề đó:</p>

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
    { q: 'Bạn vẽ một kho dữ liệu, và người hỏi: “Sao em không dùng Cassandra?”. Bạn chưa từng dùng nó. Trả lời sao thì tốt?', a: ['Nói nó chậm hơn kho mình chọn, để giữ vững bản vẽ', 'Đổi luôn sang nó, vì chắc người hỏi đang muốn vậy', 'Nói là chưa dùng, kể tính chất mình cần rồi so theo đó'], c: 2, g: 1, at: 3, w: 'Đoán bừa thì chỉ cần một câu hỏi tiếp theo là lộ. Kể được mình cần ghi nhanh cỡ nào, đọc theo cột nào thì hai bên bàn tiếp được, kể cả khi bạn chưa thuộc tên.' },
    { q: 'Hai bạn vẽ hai bản gần giống nhau và đều chạy được. An nói kỹ lúc suôn sẻ. Bình nói lúc suôn sẻ trong mười phút, rồi nói tới lúc mất phản hồi, lúc quá tải và cách mở dần. Người chấm sẽ xếp thế nào?', a: ['Như nhau, vì hai bản vẽ cuối cùng cho ra cùng một hệ thống', 'Bình cao hơn, vì lo được lúc trục trặc và lúc đưa ra cho khách', 'An cao hơn, vì đi kỹ vào phần mà mọi khách đều gặp hằng ngày'], c: 1, g: 2, at: 5, w: 'Người chấm chấm cách nghĩ hơn là hình vẽ cuối cùng. Phần suôn sẻ làm kỹ mấy cũng chỉ cho thấy mức mid, vì lúc trục trặc mới là lúc cần kinh nghiệm.' },
    { q: 'Đề là “app chấm công bằng vị trí cho 5.000 công nhân xây dựng”. Bạn chọn đào sâu hai phần nào, và vì sao lại là hai phần đó?', g: 0, at: 4, own: 'Tôi chọn phần chấm công lúc mất mạng trước, vì công trường hay mất sóng mà mất một lần chấm là mất tiền công. Tôi sẽ nói về hàng chờ gửi, khoá chống trùng, và giờ nào được tính khi đồng hồ máy bị sai. Phần thứ hai là chống gian lận vị trí, vì đây là lý do công ty mua app này. Tôi sẽ nói server xem lại những gì, dùng xác nhận app thật của Apple và Google, và khi nghi ngờ thì chuyển cho người duyệt chứ không tự trừ công. Số người chỉ có 5.000 nên tôi không đào phần chịu tải, một server và một database là thừa.' },
    { q: 'Bạn nói “em cache menu 60 giây” rồi dừng. Người hỏi vẫn nhìn bạn, chờ thêm. Câu đó còn thiếu gì?', old: 've-so-do', at: 4, a: ['Tên phần mềm cache, phiên bản và cỡ máy sẽ dùng', 'Điều phải chịu khi chọn cách này, và vì sao chịu được', 'Danh sách những công ty lớn cũng đang làm như vậy'], c: 1, w: 'Một câu trọn vẹn sẽ là “giá có thể cũ tối đa một phút, em chấp nhận vì lúc đặt đơn server vẫn tính lại giá”. Có nửa sau thì người nghe mới biết bạn đã cân nhắc.' }]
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
    { q: 'Sau khi đổi sang xếp theo mức hợp ý, khách than kéo xuống hay gặp lại bài cũ. App đã lọc trùng theo mã bài, và khách hết thấy bài lặp. Vậy đã xong chưa?', a: ['Chưa, những bài vừa nhảy lên trên vẫn bị sót mà không ai biết', 'Xong rồi, vì mỗi bài giờ chỉ còn hiện đúng một lần', 'Chưa, app phải lọc thêm theo nội dung để bắt bài đăng lại'], c: 0, g: 1, at: 5, w: 'Trùng và sót là hai mặt của cùng một lỗi, nhưng chỉ có trùng là nhìn thấy được. Lọc ở app che mất dấu hiệu, còn chốt danh sách ở server mới sửa được cả hai.' },
    { q: 'Khách đang đọc bài thứ 40 thì app lấy được 12 bài mới, trong đó có 2 bài đã nằm sẵn trên màn hình. Bạn làm gì với 12 bài này, và ghi gì vào kho trong máy?', g: 2, at: 6, own: 'Hai bài đã có thì tôi cập nhật số tim và chữ ngay tại chỗ, không đổi vị trí. Mười bài còn lại tôi ghi vào kho nhưng đánh dấu là chưa hiện, rồi cho màn hình hiện nút “10 bài mới”. Khách bấm nút thì tôi mới đưa chúng lên đầu và cuộn lên. Nếu khách thoát app rồi quay lại sau một lúc lâu thì tôi hiện thẳng danh sách mới, vì lúc đó không còn chỗ đang đọc nào để giữ. Kho đầy 200 bài thì tôi xoá từ bài cũ nhất.' },
    { q: 'Bảng tin cuộn mượt trên máy của bạn. Trên điện thoại 3 GB bộ nhớ thì tới bài thứ 30 app bị hệ điều hành tắt, dù ảnh tải về chỉ 300 KB mỗi tấm. Nghi điều gì trước?', old: 'anh-video', at: 1, a: ['Kho trong máy đã đầy nên app không ghi thêm được', 'Server trả quá nhiều bài trong một trang nên app quá tải', 'Ảnh giải nén ra theo số điểm ảnh, lớn hơn tệp rất nhiều'], c: 2, w: 'Tệp 300 KB có thể là một tấm 4.000 × 3.000 điểm ảnh, trải ra bộ nhớ hết 48 MB. Ba mươi tấm như vậy thì máy nào cũng hết chỗ, nên phải giải nén theo cỡ khung và bỏ ảnh của ô đã cuộn qua.' }]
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
    { q: 'Khách bấm gửi, tin hiện ngay với biểu tượng đồng hồ. Một giây sau có hai bong bóng giống nhau, dù database chỉ có một dòng. Một bạn đề nghị server đừng đẩy tin về cho chính người gửi. Cách đó có ổn không?', a: ['Không, iPad của chính người đó sẽ thiếu tin này', 'Có, người gửi đã có tin rồi nên đẩy về là thừa', 'Không, vì phản hồi của «POST» khi ấy cũng bị chặn'], c: 0, g: 2, at: 6, w: 'Người gửi có thể đang đăng nhập trên hai máy, và máy kia chỉ biết tin này qua kênh. Lỗi thật nằm ở app, nó thêm dòng mới thay vì ghi đè theo mã tin.' },
    { q: 'Người hỏi nói: “Server ghi tin vào database xong thì chết, chưa kịp trả lời app. Kể cho anh nghe chuyện gì xảy ra tiếp, ở cả hai máy.”', g: 0, at: 4, own: 'App của khách không nhận được phản hồi nên vẫn để tin trong hàng chờ và gửi lại với đúng mã cũ. Server khác nhận, thấy mã đó đã có trong cuộc trò chuyện 88 nên không ghi thêm, chỉ trả về số 41 đã đánh lần trước. Phía shipper, có thể chưa ai đẩy tin 41 xuống vì server chết đúng lúc đó. Lần gửi lại sẽ đẩy tin này, hoặc khi tin 42 tới thì app shipper thấy thiếu 41 và tự hỏi bù. Khách chỉ thấy biểu tượng đồng hồ lâu hơn thường lệ một chút, còn shipper thấy đúng một tin.' },
    { q: 'App chat lớn tới 3 tỉ tin mỗi ngày. Gần như chỉ có ghi thêm, và người ta đọc phần mới nhất của từng cuộc trò chuyện. Lý do nào đủ vững để chọn kho dữ liệu?', old: 'chon-kho', at: 3, a: ['Kho cứ ghi thêm rồi gộp sau, vì ghi rất nhiều mà đọc theo một khoá', 'Kho có index trên mọi cột, vì sau này sẽ có lúc cần tìm trong tin cũ', 'Kho giữ hết trong bộ nhớ, vì tin phải tới tay người nhận thật nhanh'], c: 0, w: 'Cách đọc quyết định cách cất. Mọi câu hỏi ở đây đều có dạng “cuộc trò chuyện này, từ số kia trở đi”, nên xếp theo đúng hai cột đó là đủ. Tin tới nhanh là nhờ kênh, còn tìm trong tin cũ thì để cho một kho tìm kiếm riêng.' }]
}
);

three('phong-van-5', 'Bản vẽ', 'Lúc trục trặc', 'Quanh bản vẽ');
three('bang-tin-6', 'Đang hiện', 'Để riêng', 'Nút tim');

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
Trang 2 đọc tiếp đúng danh sách của lượt xem đó, nên không lặp cũng không sót. Đổi lại server phải cất 200 mã cho mỗi lượt xem. Mỗi mã 8 byte thì ba triệu lượt mở trong 30 phút đông nhất cũng chỉ hết ${calc('3e6 * 200 * 8 / 1e9', '4,8')} GB, đủ nằm trong bộ nhớ của một máy Redis.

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
});
