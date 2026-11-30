import { Component, computed, input } from '@angular/core';

/** Dato de la empresa; lo que aún está entre corchetes se ve resaltado. */
@Component({
  selector: 'app-company-field',
  template: `<span [class.pending]="pending()">{{ value() }}</span>`,
  styles: `
    .pending {
      background: light-dark(#ffe9a8, #5c4a0d);
      color: light-dark(#3d2f00, #fff1c2);
      border-radius: 4px;
      padding: 0 0.25rem;
    }
  `,
})
export class CompanyField {
  readonly value = input.required<string>();
  protected readonly pending = computed(() => this.value().startsWith('['));
}
