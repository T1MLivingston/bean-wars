/**
 * Centralized configuration for Bean Wars
 *
 * Environment variables are loaded from Vite (VITE_ prefix for client-side).
 * Defaults are provided so the app works even without env vars.
 */

// Default Apps Script URL (public endpoint, intentionally committed)
const DEFAULT_GOOGLE_SCRIPT_URL = 'https://script.google.com/macros/s/AKfycbzuwt-0Vy9bho-clOKiXv3_5vWlLGV41ojCAhiR22x93cVoQZVUX3NIWOz5ngEg9NSM/exec';

// Default Blackbird Cafe URL
const DEFAULT_BLACKBIRD_CAFE_URL = 'https://myblackbirdcafe.com/';

/**
 * Google Apps Script URL for leaderboard
 * Note: This is only used client-side if bypassing the Vercel proxy.
 * In production, the Vercel API (/api/leaderboard) handles this server-side.
 */
export const GOOGLE_SCRIPT_URL = import.meta.env.VITE_GOOGLE_SCRIPT_URL || DEFAULT_GOOGLE_SCRIPT_URL;

/**
 * Blackbird Cafe website URL (for "Visit Cafe" buttons)
 */
export const BLACKBIRD_CAFE_URL = import.meta.env.VITE_BLACKBIRD_CAFE_URL || DEFAULT_BLACKBIRD_CAFE_URL;

/**
 * API Base URL for leaderboard requests
 * Empty string means use relative paths (works in production)
 */
export const API_BASE_URL = import.meta.env.VITE_API_BASE_URL || '';

/**
 * Validate that required config is present
 * Logs warnings if config appears invalid
 */
export function validateConfig() {
  const warnings = [];

  if (!GOOGLE_SCRIPT_URL) {
    warnings.push('GOOGLE_SCRIPT_URL is not configured');
  }

  if (!BLACKBIRD_CAFE_URL) {
    warnings.push('BLACKBIRD_CAFE_URL is not configured');
  }

  if (warnings.length > 0) {
    console.warn('[Bean Wars Config]', warnings.join(', '));
  }

  return warnings.length === 0;
}
