# Syed Shariq — Portfolio

Personal portfolio built around the **Depth** concept: a light paper Surface that descends through darker layers down to the Core.

## Stack

- Vite + React (JSX)
- Tailwind CSS v4 (`@tailwindcss/vite`)
- GSAP + ScrollTrigger (`@gsap/react`)
- Lenis (smooth wheel scrolling, native touch preserved, disabled under `prefers-reduced-motion`)
- Self-hosted Fontsource fonts (`Bricolage Grotesque Variable`, `Instrument Serif`, `Geist Variable`, `Geist Mono Variable`)
- Deployed on Vercel

## Running locally

```bash
npm install
npm run dev
```

Build and preview:

```bash
npm run build
npm run preview
```

Lint and format:

```bash
npm run lint
npm run format
```

Append `#styleguide` to the URL (`/#styleguide`) to inspect all four layer palettes, typography specimens, interactive states, and the live WCAG 2.1 contrast table computed from resolved CSS custom properties.

## Layer-scoped token map

Every section carries `data-layer="surface|proof|system|core"`. Components consume the semantic tokens (`bg-layer`, `text-fg`, `text-muted`, `bg-accent`/`text-accent`, `text-on-accent`, `border-line`) without hardcoding colors.

| Layer     | `--layer-bg` | `--layer-fg` | `--layer-muted` | `--layer-accent` | `--layer-on-accent` | `--layer-line` |
| --------- | ------------ | ------------ | --------------- | ---------------- | ------------------- | -------------- |
| `surface` | `#ECE6D9`    | `#0E0F0D`    | `#5C584F`       | `#2F4BFF`        | `#FFFFFF`           | `#D3CCBC`      |
| `proof`   | `#1E1F1C`    | `#ECE6D9`    | `#A3A097`       | `#8EA0FF`        | `#0E0F0D`           | `#33342F`      |
| `system`  | `#0E0F0D`    | `#ECE6D9`    | `#A3A097`       | `#8EA0FF`        | `#0E0F0D`           | `#2A2B27`      |
| `core`    | `#050605`    | `#ECE6D9`    | `#A3A097`       | `#8EA0FF`        | `#0E0F0D`           | `#24251F`      |

## Folder structure

```text
.
├── index.html
├── vite.config.js
├── eslint.config.js
├── .prettierrc
├── .env.example
├── .gitignore
├── package.json
└── src/
    ├── main.jsx
    ├── index.css
    ├── App.jsx
    ├── lib/
    │   └── contrast.js
    └── components/
        ├── Button.jsx
        ├── Container.jsx
        ├── Layer.jsx
        ├── SkipLink.jsx
        ├── SmoothScroll.jsx
        └── StyleGuide.jsx
```

## Build phases

1. **Foundation** (current) — Scaffold, layer-scoped tokens, fonts, base components, Lenis + ScrollTrigger wiring, shell page, `#styleguide` & WCAG audit, tooling, Vercel deploy.
2. Hero / Surface
3. Navigation & depth indicator
4. Layer 01 · Proof
5. Layer 02 · System View
6. Core · Contact
7. Motion & ScrollTrigger choreography
8. Copy, screenshots, and media polish
9. SEO, metadata, OG tags, and final QA
