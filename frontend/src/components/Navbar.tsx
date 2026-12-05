import React, { useEffect, useState } from 'react';
import {
  Award,
  BookOpen,
  Camera,
  History,
  LogOut,
  Menu,
  Moon,
  ShieldCheck,
  Sun,
  UserCheck,
  UserCircle,
  X,
} from 'lucide-react';
import type { LucideIcon } from 'lucide-react';
import type { Role } from '../auth';
import { PresenSILogo } from './icons/PresenSILogo';

interface NavItem {
  id: string;
  label: string;
  icon: LucideIcon;
  badge?: number | null;
}

interface NavbarProps {
  activeTab: string;
  setActiveTab: (tab: string) => void;
  pendingOversightCount: number;
  role: Role;
  sessionName: string;
  onLogout: () => void;
}

const readTheme = (): 'light' | 'dark' =>
  typeof document !== 'undefined' && document.documentElement.dataset.theme === 'dark'
    ? 'dark'
    : 'light';

export const Navbar: React.FC<NavbarProps> = ({
  activeTab,
  setActiveTab,
  pendingOversightCount,
  role,
  sessionName,
  onLogout,
}) => {
  const isDosen = role === 'dosen';
  const [theme, setTheme] = useState<'light' | 'dark'>(readTheme);
  const [drawerOpen, setDrawerOpen] = useState(false);

  useEffect(() => {
    const sync = () => setTheme(readTheme());
    window.addEventListener('presensi:theme', sync);
    const observer = new MutationObserver(sync);
    observer.observe(document.documentElement, {
      attributes: true,
      attributeFilter: ['data-theme'],
    });
    return () => {
      window.removeEventListener('presensi:theme', sync);
      observer.disconnect();
    };
  }, []);

  // Close mobile sidebar on Escape key and lock background scroll while open
  useEffect(() => {
    if (!drawerOpen) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setDrawerOpen(false);
    };
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    window.addEventListener('keydown', onKeyDown);
    return () => {
      document.body.style.overflow = prevOverflow;
      window.removeEventListener('keydown', onKeyDown);
    };
  }, [drawerOpen]);

  const handleToggleTheme = () => {
    const next = (window as unknown as { togglePresensiTheme?: () => 'light' | 'dark' })
      .togglePresensiTheme?.();
    setTheme(next ?? readTheme());
  };

  const navItems: NavItem[] = isDosen
    ? [
        { id: 'sessions', label: 'Sesi Kuliah', icon: BookOpen },
        {
          id: 'oversight',
          label: 'Review Dosen',
          icon: ShieldCheck,
          badge: pendingOversightCount > 0 ? pendingOversightCount : null,
        },
        { id: 'history', label: 'Riwayat Kelas', icon: History },
        { id: 'benchmark', label: 'Kasus M1–M6', icon: Award },
        { id: 'profile', label: 'Akun', icon: UserCircle },
      ]
    : [
        { id: 'presensi', label: 'Presensi', icon: Camera },
        { id: 'history', label: 'Riwayat Saya', icon: History },
        { id: 'register', label: 'Data Wajah', icon: UserCheck },
        { id: 'profile', label: 'Akun', icon: UserCircle },
      ];

  const handleSelectTab = (tabId: string) => {
    setActiveTab(tabId);
    setDrawerOpen(false);
  };

  const activeItem = navItems.find((item) => item.id === activeTab) ?? navItems[0];

  return (
    <>
      {/* Mobile-only Bento Trigger Strip (< md) */}
      <div className="md:hidden w-full max-w-full px-3.5 pt-3 pb-1.5 flex items-center justify-between gap-2">
        <button
          type="button"
          onClick={() => setDrawerOpen(true)}
          aria-label="Buka menu sidebar"
          aria-expanded={drawerOpen}
          aria-controls="mobile-sidebar-drawer"
          className="inline-flex items-center gap-2 min-h-[40px] px-3.5 py-1.5 rounded-full bg-[var(--surface)] text-[var(--ink)] border-[1.25px] border-[var(--edge)] font-body text-xs font-semibold tracking-tight hover:bg-[var(--hover)] active:scale-[0.98] transition-all cursor-pointer shrink-0"
        >
          <Menu className="w-4 h-4 shrink-0" />
          <span>Menu</span>
          {isDosen && pendingOversightCount > 0 && (
            <span className="ml-0.5 min-w-[18px] h-[18px] px-1 text-[10px] leading-none font-mono font-bold tabular-nums rounded-full bg-[var(--red)] text-white flex items-center justify-center">
              {pendingOversightCount}
            </span>
          )}
        </button>

        <div className="flex items-center gap-2 min-w-0">
          <span className="bento-eyebrow text-[var(--ink)] bg-[var(--surface)] truncate max-w-[148px]">
            {activeItem?.label}
          </span>
          <button
            type="button"
            onClick={handleToggleTheme}
            aria-label={theme === 'dark' ? 'Beralih ke Mode Terang' : 'Beralih ke Mode Gelap'}
            title={theme === 'dark' ? 'Mode Terang' : 'Mode Gelap'}
            className="hlb-theme-btn shrink-0"
          >
            {theme === 'dark' ? <Sun className="w-4 h-4" /> : <Moon className="w-4 h-4" />}
          </button>
        </div>
      </div>

      {/* Desktop Segmented Bento Topbar (>= md) */}
      <header className="bento-topbar hidden md:block">
        <div className="max-w-6xl mx-auto px-6">
          <div className="flex items-center justify-between gap-3 h-[68px]">
            {/* Left: Brand Monogram & Wordmark */}
            <button
              type="button"
              onClick={() => handleSelectTab(isDosen ? 'sessions' : 'presensi')}
              className="flex items-center gap-2.5 cursor-pointer group select-none text-left shrink-0"
            >
              <PresenSILogo className="w-9 h-9 shrink-0 transition-transform duration-150 group-hover:scale-[1.04]" />
              <div className="leading-none">
                <span className="font-display font-extrabold text-[19px] tracking-tight text-[var(--ink)] block leading-none">
                  PresenSI
                </span>
                <span className="font-mono text-[9.5px] uppercase tracking-[0.08em] text-[var(--soft)] block mt-1">
                  Presensi Wajah
                </span>
              </div>
            </button>

            {/* Center: Segmented Capsule Pill Navigation */}
            <nav aria-label="Navigasi Utama" className="bento-nav-pill">
              {navItems.map((item) => {
                const Icon = item.icon;
                const isActive = activeTab === item.id;
                return (
                  <button
                    key={item.id}
                    type="button"
                    onClick={() => setActiveTab(item.id)}
                    aria-current={isActive ? 'page' : undefined}
                    className={`bento-nav-item ${isActive ? 'on' : ''}`}
                  >
                    <Icon className="w-3.5 h-3.5 shrink-0" />
                    <span>{item.label}</span>
                    {item.badge !== null && item.badge !== undefined && (
                      <span className="ml-0.5 min-w-[18px] h-[18px] px-1.5 text-[10px] leading-none font-mono font-bold tabular-nums rounded-full bg-[var(--red)] text-white inline-flex items-center justify-center">
                        {item.badge}
                      </span>
                    )}
                  </button>
                );
              })}
            </nav>

            {/* Right: User Pill + Circular Theme Toggle + Logout Icon Button */}
            <div className="flex items-center gap-2 shrink-0">
              <button
                type="button"
                onClick={() => setActiveTab('profile')}
                title="Buka Menu Akun & Profil"
                className={`${
                  activeTab === 'profile' ? 'hlb-chip-on' : 'hlb-chip'
                } !py-1.5 !px-3 inline-flex`}
              >
                <span className="inline-block w-2 h-2 rounded-full bg-[var(--green)] shrink-0" />
                <span className="uppercase text-[10px] opacity-75 hidden lg:inline">{role}</span>
                <span className="opacity-40 hidden lg:inline">/</span>
                <span
                  className="max-w-[116px] truncate font-body text-[12px] font-semibold tracking-tight"
                  title={sessionName}
                >
                  {sessionName}
                </span>
              </button>

              <button
                type="button"
                onClick={handleToggleTheme}
                aria-label={theme === 'dark' ? 'Beralih ke Mode Terang' : 'Beralih ke Mode Gelap'}
                title={theme === 'dark' ? 'Mode Terang' : 'Mode Gelap'}
                className="hlb-theme-btn"
              >
                {theme === 'dark' ? <Sun className="w-4 h-4" /> : <Moon className="w-4 h-4" />}
              </button>

              <button
                type="button"
                onClick={onLogout}
                aria-label="Keluar / Ganti Akun"
                title="Keluar / Ganti Akun"
                className="w-9 h-9 rounded-full inline-flex items-center justify-center bg-[var(--surface)] text-[var(--red)] border-[1.25px] border-[var(--edge)] hover:bg-[var(--pink)] hover:border-[var(--red)] active:scale-95 transition-all cursor-pointer shrink-0"
              >
                <LogOut className="w-4 h-4" />
              </button>
            </div>
          </div>
        </div>
      </header>

      {/* Mobile Slide-Over Bento Sidebar Drawer (< md) */}
      {drawerOpen && (
        <div
          id="mobile-sidebar-drawer"
          role="dialog"
          aria-modal="true"
          aria-label="Menu Navigasi Mobile"
          className="fixed inset-0 z-50 md:hidden flex"
        >
          {/* Backdrop */}
          <div
            className="fixed inset-0 bg-black/50"
            onClick={() => setDrawerOpen(false)}
            aria-hidden="true"
          />

          {/* Sidebar Panel */}
          <aside className="relative z-10 w-72 max-w-[84vw] h-full bg-[var(--shell)] text-[var(--ink)] border-r-[1.25px] border-[var(--edge)] flex flex-col">
            {/* Drawer Header */}
            <div className="flex items-center justify-between px-4 py-4 border-b border-[var(--line)] bg-[var(--surface)]">
              <div className="flex items-center gap-2.5">
                <PresenSILogo className="w-9 h-9 shrink-0" />
                <div className="leading-none">
                  <span className="font-display font-extrabold text-lg tracking-tight text-[var(--ink)] block leading-none">
                    PresenSI
                  </span>
                  <span className="font-mono text-[9.5px] uppercase tracking-[0.08em] text-[var(--soft)] block mt-1">
                    UINSU • UU PDP 27/2022
                  </span>
                </div>
              </div>
              <button
                type="button"
                onClick={() => setDrawerOpen(false)}
                aria-label="Tutup menu navigasi"
                className="hlb-theme-btn"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            {/* Active Session Identity Bento Tile */}
            <div className="px-4 pt-4 pb-2">
              <div className="rounded-[18px] bg-[var(--bento-sage)] border border-[var(--line)] px-3.5 py-3">
                <div className="flex items-center gap-2">
                  <span className="inline-block w-2 h-2 rounded-full bg-[var(--green)] shrink-0" />
                  <span className="font-mono text-[10px] uppercase tracking-[0.08em] font-semibold text-[var(--soft)]">
                    {isDosen ? 'Mode Dosen' : 'Mode Mahasiswa'}
                  </span>
                </div>
                <p
                  className="font-display font-bold text-sm text-[var(--ink)] truncate mt-1"
                  title={sessionName}
                >
                  {sessionName}
                </p>
              </div>
            </div>

            {/* Vertical Navigation Links */}
            <nav aria-label="Daftar Halaman" className="flex-1 overflow-y-auto px-4 py-3 space-y-1.5">
              {navItems.map((item) => {
                const Icon = item.icon;
                const isActive = activeTab === item.id;
                return (
                  <button
                    key={item.id}
                    type="button"
                    onClick={() => handleSelectTab(item.id)}
                    aria-current={isActive ? 'page' : undefined}
                    className={`bento-nav-item w-full min-h-[44px] !justify-between !px-4 !py-2.5 !text-[13px] ${
                      isActive ? 'on' : ''
                    }`}
                  >
                    <span className="flex items-center gap-3">
                      <Icon className="w-4 h-4 shrink-0" />
                      <span>{item.label}</span>
                    </span>
                    {item.badge !== null && item.badge !== undefined && (
                      <span className="min-w-[20px] h-[20px] px-1.5 text-[10px] leading-none font-mono font-bold tabular-nums rounded-full bg-[var(--red)] text-white inline-flex items-center justify-center">
                        {item.badge}
                      </span>
                    )}
                  </button>
                );
              })}
            </nav>

            {/* Drawer Footer Actions */}
            <div className="p-4 border-t border-[var(--line)] bg-[var(--surface)] space-y-2.5">
              <button
                type="button"
                onClick={handleToggleTheme}
                className="w-full min-h-[42px] hlb-btn-secondary justify-between px-4 py-2"
              >
                <span className="flex items-center gap-2">
                  {theme === 'dark' ? <Sun className="w-4 h-4" /> : <Moon className="w-4 h-4" />}
                  <span>{theme === 'dark' ? 'Mode Terang' : 'Mode Gelap'}</span>
                </span>
                <span className="font-mono text-[10px] uppercase tracking-wider text-[var(--soft)]">
                  {theme === 'dark' ? 'DARK' : 'LIGHT'}
                </span>
              </button>

              <button
                type="button"
                onClick={() => {
                  setDrawerOpen(false);
                  onLogout();
                }}
                className="w-full min-h-[42px] hlb-btn-danger justify-center px-4 py-2"
              >
                <LogOut className="w-4 h-4" />
                <span>Keluar / Ganti Akun</span>
              </button>
            </div>
          </aside>
        </div>
      )}
    </>
  );
};
