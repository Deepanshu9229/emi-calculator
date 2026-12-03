import { describe, expect, it } from 'vitest'
import { assessAffordability } from './affordability.ts'

describe('assessAffordability', () => {
  it('marks EMI under 40% of income as Comfortable', () => {
    const result = assessAffordability(11_122, 50_000)

    expect(result.tier).toBe('comfortable')
    expect(result.label).toBe('Comfortable')
    expect(result.totalObligations).toBe(11_122)
    expect(result.ratioPercent).toBeCloseTo(22.244, 2)
    expect(result.remainingIncome).toBe(38_878)
  })

  it('includes existing EMIs in FOIR and remaining income', () => {
    const result = assessAffordability(11_122, 50_000, 10_000)

    expect(result.totalObligations).toBe(21_122)
    expect(result.ratioPercent).toBeCloseTo(42.244, 2)
    expect(result.tier).toBe('stretched')
    expect(result.remainingIncome).toBe(28_878)
  })

  it('marks EMI from 40% through 50% of income as Stretched', () => {
    const atForty = assessAffordability(20_000, 50_000)
    const atFifty = assessAffordability(25_000, 50_000)

    expect(atForty.tier).toBe('stretched')
    expect(atForty.label).toBe('Stretched')
    expect(atFifty.tier).toBe('stretched')
    expect(atFifty.label).toBe('Stretched')
  })

  it('marks EMI over 50% of income as Many lenders may decline', () => {
    const result = assessAffordability(26_000, 50_000)

    expect(result.tier).toBe('high')
    expect(result.label).toBe('Many lenders may decline')
    expect(result.ratioPercent).toBe(52)
    expect(result.remainingIncome).toBe(24_000)
  })

  it('handles total EMIs exceeding monthly income with negative remaining income', () => {
    const result = assessAffordability(45_000, 50_000, 15_000)

    expect(result.tier).toBe('high')
    expect(result.totalObligations).toBe(60_000)
    expect(result.ratioPercent).toBe(120)
    expect(result.remainingIncome).toBe(-10_000)
  })

  it('throws RangeError for invalid EMI, existing EMIs, or non-positive income', () => {
    expect(() => assessAffordability(10_000, 0)).toThrow(RangeError)
    expect(() => assessAffordability(10_000, -5000)).toThrow(RangeError)
    expect(() => assessAffordability(-100, 50_000)).toThrow(RangeError)
    expect(() => assessAffordability(10_000, 50_000, -1)).toThrow(RangeError)
  })
})
