import { useEffect, useState } from 'react';
import { getProfile, updateProfile } from '../api/profile.js';
import { Alert, Button, ErrorState, Field, Skeleton, TextInput } from '../components/ui.jsx';
import { useAuth } from '../context/AuthContext.jsx';
import { useLang } from '../context/LangContext.jsx';
import { useToast } from '../context/ToastContext.jsx';
import { GENDERS, GENDER_LABELS, LANG_LABELS, LANGS, TEXT_MAX, validateProfile } from '../utils/validators.js';

const toForm = ({ user, health_profile: h }) => ({
  full_name: user.full_name || '', preferred_language: user.preferred_language || 'en',
  date_of_birth: h.date_of_birth || '', gender: h.gender || '',
  allergies: h.allergies || '', existing_conditions: h.existing_conditions || '', current_medications: h.current_medications || '',
});
const blankToNull = (v) => { const s = (v ?? '').trim(); return s === '' ? null : s; };

export default function Profile() {
  const toast = useToast(); const { patchUser } = useAuth(); const { setLang } = useLang();
  const [state, setState] = useState({ loading: true, error: null, account: null });
  const [form, setForm] = useState(null); const [saved, setSaved] = useState(null);
  const [errors, setErrors] = useState({}); const [formError, setFormError] = useState(''); const [saving, setSaving] = useState(false);

  const load = () => {
    setState({ loading: true, error: null, account: null });
    getProfile().then((p) => { const f = toForm(p); setForm(f); setSaved(f); setState({ loading: false, error: null, account: p.user }); })
      .catch((error) => setState({ loading: false, error, account: null }));
  };
  useEffect(load, []); // eslint-disable-line react-hooks/exhaustive-deps

  const set = (k) => (e) => { setForm((s) => ({ ...s, [k]: e.target.value })); if (errors[k]) setErrors((x) => ({ ...x, [k]: '' })); };
  const dirty = form && saved && JSON.stringify(form) !== JSON.stringify(saved);

  const submit = async (e) => {
    e.preventDefault(); setFormError('');
    const v = validateProfile(form); setErrors(v);
    if (Object.keys(v).length) return;
    setSaving(true);
    try {
      const res = await updateProfile({
        full_name: form.full_name.trim(), preferred_language: form.preferred_language,
        date_of_birth: blankToNull(form.date_of_birth), gender: blankToNull(form.gender),
        allergies: blankToNull(form.allergies), existing_conditions: blankToNull(form.existing_conditions), current_medications: blankToNull(form.current_medications),
      });
      const f = toForm(res); setForm(f); setSaved(f); setState((s) => ({ ...s, account: res.user }));
      patchUser({ full_name: res.user.full_name, preferred_language: res.user.preferred_language });
      toast.success('Profile saved.');
    } catch (err) {
      setErrors((x) => ({ ...x, ...(err.fieldErrors || {}) })); setFormError(err.message); toast.error('Profile was not saved.');
    } finally { setSaving(false); }
  };

  if (state.loading) return <div className="max-w-3xl space-y-4"><Skeleton className="h-8 w-48" />{[0, 1, 2, 3].map((i) => <Skeleton key={i} className="h-12" />)}</div>;
  if (state.error) return <ErrorState error={state.error} onRetry={load} />;

  return (
    <form onSubmit={submit} noValidate className="max-w-3xl space-y-5">
      <div><h1 className="text-2xl font-bold">My profile</h1><p className="text-sm text-slate-500">Your health details are private. They will be used to personalise guidance once AI is connected.</p></div>
      {formError && <Alert>{formError}</Alert>}

      <section className="card p-4 sm:p-5 space-y-4"><h2 className="font-semibold text-lg">Account</h2>
        <Field label="Full name" htmlFor="full_name" error={errors.full_name}><TextInput id="full_name" value={form.full_name} onChange={set('full_name')} error={errors.full_name} maxLength={100} autoComplete="name" /></Field>
        <Field label="Email" htmlFor="email" hint="Email cannot be changed here."><TextInput id="email" value={state.account.email} readOnly disabled /></Field>
        <Field label="Preferred language" htmlFor="preferred_language" error={errors.preferred_language}>
          <select id="preferred_language" className="input" value={form.preferred_language} onChange={(e) => { set('preferred_language')(e); }}>{LANGS.map((l) => <option key={l} value={l}>{LANG_LABELS[l]}</option>)}</select></Field>
      </section>

      <section className="card p-4 sm:p-5 space-y-4"><h2 className="font-semibold text-lg">Health profile <span className="text-sm font-normal text-slate-500">(optional)</span></h2>
        <div className="grid gap-4 sm:grid-cols-2">
          <Field label="Date of birth" htmlFor="date_of_birth" error={errors.date_of_birth}><TextInput id="date_of_birth" type="date" min="1900-01-01" max={new Date().toISOString().slice(0, 10)} value={form.date_of_birth} onChange={set('date_of_birth')} error={errors.date_of_birth} /></Field>
          <Field label="Gender" htmlFor="gender" error={errors.gender}><select id="gender" className="input" value={form.gender} onChange={set('gender')}><option value="">Not set</option>{GENDERS.map((g) => <option key={g} value={g}>{GENDER_LABELS[g]}</option>)}</select></Field>
        </div>
        {[['allergies', 'Allergies', 'For example: penicillin'], ['existing_conditions', 'Existing medical conditions', 'For example: asthma'], ['current_medications', 'Current medications', 'Names and doses, if you know them']].map(([k, label, ph]) => (
          <Field key={k} label={label} htmlFor={k} error={errors[k]}>
            <textarea id={k} rows={3} className={`input ${errors[k] ? 'input-error' : ''}`} value={form[k]} onChange={set(k)} placeholder={ph} aria-invalid={!!errors[k]} />
            <p className={`text-xs text-right mt-1 ${form[k].length > TEXT_MAX ? 'text-red-600' : 'text-slate-500'}`}>{form[k].length} / {TEXT_MAX}</p>
          </Field>
        ))}
      </section>

      <div className="flex flex-col-reverse sm:flex-row sm:items-center gap-3 sm:justify-end">
        {dirty && <span className="text-sm text-slate-500 sm:mr-auto">You have unsaved changes.</span>}
        <button type="button" className="btn-ghost" disabled={!dirty || saving} onClick={() => { setForm(saved); setErrors({}); setFormError(''); }}>Reset</button>
        <Button type="submit" loading={saving} disabled={!dirty}>{saving ? 'Saving...' : 'Save changes'}</Button>
      </div>
    </form>
  );
}
