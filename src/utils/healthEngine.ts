import type {
  B12RiskAssessment,
  B12SymptomItem,
  CustomTargets,
  DoseLog,
  GlucoseContext,
  HealthIndication,
  Medication,
  SymptomEntry,
  TimeRange,
  TrendSummary,
  VitalEvaluation,
  VitalMeta,
  VitalReading,
  VitalStats,
  VitalType,
} from '../types/health';

export const DEFAULT_TARGETS: CustomTargets = {
  systolicMax: 129,
  diastolicMax: 84,
  restingHrMax: 95,
  fastingGlucoseMax: 99,
  sleepMinHours: 7,
};

export const VITAL_ORDER: VitalType[] = [
  'blood_pressure',
  'heart_rate',
  'spo2',
  'blood_glucose',
  'temperature',
  'sleep',
];

export const ALL_VITAL_TYPES: VitalType[] = [...VITAL_ORDER, 'vitamin_b12'];

export const B12_SYMPTOMS: B12SymptomItem[] = [
  {
    id: 'b12-tingling',
    label: 'Tingling or numbness in hands or feet',
    category: 'Neurological',
    redFlag: true,
    bodyArea: 'Head / Neurological',
  },
  {
    id: 'b12-balance',
    label: 'Balance or coordination difficulties',
    category: 'Neurological',
    redFlag: true,
    bodyArea: 'Head / Neurological',
  },
  {
    id: 'b12-brainfog',
    label: 'Brain fog, trouble focusing, or memory lapses',
    category: 'Neurological',
    bodyArea: 'Head / Neurological',
  },
  {
    id: 'b12-fatigue',
    label: 'Persistent fatigue or unexplained weakness',
    category: 'Energy & Blood',
    bodyArea: 'Energy / Fatigue',
  },
  {
    id: 'b12-dizzy',
    label: 'Lightheadedness or shortness of breath on exertion',
    category: 'Energy & Blood',
    redFlag: true,
    bodyArea: 'Chest / Respiratory',
  },
  {
    id: 'b12-pale',
    label: 'Noticeably pale or slightly yellowish skin',
    category: 'Energy & Blood',
    bodyArea: 'Skin / Other',
  },
  {
    id: 'b12-tongue',
    label: 'Sore, red, or smooth tongue (glossitis) / mouth ulcers',
    category: 'Oral & Mood',
    bodyArea: 'Digestive',
  },
  {
    id: 'b12-mood',
    label: 'Unusual irritability or persistent low mood',
    category: 'Oral & Mood',
    bodyArea: 'Head / Neurological',
  },
];

export const VITAL_META: Record<VitalType, VitalMeta> = {
  blood_pressure: {
    type: 'blood_pressure',
    label: 'Blood Pressure',
    shortLabel: 'BP',
    unit: 'mmHg',
    secondaryLabel: 'Diastolic',
    placeholder: '118',
    secondaryPlaceholder: '76',
    minInput: 60,
    maxInput: 250,
    secondaryMinInput: 40,
    secondaryMaxInput: 150,
    step: '1',
    normalMin: 90,
    normalMax: 120,
    referenceText: 'Normal: < 120 / 80 mmHg',
    decimals: 0,
  },
  heart_rate: {
    type: 'heart_rate',
    label: 'Heart Rate',
    shortLabel: 'HR',
    unit: 'bpm',
    placeholder: '68',
    minInput: 30,
    maxInput: 220,
    step: '1',
    normalMin: 60,
    normalMax: 95,
    referenceText: 'Resting normal: 60–95 bpm',
    decimals: 0,
  },
  spo2: {
    type: 'spo2',
    label: 'Blood Oxygen (SpO₂)',
    shortLabel: 'SpO₂',
    unit: '%',
    placeholder: '98',
    minInput: 70,
    maxInput: 100,
    step: '1',
    normalMin: 95,
    normalMax: 100,
    referenceText: 'Normal: 95–100%',
    decimals: 0,
  },
  blood_glucose: {
    type: 'blood_glucose',
    label: 'Blood Glucose',
    shortLabel: 'Glucose',
    unit: 'mg/dL',
    placeholder: '92',
    minInput: 40,
    maxInput: 500,
    step: '1',
    normalMin: 70,
    normalMax: 99,
    referenceText: 'Fasting: 70–99 mg/dL · Post-meal: < 140',
    decimals: 0,
  },
  temperature: {
    type: 'temperature',
    label: 'Body Temperature',
    shortLabel: 'Temp',
    unit: '°F',
    placeholder: '98.4',
    minInput: 92,
    maxInput: 108,
    step: '0.1',
    normalMin: 97.0,
    normalMax: 99.5,
    referenceText: 'Normal: 97.0–99.5 °F',
    decimals: 1,
  },
  sleep: {
    type: 'sleep',
    label: 'Sleep Duration',
    shortLabel: 'Sleep',
    unit: 'hrs',
    placeholder: '7.5',
    minInput: 0.5,
    maxInput: 18,
    step: '0.5',
    normalMin: 7,
    normalMax: 9,
    referenceText: 'Target: 7.0–9.0 hrs / night',
    decimals: 1,
  },
  vitamin_b12: {
    type: 'vitamin_b12',
    label: 'Vitamin B12 (Serum)',
    shortLabel: 'B12',
    unit: 'pg/mL',
    placeholder: '420',
    minInput: 30,
    maxInput: 2500,
    step: '1',
    normalMin: 300,
    normalMax: 900,
    referenceText: 'Adequate: 300–900 pg/mL · Borderline: 200–299 · Deficient: < 200',
    decimals: 0,
  },
};

export function formatVitalValue(
  type: VitalType,
  value: number,
  secondaryValue?: number,
): string {
  const meta = VITAL_META[type];
  const primary = value.toFixed(meta.decimals);
  if (type === 'blood_pressure' && secondaryValue !== undefined) {
    return `${primary}/${secondaryValue.toFixed(0)}`;
  }
  return primary;
}

export function evaluateVital(
  type: VitalType,
  value: number,
  secondaryValue?: number,
  context: GlucoseContext = 'fasting',
  targets: CustomTargets = DEFAULT_TARGETS,
): VitalEvaluation {
  switch (type) {
    case 'blood_pressure': {
      const sys = value;
      const dia = secondaryValue ?? 75;
      if (sys >= 140 || dia >= 90 || sys < 90 || dia < 55) {
        return {
          status: 'alert',
          label: sys < 90 || dia < 55 ? 'Low' : 'High',
          guidance:
            sys < 90 || dia < 55
              ? 'Below typical resting range. Rest, hydrate, and recheck in 15 minutes.'
              : 'Above Stage 2 threshold (140/90). Sit quietly and recheck; consult a clinician if persistent.',
        };
      }
      if (sys > targets.systolicMax || dia > targets.diastolicMax || sys >= 120 || dia >= 80) {
        return {
          status: 'watch',
          label: 'Elevated',
          guidance: 'Slightly above ideal resting pressure. Monitor over the next few days.',
        };
      }
      return {
        status: 'normal',
        label: 'Normal',
        guidance: 'Within healthy adult resting range.',
      };
    }

    case 'heart_rate': {
      if (value > 110 || value < 50) {
        return {
          status: 'alert',
          label: value < 50 ? 'Low' : 'High',
          guidance:
            value < 50
              ? 'Below typical resting pulse (unless athletic). Check for dizziness or fatigue.'
              : 'Elevated resting heart rate. Rest and recheck; seek advice if paired with chest discomfort.',
        };
      }
      if (value > targets.restingHrMax || value < 55) {
        return {
          status: 'watch',
          label: value < 55 ? 'Borderline Low' : 'Elevated',
          guidance: 'Outside your typical resting target. Consider stress, hydration, or sleep quality.',
        };
      }
      return {
        status: 'normal',
        label: 'Normal',
        guidance: 'Within expected resting heart rate range.',
      };
    }

    case 'spo2': {
      if (value < 92) {
        return {
          status: 'alert',
          label: 'Low',
          guidance: 'Significantly below normal oxygen saturation. Seek prompt medical attention.',
        };
      }
      if (value < 95) {
        return {
          status: 'watch',
          label: 'Borderline',
          guidance: 'Slightly below 95%. Warm hands, sit upright, breathe deeply, and recheck.',
        };
      }
      return {
        status: 'normal',
        label: 'Normal',
        guidance: 'Healthy blood oxygen saturation.',
      };
    }

    case 'blood_glucose': {
      if (value < 70 || (context === 'fasting' && value >= 126) || (context === 'post_meal' && value >= 200)) {
        return {
          status: 'alert',
          label: value < 70 ? 'Low' : 'High',
          guidance:
            value < 70
              ? 'Hypoglycemia range (< 70 mg/dL). Follow your clinician’s low-glucose plan.'
              : 'Significantly above target range. Confirm with another reading and review with a clinician.',
        };
      }
      if (
        (context === 'fasting' && value > targets.fastingGlucoseMax) ||
        (context === 'post_meal' && value >= 140)
      ) {
        return {
          status: 'watch',
          label: 'Elevated',
          guidance: 'Slightly above standard glucose target for this context.',
        };
      }
      return {
        status: 'normal',
        label: 'Normal',
        guidance:
          context === 'fasting'
            ? 'Within typical fasting glucose range.'
            : 'Within typical post-meal glucose range.',
      };
    }

    case 'temperature': {
      if (value >= 100.4 || value < 95.5) {
        return {
          status: 'alert',
          label: value >= 100.4 ? 'Fever' : 'Low',
          guidance:
            value >= 100.4
              ? 'Fever threshold reached (≥ 100.4 °F). Rest, hydrate, and track accompanying symptoms.'
              : 'Below normal body temperature range. Confirm thermometer reading.',
        };
      }
      if (value >= 99.6 || value < 97.0) {
        return {
          status: 'watch',
          label: value >= 99.6 ? 'Low-Grade' : 'Cool',
          guidance: 'Slightly outside typical range. Recheck in a few hours.',
        };
      }
      return {
        status: 'normal',
        label: 'Normal',
        guidance: 'Normal body temperature.',
      };
    }

    case 'sleep': {
      if (value < 5) {
        return {
          status: 'alert',
          label: 'Deficit',
          guidance: 'Severe sleep shortfall. Low sleep frequently correlates with elevated pulse and headaches.',
        };
      }
      if (value < targets.sleepMinHours || value > 10) {
        return {
          status: 'watch',
          label: value > 10 ? 'Long' : 'Short',
          guidance: `Outside your ${targets.sleepMinHours}–9 hr target window.`,
        };
      }
      return {
        status: 'normal',
        label: 'Normal',
        guidance: 'Meets recommended nightly recovery duration.',
      };
    }

    case 'vitamin_b12': {
      if (value < 200) {
        return {
          status: 'alert',
          label: 'Deficient',
          guidance:
            'Below 200 pg/mL indicates likely B12 deficiency. Consult a clinician for confirmation and treatment guidance.',
        };
      }
      if (value < 300) {
        return {
          status: 'watch',
          label: 'Borderline',
          guidance:
            'Low-normal range (200–299 pg/mL). Monitor symptoms and ask your clinician whether follow-up MMA or homocysteine labs are appropriate.',
        };
      }
      if (value > 900) {
        return {
          status: 'watch',
          label: 'Elevated',
          guidance:
            'Above typical reference range (often from high-dose supplementation). Confirm target dosing with your clinician.',
        };
      }
      return {
        status: 'normal',
        label: 'Normal',
        guidance: 'Within adequate adult serum Vitamin B12 reference range (300–900 pg/mL).',
      };
    }
  }
}

export function evaluateB12Risk(
  latestB12: number | null,
  checkedSymptomIds: string[],
): B12RiskAssessment {
  const checkedSet = new Set(checkedSymptomIds);
  const checkedItems = B12_SYMPTOMS.filter((item) => checkedSet.has(item.id));
  const checkedCount = checkedItems.length;
  const redFlagCount = checkedItems.filter((item) => item.redFlag).length;

  const isDeficientLab = latestB12 !== null && latestB12 < 200;
  const isBorderlineLab = latestB12 !== null && latestB12 >= 200 && latestB12 < 300;

  if (isDeficientLab || (isBorderlineLab && redFlagCount >= 1) || (checkedCount >= 4 && redFlagCount >= 1)) {
    return {
      level: 'strong',
      status: 'alert',
      label: 'Strong Indication',
      summary: isDeficientLab
        ? `Latest serum B12 is ${latestB12} pg/mL (< 200 pg/mL) with ${checkedCount} checked indication${checkedCount === 1 ? '' : 's'}.`
        : `${checkedCount} checked B12 indications including ${redFlagCount} neurological/cardiorespiratory sign${redFlagCount === 1 ? '' : 's'}.`,
      nextStep:
        'Schedule a clinician review to confirm serum B12, CBC, and methylmalonic acid (MMA) before starting high-dose supplementation, especially when tingling or balance changes are present.',
      checkedCount,
      redFlagCount,
    };
  }

  if (isBorderlineLab || checkedCount >= 2 || redFlagCount >= 1) {
    return {
      level: 'moderate',
      status: 'watch',
      label: 'Moderate Indication',
      summary: isBorderlineLab
        ? `Latest serum B12 is borderline (${latestB12} pg/mL) with ${checkedCount} checked indication${checkedCount === 1 ? '' : 's'}.`
        : `${checkedCount} symptom indication${checkedCount === 1 ? '' : 's'} checked; no recent low B12 lab on file.`,
      nextStep:
        'Track symptom persistence over the next few weeks and discuss a serum Vitamin B12 blood test (and absorption risk factors) at your next medical visit.',
      checkedCount,
      redFlagCount,
    };
  }

  return {
    level: 'low',
    status: 'normal',
    label: 'Low Indication',
    summary:
      latestB12 !== null
        ? `Latest serum B12 is ${latestB12} pg/mL with ${checkedCount} checked symptom${checkedCount === 1 ? '' : 's'}.`
        : `Only ${checkedCount} symptom${checkedCount === 1 ? '' : 's'} checked. Add a serum B12 lab result for a more complete picture.`,
    nextStep: 'Maintain regular dietary sources of B12 and re-evaluate if fatigue, tingling, or mood shifts appear.',
    checkedCount,
    redFlagCount,
  };
}

export function getSortedVitals(vitals: VitalReading[], type?: VitalType): VitalReading[] {
  const filtered = type ? vitals.filter((v) => v.type === type) : vitals;
  return [...filtered].sort(
    (a, b) => new Date(b.recordedAt).getTime() - new Date(a.recordedAt).getTime(),
  );
}

export function filterVitalsByRange(
  vitals: VitalReading[],
  range: TimeRange,
  now: Date = new Date(),
): VitalReading[] {
  if (range === 'all') return vitals;
  const days = range === '7d' ? 7 : range === '14d' ? 14 : 30;
  const cutoff = now.getTime() - days * 24 * 60 * 60 * 1000;
  return vitals.filter((v) => new Date(v.recordedAt).getTime() >= cutoff);
}

export function computeSummaryStats(vitals: VitalReading[], type: VitalType): VitalStats {
  const list = getSortedVitals(vitals, type);
  if (list.length === 0) {
    return {
      count: 0,
      latest: null,
      latestSecondary: null,
      min: null,
      max: null,
      avg: null,
      avgSecondary: null,
    };
  }

  let min = Infinity;
  let max = -Infinity;
  let sum = 0;
  let secSum = 0;
  let secCount = 0;

  for (const r of list) {
    if (r.value < min) min = r.value;
    if (r.value > max) max = r.value;
    sum += r.value;
    if (typeof r.secondaryValue === 'number') {
      secSum += r.secondaryValue;
      secCount += 1;
    }
  }

  return {
    count: list.length,
    latest: list[0].value,
    latestSecondary: list[0].secondaryValue ?? null,
    min,
    max,
    avg: sum / list.length,
    avgSecondary: secCount > 0 ? secSum / secCount : null,
  };
}

export function computeTrend(vitals: VitalReading[], type: VitalType): TrendSummary {
  const sorted = getSortedVitals(vitals, type);
  if (sorted.length < 2) {
    return { direction: 'stable', delta: 0, percentChange: 0, previousValue: null };
  }
  const latest = sorted[0].value;
  const prev = sorted[1].value;
  const delta = Number((latest - prev).toFixed(VITAL_META[type].decimals));
  const percentChange = prev === 0 ? 0 : Number((((latest - prev) / prev) * 100).toFixed(1));
  const threshold = type === 'temperature' ? 0.2 : type === 'sleep' ? 0.3 : 1;
  const direction =
    delta > threshold ? 'rising' : delta < -threshold ? 'falling' : 'stable';

  return { direction, delta, percentChange, previousValue: prev };
}

export function getDateKey(date: Date = new Date()): string {
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, '0');
  const day = String(date.getDate()).padStart(2, '0');
  return `${year}-${month}-${day}`;
}

export function getRecentDateKeys(days: number, now: Date = new Date()): string[] {
  const keys: string[] = [];
  for (let i = days - 1; i >= 0; i -= 1) {
    const d = new Date(now);
    d.setDate(now.getDate() - i);
    keys.push(getDateKey(d));
  }
  return keys;
}

export function calculateMedicationAdherence(
  medications: Medication[],
  doseLogs: DoseLog[],
  days = 7,
  now: Date = new Date(),
): { percentage: number; taken: number; scheduled: number } {
  const activeMeds = medications.filter((m) => m.active);
  if (activeMeds.length === 0) {
    return { percentage: 100, taken: 0, scheduled: 0 };
  }
  const dateSet = new Set(getRecentDateKeys(days, now));
  const activeIds = new Set(activeMeds.map((m) => m.id));
  const takenSet = new Set<string>();

  for (const log of doseLogs) {
    if (activeIds.has(log.medicationId) && dateSet.has(log.date)) {
      takenSet.add(`${log.medicationId}:${log.date}`);
    }
  }

  const scheduled = activeMeds.length * days;
  const taken = takenSet.size;
  const percentage = scheduled === 0 ? 100 : Math.round((taken / scheduled) * 100);
  return { percentage, taken, scheduled };
}

export function generateIndications(
  vitals: VitalReading[],
  symptoms: SymptomEntry[],
  medications: Medication[],
  doseLogs: DoseLog[],
  targets: CustomTargets = DEFAULT_TARGETS,
  now: Date = new Date(),
): HealthIndication[] {
  const indications: HealthIndication[] = [];
  const todayKey = getDateKey(now);

  // 1. Evaluate Blood Pressure pattern (last 3 readings)
  const bpSorted = getSortedVitals(vitals, 'blood_pressure');
  if (bpSorted.length > 0) {
    const latestBp = bpSorted[0];
    const evalLatest = evaluateVital('blood_pressure', latestBp.value, latestBp.secondaryValue, 'fasting', targets);
    const elevatedRecent = bpSorted
      .slice(0, 3)
      .filter((r) => evaluateVital('blood_pressure', r.value, r.secondaryValue, 'fasting', targets).status !== 'normal');

    if (evalLatest.status === 'alert') {
      indications.push({
        id: `bp-alert-${latestBp.id}`,
        severity: 'alert',
        title: `Blood pressure reading out of range (${latestBp.value}/${latestBp.secondaryValue ?? '--'} mmHg)`,
        summary: evalLatest.guidance,
        sourceLabel: `${elevatedRecent.length} of last ${Math.min(3, bpSorted.length)} readings elevated`,
        metricType: 'blood_pressure',
        section: 'overview',
        actionLabel: 'Inspect trend',
      });
    } else if (elevatedRecent.length >= 2) {
      indications.push({
        id: `bp-trend-${bpSorted[0].id}`,
        severity: 'watch',
        title: 'Recurring elevated blood pressure readings',
        summary: `${elevatedRecent.length} of your last ${Math.min(3, bpSorted.length)} readings exceeded ${targets.systolicMax}/${targets.diastolicMax} mmHg. Consider resting measurements at the same time daily.`,
        sourceLabel: `Latest ${latestBp.value}/${latestBp.secondaryValue ?? '--'} mmHg`,
        metricType: 'blood_pressure',
        section: 'overview',
        actionLabel: 'Inspect trend',
      });
    }
  }

  // 2. Evaluate SpO2
  const spo2Sorted = getSortedVitals(vitals, 'spo2');
  if (spo2Sorted.length > 0) {
    const latest = spo2Sorted[0];
    const ev = evaluateVital('spo2', latest.value, undefined, 'fasting', targets);
    if (ev.status !== 'normal') {
      indications.push({
        id: `spo2-${latest.id}`,
        severity: ev.status,
        title: `Blood oxygen ${ev.label.toLowerCase()} (${latest.value}%)`,
        summary: ev.guidance,
        sourceLabel: `Recorded ${new Date(latest.recordedAt).toLocaleDateString()}`,
        metricType: 'spo2',
        section: 'overview',
        actionLabel: 'Inspect trend',
      });
    }
  }

  // 3. Evaluate Temperature
  const tempSorted = getSortedVitals(vitals, 'temperature');
  if (tempSorted.length > 0) {
    const latest = tempSorted[0];
    const ev = evaluateVital('temperature', latest.value, undefined, 'fasting', targets);
    if (ev.status !== 'normal') {
      indications.push({
        id: `temp-${latest.id}`,
        severity: ev.status,
        title: `Temperature ${ev.label.toLowerCase()} (${latest.value.toFixed(1)} °F)`,
        summary: ev.guidance,
        sourceLabel: 'Latest reading',
        metricType: 'temperature',
        section: 'overview',
        actionLabel: 'Inspect trend',
      });
    }
  }

  // 4. Evaluate Blood Glucose
  const gluSorted = getSortedVitals(vitals, 'blood_glucose');
  if (gluSorted.length > 0) {
    const latest = gluSorted[0];
    const ev = evaluateVital('blood_glucose', latest.value, undefined, latest.context ?? 'fasting', targets);
    if (ev.status !== 'normal') {
      indications.push({
        id: `glucose-${latest.id}`,
        severity: ev.status,
        title: `Blood glucose ${ev.label.toLowerCase()} (${latest.value} mg/dL)`,
        summary: ev.guidance,
        sourceLabel: latest.context === 'post_meal' ? 'Post-meal reading' : 'Fasting reading',
        metricType: 'blood_glucose',
        section: 'overview',
        actionLabel: 'Inspect trend',
      });
    }
  }

  // 5. Evaluate Heart Rate spike vs 7-reading baseline
  const hrSorted = getSortedVitals(vitals, 'heart_rate');
  if (hrSorted.length >= 1) {
    const latest = hrSorted[0];
    const ev = evaluateVital('heart_rate', latest.value, undefined, 'fasting', targets);
    if (ev.status !== 'normal') {
      indications.push({
        id: `hr-${latest.id}`,
        severity: ev.status,
        title: `Resting heart rate ${ev.label.toLowerCase()} (${latest.value} bpm)`,
        summary: ev.guidance,
        sourceLabel: 'Latest pulse reading',
        metricType: 'heart_rate',
        section: 'overview',
        actionLabel: 'Inspect trend',
      });
    } else if (hrSorted.length >= 4) {
      const baselineSlice = hrSorted.slice(1, 7);
      const baseline = baselineSlice.reduce((acc, r) => acc + r.value, 0) / baselineSlice.length;
      if (latest.value - baseline >= 12) {
        indications.push({
          id: `hr-drift-${latest.id}`,
          severity: 'watch',
          title: `Heart rate up ${Math.round(latest.value - baseline)} bpm above recent average`,
          summary: `Latest pulse is ${latest.value} bpm compared to a baseline average of ${Math.round(baseline)} bpm.`,
          sourceLabel: 'Trend deviation',
          metricType: 'heart_rate',
          section: 'overview',
          actionLabel: 'Inspect trend',
        });
      }
    }
  }

  // 6. Sleep deficit correlation with symptoms
  const sleepSorted = getSortedVitals(vitals, 'sleep');
  const recentLowSleep = sleepSorted.slice(0, 3).filter((r) => r.value < targets.sleepMinHours);
  const activeSymptoms = symptoms.filter((s) => s.status === 'active');
  if (recentLowSleep.length >= 2) {
    const avgSleep =
      recentLowSleep.reduce((acc, r) => acc + r.value, 0) / recentLowSleep.length;
    indications.push({
      id: `sleep-deficit-${recentLowSleep[0].id}`,
      severity: avgSleep < 5.5 ? 'alert' : 'watch',
      title: `Short sleep pattern (${avgSleep.toFixed(1)} hrs avg)`,
      summary:
        activeSymptoms.length > 0
          ? `${recentLowSleep.length} of your last 3 nights fell below ${targets.sleepMinHours} hrs alongside ${activeSymptoms.length} active symptom${activeSymptoms.length === 1 ? '' : 's'}.`
          : `${recentLowSleep.length} of your last 3 nights fell below your ${targets.sleepMinHours} hr target.`,
      sourceLabel: 'Sleep recovery tracker',
      metricType: 'sleep',
      section: 'overview',
      actionLabel: 'Inspect sleep',
    });
  }

  // 7. Active high-severity symptom
  const severeActive = activeSymptoms.filter((s) => s.severity >= 4);
  if (severeActive.length > 0) {
    const s = severeActive[0];
    indications.push({
      id: `symptom-severe-${s.id}`,
      severity: 'alert',
      title: `High-severity active symptom: ${s.name}`,
      summary: `Rated ${s.severity}/5 in ${s.bodyArea}. Monitor progression and seek care if worsening.`,
      sourceLabel: `${severeActive.length} high-severity active`,
      section: 'symptoms',
      actionLabel: 'Open symptoms',
    });
  }

  // 8. Evaluate Vitamin B12 lab result
  const b12Sorted = getSortedVitals(vitals, 'vitamin_b12');
  if (b12Sorted.length > 0) {
    const latest = b12Sorted[0];
    const ev = evaluateVital('vitamin_b12', latest.value, undefined, 'fasting', targets);
    if (ev.status !== 'normal') {
      indications.push({
        id: `b12-${latest.id}`,
        severity: ev.status,
        title: `Vitamin B12 ${ev.label.toLowerCase()} (${latest.value} pg/mL)`,
        summary: ev.guidance,
        sourceLabel: 'B12 lab monitor',
        metricType: 'vitamin_b12',
        section: 'b12',
        actionLabel: 'Open B12 Monitor',
      });
    }
  }

  // 9. Missed doses today
  const activeMeds = medications.filter((m) => m.active);
  const missedToday = activeMeds.filter(
    (med) => !doseLogs.some((log) => log.medicationId === med.id && log.date === todayKey),
  );
  if (missedToday.length > 0 && now.getHours() >= 10) {
    indications.push({
      id: `meds-due-${todayKey}`,
      severity: 'watch',
      title: `${missedToday.length} scheduled medication${missedToday.length === 1 ? '' : 's'} not logged today`,
      summary: `Remaining: ${missedToday.map((m) => m.name).join(', ')}.`,
      sourceLabel: 'Daily schedule',
      section: 'medications',
      actionLabel: 'Check in',
    });
  }

  // Sort alerts first
  return indications.sort((a, b) => {
    if (a.severity === b.severity) return 0;
    return a.severity === 'alert' ? -1 : 1;
  });
}

export function validateVitalInput(
  type: VitalType,
  rawPrimary: string,
  rawSecondary: string,
  recordedAt: string,
): { valid: boolean; errors: Record<string, string>; value?: number; secondaryValue?: number } {
  const meta = VITAL_META[type];
  const errors: Record<string, string> = {};

  const trimmed = rawPrimary.trim();
  if (!trimmed) {
    errors.primary = `Enter a ${meta.label.toLowerCase()} value.`;
  }
  const value = Number(trimmed);
  if (trimmed && (!Number.isFinite(value) || value < meta.minInput || value > meta.maxInput)) {
    errors.primary = `Value must be between ${meta.minInput} and ${meta.maxInput} ${meta.unit}.`;
  }

  let secondaryValue: number | undefined;
  if (type === 'blood_pressure') {
    const trimmedSec = rawSecondary.trim();
    if (!trimmedSec) {
      errors.secondary = 'Enter a diastolic value.';
    } else {
      const sec = Number(trimmedSec);
      if (
        !Number.isFinite(sec) ||
        sec < (meta.secondaryMinInput ?? 40) ||
        sec > (meta.secondaryMaxInput ?? 150)
      ) {
        errors.secondary = `Diastolic must be between ${meta.secondaryMinInput} and ${meta.secondaryMaxInput} mmHg.`;
      } else if (Number.isFinite(value) && sec >= value) {
        errors.secondary = 'Diastolic must be lower than systolic.';
      } else {
        secondaryValue = sec;
      }
    }
  }

  if (!recordedAt || Number.isNaN(new Date(recordedAt).getTime())) {
    errors.recordedAt = 'Select a valid date and time.';
  }

  return {
    valid: Object.keys(errors).length === 0,
    errors,
    value: Object.keys(errors).length === 0 ? value : undefined,
    secondaryValue,
  };
}

function escapeCsvCell(raw: string | number | undefined): string {
  const str = String(raw ?? '');
  if (/[",\n\r]/.test(str)) {
    return `"${str.replace(/"/g, '""')}"`;
  }
  return str;
}

export function exportVitalsCsv(vitals: VitalReading[]): string {
  const header = ['Date', 'Metric', 'Value', 'Unit', 'Context', 'Status', 'Note'];
  const rows = getSortedVitals(vitals).map((r) => {
    const meta = VITAL_META[r.type];
    const evalRes = evaluateVital(r.type, r.value, r.secondaryValue, r.context);
    return [
      new Date(r.recordedAt).toISOString(),
      meta.label,
      formatVitalValue(r.type, r.value, r.secondaryValue),
      meta.unit,
      r.context ?? '',
      evalRes.label,
      r.note ?? '',
    ]
      .map(escapeCsvCell)
      .join(',');
  });
  return [header.join(','), ...rows].join('\n');
}
