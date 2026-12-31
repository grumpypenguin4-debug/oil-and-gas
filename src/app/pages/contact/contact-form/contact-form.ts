import {
  ChangeDetectionStrategy,
  Component,
  ElementRef,
  Injector,
  afterNextRender,
  inject,
  signal,
} from '@angular/core';
import { RouterLink } from '@angular/router';
import { CONTACT } from '../../../core/content';
import { TranslatePipe } from '../../../core/i18n';
import { SITE } from '../../../core/site-config';
import { CONTACT_ENDPOINT, CONTACT_SENDER } from './contact-sender';

type FieldName = 'name' | 'email' | 'message';
type FieldError = 'required' | 'invalidEmail';

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

function check(name: FieldName, value: string): FieldError | undefined {
  if (!value.trim()) return 'required';
  return name === 'email' && !EMAIL_RE.test(value.trim()) ? 'invalidEmail' : undefined;
}

/** نموذج رسالة إلى بريد المعهد عبر Web3Forms. بلا @angular/forms كبقية نماذج الموقع. */
@Component({
  selector: 'app-contact-form',
  imports: [RouterLink, TranslatePipe],
  changeDetection: ChangeDetectionStrategy.OnPush,
  styleUrl: './contact-form.scss',
  templateUrl: './contact-form.html',
})
export class ContactForm {
  private readonly send = inject(CONTACT_SENDER);
  private readonly host = inject<ElementRef<HTMLElement>>(ElementRef);
  private readonly injector = inject(Injector);

  protected readonly endpoint = CONTACT_ENDPOINT;
  protected readonly accessKey = SITE.contactFormKey;
  protected readonly contact = CONTACT;
  protected readonly fields: readonly { name: FieldName; type: string; autocomplete: 'name' | 'email' | 'off' }[] = [
    { name: 'name', type: 'text', autocomplete: 'name' },
    { name: 'email', type: 'email', autocomplete: 'email' },
    { name: 'message', type: 'text', autocomplete: 'off' },
  ];
  protected readonly errors = signal<Partial<Record<FieldName, FieldError>>>({});
  protected readonly state = signal<'idle' | 'sending' | 'sent' | 'failed'>('idle');

  /** يزيل رسالة الخطأ فور تصحيح الحقل، ولا يُظهر خطأ جديداً أثناء الكتابة. */
  protected recheck(name: FieldName, event: Event): void {
    if (!this.errors()[name]) return;
    const error = check(name, (event.target as HTMLInputElement | HTMLTextAreaElement).value);
    this.errors.update((e) => ({ ...e, [name]: error }));
  }

  protected async submit(event: Event): Promise<void> {
    event.preventDefault();
    if (this.state() === 'sending') return;
    const data = new FormData(event.target as HTMLFormElement);
    const errors: Partial<Record<FieldName, FieldError>> = {};
    for (const { name } of this.fields) {
      const error = check(name, String(data.get(name) ?? ''));
      if (error) errors[name] = error;
    }
    this.errors.set(errors);
    const firstInvalid = this.fields.find((f) => errors[f.name]);
    if (firstInvalid) {
      this.focus(`#contact-${firstInvalid.name}`);
      return;
    }
    this.state.set('sending');
    try {
      await this.send(data);
      this.state.set('sent');
      afterNextRender(() => this.focus('.sent'), { injector: this.injector });
    } catch {
      this.state.set('failed');
    }
  }

  private focus(selector: string): void {
    this.host.nativeElement.querySelector<HTMLElement>(selector)?.focus();
  }
}
