/**
 * Preview Modal Component
 * Displays formatted form data in a modal after successful validation
 * Allows users to review their submission and go back to edit
 */

"use client";

import React, { useEffect } from "react";
import { useFormContext } from "@/contexts/FormContext";
import { FormField } from "@/types";
import Button from "./ui/Button";

interface PreviewModalProps {
  fields: FormField[];
}

export default function PreviewModal({ fields }: PreviewModalProps) {
  const { formData, isPreviewMode, closePreview } = useFormContext();
  const modalRef = React.useRef<HTMLDivElement>(null);

  /**
   * Prevents body scroll when modal is open
   */
  useEffect(() => {
    if (isPreviewMode) {
      document.body.style.overflow = "hidden";
    } else {
      document.body.style.overflow = "unset";
    }
    return () => {
      document.body.style.overflow = "unset";
    };
  }, [isPreviewMode]);

  /**
   * Focus trap - keeps focus within modal
   */
  useEffect(() => {
    if (!isPreviewMode || !modalRef.current) return;

    const modal = modalRef.current;
    const focusableElements = modal.querySelectorAll<HTMLElement>(
      'button, [href], input, select, textarea, [tabindex]:not([tabindex="-1"])'
    );
    const firstElement = focusableElements[0];
    const lastElement = focusableElements[focusableElements.length - 1];

    // Focus first element when modal opens
    firstElement?.focus();

    const handleTabKey = (e: KeyboardEvent) => {
      if (e.key !== 'Tab') return;

      if (e.shiftKey) {
        // Shift + Tab
        if (document.activeElement === firstElement) {
          e.preventDefault();
          lastElement?.focus();
        }
      } else {
        // Tab
        if (document.activeElement === lastElement) {
          e.preventDefault();
          firstElement?.focus();
        }
      }
    };

    modal.addEventListener('keydown', handleTabKey);
    return () => modal.removeEventListener('keydown', handleTabKey);
  }, [isPreviewMode]);

  /**
   * Closes modal when clicking outside
   */
  const handleBackdropClick = (e: React.MouseEvent<HTMLDivElement>) => {
    if (e.target === e.currentTarget) {
      closePreview();
    }
  };

  /**
   * Closes modal on Escape key
   */
  useEffect(() => {
    const handleEscape = (e: KeyboardEvent) => {
      if (e.key === "Escape" && isPreviewMode) {
        closePreview();
      }
    };
    window.addEventListener("keydown", handleEscape);
    return () => window.removeEventListener("keydown", handleEscape);
  }, [isPreviewMode, closePreview]);

  /**
   * Formats field value for display
   */
  const formatValue = (field: FormField, value: string | number | boolean | undefined) => {
    if (value === undefined || value === null || value === "") {
      return <span className="text-gray-400 italic">Not provided</span>;
    }

    switch (field.type) {
      case "checkbox":
        return (
          <span
            className={`inline-flex items-center rounded-full px-3 py-1 text-sm font-medium ${
              value ? "bg-green-100 text-green-800" : "bg-gray-100 text-gray-800"
            }`}
          >
            {value ? "Yes" : "No"}
          </span>
        );
      case "date":
        return new Date(value as string).toLocaleDateString("en-US", {
          year: "numeric",
          month: "long",
          day: "numeric",
        });
      default:
        return String(value);
    }
  };

  if (!isPreviewMode) return null;

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-black bg-opacity-50 p-4 animate-fadeIn"
      onClick={handleBackdropClick}
      role="dialog"
      aria-modal="true"
      aria-labelledby="preview-title"
    >
      <div 
        ref={modalRef}
        className="relative max-h-[90vh] w-full max-w-3xl overflow-hidden rounded-xl bg-white shadow-2xl dark:bg-gray-800 animate-scaleIn"
      >
        {/* Header */}
        <div className="border-b border-gray-200 bg-gradient-to-r from-blue-600 to-purple-600 px-6 py-4 dark:border-gray-700">
          <div className="flex items-center justify-between">
            <div>
              <h2
                id="preview-title"
                className="text-2xl font-bold text-white"
              >
                Form Preview
              </h2>
              <p className="mt-1 text-sm text-blue-100">
                Review your submission before proceeding
              </p>
            </div>
            <button
              onClick={closePreview}
              className="rounded-lg p-2 text-white transition-colors hover:bg-white hover:bg-opacity-20"
              aria-label="Close preview"
            >
              <svg
                className="h-6 w-6"
                fill="none"
                viewBox="0 0 24 24"
                stroke="currentColor"
              >
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  strokeWidth={2}
                  d="M6 18L18 6M6 6l12 12"
                />
              </svg>
            </button>
          </div>
        </div>

        {/* Content */}
        <div className="max-h-[calc(90vh-180px)] overflow-y-auto px-6 py-6">
          <div className="space-y-6">
            {fields.map((field) => (
              <div
                key={field.id}
                className="border-b border-gray-200 pb-4 last:border-b-0 dark:border-gray-700"
              >
                <dt className="mb-2 text-sm font-semibold text-gray-600 dark:text-gray-400">
                  {field.label}
                </dt>
                <dd className="text-lg font-medium text-gray-900 dark:text-white">
                  {formatValue(field, formData[field.id])}
                </dd>
              </div>
            ))}
          </div>

          {/* Summary Card */}
          <div className="mt-8 rounded-lg bg-blue-50 p-4 dark:bg-gray-700">
            <div className="flex items-start">
              <div className="flex-shrink-0">
                <svg
                  className="h-6 w-6 text-blue-600 dark:text-blue-400"
                  fill="none"
                  viewBox="0 0 24 24"
                  stroke="currentColor"
                >
                  <path
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    strokeWidth={2}
                    d="M13 16h-1v-4h-1m1-4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z"
                  />
                </svg>
              </div>
              <div className="ml-3">
                <h3 className="text-sm font-semibold text-blue-800 dark:text-blue-300">
                  Review Complete
                </h3>
                <p className="mt-1 text-sm text-blue-700 dark:text-blue-400">
                  You have filled out {Object.keys(formData).length} field(s). Make sure all
                  information is correct before proceeding.
                </p>
              </div>
            </div>
          </div>
        </div>

        {/* Footer Actions */}
        <div className="flex items-center justify-end gap-3 border-t border-gray-200 bg-gray-50 px-6 py-4 dark:border-gray-700 dark:bg-gray-900">
          <Button
            variant="secondary"
            onClick={closePreview}
            className="flex items-center gap-2"
          >
            <svg
              className="h-4 w-4"
              fill="none"
              viewBox="0 0 24 24"
              stroke="currentColor"
            >
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                strokeWidth={2}
                d="M15 19l-7-7 7-7"
              />
            </svg>
            Go Back & Edit
          </Button>
          <Button
            variant="primary"
            onClick={() => {
              alert("Form submitted successfully!");
              closePreview();
            }}
            className="flex items-center gap-2"
          >
            Submit Form
            <svg
              className="h-4 w-4"
              fill="none"
              viewBox="0 0 24 24"
              stroke="currentColor"
            >
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                strokeWidth={2}
                d="M5 13l4 4L19 7"
              />
            </svg>
          </Button>
        </div>
      </div>
    </div>
  );
}
