import { readFile } from 'node:fs/promises'
import { fileURLToPath } from 'node:url'

import tailwind from '@tailwindcss/postcss'
import postcss from 'postcss'

const stylesheetPath = fileURLToPath(new URL('../shared-styles.css', import.meta.url))
const stylesheet = await readFile(stylesheetPath, 'utf8')

const sourceResult = await postcss([tailwind()]).process(stylesheet, { from: stylesheetPath })
const sourceGeneratedRoot = postcss.parse(sourceResult.css)

const dropdownTooltipTimingContractClasses = [
  'data-[state=open]:duration-[var(--duration-fast)]',
  'data-[state=closed]:duration-[var(--duration-fast)]',
  'data-[state=open]:ease-[var(--ease-standard)]',
  'data-[state=closed]:ease-[var(--ease-standard)]',
  'motion-reduce:data-[state=open]:!animate-none',
  'motion-reduce:data-[state=closed]:!animate-none',
]

const contractStylesheet = `${stylesheet}

@source inline("${dropdownTooltipTimingContractClasses.join(' ')}");
`

const contractResult = await postcss([tailwind()]).process(contractStylesheet, {
  from: stylesheetPath,
})
const contractGeneratedRoot = postcss.parse(contractResult.css)

const requiredSourceImports = ['@import "tw-animate-css";']
const requiredGeneratedCss = [
  {
    label: 'Radix open-state enter animation',
    className: 'data-[state=open]:animate-in',
    property: 'animation',
    valueStartsWith: 'enter ',
  },
  {
    label: 'Radix closed-state exit animation',
    className: 'data-[state=closed]:animate-out',
    property: 'animation',
    valueStartsWith: 'exit ',
  },
  {
    label: 'Reduced-motion animation reset',
    className: 'motion-reduce:animate-none',
    property: 'animation',
    value: 'none',
    ancestorAtRule: {
      name: 'media',
      paramsIncludes: 'prefers-reduced-motion: reduce',
    },
  },
  {
    label: 'Reduced-motion open-state animation reset',
    className: 'motion-reduce:data-[state=open]:!animate-none',
    property: 'animation',
    value: 'none',
    important: true,
    root: contractGeneratedRoot,
    ancestorAtRule: {
      name: 'media',
      paramsIncludes: 'prefers-reduced-motion: reduce',
    },
  },
  {
    label: 'Reduced-motion closed-state animation reset',
    className: 'motion-reduce:data-[state=closed]:!animate-none',
    property: 'animation',
    value: 'none',
    important: true,
    root: contractGeneratedRoot,
    ancestorAtRule: {
      name: 'media',
      paramsIncludes: 'prefers-reduced-motion: reduce',
    },
  },
  {
    label: 'Reduced-motion transition reset',
    className: 'motion-reduce:transition-none',
    property: 'transition-property',
    value: 'none',
    ancestorAtRule: {
      name: 'media',
      paramsIncludes: 'prefers-reduced-motion: reduce',
    },
  },
  {
    label: 'Dropdown/tooltip open duration animation token',
    className: 'data-[state=open]:duration-[var(--duration-fast)]',
    property: '--tw-duration',
    value: 'var(--duration-fast)',
    root: contractGeneratedRoot,
  },
  {
    label: 'Dropdown/tooltip open duration transition token',
    className: 'data-[state=open]:duration-[var(--duration-fast)]',
    property: 'transition-duration',
    value: 'var(--duration-fast)',
    root: contractGeneratedRoot,
  },
  {
    label: 'Dropdown/tooltip closed duration animation token',
    className: 'data-[state=closed]:duration-[var(--duration-fast)]',
    property: '--tw-duration',
    value: 'var(--duration-fast)',
    root: contractGeneratedRoot,
  },
  {
    label: 'Dropdown/tooltip closed duration transition token',
    className: 'data-[state=closed]:duration-[var(--duration-fast)]',
    property: 'transition-duration',
    value: 'var(--duration-fast)',
    root: contractGeneratedRoot,
  },
  {
    label: 'Dropdown/tooltip open easing animation token',
    className: 'data-[state=open]:ease-[var(--ease-standard)]',
    property: '--tw-ease',
    value: 'var(--ease-standard)',
    root: contractGeneratedRoot,
  },
  {
    label: 'Dropdown/tooltip open easing transition token',
    className: 'data-[state=open]:ease-[var(--ease-standard)]',
    property: 'transition-timing-function',
    value: 'var(--ease-standard)',
    root: contractGeneratedRoot,
  },
  {
    label: 'Dropdown/tooltip closed easing animation token',
    className: 'data-[state=closed]:ease-[var(--ease-standard)]',
    property: '--tw-ease',
    value: 'var(--ease-standard)',
    root: contractGeneratedRoot,
  },
  {
    label: 'Dropdown/tooltip closed easing transition token',
    className: 'data-[state=closed]:ease-[var(--ease-standard)]',
    property: 'transition-timing-function',
    value: 'var(--ease-standard)',
    root: contractGeneratedRoot,
  },
  {
    label: 'Tokenized sheet open duration',
    className: 'data-[state=open]:duration-[var(--duration-normal)]',
    property: '--tw-duration',
    value: 'var(--duration-normal)',
  },
  {
    label: 'Tokenized sheet closed duration',
    className: 'data-[state=closed]:duration-[var(--duration-normal)]',
    property: '--tw-duration',
    value: 'var(--duration-normal)',
  },
  {
    label: 'Tokenized sheet open easing',
    className: 'data-[state=open]:ease-[var(--ease-standard)]',
    property: '--tw-ease',
    value: 'var(--ease-standard)',
  },
  {
    label: 'Tokenized sheet closed easing',
    className: 'data-[state=closed]:ease-[var(--ease-standard)]',
    property: '--tw-ease',
    value: 'var(--ease-standard)',
  },
  {
    label: 'Tooltip/dropdown bottom side slide utility',
    className: 'data-[side=bottom]:slide-in-from-top-1',
    property: '--tw-enter-translate-y',
    value: 'calc(1*var(--spacing)*-1)',
  },
  {
    label: 'Tooltip/dropdown left side slide utility',
    className: 'data-[side=left]:slide-in-from-right-1',
    property: '--tw-enter-translate-x',
    value: 'calc(1*var(--spacing))',
  },
  {
    label: 'Tooltip/dropdown right side slide utility',
    className: 'data-[side=right]:slide-in-from-left-1',
    property: '--tw-enter-translate-x',
    value: 'calc(1*var(--spacing)*-1)',
  },
  {
    label: 'Tooltip/dropdown top side slide utility',
    className: 'data-[side=top]:slide-in-from-bottom-1',
    property: '--tw-enter-translate-y',
    value: 'calc(1*var(--spacing))',
  },
  {
    label: 'Sheet bottom-side enter translation',
    className: 'data-[state=open]:slide-in-from-bottom',
    property: '--tw-enter-translate-y',
    value: '100%',
  },
  {
    label: 'Sheet left-side enter translation',
    className: 'data-[state=open]:slide-in-from-left',
    property: '--tw-enter-translate-x',
    value: '-100%',
  },
  {
    label: 'Sheet right-side enter translation',
    className: 'data-[state=open]:slide-in-from-right',
    property: '--tw-enter-translate-x',
    value: '100%',
  },
  {
    label: 'Sheet top-side enter translation',
    className: 'data-[state=open]:slide-in-from-top',
    property: '--tw-enter-translate-y',
    value: '-100%',
  },
  {
    label: 'Sheet bottom-side exit translation',
    className: 'data-[state=closed]:slide-out-to-bottom',
    property: '--tw-exit-translate-y',
    value: '100%',
  },
  {
    label: 'Sheet left-side exit translation',
    className: 'data-[state=closed]:slide-out-to-left',
    property: '--tw-exit-translate-x',
    value: '-100%',
  },
  {
    label: 'Sheet right-side exit translation',
    className: 'data-[state=closed]:slide-out-to-right',
    property: '--tw-exit-translate-x',
    value: '100%',
  },
  {
    label: 'Sheet top-side exit translation',
    className: 'data-[state=closed]:slide-out-to-top',
    property: '--tw-exit-translate-y',
    value: '-100%',
  },
]

for (const requiredImport of requiredSourceImports) {
  assertContains(stylesheet, requiredImport, `Missing source import: ${requiredImport}`)
}

for (const requirement of requiredGeneratedCss) {
  assertGeneratedDeclaration(requirement)
}

process.stdout.write('Generated Tailwind CSS includes shadcn motion contract utilities.\n')

function assertContains(haystack, needle, message) {
  if (!haystack.includes(needle)) {
    throw new Error(message)
  }
}

function assertGeneratedDeclaration(requirement) {
  const selector = classNameToSelector(requirement.className)
  const root = requirement.root ?? sourceGeneratedRoot
  const rules = findRulesBySelector(root, selector)

  for (const rule of rules) {
    let matched = false

    rule.walkDecls(requirement.property, (declaration) => {
      if (matchesDeclaration(declaration, requirement)) {
        matched = true
      }
    })

    if (matched) {
      return
    }
  }

  throw new Error(
    `Missing generated CSS for ${requirement.label}: ${selector} ${requirement.property}: ${formatExpectedValue(
      requirement,
    )}`,
  )
}

function findRulesBySelector(root, expectedSelector) {
  const rules = []

  root.walkRules((rule) => {
    const selectors = rule.selector.split(',').map((selector) => selector.trim())

    if (selectors.some((selector) => selector.includes(expectedSelector))) {
      rules.push(rule)
    }
  })

  return rules
}

function matchesDeclaration(declaration, requirement) {
  if (
    requirement.ancestorAtRule !== undefined &&
    !hasAncestorAtRule(declaration, requirement.ancestorAtRule)
  ) {
    return false
  }

  const value = normalizeCssValue(declaration.value)

  if (requirement.important !== undefined && declaration.important !== requirement.important) {
    return false
  }

  if (requirement.value !== undefined) {
    return value === normalizeCssValue(requirement.value)
  }

  if (requirement.valueStartsWith !== undefined) {
    return value.startsWith(requirement.valueStartsWith)
  }

  return false
}

function hasAncestorAtRule(node, expectedAtRule) {
  let current = node.parent

  while (current !== undefined) {
    if (
      current.type === 'atrule' &&
      current.name === expectedAtRule.name &&
      normalizeCssValue(current.params).includes(expectedAtRule.paramsIncludes)
    ) {
      return true
    }

    current = current.parent
  }

  return false
}

function classNameToSelector(className) {
  return `.${className.replace(/([!:[\]=()])/g, '\\$1')}`
}

function normalizeCssValue(value) {
  return value
    .replace(/\s+/g, ' ')
    .trim()
    .replace(/\s*([(),*/])\s*/g, '$1')
}

function formatExpectedValue(requirement) {
  return requirement.value ?? `${requirement.valueStartsWith}...`
}
