import { NavLink, useLocation } from 'react-router-dom';
import {
  LayoutDashboard,
  Calendar,
  Target,
  Puzzle,
  Crown,
  Settings,
  LogOut,
  Zap,
  CheckSquare,
} from 'lucide-react';
import { useAuth } from '../../contexts/AuthContext';

const navItems = [
  { path: '/dashboard', label: 'Dashboard', icon: LayoutDashboard },
  { path: '/calendar', label: 'Calendar', icon: Calendar },
  { path: '/milestones', label: 'Milestones', icon: Target },
  { path: '/integrations', label: 'Integrations', icon: Puzzle },
];

const Sidebar = () => {
  const { user, logout } = useAuth();
  const location = useLocation();

  return (
    <aside className="fixed left-0 top-0 h-screen w-[260px] bg-surface border-r border-borderline flex flex-col z-30">
      {/* ─── Brand ────────────────────────────────── */}
      <div className="px-6 py-5 border-b border-borderline">
        <div className="flex items-center gap-3">
          <div className="w-9 h-9 rounded-lg bg-primary/20 flex items-center justify-center">
            <CheckSquare className="w-5 h-5 text-primary" />
          </div>
          <div>
            <h1 className="text-lg font-bold text-textMain tracking-tight">
              upTask
            </h1>
            <p className="text-[10px] text-textMuted font-medium uppercase tracking-widest">
              Productivity Suite
            </p>
          </div>
        </div>
      </div>

      {/* ─── Navigation ──────────────────────────── */}
      <nav className="flex-1 px-3 py-4 space-y-1 overflow-y-auto">
        <p className="px-4 py-2 text-[11px] font-semibold text-textMuted/60 uppercase tracking-wider">
          Main Menu
        </p>

        {navItems.map(({ path, label, icon: Icon }) => (
          <NavLink
            key={path}
            to={path}
            className={({ isActive }) =>
              `nav-link ${isActive ? 'active' : ''}`
            }
          >
            <Icon className="w-[18px] h-[18px]" />
            <span>{label}</span>
          </NavLink>
        ))}

        <div className="my-4 border-t border-borderline" />

        <p className="px-4 py-2 text-[11px] font-semibold text-textMuted/60 uppercase tracking-wider">
          Account
        </p>

        <NavLink
          to="/settings"
          className={({ isActive }) =>
            `nav-link ${isActive ? 'active' : ''}`
          }
        >
          <Settings className="w-[18px] h-[18px]" />
          <span>Settings</span>
        </NavLink>

        <NavLink
          to="/pro"
          className={({ isActive }) =>
            `nav-link group ${isActive ? 'active' : ''}`
          }
        >
          <Crown className="w-[18px] h-[18px] text-warning group-hover:text-warning" />
          <span>Pro Upgrade</span>
          {!user?.isPro && (
            <span className="ml-auto text-[10px] px-1.5 py-0.5 rounded bg-warning/10 text-warning font-semibold">
              NEW
            </span>
          )}
        </NavLink>
      </nav>

      {/* ─── User Footer ─────────────────────────── */}
      <div className="px-3 py-4 border-t border-borderline">
        <div className="flex items-center gap-3 px-3 py-2">
          <div className="w-8 h-8 rounded-full bg-primary/20 flex items-center justify-center text-sm font-semibold text-primary">
            {(user?.username || user?.email)?.charAt(0)?.toUpperCase() || 'U'}
          </div>
          <div className="flex-1 min-w-0">
            <p className="text-sm font-medium text-textMain truncate">
              {user?.username || 'User'}
            </p>
            <p className="text-[10px] text-textMuted flex items-center gap-1">
              {user?.isPro ? (
                <>
                  <Zap className="w-3 h-3 text-warning" />
                  <span className="text-warning">Pro</span>
                </>
              ) : (
                'Free Plan'
              )}
            </p>
          </div>
          <button
            onClick={logout}
            className="p-1.5 rounded-lg text-textMuted hover:text-danger hover:bg-danger/10 transition-colors"
            title="Logout"
          >
            <LogOut className="w-4 h-4" />
          </button>
        </div>
      </div>
    </aside>
  );
};

export default Sidebar;
