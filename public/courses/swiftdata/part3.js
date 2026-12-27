part('Dùng với SwiftUI',
{
  id: 'query', name: '@Query', sum: 'Đưa dữ liệu lên danh sách, và để màn hình tự cập nhật mỗi khi dữ liệu đổi.',
  steps: [
    { t: '@Query tự cập nhật màn hình', s: '@Query', g: 'k', d: [`
Bạn có thể tự «fetch» rồi cất kết quả vào «@State». Cách này chạy được cho tới khi có nơi khác thêm một cuốn. Từ đó, bạn phải nhớ đọc lại ở **mọi nơi** có thể làm dữ liệu đổi, quên một nơi là màn hình hiện dữ liệu cũ.

**@Query** lo việc đó giúp bạn. Nó đọc dữ liệu qua context trong environment rồi giao cho View như một mảng bình thường. Mỗi khi có mục được thêm, sửa hay xoá, nó cập nhật mảng và SwiftUI vẽ lại màn hình.`, swift({ title: 'Màn hình danh sách', lib: 1 })`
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
Nút bấm ở trên chỉ gọi «insert», không có dòng nào bảo danh sách vẽ lại. «List» dùng thẳng được «comics», vì mọi «@Model» đều có sẵn «id» của riêng nó.

~ Giống tấm bảng ghi truyện đang có ở cửa tiệm, mà có người đứng sẵn đó sửa bảng ngay khi trên kệ thay đổi. Bạn không phải nhắc.`],
      v: ['shelf', { title: 'Ai đổi dữ liệu thì màn hình cũng biết', mode: 'live' }] },
    { t: 'Lọc và sắp xếp trong @Query', s: 'filter, sort', g: 'm', d: [`
«@Query» nhận những tham số giống như «FetchDescriptor». Bạn chọn cách viết ngắn nhất mà vẫn đủ dùng:

- «@Query(sort: \\Comic.title)» khi chỉ có một tiêu chí.
- «@Query(filter:sort:order:)» khi cần thêm điều kiện và chiều sắp xếp.
- «@Query(descriptor)» với một «FetchDescriptor» viết sẵn, khi cần «fetchLimit» hay những phần khác.`, swift({ title: 'Ba cách khai báo', lib: 1 })`
struct ShelfView: View {
    // còn hàng, đắt trước
    @Query(filter: #Predicate<Comic> { $0.stock > 0 },
           sort: \Comic.price, order: .reverse)
    private var available: [Comic]

    // hai tiêu chí sắp xếp, có hiệu ứng khi danh sách đổi
    @Query(sort: [SortDescriptor(\Comic.price),
                  SortDescriptor(\Comic.title)],
           animation: .default)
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
Tham số «animation» làm cho dòng mới trượt vào và dòng bị xoá mờ đi, thay vì nhảy cái rụp.

! Bạn nên để kho sắp xếp và lọc, đừng viết «comics.sorted { … }» trong «body». «body» chạy lại rất nhiều lần, và lần nào cũng phải sắp xếp lại từ đầu.`] },
    { t: 'Khi danh sách trống hoặc đọc lỗi', s: 'Trống và lỗi', g: 'm', d: [`
Lần đầu mở app, danh sách chưa có gì. Thay vì để người dùng nhìn một màn hình trắng, bạn dùng «ContentUnavailableView» để nói cho họ biết phải làm gì tiếp.

Có một điểm dễ bỏ sót là «@Query» **không ném lỗi**. Khi đọc hỏng, bạn vẫn nhận được một mảng rỗng, còn lỗi thì nằm ở «_comics.fetchError».`, swift({ title: 'Đủ ba trường hợp', lib: 1 })`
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
        { name: 'Trống', s: { r: ['Chưa có truyện'] , e: 1 }, n: '«comics.isEmpty» là «true» còn «fetchError» là «nil». Đây là lúc chỉ cho người dùng cách thêm cuốn đầu tiên.' },
        { name: 'Lỗi', s: { r: ['Không đọc được'], e: 2 }, n: 'Vẫn là mảng rỗng, nhưng «fetchError» khác «nil». Nếu chỉ kiểm tra «isEmpty», bạn sẽ báo nhầm là chưa có gì.' }] }] },
    { t: 'Khi nào dùng @Query, khi nào dùng fetch', s: '@Query hay fetch', g: 'c', d: [`
«@Query» tiện, nhưng có vài giới hạn bạn nên biết:

- Nó **chỉ dùng được trong View**. Ở nơi khác, bạn dùng «fetch», hoặc «ResultsObserver» ở chương 23.
- Nó đọc dữ liệu trên **main thread**, luồng đang vẽ giao diện, nên lấy cả chục nghìn mục là màn hình khựng lại. Danh sách dài thì bạn thêm «fetchLimit», còn chỉ cần con số thì dùng «fetchCount» như ở chương 7.
- Thay đổi nào cũng có thể khiến nó đọc lại. Màn hình có tới năm «@Query» thì nên tách thành các View nhỏ, mỗi View một query.

Khi phân vân, bạn nhớ rằng «@Query» dành cho lúc màn hình cần **luôn hiện** đúng dữ liệu mới nhất, còn «fetch» dành cho lúc code cần hỏi **một lần** rồi thôi.`, apple('documentation/swiftdata/query', 'Query', 'videos/play/wwdc2026/275/', 'WWDC26: Add persistence with SwiftData')],
      v: ['sorter', { title: '@Query hay fetch?', ask: 'Việc này có nên dùng @Query không?', yes: '@Query', no: 'fetch', items: [
        { txt: 'Danh sách truyện trên màn hình chính', yes: true, why: 'Danh sách cần luôn mới và nằm trong View.' },
        { txt: 'Xuất toàn bộ phiếu thuê ra tệp CSV', yes: false, why: 'Việc này làm một lần rồi thôi, và nên chạy ở nền.' },
        { txt: 'Kiểm tra cuốn này đã có chưa trước khi thêm', yes: false, why: 'Bạn chỉ cần hỏi một lần lúc bấm nút.' },
        { txt: 'Năm khách mới nhất ở đầu trang', yes: true, why: 'Nó nằm trong View và phải luôn mới. Bạn thêm «fetchLimit = 5».' }] }] }],
  quiz: [
    { q: 'Sau khi «context.insert(…)», bạn phải làm gì để danh sách «@Query» có cuốn mới?', a: ['Gọi «reload()» trên query', 'Gán lại mảng «comics»', 'Không phải làm gì'], c: 2, w: '«@Query» theo dõi context nên tự cập nhật, kể cả khi bạn chưa «save()».' },
    { q: 'Màn hình báo “Chưa có truyện nào”, trong khi người dùng chắc chắn đã thêm hàng trăm cuốn. Bạn kiểm tra gì trước?', a: ['«_comics.fetchError» xem có lỗi đọc không', 'Màn hình có đang dùng quá nhiều «@State» không', 'Máy của người dùng có đang mất mạng không'], c: 0, w: '«@Query» không ném lỗi. Đọc hỏng thì nó vẫn cho ra mảng rỗng, nên bạn phải tự phân biệt giữa “trống” và “đọc lỗi”.' },
    { q: 'Trong một class không phải View thì đọc dữ liệu bằng gì?', a: ['«@Query», khai báo như trong View', '«fetch» trên một context', '«@State» rồi tự gán giá trị'], c: 1, w: '«@Query» cần environment của SwiftUI mới chạy được.' },
    { q: 'Bấm nút “Đã trả”, app cần tìm phiếu đang mở của khách để đóng lại. Dùng gì là hợp nhất?', a: ['Một «@Query» khai báo sẵn trong View', '«context.fetch» trong hàm của nút', 'Một «ResultsObserver» chạy suốt'], c: 1, w: 'Bạn chỉ cần hỏi một lần đúng lúc bấm nút, còn «@Query» dành cho dữ liệu phải hiện liên tục.' }]
},
{
  id: 'query-dong', name: 'Tìm kiếm và chia mục', sum: 'Làm ô tìm kiếm, cho người dùng đổi cách sắp xếp, và chia danh sách thành từng mục.',
  steps: [
    { t: '@Query không đọc được @State', s: 'Khi điều kiện đổi', g: 'v', d: [`
Muốn lọc theo chữ người dùng gõ, cách viết đầu tiên ai cũng nghĩ tới lại không biên dịch được:`, swift({ title: 'Không được', lib: 1, bad: "instance member 'search' cannot be used" })`
struct ShopView: View {
    @State private var search = ""
    @Query(filter: #Predicate<Comic> {
        $0.title.contains(search)
    }) private var comics: [Comic]

    var body: some View {
        List(comics) { Text($0.title) }
    }
}`, `
Lý do là tham số của «@Query» được tính lúc View **đang được tạo**. Khi đó các thuộc tính của View chưa có đủ giá trị, nên Swift không cho thuộc tính này đọc thuộc tính kia.

~ Phiếu yêu cầu phải viết xong **trước khi** đưa cho người giữ kho, mà lúc viết phiếu thì khách còn chưa nói muốn tìm gì.

Để giải quyết, bạn tách danh sách thành một View con, rồi **truyền chữ cần tìm qua «init»**. Lúc View con được tạo thì chữ đã có sẵn.`] },
    { t: 'Tạo @Query trong init', s: 'Query trong init', g: 'm', d: [`
View cha giữ ô tìm kiếm, còn View con nhận chữ và dựng query từ đó. Mỗi lần người dùng gõ, SwiftUI tạo lại View con với một query mới. Nghe thì tốn kém, nhưng View chỉ là một bản mô tả nhẹ, tạo lại nhiều lần cũng không sao.`, swift({ title: 'Cha giữ chữ, con giữ query', lib: 1 })`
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
Trong «init», «_comics» (có gạch dưới) là chính «Query» đứng sau thuộc tính, còn «comics» là mảng kết quả. Bạn gán vào «_comics» để thay cả query.

Phần «search.isEmpty ||» làm cho ô tìm kiếm trống thì hiện tất cả, giống cách đưa công tắc vào điều kiện ở chương 6.`],
      v: ['shelf', { title: 'Gõ để tìm', mode: 'search' }] },
    { t: 'Chia danh sách thành mục', s: 'sectionBy', g: 'm', d: [`
**Từ iOS 27**, «sectionBy» chia sẵn kết quả thành từng mục theo một thuộc tính. Bạn khai báo kiểu «SectionedResults», mỗi phần tử của nó là một mục có «title» cùng các cuốn bên trong.`, swift({ title: 'Danh sách theo kệ', lib: 1 })`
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
Trên iOS cũ hơn, bạn tự chia bằng Swift với «Dictionary(grouping: comics, by: \\.shelf)» rồi tự sắp xếp các khoá. Bài tập cuối chương có làm cách này.

! Thuộc tính dùng để chia mục phải là stored property, vì việc chia được làm ngay trong kho.`, apple('documentation/swiftdata/query', 'Query', 'videos/play/wwdc2026/274/', 'WWDC26: What’s new in SwiftData')],
      v: ['tabs', { title: 'Cùng năm cuốn', tabs: [
        { name: 'Không chia', s: { g: [['Tất cả', ['Conan', 'Dora', 'Kinda', 'Shin', 'Tý']]] }, n: '«sort: \\.title» cho ra một danh sách dài xếp theo tên.' },
        { name: 'Theo kệ', s: { g: [['Hài', ['Dora', 'Shin', 'Tý']], ['Trinh thám', ['Conan', 'Kinda']]] }, n: '«sectionBy: \\.shelf» chia mỗi kệ thành một mục, bên trong vẫn xếp theo tên.' }] }] }],
  quiz: [
    { q: 'Vì sao «@Query» không đọc được «@State» của cùng một View?', a: ['SwiftData không lọc được theo chữ người dùng gõ', 'Nó được tạo khi các thuộc tính chưa có đủ giá trị', '«@State» phải khai báo «public» thì query mới thấy được'], c: 1, w: 'Vì vậy bạn cần một View con nhận giá trị qua «init».' },
    { q: '«_comics» trong «init» là gì?', a: ['Mảng kết quả mà «comics» đang giữ', 'Chính «Query» đứng sau thuộc tính', 'Một biến riêng do bạn tự khai báo'], c: 1, w: 'Property wrapper nào cũng có phần gốc mang tên có gạch dưới.' },
    { q: 'App còn hỗ trợ iOS 18 mà muốn chia mục thì làm thế nào?', a: ['«sectionBy» vẫn dùng được như thường', '«Dictionary(grouping:by:)» trên kết quả', 'Không có cách nào, phải chờ iOS 27'], c: 1, w: '«sectionBy» chỉ có từ iOS 27.' },
    { q: 'Thay vì View con, có người giữ «@Query» lấy hết rồi viết «comics.filter { $0.title.contains(search) }» trong «body». Khi nào cách này ổn?', a: ['Không bao giờ ổn, vì «body» không lọc được mảng', 'Khi danh sách ngắn, chỉ vài trăm cuốn', 'Khi có hàng chục nghìn cuốn cần lọc'], c: 1, w: 'Danh sách ngắn thì cách này gọn và vẫn nhanh. Danh sách dài thì phải để kho lọc, nếu không mỗi lần gõ một chữ là phải duyệt lại tất cả.' }]
},
{
  id: 'sua', name: 'Màn hình thêm, sửa, xoá', sum: 'Form sửa trực tiếp, form có nút Huỷ, xoá có hỏi lại, và hoàn tác.',
  steps: [
    { t: 'Sửa trực tiếp với @Bindable', s: '@Bindable', g: 'm', d: [`
«TextField» và «Stepper» cần một binding để ghi giá trị trở lại. Với một model, bạn khai báo thuộc tính bằng **@Bindable** là lấy được binding qua dấu «$».`, swift({ title: 'Màn hình sửa', lib: 1 })`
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
Người dùng gõ tới đâu, model đổi tới đó, danh sách phía sau cũng đổi theo, còn autosave lo phần ghi xuống kho.

Nếu View chỉ đọc mà không sửa, bạn khai báo «let comic: Comic» là đủ. Model đã là «Observable» nên View vẫn tự vẽ lại khi cuốn đó đổi, chỉ khi cần dấu «$» mới phải thêm «@Bindable».

Cách này hợp với nội dung hay sửa đi sửa lại như ghi chú, người dùng iPhone đã quen không có nút Lưu. Còn với những gì quan trọng như số tiền thì nên có nút Huỷ, bước 3 sẽ làm.`],
      v: ['tabs', { title: 'Gõ thêm một chữ', tabs: [
        { name: 'Trước', s: { f: 'Cona', m: 'Cona', l: 'Cona' }, n: 'Form, model và danh sách đang có cùng một giá trị.' },
        { name: 'Gõ n', s: { f: 'Conan', m: 'Conan', l: 'Conan' }, n: '«$comic.title» ghi thẳng vào model. Danh sách cũng theo dõi model đó nên đổi ngay.' }] }] },
    { t: 'Màn hình thêm mới', s: 'Form thêm mới', g: 'm', d: [`
Với màn hình thêm mới, nhiều người tạo sẵn một «Comic» rỗng, «insert» luôn rồi cho người dùng điền vào. Làm vậy thì khi họ bấm Huỷ, trong kho sẽ còn lại một cuốn trống.

Cách đúng là giữ những gì đang gõ trong «@State», và chỉ tạo model khi họ bấm Lưu.`, swift({ title: 'Màn hình thêm', lib: 1 })`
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
    { t: 'Màn hình sửa có nút Huỷ', s: 'Sửa có nút Huỷ', g: 'm', d: [`
«@Bindable» sửa thẳng vào model, nên tới lúc bấm Huỷ thì đã muộn. Bạn dùng lại cách của màn hình thêm mới: lúc mở form thì **chép giá trị hiện tại vào «@State»**, và chỉ gán ngược lại cho model khi người dùng bấm Lưu.

Nhờ vậy, một form làm được cả hai việc. «comic» là «nil» thì thêm mới, còn không thì sửa cuốn đó.`, swift({ title: 'Một form cho cả thêm và sửa', lib: 1 })`
struct ComicEditor: View {
    let comic: Comic?          // nil: thêm mới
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
            .navigationTitle(comic == nil ? "Thêm" : "Sửa")
            .toolbar {
                ToolbarItem(placement: .cancellationAction) {
                    Button("Huỷ") { dismiss() }
                }
                ToolbarItem(placement: .confirmationAction) {
                    Button("Lưu", action: save)
                        .disabled(title.isEmpty)
                }
            }
            .onAppear {
                guard let comic else { return }
                title = comic.title
                price = comic.price
            }
        }
    }

    private func save() {
        if let comic {
            comic.title = title
            comic.price = price
        } else {
            context.insert(Comic(title: title, price: price))
        }
        dismiss()
    }
}`, `
~ Bạn chép phiếu ra một tờ nháp để sửa. Ưng thì chép lại vào sổ, không ưng thì bỏ tờ nháp đi.

Khi form có rất nhiều ô, hoặc cho thêm bớt cả phiếu thuê ngay trong đó, chép từng thuộc tính sẽ rất mệt. Lúc đó bạn mở **một context riêng** cho form và tắt autosave của nó. Bấm Lưu thì gọi «save()» trên context đó, còn bấm Huỷ thì bỏ nó đi. Bài tập cuối chương làm theo cách này.`],
      v: ['tabs', { title: 'Sửa tên một cuốn', tabs: [
        { name: 'Mở form', s: { l: 'Conan', d: 'Conan' }, n: 'Form chép tên hiện tại vào «@State».' },
        { name: 'Đang gõ', s: { l: 'Conan', d: 'Conan 2' }, n: 'Chỉ bản chép trong form thay đổi. Model chưa đổi nên danh sách vẫn như cũ.' },
        { name: 'Huỷ', s: { l: 'Conan', d: '' }, n: 'Form đóng lại, bản chép mất theo nó. Không có gì phải dọn.' },
        { name: 'Lưu', s: { l: 'Conan 2', d: 'Conan 2' }, n: '«comic.title = title» gán giá trị mới cho model, và danh sách đổi theo ngay.' }] }] },
    { t: 'Vuốt để xoá trong danh sách', s: 'Vuốt để xoá', g: 'm', d: [`
«onDelete» đưa cho bạn **vị trí** của những dòng bị xoá. Từ vị trí, bạn lấy ra model rồi gọi «delete».`, swift({ title: 'Xoá trong List', lib: 1 })`
struct ShopView: View {
    @Environment(\.modelContext) private var context
    @Query(sort: \Comic.title) private var comics: [Comic]
    var body: some View {
        List {
            ForEach(comics) { Text($0.title) }
                .onDelete { offsets in
                    let gone = offsets.map { comics[$0] }
                    withAnimation {
                        for comic in gone { context.delete(comic) }
                    }
                }
        }
    }
}`, `
Dòng «offsets.map» lấy **hết các model ra trước**, rồi mới bắt đầu xoá. Nếu vừa xoá vừa tra vị trí, bạn phải trông vào việc mảng chưa kịp thay đổi giữa chừng, mà điều đó không ai bảo đảm.

! «offsets» chỉ khớp với đúng mảng đang hiện. Nếu bạn còn lọc thêm bằng Swift trước khi hiện, thì phải tra vị trí trong **mảng đã lọc** chứ không phải trong «comics», nếu không sẽ xoá nhầm cuốn khác.`] },
    { t: 'Xoá từ màn hình chi tiết', s: 'Xoá có hỏi lại', g: 'm', d: [`
Ở màn hình chi tiết, nút Xoá nằm ngay cạnh những nút khác nên rất dễ bấm nhầm, mà xoá rồi thì khó lấy lại. Vì vậy bạn nên hỏi lại một câu bằng «confirmationDialog», trong đó ghi rõ tên cuốn sắp bị xoá.`, swift({ title: 'Màn hình chi tiết', lib: 1 })`
struct ComicDetail: View {
    let comic: Comic
    @Environment(\.modelContext) private var context
    @Environment(\.dismiss) private var dismiss
    @State private var isAsking = false

    var body: some View {
        Text("Còn \(comic.stock) bản")
            .navigationTitle(comic.title)
            .toolbar {
                Button("Xoá", systemImage: "trash",
                       role: .destructive) { isAsking = true }
            }
            .confirmationDialog(
                "Xoá “\(comic.title)”?",
                isPresented: $isAsking,
                titleVisibility: .visible
            ) {
                Button("Xoá", role: .destructive) {
                    dismiss()
                    context.delete(comic)
                }
            }
    }
}`, `
Nút Xoá gọi «dismiss()» trước rồi mới «delete», để màn hình đang hiện cuốn này được đóng lại chứ không tiếp tục đọc một object đã bị xoá.

Chuyện khó hơn là cuốn truyện bị xoá **từ nơi khác** trong lúc màn hình chi tiết còn mở, chẳng hạn từ widget hay từ một context chạy nền. SwiftData chỉ đọc giá trị lên khi bạn cần tới, nên nếu lúc đó dòng dữ liệu không còn, app sẽ **dừng ngay**. Để tránh, hãy cho màn hình chi tiết nhận mã rồi «fetch» theo mã như ở chương 5. Khi không tìm thấy, bạn hiện câu “Cuốn này không còn nữa”.

! «isDeleted» không giúp được trong trường hợp này. Nó chỉ là «true» từ lúc gọi «delete» tới lúc «save()», lưu xong lại trở về «false».`],
      v: ['tabs', { title: 'Đang mở “Conan” thì cuốn này bị xoá', tabs: [
        { name: 'Bấm Xoá tại đây', s: { p: 0, d: 0 }, n: '«dismiss()» đóng màn hình trước, rồi cuốn truyện mới bị xoá. Không còn View nào đọc nó.' },
        { name: 'Bị xoá từ widget', s: { p: 1, d: 0, x: 1 }, n: 'Màn hình vẫn giữ object, và đọc tới phần chưa có trong bộ nhớ thì app dừng.' },
        { name: 'Màn hình giữ mã', s: { p: 1, d: 0, k: 1 }, n: 'Màn hình tìm lại theo mã, không thấy thì hiện một câu thông báo.' }] }] },
    { t: 'Hoàn tác', s: 'Hoàn tác', g: 'm', d: [`
Khi context có một «UndoManager», SwiftData tự ghi lại các thao tác để lùi lại được. Trong app, bạn chỉ cần viết «.modelContainer(for: Comic.self, isUndoEnabled: true)». Từ đó người dùng lắc máy, vuốt ba ngón hoặc nhấn Command-Z đều hoàn tác được.`, swift({ run: '7\n5\n7' })`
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
Trong ví dụ, «processPendingChanges()» bắt context ghi nhận thay đổi ngay để ta thử được. Ở app thật, việc đó tự xảy ra sau mỗi lần chạm, và mọi thay đổi trong một lần chạm được hoàn tác cùng nhau.

Bạn đừng nhầm nó với «rollback()». Hàm đó bỏ **mọi** thay đổi chưa lưu, còn hoàn tác thì lùi **từng bước**, và giá trị đã lưu cũng lùi lại được.

! Riêng việc xoá thì đừng trông vào hoàn tác. Khi thử trên macOS 27, xoá một cuốn rồi «save()» thì «undo()» không đưa cuốn đó trở lại. Vì vậy trước khi xoá, app vẫn nên hỏi lại một câu.`, apple('documentation/swiftdata/adding-and-editing-persistent-data-in-your-app', 'Adding and editing persistent data', 'documentation/swiftdata/deleting-persistent-data-from-your-app', 'Deleting persistent data', 'documentation/swiftdata/reverting-data-changes-using-the-undo-manager', 'Reverting data changes')] }],
  quiz: [
    { q: 'Form thêm mới mà «insert» ngay lúc mở thì có vấn đề gì?', a: ['Form mở chậm, vì phải chờ kho ghi xong', 'Bấm Huỷ rồi mà kho vẫn còn một cuốn trống', 'Ô chữ không gõ được cho tới khi «save()»'], c: 1, w: 'Bạn giữ những gì đang gõ trong «@State», tới khi bấm Lưu mới «insert».' },
    { q: 'Form sửa dùng «@Bindable», và nút Huỷ gọi «context.rollback()» trên context chính. Có gì không ổn?', a: ['Không có gì, đây là cách làm chuẩn cho mọi form', 'Nó bỏ luôn thay đổi chưa lưu của những màn hình khác', '«rollback()» không chạy được khi gọi từ một View'], c: 1, w: 'Ngoài ra, phần nào đã được autosave ghi xuống thì «rollback()» không lấy lại được. Chép giá trị vào «@State» rồi chỉ gán lại khi bấm Lưu thì Huỷ chỉ đơn giản là đóng form.' },
    { q: 'View chỉ hiện tên và giá của một cuốn, không sửa gì. Khai báo thế nào?', a: ['«@State var comic: Comic»', '«let comic: Comic»', '«@Query var comic: Comic»'], c: 1, w: 'Model đã là «Observable» nên View vẫn tự vẽ lại khi cuốn đó đổi. «@Bindable» chỉ cần khi phải có dấu «$».' },
    { q: 'Người dùng đang xem chi tiết một phiếu thuê, ra màn hình chính bấm “Đã trả” trên widget, rồi quay lại app. Widget đã xoá phiếu đó, và app dừng. Vì sao?', a: ['Widget không được phép xoá dữ liệu của app', 'Màn hình đọc một object không còn trong kho', 'Màn hình chi tiết thiếu «@Bindable»'], c: 1, w: 'Màn hình vẫn giữ object đó, nhưng phần chưa được nạp thì không còn đọc được từ đâu nữa. Nếu màn hình giữ mã rồi «fetch» theo mã, bạn sẽ biết là không còn và hiện một câu thông báo.' }]
},
{
  id: 'xem-truoc', name: 'Preview và dữ liệu mẫu', sum: 'Xem trước màn hình bằng dữ liệu mẫu, không đụng tới dữ liệu thật.',
  steps: [
    { t: 'Preview trống vì chưa có container', s: 'Preview bị trống', g: 'v', d: [`
Preview chỉ chạy riêng màn hình đó chứ **không đi qua** «App» của bạn, nên không ai gắn «.modelContainer» cho nó. Kết quả là danh sách trống trơn, và bấm nút thêm cũng không thấy gì xảy ra.

Muốn xem được, bạn tự gắn cho preview một container **trong bộ nhớ**, và thêm vào đó vài cuốn truyện làm **dữ liệu mẫu**.

Dữ liệu mẫu mà đẹp quá thì không giúp được gì. Bạn nên cố ý chọn những trường hợp khó, như tên dài ba dòng, giá 0 đồng, hết hàng, không có ảnh bìa, vì lỗi bố cục thường lộ ra ở đó.`],
      v: ['tabs', { title: 'Cùng một ShopView', tabs: [
        { name: 'Chạy app', s: { a: 1, r: ['Conan', 'Shin'] }, n: '«App» gắn container cho mọi màn hình.' },
        { name: 'Preview chưa gắn gì', s: { r: [] }, n: 'Preview không có container nên danh sách trống trơn.' },
        { name: 'Preview có dữ liệu mẫu', s: { m: 1, r: ['Conan', 'Tên rất dài…'] }, n: 'Bạn tự gắn một container trong bộ nhớ có sẵn vài cuốn.' }] }] },
    { t: 'Tạo dữ liệu mẫu dùng chung', s: 'Dữ liệu mẫu', g: 'm', d: [`
Bạn viết phần tạo dữ liệu mẫu ở một nơi rồi cho mọi preview dùng chung. Trong đoạn dưới, «mainContext» là context chính của container, cũng là context mà «@Query» đọc.`, swift({ title: 'Dữ liệu mẫu và một preview', lib: 1 })`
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
            fatalError("Không tạo được dữ liệu mẫu: \(error)")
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
Ở đây dùng «fatalError» thì được, vì đoạn này chỉ chạy khi bạn đang viết app. Nếu đặt nó trong thư mục **Preview Content**, Xcode sẽ không đóng gói nó vào bản phát hành.`] },
    { t: 'Dùng PreviewModifier', s: 'PreviewModifier', g: 'm', d: [`
**Từ iOS 18**, «PreviewModifier» cho phép tạo dữ liệu mẫu **một lần** rồi dùng lại cho nhiều preview, nên chuyển qua lại giữa chúng nhanh hơn. Bạn cũng không phải nhớ gắn container, chỉ cần ghi «traits: .shop».`, swift({ title: 'Dữ liệu mẫu thành một trait', lib: 1 })`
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
Còn «@Previewable» cho phép viết «@Query» ngay trong preview. Nó tiện khi màn hình cần xem chỉ nhận **một** model, vì bạn lấy luôn cuốn đầu tiên trong dữ liệu mẫu để đưa vào.`, apple('documentation/swiftui/previewmodifier', 'PreviewModifier', 'videos/play/wwdc2024/10137/', 'WWDC24: What’s new in SwiftData')] }],
  quiz: [
    { q: 'Vì sao app chạy đúng mà preview lại trống?', a: ['Preview không đi qua «App» nên chưa có container', 'Preview không hỗ trợ những màn hình có «@Query»', 'Preview chỉ hiện dữ liệu khi máy đang có mạng'], c: 0, w: 'Bạn phải tự gắn «.modelContainer» cho preview.' },
    { q: 'Dữ liệu mẫu cho preview nên lưu ở đâu?', a: ['Trong «default.store» của app', 'Trong bộ nhớ', 'Trên iCloud'], c: 1, w: 'Mỗi lần mở là một kho mới, và không lẫn với dữ liệu thật.' },
    { q: 'Màn hình chi tiết nhận «let comic: Comic». Trong preview, nếu bạn viết thẳng «Comic(title: "Conan", price: 5)» mà không có container thì sao?', a: ['Luôn an toàn, vì nó chỉ là một object bình thường', 'Dễ hỏng, nhất là khi model có quan hệ', 'Lỗi biên dịch, vì «Comic» cần một container'], c: 1, w: 'Model được thiết kế để nằm trong một context. Tạo container trong bộ nhớ rất nhanh, nên bạn cứ tạo một container mẫu rồi «insert» vào đó cho chắc.' }]
});
