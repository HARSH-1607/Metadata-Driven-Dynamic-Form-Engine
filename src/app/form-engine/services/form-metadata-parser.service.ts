import { Injectable, inject } from '@angular/core';
import { 
  FormGroup, 
  FormControl, 
  Validators, 
  AbstractControl, 
  ValidationErrors, 
  AsyncValidatorFn,
  ValidatorFn
} from '@angular/forms';
import { Observable, of } from 'rxjs';
import { map, catchError } from 'rxjs/operators';
import { FormConfig, FormField, ValidatorConfig } from '../interfaces/form-metadata.interface';
import { MockRestValidationService } from './mock-rest-validation.service';

@Injectable({
  providedIn: 'root',
})
export class FormMetadataParserService {
  private readonly mockRestService = inject(MockRestValidationService);

  // Compiles FormConfig metadata into a unified Angular Reactive FormGroup
  buildFormGroup(config: FormConfig): FormGroup {
    const group: { [key: string]: AbstractControl } = {};

    for (const section of config.sections) {
      for (const field of section.fields) {
        // Initialize default value based on control type
        let initialVal = field.value !== undefined ? field.value : '';
        if (field.type === 'checkbox' || field.type === 'slide-toggle') {
          initialVal = field.value !== undefined ? !!field.value : false;
        }

        const syncValidators = this.resolveSyncValidators(field.validators || []);
        const asyncValidators = this.resolveAsyncValidators(field.validators || []);

        group[field.key] = new FormControl(
          initialVal, 
          {
            validators: syncValidators,
            asyncValidators: asyncValidators,
            updateOn: 'change' // Live changes
          }
        );
      }
    }

    return new FormGroup(group);
  }

  // Maps synchronous validation configuration into Angular ValidatorFns
  private resolveSyncValidators(configs: ValidatorConfig[]): ValidatorFn[] {
    const validators: ValidatorFn[] = [];

    for (const v of configs) {
      switch (v.type) {
        case 'required':
          // For checkbox, standard required means it must be true
          validators.push((control: AbstractControl): ValidationErrors | null => {
            const val = control.value;
            if (val === true || (val !== null && val !== undefined && val !== '' && val !== false)) {
              return null;
            }
            return { required: v.message };
          });
          break;
        case 'email':
          validators.push((control: AbstractControl): ValidationErrors | null => {
            if (!control.value) return null;
            const emailErr = Validators.email(control);
            return emailErr ? { email: v.message } : null;
          });
          break;
        case 'min':
          validators.push((control: AbstractControl): ValidationErrors | null => {
            if (control.value === null || control.value === undefined || control.value === '') return null;
            const isMinErr = control.value < Number(v.value);
            return isMinErr ? { min: v.message } : null;
          });
          break;
        case 'max':
          validators.push((control: AbstractControl): ValidationErrors | null => {
            if (control.value === null || control.value === undefined || control.value === '') return null;
            const isMaxErr = control.value > Number(v.value);
            return isMaxErr ? { max: v.message } : null;
          });
          break;
        case 'minLength':
          validators.push((control: AbstractControl): ValidationErrors | null => {
            if (!control.value) return null;
            const isLengthErr = control.value.toString().length < Number(v.value);
            return isLengthErr ? { minlength: v.message } : null;
          });
          break;
        case 'maxLength':
          validators.push((control: AbstractControl): ValidationErrors | null => {
            if (!control.value) return null;
            const isLengthErr = control.value.toString().length > Number(v.value);
            return isLengthErr ? { maxlength: v.message } : null;
          });
          break;
        case 'pattern':
          validators.push((control: AbstractControl): ValidationErrors | null => {
            if (!control.value) return null;
            const regex = new RegExp(v.value);
            const isValid = regex.test(control.value);
            return isValid ? null : { pattern: v.message };
          });
          break;
      }
    }

    return validators;
  }

  // Maps asynchronous validator configuration into Angular AsyncValidatorFns
  private resolveAsyncValidators(configs: ValidatorConfig[]): AsyncValidatorFn[] {
    const validators: AsyncValidatorFn[] = [];

    const asyncConfigs = configs.filter(c => c.type === 'asyncRest');

    for (const v of asyncConfigs) {
      validators.push(
        (control: AbstractControl): Observable<ValidationErrors | null> => {
          const value = control.value;
          if (value === null || value === undefined || value.toString().trim() === '') {
            return of(null);
          }

          let check$: Observable<boolean>;
          const action = v.value?.toString().toLowerCase();

          if (action === 'username') {
            check$ = this.mockRestService.validateUsername(value);
          } else if (action === 'email') {
            check$ = this.mockRestService.validateEmail(value);
          } else if (action === 'promo') {
            check$ = this.mockRestService.validatePromoCode(value);
          } else {
            return of(null); // default valid
          }

          return check$.pipe(
            map((isValid) => {
              return isValid ? null : { asyncRest: v.message };
            }),
            catchError(() => of({ asyncRest: 'Server validation failed temporarily.' }))
          );
        }
      );
    }

    return validators;
  }

  // Helper to evaluate conditional visibility based on the state of dependencies
  evaluateVisibility(
    field: FormField, 
    form: FormGroup
  ): boolean {
    const rule = field.conditionalVisibility;
    if (!rule) return true; // Visible by default if no rule

    const targetControl = form.get(rule.dependsOn);
    if (!targetControl) return true; // If dependency doesn't exist, show it

    const depValue = targetControl.value;

    switch (rule.operator) {
      case 'equals':
        return depValue?.toString().toLowerCase() === rule.value?.toString().toLowerCase();
      case 'notEquals':
        return depValue?.toString().toLowerCase() !== rule.value?.toString().toLowerCase();
      case 'contains':
        return depValue?.toString().toLowerCase().includes(rule.value?.toString().toLowerCase());
      case 'greaterThan':
        return Number(depValue) > Number(rule.value);
      case 'lessThan':
        return Number(depValue) < Number(rule.value);
      case 'truthy':
        return !!depValue;
      case 'falsy':
        return !depValue;
      default:
        return true;
    }
  }
}
