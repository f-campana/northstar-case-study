# @repo/core

Small functional building blocks for safe TypeScript code.

The root export has no domain knowledge and no React dependency. Integration
helpers live behind explicit adapter subpaths.

## Exports

```ts
import { AsyncData, Future, Option, Result } from '@repo/core'
import { fromTanStackQuery } from '@repo/core/adapters/tanstack-query'
import { fromZod } from '@repo/core/adapters/zod'
```

## Types

- `Option<T>` - explicit presence or absence.
- `Result<T, E>` - explicit success or failure.
- `AsyncData<T>` - async lifecycle state.
- `Future<T>` - lazy, cancellable async computation.

All types are plain discriminated unions and are compatible with `ts-pattern`.

## Source Paths

- `src/option.ts`
- `src/result.ts`
- `src/async-data.ts`
- `src/future.ts`
- `src/adapters`

## Commands

```bash
pnpm --filter @repo/core typecheck
pnpm --filter @repo/core lint
pnpm --filter @repo/core test
```
