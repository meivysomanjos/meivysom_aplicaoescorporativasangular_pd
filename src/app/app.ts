import { ChangeDetectionStrategy, Component } from '@angular/core';
import { LayoutPrincipal } from './layout/default/layout-principal';

@Component({
  selector: 'app-root',
  imports: [LayoutPrincipal],
  template: '<app-layout-principal />',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class App {}