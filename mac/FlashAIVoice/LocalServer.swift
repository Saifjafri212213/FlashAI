import Foundation

/// Starts only this project's API, and never takes over another process's port.
final class LocalServer {
    enum Failure: Error { case unavailable, portInUse, missingProject }
    private enum Probe { case ready, unavailable, otherService }
    private var process: Process?
    private var waiters: [(Result<Void, Failure>) -> Void] = []
    private var checking = false
    private let session: URLSession
    private let projectRoot: String?
    private let nodePath: String?

    init(session: URLSession? = nil, projectRoot: String? = nil, nodePath: String? = nil) {
        let config = URLSessionConfiguration.ephemeral
        config.timeoutIntervalForRequest = 1.5
        config.timeoutIntervalForResource = 2
        config.connectionProxyDictionary = [:]
        self.session = session ?? URLSession(configuration: config)
        self.projectRoot = projectRoot ?? Bundle.main.infoDictionary?["FlashAIProjectRoot"] as? String
        self.nodePath = nodePath ?? Bundle.main.infoDictionary?["FlashAINodePath"] as? String
    }

    func ensureRunning(_ completion: @escaping (Result<Void, Failure>) -> Void) {
        precondition(Thread.isMainThread)
        waiters.append(completion)
        guard !checking else { return }
        checking = true
        probe { [weak self] state in
            guard let self else { return }
            switch state {
            case .ready: self.finish(.success(()))
            case .otherService: self.finish(.failure(.portInUse))
            case .unavailable:
                guard self.launchIfNeeded() else { self.finish(.failure(.missingProject)); return }
                self.poll(attempts: 30)
            }
        }
    }

    private func probe(_ completion: @escaping (Probe) -> Void) {
        let url = URL(string: "http://127.0.0.1:4000/api/health")!
        session.dataTask(with: url) { data, response, _ in
            let result: Probe
            if let response = response as? HTTPURLResponse {
                if response.statusCode == 200, let data,
                   let object = try? JSONSerialization.jsonObject(with: data) as? [String: Any],
                   object["service"] as? String == "flashai-api", object["status"] as? String == "ok" {
                    result = .ready
                } else { result = .otherService }
            } else { result = .unavailable }
            DispatchQueue.main.async { completion(result) }
        }.resume()
    }

    private func launchIfNeeded() -> Bool {
        if let process, process.isRunning { return true }
        guard let root = projectRoot, let node = nodePath,
              FileManager.default.isExecutableFile(atPath: node) else { return false }
        let server = URL(fileURLWithPath: root).appendingPathComponent("server", isDirectory: true)
        let entry = server.appendingPathComponent("dist/server/src/index.js")
        guard FileManager.default.fileExists(atPath: entry.path) else { return false }
        let child = Process()
        child.executableURL = URL(fileURLWithPath: node)
        child.arguments = [entry.path]
        child.currentDirectoryURL = server
        var environment = ProcessInfo.processInfo.environment
        environment["PORT"] = "4000"
        environment["FLASHAI_LISTEN_HOST"] = "127.0.0.1"
        child.environment = environment
        child.standardOutput = FileHandle.nullDevice
        child.standardError = FileHandle.nullDevice
        do { try child.run(); process = child; return true } catch { return false }
    }

    private func poll(attempts: Int) {
        probe { [weak self] state in
            guard let self else { return }
            switch state {
            case .ready: self.finish(.success(()))
            case .otherService: self.finish(.failure(.portInUse))
            case .unavailable:
                guard attempts > 1, self.process?.isRunning == true else {
                    self.finish(.failure(.unavailable)); return
                }
                DispatchQueue.main.asyncAfter(deadline: .now() + 0.4) { self.poll(attempts: attempts - 1) }
            }
        }
    }

    private func finish(_ result: Result<Void, Failure>) {
        checking = false
        let pending = waiters
        waiters.removeAll()
        pending.forEach { $0(result) }
    }
}
