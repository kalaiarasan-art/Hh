import { useState } from 'react';
import { Check, Plus, Trash2 } from 'lucide-react';
import type { DoseLog, Medication, MedicationTimeSlot } from '../types/health';
import {
  calculateMedicationAdherence,
  getDateKey,
  getRecentDateKeys,
} from '../utils/healthEngine';

interface MedicationsViewProps {
  medications: Medication[];
  doseLogs: DoseLog[];
  onToggleDose: (medicationId: string, date: string) => void;
  onAddMedication: (med: Omit<Medication, 'id'>) => void;
  onDeleteMedication: (id: string) => void;
}

const TIME_SLOTS: MedicationTimeSlot[] = ['Morning', 'Afternoon', 'Evening', 'Bedtime'];

export function MedicationsView({
  medications,
  doseLogs,
  onToggleDose,
  onAddMedication,
  onDeleteMedication,
}: MedicationsViewProps) {
  const [showForm, setShowForm] = useState(false);
  const [name, setName] = useState('');
  const [dosage, setDosage] = useState('');
  const [frequency, setFrequency] = useState('Once daily');
  const [timeSlot, setTimeSlot] = useState<MedicationTimeSlot>('Morning');
  const [notes, setNotes] = useState('');
  const [formError, setFormError] = useState('');

  const recentDates = getRecentDateKeys(7);
  const todayKey = getDateKey();
  const adherence = calculateMedicationAdherence(medications, doseLogs, 7);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!name.trim() || !dosage.trim()) {
      setFormError('Enter both medication name and dosage.');
      return;
    }
    onAddMedication({
      name: name.trim(),
      dosage: dosage.trim(),
      frequency: frequency.trim() || 'Once daily',
      timeSlot,
      notes: notes.trim() || undefined,
      active: true,
    });
    setName('');
    setDosage('');
    setFrequency('Once daily');
    setNotes('');
    setFormError('');
    setShowForm(false);
  };

  return (
    <div className="space-y-5">
      {/* Header Summary Strip */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        <div className="rounded-xl border border-slate-200 bg-white p-4">
          <p className="text-xs text-slate-500">7-Day Adherence</p>
          <p className="mt-1 font-mono text-2xl font-semibold text-teal-800 tabular-nums">
            {adherence.percentage}%
          </p>
          <p className="mt-0.5 text-xs text-slate-500 font-mono tabular-nums">
            {adherence.taken} of {adherence.scheduled} doses logged
          </p>
        </div>

        <div className="rounded-xl border border-slate-200 bg-white p-4">
          <p className="text-xs text-slate-500">Active Medications</p>
          <p className="mt-1 font-mono text-2xl font-semibold text-slate-900 tabular-nums">
            {medications.filter((m) => m.active).length}
          </p>
          <p className="mt-0.5 text-xs text-slate-500">Daily schedule tracked locally</p>
        </div>

        <div className="rounded-xl border border-slate-200 bg-white p-4 flex flex-col justify-between">
          <div>
            <p className="text-xs text-slate-500">Schedule Management</p>
            <p className="mt-1 text-sm text-slate-700">Add prescriptions or supplements</p>
          </div>
          <button
            type="button"
            onClick={() => setShowForm((prev) => !prev)}
            className="mt-3 inline-flex w-fit items-center gap-1.5 rounded-lg bg-teal-700 px-3.5 py-2 text-xs font-medium text-white hover:bg-teal-800 transition-colors"
          >
            <Plus className="h-3.5 w-3.5" aria-hidden="true" />
            <span>{showForm ? 'Close Form' : 'Add Medication'}</span>
          </button>
        </div>
      </div>

      {/* Add Medication Inline Form */}
      {showForm && (
        <form
          onSubmit={handleSubmit}
          className="rounded-xl border border-slate-200 bg-white p-5 space-y-4"
          noValidate
        >
          <h2 className="font-display text-sm font-semibold text-slate-900">New Medication</h2>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
            <div>
              <label htmlFor="med-name" className="block text-xs font-medium text-slate-700 mb-1">
                Name
              </label>
              <input
                id="med-name"
                type="text"
                placeholder="e.g., Metformin"
                value={name}
                onChange={(e) => {
                  setName(e.target.value);
                  setFormError('');
                }}
                className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm focus:border-teal-600 focus:outline-none focus:ring-2 focus:ring-teal-600/20"
              />
            </div>

            <div>
              <label htmlFor="med-dosage" className="block text-xs font-medium text-slate-700 mb-1">
                Dosage
              </label>
              <input
                id="med-dosage"
                type="text"
                placeholder="e.g., 500 mg"
                value={dosage}
                onChange={(e) => {
                  setDosage(e.target.value);
                  setFormError('');
                }}
                className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm focus:border-teal-600 focus:outline-none focus:ring-2 focus:ring-teal-600/20"
              />
            </div>

            <div>
              <label htmlFor="med-frequency" className="block text-xs font-medium text-slate-700 mb-1">
                Frequency
              </label>
              <input
                id="med-frequency"
                type="text"
                value={frequency}
                onChange={(e) => setFrequency(e.target.value)}
                className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm focus:border-teal-600 focus:outline-none focus:ring-2 focus:ring-teal-600/20"
              />
            </div>

            <div>
              <label htmlFor="med-slot" className="block text-xs font-medium text-slate-700 mb-1">
                Time Slot
              </label>
              <select
                id="med-slot"
                value={timeSlot}
                onChange={(e) => setTimeSlot(e.target.value as MedicationTimeSlot)}
                className="w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm focus:border-teal-600 focus:outline-none focus:ring-2 focus:ring-teal-600/20"
              >
                {TIME_SLOTS.map((slot) => (
                  <option key={slot} value={slot}>
                    {slot}
                  </option>
                ))}
              </select>
            </div>
          </div>

          <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-3">
            <div className="flex-1 max-w-md">
              <label htmlFor="med-notes" className="block text-xs font-medium text-slate-700 mb-1">
                Instructions (optional)
              </label>
              <input
                id="med-notes"
                type="text"
                placeholder="e.g., Take with food"
                value={notes}
                onChange={(e) => setNotes(e.target.value)}
                className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm focus:border-teal-600 focus:outline-none focus:ring-2 focus:ring-teal-600/20"
              />
            </div>

            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={() => {
                  setShowForm(false);
                  setFormError('');
                }}
                className="rounded-lg border border-slate-200 px-4 py-2 text-xs font-medium text-slate-700 hover:bg-slate-50"
              >
                Cancel
              </button>
              <button
                type="submit"
                className="rounded-lg bg-teal-700 px-4 py-2 text-xs font-medium text-white hover:bg-teal-800"
              >
                Save Medication
              </button>
            </div>
          </div>

          {formError && (
            <p className="text-xs text-rose-700" role="alert">
              {formError}
            </p>
          )}
        </form>
      )}

      {/* 7-Day Adherence Matrix */}
      <div className="rounded-xl border border-slate-200 bg-white overflow-hidden">
        <div className="px-5 py-4 border-b border-slate-100">
          <h2 className="font-display text-sm font-semibold text-slate-900">
            7-Day Dose Check-in Grid
          </h2>
          <p className="mt-0.5 text-xs text-slate-500">
            Click any day cell to log or undo a completed dose.
          </p>
        </div>

        {medications.length === 0 ? (
          <div className="px-6 py-14 text-center">
            <p className="text-sm font-medium text-slate-800">No medications configured</p>
            <p className="mt-1 text-xs text-slate-500">
              Add daily prescriptions or supplements to track adherence alongside your vitals.
            </p>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="border-b border-slate-200 bg-slate-50/75 text-xs font-medium text-slate-500">
                  <th className="px-5 py-3">Medication</th>
                  {recentDates.map((dateStr) => {
                    const d = new Date(`${dateStr}T12:00:00`);
                    const isToday = dateStr === todayKey;
                    return (
                      <th
                        key={dateStr}
                        className={`px-2 py-3 text-center font-mono text-[11px] whitespace-nowrap ${
                          isToday ? 'text-teal-800 font-semibold' : 'text-slate-500'
                        }`}
                      >
                        <div>{d.toLocaleDateString(undefined, { weekday: 'short' })}</div>
                        <div className="tabular-nums">{d.getDate()}</div>
                      </th>
                    );
                  })}
                  <th className="px-5 py-3 text-right">Remove</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 text-sm">
                {medications.map((med) => (
                  <tr key={med.id} className="hover:bg-slate-50/60 transition-colors">
                    <td className="px-5 py-3.5">
                      <p className="font-medium text-slate-900">{med.name}</p>
                      <p className="text-xs text-slate-500">
                        {med.dosage} · {med.timeSlot}
                        {med.notes ? ` · ${med.notes}` : ''}
                      </p>
                    </td>
                    {recentDates.map((dateStr) => {
                      const taken = doseLogs.some(
                        (d) => d.medicationId === med.id && d.date === dateStr,
                      );
                      return (
                        <td key={dateStr} className="px-2 py-3 text-center">
                          <button
                            type="button"
                            onClick={() => onToggleDose(med.id, dateStr)}
                            aria-label={`${taken ? 'Undo' : 'Mark'} ${med.name} on ${dateStr}`}
                            aria-pressed={taken}
                            className={`mx-auto flex h-8 w-8 items-center justify-center rounded-lg border transition-colors ${
                              taken
                                ? 'border-emerald-600 bg-emerald-600 text-white hover:bg-emerald-700'
                                : 'border-slate-200 bg-white text-transparent hover:border-teal-500 hover:bg-teal-50'
                            }`}
                          >
                            <Check className="h-4 w-4" aria-hidden="true" />
                          </button>
                        </td>
                      );
                    })}
                    <td className="px-5 py-3 text-right">
                      <button
                        type="button"
                        onClick={() => onDeleteMedication(med.id)}
                        aria-label={`Delete medication ${med.name}`}
                        className="inline-flex h-8 w-8 items-center justify-center rounded-md text-slate-400 hover:bg-rose-50 hover:text-rose-700 transition-colors"
                      >
                        <Trash2 className="h-4 w-4" aria-hidden="true" />
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
}
