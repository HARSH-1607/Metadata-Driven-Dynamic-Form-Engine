import { Component, Input, OnInit, inject, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormGroup, ReactiveFormsModule } from '@angular/forms';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatSelectModule } from '@angular/material/select';
import { MatProgressSpinnerModule } from '@angular/material/progress-spinner';
import { FormField, FieldOption } from '../../interfaces/form-metadata.interface';
import { MockRestValidationService } from '../../services/mock-rest-validation.service';

@Component({
  selector: 'app-select-input',
  standalone: true,
  imports: [
    CommonModule,
    ReactiveFormsModule,
    MatFormFieldModule,
    MatSelectModule,
    MatProgressSpinnerModule,
  ],
  template: `
    <div [formGroup]="form" class="control-container animate-fade-in">
      <mat-form-field appearance="fill" class="full-width">
        <mat-label>{{ field.label }}</mat-label>
        
        <mat-select [formControlName]="field.key" [placeholder]="field.placeholder || ''">
          <mat-option *ngIf="loading()" disabled class="loading-option">
            <mat-spinner [diameter]="16" class="inline-spinner"></mat-spinner>
            <span>Loading choices...</span>
          </mat-option>
          
          <mat-option *ngFor="let opt of options()" [value]="opt.value">
            {{ opt.label }}
          </mat-option>
        </mat-select>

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
    .loading-option {
      display: flex !important;
      align-items: center !important;
      gap: 12px !important;
      font-style: italic;
      color: var(--text-muted);
    }
    .inline-spinner {
      display: inline-block;
    }
    ::ng-deep .inline-spinner .mdc-circular-progress__circle {
      stroke: var(--color-primary) !important;
    }
  `]
})
export class SelectInputComponent implements OnInit {
  @Input() field!: FormField;
  @Input() form!: FormGroup;

  protected readonly options = signal<FieldOption[]>([]);
  protected readonly loading = signal(false);

  private readonly mockRestService = inject(MockRestValidationService);

  ngOnInit(): void {
    if (this.field.options) {
      this.options.set(this.field.options);
    } else if (this.field.optionsUrl) {
      this.loading.set(true);
      this.mockRestService.fetchOptions(this.field.optionsUrl).subscribe({
        next: (opts) => {
          this.options.set(opts);
          this.loading.set(false);
        },
        error: () => {
          this.loading.set(false);
          this.options.set([{ label: 'Failed to load options', value: null }]);
        }
      });
    }
  }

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
