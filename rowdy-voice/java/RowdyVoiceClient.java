// Rowdy Voice client example (Java 11+, standard library only).
// AI voice — not a real human. Browser default: free Kokoro "af_heart",
// natural rate 0.96, pitch 1.0, brief pauses between sentences.
// Run: java RowdyVoiceClient.java "Hello Rowdy" — shared config: ../protocol.json (same APIv2/Kokoro settings as ../rowdy-voice.js).
import java.net.URI;
import java.net.http.HttpClient;
import java.net.http.HttpRequest;
import java.net.http.HttpResponse;
import java.util.ArrayList;
import java.util.List;

public class RowdyVoiceClient {
    public static final String API_BASE = "https://apiv2.areturns13.workers.dev";
    public static final String VOICE_ENGINE = "kokoro";
    public static final String VOICE_NAME = "af_heart";
    public static final double VOICE_RATE = 0.96;
    public static final double VOICE_PITCH = 1.0;

    public static List<String> splitSentences(String text) {
        List<String> out = new ArrayList<>();
        String clean = text == null ? "" : text.replaceAll("\\s+", " ").trim();
        for (String s : clean.split("(?<=[.!?])\\s+")) {
            if (!s.isBlank()) out.add(s);
        }
        return out;
    }

    public static int sentencePauseMs(String sentence) {
        String s = sentence.trim();
        if (s.endsWith("?") || s.endsWith("!")) return 420;
        if (s.endsWith(".")) return 320;
        return 160;
    }

    private static String jsonEscape(String s) {
        return s.replace("\\", "\\\\").replace("\"", "\\\"")
                .replace("\n", "\\n").replace("\r", "\\r");
    }

    private static String jsonField(String json, String field) {
        String key = "\"" + field + "\":\"";
        int i = json.indexOf(key);
        if (i < 0) return "";
        StringBuilder sb = new StringBuilder();
        for (int j = i + key.length(); j < json.length(); j++) {
            char c = json.charAt(j);
            if (c == '\\' && j + 1 < json.length()) {
                char n = json.charAt(++j);
                sb.append(n == 'n' ? '\n' : n == 't' ? '\t' : n);
            } else if (c == '"') {
                break;
            } else {
                sb.append(c);
            }
        }
        return sb.toString();
    }

    public static String askRowdy(String message) throws Exception {
        HttpRequest req = HttpRequest.newBuilder(URI.create(API_BASE + "/chat"))
            .header("Content-Type", "application/json").header("Accept", "application/json").header("User-Agent", "RowdyVoice/1.0 (+https://github.com/Rowdy-AI-HQ/Rowdy/tree/main/rowdy-voice/java)")
            .POST(HttpRequest.BodyPublishers.ofString(
                "{\"message\":\"" + jsonEscape(message) + "\"}"))
            .build();
        HttpResponse<String> res = HttpClient.newHttpClient()
            .send(req, HttpResponse.BodyHandlers.ofString());
        if (res.statusCode() != 200) {
            throw new IllegalStateException("Rowdy API " + res.statusCode());
        }
        for (String f : new String[] {"reply", "response", "message", "text"}) {
            String v = jsonField(res.body(), f);
            if (!v.isBlank()) return v;
        }
        return "";
    }

    public static void main(String[] args) throws Exception {
        String message = args.length == 0 ? "Hello Rowdy" : String.join(" ", args);
        for (String s : splitSentences(askRowdy(message))) {
            System.out.println(s); // speak with Kokoro VOICE_NAME at VOICE_RATE / VOICE_PITCH
            Thread.sleep(sentencePauseMs(s));
        }
    }
}
