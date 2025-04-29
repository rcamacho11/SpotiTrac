// components/Home.jsx
import React, { useState } from 'react';
import './Home.css';

const Home = () => {
  const [playlists, setPlaylists] = useState([
    { title: 'Playlist 1: Likes/Dislikes and Comments', link: 'https://example.com/playlist1' },
    { title: 'Playlist 2: Another Playlist Example', link: 'https://example.com/playlist2' }
  ]);

  const [selectedIndex, setSelectedIndex] = useState(null);

  // ➕ Add Playlist
  const handleAdd = () => {
    const title = prompt('Enter playlist title:');
    const link = prompt('Enter playlist link (URL):');
    if (title && link) {
      setPlaylists([...playlists, { title, link }]);
    }
  };

  // ✏️ Edit Playlist
  const handleEdit = () => {
    if (selectedIndex === null) {
      alert('Please select a playlist to edit.');
      return;
    }
    const title = prompt('Enter new playlist title:', playlists[selectedIndex].title);
    const link = prompt('Enter new playlist link (URL):', playlists[selectedIndex].link);
    if (title && link) {
      const updated = [...playlists];
      updated[selectedIndex] = { title, link };
      setPlaylists(updated);
    }
  };

  // 🗑️ Delete Playlist
  const handleDelete = () => {
    if (selectedIndex === null) {
      alert('Please select a playlist to delete.');
      return;
    }
    if (window.confirm('Are you sure you want to delete this playlist?')) {
      const updated = playlists.filter((_, idx) => idx !== selectedIndex);
      setPlaylists(updated);
      setSelectedIndex(null);
    }
  };

  return (
    <div className="home-wrapper">
      {/* Sidebar Buttons */}
      <div className="sidebar">
        <div className="circle-button yellow" onClick={handleAdd}>Add</div>
        <div className="circle-button blue" onClick={handleEdit}>Edit</div>
        <div className="circle-button purple" onClick={handleDelete}>Delete</div>
      </div>

      {/* Playlist Cards */}
      <div className="main-content">
        {playlists.map((playlist, index) => (
          <div
            key={index}
            className={`playlist-card ${selectedIndex === index ? 'selected' : ''}`}
            onClick={() => setSelectedIndex(index)}
            onDoubleClick={() => window.open(playlist.link, '_blank')}
            title="Double-click to open playlist"
          >
            {playlist.title}
          </div>
        ))}
      </div>
    </div>
  );
};

export default Home;
