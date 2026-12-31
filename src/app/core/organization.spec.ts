import { CONTACT } from './content';
import { organizationData } from './organization';

describe('organizationData', () => {
  it('describes the institute from the content files, with links only when the site address is known', () => {
    const data = organizationData('');
    expect(data['@type']).toBe('EducationalOrganization');
    expect(data['name']).toBe('معهد الزاوية العالي لعلوم وتقنيات النفط والغاز');
    expect(data['email']).toBe(CONTACT.email);
    expect(data['telephone']).toEqual(CONTACT.phones.map((p) => p.tel));
    expect(data['address']).toMatchObject({
      streetAddress: 'مدخل الزاوية الشرقي، الطريق الساحلي، نهاية جسر الترخيص',
      addressCountry: 'LY',
    });
    expect(data).not.toHaveProperty('url');
    expect(organizationData('https://example.edu.ly')['logo']).toBe('https://example.edu.ly/assets/logo.png');
  });
});
