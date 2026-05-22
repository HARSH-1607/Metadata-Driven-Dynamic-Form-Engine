# 🌌 Enterprise Metadata-Driven Dynamic Form Engine

[![Angular](https://img.shields.io/badge/Angular-21.x-DD0031.svg?style=for-the-badge&logo=angular)](https://angular.dev/)
[![Material Design](https://img.shields.io/badge/Material--UI-Modern-0081CB.svg?style=for-the-badge&logo=material-design)](https://material.angular.io/)
[![RxJS](https://img.shields.io/badge/RxJS-Reactive-B7178C.svg?style=for-the-badge&logo=reactivex)](https://rxjs.dev/)
[![License](https://img.shields.io/badge/License-MIT-brightgreen.svg?style=for-the-badge)](LICENSE)

A premium, low-code **UI compilation engine** built with **Angular** that parses runtime JSON configuration objects into structurally valid, type-safe **Angular Reactive Forms**. It isolates rendering concerns cleanly from business logic using custom structural directives, dynamic view containers, and an ultra-modern glassmorphism design system.

Developed by **Harsh** ([@HARSH-1607](https://github.com/HARSH-1607)).

---

## ✨ Features

- **⚡ Runtime JSON Schema Compiler**: Recursively translates structured JSON configuration metadata into fully typed Angular `FormGroup` and `FormControl` hierarchies at runtime.
- **🎨 Glassmorphism & High-End Visuals**: Features premium dark-mode panels, frosted glass container effects (`backdrop-filter: blur(12px)`), harmonious HSL color systems, and ultra-smooth Micro-Animations.
- **🧩 Custom Structural Directive (`*dynamicControl`)**: Decouples the markup layout from control-rendering logic. The view container instantiates standalone input components dynamically based on metadata mappings.
- **🌐 Asynchronous REST Validation**: Simulated latency-delayed remote HTTP endpoints using RxJS pipes to perform real-time checking (e.g., username availability, email status, coupon codes) with elegant spinners and validation state logs.
- **🔄 Conditional Visibility Logic**: Live visibility engine that dynamically evaluates logic rules (e.g., `equals`, `contains`, `greaterThan`) on parent fields, sliding elements in/out with CSS transitions.
- **🛠️ Split-Screen Interactive Playground**:
  - **Left Panel**: Premium JSON Schema Editor with beautiful quick-presets (User Registration, Product Customizer, Shipping & Checkout).
  - **Right Panel**: Real-time reactive form preview with a comprehensive **Diagnostics Debugger** exposing active form states, values, pending async operations, and active visibility evaluations.
- **📐 Flexible Multi-Layout Systems**: Seamlessly switch between standard CSS Grid, vertical-stack, sliding Tabbed sections, and linear Step-by-Step Wizards from the JSON metadata itself.

---

## 📐 System Architecture

The following diagram illustrates how the compilation engine transforms runtime JSON into interactive Angular forms while maintaining high-performance view container isolation:

```mermaid
graph TD
    JSON[JSON Schema Config] --> |Parsed by| Parser[FormMetadataParserService]
    Parser --> |Recursive Creation| RFG[Angular Reactive FormGroup]
    
    JSON --> |Layout Metatada| Container[Dynamic Form Mount Component]
    Container --> |Iterates & Spans| Dir[Custom Structural Directive: *dynamicControl]
    
    Dir --> |ViewContainerRef| Resolver[Dynamic Control Resolver]
    RFG -.-> |Injected Form State| Resolver
    
    Resolver --> |Resolves Component| Controls[Standalone Angular Material Controls]
    Controls --> |Text / Select / Radio / Checkbox / Datepicker / Sliders| Rendered[Rendered View]
    
    Controls --> |Async Validators| MockREST[Mock REST Validator Service]
    MockREST -.-> |Latency Delayed Validation| Controls
```

---

## 🛠️ Technology Stack

- **Framework**: Angular (v21.x Standalone Architecture)
- **UI Components**: Angular Material Design (`@angular/material`, `@angular/cdk`)
- **State & Stream Management**: RxJS (Reactive Extensions for JavaScript)
- **Styling**: Modern Vanilla CSS Custom Properties (CSS variables) + Glassmorphism UI tokens
- **Animations**: Web Animations API (`@angular/animations`)

---

## 📁 Codebase Directory Structure

```text
src/app/
├── app.component.ts                        # Master bootstrap component
├── app.config.ts                           # Global providers (animations, routing, noop-zone)
└── form-engine/                            # Dedicated Form Engine Sub-system
    ├── components/
    │   ├── controls/                       # Dynamic standalone form controls
    │   │   ├── checkbox-input.ts           # Material Checkbox control
    │   │   ├── datepicker-input.ts         # Material Datepicker control
    │   │   ├── radio-input.ts              # Material Radio button group
    │   │   ├── select-input.ts             # Dynamic Select dropdown (supports async REST)
    │   │   ├── slide-toggle-input.ts       # Material Slide-toggle switch
    │   │   ├── slider-input.ts             # Material Slider control
    │   │   └── text-input.ts               # Material input (Text, Email, Password, Number)
    │   ├── dynamic-form/
    │   │   └── dynamic-form.component.ts   # Form compiler mount (Grid/Tabs/Wizard logic)
    │   └── playground/
    │       └── playground.ts               # Visual IDE split-screen debugger & presets
    ├── directives/
    │   └── dynamic-control.directive.ts    # *dynamicControl structural directive using ViewContainerRef
    ├── interfaces/
    │   └── form-metadata.interface.ts      # Strictly typed schema definitions
    ├── presets/
    │   └── form-presets.ts                 # Premium ready-to-test schema models (by Harsh)
    └── services/
        ├── form-metadata-parser.service.ts # Core parser mapping JSON to reactive FormControl nodes
        └── mock-rest-validation.service.ts # RxJS latency mock service simulating remote endpoints
```

---

## 🚀 Getting Started

Follow these steps to run the enterprise playground locally:

### 1. Prerequisites
Ensure you have [Node.js](https://nodejs.org/) installed (v18.x or later is recommended).

### 2. Installation
Clone the repository and install the project dependencies:
```bash
git clone https://github.com/HARSH-1607/Metadata-Driven-Dynamic-Form-Engine.git
cd Metadata-Driven-Dynamic-Form-Engine
npm install
```

### 3. Run the Development Server
Execute the Angular dev task:
```bash
npm run start
```
Once initialized, navigate to `http://localhost:4200/` in your browser.

### 4. Build for Production
To compile the production build, run:
```bash
npm run build
```
Optimized assets will be written to the `dist/` directory.

---

## 📝 Configuration & Schema Spec

The Metadata-Driven Dynamic Form Engine parses declarative JSON objects conforming to the following structure:

### 1. Global Form Configurations
| Attribute | Type | Description |
| :--- | :--- | :--- |
| `title` | `string` | Header title of the form. |
| `description` | `string` | Contextual subtitle description. |
| `layout` | `'grid' \| 'vertical' \| 'tabs' \| 'wizard'` | Layout orchestration strategy. |
| `sections` | `FormSection[]` | List of content sections containing fields. |

### 2. Field Controls Spec
Typical schema block representing fields:

```json
{
  "key": "username",
  "label": "Username",
  "type": "text",
  "placeholder": "Enter username...",
  "hint": "Try 'harsh' or 'admin' to see mock-REST validator conflict responses.",
  "gridWidth": 6,
  "validators": [
    {
      "type": "required",
      "message": "Username is mandatory."
    },
    {
      "type": "minLength",
      "value": 4,
      "message": "Must be at least 4 characters long."
    },
    {
      "type": "asyncRest",
      "value": "username",
      "message": "This username is already taken on our remote database."
    }
  ]
}
```

### 3. Conditional Visibility Syntax
Declare a field dependency using operators (`equals`, `notEquals`, `contains`, `greaterThan`, `lessThan`, `truthy`, `falsy`):

```json
{
  "key": "companyName",
  "label": "Company Name",
  "type": "text",
  "conditionalVisibility": {
    "dependsOn": "employmentType",
    "operator": "equals",
    "value": "employed"
  }
}
```

---

## 🤝 Contributing

Contributions, issues, and feature requests are welcome! Feel free to open issues or submit pull requests.

1. Fork the Project
2. Create your Feature Branch (`git checkout -b feature/AmazingFeature`)
3. Commit your Changes (`git commit -m 'feat: add some amazing feature'`)
4. Push to the Branch (`git push origin feature/AmazingFeature`)
5. Open a Pull Request

---

## 📜 License

Distributed under the MIT License. See [LICENSE](LICENSE) for more details.

---

<p align="center">Made with ❤️ by <b>Harsh</b></p>
