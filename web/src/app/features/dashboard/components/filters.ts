import { Component, input, output } from '@angular/core';
import type { PlatformId } from '@shared/contract';
import { RANGE_PRESETS, RangePreset } from '../../../domain/date-range';
import { PLATFORM_IDS, PLATFORMS } from '../../../domain/platform.catalog';

@Component({
  selector: 'app-filters',
  template: `
    <div class="button-group" role="group" aria-label="Periodo">
      @for (days of presets; track days) {
        <button
          type="button"
          class="control"
          [attr.aria-pressed]="days === preset()"
          (click)="presetChange.emit(days)"
        >
          {{ days }} días
        </button>
      }
    </div>
    <div class="button-group" role="group" aria-label="Plataformas">
      @for (id of ids; track id) {
        <button
          type="button"
          class="control"
          [attr.aria-pressed]="selected().has(id)"
          (click)="platformToggle.emit(id)"
        >
          <span class="dot" [style.background]="platforms[id].color"></span
          >{{ platforms[id].label }}
        </button>
      }
    </div>
  `,
  styles: `
    :host {
      display: flex;
      flex-wrap: wrap;
      justify-content: space-between;
      gap: 0.75rem;
    }
    [aria-pressed='false'] {
      color: var(--text-muted);
    }
  `,
})
export class Filters {
  readonly preset = input.required<RangePreset>();
  readonly selected = input.required<ReadonlySet<PlatformId>>();
  readonly presetChange = output<RangePreset>();
  readonly platformToggle = output<PlatformId>();

  protected readonly presets = RANGE_PRESETS;
  protected readonly ids = PLATFORM_IDS;
  protected readonly platforms = PLATFORMS;
}
