const KEYWORDS = {
  eating_out: [
    'date night', 'eat out', 'ate out',
    'tacos', 'taco', 'dinner', 'lunch', 'breakfast', 'brunch',
    'restaurant', 'sushi', 'pizza', 'burger', 'ramen', 'thai',
    'chipotle', 'shake shack', 'in-n-out', 'takeout', 'doordash', 'uber eats'
  ],
  coffee: ['starbucks', 'coffee', 'latte', 'espresso', 'cappuccino', 'cafe', 'drip'],
  groceries: [
    'groceries', 'grocery', 'hmart', 'h mart', 'costco',
    'trader joe', 'trader joes', 'trader', 'safeway',
    'kroger', 'whole foods', 'sprouts', 'market'
  ],
  gas: ['gas', 'shell', 'chevron', 'fuel', 'exxon', 'arco', '76'],
  household: ['target', 'ikea', 'amazon', 'household', 'home depot', 'lowes'],
  baby_family: ['baby', 'diaper', 'formula', 'kids', 'daycare', 'preschool'],
  church: ['church', 'tithe', 'offering', 'giving']
}

// Order categories so multi-word phrases match before single-word ones inside
// the same category. Across categories, "eating_out" wins over generic matches
// when both apply (e.g., "lunch at Trader Joe's" — see test for this edge case
// if you ever add one; today we match in declaration order).
const CATEGORY_ORDER = ['eating_out', 'coffee', 'groceries', 'gas', 'household', 'baby_family', 'church']

export function parseQuickAdd(text) {
  if (!text || typeof text !== 'string') return null
  const trimmed = text.trim()
  if (!trimmed) return null

  const numMatch = trimmed.match(/\$?\s*(\d+(?:\.\d{1,2})?)/)
  if (!numMatch) return null
  const amount = parseFloat(numMatch[1])
  if (!isFinite(amount) || amount <= 0) return null

  const lower = trimmed.toLowerCase()
  let category = 'misc'
  let matched = null
  outer: for (const cat of CATEGORY_ORDER) {
    for (const word of KEYWORDS[cat]) {
      if (lower.includes(word)) {
        category = cat
        matched = word
        break outer
      }
    }
  }

  // Strip the matched number and category keyword from the note.
  let note = trimmed.replace(numMatch[0], ' ')
  note = note.replace(/\$/g, ' ')
  if (matched) {
    const escaped = matched.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')
    note = note.replace(new RegExp(escaped, 'gi'), ' ')
  }
  note = note.replace(/\s+/g, ' ').trim()

  return { amount, category, note: note || null }
}

export const CATEGORY_LABELS = {
  eating_out: 'Eating out',
  groceries: 'Groceries',
  coffee: 'Coffee',
  gas: 'Gas',
  household: 'Household',
  baby_family: 'Baby & family',
  church: 'Church',
  misc: 'Misc'
}
