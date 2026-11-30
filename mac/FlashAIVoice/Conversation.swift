import Foundation

enum SpokenLanguage {
    static func isHindi(_ text: String) -> Bool {
        if text.unicodeScalars.contains(where: { (0x0900...0x097F).contains($0.value) }) { return true }
        let words = Set(text.lowercased().split { !$0.isLetter }.map(String.init))
        return words.intersection(["aaj", "kya", "hua", "hui", "hindi", "batao", "kaise", "kyun", "khabar"]).count >= 2
    }
}

enum WakePhrase {
    static let expression = try! NSRegularExpression(
        pattern: #"(?:^|[\s,])(?:(?:(?:hey|hi|hello|okay|ok|suno|namaste|namaskar|bhai|yaar|good\s+(?:morning|afternoon|evening)|हे|हेलो|हाय|सुनो|नमस्ते|नमस्कार|प्रणाम|जी|भाई|यार)[\s,]+)?(?:flash\s*(?:a\s*\.?\s*i|eye)|फ़?्ल[ैे]श(?:\s*(?:ए\s*आई|एआइ|एआई))?)|(?:hey|hi|hello|okay|ok|suno|namaste|namaskar|bhai|yaar|good\s+(?:morning|afternoon|evening)|हे|हेलो|हाय|सुनो|नमस्ते|नमस्कार|प्रणाम|जी|भाई|यार)[\s,]+flash)(?=$|[\s,.!?।:])"#,
        options: .caseInsensitive)

    // nil means ordinary background speech; an empty string means the name alone.
    static func question(in transcript: String, atStart: Bool = false) -> String? {
        let range = NSRange(transcript.startIndex..., in: transcript)
        let options: NSRegularExpression.MatchingOptions = atStart ? .anchored : []
        guard let wake = expression.firstMatch(in: transcript, options: options, range: range),
              let end = Range(wake.range, in: transcript)?.upperBound else { return nil }
        return String(transcript[end...]).trimmingCharacters(in: .whitespacesAndNewlines.union(.punctuationCharacters))
    }

    static func reply(for transcript: String, hindiMode: Bool, activeLocale: String?) -> (text: String, language: String) {
        let lower = transcript.lowercased()
        let hasDevanagari = transcript.unicodeScalars.contains { (0x0900...0x097F).contains($0.value) }
        let words = Set(lower.split { !$0.isLetter }.map(String.init))
        let hasHinglishWake = !words.isDisjoint(with: ["suno", "namaste", "namaskar", "pranam", "bhai", "yaar", "dost"])
        let useHindi = hindiMode || activeLocale == "hi" || hasDevanagari || SpokenLanguage.isHindi(transcript) || hasHinglishWake

        let isCasual = !words.isDisjoint(with: ["suno", "bhai", "yaar", "dost", "arey"])
            || ["सुनो", "भाई", "यार", "दोस्त", "अरे", "बोलो"].contains { transcript.contains($0) }
        let isNamaste = !words.isDisjoint(with: ["namaste", "namaskar", "pranam"])
            || ["नमस्ते", "नमस्कार", "प्रणाम"].contains { transcript.contains($0) }
        let isHello = words.contains("hello") || transcript.contains("हेलो")
        let isHi = words.contains("hi") || transcript.contains("हाय")

        if useHindi {
            if isCasual { return ("हाँ बताओ, क्या जानना चाहते हो?", "hi") }
            if isNamaste { return ("नमस्ते! आप क्या जानना चाहते हैं?", "hi") }
            if isHello || isHi { return ("हेलो! आप क्या जानना चाहते हैं?", "hi") }
            return ("आप क्या जानना चाहते हैं?", "hi")
        }

        if lower.contains("good morning") { return ("Good morning! What do you want to know?", "en") }
        if lower.contains("good afternoon") { return ("Good afternoon! What do you want to know?", "en") }
        if lower.contains("good evening") { return ("Good evening! What do you want to know?", "en") }
        if isHello { return ("Hello! What do you want to know?", "en") }
        if isHi { return ("Hi! What do you want to know?", "en") }
        return ("What do you want to know?", "en")
    }
}

struct RecognitionPlan: Equatable {
    let languages: [String]
    let allowsAppleSpeech: Bool

    static func choose(hindiMode: Bool, forQuestion: Bool, localEnglish: Bool,
                       localHindi: Bool, appleHindi: Bool, userAllowedAppleSpeech: Bool) -> Self {
        if hindiMode {
            if localHindi { return Self(languages: ["hi"], allowsAppleSpeech: false) }
            if appleHindi && userAllowedAppleSpeech {
                if forQuestion { return Self(languages: ["hi"], allowsAppleSpeech: true) }
                if localEnglish { return Self(languages: ["en"], allowsAppleSpeech: false) }
            }
            return Self(languages: [], allowsAppleSpeech: false)
        }
        let local = [(localEnglish, "en"), (localHindi, "hi")].compactMap { $0.0 ? $0.1 : nil }
        return Self(languages: local, allowsAppleSpeech: false)
    }
}

struct Turn: Codable {
    let role: String
    let text: String
    var storyId: String?
    var searchTopic: String?
    var citationIds: [String]?
}

struct AgentReply: Decodable {
    struct Source: Decodable { let storyId: String }
    let reply: String
    let responseLanguage: String
    let referencedStoryId: String?
    let searchTopic: String?
    let citations: [Source]
}

struct AgentConversation {
    var history: [Turn] = []
    var language = "en"
    var story: String?

    mutating func selectRecognitionLanguage(_ locale: String) {
        language = locale.hasPrefix("hi") ? "hi" : "en"
        history = []
        story = nil
    }

    func request(_ question: String, preferredLanguage: String? = nil) throws -> URLRequest {
        struct Payload: Encodable {
            let message: String
            let conversationLanguage: String
            let preferredLanguage: String?
            let selectedStoryId: String?
            let history: [Turn]
            let conciseMode: Bool
        }
        var request = URLRequest(url: URL(string: "http://127.0.0.1:4000/api/agent/chat")!)
        request.httpMethod = "POST"
        request.timeoutInterval = 35
        request.setValue("application/json", forHTTPHeaderField: "Content-Type")
        request.setValue("mac-background-reader", forHTTPHeaderField: "x-flashai-user")
        request.httpBody = try JSONEncoder().encode(Payload(message: question, conversationLanguage: language,
            preferredLanguage: preferredLanguage,
            selectedStoryId: story, history: Array(history.suffix(6)), conciseMode: true))
        return request
    }

    mutating func remember(_ question: String, _ answer: AgentReply) {
        history.append(Turn(role: "user", text: question, storyId: story))
        history.append(Turn(role: "assistant", text: answer.reply, storyId: answer.referencedStoryId,
            searchTopic: answer.searchTopic, citationIds: answer.citations.map(\.storyId)))
        history = Array(history.suffix(6))
        language = answer.responseLanguage
        story = answer.referencedStoryId
    }
}
