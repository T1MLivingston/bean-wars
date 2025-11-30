# CLAUDE.md - AI Assistant Guide for Bean Wars

## Project Overview

**Bean Wars** is a browser-based arcade game for BlackBird Cafe, inspired by Nakamigos. This is a web game featuring "the best beans in the universe" with arcade-style gameplay mechanics.

### Key Information
- **Project Type**: Browser-based arcade game
- **Target Platform**: Web browsers
- **Tech Stack**: JavaScript/TypeScript (to be determined)
- **Current Stage**: Initial setup - no code written yet
- **Inspiration**: Nakamigos NFT collection aesthetic and community

### Project Status (Updated 2025-11-30)

**Current State**: 🟡 **Pre-Development**
- Repository initialized with basic structure
- No package.json or dependencies yet
- No source code written
- Technology stack decisions still open
- Ready for initial architecture and implementation

**Immediate Next Steps**:
1. Choose technology stack (vanilla JS, framework, or game engine)
2. Set up build tooling (Vite, Webpack, etc.)
3. Create initial project structure
4. Implement basic game loop and rendering
5. Design core gameplay mechanics

## Repository Structure

### Current State (As of 2025-11-30)

**What Exists Now**:
```
bean-wars/
├── .gitignore          # ✅ Comprehensive Node.js/web project ignore patterns
├── README.md           # ✅ Basic project description
└── CLAUDE.md          # ✅ This file - AI assistant guide
```

**What Will Be Added**:
```
bean-wars/
├── package.json        # ⏳ Package management (not yet created)
├── index.html          # ⏳ Main entry point or build output (not yet created)
├── src/               # ⏳ Source code directory (not yet created)
├── public/            # ⏳ Static assets (not yet created)
├── assets/            # ⏳ Game assets, sprites, sounds (not yet created)
└── tests/             # ⏳ Test files (not yet created)
```

### Expected Directory Structure (As Development Progresses)

```
src/
├── game/              # Core game logic
│   ├── engine/        # Game engine components
│   ├── entities/      # Game entities (players, enemies, items)
│   ├── systems/       # Game systems (physics, collision, etc.)
│   └── scenes/        # Game scenes/levels
├── ui/                # User interface components
├── utils/             # Utility functions
├── assets/            # Asset management
└── config/            # Game configuration

public/
├── images/            # Image assets
├── audio/             # Sound effects and music
└── fonts/             # Custom fonts

tests/
├── unit/              # Unit tests
└── integration/       # Integration tests
```

## Development Workflows

### Setting Up the Project

1. **Initial Setup** (when package.json is added):
   ```bash
   npm install
   # or
   yarn install
   ```

2. **Development Server** (framework dependent):
   ```bash
   npm run dev
   # or
   yarn dev
   ```

3. **Building for Production**:
   ```bash
   npm run build
   # or
   yarn build
   ```

### Git Workflow

- **Main Branch**: Primary development branch (to be determined)
- **Feature Branches**: Use descriptive names like `feature/player-movement` or `feature/enemy-ai`
- **Commit Messages**: Use clear, descriptive commits following conventional commits format
  - `feat:` for new features
  - `fix:` for bug fixes
  - `refactor:` for code refactoring
  - `docs:` for documentation
  - `test:` for tests
  - `chore:` for maintenance tasks

### Code Quality

- Follow consistent code formatting (ESLint/Prettier configuration when added)
- Write self-documenting code with clear variable and function names
- Add comments only when logic is not self-evident
- Keep functions small and focused on single responsibilities

## Key Conventions for AI Assistants

### 1. Code Style & Organization

- **Naming Conventions**:
  - Use camelCase for variables and functions
  - Use PascalCase for classes and components
  - Use UPPER_SNAKE_CASE for constants
  - Use descriptive names that reflect purpose

- **File Organization**:
  - One primary export per file
  - Group related functionality together
  - Keep files focused and under 300 lines when possible

- **Game-Specific Conventions**:
  - Separate game logic from rendering logic
  - Use entity-component systems where appropriate
  - Keep game state immutable where possible for easier debugging

### 2. Game Development Best Practices

- **Performance**:
  - Minimize DOM manipulation
  - Use requestAnimationFrame for game loops
  - Optimize sprite rendering and animations
  - Profile before optimizing

- **Asset Management**:
  - Preload assets before gameplay starts
  - Use sprite sheets for animations
  - Compress images appropriately
  - Lazy load non-critical assets

- **Game State**:
  - Maintain clear separation between game state and UI state
  - Make state transitions predictable
  - Implement proper game loop architecture

### 3. Testing Strategy

- **Unit Tests**: Test pure functions and utilities
- **Integration Tests**: Test game systems working together
- **Browser Testing**: Test across different browsers
- **Performance Testing**: Monitor FPS and memory usage

### 4. Documentation Requirements

- **Code Comments**:
  - Document complex game mechanics
  - Explain physics calculations or algorithms
  - Note any workarounds or browser-specific code

- **README Updates**:
  - Keep setup instructions current
  - Document new features
  - Include gameplay instructions

- **API Documentation**:
  - Document public APIs and interfaces
  - Provide examples for game systems
  - Explain configuration options

### 5. When Making Changes

**ALWAYS**:
- Read existing code before making changes
- Maintain consistency with existing patterns
- Test changes in the browser
- Update related documentation
- Consider performance implications
- Check cross-browser compatibility

**NEVER**:
- Make changes without understanding context
- Add unnecessary dependencies
- Over-engineer simple solutions
- Break existing functionality
- Commit code with console.log statements (unless debugging utilities)
- Push directly to main/production branches

### 6. Architecture Patterns

As the codebase develops, follow these patterns:

- **Component-Based**: Break UI into reusable components
- **Event-Driven**: Use events for game state changes
- **Data-Driven**: Configure game elements through data files
- **Modular**: Keep systems loosely coupled

### 7. Browser Game Specifics

- **Input Handling**:
  - Support keyboard, mouse, and touch inputs
  - Handle input buffering for responsive controls
  - Prevent default browser behaviors when needed

- **Rendering**:
  - Use Canvas or WebGL for game rendering
  - Implement proper layer management
  - Handle different screen sizes/resolutions

- **Audio**:
  - Implement sound pooling for sound effects
  - Handle browser autoplay policies
  - Provide audio controls for users

- **Optimization**:
  - Implement object pooling for frequently created/destroyed objects
  - Use requestAnimationFrame for smooth animations
  - Minimize garbage collection pressure
  - Profile and optimize critical paths

### 8. Nakamigos-Inspired Elements

**Core Nakamigos Aesthetic**:
The Nakamigos NFT collection is known for its:
- 24x24 pixel art style with clean, distinctive characters
- Vibrant color palettes
- Character categories (Migos, Cloaks, etc.)
- Strong community and meme culture
- Nostalgic 90s/early 2000s digital aesthetic

**How to Incorporate**:
- Pixel art or retro aesthetic matching the Nakamigos style
- Collectible elements or characters that players can identify with
- Easter eggs and references to the Nakamigos community
- Engaging visual style that feels familiar to Nakamigos holders
- Arcade-style gameplay mechanics that are approachable and fun
- Leaderboards or scoring that encourages competition
- Potential integration with Nakamigos NFT metadata (if desired)

## Technology Stack Guidelines

### When Choosing Technologies

Prioritize:
1. **Performance**: Fast load times and smooth 60 FPS gameplay
2. **Browser Support**: Works across modern browsers
3. **Developer Experience**: Good tooling and debugging
4. **Bundle Size**: Minimize JavaScript payload
5. **Community Support**: Well-maintained libraries

### Recommended Tools (To Be Determined)

Consider these options as the project develops:

**Game Engine Options**:
- **Phaser 3**: Full-featured 2D game framework, excellent for arcade games
- **PixiJS**: Fast 2D WebGL renderer, good for custom engines
- **Kaboom.js**: Simple, fun JavaScript game library with pixel art support
- **Custom Canvas/WebGL**: Maximum control, good for simple arcade mechanics

**Build Tool Options**:
- **Vite**: Fast, modern, excellent DX (⭐ recommended for speed)
- **Webpack**: Mature, highly configurable
- **Parcel**: Zero-config, simple setup
- **Plain HTML/JS**: Single-file approach for simple prototypes

**Other Tools**:
- **Language**: TypeScript for type safety (or vanilla JavaScript for simplicity)
- **Testing**: Jest, Vitest, or Playwright
- **Styling**: CSS Modules, Styled Components, or Tailwind
- **Asset Tools**: Aseprite or Piskel for pixel art, Audacity for sound

## AI Assistant Checklist

Before implementing features:
- [ ] Understand the current codebase structure
- [ ] Read related existing code
- [ ] Plan the implementation approach
- [ ] Consider performance implications
- [ ] Think about edge cases
- [ ] Plan for testing

After implementing features:
- [ ] Test in browser
- [ ] Check console for errors
- [ ] Verify no performance regressions
- [ ] Update relevant documentation
- [ ] Clean up debug code
- [ ] Commit with clear message

## Common Tasks

### Adding a New Game Entity
1. Create entity class in `src/game/entities/`
2. Implement required interfaces
3. Add to entity registry
4. Create tests for entity behavior
5. Document entity properties and methods

### Adding a New Game System
1. Create system in `src/game/systems/`
2. Define system interface
3. Integrate with game loop
4. Test system independently
5. Document system purpose and API

### Adding Assets
1. Optimize assets before adding
2. Place in appropriate `public/` subdirectory
3. Update asset manifest/loader
4. Implement fallbacks for loading failures
5. Document asset specifications

## Performance Budgets

Maintain these performance targets:
- **Initial Load**: < 3 seconds on 3G
- **Time to Interactive**: < 5 seconds
- **Frame Rate**: 60 FPS during gameplay
- **Memory**: < 100MB heap size
- **Bundle Size**: < 500KB gzipped

## Security Considerations

- Sanitize any user inputs
- Validate data from external sources
- Use CSP headers appropriately
- Don't expose sensitive configuration
- Keep dependencies updated

## Accessibility

- Provide keyboard controls
- Include visual feedback for actions
- Consider colorblind-friendly palettes
- Provide audio alternatives
- Support screen readers where applicable

## Questions to Ask

When unclear about requirements:
1. What's the expected user experience?
2. Are there performance constraints?
3. What browsers need to be supported?
4. Are there specific art style requirements (strict Nakamigos pixel art, or inspired)?
5. What's the priority: features vs. polish?
6. Should the game integrate with Nakamigos NFT data or be standalone?
7. What's the target difficulty level?
8. Single-player only or multiplayer features?
9. Mobile support requirements?
10. Should scores/progress be persistent (local storage, backend)?

## Resources

### Game Development
- [Game Programming Patterns](https://gameprogrammingpatterns.com/)
- [HTML5 Game Development](https://developer.mozilla.org/en-US/docs/Games)
- [Web Performance Best Practices](https://web.dev/performance/)
- [Phaser 3 Documentation](https://photonstorm.github.io/phaser3-docs/)
- [PixiJS Guides](https://pixijs.com/guides)

### Pixel Art & Assets
- [Lospec Palette List](https://lospec.com/palette-list) - Color palettes for pixel art
- [OpenGameArt](https://opengameart.org/) - Free game assets
- [Aseprite](https://www.aseprite.org/) - Pixel art editor
- [Piskel](https://www.piskelapp.com/) - Free online pixel editor

### Nakamigos Reference
- [Nakamigos Official](https://www.nakamigos.io/)
- Study the 24x24 pixel art style for authentic aesthetic
- Consider the character categories and color palettes used

## Version History

- **v1.1** (2025-11-30): Enhanced with current status, Nakamigos details, and expanded guidance
- **v1.0** (2025-11-29): Initial CLAUDE.md creation for new repository

---

**Note to AI Assistants**: This is a living document. Update this file as the project structure and conventions evolve. Always refer to this guide when working on the Bean Wars codebase.
