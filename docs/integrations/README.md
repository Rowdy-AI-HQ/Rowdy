# External integrations index — Rowdy

Licenses checked 2026-12-22 via GitHub license metadata. All 50 external repos linked below: 10 UI + 10 features/agents + 10 Cloudflare + 10 Claude/Anthropic/MCP + 10 Gemini/Google. Reference only — nothing vendored, no upstream code/branding/assets copied. Listing does not mean already integrated. Re-check upstream LICENSE before adopting code; NOASSERTION/none detected = custom, multi-license, or no standard license file — treat as all-rights-reserved until reviewed. No keys in source; use env vars/Worker secrets.

Priority here (Rowdy, the AI module): vercel/ai streaming, assistant-ui chat primitives, MCP servers/typescript-sdk, cloudflare/agents, anthropic-sdk-typescript, js-genai. Safe improvement in this change: verified-license index + mcp.example.json (placeholders only) + patterns below; no runtime dependency added, CI unaffected.

| # | Repository | What for / how to use | License | Setup needed |
|---|---|---|---|---|
|1|[vercel/ai-chatbot](https://github.com/vercel/ai-chatbot)|Next.js AI chatbot template; reference for streaming chat UX, message parts, persistence patterns|NOASSERTION|Node/Next.js server; model API key (e.g. AI Gateway/OpenAI); database for persistence|
|2|[danny-avila/LibreChat](https://github.com/danny-avila/LibreChat)|Self-hosted multi-provider chat UI; reference for provider switching, agents, MCP in UI|MIT|Docker/server; provider API keys; MongoDB|
|3|[open-webui/open-webui](https://github.com/open-webui/open-webui)|Self-hosted LLM web UI (Ollama/OpenAI-compatible); reference for local-model UX — note branding term|NOASSERTION custom|Docker/server; local Ollama or API key|
|4|[mckaywrigley/chatbot-ui](https://github.com/mckaywrigley/chatbot-ui)|ChatGPT-style UI clone; reference for sidebar/conversation layout|MIT|Node/Next.js; Supabase; OpenAI key|
|5|[lobehub/lobe-chat](https://github.com/lobehub/lobe-chat)|Polished multi-provider chat framework; reference for plugins, TTS, markdown rendering|Apache-2.0|Node/Docker; provider keys; optional DB/S3|
|6|[ChatGPTNextWeb/NextChat](https://github.com/ChatGPTNextWeb/NextChat)|Lightweight cross-platform ChatGPT client; reference for PWA/offline chat|MIT|Static/Next.js hosting; OpenAI-compatible key|
|7|[microsoft/chat-copilot](https://github.com/microsoft/chat-copilot)|Semantic Kernel + React chat sample; reference for enterprise chat architecture|MIT archived|.NET + Node; Azure OpenAI key/endpoint|
|8|[steven-tey/novel](https://github.com/steven-tey/novel)|AI rich-text editor (Tiptap); reference for markdown/WYSIWYG editing in Rowdy surfaces|Apache-2.0|Next.js; OpenAI key for AI completion|
|9|[vercel/ai](https://github.com/vercel/ai)|AI SDK for TypeScript: streaming, tool calling, structured output — primary candidate for Rowdy stre|NOASSERTION multi|npm package; provider API key server-side|
|10|[assistant-ui/assistant-ui](https://github.com/assistant-ui/assistant-ui)|React chat UI primitives (thread, composer, markdown); candidate for Rowdy chat UI polish|MIT|React app; backend endpoint + provider key|
|11|[openai/openai-cookbook](https://github.com/openai/openai-cookbook)|OpenAI API examples: embeddings, function calling, evals|MIT|Python/Node; OPENAI_API_KEY|
|12|[langchain-ai/langchain](https://github.com/langchain-ai/langchain)|LLM app framework: chains, retrievers, tools|MIT|Python/JS; provider keys; vector DB for RAG|
|13|[microsoft/semantic-kernel](https://github.com/microsoft/semantic-kernel)|Microsoft agent/orchestration SDK (.NET/Python/Java)|MIT|.NET/Python; Azure OpenAI or OpenAI key|
|14|[run-llama/llama_index](https://github.com/run-llama/llama_index)|RAG/data framework for LLM apps|MIT|Python; provider key; vector store|
|15|[FlowiseAI/Flowise](https://github.com/FlowiseAI/Flowise)|Visual drag-and-drop LLM flow builder|NOASSERTION archived|Node/Docker server; provider keys|
|16|[langgenius/dify](https://github.com/langgenius/dify)|LLMOps platform: workflows, RAG, agents — note modified license terms|NOASSERTION modified|Docker server (Postgres/Redis); provider keys|
|17|[crewAIInc/crewAI](https://github.com/crewAIInc/crewAI)|Multi-agent role-based orchestration (Python)|MIT|Python; provider key|
|18|[microsoft/autogen](https://github.com/microsoft/autogen)|Multi-agent conversation framework|CC-BY-4.0 archived|Python/.NET; provider key|
|19|[exa-labs/exa-mcp-server](https://github.com/exa-labs/exa-mcp-server)|MCP server for Exa web search|MIT|MCP client; EXA_API_KEY|
|20|[modelcontextprotocol/servers](https://github.com/modelcontextprotocol/servers)|Reference MCP servers (filesystem, fetch, git, memory, etc.)|NOASSERTION multi|MCP client; per-server keys/tokens as applicable|
|21|[cloudflare/workers-sdk](https://github.com/cloudflare/workers-sdk)|Wrangler/Miniflare tooling for Workers — already the Rowdy deploy path|Apache-2.0|Cloudflare account; wrangler login/API token|
|22|[cloudflare/agents](https://github.com/cloudflare/agents)|Agents SDK on Workers/Durable Objects: stateful agents, MCP, scheduling|MIT|Cloudflare account; Workers Paid may be needed for Durable Objects|
|23|[cloudflare/ai](https://github.com/cloudflare/ai)|Workers AI models, demos and tooling|MIT|Cloudflare account; Workers AI binding|
|24|[cloudflare/templates](https://github.com/cloudflare/templates)|Official Workers/Pages starter templates|MIT|Cloudflare account; wrangler|
|25|[cloudflare/pages-plugins](https://github.com/cloudflare/pages-plugins)|Cloudflare Pages plugins (auth, forms, etc.)|MIT|Cloudflare Pages project|
|26|[cloudflare/workers-ai-provider](https://github.com/cloudflare/workers-ai-provider)|Vercel AI SDK provider for Workers AI — candidate to pair with vercel/ai|None detected, archived|Workers AI binding or Cloudflare API token/account ID|
|27|[cloudflare/turnstile-demo](https://github.com/cloudflare/turnstile-demo)|Turnstile bot-protection demo; candidate for public Rowdy forms|Not found|Turnstile site key + secret key|
|28|[cloudflare/mcp-server-cloudflare](https://github.com/cloudflare/mcp-server-cloudflare)|MCP servers for Cloudflare APIs (docs, bindings, observability)|Apache-2.0|MCP client; Cloudflare API token (scoped)|
|29|[cloudflare/cloudflare-docs](https://github.com/cloudflare/cloudflare-docs)|Cloudflare developer docs source; reference for Workers/Agents docs patterns|CC-BY-4.0|None to read; docs are content-licensed|
|30|[cloudflare/vinext](https://github.com/cloudflare/vinext)|Next.js-on-Vite/Workers tooling experiment|MIT|Node; Cloudflare account to deploy|
|31|[anthropics/claude-code](https://github.com/anthropics/claude-code)|Claude Code CLI (issues/docs repo); dev-tool reference, not a library to vendor|None detected|Anthropic account/subscription or API key|
|32|[anthropics/anthropic-sdk-typescript](https://github.com/anthropics/anthropic-sdk-typescript)|Official Claude API SDK for TypeScript|Apache-2.0|npm; ANTHROPIC_API_KEY server-side|
|33|[anthropics/anthropic-sdk-python](https://github.com/anthropics/anthropic-sdk-python)|Official Claude API SDK for Python|Apache-2.0|pip; ANTHROPIC_API_KEY|
|34|[anthropics/anthropic-cookbook](https://github.com/anthropics/anthropic-cookbook)|Claude recipes: tool use, RAG, evals, vision|MIT|Python notebooks; ANTHROPIC_API_KEY|
|35|[anthropics/claude-quickstarts](https://github.com/anthropics/claude-quickstarts)|Deployable Claude starter apps (chat, computer use, etc.)|MIT|Node/Python; ANTHROPIC_API_KEY; hosting|
|36|[anthropics/courses](https://github.com/anthropics/courses)|Anthropic training courses (API, prompt engineering, tool use)|NOASSERTION archived|ANTHROPIC_API_KEY for exercises|
|37|[anthropics/prompt-eng-interactive-tutorial](https://github.com/anthropics/prompt-eng-interactive-tutorial)|Interactive prompt-engineering tutorial|None detected|ANTHROPIC_API_KEY for exercises|
|38|[modelcontextprotocol/typescript-sdk](https://github.com/modelcontextprotocol/typescript-sdk)|Official MCP SDK for TypeScript — candidate for Rowdy MCP client/server|NOASSERTION|npm; MCP client/server host|
|39|[modelcontextprotocol/python-sdk](https://github.com/modelcontextprotocol/python-sdk)|Official MCP SDK for Python|MIT|pip; MCP host|
|40|[anthropics/claude-agent-sdk-typescript](https://github.com/anthropics/claude-agent-sdk-typescript)|Claude Agent SDK for TypeScript (Claude Code as a library)|None detected|npm; ANTHROPIC_API_KEY|
|41|[google-gemini/gemini-cli](https://github.com/google-gemini/gemini-cli)|Gemini CLI agent for the terminal; dev-tool reference|Apache-2.0|Google account or GEMINI_API_KEY|
|42|[googleapis/js-genai](https://github.com/googleapis/js-genai)|Official Gemini API SDK for JavaScript/TypeScript|Apache-2.0|npm; GEMINI_API_KEY server-side|
|43|[googleapis/python-genai](https://github.com/googleapis/python-genai)|Official Gemini API SDK for Python|Apache-2.0|pip; GEMINI_API_KEY|
|44|[google-gemini/cookbook](https://github.com/google-gemini/cookbook)|Gemini API cookbook notebooks|Apache-2.0|Python; GEMINI_API_KEY|
|45|[google-gemini/generative-ai-js](https://github.com/google-gemini/generative-ai-js)|Earlier Gemini JS SDK (superseded by js-genai for new work)|Apache-2.0|npm; GEMINI_API_KEY|
|46|[google-gemini/gemini-fullstack-langgraph-quickstart](https://github.com/google-gemini/gemini-fullstack-langgraph-quickstart)|Full-stack Gemini + LangGraph research-agent quickstart|Apache-2.0|Node + Python servers; GEMINI_API_KEY|
|47|[google/adk-python](https://github.com/google/adk-python)|Google Agent Development Kit (Python)|Apache-2.0|pip; GEMINI_API_KEY or Vertex AI|
|48|[google/adk-js](https://github.com/google/adk-js)|Google Agent Development Kit (TypeScript)|Apache-2.0|npm; GEMINI_API_KEY or Vertex AI|
|49|[GoogleCloudPlatform/generative-ai](https://github.com/GoogleCloudPlatform/generative-ai)|Vertex AI / Gemini samples and notebooks|Apache-2.0|Google Cloud project, billing, Vertex AI API|
|50|[google-gemini/live-api-web-console](https://github.com/google-gemini/live-api-web-console)|Gemini Live API (real-time voice/video) web console reference|Apache-2.0|Node; GEMINI_API_KEY|

## Patterns (original implementation only)
- Streaming: SSE/fetch streams, incremental render, stop/regenerate, keys server-side only.
- Markdown: sanitized pipeline, no raw HTML, safe links, code copy buttons.
- MCP: declarative config, placeholder env vars, least-privilege tokens — see mcp.example.json.
- Cloudflare agents: Durable Objects via cloudflare/agents, Worker secrets, check plan limits first.
- UI polish: empty/loading states, focus-visible, reduced-motion, keyboard shortcuts; Rowdy branding stays Rowdy's.

Count: 50 listed (10+10+10+10+10).
