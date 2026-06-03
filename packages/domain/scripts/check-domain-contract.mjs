import { readdir, readFile } from 'node:fs/promises'
import { extname, join, relative } from 'node:path'

const packageRoot = new URL('..', import.meta.url).pathname
const sourceRoot = join(packageRoot, 'src')
const packageJsonPath = join(packageRoot, 'package.json')
const checkedExtensions = new Set(['.ts', '.tsx', '.js', '.mjs', '.css'])

const forbiddenSourcePatterns = [
  {
    label: 'React import',
    pattern: /\b(?:from|import)\s+(?:[^'"]*\s+from\s+)?['"]react(?:-dom)?(?:\/[^'"]*)?['"]/,
  },
  {
    label: 'Next.js import',
    pattern: /\b(?:from|import)\s+(?:[^'"]*\s+from\s+)?['"]next(?:\/[^'"]*)?['"]/,
  },
  {
    label: 'next-intl import',
    pattern: /\b(?:from|import)\s+(?:[^'"]*\s+from\s+)?['"]next-intl(?:\/[^'"]*)?['"]/,
  },
  {
    label: 'server-only import',
    pattern: /\b(?:from|import)\s+(?:[^'"]*\s+from\s+)?['"]server-only['"]/,
  },
  {
    label: 'presentation package import',
    pattern: /\b(?:from|import)\s+(?:[^'"]*\s+from\s+)?['"]@repo\/(?:ui|kit|web)(?:\/[^'"]*)?['"]/,
  },
  {
    label: 'app alias import',
    pattern: /\b(?:from|import)\s+(?:[^'"]*\s+from\s+)?['"]@\/[^'"]*['"]/,
  },
  {
    label: 'apps directory import',
    pattern: /\b(?:from|import)\s+(?:[^'"]*\s+from\s+)?['"](?:[^'"]*\/)?apps\/[^'"]*['"]/,
  },
  {
    label: 'tRPC import',
    pattern: /\b(?:from|import)\s+(?:[^'"]*\s+from\s+)?['"][^'"]*(?:trpc|tRPC)[^'"]*['"]/,
  },
  {
    label: 'database or Prisma import',
    pattern:
      /\b(?:from|import)\s+(?:[^'"]*\s+from\s+)?['"][^'"]*(?:\/database\/|\/db\/|\/prisma\/|database|prisma)[^'"]*['"]/,
  },
  {
    label: 'CSS import',
    pattern: /\bimport\s+(?:[^'"]*\s+from\s+)?['"][^'"]*\.css['"]/,
  },
  {
    label: 'Tailwind import',
    pattern:
      /\b(?:from|import)\s+(?:[^'"]*\s+from\s+)?['"](?:tailwindcss|@repo\/tailwind-config)(?:\/[^'"]*)?['"]/,
  },
]

const forbiddenRuntimeDependencies = new Set([
  '@repo/kit',
  '@repo/ui',
  '@repo/web',
  '@trpc/server',
  'next',
  'next-intl',
  'react',
  'react-dom',
  'server-only',
  'tailwindcss',
])

const walk = async (directory) => {
  const entries = await readdir(directory, { withFileTypes: true })
  const files = await Promise.all(
    entries.map(async (entry) => {
      const fullPath = join(directory, entry.name)

      if (entry.isDirectory()) {
        return walk(fullPath)
      }

      return checkedExtensions.has(extname(entry.name)) ? [fullPath] : []
    }),
  )

  return files.flat()
}

const sourceViolations = []

for (const filePath of await walk(sourceRoot)) {
  const contents = await readFile(filePath, 'utf8')

  for (const rule of forbiddenSourcePatterns) {
    if (rule.pattern.test(contents)) {
      sourceViolations.push(`${relative(packageRoot, filePath)}: ${rule.label}`)
    }
  }
}

const packageJson = JSON.parse(await readFile(packageJsonPath, 'utf8'))
const runtimeDependencyNames = Object.keys(packageJson.dependencies ?? {})
const dependencyViolations = runtimeDependencyNames
  .filter((dependencyName) => forbiddenRuntimeDependencies.has(dependencyName))
  .map((dependencyName) => `package.json: forbidden runtime dependency ${dependencyName}`)

const violations = [...sourceViolations, ...dependencyViolations]

if (violations.length > 0) {
  process.stderr.write(`Domain contract failed:\n${violations.join('\n')}\n`)
  process.exitCode = 1
}
