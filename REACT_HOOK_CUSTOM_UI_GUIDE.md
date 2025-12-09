# React Hook + Custom UI Usage Guide

This guide shows how to use `useFormConfig` with your own components (no built-in UI). It covers dynamic dependencies, validation, listening to changes (watch-like patterns), and programmatic updates inside `useEffect`.

## Why useFormConfig

- Manages values, touched, errors, dynamic options, and dependency-aware visibility/disabled state.
- React-friendly handlers: `handleChange`, `handleBlur`, `handleSubmit`.
- Utility setters: `setValue`, `setTouched`, `setError`, `reset`, `triggerValidation`.
- Dependency helpers: `isFieldVisible`, `isFieldDisabled`, `getEffectiveField`.
- Event hooks: `eventHooks` to tap into lifecycle changes.

## Minimal Setup

```tsx
import { useFormConfig } from '@dynamic_forms/react';

const model = [
  {
    key: 'country',
    type: 'select',
    label: 'Country',
    validators: { required: true },
  },
  {
    key: 'state',
    type: 'select',
    label: 'State',
    validators: { required: true },
    dynamicOptions: {
      trigger: ['country'],
      loader: async (values) => fetchStates(values.country),
    },
  },
  {
    key: 'city',
    type: 'text',
    label: 'City',
    hidden: true,
    dependencies: [
      {
        field: 'country',
        condition: (c) => c === 'US',
        overrides: { hidden: false, validators: { required: true } },
      },
    ],
  },
];

function MyForm() {
  const form = useFormConfig(model, {
    initialValues: { country: '', state: '', city: '' },
  });

  return (
    <form onSubmit={form.handleSubmit(console.log)}>
      {form.fields
        .filter((f) => form.isFieldVisible(f.path))
        .map((field) => (
          <MyInput
            key={field.path}
            field={field}
            value={form.values[field.path]}
            onChange={(val) => form.setValue(field.path, val)}
            error={form.errors[field.path]}
            disabled={form.isFieldDisabled(field.path)}
          />
        ))}
      <button type="submit">Submit</button>
    </form>
  );
}
```

## Listening to Changes (watch-like)

Use `useEffect` with `form.values` or specific fields. For finer-grained triggers, compare previous values or select specific paths.

```tsx
import { useEffect, useRef } from 'react';

function MyForm() {
  const form = useFormConfig(model, {
    initialValues: { country: '', state: '', city: '' },
  });
  const prevValues = useRef(form.values);

  useEffect(() => {
    if (prevValues.current.country !== form.values.country) {
      // country changed -> maybe show toast or load side data
      console.log('country changed', form.values.country);
    }
    prevValues.current = form.values;
  }, [form.values]);

  // Render...
}
```

### Using eventHooks for direct notifications

```tsx
const form = useFormConfig(model, {
  initialValues,
  eventHooks: {
    onFieldChange: (path, value) => {
      if (path === 'country') {
        console.log('country ->', value);
      }
    },
    onFormSubmit: (values) => console.log('submitted', values),
  },
});
```

### Event hooks example with all common callbacks

```tsx
const form = useFormConfig(model, {
  initialValues: { country: '', state: '', city: '' },
  eventHooks: {
    onFieldChange: (path, value) => {
      if (path === 'country') {
        console.log('country changed ->', value);
        // trigger side effects here (fetch, UI tweaks, analytics)
      }
    },
    onFieldBlur: (path) => console.log('blur', path),
    onFieldFocus: (path) => console.log('focus', path),
    onFormSubmit: (values) => console.log('submitted', values),
    onInit: (field) => console.log('initialized', field.path),
  },
});
```

## Setting Values in useEffect (e.g., load defaults from API)

```tsx
useEffect(() => {
  async function load() {
    const profile = await fetchProfile();
    form.setValue('country', profile.country);
    form.setValue('state', profile.state);
    form.setValue('city', profile.city);
  }
  load();
}, [form]);
```

You can also `reset(profile)` to update all values and touched/errors in one call.

## Handling Dependencies in UI

- `form.isFieldVisible(path)` to decide rendering.
- `form.isFieldDisabled(path)` to set `disabled`.
- `form.getEffectiveField(path)` if you need merged overrides (e.g., dependency-updated label/validators).

Example conditional UI:

```tsx
{
  form.fields.map((field) => {
    if (!form.isFieldVisible(field.path)) return null;
    const effective = form.getEffectiveField(field.path); // includes overrides
    return (
      <MyInput
        key={field.path}
        field={effective}
        value={form.values[field.path]}
        disabled={form.isFieldDisabled(field.path)}
        onChange={(val) => form.setValue(field.path, val)}
        error={form.errors[field.path]}
      />
    );
  });
}
```

## Dynamic Options (dependent select)

When using `dynamicOptions`, the hook will refresh options for you when trigger fields change. You can read them from `form.dynamicOptions` (if exposed in your version) or keep options on the field itself if your loader writes them; common pattern is to store options in component state keyed by path:

```tsx
const [options, setOptions] = useState<
  Record<string, Array<{ value: string; label: string }>>
>({});

useEffect(() => {
  let active = true;
  async function load() {
    const o = await model[1].dynamicOptions.loader(form.values); // or lookup['state'].dynamicOptions.loader
    if (active) setOptions((prev) => ({ ...prev, state: o }));
  }
  load();
  return () => {
    active = false;
  };
}, [form.values.country]);
```

Then pass `options['state']` to your select component.

## Validation Flow

- Per change: `form.triggerValidation([path])` (or `form.triggerValidation()` for all) if you want immediate feedback.
- On submit: `form.handleSubmit(onValid)` runs validation before calling `onValid`.
- Errors available in `form.errors[path]`; touched in `form.touched[path]`; overall flags: `form.isValid`, `form.isDirty`.

Example: validate zip when country is US (overrides applied automatically):

```tsx
const onSubmit = (values) => console.log(values);
return (
  <form onSubmit={form.handleSubmit(onSubmit)}>
    {/* inputs */}
    <button type="submit" disabled={!form.isValid}>
      Submit
    </button>
  </form>
);
```

## Programmatic Helpers (common ones)

- `setValue(path, value, options?)`: update value; you can also mark touched/errors manually afterward if desired.
- `setTouched(path, touched=true)`: mark a field touched.
- `setError(path, string[] | undefined)`: push custom errors.
- `reset(values?)`: reset values/touched/errors; optionally supply new values.
- `handleChange(path, value)`: convenience that also sets touched/dirty flags.
- `handleBlur(path)`: mark touched on blur.
- `triggerValidation(paths?)`: run validation for all or specific fields.

## Rendering Custom Inputs

Simple pattern for text/select:

```tsx
function MyInput({ field, value, onChange, error, disabled }) {
  if (field.type === 'select') {
    return (
      <label>
        {field.label}
        <select
          value={value ?? ''}
          onChange={(e) => onChange(e.target.value)}
          disabled={disabled}
        >
          {(field.options || []).map((opt) => (
            <option key={opt.value} value={opt.value}>
              {opt.label}
            </option>
          ))}
        </select>
        {error && <span>{error.join(', ')}</span>}
      </label>
    );
  }
  return (
    <label>
      {field.label}
      <input
        value={value ?? ''}
        onChange={(e) => onChange(e.target.value)}
        disabled={disabled}
      />
      {error && <span>{error.join(', ')}</span>}
    </label>
  );
}
```

## Putting It All Together (pattern checklist)

1. `const form = useFormConfig(model, { initialValues, eventHooks? })`.
2. Render `form.fields` that are visible via `isFieldVisible`.
3. Wire inputs with `value`, `onChange` → `setValue` or `handleChange`, and `onBlur` → `handleBlur`.
4. Surface errors from `form.errors[path]`; mark UI state with `form.touched[path]`.
5. Listen to changes via `useEffect` on `form.values` or `eventHooks`.
6. Programmatically set values (e.g., API preload) in `useEffect` with `setValue` or `reset`.
7. Use dependency helpers (`isFieldVisible`, `isFieldDisabled`, `getEffectiveField`) to control UI and validation behavior dynamically.
8. Submit with `form.handleSubmit(onValid)`; disable submit with `!form.isValid` if desired.
