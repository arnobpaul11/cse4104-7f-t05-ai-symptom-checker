import { useState } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { Button, Alert, Field, PasswordInput, TextInput } from '../components/ui.jsx';
import { useAuth } from '../context/AuthContext.jsx';
import { useToast } from '../context/ToastContext.jsx';
import { validateLogin } from '../utils/validators.js';

export default function Login() {
  const { signIn, notice, clearNotice } = useAuth(); const nav = useNavigate(); const loc = useLocation(); const toast = useToast();
  const registered = !!loc.state?.registered;
  const [f, setF] = useState({ email: loc.state?.email || '', password: '' });
  const [errors, setErrors] = useState({}); const [formError, setFormError] = useState(''); const [loading, setLoading] = useState(false);
  const set = (k) => (e) => { setF((s) => ({ ...s, [k]: e.target.value })); if (errors[k]) setErrors((x) => ({ ...x, [k]: '' })); };

  const submit = async (e) => {
    e.preventDefault(); setFormError(''); clearNotice();
    const v = validateLogin(f); setErrors(v);
    if (Object.keys(v).length) return;
    setLoading(true);
    try {
      const user = await signIn(f);
      toast.success(`Welcome, ${user.full_name}`);
      const from = loc.state?.from;
      // Admins always land on /admin; users return to the page they wanted (never an admin page).
      nav(user.role === 'ADMIN' ? '/admin' : (from && !from.startsWith('/admin') ? from : '/dashboard'), { replace: true });
    } catch (err) {
      setErrors((x) => ({ ...x, ...(err.fieldErrors || {}) }));
      setFormError(err.message); setLoading(false);
    }
  };

  return (
    <form onSubmit={submit} noValidate className="space-y-4">
      <div><h1 className="text-2xl font-bold">Log in</h1><p className="text-sm text-slate-500 mt-1">Use the email you registered with.</p></div>
      {registered && <Alert tone="green">Account created. Please log in to continue.</Alert>}
      {notice && <Alert tone="amber">{notice}</Alert>}
      {formError && <Alert>{formError}</Alert>}
      <Field label="Email" htmlFor="email" error={errors.email}><TextInput id="email" type="email" autoComplete="email" value={f.email} onChange={set('email')} error={errors.email} placeholder="you@example.com" /></Field>
      <Field label="Password" htmlFor="password" error={errors.password}><PasswordInput id="password" autoComplete="current-password" value={f.password} onChange={set('password')} error={errors.password} placeholder="Enter your password" /></Field>
      <Button type="submit" loading={loading} className="w-full h-12">{loading ? 'Logging in...' : 'Log in'}</Button>
      <p className="text-sm">New here? <Link to="/register" className="font-semibold text-teal-700">Create an account</Link></p>
      <p className="text-xs text-slate-500 border-t border-slate-300 pt-3">Admins use the same login and are redirected to the admin dashboard.</p>
    </form>
  );
}
