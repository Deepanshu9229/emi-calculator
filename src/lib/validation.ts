export type TenureUnit = 'months' | 'years'

export interface LoanFormValues {
  amount: string
  annualRate: string
  tenure: string
  tenureUnit: TenureUnit
  monthlyIncome: string
  existingEmis: string
}

export type LoanFormField =
  | 'amount'
  | 'annualRate'
  | 'tenure'
  | 'monthlyIncome'
  | 'existingEmis'

export type LoanFormErrors = Partial<Record<LoanFormField, string>>

export interface ParsedLoanInputs {
  principal: number
  annualRate: number
  tenureMonths: number
  monthlyIncome: number | null
  existingEmis: number
}

export interface LoanFormValidationResult {
  isValid: boolean
  errors: LoanFormErrors
  parsed: ParsedLoanInputs | null
}

export const LOAN_LIMITS = {
  minAmount: 1_000,
  maxAmount: 100_000_000, // ₹10 crore
  minRate: 0,
  maxRate: 50,
  maxRateDecimals: 2,
  minTenureMonths: 1,
  maxTenureMonths: 360,
  minTenureYears: 1,
  maxTenureYears: 30,
} as const

// Matches plain decimal/integer strings (no scientific notation like "1e5").
const STRICT_NUMBER_REGEX = /^-?(?:\d+(?:\.\d+)?|\.\d+)$/

type ParseResult =
  | { ok: true; value: number; cleaned: string }
  | { ok: false; reason: 'empty' | 'invalid' }

/**
 * Parses a user-entered numeric string (allowing Indian/standard commas).
 * Rejects scientific notation ("1e5"), letters, and non-finite magnitudes.
 */
export function parseNumericInput(
  raw: string,
  options: { allowCommas?: boolean } = {},
): ParseResult {
  const trimmed = raw.trim()
  if (trimmed === '') {
    return { ok: false, reason: 'empty' }
  }

  const cleaned = options.allowCommas ? trimmed.replace(/,/g, '') : trimmed
  if (!STRICT_NUMBER_REGEX.test(cleaned)) {
    return { ok: false, reason: 'invalid' }
  }

  const value = Number(cleaned)
  if (!Number.isFinite(value)) {
    return { ok: false, reason: 'invalid' }
  }

  return { ok: true, value, cleaned }
}

export function validateAmount(
  raw: string,
): { value: number; error?: undefined } | { value: null; error: string } {
  const parsed = parseNumericInput(raw, { allowCommas: true })
  if (!parsed.ok) {
    return {
      value: null,
      error:
        parsed.reason === 'empty'
          ? 'Loan amount is required.'
          : 'Enter a valid loan amount.',
    }
  }

  if (parsed.value < LOAN_LIMITS.minAmount) {
    return { value: null, error: 'Minimum loan amount is ₹1,000.' }
  }
  if (parsed.value > LOAN_LIMITS.maxAmount) {
    return {
      value: null,
      error: 'Maximum loan amount is ₹10 crore (₹10,00,00,000).',
    }
  }

  return { value: parsed.value }
}

export function validateAnnualRate(
  raw: string,
): { value: number; error?: undefined } | { value: null; error: string } {
  const parsed = parseNumericInput(raw)
  if (!parsed.ok) {
    return {
      value: null,
      error:
        parsed.reason === 'empty'
          ? 'Interest rate is required.'
          : 'Enter a valid interest rate.',
    }
  }

  if (parsed.value < LOAN_LIMITS.minRate) {
    return { value: null, error: 'Interest rate cannot be negative.' }
  }
  if (parsed.value > LOAN_LIMITS.maxRate) {
    return { value: null, error: 'Interest rate cannot exceed 50%.' }
  }

  const dotIndex = parsed.cleaned.indexOf('.')
  if (
    dotIndex !== -1 &&
    parsed.cleaned.length - dotIndex - 1 > LOAN_LIMITS.maxRateDecimals
  ) {
    return { value: null, error: 'Use up to 2 decimal places.' }
  }

  return { value: parsed.value }
}

export function validateTenure(
  raw: string,
  unit: TenureUnit,
):
  | { value: number; tenureMonths: number; error?: undefined }
  | { value: null; tenureMonths: null; error: string } {
  const parsed = parseNumericInput(raw)
  if (!parsed.ok) {
    return {
      value: null,
      tenureMonths: null,
      error:
        parsed.reason === 'empty'
          ? 'Loan tenure is required.'
          : 'Enter a valid whole number.',
    }
  }

  if (parsed.value <= 0) {
    return {
      value: null,
      tenureMonths: null,
      error:
        unit === 'years'
          ? 'Tenure must be at least 1 year.'
          : 'Tenure must be at least 1 month.',
    }
  }

  if (parsed.cleaned.includes('.') || !Number.isInteger(parsed.value)) {
    return {
      value: null,
      tenureMonths: null,
      error: 'Tenure must be a whole number.',
    }
  }

  const maxValue =
    unit === 'years' ? LOAN_LIMITS.maxTenureYears : LOAN_LIMITS.maxTenureMonths
  if (parsed.value > maxValue) {
    return {
      value: null,
      tenureMonths: null,
      error:
        unit === 'years'
          ? 'Maximum tenure is 30 years (360 months).'
          : 'Maximum tenure is 360 months (30 years).',
    }
  }

  const tenureMonths = unit === 'years' ? parsed.value * 12 : parsed.value
  return { value: parsed.value, tenureMonths }
}

export function validateMonthlyIncome(
  raw: string,
): { value: number | null; error?: undefined } | { value: null; error: string } {
  if (raw.trim() === '') {
    return { value: null }
  }

  const parsed = parseNumericInput(raw, { allowCommas: true })
  if (!parsed.ok) {
    return { value: null, error: 'Enter a valid monthly income.' }
  }

  if (parsed.value <= 0) {
    return { value: null, error: 'Monthly income must be greater than ₹0.' }
  }

  return { value: parsed.value }
}

export function validateExistingEmis(
  raw: string,
): { value: number; error?: undefined } | { value: null; error: string } {
  if (raw.trim() === '') {
    return { value: 0 }
  }

  const parsed = parseNumericInput(raw, { allowCommas: true })
  if (!parsed.ok) {
    return { value: null, error: 'Enter a valid EMI amount.' }
  }

  if (parsed.value < 0) {
    return { value: null, error: 'Existing EMIs cannot be negative.' }
  }

  return { value: parsed.value }
}

export function validateLoanForm(
  values: LoanFormValues,
): LoanFormValidationResult {
  const amountResult = validateAmount(values.amount)
  const rateResult = validateAnnualRate(values.annualRate)
  const tenureResult = validateTenure(values.tenure, values.tenureUnit)
  const incomeResult = validateMonthlyIncome(values.monthlyIncome)
  const existingEmisResult = validateExistingEmis(values.existingEmis)

  const errors: LoanFormErrors = {}
  if (amountResult.error) errors.amount = amountResult.error
  if (rateResult.error) errors.annualRate = rateResult.error
  if (tenureResult.error) errors.tenure = tenureResult.error
  if (incomeResult.error) errors.monthlyIncome = incomeResult.error
  if (existingEmisResult.error) errors.existingEmis = existingEmisResult.error

  if (
    amountResult.error ||
    rateResult.error ||
    tenureResult.error ||
    incomeResult.error ||
    existingEmisResult.error ||
    amountResult.value === null ||
    rateResult.value === null ||
    tenureResult.tenureMonths === null ||
    existingEmisResult.value === null
  ) {
    return { isValid: false, errors, parsed: null }
  }

  return {
    isValid: true,
    errors,
    parsed: {
      principal: amountResult.value,
      annualRate: rateResult.value,
      tenureMonths: tenureResult.tenureMonths,
      monthlyIncome: incomeResult.value,
      existingEmis: existingEmisResult.value,
    },
  }
}
