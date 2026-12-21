import {
  afterNextRender,
  DestroyRef,
  Directive,
  effect,
  ElementRef,
  inject,
  input,
  signal,
} from '@angular/core';
import { Analytics } from './analytics';

/** Mide una vez que la sección ha llegado al centro de la pantalla. */
@Directive({ selector: '[appTrackSection]' })
export class TrackSection {
  readonly section = input.required<string>({ alias: 'appTrackSection' });
  readonly #analytics = inject(Analytics);
  readonly #element = inject<ElementRef<HTMLElement>>(ElementRef).nativeElement;
  readonly #seen = signal(false);
  #sent = false;

  constructor() {
    const destroyRef = inject(DestroyRef);
    // Si se acepta después de haber visto la sección, se envía en ese momento.
    effect(() => {
      if (this.#sent || !this.#seen() || !this.#analytics.active()) return;
      this.#sent = true;
      this.#analytics.track('ver_seccion', { seccion: this.section() });
    });
    afterNextRender(() => {
      if (typeof IntersectionObserver === 'undefined') return;
      const observer = new IntersectionObserver(
        (entries) => {
          if (!entries.some((entry) => entry.isIntersecting)) return;
          this.#seen.set(true);
          observer.disconnect();
        },
        { rootMargin: '-50% 0px -50% 0px' },
      );
      observer.observe(this.#element);
      destroyRef.onDestroy(() => observer.disconnect());
    });
  }
}
