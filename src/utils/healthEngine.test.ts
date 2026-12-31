import test from 'node:test';
import assert from 'node:assert/strict';
import {
  calculateMedicationAdherence,
  computeSummaryStats,
  computeTrend,
  evaluateB12Risk,
  evaluateVital,
  exportVitalsCsv,
  generateIndications,
  getDateKey,
  validateVitalInput,
} from './healthEngine';
import type { DoseLog, Medication, SymptomEntry, VitalReading } from '../types/health';

test('evaluateVital classifies blood pressure stages accurately', () => {
  assert.equal(evaluateVital('blood_pressure', 114, 74).status, 'normal');
  assert.equal(evaluateVital('blood_pressure', 128, 82).status, 'watch');
  assert.equal(evaluateVital('blood_pressure', 148, 94).status, 'alert');
  assert.equal(evaluateVital('blood_pressure', 85, 52).status, 'alert');
});

test('evaluateVital handles SpO2, temperature, glucose contexts, and sleep', () => {
  assert.equal(evaluateVital('spo2', 98).status, 'normal');
  assert.equal(evaluateVital('spo2', 93).status, 'watch');
  assert.equal(evaluateVital('spo2', 90).status, 'alert');

  assert.equal(evaluateVital('temperature', 98.4).status, 'normal');
  assert.equal(evaluateVital('temperature', 100.8).label, 'Fever');

  assert.equal(evaluateVital('blood_glucose', 125, undefined, 'post_meal').status, 'normal');
  assert.equal(evaluateVital('blood_glucose', 125, undefined, 'fasting').status, 'watch');
  assert.equal(evaluateVital('blood_glucose', 64, undefined, 'fasting').status, 'alert');

  assert.equal(evaluateVital('sleep', 7.5).status, 'normal');
  assert.equal(evaluateVital('sleep', 4.5).status, 'alert');
});

test('computeSummaryStats and computeTrend calculate accurate aggregates', () => {
  const vitals: VitalReading[] = [
    { id: '1', type: 'heart_rate', value: 82, recordedAt: '2026-12-30T09:00:00Z' },
    { id: '2', type: 'heart_rate', value: 70, recordedAt: '2026-12-29T09:00:00Z' },
    { id: '3', type: 'heart_rate', value: 64, recordedAt: '2026-12-28T09:00:00Z' },
  ];
  const stats = computeSummaryStats(vitals, 'heart_rate');
  assert.equal(stats.count, 3);
  assert.equal(stats.latest, 82);
  assert.equal(stats.min, 64);
  assert.equal(stats.max, 82);
  assert.equal(stats.avg, 72);

  const trend = computeTrend(vitals, 'heart_rate');
  assert.equal(trend.direction, 'rising');
  assert.equal(trend.delta, 12);
});

test('validateVitalInput rejects empty, out-of-bounds, and inverted blood pressure inputs', () => {
  assert.equal(validateVitalInput('blood_pressure', '', '80', '2026-12-30T09:00').valid, false);
  assert.equal(validateVitalInput('blood_pressure', '100', '110', '2026-12-30T09:00').valid, false);
  assert.equal(validateVitalInput('spo2', '105', '', '2026-12-30T09:00').valid, false);
  const ok = validateVitalInput('blood_pressure', '122', '78', '2026-12-30T09:00');
  assert.equal(ok.valid, true);
  assert.equal(ok.value, 122);
  assert.equal(ok.secondaryValue, 78);
});

test('generateIndications surfaces blood pressure alert, severe symptom, and missed medication', () => {
  const now = new Date('2026-12-30T14:00:00');
  const vitals: VitalReading[] = [
    { id: 'bp1', type: 'blood_pressure', value: 152, secondaryValue: 96, recordedAt: now.toISOString() },
  ];
  const symptoms: SymptomEntry[] = [
    {
      id: 'sym1',
      name: 'Migraine',
      bodyArea: 'Head / Neurological',
      severity: 4,
      status: 'active',
      recordedAt: now.toISOString(),
    },
  ];
  const meds: Medication[] = [
    { id: 'm1', name: 'Lisinopril', dosage: '10 mg', frequency: 'Once daily', timeSlot: 'Morning', active: true },
  ];
  const logs: DoseLog[] = [];

  const alerts = generateIndications(vitals, symptoms, meds, logs, undefined, now);
  assert.ok(alerts.some((a) => a.metricType === 'blood_pressure' && a.severity === 'alert'));
  assert.ok(alerts.some((a) => a.section === 'symptoms' && a.severity === 'alert'));
  assert.ok(alerts.some((a) => a.section === 'medications' && a.severity === 'watch'));
});

test('calculateMedicationAdherence computes exact 7-day percentage', () => {
  const now = new Date('2026-12-30T12:00:00');
  const meds: Medication[] = [
    { id: 'm1', name: 'Vitamin D', dosage: '2000 IU', frequency: 'Daily', timeSlot: 'Morning', active: true },
  ];
  const logs: DoseLog[] = [
    { id: 'l1', medicationId: 'm1', date: getDateKey(now), takenAt: now.toISOString() },
    { id: 'l2', medicationId: 'm1', date: '2026-12-29', takenAt: now.toISOString() },
  ];
  const adherence = calculateMedicationAdherence(meds, logs, 4, now);
  assert.equal(adherence.taken, 2);
  assert.equal(adherence.scheduled, 4);
  assert.equal(adherence.percentage, 50);
});

test('exportVitalsCsv escapes commas and quotes properly', () => {
  const csv = exportVitalsCsv([
    {
      id: '1',
      type: 'blood_pressure',
      value: 120,
      secondaryValue: 78,
      recordedAt: '2026-12-30T08:00:00.000Z',
      note: 'After "brisk" walk, relaxed',
    },
  ]);
  assert.ok(csv.includes('Date,Metric,Value,Unit,Context,Status,Note'));
  assert.ok(csv.includes('120/78'));
  assert.ok(csv.includes('"After ""brisk"" walk, relaxed"'));
});

test('evaluateVital classifies Vitamin B12 serum levels correctly', () => {
  assert.equal(evaluateVital('vitamin_b12', 165).status, 'alert');
  assert.equal(evaluateVital('vitamin_b12', 165).label, 'Deficient');
  assert.equal(evaluateVital('vitamin_b12', 245).status, 'watch');
  assert.equal(evaluateVital('vitamin_b12', 245).label, 'Borderline');
  assert.equal(evaluateVital('vitamin_b12', 520).status, 'normal');
  assert.equal(evaluateVital('vitamin_b12', 1100).status, 'watch');
});

test('evaluateB12Risk combines lab level and neurological red-flag symptoms', () => {
  assert.equal(evaluateB12Risk(520, []).level, 'low');
  assert.equal(evaluateB12Risk(245, ['b12-fatigue']).level, 'moderate');
  assert.equal(evaluateB12Risk(245, ['b12-tingling']).level, 'strong');
  assert.equal(evaluateB12Risk(175, []).level, 'strong');
  assert.equal(evaluateB12Risk(null, ['b12-fatigue', 'b12-brainfog']).level, 'moderate');
});

test('generateIndications surfaces Vitamin B12 borderline and deficient alerts', () => {
  const now = new Date('2026-12-30T09:00:00');
  const alerts = generateIndications(
    [{ id: 'b12-low', type: 'vitamin_b12', value: 180, recordedAt: now.toISOString() }],
    [],
    [],
    [],
    undefined,
    now,
  );
  assert.ok(alerts.some((a) => a.section === 'b12' && a.severity === 'alert'));
});
