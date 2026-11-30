import { DOCUMENT, inject, Injectable } from '@angular/core';
import { readCampaign } from '../domain/campaign';

/** Recuerda de dónde llegó la visita, aunque luego cambie la dirección. Solo en memoria. */
@Injectable({ providedIn: 'root' })
export class CampaignSource {
  readonly campaign = readCampaign(inject(DOCUMENT).location.search);
}
