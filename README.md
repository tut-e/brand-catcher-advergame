# White-Label HTML5 Arcade Engine (Advergame)

A customizable, mobile-first HTML5 Canvas arcade game engine built with **TypeScript** and **React**. Designed for marketing campaigns, e-commerce promotions, lead generation, and instant brand reskinning.

**[Live Demo](https://vercel.app)** _(replace with your Vercel/Netlify link after deploy)_

---

## Business Value & Use Cases

- **Instant Brand Reskinning (Brand Studio):** Change brand name, SVG/PNG logo watermark, color palette, browser tab favicon, and promo codes in real time without touching the code.
- **Gamified Lead Generation:** Tiered discount system motivates players to beat their score for higher rewards, capturing Email or Telegram contacts before unlocking the promo code.
- **Zero-Asset Audio & Crisp Retina Graphics:** Procedural Web Audio API sound synthesizer (0 KB external audio files) and automatic `devicePixelRatio` scaling for sharp rendering on any smartphone.
- **Mobile-First Controls:** Framerate-independent smooth lerp movement supporting touch/swipe, mouse, and desktop keyboard (`A/D`, Arrow keys) with mobile overscroll protection.

---

## Architecture

The codebase strictly separates the **Canvas Game Engine** from the **React UI Layer**:

```text
src/
├── config/
│   ├── logos.ts            # Inline SVG Data URLs for instant crisp rendering
│   ├── presets.ts          # Ready-to-use niche themes (Coffee, SaaS, Sneakers)
│   └── theme.ts            # BrandTheme TypeScript schema & promo tiers
├── engine/
│   ├── core/
│   │   └── SoundManager.ts # Procedural Web Audio API synthesizer
│   ├── systems/
│   │   └── EffectsManager.ts # Particle bursts & floating score popups
│   └── GameEngine.ts       # Isolated 60+ FPS loop, physics, lerp & collisions
└── ui/
    ├── components/
    │   ├── BrandStudio.tsx # Live theme customizer, JSON export & demo leads
    │   └── PromoModal.tsx  # Dynamic reward tiers, lead capture & 1-click copy
    └── App.tsx             # Responsive Mobile-First shell & HUD overlay
```

---

## Quick Start

```bash
# Install dependencies
npm install

# Run local development server
npm run dev

# Build production bundle
npm run build
```

---

## Customization & Integration

1. Open **Brand Studio** inside the running app (`Примерить свой бренд` / `🎨 Бренд`).
2. Select a niche preset or upload a custom vector/raster logo and adjust brand colors.
3. Click **Download theme config (.json)** to export the `BrandTheme` schema for production deployment or CRM webhook integration.
