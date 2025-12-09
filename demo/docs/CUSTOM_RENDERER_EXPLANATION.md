# Custom Renderer Key (`renderer?: string`) - Complete Explanation

## What is `renderer?: string`?

The `renderer` property in `FieldProps` is an **optional string key** that allows you to specify a **named custom renderer component** for a specific field. It's a way to assign a unique, reusable renderer component to individual fields by name.

---

## How It Works

### The Flow

```
Field Definition          FormRenderer           Custom Renderer
─────────────────         ─────────────         ───────────────
{
  key: 'themeColor',
  type: 'text',
  renderer: 'colorPicker'  →  Checks customRenderers['colorPicker']  →  CustomColorPicker
}
```

### Step-by-Step Process

1. **In Your Model**: You set `renderer: 'myCustomRenderer'` on a field
2. **In Your Component**: You pass `customRenderers={{ myCustomRenderer: MyComponent }}` to `FormRenderer`
3. **FormRenderer**: Looks up the renderer by key and uses it instead of the default

---

## Code Example

### 1. Define Field with Renderer Key

```typescript
const model: FormModel = [
  {
    key: 'themeColor',
    type: 'text',
    label: 'Theme Color',
    renderer: 'colorPicker', // ← This is the renderer key
  },
  {
    key: 'password',
    type: 'text',
    label: 'Password',
    renderer: 'passwordWithStrength', // ← Another renderer key
  },
];
```

### 2. Create Custom Renderer Components

```typescript
// Custom Color Picker Renderer
function CustomColorPicker({ field, value, onChange }: FieldRendererProps) {
  return (
    <div>
      <label>{field.label}</label>
      <input
        type="color"
        value={value || '#000000'}
        onChange={(e) => onChange(e.target.value)}
      />
    </div>
  );
}

// Custom Password Renderer with Strength Indicator
function PasswordWithStrength({ field, value, onChange, error, touched }: FieldRendererProps) {
  const password = String(value || '');
  const strength = password.length < 6 ? 'weak' : password.length < 10 ? 'medium' : 'strong';

  return (
    <div>
      <label>{field.label}</label>
      <input
        type="password"
        value={password}
        onChange={(e) => onChange(e.target.value)}
      />
      {password && (
        <div style={{ color: strength === 'weak' ? 'red' : 'orange' }}>
          Strength: {strength}
        </div>
      )}
    </div>
  );
}
```

### 3. Pass Renderers to FormRenderer

```typescript
function MyForm() {
  const form = useForm(model, {
    initialValues: { themeColor: '#000000', password: '' },
  });

  return (
    <FormRenderer
      form={form}
      config={form.config}
      customRenderers={{
        colorPicker: CustomColorPicker,           // Maps 'colorPicker' key
        passwordWithStrength: PasswordWithStrength, // Maps 'passwordWithStrength' key
      }}
    />
  );
}
```

---

## How FormRenderer Uses It

### Renderer Resolution Priority

When `FormRenderer` renders a field, it checks in this order:

```typescript
1. Check if field.renderer exists AND customRenderers[field.renderer] exists
   → Use custom renderer by key ✅

2. Check if plugin has a renderer
   → Use plugin renderer

3. Check if renderers[field.type] exists (type-based override)
   → Use type-based renderer

4. Use DEFAULT_RENDERERS[field.type]
   → Use default renderer for that field type
```

### Internal Code (from FormRenderer.tsx)

```typescript
const renderField = (field: ConfigField): React.JSX.Element => {
  const effectiveField = form.getEffectiveField(field.path) || field;

  // 1. Check for custom renderer by key (THIS IS WHERE renderer IS USED)
  if (effectiveField.renderer && customRenderers[effectiveField.renderer]) {
    const CustomRenderer = customRenderers[effectiveField.renderer];
    return (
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
      />
    );
  }

  // 2. Check plugin renderer...
  // 3. Check type-based renderer...
  // 4. Use default renderer...
};
```

---

## Use Cases

### Use Case 1: Per-Field Custom Rendering

**When**: You want a specific field to have special behavior, but other fields of the same type should use defaults.

```typescript
const model: FormModel = [
  {
    key: 'normalEmail',
    type: 'text',
    label: 'Email',
    // No renderer → uses default TextInput
  },
  {
    key: 'emailWithVerification',
    type: 'text',
    label: 'Email with Verification',
    renderer: 'emailWithVerification', // ← Custom renderer only for this field
  },
];
```

### Use Case 2: Reusable Named Renderers

**When**: You have multiple fields that need the same custom rendering.

```typescript
const model: FormModel = [
  {
    key: 'primaryColor',
    type: 'text',
    renderer: 'colorPicker',  // ← Reuse the same renderer
  },
  {
    key: 'secondaryColor',
    type: 'text',
    renderer: 'colorPicker',  // ← Reuse the same renderer
  },
  {
    key: 'accentColor',
    type: 'text',
    renderer: 'colorPicker',  // ← Reuse the same renderer
  },
];

// Define once, use multiple times
<FormRenderer
  customRenderers={{
    colorPicker: CustomColorPicker,  // ← Single definition
  }}
/>
```

### Use Case 3: Special Field Types Not in Default

**When**: You need a field type that doesn't exist in the default renderers.

```typescript
const model: FormModel = [
  {
    key: 'richText',
    type: 'text', // Use 'text' as base type
    label: 'Rich Text Editor',
    renderer: 'richTextEditor', // ← But use custom renderer
  },
];
```

---

## Comparison: Different Ways to Customize Rendering

### Method 1: `renderer` Key (Per-Field Custom Renderer)

```typescript
// Model
{
  key: 'specialField',
  type: 'text',
  renderer: 'specialRenderer',  // ← Named renderer
}

// Component
<FormRenderer
  customRenderers={{
    specialRenderer: SpecialComponent,  // ← Maps by key
  }}
/>
```

**Use When**: Only specific fields need custom rendering.

---

### Method 2: Type-Based Override (`renderers` prop)

```typescript
// Model
{
  key: 'email',
  type: 'text',  // ← All text fields use this
}

// Component
<FormRenderer
  renderers={{
    text: CustomTextInput,  // ← Overrides ALL text fields
  }}
/>
```

**Use When**: ALL fields of a specific type should use the same custom renderer.

---

### Method 3: Plugin Renderer

```typescript
registerPlugin({
  name: 'rich-text-plugin',
  renderField: (field, form) => {
    if (field.meta?.richText) {
      return <RichTextEditor field={field} form={form} />;
    }
    return null;
  },
});
```

**Use When**: You want global, automatic renderer selection based on field properties.

---

## Complete Example

```typescript
import React from 'react';
import { useForm, FormRenderer, FieldRendererProps, FormModel } from '@dynamic_forms/react';

// Custom Renderer 1: Color Picker
function ColorPicker({ field, value, onChange }: FieldRendererProps) {
  return (
    <div>
      <label>{field.label}</label>
      <input
        type="color"
        value={value || '#000000'}
        onChange={(e) => onChange(e.target.value)}
      />
      <span>Selected: {value}</span>
    </div>
  );
}

// Custom Renderer 2: Password with Strength
function PasswordWithStrength({ field, value, onChange }: FieldRendererProps) {
  const strength = String(value || '').length < 6 ? 'weak' : 'strong';
  return (
    <div>
      <label>{field.label}</label>
      <input
        type="password"
        value={value || ''}
        onChange={(e) => onChange(e.target.value)}
      />
      <div>Strength: {strength}</div>
    </div>
  );
}

// Model with renderer keys
const model: FormModel = [
  {
    key: 'username',
    type: 'text',
    label: 'Username',
    // No renderer → uses default TextInput
  },
  {
    key: 'password',
    type: 'text',
    label: 'Password',
    renderer: 'passwordWithStrength',  // ← Uses custom renderer
  },
  {
    key: 'themeColor',
    type: 'text',
    label: 'Theme Color',
    renderer: 'colorPicker',  // ← Uses custom renderer
  },
];

function MyForm() {
  const form = useForm(model, {
    initialValues: { username: '', password: '', themeColor: '#000000' },
  });

  return (
    <form>
      <FormRenderer
        form={form}
        config={form.config}
        customRenderers={{
          // Map renderer keys to components
          colorPicker: ColorPicker,
          passwordWithStrength: PasswordWithStrength,
        }}
      />
    </form>
  );
}
```

---

## Key Points

1. **`renderer` is a string key**: It's just a name/identifier, not a component
2. **Mapped in `customRenderers` prop**: The key maps to the actual component
3. **Per-field basis**: Each field can have its own renderer key
4. **Reusable**: Same renderer key can be used by multiple fields
5. **Optional**: If not provided, uses default renderer for that field type
6. **Priority**: Custom renderer by key takes precedence over type-based renderers

---

## FieldRendererProps Interface

Your custom renderer component receives these props:

```typescript
interface FieldRendererProps {
  field: ConfigField; // The field configuration
  form: UseFormReturn; // The form instance (values, errors, etc.)
  value: unknown; // Current field value
  onChange: (value: FormValue) => void; // Function to update value
  onBlur: () => void; // Function to mark field as touched
  onFocus: () => void; // Function to handle focus
  error?: string[]; // Validation errors
  touched?: boolean; // Whether field has been interacted with
  disabled?: boolean; // Whether field is disabled
  hidden?: boolean; // Whether field is hidden (usually false here)
}
```

---

## Summary

**`renderer?: string`** is a way to:

- Assign a **named custom component** to a specific field
- Keep the **model declarative** (just a string key)
- **Map the key to a component** when rendering
- **Reuse the same renderer** across multiple fields
- **Override rendering** for individual fields without affecting others

Think of it like giving a field a "class name" that maps to a specific component when rendering!
