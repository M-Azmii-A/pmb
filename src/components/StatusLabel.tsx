import { CheckCircle2, Clock3, AlertCircle, Lock } from 'lucide-react';

export type StatusKind = 'success' | 'warning' | 'danger' | 'info' | 'muted';

interface StatusLabelProps {
  kind: StatusKind;
  label: string;
}

const STYLES: Record<StatusKind, string> = {
  success:
    'text-emerald-700 bg-emerald-50 border-emerald-200 dark:text-emerald-300 dark:bg-emerald-950/60 dark:border-emerald-800',
  warning:
    'text-amber-700 bg-amber-50 border-amber-200 dark:text-amber-300 dark:bg-amber-950/60 dark:border-amber-800',
  danger:
    'text-red-700 bg-red-50 border-red-200 dark:text-red-300 dark:bg-red-950/60 dark:border-red-800',
  info: 'text-blue-700 bg-blue-50 border-blue-200 dark:text-blue-300 dark:bg-blue-950/60 dark:border-blue-800',
  muted:
    'text-slate-600 bg-slate-100 border-slate-200 dark:text-slate-300 dark:bg-slate-800 dark:border-slate-700',
};

export function StatusLabel({ kind, label }: StatusLabelProps) {
  const Icon =
    kind === 'success'
      ? CheckCircle2
      : kind === 'warning' || kind === 'info'
        ? Clock3
        : kind === 'danger'
          ? AlertCircle
          : Lock;

  return (
    <span
      className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-md border text-xs font-medium whitespace-nowrap shrink-0 transition-colors duration-300 motion-reduce:transition-none ${STYLES[kind]}`}
    >
      <Icon className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
      <span>{label}</span>
    </span>
  );
}
