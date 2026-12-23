import { type ComponentProps, type CSSProperties, useSyncExternalStore } from 'react'
import { NumberStyleContext } from '../core/format.ts'
import { usableAccent } from './accent.ts'
import type { ChoiceStore } from './choices.ts'

/**
 * The root element of a board, carrying the reader's choices: the theme and the spacing as attributes
 * the styles are keyed to, the accent as one variable, and the number format for the blocks inside.
 * It follows the store, so a change reaches a board that is already on screen.
 */
export function LookRoot({ choices, children, ...rest }: { choices: ChoiceStore } & Omit<ComponentProps<'div'>, 'className' | 'style'>) {
  const look = useSyncExternalStore(choices.subscribe, choices.get)
  const accent = usableAccent(look)
  return (
    <div
      {...rest}
      className="inlay"
      data-inlay-spacing={look.spacing}
      data-inlay-theme={look.theme}
      style={accent ? ({ '--inlay-accent': accent } as CSSProperties) : undefined}
    >
      <NumberStyleContext.Provider value={look.numbers}>{children}</NumberStyleContext.Provider>
    </div>
  )
}
