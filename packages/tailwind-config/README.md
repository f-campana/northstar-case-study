# @repo/tailwind-config

Shared Tailwind CSS v4 stylesheet for the case study.

This package imports generated token CSS from `@repo/design-tokens` and maps
canonical shadcn variables into Tailwind v4 `@theme inline` aliases. It contains
no React components, product components, or domain logic.

## Export

```css
@import "@repo/tailwind-config/shared-styles.css";
```

The stylesheet provides Tailwind source paths, `.dark` and
`[data-theme="dark"]` variants, shadcn semantic color mappings, status/readiness
aliases, font tokens, spacing tokens, radius tokens, shadow tokens, and base
`html`/`body` defaults.

## Commands

```bash
pnpm --filter @repo/tailwind-config typecheck
pnpm --filter @repo/tailwind-config test
pnpm --filter @repo/tailwind-config check:generated-css
```
