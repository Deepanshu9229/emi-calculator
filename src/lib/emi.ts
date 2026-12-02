export interface EmiInput {
  principal: number
  annualRate: number
  tenureMonths: number
}

export interface EmiResult {
  monthlyEmi: number
  totalInterest: number
  totalPayment: number
}

/**
 * Computes reducing-balance loan EMI, total payment, and total interest.
 * Values are returned unrounded so display layers control rounding.
 */
export function calculateEmi({
  principal,
  annualRate,
  tenureMonths,
}: EmiInput): EmiResult {
  if (!Number.isFinite(principal) || principal <= 0) {
    throw new RangeError('Principal must be a finite number greater than 0.')
  }
  if (!Number.isFinite(annualRate) || annualRate < 0) {
    throw new RangeError('Annual interest rate must be a finite number >= 0.')
  }
  if (
    !Number.isFinite(tenureMonths) ||
    !Number.isInteger(tenureMonths) ||
    tenureMonths <= 0
  ) {
    throw new RangeError('Tenure must be a positive whole number of months.')
  }

  const monthlyRate = annualRate / 12 / 100

  if (monthlyRate === 0) {
    const monthlyEmi = principal / tenureMonths
    return {
      monthlyEmi,
      totalPayment: principal,
      totalInterest: 0,
    }
  }

  const growthFactor = Math.pow(1 + monthlyRate, tenureMonths)
  const monthlyEmi =
    (principal * monthlyRate * growthFactor) / (growthFactor - 1)
  const totalPayment = monthlyEmi * tenureMonths
  // Clamp tiny IEEE-754 drift below zero so total interest is never negative.
  const totalInterest = Math.max(0, totalPayment - principal)

  return {
    monthlyEmi,
    totalInterest,
    totalPayment,
  }
}
