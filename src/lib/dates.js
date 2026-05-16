import {
  startOfMonth,
  endOfMonth,
  startOfWeek,
  endOfWeek,
  format,
  differenceInCalendarDays,
  getISOWeek,
  getISOWeekYear,
  parseISO,
  isValid,
  addDays
} from 'date-fns'

export const monthKey = (d = new Date()) => format(d, 'yyyy-MM')

export const weekKey = (d = new Date()) =>
  `${getISOWeekYear(d)}-W${String(getISOWeek(d)).padStart(2, '0')}`

export const todayISO = () => format(new Date(), 'yyyy-MM-dd')

export const monthBounds = (d = new Date()) => ({
  start: startOfMonth(d),
  end: endOfMonth(d)
})

export const weekBounds = (d = new Date()) => ({
  start: startOfWeek(d, { weekStartsOn: 1 }),
  end: endOfWeek(d, { weekStartsOn: 1 })
})

export const daysUntil = isoOrDate => {
  const d = typeof isoOrDate === 'string' ? parseISO(isoOrDate) : isoOrDate
  if (!isValid(d)) return Infinity
  return differenceInCalendarDays(d, new Date())
}

export const formatDueDate = iso => {
  const d = typeof iso === 'string' ? parseISO(iso) : iso
  if (!isValid(d)) return ''
  const diff = differenceInCalendarDays(d, new Date())
  if (diff === 0) return 'Today'
  if (diff === 1) return 'Tomorrow'
  if (diff === -1) return 'Yesterday'
  if (diff > 1 && diff < 7) return format(d, 'EEEE')
  return format(d, 'MMM d')
}

export const formatRelative = iso => {
  const d = typeof iso === 'string' ? parseISO(iso) : iso
  if (!isValid(d)) return ''
  const diffMin = Math.round((Date.now() - d.getTime()) / 60000)
  if (diffMin < 1) return 'just now'
  if (diffMin < 60) return `${diffMin}m ago`
  const diffH = Math.round(diffMin / 60)
  if (diffH < 24) return `${diffH}h ago`
  const diffD = Math.round(diffH / 24)
  if (diffD < 7) return `${diffD}d ago`
  return format(d, 'MMM d')
}

export const weeksRemainingInMonth = (d = new Date()) => {
  const end = endOfMonth(d)
  const days = Math.max(1, differenceInCalendarDays(end, d) + 1)
  return Math.max(1, Math.ceil(days / 7))
}

export const billDueDateForMonth = (mKey, dueDay) => {
  // mKey "2026-05", dueDay 1-31
  const [y, m] = mKey.split('-').map(Number)
  // Cap dueDay to last day of month
  const lastDay = new Date(y, m, 0).getDate()
  const day = Math.min(dueDay, lastDay)
  return format(new Date(y, m - 1, day), 'yyyy-MM-dd')
}

export const addDaysISO = (iso, n) => format(addDays(parseISO(iso), n), 'yyyy-MM-dd')
