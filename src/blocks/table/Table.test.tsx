import { cleanup, render, screen, within } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { afterEach, describe, expect, it } from 'vitest'
import { BlockFrame } from '../../core/BlockFrame.tsx'
import { checkBoard } from '../../core/board.ts'
import { formatCell, sortRows } from './cells.ts'
import type { Column, TableData } from './schema.ts'
import { Table } from './Table.tsx'

afterEach(cleanup)

const COLUMNS: Column[] = [
  { key: 'name', label: 'Name', type: 'text' },
  { key: 'units', label: 'Units', type: 'number' },
  { key: 'amount', label: 'Amount', type: 'currency', currency: 'USD' },
  { key: 'share', label: 'Share', type: 'percent' },
  { key: 'due', label: 'Due', type: 'date' }
]
const DASH = '–No value'

const draw = (rows: TableData['rows'], columns = COLUMNS) => render(<Table data={{ type: 'table', columns, rows }} />)
/** The text of every body row, cell by cell. */
const body = () => screen.getAllByRole('row').slice(1).map(row => [...row.children].map(cell => cell.textContent))
/** The first column from top to bottom. */
const names = () => body().map(([first]) => first)
const header = (label: string) => screen.getByRole('columnheader', { name: label })
const sortButton = (label: string) => within(header(label)).getByRole('button')

describe('columns', () => {
  it('formats every column type', () => {
    draw([{ name: 'Northwind', units: 1234.567, amount: 18400, share: 12.5, due: '2027-01-15' }])
    expect(body()).toEqual([['Northwind', '1,234.57', '$18,400', '12.5%', 'Jan 15, 2027']])
    expect(formatCell(COLUMNS[2]!, 1200.5)).toBe('$1,200.50')
    expect(formatCell(COLUMNS[3]!, -3.1)).toBe('-3.1%')
    expect(formatCell(COLUMNS[0]!, 2026)).toBe('2026')
    expect(formatCell(COLUMNS[4]!, '2026-12-31')).toBe('Dec 31, 2026')
  })

  it('aligns number-like columns to the end and the others to the start', () => {
    draw([{ name: 'Northwind', units: 1, amount: 2, share: 3, due: '2027-01-15' }])
    const aligned = (cells: Element[]) => cells.map(cell => cell.getAttribute('data-align'))
    expect(aligned(screen.getAllByRole('columnheader'))).toEqual(['start', 'end', 'end', 'end', 'start'])
    expect(aligned([...screen.getAllByRole('row')[1]!.children])).toEqual(['start', 'end', 'end', 'end', 'start'])
  })

  it('names each column and each row for a screen reader', () => {
    draw([{ name: 'Northwind', units: 1 }])
    expect(screen.getAllByRole('columnheader').map(cell => cell.textContent)).toEqual(['Name', 'Units', 'Amount', 'Share', 'Due'])
    expect(screen.getByRole('rowheader').textContent).toBe('Northwind')
  })

  it('shows a dash, read as no value, for null, a key the row lacks and blank text', () => {
    draw([{ name: ' ', units: null, share: null, due: null }])
    expect(body()).toEqual([[DASH, DASH, DASH, DASH, DASH]])
    const cell = screen.getAllByRole('cell')[0]!
    expect(cell.querySelector('[aria-hidden="true"]')!.textContent).toBe('–')
    expect(within(cell).getByText('No value')).toBeTruthy()
  })

  it('keeps a real zero, which is not a missing value', () => {
    draw([{ name: 'A', units: 0, amount: 0, share: 0 }])
    expect(body()[0]!.slice(1, 4)).toEqual(['0', '$0', '0%'])
  })

  it('shows markup as ordinary text', () => {
    draw([{ name: '<img src=x>' }], [{ key: 'name', label: '<b>Name</b>', type: 'text' }])
    expect(screen.getByText('<b>Name</b>')).toBeTruthy()
    expect(screen.getByText('<img src=x>')).toBeTruthy()
    expect(document.querySelector('b, img')).toBeNull()
  })

  it('draws one column and a hundred rows', () => {
    draw(Array.from({ length: 100 }, (_, i) => ({ name: `Row ${i}` })), [COLUMNS[0]!])
    expect(screen.getAllByRole('columnheader')).toHaveLength(1)
    expect(names()).toHaveLength(100)
  })

  it('says there is nothing to show when the table has no rows', () => {
    const { blocks } = checkBoard({ blocks: [{ type: 'table', columns: COLUMNS, rows: [] }] })
    render(<BlockFrame block={blocks[0]!} />)
    expect(screen.getByText('There is nothing to show here yet.')).toBeTruthy()
    expect(screen.queryByRole('table')).toBeNull()
    expect(screen.queryByRole('alert')).toBeNull()
  })
})

describe('sorting', () => {
  const ROWS: TableData['rows'] = [
    { name: 'beta', units: 20, amount: 9200, share: -3.1, due: '2027-03-01' },
    { name: 'Alpha', units: 100, amount: 100, share: 12.5, due: '2026-12-31' },
    { name: 'delta', units: null, amount: null, share: null, due: null },
    { name: 'gamma 10', units: 3, amount: 18400, share: 8, due: '2027-01-15' },
    { name: 'gamma 9', units: 3, amount: 18400.5, share: 0 }
  ]

  it('starts in the order the rows were given, with no column marked', () => {
    draw(ROWS)
    expect(names()).toEqual(['beta', 'Alpha', 'delta', 'gamma 10', 'gamma 9'])
    expect(screen.getAllByRole('columnheader').map(cell => cell.getAttribute('aria-sort'))).toEqual(Array(5).fill('none'))
    expect(screen.getByRole('status').textContent).toBe('')
    expect(document.querySelector('.inlay-table-arrow path')).toBeNull()
  })

  it('orders a currency column by amount, not by its text, and reverses on the second click', async () => {
    const user = userEvent.setup()
    draw(ROWS)
    await user.click(sortButton('Amount'))
    // As text, "$100" would sort after "$18,400".
    expect(body().map(row => row[2])).toEqual(['$100', '$9,200', '$18,400', '$18,400.50', DASH])
    await user.click(sortButton('Amount'))
    expect(body().map(row => row[2])).toEqual(['$18,400.50', '$18,400', '$9,200', '$100', DASH])
    await user.click(sortButton('Amount'))
    expect(body().map(row => row[2])).toEqual(['$100', '$9,200', '$18,400', '$18,400.50', DASH])
  })

  it.each([
    ['Name', ['Alpha', 'beta', 'delta', 'gamma 9', 'gamma 10']],
    ['Units', ['gamma 10', 'gamma 9', 'beta', 'Alpha', 'delta']],
    ['Share', ['beta', 'gamma 9', 'gamma 10', 'Alpha', 'delta']],
    ['Due', ['Alpha', 'gamma 10', 'beta', 'delta', 'gamma 9']]
  ])('orders the %s column by its values', async (label, expected) => {
    const user = userEvent.setup()
    draw(ROWS)
    await user.click(sortButton(label))
    expect(names()).toEqual(expected)
  })

  it('keeps rows with no value last in both directions', async () => {
    const user = userEvent.setup()
    draw(ROWS)
    await user.click(sortButton('Due'))
    expect(names().slice(-2)).toEqual(['delta', 'gamma 9'])
    await user.click(sortButton('Due'))
    expect(names()).toEqual(['beta', 'gamma 10', 'Alpha', 'delta', 'gamma 9'])
  })

  it('shows and announces the direction', async () => {
    const user = userEvent.setup()
    draw(ROWS)
    await user.click(sortButton('Amount'))
    expect(header('Amount').getAttribute('aria-sort')).toBe('ascending')
    expect(header('Name').getAttribute('aria-sort')).toBe('none')
    expect(screen.getByRole('status').textContent).toBe('Sorted by Amount, ascending')
    expect(header('Amount').querySelector('.inlay-table-arrow')!.getAttribute('data-direction')).toBe('ascending')
    expect(document.querySelectorAll('.inlay-table-arrow path')).toHaveLength(1)

    await user.click(sortButton('Amount'))
    expect(header('Amount').getAttribute('aria-sort')).toBe('descending')
    expect(screen.getByRole('status').textContent).toBe('Sorted by Amount, descending')
    expect(header('Amount').querySelector('.inlay-table-arrow')!.getAttribute('data-direction')).toBe('descending')

    // Another column starts again from ascending, and the first one is no longer marked.
    await user.click(sortButton('Units'))
    expect(header('Amount').getAttribute('aria-sort')).toBe('none')
    expect(header('Units').getAttribute('aria-sort')).toBe('ascending')
    expect(screen.getByRole('status').textContent).toBe('Sorted by Units, ascending')
  })

  it('sorts from the keyboard with Enter and Space', async () => {
    const user = userEvent.setup()
    draw(ROWS)
    await user.tab()
    expect(document.activeElement).toBe(screen.getByRole('region'))
    await user.tab()
    expect(document.activeElement).toBe(sortButton('Name'))
    await user.tab()
    await user.tab()
    expect(document.activeElement).toBe(sortButton('Amount'))
    await user.keyboard('{Enter}')
    expect(names()).toEqual(['Alpha', 'beta', 'gamma 10', 'gamma 9', 'delta'])
    expect(header('Amount').getAttribute('aria-sort')).toBe('ascending')
    await user.keyboard(' ')
    expect(names()).toEqual(['gamma 9', 'gamma 10', 'beta', 'Alpha', 'delta'])
    expect(screen.getByRole('status').textContent).toBe('Sorted by Amount, descending')
    // Focus stays on the heading that was used.
    expect(document.activeElement).toBe(sortButton('Amount'))
  })

  it('leaves the given rows alone and keeps ties in their given order', () => {
    const rows = [{ k: 2, n: 'a' }, { k: 1, n: 'b' }, { k: null, n: 'c' }, { k: 2, n: 'd' }, { n: 'e' }, { k: 1, n: 'f' }]
    const column: Column = { key: 'k', label: 'K', type: 'number' }
    const before = JSON.stringify(rows)
    expect(sortRows(rows, column, 'ascending').map(row => row.n)).toEqual(['b', 'f', 'a', 'd', 'c', 'e'])
    expect(sortRows(rows, column, 'descending').map(row => row.n)).toEqual(['a', 'd', 'b', 'f', 'c', 'e'])
    expect(JSON.stringify(rows)).toBe(before)
  })
})

describe('wide tables', () => {
  it('puts the table in a region the keyboard can reach and scroll, named after the table', () => {
    render(<Table data={{ type: 'table', title: 'Top accounts', columns: COLUMNS, rows: [{ name: 'A' }] }} />)
    const region = screen.getByRole('region', { name: 'Top accounts' })
    expect(region.tabIndex).toBe(0)
    expect(region.classList.contains('inlay-table-scroll')).toBe(true)
    expect(within(region).getByRole('table')).toBeTruthy()
  })
})
