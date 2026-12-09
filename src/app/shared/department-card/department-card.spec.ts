import { TestBed } from '@angular/core/testing';
import { provideRouter } from '@angular/router';
import { Department } from '../../core/content';
import { DepartmentCard } from './department-card';

const base: Department = { id: 'x', name: 'قسم تجريبي', color: '#2C6379', text: 'وصف' };

describe('DepartmentCard', () => {
  async function render(department: Department) {
    await TestBed.configureTestingModule({
      imports: [DepartmentCard],
      providers: [provideRouter([])],
    }).compileComponents();
    const fixture = TestBed.createComponent(DepartmentCard);
    fixture.componentRef.setInput('department', department);
    await fixture.whenStable();
    return fixture.nativeElement as HTMLElement;
  }

  it('shows the "soon" badge for a department that is not active yet', async () => {
    const el = await render({ ...base, status: 'soon' });
    expect(el.querySelector('.badge')?.textContent?.trim()).toBe('قريباً');
    expect(el.querySelector('h3')?.textContent).not.toContain('قريباً');
  });

  it('shows no badge for an active department', async () => {
    const el = await render(base);
    expect(el.querySelector('.badge')).toBeNull();
  });
});
