import { describe, expect, it } from 'vitest'
import { validateOfferDraft, isDraftValid, type OfferDraft } from '../lib/validation'

const now = new Date('2024-06-01T12:00:00.000Z')

function validDraft(overrides: Partial<OfferDraft> = {}): OfferDraft {
  return {
    shopName: 'Tudor Bites Bakery',
    itemName: 'Mandazi (pack of 6)',
    category: 'Bakery',
    pickupArea: 'Tudor',
    quantityAvailable: '10',
    originalPricePerItem: '150',
    finalPricePerItem: '100',
    sellByLocal: '2024-06-01T18:00',
    ...overrides,
  }
}

describe('validateOfferDraft', () => {
  it('accepts a fully valid draft', () => {
    const errors = validateOfferDraft(validDraft(), now)
    expect(isDraftValid(errors)).toBe(true)
  })

  it('rejects a missing shop name', () => {
    const errors = validateOfferDraft(validDraft({ shopName: '  ' }), now)
    expect(errors.shopName).toBeDefined()
  })

  it('rejects a non-integer or zero quantity', () => {
    expect(validateOfferDraft(validDraft({ quantityAvailable: '0' }), now).quantityAvailable).toBeDefined()
    expect(validateOfferDraft(validDraft({ quantityAvailable: '2.5' }), now).quantityAvailable).toBeDefined()
    expect(validateOfferDraft(validDraft({ quantityAvailable: '-1' }), now).quantityAvailable).toBeDefined()
  })

  it('rejects a zero or negative original price', () => {
    const errors = validateOfferDraft(validDraft({ originalPricePerItem: '0' }), now)
    expect(errors.originalPricePerItem).toBeDefined()
  })

  it('rejects a final price higher than the original price', () => {
    const errors = validateOfferDraft(
      validDraft({ originalPricePerItem: '100', finalPricePerItem: '150' }),
      now,
    )
    expect(errors.finalPricePerItem).toBeDefined()
  })

  it('accepts a final price equal to the original price', () => {
    const errors = validateOfferDraft(
      validDraft({ originalPricePerItem: '100', finalPricePerItem: '100' }),
      now,
    )
    expect(errors.finalPricePerItem).toBeUndefined()
  })

  it('rejects a sell-by time that has already passed', () => {
    const errors = validateOfferDraft(validDraft({ sellByLocal: '2024-06-01T10:00' }), now)
    expect(errors.sellByLocal).toBeDefined()
  })

  it('rejects a missing category or pickup area', () => {
    const errors = validateOfferDraft(validDraft({ category: '', pickupArea: '' }), now)
    expect(errors.category).toBeDefined()
    expect(errors.pickupArea).toBeDefined()
  })
})
