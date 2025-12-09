import React, { useMemo } from 'react';
import { useForm, FormRenderer, FormModel } from '@dynamic_forms/react';
import '../App.css';

// Loader function for dynamic state options
const loadStates = async (
  values: Record<string, unknown>,
): Promise<{ value: string; label: string }[]> => {
  const country = values.country as string;
  if (country === 'US') {
    return [
      { value: 'NY', label: 'New York' },
      { value: 'CA', label: 'California' },
      { value: 'TX', label: 'Texas' },
    ];
  }
  if (country === 'CA') {
    return [
      { value: 'ON', label: 'Ontario' },
      { value: 'BC', label: 'British Columbia' },
      { value: 'QC', label: 'Quebec' },
    ];
  }
  return [];
};

// Form model definition - must be defined outside component
export const dependentSelectModel: FormModel = [
  {
    key: 'country',
    type: 'select',
    label: 'Country',
    layout: { row: 0, col: 0 },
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
    layout: { row: 0, col: 1 },
    validators: { required: true },
    disabled: true, // Initially disabled - enabled when country is selected
    dynamicOptions: {
      trigger: ['country'],
      loader: loadStates,
    },
    dependencies: [
      {
        field: 'country',
        condition: (value) => !!value && value !== '',
        overrides: { disabled: false }, // Enable when country has a value
      },
    ],
  },
];

// Initial form values
const initialFormValues = {
  country: '',
  state: '',
};

function Example4DependentSelect() {
  // Initialize form - model is stable (defined outside component)
  const form = useForm(dependentSelectModel, {
    initialValues: initialFormValues,
    formId: 'dependent-select-form',
  });

  // Submit handler function
  const handleSubmit = async (values: Record<string, unknown>) => {
    console.log('Submitted:', values);
    alert('Form submitted! Check console for values.');
  };

  // Form submit event handler
  const onSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      await form.handleSubmit(handleSubmit)();
    } catch (error) {
      console.error('Form submission error:', error);
    }
  };

  // Compute isValid manually from errors
  const isValid = useMemo(() => {
    return Object.values(form.errors).every(
      (fieldErrors) => fieldErrors.length === 0,
    );
  }, [form.errors]);

  return (
    <div className="example-container">
      <h2>Example 4: Dependent Select Fields (Country → State)</h2>
      <p className="description">
        When you select a country, the state/province dropdown automatically
        updates with relevant options. This demonstrates dynamic options based
        on other field values.
      </p>
      <div className="example-form">
        <form onSubmit={onSubmit}>
          <FormRenderer form={form} config={form.config} />
          <button type="submit" className="submit-button" disabled={!isValid}>
            Submit
          </button>
        </form>
      </div>
    </div>
  );
}

export default Example4DependentSelect;
