export type VitalType =
  | 'blood_pressure'
  | 'heart_rate'
  | 'spo2'
  | 'temperature'
  | 'blood_glucose'
  | 'sleep'
  | 'vitamin_b12';

export type HealthStatus = 'normal' | 'watch' | 'alert';

export type TimeRange = '7d' | '14d' | '30d' | 'all';

export type ActiveView =
  | 'overview'
  | 'vitals'
  | 'symptoms'
  | 'b12'
  | 'medications'
  | 'profile';

export type GlucoseContext = 'fasting' | 'post_meal';

export interface VitalMeta {
  type: VitalType;
  label: string;
  shortLabel: string;
  unit: string;
  secondaryLabel?: string;
  placeholder: string;
  secondaryPlaceholder?: string;
  minInput: number;
  maxInput: number;
  secondaryMinInput?: number;
  secondaryMaxInput?: number;
  step: string;
  normalMin: number;
  normalMax: number;
  referenceText: string;
  decimals: number;
}

export interface VitalReading {
  id: string;
  type: VitalType;
  value: number;
  secondaryValue?: number;
  context?: GlucoseContext;
  recordedAt: string;
  note?: string;
}

export interface VitalEvaluation {
  status: HealthStatus;
  label: string;
  guidance: string;
}

export interface TrendSummary {
  direction: 'rising' | 'falling' | 'stable';
  delta: number;
  percentChange: number;
  previousValue: number | null;
}

export interface VitalStats {
  count: number;
  latest: number | null;
  latestSecondary: number | null;
  min: number | null;
  max: number | null;
  avg: number | null;
  avgSecondary: number | null;
}

export type BodyArea =
  | 'Head / Neurological'
  | 'Chest / Respiratory'
  | 'Digestive'
  | 'Musculoskeletal'
  | 'Energy / Fatigue'
  | 'Skin / Other';

export interface SymptomEntry {
  id: string;
  name: string;
  bodyArea: BodyArea;
  severity: 1 | 2 | 3 | 4 | 5;
  status: 'active' | 'resolved';
  recordedAt: string;
  resolvedAt?: string;
  durationMinutes?: number;
  note?: string;
}

export type MedicationTimeSlot = 'Morning' | 'Afternoon' | 'Evening' | 'Bedtime';

export interface Medication {
  id: string;
  name: string;
  dosage: string;
  frequency: string;
  timeSlot: MedicationTimeSlot;
  notes?: string;
  active: boolean;
}

export interface DoseLog {
  id: string;
  medicationId: string;
  date: string; // YYYY-MM-DD
  takenAt: string;
}

export interface HealthIndication {
  id: string;
  severity: 'watch' | 'alert';
  title: string;
  summary: string;
  sourceLabel: string;
  metricType?: VitalType;
  section: ActiveView;
  actionLabel: string;
}

export interface CustomTargets {
  systolicMax: number;
  diastolicMax: number;
  restingHrMax: number;
  fastingGlucoseMax: number;
  sleepMinHours: number;
}

export interface HealthProfile {
  name: string;
  age: number;
  bloodType: string;
  heightCm: number;
  weightKg: number;
  emergencyContact: string;
  conditions: string;
  targets: CustomTargets;
}

export interface B12SymptomItem {
  id: string;
  label: string;
  category: 'Neurological' | 'Energy & Blood' | 'Oral & Mood';
  redFlag?: boolean;
  bodyArea: BodyArea;
}

export interface B12RiskAssessment {
  level: 'low' | 'moderate' | 'strong';
  status: HealthStatus;
  label: string;
  summary: string;
  nextStep: string;
  checkedCount: number;
  redFlagCount: number;
}

export interface HealthStoreState {
  vitals: VitalReading[];
  symptoms: SymptomEntry[];
  medications: Medication[];
  doseLogs: DoseLog[];
  dismissedIndicationIds: string[];
  b12CheckedSymptomIds: string[];
  profile: HealthProfile;
}
