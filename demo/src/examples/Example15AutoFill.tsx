import { useEffect, useMemo } from 'react';
import { useForm, FormRenderer, FormModel } from '@dynamic_forms/react';
import '../App.css';

const model: FormModel = [
  {
    key: 'zipCode',
    type: 'text',
    label: 'ZIP Code',
    validators: { required: true, min: 5 },
  },
  {
    key: 'city',
    type: 'text',
    label: 'City',
    validators: { required: true },
  },
  {
    key: 'state',
    type: 'text',
    label: 'State',
    validators: { required: true },
  },
  {
    key: 'country',
    type: 'text',
    label: 'Country',
    validators: { required: true },
  },
];

// Simulated location data
const locationData: Record<string, { city: string; state: string; country: string }> = {
  '10001': { city: 'New York', state: 'New York', country: 'US' },
  '90210': { city: 'Beverly Hills', state: 'California', country: 'US' },
  '60601': { city: 'Chicago', state: 'Illinois', country: 'US' },
  '33101': { city: 'Miami', state: 'Florida', country: 'US' },
};

function Example15AutoFill() {
  const form = useForm(model, {
    initialValues: { zipCode: '', city: '', state: '', country: '' },
  });

  // Compute isValid manually from errors
  const isValid = useMemo(() => {
    return Object.values(form.errors).every((fieldErrors) => fieldErrors.length === 0);
  }, [form.errors]);

  // Auto-fill city/state when zip code is entered
  useEffect(() => {
    const zipCode = form.values.zipCode;

    if (zipCode && typeof zipCode === 'string' && zipCode.length >= 5) {
      // Debounce API call
      const timeoutId = setTimeout(() => {
        const location = locationData[zipCode as string];

        if (location) {
          // Auto-fill fields from simulated API response using handleChange
          form.handleChange('city', location.city);
          form.handleChange('state', location.state);
          form.handleChange('country', location.country);
        } else {
          // Clear if not found
          form.handleChange('city', '');
          form.handleChange('state', '');
          form.handleChange('country', '');
        }
      }, 500);

      return () => clearTimeout(timeoutId);
    }
  }, [form.values.zipCode, form]);

  return (
    <div className="example-container">
      <h2>Example 15: Auto-Fill Based on API Response</h2>
      <p className="description">
        Enter a ZIP code (try: 10001, 90210, 60601, or 33101) and the city, state,
        and country fields will automatically fill after a short delay (simulating
        an API call).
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

export default Example15AutoFill;

