# Package Boundaries

The repository is organized to make ownership and dependency direction easy to
review. Packages are internal, source-first workspace packages; they validate
with `tsc --noEmit` and do not publish committed `dist` artifacts.

## Dependency Direction

```text
@repo/core -> @repo/domain

@repo/design-tokens -> @repo/tailwind-config -> @repo/ui -> @repo/kit -> apps/web
```

Shared `typescript-config` and `test-config` packages support tooling only.

## Responsibilities

- `packages/core` owns `Option`, `Result`, `AsyncData`, `Future`, and explicit
  adapter subpaths. The root export stays domain-free and React-free.
- `packages/domain` owns exact EUR money, branded IDs, deal readiness,
  commitment/document vocabulary, reconciliation, and schemas. It may use Zod
  and `@repo/core`; it must not import React, Next.js, UI packages, or app code.
- `packages/design-tokens` owns token source, generated CSS/TypeScript outputs,
  and token validation.
- `packages/tailwind-config` maps generated tokens into Tailwind CSS v4 and
  shadcn-compatible semantic classes.
- `packages/ui` owns generic primitives, accessibility helpers, primitive
  stories, and primitive tests. It must not know about investors, SPVs,
  commitments, KYC, money, documents, routes, auth, or app services.
- `packages/kit` owns product-shaped render components. It receives typed
  state, labels, and callbacks from callers; it does not fetch data, call tRPC,
  own routing, authorize users, persist state, or perform mutations.
- `apps/web` owns routes, translations, request context, services, fixture
  repositories, DTO validation, route adapters, tRPC adapter, telemetry shaping,
  and Playwright tests.
- `apps/storybook` owns local preview for `ui` and `kit` stories.

## Engineering Rationale

- Use exact EUR minor units in domain code; formatting receives locale
  explicitly.
- Keep app read models app-owned. Domain provides vocabulary and validation
  primitives, not the browser DTO shape.
- Validate fixture/source records before mapping and validate DTOs after
  mapping.
- Keep generic UI primitives product-free; compose investor/deal concepts in
  `packages/kit` and route adapters.
- Keep tRPC as an adapter over the service layer. RSC routes call the service
  directly.
- Keep live backend/auth/persistence out until real authorization, ACL, audit,
  caching, and provider facts exist.
- Keep telemetry metadata event-specific and allowlisted.

## Boundary Checks

- `packages/domain/scripts/check-domain-contract.mjs`
- `packages/kit/scripts/check-kit-contract.mjs`
- `packages/ui/scripts/check-styles-contract.mjs`
- `packages/design-tokens/scripts/validate.mjs`
- `apps/web/scripts/report-route-bundles.mjs`
