// Subfolder module sources: swift, csharp (10 subfolders each).
export const filesE = {
"swift/config/Config.swift": `import Foundation
/// Rowdy Voice config (Swift). Mirrors ../../protocol.json.
public enum RowdyConfig {
    public static let label = "AI voice — not a real human"
    public static let apiBase = "https://apiv2.areturns13.workers.dev"
    public static let chatPath = "/chat"
    public static let userAgent = "RowdyVoice/1.0 (+https://github.com/Rowdy-AI-HQ/Rowdy/tree/main/rowdy-voice/swift)"
    public static let kokoroModel = "onnx-community/Kokoro-82M-v1.0-ONNX"
    public static let voiceName = "af_heart"
    public static let rate = 0.96
    public static let pitch = 1.0
    public static var chatURL: URL { URL(string: apiBase + chatPath)! }
}
`,
"swift/voices/Voices.swift": `import Foundation
/// Voice catalog, ranking, sentence pauses (Swift).
public enum RowdyVoices {
    public static let kokoroVoices: [(String, String)] = [
        ("af_heart", "Kokoro Heart — most human-like (AI, free)"),
        ("af_bella", "Kokoro Bella (AI, free)"), ("af_nicole", "Kokoro Nicole (AI, free)"),
        ("af_sarah", "Kokoro Sarah (AI, free)"), ("am_michael", "Kokoro Michael (AI, free)"),
        ("bf_emma", "Kokoro Emma, British (AI, free)"), ("bm_george", "Kokoro George, British (AI, free)"),
    ]
    public static func humanVoiceScore(name: String, lang: String = "en-US") -> Int {
        let n = name.lowercased(); let l = lang.lowercased()
        var score = l.hasPrefix("en") ? 20 : 0
        if l == "en-us" { score += 25 }
        for (key, points) in [("natural",60),("neural",55),("premium",50),("enhanced",45),
            ("siri",45),("google us english",40),("aria",35),("jenny",35),
            ("samantha",30),("microsoft",15),("google",15)] where n.contains(key) {
            score += points
        }
        for bad in ["compact","espeak","robot","fred","zarvox","trinoids","whisper","bells"]
            where n.contains(bad) { score -= 60 }
        return score
    }
    public static func sortHumanVoices(_ voices: [(String, String)]) -> [(String, String)] {
        voices.sorted { humanVoiceScore(name: $0.0, lang: $0.1) > humanVoiceScore(name: $1.0, lang: $1.1) }
    }
    public static func splitSentences(_ text: String) -> [String] {
        let clean = text.split(whereSeparator: { $0.isWhitespace }).joined(separator: " ")
        if clean.isEmpty { return [] }
        var out: [String] = []; var current = ""
        let chars = Array(clean)
        for (i, c) in chars.enumerated() {
            current.append(c)
            if ".!?".contains(c) && (i + 1 == chars.count || chars[i + 1] == " ") {
                out.append(current.trimmingCharacters(in: .whitespaces)); current = ""
            }
        }
        let rest = current.trimmingCharacters(in: .whitespaces)
        if !rest.isEmpty { out.append(rest) }
        return out
    }
    public static func sentencePauseMs(_ sentence: String) -> Int {
        switch sentence.trimmingCharacters(in: .whitespaces).last {
        case "?", "!": return 420
        case ".": return 320
        case ";", ":": return 220
        case ",": return 160
        default: return 120
        }
    }
}
`,
"swift/api/Api.swift": `import Foundation
#if canImport(FoundationNetworking)
import FoundationNetworking
#endif
/// Rowdy APIv2 client (Swift) with typed errors.
public struct RowdyVoiceError: Error, CustomStringConvertible {
    public let message: String; public let code: String; public let status: Int
    public var description: String { message }
    public var retryable: Bool { status == 429 || status >= 500 || code == "network" }
}
public enum RowdyApi {
    public static func extractReply(_ data: [String: Any]) -> String {
        for key in ["reply", "response", "message", "output", "text", "answer"] {
            if let value = data[key] as? String,
               !value.trimmingCharacters(in: .whitespacesAndNewlines).isEmpty {
                return value.trimmingCharacters(in: .whitespacesAndNewlines)
            }
        }
        return ""
    }
    public static func askRowdy(_ message: String) async throws -> String {
        var request = URLRequest(url: RowdyConfig.chatURL)
        request.httpMethod = "POST"
        request.setValue("application/json", forHTTPHeaderField: "Content-Type")
        request.setValue("application/json", forHTTPHeaderField: "Accept")
        request.setValue(RowdyConfig.userAgent, forHTTPHeaderField: "User-Agent")
        request.httpBody = try JSONSerialization.data(withJSONObject: ["message": message])
        let data: Data; let response: URLResponse
        do {
            (data, response) = try await URLSession.shared.data(for: request)
        } catch {
            throw RowdyVoiceError(message: "Rowdy API unreachable: " + error.localizedDescription,
                                  code: "network", status: 0)
        }
        let status = (response as? HTTPURLResponse)?.statusCode ?? 0
        if !(200..<300).contains(status) {
            let code = status == 403 ? "forbidden" : status == 429 ? "rate-limited"
                     : status >= 500 ? "api-down" : "api-error"
            throw RowdyVoiceError(message: "Rowdy API " + String(status), code: code, status: status)
        }
        let json = (try? JSONSerialization.jsonObject(with: data)) as? [String: Any] ?? [:]
        let reply = extractReply(json)
        if reply.isEmpty {
            throw RowdyVoiceError(message: "Rowdy API returned an empty reply", code: "empty-reply", status: status)
        }
        return reply
    }
}
`,
"swift/tts/Tts.swift": `import Foundation
/// Text-to-speech (Swift): sentence speech with pauses.
/// Default speaker prints; on Apple platforms pass an AVSpeechSynthesizer
/// speaker (rate scaled from 0.96, pitch 1.0) or Kokoro af_heart (AI voice).
public enum RowdyTts {
    public static func printSpeaker(_ sentence: String) { print("[speak] " + sentence) }
    @discardableResult
    public static func speakSentences(_ text: String, speak: (String) -> Void) -> Int {
        let sentences = RowdyVoices.splitSentences(text)
        for (i, sentence) in sentences.enumerated() {
            speak(sentence)
            if i + 1 < sentences.count {
                Thread.sleep(forTimeInterval: Double(RowdyVoices.sentencePauseMs(sentence)) / 1000.0)
            }
        }
        return sentences.count
    }
}
`,
"swift/stt/Stt.swift": `import Foundation
/// Speech-to-text (Swift): transcript cleanup + stdin source.
/// On Apple platforms, feed SFSpeechRecognizer results into normalizeTranscript.
public enum RowdyStt {
    public static func normalizeTranscript(_ text: String) -> String {
        var clean = text.split(whereSeparator: { $0.isWhitespace }).joined(separator: " ")
        let lower = clean.lowercased()
        for prefix in ["hey rowdy, ", "hey rowdy ", "hi rowdy, ", "hi rowdy ", "rowdy, ", "rowdy "] {
            if lower.hasPrefix(prefix) {
                clean = String(clean.dropFirst(prefix.count))
                break
            }
        }
        return clean.trimmingCharacters(in: .whitespaces)
    }
    public static func listenStdin() -> String { normalizeTranscript(readLine() ?? "") }
}
`,
"swift/bridge/Bridge.swift": `import Foundation
/// Bridge (Swift): JSON-lines speak messages for the JS bridge.
public enum RowdyBridge {
    public static func bridgeMessages(_ text: String) -> [[String: Any]] {
        RowdyVoices.splitSentences(text).map { sentence in
            ["type": "speak", "text": sentence,
             "pauseMs": RowdyVoices.sentencePauseMs(sentence),
             "voice": RowdyConfig.voiceName, "rate": RowdyConfig.rate,
             "pitch": RowdyConfig.pitch, "label": RowdyConfig.label]
        }
    }
    public static func bridgeJsonLines(_ text: String) -> String {
        bridgeMessages(text).map { message in
            let data = try! JSONSerialization.data(withJSONObject: message)
            return String(data: data, encoding: .utf8)!
        }.joined(separator: "\n")
    }
    public static func parseBridgeLine(_ line: String) -> [String: Any]? {
        guard let data = line.data(using: .utf8),
              let json = try? JSONSerialization.jsonObject(with: data) as? [String: Any],
              json["type"] as? String == "speak" else { return nil }
        return json
    }
}
`,
"swift/src/RowdyVoice.swift": `import Foundation
/// Rowdy Voice Swift library entry.
public struct RowdyVoiceLibrary {
    public init() {}
    public func ask(_ message: String) async throws -> String {
        try await RowdyApi.askRowdy(message)
    }
    public func askAndSpeak(_ message: String, speak: (String) -> Void) async throws -> Int {
        let reply = try await RowdyApi.askRowdy(message)
        return RowdyTts.speakSentences(reply, speak: speak)
    }
}
`,
"swift/cli/Cli.swift": `import Foundation
/// Rowdy Voice CLI (Swift): swiftc $(find . -name '*.swift') -o voice && ./voice "Hello Rowdy"
/// (the root client owns @main; this CLI runs via RowdyCli.run())
public enum RowdyCli {
    public static func run(arguments: [String]) async throws -> Int {
        let message = arguments.isEmpty ? "Hello Rowdy" : arguments.joined(separator: " ")
        let count = try await RowdyVoiceLibrary().askAndSpeak(message, speak: RowdyTts.printSpeaker)
        print("(" + String(count) + " sentence(s))")
        return count
    }
}
`,
"swift/examples/Example.swift": `import Foundation
/// Example (Swift): ask Rowdy and speak sentence by sentence.
public enum RowdyExample {
    public static func run() async throws {
        let count = try await RowdyVoiceLibrary().askAndSpeak(
            "Say hello in one short sentence.", speak: RowdyTts.printSpeaker)
        print("Spoke " + String(count) + " sentence(s).")
    }
}
`,
"swift/tests/VoiceTest.swift": `import Foundation
/// Self-checks (Swift): call RowdyVoiceTest.run() from a test harness.
public enum RowdyVoiceTest {
    private static func check(_ ok: Bool, _ name: String) {
        precondition(ok, "FAILED: " + name)
        print("ok - " + name)
    }
    public static func run() {
        check(RowdyConfig.chatURL.absoluteString == "https://apiv2.areturns13.workers.dev/chat", "chat url")
        check(RowdyConfig.voiceName == "af_heart" && RowdyConfig.rate == 0.96, "voice settings")
        check(RowdyApi.extractReply(["text": " fallback "]) == "fallback", "extract reply")
        check(RowdyVoices.splitSentences("Hi. Really? Yes!").count == 3, "split sentences")
        check(RowdyVoices.sentencePauseMs("Hi.") == 320, "period pause")
        check(RowdyVoices.sentencePauseMs("Really?") == 420, "question pause")
        let sorted = RowdyVoices.sortHumanVoices([("eSpeak", "en-US"), ("Aria Natural", "en-US")])
        check(sorted[0].0 == "Aria Natural", "human voices first")
        var spoken: [String] = []
        RowdyTts.speakSentences("Hi. Bye.") { spoken.append($0) }
        check(spoken == ["Hi.", "Bye."], "tts order")
        check(RowdyStt.normalizeTranscript("Hey Rowdy, hello there") == "hello there", "stt cleanup")
        check(RowdyBridge.parseBridgeLine(RowdyBridge.bridgeJsonLines("Hi."))?["text"] as? String == "Hi.", "bridge line")
        print("All Swift voice module checks passed.")
    }
}
`,
"csharp/config/Config.cs": `namespace RowdyVoice.Config;

/// Rowdy Voice config (C#). Mirrors ../../protocol.json.
public static class VoiceConfig
{
    public const string Label = "AI voice — not a real human";
    public const string ApiBase = "https://apiv2.areturns13.workers.dev";
    public const string ChatPath = "/chat";
    public const string UserAgent =
        "RowdyVoice/1.0 (+https://github.com/Rowdy-AI-HQ/Rowdy/tree/main/rowdy-voice/csharp)";
    public const string KokoroModel = "onnx-community/Kokoro-82M-v1.0-ONNX";
    public const string VoiceName = "af_heart";
    public const double Rate = 0.96;
    public const double Pitch = 1.0;
    public static string ChatUrl() => ApiBase + ChatPath;
}
`,
"csharp/voices/Voices.cs": `using System.Text.RegularExpressions;

namespace RowdyVoice.Voices;

/// Voice catalog, ranking, sentence pauses (C#).
public static class VoiceCatalog
{
    public static readonly (string, string)[] KokoroVoices =
    {
        ("af_heart", "Kokoro Heart — most human-like (AI, free)"),
        ("af_bella", "Kokoro Bella (AI, free)"), ("af_nicole", "Kokoro Nicole (AI, free)"),
        ("af_sarah", "Kokoro Sarah (AI, free)"), ("am_michael", "Kokoro Michael (AI, free)"),
        ("bf_emma", "Kokoro Emma, British (AI, free)"), ("bm_george", "Kokoro George, British (AI, free)"),
    };

    public static int HumanVoiceScore(string name, string lang = "en-US")
    {
        string n = (name ?? "").ToLowerInvariant();
        string l = (lang ?? "").ToLowerInvariant();
        int score = l.StartsWith("en") ? 20 : 0;
        if (l == "en-us") score += 25;
        foreach (var (key, points) in new[] { ("natural",60),("neural",55),("premium",50),
            ("enhanced",45),("siri",45),("google us english",40),("aria",35),("jenny",35),
            ("samantha",30),("microsoft",15),("google",15) })
            if (n.Contains(key)) score += points;
        foreach (string bad in new[] { "compact","espeak","robot","fred","zarvox","trinoids","whisper","bells" })
            if (n.Contains(bad)) score -= 60;
        return score;
    }

    public static List<(string, string)> SortHumanVoices(IEnumerable<(string, string)> voices) =>
        voices.OrderByDescending(v => HumanVoiceScore(v.Item1, v.Item2)).ToList();

    public static List<string> SplitSentences(string text)
    {
        string clean = Regex.Replace(text ?? "", "\\s+", " ").Trim();
        if (clean.Length == 0) return new List<string>();
        return Regex.Split(clean, "(?<=[.!?])\\s+").Where(s => s.Length > 0).ToList();
    }

    public static int SentencePauseMs(string sentence)
    {
        string s = (sentence ?? "").Trim();
        if (s.Length == 0) return 120;
        return s[^1] switch
        {
            '?' or '!' => 420, '.' => 320, ';' or ':' => 220, ',' => 160, _ => 120,
        };
    }
}
`,
"csharp/api/Api.cs": `using System.Net.Http.Headers;
using System.Text;
using System.Text.Json;
using RowdyVoice.Config;

namespace RowdyVoice.Api;

/// Rowdy APIv2 client (C#) with typed errors.
public sealed class RowdyVoiceException : Exception
{
    public string Code { get; }
    public int Status { get; }
    public RowdyVoiceException(string message, string code, int status) : base(message)
    {
        Code = code; Status = status;
    }
    public bool Retryable => Status == 429 || Status >= 500 || Code == "network";
}

public static class RowdyApi
{
    public static string ExtractReply(JsonElement data)
    {
        foreach (string key in new[] { "reply","response","message","output","text","answer" })
        {
            if (data.ValueKind == JsonValueKind.Object
                && data.TryGetProperty(key, out var value)
                && value.ValueKind == JsonValueKind.String
                && !string.IsNullOrWhiteSpace(value.GetString()))
                return value.GetString()!.Trim();
        }
        return "";
    }

    public static async Task<string> AskRowdyAsync(string message, HttpClient? client = null)
    {
        using var http = client ?? new HttpClient { Timeout = TimeSpan.FromSeconds(60) };
        using var request = new HttpRequestMessage(HttpMethod.Post, VoiceConfig.ChatUrl());
        request.Headers.Accept.Add(new MediaTypeWithQualityHeaderValue("application/json"));
        request.Headers.TryAddWithoutValidation("User-Agent", VoiceConfig.UserAgent);
        request.Content = new StringContent(
            JsonSerializer.Serialize(new { message }), Encoding.UTF8, "application/json");
        HttpResponseMessage res;
        try { res = await http.SendAsync(request); }
        catch (Exception e)
        {
            throw new RowdyVoiceException("Rowdy API unreachable: " + e.Message, "network", 0);
        }
        int status = (int)res.StatusCode;
        if (!res.IsSuccessStatusCode)
        {
            string code = status == 403 ? "forbidden" : status == 429 ? "rate-limited"
                        : status >= 500 ? "api-down" : "api-error";
            throw new RowdyVoiceException("Rowdy API " + status, code, status);
        }
        using var doc = JsonDocument.Parse(await res.Content.ReadAsStringAsync());
        string reply = ExtractReply(doc.RootElement);
        if (reply.Length == 0)
            throw new RowdyVoiceException("Rowdy API returned an empty reply", "empty-reply", status);
        return reply;
    }
}
`,
"csharp/tts/Tts.cs": `using RowdyVoice.Voices;

namespace RowdyVoice.Tts;

/// Text-to-speech (C#): sentence speech with pauses.
/// Default speaker prints; pass a System.Speech/Kokoro speaker to hear it
/// (Kokoro af_heart, speed 0.96 — AI voice, not a real human).
public static class RowdyTts
{
    public static void PrintSpeaker(string sentence) => Console.WriteLine("[speak] " + sentence);

    public static int SpeakSentences(string text, Action<string> speak)
    {
        var sentences = VoiceCatalog.SplitSentences(text);
        for (int i = 0; i < sentences.Count; i++)
        {
            speak(sentences[i]);
            if (i + 1 < sentences.Count)
                Thread.Sleep(VoiceCatalog.SentencePauseMs(sentences[i]));
        }
        return sentences.Count;
    }
}
`,
"csharp/stt/Stt.cs": `using System.Text.RegularExpressions;

namespace RowdyVoice.Stt;

/// Speech-to-text (C#): transcript cleanup + stdin source.
/// Feed System.Speech recognition results into NormalizeTranscript.
public static class RowdyStt
{
    public static string NormalizeTranscript(string text)
    {
        string clean = Regex.Replace(text ?? "", "\\s+", " ").Trim();
        return Regex.Replace(clean, "^(hey |hi )?rowdy[,!]?\\s+", "", RegexOptions.IgnoreCase);
    }

    public static string ListenStdin() => NormalizeTranscript(Console.ReadLine() ?? "");
}
`,
"csharp/bridge/Bridge.cs": `using System.Text.Json;
using RowdyVoice.Config;
using RowdyVoice.Voices;

namespace RowdyVoice.Bridge;

/// Bridge (C#): JSON-lines speak messages for the JS bridge.
public static class RowdyBridge
{
    public static string JsonLines(string text) =>
        string.Join("\n", VoiceCatalog.SplitSentences(text).Select(sentence =>
            JsonSerializer.Serialize(new
            {
                type = "speak", text = sentence,
                pauseMs = VoiceCatalog.SentencePauseMs(sentence),
                voice = VoiceConfig.VoiceName, rate = VoiceConfig.Rate,
                pitch = VoiceConfig.Pitch, label = VoiceConfig.Label,
            })));

    public static bool IsBridgeLine(string line)
    {
        try
        {
            using var doc = JsonDocument.Parse(line);
            return doc.RootElement.TryGetProperty("type", out var type)
                   && type.GetString() == "speak";
        }
        catch { return false; }
    }
}
`,
"csharp/src/RowdyVoice.cs": `using RowdyVoice.Api;
using RowdyVoice.Tts;

namespace RowdyVoice.Src;

/// Rowdy Voice C# library entry.
public sealed class RowdyVoiceLibrary
{
    public Task<string> AskAsync(string message) => RowdyApi.AskRowdyAsync(message);

    public async Task<int> AskAndSpeakAsync(string message, Action<string> speak)
    {
        string reply = await RowdyApi.AskRowdyAsync(message);
        return RowdyTts.SpeakSentences(reply, speak);
    }
}
`,
"csharp/cli/Cli.cs": `using RowdyVoice.Src;
using RowdyVoice.Tts;

namespace RowdyVoice.Cli;

/// Rowdy Voice CLI (C#): call RowdyCli.RunAsync(args) from Program.Main.
public static class RowdyCli
{
    public static async Task<int> RunAsync(string[] args)
    {
        string message = args.Length == 0 ? "Hello Rowdy" : string.Join(" ", args);
        int count = await new RowdyVoiceLibrary().AskAndSpeakAsync(message, RowdyTts.PrintSpeaker);
        Console.WriteLine("(" + count + " sentence(s))");
        return count;
    }
}
`,
"csharp/examples/Example.cs": `using RowdyVoice.Src;
using RowdyVoice.Tts;

namespace RowdyVoice.Examples;

/// Example (C#): ask Rowdy and speak sentence by sentence.
public static class RowdyExample
{
    public static async Task RunAsync()
    {
        int sentences = await new RowdyVoiceLibrary().AskAndSpeakAsync(
            "Say hello in one short sentence.", RowdyTts.PrintSpeaker);
        Console.WriteLine("Spoke " + sentences + " sentence(s).");
    }
}
`,
"csharp/tests/VoiceTest.cs": `using System.Text.Json;
using RowdyVoice.Api;
using RowdyVoice.Bridge;
using RowdyVoice.Config;
using RowdyVoice.Stt;
using RowdyVoice.Tts;
using RowdyVoice.Voices;

namespace RowdyVoice.Tests;

/// Self-checks (C#): call RowdyVoiceTest.Run() from a test harness.
public static class RowdyVoiceTest
{
    private static void Check(bool ok, string name)
    {
        if (!ok) throw new InvalidOperationException("FAILED: " + name);
        Console.WriteLine("ok - " + name);
    }

    public static void Run()
    {
        Check(VoiceConfig.ChatUrl() == "https://apiv2.areturns13.workers.dev/chat", "chat url");
        Check(VoiceConfig.VoiceName == "af_heart" && VoiceConfig.Rate == 0.96, "voice settings");
        using var doc = JsonDocument.Parse("{\"text\":\" fallback \"}");
        Check(RowdyApi.ExtractReply(doc.RootElement) == "fallback", "extract reply");
        Check(VoiceCatalog.SplitSentences("Hi. Really? Yes!").Count == 3, "split sentences");
        Check(VoiceCatalog.SentencePauseMs("Hi.") == 320, "period pause");
        Check(VoiceCatalog.SentencePauseMs("Really?") == 420, "question pause");
        var sorted = VoiceCatalog.SortHumanVoices(new[] { ("eSpeak", "en-US"), ("Aria Natural", "en-US") });
        Check(sorted[0].Item1 == "Aria Natural", "human voices first");
        var spoken = new List<string>();
        RowdyTts.SpeakSentences("Hi. Bye.", spoken.Add);
        Check(spoken.SequenceEqual(new[] { "Hi.", "Bye." }), "tts order");
        Check(RowdyStt.NormalizeTranscript("Hey Rowdy, hello there") == "hello there", "stt cleanup");
        Check(RowdyBridge.IsBridgeLine(RowdyBridge.JsonLines("Hi.")), "bridge line");
        Console.WriteLine("All C# voice module checks passed.");
    }
}
`,
};
