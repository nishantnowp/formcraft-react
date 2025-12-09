import { useMemo } from 'react';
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
            pattern: /^\d{5}(-\d{4})?$/,
          },
        },
      },
      {
        field: 'country',
        condition: (value) => value === 'CA',
        overrides: {
          validators: {
            required: true,
            pattern: /^[A-Z]\d[A-Z] ?\d[A-Z]\d$/,
          },
        },
      },
    ],
  },
];

function Example6ConditionalValidation() {
  const form = useForm(model, {
    initialValues: { country: '', zipCode: '' },
  });

  // Compute isValid manually from errors
  const isValid = useMemo(() => {
    return Object.values(form.errors).every((fieldErrors) => fieldErrors.length === 0);
  }, [form.errors]);

  return (
    <div className="example-container">
      <h2>Example 6: Conditional Validation Based on Dependencies</h2>
      <p className="description">
        Validation rules change based on other field values. Select different countries
        to see how ZIP code validation adapts (US format: 12345 or 12345-6789,
        Canada format: A1A 1A1).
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

export default Example6ConditionalValidation;

