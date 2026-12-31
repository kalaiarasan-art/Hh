import { useEffect, useState } from 'react';
import { Download, RotateCcw, Save, Trash2 } from 'lucide-react';
import type { HealthProfile } from '../types/health';
import { PWAInstallButton } from './PWAInstallButton';

interface ProfileViewProps {
  profile: HealthProfile;
  totalVitals: number;
  totalSymptoms: number;
  totalMedications: number;
  onUpdateProfile: (profile: HealthProfile) => void;
  onExportCsv: () => void;
  onExportJson: () => void;
  onResetSeed: () => void;
  onClearAll: () => void;
}

export function ProfileView({
  profile,
  totalVitals,
  totalSymptoms,
  totalMedications,
  onUpdateProfile,
  onExportCsv,
  onExportJson,
  onResetSeed,
  onClearAll,
}: ProfileViewProps) {
  const [draft, setDraft] = useState<HealthProfile>(profile);
  const [savedNotice, setSavedNotice] = useState(false);
  const [confirmClear, setConfirmClear] = useState(false);

  useEffect(() => {
    setDraft(profile);
  }, [profile]);

  const handleSave = (e: React.FormEvent) => {
    e.preventDefault();
    onUpdateProfile(draft);
    setSavedNotice(true);
    window.setTimeout(() => setSavedNotice(false), 2500);
  };

  return (
    <div className="space-y-6 max-w-4xl">
      <form onSubmit={handleSave} className="rounded-xl border border-slate-200 bg-white overflow-hidden">
        <div className="px-6 py-4 border-b border-slate-100">
          <h2 className="font-display text-base font-semibold text-slate-900">
            Personal Details &amp; Monitoring Targets
          </h2>
          <p className="mt-0.5 text-xs text-slate-500">
            Threshold alerts on the Overview screen adapt automatically to your custom target ranges.
          </p>
        </div>

        <div className="p-6 space-y-6">
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
            <div>
              <label htmlFor="prof-name" className="block text-xs font-medium text-slate-700 mb-1.5">
                Full name
              </label>
              <input
                id="prof-name"
                type="text"
                value={draft.name}
                onChange={(e) => setDraft({ ...draft, name: e.target.value })}
                className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm focus:border-teal-600 focus:outline-none focus:ring-2 focus:ring-teal-600/20"
              />
            </div>

            <div>
              <label htmlFor="prof-age" className="block text-xs font-medium text-slate-700 mb-1.5">
                Age
              </label>
              <input
                id="prof-age"
                type="number"
                min="1"
                max="120"
                value={draft.age}
                onChange={(e) => setDraft({ ...draft, age: Number(e.target.value) || 0 })}
                className="w-full rounded-lg border border-slate-300 px-3 py-2 font-mono text-sm tabular-nums focus:border-teal-600 focus:outline-none focus:ring-2 focus:ring-teal-600/20"
              />
            </div>

            <div>
              <label htmlFor="prof-blood" className="block text-xs font-medium text-slate-700 mb-1.5">
                Blood type
              </label>
              <select
                id="prof-blood"
                value={draft.bloodType}
                onChange={(e) => setDraft({ ...draft, bloodType: e.target.value })}
                className="w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm focus:border-teal-600 focus:outline-none focus:ring-2 focus:ring-teal-600/20"
              >
                {['Unknown', 'A+', 'A-', 'B+', 'B-', 'AB+', 'AB-', 'O+', 'O-'].map((bt) => (
                  <option key={bt} value={bt}>
                    {bt}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label htmlFor="prof-height" className="block text-xs font-medium text-slate-700 mb-1.5">
                Height (cm)
              </label>
              <input
                id="prof-height"
                type="number"
                min="50"
                max="260"
                value={draft.heightCm}
                onChange={(e) => setDraft({ ...draft, heightCm: Number(e.target.value) || 0 })}
                className="w-full rounded-lg border border-slate-300 px-3 py-2 font-mono text-sm tabular-nums focus:border-teal-600 focus:outline-none focus:ring-2 focus:ring-teal-600/20"
              />
            </div>

            <div>
              <label htmlFor="prof-weight" className="block text-xs font-medium text-slate-700 mb-1.5">
                Weight (kg)
              </label>
              <input
                id="prof-weight"
                type="number"
                min="20"
                max="350"
                value={draft.weightKg}
                onChange={(e) => setDraft({ ...draft, weightKg: Number(e.target.value) || 0 })}
                className="w-full rounded-lg border border-slate-300 px-3 py-2 font-mono text-sm tabular-nums focus:border-teal-600 focus:outline-none focus:ring-2 focus:ring-teal-600/20"
              />
            </div>

            <div>
              <label htmlFor="prof-contact" className="block text-xs font-medium text-slate-700 mb-1.5">
                Emergency contact
              </label>
              <input
                id="prof-contact"
                type="text"
                value={draft.emergencyContact}
                onChange={(e) => setDraft({ ...draft, emergencyContact: e.target.value })}
                className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm focus:border-teal-600 focus:outline-none focus:ring-2 focus:ring-teal-600/20"
              />
            </div>
          </div>

          <div>
            <label htmlFor="prof-conditions" className="block text-xs font-medium text-slate-700 mb-1.5">
              Focus areas or known conditions
            </label>
            <input
              id="prof-conditions"
              type="text"
              placeholder="e.g., Seasonal asthma, blood pressure monitoring"
              value={draft.conditions}
              onChange={(e) => setDraft({ ...draft, conditions: e.target.value })}
              className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm focus:border-teal-600 focus:outline-none focus:ring-2 focus:ring-teal-600/20"
            />
          </div>

          <div className="pt-4 border-t border-slate-100">
            <h3 className="font-display text-sm font-semibold text-slate-900 mb-3">
              Custom Alert Thresholds
            </h3>
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-3">
              <div>
                <label htmlFor="target-sys" className="block text-xs text-slate-600 mb-1">
                  Systolic Max
                </label>
                <input
                  id="target-sys"
                  type="number"
                  value={draft.targets.systolicMax}
                  onChange={(e) =>
                    setDraft({
                      ...draft,
                      targets: { ...draft.targets, systolicMax: Number(e.target.value) || 129 },
                    })
                  }
                  className="w-full rounded-lg border border-slate-300 px-3 py-2 font-mono text-sm tabular-nums"
                />
              </div>
              <div>
                <label htmlFor="target-dia" className="block text-xs text-slate-600 mb-1">
                  Diastolic Max
                </label>
                <input
                  id="target-dia"
                  type="number"
                  value={draft.targets.diastolicMax}
                  onChange={(e) =>
                    setDraft({
                      ...draft,
                      targets: { ...draft.targets, diastolicMax: Number(e.target.value) || 84 },
                    })
                  }
                  className="w-full rounded-lg border border-slate-300 px-3 py-2 font-mono text-sm tabular-nums"
                />
              </div>
              <div>
                <label htmlFor="target-hr" className="block text-xs text-slate-600 mb-1">
                  Resting HR Max
                </label>
                <input
                  id="target-hr"
                  type="number"
                  value={draft.targets.restingHrMax}
                  onChange={(e) =>
                    setDraft({
                      ...draft,
                      targets: { ...draft.targets, restingHrMax: Number(e.target.value) || 95 },
                    })
                  }
                  className="w-full rounded-lg border border-slate-300 px-3 py-2 font-mono text-sm tabular-nums"
                />
              </div>
              <div>
                <label htmlFor="target-glu" className="block text-xs text-slate-600 mb-1">
                  Glucose Fasting Max
                </label>
                <input
                  id="target-glu"
                  type="number"
                  value={draft.targets.fastingGlucoseMax}
                  onChange={(e) =>
                    setDraft({
                      ...draft,
                      targets: { ...draft.targets, fastingGlucoseMax: Number(e.target.value) || 99 },
                    })
                  }
                  className="w-full rounded-lg border border-slate-300 px-3 py-2 font-mono text-sm tabular-nums"
                />
              </div>
              <div>
                <label htmlFor="target-sleep" className="block text-xs text-slate-600 mb-1">
                  Sleep Min (hrs)
                </label>
                <input
                  id="target-sleep"
                  type="number"
                  step="0.5"
                  value={draft.targets.sleepMinHours}
                  onChange={(e) =>
                    setDraft({
                      ...draft,
                      targets: { ...draft.targets, sleepMinHours: Number(e.target.value) || 7 },
                    })
                  }
                  className="w-full rounded-lg border border-slate-300 px-3 py-2 font-mono text-sm tabular-nums"
                />
              </div>
            </div>
          </div>
        </div>

        <div className="flex items-center justify-between px-6 py-4 bg-slate-50/70 border-t border-slate-100">
          <span className="text-xs text-emerald-700 font-medium">
            {savedNotice ? 'Profile and thresholds saved locally.' : ''}
          </span>
          <button
            type="submit"
            className="inline-flex items-center gap-1.5 rounded-lg bg-teal-700 px-4 py-2 text-xs font-medium text-white hover:bg-teal-800 transition-colors"
          >
            <Save className="h-3.5 w-3.5" aria-hidden="true" />
            <span>Save Profile</span>
          </button>
        </div>
      </form>

      {/* Mobile App & Android APK */}
      <section className="rounded-xl border border-slate-200 bg-white p-6 space-y-3">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div className="space-y-1">
            <h2 className="font-display text-base font-semibold text-slate-900">
              Mobile App &amp; Android APK
            </h2>
            <p className="text-xs text-slate-500 max-w-xl">
              PulseGrid is configured as an offline-ready standalone app with launcher shortcuts for
              logging vitals, checking Vitamin B12 labs, and tracking symptoms. Install it directly
              on Android/iOS, or generate an APK file via PWABuilder using your published HTTPS URL.
            </p>
          </div>
          <PWAInstallButton variant="card" />
        </div>
      </section>

      {/* Local Data Management */}
      <section className="rounded-xl border border-slate-200 bg-white p-6 space-y-4">
        <div>
          <h2 className="font-display text-base font-semibold text-slate-900">
            Local Storage &amp; Exports
          </h2>
          <p className="mt-0.5 text-xs text-slate-500">
            Records are stored privately in this browser ({totalVitals} vitals · {totalSymptoms} symptoms · {totalMedications} medications).
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-3">
          <button
            type="button"
            onClick={onExportCsv}
            className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 bg-white px-3.5 py-2 text-xs font-medium text-slate-700 hover:bg-slate-50 transition-colors"
          >
            <Download className="h-3.5 w-3.5" aria-hidden="true" />
            <span>Export Vitals CSV</span>
          </button>

          <button
            type="button"
            onClick={onExportJson}
            className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 bg-white px-3.5 py-2 text-xs font-medium text-slate-700 hover:bg-slate-50 transition-colors"
          >
            <Download className="h-3.5 w-3.5" aria-hidden="true" />
            <span>Export JSON Backup</span>
          </button>

          <button
            type="button"
            onClick={onResetSeed}
            className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 bg-white px-3.5 py-2 text-xs font-medium text-slate-700 hover:bg-slate-50 transition-colors"
          >
            <RotateCcw className="h-3.5 w-3.5" aria-hidden="true" />
            <span>Load Sample Data</span>
          </button>

          {!confirmClear ? (
            <button
              type="button"
              onClick={() => setConfirmClear(true)}
              className="inline-flex items-center gap-1.5 rounded-lg border border-rose-200 bg-white px-3.5 py-2 text-xs font-medium text-rose-700 hover:bg-rose-50 transition-colors"
            >
              <Trash2 className="h-3.5 w-3.5" aria-hidden="true" />
              <span>Clear All Data</span>
            </button>
          ) : (
            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={() => {
                  onClearAll();
                  setConfirmClear(false);
                }}
                className="rounded-lg bg-rose-700 px-3.5 py-2 text-xs font-medium text-white hover:bg-rose-800 transition-colors"
              >
                Confirm Clear
              </button>
              <button
                type="button"
                onClick={() => setConfirmClear(false)}
                className="rounded-lg border border-slate-200 px-3 py-2 text-xs font-medium text-slate-600 hover:bg-slate-50"
              >
                Cancel
              </button>
            </div>
          )}
        </div>
      </section>
    </div>
  );
}
