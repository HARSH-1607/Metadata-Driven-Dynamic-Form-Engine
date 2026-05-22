import { Component } from '@angular/core';
import { PlaygroundComponent } from './form-engine/components/playground/playground';

@Component({
  selector: 'app-root',
  imports: [PlaygroundComponent],
  templateUrl: './app.html',
  styleUrl: './app.css',
})
export class App {}
