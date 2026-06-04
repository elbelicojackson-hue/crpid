/**
 * Form Validation Rules
 * Common validation rules for form fields
 */

export const validators = {
  /**
   * Required field validator
   * @param {string} value
   * @returns {string|null} Error message or null
   */
  required(value) {
    if (!value || (typeof value === 'string' && !value.trim())) {
      return 'This field is required';
    }
    return null;
  },

  /**
   * Email validator
   * @param {string} value
   * @returns {string|null}
   */
  email(value) {
    if (!value) return null;
    const re = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!re.test(value)) {
      return 'Please enter a valid email address';
    }
    return null;
  },

  /**
   * Minimum length validator
   * @param {number} min
   * @returns {Function}
   */
  minLength(min) {
    return (value) => {
      if (!value) return null;
      if (value.length < min) {
        return `Minimum length is ${min} characters`;
      }
      return null;
    };
  },

  /**
   * Maximum length validator
   * @param {number} max
   * @returns {Function}
   */
  maxLength(max) {
    return (value) => {
      if (!value) return null;
      if (value.length > max) {
        return `Maximum length is ${max} characters`;
      }
      return null;
    };
  },

  /**
   * Minimum value validator
   * @param {number} min
   * @returns {Function}
   */
  min(min) {
    return (value) => {
      if (value === '' || value === null || value === undefined) return null;
      const num = Number(value);
      if (isNaN(num) || num < min) {
        return `Minimum value is ${min}`;
      }
      return null;
    };
  },

  /**
   * Maximum value validator
   * @param {number} max
   * @returns {Function}
   */
  max(max) {
    return (value) => {
      if (value === '' || value === null || value === undefined) return null;
      const num = Number(value);
      if (isNaN(num) || num > max) {
        return `Maximum value is ${max}`;
      }
      return null;
    };
  },

  /**
   * Pattern validator
   * @param {RegExp} pattern
   * @param {string} message
   * @returns {Function}
   */
  pattern(pattern, message = 'Invalid format') {
    return (value) => {
      if (!value) return null;
      if (!pattern.test(value)) {
        return message;
      }
      return null;
    };
  },

  /**
   * URL validator
   * @param {string} value
   * @returns {string|null}
   */
  url(value) {
    if (!value) return null;
    try {
      new URL(value);
      return null;
    } catch {
      return 'Please enter a valid URL';
    }
  },

  /**
   * Password strength validator
   * @param {string} value
   * @returns {string|null}
   */
  password(value) {
    if (!value) return null;

    const minLength = 8;
    if (value.length < minLength) {
      return `Password must be at least ${minLength} characters`;
    }

    const hasUpper = /[A-Z]/.test(value);
    const hasLower = /[a-z]/.test(value);
    const hasNumber = /[0-9]/.test(value);
    const hasSpecial = /[!@#$%^&*(),.?":{}|<>]/.test(value);

    const strength = [hasUpper, hasLower, hasNumber, hasSpecial].filter(Boolean).length;

    if (strength < 3) {
      return 'Password must contain uppercase, lowercase, and numbers/symbols';
    }

    return null;
  },

  /**
   * Match field validator
   * @param {string} fieldName
   * @param {Function} getFieldValue
   * @returns {Function}
   */
  match(fieldName, getFieldValue) {
    return (value) => {
      const otherValue = getFieldValue(fieldName);
      if (value !== otherValue) {
        return `Must match ${fieldName}`;
      }
      return null;
    };
  },

  /**
   * Number validator
   * @param {string} value
   * @returns {string|null}
   */
  number(value) {
    if (!value) return null;
    if (isNaN(Number(value))) {
      return 'Please enter a valid number';
    }
    return null;
  },

  /**
   * Integer validator
   * @param {string} value
   * @returns {string|null}
   */
  integer(value) {
    if (!value) return null;
    const num = Number(value);
    if (isNaN(num) || !Number.isInteger(num)) {
      return 'Please enter a valid integer';
    }
    return null;
  },

  /**
   * Date validator
   * @param {string} value
   * @returns {string|null}
   */
  date(value) {
    if (!value) return null;
    const date = new Date(value);
    if (isNaN(date.getTime())) {
      return 'Please enter a valid date';
    }
    return null;
  },

  /**
   * Future date validator
   * @param {string} value
   * @returns {string|null}
   */
  futureDate(value) {
    if (!value) return null;
    const date = new Date(value);
    const now = new Date();
    if (date <= now) {
      return 'Date must be in the future';
    }
    return null;
  },

  /**
   * Past date validator
   * @param {string} value
   * @returns {string|null}
   */
  pastDate(value) {
    if (!value) return null;
    const date = new Date(value);
    const now = new Date();
    if (date >= now) {
      return 'Date must be in the past';
    }
    return null;
  },

  /**
   * Phone number validator
   * @param {string} value
   * @returns {string|null}
   */
  phone(value) {
    if (!value) return null;
    // Simple international phone validation
    const re = /^\+?[1-9]\d{1,14}$/;
    if (!re.test(value.replace(/[\s()-]/g, ''))) {
      return 'Please enter a valid phone number';
    }
    return null;
  },

  /**
   * Credit card validator (Luhn algorithm)
   * @param {string} value
   * @returns {string|null}
   */
  creditCard(value) {
    if (!value) return null;

    const cleaned = value.replace(/\s/g, '');
    if (!/^\d{13,19}$/.test(cleaned)) {
      return 'Please enter a valid credit card number';
    }

    // Luhn algorithm
    let sum = 0;
    let isEven = false;

    for (let i = cleaned.length - 1; i >= 0; i--) {
      let digit = parseInt(cleaned[i]);

      if (isEven) {
        digit *= 2;
        if (digit > 9) {
          digit -= 9;
        }
      }

      sum += digit;
      isEven = !isEven;
    }

    if (sum % 10 !== 0) {
      return 'Invalid credit card number';
    }

    return null;
  },

  /**
   * API key format validator
   * @param {string} value
   * @returns {string|null}
   */
  apiKey(value) {
    if (!value) return null;
    // Example: sk-nex-xxxxx format
    const re = /^sk-[a-z]+-[a-zA-Z0-9_-]{20,}$/;
    if (!re.test(value)) {
      return 'Invalid API key format';
    }
    return null;
  },

  /**
   * Alphanumeric validator
   * @param {string} value
   * @returns {string|null}
   */
  alphanumeric(value) {
    if (!value) return null;
    const re = /^[a-zA-Z0-9]+$/;
    if (!re.test(value)) {
      return 'Only letters and numbers are allowed';
    }
    return null;
  },

  /**
   * Custom validator
   * @param {Function} fn - Custom validation function
   * @returns {Function}
   */
  custom(fn) {
    return fn;
  },
};

/**
 * Validate a value against multiple validators
 * @param {any} value
 * @param {Array<Function>} rules
 * @returns {string|null} First error message or null
 */
export function validate(value, rules) {
  for (const rule of rules) {
    const error = rule(value);
    if (error) {
      return error;
    }
  }
  return null;
}

/**
 * Validate an object against a schema
 * @param {Object} data
 * @param {Object} schema
 * @returns {Object} Errors object
 */
export function validateSchema(data, schema) {
  const errors = {};

  for (const [field, rules] of Object.entries(schema)) {
    const value = data[field];
    const error = validate(value, Array.isArray(rules) ? rules : [rules]);
    if (error) {
      errors[field] = error;
    }
  }

  return errors;
}

export default validators;
