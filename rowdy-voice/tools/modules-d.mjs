// Subfolder module sources: java, kotlin (10 subfolders each).
export const filesD = {
"java/config/Config.java": `package config;
/** Rowdy Voice config (Java). Mirrors ../../protocol.json. */
public final class Config {
    public static final String LABEL = "AI voice — not a real human";
    public static final String API_BASE = "https://apiv2.areturns13.workers.dev";
    public static final String CHAT_PATH = "/chat";
    public static final String USER_AGENT =
        "RowdyVoice/1.0 (+https://github.com/Rowdy-AI-HQ/Rowdy/tree/main/rowdy-voice/java)";
    public static final String KOKORO_MODEL = "onnx-community/Kokoro-82M-v1.0-ONNX";
    public static final String VOICE_NAME = "af_heart";
    public static final double RATE = 0.96;
    public static final double PITCH = 1.0;
    private Config() {}
    public static String chatUrl() { return API_BASE + CHAT_PATH; }
}
`,
"java/voices/Voices.java": `package voices;
import java.util.*;
/** Voice catalog, ranking, sentence pauses (Java). */
public final class Voices {
    public static final String[][] KOKORO_VOICES = {
        {"af_heart", "Kokoro Heart — most human-like (AI, free)"},
        {"af_bella", "Kokoro Bella (AI, free)"}, {"af_nicole", "Kokoro Nicole (AI, free)"},
        {"af_sarah", "Kokoro Sarah (AI, free)"}, {"am_michael", "Kokoro Michael (AI, free)"},
        {"bf_emma", "Kokoro Emma, British (AI, free)"}, {"bm_george", "Kokoro George, British (AI, free)"},
    };
    private Voices() {}
    public static int humanVoiceScore(String name, String lang) {
        String n = name == null ? "" : name.toLowerCase();
        String l = lang == null ? "" : lang.toLowerCase();
        int score = l.startsWith("en") ? 20 : 0;
        if (l.equals("en-us")) score += 25;
        Map<String, Integer> points = Map.ofEntries(
            Map.entry("natural",60), Map.entry("neural",55), Map.entry("premium",50),
            Map.entry("enhanced",45), Map.entry("siri",45), Map.entry("google us english",40),
            Map.entry("aria",35), Map.entry("jenny",35), Map.entry("samantha",30),
            Map.entry("microsoft",15), Map.entry("google",15));
        for (var e : points.entrySet()) if (n.contains(e.getKey())) score += e.getValue();
        for (String bad : new String[]{"compact","espeak","robot","fred","zarvox","trinoids","whisper","bells"})
            if (n.contains(bad)) score -= 60;
        return score;
    }
    public static List<String[]> sortHumanVoices(List<String[]> voices) {
        List<String[]> out = new ArrayList<>(voices);
        out.sort((a, b) -> humanVoiceScore(b[0], b.length > 1 ? b[1] : "en-US")
                           - humanVoiceScore(a[0], a.length > 1 ? a[1] : "en-US"));
        return out;
    }
    public static List<String> splitSentences(String text) {
        String clean = text == null ? "" : text.replaceAll("\\s+", " ").trim();
        if (clean.isEmpty()) return List.of();
        return Arrays.asList(clean.split("(?<=[.!?])\\s+"));
    }
    public static int sentencePauseMs(String sentence) {
        String s = sentence == null ? "" : sentence.trim();
        if (s.isEmpty()) return 120;
        return switch (s.charAt(s.length() - 1)) {
            case '?', '!' -> 420; case '.' -> 320;
            case ';', ':' -> 220; case ',' -> 160; default -> 120;
        };
    }
}
`,
"java/api/Api.java": `package api;
import config.Config;
import java.net.URI;
import java.net.http.*;
import java.time.Duration;
import java.util.regex.*;
/** Rowdy APIv2 client (Java) with typed errors. */
public final class Api {
    public static final class RowdyVoiceException extends Exception {
        public final String code; public final int status;
        public RowdyVoiceException(String message, String code, int status) {
            super(message); this.code = code; this.status = status;
        }
        public boolean retryable() { return status == 429 || status >= 500 || code.equals("network"); }
    }
    private Api() {}
    public static String extractReply(String json) {
        if (json == null) return "";
        for (String key : new String[]{"reply","response","message","output","text","answer"}) {
            Matcher m = Pattern.compile("\"" + key + "\"\\s*:\\s*\"((?:\\\\.|[^\"\\\\])*)\"").matcher(json);
            if (m.find()) {
                String v = m.group(1).replace("\\n", "\n").replace("\\\"", "\"").trim();
                if (!v.isEmpty()) return v;
            }
        }
        return "";
    }
    public static String askRowdy(String message) throws RowdyVoiceException {
        String body = "{\"message\":\"" + message.replace("\\\\", "\\\\\\\\").replace("\"", "\\\"") + "\"}";
        HttpRequest request = HttpRequest.newBuilder(URI.create(Config.chatUrl()))
            .timeout(Duration.ofSeconds(60))
            .header("Content-Type", "application/json")
            .header("Accept", "application/json")
            .header("User-Agent", Config.USER_AGENT)
            .POST(HttpRequest.BodyPublishers.ofString(body)).build();
        HttpResponse<String> res;
        try {
            res = HttpClient.newHttpClient().send(request, HttpResponse.BodyHandlers.ofString());
        } catch (Exception e) {
            throw new RowdyVoiceException("Rowdy API unreachable: " + e.getMessage(), "network", 0);
        }
        int status = res.statusCode();
        if (status < 200 || status >= 300) {
            String code = status == 403 ? "forbidden" : status == 429 ? "rate-limited"
                        : status >= 500 ? "api-down" : "api-error";
            throw new RowdyVoiceException("Rowdy API " + status, code, status);
        }
        String reply = extractReply(res.body());
        if (reply.isEmpty()) throw new RowdyVoiceException("Rowdy API returned an empty reply", "empty-reply", status);
        return reply;
    }
}
`,
"java/tts/Tts.java": `package tts;
import java.util.List;
import java.util.function.Consumer;
import voices.Voices;
/** Text-to-speech (Java): sentence speech with pauses.
 *  Default speaker prints; pass a Kokoro/FreeTTS/espeak speaker to hear it
 *  (Kokoro af_heart, speed 0.96 — AI voice, not a real human). */
public final class Tts {
    private Tts() {}
    public static void printSpeaker(String sentence) { System.out.println("[speak] " + sentence); }
    public static int speakSentences(String text, Consumer<String> speak) {
        List<String> sentences = Voices.splitSentences(text);
        for (int i = 0; i < sentences.size(); i++) {
            speak.accept(sentences.get(i));
            if (i + 1 < sentences.size()) {
                try { Thread.sleep(Voices.sentencePauseMs(sentences.get(i))); }
                catch (InterruptedException e) { Thread.currentThread().interrupt(); break; }
            }
        }
        return sentences.size();
    }
    public static void espeakSpeaker(String sentence) {
        try { new ProcessBuilder("espeak", "-s", "155", "-p", "50", sentence).start().waitFor(); }
        catch (Exception ignored) { /* espeak not installed */ }
    }
}
`,
"java/stt/Stt.java": `package stt;
import java.io.*;
import java.nio.charset.StandardCharsets;
/** Speech-to-text (Java): transcript cleanup + stdin source. */
public final class Stt {
    private Stt() {}
    public static String normalizeTranscript(String text) {
        String clean = text == null ? "" : text.replaceAll("\\s+", " ").trim();
        return clean.replaceFirst("(?i)^(hey |hi )?rowdy[,!]?\\s+", "");
    }
    public static String listenStdin() throws IOException {
        BufferedReader reader = new BufferedReader(new InputStreamReader(System.in, StandardCharsets.UTF_8));
        String line = reader.readLine();
        return normalizeTranscript(line == null ? "" : line);
    }
}
`,
"java/bridge/Bridge.java": `package bridge;
import config.Config;
import java.util.*;
import java.util.stream.Collectors;
import voices.Voices;
/** Bridge (Java): JSON-lines speak messages for the JS bridge. */
public final class Bridge {
    private Bridge() {}
    private static String esc(String s) { return s.replace("\\\\", "\\\\\\\\").replace("\"", "\\\""); }
    public static List<String> bridgeJsonLinesList(String text) {
        return Voices.splitSentences(text).stream().map(s ->
            "{\"type\":\"speak\",\"text\":\"" + esc(s) + "\",\"pauseMs\":" + Voices.sentencePauseMs(s)
            + ",\"voice\":\"" + Config.VOICE_NAME + "\",\"rate\":" + Config.RATE
            + ",\"pitch\":" + Config.PITCH + ",\"label\":\"" + esc(Config.LABEL) + "\"}")
            .collect(Collectors.toList());
    }
    public static String bridgeJsonLines(String text) { return String.join("\n", bridgeJsonLinesList(text)); }
    public static boolean isBridgeLine(String line) {
        return line != null && line.contains("\"type\":\"speak\"");
    }
}
`,
"java/src/RowdyVoice.java": `package src;
import api.Api;
import java.util.function.Consumer;
import tts.Tts;
/** Rowdy Voice Java library entry. */
public final class RowdyVoice {
    public String ask(String message) throws Api.RowdyVoiceException { return Api.askRowdy(message); }
    public int askAndSpeak(String message, Consumer<String> speak) throws Api.RowdyVoiceException {
        return Tts.speakSentences(Api.askRowdy(message), speak);
    }
}
`,
"java/cli/Cli.java": `package cli;
import src.RowdyVoice;
import tts.Tts;
/** Rowdy Voice CLI (Java):
 *  javac -d out $(find . -name '*.java') && java -cp out cli.Cli "Hello Rowdy" */
public final class Cli {
    public static void main(String[] args) throws Exception {
        String message = args.length == 0 ? "Hello Rowdy" : String.join(" ", args);
        int count = new RowdyVoice().askAndSpeak(message, Tts::printSpeaker);
        System.out.println("(" + count + " sentence(s))");
    }
}
`,
"java/examples/Example.java": `package examples;
import src.RowdyVoice;
import tts.Tts;
/** Example (Java): ask Rowdy and speak sentence by sentence. */
public final class Example {
    public static void main(String[] args) throws Exception {
        String message = args.length == 0 ? "Say hello in one short sentence." : String.join(" ", args);
        int sentences = new RowdyVoice().askAndSpeak(message, Tts::printSpeaker);
        System.out.println("Spoke " + sentences + " sentence(s).");
    }
}
`,
"java/tests/VoiceTest.java": `package tests;
import api.Api;
import bridge.Bridge;
import config.Config;
import java.util.*;
import stt.Stt;
import tts.Tts;
import voices.Voices;
/** Self-checks (Java): java -cp out tests.VoiceTest */
public final class VoiceTest {
    private static void check(boolean ok, String name) {
        if (!ok) throw new AssertionError("FAILED: " + name);
        System.out.println("ok - " + name);
    }
    public static void main(String[] args) {
        check(Config.chatUrl().equals("https://apiv2.areturns13.workers.dev/chat"), "chat url");
        check(Config.VOICE_NAME.equals("af_heart") && Config.RATE == 0.96, "voice settings");
        check(Api.extractReply("{\"text\":\" fallback \"}").equals("fallback"), "extract reply");
        check(Voices.splitSentences("Hi. Really? Yes!").size() == 3, "split sentences");
        check(Voices.sentencePauseMs("Hi.") == 320 && Voices.sentencePauseMs("Really?") == 420, "pauses");
        List<String[]> sorted = Voices.sortHumanVoices(List.of(
            new String[]{"eSpeak", "en-US"}, new String[]{"Aria Natural", "en-US"}));
        check(sorted.get(0)[0].equals("Aria Natural"), "human voices first");
        List<String> spoken = new ArrayList<>();
        Tts.speakSentences("Hi. Bye.", spoken::add);
        check(spoken.equals(List.of("Hi.", "Bye.")), "tts order");
        check(Stt.normalizeTranscript("Hey Rowdy, hello there").equals("hello there"), "stt cleanup");
        check(Bridge.isBridgeLine(Bridge.bridgeJsonLines("Hi.")), "bridge line");
        System.out.println("All Java voice module checks passed.");
    }
}
`,
"kotlin/config/Config.kt": `package config
/** Rowdy Voice config (Kotlin). Mirrors ../../protocol.json. */
object Config {
    const val LABEL = "AI voice — not a real human"
    const val API_BASE = "https://apiv2.areturns13.workers.dev"
    const val CHAT_PATH = "/chat"
    const val USER_AGENT = "RowdyVoice/1.0 (+https://github.com/Rowdy-AI-HQ/Rowdy/tree/main/rowdy-voice/kotlin)"
    const val KOKORO_MODEL = "onnx-community/Kokoro-82M-v1.0-ONNX"
    const val VOICE_NAME = "af_heart"
    const val RATE = 0.96
    const val PITCH = 1.0
    fun chatUrl(): String = API_BASE + CHAT_PATH
}
`,
"kotlin/voices/Voices.kt": `package voices
/** Voice catalog, ranking, sentence pauses (Kotlin). */
object Voices {
    val KOKORO_VOICES = listOf(
        "af_heart" to "Kokoro Heart — most human-like (AI, free)",
        "af_bella" to "Kokoro Bella (AI, free)", "af_nicole" to "Kokoro Nicole (AI, free)",
        "af_sarah" to "Kokoro Sarah (AI, free)", "am_michael" to "Kokoro Michael (AI, free)",
        "bf_emma" to "Kokoro Emma, British (AI, free)", "bm_george" to "Kokoro George, British (AI, free)",
    )
    fun humanVoiceScore(name: String, lang: String = "en-US"): Int {
        val n = name.lowercase(); val l = lang.lowercase()
        var score = if (l.startsWith("en")) 20 else 0
        if (l == "en-us") score += 25
        for ((key, points) in listOf("natural" to 60, "neural" to 55, "premium" to 50,
            "enhanced" to 45, "siri" to 45, "google us english" to 40, "aria" to 35,
            "jenny" to 35, "samantha" to 30, "microsoft" to 15, "google" to 15)) {
            if (key in n) score += points
        }
        for (bad in listOf("compact","espeak","robot","fred","zarvox","trinoids","whisper","bells")) {
            if (bad in n) score -= 60
        }
        return score
    }
    fun sortHumanVoices(voices: List<Pair<String, String>>): List<Pair<String, String>> =
        voices.sortedByDescending { humanVoiceScore(it.first, it.second) }
    fun splitSentences(text: String): List<String> {
        val clean = text.replace(Regex("\\s+"), " ").trim()
        if (clean.isEmpty()) return emptyList()
        return clean.split(Regex("(?<=[.!?])\\s+")).filter { it.isNotEmpty() }
    }
    fun sentencePauseMs(sentence: String): Int = when (sentence.trim().lastOrNull()) {
        '?', '!' -> 420; '.' -> 320; ';', ':' -> 220; ',' -> 160; else -> 120
    }
}
`,
"kotlin/api/Api.kt": `package api
import config.Config
import java.net.URI
import java.net.http.HttpClient
import java.net.http.HttpRequest
import java.net.http.HttpResponse
import java.time.Duration
/** Rowdy APIv2 client (Kotlin) with typed errors. */
object Api {
    class RowdyVoiceException(message: String, val code: String, val status: Int) : Exception(message) {
        val retryable: Boolean get() = status == 429 || status >= 500 || code == "network"
    }
    fun extractReply(json: String): String {
        for (key in listOf("reply","response","message","output","text","answer")) {
            val match = Regex("\"" + key + "\"\\s*:\\s*\"((?:\\\\.|[^\"\\\\])*)\"").find(json)
            if (match != null) {
                val value = match.groupValues[1].replace("\\n", "\n").replace("\\\"", "\"").trim()
                if (value.isNotEmpty()) return value
            }
        }
        return ""
    }
    fun askRowdy(message: String): String {
        val body = "{\"message\":\"" + message.replace("\\\\", "\\\\\\\\").replace("\"", "\\\"") + "\"}"
        val request = HttpRequest.newBuilder(URI.create(Config.chatUrl()))
            .timeout(Duration.ofSeconds(60))
            .header("Content-Type", "application/json")
            .header("Accept", "application/json")
            .header("User-Agent", Config.USER_AGENT)
            .POST(HttpRequest.BodyPublishers.ofString(body)).build()
        val res = try {
            HttpClient.newHttpClient().send(request, HttpResponse.BodyHandlers.ofString())
        } catch (e: Exception) {
            throw RowdyVoiceException("Rowdy API unreachable: " + e.message, "network", 0)
        }
        val status = res.statusCode()
        if (status !in 200..299) {
            val code = when { status == 403 -> "forbidden"; status == 429 -> "rate-limited"
                              status >= 500 -> "api-down"; else -> "api-error" }
            throw RowdyVoiceException("Rowdy API " + status, code, status)
        }
        val reply = extractReply(res.body())
        if (reply.isEmpty()) throw RowdyVoiceException("Rowdy API returned an empty reply", "empty-reply", status)
        return reply
    }
}
`,
"kotlin/tts/Tts.kt": `package tts
import voices.Voices
/** Text-to-speech (Kotlin): sentence speech with pauses.
 *  Default speaker prints; on Android pass a TextToSpeech speaker with
 *  rate 0.96 / pitch 1.0, or Kokoro af_heart (AI voice, not a real human). */
object Tts {
    fun printSpeaker(sentence: String) { println("[speak] " + sentence) }
    fun speakSentences(text: String, speak: (String) -> Unit): Int {
        val sentences = Voices.splitSentences(text)
        for ((i, sentence) in sentences.withIndex()) {
            speak(sentence)
            if (i + 1 < sentences.size) Thread.sleep(Voices.sentencePauseMs(sentence).toLong())
        }
        return sentences.size
    }
}
`,
"kotlin/stt/Stt.kt": `package stt
/** Speech-to-text (Kotlin): transcript cleanup + stdin source.
 *  On Android, feed RecognizerIntent results into normalizeTranscript. */
object Stt {
    fun normalizeTranscript(text: String): String =
        text.replace(Regex("\\s+"), " ").trim()
            .replace(Regex("^(hey |hi )?rowdy[,!]?\\s+", RegexOption.IGNORE_CASE), "")
    fun listenStdin(): String = normalizeTranscript(readLine() ?: "")
}
`,
"kotlin/bridge/Bridge.kt": `package bridge
import config.Config
import voices.Voices
/** Bridge (Kotlin): JSON-lines speak messages for the JS bridge. */
object Bridge {
    private fun esc(s: String): String = s.replace("\\\\", "\\\\\\\\").replace("\"", "\\\"")
    fun bridgeJsonLines(text: String): String = Voices.splitSentences(text).joinToString("\n") { s ->
        "{\"type\":\"speak\",\"text\":\"" + esc(s) + "\",\"pauseMs\":" + Voices.sentencePauseMs(s) +
        ",\"voice\":\"" + Config.VOICE_NAME + "\",\"rate\":" + Config.RATE +
        ",\"pitch\":" + Config.PITCH + ",\"label\":\"" + esc(Config.LABEL) + "\"}"
    }
    fun isBridgeLine(line: String): Boolean = "\"type\":\"speak\"" in line
}
`,
"kotlin/src/RowdyVoice.kt": `package src
import api.Api
import tts.Tts
/** Rowdy Voice Kotlin library entry. */
class RowdyVoice {
    fun ask(message: String): String = Api.askRowdy(message)
    fun askAndSpeak(message: String, speak: (String) -> Unit): Int =
        Tts.speakSentences(Api.askRowdy(message), speak)
}
`,
"kotlin/cli/Cli.kt": `package cli
import src.RowdyVoice
import tts.Tts
/** Rowdy Voice CLI (Kotlin): kotlinc $(find . -name '*.kt') -include-runtime -d voice.jar
 *  then java -cp voice.jar cli.CliKt "Hello Rowdy" */
fun main(args: Array<String>) {
    val message = if (args.isEmpty()) "Hello Rowdy" else args.joinToString(" ")
    val count = RowdyVoice().askAndSpeak(message, Tts::printSpeaker)
    println("(" + count + " sentence(s))")
}
`,
"kotlin/examples/Example.kt": `package examples
import src.RowdyVoice
import tts.Tts
/** Example (Kotlin): ask Rowdy and speak sentence by sentence. */
fun main(args: Array<String>) {
    val message = if (args.isEmpty()) "Say hello in one short sentence." else args.joinToString(" ")
    val sentences = RowdyVoice().askAndSpeak(message, Tts::printSpeaker)
    println("Spoke " + sentences + " sentence(s).")
}
`,
"kotlin/tests/VoiceTest.kt": `package tests
import api.Api
import bridge.Bridge
import config.Config
import stt.Stt
import tts.Tts
import voices.Voices
/** Self-checks (Kotlin): java -cp voice.jar tests.VoiceTest */
object VoiceTest {
    private fun check(ok: Boolean, name: String) {
        check(ok) { "FAILED: " + name }
        println("ok - " + name)
    }
    @JvmStatic
    fun main(args: Array<String>) {
        check(Config.chatUrl() == "https://apiv2.areturns13.workers.dev/chat", "chat url")
        check(Config.VOICE_NAME == "af_heart" && Config.RATE == 0.96, "voice settings")
        check(Api.extractReply("{\"text\":\" fallback \"}") == "fallback", "extract reply")
        check(Voices.splitSentences("Hi. Really? Yes!").size == 3, "split sentences")
        check(Voices.sentencePauseMs("Hi.") == 320 && Voices.sentencePauseMs("Really?") == 420, "pauses")
        val sorted = Voices.sortHumanVoices(listOf("eSpeak" to "en-US", "Aria Natural" to "en-US"))
        check(sorted[0].first == "Aria Natural", "human voices first")
        val spoken = mutableListOf<String>()
        Tts.speakSentences("Hi. Bye.") { spoken.add(it) }
        check(spoken == listOf("Hi.", "Bye."), "tts order")
        check(Stt.normalizeTranscript("Hey Rowdy, hello there") == "hello there", "stt cleanup")
        check(Bridge.isBridgeLine(Bridge.bridgeJsonLines("Hi.")), "bridge line")
        println("All Kotlin voice module checks passed.")
    }
}
`,
};
