import { Component, Input, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormGroup, ReactiveFormsModule } from '@angular/forms';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatInputModule } from '@angular/material/input';
import { MatIconModule } from '@angular/material/icon';
import { MatProgressSpinnerModule } from '@angular/material/progress-spinner';
import { FormField } from '../../interfaces/form-metadata.interface';

@Component({
  selector: 'app-text-input',
  standalone: true,
  imports: [
    CommonModule,
    ReactiveFormsModule,
    MatFormFieldModule,
    MatInputModule,
    MatIconModule,
    MatProgressSpinnerModule,
  ],
  template: `
    <div [formGroup]="form" class="control-container animate-fade-in">
      <mat-form-field appearance="fill" class="full-width">
        <mat-label>{{ field.label }}</mat-label>
        
        <input
          *ngIf="field.type !== 'textarea'"
          matInput
          [formControlName]="field.key"
          [type]="getInputType()"
          [placeholder]="field.placeholder || ''"
        />

        <textarea
          *ngIf="field.type === 'textarea'"
          matInput
          [formControlName]="field.key"
          [placeholder]="field.placeholder || ''"
          rows="3"
        ></textarea>

        <!-- Suffix icons for password hide/reveal or loading indicators -->
        <div matSuffix class="suffix-container">
          <mat-spinner
            *ngIf="form.get(field.key)?.pending"
            [diameter]="18"
            class="field-spinner"
          ></mat-spinner>
          
          <button
            type="button"
            mat-icon-button
            *ngIf="field.type === 'password' && !form.get(field.key)?.pending"
            (click)="togglePasswordVisibility()"
            class="toggle-pass-btn"
          >
            <mat-icon>{{ hidePassword() ? 'visibility_off' : 'visibility' }}</mat-icon>
          </button>
        </div>

        <mat-hint *ngIf="field.hint && !hasErrors()">{{ field.hint }}</mat-hint>
        
        <mat-error *ngIf="hasErrors()">
          {{ getErrorMessage() }}
        </mat-error>
      </mat-form-field>
    </div>
  `,
  styles: [`
    .control-container {
      width: 100%;
    }
    .full-width {
      width: 100%;
    }
    .suffix-container {
      display: flex;
      align-items: center;
      justify-content: center;
      gap: 8px;
      margin-right: 8px;
    }
    ::ng-deep .field-spinner .mdc-circular-progress__circle {
      stroke: var(--color-primary) !important;
    }
    .toggle-pass-btn {
      background: transparent;
      border: none;
      color: var(--text-muted);
      cursor: pointer;
      display: flex;
      align-items: center;
      justify-content: center;
    }
    .toggle-pass-btn:hover {
      color: var(--text-primary);
    }
  `]
})
export class TextInputComponent {
  @Input() field!: FormField;
  @Input() form!: FormGroup;

  protected readonly hidePassword = signal(true);

  getInputType(): string {
    if (this.field.type === 'password') {
      return this.hidePassword() ? 'password' : 'text';
    }
    return this.field.type;
  }

  togglePasswordVisibility(): void {
    this.hidePassword.update((val) => !val);
  }

  hasErrors(): boolean {
    const control = this.form.get(this.field.key);
    return !!(control && control.invalid && (control.dirty || control.touched));
  }

  getErrorMessage(): string {
    const control = this.form.get(this.field.key);
    if (!control || !control.errors) return '';

    // Prioritize async REST error or other custom validation messages defined in config
    const firstErrorKey = Object.keys(control.errors)[0];
    const customConfigError = this.field.validators?.find(v => {
      if (firstErrorKey === 'required' && v.type === 'required') return true;
      if (firstErrorKey === 'email' && v.type === 'email') return true;
      if (firstErrorKey === 'min' && v.type === 'min') return true;
      if (firstErrorKey === 'max' && v.type === 'max') return true;
      if (firstErrorKey === 'minlength' && v.type === 'minLength') return true;
      if (firstErrorKey === 'maxlength' && v.type === 'maxLength') return true;
      if (firstErrorKey === 'pattern' && v.type === 'pattern') return true;
      if (firstErrorKey === 'asyncRest' && v.type === 'asyncRest') return true;
      return false;
    });

    if (customConfigError) {
      return customConfigError.message;
    }

    // Fallbacks
    if (firstErrorKey === 'required') return 'This field is required.';
    if (firstErrorKey === 'email') return 'Please enter a valid email address.';
    if (firstErrorKey === 'asyncRest') return control.errors['asyncRest'];
    
    return 'Invalid field input.';
  }
}
