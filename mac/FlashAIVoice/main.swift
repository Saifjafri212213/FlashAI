import AppKit
import AVFoundation
import Speech

final class Assistant: NSObject, NSApplicationDelegate, AVSpeechSynthesizerDelegate {
    private enum Mode { case off, authorizing, standby, question, thinking, speaking }
    private var mode = Mode.off
    private let engine = AVAudioEngine()
    private let synth = AVSpeechSynthesizer()
    private var activeUtterance: AVSpeechUtterance?
    private var speechStarted = false
    private var recognizers: [SFSpeechRecognizer] = []
    private var recognitions: [SFSpeechRecognitionTask] = []
    private var audioRequests: [SFSpeechAudioBufferRecognitionRequest] = []
    private var activeRecognitionLocale: String?
    private var recognitionFinished = Set<String>()
    private var manualHindiResume: Bool?
    private var appleQuestion = false
    private var returnToStandbyAfterReply = false
    private var tapped = false
    private var webTask: URLSessionDataTask?
    private var silence: Timer?
    private var rotation: Timer?
    private var generation = 0
    private var heardWake = false
    private var lastWakeText = ""
    private var pending = ""
    private var failures = 0
    private var conversation = AgentConversation()
    private let localServer = LocalServer()
    private lazy var panel: AssistantPanel = {
        let panel = AssistantPanel()
        panel.onOpenFlashAI = { [weak self] in self?.openWebsite() }
        return panel
    }()
    private var language: String { UserDefaults.standard.string(forKey: "speechLocale") ?? "en-IN" }
    private var hindiMode: Bool { language == "hi-IN" || manualHindiResume != nil }
    private var allowsAppleHindi: Bool { UserDefaults.standard.bool(forKey: "allowAppleHindiQuestions") }
    private let item = NSStatusBar.system.statusItem(withLength: NSStatusItem.variableLength)
    private let state = NSMenuItem()
    private let diagnostic = NSMenuItem(title: "No request made yet", action: nil, keyEquivalent: "")
    private let toggle = NSMenuItem()
    private let appleSpeech = NSMenuItem(title: "Apple Speech for Hindi Questions…", action: nil, keyEquivalent: "")
    private let askHindi = NSMenuItem(title: "Ask in Hindi…", action: nil, keyEquivalent: "")
    private let locales = NSMenu()
    private var hint = "Choose Start Listening"
    private var enabled: Bool { mode != .off }

    func applicationDidFinishLaunching(_ notification: Notification) {
        synth.delegate = self
        conversation.selectRecognitionLanguage(language)
        let menu = NSMenu()
        for entry in [state, diagnostic, toggle] { menu.addItem(entry) }
        toggle.target = self
        toggle.action = #selector(toggleListening)
        for (label, tag) in [("English + Hindi (India)", "en-IN"), ("English + Hindi (US)", "en-US"), ("हिन्दी (Hindi)", "hi-IN")] {
            let option = locales.addItem(withTitle: label, action: #selector(selectLanguage(_:)), keyEquivalent: "")
            option.target = self
            option.representedObject = tag
            option.state = tag == language ? .on : .off
        }
        menu.addItem(withTitle: "Recognition language", action: nil, keyEquivalent: "").submenu = locales
        appleSpeech.target = self
        appleSpeech.action = #selector(toggleAppleSpeech)
        askHindi.target = self
        askHindi.action = #selector(askInHindi)
        menu.addItem(askHindi)
        menu.addItem(appleSpeech)
        menu.addItem(withTitle: "Show FlashAI Window", action: #selector(showWindow), keyEquivalent: "").target = self
        menu.addItem(withTitle: "Open FlashAI", action: #selector(openWebsite), keyEquivalent: "").target = self
        menu.addItem(.separator())
        menu.addItem(withTitle: "Quit FlashAI Voice", action: #selector(quit), keyEquivalent: "q").target = self
        item.menu = menu
        updateUI()
    }

    func application(_ application: NSApplication, open urls: [URL]) {
        guard let url = urls.first(where: { $0.scheme == "flashai-voice" && $0.host == "listen" }) else { return }
        let requested = URLComponents(url: url, resolvingAgainstBaseURL: false)?.queryItems?.first(where: { $0.name == "language" })?.value
        if let tag = requested, ["en-IN", "en-US", "hi-IN"].contains(tag), tag != language {
            stop("Choose Start Listening")
            applyLanguage(tag)
        }
        if !enabled { start() }
    }

    @objc private func selectLanguage(_ sender: NSMenuItem) {
        guard let tag = sender.representedObject as? String else { return }
        let restart = enabled
        stop("Choose Start Listening")
        applyLanguage(tag)
        if restart { start() }
    }

    @objc private func toggleAppleSpeech() {
        if allowsAppleHindi {
            UserDefaults.standard.set(false, forKey: "allowAppleHindiQuestions")
            if enabled { stop("Apple Speech is off. Choose Start Listening to resume.") }
            updateUI()
        } else if confirmAppleHindi() && enabled && hindiMode && mode == .standby {
            listen(forQuestion: false)
        }
    }

    @objc private func askInHindi() {
        guard mode == .off || mode == .standby else { return }
        let hindi = SFSpeechRecognizer(locale: Locale(identifier: "hi-IN"))
        guard let hindi, hindi.isAvailable else {
            diagnostic.title = "Hindi speech recognition is unavailable"
            return
        }
        if !hindi.supportsOnDeviceRecognition && !allowsAppleHindi && !confirmAppleHindi() { return }
        let resumeStandby = mode == .standby
        closeMic()
        manualHindiResume = resumeStandby
        panel.begin(hindi: true)
        start(forQuestion: true)
    }

    private func confirmAppleHindi() -> Bool {
        let alert = NSAlert()
        alert.messageText = "Allow Apple Speech for Hindi questions?"
        alert.informativeText = "If on-device Hindi recognition is unavailable, macOS may send audio of your Hindi question to Apple after you wake FlashAI or choose Ask in Hindi. Background wake listening stays on your Mac."
        alert.addButton(withTitle: "Allow Apple Speech")
        alert.addButton(withTitle: "Cancel")
        NSApp.activate(ignoringOtherApps: true)
        guard alert.runModal() == .alertFirstButtonReturn else { return false }
        UserDefaults.standard.set(true, forKey: "allowAppleHindiQuestions")
        updateUI()
        return true
    }

    private func applyLanguage(_ tag: String) {
        UserDefaults.standard.set(tag, forKey: "speechLocale")
        conversation.selectRecognitionLanguage(tag)
        for option in locales.items { option.state = (option.representedObject as? String) == tag ? .on : .off }
    }
    @objc private func openWebsite() {
        panel.setStatus(hindiMode ? "लोकल सर्वर से जुड़ रहा हूँ…" : "Connecting to the local server…")
        localServer.ensureRunning { [weak self] result in
            guard let self else { return }
            switch result {
            case .success:
                NSWorkspace.shared.open(URL(string: "http://localhost:4000")!)
                self.panel.setStatus(self.hindiMode ? "तैयार" : "Ready")
            case .failure(let failure):
                self.panel.show()
                self.showServerProblem(failure, speakReply: false)
            }
        }
    }
    @objc private func showWindow() { panel.show() }
    @objc private func quit() { stop("Off"); NSApp.terminate(nil) }
    @objc private func toggleListening() { if enabled { stop("Paused") } else { start() } }

    private func updateUI() {
        state.title = hint
        toggle.title = enabled ? "Pause Listening" : "Start Listening"
        item.button?.title = enabled ? "● FlashAI" : "FlashAI"
        item.button?.toolTip = hint
        appleSpeech.state = allowsAppleHindi ? .on : .off
        askHindi.isEnabled = mode == .off || mode == .standby
    }
    private func set(_ newMode: Mode, _ message: String) { mode = newMode; hint = message; updateUI() }

    private func start(forQuestion: Bool = false) {
        set(.authorizing, "Waiting for microphone and speech access")
        let ticket = generation
        AVCaptureDevice.requestAccess(for: .audio) { allowed in
            DispatchQueue.main.async {
                guard ticket == self.generation else { return }
                guard allowed else { self.stop("Allow Microphone in System Settings → Privacy & Security"); return }
                SFSpeechRecognizer.requestAuthorization { permission in
                    DispatchQueue.main.async {
                        guard ticket == self.generation else { return }
                        guard permission == .authorized else {
                            self.stop("Allow Speech Recognition in System Settings → Privacy & Security"); return
                        }
                        self.listen(forQuestion: forQuestion)
                    }
                }
            }
        }
    }

    private func closeMic() {
        generation += 1
        silence?.invalidate()
        rotation?.invalidate()
        recognitions.forEach { $0.cancel() }
        recognitions.removeAll()
        recognizers.removeAll()
        engine.stop()
        if tapped { engine.inputNode.removeTap(onBus: 0); tapped = false }
        audioRequests.forEach { $0.endAudio() }
        audioRequests.removeAll()
    }
    private func stop(_ reason: String) {
        closeMic()
        webTask?.cancel()
        webTask = nil
        set(.off, reason)
        activeUtterance = nil
        manualHindiResume = nil
        returnToStandbyAfterReply = false
        synth.stopSpeaking(at: .immediate)
        conversation = AgentConversation()
        conversation.selectRecognitionLanguage(language)
        failures = 0
        panel.setStatus(reason)
    }

    private func listen(forQuestion: Bool) {
        closeMic()
        let englishTags = language == "en-US" ? ["en-US", "en-IN"] : ["en-IN", "en-US"]
        let english = englishTags.lazy.compactMap { SFSpeechRecognizer(locale: Locale(identifier: $0)) }
            .first { $0.supportsOnDeviceRecognition && $0.isAvailable }
        let hindiRecognizer = SFSpeechRecognizer(locale: Locale(identifier: "hi-IN"))
        let hindi = hindiRecognizer.flatMap { $0.isAvailable ? $0 : nil }
        let plan = RecognitionPlan.choose(hindiMode: hindiMode, forQuestion: forQuestion,
                                          localEnglish: english != nil, localHindi: hindi?.supportsOnDeviceRecognition == true,
                                          appleHindi: hindi != nil, userAllowedAppleSpeech: allowsAppleHindi)
        let available = plan.languages.compactMap { locale in
            (locale == "hi" ? hindi : english).map { (locale, $0) }
        }
        guard !available.isEmpty else {
            if hindiMode {
                diagnostic.title = "Hindi model unavailable. Use Ask in Hindi…"
                stop("Hindi wake listening unavailable on this Mac")
            } else {
                stop("On-device wake listening unavailable")
            }
            return
        }
        recognizers = available.map { $0.1 }
        let requests = available.map { _ in
            let request = SFSpeechAudioBufferRecognitionRequest()
            request.requiresOnDeviceRecognition = !plan.allowsAppleSpeech
            request.shouldReportPartialResults = true
            request.contextualStrings = ["Hey Flash", "Hey FlashAI", "Flash AI", "हे फ्लैश", "फ्लैश एआई",
                                         "संसद", "लोकसभा", "परिसीमन", "विधेयक", "मानसून सत्र",
                                         "Parliament", "Lok Sabha", "delimitation", "bill"]
            return request
        }
        audioRequests = requests
        activeRecognitionLocale = nil
        recognitionFinished.removeAll()
        appleQuestion = plan.allowsAppleSpeech
        let wakeOnly = hindiMode && !forQuestion && plan.languages == ["en"]
        let input = engine.inputNode
        let format = input.outputFormat(forBus: 0)
        guard format.sampleRate > 0 && format.channelCount > 0 else { stop("No microphone input available"); return }
        input.installTap(onBus: 0, bufferSize: 1024, format: format) { buffer, _ in
            requests.forEach { $0.append(buffer) }
        }
        tapped = true
        do { engine.prepare(); try engine.start() } catch { stop("Microphone could not start"); return }
        heardWake = false
        pending = ""
        let listening = hindiMode ? "सुन रहा हूँ…" : "Listening for your question…"
        let wakeHint = wakeOnly ? "Say “Hey Flash”, then speak Hindi" : hindiMode ? "कहिए “हे फ्लैश”" : "Say “Hey Flash”"
        if !forQuestion && !plan.languages.contains("hi") {
            diagnostic.title = hindiMode ? "Hindi questions use Apple Speech" : "For Hindi, use Ask in Hindi…"
        }
        set(forQuestion ? .question : .standby, forQuestion ? listening : wakeHint)
        let ticket = generation
        // Rotate idle tasks before the recognizer's session limit. Silence ends a follow-up window.
        rotation = Timer.scheduledTimer(withTimeInterval: forQuestion ? 8 : 50, repeats: false) { _ in
            guard ticket == self.generation else { return }
            if !self.pending.isEmpty {
                self.submit()
            } else if self.heardWake {
                self.acknowledgeWake()
            } else {
                self.finishQuestion()
            }
        }
        for (index, pair) in available.enumerated() {
          let (locale, recognizer) = pair
          let task = recognizer.recognitionTask(with: requests[index]) { result, error in
            DispatchQueue.main.async {
                guard ticket == self.generation else { return }
                if let result {
                    self.failures = 0
                    let text = result.bestTranscription.formattedString
                    let hasCandidate = (forQuestion ? (WakePhrase.question(in: text, atStart: true) ?? text) : WakePhrase.question(in: text)) != nil
                    if hasCandidate {
                        let devanagari = text.unicodeScalars.contains { (0x0900...0x097F).contains($0.value) }
                        if devanagari && locale == "hi" { self.activeRecognitionLocale = "hi" }
                        if self.activeRecognitionLocale == nil { self.activeRecognitionLocale = locale }
                        if self.activeRecognitionLocale == locale {
                            self.heard(text, final: result.isFinal, forQuestion: forQuestion,
                                       deferFinal: available.count > 1, wakeOnly: wakeOnly)
                        }
                    }
                }
                guard ticket == self.generation else { return }
                if result?.isFinal == true || error != nil {
                    self.recognitionFinished.insert(locale)
                    if self.recognitionFinished.count < available.count { return }
                    if !self.pending.isEmpty { self.submit(); return }
                    // The recognizer may end after delivering only a wake-phrase partial.
                    if self.heardWake { self.acknowledgeWake(); return }
                    if plan.allowsAppleSpeech || self.manualHindiResume != nil {
                        if error != nil { self.diagnostic.title = "Hindi recognition ended without a question" }
                        self.finishQuestion()
                        return
                    }
                    // Apple's recognizer can end an otherwise healthy session when nobody speaks.
                    if let speechError = error as NSError? {
                        let silenceTimeout = speechError.domain == "kAFAssistantErrorDomain" && speechError.code == 1110
                        if !silenceTimeout { self.failures += 1 }
                    }
                    if self.failures > 3 { self.stop("Speech recognition stopped. Click Start Listening to retry."); return }
                    let resumeQuestion = self.mode == .question
                    self.closeMic()
                    let retry = self.generation
                    DispatchQueue.main.asyncAfter(deadline: .now() + 0.6) {
                        if self.generation == retry { self.listen(forQuestion: resumeQuestion) }
                    }
                }
            }
          }
          recognitions.append(task)
        }
    }

    private func heard(_ text: String, final: Bool, forQuestion: Bool, deferFinal: Bool, wakeOnly: Bool) {
        guard mode == .standby || mode == .question else { return }
        let suffix = WakePhrase.question(in: text, atStart: forQuestion)
        let wasWakeOnly = heardWake && pending.isEmpty
        if !forQuestion && suffix == nil {
            // Interim recognition can revise a wake phrase into unrelated speech.
            if heardWake {
                heardWake = false
                pending = ""
                silence?.invalidate()
                set(.standby, "Say “Hey Flash”")
            }
            if final { listen(forQuestion: false) }
            return
        }
        heardWake = suffix != nil
        let wakeUpdated = heardWake && lastWakeText != text
        if heardWake { lastWakeText = text }
        if heardWake && (mode == .standby || (mode == .question && pending.isEmpty && wakeUpdated)) {
            set(.question, "Listening for your question…")
            let reply = WakePhrase.reply(for: text, hindiMode: hindiMode, activeLocale: activeRecognitionLocale)
            panel.begin(hindi: reply.language == "hi", prompt: reply.text)
        }
        let question = wakeOnly ? "" : suffix ?? text.trimmingCharacters(in: .whitespacesAndNewlines)
        if question.isEmpty {
            pending = ""
            if !heardWake {
                silence?.invalidate()
                if final { finishQuestion() }
            } else if final && !deferFinal {
                acknowledgeWake()
            } else if !wasWakeOnly {
                silence?.invalidate()
                let ticket = generation
                silence = Timer.scheduledTimer(withTimeInterval: 0.8, repeats: false) { _ in
                    guard ticket == self.generation, self.heardWake, self.pending.isEmpty else { return }
                    self.acknowledgeWake()
                }
            }
            return
        }
        if question != pending {
            pending = question
            panel.updateQuestion(question, hindi: hindiMode || SpokenLanguage.isHindi(question) || activeRecognitionLocale == "hi")
            silence?.invalidate()
            silence = Timer.scheduledTimer(withTimeInterval: 1.25, repeats: false) { _ in self.submit() }
        }
        if final && !deferFinal { submit() }
    }

    private func acknowledgeWake() {
        let reply = WakePhrase.reply(for: lastWakeText, hindiMode: hindiMode, activeLocale: activeRecognitionLocale)
        returnToStandbyAfterReply = false
        closeMic()
        diagnostic.title = "Last wake phrase: heard"
        panel.begin(hindi: reply.language == "hi", prompt: reply.text)
        speak(reply.text, language: reply.language, isWakeReply: true)
    }

    private func submit() {
        let question = pending
        guard mode == .question, !question.isEmpty else { return }
        let wantsHindi = hindiMode || SpokenLanguage.isHindi(question) || activeRecognitionLocale == "hi"
        conversation.language = wantsHindi ? "hi" : "en"
        returnToStandbyAfterReply = appleQuestion || manualHindiResume != nil
        diagnostic.title = wantsHindi ? "Question recognized in Hindi" : "Question recognized in English"
        closeMic()
        set(.thinking, "Getting your answer…")
        panel.setStatus(wantsHindi ? "जवाब खोज रहा हूँ…" : "Finding an answer…")
        let ticket = generation
        localServer.ensureRunning { [weak self] result in
            guard let self, ticket == self.generation else { return }
            switch result {
            case .success: self.sendQuestion(question, wantsHindi: wantsHindi, ticket: ticket)
            case .failure(let failure): self.showServerProblem(failure, speakReply: true)
            }
        }
    }

    private func sendQuestion(_ question: String, wantsHindi: Bool, ticket: Int) {
        do {
            let request = try conversation.request(String(question.prefix(1500)), preferredLanguage: wantsHindi ? "hi" : nil)
            webTask = URLSession.shared.dataTask(with: request) { data, response, error in
                DispatchQueue.main.async {
                    guard ticket == self.generation else { return }
                    if let error = error as NSError? {
                        let timedOut = error.domain == NSURLErrorDomain && error.code == NSURLErrorTimedOut
                        self.reportProblem(timedOut ? "The server took too long to reply." : "Could not connect to localhost:4000 (error \(error.code)).", hindi: timedOut ? "सर्वर से जवाब आने में बहुत समय लगा।" : "लोकल सर्वर से संपर्क नहीं हो सका।")
                        return
                    }
                    guard let http = response as? HTTPURLResponse else {
                        self.reportProblem("The local server sent no HTTP response.", hindi: "लोकल सर्वर से जवाब नहीं मिला।"); return
                    }
                    guard http.statusCode == 200 else {
                        self.reportProblem("The local server returned HTTP \(http.statusCode).", hindi: "लोकल सर्वर में त्रुटि हुई है।"); return
                    }
                    guard let data, let answer = try? JSONDecoder().decode(AgentReply.self, from: data), !answer.reply.isEmpty else {
                        self.reportProblem("The local server returned an invalid or empty answer.", hindi: "सर्वर से सही जवाब नहीं मिला।"); return
                    }
                    self.diagnostic.title = "Last request: successful"
                    self.conversation.remember(question, answer)
                    self.panel.showAnswer(answer.reply, hindi: answer.responseLanguage == "hi")
                    self.speak(answer.reply, language: answer.responseLanguage)
                }
            }
            webTask?.resume()
        } catch { reportProblem("FlashAI could not send the question.", hindi: "सवाल भेजा नहीं जा सका।") }
    }

    private func reportProblem(_ message: String, hindi: String) {
        diagnostic.title = message
        let isHindi = conversation.language == "hi"
        panel.showProblem(isHindi ? hindi : message, hindi: isHindi)
        speak(isHindi ? hindi : message, language: isHindi ? "hi" : "en")
    }

    private func showServerProblem(_ failure: LocalServer.Failure, speakReply: Bool) {
        let english: String
        let hindi: String
        switch failure {
        case .portInUse:
            english = "Another app is using port 4000, so FlashAI cannot start its server."
            hindi = "पोर्ट 4000 किसी दूसरे ऐप के उपयोग में है, इसलिए FlashAI सर्वर शुरू नहीं कर सका।"
        case .missingProject:
            english = "FlashAI could not start its server. Rebuild the project and the Mac companion."
            hindi = "FlashAI सर्वर शुरू नहीं कर सका। प्रोजेक्ट और Mac ऐप को दोबारा बिल्ड करें।"
        case .unavailable:
            english = "FlashAI tried to start its server, but it did not become available."
            hindi = "FlashAI ने सर्वर शुरू करने की कोशिश की, लेकिन सर्वर उपलब्ध नहीं हुआ।"
        }
        if speakReply { reportProblem(english, hindi: hindi) }
        else {
            diagnostic.title = english
            panel.showProblem(hindiMode ? hindi : english, hindi: hindiMode)
        }
    }

    private func finishQuestion() {
        if let resume = manualHindiResume {
            manualHindiResume = nil
            if !resume {
                stop("Choose Start Listening")
                return
            }
        }
        listen(forQuestion: false)
    }

    private func speak(_ text: String, language: String, isWakeReply: Bool = false) {
        set(.speaking, "Speaking · pause from this menu")
        let utterance = AVSpeechUtterance(string: text)
        let tag = language == "hi" ? "hi-IN" : language == "hi-Latn" || language == "en" ? "en-IN" : language
        utterance.voice = AVSpeechSynthesisVoice(language: tag) ?? (tag == "en-IN" ? AVSpeechSynthesisVoice(language: "en-US") : nil)
        utterance.rate = AVSpeechUtteranceDefaultSpeechRate * 1.12
        activeUtterance = utterance
        speechStarted = false
        synth.speak(utterance)
        if isWakeReply {
            DispatchQueue.main.asyncAfter(deadline: .now() + 1.5) { [weak self] in
                guard let self, self.activeUtterance === utterance, !self.speechStarted else { return }
                self.activeUtterance = nil
                self.synth.stopSpeaking(at: .immediate)
                NSSound.beep()
                let ticket = self.generation
                DispatchQueue.main.asyncAfter(deadline: .now() + 0.3) {
                    if self.generation == ticket { self.listen(forQuestion: true) }
                }
            }
        }
    }

    func speechSynthesizer(_ synthesizer: AVSpeechSynthesizer, didStart utterance: AVSpeechUtterance) {
        DispatchQueue.main.async {
            if self.activeUtterance === utterance { self.speechStarted = true }
        }
    }

    func speechSynthesizer(_ synthesizer: AVSpeechSynthesizer, didFinish utterance: AVSpeechUtterance) {
        DispatchQueue.main.async {
            guard self.activeUtterance === utterance else { return }
            self.activeUtterance = nil
            if self.returnToStandbyAfterReply {
                self.returnToStandbyAfterReply = false
                self.finishQuestion()
            } else {
                self.listen(forQuestion: true)
            }
        }
    }
}

let app = NSApplication.shared
let assistant = Assistant()
app.delegate = assistant
app.setActivationPolicy(.accessory)
app.run()
