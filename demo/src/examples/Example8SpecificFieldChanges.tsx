import { useEffect, useMemo } from 'react';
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

function Example8SpecificFieldChanges() {
  const form = useForm(model, {
    initialValues: { country: '', state: '', city: '' },
  });

  // Compute isValid manually from errors
  const isValid = useMemo(() => {
    return Object.values(form.errors).every((fieldErrors) => fieldErrors.length === 0);
  }, [form.errors]);

  // Track only country changes and clear dependent fields
  useEffect(() => {
    console.log('Country changed to:', form.values.country);
    // Clear dependent fields when country changes using handleChange
    if (form.values.country) {
      form.handleChange('state', '');
      form.handleChange('city', '');
    }
  }, [form.values.country, form]);

  return (
    <div className="example-container">
      <h2>Example 8: Listening to Specific Field Changes</h2>
      <p className="description">
        This example tracks only the "country" field changes. When country changes,
        it automatically clears the state and city fields. Open the browser console
        to see the change events.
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

export default Example8SpecificFieldChanges;

