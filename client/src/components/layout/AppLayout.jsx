import { useState } from 'react';
import { NavLink, Outlet, useLocation, useNavigate } from 'react-router-dom';
import { motion } from 'framer-motion';
import {
  BarChart3,
  Briefcase,
  Calculator,
  ChevronLeft,
  ChevronRight,
  FileText,
  Image as ImageIcon,
  LayoutDashboard,
  LogOut,
  Megaphone,
  Menu,
  MessageCircle,
  Moon,
  Package,
  PenLine,
  Plus,
  Store,
  Sun,
  Users,
} from 'lucide-react';
import clsx from 'clsx';
import Logo from './Logo.jsx';
import CoachPanel from './CoachPanel.jsx';
import Modal from '../ui/Modal.jsx';
import Button from '../ui/Button.jsx';
import { useAuth } from '../../context/AuthContext.jsx';
import { useTheme } from '../../hooks/useTheme.js';

const MAIN_NAV = [
  { to: '/dashboard', label: 'Overview', icon: LayoutDashboard },
  { to: '/products', label: 'Products', icon: Package },
  { to: '/content', label: 'Content Studio', icon: PenLine },
  { to: '/campaigns', label: 'Campaigns', icon: Megaphone },
  { to: '/customers', label: 'Customers', icon: Users },
  { to: '/analytics', label: 'Analytics', icon: BarChart3 },
];

const MORE_NAV = [
  { to: '/poster', label: 'Poster Studio', icon: ImageIcon },
  { to: '/whatsapp', label: 'WhatsApp kit', icon: MessageCircle },
  { to: '/simulator', label: 'Offer Simulator', icon: Calculator },
  { to: '/digest', label: 'Weekly digest', icon: FileText },
  { to: '/business', label: 'Business case', icon: Briefcase },
  { to: '/profile', label: 'Settings', icon: Store },
];

const ALL_NAV = [...MAIN_NAV, ...MORE_NAV, { to: '/planner', label: 'Campaign Planner' }];

function NavItem({ item, collapsed, onNavigate }) {
  const Icon = item.icon;
  return (
    <NavLink
      to={item.to}
      onClick={onNavigate}
      title={collapsed ? item.label : undefined}
      className={({ isActive }) =>
        clsx(
          'relative flex min-h-[38px] items-center gap-2.5 rounded-sm px-2.5 text-small font-medium transition-colors duration-150',
          collapsed && 'justify-center px-0',
          isActive ? 'bg-surface-2 text-ink font-semibold' : 'text-ink-2 hover:bg-surface-2/60 hover:text-ink'
        )
      }
    >
      {({ isActive }) => (
        <>
          {isActive && (
            <motion.span
              layoutId="rail-active-bar"
              transition={{ type: 'spring', stiffness: 450, damping: 35 }}
              className="absolute left-0 top-2 h-4 w-[2.5px] rounded-r-full bg-accent"
              aria-hidden="true"
            />
          )}
          <Icon
            size={17}
            strokeWidth={isActive ? 2 : 1.75}
            className={clsx('shrink-0', isActive ? 'text-ink' : 'text-ink-3')}
            aria-hidden="true"
          />
          {!collapsed && <span className="truncate">{item.label}</span>}
        </>
      )}
    </NavLink>
  );
}

export default function AppLayout() {
  const [collapsed, setCollapsed] = useState(() => localStorage.getItem('mm-rail') === 'collapsed');
  const [moreOpen, setMoreOpen] = useState(false);
  const { user, business, logout } = useAuth();
  const { theme, toggle } = useTheme();
  const navigate = useNavigate();
  const location = useLocation();
  const initials = (user?.name || 'M')
    .split(' ')
    .map((part) => part[0])
    .slice(0, 2)
    .join('')
    .toUpperCase();

  const currentTitle =
    ALL_NAV.find((item) => location.pathname === item.to || location.pathname.startsWith(`${item.to}/`))?.label ||
    'Workspace';

  const toggleRail = () => {
    setCollapsed((current) => {
      localStorage.setItem('mm-rail', current ? 'expanded' : 'collapsed');
      return !current;
    });
  };

  const signOut = () => {
    logout();
    navigate('/login');
  };

  return (
    <div className="min-h-screen bg-paper">
      <a href="#main-content" className="skip-link">
        Skip to main content
      </a>
      <aside
        className={clsx(
          'fixed inset-y-0 left-0 z-40 hidden flex-col border-r border-line bg-surface transition-[width] duration-200 ease-calm lg:flex',
          collapsed ? 'w-[68px]' : 'w-[232px]'
        )}
      >
        <div className={clsx('flex h-14 items-center border-b border-line px-4', collapsed && 'justify-center px-0')}>
          <Logo compact={collapsed} />
        </div>

        <nav className="no-scrollbar flex-1 space-y-0.5 overflow-y-auto px-2.5 py-3" aria-label="Main navigation">
          {!collapsed && (
            <p className="px-2.5 pb-1.5 pt-1 font-mono text-[10px] font-medium uppercase tracking-[0.08em] text-ink-3">
              Workspace
            </p>
          )}
          {MAIN_NAV.map((item) => (
            <NavItem key={item.to} item={item} collapsed={collapsed} />
          ))}
          <div className="my-3 border-t border-line" />
          {!collapsed && (
            <p className="px-2.5 pb-1.5 pt-1 font-mono text-[10px] font-medium uppercase tracking-[0.08em] text-ink-3">
              Tools
            </p>
          )}
          {MORE_NAV.map((item) => (
            <NavItem key={item.to} item={item} collapsed={collapsed} />
          ))}
        </nav>

        <div className="border-t border-line p-2.5">
          <button
            type="button"
            onClick={toggleRail}
            className={clsx(
              'flex min-h-[36px] w-full items-center gap-2 rounded-sm px-2.5 text-small text-ink-3 transition hover:bg-surface-2 hover:text-ink',
              collapsed && 'justify-center px-0'
            )}
            aria-label={collapsed ? 'Expand sidebar' : 'Collapse sidebar'}
            aria-expanded={!collapsed}
          >
            {collapsed ? <ChevronRight size={16} /> : <ChevronLeft size={16} />}
            {!collapsed && 'Collapse sidebar'}
          </button>
        </div>
      </aside>

      <div
        className={clsx(
          'min-h-screen transition-[padding] duration-200 ease-calm',
          collapsed ? 'lg:pl-[68px]' : 'lg:pl-[232px]'
        )}
      >
        <header className="sticky top-0 z-30 flex h-14 items-center justify-between gap-3 border-b border-line bg-surface/90 px-4 backdrop-blur-md sm:px-6">
          <div className="flex min-w-0 flex-1 items-center gap-2.5 overflow-hidden">
            <div className="shrink-0 lg:hidden">
              <Logo compact />
            </div>
            <div className="flex min-w-0 items-center gap-1.5 overflow-hidden text-small">
              <span className="truncate font-medium text-ink">{business?.name || 'Your business'}</span>
              <span className="text-ink-3">/</span>
              <span className="truncate text-ink-2">{currentTitle}</span>
              {business?.city && (
                <span className="hidden rounded-sm border border-line bg-surface-2 px-1.5 py-0.5 font-mono text-[10px] text-ink-3 sm:inline">
                  {business.city}
                </span>
              )}
            </div>
          </div>

          <div className="flex shrink-0 items-center gap-2">
            <Button size="sm" onClick={() => navigate('/planner')} className="hidden sm:inline-flex">
              <Plus size={15} /> New campaign
            </Button>
            <button
              type="button"
              onClick={toggle}
              aria-label={theme === 'dark' ? 'Switch to light mode' : 'Switch to dark mode'}
              aria-pressed={theme === 'dark'}
              className="flex h-8 w-8 items-center justify-center rounded-sm border border-line bg-surface text-ink-2 transition hover:bg-surface-2 hover:text-ink"
            >
              {theme === 'dark' ? <Sun size={15} /> : <Moon size={15} />}
            </button>
            <NavLink
              to="/profile"
              aria-label="Open business profile"
              className="flex h-8 w-8 items-center justify-center rounded-sm border border-line bg-surface-2 font-mono text-micro font-semibold text-ink transition hover:border-ink-3"
            >
              {initials}
            </NavLink>
            <button
              type="button"
              onClick={signOut}
              aria-label="Sign out"
              className="hidden h-8 w-8 items-center justify-center rounded-sm text-ink-3 transition hover:bg-surface-2 hover:text-ink sm:flex"
            >
              <LogOut size={15} />
            </button>
          </div>
        </header>

        <motion.main
          id="main-content"
          tabIndex={-1}
          key={location.pathname}
          initial={{ opacity: 0, y: 6 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.2, ease: [0.2, 0.7, 0.2, 1] }}
          className="mx-auto max-w-[1220px] px-4 py-6 pb-28 sm:px-6 lg:pb-12"
        >
          <Outlet />
        </motion.main>
      </div>

      <nav
        className="pb-safe fixed inset-x-0 bottom-0 z-50 border-t border-line bg-surface/95 backdrop-blur-md lg:hidden"
        aria-label="Mobile navigation"
      >
        <div className="grid grid-cols-5 items-end px-1 pt-1">
          <NavLink
            to="/dashboard"
            className={({ isActive }) =>
              clsx(
                'flex min-h-[50px] flex-col items-center justify-center gap-0.5 px-0.5 text-[11px] font-medium leading-none',
                isActive ? 'text-ink' : 'text-ink-3'
              )
            }
          >
            <LayoutDashboard size={19} strokeWidth={1.75} />
            Overview
          </NavLink>
          <NavLink
            to="/products"
            className={({ isActive }) =>
              clsx(
                'flex min-h-[50px] flex-col items-center justify-center gap-0.5 px-0.5 text-[11px] font-medium leading-none',
                isActive ? 'text-ink' : 'text-ink-3'
              )
            }
          >
            <Package size={19} strokeWidth={1.75} />
            Products
          </NavLink>
          <div className="flex justify-center">
            <button
              type="button"
              onClick={() => navigate('/planner')}
              aria-label="New campaign"
              className="-mt-4 flex h-12 w-12 shrink-0 items-center justify-center rounded-full bg-accent text-accent-ink shadow-accent ring-4 ring-paper transition active:scale-95"
            >
              <Plus size={20} strokeWidth={2.2} />
            </button>
          </div>
          <NavLink
            to="/analytics"
            className={({ isActive }) =>
              clsx(
                'flex min-h-[50px] flex-col items-center justify-center gap-0.5 px-0.5 text-[11px] font-medium leading-none',
                isActive ? 'text-ink' : 'text-ink-3'
              )
            }
          >
            <BarChart3 size={19} strokeWidth={1.75} />
            Analytics
          </NavLink>
          <button
            type="button"
            onClick={() => setMoreOpen(true)}
            className="flex min-h-[50px] flex-col items-center justify-center gap-0.5 px-0.5 text-[11px] font-medium leading-none text-ink-3"
            aria-label="Open more tools"
            aria-haspopup="dialog"
            aria-expanded={moreOpen}
          >
            <Menu size={19} strokeWidth={1.75} />
            More
          </button>
        </div>
      </nav>

      <CoachPanel />

      <Modal open={moreOpen} onClose={() => setMoreOpen(false)} title="Tools" subtitle="All MarketMate modules.">
        <div className="grid grid-cols-2 gap-2">
          {[
            { to: '/campaigns', label: 'Campaigns', icon: Megaphone },
            { to: '/content', label: 'Content Studio', icon: PenLine },
            { to: '/customers', label: 'Customers', icon: Users },
            ...MORE_NAV,
          ].map((item) => {
            const Icon = item.icon;
            return (
              <button
                key={item.to}
                type="button"
                onClick={() => {
                  setMoreOpen(false);
                  navigate(item.to);
                }}
                className="flex min-h-[56px] items-center gap-2.5 rounded-md border border-line bg-surface p-3 text-left text-small font-medium text-ink transition hover:bg-surface-2"
              >
                <Icon size={16} className="shrink-0 text-ink-2" strokeWidth={1.75} />
                {item.label}
              </button>
            );
          })}
          <button
            type="button"
            onClick={() => {
              setMoreOpen(false);
              signOut();
            }}
            className="col-span-2 flex min-h-[46px] items-center justify-center gap-2 rounded-md border border-line p-3 text-small font-medium text-ink-2 transition hover:bg-surface-2"
          >
            <LogOut size={16} /> Sign out
          </button>
        </div>
      </Modal>
    </div>
  );
}
