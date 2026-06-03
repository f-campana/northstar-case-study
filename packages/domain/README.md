# @repo/domain

Pure domain and financial primitives for the case study.

This package may depend on `@repo/core` and `zod`. It must not depend on React,
Next.js, Tailwind, UI packages, app code, or browser APIs.

## Exports

```ts
import { parseEuroCents, formatEuroCents } from '@repo/domain/money'
import { DealIdSchema, dealIdFromString } from '@repo/domain/ids'
import { SubmittableCommitmentFormSchema } from '@repo/domain/commitment-flow'
import { summarizeCapitalReconciliation } from '@repo/domain/reconciliation'
import { canTransitionSpvStatus } from '@repo/domain/spv'
```

## Modules

- `money` - exact EUR cents, safe parsing/formatting, JSON schemas, and bigint
  arithmetic.
- `ids` - branded domain identifiers.
- `commitment-flow` and `commitments` - commitment form, lifecycle, and
  investor-operation vocabulary.
- `deals` - deal readiness, lifecycle, and blocker vocabulary.
- `documents` - document requirement vocabulary.
- `reconciliation` - capital stage/payment status and exact reconciliation
  summaries.
- `spv` - SPV lifecycle status and allowed transitions.
- `status-tone` - shared semantic status tone vocabulary.

## Source Paths

- `src/money`
- `src/ids.ts`
- `src/commitment-flow`
- `src/commitments`
- `src/deals`
- `src/documents`
- `src/reconciliation`
- `src/spv`

## Commands

```bash
pnpm --filter @repo/domain typecheck
pnpm --filter @repo/domain lint
pnpm --filter @repo/domain test
```
