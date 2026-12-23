// @vitest-environment node
import { readdirSync, readFileSync } from 'node:fs'
import { join } from 'node:path'
import { expect, it } from 'vitest'

const PAGE = readFileSync('docs/theme-variable-map.md', 'utf8')
const TOKENS = readFileSync('src/theme/tokens.css', 'utf8')
const FILES = readdirSync('themes').filter(name => name.endsWith('.json'))

type Theme = { cssVars: Record<'theme' | 'light' | 'dark', Record<string, string>> }
const themes = FILES.map(name => JSON.parse(readFileSync(join('themes', name), 'utf8')) as Theme)

/** The first cell of every row in the table under a heading. */
function firstCells(heading: string) {
  const section = PAGE.split(`## ${heading}\n`)[1]!.split('\n## ')[0]!
  return section.split('\n').filter(line => line.startsWith('| `') || line.startsWith('| The ')).map(line => line.split('|')[1]!)
}

/** Key names in a cell, with "`chart-1` to `chart-5`" spelled out. */
function keysIn(cell: string) {
  const range = /`([a-z-]+-)(\d)` to `[a-z-]+-(\d)`/.exec(cell)
  if (range) return Array.from({ length: Number(range[3]) - Number(range[2]) + 1 }, (_, i) => `${range[1]}${Number(range[2]) + i}`)
  return [...cell.matchAll(/`([^`]+)`/g)].map(found => found[1]!)
}

const mapped = firstCells('Keys that map to a variable').flatMap(keysIn)
const unused = firstCells('Keys left unused').flatMap(keysIn)

it('reads all twelve theme files', () => {
  expect(FILES).toHaveLength(12)
})

it('names every key of every theme file as mapped or as unused, and never as both', () => {
  const keys = new Set(themes.flatMap(theme => Object.values(theme.cssVars).flatMap(set => Object.keys(set))))
  expect([...keys].filter(key => !mapped.includes(key) && !unused.includes(key))).toEqual([])
  expect(mapped.filter(key => unused.includes(key))).toEqual([])
  // `css` is the page rule each file holds beside its three sets.
  expect([...mapped, ...unused].filter(key => !keys.has(key))).toEqual(['css'])
})

it('maps only onto variables that tokens.css defines', () => {
  const names = [...PAGE.matchAll(/`(--inlay-[\w-]+)`/g)].map(found => found[1]!)
  expect(names.length).toBeGreaterThan(20)
  expect([...new Set(names)].filter(name => !TOKENS.includes(`${name}:`))).toEqual([])
})

it('gives every variable in tokens.css a key or a line under "Values the files do not hold"', () => {
  const spelledOut = PAGE.replace(/`(--inlay-[a-z-]+-)(\d)` to `--inlay-[a-z-]+-(\d)`/g, (_, start: string, from: string, to: string) =>
    Array.from({ length: Number(to) - Number(from) + 1 }, (_, i) => `\`${start}${Number(from) + i}\``).join(' ')
  )
  const defined = [...new Set([...TOKENS.matchAll(/^\s*(--inlay-[\w-]+)\s*:/gm)].map(found => found[1]!))]
  expect(defined.filter(name => !spelledOut.includes(`\`${name}\``))).toEqual([])
})

it('has a row for each theme with the values its file holds', () => {
  FILES.forEach((file, i) => {
    const name = file.replace('.json', '')
    const row = PAGE.split('\n').find(line => line.startsWith(`| \`${name}\` |`) && / (sans-serif|monospace) \|/.test(line))
    expect(row, name).toBeDefined()
    const { light } = themes[i]!.cssVars
    for (const key of ['font-sans', 'radius', 'letter-spacing', 'spacing']) expect(row, `${name} ${key}`).toContain(`\`${light[key]}\``)
    expect(PAGE, `${name} shadow`).toContain(`| \`${name}\` | \`${light['shadow-sm']}\` |`)
  })
})
