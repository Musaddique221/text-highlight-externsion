const HIGHLIGHTS_KEY = "hls_highlights";
const SETTINGS_KEY = "hls_settings";

export function getHighlights() {
  return new Promise((resolve) => {
    chrome.storage.local.get([HIGHLIGHTS_KEY], (res) => {
      resolve(res[HIGHLIGHTS_KEY] || []);
    });
  });
}

export function setHighlights(list) {
  return new Promise((resolve) => {
    chrome.storage.local.set({ [HIGHLIGHTS_KEY]: list }, () => resolve());
  });
}

export async function deleteHighlight(id) {
  const list = await getHighlights();
  const next = list.filter((h) => h.id !== id);
  await setHighlights(next);
  return next;
}

export async function updateHighlight(id, patch) {
  const list = await getHighlights();
  const next = list.map((h) => (h.id === id ? { ...h, ...patch } : h));
  await setHighlights(next);
  return next;
}

export function getSettings() {
  return new Promise((resolve) => {
    chrome.storage.local.get([SETTINGS_KEY], (res) => {
      resolve(res[SETTINGS_KEY] || { groqKey: "" });
    });
  });
}

export function setSettings(settings) {
  return new Promise((resolve) => {
    chrome.storage.local.set({ [SETTINGS_KEY]: settings }, () => resolve());
  });
}

export function onHighlightsChanged(callback) {
  const listener = (changes, area) => {
    if (area === "local" && changes[HIGHLIGHTS_KEY]) {
      callback(changes[HIGHLIGHTS_KEY].newValue || []);
    }
  };
  chrome.storage.onChanged.addListener(listener);
  return () => chrome.storage.onChanged.removeListener(listener);
}
