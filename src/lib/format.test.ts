import { describe, expect, it } from 'vitest'
import { formatIndianWords, formatInr } from './format.ts'

describe('formatInr', () => {
  it('formats numbers in Indian Rupee grouping rounded to nearest rupee', () => {
    expect(formatInr(11_122.22)).toBe('₹11,122')
    expect(formatInr(167_333.43)).toBe('₹1,67,333')
    expect(formatInr(667_333.43)).toBe('₹6,67,333')
    expect(formatInr(500_000)).toBe('₹5,00,000')
    expect(formatInr(-0)).toBe('₹0')
  })

  it('returns fallback dash for non-finite values', () => {
    expect(formatInr(Number.NaN)).toBe('—')
    expect(formatInr(Number.POSITIVE_INFINITY)).toBe('—')
  })
})

describe('formatIndianWords', () => {
  it('converts rupee values into thousand, lakh, and crore labels', () => {
    expect(formatIndianWords(50_000)).toBe('50 thousand')
    expect(formatIndianWords(500_000)).toBe('5 lakh')
    expect(formatIndianWords(1_250_000)).toBe('12.5 lakh')
    expect(formatIndianWords(10_000_000)).toBe('1 crore')
    expect(formatIndianWords(100_000_000)).toBe('10 crore')
  })

  it('returns empty string for zero, negative, or invalid numbers', () => {
    expect(formatIndianWords(0)).toBe('')
    expect(formatIndianWords(-5000)).toBe('')
    expect(formatIndianWords(Number.NaN)).toBe('')
  })
})
