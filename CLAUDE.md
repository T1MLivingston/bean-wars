# CLAUDE.md - AI Assistant Guide for Bean Wars

> **Quick Reference for AI Assistants**
> - **Status**: Production game, live with weekly prize competition
> - **Stack**: Vanilla JS + HTML5 Canvas + Vite + Vercel + Google Sheets
> - **Entry point**: `index.html` (all screens/CSS) + `src/main.js` (app controller)
> - **Game balance**: `src/config/constants.js` (single source of truth)

## Project Overview

**Bean Wars** is a Space Invaders-style arcade shooter for **BlackBird Cafe**, inspired by the **Nakamigos NFT collection**. Players choose a side (Cloaks or Migos), pick one of 12 characters, and fight through 5 levels of breakfast-themed enemies with boss battles. A weekly **$25 prize** goes to the top scorer each week.

### Key Information
- **Project Type**: Browser-based arcade game (360x540 canvas)
- **Client**: BlackBird Cafe
- **Theme**: Nakamigos characters vs breakfast foods (eggs, bacon, croissants, pancakes, cappuccino, bagels, cookies, muffins, coffee pots)
- **Tech Stack**: Vanilla JavaScript, HTML5 Canvas, Vite, Vercel, Google Sheets
- **Dependencies**: Vite only (no game engine libraries)
- **Assets**: All sprites/audio hosted on CDN (`cdn.prod.website-files.com`)

### Prize System
- **Weekly prize**: $25 to the #1 scorer (Monday 00:00 UTC - Sunday 23:59 UTC)
- **Prize form**: $25 in ETH (to wallet) OR $25 Blackbird gift card (to email)
- **Eligibility**: Player must provide email or Ethereum wallet when submitting score
- **Rollover**: If no prize-eligible player has top score, prize rolls over
- **Tie-break**: Highest score wins; if tied, earliest timestamp wins
- **Winners displayed**: "Winners" tab in leaderboard shows last 5 weekly champions
- **Winner data**: Hardcoded in `WEEKLY_WINNERS` array in `src/main.js` (lines ~286-331)

## Repository Structure

```
bean-wars/
├── index.html                      # All screens + CSS (home, character select,
│                                   # game, pause, gameover, victory, leaderboard)
├── src/
│   ├── main.js                     # BeanWarsApp class — screen navigation,
│   │                               # character selection, score recording,
│   │                               # leaderboard display, WEEKLY_WINNERS data
│   ├── game/
│   │   ├── GameEngine.js           # Game loop, collision, level/wave progression
│   │   ├── Player.js               # Movement, shooting, special abilities
│   │   ├── Enemy.js                # 10+ enemy types, Boss class with attack patterns
│   │   ├── Bullet.js               # Projectiles (player & enemy)
│   │   ├── Powerup.js              # Beans, hearts, gold beans, special charges
│   │   ├── Particle.js             # Explosion/trail visual effects
│   │   └── SpecialAbilities.js     # 12 unique character ability implementations
│   ├── config/
│   │   ├── constants.js            # ALL game balance (player stats, enemies,
│   │   │                           # characters, levels, powerup chances)
│   │   └── googleSheets.js         # Google Sheets API read/write config
│   ├── utils/
│   │   ├── input.js                # InputManager — keyboard + virtual joystick
│   │   ├── audio.js                # AudioManager — 6 music tracks + SFX
│   │   └── leaderboard.js          # Score persistence (localStorage + cloud)
│   └── config.js                   # Environment variables
├── api/
│   └── leaderboard.js              # Vercel serverless proxy (HMAC signing,
│                                   # rate limiting, nonce replay protection)
├── google-apps-script/
│   └── Code.gs                     # Server-side leaderboard (signature
│                                   # verification, email hashing, score storage)
├── scripts/
│   └── compute-winners.js          # Offline weekly winner computation from CSV
├── data/
│   └── runs.csv                    # Raw game run data for auditing
├── package.json                    # Only dep: vite
├── vite.config.js                  # Vite build config
├── vercel.json                     # Vercel deployment config
├── .env.example                    # Environment variable template
├── DEPLOY.md                       # Deployment guide with security details
└── README.md                       # Game overview + setup instructions
```

## Game Mechanics

### Core Loop
- **Vertical arcade shooter**: player at bottom, enemies descend from top
- **Auto-fire**: bullets fire automatically when the player moves
- **5 levels** with escalating enemy waves, ending in a boss fight each level
- **Delta-time physics** for consistent gameplay across frame rates
- **Canvas size**: 360x540px

### Characters (12 total)
- **6 Cloaks**: Horizontal wrap (Pac-Man style), restricted to bottom 220px
- **6 Migos**: Full vertical range (top to bottom), no horizontal wrap
- Each character has unique speed, fire rate, bullet speed, projectile sprite, and special ability

### Scoring & Powerups
- **Enemy kills**: 80-350 points depending on type
- **Beans**: +500 points per bean collected
- **Gold beans**: instant special charge + points
- **Hearts**: +1 life (max 5)
- **Powerup drop rate**: 24% chance on enemy kill
- **Special charge**: 12 kills to charge one special ability (5-10 sec duration)

### Controls
- **Keyboard**: Arrow keys / WASD to move, E for special
- **Touch**: Virtual joystick (center bottom), double-tap for special
- **Auto-fire**: triggers when player is moving

### Leaderboard
- Cloud-synced via Google Sheets + Apps Script
- Secure submissions through Vercel serverless proxy (HMAC-SHA256)
- Three tabs: "This Week" (prize-eligible), "Overall" (all scores), "Winners" (past champions)
- Emails hashed with SHA-256, never returned in API responses

## Development Workflows

### Setup
```bash
npm install
cp .env.example .env    # Edit with your Apps Script URL
npm run dev             # http://localhost:3000
```

### Build & Deploy
```bash
npm run build           # Production bundle
npm run preview         # Preview production build
vercel --prod           # Deploy to Vercel
```

### Git Workflow
- **Main Branch**: `main`
- **Feature Branches**: `feature/player-movement`, `fix/mobile-joystick`, etc.
- **Commit Messages**: Conventional commits (`feat:`, `fix:`, `refactor:`, `docs:`, `chore:`)

### Adding a Weekly Winner
Add an entry to `WEEKLY_WINNERS` in `src/main.js`:
```js
{
  weekNumber: N,
  weekStart: 'YYYY-MM-DD',  // Monday
  weekEnd: 'YYYY-MM-DD',    // Sunday
  playerName: 'Name',
  score: 12345,
  characterName: 'Cloak #16564',
  characterId: 'c_16564',
  side: 'cloak',
}
```

## Key Conventions

### Code Style
- camelCase for variables/functions, PascalCase for classes, UPPER_SNAKE_CASE for constants
- One primary export per file
- Game logic separated from rendering logic

### When Making Changes

**ALWAYS**:
- Read existing code before making changes
- Maintain consistency with existing patterns
- Game balance lives in `src/config/constants.js` — edit there, not inline
- Consider mobile touch interactions
- Test across keyboard and joystick input

**NEVER**:
- Add unnecessary dependencies (the game is intentionally vanilla JS)
- Break the leaderboard submission flow
- Commit `.env` files or signing secrets
- Push directly to main without review

### Architecture Notes
- **No game engine library** — custom Canvas 2D rendering
- All UI screens are HTML sections in `index.html`, shown/hidden via `.active` class
- Game state managed in `BeanWarsApp` class (`src/main.js`)
- All CDN asset URLs are in `src/config/constants.js`
- Special abilities are self-contained objects in `src/game/SpecialAbilities.js`

## Security
- Leaderboard writes go through Vercel proxy with HMAC-SHA256 signing
- Timestamp + nonce prevent replay attacks
- Rate limiting: 10 submissions/minute per IP
- Emails hashed server-side, never returned in responses
- No secrets in client-side code

## Version History

- **v2.0** (2026-02-18): Rewrote CLAUDE.md to reflect production state
- **v1.1** (2025-11-30): Initial greenfield project guide
- **v1.0** (2025-11-29): Initial CLAUDE.md creation
