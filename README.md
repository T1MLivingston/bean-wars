# Bean Wars

A browser-based arcade game for BlackBird Café, inspired by Nakamigos. Play as Cloaks or Migos in this fast-paced shoot-'em-up featuring the best beans in the universe!

## 🎮 Features

- **Character Selection:** Choose from 6 Cloaks or 6 Migos, each with unique abilities
- **5 Levels:** Progressive difficulty with boss battles
- **Special Abilities:** Charge and unleash powerful attacks
- **Power-ups:** Collect beans for points, hearts for lives, and special charges
- **Leaderboard:** Compete globally with cloud-synced scores
- **Touch Controls:** Full joystick support for mobile devices
- **Pixel Art:** Nakamigos-inspired retro aesthetic

## 🚀 Quick Start

### Local Development

```bash
# Install dependencies
npm install

# Set up environment variables
cp .env.example .env
# Edit .env with your Google Apps Script URL (see Configuration section)

# Start development server
npm run dev

# Open http://localhost:3000
```

### Build for Production

```bash
# Build optimized bundle
npm run build

# Preview production build
npm run preview
```

## 📁 Project Structure

```
bean-wars/
├── src/
│   ├── game/                  # Core game logic
│   │   ├── GameEngine.js      # Main game loop & level progression
│   │   ├── Player.js          # Player ship & movement
│   │   ├── Enemy.js           # Enemies & bosses
│   │   ├── Bullet.js          # Projectiles
│   │   ├── Powerup.js         # Collectibles
│   │   ├── Particle.js        # Visual effects
│   │   └── SpecialAbilities.js # 12 character abilities
│   ├── utils/                 # Utility modules
│   │   ├── audio.js           # Music & sound effects
│   │   ├── input.js           # Keyboard & joystick
│   │   └── leaderboard.js     # Score management
│   ├── config/                # Configuration
│   │   ├── constants.js       # Game balance & character stats
│   │   └── googleSheets.js    # Leaderboard API config
│   └── main.js                # App entry point
├── api/
│   └── leaderboard.js         # Vercel serverless proxy
├── google-apps-script/
│   └── Code.gs                # Server-side leaderboard
├── scripts/
│   └── compute-winners.js     # Weekly winner computation
├── data/
│   └── runs.csv               # Game run audit data
├── index.html                 # Main HTML file (all screens + CSS)
├── package.json               # Dependencies (Vite only)
├── vite.config.js             # Build configuration
├── vercel.json                # Deployment config
└── DEPLOY.md                  # Deployment guide
```

## 🎯 Gameplay

### Controls

**Keyboard:**
- Arrow keys or WASD to move
- E key to activate special ability
- Movement auto-fires bullets

**Touch/Mobile:**
- Drag joystick to move and aim
- Double-tap joystick for special ability

### Objectives

1. **Survive waves** of breakfast-themed enemies
2. **Collect power-ups:**
   - 🫘 Beans = +500 points
   - 🫘 Gold Beans = instant special charge
   - ❤️ Hearts = +1 life
3. **Defeat bosses** at the end of each level
4. **Complete all 5 levels** for victory!
5. **Submit your score** with email or wallet for the weekly $25 prize!

### Special Abilities

Charge your special by defeating 12 enemies, then activate with **E key**, **double-tap joystick**, or the **Special button**.

**Cloaks:**
- **Blood Fan Barrage** (Bat) — 5-way red laser spread for 5s
- **One Slice** (Scythe) — Screen-wide flash that clears bullets and damages enemies
- **Orbiting Shield** (Archer - Eyepatch) — 6 orbiting projectiles destroy bullets on contact for 10s
- **Steam Overclock** (Cheetah) — Rapid fire stream with damaging steam trails for 5s
- **Crema Beam** (Archer - Fire) — Continuous piercing fire beam for 5s
- **Lupine Frenzy** (Forest Wolf) — +50% speed and +65% fire rate for 4s

**Migos:**
- **3D Glitch** (White Shag) — Spawn 2 hologram clones that fire in sync for 6s
- **Raid Overdrive** (Pigtails) — 2x fire rate + invincible dash for 5s
- **Chain Mines** (Ginger) — 2x stats + 1-hit shield for 5s
- **Croc Shield** (Croc) — Invincible shield with contact damage for 5s
- **Frost Flurry** (Snowman) — Triple-shot snowflake spread for 6s
- **Chomp Dash** (Frog) — Speed dash with invincibility, heal 1 heart on kill

## 🏆 Weekly Prizes

The top scorer each week wins **$25** — either as **ETH to your wallet** or a **Blackbird gift card to your email**.

- Weeks run Monday 00:00 UTC through Sunday 23:59 UTC
- You must provide an email or Ethereum wallet when submitting your score to be eligible
- If no eligible player has the top score, the prize rolls over to the next week
- Past winners are displayed in the "Winners" tab on the leaderboard

## 🔧 Configuration

### Leaderboard Security (Vercel Proxy + Signed Requests)

The leaderboard uses a secure architecture:

- **Writes** go through `/api/leaderboard` (Vercel serverless proxy)
  - No secrets sent from browser
  - Server signs requests with HMAC-SHA256
  - Includes timestamp + nonce for replay protection
  - Apps Script verifies signature before accepting

- **Reads** go directly to Apps Script (public, fast)
  - No sensitive data (emails/hashes) ever returned
  - No authentication needed

### Environment Variables

**Do NOT commit a real `.env` file** (it's in `.gitignore`)

#### Vercel Environment Variables (Server-side secrets)

Set these in **Vercel Project Settings → Environment Variables**:

| Variable | Value | Notes |
|----------|-------|-------|
| `GOOGLE_SCRIPT_URL` | `https://script.google.com/macros/s/AKfycbzuwt-0Vy9bho-clOKiXv3_5vWlLGV41ojCAhiR22x93cVoQZVUX3NIWOz5ngEg9NSM/exec` | Apps Script URL |
| `BEANWARS_SIGNING_SECRET` | Random 32+ char string | HMAC signing key |

#### Apps Script Properties (set in Apps Script editor)

Go to **Project Settings → Script Properties** and add:

| Property | Value | Notes |
|----------|-------|-------|
| `SIGNING_SECRET` | Same as `BEANWARS_SIGNING_SECRET` | Must match! |
| `EMAIL_HASH_PEPPER` | Different random 32+ char string | For email hashing |

#### Vite Environment Variables (Optional, client-side)

| Variable | Value | Notes |
|----------|-------|-------|
| `VITE_BLACKBIRD_CAFE_URL` | `https://myblackbirdcafe.com/` | Has default |
| `VITE_GOOGLE_SCRIPT_READ_URL` | Apps Script URL | Has default |

**After adding env vars:** Redeploy for changes to take effect.

### Google Sheets Leaderboard Setup

1. Create a new Google Sheet
2. Go to Extensions > Apps Script
3. Paste the code from `google-apps-script/Code.gs`
4. Add Script Properties (see above)
5. Click "Deploy" > "New deployment"
6. Select type: "Web app", Execute as: "Me", Who has access: "Anyone"
7. Copy the Web app URL for Vercel environment variables

### Game Balance

Edit `src/config/constants.js` to adjust:
- Player speed and fire rate
- Enemy health and spawn rates
- Powerup drop chances
- Level difficulty progression

## 📦 Deployment

See [DEPLOY.md](./DEPLOY.md) for complete deployment instructions.

**Quick deploy to Vercel:**

```bash
npm install -g vercel
vercel --prod
```

## 🛠 Technology Stack

- **Game Engine:** Custom vanilla JavaScript
- **Rendering:** HTML5 Canvas
- **Build Tool:** Vite
- **Leaderboard:** Google Sheets + Apps Script
- **Hosting:** Vercel
- **Audio:** Web Audio API

## 🎨 Credits

- **Inspiration:** Nakamigos NFT Collection
- **Client:** BlackBird Café
- **Characters:** Cloaks & Migos from Nakamigos

## 📝 License

MIT License - see LICENSE file for details

## 🤝 Contributing

This is a client project for BlackBird Café. For feature requests or bug reports, please open an issue.

## 🎯 Tip Jar

Ethereum: `cloaksvmigos.eth`

Tips over 0.1Ξ can unlock adding your Cloak or Migo as a playable character!

---

**Enjoy the game!** ☕️🫘
