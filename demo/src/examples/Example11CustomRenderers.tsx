import { useMemo } from 'react';
import {
  useForm,
  FormRenderer,
  FormModel,
  FieldRendererProps,
} from '@dynamic_forms/react';
import '../App.css';

// Custom password input with strength indicator
function CustomPasswordInput({
  field,
  value,
  onChange,
  onBlur,
  error,
  touched,
}: FieldRendererProps) {
  const password = String(value || '');
  const strength =
    password.length < 6 ? 'weak' : password.length < 10 ? 'medium' : 'strong';

  return (
    <div style={{ marginBottom: '20px' }}>
      <label style={{ display: 'block', marginBottom: '5px' }}>
        {field.label}
      </label>
      <input
        type="password"
        value={password}
        onChange={(e) => onChange(e.target.value)}
        onBlur={onBlur}
        style={{
          width: '100%',
          padding: '8px',
          border: error && touched ? '2px solid red' : '1px solid #ccc',
          borderRadius: '4px',
        }}
      />
      {password && (
        <div
          style={{
            marginTop: '5px',
            fontSize: '12px',
            color:
              strength === 'weak'
                ? 'red'
                : strength === 'medium'
                  ? 'orange'
                  : 'green',
          }}
        >
          Strength: {strength}
        </div>
      )}
      {error && touched && (
        <div style={{ color: 'red', fontSize: '12px', marginTop: '5px' }}>
          {error[0]}
        </div>
      )}
    </div>
  );
}

// Custom color picker
function CustomColorPicker({ field, value, onChange }: FieldRendererProps) {
  return (
    <div style={{ marginBottom: '20px' }}>
      <label style={{ display: 'block', marginBottom: '5px' }}>
        {field.label}
      </label>
      <div style={{ display: 'flex', gap: '10px', alignItems: 'center' }}>
        <input
          type="color"
          value={(value as string) || '#000000'}
          onChange={(e) => onChange(e.target.value)}
          style={{ width: '60px', height: '40px' }}
        />
        <span>{(value as string) || '#000000'}</span>
      </div>
    </div>
  );
}

const model: FormModel = [
  {
    key: 'username',
    type: 'text',
    label: 'Username',
    validators: { required: true },
  },
  {
    key: 'password',
    type: 'text',
    label: 'Password',
    validators: { required: true, min: 6 },
  },
  {
    key: 'themeColor',
    type: 'text',
    label: 'Theme Color',
    renderer: 'colorPicker',
  },
];

function Example11CustomRenderers() {
  const form = useForm(model, {
    initialValues: { username: '', password: '', themeColor: '#000000' },
  });

  // Compute isValid manually from errors
  const isValid = useMemo(() => {
    return Object.values(form.errors).every(
      (fieldErrors) => fieldErrors.length === 0,
    );
  }, [form.errors]);

  return (
    <div className="example-container">
      <h2>Example 11: Custom Field Renderers</h2>
      <p className="description">
        This example demonstrates custom field renderers. The password field
        shows a strength indicator, and the theme color uses a custom color
        picker renderer.
      </p>
      <div className="example-form">
        <form
          onSubmit={form.handleSubmit(async (values) => {
            console.log('Submitted:', values);
            alert('Form submitted! Check console for values.');
          })}
        >
          <FormRenderer
            form={form}
            config={form.config}
            renderers={{
              text: CustomPasswordInput,
            }}
            customRenderers={{
              colorPicker: CustomColorPicker,
            }}
          />
          <button type="submit" className="submit-button" disabled={!isValid}>
            Submit
          </button>
        </form>
      </div>
    </div>
  );
}

export default Example11CustomRenderers;
