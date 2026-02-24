import { describe, it, expect } from 'vitest'
import { validateField, validateForm, isFormValid, initializeValidationState } from './validation'

describe('validateField', () => {
  it('should return valid for empty non-required field', () => {
    const result = validateField('', {})
    expect(result.isValid).toBe(true)
    expect(result.errors).toHaveLength(0)
  })

  it('should return invalid for empty required field', () => {
    const result = validateField('', { required: true })
    expect(result.isValid).toBe(false)
    expect(result.errors).toContain('This field is required')
  })

  it('should validate minimum length', () => {
    const result = validateField('ab', { minLength: 3 })
    expect(result.isValid).toBe(false)
    expect(result.errors).toContain('Minimum length is 3 characters')
  })

  it('should validate maximum length', () => {
    const result = validateField('abcdefghijk', { maxLength: 10 })
    expect(result.isValid).toBe(false)
    expect(result.errors).toContain('Maximum length is 10 characters')
  })

  it('should validate email format', () => {
    const result = validateField('notanemail', { email: true })
    expect(result.isValid).toBe(false)
    expect(result.errors).toContain('Invalid email address')
  })

  it('should accept valid email', () => {
    const result = validateField('test@example.com', { email: true, required: true })
    expect(result.isValid).toBe(true)
  })

  it('should validate pattern', () => {
    const result = validateField('abc', { pattern: /^[0-9]+$/ })
    expect(result.isValid).toBe(false)
    expect(result.errors).toContain('Invalid format')
  })

  it('should run custom validation', () => {
    const result = validateField('short', {
      custom: (value) => value.length < 6 ? 'Must be at least 6 characters' : null
    })
    expect(result.isValid).toBe(false)
    expect(result.errors).toContain('Must be at least 6 characters')
  })
})

describe('validateForm', () => {
  it('should validate all fields and return combined errors', () => {
    const formData = {
      email: 'invalid',
      password: '',
    }
    const rules = {
      email: { email: true },
      password: { required: true },
    }
    const result = validateForm(formData, rules)
    expect(result.isValid).toBe(false)
    expect(result.errors.length).toBeGreaterThan(0)
  })

  it('should return valid for valid form data', () => {
    const formData = {
      email: 'test@example.com',
      password: 'password123',
    }
    const rules = {
      email: { email: true, required: true },
      password: { required: true, minLength: 8 },
    }
    const result = validateForm(formData, rules)
    expect(result.isValid).toBe(true)
    expect(result.errors).toHaveLength(0)
  })
})

describe('initializeValidationState', () => {
  it('should create initial state for given fields', () => {
    const state = initializeValidationState(['email', 'password'])
    expect(state).toHaveProperty('email')
    expect(state).toHaveProperty('password')
    expect(state.email.isValid).toBe(true)
    expect(state.email.error).toBeNull()
    expect(state.email.touched).toBe(false)
  })
})

describe('isFormValid', () => {
  it('should return true when all fields are valid', () => {
    const state = {
      email: { isValid: true, error: null, touched: true },
      password: { isValid: true, error: null, touched: true },
    }
    expect(isFormValid(state)).toBe(true)
  })

  it('should return false when any field is invalid', () => {
    const state = {
      email: { isValid: true, error: null, touched: true },
      password: { isValid: false, error: 'Required', touched: true },
    }
    expect(isFormValid(state)).toBe(false)
  })
})
