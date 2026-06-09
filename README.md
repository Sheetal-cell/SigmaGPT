# SigmaGPT ⚡

SigmaGPT is a complete, high-fidelity, premium frontend clone and expansion of ChatGPT. It is designed with a modern glassmorphic look, supporting multiple visual themes, local database log history (via browser LocalStorage), Speech-to-Text inputs, voice-synthesis read-aloud options, and dual integration modes (working out-of-the-box using a high-quality local text streaming simulation, or using real API credentials for OpenAI and Google Gemini).

## ✨ Key Features

1. **Rich Aesthetics & 5 Themes**:
   - **Sleek Dark (Default)**: Deep obsidian blues with glowing cyan accents.
   - **Pure Light**: Clean, modern off-whites with violet highlights.
   - **Cyberpunk Neon**: Jet blacks with hot pink highlights and neon matrix green texts.
   - **Emerald Forest**: Dark woodland greens with warm gold details.
   - **Royal Amethyst**: Deep imperial purples with amber accents.
2. **Robust Chat History Control**:
   - Conversations are grouped chronologically (Today, Yesterday, Last 7 Days, Older).
   - Sidebar includes a live search filter.
   - Rename or delete chats inline.
3. **Advanced Inputs & Attachment UI**:
   - Drag-and-drop or select file attachments (Images show inline preview cards; text/code files load directly).
   - Character and word counter updates dynamically.
   - **Voice Typing**: Speech-to-Text voice inputs (using Web Speech recognition).
4. **Interactive Chat Log**:
   - **Markdown Rendering**: Robust rendering of headers, links, lists, bullet points, checklists, and responsive tables.
   - **Code Blocks**: Formatted with `highlight.js` syntax highlighting, featuring custom code language banners and copy-to-clipboard headers.
   - **Read Aloud**: Synthesizer reads AI answers using standard device voice synthesis (TTS).
5. **Prompt Template Library**:
   - Pre-installed categorised templates (Coding, Writing, Marketing, Education, Productivity).
   - Add your own custom templates in the library!
6. **API Credentials Config**:
   - Configure OpenAI API keys (GPT-4o, GPT-4 Turbo) or Google Gemini API keys (Gemini 1.5 Pro, Gemini 1.5 Flash).
   - Fallback mode works immediately using keyword-matching responses if no API keys are configured.
7. **Backups & Conversational Exports**:
   - Download conversation files as Markdown (`.md`) or raw JSON.
   - Full print-friendly CSS stylesheet matches layouts perfectly for physical printing or saving as PDF.
   - Full LocalStorage backup import/export tool included.

## 📂 Project Structure

```
SigmaGPT/
│
├── index.html            # Core HTML structure, references style.css, app.js, prompts.js, api.js
├── style.css             # Fluid responsive layout, themes variables, micro-animations, printing styles
├── app.js                # Core controller logic (UI state, Event bindings, voice recognition, storage hook)
├── api.js                # Direct streams for OpenAI/Gemini APIs and simulated local typewriter engine
├── prompts.js            # Mock templates library list and localStorage template storage helpers
└── README.md             # Project documentation overview
```

## 🛠️ How to Run Locally

Since this is a client-side SPA (Single Page Application) with no complex build steps required, you can launch it in a couple of ways:

### Method 1: Double Click `index.html`
You can double-click the `index.html` file in your file explorer to open it directly in Chrome, Edge, Firefox, or Safari.

### Method 2: Live Server (Recommended)
Running it through a local development server ensures features like File API readers work perfectly without security warnings:
```bash
# Using Node.js (npx)
npx http-server ./

# Using Python
python -m http.server 8000
```
Then open `http://localhost:8080` or `http://localhost:8000` in your web browser.

## 📦 Third-party CDN Dependencies
- **Marked.js** (`marked.min.js`): Compiled markdown to semantic HTML.
- **Highlight.js** (`highlight.min.js`): Syntax highlighter engine.
- **FontAwesome** (`all.min.css`): Modern SVG icon glyphs.
- **Dicebear Bottts Neutral API**: Random avatar generator.
