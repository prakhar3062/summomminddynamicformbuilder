# Testing Guide
## Running Tests

### Run all tests
```bash
npm test
```

### Run tests in watch mode
```bash
npm run test:watch
```

### Run tests with coverage report
```bash
npm run test:coverage
```

## Test Files

### Validation Tests (`src/lib/__tests__/validation.test.ts`)
Comprehensive tests for the custom validation engine:
- Required field validation
- Number min/max validation
- Text length validation
- Select option validation
- Optional field handling
- Form-level validation
- Edge cases and special characters

## Test Coverage Goals

- ✅ Validation logic: 100% coverage target
- ✅ All validation rules tested
- ✅ Edge cases covered
- ✅ Boundary values tested

## Future Test Additions

### Component Tests
- `FormBuilder.tsx` - Form rendering and submission
- `DynamicField.tsx` - Field type rendering
- `PreviewModal.tsx` - Modal behavior
- Context API state management

### Integration Tests
- Complete form flow (fill → validate → submit)
- Conditional field rendering
- localStorage auto-save
- API data fetching with mocks

### E2E Tests (Future)
- Cypress or Playwright for end-to-end testing
- Full user journey testing
- Cross-browser compatibility
