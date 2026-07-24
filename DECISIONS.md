# Decisions Log

This document records meaningful design, architecture, and implementation decisions made during the project's development.

---

## Decision 1: Design Theme — "Warm Command Center"

**Date:** 2026-05-30 (initial project creation)  
**Decision:** Adopt the "Warm Command Center" design language — Scandinavian Functionalism meets Modern Dashboard Design.  
**Context:** Three design approaches were brainstormed: (1) Architectural Blueprint (neo-brutalist), (2) Dark Gallery (museum-grade), (3) Warm Command Center (Scandinavian functional).  
**Alternatives Considered:**
- "Architectural Blueprint" — grid-as-architecture with monospace typography and terracotta accents. Rejected as too cold/technical for a personal home project.
- "Dark Gallery" — full-dark museum aesthetic with Cormorant Garamond. Rejected because data tables (shopping lists, budgets) are hard to read on dark backgrounds.

**Reason:** Balances image presentation AND data organization. The warm palette (sage green, brass, walnut) directly connects to the property's cherry wood floors. Progressive disclosure handles 144 images without overwhelming.  
**Consequences:** Light-mode default, Playfair Display headings, DM Sans body, warm ivory (#F7F4F0) background, champagne gold accents.

---

## Decision 2: Static Frontend (No Backend)

**Date:** 2026-05-30  
**Decision:** Build as a static frontend with localStorage persistence, no backend server or database.  
**Context:** The app is for personal use by one homeowner. The Manus WebDev platform offers a full-stack upgrade path if needed later.  
**Alternatives Considered:**
- Full-stack with database — more durable state but adds complexity for a single-user tool.
- Supabase integration — good middle ground but requires account setup and ongoing costs.

**Reason:** Simplicity and speed. A single-user review tool doesn't need multi-user auth or server-side state. localStorage is sufficient for tracking review statuses and wishlist.  
**Consequences:** All state is browser-local. Clearing browser data loses progress. No collaborative features. Can be upgraded later via `webdev_add_feature`.

---

## Decision 3: Real Product Data (Not Mock)

**Date:** 2026-05-30  
**Decision:** Populate the products database with 486 real products from actual retailers, with real prices and purchase URLs.  
**Context:** The homeowner needs to actually buy these items. Mock data would make the tool useless for its primary purpose.  
**Alternatives Considered:**
- Placeholder/mock products — faster to build but defeats the purpose.
- API integration with retailers — more dynamic but adds complexity and rate-limit concerns.

**Reason:** The tool's value comes from being a real shopping list, not a prototype. Static data is acceptable because furniture prices don't change hourly.  
**Consequences:** 486 products across 8 rooms × 3 styles × 2 budgets. Products sourced from West Elm, CB2, IKEA, Amazon, Wayfair, Article, etc. Prices may become stale over time.

---

## Decision 4: Two-Tier Marker System

**Date:** 2026-06-01  
**Decision:** Use room-level templates as defaults, with per-image overrides for verified positions.  
**Context:** 144 images need product markers. Manually verifying all 144 would take days. A template system provides reasonable defaults while allowing gradual improvement.  
**Alternatives Considered:**
- Manual positioning for every image — accurate but prohibitively time-consuming.
- AI-based object detection — could automate but adds complexity and may be inaccurate.
- Single template per room with no variation — too inaccurate since images have different compositions.

**Reason:** Pragmatic balance between accuracy and effort. Templates give ~80% accuracy immediately; overrides allow 100% accuracy for priority images.  
**Consequences:** Most images have approximate marker positions. Only `lr_mi_el_bp` has been manually verified. Other images may have markers pointing at wrong items.

---

## Decision 5: Front Door as "Architecture" MarkerType

**Date:** 2026-06-17  
**Decision:** Add `"architecture"` to the `MarkerType` union and mark the front door as a non-replaceable architectural element.  
**Context:** The living room image has a prominent wooden front door with decorative glass. The original marker at that position was incorrectly labeled "Curtains." After visual verification, it was clear the door needed its own marker.  
**Alternatives Considered:**
- Simply removing the marker — loses useful information about what's in the image.
- Labeling it as "decor" — a door isn't decorative, it's structural.
- Keeping it as "Curtains" — factually wrong.

**Reason:** Architectural elements are fixed and not replaceable. A distinct type allows the UI to show them differently (e.g., no "Replace" button, different badge).  
**Consequences:** Added `"architecture"` to the MarkerType union in `types.ts`. The `lr_door` slot has `isReplaceable: false`. The Replace workflow should skip architecture markers.

---

## Decision 6: Curtains Marker Repositioned to Center Window

**Date:** 2026-06-17  
**Decision:** Move the "Curtains" marker from x=90% (far right, pointing at door area) to x=44% (center window with actual sheer curtains).  
**Context:** User reported "items are labelled wrong, door shows as curtain." Visual inspection of `lr_mi_el_bp` confirmed the sheer white curtains are over the center window, not at the far right.  
**Alternatives Considered:**
- Removing the curtains marker entirely — loses product tracking for curtains.
- Keeping at x=90% with a different label — that position has a pass-through window, not clearly any single item.

**Reason:** The actual sheer curtains are clearly visible at the center window (~44% x, ~47% y). The marker should point where the item actually is.  
**Consequences:** Curtain product ($45) correctly associated with the visible curtains. Front door gets its own marker. Smart switch moved to near the door (plausible location for a switch).

---

## Decision 7: PR/Branch Workflow

**Date:** Established early in project  
**Decision:** All changes go through feature branches with PRs. Only Hardik merges to main.  
**Context:** Standard practice for maintaining code quality and preventing accidental breakage of the deployed version.  
**Alternatives Considered:**
- Direct commits to main — faster but risky.
- Multiple reviewers — overkill for a single-user project.

**Reason:** Hardik wants to review all changes before they go live. AI agents should never merge PRs.  
**Consequences:** AI agents create branches like `manus/project-migration`, open PRs, and wait for review.

---

## Decision 8: Apple HomeKit Ecosystem

**Date:** 2026-05-30  
**Decision:** Plan the smart-home integration around Apple HomeKit exclusively.  
**Context:** The homeowner uses Apple devices and wants a unified smart-home ecosystem.  
**Alternatives Considered:**
- Google Home — different ecosystem, not the user's preference.
- Amazon Alexa — same as above.
- Multi-platform — adds complexity without benefit for a single-ecosystem household.

**Reason:** User preference. All 47 smart-home items are selected for HomeKit compatibility.  
**Consequences:** Products include HomePod, Apple TV as hubs, and Thread/Matter-compatible devices. Compatibility badges show HomeKit certification status.
