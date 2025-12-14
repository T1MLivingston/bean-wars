import { createClient } from '@supabase/supabase-js';

// Supabase configuration
// Set these in your .env file (see .env.example for template)
const SUPABASE_URL = import.meta.env.VITE_SUPABASE_URL || '';
const SUPABASE_ANON_KEY = import.meta.env.VITE_SUPABASE_ANON_KEY || '';

// Only create client if credentials are provided
let supabase = null;
if (SUPABASE_URL && SUPABASE_ANON_KEY && SUPABASE_URL !== 'YOUR_SUPABASE_URL') {
  try {
    supabase = createClient(SUPABASE_URL, SUPABASE_ANON_KEY);
    console.log('Supabase client initialized successfully');
  } catch (error) {
    console.error('Failed to initialize Supabase client:', error);
  }
} else {
  console.warn('Supabase credentials not configured - using localStorage only');
}

export { supabase };

// Blackbird Cafe URL configuration
// Set this in your .env file to customize the cafe URL in end screens
export const BLACKBIRD_CAFE_URL = import.meta.env.VITE_BLACKBIRD_CAFE_URL || 'https://myblackbirdcafe.com/';

// Leaderboard functions
export async function saveScore(scoreData) {
  if (!supabase) {
    console.warn('Supabase not initialized, cannot save score');
    return { success: false, error: new Error('Supabase not configured') };
  }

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
    console.log('Score saved to Supabase successfully');
    return { success: true, data };
  } catch (error) {
    console.error('Error saving score to Supabase:', error);
    return { success: false, error };
  }
}

export async function getLeaderboard(side = 'all', limit = 100) {
  if (!supabase) {
    console.warn('Supabase not initialized, cannot fetch leaderboard');
    return { success: false, error: new Error('Supabase not configured'), data: [] };
  }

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
    console.log('Fetched leaderboard from Supabase:', data?.length || 0, 'entries');
    return { success: true, data: data || [] };
  } catch (error) {
    console.error('Error fetching leaderboard from Supabase:', error);
    return { success: false, error, data: [] };
  }
}
