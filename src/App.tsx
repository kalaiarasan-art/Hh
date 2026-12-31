/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { useEffect, useMemo, useState } from 'react';
import { Menu, Plus } from 'lucide-react';
import { B12MonitorView } from './components/B12MonitorView';
import { LogEntryModal, type LogModalTab } from './components/LogEntryModal';
import { MedicationsView } from './components/MedicationsView';
import { MobileBottomNav } from './components/MobileBottomNav';
import { OfflineBanner } from './components/OfflineBanner';
import { OverviewView } from './components/OverviewView';
import { ProfileView } from './components/ProfileView';
import { Sidebar } from './components/Sidebar';
import { SymptomsView } from './components/SymptomsView';
import { VitalsLogView } from './components/VitalsLogView';
import { useHealthStore } from './hooks/useHealthStore';
import type { ActiveView, TimeRange, VitalType } from './types/health';
import { exportVitalsCsv, generateIndications } from './utils/healthEngine';

const VIEW_TITLES: Record<ActiveView, { title: string; subtitle: string }> = {
  overview: {
    title: 'Health Overview',
    subtitle: 'Track vital trends, early indications, and daily check-ins.',
  },
  vitals: {
    title: 'Vitals Log',
    subtitle: 'Search, filter, and export every recorded measurement.',
  },
  symptoms: {
    title: 'Symptoms & Issues',
    subtitle: 'Monitor severity patterns and mark issues resolved.',
  },
  b12: {
    title: 'Vitamin B12 Monitor',
    subtitle: 'Review serum B12 labs, deficiency indications, and absorption factors.',
  },
  medications: {
    title: 'Medications',
    subtitle: 'Daily dose check-ins and 7-day adherence schedule.',
  },
  profile: {
    title: 'Health Profile',
    subtitle: 'Manage personal details, alert thresholds, and local backups.',
  },
};

function triggerDownload(content: string, filename: string, mimeType: string) {
  const blob = new Blob([content], { type: mimeType });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = filename;
  document.body.appendChild(a);
  a.click();
  document.body.removeChild(a);
  URL.revokeObjectURL(url);
}

export default function App() {
  const {
    state,
    addVital,
    deleteVital,
    addSymptom,
    toggleSymptomStatus,
    deleteSymptom,
    addMedication,
    deleteMedication,
    toggleDoseLog,
    dismissIndication,
    restoreDismissedIndications,
    toggleB12Symptom,
    updateProfile,
    resetSeedData,
    clearAllData,
  } = useHealthStore();

  const [activeView, setActiveView] = useState<ActiveView>('overview');
  const [selectedMetric, setSelectedMetric] = useState<VitalType>('blood_pressure');
  const [timeRange, setTimeRange] = useState<TimeRange>('14d');
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  const [modalState, setModalState] = useState<{
    open: boolean;
    tab: LogModalTab;
    vitalType: VitalType;
  }>({ open: false, tab: 'vital', vitalType: 'blood_pressure' });

  const allIndications = useMemo(
    () =>
      generateIndications(
        state.vitals,
        state.symptoms,
        state.medications,
        state.doseLogs,
        state.profile.targets,
      ),
    [state.vitals, state.symptoms, state.medications, state.doseLogs, state.profile.targets],
  );

  const activeIndications = useMemo(
    () => allIndications.filter((i) => !state.dismissedIndicationIds.includes(i.id)),
    [allIndications, state.dismissedIndicationIds],
  );

  const dismissedCount = allIndications.length - activeIndications.length;
  const activeSymptomCount = state.symptoms.filter((s) => s.status === 'active').length;

  useEffect(() => {
    const params = new URLSearchParams(window.location.search);
    const viewParam = params.get('view') as ActiveView | null;
    if (
      viewParam &&
      ['overview', 'vitals', 'symptoms', 'b12', 'medications', 'profile'].includes(viewParam)
    ) {
      setActiveView(viewParam);
    }
    if (params.get('action') === 'log') {
      setModalState({ open: true, tab: 'vital', vitalType: 'blood_pressure' });
    }
  }, []);

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      const target = e.target as HTMLElement | null;
      const isInput =
        target?.tagName === 'INPUT' ||
        target?.tagName === 'TEXTAREA' ||
        target?.tagName === 'SELECT' ||
        target?.isContentEditable;
      if (isInput || modalState.open || e.metaKey || e.ctrlKey || e.altKey) return;
      if (e.key === 'n' || e.key === 'N') {
        e.preventDefault();
        setModalState({ open: true, tab: 'vital', vitalType: selectedMetric });
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [modalState.open, selectedMetric]);

  const handleExportCsv = () => {
    const csv = exportVitalsCsv(state.vitals);
    triggerDownload(csv, `pulsegrid-vitals-${new Date().toISOString().slice(0, 10)}.csv`, 'text/csv;charset=utf-8;');
  };

  const handleExportJson = () => {
    triggerDownload(
      JSON.stringify(state, null, 2),
      `pulsegrid-backup-${new Date().toISOString().slice(0, 10)}.json`,
      'application/json;charset=utf-8;',
    );
  };

  const viewMeta = VIEW_TITLES[activeView];
  const todayLabel = new Date().toLocaleDateString(undefined, {
    weekday: 'short',
    month: 'short',
    day: 'numeric',
  });

  return (
    <div className="min-h-screen bg-slate-50 text-slate-900">
      <Sidebar
        activeView={activeView}
        onSelectView={setActiveView}
        activeAlertCount={activeIndications.filter((i) => i.severity === 'alert').length}
        activeSymptomCount={activeSymptomCount}
        onExportCsv={handleExportCsv}
        mobileOpen={mobileMenuOpen}
        onCloseMobile={() => setMobileMenuOpen(false)}
        profileName={state.profile.name}
      />

      <div className="lg:pl-60 flex min-h-screen flex-col">
        <header className="sticky top-0 z-20 flex h-14 lg:h-16 items-center justify-between gap-4 border-b border-slate-200 bg-white/95 backdrop-blur px-4 sm:px-6 lg:px-8">
          <div className="flex items-center gap-3 min-w-0">
            <button
              type="button"
              onClick={() => setMobileMenuOpen(true)}
              aria-label="Open navigation menu"
              className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg border border-slate-200 text-slate-600 hover:bg-slate-50 lg:hidden"
            >
              <Menu className="h-4.5 w-4.5" aria-hidden="true" />
            </button>

            <div className="min-w-0">
              <h1 className="font-display text-base sm:text-lg font-semibold text-slate-900 truncate">
                {viewMeta.title}
              </h1>
            </div>
          </div>

          <div className="flex items-center gap-4 shrink-0">
            <span className="hidden md:inline font-mono text-xs text-slate-500 whitespace-nowrap">
              {todayLabel}
            </span>
            <button
              type="button"
              onClick={() => setModalState({ open: true, tab: 'vital', vitalType: selectedMetric })}
              className="inline-flex items-center gap-1.5 rounded-lg bg-teal-700 px-3.5 py-2 text-xs font-medium text-white hover:bg-teal-800 transition-colors whitespace-nowrap shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-teal-600 focus-visible:ring-offset-1"
            >
              <Plus className="h-3.5 w-3.5" aria-hidden="true" />
              <span>Log Reading</span>
            </button>
          </div>
        </header>

        <main className="flex-1 px-4 sm:px-6 lg:px-8 py-5 max-w-7xl w-full mx-auto">
          <p className="mb-4 text-sm text-slate-500">{viewMeta.subtitle}</p>

          {activeView === 'overview' && (
            <OverviewView
              vitals={state.vitals}
              symptoms={state.symptoms}
              medications={state.medications}
              doseLogs={state.doseLogs}
              indications={activeIndications}
              dismissedCount={dismissedCount}
              targets={state.profile.targets}
              selectedMetric={selectedMetric}
              timeRange={timeRange}
              onSelectMetric={setSelectedMetric}
              onChangeTimeRange={setTimeRange}
              onDismissIndication={dismissIndication}
              onRestoreIndications={restoreDismissedIndications}
              onNavigate={setActiveView}
              onToggleDose={toggleDoseLog}
              onQuickLogVital={(metric) =>
                setModalState({ open: true, tab: 'vital', vitalType: metric })
              }
              onQuickLogSymptom={() =>
                setModalState({ open: true, tab: 'symptom', vitalType: selectedMetric })
              }
            />
          )}

          {activeView === 'vitals' && (
            <VitalsLogView
              vitals={state.vitals}
              targets={state.profile.targets}
              onDeleteVital={deleteVital}
              onExportCsv={handleExportCsv}
              onOpenLogVital={() =>
                setModalState({ open: true, tab: 'vital', vitalType: selectedMetric })
              }
            />
          )}

          {activeView === 'symptoms' && (
            <SymptomsView
              symptoms={state.symptoms}
              onToggleStatus={toggleSymptomStatus}
              onDeleteSymptom={deleteSymptom}
              onOpenLogSymptom={() =>
                setModalState({ open: true, tab: 'symptom', vitalType: selectedMetric })
              }
            />
          )}

          {activeView === 'b12' && (
            <B12MonitorView
              vitals={state.vitals}
              checkedSymptomIds={state.b12CheckedSymptomIds}
              targets={state.profile.targets}
              onToggleB12Symptom={toggleB12Symptom}
              onOpenLogB12={() =>
                setModalState({ open: true, tab: 'vital', vitalType: 'vitamin_b12' })
              }
              onLogCheckedToSymptoms={(entries) => {
                entries.forEach((entry) => addSymptom(entry));
              }}
            />
          )}

          {activeView === 'medications' && (
            <MedicationsView
              medications={state.medications}
              doseLogs={state.doseLogs}
              onToggleDose={toggleDoseLog}
              onAddMedication={addMedication}
              onDeleteMedication={deleteMedication}
            />
          )}

          {activeView === 'profile' && (
            <ProfileView
              profile={state.profile}
              totalVitals={state.vitals.length}
              totalSymptoms={state.symptoms.length}
              totalMedications={state.medications.length}
              onUpdateProfile={updateProfile}
              onExportCsv={handleExportCsv}
              onExportJson={handleExportJson}
              onResetSeed={resetSeedData}
              onClearAll={clearAllData}
            />
          )}
        </main>

        <footer className="border-t border-slate-200 bg-white px-4 sm:px-6 lg:px-8 py-4 pb-20 lg:pb-4 text-xs text-slate-500 flex flex-col sm:flex-row sm:items-center justify-between gap-2">
          <span>
            PulseGrid · Stored locally on this device
          </span>
          <span>
            Reference ranges are informational only and do not constitute medical diagnosis or advice.
          </span>
        </footer>
      </div>

      <MobileBottomNav activeView={activeView} onSelectView={setActiveView} />

      <LogEntryModal
        open={modalState.open}
        initialTab={modalState.tab}
        initialVitalType={modalState.vitalType}
        targets={state.profile.targets}
        onClose={() => setModalState((prev) => ({ ...prev, open: false }))}
        onSaveVital={(entry) => {
          addVital(entry);
          if (entry.type !== 'vitamin_b12') {
            setSelectedMetric(entry.type);
          }
        }}
        onSaveSymptom={(entry) => {
          addSymptom(entry);
        }}
      />
      <OfflineBanner />
    </div>
  );
}
