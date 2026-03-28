/**
 * Google Sheets Leaderboard API
 *
 * SECURITY MODEL:
 * - WRITES: Go through /api/leaderboard (Vercel proxy with HMAC signing)
 *   - No secrets sent from browser
 *   - Server signs requests with HMAC
 *   - Apps Script verifies signature + timestamp + nonce
 *
 * - READS: Go directly to Apps Script (public, no auth needed)
 *   - No sensitive data (emails/hashes) ever returned
 *   - Faster (no proxy hop)
 */

import { API_BASE_URL, GOOGLE_SCRIPT_READ_URL, BLACKBIRD_CAFE_URL as CAFE_URL } from '../config.js';

// Re-export for backward compatibility
export const BLACKBIRD_CAFE_URL = CAFE_URL;

/**
 * Check if leaderboard API is available
 */
export const isGoogleSheetsConfigured = () => {
  return !!GOOGLE_SCRIPT_READ_URL;
};

/**
 * Save a score via the secure Vercel API proxy
 * The proxy adds HMAC signature server-side (never exposed to browser)
 *
 * @param {Object} scoreData - Score data to save
 * @returns {Promise<{success: boolean, error?: Error}>}
 */
export async function saveScore(scoreData) {
  try {
    // Validate required fields client-side for fast feedback
    if (!scoreData.playerName || typeof scoreData.playerName !== 'string') {
      return { success: false, error: new Error('Player name is required') };
    }
    if (typeof scoreData.score !== 'number' || !Number.isFinite(scoreData.score)) {
      return { success: false, error: new Error('Invalid score') };
    }
    if (!['cloak', 'migo'].includes(scoreData.side)) {
      return { success: false, error: new Error('Invalid side') };
    }

    const payload = {
      action: 'addScore',
      playerName: scoreData.playerName,
      playerEmail: scoreData.playerEmail || '',
      playerWallet: scoreData.playerWallet || '',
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

    console.log('Score submitted securely via signed proxy');
    return { success: true };
  } catch (error) {
    console.error('Error saving score:', error);
    return { success: false, error };
  }
}

/**
 * Get leaderboard scores directly from Apps Script
 * No sensitive data (emails) is ever returned
 *
 * @param {string} side - 'cloak', 'migo', or 'all'
 * @param {number} limit - Max scores to return
 * @param {boolean} verified - If true, only return scores with email (eligible for prizes)
 * @returns {Promise<{success: boolean, data: Array, error?: Error}>}
 */
export async function getLeaderboard(side = 'all', limit = 100, verified = false, since = '') {
  if (!GOOGLE_SCRIPT_READ_URL) {
    console.error('GOOGLE_SCRIPT_READ_URL not configured');
    return { success: false, error: new Error('Leaderboard not configured'), data: [] };
  }

  try {
    let url = `${GOOGLE_SCRIPT_READ_URL}?action=getScores&side=${encodeURIComponent(side)}&limit=${Math.min(limit, 500)}`;
    if (verified) {
      url += '&verified=true';
    }
    if (since) {
      url += `&since=${encodeURIComponent(since)}`;
    }

    const controller = new AbortController();
    const timeoutId = setTimeout(() => controller.abort(), 8000);

    const response = await fetch(url, {
      method: 'GET',
      headers: {
        'Accept': 'application/json',
      },
      signal: controller.signal,
    });

    clearTimeout(timeoutId);

    if (!response.ok) {
      throw new Error(`HTTP error! status: ${response.status}`);
    }

    const data = await response.json();

    if (data.error) {
      throw new Error(data.error);
    }

    // Normalize the data to match expected format (snake_case)
    const normalizedData = (data.scores || []).map(score => {
      const entry = {
        player_name: score.playerName,
        // Note: emails/wallets are NEVER returned from the API
        // But hasEmail/hasWallet booleans indicate if entry is verified for prizes
        has_email: score.hasEmail || false,
        has_wallet: score.hasWallet || false,
        prize_eligible: score.hasEmail || score.hasWallet || false,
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
      };

      // Detect column-shift: if score is "cloak"/"migo" string, the WalletAddress
      // column shifted all fields right by one. Remap to correct positions.
      // Old mapping (shifted):  characterId=wallet, characterName=charId,
      //   characterImage=charName, side=charImage, score=side, levelReached=score,
      //   runTime=levelReached, specialsUsed=runTime, heartsRemaining=specials
      if (typeof entry.score === 'string' && ['cloak', 'migo'].includes(entry.score)) {
        console.warn('[Leaderboard] Column shift detected — remapping fields');
        const shifted = {
          character_id: score.characterName || '',
          character_name: score.characterImage || '',
          character_image: score.side || '',
          side: score.score || '',
          score: Number(score.levelReached) || 0,
          level_reached: Number(score.runTime) || 0,
          run_time: Number(score.specialsUsed) || 0,
          specials_used: Number(score.heartsRemaining) || 0,
          hearts_remaining: 0
        };
        Object.assign(entry, shifted);
      }

      return entry;
    });

    console.log('Fetched leaderboard:', normalizedData.length, 'entries', verified ? '(verified only)' : '');
    return { success: true, data: normalizedData };
  } catch (error) {
    console.error('Error fetching leaderboard:', error);
    return { success: false, error, data: [] };
  }
}
