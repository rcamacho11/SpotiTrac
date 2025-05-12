const TopSongs = ({ songs }) => {

  return (
    
    <div className="top-friends" style={{
      background: 'black',
      borderRadius: '15px',
      padding: '15px',
      color: 'white',
      marginBottom: '20px',
      width: '800px',
      height: 'auto',
    }}>
      <h2> TOP 3 Journaled songs</h2>
      <div style={{ display: 'flex', flexDirection: 'column', gap: '10px' }}>
        {songs.map((song, idx) => (
          <div
            key={idx}
            onClick={() => window.open(song.link, '_blank')}
            style={{
              display: 'flex',
              alignItems: 'center',
              gap: '15px',
              backgroundColor: '#222',
              padding: '10px 15px',
              borderRadius: '8px',
              cursor: 'pointer'
            }}
          >
            {song.image && (
              <img
                src={song.image}
                alt={song.title}
                style={{ width: '50px', height: '50px', borderRadius: '6px' }}
              />
            )}
            <div style={{ color: 'white' }}>
              <div style={{ fontWeight: 'bold' }}>{song.title}</div>
              <div style={{ fontSize: '12px', color: '#C132AE' }}>{song.entryCount} entries</div>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
};

export default TopSongs;