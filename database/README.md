# Database and Structured Data Exports

**Export Date:** 2026-07-24  
**Source:** Manus WebDev project `redesign-review` (client-side TypeScript data files)  
**Database Type:** None (all data is embedded in TypeScript source files, no external database)

---

## Overview

This project does **not** use an external database. All structured data is embedded directly in TypeScript source files within `client/src/lib/`. The exports below are JSON representations of that data for preservation and portability.

## Export Files

| File | Records | Description |
|---|---|---|
| `products.json` | 72 groups (~486 individual products) | Complete product catalog with prices, stores, dimensions, colors |
| `smart-home-items.json` | 47 items | Smart home devices with protocols, prices, installation requirements |
| `smart-home-categories.json` | 10 categories | Category metadata (labels, icons, descriptions) |
| `all-images.json` | 144 entries | All room design image records with paths and metadata |
| `rooms.json` | 8 rooms | Room definitions (label, icon, original photo path) |
| `styles.json` | 3 styles | Design style definitions (Modern Indian, Scandinavian, Warm Maximalist) |
| `budgets.json` | 3 tiers | Budget tier definitions (Elevated, Low-Budget, Mid-Budget) |
| `models.json` | 2 models | AI model definitions (BluePrint, GPT) |
| `data-source.ts` | — | Raw TypeScript source for room/image data (reference copy) |

## Data Schema

### Products (products.json)
```json
{
  "category": "string (e.g., 'sofas', 'coffee_tables')",
  "room": "string (room code: lr, kt, en, dr, bp, pb, ba, by)",
  "items": [
    {
      "name": "string",
      "price": "number (USD)",
      "store": "string (retailer name)",
      "url": "string (product URL)",
      "dimensions": "string (optional)",
      "color": "string (optional)",
      "material": "string (optional)",
      "style": "string (design style tag)"
    }
  ]
}
```

### Smart Home Items (smart-home-items.json)
```json
{
  "id": "string",
  "name": "string",
  "category": "string",
  "room": "string",
  "price": "number (USD)",
  "store": "string",
  "protocols": ["string (wifi, thread, matter, bluetooth, zigbee)"],
  "requiresElectrician": "boolean",
  "neutralWireRequired": "boolean",
  "priority": "string (must_have, nice_to_have, wait_for_sale)",
  "buyTiming": "string (before_move, week_1, month_1, month_3)",
  "validationStatus": "string (verified)",
  "description": "string"
}
```

### Images (all-images.json)
```json
{
  "id": "string (e.g., 'lr_mi_el_bp')",
  "room": "string (room code)",
  "style": "string (style code)",
  "budget": "string (budget code)",
  "model": "string (model code)",
  "path": "string (/manus-storage/filename.png)",
  "label": "string (human-readable description)"
}
```

## Restore Instructions

1. JSON files can be imported directly into any database or used as static data
2. The TypeScript source files in `client/src/lib/` are the authoritative source
3. To regenerate exports: run the export script (see `scripts/` directory)

## Client-Side Storage

The application also uses **localStorage** for user state:
- Review progress (which images have been reviewed)
- Wishlist items
- Comparison selections
- Notes per image
- Decision board state

This data is per-browser and not exportable from the server side.

## No External Database Dependencies

- No PostgreSQL, MySQL, SQLite, or MongoDB
- No Firebase, Supabase, or cloud database
- No API-managed records
- All data is self-contained in the repository
