import React from 'react';
import { THEMES, type ThemeId } from '../types/theme';

export const PinoraLogo: React.FC<{ compact?: boolean; theme?: ThemeId }> = ({
  compact = false,
  theme = 'mint',
}) => {
  const cfg = THEMES[theme];
  const isPurple = theme === 'purple';

  return (
    <div className="flex items-center gap-2.5 select-none">
      <div className="relative flex h-10 w-10 items-center justify-center">
        <svg viewBox="0 0 44 44" fill="none" className="h-10 w-10 drop-shadow-sm">
          <defs>
            <linearGradient id={`logoGrad-${theme}`} x1="6" y1="6" x2="38" y2="38" gradientUnits="userSpaceOnUse">
              <stop offset="0%" stopColor={cfg.logoGradFrom} />
              <stop offset="55%" stopColor={cfg.logoGradMid} />
              <stop offset="100%" stopColor={cfg.logoGradTo} />
            </linearGradient>
            <linearGradient id={`logoDot-${theme}`} x1="0" y1="0" x2="14" y2="14" gradientUnits="userSpaceOnUse">
              <stop offset="0%" stopColor={cfg.logoDotFrom} />
              <stop offset="100%" stopColor={cfg.logoDotTo} />
            </linearGradient>
          </defs>

          {isPurple ? (
            <>
              {/* Original Purple Theme 5-Point Star Logo */}
              <path
                d="M23.5 5.2c.7-1.6 3-1.6 3.7 0l3.4 7.7c.3.7 1 1.2 1.8 1.3l8.3.9c1.7.2 2.4 2.3 1.1 3.5l-6.2 5.6c-.6.5-.8 1.3-.7 2.1l1.7 8.2c.4 1.7-1.4 3-2.9 2.2l-7.3-4.1c-.7-.4-1.5-.4-2.2 0l-7.3 4.1c-1.5.8-3.3-.5-2.9-2.2l1.7-8.2c.2-.8-.1-1.6-.7-2.1l-6.2-5.6c-1.3-1.2-.6-3.3 1.1-3.5l8.3-.9c.8-.1 1.5-.6 1.8-1.3l3.4-7.7Z"
                fill={`url(#logoGrad-${theme})`}
              />
              <path
                d="M8.5 4.5 9.8 7.7 13 9 9.8 10.3 8.5 13.5 7.2 10.3 4 9 7.2 7.7 8.5 4.5Z"
                fill={`url(#logoDot-${theme})`}
              />
              <circle cx="14.5" cy="36.5" r="2.2" fill="#A78BFA" />
            </>
          ) : (
            <>
              {/* Sleek Tech-Bookmark Reminder Badge */}
              <rect x="6" y="5" width="32" height="34" rx="10" fill={`url(#logoGrad-${theme})`} />
              <path
                d="M24.2 11.5L15.8 23.2h5.7l-1.7 9.3 8.4-11.7h-5.7l1.7-9.3Z"
                fill="#FFFFFF"
              />
              <circle
                cx="35.5"
                cy="9.5"
                r="3.4"
                fill={`url(#logoDot-${theme})`}
                stroke="#FFFFFF"
                strokeWidth="1.5"
              />
            </>
          )}
        </svg>
      </div>
      {!compact && (
        <div className="leading-tight">
          <div className="text-[21px] font-extrabold tracking-tight text-[var(--text-main)]">
            Reminder
          </div>
          <div className="text-[11px] font-medium text-[var(--text-muted)] tracking-tight">
            Save it. Keep it. Find it.
          </div>
        </div>
      )}
    </div>
  );
};
