import { Component, Input } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormGroup, ReactiveFormsModule } from '@angular/forms';
import { MatSliderModule } from '@angular/material/slider';
import { FormField } from '../../interfaces/form-metadata.interface';

@Component({
  selector: 'app-slider-input',
  standalone: true,
  imports: [
    CommonModule,
    ReactiveFormsModule,
    MatSliderModule,
  ],
  template: `
    <div [formGroup]="form" class="control-container animate-fade-in">
      <div class="slider-wrapper">
        <div class="slider-header">
          <label class="slider-label">{{ field.label }}</label>
          <span class="slider-value-badge">{{ form.get(field.key)?.value }}</span>
        </div>
        
        <mat-slider [min]="getMin()" [max]="getMax()" step="1" discrete color="primary">
          <input matSliderThumb [formControlName]="field.key" />
        </mat-slider>
        
        <span class="field-hint" *ngIf="field.hint">{{ field.hint }}</span>
      </div>
    </div>
  `,
  styles: [`
    .control-container {
      width: 100%;
      padding: 8px 4px;
    }
    .slider-wrapper {
      display: flex;
      flex-direction: column;
      gap: 4px;
    }
    .slider-header {
      display: flex;
      justify-content: space-between;
      align-items: center;
    }
    .slider-label {
      font-size: 13px;
      font-weight: 500;
      color: var(--text-muted);
    }
    .slider-value-badge {
      font-size: 12px;
      font-weight: 600;
      padding: 2px 8px;
      border-radius: 12px;
      background: var(--bg-tertiary);
      border: 1px solid var(--border-glass);
      color: var(--color-primary);
    }
    mat-slider {
      width: 100%;
      margin: 8px 0;
    }
    .field-hint {
      font-size: 12px;
      color: var(--text-dim);
    }
  `]
})
export class SliderInputComponent {
  @Input() field!: FormField;
  @Input() form!: FormGroup;

  getMin(): number {
    const v = this.field.validators?.find(x => x.type === 'min');
    return v !== undefined ? Number(v.value) : 0;
  }

  getMax(): number {
    const v = this.field.validators?.find(x => x.type === 'max');
    return v !== undefined ? Number(v.value) : 100;
  }
}
