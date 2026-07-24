# AI Context — Handoff Document

**Last Updated:** 2026-07-24  
**Original Platform:** Manus AI WebDev  
**Owner:** Hardik Lukhi (GitHub: lukhihardik11)

---

## Project Objective

Build a comprehensive interior-design review dashboard for 124 Crain Road, Paramus, NJ. The homeowner has 144 AI-generated room redesign images (produced by two AI models across 8 rooms, 3 design styles, and 2 budget tiers). This tool lets them review each image, compare models, track which products to buy, manage budgets, and plan smart-home upgrades — all in one place.

## User Intent and Preferences

Hardik wants a **premium, polished** interface — not a generic dashboard. He values:

- Warm, sophisticated aesthetics (not cold/corporate)
- Real product data with actual shopping links (not placeholder/mock data)
- Keyboard shortcuts for power users
- Apple HomeKit ecosystem for smart-home planning
- The ability to review images one-by-one with clear product markers
- Accurate marker positions that match what's actually in each image

He has explicitly stated that **only he can merge PRs** — AI agents should create branches and open PRs for his review.

## Important Terminology

| Term | Meaning |
|---|---|
| `lr`, `kt`, `en`, `dr`, `bp`, `pb`, `ba`, `by` | Room codes: Living Room, Kitchen, Entry, Dining Room, Basement/Pooja, Primary Bedroom, Bathroom, Backyard |
| `mi`, `st`, `wm` | Style codes: Modern Indian Transitional, Standard/Traditional, Warm Modern |
| `el`, `lb`, `mb` | Budget codes: Extremely Low, Low Budget, Mid Budget |
| `bp`, `gpt` | Model codes: Banana Pro (Gemini Nano), GPT |
| Image ID | Format: `{room}_{style}_{budget}_{model}` e.g., `lr_mi_el_bp` |
| Marker | A numbered dot on an image pointing to a specific product/item |
| Slot | A named position in a room template (e.g., `lr_sofa`, `lr_curtains`) |
| Manus Storage | CDN proxy at `/manus-storage/` that serves presigned S3 URLs |

## Complete Current State

The application is a **static frontend** (React 19 + Vite 7 + Tailwind 4) with 14 pages and ~17,700 lines of custom code. It runs on the Manus WebDev platform with images served from Manus's S3-backed storage. All user state is localStorage-only.

**Working features:** Dashboard, Gallery, Image Review with markers, Model Comparison (4 modes), Products catalog (486 items), Wishlist with export, Smart Home planner (47 items), Budget Calculator, Measurements tracker, Regen Queue, Decision Board, Data Health audit, Command Palette (Cmd+K).

**Not working:** Replace workflow (scaffolded but incomplete), marker positions for non-living-room images (unverified).

## Architecture

```
Static Frontend (React SPA)
├── Pages (14) — each a self-contained view
├── Contexts (6) — shared state via React Context
│   ├── ReviewContext — image approval/rejection status
│   ├── WishlistContext — saved products
│   ├── NotesContext — per-image notes
│   ├── ComparisonContext — comparison selections
│   ├── VariantsContext — alternative product variants (incomplete)
│   └── ThemeContext — dark/light mode
├── Lib (data layer)
│   ├── data.ts — image paths, room definitions (152 manus-storage refs)
│   ├── markers.ts — product marker positions (template + per-image overrides)
│   ├── products.ts — 486 real products with prices and URLs
│   ├── smart-home.ts — 47 HomeKit items
│   ├── scene-maps.ts — room scene mapping
│   └── types.ts — all TypeScript types
└── Components
    ├── Layout.tsx — sidebar navigation shell
    ├── CommandPalette.tsx — Cmd+K search
    ├── FullScreenReview.tsx — legacy review component
    └── ui/ — 40+ shadcn/ui components
```

**Image serving:** In development, `vite.config.ts` has a `vitePluginStorageProxy()` that intercepts `/manus-storage/*` requests, calls Manus Forge API for presigned S3 URLs, and redirects. In production (Manus hosting), the platform handles this natively.

**Marker system:** Two-tier approach:
1. `ROOM_MARKER_TEMPLATES` — default positions for each room type (8 rooms × ~8 markers each)
2. `IMAGE_MARKER_OVERRIDES` — per-image position adjustments for verified images
3. `findRealProduct()` — fuzzy-matches marker labels to the products database

## Important Files and Their Purpose

| File | Purpose | Notes |
|---|---|---|
| `client/src/lib/data.ts` | Image path mapping (152 entries) | Critical — all image URLs |
| `client/src/lib/markers.ts` | Marker positions and templates | Only `lr_mi_el_bp` verified |
| `client/src/lib/products.ts` | 486 products with real URLs | ~4000 lines |
| `client/src/lib/types.ts` | All TypeScript type definitions | MarkerType includes "architecture" |
| `client/src/pages/ImageReview.tsx` | Core review page (801 lines) | Most complex component |
| `client/src/index.css` | Global theme (343 lines) | Design tokens, Tailwind config |
| `client/src/components/Layout.tsx` | App shell with sidebar | Grouped navigation sections |
| `vite.config.ts` | Vite config + storage proxy | Manus-specific proxy plugin |
| `ideas.md` | Design brainstorm document | Chosen: "Warm Command Center" |

## Key Decisions and Reasoning

1. **"Warm Command Center" design** — chosen over "Dark Gallery" and "Architectural Blueprint" because it balances image presentation with data organization, and the warm palette connects to the property's cherry wood floors.

2. **Static frontend (no backend)** — chosen for simplicity since this is a personal tool. Trade-off: no persistent state beyond localStorage.

3. **Real product data** — 486 products with actual store links, not mock data. Sourced from real retailers (West Elm, CB2, IKEA, Amazon, Wayfair, etc.).

4. **Two-tier marker system** — templates for consistency, overrides for accuracy. Allows gradual verification without blocking the whole system.

5. **Front Door as "architecture" type** — after visual verification showed the "Curtains" marker was pointing at the door. Added a new `MarkerType = "architecture"` for non-replaceable fixed elements.

6. **Playfair Display + DM Sans typography** — serif headings for premium feel, geometric sans for readability. Loaded from Google Fonts CDN.

## Constraints

- Images are hosted externally on Manus CDN — not in the repository
- No backend server — all state is localStorage
- Only Hardik can merge PRs — AI agents must use branches
- The app must work without authentication (no login required)
- Apple HomeKit is the target smart-home ecosystem (not Google Home, Alexa)

## Known Bugs and Unresolved Questions

1. **Marker positions unverified** for 143 of 144 images (only `lr_mi_el_bp` was manually checked)
2. **`lr_accent_chair` slotId orphaned** — removed from living room template but may exist in override arrays for other `lr_*` images
3. **VariantsContext mounted but unused** — the Replace workflow UI is incomplete
4. **Regen Queue and Decision Board** are functional but minimal implementations
5. **No tests** — Vitest is installed but no test files exist
6. **Google Fonts CDN dependency** — fonts should be self-hosted for full independence

## Approaches That Failed or Were Rejected

| Approach | Why Rejected |
|---|---|
| Dark Gallery theme (all-dark UI) | Too hard to read data tables; doesn't serve the "review + shop" use case |
| Architectural Blueprint theme | Too cold/technical for a personal home project |
| Curtains marker at x=90% | Visual verification proved that position lands on the front door |
| Single marker template for all images | Too inaccurate — images have different compositions |
| Centered symmetric layouts | Explicitly avoided as "AI slop" — asymmetric layouts preferred |

## Exact Next Recommended Actions

1. **URGENT: Download all 152 images** from Manus CDN before access expires. Use the `scripts/download-images.sh` script while the Manus dev server is still running.
2. **Verify marker positions** for kitchen, entry, dining room, bedroom, bathroom, backyard, and basement images — same methodology as living room (view image, compare marker coordinates to actual item positions).
3. **Build Replace workflow** — when user clicks a marker, show a panel with alternative products from the same category/budget tier.
4. **Add persistent storage** — consider Supabase or similar for review state, so progress isn't lost on browser clear.
5. **Remove Manus-specific code** — strip `vitePluginStorageProxy`, `ManusDialog`, `vite-plugin-manus-runtime`, and analytics for portable deployment.

## How to Verify Successful Work

- `pnpm install` completes without errors
- `pnpm build` (or `npx tsc --noEmit`) produces zero TypeScript errors
- Dev server starts and all 14 pages render without console errors
- Image markers appear at correct positions on the living room image (`lr_mi_el_bp`)
- Product prices in the sidebar match the products database
- Wishlist add/remove persists across page refreshes (localStorage)
- Command palette (Cmd+K) opens and navigates correctly

## Information From Original Manus Chat

The following information existed only in the conversation and has been preserved in this repository's documentation:

- The property address (124 Crain Rd, Paramus, NJ) and its cherry wood floors
- The design brainstorm process (3 options evaluated, 1 chosen)
- The marker verification methodology (view actual image, compare coordinates)
- The discovery that "Curtains" marker was pointing at the front door
- The user's preference for premium aesthetics and real data
- The PR/merge authority rules (only Hardik merges)
- Environment variable names and their purposes
- The 7 checkpoint progression from initial bootstrap to current state
