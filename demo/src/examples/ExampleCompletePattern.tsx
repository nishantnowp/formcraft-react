import { useState, useMemo } from 'react';
import { useForm, FormRenderer, FormModel } from '@dynamic_forms/react';
import '../App.css';

const model: FormModel = [
  {
    key: 'name',
    type: 'text',
    label: 'Full Name',
    validators: { required: true, min: 2 },
  },
  {
    key: 'email',
    type: 'text',
    label: 'Email',
    validators: { required: true, pattern: /^\S+@\S+\.\S+$/ },
  },
];

function ExampleCompletePattern() {
  const [loading, setLoading] = useState(false);
  const [submitError, setSubmitError] = useState<string | null>(null);
  const [submitSuccess, setSubmitSuccess] = useState(false);

  const form = useForm(model, {
    initialValues: { name: '', email: '' },
    eventHooks: {
      onFormSubmit: (values) => {
        console.log('Form submitted:', values);
        setSubmitSuccess(true);
        setTimeout(() => setSubmitSuccess(false), 3000);
      },
    },
  });

  // Compute isValid manually from errors
  const isValid = useMemo(() => {
    return Object.values(form.errors).every((fieldErrors) => fieldErrors.length === 0);
  }, [form.errors]);

  const handleSubmit = async (values: any) => {
    setLoading(true);
    setSubmitError(null);
    setSubmitSuccess(false);

    try {
      // Simulate API call
      await new Promise((resolve) => setTimeout(resolve, 1500));

      if (Math.random() > 0.5) {
        throw new Error('Simulated submission failure');
      }

      console.log('Success:', values);
      setSubmitSuccess(true);
    } catch (error) {
      console.error('Error:', error);
      setSubmitError(error instanceof Error ? error.message : 'Unknown error');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="example-container">
      <h2>Complete Pattern: Form with Loading State and Error Handling</h2>
      <p className="description">
        This example demonstrates a complete form pattern with loading states,
        error handling, success messages, and proper form validation. Try
        submitting to see the different states.
      </p>
      <div className="example-form">
        <form onSubmit={form.handleSubmit(handleSubmit)}>
          <FormRenderer form={form} config={form.config} />

          {submitError && <div className="error-message">{submitError}</div>}

          {submitSuccess && (
            <div className="success-message">Form submitted successfully!</div>
          )}

          <button
            type="submit"
            className="submit-button"
            disabled={!isValid || loading}
          >
            {loading ? 'Submitting...' : 'Submit'}
          </button>
        </form>
      </div>
    </div>
  );
}

export default ExampleCompletePattern;
