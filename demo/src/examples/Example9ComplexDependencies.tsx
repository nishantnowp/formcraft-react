import { useMemo } from 'react';
import { useForm, FormRenderer, FormModel } from '@dynamic_forms/react';
import '../App.css';

const model: FormModel = [
  {
    key: 'hasVehicle',
    type: 'checkbox',
    label: 'Do you own a vehicle?',
  },
  {
    key: 'vehicleType',
    type: 'select',
    label: 'Vehicle Type',
    hidden: true,
    validators: { required: true },
    options: async () => [
      { value: 'car', label: 'Car' },
      { value: 'truck', label: 'Truck' },
      { value: 'motorcycle', label: 'Motorcycle' },
    ],
    dependencies: [
      {
        field: 'hasVehicle',
        condition: (value) => value === true,
        overrides: { hidden: false },
      },
    ],
  },
  {
    key: 'licensePlate',
    type: 'text',
    label: 'License Plate',
    hidden: true,
    validators: { required: true },
    dependencies: [
      {
        field: 'hasVehicle',
        condition: (value) => value === true,
        overrides: { hidden: false },
      },
    ],
  },
  {
    key: 'insuranceProvider',
    type: 'select',
    label: 'Insurance Provider',
    hidden: true,
    validators: { required: true },
    options: async () => [
      { value: 'provider1', label: 'Provider A' },
      { value: 'provider2', label: 'Provider B' },
    ],
    dependencies: [
      {
        field: 'vehicleType',
        condition: (value) => value === 'car' || value === 'truck',
        overrides: { hidden: false },
      },
    ],
  },
];

function Example9ComplexDependencies() {
  const form = useForm(model, {
    initialValues: {
      hasVehicle: false,
      vehicleType: '',
      licensePlate: '',
      insuranceProvider: '',
    },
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

  return (
    <div className="example-container">
      <h2>Example 9: Complex Multi-Level Dependencies</h2>
      <p className="description">
        This example demonstrates multi-level dependencies. First check "Do you own a vehicle?",
        then select a vehicle type. Insurance provider only appears for cars and trucks.
      </p>
      <div className="example-form">
        <form onSubmit={form.handleSubmit(async (values) => {
          console.log('Submitted:', values);
          alert('Form submitted! Check console for values.');
        })}>
          <FormRenderer form={form} config={form.config} />
          <button type="submit" className="submit-button" disabled={!isValid}>
            Submit
          </button>
        </form>
      </div>
    </div>
  );
}

export default Example9ComplexDependencies;

