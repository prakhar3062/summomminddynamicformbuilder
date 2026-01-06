/**
 * Dynamic Field Renderer
 * Renders different field types based on the schema configuration
 * Handles text, number, select, checkbox, and date inputs
 */

"use client";

import React, { useCallback } from "react";
import { FormField } from "@/types";
import { useFormContext } from "@/contexts/FormContext";

interface DynamicFieldProps {
  field: FormField;
}

export default function DynamicField({ field }: DynamicFieldProps) {
  const { formData, errors, touchedFields, updateField, setFieldTouched, validateSingleField } =
    useFormContext();

  const value = formData[field.id];
  const error = touchedFields.has(field.id) ? errors[field.id] : undefined;
  const hasError = Boolean(error);

  /**
   * Handles field value changes
   */
  const handleChange = useCallback(
    (newValue: string | number | boolean) => {
      updateField(field.id, newValue);
      // Validate on change if field was already touched
      if (touchedFields.has(field.id)) {
        setTimeout(() => validateSingleField(field.id, field), 0);
      }
    },
    [field, updateField, touchedFields, validateSingleField]
  );

  /**
   * Handles field blur event to mark as touched and validate
   */
  const handleBlur = useCallback(() => {
    setFieldTouched(field.id);
    validateSingleField(field.id, field);
  }, [field, setFieldTouched, validateSingleField]);

  /**
   * Base styles for all input fields
   */
  const baseInputStyles = `w-full rounded-lg border px-4 py-2.5 text-gray-900 transition-colors focus:outline-none focus:ring-2 focus:ring-blue-500 dark:bg-gray-700 dark:text-white ${
    hasError
      ? "border-red-500 focus:ring-red-500"
      : "border-gray-300 dark:border-gray-600"
  }`;

  /**
   * Renders field based on type
   */
  const renderInput = () => {
    switch (field.type) {
      case "text":
        return (
          <input
            id={`input-${field.id}`}
            type="text"
            className={baseInputStyles}
            placeholder={field.placeholder}
            value={(value as string) || ""}
            onChange={(e) => handleChange(e.target.value)}
            onBlur={handleBlur}
            aria-invalid={hasError}
            aria-describedby={hasError ? `error-${field.id}` : undefined}
          />
        );

      case "number":
        return (
          <input
            id={`input-${field.id}`}
            type="number"
            className={baseInputStyles}
            placeholder={field.placeholder}
            value={(value as number) ?? ""}
            onChange={(e) => handleChange(e.target.value ? Number(e.target.value) : "")}
            onBlur={handleBlur}
            min={field.validation?.min}
            max={field.validation?.max}
            aria-invalid={hasError}
            aria-describedby={hasError ? `error-${field.id}` : undefined}
          />
        );

      case "date":
        return (
          <input
            id={`input-${field.id}`}
            type="date"
            className={baseInputStyles}
            value={(value as string) || ""}
            onChange={(e) => handleChange(e.target.value)}
            onBlur={handleBlur}
            aria-invalid={hasError}
            aria-describedby={hasError ? `error-${field.id}` : undefined}
          />
        );

      case "select":
        return (
          <select
            id={`input-${field.id}`}
            className={baseInputStyles}
            value={(value as string) || ""}
            onChange={(e) => handleChange(e.target.value)}
            onBlur={handleBlur}
            aria-invalid={hasError}
            aria-describedby={hasError ? `error-${field.id}` : undefined}
          >
            <option value="">
              {field.placeholder || "Select an option..."}
            </option>
            {field.options?.map((option) => (
              <option key={option} value={option}>
                {option}
              </option>
            ))}
          </select>
        );

      case "checkbox":
        return (
          <label className="flex items-center space-x-3 cursor-pointer">
            <input
              id={`input-${field.id}`}
              type="checkbox"
              className="h-5 w-5 rounded border-gray-300 text-blue-600 focus:ring-2 focus:ring-blue-500 dark:border-gray-600 dark:bg-gray-700"
              checked={(value as boolean) || false}
              onChange={(e) => handleChange(e.target.checked)}
              onBlur={handleBlur}
              aria-invalid={hasError}
              aria-describedby={hasError ? `error-${field.id}` : undefined}
            />
            <span className="text-gray-700 dark:text-gray-300">
              {field.placeholder || "Check this box"}
            </span>
          </label>
        );

      default:
        return <div className="text-red-500">Unsupported field type: {field.type}</div>;
    }
  };

  return (
    <div id={`field-${field.id}`} className="mb-6 animate-slideDown">
      {/* Label with required indicator */}
      {field.type !== "checkbox" && (
        <label
          htmlFor={`input-${field.id}`}
          className="mb-2 block text-sm font-semibold text-gray-700 dark:text-gray-200"
        >
          {field.label}
          {field.required && <span className="ml-1 text-red-500">*</span>}
        </label>
      )}

      {/* Field input */}
      {renderInput()}

      {/* Error message */}
      {hasError && (
        <p
          id={`error-${field.id}`}
          className="mt-2 flex items-center text-sm text-red-600 dark:text-red-400 animate-shake"
          role="alert"
        >
          <svg
            className="mr-1 h-4 w-4"
            fill="currentColor"
            viewBox="0 0 20 20"
          >
            <path
              fillRule="evenodd"
              d="M18 10a8 8 0 11-16 0 8 8 0 0116 0zm-7 4a1 1 0 11-2 0 1 1 0 012 0zm-1-9a1 1 0 00-1 1v4a1 1 0 102 0V6a1 1 0 00-1-1z"
              clipRule="evenodd"
            />
          </svg>
          {error}
        </p>
      )}

      {/* Helper text for validation rules */}
      {!hasError && field.validation && (
        <p className="mt-1 text-xs text-gray-500 dark:text-gray-400">
          {field.validation.minLength && field.validation.maxLength
            ? `${field.validation.minLength}-${field.validation.maxLength} characters`
            : field.validation.minLength
            ? `Min ${field.validation.minLength} characters`
            : field.validation.maxLength
            ? `Max ${field.validation.maxLength} characters`
            : field.validation.min !== undefined && field.validation.max !== undefined
            ? `Range: ${field.validation.min}-${field.validation.max}`
            : field.validation.min !== undefined
            ? `Min: ${field.validation.min}`
            : field.validation.max !== undefined
            ? `Max: ${field.validation.max}`
            : ""}
        </p>
      )}
    </div>
  );
}
