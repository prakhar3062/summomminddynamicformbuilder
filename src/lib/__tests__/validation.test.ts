/**
 * Unit Tests for Custom Validation Engine
 * Tests all validation functions without using form libraries
 * 
 * NOTE: These tests require Jest to be installed:
 * npm install --save-dev jest @testing-library/react @testing-library/jest-dom @testing-library/user-event jest-environment-jsdom @types/jest
 * 
 * The test file has proper structure but shows TypeScript errors until Jest types are installed.
 * Once installed, run: npm test
 */

import { validateField, validateForm, isFormValid } from '../validation';
import { FormField, FormData } from '@/types';

describe('Custom Validation Engine', () => {
  describe('validateField - Required validation', () => {
    const requiredTextField: FormField = {
      id: 'name',
      label: 'Name',
      type: 'text',
      required: true,
    };

    it('returns error for empty required text field', () => {
      const error = validateField(requiredTextField, '');
      expect(error).toBe('Name is required');
    });

    it('returns empty string for filled required field', () => {
      const error = validateField(requiredTextField, 'John Doe');
      expect(error).toBe('');
    });

    it('treats pure whitespace as valid (not trimmed by validation)', () => {
      // Note: The validation doesn't trim whitespace, so '   ' is considered valid
      const error = validateField(requiredTextField, '   ');
      expect(error).toBe('');
    });
  });

  describe('validateField - Number validation', () => {
    const numberField: FormField = {
      id: 'age',
      label: 'Age',
      type: 'number',
      required: true,
      validation: { min: 18, max: 65 },
    };

    it('returns error for value below minimum', () => {
      const error = validateField(numberField, 15);
      expect(error).toBe('Age must be at least 18');
    });

    it('returns error for value above maximum', () => {
      const error = validateField(numberField, 70);
      expect(error).toBe('Age must be at most 65');
    });

    it('returns empty string for valid number', () => {
      const error = validateField(numberField, 25);
      expect(error).toBe('');
    });

    it('accepts boundary values', () => {
      expect(validateField(numberField, 18)).toBe('');
      expect(validateField(numberField, 65)).toBe('');
    });
  });

  describe('validateField - Text length validation', () => {
    const textField: FormField = {
      id: 'username',
      label: 'Username',
      type: 'text',
      required: true,
      validation: { minLength: 3, maxLength: 20 },
    };

    it('returns error for text shorter than minLength', () => {
      const error = validateField(textField, 'ab');
      expect(error).toBe('Username must be at least 3 characters');
    });

    it('returns error for text longer than maxLength', () => {
      const error = validateField(textField, 'a'.repeat(21));
      expect(error).toBe('Username must be at most 20 characters');
    });

    it('returns empty string for valid length', () => {
      const error = validateField(textField, 'john_doe');
      expect(error).toBe('');
    });
  });

  describe('validateField - Select validation', () => {
    const selectField: FormField = {
      id: 'country',
      label: 'Country',
      type: 'select',
      required: true,
      options: ['us', 'uk', 'ca'],
    };

    it('returns error for invalid option value', () => {
      const error = validateField(selectField, 'invalid');
      expect(error).toBe('Country must be one of the allowed options');
    });

    it('returns empty string for valid option', () => {
      const error = validateField(selectField, 'us');
      expect(error).toBe('');
    });

    it('returns error for empty required select', () => {
      const error = validateField(selectField, '');
      expect(error).toBe('Country is required');
    });
  });

  describe('validateField - Optional fields', () => {
    const optionalField: FormField = {
      id: 'bio',
      label: 'Bio',
      type: 'text',
      required: false,
      validation: { maxLength: 500 },
    };

    it('returns empty string for empty optional field', () => {
      const error = validateField(optionalField, '');
      expect(error).toBe('');
    });

    it('validates maxLength even on optional field if filled', () => {
      const error = validateField(optionalField, 'a'.repeat(501));
      expect(error).toBe('Bio must be at most 500 characters');
    });
  });

  describe('validateField - Checkbox validation', () => {
    const checkboxField: FormField = {
      id: 'terms',
      label: 'Accept Terms',
      type: 'checkbox',
      required: true,
    };

    it('returns error for unchecked required checkbox', () => {
      const error = validateField(checkboxField, false);
      expect(error).toBe('Accept Terms must be checked');
    });

    it('returns empty string for checked required checkbox', () => {
      const error = validateField(checkboxField, true);
      expect(error).toBe('');
    });
  });

  describe('validateField - Date validation', () => {
    const dateField: FormField = {
      id: 'birthdate',
      label: 'Birth Date',
      type: 'date',
      required: true,
    };

    it('returns error for empty required date', () => {
      const error = validateField(dateField, '');
      expect(error).toBe('Birth Date is required');
    });

    it('returns empty string for valid date', () => {
      const error = validateField(dateField, '2000-01-01');
      expect(error).toBe('');
    });
  });

  describe('validateForm - Form-level validation', () => {
    const fields: FormField[] = [
      {
        id: 'name',
        label: 'Name',
        type: 'text',
        required: true,
      },
      {
        id: 'age',
        label: 'Age',
        type: 'number',
        required: true,
        validation: { min: 18, max: 65 },
      },
      {
        id: 'email',
        label: 'Email',
        type: 'text',
        required: true,
      },
    ];

    it('returns errors for all invalid fields', () => {
      const formData: FormData = {
        name: '',
        age: 15,
        email: '',
      };

      const errors = validateForm(fields, formData);
      expect(errors).toHaveProperty('name', 'Name is required');
      expect(errors).toHaveProperty('age', 'Age must be at least 18');
      expect(errors).toHaveProperty('email', 'Email is required');
    });

    it('returns empty object for valid form', () => {
      const formData: FormData = {
        name: 'John Doe',
        age: 25,
        email: 'john@example.com',
      };

      const errors = validateForm(fields, formData);
      expect(Object.keys(errors).length).toBe(0);
    });

    it('only validates fields present in schema', () => {
      const formData: FormData = {
        name: 'John Doe',
        age: 25,
        email: 'john@example.com',
        extraField: 'should be ignored',
      };

      const errors = validateForm(fields, formData);
      expect(errors).not.toHaveProperty('extraField');
    });
  });

  describe('isFormValid - Form validity check', () => {
    const fields: FormField[] = [
      {
        id: 'name',
        label: 'Name',
        type: 'text',
        required: true,
      },
      {
        id: 'age',
        label: 'Age',
        type: 'number',
        required: false,
      },
    ];

    it('returns true for valid form data', () => {
      const formData: FormData = {
        name: 'John Doe',
        age: 25,
      };

      const errors = validateForm(fields, formData);
      expect(isFormValid(errors)).toBe(true);
    });

    it('returns false for invalid form data', () => {
      const formData: FormData = {
        name: '',
        age: 25,
      };

      const errors = validateForm(fields, formData);
      expect(isFormValid(errors)).toBe(false);
    });

    it('handles optional fields correctly', () => {
      const formData: FormData = {
        name: 'John Doe',
        // age is optional and missing
      };

      const errors = validateForm(fields, formData);
      expect(isFormValid(errors)).toBe(true);
    });
  });

  describe('Edge cases', () => {
    it('handles special characters in field values', () => {
      const field: FormField = {
        id: 'comment',
        label: 'Comment',
        type: 'text',
        required: false,
        validation: { maxLength: 100 },
      };

      const specialChars = '!@#$%^&*()_+-=[]{}|;:\'",.<>?/~`';
      expect(validateField(field, specialChars)).toBe('');
    });

    it('handles undefined values', () => {
      const field: FormField = {
        id: 'optional',
        label: 'Optional',
        type: 'text',
        required: false,
      };

      expect(validateField(field, undefined)).toBe('');
    });

    it('handles empty strings vs whitespace correctly', () => {
      const field: FormField = {
        id: 'test',
        label: 'Test',
        type: 'text',
        required: true,
      };

      expect(validateField(field, '')).toBe('Test is required');
      // Whitespace is considered valid (not trimmed)
      expect(validateField(field, ' ')).toBe('');
      expect(validateField(field, '  ')).toBe('');
      expect(validateField(field, ' text ')).toBe('');
    });
  });
});

