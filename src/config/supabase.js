import { createClient } from '@supabase/supabase-js';

// Supabase configuration
// Set these in your .env file (see .env.example for template)
const SUPABASE_URL = import.meta.env.VITE_SUPABASE_URL || 'YOUR_SUPABASE_URL';
const SUPABASE_ANON_KEY = import.meta.env.VITE_SUPABASE_ANON_KEY || 'YOUR_SUPABASE_ANON_KEY';

export const supabase = createClient(SUPABASE_URL, SUPABASE_ANON_KEY);

// Blackbird Cafe URL configuration
// Set this in your .env file to customize the cafe URL in end screens
export const BLACKBIRD_CAFE_URL = import.meta.env.VITE_BLACKBIRD_CAFE_URL || 'https://myblackbirdcafe.com/';

// Leaderboard functions
export async function saveScore(scoreData) {
  try {
    const { data, error } = await supabase
      .from('leaderboard')
      .insert([{
        player_name: scoreData.playerName,
        player_email: scoreData.playerEmail,
        character_id: scoreData.characterId,
        character_name: scoreData.characterName,
        character_image: scoreData.characterImage, // Store character sprite URL
        side: scoreData.side,
        score: scoreData.score,
        level_reached: scoreData.levelReached,
        run_time: scoreData.runTime,
        specials_used: scoreData.specialsUsed,
        hearts_remaining: scoreData.heartsRemaining,
        created_at: new Date().toISOString()
      }]);

    if (error) throw error;
    return { success: true, data };
  } catch (error) {
    console.error('Error saving score:', error);
    return { success: false, error };
  }
}

export async function getLeaderboard(side = 'all', limit = 100) {
  try {
    let query = supabase
      .from('leaderboard')
      .select('player_name, character_id, character_name, character_image, side, score, level_reached, run_time, specials_used, hearts_remaining, created_at')
      .order('score', { ascending: false })
      .limit(limit);

    if (side !== 'all') {
      query = query.eq('side', side);
    }

    const { data, error } = await query;

    if (error) throw error;
    return { success: true, data };
  } catch (error) {
    console.error('Error fetching leaderboard:', error);
    return { success: false, error, data: [] };
  }
}
