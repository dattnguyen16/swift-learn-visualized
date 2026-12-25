part('Cùng SwiftUI',
{
  id: 'query', name: '@Query', sum: 'Danh sách trên màn hình luôn khớp với dữ liệu mà bạn không phải tự làm mới.',
  steps: [
    { t: 'Kệ trưng bày tự cập nhật', s: '@Query', g: 'k', d: [`
Bạn có thể tự «fetch» rồi cất kết quả vào «@State». Cách này chạy được cho tới khi có nơi khác thêm một cuốn, và từ đó bạn phải nhớ tải lại ở **mọi nơi** có thể làm dữ liệu đổi. Quên một nơi là màn hình hiện dữ liệu cũ.

**@Query** lo việc đó giúp bạn. Nó đọc dữ liệu từ context trong environment rồi giao cho View như một mảng bình thường. Mỗi khi có thêm, sửa, xoá, nó đọc lại và SwiftUI vẽ lại màn hình.`, swift({ title: 'Màn hình danh sách', lib: 1 })`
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
Trong đoạn trên, nút bấm chỉ gọi «insert», không có dòng nào bảo danh sách vẽ lại. «List» cũng dùng thẳng được «comics», vì mọi «@Model» đều là «Identifiable».

~ Khách nhìn vào kệ trưng bày. Bạn đặt thêm một cuốn ở quầy thì trên kệ cũng tự có thêm cuốn đó.`],
      v: ['shelf', { title: 'Ai đổi dữ liệu thì màn hình cũng biết', mode: 'live' }] },
    { t: 'Lọc và sắp xếp', s: 'filter, sort', g: 'm', d: [`
Tham số của «@Query» giống hệt «FetchDescriptor», và bạn chọn cách ngắn nhất mà vẫn đủ dùng:

- «@Query(sort: \\Comic.title)» khi chỉ có một tiêu chí.
- «@Query(filter:sort:order:)» khi cần thêm điều kiện và chiều.
- «@Query(một FetchDescriptor)» khi cần «fetchLimit» và những phần khác.`, swift({ title: 'Ba cách khai báo', lib: 1 })`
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
}`, `
Bạn nên để kho sắp và lọc, đừng viết «comics.sorted { … }» trong «body». «body» chạy lại rất nhiều lần, mà lần nào cũng phải sắp xếp lại từ đầu.`] },
    { t: 'Dữ liệu trống và lỗi', s: 'Trống và lỗi', g: 'm', d: [`
Lần đầu mở app, danh sách chưa có gì. Bạn đừng để người dùng nhìn một màn hình trắng, hãy dùng «ContentUnavailableView».

«@Query» cũng **không ném lỗi**. Khi đọc hỏng, bạn chỉ nhận được mảng rỗng, còn lỗi thì nằm ở «_comics.fetchError».`, swift({ title: 'Đủ ba trường hợp', lib: 1 })`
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
        { name: 'Có dữ liệu', s: { r: ['Conan', 'Doraemon', 'Shin'] }, n: 'Mảng có phần tử thì bạn vẽ danh sách như thường.' },
        { name: 'Trống', s: { r: ['Chưa có truyện'] , e: 1 }, n: '«comics.isEmpty» là «true» còn «fetchError» là «nil». Bạn nên chỉ cho người dùng việc cần làm.' },
        { name: 'Lỗi', s: { r: ['Không đọc được'], e: 2 }, n: 'Vẫn là mảng rỗng, nhưng «fetchError» khác «nil». Nếu chỉ kiểm tra «isEmpty», bạn sẽ báo nhầm là chưa có gì.' }] }] },
    { t: 'Dùng ở đâu, và giá phải trả', s: 'Dùng ở đâu', g: 'c', d: [`
«@Query» tiện, nhưng có vài giới hạn bạn nên biết:

- Nó **chỉ dùng được trong View**. Ở nơi khác, bạn dùng «fetch», hoặc «ResultsObserver» ở chương 22.
- Nó chạy trên **main actor**, tức là cùng chỗ với giao diện, nên lấy cả chục nghìn mục là màn hình khựng lại. Danh sách dài thì bạn thêm «fetchLimit», còn chỉ cần con số thì dùng «fetchCount» như ở chương 7.
- Thay đổi nào cũng có thể khiến query đọc lại. Màn hình lớn có tới năm query thì nên tách thành các View nhỏ, mỗi View một query.

Khi phân vân, bạn nhớ rằng «@Query» dành cho lúc cần **luôn thấy** những cuốn này trên màn hình, còn «fetch» dành cho lúc cần biết **ngay bây giờ** có những cuốn nào.`, apple('documentation/swiftdata/query', 'Query', 'videos/play/wwdc2026/275/', 'WWDC26: Add persistence with SwiftData')],
      v: ['sorter', { title: 'Query hay fetch?', ask: 'Việc này có nên dùng @Query không?', yes: '@Query', no: 'fetch', items: [
        { txt: 'Danh sách truyện trên màn hình chính', yes: true, why: 'Danh sách cần luôn mới và nằm trong View.' },
        { txt: 'Xuất toàn bộ phiếu thuê ra tệp CSV', yes: false, why: 'Việc này làm một lần rồi thôi, và nên chạy ở nền.' },
        { txt: 'Kiểm tra cuốn này đã có chưa trước khi thêm', yes: false, why: 'Bạn chỉ cần hỏi một lần lúc bấm nút.' },
        { txt: 'Năm khách mới nhất ở đầu trang', yes: true, why: 'Nằm trong View, và bạn thêm «fetchLimit = 5».' }] }] }],
  quiz: [
    { q: 'Sau khi «context.insert(…)», bạn phải làm gì để danh sách «@Query» có cuốn mới?', a: ['Gọi «reload()»', 'Gán lại mảng', 'Không phải làm gì'], c: 2, w: '«@Query» theo dõi context nên tự cập nhật.' },
    { q: 'Khi query đọc hỏng thì «comics» là gì?', a: ['App dừng', 'Mảng rỗng, lỗi nằm ở «_comics.fetchError»', '«nil»'], c: 1, w: 'Vì vậy khi hiện thông báo, bạn phải phân biệt giữa “trống” và “lỗi”.' },
    { q: 'Trong một class không phải View thì đọc dữ liệu bằng gì?', a: ['«@Query»', '«context.fetch»', '«@State»'], c: 1, w: '«@Query» cần environment của SwiftUI mới chạy được.' },
    { q: 'Bấm nút “Đã trả”, app cần tìm phiếu đang mở của khách để đóng lại. Dùng gì?', a: ['«@Query» trong View', '«context.fetch» ngay trong hàm của nút', '«ResultsObserver»'], c: 1, w: 'Bạn chỉ cần hỏi một lần đúng lúc bấm nút, còn «@Query» dành cho dữ liệu phải hiện liên tục.' }]
},
{
  id: 'query-dong', name: 'Query thay đổi được', sum: 'Làm ô tìm kiếm, đổi cách sắp xếp, và chia danh sách thành mục.',
  steps: [
    { t: 'Điều kiện không đọc được @State', s: 'Vấn đề', g: 'v', d: [`
Khi muốn lọc theo chữ người dùng gõ, cách viết đầu tiên ai cũng nghĩ tới lại không biên dịch được:`, swift({ title: 'Không được', lib: 1, bad: "instance member 'search' cannot be used" })`
struct ShopView: View {
    @State private var search = ""
    @Query(filter: #Predicate<Comic> {
        $0.title.contains(search)
    }) private var comics: [Comic]

    var body: some View {
        List(comics) { Text($0.title) }
    }
}`, `
Lý do là tham số của «@Query» được tính lúc View **đang được tạo**, khi đó «search» chưa sẵn sàng để đọc.

~ Phiếu yêu cầu phải viết xong **trước khi** đưa cho người coi kho, mà lúc viết phiếu thì khách còn chưa nói muốn tìm gì.

Để giải quyết, bạn tách danh sách thành một View con, rồi **truyền chữ cần tìm qua «init»**.`] },
    { t: 'Tạo Query trong init', s: 'Query trong init', g: 'm', d: [`
View cha giữ ô tìm kiếm, còn View con nhận chữ và dựng query từ đó. Mỗi lần người dùng gõ, SwiftUI tạo lại View con với một query mới. Nghe thì tốn kém, nhưng View chỉ là một bản mô tả nhẹ, tạo lại bao nhiêu lần cũng không sao.`, swift({ title: 'Cha giữ chữ, con giữ query', lib: 1 })`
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
Trong «init», «_comics» có gạch dưới chính là cái «Query», còn «comics» là mảng kết quả của nó.`],
      v: ['shelf', { title: 'Gõ để tìm', mode: 'search' }] },
    { t: 'Chia mục', s: 'sectionBy', g: 'm', d: [`
**Từ iOS 27**, «sectionBy» chia sẵn kết quả thành từng mục theo một thuộc tính. Bạn khai báo kiểu «SectionedResults», và mỗi phần tử của nó là một mục có «title» cùng các cuốn bên trong.`, swift({ title: 'Danh sách theo kệ', lib: 1 })`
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
Trên iOS cũ hơn, bạn phải tự chia bằng Swift với «Dictionary(grouping: comics, by: \\.shelf)» rồi tự sắp xếp các khoá.

! Thuộc tính dùng để chia mục phải là stored property, vì việc chia được làm ngay trong kho.`, apple('documentation/swiftdata/query', 'Query', 'videos/play/wwdc2026/274/', 'WWDC26: What’s new in SwiftData')],
      v: ['tabs', { title: 'Cùng năm cuốn', tabs: [
        { name: 'Không chia', s: { g: [['Tất cả', ['Conan', 'Dora', 'Kinda', 'Shin', 'Tý']]] }, n: '«sort: \\.title» cho ra một danh sách dài xếp theo tên.' },
        { name: 'Theo kệ', s: { g: [['Hài', ['Dora', 'Shin', 'Tý']], ['Trinh thám', ['Conan', 'Kinda']]] }, n: '«sectionBy: \\.shelf» chia mỗi kệ thành một mục, bên trong vẫn xếp theo tên.' }] }] }],
  quiz: [
    { q: 'Vì sao «@Query» không đọc được «@State» cùng view?', a: ['SwiftData không hỗ trợ chữ', 'Nó được tạo cùng lúc với view, khi «@State» chưa sẵn sàng', 'Phải thêm «public»'], c: 1, w: 'Vì vậy bạn mới cần một View con nhận giá trị qua «init».' },
    { q: '«_comics» trong «init» là gì?', a: ['Mảng kết quả', 'Chính cái «Query» để thay bằng query khác', 'Một biến riêng'], c: 1, w: 'Property wrapper nào cũng có phần gốc mang tên có gạch dưới.' },
    { q: 'App còn hỗ trợ iOS 18 mà muốn chia mục thì làm thế nào?', a: ['Dùng «sectionBy»', '«Dictionary(grouping:by:)» trên kết quả', 'Không làm được'], c: 1, w: '«sectionBy» chỉ có từ iOS 27.' },
    { q: 'Thay vì view con, có người giữ «@Query» lấy hết rồi viết «comics.filter { $0.title.contains(search) }» trong «body». Khi nào cách này ổn?', a: ['Không bao giờ', 'Khi danh sách ngắn, chỉ vài trăm cuốn', 'Khi có hàng chục nghìn cuốn'], c: 1, w: 'Danh sách ngắn thì cách này gọn và vẫn nhanh. Danh sách dài thì phải để kho lọc, nếu không mỗi lần gõ một chữ là phải duyệt lại tất cả.' }]
},
{
  id: 'sua', name: 'Sửa trên màn hình', sum: 'Form sửa trực tiếp, form có nút Huỷ, xoá, và hoàn tác.',
  steps: [
    { t: 'Sửa trực tiếp với @Bindable', s: '@Bindable', g: 'm', d: [`
«TextField» và «Stepper» đều cần một binding. Vì model đã là «Observable», bạn chỉ cần thêm **@Bindable** là lấy được binding bằng dấu «$».`, swift({ title: 'Màn hình sửa', lib: 1 })`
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
Người dùng gõ tới đâu, model đổi tới đó, danh sách phía sau cũng đổi theo, còn autosave lo phần ghi xuống đĩa.

Với những nội dung sửa đi sửa lại như ghi chú, bạn không cần nút Lưu, người dùng iPhone đã quen như vậy. Còn với những gì quan trọng như số tiền thì nên có nút Huỷ, cách làm nằm ở bước 3.`],
      v: ['tabs', { title: 'Gõ thêm một chữ', tabs: [
        { name: 'Trước', s: { f: 'Cona', m: 'Cona', l: 'Cona' }, n: 'Form, model và danh sách đang có cùng một giá trị.' },
        { name: 'Gõ n', s: { f: 'Conan', m: 'Conan', l: 'Conan' }, n: '«$comic.title» ghi thẳng vào model. Danh sách cũng theo dõi model đó nên đổi ngay.' }] }] },
    { t: 'Thêm mới: nháp trước, insert sau', s: 'Form thêm mới', g: 'm', d: [`
Với màn hình thêm mới, bạn đừng «insert» ngay lúc vừa mở form. Nếu người dùng bấm Huỷ, trong kho sẽ còn lại một cuốn trống.

Thay vào đó, bạn giữ phần đang gõ trong «@State», và chỉ tạo model khi họ bấm Lưu.`, swift({ title: 'Màn hình thêm', lib: 1 })`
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
«@Bindable» sửa thẳng vào bản gốc, nên tới lúc bấm Huỷ thì đã muộn. Cách gọn nhất là mở **một context riêng** cho form và tắt autosave của nó. Người dùng bấm Lưu thì bạn gọi «save()», còn bấm Huỷ thì bỏ cả context đi.`, swift({ run: 'Danh sách: Conan\nSau khi lưu: Conan tập 2' })`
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
~ Bạn chép phiếu ra một tờ nháp để sửa. Ưng thì dán đè lên sổ, không ưng thì vò tờ nháp bỏ đi.

! Bạn truyền sang form **mã** của model chứ không phải object. Mỗi object thuộc về context đã tạo ra nó, không dùng chung giữa hai context được.`],
      v: ['tabs', { title: 'Tờ nháp', tabs: [
        { name: 'Mở form', s: { l: 'Conan', d: 'Conan' }, n: 'Context riêng đọc cùng một cuốn từ kho.' },
        { name: 'Đang sửa', s: { l: 'Conan', d: 'Conan 2' }, n: 'Chỉ tờ nháp thay đổi, còn danh sách vẫn như cũ.' },
        { name: 'Huỷ', s: { l: 'Conan', d: '' }, n: 'Bỏ context riêng đi là xong, không có gì phải dọn.' },
        { name: 'Lưu', s: { l: 'Conan 2', d: 'Conan 2', w: 1 }, n: '«draft.save()» ghi xuống kho, «@Query» của danh sách tự cập nhật.' }] }] },
    { t: 'Vuốt để xoá', s: 'Vuốt để xoá', g: 'm', d: [`
«onDelete» đưa cho bạn **vị trí** trong danh sách. Từ vị trí, bạn tìm ra model rồi gọi «delete».`, swift({ title: 'Xoá trong List', lib: 1 })`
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
Khi xoá nhiều vị trí cùng lúc, bạn phải lấy **hết các model ra trước** rồi mới xoá. Nếu vừa xoá vừa tra vị trí, thì xoá xong cuốn đầu tiên, các vị trí còn lại đã lệch.

Ngoài ra, «offsets» chỉ khớp với đúng mảng đang hiện. Nếu bạn còn lọc thêm bằng Swift trước khi hiện, thì phải tra vị trí trong **mảng đã lọc** chứ không phải trong «comics».`] },
    { t: 'Hoàn tác', s: 'Hoàn tác', g: 'm', d: [`
Khi context có một «UndoManager», SwiftData tự ghi lại các thao tác. Trong app, bạn chỉ cần viết «.modelContainer(for: Comic.self, isUndoEnabled: true)». Từ đó người dùng lắc máy, vuốt ba ngón hoặc nhấn Command-Z đều hoàn tác được.`, swift({ run: '7\n5\n7' })`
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
Trong ví dụ, «processPendingChanges()» bắt context ghi nhận ngay để ta thử được. Ở app thật, việc đó tự xảy ra sau mỗi lần chạm, và mọi thay đổi trong một lần chạm được hoàn tác cùng nhau.

! Đừng nhầm với «rollback()». Hàm này bỏ **mọi** thay đổi chưa lưu, còn hoàn tác thì lùi **từng bước**.`, apple('documentation/swiftdata/modelcontext/undomanager', 'undoManager', 'videos/play/wwdc2023/10154/', 'WWDC23: Build an app with SwiftData')] }],
  quiz: [
    { q: 'Form thêm mới mà «insert» ngay lúc mở thì có vấn đề gì?', a: ['Chạy chậm', 'Bấm Huỷ rồi mà vẫn còn một cuốn trống trong kho', 'Không gõ được'], c: 1, w: 'Bạn giữ bản nháp trong «@State», tới khi bấm Lưu mới «insert».' },
    { q: 'Muốn sửa mà có nút Huỷ thì nên làm gì?', a: ['«rollback()» trên context chính', 'Dùng context riêng, tắt autosave', 'Xoá rồi thêm lại'], c: 1, w: 'Gọi «rollback()» trên context chính sẽ bỏ luôn cả những thay đổi khác chưa lưu.' },
    { q: 'Khi cần làm việc ở một context khác, bạn truyền gì sang?', a: ['Chính object model', '«persistentModelID»', 'Vị trí trong mảng'], c: 1, w: 'Context bên kia dùng mã đó để lấy ra bản của riêng nó.' },
    { q: '«@Bindable» để làm gì?', a: ['Lưu xuống đĩa', 'Tạo binding «$» tới thuộc tính của model', 'Tạo context mới'], c: 1, w: 'Nhờ đó «TextField» ghi được thẳng vào model.' }]
},
{
  id: 'xem-truoc', name: 'Preview và dữ liệu mẫu', sum: 'Xem trước màn hình bằng dữ liệu giả, không đụng tới dữ liệu thật.',
  steps: [
    { t: 'Vì sao preview hay hỏng', s: 'Vấn đề', g: 'v', d: [`
Preview chạy riêng màn hình đó và **không đi qua** «App» của bạn, nên không ai gắn «.modelContainer» cho nó. Kết quả là danh sách trống trơn, còn thêm vào thì lỗi.

Vì vậy preview cần có:

- Một container **trong bộ nhớ**.
- Vài cuốn truyện làm **dữ liệu mẫu**.

Dữ liệu mẫu mà đẹp quá thì không giúp được gì. Bạn nên cố ý chọn những trường hợp gây khó, như tên dài ba dòng, giá 0 đồng, hết hàng, không có ảnh bìa, vì lỗi bố cục thường lộ ra ở đó.`],
      v: ['tabs', { title: 'Cùng một ShopView', tabs: [
        { name: 'Chạy app', s: { a: 1, r: ['Conan', 'Shin'] }, n: '«App» gắn kho cho mọi màn hình.' },
        { name: 'Preview trơ trọi', s: { r: [] }, n: 'Preview không có kho nên danh sách trống trơn.' },
        { name: 'Preview có kho mẫu', s: { m: 1, r: ['Conan', 'Tên rất dài…'] }, n: 'Bạn tự gắn một kho trong bộ nhớ có sẵn dữ liệu.' }] }] },
    { t: 'Kho mẫu dùng lại được', s: 'Kho mẫu', g: 'm', d: [`
Bạn viết kho mẫu ở một nơi rồi cho mọi preview dùng chung. «mainContext» trong đoạn dưới là context gắn với main actor, cũng chính là context mà «@Query» dùng.`, swift({ title: 'Kho mẫu và một preview', lib: 1 })`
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
Dùng «fatalError» ở đây chấp nhận được, vì đoạn này chỉ chạy khi bạn đang phát triển app. Nếu đặt nó trong thư mục **Preview Content**, Xcode sẽ không đóng gói nó vào bản phát hành.`] },
    { t: 'PreviewModifier: gọn hơn', s: 'PreviewModifier', g: 'm', d: [`
**Từ iOS 18**, «PreviewModifier» tạo dữ liệu mẫu **một lần** rồi dùng cho nhiều preview, nên chuyển qua lại giữa chúng nhanh hơn.`, swift({ title: 'Dữ liệu mẫu thành một trait', lib: 1 })`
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
Còn «@Previewable» cho phép viết «@Query» ngay trong preview, tiện khi màn hình cần xem chỉ nhận **một** model.`, apple('documentation/swiftui/previewmodifier', 'PreviewModifier', 'videos/play/wwdc2024/10137/', 'WWDC24: What’s new in SwiftData')] }],
  quiz: [
    { q: 'Vì sao app chạy đúng mà preview lại trống?', a: ['Preview không đi qua «App», nên chưa có container', 'Preview không hỗ trợ SwiftData', 'Thiếu mạng'], c: 0, w: 'Bạn phải tự gắn «.modelContainer» cho preview.' },
    { q: 'Kho mẫu nên nằm ở đâu?', a: ['«default.store»', 'Trong bộ nhớ', 'iCloud'], c: 1, w: 'Mỗi lần mở là một kho mới, và không lẫn với dữ liệu thật.' },
    { q: 'Màn hình chi tiết nhận «let comic: Comic». Trong preview, nếu bạn viết thẳng «Comic(title: "Conan", price: 5)» mà không có container thì sao?', a: ['Luôn an toàn, vì chỉ là một object', 'Dễ hỏng, nhất là khi model có quan hệ. Tạo container mẫu rồi «insert» trước', 'Lỗi biên dịch'], c: 1, w: 'Model được thiết kế để sống trong một context. Tạo kho trong bộ nhớ rất nhanh, nên bạn cứ gắn vào cho chắc.' }]
});
