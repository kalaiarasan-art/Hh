import {
  AlertCircle,
  AlertTriangle,
  ArrowDownRight,
  ArrowRight,
  ArrowUpRight,
  Check,
  Minus,
  Plus,
} from 'lucide-react';
import type {
  ActiveView,
  CustomTargets,
  DoseLog,
  HealthIndication,
  Medication,
  SymptomEntry,
  TimeRange,
  VitalReading,
  VitalType,
} from '../types/health';
import {
  VITAL_META,
  VITAL_ORDER,
  calculateMedicationAdherence,
  computeSummaryStats,
  computeTrend,
  evaluateVital,
  filterVitalsByRange,
  formatVitalValue,
  getDateKey,
  getSortedVitals,
} from '../utils/healthEngine';
import { MiniSparkline, TrendChart } from './Charts';
import { StatusLabel } from './StatusLabel';

interface OverviewViewProps {
  vitals: VitalReading[];
  symptoms: SymptomEntry[];
  medications: Medication[];
  doseLogs: DoseLog[];
  indications: HealthIndication[];
  dismissedCount: number;
  targets: CustomTargets;
  selectedMetric: VitalType;
  timeRange: TimeRange;
  onSelectMetric: (metric: VitalType) => void;
  onChangeTimeRange: (range: TimeRange) => void;
  onDismissIndication: (id: string) => void;
  onRestoreIndications: () => void;
  onNavigate: (view: ActiveView) => void;
  onToggleDose: (medicationId: string, date: string) => void;
  onQuickLogVital: (metric: VitalType) => void;
  onQuickLogSymptom: () => void;
}

const TIME_RANGES: Array<{ id: TimeRange; label: string }> = [
  { id: '7d', label: '7D' },
  { id: '14d', label: '14D' },
  { id: '30d', label: '30D' },
  { id: 'all', label: 'All' },
];

export function OverviewView({
  vitals,
  symptoms,
  medications,
  doseLogs,
  indications,
  dismissedCount,
  targets,
  selectedMetric,
  timeRange,
  onSelectMetric,
  onChangeTimeRange,
  onDismissIndication,
  onRestoreIndications,
  onNavigate,
  onToggleDose,
  onQuickLogVital,
  onQuickLogSymptom,
}: OverviewViewProps) {
  const todayKey = getDateKey();
  const activeMeds = medications.filter((m) => m.active);
  const adherence = calculateMedicationAdherence(medications, doseLogs, 7);
  const recentSymptoms = [...symptoms]
    .sort((a, b) => new Date(b.recordedAt).getTime() - new Date(a.recordedAt).getTime())
    .slice(0, 4);

  const rangedSelectedReadings = filterVitalsByRange(
    getSortedVitals(vitals, selectedMetric),
    timeRange,
  );
  const selectedStats = computeSummaryStats(rangedSelectedReadings, selectedMetric);
  const selectedMeta = VITAL_META[selectedMetric];

  return (
    <div className="space-y-5">
      {/* Priority Health Indications */}
      {(indications.length > 0 || dismissedCount > 0) && (
        <section aria-labelledby="indications-heading" className="rounded-xl border border-slate-200 bg-white overflow-hidden">
          <div className="flex items-center justify-between px-5 py-3.5 border-b border-slate-100">
            <div className="flex items-center gap-2">
              <h2 id="indications-heading" className="font-display text-sm font-semibold text-slate-900">
                Active Health Indications
              </h2>
              <span className="text-xs text-slate-400">·</span>
              <span className="text-xs text-slate-500 font-mono tabular-nums">
                {indications.length} flagged
              </span>
            </div>
            {dismissedCount > 0 && (
              <button
                type="button"
                onClick={onRestoreIndications}
                className="text-xs font-medium text-teal-700 hover:text-teal-800 whitespace-nowrap"
              >
                Show acknowledged ({dismissedCount})
              </button>
            )}
          </div>

          {indications.length === 0 ? (
            <div className="px-5 py-4 text-xs text-slate-500">
              All current indications have been acknowledged. New out-of-range readings will appear here automatically.
            </div>
          ) : (
            <ul className="divide-y divide-slate-100">
              {indications.map((ind) => {
                const isAlert = ind.severity === 'alert';
                return (
                  <li
                    key={ind.id}
                    className={`flex flex-col sm:flex-row sm:items-center justify-between gap-3 px-5 py-3.5 ${
                      isAlert ? 'bg-rose-50/45' : 'bg-amber-50/35'
                    }`}
                  >
                    <div className="flex items-start gap-3 min-w-0">
                      {isAlert ? (
                        <AlertCircle className="h-4.5 w-4.5 text-rose-700 shrink-0 mt-0.5" aria-hidden="true" />
                      ) : (
                        <AlertTriangle className="h-4.5 w-4.5 text-amber-700 shrink-0 mt-0.5" aria-hidden="true" />
                      )}
                      <div className="min-w-0">
                        <p className="text-sm font-medium text-slate-900">{ind.title}</p>
                        <p className="mt-0.5 text-xs text-slate-600">
                          {ind.summary}{' '}
                          <span className="text-slate-400">· {ind.sourceLabel}</span>
                        </p>
                      </div>
                    </div>

                    <div className="flex items-center gap-3 pl-7 sm:pl-0 shrink-0">
                      <button
                        type="button"
                        onClick={() => {
                          if (ind.section === 'b12' || ind.section === 'symptoms' || ind.section === 'medications') {
                            onNavigate(ind.section);
                          } else if (ind.metricType) {
                            onSelectMetric(ind.metricType);
                          } else {
                            onNavigate(ind.section);
                          }
                        }}
                        className="inline-flex items-center gap-1 text-xs font-medium text-teal-800 hover:text-teal-900 whitespace-nowrap"
                      >
                        <span>{ind.actionLabel}</span>
                        <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
                      </button>
                      <button
                        type="button"
                        onClick={() => onDismissIndication(ind.id)}
                        className="text-xs font-medium text-slate-500 hover:text-slate-800 whitespace-nowrap"
                      >
                        Acknowledge
                      </button>
                    </div>
                  </li>
                );
              })}
            </ul>
          )}
        </section>
      )}

      {/* 6-Metric Vitals Snapshot Grid */}
      <section aria-labelledby="vitals-grid-heading">
        <div className="mb-3 flex items-center justify-between">
          <h2 id="vitals-grid-heading" className="font-display text-sm font-semibold text-slate-900">
            Latest Vital Readings
          </h2>
          <button
            type="button"
            onClick={() => onNavigate('vitals')}
            className="text-xs font-medium text-slate-600 hover:text-teal-700 whitespace-nowrap"
          >
            View full log
          </button>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-3 gap-4">
          {VITAL_ORDER.map((type) => {
            const meta = VITAL_META[type];
            const sorted = getSortedVitals(vitals, type);
            const latest = sorted[0];
            const trend = computeTrend(sorted, type);
            const evaluation = latest
              ? evaluateVital(type, latest.value, latest.secondaryValue, latest.context, targets)
              : null;
            const isSelected = selectedMetric === type;

            const TrendIcon =
              trend.direction === 'rising'
                ? ArrowUpRight
                : trend.direction === 'falling'
                  ? ArrowDownRight
                  : Minus;

            const sparkColor =
              evaluation?.status === 'alert'
                ? '#be123c'
                : evaluation?.status === 'watch'
                  ? '#b45309'
                  : '#0f766e';

            return (
              <button
                key={type}
                type="button"
                onClick={() => onSelectMetric(type)}
                aria-pressed={isSelected}
                className={`group flex flex-col justify-between rounded-xl border bg-white p-4 text-left transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-teal-600 ${
                  isSelected
                    ? 'border-teal-600 ring-1 ring-teal-600/20'
                    : 'border-slate-200 hover:border-slate-300'
                }`}
              >
                <div className="flex w-full items-center justify-between gap-2">
                  <span className="text-xs font-medium text-slate-600">{meta.label}</span>
                  {evaluation ? (
                    <StatusLabel status={evaluation.status} label={evaluation.label} compact />
                  ) : (
                    <span className="text-xs text-slate-400">No data</span>
                  )}
                </div>

                <div className="mt-3 flex w-full items-end justify-between gap-3">
                  <div>
                    <div className="flex items-baseline gap-1.5">
                      <span className="font-mono text-2xl font-semibold tracking-tight text-slate-900 tabular-nums">
                        {latest
                          ? formatVitalValue(type, latest.value, latest.secondaryValue)
                          : '—'}
                      </span>
                      <span className="font-mono text-xs text-slate-500">{meta.unit}</span>
                    </div>
                    <div className="mt-1 flex items-center gap-1.5 text-xs text-slate-500">
                      {latest ? (
                        <>
                          <TrendIcon className="h-3.5 w-3.5 text-slate-400" aria-hidden="true" />
                          <span className="font-mono tabular-nums">
                            {trend.delta > 0 ? `+${trend.delta}` : trend.delta}
                          </span>
                          <span aria-hidden="true">·</span>
                          <span>
                            {new Date(latest.recordedAt).toLocaleDateString(undefined, {
                              month: 'short',
                              day: 'numeric',
                            })}
                          </span>
                        </>
                      ) : (
                        <span>Click chart action to log</span>
                      )}
                    </div>
                  </div>

                  <MiniSparkline readings={sorted} color={sparkColor} />
                </div>
              </button>
            );
          })}
        </div>
      </section>

      {/* Focused Interactive Trend Chart */}
      <section aria-labelledby="trend-chart-heading" className="rounded-xl border border-slate-200 bg-white p-5">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-3 pb-4 border-b border-slate-100">
          <div>
            <h2 id="trend-chart-heading" className="font-display text-base font-semibold text-slate-900">
              {selectedMeta.label} Trend
            </h2>
            <p className="mt-0.5 text-xs text-slate-500">
              {selectedMeta.referenceText} · {rangedSelectedReadings.length} reading
              {rangedSelectedReadings.length === 1 ? '' : 's'} shown
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <div className="flex items-center gap-1 rounded-lg bg-slate-100 p-1" role="group" aria-label="Chart timeframe">
              {TIME_RANGES.map((range) => (
                <button
                  key={range.id}
                  type="button"
                  onClick={() => onChangeTimeRange(range.id)}
                  className={`rounded-md px-2.5 py-1 text-xs font-medium transition-colors whitespace-nowrap ${
                    timeRange === range.id
                      ? 'bg-white text-slate-900 shadow-sm'
                      : 'text-slate-600 hover:text-slate-900'
                  }`}
                >
                  {range.label}
                </button>
              ))}
            </div>
            <button
              type="button"
              onClick={() => onQuickLogVital(selectedMetric)}
              className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 bg-white px-3 py-1.5 text-xs font-medium text-slate-700 hover:bg-slate-50 transition-colors whitespace-nowrap"
            >
              <Plus className="h-3.5 w-3.5" aria-hidden="true" />
              <span>Add {selectedMeta.shortLabel}</span>
            </button>
          </div>
        </div>

        <div className="mt-4">
          <TrendChart type={selectedMetric} readings={rangedSelectedReadings} />
        </div>

        <div className="mt-4 grid grid-cols-2 sm:grid-cols-4 gap-4 pt-4 border-t border-slate-100 text-xs">
          <div>
            <span className="text-slate-500">Average</span>
            <p className="mt-0.5 font-mono text-sm font-semibold text-slate-900 tabular-nums">
              {selectedStats.avg !== null
                ? selectedMetric === 'blood_pressure' && selectedStats.avgSecondary !== null
                  ? `${Math.round(selectedStats.avg)}/${Math.round(selectedStats.avgSecondary)} ${selectedMeta.unit}`
                  : `${selectedStats.avg.toFixed(selectedMeta.decimals)} ${selectedMeta.unit}`
                : '—'}
            </p>
          </div>
          <div>
            <span className="text-slate-500">Lowest</span>
            <p className="mt-0.5 font-mono text-sm font-semibold text-slate-900 tabular-nums">
              {selectedStats.min !== null
                ? `${selectedStats.min.toFixed(selectedMeta.decimals)} ${selectedMeta.unit}`
                : '—'}
            </p>
          </div>
          <div>
            <span className="text-slate-500">Highest</span>
            <p className="mt-0.5 font-mono text-sm font-semibold text-slate-900 tabular-nums">
              {selectedStats.max !== null
                ? `${selectedStats.max.toFixed(selectedMeta.decimals)} ${selectedMeta.unit}`
                : '—'}
            </p>
          </div>
          <div>
            <span className="text-slate-500">Samples</span>
            <p className="mt-0.5 font-mono text-sm font-semibold text-slate-900 tabular-nums">
              {selectedStats.count}
            </p>
          </div>
        </div>
      </section>

      {/* Bottom Split: Today's Medication Check-in + Recent Symptoms */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <section aria-labelledby="meds-today-heading" className="rounded-xl border border-slate-200 bg-white flex flex-col">
          <div className="flex items-center justify-between px-5 py-4 border-b border-slate-100">
            <div>
              <h2 id="meds-today-heading" className="font-display text-sm font-semibold text-slate-900">
                Today’s Medications
              </h2>
              <p className="mt-0.5 text-xs text-slate-500 font-mono tabular-nums">
                {adherence.percentage}% 7-day adherence · {adherence.taken}/{adherence.scheduled} doses
              </p>
            </div>
            <button
              type="button"
              onClick={() => onNavigate('medications')}
              className="text-xs font-medium text-teal-700 hover:text-teal-800 whitespace-nowrap"
            >
              Manage schedule
            </button>
          </div>

          {activeMeds.length === 0 ? (
            <div className="p-5 text-sm text-slate-500">
              No active medications scheduled yet.
            </div>
          ) : (
            <ul className="divide-y divide-slate-100">
              {activeMeds.map((med) => {
                const taken = doseLogs.some(
                  (d) => d.medicationId === med.id && d.date === todayKey,
                );
                return (
                  <li key={med.id} className="flex items-center justify-between gap-3 px-5 py-3.5">
                    <div className="min-w-0">
                      <p className={`text-sm font-medium ${taken ? 'text-slate-500 line-through' : 'text-slate-900'}`}>
                        {med.name}
                      </p>
                      <p className="text-xs text-slate-500">
                        {med.dosage} · {med.timeSlot}
                      </p>
                    </div>
                    <button
                      type="button"
                      onClick={() => onToggleDose(med.id, todayKey)}
                      aria-label={taken ? `Undo ${med.name} dose today` : `Mark ${med.name} taken today`}
                      className={`inline-flex items-center gap-1.5 rounded-lg px-3 py-1.5 text-xs font-medium transition-colors whitespace-nowrap shrink-0 ${
                        taken
                          ? 'bg-emerald-50 text-emerald-800 hover:bg-emerald-100'
                          : 'border border-slate-200 bg-white text-slate-700 hover:bg-slate-50'
                      }`}
                    >
                      {taken && <Check className="h-3.5 w-3.5" aria-hidden="true" />}
                      <span>{taken ? 'Taken' : 'Mark taken'}</span>
                    </button>
                  </li>
                );
              })}
            </ul>
          )}
        </section>

        <section aria-labelledby="recent-symptoms-heading" className="rounded-xl border border-slate-200 bg-white flex flex-col">
          <div className="flex items-center justify-between px-5 py-4 border-b border-slate-100">
            <div>
              <h2 id="recent-symptoms-heading" className="font-display text-sm font-semibold text-slate-900">
                Recent Symptoms
              </h2>
              <p className="mt-0.5 text-xs text-slate-500">
                {symptoms.filter((s) => s.status === 'active').length} active · {symptoms.length} total logged
              </p>
            </div>
            <button
              type="button"
              onClick={onQuickLogSymptom}
              className="text-xs font-medium text-teal-700 hover:text-teal-800 whitespace-nowrap"
            >
              Log symptom
            </button>
          </div>

          {recentSymptoms.length === 0 ? (
            <div className="p-5 text-sm text-slate-500">
              No symptoms logged. Use “Log symptom” to record headaches, fatigue, or new issues.
            </div>
          ) : (
            <ul className="divide-y divide-slate-100">
              {recentSymptoms.map((s) => (
                <li key={s.id} className="flex items-center justify-between gap-3 px-5 py-3.5">
                  <div className="min-w-0">
                    <p className="text-sm font-medium text-slate-900 truncate">{s.name}</p>
                    <p className="text-xs text-slate-500">
                      {s.bodyArea} ·{' '}
                      {new Date(s.recordedAt).toLocaleDateString(undefined, {
                        month: 'short',
                        day: 'numeric',
                      })}
                    </p>
                  </div>
                  <div className="flex items-center gap-3 shrink-0">
                    <span className="font-mono text-xs tabular-nums text-slate-700">
                      {s.severity}/5
                    </span>
                    <StatusLabel
                      status={s.status === 'resolved' ? 'normal' : s.severity >= 4 ? 'alert' : 'watch'}
                      label={s.status === 'resolved' ? 'Resolved' : 'Active'}
                      compact
                    />
                  </div>
                </li>
              ))}
            </ul>
          )}
        </section>
      </div>
    </div>
  );
}
