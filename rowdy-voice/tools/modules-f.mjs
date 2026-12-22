// Subfolder module sources: php (10 subfolders).
export const filesF = {
"php/config/config.php": `<?php
declare(strict_types=1);
/** Rowdy Voice config (PHP). Mirrors ../../protocol.json. */
final class RowdyConfig
{
    public const LABEL = 'AI voice — not a real human';
    public const API_BASE = 'https://apiv2.areturns13.workers.dev';
    public const CHAT_PATH = '/chat';
    public const USER_AGENT = 'RowdyVoice/1.0 (+https://github.com/Rowdy-AI-HQ/Rowdy/tree/main/rowdy-voice/php)';
    public const KOKORO_MODEL = 'onnx-community/Kokoro-82M-v1.0-ONNX';
    public const VOICE_NAME = 'af_heart';
    public const RATE = 0.96;
    public const PITCH = 1.0;
    public static function chatUrl(): string { return self::API_BASE . self::CHAT_PATH; }
}
`,
"php/voices/voices.php": `<?php
declare(strict_types=1);
/** Voice catalog, ranking, sentence pauses (PHP). */
final class RowdyVoices
{
    public const KOKORO_VOICES = [
        ['af_heart', 'Kokoro Heart — most human-like (AI, free)'],
        ['af_bella', 'Kokoro Bella (AI, free)'], ['af_nicole', 'Kokoro Nicole (AI, free)'],
        ['af_sarah', 'Kokoro Sarah (AI, free)'], ['am_michael', 'Kokoro Michael (AI, free)'],
        ['bf_emma', 'Kokoro Emma, British (AI, free)'], ['bm_george', 'Kokoro George, British (AI, free)'],
    ];

    public static function humanVoiceScore(string $name, string $lang = 'en-US'): int
    {
        $n = strtolower($name); $l = strtolower($lang);
        $score = str_starts_with($l, 'en') ? 20 : 0;
        if ($l === 'en-us') $score += 25;
        foreach (['natural'=>60,'neural'=>55,'premium'=>50,'enhanced'=>45,'siri'=>45,
                  'google us english'=>40,'aria'=>35,'jenny'=>35,'samantha'=>30,
                  'microsoft'=>15,'google'=>15] as $key => $points) {
            if (str_contains($n, $key)) $score += $points;
        }
        foreach (['compact','espeak','robot','fred','zarvox','trinoids','whisper','bells'] as $bad) {
            if (str_contains($n, $bad)) $score -= 60;
        }
        return $score;
    }

    public static function sortHumanVoices(array $voices): array
    {
        usort($voices, fn($a, $b) =>
            self::humanVoiceScore($b[0], $b[1] ?? 'en-US') <=> self::humanVoiceScore($a[0], $a[1] ?? 'en-US'));
        return $voices;
    }

    public static function splitSentences(string $text): array
    {
        $clean = trim(preg_replace('/\\s+/', ' ', $text));
        if ($clean === '') return [];
        return array_values(array_filter(preg_split('/(?<=[.!?])\\s+/', $clean)));
    }

    public static function sentencePauseMs(string $sentence): int
    {
        $s = trim($sentence);
        if ($s === '') return 120;
        return match (substr($s, -1)) {
            '?', '!' => 420, '.' => 320, ';', ':' => 220, ',' => 160, default => 120,
        };
    }
}
`,
"php/api/api.php": `<?php
declare(strict_types=1);
require_once __DIR__ . '/../config/config.php';
/** Rowdy APIv2 client (PHP) with typed errors. */
final class RowdyVoiceException extends Exception
{
    public function __construct(string $message, public string $errorCode = 'rowdy-voice', public int $status = 0)
    {
        parent::__construct($message);
    }
    public function retryable(): bool
    {
        return $this->status === 429 || $this->status >= 500 || $this->errorCode === 'network';
    }
}

final class RowdyApi
{
    public static function extractReply(array $data): string
    {
        foreach (['reply','response','message','output','text','answer'] as $key) {
            if (isset($data[$key]) && is_string($data[$key]) && trim($data[$key]) !== '') {
                return trim($data[$key]);
            }
        }
        return '';
    }

    public static function askRowdy(string $message): string
    {
        $context = stream_context_create(['http' => [
            'method' => 'POST', 'timeout' => 60, 'ignore_errors' => true,
            'header' => "Content-Type: application/json\r\nAccept: application/json\r\n"
                      . 'User-Agent: ' . RowdyConfig::USER_AGENT . "\r\n",
            'content' => json_encode(['message' => $message]),
        ]]);
        $raw = @file_get_contents(RowdyConfig::chatUrl(), false, $context);
        $status = 0;
        foreach ($http_response_header ?? [] as $header) {
            if (preg_match('#^HTTP/\\S+ (\\d+)#', $header, $m)) $status = (int) $m[1];
        }
        if ($raw === false) {
            throw new RowdyVoiceException('Rowdy API unreachable', 'network', 0);
        }
        if ($status < 200 || $status >= 300) {
            $code = $status === 403 ? 'forbidden' : ($status === 429 ? 'rate-limited'
                  : ($status >= 500 ? 'api-down' : 'api-error'));
            throw new RowdyVoiceException('Rowdy API ' . $status, $code, $status);
        }
        $reply = self::extractReply(json_decode($raw, true) ?? []);
        if ($reply === '') {
            throw new RowdyVoiceException('Rowdy API returned an empty reply', 'empty-reply', $status);
        }
        return $reply;
    }
}
`,
"php/tts/tts.php": `<?php
declare(strict_types=1);
require_once __DIR__ . '/../voices/voices.php';
/**
 * Text-to-speech (PHP): sentence speech with pauses.
 * Default speaker prints; pass an espeak/Kokoro speaker to hear it
 * (Kokoro af_heart, speed 0.96 — AI voice, not a real human).
 */
final class RowdyTts
{
    public static function printSpeaker(string $sentence): void
    {
        echo '[speak] ' . $sentence . PHP_EOL;
    }

    public static function speakSentences(string $text, ?callable $speak = null): int
    {
        $speak ??= [self::class, 'printSpeaker'];
        $sentences = RowdyVoices::splitSentences($text);
        foreach ($sentences as $i => $sentence) {
            $speak($sentence);
            if ($i + 1 < count($sentences)) {
                usleep(RowdyVoices::sentencePauseMs($sentence) * 1000);
            }
        }
        return count($sentences);
    }

    public static function espeakSpeaker(string $sentence): void
    {
        exec('espeak -s 155 -p 50 ' . escapeshellarg($sentence));
    }
}
`,
"php/stt/stt.php": `<?php
declare(strict_types=1);
/** Speech-to-text (PHP): transcript cleanup + stdin source. */
final class RowdyStt
{
    public static function normalizeTranscript(string $text): string
    {
        $clean = trim(preg_replace('/\\s+/', ' ', $text));
        return preg_replace('/^(hey |hi )?rowdy[,!]?\\s+/i', '', $clean);
    }

    public static function listenStdin(): string
    {
        $line = fgets(STDIN);
        return self::normalizeTranscript($line === false ? '' : $line);
    }
}
`,
"php/bridge/bridge.php": `<?php
declare(strict_types=1);
require_once __DIR__ . '/../config/config.php';
require_once __DIR__ . '/../voices/voices.php';
/** Bridge (PHP): JSON-lines speak messages for the JS bridge. */
final class RowdyBridge
{
    public static function messages(string $text): array
    {
        return array_map(fn($sentence) => [
            'type' => 'speak', 'text' => $sentence,
            'pauseMs' => RowdyVoices::sentencePauseMs($sentence),
            'voice' => RowdyConfig::VOICE_NAME, 'rate' => RowdyConfig::RATE,
            'pitch' => RowdyConfig::PITCH, 'label' => RowdyConfig::LABEL,
        ], RowdyVoices::splitSentences($text));
    }

    public static function jsonLines(string $text): string
    {
        return implode("\n", array_map(fn($m) => json_encode($m), self::messages($text)));
    }

    public static function parseLine(string $line): ?array
    {
        $data = json_decode($line, true);
        return is_array($data) && ($data['type'] ?? null) === 'speak' ? $data : null;
    }
}
`,
"php/src/RowdyVoice.php": `<?php
declare(strict_types=1);
require_once __DIR__ . '/../api/api.php';
require_once __DIR__ . '/../tts/tts.php';
/** Rowdy Voice PHP library entry. */
final class RowdyVoiceLibrary
{
    public function ask(string $message): string
    {
        return RowdyApi::askRowdy($message);
    }

    public function askAndSpeak(string $message, ?callable $speak = null): int
    {
        return RowdyTts::speakSentences(RowdyApi::askRowdy($message), $speak);
    }
}
`,
"php/cli/cli.php": `<?php
declare(strict_types=1);
require_once __DIR__ . '/../src/RowdyVoice.php';
/** Rowdy Voice CLI (PHP): php cli/cli.php "Hello Rowdy" */
$message = implode(' ', array_slice($argv, 1)) ?: 'Hello Rowdy';
$count = (new RowdyVoiceLibrary())->askAndSpeak($message);
echo '(' . $count . ' sentence(s))' . PHP_EOL;
`,
"php/examples/example.php": `<?php
declare(strict_types=1);
require_once __DIR__ . '/../src/RowdyVoice.php';
/** Example (PHP): ask Rowdy and speak sentence by sentence. */
$sentences = (new RowdyVoiceLibrary())->askAndSpeak(
    implode(' ', array_slice($argv, 1)) ?: 'Say hello in one short sentence.');
echo 'Spoke ' . $sentences . ' sentence(s).' . PHP_EOL;
`,
"php/tests/test-voice.php": `<?php
declare(strict_types=1);
require_once __DIR__ . '/../config/config.php';
require_once __DIR__ . '/../api/api.php';
require_once __DIR__ . '/../tts/tts.php';
require_once __DIR__ . '/../stt/stt.php';
require_once __DIR__ . '/../bridge/bridge.php';
/** Self-checks (PHP): php tests/test-voice.php */
function check(bool $ok, string $name): void
{
    if (!$ok) { fwrite(STDERR, 'FAILED: ' . $name . PHP_EOL); exit(1); }
    echo 'ok - ' . $name . PHP_EOL;
}
check(RowdyConfig::chatUrl() === 'https://apiv2.areturns13.workers.dev/chat', 'chat url');
check(RowdyConfig::VOICE_NAME === 'af_heart' && RowdyConfig::RATE === 0.96, 'voice settings');
check(RowdyApi::extractReply(['text' => ' fallback ']) === 'fallback', 'extract reply');
check(count(RowdyVoices::splitSentences('Hi. Really? Yes!')) === 3, 'split sentences');
check(RowdyVoices::sentencePauseMs('Hi.') === 320, 'period pause');
check(RowdyVoices::sentencePauseMs('Really?') === 420, 'question pause');
$sorted = RowdyVoices::sortHumanVoices([['eSpeak','en-US'], ['Aria Natural','en-US']]);
check($sorted[0][0] === 'Aria Natural', 'human voices first');
$spoken = [];
RowdyTts::speakSentences('Hi. Bye.', function ($s) use (&$spoken) { $spoken[] = $s; });
check($spoken === ['Hi.', 'Bye.'], 'tts order');
check(RowdyStt::normalizeTranscript('Hey Rowdy, hello there') === 'hello there', 'stt cleanup');
check(RowdyBridge::parseLine(RowdyBridge::jsonLines('Hi.'))['text'] === 'Hi.', 'bridge line');
echo 'All PHP voice module checks passed.' . PHP_EOL;
`,
};
