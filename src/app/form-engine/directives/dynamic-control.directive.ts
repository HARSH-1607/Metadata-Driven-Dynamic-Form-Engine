import { 
  Directive, 
  Input, 
  ViewContainerRef, 
  ComponentRef, 
  OnChanges, 
  SimpleChanges, 
  Type 
} from '@angular/core';
import { FormGroup } from '@angular/forms';
import { FormField, FieldType } from '../interfaces/form-metadata.interface';
import { TextInputComponent } from '../components/controls/text-input';
import { SelectInputComponent } from '../components/controls/select-input';
import { CheckboxInputComponent } from '../components/controls/checkbox-input';
import { RadioInputComponent } from '../components/controls/radio-input';
import { DatepickerInputComponent } from '../components/controls/datepicker-input';
import { SliderInputComponent } from '../components/controls/slider-input';
import { SlideToggleInputComponent } from '../components/controls/slide-toggle-input';

const COMPONENT_MAP: Record<FieldType, Type<any>> = {
  text: TextInputComponent,
  number: TextInputComponent,
  email: TextInputComponent,
  password: TextInputComponent,
  textarea: TextInputComponent, // Handled inside TextInputComponent with rows
  select: SelectInputComponent,
  checkbox: CheckboxInputComponent,
  radio: RadioInputComponent,
  datepicker: DatepickerInputComponent,
  slider: SliderInputComponent,
  'slide-toggle': SlideToggleInputComponent,
};

@Directive({
  selector: '[dynamicControl]',
  standalone: true,
})
export class DynamicControlDirective implements OnChanges {
  @Input('dynamicControl') field!: FormField;
  @Input('dynamicControlForm') form!: FormGroup;

  private componentRef?: ComponentRef<any>;

  constructor(private readonly viewContainer: ViewContainerRef) {}

  ngOnChanges(changes: SimpleChanges): void {
    // If the field or form reference changes, re-render the dynamic component
    if (changes['field'] || changes['form']) {
      this.renderControl();
    }
  }

  private renderControl(): void {
    this.viewContainer.clear();

    const componentType = COMPONENT_MAP[this.field.type];
    if (!componentType) {
      console.warn(`DynamicControlDirective: No component mapped for type "${this.field.type}"`);
      return;
    }

    // Instantiate component inside the ViewContainerRef cleanly
    this.componentRef = this.viewContainer.createComponent(componentType);
    
    // Assign control properties dynamically
    this.componentRef.instance.field = this.field;
    this.componentRef.instance.form = this.form;
    
    // Trigger Angular change detection inside the dynamic component
    this.componentRef.changeDetectorRef.detectChanges();
  }
}
