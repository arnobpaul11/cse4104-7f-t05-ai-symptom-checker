import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { register } from '../api/auth.js';
import { Alert, Button, Field, PasswordInput, TextInput } from '../components/ui.jsx';
import { validateRegister } from '../utils/validators.js';

export default function Register() {
  const nav = useNavigate();
  const [f, setF] = useState({ full_name: '', email: '', password: '', confirm: '' });
  const [errors, setErrors] = useState({}); const [formError, setFormError] = useState(''); const [loading, setLoading] = useState(false);
  const set = (k) => (e) => { setF((s) => ({ ...s, [k]: e.target.value })); if (errors[k]) setErrors((x) => ({ ...x, [k]: '' })); };

  const submit = async (e) => {
    e.preventDefault(); setFormError('');
    const v = validateRegister(f); setErrors(v);
    if (Object.keys(v).length) return;
    setLoading(true);
    try {
      const user = await register(f);   // 201 {user_id, full_name, email, role}: NO token is issued, so the person must log in next
      nav('/login', { replace: true, state: { registered: true, email: user.email } });
    } catch (err) {
      const fe = err.fieldErrors || {};
      if (Object.keys(fe).length) setErrors((x) => ({ ...x, ...fe }));
      setFormError(err.code === 'EMAIL_EXISTS' ? 'An account with this email already exists. Try logging in instead.' : err.message);
      if (err.code === 'EMAIL_EXISTS') setErrors((x) => ({ ...x, email: 'This email is already registered' }));
    } finally { setLoading(false); }
  };

  return (
    <form onSubmit={submit} noValidate className="space-y-4">
      <div><h1 className="text-2xl font-bold">Create your account</h1><p className="text-sm text-slate-500 mt-1">It takes less than a minute.</p></div>
      {formError && <Alert>{formError}</Alert>}
      <Field label="Full name" htmlFor="full_name" error={errors.full_name}><TextInput id="full_name" autoComplete="name" value={f.full_name} onChange={set('full_name')} error={errors.full_name} placeholder="Your full name" maxLength={100} /></Field>
      <Field label="Email" htmlFor="email" error={errors.email}><TextInput id="email" type="email" autoComplete="email" value={f.email} onChange={set('email')} error={errors.email} placeholder="you@example.com" /></Field>
      <Field label="Password" htmlFor="password" error={errors.password} hint="At least 8 characters, with a letter and a number."><PasswordInput id="password" autoComplete="new-password" value={f.password} onChange={set('password')} error={errors.password} placeholder="Create a password" /></Field>
      <Field label="Confirm password" htmlFor="confirm" error={errors.confirm}><PasswordInput id="confirm" autoComplete="new-password" value={f.confirm} onChange={set('confirm')} error={errors.confirm} placeholder="Repeat the password" /></Field>
      <Button type="submit" loading={loading} className="w-full h-12">{loading ? 'Creating account...' : 'Create account'}</Button>
      <p className="text-sm">Already registered? <Link to="/login" className="font-semibold text-teal-700">Log in</Link></p>
      <p className="text-xs text-slate-500 border-t border-slate-300 pt-3">This tool gives information and guidance only. It is not a medical diagnosis.</p>
    </form>
  );
}
