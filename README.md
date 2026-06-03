# Northstar Deal Operations

Frontend case study for a private-markets deal-operations workspace.

This repository is designed for code review. It is fixture-backed, read-only,
and intentionally scoped to frontend architecture: package boundaries, typed
read models, route composition, validation, accessibility, localization, and
verification.

It is not a company-specific repository and does not include private operational
data, live backend integrations, production auth, persistence, document ACLs, or
workflow mutations.

## Review Path

1. Run the app and open `/`.
2. Open `/deals/northstar-energy/overview`.
3. Move through `Overview`, `Commitments`, and `Documents`.
4. In `Commitments`, open an investor row to inspect the Sheet-based detail
   flow.
5. Inspect the source areas below.

## Source Areas

- `apps/web/app/deals/[dealId]` - App Router routes and route adapters.
- `apps/web/server/deals` - fixture-backed service, source validation, DTO
  validation, policy seams, and repository boundary.
- `apps/web/observability` - privacy-safe telemetry shaping.
- `packages/domain` - exact EUR money, IDs, deal/commitment/document vocabulary,
  and Zod schemas.
- `packages/ui` - generic shadcn/Radix-compatible primitives.
- `packages/kit` - render-only product components composed by routes.

## Architecture

```text
@repo/core -> @repo/domain

@repo/design-tokens -> @repo/tailwind-config -> @repo/ui -> @repo/kit -> apps/web
```

`apps/web` owns routing, translations, request context, app services, DTOs,
fixture repositories, and adapter mapping. `packages/kit` owns product-shaped
rendering. `packages/ui` stays generic. `packages/domain` owns operational
vocabulary without React or Next.js.

See [docs/README.md](./docs/README.md) for the reviewer guide and
[docs/10-architecture/package-boundaries.md](./docs/10-architecture/package-boundaries.md)
for the package boundary rationale.

## Verification

```bash
pnpm install
pnpm --filter @repo/web dev
pnpm --filter @repo/storybook storybook
pnpm verify
```

`pnpm verify` runs lint, typecheck, unit tests, Storybook build, and Playwright
e2e. The GitHub Actions workflow uses the same command.

## Production Boundary

The current app is a truthful frontend case study. Pending approve/reject
controls are disabled because no durable workflow exists. Freshness and overdue
state are derived from fixture timestamps.

Before live backend/auth/persistence, the project would need real product and
infrastructure facts: authenticated request context, tenant/deal authorization,
permission-filtered read models, source schema and ingress validation, private
caching policy, document ACL semantics, command/audit requirements, and provider
choices.

See [docs/backend-live-read-readiness.md](./docs/backend-live-read-readiness.md).

## License

This repository is source-available for review purposes only and is not
open-source licensed. See [LICENSE.md](./LICENSE.md).
