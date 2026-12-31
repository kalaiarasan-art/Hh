import { useMemo, useState } from 'react';
import { Check, Plus, RotateCcw, Search, Trash2 } from 'lucide-react';
import type { BodyArea, SymptomEntry } from '../types/health';
import { StatusLabel } from './StatusLabel';

interface SymptomsViewProps {
  symptoms: SymptomEntry[];
  onToggleStatus: (id: string) => void;
  onDeleteSymptom: (id: string) => void;
  onOpenLogSymptom: () => void;
}

const BODY_AREAS: Array<BodyArea | 'all'> = [
  'all',
  'Head / Neurological',
  'Chest / Respiratory',
  'Digestive',
  'Musculoskeletal',
  'Energy / Fatigue',
  'Skin / Other',
];

export function SymptomsView({
  symptoms,
  onToggleStatus,
  onDeleteSymptom,
  onOpenLogSymptom,
}: SymptomsViewProps) {
  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState<'all' | 'active' | 'resolved'>('all');
  const [areaFilter, setAreaFilter] = useState<BodyArea | 'all'>('all');

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    return [...symptoms]
      .sort((a, b) => new Date(b.recordedAt).getTime() - new Date(a.recordedAt).getTime())
      .filter((s) => {
        if (statusFilter !== 'all' && s.status !== statusFilter) return false;
        if (areaFilter !== 'all' && s.bodyArea !== areaFilter) return false;
        if (q) {
          const hay = `${s.name} ${s.bodyArea} ${s.note ?? ''}`.toLowerCase();
          if (!hay.includes(q)) return false;
        }
        return true;
      });
  }, [symptoms, search, statusFilter, areaFilter]);

  const activeCount = symptoms.filter((s) => s.status === 'active').length;
  const resolvedCount = symptoms.filter((s) => s.status === 'resolved').length;
  const highSeverityCount = symptoms.filter(
    (s) => s.status === 'active' && s.severity >= 4,
  ).length;

  return (
    <div className="space-y-5">
      {/* Compact Summary Row */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        <div className="rounded-xl border border-slate-200 bg-white p-4">
          <p className="text-xs text-slate-500">Active Symptoms</p>
          <p className="mt-1 font-mono text-2xl font-semibold text-slate-900 tabular-nums">
            {activeCount}
          </p>
        </div>
        <div className="rounded-xl border border-slate-200 bg-white p-4">
          <p className="text-xs text-slate-500">High Severity (4–5/5)</p>
          <p className={`mt-1 font-mono text-2xl font-semibold tabular-nums ${highSeverityCount > 0 ? 'text-rose-700' : 'text-slate-900'}`}>
            {highSeverityCount}
          </p>
        </div>
        <div className="rounded-xl border border-slate-200 bg-white p-4">
          <p className="text-xs text-slate-500">Resolved Issues</p>
          <p className="mt-1 font-mono text-2xl font-semibold text-emerald-700 tabular-nums">
            {resolvedCount}
          </p>
        </div>
      </div>

      {/* Filter Bar */}
      <div className="rounded-xl border border-slate-200 bg-white p-4 flex flex-col lg:flex-row lg:items-center justify-between gap-3">
        <div className="flex flex-col sm:flex-row sm:items-center gap-3 flex-1">
          <div className="relative flex-1 max-w-sm">
            <Search className="h-4 w-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" aria-hidden="true" />
            <label htmlFor="symptoms-search" className="sr-only">
              Search symptoms
            </label>
            <input
              id="symptoms-search"
              type="search"
              placeholder="Search symptoms or notes..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              className="w-full rounded-lg border border-slate-300 bg-white pl-9 pr-3 py-2 text-sm text-slate-900 focus:border-teal-600 focus:outline-none focus:ring-2 focus:ring-teal-600/20"
            />
          </div>

          <label htmlFor="symptoms-area-filter" className="sr-only">
            Filter by body area
          </label>
          <select
            id="symptoms-area-filter"
            value={areaFilter}
            onChange={(e) => setAreaFilter(e.target.value as BodyArea | 'all')}
            className="rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm text-slate-700 focus:border-teal-600 focus:outline-none focus:ring-2 focus:ring-teal-600/20"
          >
            {BODY_AREAS.map((area) => (
              <option key={area} value={area}>
                {area === 'all' ? 'All Body Areas' : area}
              </option>
            ))}
          </select>

          <div className="flex items-center gap-1 rounded-lg bg-slate-100 p-1" role="group" aria-label="Symptom status filter">
            {(['all', 'active', 'resolved'] as const).map((st) => (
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
                {st}
              </button>
            ))}
          </div>
        </div>

        <button
          type="button"
          onClick={onOpenLogSymptom}
          className="inline-flex items-center justify-center gap-1.5 rounded-lg bg-teal-700 px-3.5 py-2 text-xs font-medium text-white hover:bg-teal-800 transition-colors whitespace-nowrap shrink-0"
        >
          <Plus className="h-3.5 w-3.5" aria-hidden="true" />
          <span>Log Symptom</span>
        </button>
      </div>

      {/* Symptom List */}
      <div className="rounded-xl border border-slate-200 bg-white overflow-hidden">
        {filtered.length === 0 ? (
          <div className="px-6 py-14 text-center">
            <p className="text-sm font-medium text-slate-800">
              {symptoms.length === 0 ? 'No symptoms logged yet' : 'No symptoms match your filters'}
            </p>
            <p className="mt-1 text-xs text-slate-500">
              {symptoms.length === 0
                ? 'Track headaches, fatigue, discomfort, or other indications with severity ratings.'
                : 'Try adjusting your search or switching the status filter.'}
            </p>
            {symptoms.length === 0 && (
              <button
                type="button"
                onClick={onOpenLogSymptom}
                className="mt-4 inline-flex items-center gap-1.5 rounded-lg bg-teal-700 px-4 py-2 text-xs font-medium text-white hover:bg-teal-800 transition-colors"
              >
                <Plus className="h-3.5 w-3.5" aria-hidden="true" />
                <span>Log First Symptom</span>
              </button>
            )}
          </div>
        ) : (
          <ul className="divide-y divide-slate-100">
            {filtered.map((s) => (
              <li
                key={s.id}
                className="flex flex-col md:flex-row md:items-center justify-between gap-4 px-5 py-4 hover:bg-slate-50/70 transition-colors"
              >
                <div className="min-w-0 flex-1 space-y-1">
                  <div className="flex flex-wrap items-center gap-x-2.5 gap-y-1">
                    <h3 className="font-display text-sm font-semibold text-slate-900">{s.name}</h3>
                    <span className="text-xs text-slate-400">·</span>
                    <StatusLabel
                      status={s.status === 'resolved' ? 'normal' : s.severity >= 4 ? 'alert' : 'watch'}
                      label={s.status === 'resolved' ? 'Resolved' : 'Active'}
                      compact
                    />
                  </div>
                  <p className="text-xs text-slate-500">
                    {s.bodyArea}
                    <span className="mx-1.5 text-slate-300">·</span>
                    Severity <span className="font-mono text-slate-700 tabular-nums">{s.severity}/5</span>
                    {s.durationMinutes ? (
                      <>
                        <span className="mx-1.5 text-slate-300">·</span>
                        <span className="font-mono tabular-nums">{s.durationMinutes} min</span>
                      </>
                    ) : null}
                    <span className="mx-1.5 text-slate-300">·</span>
                    {new Date(s.recordedAt).toLocaleString(undefined, {
                      month: 'short',
                      day: 'numeric',
                      hour: 'numeric',
                      minute: '2-digit',
                    })}
                  </p>
                  {s.note && <p className="text-xs text-slate-600 pt-0.5">{s.note}</p>}
                </div>

                {/* Severity Bar */}
                <div className="flex items-center gap-4 shrink-0">
                  <div className="flex items-center gap-1" aria-hidden="true">
                    {[1, 2, 3, 4, 5].map((n) => (
                      <span
                        key={n}
                        className={`h-2 w-4 rounded-[2px] ${
                          n <= s.severity
                            ? s.status === 'resolved'
                              ? 'bg-emerald-500'
                              : s.severity >= 4
                                ? 'bg-rose-600'
                                : s.severity === 3
                                  ? 'bg-amber-500'
                                  : 'bg-teal-600'
                            : 'bg-slate-200'
                        }`}
                      />
                    ))}
                  </div>

                  <div className="flex items-center gap-2">
                    <button
                      type="button"
                      onClick={() => onToggleStatus(s.id)}
                      className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 bg-white px-3 py-1.5 text-xs font-medium text-slate-700 hover:bg-slate-50 transition-colors whitespace-nowrap"
                    >
                      {s.status === 'active' ? (
                        <>
                          <Check className="h-3.5 w-3.5 text-emerald-700" aria-hidden="true" />
                          <span>Mark Resolved</span>
                        </>
                      ) : (
                        <>
                          <RotateCcw className="h-3.5 w-3.5 text-slate-500" aria-hidden="true" />
                          <span>Reopen</span>
                        </>
                      )}
                    </button>

                    <button
                      type="button"
                      onClick={() => onDeleteSymptom(s.id)}
                      aria-label={`Delete symptom ${s.name}`}
                      className="inline-flex h-8 w-8 items-center justify-center rounded-md text-slate-400 hover:bg-rose-50 hover:text-rose-700 transition-colors"
                    >
                      <Trash2 className="h-4 w-4" aria-hidden="true" />
                    </button>
                  </div>
                </div>
              </li>
            ))}
          </ul>
        )}
      </div>
    </div>
  );
}
