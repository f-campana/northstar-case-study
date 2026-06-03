# @repo/design-tokens

Generated design-token package for the case study.

This package owns token source, generated CSS custom properties, generated
TypeScript exports, and validation scripts. It is compatible with shadcn/ui and
Tailwind CSS v4.

## Source And Outputs

```text
src/tokens.source.json
css/tokens.css
src/tokens.generated.ts
```

Edit `src/tokens.source.json`, then regenerate:

```bash
pnpm --filter @repo/design-tokens build
```

## Exports

```css
@import "@repo/design-tokens/css";
```

```ts
import { darkTheme, lightTheme, tokens } from '@repo/design-tokens'
```

Components should usually consume tokens through Tailwind/shadcn semantic
classes rather than importing raw token values.

## Validation

The validator checks required token presence, generated file sync, placeholder
removal, contrast pairs, and readiness/status alias drift.

```bash
pnpm --filter @repo/design-tokens check
pnpm --filter @repo/design-tokens test
```
