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

### Google Sheets Leaderboard Setup

1. Create a new Google Sheet
2. Go to Extensions > Apps Script
3. Paste the code from `google-apps-script/Code.gs`
4. Click "Deploy" > "New deployment"
5. Select type: "Web app", Execute as: "Me", Who has access: "Anyone"
6. Copy the Web app URL
7. Add to `.env`:
   ```
   VITE_GOOGLE_SCRIPT_URL=https://script.google.com/macros/s/YOUR_SCRIPT_ID/exec
   ```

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
