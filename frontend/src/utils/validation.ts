// Form validation utilities
export interface ValidationRule {
  required?: boolean;
  minLength?: number;
  maxLength?: number;
  pattern?: RegExp;
  email?: boolean;
  custom?: (value: string) => string | null;
}

export interface ValidationResult {
  isValid: boolean;
  errors: string[];
}

export const validateField = (value: string, rules: ValidationRule): ValidationResult => {
  const errors: string[] = [];

  // Required validation
  if (rules.required && (!value || value.trim() === '')) {
    errors.push('This field is required');
  }

  // Skip other validations if field is empty and not required
  if (!value && !rules.required) {
    return { isValid: true, errors: [] };
  }

  // Min length validation
  if (rules.minLength && value.length < rules.minLength) {
    errors.push(`Minimum length is ${rules.minLength} characters`);
  }

  // Max length validation
  if (rules.maxLength && value.length > rules.maxLength) {
    errors.push(`Maximum length is ${rules.maxLength} characters`);
  }

  // Pattern validation
  if (rules.pattern && !rules.pattern.test(value)) {
    errors.push('Invalid format');
  }

  // Email validation
  if (rules.email) {
    const emailPattern = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!emailPattern.test(value)) {
      errors.push('Invalid email address');
    }
  }

  // Custom validation
  if (rules.custom) {
    const customError = rules.custom(value);
    if (customError) {
      errors.push(customError);
    }
  }

  return {
    isValid: errors.length === 0,
    errors
  };
};

export const validateForm = (formData: Record<string, string>, validationRules: Record<string, ValidationRule>): ValidationResult => {
  let allErrors: string[] = [];

  Object.keys(formData).forEach(field => {
    const rules = validationRules[field];
    if (rules) {
      const result = validateField(formData[field], rules);
      allErrors = [...allErrors, ...result.errors];
    }
  });

  return {
    isValid: allErrors.length === 0,
    errors: allErrors
  };
};

// Common validation rules
export const validationRules = {
  required: { required: true },
  email: { required: true, email: true },
  password: { 
    required: true, 
    minLength: 8,
    custom: (value: string) => {
      if (!/(?=.*[a-z])/.test(value)) {
        return 'Password must contain at least one lowercase letter';
      }
      if (!/(?=.*[A-Z])/.test(value)) {
        return 'Password must contain at least one uppercase letter';
      }
      if (!/(?=.*\d)/.test(value)) {
        return 'Password must contain at least one number';
      }
      return null;
    }
  },
  name: { 
    required: true, 
    minLength: 2,
    maxLength: 50,
    pattern: /^[a-zA-Z\s]+$/,
    custom: (value: string) => {
      if (value.trim().length < 2) {
        return 'Name must be at least 2 characters long';
      }
      return null;
    }
  },
  licensePlate: {
    required: true,
    pattern: /^[A-Z0-9-]+$/,
    custom: (value: string) => {
      if (value.length < 3 || value.length > 10) {
        return 'License plate must be between 3 and 10 characters';
      }
      return null;
    }
  },
  phone: {
    required: true,
    pattern: /^\+?[\d\s-()]+$/,
    custom: (value: string) => {
      const digits = value.replace(/\D/g, '');
      if (digits.length < 10 || digits.length > 15) {
        return 'Phone number must be between 10 and 15 digits';
      }
      return null;
    }
  }
};

// Form field validation states
export interface FieldValidationState {
  [key: string]: {
    isValid: boolean;
    error: string | null;
    touched: boolean;
  };
}

export const initializeValidationState = (fields: string[]): FieldValidationState => {
  const state: FieldValidationState = {};
  fields.forEach(field => {
    state[field] = {
      isValid: true,
      error: null,
      touched: false
    };
  });
  return state;
};

export const validateFieldOnChange = (
  fieldName: string,
  value: string,
  rules: ValidationRule,
  validationState: FieldValidationState
): FieldValidationState => {
  const result = validateField(value, rules);
  return {
    ...validationState,
    [fieldName]: {
      isValid: result.isValid,
      error: result.errors.length > 0 ? result.errors[0] : null,
      touched: true
    }
  };
};

export const isFormValid = (validationState: FieldValidationState): boolean => {
  return Object.values(validationState).every(field => field.isValid);
};

export const getErrorMessage = (error: unknown): string => {
  if (typeof error === 'string') {
    return error;
  }
  
  const axiosError = error as { response?: { data?: { message?: string } }; message?: string };
  
  if (axiosError.response?.data?.message) {
    return axiosError.response.data.message;
  }
  
  if (axiosError.message) {
    return axiosError.message;
  }
  
  return 'An unexpected error occurred. Please try again.';
};
