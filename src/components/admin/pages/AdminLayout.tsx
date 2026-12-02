import React, { useEffect, useState } from 'react';
import { motion } from 'motion/react';
import {
  LayoutDashboard,
  Calendar,
  Users,
  Clock,
  Globe,
  Settings,
  BarChart3,
  User,
  ShieldCheck,
  FileText,
  LogOut,
  ChevronRight,
  Menu,
  X,
} from 'lucide-react';
import { useNavigate, usePathname } from '../../../router/router';
import { isAuthenticated, logoutAdmin, getAdminUser, AdminUserProfile } from '../../../services/authService';

interface AdminLayoutProps {
  title: string;
  children: React.ReactNode;
}

const navItems = [
  { path: '/admin', name: 'Dashboard', icon: LayoutDashboard },
  { path: '/admin/meetings', name: 'Meetings', icon: Clock },
  { path: '/admin/calendar', name: 'Calendar', icon: Calendar },
  { path: '/admin/team', name: 'Team Members', icon: Users },
  { path: '/admin/availability', name: 'Availability', icon: Clock },
  { path: '/admin/google', name: 'Google Integration', icon: Globe },
  { path: '/admin/settings', name: 'Settings', icon: Settings },
  { path: '/admin/analytics', name: 'Analytics', icon: BarChart3 },
  { path: '/admin/profile', name: 'Profile', icon: User },
  { path: '/admin/security', name: 'Security', icon: ShieldCheck },
  { path: '/admin/logs', name: 'System Logs', icon: FileText },
];

export default function AdminLayout({ title, children }: AdminLayoutProps) {
  const navigate = useNavigate();
  const currentPath = usePathname();
  const authed = isAuthenticated();
  const [adminUser, setAdminUser] = useState<AdminUserProfile>(() => getAdminUser());
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  useEffect(() => {
    if (!authed) {
      navigate('/admin/login');
    }
  }, [authed, navigate]);

  useEffect(() => {
    const syncProfile = () => setAdminUser(getAdminUser());
    window.addEventListener('switchit:admin-profile-updated', syncProfile);
    window.addEventListener('storage', syncProfile);
    return () => {
      window.removeEventListener('switchit:admin-profile-updated', syncProfile);
      window.removeEventListener('storage', syncProfile);
    };
  }, []);

  if (!authed) {
    return null;
  }

  const handleLogout = () => {
    logoutAdmin();
    navigate('/admin/login');
  };

  return (
    <div className="min-h-screen bg-[#FAFAFA] text-[#111111] font-body flex flex-col lg:flex-row">
      {/* Desktop SaaS Sidebar (lg+) */}
      <aside className="w-64 bg-[#111111] text-white shrink-0 flex-col justify-between hidden lg:flex border-r border-white/10 sticky top-0 h-screen overflow-y-auto">
        <div>
          {/* Logo Brand Header */}
          <div className="p-6 border-b border-white/10 flex items-center justify-between">
            <button
              type="button"
              className="flex items-center gap-3 cursor-pointer text-left"
              onClick={() => navigate('/admin')}
            >
              <picture>
                <source srcSet="/logo-dark.webp" type="image/webp" />
                <img src="/image_copy.png" alt="Switch Logo" width={32} height={32} decoding="async" className="h-8 w-auto mix-blend-screen" />
              </picture>
              <div>
                <div className="font-bold text-sm text-white tracking-tight">SWITCH IT</div>
                <div className="text-[10px] text-brand font-bold uppercase tracking-widest">Admin SaaS</div>
              </div>
            </button>
          </div>

          {/* Navigation Links */}
          <nav className="p-4 space-y-1.5" aria-label="Admin navigation">
            {navItems.map((item) => {
              const Icon = item.icon;
              const isActive = currentPath === item.path;
              return (
                <button
                  type="button"
                  key={item.path}
                  onClick={() => navigate(item.path)}
                  aria-current={isActive ? 'page' : undefined}
                  className={`w-full flex items-center justify-between px-3.5 py-2.5 rounded-xl text-xs font-bold transition-all cursor-pointer ${
                    isActive
                      ? 'bg-brand text-white shadow-lg shadow-orange-500/20'
                      : 'text-white/70 hover:text-white hover:bg-white/5'
                  }`}
                >
                  <div className="flex items-center gap-3">
                    <Icon size={16} />
                    <span>{item.name}</span>
                  </div>
                  {isActive && <ChevronRight size={14} className="text-white" />}
                </button>
              );
            })}
          </nav>
        </div>

        {/* Admin Profile Footer & Logout */}
        <div className="p-4 border-t border-white/10 space-y-3">
          <div className="flex items-center gap-3 px-2">
            <img
              src={adminUser.avatar}
              alt={adminUser.name}
              width={36}
              height={36}
              loading="lazy"
              decoding="async"
              className="w-9 h-9 rounded-full object-cover border-2 border-brand shrink-0"
            />
            <div className="overflow-hidden">
              <div className="text-xs font-bold text-white truncate">{adminUser.name}</div>
              <div className="text-[10px] text-white/50 truncate">{adminUser.email}</div>
            </div>
          </div>

          <button
            type="button"
            onClick={handleLogout}
            className="w-full flex items-center justify-center gap-2 py-2.5 px-4 rounded-xl bg-white/5 hover:bg-red-500/20 text-white/70 hover:text-red-400 text-xs font-bold transition-colors cursor-pointer"
          >
            <LogOut size={15} />
            <span>Sign Out</span>
          </button>
        </div>
      </aside>

      {/* Main Content Viewport */}
      <div className="flex-1 flex flex-col min-w-0">
        {/* Header Bar */}
        <header className="bg-white border-b border-black/5 px-4 sm:px-6 lg:px-8 py-4 md:py-5 sticky top-0 z-30">
          <div className="max-w-[1600px] mx-auto w-full flex items-center justify-between gap-3">
            <div className="flex items-center gap-3 min-w-0">
              <button
                type="button"
                onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
                aria-label={mobileMenuOpen ? 'Close admin menu' : 'Open admin menu'}
                aria-expanded={mobileMenuOpen}
                className="lg:hidden p-2.5 rounded-xl bg-[#FAFAFA] border border-black/10 text-black/70 shrink-0 cursor-pointer"
              >
                {mobileMenuOpen ? <X size={18} /> : <Menu size={18} />}
              </button>
              <div className="min-w-0">
                <h1 className="text-base sm:text-xl md:text-2xl font-bold text-[#111111] tracking-tight truncate">{title}</h1>
                <p className="text-[11px] md:text-xs text-black/50 font-semibold hidden sm:block">Switch It Enterprise Administration</p>
              </div>
            </div>

            <div className="flex items-center gap-2 sm:gap-3 shrink-0">
              <button
                type="button"
                onClick={() => navigate('/')}
                className="text-[11px] md:text-xs font-bold text-black/70 hover:text-brand bg-[#FAFAFA] px-3 md:px-4 py-2 rounded-xl border border-black/5 cursor-pointer whitespace-nowrap"
              >
                Public Website
              </button>
            </div>
          </div>
        </header>

        {/* Mobile / Tablet Navigation Drawer (< lg) */}
        {mobileMenuOpen && (
          <div className="lg:hidden bg-[#111111] text-white p-4 space-y-1 border-b border-white/10">
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-1.5">
              {navItems.map((item) => {
                const Icon = item.icon;
                const isActive = currentPath === item.path;
                return (
                  <button
                    type="button"
                    key={item.path}
                    onClick={() => {
                      setMobileMenuOpen(false);
                      navigate(item.path);
                    }}
                    className={`w-full flex items-center gap-3 px-3.5 py-2.5 rounded-xl text-xs font-bold cursor-pointer ${
                      isActive ? 'bg-brand text-white' : 'text-white/70 hover:text-white hover:bg-white/5'
                    }`}
                  >
                    <Icon size={16} />
                    <span>{item.name}</span>
                  </button>
                );
              })}
            </div>
            <div className="pt-3 mt-2 border-t border-white/10 flex items-center justify-between gap-3 px-2">
              <div className="flex items-center gap-2.5 min-w-0">
                <img src={adminUser.avatar} alt={adminUser.name} width={32} height={32} className="w-8 h-8 rounded-full object-cover border border-brand shrink-0" />
                <div className="min-w-0">
                  <div className="text-xs font-bold truncate">{adminUser.name}</div>
                  <div className="text-[10px] text-white/50 truncate">{adminUser.email}</div>
                </div>
              </div>
              <button
                type="button"
                onClick={handleLogout}
                className="flex items-center gap-2 px-3.5 py-2 rounded-xl text-xs font-bold text-red-400 bg-white/5 hover:bg-red-500/20 shrink-0 cursor-pointer"
              >
                <LogOut size={15} />
                <span>Sign Out</span>
              </button>
            </div>
          </div>
        )}

        {/* Page Content (capped at readable 1600px max width for 2K/4K displays) */}
        <main className="p-4 sm:p-6 lg:p-8 pb-24 md:pb-8 flex-1 overflow-y-auto">
          <div className="max-w-[1600px] mx-auto w-full">
            <motion.div
              key={currentPath}
              initial={{ opacity: 0, y: 8 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.2 }}
            >
              {children}
            </motion.div>
          </div>
        </main>

        {/* Admin Mobile Bottom Navbar (< md) */}
        <nav
          aria-label="Admin mobile bottom navigation"
          className="fixed bottom-0 left-0 right-0 z-40 md:hidden bg-white/95 backdrop-blur-xl border-t border-black/10 shadow-[0_-8px_30px_rgba(0,0,0,0.06)] pb-[env(safe-area-inset-bottom)]"
        >
          <div className="grid grid-cols-5 items-center max-w-md mx-auto px-1.5 py-1.5">
            {[
              { path: '/admin', label: 'Overview', icon: LayoutDashboard },
              { path: '/admin/meetings', label: 'Meetings', icon: Clock },
              { path: '/admin/calendar', label: 'Calendar', icon: Calendar },
              { path: '/admin/analytics', label: 'Analytics', icon: BarChart3 },
            ].map((item) => {
              const Icon = item.icon;
              const isActive = currentPath === item.path;
              return (
                <button
                  type="button"
                  key={item.path}
                  onClick={() => {
                    setMobileMenuOpen(false);
                    navigate(item.path);
                  }}
                  aria-current={isActive ? 'page' : undefined}
                  className={`flex flex-col items-center justify-center gap-1 py-1.5 px-1 rounded-xl min-h-[48px] transition-colors cursor-pointer ${
                    isActive ? 'text-brand' : 'text-black/55 hover:text-[#111111]'
                  }`}
                >
                  <Icon size={18} strokeWidth={isActive ? 2.4 : 2} aria-hidden="true" />
                  <span className="text-[10px] font-bold leading-none">{item.label}</span>
                </button>
              );
            })}

            <button
              type="button"
              onClick={() => {
                setMobileMenuOpen((prev) => !prev);
                window.scrollTo({ top: 0, behavior: 'smooth' });
              }}
              aria-expanded={mobileMenuOpen}
              className={`flex flex-col items-center justify-center gap-1 py-1.5 px-1 rounded-xl min-h-[48px] transition-colors cursor-pointer ${
                mobileMenuOpen ? 'text-brand' : 'text-black/55 hover:text-[#111111]'
              }`}
            >
              {mobileMenuOpen ? <X size={18} aria-hidden="true" /> : <Menu size={18} aria-hidden="true" />}
              <span className="text-[10px] font-bold leading-none">More</span>
            </button>
          </div>
        </nav>
      </div>
    </div>
  );
}
