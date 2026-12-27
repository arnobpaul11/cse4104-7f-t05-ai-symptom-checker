import test from 'node:test';
import assert from 'node:assert/strict';
import { validateRegister, validateLogin, validateProfile, validateDob, validatePassword, validateChatMessage } from '../src/utils/validators.js';

test('register: valid input passes', () => {
  assert.deepEqual(validateRegister({ full_name: 'Arnob Paul', email: 'a@b.co', password: 'StrongPass123', confirm: 'StrongPass123' }), {});
});
test('register: collects every error', () => {
  const e = validateRegister({ full_name: 'A', email: 'bad', password: 'short', confirm: 'x' });
  assert.deepEqual(Object.keys(e).sort(), ['confirm', 'email', 'full_name', 'password']);
});
test('password rules mirror backend (>=8, letter+number, <=72 bytes)', () => {
  assert.ok(validatePassword('abcdefgh'));          // no number
  assert.ok(validatePassword('12345678'));          // no letter
  assert.ok(validatePassword('a1'.repeat(40)));     // 80 bytes
  assert.equal(validatePassword('abcdefg1'), '');
  assert.ok(validatePassword('বাংলা12345678'.repeat(4))); // multibyte > 72 bytes
});
test('password confirmation mismatch', () => {
  assert.equal(validateRegister({ full_name: 'Ab', email: 'a@b.co', password: 'abcdefg1', confirm: 'abcdefg2' }).confirm, 'Passwords do not match');
});
test('login requires email and password', () => {
  assert.deepEqual(Object.keys(validateLogin({ email: '', password: '' })).sort(), ['email', 'password']);
  assert.deepEqual(validateLogin({ email: 'a@b.co', password: 'x' }), {});
});
test('date of birth rules', () => {
  const now = new Date('2026-12-12T00:00:00Z');
  assert.equal(validateDob('', now), '');
  assert.equal(validateDob('2002-03-14', now), '');
  assert.ok(validateDob('2024-02-31', now));   // not a real date
  assert.ok(validateDob('2027-01-01', now));   // future
  assert.ok(validateDob('1899-12-31', now));   // too old
  assert.ok(validateDob('14/03/2002', now));   // wrong format
});
test('profile: gender / language / text length', () => {
  const ok = { full_name: 'Ab', preferred_language: 'bn', date_of_birth: '', gender: 'prefer_not_to_say', allergies: '', existing_conditions: '', current_medications: '' };
  assert.deepEqual(validateProfile(ok), {});
  assert.ok(validateProfile({ ...ok, gender: 'robot' }).gender);
  assert.ok(validateProfile({ ...ok, preferred_language: 'fr' }).preferred_language);
  assert.ok(validateProfile({ ...ok, allergies: 'x'.repeat(2001) }).allergies);
  assert.deepEqual(validateProfile({ ...ok, allergies: 'x'.repeat(2000) }), {});
});
test('chat message validation', () => {
  assert.ok(validateChatMessage('   '));
  assert.ok(validateChatMessage('x'.repeat(2001)));
  assert.equal(validateChatMessage('I have a headache'), '');
});
