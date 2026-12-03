import { DEFAULT_PREFS, PREFS_KEY, loadPrefs, savePrefs } from './preferences';

test('defaults when nothing is saved', () => {
  expect(loadPrefs()).toEqual(DEFAULT_PREFS);
});

test('round-trips saved preferences', () => {
  savePrefs({ ...DEFAULT_PREFS, nightLine: true });
  expect(loadPrefs().nightLine).toBe(true);
});

test('ignores corrupt or unknown values', () => {
  localStorage.setItem(PREFS_KEY, '{not json');
  expect(loadPrefs()).toEqual(DEFAULT_PREFS);
  localStorage.setItem(PREFS_KEY, JSON.stringify({ autoplay: 'yes', hacker: true, weeklyRecap: true }));
  expect(loadPrefs()).toEqual({ ...DEFAULT_PREFS, weeklyRecap: true });
});
