import React, { useState, useEffect } from 'react';

const Profile = () => {
  const [searchQuery, setSearchQuery] = useState('');
  const [searchResults, setSearchResults] = useState([]);
  const [friends, setFriends] = useState([]);

  // Helper function to make authenticated API requests
  const makeAuthRequest = async (url, method = 'GET', body = null) => {
    const token = localStorage.getItem('token');
    if (!token) {
      throw new Error('No token found');
    }
    const headers = {
      'Content-Type': 'application/json',
      'Authorization': `Bearer ${token}`
    };
    const options = { method, headers };
    if (body) {
      options.body = JSON.stringify(body);
    }
    const response = await fetch(url, options);
    if (!response.ok) {
      throw new Error('Request failed');
    }
    return response.json();
  };

  // Fetch current friends when component mounts
  useEffect(() => {
    const fetchFriends = async () => {
      try {
        const data = await makeAuthRequest('http://localhost:5000/get_friends');
        setFriends(data);
      } catch (err) {
        console.error(err);
      }
    };
    fetchFriends();
  }, []);

  // Handle search for users
  const handleSearch = async () => {
    try {
      const data = await makeAuthRequest(`http://localhost:5000/search_users?query=${searchQuery}`);
      setSearchResults(data);
    } catch (err) {
      console.error(err);
      setSearchResults([]);
    }
  };

  // Handle adding a friend
  const handleAddFriend = async (friendId) => {
    try {
      await makeAuthRequest('http://localhost:5000/add_friend', 'POST', { friend_id: friendId });
      alert('Friend added successfully');
      // Refresh friends list
      const data = await makeAuthRequest('http://localhost:5000/get_friends');
      setFriends(data);
    } catch (err) {
      console.error(err);
      alert('Failed to add friend');
    }
  };

  return (
    <div className="main-content">
      <h2>Profile Page</h2>
      <p>This is your profile page.</p>

      {/* Display current friends */}
      <div>
        <h3>Your Friends</h3>
        <ul>
          {friends.map(friend => (
            <li key={friend.id}>{friend.username}</li>
          ))}
        </ul>
      </div>

      {/* Search and add friends */}
      <div>
        <h3>Find Friends</h3>
        <input
          type="text"
          placeholder="Search for friends"
          value={searchQuery}
          onChange={(e) => setSearchQuery(e.target.value)}
        />
        <button onClick={handleSearch}>Search</button>
        <ul>
          {searchResults.map(user => (
            <li key={user.id}>
              {user.username}
              <button onClick={() => handleAddFriend(user.id)}>Add Friend</button>
            </li>
          ))}
        </ul>
      </div>
    </div>
  );
};

export default Profile;