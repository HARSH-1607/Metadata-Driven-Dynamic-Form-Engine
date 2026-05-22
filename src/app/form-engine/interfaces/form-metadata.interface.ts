export interface FieldOption {
  label: string;
  value: any;
}

export type ValidatorType = 
  | 'required' 
  | 'email' 
  | 'min' 
  | 'max' 
  | 'minLength' 
  | 'maxLength' 
  | 'pattern' 
  | 'asyncRest';

export interface ValidatorConfig {
  type: ValidatorType;
  value?: any; // Value for comparison/parameter (e.g. number for minLength, string for pattern/endpoint)
  message: string; // User-facing error message
}

export type ConditionalOperator = 
  | 'equals' 
  | 'notEquals' 
  | 'contains' 
  | 'greaterThan' 
  | 'lessThan' 
  | 'truthy' 
  | 'falsy';

export interface ConditionalVisibilityRule {
  dependsOn: string; // The control key we observe
  operator: ConditionalOperator;
  value?: any; // The target value to compare against
}

export type FieldType =
  | 'text'
  | 'number'
  | 'email'
  | 'password'
  | 'textarea'
  | 'select'
  | 'checkbox'
  | 'radio'
  | 'datepicker'
  | 'slider'
  | 'slide-toggle';

export interface FormField {
  key: string;
  label: string;
  type: FieldType;
  value?: any; // Initial value
  placeholder?: string;
  hint?: string;
  gridWidth?: number; // 1 to 12 representing col span in grid layout
  options?: FieldOption[]; // For select, radio, etc.
  optionsUrl?: string; // REST endpoint to fetch options asynchronously
  validators?: ValidatorConfig[];
  conditionalVisibility?: ConditionalVisibilityRule;
}

export interface FormSection {
  id: string;
  title: string;
  description?: string;
  fields: FormField[];
}

export type FormLayoutMode = 'grid' | 'vertical' | 'tabs' | 'wizard';

export interface FormConfig {
  title: string;
  description?: string;
  layout: FormLayoutMode;
  sections: FormSection[];
}
