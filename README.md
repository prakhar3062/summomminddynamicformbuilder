# Dynamic Form Builder

A production-ready Next.js 13+ application that dynamically builds forms from a JSON schema API with custom validation, live preview, and comprehensive accessibility features.

## 🚀 Features

- **Dynamic Form Generation** - Renders forms from API schema
- **Custom Validation Engine** - No external form libraries (Formik/React Hook Form)
- **5 Field Types** - text, number, select, checkbox, date
- **Live Preview Modal** - Review submissions before final submit
- **Context API State** - Global state management without Redux
- **Conditional Fields** - Fields show/hide based on other values
- **Auto-save Drafts** - localStorage persistence
- **Dark Mode** - Toggle between light/dark themes
- **Full Accessibility** - WCAG AA compliant with keyboard navigation
- **Smooth Animations** - Custom CSS keyframe animations
- **Unit Tests** - 28 passing tests with Jest

## 📋 Table of Contents

- [Setup Instructions](#-setup-instructions)
- [Architecture Approach](#-architecture-approach)
- [Validation Logic Explanation](#-validation-logic-explanation)
- [Project Structure](#-project-structure)
- [Technologies Used](#-technologies-used)
- [Future Improvements](#-future-improvements)
- [Testing](#-testing)

## 🛠️ Setup Instructions

### Prerequisites

- Node.js 18+ installed
- npm or yarn package manager

### Installation

1. **Clone or navigate to the project directory**
   ```bash
   cd /path/to/untitled\ folder
   ```

2. **Install dependencies**
   ```bash
   npm install
   ```

3. **Configure environment variables**
   
   Copy `.env.example` to `.env`:
   ```bash
   cp .env.example .env
   ```
   
   Edit `.env` with your configuration:
   ```env
   NEXT_PUBLIC_FORM_API_URL=https://mocki.io/v1/785fb08b-0435-4ba4-8dd4-17bb658262cd
   NEXT_PUBLIC_USE_MOCK_DATA=false
   NEXT_PUBLIC_APP_NAME=Dynamic Form Builder
   NEXT_PUBLIC_APP_DESCRIPTION=Build forms dynamically from JSON schema
   ```

4. **Run the development server**
   ```bash
   npm run dev
   ```

5. **Open your browser**
   
   Navigate to [http://localhost:3000](http://localhost:3000)

### Build for Production

```bash
# Create production build
npm run build

# Start production server
npm start
```

### Run Tests

```bash
# Run all tests
npm test

# Run tests in watch mode
npm run test:watch

# Run tests with coverage
npm run test:coverage
```

## 🏗️ Architecture Approach

### Design Philosophy

The application follows a **component-based architecture** with clear separation of concerns:

1. **Presentation Layer** - React components for UI
2. **State Management** - Context API for global state
3. **Business Logic** - Custom validation and utility functions
4. **Data Layer** - API integration with fallback system

### Key Architectural Decisions

#### 1. **Context API over Redux**

**Why:** For form state management, Context API provides sufficient functionality without the overhead of Redux.

```
FormContext
├── formData (field values)
├── errors (validation errors)
├── touchedFields (user interactions)
├── isPreviewMode (modal state)
└── Methods (updateField, validate, submit)
```

**Benefits:**
- Simpler code with less boilerplate
- No external dependencies
- Easier to understand and maintain
- Sufficient for form-specific state

#### 2. **Custom Validation Engine**

**Why:** Built from scratch without form libraries (Formik, React Hook Form) to demonstrate deep understanding of validation logic.

**Components:**
- `validateField()` - Single field validation
- `validateForm()` - Full form validation
- `isFormValid()` - Check form validity
- `scrollToField()` - UX enhancement for errors

#### 3. **Component Composition**

Reusable UI components for consistency:

```
ui/
├── Button.tsx     - Reusable button with variants
├── Card.tsx       - Consistent card layout
└── Container.tsx  - Layout wrapper
```

#### 4. **Fallback System**

**Mock Data Strategy:**
- Primary: Fetch from API
- Fallback: Use mock data if API fails
- Environment variable control

**Benefits:**
- Works offline
- Development without API dependency
- Resilient to network issues

### Data Flow

```
┌─────────────┐
│  API/Mock   │
└──────┬──────┘
       │ Fetch Schema
       ▼
┌─────────────────┐
│  FormBuilder    │
│  (orchestrator) │
└────────┬────────┘
         │ Render Fields
         ▼
┌──────────────────┐
│  DynamicField    │
│  (5 field types) │
└────────┬─────────┘
         │ User Input
         ▼
┌──────────────────┐
│   FormContext    │
│  (global state)  │
└────────┬─────────┘
         │ Validate
         ▼
┌──────────────────┐
│   validation.ts  │
│  (custom logic)  │
└────────┬─────────┘
         │ Errors?
         ▼
┌──────────────────┐
│  PreviewModal    │
│  (if no errors)  │
└──────────────────┘
```

### State Management Flow

```
User types in field
    ↓
DynamicField onChange
    ↓
updateField(fieldId, value) in Context
    ↓
formData updated
    ↓
Auto-save to localStorage
    ↓
validateSingleField(fieldId) if touched
    ↓
Update errors state
    ↓
Re-render with inline errors
```

## 🔍 Validation Logic Explanation

### Core Validation Functions

Located in `src/lib/validation.ts` - **134 lines of custom validation code**.

#### 1. `validateField(field, value)`

Validates a single field based on its configuration.

**Parameters:**
- `field` - Field configuration (type, label, validation rules)
- `value` - Current field value

**Returns:** Error message string or empty string if valid

**Logic Flow:**
```typescript
1. Check if field is required
   - If required and empty → return "{label} is required"
   - For checkboxes: false is considered empty

2. Skip other validations if empty and not required

3. Number validations (if type === 'number')
   - Check min value
   - Check max value

4. String length validations (if type === 'text' or 'date')
   - Check minLength
   - Check maxLength

5. Select validations (if type === 'select')
   - Check if value is in allowed options

6. Return empty string if all validations pass
```

**Example:**
```typescript
const field = {
  id: 'age',
  label: 'Age',
  type: 'number',
  required: true,
  validation: { min: 18, max: 65 }
};

validateField(field, 15); 
// Returns: "Age must be at least 18"

validateField(field, 25); 
// Returns: "" (valid)
```

#### 2. `validateForm(fields, formData)`

Validates all fields in the form at once.

**Parameters:**
- `fields` - Array of field configurations
- `formData` - Object containing all field values

**Returns:** Object mapping field IDs to error messages

**Logic:**
```typescript
1. Initialize empty errors object
2. Loop through each field in schema
3. Get value from formData
4. Call validateField() for each
5. If error exists, add to errors object
6. Return errors object
```

**Example:**
```typescript
const errors = validateForm(fields, formData);
// Returns: { age: "Age is required", email: "Email is required" }
```

#### 3. `isFormValid(errors)`

Checks if the form has any validation errors.

**Parameters:**
- `errors` - Errors object from validateForm()

**Returns:** Boolean (true if no errors)

**Logic:**
```typescript
return Object.keys(errors).length === 0;
```

#### 4. `scrollToField(fieldId)`

Scrolls to the first invalid field for better UX.

**Logic:**
```typescript
1. Find DOM element by field ID
2. Scroll element into view smoothly
3. Focus the element
```

### Validation Rules Supported

| Rule | Type | Example | Description |
|------|------|---------|-------------|
| `required` | Boolean | `required: true` | Field must have a value |
| `min` | Number | `validation: { min: 18 }` | Minimum numeric value |
| `max` | Number | `validation: { max: 65 }` | Maximum numeric value |
| `minLength` | Number | `validation: { minLength: 3 }` | Minimum string length |
| `maxLength` | Number | `validation: { maxLength: 100 }` | Maximum string length |
| `options` | Array | `options: ['a', 'b']` | Allowed select values |

### Touch-Based Validation Strategy

Fields only show errors after user interaction:

```typescript
1. User focuses on field
2. User types/selects value
3. User leaves field (blur event)
4. Field marked as "touched"
5. Validation runs
6. Error displayed inline (if any)
```

**Benefits:**
- No errors on page load
- Better UX (not overwhelming)
- Validates in real-time after first touch

### Conditional Field Logic

Fields can conditionally appear based on other field values:

```typescript
// Example: Lawyer License field only shows if profession is "Lawyer"
{
  id: 'lawyerLicense',
  label: 'Lawyer License Number',
  type: 'text',
  required: true,
  conditionalOn: {
    field: 'profession',
    value: 'Lawyer'
  }
}
```

**Implementation:**
```typescript
function shouldShowField(field) {
  if (!field.conditionalOn) return true;
  
  const { field: dependentField, value: requiredValue } = field.conditionalOn;
  return formData[dependentField] === requiredValue;
}
```

## 📁 Project Structure

```
src/
├── app/
│   ├── layout.tsx           # Root layout with providers
│   ├── page.tsx             # Main page
│   ├── loading.tsx          # Loading skeleton
│   ├── error.tsx            # Error boundary
│   └── globals.css          # Global styles + animations
├── components/
│   ├── FormBuilder.tsx      # Main form orchestrator (299 lines)
│   ├── DynamicField.tsx     # Field renderer (227 lines)
│   ├── PreviewModal.tsx     # Preview dialog (233 lines)
│   ├── ThemeToggle.tsx      # Dark mode toggle
│   ├── KeyboardShortcuts.tsx # Keyboard help dialog
│   ├── SkipToContent.tsx    # Accessibility skip link
│   └── ui/
│       ├── Button.tsx       # Reusable button
│       ├── Card.tsx         # Reusable card
│       └── Container.tsx    # Layout container
├── contexts/
│   └── FormContext.tsx      # Global form state (205 lines)
├── lib/
│   ├── validation.ts        # Custom validation engine (134 lines)
│   ├── mockData.ts          # Fallback schema data
│   └── utils.ts             # Utility functions
├── types/
│   └── index.ts             # TypeScript definitions
└── lib/__tests__/
    └── validation.test.ts   # Unit tests (28 tests)
```

## 🛠️ Technologies Used

### Core Stack
- **Next.js 15.5.9** - React framework with App Router
- **React 18.3.1** - UI library
- **TypeScript 5.7.3** - Type safety (strict mode)
- **TailwindCSS 3.4.17** - Utility-first styling

### State Management
- **React Context API** - Global form state
- **localStorage** - Draft persistence

### Testing
- **Jest** - Test runner
- **React Testing Library** - Component testing
- **@testing-library/jest-dom** - DOM matchers

### Development Tools
- **ESLint** - Code linting
- **PostCSS** - CSS processing
- **TypeScript Strict Mode** - Zero `any` types

## 🚀 Future Improvements

### 1. Enhanced Validation

**Regex Pattern Validation**
```typescript
validation: {
  pattern: /^[A-Za-z0-9._%+-]+@[A-Za-z0-9.-]+\.[A-Z|a-z]{2,}$/,
  patternMessage: "Invalid email format"
}
```

**Custom Validation Functions**
```typescript
validation: {
  custom: (value) => {
    if (value.includes('admin')) {
      return "Username cannot contain 'admin'";
    }
    return null;
  }
}
```

**Async Validation**
```typescript
// Check username availability
validation: {
  async: async (value) => {
    const response = await fetch(`/api/check-username?username=${value}`);
    const { available } = await response.json();
    return available ? null : "Username already taken";
  }
}
```

**Cross-Field Validation**
```typescript
// Password confirmation
validation: {
  matchesField: 'password',
  message: "Passwords must match"
}
```

### 2. Additional Field Types

**Rich Text Editor**
```typescript
{
  type: 'richtext',
  label: 'Description',
  toolbar: ['bold', 'italic', 'link']
}
```

**File Upload**
```typescript
{
  type: 'file',
  label: 'Resume',
  accept: '.pdf,.doc,.docx',
  maxSize: 5242880, // 5MB
  multiple: false
}
```

**Multi-Select Dropdown**
```typescript
{
  type: 'multiselect',
  label: 'Skills',
  options: ['React', 'Node.js', 'Python'],
  maxSelections: 5
}
```

**Date Range Picker**
```typescript
{
  type: 'daterange',
  label: 'Project Duration',
  validation: {
    minDays: 1,
    maxDays: 365
  }
}
```

**Rating Field**
```typescript
{
  type: 'rating',
  label: 'Satisfaction',
  max: 5,
  icon: 'star'
}
```

### 3. Enhanced Preview Features

**PDF Export**
```typescript
// Generate PDF from form data
const exportToPDF = () => {
  const pdf = new jsPDF();
  pdf.text('Form Submission', 10, 10);
  // Add form data
  pdf.save('form-submission.pdf');
};
```

**Email Submission**
```typescript
// Send form data via email
const submitViaEmail = async (data) => {
  await fetch('/api/send-email', {
    method: 'POST',
    body: JSON.stringify({
      to: 'admin@example.com',
      subject: 'New Form Submission',
      data
    })
  });
};
```

**Print Functionality**
```typescript
// Print-optimized view
const printPreview = () => {
  window.print();
};
```

### 4. Form Analytics

**Track Field Interactions**
```typescript
analytics.track('field_focused', {
  fieldId: 'email',
  timestamp: Date.now()
});
```

**Completion Rate Tracking**
```typescript
const completionRate = (completedFields / totalFields) * 100;
```

**Error Rate Analysis**
```typescript
const errorRate = (fieldsWithErrors / totalFields) * 100;
```

**Time-to-Submit Metrics**
```typescript
const timeToSubmit = submitTime - formLoadTime;
```

### 5. Advanced Features

**Multi-Step Forms**
```typescript
// Wizard-style forms
const steps = [
  { title: 'Personal Info', fields: ['name', 'email'] },
  { title: 'Address', fields: ['street', 'city'] },
  { title: 'Review', fields: [] }
];
```

**Form Templates**
```typescript
// Save and reuse form configurations
const templates = {
  'contact-form': { fields: [...] },
  'survey-form': { fields: [...] }
};
```

**Draft Auto-Recovery**
```typescript
// Recover drafts after browser crash
useEffect(() => {
  const draft = localStorage.getItem('form_draft');
  if (draft && confirm('Recover unsaved draft?')) {
    setFormData(JSON.parse(draft));
  }
}, []);
```

**Internationalization (i18n)**
```typescript
// Multi-language support
const translations = {
  en: { required: 'This field is required' },
  es: { required: 'Este campo es obligatorio' }
};
```

**Form Versioning**
```typescript
// Track form schema versions
const schema = {
  version: '1.2.0',
  fields: [...]
};
```

### 6. Performance Optimizations

**Field-Level Code Splitting**
```typescript
const RichTextEditor = dynamic(() => import('./RichTextEditor'), {
  loading: () => <Skeleton />
});
```

**Virtual Scrolling for Large Forms**
```typescript
// Only render visible fields
<VirtualList
  items={fields}
  renderItem={(field) => <DynamicField field={field} />}
/>
```

**Debounced Validation**
```typescript
// Wait for user to stop typing
const debouncedValidate = debounce(validateField, 300);
```

### 7. Security Enhancements

**XSS Protection**
```typescript
// Sanitize user input
import DOMPurify from 'dompurify';
const clean = DOMPurify.sanitize(userInput);
```

**CSRF Protection**
```typescript
// Include CSRF token in submissions
headers: {
  'X-CSRF-Token': csrfToken
}
```

**Rate Limiting**
```typescript
// Prevent abuse
const rateLimiter = rateLimit({
  windowMs: 15 * 60 * 1000, // 15 minutes
  max: 100 // limit each IP to 100 requests per windowMs
});
```

### 8. Testing Improvements

**Component Tests**
```typescript
// Test FormBuilder component
test('renders all fields from schema', () => {
  render(<FormBuilder />);
  expect(screen.getByLabelText('Name')).toBeInTheDocument();
});
```

**Integration Tests**
```typescript
// Test complete form flow
test('submits form successfully', async () => {
  const user = userEvent.setup();
  render(<FormBuilder />);
  
  await user.type(screen.getByLabelText('Name'), 'John Doe');
  await user.click(screen.getByText('Submit'));
  
  expect(screen.getByText('Form Preview')).toBeInTheDocument();
});
```

**E2E Tests with Playwright**
```typescript
test('complete user journey', async ({ page }) => {
  await page.goto('http://localhost:3000');
  await page.fill('input[name="email"]', 'test@example.com');
  await page.click('button[type="submit"]');
  await expect(page.locator('.preview-modal')).toBeVisible();
});
```

## 🧪 Testing

### Running Tests

```bash
# Run all tests
npm test

# Watch mode (re-runs on file changes)
npm run test:watch

# With coverage report
npm run test:coverage
```

### Test Coverage

Current test suite: **28 passing tests**

**Coverage Areas:**
- ✅ Required field validation
- ✅ Number min/max validation
- ✅ Text length validation
- ✅ Select options validation
- ✅ Optional field handling
- ✅ Checkbox validation
- ✅ Date field validation
- ✅ Form-level validation
- ✅ Edge cases

### Example Test

```typescript
describe('validateField - Number validation', () => {
  const numberField = {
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

  it('returns empty string for valid number', () => {
    const error = validateField(numberField, 25);
    expect(error).toBe('');
  });
});
```

## 🎯 Key Features Explained

### 1. Conditional Fields

Fields can show/hide based on other field values:

```typescript
// In your schema
{
  id: 'lawyerLicense',
  label: 'Lawyer License Number',
  type: 'text',
  required: true,
  conditionalOn: {
    field: 'profession',  // Watch this field
    value: 'Lawyer'       // Show when it equals this
  }
}
```

### 2. Auto-save to localStorage

Form drafts are automatically saved:

```typescript
// In FormContext.tsx
useEffect(() => {
  if (Object.keys(formData).length > 0) {
    localStorage.setItem('form_draft_data', JSON.stringify(formData));
  }
}, [formData]);

// On mount, restore draft
useEffect(() => {
  const saved = localStorage.getItem('form_draft_data');
  if (saved) {
    setFormData(JSON.parse(saved));
  }
}, []);
```

### 3. Theme Toggle

Dark mode with persistence:

```typescript
// Saves to localStorage
localStorage.setItem('theme', 'dark');

// Applies class to HTML element
document.documentElement.classList.add('dark');
```

### 4. Keyboard Navigation

Full keyboard support:
- **Tab** - Navigate forward
- **Shift+Tab** - Navigate backward
- **Enter** - Submit/activate
- **Space** - Toggle checkboxes
- **Escape** - Close modals
- **?** - Show keyboard shortcuts

## 📄 License

This project is part of an assignment demonstration.

## 👤 Author

Built with ❤️ using Next.js, React, and TypeScript.

---

**Live Demo:** [http://localhost:3000](http://localhost:3000) (when running locally)

**Documentation:** See `PROJECT_OVERVIEW.md` for detailed architecture information.
