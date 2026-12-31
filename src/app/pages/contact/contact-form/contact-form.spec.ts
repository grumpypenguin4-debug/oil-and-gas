import { TestBed } from '@angular/core/testing';
import { provideRouter } from '@angular/router';
import { ContactForm } from './contact-form';
import { CONTACT_SENDER, ContactSender, sendToWeb3Forms } from './contact-sender';

async function setup(sender: ContactSender) {
  TestBed.configureTestingModule({
    imports: [ContactForm],
    providers: [provideRouter([]), { provide: CONTACT_SENDER, useValue: sender }],
  });
  const fixture = TestBed.createComponent(ContactForm);
  document.body.append(fixture.nativeElement);
  await fixture.whenStable();
  const el = fixture.nativeElement as HTMLElement;
  const fill = (values: Record<string, string>) => {
    for (const [name, value] of Object.entries(values)) {
      const input = el.querySelector<HTMLInputElement>(`#contact-${name}`)!;
      input.value = value;
      input.dispatchEvent(new Event('input'));
    }
  };
  const submit = async () => {
    el.querySelector('form')!.dispatchEvent(new Event('submit', { cancelable: true }));
    await fixture.whenStable();
  };
  return { el, fill, submit };
}

const VALID = { name: 'سالم', email: 'salem@example.com', message: 'متى يبدأ التسجيل؟' };

describe('ContactForm', () => {
  it('sends nothing until every field is valid, and focuses the first wrong one', async () => {
    const sender = vi.fn(async () => undefined);
    const { el, fill, submit } = await setup(sender);
    fill({ name: 'سالم', email: 'not-an-email' });
    await submit();
    expect(sender).not.toHaveBeenCalled();
    expect(document.activeElement?.id).toBe('contact-email');
    expect(el.querySelectorAll('[aria-invalid="true"]')).toHaveLength(2);
    expect(el.querySelector('#contact-email-error')?.textContent).toContain('name@example.com');
    fill({ email: VALID.email });
    await submit();
    expect(el.querySelector('#contact-email-error')).toBeNull();
  });

  it('sends the fields with the empty spam trap, then thanks the visitor', async () => {
    let sent: FormData | undefined;
    const { el, fill, submit } = await setup(async (data) => void (sent = data));
    fill(VALID);
    await submit();
    expect(sent?.get('email')).toBe(VALID.email);
    expect(sent?.get('message')).toBe(VALID.message);
    expect(sent?.has('access_key')).toBe(true);
    expect(sent?.has('botcheck')).toBe(false);
    expect(el.querySelector('form')).toBeNull();
    expect(el.querySelector('[role="status"]')?.textContent).toContain('وصلت رسالتك');
  });

  it('keeps the text and offers the email address when sending fails', async () => {
    const { el, fill, submit } = await setup(async () => {
      throw new Error('offline');
    });
    fill(VALID);
    await submit();
    expect(el.querySelector('[role="alert"] a')?.getAttribute('href')).toBe('mailto:zog@edu.ly');
    expect(el.querySelector<HTMLTextAreaElement>('#contact-message')?.value).toBe(VALID.message);
  });
});

describe('sendToWeb3Forms', () => {
  afterEach(() => vi.unstubAllGlobals());

  it('fails when the service does not confirm', async () => {
    vi.stubGlobal('fetch', async () => new Response('{"success":false}', { status: 200 }));
    await expect(sendToWeb3Forms(new FormData())).rejects.toThrow();
    vi.stubGlobal('fetch', async () => new Response('busy', { status: 429 }));
    await expect(sendToWeb3Forms(new FormData())).rejects.toThrow('429');
    vi.stubGlobal('fetch', async () => new Response('{"success":true}', { status: 200 }));
    await expect(sendToWeb3Forms(new FormData())).resolves.toBeUndefined();
  });
});
