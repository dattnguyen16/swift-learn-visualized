// Các kiểu và View phụ mà những đoạn code trong bài dùng tới. Mỗi khối cách nhau một dòng trống.
// Nút "Sao chép" và tools/check-code.mjs chỉ lấy khối nào đoạn code cần.
const swift = code('swift');
// ui`…`: một màn hình, View chính tên ContentView, có ảnh chụp thật. ui({ shot: 0 })`…` là không chụp
const ui = (a, ...v) => Array.isArray(a) ? swift({ lib: 1, shot: 1 })(a, ...v) : swift({ lib: 1, shot: 1, ...a });
prelude('swift', String.raw`
struct Movie: Identifiable, Hashable {
    let id: Int
    var title: String
    var genre: String
    var minutes: Int
    var price: Int      // giá vé, nghìn đồng
    var symbol: String  // hình trên áp phích
    var hue: Double     // màu áp phích, từ 0 tới 1
    static let all = [
        Movie(id: 1, title: "Mưa Đầu Mùa", genre: "Tình cảm", minutes: 105, price: 75, symbol: "cloud.rain.fill", hue: 0.58),
        Movie(id: 2, title: "Trạm Cuối", genre: "Kinh dị", minutes: 98, price: 90, symbol: "tram.fill", hue: 0.0),
        Movie(id: 3, title: "Người Giữ Đèn", genre: "Phiêu lưu", minutes: 124, price: 85, symbol: "lightbulb.fill", hue: 0.1),
        Movie(id: 4, title: "Đảo Sương", genre: "Phiêu lưu", minutes: 111, price: 80, symbol: "sailboat.fill", hue: 0.45),
        Movie(id: 5, title: "Ngủ Muộn", genre: "Hài", minutes: 92, price: 70, symbol: "moon.stars.fill", hue: 0.75)
    ]
}

// áp phích vẽ bằng màu và biểu tượng, để không cần tệp ảnh
struct Poster: View {
    let movie: Movie
    var body: some View {
        RoundedRectangle(cornerRadius: 12)
            .fill(Color(hue: movie.hue, saturation: 0.6, brightness: 0.75).gradient)
            .overlay {
                Image(systemName: movie.symbol)
                    .font(.title)
                    .foregroundStyle(.white)
            }
            .aspectRatio(2 / 3, contentMode: .fit)
    }
}

// một dòng phim trong danh sách
struct MovieRow: View {
    let movie: Movie
    var body: some View {
        HStack(spacing: 12) {
            Poster(movie: movie)
                .frame(width: 44)
            VStack(alignment: .leading) {
                Text(movie.title)
                    .font(.headline)
                Text("\(movie.genre), \(movie.minutes) phút")
                    .font(.subheadline)
                    .foregroundStyle(.secondary)
            }
        }
    }
}
`);
// dòng dẫn về nguồn của Apple, đặt cuối chương: apple('documentation/swiftui', 'SwiftUI', …)
const apple = (...a) => `<p>Nguồn: ${a.reduce((r, x, i) => i % 2 ? r : [...r, `<a href="https://developer.apple.com/${x}">${a[i + 1]}</a>`], []).join(', ')}</p>`;
