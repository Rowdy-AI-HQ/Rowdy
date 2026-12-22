// Rowdy Voice client example (Rust).
// AI voice — not a real human. Browser default: free Kokoro "af_heart",
// natural rate 0.96, pitch 1.0, brief pauses between sentences.
// Cargo.toml dependencies:
//   reqwest = { version = "0.12", features = ["json", "rustls-tls"], default-features = false }
//   serde_json = "1"
//   tokio = { version = "1", features = ["macros", "rt-multi-thread", "time"] }
// Run: cargo run -- "Hello Rowdy"   (put this file at src/main.rs)
use std::time::Duration;

pub const API_BASE: &str = "https://apiv2.areturns13.workers.dev";
pub const VOICE_ENGINE: &str = "kokoro";
pub const VOICE_NAME: &str = "af_heart";
pub const VOICE_RATE: f64 = 0.96;
pub const VOICE_PITCH: f64 = 1.0;

pub fn split_sentences(text: &str) -> Vec<String> {
    let mut out = Vec::new();
    let mut cur = String::new();
    for ch in text.chars() {
        cur.push(ch);
        if matches!(ch, '.' | '!' | '?') {
            out.push(cur.trim().to_string());
            cur.clear();
        }
    }
    if !cur.trim().is_empty() { out.push(cur.trim().to_string()); }
    out.into_iter().filter(|s| !s.is_empty()).collect()
}

pub fn sentence_pause_ms(sentence: &str) -> u64 {
    match sentence.trim().chars().last() {
        Some('?') | Some('!') => 420,
        Some('.') => 320,
        _ => 160,
    }
}

pub async fn ask_rowdy(message: &str) -> Result<String, Box<dyn std::error::Error>> {
    let client = reqwest::Client::builder().user_agent("RowdyVoice/1.0 (+https://github.com/Rowdy-AI-HQ/Rowdy/tree/main/rowdy-voice/rust)").build()?;
    let data: serde_json::Value = client
        .post(format!("{API_BASE}/chat"))
        .json(&serde_json::json!({ "message": message }))
        .send().await?.error_for_status()?.json().await?;
    Ok(["reply", "response", "message", "text"].iter()
        .find_map(|k| data.get(k).and_then(|v| v.as_str()))
        .unwrap_or("").to_string())
}

#[tokio::main]
async fn main() -> Result<(), Box<dyn std::error::Error>> {
    let message = std::env::args().skip(1).collect::<Vec<_>>().join(" ");
    let reply = ask_rowdy(if message.is_empty() { "Hello Rowdy" } else { &message }).await?;
    for sentence in split_sentences(&reply) {
        println!("{sentence}"); // speak with Kokoro VOICE_NAME at VOICE_RATE / VOICE_PITCH
        tokio::time::sleep(Duration::from_millis(sentence_pause_ms(&sentence))).await;
    }
    Ok(())
}
