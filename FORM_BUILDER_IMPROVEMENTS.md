# Form Builder Library - Proposed Improvements & Enhancements

This document outlines potential improvements and enhancements for the FormCraft React form builder library based on real-world usage patterns and developer feedback.

---

## Table of Contents

1. [Hidden Fields Management](#1-hidden-fields-management)
2. [Field Register/Unregister API](#2-field-registerunregister-api)
3. [Cross-Field Validation Enhancement](#3-cross-field-validation-enhancement)
4. [Improved isValid Calculation](#4-improved-isvalid-calculation)
5. [Submission Value Filtering](#5-submission-value-filtering)
6. [Better TypeScript Support](#6-better-typescript-support)
7. [Dynamic Field Addition/Removal](#7-dynamic-field-additionremoval)

---

## 1. Hidden Fields Management

### Current Issue

When fields become hidden due to dependencies:

- ❌ Validation errors remain in `form.errors` and block submission
- ❌ Field values remain in `form.values` and are included in submission
- ❌ `form.isValid` considers errors from hidden fields
- ❌ Manual cleanup required via `useEffect` workarounds

### Expected Behavior

Hidden fields should be automatically handled:

- ✅ Validation errors automatically cleared when fields become hidden
- ✅ Field values cleared (or filtered from submission)
- ✅ `form.isValid` only considers visible fields
- ✅ `handleSubmit` only includes visible field values

### Proposed Implementation

```typescript
// In useFormConfig hook
useEffect(() => {
  const errorsToClear: string[] = [];
  const valuesToClear: string[] = [];

  configResult.fields.forEach((field) => {
    if (!isFieldVisible(field.path)) {
      // Auto-clear errors
      if (errors[field.path]?.length > 0) {
        errorsToClear.push(field.path);
      }
      // Auto-clear values (configurable)
      if (options.clearHiddenFieldValues !== false) {
        valuesToClear.push(field.path);
      }
    }
  });

  if (errorsToClear.length > 0) {
    errorsToClear.forEach((path) => setError(path, []));
  }

  if (valuesToClear.length > 0) {
    valuesToClear.forEach((path) => setValue(path, ''));
  }
}, [dependencies, errors, values, isFieldVisible]);
```

### Priority: **HIGH** 🔴

**Impact**: Affects all forms with conditional fields. Currently requires manual workarounds.

---

## 2. Field Register/Unregister API

### Current Issue

- ❌ No dynamic field management API
- ❌ Cannot add/remove fields at runtime
- ❌ Unlike react-hook-form's `register()`/`unregister()` pattern
- ❌ Fields must be defined statically in the model

### Proposed API

```typescript
interface UseFormConfigReturn {
  // ... existing methods

  // Dynamic field management
  registerField(field: FieldProps, index?: number): void;
  unregisterField(fieldKey: string): void;
  updateField(fieldKey: string, updates: Partial<FieldProps>): void;
  getField(fieldKey: string): ConfigField | undefined;
}
```

### Usage Example

```typescript
const form = useFormConfig(initialModel, options);

// Add field dynamically
form.registerField({
  key: 'dynamicField',
  type: 'text',
  label: 'Dynamic Field',
  validators: { required: true },
});

// Remove field
form.unregisterField('dynamicField');

// Update existing field
form.updateField('existingField', {
  label: 'Updated Label',
  validators: { required: false },
});
```

### Priority: **MEDIUM** 🟡

**Impact**: Enables dynamic forms but may require significant refactoring.

---

## 3. Cross-Field Validation Enhancement

### Current Issue

- ❌ Custom validators only receive the field value, not other field values
- ❌ Cross-field validation requires manual `useEffect` workarounds
- ❌ No built-in way to validate based on other fields

### Proposed Enhancement

#### Option A: Enhanced Custom Validator

```typescript
validators: {
  custom: (value, formValues, fieldPath) => {
    // Now has access to all form values
    if (value < formValues.minValue) {
      return ['Must be greater than min value'];
    }
    return [];
  };
}
```

#### Option B: Cross-Field Validator Helper

```typescript
import { createCrossFieldValidator } from '@dynamic_forms/react';

const model: FormModel = [
  {
    key: 'startDate',
    type: 'date',
    label: 'Start Date',
    validators: {
      required: true,
      crossField: createCrossFieldValidator({
        dependsOn: ['endDate'],
        validate: (value, formValues) => {
          if (new Date(value) > new Date(formValues.endDate)) {
            return ['Start date must be before end date'];
          }
          return [];
        },
      }),
    },
  },
];
```

### Priority: **HIGH** 🔴

**Impact**: Common use case (date ranges, dependent validation, etc.)

---

## 4. Improved isValid Calculation

### Current Issue

```typescript
// Current implementation
const isValid = useMemo(() => {
  return Object.values(errors).every((fieldErrors) => fieldErrors.length === 0);
}, [errors]);
```

- ❌ Checks ALL fields, including hidden ones
- ❌ Doesn't respect field visibility
- ❌ Blocks submission when hidden fields have errors

### Proposed Implementation

```typescript
const isValid = useMemo(() => {
  return configResult.fields
    .filter((field) => isFieldVisible(field.path))
    .every((field) => !errors[field.path] || errors[field.path].length === 0);
}, [errors, dependencies, isFieldVisible]);
```

### Priority: **HIGH** 🔴

**Impact**: Critical for conditional forms to work correctly.

---

## 5. Submission Value Filtering

### Current Issue

```typescript
// Current - includes hidden fields
await onSubmit(values); // { userType: 'individual', companyName: '...', taxId: '...' }
```

- ❌ Hidden fields included in submission
- ❌ Manual filtering required in submit handler

### Proposed Implementation

```typescript
// In handleSubmit
const visibleValues = Object.fromEntries(
  configResult.fields
    .filter((field) => isFieldVisible(field.path))
    .map((field) => [field.path, values[field.path]]),
);

await onSubmit(visibleValues);
```

### Configuration Option

```typescript
useFormConfig(model, {
  includeHiddenFieldsInSubmit: false, // default: false
});
```

### Priority: **MEDIUM** 🟡

**Impact**: Better data cleanliness, but easy to work around.

---

## 6. Better TypeScript Support

### Current Issues

- ❌ Model arrays need explicit `FormModel` type annotation
- ❌ `type` property inferred as `string` instead of literal union
- ❌ Generic form values typing could be improved

### Proposed Enhancements

#### A. Better Type Inference

```typescript
// Helper function for better type inference
import { defineFormModel } from '@dynamic_forms/react';

const model = defineFormModel([
  {
    key: 'name',
    type: 'text', // Now properly inferred as literal type
    label: 'Name',
  },
]);
```

#### B. Generic Form Values

```typescript
interface MyFormValues {
  name: string;
  email: string;
  age: number;
}

const form = useFormConfig<MyFormValues>(model, options);
// form.values is now typed as MyFormValues
```

### Priority: **LOW** 🟢

**Impact**: Developer experience improvement, but current typing works.

---

## 7. Dynamic Field Addition/Removal

### Current Issue

- ❌ Model is static - cannot modify fields after initialization
- ❌ Need to recreate entire form to add/remove fields

### Proposed Enhancement

Allow model updates:

```typescript
const form = useFormConfig(model, options);

// Update model dynamically
form.updateModel(newModel);

// Or use immutable update
const updatedForm = form.withModel(newModel);
```

### Priority: **LOW** 🟢

**Impact**: Advanced use case, most forms don't need this.

---

## 8. Batch Operations API

### Proposed Enhancement

```typescript
interface UseFormConfigReturn {
  // Batch operations
  setMultipleValues(updates: Record<string, FormValue>): void;
  setMultipleErrors(errors: ValidationErrors): void;
  clearAllErrors(): void;
  clearAllValues(): void;
  resetToDefaults(): void;
}
```

### Usage

```typescript
// Set multiple values at once
form.setMultipleValues({
  firstName: 'John',
  lastName: 'Doe',
  email: 'john@example.com',
});

// Clear all errors
form.clearAllErrors();
```

### Priority: **LOW** 🟢

**Impact**: Convenience feature, can be done with loops.

---

## 9. Validation Debouncing

### Current Issue

- ❌ Validation runs on every change
- ❌ No debouncing option for expensive validations

### Proposed Enhancement

```typescript
useFormConfig(model, {
  validationOptions: {
    debounce: 300, // milliseconds
    validateOnChange: true,
    validateOnBlur: true,
  },
});
```

### Priority: **LOW** 🟢

**Impact**: Performance optimization, most validations are fast.

---

## 10. Field-Level Error Messages Configuration

### Current Issue

- ❌ Error messages are hardcoded in validators
- ❌ No easy way to customize error messages per field

### Proposed Enhancement

```typescript
const model: FormModel = [
  {
    key: 'email',
    type: 'text',
    label: 'Email',
    validators: {
      required: true,
      pattern: /^[^\s@]+@[^\s@]+\.[^\s@]+$/,
    },
    errorMessages: {
      required: 'Please enter your email address',
      pattern: 'Please enter a valid email address',
    },
  },
];
```

### Priority: **MEDIUM** 🟡

**Impact**: Better UX and internationalization support.

---

## 11. Form State Persistence

### Proposed Enhancement

```typescript
useFormConfig(model, {
  persistence: {
    key: 'my-form-state',
    storage: 'localStorage', // or 'sessionStorage'
    excludeFields: ['password', 'ssn'], // Sensitive fields
  },
});
```

Automatically saves/restores form state on mount/unmount.

### Priority: **LOW** 🟢

**Impact**: Nice-to-have feature, easy to implement manually.

---

## 12. Better Array Field Management

### Current Issue

- ❌ Array field manipulation is basic
- ❌ No validation for array item uniqueness
- ❌ Limited array-specific validators

### Proposed Enhancement

```typescript
{
  key: 'tags',
  type: 'array',
  label: 'Tags',
  validators: {
    required: true,
    minItems: 1,
    maxItems: 10,
    unique: true, // No duplicate values
    customArrayItem: (items) => {
      // Validate entire array
      return [];
    }
  }
}
```

### Priority: **MEDIUM** 🟡

**Impact**: Better array field handling for complex forms.

---

## Implementation Priority Summary

### 🔴 High Priority (Critical Issues)

1. **Hidden Fields Management** - Blocks conditional forms
2. **Cross-Field Validation** - Common use case
3. **Improved isValid Calculation** - Blocks submission incorrectly

### 🟡 Medium Priority (Significant Improvements)

4. **Field Register/Unregister API** - Dynamic form support
5. **Submission Value Filtering** - Data cleanliness
6. **Error Messages Configuration** - Better UX

### 🟢 Low Priority (Nice-to-Have)

7. **Better TypeScript Support** - DX improvement
8. **Dynamic Field Addition** - Advanced use case
9. **Batch Operations** - Convenience
10. **Validation Debouncing** - Performance
11. **Form State Persistence** - Convenience
12. **Array Field Enhancements** - Feature completeness

---

## Notes

- These improvements are based on real-world usage patterns
- Comparison with react-hook-form patterns where applicable
- All improvements should maintain backward compatibility
- Consider breaking changes only for major version bumps

---

## Contribution Guidelines

When implementing these improvements:

1. Add comprehensive tests
2. Update documentation
3. Provide migration guide if breaking changes
4. Update examples to demonstrate new features
5. Consider performance impact
