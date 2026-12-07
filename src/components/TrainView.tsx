import React, { useEffect, useMemo, useState } from 'react';
import { Award, Calendar, ChevronDown, Minus, Plus, Search, Trash2 } from 'lucide-react';
import { Exercise, MuscleGroup, SetEntry, TrophyAchievement, WeightUnit } from '../types/gym';
import {
  buildExerciseSessions,
  formatShortDate,
  formatWeight,
  formatWeightValue,
  fromDisplayWeight,
  getExerciseRecords,
  getTodayIso,
  toDisplayWeight,
} from '../utils/overload';
import { OverloadChart } from './OverloadChart';

interface TrainViewProps {
  exercises: Exercise[];
  selectedExerciseId: string;
  onSelectExercise: (id: string) => void;
  sets: SetEntry[];
  trophies: TrophyAchievement[];
  unit: WeightUnit;
  onLogSet: (exerciseId: string, weightKg: number, reps: number, date: string) => void;
  onDeleteSet: (setId: string) => void;
}

const MUSCLE_FILTERS: Array<'All' | MuscleGroup> = [
  'All',
  'Back',
  'Chest',
  'Shoulders',
  'Arms',
  'Legs',
  'Core',
];

export const TrainView: React.FC<TrainViewProps> = ({
  exercises,
  selectedExerciseId,
  onSelectExercise,
  sets,
  trophies,
  unit,
  onLogSet,
  onDeleteSet,
}) => {
  const [pickerOpen, setPickerOpen] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');
  const [muscleFilter, setMuscleFilter] = useState<'All' | MuscleGroup>('All');
  const [logDate, setLogDate] = useState<string>(getTodayIso());

  const selectedExercise = useMemo(
    () => exercises.find((e) => e.id === selectedExerciseId) ?? exercises[0],
    [exercises, selectedExerciseId]
  );

  const records = useMemo(
    () => getExerciseRecords(selectedExercise.id, sets),
    [selectedExercise.id, sets]
  );

  const sessions = useMemo(
    () => buildExerciseSessions(selectedExercise.id, sets, trophies),
    [selectedExercise.id, sets, trophies]
  );

  const [weightInput, setWeightInput] = useState<string>('20');
  const [repsInput, setRepsInput] = useState<string>('10');

  // Pre-fill weight and reps from last logged set whenever selected exercise or unit changes
  useEffect(() => {
    if (records.lastSet) {
      setWeightInput(formatWeightValue(records.lastSet.weightKg, unit));
      setRepsInput(String(records.lastSet.reps));
    } else {
      setWeightInput(unit === 'kg' ? '20' : '45');
      setRepsInput('10');
    }
  }, [selectedExercise.id, unit, records.lastSet?.id]);

  const filteredExercises = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return exercises.filter((ex) => {
      if (muscleFilter !== 'All' && ex.muscleGroup !== muscleFilter) return false;
      if (!q) return true;
      return (
        ex.name.toLowerCase().includes(q) ||
        ex.muscleGroup.toLowerCase().includes(q) ||
        ex.equipment.toLowerCase().includes(q) ||
        (ex.aliases ?? []).some((a) => a.toLowerCase().includes(q))
      );
    });
  }, [exercises, searchQuery, muscleFilter]);

  const setsOnSelectedDate = useMemo(() => {
    return sets
      .filter((s) => s.exerciseId === selectedExercise.id && s.date === logDate)
      .sort((a, b) => a.createdAt - b.createdAt);
  }, [sets, selectedExercise.id, logDate]);

  const trophySetIds = useMemo(() => new Set(trophies.map((t) => t.setId)), [trophies]);

  const weightStep = unit === 'kg' ? 2.5 : 5;

  const adjustWeight = (delta: number) => {
    const cur = parseFloat(weightInput) || 0;
    const next = Math.max(0, Math.round((cur + delta) * 10) / 10);
    setWeightInput(String(next));
  };

  const adjustReps = (delta: number) => {
    const cur = parseInt(repsInput, 10) || 0;
    const next = Math.max(1, cur + delta);
    setRepsInput(String(next));
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const numericWeight = parseFloat(weightInput);
    const numericReps = parseInt(repsInput, 10);
    if (isNaN(numericWeight) || numericWeight < 0 || isNaN(numericReps) || numericReps <= 0) {
      return;
    }
    const weightKg = fromDisplayWeight(numericWeight, unit);
    onLogSet(selectedExercise.id, weightKg, numericReps, logDate || getTodayIso());
  };

  const recentSessions = useMemo(() => {
    return [...sessions].reverse().slice(0, 5);
  }, [sessions]);

  return (
    <div className="space-y-6">
      {/* Exercise Selector Header */}
      <div className="relative">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div className="min-w-0">
            <div className="flex items-center gap-2 text-xs text-zinc-400">
              <span>{selectedExercise.muscleGroup}</span>
              <span aria-hidden="true">·</span>
              <span>{selectedExercise.equipment}</span>
              {selectedExercise.isUnilateral && (
                <>
                  <span aria-hidden="true">·</span>
                  <span>Unilateral</span>
                </>
              )}
            </div>
            <button
              type="button"
              onClick={() => setPickerOpen((o) => !o)}
              className="mt-1 group inline-flex items-center gap-2.5 text-left cursor-pointer"
            >
              <h1 className="text-2xl sm:text-3xl font-semibold text-zinc-100 tracking-tight truncate">
                {selectedExercise.name}
              </h1>
              <span className="w-8 h-8 rounded-lg bg-[#161922] border border-[#252A36] flex items-center justify-center text-zinc-400 group-hover:text-zinc-100 group-hover:border-[#343B4C] transition-colors shrink-0">
                <ChevronDown
                  className={`w-4 h-4 transition-transform duration-150 ${
                    pickerOpen ? 'rotate-180' : ''
                  }`}
                />
              </span>
            </button>
          </div>

          <div className="flex items-center gap-2 self-start sm:self-auto">
            <label className="relative flex items-center gap-2 px-3 py-2 rounded-lg bg-[#111318] border border-[#222630] text-xs text-zinc-300">
              <Calendar className="w-3.5 h-3.5 text-zinc-400 shrink-0" />
              <input
                type="date"
                value={logDate}
                max={getTodayIso()}
                onChange={(e) => setLogDate(e.target.value || getTodayIso())}
                className="bg-transparent text-zinc-200 font-mono text-xs focus:outline-none cursor-pointer"
                aria-label="Session date"
              />
            </label>
          </div>
        </div>

        {/* Inline Dropdown Picker */}
        {pickerOpen && (
          <div className="mt-3 p-4 rounded-xl bg-[#111318] border border-[#252935] shadow-xl">
            <div className="flex flex-col sm:flex-row gap-3 mb-3">
              <div className="relative flex-1">
                <Search className="w-4 h-4 text-zinc-500 absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
                <input
                  type="text"
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  placeholder="Search exercise (e.g. Lat pulldown, Leg press, Recline curl...)"
                  className="w-full pl-9 pr-3 py-2 text-sm bg-[#090A0D] border border-[#222630] rounded-lg text-zinc-100 placeholder:text-zinc-500 focus:outline-none focus:border-zinc-500"
                  autoFocus
                />
              </div>

              <div className="flex items-center gap-1 overflow-x-auto pb-1 sm:pb-0">
                {MUSCLE_FILTERS.map((group) => (
                  <button
                    key={group}
                    type="button"
                    onClick={() => setMuscleFilter(group)}
                    className={`px-2.5 py-1.5 text-xs font-medium rounded-md transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                      muscleFilter === group
                        ? 'bg-zinc-100 text-zinc-950'
                        : 'bg-[#171A21] text-zinc-400 hover:text-zinc-200'
                    }`}
                  >
                    {group}
                  </button>
                ))}
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-1.5 max-h-64 overflow-y-auto pr-1">
              {filteredExercises.map((ex) => {
                const active = ex.id === selectedExercise.id;
                const exSetsCount = sets.filter((s) => s.exerciseId === ex.id).length;
                return (
                  <button
                    key={ex.id}
                    type="button"
                    onClick={() => {
                      onSelectExercise(ex.id);
                      setPickerOpen(false);
                    }}
                    className={`flex items-center justify-between gap-2 px-3 py-2.5 rounded-lg text-left transition-colors cursor-pointer ${
                      active
                        ? 'bg-[#1F2430] text-zinc-100 border border-[#343B4D]'
                        : 'bg-[#0C0E12] text-zinc-300 border border-transparent hover:bg-[#171A22]'
                    }`}
                  >
                    <div className="min-w-0">
                      <div className="text-sm font-medium truncate">{ex.name}</div>
                      <div className="text-[11px] text-zinc-500 truncate">
                        {ex.muscleGroup} · {ex.equipment}
                      </div>
                    </div>
                    {exSetsCount > 0 && (
                      <span className="text-[11px] font-mono text-zinc-400 shrink-0">
                        {exSetsCount} sets
                      </span>
                    )}
                  </button>
                );
              })}
              {filteredExercises.length === 0 && (
                <div className="col-span-full py-6 text-center text-sm text-zinc-500">
                  No exercises match &ldquo;{searchQuery}&rdquo;.
                </div>
              )}
            </div>
          </div>
        )}
      </div>

      {/* Main 2-Column Workspace */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        {/* Left Column: Weight & Reps Set Logger */}
        <div className="lg:col-span-5 space-y-5">
          <form
            onSubmit={handleSubmit}
            className="bg-[#111318] border border-[#222630] rounded-xl p-5 space-y-5"
          >
            {/* Reference Baseline */}
            <div className="flex items-center justify-between text-xs pb-4 border-b border-[#1D2028]">
              <div>
                <span className="text-zinc-500 block">Current Weight PR</span>
                <span className="font-mono text-sm font-semibold text-zinc-100 mt-0.5 block">
                  {records.totalSets > 0 ? formatWeight(records.maxWeightKg, unit) : '—'}
                </span>
              </div>
              <div className="text-center">
                <span className="text-zinc-500 block">Max Reps PR</span>
                <span className="font-mono text-sm font-semibold text-zinc-100 mt-0.5 block">
                  {records.totalSets > 0 ? `${records.maxReps} reps` : '—'}
                </span>
              </div>
              <div className="text-right">
                <span className="text-zinc-500 block">Last Set</span>
                <span className="font-mono text-sm font-medium text-zinc-300 mt-0.5 block">
                  {records.lastSet
                    ? `${formatWeightValue(records.lastSet.weightKg, unit)} × ${
                        records.lastSet.reps
                      }`
                    : '—'}
                </span>
              </div>
            </div>

            {/* Weight Input with Steppers */}
            <div>
              <div className="flex items-center justify-between mb-2">
                <label htmlFor="weight-input" className="text-xs font-medium text-zinc-300">
                  Weight ({unit})
                </label>
                <span className="text-[11px] font-mono text-zinc-500">
                  Step ±{weightStep} {unit}
                </span>
              </div>
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={() => adjustWeight(-weightStep)}
                  aria-label={`Decrease weight by ${weightStep} ${unit}`}
                  className="w-11 h-11 rounded-lg bg-[#171A22] border border-[#252935] text-zinc-200 hover:bg-[#1E222D] flex items-center justify-center transition-colors shrink-0 cursor-pointer"
                >
                  <Minus className="w-4 h-4" />
                </button>
                <input
                  id="weight-input"
                  type="number"
                  step="0.1"
                  min="0"
                  value={weightInput}
                  onChange={(e) => setWeightInput(e.target.value)}
                  className="w-full h-11 px-3 text-center text-lg font-mono font-semibold bg-[#090A0D] border border-[#252935] rounded-lg text-zinc-100 focus:outline-none focus:border-zinc-400"
                />
                <button
                  type="button"
                  onClick={() => adjustWeight(weightStep)}
                  aria-label={`Increase weight by ${weightStep} ${unit}`}
                  className="w-11 h-11 rounded-lg bg-[#171A22] border border-[#252935] text-zinc-200 hover:bg-[#1E222D] flex items-center justify-center transition-colors shrink-0 cursor-pointer"
                >
                  <Plus className="w-4 h-4" />
                </button>
              </div>
            </div>

            {/* Reps Input with Steppers */}
            <div>
              <div className="flex items-center justify-between mb-2">
                <label htmlFor="reps-input" className="text-xs font-medium text-zinc-300">
                  Reps
                </label>
                <span className="text-[11px] font-mono text-zinc-500">Step ±1 rep</span>
              </div>
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={() => adjustReps(-1)}
                  aria-label="Decrease reps by 1"
                  className="w-11 h-11 rounded-lg bg-[#171A22] border border-[#252935] text-zinc-200 hover:bg-[#1E222D] flex items-center justify-center transition-colors shrink-0 cursor-pointer"
                >
                  <Minus className="w-4 h-4" />
                </button>
                <input
                  id="reps-input"
                  type="number"
                  step="1"
                  min="1"
                  value={repsInput}
                  onChange={(e) => setRepsInput(e.target.value)}
                  className="w-full h-11 px-3 text-center text-lg font-mono font-semibold bg-[#090A0D] border border-[#252935] rounded-lg text-zinc-100 focus:outline-none focus:border-zinc-400"
                />
                <button
                  type="button"
                  onClick={() => adjustReps(1)}
                  aria-label="Increase reps by 1"
                  className="w-11 h-11 rounded-lg bg-[#171A22] border border-[#252935] text-zinc-200 hover:bg-[#1E222D] flex items-center justify-center transition-colors shrink-0 cursor-pointer"
                >
                  <Plus className="w-4 h-4" />
                </button>
              </div>
            </div>

            {/* Primary Submit */}
            <button
              type="submit"
              className="w-full py-3 px-4 rounded-lg bg-zinc-100 hover:bg-white active:scale-[0.99] text-zinc-950 font-semibold text-sm transition-all whitespace-nowrap cursor-pointer"
            >
              Log Set
            </button>
          </form>

          {/* Sets Logged for Selected Date */}
          <div className="bg-[#111318] border border-[#222630] rounded-xl p-5">
            <div className="flex items-center justify-between mb-3">
              <h2 className="text-sm font-semibold text-zinc-100">
                Sets on {logDate === getTodayIso() ? 'Today' : formatShortDate(logDate)}
              </h2>
              <span className="text-xs font-mono text-zinc-500">
                {setsOnSelectedDate.length}{' '}
                {setsOnSelectedDate.length === 1 ? 'set' : 'sets'}
              </span>
            </div>

            {setsOnSelectedDate.length === 0 ? (
              <p className="text-xs text-zinc-500 py-4 text-center border border-dashed border-[#1E222B] rounded-lg">
                No sets logged for this date yet.
              </p>
            ) : (
              <div className="divide-y divide-[#1B1E26]">
                {setsOnSelectedDate.map((s, idx) => {
                  const isPr = trophySetIds.has(s.id);
                  const vol = Math.round(toDisplayWeight(s.weightKg * s.reps, unit));
                  return (
                    <div
                      key={s.id}
                      className="flex items-center justify-between py-2.5 text-sm gap-3"
                    >
                      <div className="flex items-center gap-3 min-w-0">
                        <span className="text-xs font-mono text-zinc-500 w-5">
                          #{idx + 1}
                        </span>
                        <span className="font-mono font-semibold text-zinc-100">
                          {formatWeightValue(s.weightKg, unit)} {unit} × {s.reps}
                        </span>
                        {isPr && (
                          <span className="inline-flex items-center gap-1 text-xs text-amber-400 font-medium">
                            <Award className="w-3.5 h-3.5" />
                            PR
                          </span>
                        )}
                      </div>

                      <div className="flex items-center gap-3 shrink-0">
                        <span className="text-xs font-mono text-zinc-500">
                          {vol} {unit} vol
                        </span>
                        <button
                          type="button"
                          onClick={() => onDeleteSet(s.id)}
                          aria-label={`Delete set ${idx + 1}`}
                          className="w-8 h-8 rounded-md flex items-center justify-center text-zinc-500 hover:text-red-400 hover:bg-[#191C24] transition-colors cursor-pointer"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                        </button>
                      </div>
                    </div>
                  );
                })}
              </div>
            )}
          </div>
        </div>

        {/* Right Column: Live Overload Graph + Recent Sessions */}
        <div className="lg:col-span-7 space-y-5">
          <OverloadChart
            sessions={sessions}
            unit={unit}
            exerciseName={selectedExercise.name}
          />

          {/* Summary KPI Row */}
          <div className="grid grid-cols-3 gap-3">
            <div className="bg-[#111318] border border-[#222630] rounded-xl p-4">
              <div className="text-xs text-zinc-400">Peak Load</div>
              <div className="text-lg sm:text-xl font-semibold font-mono text-zinc-100 mt-1">
                {records.totalSets > 0 ? formatWeight(records.maxWeightKg, unit) : '—'}
              </div>
            </div>
            <div className="bg-[#111318] border border-[#222630] rounded-xl p-4">
              <div className="text-xs text-zinc-400">Estimated 1RM</div>
              <div className="text-lg sm:text-xl font-semibold font-mono text-zinc-100 mt-1">
                {records.totalSets > 0 ? formatWeight(records.bestEst1RmKg, unit) : '—'}
              </div>
            </div>
            <div className="bg-[#111318] border border-[#222630] rounded-xl p-4">
              <div className="text-xs text-zinc-400">Logged Sets</div>
              <div className="text-lg sm:text-xl font-semibold font-mono text-zinc-100 mt-1">
                {records.totalSets}
              </div>
            </div>
          </div>

          {/* Recent Sessions History Table */}
          <div className="bg-[#111318] border border-[#222630] rounded-xl p-5">
            <h3 className="text-sm font-semibold text-zinc-100 mb-3">Recent Sessions</h3>
            {recentSessions.length === 0 ? (
              <p className="text-xs text-zinc-500 py-3">
                No previous sessions recorded for {selectedExercise.name}.
              </p>
            ) : (
              <div className="overflow-x-auto">
                <table className="w-full text-left border-collapse">
                  <thead>
                    <tr className="border-b border-[#1E222B] text-[11px] text-zinc-500 font-medium">
                      <th className="py-2 pr-3">Date</th>
                      <th className="py-2 px-3">Sets</th>
                      <th className="py-2 px-3 text-right">Top Weight</th>
                      <th className="py-2 pl-3 text-right">Max Reps</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-[#191C24] text-xs">
                    {recentSessions.map((sess) => (
                      <tr key={sess.date} className="hover:bg-[#151820] transition-colors">
                        <td className="py-2.5 pr-3 text-zinc-200 font-medium whitespace-nowrap">
                          <span className="inline-flex items-center gap-1.5">
                            {sess.label}
                            {sess.hasPr && <Award className="w-3.5 h-3.5 text-amber-400" />}
                          </span>
                        </td>
                        <td className="py-2.5 px-3 text-zinc-400 font-mono">
                          {sess.sets
                            .map((s) => `${formatWeightValue(s.weightKg, unit)}×${s.reps}`)
                            .join(', ')}
                        </td>
                        <td className="py-2.5 px-3 text-right font-mono text-zinc-100 whitespace-nowrap">
                          {formatWeight(sess.topWeightKg, unit)}
                        </td>
                        <td className="py-2.5 pl-3 text-right font-mono text-emerald-400 whitespace-nowrap">
                          {sess.maxReps}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};
