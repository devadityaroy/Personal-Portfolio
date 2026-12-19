# Devaditya Roy — Creative Developer

> A tactile, interactive 3D portfolio for a software engineer who cares about the details.

An awardstyle personal portfolio where retro objects meet motion, code, and a strong editorial identity. Built as a single page experience with a live Three.js scene, interactive project gallery, synthesized interface sounds, keyboard controls, and lightweight fallbacks.

**Live site:** · **Portfolio owner:** [Devaditya Roy](https://personal-portfolio-five-lyart-10.vercel.app/)

## Highlights

- Immersive full window Three.js art direction
- Interactive CRT monitor with facial expressions and project artwork
- Rotatable and animated 3D objects across About, Experience, Education, and Contact
- Curated project gallery with previous, next, swipe, and keyboard navigation
- Playground for `Forma`, `Relay`, and `Luma`
- Mechanical keyboard controls and locally synthesized sound effects
- Accessible semantic HTML, dialog views, focus states, and reduced-motion support
- Static WebP fallbacks when WebGL is unavailable


## Run Locally

### Requirements

- Node.js 20.19+ or 22.12+
- npm

### Setup

```bash
git clone https://github.com/devadityaroy/Portfolio.git
cd Portfolio/folio
npm install
npm run dev
```

Open the local address printed by Vite, usually `http://localhost:5173`.

### Production build

```bash
npm run build
npm run preview
```

The optimized static site is generated in `dist/`.

## Controls

- Drag or use the arrow keys to rotate the hero computer
- Press `Enter` or tap the monitor to change its expression
- Use `A`, `D`, `S`, and `R` to interact with the modeled keyboard
- Press `P` or pet the upper monitor to trigger the pet state
- Use `Prev`, `Next`, swipe gestures, or focused arrow keys in the project gallery
- Toggle **Sound** to enable locally synthesized interface audio

The site respects `prefers-reduced-motion` and continues to provide a static, usable layout when WebGL is unavailable.

## Project Structure

```text
folio/
├── public/
│   ├── art/          # Project covers and fallback illustrations
│   └── *.txt         # Font and library licenses
├── src/
│   ├── main.js       # Page behavior and interaction wiring
│   ├── content.js    # Profile, projects, experience, education
│   ├── scene.js      # Three.js scene, camera, gestures, animation
│   ├── model.js      # Monitor, keyboard, and expression geometry
│   ├── objects.js    # Interactive chapter objects
│   ├── demos.js      # Playground instruments
│   └── style.css     # Responsive layout and art direction
├── index.html        # Semantic page structure
└── package.json      # Scripts and dependencies
```

---

Designed and built by **Devaditya Roy** 
