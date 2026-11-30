import React, { useRef } from 'react';
import type { StatusVariant } from '../types/campus';

export function TiltCard({
  children,
  className = '',
}: {
  children: React.ReactNode;
  className?: string;
}) {
  const cardRef = useRef<HTMLDivElement>(null);

  const handleMouseMove = (e: React.MouseEvent<HTMLDivElement>) => {
    const el = cardRef.current;
    if (!el) return;
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    const rect = el.getBoundingClientRect();
    const x = (e.clientX - rect.left) / rect.width - 0.5;
    const y = (e.clientY - rect.top) / rect.height - 0.5;
    const rotateX = (-y * 4).toFixed(2);
    const rotateY = (x * 4).toFixed(2);
    el.style.transform = `perspective(900px) translateY(-4px) rotateX(${rotateX}deg) rotateY(${rotateY}deg)`;
  };

  const handleMouseLeave = () => {
    const el = cardRef.current;
    if (!el) return;
    el.style.transform = '';
  };

  return (
    <div
      ref={cardRef}
      onMouseMove={handleMouseMove}
      onMouseLeave={handleMouseLeave}
      className={`glossy-card bg-light-surface border border-border rounded-xl ${className}`}
    >
      {children}
    </div>
  );
}

export function StatCard({
  label,
  value,
  sub,
  icon,
}: {
  label: string;
  value: string;
  sub: string;
  icon: string;
}) {
  return (
    <TiltCard className="p-6 flex items-start justify-between gap-3">
      <div className="min-w-0">
        <div className="text-[11px] leading-[14px] tracking-[0.25px] font-semibold text-text-muted uppercase">
          {label}
        </div>
        <div className="font-headline text-[26px] leading-[34px] font-bold tracking-[-0.5px] text-text-primary tabular-nums mt-2">
          {value}
        </div>
        <div className="text-[12px] leading-[16px] font-medium text-text-muted mt-1">{sub}</div>
      </div>
      <div className="w-10 h-10 rounded-lg bg-primary-subtle text-accent-cobalt flex items-center justify-center shrink-0">
        <span className="material-symbols-outlined">{icon}</span>
      </div>
    </TiltCard>
  );
}

export function ProgressRow({ label, pct }: { label: string; pct: number }) {
  return (
    <div>
      <div className="flex items-center justify-between text-[12px] leading-[16px] mb-1">
        <span className="text-text-secondary font-medium">{label}</span>
        <span className="text-text-primary font-semibold tabular-nums">{pct}%</span>
      </div>
      <div className="w-full h-2 rounded-full bg-light-background border border-border-light overflow-hidden">
        <div className="h-full bg-primary rounded-full transition-all duration-300" style={{ width: `${pct}%` }} />
      </div>
    </div>
  );
}

const STATUS_BADGE_MAP: Record<StatusVariant, string> = {
  success: 'bg-success-subtle text-success border-success-border',
  warning: 'bg-warning-subtle text-warning border-warning-border',
  error: 'bg-error-subtle text-error border-error-border',
  info: 'bg-info-subtle text-info border-info-border',
  completed:
    'bg-[#0047AB]/12 text-[#0047AB] border-[#0047AB]/35 dark:bg-[#0047AB]/30 dark:text-[#93C5FD] dark:border-[#0047AB]',
  ongoing:
    'bg-sky-500/15 text-sky-800 border-sky-500/40 dark:bg-sky-500/20 dark:text-sky-300 dark:border-sky-400/60',
  upcoming:
    'bg-[#800020]/12 text-[#800020] border-[#800020]/35 dark:bg-[#800020]/35 dark:text-rose-300 dark:border-[#9F1239]',
  scheduled:
    'bg-violet-500/12 text-violet-800 border-violet-500/35 dark:bg-violet-500/20 dark:text-violet-200 dark:border-violet-400/55',
};

export function StatusBadge({ text, variant }: { text: string; variant: StatusVariant }) {
  const cls = STATUS_BADGE_MAP[variant] || STATUS_BADGE_MAP.info;
  return (
    <span
      className={`inline-flex items-center px-2 py-1 rounded-md text-[11px] leading-[14px] font-semibold border whitespace-nowrap shrink-0 ${cls}`}
    >
      {text}
    </span>
  );
}

export function ScheduleRow({
  time,
  subject,
  meta,
  badgeText,
  variant,
}: {
  time: string;
  subject: string;
  meta: string;
  badgeText: string;
  variant: StatusVariant;
}) {
  return (
    <div className="glossy-inset p-3 rounded-lg bg-light-background border border-border-light flex items-center justify-between gap-3">
      <div className="flex items-center gap-3 min-w-0">
        <span className="text-[14px] leading-[20px] font-semibold text-accent-cobalt tabular-nums shrink-0">
          {time}
        </span>
        <div className="min-w-0">
          <div className="text-[14px] leading-[20px] font-semibold text-text-primary truncate">{subject}</div>
          <div className="text-[12px] leading-[16px] font-medium text-text-muted truncate">{meta}</div>
        </div>
      </div>
      <StatusBadge text={badgeText} variant={variant} />
    </div>
  );
}
