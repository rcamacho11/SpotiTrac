import { getJournalEntriesForTracks, getJournalSummary } from './journalService';

afterEach(() => {
  delete global.fetch;
});

test('loads entries for many tracks in one request and groups them', async () => {
  localStorage.setItem('signed_in', '1');
  global.fetch = vi.fn().mockResolvedValue({
    ok: true,
    json: async () => ({
      entries: [
        { id: 1, track_id: 'a', text: 'one' },
        { id: 2, track_id: 'a', text: 'two' },
        { id: 3, track_id: 'b', text: 'three' },
      ],
    }),
  });
  const grouped = await getJournalEntriesForTracks(['a', 'b', 'c', 'a', null]);
  expect(global.fetch).toHaveBeenCalledTimes(1);
  expect(global.fetch.mock.calls[0][0]).toBe('http://localhost:5000/journal/entries?track_ids=a%2Cb%2Cc');
  expect(grouped.a.map((e) => e.text)).toEqual(['one', 'two']);
  expect(grouped.b).toHaveLength(1);
  expect(grouped.c).toEqual([]);
});

test('no request for an empty list', async () => {
  global.fetch = vi.fn();
  expect(await getJournalEntriesForTracks([])).toEqual({});
  expect(global.fetch).not.toHaveBeenCalled();
});

test('summary fills in defaults', async () => {
  localStorage.setItem('signed_in', '1');
  global.fetch = vi.fn().mockResolvedValue({ ok: true, json: async () => ({ total_entries: 4 }) });
  expect(await getJournalSummary()).toEqual({
    totalEntries: 4,
    songsJournaled: 0,
    byPlaylist: {},
    topTracks: [],
    recent: [],
    streak: 0,
  });
});
