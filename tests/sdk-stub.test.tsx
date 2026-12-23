import { expect, it } from 'vitest'
import { stubContext } from './sdk-stub.tsx'

it('keeps storage as JSON, as Hermes does', () => {
  const { ctx } = stubContext()
  expect(ctx.storage.get('theme', 'default')).toBe('default')
  const value = { name: 'paper', sizes: [1, 2] }
  ctx.storage.set('theme', value)
  expect(ctx.storage.get('theme', null)).toEqual(value)
  expect(ctx.storage.get('theme', null)).not.toBe(value)
  ctx.storage.remove('theme')
  expect(ctx.storage.get('theme', 'default')).toBe('default')
})

it('lists a settings page until it is removed', () => {
  const { ctx, pages } = stubContext()
  const remove = ctx.registerSettingsPage!({ id: 'main', title: 'Hermes Inlay', render: () => null })
  expect(pages.map(page => page.title)).toEqual(['Hermes Inlay'])
  remove()
  expect(pages).toEqual([])
  // Hermes removes a page itself when a plugin stops, so a second removal must leave other pages alone.
  ctx.registerSettingsPage!({ id: 'other', title: 'Other', render: () => null })
  remove()
  expect(pages.map(page => page.title)).toEqual(['Other'])
})
