# Home Design Reviewer

**124 Crain Rd Redesign Review Dashboard** — A personal interior-design review tool for comparing 144 AI-generated room redesigns, tracking 486 real products, and planning a smart-home ecosystem.

---

## Summary

This is a single-page React web application that consolidates the entire home-redesign planning process for a residential property at 124 Crain Road, Paramus, NJ. It displays AI-generated room renders overlaid with interactive product markers, enables side-by-side model comparison, tracks budgets, manages a wishlist with real shopping links, and plans Apple HomeKit integration — all in one interface.

## Purpose and Target Users

Built for the homeowner (Hardik Lukhi) and optionally shared with an interior designer or contractor. It replaces scattered spreadsheets, image folders, and shopping carts with a unified review dashboard.

## Current Status

**Stable** — Latest checkpoint `f6de05d4` (2026-06-17). Zero TypeScript errors, zero console errors. Deployed on Manus WebDev platform (Autoscale hosting). All 14 pages functional.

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
├── .env.example                    # Required environment variables (no secrets)
├── .gitignore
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
├── server/                         # Placeholder (compatibility stub)
├── shared/                         # Shared constants
├── docs/
│   ├── ideas.md                    # Original design brainstorm
│   └── image-manifest.md          # All 152 image filenames for re-hosting
├── references/
│   └── SOURCES.md                  # External links and resources
├── scripts/
│   └── download-images.sh          # Script to download images from CDN
├── .github/
│   └── workflows/
│       └── ci.yml                  # Build validation workflow
└── archive/
    ├── ARCHIVE_METADATA.md         # Snapshot documentation
    ├── CHECKSUMS.sha256            # File integrity verification
    └── manus-original/             # Untouched original project files
```

## Setup Instructions

### Prerequisites

- Node.js 22+ (tested with 22.13.0)
- pnpm (included as devDependency, or install globally: `npm i -g pnpm`)

### Local Development

```bash
# Clone the repository
git clone https://github.com/lukhihardik11/home-design-reviewer.git
cd home-design-reviewer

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

### Image Hosting

The 152 images (144 AI renders + 8 originals) are referenced via `/manus-storage/` paths. In the Manus platform, these are served by a built-in CDN proxy. For self-hosting:

1. Run `scripts/download-images.sh` while the Manus dev server is still accessible
2. Upload images to your preferred CDN (S3, Cloudflare R2, etc.)
3. Update the `IMAGE_MAP` in `client/src/lib/data.ts` with new URL prefixes
4. Remove the `vitePluginStorageProxy()` from `vite.config.ts`

## Known Limitations

- **Images are external** — All 152 images are hosted on Manus CDN, not in this repository. They must be migrated to a permanent host.
- **No backend** — All state (review statuses, wishlist, notes) is browser localStorage only. Clearing browser data loses all progress.
- **Marker positions approximate** — Only the living room (`lr_mi_el_bp`) has been manually verified. Other rooms use template defaults with random variation.
- **Replace workflow incomplete** — The VariantsContext is mounted but the UI for browsing alternative products is not built.
- **Manus-specific code** — The storage proxy, ManusDialog, and analytics require removal or replacement for non-Manus deployment.

## Next Steps

1. **Download all 152 images** from Manus CDN before platform access expires
2. **Verify marker positions** for all rooms (not just living room)
3. **Build the Replace workflow** — click a marker to browse alternatives
4. **Add persistent storage** — upgrade to a backend or use a service like Supabase
5. **Remove Manus-specific code** for portable deployment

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
