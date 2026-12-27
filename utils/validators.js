// Client-side mirror of backend/src/validators/schemas.js (zod). Each validator returns an error string or ''.
// The server stays the source of truth: its messages are shown if something slips through.
export const LANGS = ['bn', 'en'];
export const GENDERS = ['male', 'female', 'other', 'prefer_not_to_say'];
export const GENDER_LABELS = { male: 'Male', female: 'Female', other: 'Other', prefer_not_to_say: 'Prefer not to say' };
export const LANG_LABELS = { en: 'English', bn: 'বাংলা (Bangla)' };
export const TEXT_MAX = 2000;

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
const byteLength = (s) => new TextEncoder().encode(s).length;

export function validateFullName(v) {
  const s = (v ?? '').trim();
  if (!s) return 'Full name is required';
  if (s.length < 2) return 'Full name must be at least 2 characters';
  if (s.length > 100) return 'Full name must be at most 100 characters';
  return '';
}
export function validateEmail(v) {
  const s = (v ?? '').trim();
  if (!s) return 'Email is required';
  if (s.length > 150) return 'Email must be at most 150 characters';
  if (!EMAIL_RE.test(s)) return 'Email format is invalid';
  return '';
}
export function validatePassword(v) {
  const s = v ?? '';
  if (!s) return 'Password is required';
  if (s.length < 8) return 'Password must be at least 8 characters';
  if (byteLength(s) > 72) return 'Password must be at most 72 bytes';
  if (!/[A-Za-z]/.test(s) || !/\d/.test(s)) return 'Password must contain at least one letter and one number';
  return '';
}
export function validateLoginPassword(v) {
  if (!v) return 'Password is required';
  if (v.length > 200) return 'Password is too long';
  return '';
}
export function validateConfirm(password, confirm) {
  if (!confirm) return 'Please confirm your password';
  return password === confirm ? '' : 'Passwords do not match';
}
export function validateDob(v, now = new Date()) {
  if (!v) return ''; // optional
  if (!/^\d{4}-\d{2}-\d{2}$/.test(v)) return 'Use the format YYYY-MM-DD';
  const d = new Date(`${v}T00:00:00Z`);
  if (Number.isNaN(d.getTime()) || d.toISOString().slice(0, 10) !== v) return 'This is not a real calendar date';
  if (v > now.toISOString().slice(0, 10)) return 'Date of birth cannot be in the future';
  if (v < '1900-01-01') return 'Date of birth is too far in the past';
  return '';
}
export function validateGender(v) { return !v || GENDERS.includes(v) ? '' : `Gender must be one of: ${GENDERS.join(', ')}`; }
export function validateLang(v) { return LANGS.includes(v) ? '' : 'Language must be bn or en'; }
export function validateLongText(label) {
  return (v) => ((v ?? '').trim().length > TEXT_MAX ? `${label} must be at most ${TEXT_MAX} characters` : '');
}

export function validateRegister({ full_name, email, password, confirm }) {
  const errors = {
    full_name: validateFullName(full_name), email: validateEmail(email),
    password: validatePassword(password), confirm: validateConfirm(password, confirm),
  };
  return prune(errors);
}
export function validateLogin({ email, password }) {
  return prune({ email: validateEmail(email), password: validateLoginPassword(password) });
}
export function validateProfile(f) {
  return prune({
    full_name: validateFullName(f.full_name), preferred_language: validateLang(f.preferred_language),
    date_of_birth: validateDob(f.date_of_birth), gender: validateGender(f.gender),
    allergies: validateLongText('Allergies')(f.allergies),
    existing_conditions: validateLongText('Existing conditions')(f.existing_conditions),
    current_medications: validateLongText('Current medications')(f.current_medications),
  });
}
export function validateChatMessage(v) {
  const s = (v ?? '').trim();
  if (!s) return 'Please type your symptoms first';
  if (s.length > 2000) return 'Message must be at most 2000 characters';
  return '';
}
function prune(o) { return Object.fromEntries(Object.entries(o).filter(([, m]) => m)); }
