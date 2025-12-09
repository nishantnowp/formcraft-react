# Hidden Fields Validation Issue - Problem Analysis

## The Problem

When using dependency overrides to clear validators (`validators: {}`) when fields become hidden, the validation errors are **NOT automatically removed** from the form state. This causes `form.isValid` to still consider hidden field errors, blocking form submission.

## Root Causes

### Problem 1: `handleChange` doesn't re-validate when dependencies change

**Location**: `src/hooks/useForm.ts` (around line 164-189)

**Current Behavior**:
- `handleChange` only validates when the field's value changes
- If a field becomes hidden due to dependency change, its existing errors remain in state
- Even though the effective field now has `validators: {}`, the old errors are not cleared

**Problematic Code**:
```typescript
const handleChange = useCallback((path: string, value: FormValue) => {
  const field = configResult.lookup[path];
  if (!field) return;

  const oldValue = values[path];
  
  // Update value
  setValue(path, value);
  
  // Run validation - BUT this only runs when THIS field changes
  // It doesn't re-validate when OTHER fields change (dependency triggers)
  const fieldErrors = configResult.validation.validateField(path, value);
  setError(path, fieldErrors);
  
  // ... rest of code
}, [configResult.lookup, configResult.validation, values, setValue, setError, ...]);
```

**Issue**: When `userType` changes from `'business'` to `'individual'`, the `companyName` field's `handleChange` is not called, so its errors remain.

---

### Problem 2: `triggerValidation` uses base field, not effective field

**Location**: `src/hooks/useForm.ts` (around line 246-262)

**Current Behavior**:
- `triggerValidation` uses `configResult.validation.validateField()` which uses the **base field** configuration
- It doesn't consider dependency overrides
- Even if you manually call `triggerValidation()`, it will validate with wrong validators

**Problematic Code**:
```typescript
const triggerValidation = useCallback(async (fields?: string[]): Promise<boolean> => {
  const fieldsToValidate = fields || configResult.fields.map(f => f.path);
  
  const newErrors: ValidationErrors = {};
  let allValid = true;

  fieldsToValidate.forEach(path => {
    // ❌ Uses base field validation, NOT effective field with dependency overrides
    const fieldErrors = configResult.validation.validateField(path, values[path]);
    if (fieldErrors.length > 0) {
      newErrors[path] = fieldErrors;
      allValid = false;
    }
  });

  setErrors(prev => ({ ...prev, ...newErrors }));
  return allValid;
}, [configResult.fields, configResult.validation, values]);
```

**Issue**: If you call `form.triggerValidation()`, it validates hidden fields using their base validators, ignoring the `validators: {}` override.

---

### Problem 3: No automatic error clearing when visibility changes

**Location**: `src/hooks/useForm.ts` (dependency resolution effect)

**Current Behavior**:
- There's a `useEffect` that watches dependencies, but it only emits events
- It does **NOT** clear errors when fields become hidden
- Errors persist in `form.errors` state even after fields are hidden

**Missing Logic**:
```typescript
// This effect exists but doesn't clear errors:
useEffect(() => {
  const prevDeps = prevDependenciesRef.current;
  
  dependencies.forEach((resolution, path) => {
    const prevResolution = prevDeps.get(path);
    
    // ❌ MISSING: Clear errors when field becomes hidden
    if (prevResolution?.isVisible && !resolution.isVisible) {
      // Should clear errors here, but doesn't!
    }
    
    // Only emits events...
  });
  
  prevDependenciesRef.current = dependencies;
}, [dependencies, ...]);
```

**Issue**: Even though dependency overrides set `validators: {}`, the existing errors in state are never cleared.

---

### Problem 4: `isValid` checks ALL errors (partially fixed in newer code)

**Location**: `src/hooks/useForm.ts` (around line 143-148)

**Current Behavior** (in some versions):
```typescript
const isValid = useMemo(() => {
  // ❌ Checks ALL errors, including hidden fields
  return Object.values(errors).every(fieldErrors => fieldErrors.length === 0);
}, [errors]);
```

**Should be**:
```typescript
const isValid = useMemo(() => {
  // ✅ Only check visible fields
  return configResult.fields
    .filter(field => isFieldVisible(field.path))
    .every(field => !errors[field.path] || errors[field.path].length === 0);
}, [errors, configResult.fields, isFieldVisible]);
```

**Issue**: Even if errors exist for hidden fields, they shouldn't block form submission.

---

## Why Dependency Override `validators: {}` Doesn't Work Alone

Setting `validators: {}` in dependency overrides **does prevent NEW validation errors** when:
- The field is validated using `getEffectiveField()` (like in `handleSubmit`)
- The validation function checks `if (!field.validators)` and returns empty errors

However, it **does NOT**:
- Clear existing errors that were set before the field became hidden
- Trigger re-validation of dependent fields when dependency values change
- Automatically update `form.errors` state when visibility changes

---

## The Flow of the Problem

1. User selects `userType = 'business'` → `companyName` becomes visible with validators
2. User interacts with `companyName` but leaves it empty → Validation error is set in `form.errors['companyName']`
3. User changes `userType = 'individual'` → `companyName` becomes hidden with `validators: {}`
4. **Problem**: `form.errors['companyName']` still contains the old errors
5. `form.isValid` checks all errors → Still sees `companyName` errors → Blocks submission

---

## Workaround Required

Until the library is fixed, you **still need** a `useEffect` workaround:

```typescript
useEffect(() => {
  // Clear errors for fields that just became hidden
  const errorsToClear: string[] = [];
  
  form.fields.forEach((field) => {
    if (!form.isFieldVisible(field.path)) {
      if (form.errors[field.path]?.length > 0) {
        errorsToClear.push(field.path);
      }
    }
  });
  
  if (errorsToClear.length > 0) {
    errorsToClear.forEach((path) => {
      form.setError(path, []);
    });
  }
}, [form.values.userType, form]); // Watch the dependency field
```

---

## Summary

The dependency override `validators: {}` approach is **correct in concept** but incomplete because:

1. ✅ It prevents new validation errors (when validation uses effective field)
2. ❌ It doesn't clear existing errors in state
3. ❌ It doesn't trigger re-validation of dependent fields
4. ❌ `handleChange` doesn't re-run when dependencies change
5. ❌ `triggerValidation` doesn't use effective fields

**The library needs to automatically clear errors when fields become hidden.**

