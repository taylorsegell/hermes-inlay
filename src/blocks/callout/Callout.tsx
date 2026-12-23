import { type CalloutData, TONE_LABELS, type Tone } from './schema.ts'

/** One shape per tone, so the tone is not carried by color alone: a circled i, a circled tick, a triangle and a circled cross. */
const ICONS: Record<Tone, string> = {
  info: 'M8 14.25A6.25 6.25 0 1 0 8 1.75a6.25 6.25 0 0 0 0 12.5ZM8 7.25v3.75M8 5v.01',
  good: 'M8 14.25A6.25 6.25 0 1 0 8 1.75a6.25 6.25 0 0 0 0 12.5ZM5.25 8.25l1.9 1.9 3.6-4',
  warning: 'M8 2.25 14.5 13.5h-13L8 2.25ZM8 6.5v3.25M8 11.6v.01',
  bad: 'M8 14.25A6.25 6.25 0 1 0 8 1.75a6.25 6.25 0 0 0 0 12.5ZM5.9 5.9l4.2 4.2M10.1 5.9l-4.2 4.2'
}

/** The block draws its own title, so that the tone is read before it and the title sits beside the icon. */
export function Callout({ data }: { data: CalloutData }) {
  const { message, title, tone } = data
  return (
    <div className="inlay-callout" data-tone={tone} role="note">
      <svg aria-hidden="true" className="inlay-callout-icon" height="16" viewBox="0 0 16 16" width="16">
        <path d={ICONS[tone]} fill="none" stroke="currentColor" strokeLinecap="round" strokeLinejoin="round" strokeWidth="1.5" />
      </svg>
      <div className="inlay-callout-body">
        <span className="inlay-hidden">{TONE_LABELS[tone]}: </span>
        {title && <div className="inlay-callout-title">{title}</div>}
        <div className="inlay-callout-message">{message}</div>
      </div>
    </div>
  )
}
