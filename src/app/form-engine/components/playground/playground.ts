import { Component, OnInit, inject, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule, ReactiveFormsModule } from '@angular/forms';
import { FormGroup } from '@angular/forms';
import { MatButtonModule } from '@angular/material/button';
import { MatIconModule } from '@angular/material/icon';
import { MatProgressSpinnerModule } from '@angular/material/progress-spinner';
import { FormConfig, FormField } from '../../interfaces/form-metadata.interface';
import { FormMetadataParserService } from '../../services/form-metadata-parser.service';
import { DynamicFormComponent } from '../dynamic-form/dynamic-form.component';
import { 
  USER_REGISTRATION_PRESET, 
  CHECKOUT_PRESET, 
  SURVEY_WIZARD_PRESET 
} from '../../presets/form-presets';

@Component({
  selector: 'app-playground',
  standalone: true,
  imports: [
    CommonModule,
    FormsModule,
    ReactiveFormsModule,
    MatButtonModule,
    MatIconModule,
    MatProgressSpinnerModule,
    DynamicFormComponent,
  ],
  template: `
    <div class="playground-layout">
      <!-- Title Header Bar -->
      <header class="app-header glass-panel animate-fade-in">
        <div class="header-logo-section">
          <mat-icon class="logo-icon">settings_input_component</mat-icon>
          <div class="title-meta">
            <h1 class="app-title text-gradient">Metadata-Driven Dynamic Form Engine</h1>
            <p class="app-subtitle">Built a low-code UI compilation engine parsing runtime JSON configurations into reactive templates</p>
          </div>
        </div>
        <div class="header-presets">
          <label class="preset-select-label">Load Template Presets</label>
          <div class="preset-buttons">
            <button 
              type="button" 
              (click)="loadPreset('registration')"
              [class.active]="selectedPreset() === 'registration'"
              class="preset-btn"
            >
              <mat-icon>vpn_key</mat-icon>
              <span>User Registration</span>
            </button>
            <button 
              type="button" 
              (click)="loadPreset('checkout')"
              [class.active]="selectedPreset() === 'checkout'"
              class="preset-btn"
            >
              <mat-icon>shopping_cart</mat-icon>
              <span>Checkout Flow</span>
            </button>
            <button 
              type="button" 
              (click)="loadPreset('survey')"
              [class.active]="selectedPreset() === 'survey'"
              class="preset-btn"
            >
              <mat-icon>assignment</mat-icon>
              <span>Wizard Survey</span>
            </button>
          </div>
        </div>
      </header>

      <!-- Main Split Screen Panel -->
      <main class="main-split-container">
        
        <!-- Left Pane: JSON Metadata Compiler -->
        <section class="pane left-pane glass-panel animate-fade-in">
          <div class="pane-header">
            <div class="pane-title-group">
              <mat-icon class="pane-icon text-info">code</mat-icon>
              <div>
                <h2 class="pane-title">JSON Configuration Editor</h2>
                <p class="pane-desc">Edit metadata rules in real-time to trigger compiler hot-reload</p>
              </div>
            </div>
            <div class="editor-badge" [class.badge-error]="jsonError()">
              {{ jsonError() ? 'Syntax Error' : 'Live Syncing' }}
            </div>
          </div>

          <div class="editor-container">
            <textarea
              [(ngModel)]="jsonText"
              (ngModelChange)="onJsonModified($event)"
              class="schema-editor"
              placeholder="Paste or write your FormConfig JSON schema here..."
              spellcheck="false"
            ></textarea>
            
            <!-- Floating JSON Syntax Error Banner -->
            <div class="error-banner" *ngIf="jsonError()">
              <mat-icon class="banner-err-icon">error_outline</mat-icon>
              <div class="banner-err-content">
                <strong>JSON Parsing Error:</strong>
                <span class="err-text">{{ jsonError() }}</span>
              </div>
            </div>
          </div>

          <!-- Quick Tip Panel -->
          <div class="tip-panel glass-card">
            <mat-icon class="tip-icon">lightbulb</mat-icon>
            <p class="tip-text">
              Try changing the <code>"layout"</code> value to <code>"wizard"</code>, <code>"tabs"</code>, or <code>"grid"</code> to watch the container update instantly.
            </p>
          </div>
        </section>

        <!-- Right Pane: Compiler Output / Live Form Render -->
        <section class="pane right-pane glass-panel animate-fade-in">
          <div class="pane-header">
            <div class="pane-title-group">
              <mat-icon class="pane-icon text-warning">preview</mat-icon>
              <div>
                <h2 class="pane-title">Live Engine Compilation Output</h2>
                <p class="pane-desc">Angular Reactive form assembled and compiled dynamically</p>
              </div>
            </div>
            <button 
              type="button" 
              class="btn-primary flex-center" 
              (click)="onSubmitForm()"
              [disabled]="currentForm.pending"
            >
              <mat-icon style="margin-right: 6px;">cloud_upload</mat-icon>
              Submit Form
            </button>
          </div>

          <!-- Dynamic Form Mounting View Container -->
          <div class="live-form-frame glass-card">
            <div class="form-preview-header">
              <span class="form-badge">{{ currentConfig().layout | uppercase }} LAYOUT</span>
              <h3 class="form-preview-title">{{ currentConfig().title }}</h3>
              <p class="form-preview-desc" *ngIf="currentConfig().description">{{ currentConfig().description }}</p>
            </div>
            
            <app-dynamic-form 
              [config]="currentConfig()" 
              [form]="currentForm"
            ></app-dynamic-form>
          </div>

          <!-- Live Debugging Diagnostics Suite -->
          <div class="diagnostics-suite glass-card">
            <h4 class="diagnostics-title">
              <mat-icon class="diag-icon text-info">troubleshoot</mat-icon>
              <span>Dynamic Form Diagnostics Console</span>
            </h4>

            <div class="diag-badges-grid">
              <!-- Validation status -->
              <div class="diag-badge-card" [class.badge-valid]="currentForm.valid" [class.badge-invalid]="currentForm.invalid && !currentForm.pending" [class.badge-pending]="currentForm.pending">
                <span class="badge-label">Form Status</span>
                <span class="badge-value flex-center">
                  <mat-spinner *ngIf="currentForm.pending" [diameter]="14" style="margin-right: 6px;"></mat-spinner>
                  {{ currentForm.pending ? 'PENDING' : (currentForm.valid ? 'VALID' : 'INVALID') }}
                </span>
              </div>

              <!-- Pristine Status -->
              <div class="diag-badge-card" [class.badge-dirty]="currentForm.dirty" [class.badge-pristine]="currentForm.pristine">
                <span class="badge-label">Pristine Status</span>
                <span class="badge-value">{{ currentForm.pristine ? 'PRISTINE' : 'DIRTY' }}</span>
              </div>

              <!-- Touched Status -->
              <div class="diag-badge-card" [class.badge-touched]="currentForm.touched" [class.badge-untouched]="currentForm.untouched">
                <span class="badge-label">Touch Status</span>
                <span class="badge-value">{{ currentForm.touched ? 'TOUCHED' : 'UNTOUCHED' }}</span>
              </div>
            </div>

            <!-- Conditional visibility log -->
            <div class="visibility-log">
              <h5 class="log-heading">Active Conditional Evaluator Tree</h5>
              <div class="log-lines">
                <div class="log-line" *ngFor="let log of getConditionalRulesLog()">
                  <span class="log-bullet" [class.log-active]="log.isVisible">●</span>
                  <span class="log-field-key">{{ log.field }}</span>
                  <span class="log-arrow">→</span>
                  <span class="log-rule">Depends on <code>{{ log.dependsOn }}</code> {{ log.operator }} <code>{{ log.value }}</code></span>
                  <span class="log-arrow">→</span>
                  <span class="log-status-badge" [class.status-visible]="log.isVisible">
                    {{ log.isVisible ? 'VISIBLE' : 'HIDDEN' }}
                  </span>
                </div>
                <div class="log-empty" *ngIf="getConditionalRulesLog().length === 0">
                  No active conditional logic controls defined in metadata.
                </div>
              </div>
            </div>

            <!-- Form values JSON output block -->
            <div class="json-state-view">
              <h5 class="log-heading">Live Control Value Store (FormGroup.value)</h5>
              <pre class="json-block"><code>{{ currentForm.value | json }}</code></pre>
            </div>
          </div>
        </section>

      </main>

      <!-- Successful Form Submission Modal Overlay -->
      <div class="submit-overlay flex-center" *ngIf="showSubmitOverlay()">
        <div class="submit-modal glass-panel animate-fade-in">
          <div class="modal-header">
            <mat-icon class="modal-success-icon">check_circle</mat-icon>
            <h3 class="modal-title">Form Submitted Successfully!</h3>
            <p class="modal-desc">Reactive compilation verified. JSON values payload compiled below:</p>
          </div>
          <div class="modal-body">
            <pre class="modal-json"><code>{{ submittedPayload() | json }}</code></pre>
          </div>
          <div class="modal-footer">
            <button type="button" class="btn-primary" (click)="dismissSubmitOverlay()">
              Close Debug Panel
            </button>
          </div>
        </div>
      </div>

    </div>
  `,
  styles: [`
    .playground-layout {
      max-width: 1540px;
      margin: 0 auto;
      padding: 24px;
      display: flex;
      flex-direction: column;
      gap: 24px;
      min-height: 100vh;
    }
    .app-header {
      display: flex;
      justify-content: space-between;
      align-items: center;
      flex-wrap: wrap;
      gap: 20px;
    }
    .header-logo-section {
      display: flex;
      align-items: center;
      gap: 16px;
    }
    .logo-icon {
      font-size: 36px;
      width: 36px;
      height: 36px;
      color: var(--color-primary);
      text-shadow: 0 0 10px var(--color-primary);
    }
    .title-meta {
      display: flex;
      flex-direction: column;
    }
    .app-title {
      font-size: 24px;
      font-weight: 800;
      letter-spacing: -0.03em;
    }
    .app-subtitle {
      font-size: 13px;
      color: var(--text-muted);
      margin-top: 2px;
    }
    .header-presets {
      display: flex;
      flex-direction: column;
      gap: 8px;
    }
    .preset-select-label {
      font-size: 12px;
      font-weight: 600;
      color: var(--text-muted);
      letter-spacing: 0.05em;
      text-transform: uppercase;
    }
    .preset-buttons {
      display: flex;
      gap: 8px;
    }
    .preset-btn {
      background: var(--bg-tertiary);
      border: 1px solid var(--border-glass);
      color: var(--text-muted);
      border-radius: 8px;
      padding: 8px 16px;
      display: flex;
      align-items: center;
      gap: 8px;
      font-family: var(--font-family);
      font-size: 13px;
      font-weight: 500;
      cursor: pointer;
      transition: var(--transition-smooth);
    }
    .preset-btn mat-icon {
      font-size: 16px;
      width: 16px;
      height: 16px;
    }
    .preset-btn:hover {
      background: rgba(255, 255, 255, 0.05);
      color: var(--text-primary);
    }
    .preset-btn.active {
      background: var(--color-primary-glow);
      border-color: var(--color-primary);
      color: var(--text-primary);
      box-shadow: var(--glow-shadow);
    }

    /* Split screen pane layout */
    .main-split-container {
      display: grid;
      grid-template-columns: 1fr 1.2fr;
      gap: 24px;
      align-items: start;
    }
    @media (max-width: 1024px) {
      .main-split-container {
        grid-template-columns: 1fr;
      }
    }
    .pane {
      display: flex;
      flex-direction: column;
      gap: 20px;
    }
    .pane-header {
      display: flex;
      justify-content: space-between;
      align-items: center;
      border-bottom: 1px solid var(--border-glass);
      padding-bottom: 14px;
    }
    .pane-title-group {
      display: flex;
      align-items: center;
      gap: 12px;
    }
    .pane-icon {
      font-size: 24px;
      width: 24px;
      height: 24px;
    }
    .pane-title {
      font-size: 16px;
      font-weight: 600;
      color: var(--text-primary);
    }
    .pane-desc {
      font-size: 12px;
      color: var(--text-muted);
      margin-top: 1px;
    }
    .editor-badge {
      font-size: 11px;
      font-weight: 600;
      padding: 4px 10px;
      border-radius: 20px;
      background: rgba(16, 185, 129, 0.1);
      border: 1px solid rgba(16, 185, 129, 0.2);
      color: var(--color-success);
    }
    .editor-badge.badge-error {
      background: rgba(239, 68, 68, 0.1);
      border-color: rgba(239, 68, 68, 0.2);
      color: var(--color-error);
    }

    /* Text Area Editor container */
    .editor-container {
      position: relative;
      display: flex;
      flex-direction: column;
      width: 100%;
      height: 480px;
    }
    .schema-editor {
      width: 100%;
      height: 100%;
      background: #070913;
      border: 1px solid var(--border-glass);
      border-radius: 12px;
      padding: 16px;
      color: #38bdf8; /* light blue code look */
      font-family: var(--font-mono);
      font-size: 13px;
      line-height: 1.6;
      resize: none;
      outline: none;
      transition: var(--transition-smooth);
    }
    .schema-editor:focus {
      border-color: var(--color-primary);
      box-shadow: 0 0 15px rgba(99, 102, 241, 0.1);
    }
    .error-banner {
      position: absolute;
      bottom: 12px;
      left: 12px;
      right: 12px;
      background: rgba(239, 68, 68, 0.95);
      backdrop-filter: blur(8px);
      border: 1px solid rgba(255, 255, 255, 0.1);
      border-radius: 8px;
      padding: 12px 16px;
      display: flex;
      align-items: flex-start;
      gap: 12px;
      box-shadow: 0 10px 25px rgba(0, 0, 0, 0.5);
      animation: fadeIn 0.3s cubic-bezier(0.16, 1, 0.3, 1) forwards;
    }
    .banner-err-icon {
      color: #fff;
    }
    .banner-err-content {
      color: #fff;
      font-size: 13px;
      display: flex;
      flex-direction: column;
      gap: 2px;
    }
    .err-text {
      font-family: var(--font-mono);
      font-size: 11px;
      opacity: 0.9;
    }

    /* Tip Panel */
    .tip-panel {
      display: flex;
      align-items: center;
      gap: 12px;
    }
    .tip-icon {
      color: var(--color-accent);
      filter: drop-shadow(0 0 5px rgba(245, 158, 11, 0.5));
    }
    .tip-text {
      font-size: 12px;
      color: var(--text-muted);
      line-height: 1.5;
    }
    .tip-text code {
      font-family: var(--font-mono);
      background: var(--bg-tertiary);
      padding: 2px 5px;
      border-radius: 4px;
      color: var(--text-primary);
    }

    /* Live Preview Pane elements */
    .live-form-frame {
      border: 1px solid var(--border-glass);
      background: rgba(255, 255, 255, 0.01);
    }
    .form-preview-header {
      margin-bottom: 24px;
      padding-bottom: 16px;
      border-bottom: 1px dashed var(--border-glass);
    }
    .form-badge {
      font-size: 10px;
      font-weight: 700;
      color: var(--color-primary);
      letter-spacing: 0.1em;
    }
    .form-preview-title {
      font-size: 20px;
      font-weight: 700;
      margin-top: 4px;
      color: var(--text-primary);
    }
    .form-preview-desc {
      font-size: 13px;
      color: var(--text-muted);
      margin-top: 4px;
    }

    /* Diagnostics Suite */
    .diagnostics-suite {
      display: flex;
      flex-direction: column;
      gap: 20px;
      border: 1px dashed rgba(255, 255, 255, 0.08);
    }
    .diagnostics-title {
      display: flex;
      align-items: center;
      gap: 10px;
      font-size: 14px;
      font-weight: 600;
      color: var(--text-primary);
    }
    .diag-icon {
      font-size: 18px;
      width: 18px;
      height: 18px;
    }
    .diag-badges-grid {
      display: grid;
      grid-template-columns: repeat(3, 1fr);
      gap: 12px;
    }
    .diag-badge-card {
      background: var(--bg-tertiary);
      border: 1px solid var(--border-glass);
      border-radius: 8px;
      padding: 10px;
      display: flex;
      flex-direction: column;
      align-items: center;
      gap: 4px;
      transition: var(--transition-smooth);
    }
    .badge-label {
      font-size: 10px;
      font-weight: 500;
      color: var(--text-muted);
      text-transform: uppercase;
      letter-spacing: 0.05em;
    }
    .badge-value {
      font-size: 12px;
      font-weight: 700;
      letter-spacing: 0.02em;
    }

    /* Card coloring overrides based on states */
    .badge-valid {
      border-color: rgba(16, 185, 129, 0.4);
      box-shadow: 0 0 10px rgba(16, 185, 129, 0.1);
      color: var(--color-success);
    }
    .badge-invalid {
      border-color: rgba(239, 68, 68, 0.4);
      box-shadow: 0 0 10px rgba(239, 68, 68, 0.1);
      color: var(--color-error);
    }
    .badge-pending {
      border-color: rgba(139, 92, 246, 0.4);
      box-shadow: 0 0 10px rgba(139, 92, 246, 0.1);
      color: var(--color-pending);
    }
    .badge-dirty {
      border-color: rgba(245, 158, 11, 0.4);
      color: var(--color-accent);
    }
    .badge-pristine {
      color: var(--text-dim);
    }
    .badge-touched {
      border-color: rgba(6, 182, 212, 0.4);
      color: var(--color-info);
    }
    .badge-untouched {
      color: var(--text-dim);
    }

    /* Visibility Log panel */
    .visibility-log {
      display: flex;
      flex-direction: column;
      gap: 8px;
    }
    .log-heading {
      font-size: 12px;
      font-weight: 600;
      color: var(--text-muted);
      border-left: 2px solid var(--color-primary);
      padding-left: 8px;
      margin-bottom: 4px;
    }
    .log-lines {
      background: rgba(0, 0, 0, 0.2);
      border-radius: 8px;
      padding: 12px;
      display: flex;
      flex-direction: column;
      gap: 8px;
      max-height: 180px;
      overflow-y: auto;
      border: 1px solid var(--border-glass);
    }
    .log-line {
      display: flex;
      align-items: center;
      gap: 8px;
      font-size: 12px;
      flex-wrap: wrap;
    }
    .log-bullet {
      color: var(--text-dim);
      font-size: 8px;
    }
    .log-bullet.log-active {
      color: var(--color-success);
      text-shadow: 0 0 5px var(--color-success);
    }
    .log-field-key {
      font-family: var(--font-mono);
      font-weight: 600;
      color: var(--text-primary);
    }
    .log-arrow {
      color: var(--text-dim);
      font-size: 10px;
    }
    .log-rule {
      color: var(--text-muted);
    }
    .log-rule code {
      font-family: var(--font-mono);
      color: var(--color-accent);
      background: var(--bg-primary);
      padding: 1px 4px;
      border-radius: 3px;
    }
    .log-status-badge {
      font-size: 10px;
      font-weight: 600;
      padding: 1px 6px;
      border-radius: 4px;
      background: var(--bg-tertiary);
      border: 1px solid var(--border-glass);
      color: var(--text-dim);
    }
    .log-status-badge.status-visible {
      background: rgba(16, 185, 129, 0.1);
      border-color: rgba(16, 185, 129, 0.2);
      color: var(--color-success);
    }
    .log-empty {
      font-size: 12px;
      font-style: italic;
      color: var(--text-dim);
      text-align: center;
      padding: 8px;
    }

    /* Live state view code block */
    .json-state-view {
      display: flex;
      flex-direction: column;
      gap: 8px;
    }
    .json-block {
      background: #04060d;
      border: 1px solid var(--border-glass);
      border-radius: 8px;
      padding: 14px;
      max-height: 240px;
      overflow-y: auto;
      font-family: var(--font-mono);
      font-size: 12px;
      color: #a7f3d0; /* Soft emerald code look */
    }

    /* Modal success overlay */
    .submit-overlay {
      position: fixed;
      top: 0;
      left: 0;
      right: 0;
      bottom: 0;
      background: rgba(7, 10, 19, 0.85);
      backdrop-filter: blur(12px);
      z-index: 1000;
      animation: fadeIn 0.2s cubic-bezier(0.16, 1, 0.3, 1) forwards;
    }
    .submit-modal {
      width: 100%;
      max-width: 580px;
      display: flex;
      flex-direction: column;
      gap: 20px;
      box-shadow: 0 20px 50px rgba(0, 0, 0, 0.6) !important;
      border-color: var(--color-primary) !important;
      padding: 32px !important;
    }
    .modal-header {
      display: flex;
      flex-direction: column;
      align-items: center;
      text-align: center;
      gap: 12px;
    }
    .modal-success-icon {
      font-size: 48px;
      width: 48px;
      height: 48px;
      color: var(--color-success);
      filter: drop-shadow(0 0 10px rgba(16, 185, 129, 0.4));
    }
    .modal-title {
      font-size: 20px;
      font-weight: 700;
      color: var(--text-primary);
    }
    .modal-desc {
      font-size: 13px;
      color: var(--text-muted);
    }
    .modal-json {
      background: #04060d;
      border: 1px solid var(--border-glass);
      border-radius: 8px;
      padding: 16px;
      max-height: 280px;
      overflow-y: auto;
      font-family: var(--font-mono);
      font-size: 12px;
      color: #a7f3d0;
    }
    .modal-footer {
      display: flex;
      justify-content: center;
      margin-top: 8px;
    }
    ::ng-deep .field-spinner {
      margin-right: 4px;
    }
    ::ng-deep .field-spinner .mdc-circular-progress__circle {
      stroke: var(--color-pending) !important;
    }
  `]
})
export class PlaygroundComponent implements OnInit {
  protected readonly selectedPreset = signal<'registration' | 'checkout' | 'survey'>('registration');
  protected readonly currentConfig = signal<FormConfig>(USER_REGISTRATION_PRESET);
  protected readonly jsonError = signal<string | null>(null);
  protected readonly showSubmitOverlay = signal(false);
  protected readonly submittedPayload = signal<any>(null);

  protected jsonText = '';
  protected currentForm!: FormGroup;

  private readonly parserService = inject(FormMetadataParserService);

  ngOnInit(): void {
    // Initial load
    this.loadPreset('registration');
  }

  loadPreset(presetName: 'registration' | 'checkout' | 'survey'): void {
    this.selectedPreset.set(presetName);
    let config: FormConfig;

    switch (presetName) {
      case 'registration':
        config = USER_REGISTRATION_PRESET;
        break;
      case 'checkout':
        config = CHECKOUT_PRESET;
        break;
      case 'survey':
        config = SURVEY_WIZARD_PRESET;
        break;
    }

    this.currentConfig.set(config);
    this.jsonText = JSON.stringify(config, null, 2);
    this.jsonError.set(null);
    this.compileConfig(config);
  }

  onJsonModified(newVal: string): void {
    try {
      const parsed = JSON.parse(newVal) as FormConfig;
      // Simple structural validation
      if (!parsed.title || !parsed.layout || !Array.isArray(parsed.sections)) {
        throw new Error('FormConfig is missing required root properties: "title", "layout", or "sections" (array).');
      }

      this.currentConfig.set(parsed);
      this.jsonError.set(null);
      this.compileConfig(parsed);
    } catch (e: any) {
      this.jsonError.set(e.message || 'Malformed JSON format.');
    }
  }

  private compileConfig(config: FormConfig): void {
    // Parser recursively builds the valid Angular Reactive FormGroup
    this.currentForm = this.parserService.buildFormGroup(config);
  }

  getConditionalRulesLog(): Array<{ field: string; dependsOn: string; operator: string; value: any; isVisible: boolean }> {
    const list: Array<any> = [];
    const config = this.currentConfig();
    
    for (const section of config.sections) {
      for (const field of section.fields) {
        if (field.conditionalVisibility) {
          const rule = field.conditionalVisibility;
          const isVisible = this.parserService.evaluateVisibility(field, this.currentForm);
          list.push({
            field: field.key,
            dependsOn: rule.dependsOn,
            operator: rule.operator,
            value: rule.value !== undefined ? rule.value : '(truthy)',
            isVisible: isVisible
          });
        }
      }
    }
    return list;
  }

  onSubmitForm(): void {
    // Touch all controls to show validation messages if invalid
    if (this.currentForm.invalid) {
      this.currentForm.markAllAsTouched();
      return;
    }

    // Display formatted JSON payload successfully!
    const formValues = this.currentForm.value;
    
    // Clean dynamic hidden fields out of the payload before submitting!
    // This perfectly illustrates "isolating complex UI evaluation cleanly from data translation tier"
    const cleanedValues: Record<string, any> = {};
    for (const section of this.currentConfig().sections) {
      for (const field of section.fields) {
        const isVisible = this.parserService.evaluateVisibility(field, this.currentForm);
        if (isVisible) {
          cleanedValues[field.key] = formValues[field.key];
        }
      }
    }

    this.submittedPayload.set(cleanedValues);
    this.showSubmitOverlay.set(true);
  }

  dismissSubmitOverlay(): void {
    this.showSubmitOverlay.set(false);
    this.submittedPayload.set(null);
  }
}
