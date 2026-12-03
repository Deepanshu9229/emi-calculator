import { useId, type ReactNode } from 'react'
import type {
  LoanFormErrors,
  LoanFormField,
  LoanFormValues,
  TenureUnit,
} from '../lib/validation.ts'

export interface LoanFormProps {
  values: LoanFormValues
  visibleErrors: LoanFormErrors
  onFieldChange: (field: LoanFormField, value: string) => void
  onFieldBlur: (field: LoanFormField) => void
  onTenureUnitChange: (unit: TenureUnit) => void
  amountHelper?: ReactNode
}

export function LoanForm({
  values,
  visibleErrors,
  onFieldChange,
  onFieldBlur,
  onTenureUnitChange,
  amountHelper,
}: LoanFormProps) {
  const idPrefix = useId()
  const amountId = `${idPrefix}-amount`
  const amountErrorId = `${idPrefix}-amount-error`
  const rateId = `${idPrefix}-rate`
  const rateErrorId = `${idPrefix}-rate-error`
  const tenureId = `${idPrefix}-tenure`
  const tenureErrorId = `${idPrefix}-tenure-error`
  const incomeId = `${idPrefix}-income`
  const incomeErrorId = `${idPrefix}-income-error`
  const existingEmisId = `${idPrefix}-existing-emis`
  const existingEmisErrorId = `${idPrefix}-existing-emis-error`

  return (
    <form className="loan-form" noValidate onSubmit={(e) => e.preventDefault()}>
      <div className="form-field">
        <div className="field-header">
          <label htmlFor={amountId}>Loan amount</label>
          <span className="field-hint">₹1,000 – ₹10 crore</span>
        </div>
        <div className="input-group">
          <span className="input-affix" aria-hidden="true">
            ₹
          </span>
          <input
            id={amountId}
            name="amount"
            type="text"
            inputMode="decimal"
            autoComplete="off"
            placeholder="5,00,000"
            value={values.amount}
            aria-invalid={Boolean(visibleErrors.amount)}
            aria-describedby={visibleErrors.amount ? amountErrorId : undefined}
            onChange={(e) => onFieldChange('amount', e.target.value)}
            onBlur={() => onFieldBlur('amount')}
          />
        </div>
        {amountHelper}
        {visibleErrors.amount && (
          <p id={amountErrorId} className="field-error" role="alert">
            {visibleErrors.amount}
          </p>
        )}
      </div>

      <div className="form-field">
        <div className="field-header">
          <label htmlFor={rateId}>Interest rate</label>
          <span className="field-hint">0% – 50% per year</span>
        </div>
        <div className="input-group">
          <input
            id={rateId}
            name="annualRate"
            type="text"
            inputMode="decimal"
            autoComplete="off"
            placeholder="12"
            value={values.annualRate}
            aria-invalid={Boolean(visibleErrors.annualRate)}
            aria-describedby={
              visibleErrors.annualRate ? rateErrorId : undefined
            }
            onChange={(e) => onFieldChange('annualRate', e.target.value)}
            onBlur={() => onFieldBlur('annualRate')}
          />
          <span className="input-affix" aria-hidden="true">
            % p.a.
          </span>
        </div>
        {visibleErrors.annualRate && (
          <p id={rateErrorId} className="field-error" role="alert">
            {visibleErrors.annualRate}
          </p>
        )}
      </div>

      <div className="form-field">
        <div className="field-header">
          <label htmlFor={tenureId}>Loan tenure</label>
          <span className="field-hint">
            {values.tenureUnit === 'years' ? '1 – 30 years' : '1 – 360 months'}
          </span>
        </div>
        <div className="tenure-row">
          <div className="input-group">
            <input
              id={tenureId}
              name="tenure"
              type="text"
              inputMode="numeric"
              autoComplete="off"
              placeholder={values.tenureUnit === 'years' ? '5' : '60'}
              value={values.tenure}
              aria-invalid={Boolean(visibleErrors.tenure)}
              aria-describedby={
                visibleErrors.tenure ? tenureErrorId : undefined
              }
              onChange={(e) => onFieldChange('tenure', e.target.value)}
              onBlur={() => onFieldBlur('tenure')}
            />
          </div>
          <div className="unit-toggle" role="group" aria-label="Tenure unit">
            <button
              type="button"
              className={values.tenureUnit === 'months' ? 'active' : ''}
              aria-pressed={values.tenureUnit === 'months'}
              onClick={() => onTenureUnitChange('months')}
            >
              Months
            </button>
            <button
              type="button"
              className={values.tenureUnit === 'years' ? 'active' : ''}
              aria-pressed={values.tenureUnit === 'years'}
              onClick={() => onTenureUnitChange('years')}
            >
              Years
            </button>
          </div>
        </div>
        {visibleErrors.tenure && (
          <p id={tenureErrorId} className="field-error" role="alert">
            {visibleErrors.tenure}
          </p>
        )}
      </div>

      <div className="form-field">
        <div className="field-header">
          <label htmlFor={incomeId}>
            Monthly income <span className="optional-tag">(optional)</span>
          </label>
          <span className="field-hint">For affordability check</span>
        </div>
        <div className="input-group">
          <span className="input-affix" aria-hidden="true">
            ₹
          </span>
          <input
            id={incomeId}
            name="monthlyIncome"
            type="text"
            inputMode="decimal"
            autoComplete="off"
            placeholder="50,000"
            value={values.monthlyIncome}
            aria-invalid={Boolean(visibleErrors.monthlyIncome)}
            aria-describedby={
              visibleErrors.monthlyIncome ? incomeErrorId : undefined
            }
            onChange={(e) => onFieldChange('monthlyIncome', e.target.value)}
            onBlur={() => onFieldBlur('monthlyIncome')}
          />
        </div>
        {visibleErrors.monthlyIncome && (
          <p id={incomeErrorId} className="field-error" role="alert">
            {visibleErrors.monthlyIncome}
          </p>
        )}
      </div>

      <div className="form-field">
        <div className="field-header">
          <label htmlFor={existingEmisId}>
            Existing monthly EMIs{' '}
            <span className="optional-tag">(optional)</span>
          </label>
          <span className="field-hint">Current loan EMIs (FOIR check)</span>
        </div>
        <div className="input-group">
          <span className="input-affix" aria-hidden="true">
            ₹
          </span>
          <input
            id={existingEmisId}
            name="existingEmis"
            type="text"
            inputMode="decimal"
            autoComplete="off"
            placeholder="0"
            value={values.existingEmis}
            aria-invalid={Boolean(visibleErrors.existingEmis)}
            aria-describedby={
              visibleErrors.existingEmis ? existingEmisErrorId : undefined
            }
            onChange={(e) => onFieldChange('existingEmis', e.target.value)}
            onBlur={() => onFieldBlur('existingEmis')}
          />
        </div>
        {visibleErrors.existingEmis && (
          <p id={existingEmisErrorId} className="field-error" role="alert">
            {visibleErrors.existingEmis}
          </p>
        )}
      </div>
    </form>
  )
}
