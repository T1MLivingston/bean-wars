/**
 * Bean Wars Leaderboard - Google Apps Script
 *
 * SETUP INSTRUCTIONS:
 * 1. Create a new Google Sheet
 * 2. Go to Extensions > Apps Script
 * 3. Delete any existing code and paste this entire file
 * 4. Click "Deploy" > "New deployment"
 * 5. Select type: "Web app"
 * 6. Set "Execute as": "Me"
 * 7. Set "Who has access": "Anyone"
 * 8. Click "Deploy" and authorize when prompted
 * 9. Copy the Web app URL and add it to your .env file as VITE_GOOGLE_SCRIPT_URL
 *
 * SHEET STRUCTURE (created automatically on first score):
 * Row 1: Headers
 * Columns: Timestamp, PlayerName, PlayerEmail, CharacterId, CharacterName,
 *          CharacterImage, Side, Score, LevelReached, RunTime, SpecialsUsed, HeartsRemaining
 */

// Configuration
const SHEET_NAME = 'Leaderboard';

/**
 * Handle GET requests - fetch leaderboard scores
 */
function doGet(e) {
  try {
    const action = e.parameter.action || 'getScores';
    const side = e.parameter.side || 'all';
    const limit = parseInt(e.parameter.limit) || 100;

    if (action === 'getScores') {
      const scores = getScores(side, limit);
      return ContentService
        .createTextOutput(JSON.stringify({ success: true, scores: scores }))
        .setMimeType(ContentService.MimeType.JSON);
    }

    return ContentService
      .createTextOutput(JSON.stringify({ error: 'Unknown action' }))
      .setMimeType(ContentService.MimeType.JSON);
  } catch (error) {
    return ContentService
      .createTextOutput(JSON.stringify({ error: error.toString() }))
      .setMimeType(ContentService.MimeType.JSON);
  }
}

/**
 * Handle POST requests - add new score
 */
function doPost(e) {
  try {
    const data = JSON.parse(e.postData.contents);

    if (data.action === 'addScore') {
      addScore(data);
      return ContentService
        .createTextOutput(JSON.stringify({ success: true }))
        .setMimeType(ContentService.MimeType.JSON);
    }

    return ContentService
      .createTextOutput(JSON.stringify({ error: 'Unknown action' }))
      .setMimeType(ContentService.MimeType.JSON);
  } catch (error) {
    return ContentService
      .createTextOutput(JSON.stringify({ error: error.toString() }))
      .setMimeType(ContentService.MimeType.JSON);
  }
}

/**
 * Get or create the leaderboard sheet
 */
function getOrCreateSheet() {
  const ss = SpreadsheetApp.getActiveSpreadsheet();
  let sheet = ss.getSheetByName(SHEET_NAME);

  if (!sheet) {
    sheet = ss.insertSheet(SHEET_NAME);
    // Add headers
    const headers = [
      'Timestamp',
      'PlayerName',
      'PlayerEmail',
      'CharacterId',
      'CharacterName',
      'CharacterImage',
      'Side',
      'Score',
      'LevelReached',
      'RunTime',
      'SpecialsUsed',
      'HeartsRemaining'
    ];
    sheet.getRange(1, 1, 1, headers.length).setValues([headers]);
    sheet.getRange(1, 1, 1, headers.length).setFontWeight('bold');
    sheet.setFrozenRows(1);
  }

  return sheet;
}

/**
 * Add a new score to the leaderboard
 */
function addScore(data) {
  const sheet = getOrCreateSheet();

  const row = [
    data.timestamp || new Date().toISOString(),
    data.playerName || '',
    data.playerEmail || '',
    data.characterId || '',
    data.characterName || '',
    data.characterImage || '',
    data.side || '',
    data.score || 0,
    data.levelReached || 1,
    data.runTime || 0,
    data.specialsUsed || 0,
    data.heartsRemaining || 0
  ];

  sheet.appendRow(row);
}

/**
 * Get scores from the leaderboard
 */
function getScores(side, limit) {
  const sheet = getOrCreateSheet();
  const lastRow = sheet.getLastRow();

  if (lastRow <= 1) {
    return []; // No data (only headers)
  }

  // Get all data except headers
  const data = sheet.getRange(2, 1, lastRow - 1, 12).getValues();

  // Convert to objects
  let scores = data.map(row => ({
    timestamp: row[0],
    playerName: row[1],
    playerEmail: row[2],
    characterId: row[3],
    characterName: row[4],
    characterImage: row[5],
    side: row[6],
    score: row[7],
    levelReached: row[8],
    runTime: row[9],
    specialsUsed: row[10],
    heartsRemaining: row[11]
  }));

  // Filter by side if specified
  if (side && side !== 'all') {
    scores = scores.filter(s => s.side === side);
  }

  // Sort by score descending
  scores.sort((a, b) => b.score - a.score);

  // Limit results
  return scores.slice(0, limit);
}

/**
 * Test function - run this to verify setup
 */
function testSetup() {
  const sheet = getOrCreateSheet();
  Logger.log('Sheet created/found: ' + sheet.getName());
  Logger.log('Setup complete! You can now deploy this as a web app.');
}
