# WebSage Pro — AI Full-Stack Website Builder

> Describe it. Watch it build. Refine by chat. Export instantly.
> **100% FREE** — Powered by Groq API + Llama 3.3 70B

---

## ✨ Features

- 🤖 **AI Generation** — Llama 3.3 70B via Groq (free, blazing fast)
- ⚡ **Real-time Streaming** — Watch HTML appear token by token
- 🎨 **5 Design Styles** × **5 Color Themes** = 25 combinations
- 💻 **Monaco Code Editor** — VS Code-quality syntax highlighting
- 📁 **File Explorer** — Navigate your generated project structure
- 🔄 **AI Chat Refinement** — Refine anything in natural language
- 🛡️ **Site Audit** — AI-powered SEO, accessibility, performance scoring
- 📱 **Responsive Preview** — Desktop / Tablet / Mobile viewports
- ↩️ **Undo/Redo** — Full history stack
- 📦 **ZIP Export** — Netlify/Vercel-ready in one click

---

## 🚀 Getting Started

### Step 1 — Get a FREE Groq API Key
1. Go to **https://console.groq.com** (no credit card needed)
2. Sign up and create an API key
3. Copy the key (starts with `gsk_`)

### Step 2 — Setup Backend
```bash
cd backend
npm install
cp .env.example .env
# Open .env and paste your GROQ_API_KEY
```

### Step 3 — Setup Frontend
```bash
cd ../frontend
npm install --legacy-peer-deps
```

### Step 4 — Run Both Servers

**Option A — VS Code (Ctrl+Shift+D → "🚀 Full Stack" → Play)**

**Option B — Two terminals:**
```bash
# Terminal 1 - Backend
cd backend && npm run dev

# Terminal 2 - Frontend
cd frontend && npm run dev
```

### Step 5 — Open Browser
```
http://localhost:5173
```

---

## 📁 Project Structure

```
websage-pro/
├── backend/
│   ├── src/
│   │   ├── index.js          # Express server
│   │   ├── groq.js           # Groq/Llama client
│   │   └── routes/
│   │       ├── build.js      # Website generation (SSE streaming)
│   │       ├── chat.js       # AI chat + refinement
│   │       ├── export.js     # ZIP download
│   │       └── audit.js      # SEO/quality audit
│   ├── .env.example
│   └── package.json
├── frontend/
│   ├── src/
│   │   ├── pages/
│   │   │   ├── LandingPage.jsx
│   │   │   └── BuilderPage.jsx
│   │   └── components/
│   │       ├── BuilderToolbar.jsx
│   │       ├── PromptSidebar.jsx
│   │       ├── PreviewPane.jsx
│   │       ├── BuildSteps.jsx
│   │       ├── ChatSidebar.jsx
│   │       ├── CodeEditorPanel.jsx
│   │       ├── FileExplorer.jsx
│   │       └── AuditPanel.jsx
│   └── package.json
└── .vscode/
    └── launch.json
```

---

## 🔑 Environment Variables

| Variable | Description |
|---|---|
| `GROQ_API_KEY` | Free key from console.groq.com |
| `PORT` | Backend port (default: 3001) |

---

## 🚢 Deploy

**Frontend (Vercel):**
```bash
cd frontend && npm run build
# Deploy the dist/ folder to Vercel
```

**Backend (Railway/Render):**
```bash
# Set GROQ_API_KEY env var on your host
# Start command: node src/index.js
```
