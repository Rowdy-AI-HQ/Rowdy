// Subfolder module sources: rust, go (10 subfolders each).
export const filesC = {
"rust/config/mod.rs": `//! Rowdy Voice config (Rust). Mirrors ../../protocol.json.
pub const LABEL: &str = "AI voice — not a real human";
pub const API_BASE: &str = "https://apiv2.areturns13.workers.dev";
pub const CHAT_PATH: &str = "/chat";
pub const USER_AGENT: &str = "RowdyVoice/1.0 (+https://github.com/Rowdy-AI-HQ/Rowdy/tree/main/rowdy-voice/rust)";
pub const KOKORO_MODEL: &str = "onnx-community/Kokoro-82M-v1.0-ONNX";
pub const VOICE_NAME: &str = "af_heart";
pub const RATE: f32 = 0.96;
pub const PITCH: f32 = 1.0;
pub fn chat_url() -> String { format!("{}{}", API_BASE, CHAT_PATH) }
`,
"rust/voices/mod.rs": `//! Voice catalog, ranking, sentence pauses (Rust).
pub const KOKORO_VOICES: &[(&str, &str)] = &[
    ("af_heart", "Kokoro Heart — most human-like (AI, free)"),
    ("af_bella", "Kokoro Bella (AI, free)"), ("af_nicole", "Kokoro Nicole (AI, free)"),
    ("af_sarah", "Kokoro Sarah (AI, free)"), ("am_michael", "Kokoro Michael (AI, free)"),
    ("bf_emma", "Kokoro Emma, British (AI, free)"), ("bm_george", "Kokoro George, British (AI, free)"),
];
pub fn human_voice_score(name: &str, lang: &str) -> i32 {
    let n = name.to_lowercase(); let l = lang.to_lowercase();
    let mut score = if l.starts_with("en") { 20 } else { 0 };
    if l == "en-us" { score += 25; }
    for (key, points) in [("natural",60),("neural",55),("premium",50),("enhanced",45),
        ("siri",45),("google us english",40),("aria",35),("jenny",35),
        ("samantha",30),("microsoft",15),("google",15)] {
        if n.contains(key) { score += points; }
    }
    for bad in ["compact","espeak","robot","fred","zarvox","trinoids","whisper","bells"] {
        if n.contains(bad) { score -= 60; }
    }
    score
}
pub fn sort_human_voices(mut voices: Vec<(&str, &str)>) -> Vec<(&str, &str)> {
    voices.sort_by_key(|(name, lang)| -human_voice_score(name, lang));
    voices
}
pub fn split_sentences(text: &str) -> Vec<String> {
    let clean = text.split_whitespace().collect::<Vec<_>>().join(" ");
    let mut out = Vec::new(); let mut start = 0;
    for (i, c) in clean.char_indices() {
        if matches!(c, '.' | '!' | '?') {
            let end = i + c.len_utf8();
            if end == clean.len() || clean[end..].starts_with(' ') {
                out.push(clean[start..end].trim().to_string());
                start = end;
            }
        }
    }
    if start < clean.len() && !clean[start..].trim().is_empty() {
        out.push(clean[start..].trim().to_string());
    }
    out
}
pub fn sentence_pause_ms(sentence: &str) -> u64 {
    match sentence.trim().chars().last() {
        Some('?') | Some('!') => 420, Some('.') => 320,
        Some(';') | Some(':') => 220, Some(',') => 160, _ => 120,
    }
}
pub fn sentence_plan(text: &str) -> Vec<(String, u64)> {
    split_sentences(text).into_iter().map(|s| { let ms = sentence_pause_ms(&s); (s, ms) }).collect()
}
`,
"rust/api/mod.rs": `//! Rowdy APIv2 client (Rust) with typed errors.
use crate::config::{chat_url, USER_AGENT};
use std::fmt;
#[derive(Debug)]
pub struct RowdyVoiceError { pub message: String, pub code: String, pub status: u16 }
impl RowdyVoiceError {
    pub fn new(message: impl Into<String>, code: &str, status: u16) -> Self {
        Self { message: message.into(), code: code.to_string(), status }
    }
    pub fn retryable(&self) -> bool { self.status == 429 || self.status >= 500 || self.code == "network" }
}
impl fmt::Display for RowdyVoiceError {
    fn fmt(&self, f: &mut fmt::Formatter<'_>) -> fmt::Result { write!(f, "{}", self.message) }
}
impl std::error::Error for RowdyVoiceError {}
pub fn extract_reply(data: &serde_json::Value) -> String {
    for key in ["reply", "response", "message", "output", "text", "answer"] {
        if let Some(v) = data.get(key).and_then(|v| v.as_str()) {
            if !v.trim().is_empty() { return v.trim().to_string(); }
        }
    }
    String::new()
}
pub async fn ask_rowdy(message: &str) -> Result<String, RowdyVoiceError> {
    let client = reqwest::Client::new();
    let res = client.post(chat_url())
        .header("User-Agent", USER_AGENT)
        .header("Accept", "application/json")
        .json(&serde_json::json!({ "message": message }))
        .send().await
        .map_err(|e| RowdyVoiceError::new(format!("Rowdy API unreachable: {}", e), "network", 0))?;
    let status = res.status().as_u16();
    if !res.status().is_success() {
        let code = match status { 403 => "forbidden", 429 => "rate-limited", 500..=599 => "api-down", _ => "api-error" };
        return Err(RowdyVoiceError::new(format!("Rowdy API {}", status), code, status));
    }
    let data: serde_json::Value = res.json().await
        .map_err(|e| RowdyVoiceError::new(format!("Bad API JSON: {}", e), "bad-json", status))?;
    let reply = extract_reply(&data);
    if reply.is_empty() {
        return Err(RowdyVoiceError::new("Rowdy API returned an empty reply", "empty-reply", status));
    }
    Ok(reply)
}
`,
"rust/tts/mod.rs": `//! Text-to-speech (Rust): sentence speech with pauses.
//! Default speaker prints; pass a Kokoro/espeak speaker to hear it
//! (Kokoro af_heart, speed 0.96 — AI voice, not a real human).
use crate::voices::sentence_plan;
use std::{thread, time::Duration};
pub fn print_speaker(sentence: &str) { println!("[speak] {}", sentence); }
pub fn speak_sentences<F: FnMut(&str)>(text: &str, mut speak: F) -> usize {
    let plan = sentence_plan(text);
    for (i, (sentence, pause_ms)) in plan.iter().enumerate() {
        speak(sentence);
        if i + 1 < plan.len() { thread::sleep(Duration::from_millis(*pause_ms)); }
    }
    plan.len()
}
pub fn espeak_speaker(sentence: &str) {
    let _ = std::process::Command::new("espeak").args(["-s", "155", "-p", "50", sentence]).status();
}
`,
"rust/stt/mod.rs": `//! Speech-to-text (Rust): transcript cleanup + stdin source.
use std::io::{self, BufRead};
pub fn normalize_transcript(text: &str) -> String {
    let clean = text.split_whitespace().collect::<Vec<_>>().join(" ");
    let lower = clean.to_lowercase();
    for prefix in ["hey rowdy, ", "hey rowdy ", "hi rowdy, ", "hi rowdy ", "rowdy, ", "rowdy "] {
        if lower.starts_with(prefix) {
            return clean[prefix.len()..].trim().to_string();
        }
    }
    clean
}
pub fn listen_stdin() -> io::Result<String> {
    let mut line = String::new();
    io::stdin().lock().read_line(&mut line)?;
    Ok(normalize_transcript(&line))
}
`,
"rust/bridge/mod.rs": `//! Bridge (Rust): JSON-lines speak messages for the JS bridge.
use crate::config::{LABEL, PITCH, RATE, VOICE_NAME};
use crate::voices::sentence_plan;
pub fn bridge_messages(text: &str) -> Vec<serde_json::Value> {
    sentence_plan(text).into_iter().map(|(sentence, pause_ms)| {
        serde_json::json!({ "type": "speak", "text": sentence, "pauseMs": pause_ms,
            "voice": VOICE_NAME, "rate": RATE, "pitch": PITCH, "label": LABEL })
    }).collect()
}
pub fn bridge_json_lines(text: &str) -> String {
    bridge_messages(text).iter().map(|m| m.to_string()).collect::<Vec<_>>().join("\n")
}
pub fn parse_bridge_line(line: &str) -> Option<serde_json::Value> {
    let data: serde_json::Value = serde_json::from_str(line).ok()?;
    if data.get("type").and_then(|v| v.as_str()) == Some("speak") { Some(data) } else { None }
}
`,
"rust/cli/mod.rs": `//! Rowdy Voice CLI (Rust): ask APIv2, speak sentences with pauses.
use crate::{api, tts};
pub async fn run(args: Vec<String>) -> Result<String, api::RowdyVoiceError> {
    let message = if args.is_empty() { "Hello Rowdy".to_string() } else { args.join(" ") };
    let reply = api::ask_rowdy(&message).await?;
    let count = tts::speak_sentences(&reply, tts::print_speaker);
    println!("({} sentence(s))", count);
    Ok(reply)
}
`,
"rust/src/lib.rs": `//! Rowdy Voice Rust library: subfolder modules wired together.
#[path = "../config/mod.rs"] pub mod config;
#[path = "../api/mod.rs"] pub mod api;
#[path = "../tts/mod.rs"] pub mod tts;
#[path = "../stt/mod.rs"] pub mod stt;
#[path = "../voices/mod.rs"] pub mod voices;
#[path = "../bridge/mod.rs"] pub mod bridge;
#[path = "../cli/mod.rs"] pub mod cli;

pub struct RowdyVoiceClient;
impl RowdyVoiceClient {
    pub async fn ask(&self, message: &str) -> Result<String, api::RowdyVoiceError> {
        api::ask_rowdy(message).await
    }
    pub async fn ask_and_speak<F: FnMut(&str)>(
        &self, message: &str, speak: F,
    ) -> Result<(String, usize), api::RowdyVoiceError> {
        let reply = api::ask_rowdy(message).await?;
        let count = tts::speak_sentences(&reply, speak);
        Ok((reply, count))
    }
}
`,
"rust/examples/example.rs": `//! Example (Rust): cargo run --example example -- "Hello Rowdy"
use rowdy_voice_rust::tts;
#[tokio::main]
async fn main() {
    let args: Vec<String> = std::env::args().skip(1).collect();
    match rowdy_voice_rust::cli::run(args).await {
        Ok(reply) => println!("Reply: {}", reply),
        Err(e) => { eprintln!("{}", e); std::process::exit(1); }
    }
    let _ = tts::print_speaker;
}
`,
"rust/tests/tests.rs": `//! Integration tests for Rust subfolder modules: cargo test
use rowdy_voice_rust::{api, bridge, config, stt, tts, voices};
#[test]
fn protocol_settings() {
    assert_eq!(config::chat_url(), "https://apiv2.areturns13.workers.dev/chat");
    assert_eq!(config::VOICE_NAME, "af_heart");
    assert_eq!(config::RATE, 0.96);
}
#[test]
fn modules_work_together() {
    let data = serde_json::json!({ "text": " fallback " });
    assert_eq!(api::extract_reply(&data), "fallback");
    assert_eq!(voices::split_sentences("Hi. Really? Yes!"), vec!["Hi.", "Really?", "Yes!"]);
    assert_eq!(voices::sentence_pause_ms("Hi."), 320);
    assert_eq!(voices::sentence_pause_ms("Really?"), 420);
    let sorted = voices::sort_human_voices(vec![("eSpeak", "en-US"), ("Aria Natural", "en-US")]);
    assert_eq!(sorted[0].0, "Aria Natural");
    let mut spoken = Vec::new();
    let count = tts::speak_sentences("Hi. Bye.", |s| spoken.push(s.to_string()));
    assert_eq!(count, 2); assert_eq!(spoken, vec!["Hi.", "Bye."]);
    assert_eq!(stt::normalize_transcript("Hey Rowdy, hello there"), "hello there");
    let line = bridge::bridge_json_lines("Hi.");
    assert_eq!(bridge::parse_bridge_line(&line).unwrap()["text"], "Hi.");
}
`,
"go/config/config.go": `// Package config holds Rowdy Voice settings (Go). Mirrors ../../protocol.json.
package config

const Label = "AI voice — not a real human"
const APIBase = "https://apiv2.areturns13.workers.dev"
const ChatPath = "/chat"
const UserAgent = "RowdyVoice/1.0 (+https://github.com/Rowdy-AI-HQ/Rowdy/tree/main/rowdy-voice/go)"
const KokoroModel = "onnx-community/Kokoro-82M-v1.0-ONNX"
const VoiceName = "af_heart"
const Rate = 0.96
const Pitch = 1.0

func ChatURL() string { return APIBase + ChatPath }
`,
"go/voices/voices.go": `// Package voices: catalog, ranking, sentence pauses (Go).
package voices

import (
	"sort"
	"strings"
)

var KokoroVoices = [][2]string{
	{"af_heart", "Kokoro Heart — most human-like (AI, free)"},
	{"af_bella", "Kokoro Bella (AI, free)"}, {"af_nicole", "Kokoro Nicole (AI, free)"},
	{"af_sarah", "Kokoro Sarah (AI, free)"}, {"am_michael", "Kokoro Michael (AI, free)"},
	{"bf_emma", "Kokoro Emma, British (AI, free)"}, {"bm_george", "Kokoro George, British (AI, free)"},
}

func HumanVoiceScore(name, lang string) int {
	n, l := strings.ToLower(name), strings.ToLower(lang)
	score := 0
	if strings.HasPrefix(l, "en") {
		score += 20
	}
	if l == "en-us" {
		score += 25
	}
	for key, points := range map[string]int{"natural": 60, "neural": 55, "premium": 50,
		"enhanced": 45, "siri": 45, "google us english": 40, "aria": 35, "jenny": 35,
		"samantha": 30, "microsoft": 15, "google": 15} {
		if strings.Contains(n, key) {
			score += points
		}
	}
	for _, bad := range []string{"compact", "espeak", "robot", "fred", "zarvox", "trinoids", "whisper", "bells"} {
		if strings.Contains(n, bad) {
			score -= 60
		}
	}
	return score
}

func SortHumanVoices(voices [][2]string) [][2]string {
	out := append([][2]string{}, voices...)
	sort.SliceStable(out, func(i, j int) bool {
		return HumanVoiceScore(out[i][0], out[i][1]) > HumanVoiceScore(out[j][0], out[j][1])
	})
	return out
}

func SplitSentences(text string) []string {
	clean := strings.Join(strings.Fields(text), " ")
	if clean == "" {
		return nil
	}
	var out []string
	start := 0
	for i, c := range clean {
		if c == '.' || c == '!' || c == '?' {
			end := i + 1
			if end == len(clean) || clean[end] == ' ' {
				out = append(out, strings.TrimSpace(clean[start:end]))
				start = end
			}
		}
	}
	if start < len(clean) && strings.TrimSpace(clean[start:]) != "" {
		out = append(out, strings.TrimSpace(clean[start:]))
	}
	return out
}

func SentencePauseMs(sentence string) int {
	s := strings.TrimSpace(sentence)
	if s == "" {
		return 120
	}
	switch s[len(s)-1] {
	case '?', '!':
		return 420
	case '.':
		return 320
	case ';', ':':
		return 220
	case ',':
		return 160
	}
	return 120
}

type Step struct {
	Text    string
	PauseMs int
}

func SentencePlan(text string) []Step {
	var plan []Step
	for _, s := range SplitSentences(text) {
		plan = append(plan, Step{s, SentencePauseMs(s)})
	}
	return plan
}
`,
"go/api/api.go": `// Package api is the Rowdy APIv2 client (Go) with typed errors.
package api

import (
	"bytes"
	"encoding/json"
	"fmt"
	"net/http"
	"strings"
	"time"

	"github.com/Rowdy-AI-HQ/Rowdy/rowdy-voice/go/config"
)

type Error struct {
	Message string
	Code    string
	Status  int
}

func (e *Error) Error() string { return e.Message }
func (e *Error) Retryable() bool {
	return e.Status == 429 || e.Status >= 500 || e.Code == "network"
}

func ExtractReply(data map[string]any) string {
	for _, key := range []string{"reply", "response", "message", "output", "text", "answer"} {
		if v, ok := data[key].(string); ok && strings.TrimSpace(v) != "" {
			return strings.TrimSpace(v)
		}
	}
	return ""
}

func AskRowdy(message string) (string, error) {
	return AskWithClient(message, &http.Client{Timeout: 60 * time.Second})
}

func AskWithClient(message string, client *http.Client) (string, error) {
	body, _ := json.Marshal(map[string]string{"message": message})
	req, err := http.NewRequest(http.MethodPost, config.ChatURL(), bytes.NewReader(body))
	if err != nil {
		return "", &Error{err.Error(), "network", 0}
	}
	req.Header.Set("Content-Type", "application/json")
	req.Header.Set("Accept", "application/json")
	req.Header.Set("User-Agent", config.UserAgent)
	res, err := client.Do(req)
	if err != nil {
		return "", &Error{"Rowdy API unreachable: " + err.Error(), "network", 0}
	}
	defer res.Body.Close()
	if res.StatusCode < 200 || res.StatusCode >= 300 {
		code := "api-error"
		switch {
		case res.StatusCode == 403:
			code = "forbidden"
		case res.StatusCode == 429:
			code = "rate-limited"
		case res.StatusCode >= 500:
			code = "api-down"
		}
		return "", &Error{fmt.Sprintf("Rowdy API %d", res.StatusCode), code, res.StatusCode}
	}
	var data map[string]any
	if err := json.NewDecoder(res.Body).Decode(&data); err != nil {
		return "", &Error{"Bad API JSON: " + err.Error(), "bad-json", res.StatusCode}
	}
	reply := ExtractReply(data)
	if reply == "" {
		return "", &Error{"Rowdy API returned an empty reply", "empty-reply", res.StatusCode}
	}
	return reply, nil
}
`,
"go/tts/tts.go": `// Package tts speaks sentences with natural pauses (Go).
// Default speaker prints; pass a Kokoro/espeak speaker to hear it
// (Kokoro af_heart, speed 0.96 — AI voice, not a real human).
package tts

import (
	"fmt"
	"os/exec"
	"time"

	"github.com/Rowdy-AI-HQ/Rowdy/rowdy-voice/go/voices"
)

func PrintSpeaker(sentence string) { fmt.Println("[speak] " + sentence) }

func SpeakSentences(text string, speak func(string)) int {
	plan := voices.SentencePlan(text)
	for i, step := range plan {
		speak(step.Text)
		if i+1 < len(plan) {
			time.Sleep(time.Duration(step.PauseMs) * time.Millisecond)
		}
	}
	return len(plan)
}

func EspeakSpeaker(sentence string) {
	_ = exec.Command("espeak", "-s", "155", "-p", "50", sentence).Run()
}
`,
"go/stt/stt.go": `// Package stt cleans transcripts and reads stdin (Go).
package stt

import (
	"bufio"
	"io"
	"os"
	"strings"
)

func NormalizeTranscript(text string) string {
	clean := strings.Join(strings.Fields(text), " ")
	lower := strings.ToLower(clean)
	for _, prefix := range []string{"hey rowdy, ", "hey rowdy ", "hi rowdy, ", "hi rowdy ", "rowdy, ", "rowdy "} {
		if strings.HasPrefix(lower, prefix) {
			return strings.TrimSpace(clean[len(prefix):])
		}
	}
	return clean
}

func ListenReader(reader io.Reader) (string, error) {
	line, err := bufio.NewReader(reader).ReadString('\n')
	return NormalizeTranscript(line), err
}

func ListenStdin() (string, error) { return ListenReader(os.Stdin) }
`,
"go/bridge/bridge.go": `// Package bridge emits JSON-lines speak messages for the JS bridge (Go).
package bridge

import (
	"encoding/json"
	"strings"

	"github.com/Rowdy-AI-HQ/Rowdy/rowdy-voice/go/config"
	"github.com/Rowdy-AI-HQ/Rowdy/rowdy-voice/go/voices"
)

type Message struct {
	Type    string  \`json:"type"\`
	Text    string  \`json:"text"\`
	PauseMs int     \`json:"pauseMs"\`
	Voice   string  \`json:"voice"\`
	Rate    float64 \`json:"rate"\`
	Pitch   float64 \`json:"pitch"\`
	Label   string  \`json:"label"\`
}

func Messages(text string) []Message {
	var out []Message
	for _, step := range voices.SentencePlan(text) {
		out = append(out, Message{"speak", step.Text, step.PauseMs,
			config.VoiceName, config.Rate, config.Pitch, config.Label})
	}
	return out
}

func JSONLines(text string) string {
	var lines []string
	for _, m := range Messages(text) {
		b, _ := json.Marshal(m)
		lines = append(lines, string(b))
	}
	return strings.Join(lines, "\n")
}

func ParseLine(line string) (*Message, bool) {
	var m Message
	if json.Unmarshal([]byte(line), &m) != nil || m.Type != "speak" {
		return nil, false
	}
	return &m, true
}
`,
"go/src/client.go": `// Package src is the Rowdy Voice Go library entry.
package src

import (
	"github.com/Rowdy-AI-HQ/Rowdy/rowdy-voice/go/api"
	"github.com/Rowdy-AI-HQ/Rowdy/rowdy-voice/go/tts"
)

type Client struct{}

func (Client) Ask(message string) (string, error) { return api.AskRowdy(message) }

func (Client) AskAndSpeak(message string, speak func(string)) (string, int, error) {
	reply, err := api.AskRowdy(message)
	if err != nil {
		return "", 0, err
	}
	return reply, tts.SpeakSentences(reply, speak), nil
}
`,
"go/cli/main.go": `// Rowdy Voice CLI (Go): go run ./cli "Hello Rowdy"
package main

import (
	"fmt"
	"os"
	"strings"

	"github.com/Rowdy-AI-HQ/Rowdy/rowdy-voice/go/src"
	"github.com/Rowdy-AI-HQ/Rowdy/rowdy-voice/go/tts"
)

func main() {
	message := strings.Join(os.Args[1:], " ")
	if message == "" {
		message = "Hello Rowdy"
	}
	_, count, err := src.Client{}.AskAndSpeak(message, tts.PrintSpeaker)
	if err != nil {
		fmt.Fprintln(os.Stderr, err)
		os.Exit(1)
	}
	fmt.Printf("(%d sentence(s))\n", count)
}
`,
"go/examples/main.go": `// Example (Go): go run ./examples "Hello Rowdy"
package main

import (
	"fmt"
	"os"
	"strings"

	"github.com/Rowdy-AI-HQ/Rowdy/rowdy-voice/go/src"
	"github.com/Rowdy-AI-HQ/Rowdy/rowdy-voice/go/tts"
)

func main() {
	message := strings.Join(os.Args[1:], " ")
	if message == "" {
		message = "Say hello in one short sentence."
	}
	reply, sentences, err := src.Client{}.AskAndSpeak(message, tts.PrintSpeaker)
	if err != nil {
		fmt.Fprintln(os.Stderr, err)
		os.Exit(1)
	}
	fmt.Printf("Reply (%d sentence(s)): %s\n", sentences, reply)
}
`,
"go/tests/voice_test.go": `package tests

import (
	"strings"
	"testing"

	"github.com/Rowdy-AI-HQ/Rowdy/rowdy-voice/go/api"
	"github.com/Rowdy-AI-HQ/Rowdy/rowdy-voice/go/bridge"
	"github.com/Rowdy-AI-HQ/Rowdy/rowdy-voice/go/config"
	"github.com/Rowdy-AI-HQ/Rowdy/rowdy-voice/go/stt"
	"github.com/Rowdy-AI-HQ/Rowdy/rowdy-voice/go/tts"
	"github.com/Rowdy-AI-HQ/Rowdy/rowdy-voice/go/voices"
)

func TestProtocolSettings(t *testing.T) {
	if config.ChatURL() != "https://apiv2.areturns13.workers.dev/chat" {
		t.Fatal(config.ChatURL())
	}
	if config.VoiceName != "af_heart" || config.Rate != 0.96 {
		t.Fatal("voice settings changed")
	}
}

func TestModulesWorkTogether(t *testing.T) {
	if got := api.ExtractReply(map[string]any{"text": " fallback "}); got != "fallback" {
		t.Fatal(got)
	}
	if got := voices.SplitSentences("Hi. Really? Yes!"); len(got) != 3 {
		t.Fatal(got)
	}
	if voices.SentencePauseMs("Hi.") != 320 || voices.SentencePauseMs("Really?") != 420 {
		t.Fatal("pauses changed")
	}
	sorted := voices.SortHumanVoices([][2]string{{"eSpeak", "en-US"}, {"Aria Natural", "en-US"}})
	if sorted[0][0] != "Aria Natural" {
		t.Fatal(sorted)
	}
	var spoken []string
	tts.SpeakSentences("Hi. Bye.", func(s string) { spoken = append(spoken, s) })
	if strings.Join(spoken, "|") != "Hi.|Bye." {
		t.Fatal(spoken)
	}
	if stt.NormalizeTranscript("Hey Rowdy, hello there") != "hello there" {
		t.Fatal("stt cleanup failed")
	}
	msg, ok := bridge.ParseLine(bridge.JSONLines("Hi."))
	if !ok || msg.Text != "Hi." {
		t.Fatal("bridge round trip failed")
	}
}
`,
};
