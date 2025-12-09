import { useMemo } from 'react';
import { useForm, FormRenderer, FormModel } from '@dynamic_forms/react';
import '../App.css';

/**
 * SOLUTION: Using dependency overrides to clear validators when field is hidden
 *
 * This approach eliminates the need for useEffect workarounds by:
 * 1. When field should be visible: override hidden: false + provide validators
 * 2. When field should be hidden: override hidden: true + clear validators: {}
 *
 * This ensures validation errors don't block submission when fields are hidden.
 */
const model: FormModel = [
  {
    key: 'userType',
    type: 'select',
    label: 'User Type',
    validators: { required: true },
    options: async () => [
      { value: 'individual', label: 'Individual' },
      { value: 'business', label: 'Business' },
    ],
  },
  {
    key: 'companyName',
    type: 'text',
    label: 'Company Name',
    hidden: true, // Hidden by default
    validators: { required: true }, // Default validators
    dependencies: [
      {
        field: 'userType',
        condition: (value) => value === 'business',
        overrides: {
          hidden: false, // Show when userType is 'business'
          validators: { required: true, min: 2 }, // Validators when visible
        },
      },
      {
        field: 'userType',
        condition: (value) => value !== 'business', // When NOT business
        overrides: {
          hidden: true, // Hide the field
          validators: {}, // Clear validators when hidden - this prevents validation errors!
        },
      },
    ],
  },
  {
    key: 'taxId',
    type: 'text',
    label: 'Tax ID / EIN',
    hidden: true,
    validators: { required: true },
    dependencies: [
      {
        field: 'userType',
        condition: (value) => value === 'business',
        overrides: {
          hidden: false,
          validators: { required: true },
        },
      },
      {
        field: 'userType',
        condition: (value) => value !== 'business',
        overrides: {
          hidden: true,
          validators: {}, // Clear validators when hidden
        },
      },
    ],
  },
];

function Example5ConditionalVisibilitySolution() {
  const form = useForm(model, {
    initialValues: { userType: '', companyName: '', taxId: '' },
  });

  // Compute isValid manually from errors (only visible fields)
  const isValid = useMemo(() => {
    return form.config.fields.every((field) => {
      if (!form.isFieldVisible(field.path)) {
        return true; // Hidden fields don't contribute to validation
      }
      const fieldErrors = form.errors[field.path];
      return !fieldErrors || fieldErrors.length === 0;
    });
  }, [form.errors, form.config.fields, form]);

  // NO NEED FOR useEffect WORKAROUND!
  // The dependency overrides handle validator clearing automatically.
  // The isValid will correctly reflect only visible field errors.

  return (
    <div className="example-container">
      <h2>
        Example 5 Solution: Conditional Visibility with Validator Override
      </h2>
      <p className="description">
        This example demonstrates using dependency overrides to clear validators
        when fields become hidden. Select "Business" to show company fields.
        <br />
        <strong>Key Improvement:</strong> By overriding{' '}
        <code>validators: &#123;&#125;</code> when the field is hidden, we
        prevent validation errors from blocking form submission. No useEffect
        workaround needed!
      </p>
      <div className="example-form">
        <form
          onSubmit={form.handleSubmit(async (values) => {
            // Filter to only include visible fields (still good practice)
            const visibleValues: any = {};
            form.config.fields.forEach((field) => {
              if (form.isFieldVisible(field.path)) {
                visibleValues[field.path] = values[field.path];
              }
            });
            console.log('Submitted (visible fields only):', visibleValues);
            alert('Form submitted! Check console for filtered values.');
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
        <div
          style={{
            marginTop: '20px',
            padding: '10px',
            background: '#f0f0f0',
            borderRadius: '4px',
          }}
        >
          <strong>How it works:</strong>
          <ul style={{ marginTop: '10px', marginLeft: '20px' }}>
            <li>
              When <code>userType === 'business'</code>: Fields become visible
              with validators
            </li>
            <li>
              When <code>userType !== 'business'</code>: Fields become hidden
              and validators are cleared (<code>validators: &#123;&#125;</code>)
            </li>
            <li>
              The effective field (used for validation) will have empty
              validators when hidden
            </li>
            <li>
              Therefore, <code>isValid</code> correctly ignores hidden
              fields
            </li>
          </ul>
        </div>
      </div>
    </div>
  );
}

export default Example5ConditionalVisibilitySolution;
