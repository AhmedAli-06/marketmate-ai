import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { AlertCircle, ArrowRight } from 'lucide-react';
import AuthShell from '../components/layout/AuthShell.jsx';
import Button from '../components/ui/Button.jsx';
import { Field, Input } from '../components/ui/Fields.jsx';
import { useAuth } from '../context/AuthContext.jsx';

export default function Register() {
  const [form, setForm] = useState({ name: '', email: '', password: '' });
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);
  const { register } = useAuth();
  const navigate = useNavigate();

  const submit = async (event) => {
    event.preventDefault();
    setError('');
    setLoading(true);
    try {
      await register(form);
      navigate('/onboarding');
    } catch (requestError) {
      setError(requestError.message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <AuthShell>
      <div className="mb-6">
        <p className="font-mono text-micro font-medium uppercase tracking-[0.08em] text-ink-3">Get started</p>
        <h1 className="mt-1 text-h1 font-semibold text-ink">Create your workspace</h1>
        <p className="mt-1 text-body text-ink-2">Set up your business profile in two minutes.</p>
      </div>

      <form onSubmit={submit} className="space-y-4">
        <Field label="Your name">
          {(id) => (
            <Input
              id={id}
              required
              autoComplete="name"
              value={form.name}
              onChange={(event) => setForm({ ...form, name: event.target.value })}
              placeholder="Aarti Sharma"
            />
          )}
        </Field>
        <Field label="Email">
          {(id) => (
            <Input
              id={id}
              type="email"
              required
              autoComplete="email"
              value={form.email}
              onChange={(event) => setForm({ ...form, email: event.target.value })}
              placeholder="you@yourbusiness.com"
            />
          )}
        </Field>
        <Field label="Password" helper="Minimum 6 characters.">
          {(id) => (
            <Input
              id={id}
              type="password"
              required
              minLength={6}
              autoComplete="new-password"
              value={form.password}
              onChange={(event) => setForm({ ...form, password: event.target.value })}
              placeholder="Choose a password"
            />
          )}
        </Field>

        {error && (
          <div
            className="flex items-start gap-2 rounded-sm border border-bad/30 bg-bad-soft px-3 py-2.5 text-small text-bad"
            role="alert"
          >
            <AlertCircle size={16} className="mt-0.5 shrink-0" />
            {error}
          </div>
        )}

        <Button type="submit" size="lg" className="w-full" loading={loading}>
          Create account <ArrowRight size={16} />
        </Button>
      </form>

      <p className="mt-6 text-center text-small text-ink-2">
        Already have an account?{' '}
        <Link to="/login" className="font-medium text-ink underline underline-offset-4 hover:text-accent-text">
          Sign in
        </Link>
      </p>
    </AuthShell>
  );
}
