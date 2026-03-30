# 🤖 Ollama Local Agent — Full-Stack AI Chatbot

A modern, full-stack AI chatbot that runs **100% locally** on your machine using [Ollama](https://ollama.com). No internet required after setup. No API keys. No cloud costs.

---

## 📸 Screenshots

| Welcome Screen | Chat UI | Model Selector |
|---------------|--------|----------------|
| ![](./screenshots/img.png) | ![](./screenshots/img2.png) | ![](./screenshots/img3.png) |

---

## 🧠 What This Project Does

This is a **ChatGPT-style local AI chatbot** that:

- Talks to any LLM model you have installed locally via **Ollama**
- Saves your **full chat history** in the browser (survives refresh)
- Supports **multiple chat sessions** — create, switch, delete
- Lets you **switch AI models** live from the sidebar
- Renders **rich markdown** in AI replies (code blocks, bold, lists, headings)
- Shows **real-time Ollama connection status**

---

## 🏗️ Project Architecture

```
Chatbot/
├── backend/                  # Node.js + Express API server
│   ├── server.js             # Main server — routes + Ollama proxy
│   └── package.json
│
└── frontend/                 # React + Vite web app
    └── src/
        ├── App.jsx           # Root component — state, sessions, routing
        ├── App.css           # Component-level styles
        ├── index.css         # Global design tokens + base styles
        ├── main.jsx          # React entry point
        ├── utils/
        │   └── api.js        # All fetch calls to the backend
        └── components/
            ├── ChatWindow.jsx     # Scrollable message list
            ├── ChatMessage.jsx    # Single message with markdown renderer
            ├── ChatInput.jsx      # Auto-growing textarea + send button
            ├── ModelSelector.jsx  # Ollama model switcher dropdown
            └── ErrorBoundary.jsx  # Prevents white/black screen crashes
```

### How the pieces connect

```
┌─────────────────────────────────────────────────┐
│                   Browser (React)                │
│                                                  │
│  Sidebar          ChatWindow         ChatInput   │
│  ─────────        ──────────         ─────────── │
│  Sessions list    Messages           Textarea    │
│  Model picker     Markdown render    Send btn    │
│        │                  ▲               │      │
│        └──────── App.jsx ─┘───────────────┘      │
│                    │                             │
└────────────────────┼─────────────────────────────┘
                     │ HTTP (fetch)
                     ▼
        ┌────────────────────────┐
        │   Backend (Express)    │
        │   localhost:5001       │
        │                        │
        │  GET  /api/status      │
        │  GET  /api/models      │
        │  POST /api/chat        │
        └────────────┬───────────┘
                     │ HTTP (axios)
                     ▼
        ┌────────────────────────┐
        │   Ollama               │
        │   localhost:11434      │
        │                        │
        │  GET  /               │
        │  GET  /api/tags        │
        │  POST /api/chat        │
        └────────────────────────┘
```

---

## 🛠️ Tech Stack

### Backend
| Technology | Version | Purpose |
|---|---|---|
| **Node.js** | ≥ 18 | JavaScript runtime |
| **Express** | ^5.2.1 | HTTP server & routing |
| **Axios** | ^1.14.0 | HTTP client to call Ollama API |
| **CORS** | ^2.8.6 | Allow frontend to call backend |
| **Nodemon** | ^3.1.14 | Auto-restart on file save (dev) |

### Frontend
| Technology | Version | Purpose |
|---|---|---|
| **React** | ^19 | UI component framework |
| **Vite** | ^8 | Lightning-fast dev server & bundler |
| **Vanilla CSS** | — | Styling — no frameworks, full control |
| **Lucide React** | ^1.7 | Icon set (Bot, User, Trash, etc.) |
| **react-markdown** | ^10 | Installed but replaced (see note below) |

### AI Runtime
| Technology | Purpose |
|---|---|
| **Ollama** | Runs large language models locally |
| **llama3.2:3b** | Default model (3 billion parameter, ~2GB) |
| **phi3:latest** | Alternative lightweight model |

> **Note on react-markdown v10**: v10 changed its rendering API — the default export became async, which crashes React's synchronous render. We replaced it with a **custom inline markdown renderer** (`ChatMessage.jsx`) that handles: bold, italic, inline code, fenced code blocks with language labels, headings (h1–h3), ordered & unordered lists, and horizontal rules.

---

## ✨ Features

### 💬 Chat
- Send messages and receive AI responses
- Full **markdown rendering** in AI replies:
  - ` ```python ` fenced code blocks with language badge
  - `**bold**`, `*italic*`, `` `inline code` ``
  - `# Headings`, `- Lists`, `1. Ordered lists`
- Auto-growing textarea (expands as you type, up to 200px)
- Send with `Enter`, new line with `Shift+Enter`

### 📂 Chat History
- All sessions saved to **localStorage** — survive page refresh
- **Multiple sessions** — unlimited chat threads
- Sessions **auto-titled** from your first message (truncated to 40 chars)
- Sessions **grouped by date** — Today / Yesterday / X days ago
- **Switch** between sessions with a single click
- **Delete** sessions — hover any session to reveal the 🗑️ button

### 🤖 Model Selector
- Shows all **locally installed Ollama models** with their file sizes
- **Live switch** — change model mid-session; next message uses new model
- **Refresh button** to re-fetch model list after pulling new models
- Per-session model selection passed directly to Ollama API

### 🟢 Connection Status
- Real-time **Ollama Online / Offline** indicator in sidebar footer
- Status re-checked after every chat message
- Input disabled when Ollama is offline (prevents dead requests)

### 🛡️ Error Handling
- **ErrorBoundary** component wraps entire app — no more black screens
- Friendly error messages in-chat when Ollama is unreachable
- Defensive response parsing handles all Ollama API shape variations

---

## 🚀 How to Run the Project

### Prerequisites

Make sure you have these installed:

| Tool | Install |
|---|---|
| **Node.js** (v18+) | https://nodejs.org |
| **npm** | Comes with Node.js |
| **Ollama** | https://ollama.com/download |

---

### Step 1 — Install Ollama & Pull a Model

```bash
# Install Ollama (macOS)
brew install ollama

# Start Ollama in the background
ollama serve

# Pull the default model (one-time download, ~2GB)
ollama pull llama3.2:3b

# Optional: pull another model
ollama pull phi3
```

Verify Ollama is running:
```bash
curl http://localhost:11434
# Should reply: "Ollama is running"
```

---

### Step 2 — Set Up the Backend

```bash
# Navigate to backend folder
cd Chatbot/backend

# Install dependencies
npm install

# Start the backend dev server
npm run dev
```

Backend will run at: **http://localhost:5001**

You should see:
```
Server is running on http://localhost:5001
```

---

### Step 3 — Set Up the Frontend

Open a **new terminal tab**, then:

```bash
# Navigate to frontend folder
cd Chatbot/frontend

# Install dependencies
npm install

# Start the frontend dev server
npm run dev
```

Frontend will be at: **http://localhost:5173**

---

### Step 4 — Open the App

Open your browser and navigate to:

```
http://localhost:5173
```

You should see:
- ✅ **"Ollama Online"** in green in the sidebar footer
- The model selector showing your installed models
- The welcome screen with "How can I help you today?"

Type a message and press `Enter` — you're live! 🎉

---

## 📡 API Reference

All backend endpoints are at `http://localhost:5001/api`.

### `GET /api/status`
Check if Ollama is running.

**Response (online):**
```json
{ "status": "running", "message": "Ollama is running." }
```

**Response (offline):**
```json
{ "status": "offline", "message": "Ollama is not running. Please run: ollama serve" }
```

---

### `GET /api/models`
List all locally installed Ollama models.

**Response:**
```json
{
  "models": [
    { "name": "llama3.2:3b", "size": 2019000000, "modifiedAt": "2024-..." },
    { "name": "phi3:latest",  "size": 2200000000, "modifiedAt": "2024-..." }
  ],
  "defaultModel": "llama3.2:3b"
}
```

---

### `POST /api/chat`
Send a message and receive an AI reply.

**Request body:**
```json
{
  "messages": [
    { "role": "user", "content": "What is the capital of France?" }
  ],
  "model": "llama3.2:3b"
}
```

**Response:**
```json
{
  "model": "llama3.2:3b",
  "message": {
    "role": "assistant",
    "content": "The capital of France is Paris."
  },
  "done": true
}
```

---

## 🗂️ Data Storage

Chat history is stored entirely in the browser's **localStorage** under the key `ollama_chat_sessions`.

Each session looks like:
```json
{
  "id": "abc123xyz",
  "title": "What is the capital of France?",
  "messages": [
    { "role": "user",      "content": "What is the capital of France?" },
    { "role": "assistant", "content": "The capital of France is Paris." }
  ],
  "createdAt": 1711900000000,
  "updatedAt": 1711900001000
}
```

> ⚠️ Clearing browser data / localStorage will erase all chat history.

---

## 🐛 Troubleshooting

| Problem | Cause | Fix |
|---|---|---|
| **"Offline"** shown in sidebar | Ollama not running | Run `ollama serve` in terminal |
| **Input disabled** | Backend or Ollama offline | Check both servers are running |
| **No models in dropdown** | No models downloaded | Run `ollama pull llama3.2:3b` |
| **Model not found error** | Selected model not installed | Pull it: `ollama pull <model-name>` |
| **Backend won't start** | Port 5001 already in use | Kill existing process: `lsof -ti:5001 \| xargs kill` |
| **Frontend won't start** | Port 5173 already in use | Vite will auto-pick next available port |
| **Slow responses** | Model too large for your RAM | Try a smaller model: `ollama pull phi3` |

---

## 📦 Available Ollama Models

Some popular models you can pull and use:

| Model | Size | Best For |
|---|---|---|
| `llama3.2:3b` | ~2GB | General chat, default choice |
| `phi3:latest` | ~2.2GB | Fast, efficient responses |
| `llama3.1:8b` | ~5GB | Higher quality answers |
| `mistral:7b` | ~4GB | Good coding + reasoning |
| `codellama:7b` | ~4GB | Code generation specifically |
| `gemma2:2b` | ~1.6GB | Lightest, fastest option |

Pull any model with:
```bash
ollama pull <model-name>
```

Then click the **🔄 refresh** button in the model selector to see it appear.

---

## 🔒 Privacy

This app is **100% local**:
- ✅ No data sent to any cloud service
- ✅ No API keys or accounts required
- ✅ No telemetry or analytics
- ✅ Works completely offline after initial model download
- ✅ All messages stay on your machine

---

## 📝 License

MIT — free to use, modify, and distribute.
