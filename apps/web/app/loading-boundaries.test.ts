import { readFileSync } from 'node:fs'
import { describe, expect, it } from 'vitest'

const loadingFallbackPaths = [
  new URL('./loading.tsx', import.meta.url),
  new URL('./deals/[dealId]/loading.tsx', import.meta.url),
] as const

describe('App Router loading fallbacks', () => {
  it('keep fallback copy wired through next-intl message keys', () => {
    for (const fileUrl of loadingFallbackPaths) {
      const source = readFileSync(fileUrl, 'utf8')

      expect(source).toContain("'use client'")
      expect(source).toContain('useTranslations')
      expect(source).toContain('next-intl')
      expect(source).toContain("t('label')")
    }
  })
})
