import JournalEntry from "./JournalEntry"

const TrackItem = ({ 

  track, 
  entry, 
  onEntryChange, 
  onPostEntry 
}) => {

  return (
    <div className = "track-item-container">
      <li key={track.id} style={{ marginBottom: '25px' }}>
        {track.link && (
          <iframe
            src={`https://open.spotify.com/embed/track/${track.link.split('/track/')[1]?.split('?')[0]}`}
            width="100%"
            height="80"
            frameBorder="0"
            allow="autoplay; clipboard-write; encrypted-media; fullscreen; picture-in-picture"
            loading="lazy"
            title={`Spotify player for ${track.id}`}
            style={{ borderRadius: '12px', marginTop: '8px' }}
          ></iframe>
        )}

        <div style={{ marginTop: '8px', display: 'flex', gap: '8px' }}>
          <input
            type="text"
            placeholder="Add a journal entry..."
            value={entry?.currentEntry || ''}
            onChange={(e) => onEntryChange(track.id, e.target.value)}
            onKeyDown={(e) => {
              if (e.key === 'Enter') onPostEntry(track.id);
            }}
            style={{
              width: '100%',
              maxWidth: '300px',
              padding: '6px',
              borderRadius: '4px',
              border: '1px solid #ccc'
            }}
          />
          <button
            onClick={() => onPostEntry(track.id)}
            style={{
              padding: '6px 12px',
              border: 'none',
              borderRadius: '4px',
              backgroundColor: '#4a90e2',
              color: 'white',
              cursor: 'pointer'
            }}
          >
            Write
          </button>
        </div>

        <ul style={{ paddingLeft: '20px' }}>
          {entry?.entries?.map((journalEntry, idx) => (
            <JournalEntry key={idx} entry={journalEntry} />
          ))}
        </ul>
      </li>
    </div>
  );
};

export default TrackItem;