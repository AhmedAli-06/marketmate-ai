import { Suspense, lazy } from 'react';
import { MotionConfig } from 'framer-motion';
import { Navigate, Route, Routes } from 'react-router-dom';
import AppLayout from './components/layout/AppLayout.jsx';
import { useAuth } from './context/AuthContext.jsx';
import { PageSkeleton } from './components/ui/Skeleton.jsx';
import Login from './pages/Login.jsx';
import Register from './pages/Register.jsx';

// Every workspace page is split into its own chunk: the first paint only
// downloads the shell plus the page the visitor actually opened.
const Onboarding = lazy(() => import('./pages/Onboarding.jsx'));
const Dashboard = lazy(() => import('./pages/Dashboard.jsx'));
const ContentStudio = lazy(() => import('./pages/ContentStudio.jsx'));
const Planner = lazy(() => import('./pages/Planner.jsx'));
const Campaigns = lazy(() => import('./pages/Campaigns.jsx'));
const CampaignDetail = lazy(() => import('./pages/CampaignDetail.jsx'));
const Customers = lazy(() => import('./pages/Customers.jsx'));
const Analytics = lazy(() => import('./pages/Analytics.jsx'));
const Products = lazy(() => import('./pages/Products.jsx'));
const Profile = lazy(() => import('./pages/Profile.jsx'));
const BusinessCase = lazy(() => import('./pages/BusinessCase.jsx'));
const Simulator = lazy(() => import('./pages/Simulator.jsx'));
const PosterStudio = lazy(() => import('./pages/PosterStudio.jsx'));
const Digest = lazy(() => import('./pages/Digest.jsx'));
const WhatsAppKit = lazy(() => import('./pages/WhatsAppKit.jsx'));
const NotFound = lazy(() => import('./pages/NotFound.jsx'));

function BootSkeleton() {
  return (
    <div className="mx-auto max-w-[1200px] px-4 py-10">
      <PageSkeleton />
    </div>
  );
}

function Protected({ children }) {
  const { user, loading } = useAuth();
  if (loading) return <BootSkeleton />;
  if (!user) return <Navigate to="/login" replace />;
  return children;
}

function AppShell() {
  const { business, loading } = useAuth();
  if (loading) return <BootSkeleton />;
  if (!business) return <Navigate to="/onboarding" replace />;
  return <AppLayout />;
}

function PublicOnly({ children }) {
  const { user, business, loading } = useAuth();
  if (loading) return <BootSkeleton />;
  if (user) return <Navigate to={business ? '/dashboard' : '/onboarding'} replace />;
  return children;
}

export default function App() {
  return (
    <MotionConfig reducedMotion="user">
      <Suspense fallback={<BootSkeleton />}>
        <Routes>
          <Route path="/" element={<Navigate to="/dashboard" replace />} />
          <Route
            path="/login"
            element={
              <PublicOnly>
                <Login />
              </PublicOnly>
            }
          />
          <Route
            path="/register"
            element={
              <PublicOnly>
                <Register />
              </PublicOnly>
            }
          />
          <Route
            path="/onboarding"
            element={
              <Protected>
                <Onboarding />
              </Protected>
            }
          />

          <Route
            element={
              <Protected>
                <AppShell />
              </Protected>
            }
          >
            <Route path="/dashboard" element={<Dashboard />} />
            <Route path="/content" element={<ContentStudio />} />
            <Route path="/planner" element={<Planner />} />
            <Route path="/campaigns" element={<Campaigns />} />
            <Route path="/campaigns/:id" element={<CampaignDetail />} />
            <Route path="/customers" element={<Customers />} />
            <Route path="/analytics" element={<Analytics />} />
            <Route path="/products" element={<Products />} />
            <Route path="/profile" element={<Profile />} />
            <Route path="/business" element={<BusinessCase />} />
            <Route path="/simulator" element={<Simulator />} />
            <Route path="/poster" element={<PosterStudio />} />
            <Route path="/digest" element={<Digest />} />
            <Route path="/whatsapp" element={<WhatsAppKit />} />
          </Route>

          <Route path="*" element={<NotFound />} />
        </Routes>
      </Suspense>
    </MotionConfig>
  );
}
