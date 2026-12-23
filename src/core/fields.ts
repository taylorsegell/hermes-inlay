import * as z from 'zod'

/** Text with at least one visible character. */
export const text = (max: number) => z.string().max(max).regex(/\S/, 'must not be blank')

export const currencyCode = z
  .string()
  .regex(/^[A-Z]{3}$/, 'must be a three-letter code such as USD')
  .describe('Three-letter code such as USD. Required when the format is currency.')

export const numberFormat = z
  .enum(['number', 'currency', 'percent'])
  .describe('How to show numbers. For percent, 12.5 means 12.5%.')
