import { ChangeDetectionStrategy, Component, inject } from '@angular/core';
import { CONTACT, PRIVACY } from '../../core/content';
import { TranslatePipe, translate } from '../../core/i18n';
import { formatNewsDate } from '../../core/news/news';
import { usePageDescription } from '../../core/site';
import { PageHero } from '../../shared/page-hero/page-hero';
import { CONTACT_FORM_ENABLED } from '../contact/contact-form/contact-sender';

@Component({
  selector: 'app-privacy-page',
  host: { class: 'alternate' },
  imports: [TranslatePipe, PageHero],
  changeDetection: ChangeDetectionStrategy.OnPush,
  templateUrl: './privacy.html',
})
export class PrivacyPage {
  private readonly formEnabled = inject(CONTACT_FORM_ENABLED);

  /** فقرة نموذج التواصل تظهر فقط حين يكون النموذج ظاهراً. */
  protected readonly sections = PRIVACY.sections.filter((s) => this.formEnabled || !s.onlyWithForm);
  protected readonly updated = formatNewsDate(PRIVACY.updated);
  protected readonly contact = CONTACT;

  constructor() {
    usePageDescription(() => translate('privacyPage.lead'));
  }
}
