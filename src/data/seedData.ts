import type { HealthStoreState, VitalReading } from '../types/health';
import { DEFAULT_TARGETS, getDateKey } from '../utils/healthEngine';

function isoDaysAgo(daysAgo: number, hour: number, minute: number, base: Date): string {
  const d = new Date(base);
  d.setDate(base.getDate() - daysAgo);
  d.setHours(hour, minute, 0, 0);
  if (daysAgo === 0 && d.getTime() >= base.getTime()) {
    const safeMs = base.getTime() - (15 + (hour % 6) * 5) * 60 * 1000;
    return new Date(safeMs).toISOString();
  }
  return d.toISOString();
}

export function createSeedState(baseDate: Date = new Date()): HealthStoreState {
  const bpSeries: Array<[number, number, number, string?]> = [
    [13, 118, 76],
    [11, 121, 78],
    [9, 116, 74, 'Morning rest'],
    [7, 124, 80],
    [5, 119, 77],
    [3, 128, 82, 'High workload week'],
    [2, 132, 85, 'After poor sleep'],
    [1, 130, 84],
    [0, 131, 83, 'Seated 5 min before check'],
  ];

  const hrSeries: Array<[number, number, string?]> = [
    [13, 66],
    [11, 68],
    [9, 65],
    [7, 70],
    [5, 67],
    [3, 72],
    [2, 76, 'Late evening reading'],
    [1, 73],
    [0, 74],
  ];

  const spo2Series: Array<[number, number]> = [
    [12, 98],
    [9, 99],
    [6, 98],
    [4, 97],
    [2, 98],
    [0, 98],
  ];

  const glucoseSeries: Array<[number, number, 'fasting' | 'post_meal', string?]> = [
    [12, 91, 'fasting'],
    [9, 94, 'fasting'],
    [6, 126, 'post_meal', '2 hrs after lunch'],
    [4, 96, 'fasting'],
    [2, 98, 'fasting'],
    [0, 93, 'fasting', 'Before breakfast'],
  ];

  const tempSeries: Array<[number, number]> = [
    [12, 98.2],
    [8, 98.4],
    [5, 98.3],
    [3, 98.6],
    [1, 98.5],
    [0, 98.4],
  ];

  const sleepSeries: Array<[number, number, string?]> = [
    [10, 7.5],
    [9, 8.0],
    [8, 7.0],
    [7, 6.5],
    [6, 7.5],
    [5, 7.0],
    [4, 7.5],
    [3, 6.0, 'Woke early'],
    [2, 5.5, 'Screen time late'],
    [1, 6.0],
    [0, 6.5],
  ];

  const b12Series: Array<[number, number, string?]> = [
    [180, 348, 'Annual physical lab panel'],
    [90, 292, 'Follow-up nutrition check'],
    [4, 242, 'Serum B12 borderline result'],
  ];

  const vitals: VitalReading[] = [
    ...bpSeries.map(([d, sys, dia, note], idx) => ({
      id: `seed-bp-${idx}`,
      type: 'blood_pressure' as const,
      value: sys,
      secondaryValue: dia,
      recordedAt: isoDaysAgo(d, 8, 15, baseDate),
      note,
    })),
    ...hrSeries.map(([d, val, note], idx) => ({
      id: `seed-hr-${idx}`,
      type: 'heart_rate' as const,
      value: val,
      recordedAt: isoDaysAgo(d, 8, 20, baseDate),
      note,
    })),
    ...spo2Series.map(([d, val], idx) => ({
      id: `seed-spo2-${idx}`,
      type: 'spo2' as const,
      value: val,
      recordedAt: isoDaysAgo(d, 9, 0, baseDate),
    })),
    ...glucoseSeries.map(([d, val, context, note], idx) => ({
      id: `seed-glu-${idx}`,
      type: 'blood_glucose' as const,
      value: val,
      context,
      recordedAt: isoDaysAgo(d, context === 'post_meal' ? 14 : 7, 30, baseDate),
      note,
    })),
    ...tempSeries.map(([d, val], idx) => ({
      id: `seed-temp-${idx}`,
      type: 'temperature' as const,
      value: val,
      recordedAt: isoDaysAgo(d, 8, 10, baseDate),
    })),
    ...sleepSeries.map(([d, val, note], idx) => ({
      id: `seed-sleep-${idx}`,
      type: 'sleep' as const,
      value: val,
      recordedAt: isoDaysAgo(d, 7, 0, baseDate),
      note,
    })),
    ...b12Series.map(([d, val, note], idx) => ({
      id: `seed-b12-${idx}`,
      type: 'vitamin_b12' as const,
      value: val,
      recordedAt: isoDaysAgo(d, 9, 30, baseDate),
      note,
    })),
  ];

  const medications = [
    {
      id: 'med-lisinopril',
      name: 'Lisinopril',
      dosage: '10 mg',
      frequency: 'Once daily',
      timeSlot: 'Morning' as const,
      notes: 'Take with a full glass of water',
      active: true,
    },
    {
      id: 'med-vitd',
      name: 'Vitamin D3',
      dosage: '2000 IU',
      frequency: 'Once daily',
      timeSlot: 'Morning' as const,
      notes: 'Take with breakfast',
      active: true,
    },
    {
      id: 'med-magnesium',
      name: 'Magnesium Glycinate',
      dosage: '200 mg',
      frequency: 'Once daily',
      timeSlot: 'Bedtime' as const,
      notes: 'Evening recovery support',
      active: true,
    },
  ];

  const doseLogs = [];
  for (let i = 6; i >= 1; i -= 1) {
    const dayDate = new Date(baseDate);
    dayDate.setDate(baseDate.getDate() - i);
    const key = getDateKey(dayDate);

    doseLogs.push({
      id: `dose-lis-${i}`,
      medicationId: 'med-lisinopril',
      date: key,
      takenAt: isoDaysAgo(i, 8, 30, baseDate),
    });

    if (i !== 3) {
      doseLogs.push({
        id: `dose-vd-${i}`,
        medicationId: 'med-vitd',
        date: key,
        takenAt: isoDaysAgo(i, 8, 32, baseDate),
      });
    }

    if (i !== 2) {
      doseLogs.push({
        id: `dose-mag-${i}`,
        medicationId: 'med-magnesium',
        date: key,
        takenAt: isoDaysAgo(i, 21, 45, baseDate),
      });
    }
  }

  // Mark one morning medication taken today so adherence feels live and realistic
  doseLogs.push({
    id: 'dose-lis-today',
    medicationId: 'med-lisinopril',
    date: getDateKey(baseDate),
    takenAt: isoDaysAgo(0, 8, 25, baseDate),
  });

  return {
    vitals,
    symptoms: [
      {
        id: 'sym-1',
        name: 'Tension headache',
        bodyArea: 'Head / Neurological',
        severity: 3,
        status: 'active',
        recordedAt: isoDaysAgo(0, 11, 15, baseDate),
        durationMinutes: 90,
        note: 'Started around mid-morning after two short nights of sleep.',
      },
      {
        id: 'sym-2',
        name: 'Mild afternoon fatigue',
        bodyArea: 'Energy / Fatigue',
        severity: 2,
        status: 'active',
        recordedAt: isoDaysAgo(1, 15, 20, baseDate),
        durationMinutes: 120,
        note: 'Improved briefly after hydration and a 15-minute walk.',
      },
      {
        id: 'sym-3',
        name: 'Shoulder stiffness',
        bodyArea: 'Musculoskeletal',
        severity: 2,
        status: 'resolved',
        recordedAt: isoDaysAgo(4, 18, 40, baseDate),
        resolvedAt: isoDaysAgo(2, 9, 0, baseDate),
        note: 'Post-desk stiffness relieved with stretching.',
      },
      {
        id: 'sym-4',
        name: 'Light nasal congestion',
        bodyArea: 'Chest / Respiratory',
        severity: 1,
        status: 'resolved',
        recordedAt: isoDaysAgo(9, 7, 50, baseDate),
        resolvedAt: isoDaysAgo(7, 20, 0, baseDate),
        note: 'Mild seasonal dryness.',
      },
    ],
    medications,
    doseLogs,
    dismissedIndicationIds: [],
    b12CheckedSymptomIds: ['b12-fatigue'],
    profile: {
      name: 'Maya Patel',
      age: 34,
      bloodType: 'O+',
      heightCm: 168,
      weightKg: 64,
      emergencyContact: 'Rohan Patel · +1 (415) 555-0194',
      conditions: 'Borderline blood pressure & Vitamin B12 monitoring',
      targets: { ...DEFAULT_TARGETS },
    },
  };
}

export function createEmptyState(): HealthStoreState {
  return {
    vitals: [],
    symptoms: [],
    medications: [],
    doseLogs: [],
    dismissedIndicationIds: [],
    b12CheckedSymptomIds: [],
    profile: {
      name: '',
      age: 30,
      bloodType: 'Unknown',
      heightCm: 170,
      weightKg: 70,
      emergencyContact: '',
      conditions: '',
      targets: { ...DEFAULT_TARGETS },
    },
  };
}
