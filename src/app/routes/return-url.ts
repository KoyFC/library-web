// Where to go after logging in. The value comes from the address bar, so only our own pages pass
export function getReturnUrl(value: unknown): string | undefined {
  if (typeof value !== 'string' || !value.startsWith('/')) return undefined;
  // "//host" leads to another site, and /auth would come back to the login
  if (value === '/' || value.startsWith('//') || value.startsWith('/auth')) return undefined;
  return value;
}
