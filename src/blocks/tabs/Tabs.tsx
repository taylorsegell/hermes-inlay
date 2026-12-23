import { type KeyboardEvent, type ReactNode, useId, useRef, useState } from 'react'
import type { TabsData } from './schema.ts'

/**
 * Tabs built by hand, following the usual keyboard pattern: the tab row is one stop for the Tab key,
 * the arrow keys move between tabs and choose as they go, Home and End reach the ends, and the Tab
 * key then moves into the panel. Every panel stays in the page and the others are hidden, so a block
 * inside a hidden panel keeps its state.
 */
export function Tabs({ data, slot }: { data: TabsData; slot: (name: string) => ReactNode }) {
  const id = useId()
  const [chosen, setChosen] = useState(0)
  const row = useRef<HTMLDivElement>(null)
  const last = data.tabs.length - 1
  const active = Math.min(chosen, last)

  const onKeyDown = (event: KeyboardEvent) => {
    // In a page that reads right to left the tabs run the other way, and so do the arrows.
    const forward = row.current && getComputedStyle(row.current).direction === 'rtl' ? 'ArrowLeft' : 'ArrowRight'
    const back = forward === 'ArrowLeft' ? 'ArrowRight' : 'ArrowLeft'
    const next = { [forward]: active === last ? 0 : active + 1, [back]: active === 0 ? last : active - 1, Home: 0, End: last }[event.key]
    if (next === undefined || event.altKey || event.ctrlKey || event.metaKey) return
    event.preventDefault()
    setChosen(next)
    // Focus follows the choice, and the browser scrolls the tab row to show it.
    row.current?.querySelectorAll<HTMLElement>('[role="tab"]')[next]?.focus()
  }

  return (
    <div className="inlay-tabs">
      <div className="inlay-tab-row" onKeyDown={onKeyDown} ref={row} role="tablist">
        {data.tabs.map(({ label }, i) => (
          <button
            aria-controls={`${id}-panel-${i}`}
            aria-selected={i === active}
            className="inlay-tab"
            id={`${id}-tab-${i}`}
            key={i}
            onClick={() => setChosen(i)}
            role="tab"
            tabIndex={i === active ? 0 : -1}
            type="button"
          >
            {label}
          </button>
        ))}
      </div>
      {data.tabs.map((_, i) => (
        <div
          aria-labelledby={`${id}-tab-${i}`}
          className="inlay-tab-panel"
          hidden={i !== active}
          id={`${id}-panel-${i}`}
          key={i}
          role="tabpanel"
          tabIndex={0}
        >
          {slot(`tabs[${i}].blocks`)}
        </div>
      ))}
    </div>
  )
}
