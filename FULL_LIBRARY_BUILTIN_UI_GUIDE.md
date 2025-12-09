# Full Library + Built-In UI Guide

This guide shows the quickest path: use the hook plus the built-in `FormRenderer` so you don’t build inputs yourself. It also covers dynamic dependencies, validation, listening to changes, and programmatic updates.

## What you import

- Recommended: `useFormConfig` from `@dynamic_forms/react` and `FormRenderer` from `@dynamic_forms/react/ui`.
- Legacy/compat: `useForm` and `FormRenderer` from `@dynamic_forms/react/full` (keeps backward-compatible API).

## Minimal example (recommended entry points)

```tsx
import { useFormConfig } from '@dynamic_forms/react';
import { FormRenderer } from '@dynamic_forms/react/ui';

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
      loader: async (values) => {
        if (values.country === 'US') {
          return [
            { value: 'NY', label: 'New York' },
            { value: 'CA', label: 'California' },
          ];
        }
        if (values.country === 'CA') {
          return [
            { value: 'ON', label: 'Ontario' },
            { value: 'BC', label: 'British Columbia' },
          ];
        }
        return [];
      },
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
        overrides: { hidden: false, validators: { required: true, min: 2 } },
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
      <FormRenderer form={form} config={form.config} />
      <button type="submit" disabled={!form.isValid}>
        Submit
      </button>
    </form>
  );
}
```

## Event hooks (listen to changes without manual diffing)

```tsx
const form = useFormConfig(model, {
  initialValues: { country: '', state: '', city: '' },
  eventHooks: {
    onFieldChange: (path, value) => {
      if (path === 'country') {
        console.log('country changed ->', value);
        // e.g., analytics, side fetches, UI banners
      }
    },
    onFieldBlur: (path) => console.log('blur', path),
    onFieldFocus: (path) => console.log('focus', path),
    onFormSubmit: (values) => console.log('submitted', values),
    onInit: (field) => console.log('initialized', field.path),
  },
});
```

If you need to change other fields inside `onFieldChange`, you can’t reference `form` directly in the options object (it doesn’t exist yet). Use a ref, or handle it in a `useEffect` watching `form.values`:

```tsx
const formRef = useRef(null);
const form = useFormConfig(model, {
  initialValues: { country: '', state: '', city: '' },
  eventHooks: {
    onFieldChange: (path, value) => {
      if (path === 'country') {
        formRef.current?.setValue('state', '');
        formRef.current?.setValue('city', '');
      }
    },
  },
});
formRef.current = form;
```

## Programmatic updates (API-driven)

```tsx
useEffect(() => {
  let active = true;
  (async () => {
    const data = await fetchProfile();
    if (!active) return;
    // Set individually
    form.setValue('country', data.country);
    form.setValue('state', data.state);
    form.setValue('city', data.city);
    // Or all at once
    // form.reset({ country: data.country, state: data.state, city: data.city });
  })();
  return () => {
    active = false;
  };
}, [form]);
```

## Dependency-aware UI

`FormRenderer` already consults visibility/disabled state. If you need to branch UI around it:

- `form.isFieldVisible(path)`, `form.isFieldDisabled(path)`
- `form.getEffectiveField(path)` for dependency-applied props (overridden validators, label, etc.)

## Validation behavior

- `FormRenderer` shows field errors based on `form.errors` and touched state.
- Use `form.triggerValidation(paths?)` for immediate checks, or rely on `handleSubmit` which validates first.
- If you want to skip hidden fields, use dependency overrides to clear validators when hidden, or validate only visible paths:
  ```ts
  const visiblePaths = form.fields
    .filter((f) => form.isFieldVisible(f.path))
    .map((f) => f.path);
  form.triggerValidation(visiblePaths);
  ```

## Dynamic options with FormRenderer

When `dynamicOptions` is set, the hook refreshes options when triggers change. If you need custom loading UI, you can manage a small “options map” in component state and pass it via `renderers` / `customRenderers` overrides. For default behavior, the built-in renderer uses the provided loader results.

## Using the legacy full entry point

If you must stay on the legacy API, import from `@dynamic_forms/react/full`:

```tsx
import { useForm, FormRenderer } from '@dynamic_forms/react/full';
// Same model; useForm signature matches legacy; FormRenderer usage is the same.
```

Recommended: prefer `useFormConfig` + `@dynamic_forms/react/ui` for tree-shaking and newer features.
