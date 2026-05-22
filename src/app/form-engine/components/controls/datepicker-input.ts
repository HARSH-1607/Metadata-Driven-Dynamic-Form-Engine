import { Component, Input } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormGroup, ReactiveFormsModule } from '@angular/forms';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatInputModule } from '@angular/material/input';
import { MatDatepickerModule } from '@angular/material/datepicker';
import { provideNativeDateAdapter } from '@angular/material/core';
import { FormField } from '../../interfaces/form-metadata.interface';

@Component({
  selector: 'app-datepicker-input',
  standalone: true,
  providers: [provideNativeDateAdapter()],
  imports: [
    CommonModule,
    ReactiveFormsModule,
    MatFormFieldModule,
    MatInputModule,
    MatDatepickerModule,
  ],
  template: `
    <div [formGroup]="form" class="control-container animate-fade-in">
      <mat-form-field appearance="fill" class="full-width">
        <mat-label>{{ field.label }}</mat-label>
        
        <input
          matInput
          [matDatepicker]="picker"
          [formControlName]="field.key"
          [placeholder]="field.placeholder || 'Choose a date'"
        />
        <mat-datepicker-toggle matIconSuffix [for]="picker"></mat-datepicker-toggle>
        <mat-datepicker #picker></mat-datepicker>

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
  `]
})
export class DatepickerInputComponent {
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

    if (firstErrorKey === 'required') return 'Selecting a date is required.';
    return 'Invalid date entered.';
  }
}
