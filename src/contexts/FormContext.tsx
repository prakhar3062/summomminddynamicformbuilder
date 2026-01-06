/**
 * Form Context Provider
 * Manages global form state including data, errors, validation, and preview mode
 * Uses React Context API for state management across components
 */

"use client";

import React, { createContext, useContext, useState, useEffect, useCallback } from "react";
import { FormField, FormData, FormError, FormSchema } from "@/types";
import { validateForm, validateField, isFormValid, getFirstErrorFieldId, scrollToField } from "@/lib/validation";

interface FormContextType {
  formData: FormData;
  errors: FormError;
  touchedFields: Set<string>;
  isPreviewMode: boolean;
  isSubmitting: boolean;
  schema: FormSchema | null;
  updateField: (fieldId: string, value: string | number | boolean) => void;
  setFieldTouched: (fieldId: string) => void;
  validateSingleField: (fieldId: string, field: FormField) => void;
  handleSubmit: (fields: FormField[]) => boolean;
  openPreview: () => void;
  closePreview: () => void;
  resetForm: (fields: FormField[]) => void;
  setSchema: (schema: FormSchema | null) => void;
}

const FormContext = createContext<FormContextType | undefined>(undefined);

const STORAGE_KEY = "form_draft_data";

/**
 * Custom hook to access form context
 * Throws error if used outside of FormProvider
 */
export function useFormContext() {
  const context = useContext(FormContext);
  if (!context) {
    throw new Error("useFormContext must be used within FormProvider");
  }
  return context;
}

/**
 * Form Provider Component
 * Wraps the application and provides form state management
 */
export function FormProvider({ children }: { children: React.ReactNode }) {
  const [formData, setFormData] = useState<FormData>({});
  const [errors, setErrors] = useState<FormError>({});
  const [touchedFields, setTouchedFields] = useState<Set<string>>(new Set());
  const [isPreviewMode, setIsPreviewMode] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [schema, setSchema] = useState<FormSchema | null>(null);

  /**
   * Load draft data from localStorage on mount
   */
  useEffect(() => {
    if (typeof window !== "undefined") {
      const savedData = localStorage.getItem(STORAGE_KEY);
      if (savedData) {
        try {
          const parsed = JSON.parse(savedData);
          setFormData(parsed);
        } catch (error) {
          console.error("Failed to load draft data:", error);
        }
      }
    }
  }, []);

  /**
   * Auto-save draft data to localStorage whenever formData changes
   * Implements bonus requirement for localStorage auto-save
   */
  useEffect(() => {
    if (typeof window !== "undefined" && Object.keys(formData).length > 0) {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(formData));
    }
  }, [formData]);

  /**
   * Updates a single field value and triggers validation if field is touched
   */
  const updateField = useCallback((fieldId: string, value: string | number | boolean) => {
    setFormData((prev) => ({
      ...prev,
      [fieldId]: value,
    }));
  }, []);

  /**
   * Marks a field as touched (user has interacted with it)
   */
  const setFieldTouched = useCallback((fieldId: string) => {
    setTouchedFields((prev) => new Set(prev).add(fieldId));
  }, []);

  /**
   * Validates a single field and updates errors
   */
  const validateSingleField = useCallback((fieldId: string, field: FormField) => {
    const error = validateField(field, formData[fieldId]);
    setErrors((prev) => {
      const newErrors = { ...prev };
      if (error) {
        newErrors[fieldId] = error;
      } else {
        delete newErrors[fieldId];
      }
      return newErrors;
    });
  }, [formData]);

  /**
   * Handles form submission
   * Validates all fields, scrolls to first error if invalid, opens preview if valid
   * @returns true if form is valid and preview opened, false otherwise
   */
  const handleSubmit = useCallback((fields: FormField[]) => {
    setIsSubmitting(true);

    // Mark all fields as touched
    const allFieldIds = new Set(fields.map((f) => f.id));
    setTouchedFields(allFieldIds);

    // Validate entire form
    const validationErrors = validateForm(fields, formData);
    setErrors(validationErrors);

    // If invalid, scroll to first error
    if (!isFormValid(validationErrors)) {
      const firstErrorField = getFirstErrorFieldId(validationErrors);
      if (firstErrorField) {
        setTimeout(() => scrollToField(firstErrorField), 100);
      }
      setIsSubmitting(false);
      return false;
    }

    // If valid, open preview
    setIsPreviewMode(true);
    setIsSubmitting(false);
    return true;
  }, [formData]);

  /**
   * Opens the preview modal
   */
  const openPreview = useCallback(() => {
    setIsPreviewMode(true);
  }, []);

  /**
   * Closes the preview modal
   */
  const closePreview = useCallback(() => {
    setIsPreviewMode(false);
  }, []);

  /**
   * Resets the form to default values
   */
  const resetForm = useCallback((fields: FormField[]) => {
    const defaultData: FormData = {};
    fields.forEach((field) => {
      if (field.defaultValue !== undefined) {
        defaultData[field.id] = field.defaultValue;
      }
    });
    setFormData(defaultData);
    setErrors({});
    setTouchedFields(new Set());
    setIsPreviewMode(false);
    
    // Clear localStorage
    if (typeof window !== "undefined") {
      localStorage.removeItem(STORAGE_KEY);
    }
  }, []);

  const value: FormContextType = {
    formData,
    errors,
    touchedFields,
    isPreviewMode,
    isSubmitting,
    schema,
    updateField,
    setFieldTouched,
    validateSingleField,
    handleSubmit,
    openPreview,
    closePreview,
    resetForm,
    setSchema,
  };

  return <FormContext.Provider value={value}>{children}</FormContext.Provider>;
}
