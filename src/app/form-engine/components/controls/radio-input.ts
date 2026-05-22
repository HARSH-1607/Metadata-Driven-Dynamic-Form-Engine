import { Component, Input } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormGroup, ReactiveFormsModule } from '@angular/forms';
import { MatRadioModule } from '@angular/material/radio';
import { FormField } from '../../interfaces/form-metadata.interface';

@Component({
  selector: 'app-radio-input',
  standalone: true,
  imports: [
    CommonModule,
    ReactiveFormsModule,
    MatRadioModule,
  ],
  template: `
    <div [formGroup]="form" class="control-container animate-fade-in">
      <div class="radio-wrapper">
        <label class="radio-group-label">{{ field.label }}</label>
        
        <mat-radio-group [formControlName]="field.key" color="primary" class="radio-group">
          <mat-radio-button *ngFor="let opt of field.options || []" [value]="opt.value" class="radio-button">
            <span class="option-label">{{ opt.label }}</span>
          </mat-radio-button>
        </mat-radio-group>
        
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
    .radio-wrapper {
      display: flex;
      flex-direction: column;
      gap: 6px;
    }
    .radio-group-label {
      font-size: 13px;
      font-weight: 500;
      color: var(--text-muted);
    }
    .radio-group {
      display: flex;
      flex-wrap: wrap;
      gap: 16px;
      margin-top: 4px;
    }
    .radio-button {
      margin-right: 8px;
    }
    .option-label {
      font-size: 14px;
      color: var(--text-primary);
    }
    .field-hint {
      font-size: 12px;
      color: var(--text-dim);
    }
    .error-text {
      font-size: 12px;
      color: var(--color-error);
    }
  `]
})
export class RadioInputComponent {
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

    if (firstErrorKey === 'required') return 'Selecting an option is required.';
    return 'Invalid selection.';
  }
}
