import React, { useState } from "react";
import { Trash2, Sparkles, ExternalLink, Loader2 } from "lucide-react";
import { summarizeText } from "./groq.js";

function timeAgo(ts) {
  const diff = Date.now() - ts;
  const mins = Math.floor(diff / 60000);
  if (mins < 1) return "just now";
  if (mins < 60) return `${mins}m ago`;
  const hrs = Math.floor(mins / 60);
  if (hrs < 24) return `${hrs}h ago`;
  const days = Math.floor(hrs / 24);
  return `${days}d ago`;
}

export default function HighlightCard({ highlight, apiKey, onDelete, onSummaryUpdate }) {
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [expanded, setExpanded] = useState(false);

  async function handleSummarize() {
    setError("");
    setLoading(true);
    try {
      const summary = await summarizeText(apiKey, highlight.text);
      onSummaryUpdate(highlight.id, summary);
      setExpanded(true);
    } catch (e) {
      setError(e.message || "Something went wrong.");
      setExpanded(true);
    } finally {
      setLoading(false);
    }
  }

  function openSource() {
    chrome.tabs.create({ url: highlight.url });
  }

  return (
    <div className="rounded-xl border border-neutral-200 bg-white p-3 shadow-sm hover:shadow transition-shadow">
      <p className="text-sm text-neutral-800 leading-snug line-clamp-4">
        "{highlight.text}"
      </p>

      <div className="mt-2 flex items-center justify-between gap-2">
        <button
          onClick={openSource}
          className="flex min-w-0 items-center gap-1 text-xs text-neutral-500 hover:text-brand-600 truncate"
          title={highlight.url}
        >
          <ExternalLink size={12} className="shrink-0" />
          <span className="truncate">{highlight.title || highlight.url}</span>
        </button>
        <span className="shrink-0 text-[11px] text-neutral-400">{timeAgo(highlight.createdAt)}</span>
      </div>

      {expanded && (
        <div className="mt-2 rounded-lg bg-brand-50 border border-brand-100 p-2 text-xs text-neutral-700">
          {error ? (
            <span className="text-red-600">{error}</span>
          ) : (
            <>
              <span className="font-semibold text-brand-600">Summary: </span>
              {highlight.summary}
            </>
          )}
        </div>
      )}

      <div className="mt-2 flex items-center gap-2">
        <button
          onClick={handleSummarize}
          disabled={loading}
          className="flex items-center gap-1 rounded-lg bg-brand-500 px-2.5 py-1 text-xs font-semibold text-neutral-900 hover:bg-brand-400 disabled:opacity-60 disabled:cursor-not-allowed"
        >
          {loading ? <Loader2 size={13} className="animate-spin" /> : <Sparkles size={13} />}
          {highlight.summary && !loading ? "Re-summarize" : "Summarize"}
        </button>

        <button
          onClick={() => onDelete(highlight.id)}
          className="ml-auto flex items-center gap-1 rounded-lg px-2 py-1 text-xs text-neutral-500 hover:bg-red-50 hover:text-red-600"
        >
          <Trash2 size={13} />
          Delete
        </button>
      </div>
    </div>
  );
}
