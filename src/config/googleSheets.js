// Google Sheets configuration for leaderboard
// Set your Google Apps Script web app URL in .env file

const GOOGLE_SCRIPT_URL = import.meta.env.VITE_GOOGLE_SCRIPT_URL || '';

// Check if Google Sheets is configured
export const isGoogleSheetsConfigured = () => {
  return GOOGLE_SCRIPT_URL && GOOGLE_SCRIPT_URL !== 'YOUR_GOOGLE_SCRIPT_URL';
};

// Blackbird Cafe URL configuration
export const BLACKBIRD_CAFE_URL = import.meta.env.VITE_BLACKBIRD_CAFE_URL || 'https://myblackbirdcafe.com/';

/**
 * Save a score to Google Sheets via Apps Script
 */
export async function saveScore(scoreData) {
  if (!isGoogleSheetsConfigured()) {
    console.warn('Google Sheets not configured - score will only be saved locally');
    return { success: false, error: new Error('Google Sheets not configured') };
  }

  try {
    const payload = {
      action: 'addScore',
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
      heartsRemaining: scoreData.heartsRemaining,
      timestamp: new Date().toISOString()
    };

    const response = await fetch(GOOGLE_SCRIPT_URL, {
      method: 'POST',
      mode: 'no-cors', // Required for Google Apps Script
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify(payload)
    });

    // With no-cors mode, we can't read the response, but the request goes through
    console.log('Score submitted to Google Sheets');
    return { success: true };
  } catch (error) {
    console.error('Error saving score to Google Sheets:', error);
    return { success: false, error };
  }
}

/**
 * Get leaderboard scores from Google Sheets
 */
export async function getLeaderboard(side = 'all', limit = 100) {
  if (!isGoogleSheetsConfigured()) {
    console.warn('Google Sheets not configured - using local scores only');
    return { success: false, error: new Error('Google Sheets not configured'), data: [] };
  }

  try {
    // Build URL with query parameters
    const url = new URL(GOOGLE_SCRIPT_URL);
    url.searchParams.append('action', 'getScores');
    url.searchParams.append('side', side);
    url.searchParams.append('limit', limit.toString());

    const response = await fetch(url.toString(), {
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
      player_email: score.playerEmail,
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

    console.log('Fetched leaderboard from Google Sheets:', normalizedData.length, 'entries');
    return { success: true, data: normalizedData };
  } catch (error) {
    console.error('Error fetching leaderboard from Google Sheets:', error);
    return { success: false, error, data: [] };
  }
}
