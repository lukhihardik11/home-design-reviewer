# Home Design Reviewer

**124 Crain Rd Redesign Review Dashboard** — A personal interior-design review tool for comparing 144 AI-generated room redesigns, tracking 486 real products, and planning a smart-home ecosystem.

---

## Summary

This is a single-page React web application that consolidates the entire home-redesign planning process for a residential property at 124 Crain Road, Paramus, NJ. It displays AI-generated room renders overlaid with interactive product markers, enables side-by-side model comparison, tracks budgets, manages a wishlist with real shopping links, and plans Apple HomeKit integration — all in one interface.

## Purpose and Target Users

Built for the homeowner (Hardik Lukhi) and optionally shared with an interior designer or contractor. It replaces scattered spreadsheets, image folders, and shopping carts with a unified review dashboard.

## Current Status

**Stable** — Latest checkpoint `f6de05d4` (2026-06-17). Zero TypeScript errors, zero console errors. All 14 pages functional. All 153 image assets recovered and stored via Git LFS.

## Main Features

| Feature | Description |
|---|---|
| Dashboard | Room-level statistics, quick actions, review progress |
| Gallery | Filterable grid of 144 images with status dots |
| Image Review | Full-screen dark-theater mode with numbered gold product markers |
| Model Comparison | GPT vs Banana Pro — side-by-side, slider, scorecard, verdict tabs |
| Products | 486 real products with store names and purchase links |
| Wishlist | Persistent list with CSV/JSON export for contractors |
| Smart Home | 47 Apple HomeKit items with compatibility badges |
| Budget Calculator | Per-room cost tracking with running totals |
| Measurements | Room dimension tracker for furniture planning |
| Regen Queue | Track images flagged for AI regeneration |
| Decision Board | Visual Kanban for design decisions |
| Data Health | Audit dashboard for marker/product data quality |
| Command Palette | Cmd+K keyboard shortcut for quick navigation |

## Repository Structure

```
home-design-reviewer/
├── README.md                       # This file
├── AI_CONTEXT.md                   # AI agent handoff document
├── PROJECT_STATE.md                # Current project state and priorities
├── DECISIONS.md                    # Design and architecture decisions
├── MANUS_CHAT_SUMMARY.md          # Chronological conversation summary
├── MIGRATION_REPORT.md            # Migration validation results
├── MANUS_ASSET_MANIFEST.csv       # Complete asset inventory (153 items)
├── FINAL_MIGRATION_AUDIT.md       # Comprehensive audit report
├── .env.example                    # Required environment variables (no secrets)
├── .gitignore
├── .gitattributes                  # Git LFS configuration
├── package.json
├── pnpm-lock.yaml
├── tsconfig.json / tsconfig.node.json
├── vite.config.ts
├── components.json                 # shadcn/ui config
├── patches/                        # Dependency patches
├── client/
│   ├── index.html                  # Entry HTML (Google Fonts CDN)
│   ├── public/                     # Static files (favicon, robots.txt)
│   └── src/
│       ├── App.tsx                 # Router and context providers
│       ├── main.tsx                # React entry point
│       ├── index.css               # Global styles and Tailwind theme
│       ├── pages/                  # 14 page components
│       ├── components/             # Layout, CommandPalette, UI library
│       ├── contexts/               # React contexts (Review, Wishlist, etc.)
│       ├── hooks/                  # Custom React hooks
│       └── lib/                    # Data, markers, products, types
├── assets/
│   └── images/                     # 153 images tracked via Git LFS
├── database/
│   ├── README.md                   # Data documentation
│   └── exports/                    # JSON data exports (products, smart-home, etc.)
├── server/                         # Placeholder (compatibility stub)
├── shared/                         # Shared constants
├── docs/
│   ├── ideas.md                    # Original design brainstorm
│   └── image-manifest.md          # All 152 image filenames
├── references/
│   └── SOURCES.md                  # External links and resources
├── scripts/
│   └── download-images.sh          # Script to download images from CDN
└── archive/
    ├── ARCHIVE_METADATA.md         # Snapshot documentation
    ├── CHECKSUMS.sha256            # File integrity verification
    └── manus-original/             # Untouched original project files
```

## Setup Instructions

### Prerequisites

- Node.js 22+ (tested with 22.13.0)
- pnpm (included as devDependency, or install globally: `npm i -g pnpm`)
- Git LFS (for image assets)

### Local Development

```bash
# Install Git LFS (if not already installed)
git lfs install

# Clone the repository (LFS objects auto-download)
git clone https://github.com/lukhihardik11/home-design-reviewer.git
cd home-design-reviewer

# Pull LFS objects (if not auto-downloaded)
git lfs pull

# Install dependencies
pnpm install

# Copy environment template
cp .env.example .env
# Fill in required values (see .env.example for descriptions)

# Start development server
pnpm dev
```

The app will be available at `http://localhost:3000`.

### Build for Production

```bash
pnpm build
```

Output is in `dist/`. Serve with any static file server.

### Test

```bash
# TypeScript type checking
npx tsc --noEmit

# Production build validation
pnpm build
```

### Run

```bash
# Development (with hot reload)
pnpm dev

# Production preview
pnpm build && npx vite preview
```

---

## Deployment

### Self-Hosting (Recommended for Independence)

To deploy without any Manus dependency:

1. **Rewrite image paths** in `client/src/lib/data.ts`: replace `/manus-storage/` with `/images/` (or your CDN prefix)
2. **Remove Manus plugins** from `vite.config.ts`:
   - Remove `vitePluginStorageProxy()` 
   - Remove `vite-plugin-manus-runtime` import and usage
3. **Serve images** from `assets/images/` via your CDN or static file server
4. **Deploy** the `dist/` output to any static hosting (Vercel, Netlify, Cloudflare Pages)

### Vercel Deployment

```bash
# Install Vercel CLI
npm i -g vercel

# Deploy
vercel --prod
```

Configure the build command as `pnpm build` and output directory as `dist/public`.

---

## Database Restoration

This project has **no external database**. All data is embedded in TypeScript source files:

| Source File | Records | Description |
|---|---|---|
| `client/src/lib/products.ts` | 72 groups / 486 items | Complete product catalog |
| `client/src/lib/smart-home.ts` | 47 items | Smart home devices |
| `client/src/lib/data.ts` | 8 rooms, 144 images | Room and image definitions |
| `client/src/lib/markers.ts` | ~1200 markers | Interactive image markers |

JSON exports are preserved in `database/exports/` for portability.

User state (reviews, wishlist, notes) is stored in browser **localStorage** and is per-device.

---

## Asset Organization

All 153 image assets are stored in `assets/images/` and tracked via Git LFS:

| Category | Count | Format | Dimensions | Size Range |
|---|---|---|---|---|
| AI-generated room designs | 144 | PNG | 2528×1696 | 2.4–7.2 MB |
| Original room photos | 8 | JPEG | Various | 0.5–2.0 MB |
| Brand logo | 1 | PNG | 512×512 | 8 KB |

**Total:** 612 MB (stored as LFS objects, not in Git history)

---

## Git LFS Usage

Large binary assets are stored using Git Large File Storage:

```bash
# Ensure LFS is installed
git lfs install

# Pull LFS objects after clone
git lfs pull

# Verify LFS status
git lfs ls-files | wc -l   # Should show 153

# Check which patterns are tracked
git lfs track
```

**Tracked patterns** (defined in `.gitattributes`):
- `assets/images/*.png`
- `assets/images/*.jpg`
- `assets/images/*.jpeg`

---

## Required External Services

| Service | Purpose | Required? | Alternative |
|---|---|---|---|
| Manus Forge API | Image storage proxy (dev mode) | Only for Manus hosting | Self-host images |
| Google Fonts CDN | Playfair Display + Inter fonts | Yes | Download and self-host |
| Lucide Icons | Icon library | Bundled (no CDN call) | — |

For fully offline operation, download Google Fonts and serve locally.

---

## Known Limitations

1. **Manus CDN paths in source code** — `data.ts` references `/manus-storage/` paths. These work via the Vite proxy in development. For self-hosting, paths must be rewritten to point to `assets/images/`.
2. **No server-side persistence** — All user state lives in browser localStorage. Clearing browser data loses all progress.
3. **Large bundle size** — ~1.2MB JS (304KB gzipped) due to embedded product catalog. Consider code-splitting.
4. **No authentication** — Anyone with the URL can access the app.
5. **Marker positions approximate** — Only the living room (`lr_mi_el_bp`) has been manually verified. Other rooms use template defaults.
6. **Manus-specific code** — `vite-plugin-manus-runtime`, storage proxy, and ManusDialog require removal for non-Manus deployment.

---

## Remaining Missing Items

1. **Replace Item workflow** — UI for selecting alternative products when clicking a marker (not yet implemented)
2. **Print/export view** — No PDF export of selected designs
3. **Mobile optimization** — ImageReview with markers not fully optimized for small screens
4. **Measurement tool** — Measurements page is a placeholder

---

## Next Steps

1. Rewrite `/manus-storage/` paths for self-hosting independence
2. Implement the Replace Item workflow on ImageReview page
3. Verify marker positions for all rooms (not just living room)
4. Add responsive design fixes for mobile viewports
5. Consider migrating to a backend for multi-device sync
6. Remove Manus-specific code for portable deployment

---

## Tech Stack

| Layer | Technology |
|---|---|
| Framework | React 19 |
| Build Tool | Vite 7 |
| Styling | Tailwind CSS 4 + shadcn/ui |
| Routing | Wouter |
| Animation | Framer Motion |
| Charts | Recharts |
| State | React Context + localStorage |
| Language | TypeScript (strict) |
| Package Manager | pnpm |

---

## Design Philosophy

**Theme:** Architectural Digest Editorial  
**Movement:** Modern editorial with warm residential undertones  
**Typography:** Playfair Display (headings) + Inter (body)  
**Color:** Warm ivory backgrounds, deep charcoal text, champagne gold accents  
**Layout:** Asymmetric sidebar navigation with content-first hierarchy  

### Core Principles
1. Content is king — images and data take visual priority
2. Warm sophistication — feels like a curated design magazine
3. Functional density — show maximum useful information without clutter
4. Progressive disclosure — details appear on interaction

### Preferences for Future Changes
- Maintain the editorial serif + sans-serif typography pairing
- Keep the warm ivory/champagne color palette
- Avoid dark mode (the warm aesthetic is intentional)
- Sidebar navigation must remain persistent
- Image markers should use subtle, non-intrusive styling
- All product data must remain embedded (no external API calls)
- Hardik is the sole merge authority — all changes via PR
- Never force-push or rewrite history on shared branches

---

## Contributing

1. Create a feature branch from `manus/project-migration`
2. Make changes and ensure `pnpm build` passes with zero TypeScript errors
3. Open a PR — only Hardik can approve and merge
4. Never force-push or rewrite history on shared branches
