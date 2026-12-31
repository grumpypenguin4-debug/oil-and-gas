import { TestBed } from '@angular/core/testing';
import { provideRouter } from '@angular/router';
import { CONTACT_FORM_ENABLED } from '../contact/contact-form/contact-sender';
import { PrivacyPage } from './privacy';

async function text(formEnabled: boolean): Promise<string> {
  TestBed.configureTestingModule({
    imports: [PrivacyPage],
    providers: [provideRouter([]), { provide: CONTACT_FORM_ENABLED, useValue: formEnabled }],
  });
  const fixture = TestBed.createComponent(PrivacyPage);
  await fixture.whenStable();
  return (fixture.nativeElement as HTMLElement).textContent ?? '';
}

describe('PrivacyPage', () => {
  it('explains the contact form only when the site shows one', async () => {
    expect(await text(true)).toContain('Web3Forms');
    TestBed.resetTestingModule();
    const without = await text(false);
    expect(without).not.toContain('Web3Forms');
    expect(without).toContain('Firebase');
    expect(without).toContain('zog@edu.ly');
  });
});
