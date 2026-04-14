'use client';

import { useEffect, useState } from 'react';
import { useRouter, usePathname } from 'next/navigation';
import { useAuth } from '@/lib/auth';
import Link from 'next/link';
import {
  LayoutDashboard,
  Building2,
  Users,
  HandshakeIcon,
  KanbanSquare,
  LogOut,
  Menu,
  X,
  ChevronRight,
  PanelLeftClose,
  PanelLeftOpen,
} from 'lucide-react';
import { getInitials } from '@/lib/utils';

const navItems = [
  { href: '/dashboard', label: 'Dashboard', icon: LayoutDashboard },
  { href: '/companies', label: 'Companies', icon: Building2 },
  { href: '/contacts', label: 'Contacts', icon: Users },
  { href: '/deals', label: 'Deals', icon: HandshakeIcon },
  { href: '/pipeline', label: 'Pipeline', icon: KanbanSquare },
];

const pageTitles: Record<string, { title: string; desc: string }> = {
  '/dashboard': { title: 'Dashboard', desc: 'Ringkasan aktivitas dan pipeline' },
  '/companies': { title: 'Companies', desc: 'Kelola data perusahaan' },
  '/contacts': { title: 'Contacts', desc: 'Kelola data kontak' },
  '/deals': { title: 'Deals', desc: 'Kelola pipeline penjualan' },
  '/pipeline': { title: 'Pipeline', desc: 'Kanban board pipeline' },
};

export default function DashboardLayout({ children }: { children: React.ReactNode }) {
  const { user, loading, isAuthenticated, logout } = useAuth();
  const router = useRouter();
  const pathname = usePathname();
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [sidebarCollapsed, setSidebarCollapsed] = useState(false);

  // Load collapsed state from localStorage
  useEffect(() => {
    const saved = localStorage.getItem('dealflow_sidebar_collapsed');
    if (saved === 'true') {
      setSidebarCollapsed(true);
    }
  }, []);

  const toggleSidebar = () => {
    const next = !sidebarCollapsed;
    setSidebarCollapsed(next);
    localStorage.setItem('dealflow_sidebar_collapsed', String(next));
  };

  useEffect(() => {
    if (!loading && !isAuthenticated) {
      router.replace('/login');
    }
  }, [loading, isAuthenticated, router]);

  if (loading) {
    return (
      <div className="loading-container" style={{ minHeight: '100vh' }}>
        <div className="spinner spinner-lg"></div>
        <p>Loading...</p>
      </div>
    );
  }

  if (!isAuthenticated) return null;

  const currentPage = pageTitles[pathname] || { title: 'DealFlow', desc: '' };

  return (
    <div className="dashboard-layout">
      {/* Mobile Overlay */}
      {sidebarOpen && (
        <div className="sidebar-overlay" onClick={() => setSidebarOpen(false)} />
      )}

      {/* Sidebar */}
      <aside className={`sidebar ${sidebarOpen ? 'open' : ''} ${sidebarCollapsed ? 'collapsed' : ''}`}>
        <div className="sidebar-header">
          <div className="sidebar-logo">
            <div className="sidebar-logo-icon">D</div>
            <h2>DealFlow</h2>
          </div>
        </div>

        <nav className="sidebar-nav">
          <span className="sidebar-section-title">Menu</span>
          {navItems.map((item) => {
            const Icon = item.icon;
            const isActive = pathname === item.href;
            return (
              <Link
                key={item.href}
                href={item.href}
                className={`sidebar-link ${isActive ? 'active' : ''}`}
                onClick={() => setSidebarOpen(false)}
                title={sidebarCollapsed ? item.label : undefined}
              >
                <Icon />
                <span>{item.label}</span>
                {isActive && !sidebarCollapsed && (
                  <ChevronRight className="chevron-icon" style={{ marginLeft: 'auto', width: 14, height: 14 }} />
                )}
              </Link>
            );
          })}
        </nav>

        <div className="sidebar-footer">
          <button
            className="sidebar-link"
            onClick={logout}
            style={{ color: '#ef4444' }}
            title={sidebarCollapsed ? 'Logout' : undefined}
          >
            <LogOut />
            <span>Logout</span>
          </button>
        </div>
      </aside>

      {/* Main Content */}
      <div className={`main-content ${sidebarCollapsed ? 'sidebar-collapsed' : ''}`}>
        {/* Navbar */}
        <header className="navbar">
          <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
            <button className="mobile-menu-btn" onClick={() => setSidebarOpen(true)}>
              {sidebarOpen ? <X size={20} /> : <Menu size={20} />}
            </button>
            <button className="desktop-toggle-btn" onClick={toggleSidebar} title={sidebarCollapsed ? 'Expand sidebar' : 'Collapse sidebar'}>
              {sidebarCollapsed ? <PanelLeftOpen size={20} /> : <PanelLeftClose size={20} />}
            </button>
            <div className="navbar-title">
              <h1>{currentPage.title}</h1>
              {currentPage.desc && <p>{currentPage.desc}</p>}
            </div>
          </div>

          <div className="navbar-actions">
            <div className="navbar-user">
              <div className="navbar-avatar">
                {user ? getInitials(user.name) : '?'}
              </div>
              <div className="navbar-user-info">
                <span className="navbar-user-name">{user?.name}</span>
                <span className="navbar-user-role">{user?.role?.toLowerCase()}</span>
              </div>
            </div>
          </div>
        </header>

        {/* Page Content */}
        <main className="page-content">
          {children}
        </main>
      </div>
    </div>
  );
}
