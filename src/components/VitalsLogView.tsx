import { useMemo, useState } from 'react';
import { Download, Plus, Search, Trash2 } from 'lucide-react';
import type { CustomTargets, HealthStatus, VitalReading, VitalType } from '../types/health';
import {
  ALL_VITAL_TYPES,
  VITAL_META,
  evaluateVital,
  formatVitalValue,
  getSortedVitals,
} from '../utils/healthEngine';
import { StatusLabel } from './StatusLabel';

interface VitalsLogViewProps {
  vitals: VitalReading[];
  targets: CustomTargets;
  onDeleteVital: (id: string) => void;
  onExportCsv: () => void;
  onOpenLogVital: () => void;
}

export function VitalsLogView({
  vitals,
  targets,
  onDeleteVital,
  onExportCsv,
  onOpenLogVital,
}: VitalsLogViewProps) {
  const [search, setSearch] = useState('');
  const [typeFilter, setTypeFilter] = useState<VitalType | 'all'>('all');
  const [statusFilter, setStatusFilter] = useState<HealthStatus | 'all'>('all');

  const rows = useMemo(() => {
    const q = search.trim().toLowerCase();
    return getSortedVitals(vitals)
      .map((reading) => ({
        reading,
        meta: VITAL_META[reading.type],
        evaluation: evaluateVital(
          reading.type,
          reading.value,
          reading.secondaryValue,
          reading.context,
          targets,
        ),
      }))
      .filter(({ reading, meta, evaluation }) => {
        if (typeFilter !== 'all' && reading.type !== typeFilter) return false;
        if (statusFilter !== 'all' && evaluation.status !== statusFilter) return false;
        if (q) {
          const hay = `${meta.label} ${reading.note ?? ''} ${evaluation.label} ${formatVitalValue(reading.type, reading.value, reading.secondaryValue)}`.toLowerCase();
          if (!hay.includes(q)) return false;
        }
        return true;
      });
  }, [vitals, search, typeFilter, statusFilter, targets]);

  return (
    <div className="space-y-4">
      <div className="rounded-xl border border-slate-200 bg-white p-4 flex flex-col lg:flex-row lg:items-center justify-between gap-3">
        <div className="flex flex-col sm:flex-row sm:items-center gap-3 flex-1">
          <div className="relative flex-1 max-w-sm">
            <Search className="h-4 w-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" aria-hidden="true" />
            <label htmlFor="vitals-search" className="sr-only">
              Search vital readings
            </label>
            <input
              id="vitals-search"
              type="search"
              placeholder="Search metric, note, or status..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              className="w-full rounded-lg border border-slate-300 bg-white pl-9 pr-3 py-2 text-sm text-slate-900 focus:border-teal-600 focus:outline-none focus:ring-2 focus:ring-teal-600/20"
            />
          </div>

          <label htmlFor="vitals-type-filter" className="sr-only">
            Filter by metric
          </label>
          <select
            id="vitals-type-filter"
            value={typeFilter}
            onChange={(e) => setTypeFilter(e.target.value as VitalType | 'all')}
            className="rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm text-slate-700 focus:border-teal-600 focus:outline-none focus:ring-2 focus:ring-teal-600/20"
          >
            <option value="all">All Metrics</option>
            {ALL_VITAL_TYPES.map((vt) => (
              <option key={vt} value={vt}>
                {VITAL_META[vt].label}
              </option>
            ))}
          </select>

          <div className="flex items-center gap-1 rounded-lg bg-slate-100 p-1" role="group" aria-label="Status filter">
            {(['all', 'normal', 'watch', 'alert'] as const).map((st) => (
              <button
                key={st}
                type="button"
                onClick={() => setStatusFilter(st)}
                className={`rounded-md px-2.5 py-1 text-xs font-medium capitalize transition-colors whitespace-nowrap ${
                  statusFilter === st
                    ? 'bg-white text-slate-900 shadow-sm'
                    : 'text-slate-600 hover:text-slate-900'
                }`}
              >
                {st === 'all' ? 'All' : st === 'watch' ? 'Elevated' : st}
              </button>
            ))}
          </div>
        </div>

        <button
          type="button"
          onClick={onExportCsv}
          className="inline-flex items-center justify-center gap-1.5 rounded-lg border border-slate-200 bg-white px-3.5 py-2 text-xs font-medium text-slate-700 hover:bg-slate-50 transition-colors whitespace-nowrap shrink-0"
        >
          <Download className="h-3.5 w-3.5" aria-hidden="true" />
          <span>Export CSV</span>
        </button>
      </div>

      <div className="rounded-xl border border-slate-200 bg-white overflow-hidden">
        {rows.length === 0 ? (
          <div className="px-6 py-14 text-center">
            <p className="text-sm font-medium text-slate-800">
              {vitals.length === 0 ? 'No vital readings logged yet' : 'No readings match your current filters'}
            </p>
            <p className="mt-1 text-xs text-slate-500">
              {vitals.length === 0
                ? 'Start monitoring your health by recording blood pressure, pulse, SpO₂, or glucose.'
                : 'Clear your search or choose a different metric or status filter.'}
            </p>
            {vitals.length === 0 && (
              <button
                type="button"
                onClick={onOpenLogVital}
                className="mt-4 inline-flex items-center gap-1.5 rounded-lg bg-teal-700 px-4 py-2 text-xs font-medium text-white hover:bg-teal-800 transition-colors"
              >
                <Plus className="h-3.5 w-3.5" aria-hidden="true" />
                <span>Log First Reading</span>
              </button>
            )}
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="border-b border-slate-200 bg-slate-50/75 text-xs font-medium text-slate-500">
                  <th className="px-5 py-3">Date &amp; Time</th>
                  <th className="px-4 py-3">Metric</th>
                  <th className="px-4 py-3 text-right">Reading</th>
                  <th className="px-4 py-3">Status</th>
                  <th className="px-4 py-3">Note</th>
                  <th className="px-5 py-3 text-right">Action</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 text-sm">
                {rows.map(({ reading, meta, evaluation }) => (
                  <tr key={reading.id} className="hover:bg-slate-50/80 transition-colors">
                    <td className="px-5 py-3 font-mono text-xs text-slate-600 whitespace-nowrap tabular-nums">
                      {new Date(reading.recordedAt).toLocaleString(undefined, {
                        month: 'short',
                        day: 'numeric',
                        hour: 'numeric',
                        minute: '2-digit',
                      })}
                    </td>
                    <td className="px-4 py-3 font-medium text-slate-900 whitespace-nowrap">
                      {meta.label}
                      {reading.context && (
                        <span className="ml-1.5 text-xs font-normal text-slate-400">
                          · {reading.context === 'post_meal' ? 'Post-meal' : 'Fasting'}
                        </span>
                      )}
                    </td>
                    <td className="px-4 py-3 text-right font-mono text-sm font-semibold text-slate-900 whitespace-nowrap tabular-nums">
                      {formatVitalValue(reading.type, reading.value, reading.secondaryValue)}{' '}
                      <span className="text-xs font-normal text-slate-500">{meta.unit}</span>
                    </td>
                    <td className="px-4 py-3 whitespace-nowrap">
                      <StatusLabel status={evaluation.status} label={evaluation.label} compact />
                    </td>
                    <td className="px-4 py-3 text-xs text-slate-500 max-w-xs truncate">
                      {reading.note || '—'}
                    </td>
                    <td className="px-5 py-3 text-right whitespace-nowrap">
                      <button
                        type="button"
                        onClick={() => onDeleteVital(reading.id)}
                        aria-label={`Delete ${meta.label} reading ${formatVitalValue(reading.type, reading.value, reading.secondaryValue)}`}
                        className="inline-flex h-8 w-8 items-center justify-center rounded-md text-slate-400 hover:bg-rose-50 hover:text-rose-700 transition-colors"
                      >
                        <Trash2 className="h-4 w-4" aria-hidden="true" />
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>

      <p className="text-xs text-slate-500 font-mono tabular-nums">
        Showing {rows.length} of {vitals.length} total readings
      </p>
    </div>
  );
}
