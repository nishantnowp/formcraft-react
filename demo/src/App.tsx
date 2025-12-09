import { Routes, Route, Link, useLocation } from 'react-router-dom';
import './App.css';

// Import all examples
import Example1BasicForm from './examples/Example1BasicForm';
import Example2SelectDropdown from './examples/Example2SelectDropdown';
import Example3CheckboxDate from './examples/Example3CheckboxDate';
import Example4DependentSelect from './examples/Example4DependentSelect';
import Example5ConditionalVisibility from './examples/Example5ConditionalVisibility';
import Example6ConditionalValidation from './examples/Example6ConditionalValidation';
import Example7AllFieldChanges from './examples/Example7AllFieldChanges';
import Example8SpecificFieldChanges from './examples/Example8SpecificFieldChanges';
import Example9ComplexDependencies from './examples/Example9ComplexDependencies';
import Example10ArrayFields from './examples/Example10ArrayFields';
import Example11CustomRenderers from './examples/Example11CustomRenderers';
import Example12GridLayout from './examples/Example12GridLayout';
import Example13APILoading from './examples/Example13APILoading';
import Example14RealTimeUpdates from './examples/Example14RealTimeUpdates';
import Example15AutoFill from './examples/Example15AutoFill';
import Example16MultipleAPISources from './examples/Example16MultipleAPISources';
import ExampleCompletePattern from './examples/ExampleCompletePattern';

const examples = [
  { path: '/example1', title: '1. Basic Form', component: Example1BasicForm },
  { path: '/example2', title: '2. Select Dropdown', component: Example2SelectDropdown },
  { path: '/example3', title: '3. Checkbox & Date', component: Example3CheckboxDate },
  { path: '/example4', title: '4. Dependent Select', component: Example4DependentSelect },
  { path: '/example5', title: '5. Conditional Visibility', component: Example5ConditionalVisibility },
  { path: '/example6', title: '6. Conditional Validation', component: Example6ConditionalValidation },
  { path: '/example7', title: '7. All Field Changes', component: Example7AllFieldChanges },
  { path: '/example8', title: '8. Specific Field Changes', component: Example8SpecificFieldChanges },
  { path: '/example9', title: '9. Complex Dependencies', component: Example9ComplexDependencies },
  { path: '/example10', title: '10. Array Fields', component: Example10ArrayFields },
  { path: '/example11', title: '11. Custom Renderers', component: Example11CustomRenderers },
  { path: '/example12', title: '12. Grid Layout', component: Example12GridLayout },
  { path: '/example13', title: '13. API Loading', component: Example13APILoading },
  { path: '/example14', title: '14. Real-Time Updates', component: Example14RealTimeUpdates },
  { path: '/example15', title: '15. Auto-Fill', component: Example15AutoFill },
  { path: '/example16', title: '16. Multiple API Sources', component: Example16MultipleAPISources },
  { path: '/complete', title: 'Complete Pattern', component: ExampleCompletePattern },
];

function App() {
  const location = useLocation();

  return (
    <div className="app">
      <aside className="sidebar">
        <div className="sidebar-header">
          <h1>FormCraft React</h1>
          <p>Demo Showcase</p>
        </div>
        <nav className="sidebar-nav">
          {examples.map((example) => (
            <Link
              key={example.path}
              to={example.path}
              className={`nav-link ${location.pathname === example.path ? 'active' : ''}`}
            >
              {example.title}
            </Link>
          ))}
        </nav>
      </aside>
      <main className="main-content">
        <Routes>
          <Route path="/" element={<HomePage />} />
          {examples.map((example) => (
            <Route
              key={example.path}
              path={example.path}
              element={<example.component />}
            />
          ))}
        </Routes>
      </main>
    </div>
  );
}

function HomePage() {
  return (
    <div className="home-page">
      <h1>Welcome to FormCraft React Demo</h1>
      <p>Select an example from the sidebar to see it in action.</p>
      <div className="example-grid">
        {examples.map((example) => (
          <Link key={example.path} to={example.path} className="example-card">
            <h3>{example.title}</h3>
          </Link>
        ))}
      </div>
    </div>
  );
}

export default App;

