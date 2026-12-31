import { useEffect, useState } from 'react';
import { X } from 'lucide-react';
import type {
  BodyArea,
  CustomTargets,
  GlucoseContext,
  SymptomEntry,
  VitalReading,
  VitalType,
} from '../types/health';
import {
  ALL_VITAL_TYPES,
  VITAL_META,
  evaluateVital,
  validateVitalInput,
} from '../utils/healthEngine';
import { StatusLabel } from './StatusLabel';

export type LogModalTab = 'vital' | 'symptom';

interface LogEntryModalProps {
  open: boolean;
  initialTab?: LogModalTab;
  initialVitalType?: VitalType;
  targets: CustomTargets;
  onClose: () => void;
  onSaveVital: (entry: Omit<VitalReading, 'id'>) => void;
  onSaveSymptom: (entry: Omit<SymptomEntry, 'id'>) => void;
}

const BODY_AREAS: BodyArea[] = [
  'Head / Neurological',
  'Chest / Respiratory',
  'Digestive',
  'Musculoskeletal',
  'Energy / Fatigue',
  'Skin / Other',
];

function toLocalDateTimeInput(date: Date = new Date()): string {
  const pad = (n: number) => String(n).padStart(2, '0');
  return `${date.getFullYear()}-${pad(date.getMonth() + 1)}-${pad(date.getDate())}T${pad(date.getHours())}:${pad(date.getMinutes())}`;
}

export function LogEntryModal({
  open,
  initialTab = 'vital',
  initialVitalType = 'blood_pressure',
  targets,
  onClose,
  onSaveVital,
  onSaveSymptom,
}: LogEntryModalProps) {
  const [tab, setTab] = useState<LogModalTab>(initialTab);
  const [vitalType, setVitalType] = useState<VitalType>(initialVitalType);
  const [primaryVal, setPrimaryVal] = useState('');
  const [secondaryVal, setSecondaryVal] = useState('');
  const [glucoseContext, setGlucoseContext] = useState<GlucoseContext>('fasting');
  const [recordedAt, setRecordedAt] = useState(toLocalDateTimeInput());
  const [vitalNote, setVitalNote] = useState('');
  const [vitalErrors, setVitalErrors] = useState<Record<string, string>>({});

  // Symptom state
  const [symptomName, setSymptomName] = useState('');
  const [bodyArea, setBodyArea] = useState<BodyArea>('Head / Neurological');
  const [severity, setSeverity] = useState<1 | 2 | 3 | 4 | 5>(3);
  const [durationMinutes, setDurationMinutes] = useState('');
  const [symptomNote, setSymptomNote] = useState('');
  const [symptomError, setSymptomError] = useState('');

  useEffect(() => {
    if (open) {
      setTab(initialTab);
      setVitalType(initialVitalType);
      setPrimaryVal('');
      setSecondaryVal('');
      setVitalNote('');
      setVitalErrors({});
      setRecordedAt(toLocalDateTimeInput());
      setSymptomName('');
      setDurationMinutes('');
      setSymptomNote('');
      setSymptomError('');
      setSeverity(3);
    }
  }, [open, initialTab, initialVitalType]);

  useEffect(() => {
    if (!open) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [open, onClose]);

  if (!open) return null;

  const meta = VITAL_META[vitalType];

  const previewEval = (() => {
    const p = Number(primaryVal);
    if (!primaryVal.trim() || !Number.isFinite(p) || p < meta.minInput || p > meta.maxInput) {
      return null;
    }
    if (vitalType === 'blood_pressure') {
      const s = Number(secondaryVal);
      if (!secondaryVal.trim() || !Number.isFinite(s) || s >= p || s < 40 || s > 150) {
        return null;
      }
      return evaluateVital(vitalType, p, s, glucoseContext, targets);
    }
    return evaluateVital(vitalType, p, undefined, glucoseContext, targets);
  })();

  const handleVitalSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const result = validateVitalInput(vitalType, primaryVal, secondaryVal, recordedAt);
    if (!result.valid || result.value === undefined) {
      setVitalErrors(result.errors);
      return;
    }
    onSaveVital({
      type: vitalType,
      value: result.value,
      secondaryValue: result.secondaryValue,
      context: vitalType === 'blood_glucose' ? glucoseContext : undefined,
      recordedAt: new Date(recordedAt).toISOString(),
      note: vitalNote.trim() || undefined,
    });
    onClose();
  };

  const handleSymptomSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const trimmed = symptomName.trim();
    if (!trimmed) {
      setSymptomError('Enter a symptom or health issue description.');
      return;
    }
    const parsedDuration = durationMinutes.trim() ? Number(durationMinutes) : undefined;
    if (parsedDuration !== undefined && (!Number.isFinite(parsedDuration) || parsedDuration <= 0)) {
      setSymptomError('Duration must be a positive number of minutes.');
      return;
    }
    onSaveSymptom({
      name: trimmed,
      bodyArea,
      severity,
      status: 'active',
      recordedAt: new Date(recordedAt).toISOString(),
      durationMinutes: parsedDuration,
      note: symptomNote.trim() || undefined,
    });
    onClose();
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-4"
      role="dialog"
      aria-modal="true"
      aria-labelledby="log-modal-title"
    >
      <div
        className="fixed inset-0 bg-slate-900/40 backdrop-blur-[1px]"
        onClick={onClose}
        aria-hidden="true"
      />
      <div className="relative z-10 w-full max-w-lg rounded-xl border border-slate-200 bg-white shadow-xl overflow-hidden">
        <div className="flex items-center justify-between px-6 py-4 border-b border-slate-100">
          <h2 id="log-modal-title" className="font-display text-lg font-semibold text-slate-900">
            Log Health Entry
          </h2>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close log entry modal"
            className="flex h-8 w-8 items-center justify-center rounded-lg text-slate-400 hover:bg-slate-100 hover:text-slate-700 transition-colors"
          >
            <X className="h-4.5 w-4.5" aria-hidden="true" />
          </button>
        </div>

        <div className="px-6 pt-4">
          <div className="grid grid-cols-2 gap-1 rounded-lg bg-slate-100 p-1" role="tablist" aria-label="Entry type">
            <button
              type="button"
              role="tab"
              aria-selected={tab === 'vital'}
              onClick={() => setTab('vital')}
              className={`rounded-md py-2 text-xs font-medium transition-colors whitespace-nowrap ${
                tab === 'vital'
                  ? 'bg-white text-slate-900 shadow-sm'
                  : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              Vital Reading
            </button>
            <button
              type="button"
              role="tab"
              aria-selected={tab === 'symptom'}
              onClick={() => setTab('symptom')}
              className={`rounded-md py-2 text-xs font-medium transition-colors whitespace-nowrap ${
                tab === 'symptom'
                  ? 'bg-white text-slate-900 shadow-sm'
                  : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              Symptom or Issue
            </button>
          </div>
        </div>

        {tab === 'vital' ? (
          <form onSubmit={handleVitalSubmit} className="p-6 space-y-4" noValidate>
            <div>
              <label htmlFor="vital-type-select" className="block text-xs font-medium text-slate-700 mb-1.5">
                Metric
              </label>
              <select
                id="vital-type-select"
                value={vitalType}
                onChange={(e) => {
                  setVitalType(e.target.value as VitalType);
                  setPrimaryVal('');
                  setSecondaryVal('');
                  setVitalErrors({});
                }}
                className="w-full rounded-lg border border-slate-300 bg-white px-3 py-2.5 text-sm text-slate-900 focus:border-teal-600 focus:outline-none focus:ring-2 focus:ring-teal-600/20"
              >
                {ALL_VITAL_TYPES.map((vt) => (
                  <option key={vt} value={vt}>
                    {VITAL_META[vt].label} ({VITAL_META[vt].unit})
                  </option>
                ))}
              </select>
              <p className="mt-1 text-xs text-slate-500">{meta.referenceText}</p>
            </div>

            <div className={vitalType === 'blood_pressure' ? 'grid grid-cols-2 gap-3' : ''}>
              <div>
                <label htmlFor="vital-primary-input" className="block text-xs font-medium text-slate-700 mb-1.5">
                  {vitalType === 'blood_pressure' ? 'Systolic (mmHg)' : `${meta.label} (${meta.unit})`}
                </label>
                <input
                  id="vital-primary-input"
                  type="number"
                  step={meta.step}
                  inputMode="decimal"
                  placeholder={meta.placeholder}
                  value={primaryVal}
                  onChange={(e) => {
                    setPrimaryVal(e.target.value);
                    setVitalErrors((prev) => ({ ...prev, primary: '' }));
                  }}
                  className="w-full rounded-lg border border-slate-300 px-3 py-2.5 font-mono text-sm tabular-nums text-slate-900 focus:border-teal-600 focus:outline-none focus:ring-2 focus:ring-teal-600/20"
                  autoFocus
                />
                {vitalErrors.primary && (
                  <p className="mt-1 text-xs text-rose-700" role="alert">
                    {vitalErrors.primary}
                  </p>
                )}
              </div>

              {vitalType === 'blood_pressure' && (
                <div>
                  <label htmlFor="vital-secondary-input" className="block text-xs font-medium text-slate-700 mb-1.5">
                    Diastolic (mmHg)
                  </label>
                  <input
                    id="vital-secondary-input"
                    type="number"
                    step="1"
                    inputMode="numeric"
                    placeholder={meta.secondaryPlaceholder}
                    value={secondaryVal}
                    onChange={(e) => {
                      setSecondaryVal(e.target.value);
                      setVitalErrors((prev) => ({ ...prev, secondary: '' }));
                    }}
                    className="w-full rounded-lg border border-slate-300 px-3 py-2.5 font-mono text-sm tabular-nums text-slate-900 focus:border-teal-600 focus:outline-none focus:ring-2 focus:ring-teal-600/20"
                  />
                  {vitalErrors.secondary && (
                    <p className="mt-1 text-xs text-rose-700" role="alert">
                      {vitalErrors.secondary}
                    </p>
                  )}
                </div>
              )}
            </div>

            {vitalType === 'blood_glucose' && (
              <div>
                <span className="block text-xs font-medium text-slate-700 mb-1.5">Measurement context</span>
                <div className="grid grid-cols-2 gap-2">
                  {(['fasting', 'post_meal'] as GlucoseContext[]).map((ctx) => (
                    <button
                      key={ctx}
                      type="button"
                      onClick={() => setGlucoseContext(ctx)}
                      className={`rounded-lg border px-3 py-2 text-xs font-medium transition-colors ${
                        glucoseContext === ctx
                          ? 'border-teal-700 bg-teal-50 text-teal-800'
                          : 'border-slate-200 bg-white text-slate-600 hover:bg-slate-50'
                      }`}
                    >
                      {ctx === 'fasting' ? 'Fasting' : 'Post-Meal (2 hr)'}
                    </button>
                  ))}
                </div>
              </div>
            )}

            {previewEval && (
              <div className="rounded-lg border border-slate-200 bg-slate-50 px-3.5 py-2.5 flex items-start justify-between gap-3">
                <div className="text-xs text-slate-600">
                  <span className="font-medium text-slate-800">Immediate indication: </span>
                  {previewEval.guidance}
                </div>
                <StatusLabel status={previewEval.status} label={previewEval.label} compact />
              </div>
            )}

            <div>
              <label htmlFor="vital-time-input" className="block text-xs font-medium text-slate-700 mb-1.5">
                Date &amp; time
              </label>
              <input
                id="vital-time-input"
                type="datetime-local"
                value={recordedAt}
                onChange={(e) => {
                  setRecordedAt(e.target.value);
                  setVitalErrors((prev) => ({ ...prev, recordedAt: '' }));
                }}
                className="w-full rounded-lg border border-slate-300 px-3 py-2 font-mono text-xs text-slate-900 focus:border-teal-600 focus:outline-none focus:ring-2 focus:ring-teal-600/20"
              />
              {vitalErrors.recordedAt && (
                <p className="mt-1 text-xs text-rose-700" role="alert">
                  {vitalErrors.recordedAt}
                </p>
              )}
            </div>

            <div>
              <label htmlFor="vital-note-input" className="block text-xs font-medium text-slate-700 mb-1.5">
                Note (optional)
              </label>
              <input
                id="vital-note-input"
                type="text"
                placeholder="e.g., After morning rest, post-walk"
                value={vitalNote}
                onChange={(e) => setVitalNote(e.target.value)}
                className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm text-slate-900 focus:border-teal-600 focus:outline-none focus:ring-2 focus:ring-teal-600/20"
              />
            </div>

            <div className="flex items-center justify-end gap-2.5 pt-2 border-t border-slate-100">
              <button
                type="button"
                onClick={onClose}
                className="rounded-lg border border-slate-200 px-4 py-2 text-sm font-medium text-slate-700 hover:bg-slate-50 transition-colors"
              >
                Cancel
              </button>
              <button
                type="submit"
                className="rounded-lg bg-teal-700 px-4 py-2 text-sm font-medium text-white hover:bg-teal-800 transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-teal-600 focus-visible:ring-offset-1"
              >
                Save Reading
              </button>
            </div>
          </form>
        ) : (
          <form onSubmit={handleSymptomSubmit} className="p-6 space-y-4" noValidate>
            <div>
              <label htmlFor="symptom-name-input" className="block text-xs font-medium text-slate-700 mb-1.5">
                Symptom or health issue
              </label>
              <input
                id="symptom-name-input"
                type="text"
                placeholder="e.g., Dizziness, tension headache, shortness of breath"
                value={symptomName}
                onChange={(e) => {
                  setSymptomName(e.target.value);
                  setSymptomError('');
                }}
                className="w-full rounded-lg border border-slate-300 px-3 py-2.5 text-sm text-slate-900 focus:border-teal-600 focus:outline-none focus:ring-2 focus:ring-teal-600/20"
                autoFocus
              />
              {symptomError && (
                <p className="mt-1 text-xs text-rose-700" role="alert">
                  {symptomError}
                </p>
              )}
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div>
                <label htmlFor="symptom-area-select" className="block text-xs font-medium text-slate-700 mb-1.5">
                  Body area
                </label>
                <select
                  id="symptom-area-select"
                  value={bodyArea}
                  onChange={(e) => setBodyArea(e.target.value as BodyArea)}
                  className="w-full rounded-lg border border-slate-300 bg-white px-3 py-2.5 text-sm text-slate-900 focus:border-teal-600 focus:outline-none focus:ring-2 focus:ring-teal-600/20"
                >
                  {BODY_AREAS.map((area) => (
                    <option key={area} value={area}>
                      {area}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label htmlFor="symptom-duration-input" className="block text-xs font-medium text-slate-700 mb-1.5">
                  Duration (min, optional)
                </label>
                <input
                  id="symptom-duration-input"
                  type="number"
                  min="1"
                  placeholder="e.g., 45"
                  value={durationMinutes}
                  onChange={(e) => {
                    setDurationMinutes(e.target.value);
                    setSymptomError('');
                  }}
                  className="w-full rounded-lg border border-slate-300 px-3 py-2.5 font-mono text-sm tabular-nums text-slate-900 focus:border-teal-600 focus:outline-none focus:ring-2 focus:ring-teal-600/20"
                />
              </div>
            </div>

            <div>
              <span className="block text-xs font-medium text-slate-700 mb-1.5">
                Severity: <span className="font-mono text-slate-900">{severity}/5</span>
              </span>
              <div className="grid grid-cols-5 gap-1.5">
                {([1, 2, 3, 4, 5] as const).map((level) => (
                  <button
                    key={level}
                    type="button"
                    onClick={() => setSeverity(level)}
                    aria-label={`Severity ${level} of 5`}
                    aria-pressed={severity === level}
                    className={`rounded-lg border py-2 text-xs font-mono font-medium transition-colors ${
                      severity === level
                        ? level >= 4
                          ? 'border-rose-700 bg-rose-50 text-rose-800'
                          : level === 3
                            ? 'border-amber-600 bg-amber-50 text-amber-800'
                            : 'border-teal-700 bg-teal-50 text-teal-800'
                        : 'border-slate-200 bg-white text-slate-600 hover:bg-slate-50'
                    }`}
                  >
                    {level}
                  </button>
                ))}
              </div>
              <div className="mt-1 flex justify-between text-[11px] text-slate-400">
                <span>Mild</span>
                <span>Moderate</span>
                <span>Severe</span>
              </div>
            </div>

            <div>
              <label htmlFor="symptom-note-input" className="block text-xs font-medium text-slate-700 mb-1.5">
                Context or trigger note (optional)
              </label>
              <textarea
                id="symptom-note-input"
                rows={2}
                placeholder="Triggers, relief measures, or associated vitals"
                value={symptomNote}
                onChange={(e) => setSymptomNote(e.target.value)}
                className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm text-slate-900 focus:border-teal-600 focus:outline-none focus:ring-2 focus:ring-teal-600/20 resize-none"
              />
            </div>

            <div className="flex items-center justify-end gap-2.5 pt-2 border-t border-slate-100">
              <button
                type="button"
                onClick={onClose}
                className="rounded-lg border border-slate-200 px-4 py-2 text-sm font-medium text-slate-700 hover:bg-slate-50 transition-colors"
              >
                Cancel
              </button>
              <button
                type="submit"
                className="rounded-lg bg-teal-700 px-4 py-2 text-sm font-medium text-white hover:bg-teal-800 transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-teal-600 focus-visible:ring-offset-1"
              >
                Save Symptom
              </button>
            </div>
          </form>
        )}
      </div>
    </div>
  );
}
