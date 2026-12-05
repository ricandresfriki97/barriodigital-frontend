import { Component, computed, input } from '@angular/core';
import { etiquetaEstado } from '../core/estados';

@Component({
  selector: 'app-estado',
  template: `<span class="badge" [attr.data-estado]="valor()">{{ etiqueta() }}</span>`,
})
export class EstadoBadge {
  readonly valor = input.required<string>();
  protected readonly etiqueta = computed(() => etiquetaEstado(this.valor()));
}
