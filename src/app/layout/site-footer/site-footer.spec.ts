import { TestBed } from '@angular/core/testing';
import { SiteFooter } from './site-footer';

describe('SiteFooter', () => {
  it('shows the institute address, two phone links and the email link', async () => {
    await TestBed.configureTestingModule({ imports: [SiteFooter] }).compileComponents();
    const fixture = TestBed.createComponent(SiteFooter);
    await fixture.whenStable();
    const el = fixture.nativeElement as HTMLElement;
    const hrefs = Array.from(el.querySelectorAll('a')).map((a) => a.getAttribute('href'));
    expect(hrefs).toEqual(['tel:+218913607591', 'tel:+218913713211', 'mailto:zog@edu.ly']);
    expect(el.textContent).toContain('الزاوية');
    expect(el.textContent).not.toContain('[');
  });
});
