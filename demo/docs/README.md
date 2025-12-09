# Form Builder Documentation

This folder contains comprehensive documentation for the FormCraft React form builder library.

## Documentation Files

### 🏗️ [FORM_BUILDER_INTERNAL_ARCHITECTURE.md](./FORM_BUILDER_INTERNAL_ARCHITECTURE.md)

**Complete technical architecture documentation** explaining how the form builder works internally, step-by-step. This is essential reading for:

- Understanding the complete data flow from FormModel to rendered UI
- Learning how to extend the library with new features
- Building similar form builder libraries
- Debugging issues and understanding implementation details

**Contents:**

- Complete type system explanation
- Step-by-step configuration generation process
- Dependency resolution mechanism
- Validation system architecture
- React hook integration details
- UI rendering flow
- Plugin system
- Data flow diagrams
- Extension points and how to add features

### 📘 [FORM_BUILDER_COMPLETE_GUIDE.md](./FORM_BUILDER_COMPLETE_GUIDE.md)

**Complete reference guide** covering all features and APIs of the form builder library as demonstrated in the demo application.

**Contents:**

- Introduction & Installation
- Core Concepts & FormModel Schema
- All Field Types (text, number, select, date, checkbox, array)
- Validation System (built-in and custom validators)
- Dependencies & Conditional Logic
- Dynamic Options
- React Hook API (`useForm` & `useForm`)
- Built-in UI Components
- Event Hooks & Lifecycle
- Programmatic Field Updates
- Listening to Field Changes
- Array Fields
- Custom Renderers
- Layout & Grid System
- API-Driven Forms
- Complete Examples
- Best Practices
- Troubleshooting

**Use this guide when:**

- Learning how to use the form builder
- Looking up specific features or APIs
- Understanding how to implement particular patterns
- Troubleshooting issues

---

## Quick Navigation

### Getting Started

- [Installation & Setup](./FORM_BUILDER_COMPLETE_GUIDE.md#2-installation--setup)
- [Core Concepts](./FORM_BUILDER_COMPLETE_GUIDE.md#3-core-concepts)
- [Basic Example](./FORM_BUILDER_COMPLETE_GUIDE.md#18-complete-examples)

### Features

- [Field Types](./FORM_BUILDER_COMPLETE_GUIDE.md#5-field-types)
- [Validation](./FORM_BUILDER_COMPLETE_GUIDE.md#6-validation-system)
- [Dependencies](./FORM_BUILDER_COMPLETE_GUIDE.md#7-dependencies--conditional-logic)
- [Dynamic Options](./FORM_BUILDER_COMPLETE_GUIDE.md#8-dynamic-options)

### Advanced Topics

- [Event Hooks](./FORM_BUILDER_COMPLETE_GUIDE.md#11-event-hooks--lifecycle)
- [Programmatic Updates](./FORM_BUILDER_COMPLETE_GUIDE.md#12-programmatic-field-updates)
- [Custom Renderers](./FORM_BUILDER_COMPLETE_GUIDE.md#15-custom-renderers)
- [Array Fields](./FORM_BUILDER_COMPLETE_GUIDE.md#14-array-fields)

### Reference

- [API Reference](./FORM_BUILDER_COMPLETE_GUIDE.md#9-react-hook-api-useformconfig--useenhancedform)
- [React Hooks: useForm vs useForm](./FORM_BUILDER_COMPLETE_GUIDE.md#9-react-hook-api-useformconfig--useenhancedform)
- [Best Practices](./FORM_BUILDER_COMPLETE_GUIDE.md#19-best-practices)
- [Troubleshooting](./FORM_BUILDER_COMPLETE_GUIDE.md#20-troubleshooting)

---

## Three Usage Patterns

The form builder can be used in three ways:

1. **Configuration-only (no React UI needed)** - Coming soon
   - Use `createFormConfig` for server-side or non-React environments
   - Manual state management and validation

2. **React hook + custom UI** - Coming soon
   - Use `useForm` with your own UI components
   - Full control over rendering and styling

3. **Full library with built-in UI** - Covered in Complete Guide
   - Use `useForm` + `FormRenderer`
   - Quick setup with default components
   - Customizable with custom renderers

---

## Demo Examples

For working examples, see the demo application:

- Location: `../src/examples/`
- Examples: 17 complete examples demonstrating various features
- Run: `npm run dev` in the demo folder

---

## Related Documentation

- [Main README](../../README.md) - Library overview and quick start
- [API Reference](../../API_REFERENCE.md) - Technical API documentation
- [Migration Guide](../../MIGRATION_GUIDE.md) - Upgrading from previous versions
- [Improvements](../../FORM_BUILDER_IMPROVEMENTS.md) - Planned enhancements
