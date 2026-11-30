import { Component } from '@angular/core';
import { CompanyField } from '../../layout/company-field';
import { SITE } from '../../site.config';

@Component({
  selector: 'app-legal-notice-page',
  imports: [CompanyField],
  template: `
    <article class="card legal">
      <h1>Aviso legal</h1>
      <p>Información exigida por la Ley 34/2002, de servicios de la sociedad de la información.</p>
      <dl>
        <dt>Titular</dt>
        <dd><app-company-field [value]="company.legalName" /></dd>
        <dt>NIF</dt>
        <dd><app-company-field [value]="company.taxId" /></dd>
        <dt>Domicilio</dt>
        <dd><app-company-field [value]="company.address" /></dd>
        <dt>Correo electrónico</dt>
        <dd><app-company-field [value]="company.email" /></dd>
        <dt>Datos registrales</dt>
        <dd><app-company-field [value]="company.registry" /></dd>
      </dl>
      <h2>Uso de la página</h2>
      <p>
        El contenido de esta página es informativo y no constituye asesoramiento jurídico ni
        sustituye a una auditoría.
      </p>
    </article>
  `,
})
export class LegalNoticePage {
  protected readonly company = SITE.company;
}
