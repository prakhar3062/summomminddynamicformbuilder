/**
 * Mock Form Schema Data
 * Used as fallback when API is unavailable or fails to load
 * This demonstrates all supported field types and validation rules
 */

import { FormSchema } from "@/types";

export const mockFormSchema: FormSchema = {
  formTitle: "User Registration Form",
  formDescription: "Please fill out all required fields to complete your registration. This is a demo form showing all field types and validations.",
  fields: [
    {
      id: "fullName",
      type: "text",
      label: "Full Name",
      placeholder: "Enter your full name",
      required: true,
      validation: {
        minLength: 2,
        maxLength: 50,
      },
    },
    {
      id: "email",
      type: "text",
      label: "Email Address",
      placeholder: "example@email.com",
      required: true,
      validation: {
        pattern: "^[a-zA-Z0-9._%+-]+@[a-zA-Z0-9.-]+\\.[a-zA-Z]{2,}$",
        minLength: 5,
        maxLength: 100,
      },
    },
    {
      id: "age",
      type: "number",
      label: "Age",
      placeholder: "Enter your age",
      required: true,
      validation: {
        min: 18,
        max: 100,
      },
    },
    {
      id: "country",
      type: "select",
      label: "Country",
      placeholder: "Select your country",
      required: true,
      options: ["United States", "United Kingdom", "Canada", "Australia", "Germany", "France", "India", "Japan", "Brazil", "Other"],
    },
    {
      id: "profession",
      type: "select",
      label: "Profession",
      placeholder: "Select your profession",
      required: true,
      options: ["Developer", "Designer", "Manager", "Lawyer", "Doctor", "Teacher", "Student", "Other"],
    },
    {
      id: "lawyerLicense",
      type: "text",
      label: "Bar License Number",
      placeholder: "Enter your bar license number",
      required: true,
      validation: {
        minLength: 5,
        maxLength: 20,
      },
      conditionalOn: {
        field: "profession",
        value: "Lawyer",
      },
    },
    {
      id: "experience",
      type: "number",
      label: "Years of Experience",
      placeholder: "Years in your profession",
      required: false,
      validation: {
        min: 0,
        max: 50,
      },
    },
    {
      id: "startDate",
      type: "date",
      label: "Available Start Date",
      required: true,
    },
    {
      id: "bio",
      type: "text",
      label: "Short Bio",
      placeholder: "Tell us about yourself (100-500 characters)",
      required: false,
      validation: {
        minLength: 100,
        maxLength: 500,
      },
    },
    {
      id: "newsletter",
      type: "checkbox",
      label: "Newsletter Subscription",
      placeholder: "I want to receive updates and newsletters",
      required: false,
    },
    {
      id: "terms",
      type: "checkbox",
      label: "Terms and Conditions",
      placeholder: "I agree to the terms and conditions",
      required: true,
    },
  ],
};
