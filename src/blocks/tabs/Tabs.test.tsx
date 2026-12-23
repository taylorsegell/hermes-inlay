import { cleanup, render, screen, within } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { afterEach, describe, expect, it } from 'vitest'
import written from '../../../schema/blocks.json'
import { BlockFrame } from '../../core/BlockFrame.tsx'
import { checkBoard } from '../../core/board.ts'
import { tabs } from './index.ts'
import styles from './tabs.css'

afterEach(cleanup)

const one = (label: string) => ({ type: 'metrics', metrics: [{ label, value: 1 }] })
const tab = (label: string) => ({ label, blocks: [one(`In ${label}`)] })
const LABELS = ['Overview', 'Revenue', 'Customers', 'Support', 'Forecast', 'Settings']
const of = (count: number) => LABELS.slice(0, count).map(tab)
const board = (block: object) => checkBoard({ blocks: [{ type: 'tabs', ...block }] })
const draw = (block: object) => render(<BlockFrame block={board(block).blocks[0]!} />)

const all = () => screen.getAllByRole('tab')
const selected = () => all().filter(node => node.getAttribute('aria-selected') === 'true').map(node => node.textContent)
/** Hidden panels stay in the page, so they are looked for among the hidden too. */
const panels = () => screen.getAllByRole('tabpanel', { hidden: true })
const shown = () => panels().filter(panel => !panel.hidden).map(panel => panel.textContent)
const focused = () => document.activeElement?.textContent

it('is a container of the plugin with one list of children in each tab', () => {
  expect(tabs.slots).toEqual(['tabs[].blocks'])
  expect(tabs.Component).toBeDefined()
  expect(written.slots.tabs).toEqual(['tabs[].blocks'])
  expect(written.blocks.tabs.properties.tabs).toMatchObject({ minItems: 2, maxItems: 6 })
})

describe('switching', () => {
  it('starts on the first tab', () => {
    draw({ tabs: of(3) })
    expect(all().map(node => node.textContent)).toEqual(['Overview', 'Revenue', 'Customers'])
    expect(selected()).toEqual(['Overview'])
    expect(shown()).toEqual(['In Overview1'])
  })

  it('shows the second panel and hides the first when the second tab is chosen', async () => {
    draw({ tabs: of(3) })
    await userEvent.click(screen.getByRole('tab', { name: 'Revenue' }))
    expect(selected()).toEqual(['Revenue'])
    expect(shown()).toEqual(['In Revenue1'])
    expect(panels()[0]!.hidden).toBe(true)
    await userEvent.click(screen.getByRole('tab', { name: 'Overview' }))
    expect(shown()).toEqual(['In Overview1'])
  })

  it('keeps every panel in the page, so a hidden block keeps its state', async () => {
    draw({ tabs: of(3) })
    const before = panels()
    expect(before).toHaveLength(3)
    expect(before.map(panel => panel.textContent)).toEqual(['In Overview1', 'In Revenue1', 'In Customers1'])
    await userEvent.click(screen.getByRole('tab', { name: 'Customers' }))
    // The same elements, not new ones.
    expect(panels()).toEqual(before)
  })

  it('ties each tab to its panel, and names the panel by its tab', () => {
    draw({ tabs: of(2) })
    expect(screen.getByRole('tablist')).toBeTruthy()
    all().forEach((node, i) => {
      expect(node.getAttribute('aria-controls')).toBe(panels()[i]!.id)
      expect(panels()[i]!.getAttribute('aria-labelledby')).toBe(node.id)
    })
    expect(screen.getByRole('tabpanel', { name: 'Overview' })).toBe(panels()[0])
  })

  it('gives two tabs blocks on one board their own tabs and panels', async () => {
    const { blocks } = checkBoard({ blocks: [{ type: 'tabs', tabs: of(2) }, { type: 'tabs', tabs: of(2) }] })
    render(
      <>
        <BlockFrame block={blocks[0]!} />
        <BlockFrame block={blocks[1]!} />
      </>
    )
    const ids = [...all(), ...panels()].map(node => node.id)
    expect(new Set(ids).size).toBe(8)
    await userEvent.click(all()[3]!)
    expect(selected()).toEqual(['Overview', 'Revenue'])
  })

  it('shows an optional title above the tabs', () => {
    draw({ title: 'Plans', tabs: of(2) })
    expect(screen.getByRole('heading', { level: 4 }).textContent).toBe('Plans')
  })
})

describe('by keyboard', () => {
  it('selects the second tab with the right arrow, and says so', async () => {
    draw({ tabs: of(3) })
    await userEvent.tab()
    expect(focused()).toBe('Overview')
    await userEvent.keyboard('{ArrowRight}')
    expect(focused()).toBe('Revenue')
    expect(screen.getByRole('tab', { name: 'Revenue', selected: true })).toBeTruthy()
    expect(selected()).toEqual(['Revenue'])
    expect(shown()).toEqual(['In Revenue1'])
  })

  it('moves back with the left arrow, and round the ends', async () => {
    draw({ tabs: of(3) })
    await userEvent.tab()
    await userEvent.keyboard('{ArrowRight}{ArrowRight}')
    expect(selected()).toEqual(['Customers'])
    await userEvent.keyboard('{ArrowLeft}')
    expect(selected()).toEqual(['Revenue'])
    expect(focused()).toBe('Revenue')
    await userEvent.keyboard('{ArrowRight}{ArrowRight}')
    expect(selected()).toEqual(['Overview'])
    await userEvent.keyboard('{ArrowLeft}')
    expect(selected()).toEqual(['Customers'])
    expect(shown()).toEqual(['In Customers1'])
  })

  it('reaches the last tab with End and the first with Home', async () => {
    draw({ tabs: of(6) })
    await userEvent.tab()
    await userEvent.keyboard('{End}')
    expect(selected()).toEqual(['Settings'])
    expect(focused()).toBe('Settings')
    expect(shown()).toEqual(['In Settings1'])
    await userEvent.keyboard('{Home}')
    expect(selected()).toEqual(['Overview'])
    expect(focused()).toBe('Overview')
    expect(shown()).toEqual(['In Overview1'])
  })

  it('makes the tab row one stop, so the Tab key moves from the chosen tab into the visible panel', async () => {
    draw({ tabs: of(3) })
    expect(all().map(node => node.tabIndex)).toEqual([0, -1, -1])
    await userEvent.tab()
    await userEvent.keyboard('{ArrowRight}')
    expect(all().map(node => node.tabIndex)).toEqual([-1, 0, -1])
    await userEvent.tab()
    expect(document.activeElement).toBe(panels()[1])
    expect(panels()[1]!.hidden).toBe(false)
    // And back out to the chosen tab, not the first one.
    await userEvent.tab({ shift: true })
    expect(focused()).toBe('Revenue')
  })

  it('leaves other keys, and arrows held with a modifier, alone', async () => {
    draw({ tabs: of(3) })
    await userEvent.tab()
    await userEvent.keyboard('{ArrowDown}a{Control>}{ArrowRight}{/Control}{Alt>}{ArrowRight}{/Alt}')
    expect(selected()).toEqual(['Overview'])
  })

  it('reaches every panel of six by the keyboard alone', async () => {
    draw({ tabs: of(6) })
    await userEvent.tab()
    const seen = [...shown()]
    for (let i = 1; i < 6; i++) {
      await userEvent.keyboard('{ArrowRight}')
      seen.push(...shown())
    }
    expect(seen).toEqual(LABELS.map(label => `In ${label}1`))
  })
})

describe('labels', () => {
  it('refuses two tabs with the same label, and names it', () => {
    expect(board({ tabs: [tab('Plan'), tab('Cost'), tab('Plan')] }).problems).toEqual([
      { block: 1, field: 'tabs[2].label', message: 'repeats the label "Plan". Give each tab its own label.' }
    ])
  })

  it('names every repeat', () => {
    expect(board({ tabs: [tab('A'), tab('A'), tab('B'), tab('B'), tab('A')] }).problems.map(problem => problem.field)).toEqual([
      'tabs[1].label',
      'tabs[3].label',
      'tabs[4].label'
    ])
  })

  it('draws a problem in place of tabs with a repeated label', () => {
    draw({ tabs: [tab('Plan'), tab('Plan')] })
    expect(screen.getByRole('alert').textContent).toContain('repeats the label "Plan"')
    expect(screen.queryByRole('tablist')).toBeNull()
  })

  it('needs a label of up to 40 characters on every tab', () => {
    expect(board({ tabs: [tab('A'), { blocks: [one('B')] }] }).problems).toEqual([{ block: 1, field: 'tabs[1].label', message: 'is missing' }])
    expect(board({ tabs: [tab('A'), tab(' ')] }).problems).toEqual([{ block: 1, field: 'tabs[1].label', message: 'must not be blank' }])
    expect(board({ tabs: [tab('A'), tab('b'.repeat(40))] }).problems).toEqual([])
    expect(board({ tabs: [tab('A'), tab('b'.repeat(41))] }).problems.map(problem => problem.field)).toEqual(['tabs[1].label'])
  })

  it('shows markup in a label as written', () => {
    draw({ tabs: [tab('<b>Plan</b>'), tab('Cost')] })
    expect(screen.getByRole('tab', { name: '<b>Plan</b>' })).toBeTruthy()
    expect(document.querySelector('b')).toBeNull()
  })
})

describe('two to six tabs', () => {
  it.each([2, 6])('accepts %i tabs', count => {
    expect(board({ tabs: of(count) }).problems).toEqual([])
  })

  it('refuses one tab and seven, and states the limit', () => {
    expect(board({ tabs: of(1) }).problems).toEqual([{ block: 1, field: 'tabs', message: 'needs at least 2 items' }])
    expect(board({ tabs: [...of(6), tab('Seventh')] }).problems).toEqual([{ block: 1, field: 'tabs', message: 'has more than the limit of 6 items' }])
  })

  it('refuses a tab with no blocks, and names it', () => {
    expect(board({ tabs: [tab('A'), { label: 'B', blocks: [] }] }).problems).toEqual([{ block: 1, field: 'tabs[1].blocks', message: 'needs at least 1 items' }])
  })

  it('reports a bad block in a hidden tab under the path to it, and draws the problem inside that panel', () => {
    const bad = { tabs: [tab('A'), { label: 'B', blocks: [{ type: 'metrics' }] }] }
    expect(board(bad).problems).toEqual([{ block: 1, field: 'tabs[1].blocks[0].metrics', message: 'is missing' }])
    draw(bad)
    expect(within(panels()[1]!).getByRole('alert', { hidden: true }).textContent).toContain('metrics is missing')
    expect(shown()).toEqual(['In A1'])
  })
})

// Six tabs in a real 390px column are measured in a browser, in tests/layout-browser.test.ts.
describe('styles', () => {
  it('scrolls the tab row inside the block, and never wraps or shrinks a tab', () => {
    expect(styles).toMatch(/\.inlay-tab-row \{[^}]*display: flex;[^}]*min-width: 0;[^}]*overflow-x: auto;/)
    expect(styles).toMatch(/\.inlay-tab \{[^}]*flex: none;[^}]*white-space: nowrap;/)
  })

  it('marks the chosen tab by weight and underline, and shows keyboard focus', () => {
    expect(styles).toMatch(/\.inlay-tab\[aria-selected='true'\] \{[^}]*border-bottom-color: var\(--inlay-accent\);[^}]*font-weight: var\(--inlay-weight-strong\);/)
    expect(styles).toMatch(/\.inlay-tab:focus-visible \{[^}]*outline: [^;]*var\(--inlay-focus\);/)
    expect(styles).toMatch(/\.inlay-tab-panel:focus-visible \{[^}]*outline: [^;]*var\(--inlay-focus\);/)
  })

  it('hides a panel that is not chosen', () => {
    expect(styles).toMatch(/\.inlay-tab-panel\[hidden\] \{\s*display: none;/)
  })

  it('moves only by the motion variable, which reduced motion switches off for the whole board', () => {
    const moving = [...styles.matchAll(/(?:transition|animation)[^;]*;/g)].map(found => found[0])
    expect(moving).toHaveLength(1)
    expect(moving[0]!.match(/var\(--inlay-motion\)/g)).toHaveLength(3)
  })
})
