export type AffordabilityTier = 'comfortable' | 'stretched' | 'high'

export interface AffordabilityAssessment {
  totalObligations: number
  ratioPercent: number
  tier: AffordabilityTier
  label: string
  guidance: string
  remainingIncome: number
}

/**
 * Evaluates total monthly EMI obligations (FOIR: new EMI + existing EMIs)
 * against typical lender thresholds: under 40% comfortable, 40–50% stretched,
 * over 50% high risk.
 */
export function assessAffordability(
  monthlyEmi: number,
  monthlyIncome: number,
  existingEmis = 0,
): AffordabilityAssessment {
  if (!Number.isFinite(monthlyEmi) || monthlyEmi < 0) {
    throw new RangeError('Monthly EMI must be a finite non-negative number.')
  }
  if (!Number.isFinite(monthlyIncome) || monthlyIncome <= 0) {
    throw new RangeError('Monthly income must be a finite number greater than 0.')
  }
  if (!Number.isFinite(existingEmis) || existingEmis < 0) {
    throw new RangeError('Existing EMIs must be a finite non-negative number.')
  }

  const totalObligations = monthlyEmi + existingEmis
  const ratioPercent = (totalObligations / monthlyIncome) * 100
  const remainingIncome = monthlyIncome - totalObligations

  if (ratioPercent < 40) {
    return {
      totalObligations,
      ratioPercent,
      tier: 'comfortable',
      label: 'Comfortable',
      guidance: 'Fits well within typical monthly EMI comfort limits.',
      remainingIncome,
    }
  }

  if (ratioPercent <= 50) {
    return {
      totalObligations,
      ratioPercent,
      tier: 'stretched',
      label: 'Stretched',
      guidance: 'Leaves tighter room for routine expenses and emergencies.',
      remainingIncome,
    }
  }

  return {
    totalObligations,
    ratioPercent,
    tier: 'high',
    label: 'Many lenders may decline',
    guidance:
      existingEmis > 0
        ? 'Combined EMIs take over half of your income; consider a longer tenure or lower loan amount.'
        : 'EMI takes over half of your income; consider a longer tenure or lower loan amount.',
    remainingIncome,
  }
}
