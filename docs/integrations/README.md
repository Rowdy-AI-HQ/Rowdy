# External integrations index — Rowdy

Verified against upstream GitHub pages on 2026-12-22. This is a reference index of 50 external repositories (10 UI, 10 features/agents, 10 Cloudflare, 10 Claude/Anthropic/MCP, 10 Gemini/Google). Nothing here is vendored into Rowdy: no upstream code, branding, logos, or assets are copied. Use a project only under its own license, keep its notices, and re-check the upstream `LICENSE` before adopting code — licenses below are a summary, not legal advice.

Honest status: listing a repo does **not** mean Rowdy already integrates it. "Setup needed" states what a real integration would require (API keys, a server, a Cloudflare account, etc.). No keys belong in source; use environment variables / Worker secrets.

Priority for this repo (Rowdy, the AI module): vercel/ai (streaming), assistant-ui/assistant-ui (chat UI primitives), modelcontextprotocol/servers + typescript-sdk (MCP), cloudflare/agents + workers-ai-provider, anthropics/anthropic-sdk-typescript, googleapis/js-genai. Safe improvements adopted in this change: this index, an MCP example config (`mcp.example.json`, placeholders only), and documented streaming/markdown/UI-polish patterns — no new runtime dependency, so existing tests/CI are unaffected.

| # | Repository | What it is for / how Rowdy could use it | License (upstream) | Setup needed |
|---|---|---|---|---|
| 1 | [vercel/ai-chatbot](https://github.com/vercel/ai-chatbot) | Next.js AI chatbot template; reference for streaming chat UX, message parts, persistence patterns | See upstream LICENSE | Node/Next.js server; model API key (e.g. AI Gateway/OpenAI); database for persistence |
| 2 | [danny-avila/LibreChat](https://github.com/danny-avila/LibreChat) | Self-hosted multi-provider chat UI; reference for provider switching, agents, MCP in UI | See upstream LICENSE | Docker/server; provider API keys; MongoDB |
| 3 | [open-webui/open-webui](https://github.com/open-webui/open-webui) | Self-hosted LLM web UI (Ollama/OpenAI-compatible); reference for local-model UX — note branding terms | See upstream LICENSE | Docker/server; local Ollama or API key |
| 4 | [mckaywrigley/chatbot-ui](https://github.com/mckaywrigley/chatbot-ui) | ChatGPT-style UI clone; reference for sidebar/conversation layout | See upstream LICENSE | Node/Next.js; Supabase; OpenAI key |
| 5 | [lobehub/lobe-chat](https://github.com/lobehub/lobe-chat) | Polished multi-provider chat framework; reference for plugins, TTS, markdown rendering | See upstream LICENSE | Node/Docker; provider keys; optional DB/S3 |
| 6 | [ChatGPTNextWeb/NextChat](https://github.com/ChatGPTNextWeb/NextChat) | Lightweight cross-platform ChatGPT client; reference for PWA/offline chat | See upstream LICENSE | Static/Next.js hosting; OpenAI-compatible key |
| 7 | [microsoft/chat-copilot](https://github.com/microsoft/chat-copilot) | Semantic Kernel + React chat sample; reference for enterprise chat architecture | See upstream LICENSE | .NET + Node; Azure OpenAI key/endpoint |
| 8 | [steven-tey/novel](https://github.com/steven-tey/novel) | AI rich-text editor (Tiptap); reference for markdown/WYSIWYG editing in Rowdy surfaces | See upstream LICENSE | Next.js; OpenAI key for AI completion |
| 9 | [vercel/ai](https://github.com/vercel/ai) | AI SDK for TypeScript: streaming, tool calling, structured output — primary candidate for Rowdy streaming | See upstream LICENSE | npm package; provider API key server-side |
| 10 | [assistant-ui/assistant-ui](https://github.com/assistant-ui/assistant-ui) | React chat UI primitives (thread, composer, markdown); candidate for Rowdy chat UI polish | See upstream LICENSE | React app; backend endpoint + provider key |
| 11 | [openai/openai-cookbook](https://github.com/openai/openai-cookbook) | OpenAI API examples: embeddings, function calling, evals | See upstream LICENSE | Python/Node; OPENAI_API_KEY |
| 12 | [langchain-ai/langchain](https://github.com/langchain-ai/langchain) | LLM app framework: chains, retrievers, tools | See upstream LICENSE | Python/JS; provider keys; vector DB for RAG |
| 13 | [microsoft/semantic-kernel](https://github.com/microsoft/semantic-kernel) | Microsoft agent/orchestration SDK (.NET/Python/Java) | See upstream LICENSE | .NET/Python; Azure OpenAI or OpenAI key |
| 14 | [run-llama/llama_index](https://github.com/run-llama/llama_index) | RAG/data framework for LLM apps | See upstream LICENSE | Python; provider key; vector store |
| 15 | [FlowiseAI/Flowise](https://github.com/FlowiseAI/Flowise) | Visual drag-and-drop LLM flow builder | See upstream LICENSE | Node/Docker server; provider keys |
| 16 | [langgenius/dify](https://github.com/langgenius/dify) | LLMOps platform: workflows, RAG, agents — note modified license terms | See upstream LICENSE | Docker server (Postgres/Redis); provider keys |
| 17 | [crewAIInc/crewAI](https://github.com/crewAIInc/crewAI) | Multi-agent role-based orchestration (Python) | See upstream LICENSE | Python; provider key |
| 18 | [microsoft/autogen](https://github.com/microsoft/autogen) | Multi-agent conversation framework | See upstream LICENSE | Python/.NET; provider key |
| 19 | [exa-labs/exa-mcp-server](https://github.com/exa-labs/exa-mcp-server) | MCP server for Exa web search | See upstream LICENSE | MCP client; EXA_API_KEY |
| 20 | [modelcontextprotocol/servers](https://github.com/modelcontextprotocol/servers) | Reference MCP servers (filesystem, fetch, git, memory, etc.) | See upstream LICENSE | MCP client; per-server keys/tokens as applicable |
| 21 | [cloudflare/workers-sdk](https://github.com/cloudflare/workers-sdk) | Wrangler/Miniflare tooling for Workers — already the Rowdy deploy path | See upstream LICENSE | Cloudflare account; wrangler login/API token |
| 22 | [cloudflare/agents](https://github.com/cloudflare/agents) | Agents SDK on Workers/Durable Objects: stateful agents, MCP, scheduling | See upstream LICENSE | Cloudflare account; Workers Paid may be needed for Durable Objects |
| 23 | [cloudflare/ai](https://github.com/cloudflare/ai) | Workers AI models, demos and tooling | See upstream LICENSE | Cloudflare account; Workers AI binding |
| 24 | [cloudflare/templates](https://github.com/cloudflare/templates) | Official Workers/Pages starter templates | See upstream LICENSE | Cloudflare account; wrangler |
| 25 | [cloudflare/pages-plugins](https://github.com/cloudflare/pages-plugins) | Cloudflare Pages plugins (auth, forms, etc.) | See upstream LICENSE | Cloudflare Pages project |
| 26 | [cloudflare/workers-ai-provider](https://github.com/cloudflare/workers-ai-provider) | Vercel AI SDK provider for Workers AI — candidate to pair with vercel/ai | See upstream LICENSE | Workers AI binding or Cloudflare API token/account ID |
| 27 | [cloudflare/turnstile-demo](https://github.com/cloudflare/turnstile-demo) | Turnstile bot-protection demo; candidate for public Rowdy forms | See upstream LICENSE | Turnstile site key + secret key |
| 28 | [cloudflare/mcp-server-cloudflare](https://github.com/cloudflare/mcp-server-cloudflare) | MCP servers for Cloudflare APIs (docs, bindings, observability) | See upstream LICENSE | MCP client; Cloudflare API token (scoped) |
| 29 | [cloudflare/cloudflare-docs](https://github.com/cloudflare/cloudflare-docs) | Cloudflare developer docs source; reference for Workers/Agents docs patterns | See upstream LICENSE | None to read; docs are content-licensed |
| 30 | [cloudflare/vinext](https://github.com/cloudflare/vinext) | Next.js-on-Vite/Workers tooling experiment | See upstream LICENSE | Node; Cloudflare account to deploy |
| 31 | [anthropics/claude-code](https://github.com/anthropics/claude-code) | Claude Code CLI (issues/docs repo); dev-tool reference, not a library to vendor | See upstream LICENSE | Anthropic account/subscription or API key |
| 32 | [anthropics/anthropic-sdk-typescript](https://github.com/anthropics/anthropic-sdk-typescript) | Official Claude API SDK for TypeScript | See upstream LICENSE | npm; ANTHROPIC_API_KEY server-side |
| 33 | [anthropics/anthropic-sdk-python](https://github.com/anthropics/anthropic-sdk-python) | Official Claude API SDK for Python | See upstream LICENSE | pip; ANTHROPIC_API_KEY |
| 34 | [anthropics/anthropic-cookbook](https://github.com/anthropics/anthropic-cookbook) | Claude recipes: tool use, RAG, evals, vision | See upstream LICENSE | Python notebooks; ANTHROPIC_API_KEY |
| 35 | [anthropics/claude-quickstarts](https://github.com/anthropics/claude-quickstarts) | Deployable Claude starter apps (chat, computer use, etc.) | See upstream LICENSE | Node/Python; ANTHROPIC_API_KEY; hosting |
| 36 | [anthropics/courses](https://github.com/anthropics/courses) | Anthropic training courses (API, prompt engineering, tool use) | See upstream LICENSE | ANTHROPIC_API_KEY for exercises |
| 37 | [anthropics/prompt-eng-interactive-tutorial](https://github.com/anthropics/prompt-eng-interactive-tutorial) | Interactive prompt-engineering tutorial | See upstream LICENSE | ANTHROPIC_API_KEY for exercises |
| 38 | [modelcontextprotocol/typescript-sdk](https://github.com/modelcontextprotocol/typescript-sdk) | Official MCP SDK for TypeScript — candidate for Rowdy MCP client/server | See upstream LICENSE | npm; MCP client/server host |
| 39 | [modelcontextprotocol/python-sdk](https://github.com/modelcontextprotocol/python-sdk) | Official MCP SDK for Python | See upstream LICENSE | pip; MCP host |
| 40 | [anthropics/claude-agent-sdk-typescript](https://github.com/anthropics/claude-agent-sdk-typescript) | Claude Agent SDK for TypeScript (Claude Code as a library) | See upstream LICENSE | npm; ANTHROPIC_API_KEY |
| 41 | [google-gemini/gemini-cli](https://github.com/google-gemini/gemini-cli) | Gemini CLI agent for the terminal; dev-tool reference | See upstream LICENSE | Google account or GEMINI_API_KEY |
| 42 | [googleapis/js-genai](https://github.com/googleapis/js-genai) | Official Gemini API SDK for JavaScript/TypeScript | See upstream LICENSE | npm; GEMINI_API_KEY server-side |
| 43 | [googleapis/python-genai](https://github.com/googleapis/python-genai) | Official Gemini API SDK for Python | See upstream LICENSE | pip; GEMINI_API_KEY |
| 44 | [google-gemini/cookbook](https://github.com/google-gemini/cookbook) | Gemini API cookbook notebooks | See upstream LICENSE | Python; GEMINI_API_KEY |
| 45 | [google-gemini/generative-ai-js](https://github.com/google-gemini/generative-ai-js) | Earlier Gemini JS SDK (superseded by js-genai for new work) | See upstream LICENSE | npm; GEMINI_API_KEY |
| 46 | [google-gemini/gemini-fullstack-langgraph-quickstart](https://github.com/google-gemini/gemini-fullstack-langgraph-quickstart) | Full-stack Gemini + LangGraph research-agent quickstart | See upstream LICENSE | Node + Python servers; GEMINI_API_KEY |
| 47 | [google/adk-python](https://github.com/google/adk-python) | Google Agent Development Kit (Python) | See upstream LICENSE | pip; GEMINI_API_KEY or Vertex AI |
| 48 | [google/adk-js](https://github.com/google/adk-js) | Google Agent Development Kit (TypeScript) | See upstream LICENSE | npm; GEMINI_API_KEY or Vertex AI |
| 49 | [GoogleCloudPlatform/generative-ai](https://github.com/GoogleCloudPlatform/generative-ai) | Vertex AI / Gemini samples and notebooks | See upstream LICENSE | Google Cloud project, billing, Vertex AI API |
| 50 | [google-gemini/live-api-web-console](https://github.com/google-gemini/live-api-web-console) | Gemini Live API (real-time voice/video) web console reference | See upstream LICENSE | Node; GEMINI_API_KEY |

## Patterns worth adopting (original implementation, no copied code)

- **Streaming:** stream tokens over SSE/fetch streams, render incrementally, support stop/regenerate, and never expose provider keys to the browser (patterns from vercel/ai, assistant-ui, cloudflare/workers-ai-provider).
- **Markdown:** render model output with a sanitized markdown pipeline (no raw HTML passthrough), syntax-highlighted code blocks with copy buttons, and safe link handling (patterns from lobe-chat, assistant-ui, novel).
- **MCP:** configure servers declaratively with placeholder env vars only — see `mcp.example.json` in this folder. Scope tokens least-privilege (patterns from modelcontextprotocol/servers, cloudflare/mcp-server-cloudflare, exa-labs/exa-mcp-server).
- **Cloudflare agents:** stateful agents belong on Durable Objects via cloudflare/agents; keep secrets in Worker secrets, and check plan limits before promising features.
- **UI polish:** empty states, loading skeletons, keyboard shortcuts, accessible focus states, and reduced-motion support (patterns from the UI repos above; Rowdy keeps its own branding).

## Count

50 external repositories listed: 10 UI + 10 features/agents + 10 Cloudflare + 10 Claude/Anthropic/MCP + 10 Gemini/Google.
