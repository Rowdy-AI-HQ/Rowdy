// Rowdy Voice client example (C# / .NET 6+, no packages needed).
// AI voice — not a real human. Browser default: free Kokoro "af_heart",
// natural rate 0.96, pitch 1.0, brief pauses between sentences.
// Run: dotnet new console -o rowdy-voice-csharp, replace Program.cs, then
//      dotnet run --project rowdy-voice-csharp -- "Hello Rowdy"
using System.Net.Http.Json;
using System.Text.Json;
using System.Text.RegularExpressions;

public static class RowdyVoice
{
    public const string ApiBase = "https://apiv2.areturns13.workers.dev";
    public const string Engine = "kokoro";
    public const string Name = "af_heart";
    public const double Rate = 0.96;
    public const double Pitch = 1.0;

    public static string[] SplitSentences(string text)
    {
        var clean = Regex.Replace(text ?? "", "\\s+", " ").Trim();
        return Regex.Split(clean, "(?<=[.!?])\\s+")
            .Where(s => !string.IsNullOrWhiteSpace(s)).ToArray();
    }

    public static int SentencePauseMs(string sentence)
    {
        var s = sentence.Trim();
        if (s.EndsWith("?") || s.EndsWith("!")) return 420;
        if (s.EndsWith(".")) return 320;
        return 160;
    }

    public static async Task<string> AskRowdy(string message)
    {
        using var http = new HttpClient(); http.DefaultRequestHeaders.UserAgent.ParseAdd("RowdyVoice/1.0 (+https://github.com/Rowdy-AI-HQ/Rowdy/tree/main/rowdy-voice/csharp)"); http.DefaultRequestHeaders.Accept.ParseAdd("application/json");
        using var res = await http.PostAsJsonAsync(ApiBase + "/chat", new { message });
        res.EnsureSuccessStatusCode();
        using var doc = JsonDocument.Parse(await res.Content.ReadAsStringAsync());
        foreach (var field in new[] { "reply", "response", "message", "text" })
        {
            if (doc.RootElement.TryGetProperty(field, out var value) &&
                value.ValueKind == JsonValueKind.String &&
                !string.IsNullOrWhiteSpace(value.GetString()))
            {
                return value.GetString()!;
            }
        }
        return "";
    }
}

public static class Program
{
    public static async Task Main(string[] args)
    {
        var message = args.Length == 0 ? "Hello Rowdy" : string.Join(" ", args);
        foreach (var sentence in RowdyVoice.SplitSentences(await RowdyVoice.AskRowdy(message)))
        {
            Console.WriteLine(sentence); // speak with Kokoro RowdyVoice.Name at Rate / Pitch
            await Task.Delay(RowdyVoice.SentencePauseMs(sentence));
        }
    }
}
