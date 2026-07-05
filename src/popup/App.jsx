import React, { useEffect, useMemo, useState } from "react";
import { Highlighter, Settings as SettingsIcon, Search, Inbox } from "lucide-react";
import HighlightCard from "./HighlightCard.jsx";
import SettingsPanel from "./SettingsPanel.jsx";
import {
  getHighlights,
  deleteHighlight,
  updateHighlight,
  getSettings,
  setSettings,
  onHighlightsChanged,
} from "./storage.js";

export default function App() {
  const [tab, setTab] = useState("highlights"); // 'highlights' | 'settings'
  const [highlights, setHighlightsState] = useState([]);
  const [query, setQuery] = useState("");
  const [apiKey, setApiKey] = useState("");
  const [loaded, setLoaded] = useState(false);

  useEffect(() => {
    (async () => {
      const [list, settings] = await Promise.all([getHighlights(), getSettings()]);
      setHighlightsState(list);
      setApiKey(settings.groqKey || "");
      setLoaded(true);
    })();

    const unsubscribe = onHighlightsChanged((next) => setHighlightsState(next));
    return unsubscribe;
  }, []);

  const filtered = useMemo(() => {
    if (!query.trim()) return highlights;
    const q = query.toLowerCase();
    return highlights.filter(
      (h) => h.text.toLowerCase().includes(q) || (h.title || "").toLowerCase().includes(q)
    );
  }, [highlights, query]);

  async function handleDelete(id) {
    const next = await deleteHighlight(id);
    setHighlightsState(next);
  }

  async function handleSummaryUpdate(id, summary) {
    const next = await updateHighlight(id, { summary });
    setHighlightsState(next);
  }

  async function handleSaveKey(key) {
    await setSettings({ groqKey: key });
    setApiKey(key);
  }

  return (
    <div className="flex h-full w-full flex-col bg-neutral-50">
      {/* Header */}
      <div className="flex items-center justify-between border-b border-neutral-200 bg-white px-4 py-3">
        <div className="flex items-center gap-2">
          <div className="flex h-7 w-7 items-center justify-center rounded-lg bg-brand-500">
            <Highlighter size={16} className="text-neutral-900" />
          </div>
          <div>
            <h1 className="text-sm font-bold text-neutral-900 leading-none">Highlight & Save</h1>
            <p className="text-[11px] text-neutral-400 leading-none mt-0.5">
              {highlights.length} saved
            </p>
          </div>
        </div>

        <button
          onClick={() => setTab(tab === "settings" ? "highlights" : "settings")}
          className={`flex h-8 w-8 items-center justify-center rounded-lg ${
            tab === "settings" ? "bg-neutral-900 text-white" : "text-neutral-500 hover:bg-neutral-100"
          }`}
          title="Settings"
        >
          <SettingsIcon size={16} />
        </button>
      </div>

      {tab === "highlights" ? (
        <>
          {/* Search */}
          <div className="px-4 pt-3">
            <div className="relative">
              <Search size={14} className="absolute left-2.5 top-1/2 -translate-y-1/2 text-neutral-400" />
              <input
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                placeholder="Search your highlights..."
                className="w-full rounded-lg border border-neutral-300 bg-white py-1.5 pl-8 pr-3 text-xs outline-none focus:ring-2 focus:ring-brand-400"
              />
            </div>
          </div>

          {/* List */}
          <div className="flex-1 overflow-y-auto px-4 py-3 flex flex-col gap-2">
            {!loaded ? (
              <p className="text-center text-xs text-neutral-400 mt-10">Loading...</p>
            ) : filtered.length === 0 ? (
              <div className="flex flex-col items-center justify-center gap-2 mt-14 text-neutral-400">
                <Inbox size={28} />
                <p className="text-xs text-center max-w-[220px]">
                  {highlights.length === 0
                    ? "No highlights yet. Select text on any webpage and click \"Save Highlight?\" to get started."
                    : "No highlights match your search."}
                </p>
              </div>
            ) : (
              filtered.map((h) => (
                <HighlightCard
                  key={h.id}
                  highlight={h}
                  apiKey={apiKey}
                  onDelete={handleDelete}
                  onSummaryUpdate={handleSummaryUpdate}
                />
              ))
            )}
          </div>
        </>
      ) : (
        <div className="flex-1 overflow-y-auto">
          <SettingsPanel apiKey={apiKey} onSave={handleSaveKey} />
        </div>
      )}
    </div>
  );
}
