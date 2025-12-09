# Configuration-Only Usage Guide

This guide shows how to use the form builder **without React UI**: building configs, handling dependent selects, applying conditional validation, and “watching” values similar to `useWatch`.

## What You Get From `createFormConfig`

Import from `@dynamic_forms/react`:

- `fields`, `lookup`: processed model with paths/ids/defaults.
- `dependencies`: dependency graph metadata.
- `validation`: `validateField(path, value)` and `validateAll(values)`.
- `state`: `getEffectiveField(path, values)`, `getFieldVisibility`, `getFieldDisabled`.

You own rendering, state, and events; the library supplies config, dependency resolution, and validation.

## Example: Dependent Country → State Selects With Conditional Validation

Model with async options, dependency-driven visibility, and conditional rules:

```ts
import { createFormConfig } from '@dynamic_forms/react';

// Mock loaders
const loadCountries = async () => [
  { value: 'US', label: 'United States' },
  { value: 'CA', label: 'Canada' },
];
const loadStates = async (country?: string) => {
  if (country === 'US')
    return [
      { value: 'NY', label: 'New York' },
      { value: 'CA', label: 'California' },
    ];
  if (country === 'CA')
    return [
      { value: 'ON', label: 'Ontario' },
      { value: 'BC', label: 'British Columbia' },
    ];
  return [];
};

const model = [
  {
    key: 'country',
    type: 'select',
    label: 'Country',
    options: loadCountries,
    validators: { required: true },
  },
  {
    key: 'state',
    type: 'select',
    label: 'State/Province',
    dynamicOptions: {
      trigger: ['country'],
      loader: async (values) => loadStates(values['country']),
    },
    validators: { required: true },
  },
  {
    key: 'city',
    type: 'text',
    label: 'City',
    hidden: true, // default hidden; dependency can show + require it
    dependencies: [
      {
        field: 'country',
        condition: (country) => country === 'US',
        overrides: { hidden: false, validators: { required: true, min: 2 } },
      },
    ],
  },
  {
    key: 'zip',
    type: 'text',
    label: 'ZIP/Postal Code',
    validators: { min: 3, max: 10 }, // base rule
    dependencies: [
      {
        field: 'country',
        condition: (country) => country === 'US',
        overrides: {
          validators: { required: true, pattern: /^\d{5}(-\d{4})?$/ }, // conditional rule
        },
      },
    ],
  },
];
```

Build the config:

```ts
const { fields, lookup, validation, state } = createFormConfig(model, {
  initialValues: { country: '', state: '', city: '', zip: '' },
  enableDependencies: true,
  enableValidation: true,
});
```

## Managing State Yourself

You control `values` (plain object). On change:

1. Update `values`.
2. Re-resolve dependencies for visibility/disabled/overrides via `state.getEffectiveField`.
3. Refresh dynamic options if their triggers changed.
4. Validate the changed field (and any dependents if needed).

Minimal loop example:

```ts
let values = { country: '', state: '', city: '', zip: '' };

function setValue(path: string, next: any) {
  values = { ...values, [path]: next };

  // Apply dependency-driven overrides
  const effective = state.getEffectiveField(path, values);

  // Per-field validation (uses effective validators)
  const errors = validation.validateField(path, values[path]);
  console.log({ path, effective, errors });
}
```

## Handling Dependency Logic

- Visibility/disabled: `state.getFieldVisibility(path, values)` and `state.getFieldDisabled(path, values)`.
- Effective field (applies overrides like hidden/disabled/validators/defaults): `state.getEffectiveField(path, values)`.
- Dependency graph is already built; call these helpers whenever `values` change.

## Dynamic Options (Dependent Select)

Use `dynamicOptions.trigger` to reload options when trigger fields change. You must call the loader yourself in config-only mode:

```ts
async function refreshOptionsFor(fieldPath: string) {
  const field = lookup[fieldPath];
  if (!field?.dynamicOptions) return [];
  return field.dynamicOptions.loader(values);
}

// Example: when country changes
setValue('country', 'US');
const stateOptions = await refreshOptionsFor('state'); // options depend on current values
```

## Validation (Including Conditional)

- `validation.validateField(path, value)` respects dependency overrides (e.g., city becomes required when country = US).
- `validation.validateAll(values)` runs the whole form.
- Array rules: `minItems`, `maxItems`.
- Number/string rules: `required`, `min`, `max`, `pattern`, `decimal_places`.
- Custom rule: `custom: (value) => string[]`.

Example validation pass:

```ts
const fieldErrors = validation.validateField('zip', values['zip']);
const allErrors = validation.validateAll(values);
```

## Watching Values (Like `useWatch`)

Implement your own watch by subscribing to value changes. A simple pattern:

```ts
type Subscriber = (values: typeof values, changedPath: string) => void;
const subs = new Set<Subscriber>();

function subscribe(fn: Subscriber) {
  subs.add(fn);
  return () => subs.delete(fn);
}

function setValue(path: string, next: any) {
  values = { ...values, [path]: next };
  subs.forEach((fn) => fn(values, path));
}

// Usage
const unsubscribe = subscribe((vals, changed) => {
  console.log('watch', changed, '=>', vals[changed]);
});
setValue('country', 'US'); // triggers watchers
unsubscribe();
```

You can layer on per-path watchers or selectors if you want finer-grained notifications.

## Putting It Together (Flow)

1. Call `createFormConfig(model, options)`.
2. Maintain `values` in your store/state.
3. On every change:
   - `setValue` in your state.
   - Recompute dynamic options where triggers changed.
   - Use `state.getEffectiveField` for visibility/disabled/validators.
   - Validate the changed field (and optionally dependents), or run `validateAll` before submit.
   - Notify subscribers (your “watch”) for side-effects/analytics/UI updates.
4. Render using your own components, honoring visibility/disabled and using options you loaded.

## Tips

- For large forms, cache resolved dynamic options per trigger to avoid unnecessary refetches.
- Use `state.getFieldVisibility` to skip rendering hidden fields; still keep their values if needed for logic.
- Apply `state.getEffectiveField` before validating so dependency-driven validators are honored.
- If you need analytics, call your own tracker inside the watch subscriber or on `setValue`.
