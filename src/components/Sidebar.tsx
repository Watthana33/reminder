import React from 'react';
import {
  Archive,
  Check,
  Crown,
  FileText,
  Home,
  Image as ImageIcon,
  LayoutGrid,
  Link2,
  Plus,
  Trash2,
  Users,
  Video,
  X,
  ArrowRight,
  Sparkles,
} from 'lucide-react';
import type { NavSection, QuickFilter } from '../types/pinora';
import type { ThemeId } from '../types/theme';
import { PinoraLogo } from './PinoraLogo';

export interface FilterCounts {
  all: number;
  image: number;
  video: number;
  file: number;
  link: number;
  task: number;
}

interface SidebarProps {
  theme: ThemeId;
  activeNav: NavSection;
  activeFilter: QuickFilter;
  counts: FilterCounts;
  archiveCount: number;
  trashCount: number;
  onSelectNav: (nav: NavSection) => void;
  onSelectFilter: (filter: QuickFilter) => void;
  onNewBoard: () => void;
  onOpenProModal: () => void;
  mobileOpen: boolean;
  onCloseMobile: () => void;
}

export const Sidebar: React.FC<SidebarProps> = ({
  theme,
  activeNav,
  activeFilter,
  counts,
  archiveCount,
  trashCount,
  onSelectNav,
  onSelectFilter,
  onNewBoard,
  onOpenProModal,
  mobileOpen,
  onCloseMobile,
}) => {
  const navItems: { id: NavSection; label: string; icon: React.ReactNode; badge?: number }[] = [
    { id: 'home', label: 'Home', icon: <Home className="h-[18px] w-[18px]" /> },
    { id: 'boards', label: 'My Boards', icon: <LayoutGrid className="h-[18px] w-[18px]" /> },
    { id: 'shared', label: 'Shared with me', icon: <Users className="h-[18px] w-[18px]" /> },
    { id: 'archive', label: 'Archive', icon: <Archive className="h-[18px] w-[18px]" />, badge: archiveCount || undefined },
    { id: 'trash', label: 'Trash', icon: <Trash2 className="h-[18px] w-[18px]" />, badge: trashCount || undefined },
  ];

  const filterItems: { id: QuickFilter; label: string; icon: React.ReactNode; count: number }[] = [
    {
      id: 'all',
      label: 'All Items',
      icon: (
        <span className="flex h-[18px] w-[18px] items-center justify-center rounded-full bg-[var(--brand)] text-white">
          <Check className="h-3 w-3 stroke-[3]" />
        </span>
      ),
      count: counts.all,
    },
    { id: 'image', label: 'Images', icon: <ImageIcon className="h-[17px] w-[17px]" />, count: counts.image },
    { id: 'video', label: 'Videos', icon: <Video className="h-[17px] w-[17px]" />, count: counts.video },
    { id: 'file', label: 'Files', icon: <FileText className="h-[17px] w-[17px]" />, count: counts.file },
    { id: 'link', label: 'Links', icon: <Link2 className="h-[17px] w-[17px]" />, count: counts.link },
    { id: 'task', label: 'Tasks', icon: <Check className="h-[17px] w-[17px]" />, count: counts.task },
  ];

  const sidebarContent = (
    <aside className="flex h-full w-[248px] flex-col justify-between bg-white/88 backdrop-blur-xl border-r border-[var(--brand-border)] px-4 py-5 select-none">
      <div className="space-y-5 overflow-y-auto pr-0.5">
        {/* Brand Header */}
        <div className="flex items-center justify-between px-1">
          <PinoraLogo theme={theme} />
          <button
            onClick={onCloseMobile}
            className="lg:hidden rounded-lg p-1.5 text-slate-400 hover:bg-[var(--brand-soft)] hover:text-[var(--brand)]"
            aria-label="Close sidebar"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        {/* + New Board CTA */}
        <button
          onClick={() => {
            onNewBoard();
            onCloseMobile();
          }}
          className="btn-brand group flex w-full items-center justify-center gap-2 rounded-2xl px-4 py-3 text-[14px] font-bold transition-all active:scale-[0.98] cursor-pointer"
        >
          <Plus className="h-[18px] w-[18px] transition-transform group-hover:rotate-90" />
          <span>New Board</span>
        </button>

        {/* Main Navigation */}
        <nav className="space-y-1">
          {navItems.map((item) => {
            const isActive = activeNav === item.id;
            return (
              <button
                key={item.id}
                onClick={() => {
                  onSelectNav(item.id);
                  onCloseMobile();
                }}
                className={`flex w-full items-center justify-between rounded-xl px-3.5 py-2.5 text-[14px] font-medium transition-all cursor-pointer ${
                  isActive
                    ? 'bg-[var(--brand-soft)] text-[var(--brand-dark)] font-semibold shadow-xs'
                    : 'text-[var(--text-muted)] hover:bg-[var(--brand-tint)] hover:text-[var(--text-main)]'
                }`}
              >
                <span className="flex items-center gap-3">
                  <span className={isActive ? 'text-[var(--brand)]' : 'text-[var(--text-muted)]'}>
                    {item.icon}
                  </span>
                  {item.label}
                </span>
                {item.badge !== undefined && (
                  <span className="rounded-full bg-[var(--brand-soft)] px-2 py-0.5 text-[11px] font-semibold text-[var(--brand-dark)]">
                    {item.badge}
                  </span>
                )}
              </button>
            );
          })}
        </nav>

        <div className="h-px bg-[var(--brand-border)] mx-1" />

        {/* Quick Filters */}
        <div>
          <div className="mb-2 px-3 text-[12px] font-semibold tracking-wide text-[var(--text-muted)]">
            Quick Filters
          </div>
          <div className="space-y-0.5">
            {filterItems.map((item) => {
              const isActive = activeFilter === item.id;
              return (
                <button
                  key={item.id}
                  onClick={() => {
                    onSelectFilter(item.id);
                    onCloseMobile();
                  }}
                  className={`relative flex w-full items-center justify-between rounded-xl px-3 py-2 text-[13.5px] transition-all cursor-pointer ${
                    isActive
                      ? 'bg-[var(--brand-tint)] text-[var(--brand-dark)] font-semibold'
                      : 'text-[var(--text-muted)] hover:bg-[var(--brand-tint)] hover:text-[var(--text-main)]'
                  }`}
                >
                  {isActive && (
                    <span className="absolute left-0 top-1/2 h-4 w-1 -translate-y-1/2 rounded-r-full bg-[var(--brand-bright)]" />
                  )}
                  <span className="flex items-center gap-2.5">
                    <span className={isActive ? 'text-[var(--brand)]' : 'text-[var(--text-muted)]'}>
                      {item.icon}
                    </span>
                    <span>{item.label}</span>
                  </span>
                  <span
                    className={`text-[12.5px] tabular-nums ${
                      isActive ? 'font-bold text-[var(--brand-dark)]' : 'font-medium text-[var(--text-muted)]'
                    }`}
                  >
                    {item.count}
                  </span>
                </button>
              );
            })}
          </div>
        </div>
      </div>

      {/* Bottom Sync / Pro Card */}
      <div className="promo-card mt-4 rounded-2xl p-4">
        <div className="flex items-start gap-2.5">
          <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-xl bg-amber-100/90 text-amber-500 shadow-xs">
            <Crown className="h-4 w-4 fill-amber-400" />
          </div>
          <div>
            <div className="text-[13.5px] font-bold text-[var(--text-main)]">
              {theme === 'purple' ? 'Upgrade to Pro' : 'Free Cloud Sync'}
            </div>
            <p className="mt-0.5 text-[11.5px] leading-snug text-[var(--text-muted)]">
              {theme === 'purple'
                ? 'More storage, more power.'
                : 'Ready for Supabase & Drive.'}
            </p>
          </div>
        </div>
        <button
          onClick={onOpenProModal}
          className="promo-btn mt-3 flex w-full items-center justify-center gap-1.5 rounded-full px-3 py-2 text-[12.5px] font-semibold text-white shadow-sm transition-all hover:brightness-105 active:scale-[0.98] cursor-pointer"
        >
          <Sparkles className="h-3.5 w-3.5" />
          <span>{theme === 'purple' ? 'Go Pro' : 'Sync Guide'}</span>
          <ArrowRight className="h-3.5 w-3.5" />
        </button>
      </div>
    </aside>
  );

  return (
    <>
      {/* Desktop Sticky Sidebar */}
      <div className="hidden lg:block lg:sticky lg:top-0 lg:h-screen lg:shrink-0 z-20">
        {sidebarContent}
      </div>

      {/* Mobile Drawer */}
      {mobileOpen && (
        <div className="fixed inset-0 z-50 lg:hidden flex">
          <div
            className="fixed inset-0 bg-slate-950/30 backdrop-blur-xs transition-opacity"
            onClick={onCloseMobile}
          />
          <div className="relative z-10 h-full shadow-2xl">{sidebarContent}</div>
        </div>
      )}
    </>
  );
};
