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
    var price: Int      // giá vé, đồng
    var symbol: String  // hình trên áp phích
    var hue: Double     // màu áp phích, từ 0 tới 1
    static let all = [
        Movie(id: 1, title: "Mưa Đầu Mùa", genre: "Tình cảm", minutes: 105, price: 75_000, symbol: "cloud.rain.fill", hue: 0.58),
        Movie(id: 2, title: "Trạm Cuối", genre: "Kinh dị", minutes: 98, price: 90_000, symbol: "tram.fill", hue: 0.0),
        Movie(id: 3, title: "Người Giữ Đèn", genre: "Phiêu lưu", minutes: 124, price: 85_000, symbol: "lightbulb.fill", hue: 0.1),
        Movie(id: 4, title: "Đảo Sương", genre: "Phiêu lưu", minutes: 111, price: 80_000, symbol: "sailboat.fill", hue: 0.45),
        Movie(id: 5, title: "Ngủ Muộn", genre: "Hài", minutes: 92, price: 70_000, symbol: "moon.stars.fill", hue: 0.75)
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

struct Ticket: Identifiable {
    let id = UUID()
    let movie: Movie
    let seats: [String]
    var price: Int { movie.price * seats.count }
}

@Observable
class Box {
    // có sẵn một vé mẫu để tab Vé không trống
    var tickets = [
        Ticket(movie: Movie.all[1], seats: ["A2", "A3"])
    ]
    func hold(_ movie: Movie, seats: Set<String>) {
        tickets.append(
            Ticket(movie: movie, seats: seats.sorted()))
    }
}

struct MovieGrid: View {
    var body: some View {
        ScrollView {
            LazyVGrid(columns: [
                GridItem(.adaptive(minimum: 150), spacing: 16)
            ], spacing: 16) {
                ForEach(Movie.all) { movie in
                    NavigationLink(value: movie) {
                        VStack(alignment: .leading) {
                            Poster(movie: movie)
                            Text(movie.title).font(.headline)
                        }
                    }
                    .buttonStyle(.plain)
                }
            }
            .padding()
        }
        .navigationTitle("Đang chiếu")
    }
}

struct SeatSheet: View {
    let movie: Movie
    let onHold: (Set<String>) -> Void
    @Environment(\.dismiss) private var dismiss
    @State private var picked: Set<String> = []
    private let columns = Array(
        repeating: GridItem(.flexible()), count: 5)
    private let seats = ["A", "B", "C", "D"].flatMap { row in
        (1...5).map { "\(row)\($0)" }
    }
    var body: some View {
        NavigationStack {
            LazyVGrid(columns: columns, spacing: 12) {
                ForEach(seats, id: \.self) { seat in
                    let on = picked.contains(seat)
                    Button {
                        if on { picked.remove(seat) }
                        else { picked.insert(seat) }
                    } label: {
                        Text(seat)
                            .frame(maxWidth: .infinity,
                                   minHeight: 44)
                            .background(
                                on ? .indigo : .gray.opacity(0.2),
                                in: .rect(cornerRadius: 10))
                    }
                    .foregroundStyle(on ? .white : .primary)
                    .accessibilityAddTraits(on ? .isSelected : [])
                }
            }
            .padding()
            .navigationTitle(movie.title)
            .navigationBarTitleDisplayMode(.inline)
            .toolbar {
                ToolbarItem(placement: .cancellationAction) {
                    Button("Đóng", systemImage: "xmark") {
                        dismiss()
                    }
                }
                ToolbarItem(placement: .confirmationAction) {
                    Button("Giữ vé", systemImage: "checkmark") {
                        onHold(picked)
                        dismiss()
                    }
                    .disabled(picked.isEmpty)
                }
            }
        }
        .presentationDetents([.medium])
    }
}

nonisolated func sendHold(_ seat: String) async throws {
    let url = URL(string: "https://example.com/giu-ghe")!
    var request = URLRequest(url: url)
    request.httpMethod = "POST"
    request.setValue("application/json",
                     forHTTPHeaderField: "Content-Type")
    request.httpBody = try JSONEncoder().encode(["ghe": seat])
    let (_, reply) = try await URLSession.shared
        .data(for: request)
    guard (reply as? HTTPURLResponse)?.statusCode == 200
    else { throw URLError(.badServerResponse) }
}
`);
// dòng dẫn về nguồn của Apple, đặt cuối chương: apple('documentation/swiftui', 'SwiftUI', …)
const apple = (...a) => `<p>Nguồn: ${a.reduce((r, x, i) => i % 2 ? r : [...r, `<a href="https://developer.apple.com/${x}">${a[i + 1]}</a>`], []).join(', ')}</p>`;
