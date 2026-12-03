const inrFormatter = new Intl.NumberFormat('en-IN', {
  style: 'currency',
  currency: 'INR',
  maximumFractionDigits: 0,
})

const inrPreciseFormatter = new Intl.NumberFormat('en-IN', {
  style: 'currency',
  currency: 'INR',
  maximumFractionDigits: 2,
})

/**
 * Formats an amount in Indian Rupees, rounding to the nearest rupee by default.
 */
export function formatInr(amount: number, decimals: 0 | 2 = 0): string {
  if (!Number.isFinite(amount)) return '—'
  if (decimals === 2) {
    const rounded = Math.round(amount * 100) / 100 || 0
    return inrPreciseFormatter.format(rounded)
  }
  const rounded = Math.round(amount) || 0
  return inrFormatter.format(rounded)
}

function formatScaledUnit(value: number, unit: string): string {
  const clean = Number(value.toFixed(2)).toString()
  return `${clean} ${unit}`
}

/**
 * Formats large Indian rupee figures into readable words (e.g. 500000 -> "5 lakh").
 */
export function formatIndianWords(amount: number): string {
  if (!Number.isFinite(amount) || amount <= 0) return ''

  if (amount >= 10_000_000) {
    return formatScaledUnit(amount / 10_000_000, 'crore')
  }
  if (amount >= 100_000) {
    return formatScaledUnit(amount / 100_000, 'lakh')
  }
  if (amount >= 1_000) {
    return formatScaledUnit(amount / 1_000, 'thousand')
  }

  return `${Math.round(amount)}`
}
