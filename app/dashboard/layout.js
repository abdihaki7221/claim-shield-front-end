'use client';
import { useState, useEffect } from 'react';
import { usePathname } from 'next/navigation';
import Link from 'next/link';
import { useAuth } from '@/components/AuthContext';
import { useTheme } from '@/components/ThemeContext';
import { Shield, BarChart3, FileText, Upload, Building2, CreditCard, Settings, LogOut, Menu, X, Bell, Sun, Moon, FileBarChart, ShieldAlert } from 'lucide-react';

const navItems = [
  { href: '/dashboard', icon: BarChart3, label: 'Overview' },
  { href: '/dashboard/claims', icon: FileText, label: 'Claims Feed', badge: true },
  { href: '/dashboard/upload', icon: Upload, label: 'Upload & Scan' },
  { href: '/dashboard/providers', icon: Building2, label: 'Providers' },
  { href: '/dashboard/reports', icon: FileBarChart, label: 'Reports' },
  { href: '/dashboard/billing', icon: CreditCard, label: 'Billing' },
  { href: '/dashboard/settings', icon: Settings, label: 'Settings' },
];

export default function DashboardLayout({ children }) {
  const { user, loading, logout } = useAuth();
  const { toggleTheme, isDark } = useTheme();
  const pathname = usePathname();
  const [collapsed, setCollapsed] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);
  const [isMobile, setIsMobile] = useState(false);

  useEffect(() => {
    const check = () => setIsMobile(window.innerWidth < 768);
    check();
    window.addEventListener('resize', check);
    return () => window.removeEventListener('resize', check);
  }, []);

  // Close mobile menu on navigation
  useEffect(() => { setMobileOpen(false); }, [pathname]);

  if (loading) return <div className="min-h-screen flex items-center justify-center" style={{ background: 'var(--bg)' }}><div className="w-10 h-10 border-2 rounded-full animate-spin" style={{ borderColor: 'var(--accent)', borderTopColor: 'transparent' }} /></div>;
  if (!user) return null;

  const initials = (user.name || user.email || 'U').split(' ').map(w => w[0]).join('').toUpperCase().slice(0, 2);
  const sidebarW = isMobile ? 230 : collapsed ? 68 : 230;

  return (
    <div className="flex min-h-screen" style={{ background: 'var(--bg)' }}>
      {/* Mobile overlay */}
      {isMobile && mobileOpen && (
        <div className="fixed inset-0 z-50" style={{ background: 'var(--modal-overlay)' }} onClick={() => setMobileOpen(false)} />
      )}

      {/* Sidebar */}
      <aside
        className="fixed top-0 bottom-0 z-50 flex flex-col backdrop-blur-xl transition-transform duration-300"
        style={{
          width: sidebarW,
          background: 'var(--sidebar-bg)',
          borderRight: '1px solid var(--glass-border)',
          transform: isMobile && !mobileOpen ? 'translateX(-100%)' : 'translateX(0)',
        }}
      >
        <div className={`flex items-center gap-2.5 ${collapsed && !isMobile ? 'px-4 py-5' : 'px-5 py-5'}`} style={{ borderBottom: '1px solid var(--glass-border)' }}>
          <div className="w-9 h-9 rounded-[10px] flex items-center justify-center flex-shrink-0" style={{ background: 'linear-gradient(135deg, var(--accent), var(--accent-dark))', boxShadow: '0 0 15px var(--accent-glow)' }}>
            <Shield size={17} color="#fff" strokeWidth={2.5} />
          </div>
          {(!collapsed || isMobile) && <span className="heading font-extrabold text-lg whitespace-nowrap" style={{ color: 'var(--text)' }}>Claim<span style={{ color: 'var(--accent)' }}>Shield</span></span>}
          {isMobile && <button onClick={() => setMobileOpen(false)} className="ml-auto p-1" style={{ color: 'var(--text-muted)' }}><X size={20} /></button>}
        </div>

        <nav className="flex-1 py-4 px-2.5 space-y-1 overflow-y-auto">
          {navItems.map(item => {
            const active = pathname === item.href || (item.href !== '/dashboard' && pathname?.startsWith(item.href));
            return (
              <Link key={item.href} href={item.href} className={`flex items-center gap-3 px-3 py-2.5 rounded-[10px] text-sm font-medium transition-all ${collapsed && !isMobile ? 'justify-center' : ''}`}
                style={{ background: active ? 'var(--sidebar-active-bg)' : 'transparent', color: active ? 'var(--accent)' : 'var(--sidebar-text)' }}>
                <item.icon size={18} className="flex-shrink-0" />
                {(!collapsed || isMobile) && <><span>{item.label}</span>{item.badge && <span className="ml-auto text-[10px] font-bold px-2 py-0.5 rounded-full mono" style={{ background: 'var(--danger-dim)', color: 'var(--danger)' }}>•</span>}</>}
              </Link>
            );
          })}
        </nav>

        <div className="px-2.5 py-4" style={{ borderTop: '1px solid var(--glass-border)' }}>
          {/* Admin Portal — only for super_admin */}
          {user.role === 'super_admin' && (
            <Link href="/admin" className={`flex items-center gap-3 px-3 py-2.5 rounded-[10px] text-sm font-semibold transition-all w-full mb-1.5 ${collapsed && !isMobile ? 'justify-center' : ''}`}
              style={{ color: 'var(--danger)', background: 'var(--danger-dim)', border: '1px solid rgba(220,38,38,.12)' }}>
              <ShieldAlert size={18} />{(!collapsed || isMobile) && 'Admin Portal'}
            </Link>
          )}
          <button onClick={toggleTheme} className={`flex items-center gap-3 px-3 py-2.5 rounded-[10px] text-sm transition-all w-full ${collapsed && !isMobile ? 'justify-center' : ''}`} style={{ color: 'var(--text-muted)' }}>
            {isDark ? <Sun size={18} /> : <Moon size={18} />}{(!collapsed || isMobile) && (isDark ? 'Light Mode' : 'Dark Mode')}
          </button>
          <button onClick={logout} className={`flex items-center gap-3 px-3 py-2.5 rounded-[10px] text-sm transition-all w-full mt-1 ${collapsed && !isMobile ? 'justify-center' : ''}`} style={{ color: 'var(--text-muted)' }}>
            <LogOut size={18} />{(!collapsed || isMobile) && 'Sign Out'}
          </button>
        </div>
      </aside>

      {/* Main */}
      <main className="flex-1 transition-all duration-300 min-w-0" style={{ marginLeft: isMobile ? 0 : sidebarW }}>
        <header className="sticky top-0 z-40 px-4 md:px-6 py-3.5 flex items-center justify-between backdrop-blur-xl" style={{ background: isDark ? 'rgba(6,10,19,0.85)' : 'rgba(240,242,247,0.85)', borderBottom: '1px solid var(--glass-border)' }}>
          <div className="flex items-center gap-3">
            <button onClick={() => isMobile ? setMobileOpen(true) : setCollapsed(!collapsed)} className="p-1.5 rounded-lg" style={{ color: 'var(--text-muted)' }}><Menu size={20} /></button>
            <h1 className="heading text-base md:text-lg font-bold truncate" style={{ color: 'var(--text)' }}>
              {navItems.find(n => pathname === n.href || (n.href !== '/dashboard' && pathname?.startsWith(n.href)))?.label || 'Dashboard'}
            </h1>
          </div>
          <div className="flex items-center gap-3">
            {user.subscription && <span className="badge badge-cyan text-[10px] hidden sm:inline-flex">{user.subscription.plan === 'free_trial' ? `Trial: ${user.subscription.days_left || 14}d` : user.subscription.plan}</span>}
            <div className="w-8 h-8 rounded-full flex items-center justify-center text-xs font-bold" style={{ background: 'linear-gradient(135deg, var(--accent), var(--accent-dark))', color: '#fff' }}>{initials}</div>
          </div>
        </header>
        <div className="p-4 md:p-6 lg:p-8 animate-fade-in">{children}</div>
      </main>
    </div>
  );
}
