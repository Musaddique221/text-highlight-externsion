import React, { useState } from "react";
import { Save, Eye, EyeOff } from "lucide-react";

export default function SettingsPanel({ apiKey, onSave }) {
  const [value, setValue] = useState(apiKey || "");
  const [show, setShow] = useState(false);
  const [savedFlash, setSavedFlash] = useState(false);

  function handleSave() {
    onSave(value.trim());
    setSavedFlash(true);
    setTimeout(() => setSavedFlash(false), 1400);
  }

  return (
    <div className="p-4 flex flex-col gap-3">
      <div>
        <h2 className="text-sm font-semibold text-neutral-800">Groq API Key</h2>
        <p className="mt-1 text-xs text-neutral-500 leading-relaxed">
          Used only to generate quick summaries of your highlights (free tier, no card required).
          Get a free key at{" "}
          <a
            href="https://console.groq.com/keys"
            target="_blank"
            rel="noreferrer"
            className="text-brand-600 underline"
          >
            console.groq.com/keys
          </a>
          . Your key is stored locally in this browser via{" "}
          <code className="bg-neutral-100 px-1 rounded">chrome.storage.local</code> and is never
          sent anywhere except directly to Groq's API.
        </p>
      </div>

      <div className="relative">
        <input
          type={show ? "text" : "password"}
          value={value}
          onChange={(e) => setValue(e.target.value)}
          placeholder="gsk_..."
          className="w-full rounded-lg border border-neutral-300 bg-white px-3 py-2 pr-9 text-sm outline-none focus:ring-2 focus:ring-brand-400"
        />
        <button
          type="button"
          onClick={() => setShow((s) => !s)}
          className="absolute right-2 top-1/2 -translate-y-1/2 text-neutral-400 hover:text-neutral-700"
        >
          {show ? <EyeOff size={16} /> : <Eye size={16} />}
        </button>
      </div>

      <button
        onClick={handleSave}
        className="flex items-center justify-center gap-2 rounded-lg bg-neutral-900 px-3 py-2 text-sm font-semibold text-white hover:bg-neutral-800"
      >
        <Save size={15} />
        {savedFlash ? "Saved!" : "Save Key"}
      </button>

      <div className="mt-4 border-t border-neutral-200 pt-3 text-xs text-neutral-400 leading-relaxed">
        <p className="font-medium text-neutral-500 mb-1">How to highlight:</p>
        <ol className="list-decimal list-inside space-y-1">
          <li>Select any text on a webpage.</li>
          <li>Click "Save Highlight?" in the popup that appears.</li>
          <li>Open this extension icon anytime to view, summarize, or delete highlights.</li>
        </ol>
      </div>
    </div>
  );
}
