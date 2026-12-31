import { Type } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { provideRouter } from '@angular/router';
import { AboutPage } from '../pages/about/about';
import { AdmissionPage } from '../pages/admission/admission';
import { ContactPage } from '../pages/contact/contact';
import { DepartmentPage } from '../pages/department/department';
import { QualityPage } from '../pages/quality/quality';
import { ABOUT, ADMISSION, CONTACT, DEPARTMENTS, QUALITY } from './content';

/** يملأ حقولاً اختيارية في ملف محتوى طوال الاختبار، ثم يعيدها كما كانت. */
const undo: (() => void)[] = [];
function fill<T extends object>(target: T, values: Partial<T>): void {
  const before = { ...target };
  undo.push(() => {
    for (const key of Object.keys(values)) delete target[key as keyof T];
    Object.assign(target, before);
  });
  Object.assign(target, values);
}
const empty = () => {
  fill(CONTACT, { hours: [], mapUrl: '', social: [] });
  fill(ADMISSION, { dates: [] });
  fill(ABOUT, { goals: [], dean: { name: '', paragraphs: [] }, structure: [] });
  fill(DEPARTMENTS[0], { head: '', careers: [] });
};

async function render(page: Type<unknown>): Promise<HTMLElement> {
  TestBed.configureTestingModule({ imports: [page], providers: [provideRouter([])] });
  const fixture = TestBed.createComponent(page);
  await fixture.whenStable();
  return fixture.nativeElement as HTMLElement;
}
const headings = (el: HTMLElement) => Array.from(el.querySelectorAll('h2')).map((h) => h.textContent?.trim());

describe('content that waits for the institute', () => {
  beforeEach(empty);
  afterEach(() => {
    while (undo.length) undo.pop()!();
  });

  it('contact: hours, map and social links appear once filled', async () => {
    expect((await render(ContactPage)).querySelectorAll('.fact')).toHaveLength(3);
    TestBed.resetTestingModule();
    fill(CONTACT, {
      hours: ['الأحد إلى الخميس'],
      mapUrl: 'https://maps.example/x',
      social: [{ label: 'فيسبوك', url: 'https://facebook.example/x' }],
    });
    const el = await render(ContactPage);
    expect(el.querySelectorAll('.fact')).toHaveLength(5);
    expect(el.textContent).toContain('الأحد إلى الخميس');
    expect(el.querySelector('a[href="https://maps.example/x"]')).toBeTruthy();
    expect(el.querySelector('a[href="https://facebook.example/x"]')?.textContent).toContain('فيسبوك');
  });

  it('admission: the dates section appears once filled', async () => {
    expect(headings(await render(AdmissionPage))).not.toContain('مواعيد التسجيل');
    TestBed.resetTestingModule();
    fill(ADMISSION, { dates: [{ label: 'بدء التسجيل', value: '1 سبتمبر' }] });
    const el = await render(AdmissionPage);
    expect(headings(el)).toContain('مواعيد التسجيل');
    expect(el.textContent).toContain('1 سبتمبر');
  });

  it('about: goals, dean message and structure appear once filled', async () => {
    const titles = ['أهداف المعهد', 'كلمة العميد', 'الهيكل الإداري'];
    const before = headings(await render(AboutPage));
    for (const t of titles) expect(before).not.toContain(t);
    TestBed.resetTestingModule();
    fill(ABOUT, {
      goals: ['هدف'],
      dean: { name: 'اسم العميد', paragraphs: ['نص الكلمة'] },
      structure: [{ role: 'العميد', name: 'اسم العميد' }],
    });
    const el = await render(AboutPage);
    for (const t of titles) expect(headings(el)).toContain(t);
    expect(el.textContent).toContain('نص الكلمة');
  });

  it('department: head and careers appear once filled', async () => {
    expect(headings(await render(DepartmentPage))).not.toContain('مجالات العمل بعد التخرج');
    TestBed.resetTestingModule();
    fill(DEPARTMENTS[0], { head: 'اسم الرئيس', careers: ['مجال أول'] });
    const el = await render(DepartmentPage);
    expect(headings(el)).toContain('مجالات العمل بعد التخرج');
    expect(el.textContent).toContain('رئيس القسم: اسم الرئيس');
  });

  it('quality: shows its sections', async () => {
    fill(QUALITY, { lead: 'تمهيد', sections: [{ title: 'مكتب الجودة', paragraphs: ['نص'] }] });
    const el = await render(QualityPage);
    expect(el.querySelector('h1')?.textContent).toBe('الجودة وضمان الجودة');
    expect(headings(el)).toEqual(['مكتب الجودة']);
  });
});
