import { getReturnUrl } from './return-url';

describe('getReturnUrl', () => {
  it('keeps a page of the web, with its query', () => {
    expect(getReturnUrl('/catalog?search=dune')).toBe('/catalog?search=dune');
  });

  it('drops other sites and the login pages', () => {
    for (const value of ['https://evil.com', '//evil.com', '/auth/login', '/', '', null]) {
      expect(getReturnUrl(value)).toBeUndefined();
    }
  });
});
