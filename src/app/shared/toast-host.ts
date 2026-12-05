import { Component, inject } from '@angular/core';
import { ToastService } from '../core/toast.service';

@Component({
  selector: 'app-toast-host',
  template: `
    <div class="toast-host" aria-live="polite">
      @for (t of toasts.items(); track t.id) {
        <div class="toast" [attr.data-tipo]="t.tipo" (click)="toasts.cerrar(t.id)">{{ t.texto }}</div>
      }
    </div>`,
})
export class ToastHost {
  protected readonly toasts = inject(ToastService);
}
