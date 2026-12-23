import { paragraphs, type TextData } from './schema.ts'

/** Plain text. React writes it as text, so markup in it is shown as written and never runs. */
export function Text({ data }: { data: TextData }) {
  return (
    <div className="inlay-text">
      {paragraphs(data.text).map((paragraph, i) => (
        <p className="inlay-paragraph" key={i}>
          {paragraph}
        </p>
      ))}
    </div>
  )
}
