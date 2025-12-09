# Form Builder Internal Architecture - Complete Technical Guide

This document provides a comprehensive, step-by-step explanation of how the FormCraft React form builder library works internally. It covers all interfaces, types, functions, and data flow from FormModel definition to rendered UI.

---

## Table of Contents

1. [Overview & Architecture](#1-overview--architecture)
2. [Type System](#2-type-system)
3. [Step 1: FormModel Definition](#3-step-1-formmodel-definition)
4. [Step 2: Configuration Generation (`createFormConfig`)](#4-step-2-configuration-generation-createformconfig)
5. [Step 3: Dependency Resolution](#5-step-3-dependency-resolution)
6. [Step 4: Validation System](#6-step-4-validation-system)
7. [Step 5: React Hook Integration (`useForm`)](#7-step-5-react-hook-integration-useformconfig)
8. [Step 6: UI Rendering (`FormRenderer`)](#8-step-6-ui-rendering-formrenderer)
9. [Step 7: Plugin System](#9-step-7-plugin-system)
10. [Data Flow Diagrams](#10-data-flow-diagrams)
11. [Extension Points](#11-extension-points)

---

## 1. Overview & Architecture

### Architecture Layers

```
┌─────────────────────────────────────────┐
│      Application Layer (Your Code)      │
│  - FormModel Definition                 │
│  - useForm Hook                   │
│  - FormRenderer Component               │
└─────────────────────────────────────────┘
                    │
┌─────────────────────────────────────────┐
│         React Hook Layer                │
│  - useForm                        │
│  - State Management (values, errors)    │
│  - Event Handlers                       │
└─────────────────────────────────────────┘
                    │
┌─────────────────────────────────────────┐
│         Core Configuration Layer        │
│  - createFormConfig                     │
│  - Dependency Resolution                │
│  - Validation Rules                     │
└─────────────────────────────────────────┘
                    │
┌─────────────────────────────────────────┐
│         Model/Type Layer                │
│  - FormModel                            │
│  - FieldProps                           │
│  - ConfigField                          │
└─────────────────────────────────────────┘
```

### Key Principles

1. **Configuration-First**: Core logic is framework-agnostic
2. **Separation of Concerns**: Config generation, state management, and UI rendering are separate
3. **Reactive Dependencies**: Fields react to other field values automatically
4. **Extensible**: Plugin system for custom functionality

---

## 2. Type System

### Core Type Definitions

#### `FieldType`

```typescript
type FieldType = 'text' | 'number' | 'select' | 'date' | 'array' | 'checkbox';
```

Defines the supported field types in the system.

#### `FormValue`

```typescript
type FormValue =
  | string
  | number
  | boolean
  | Date
  | Record<string, unknown>
  | unknown[];
```

All possible values a form field can hold.

#### `FormValues`

```typescript
type FormValues = Record<string, FormValue>;
// Example: { firstName: 'John', age: 30, agree: true }
```

A map of field paths to their values.

#### `ValidationErrors`

```typescript
type ValidationErrors = Record<string, string[]>;
// Example: { firstName: ['First name is required'], email: ['Invalid email format'] }
```

A map of field paths to their validation error messages.

#### `TouchedFields`

```typescript
type TouchedFields = Record<string, boolean>;
// Example: { firstName: true, lastName: false }
```

Tracks which fields have been interacted with.

---

### Model Layer Types

#### `FieldProps` (Input Schema)

```typescript
interface FieldProps {
  key: string; // Unique identifier (becomes object key in FormValues)
  type: FieldType; // Field type
  renderer?: string; // Custom renderer key
  label: string; // Display label
  defaultValue?: unknown; // Default value

  validators?: {
    // Validation rules
    required?: boolean;
    min?: number;
    max?: number;
    pattern?: RegExp;
    custom?: (value: unknown) => string[];
    decimal_places?: number;
    minItems?: number;
    maxItems?: number;
  };

  layout?: {
    // Grid layout options
    row?: number;
    col?: number;
    rowSpan?: number;
    colSpan?: number;
    className?: string;
  };

  disabled?: boolean; // Field is disabled
  hidden?: boolean; // Field is hidden (can be overridden)

  options?: () => Promise<OptionItem[]>; // Static options for select

  dynamicOptions?: {
    // Dynamic options (depend on other fields)
    trigger: string[]; // Field keys that trigger reload
    loader: (values: Record<string, unknown>) => Promise<OptionItem[]>;
  };

  dependencies?: {
    // Conditional field behavior
    field: string; // Field key to depend on
    condition: (v: unknown) => boolean; // Condition function
    overrides: Partial<FieldProps>; // Properties to override when condition is true
  }[];

  itemModel?: FormModel; // Model for array items (only for type='array')
  meta?: Record<string, unknown>; // Arbitrary metadata
  flags?: Record<string, boolean>; // Feature flags
  section?: FieldSectionRef; // Section assignment
}
```

#### `FormModel` (Input)

```typescript
type FormModel = FieldProps[];
// An array of FieldProps - this is what you define
```

#### `ConfigField` (Internal Runtime Representation)

```typescript
interface ConfigField extends FieldProps {
  id: string; // UUID generated during config creation
  path: string; // Dot-notation path (e.g., 'firstName', 'address.street', 'items[0].name')
}
```

**Key Difference**: `FieldProps` is what you provide, `ConfigField` is the internal enriched version with `id` and `path`.

---

### Configuration Types

#### `FormConfig` (Basic Config)

```typescript
interface FormConfig {
  fields: ConfigField[]; // All processed fields
  lookup: Record<string, ConfigField>; // Fast path → field lookup
}
```

#### `EnhancedFormConfig` (Extended Config)

```typescript
interface EnhancedFormConfig extends FormConfig {
  metadata: {
    fieldCount: number;
    hasArrayFields: boolean;
    hasDependencies: boolean;
    hasValidation: boolean;
    requiredFields: string[];
    optionalFields: string[];
  };
  computed: {
    dependencyGraph: Map<string, string[]>; // Which fields depend on which
    validationRules: Map<string, ValidationRule[]>; // Validation rules per field
    defaultValues: FormValues; // Computed default values
  };
}
```

#### `FormConfigOptions` (Input Options)

```typescript
interface FormConfigOptions {
  flags?: Record<string, boolean>; // Feature flags for conditional fields
  initialValues?: FormValues; // Initial form values
  enableDependencies?: boolean; // Enable dependency resolution (default: true)
  enableValidation?: boolean; // Enable validation (default: true)
}
```

#### `FormConfigResult` (Output)

```typescript
interface FormConfigResult {
  config: EnhancedFormConfig;
  fields: ConfigField[];
  lookup: Record<string, ConfigField>;
  dependencies: Map<string, DependencyResolution>;
  validation: {
    validateField: (path: string, value: FormValue) => string[];
    validateAll: (values: FormValues) => ValidationErrors;
  };
  state: {
    getFieldVisibility: (path: string, values: FormValues) => boolean;
    getFieldDisabled: (path: string, values: FormValues) => boolean;
    getEffectiveField: (path: string, values: FormValues) => ConfigField;
  };
}
```

---

### Dependency Resolution Types

#### `DependencyResolution`

```typescript
interface DependencyResolution {
  field: string; // Field path
  dependsOn: string[]; // Array of field paths this field depends on
  isVisible: boolean; // Computed visibility (after dependency evaluation)
  isDisabled: boolean; // Computed disabled state (after dependency evaluation)
  overrides: Partial<FieldProps>; // Merged overrides from all matching dependencies
}
```

---

### Validation Types

#### `ValidationRule`

```typescript
interface ValidationRule {
  type:
    | 'required'
    | 'min'
    | 'max'
    | 'pattern'
    | 'custom'
    | 'minItems'
    | 'maxItems'
    | 'decimal_places';
  value?: unknown; // Rule parameter (e.g., min: 5 → value: 5)
  message?: string; // Error message template
  validator?: (value: unknown) => string[]; // For custom rules
}
```

---

## 3. Step 1: FormModel Definition

### What You Provide

```typescript
const model: FormModel = [
  {
    key: 'firstName',
    type: 'text',
    label: 'First Name',
    validators: { required: true, min: 2 },
  },
  {
    key: 'email',
    type: 'text',
    label: 'Email',
    validators: {
      required: true,
      pattern: /^[^\s@]+@[^\s@]+\.[^\s@]+$/,
    },
  },
];
```

This is a **declarative schema** - you're describing what the form should look like, not how to render it.

---

## 4. Step 2: Configuration Generation (`createFormConfig`)

**Location**: `src/core/config/buildFormConfig.ts`

### Purpose

Transforms your `FormModel` into a rich configuration object that the rest of the system can use.

### Function Signature

```typescript
function createFormConfig(
  model: FormModel,
  options: FormConfigOptions = {},
): FormConfigResult;
```

### Step-by-Step Process

#### Step 2.1: Initialize Data Structures

```typescript
const fields: ConfigField[] = [];
const lookup: Record<string, ConfigField> = {};
const dependencyGraph = new Map<string, string[]>();
const validationRules = new Map<string, ValidationRule[]>();
const dependencies = new Map<string, DependencyResolution>();
const defaultValues: FormValues = { ...initialValues };
```

- `fields`: Array of all processed fields
- `lookup`: Fast O(1) path → field lookup
- `dependencyGraph`: Maps field path → array of fields that depend on it
- `validationRules`: Maps field path → array of validation rules
- `dependencies`: Maps field path → dependency resolution metadata
- `defaultValues`: Merged default values from model and options

#### Step 2.2: Traverse Model (Recursive Function)

```typescript
function traverse(items: FormModel, parentPath = '') {
  items.forEach((field, _index) => {
    // ... process each field
  });
}
```

**For each field in the model:**

##### a) Flag Filtering

```typescript
if (field.flags) {
  const flagKeys = Object.keys(field.flags);
  if (flagKeys.some((k) => !flags[k])) return; // Skip if flag not enabled
}
```

##### b) Path Generation

```typescript
const path = parentPath ? `${parentPath}.${field.key}` : field.key;
// Examples:
// - Top-level: 'firstName'
// - Nested: 'address.street'
// - Array item: 'items[0].name'
```

##### c) ID Generation

```typescript
const id = uuidv4(); // Generate unique ID for React keys
```

##### d) Create ConfigField

```typescript
const configField: ConfigField = {
  ...field, // Spread all FieldProps
  id, // Add generated ID
  path, // Add computed path
  defaultValue: field.defaultValue as FormValue | undefined,
};

fields.push(configField);
lookup[path] = configField;
```

##### e) Default Values

```typescript
if (field.defaultValue !== undefined && field.defaultValue !== null) {
  defaultValues[path] = field.defaultValue as FormValue;
}
```

##### f) Dependency Processing

```typescript
if (enableDependencies && field.dependencies) {
  const dependsOn: string[] = [];

  field.dependencies.forEach((dep) => {
    const depPath = parentPath ? `${parentPath}.${dep.field}` : dep.field;
    dependsOn.push(depPath);

    // Build dependency graph (reverse: which fields depend on this one)
    if (!dependencyGraph.has(depPath)) {
      dependencyGraph.set(depPath, []);
    }
    dependencyGraph.get(depPath)!.push(path);
  });

  // Store initial dependency metadata
  dependencies.set(path, {
    field: path,
    dependsOn,
    isVisible: !field.hidden, // Initial visibility
    isDisabled: !!field.disabled, // Initial disabled state
    overrides: {}, // Empty initially, filled during runtime
  });
}
```

**Dependency Graph Example**:

```
If fieldB depends on fieldA:
  dependencyGraph['fieldA'] = ['fieldB']

This allows us to quickly find: "When fieldA changes, which fields need re-evaluation?"
```

##### g) Validation Rule Extraction

```typescript
if (enableValidation && field.validators) {
  const rules = extractValidationRules(configField);
  if (rules.length > 0) {
    validationRules.set(path, rules);
  }
}
```

**`extractValidationRules`** (from `src/core/validation/validation.ts`):

```typescript
function extractValidationRules(
  field: FieldProps | ConfigField,
): ValidationRule[] {
  const rules: ValidationRule[] = [];

  if (field.validators?.required) {
    rules.push({
      type: 'required',
      message: `${field.label} is required.`,
    });
  }

  if (field.validators?.min != null) {
    rules.push({
      type: 'min',
      value: field.validators.min,
      message: `${field.label} must be ≥ ${field.validators.min}.`,
    });
  }

  // ... similar for max, pattern, custom, etc.

  return rules;
}
```

##### h) Array Item Traversal

```typescript
if (field.type === 'array' && field.itemModel) {
  traverse(field.itemModel, `${path}[0]`);
  // Recursively process array item model
  // Path becomes 'items[0].name', 'items[0].price', etc.
}
```

#### Step 2.3: Build Metadata

```typescript
const requiredFields = Array.from(validationRules.entries())
  .filter(([_, rules]) => rules.some((rule) => rule.type === 'required'))
  .map(([path, _]) => path);

const optionalFields = fields
  .map((field) => field.path)
  .filter((path) => !requiredFields.includes(path));

const metadata = {
  fieldCount: fields.length,
  hasArrayFields: fields.some((field) => field.type === 'array'),
  hasDependencies: dependencies.size > 0,
  hasValidation: validationRules.size > 0,
  requiredFields,
  optionalFields,
};
```

#### Step 2.4: Apply Plugin Extensions

```typescript
const baseFormConfig: FormConfig = {
  fields: baseConfig.fields,
  lookup: baseConfig.lookup,
};
const extendedBase = applyConfigExtensions(model, baseFormConfig);
```

**`applyConfigExtensions`** (from `src/plugins/index.ts`):

```typescript
function applyConfigExtensions(
  model: FormModel,
  config: FormConfig,
): FormConfig {
  const extenders = pluginRegistry.getConfigExtenders();
  return extenders.reduce((currentConfig, plugin) => {
    try {
      return plugin.extendConfig!(model, currentConfig);
    } catch (error) {
      console.warn(`Plugin "${plugin.name}" extendConfig failed:`, error);
      return currentConfig;
    }
  }, config);
}
```

Plugins can modify the config (add fields, modify properties, etc.).

#### Step 2.5: Create Validation Functions

```typescript
const validateField = (path: string, value: FormValue): string[] => {
  if (!enableValidation) return [];
  const field = config.lookup[path];
  if (!field) return [];
  return coreValidateField(field, value);
};

const validateAll = enableValidation
  ? createFormValidator(config.fields)
  : (): ValidationErrors => ({});
```

**`coreValidateField`** (from `src/core/validation/validation.ts`):

```typescript
function validateField(
  field: FieldProps | ConfigField,
  value: FormValue,
): string[] {
  const errors: string[] = [];

  if (!field.validators) return errors;

  // Required validation
  if (field.validators.required && (value === '' || value == null)) {
    errors.push(`${field.label} is required.`);
    return errors; // Early return
  }

  // Skip other validations if empty and not required
  if (value === '' || value == null) return errors;

  // Type-specific validations
  if (typeof value === 'number') {
    if (field.validators.min != null && value < field.validators.min) {
      errors.push(`${field.label} must be ≥ ${field.validators.min}.`);
    }
    // ... max, decimal_places
  }

  if (typeof value === 'string') {
    if (field.validators.pattern && !field.validators.pattern.test(value)) {
      errors.push(`${field.label} has invalid format.`);
    }
    // ... min, max length
  }

  if (Array.isArray(value)) {
    if (
      field.validators.minItems != null &&
      value.length < field.validators.minItems
    ) {
      errors.push(
        `${field.label} must have at least ${field.validators.minItems} items.`,
      );
    }
    // ... maxItems
  }

  // Custom validation
  if (field.validators.custom) {
    try {
      const customErrors = field.validators.custom(value);
      if (Array.isArray(customErrors)) {
        errors.push(...customErrors);
      }
    } catch (error) {
      console.error(`Custom validation error:`, error);
      errors.push(`${field.label} validation failed.`);
    }
  }

  // Plugin validation
  if ('id' in field && 'path' in field) {
    const pluginErrors = runPluginValidation(field as ConfigField, value);
    errors.push(...pluginErrors);
  }

  return errors;
}
```

#### Step 2.6: Create State Query Functions

```typescript
const stateQueries = createFieldStateQueries(config.fields);

// Returns:
{
  getFieldVisibility: (path: string, values: FormValues): boolean => { ... },
  getFieldDisabled: (path: string, values: FormValues): boolean => { ... },
  getEffectiveField: (path: string, values: FormValues): ConfigField | null => { ... },
}
```

#### Step 2.7: Return Result

```typescript
return {
  config: EnhancedFormConfig,      // Full config with metadata
  fields: ConfigField[],            // All fields
  lookup: Record<string, ConfigField>,  // Fast lookup
  dependencies: Map<...>,           // Dependency metadata
  validation: {                     // Validation functions
    validateField,
    validateAll,
  },
  state: {                          // State query functions
    getFieldVisibility,
    getFieldDisabled,
    getEffectiveField,
  },
};
```

---

## 5. Step 3: Dependency Resolution

**Location**: `src/core/dependencies/dependencies.ts`

### Purpose

Evaluates field dependencies at runtime to determine visibility, disabled state, and property overrides.

### Key Functions

#### `evaluateFieldDependencies`

**Purpose**: Evaluates dependencies for a single field.

**Signature**:

```typescript
function evaluateFieldDependencies(
  field: ConfigField,
  values: FormValues,
  allFields: ConfigField[],
): DependencyResolution;
```

**Process**:

```typescript
function evaluateFieldDependencies(field, values, allFields) {
  let isVisible = !field.hidden; // Start with base visibility
  let isDisabled = !!field.disabled; // Start with base disabled state
  let overrides: Partial<FieldProps> = {};
  const dependsOn = field.dependencies?.map((d) => d.field) || [];

  if (!field.dependencies || field.dependencies.length === 0) {
    return { field: field.path, isVisible, isDisabled, overrides, dependsOn };
  }

  // Create field lookup for efficient access
  const fieldLookup = new Map(allFields.map((f) => [f.key, f]));

  // Process each dependency
  for (const dependency of field.dependencies) {
    const dependentField = fieldLookup.get(dependency.field);
    if (!dependentField) continue;

    const dependentValue = values[dependentField.path];

    try {
      // Evaluate the condition
      const conditionMet = dependency.condition(dependentValue);

      if (conditionMet) {
        const depOverrides = dependency.overrides;

        // Handle visibility override
        if (depOverrides.hidden !== undefined) {
          isVisible = !depOverrides.hidden;
        }

        // Handle disabled state override
        if (depOverrides.disabled !== undefined) {
          isDisabled = depOverrides.disabled;
        }

        // Merge all other overrides (validators, label, etc.)
        overrides = { ...overrides, ...depOverrides };
      }
    } catch (error) {
      console.error(`Error evaluating dependency:`, error);
    }
  }

  return { field: field.path, isVisible, isDisabled, overrides, dependsOn };
}
```

**Example**:

```typescript
// Field definition:
{
  key: 'companyName',
  hidden: true,
  dependencies: [
    {
      field: 'userType',
      condition: (value) => value === 'business',
      overrides: {
        hidden: false,
        validators: { required: true },
      },
    },
  ],
}

// When userType = 'business':
// - conditionMet = true
// - isVisible = true (because hidden: false in overrides)
// - overrides = { hidden: false, validators: { required: true } }

// When userType = 'individual':
// - conditionMet = false
// - isVisible = false (keeps base hidden: true)
// - overrides = {} (no overrides applied)
```

#### `evaluateAllDependencies`

**Purpose**: Evaluates dependencies for all fields.

**Signature**:

```typescript
function evaluateAllDependencies(
  fields: ConfigField[],
  values: FormValues,
): Map<string, DependencyResolution>;
```

**Process**:

```typescript
function evaluateAllDependencies(fields, values) {
  const resolutions = new Map<string, DependencyResolution>();

  // Sort fields topologically to ensure dependencies are evaluated in order
  const sortedFields = topologicalSort(fields);

  for (const field of sortedFields) {
    const resolution = evaluateFieldDependencies(field, values, fields);
    resolutions.set(field.path, resolution);
  }

  return resolutions;
}
```

**Topological Sort**:

```typescript
function topologicalSort(fields: ConfigField[]): ConfigField[] {
  const visited = new Set<string>();
  const visiting = new Set<string>();
  const sorted: ConfigField[] = [];
  const fieldMap = new Map(fields.map((f) => [f.key, f]));

  function visit(field: ConfigField) {
    if (visiting.has(field.key)) {
      console.warn(`Circular dependency detected: ${field.key}`);
      return;
    }

    if (visited.has(field.key)) return;

    visiting.add(field.key);

    // Visit dependencies first
    if (field.dependencies) {
      for (const dep of field.dependencies) {
        const depField = fieldMap.get(dep.field);
        if (depField) visit(depField);
      }
    }

    visiting.delete(field.key);
    visited.add(field.key);
    sorted.push(field);
  }

  for (const field of fields) {
    visit(field);
  }

  return sorted;
}
```

**Why Topological Sort?**

- Ensures fields are evaluated in dependency order
- Field A depends on B → B is evaluated first
- Prevents circular dependency issues

#### `getEffectiveFieldProps`

**Purpose**: Gets field properties with dependency overrides applied.

**Signature**:

```typescript
function getEffectiveFieldProps(
  field: ConfigField,
  values: FormValues,
  allFields: ConfigField[],
): ConfigField;
```

**Process**:

```typescript
function getEffectiveFieldProps(field, values, allFields) {
  const resolution = evaluateFieldDependencies(field, values, allFields);

  return {
    ...field, // Start with base field
    ...resolution.overrides, // Apply dependency overrides
    hidden: !resolution.isVisible, // Set hidden from computed visibility
    disabled: resolution.isDisabled, // Set disabled from computed state
    defaultValue: (resolution.overrides.defaultValue ?? field.defaultValue) as
      | FormValue
      | undefined,
  };
}
```

**Key Point**: This is what validation and rendering use - the "effective" field with all overrides applied.

---

## 6. Step 4: Validation System

**Location**: `src/core/validation/validation.ts`

### Validation Flow

```
User Input → handleChange → validateField → Update errors state
```

### `validateField` Function

**Complete Process** (already shown in Step 2.5, but here's the full breakdown):

1. **Check if validators exist**

   ```typescript
   if (!field.validators) return [];
   ```

2. **Required Validation** (Early Return)

   ```typescript
   if (required && (value === '' || value == null)) {
     errors.push(`${field.label} is required.`);
     return errors; // Don't check other rules if required field is empty
   }
   ```

3. **Skip if Empty** (and not required)

   ```typescript
   if (value === '' || value == null) return errors;
   ```

4. **Type-Specific Validations**
   - **Number**: `min`, `max`, `decimal_places`
   - **String**: `pattern`, `min` (length), `max` (length)
   - **Array**: `minItems`, `maxItems`

5. **Custom Validation**

   ```typescript
   if (custom) {
     const customErrors = custom(value);
     if (Array.isArray(customErrors)) {
       errors.push(...customErrors);
     }
   }
   ```

6. **Plugin Validation**
   ```typescript
   if ('id' in field && 'path' in field) {
     const pluginErrors = runPluginValidation(field as ConfigField, value);
     errors.push(...pluginErrors);
   }
   ```

### Validation Timing

- **On Change**: `handleChange` validates immediately
- **On Blur**: Can trigger validation (depends on implementation)
- **On Submit**: `handleSubmit` validates all visible fields

---

## 7. Step 5: React Hook Integration (`useForm`)

**Location**: `src/hooks/useForm.ts`

### Purpose

Bridges the core configuration system with React, providing state management and event handlers.

### Function Signature

```typescript
function useForm(
  model: FormModel,
  options: UseFormConfigOptions = {},
): UseFormConfigReturn;
```

### Step-by-Step Process

#### Step 5.1: Create Configuration

```typescript
const configResult = useMemo(
  () => createFormConfig(model, options),
  [model, options.flags, options.enableDependencies, options.enableValidation],
);
```

**Memoization**: Only recreates config if model or options change.

#### Step 5.2: Initialize State

```typescript
const initialValues = useMemo(() => {
  const baseValues: FormValues = {};

  // Initialize all fields with empty strings
  configResult.fields.forEach((field) => {
    baseValues[field.path] = '';
  });

  // Apply default values from config
  Object.assign(baseValues, configResult.config.computed.defaultValues);

  // Apply provided initial values (overrides defaults)
  Object.assign(baseValues, options.initialValues);

  return baseValues;
}, [
  configResult.fields,
  configResult.config.computed.defaultValues,
  options.initialValues,
]);
```

#### Step 5.3: React State

```typescript
const [values, setValues] = useState<FormValues>(initialValues);
const [errors, setErrors] = useState<ValidationErrors>({});
const [touched, setTouched] = useState<TouchedFields>({});
const [dynamicOptions, setDynamicOptions] = useState<Map<string, OptionItem[]>>(
  new Map(),
);
```

#### Step 5.4: Evaluate Dependencies

```typescript
const dependencies = useMemo(
  () => evaluateAllDependencies(configResult.fields, values),
  [configResult.fields, values],
);
```

**Re-evaluates whenever `values` change** - this is the reactivity mechanism.

#### Step 5.5: Computed Properties

```typescript
const isFieldVisible = useCallback(
  (path: string): boolean => {
    return configResult.state.getFieldVisibility(path, values);
  },
  [configResult.state, values],
);

const isFieldDisabled = useCallback(
  (path: string): boolean => {
    return configResult.state.getFieldDisabled(path, values);
  },
  [configResult.state, values],
);

const getEffectiveField = useCallback(
  (path: string): ConfigField => {
    return configResult.state.getEffectiveField(path, values);
  },
  [configResult.state, values],
);

const isDirty = useMemo(() => {
  return Object.keys(values).some(
    (key) => values[key] !== initialValuesRef.current[key],
  );
}, [values]);

const isValid = useMemo(() => {
  return Object.values(errors).every((fieldErrors) => fieldErrors.length === 0);
}, [errors]);
```

#### Step 5.6: State Management Functions

```typescript
const setValue = useCallback((path: string, value: FormValue) => {
  setValues((prev) => ({ ...prev, [path]: value }));
}, []);

const setTouchedField = useCallback(
  (path: string, touchedValue: boolean = true) => {
    setTouched((prev) => ({ ...prev, [path]: touchedValue }));
  },
  [],
);

const setError = useCallback((path: string, fieldErrors: string[]) => {
  setErrors((prev) => ({ ...prev, [path]: fieldErrors }));
}, []);
```

#### Step 5.7: Event Handlers

##### `handleChange`

```typescript
const handleChange = useCallback((path: string, value: FormValue) => {
  const field = configResult.lookup[path];
  if (!field) return;

  const oldValue = values[path];

  // Update value
  setValue(path, value);

  // Run validation using effective field
  const effectiveField = getEffectiveField(path);
  const fieldErrors = coreValidateField(effectiveField, value);
  setError(path, fieldErrors);

  // Emit event
  trackEvent('field:change', {
    fieldPath: path,
    fieldKey: field.key,
    oldValue,
    newValue: value,
    formValues: { ...values, [path]: value },
  }, analyticsHandler);

  // Call event hook
  options.eventHooks?.onFieldChange?.(path, value);
}, [configResult.lookup, values, setValue, setError, getEffectiveField, ...]);
```

##### `handleSubmit`

```typescript
const handleSubmit = useCallback(
  (onSubmit: SubmitHandler): SubmitFunction =>
    async (e?: React.SyntheticEvent) => {
      e?.preventDefault();

      // Validate all visible fields using effective field configuration
      const allErrors: ValidationErrors = {};
      configResult.fields.forEach(field => {
        if (isFieldVisible(field.path)) {
          const effectiveField = getEffectiveField(field.path);
          const fieldErrors = coreValidateField(effectiveField, values[field.path]);
          if (fieldErrors.length > 0) {
            allErrors[field.path] = fieldErrors;
          }
        }
      });
      setErrors(allErrors);

      const isFormValid = Object.keys(allErrors).length === 0;

      if (!isFormValid) return;

      // Call submit handler
      try {
        await onSubmit(values);
        options.eventHooks?.onFormSubmit?.(values);
      } catch (err) {
        console.error('Submission handler failed', err);
      }
    },
  [configResult.fields, values, isFieldVisible, getEffectiveField, ...]
);
```

#### Step 5.8: Dynamic Options Loading

```typescript
useEffect(() => {
  const loadDynamicOptions = async () => {
    const fieldsWithDynamicOptions = configResult.fields.filter(
      (f) => f.dynamicOptions,
    );

    // Build trigger map: which fields trigger which option reloads
    const triggerMap: Record<string, string[]> =
      fieldsWithDynamicOptions.reduce((acc, field) => {
        field.dynamicOptions!.trigger.forEach((key) => {
          if (!acc[key]) acc[key] = [];
          acc[key].push(field.path);
        });
        return acc;
      }, {});

    // Find changed fields
    const changedKeys = Object.keys(values).filter(
      (key) => values[key] !== initialValues[key],
    );
    const fieldsToUpdate = new Set<string>();

    // Find fields that need option reloads
    changedKeys.forEach((key) => {
      if (triggerMap[key]) {
        triggerMap[key].forEach((path) => fieldsToUpdate.add(path));
      }
    });

    // Reload options
    if (fieldsToUpdate.size > 0) {
      fieldsToUpdate.forEach(async (path) => {
        const field = configResult.lookup[path];
        if (field?.dynamicOptions) {
          const newOpts = await field.dynamicOptions.loader(values);
          setDynamicOptions((prev) => new Map(prev).set(path, newOpts));
        }
      });
    }
  };

  loadDynamicOptions();
}, [values, configResult.fields, configResult.lookup, initialValues]);
```

#### Step 5.9: Return Hook Result

```typescript
return {
  // Core configuration
  ...configResult,

  // State
  values,
  errors,
  touched,
  dynamicOptions,

  // State management
  setValue,
  setTouched: setTouchedField,
  setError,

  // Computed properties
  isFieldVisible,
  isFieldDisabled,
  getEffectiveField,
  isDirty,
  isValid,

  // Actions
  handleChange,
  handleBlur,
  handleFocus,
  handleSubmit,

  // Array operations
  addArrayItem,
  removeArrayItem,

  // Validation
  triggerValidation,

  // Utilities
  reset,
};
```

---

## 8. Step 6: UI Rendering (`FormRenderer`)

**Location**: `src/ui/FormRenderer.tsx`

### Purpose

Renders form fields based on configuration and form state.

### Component Signature

```typescript
function FormRenderer({
  config: FormConfig,
  form: UseFormReturn,
  renderers?: Partial<Record<ConfigField['type'], FieldRenderer>>,
  customRenderers?: Record<string, FieldRenderer>,
  className?: string,
  style?: React.CSSProperties,
}: FormRendererProps): React.JSX.Element
```

### Step-by-Step Process

#### Step 6.1: Merge Renderers

```typescript
const finalRenderers = { ...DEFAULT_RENDERERS, ...renderers };
```

**Default Renderers**:

```typescript
const DEFAULT_RENDERERS: Record<ConfigField['type'], FieldRenderer> = {
  text: TextInput,
  number: NumberInput,
  select: Dropdown,
  date: DatePicker,
  array: ArrayFieldWrapper,
  checkbox: CheckboxInput,
};
```

#### Step 6.2: Filter and Sort Fields

```typescript
const visibleFields = config.fields
  .filter((field) => form.isFieldVisible(field.path)) // Only visible fields
  .sort((a, b) => {
    const aRow = a.layout?.row ?? 0;
    const bRow = b.layout?.row ?? 0;
    if (aRow !== bRow) return aRow - bRow; // Sort by row first

    const aCol = a.layout?.col ?? 0;
    const bCol = b.layout?.col ?? 0;
    return aCol - bCol; // Then by column
  });
```

#### Step 6.3: Group Fields by Row

```typescript
const fieldsByRow = visibleFields.reduce(
  (acc, field) => {
    const row = field.layout?.row ?? 0;
    if (!acc[row]) acc[row] = [];
    acc[row].push(field);
    return acc;
  },
  {} as Record<number, ConfigField[]>,
);
```

#### Step 6.4: Render Field Function

```typescript
const renderField = (field: ConfigField): React.JSX.Element => {
  const effectiveField = form.getEffectiveField(field.path) || field;

  // 1. Check for custom renderer by key
  if (effectiveField.renderer && customRenderers[effectiveField.renderer]) {
    const CustomRenderer = customRenderers[effectiveField.renderer];
    return (
      <div key={field.id}>
        <CustomRenderer
          field={effectiveField}
          form={form}
          value={form.values[field.path]}
          onChange={(value) => form.handleChange(field.path, value)}
          onBlur={() => form.handleBlur(field.path)}
          onFocus={() => form.handleFocus(field.path)}
          error={form.errors[field.path]}
          touched={form.touched[field.path]}
          disabled={form.isFieldDisabled(field.path)}
          hidden={false}
        />
      </div>
    );
  }

  // 2. Check for plugin renderer
  const pluginRenderer = getPluginRenderer(effectiveField, form);
  if (pluginRenderer) {
    return <div key={field.id}>{pluginRenderer}</div>;
  }

  // 3. Use default renderer
  const Renderer = finalRenderers[effectiveField.type];
  if (!Renderer) {
    return <div key={field.id}>Unsupported field type: {effectiveField.type}</div>;
  }

  const fieldValue = form.values[field.path];
  const fieldErrors = form.errors[field.path];
  const fieldTouched = form.touched[field.path];
  const isDisabled = form.isFieldDisabled(field.path) || effectiveField.disabled;

  // Calculate grid styles
  const gridStyles: React.CSSProperties = {};
  if (effectiveField.layout) {
    const { col, colSpan, rowSpan } = effectiveField.layout;
    if (col !== undefined) gridStyles.gridColumnStart = col + 1;
    if (colSpan !== undefined) gridStyles.gridColumnEnd = `span ${colSpan}`;
    if (rowSpan !== undefined) gridStyles.gridRowEnd = `span ${rowSpan}`;
  }

  return (
    <div
      key={field.id}
      className={`form-field ${effectiveField.type} ${isDisabled ? 'disabled' : ''} ${fieldErrors?.length ? 'error' : ''}`}
      style={gridStyles}
      data-field-path={field.path}
      data-field-type={effectiveField.type}
    >
      <Renderer
        field={effectiveField}
        form={form}
        value={fieldValue}
        onChange={(value) => form.handleChange(field.path, value)}
        onBlur={() => form.handleBlur(field.path)}
        onFocus={() => form.handleFocus(field.path)}
        error={fieldErrors}
        touched={fieldTouched}
        disabled={isDisabled}
        hidden={false}
      />
    </div>
  );
};
```

#### Step 6.5: Choose Layout

```typescript
// Check if any field has grid layout
const hasGridLayout = visibleFields.some(field =>
  field.layout && (field.layout.row !== undefined || field.layout.col !== undefined)
);

if (hasGridLayout) {
  // Render as CSS Grid
  const maxRow = Math.max(...visibleFields.map(f => f.layout?.row ?? 0));
  const maxCol = Math.max(...visibleFields.map(f => f.layout?.col ?? 0));

  const gridStyle: React.CSSProperties = {
    display: 'grid',
    gridTemplateRows: `repeat(${maxRow + 1}, auto)`,
    gridTemplateColumns: `repeat(${maxCol + 1}, 1fr)`,
    gap: '1rem',
    ...style,
  };

  return (
    <div className="form-renderer grid-layout" style={gridStyle}>
      {visibleFields.map(renderField)}
    </div>
  );
}

// Default: Flow layout
return (
  <div className="form-renderer flow-layout" style={style}>
    {Object.entries(fieldsByRow)
      .sort(([a], [b]) => Number(a) - Number(b))
      .map(([, rowFields]) => (
        <div key={`row-${rowFields[0]?.layout?.row ?? 0}`} className="form-row">
          {rowFields.map(renderField)}
        </div>
      ))}
  </div>
);
```

---

## 9. Step 7: Plugin System

**Location**: `src/plugins/index.ts`

### Purpose

Allows extending form functionality without modifying core code.

### Plugin Interface

```typescript
interface FormPlugin {
  name: string;

  /** Modify config during creation */
  extendConfig?(model: FormModel, config: FormConfig): FormConfig;

  /** Add custom validation */
  onValidate?(field: ConfigField, value: unknown): string[];

  /** Override field rendering */
  renderField?(
    field: ConfigField,
    form: UseFormReturn,
  ): React.JSX.Element | null;
}
```

### Plugin Registry

```typescript
class PluginRegistry {
  private plugins: FormPlugin[] = [];

  register(plugin: FormPlugin): void {
    const existingIndex = this.plugins.findIndex((p) => p.name === plugin.name);
    if (existingIndex >= 0) {
      this.plugins[existingIndex] = plugin; // Replace
    } else {
      this.plugins.push(plugin); // Add new
    }
  }

  unregister(name: string): void {
    this.plugins = this.plugins.filter((p) => p.name !== name);
  }

  getConfigExtenders(): FormPlugin[] {
    return this.plugins.filter((p) => typeof p.extendConfig === 'function');
  }

  getValidators(): FormPlugin[] {
    return this.plugins.filter((p) => typeof p.onValidate === 'function');
  }

  getRenderers(): FormPlugin[] {
    return this.plugins.filter((p) => typeof p.renderField === 'function');
  }
}
```

### Usage Example

```typescript
registerPlugin({
  name: 'custom-validation',
  onValidate: (field, value) => {
    if (field.key === 'email' && typeof value === 'string') {
      if (!value.includes('@')) {
        return ['Email must contain @'];
      }
    }
    return [];
  },
});
```

---

## 10. Data Flow Diagrams

### Complete Flow: Model → Rendered UI

```
┌─────────────────────────────────────────────────────────────┐
│ 1. FormModel Definition                                     │
│    const model: FormModel = [{ key: 'name', ... }]         │
└────────────────────┬────────────────────────────────────────┘
                     │
                     ▼
┌─────────────────────────────────────────────────────────────┐
│ 2. createFormConfig(model, options)                         │
│    ├─ Traverse model                                        │
│    ├─ Generate IDs & paths                                  │
│    ├─ Extract validation rules                              │
│    ├─ Build dependency graph                                │
│    ├─ Apply plugin extensions                               │
│    └─ Create validation/state functions                     │
└────────────────────┬────────────────────────────────────────┘
                     │
                     ▼
┌─────────────────────────────────────────────────────────────┐
│ 3. useForm(model, options)                            │
│    ├─ Call createFormConfig                                 │
│    ├─ Initialize React state                                │
│    ├─ Evaluate dependencies                                 │
│    ├─ Create event handlers                                 │
│    └─ Return form object                                    │
└────────────────────┬────────────────────────────────────────┘
                     │
                     ▼
┌─────────────────────────────────────────────────────────────┐
│ 4. FormRenderer({ config, form })                           │
│    ├─ Filter visible fields                                 │
│    ├─ Sort by layout                                        │
│    ├─ Get effective field (with overrides)                  │
│    ├─ Choose renderer (custom/plugin/default)               │
│    └─ Render field component                                │
└────────────────────┬────────────────────────────────────────┘
                     │
                     ▼
┌─────────────────────────────────────────────────────────────┐
│ 5. User Interaction                                         │
│    User types in field → handleChange                       │
│    ├─ Update values state                                   │
│    ├─ Re-evaluate dependencies                              │
│    ├─ Validate field                                        │
│    └─ Update errors state                                   │
└────────────────────┬────────────────────────────────────────┘
                     │
                     ▼
┌─────────────────────────────────────────────────────────────┐
│ 6. React Re-render                                          │
│    State changes → FormRenderer re-renders                  │
│    ├─ Check field visibility                                │
│    ├─ Get effective field                                   │
│    └─ Update UI                                             │
└─────────────────────────────────────────────────────────────┘
```

### Dependency Resolution Flow

```
Form Values Change
       │
       ▼
evaluateAllDependencies()
       │
       ├─ Topological Sort (ensure order)
       │
       ├─ For each field:
       │   ├─ evaluateFieldDependencies()
       │   │   ├─ Check each dependency condition
       │   │   ├─ If condition met: apply overrides
       │   │   └─ Return DependencyResolution
       │   │
       │   └─ Store in Map<path, DependencyResolution>
       │
       └─ Return resolutions map
```

### Validation Flow

```
User Input (handleChange)
       │
       ▼
getEffectiveField(path)  ← Apply dependency overrides
       │
       ▼
validateField(effectiveField, value)
       │
       ├─ Check required
       ├─ Check type-specific rules
       ├─ Run custom validator
       ├─ Run plugin validators
       └─ Return errors[]
       │
       ▼
setError(path, errors)
       │
       ▼
form.errors updated → React re-render
```

---

## 11. Extension Points

### Where to Add Features

#### 1. New Field Type

**Steps**:

1. Add to `FieldType`: `type FieldType = 'text' | 'number' | ... | 'yourType'`
2. Create renderer component in `src/ui/renderers/YourTypeInput.tsx`
3. Add to `DEFAULT_RENDERERS` in `FormRenderer.tsx`
4. Update validation if needed

#### 2. New Validator

**Steps**:

1. Add to `validators` in `FieldProps` interface
2. Add validation logic in `validateField()` function
3. Add to `extractValidationRules()` if needed
4. Update `ValidationRule` type

#### 3. New Dependency Override Property

**Steps**:

1. Add property to `FieldProps` interface
2. Update `getEffectiveFieldProps()` to merge the property
3. Update `evaluateFieldDependencies()` if special handling needed

#### 4. Custom Plugin

**Steps**:

1. Create plugin object implementing `FormPlugin` interface
2. Register using `registerPlugin()`
3. Plugin hooks will be called automatically

#### 5. Custom Renderer

**Options**:

- **Per-field**: Set `renderer: 'myRenderer'` in field, pass to `FormRenderer` via `customRenderers`
- **Per-type**: Pass to `FormRenderer` via `renderers` prop
- **Plugin**: Use `renderField` in plugin

---

## Summary

The form builder works in these key stages:

1. **Model Definition**: You provide a declarative `FormModel`
2. **Config Generation**: `createFormConfig` transforms model into rich config
3. **Dependency Resolution**: Runtime evaluation of field dependencies
4. **Validation**: Rule-based validation with plugin support
5. **React Integration**: `useForm` provides state management
6. **UI Rendering**: `FormRenderer` renders fields based on config and state

**Key Design Patterns**:

- **Configuration-First**: Core logic is framework-agnostic
- **Reactive Dependencies**: Automatic re-evaluation when values change
- **Effective Fields**: Dependency overrides are merged at runtime
- **Plugin Architecture**: Extensible without modifying core
- **Separation of Concerns**: Config, state, and UI are separate layers

This architecture allows for:

- Easy extension (plugins, custom renderers)
- Framework independence (core doesn't depend on React)
- Performance (memoization, efficient lookups)
- Maintainability (clear separation of concerns)
