/* Phần II. Tạo object */
part('Tạo object',
{
  id: 'dependency-injection', name: 'Dependency injection: đưa vào từ ngoài', sum: 'Màn hình tự tạo server thì không test được. Ba cách đưa object vào, và nơi ghép cả app lại.',
  goals: ['Đưa được một object vào bằng init, property hoặc tham số, và biết lúc nào chọn cách nào', 'Viết được bản giả đúng loại cho điều bài test muốn kiểm', 'Ghép được mọi object thật ở một nơi lúc app khởi động'],
  mine: 'Mở một ViewModel trong app của bạn và tìm mọi «.shared», mọi «Date()», mọi dòng tự tạo lớp gọi API. Viết chúng ra thành danh sách tham số của «init». Danh sách đó cho bạn thấy ViewModel này thật ra cần bao nhiêu phần, điều mà «init» hiện giờ đang giấu.',
  steps: [
    { t: 'Màn hình tự tạo server nên không test được', s: 'Không test được', g: 'v', src: ['mf-di', 'chay'], new: { dependency: 'Object mà một kiểu cần tới để làm xong việc của nó, như lớp gọi API hay nơi lưu dữ liệu.' }, d: [`
Màn hình phòng có hai nhánh, còn phòng và hết phòng. Bạn muốn viết test cho nhánh “Hết phòng”, nhưng server hôm nay còn 3 phòng và bạn không có cách nào bảo nó trả về 0:`, swift({ title: 'Nhánh “Hết phòng” không gọi ra được', run: 'GET /rooms?day=30/4\nCòn 3 phòng' })`
struct HotelAPI {
    func freeRooms(on day: String) -> Int {
        print("GET /rooms?day=\(day)")  // gọi server thật
        return 3
    }
}
struct RoomScreen {
    func message(for day: String) -> String {
        let left = HotelAPI().freeRooms(on: day)
        return left == 0 ? "Hết phòng" : "Còn \(left) phòng"
    }
}
print(RoomScreen().message(for: "30/4"))`, `
Rắc rối nằm ở dòng «HotelAPI()». Màn hình vừa **dùng** server vừa **tự chọn** server nào, nên bên ngoài không còn lối nào xen vào. Muốn thấy chữ “Hết phòng” thì phải đợi khách sạn hết phòng thật.

«HotelAPI» là một **dependency** của màn hình, tức là object mà màn hình cần tới để làm xong việc. Kiểu nào cũng có dependency, và điều đó không xấu. Chuyện chỉ khó khi kiểu ấy tự tạo ra chúng ở bên trong.

@ Lỗi này hay nấp dưới những cái tên quen như «URLSession.shared», «UserDefaults.standard» hay «Date()». Hàm nào gọi thẳng chúng thì test của nó phụ thuộc vào mạng, vào dữ liệu còn sót trên máy, hoặc vào giờ lúc chạy.`],
      v: deps('Ai chọn server nào?', 'test=Test man=RoomScreen / gia=SoldOut that=HotelAPI', [
        ['Màn hình tự tạo «HotelAPI» ngay trong hàm, nên từ ngoài không đổi được mũi tên này.', 'man!that tự tạo', { gone: 'test gia' }],
        ['Test chỉ muốn hỏi màn hình một câu, vậy mà bị kéo tới tận server thật.', 'test>man; man!that tự tạo', { gone: 'gia', hot: 'test that', tag: { test: ['chờ mạng', 'bad'] } }],
        ['Bạn viết sẵn một bản giả luôn trả về 0, nhưng không có lối nào đưa nó vào.', 'test>man; man!that tự tạo', { hot: 'gia', tag: { gia: ['không cắm được', 'bad'] } }]]) },
    { t: 'Ba cách đưa một object vào', s: 'Ba cách đưa vào', g: 'm', src: ['mf-di', 'chay'], new: { 'dependency injection': 'Cách viết trong đó một kiểu nhận object nó cần từ ngoài, thay vì tự tạo bên trong.' }, d: [`
Cách chữa là để nơi khác tạo server rồi đưa vào. Việc đó gọi là **dependency injection**. Cái tên nghe to tát, còn trong Swift nó thường chỉ là thêm một tham số vào «init»:`, swift({ title: 'Màn hình nhận server qua init', run: 'Còn 3 phòng\nHết phòng' })`
protocol RoomCounting {
    func freeRooms(on day: String) -> Int
}
struct HotelAPI: RoomCounting {
    func freeRooms(on day: String) -> Int { 3 }
}
struct SoldOut: RoomCounting {  // bản giả
    func freeRooms(on day: String) -> Int { 0 }
}

struct RoomScreen {
    let rooms: any RoomCounting
    init(rooms: any RoomCounting) { self.rooms = rooms }

    func message(for day: String) -> String {
        let left = rooms.freeRooms(on: day)
        return left == 0 ? "Hết phòng" : "Còn \(left) phòng"
    }
}
print(RoomScreen(rooms: HotelAPI()).message(for: "30/4"))
print(RoomScreen(rooms: SoldOut()).message(for: "30/4"))`, `
Màn hình không còn biết server thật nằm ở đâu. App đưa vào «HotelAPI», còn test đưa vào «SoldOut» và thấy ngay nhánh hết phòng.

Object có thể đi vào bằng ba lối. Bảng này giúp bạn chọn, dựa trên việc quên đưa vào thì ai nhắc:

${grid('Đưa qua|Viết thế nào|Quên thì sao|Hợp khi', [
  ['«init»', '«RoomScreen(rooms: api)»', 'Build đỏ ngay', 'Object được dùng suốt đời của kiểu đó'],
  ['property', '«screen.rooms = api»', 'Chạy mới biết', 'Framework tạo kiểu này hộ bạn, bạn không gọi được «init»'],
  ['tham số của hàm', '«message(day, from: api)»', 'Build đỏ ngay', 'Chỉ một hàm cần, hoặc mỗi lần gọi dùng một object khác']], 'Ba lối đưa object vào, quên thì ai nhắc và khi nào hợp')}

Martin Fowler, người viết bài đặt ra cái tên này năm 2004, chọn «init» trước tiên. Lý do là object vừa tạo xong đã đủ đồ để chạy, và nhìn «init» là biết kiểu này cần những gì.

~ Lễ tân không tự đi mua máy quẹt thẻ. Sáng nào quản lý cũng đặt sẵn một máy lên quầy. Hôm tập cho người mới, quản lý đặt máy thử, và lễ tân vẫn làm đúng từng bước mà không trừ tiền ai.`],
      v: mix_('Quên đưa server vào thì ai nhắc?', [['Đưa vào qua', ['init', 'property', 'tham số'], 0], ['Nơi gọi', ['có đưa vào', 'quên'], 1]], (k, q) => {
        const say = ['«init» đòi đủ tham số, nên quên là build đỏ và chỉ đúng dòng thiếu.', 'Property khai báo bằng dấu «!» thì quên gán vẫn build xanh, rồi app dừng khi khách mở màn hình. Khai báo bằng dấu «?» thì app không dừng, chỉ im lặng bỏ qua lời gọi.', 'Hàm cũng đòi đủ tham số như «init». Đổi lại, nơi nào gọi hàm này cũng phải có sẵn server để đưa.'][k];
        return { defs: [['Lúc build', q && k !== 1 ? 'đỏ' : 'xanh', q && k !== 1 ? C.red : C.sage, q && k !== 1], ['Lúc chạy', !q ? 'chạy đúng' : k === 1 ? 'dừng' : null, !q ? C.sage : C.red, q && k === 1]], n: q ? say : 'Đưa đủ thì ba cách chạy như nhau. Bạn bấm “quên” để thấy khác biệt.',
          o: !q ? 'Còn 3 phòng' : k === 1 ? 'Fatal error: Unexpectedly found nil while implicitly unwrapping an Optional value' : `error: missing argument for parameter ${k ? "'from'" : "'rooms'"} in call` };
      }, { lines: 2 }) },
    { t: 'Chọn bản giả theo điều bài test muốn kiểm', s: 'Năm loại bản giả', g: 'c', src: ['mf-double', 'mf-mocks', 'chay'], new: { dummy: 'Bản giả chỉ để điền cho đủ tham số, không hàm nào của nó được gọi tới.', stub: 'Bản giả trả lời sẵn, dùng để đưa app vào đúng tình huống cần kiểm.', spy: 'Stub có thêm phần ghi lại những lần được gọi, để bài test đọc lại sau đó.', fake: 'Bản chạy thật nhưng đi đường tắt, như nơi lưu nằm trong bộ nhớ thay cho database.', mock: 'Bản giả được dặn trước sẽ bị gọi thế nào, gọi khác lời dặn là test hỏng.' }, d: [`
Nhiều người gọi mọi bản giả là mock. Gerard Meszaros tách chúng thành năm loại, vì mỗi loại trả lời một kiểu câu hỏi khác nhau. Hai loại bạn viết nhiều nhất là **stub** và **spy**, và bài test này dùng cả hai:`, swift({ title: 'Stub đưa vào tình huống, spy ghi lại', run: '✔ Test "Hết phòng thì báo và ghi lại" passed.\n✔ Test run with 1 test in 0 suites passed.' })`
import Testing

protocol RoomCounting {
    func freeRooms(on day: String) -> Int
}
protocol Tracking { func log(_ event: String) }

struct StubRooms: RoomCounting {  // trả lời sẵn
    let left: Int
    func freeRooms(on day: String) -> Int { left }
}
final class SpyTracker: Tracking {  // ghi lại
    var events: [String] = []
    func log(_ event: String) { events.append(event) }
}
struct RoomScreen {
    let rooms: any RoomCounting, tracker: any Tracking
    func message(for day: String) -> String {
        let left = rooms.freeRooms(on: day)
        if left == 0 { tracker.log("sold_out \(day)") }
        return left == 0 ? "Hết phòng" : "Còn \(left) phòng"
    }
}

@Test("Hết phòng thì báo và ghi lại")
func soldOut() {
    let spy = SpyTracker()
    let screen = RoomScreen(rooms: StubRooms(left: 0),
                            tracker: spy)
    #expect(screen.message(for: "30/4") == "Hết phòng")
    #expect(spy.events == ["sold_out 30/4"])
}`, `
Stub đưa màn hình vào tình huống hết phòng. Spy cho biết màn hình có ghi lại sự kiện hay không, điều mà nhìn chữ trên màn hình không thấy được. Bảng dưới giúp bạn chọn theo câu hỏi của bài test:

${grid('Loại|Làm gì|Dùng khi bài test hỏi', [
  ['**Dummy**', 'Điền cho đủ tham số', 'Không hỏi gì về nó'],
  ['**Stub**', 'Trả lời sẵn', 'Server trả 0 phòng thì màn hình hiện gì?'],
  ['**Spy**', 'Trả lời sẵn và ghi lại lời gọi', 'App có gửi email không, gửi mấy lần?'],
  ['**Fake**', 'Chạy thật bằng đường tắt', 'Lưu xong rồi đọc lại có đúng không?'],
  ['**Mock**', 'Được dặn trước sẽ bị gọi thế nào', 'App có gọi đúng những hàm đã dặn không?']], 'Năm loại bản giả, việc chúng làm và câu hỏi hợp với chúng')}

! Dùng mock nhiều thì test hay hỏng oan. Mock kiểm **cách** code làm việc, nên bạn chỉ đổi thứ tự hai lời gọi là test đỏ dù kết quả vẫn đúng. Nếu stub hoặc spy trả lời được câu hỏi thì dùng chúng trước.`],
      v: mix_('Bài test hỏi gì thì dùng bản giả nào?', [['Bài test hỏi', ['Hết phòng thì hiện gì?', 'Có gửi email không?', 'Lưu rồi đọc lại đúng không?', 'Màn hình có tạo được không?']]], k => {
        const T = [['Stub', 'left = 0', 'Bạn cần server **trả lời theo ý mình**, nên stub là đủ. Test chỉ đọc chữ trên màn hình.', 'StubRooms(left: 0)\n#expect(message == "Hết phòng")'], ['Spy', 'đếm lần gọi', 'Việc gửi email không hiện lên màn hình. Phải có bản giả **ghi lại** thì test mới biết.', 'let spy = SpyMailer()\n#expect(spy.sent == ["Lan"])'], ['Fake', 'lưu trong bộ nhớ', 'Câu hỏi này cần một nơi lưu **chạy thật**. Fake giữ dữ liệu trong một mảng nên nhanh và không để lại gì trên đĩa.', 'let store = MemoryStore()\nstore.save("Lan"); #expect(store.all == ["Lan"])'], ['Dummy', 'không ai gọi', 'Màn hình đòi đủ tham số, còn bài test không quan tâm. Dummy chỉ để **điền vào chỗ trống**.', 'RoomScreen(rooms: DummyRooms())']][k];
        return { defs: [['Bản giả', T[0], C.lav, 1], ['Nó làm gì', T[1], C.amber]], n: T[2], o: T[3] };
      }, { lines: 2 }) },
    { t: 'Tạo mọi object thật ở một nơi', s: 'Nơi ghép cả app', g: 'm', src: ['ploeh', 'mf-di', 'chay'], new: { 'composition root': 'Nơi duy nhất trong app tạo các object thật rồi nối chúng lại, chạy một lần lúc app mở.' }, d: [`
Đẩy việc tạo object ra ngoài thì phải có ai đó nhận. Nếu màn hình nào cũng đẩy cho màn hình mở ra nó, câu hỏi “server nào” sẽ trôi ngược lên mãi. Bạn cho nó dừng ở một nơi duy nhất, càng gần lúc app khởi động càng tốt. Mark Seemann gọi nơi đó là **composition root**:`, swift({ title: 'Một nơi biết các kiểu thật', run: '3\n0' })`
protocol RoomCounting {
    func freeRooms(on day: String) -> Int
}
struct HotelAPI: RoomCounting {
    let host: String
    func freeRooms(on day: String) -> Int { 3 }
}
struct DemoRooms: RoomCounting {
    func freeRooms(on day: String) -> Int { 0 }
}
struct RoomScreen { let rooms: any RoomCounting }
struct CartScreen { let rooms: any RoomCounting }

// ---- composition root ----
struct AppParts {
    let rooms: any RoomCounting

    static func live() -> AppParts {
        AppParts(rooms: HotelAPI(host: "api.example.com"))
    }
    static func demo() -> AppParts {
        AppParts(rooms: DemoRooms())
    }

    func roomScreen() -> RoomScreen {
        RoomScreen(rooms: rooms)
    }
    func cartScreen() -> CartScreen {
        CartScreen(rooms: rooms)
    }
}
print(AppParts.live().roomScreen().rooms.freeRooms(on: "30/4"))
print(AppParts.demo().cartScreen().rooms.freeRooms(on: "30/4"))`, `
Cả app chỉ còn một tệp nhắc tới «HotelAPI». Đổi địa chỉ server hay làm bản demo đều sửa ở đó, còn các màn hình không hay biết gì. Nếu object ấy là «class» hay «actor» thì mọi màn hình cùng nhận nó sẽ thấy cùng một dữ liệu, nên bạn chưa cần tới singleton.

Trong app SwiftUI, nơi hợp nhất để giữ «AppParts» là struct có chữ «@main». Trong app UIKit, nó thường nằm ở «SceneDelegate».

~ Khách sạn có một người giữ sổ nhà cung cấp. Hãng giặt là, hãng taxi, hãng hoa đều do người này ký. Đổi hãng thì sửa một dòng trong sổ, không phải đi báo từng tầng.`],
      v: deps('Ai tạo ra server?', 'man1=RoomScreen man2=CartScreen man3=BillScreen / boc=AppParts . api=HotelAPI', {
        'Mỗi màn hình tự tạo': [['Ba màn hình, ba lần tạo «HotelAPI». Tệp nào cũng phải biết địa chỉ server.', 'man1!api; man2!api; man3!api', { gone: 'boc', kv: [['Nơi biết HotelAPI', '3', 1]] }],
          ['Server đổi địa chỉ, nên ba tệp phải sửa cùng lúc.', 'man1!api; man2!api; man3!api', { gone: 'boc', hot: 'man1 man2 man3 api', kv: [['Nơi biết HotelAPI', '3', 1]] }]],
        'Tạo ở một nơi': [['«AppParts» tạo «HotelAPI» một lần rồi đưa cho từng màn hình.', 'boc>api tạo; boc>man1 đưa vào; boc>man2; boc>man3', { hot: 'boc', kv: [['Nơi biết HotelAPI', '1']] }],
          ['Server đổi địa chỉ thì chỉ «AppParts» phải sửa.', 'boc>api; boc>man1; boc>man2; boc>man3', { hot: 'boc api', tag: { boc: ['sửa ở đây', 'act'] }, kv: [['Nơi biết HotelAPI', '1']] }]] }) },
    { t: 'Đưa object qua nhiều tầng View bằng Environment', s: 'Environment', g: 'm', src: ['ap-env', 'ap-envvalues'], new: { environment: 'Nơi SwiftUI giữ những giá trị mà mọi View con đều đọc được, không cần truyền qua từng init.' }, d: [`
Màn hình cần server lại nằm sâu bốn tầng, và ba tầng ở giữa không dùng tới server. Truyền qua «init» thì cả ba phải nhận rồi chuyển tiếp một object chúng không cần. SwiftUI có sẵn **environment** cho tình huống này:`, swift({ title: 'Đặt ở App, đọc ở View sâu bên trong', lib: 1 })`
import SwiftUI

protocol RoomCounting: Sendable {
    func freeRooms(on day: String) -> Int
}
struct HotelAPI: RoomCounting {
    func freeRooms(on day: String) -> Int { 3 }
}
struct NoRooms: RoomCounting {
    func freeRooms(on day: String) -> Int { 0 }
}
extension EnvironmentValues {
    @Entry var rooms: any RoomCounting = NoRooms()
}

struct RoomView: View {
    @Environment(\.rooms) private var rooms
    var body: some View {
        Text("Còn \(rooms.freeRooms(on: "30/4")) phòng")
    }
}

@main
struct HotelApp: App {
    var body: some Scene {
        WindowGroup {
            RoomView().environment(\.rooms, HotelAPI())
        }
    }
}`, `
Đổi lại, environment bớt chắc chắn hơn «init», vì quên đặt giá trị thì build vẫn xanh:

- Khai báo bằng «@Entry» thì phải có giá trị mặc định. Quên đặt là View âm thầm dùng nó, nên khách thấy “Còn 0 phòng”.
- Đọc theo tên kiểu như «@Environment(Cart.self)» thì app dừng ngay lúc chạy nếu chưa ai đặt.

Ví dụ trên gọi thẳng trong «body» cho ngắn. SwiftUI có thể chạy lại «body» nhiều lần, nên trong app thật bạn gọi server trong «.task» rồi cất kết quả vào «@State».

<p>Cách dùng dễ chịu là đưa qua «init» khi chỉ cách một hai tầng, và để dành environment cho object mà nhiều View ở sâu cùng cần. Cú pháp đầy đủ nằm ở ${over('swiftui', 'environment-4', 'chương 9 khoá SwiftUI')}.</p>`],
      v: mix_('Quên đặt environment thì View thấy gì?', [['Đặt .environment ở', ['App', 'một tab', 'không đặt'], 1], ['View đọc nằm ở', ['trong tab đó', 'tab khác'], 1], ['Đọc bằng', ['@Entry', 'tên kiểu'], 0]], (a, b, c) => {
        const got = a === 0 || a === 1 && b === 0;
        return { defs: [['App', a === 0 ? DEV.sdk : null, C.sage, a === 0], ['Tab', a === 1 ? DEV.sdk : null, C.sage, a === 1], ['View đọc', got ? '3 phòng' : c ? 'app dừng' : '0 phòng', got ? C.sage : C.red, 1]],
          n: got ? 'Giá trị đặt ở tầng trên chảy xuống mọi View bên trong nó.' : (a === 1 ? 'Tab khác nằm **ngoài** nơi đặt giá trị nên không nhận được. ' : 'Chưa ai đặt giá trị. ') + (c ? 'Đọc theo tên kiểu thì app dừng lúc chạy, khó chịu nhưng dễ tìm.' : '«@Entry» có mặc định nên View lấy «NoRooms», và không ai báo cho bạn.') };
      }) },
    { t: 'Service locator đổi build đỏ lấy crash', s: 'Locator, container', g: 'c', src: ['mf-di', 'mf-registry', 'ploeh', 'gh-swinject', 'gh-factory', 'gh-needle', 'chay'], new: { 'service locator': 'Một object giữ sẵn mọi dependency. Kiểu nào cần thì tự hỏi nó, thay vì được đưa vào.' }, d: [`
App lớn có vài chục dependency, nên nhiều dự án dùng một cái tủ chung. Mọi object được đăng ký vào tủ, ai cần thì mở ra lấy. Cách đó gọi là **service locator**. Đoạn này build xanh, rồi dừng khi mở màn hình:`, swift({ title: 'Quên đăng ký một object', crash: 'Chưa đăng ký Paying' })`
final class Locator {
    private var makers: [ObjectIdentifier: () -> Any] = [:]
    func register<T>(_ type: T.Type, _ make: @escaping () -> T) {
        makers[ObjectIdentifier(type)] = make
    }
    func resolve<T>(_ type: T.Type) -> T {
        let made = makers[ObjectIdentifier(type)]?()
        guard let made = made as? T else {
            fatalError("Chưa đăng ký \(type)")
        }
        return made
    }
}
protocol RoomCounting {
    func freeRooms(on day: String) -> Int
}
protocol Paying { func pay(_ amount: Int) }
struct HotelAPI: RoomCounting {
    func freeRooms(on day: String) -> Int { 3 }
}

struct RoomScreen {
    let rooms: any RoomCounting, payment: any Paying
    init(_ box: Locator) {
        rooms = box.resolve((any RoomCounting).self)
        payment = box.resolve((any Paying).self)
    }
}
let box = Locator()
box.register((any RoomCounting).self) { HotelAPI() }
_ = RoomScreen(box)`, `
Nhìn «init(_ box:)» bạn không biết màn hình cần những gì, phải đọc hết thân hàm mới rõ. Compiler cũng không biết, nên không ai báo là còn thiếu «Paying». Cả hai cách đều thay được bản giả khi test. Khác nhau ở chỗ ai chủ động, một bên được đưa tới tận tay, bên kia phải tự đi hỏi.

**Container** là cái tủ thông minh hơn, biết tự tạo object theo những gì bạn khai báo. Nó giúp tệp ghép ngắn lại khi app có hàng trăm kiểu. Bạn sẽ gặp hai loại:

- Loại đăng ký lúc chạy, như Swinject. Quên đăng ký thì nhận về «nil», và app dừng nếu bạn viết dấu «!».
- Loại kiểm lúc build, như Factory hay Needle. Quên khai báo thì build đỏ.

Mark Seemann khuyên chỉ gọi container **ngay trong composition root**. Gọi nó ở khắp nơi thì nó lại thành một service locator.

# App có vài chục màn hình thì «init» cộng một nơi ghép là đủ. Tệp ghép dài quá thì tách nó theo từng tính năng trước, rồi hãy nghĩ tới việc thêm một thư viện.`],
      v: deps('Quên đăng ký Paying', 'boc=Nơi_ghép kho=Locator / man=RoomScreen api=HotelAPI', {
        'Đưa qua init': [['Nơi ghép tạo «HotelAPI» rồi đưa thẳng vào «init» của màn hình.', 'boc>api; boc>man init(rooms:)', { gone: 'kho', kv: [['Thiếu thì biết lúc', 'build']] }],
          ['Quên đưa «Paying» vào thì build đỏ ngay tại nơi ghép. Khách không bao giờ thấy lỗi này.', 'boc>api; boc!man thiếu payment', { gone: 'kho', hot: 'boc', tag: { boc: ['build đỏ', 'amber'] }, kv: [['Thiếu thì biết lúc', 'build']] }]],
        'Hỏi locator': [['Nơi ghép đăng ký «HotelAPI» vào tủ chung.', 'boc>kho đăng ký; kho>api giữ', { kv: [['Thiếu thì biết lúc', 'chạy', 1]] }],
          ['Màn hình tự hỏi tủ. Hỏi «RoomCounting» thì có.', 'boc>kho đăng ký; kho>api giữ; man>kho hỏi', { hot: 'man kho', kv: [['Thiếu thì biết lúc', 'chạy', 1]] }],
          ['Hỏi tới «Paying» thì tủ trống. Build đã xanh từ trước, và app dừng trên máy của khách.', 'boc>kho đăng ký; kho>api giữ; man!kho hỏi Paying', { hot: 'man', tag: { man: ['app dừng', 'bad'] }, kv: [['Thiếu thì biết lúc', 'chạy', 1]] }]] }) }
  ],
  quiz: [
    { q: 'Framework tạo màn hình hộ bạn nên bạn không gọi được «init» của nó. Đưa lớp gọi API vào bằng cách nào?', a: ['Để màn hình tự tạo lớp gọi API khi cần', 'Gán qua property ngay sau khi có màn hình', 'Đưa vào qua tham số của «viewDidLoad»'], c: 1, g: 0, at: 2, w: 'Property là lối dành cho kiểu do framework tạo. Đổi lại, quên gán thì chạy mới biết, nên bạn gán ở đúng một nơi. «viewDidLoad» do UIKit gọi và không nhận thêm tham số nào.' },
    { q: 'Bài test muốn biết app gửi email xác nhận đúng một lần. Bản giả nào hợp?', a: ['Spy ghi lại từng lần gửi email', 'Stub luôn báo là gửi thành công', 'Dummy điền cho đủ tham số'], c: 0, g: 1, at: 3, w: 'Câu hỏi nằm ở số lần gọi, nên bản giả phải nhớ được. Stub chỉ trả lời, còn app gọi nó một hay ba lần thì test không hay.' },
    { q: 'Khách hàng xin một bản demo không gọi mạng. App đã ghép mọi object ở một nơi. Bạn sửa ở đâu?', a: ['Ở từng màn hình có hiện dữ liệu', 'Ở protocol của lớp gọi API', 'Ở nơi ghép object lúc app mở'], c: 2, g: 2, at: 4, w: 'Màn hình chỉ biết protocol nên không cần biết hôm nay là bản nào. Nơi ghép thêm một hàm «demo()» đưa vào bộ object khác là xong.' },
    { q: 'Đồng nghiệp muốn cả app gọi «Locator.shared» để “khỏi truyền lòng vòng”. Bạn nêu một điều được và một điều mất.', g: 0, at: 6, own: 'Được là bớt truyền tham số qua nhiều tầng, tầng giữa không phải nhận object nó không dùng. Mất là nhìn «init» không biết kiểu này cần gì, và quên đăng ký thì build vẫn xanh, app dừng lúc khách mở màn hình. Nếu đường truyền quá dài thì environment hoặc một nơi ghép theo tính năng giải quyết được mà ít mất hơn.' },
    { q: 'Bạn thay «HotelAPI» bằng một nguồn mới. Build xanh, nhưng màn hình hiện “Còn -1 phòng” khi khách sạn hết phòng. Nguồn mới đã phạm nguyên tắc nào?', old: 'solid-ld', at: 2, a: ['Single responsibility principle', 'Interface segregation principle', 'Liskov substitution principle'], c: 2, w: 'Nơi gọi tin rằng số phòng không bao giờ âm. Kiểu mới trả một con số mà nơi gọi không lường tới, nên thay vào là sai dù mọi tên hàm đều khớp.' }
  ]
},
{
  id: 'singleton', name: 'Singleton: dùng chung một object', sum: 'Viết singleton bằng static let, đọc lỗi Swift 6 báo cho nó, và bớt gọi .shared khắp nơi.',
  goals: ['Viết được singleton và giải thích vì sao object chỉ được tạo một lần', 'Đọc được lỗi «not concurrency-safe» và chọn đúng một trong ba cách sửa', 'Giữ một object dùng chung mà test vẫn thay được bằng bản giả'],
  mine: 'Tìm chữ «.shared» trong cả dự án rồi đếm theo từng kiểu. Kiểu nào được gọi ở hơn năm tệp thì ghi ra giấy, nó có giữ dữ liệu đổi được hay không. Kiểu vừa bị gọi nhiều vừa giữ «var» là nơi nên đưa vào qua «init» trước.',
  steps: [
    { t: 'Hai object giữ hai phiên đăng nhập khác nhau', s: 'Hai bản khác nhau', g: 'v', src: ['rg-singleton', 'chay'], d: [`
Khách vừa đăng nhập xong, mở giỏ hàng thì app lại gọi là “khách lạ”. Hai màn hình cùng dùng kiểu «SessionStore», và đọc riêng từng màn thì không thấy dòng nào sai:`, swift({ title: 'Đăng nhập rồi vẫn là khách lạ', run: 'Giỏ của khách lạ' })`
final class SessionStore {
    var guest: String?
}
struct LoginScreen {
    let session = SessionStore()
    func signIn(_ name: String) { session.guest = name }
}
struct CartScreen {
    let session = SessionStore()
    func title() -> String {
        "Giỏ của \(session.guest ?? "khách lạ")"
    }
}
LoginScreen().signIn("Lan")
print(CartScreen().title())`, `
Mỗi màn hình tự tạo một «SessionStore». Màn đăng nhập ghi tên vào object này, còn giỏ hàng đọc object kia. Class cho phép nhiều nơi cùng giữ một object, nhưng chỉ khi bạn đưa cho chúng đúng object đó.

Có những dữ liệu mà cả app phải thấy giống nhau, như phiên đăng nhập, giỏ hàng hay kết nối tới database. Với chúng, bạn phải trả lời hai câu: ai giữ object duy nhất, và những nơi khác lấy nó bằng đường nào.`],
      v: deps('Tên khách được ghi vào đâu?', 'man1=LoginScreen man2=CartScreen / hop1=SessionStore hop2=SessionStore', {
        'Mỗi màn tự tạo': [['Hai màn hình giữ hai object cùng kiểu. Lúc này cả hai đều chưa có tên khách.', 'man1>hop1 giữ; man2>hop2 giữ', { kv: [['Giỏ hàng thấy', 'khách lạ']] }],
          ['Khách đăng nhập. Tên “Lan” được ghi vào object của màn đăng nhập.', 'man1>hop1 ghi Lan; man2>hop2 giữ', { hot: 'man1 hop1', tag: { hop1: ['Lan', 'fin'] }, kv: [['Giỏ hàng thấy', 'khách lạ']] }],
          ['Giỏ hàng đọc object của chính nó, nơi chưa ai ghi gì.', 'man1>hop1; man2>hop2 đọc', { hot: 'man2 hop2', tag: { hop1: ['Lan', 'fin'], hop2: ['trống', 'bad'] }, kv: [['Giỏ hàng thấy', 'khách lạ', 1]] }]],
        'Chung một object': [['Hai màn hình cùng giữ một object.', 'man1>hop1 giữ; man2>hop1 giữ', { gone: 'hop2', kv: [['Giỏ hàng thấy', 'khách lạ']] }],
          ['Màn đăng nhập ghi, giỏ hàng đọc, và cả hai nói về cùng một chỗ.', 'man1>hop1 ghi Lan; man2>hop1 đọc', { gone: 'hop2', hot: 'hop1', tag: { hop1: ['Lan', 'fin'] }, kv: [['Giỏ hàng thấy', 'Lan', 1]] }]] }) },
    { t: 'static let tạo object đúng một lần', s: 'static let', g: 'c', src: ['ap-singleton', 'rg-singleton', 'chay'], new: { singleton: 'Kiểu chỉ có một object trong cả app, và nơi nào cũng lấy được object đó.' }, d: [`
**Singleton** trả lời cả hai câu một lúc. Kiểu này chỉ có một object, và nơi nào cũng lấy được nó qua một cái tên. Trong Swift, hai dòng đầu của class dưới đây là đủ:`, `
«static let» rất lười, nó chỉ tạo object ở lần đầu có người hỏi tới. Vì vậy dòng «app mở» in ra trước dòng «tạo SessionStore». Apple bảo đảm việc tạo chỉ chạy **một lần**, kể cả khi nhiều thread cùng hỏi, nên bạn không phải tự khoá như ở nhiều ngôn ngữ khác.

«private init()» chặn nơi khác viết «SessionStore()». Thiếu nó thì ai cũng tạo được bản thứ hai, và lỗi ở bước trước quay lại.

Còn «@MainActor» ở đầu class là để Swift 6 chấp nhận đoạn này. Bước 4 giải thích vì sao.

~ Khách sạn chỉ có một cuốn sổ khách ở quầy lễ tân. Ai cần tra cũng tới đúng cuốn đó. Sổ được mở vào lúc có khách đầu tiên, và không ai được phép tự lập cuốn thứ hai ở tầng ba.`],
      v: ['trace', { title: 'Lần đầu hỏi tới mới tạo', at: 1, code: swift({ title: 'Hai dòng làm nên singleton', run: 'app mở\ntạo SessionStore\nLan\ntrue' })`
@MainActor
final class SessionStore {
    static let shared = SessionStore()
    private init() { print("tạo SessionStore") }
    var guest: String?
}
print("app mở")
SessionStore.shared.guest = "Lan"
print(SessionStore.shared.guest ?? "chưa đăng nhập")
print(SessionStore.shared === SessionStore.shared)`, frames: [
        { l: [3], s: { dem: 'chưa chạy' }, n: 'App mở, nhưng «shared» chưa có gì. Swift mới chỉ biết cách tạo nó.' },
        { l: [7], s: { dem: '0 lần' }, o: 'app mở', n: 'Dòng này chạy mà chưa đụng tới «SessionStore», nên chưa object nào được tạo.' },
        { l: [8, 4], s: { shared: 'object', guest: 'là nil', dem: '1 lần' }, o: 'tạo SessionStore', n: 'Lần đầu có người hỏi «shared». Swift chạy «init» và giữ object lại.' },
        { l: [8, 5], s: { shared: 'object', guest: 'Lan', dem: '1 lần' }, n: 'Tên khách được ghi vào object vừa tạo.' },
        { l: [9], s: { shared: 'object', guest: 'Lan', dem: '1 lần' }, o: 'Lan', n: 'Hỏi lại lần nữa. «init» không chạy, bạn nhận đúng object cũ.' },
        { l: [10], s: { shared: 'object', guest: 'Lan', dem: '1 lần' }, o: 'true', n: 'Dấu «===» so hai nơi có phải cùng một object không. Kết quả là đúng.' }] }] },
    { t: 'Test sau hỏng vì test trước', s: 'Test ảnh hưởng nhau', g: 'v', src: ['rg-singleton', 'ap-parallel', 'chay'], new: { 'global state': 'Dữ liệu mà nơi nào trong app cũng đọc và sửa được, sống từ lúc app mở tới lúc app tắt.' }, d: [`
Chạy riêng từng bài test thì cả hai đều đạt. Chạy cùng nhau thì bài thứ hai hỏng:`, swift({ title: 'Hai bài test dùng chung một object', run: /✘ Test "Khách mới chưa có tên"/, want: '✔ Test "Đăng nhập thì nhớ tên" passed.\n✘ Test "Khách mới chưa có tên" recorded an issue: Expectation failed: SessionStore.shared.guest == nil' })`
import Testing

@MainActor
final class SessionStore {
    static let shared = SessionStore()
    private init() {}
    var guest: String?
}

@MainActor @Suite(.serialized)
struct SessionTests {
    @Test("Đăng nhập thì nhớ tên")
    func login() {
        SessionStore.shared.guest = "Lan"
        #expect(SessionStore.shared.guest == "Lan")
    }
    @Test("Khách mới chưa có tên")
    func fresh() {
        #expect(SessionStore.shared.guest == nil)
    }
}`, `
Không bài nào viết sai. Bài đầu để lại “Lan” trong object chung, và bài sau đọc phải. Chữ «.serialized» bắt hai bài chạy lần lượt để bạn thấy rõ điều đó. Bỏ nó đi thì thứ tự không còn chắc nữa, và lỗi lúc có lúc không, khó tìm hơn nhiều.

Dữ liệu mà nơi nào cũng sửa được như vậy gọi là **global state**. Trong app nó gây đúng loại lỗi này. Khách A đăng xuất, khách B đăng nhập trên cùng máy, mà giỏ hàng vẫn còn phòng của A.

@ Dấu hiệu dễ nhận nhất là một hàm «reset()» chỉ có test gọi tới. Có nó nghĩa là object này sống lâu hơn một bài test, và ai quên gọi thì bài test kế tiếp chịu.`],
      v: mix_('Bài test nào hỏng?', [['Thứ tự chạy', ['login rồi fresh', 'fresh rồi login', 'không cố định'], 0], ['Object', ['dùng chung', 'mỗi bài một object'], 0]], (k, own) => {
        const bad = !own && k === 0, maybe = !own && k === 2;
        return { defs: [['Object đang giữ', own ? 'mỗi bài riêng' : k === 1 ? 'trống' : 'Lan', C.amber], ['Bài login', '✔ đạt', C.sage], ['Bài fresh', bad ? '✘ hỏng' : maybe ? 'lúc được lúc không' : '✔ đạt', bad ? C.red : maybe ? C.peach : C.sage, 1]], rods: [[0, 1], [0, 2]],
          n: own ? 'Mỗi bài tự tạo một object rồi đưa vào, nên thứ tự nào cũng đạt và chạy song song được.' : bad ? 'Bài «login» để lại “Lan”. Bài «fresh» đọc phải dữ liệu của bài trước.' : maybe ? 'Hôm nay đạt, mai hỏng, dù không ai sửa code. Đây là loại lỗi tốn nhiều giờ tìm nhất.' : 'Đổi thứ tự thì cả hai cùng đạt. Test đạt nhờ may mắn, nên thêm bài thứ ba là có thể hỏng lại.' };
      }) },
    { t: 'Swift 6 báo lỗi ở dự án này mà không báo ở dự án kia', s: 'Lỗi concurrency', g: 'c', src: ['se-0412', 'se-0466', 'chay'], d: [`
Bạn chép một singleton đang chạy tốt trong app sang một package, và nó không build nữa:`, swift({ title: 'Cùng đoạn code, hai kết quả', bad: "static property 'shared' is not concurrency-safe", alt: 'Biên dịch được. Dự án app mới của Xcode cho mọi kiểu thuộc «MainActor» sẵn, nên «shared» đã an toàn.' })`
final class SessionStore {
    static let shared = SessionStore()
    var guest: String?
}
print(SessionStore.shared.guest ?? "chưa đăng nhập")`, `
Biến toàn cục và «static» thì thread nào cũng với tới được, nên Swift 6 chỉ nhận khi biến đó rơi vào một trong hai trường hợp. Hoặc nó thuộc một actor chung như «MainActor», hoặc nó vừa là «let» vừa có kiểu «Sendable». «Sendable» đánh dấu những kiểu đưa sang thread khác mà không sợ hai bên cùng sửa. Class có «var» không phải «Sendable», vì hai thread có thể cùng sửa «guest».

Dự án app tạo bằng Xcode bản mới bật sẵn cài đặt “mọi kiểu thuộc MainActor”, nên điều kiện đầu tự được đáp ứng. Package và Command Line Tool thì không bật, nên Swift 6 báo lỗi ở đó. Dự án cũ còn để Swift 5 thì build vẫn xanh, vì ở chế độ ấy compiler chưa kiểm chuyện này.

Bảng dưới giúp bạn chọn cách sửa, dựa trên việc object đó phục vụ ai:

${grid('Cách sửa|Hợp khi|Cái giá', [
  ['Ghi «@MainActor» trước class', 'Object phục vụ giao diện, như phiên đăng nhập', 'Tác vụ nền phải «await» mới đọc được'],
  ['Đổi «class» thành «actor»', 'Nhiều tác vụ nền cùng ghi, như bộ đếm lượt xem', 'Nơi nào gọi cũng phải «await»'],
  ['Chỉ giữ «let», kèm «Sendable»', 'Cấu hình đọc một lần lúc mở app', 'Không sửa được sau khi tạo']], 'Ba cách sửa lỗi concurrency của biến static, khi nào hợp và cái giá')}

Với cách thứ ba, class chỉ có «let» vẫn phải ghi «final» và tự ghi «Sendable», vì compiler không tự suy ra điều đó.

! «nonisolated(unsafe)» cũng làm lỗi biến mất, nhưng chỉ vì bạn bảo compiler đừng kiểm nữa. Hai thread vẫn cùng ghi được, và lỗi chuyển từ lúc build sang máy của khách.`],
      v: mix_('Build đỏ hay xanh?', [['Dự án', ['package', 'app mới của Xcode'], 0], ['Cách viết', ['class có var', '@MainActor class', 'actor', 'let kèm Sendable'], 0]], (p, k) => {
        const red = p === 0 && k === 0;
        return { defs: [['Lúc build', red ? 'đỏ' : 'xanh', red ? C.red : C.sage, 1], ['Ai được sửa', ['nơi nào cũng được', 'chỉ MainActor', 'từng nơi một', 'không ai'][p && !k ? 1 : k], C.amber]],
          n: k === 0 ? red ? 'Package không gắn kiểu này vào actor nào, nên hai thread cùng sửa được. Compiler chặn lại.' : 'Dự án mới ngầm hiểu là «@MainActor class». Chép sang package thì điều ngầm hiểu đó mất đi.' : ['', 'Ghi rõ «@MainActor» thì dự án nào cũng hiểu như nhau. Nên ghi dù app mới không bắt.', 'Actor cho từng nơi vào một, nên hai tác vụ nền không ghi đè lên nhau.', 'Không ai sửa được thì đọc từ đâu cũng an toàn, và nơi gọi không phải «await».'][k] };
      }) },
    { t: 'Giữ một object mà không gọi .shared khắp nơi', s: 'Bớt gọi .shared', g: 'm', src: ['mf-di', 'ploeh', 'chay'], d: [`
Có **một** object thì không sao cả. Điều gây khó là **nơi nào cũng tự lấy** được nó, nên nhìn từ ngoài không biết màn hình đang dùng những gì. Bạn giữ vế đầu và bỏ vế sau, bằng cách cho màn hình nhận object qua «init»:`, swift({ title: 'Vẫn một object, nhưng được đưa vào', run: 'Giỏ của Lan\nGiỏ của khách lạ' })`
@MainActor protocol SessionReading {
    var guest: String? { get }
}

@MainActor
final class SessionStore: SessionReading {
    static let shared = SessionStore()
    private init() {}
    var guest: String?
}
struct FakeSession: SessionReading { let guest: String? }

@MainActor
struct CartScreen {
    let session: any SessionReading
    init(session: any SessionReading = SessionStore.shared) {
        self.session = session
    }
    func title() -> String {
        "Giỏ của \(session.guest ?? "khách lạ")"
    }
}

SessionStore.shared.guest = "Lan"
print(CartScreen().title())
print(CartScreen(session: FakeSession(guest: nil)).title())`, `
Giá trị mặc định «= SessionStore.shared» là bước đệm khi app đã gọi «.shared» ở hàng trăm nơi. Nơi cũ vẫn viết «CartScreen()» như trước, còn test đưa vào «FakeSession». Protocol «SessionReading» chỉ cho đọc, nên qua «session» thì giỏ hàng không sửa được tên khách.

Khi app đã có composition root như ${'«AppParts»'} ở chương 6, bạn tạo object ở đó một lần rồi đưa đi. Lúc ấy bỏ được cả giá trị mặc định lẫn chữ «shared», mà cả app vẫn dùng chung một object.`],
      v: deps('Test giỏ hàng cần gì?', 'test=Test man=CartScreen / gia=FakeSession hop=SessionStore', {
        'Gọi .shared trong hàm': [['Màn hình tự lấy «SessionStore.shared». Nhìn «init» không thấy điều này.', 'man!hop tự lấy', { gone: 'test gia' }],
          ['Test tạo màn hình, và dùng luôn object đang chứa dữ liệu của bài test trước.', 'test>man; man!hop tự lấy', { gone: 'gia', hot: 'test hop', tag: { hop: ['còn Lan', 'bad'] } }]],
        'Nhận qua init': [['App đưa object dùng chung vào. Cả app vẫn chỉ có một «SessionStore».', 'man>hop được đưa', { gone: 'test gia', hot: 'hop' }],
          ['Test đưa bản giả vào. Object chung không bị đụng tới, nên các bài chạy song song được.', 'test>man; man>gia được đưa', { hot: 'test gia', dim: 'hop', tag: { gia: ['chưa có tên', 'fin'] } }]] }) },
    { t: 'Singleton nào của Apple gọi thẳng được', s: 'Gọi thẳng hay không', g: 't', src: ['ap-session', 'ap-file', 'ap-defaults', 'ap-singleton'], d: [`
Apple có sẵn nhiều singleton, và bạn không cần bọc lại tất cả. Câu hỏi để phân loại là **bài test có cần điều khiển nó không**. Bảng này cho ba singleton gặp nhiều nhất:

${grid('Singleton|Gọi thẳng được khi|Nên đưa vào khi', [
  ['«URLSession.shared»', 'Tải một dữ liệu nhỏ, không cần cấu hình', 'Cần test lúc mất mạng, hoặc cần tải ngầm, đăng nhập, đổi cache'],
  ['«UserDefaults.standard»', 'Nhớ một tuỳ chọn nhỏ ở đúng một màn', 'Nhiều bài test cùng ghi, khi đó test dùng «UserDefaults(suiteName:)» riêng'],
  ['«FileManager.default»', 'Đọc tệp đi kèm app', 'Cần delegate, vì Apple khuyên khi ấy hãy tạo object riêng']], 'Ba singleton của Apple, khi nào gọi thẳng và khi nào nên đưa vào từ ngoài')}

Riêng «URLSession.shared», Apple ghi rõ giới hạn là không có delegate và không đổi được cấu hình. App có đăng nhập hay cache riêng thì sớm muộn cũng phải tạo session của mình, nên đưa vào từ đầu đỡ phải sửa lại.

# Công cụ nội bộ vài trăm dòng, hay một View chỉ nhớ đúng một tuỳ chọn, thì gọi «.shared» là xong. Thêm protocol và bản giả ở đó chỉ làm người sau phải đọc nhiều hơn.`],
      v: ['sorter', { title: 'Gọi thẳng .shared ở đây được không?', ask: 'Tình huống này gọi thẳng được không?', yes: 'Gọi thẳng', no: 'Đưa vào', items: [
        { txt: 'ViewModel của màn đặt phòng dùng «URLSession.shared» để gửi đơn.', yes: 0, why: 'Bạn sẽ muốn test lúc mất mạng và lúc server từ chối. Gọi thẳng thì hai nhánh đó không gọi ra được.' },
        { txt: 'Màn hình giới thiệu đọc một tệp đi kèm app bằng «FileManager.default».', yes: 1, why: 'Tệp luôn có mặt và không đổi, nên test đọc tệp thật cũng ra cùng một kết quả.' },
        { txt: 'Hàm tính phí huỷ đọc «UserDefaults.standard» để biết khách có hạng vàng không.', yes: 0, why: 'Phép tính tiền phải nhận hạng khách qua tham số. Đọc thẳng thì kết quả phụ thuộc vào dữ liệu còn sót trên máy.' },
        { txt: 'Một View nhớ rằng khách đã xem lời chào, bằng «UserDefaults.standard».', yes: 1, why: 'Một tuỳ chọn, một nơi dùng, sai cũng chỉ hiện lại lời chào. Chưa đáng để thêm protocol.' },
        { txt: 'Lớp tải ảnh dùng «URLSession.shared» và cần tải tiếp khi app đã xuống nền.', yes: 0, why: 'Apple ghi rõ session dùng chung không tải ngầm được. Bạn phải tạo session có cấu hình riêng rồi đưa vào.' }] }] }
  ],
  quiz: [
    { q: 'Đồng nghiệp bọc thêm khoá quanh «static let shared» vì sợ hai thread tạo ra hai object. Bạn góp ý thế nào?', a: ['Nên giữ, vì hai thread có thể hỏi cùng lúc', 'Bỏ được, vì Swift đã lo việc tạo một lần', 'Bỏ được nếu class có «private init()»'], c: 1, g: 0, at: 2, w: 'Swift bảo đảm «static let» chỉ tạo một lần kể cả khi nhiều thread cùng hỏi. «private init()» lo việc khác, là chặn người ta tự viết ra bản thứ hai.' },
    { q: 'Một singleton đọc cấu hình lúc mở app rồi không đổi nữa. Package báo «not concurrency-safe». Cách sửa nào hợp nhất?', a: ['Chỉ giữ «let» và cho nó «Sendable»', 'Đổi class thành «actor»', 'Ghi «nonisolated(unsafe)»'], c: 0, g: 1, at: 4, w: 'Dữ liệu không đổi thì đọc từ đâu cũng an toàn. «actor» bắt mọi nơi đọc phải «await» mà không được lợi gì. «nonisolated(unsafe)» chỉ tắt phần kiểm.' },
    { q: 'Test giỏ hàng lúc đạt lúc hỏng tuỳ thứ tự chạy. Giỏ hàng gọi «SessionStore.shared». Sửa thế nào cho chắc?', a: ['Gọi «reset()» ở đầu mỗi bài test', 'Cho mọi bài test chạy «.serialized»', 'Đưa phiên đăng nhập vào qua «init»'], c: 2, g: 2, at: 5, w: 'Hai cách kia vẫn để các bài dùng chung một object, nên ai quên gọi «reset()» là lỗi quay lại. Mỗi bài có object riêng thì thứ tự không còn quan trọng.' },
    { q: 'Người phỏng vấn hỏi: “Singleton là tốt hay xấu?” Bạn trả lời thế nào trong ba, bốn câu?', g: 2, at: 5, own: 'Singleton gộp hai việc: chỉ có một object, và nơi nào cũng tự lấy được. Việc thứ nhất thường hợp lý, như phiên đăng nhập. Việc thứ hai làm dependency bị giấu đi và khiến các bài test ảnh hưởng nhau. Vì vậy tôi giữ một object, nhưng tạo nó ở composition root rồi đưa vào qua «init».' },
    { q: 'Bài test cần một nơi lưu đơn chạy được thật, nhưng không để lại gì trên đĩa. Bạn viết loại bản giả nào?', old: 'dependency-injection', at: 3, a: ['Fake lưu trong bộ nhớ', 'Mock dặn trước lời gọi', 'Dummy đưa vào cho đủ'], c: 0, w: 'Lưu rồi đọc lại đòi bản giả phải chạy thật. Fake làm đúng việc đó bằng một mảng trong bộ nhớ, nên nhanh và tự biến mất khi test xong.' }
  ]
},
{
  id: 'factory', name: 'Factory: gom việc tạo object về một nơi', sum: 'Tạo đúng kiểu từ dữ liệu server, chịu được loại chưa biết, rồi chọn giữa init, static func và factory.',
  goals: ['Viết được một hàm tạo đúng kiểu từ dữ liệu server, có phương án cho loại chưa biết', 'Chỉ ra được Factory Method trong SwiftUI và giải thích ai gọi ai', 'Chọn được giữa init, static func, Factory Method và Abstract Factory'],
  mine: 'Tìm trong app mọi «enum» có chữ «Decodable» hoặc «Codable». Với từng cái, hỏi xem server thêm một giá trị mới thì điều gì xảy ra trên bản app khách đang dùng. Enum nào làm hỏng cả danh sách thì thêm cho nó một nhánh dành cho loại chưa biết.',
  steps: [
    { t: 'Server gửi một loại phòng lạ làm mất cả danh sách', s: 'Loại phòng lạ', g: 'v', src: ['sb-enum', 'chay'], d: [`
Khách sạn mở thêm phòng gia đình, và server gửi về «"family"». App trên máy khách là bản ra từ tháng trước, chưa biết loại này:`, swift({ title: 'Một phòng lạ, mất cả ba phòng', run: 'Hiện 0 phòng' })`
import Foundation

enum Kind: String, Decodable { case single, double, suite }
struct Room: Decodable { let number: String, kind: Kind }

let json = """
[{"number": "101", "kind": "single"},
 {"number": "201", "kind": "double"},
 {"number": "401", "kind": "family"}]
"""
do {
    let rooms = try JSONDecoder()
        .decode([Room].self, from: Data(json.utf8))
    print("Hiện \(rooms.count) phòng")
} catch {
    print("Hiện 0 phòng")
}`, `
Gặp giá trị không có trong enum, «decode» ném lỗi cho **cả mảng**, nên hai phòng app vẽ được cũng mất theo. App đã nằm trên máy khách nên bạn không sửa kịp.

Chương 2 khen «switch» đủ mọi nhánh, vì thêm loại mới là compiler nhắc. Điều đó đúng với những loại do **chính app** đặt ra. Dữ liệu từ server thì đổi lúc nào app không hay, nên app phải có sẵn cách xử lý cho loại chưa biết.

Vậy là có một quyết định cần gom lại: nhận dữ liệu này thì tạo ra kiểu nào. Nếu mỗi màn hình tự quyết, bạn sẽ có bốn cách xử lý khác nhau cho cùng một phòng lạ.`],
      v: mix_('Khách thấy bao nhiêu phòng?', [['Server gửi', ['101 đơn', '201 đôi', '401 gia đình'], [0, 1, 2]], ['App đọc loại phòng bằng', ['enum đủ nhánh', 'enum có nhánh khác'], 0]], (k, safe) => {
        const odd = k.includes(2), n = !safe && odd ? 0 : k.length;
        return { defs: [['Server gửi', `${k.length} phòng`, C.amber], ['App hiện', `${n} phòng`, n === k.length ? C.sage : C.red, 1]], n: !k.length ? 'Chọn ít nhất một phòng để server gửi.' : !odd ? 'Chỉ có loại app đã biết nên hai cách như nhau. Bạn bật “401 gia đình” để thấy khác biệt.' : safe ? 'Phòng lạ rơi vào nhánh «other» và được hiện bằng một dòng chung. Hai phòng kia không bị ảnh hưởng.' : 'Một giá trị lạ làm hỏng cả lần đọc, nên khách thấy màn hình trống.' };
      }) },
    { t: 'Một hàm chọn kiểu, có phương án cho loại lạ', s: 'Một hàm chọn kiểu', g: 'm', src: ['rg-factory', 'rg-factory-so', 'sm-switch', 'chay'], new: { factory: 'Hàm hoặc kiểu chỉ lo việc chọn và tạo đúng object, để nơi dùng không phải biết từng kiểu cụ thể.' }, d: [`
Bạn gom quyết định đó vào một hàm. Hàm nhận dữ liệu thô từ server và trả về một object đã biết cách tự hiện mình:`, swift({ title: 'makeRow là nơi duy nhất nhìn vào kind', run: '101 Phòng đơn 500.000đ\n301 ★ Suite có phòng khách 2.000.000đ\n401 Phòng 1.200.000đ' })`
struct ServerRoom {
    let number: String, kind: String, price: Int
}

protocol RoomRow { var text: String { get } }
struct PlainRow: RoomRow {
    let room: ServerRoom, name: String
    var text: String {
        "\(room.number) \(name) \(vnd(room.price))"
    }
}
struct SuiteRow: RoomRow {  // suite có lời giới thiệu riêng
    let room: ServerRoom
    var text: String {
        "\(room.number) ★ Suite có phòng khách \(vnd(room.price))"
    }
}

func makeRow(for room: ServerRoom) -> any RoomRow {
    switch room.kind {
    case "single": PlainRow(room: room, name: "Phòng đơn")
    case "double": PlainRow(room: room, name: "Phòng đôi")
    case "suite": SuiteRow(room: room)
    default:  // loại app chưa biết
        PlainRow(room: room, name: "Phòng")
    }
}

let rooms = [
    ServerRoom(number: "101", kind: "single", price: 500_000),
    ServerRoom(number: "301", kind: "suite", price: 2_000_000),
    ServerRoom(number: "401", kind: "family", price: 1_200_000)
]
for room in rooms { print(makeRow(for: room).text) }`, `
«makeRow» là một **factory**. Mọi màn hình chỉ biết «RoomRow», còn chữ «"single"» với «"suite"» nằm gọn trong một hàm. Phòng gia đình vẫn hiện ra với số phòng và giá, đủ để khách đặt, dù chưa có dòng giới thiệu riêng.

Nhiều tài liệu gọi hàm kiểu này là simple factory, và nó không nằm trong 23 pattern của cuốn sách gốc. Hai pattern mang tên factory trong sách là Factory Method và Abstract Factory, nằm ở hai bước sau.

! Nhánh «default» ở đây là có chủ ý, vì dữ liệu tới từ ngoài app. Với enum do chính app đặt ra thì ngược lại, «default» làm compiler thôi nhắc khi bạn thêm loại mới.

~ Tổng đài khách sạn nhận mọi cuộc gọi rồi nối tới đúng bộ phận. Câu nào lạ quá thì nối về lễ tân, chứ không dập máy. Khách không cần biết bộ phận nào ở số nào.`],
      v: ripple('Thêm một loại phòng thì sửa ở đâu?', ['Thêm phòng gia đình', 'Đổi dòng giới thiệu suite', 'Thêm màn hình bản đồ'], {
        'switch ở từng màn': ['Danh_sách Chi_tiết Giỏ_hàng Bản_đồ', ['0 1 2', '0 1 2', '+3'], ['Ba màn hình đều tự nhìn vào «kind», nên cả ba phải thêm một nhánh.', 'Chữ giới thiệu suite nằm ở ba tệp, sửa sót một nơi là khách thấy hai câu khác nhau.', 'Màn hình mới lại chép thêm một «switch» nữa. Lần sau sẽ phải sửa bốn nơi.']],
        'Một factory': ['makeRow FamilyRow SuiteRow Danh_sách Chi_tiết Bản_đồ', ['0 +1', '2', '+5'], ['Viết thêm «FamilyRow» và một dòng trong «makeRow». Các màn hình đứng yên.', 'Chỉ «SuiteRow» đổi, mọi màn hình cùng thấy câu mới.', 'Màn hình mới gọi «makeRow» như những màn cũ, không cần biết có mấy loại phòng.']] }) },
    { t: 'Factory Method: framework gọi, bạn trả về object', s: 'Factory Method', g: 'c', src: ['rg-factory', 'ap-boc-uikit', 'ap-buttonstyle', 'chay'], new: { 'factory method': 'Hàm tạo object được khai báo ở kiểu chung, còn mỗi kiểu cụ thể tự quyết định tạo ra gì.' }, d: [`
Hàm ở bước trước do chính bạn gọi. Cũng có khi ngược lại. Một quy trình đã viết sẵn, tới đúng lúc thì **nó gọi bạn** để lấy object. Hàm đó gọi là **factory method**:`, swift({ title: 'Quy trình chung, phần riêng do từng màn trả về', run: '── mở màn hình ──\n101, 201, 301\n── ghi lượt xem ──\n── mở màn hình ──\nTổng 1.600.000đ\n── ghi lượt xem ──' })`
protocol Block { func draw() }
struct RoomTable: Block {
    func draw() { print("101, 201, 301") }
}
struct TotalLine: Block {
    func draw() { print("Tổng \(vnd(1_600_000))") }
}

protocol Screen {
    func makeBody() -> any Block  // factory method
}
extension Screen {
    func show() {  // quy trình chung
        print("── mở màn hình ──")
        makeBody().draw()
        print("── ghi lượt xem ──")
    }
}
struct RoomList: Screen {
    func makeBody() -> any Block { RoomTable() }
}
struct Bill: Screen {
    func makeBody() -> any Block { TotalLine() }
}
RoomList().show()
Bill().show()`, `
«show()» không biết mình đang hiện màn hình nào. Nó chỉ biết tới bước giữa thì gọi «makeBody()», nhận về một «Block» rồi bảo nó tự vẽ. Tạo «RoomTable» hay «TotalLine» là do từng màn hình quyết định, nên thêm màn hình mới không phải mở «show()» ra sửa.

@ Bạn viết pattern này mỗi khi đưa view UIKit vào SwiftUI. SwiftUI gọi «makeUIView(context:)» lúc cần tạo view, còn bạn chỉ trả về object. «ButtonStyle» cũng vậy, nó khai báo «makeBody(configuration:)» và để bạn quyết định nút trông ra sao.

Trong cuốn sách năm 1994, kiểu chung là một class cha và kiểu con ghi đè hàm tạo. Swift dùng protocol thay cho class cha, nên không cần kế thừa.`],
      v: seq('Ai gọi ai khi hiện bản đồ?', 'app=SwiftUI tep=Code_của_bạn view=MKMapView', [
        ['0>1 ask makeUIView', 'Tới lúc cần vẽ bản đồ, SwiftUI gọi hàm tạo do bạn viết. Bạn không chọn lúc nào nó chạy.'],
        ['1>2 data tạo mới', 'Hàm của bạn tạo «MKMapView» và chỉnh nó theo ý mình.'],
        ['1>0 ans MKMapView', 'Bạn trả object về. SwiftUI đặt nó vào giao diện mà không cần biết bên trong là gì.'],
        ['0>1 ask updateUIView', 'Dữ liệu đổi thì SwiftUI gọi «updateUIView» trên object cũ, không tạo lại từ đầu.']]) },
    { t: 'Abstract Factory: chọn cả bộ trong một lần', s: 'Abstract Factory', g: 'c', src: ['rg-abstract', 'chay'], new: { 'abstract factory': 'Kiểu tạo ra cả một bộ object đi cùng nhau, để object của bộ này không lẫn sang bộ khác.' }, d: [`
Bản demo ở hội chợ đã lấy phòng mẫu, nhưng ai đó quên đổi phần trả tiền. Khách bấm thử, và thẻ bị trừ thật. Từng object đều đúng, chỉ là chúng **không thuộc cùng một bộ**. **Abstract Factory** cho bạn chọn cả bộ trong một lần:`, swift({ title: 'Hai bộ, chọn một lần là đủ cả bộ', run: '["101", "201"] TRỪ THẬT 500.000đ\n["Phòng mẫu"] giả vờ trừ 500.000đ' })`
protocol RoomStore { func rooms() -> [String] }
protocol Paying { func pay(_ amount: Int) -> String }

protocol HotelKit {  // abstract factory
    func makeStore() -> any RoomStore
    func makePayment() -> any Paying
}

struct LiveStore: RoomStore {
    func rooms() -> [String] { ["101", "201"] }
}
struct LivePayment: Paying {
    func pay(_ amount: Int) -> String {
        "TRỪ THẬT \(vnd(amount))"
    }
}
struct LiveKit: HotelKit {
    func makeStore() -> any RoomStore { LiveStore() }
    func makePayment() -> any Paying { LivePayment() }
}

struct DemoStore: RoomStore {
    func rooms() -> [String] { ["Phòng mẫu"] }
}
struct DemoPayment: Paying {
    func pay(_ amount: Int) -> String {
        "giả vờ trừ \(vnd(amount))"
    }
}
struct DemoKit: HotelKit {
    func makeStore() -> any RoomStore { DemoStore() }
    func makePayment() -> any Paying { DemoPayment() }
}

func openApp(with kit: any HotelKit) {
    print(kit.makeStore().rooms(),
          kit.makePayment().pay(500_000))
}
openApp(with: LiveKit())
openApp(with: DemoKit())`, `
Nơi mở app chọn đúng một lần, «LiveKit» hay «DemoKit». Từ đó về sau, nơi nào hỏi «kit» cũng nhận phòng và phần trả tiền của cùng một bộ. Compiler vẫn cho người ta viết một bộ thứ ba ghép lẫn hai bên, và bài tập 3 dạy cách chặn nốt.

Bạn đã gặp ý này ở chương 6. «AppParts» với «live()» và «demo()» cũng là chọn cả bộ, chỉ khác là nó giữ sẵn object thay vì tạo khi được hỏi. Trong Swift, một struct như vậy thường ngắn hơn hẳn một nhóm protocol, nên bạn thử cách đó trước.

~ Khách đặt tiệc cưới ở khách sạn thì hoa, bàn ghế và thực đơn đi theo một bộ. Đặt lẻ từng phần ở ba nơi, rất dễ có hoa cưới nằm trên bàn hội nghị.`],
      v: mix_('Bản demo có trừ tiền thật không?', [['Cách chọn', ['từng phần', 'cả bộ'], 0], ['Phòng', ['thật', 'mẫu'], 1], ['Trả tiền', ['thật', 'giả'], 0]], (kit, r, p) => {
        const pay = kit ? r : p, bad = r === 1 && pay === 0, odd = r === 0 && pay === 1;
        return { defs: [['Phòng', r ? 'phòng mẫu' : 'phòng thật', r ? C.lav : C.sage], ['Trả tiền', pay ? 'giả vờ trừ' : 'trừ thật', bad || odd ? C.red : pay ? C.lav : C.sage, 1]],
          n: kit ? `Đang dùng bộ ${r ? '«DemoKit»' : '«LiveKit»'}. Phần trả tiền đi theo bộ, nên bạn bấm “${p ? 'giả' : 'thật'}” cũng không làm nó lệch đi.` : bad ? 'Phòng mẫu mà **trừ tiền thật**. Không dòng code nào sai, chỉ là hai phần không hợp nhau.' : odd ? 'Khách đặt phòng thật mà không bị trừ tiền. Cuối tháng kế toán mới phát hiện.' : 'Lần này hai phần hợp nhau, nhờ bạn nhớ đổi cả hai.' };
      }) },
    { t: 'static func và init phụ của Swift', s: 'static func, init phụ', g: 'm', src: ['sb-init', 'norvig', 'chay'], d: [`
Phần lớn thời gian bạn không cần tới một kiểu factory riêng. Swift cho đặt hàm tạo ngay trên chính kiểu đó, và cái tên của hàm nói luôn ý định:`, swift({ title: 'Ba cách tạo một lần ở', run: '2\n3\ntrue\n2' })`
struct Stay {
    let checkIn: String, nights: Int, breakfast: Bool
}
extension Stay {
    static func weekend(from friday: String) -> Stay {
        Stay(checkIn: friday, nights: 2, breakfast: true)
    }
    init?(code: String) {  // "0105-3"
        let parts = code.split(separator: "-")
        guard parts.count == 2,
              let nights = Int(parts[1]), nights > 0
        else { return nil }
        self.init(checkIn: String(parts[0]),
                  nights: nights, breakfast: false)
    }
}
print(Stay.weekend(from: "0105").nights)
print(Stay(code: "0105-3")?.nights ?? 0)
print(Stay(code: "0105-x") == nil)
let codes = ["0105-3", "nhầm", "0205-1"]
print(codes.compactMap(Stay.init(code:)).count)`, `
Bảng này giúp bạn chọn giữa ba cách:

${grid('Cách viết|Dùng khi|Ví dụ', [
  ['«init»', 'Nơi gọi có sẵn mọi giá trị', '«Stay(checkIn:nights:breakfast:)»'],
  ['«static func» có tên', 'Có bộ giá trị hay dùng, cần một cái tên để đọc là hiểu', '«Stay.weekend(from:)»'],
  ['«init?»', 'Dữ liệu vào có thể sai', '«Stay(code:)», «Int("12")», «URL(string:)»']], 'Ba cách tạo object ngay trên kiểu, khi nào dùng')}

Dòng cuối của đoạn code đưa thẳng «Stay.init(code:)» vào «compactMap». Trong Swift, «init» cũng là một hàm và truyền đi được như mọi hàm khác. Theo Peter Norvig, ngôn ngữ nào truyền được kiểu như một giá trị thì Factory Method và Abstract Factory đơn giản hẳn đi, có khi không cần viết nữa.`],
      v: mix_('Mã đặt phòng tạo ra gì?', [['Khách gõ mã', ['0105-3', '0105-0', '0105-x', 'nhầm']]], k => {
        const code_ = ['0105-3', '0105-0', '0105-x', 'nhầm'][k], ok = k === 0;
        return { defs: [['Khách gõ', code_, C.amber], ['Stay(code:)', ok ? '3 đêm' : 'nil', ok ? C.sage : C.peach, 1], ['Màn hình', ok ? 'sang bước sau' : 'nhắc gõ lại', ok ? C.sage : C.peach]],
          n: ['Mã đủ hai phần và số đêm lớn hơn 0, nên tạo được.', 'Số đêm bằng 0 thì không phải một lần ở. «init?» trả «nil» ngay ở cửa vào.', 'Phần sau dấu gạch không phải số, nên «Int("x")» là «nil».', 'Không có dấu gạch nào, nên chỉ tách ra được một phần.'][k] + (ok ? '' : ' Compiler bắt nơi gọi phải xử lý trường hợp này.') };
      }) },
    { t: 'Cần factory hay chỉ cần init', s: 'Factory hay init', g: 't', src: ['rg-factory', 'rg-abstract', 'sm-spec', 'yagni'], d: [`
Factory rất dễ bị thêm vào cho đủ bộ. Bạn sẽ gặp những «BookingFactory» chỉ có đúng một hàm, và hàm đó chỉ gọi «Booking(…)». Nó không quyết định gì cả, nên người đọc phải mở thêm một tệp để biết là chẳng có gì.

Một factory đáng công khi nó trả lời được câu **“tạo kiểu nào?”** thay cho nơi gọi. Bạn thử vài tình huống bằng cây câu hỏi trong hình:

- Danh sách trộn nhiều loại ô, mỗi loại vẽ một kiểu.
- Đơn đặt phòng tạo từ bốn ô khách vừa điền.
- Bộ object cho bản chạy thử nội bộ.

# Nơi gọi đã biết chắc cần kiểu nào thì viết thẳng «init». Khi có kiểu thứ hai xuất hiện, bạn đổi lời gọi thành một hàm chọn kiểu cũng chỉ mất vài phút.`],
      v: ['decide', { title: 'Tạo object này bằng cách nào?', nodes: {
        start: { q: 'Nơi gọi có biết chắc mình cần kiểu nào không?', y: 'ten', n: 'aigoi' },
        ten: { q: 'Có vài cách tạo cần tên riêng, hoặc dữ liệu vào có thể sai không?', y: 'phu', n: 'init' },
        init: { r: 'Dùng thẳng init', d: 'Thêm một lớp ở giữa chỉ làm người đọc phải mở thêm một tệp.' },
        phu: { r: 'static func có tên, hoặc init?', d: 'Đặt ngay trên kiểu đó, như «Stay.weekend(from:)» và «Stay(code:)».' },
        aigoi: { q: 'Có phải một quy trình viết sẵn, tới lúc cần thì gọi bạn để lấy object không?', y: 'fm', n: 'bo' },
        fm: { r: 'Factory Method', d: 'Quy trình khai báo hàm tạo, từng kiểu trả về object của mình, như «makeUIView».' },
        bo: { q: 'Có phải tạo nhiều object phải hợp nhau không?', y: 'af', n: 'ham' },
        af: { r: 'Abstract Factory', d: 'Trong Swift, thử một struct giữ sẵn cả bộ trước khi viết nhóm protocol.' },
        ham: { r: 'Một hàm chọn kiểu', d: 'Như «makeRow». Nhớ có phương án cho loại chưa biết nếu dữ liệu tới từ server.' } } }] }
  ],
  quiz: [
    { q: 'Mỗi quý server thêm một loại phòng, còn khách ít khi cập nhật app. Màn danh sách nên làm gì với loại chưa biết?', a: ['Hiện một dòng chung, có số phòng và giá', 'Bỏ qua phòng đó, chờ khách cập nhật app', 'Ném lỗi cho cả danh sách để đội app biết'], c: 0, g: 0, at: 2, w: 'Bỏ qua thì khách sạn mất đơn mà không ai hay. Ném lỗi thì mất luôn những phòng app vẫn vẽ được. Một dòng chung giúp khách vẫn đặt được phòng.' },
    { q: 'Dự án có hàm «makeUIView(context:)», nhưng tìm khắp nơi không thấy dòng nào gọi nó. Vì sao?', a: ['Hàm này thừa, xoá đi app vẫn chạy', 'Compiler chạy nó lúc build', 'SwiftUI gọi nó khi cần tạo view'], c: 2, g: 1, at: 3, w: 'Đây là factory method. Protocol khai báo hàm tạo, SwiftUI giữ quy trình và gọi tới đúng lúc, còn bạn chỉ trả về object.' },
    { q: 'Bản demo hiện phòng mẫu nhưng lại gửi email thật cho khách. Cách nào chặn được loại lỗi này về lâu dài?', a: ['Thêm «if isDemo» vào lớp gửi email', 'Chọn cả bộ object trong một lần', 'Viết danh sách những phần phải đổi'], c: 1, g: 2, at: 4, w: '«if isDemo» rải ra khắp app thì sớm muộn cũng sót một nơi. Chọn cả bộ ở một nơi thì phòng và email luôn đổi cùng nhau, bạn không phải nhớ từng phần.' },
    { q: 'Đồng nghiệp viết «BookingFactory» có đúng một hàm, và hàm đó chỉ gọi «Booking(guest:room:)». Bạn góp ý thế nào?', g: 2, at: 6, own: 'Factory này chưa quyết định điều gì, vì nơi gọi đã biết chắc cần kiểu «Booking». Tôi đề nghị gọi thẳng «init», bỏ được một tệp phải đọc. Khi nào có hai loại đơn trở lên và phải chọn theo dữ liệu, ta đổi lời gọi thành một hàm chọn kiểu cũng chỉ mất vài phút.' },
    { q: 'App có enum «RoomKind» do chính app đặt ra. Bốn nơi «switch» theo nó đều có «default». Bạn thêm một loại mới thì sao?', old: 'code-kho-sua', at: 4, a: ['Build đỏ ở cả bốn nơi', 'Build xanh rồi chạy vào «default»', 'App dừng khi gặp loại mới'], c: 1, w: '«default» nhận luôn loại mới nên compiler không nhắc nơi nào cả. Với enum của chính app, bạn viết đủ nhánh để build đỏ chỉ ra bốn nơi cần sửa.' }
  ]
},
{
  id: 'builder', name: 'Builder: tạo object có nhiều phần', sum: 'Rút gọn init dài, dựng dần từng phần, kiểm một lần trước khi tạo, và dữ liệu mẫu cho test.',
  goals: ['Rút gọn được một init dài bằng giá trị mặc định và cách gom tham số', 'Viết được builder kiểm đủ điều kiện một lần trước khi tạo object', 'Viết được hàm tạo dữ liệu mẫu để bài test chỉ nói điều nó cần'],
  mine: 'Tìm trong app «init» có nhiều tham số nhất. Đếm xem trong các nơi gọi, bao nhiêu tham số luôn nhận cùng một giá trị. Những tham số đó xứng đáng có giá trị mặc định, và sau khi thêm bạn sẽ xoá được khá nhiều dòng.',
  steps: [
    { t: 'Init mười hai tham số thì sai mà không ai thấy', s: 'Init quá dài', g: 'v', src: ['rg-builder', 'sm-params', 'chay'], d: [`
Khách hỏi đúng ba điều: phòng ở Đà Nẵng, ở 2 đêm, có hồ bơi. Để hỏi được server, bạn phải điền mười hai ô:`, swift({ title: 'Ba câu hỏi, mười hai ô phải điền', run: 'Tìm thấy 0 phòng\nCó hồ bơi: false, cho thú cưng: true' })`
struct RoomSearch {
    let city: String, checkIn: Int, checkOut: Int
    let adults: Int, kids: Int, minPrice: Int, maxPrice: Int
    let breakfast: Bool, pool: Bool, pets: Bool
    let sort: String, page: Int
}
let search = RoomSearch(city: "Đà Nẵng", checkIn: 1, checkOut: 3,
                        adults: 2, kids: 0, minPrice: 0, maxPrice: 0,
                        breakfast: false, pool: false, pets: true,
                        sort: "price", page: 1)

let found = [800_000, 950_000].filter { $0 <= search.maxPrice }
print("Tìm thấy \(found.count) phòng")
print("Có hồ bơi: \(search.pool), cho thú cưng: \(search.pets)")`, `
Đoạn này có hai lỗi. Người viết bật nhầm «pets» thay cho «pool», và để «maxPrice: 0» vì tưởng số 0 nghĩa là không giới hạn. Build vẫn xanh, vì ô nào cũng nhận đúng kiểu dữ liệu.

Init dài gây hai việc phiền cùng lúc. Nơi gọi phải điền cả những ô khách không nhắc tới, và ba điều quan trọng chìm giữa chín ô kia. Người đọc lại cũng không biết ô nào là cố ý, ô nào chỉ điền cho đủ.`],
      v: ['sorter', { title: 'Bạn có thấy ngay chỗ sai không?', ask: 'Dòng gọi này điền đúng ý khách chưa?', yes: 'Đúng', no: 'Sai', items: [
        { txt: 'Khách muốn hồ bơi. Code gọi «breakfast: false, pool: false, pets: true».', yes: 0, why: 'Bật nhầm ô cuối. Ba «Bool» đứng cạnh nhau thì đổi chỗ vẫn build xanh.' },
        { txt: 'Khách tới ngày 5 và ở 2 đêm. Code gọi «checkIn: 5, checkOut: 2».', yes: 0, why: '«checkOut» là ngày trả phòng, phải là 7. Hai ô cùng kiểu «Int» nên compiler không phân biệt được.' },
        { txt: 'Khách đi 2 người lớn, 1 trẻ em. Code gọi «adults: 2, kids: 1».', yes: 1, why: 'Đúng rồi. Nhưng bạn vẫn phải đọc kỹ mới dám chắc, vì mười ô khác cũng nằm trên dòng đó.' },
        { txt: 'Khách không giới hạn giá. Code gọi «minPrice: 0, maxPrice: 0».', yes: 0, why: 'Server hiểu là giá cao nhất bằng 0, nên không phòng nào khớp.' }] }] },
    { t: 'Giá trị mặc định đã lo được phần lớn', s: 'Giá trị mặc định', g: 'm', src: ['sb-init', 'rg-builder', 'chay'], d: [`
Trong sách, pattern Builder dùng một chuỗi bước để dựng ra nhiều dạng khác nhau của một object. Về sau nhiều người viết nó chủ yếu để thoát khỏi init dài, vì ngôn ngữ của họ không cho tham số có giá trị mặc định. Swift thì cho, và struct còn tự sinh ra «init» bỏ qua được những ô đã có sẵn giá trị:`, swift({ title: 'Chỉ viết những gì khách nhắc tới', run: '2 người lớn, trang 1\ntrue true' })`
struct RoomSearch {
    let city: String
    let checkIn: Int, checkOut: Int
    var adults = 2, kids = 0
    var price = 0...10_000_000
    var extras: Set<Extra> = []
    var page = 1
    enum Extra { case breakfast, pool, pets }
}
let quick = RoomSearch(city: "Đà Nẵng", checkIn: 1, checkOut: 3)
let family = RoomSearch(city: "Đà Nẵng", checkIn: 1, checkOut: 3,
                        kids: 1, extras: [.pool])
print("\(quick.adults) người lớn, trang \(quick.page)")
print(family.extras.contains(.pool),
      family.price.contains(950_000))`, `
Ba thay đổi nhỏ làm nên khác biệt:

- Ô nào thường giống nhau thì có **giá trị mặc định**, nên nơi gọi chỉ viết phần khác. Ô đó phải là «var», vì viết «let adults = 2» thì Swift coi con số đã chốt và bỏ nó khỏi «init».
- Hai ô giá gom thành **một khoảng** «0...10_000_000». Viết ngược nhỏ với lớn thì app dừng ngay tại dòng đó, nên con số do khách tự nhập thì bạn so trước rồi mới tạo khoảng.
- Ba «Bool» gom thành **một tập hợp**. Khách xin hồ bơi thì viết «[.pool]», không phải nhắc tới hai tiện ích kia.

! Ô bắt buộc thì đừng cho mặc định chỉ để gọi cho nhanh. «checkIn» mà mặc định là hôm nay thì có ngày khách đặt nhầm phòng tối nay.`],
      v: mix_('Phải viết bao nhiêu ô?', [['Cách viết', ['init 12 ô', 'có mặc định'], 1], ['Khách nhắc thêm', ['1 trẻ em', 'hồ bơi', 'bữa sáng', 'dưới 1 triệu'], [1]]], (d, k) => {
        const has = i => k.includes(i), ex_ = [has(2) && '.breakfast', has(1) && '.pool'].filter(Boolean), more = [has(0) && 'kids: 1', has(3) && 'price: 0...1_000_000', ex_.length && `extras: [${ex_.join(', ')}]`].filter(Boolean);
        const n = d ? 3 + more.length : 12;
        return { defs: [['Khách nói', `${3 + k.length} điều`, C.amber], ['Bạn viết', `${n} ô`, n > 6 ? C.red : C.sage, 1]], n: d ? 'Nơi gọi chỉ nhắc lại đúng điều khách nói. Đọc lại sau ba tháng vẫn hiểu.' : 'Khách nhắc bao nhiêu điều thì bạn vẫn điền đủ mười hai ô.',
          o: d ? `RoomSearch(city: "Đà Nẵng", checkIn: 1, checkOut: 3${more.length ? ',\n           ' + more.join(', ') : ''})` : `RoomSearch(city: "Đà Nẵng", checkIn: 1, checkOut: 3, adults: 2,\n           kids: ${has(0) ? 1 : 0}, minPrice: 0, maxPrice: ${has(3) ? '1_000_000' : '10_000_000'},\n           breakfast: ${has(2)}, pool: ${has(1)}, pets: false, …)` };
      }, { lines: 3 }) },
    { t: 'Dựng dần khi chưa biết đủ mọi phần', s: 'Dựng dần', g: 'm', src: ['ap-url', 'rg-builder', 'chay'], new: { builder: 'Object giữ những phần đang chọn dở, và chỉ tạo ra object thật khi bạn yêu cầu.' }, d: [`
Khách bật tắt từng bộ lọc, mỗi lúc một ít. Bạn không bao giờ có đủ mọi giá trị trong cùng một lúc để gọi «init». Lúc này bạn cần một object giữ phần đang chọn dở, và đó là **builder**. Foundation có sẵn một cái rất quen:`, swift({ title: 'URLComponents là một builder', run: 'https://api.example.com/rooms?city=%C4%90%C3%A0%20N%E1%BA%B5ng&pool=1' })`
import Foundation

var link = URLComponents(string: "https://api.example.com/rooms")!
link.queryItems = [URLQueryItem(name: "city", value: "Đà Nẵng")]

let wantsPool = true  // khách vừa bật
if wantsPool {
    link.queryItems?.append(
        URLQueryItem(name: "pool", value: "1"))
}
print(link.url!.absoluteString)`, `
«link» là một «var» nên bạn thêm bớt thoải mái. Tới dòng «link.url» nó mới ráp các phần lại thành một «URL», và lo luôn việc mã hoá chữ có dấu. Cộng chuỗi bằng tay thì bạn phải tự nhớ dấu «?», dấu «&» và cả việc mã hoá.

Builder tự viết hay có dạng chuỗi lời gọi. Mỗi hàm sửa một **bản sao** rồi trả về, nên hai nhánh tách ra từ cùng một gốc không đụng nhau:`, swift({ title: 'Mỗi hàm trả về một bản sao đã sửa', run: 'city=hue\ncity=hue&sort=price' })`
import Foundation

struct RoomQuery {
    private var items: [URLQueryItem] = []
    func city(_ name: String) -> Self {
        adding("city", name)
    }
    func sorted(by key: String) -> Self {
        adding("sort", key)
    }

    func build() -> URL? {  // tới đây mới ráp lại
        var link = URLComponents(
            string: "https://api.example.com/rooms")
        link?.queryItems = items
        return link?.url
    }

    private func adding(_ name: String,
                        _ value: String) -> Self {
        let item = URLQueryItem(name: name, value: value)
        var copy = self
        copy.items.append(item)
        return copy
    }
}
let base = RoomQuery().city("hue")
let cheap = base.sorted(by: "price")
print(base.build()?.query() ?? "")
print(cheap.build()?.query() ?? "")`, `
~ Khách gọi món ở nhà hàng khách sạn cũng dựng dần như vậy. Người phục vụ ghi từng món vào phiếu, bớt món này thêm món kia. Bếp chưa nấu gì cả, tới khi khách nói “cứ vậy nhé” thì phiếu mới xuống bếp.`],
      v: mix_('Khách bật tắt bộ lọc', [['Thành phố', ['Huế', 'Đà Nẵng'], 1], ['Bộ lọc đang bật', ['hồ bơi', 'bữa sáng', 'dưới 1 triệu'], [0]]], (c, k) => {
        const q = [`city=${encodeURIComponent(['Huế', 'Đà Nẵng'][c])}`, ...k.map(i => ['pool=1', 'breakfast=1', 'max=1000000'][i])];
        return { defs: [['Phần đang giữ', `${q.length} phần`, C.lav, 1], ['link.url', 'một URL', C.sage]], n: k.length ? 'Mỗi lần bật tắt chỉ thêm hoặc bớt một phần. URL được ráp lại từ những phần đang có.' : 'Khách tắt hết bộ lọc, builder chỉ còn giữ tên thành phố.', o: `https://api.example.com/rooms\n?${q.join('\n&')}` };
      }, { lines: 5 }) },
    { t: 'Kiểm đủ điều kiện một lần ở build()', s: 'Kiểm ở build()', g: 'm', src: ['rg-builder', 'chay'], d: [`
Đơn đang điền dở thì được phép thiếu. Đơn đã gửi đi thì không. Hai trạng thái đó nên là **hai kiểu khác nhau**, và «build()» là cánh cửa duy nhất đi từ kiểu này sang kiểu kia:`, swift({ title: 'Bản nháp thì thiếu được, đơn thật thì không', run: 'Chưa đặt được: missing("ngày ở")\nLan ở phòng 201, 2 đêm' })`
struct Booking {
    let guest: String, room: String, nights: Int

    fileprivate init(guest: String, room: String, nights: Int) {
        self.guest = guest
        self.room = room
        self.nights = nights
    }
}

struct BookingDraft {
    var guest: String?, room: String?
    var checkIn: Int?, checkOut: Int?

    enum Problem: Error { case missing(String), badDates }

    func build() throws -> Booking {
        guard let guest
        else { throw Problem.missing("tên khách") }
        guard let room
        else { throw Problem.missing("phòng") }
        guard let checkIn, let checkOut
        else { throw Problem.missing("ngày ở") }
        guard checkOut > checkIn
        else { throw Problem.badDates }
        return Booking(guest: guest, room: room,
                       nights: checkOut - checkIn)
    }
}
var draft = BookingDraft(guest: "Lan", room: "201")
do {
    print(try draft.build())
} catch {
    print("Chưa đặt được:", error)
}
draft.checkIn = 1
draft.checkOut = 3
let done = try draft.build()
print("\(done.guest) ở phòng \(done.room), \(done.nights) đêm")`, `
«BookingDraft» toàn Optional, còn «Booking» không có Optional nào. Struct vốn tự sinh một «init» mà cả app gọi được, nên ở đây bạn tự viết «init» mang chữ «fileprivate» và để «BookingDraft» chung tệp. Từ đó các tệp khác chỉ còn một đường lấy «Booking» là gọi «build()».

Hàm gửi đơn nhận «Booking» thì khỏi phải kiểm lại. Mọi điều kiện nằm ở một nơi, và câu lỗi nói đúng phần còn thiếu.

@ Cách này hợp với những luồng nhiều màn hình, như đặt phòng ba bước hay đăng ký tài khoản. Bản nháp đi qua từng màn, còn đơn thật chỉ ra đời ở nút cuối cùng.`],
      v: mix_('Bấm nút Đặt phòng', [['Đã điền', ['tên khách', 'phòng', 'ngày ở'], [0, 1]], ['Ngày trả phòng', ['sau ngày nhận', 'trước ngày nhận'], 0]], (k, late) => {
        const miss = ['tên khách', 'phòng', 'ngày ở'].find((_, i) => !k.includes(i)), bad = !miss && late;
        return { defs: [['BookingDraft', `${k.length} trên 3 phần`, C.amber], ['build()', miss || bad ? 'ném lỗi' : 'tạo được', miss || bad ? C.red : C.sage, 1], ['Booking', miss || bad ? null : 'đơn thật', C.sage]],
          n: miss ? `Còn thiếu **${miss}**. Câu lỗi chỉ đúng phần đó, nên màn hình biết phải tô đỏ ô nào.` : bad ? 'Đủ mọi ô nhưng ngày trả lại đứng trước ngày nhận. Không ô nào sai một mình, phải nhìn cả hai mới thấy.' : 'Đủ điều kiện. Từ đây về sau không hàm nào phải kiểm lại nữa.',
          o: miss ? `missing("${miss}")` : bad ? 'badDates' : 'Booking(guest: "Lan", room: "201", nights: 2)' };
      }, { lines: 1 }) },
    { t: 'Hàm tạo dữ liệu mẫu cho test', s: 'Dữ liệu mẫu', g: 'm', src: ['mf-mother', 'chay'], new: { fixture: 'Dữ liệu mẫu hợp lệ dùng chung cho nhiều bài test, mỗi bài chỉ đổi phần nó quan tâm.' }, d: [`
Bài test cho luật “ở từ 7 đêm được bớt 10%” chỉ cần hai con số. Nhưng «Booking» có năm ô bắt buộc, nên bài test nào cũng phải điền cả tên khách lẫn số phòng, và người đọc không biết ô nào mới quan trọng. Bạn viết một hàm tạo sẵn đơn mẫu:`, swift({ title: 'Bài test chỉ nhắc tới số đêm và giá', run: '✔ Test "Ở từ 7 đêm được bớt 10%" passed.\n✔ Test run with 1 test in 0 suites passed.' })`
import Testing

struct Booking {
    let guest: String, room: String, nights: Int
    let nightly: Int, paid: Bool
    var total: Int {
        let full = nights * nightly
        return nights >= 7 ? full * 90 / 100 : full
    }
}
extension Booking {
    static func sample(guest: String = "Lan", room: String = "201",
                       nights: Int = 2, nightly: Int = 800_000,
                       paid: Bool = false) -> Booking {
        Booking(guest: guest, room: room, nights: nights,
                nightly: nightly, paid: paid)
    }
}

@Test("Ở từ 7 đêm được bớt 10%")
func longStay() {
    #expect(Booking.sample(nights: 7, nightly: 100).total == 630)
}`, `
Dữ liệu mẫu như vậy gọi là **fixture**. Nhìn «sample(nights: 7, nightly: 100)» là biết bài test nói về số đêm và giá. Ngày mai «Booking» thêm ô thứ sáu, bạn sửa đúng một nơi là «sample», không phải sửa bốn mươi bài test.

! Đừng để bài test dựa vào giá trị mặc định của «sample». Bài nào kiểm tên khách thì tự truyền tên vào. Nếu không, có người đổi “Lan” thành “Minh” là bài đó hỏng mà không ai hiểu vì sao. Martin Fowler cũng kể đây là một nhược điểm của cách này.`],
      v: ripple('Booking thay đổi thì sửa bao nhiêu tệp test?', ['Thêm ô email', 'Đổi giá phòng mẫu'], {
        'Mỗi test tự điền đủ': ['Booking Test_giá Test_huỷ Test_email Test_giỏ', ['0 1 2 3 4', '1 2 3 4'], ['Năm ô thành sáu ô, nên nơi nào gọi «init» cũng build đỏ.', 'Giá phòng nằm rải ở bốn tệp test, dù chỉ một tệp quan tâm tới giá.']],
        'Có hàm sample': ['Booking sample Test_giá Test_huỷ Test_email Test_giỏ', ['0 1', '1'], ['Thêm một tham số có mặc định vào «sample». Các bài test không hay biết gì.', 'Sửa một con số. Bài nào kiểm giá đã tự truyền giá của nó nên không hỏng.']] }) },
    { t: 'ViewBuilder của SwiftUI cũng là một builder', s: 'Result builder', g: 'c', src: ['sb-builder', 'ap-tn3211', 'chay'], new: { 'result builder': 'Tính năng của Swift gom những dòng viết liền nhau trong một closure thành một giá trị.' }, d: [`
Trong «body» bạn viết mấy dòng liền nhau, không dấu phẩy, không «return», mà vẫn ra một giao diện. Phía sau là một **result builder**. Bạn tự viết được một cái nhỏ để dựng hoá đơn:`, swift({ title: 'Một result builder cho hoá đơn', run: 'Phòng 201\n2 đêm\nĂn sáng' })`
@resultBuilder
struct BillBuilder {
    static func buildExpression(_ line: String) -> [String] {
        [line]
    }
    static func buildOptional(_ lines: [String]?) -> [String] {
        lines ?? []
    }
    static func buildBlock(_ parts: [String]...) -> [String] {
        parts.flatMap { $0 }
    }
}
func bill(@BillBuilder _ content: () -> [String]) -> String {
    content().joined(separator: "\n")
}

let breakfast = true
print(bill {
    "Phòng 201"
    "2 đêm"
    if breakfast { "Ăn sáng" }
})`, `
Compiler đổi mỗi dòng thành một lời gọi «buildExpression», đổi «if» không có «else» thành «buildOptional», rồi đưa tất cả vào «buildBlock». Muốn viết cả «else» thì builder phải có thêm «buildEither».

«@ViewBuilder» có sẵn những hàm tương ứng cho View, và từ Xcode 27 bạn còn gặp nó dưới tên «@ContentBuilder». Nhờ thế mà trong «body» bạn viết được «if», còn viết «print(…)» trơ trọi thì compiler báo lỗi vì nó không phải là View.

<p>Khoá Swift có một bước riêng về cú pháp này ở ${over('swift', 'toan-tu-4', 'chương 27')}. Trong app, bạn dùng result builder có sẵn là chính, còn tự viết thì hiếm.</p>

# Object tạo một lần từ dữ liệu có sẵn thì «init» với giá trị mặc định là đủ. Builder chỉ đáng thêm khi các phần tới **vào những lúc khác nhau**, hoặc khi phải kiểm nhiều điều kiện cùng nhau trước lúc tạo.`],
      v: mix_('Compiler đổi closure thành gì?', [['Trong closure có', ['Phòng 201', '2 đêm', 'if ăn sáng'], [0, 1, 2]], ['breakfast', ['true', 'false'], 0]], (k, off) => {
        const L = [k.includes(0) && 'buildExpression("Phòng 201")', k.includes(1) && 'buildExpression("2 đêm")', k.includes(2) && (off ? 'buildOptional(nil)' : 'buildOptional(["Ăn sáng"])')].filter(Boolean), lines_ = k.filter(i => i < 2 || !off).length;
        return { defs: [['Bạn viết', `${k.length} dòng`, C.amber], ['buildBlock nhận', `${L.length} phần`, C.lav, 1], ['Hoá đơn', `${lines_} dòng`, C.sage]], n: !k.length ? 'Closure trống thì «buildBlock» nhận 0 phần, và hoá đơn trống.' : k.includes(2) && off ? '«breakfast» là «false» nên «buildOptional» nhận «nil» và trả về mảng rỗng. Hoá đơn bớt một dòng.' : 'Mỗi dòng thành một lời gọi, rồi tất cả được gom vào «buildBlock».', o: `buildBlock(\n${L.map(x => '  ' + x).join(',\n')}${L.length ? '\n' : ''})` };
      }, { lines: 5 }) }
  ],
  quiz: [
    { q: 'Một «init» có ba ô «Bool» đứng cạnh nhau, và nơi gọi hay bật nhầm. Sửa thế nào gọn nhất?', a: ['Viết một builder riêng cho từng ô', 'Đổi thứ tự ba ô cho dễ nhớ hơn', 'Gom ba ô thành một «Set» của enum'], c: 2, g: 0, at: 2, w: 'Với «Set», nơi gọi chỉ viết tên tiện ích khách xin, như «[.pool]». Không còn ba ô giống hệt nhau để mà nhầm.' },
    { q: 'Màn thanh toán dừng vì gặp một đơn không có ngày trả phòng. Hàm gửi đơn đang nhận «BookingDraft». Sửa ở đâu là chắc nhất?', a: ['Cho hàm gửi đơn chỉ nhận «Booking»', 'Thêm «if» kiểm ngày ở từng màn hình', 'Gán sẵn ngày trả phòng là ngày mai'], c: 0, g: 1, at: 4, w: 'Muốn có «Booking» thì phải qua «build()», nơi đã kiểm đủ. Compiler sẽ chặn mọi chỗ định gửi bản nháp. Gán sẵn ngày mai thì hết dừng, nhưng khách bị đặt sai ngày.' },
    { q: '«Booking» thêm một ô bắt buộc, và bốn mươi bài test build đỏ. Làm gì để lần sau không lặp lại?', a: ['Cho ô mới thành Optional', 'Tạo đơn mẫu qua một hàm chung', 'Xoá bớt những bài test ít dùng'], c: 1, g: 2, at: 5, w: 'Hàm «sample» có giá trị mặc định, nên thêm ô mới chỉ phải sửa một nơi. Đổi ô thành Optional thì test xanh lại, nhưng app thật mất đi lời bảo đảm rằng ô đó luôn có.' },
    { q: 'Người phỏng vấn hỏi: “Swift có cần pattern Builder không?” Bạn trả lời thế nào?', g: 0, at: 3, own: 'Phần lớn trường hợp thì không, vì tham số có giá trị mặc định và struct tự sinh «init», nên lý do «init» quá dài gần như hết. Builder vẫn có ích khi các phần tới dần theo thao tác của khách, như «URLComponents» gom từng bộ lọc, hoặc khi cần một bước «build()» kiểm mọi điều kiện rồi mới tạo object thật.' },
    { q: 'Nơi gọi viết «Fee(percent: 0, fixed: 5_000)», người đọc phải đoán đó là phí ví điện tử. Cách nào giúp đọc là hiểu?', old: 'factory', at: 5, a: ['Ghi chú thích ở từng nơi gọi', 'Thêm «static let wallet» vào «Fee»', 'Viết một Abstract Factory cho phí'], c: 1, w: 'Một cái tên ngay trên kiểu là đủ, vì ở đây chỉ có một giá trị hay dùng. Chú thích thì mỗi nơi gọi một kiểu, và không ai nhớ sửa khi con số đổi.' }
  ]
}
);

stage('singleton-2', [val('shared', C.lav), val('guest', C.sage), val('dem', C.amber, 'Số lần chạy init')]);

Object.assign(EX, {
'dependency-injection': [
  ex('Đưa giờ hiện tại vào từ ngoài', [EASY, 0], `
Lời chào đổi theo giờ trên máy, nên buổi chiều bạn không kiểm được câu chào buổi sáng. Bạn sửa «Greeter» để nơi gọi **đưa giờ vào**, rồi in ra cả hai câu chào mà không phải đợi tới sáng mai.`,
    'Một closure «() -> Int» là đủ, chưa cần tới protocol.', `
Giờ là dependency dễ bị quên nhất, vì «Date()» trông như một giá trị bình thường. Đưa vào bằng closure thì app thật vẫn đọc đồng hồ, như «real» trong lời giải, còn test chọn giờ nào cũng được.`,
    swift({ title: 'Đề bài', run: /^Chào buổi (sáng|chiều)$/, want: 'Chào buổi sáng', now: 'Câu chào đổi theo giờ trên máy' })`
import Foundation

struct Greeter {
    func hello() -> String {
        let hour = Calendar.current
            .component(.hour, from: Date())
        return hour < 12 ? "Chào buổi sáng" : "Chào buổi chiều"
    }
}
print(Greeter().hello())`,
    swift({ title: 'Lời giải', run: 'Chào buổi sáng\nChào buổi chiều' })`
import Foundation

struct Greeter {
    let hour: () -> Int
    func hello() -> String {
        hour() < 12 ? "Chào buổi sáng" : "Chào buổi chiều"
    }
}
let real = Greeter(hour: {  // app thật đọc đồng hồ
    Calendar.current.component(.hour, from: Date())
})
print(Greeter(hour: { 8 }).hello())
print(Greeter(hour: { 15 }).hello())`),
  ex('Dùng spy để bắt lỗi gửi email hai lần', [MID, 1], `
Khách trả bằng thẻ phàn nàn nhận tới hai email xác nhận. Test hiện tại chỉ kiểm số tiền nên vẫn xanh. Bạn viết một spy cho «Mailing», thêm một dòng kiểm để test **bắt được lỗi**, rồi sửa «Checkout».`,
    'Spy là một «final class» có mảng «sent». Số phần tử trong mảng chính là số lần gửi.', `
Email gửi thừa không hiện ở kết quả hàm, nên chỉ có bản giả biết ghi lại mới thấy. Bạn nên chạy test một lần trước khi sửa «Checkout», để chắc rằng nó đỏ đúng vì lỗi này.`,
    swift({ title: 'Đề bài', run: '✔ Test "Trả thẻ thì gửi một email" passed.\n✔ Test run with 1 test in 0 suites passed.' })`
import Testing

protocol Mailing { func send(to guest: String) }
struct RealMailer: Mailing {
    func send(to guest: String) {}
}

struct Checkout {
    let mailer: any Mailing
    func pay(_ amount: Int, guest: String, byCard: Bool) -> Int {
        if byCard { mailer.send(to: guest) }
        mailer.send(to: guest)
        return byCard ? amount * 102 / 100 : amount
    }
}

@Test("Trả thẻ thì gửi một email")
func cardMail() {
    let checkout = Checkout(mailer: RealMailer())
    let paid = checkout.pay(100_000, guest: "Lan", byCard: true)
    #expect(paid == 102_000)
}`,
    swift({ title: 'Lời giải', run: '✔ Test "Trả thẻ thì gửi một email" passed.\n✔ Test run with 1 test in 0 suites passed.' })`
import Testing

protocol Mailing { func send(to guest: String) }
final class SpyMailer: Mailing {
    var sent: [String] = []
    func send(to guest: String) { sent.append(guest) }
}

struct Checkout {
    let mailer: any Mailing
    func pay(_ amount: Int, guest: String, byCard: Bool) -> Int {
        mailer.send(to: guest)
        return byCard ? amount * 102 / 100 : amount
    }
}

@Test("Trả thẻ thì gửi một email")
func cardMail() {
    let spy = SpyMailer()
    let checkout = Checkout(mailer: spy)
    let paid = checkout.pay(100_000, guest: "Lan", byCard: true)
    #expect(paid == 102_000)
    #expect(spy.sent == ["Lan"])
}`),
  ex('Thêm bản demo mà không đụng vào màn hình', [HARD, 2], `
Hai màn hình tự tạo «HotelAPI», nên bản demo ở hội chợ vẫn gọi server thật. Bạn làm ba việc: đặt một protocol, cho hai màn hình nhận nó qua «init», rồi viết «AppParts» có «live()» và «demo()». Sau đó in ra cả hai bản. Từ nay làm thêm bản nào cũng **không được sửa màn hình**.`,
    'Protocol chỉ cần một hàm «rooms()». Bản demo trả về một mảng viết sẵn.', `
Hai màn hình giờ không còn nhắc tới kiểu thật nào. Muốn thêm bản dành cho ảnh chụp trên App Store, bạn viết thêm một «static func» ở «AppParts» và xong.`,
    swift({ title: 'Đề bài', run: 'GET /rooms\nDanh sách: ["101", "201"]\nGET /rooms\nBản đồ có 2 phòng' })`
struct HotelAPI {
    func rooms() -> [String] {
        print("GET /rooms")
        return ["101", "201"]
    }
}
struct ListScreen {
    func show() { print("Danh sách:", HotelAPI().rooms()) }
}
struct MapScreen {
    func show() {
        print("Bản đồ có", HotelAPI().rooms().count, "phòng")
    }
}
ListScreen().show()
MapScreen().show()`,
    swift({ title: 'Lời giải', run: 'GET /rooms\nDanh sách: ["101", "201"]\nBản đồ có 1 phòng' })`
protocol RoomListing { func rooms() -> [String] }
struct HotelAPI: RoomListing {
    func rooms() -> [String] {
        print("GET /rooms")
        return ["101", "201"]
    }
}
struct DemoRooms: RoomListing {
    func rooms() -> [String] { ["Phòng mẫu"] }
}

struct ListScreen {
    let source: any RoomListing
    func show() { print("Danh sách:", source.rooms()) }
}
struct MapScreen {
    let source: any RoomListing
    func show() {
        print("Bản đồ có", source.rooms().count, "phòng")
    }
}

struct AppParts {
    let source: any RoomListing
    static func live() -> AppParts {
        AppParts(source: HotelAPI())
    }
    static func demo() -> AppParts {
        AppParts(source: DemoRooms())
    }
    func listScreen() -> ListScreen {
        ListScreen(source: source)
    }
    func mapScreen() -> MapScreen {
        MapScreen(source: source)
    }
}
AppParts.live().listScreen().show()
AppParts.demo().mapScreen().show()`)
],
'singleton': [
  ex('Chặn giỏ hàng thứ hai', [EASY, 0], `
Khách chọn hai phòng mà giỏ chỉ còn một, vì một màn hình viết nhầm «Cart()». Bạn sửa «Cart» để viết như vậy là **build đỏ**, rồi sửa nốt dòng viết nhầm.`,
    'Hàm nào chạy khi ai đó viết «Cart()»? Hãy giấu nó đi.', `
Một chữ «private» biến lỗi âm thầm thành lỗi compiler chỉ tận dòng. Bạn thử để nguyên dòng «Cart()» rồi build, để thấy câu báo «initializer is inaccessible due to 'private' protection level».`,
    swift({ title: 'Đề bài', run: '["201"]' })`
@MainActor
final class Cart {
    static let shared = Cart()
    private(set) var rooms: [String] = []
    func add(_ room: String) { rooms.append(room) }
}
Cart.shared.add("201")
Cart().add("301")  // viết nhầm
print(Cart.shared.rooms)`,
    swift({ title: 'Lời giải', run: '["201", "301"]' })`
@MainActor
final class Cart {
    static let shared = Cart()
    private init() {}
    private(set) var rooms: [String] = []
    func add(_ room: String) { rooms.append(room) }
}
Cart.shared.add("201")
Cart.shared.add("301")
print(Cart.shared.rooms)`),
  ex('Sửa bộ đếm cho Swift 6 chấp nhận', [MID, 1], `
Bộ đếm lượt xem được một trăm tác vụ nền cùng cộng vào, và đoạn này không build được. «withTaskGroup» mở cả trăm tác vụ cùng lúc rồi đợi tất cả chạy xong. Bạn chọn cách sửa hợp với **nhiều tác vụ nền cùng ghi**, để kết quả luôn đúng 100.`,
    'Bảng ở bước 4 có một dòng dành cho đúng tình huống này.', `
«@MainActor» cũng build được, nhưng khi đó một trăm tác vụ nền phải xếp hàng qua main thread, nơi đang lo vẽ giao diện. «actor» cho chúng một hàng đợi riêng.`,
    swift({ title: 'Đề bài', bad: 'not concurrency-safe' })`
final class ViewCounter {
    static let shared = ViewCounter()
    var views = 0
    func add() { views += 1 }
}
await withTaskGroup(of: Void.self) { group in
    for _ in 1...100 {
        group.addTask { ViewCounter.shared.add() }
    }
}
print(ViewCounter.shared.views)`,
    swift({ title: 'Lời giải', run: '100' })`
actor ViewCounter {
    static let shared = ViewCounter()
    private(set) var views = 0
    func add() { views += 1 }
}
await withTaskGroup(of: Void.self) { group in
    for _ in 1...100 {
        group.addTask { await ViewCounter.shared.add() }
    }
}
print(await ViewCounter.shared.views)`),
  ex('Cho các bài test thôi đụng vào nhau', [HARD, 2], `
Bộ test này phải chạy lần lượt và gọi «reset()» ở mỗi bài. Bạn đưa «SessionStore» vào «CartScreen» qua «init», cho mỗi bài test tạo object riêng, rồi bỏ được cả «.serialized» lẫn «reset()». App thật vẫn phải viết được «CartScreen()» như cũ.`,
    'Muốn test tự tạo được «SessionStore» thì «init» không còn là «private». Giữ giá trị mặc định «= .shared» cho app.', `
Bỏ «private» ở «init» nghĩa là bạn tin nơi ghép app sẽ chỉ tạo một object. Đó là một đánh đổi thật. Bạn mất một lớp chặn của compiler, và được những bài test không dính vào nhau.`,
    swift({ title: 'Đề bài', run: /✔ Test run with 2 tests in 1 suite passed/, want: '✔ Test run with 2 tests in 1 suite passed.', now: '✔ Test run with 2 tests in 1 suite passed.' })`
import Testing

@MainActor
final class SessionStore {
    static let shared = SessionStore()
    private init() {}
    var guest: String?
    func reset() { guest = nil }
}
@MainActor
struct CartScreen {
    func title() -> String {
        "Giỏ của \(SessionStore.shared.guest ?? "khách lạ")"
    }
}

@MainActor @Suite(.serialized)
struct CartTests {
    @Test func member() {
        SessionStore.shared.reset()
        SessionStore.shared.guest = "Lan"
        #expect(CartScreen().title() == "Giỏ của Lan")
    }
    @Test func stranger() {
        SessionStore.shared.reset()
        #expect(CartScreen().title() == "Giỏ của khách lạ")
    }
}`,
    swift({ title: 'Lời giải', run: /✔ Test run with 2 tests in 1 suite passed/, want: '✔ Test run with 2 tests in 1 suite passed.' })`
import Testing

@MainActor
final class SessionStore {
    static let shared = SessionStore()
    var guest: String?
    init(guest: String? = nil) { self.guest = guest }
}
@MainActor
struct CartScreen {
    let session: SessionStore
    init(session: SessionStore = .shared) {
        self.session = session
    }
    func title() -> String {
        "Giỏ của \(session.guest ?? "khách lạ")"
    }
}

@MainActor @Suite
struct CartTests {
    @Test func member() {
        let session = SessionStore(guest: "Lan")
        let screen = CartScreen(session: session)
        #expect(screen.title() == "Giỏ của Lan")
    }
    @Test func stranger() {
        let screen = CartScreen(session: SessionStore())
        #expect(screen.title() == "Giỏ của khách lạ")
    }
}`)
],
'factory': [
  ex('Giữ lại danh sách khi gặp loại phòng lạ', [EASY, 0], `
Một phòng loại «family» làm mất cả danh sách. Bạn thêm một nhánh «other» cho enum, và sửa để giá trị nào app chưa biết đều rơi vào nhánh đó. Kết quả phải là **hiện đủ 3 phòng**.`,
    'Tự viết «init(from decoder:)» cho enum: đọc ra một «String», rồi thử «Kind(rawValue:) ?? .other».', `
Lỗi được chặn ngay tại giá trị lạ, nên không lan ra cả mảng. Nơi vẽ giao diện giờ có thêm nhánh «other» và compiler sẽ nhắc bạn vẽ nó thế nào.`,
    swift({ title: 'Đề bài', run: 'Hiện 0 phòng' })`
import Foundation

enum Kind: String, Decodable { case single, double }
struct Room: Decodable { let number: String, kind: Kind }

let json = """
[{"number": "101", "kind": "single"},
 {"number": "201", "kind": "double"},
 {"number": "401", "kind": "family"}]
"""
let rooms = try? JSONDecoder()
    .decode([Room].self, from: Data(json.utf8))
print("Hiện \(rooms?.count ?? 0) phòng")`,
    swift({ title: 'Lời giải', run: 'Hiện 3 phòng' })`
import Foundation

enum Kind: String, Decodable {
    case single, double, other
    init(from decoder: any Decoder) throws {
        let raw = try decoder.singleValueContainer()
            .decode(String.self)
        self = Kind(rawValue: raw) ?? .other
    }
}
struct Room: Decodable { let number: String, kind: Kind }

let json = """
[{"number": "101", "kind": "single"},
 {"number": "201", "kind": "double"},
 {"number": "401", "kind": "family"}]
"""
let rooms = try? JSONDecoder()
    .decode([Room].self, from: Data(json.utf8))
print("Hiện \(rooms?.count ?? 0) phòng")`),
  ex('Đặt tên cho ba loại phí', [MID, 2], `
Nơi gọi viết «Fee(percent: 0, fixed: 5_000)», và người đọc phải tự đoán đó là phí ví điện tử. Bạn cho mỗi loại phí một cái tên ngay trên kiểu «Fee», rồi sửa ba dòng in để **đọc là hiểu**.`,
    'Ba loại phí không cần tham số nào, nên «static let» là đủ.', `
Con số 2% và 5.000đ giờ chỉ nằm ở một nơi. Bạn không cần tới «FeeFactory», vì ở đây không có quyết định “tạo kiểu nào”, chỉ có ba giá trị cần tên gọi.`,
    swift({ title: 'Đề bài', run: '16.000đ\n5.000đ\n0đ' })`
struct Fee {
    let percent: Int, fixed: Int
    func amount(on total: Int) -> Int {
        total * percent / 100 + fixed
    }
}
print(vnd(Fee(percent: 2, fixed: 0).amount(on: 800_000)))
print(vnd(Fee(percent: 0, fixed: 5_000).amount(on: 800_000)))
print(vnd(Fee(percent: 0, fixed: 0).amount(on: 800_000)))`,
    swift({ title: 'Lời giải', run: '16.000đ\n5.000đ\n0đ' })`
struct Fee {
    let percent: Int, fixed: Int
    func amount(on total: Int) -> Int {
        total * percent / 100 + fixed
    }
}
extension Fee {
    static let card = Fee(percent: 2, fixed: 0)
    static let wallet = Fee(percent: 0, fixed: 5_000)
    static let cash = Fee(percent: 0, fixed: 0)
}
print(vnd(Fee.card.amount(on: 800_000)))
print(vnd(Fee.wallet.amount(on: 800_000)))
print(vnd(Fee.cash.amount(on: 800_000)))`),
  ex('Chặn việc ghép lẫn bản demo với bản thật', [HARD, 2], `
Bản demo đang gửi email thật, vì nơi mở app ghép tay từng phần. Bạn viết «HotelKit» có «live()» và «demo()», rồi sửa để từ ngoài **không ai ghép lẫn được nữa**, có cố cũng build đỏ.`,
    'Cho «init» của «HotelKit» là «private». Hai hàm «static» nằm bên trong kiểu nên vẫn gọi được nó.', `
Cả hai cách ghép đúng đều có tên, còn mọi cách ghép sai thì không viết ra được. Đây là Abstract Factory rút gọn trong một struct, và nó cũng là composition root nhỏ của app.`,
    swift({ title: 'Đề bài', run: 'Phòng mẫu\nGỬI EMAIL THẬT tới Lan' })`
protocol RoomStore { func first() -> String }
protocol Mailing { func send(to guest: String) }
struct LiveStore: RoomStore {
    func first() -> String { "Phòng 201" }
}
struct DemoStore: RoomStore {
    func first() -> String { "Phòng mẫu" }
}
struct LiveMailer: Mailing {
    func send(to guest: String) {
        print("GỬI EMAIL THẬT tới", guest)
    }
}
struct DemoMailer: Mailing {
    func send(to guest: String) {
        print("giả vờ gửi tới", guest)
    }
}

struct HotelApp {
    let store: any RoomStore, mailer: any Mailing
    func run() {
        print(store.first())
        mailer.send(to: "Lan")
    }
}
// ghép lẫn
HotelApp(store: DemoStore(), mailer: LiveMailer()).run()`,
    swift({ title: 'Lời giải', run: 'Phòng mẫu\ngiả vờ gửi tới Lan' })`
protocol RoomStore { func first() -> String }
protocol Mailing { func send(to guest: String) }
struct LiveStore: RoomStore {
    func first() -> String { "Phòng 201" }
}
struct DemoStore: RoomStore {
    func first() -> String { "Phòng mẫu" }
}
struct LiveMailer: Mailing {
    func send(to guest: String) {
        print("GỬI EMAIL THẬT tới", guest)
    }
}
struct DemoMailer: Mailing {
    func send(to guest: String) {
        print("giả vờ gửi tới", guest)
    }
}

struct HotelKit {
    let store: any RoomStore, mailer: any Mailing
    private init(store: any RoomStore, mailer: any Mailing) {
        self.store = store
        self.mailer = mailer
    }
    static func live() -> HotelKit {
        HotelKit(store: LiveStore(), mailer: LiveMailer())
    }
    static func demo() -> HotelKit {
        HotelKit(store: DemoStore(), mailer: DemoMailer())
    }
}
struct HotelApp {
    let kit: HotelKit
    func run() {
        print(kit.store.first())
        kit.mailer.send(to: "Lan")
    }
}
HotelApp(kit: .demo()).run()`)
],
'builder': [
  ex('Rút gọn init của phiếu dịch vụ', [EASY, 0], `
Mỗi lần khách gọi dịch vụ phòng, lễ tân phải điền tám ô, dù gần như lúc nào cũng chỉ khác **số phòng và món**. Bạn sửa «ServiceOrder» để hai dòng gọi bên dưới ngắn lại, mà kết quả in ra vẫn giữ nguyên.`,
    'Đổi «let» thành «var» có giá trị mặc định cho những ô ít thay đổi. Struct tự lo phần «init».', `
Dòng gọi giờ chỉ còn những gì khách nói. Khi có đơn đặc biệt, như giao gấp, chữ «rush: true» nổi bật ngay vì các ô quen thuộc đã biến mất.`,
    swift({ title: 'Đề bài', run: '201 Phở x1 thường\n301 Cà phê x2 GẤP' })`
struct ServiceOrder {
    let room: String, item: String, count: Int
    let rush: Bool, note: String, discount: Int
    let paid: Bool, floorCall: Bool
    var line: String {
        "\(room) \(item) x\(count) \(rush ? "GẤP" : "thường")"
    }
}
print(ServiceOrder(room: "201", item: "Phở", count: 1, rush: false,
                   note: "", discount: 0, paid: false,
                   floorCall: false).line)
print(ServiceOrder(room: "301", item: "Cà phê", count: 2, rush: true,
                   note: "", discount: 0, paid: false,
                   floorCall: false).line)`,
    swift({ title: 'Lời giải', run: '201 Phở x1 thường\n301 Cà phê x2 GẤP' })`
struct ServiceOrder {
    let room: String, item: String
    var count = 1, rush = false
    var note = "", discount = 0
    var paid = false, floorCall = false
    var line: String {
        "\(room) \(item) x\(count) \(rush ? "GẤP" : "thường")"
    }
}
print(ServiceOrder(room: "201", item: "Phở").line)
print(ServiceOrder(room: "301", item: "Cà phê", count: 2, rush: true).line)`),
  ex('Chặn đơn thiếu trước khi gửi', [MID, 1], `
«send» nhận bản nháp nên gửi luôn cả đơn thiếu phòng. Bạn thêm «build() throws(Missing) -> Booking» cho «Draft», rồi cho «send» **chỉ nhận «Booking»**. Đơn thiếu phòng phải in ra “Thiếu phòng” thay vì được gửi đi.`,
    'Khi «send» đã đòi «Booking», compiler sẽ bắt bạn gọi «build()» trước. Viết «throws(Missing)» là báo rằng hàm chỉ ném đúng kiểu lỗi này, nên «switch error» liệt kê được từng «case».', `
«send» không còn dòng kiểm nào mà vẫn an toàn hơn trước. Điều kiện nằm trong kiểu dữ liệu, nên người viết màn hình mới cũng không quên được. Trong app thật, bạn thêm «init» mang chữ «fileprivate» cho «Booking» như ở bước 4, để tệp khác không tạo thẳng được đơn thật.`,
    swift({ title: 'Đề bài', run: 'GỬI Lan, phòng ???' })`
struct Draft { var guest: String?, room: String? }

func send(_ draft: Draft) {
    let guest = draft.guest ?? "???"
    print("GỬI \(guest), phòng \(draft.room ?? "???")")
}
send(Draft(guest: "Lan"))`,
    swift({ title: 'Lời giải', run: 'Thiếu phòng\nGỬI Minh, phòng 201' })`
struct Booking { let guest: String, room: String }

struct Draft {
    var guest: String?, room: String?
    enum Missing: Error { case guest, room }

    func build() throws(Missing) -> Booking {
        guard let guest else { throw .guest }
        guard let room else { throw .room }
        return Booking(guest: guest, room: room)
    }
}
func send(_ booking: Booking) {
    print("GỬI \(booking.guest), phòng \(booking.room)")
}

func submit(_ draft: Draft) {
    do {
        send(try draft.build())
    } catch {
        switch error {
        case .guest: print("Thiếu tên khách")
        case .room: print("Thiếu phòng")
        }
    }
}
submit(Draft(guest: "Lan"))
submit(Draft(guest: "Minh", room: "201"))`),
  ex('Viết đơn mẫu để bài test dễ đọc', [HARD, 2], `
Hai bài test dưới đây chép lại đủ sáu ô, và một bài đang **đạt nhờ may mắn**: nó tin rằng khách mẫu tên “Lan”. Bạn viết «Stay.sample», cho mỗi bài chỉ truyền phần nó kiểm, và sửa bài thứ hai để nó tự nói ra cái tên nó cần.`,
    'Mỗi tham số của «sample» đều có giá trị mặc định. Bài test nào nhắc tới ô nào trong «#expect» thì phải tự truyền ô đó.', `
Bài thứ hai giờ đọc một mình cũng hiểu, không phải mở «sample» ra xem khách mẫu tên gì. Đây là cách giữ cho fixture không trở thành một phụ thuộc ngầm giữa các bài test.`,
    swift({ title: 'Đề bài', run: /✔ Test run with 2 tests in 0 suites passed/, want: '✔ Test run with 2 tests in 0 suites passed.', now: '✔ Test run with 2 tests in 0 suites passed.' })`
import Testing

struct Stay {
    let guest: String, room: String, nights: Int
    let nightly: Int, breakfast: Bool, paid: Bool
    var total: Int {
        nights * nightly + (breakfast ? 120_000 : 0)
    }
    var label: String { "\(guest), phòng \(room)" }
}
let lan = Stay(guest: "Lan", room: "201", nights: 2,
               nightly: 800_000, breakfast: false, paid: false)

@Test func breakfastCosts() {
    let stay = Stay(guest: "Lan", room: "201", nights: 1,
                    nightly: 100_000, breakfast: true, paid: false)
    #expect(stay.total == 220_000)
}
@Test func labelShowsName() {
    #expect(lan.label.hasPrefix("Lan"))
}`,
    swift({ title: 'Lời giải', run: /✔ Test run with 2 tests in 0 suites passed/, want: '✔ Test run with 2 tests in 0 suites passed.' })`
import Testing

struct Stay {
    let guest: String, room: String, nights: Int
    let nightly: Int, breakfast: Bool, paid: Bool
    var total: Int {
        nights * nightly + (breakfast ? 120_000 : 0)
    }
    var label: String { "\(guest), phòng \(room)" }
}
extension Stay {
    static func sample(guest: String = "Khách", room: String = "101",
                       nights: Int = 1, nightly: Int = 100_000,
                       breakfast: Bool = false,
                       paid: Bool = false) -> Stay {
        Stay(guest: guest, room: room, nights: nights,
             nightly: nightly, breakfast: breakfast, paid: paid)
    }
}

@Test func breakfastCosts() {
    let stay = Stay.sample(nights: 1, nightly: 100_000,
                           breakfast: true)
    #expect(stay.total == 220_000)
}
@Test func labelShowsName() {
    #expect(Stay.sample(guest: "Minh").label.hasPrefix("Minh"))
}`)
]
});
