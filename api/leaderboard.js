/**
 * Vercel Serverless API - Leaderboard Proxy
 *
 * This function securely proxies requests to Google Apps Script.
 * The API secret key is stored server-side (never exposed to browser).
 *
 * Endpoints:
 *   GET  /api/leaderboard?side=all&limit=100  - Fetch scores
 *   POST /api/leaderboard                      - Submit score
 */

// Rate limiting store (in-memory, resets on cold start)
const rateLimitStore = new Map();
const RATE_LIMIT_WINDOW = 60000; // 1 minute
const RATE_LIMIT_MAX_REQUESTS = 10; // max 10 submissions per minute per IP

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

// Default Apps Script URL (public endpoint, used as fallback)
const DEFAULT_GOOGLE_SCRIPT_URL = 'https://script.google.com/macros/s/AKfycbzuwt-0Vy9bho-clOKiXv3_5vWlLGV41ojCAhiR22x93cVoQZVUX3NIWOz5ngEg9NSM/exec';

export default async function handler(req, res) {
  // CORS headers
  res.setHeader('Access-Control-Allow-Origin', '*');
  res.setHeader('Access-Control-Allow-Methods', 'GET, POST, OPTIONS');
  res.setHeader('Access-Control-Allow-Headers', 'Content-Type');

  // Handle preflight
  if (req.method === 'OPTIONS') {
    return res.status(200).end();
  }

  // Use env var if set, otherwise fall back to default
  const GOOGLE_SCRIPT_URL = process.env.GOOGLE_SCRIPT_URL || DEFAULT_GOOGLE_SCRIPT_URL;
  const API_SECRET_KEY = process.env.API_SECRET_KEY;

  if (!GOOGLE_SCRIPT_URL) {
    console.error('[Leaderboard API] GOOGLE_SCRIPT_URL is not configured and no default available');
    return res.status(500).json({ error: 'Server not configured: missing GOOGLE_SCRIPT_URL' });
  }

  try {
    if (req.method === 'GET') {
      // Fetch leaderboard scores (no auth needed, no sensitive data returned)
      const side = req.query.side || 'all';
      const limit = Math.min(parseInt(req.query.limit) || 100, 100);

      const url = `${GOOGLE_SCRIPT_URL}?action=getScores&side=${encodeURIComponent(side)}&limit=${limit}`;

      const response = await fetch(url);
      const data = await response.json();

      return res.status(200).json(data);

    } else if (req.method === 'POST') {
      // Submit score (rate limited, secret key added server-side)
      const clientIP = getClientIP(req);
      const rateLimit = checkRateLimit(clientIP);

      res.setHeader('X-RateLimit-Remaining', rateLimit.remaining.toString());

      if (!rateLimit.allowed) {
        return res.status(429).json({
          error: 'Too many requests. Please wait before submitting again.'
        });
      }

      if (!API_SECRET_KEY) {
        return res.status(500).json({ error: 'Server not configured' });
      }

      const body = req.body;

      // Add the secret key (only known server-side)
      const payload = {
        ...body,
        action: 'addScore',
        apiKey: API_SECRET_KEY
      };

      const response = await fetch(GOOGLE_SCRIPT_URL, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload)
      });

      const data = await response.json();

      if (data.error) {
        return res.status(400).json(data);
      }

      return res.status(200).json({ success: true });

    } else {
      return res.status(405).json({ error: 'Method not allowed' });
    }

  } catch (error) {
    console.error('Leaderboard API error:', error);
    return res.status(500).json({ error: 'Server error' });
  }
}
