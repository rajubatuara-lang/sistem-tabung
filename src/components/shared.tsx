import type { ReactNode } from 'react';

export function SectionCard({
  title,
  action,
  children,
  className = '',
}: {
  title?: string;
  action?: ReactNode;
  children: ReactNode;
  className?: string;
}) {
  return (
    <div className={`bg-white rounded-3xl p-5 sm:p-6 border border-stone-100 shadow-sm ${className}`}>
      {title && (
        <div className="flex items-center justify-between mb-4">
          <h3 className="font-display font-semibold text-stone-900">{title}</h3>
          {action}
        </div>
      )}
      {children}
    </div>
  );
}

export function ProgressBar({
  value,
  color = '#7C9A83',
  height = 'h-2',
}: {
  value: number;
  color?: string;
  height?: string;
}) {
  return (
    <div className={`w-full ${height} rounded-full bg-stone-100 overflow-hidden`}>
      <div
        className={`${height} rounded-full transition-all duration-700 ease-out`}
        style={{ width: `${Math.min(100, Math.max(0, value))}%`, backgroundColor: color }}
      />
    </div>
  );
}

export function EmptyState({
  icon,
  title,
  message,
}: {
  icon: ReactNode;
  title: string;
  message: string;
}) {
  return (
    <div className="flex flex-col items-center justify-center text-center py-10 px-4">
      <div className="w-14 h-14 rounded-2xl bg-sage-50 flex items-center justify-center text-sage-600 mb-3">
        {icon}
      </div>
      <p className="font-medium text-stone-700">{title}</p>
      <p className="text-sm text-stone-400 mt-1 max-w-xs">{message}</p>
    </div>
  );
}

export function PageHeader({ title, subtitle }: { title: string; subtitle?: string }) {
  return (
    <div className="mb-6">
      <h1 className="font-display text-2xl sm:text-3xl font-semibold text-stone-900">{title}</h1>
      {subtitle && <p className="text-sm text-stone-500 mt-1">{subtitle}</p>}
    </div>
  );
}
