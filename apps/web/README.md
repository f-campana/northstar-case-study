# @repo/web

Next.js App Router application for the case study.

The app owns routing, translations, request context, app services, fixture
repositories, DTO validation, route adapters, tRPC adapter, telemetry shaping,
and Playwright tests.

## Review Routes

- `/` - workspace entry.
- `/deals/northstar-energy/overview` - operational overview.
- `/deals/northstar-energy/commitments` - pending queue, commitments table, and
  Sheet-based commitment inspector.
- `/deals/northstar-energy/documents` - document evidence readiness.

## Source Paths

- `app/deals/[dealId]` - route segments and adapters.
- `server/deals` - service, fixture repository, source validation, DTO
  validation, and policy seams.
- `server/trpc` and `app/api/trpc/[trpc]/route.ts` - API adapter over the deal
  service.
- `messages` - localized route copy.
- `observability` - privacy-safe Web Vitals and route interaction telemetry.
- `tests/e2e` - Playwright route and interaction coverage.

## Data Boundary

Routes load through the app service and map app-owned DTOs into kit props. The
current repository is fixture-backed and read-only. Pending approve/reject
controls are disabled because no durable workflow exists.

tRPC is available as an adapter over the same service layer. It is not a
production-private-data API until real session, tenant/deal authorization,
permission filtering, and private cache policy exist.

## Commands

```bash
pnpm --filter @repo/web dev
pnpm --filter @repo/web typecheck
pnpm --filter @repo/web test
pnpm --filter @repo/web e2e
pnpm --filter @repo/web bundle:report
pnpm dev:scan
```

Set `PLAYWRIGHT_PORT=3001` before `e2e` when another local server already owns
port 3000.

Use root `pnpm verify` for the full repository gate.

See [../../docs/README.md](../../docs/README.md) and
[../../docs/backend-live-read-readiness.md](../../docs/backend-live-read-readiness.md).
