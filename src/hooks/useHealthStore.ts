import { useCallback, useEffect, useState } from 'react';
import { createEmptyState, createSeedState } from '../data/seedData';
import type {
  HealthProfile,
  HealthStoreState,
  Medication,
  SymptomEntry,
  VitalReading,
} from '../types/health';

const STORAGE_KEY = 'pulsegrid_health_store_v1';

function createId(prefix: string): string {
  return `${prefix}-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`;
}

function loadInitialState(): HealthStoreState {
  if (typeof window === 'undefined') {
    return createSeedState();
  }
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (!raw) {
      return createSeedState();
    }
    const parsed = JSON.parse(raw) as Partial<HealthStoreState>;
    if (!parsed || !Array.isArray(parsed.vitals) || !parsed.profile) {
      return createSeedState();
    }
    return {
      vitals: parsed.vitals,
      symptoms: Array.isArray(parsed.symptoms) ? parsed.symptoms : [],
      medications: Array.isArray(parsed.medications) ? parsed.medications : [],
      doseLogs: Array.isArray(parsed.doseLogs) ? parsed.doseLogs : [],
      dismissedIndicationIds: Array.isArray(parsed.dismissedIndicationIds)
        ? parsed.dismissedIndicationIds
        : [],
      b12CheckedSymptomIds: Array.isArray(parsed.b12CheckedSymptomIds)
        ? parsed.b12CheckedSymptomIds
        : [],
      profile: parsed.profile,
    };
  } catch {
    return createSeedState();
  }
}

export function useHealthStore() {
  const [state, setState] = useState<HealthStoreState>(loadInitialState);

  useEffect(() => {
    try {
      window.localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
    } catch {
      // Ignore storage quota errors in private browsing
    }
  }, [state]);

  const addVital = useCallback((entry: Omit<VitalReading, 'id'>) => {
    const newReading: VitalReading = { ...entry, id: createId('vital') };
    setState((prev) => ({
      ...prev,
      vitals: [newReading, ...prev.vitals],
    }));
    return newReading;
  }, []);

  const deleteVital = useCallback((id: string) => {
    setState((prev) => ({
      ...prev,
      vitals: prev.vitals.filter((v) => v.id !== id),
    }));
  }, []);

  const addSymptom = useCallback((entry: Omit<SymptomEntry, 'id'>) => {
    const newSymptom: SymptomEntry = { ...entry, id: createId('sym') };
    setState((prev) => ({
      ...prev,
      symptoms: [newSymptom, ...prev.symptoms],
    }));
    return newSymptom;
  }, []);

  const toggleSymptomStatus = useCallback((id: string) => {
    setState((prev) => ({
      ...prev,
      symptoms: prev.symptoms.map((s) => {
        if (s.id !== id) return s;
        const nextStatus = s.status === 'active' ? 'resolved' : 'active';
        return {
          ...s,
          status: nextStatus,
          resolvedAt: nextStatus === 'resolved' ? new Date().toISOString() : undefined,
        };
      }),
    }));
  }, []);

  const deleteSymptom = useCallback((id: string) => {
    setState((prev) => ({
      ...prev,
      symptoms: prev.symptoms.filter((s) => s.id !== id),
    }));
  }, []);

  const addMedication = useCallback((entry: Omit<Medication, 'id'>) => {
    const newMed: Medication = { ...entry, id: createId('med') };
    setState((prev) => ({
      ...prev,
      medications: [...prev.medications, newMed],
    }));
    return newMed;
  }, []);

  const deleteMedication = useCallback((id: string) => {
    setState((prev) => ({
      ...prev,
      medications: prev.medications.filter((m) => m.id !== id),
      doseLogs: prev.doseLogs.filter((d) => d.medicationId !== id),
    }));
  }, []);

  const toggleDoseLog = useCallback((medicationId: string, date: string) => {
    setState((prev) => {
      const existing = prev.doseLogs.find(
        (d) => d.medicationId === medicationId && d.date === date,
      );
      if (existing) {
        return {
          ...prev,
          doseLogs: prev.doseLogs.filter((d) => d.id !== existing.id),
        };
      }
      return {
        ...prev,
        doseLogs: [
          ...prev.doseLogs,
          {
            id: createId('dose'),
            medicationId,
            date,
            takenAt: new Date().toISOString(),
          },
        ],
      };
    });
  }, []);

  const dismissIndication = useCallback((id: string) => {
    setState((prev) => ({
      ...prev,
      dismissedIndicationIds: prev.dismissedIndicationIds.includes(id)
        ? prev.dismissedIndicationIds
        : [...prev.dismissedIndicationIds, id],
    }));
  }, []);

  const restoreDismissedIndications = useCallback(() => {
    setState((prev) => ({
      ...prev,
      dismissedIndicationIds: [],
    }));
  }, []);

  const toggleB12Symptom = useCallback((symptomId: string) => {
    setState((prev) => {
      const exists = prev.b12CheckedSymptomIds.includes(symptomId);
      return {
        ...prev,
        b12CheckedSymptomIds: exists
          ? prev.b12CheckedSymptomIds.filter((id) => id !== symptomId)
          : [...prev.b12CheckedSymptomIds, symptomId],
      };
    });
  }, []);

  const updateProfile = useCallback((profile: HealthProfile) => {
    setState((prev) => ({ ...prev, profile }));
  }, []);

  const resetSeedData = useCallback(() => {
    setState(createSeedState());
  }, []);

  const clearAllData = useCallback(() => {
    setState(createEmptyState());
  }, []);

  return {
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
  };
}
