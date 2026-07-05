(() => {
  const STORAGE_KEY = "hls_highlights";
  let savePopupEl = null;
  let toastEl = null;
  let currentSelectionText = "";
  let currentRange = null;

  // ---------- utils ----------
  function uid() {
    return "hl_" + Date.now().toString(36) + "_" + Math.random().toString(36).slice(2, 8);
  }

  function pageMeta() {
    return {
      url: location.href,
      title: document.title || location.hostname,
    };
  }

  function getAllHighlights() {
    return new Promise((resolve) => {
      chrome.storage.local.get([STORAGE_KEY], (res) => {
        resolve(res[STORAGE_KEY] || []);
      });
    });
  }

  function setAllHighlights(list) {
    return new Promise((resolve) => {
      chrome.storage.local.set({ [STORAGE_KEY]: list }, () => resolve());
    });
  }

  function showToast(msg) {
    if (!toastEl) {
      toastEl = document.createElement("div");
      toastEl.id = "hls-toast";
      document.documentElement.appendChild(toastEl);
    }
    toastEl.textContent = msg;
    toastEl.classList.add("hls-visible");
    clearTimeout(showToast._t);
    showToast._t = setTimeout(() => toastEl.classList.remove("hls-visible"), 1600);
  }

  // ---------- save popup near selection ----------
  function removeSavePopup() {
    if (savePopupEl) {
      savePopupEl.remove();
      savePopupEl = null;
    }
  }

  function showSavePopup(rect) {
    removeSavePopup();
    savePopupEl = document.createElement("div");
    savePopupEl.id = "hls-save-popup";

    const saveBtn = document.createElement("button");
    saveBtn.className = "hls-save-btn";
    saveBtn.textContent = "💾 Save Highlight?";
    saveBtn.addEventListener("mousedown", (e) => {
      // mousedown (not click) so it fires before selection is cleared
      e.preventDefault();
      e.stopPropagation();
      handleSaveClick();
    });

    const closeBtn = document.createElement("button");
    closeBtn.className = "hls-close-btn";
    closeBtn.textContent = "✕";
    closeBtn.addEventListener("mousedown", (e) => {
      e.preventDefault();
      e.stopPropagation();
      removeSavePopup();
    });

    savePopupEl.appendChild(saveBtn);
    savePopupEl.appendChild(closeBtn);
    document.documentElement.appendChild(savePopupEl);

    const top = window.scrollY + rect.top - savePopupEl.offsetHeight - 8;
    const left = window.scrollX + rect.left + rect.width / 2 - savePopupEl.offsetWidth / 2;
    savePopupEl.style.top = `${Math.max(window.scrollY + 4, top)}px`;
    savePopupEl.style.left = `${Math.max(4, left)}px`;
  }

  async function handleSaveClick() {
    if (!currentSelectionText || !currentRange) return;
    const id = uid();
    const meta = pageMeta();
    const entry = {
      id,
      text: currentSelectionText,
      url: meta.url,
      title: meta.title,
      createdAt: Date.now(),
    };

    // Visually wrap the live range right now
    try {
      wrapRangeWithMark(currentRange.cloneRange(), id);
    } catch (e) {
      // Selection may span multiple elements/nodes that can't be simply wrapped; ignore visual failure
      console.warn("Highlight & Save: could not visually wrap selection", e);
    }

    const all = await getAllHighlights();
    all.unshift(entry);
    await setAllHighlights(all);

    showToast("Highlight saved ✓");
    removeSavePopup();
    window.getSelection()?.removeAllRanges();
  }

  function wrapRangeWithMark(range, id) {
    const mark = document.createElement("mark");
    mark.className = "hls-mark";
    mark.setAttribute("data-hls-id", id);
    range.surroundContents(mark);
  }

  // ---------- selection detection ----------
  document.addEventListener("mouseup", (e) => {
    // Ignore clicks on our own popup
    if (savePopupEl && savePopupEl.contains(e.target)) return;

    setTimeout(() => {
      const sel = window.getSelection();
      const text = sel && sel.toString().trim();
      if (!text || text.length < 2) {
        removeSavePopup();
        currentSelectionText = "";
        currentRange = null;
        return;
      }
      currentSelectionText = text;
      currentRange = sel.getRangeAt(0);
      const rect = currentRange.getBoundingClientRect();
      if (rect && (rect.width || rect.height)) {
        showSavePopup(rect);
      }
    }, 0);
  });

  document.addEventListener("mousedown", (e) => {
    if (savePopupEl && !savePopupEl.contains(e.target)) {
      removeSavePopup();
    }
  });

  window.addEventListener("scroll", () => removeSavePopup(), true);
  window.addEventListener("keydown", (e) => {
    if (e.key === "Escape") removeSavePopup();
  });

  // ---------- re-apply saved highlights on page load ----------
  function findTextNodeMatch(root, searchText) {
    const walker = document.createTreeWalker(root, NodeFilter.SHOW_TEXT, {
      acceptNode(node) {
        if (!node.nodeValue || !node.nodeValue.includes(searchText)) return NodeFilter.FILTER_SKIP;
        if (node.parentElement && node.parentElement.closest("mark.hls-mark")) return NodeFilter.FILTER_SKIP;
        if (node.parentElement && ["SCRIPT", "STYLE", "TEXTAREA", "INPUT"].includes(node.parentElement.tagName)) {
          return NodeFilter.FILTER_SKIP;
        }
        return NodeFilter.FILTER_ACCEPT;
      },
    });
    return walker.nextNode();
  }

  async function reapplyHighlightsForThisPage() {
    const all = await getAllHighlights();
    const pageHighlights = all.filter((h) => h.url === location.href);
    for (const h of pageHighlights) {
      // Skip if already present (e.g. script re-injected)
      if (document.querySelector(`mark.hls-mark[data-hls-id="${h.id}"]`)) continue;
      const node = findTextNodeMatch(document.body, h.text);
      if (!node) continue;
      const idx = node.nodeValue.indexOf(h.text);
      if (idx === -1) continue;
      try {
        const range = document.createRange();
        range.setStart(node, idx);
        range.setEnd(node, idx + h.text.length);
        wrapRangeWithMark(range, h.id);
      } catch (e) {
        // best-effort only
      }
    }
  }

  if (document.readyState === "complete" || document.readyState === "interactive") {
    setTimeout(reapplyHighlightsForThisPage, 300);
  } else {
    window.addEventListener("DOMContentLoaded", () => setTimeout(reapplyHighlightsForThisPage, 300));
  }

  // Allow popup UI to ask this tab to scroll to / flash a highlight
  chrome.runtime.onMessage.addListener((msg, sender, sendResponse) => {
    if (msg?.type === "HLS_SCROLL_TO" && msg.id) {
      const el = document.querySelector(`mark.hls-mark[data-hls-id="${msg.id}"]`);
      if (el) {
        el.scrollIntoView({ behavior: "smooth", block: "center" });
        el.style.outline = "2px solid #ff9800";
        setTimeout(() => (el.style.outline = ""), 1200);
      }
      sendResponse({ ok: true });
    }
  });
})();
