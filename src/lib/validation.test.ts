import { describe, expect, it } from 'vitest'
import {
  parseNumericInput,
  validateAmount,
  validateAnnualRate,
  validateExistingEmis,
  validateLoanForm,
  validateMonthlyIncome,
  validateTenure,
} from './validation.ts'

describe('parseNumericInput', () => {
  it('parses comma-formatted Indian numbers like "5,00,000"', () => {
    const result = parseNumericInput('5,00,000', { allowCommas: true })
    expect(result).toEqual({ ok: true, value: 500_000, cleaned: '500000' })
  })

  it('rejects empty strings, letters, and scientific notation', () => {
    expect(parseNumericInput('   ')).toEqual({ ok: false, reason: 'empty' })
    expect(parseNumericInput('abc')).toEqual({ ok: false, reason: 'invalid' })
    expect(parseNumericInput('1e5')).toEqual({ ok: false, reason: 'invalid' })
  })
})

describe('validateAmount', () => {
  it('accepts amounts between ₹1,000 and ₹10 crore including commas', () => {
    expect(validateAmount('1000')).toEqual({ value: 1_000 })
    expect(validateAmount('5,00,000')).toEqual({ value: 500_000 })
    expect(validateAmount('10,00,00,000')).toEqual({ value: 100_000_000 })
  })

  it('rejects empty, negative, letters, below min, and above max', () => {
    expect(validateAmount('').error).toBeDefined()
    expect(validateAmount('-5000').error).toBeDefined()
    expect(validateAmount('five lakh').error).toBeDefined()
    expect(validateAmount('999').error).toBeDefined()
    expect(validateAmount('100000001').error).toBeDefined()
  })
})

describe('validateAnnualRate', () => {
  it('accepts 0–50% with up to 2 decimal places', () => {
    expect(validateAnnualRate('0')).toEqual({ value: 0 })
    expect(validateAnnualRate('12.75')).toEqual({ value: 12.75 })
    expect(validateAnnualRate('50')).toEqual({ value: 50 })
  })

  it('rejects empty, negative, letters, > 50%, and > 2 decimal places', () => {
    expect(validateAnnualRate('').error).toBeDefined()
    expect(validateAnnualRate('-1').error).toBeDefined()
    expect(validateAnnualRate('abc').error).toBeDefined()
    expect(validateAnnualRate('50.01').error).toBeDefined()
    expect(validateAnnualRate('10.125').error).toBeDefined()
  })
})

describe('validateTenure', () => {
  it('validates whole months (1–360) and years (1–30)', () => {
    expect(validateTenure('1', 'months')).toEqual({
      value: 1,
      tenureMonths: 1,
    })
    expect(validateTenure('360', 'months')).toEqual({
      value: 360,
      tenureMonths: 360,
    })
    expect(validateTenure('5', 'years')).toEqual({
      value: 5,
      tenureMonths: 60,
    })
    expect(validateTenure('30', 'years')).toEqual({
      value: 30,
      tenureMonths: 360,
    })
  })

  it('rejects empty, zero, negative, letters, decimals, and above max', () => {
    expect(validateTenure('', 'months').error).toBeDefined()
    expect(validateTenure('0', 'months').error).toBeDefined()
    expect(validateTenure('-12', 'months').error).toBeDefined()
    expect(validateTenure('abc', 'months').error).toBeDefined()
    expect(validateTenure('12.5', 'months').error).toBeDefined()
    expect(validateTenure('2.5', 'years').error).toBeDefined()
    expect(validateTenure('361', 'months').error).toBeDefined()
    expect(validateTenure('31', 'years').error).toBeDefined()
  })
})

describe('validateMonthlyIncome', () => {
  it('allows empty optional income and valid positive numbers with commas', () => {
    expect(validateMonthlyIncome('')).toEqual({ value: null })
    expect(validateMonthlyIncome('50,000')).toEqual({ value: 50_000 })
  })

  it('rejects zero, negative, or non-numeric income when filled', () => {
    expect(validateMonthlyIncome('0').error).toBeDefined()
    expect(validateMonthlyIncome('-25000').error).toBeDefined()
    expect(validateMonthlyIncome('abc').error).toBeDefined()
  })
})

describe('validateExistingEmis', () => {
  it('defaults blank to 0 and accepts zero or positive comma-formatted EMIs', () => {
    expect(validateExistingEmis('')).toEqual({ value: 0 })
    expect(validateExistingEmis('0')).toEqual({ value: 0 })
    expect(validateExistingEmis('5,000')).toEqual({ value: 5_000 })
  })

  it('rejects negative or non-numeric existing EMIs', () => {
    expect(validateExistingEmis('-500').error).toBeDefined()
    expect(validateExistingEmis('abc').error).toBeDefined()
  })
})

describe('validateLoanForm', () => {
  it('returns parsed numeric values when all fields are valid', () => {
    const result = validateLoanForm({
      amount: '5,00,000',
      annualRate: '12',
      tenure: '5',
      tenureUnit: 'years',
      monthlyIncome: '50,000',
      existingEmis: '4,000',
    })

    expect(result).toEqual({
      isValid: true,
      errors: {},
      parsed: {
        principal: 500_000,
        annualRate: 12,
        tenureMonths: 60,
        monthlyIncome: 50_000,
        existingEmis: 4_000,
      },
    })
  })

  it('returns isValid: false and parsed: null when any field has an error', () => {
    const result = validateLoanForm({
      amount: '500',
      annualRate: '12',
      tenure: '60',
      tenureUnit: 'months',
      monthlyIncome: '',
      existingEmis: '',
    })

    expect(result.isValid).toBe(false)
    expect(result.parsed).toBeNull()
    expect(result.errors.amount).toBeDefined()
  })
})
