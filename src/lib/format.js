export const money = n => {
  const v = Number(n) || 0
  return `$${Math.round(v).toLocaleString('en-US')}`
}

export const moneyExact = n => {
  const v = Number(n) || 0
  return `$${v.toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`
}

export const pct = (a, b) => (b > 0 ? Math.round((a / b) * 100) : 0)

export const ordinal = n => {
  const s = ['th', 'st', 'nd', 'rd']
  const v = n % 100
  return n + (s[(v - 20) % 10] || s[v] || s[0])
}
