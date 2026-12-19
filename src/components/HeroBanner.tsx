import React from 'react';
import { Bookmark, Check, Layers, PlusCircle } from 'lucide-react';
import { THEMES, type ThemeId } from '../types/theme';

interface HeroBannerProps {
  theme: ThemeId;
  boardCount: number;
  storageUsedGB: number;
  storageLimitGB: number;
  completedTasks: number;
  onCreateBoard: () => void;
}

export const HeroBanner: React.FC<HeroBannerProps> = ({
  theme,
  boardCount,
  storageUsedGB,
  storageLimitGB,
  completedTasks,
  onCreateBoard,
}) => {
  const cfg = THEMES[theme];
  const storagePercent = Math.min(100, Math.round((storageUsedGB / storageLimitGB) * 100));
  const radius = 26;
  const circumference = 2 * Math.PI * radius;
  const strokeDashoffset = circumference - (storagePercent / 100) * circumference;

  return (
    <section className="relative overflow-hidden rounded-[26px] shadow-[0_16px_40px_-14px_rgba(15,23,42,0.28)] border border-white/70">
      {/* Dynamic Background Artwork per Theme */}
      <img
        src={cfg.heroImage}
        alt={`Reminder ${cfg.label} theme banner`}
        className="absolute inset-0 h-full w-full object-cover object-center scale-[1.01] transition-opacity duration-300"
      />

      {/* Dynamic Gradient Scrim for Crisp Text Legibility */}
      <div className={`absolute inset-0 bg-gradient-to-r ${cfg.heroScrim}`} />

      {/* Content */}
      <div className="relative z-10 flex flex-col justify-between gap-6 p-6 sm:p-7 lg:flex-row lg:items-center lg:px-8 lg:py-7">
        {/* Welcome Text + CTA */}
        <div className="max-w-md space-y-2.5">
          <h1 className="text-[28px] sm:text-[34px] font-extrabold tracking-tight text-white drop-shadow-xs leading-tight">
            Welcome back!
          </h1>
          <p className="text-[15px] sm:text-[16px] font-medium text-white/95 drop-shadow-xs">
            เก็บทุกสิ่งที่น่าสนใจ ไว้ในที่เดียว
          </p>
          <div className="pt-1.5">
            <button
              onClick={onCreateBoard}
              className="inline-flex items-center gap-2 rounded-full bg-white px-5 py-2.5 text-[14px] font-bold text-[var(--brand-dark)] shadow-[0_8px_20px_-4px_rgba(15,23,42,0.28)] transition-all hover:bg-[var(--brand-tint)] hover:scale-[1.02] active:scale-[0.98] cursor-pointer"
            >
              <PlusCircle className="h-[18px] w-[18px] fill-[var(--brand)] text-white" />
              <span>สร้างบอร์ดใหม่</span>
            </button>
          </div>
        </div>

        {/* Frosted Glass Stats Widget */}
        <div className="glass-hero-stats flex flex-wrap items-center justify-between gap-4 sm:gap-6 rounded-2xl px-5 py-4 sm:px-6">
          {/* Boards */}
          <div className="flex items-center gap-3">
            <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-[var(--brand-soft)] text-[var(--brand)]">
              <Bookmark className="h-5 w-5 fill-current opacity-85" />
            </div>
            <div>
              <div className="text-[20px] font-extrabold leading-none text-[var(--text-main)] tabular-nums">
                {boardCount}
              </div>
              <div className="mt-1 text-[12px] font-medium text-[var(--text-muted)]">Boards</div>
            </div>
          </div>

          <div className="hidden sm:block h-9 w-px bg-slate-200/80" />

          {/* Used */}
          <div className="flex items-center gap-3">
            <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-[var(--accent-soft)] text-[var(--accent-text)]">
              <Layers className="h-5 w-5" />
            </div>
            <div>
              <div className="text-[20px] font-extrabold leading-none text-[var(--text-main)] tabular-nums">
                {storageUsedGB.toFixed(1)} GB
              </div>
              <div className="mt-1 text-[12px] font-medium text-[var(--text-muted)]">Used</div>
            </div>
          </div>

          <div className="hidden sm:block h-9 w-px bg-slate-200/80" />

          {/* Completed */}
          <div className="flex items-center gap-3">
            <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-emerald-100/90 text-emerald-600">
              <Check className="h-5 w-5 stroke-[2.8]" />
            </div>
            <div>
              <div className="text-[20px] font-extrabold leading-none text-[var(--text-main)] tabular-nums">
                {completedTasks}
              </div>
              <div className="mt-1 text-[12px] font-medium text-[var(--text-muted)]">Completed</div>
            </div>
          </div>

          <div className="hidden sm:block h-9 w-px bg-slate-200/80" />

          {/* Storage Progress Ring */}
          <div className="flex flex-col items-center">
            <div className="relative flex h-[62px] w-[62px] items-center justify-center">
              <svg className="h-[62px] w-[62px] -rotate-90" viewBox="0 0 64 64">
                <circle
                  cx="32"
                  cy="32"
                  r={radius}
                  fill="none"
                  stroke="#E5E7EB"
                  strokeWidth="5.5"
                />
                <circle
                  cx="32"
                  cy="32"
                  r={radius}
                  fill="none"
                  stroke={cfg.heroRingColor}
                  strokeWidth="5.5"
                  strokeLinecap="round"
                  strokeDasharray={circumference}
                  strokeDashoffset={strokeDashoffset}
                  className="transition-all duration-500"
                />
              </svg>
              <span className="absolute text-[13.5px] font-extrabold text-[var(--text-main)] tabular-nums">
                {storagePercent}%
              </span>
            </div>
            <span className="mt-0.5 text-[11.5px] font-medium text-[var(--text-muted)]">Storage</span>
          </div>
        </div>
      </div>
    </section>
  );
};
