/**
 * Common type definitions used throughout the application
 * This file contains shared types and interfaces
 */

export interface Feature {
  id: number;
  title: string;
  description: string;
  icon: string;
}

export interface User {
  id: string;
  name: string;
  email: string;
}

export type ButtonVariant = "primary" | "secondary" | "outline";
export type ButtonSize = "sm" | "md" | "lg";

/**
 * Form Schema Types
 */
export type FieldType = "text" | "number" | "select" | "checkbox" | "date";

export interface ValidationRule {
  required?: boolean;
  min?: number;
  max?: number;
  minLength?: number;
  maxLength?: number;
  allowedOptions?: string[];
  pattern?: string;
}

export interface ConditionalRule {
  field: string;
  value: string | number | boolean;
}

export interface FormField {
  id: string;
  type: FieldType;
  label: string;
  placeholder?: string;
  required?: boolean;
  validation?: ValidationRule;
  options?: string[];
  defaultValue?: string | number | boolean;
  conditionalOn?: ConditionalRule;
}

export interface FormSchema {
  formTitle: string;
  formDescription?: string;
  fields: FormField[];
}

export interface FormError {
  [fieldId: string]: string;
}

export interface FormData {
  [fieldId: string]: string | number | boolean;
}
