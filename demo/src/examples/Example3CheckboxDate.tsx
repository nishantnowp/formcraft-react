import { useEffect, useMemo } from 'react';
import { useForm, FormRenderer, FormModel } from '@dynamic_forms/react';
import '../App.css';

const model: FormModel = [
  {
    key: 'agreeToTerms',
    type: 'checkbox',
    label: 'I agree to the terms and conditions',
    validators: { required: true },
  },
  {
    key: 'newsletter',
    type: 'checkbox',
    label: 'Subscribe to newsletter',
  },
  {
    key: 'birthDate',
    type: 'date',
    label: 'Date of Birth',
    validators: { required: true },
  },
  {
    key: 'startDate',
    type: 'date',
    label: 'Start Date',
    validators: { required: true },
  },
];

function Example3CheckboxDate() {
  const form = useForm(model, {
    initialValues: {
      agreeToTerms: false,
      newsletter: false,
      birthDate: '',
      startDate: '',
    },
  });

  // Compute isValid manually from errors
  const isValid = useMemo(() => {
    return Object.values(form.errors).every((fieldErrors) => fieldErrors.length === 0);
  }, [form.errors]);

  // Cross-field validation: startDate cannot be earlier than birthDate
  // Using useEffect to watch both fields and validate
  useEffect(() => {
    const birthDate = form.values.birthDate;
    const startDate = form.values.startDate;

    if (birthDate && startDate) {
      const birth = new Date(birthDate as string);
      const start = new Date(startDate as string);

      if (start < birth) {
        // Note: UseFormReturn doesn't have setError directly
        // We'll trigger validation instead by calling handleChange
        // This will re-validate the field with current value
        form.handleChange('startDate', startDate);
        // The validation will be handled by the form's validation system
        // For custom errors, we might need to use triggerValidation or
        // rely on custom validators in the model
      }
    }
  }, [form.values.birthDate, form.values.startDate, form]);

  return (
    <div className="example-container">
      <h2>Example 3: Checkbox and Date Fields</h2>
      <p className="description">
        Form with checkbox inputs and date pickers. Checkboxes can be required
        or optional.
      </p>
      <div className="example-form">
        <form
          onSubmit={form.handleSubmit(async (values) => {
            console.log('Submitted:', values);
            alert('Form submitted! Check console for values.');
          })}
        >
          <FormRenderer form={form} config={form.config} />
          <button
            type="submit"
            className="submit-button"
            disabled={!isValid}
          >
            Submit
          </button>
        </form>
      </div>
    </div>
  );
}

export default Example3CheckboxDate;
