import { describe, it, expect } from 'vitest'
import { parseQuickAdd } from './parseQuickAdd.js'

describe('parseQuickAdd', () => {
  it('parses "$12 coffee" with no note', () => {
    expect(parseQuickAdd('$12 coffee')).toEqual({ amount: 12, category: 'coffee', note: null })
  })

  it('parses "Lunch $14.50" with decimals', () => {
    expect(parseQuickAdd('Lunch $14.50')).toEqual({
      amount: 14.5,
      category: 'eating_out',
      note: null
    })
  })

  it('parses "45 groceries trader joes" keeping descriptive note', () => {
    expect(parseQuickAdd('45 groceries trader joes')).toEqual({
      amount: 45,
      category: 'groceries',
      note: 'trader joes'
    })
  })

  it('keeps descriptive note when only category keyword matched', () => {
    expect(parseQuickAdd('Tacos at Marios $38')).toEqual({
      amount: 38,
      category: 'eating_out',
      note: 'at Marios'
    })
  })

  it('defaults to misc when no keyword', () => {
    expect(parseQuickAdd('20 random thing')).toEqual({
      amount: 20,
      category: 'misc',
      note: 'random thing'
    })
  })

  it('handles amount-only "$30"', () => {
    expect(parseQuickAdd('$30')).toEqual({ amount: 30, category: 'misc', note: null })
  })

  it('parses "Costco $210 weekly"', () => {
    expect(parseQuickAdd('Costco $210 weekly')).toEqual({
      amount: 210,
      category: 'groceries',
      note: 'weekly'
    })
  })

  it('returns null with no number', () => {
    expect(parseQuickAdd('coffee')).toBeNull()
  })

  it('returns null on empty', () => {
    expect(parseQuickAdd('')).toBeNull()
    expect(parseQuickAdd('   ')).toBeNull()
  })

  it('matches "date night" as eating_out', () => {
    expect(parseQuickAdd('88 date night')).toEqual({
      amount: 88,
      category: 'eating_out',
      note: null
    })
  })

  it('matches Shell as gas', () => {
    expect(parseQuickAdd('Shell $48')).toEqual({
      amount: 48,
      category: 'gas',
      note: null
    })
  })

  it('matches Amazon as household', () => {
    expect(parseQuickAdd('Amazon $22 lightbulbs')).toEqual({
      amount: 22,
      category: 'household',
      note: 'lightbulbs'
    })
  })
})
