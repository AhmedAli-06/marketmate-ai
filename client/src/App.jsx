import { MotionConfig } from 'framer-motion';
import { Navigate, Route, Routes } from 'react-router-dom';
import AppLayout from './components/layout/AppLayout.jsx';
import { useAuth } from './context/AuthContext.jsx';
import { PageSkeleton } from './components/ui/Skeleton.jsx';
import Login from './pages/Login.jsx';
import Register from './pages/Register.jsx';
import Onboarding from './pages/Onboarding.jsx';
import Dashboard from './pages/Dashboard.jsx';
import ContentStudio from './pages/ContentStudio.jsx';
import Planner from './pages/Planner.jsx';
import Campaigns from './pages/Campaigns.jsx';
import CampaignDetail from './pages/CampaignDetail.jsx';
import Customers from './pages/Customers.jsx';
import Analytics from './pages/Analytics.jsx';
import Products from './pages/Products.jsx';
import Profile from './pages/Profile.jsx';
import BusinessCase from './pages/BusinessCase.jsx';
import Simulator from './pages/Simulator.jsx';
import PosterStudio from './pages/PosterStudio.jsx';
import Digest from './pages/Digest.jsx';
import WhatsAppKit from './pages/WhatsAppKit.jsx';
import NotFound from './pages/NotFound.jsx';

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
      <Routes>
        <Route path="/" element={<Navigate to="/dashboard" replace />} />
        <Route path="/login" element={<PublicOnly><Login /></PublicOnly>} />
        <Route path="/register" element={<PublicOnly><Register /></PublicOnly>} />
        <Route path="/onboarding" element={<Protected><Onboarding /></Protected>} />

        <Route element={<Protected><AppShell /></Protected>}>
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
    </MotionConfig>
  );
}
