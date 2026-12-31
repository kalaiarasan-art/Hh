import { useState } from 'react';
import { AlertCircle, Check, ClipboardPlus, Plus } from 'lucide-react';
import type { B12SymptomItem, CustomTargets, SymptomEntry, VitalReading } from '../types/health';
import {
  B12_SYMPTOMS,
  evaluateB12Risk,
  evaluateVital,
  getSortedVitals,
} from '../utils/healthEngine';
import { TrendChart } from './Charts';
import { StatusLabel } from './StatusLabel';

interface B12MonitorViewProps {
  vitals: VitalReading[];
  checkedSymptomIds: string[];
  targets: CustomTargets;
  onToggleB12Symptom: (id: string) => void;
  onOpenLogB12: () => void;
  onLogCheckedToSymptoms: (entries: Array<Omit<SymptomEntry, 'id'>>) => void;
}

const CATEGORIES: Array<B12SymptomItem['category']> = [
  'Neurological',
  'Energy & Blood',
  'Oral & Mood',
];

const ABSORPTION_FACTORS = [
  {
    title: 'Plant-based or low-animal-product diet',
    detail: 'Natural B12 occurs primarily in fish, eggs, dairy, meat, and fortified foods.',
  },
  {
    title: 'Long-term acid reducers (PPIs / H2 blockers)',
    detail: 'Lower stomach acid reduces B12 release from food proteins over time.',
  },
  {
    title: 'Metformin therapy',
    detail: 'Regular use is associated with reduced intestinal B12 absorption; periodic checks help.',
  },
  {
    title: 'Digestive conditions or age over 50',
    detail: 'Gastritis, celiac disease, Crohn’s disease, or reduced intrinsic factor can limit uptake.',
  },
];

const DIETARY_SOURCES = [
  { food: 'Clams / Salmon / Tuna', amount: '2.4–84 µg / serving' },
  { food: 'Fortified nutritional yeast', amount: '8.3–24 µg / tbsp' },
  { food: 'Fortified plant milk or cereal', amount: '1.2–3.0 µg / serving' },
  { food: 'Eggs & Greek yogurt', amount: '0.6–1.3 µg / serving' },
];

function getScalePercent(value: number): number {
  // Piecewise clinical scale matching visual segments: 0-25% (<200), 25-50% (200-300), 50-85% (300-900), 85-100% (>900)
  if (value <= 200) {
    return Math.max(2, (value / 200) * 25);
  }
  if (value <= 300) {
    return 25 + ((value - 200) / 100) * 25;
  }
  if (value <= 900) {
    return 50 + ((value - 300) / 600) * 35;
  }
  return Math.min(98, 85 + ((value - 900) / 600) * 15);
}

export function B12MonitorView({
  vitals,
  checkedSymptomIds,
  targets,
  onToggleB12Symptom,
  onOpenLogB12,
  onLogCheckedToSymptoms,
}: B12MonitorViewProps) {
  const [loggedFeedback, setLoggedFeedback] = useState(false);

  const b12Readings = getSortedVitals(vitals, 'vitamin_b12');
  const latest = b12Readings[0] ?? null;
  const latestEval = latest
    ? evaluateVital('vitamin_b12', latest.value, undefined, 'fasting', targets)
    : null;
  const risk = evaluateB12Risk(latest ? latest.value : null, checkedSymptomIds);

  const handleLogChecked = () => {
    const selected = B12_SYMPTOMS.filter((s) => checkedSymptomIds.includes(s.id));
    if (selected.length === 0) return;
    const nowIso = new Date().toISOString();
    onLogCheckedToSymptoms(
      selected.map((s) => ({
        name: s.label,
        bodyArea: s.bodyArea,
        severity: s.redFlag ? 3 : 2,
        status: 'active',
        recordedAt: nowIso,
        note: 'Logged from Vitamin B12 Monitor checklist',
      })),
    );
    setLoggedFeedback(true);
    window.setTimeout(() => setLoggedFeedback(false), 3000);
  };

  return (
    <div className="space-y-5">
      {/* Top Assessment Summary */}
      <section className="rounded-xl border border-slate-200 bg-white overflow-hidden">
        <div
          className={`flex flex-col md:flex-row md:items-center justify-between gap-4 px-5 py-4 border-b border-slate-100 ${
            risk.status === 'alert'
              ? 'bg-rose-50/50'
              : risk.status === 'watch'
                ? 'bg-amber-50/40'
                : 'bg-emerald-50/35'
          }`}
        >
          <div className="min-w-0 space-y-1">
            <div className="flex flex-wrap items-center gap-x-2.5 gap-y-1">
              <h2 className="font-display text-sm font-semibold text-slate-900">
                Vitamin B12 Deficiency Assessment
              </h2>
              <span className="hidden sm:inline text-xs text-slate-400" aria-hidden="true">·</span>
              <StatusLabel status={risk.status} label={risk.label} compact />
            </div>
            <p className="text-sm text-slate-800">{risk.summary}</p>
            <p className="text-xs text-slate-600">{risk.nextStep}</p>
          </div>

          <button
            type="button"
            onClick={onOpenLogB12}
            className="inline-flex items-center justify-center gap-1.5 rounded-lg bg-teal-700 px-3.5 py-2 text-xs font-medium text-white hover:bg-teal-800 transition-colors whitespace-nowrap shrink-0"
          >
            <Plus className="h-3.5 w-3.5" aria-hidden="true" />
            <span>Log B12 Lab</span>
          </button>
        </div>

        {/* Serum B12 Lab Readout & Reference Range Scale */}
        <div className="p-5 grid grid-cols-1 lg:grid-cols-12 gap-6 items-center">
          <div className="lg:col-span-4 space-y-1">
            <p className="text-xs text-slate-500">Latest Serum Vitamin B12</p>
            <div className="flex items-baseline gap-2">
              <span className="font-mono text-3xl font-semibold text-slate-900 tabular-nums">
                {latest ? latest.value : '—'}
              </span>
              <span className="font-mono text-xs text-slate-500">pg/mL</span>
              {latestEval && (
                <span className="ml-1">
                  <StatusLabel status={latestEval.status} label={latestEval.label} compact />
                </span>
              )}
            </div>
            <p className="text-xs text-slate-500">
              {latest
                ? `Recorded ${new Date(latest.recordedAt).toLocaleDateString(undefined, {
                    month: 'short',
                    day: 'numeric',
                    year: 'numeric',
                  })}${latest.note ? ` · ${latest.note}` : ''}`
                : 'No serum B12 blood test recorded yet.'}
            </p>
          </div>

          <div className="lg:col-span-8">
            <div className="relative pt-5 pb-2">
              <div className="flex h-3 w-full overflow-hidden rounded-full border border-slate-200">
                <div className="w-1/4 bg-rose-200/80" title="Deficient (< 200 pg/mL)" />
                <div className="w-1/4 bg-amber-200/80" title="Borderline (200–299 pg/mL)" />
                <div className="w-[35%] bg-emerald-200/85" title="Adequate (300–900 pg/mL)" />
                <div className="w-[15%] bg-slate-200" title="Elevated (> 900 pg/mL)" />
              </div>

              {latest && (
                <div
                  className="absolute top-0 -translate-x-1/2 flex flex-col items-center"
                  style={{ left: `${getScalePercent(latest.value)}%` }}
                >
                  <span className="font-mono text-[11px] font-semibold text-slate-900 tabular-nums whitespace-nowrap">
                    {latest.value}
                  </span>
                  <span className="mt-0.5 h-5 w-0.5 bg-slate-900" aria-hidden="true" />
                </div>
              )}

              <div className="mt-2 grid grid-cols-[25%_25%_35%_15%] text-[11px] text-slate-500 font-mono">
                <span className="pr-1">Deficient &lt;200</span>
                <span className="pr-1">Borderline 200–299</span>
                <span className="pr-1">Adequate 300–900</span>
                <span className="text-right">&gt;900</span>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Symptom Checklist + Lab Trend Chart */}
      <div className="grid grid-cols-1 xl:grid-cols-12 gap-5">
        <section
          aria-labelledby="b12-checklist-heading"
          className="xl:col-span-6 rounded-xl border border-slate-200 bg-white overflow-hidden flex flex-col"
        >
          <div className="flex flex-wrap items-center justify-between gap-2 px-5 py-4 border-b border-slate-100">
            <div>
              <h2 id="b12-checklist-heading" className="font-display text-sm font-semibold text-slate-900">
                Deficiency Symptom Checklist
              </h2>
              <p className="mt-0.5 text-xs text-slate-500 font-mono tabular-nums">
                {risk.checkedCount} of {B12_SYMPTOMS.length} selected
                {risk.redFlagCount > 0 ? ` · ${risk.redFlagCount} priority sign${risk.redFlagCount === 1 ? '' : 's'}` : ''}
              </p>
            </div>

            <button
              type="button"
              disabled={checkedSymptomIds.length === 0}
              onClick={handleLogChecked}
              className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 bg-white px-3 py-1.5 text-xs font-medium text-slate-700 hover:bg-slate-50 disabled:opacity-45 disabled:cursor-not-allowed transition-colors whitespace-nowrap"
            >
              <ClipboardPlus className="h-3.5 w-3.5" aria-hidden="true" />
              <span>{loggedFeedback ? 'Added to Symptoms' : 'Add to Symptoms Log'}</span>
            </button>
          </div>

          <div className="p-5 space-y-5 flex-1">
            {CATEGORIES.map((category) => {
              const items = B12_SYMPTOMS.filter((s) => s.category === category);
              return (
                <div key={category} className="space-y-2">
                  <h3 className="text-xs font-medium text-slate-500">{category}</h3>
                  <ul className="space-y-1.5">
                    {items.map((item) => {
                      const checked = checkedSymptomIds.includes(item.id);
                      return (
                        <li key={item.id}>
                          <button
                            type="button"
                            onClick={() => onToggleB12Symptom(item.id)}
                            aria-pressed={checked}
                            className={`flex w-full items-center justify-between gap-3 rounded-lg border px-3.5 py-2.5 text-left text-sm transition-colors ${
                              checked
                                ? item.redFlag
                                  ? 'border-rose-300 bg-rose-50/60 text-slate-900'
                                  : 'border-teal-600 bg-teal-50/60 text-slate-900'
                                : 'border-slate-200 bg-white text-slate-700 hover:bg-slate-50'
                            }`}
                          >
                            <span className="flex items-center gap-2.5 min-w-0">
                              <span
                                className={`flex h-4.5 w-4.5 shrink-0 items-center justify-center rounded border ${
                                  checked
                                    ? item.redFlag
                                      ? 'border-rose-700 bg-rose-700 text-white'
                                      : 'border-teal-700 bg-teal-700 text-white'
                                    : 'border-slate-300 bg-white text-transparent'
                                }`}
                              >
                                <Check className="h-3 w-3" aria-hidden="true" />
                              </span>
                              <span className="leading-snug">{item.label}</span>
                            </span>
                            {item.redFlag && (
                              <span className="inline-flex items-center gap-1 text-[11px] font-medium text-rose-700 whitespace-nowrap shrink-0">
                                <AlertCircle className="h-3 w-3" aria-hidden="true" />
                                <span>Priority</span>
                              </span>
                            )}
                          </button>
                        </li>
                      );
                    })}
                  </ul>
                </div>
              );
            })}
          </div>
        </section>

        <div className="xl:col-span-6 space-y-5">
          {/* Trend Chart */}
          <section className="rounded-xl border border-slate-200 bg-white p-5">
            <div className="mb-3 flex items-center justify-between gap-2 pb-3 border-b border-slate-100">
              <div>
                <h2 className="font-display text-sm font-semibold text-slate-900">
                  Serum B12 Lab History
                </h2>
                <p className="mt-0.5 text-xs text-slate-500">
                  Target adult range: 300–900 pg/mL · {b12Readings.length} result
                  {b12Readings.length === 1 ? '' : 's'}
                </p>
              </div>
              <button
                type="button"
                onClick={onOpenLogB12}
                className="text-xs font-medium text-teal-700 hover:text-teal-800 whitespace-nowrap"
              >
                Add lab result
              </button>
            </div>
            <TrendChart type="vitamin_b12" readings={b12Readings} />
          </section>

          {/* Absorption Factors & Sources */}
          <section className="rounded-xl border border-slate-200 bg-white p-5 space-y-4">
            <div>
              <h2 className="font-display text-sm font-semibold text-slate-900">
                Common Absorption Factors &amp; Sources
              </h2>
              <p className="mt-0.5 text-xs text-slate-500">
                Helpful context to review alongside lab results with a clinician.
              </p>
            </div>

            <ul className="divide-y divide-slate-100">
              {ABSORPTION_FACTORS.map((f) => (
                <li key={f.title} className="py-2.5 first:pt-0">
                  <p className="text-xs font-medium text-slate-900">{f.title}</p>
                  <p className="mt-0.5 text-xs text-slate-500">{f.detail}</p>
                </li>
              ))}
            </ul>

            <div className="pt-3 border-t border-slate-100">
              <h3 className="text-xs font-medium text-slate-700 mb-2">
                Key Dietary Sources (Adult RDA: 2.4 µg/day)
              </h3>
              <dl className="grid grid-cols-1 sm:grid-cols-2 gap-x-6 gap-y-1.5 text-xs">
                {DIETARY_SOURCES.map((src) => (
                  <div key={src.food} className="flex items-center justify-between gap-2">
                    <dt className="text-slate-600">{src.food}</dt>
                    <dd className="font-mono text-slate-800 tabular-nums shrink-0">{src.amount}</dd>
                  </div>
                ))}
              </dl>
            </div>
          </section>
        </div>
      </div>
    </div>
  );
}
