import React from 'react';
import { ArrowUpRight } from 'lucide-react';

interface BentoDonutProps {
  percent: number;
  size?: number;
  strokeWidth?: number;
  accentColor?: string;
  trackColor?: string;
  label?: string;
}

/**
 * Circular KPI Donut Gauge inspired by Modern Bento Data Dashboard.
 */
export const BentoDonut: React.FC<BentoDonutProps> = ({
  percent,
  size = 68,
  strokeWidth = 7,
  accentColor = 'var(--bento-cyan)',
  trackColor = 'var(--bento-dark)',
  label,
}) => {
  const clamped = Math.max(0, Math.min(100, Math.round(percent)));
  const radius = (size - strokeWidth) / 2;
  const circumference = 2 * Math.PI * radius;
  const offset = circumference - (clamped / 100) * circumference;

  return (
    <div className="relative inline-flex items-center justify-center shrink-0" style={{ width: size, height: size }}>
      <svg width={size} height={size} viewBox={`0 0 ${size} ${size}`} className="-rotate-90">
        <circle
          cx={size / 2}
          cy={size / 2}
          r={radius}
          fill="none"
          stroke={trackColor}
          strokeWidth={strokeWidth}
          opacity={0.18}
        />
        <circle
          cx={size / 2}
          cy={size / 2}
          r={radius}
          fill="none"
          stroke={accentColor}
          strokeWidth={strokeWidth}
          strokeDasharray={circumference}
          strokeDashoffset={offset}
          strokeLinecap="round"
        />
      </svg>
      {label !== undefined && (
        <span className="absolute font-display font-extrabold text-xs tabular-nums">
          {label}
        </span>
      )}
    </div>
  );
};

interface BentoBarItem {
  label: string;
  value: number; // 0..100
  highlight?: boolean;
}

interface BentoBarChartProps {
  items: BentoBarItem[];
  height?: number;
  variant?: 'pill' | 'outlined';
}

/**
 * Compact Bento Bar Chart:
 * - 'pill': Rounded solid-ink bars (Ref 2 Wallet tile)
 * - 'outlined': Outlined bars with Electric Cyan highlights (Ref 1 Revenue Growth tile)
 */
export const BentoBarChart: React.FC<BentoBarChartProps> = ({
  items,
  height = 56,
  variant = 'pill',
}) => {
  return (
    <div className="flex items-end gap-1.5 w-full" style={{ height }}>
      {items.map((item, idx) => {
        const pct = Math.max(12, Math.min(100, Math.round(item.value)));
        return (
          <div key={`${item.label}-${idx}`} className="flex-1 flex flex-col items-center justify-end h-full gap-1 min-w-0">
            <div
              title={`${item.label}: ${item.value}%`}
              className={
                variant === 'pill'
                  ? `w-full rounded-full transition-all duration-300 ${
                      item.highlight ? 'bg-[var(--bento-cyan)]' : 'bg-[#111215] dark:bg-[#F2F4F8]'
                    }`
                  : `w-full rounded-t-md border transition-all duration-300 ${
                      item.highlight
                        ? 'bg-[var(--bento-cyan)] border-[#0A0C0F]'
                        : 'bg-transparent border-[var(--edge)] opacity-60'
                    }`
              }
              style={{ height: `${pct}%` }}
            />
          </div>
        );
      })}
    </div>
  );
};

interface BentoStepBarProps {
  current: number;
  total: number;
  label?: string;
}

/**
 * Sleek segmented pill progress bar (Ref 1 Installation 1/6 & Ref 2 Profile 60%).
 */
export const BentoStepBar: React.FC<BentoStepBarProps> = ({ current, total, label }) => {
  const safeTotal = Math.max(1, total);
  const pct = Math.max(0, Math.min(100, Math.round((current / safeTotal) * 100)));

  return (
    <div className="w-full space-y-1.5">
      {label && (
        <div className="flex items-center justify-between text-[11px] font-mono font-semibold">
          <span className="opacity-80">{label}</span>
          <span className="tabular-nums">
            {current}/{safeTotal}
          </span>
        </div>
      )}
      <div className="w-full h-2.5 rounded-full bg-black/15 dark:bg-white/15 overflow-hidden p-[1px]">
        <div
          className="h-full rounded-full bg-[var(--bento-cyan)] transition-all duration-300"
          style={{ width: `${pct}%` }}
        />
      </div>
    </div>
  );
};

interface BentoPulseBadgeProps {
  size?: number;
  active?: boolean;
}

/**
 * Dark circular pulse/waveform badge with Electric Cyan stroke (Ref 1).
 */
export const BentoPulseBadge: React.FC<BentoPulseBadgeProps> = ({ size = 38, active = true }) => (
  <div
    className="rounded-full bg-[#0E0F12] border-2 border-[var(--bento-cyan)] flex items-center justify-center shrink-0"
    style={{ width: size, height: size }}
    aria-hidden="true"
  >
    <svg width={size * 0.62} height={size * 0.62} viewBox="0 0 24 24" fill="none">
      <path
        d="M2 13H6L8.5 6L12 18L15 9.5L17.5 13H22"
        stroke={active ? '#00D4FF' : '#6F7685'}
        strokeWidth="2.2"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  </div>
);

interface BentoArrowButtonProps {
  onClick?: () => void;
  ariaLabel?: string;
  className?: string;
}

export const BentoArrowButton: React.FC<BentoArrowButtonProps> = ({
  onClick,
  ariaLabel = 'Buka detail',
  className = '',
}) => (
  <button
    type="button"
    onClick={onClick}
    aria-label={ariaLabel}
    className={`bento-arrow-btn ${className}`}
  >
    <ArrowUpRight className="w-4 h-4" />
  </button>
);
