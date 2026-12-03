import { useId } from 'react'
import { assessAffordability } from '../lib/affordability.ts'
import { formatInr } from '../lib/format.ts'

export interface AffordabilityCheckProps {
  monthlyEmi: number
  monthlyIncome: number | null
  existingEmis?: number
}

function formatRatio(ratioPercent: number): string {
  const rounded =
    ratioPercent >= 100
      ? Math.round(ratioPercent)
      : Number(ratioPercent.toFixed(1))
  return `${rounded}%`
}

export function AffordabilityCheck({
  monthlyEmi,
  monthlyIncome,
  existingEmis = 0,
}: AffordabilityCheckProps) {
  const headingId = useId()

  if (monthlyIncome === null) {
    return (
      <section
        className="affordability-card affordability-card--empty"
        aria-labelledby={headingId}
      >
        <div className="affordability-top">
          <h2 id={headingId}>Affordability check</h2>
          <span className="affordability-hint">Optional</span>
        </div>
        <p className="affordability-guidance">
          Add monthly income to see your EMI-to-income ratio (typical limit:
          under 40%).
        </p>
      </section>
    )
  }

  const assessment = assessAffordability(monthlyEmi, monthlyIncome, existingEmis)
  const barWidth = Math.min(100, Math.max(0, assessment.ratioPercent))
  const hasShortfall = assessment.remainingIncome < 0
  const hasExistingEmis = existingEmis > 0

  return (
    <section
      className="affordability-card"
      aria-labelledby={headingId}
      aria-live="polite"
    >
      <div className="affordability-top">
        <h2 id={headingId}>Affordability check</h2>
        <span
          className={`affordability-badge affordability-badge--${assessment.tier}`}
        >
          <span className="status-dot" aria-hidden="true" />
          {assessment.label}
        </span>
      </div>

      <div className="affordability-metrics">
        <div className="affordability-stat">
          <span className="stat-label">
            {hasExistingEmis ? 'Total EMIs (FOIR)' : 'EMI of income'}
          </span>
          <strong className="stat-value">
            {formatRatio(assessment.ratioPercent)}
          </strong>
        </div>

        <div className="affordability-stat">
          <span className="stat-label">
            {hasShortfall ? 'Monthly shortfall' : 'Remaining / mo'}
          </span>
          <strong
            className={`stat-value ${hasShortfall ? 'stat-value--danger' : ''}`}
          >
            {formatInr(Math.abs(assessment.remainingIncome))}
          </strong>
        </div>
      </div>

      <div
        className="affordability-meter"
        role="img"
        aria-label={`${hasExistingEmis ? 'Combined EMIs are' : 'EMI is'} ${formatRatio(assessment.ratioPercent)} of monthly income, rated ${assessment.label}`}
      >
        <div
          className={`affordability-meter__fill affordability-meter__fill--${assessment.tier}`}
          style={{ width: `${barWidth}%` }}
        />
      </div>

      <p className="affordability-guidance">
        {assessment.guidance}{' '}
        <span className="affordability-limits">
          Typical limits: &lt;40% comfortable · 40–50% stretched · &gt;50% high
          risk (varies by lender).
        </span>
      </p>
    </section>
  )
}
