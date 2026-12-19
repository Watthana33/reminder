import React, { useEffect, useRef, useState } from 'react';
import {
  Bell,
  BookOpen,
  ChevronDown,
  Download,
  LogOut,
  Menu,
  Palette,
  RotateCcw,
  Search,
  Sparkles,
  X,
  CheckCheck,
} from 'lucide-react';
import type { CloudSyncStatus } from '../services/storageService';
import type { PinoraNotification } from '../types/pinora';
import { THEME_LIST, type ThemeId } from '../types/theme';

interface TopBarProps {
  theme: ThemeId;
  cloudStatus: CloudSyncStatus;
  userEmail?: string | null;
  onSignOut?: () => void;
  onChangeTheme: (theme: ThemeId) => void;
  searchQuery: string;
  onSearchChange: (q: string) => void;
  notifications: PinoraNotification[];
  onMarkAllRead: () => void;
  onClearNotifications: () => void;
  onExportBackup: () => void;
  onResetDemo: () => void;
  onOpenMobileMenu: () => void;
  onOpenQuickSave: () => void;
  searchInputRef: React.RefObject<HTMLInputElement | null>;
}

export const TopBar: React.FC<TopBarProps> = ({
  theme,
  cloudStatus,
  userEmail,
  onSignOut,
  onChangeTheme,
  searchQuery,
  onSearchChange,
  notifications,
  onMarkAllRead,
  onClearNotifications,
  onExportBackup,
  onResetDemo,
  onOpenMobileMenu,
  onOpenQuickSave,
  searchInputRef,
}) => {
  const [notifOpen, setNotifOpen] = useState(false);
  const [profileOpen, setProfileOpen] = useState(false);
  const notifRef = useRef<HTMLDivElement>(null);
  const profileRef = useRef<HTMLDivElement>(null);

  const unreadCount = notifications.filter((n) => !n.read).length;

  useEffect(() => {
    const handleClickOutside = (e: MouseEvent) => {
      if (notifRef.current && !notifRef.current.contains(e.target as Node)) {
        setNotifOpen(false);
      }
      if (profileRef.current && !profileRef.current.contains(e.target as Node)) {
        setProfileOpen(false);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  return (
    <header
      className="sticky top-0 z-30 flex items-center justify-between gap-3 backdrop-blur-md px-4 py-3.5 sm:px-6 lg:px-7"
      style={{ backgroundColor: 'var(--topbar-bg)' }}
    >
      {/* Left: Mobile Menu + Global Search */}
      <div className="flex flex-1 items-center gap-3 max-w-2xl">
        <button
          onClick={onOpenMobileMenu}
          className="lg:hidden flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-white/95 border border-[var(--brand-border)] text-[var(--text-muted)] shadow-xs hover:text-[var(--brand)] cursor-pointer"
          aria-label="Open menu"
        >
          <Menu className="h-5 w-5" />
        </button>

        <div className="relative flex-1 max-w-[460px]">
          <Search className="pointer-events-none absolute left-4 top-1/2 h-[17px] w-[17px] -translate-y-1/2 text-[var(--brand)] opacity-75" />
          <input
            ref={searchInputRef}
            type="text"
            value={searchQuery}
            onChange={(e) => onSearchChange(e.target.value)}
            placeholder="Search anything... (Ctrl + K)"
            className="w-full rounded-full bg-white/95 border border-[var(--brand-border)] py-2.5 pl-11 pr-10 text-[14px] text-[var(--text-main)] placeholder:text-[var(--text-subtle)] shadow-xs outline-none transition-all focus:border-[var(--brand-bright)] focus:ring-4 focus:ring-[var(--brand-soft)]"
          />
          {searchQuery ? (
            <button
              onClick={() => onSearchChange('')}
              className="absolute right-3 top-1/2 -translate-y-1/2 rounded-full p-1 text-slate-400 hover:bg-[var(--brand-soft)] hover:text-[var(--brand)] cursor-pointer"
              aria-label="Clear search"
            >
              <X className="h-4 w-4" />
            </button>
          ) : (
            <kbd className="pointer-events-none hidden sm:inline-flex absolute right-3.5 top-1/2 -translate-y-1/2 items-center gap-0.5 rounded-md border border-[var(--brand-border)] bg-[var(--brand-tint)] px-1.5 py-0.5 text-[11px] font-medium text-[var(--brand-dark)]">
              Ctrl K
            </kbd>
          )}
        </div>
      </div>

      {/* Right: Quick Save, Notifications, Tech-Guy Avatar */}
      <div className="flex items-center gap-2 sm:gap-2.5">
        <button
          onClick={onOpenQuickSave}
          className="inline-flex items-center gap-1.5 rounded-full bg-white/95 border border-[var(--brand-border)] px-3 sm:px-3.5 py-2 text-[12.5px] sm:text-[13px] font-semibold text-[var(--brand-dark)] shadow-xs transition-all hover:bg-[var(--brand-soft)] cursor-pointer shrink-0"
          title="Quickly save a Facebook link, article, note, file or image"
        >
          <Sparkles className="h-3.5 w-3.5 text-[var(--brand)]" />
          <span className="hidden xs:inline sm:inline">Quick Save</span>
          <span className="xs:hidden sm:hidden">Save</span>
        </button>

        {/* Notification Bell */}
        <div className="relative" ref={notifRef}>
          <button
            onClick={() => {
              const next = !notifOpen;
              setNotifOpen(next);
              if (next && unreadCount > 0) {
                onMarkAllRead();
              }
            }}
            className="relative flex h-10 w-10 items-center justify-center rounded-full bg-white/95 border border-[var(--brand-border)] text-[var(--text-main)] shadow-xs transition-all hover:bg-[var(--brand-tint)] hover:text-[var(--brand)] cursor-pointer"
            aria-label="Notifications"
          >
            <Bell className="h-[18px] w-[18px]" />
            {unreadCount > 0 && (
              <span
                className="absolute -right-0.5 -top-0.5 flex h-[18px] min-w-[18px] items-center justify-center rounded-full px-1 text-[10px] font-bold text-white ring-2 ring-white"
                style={{ backgroundColor: 'var(--accent-badge)' }}
              >
                {unreadCount}
              </span>
            )}
          </button>

          {notifOpen && (
            <div className="absolute right-0 mt-2 w-72 sm:w-80 rounded-2xl bg-white/95 backdrop-blur-xl border border-[var(--brand-border)] p-3 shadow-xl z-50">
              <div className="flex items-center justify-between pb-2.5 border-b border-slate-100">
                <span className="text-[13.5px] font-bold text-[var(--text-main)]">Notifications</span>
                <div className="flex items-center gap-2.5">
                  {unreadCount > 0 && (
                    <button
                      onClick={onMarkAllRead}
                      className="inline-flex items-center gap-1 text-[12px] font-medium text-[var(--brand)] hover:underline cursor-pointer"
                    >
                      <CheckCheck className="h-3.5 w-3.5" />
                      Read all
                    </button>
                  )}
                  {notifications.length > 0 && (
                    <button
                      onClick={onClearNotifications}
                      className="text-[12px] font-medium text-rose-500 hover:underline cursor-pointer"
                    >
                      Clear all
                    </button>
                  )}
                </div>
              </div>
              <div className="mt-2 max-h-64 space-y-1.5 overflow-y-auto">
                {notifications.length === 0 ? (
                  <div className="py-6 text-center text-[12.5px] text-[var(--text-subtle)]">
                    ไม่มีการแจ้งเตือนใหม่
                  </div>
                ) : (
                  notifications.map((n) => (
                    <div
                      key={n.id}
                      className={`rounded-xl p-2.5 text-left transition-colors ${
                        n.read ? 'bg-transparent' : 'bg-[var(--brand-tint)]'
                      }`}
                    >
                      <div className="flex items-center justify-between gap-2">
                        <span className="text-[12.5px] font-semibold text-[var(--text-main)]">{n.title}</span>
                        <span className="text-[11px] text-[var(--text-subtle)] shrink-0">{n.timeAgo}</span>
                      </div>
                      <p className="mt-0.5 text-[12px] text-[var(--text-muted)] leading-snug">{n.description}</p>
                    </div>
                  ))
                )}
              </div>
            </div>
          )}
        </div>

        {/* User Profile (Original Tech-Guy Avatar) */}
        <div className="relative" ref={profileRef}>
          <button
            onClick={() => setProfileOpen((prev) => !prev)}
            className="flex items-center gap-1.5 rounded-full bg-white/95 border border-[var(--brand-border)] p-1 pr-2.5 shadow-xs transition-all hover:border-[var(--brand-bright)] cursor-pointer"
          >
            <img
              src="/images/tech-guy-avatar.jpg"
              alt="Computer Technician User Avatar"
              className="h-8 w-8 rounded-full object-cover ring-2 ring-[var(--brand-soft)] bg-white"
            />
            <ChevronDown className="h-3.5 w-3.5 text-[var(--text-muted)]" />
          </button>

          {profileOpen && (
            <div className="absolute right-0 mt-2 w-60 rounded-2xl bg-white/95 backdrop-blur-xl border border-[var(--brand-border)] p-2 shadow-xl z-50">
              <div className="px-3 py-2 border-b border-slate-100">
                <div className="text-[13px] font-bold text-[var(--text-main)] truncate">
                  {userEmail || 'Reminder Personal'}
                </div>
                <div className="mt-0.5 flex items-center gap-1.5 text-[11.5px] text-[var(--text-muted)]">
                  <span
                    className={`h-2 w-2 rounded-full ${
                      cloudStatus === 'synced'
                        ? 'bg-emerald-500'
                        : cloudStatus === 'syncing'
                        ? 'bg-amber-400 animate-pulse'
                        : cloudStatus === 'error'
                        ? 'bg-rose-500'
                        : 'bg-slate-400'
                    }`}
                  />
                  {cloudStatus === 'synced'
                    ? 'Supabase Cloud (schema: reminder)'
                    : cloudStatus === 'syncing'
                    ? 'Syncing to Supabase...'
                    : cloudStatus === 'error'
                    ? 'Supabase Sync Error (Local Saved)'
                    : 'LocalStorage Sync Active'}
                </div>
              </div>

              {/* 4-Theme Switcher inside Profile Menu */}
              <div className="px-3 py-2.5 border-b border-slate-100">
                <div className="flex items-center gap-1.5 text-[11.5px] font-semibold text-[var(--text-muted)] mb-2">
                  <Palette className="h-3.5 w-3.5 text-[var(--brand)]" />
                  <span>เปลี่ยนธีมสี</span>
                </div>
                <div className="grid grid-cols-2 gap-1.5">
                  {THEME_LIST.map((t) => {
                    const active = theme === t.id;
                    return (
                      <button
                        key={t.id}
                        type="button"
                        onClick={() => onChangeTheme(t.id)}
                        className={`flex items-center gap-2 rounded-xl px-2.5 py-1.5 text-[12px] font-medium transition-all cursor-pointer ${
                          active
                            ? 'bg-[var(--brand-soft)] text-[var(--brand-dark)] font-semibold ring-1 ring-[var(--brand-bright)]'
                            : 'bg-slate-50 text-[var(--text-muted)] hover:bg-[var(--brand-tint)] hover:text-[var(--text-main)]'
                        }`}
                      >
                        <span
                          className="h-3.5 w-3.5 shrink-0 rounded-full shadow-xs"
                          style={{ backgroundColor: t.swatch }}
                        />
                        <span className="truncate">{t.label}</span>
                      </button>
                    );
                  })}
                </div>
              </div>

              <a
                href="/guide.html"
                target="_blank"
                rel="noreferrer"
                onClick={() => setProfileOpen(false)}
                className="mt-1 flex w-full items-center gap-2.5 rounded-xl px-3 py-2 text-[13px] text-[var(--text-main)] hover:bg-[var(--brand-tint)] hover:text-[var(--brand-dark)]"
              >
                <BookOpen className="h-4 w-4 text-[var(--brand)]" />
                คู่มือการใช้งาน (HTML)
              </a>
              <button
                onClick={() => {
                  onExportBackup();
                  setProfileOpen(false);
                }}
                className="flex w-full items-center gap-2.5 rounded-xl px-3 py-2 text-[13px] text-[var(--text-main)] hover:bg-[var(--brand-tint)] hover:text-[var(--brand-dark)] cursor-pointer"
              >
                <Download className="h-4 w-4" />
                Export Backup (JSON)
              </button>
              <button
                onClick={() => {
                  onResetDemo();
                  setProfileOpen(false);
                }}
                className="flex w-full items-center gap-2.5 rounded-xl px-3 py-2 text-[13px] text-[var(--text-muted)] hover:bg-slate-50 cursor-pointer"
              >
                <RotateCcw className="h-4 w-4" />
                Reset Demo Data
              </button>
              {userEmail && onSignOut && (
                <button
                  onClick={() => {
                    onSignOut();
                    setProfileOpen(false);
                  }}
                  className="mt-1 flex w-full items-center gap-2.5 rounded-xl px-3 py-2 text-[13px] font-semibold text-rose-600 hover:bg-rose-50 border-t border-slate-100 cursor-pointer"
                >
                  <LogOut className="h-4 w-4" />
                  Sign Out (ออกจากระบบ)
                </button>
              )}
            </div>
          )}
        </div>
      </div>
    </header>
  );
};
