/**
 * Dynamic Form Builder Component
 * Main component that fetches schema and renders the dynamic form
 * Handles loading states, error states, and conditional field rendering
 */

"use client";

import React, { useEffect, useState } from "react";
import { FormSchema, FormField } from "@/types";
import { useFormContext } from "@/contexts/FormContext";
import DynamicField from "./DynamicField";
import PreviewModal from "./PreviewModal";
import Button from "./ui/Button";
import Card from "./ui/Card";
import { mockFormSchema } from "@/lib/mockData";

const API_URL = process.env.NEXT_PUBLIC_FORM_API_URL || "https://mocki.io/v1/785fb08b-0435-4ba4-8dd4-17bb658262cd";
const USE_MOCK_DATA = process.env.NEXT_PUBLIC_USE_MOCK_DATA === 'true';

export default function FormBuilder() {
  const [schema, setSchema] = useState<FormSchema | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [usingMockData, setUsingMockData] = useState(false);
  
  const { formData, handleSubmit, resetForm, setSchema: setContextSchema } = useFormContext();

  /**
   * Fetches form schema from API with fallback to mock data
   */
  useEffect(() => {
    const fetchSchema = async () => {
      try {
        setLoading(true);
        setError(null);

        // If mock data flag is enabled, use mock data directly
        if (USE_MOCK_DATA) {
          console.log("Using mock data (USE_MOCK_DATA = true)");
          setSchema(mockFormSchema);
          setContextSchema(mockFormSchema);
          setUsingMockData(true);
          setLoading(false);
          return;
        }

        // Try to fetch from API
        const response = await fetch(API_URL, {
          signal: AbortSignal.timeout(5000), // 5 second timeout
        });
        
        if (!response.ok) {
          throw new Error(`API returned ${response.status}: ${response.statusText}`);
        }

        const data: FormSchema = await response.json();
        
        if (!data.fields || !Array.isArray(data.fields)) {
          throw new Error("Invalid schema format: fields array is required");
        }

        console.log("Successfully loaded schema from API");
        setSchema(data);
        setContextSchema(data);
        setUsingMockData(false);
      } catch (err) {
        console.error("Error fetching schema from API:", err);
        console.warn("Falling back to mock data...");
        
        // Fallback to mock data when API fails
        setSchema(mockFormSchema);
        setContextSchema(mockFormSchema);
        setUsingMockData(true);
        
        // Show a warning instead of error since we have fallback data
        setError(null);
      } finally {
        setLoading(false);
      }
    };

    fetchSchema();
  }, [setContextSchema]);

  /**
   * Checks if a field should be displayed based on conditional rules
   * Implements bonus requirement for conditional fields
   */
  const shouldShowField = (field: FormField): boolean => {
    if (!field.conditionalOn) {
      return true;
    }

    const { field: conditionalField, value: conditionalValue } = field.conditionalOn;
    return formData[conditionalField] === conditionalValue;
  };

  /**
   * Filters fields to only show those that meet conditional requirements
   */
  const visibleFields = schema?.fields.filter(shouldShowField) || [];

  /**
   * Handles form submission
   */
  const onSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (schema) {
      handleSubmit(visibleFields);
    }
  };

  /**
   * Handles form reset
   */
  const onReset = () => {
    if (schema && window.confirm("Are you sure you want to reset the form? All data will be lost.")) {
      resetForm(schema.fields);
    }
  };

  /**
   * Retry fetching schema
   */
  const retryFetch = () => {
    setError(null);
    window.location.reload();
  };

  // Loading state
  if (loading) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-gradient-to-b from-gray-50 to-white dark:from-gray-900 dark:to-gray-800">
        <Card className="w-full max-w-md text-center">
          <div className="mb-4 flex justify-center">
            <div className="h-12 w-12 animate-spin rounded-full border-4 border-blue-600 border-r-transparent"></div>
          </div>
          <h2 className="mb-2 text-xl font-semibold text-gray-900 dark:text-white">
            Loading Form Schema
          </h2>
          <p className="text-gray-600 dark:text-gray-300">
            Please wait while we fetch the form configuration...
          </p>
        </Card>
      </div>
    );
  }

  // Error state
  if (error) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-gradient-to-b from-gray-50 to-white dark:from-gray-900 dark:to-gray-800 p-4">
        <Card className="w-full max-w-md text-center">
          <div className="mb-4 flex justify-center">
            <svg
              className="h-16 w-16 text-red-500"
              fill="none"
              viewBox="0 0 24 24"
              stroke="currentColor"
            >
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                strokeWidth={2}
                d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-3L13.732 4c-.77-1.333-2.694-1.333-3.464 0L3.34 16c-.77 1.333.192 3 1.732 3z"
              />
            </svg>
          </div>
          <h2 className="mb-2 text-xl font-semibold text-gray-900 dark:text-white">
            Failed to Load Form
          </h2>
          <p className="mb-6 text-gray-600 dark:text-gray-300">{error}</p>
          <Button variant="primary" onClick={retryFetch}>
            Try Again
          </Button>
        </Card>
      </div>
    );
  }

  // Main form
  return (
    <div className="min-h-screen bg-gradient-to-b from-gray-50 to-white dark:from-gray-900 dark:to-gray-800 py-12">
      <div 
        id="main-content"
        className="mx-auto max-w-3xl px-4 sm:px-6 lg:px-8"
        tabIndex={-1}
      >
        {/* Mock Data Warning Banner */}
        {usingMockData && (
          <div className="mb-6 rounded-lg border-2 border-yellow-400 bg-yellow-50 p-4 dark:border-yellow-600 dark:bg-yellow-900/20">
            <div className="flex items-start gap-3">
              <svg
                className="mt-0.5 h-5 w-5 flex-shrink-0 text-yellow-600 dark:text-yellow-400"
                fill="currentColor"
                viewBox="0 0 20 20"
              >
                <path
                  fillRule="evenodd"
                  d="M8.257 3.099c.765-1.36 2.722-1.36 3.486 0l5.58 9.92c.75 1.334-.213 2.98-1.742 2.98H4.42c-1.53 0-2.493-1.646-1.743-2.98l5.58-9.92zM11 13a1 1 0 11-2 0 1 1 0 012 0zm-1-8a1 1 0 00-1 1v3a1 1 0 002 0V6a1 1 0 00-1-1z"
                  clipRule="evenodd"
                />
              </svg>
              <div className="flex-1">
                <h3 className="font-semibold text-yellow-800 dark:text-yellow-300">
                  Using Mock Data
                </h3>
                <p className="mt-1 text-sm text-yellow-700 dark:text-yellow-400">
                  The API is unavailable or failed to load. Displaying demo form with mock data for testing purposes.
                </p>
              </div>
            </div>
          </div>
        )}

        {/* Form Header */}
        <div className="mb-8 text-center">
          <h1 className="mb-3 text-4xl font-bold text-gray-900 dark:text-white">
            {schema?.formTitle || "Dynamic Form"}
          </h1>
          {schema?.formDescription && (
            <p className="text-lg text-gray-600 dark:text-gray-300">
              {schema.formDescription}
            </p>
          )}
          <div className="mt-4 flex items-center justify-center gap-2 text-sm text-gray-500 dark:text-gray-400">
            <svg className="h-4 w-4" fill="currentColor" viewBox="0 0 20 20">
              <path
                fillRule="evenodd"
                d="M18 10a8 8 0 11-16 0 8 8 0 0116 0zm-7-4a1 1 0 11-2 0 1 1 0 012 0zM9 9a1 1 0 000 2v3a1 1 0 001 1h1a1 1 0 100-2v-3a1 1 0 00-1-1H9z"
                clipRule="evenodd"
              />
            </svg>
            <span>Fields marked with <span className="text-red-500">*</span> are required</span>
          </div>
        </div>

        {/* Form Card */}
        <Card className="mb-6">
          <form onSubmit={onSubmit} noValidate>
            {/* Dynamic Fields */}
            <div className="space-y-2">
              {visibleFields.map((field) => (
                <DynamicField key={field.id} field={field} />
              ))}
            </div>

            {/* Form Actions */}
            <div className="mt-8 flex flex-col gap-3 border-t border-gray-200 pt-6 dark:border-gray-700 sm:flex-row sm:justify-between">
              <Button
                type="button"
                variant="outline"
                onClick={onReset}
                className="sm:order-1"
              >
                Reset Form
              </Button>
              <Button
                type="submit"
                variant="primary"
                size="lg"
                className="sm:order-2 animate-slideUp"
              >
                Preview & Submit
              </Button>
            </div>
          </form>
        </Card>

        {/* Info Card */}
        <Card className="bg-blue-50 dark:bg-gray-700">
          <div className="flex items-start gap-3">
            <svg
              className="mt-0.5 h-5 w-5 flex-shrink-0 text-blue-600 dark:text-blue-400"
              fill="currentColor"
              viewBox="0 0 20 20"
            >
              <path
                fillRule="evenodd"
                d="M18 10a8 8 0 11-16 0 8 8 0 0116 0zm-7-4a1 1 0 11-2 0 1 1 0 012 0zM9 9a1 1 0 000 2v3a1 1 0 001 1h1a1 1 0 100-2v-3a1 1 0 00-1-1H9z"
                clipRule="evenodd"
              />
            </svg>
            <div className="flex-1">
              <h3 className="font-semibold text-blue-900 dark:text-blue-300">
                Auto-save Enabled
              </h3>
              <p className="mt-1 text-sm text-blue-800 dark:text-blue-400">
                Your progress is automatically saved. You can safely close this page and return
                later to continue where you left off.
              </p>
            </div>
          </div>
        </Card>
      </div>

      {/* Preview Modal */}
      <PreviewModal fields={visibleFields} />
    </div>
  );
}
