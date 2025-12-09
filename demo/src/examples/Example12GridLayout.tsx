import { useMemo } from 'react';
import { useForm, FormRenderer, FormModel } from '@dynamic_forms/react';
import '../App.css';

const model: FormModel = [
  {
    key: 'firstName',
    type: 'text',
    label: 'First Name',
    validators: { required: true },
    layout: { row: 0, col: 0, colSpan: 1 },
  },
  {
    key: 'lastName',
    type: 'text',
    label: 'Last Name',
    validators: { required: true },
    layout: { row: 0, col: 1, colSpan: 1 },
  },
  {
    key: 'email',
    type: 'text',
    label: 'Email',
    validators: { required: true },
    layout: { row: 1, col: 0, colSpan: 2 },
  },
  {
    key: 'address',
    type: 'text',
    label: 'Address',
    validators: { required: true },
    layout: { row: 2, col: 0, colSpan: 2, rowSpan: 2 },
  },
];

function Example12GridLayout() {
  const form = useForm(model, {
    initialValues: {
      firstName: '',
      lastName: '',
      email: '',
      address: '',
    },
  });

  // Compute isValid manually from errors
  const isValid = useMemo(() => {
    return Object.values(form.errors).every((fieldErrors) => fieldErrors.length === 0);
  }, [form.errors]);

  return (
    <div className="example-container">
      <h2>Example 12: Grid Layout with FormRenderer</h2>
      <p className="description">
        This example demonstrates form fields arranged in a grid layout. First and last
        name are side by side, email spans full width, and address spans multiple rows.
      </p>
      <div className="example-form">
        <form
          onSubmit={form.handleSubmit(async (values) => {
            console.log('Submitted:', values);
            alert('Form submitted! Check console for values.');
          })}
          style={{
            display: 'grid',
            gridTemplateColumns: '1fr 1fr',
            gap: '1rem',
          }}
        >
          <FormRenderer form={form} config={form.config} />
          <button
            type="submit"
            className="submit-button"
            style={{ gridColumn: '1 / -1' }}
            disabled={!isValid}
          >
            Submit
          </button>
        </form>
      </div>
    </div>
  );
}

export default Example12GridLayout;

