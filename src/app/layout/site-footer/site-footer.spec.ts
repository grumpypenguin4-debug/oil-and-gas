import { TestBed } from '@angular/core/testing';
import { provideRouter } from '@angular/router';
import { SiteFooter } from './site-footer';

describe('SiteFooter', () => {
  it('shows the institute address, two phone links, the email link and the privacy link', async () => {
    await TestBed.configureTestingModule({ imports: [SiteFooter], providers: [provideRouter([])] }).compileComponents();
    const fixture = TestBed.createComponent(SiteFooter);
    await fixture.whenStable();
    const el = fixture.nativeElement as HTMLElement;
    const hrefs = Array.from(el.querySelectorAll('a')).map((a) => a.getAttribute('href'));
    expect(hrefs.filter((h) => h !== '/quality')).toEqual(['tel:+218913607591', 'tel:+218913713211', 'mailto:zog@edu.ly', '/privacy']);
    expect(el.textContent).toContain('الزاوية');
    expect(el.textContent).not.toContain('[');
  });
});
