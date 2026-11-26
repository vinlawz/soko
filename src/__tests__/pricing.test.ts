import { describe, expect, it } from 'vitest'
import { suggestPrice, DISCOUNT_TIERS } from '../lib/pricing'

describe('suggestPrice', () => {
  const now = new Date('2024-06-01T12:00:00.000Z')

  it('applies a 10% discount when more than 24 hours remain', () => {
    const sellBy = new Date(now.getTime() + 30 * 60 * 60 * 1000)
    const result = suggestPrice(200, now, sellBy)
    expect(result.discountPercent).toBe(10)
    expect(result.suggestedPricePerItem).toBe(180)
  })

  it('applies a 20% discount for 12-24 hours remaining', () => {
    const sellBy = new Date(now.getTime() + 18 * 60 * 60 * 1000)
    const result = suggestPrice(150, now, sellBy)
    expect(result.discountPercent).toBe(20)
    expect(result.suggestedPricePerItem).toBe(120)
  })

  it('applies a 30% discount for 6-12 hours remaining', () => {
    const sellBy = new Date(now.getTime() + 8 * 60 * 60 * 1000)
    const result = suggestPrice(100, now, sellBy)
    expect(result.discountPercent).toBe(30)
    expect(result.suggestedPricePerItem).toBe(70)
  })

  it('applies a 40% discount for 2-6 hours remaining', () => {
    const sellBy = new Date(now.getTime() + 4 * 60 * 60 * 1000)
    const result = suggestPrice(250, now, sellBy)
    expect(result.discountPercent).toBe(40)
    expect(result.suggestedPricePerItem).toBe(150)
  })

  it('applies a 50% discount for less than 2 hours remaining', () => {
    const sellBy = new Date(now.getTime() + 1 * 60 * 60 * 1000)
    const result = suggestPrice(100, now, sellBy)
    expect(result.discountPercent).toBe(50)
    expect(result.suggestedPricePerItem).toBe(50)
  })

  it('never suggests a price above the original', () => {
    const sellBy = new Date(now.getTime() + 48 * 60 * 60 * 1000)
    const result = suggestPrice(10, now, sellBy)
    expect(result.suggestedPricePerItem).toBeLessThanOrEqual(10)
  })

  it('never suggests a price below 1 KES', () => {
    const sellBy = new Date(now.getTime() + 30 * 60 * 1000)
    const result = suggestPrice(1, now, sellBy)
    expect(result.suggestedPricePerItem).toBeGreaterThanOrEqual(1)
  })

  it('treats an already-passed sell-by time as the most urgent tier', () => {
    const sellBy = new Date(now.getTime() - 60 * 60 * 1000)
    const result = suggestPrice(100, now, sellBy)
    expect(result.discountPercent).toBe(50)
  })

  it('covers every discount tier boundary with a positive discount', () => {
    for (const tier of DISCOUNT_TIERS) {
      expect(tier.discountPercent).toBeGreaterThan(0)
      expect(tier.discountPercent).toBeLessThan(100)
    }
  })
})
