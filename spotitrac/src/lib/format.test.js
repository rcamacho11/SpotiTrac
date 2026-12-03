import {
  LINE_COLORS,
  bulletLetter,
  formatDuration,
  formatEntryTime,
  greeting,
  lineFor,
  parseApiDate,
  pluralize,
  spotifyTrackId,
} from './format';

describe('lineFor', () => {
  test('is stable for the same key', () => {
    expect(lineFor('37i9dQZF1DXcBWIGoYBM5M')).toBe(lineFor('37i9dQZF1DXcBWIGoYBM5M'));
  });
  test('always returns a design-system line colour', () => {
    ['', 'a', 'Late Night Commute', 42, null, undefined].forEach((k) => {
      expect(LINE_COLORS).toContain(lineFor(k));
    });
  });
});

describe('bulletLetter', () => {
  test('uses the first letter or digit, upper-cased', () => {
    expect(bulletLetter('late night')).toBe('L');
    expect(bulletLetter('  3rd rail')).toBe('3');
    expect(bulletLetter('¡éxito!')).toBe('É');
  });
  test('falls back to ? for names without letters', () => {
    expect(bulletLetter('')).toBe('?');
    expect(bulletLetter('🎵🎵')).toBe('?');
    expect(bulletLetter(null)).toBe('?');
  });
});

test('pluralize', () => {
  expect(pluralize(1, 'song')).toBe('1 song');
  expect(pluralize(0, 'song')).toBe('0 songs');
  expect(pluralize(2, 'journal entry', 'journal entries')).toBe('2 journal entries');
  expect(pluralize(undefined, 'song')).toBe('0 songs');
});

test('greeting follows the time of day', () => {
  const at = (h) => new Date(2026, 0, 1, h);
  expect(greeting(at(8))).toBe('Good morning');
  expect(greeting(at(13))).toBe('Good afternoon');
  expect(greeting(at(20))).toBe('Good evening');
  expect(greeting(at(2))).toBe('Good night');
});

test('formatDuration', () => {
  expect(formatDuration(221000)).toBe('3:41');
  expect(formatDuration(5000)).toBe('0:05');
  expect(formatDuration(NaN)).toBe('');
  expect(formatDuration(-1)).toBe('');
});

describe('parseApiDate', () => {
  test('reads a bare timestamp as UTC, not local time', () => {
    expect(parseApiDate('2026-11-28T23:42:00').toISOString()).toBe('2026-11-28T23:42:00.000Z');
  });
  test('keeps an explicit zone', () => {
    expect(parseApiDate('2026-11-28T23:42:00Z').toISOString()).toBe('2026-11-28T23:42:00.000Z');
    expect(parseApiDate('2026-11-28T23:42:00+01:00').toISOString()).toBe('2026-11-28T22:42:00.000Z');
  });
  test('returns null for junk', () => {
    expect(parseApiDate('')).toBeNull();
    expect(parseApiDate('not a date')).toBeNull();
    expect(parseApiDate(undefined)).toBeNull();
  });
});

test('formatEntryTime says "Just now" in the first minute', () => {
  const now = new Date('2026-12-03T12:00:30Z');
  expect(formatEntryTime('2026-12-03T12:00:00Z', now)).toBe('Just now');
  expect(formatEntryTime('2026-11-28T12:00:00Z', now)).toMatch(/^Nov 28, 2026 · \d{1,2}:\d{2} [AP]M$/);
  expect(formatEntryTime(null, now)).toBe('');
});

test('spotifyTrackId prefers the id in the link', () => {
  expect(spotifyTrackId({ id: 'x', link: 'https://open.spotify.com/track/4uLU6hMCjMI75M1A2tKUQC?si=abc' })).toBe(
    '4uLU6hMCjMI75M1A2tKUQC',
  );
  expect(spotifyTrackId({ id: 'abc', link: '' })).toBe('abc');
  expect(spotifyTrackId(null)).toBeNull();
});
