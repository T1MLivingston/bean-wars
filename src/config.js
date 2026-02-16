/**
 * Centralized configuration for Bean Wars
 *
 * Environment variables are loaded from Vite (VITE_ prefix for client-side).
 * Defaults are provided so the app works even without env vars.
 *
 * SECURITY NOTE:
 * - Writes go through /api/leaderboard (Vercel proxy with HMAC signing)
 * - Reads can go directly to Apps Script (public, no secrets needed)
 * - No secrets (signing keys, etc.) are ever exposed to the browser
 */

// Default Apps Script URL (public endpoint for reads)
const DEFAULT_GOOGLE_SCRIPT_READ_URL = 'https://script.google.com/macros/s/AKfycbzNKHWWTSStyNdB3kRf5z9I-GFR5ITbHdt63lEBvzsGTYzngACg_tQ9YdZmYVexRgtq/exec';

// Default Blackbird Cafe URL
const DEFAULT_BLACKBIRD_CAFE_URL = 'https://myblackbirdcafe.com/';

/**
 * Google Apps Script URL for leaderboard READS (public, no auth needed)
 * Writes go through /api/leaderboard instead (with HMAC signing)
 */
export const GOOGLE_SCRIPT_READ_URL = import.meta.env.VITE_GOOGLE_SCRIPT_READ_URL || DEFAULT_GOOGLE_SCRIPT_READ_URL;

/**
 * Blackbird Cafe website URL (for "Visit Cafe" buttons)
 */
export const BLACKBIRD_CAFE_URL = import.meta.env.VITE_BLACKBIRD_CAFE_URL || DEFAULT_BLACKBIRD_CAFE_URL;

/**
 * API Base URL for leaderboard write requests
 * Empty string means use relative paths (works in production)
 */
export const API_BASE_URL = import.meta.env.VITE_API_BASE_URL || '';

/**
 * Validate that required config is present
 * Logs warnings if config appears invalid
 */
export function validateConfig() {
  const warnings = [];

  if (!GOOGLE_SCRIPT_READ_URL) {
    warnings.push('GOOGLE_SCRIPT_READ_URL is not configured');
  }

  if (!BLACKBIRD_CAFE_URL) {
    warnings.push('BLACKBIRD_CAFE_URL is not configured');
  }

  if (warnings.length > 0) {
    console.warn('[Bean Wars Config]', warnings.join(', '));
  }

  return warnings.length === 0;
}
