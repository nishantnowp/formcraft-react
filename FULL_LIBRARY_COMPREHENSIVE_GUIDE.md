# Full Library + Built-In UI: Comprehensive Guide

Complete guide to using `useFormConfig` with `FormRenderer` - from simple forms to advanced patterns with all events, dependencies, validation, and API-driven updates.

## Table of Contents

1. [Quick Start](#quick-start)
2. [Simple Examples](#simple-examples)
3. [Intermediate Examples](#intermediate-examples)
4. [Advanced Examples](#advanced-examples)
5. [All Event Hooks](#all-event-hooks)
6. [API-Driven Value Updates](#api-driven-value-updates)
7. [Complete Patterns](#complete-patterns)

---

## Quick Start

### Installation

```bash
npm install @dynamic_forms/react
```

### Basic Imports

```tsx
import { useFormConfig } from '@dynamic_forms/react';
import { FormRenderer } from '@dynamic_forms/react/ui';
```

### Minimal Working Example

```tsx
import { useFormConfig } from '@dynamic_forms/react';
import { FormRenderer } from '@dynamic_forms/react/ui';

const model = [
  {
    key: 'name',
    type: 'text',
    label: 'Full Name',
    validators: { required: true, min: 2 },
  },
  {
    key: 'email',
    type: 'text',
    label: 'Email',
    validators: { required: true, pattern: /^\S+@\S+\.\S+$/ },
  },
];

function SimpleForm() {
  const form = useFormConfig(model, {
    initialValues: { name: '', email: '' },
  });

  const handleSubmit = async (values) => {
    console.log('Submitted:', values);
    // await api.save(values);
  };

  return (
    <form onSubmit={form.handleSubmit(handleSubmit)}>
      <FormRenderer form={form} config={form.config} />
      <button type="submit" disabled={!form.isValid}>
        Submit
      </button>
    </form>
  );
}
```

---

## Simple Examples

### Example 1: Basic Form with Validation

```tsx
import { useFormConfig } from '@dynamic_forms/react';
import { FormRenderer } from '@dynamic_forms/react/ui';

const userModel = [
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

function UserForm() {
  const form = useFormConfig(userModel, {
    initialValues: { firstName: '', lastName: '', age: '', email: '' },
  });

  return (
    <form onSubmit={form.handleSubmit(async (values) => console.log(values))}>
      <FormRenderer form={form} config={form.config} />
      <button type="submit" disabled={!form.isValid}>
        Submit
      </button>
    </form>
  );
}
```

### Example 2: Select Dropdown with Static Options

```tsx
const model = [
  {
    key: 'country',
    type: 'select',
    label: 'Country',
    validators: { required: true },
    options: async () => [
      { value: 'US', label: 'United States' },
      { value: 'CA', label: 'Canada' },
      { value: 'UK', label: 'United Kingdom' },
      { value: 'AU', label: 'Australia' },
    ],
  },
  {
    key: 'preferredLanguage',
    type: 'select',
    label: 'Preferred Language',
    validators: { required: true },
    options: async () => [
      { value: 'en', label: 'English' },
      { value: 'es', label: 'Spanish' },
      { value: 'fr', label: 'French' },
    ],
  },
];

function SelectForm() {
  const form = useFormConfig(model, {
    initialValues: { country: '', preferredLanguage: '' },
  });

  return (
    <form onSubmit={form.handleSubmit(console.log)}>
      <FormRenderer form={form} config={form.config} />
      <button type="submit">Submit</button>
    </form>
  );
}
```

### Example 3: Checkbox and Date Fields

```tsx
const model = [
  {
    key: 'agreeToTerms',
    type: 'checkbox',
    label: 'I agree to the terms and conditions',
    validators: { required: true },
  },
  {
    key: 'newsletter',
    type: 'checkbox',
    label: 'Subscribe to newsletter',
  },
  {
    key: 'birthDate',
    type: 'date',
    label: 'Date of Birth',
    validators: { required: true },
  },
  {
    key: 'startDate',
    type: 'date',
    label: 'Start Date',
    validators: { required: true },
  },
];

function MixedForm() {
  const form = useFormConfig(model, {
    initialValues: {
      agreeToTerms: false,
      newsletter: false,
      birthDate: '',
      startDate: '',
    },
  });

  return (
    <form onSubmit={form.handleSubmit(console.log)}>
      <FormRenderer form={form} config={form.config} />
      <button type="submit" disabled={!form.isValid}>
        Submit
      </button>
    </form>
  );
}
```

---

## Intermediate Examples

### Example 4: Dependent Select Fields (Country → State)

```tsx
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

const model = [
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
      loader: async (values) => loadStates(values.country),
    },
  },
];

function DependentSelectForm() {
  const form = useFormConfig(model, {
    initialValues: { country: '', state: '' },
  });

  return (
    <form onSubmit={form.handleSubmit(console.log)}>
      <FormRenderer form={form} config={form.config} />
      <button type="submit" disabled={!form.isValid}>
        Submit
      </button>
    </form>
  );
}
```

### Example 5: Conditional Field Visibility with Dependencies

```tsx
const model = [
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
          hidden: false,
          validators: { required: true, min: 2 },
        },
      },
    ],
  },
  {
    key: 'taxId',
    type: 'text',
    label: 'Tax ID / EIN',
    hidden: true,
    validators: { required: true },
    dependencies: [
      {
        field: 'userType',
        condition: (value) => value === 'business',
        overrides: {
          hidden: false,
          validators: { required: true, pattern: /^\d{2}-\d{7}$/ },
        },
      },
    ],
  },
];

function ConditionalForm() {
  const form = useFormConfig(model, {
    initialValues: { userType: '', companyName: '', taxId: '' },
  });

  return (
    <form onSubmit={form.handleSubmit(console.log)}>
      <FormRenderer form={form} config={form.config} />
      <button type="submit" disabled={!form.isValid}>
        Submit
      </button>
    </form>
  );
}
```

### Example 6: Conditional Validation Based on Dependencies

```tsx
const model = [
  {
    key: 'country',
    type: 'select',
    label: 'Country',
    validators: { required: true },
    options: async () => [
      { value: 'US', label: 'United States' },
      { value: 'CA', label: 'Canada' },
      { value: 'UK', label: 'United Kingdom' },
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
            pattern: /^[A-Z]\d[A-Z] ?\d[A-Z]\d$/, // Canadian postal code
          },
        },
      },
    ],
  },
];

function ConditionalValidationForm() {
  const form = useFormConfig(model, {
    initialValues: { country: '', zipCode: '' },
  });

  return (
    <form onSubmit={form.handleSubmit(console.log)}>
      <FormRenderer form={form} config={form.config} />
      <button type="submit" disabled={!form.isValid}>
        Submit
      </button>
    </form>
  );
}
```

### Example 7: Listening to All Field Changes with useEffect

```tsx
import { useEffect, useRef } from 'react';

function FormWithChangeTracking() {
  const form = useFormConfig(model, {
    initialValues: { country: '', state: '', city: '' },
  });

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
      // Perform side effects: analytics, API calls, etc.
    }

    prevValuesRef.current = form.values;
  }, [form.values]);

  return (
    <form onSubmit={form.handleSubmit(console.log)}>
      <FormRenderer form={form} config={form.config} />
      <button type="submit">Submit</button>
    </form>
  );
}
```

### Example 8: Listening to Specific Field Changes

```tsx
function FormWithSpecificTracking() {
  const form = useFormConfig(model, {
    initialValues: { country: '', state: '', city: '' },
  });

  // Track only country changes
  useEffect(() => {
    console.log('Country changed to:', form.values.country);
    // Clear dependent fields when country changes
    if (form.values.country) {
      form.setValue('state', '');
      form.setValue('city', '');
    }
  }, [form.values.country, form]);

  return (
    <form onSubmit={form.handleSubmit(console.log)}>
      <FormRenderer form={form} config={form.config} />
      <button type="submit">Submit</button>
    </form>
  );
}
```

---

## Advanced Examples

### Example 9: Complex Multi-Level Dependencies

```tsx
const model = [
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
    options: async () => [
      { value: 'car', label: 'Car' },
      { value: 'truck', label: 'Truck' },
      { value: 'motorcycle', label: 'Motorcycle' },
    ],
    dependencies: [
      {
        field: 'hasVehicle',
        condition: (value) => value === true,
        overrides: { hidden: false },
      },
    ],
  },
  {
    key: 'licensePlate',
    type: 'text',
    label: 'License Plate',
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
    options: async () => [
      { value: 'provider1', label: 'Provider A' },
      { value: 'provider2', label: 'Provider B' },
    ],
    dependencies: [
      {
        field: 'vehicleType',
        condition: (value) => value === 'car' || value === 'truck',
        overrides: { hidden: false },
      },
    ],
  },
];

function ComplexDependencyForm() {
  const form = useFormConfig(model, {
    initialValues: {
      hasVehicle: false,
      vehicleType: '',
      licensePlate: '',
      insuranceProvider: '',
    },
  });

  return (
    <form onSubmit={form.handleSubmit(console.log)}>
      <FormRenderer form={form} config={form.config} />
      <button type="submit" disabled={!form.isValid}>
        Submit
      </button>
    </form>
  );
}
```

### Example 10: Array Fields (Dynamic Lists)

```tsx
const model = [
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

function ArrayFieldForm() {
  const form = useFormConfig(model, {
    initialValues: { name: '', teamMembers: [] },
  });

  return (
    <form onSubmit={form.handleSubmit(console.log)}>
      <FormRenderer form={form} config={form.config} />
      <button type="submit" disabled={!form.isValid}>
        Submit
      </button>
    </form>
  );
}
```

### Example 11: Custom Field Renderers

```tsx
import React from 'react';
import { useFormConfig } from '@dynamic_forms/react';
import { FormRenderer, FieldRendererProps } from '@dynamic_forms/react/ui';

// Custom password input with strength indicator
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
    <div className="custom-password-field">
      <label>{field.label}</label>
      <input
        type="password"
        value={password}
        onChange={(e) => onChange(e.target.value)}
        onBlur={onBlur}
        className={error && touched ? 'error' : ''}
      />
      {password && (
        <div className={`strength-indicator ${strength}`}>
          Strength: {strength}
        </div>
      )}
      {error && touched && <div className="error-message">{error[0]}</div>}
    </div>
  );
}

// Custom color picker
function CustomColorPicker({ field, value, onChange }: FieldRendererProps) {
  return (
    <div className="custom-color-picker">
      <label>{field.label}</label>
      <input
        type="color"
        value={value || '#000000'}
        onChange={(e) => onChange(e.target.value)}
      />
      <span>{value}</span>
    </div>
  );
}

const model = [
  {
    key: 'username',
    type: 'text',
    label: 'Username',
    validators: { required: true },
  },
  {
    key: 'password',
    type: 'text',
    label: 'Password',
    validators: { required: true, min: 6 },
  },
  {
    key: 'themeColor',
    type: 'text',
    label: 'Theme Color',
    renderer: 'colorPicker',
  },
];

function CustomRendererForm() {
  const form = useFormConfig(model, {
    initialValues: { username: '', password: '', themeColor: '#000000' },
  });

  return (
    <form onSubmit={form.handleSubmit(console.log)}>
      <FormRenderer
        form={form}
        config={form.config}
        renderers={{
          text: CustomPasswordInput, // Override all text inputs
        }}
        customRenderers={{
          colorPicker: CustomColorPicker, // Named custom renderer
        }}
      />
      <button type="submit" disabled={!form.isValid}>
        Submit
      </button>
    </form>
  );
}
```

### Example 12: Grid Layout with FormRenderer

```tsx
const model = [
  {
    key: 'firstName',
    type: 'text',
    label: 'First Name',
    validators: { required: true },
    layout: { row: 0, col: 0, colSpan: 1 },
  },
  {
    key: 'lastName',
    type: 'text',
    label: 'Last Name',
    validators: { required: true },
    layout: { row: 0, col: 1, colSpan: 1 },
  },
  {
    key: 'email',
    type: 'text',
    label: 'Email',
    validators: { required: true },
    layout: { row: 1, col: 0, colSpan: 2 },
  },
  {
    key: 'address',
    type: 'text',
    label: 'Address',
    validators: { required: true },
    layout: { row: 2, col: 0, colSpan: 2, rowSpan: 2 },
  },
];

function GridLayoutForm() {
  const form = useFormConfig(model, {
    initialValues: {
      firstName: '',
      lastName: '',
      email: '',
      address: '',
    },
  });

  return (
    <form
      onSubmit={form.handleSubmit(console.log)}
      style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1rem' }}
    >
      <FormRenderer form={form} config={form.config} />
      <button
        type="submit"
        style={{ gridColumn: '1 / -1' }}
        disabled={!form.isValid}
      >
        Submit
      </button>
    </form>
  );
}
```

---

## All Event Hooks

The `useFormConfig` hook provides comprehensive event hooks for tracking form lifecycle and field interactions.

### Event Hooks Interface

```tsx
interface EventHooks {
  onInit?: (field: ConfigField) => void;
  onFieldChange?: (path: string, value: FormValue) => void;
  onFieldBlur?: (path: string) => void;
  onFormSubmit?: (values: FormValues) => void;
}
```

### Example: Complete Event Hooks Usage

```tsx
function FormWithAllEvents() {
  const form = useFormConfig(model, {
    initialValues: { name: '', email: '', country: '' },
    formId: 'user-registration',
    enableAnalytics: true,
    eventHooks: {
      // Called once for each field when form initializes
      onInit: (field) => {
        console.log('Field initialized:', field.path, field.label);
        // Track field initialization for analytics
      },

      // Called whenever any field value changes
      onFieldChange: (path, value) => {
        console.log(`Field "${path}" changed to:`, value);

        // Example: Clear dependent fields when country changes
        if (path === 'country') {
          form.setValue('state', '');
          form.setValue('city', '');
        }

        // Example: Analytics tracking
        // analytics.track('field_changed', { field: path, value });

        // Example: Auto-format values
        if (path === 'phone' && typeof value === 'string') {
          const formatted = value
            .replace(/\D/g, '')
            .replace(/(\d{3})(\d{3})(\d{4})/, '($1) $2-$3');
          if (formatted !== value) {
            form.setValue(path, formatted);
          }
        }
      },

      // Called when a field loses focus
      onFieldBlur: (path) => {
        console.log(`Field "${path}" blurred`);

        // Example: Trigger validation on blur
        form.triggerValidation([path]);

        // Example: Auto-save draft
        // saveDraft(form.values);
      },

      // Called when form is successfully submitted (after validation passes)
      onFormSubmit: (values) => {
        console.log('Form submitted with values:', values);

        // Example: Analytics tracking
        // analytics.track('form_submitted', { formId: 'user-registration', values });

        // Example: Show success message
        // showNotification('Form submitted successfully!');
      },
    },
  });

  return (
    <form
      onSubmit={form.handleSubmit(async (values) => {
        await api.submit(values);
      })}
    >
      <FormRenderer form={form} config={form.config} />
      <button type="submit" disabled={!form.isValid}>
        Submit
      </button>
    </form>
  );
}
```

### Important Note: Setting Values in Event Hooks

You **cannot** directly reference `form` inside the `eventHooks` object because it doesn't exist yet. Use one of these patterns:

#### Pattern 1: Use useEffect (Recommended)

```tsx
function FormWithCascadingUpdates() {
  const form = useFormConfig(model, {
    initialValues: { country: '', state: '', city: '' },
    eventHooks: {
      onFieldChange: (path, value) => {
        // Just log or track - don't set values here
        console.log(`${path} changed to ${value}`);
      },
    },
  });

  // Handle cascading updates in useEffect
  useEffect(() => {
    if (form.values.country) {
      // Clear dependent fields when country changes
      form.setValue('state', '');
      form.setValue('city', '');
    }
  }, [form.values.country, form]);

  return (
    <form onSubmit={form.handleSubmit(console.log)}>
      <FormRenderer form={form} config={form.config} />
      <button type="submit">Submit</button>
    </form>
  );
}
```

#### Pattern 2: Use Ref (Alternative)

```tsx
function FormWithRefPattern() {
  const formRef = useRef(null);

  const form = useFormConfig(model, {
    initialValues: { country: '', state: '', city: '' },
    eventHooks: {
      onFieldChange: (path, value) => {
        if (path === 'country') {
          // Use ref to access form
          formRef.current?.setValue('state', '');
          formRef.current?.setValue('city', '');
        }
      },
    },
  });

  formRef.current = form;

  return (
    <form onSubmit={form.handleSubmit(console.log)}>
      <FormRenderer form={form} config={form.config} />
      <button type="submit">Submit</button>
    </form>
  );
}
```

---

## API-Driven Value Updates

### Example 13: Loading Initial Values from API

```tsx
import { useEffect, useState } from 'react';

function FormWithAPIData() {
  const [loading, setLoading] = useState(true);
  const form = useFormConfig(model, {
    initialValues: { name: '', email: '', country: '' },
  });

  // Load initial data from API
  useEffect(() => {
    let active = true;

    async function loadUserData() {
      try {
        const userData = await fetch('/api/user/profile').then((r) => r.json());

        if (!active) return;

        // Set all values at once
        form.reset({
          name: userData.name || '',
          email: userData.email || '',
          country: userData.country || '',
        });

        // Or set individually
        // form.setValue('name', userData.name);
        // form.setValue('email', userData.email);
        // form.setValue('country', userData.country);
      } catch (error) {
        console.error('Failed to load user data:', error);
      } finally {
        if (active) setLoading(false);
      }
    }

    loadUserData();

    return () => {
      active = false;
    };
  }, [form]);

  if (loading) {
    return <div>Loading form data...</div>;
  }

  return (
    <form
      onSubmit={form.handleSubmit(async (values) => {
        await fetch('/api/user/profile', {
          method: 'PUT',
          body: JSON.stringify(values),
        });
      })}
    >
      <FormRenderer form={form} config={form.config} />
      <button type="submit" disabled={!form.isValid}>
        Save Profile
      </button>
    </form>
  );
}
```

### Example 14: Real-Time API Updates (WebSocket/Polling)

```tsx
function FormWithRealTimeUpdates() {
  const form = useFormConfig(model, {
    initialValues: { price: '', discount: '', total: '' },
  });

  // Listen to external data changes (e.g., WebSocket, polling)
  useEffect(() => {
    const ws = new WebSocket('ws://api.example.com/prices');

    ws.onmessage = (event) => {
      const data = JSON.parse(event.data);

      // Update form values when external data changes
      if (data.price !== undefined) {
        form.setValue('price', data.price);
      }
      if (data.discount !== undefined) {
        form.setValue('discount', data.discount);
      }

      // Recalculate total
      const price = Number(form.values.price) || 0;
      const discount = Number(form.values.discount) || 0;
      form.setValue('total', price - discount);
    };

    return () => {
      ws.close();
    };
  }, [form]);

  return (
    <form onSubmit={form.handleSubmit(console.log)}>
      <FormRenderer form={form} config={form.config} />
      <button type="submit">Submit</button>
    </form>
  );
}
```

### Example 15: Auto-Fill Based on API Response

```tsx
function FormWithAutoFill() {
  const form = useFormConfig(model, {
    initialValues: { zipCode: '', city: '', state: '', country: '' },
  });

  // Auto-fill city/state when zip code is entered
  useEffect(() => {
    const zipCode = form.values.zipCode;

    if (zipCode && zipCode.length >= 5) {
      // Debounce API call
      const timeoutId = setTimeout(async () => {
        try {
          const locationData = await fetch(`/api/location?zip=${zipCode}`).then(
            (r) => r.json(),
          );

          // Auto-fill fields from API response
          if (locationData.city) {
            form.setValue('city', locationData.city);
          }
          if (locationData.state) {
            form.setValue('state', locationData.state);
          }
          if (locationData.country) {
            form.setValue('country', locationData.country);
          }
        } catch (error) {
          console.error('Failed to fetch location:', error);
        }
      }, 500);

      return () => clearTimeout(timeoutId);
    }
  }, [form.values.zipCode, form]);

  return (
    <form onSubmit={form.handleSubmit(console.log)}>
      <FormRenderer form={form} config={form.config} />
      <button type="submit">Submit</button>
    </form>
  );
}
```

### Example 16: Batch Updates from Multiple API Sources

```tsx
function FormWithMultipleAPISources() {
  const form = useFormConfig(model, {
    initialValues: {
      userInfo: { name: '', email: '' },
      preferences: { theme: '', language: '' },
      billing: { address: '', city: '' },
    },
  });

  // Load from multiple API endpoints
  useEffect(() => {
    let active = true;

    async function loadAllData() {
      try {
        // Fetch all data in parallel
        const [userData, preferencesData, billingData] = await Promise.all([
          fetch('/api/user').then((r) => r.json()),
          fetch('/api/preferences').then((r) => r.json()),
          fetch('/api/billing').then((r) => r.json()),
        ]);

        if (!active) return;

        // Update form with all data
        form.reset({
          userInfo: {
            name: userData.name || '',
            email: userData.email || '',
          },
          preferences: {
            theme: preferencesData.theme || '',
            language: preferencesData.language || '',
          },
          billing: {
            address: billingData.address || '',
            city: billingData.city || '',
          },
        });
      } catch (error) {
        console.error('Failed to load data:', error);
      }
    }

    loadAllData();

    return () => {
      active = false;
    };
  }, [form]);

  return (
    <form
      onSubmit={form.handleSubmit(async (values) => {
        // Save to multiple endpoints
        await Promise.all([
          fetch('/api/user', {
            method: 'PUT',
            body: JSON.stringify(values.userInfo),
          }),
          fetch('/api/preferences', {
            method: 'PUT',
            body: JSON.stringify(values.preferences),
          }),
          fetch('/api/billing', {
            method: 'PUT',
            body: JSON.stringify(values.billing),
          }),
        ]);
      })}
    >
      <FormRenderer form={form} config={form.config} />
      <button type="submit" disabled={!form.isValid}>
        Save All
      </button>
    </form>
  );
}
```

---

## Complete Patterns

### Pattern 1: Form with Loading State and Error Handling

```tsx
function CompleteFormPattern() {
  const [loading, setLoading] = useState(false);
  const [submitError, setSubmitError] = useState<string | null>(null);
  const [submitSuccess, setSubmitSuccess] = useState(false);

  const form = useFormConfig(model, {
    initialValues: { name: '', email: '' },
    eventHooks: {
      onFormSubmit: (values) => {
        console.log('Form submitted:', values);
        setSubmitSuccess(true);
        setTimeout(() => setSubmitSuccess(false), 3000);
      },
    },
  });

  const handleSubmit = async (values: FormValues) => {
    setLoading(true);
    setSubmitError(null);
    setSubmitSuccess(false);

    try {
      const response = await fetch('/api/submit', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(values),
      });

      if (!response.ok) {
        throw new Error('Submission failed');
      }

      const result = await response.json();
      console.log('Success:', result);
      setSubmitSuccess(true);
    } catch (error) {
      console.error('Error:', error);
      setSubmitError(error instanceof Error ? error.message : 'Unknown error');
    } finally {
      setLoading(false);
    }
  };

  return (
    <form onSubmit={form.handleSubmit(handleSubmit)}>
      <FormRenderer form={form} config={form.config} />

      {submitError && <div className="error-message">{submitError}</div>}

      {submitSuccess && (
        <div className="success-message">Form submitted successfully!</div>
      )}

      <button type="submit" disabled={!form.isValid || loading}>
        {loading ? 'Submitting...' : 'Submit'}
      </button>
    </form>
  );
}
```

### Pattern 2: Form with Draft Auto-Save

```tsx
function FormWithAutoSave() {
  const form = useFormConfig(model, {
    initialValues: { title: '', content: '', tags: '' },
    eventHooks: {
      onFieldChange: (path, value) => {
        // Debounce auto-save
        const timeoutId = setTimeout(async () => {
          try {
            await fetch('/api/draft', {
              method: 'POST',
              headers: { 'Content-Type': 'application/json' },
              body: JSON.stringify(form.values),
            });
            console.log('Draft saved');
          } catch (error) {
            console.error('Failed to save draft:', error);
          }
        }, 2000);

        return () => clearTimeout(timeoutId);
      },
    },
  });

  return (
    <form onSubmit={form.handleSubmit(console.log)}>
      <FormRenderer form={form} config={form.config} />
      <button type="submit" disabled={!form.isValid}>
        Publish
      </button>
    </form>
  );
}
```

### Pattern 3: Multi-Step Form with FormRenderer

```tsx
function MultiStepForm() {
  const [currentStep, setCurrentStep] = useState(0);
  const steps = ['Personal Info', 'Address', 'Review'];

  const form = useFormConfig(model, {
    initialValues: {
      name: '',
      email: '',
      address: '',
      city: '',
    },
  });

  const getFieldsForStep = (step: number) => {
    if (step === 0) return ['name', 'email'];
    if (step === 1) return ['address', 'city'];
    return [];
  };

  const currentFields = getFieldsForStep(currentStep);
  const visibleFields = form.fields.filter((f) =>
    currentFields.includes(f.key),
  );

  const isStepValid = () => {
    return currentFields.every(
      (key) => !form.errors[key] || form.errors[key].length === 0,
    );
  };

  return (
    <div>
      <div className="step-indicator">
        {steps.map((step, idx) => (
          <div
            key={idx}
            className={idx === currentStep ? 'active' : ''}
            onClick={() => setCurrentStep(idx)}
          >
            {step}
          </div>
        ))}
      </div>

      <form onSubmit={form.handleSubmit(console.log)}>
        <FormRenderer
          form={form}
          config={{
            ...form.config,
            fields: visibleFields,
          }}
        />

        <div className="form-actions">
          {currentStep > 0 && (
            <button
              type="button"
              onClick={() => setCurrentStep(currentStep - 1)}
            >
              Previous
            </button>
          )}
          {currentStep < steps.length - 1 ? (
            <button
              type="button"
              onClick={() => setCurrentStep(currentStep + 1)}
              disabled={!isStepValid()}
            >
              Next
            </button>
          ) : (
            <button type="submit" disabled={!form.isValid}>
              Submit
            </button>
          )}
        </div>
      </form>
    </div>
  );
}
```

---

## Summary

### Key Takeaways

1. **Simple Forms**: Use `useFormConfig` + `FormRenderer` for basic forms with validation
2. **Dependencies**: Use `dependencies` array for conditional visibility and validation
3. **Dynamic Options**: Use `dynamicOptions` for dependent select fields
4. **Event Hooks**: Use `eventHooks` for lifecycle tracking and side effects
5. **API Updates**: Use `useEffect` + `form.setValue()` or `form.reset()` for API-driven updates
6. **Custom Renderers**: Override default renderers with `renderers` or `customRenderers` props
7. **Change Tracking**: Use `useEffect` with `form.values` to track all or specific field changes

### Best Practices

- Always provide `initialValues` matching your model
- Use `form.isValid` to disable submit buttons
- Use `form.isFieldVisible()` to conditionally render fields
- Use `form.reset()` for bulk updates from API
- Use `form.setValue()` for individual field updates
- Handle loading and error states for API operations
- Use `eventHooks` for analytics and side effects
- Use `useEffect` for cascading field updates (not inside `eventHooks`)

---

For more examples, see the `examples/` directory in the repository.
