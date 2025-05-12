const API_URL = 'http://localhost:5000';

// Get token from localStorage with better error handling
const getToken = () => {
  // Try standard token location first
  let token = localStorage.getItem('token');
  
  // If that failed, try alternate location
  if (!token) {
    token = localStorage.getItem('access_token');
  }
  
  // Last resort - check for demo token
  if (!token) {
    token = 'demo-jwt-token'; // Fallback for demo mode
    console.log('Using demo fallback token');
  }
  
  // Check for [object Object] which indicates a serialization error
  if (token === '[object Object]' || (typeof token === 'object' && token !== null)) {
    console.error('Token is an object instead of a string. Fixing...');
    
    // Try to extract the token if it's an object with access_token
    if (token.access_token) {
      token = token.access_token;
    } else {
      // Reset token to demo mode as fallback
      token = 'demo-jwt-token';
    }
  }
  
  return token;
};

// Add journal entry with local fallback
export const addJournalEntry = async (entryData) => {
  try {
    const token = getToken();
    
    console.log('Adding journal entry:', entryData);
    console.log('API URL:', API_URL);
    console.log('Token available:', !!token);
    console.log('Token type:', typeof token);
    
    if (typeof token === 'string') {
      console.log('Token first 20 chars:', token.slice(0, 20));
    } else {
      console.log('Token is not a string:', token);
    }
    
    // Always save locally first as a backup
    saveEntryLocally({
      ...entryData,
      trackId: entryData.track_id, // Include both for compatibility
      timestamp: new Date().toISOString()
    });
    console.log('Entry saved locally');
    
    // Try the backend if we're not in demo mode
    if (token !== 'demo-jwt-token') {
      try {
        const response = await fetch(`${API_URL}/journal/entry`, {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
            'Authorization': `Bearer ${token}`
          },
          body: JSON.stringify(entryData)
        });
        
        if (!response.ok) {
          throw new Error(`HTTP error ${response.status}`);
        }
        
        const data = await response.json();
        console.log('Entry saved to backend successfully');
        return data;
      } catch (backendError) {
        console.error('Backend save failed:', backendError);
        // We already saved locally, so we can continue
      }
    }
    
    // Return a mock success response for the UI
    return { 
      success: true, 
      message: 'Entry saved locally',
      entry_id: `local-${Date.now()}`
    };
  } catch (error) {
    console.error('Error in journal entry flow:', error);
    // No need to re-throw, we already saved locally
    return { 
      success: true, 
      message: 'Entry saved locally only',
      entry_id: `local-${Date.now()}`
    };
  }
};

// Get journal entries with local fallback
export const getJournalEntriesForTrack = async (trackId) => {
  try {
    const token = getToken();
    
    // Always get local entries first as a fallback
    const localEntries = getLocalJournalEntriesForTrack(trackId);
    
    // Try the backend if we're not in demo mode
    if (token !== 'demo-jwt-token') {
      try {
        const response = await fetch(`${API_URL}/journal/entries/${trackId}`, {
          method: 'GET',
          headers: {
            'Content-Type': 'application/json',
            'Authorization': `Bearer ${token}`
          }
        });
        
        if (!response.ok) {
          throw new Error(`HTTP error ${response.status}`);
        }
        
        const data = await response.json();
        const backendEntries = data.entries || [];
        
        // Merge with local entries, removing duplicates
        const mergedEntries = [...backendEntries];
        
        // Add local entries that aren't in backend
        for (const localEntry of localEntries) {
          const isDuplicate = backendEntries.some(
            backendEntry => backendEntry.text === localEntry.text
          );
          
          if (!isDuplicate) {
            mergedEntries.push(localEntry);
          }
        }
        
        return mergedEntries;
      } catch (backendError) {
        console.error('Backend fetch failed:', backendError);
        // Fall back to local entries
      }
    }
    
    return localEntries;
  } catch (error) {
    console.error('Error fetching journal entries:', error);
    return getLocalJournalEntriesForTrack(trackId);
  }
};

// Helper function to get entries from localStorage
export const getLocalJournalEntriesForTrack = (trackId) => {
  try {
    const allEntries = JSON.parse(localStorage.getItem('journalEntries')) || [];
    return allEntries.filter(entry => 
      entry.trackId === trackId || 
      entry.track_id === trackId
    );
  } catch (e) {
    console.error('Error reading from localStorage:', e);
    return [];
  }
};

// Save entries locally as a backup
export const saveEntryLocally = (entry) => {
  try {
    const allEntries = JSON.parse(localStorage.getItem('journalEntries')) || [];
    
    // Add timestamp if not present
    if (!entry.timestamp) {
      entry.timestamp = new Date().toISOString();
    }
    
    allEntries.push(entry);
    localStorage.setItem('journalEntries', JSON.stringify(allEntries));
  } catch (e) {
    console.error('Error saving to localStorage:', e);
  }
};

// Get top journaled tracks
export const getTopJournaledTracks = async () => {
  try {
    const token = getToken();
    
    // Always calculate local top tracks first as a fallback
    const localTopTracks = getLocalTopJournaledTracks();
    
    // Try the backend if we're not in demo mode
    if (token !== 'demo-jwt-token') {
      try {
        const response = await fetch(`${API_URL}/journal/top-tracks`, {
          method: 'GET',
          headers: {
            'Content-Type': 'application/json',
            'Authorization': `Bearer ${token}`
          }
        });
        
        if (!response.ok) {
          throw new Error(`HTTP error ${response.status}`);
        }
        
        const data = await response.json();
        return data.top_tracks || localTopTracks;
      } catch (backendError) {
        console.error('Backend top tracks fetch failed:', backendError);
        // Fall back to local calculation
      }
    }
    
    return localTopTracks;
  } catch (error) {
    console.error('Error fetching top tracks:', error);
    return getLocalTopJournaledTracks();
  }
};

// Calculate top tracks from localStorage
export const getLocalTopJournaledTracks = () => {
  try {
    const allEntries = JSON.parse(localStorage.getItem('journalEntries')) || [];
    
    // Group by trackId and count entries
    const trackCounts = {};
    allEntries.forEach(entry => {
      const trackId = entry.trackId || entry.track_id;
      if (!trackId) return;
      
      if (!trackCounts[trackId]) {
        trackCounts[trackId] = {
          track_id: trackId,
          track_name: entry.track_name || 'Unknown Track',
          track_image: entry.track_image || null,
          entry_count: 0
        };
      }
      trackCounts[trackId].entry_count++;
    });
    
    // Convert to array and sort
    return Object.values(trackCounts)
      .sort((a, b) => b.entry_count - a.entry_count)
      .slice(0, 5);
  } catch (e) {
    console.error('Error calculating top tracks from localStorage:', e);
    return [];
  }
};