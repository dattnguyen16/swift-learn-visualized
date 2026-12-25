part('Cùng SwiftUI',
{
  id: 'query', name: '@Query', sum: 'Danh sách trên màn hình luôn khớp với dữ liệu, không phải tự làm mới.',
  steps: [
    { t: 'Kệ trưng bày tự cập nhật', s: '@Query', g: 'k', d: [`
Tự «fetch» rồi cất vào «@State» thì chạy được, cho tới khi có nơi khác thêm một cuốn. Lúc đó bạn phải nhớ tải lại ở **mọi chỗ** có thể đổi. Quên một chỗ là màn hình cũ.

**@Query** đọc dữ liệu từ context trong môi trường rồi giao cho view như một mảng bình thường. Khi có thêm, sửa, xoá, nó đọc lại và SwiftUI vẽ lại màn hình.`,
      swift({ title: 'Màn hình danh sách', lib: 1 })`
struct ShopView: View {
    @Query(sort: \Comic.title) private var comics: [Comic]
    @Environment(\.modelContext) private var context

    var body: some View {
        List(comics) { comic in
            Text("\(comic.title): \(comic.price) nghìn")
        }
        .toolbar {
            Button("Nhập Shin") {
                context.insert(Comic(title: "Shin", price: 3))
            }
        }
    }
}`, `
Nút bấm chỉ gọi «insert». Không có dòng nào bảo danh sách vẽ lại. «List» dùng thẳng được «comics», vì mọi «@Model» đều là «Identifiable».

~ Khách nhìn kệ trưng bày. Bạn đặt thêm một cuốn ở quầy, kệ tự có thêm cuốn đó.`],
      v: ['shelf', { title: 'Ai đổi dữ liệu thì màn hình cũng biết', mode: 'live' }] },
    { t: 'Lọc và sắp xếp', s: 'filter, sort', g: 'm', d: [`
Tham số của «@Query» giống hệt «FetchDescriptor». Chọn cách ngắn nhất đủ dùng:

Để kho sắp và lọc, đừng viết «comics.sorted { … }» trong «body». «body» chạy lại rất nhiều lần, mỗi lần lại sắp xếp từ đầu.

- «@Query(sort: \\Comic.title)»: một tiêu chí.
- «@Query(filter:sort:order:)»: thêm điều kiện và chiều.
- «@Query(một FetchDescriptor)»: khi cần «fetchLimit» và những thứ khác.`,
      swift({ title: 'Ba cách khai báo', lib: 1 })`
struct ShelfView: View {
    // còn hàng, đắt trước
    @Query(filter: #Predicate<Comic> { $0.stock > 0 },
           sort: \Comic.price, order: .reverse)
    private var available: [Comic]

    // hai tiêu chí sắp xếp
    @Query(sort: [SortDescriptor(\Comic.price),
                  SortDescriptor(\Comic.title)])
    private var sorted: [Comic]

    // chỉ ba cuốn rẻ nhất
    @Query(ShelfView.cheapest) private var top: [Comic]
    static var cheapest: FetchDescriptor<Comic> {
        var request = FetchDescriptor<Comic>(
            sortBy: [SortDescriptor(\.price)])
        request.fetchLimit = 3
        return request
    }

    var body: some View {
        Text("\(available.count) \(sorted.count) \(top.count)")
    }
}`] },
    { t: 'Dữ liệu trống và lỗi', s: 'Trống và lỗi', g: 'm', d: [`
Lần đầu mở app, danh sách trống. Đừng để người dùng nhìn màn hình trắng: dùng «ContentUnavailableView».

«@Query» **không ném lỗi**. Đọc hỏng thì mảng rỗng, còn lỗi nằm ở «_comics.fetchError».`,
      swift({ title: 'Đủ ba trường hợp', lib: 1 })`
struct ShopView: View {
    @Query(sort: \Comic.title) private var comics: [Comic]
    var body: some View {
        List(comics) { Text($0.title) }
            .overlay {
                if let error = _comics.fetchError {
                    Text("Không đọc được: \(error.localizedDescription)")
                } else if comics.isEmpty {
                    ContentUnavailableView(
                        "Chưa có truyện nào",
                        systemImage: "books.vertical",
                        description: Text("Bấm + để nhập cuốn đầu tiên."))
                }
            }
    }
}`],
      v: ['tabs', { title: 'Ba trạng thái của một danh sách', tabs: [
        { name: 'Có dữ liệu', s: { r: ['Conan', 'Doraemon', 'Shin'] }, n: 'Mảng có phần tử, vẽ như thường.' },
        { name: 'Trống', s: { r: ['Chưa có truyện'] , e: 1 }, n: '«comics.isEmpty» là «true» và «fetchError» là «nil». Hãy chỉ cho người dùng việc cần làm.' },
        { name: 'Lỗi', s: { r: ['Không đọc được'], e: 2 }, n: 'Cũng là mảng rỗng, nhưng «fetchError» khác «nil». Chỉ kiểm tra «isEmpty» thì bạn sẽ báo nhầm là chưa có gì.' }] }] },
    { t: 'Dùng ở đâu, và giá phải trả', s: 'Dùng ở đâu', g: 'c', d: [`
- «@Query» **chỉ dùng trong View**. Ở nơi khác thì dùng «fetch», hoặc «ResultsObserver» ở chương 22.
- Nó chạy trên **main actor**, tức là cùng chỗ với giao diện. Lấy cả chục nghìn món là màn hình khựng.
- Mỗi thay đổi có thể khiến query đọc lại. Màn hình lớn với năm query thì nên tách thành các view nhỏ, mỗi view một query.

Nói gọn: «@Query» trả lời “**luôn cho tôi thấy** những cuốn này”. «fetch» trả lời “**ngay lúc này** có những cuốn nào”.

Danh sách dài thì thêm «fetchLimit». Chỉ cần con số thì dùng «fetchCount» như ở chương 7.`,
      apple('documentation/swiftdata/query', 'Query', 'videos/play/wwdc2026/275/', 'WWDC26: Add persistence with SwiftData')],
      v: ['sorter', { title: 'Query hay fetch?', ask: 'Việc này có nên dùng @Query không?', yes: '@Query', no: 'fetch', items: [
        { txt: 'Danh sách truyện trên màn hình chính', yes: true, why: 'Cần luôn mới, và đang ở trong View.' },
        { txt: 'Xuất toàn bộ phiếu thuê ra tệp CSV', yes: false, why: 'Làm một lần rồi thôi, và nên chạy ở nền.' },
        { txt: 'Kiểm tra cuốn này đã có chưa trước khi thêm', yes: false, why: 'Chỉ hỏi một lần lúc bấm nút.' },
        { txt: 'Năm khách mới nhất ở đầu trang', yes: true, why: 'Trong View, kèm «fetchLimit = 5».' }] }] }],
  quiz: [
    { q: 'Sau khi «context.insert(…)», làm sao để danh sách «@Query» có món mới?', a: ['Gọi «reload()»', 'Gán lại mảng', 'Không phải làm gì'], c: 2, w: '«@Query» theo dõi context và tự cập nhật.' },
    { q: 'Query đọc hỏng thì «comics» là gì?', a: ['App dừng', 'Mảng rỗng, lỗi nằm ở «_comics.fetchError»', '«nil»'], c: 1, w: 'Vì vậy nên phân biệt “trống” và “lỗi” khi hiện thông báo.' },
    { q: 'Trong một class không phải View thì dùng gì để đọc?', a: ['«@Query»', '«context.fetch»', '«@State»'], c: 1, w: '«@Query» cần môi trường của SwiftUI mới chạy.' },
    { q: 'Bấm nút “Đã trả”, app cần tìm phiếu đang mở của khách để đóng lại. Dùng gì?', a: ['«@Query» trong View', '«context.fetch» ngay trong hàm của nút', '«ResultsObserver»'], c: 1, w: 'Chỉ hỏi một lần đúng lúc bấm. «@Query» dành cho thứ phải hiện liên tục.' }]
},
{
  id: 'query-dong', name: 'Query thay đổi được', sum: 'Ô tìm kiếm, đổi cách sắp xếp, và chia danh sách thành mục.',
  steps: [
    { t: 'Điều kiện không đọc được @State', s: 'Vấn đề', g: 'v', d: [`
Muốn lọc theo chữ người dùng gõ, cách viết đầu tiên ai cũng nghĩ tới lại không biên dịch được:`,
      swift({ title: 'Không được', lib: 1, bad: "instance member 'search' cannot be used" })`
struct ShopView: View {
    @State private var search = ""
    @Query(filter: #Predicate<Comic> {
        $0.title.contains(search)
    }) private var comics: [Comic]

    var body: some View {
        List(comics) { Text($0.title) }
    }
}`, `
Tham số của «@Query» được tính lúc view **đang được tạo**, khi «search» chưa sẵn sàng để đọc.

~ Phiếu yêu cầu phải viết xong **trước khi** đưa cho người coi kho. Lúc đang viết phiếu thì khách còn chưa nói muốn tìm gì.

Cách làm: tách danh sách thành một view con, rồi **truyền chữ cần tìm qua «init»**.`] },
    { t: 'Tạo Query trong init', s: 'Query trong init', g: 'm', d: [`
View cha giữ ô tìm kiếm. View con nhận chữ và dựng query từ đó. Mỗi lần gõ, SwiftUI tạo lại view con với query mới.

Nghe như tốn kém, nhưng View chỉ là một mô tả nhẹ, tạo lại bao nhiêu lần cũng không sao.`,
      swift({ title: 'Cha giữ chữ, con giữ query', lib: 1 })`
struct ShopView: View {
    @State private var search = ""
    @State private var cheapFirst = false
    var body: some View {
        NavigationStack {
            ComicList(search: search, cheapFirst: cheapFirst)
                .searchable(text: $search)
                .toolbar {
                    Toggle("Rẻ trước", isOn: $cheapFirst)
                }
        }
    }
}

struct ComicList: View {
    @Query private var comics: [Comic]

    init(search: String, cheapFirst: Bool) {
        _comics = Query(
            filter: #Predicate {
                search.isEmpty
                    || $0.title.localizedStandardContains(search)
            },
            sort: cheapFirst
                ? [SortDescriptor(\.price)]
                : [SortDescriptor(\.title)])
    }

    var body: some View {
        List(comics) { Text($0.title) }
    }
}`, `
«_comics», có gạch dưới, là chính cái «Query». Còn «comics» là mảng kết quả của nó.`],
      v: ['shelf', { title: 'Gõ để tìm', mode: 'search' }] },
    { t: 'Chia mục', s: 'sectionBy', g: 'm', d: [`
**Từ iOS 27.** «sectionBy» chia sẵn kết quả thành mục theo một thuộc tính. Khai báo kiểu «SectionedResults», mỗi phần tử là một mục có «title» và các món bên trong.`,
      swift({ title: 'Danh sách theo kệ', lib: 1 })`
@Model
final class Comic {
    var title: String
    var shelf: String
    init(title: String, shelf: String) {
        self.title = title
        self.shelf = shelf
    }
}

struct ShelfList: View {
    @Query(sort: \Comic.title, sectionBy: \.shelf)
    private var shelves: SectionedResults<Comic, String>

    var body: some View {
        List {
            ForEach(shelves) { shelf in
                Section(shelf.title) {
                    ForEach(shelf) { Text($0.title) }
                }
            }
        }
    }
}`, `
Trên iOS cũ hơn, chia bằng Swift: «Dictionary(grouping: comics, by: \\.shelf)» rồi tự sắp xếp các khoá.

! Thuộc tính dùng để chia mục phải là stored property, vì kho làm việc này.`,
      apple('documentation/swiftdata/query', 'Query', 'videos/play/wwdc2026/274/', 'WWDC26: What’s new in SwiftData')],
      v: ['tabs', { title: 'Cùng năm cuốn', tabs: [
        { name: 'Không chia', s: { g: [['Tất cả', ['Conan', 'Dora', 'Kinda', 'Shin', 'Tý']]] }, n: '«sort: \\.title»: một danh sách dài theo tên.' },
        { name: 'Theo kệ', s: { g: [['Hài', ['Dora', 'Shin', 'Tý']], ['Trinh thám', ['Conan', 'Kinda']]] }, n: '«sectionBy: \\.shelf»: mỗi kệ một mục, bên trong vẫn xếp theo tên.' }] }] }],
  quiz: [
    { q: 'Vì sao «@Query» không đọc được «@State» cùng view?', a: ['SwiftData không hỗ trợ chữ', 'Nó được tạo cùng lúc với view, khi «@State» chưa sẵn sàng', 'Phải thêm «public»'], c: 1, w: 'Vì vậy mới cần view con nhận giá trị qua «init».' },
    { q: '«_comics» trong «init» là gì?', a: ['Mảng kết quả', 'Chính cái «Query» để thay bằng query khác', 'Một biến riêng'], c: 1, w: 'Property wrapper nào cũng có phần gốc với tên gạch dưới.' },
    { q: 'App hỗ trợ iOS 18 muốn chia mục thì sao?', a: ['Dùng «sectionBy»', '«Dictionary(grouping:by:)» trên kết quả', 'Không làm được'], c: 1, w: '«sectionBy» cần iOS 27.' },
    { q: 'Thay vì view con, có người giữ «@Query» lấy hết rồi viết «comics.filter { $0.title.contains(search) }» trong «body». Khi nào cách này ổn?', a: ['Không bao giờ', 'Khi danh sách ngắn, vài trăm món', 'Khi có hàng chục nghìn món'], c: 1, w: 'Ngắn thì gọn và nhanh. Danh sách dài thì phải để kho lọc, nếu không cứ gõ một chữ là duyệt lại tất cả.' }]
},
{
  id: 'sua', name: 'Sửa trên màn hình', sum: 'Form sửa trực tiếp, form có nút Huỷ, xoá, và hoàn tác.',
  steps: [
    { t: 'Sửa trực tiếp với @Bindable', s: '@Bindable', g: 'm', d: [`
«TextField» và «Stepper» cần một binding. Model đã là «Observable», nên chỉ cần thêm **@Bindable** là lấy được binding bằng dấu «$».`,
      swift({ title: 'Màn hình sửa', lib: 1 })`
struct EditComic: View {
    @Bindable var comic: Comic
    var body: some View {
        Form {
            TextField("Tên truyện", text: $comic.title)
            Stepper("Còn \(comic.stock) bản",
                    value: $comic.stock, in: 0...99)
        }
    }
}

struct ShopView: View {
    @Query(sort: \Comic.title) private var comics: [Comic]
    var body: some View {
        NavigationStack {
            List(comics) { comic in
                NavigationLink(comic.title, value: comic)
            }
            .navigationDestination(for: Comic.self) {
                EditComic(comic: $0)
            }
        }
    }
}`, `
Gõ tới đâu, model đổi tới đó, và danh sách phía sau đổi theo. Autosave lo phần ghi xuống đĩa.

Vậy có cần nút Lưu không? Với thứ sửa qua sửa lại như ghi chú thì không, người dùng iPhone quen như vậy. Với thứ quan trọng, như số tiền, thì nên có nút Huỷ, ở bước 3.`],
      v: ['tabs', { title: 'Gõ thêm một chữ', tabs: [
        { name: 'Trước', s: { f: 'Cona', m: 'Cona', l: 'Cona' }, n: 'Form, model và danh sách cùng một giá trị.' },
        { name: 'Gõ n', s: { f: 'Conan', m: 'Conan', l: 'Conan' }, n: '«$comic.title» ghi thẳng vào model. Danh sách theo dõi cùng model đó nên đổi ngay.' }] }] },
    { t: 'Thêm mới: nháp trước, insert sau', s: 'Form thêm mới', g: 'm', d: [`
Với màn hình thêm mới, đừng «insert» lúc vừa mở form. Người dùng bấm Huỷ là còn lại một cuốn trống trong kho.

Giữ phần đang gõ trong «@State», bấm Lưu mới tạo model.`,
      swift({ title: 'Màn hình thêm', lib: 1 })`
struct AddComic: View {
    @Environment(\.modelContext) private var context
    @Environment(\.dismiss) private var dismiss
    @State private var title = ""
    @State private var price = 3

    var body: some View {
        NavigationStack {
            Form {
                TextField("Tên truyện", text: $title)
                Stepper("\(price) nghìn một ngày",
                        value: $price, in: 1...50)
            }
            .toolbar {
                ToolbarItem(placement: .cancellationAction) {
                    Button("Huỷ") { dismiss() }
                }
                ToolbarItem(placement: .confirmationAction) {
                    Button("Lưu", action: save)
                        .disabled(title.isEmpty)
                }
            }
        }
    }

    private func save() {
        context.insert(Comic(title: title, price: price))
        dismiss()
    }
}`] },
    { t: 'Sửa có nút Huỷ', s: 'Sửa rồi huỷ', g: 'm', d: [`
«@Bindable» sửa thẳng vào bản gốc, nên bấm Huỷ thì đã muộn. Cách gọn là mở **một context riêng** cho form, tắt autosave. Lưu thì «save()», huỷ thì bỏ cả context.`,
      swift({ run: 'Danh sách: Conan\nSau khi lưu: Conan tập 2' })`
let main = try openShop(Comic.self)
let conan = Comic(title: "Conan", price: 5)
main.insert(conan)
try main.save()

// form mở context riêng và lấy lại đúng cuốn đó
let draft = ModelContext(main.container)
draft.autosaveEnabled = false
let copy = draft.model(for: conan.persistentModelID) as! Comic
copy.title = "Conan tập 2"
print("Danh sách:", conan.title)

try draft.save()         // Huỷ thì bỏ dòng này
let check = ModelContext(main.container)
let saved = try check.fetch(FetchDescriptor<Comic>())[0]
print("Sau khi lưu:", saved.title)`, `
~ Chép phiếu ra một tờ nháp để sửa. Ưng thì dán đè lên sổ, không thì vò tờ nháp.

! Truyền sang form **mã** của model chứ không phải object. Object thuộc về context đã tạo ra nó, không dùng chung giữa hai context được.`],
      v: ['tabs', { title: 'Tờ nháp', tabs: [
        { name: 'Mở form', s: { l: 'Conan', d: 'Conan' }, n: 'Context riêng đọc cùng một cuốn từ kho.' },
        { name: 'Đang sửa', s: { l: 'Conan', d: 'Conan 2' }, n: 'Chỉ tờ nháp đổi, danh sách vẫn như cũ.' },
        { name: 'Huỷ', s: { l: 'Conan', d: '' }, n: 'Bỏ context riêng. Không có gì để dọn.' },
        { name: 'Lưu', s: { l: 'Conan 2', d: 'Conan 2', w: 1 }, n: '«draft.save()» ghi xuống kho, «@Query» của danh sách tự cập nhật.' }] }] },
    { t: 'Vuốt để xoá', s: 'Vuốt để xoá', g: 'm', d: [`
«onDelete» đưa cho bạn **vị trí** trong danh sách. Đổi vị trí thành model rồi gọi «delete».

Xoá nhiều vị trí cùng lúc thì lấy **hết các model ra trước**, rồi mới xoá. Vừa xoá vừa tra vị trí thì sau món đầu, các vị trí còn lại đã lệch.`,
      swift({ title: 'Xoá trong List', lib: 1 })`
struct ShopView: View {
    @Environment(\.modelContext) private var context
    @Query(sort: \Comic.title) private var comics: [Comic]
    var body: some View {
        List {
            ForEach(comics) { Text($0.title) }
                .onDelete { offsets in
                    withAnimation {
                        for i in offsets {
                            context.delete(comics[i])
                        }
                    }
                }
        }
    }
}`, `
«offsets» chỉ đúng với đúng mảng đang hiện. Nếu bạn hiện mảng đã lọc thêm bằng Swift thì phải lấy vị trí trong **mảng đã lọc**, không phải trong «comics».`] },
    { t: 'Hoàn tác', s: 'Hoàn tác', g: 'm', d: [`
Gắn một «UndoManager» vào context là SwiftData tự ghi lại các thao tác. Trong app chỉ cần:

«.modelContainer(for: Comic.self, isUndoEnabled: true)»

Từ đó lắc máy, vuốt ba ngón hoặc Command-Z đều hoàn tác được.`,
      swift({ run: '7\n5\n7' })`
let context = try openShop(Comic.self)
let conan = Comic(title: "Conan", price: 5)
context.insert(conan)
try context.save()

let undo = UndoManager()
context.undoManager = undo
conan.price = 7
context.processPendingChanges()
print(conan.price)
undo.undo()
print(conan.price)
undo.redo()
print(conan.price)`, `
«processPendingChanges()» bắt context ghi nhận ngay để thử được ở đây. Trong app, việc đó tự xảy ra sau mỗi lần chạm, và mọi thay đổi trong một lần chạm được hoàn tác cùng nhau.

! «rollback()» bỏ **mọi** thay đổi chưa lưu. Hoàn tác thì lùi **từng bước**.`,
      apple('documentation/swiftdata/modelcontext/undomanager', 'undoManager', 'videos/play/wwdc2023/10154/', 'WWDC23: Build an app with SwiftData')] }],
  quiz: [
    { q: 'Form thêm mới mà «insert» ngay lúc mở thì hỏng gì?', a: ['Chạy chậm', 'Bấm Huỷ vẫn còn một món trống trong kho', 'Không gõ được'], c: 1, w: 'Giữ bản nháp trong «@State», bấm Lưu mới «insert».' },
    { q: 'Muốn sửa mà có nút Huỷ thì nên làm gì?', a: ['«rollback()» trên context chính', 'Dùng context riêng, tắt autosave', 'Xoá rồi thêm lại'], c: 1, w: '«rollback()» trên context chính bỏ luôn cả thay đổi khác chưa lưu.' },
    { q: 'Truyền gì sang context khác?', a: ['Chính object model', '«persistentModelID»', 'Vị trí trong mảng'], c: 1, w: 'Context kia dùng mã để lấy bản của riêng nó.' },
    { q: '«@Bindable» để làm gì?', a: ['Lưu xuống đĩa', 'Tạo binding «$» tới thuộc tính của model', 'Tạo context mới'], c: 1, w: 'Nhờ đó «TextField» ghi thẳng vào model.' }]
},
{
  id: 'xem-truoc', name: 'Preview và dữ liệu mẫu', sum: 'Xem trước màn hình với dữ liệu giả, không đụng tới dữ liệu thật.',
  steps: [
    { t: 'Vì sao preview hay hỏng', s: 'Vấn đề', g: 'v', d: [`
Preview chạy một mình màn hình đó, **không đi qua** «App» của bạn. Nên không ai gắn «.modelContainer» cho nó: danh sách trống, thêm vào thì lỗi.

Hai điều preview cần:

- Một container **trong bộ nhớ**.
- Vài món **dữ liệu mẫu** đủ kiểu: tên dài, hết hàng, giá lớn.

Dữ liệu mẫu đẹp quá thì vô ích. Hãy cố ý chọn món gây khó: tên dài ba dòng, giá 0 đồng, không có ảnh bìa. Lỗi bố cục lộ ra ở đó.`],
      v: ['tabs', { title: 'Cùng một ShopView', tabs: [
        { name: 'Chạy app', s: { a: 1, r: ['Conan', 'Shin'] }, n: '«App» gắn kho cho mọi màn hình.' },
        { name: 'Preview trơ trọi', s: { r: [] }, n: 'Không có kho. Danh sách trống trơn.' },
        { name: 'Preview có kho mẫu', s: { m: 1, r: ['Conan', 'Tên rất dài…'] }, n: 'Tự gắn một kho trong bộ nhớ có sẵn dữ liệu.' }] }] },
    { t: 'Kho mẫu dùng lại được', s: 'Kho mẫu', g: 'm', d: [`
Viết một chỗ, mọi preview dùng chung. «mainContext» là context gắn với main actor, cũng chính là cái mà «@Query» dùng.`,
      swift({ title: 'Kho mẫu và một preview', lib: 1 })`
@MainActor
enum Sample {
    static let container: ModelContainer = {
        let memory = ModelConfiguration(isStoredInMemoryOnly: true)
        do {
            let container = try ModelContainer(
                for: Comic.self, configurations: memory)
            try fillShelf(container.mainContext)
            return container
        } catch {
            fatalError("Kho mẫu hỏng: \(error)")
        }
    }()
}

struct ShopView: View {
    @Query(sort: \Comic.title) private var comics: [Comic]
    var body: some View {
        List(comics) { Text($0.title) }
    }
}

#Preview {
    ShopView().modelContainer(Sample.container)
}`, `
«fatalError» ở đây chấp nhận được, vì đoạn này chỉ chạy khi bạn đang phát triển. Đặt nó trong thư mục **Preview Content** thì Xcode không đóng gói vào bản phát hành.`] },
    { t: 'PreviewModifier: gọn hơn', s: 'PreviewModifier', g: 'm', d: [`
**Từ iOS 18**, «PreviewModifier» tạo dữ liệu mẫu **một lần** rồi dùng cho nhiều preview, nên đổi qua đổi lại nhanh hơn.`,
      swift({ title: 'Dữ liệu mẫu thành một trait', lib: 1 })`
struct SampleShop: PreviewModifier {
    static func makeSharedContext() throws -> ModelContainer {
        let container = try ModelContainer(
            for: Comic.self,
            configurations: ModelConfiguration(
                isStoredInMemoryOnly: true))
        try fillShelf(container.mainContext)
        return container
    }
    func body(content: Content,
              context: ModelContainer) -> some View {
        content.modelContainer(context)
    }
}

extension PreviewTrait where T == Preview.ViewTraits {
    @MainActor static var shop: Self = .modifier(SampleShop())
}

#Preview(traits: .shop) {
    @Previewable @Query var comics: [Comic]
    Text(comics.first?.title ?? "trống")
}`, `
«@Previewable» cho phép viết «@Query» ngay trong preview, tiện khi màn hình cần xem chỉ nhận **một** model.`,
      apple('documentation/swiftui/previewmodifier', 'PreviewModifier', 'videos/play/wwdc2024/10137/', 'WWDC24: What’s new in SwiftData')] }],
  quiz: [
    { q: 'Vì sao app chạy đúng mà preview lại trống?', a: ['Preview không đi qua «App», nên chưa có container', 'Preview không hỗ trợ SwiftData', 'Thiếu mạng'], c: 0, w: 'Phải tự gắn «.modelContainer» cho preview.' },
    { q: 'Kho mẫu nên nằm ở đâu?', a: ['«default.store»', 'Trong bộ nhớ', 'iCloud'], c: 1, w: 'Mỗi lần mở là như mới, và không lẫn với dữ liệu thật.' },
    { q: 'Màn hình chi tiết nhận «let comic: Comic». Trong preview viết thẳng «Comic(title: "Conan", price: 5)» mà không có container thì sao?', a: ['Luôn an toàn, vì chỉ là một object', 'Dễ hỏng, nhất là khi model có quan hệ. Tạo container mẫu rồi «insert» trước', 'Lỗi biên dịch'], c: 1, w: 'Model được thiết kế để sống trong một context. Kho trong bộ nhớ tạo rất nhanh, nên cứ gắn cho chắc.' }]
});
