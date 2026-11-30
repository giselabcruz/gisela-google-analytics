import { Component, inject } from '@angular/core';
import { Analytics } from '../../analytics/analytics';
import { CompanyField } from '../../layout/company-field';
import { SITE } from '../../site.config';

@Component({
  selector: 'app-privacy-page',
  imports: [CompanyField],
  templateUrl: './privacy.page.html',
})
export class PrivacyPage {
  protected readonly analytics = inject(Analytics);
  protected readonly company = SITE.company;
  protected readonly version = SITE.privacyVersion;
}
