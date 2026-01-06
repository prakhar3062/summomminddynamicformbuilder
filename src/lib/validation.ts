/**
 * Custom Validation Engine
 * Handles all form validation logic without using external form libraries
 * Supports required fields, min/max constraints, length validation, and allowed options
 */

import { FormField, FormData, FormError, ValidationRule } from "@/types";

/**
 * Validates a single field value against its validation rules
 * @param field - The field configuration
 * @param value - The current value of the field
 * @returns Error message if validation fails, empty string if valid
 */
export function validateField(
  field: FormField,
  value: string | number | boolean | undefined
): string {
  const { validation, required, type, options } = field;

  // Check required fields
  if (required || validation?.required) {
    if (value === undefined || value === null || value === "") {
      return `${field.label} is required`;
    }
    // For checkboxes, false is considered empty if required
    if (type === "checkbox" && value === false) {
      return `${field.label} must be checked`;
    }
  }

  // Skip other validations if field is empty and not required
  if (value === undefined || value === null || value === "") {
    return "";
  }

  // Number validations
  if (type === "number" && typeof value === "number") {
    if (validation?.min !== undefined && value < validation.min) {
      return `${field.label} must be at least ${validation.min}`;
    }
    if (validation?.max !== undefined && value > validation.max) {
      return `${field.label} must be at most ${validation.max}`;
    }
  }

  // String length validations
  if (
    (type === "text" || type === "date") &&
    typeof value === "string"
  ) {
    if (validation?.minLength && value.length < validation.minLength) {
      return `${field.label} must be at least ${validation.minLength} characters`;
    }
    if (validation?.maxLength && value.length > validation.maxLength) {
      return `${field.label} must be at most ${validation.maxLength} characters`;
    }
    if (validation?.pattern) {
      const regex = new RegExp(validation.pattern);
      if (!regex.test(value)) {
        return `${field.label} format is invalid`;
      }
    }
  }

  // Select field - validate against allowed options
  if (type === "select" && typeof value === "string") {
    const allowedOptions = validation?.allowedOptions || options || [];
    if (allowedOptions.length > 0 && !allowedOptions.includes(value)) {
      return `${field.label} must be one of the allowed options`;
    }
  }

  return "";
}

/**
 * Validates all form fields and returns an object with errors
 * @param fields - Array of field configurations
 * @param formData - Current form data
 * @returns Object containing field IDs and their error messages
 */
export function validateForm(
  fields: FormField[],
  formData: FormData
): FormError {
  const errors: FormError = {};

  fields.forEach((field) => {
    const error = validateField(field, formData[field.id]);
    if (error) {
      errors[field.id] = error;
    }
  });

  return errors;
}

/**
 * Checks if the form has any validation errors
 * @param errors - Error object from validateForm
 * @returns true if form is valid, false otherwise
 */
export function isFormValid(errors: FormError): boolean {
  return Object.keys(errors).length === 0;
}

/**
 * Gets the first field ID that has an error
 * Used for scrolling to the first invalid field
 * @param errors - Error object from validateForm
 * @returns Field ID of the first error, or null if no errors
 */
export function getFirstErrorFieldId(errors: FormError): string | null {
  const errorKeys = Object.keys(errors);
  return errorKeys.length > 0 ? errorKeys[0] : null;
}

/**
 * Scrolls to a field element by its ID
 * @param fieldId - The ID of the field to scroll to
 */
export function scrollToField(fieldId: string): void {
  const element = document.getElementById(`field-${fieldId}`);
  if (element) {
    element.scrollIntoView({ behavior: "smooth", block: "center" });
    // Focus on the input if possible
    const input = element.querySelector("input, select, textarea");
    if (input instanceof HTMLElement) {
      input.focus();
    }
  }
}
