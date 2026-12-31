import { absoluteUrl } from './site-config';

describe('absoluteUrl', () => {
  it('ends every page address with one slash and drops query and fragment', () => {
    const base = 'https://example.edu.ly';
    expect(absoluteUrl('/', base)).toBe('https://example.edu.ly/');
    expect(absoluteUrl('/about', `${base}/`)).toBe('https://example.edu.ly/about/');
    expect(absoluteUrl('/about?x=1#contact', base)).toBe('https://example.edu.ly/about/');
  });

  it('is empty until the site address is known', () => {
    expect(absoluteUrl('/about', '')).toBe('');
  });
});
