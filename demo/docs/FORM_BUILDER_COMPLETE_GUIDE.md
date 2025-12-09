# FormCraft React - Complete Form Builder Documentation

A comprehensive guide to the FormCraft React form builder library, covering all features, APIs, and usage patterns demonstrated in the demo application.

---

## Table of Contents

1. [Introduction](#1-introduction)
2. [Installation & Setup](#2-installation--setup)
3. [Core Concepts](#3-core-concepts)
4. [FormModel Schema](#4-formmodel-schema)
5. [Field Types](#5-field-types)
6. [Validation System](#6-validation-system)
7. [Dependencies & Conditional Logic](#7-dependencies--conditional-logic)
8. [Dynamic Options](#8-dynamic-options)
9. [React Hook API (`useForm`)](#9-react-hook-api-useform)
10. [Built-in UI Components](#10-built-in-ui-components)
11. [Event Hooks & Lifecycle](#11-event-hooks--lifecycle)
12. [Programmatic Field Updates](#12-programmatic-field-updates)
13. [Listening to Field Changes](#13-listening-to-field-changes)
14. [Array Fields](#14-array-fields)
15. [Custom Renderers](#15-custom-renderers)
16. [Layout & Grid System](#16-layout--grid-system)
17. [API-Driven Forms](#17-api-driven-forms)
18. [Complete Examples](#18-complete-examples)
19. [Best Practices](#19-best-practices)
20. [Troubleshooting](#20-troubleshooting)

---

## 1. Introduction

**FormCraft React** is a powerful, configuration-first form builder library for React applications. It provides:

- **Configuration-First Architecture**: Define forms using declarative `FormModel` schemas
- **Optional UI Components**: Use built-in renderers or build your own custom UI
- **Powerful Validation**: Built-in validators with conditional validation support
- **Dynamic Fields**: Show/hide fields, modify validation, and load options based on other field values
- **Type Safety**: Full TypeScript support
- **React Hooks API**: Simple, intuitive React integration with `useForm`
- **Event System**: Comprehensive event hooks for form lifecycle management

---

## 2. Installation & Setup

### Installation

```bash
npm install @dynamic_forms/react
```

### Basic Setup

```typescript
import { useForm, FormRenderer, FormModel } from '@dynamic_forms/react';
```

### TypeScript Support

The library is fully typed. Always type your model:

```typescript
const model: FormModel = [
  // ... field definitions
];
```

---

## 3. Core Concepts

### FormModel

A `FormModel` is an array of `FieldProps` that defines your form structure:

```typescript
type FormModel = FieldProps[];
```

### Form Configuration

The library processes your `FormModel` to generate:

- Field configuration with resolved dependencies
- Validation rules
- Field lookup maps
- Dependency graphs

### Form State

The `useForm` hook manages:

- **Values**: Current field values
- **Errors**: Validation error messages
- **Touched**: Which fields have been interacted with
- **Dynamic Options**: Resolved options for select fields

---

## 4. FormModel Schema

### FieldProps Interface

```typescript
interface FieldProps {
  key: string; // Unique field identifier (payload property name)
  type: FieldType; // Field type: 'text' | 'number' | 'select' | 'date' | 'array' | 'checkbox'
  label: string; // Display label
  renderer?: string; // Custom renderer key

  // Default values
  defaultValue?: unknown; // Default value for the field

  // Validation
  validators?: {
    required?: boolean;
    min?: number; // Min length/value
    max?: number; // Max length/value
    pattern?: RegExp; // Regex pattern
    custom?: (value: unknown) => string[]; // Custom validation function
    decimal_places?: number; // For number fields
    minItems?: number; // For array fields
    maxItems?: number; // For array fields
  };

  // Layout
  layout?: {
    row?: number; // Grid row position
    col?: number; // Grid column position
    rowSpan?: number; // Number of rows to span
    colSpan?: number; // Number of columns to span
    className?: string; // CSS class name
  };

  // State
  disabled?: boolean; // Field is disabled
  hidden?: boolean; // Field is hidden (can be overridden by dependencies)

  // Options (for select fields)
  options?: () => Promise<{ value: unknown; label: string }[]>;

  // Dynamic Options (for select fields that depend on other fields)
  dynamicOptions?: {
    trigger: string[]; // Field keys that trigger reload
    loader: (
      values: Record<string, unknown>,
    ) => Promise<{ value: unknown; label: string }[]>;
  };

  // Dependencies (conditional logic)
  dependencies?: {
    field: string; // Field key to depend on
    condition: (value: unknown) => boolean; // Condition function
    overrides: Partial<FieldProps>; // Properties to override when condition is true
  }[];

  // Array-specific
  itemModel?: FormModel; // Model for array items (only for type='array')

  // Metadata
  meta?: Record<string, unknown>; // Arbitrary annotations
  flags?: Record<string, boolean>; // Per-field feature toggles
  section?: FieldSectionRef; // Section assignment
}
```

### Basic Example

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
    label: 'Email Address',
    validators: {
      required: true,
      pattern: /^[^\s@]+@[^\s@]+\.[^\s@]+$/,
    },
  },
];
```

---

## 5. Field Types

### Text Fields

```typescript
{
  key: 'name',
  type: 'text',
  label: 'Full Name',
  validators: { required: true, min: 2, max: 50 },
}
```

### Number Fields

```typescript
{
  key: 'age',
  type: 'number',
  label: 'Age',
  validators: { required: true, min: 18, max: 100 },
}
```

### Select/Dropdown Fields

```typescript
{
  key: 'country',
  type: 'select',
  label: 'Country',
  validators: { required: true },
  options: async () => [
    { value: 'US', label: 'United States' },
    { value: 'CA', label: 'Canada' },
  ],
}
```

### Date Fields

```typescript
{
  key: 'birthDate',
  type: 'date',
  label: 'Date of Birth',
  validators: { required: true },
}
```

### Checkbox Fields

```typescript
{
  key: 'agreeToTerms',
  type: 'checkbox',
  label: 'I agree to the terms and conditions',
  validators: { required: true },
}
```

### Array Fields

```typescript
{
  key: 'teamMembers',
  type: 'array',
  label: 'Team Members',
  validators: { required: true, minItems: 1 },
  itemModel: [
    {
      key: 'name',
      type: 'text',
      label: 'Member Name',
      validators: { required: true },
    },
    {
      key: 'email',
      type: 'text',
      label: 'Email',
      validators: { required: true, pattern: /^\S+@\S+\.\S+$/ },
    },
  ],
}
```

---

## 6. Validation System

### Built-in Validators

#### Required

```typescript
validators: {
  required: true;
}
```

#### Min/Max Length

```typescript
validators: { min: 2, max: 50 }  // For text fields: character count
validators: { min: 18, max: 100 } // For number fields: numeric range
```

#### Pattern (Regex)

```typescript
validators: {
  pattern: /^[^\s@]+@[^\s@]+\.[^\s@]+$/,  // Email pattern
}
```

#### Custom Validation

```typescript
validators: {
  custom: (value: unknown) => {
    const errors: string[] = [];
    if (typeof value === 'string' && value.includes('spam')) {
      errors.push('Field cannot contain the word "spam"');
    }
    return errors;
  },
}
```

**Note**: Custom validators only receive the field's value, not other field values. For cross-field validation, use `useEffect` hooks (see [Cross-Field Validation](#cross-field-validation)).

#### Decimal Places (Number Fields)

```typescript
validators: {
  decimal_places: 2,  // Allows up to 2 decimal places
}
```

#### Array Validators

```typescript
validators: {
  required: true,
  minItems: 1,
  maxItems: 10,
}
```

### Validation Example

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
      pattern: /^\S+@\S+\.\S+$/,
    },
  },
  {
    key: 'age',
    type: 'number',
    label: 'Age',
    validators: { required: true, min: 18, max: 100 },
  },
];
```

### Accessing Validation Errors

```typescript
const form = useForm(model, options);

// Compute isValid manually (useForm doesn't expose isValid directly)
const isValid = useMemo(() => {
  return Object.values(form.errors).every((fieldErrors) => fieldErrors.length === 0);
}, [form.errors]);

// Get errors for a specific field
form.errors['firstName']; // string[] | undefined

// Check if field has been touched
form.touched['firstName']; // boolean | undefined
```

### Triggering Validation Manually

```typescript
// Validate all fields (useForm requires fieldsToValidate parameter)
await form.triggerValidation(Object.keys(form.values));

// Validate specific fields
await form.triggerValidation(['firstName', 'email']);
```

---

## 7. Dependencies & Conditional Logic

Dependencies allow fields to dynamically change their properties (visibility, disabled state, validation, etc.) based on other field values.

### Dependency Structure

```typescript
dependencies: [
  {
    field: 'otherFieldKey', // Field to watch
    condition: (value: unknown) => boolean, // Condition function
    overrides: Partial<FieldProps>, // Properties to override when condition is true
  },
];
```

### Conditional Visibility

```typescript
const model: FormModel = [
  {
    key: 'userType',
    type: 'select',
    label: 'User Type',
    validators: { required: true },
    options: async () => [
      { value: 'individual', label: 'Individual' },
      { value: 'business', label: 'Business' },
    ],
  },
  {
    key: 'companyName',
    type: 'text',
    label: 'Company Name',
    hidden: true, // Hidden by default
    validators: { required: true },
    dependencies: [
      {
        field: 'userType',
        condition: (value) => value === 'business',
        overrides: {
          hidden: false, // Show when userType is 'business'
          validators: { required: true, min: 2 },
        },
      },
      {
        field: 'userType',
        condition: (value) => value !== 'business',
        overrides: {
          hidden: true,
          validators: {}, // ⭐ Clear validators when hidden to prevent validation errors!
        },
      },
    ],
  },
];
```

**Important**: Always add a second dependency rule that clears validators (`validators: {}`) when the field becomes hidden. This prevents validation errors from blocking form submission. The validation system uses `getEffectiveField` which applies dependency overrides, so empty validators will skip validation for hidden fields.

### Conditional Validation

```typescript
const model: FormModel = [
  {
    key: 'country',
    type: 'select',
    label: 'Country',
    validators: { required: true },
    options: async () => [
      { value: 'US', label: 'United States' },
      { value: 'CA', label: 'Canada' },
    ],
  },
  {
    key: 'zipCode',
    type: 'text',
    label: 'ZIP/Postal Code',
    validators: {
      min: 3,
      max: 10,
    },
    dependencies: [
      {
        field: 'country',
        condition: (value) => value === 'US',
        overrides: {
          validators: {
            required: true,
            pattern: /^\d{5}(-\d{4})?$/, // US ZIP format
          },
        },
      },
      {
        field: 'country',
        condition: (value) => value === 'CA',
        overrides: {
          validators: {
            required: true,
            pattern: /^[A-Z]\d[A-Z] ?\d[A-Z]\d$/, // Canadian postal code format
          },
        },
      },
    ],
  },
];
```

### Multiple Dependencies

```typescript
const model: FormModel = [
  {
    key: 'hasVehicle',
    type: 'checkbox',
    label: 'Do you own a vehicle?',
  },
  {
    key: 'vehicleType',
    type: 'select',
    label: 'Vehicle Type',
    hidden: true,
    validators: { required: true },
    dependencies: [
      {
        field: 'hasVehicle',
        condition: (value) => value === true,
        overrides: { hidden: false },
      },
    ],
  },
  {
    key: 'insuranceProvider',
    type: 'select',
    label: 'Insurance Provider',
    hidden: true,
    validators: { required: true },
    dependencies: [
      {
        field: 'vehicleType',
        condition: (value) => value === 'car' || value === 'truck',
        overrides: { hidden: false },
      },
    ],
  },
];
```

### Checking Field Visibility/State

```typescript
const form = useForm(model, options);

// Check if field is visible
form.isFieldVisible('companyName'); // boolean

// Check if field is disabled
form.isFieldDisabled('companyName'); // boolean

// Get effective field properties (with dependencies applied)
const effectiveField = form.getEffectiveField('companyName');
```

### ✅ Solution: Clearing Validators for Hidden Fields

**The proper solution is to override validators to an empty object in dependencies when fields become hidden:**

```typescript
dependencies: [
  {
    field: 'userType',
    condition: (value) => value === 'business',
    overrides: {
      hidden: false,
      validators: { required: true, min: 2 }, // Validators when visible
    },
  },
  {
    field: 'userType',
    condition: (value) => value !== 'business',
    overrides: {
      hidden: true,
      validators: {}, // ⭐ Clear validators when hidden
    },
  },
];
```

**How it works:**

1. `getEffectiveField()` merges dependency overrides with the base field
2. When the field is hidden, the effective field has `validators: {}`
3. `validateField()` checks `if (!field.validators)` and returns empty errors
4. Therefore, `isValid` correctly ignores hidden fields

**No useEffect workaround needed!** The dependency system handles this automatically.

---

## 8. Dynamic Options

Dynamic options allow select fields to load their options based on other field values.

### Dynamic Options Structure

```typescript
dynamicOptions: {
  trigger: ['country'],  // Field keys that trigger reload
  loader: async (values: Record<string, unknown>) => {
    // Load options based on form values
    return [
      { value: 'NY', label: 'New York' },
      { value: 'CA', label: 'California' },
    ];
  },
}
```

### Example: Country → State

```typescript
const loadStates = async (country?: string) => {
  if (country === 'US') {
    return [
      { value: 'NY', label: 'New York' },
      { value: 'CA', label: 'California' },
      { value: 'TX', label: 'Texas' },
    ];
  }
  if (country === 'CA') {
    return [
      { value: 'ON', label: 'Ontario' },
      { value: 'BC', label: 'British Columbia' },
      { value: 'QC', label: 'Quebec' },
    ];
  }
  return [];
};

const model: FormModel = [
  {
    key: 'country',
    type: 'select',
    label: 'Country',
    validators: { required: true },
    options: async () => [
      { value: 'US', label: 'United States' },
      { value: 'CA', label: 'Canada' },
    ],
  },
  {
    key: 'state',
    type: 'select',
    label: 'State/Province',
    validators: { required: true },
    dynamicOptions: {
      trigger: ['country'],
      loader: async (values) => loadStates(values.country as string),
    },
  },
];
```

### Accessing Dynamic Options

```typescript
const form = useForm(model, options);
```

### Important: Clearing Dependent Field Values

**Neither `useForm` nor `useForm` automatically clears dependent field values when dynamic options change.**

When a parent field changes (e.g., changing country from 'US' to 'CA'), the dependent field (state) will still have its old value ('NY'), which may not exist in the new options. You need to manually clear it:

```typescript
import { useEffect, useRef } from 'react';

function DependentSelectForm() {
  const prevCountryRef = useRef('');
  const form = useForm(model, {
    initialValues: { country: '', state: '' },
  });

  // Clear state when country changes
  useEffect(() => {
    const currentCountry = String(form.values.country || '');
    if (prevCountryRef.current !== currentCountry) {
      prevCountryRef.current = currentCountry;
      if (form.values.state) {
        form.handleChange('state', '');
        form.setError('state', []);
      }
    }
  }, [form.values.country, form]);

  return <FormRenderer form={form} config={form.config} />;
}
```

**Note**: This applies to both `useForm` and `useForm` - they have identical behavior regarding value clearing.

### Example Usage

// Get dynamic options for a field
form.dynamicOptions.get('state'); // OptionItem[] | undefined

```

---

## 9. React Hook API (`useForm` & `useForm`)

The form builder provides multiple React hooks for form management. The primary hook is `useForm`, but there's also an enhanced version available in the examples folder.

### Available Hooks

#### `useForm` (Main Library Hook)

The `useForm` hook is the primary way to use the form builder in React. It's available from the main `@dynamic_forms/react` package.

#### `useForm` (Enhanced Wrapper - Examples Folder Only)

`useForm` is a wrapper around `useForm` (which internally uses `useForm`). It provides a slightly cleaner API but has the same functionality. It's available in the `examples` folder as part of the enhanced hooks utilities.

**Important Notes:**
- ✅ `useForm` is just a convenience wrapper - it doesn't add special value-clearing functionality
- ✅ Both hooks have the same behavior for dynamic options and dependencies
- ✅ Neither hook automatically clears dependent field values when options change (this requires manual handling)
- 📦 `useForm` is in the examples folder, not the main npm package

**Location:**
- Main library: `@dynamic_forms/react` → exports `useForm` and `useForm`
- Enhanced version: `examples/src/enhanced-hooks/useForm.ts`

**Relationship:**
```

useForm (examples folder)
└─> useForm (main library)
└─> useForm (main library)

````

### Basic Usage

#### Using `useForm` (Recommended)

```typescript
import { useForm, FormRenderer, FormModel } from '@dynamic_forms/react';

const model: FormModel = [
  // ... field definitions
];

function MyForm() {
  const form = useForm(model, {
    initialValues: {
      firstName: '',
      email: '',
    },
  });

  return (
    <form onSubmit={form.handleSubmit((values) => {
      console.log('Submitted:', values);
    })}>
      <FormRenderer form={form} config={form.config} />
      <button type="submit" disabled={!isValid}>
        Submit
      </button>
    </form>
  );
}
````

#### Using `useForm` (Examples Folder Only)

```typescript
// Note: This is only available in the examples folder, not in the main npm package
import { useForm } from '../../enhanced-hooks';
import { FormRenderer } from '@dynamic_forms/react';

function MyForm() {
  const form = useForm(model, {
    initialValues: { name: '', email: '' },
  });

  return <FormRenderer form={form} config={form.config} />;
}
```

**Key Points:**

- `useForm` is essentially the same as `useForm` - it's just a wrapper
- It's located in `examples/src/enhanced-hooks/` and is NOT part of the main npm package
- It doesn't add automatic value-clearing - you still need to handle that manually
- The examples folder uses it for cleaner syntax, but functionality is identical

### Hook Options

```typescript
interface UseFormConfigOptions {
  initialValues?: FormValues;
  formId?: string;
  enableAnalytics?: boolean;
  enableDependencies?: boolean;
  enableValidation?: boolean;
  flags?: Record<string, boolean>;
  eventHooks?: EventHooks;
}

interface EventHooks {
  onInit?: (field: ConfigField) => void;
  onFieldChange?: (path: string, value: FormValue) => void;
  onFieldBlur?: (path: string) => void;
  onFormSubmit?: (values: FormValues) => void;
}
```

### Hook Return Values

```typescript
interface UseFormConfigReturn {
  // Configuration
  config: EnhancedFormConfig;
  fields: ConfigField[];
  lookup: Record<string, ConfigField>;

  // State
  values: FormValues;
  errors: ValidationErrors;
  touched: TouchedFields;
  dynamicOptions: Map<string, OptionItem[]>;

  // Computed Properties
  isFieldVisible: (path: string) => boolean;
  isFieldDisabled: (path: string) => boolean;
  getEffectiveField: (path: string) => ConfigField;
  isDirty: boolean;
  isValid: boolean;

  // State Management
  setValue: (path: string, value: FormValue) => void;
  setTouched: (path: string, touched?: boolean) => void;
  setError: (path: string, errors: string[]) => void;

  // Actions
  handleChange: (path: string, value: FormValue) => void;
  handleBlur: (path: string) => void;
  handleFocus: (path: string) => void;
  handleSubmit: (onSubmit: SubmitHandler) => SubmitFunction;

  // Array Operations
  addArrayItem: (path: string) => void;
  removeArrayItem: (path: string, index: number) => void;

  // Validation
  triggerValidation: (fields?: string[]) => Promise<boolean>;

  // Utilities
  reset: (values?: FormValues) => void;
}
```

### Complete Example

```typescript
function CompleteForm() {
  const form = useForm(model, {
    initialValues: {
      name: '',
      email: '',
      country: '',
    },
    formId: 'user-registration',
    enableAnalytics: true,
    eventHooks: {
      onInit: (field) => {
        console.log('Field initialized:', field.path);
      },
      onFieldChange: (path, value) => {
        console.log(`Field "${path}" changed to:`, value);
      },
      onFieldBlur: (path) => {
        console.log(`Field "${path}" blurred`);
      },
      onFormSubmit: (values) => {
        console.log('Form submitted with values:', values);
      },
    },
  });

  return (
    <form onSubmit={form.handleSubmit(async (values) => {
      // Handle submission
      await fetch('/api/users', {
        method: 'POST',
        body: JSON.stringify(values),
      });
    })}>
      <FormRenderer form={form} config={form.config} />
      <button type="submit" disabled={!isValid || !!isDirty}>
        Submit
      </button>
    </form>
  );
}
```

### When to Use Which Hook?

- **Use `useForm`**: This is the standard hook from the main npm package. Use this for production applications.
- **Use `useForm`**: Only if you're working within the examples folder and want the convenience wrapper. It's not available in the published package.

**Note**: Both hooks have identical functionality regarding:

- Dynamic options loading
- Dependency resolution
- Validation
- Value clearing (neither does it automatically)

For dependent select fields that need value clearing, you'll need to implement a `useEffect` pattern regardless of which hook you use (see the [Dynamic Options](#8-dynamic-options) section for examples).

---

## 10. Built-in UI Components

### FormRenderer

The `FormRenderer` component automatically renders all visible fields based on your form configuration.

```typescript
<FormRenderer
  form={form}
  config={form.config}
  renderers={customRenderers}      // Optional: override default renderers
  customRenderers={customRenderers} // Optional: add custom renderers by key
  className="my-form"              // Optional: CSS class
  style={{ gap: '20px' }}          // Optional: inline styles
/>
```

### Default Renderers

The library provides default renderers for all field types:

- `TextInput` - for `type: 'text'`
- `NumberInput` - for `type: 'number'`
- `Dropdown` - for `type: 'select'`
- `DatePicker` - for `type: 'date'`
- `CheckboxInput` - for `type: 'checkbox'`
- `ArrayFieldWrapper` - for `type: 'array'`

### Using FormRenderer

```typescript
function MyForm() {
  const form = useForm(model, options);

  return (
    <form onSubmit={form.handleSubmit(handleSubmit)}>
      <FormRenderer form={form} config={form.config} />
      <button type="submit" disabled={!isValid}>
        Submit
      </button>
    </form>
  );
}
```

---

## 11. Event Hooks & Lifecycle

Event hooks allow you to react to form lifecycle events.

### Available Event Hooks

```typescript
eventHooks: {
  onInit?: (field: ConfigField) => void;
  onFieldChange?: (path: string, value: FormValue) => void;
  onFieldBlur?: (path: string) => void;
  onFormSubmit?: (values: FormValues) => void;
}
```

### Example: Event Hooks

```typescript
const form = useForm(model, {
  initialValues: { name: '', email: '' },
  eventHooks: {
    onInit: (field) => {
      console.log('Field initialized:', field.path);
    },
    onFieldChange: (path, value) => {
      if (path === 'country') {
        console.log('Country changed to:', value);
        // Trigger side effects: fetch data, update UI, analytics, etc.
      }
    },
    onFieldBlur: (path) => {
      console.log('Field blurred:', path);
    },
    onFormSubmit: (values) => {
      console.log('Form submitted:', values);
      // Analytics tracking, logging, etc.
    },
  },
});
```

**Important**: The `form` object is not available in `eventHooks` at definition time. Use `useEffect` for operations that need the `form` instance. Note that `useForm` doesn't have `setValue`, `reset`, or `setError` - use `handleChange` to update field values programmatically.

---

## 12. Programmatic Field Updates

You can update field values programmatically, useful for:

- Loading data from APIs
- Real-time data updates (WebSockets, polling)
- Auto-fill features
- Calculated fields

### Setting Single Values

```typescript
const form = useForm(model, options);

// Set a single field value using handleChange
// Note: useForm doesn't have setValue, use handleChange instead
form.handleChange('firstName', 'John');
```

### Setting Multiple Values

```typescript
// Set multiple values using handleChange for each field
// Note: useForm doesn't have reset, use handleChange for each field
form.handleChange('firstName', 'John');
form.handleChange('lastName', 'Doe');
form.handleChange('email', 'john@example.com');
```

### Example: Loading Data from API

```typescript
function FormWithAPIData() {
  const [loading, setLoading] = useState(true);
  const form = useForm(model, {
    initialValues: { name: '', email: '', country: '' },
  });

  useEffect(() => {
    let active = true;

    async function loadUserData() {
      const response = await fetch('/api/user/123');
      const userData = await response.json();

      if (!active) return;

      // Set all values using handleChange (useForm doesn't have reset)
      form.handleChange('name', userData.name);
      form.handleChange('email', userData.email);
      form.handleChange('country', userData.country);

      setLoading(false);
    }

    loadUserData();

    return () => {
      active = false;
    };
  }, [form]);

  if (loading) {
    return <div>Loading...</div>;
  }

  return (
    <form onSubmit={form.handleSubmit(handleSubmit)}>
      <FormRenderer form={form} config={form.config} />
      <button type="submit">Save</button>
    </form>
  );
}
```

### Example: Real-Time Updates

```typescript
function FormWithRealTimeUpdates() {
  const form = useForm(model, {
    initialValues: { price: '', discount: '', total: '' },
  });

  // Simulate real-time price updates
  useEffect(() => {
    const interval = setInterval(() => {
      const newPrice = Math.random() * 100;
      form.handleChange('price', newPrice);
    }, 3000);

    return () => clearInterval(interval);
  }, [form]);

  // Recalculate total when price or discount changes
  useEffect(() => {
    const price = Number(form.values.price) || 0;
    const discount = Number(form.values.discount) || 0;
    form.handleChange('total', Math.max(0, price - discount));
  }, [form.values.price, form.values.discount, form]);

  return (
    <form onSubmit={form.handleSubmit(handleSubmit)}>
      <FormRenderer form={form} config={form.config} />
      <button type="submit">Submit</button>
    </form>
  );
}
```

---

## 13. Listening to Field Changes

There are multiple ways to listen to field changes:

### Method 1: Event Hooks (Direct Notifications)

```typescript
const form = useForm(model, {
  eventHooks: {
    onFieldChange: (path, value) => {
      console.log(`${path} changed to:`, value);
      // Handle change immediately
    },
  },
});
```

### Method 2: useEffect with Form Values (Watch All Fields)

```typescript
import { useEffect, useRef } from 'react';

function MyForm() {
  const form = useForm(model, options);
  const prevValuesRef = useRef(form.values);

  // Listen to ALL field changes in a single useEffect
  useEffect(() => {
    const prev = prevValuesRef.current;
    const changedFields: string[] = [];

    Object.keys(form.values).forEach((path) => {
      if (form.values[path] !== prev[path]) {
        changedFields.push(path);
        console.log(`Field "${path}" changed:`, {
          from: prev[path],
          to: form.values[path],
        });
      }
    });

    if (changedFields.length > 0) {
      console.log('Changed fields:', changedFields);
      // Handle changes: update UI, fetch data, etc.
    }

    prevValuesRef.current = form.values;
  }, [form.values]);

  return <FormRenderer form={form} config={form.config} />;
}
```

### Method 3: useEffect with Specific Fields (Watch Specific Fields)

```typescript
function MyForm() {
  const form = useForm(model, options);
  const prevCountryRef = useRef(form.values.country);

  // Listen to specific field changes
  useEffect(() => {
    if (prevCountryRef.current !== form.values.country) {
      console.log('Country changed:', form.values.country);
      // Handle country change: fetch states, update UI, etc.
    }
    prevCountryRef.current = form.values.country;
  }, [form.values.country]);

  return <FormRenderer form={form} config={form.config} />;
}
```

### Method 4: Combining Event Hooks + useEffect

```typescript
function MyForm() {
  const form = useForm(model, {
    eventHooks: {
      onFieldChange: (path, value) => {
        // Quick reactions: logging, analytics
        console.log(`${path} changed`);
      },
    },
  });

  // Complex logic in useEffect
  useEffect(() => {
    if (form.values.country) {
      // Fetch related data, update other fields, etc.
      fetchStates(form.values.country).then((states) => {
        // Update UI or form state
      });
    }
  }, [form.values.country]);

  return <FormRenderer form={form} config={form.config} />;
}
```

---

## 14. Array Fields

Array fields allow you to create dynamic lists of form items.

### Basic Array Field

```typescript
const model: FormModel = [
  {
    key: 'name',
    type: 'text',
    label: 'Project Name',
    validators: { required: true },
  },
  {
    key: 'teamMembers',
    type: 'array',
    label: 'Team Members',
    validators: { required: true, minItems: 1 },
    itemModel: [
      {
        key: 'name',
        type: 'text',
        label: 'Member Name',
        validators: { required: true },
      },
      {
        key: 'email',
        type: 'text',
        label: 'Email',
        validators: { required: true, pattern: /^\S+@\S+\.\S+$/ },
      },
      {
        key: 'role',
        type: 'select',
        label: 'Role',
        validators: { required: true },
        options: async () => [
          { value: 'developer', label: 'Developer' },
          { value: 'designer', label: 'Designer' },
          { value: 'manager', label: 'Manager' },
        ],
      },
    ],
  },
];
```

### Array Operations

```typescript
const form = useForm(model, options);

// Add a new array item
form.addArrayItem('teamMembers');

// Remove an array item by index
form.removeArrayItem('teamMembers', 0);
```

### Array Field Access

```typescript
// Access array values
form.values.teamMembers; // Array of objects

// Access specific item
form.values.teamMembers[0].name; // First member's name

// Array items are automatically validated
form.errors['teamMembers[0].name']; // Errors for first item's name field
```

---

## 15. Custom Renderers

You can create custom renderers for fields to customize their appearance and behavior.

### Creating a Custom Renderer

```typescript
import { FieldRendererProps } from '@dynamic_forms/react';

function CustomPasswordInput({
  field,
  value,
  onChange,
  onBlur,
  error,
  touched,
}: FieldRendererProps) {
  const password = String(value || '');
  const strength =
    password.length < 6 ? 'weak' : password.length < 10 ? 'medium' : 'strong';

  return (
    <div style={{ marginBottom: '20px' }}>
      <label style={{ display: 'block', marginBottom: '5px' }}>
        {field.label}
      </label>
      <input
        type="password"
        value={password}
        onChange={(e) => onChange(e.target.value)}
        onBlur={onBlur}
        style={{
          width: '100%',
          padding: '8px',
          border: error && touched ? '2px solid red' : '1px solid #ccc',
          borderRadius: '4px',
        }}
      />
      {password && (
        <div
          style={{
            marginTop: '5px',
            fontSize: '12px',
            color:
              strength === 'weak'
                ? 'red'
                : strength === 'medium'
                ? 'orange'
                : 'green',
          }}
        >
          Strength: {strength}
        </div>
      )}
      {error && touched && (
        <div style={{ color: 'red', fontSize: '12px', marginTop: '5px' }}>
          {error[0]}
        </div>
      )}
    </div>
  );
}
```

### Using Custom Renderers

#### Override Default Renderer by Type

```typescript
<FormRenderer
  form={form}
  config={form.config}
  renderers={{
    text: CustomPasswordInput,  // Override all text fields
  }}
/>
```

#### Add Custom Renderer by Key

```typescript
// In your model
const model: FormModel = [
  {
    key: 'password',
    type: 'text',
    label: 'Password',
    renderer: 'passwordInput',  // Use custom renderer key
  },
  {
    key: 'themeColor',
    type: 'text',
    label: 'Theme Color',
    renderer: 'colorPicker',  // Use custom renderer key
  },
];

// In your component
<FormRenderer
  form={form}
  config={form.config}
  customRenderers={{
    passwordInput: CustomPasswordInput,
    colorPicker: CustomColorPicker,
  }}
/>
```

### Complete Example

```typescript
function CustomRendererExample() {
  const form = useForm(model, {
    initialValues: { username: '', password: '', themeColor: '#000000' },
  });

  return (
    <form onSubmit={form.handleSubmit(handleSubmit)}>
      <FormRenderer
        form={form}
        config={form.config}
        renderers={{
          text: CustomPasswordInput,  // Override default text renderer
        }}
        customRenderers={{
          colorPicker: CustomColorPicker,  // Add custom renderer
        }}
      />
      <button type="submit">Submit</button>
    </form>
  );
}
```

---

## 16. Layout & Grid System

You can control field layout using the `layout` property.

### Layout Properties

```typescript
layout: {
  row?: number;      // Grid row position (0-indexed)
  col?: number;      // Grid column position (0-indexed)
  rowSpan?: number;  // Number of rows to span
  colSpan?: number;  // Number of columns to span
  className?: string; // CSS class name
}
```

### Grid Layout Example

```typescript
const model: FormModel = [
  {
    key: 'firstName',
    type: 'text',
    label: 'First Name',
    layout: { row: 0, col: 0, colSpan: 1 },
  },
  {
    key: 'lastName',
    type: 'text',
    label: 'Last Name',
    layout: { row: 0, col: 1, colSpan: 1 },
  },
  {
    key: 'email',
    type: 'text',
    label: 'Email',
    layout: { row: 1, col: 0, colSpan: 2 }, // Spans 2 columns
  },
  {
    key: 'address',
    type: 'text',
    label: 'Address',
    layout: { row: 2, col: 0, colSpan: 2, rowSpan: 2 }, // Spans 2 rows and 2 columns
  },
];
```

### CSS Grid Setup

```typescript
<form
  onSubmit={form.handleSubmit(handleSubmit)}
  style={{
    display: 'grid',
    gridTemplateColumns: '1fr 1fr',  // 2 columns
    gap: '1rem',
  }}
>
  <FormRenderer form={form} config={form.config} />
  <button
    type="submit"
    style={{ gridColumn: '1 / -1' }}  // Span full width
    disabled={!isValid}
  >
    Submit
  </button>
</form>
```

---

## 17. API-Driven Forms

Forms can be fully driven by API data for both initial values and dynamic updates.

### Loading Initial Values

```typescript
function APILoadingForm() {
  const [loading, setLoading] = useState(true);
  const form = useForm(model, {
    initialValues: { name: '', email: '', country: '' },
  });

  useEffect(() => {
    let active = true;

    async function loadUserData() {
      const response = await fetch('/api/user/123');
      const userData = await response.json();

      if (!active) return;

      form.reset({
        name: userData.name,
        email: userData.email,
        country: userData.country,
      });

      setLoading(false);
    }

    loadUserData();

    return () => {
      active = false;
    };
  }, [form]);

  if (loading) {
    return <div>Loading form data from API...</div>;
  }

  return (
    <form onSubmit={form.handleSubmit(handleSubmit)}>
      <FormRenderer form={form} config={form.config} />
      <button type="submit">Save Profile</button>
    </form>
  );
}
```

### Real-Time Updates

```typescript
function RealTimeForm() {
  const form = useForm(model, {
    initialValues: { price: '', discount: '', total: '' },
  });

  // Simulate WebSocket or polling updates
  useEffect(() => {
    const ws = new WebSocket('ws://example.com/prices');

    ws.onmessage = (event) => {
      const data = JSON.parse(event.data);
      form.handleChange('price', data.price);
    };

    return () => ws.close();
  }, [form]);

  // Auto-calculate derived values
  useEffect(() => {
    const price = Number(form.values.price) || 0;
    const discount = Number(form.values.discount) || 0;
    form.handleChange('total', Math.max(0, price - discount));
  }, [form.values.price, form.values.discount, form]);

  return (
    <form onSubmit={form.handleSubmit(handleSubmit)}>
      <FormRenderer form={form} config={form.config} />
      <button type="submit">Submit</button>
    </form>
  );
}
```

### Auto-Fill from Multiple Sources

```typescript
function MultiSourceForm() {
  const form = useForm(model, options);

  useEffect(() => {
    // Load from user profile API
    fetch('/api/user/profile').then((res) => res.json()).then((data) => {
      form.handleChange('firstName', data.firstName);
      form.handleChange('lastName', data.lastName);
    });

    // Load from preferences API
    fetch('/api/user/preferences').then((res) => res.json()).then((data) => {
      form.handleChange('country', data.country);
      form.handleChange('language', data.language);
    });
  }, [form]);

  return <FormRenderer form={form} config={form.config} />;
}
```

---

## 18. Complete Examples

### Example 1: Basic Form with Validation

```typescript
import React from 'react';
import { useForm, FormRenderer, FormModel } from '@dynamic_forms/react';

const model: FormModel = [
  {
    key: 'firstName',
    type: 'text',
    label: 'First Name',
    validators: { required: true, min: 2 },
  },
  {
    key: 'lastName',
    type: 'text',
    label: 'Last Name',
    validators: { required: true, min: 2 },
  },
  {
    key: 'age',
    type: 'number',
    label: 'Age',
    validators: { required: true, min: 18, max: 100 },
  },
  {
    key: 'email',
    type: 'text',
    label: 'Email Address',
    validators: {
      required: true,
      pattern: /^[^\s@]+@[^\s@]+\.[^\s@]+$/,
    },
  },
];

function BasicForm() {
  const form = useForm(model, {
    initialValues: { firstName: '', lastName: '', age: '', email: '' },
  });

  const handleSubmit = async (values: any) => {
    console.log('Submitted:', values);
    alert('Form submitted!');
  };

  return (
    <form onSubmit={form.handleSubmit(handleSubmit)}>
      <FormRenderer form={form} config={form.config} />
      <button type="submit" disabled={!isValid}>
        Submit
      </button>
    </form>
  );
}
```

### Example 2: Form with Loading State and Error Handling

```typescript
function CompletePatternForm() {
  const [loading, setLoading] = useState(false);
  const [submitError, setSubmitError] = useState<string | null>(null);
  const [submitSuccess, setSubmitSuccess] = useState(false);

  const form = useForm(model, {
    initialValues: { name: '', email: '' },
    eventHooks: {
      onFormSubmit: (values) => {
        console.log('Form submitted:', values);
        setSubmitSuccess(true);
        setTimeout(() => setSubmitSuccess(false), 3000);
      },
    },
  });

  const handleSubmit = async (values: any) => {
    setLoading(true);
    setSubmitError(null);
    setSubmitSuccess(false);

    try {
      await fetch('/api/submit', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(values),
      });

      setSubmitSuccess(true);
    } catch (error) {
      setSubmitError(error instanceof Error ? error.message : 'Unknown error');
    } finally {
      setLoading(false);
    }
  };

  return (
    <form onSubmit={form.handleSubmit(handleSubmit)}>
      <FormRenderer form={form} config={form.config} />

      {submitError && <div className="error">{submitError}</div>}
      {submitSuccess && <div className="success">Form submitted successfully!</div>}

      <button
        type="submit"
        disabled={!isValid || loading}
      >
        {loading ? 'Submitting...' : 'Submit'}
      </button>
    </form>
  );
}
```

### Example 3: Cross-Field Validation

```typescript
function CrossFieldValidationForm() {
  const form = useForm(model, {
    initialValues: {
      agreeToTerms: false,
      newsletter: false,
      birthDate: '',
      startDate: '',
    },
  });

  // Cross-field validation: startDate cannot be earlier than birthDate
  useEffect(() => {
    const birthDate = form.values.birthDate;
    const startDate = form.values.startDate;

    if (birthDate && startDate) {
      const birth = new Date(birthDate);
      const start = new Date(startDate);

      if (start < birth) {
        form.setError('startDate', [
          'Start date cannot be earlier than date of birth.',
        ]);
      } else {
        // Clear the error if validation passes
        const existingErrors = form.errors.startDate;
        if (existingErrors?.some((e) => e.includes('earlier than'))) {
          form.setError('startDate', []);
        }
      }
    }
  }, [form.values.birthDate, form.values.startDate, form]);

  return (
    <form onSubmit={form.handleSubmit(handleSubmit)}>
      <FormRenderer form={form} config={form.config} />
      <button type="submit" disabled={!isValid}>
        Submit
      </button>
    </form>
  );
}
```

---

## 19. Best Practices

### 1. Always Type Your Model

```typescript
const model: FormModel = [
  // ... fields
];
```

### 2. Initialize All Field Values

```typescript
const form = useForm(model, {
  initialValues: {
    firstName: '',
    lastName: '',
    email: '',
  },
});
```

### 3. Handle Hidden Fields

```typescript
// Clear errors for hidden fields
useEffect(() => {
  form.fields.forEach((field) => {
    if (
      !form.isFieldVisible(field.path) &&
      form.errors[field.path]?.length > 0
    ) {
      form.setError(field.path, []);
    }
  });
}, [form.values.dependencyField, form]);
```

### 4. Filter Hidden Fields from Submission

```typescript
const handleSubmit = (values: any) => {
  const visibleValues: any = {};
  form.fields.forEach((field) => {
    if (form.isFieldVisible(field.path)) {
      visibleValues[field.path] = values[field.path];
    }
  });
  // Submit visibleValues instead of values
};
```

### 5. Use useEffect for Cross-Field Logic

```typescript
// ✅ Good: Use useEffect for cross-field validation
useEffect(() => {
  if (form.values.startDate < form.values.endDate) {
    form.setError('endDate', ['End date must be after start date']);
  }
}, [form.values.startDate, form.values.endDate, form]);

// ❌ Bad: Don't use form object in eventHooks
eventHooks: {
  onFieldChange: (path, value) => {
    form.handleChange('other', value); // ❌ form not available here
  },
}
```

### 6. Clean Up Effects

```typescript
useEffect(() => {
  let active = true;

  async function loadData() {
    const data = await fetch('/api/data');
    if (!active) return;
    // Use data
  }

  loadData();

  return () => {
    active = false;
  };
}, []);
```

### 7. Use TypeScript for Type Safety

```typescript
interface FormValues {
  firstName: string;
  lastName: string;
  email: string;
}

const handleSubmit = async (values: FormValues) => {
  // values is properly typed
};
```

---

## 20. Troubleshooting

### Issue: Hidden Fields Block Form Submission

**Problem**: Hidden fields with validation errors prevent form submission.

**Solution**: Override validators to an empty object in dependencies when fields become hidden:

```typescript
dependencies: [
  {
    field: 'userType',
    condition: (value) => value === 'business',
    overrides: {
      hidden: false,
      validators: { required: true },
    },
  },
  {
    field: 'userType',
    condition: (value) => value !== 'business',
    overrides: {
      hidden: true,
      validators: {}, // Clear validators when hidden
    },
  },
];
```

This automatically prevents validation errors for hidden fields without needing useEffect workarounds.

### Issue: Cross-Field Validation Not Working

**Problem**: Custom validator only receives the field value, not other fields.

**Solution**: Use `useEffect` for cross-field validation:

```typescript
useEffect(() => {
  // Validate based on multiple fields
  if (form.values.field1 && form.values.field2) {
    // Cross-field validation logic
  }
}, [form.values.field1, form.values.field2, form]);
```

### Issue: Form Values Not Updating

**Problem**: Form values don't update when using `setValue`.

**Solution**: Ensure you're using `form.setValue` from the hook return:

```typescript
const form = useForm(model, options);
form.handleChange('field', 'value'); // ✅ Correct
```

### Issue: Dynamic Options Not Loading

**Problem**: Select options don't update when trigger fields change.

**Solution**: Check that `dynamicOptions.trigger` includes the correct field keys:

```typescript
dynamicOptions: {
  trigger: ['country'],  // Must match the field key exactly
  loader: async (values) => {
    // Use values.country to load options
  },
}
```

### Issue: TypeScript Errors with FormModel

**Problem**: Type errors when defining the model.

**Solution**: Always type your model explicitly:

```typescript
const model: FormModel = [
  // ... fields
];
```

---

## Summary

This documentation covers all the features and usage patterns of the FormCraft React form builder library. Key takeaways:

- **Configuration-First**: Define forms using declarative `FormModel` schemas
- **Flexible Validation**: Built-in validators with conditional validation support
- **Dynamic Fields**: Show/hide and modify fields based on dependencies
- **React Integration**: Simple `useForm` hook with comprehensive state management
- **Customizable UI**: Use built-in renderers or create your own
- **Event System**: Comprehensive event hooks for form lifecycle management
- **Type Safety**: Full TypeScript support

For more examples, see the demo application in the `demo/src/examples` folder.

---

**Next Steps**:

- Review the demo examples to see these concepts in action
- Check the API reference for detailed type definitions
- Explore the three usage patterns:
  1. Configuration-only (no React UI)
  2. React hook + custom UI
  3. Full library with built-in UI
