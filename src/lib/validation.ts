export interface ValidationResult {
  isValid: boolean
  errors: Record<string, string>
}

export function validateEmail(email: string): string | null {
  if (!email) return 'Email is required'
  const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/
  if (!emailRegex.test(email)) return 'Please enter a valid email address'
  return null
}

export function validatePassword(password: string): string | null {
  if (!password) return 'Password is required'
  if (password.length < 6) return 'Password must be at least 6 characters long'
  return null
}

export function validatePhone(phone: string): string | null {
  if (!phone) return 'Phone number is required'
  // Basic phone validation - can be enhanced
  const phoneRegex = /^(\+254|254|0)[17]\d{8}$/
  if (!phoneRegex.test(phone.replace(/\s+/g, ''))) {
    return 'Please enter a valid Kenyan phone number'
  }
  return null
}

export function validateRequired(value: string, fieldName: string): string | null {
  if (!value || value.trim().length === 0) {
    return `${fieldName} is required`
  }
  return null
}

export function validateMinLength(value: string, minLength: number, fieldName: string): string | null {
  if (value && value.length < minLength) {
    return `${fieldName} must be at least ${minLength} characters long`
  }
  return null
}

export function validatePositiveNumber(value: string, fieldName: string): string | null {
  const num = parseFloat(value)
  if (isNaN(num) || num <= 0) {
    return `${fieldName} must be a positive number`
  }
  return null
}

export function validateInteger(value: string, fieldName: string): string | null {
  const num = parseInt(value)
  if (isNaN(num) || num < 0) {
    return `${fieldName} must be a non-negative integer`
  }
  return null
}

export function validateUrl(url: string): string | null {
  if (!url) return null // URL is optional
  try {
    new URL(url)
    return null
  } catch {
    return 'Please enter a valid URL'
  }
}

export function validateSignupForm(data: {
  email: string
  password: string
  confirmPassword: string
  fullName: string
  phone: string
}): ValidationResult {
  const errors: Record<string, string> = {}

  const emailError = validateEmail(data.email)
  if (emailError) errors.email = emailError

  const passwordError = validatePassword(data.password)
  if (passwordError) errors.password = passwordError

  if (data.password !== data.confirmPassword) {
    errors.confirmPassword = 'Passwords do not match'
  }

  const fullNameError = validateRequired(data.fullName, 'Full name')
  if (fullNameError) errors.fullName = fullNameError

  const phoneError = validatePhone(data.phone)
  if (phoneError) errors.phone = phoneError

  return {
    isValid: Object.keys(errors).length === 0,
    errors
  }
}

export function validateProductForm(data: {
  name: string
  description: string
  price: string
  stock: string
}): ValidationResult {
  const errors: Record<string, string> = {}

  const nameError = validateRequired(data.name, 'Product name')
  if (nameError) errors.name = nameError

  const descriptionError = validateRequired(data.description, 'Description')
  if (descriptionError) errors.description = descriptionError

  const priceError = validatePositiveNumber(data.price, 'Price')
  if (priceError) errors.price = priceError

  const stockError = validateInteger(data.stock, 'Stock')
  if (stockError) errors.stock = stockError

  return {
    isValid: Object.keys(errors).length === 0,
    errors
  }
}

export function validateCheckoutForm(data: {
  fullName: string
  phone: string
  address: string
  city: string
}): ValidationResult {
  const errors: Record<string, string> = {}

  const fullNameError = validateRequired(data.fullName, 'Full name')
  if (fullNameError) errors.fullName = fullNameError

  const phoneError = validatePhone(data.phone)
  if (phoneError) errors.phone = phoneError

  const addressError = validateRequired(data.address, 'Address')
  if (addressError) errors.address = addressError

  const cityError = validateRequired(data.city, 'City')
  if (cityError) errors.city = cityError

  return {
    isValid: Object.keys(errors).length === 0,
    errors
  }
}