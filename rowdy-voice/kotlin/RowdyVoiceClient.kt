// Rowdy Voice client example (Kotlin/JVM, JDK 11+ HttpClient).
// AI voice — not a real human. Browser default: free Kokoro "af_heart",
// natural rate 0.96, pitch 1.0, brief pauses between sentences.
// Run: kotlinc RowdyVoiceClient.kt -include-runtime -d rowdy.jar && java -jar rowdy.jar "Hello Rowdy"
import java.net.URI
import java.net.http.HttpClient
import java.net.http.HttpRequest
import java.net.http.HttpResponse

object RowdyVoice {
    const val API_BASE = "https://apiv2.areturns13.workers.dev"
    const val VOICE_ENGINE = "kokoro"
    const val VOICE_NAME = "af_heart"
    const val VOICE_RATE = 0.96
    const val VOICE_PITCH = 1.0
}

fun splitSentences(text: String): List<String> =
    text.replace(Regex("\\s+"), " ").trim()
        .split(Regex("(?<=[.!?])\\s+")).filter { it.isNotBlank() }

fun sentencePauseMs(sentence: String): Long = when {
    sentence.trim().endsWith("?") || sentence.trim().endsWith("!") -> 420
    sentence.trim().endsWith(".") -> 320
    else -> 160
}

private fun jsonEscape(s: String): String =
    s.replace("\\", "\\\\").replace("\"", "\\\"").replace("\n", "\\n")

private fun jsonField(json: String, field: String): String {
    val key = "\"" + field + "\":\""
    val start = json.indexOf(key)
    if (start < 0) return ""
    val sb = StringBuilder()
    var j = start + key.length
    while (j < json.length) {
        val c = json[j]
        if (c == '\\' && j + 1 < json.length) {
            val n = json[++j]
            sb.append(if (n == 'n') '\n' else if (n == 't') '\t' else n)
        } else if (c == '"') break else sb.append(c)
        j++
    }
    return sb.toString()
}

fun askRowdy(message: String): String {
    val req = HttpRequest.newBuilder(URI.create(RowdyVoice.API_BASE + "/chat"))
        .header("Content-Type", "application/json").header("Accept", "application/json").header("User-Agent", "RowdyVoice/1.0 (+https://github.com/Rowdy-AI-HQ/Rowdy/tree/main/rowdy-voice/kotlin)")
        .POST(HttpRequest.BodyPublishers.ofString(
            "{\"message\":\"" + jsonEscape(message) + "\"}"))
        .build()
    val res = HttpClient.newHttpClient().send(req, HttpResponse.BodyHandlers.ofString())
    check(res.statusCode() == 200) { "Rowdy API " + res.statusCode() }
    for (field in listOf("reply", "response", "message", "text")) {
        val value = jsonField(res.body(), field)
        if (value.isNotBlank()) return value
    }
    return ""
}

fun main(args: Array<String>) {
    val message = if (args.isEmpty()) "Hello Rowdy" else args.joinToString(" ")
    for (sentence in splitSentences(askRowdy(message))) {
        println(sentence) // speak with Kokoro VOICE_NAME at VOICE_RATE / VOICE_PITCH
        Thread.sleep(sentencePauseMs(sentence))
    }
}
