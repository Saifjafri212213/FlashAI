import Foundation

final class HealthStub: URLProtocol {
    enum Mode { case ready, foreign, start }
    static var mode = Mode.ready
    static var marker = ""
    override class func canInit(with request: URLRequest) -> Bool { request.url?.host == "127.0.0.1" }
    override class func canonicalRequest(for request: URLRequest) -> URLRequest { request }
    override func startLoading() {
        if Self.mode == .start && !FileManager.default.fileExists(atPath: Self.marker) {
            client?.urlProtocol(self, didFailWithError: URLError(.cannotConnectToHost))
            return
        }
        let text = Self.mode == .foreign ? "{}" : "{\"service\":\"flashai-api\",\"status\":\"ok\"}"
        let response = HTTPURLResponse(url: request.url!, statusCode: 200, httpVersion: nil, headerFields: nil)!
        client?.urlProtocol(self, didReceive: response, cacheStoragePolicy: .notAllowed)
        client?.urlProtocol(self, didLoad: Data(text.utf8))
        client?.urlProtocolDidFinishLoading(self)
    }
    override func stopLoading() {}
}

@main
struct LocalServerTests {
    static func main() throws {
        let root = URL(fileURLWithPath: NSTemporaryDirectory()).appendingPathComponent("flashai-server-test-" + UUID().uuidString)
        let server = root.appendingPathComponent("server/dist/server/src", isDirectory: true)
        try FileManager.default.createDirectory(at: server, withIntermediateDirectories: true)
        defer { try? FileManager.default.removeItem(at: root) }
        HealthStub.marker = root.appendingPathComponent("started").path
        try "echo started >> '\(HealthStub.marker)'\nsleep 2\n".write(to: server.appendingPathComponent("index.js"), atomically: true, encoding: .utf8)
        let config = URLSessionConfiguration.ephemeral
        config.protocolClasses = [HealthStub.self]
        let session = URLSession(configuration: config)
        let local = LocalServer(session: session, projectRoot: root.path, nodePath: "/bin/sh")

        func awaitResult(_ action: (@escaping (Result<Void, LocalServer.Failure>) -> Void) -> Void) -> Result<Void, LocalServer.Failure> {
            var result: Result<Void, LocalServer.Failure>?
            action { result = $0 }
            let deadline = Date().addingTimeInterval(8)
            while result == nil && Date() < deadline { RunLoop.main.run(until: Date().addingTimeInterval(0.02)) }
            guard let result else { fatalError("Server readiness check timed out") }
            return result
        }
        HealthStub.mode = .ready
        guard case .success = awaitResult(local.ensureRunning) else { fatalError("Running server not reused") }
        precondition(!FileManager.default.fileExists(atPath: HealthStub.marker))
        HealthStub.mode = .foreign
        guard case .failure(.portInUse) = awaitResult(local.ensureRunning) else { fatalError("Foreign service was not rejected") }
        precondition(!FileManager.default.fileExists(atPath: HealthStub.marker))
        HealthStub.mode = .start
        var completions = 0
        let result = awaitResult { done in
            local.ensureRunning { value in completions += 1; done(value) }
            local.ensureRunning { value in
                guard case .success = value else { fatalError("Second request failed") }
                completions += 1
            }
        }
        guard case .success = result else { fatalError("Server was not started") }
        precondition(completions == 2)
        let starts = try String(contentsOfFile: HealthStub.marker, encoding: .utf8)
        precondition(starts.split(separator: "\n").count == 1)
        precondition(SpokenLanguage.isHindi("Aaj Parman Bilga Kya hua"))
        precondition(!SpokenLanguage.isHindi("What happened in parliament today?"))
        precondition(WakePhrase.question(in: "हे फ्लैश") == "")
        precondition(WakePhrase.reply(for: "Hey Flash", hindiMode: false, activeLocale: "en") == ("What do you want to know?", "en"))
        precondition(WakePhrase.reply(for: "Hello FlashAI", hindiMode: false, activeLocale: "en") == ("Hello! What do you want to know?", "en"))
        precondition(WakePhrase.reply(for: "Hey Flash", hindiMode: true, activeLocale: "en") == ("आप क्या जानना चाहते हैं?", "hi"))
        precondition(WakePhrase.reply(for: "हे फ्लैश", hindiMode: false, activeLocale: "hi") == ("आप क्या जानना चाहते हैं?", "hi"))
        precondition(WakePhrase.reply(for: "नमस्ते फ्लैश", hindiMode: false, activeLocale: "hi") == ("नमस्ते! आप क्या जानना चाहते हैं?", "hi"))
        precondition(WakePhrase.reply(for: "सुनो फ्लैश", hindiMode: false, activeLocale: "hi") == ("हाँ बताओ, क्या जानना चाहते हो?", "hi"))
        let request = try AgentConversation().request("test")
        precondition(request.url?.host == "127.0.0.1")
        print("Passed: existing server, port conflict, one startup for concurrent questions, Hindi detection, wake dialogue replies, local request address.")
    }
}
