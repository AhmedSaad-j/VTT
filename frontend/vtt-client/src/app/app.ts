import { Component } from '@angular/core';
import { MapStageComponent } from './features/map/map-stage.component';

@Component({
  selector: 'app-root',
  standalone: true,
  imports: [MapStageComponent],
  template: `<app-map-stage />`,
})
export class App {}