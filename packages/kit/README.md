# @repo/kit

Render-focused product components for the case study.

This package sits above `@repo/ui` and below `apps/web`. It receives typed state,
callbacks, and display labels from callers. It does not fetch data, resolve
routes, translate locales, authorize users, persist state, or perform workflow
mutations.

## Exports

- `@repo/kit/deal-workspace-header`
- `@repo/kit/deal-progress-panel`
- `@repo/kit/deal-operational-overview`
- `@repo/kit/deal-commitments-table`
- `@repo/kit/deal-pending-commitments-table`
- `@repo/kit/deal-commitment-inspector`
- `@repo/kit/deal-documents-evidence`

## Source Paths

- `src/deal`
- `src/commitment`
- `src/document`
- `src/status`

## Commands

```bash
pnpm --filter @repo/kit typecheck
pnpm --filter @repo/kit lint
pnpm --filter @repo/kit test
```
