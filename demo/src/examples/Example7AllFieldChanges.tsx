import { useEffect, useRef, useMemo } from 'react';
import { useForm, FormRenderer, FormModel } from '@dynamic_forms/react';
import '../App.css';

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
    label: 'State',
    validators: { required: true },
    options: async () => [
      { value: 'NY', label: 'New York' },
      { value: 'CA', label: 'California' },
    ],
  },
  {
    key: 'city',
    type: 'text',
    label: 'City',
    validators: { required: true },
  },
];

function Example7AllFieldChanges() {
  const form = useForm(model, {
    initialValues: { country: '', state: '', city: '' },
  });

  // Compute isValid manually from errors
  const isValid = useMemo(() => {
    return Object.values(form.errors).every(
      (fieldErrors) => fieldErrors.length === 0,
    );
  }, [form.errors]);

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
    }

    prevValuesRef.current = form.values;
  }, [form.values]);

  return (
    <div className="example-container">
      <h2>Example 7: Listening to All Field Changes</h2>
      <p className="description">
        This example tracks all field changes using a single useEffect hook.
        Open the browser console to see change events logged as you type or
        select values.
      </p>
      <div className="example-form">
        <form
          onSubmit={form.handleSubmit(async (values) => {
            console.log('Submitted:', values);
            alert('Form submitted! Check console for values.');
          })}
        >
          <FormRenderer form={form} config={form.config} />
          <button type="submit" className="submit-button" disabled={!isValid}>
            Submit
          </button>
        </form>
      </div>
    </div>
  );
}

export default Example7AllFieldChanges;
