import { useForm, FormRenderer, FormModel } from '@dynamic_forms/react';
import { useMemo } from 'react';
import '../App.css';

const model: FormModel = [
  {
    key: 'firstName',
    type: 'text',
    label: 'First Name',
    validators: { required: true, min: 2 },
  },
  {
    key: 'lastName',
    type: 'text',
    label: 'Last Name',
    validators: { required: true, min: 2 },
  },
  {
    key: 'age',
    type: 'number',
    label: 'Age',
    validators: { required: true, min: 18, max: 100 },
  },
  {
    key: 'email',
    type: 'text',
    label: 'Email Address',
    validators: {
      required: true,
      pattern: /^[^\s@]+@[^\s@]+\.[^\s@]+$/,
    },
  },
];

function Example1BasicForm() {
  const form = useForm(model, {
    initialValues: { firstName: '', lastName: '', age: '', email: '' },
  });

  // Compute isValid manually from errors
  const isValid = useMemo(() => {
    return Object.values(form.errors).every((fieldErrors) => fieldErrors.length === 0);
  }, [form.errors]);

  const handleSubmit = async (values: any) => {
    console.log('Submitted:', values);
    alert('Form submitted! Check console for values.');
  };

  return (
    <div className="example-container">
      <h2>Example 1: Basic Form with Validation</h2>
      <p className="description">
        A simple form with text and number inputs, including required field validation,
        min/max length, and email pattern validation.
      </p>
      <div className="example-form">
        <form onSubmit={form.handleSubmit(handleSubmit)}>
          <FormRenderer form={form} config={form.config} />
          <button type="submit" className="submit-button" disabled={!isValid}>
            Submit
          </button>
        </form>
      </div>
    </div>
  );
}

export default Example1BasicForm;

