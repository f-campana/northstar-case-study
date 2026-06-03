# Reviewer Guide

Use this guide when you want to understand the project quickly before moving
into the source code.

## What To Inspect

- `apps/web/app/deals/[dealId]` - route composition, loading/error/not-found
  states, locale handling, and adapter mapping into kit props.
- `apps/web/server/deals` - service boundary, fixture repository, source
  validation, DTO validation, and policy insertion points.
- `apps/web/app/api/trpc/[trpc]/route.ts` and `apps/web/server/trpc` - tRPC as
  an adapter over the same app service, with explicit no-store cache posture.
- `apps/web/observability` - event allowlists and route-pattern telemetry that
  avoid investor, document, blocker, and financial details.
- `packages/domain` - exact money, IDs, lifecycle/readiness/document vocabulary,
  and schemas.
- `packages/ui` and `packages/kit` - generic primitives versus render-only
  product surfaces.

## What It Demonstrates

- A source-first pnpm workspace with explicit package boundaries.
- React Server Component routes calling app services directly.
- tRPC kept as a transport adapter, not the route spine.
- Fixture-backed read models with validation before and after mapping.
- Exact EUR handling in minor units.
- Accessible, tested UI primitives and product components.
- Localized route copy owned by the app, not reusable UI packages.
- Verification through lint, typecheck, unit tests, Storybook build, and
  Playwright e2e.

## Fixture-Only Limits

The app is intentionally read-only. It does not implement production auth,
database persistence, document ACLs, audit storage, uploads, webhooks, queues,
or durable workflow commands.

Pending queue actions are disabled. Demo identity, freshness, overdue state,
documents, activity, and blocker data come from synthetic fixtures.

See [backend-live-read-readiness.md](./backend-live-read-readiness.md) for the
production integration facts that would be required before connecting live
private data.

## Verification

```bash
pnpm verify
```

For focused review:

```bash
pnpm --filter @repo/web test
pnpm --filter @repo/web e2e
pnpm --filter @repo/kit test
pnpm --filter @repo/ui test
```

## Supporting Docs

- [Package boundaries](./10-architecture/package-boundaries.md)
- [Production boundary](./backend-live-read-readiness.md)
- [Web app README](../apps/web/README.md)
