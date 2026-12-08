import { TestBed } from '@angular/core/testing';
import { Meta } from '@angular/platform-browser';
import { provideRouter } from '@angular/router';
import { Components } from './components';

describe('Components page', () => {
  async function create() {
    await TestBed.configureTestingModule({
      imports: [Components],
      providers: [provideRouter([])],
    }).compileComponents();
    const fixture = TestBed.createComponent(Components);
    await fixture.whenStable();
    return fixture;
  }

  it('shows 12 colour swatches, 4 department cards, 1 news card and 3 button styles', async () => {
    const fixture = await create();
    const el = fixture.nativeElement as HTMLElement;
    expect(el.querySelectorAll('.swatch').length).toBe(12);
    expect(el.querySelectorAll('app-department-card').length).toBe(4);
    expect(el.querySelectorAll('app-news-card').length).toBe(1);
    for (const cls of ['btn--primary', 'btn--dark', 'btn--outline']) {
      expect(el.querySelector('.' + cls)).toBeTruthy();
    }
  });

  it('asks search engines not to index the page, and removes the tag on destroy', async () => {
    const fixture = await create();
    const meta = TestBed.inject(Meta);
    expect(meta.getTag('name="robots"')?.getAttribute('content')).toBe('noindex');
    fixture.destroy();
    expect(meta.getTag('name="robots"')).toBeNull();
  });
});
