# Production Boundary

This case study has production-shaped frontend seams, but it is not connected to
production infrastructure.

## Present In The Repo

- App-owned read model and route adapters.
- Direct RSC service loading for deal routes.
- tRPC adapter over the same service layer.
- Fixture repository, source validation, and DTO validation.
- Exact EUR money handling.
- Render-only kit components.
- Explicit no-store posture on dynamic deal/tRPC surfaces.

## Fixture-Only By Design

- Deal data, investor rows, pending commitments, documents, activity, blockers,
  freshness, and overdue state.
- Demo request context and fixture repository.
- Pending approve/reject controls.
- tRPC `deal.getOperationalCenter` access.
- UI visibility labels and disabled-control reasons.

These pieces do not authorize access, persist data, prove auditability, or
execute workflow commands.

## Required Before Live Data

Live backend/auth/persistence would need authenticated request context,
tenant/deal authorization, permission-filtered read models, source schema and
ingress validation, private caching policy, document ACL and signed URL rules,
immutable audit requirements, command accountability, and provider decisions for
identity, signatures, wires, storage, email, queues, and webhooks.

Fake auth, fake ACLs, fake audit logs, and fake persistence would make the demo
look more complete while reducing review value. The current honest boundary is
fixture-backed, read-only, validated, and explicit about where production facts
would attach.
