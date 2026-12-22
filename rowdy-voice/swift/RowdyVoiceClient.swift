// Rowdy Voice client example (Swift, Foundation only).
// AI voice — not a real human. Browser default: free Kokoro "af_heart",
// natural rate 0.96, pitch 1.0, brief pauses between sentences.
// Run: swift RowdyVoiceClient.swift "Hello Rowdy"
import Foundation
#if canImport(FoundationNetworking)
import FoundationNetworking
#endif

enum RowdyVoice {
    static let apiBase = "https://apiv2.areturns13.workers.dev"
    static let engine = "kokoro"
    static let name = "af_heart"
    static let rate = 0.96
    static let pitch = 1.0
}

func splitSentences(_ text: String) -> [String] {
    let clean = text.split(whereSeparator: { $0.isWhitespace }).joined(separator: " ")
    var out: [String] = []
    var cur = ""
    for ch in clean {
        cur.append(ch)
        if ch == "." || ch == "!" || ch == "?" {
            out.append(cur.trimmingCharacters(in: .whitespaces))
            cur = ""
        }
    }
    let rest = cur.trimmingCharacters(in: .whitespaces)
    if !rest.isEmpty { out.append(rest) }
    return out.filter { !$0.isEmpty }
}

func sentencePauseMs(_ sentence: String) -> UInt64 {
    if sentence.hasSuffix("?") || sentence.hasSuffix("!") { return 420 }
    if sentence.hasSuffix(".") { return 320 }
    return 160
}

func askRowdy(_ message: String) async throws -> String {
    var req = URLRequest(url: URL(string: RowdyVoice.apiBase + "/chat")!)
    req.httpMethod = "POST"
    req.setValue("application/json", forHTTPHeaderField: "Content-Type"); req.setValue("application/json", forHTTPHeaderField: "Accept"); req.setValue("RowdyVoice/1.0 (+https://github.com/Rowdy-AI-HQ/Rowdy/tree/main/rowdy-voice/swift)", forHTTPHeaderField: "User-Agent")
    req.httpBody = try JSONSerialization.data(withJSONObject: ["message": message])
    let (data, response) = try await URLSession.shared.data(for: req)
    if let http = response as? HTTPURLResponse, http.statusCode != 200 {
        throw NSError(domain: "RowdyVoice", code: http.statusCode)
    }
    let json = try JSONSerialization.jsonObject(with: data) as? [String: Any] ?? [:]
    for field in ["reply", "response", "message", "text"] {
        if let value = json[field] as? String, !value.isEmpty { return value }
    }
    return ""
}

@main
struct RowdyVoiceClient {
    static func main() async throws {
        let args = Array(CommandLine.arguments.dropFirst())
        let message = args.isEmpty ? "Hello Rowdy" : args.joined(separator: " ")
        for sentence in splitSentences(try await askRowdy(message)) {
            print(sentence) // speak with Kokoro RowdyVoice.name at rate / pitch
            try await Task.sleep(nanoseconds: sentencePauseMs(sentence) * 1_000_000)
        }
    }
}
