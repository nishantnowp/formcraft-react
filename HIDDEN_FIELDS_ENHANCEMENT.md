# Hidden Fields Enhancement Proposal

## Current Issue

The form builder library has a gap in handling hidden fields:

1. **No field-level register/unregister API**: Unlike react-hook-form, there's no way to dynamically add/remove fields with their validation
2. **Hidden fields included in submission**: `handleSubmit` passes ALL values, including hidden fields
3. **Hidden field errors block submission**: `form.isValid` checks ALL errors, not just visible fields
4. **No automatic cleanup**: Errors and values for hidden fields are not automatically cleared

## Current Behavior

```typescript
// When a field becomes hidden:
// ❌ Validation errors remain in form.errors
// ❌ Field values remain in form.values
// ❌ form.isValid considers hidden field errors
// ❌ handleSubmit includes hidden field values
```

## Expected Behavior (Should be handled internally)

```typescript
// When a field becomes hidden:
// ✅ Validation errors should be automatically cleared
// ✅ Field values should be cleared (or filtered from submission)
// ✅ form.isValid should only consider visible fields
// ✅ handleSubmit should only include visible field values
```

## Workaround (Current Implementation)

Users must manually handle this with `useEffect`:

```typescript
useEffect(() => {
  // Clear errors for hidden fields
  form.fields.forEach((field) => {
    if (!form.isFieldVisible(field.path)) {
      if (form.errors[field.path]?.length > 0) {
        form.setError(field.path, []);
      }
      // Optionally clear values
      form.setValue(field.path, '');
    }
  });
}, [form.values.triggerField, form]);

// Filter values in submit handler
const handleSubmit = (values: any) => {
  const visibleValues: any = {};
  form.fields.forEach((field) => {
    if (form.isFieldVisible(field.path)) {
      visibleValues[field.path] = values[field.path];
    }
  });
  // Use visibleValues instead of values
};
```

## Recommended Library Enhancement

The library should automatically handle hidden fields:

### 1. Auto-clear errors for hidden fields
```typescript
// In useFormConfig hook, add useEffect:
useEffect(() => {
  const errorsToClear: string[] = [];
  configResult.fields.forEach(field => {
    if (!isFieldVisible(field.path) && errors[field.path]?.length > 0) {
      errorsToClear.push(field.path);
    }
  });
  if (errorsToClear.length > 0) {
    errorsToClear.forEach(path => setError(path, []));
  }
}, [dependencies, errors, isFieldVisible]);
```

### 2. Make `isValid` only consider visible fields
```typescript
const isValid = useMemo(() => {
  return form.fields
    .filter(field => isFieldVisible(field.path))
    .every(field => !errors[field.path] || errors[field.path].length === 0);
}, [errors, dependencies, isFieldVisible]);
```

### 3. Filter hidden fields from submission
```typescript
// In handleSubmit:
const visibleValues = Object.fromEntries(
  configResult.fields
    .filter(field => isFieldVisible(field.path))
    .map(field => [field.path, values[field.path]])
);
await onSubmit(visibleValues);
```

### 4. Optional: Add field register/unregister API
```typescript
interface UseFormConfigReturn {
  // ... existing methods
  registerField(field: FieldProps): void;
  unregisterField(fieldKey: string): void;
}
```

## Comparison with react-hook-form

react-hook-form provides:
- `register()` / `unregister()` for dynamic field management
- Automatic handling of unmounted fields
- `watch()` with field filtering

This library should provide similar capabilities for better developer experience.

## Impact

**Current**: Users must manually handle hidden fields (error-prone, repetitive)

**With Enhancement**: Hidden fields are handled automatically (better DX, fewer bugs)

