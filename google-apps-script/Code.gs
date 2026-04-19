/**
 * Bean Wars Leaderboard - Google Apps Script (v4 — standalone, no proxy)
 *
 * SECURITY:
 * - API key verification on all write requests
 * - Rate limiting via CacheService (10 writes per minute per player name)
 * - Input validation and sanitization
 * - Emails stored for business use but NEVER returned in API responses
 *
 * REQUIRED SCRIPT PROPERTIES:
 *   API_KEY   - Must match VITE_BEANWARS_API_KEY in your site config
 *
 * SETUP:
 * 1. Create a new Google Sheet
 * 2. Go to Extensions > Apps Script
 * 3. Paste this file
 * 4. Add Script Property: API_KEY = (a random 32+ char string)
 * 5. Deploy as Web app (Execute as: Me, Access: Anyone)
 * 6. Copy the Web app URL into your site config
 */

const SHEET_NAME = 'Leaderboard';
const MAX_NAME_LENGTH = 50;
const MAX_SCORE = 999999;
const VALID_SIDES = ['cloak', 'migo'];
const TIMESTAMP_MAX_AGE_SECONDS = 300; // 5 minutes
const NONCE_CACHE_TTL_SECONDS = 600; // 10 minutes (longer than timestamp window)
const SCORES_CACHE_TTL_SECONDS = 30; // Cache getScores results for 30 seconds

function getScriptProperty(name) {
  return PropertiesService.getScriptProperties().getProperty(name) || '';
}

/**
 * Verify API key from request
 */
function verifyApiKey(key) {
  var apiKey = getScriptProperty('API_KEY');
  if (!apiKey) {
    Logger.log('WARNING: API_KEY not configured!');
    return false;
  }
  if (!key || typeof key !== 'string') return false;
  if (key.length !== apiKey.length) return false;
  var result = 0;
  for (var i = 0; i < key.length; i++) {
    result |= key.charCodeAt(i) ^ apiKey.charCodeAt(i);
  }
  return result === 0;
}

/**
 * Rate limit by player name (10 writes per minute)
 */
function checkRateLimit(playerName) {
  var cache = CacheService.getScriptCache();
  var key = 'rl_' + playerName.toLowerCase().slice(0, 20);
  var count = parseInt(cache.get(key)) || 0;
  if (count >= RATE_LIMIT_MAX_WRITES) return false;
  cache.put(key, String(count + 1), RATE_LIMIT_WINDOW_SECONDS);
  return true;
}

function validateScoreData(data) {
  var errors = [];
  if (!data.playerName || typeof data.playerName !== 'string') {
    errors.push('playerName is required');
  } else if (data.playerName.length > MAX_NAME_LENGTH) {
    errors.push('playerName too long');
  }
  var score = Number(data.score);
  if (!Number.isFinite(score) || score < 0 || score > MAX_SCORE) {
    errors.push('Invalid score');
  }
  if (!data.side || !VALID_SIDES.includes(data.side)) {
    errors.push('Invalid side');
  }
  return errors;
}

function sanitize(str, maxLength) {
  maxLength = maxLength || 100;
  if (!str || typeof str !== 'string') return '';
  return str.slice(0, maxLength).replace(/[<>\"\'&]/g, '');
}

/**
 * Handle GET requests — public, no auth needed
 */
function doGet(e) {
  try {
    const action = e.parameter.action || 'getScores';
    const side = e.parameter.side || 'all';
    const limit = Math.min(parseInt(e.parameter.limit) || 100, 500);
    const verified = e.parameter.verified === 'true'; // Filter for entries with email
    const since = e.parameter.since || ''; // ISO date string to filter scores after

    if (action === 'getScores') {
      const scores = getScores(side, limit, verified, since);
      return ContentService
        .createTextOutput(JSON.stringify({ success: true, scores: scores }))
        .setMimeType(ContentService.MimeType.JSON);
    }

    return ContentService
      .createTextOutput(JSON.stringify({ error: 'Unknown action' }))
      .setMimeType(ContentService.MimeType.JSON);
  } catch (error) {
    Logger.log('doGet error: ' + error);
    return ContentService
      .createTextOutput(JSON.stringify({ error: 'Server error' }))
      .setMimeType(ContentService.MimeType.JSON);
  }
}

/**
 * Handle POST requests — requires API key
 */
function doPost(e) {
  try {
    var apiKey = e.parameter.key;
    if (!verifyApiKey(apiKey)) {
      return ContentService
        .createTextOutput(JSON.stringify({ error: 'Unauthorized' }))
        .setMimeType(ContentService.MimeType.JSON);
    }

    var data = JSON.parse(e.postData.contents);

    if (data.action === 'addScore') {
      var errors = validateScoreData(data);
      if (errors.length > 0) {
        return ContentService
          .createTextOutput(JSON.stringify({ error: 'Validation failed', details: errors }))
          .setMimeType(ContentService.MimeType.JSON);
      }

      if (!checkRateLimit(data.playerName)) {
        return ContentService
          .createTextOutput(JSON.stringify({ error: 'Too many requests' }))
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
    Logger.log('doPost error: ' + error);
    return ContentService
      .createTextOutput(JSON.stringify({ error: 'Server error' }))
      .setMimeType(ContentService.MimeType.JSON);
  }
}

function getOrCreateSheet() {
  var ss = SpreadsheetApp.getActiveSpreadsheet();
  var sheet = ss.getSheetByName(SHEET_NAME);

  if (!sheet) {
    sheet = ss.insertSheet(SHEET_NAME);
    var headers = [
      'Timestamp', 'PlayerName', 'Email', 'WalletAddress',
      'CharacterId', 'CharacterName', 'CharacterImage', 'Side',
      'Score', 'LevelReached', 'RunTime', 'SpecialsUsed', 'HeartsRemaining'
    ];
    sheet.getRange(1, 1, 1, headers.length).setValues([headers]);
    sheet.getRange(1, 1, 1, headers.length).setFontWeight('bold');
    sheet.setFrozenRows(1);
  }

  return sheet;
}

function addScore(data) {
  var sheet = getOrCreateSheet();

  var score = Number(data.score);
  var levelReached = Number(data.levelReached);
  var runTime = Number(data.runTime);
  var specialsUsed = Number(data.specialsUsed);
  var heartsRemaining = Number(data.heartsRemaining);

  var email = data.playerEmail ? String(data.playerEmail).toLowerCase().trim().slice(0, 100) : '';
  var rawWallet = data.playerWallet ? String(data.playerWallet).trim().slice(0, 100) : '';
  var isEVM = /^0x[a-fA-F0-9]{40}$/.test(rawWallet);
  var isENS = /^[a-zA-Z0-9]([a-zA-Z0-9-]*[a-zA-Z0-9])?\.eth$/.test(rawWallet);
  var wallet = (isEVM || isENS) ? rawWallet : '';

  var row = [
    new Date().toISOString(),
    sanitize(data.playerName, MAX_NAME_LENGTH),
    email,
    wallet,
    sanitize(data.characterId, 50),
    sanitize(data.characterName, 50),
    sanitize(data.characterImage, 200),
    data.side,
    Number.isFinite(score) ? Math.min(Math.max(0, Math.floor(score)), MAX_SCORE) : 0,
    Number.isFinite(levelReached) ? Math.min(Math.max(1, Math.floor(levelReached)), 10) : 1,
    Number.isFinite(runTime) ? Math.min(Math.max(0, Math.floor(runTime)), 86400) : 0,
    Number.isFinite(specialsUsed) ? Math.min(Math.max(0, Math.floor(specialsUsed)), 1000) : 0,
    Number.isFinite(heartsRemaining) ? Math.min(Math.max(0, Math.floor(heartsRemaining)), 10) : 0
  ];

  sheet.appendRow(row);

  // Invalidate cached scores so the next read picks up the new entry
  CacheService.getScriptCache().remove('allScores');
}

/**
 * Get scores from the leaderboard
 * IMPORTANT: This NEVER returns emails or wallets in API responses (for privacy)
 * Uses header-based column detection — works regardless of column order or
 * whether the WalletAddress column exists. Handles any sheet layout.
 * @param {string} side - 'cloak', 'migo', or 'all'
 * @param {number} limit - Max scores to return
 * @param {boolean} verified - If true, only return scores with email or wallet (for prizes)
 */

/**
 * Read and parse all scores from the sheet, with CacheService caching.
 * The parsed scores are cached for SCORES_CACHE_TTL_SECONDS to avoid
 * re-reading the entire sheet on every request.
 */
function getCachedAllScores() {
  var cache = CacheService.getScriptCache();
  var cached = cache.get('allScores');
  if (cached) {
    try {
      return JSON.parse(cached);
    } catch (e) {
      // Cache corrupted, fall through to re-read
    }
  }

  var scores = readAllScoresFromSheet();

  // CacheService has a 100KB value limit. If the JSON exceeds that,
  // skip caching (the sheet read still succeeds, just uncached).
  try {
    var json = JSON.stringify(scores);
    if (json.length < 90000) {
      cache.put('allScores', json, SCORES_CACHE_TTL_SECONDS);
    }
  } catch (e) {
    Logger.log('Cache put failed (likely too large): ' + e);
  }

  return scores;
}

/**
 * Read all scores from the Google Sheet (no caching).
 */
function readAllScoresFromSheet() {
  const sheet = getOrCreateSheet();
  const lastRow = sheet.getLastRow();

  if (lastRow <= 1) return [];

  var lastCol = sheet.getLastColumn();
  var numCols = Math.min(lastCol, 15);
  var data = sheet.getRange(2, 1, lastRow - 1, numCols).getValues();
  var headerRow = sheet.getRange(1, 1, 1, numCols).getValues()[0];

  var headerIndex = {};
  for (var i = 0; i < headerRow.length; i++) {
    var key = String(headerRow[i] || '').trim().toLowerCase().replace(/[\s_]+/g, '');
    headerIndex[key] = i;
  }

  function findCol() {
    for (var a = 0; a < arguments.length; a++) {
      var name = arguments[a].toLowerCase().replace(/[\s_]+/g, '');
      if (name in headerIndex) return headerIndex[name];
    }
    return -1;
  }

  var iTimestamp    = findCol('timestamp');
  var iPlayerName   = findCol('playername', 'player name', 'name');
  var iEmail        = findCol('email', 'playeremail', 'emailhash');
  var iWallet       = findCol('walletaddress', 'wallet address', 'wallet', 'playerwalletaddress');
  var iCharId       = findCol('characterid', 'charid');
  var iCharName     = findCol('charactername', 'charname');
  var iCharImg      = findCol('characterimage', 'charimage');
  var iSide         = findCol('side');
  var iScore        = findCol('score');
  var iLevel        = findCol('levelreached', 'level');
  var iRunTime      = findCol('runtime', 'time');
  var iSpecials     = findCol('specialsused', 'specials');
  var iHearts       = findCol('heartsremaining', 'hearts');

  return data.map(function(row) {
    var email  = iEmail >= 0 ? String(row[iEmail] || '').trim() : '';
    var wallet = iWallet >= 0 ? String(row[iWallet] || '').trim() : '';

    // Force timestamp to ISO string — Google Sheets returns Date objects
    // from getValues() which may not serialize cleanly via JSON.stringify
    var rawTs = iTimestamp >= 0 ? row[iTimestamp] : row[0];
    var timestamp;
    if (rawTs instanceof Date) {
      timestamp = rawTs.toISOString();
    } else if (rawTs) {
      // Might be a string already — try parsing to validate, keep original if valid
      var parsed = new Date(rawTs);
      timestamp = isNaN(parsed.getTime()) ? String(rawTs) : parsed.toISOString();
    } else {
      timestamp = '';
    }

    return {
      timestamp:       timestamp,
      playerName:      iPlayerName >= 0 ? row[iPlayerName] : row[1],
      hasEmail:        email.length > 0 && email.includes('@'),
      hasWallet:       wallet.length > 0 && (wallet.startsWith('0x') || wallet.endsWith('.eth')),
      characterId:     iCharId >= 0 ? row[iCharId] : '',
      characterName:   iCharName >= 0 ? row[iCharName] : '',
      characterImage:  iCharImg >= 0 ? row[iCharImg] : '',
      side:            iSide >= 0 ? row[iSide] : '',
      score:           iScore >= 0 ? Number(row[iScore]) || 0 : 0,
      levelReached:    iLevel >= 0 ? row[iLevel] : 0,
      runTime:         iRunTime >= 0 ? row[iRunTime] : 0,
      specialsUsed:    iSpecials >= 0 ? row[iSpecials] : 0,
      heartsRemaining: iHearts >= 0 ? row[iHearts] : 0
    };
  });
}

function getScores(side, limit, verified, since) {
  // Try to serve from cache first (avoids reading entire sheet on every request)
  var allScores = getCachedAllScores();

  // Filter by date (only scores after the given ISO date string)
  var scores = allScores;
  if (since) {
    var sinceDate = new Date(since);
    scores = scores.filter(function(s) {
      var ts = new Date(s.timestamp);
      return ts >= sinceDate;
    });
  }

  if (side && side !== 'all') {
    scores = scores.filter(function(s) { return s.side === side; });
  }

  if (verified) {
    scores = scores.filter(function(s) { return s.hasEmail || s.hasWallet; });
  }

  scores.sort(function(a, b) { return b.score - a.score; });

  return scores.slice(0, limit);
}

function testSetup() {
  var sheet = getOrCreateSheet();
  var apiKey = getScriptProperty('API_KEY');

  Logger.log('=== Bean Wars Leaderboard Setup Check ===');
  Logger.log('Sheet: ' + (sheet ? sheet.getName() : 'ERROR'));
  Logger.log('API_KEY configured: ' + (apiKey ? 'YES' : 'NO - REQUIRED!'));
  if (apiKey) {
    Logger.log('Ready to deploy.');
  }
}
