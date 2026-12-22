<?php
// Rowdy Voice client example (PHP 8+, no packages needed).
// AI voice — not a real human. Browser default: free Kokoro "af_heart",
// natural rate 0.96, pitch 1.0, brief pauses between sentences.
// Run: php rowdy-voice-client.php "Hello Rowdy"
declare(strict_types=1);

const ROWDY_API_BASE = 'https://apiv2.areturns13.workers.dev';
const ROWDY_VOICE = ['engine' => 'kokoro', 'name' => 'af_heart', 'rate' => 0.96, 'pitch' => 1.0];

function split_sentences(string $text): array
{
    $clean = trim((string) preg_replace('/\s+/', ' ', $text));
    if ($clean === '') {
        return [];
    }
    return array_values(array_filter(preg_split('/(?<=[.!?])\s+/', $clean)));
}

function sentence_pause_ms(string $sentence): int
{
    $s = trim($sentence);
    if (str_ends_with($s, '?') || str_ends_with($s, '!')) {
        return 420;
    }
    return str_ends_with($s, '.') ? 320 : 160;
}

function ask_rowdy(string $message): string
{
    $context = stream_context_create([
        'http' => [
            'method' => 'POST',
            'header' => "Content-Type: application/json\r\nAccept: application/json\r\nUser-Agent: RowdyVoice/1.0 (+https://github.com/Rowdy-AI-HQ/Rowdy/tree/main/rowdy-voice/php)\r\n",
            'content' => json_encode(['message' => $message], JSON_THROW_ON_ERROR),
            'timeout' => 60,
            'ignore_errors' => true,
        ],
    ]);
    $raw = file_get_contents(ROWDY_API_BASE . '/chat', false, $context);
    if ($raw === false) {
        throw new RuntimeException('Rowdy API request failed');
    }
    $data = json_decode($raw, true, 512, JSON_THROW_ON_ERROR);
    foreach (['reply', 'response', 'message', 'text'] as $field) {
        if (!empty($data[$field]) && is_string($data[$field])) {
            return $data[$field];
        }
    }
    return '';
}

if (PHP_SAPI === 'cli' && realpath((string) ($argv[0] ?? '')) === __FILE__) {
    $message = trim(implode(' ', array_slice($argv, 1))) ?: 'Hello Rowdy';
    foreach (split_sentences(ask_rowdy($message)) as $sentence) {
        echo $sentence . PHP_EOL; // speak with Kokoro ROWDY_VOICE name/rate/pitch
        usleep(sentence_pause_ms($sentence) * 1000);
    }
}
