// @vitest-environment node
import { readdirSync, readFileSync } from 'node:fs'
import { expect, it } from 'vitest'
import { PLUGIN_ID } from '../src/name.ts'

const read = (path: string) => readFileSync(path, 'utf8')
const yaml = (key: string) => new RegExp(`^${key}: (.+)$`, 'm').exec(read('plugin.yaml'))?.[1]

it('every file agrees on the name and version', () => {
  const manifest = JSON.parse(read('dashboard/manifest.json'))
  const pack = JSON.parse(read('package.json'))
  expect([yaml('name'), manifest.name, pack.name, /PLUGIN_ID = "(.+)"/.exec(read('board/store.py'))?.[1]]).toEqual(Array(4).fill(PLUGIN_ID))
  expect([manifest.version, pack.version]).toEqual(Array(2).fill(yaml('version')))
})

it('text uses only the two Hermes inks that stay readable', () => {
  const css = readdirSync('src', { recursive: true, encoding: 'utf8' }).filter(file => file.endsWith('.css'))
  expect(css.length).toBeGreaterThan(2)
  for (const file of css) expect(read(`src/${file}`)).not.toMatch(/--ui-text-(tertiary|quaternary)/)
})
