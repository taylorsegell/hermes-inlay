import { useFormatNumber } from '../../core/format.ts'
import type { MetricsData } from './schema.ts'

type Change = NonNullable<MetricsData['metrics'][number]['change']>

const ARROWS: Record<Change['direction'], string> = { up: 'M6 10V2M2.5 5.5 6 2l3.5 3.5', down: 'M6 2v8M2.5 6.5 6 10l3.5-3.5', flat: 'M2 6h8' }
const WORDS: Record<Change['direction'], string> = { up: 'Up', down: 'Down', flat: 'Flat' }

function ChangeNote({ change }: { change: Change }) {
  return (
    <div className="inlay-change" data-meaning={change.meaning}>
      <svg aria-hidden="true" className="inlay-change-arrow" height="12" viewBox="0 0 12 12" width="12">
        <path d={ARROWS[change.direction]} fill="none" stroke="currentColor" strokeLinecap="round" strokeLinejoin="round" strokeWidth="1.75" />
      </svg>
      <span className="inlay-hidden">{WORDS[change.direction]}: </span>
      <span>{change.value}</span>
    </div>
  )
}

export function Metrics({ data }: { data: MetricsData }) {
  const formatNumber = useFormatNumber()
  return (
    <ul className="inlay-metrics" data-count={data.metrics.length}>
      {data.metrics.map(({ change, currency, format, label, value }, i) => (
        <li className="inlay-metric" key={i}>
          <div className="inlay-metric-label">{label}</div>
          <div className="inlay-metric-value">{typeof value === 'number' ? formatNumber(value, format, currency) : value}</div>
          {change && <ChangeNote change={change} />}
        </li>
      ))}
    </ul>
  )
}
