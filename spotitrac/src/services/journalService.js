// Journal Service for handling journal entries with backend

// Get the API URL based on environment
const getApiUrl = () => {
  return process.env.REACT_APP_API_URL || 'http://localhost:5000';
};

// Validate token format
const isValidJwtToken = (token) => {
  if (!token || typeof token !== 'string') return false;
  // JWT tokens have 3 parts separated by dots
  const parts = token.split('.');
  return parts.length === 3;
};

// Get token with validation
const getValidToken = () => {
  const token = localStorage.getItem('token');
  
  // Check if token is valid JWT format
  if (!isValidJwtToken(token)) {
    console.error("Invalid token format");
    throw new Error("Invalid token: Not enough segments");
  }
  
  return token;
};

// Add a new journal entry
export const addJournalEntry = async (entryData) => {
  try {
    const token = getValidToken();
    
    // Enhanced debugging
    console.log('Adding journal entry:', entryData);
    console.log('API URL:', getApiUrl());
    
    const response = await fetch(`${getApiUrl()}/journal/entry`, {
      method: 'POST',
      headers: { 
        'Content-Type': 'application/json',
        'Authorization': `Bearer ${token}`
      },
      credentials: 'include',
      body: JSON.stringify(entryData)
    });
    
    if (!response.ok) {
      console.error('Server response:', response.status, response.statusText);
      const errorData = await response.json().catch(() => ({}));
      throw new Error(errorData.message || 'Failed to add journal entry');
    }
    
    return await response.json();
  } catch (error) {
    console.error('Add journal entry error:', error);
    throw error;
  }
};

// Get journal entries for a specific track
export const getJournalEntriesForTrack = async (trackId) => {
  try {
    const token = getValidToken();
    
    const response = await fetch(`${getApiUrl()}/journal/entries/${trackId}`, {
      method: 'GET',
      headers: { 
        'Content-Type': 'application/json',
        'Authorization': `Bearer ${token}`
      },
      credentials: 'include'
    });
    
    if (!response.ok) {
      console.error('Server response:', response.status, response.statusText);
      const errorData = await response.json().catch(() => ({}));
      throw new Error(errorData.message || 'Failed to get journal entries');
    }
    
    const data = await response.json();
    return data.entries || [];
  } catch (error) {
    console.error('Get journal entries error:', error);
    throw error;
  }
};

// Get top journaled tracks
export const getTopJournaledTracks = async () => {
  try {
    const token = getValidToken();
    
    const response = await fetch(`${getApiUrl()}/journal/top-tracks`, {
      method: 'GET',
      headers: { 
        'Content-Type': 'application/json',
        'Authorization': `Bearer ${token}`
      },
      credentials: 'include'
    });
    
    if (!response.ok) {
      console.error('Server response:', response.status, response.statusText);
      const errorData = await response.json().catch(() => ({}));
      throw new Error(errorData.message || 'Failed to get top tracks');
    }
    
    const data = await response.json();
    return data.top_tracks || [];
  } catch (error) {
    console.error('Get top tracks error:', error);
    throw error;
  }
};

// Format track data from Spotify for storing in journal
export const formatTrackData = (track) => {
  return {
    track_id: track.id,
    track_name: track.name || track.title,
    track_artist: track.artist || '',
    track_image: track.imageUrl || track.image || ''
  };
};