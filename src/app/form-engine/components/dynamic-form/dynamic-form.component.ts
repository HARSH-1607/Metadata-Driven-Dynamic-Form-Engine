import { Component, Input, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormGroup, ReactiveFormsModule } from '@angular/forms';
import { MatTabsModule } from '@angular/material/tabs';
import { MatStepperModule } from '@angular/material/stepper';
import { MatButtonModule } from '@angular/material/button';
import { MatIconModule } from '@angular/material/icon';
import { FormConfig, FormField } from '../../interfaces/form-metadata.interface';
import { FormMetadataParserService } from '../../services/form-metadata-parser.service';
import { DynamicControlDirective } from '../../directives/dynamic-control.directive';

@Component({
  selector: 'app-dynamic-form',
  standalone: true,
  imports: [
    CommonModule,
    ReactiveFormsModule,
    MatTabsModule,
    MatStepperModule,
    MatButtonModule,
    MatIconModule,
    DynamicControlDirective,
  ],
  template: `
    <form [formGroup]="form" class="dynamic-form-wrapper" (ngSubmit)="$event.preventDefault()">
      
      <!-- 1. GRID LAYOUT -->
      <ng-container *ngIf="config.layout === 'grid' || config.layout === 'vertical'">
        <div *ngFor="let section of config.sections" class="form-section glass-panel animate-fade-in">
          <div class="section-header" *ngIf="section.title">
            <h3 class="section-title">{{ section.title }}</h3>
            <p class="section-desc" *ngIf="section.description">{{ section.description }}</p>
          </div>
          
          <div class="grid-container" [class.vertical-stack]="config.layout === 'vertical'">
            <ng-container *ngFor="let field of section.fields">
              <div 
                *ngIf="isVisible(field)" 
                [class]="'grid-col grid-span-' + (config.layout === 'vertical' ? '12' : (field.gridWidth || 12))"
                class="field-container"
              >
                <ng-container *dynamicControl="field; form: form"></ng-container>
              </div>
            </ng-container>
          </div>
        </div>
      </ng-container>

      <!-- 2. TABBED LAYOUT -->
      <mat-tab-group *ngIf="config.layout === 'tabs'" class="tabs-wrapper glass-panel animate-fade-in">
        <mat-tab *ngFor="let section of config.sections" [label]="section.title">
          <div class="tab-content">
            <p class="section-desc" *ngIf="section.description">{{ section.description }}</p>
            
            <div class="grid-container">
              <ng-container *ngFor="let field of section.fields">
                <div 
                  *ngIf="isVisible(field)" 
                  [class]="'grid-col grid-span-' + (field.gridWidth || 12)"
                  class="field-container"
                >
                  <ng-container *dynamicControl="field; form: form"></ng-container>
                </div>
              </ng-container>
            </div>
          </div>
        </mat-tab>
      </mat-tab-group>

      <!-- 3. STEPPER / WIZARD LAYOUT -->
      <mat-stepper *ngIf="config.layout === 'wizard'" linear="false" class="stepper-wrapper glass-panel animate-fade-in">
        <mat-step *ngFor="let section of config.sections; let last = last; let first = first">
          <ng-template matStepLabel>{{ section.title }}</ng-template>
          
          <div class="step-content">
            <p class="section-desc" *ngIf="section.description">{{ section.description }}</p>
            
            <div class="grid-container">
              <ng-container *ngFor="let field of section.fields">
                <div 
                  *ngIf="isVisible(field)" 
                  [class]="'grid-col grid-span-' + (field.gridWidth || 12)"
                  class="field-container"
                >
                  <ng-container *dynamicControl="field; form: form"></ng-container>
                </div>
              </ng-container>
            </div>

            <div class="step-actions">
              <button 
                mat-stroked-button 
                matStepperPrevious 
                *ngIf="!first" 
                type="button"
                class="stepper-btn prev-btn"
              >
                Back
              </button>
              <button 
                mat-flat-button 
                matStepperNext 
                *ngIf="!last" 
                type="button" 
                color="primary"
                class="stepper-btn next-btn"
              >
                Next
              </button>
            </div>
          </div>
        </mat-step>
      </mat-stepper>

    </form>
  `,
  styles: [`
    .dynamic-form-wrapper {
      display: flex;
      flex-direction: column;
      gap: 24px;
      width: 100%;
    }
    .form-section {
      margin-bottom: 8px;
    }
    .section-header {
      margin-bottom: 20px;
      border-bottom: 1px solid var(--border-glass);
      padding-bottom: 12px;
    }
    .section-title {
      font-size: 18px;
      font-weight: 600;
      letter-spacing: -0.02em;
      color: var(--text-primary);
    }
    .section-desc {
      font-size: 13px;
      color: var(--text-muted);
      margin-top: 4px;
    }
    .grid-container {
      display: grid;
      grid-template-columns: repeat(12, 1fr);
      gap: 16px;
      width: 100%;
    }
    .vertical-stack {
      display: flex;
      flex-direction: column;
      gap: 8px;
    }
    .field-container {
      display: flex;
      width: 100%;
      align-items: flex-start;
      transition: var(--transition-smooth);
    }
    .grid-col {
      grid-column: span 12;
    }
    .grid-span-1  { grid-column: span 1; }
    .grid-span-2  { grid-column: span 2; }
    .grid-span-3  { grid-column: span 3; }
    .grid-span-4  { grid-column: span 4; }
    .grid-span-5  { grid-column: span 5; }
    .grid-span-6  { grid-column: span 6; }
    .grid-span-7  { grid-column: span 7; }
    .grid-span-8  { grid-column: span 8; }
    .grid-span-9  { grid-column: span 9; }
    .grid-span-10 { grid-column: span 10; }
    .grid-span-11 { grid-column: span 11; }
    .grid-span-12 { grid-column: span 12; }

    /* Layout overrides */
    .tabs-wrapper {
      padding: 12px !important;
    }
    .tab-content, .step-content {
      padding: 20px 8px;
      display: flex;
      flex-direction: column;
      gap: 20px;
    }
    .step-actions {
      display: flex;
      gap: 12px;
      justify-content: flex-end;
      margin-top: 12px;
      border-top: 1px solid var(--border-glass);
      padding-top: 16px;
    }
    ::ng-deep .mat-mdc-tab-header {
      border-bottom: 1px solid var(--border-glass) !important;
    }
    ::ng-deep .mat-mdc-tab-label-container {
      font-family: var(--font-family) !important;
    }
    ::ng-deep .mat-mdc-tab .mdc-tab__text-label {
      color: var(--text-muted) !important;
      font-weight: 500;
    }
    ::ng-deep .mat-mdc-tab.mdc-tab--active .mdc-tab__text-label {
      color: var(--color-primary) !important;
    }
    ::ng-deep .mat-stepper-horizontal {
      background: transparent !important;
    }
    ::ng-deep .mat-step-header .mat-step-icon-selected {
      background-color: var(--color-primary) !important;
    }
    ::ng-deep .mat-step-label {
      color: var(--text-muted) !important;
    }
    ::ng-deep .mat-step-label-selected {
      color: var(--text-primary) !important;
      font-weight: 600 !important;
    }
    ::ng-deep .mat-step-icon {
      background-color: var(--bg-tertiary) !important;
      color: var(--text-muted) !important;
    }
    ::ng-deep .mat-step-icon-active {
      background-color: var(--color-primary) !important;
      color: #fff !important;
    }
  `]
})
export class DynamicFormComponent {
  @Input() config!: FormConfig;
  @Input() form!: FormGroup;

  private readonly parserService = inject(FormMetadataParserService);

  isVisible(field: FormField): boolean {
    return this.parserService.evaluateVisibility(field, this.form);
  }
}
