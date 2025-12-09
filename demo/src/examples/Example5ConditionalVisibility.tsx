import { useMemo } from 'react';
import { useForm, FormRenderer, FormModel } from '@dynamic_forms/react';
import '../App.css';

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
    hidden: true,
    validators: { required: true },
    dependencies: [
      {
        field: 'userType',
        condition: (value) => value === 'business',
        overrides: {
          hidden: false,
          validators: { required: true, min: 2 },
        },
      },
      {
        field: 'userType',
        condition: (value) => value !== 'business',
        overrides: {
          hidden: true,
          validators: {}, // Clear validators when hidden to prevent validation errors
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
          validators: {}, // Clear validators when hidden to prevent validation errors
        },
      },
    ],
  },
];

function Example5ConditionalVisibility() {
  const form = useForm(model, {
    initialValues: { userType: '', companyName: '', taxId: '' },
  });

  // Compute isValid manually from errors (only visible fields)
  const isValid = useMemo(() => {
    // Only check errors for visible fields
    return form.config.fields.every((field) => {
      if (!form.isFieldVisible(field.path)) {
        return true; // Hidden fields don't contribute to validation
      }
      const fieldErrors = form.errors[field.path];
      return !fieldErrors || fieldErrors.length === 0;
    });
  }, [form.errors, form.config.fields, form]);

  // SOLUTION: By overriding validators to {} when fields are hidden (in dependencies),
  // the validation system automatically skips validation for hidden fields.
  // The getEffectiveField returns the field with empty validators when hidden,
  // so validation correctly ignores hidden field errors.
  // No useEffect workaround needed!

  // Filter out hidden field values before submission
  const handleSubmit = async (values: any) => {
    // Filter to only include visible fields
    const visibleValues: any = {};
    form.config.fields.forEach((field) => {
      if (form.isFieldVisible(field.path)) {
        visibleValues[field.path] = values[field.path];
      }
    });
    console.log('Submitted (visible fields only):', visibleValues);
    alert('Form submitted! Check console for filtered values.');
  };

  return (
    <div className="example-container">
      <h2>Example 5: Conditional Field Visibility</h2>
      <p className="description">
        Fields appear or disappear based on other field values. Select
        "Business" as user type to see company-related fields appear.
        <br />
        <strong>Solution:</strong> By adding a second dependency rule that
        clears validators (<code>validators: &#123;&#125;</code>) when fields
        become hidden, we prevent validation errors from blocking form
        submission. This eliminates the need for useEffect workarounds!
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

export default Example5ConditionalVisibility;
