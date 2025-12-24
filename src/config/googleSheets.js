// Google Sheets configuration for leaderboard
// Requests go through Vercel serverless API for security

// API endpoint - uses relative path in production, can override for dev
const API_BASE_URL = import.meta.env.VITE_API_BASE_URL || '';

// Blackbird Cafe URL configuration
export const BLACKBIRD_CAFE_URL = import.meta.env.VITE_BLACKBIRD_CAFE_URL || 'https://myblackbirdcafe.com/';

/**
 * Check if leaderboard API is available
 */
export const isGoogleSheetsConfigured = () => {
  // In production, the API is always available at /api/leaderboard
  // In development, it works if Vercel dev server is running
  return true;
};

/**
 * Save a score via the secure Vercel API
 * The API adds the secret key server-side (never exposed to browser)
 */
export async function saveScore(scoreData) {
  try {
    const payload = {
      playerName: scoreData.playerName,
      playerEmail: scoreData.playerEmail || '',
      characterId: scoreData.characterId,
      characterName: scoreData.characterName,
      characterImage: scoreData.characterImage,
      side: scoreData.side,
      score: scoreData.score,
      levelReached: scoreData.levelReached,
      runTime: scoreData.runTime,
      specialsUsed: scoreData.specialsUsed,
      heartsRemaining: scoreData.heartsRemaining
    };

    const response = await fetch(`${API_BASE_URL}/api/leaderboard`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify(payload)
    });

    const data = await response.json();

    if (!response.ok) {
      console.error('Score submission failed:', data.error);
      return { success: false, error: new Error(data.error || 'Submission failed') };
    }

    console.log('Score submitted securely');
    return { success: true };
  } catch (error) {
    console.error('Error saving score:', error);
    return { success: false, error };
  }
}

/**
 * Get leaderboard scores via the Vercel API
 * No sensitive data (emails) is ever returned
 */
export async function getLeaderboard(side = 'all', limit = 100) {
  try {
    const url = `${API_BASE_URL}/api/leaderboard?side=${encodeURIComponent(side)}&limit=${limit}`;

    const response = await fetch(url, {
      method: 'GET',
      headers: {
        'Accept': 'application/json',
      }
    });

    if (!response.ok) {
      throw new Error(`HTTP error! status: ${response.status}`);
    }

    const data = await response.json();

    if (data.error) {
      throw new Error(data.error);
    }

    // Normalize the data to match expected format (snake_case)
    const normalizedData = (data.scores || []).map(score => ({
      player_name: score.playerName,
      // Note: emails are NEVER returned from the API
      character_id: score.characterId,
      character_name: score.characterName,
      character_image: score.characterImage,
      side: score.side,
      score: score.score,
      level_reached: score.levelReached,
      run_time: score.runTime,
      specials_used: score.specialsUsed,
      hearts_remaining: score.heartsRemaining,
      created_at: score.timestamp
    }));

    console.log('Fetched leaderboard:', normalizedData.length, 'entries');
    return { success: true, data: normalizedData };
  } catch (error) {
    console.error('Error fetching leaderboard:', error);
    return { success: false, error, data: [] };
  }
}
