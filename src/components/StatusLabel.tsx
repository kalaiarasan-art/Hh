import { AlertCircle, AlertTriangle, CheckCircle2 } from 'lucide-react';
import type { HealthStatus } from '../types/health';

interface StatusLabelProps {
  status: HealthStatus;
  label: string;
  compact?: boolean;
}

const STATUS_STYLE: Record<HealthStatus, string> = {
  normal: 'text-emerald-700',
  watch: 'text-amber-700',
  alert: 'text-rose-700',
};

export function StatusLabel({ status, label, compact = false }: StatusLabelProps) {
  const Icon =
    status === 'normal'
      ? CheckCircle2
      : status === 'watch'
        ? AlertTriangle
        : AlertCircle;

  return (
    <span
      className={`inline-flex items-center gap-1 whitespace-nowrap font-medium ${
        compact ? 'text-xs' : 'text-xs'
      } ${STATUS_STYLE[status]}`}
    >
      <Icon className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
      <span>{label}</span>
    </span>
  );
}
