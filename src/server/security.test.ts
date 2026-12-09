import test from 'node:test';
import assert from 'node:assert/strict';
import {
  canonicalizeEmail,
  hashPassword,
  signSessionToken,
  validateExternalProviderUrl,
  verifyPassword,
  verifySessionToken,
} from './security';

test('hashPassword and verifyPassword work safely with scrypt', () => {
  const hash = hashPassword('StrongPass!2026');
  assert.ok(hash.includes(':'));
  assert.equal(verifyPassword('StrongPass!2026', hash), true);
  assert.equal(verifyPassword('WrongPass', hash), false);
});

test('canonicalizeEmail prevents gmail dot and plus alias referral abuse', () => {
  assert.equal(canonicalizeEmail('John.Doe+ref1@gmail.com'), 'johndoe@gmail.com');
  assert.equal(canonicalizeEmail('User+promo@outlook.com'), 'user@outlook.com');
});

test('validateExternalProviderUrl blocks SSRF private/loopback hosts and allows public https', () => {
  assert.equal(validateExternalProviderUrl('http://localhost:3000/api').valid, false);
  assert.equal(validateExternalProviderUrl('http://127.0.0.1/api').valid, false);
  assert.equal(validateExternalProviderUrl('http://169.254.169.254/latest').valid, false);
  assert.equal(validateExternalProviderUrl('http://192.168.1.10/api').valid, false);
  assert.equal(validateExternalProviderUrl('ftp://provider.com/api').valid, false);
  assert.equal(validateExternalProviderUrl('https://smm-provider.example.com/api/v2').valid, true);
});

test('signSessionToken and verifySessionToken reject tampered or expired tokens', () => {
  const secret = 'test-secret-key';
  const token = signSessionToken({ uid: 7, role: 'admin', exp: Date.now() + 60000 }, secret);
  const parsed = verifySessionToken(token, secret);
  assert.equal(parsed?.uid, 7);
  assert.equal(parsed?.role, 'admin');
  assert.equal(verifySessionToken(token + 'x', secret), null);
  assert.equal(
    verifySessionToken(
      signSessionToken({ uid: 7, role: 'user', exp: Date.now() - 1000 }, secret),
      secret
    ),
    null
  );
});
