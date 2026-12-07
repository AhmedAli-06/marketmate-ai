import { Navigate, useNavigate } from 'react-router-dom';
import Logo from '../components/layout/Logo.jsx';
import BusinessForm from '../components/BusinessForm.jsx';
import { useAuth } from '../context/AuthContext.jsx';
import Button from '../components/ui/Button.jsx';

export default function Onboarding() {
  const { user, business, logout } = useAuth();
  const navigate = useNavigate();

  if (!user) return <Navigate to="/login" replace />;
  if (business) return <Navigate to="/dashboard" replace />;

  return (
    <div className="min-h-screen bg-paper">
      <header className="border-b border-line bg-surface/80 backdrop-blur">
        <div className="mx-auto flex h-16 max-w-3xl items-center justify-between px-4 sm:px-6">
          <Logo />
          <div className="flex items-center gap-3">
            <span className="hidden text-small text-ink-3 sm:block">{user.email}</span>
            <Button
              variant="ghost"
              size="sm"
              onClick={() => {
                logout();
                navigate('/login');
              }}
            >
              Sign out
            </Button>
          </div>
        </div>
      </header>

      <main className="mx-auto max-w-3xl px-4 py-8 pb-16 sm:px-6">
        <p className="text-micro font-semibold uppercase tracking-wide text-accent-text">One last step</p>
        <h1 className="mt-1 text-h1 text-ink">Tell us about your business</h1>
        <p className="mt-1.5 max-w-xl text-body text-ink-2">
          Takes about two minutes. MarketMate uses this to write in your voice, pick the right occasions and keep offers
          inside your margins.
        </p>
        <div className="mt-6">
          <BusinessForm mode="onboarding" />
        </div>
      </main>
    </div>
  );
}
