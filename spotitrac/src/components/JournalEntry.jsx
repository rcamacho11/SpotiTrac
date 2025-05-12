const JournalEntry = ({ entry }) => {

  return (
    
    <li style={{ marginTop: '10px', display: 'flex', alignItems: 'flex-start', gap: '10px' }}>
      <img
        src={entry.profileImage}
        alt="Profile"
        style={{ width: '30px', height: '30px', borderRadius: '50%' }}
      />
      <div>
        <div style={{ fontSize: '14px' }}>{entry.text}</div>
        <div style={{ fontSize: '11px', color: '#666' }}>{entry.timestamp}</div>
      </div>
    </li>
  );
};

export default JournalEntry;