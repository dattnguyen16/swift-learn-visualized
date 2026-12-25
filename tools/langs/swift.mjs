// Swift. Cần có swiftc, hoặc đặt SWIFTC="lệnh khác".
// Mặc định: Swift 6, nonisolated, như dự án tập trong các khoá. alt: như dự án app mới của Xcode 26 (MainActor, Approachable Concurrency).
// Chạy swiftc trong chroot thì đặt thêm WORK (thư mục nháp), STRIP (phần đầu đường dẫn cần bỏ) và RUN (lệnh đứng trước chương trình).
import fs from 'node:fs';
import os from 'node:os';

const APPROACHABLE = ['DisableOutwardActorInference', 'GlobalActorIsolatedTypesUsability', 'InferIsolatedConformances', 'InferSendableFromCaptures', 'NonisolatedNonsendingByDefault'].flatMap(f => ['-enable-upcoming-feature', f]);
const swiftc = (process.env.SWIFTC || 'swiftc').split(' '), view = p => process.env.STRIP ? p.replace(process.env.STRIP, '') : p;

// Linux tách phần mạng của Foundation ra riêng, và thiếu vài thứ: thay bằng bản viết tay có cùng cách dùng
const NET = '#if canImport(FoundationNetworking)\nimport FoundationNetworking\n#endif\n';
const SHIMS = [[/url\.lines/, `import Foundation
extension URL {
    nonisolated var lines: AsyncThrowingStream<String, Error> {
        AsyncThrowingStream { c in
            for line in (try? String(contentsOf: self, encoding: .utf8))?.split(separator: "\\n") ?? [] { c.yield(String(line)) }
            c.finish()
        }
    }
}
`], [/\.notifications\(named:/, `import Foundation
extension NotificationCenter {
    nonisolated func notifications(named name: Notification.Name) -> AsyncStream<Notification> {
        AsyncStream { c in
            nonisolated(unsafe) let token = addObserver(forName: name, object: nil, queue: nil) { note in
                nonisolated(unsafe) let note = note
                c.yield(note)
            }
            c.onTermination = { _ in self.removeObserver(token) }
        }
    }
}
`], [/DispatchSerialQueue/, `import Dispatch
nonisolated final class DispatchSerialQueue: SerialExecutor, @unchecked Sendable {
    let base: DispatchQueue
    init(label: String) { base = DispatchQueue(label: label) }
    func async(execute work: @escaping @Sendable () -> Void) { base.async(execute: work) }
    func enqueue(_ job: consuming ExecutorJob) {
        let job = UnownedJob(job)
        base.async { job.runSynchronously(on: self.asUnownedSerialExecutor()) }
    }
    func checkIsolated() { dispatchPrecondition(condition: .onQueue(base)) }
}
extension DispatchPredicate {
    nonisolated static func onQueue(_ queue: DispatchSerialQueue) -> DispatchPredicate { .onQueue(queue.base) }
}
`]];

export const APP_FLAGS = ['-default-isolation', 'MainActor', ...APPROACHABLE];
// đoạn chỉ sống trong app (lib) thì biên dịch cho iPhone, vì nhiều thứ của SwiftUI không có trên macOS
let phone;
const PHONE = async exec => phone ||= await exec(['xcrun', '--sdk', 'iphonesimulator', '--show-sdk-path']).then(r => ['-sdk', r.out.trim(), '-target', `arm64-apple-ios${r.out.match(/Simulator(\d+)/)[1]}.0-simulator`]);

export default {
  version: [...swiftc, '--version'],
  alt: 'app mới',
  cannot: code => os.platform() !== 'darwin' && /^import (SwiftData|SwiftUI)$/m.test(code) && 'chỉ chạy trên macOS, xem .github/workflows/mac.yml',
  async build(dir, code, { exec, alt, lib }) {
    const files = [`${dir}/main.swift`];
    fs.writeFileSync(files[0], (/URLSession|URLError/.test(code) ? NET : '') + code + '\n');
    if (os.platform() === 'linux') SHIMS.filter(([use]) => use.test(code)).forEach(([, text], k) => { files.push(`${dir}/Shim${k}.swift`); fs.writeFileSync(files.at(-1), text); });
    const r = await exec([...swiftc, '-swift-version', '6', ...(alt ? APP_FLAGS : []), ...(lib ? [...(os.platform() === 'darwin' ? await PHONE(exec) : []), '-parse-as-library', '-typecheck'] : ['-o', view(`${dir}/run`)]), ...files.map(view)]);
    return { ...r, warn: (r.log.match(/warning: .*/g) || []).filter(w => !w.includes('already enabled')), run: [...(process.env.RUN ? process.env.RUN.split(' ') : []), view(`${dir}/run`)] };
  }
};
