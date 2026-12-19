# Syed Shariq — Backend Developer Portfolio

Personal portfolio built around the **Depth** concept: a light paper Surface descending through darker strata (`surface` → `proof` → `system` → `core`). Every project showcases product screenshots alongside interactive architecture views, backed by honest content guards.

## Stack

- React 19 + Vite 8 (JSX)
- Tailwind CSS v4 (`@tailwindcss/vite`)
- GSAP 3 + ScrollTrigger (`@gsap/react`)
- Lenis smooth wheel scrolling (native touch preserved, disabled under `prefers-reduced-motion`)
- Self-hosted Fontsource fonts (`Bricolage Grotesque Variable`, `Instrument Serif` latin 400 italic, `Geist Variable`, `Geist Mono Variable`)
- Hosted on Vercel (with security headers in `vercel.json`)

## Running locally

```bash
npm install
npm run dev
```

Copy `.env.example` to `.env` if you want to override `VITE_SITE_URL` (used in `canonical`, Open Graph, Twitter, and JSON-LD URLs).

In development mode (`npm run dev`), append `#styleguide` to the URL (`/#styleguide`) to inspect all four layer palettes, typography specimens, interactive states, and live WCAG 2.1 contrast ratios. The style guide is gated behind `import.meta.env.DEV` and excluded from production builds.

## Scripts

| Command                    | What it does                                                                              |
| -------------------------- | ----------------------------------------------------------------------------------------- |
| `npm run dev`              | Start the Vite development server                                                         |
| `npm run build`            | Build the production bundle into `dist/`                                                  |
| `npm run preview`          | Preview the built production app locally                                                  |
| `npm run lint`             | Run ESLint across the repo                                                                |
| `npm run format`           | Format files with Prettier                                                                |
| `npm run validate:content` | Enforce content honesty rules against `src/data/portfolio.js`                             |
| `npm run check:assets`     | Check `public/resume.pdf`, `public/og.png` (`1200×630`, `<300 kB`), `favicon.svg`, assets |
| `npm run check:links`      | Request external URLs in `portfolio.js` and `index.html` (HEAD→GET, 10s timeout)          |
| `npm run verify`           | Run `lint`, `build`, `validate:content`, `check:assets`, `check:links` and print summary  |

## Folder structure

```text
.
├── index.html                 # SEO meta, OG/Twitter, JSON-LD Person, <noscript>
├── vercel.json                # Security headers (no CSP)
├── .env.example               # Documents VITE_SITE_URL
├── public/
│   ├── favicon.svg            # SS monogram (Daybreak ink & paper)
│   ├── robots.txt
│   ├── resume.pdf
│   └── og.png
├── scripts/
│   ├── validate-content.mjs   # Content & honesty guards
│   ├── check-assets.mjs       # Public asset & assets.js integrity check
│   ├── check-links.mjs        # External link checker
│   ├── prepare-assets.sh      # Crop & convert raw assets to WebP
│   └── verify.mjs             # Runs full verification pipeline
└── src/
    ├── main.jsx               # Root ErrorBoundary, fonts, CSS
    ├── App.jsx                # Layout, shortcuts, overlays, DEV-only StyleGuide
    ├── index.css              # Layer-scoped CSS custom properties & type scale
    ├── assets/real/           # Optimized WebP portrait and project screenshots
    ├── data/
    │   ├── portfolio.js       # Single source of truth for profile, projects, skills, writeups
    │   └── assets.js          # Image imports, alt/captions, real dimensions
    ├── lib/
    │   ├── content.js         # Mode-aware copy, ordering, and writeup visibility guard
    │   ├── skills.js          # Tech-to-project index
    │   ├── tech.js            # Stack canonicalizer (strips versions, aliases Tailwind)
    │   ├── clipboard.js       # Clipboard API with textarea fallback
    │   ├── scroll.js          # Lenis/native scroll helper
    │   ├── ease.js            # Shared GSAP easing
    │   └── contrast.js        # WCAG 2.1 contrast helper (used by dev StyleGuide)
    ├── context/ModeContext.js
    ├── hooks/
    │   ├── useCurrentLayer.js
    │   └── useFocusTrap.js
    └── components/
        ├── Hero.jsx, HeroCard.jsx, AudienceSelector.jsx, StatStrip.jsx
        ├── ProjectSection.jsx, PeelToggle.jsx, PeelStage.jsx, Gallery.jsx, Lightbox.jsx
        ├── MoreWork.jsx, TiltCard.jsx, HowIThink.jsx, WriteupCard.jsx, SkillsMap.jsx
        ├── ContactSection.jsx, TopBar.jsx, DepthGauge.jsx
        ├── CommandPalette.jsx, ShortcutsHelp.jsx, HiddenTerminal.jsx
        ├── CursorRing.jsx, ScrambleLabel.jsx, Button.jsx, ErrorBoundary.jsx
        └── system-views/      # Lazy interactive architecture simulations
```

## Design decisions

- **Layer-scoped tokens:** Every band sets `data-layer="surface|proof|system|core"`. Components consume semantic tokens (`bg-layer`, `text-fg`, `text-muted`, `bg-accent`, `border-line`) rather than hardcoded hex colors.
- **Peel architecture toggle:** Featured projects (`SkillGate`, `CostTrack`) let readers switch between the product screenshot gallery and the interactive system view using a shared `PeelStage` wrapped in `ErrorBoundary` with retry support.
- **Labeled simulations:** Interactive diagrams inside `system-views/` are clearly labeled as simulations and run purely in the browser without hitting external backends.
- **Graceful degradation:** Cursor ring, magnetic primary buttons, and label scramble only activate on `(pointer: fine)` with reduced motion off. Touch devices and reduced-motion preferences keep interactions static and accessible.

## Honesty guards

`npm run validate:content` guards `src/data/portfolio.js` against accidental fabrication:

- Hackathon `won` values must be `true`, `false`, or `null`; words like `"winner"`, `"won"`, `"first place"`, or `"award"` fail while `won !== true`.
- ResQNet cannot contain unverified terms (`gemini`, `llm`, `postgres`, `ai triage`).
- Non-null write-up bodies must contain all three fields (`broke`, `found`, `fix`). The **How I think** section stays hidden until at least two write-ups have completed bodies.
- Code-only projects cannot declare a non-null `live` URL without a matching `https://` URL, and `knownLimits` must be an array.
- Null links emit warnings instead of silent dead links.
