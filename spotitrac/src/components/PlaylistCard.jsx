const PlaylistCard = ({ playlist, isSelected, onSelect, onDoubleClick }) => {

  return (
    
    <div
      className={`playlist-card ${isSelected ? 'selected' : ''}`}
      onClick={onSelect}
      onDoubleClick={onDoubleClick}
      style={{ display: 'flex', alignItems: 'center', gap: '10px' }}
    >
      {playlist.image && (
        <img
          src={playlist.image}
          alt="Playlist Cover"
          style={{ width: '60px', height: '60px', borderRadius: '10px' }}
        />
      )}
      <span>{playlist.title}</span>
    </div>
  );
};

export default PlaylistCard;