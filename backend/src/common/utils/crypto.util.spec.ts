import { randomToken, sha256 } from './crypto.util';

describe('crypto.util', () => {
  it('should return a 64-char hex digest when hashing', () => {
    expect(sha256('abc')).toBe('ba7816bf8f01cfea414140de5dae2223b00361a396177a9cb410ff61f20015ad');
  });

  it('should produce a different URL-safe token on every call', () => {
    const a = randomToken();
    const b = randomToken();

    expect(a).not.toBe(b);
    expect(a).toMatch(/^[A-Za-z0-9_-]{43}$/);
  });
});
