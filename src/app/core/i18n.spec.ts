import { translate } from './i18n';

describe('translate', () => {
  it('returns the Arabic text for a known key', () => {
    expect(translate('nav.about')).toBe('عن المعهد');
  });

  it('returns the key when it is missing', () => {
    expect(translate('nav.missing')).toBe('nav.missing');
    expect(translate('a.b.c')).toBe('a.b.c');
  });
});
