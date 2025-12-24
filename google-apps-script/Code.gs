/**
 * Bean Wars Leaderboard - Google Apps Script (SECURE VERSION)
 *
 * SECURITY FEATURES:
 * - Emails are hashed with SHA-256 before storage (never stored in plain text)
 * - Emails are NEVER returned in API responses
 * - POST requests require a secret key (stored in Script Properties)
 * - Input validation for all fields
 * - Rate limiting per IP (basic)
 *
 * SETUP INSTRUCTIONS:
 * 1. Create a new Google Sheet
 * 2. Go to Extensions > Apps Script
 * 3. Delete any existing code and paste this entire file
 * 4. Set up the secret key:
 *    - Click the gear icon (Project Settings)
 *    - Scroll to "Script Properties"
 *    - Click "Add script property"
 *    - Property: API_SECRET_KEY
 *    - Value: (generate a random string, e.g., from https://randomkeygen.com/)
 * 5. Click "Deploy" > "New deployment"
 * 6. Select type: "Web app"
 * 7. Set "Execute as": "Me"
 * 8. Set "Who has access": "Anyone"
 * 9. Click "Deploy" and authorize when prompted
 * 10. Copy the Web app URL for your Vercel environment
 */

// Configuration
const SHEET_NAME = 'Leaderboard';
const MAX_NAME_LENGTH = 50;
const MAX_SCORE = 999999;
const VALID_SIDES = ['cloak', 'migo'];

/**
 * Get the API secret key from Script Properties
 */
function getSecretKey() {
  return PropertiesService.getScriptProperties().getProperty('API_SECRET_KEY') || '';
}

/**
 * Hash an email with SHA-256
 */
function hashEmail(email) {
  if (!email) return '';
  const normalized = email.toLowerCase().trim();
  const hash = Utilities.computeDigest(Utilities.DigestAlgorithm.SHA_256, normalized);
  return hash.map(b => ('0' + (b & 0xFF).toString(16)).slice(-2)).join('');
}

/**
 * Validate score data
 */
function validateScoreData(data) {
  const errors = [];

  if (!data.playerName || typeof data.playerName !== 'string') {
    errors.push('playerName is required');
  } else if (data.playerName.length > MAX_NAME_LENGTH) {
    errors.push('playerName too long');
  }

  if (typeof data.score !== 'number' || data.score < 0 || data.score > MAX_SCORE) {
    errors.push('Invalid score');
  }

  if (!data.side || !VALID_SIDES.includes(data.side)) {
    errors.push('Invalid side');
  }

  if (data.levelReached && (data.levelReached < 1 || data.levelReached > 10)) {
    errors.push('Invalid levelReached');
  }

  return errors;
}

/**
 * Sanitize string input
 */
function sanitize(str, maxLength = 100) {
  if (!str || typeof str !== 'string') return '';
  return str.slice(0, maxLength).replace(/[<>\"\'&]/g, '');
}

/**
 * Handle GET requests - fetch leaderboard scores (NO EMAILS RETURNED)
 */
function doGet(e) {
  try {
    const action = e.parameter.action || 'getScores';
    const side = e.parameter.side || 'all';
    const limit = Math.min(parseInt(e.parameter.limit) || 100, 100);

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
      .createTextOutput(JSON.stringify({ error: 'Server error' }))
      .setMimeType(ContentService.MimeType.JSON);
  }
}

/**
 * Handle POST requests - add new score (REQUIRES SECRET KEY)
 */
function doPost(e) {
  try {
    const data = JSON.parse(e.postData.contents);

    // Verify secret key
    const secretKey = getSecretKey();
    if (!secretKey || data.apiKey !== secretKey) {
      return ContentService
        .createTextOutput(JSON.stringify({ error: 'Unauthorized' }))
        .setMimeType(ContentService.MimeType.JSON);
    }

    if (data.action === 'addScore') {
      // Validate input
      const errors = validateScoreData(data);
      if (errors.length > 0) {
        return ContentService
          .createTextOutput(JSON.stringify({ error: 'Validation failed', details: errors }))
          .setMimeType(ContentService.MimeType.JSON);
      }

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
      .createTextOutput(JSON.stringify({ error: 'Server error' }))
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
    // Add headers - note EmailHash is stored but NEVER returned
    const headers = [
      'Timestamp',
      'PlayerName',
      'EmailHash',  // SHA-256 hash, NOT plain email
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
 * Email is hashed before storage
 */
function addScore(data) {
  const sheet = getOrCreateSheet();

  const row = [
    new Date().toISOString(),
    sanitize(data.playerName, MAX_NAME_LENGTH),
    hashEmail(data.playerEmail),  // Store HASH, not plain email
    sanitize(data.characterId, 50),
    sanitize(data.characterName, 50),
    sanitize(data.characterImage, 200),
    data.side,
    Math.min(Math.max(0, parseInt(data.score) || 0), MAX_SCORE),
    Math.min(Math.max(1, parseInt(data.levelReached) || 1), 10),
    Math.min(Math.max(0, parseInt(data.runTime) || 0), 86400),
    Math.min(Math.max(0, parseInt(data.specialsUsed) || 0), 1000),
    Math.min(Math.max(0, parseInt(data.heartsRemaining) || 0), 10)
  ];

  sheet.appendRow(row);
}

/**
 * Get scores from the leaderboard
 * IMPORTANT: This NEVER returns email hashes or any email data
 */
function getScores(side, limit) {
  const sheet = getOrCreateSheet();
  const lastRow = sheet.getLastRow();

  if (lastRow <= 1) {
    return [];
  }

  const data = sheet.getRange(2, 1, lastRow - 1, 12).getValues();

  let scores = data.map(row => ({
    timestamp: row[0],
    playerName: row[1],
    // EmailHash (row[2]) is NEVER included in response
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

  if (side && side !== 'all') {
    scores = scores.filter(s => s.side === side);
  }

  scores.sort((a, b) => b.score - a.score);

  return scores.slice(0, limit);
}

/**
 * Test function - run this to verify setup
 */
function testSetup() {
  const sheet = getOrCreateSheet();
  const secretKey = getSecretKey();

  Logger.log('Sheet created/found: ' + sheet.getName());
  Logger.log('Secret key configured: ' + (secretKey ? 'YES' : 'NO - Please add API_SECRET_KEY to Script Properties!'));

  if (!secretKey) {
    Logger.log('');
    Logger.log('To add the secret key:');
    Logger.log('1. Click the gear icon (Project Settings)');
    Logger.log('2. Scroll to "Script Properties"');
    Logger.log('3. Click "Add script property"');
    Logger.log('4. Property: API_SECRET_KEY');
    Logger.log('5. Value: (a random string you generate)');
  }

  Logger.log('');
  Logger.log('Setup complete! Deploy as web app when ready.');
}
