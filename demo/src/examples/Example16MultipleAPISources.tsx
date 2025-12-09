import { useEffect, useState, useMemo } from 'react';
import { useForm, FormRenderer, FormModel } from '@dynamic_forms/react';
import '../App.css';

const model: FormModel = [
  {
    key: 'userInfo',
    type: 'text',
    label: 'User Info (JSON)',
    validators: { required: true },
  },
  {
    key: 'preferences',
    type: 'text',
    label: 'Preferences (JSON)',
    validators: { required: true },
  },
  {
    key: 'billing',
    type: 'text',
    label: 'Billing (JSON)',
    validators: { required: true },
  },
];

function Example16MultipleAPISources() {
  const [loading, setLoading] = useState(true);
  const form = useForm(model, {
    initialValues: {
      userInfo: '',
      preferences: '',
      billing: '',
    },
  });

  // Compute isValid manually from errors
  const isValid = useMemo(() => {
    return Object.values(form.errors).every((fieldErrors) => fieldErrors.length === 0);
  }, [form.errors]);

  // Simulate loading from multiple API endpoints
  useEffect(() => {
    let active = true;

    async function loadAllData() {
      // Simulate API delay
      await new Promise((resolve) => setTimeout(resolve, 1500));

      // Simulated API responses
      const userData = { name: 'John Doe', email: 'john@example.com' };
      const preferencesData = { theme: 'dark', language: 'en' };
      const billingData = { address: '123 Main St', city: 'New York' };

      if (!active) return;

      // Update form with all data using handleChange (useForm doesn't have reset)
      form.handleChange('userInfo', JSON.stringify(userData, null, 2));
      form.handleChange('preferences', JSON.stringify(preferencesData, null, 2));
      form.handleChange('billing', JSON.stringify(billingData, null, 2));

      setLoading(false);
    }

    loadAllData();

    return () => {
      active = false;
    };
  }, [form]);

  if (loading) {
    return (
      <div className="example-container">
        <div className="loading">Loading data from multiple API sources...</div>
      </div>
    );
  }

  return (
    <div className="example-container">
      <h2>Example 16: Batch Updates from Multiple API Sources</h2>
      <p className="description">
        This example demonstrates loading data from multiple API endpoints in parallel
        and updating the form with all the data using `form.handleChange()`.
      </p>
      <div className="example-form">
        <form
          onSubmit={form.handleSubmit(async (values) => {
            console.log('Saving to multiple endpoints:', values);
            alert('Data saved! Check console for values.');
          })}
        >
          <FormRenderer form={form} config={form.config} />
          <button type="submit" className="submit-button" disabled={!isValid}>
            Save All
          </button>
        </form>
      </div>
    </div>
  );
}

export default Example16MultipleAPISources;

