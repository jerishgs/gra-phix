import { describe, expect, it } from 'vitest'
import { isValidEmail, isValidPhone, validateEnquiry, type EnquiryInput } from './enquiry'

const valid: EnquiryInput = {
  fullName: 'Ada Lovelace',
  email: '  Ada@Example.COM ',
  phone: '+44 20 7946 0958',
  company: 'Analytical Engines',
  serviceRequired: 'branding',
  projectBudget: '10,000 – 15,000',
  message: 'We need a full rebrand before our launch next spring.',
  consent: true,
}

describe('validateEnquiry', () => {
  it('accepts a complete submission and normalises it', () => {
    const result = validateEnquiry(valid)
    expect(result.ok).toBe(true)
    if (result.ok) {
      expect(result.data.email).toBe('ada@example.com')
      expect(result.data.fullName).toBe('Ada Lovelace')
      expect(result.data.serviceRequired).toBe('branding')
    }
  })

  it('reports every missing required field', () => {
    const result = validateEnquiry({ consent: false })
    expect(result.ok).toBe(false)
    if (!result.ok) {
      expect(Object.keys(result.errors).sort()).toEqual(
        ['consent', 'email', 'fullName', 'message', 'phone', 'serviceRequired'].sort(),
      )
    }
  })

  it('rejects an unknown service value', () => {
    const result = validateEnquiry({ ...valid, serviceRequired: 'blockchain' })
    expect(result.ok).toBe(false)
    if (!result.ok) expect(result.errors.serviceRequired).toBeDefined()
  })

  it('requires consent to be explicitly true', () => {
    const result = validateEnquiry({ ...valid, consent: 'yes' })
    expect(result.ok).toBe(false)
  })

  it('treats company and budget as optional', () => {
    const result = validateEnquiry({ ...valid, company: undefined, projectBudget: undefined })
    expect(result.ok).toBe(true)
  })

  it('sanitises utm and page url values', () => {
    const result = validateEnquiry({
      ...valid,
      pageUrl: 'javascript:alert(1)',
      utm: { source: 'google\u0000', medium: 'cpc', campaign: 'spring' },
    })
    expect(result.ok).toBe(true)
    if (result.ok) {
      expect(result.data.pageUrl).toBe('')
      expect(result.data.utm.source).toBe('google')
    }
  })
})

describe('email and phone', () => {
  it.each([
    ['name@company.com', true],
    ['bad@', false],
    ['no-at-sign.com', false],
    ['a b@c.com', false],
  ])('email %s valid=%s', (value, expected) => {
    expect(isValidEmail(value)).toBe(expected)
  })

  it.each([
    ['+44 20 7946 0958', true],
    ['(555) 123-4567', true],
    ['12345', false],
    ['call me', false],
    ['+1234567890123456', false],
  ])('phone %s valid=%s', (value, expected) => {
    expect(isValidPhone(value)).toBe(expected)
  })
})
