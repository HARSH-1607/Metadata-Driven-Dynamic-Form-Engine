import { FormConfig } from '../interfaces/form-metadata.interface';

export const USER_REGISTRATION_PRESET: FormConfig = {
  title: 'Secure User Registration',
  description: 'Enterprise access portal featuring live REST-based validation checks for usernames and emails.',
  layout: 'vertical',
  sections: [
    {
      id: 'account_info',
      title: 'Account Credentials',
      description: 'Choose a unique identifier and secure credential set.',
      fields: [
        {
          key: 'username',
          label: 'Username',
          type: 'text',
          placeholder: 'Enter a username (e.g. harsh, admin, user)',
          hint: 'Live checking username availability against mock REST server. Try "admin" or "harsh-taken" to see conflicts.',
          validators: [
            { type: 'required', message: 'Username is mandatory.' },
            { type: 'minLength', value: 4, message: 'Username must be at least 4 characters long.' },
            { type: 'asyncRest', value: 'username', message: 'This username is already taken on our remote database.' }
          ]
        },
        {
          key: 'email',
          label: 'Email Address',
          type: 'email',
          placeholder: 'Enter email address',
          hint: 'Validates formatting and verifies email status. Try "admin@example.com" to trigger registered email block.',
          validators: [
            { type: 'required', message: 'Email address is required.' },
            { type: 'email', message: 'Please write a structurally valid email (e.g. user@domain.com).' },
            { type: 'asyncRest', value: 'email', message: 'This email address is already registered in our system.' }
          ]
        },
        {
          key: 'password',
          label: 'Master Password',
          type: 'password',
          placeholder: 'Enter strong password',
          hint: 'Min 6 characters. Fully toggleable secret visibility.',
          validators: [
            { type: 'required', message: 'Password is required to secure your account.' },
            { type: 'minLength', value: 6, message: 'Password must contain at least 6 characters.' }
          ]
        }
      ]
    },
    {
      id: 'profile_info',
      title: 'Professional Profile',
      description: 'Help us personalize your dashboard experience.',
      fields: [
        {
          key: 'role',
          label: 'Primary Role',
          type: 'select',
          placeholder: 'Select your team role',
          optionsUrl: '/api/roles',
          hint: 'Select options are dynamically fetched in the background from a simulated REST API.',
          validators: [
            { type: 'required', message: 'Please select a profile role.' }
          ]
        },
        {
          key: 'acceptTerms',
          label: 'I accept the Enterprise Terms of Service and Privacy Policy',
          type: 'checkbox',
          value: false,
          hint: 'Mandatory verification to instantiate active account.',
          validators: [
            { type: 'required', message: 'You must read and agree to our terms before registering.' }
          ]
        }
      ]
    }
  ]
};

export const CHECKOUT_PRESET: FormConfig = {
  title: 'E-commerce Checkout & Billing',
  description: 'Flexible split billing layout leveraging dynamic conditional fields and discount codes.',
  layout: 'grid',
  sections: [
    {
      id: 'billing_details',
      title: 'Customer Details',
      description: 'Enter your basic details for receipts.',
      fields: [
        {
          key: 'fullName',
          label: 'Full Name',
          type: 'text',
          placeholder: 'John Doe',
          gridWidth: 6,
          validators: [{ type: 'required', message: 'Billing name is required.' }]
        },
        {
          key: 'phone',
          label: 'Contact Number',
          type: 'text',
          placeholder: '+1 (555) 000-0000',
          gridWidth: 6,
          hint: 'Format: numbers only.',
          validators: [
            { type: 'required', message: 'Phone number is required.' },
            { type: 'pattern', value: '^[0-9\\s\\-\\+\\(\\)]+$', message: 'Please enter a valid phone number.' }
          ]
        }
      ]
    },
    {
      id: 'shipping_rules',
      title: 'Shipping Preferences',
      description: 'Configure physical shipment routing parameters.',
      fields: [
        {
          key: 'shipToDifferent',
          label: 'Ship to a different address',
          type: 'slide-toggle',
          value: false,
          gridWidth: 12,
          hint: 'Toggling this slides out the secondary conditional shipping form panel.'
        },
        {
          key: 'shippingCountry',
          label: 'Shipping Country',
          type: 'select',
          placeholder: 'Select country',
          gridWidth: 6,
          optionsUrl: '/api/countries',
          conditionalVisibility: {
            dependsOn: 'shipToDifferent',
            operator: 'equals',
            value: true
          },
          validators: [{ type: 'required', message: 'Shipping country is required.' }]
        },
        {
          key: 'shippingAddress',
          label: 'Full Delivery Address',
          type: 'textarea',
          placeholder: 'Street address, Suite, Apt, Zip Code',
          gridWidth: 12,
          conditionalVisibility: {
            dependsOn: 'shipToDifferent',
            operator: 'equals',
            value: true
          },
          validators: [{ type: 'required', message: 'Please specify the exact delivery details.' }]
        }
      ]
    },
    {
      id: 'promotions',
      title: 'Promotional Offers',
      description: 'Validate store coupons.',
      fields: [
        {
          key: 'hasPromo',
          label: 'I have a promo / discount coupon code',
          type: 'checkbox',
          value: false,
          gridWidth: 12
        },
        {
          key: 'promoCode',
          label: 'Promo Code',
          type: 'text',
          placeholder: 'Try SUPERFORM or FREE50',
          gridWidth: 6,
          conditionalVisibility: {
            dependsOn: 'hasPromo',
            operator: 'equals',
            value: true
          },
          hint: 'Validating coupon live against REST API database. Try "SUPERFORM", "FREE50", or "EXPIRED".',
          validators: [
            { type: 'required', message: 'Promo code cannot be blank if enabled.' },
            { type: 'asyncRest', value: 'promo', message: 'This promo code is either expired, invalid, or already used.' }
          ]
        }
      ]
    }
  ]
};

export const SURVEY_WIZARD_PRESET: FormConfig = {
  title: 'Product Satisfaction Survey',
  description: 'Gorgeous step-by-step questionnaire employing high-end sliders, native datepickers, and radio matrices.',
  layout: 'wizard',
  sections: [
    {
      id: 'demographics',
      title: 'Demographics',
      description: 'Help us learn more about our user base.',
      fields: [
        {
          key: 'gender',
          label: 'Gender Identity',
          type: 'radio',
          options: [
            { label: 'Female', value: 'female' },
            { label: 'Male', value: 'male' },
            { label: 'Non-Binary', value: 'non_binary' },
            { label: 'Prefer not to say', value: 'secret' }
          ],
          gridWidth: 12,
          validators: [{ type: 'required', message: 'Please pick an option.' }]
        },
        {
          key: 'registrationDate',
          label: 'First Purchase Date',
          type: 'datepicker',
          placeholder: 'Select purchase date',
          gridWidth: 12,
          hint: 'Uses the native Angular Material date selection panel.',
          validators: [{ type: 'required', message: 'Purchase date is required.' }]
        }
      ]
    },
    {
      id: 'satisfaction',
      title: 'Experience Scale',
      description: 'Please rate our product and support levels.',
      fields: [
        {
          key: 'recommendScore',
          label: 'How likely are you to recommend us to colleagues?',
          type: 'slider',
          value: 75,
          gridWidth: 12,
          hint: 'Drag the discrete handle slider to select a rating from 0 to 100.',
          validators: [
            { type: 'min', value: 0, message: 'Minimum score is 0.' },
            { type: 'max', value: 100, message: 'Maximum score is 100.' }
          ]
        },
        {
          key: 'subscribedNewsletter',
          label: 'Subscribe to our product release newsletters',
          type: 'slide-toggle',
          value: true,
          gridWidth: 12
        },
        {
          key: 'comments',
          label: 'Detailed Feedback / Suggestions',
          type: 'textarea',
          placeholder: 'Tell us what we can improve...',
          gridWidth: 12,
          validators: [
            { type: 'required', message: 'Feedback is required if recommending.' }
          ]
        }
      ]
    }
  ]
};
