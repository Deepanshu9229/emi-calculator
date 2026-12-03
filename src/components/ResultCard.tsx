import type { EmiResult } from '../lib/emi.ts'
import { formatInr } from '../lib/format.ts'

export interface ResultCardProps {
  principal: number | null
  tenureMonths: number | null
  result: EmiResult | null
}

const RING_SIZE = 124
const RING_STROKE = 14
const RING_RADIUS = (RING_SIZE - RING_STROKE) / 2
const RING_CIRCUMFERENCE = 2 * Math.PI * RING_RADIUS

function formatTenureSummary(tenureMonths: number): string {
  const monthLabel = tenureMonths === 1 ? '1 month' : `${tenureMonths} months`
  if (tenureMonths < 12) return monthLabel

  const years = Number((tenureMonths / 12).toFixed(1))
  const yearLabel = years === 1 ? '1 year' : `${years} years`
  return `${monthLabel} (${yearLabel})`
}

export function ResultCard({
  principal,
  tenureMonths,
  result,
}: ResultCardProps) {
  if (!result || principal === null || tenureMonths === null) {
    return (
      <section
        className="result-card result-card--empty"
        aria-live="polite"
        aria-label="EMI calculation results"
      >
        <p className="result-empty-title">Enter valid loan details</p>
        <p className="result-empty-copy">
          Fix any highlighted fields to see your monthly EMI, total interest,
          and payment breakdown.
        </p>
      </section>
    )
  }

  const principalPct =
    result.totalPayment > 0
      ? Math.min(100, Math.max(0, (principal / result.totalPayment) * 100))
      : 100
  const interestPct = Math.max(0, 100 - principalPct)
  const principalArc = (principalPct / 100) * RING_CIRCUMFERENCE
  const center = RING_SIZE / 2

  return (
    <section
      className="result-card"
      aria-live="polite"
      aria-label="EMI calculation results"
    >
      <div className="emi-hero">
        <span className="emi-label">Monthly EMI</span>
        <div className="emi-hero-row">
          <strong className="emi-value">{formatInr(result.monthlyEmi)}</strong>
          <span className="emi-subtext">
            for {formatTenureSummary(tenureMonths)}
          </span>
        </div>
      </div>

      <div className="breakdown-layout">
        <div className="donut-wrap">
          <svg
            className="donut-chart"
            width={RING_SIZE}
            height={RING_SIZE}
            viewBox={`0 0 ${RING_SIZE} ${RING_SIZE}`}
            role="img"
            aria-label={`Principal is ${principalPct.toFixed(1)}% and total interest is ${interestPct.toFixed(1)}% of total payment`}
          >
            <circle
              className="donut-ring__interest"
              cx={center}
              cy={center}
              r={RING_RADIUS}
              strokeWidth={RING_STROKE}
            />
            <circle
              className="donut-ring__principal"
              cx={center}
              cy={center}
              r={RING_RADIUS}
              strokeWidth={RING_STROKE}
              strokeDasharray={`${principalArc} ${RING_CIRCUMFERENCE}`}
              transform={`rotate(-90 ${center} ${center})`}
            />
          </svg>
          <div className="donut-center" aria-hidden="true">
            <span className="donut-center__pct">
              {principalPct.toFixed(0)}%
            </span>
            <span className="donut-center__label">Principal</span>
          </div>
        </div>

        <dl className="result-metrics">
          <div className="metric-row">
            <dt>
              <span
                className="legend-dot legend-dot--principal"
                aria-hidden="true"
              />
              Principal ({principalPct.toFixed(1)}%)
            </dt>
            <dd>{formatInr(principal)}</dd>
          </div>
          <div className="metric-row">
            <dt>
              <span
                className="legend-dot legend-dot--interest"
                aria-hidden="true"
              />
              Interest ({interestPct.toFixed(1)}%)
            </dt>
            <dd className="metric-interest">
              {formatInr(result.totalInterest)}
            </dd>
          </div>
          <div className="metric-row metric-row--total">
            <dt>Total payment</dt>
            <dd>{formatInr(result.totalPayment)}</dd>
          </div>
        </dl>
      </div>
    </section>
  )
}
