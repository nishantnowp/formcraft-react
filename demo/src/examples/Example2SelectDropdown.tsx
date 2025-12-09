import { useForm, FormRenderer, FormModel } from '@dynamic_forms/react';
import { useMemo } from 'react';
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

function Example2SelectDropdown() {
  const form = useForm(model, {
    initialValues: { country: '', preferredLanguage: '' },
  });

  // Compute isValid manually from errors
  const isValid = useMemo(() => {
    return Object.values(form.errors).every((fieldErrors) => fieldErrors.length === 0);
  }, [form.errors]);

  return (
    <div className="example-container">
      <h2>Example 2: Select Dropdown with Static Options</h2>
      <p className="description">
        Form with select dropdowns that load options asynchronously. Options are
        defined as async functions.
      </p>
      <div className="example-form">
        <form onSubmit={form.handleSubmit(async (values) => {
          console.log('Submitted:', values);
          alert('Form submitted! Check console for values.');
        })}>
          <FormRenderer form={form} config={form.config} />
          <button type="submit" className="submit-button" disabled={!isValid}>
            Submit
          </button>
        </form>
      </div>
    </div>
  );
}

export default Example2SelectDropdown;

