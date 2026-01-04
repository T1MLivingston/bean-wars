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
    const limit = Math.min(parseInt(e.parameter.limit) || 100, 100);
    const verified = e.parameter.verified === 'true'; // Filter for entries with email

    if (action === 'getScores') {
      const scores = getScores(side, limit, verified);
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
    // Add headers - Email is stored but NEVER returned in API responses
    const headers = [
      'Timestamp',
      'PlayerName',
      'Email',  // Plain email for business use (never returned in API)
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
 * Email is stored for business use but NEVER returned in API responses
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

  const row = [
    new Date().toISOString(),
    sanitize(data.playerName, MAX_NAME_LENGTH),
    email,  // Store plain email (never returned in API responses)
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
}

/**
 * Get scores from the leaderboard
 * IMPORTANT: This NEVER returns emails in API responses (for privacy)
 * Handles both 12-column and 13-column sheet formats
 * @param {string} side - 'cloak', 'migo', or 'all'
 * @param {number} limit - Max scores to return
 * @param {boolean} verified - If true, only return scores with email (for prizes)
 */
function getScores(side, limit, verified) {
  const sheet = getOrCreateSheet();
  const lastRow = sheet.getLastRow();

  if (lastRow <= 1) {
    return [];
  }

  // Check how many columns we have (handles both old 12-col and new 13-col sheets)
  const lastCol = sheet.getLastColumn();
  const numCols = Math.min(lastCol, 14); // Allow up to 14 to be safe
  const data = sheet.getRange(2, 1, lastRow - 1, numCols).getValues();

  // Detect if we have the extra Email column by checking column headers
  const headerRow = sheet.getRange(1, 1, 1, numCols).getValues()[0];

  // Normalize headers for comparison (trim and lowercase)
  const header2 = String(headerRow[2] || '').trim().toLowerCase();
  const header3 = String(headerRow[3] || '').trim().toLowerCase();

  // Check for 13-column format: Email at col C (index 2), EmailHash at col D (index 3)
  // Also check if CharacterId is at col E (index 4) which confirms 13-col format
  const header4 = String(headerRow[4] || '').trim().toLowerCase();
  const hasEmailColumn = (header2 === 'email' && header3 === 'emailhash') ||
                         (header2 === 'email' && header4 === 'characterid') ||
                         (numCols >= 13 && header3 === 'emailhash');

  // Log for debugging (visible in Apps Script execution logs)
  Logger.log('getScores - numCols: ' + numCols + ', hasEmailColumn: ' + hasEmailColumn + ', verified: ' + verified);
  Logger.log('Headers[2-4]: "' + headerRow[2] + '", "' + headerRow[3] + '", "' + headerRow[4] + '"');

  let scores;
  if (hasEmailColumn && numCols >= 13) {
    Logger.log('Using 13-column format');
    // 13-column format: Timestamp | PlayerName | Email | EmailHash | CharacterId | CharacterName | CharacterImage | Side | Score | LevelReached | RunTime | SpecialsUsed | HeartsRemaining
    scores = data.map(row => {
      const email = String(row[2] || '').trim();
      return {
        timestamp: row[0],
        playerName: row[1],
        // Email (row[2]) and EmailHash (row[3]) are NEVER included in response
        // But we include hasEmail boolean for filtering
        hasEmail: email.length > 0 && email.includes('@'),
        characterId: row[4],
        characterName: row[5],
        characterImage: row[6],
        side: row[7],
        score: row[8],
        levelReached: row[9],
        runTime: row[10],
        specialsUsed: row[11],
        heartsRemaining: row[12]
      };
    });
  } else {
    Logger.log('Using 12-column format');
    // 12-column format: Timestamp | PlayerName | Email | CharacterId | CharacterName | CharacterImage | Side | Score | LevelReached | RunTime | SpecialsUsed | HeartsRemaining
    // Check if column 2 is Email (has @ sign) or EmailHash (hex string)
    const col2Sample = String(data[0] ? data[0][2] : '').trim();
    const col2IsEmail = col2Sample.includes('@');

    scores = data.map(row => {
      const emailOrHash = String(row[2] || '').trim();
      // Determine if this entry has an email
      const hasEmailValue = col2IsEmail
        ? (emailOrHash.length > 0 && emailOrHash.includes('@'))
        : (emailOrHash.length > 0); // For hash, assume any value means email was provided

      return {
        timestamp: row[0],
        playerName: row[1],
        // EmailHash (row[2]) is NEVER included in response
        hasEmail: hasEmailValue,
        characterId: row[3],
        characterName: row[4],
        characterImage: row[5],
        side: row[6],
        score: row[7],
        levelReached: row[8],
        runTime: row[9],
        specialsUsed: row[10],
        heartsRemaining: row[11]
      };
    });
  }

  // Filter by side if specified
  if (side && side !== 'all') {
    scores = scores.filter(s => s.side === side);
  }

  // Filter by verified (has email) if requested
  if (verified) {
    scores = scores.filter(s => s.hasEmail);
  }

  scores.sort((a, b) => b.score - a.score);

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
