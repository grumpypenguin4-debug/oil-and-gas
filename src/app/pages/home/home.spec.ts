import { TestBed } from '@angular/core/testing';
import { provideRouter } from '@angular/router';
import { Home } from './home';

describe('Home', () => {
  it('shows the four departments and three news cards', async () => {
    await TestBed.configureTestingModule({
      imports: [Home],
      providers: [provideRouter([])],
    }).compileComponents();
    const fixture = TestBed.createComponent(Home);
    await fixture.whenStable();
    const el = fixture.nativeElement as HTMLElement;
    expect(el.querySelectorAll('app-department-card').length).toBe(4);
    expect(el.querySelectorAll('app-news-card').length).toBe(3);
    expect(el.querySelector('h1')?.textContent).toContain('قطاع الطاقة');
  });
});
