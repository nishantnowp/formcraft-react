import { useEffect, useState, useMemo } from 'react';
import { useForm, FormRenderer, FormModel } from '@dynamic_forms/react';
import '../App.css';

const model: FormModel = [
  {
    key: 'price',
    type: 'number',
    label: 'Price',
    validators: { required: true, min: 0 },
  },
  {
    key: 'discount',
    type: 'number',
    label: 'Discount',
    validators: { min: 0 },
  },
  {
    key: 'total',
    type: 'number',
    label: 'Total',
    validators: { required: true },
  },
];

function Example14RealTimeUpdates() {
  const [simulatedPrice, setSimulatedPrice] = useState(100);
  const form = useForm(model, {
    initialValues: { price: '', discount: '', total: '' },
  });

  // Compute isValid manually from errors
  const isValid = useMemo(() => {
    return Object.values(form.errors).every((fieldErrors) => fieldErrors.length === 0);
  }, [form.errors]);

  // Simulate real-time price updates
  useEffect(() => {
    const interval = setInterval(() => {
      setSimulatedPrice((prev) => prev + Math.random() * 10 - 5);
    }, 3000);

    return () => clearInterval(interval);
  }, []);

  // Update form when simulated price changes
  useEffect(() => {
    form.handleChange('price', Math.max(0, Math.round(simulatedPrice * 100) / 100));
  }, [simulatedPrice, form]);

  // Recalculate total when price or discount changes
  useEffect(() => {
    const price = Number(form.values.price) || 0;
    const discount = Number(form.values.discount) || 0;
    form.handleChange('total', Math.max(0, price - discount));
  }, [form.values.price, form.values.discount, form]);

  return (
    <div className="example-container">
      <h2>Example 14: Real-Time Updates (Simulated)</h2>
      <p className="description">
        This example simulates real-time data updates (like WebSocket or polling).
        The price field updates every 3 seconds, and the total is automatically
        recalculated when price or discount changes.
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

export default Example14RealTimeUpdates;

