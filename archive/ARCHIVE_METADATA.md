# Archive Metadata

## Preservation Snapshot

- **Migration Date:** 2026-07-24
- **Original Platform:** Manus AI WebDev (static frontend template)
- **Original Project Name:** redesign-review
- **Last Checkpoint Version:** f6de05d4
- **Original Project Path:** `/home/ubuntu/redesign-review`
- **Node.js Version:** 22.13.0
- **Package Manager:** pnpm
- **Framework:** React 19 + Vite 7 + Tailwind CSS 4

## What Was Excluded

| Item | Reason |
|---|---|
| `node_modules/` | Regenerable from `pnpm install` |
| `.git/` | Platform-internal Git (S3-backed, not standard) |
| `.manus-logs/` | Ephemeral dev-server logs |
| `.project-config.json` | Contains secrets (AWS creds, API keys) |
| `template.json` | Manus platform metadata, not project-specific |

## Verification

Run `sha256sum -c CHECKSUMS.sha256` from within `archive/manus-original/` to verify file integrity.
