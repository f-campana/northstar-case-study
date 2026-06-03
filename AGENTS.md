# AGENTS.md

## Scope

These instructions apply to the whole repository.

## Workflow

- Branch from `main` for changes.
- Keep pull requests focused.
- Use Conventional Commit style for commit messages and PR titles.
- Run `pnpm verify` before requesting review when the change can affect code,
  generated assets, tests, or public documentation.

## Safety

- Do not commit secrets, credentials, private customer data, or private-source
  documentation.
- Do not rewrite shared history or use destructive git commands unless the repo
  owner explicitly requests it.
- Keep fixture data anonymized and read-only.
- Keep packages marked `private: true` unless the repo owner explicitly changes
  the publication strategy.

## Reporting

When handing off work, state:

- changed files and why
- validation commands and results
- remaining risks or policy choices
