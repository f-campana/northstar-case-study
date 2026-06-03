# Contributing

This repository is a source-available frontend case study. Contributions are
accepted only through reviewed pull requests.

## Branches

- Branch from `main`.
- Use short, intent-oriented branch names such as `feat/*`, `fix/*`, `docs/*`,
  `test/*`, `ci/*`, or `chore/*`.

## Commits And Pull Requests

- Use Conventional Commit style for commit messages and PR titles.
- Keep changes focused and explain behavior or contract impact.
- Do not include secrets, credentials, live customer data, private-source
  documentation, or unanonymized fixture data.

## Verification

Run the main quality gate before requesting review:

```bash
pnpm verify
```

For smaller scoped changes, also report any targeted command you ran, such as a
package-level test or typecheck.

## Merge Policy

- Prefer squash merges.
- Keep `main` protected through GitHub branch protection.
- Require the CI and semantic PR-title checks before merge.
