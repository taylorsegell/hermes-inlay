import { spawnSync } from 'node:child_process'
import { cpSync, mkdtempSync, readdirSync, readFileSync, writeFileSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import type { PluginContribution, TranscriptDirectiveProps } from '@hermes/plugin-sdk'
import { cleanup, render, waitFor } from '@testing-library/react'
import type { ReactNode } from 'react'
import { afterEach, describe, expect, it, vi } from 'vitest'
import { parseColor } from '../scripts/lib/css-color.mjs'
import { readTheme } from '../scripts/lib/theme-css.mjs'
import { BLOCKS } from '../src/core/registry.ts'
import plugin from '../src/plugin.tsx'
import { THEMES } from '../src/theme/themes.ts'
import { stubContext } from './sdk-stub.tsx'

const NAMED = THEMES.filter(id => id !== 'hermes')
const FOLDER = join('src', 'theme', 'themes')
const TOKENS = readFileSync('src/theme/tokens.css', 'utf8')
const DEFINED = new Set([...TOKENS.matchAll(/^\s*(--inlay-[\w-]+)\s*:/gm)].map(found => found[1]!))
const theme = (id: string) => readTheme(readFileSync(join(FOLDER, `${id}.css`), 'utf8'))
const page = document.documentElement

afterEach(() => {
  cleanup()
  document.head.replaceChildren()
  page.removeAttribute('data-hermes-mode')
  page.removeAttribute('style')
})

/** A copy of the project's theme sources, scripts and generated files, to change without touching the real ones. */
function copy() {
  const folder = mkdtempSync(join(tmpdir(), 'inlay-themes-'))
  for (const part of ['themes', FOLDER, join('docs', 'theme-adjustments.md')]) cpSync(part, join(folder, part), { recursive: true })
  return folder
}
const build = (folder: string, ...extra: string[]) => spawnSync('node', ['scripts/build-themes.mjs', folder, ...extra], { encoding: 'utf8' })

describe('the generated theme files', () => {
  it('has one source file and one generated file for every named theme, and no others', () => {
    const sources = readdirSync('themes').filter(name => name.endsWith('.json')).map(name => name.replace('.json', ''))
    const generated = readdirSync(FOLDER).filter(name => name.endsWith('.css')).map(name => name.replace('.css', ''))
    expect(sources.sort()).toEqual([...NAMED].sort())
    expect(generated.sort()).toEqual([...NAMED].sort())
  })

  it('match what the script writes from the sources', () => {
    const { status, stderr, stdout } = build('.', '--check')
    expect(stderr).toBe('')
    expect(status).toBe(0)
    expect(stdout).toContain(`Up to date: ${NAMED.length} themes`)
  })

  it('fails and names the theme when a generated file was edited by hand', () => {
    const folder = copy()
    const file = join(folder, FOLDER, 'mono.css')
    writeFileSync(file, readFileSync(file, 'utf8').replace('--inlay-corner: 0rem', '--inlay-corner: 1rem'))
    const { status, stderr } = build(folder, '--check')
    expect(status).toBe(1)
    expect(stderr.trim()).toBe(`mono: ${join(FOLDER, 'mono.css')} is out of date. Run npm run themes.`)
  })

  it('fails and names the theme when a source file changed after the last run', () => {
    const folder = copy()
    const file = join(folder, 'themes', 'graphite.json')
    writeFileSync(file, readFileSync(file, 'utf8').replaceAll('"radius": "0.35rem"', '"radius": "0.4rem"'))
    const { status, stderr } = build(folder, '--check')
    expect(status).toBe(1)
    expect(stderr.trim()).toBe(`graphite: ${join(FOLDER, 'graphite.css')} is out of date. Run npm run themes.`)
  })

  it('fails when the adjustments page was edited by hand', () => {
    const folder = copy()
    const file = join(folder, 'docs', 'theme-adjustments.md')
    writeFileSync(file, readFileSync(file, 'utf8').replace('| `lavender` | light |', '| `lavender` | dark |'))
    expect(build(folder, '--check').stderr).toContain('the adjustments page: docs/theme-adjustments.md is out of date')
  })

  it('pass the contrast check in every theme and mode, with no named theme missing', () => {
    const { status, stderr, stdout } = spawnSync('node', ['scripts/check-contrast.mjs', '--all'], { encoding: 'utf8' })
    expect(stderr).toBe('')
    expect(status).toBe(0)
    expect(stdout).toContain(`Text and colors pass in ${THEMES.length} themes, light and dark`)
    for (const id of THEMES) for (const mode of ['light', 'dark']) expect(stdout).toContain(`${id} ${mode}: lowest contrast`)
  })

  it.each(NAMED)('%s sets only variables that tokens.css defines, and every color a board shows', id => {
    const { light, dark } = theme(id)
    expect([...Object.keys(light), ...Object.keys(dark)].filter(name => !DEFINED.has(name))).toEqual([])
    const colors = ['surface', 'ink', 'ink-soft', 'line', 'line-strong', 'hover', 'accent', 'good', 'warn', 'bad', ...[1, 2, 3, 4, 5, 6, 7, 8].map(n => `series-${n}`)]
    for (const name of colors) {
      expect(() => parseColor(light[`--inlay-${name}`]!), `${id} light ${name}`).not.toThrow()
      // The dark rule holds only what differs, and every color differs between the modes or is set in light.
      expect(() => parseColor(dark[`--inlay-${name}`] ?? light[`--inlay-${name}`]!), `${id} dark ${name}`).not.toThrow()
    }
    // A named theme takes no color from Hermes.
    expect(JSON.stringify([light, dark])).not.toContain('--ui-')
  })

  it.each(NAMED)('%s names no font to fetch and no address', id => {
    const css = readFileSync(join(FOLDER, `${id}.css`), 'utf8')
    expect(css).not.toMatch(/url\(|@import|@font-face|https?:/)
    const source = JSON.parse(readFileSync(join('themes', `${id}.json`), 'utf8')) as { cssVars: Record<string, Record<string, string>> }
    const named = ['light', 'dark'].flatMap(mode => ['font-sans', 'font-mono', 'font-serif'].map(key => source.cssVars[mode]![key]!.split(',')[0]!.trim()))
    // System fonts a stack may name are left out: the rest are web fonts, which must not be asked for.
    const web = [...new Set(named)].filter(name => !/^(ui-|system-ui|Menlo|monospace|sans-serif|serif|Georgia|Courier New)/.test(name))
    for (const font of web) expect(css, `${id} names ${font}`).not.toContain(font)
  })
})

describe('the adjustments page', () => {
  const rows = readFileSync('docs/theme-adjustments.md', 'utf8')
    .split('\n')
    .filter(line => /^\| `[a-z-]+` \| (light|dark) \|/.test(line))
    .map(line => line.split('|').map(cell => cell.trim().replaceAll('`', '')))
    .map(([, id, mode, names, before, after, on, from, to, needed]) => ({ id: id!, mode: mode as 'light' | 'dark', names: names!.split(', '), before: before!, after: after!, on, from: Number(from), to: Number(to), needed: Number(needed) }))
  const parts = (color: string) => /^oklch\(([\d.]+) ([\d.]+) ([\d.]+)\)$/.exec(color)!.slice(1)
  const SOURCE: Record<string, string> = {
    '--inlay-ink': 'card-foreground',
    '--inlay-ink-soft': 'muted-foreground',
    '--inlay-accent': 'primary',
    '--inlay-bad': 'destructive',
    '--inlay-hover': 'accent',
    ...Object.fromEntries([1, 2, 3, 4, 5].map(n => [`--inlay-series-${n}`, `chart-${n}`]))
  }
  const sourceOf = (id: string) => (JSON.parse(readFileSync(join('themes', `${id}.json`), 'utf8')) as { cssVars: Record<string, Record<string, string>> }).cssVars

  it('lists changes, and every one moved only the lightness', () => {
    expect(rows.length).toBeGreaterThan(10)
    for (const row of rows) {
      const [before, after] = [parts(row.before), parts(row.after)]
      expect(after.slice(1), `${row.id} ${row.mode} ${row.names}`).toEqual(before.slice(1))
      expect(after[0]).not.toBe(before[0])
      expect(row.from).toBeLessThan(row.needed)
      expect(row.to).toBeGreaterThanOrEqual(row.needed)
    }
  })

  it('gives the source value as "before" and the shipped value as "after"', () => {
    for (const row of rows) {
      const shipped = theme(row.id)
      for (const name of row.names) {
        expect(sourceOf(row.id)[row.mode]![SOURCE[name]!], `${row.id} ${row.mode} ${name} before`).toBe(row.before)
        const value = row.mode === 'dark' ? (shipped.dark[name] ?? shipped.light[name]) : shipped.light[name]
        expect(value, `${row.id} ${row.mode} ${name} after`).toBe(row.after)
      }
    }
  })

  it('lists every shipped color that differs from its source, so nothing changed without a row', () => {
    const listed = new Set(rows.flatMap(row => row.names.map(name => `${row.id} ${row.mode} ${name}`)))
    const differing: string[] = []
    for (const id of NAMED) {
      const shipped = theme(id)
      for (const mode of ['light', 'dark'] as const) {
        const values = mode === 'dark' ? { ...shipped.light, ...shipped.dark } : shipped.light
        for (const [name, key] of Object.entries({ ...SOURCE, '--inlay-surface': 'card', '--inlay-line': 'border', '--inlay-line-strong': 'border' })) {
          if (values[name] !== sourceOf(id)[mode]![key]) differing.push(`${id} ${mode} ${name}`)
        }
      }
    }
    expect(differing.sort()).toEqual([...listed].sort())
  })
})

describe('every block in every theme and mode', () => {
  const ID = 'a'.repeat(24)
  const drawable = BLOCKS.filter(block => block.Component)
  const FIXED_COLOR = /#[0-9a-f]{3,8}\b|\b(rgba?|hsla?|hwb|lab|lch|oklab|oklch)\(/i

  /** The real plugin with its real styles, one board holding every block that has a drawing. */
  async function draw(id: string, mode: 'light' | 'dark') {
    const contributions: PluginContribution[] = []
    const { ctx, stop } = stubContext({
      registerMany: list => (contributions.push(...list), () => {}),
      rest: (async () => ({ title: 'Invented board', blocks: drawable.map(block => block.sample) })) as never
    })
    ctx.storage.set('look', { theme: id })
    page.setAttribute('data-hermes-mode', mode)
    // Stands in for the surface color Hermes sets on its page, which the Hermes theme reads.
    page.style.setProperty('--ui-widget-surface-background', '#fafafa')
    plugin.register(ctx)
    const directive = contributions[0]!.data as { render: (props: TranscriptDirectiveProps) => ReactNode }
    const errors = vi.spyOn(console, 'error').mockImplementation(() => {})
    const { container } = render(<>{directive.render({ attrs: { id: ID }, sessionId: null, source: '', streaming: false })}</>)
    // A container's children are blocks too, so there can be more blocks on the board than samples.
    await waitFor(() => {
      expect(container.querySelector('[aria-busy="true"]')).toBeNull()
      expect(container.querySelectorAll('.inlay-block').length).toBeGreaterThanOrEqual(drawable.length)
    })
    const board = container.querySelector<HTMLElement>('.inlay')!
    const logged = errors.mock.calls.length
    errors.mockRestore()
    return { board, logged, stop }
  }

  it('covers every block the plugin has, and each one has a drawing', () => {
    expect(drawable.map(block => block.type).sort()).toEqual(['actions', 'callout', 'chart', 'choice', 'columns', 'form', 'metrics', 'section', 'table', 'tabs', 'text'])
    expect(drawable.length).toBe(BLOCKS.length)
  })

  it.each(THEMES.flatMap(id => [[id, 'light'] as const, [id, 'dark'] as const]))('%s %s draws every block', async (id, mode) => {
    const { board, logged, stop } = await draw(id, mode)
    expect(board.dataset.inlayTheme).toBe(id)
    // Every block is on the board, the ones inside a container included.
    for (const { type } of drawable) expect(board.querySelector(`.inlay-block > .inlay-${type}`), type).not.toBeNull()
    // No block fell back to its error state, and React reported nothing.
    expect(board.querySelector('.inlay-problem')).toBeNull()
    expect(logged).toBe(0)
    // No part of a block carries a fixed color of its own: color only arrives through the variables.
    for (const node of board.querySelectorAll<HTMLElement>('*')) {
      for (const attribute of ['style', 'fill', 'stroke', 'color', 'bgcolor']) {
        expect(node.getAttribute(attribute) ?? '', `${node.className} ${attribute}`).not.toMatch(FIXED_COLOR)
      }
    }
    // The board takes the theme's own values for that mode. The Hermes theme sets none.
    const value = (name: string) => getComputedStyle(board).getPropertyValue(name).trim()
    if (id === 'hermes') expect(value('--inlay-surface')).toBe('#fafafa')
    else {
      const { light, dark } = theme(id)
      const expected = mode === 'dark' ? { ...light, ...dark } : light
      for (const name of ['--inlay-surface', '--inlay-ink', '--inlay-accent', '--inlay-series-1', '--inlay-corner']) {
        expect(value(name), `${id} ${mode} ${name}`).toBe(expected[name])
      }
    }
    stop()
  })

  it('keeps every block file free of fixed values, so the themes above reach all of a block', () => {
    const { status, stderr } = spawnSync('node', ['scripts/check-styles.mjs'], { encoding: 'utf8' })
    expect(stderr).toBe('')
    expect(status).toBe(0)
  })
})
