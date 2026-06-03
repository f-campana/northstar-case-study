# @repo/ui

Generic shadcn/Radix-compatible UI primitives.

This package is domain-free. Product concepts such as investors, SPVs,
commitments, KYC, money, documents, and routes belong in `@repo/domain`,
`@repo/kit`, or `apps/web`, not here.

## Exports

```ts
import {
  Badge,
  Button,
  Card,
  Checkbox,
  DropdownMenu,
  Field,
  Input,
  Progress,
  Separator,
  Sheet,
  Sidebar,
  Skeleton,
  Table,
  Textarea,
  Tooltip,
  TruncatedTextTooltip,
  VisuallyHidden,
} from '@repo/ui'
```

```ts
import { Button } from '@repo/ui/components/button'
import { cn } from '@repo/ui/lib/utils'
```

```css
@import "@repo/ui/globals.css";
```

## Source Paths

- `src/components`
- `src/lib`
- `src/hooks`
- `src/styles`

## Boundary

UI primitives may import React, Radix primitives, shadcn dependencies, and local
style helpers. They must not import `@repo/domain`, `@repo/kit`, Next.js,
`next-intl`, app code, or icon libraries.

## Commands

```bash
pnpm --filter @repo/ui typecheck
pnpm --filter @repo/ui lint
pnpm --filter @repo/ui test
pnpm --filter @repo/storybook storybook
```
