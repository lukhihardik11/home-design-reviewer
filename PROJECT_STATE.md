# Project State

**Last Updated:** 2026-07-24  
**Last Stable Checkpoint:** `f6de05d4` (2026-06-17)

---

## Completed Work

| Feature | Status | Notes |
|---|---|---|
| Dashboard (Home page) | Complete | Stats, quick actions, room cards, design styles, budget tiers |
| Gallery | Complete | Filterable grid, status dots, URL sync |
| Image Review | Complete | Dark theater mode, numbered markers, product rail, keyboard nav |
| Model Comparison | Complete | 4 tabs: Side by Side, Slider, Scorecard, Verdict |
| Products Catalog | Complete | 486 real products, filterable, with purchase links |
| Wishlist | Complete | Persistent localStorage, CSV/JSON export |
| Smart Home | Complete | 47 HomeKit items, categories, compatibility badges |
| Budget Calculator | Complete | Per-room configs, running total |
| Measurements | Complete | Room dimension tracker |
| Regen Queue | Complete (basic) | List of images flagged for regeneration |
| Decision Board | Complete (basic) | Visual decision tracker |
| Data Health | Complete | Marker/product data quality audit |
| Command Palette | Complete | Cmd+K navigation |
| Sidebar Navigation | Complete | Grouped sections (Review, Catalog, Planning, Tools) |
| Living Room Markers | Complete | Manually verified for `lr_mi_el_bp` |

## In-Progress Work

| Feature | Status | Blocker |
|---|---|---|
| Replace Workflow | Scaffolded | VariantsContext mounted but UI not built |
| Image Migration | Not started | Need to download 152 images from Manus CDN |

## Planned Work

| Feature | Priority | Effort |
|---|---|---|
| Verify all room markers | High | ~2-3 hours per room (8 rooms) |
| Build Replace workflow UI | High | ~4-6 hours |
| Download/re-host images | Critical | ~1 hour (script exists) |
| Remove Manus-specific code | Medium | ~2 hours |
| Add persistent backend | Medium | ~8-12 hours (Supabase or similar) |
| Self-host Google Fonts | Low | ~30 minutes |
| Add automated tests | Low | ~4-8 hours |
| "Not replaceable" badge on architecture markers | Low | ~1 hour |

## Blocked Work

| Item | Blocked By |
|---|---|
| Image download | Requires Manus dev server to still be running for presigned URLs |
| Production deployment (non-Manus) | Requires image re-hosting + Manus code removal |

## Known Issues

1. **Marker positions approximate** — 143 of 144 images use template defaults with random variation, not verified positions
2. **Orphaned `lr_accent_chair` references** — removed from template but may exist in override arrays
3. **No tests** — Vitest installed but unused
4. **localStorage-only state** — clearing browser data loses all review progress
5. **Manus CDN dependency** — images will become inaccessible if Manus platform access expires

## Priority-Ranked Next Actions

1. **[CRITICAL]** Download all 152 images from Manus CDN
2. **[HIGH]** Verify marker positions for remaining 7 rooms
3. **[HIGH]** Build the Replace workflow UI
4. **[MEDIUM]** Remove Manus-specific code for portable deployment
5. **[MEDIUM]** Add persistent storage (Supabase/Firebase)
6. **[LOW]** Self-host fonts, add tests, add "not replaceable" badge

## Last Verified Working State

- **Date:** 2026-06-17
- **Checkpoint:** `f6de05d4`
- **TypeScript errors:** 0
- **Console errors:** 0
- **All 14 pages render:** Yes
- **Markers display correctly on `lr_mi_el_bp`:** Yes
- **Products load with real prices:** Yes
- **Wishlist persistence works:** Yes
