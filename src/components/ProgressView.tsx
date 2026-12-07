import React, { useMemo, useState } from 'react';
import { ArrowUpRight, TrendingUp } from 'lucide-react';
import { Exercise, MuscleGroup, SetEntry, TrophyAchievement, WeightUnit } from '../types/gym';
import {
  buildExerciseSessions,
  formatShortDate,
  formatWeight,
  formatWeightValue,
  toDisplayWeight,
} from '../utils/overload';
import { OverloadChart } from './OverloadChart';

interface ProgressViewProps {
  exercises: Exercise[];
  sets: SetEntry[];
  trophies: TrophyAchievement[];
  unit: WeightUnit;
  onTrainExercise: (exerciseId: string) => void;
}

const GROUPS: Array<'All' | MuscleGroup> = [
  'All',
  'Back',
  'Chest',
  'Shoulders',
  'Arms',
  'Legs',
  'Core',
];

export const ProgressView: React.FC<ProgressViewProps> = ({
  exercises,
  sets,
  trophies,
  unit,
  onTrainExercise,
}) => {
  const [groupFilter, setGroupFilter] = useState<'All' | MuscleGroup>('All');

  const trackedExercises = useMemo(() => {
    return exercises.filter((ex) => sets.some((s) => s.exerciseId === ex.id));
  }, [exercises, sets]);

  const [inspectedId, setInspectedId] = useState<string>(
    trackedExercises[0]?.id ?? exercises[0]?.id ?? ''
  );

  const activeExercise = useMemo(
    () =>
      exercises.find((e) => e.id === inspectedId) ??
      trackedExercises[0] ??
      exercises[0],
    [exercises, inspectedId, trackedExercises]
  );

  const activeSessions = useMemo(
    () => (activeExercise ? buildExerciseSessions(activeExercise.id, sets, trophies) : []),
    [activeExercise, sets, trophies]
  );

  const overviewStats = useMemo(() => {
    let totalTonnageKg = 0;
    const uniqueDates = new Set<string>();
    for (const s of sets) {
      totalTonnageKg += s.weightKg * s.reps;
      uniqueDates.add(s.date);
    }
    return {
      totalSets: sets.length,
      totalSessions: uniqueDates.size,
      totalTonnage: Math.round(toDisplayWeight(totalTonnageKg, unit)),
      trophiesCount: trophies.length,
    };
  }, [sets, trophies.length, unit]);

  // Progressive Overload Scorecard across tracked exercises
  const overloadRows = useMemo(() => {
    return trackedExercises
      .filter((ex) => groupFilter === 'All' || ex.muscleGroup === groupFilter)
      .map((ex) => {
        const sessions = buildExerciseSessions(ex.id, sets, trophies);
        const first = sessions[0];
        const latest = sessions[sessions.length - 1];
        const weightGain =
          first && latest
            ? Math.round(
                (toDisplayWeight(latest.topWeightKg, unit) -
                  toDisplayWeight(first.topWeightKg, unit)) *
                  10
              ) / 10
            : 0;
        const repGain = first && latest ? latest.maxReps - first.maxReps : 0;
        return {
          exercise: ex,
          sessionsCount: sessions.length,
          first,
          latest,
          weightGain,
          repGain,
        };
      })
      .sort((a, b) => (b.latest?.date ?? '').localeCompare(a.latest?.date ?? ''));
  }, [trackedExercises, groupFilter, sets, trophies, unit]);

  // Volume by Muscle Group
  const muscleBreakdown = useMemo(() => {
    const counts = new Map<MuscleGroup, number>();
    for (const s of sets) {
      const ex = exercises.find((e) => e.id === s.exerciseId);
      if (!ex) continue;
      counts.set(ex.muscleGroup, (counts.get(ex.muscleGroup) ?? 0) + 1);
    }
    const maxSets = Math.max(1, ...Array.from(counts.values()));
    return (['Back', 'Chest', 'Legs', 'Arms', 'Shoulders', 'Core'] as MuscleGroup[]).map(
      (group) => ({
        group,
        sets: counts.get(group) ?? 0,
        pct: Math.round(((counts.get(group) ?? 0) / maxSets) * 100),
      })
    );
  }, [sets, exercises]);

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-2">
        <div>
          <h1 className="text-2xl font-semibold text-zinc-100 tracking-tight">
            Progressive Overload Analytics
          </h1>
          <p className="text-sm text-zinc-400 mt-0.5">
            Track weight and repetition progression across every exercise.
          </p>
        </div>
      </div>

      {/* 4-Column KPI Row */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-3">
        <div className="bg-[#111318] border border-[#222630] rounded-xl p-4">
          <div className="text-xs text-zinc-400">Total Sets Logged</div>
          <div className="text-2xl font-semibold font-mono text-zinc-100 mt-1">
            {overviewStats.totalSets}
          </div>
        </div>
        <div className="bg-[#111318] border border-[#222630] rounded-xl p-4">
          <div className="text-xs text-zinc-400">Training Days</div>
          <div className="text-2xl font-semibold font-mono text-zinc-100 mt-1">
            {overviewStats.totalSessions}
          </div>
        </div>
        <div className="bg-[#111318] border border-[#222630] rounded-xl p-4">
          <div className="text-xs text-zinc-400">Total Volume Moved</div>
          <div className="text-2xl font-semibold font-mono text-zinc-100 mt-1">
            {overviewStats.totalTonnage.toLocaleString()} {unit}
          </div>
        </div>
        <div className="bg-[#111318] border border-[#222630] rounded-xl p-4">
          <div className="text-xs text-zinc-400">PR Trophies</div>
          <div className="text-2xl font-semibold font-mono text-amber-400 mt-1">
            {overviewStats.trophiesCount}
          </div>
        </div>
      </div>

      {/* Main Chart + Muscle Distribution */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        <div className="lg:col-span-8 space-y-3">
          {trackedExercises.length > 0 && (
            <div className="flex items-center justify-between gap-3">
              <label htmlFor="inspect-exercise" className="text-xs text-zinc-400 shrink-0">
                Inspect Exercise
              </label>
              <select
                id="inspect-exercise"
                value={activeExercise?.id ?? ''}
                onChange={(e) => setInspectedId(e.target.value)}
                className="flex-1 max-w-xs px-3 py-2 text-sm bg-[#111318] border border-[#222630] rounded-lg text-zinc-100 focus:outline-none focus:border-zinc-500 cursor-pointer"
              >
                {trackedExercises.map((ex) => (
                  <option key={ex.id} value={ex.id}>
                    {ex.name} ({ex.muscleGroup})
                  </option>
                ))}
              </select>
            </div>
          )}

          {activeExercise && (
            <OverloadChart
              sessions={activeSessions}
              unit={unit}
              exerciseName={activeExercise.name}
            />
          )}
        </div>

        {/* Muscle Set Balance */}
        <div className="lg:col-span-4 bg-[#111318] border border-[#222630] rounded-xl p-5">
          <h2 className="text-sm font-semibold text-zinc-100 mb-4">Sets by Muscle Group</h2>
          <div className="space-y-3.5">
            {muscleBreakdown.map((item) => (
              <div key={item.group}>
                <div className="flex items-center justify-between text-xs mb-1.5">
                  <span className="text-zinc-300">{item.group}</span>
                  <span className="font-mono text-zinc-400">{item.sets} sets</span>
                </div>
                <div className="w-full h-1.5 bg-[#1B1E27] rounded-full overflow-hidden">
                  <div
                    className="h-full bg-zinc-200 rounded-full transition-all duration-300"
                    style={{ width: `${item.pct}%` }}
                  />
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Exercise Progression Scorecard Table */}
      <div className="bg-[#111318] border border-[#222630] rounded-xl p-5">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 mb-4">
          <div className="flex items-center gap-2">
            <TrendingUp className="w-4 h-4 text-zinc-400" />
            <h2 className="text-sm font-semibold text-zinc-100">Exercise Overload Ledger</h2>
          </div>

          <div className="flex items-center gap-1 overflow-x-auto">
            {GROUPS.map((g) => (
              <button
                key={g}
                type="button"
                onClick={() => setGroupFilter(g)}
                className={`px-2.5 py-1 text-xs font-medium rounded-md transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                  groupFilter === g
                    ? 'bg-zinc-100 text-zinc-950'
                    : 'text-zinc-400 hover:text-zinc-200 bg-[#0B0D11]'
                }`}
              >
                {g}
              </button>
            ))}
          </div>
        </div>

        {overloadRows.length === 0 ? (
          <p className="text-sm text-zinc-500 py-8 text-center">
            No logged sets in this category yet. Pick an exercise to start tracking.
          </p>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="border-b border-[#1E222B] text-[11px] text-zinc-500 font-medium">
                  <th className="py-2.5 pr-3">Exercise</th>
                  <th className="py-2.5 px-3 text-right">Sessions</th>
                  <th className="py-2.5 px-3 text-right">Baseline</th>
                  <th className="py-2.5 px-3 text-right">Latest Top</th>
                  <th className="py-2.5 px-3 text-right">Overload Delta</th>
                  <th className="py-2.5 pl-3 text-right">Action</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#191C24] text-xs">
                {overloadRows.map((row) => (
                  <tr
                    key={row.exercise.id}
                    onClick={() => setInspectedId(row.exercise.id)}
                    className={`cursor-pointer transition-colors ${
                      activeExercise?.id === row.exercise.id
                        ? 'bg-[#171A23]'
                        : 'hover:bg-[#14171F]'
                    }`}
                  >
                    <td className="py-3 pr-3">
                      <div className="font-medium text-zinc-100">{row.exercise.name}</div>
                      <div className="text-[11px] text-zinc-500">
                        {row.exercise.muscleGroup} · Last {formatShortDate(row.latest.date)}
                      </div>
                    </td>
                    <td className="py-3 px-3 text-right font-mono text-zinc-300">
                      {row.sessionsCount}
                    </td>
                    <td className="py-3 px-3 text-right font-mono text-zinc-400 whitespace-nowrap">
                      {formatWeightValue(row.first.topWeightKg, unit)} {unit} × {row.first.maxReps}
                    </td>
                    <td className="py-3 px-3 text-right font-mono text-zinc-100 font-medium whitespace-nowrap">
                      {formatWeight(row.latest.topWeightKg, unit)} × {row.latest.maxReps}
                    </td>
                    <td className="py-3 px-3 text-right font-mono whitespace-nowrap">
                      {row.sessionsCount < 2 ? (
                        <span className="text-zinc-500">Baseline</span>
                      ) : (
                        <span
                          className={
                            row.weightGain > 0 || row.repGain > 0
                              ? 'text-emerald-400'
                              : 'text-zinc-400'
                          }
                        >
                          {row.weightGain >= 0 ? '+' : ''}
                          {row.weightGain} {unit} / {row.repGain >= 0 ? '+' : ''}
                          {row.repGain}r
                        </span>
                      )}
                    </td>
                    <td className="py-3 pl-3 text-right">
                      <button
                        type="button"
                        onClick={(e) => {
                          e.stopPropagation();
                          onTrainExercise(row.exercise.id);
                        }}
                        className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-md bg-[#1D212B] hover:bg-zinc-100 hover:text-zinc-950 text-zinc-200 font-medium transition-colors whitespace-nowrap cursor-pointer"
                      >
                        Log
                        <ArrowUpRight className="w-3 h-3" />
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
};
