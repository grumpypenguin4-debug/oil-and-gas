import { ChangeDetectionStrategy, Component } from '@angular/core';
import { QUALITY } from '../../core/content';
import { TranslatePipe, translate } from '../../core/i18n';
import { usePageDescription } from '../../core/site';
import { PageHero } from '../../shared/page-hero/page-hero';

/** الجودة وضمان الجودة. لا مسار لها ولا رابط ما دام `quality.json` بلا أقسام. */
@Component({
  selector: 'app-quality-page',
  host: { class: 'alternate' },
  imports: [TranslatePipe, PageHero],
  changeDetection: ChangeDetectionStrategy.OnPush,
  templateUrl: './quality.html',
})
export class QualityPage {
  protected readonly quality = QUALITY;

  constructor() {
    usePageDescription(() => QUALITY.lead || translate('qualityPage.description'));
  }
}
