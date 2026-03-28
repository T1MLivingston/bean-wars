/**
 * Bean Wars Leaderboard - Google Apps Script (SECURE VERSION v3)
 *
 * SECURITY FEATURES:
 * - HMAC-SHA256 signature verification (no plaintext secrets in requests)
 * - Timestamp verification (5 minute window)
 * - Nonce replay protection via CacheService
 * - Emails stored for business use but NEVER returned in API responses
 * - Input validation and sanitization
 *
 * REQUIRED SCRIPT PROPERTIES:
 *   SIGNING_SECRET   - Must match BEANWARS_SIGNING_SECRET in Vercel
 *
 * SETUP INSTRUCTIONS:
 * 1. Create a new Google Sheet
 * 2. Go to Extensions > Apps Script
 * 3. Delete any existing code and paste this entire file
 * 4. Set up Script Properties:
 *    - Click the gear icon (Project Settings)
 *    - Scroll to "Script Properties"
 *    - Add: SIGNING_SECRET = (same value as BEANWARS_SIGNING_SECRET in Vercel)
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
const TIMESTAMP_MAX_AGE_SECONDS = 300; // 5 minutes
const NONCE_CACHE_TTL_SECONDS = 600; // 10 minutes (longer than timestamp window)
const SCORES_CACHE_TTL_SECONDS = 30; // Cache getScores results for 30 seconds

/**
 * Get Script Property with validation
 */
function getScriptProperty(name) {
  return PropertiesService.getScriptProperties().getProperty(name) || '';
}

/**
 * Compute HMAC-SHA256
 */
function computeHmacSha256(data, key) {
  const signature = Utilities.computeHmacSha256Signature(data, key);
  return signature.map(b => ('0' + (b & 0xFF).toString(16)).slice(-2)).join('');
}

/**
 * Constant-time string comparison to prevent timing attacks
 */
function secureCompare(a, b) {
  if (typeof a !== 'string' || typeof b !== 'string') return false;
  if (a.length !== b.length) return false;
  let result = 0;
  for (let i = 0; i < a.length; i++) {
    result |= a.charCodeAt(i) ^ b.charCodeAt(i);
  }
  return result === 0;
}

/**
 * Check if nonce has been used (replay protection)
 */
function isNonceUsed(nonce) {
  const cache = CacheService.getScriptCache();
  const key = 'nonce_' + nonce;
  return cache.get(key) !== null;
}

/**
 * Mark nonce as used
 */
function markNonceUsed(nonce) {
  const cache = CacheService.getScriptCache();
  const key = 'nonce_' + nonce;
  cache.put(key, '1', NONCE_CACHE_TTL_SECONDS);
}

/**
 * Verify request signature
 * @param {string} ts - Unix timestamp (seconds)
 * @param {string} nonce - Unique request ID
 * @param {string} sig - HMAC signature
 * @param {string} rawBody - Raw request body
 * @returns {Object} {valid: boolean, error?: string}
 */
function verifySignature(ts, nonce, sig, rawBody) {
  const signingSecret = getScriptProperty('SIGNING_SECRET');

  if (!signingSecret) {
    Logger.log('WARNING: SIGNING_SECRET not configured!');
    return { valid: false, error: 'Server misconfigured: missing signing secret' };
  }

  // Verify timestamp is within allowed window
  const now = Math.floor(Date.now() / 1000);
  const timestamp = parseInt(ts, 10);
  if (!Number.isFinite(timestamp)) {
    return { valid: false, error: 'Invalid timestamp' };
  }
  if (Math.abs(now - timestamp) > TIMESTAMP_MAX_AGE_SECONDS) {
    return { valid: false, error: 'Request expired' };
  }

  // Verify nonce hasn't been used (replay protection)
  if (!nonce || typeof nonce !== 'string' || nonce.length < 10) {
    return { valid: false, error: 'Invalid nonce' };
  }
  if (isNonceUsed(nonce)) {
    return { valid: false, error: 'Replay detected' };
  }

  // Verify signature
  const signatureBase = ts + '.' + rawBody;
  const expectedSig = computeHmacSha256(signatureBase, signingSecret);

  if (!secureCompare(sig, expectedSig)) {
    return { valid: false, error: 'Invalid signature' };
  }

  // Mark nonce as used AFTER all checks pass
  markNonceUsed(nonce);

  return { valid: true };
}

/**
 * Hash an email with HMAC + pepper for secure storage
 * Falls back to plain SHA-256 if pepper not configured (with warning)
 */
function hashEmail(email) {
  if (!email) return '';
  const normalized = email.toLowerCase().trim();

  const pepper = getScriptProperty('EMAIL_HASH_PEPPER');
  if (pepper) {
    // Secure: HMAC with pepper
    return computeHmacSha256(normalized, pepper);
  } else {
    // Fallback: plain SHA-256 (less secure)
    Logger.log('WARNING: EMAIL_HASH_PEPPER not configured, using plain SHA-256');
    const hash = Utilities.computeDigest(Utilities.DigestAlgorithm.SHA_256, normalized);
    return hash.map(b => ('0' + (b & 0xFF).toString(16)).slice(-2)).join('');
  }
}

/**
 * Validate score data with strict number parsing
 */
function validateScoreData(data) {
  const errors = [];

  if (!data.playerName || typeof data.playerName !== 'string') {
    errors.push('playerName is required');
  } else if (data.playerName.length > MAX_NAME_LENGTH) {
    errors.push('playerName too long');
  }

  const score = Number(data.score);
  if (!Number.isFinite(score) || score < 0 || score > MAX_SCORE) {
    errors.push('Invalid score');
  }

  if (!data.side || !VALID_SIDES.includes(data.side)) {
    errors.push('Invalid side');
  }

  const levelReached = Number(data.levelReached);
  if (data.levelReached !== undefined && (!Number.isFinite(levelReached) || levelReached < 1 || levelReached > 10)) {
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
 * This is PUBLIC - no authentication required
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
 * Handle POST requests - add new score (REQUIRES VALID SIGNATURE)
 */
function doPost(e) {
  try {
    // Get signature params from URL
    const ts = e.parameter.ts;
    const nonce = e.parameter.nonce;
    const sig = e.parameter.sig;
    const rawBody = e.postData.contents;

    // Verify signature
    const verification = verifySignature(ts, nonce, sig, rawBody);
    if (!verification.valid) {
      return ContentService
        .createTextOutput(JSON.stringify({ error: verification.error }))
        .setMimeType(ContentService.MimeType.JSON);
    }

    // Parse and process request
    const data = JSON.parse(rawBody);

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
    Logger.log('doPost error: ' + error);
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
    // Add headers - Email/Wallet stored but NEVER returned in API responses
    const headers = [
      'Timestamp',
      'PlayerName',
      'Email',           // Plain email for business use (never returned in API)
      'WalletAddress',   // Ethereum wallet address (never returned in API)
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
 * Email and wallet stored for business use but NEVER returned in API responses
 */
function addScore(data) {
  const sheet = getOrCreateSheet();

  const score = Number(data.score);
  const levelReached = Number(data.levelReached);
  const runTime = Number(data.runTime);
  const specialsUsed = Number(data.specialsUsed);
  const heartsRemaining = Number(data.heartsRemaining);

  // Sanitize and normalize email
  const email = data.playerEmail ? String(data.playerEmail).toLowerCase().trim().slice(0, 100) : '';

  // Sanitize and validate wallet address
  // Valid: 0x + 40 hex chars (EVM address) OR *.eth (ENS name)
  const rawWallet = data.playerWallet ? String(data.playerWallet).trim().slice(0, 100) : '';
  const isEVM = /^0x[a-fA-F0-9]{40}$/.test(rawWallet);
  const isENS = /^[a-zA-Z0-9]([a-zA-Z0-9-]*[a-zA-Z0-9])?\.eth$/.test(rawWallet);
  const wallet = (isEVM || isENS) ? rawWallet : '';

  // Detect sheet format: check if a wallet column exists (flexible header matching)
  const lastCol = sheet.getLastColumn();
  const headers = lastCol > 0 ? sheet.getRange(1, 1, 1, lastCol).getValues()[0] : [];
  const hasWalletCol = headers.some(function(h) {
    var normalized = String(h).trim().toLowerCase().replace(/[\s_]+/g, '');
    return normalized === 'walletaddress' || normalized === 'wallet';
  });

  let row;
  if (hasWalletCol) {
    // 13-column format with WalletAddress
    row = [
      new Date().toISOString(),
      sanitize(data.playerName, MAX_NAME_LENGTH),
      email,   // Store plain email (never returned in API responses)
      wallet,  // Store wallet address (never returned in API responses)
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
  } else {
    // Legacy 12-column format (no WalletAddress column yet) — add header + write 13 cols
    // Insert WalletAddress header at column D (index 4), shifting existing cols right
    sheet.insertColumnAfter(3); // Insert after column C (Email)
    sheet.getRange(1, 4).setValue('WalletAddress').setFontWeight('bold');

    row = [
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
  }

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

  if (lastRow <= 1) {
    return [];
  }

  const lastCol = sheet.getLastColumn();
  const numCols = Math.min(lastCol, 15);
  const data = sheet.getRange(2, 1, lastRow - 1, numCols).getValues();
  const headerRow = sheet.getRange(1, 1, 1, numCols).getValues()[0];

  // Build a header index map (lowercase trimmed header → column index)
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

  // Filter by date (only scores after the given ISO date string)
  if (since) {
    var sinceDate = new Date(since);
    scores = scores.filter(function(s) {
      var ts = new Date(s.timestamp);
      return ts >= sinceDate;
    });
  }

  // Filter by side
  if (side && side !== 'all') {
    scores = scores.filter(function(s) { return s.side === side; });
  }

  // Filter by verified (has email OR wallet) for prize eligibility
  if (verified) {
    scores = scores.filter(function(s) { return s.hasEmail || s.hasWallet; });
  }

  scores.sort(function(a, b) { return b.score - a.score; });

  return scores.slice(0, limit);
}

/**
 * Test function - run this to verify setup
 */
function testSetup() {
  const sheet = getOrCreateSheet();
  const signingSecret = getScriptProperty('SIGNING_SECRET');

  Logger.log('=== Bean Wars Leaderboard Setup Check ===');
  Logger.log('');
  Logger.log('Sheet: ' + (sheet ? sheet.getName() : 'ERROR - could not create'));
  Logger.log('');
  Logger.log('SIGNING_SECRET configured: ' + (signingSecret ? 'YES ✓' : 'NO ✗ - REQUIRED!'));
  Logger.log('');

  if (!signingSecret) {
    Logger.log('ERROR: SIGNING_SECRET is required for POST requests to work!');
    Logger.log('');
    Logger.log('To add Script Properties:');
    Logger.log('1. Click the gear icon (Project Settings)');
    Logger.log('2. Scroll to "Script Properties"');
    Logger.log('3. Click "Add script property"');
    Logger.log('4. Add SIGNING_SECRET = (same value as BEANWARS_SIGNING_SECRET in Vercel)');
  } else {
    Logger.log('All required properties configured! ✓');
    Logger.log('');
    Logger.log('Ready to deploy as web app.');
  }
}
