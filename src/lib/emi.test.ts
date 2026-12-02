import { describe, expect, it } from 'vitest'
import { calculateEmi } from './emi.ts'

describe('calculateEmi', () => {
  it('calculates ₹5,00,000 at 10% for 60 months', () => {
    const result = calculateEmi({
      principal: 500_000,
      annualRate: 10,
      tenureMonths: 60,
    })

    expect(Math.round(result.monthlyEmi)).toBe(10_624)
    expect(Math.round(result.totalInterest)).toBe(137_411)
    expect(Math.round(result.totalPayment)).toBe(637_411)
  })

  it('calculates ₹5,00,000 at 12% for 60 months', () => {
    const result = calculateEmi({
      principal: 500_000,
      annualRate: 12,
      tenureMonths: 60,
    })

    expect(Math.round(result.monthlyEmi)).toBe(11_122)
    expect(Math.round(result.totalInterest)).toBe(167_333)
    expect(Math.round(result.totalPayment)).toBe(667_333)
  })

  it('calculates ₹5,00,000 at 14% for 60 months', () => {
    const result = calculateEmi({
      principal: 500_000,
      annualRate: 14,
      tenureMonths: 60,
    })

    expect(Math.round(result.monthlyEmi)).toBe(11_634)
    expect(Math.round(result.totalInterest)).toBe(198_048)
    expect(Math.round(result.totalPayment)).toBe(698_048)
  })

  it('handles 0% interest rate cleanly without division by zero', () => {
    const result = calculateEmi({
      principal: 120_000,
      annualRate: 0,
      tenureMonths: 12,
    })

    expect(result.monthlyEmi).toBe(10_000)
    expect(result.totalInterest).toBe(0)
    expect(result.totalPayment).toBe(120_000)
  })

  it('returns zero interest and exact principal total at 0% for non-divisible tenure', () => {
    const result = calculateEmi({
      principal: 100_000,
      annualRate: 0,
      tenureMonths: 7,
    })

    expect(result.monthlyEmi).toBeCloseTo(14_285.714, 3)
    expect(result.totalInterest).toBe(0)
    expect(result.totalPayment).toBe(100_000)
  })

  it('supports decimal interest rates and maximum bounds accurately', () => {
    const result = calculateEmi({
      principal: 100_000_000,
      annualRate: 8.75,
      tenureMonths: 360,
    })

    expect(Number.isFinite(result.monthlyEmi)).toBe(true)
    expect(Math.round(result.monthlyEmi)).toBe(786_700)
    expect(result.totalPayment).toBeCloseTo(
      100_000_000 + result.totalInterest,
      5,
    )
  })

  it('throws RangeError for invalid inputs', () => {
    expect(() =>
      calculateEmi({ principal: 0, annualRate: 10, tenureMonths: 12 }),
    ).toThrow(RangeError)
    expect(() =>
      calculateEmi({ principal: -50_000, annualRate: 10, tenureMonths: 12 }),
    ).toThrow(RangeError)
    expect(() =>
      calculateEmi({ principal: 100_000, annualRate: -1, tenureMonths: 12 }),
    ).toThrow(RangeError)
    expect(() =>
      calculateEmi({ principal: 100_000, annualRate: 10, tenureMonths: 0 }),
    ).toThrow(RangeError)
    expect(() =>
      calculateEmi({ principal: 100_000, annualRate: 10, tenureMonths: 12.5 }),
    ).toThrow(RangeError)
    expect(() =>
      calculateEmi({ principal: Number.NaN, annualRate: 10, tenureMonths: 12 }),
    ).toThrow(RangeError)
  })
})
