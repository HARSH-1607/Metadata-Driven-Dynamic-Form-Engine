import { Component, Input } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormGroup, ReactiveFormsModule } from '@angular/forms';
import { MatSlideToggleModule } from '@angular/material/slide-toggle';
import { FormField } from '../../interfaces/form-metadata.interface';

@Component({
  selector: 'app-slide-toggle-input',
  standalone: true,
  imports: [
    CommonModule,
    ReactiveFormsModule,
    MatSlideToggleModule,
  ],
  template: `
    <div [formGroup]="form" class="control-container animate-fade-in">
      <div class="toggle-wrapper">
        <mat-slide-toggle [formControlName]="field.key" color="primary">
          <span class="toggle-label">{{ field.label }}</span>
        </mat-slide-toggle>
        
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
    .toggle-wrapper {
      display: flex;
      flex-direction: column;
      gap: 4px;
    }
    .toggle-label {
      font-size: 14px;
      color: var(--text-primary);
    }
    .field-hint {
      font-size: 12px;
      color: var(--text-dim);
      padding-left: 8px;
    }
    .error-text {
      font-size: 12px;
      color: var(--color-error);
      padding-left: 8px;
    }
  `]
})
export class SlideToggleInputComponent {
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

    if (firstErrorKey === 'required') return 'You must enable this toggle.';
    return 'Invalid toggle state.';
  }
}
