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
│   ├── game/               # Core game logic
│   │   ├── GameEngine.js   # Main game loop
│   │   ├── Player.js       # Player ship
│   │   ├── Enemy.js        # Enemies & bosses
│   │   ├── Bullet.js       # Projectiles
│   │   ├── Powerup.js      # Collectibles
│   │   └── Particle.js     # Visual effects
│   ├── utils/              # Utility modules
│   │   ├── audio.js        # Sound effects
│   │   ├── input.js        # Keyboard & joystick
│   │   └── leaderboard.js  # Score management
│   ├── config/             # Configuration
│   │   ├── constants.js    # Game constants
│   │   └── googleSheets.js # Leaderboard config
│   └── main.js             # App entry point
├── index.html              # Main HTML file
├── package.json            # Dependencies
├── vite.config.js          # Build configuration
└── vercel.json             # Deployment config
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

1. **Survive waves** of enemy ships
2. **Collect power-ups:**
   - 🫘 Beans = +20 points
   - ❤️ Hearts = +1 life
   - ✨ Charge = instant special
3. **Defeat bosses** at the end of each level
4. **Complete all 5 levels** for victory!

### Special Abilities

Each character has a unique special ability:
- **Rapid Fire** - Triple shot burst
- **Shield Boost** - Temporary invincibility
- **Power Shot** - Heavy damage bullets
- **Speed Burst** - Enhanced movement
- **Spread Shot** - Wide attack pattern
- **Laser Beam** - Continuous damage
- **Homing Shots** - Bullets track enemies
- **Bean Magnet** - Auto-collect powerups
- **Double Damage** - 2x bullet power
- **Rapid Charge** - Special fills faster
- **Barrier** - Blocks enemy shots
- **Multi-Strike** - Chain damage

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
