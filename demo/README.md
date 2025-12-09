# FormCraft React - Demo Showcase

Interactive demo application showcasing all features and examples of the FormCraft React form builder library.

## Setup

This demo uses the **published npm package** `@dynamic_forms/react` (version 0.0.3), just like the examples folder.

Install dependencies:

```bash
npm install
```

This will install `@dynamic_forms/react` from npm along with all other dependencies.

## Running the Demo

```bash
npm run dev
```

The app will open at `http://localhost:3000`

## Examples Included

### Simple Examples

1. **Basic Form** - Simple form with validation
2. **Select Dropdown** - Dropdowns with static options
3. **Checkbox & Date** - Checkbox and date field types

### Intermediate Examples

4. **Dependent Select** - Country → State dropdown dependency
5. **Conditional Visibility** - Fields that show/hide based on other fields
6. **Conditional Validation** - Validation rules that change based on dependencies
7. **All Field Changes** - Listening to all field changes with useEffect
8. **Specific Field Changes** - Listening to specific field changes

### Advanced Examples

9. **Complex Dependencies** - Multi-level field dependencies
10. **Array Fields** - Dynamic array/list fields
11. **Custom Renderers** - Custom field renderer components
12. **Grid Layout** - Form with grid-based layout

### API Integration Examples

13. **API Loading** - Loading initial values from API
14. **Real-Time Updates** - WebSocket/real-time data updates
15. **Auto-Fill** - Auto-filling fields from API responses
16. **Multiple API Sources** - Loading from multiple endpoints

### Complete Patterns

17. **Complete Pattern** - Full-featured form with error handling

## Navigation

Use the sidebar to navigate between examples. Each example is self-contained and demonstrates specific features of the form builder.

## Building for Production

```bash
npm run build
```

The built files will be in the `dist` directory.

## Preview Production Build

```bash
npm run preview
```
