import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { AlertCircle, ArrowRight } from 'lucide-react';
import AuthShell from '../components/layout/AuthShell.jsx';
import Button from '../components/ui/Button.jsx';
import { Field, Input } from '../components/ui/Fields.jsx';
import { useAuth } from '../context/AuthContext.jsx';

export default function Login() {
  const [form, setForm] = useState({ email: '', password: '' });
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);
  const { login } = useAuth();
  const navigate = useNavigate();

  const submit = async (event) => {
    event.preventDefault();
    setError('');
    setLoading(true);
    try {
      const data = await login(form);
      navigate(data.business ? '/dashboard' : '/onboarding');
    } catch (requestError) {
      setError(requestError.message);
    } finally {
      setLoading(false);
    }
  };

  const fillDemo = () => setForm({ email: 'demo@marketmate.ai', password: 'Demo@1234' });

  return (
    <AuthShell>
      <div className="mb-6">
        <p className="font-mono text-micro font-medium uppercase tracking-[0.08em] text-ink-3">Sign in</p>
        <h1 className="mt-1 text-h1 font-semibold text-ink">Welcome back</h1>
        <p className="mt-1 text-body text-ink-2">Sign in to open your marketing workspace.</p>
      </div>

      <form onSubmit={submit} className="space-y-4">
        <Field label="Email">
          {(id) => (
            <Input
              id={id}
              type="email"
              autoComplete="email"
              required
              value={form.email}
              onChange={(event) => setForm({ ...form, email: event.target.value })}
              placeholder="you@yourbusiness.com"
            />
          )}
        </Field>
        <Field label="Password">
          {(id) => (
            <Input
              id={id}
              type="password"
              autoComplete="current-password"
              required
              value={form.password}
              onChange={(event) => setForm({ ...form, password: event.target.value })}
              placeholder="Your password"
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
          Sign in <ArrowRight size={16} />
        </Button>
      </form>

      <div className="mt-4 flex items-center justify-between rounded-sm border border-line bg-surface-2/60 px-3 py-2.5 text-small">
        <div className="min-w-0">
          <p className="font-mono text-[10px] uppercase tracking-wider text-ink-3">Demo workspace</p>
          <p className="truncate font-mono text-micro text-ink-2">demo@marketmate.ai</p>
        </div>
        <Button variant="secondary" size="sm" onClick={fillDemo} type="button">
          Autofill
        </Button>
      </div>

      <p className="mt-6 text-center text-small text-ink-2">
        New to MarketMate?{' '}
        <Link to="/register" className="font-medium text-ink underline underline-offset-4 hover:text-accent-text">
          Create an account
        </Link>
      </p>
    </AuthShell>
  );
}
