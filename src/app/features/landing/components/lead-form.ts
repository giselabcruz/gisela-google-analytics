import { Component, ElementRef, inject, signal } from '@angular/core';
import {
  AbstractControl,
  NonNullableFormBuilder,
  ReactiveFormsModule,
  ValidatorFn,
  Validators,
} from '@angular/forms';
import { RouterLink } from '@angular/router';
import { Analytics } from '../../../analytics/analytics';
import { CampaignSource } from '../../../data/campaign-source';
import { LeadGateway } from '../../../data/lead.gateway';
import {
  COMPANY_SIZES,
  CompanySize,
  createLead,
  isEmail,
  isPhone,
  LEAD_LIMITS,
} from '../../../domain/lead';
import { SERVICE_IDS, SERVICE_NAMES, ServiceId } from '../../../domain/services';
import { SITE } from '../../../site.config';
import { CompanyField } from '../../../layout/company-field';
import { ServiceSelection } from '../service-selection';

/** Valida con las reglas del dominio. */
function rule(isValid: (value: string) => boolean): ValidatorFn {
  return (control: AbstractControl<string>) => (isValid(control.value) ? null : { format: true });
}

const filled = rule((value) => value.trim().length >= 2);

type Status = 'editing' | 'sending' | 'sent' | 'failed';

@Component({
  selector: 'app-lead-form',
  imports: [CompanyField, ReactiveFormsModule, RouterLink],
  templateUrl: './lead-form.html',
  styleUrl: './lead-form.scss',
})
export class LeadForm {
  readonly #analytics = inject(Analytics);
  readonly #campaign = inject(CampaignSource).campaign;
  readonly #host = inject<ElementRef<HTMLElement>>(ElementRef);
  protected readonly gateway = inject(LeadGateway);
  protected readonly selection = inject(ServiceSelection);

  protected readonly company = SITE.company;
  protected readonly limits = LEAD_LIMITS;
  protected readonly sizes = COMPANY_SIZES;
  protected readonly services = SERVICE_IDS;
  protected readonly names = SERVICE_NAMES;

  protected readonly status = signal<Status>('editing');
  protected readonly submitted = signal(false);

  protected readonly form = inject(NonNullableFormBuilder).group({
    name: ['', [filled]],
    email: ['', [rule(isEmail)]],
    company: ['', [filled]],
    phone: ['', [rule(isPhone)]],
    companySize: ['' as CompanySize | '', [Validators.required]],
    message: [''],
    privacyAccepted: [false, [Validators.requiredTrue]],
    marketingConsent: [false],
    // Trampa para robots: una persona no ve este campo.
    control: [''],
  });

  #started = false;
  readonly #completed = new Set<string>();
  #requestId = '';

  protected showError(name: keyof typeof this.form.controls): boolean {
    const control = this.form.controls[name];
    return control.invalid && (control.touched || this.submitted());
  }

  protected start(): void {
    if (this.#started || !this.#analytics.active()) return;
    this.#started = true;
    this.#analytics.track('iniciar_formulario', {});
  }

  /** Al salir de un campo bien rellenado. Envía su nombre, nunca lo escrito. */
  protected complete(event: FocusEvent): void {
    const name = (event.target as HTMLElement).getAttribute('formcontrolname');
    if (!name || name === 'control' || this.#completed.has(name)) return;
    const control = this.form.get(name);
    if (!control?.value || control.invalid || !this.#analytics.active()) return;
    this.#completed.add(name);
    this.#analytics.track('completar_campo', { campo: name });
  }

  protected toggle(service: ServiceId, event: Event): void {
    const chosen = (event.target as HTMLInputElement).checked;
    this.selection.toggle(service, chosen);
    if (chosen) this.#analytics.track('elegir_servicio', { servicio: service });
  }

  protected async submit(): Promise<void> {
    if (this.status() === 'sending') return;
    this.submitted.set(true);
    const services = this.selection.selected();
    const invalid =
      Object.values(this.form.controls).filter((control) => control.invalid).length +
      (services.length ? 0 : 1);
    if (invalid) {
      this.#analytics.track('error_formulario', { campos: invalid });
      this.#focusFirstError();
      return;
    }

    this.status.set('sending');
    const { control, ...values } = this.form.getRawValue();
    this.#requestId ||= crypto.randomUUID();
    try {
      if (!control) {
        await this.gateway.send(
          createLead(
            { ...values, services },
            {
              requestId: this.#requestId,
              privacyVersion: SITE.privacyVersion,
              campaign: this.#campaign,
            },
          ),
        );
        this.#analytics.track('generate_lead', {
          servicios: services.join(','),
          modo: this.gateway.demo ? 'prueba' : 'real',
        });
      }
      this.#requestId = '';
      this.form.reset();
      this.selection.clear();
      this.submitted.set(false);
      this.status.set('sent');
      this.#focusLater('.confirmation');
    } catch {
      this.status.set('failed');
      this.#analytics.track('fallo_envio', {});
    }
  }

  protected restart(): void {
    this.status.set('editing');
    this.#focusLater('input');
  }

  #focusFirstError(): void {
    this.#focusLater('[aria-invalid="true"], .services.invalid input');
  }

  /** Espera a que la vista se actualice antes de mover el foco. */
  #focusLater(selector: string): void {
    setTimeout(() => this.#host.nativeElement.querySelector<HTMLElement>(selector)?.focus());
  }
}
