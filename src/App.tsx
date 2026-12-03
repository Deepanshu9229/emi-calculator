import { useMemo } from 'react'
import { AffordabilityCheck } from './components/AffordabilityCheck.tsx'
import { LoanForm } from './components/LoanForm.tsx'
import { ResultCard } from './components/ResultCard.tsx'
import { useLoanForm } from './hooks/useLoanForm.ts'
import { useTheme } from './hooks/useTheme.ts'
import { calculateEmi } from './lib/emi.ts'
import './App.css'

export function App() {
  const { theme, setTheme } = useTheme()
  const {
    values,
    visibleErrors,
    parsed,
    setFieldValue,
    markFieldTouched,
    setTenureUnit,
  } = useLoanForm()

  const emiResult = useMemo(() => {
    if (!parsed) return null
    return calculateEmi({
      principal: parsed.principal,
      annualRate: parsed.annualRate,
      tenureMonths: parsed.tenureMonths,
    })
  }, [parsed])

  const isDark = theme === 'dark'

  return (
    <main className="page">
      <section className="calculator-card" aria-labelledby="calculator-title">
        <header className="calculator-header">
          <div className="header-title-group">
            <span className="brand-mark">Credit Samadhaan</span>
            <h1 id="calculator-title">Loan EMI Calculator</h1>
          </div>

          <div className="header-actions">
            <p className="subtitle">
              Monthly EMI, interest split &amp; FOIR affordability
            </p>
            <div
              className="theme-switch"
              role="group"
              aria-label="Color theme"
            >
              <button
                type="button"
                className={!isDark ? 'active' : ''}
                aria-pressed={!isDark}
                onClick={() => setTheme('light')}
              >
                <svg
                  width="14"
                  height="14"
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="2"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  aria-hidden="true"
                >
                  <circle cx="12" cy="12" r="4" />
                  <path d="M12 2v2M12 20v2M4.93 4.93l1.41 1.41M17.66 17.66l1.41 1.41M2 12h2M20 12h2M6.34 17.66l-1.41 1.41M19.07 4.93l-1.41 1.41" />
                </svg>
                <span>Day</span>
              </button>
              <button
                type="button"
                className={isDark ? 'active' : ''}
                aria-pressed={isDark}
                onClick={() => setTheme('dark')}
              >
                <svg
                  width="14"
                  height="14"
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="2"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  aria-hidden="true"
                >
                  <path d="M12 3a6 6 0 0 0 9 9 9 9 0 1 1-9-9Z" />
                </svg>
                <span>Night</span>
              </button>
            </div>
          </div>
        </header>

        <div className="calculator-body">
          <LoanForm
            values={values}
            visibleErrors={visibleErrors}
            onFieldChange={setFieldValue}
            onFieldBlur={markFieldTouched}
            onTenureUnitChange={setTenureUnit}
          />

          <div className="results-column">
            <ResultCard
              principal={parsed?.principal ?? null}
              tenureMonths={parsed?.tenureMonths ?? null}
              result={emiResult}
            />

            {parsed && emiResult && (
              <AffordabilityCheck
                monthlyEmi={emiResult.monthlyEmi}
                monthlyIncome={parsed.monthlyIncome}
                existingEmis={parsed.existingEmis}
              />
            )}
          </div>
        </div>
      </section>
    </main>
  )
}

export default App
