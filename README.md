# Loan EMI Calculator

A responsive React + TypeScript loan EMI calculator built for the Credit Samadhaan frontend task. Calculates monthly EMI, total interest, total payable, and income affordability (FOIR) with strict input validation and unit-tested financial logic.

**Live Demo:** https://emi-calculator-credit-samadhan.vercel.app

![Loan EMI Calculator demo](docs/demo.gif)

## Features

- **Core EMI breakdown:** Live calculation of monthly EMI, principal, total interest, total payment, and an SVG donut chart showing the principal-to-interest split.
- **Input validation:** Range and format checks on every field with blur-only error display and safe empty states (never renders `NaN`).
- **FOIR affordability check (Credit Samadhaan extra):** Combines the new EMI with optional existing monthly EMIs to estimate total obligation share against monthly income (`< 40%` Comfortable · `40–50%` Stretched · `> 50%` Many lenders may decline — labeled as typical thresholds that vary by lender).
- **Accessible & theme-ready:** Keyboard-friendly controls, explicit `<label>` + `aria-invalid` + `aria-describedby` + `aria-live="polite"` support, and a persistent **Day | Night** toggle.

## Why FOIR Affordability?

Credit Samadhaan helps borrowers become loan-eligible. Knowing the monthly EMI alone isn't enough—lenders evaluate total fixed obligations (existing EMIs + new EMI) against monthly income. Including optional income and existing EMIs lets users see whether a loan fits comfortably before applying.

## Formula & Design Decisions

- **EMI math (`src/lib/emi.ts`):** Uses the standard reducing-balance formula `P * r * (1 + r)^n / ((1 + r)^n - 1)`, where `r = annualRate / 12 / 100` and `n` is tenure in months. Handles `0%` interest directly as `P / n` and keeps values unrounded until display formatting (`Intl.NumberFormat('en-IN')`).
- **Validation (`src/lib/validation.ts`):**
  - **Loan amount:** Required, `₹1,000 – ₹10 crore` (Indian comma formatting like `5,00,000` allowed).
  - **Interest rate:** Required, `0% – 50%`, up to 2 decimal places.
  - **Loan tenure:** Required whole number, `1 – 360 months` or `1 – 30 years` with automatic unit conversion.
  - **Monthly income & existing EMIs:** Optional (`income > 0`, `existing EMIs >= 0`).
- **`type="text"` + `inputMode` instead of `type="number"`:** Avoids browser quirks where `type="number"` accepts `"e"` (scientific notation) and unintentionally changes values on mouse-wheel scroll.
- **Errors on blur (`src/hooks/useLoanForm.ts`):** Errors appear only after leaving a field, while live results hide immediately whenever any field is invalid.

## Run Locally

```bash
npm install
npm run dev      # Start local dev server
npm test         # Run unit tests (31 tests across 4 files)
npm run typecheck
npm run lint
npm run build
```

## Project Structure

```text
src/
├── lib/
│   ├── emi.ts                  # Pure reducing-balance EMI math
│   ├── validation.ts           # Strict parsing & field validation
│   ├── affordability.ts        # FOIR calculation & typical lender tiers
│   ├── format.ts               # INR currency & Indian number formatting
│   └── *.test.ts               # Unit tests (Vitest)
├── hooks/
│   ├── useLoanForm.ts          # Form state, blur errors, comma formatting
│   └── useTheme.ts             # Day/Night mode persistence
└── components/
    ├── LoanForm.tsx            # Accessible loan inputs & unit toggle
    ├── ResultCard.tsx          # EMI summary & SVG donut chart
    └── AffordabilityCheck.tsx  # FOIR status badge, meter, and remaining income
```

## With More Time

- Month-by-month amortization schedule
- Prepayment / part-payment savings simulator
- URL query-string state for sharing calculations
