import { saveScore, getLeaderboard } from '../config/googleSheets.js';

// Local storage key for offline leaderboard
const STORAGE_KEY = 'beanwars_leaderboard';

export class LeaderboardManager {
  constructor() {
    this.localScores = this.loadLocalScores();
  }

  loadLocalScores() {
    try {
      const data = localStorage.getItem(STORAGE_KEY);
      return data ? JSON.parse(data) : [];
    } catch (e) {
      console.error('Error loading local scores:', e);
      return [];
    }
  }

  saveLocalScore(scoreData) {
    try {
      // Convert to snake_case to match Supabase format
      const normalizedScore = {
        player_name: scoreData.playerName,
        player_email: scoreData.playerEmail,
        character_id: scoreData.characterId,
        character_name: scoreData.characterName,
        character_image: scoreData.characterImage,
        side: scoreData.side,
        score: scoreData.score,
        level_reached: scoreData.levelReached,
        run_time: scoreData.runTime,
        specials_used: scoreData.specialsUsed,
        hearts_remaining: scoreData.heartsRemaining,
        created_at: new Date().toISOString()
      };

      this.localScores.push(normalizedScore);
      this.localScores.sort((a, b) => b.score - a.score);
      this.localScores = this.localScores.slice(0, 100); // Keep top 100
      localStorage.setItem(STORAGE_KEY, JSON.stringify(this.localScores));
    } catch (e) {
      console.error('Error saving local score:', e);
    }
  }

  async saveScore(scoreData) {
    // Save locally first
    this.saveLocalScore(scoreData);

    // Try to save to Supabase
    const result = await saveScore(scoreData);
    return result;
  }

  async getScores(side = 'all') {
    // Always try to fetch from Supabase first for global leaderboard
    try {
      const result = await getLeaderboard(side);

      if (result.success && result.data && result.data.length > 0) {
        console.log('Loaded global leaderboard from Supabase:', result.data.length, 'scores');
        return result.data;
      }

      // If Supabase returned empty (not an error), show empty state
      if (result.success) {
        console.log('Supabase connected but no scores yet');
        return [];
      }

      // Only fall back to localStorage if Supabase failed (network error, etc.)
      console.warn('Supabase failed, falling back to localStorage:', result.error);
    } catch (error) {
      console.error('Error fetching from Supabase:', error);
    }

    // Fallback to local scores only on error
    console.log('Using localStorage fallback');
    if (side === 'all') {
      return this.localScores;
    }

    return this.localScores.filter(score => score.side === side);
  }

  formatTime(seconds) {
    const mins = Math.floor(seconds / 60);
    const secs = seconds % 60;
    return `${mins}:${secs.toString().padStart(2, '0')}`;
  }
}

export const leaderboardManager = new LeaderboardManager();
