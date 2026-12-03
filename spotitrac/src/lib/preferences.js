// Journal preferences from Settings, kept in this browser.
export const PREFS_KEY = 'spotitrac_prefs';

export const DEFAULT_PREFS = {
  showJournal: true,
  weeklyRecap: false,
  autoplay: true,
  nightLine: false,
};

export function loadPrefs(storage = window.localStorage) {
  try {
    const saved = JSON.parse(storage.getItem(PREFS_KEY) || '{}');
    const clean = {};
    Object.keys(DEFAULT_PREFS).forEach((k) => {
      if (typeof saved[k] === 'boolean') clean[k] = saved[k];
    });
    return { ...DEFAULT_PREFS, ...clean };
  } catch {
    return { ...DEFAULT_PREFS };
  }
}

export function savePrefs(prefs, storage = window.localStorage) {
  storage.setItem(PREFS_KEY, JSON.stringify(prefs));
}
