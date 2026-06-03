import { describe, expect, it } from 'vitest'

import { baseTokenSpecs, semanticColorTokens, validateTokenSourceShape } from './generate.mjs'

const token = (value = 'oklch(0.5 0.1 120)') => ({ $type: 'color', $value: value })

const baseTokenValue = (type) => {
  if (type === 'duration') {
    return '120ms'
  }

  if (type === 'cubicBezier') {
    return 'cubic-bezier(0.2, 0, 0, 1)'
  }

  return '1rem'
}

const buildValidSource = () => {
  const color = Object.fromEntries(semanticColorTokens.map((tokenName) => [tokenName, token()]))
  const source = {
    $schemaVersion: 'northstar.design-tokens.v1',
    meta: {
      description: 'Test token source.',
      name: 'Test Tokens',
    },
    themes: {
      light: { color },
      dark: { color },
    },
  }

  for (const { path, type } of baseTokenSpecs) {
    let current = source

    for (const segment of path.slice(0, -1)) {
      current[segment] ??= {}
      current = current[segment]
    }

    current[path.at(-1)] = { $type: type, $value: baseTokenValue(type) }
  }

  return source
}

describe('token source shape validation', () => {
  it('accepts the canonical token source shape', () => {
    expect(validateTokenSourceShape(buildValidSource())).toEqual([])
  })

  it('rejects missing theme color records before generation', () => {
    const source = buildValidSource()
    source.themes.dark.color = undefined

    expect(validateTokenSourceShape(source)).toContain(
      'Token source themes.dark.color must be an object.',
    )
  })

  it('rejects token entries without string values', () => {
    const source = buildValidSource()
    source.themes.light.color.background = { $value: 42 }

    expect(validateTokenSourceShape(source)).toContain(
      'Token source themes.light.color.background must contain a string $value.',
    )
  })

  it('rejects missing source metadata and schema version drift', () => {
    const source = buildValidSource()
    source.$schemaVersion = 'northstar.design-tokens.v2'
    source.meta.name = ' '

    expect(validateTokenSourceShape(source)).toEqual(
      expect.arrayContaining([
        'Token source $schemaVersion must be northstar.design-tokens.v1.',
        'Token source meta.name must be a non-empty string.',
      ]),
    )
  })

  it('rejects color tokens with missing type or invalid OKLCH values', () => {
    const source = buildValidSource()
    source.themes.light.color.background = { $type: 'dimension', $value: 'red' }

    expect(validateTokenSourceShape(source)).toEqual(
      expect.arrayContaining([
        'Token source themes.light.color.background $type must be color.',
        'Token source themes.light.color.background $value must be an oklch() color value.',
      ]),
    )
  })

  it('rejects base tokens with the wrong type', () => {
    const source = buildValidSource()
    source.radius.base = { $type: 'color', $value: '0.5rem' }

    expect(validateTokenSourceShape(source)).toContain(
      'Token source radius.base $type must be dimension.',
    )
  })

  it('rejects duration tokens with non-time values', () => {
    const source = buildValidSource()
    source.motion['duration-fast'] = { $type: 'duration', $value: '1rem' }

    expect(validateTokenSourceShape(source)).toContain(
      'Token source motion.duration-fast $value must be a CSS time value in ms or s.',
    )
  })

  it('rejects malformed cubic-bezier tokens', () => {
    const source = buildValidSource()
    source.motion['ease-standard'] = { $type: 'cubicBezier', $value: 'cubic-bezier(0.2, 0, 1)' }

    expect(validateTokenSourceShape(source)).toContain(
      'Token source motion.ease-standard $value must be a CSS cubic-bezier() easing value.',
    )
  })

  it('rejects cubic-bezier tokens with out-of-range x coordinates', () => {
    const source = buildValidSource()
    source.motion['ease-standard'] = { $type: 'cubicBezier', $value: 'cubic-bezier(1.2, 0, 0, 1)' }

    expect(validateTokenSourceShape(source)).toContain(
      'Token source motion.ease-standard $value must be a CSS cubic-bezier() easing value.',
    )
  })
})
