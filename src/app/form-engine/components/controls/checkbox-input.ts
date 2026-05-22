import { Component, Input } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormGroup, ReactiveFormsModule } from '@angular/forms';
import { MatCheckboxModule } from '@angular/material/checkbox';
import { MatFormFieldModule } from '@angular/material/form-field';
import { FormField } from '../../interfaces/form-metadata.interface';

@Component({
  selector: 'app-checkbox-input',
  standalone: true,
  imports: [
    CommonModule,
    ReactiveFormsModule,
    MatCheckboxModule,
    MatFormFieldModule,
  ],
  template: `
    <div [formGroup]="form" class="control-container animate-fade-in">
      <div class="checkbox-wrapper">
        <mat-checkbox [formControlName]="field.key" color="primary">
          <span class="checkbox-label">{{ field.label }}</span>
        </mat-checkbox>
        <span class="field-hint" *ngIf="field.hint && !hasErrors()">{{ field.hint }}</span>
        <span class="error-text" *ngIf="hasErrors()">{{ getErrorMessage() }}</span>
      </div>
    </div>
  `,
  styles: [`
    .control-container {
      width: 100%;
      padding: 8px 4px;
    }
    .checkbox-wrapper {
      display: flex;
      flex-direction: column;
      gap: 4px;
    }
    .checkbox-label {
      font-size: 14px;
      color: var(--text-primary);
    }
    .field-hint {
      font-size: 12px;
      color: var(--text-dim);
      padding-left: 28px;
    }
    .error-text {
      font-size: 12px;
      color: var(--color-error);
      padding-left: 28px;
    }
  `]
})
export class CheckboxInputComponent {
  @Input() field!: FormField;
  @Input() form!: FormGroup;

  hasErrors(): boolean {
    const control = this.form.get(this.field.key);
    return !!(control && control.invalid && (control.dirty || control.touched));
  }

  getErrorMessage(): string {
    const control = this.form.get(this.field.key);
    if (!control || !control.errors) return '';

    const firstErrorKey = Object.keys(control.errors)[0];
    const customConfigError = this.field.validators?.find(v => {
      if (firstErrorKey === 'required' && v.type === 'required') return true;
      return false;
    });

    if (customConfigError) {
      return customConfigError.message;
    }

    if (firstErrorKey === 'required') return 'You must check this box.';
    return 'Invalid checkbox state.';
  }
}
