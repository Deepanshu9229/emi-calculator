import { useCallback, useMemo, useState } from 'react'
import {
  LOAN_LIMITS,
  validateAmount,
  validateExistingEmis,
  validateLoanForm,
  validateMonthlyIncome,
  validateTenure,
  type LoanFormErrors,
  type LoanFormField,
  type LoanFormValues,
  type ParsedLoanInputs,
  type TenureUnit,
} from '../lib/validation.ts'

export type TouchedFields = Record<LoanFormField, boolean>

export const DEFAULT_LOAN_FORM_VALUES: LoanFormValues = {
  amount: '5,00,000',
  annualRate: '12',
  tenure: '60',
  tenureUnit: 'months',
  monthlyIncome: '50,000',
  existingEmis: '',
}

const INITIAL_TOUCHED: TouchedFields = {
  amount: false,
  annualRate: false,
  tenure: false,
  monthlyIncome: false,
  existingEmis: false,
}

const indianNumberFormatter = new Intl.NumberFormat('en-IN', {
  maximumFractionDigits: 2,
})

function formatIndianInput(value: number): string {
  return indianNumberFormatter.format(value)
}

const CURRENCY_VALIDATORS: Partial<
  Record<LoanFormField, (raw: string) => { value: number | null }>
> = {
  amount: validateAmount,
  monthlyIncome: validateMonthlyIncome,
  existingEmis: validateExistingEmis,
}

export interface UseLoanFormResult {
  values: LoanFormValues
  touched: TouchedFields
  errors: LoanFormErrors
  visibleErrors: LoanFormErrors
  isValid: boolean
  parsed: ParsedLoanInputs | null
  setFieldValue: (field: LoanFormField, value: string) => void
  markFieldTouched: (field: LoanFormField) => void
  setTenureUnit: (unit: TenureUnit) => void
  setQuickAmount: (amount: number) => void
  reset: () => void
}

/**
 * Manages loan calculator form state, blur-only error visibility,
 * Indian comma formatting on blur, and live parsed values.
 */
export function useLoanForm(
  initialValues?: Partial<LoanFormValues>,
): UseLoanFormResult {
  const [values, setValues] = useState<LoanFormValues>(() => ({
    ...DEFAULT_LOAN_FORM_VALUES,
    ...initialValues,
  }))
  const [touched, setTouched] = useState<TouchedFields>(INITIAL_TOUCHED)

  const validation = useMemo(() => validateLoanForm(values), [values])

  const visibleErrors = useMemo<LoanFormErrors>(() => {
    const next: LoanFormErrors = {}
    for (const field of Object.keys(INITIAL_TOUCHED) as LoanFormField[]) {
      if (touched[field] && validation.errors[field]) {
        next[field] = validation.errors[field]
      }
    }
    return next
  }, [touched, validation.errors])

  const setFieldValue = useCallback((field: LoanFormField, value: string) => {
    setValues((prev) => ({ ...prev, [field]: value }))
  }, [])

  const markFieldTouched = useCallback((field: LoanFormField) => {
    setTouched((prev) => (prev[field] ? prev : { ...prev, [field]: true }))

    const validator = CURRENCY_VALIDATORS[field]
    if (!validator) return

    setValues((prev) => {
      if (prev[field].trim() === '') return prev
      const result = validator(prev[field])
      if (result.value === null) return prev
      const formatted = formatIndianInput(result.value)
      return formatted === prev[field] ? prev : { ...prev, [field]: formatted }
    })
  }, [])

  const setTenureUnit = useCallback((nextUnit: TenureUnit) => {
    setValues((prev) => {
      if (prev.tenureUnit === nextUnit) return prev

      const currentTenure = validateTenure(prev.tenure, prev.tenureUnit)
      if (currentTenure.value === null) {
        return { ...prev, tenureUnit: nextUnit }
      }

      const converted =
        nextUnit === 'years'
          ? Math.max(
              LOAN_LIMITS.minTenureYears,
              Math.min(
                LOAN_LIMITS.maxTenureYears,
                Math.round(currentTenure.value / 12),
              ),
            )
          : currentTenure.value * 12

      return {
        ...prev,
        tenureUnit: nextUnit,
        tenure: String(converted),
      }
    })
  }, [])

  const setQuickAmount = useCallback((amount: number) => {
    setValues((prev) => ({ ...prev, amount: formatIndianInput(amount) }))
    setTouched((prev) => (prev.amount ? prev : { ...prev, amount: true }))
  }, [])

  const reset = useCallback(() => {
    setValues({ ...DEFAULT_LOAN_FORM_VALUES, ...initialValues })
    setTouched(INITIAL_TOUCHED)
  }, [initialValues])

  return {
    values,
    touched,
    errors: validation.errors,
    visibleErrors,
    isValid: validation.isValid,
    parsed: validation.parsed,
    setFieldValue,
    markFieldTouched,
    setTenureUnit,
    setQuickAmount,
    reset,
  }
}
