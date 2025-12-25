/**
 * Vercel Serverless API - Secure Leaderboard Proxy
 *
 * SECURITY FEATURES:
 * - HMAC-SHA256 signature on all write requests
 * - Timestamp verification (5 min window)
 * - Nonce for replay protection (verified by Apps Script)
 * - Rate limiting per IP
 * - Input validation and size limits
 * - No secrets ever sent from browser
 *
 * Endpoints:
 *   POST /api/leaderboard - Submit score (signed, proxied to Apps Script)
 *
 * Note: GET requests for leaderboard reads go directly to Apps Script
 * from the browser (no proxy needed, public data only)
 */

import crypto from 'crypto';

// Rate limiting store (in-memory, resets on cold start)
const rateLimitStore = new Map();
const RATE_LIMIT_WINDOW = 60000; // 1 minute
const RATE_LIMIT_MAX_REQUESTS = 10; // max 10 submissions per minute per IP

// Max body size (10KB)
const MAX_BODY_SIZE = 10 * 1024;

// Default Apps Script URL (fallback)
const DEFAULT_GOOGLE_SCRIPT_URL = 'https://script.google.com/macros/s/AKfycbzuwt-0Vy9bho-clOKiXv3_5vWlLGV41ojCAhiR22x93cVoQZVUX3NIWOz5ngEg9NSM/exec';

/**
 * Simple rate limiting by IP
 */
function checkRateLimit(ip) {
  const now = Date.now();
  const record = rateLimitStore.get(ip);

  if (!record || now - record.windowStart > RATE_LIMIT_WINDOW) {
    rateLimitStore.set(ip, { windowStart: now, count: 1 });
    return { allowed: true, remaining: RATE_LIMIT_MAX_REQUESTS - 1 };
  }

  if (record.count >= RATE_LIMIT_MAX_REQUESTS) {
    return { allowed: false, remaining: 0 };
  }

  record.count++;
  return { allowed: true, remaining: RATE_LIMIT_MAX_REQUESTS - record.count };
}

/**
 * Get client IP from Vercel headers
 */
function getClientIP(req) {
  return req.headers['x-forwarded-for']?.split(',')[0]?.trim() ||
         req.headers['x-real-ip'] ||
         'unknown';
}

/**
 * Create HMAC-SHA256 signature
 */
function createSignature(data, secret) {
  return crypto.createHmac('sha256', secret).update(data).digest('hex');
}

/**
 * Validate score data (light validation for fast rejection)
 */
function validateScoreData(body) {
  const errors = [];

  if (!body || typeof body !== 'object') {
    return ['Invalid request body'];
  }

  if (body.action !== 'addScore') {
    errors.push('Invalid action');
  }

  if (!body.playerName || typeof body.playerName !== 'string' || body.playerName.length > 50) {
    errors.push('Invalid playerName');
  }

  const score = Number(body.score);
  if (!Number.isFinite(score) || score < 0 || score > 999999) {
    errors.push('Invalid score');
  }

  if (!['cloak', 'migo'].includes(body.side)) {
    errors.push('Invalid side');
  }

  return errors;
}

export default async function handler(req, res) {
  // CORS headers
  res.setHeader('Access-Control-Allow-Origin', '*');
  res.setHeader('Access-Control-Allow-Methods', 'POST, OPTIONS');
  res.setHeader('Access-Control-Allow-Headers', 'Content-Type');

  // Handle preflight
  if (req.method === 'OPTIONS') {
    return res.status(200).end();
  }

  // Only POST allowed (reads go directly to Apps Script)
  if (req.method !== 'POST') {
    return res.status(405).json({ error: 'Method not allowed. Use POST for score submission.' });
  }

  // Get environment variables
  const GOOGLE_SCRIPT_URL = process.env.GOOGLE_SCRIPT_URL || DEFAULT_GOOGLE_SCRIPT_URL;
  const SIGNING_SECRET = process.env.BEANWARS_SIGNING_SECRET;

  if (!SIGNING_SECRET) {
    console.error('[Leaderboard API] BEANWARS_SIGNING_SECRET not configured in Vercel environment');
    return res.status(500).json({
      error: 'Leaderboard not configured. Please add BEANWARS_SIGNING_SECRET to Vercel environment variables.',
      details: 'The same value must be set as SIGNING_SECRET in the Google Apps Script properties.'
    });
  }

  if (!GOOGLE_SCRIPT_URL) {
    console.error('[Leaderboard API] GOOGLE_SCRIPT_URL not configured');
    return res.status(500).json({ error: 'Server not configured: missing Google Script URL' });
  }

  try {
    // Rate limiting
    const clientIP = getClientIP(req);
    const rateLimit = checkRateLimit(clientIP);

    res.setHeader('X-RateLimit-Remaining', rateLimit.remaining.toString());

    if (!rateLimit.allowed) {
      return res.status(429).json({
        error: 'Too many requests. Please wait before submitting again.'
      });
    }

    // Check body size
    const rawBody = JSON.stringify(req.body);
    if (rawBody.length > MAX_BODY_SIZE) {
      return res.status(413).json({ error: 'Request body too large' });
    }

    // Validate score data
    const validationErrors = validateScoreData(req.body);
    if (validationErrors.length > 0) {
      return res.status(400).json({ error: 'Validation failed', details: validationErrors });
    }

    // Generate signature components
    const ts = Math.floor(Date.now() / 1000).toString();
    const nonce = crypto.randomUUID();
    const signatureBase = `${ts}.${rawBody}`;
    const sig = createSignature(signatureBase, SIGNING_SECRET);

    // Build Apps Script URL with signature params
    const url = new URL(GOOGLE_SCRIPT_URL);
    url.searchParams.set('ts', ts);
    url.searchParams.set('nonce', nonce);
    url.searchParams.set('sig', sig);

    // Forward request to Apps Script
    const response = await fetch(url.toString(), {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: rawBody
    });

    const data = await response.json();

    if (data.error) {
      console.error('[Leaderboard API] Apps Script error:', data.error);
      return res.status(400).json(data);
    }

    return res.status(200).json({ success: true });

  } catch (error) {
    console.error('[Leaderboard API] Error:', error);
    return res.status(500).json({ error: 'Server error' });
  }
}
