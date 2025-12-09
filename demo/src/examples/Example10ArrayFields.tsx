import { useMemo } from 'react';
import { useForm, FormRenderer, FormModel } from '@dynamic_forms/react';
import '../App.css';

const model: FormModel = [
  {
    key: 'name',
    type: 'text',
    label: 'Project Name',
    validators: { required: true },
  },
  {
    key: 'teamMembers',
    type: 'array',
    label: 'Team Members',
    validators: { required: true, minItems: 1 },
    itemModel: [
      {
        key: 'name',
        type: 'text',
        label: 'Member Name',
        validators: { required: true },
      },
      {
        key: 'email',
        type: 'text',
        label: 'Email',
        validators: { required: true, pattern: /^\S+@\S+\.\S+$/ },
      },
      {
        key: 'role',
        type: 'select',
        label: 'Role',
        validators: { required: true },
        options: async () => [
          { value: 'developer', label: 'Developer' },
          { value: 'designer', label: 'Designer' },
          { value: 'manager', label: 'Manager' },
        ],
      },
    ],
  },
];

function Example10ArrayFields() {
  const form = useForm(model, {
    initialValues: { name: '', teamMembers: [] },
  });

  // Compute isValid manually from errors
  const isValid = useMemo(() => {
    return Object.values(form.errors).every(
      (fieldErrors) => fieldErrors.length === 0,
    );
  }, [form.errors]);

  return (
    <div className="example-container">
      <h2>Example 10: Array Fields (Dynamic Lists)</h2>
      <p className="description">
        This example demonstrates dynamic array fields. You can add multiple
        team members, each with their own name, email, and role. Use the
        add/remove buttons to manage the list.
      </p>
      <div className="example-form">
        <form
          onSubmit={form.handleSubmit(async (values) => {
            console.log('Submitted:', values);
            alert('Form submitted! Check console for values.');
          })}
        >
          <FormRenderer form={form} config={form.config} />
          <button type="submit" className="submit-button" disabled={!isValid}>
            Submit
          </button>
        </form>
      </div>
    </div>
  );
}

export default Example10ArrayFields;
