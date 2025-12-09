import { useEffect, useState, useMemo } from 'react';
import { useForm, FormRenderer, FormModel } from '@dynamic_forms/react';
import '../App.css';

const model: FormModel = [
  {
    key: 'name',
    type: 'text',
    label: 'Full Name',
    validators: { required: true },
  },
  {
    key: 'email',
    type: 'text',
    label: 'Email',
    validators: { required: true, pattern: /^\S+@\S+\.\S+$/ },
  },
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
];

function Example13APILoading() {
  const [loading, setLoading] = useState(true);
  const form = useForm(model, {
    initialValues: { name: '', email: '', country: '' },
  });

  // Compute isValid manually from errors
  const isValid = useMemo(() => {
    return Object.values(form.errors).every((fieldErrors) => fieldErrors.length === 0);
  }, [form.errors]);

  // Simulate loading initial data from API
  useEffect(() => {
    let active = true;

    async function loadUserData() {
      // Simulate API delay
      await new Promise((resolve) => setTimeout(resolve, 1500));

      // Simulated API response
      const userData = {
        name: 'John Doe',
        email: 'john.doe@example.com',
        country: 'US',
      };

      if (!active) return;

      // Set all values using handleChange (useForm doesn't have reset)
      form.handleChange('name', userData.name);
      form.handleChange('email', userData.email);
      form.handleChange('country', userData.country);

      setLoading(false);
    }

    loadUserData();

    return () => {
      active = false;
    };
  }, [form]);

  if (loading) {
    return (
      <div className="example-container">
        <div className="loading">Loading form data from API...</div>
      </div>
    );
  }

  return (
    <div className="example-container">
      <h2>Example 13: Loading Initial Values from API</h2>
      <p className="description">
        This example demonstrates loading initial form values from an API endpoint.
        The form shows a loading state while fetching data, then populates all fields
        with the API response.
      </p>
      <div className="example-form">
        <form
          onSubmit={form.handleSubmit(async (values) => {
            console.log('Saving:', values);
            alert('Form saved! Check console for values.');
          })}
        >
          <FormRenderer form={form} config={form.config} />
          <button type="submit" className="submit-button" disabled={!isValid}>
            Save Profile
          </button>
        </form>
      </div>
    </div>
  );
}

export default Example13APILoading;

