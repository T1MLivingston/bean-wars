#!/usr/bin/env node

/**
 * Bean Wars — Weekly Winner Computation Script
 *
 * Reads run data from data/runs.csv (tab-separated) and computes the
 * weekly winner for each Monday–Sunday UTC week.
 *
 * WEEK RULE:  Monday 00:00:00 UTC → Sunday 23:59:59 UTC
 * TIE-BREAK:  Highest score wins. If scores are tied, the earlier
 *             timestamp wins (first to achieve the score).
 * EXCLUSIONS: None applied by default. To exclude test/dev accounts,
 *             add email addresses or player names to EXCLUDED_EMAILS
 *             or EXCLUDED_NAMES below.
 *
 * Usage:
 *   node scripts/compute-winners.js                  # print winners
 *   node scripts/compute-winners.js --json           # JSON output
 *   node scripts/compute-winners.js --after 2026-01-25  # only weeks after date
 */

import { readFileSync } from 'fs';
import { resolve, dirname } from 'path';
import { fileURLToPath } from 'url';

const __dirname = dirname(fileURLToPath(import.meta.url));

// ---------------------------------------------------------------------------
// Configuration
// ---------------------------------------------------------------------------

/** Emails to exclude (lowercase). Add test accounts here. */
const EXCLUDED_EMAILS = [];

/** Player names to exclude (exact match). */
const EXCLUDED_NAMES = [];

// ---------------------------------------------------------------------------
// Helpers
// ---------------------------------------------------------------------------

/**
 * Get Monday 00:00:00 UTC of the week containing `date`.
 */
function getWeekStartMonday(date) {
  const d = new Date(date);
  d.setUTCHours(0, 0, 0, 0);
  const day = d.getUTCDay(); // 0=Sun … 6=Sat
  const diff = day === 0 ? 6 : day - 1;
  d.setUTCDate(d.getUTCDate() - diff);
  return d;
}

/**
 * Get Sunday 23:59:59.999 UTC of the week containing `date`.
 */
function getWeekEndSunday(date) {
  const mon = getWeekStartMonday(date);
  const sun = new Date(mon);
  sun.setUTCDate(sun.getUTCDate() + 6);
  sun.setUTCHours(23, 59, 59, 999);
  return sun;
}

/** Format Date as YYYY-MM-DD */
function isoDate(d) {
  return d.toISOString().slice(0, 10);
}

/** Format Date as "Mon DD" (e.g. "Jan 19") */
function shortDate(d) {
  const months = ['Jan','Feb','Mar','Apr','May','Jun','Jul','Aug','Sep','Oct','Nov','Dec'];
  return `${months[d.getUTCMonth()]} ${d.getUTCDate()}`;
}

// ---------------------------------------------------------------------------
// Main
// ---------------------------------------------------------------------------

function main() {
  const args = process.argv.slice(2);
  const jsonMode = args.includes('--json');
  const afterIdx = args.indexOf('--after');
  const afterDate = afterIdx !== -1 ? new Date(args[afterIdx + 1] + 'T00:00:00Z') : null;

  // Read TSV
  const csvPath = resolve(__dirname, '..', 'data', 'runs.csv');
  const raw = readFileSync(csvPath, 'utf-8');
  const lines = raw.trim().split('\n');
  const header = lines[0].split('\t');

  const runs = lines.slice(1).map(line => {
    const cols = line.split('\t');
    return {
      timestamp: cols[0],
      playerName: cols[1],
      emailHash: cols[2] || '',
      characterId: cols[3],
      characterName: cols[4],
      characterImage: cols[5],
      side: cols[6],
      score: parseInt(cols[7], 10),
      levelReached: parseInt(cols[8], 10),
      runTime: parseInt(cols[9], 10),
      specialsUsed: parseInt(cols[10], 10),
      heartsRemaining: parseInt(cols[11], 10),
    };
  });

  // Filter exclusions
  const filtered = runs.filter(r => {
    if (EXCLUDED_EMAILS.includes((r.emailHash || '').toLowerCase())) return false;
    if (EXCLUDED_NAMES.includes(r.playerName)) return false;
    return true;
  });

  // Group by week (key = Monday ISO date)
  const weekMap = new Map();
  for (const run of filtered) {
    const ts = new Date(run.timestamp);
    const weekStart = getWeekStartMonday(ts);
    const key = isoDate(weekStart);
    if (!weekMap.has(key)) weekMap.set(key, []);
    weekMap.get(key).push(run);
  }

  // Sort weeks chronologically
  const sortedWeeks = [...weekMap.keys()].sort();

  // Determine current week boundary
  const now = new Date();
  const currentWeekStart = getWeekStartMonday(now);
  const currentWeekKey = isoDate(currentWeekStart);

  const winners = [];

  for (const weekKey of sortedWeeks) {
    if (afterDate && new Date(weekKey + 'T00:00:00Z') <= afterDate) continue;

    const weekRuns = weekMap.get(weekKey);
    const weekStart = new Date(weekKey + 'T00:00:00Z');
    const weekEnd = getWeekEndSunday(weekStart);
    const isCurrentWeek = weekKey === currentWeekKey;

    // Sort by score desc, then by timestamp asc (tie-break: earlier run wins)
    weekRuns.sort((a, b) => {
      if (b.score !== a.score) return b.score - a.score;
      return new Date(a.timestamp) - new Date(b.timestamp);
    });

    const best = weekRuns[0];
    winners.push({
      weekStart: isoDate(weekStart),
      weekEnd: isoDate(weekEnd),
      weekLabel: `${shortDate(weekStart)}–${shortDate(weekEnd)}`,
      isCurrentWeek,
      playerName: best.playerName,
      score: best.score,
      timestamp: best.timestamp,
      characterName: best.characterName,
      characterId: best.characterId,
      side: best.side,
      totalRuns: weekRuns.length,
    });
  }

  if (jsonMode) {
    console.log(JSON.stringify(winners, null, 2));
  } else {
    console.log('Bean Wars — Weekly Winners');
    console.log('Week rule: Monday 00:00 UTC → Sunday 23:59 UTC');
    console.log('Tie-break: highest score; if tied, earliest timestamp wins');
    console.log('='.repeat(70));
    for (const w of winners) {
      const tag = w.isCurrentWeek ? ' [IN PROGRESS]' : '';
      console.log(`\n  ${w.weekLabel}${tag}`);
      console.log(`    Winner:    ${w.playerName}`);
      console.log(`    Score:     ${w.score.toLocaleString()}`);
      console.log(`    Character: ${w.characterName} (${w.side})`);
      console.log(`    Run time:  ${w.timestamp}`);
      console.log(`    Runs:      ${w.totalRuns}`);
    }
    console.log('\n' + '='.repeat(70));
  }
}

main();
