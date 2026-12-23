// Fails if a source or built file still carries the plugin's old name, and names the file.
// Usage: node scripts/check-names.mjs [folder]. The OpenSpec history and the review notes are left out,
// so past decisions and lists of old folders stay readable.
import { readdirSync, readFileSync } from 'node:fs'
import { join, relative } from 'node:path'
import { fileURLToPath } from 'node:url'

const root = process.argv[2] ?? fileURLToPath(new URL('..', import.meta.url))
const SKIPPED = ['.git', '.worktrees', 'node_modules', '__pycache__', '.pytest_cache', 'coverage', 'openspec', join('docs', 'review')]
// Written in two parts so this file passes its own check.
const OLD = ['-blocks', '_blocks', ' Blocks'].map(end => `hx${end}`)
const pattern = new RegExp(OLD.join('|'), 'i')
const problems = []

function search(folder) {
  for (const entry of readdirSync(folder, { withFileTypes: true })) {
    const path = join(folder, entry.name)
    const name = relative(root, path)
    if (SKIPPED.includes(name) || SKIPPED.includes(entry.name)) continue
    if (entry.isDirectory()) search(path)
    else if (entry.isFile()) {
      const lines = readFileSync(path, 'utf8').split('\n')
      lines.forEach((line, i) => {
        const found = pattern.exec(line)
        if (found) problems.push(`${name}:${i + 1} still says "${found[0]}"`)
      })
    }
  }
}

search(root)
for (const problem of problems) console.error(problem)
if (!problems.length) console.log('No file carries the old name')
process.exit(problems.length ? 1 : 0)
