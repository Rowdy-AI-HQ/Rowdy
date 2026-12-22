// Rowdy Voice client example (Go, standard library only).
// AI voice — not a real human. Browser default: free Kokoro "af_heart",
// natural rate 0.96, pitch 1.0, brief pauses between sentences.
// Run: go run . "Hello Rowdy" // Shared config: ../protocol.json (same APIv2/Kokoro settings as ../rowdy-voice.js).
package main

import (
	"bytes"
	"encoding/json"
	"fmt"
	"net/http"
	"os"
	
	"strings"
	"time"
)

const APIBase = "https://apiv2.areturns13.workers.dev"

var Voice = struct {
	Engine, Name string
	Rate, Pitch  float64
}{"kokoro", "af_heart", 0.96, 1.0}


func SplitSentences(text string) []string {
	clean := strings.Join(strings.Fields(text), " ")
	if clean == "" {
		return nil
	}
	var out []string; start := 0; for i, r := range clean { if (r == '.' || r == '!' || r == '?') && i+1 < len(clean) && clean[i+1] == ' ' { out = append(out, clean[start:i+1]); start = i + 2 } }; return append(out, clean[start:])
}

func SentencePauseMs(sentence string) int {
	s := strings.TrimSpace(sentence)
	if s == "" {
		return 160
	}
	switch s[len(s)-1] {
	case '?', '!':
		return 420
	case '.':
		return 320
	default:
		return 160
	}
}

func AskRowdy(message string) (string, error) {
	body, _ := json.Marshal(map[string]string{"message": message})
	req, err := http.NewRequest(http.MethodPost, APIBase+"/chat", bytes.NewReader(body)); if err != nil { return "", err }; req.Header.Set("Content-Type", "application/json"); req.Header.Set("Accept", "application/json"); req.Header.Set("User-Agent", "RowdyVoice/1.0 (+https://github.com/Rowdy-AI-HQ/Rowdy/tree/main/rowdy-voice/go)"); res, err := http.DefaultClient.Do(req)
	if err != nil {
		return "", err
	}
	defer res.Body.Close()
	if res.StatusCode != http.StatusOK {
		return "", fmt.Errorf("Rowdy API %s", res.Status)
	}
	var data map[string]any
	if err := json.NewDecoder(res.Body).Decode(&data); err != nil {
		return "", err
	}
	for _, k := range []string{"reply", "response", "message", "text"} {
		if v, ok := data[k].(string); ok && v != "" {
			return v, nil
		}
	}
	return "", nil
}

func main() {
	message := strings.Join(os.Args[1:], " ")
	if message == "" {
		message = "Hello Rowdy"
	}
	reply, err := AskRowdy(message)
	if err != nil {
		fmt.Fprintln(os.Stderr, err)
		os.Exit(1)
	}
	for _, s := range SplitSentences(reply) {
		fmt.Println(s) // speak with Kokoro Voice.Name at Voice.Rate / Voice.Pitch
		time.Sleep(time.Duration(SentencePauseMs(s)) * time.Millisecond)
	}
}
