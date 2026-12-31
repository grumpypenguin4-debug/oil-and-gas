import { ChangeDetectionStrategy, Component, inject } from '@angular/core';
import { RouterLink } from '@angular/router';
import { CONTACT } from '../../core/content';
import { TranslatePipe, translate } from '../../core/i18n';
import { usePageDescription } from '../../core/site';
import { CONTACT_FORM_ENABLED } from './contact-form/contact-sender';
import { ContactForm } from './contact-form/contact-form';
import { PageHero } from '../../shared/page-hero/page-hero';

@Component({
  selector: 'app-contact-page',
  host: { class: 'alternate' },
  imports: [RouterLink, TranslatePipe, PageHero, ContactForm],
  changeDetection: ChangeDetectionStrategy.OnPush,
  templateUrl: './contact.html',
})
export class ContactPage {
  protected readonly contact = CONTACT;
  protected readonly formEnabled = inject(CONTACT_FORM_ENABLED);

  constructor() {
    usePageDescription(() => `${translate('brand.line1')} ${translate('brand.line2')}: ${translate('contactPage.lead')}`);
  }
}
