/**
 * DealFlow - CRM & Sales Pipeline Management
 * Developed by Adi Suswiantara
 * 
 * "Code with heart, build with logic."
 */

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

// Menu navigasi samping
const navItems = [
  { href: '/dashboard', label: 'Dashboard', icon: LayoutDashboard },
  { href: '/companies', label: 'Perusahaan', icon: Building2 },
  { href: '/contacts', label: 'Kontak', icon: Users },
  { href: '/deals', label: 'Penawaran', icon: HandshakeIcon },
  { href: '/pipeline', label: 'Pipeline', icon: KanbanSquare },
];

// Judul ama deskripsi halaman pas lagi dibuka
const pageTitles: Record<string, { title: string; desc: string }> = {
  '/dashboard': { title: 'Dashboard Utama', desc: 'Ringkasan aktivitas dan performa penjualan Anda' },
  '/companies': { title: 'Daftar Perusahaan', desc: 'Kelola data perusahaan client Anda' },
  '/contacts': { title: 'Kontak Person', desc: 'Kelola data orang-orang penting di client' },
  '/deals': { title: 'Manajemen Deals', desc: 'Pantau semua negosiasi yang sedang berjalan' },
  '/pipeline': { title: 'Visual Pipeline', desc: 'Pantau alur kerja lewat papan Kanban' },
};

export default function DashboardLayout({ children }: { children: React.ReactNode }) {
  const { user, loading, isAuthenticated, logout } = useAuth();
  const router = useRouter();
  const pathname = usePathname();
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [sidebarCollapsed, setSidebarCollapsed] = useState(false);

  // Ambil status sidebar (melebar/menciut) dari storage biar gak berubah pas refresh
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

  // Kalo belum login, tendang balik ke halaman login
  useEffect(() => {
    if (!loading && !isAuthenticated) {
      router.replace('/login');
    }
  }, [loading, isAuthenticated, router]);

  if (loading) {
    return (
      <div className="loading-container" style={{ minHeight: '100vh' }}>
        <div className="spinner spinner-lg"></div>
        <p>Bentar ya, lagi loading...</p>
      </div>
    );
  }

  if (!isAuthenticated) return null;

  const currentPage = pageTitles[pathname] || { title: 'DealFlow', desc: '' };

  return (
    <div className="dashboard-layout">
      {/* Overlay buat mobile pas menu kebuka */}
      {sidebarOpen && (
        <div className="sidebar-overlay" onClick={() => setSidebarOpen(false)} />
      )}

      {/* Sidebar / Menu Samping */}
      <aside className={`sidebar ${sidebarOpen ? 'open' : ''} ${sidebarCollapsed ? 'collapsed' : ''}`}>
        <div className="sidebar-header">
          <div className="sidebar-logo">
            <div className="sidebar-logo-icon">D</div>
            <h2>DealFlow</h2>
          </div>
        </div>

        <nav className="sidebar-nav">
          <span className="sidebar-section-title">Navigasi Utama</span>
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

        {/* Footer Sidebar buat tombol Logout */}
        <div className="sidebar-footer">
          <button
            className="sidebar-link"
            onClick={logout}
            style={{ color: '#ef4444' }}
            title={sidebarCollapsed ? 'Keluar' : undefined}
          >
            <LogOut />
            <span>Keluar Aplikasi</span>
          </button>
        </div>
      </aside>

      {/* Konten Utama */}
      <div className={`main-content ${sidebarCollapsed ? 'sidebar-collapsed' : ''}`}>
        {/* Navbar Atas */}
        <header className="navbar">
          <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
            {/* Tombol menu buat mobile */}
            <button className="mobile-menu-btn" onClick={() => setSidebarOpen(true)}>
              {sidebarOpen ? <X size={20} /> : <Menu size={20} />}
            </button>
            {/* Tombol ciutkan sidebar buat desktop */}
            <button className="desktop-toggle-btn" onClick={toggleSidebar} title={sidebarCollapsed ? 'Lebarkan menu' : 'Ciutkan menu'}>
              {sidebarCollapsed ? <PanelLeftOpen size={20} /> : <PanelLeftClose size={20} />}
            </button>
            <div className="navbar-title">
              <h1>{currentPage.title}</h1>
              {currentPage.desc && <p>{currentPage.desc}</p>}
            </div>
          </div>

          <div className="navbar-actions">
            {/* Info User yang lagi login */}
            <div className="navbar-user">
              <div className="navbar-avatar">
                {user ? getInitials(user.name) : '?'}
              </div>
              <div className="navbar-user-info">
                <span className="navbar-user-name">{user?.name}</span>
                <span className="navbar-user-role">{user?.role?.toLowerCase() || 'User'}</span>
              </div>
            </div>
          </div>
        </header>

        {/* Area Render Halaman */}
        <main className="page-content">
          {children}
        </main>
      </div>
    </div>
  );
}

