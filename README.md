# Highlight & Save — Chrome Extension

Select text on any webpage, save it as a highlight, revisit it later, and get a quick AI summary.

Built with:
- **Manifest V3** Chrome extension APIs
- **React + Tailwind CSS** (via Vite) for the toolbar popup UI
- Vanilla JS/CSS for the content script (injected into every page — kept framework-free for
  minimal footprint and maximum compatibility, since Next.js/React can't run inside an arbitrary
  page's DOM without a full bundle on every site)
- **Groq API** (`llama-3.1-8b-instant`, free tier, no card required) for the optional "Summarize" feature

> Note: Next.js itself can't power a Chrome extension (it needs a Node server to run). Instead,
> the popup UI uses **React + Tailwind**, which is the closest equivalent that works inside the
> static, sandboxed environment Chrome extensions require.

---

## Features

- Select any text on a webpage → a floating **"Save Highlight?"** button appears near your selection.
- Saved highlights are visually marked (yellow `<mark>`) on the page and persist across reloads.
- Click the extension's toolbar icon to open a popup listing **all saved highlights**, scrollable,
  with the source page title/link and a relative timestamp.
- **Delete** any highlight from the list.
- **Search/filter** highlights by text or page title.
- **Summarize** button calls the Groq API (free, no card needed) and shows a short AI-generated summary inline.
- Settings tab to store your Groq API key locally (`chrome.storage.local` — never sent anywhere
  except directly to Groq's API from your browser).

---

## Project structure

```
highlight-extension/
├── manifest.json              # MV3 manifest (source of truth, copied into dist/)
├── icons/                     # Extension icons (16/48/128)
├── src/
│   ├── content/
│   │   ├── content.js         # Selection detection, save popup, re-highlighting on load
│   │   └── content.css        # Styles for in-page popup + highlight marks
│   ├── background/
│   │   └── background.js      # MV3 service worker (minimal)
│   └── popup/                 # React + Tailwind app (toolbar popup)
│       ├── App.jsx
│       ├── HighlightCard.jsx
│       ├── SettingsPanel.jsx
│       ├── storage.js         # chrome.storage.local helpers
│       ├── openai.js          # OpenAI API call
│       ├── main.jsx
│       ├── index.html
│       └── index.css
├── scripts/copy-static.js     # Copies manifest/icons/content/background into dist/ after build
├── vite.config.js
├── tailwind.config.js
└── dist/                      # ⬅️ Load THIS folder as an unpacked extension in Chrome
```

---

## Build instructions

```bash
npm install
npm run build
```

This runs `vite build` (bundles the React popup into `dist/popup/`) and then copies
`manifest.json`, `icons/`, `content.js`, `content.css`, and `background.js` into `dist/`.

A pre-built `dist/` folder is already included, so you can skip straight to loading it in Chrome
if you don't want to rebuild.

---

## Load the extension in Chrome (for the demo)

1. Open `chrome://extensions`.
2. Toggle on **Developer mode** (top right).
3. Click **Load unpacked**.
4. Select the `dist/` folder inside this project.
5. The "Highlight & Save" icon should appear in your toolbar (pin it if needed).

## Using it

1. Go to any webpage and select some text.
2. Click the **"💾 Save Highlight?"** button that pops up near your selection.
3. Click the extension's toolbar icon to see your saved highlights.
4. Click **Summarize** on any highlight to get a quick AI summary (requires a free Groq API key —
   get one at https://console.groq.com/keys and add it under the ⚙️ Settings tab in the popup first).
5. Click **Delete** to remove a highlight, or click the page title link to jump back to the
   source page.

---

## Notes / limitations

- Re-highlighting on page reload is done via a best-effort text search (`TreeWalker`) matching
  the exact saved text on the same URL. Highly dynamic pages (SPAs that alter their own DOM
  content, or pages that render differently between loads) may not always find the original spot.
- The Groq API key is stored only in this browser (`chrome.storage.local`) and is sent directly
  from the popup to `api.groq.com` — never to any third-party server. For a production app you'd
  proxy this through your own backend to avoid exposing the key client-side.
