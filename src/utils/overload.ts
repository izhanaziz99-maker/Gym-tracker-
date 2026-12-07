import { Exercise, OverloadType, SessionPoint, SetEntry, TrophyAchievement, WeightUnit } from '../types/gym';

const KG_TO_LB = 2.20462262185;

export function toDisplayWeight(weightKg: number, unit: WeightUnit): number {
  const val = unit === 'lb' ? weightKg * KG_TO_LB : weightKg;
  return Math.round(val * 10) / 10;
}

export function fromDisplayWeight(value: number, unit: WeightUnit): number {
  return unit === 'lb' ? value / KG_TO_LB : value;
}

export function formatWeight(weightKg: number, unit: WeightUnit): string {
  const val = toDisplayWeight(weightKg, unit);
  return Number.isInteger(val) ? `${val} ${unit}` : `${val.toFixed(1)} ${unit}`;
}

export function formatWeightValue(weightKg: number, unit: WeightUnit): string {
  const val = toDisplayWeight(weightKg, unit);
  return Number.isInteger(val) ? `${val}` : val.toFixed(1);
}

/** Epley formula for estimated 1RM */
export function calcEst1RmKg(weightKg: number, reps: number): number {
  if (reps <= 1) return weightKg;
  return weightKg * (1 + reps / 30);
}

export function formatShortDate(isoDate: string): string {
  const [y, m, d] = isoDate.split('-').map(Number);
  const dt = new Date(y, (m || 1) - 1, d || 1);
  return dt.toLocaleDateString('en-US', { month: 'short', day: 'numeric' });
}

export function getTodayIso(): string {
  const d = new Date();
  const offset = d.getTimezoneOffset() * 60000;
  return new Date(d.getTime() - offset).toISOString().slice(0, 10);
}

export function buildExerciseSessions(
  exerciseId: string,
  allSets: SetEntry[],
  trophies: TrophyAchievement[]
): SessionPoint[] {
  const exerciseSets = allSets.filter((s) => s.exerciseId === exerciseId);
  if (exerciseSets.length === 0) return [];

  const prDates = new Set(
    trophies.filter((t) => t.exerciseId === exerciseId).map((t) => t.date)
  );

  const byDate = new Map<string, SetEntry[]>();
  for (const s of exerciseSets) {
    const existing = byDate.get(s.date) ?? [];
    existing.push(s);
    byDate.set(s.date, existing);
  }

  const sortedDates = Array.from(byDate.keys()).sort((a, b) => a.localeCompare(b));

  return sortedDates.map((date) => {
    const sets = (byDate.get(date) ?? []).sort((a, b) => a.createdAt - b.createdAt);
    let topWeightKg = 0;
    let maxReps = 0;
    let totalReps = 0;
    let bestSetVolumeKg = 0;
    let totalVolumeKg = 0;
    let bestEst1RmKg = 0;

    for (const s of sets) {
      if (s.weightKg > topWeightKg) topWeightKg = s.weightKg;
      if (s.reps > maxReps) maxReps = s.reps;
      totalReps += s.reps;
      const vol = s.weightKg * s.reps;
      totalVolumeKg += vol;
      if (vol > bestSetVolumeKg) bestSetVolumeKg = vol;
      const e1rm = calcEst1RmKg(s.weightKg, s.reps);
      if (e1rm > bestEst1RmKg) bestEst1RmKg = e1rm;
    }

    return {
      date,
      label: formatShortDate(date),
      topWeightKg,
      maxReps,
      totalReps,
      bestSetVolumeKg,
      totalVolumeKg,
      bestEst1RmKg,
      setsCount: sets.length,
      hasPr: prDates.has(date),
      sets,
    };
  });
}

export interface ExerciseRecords {
  maxWeightKg: number;
  maxReps: number;
  maxRepsAtWeightKg: number;
  bestEst1RmKg: number;
  bestSetVolumeKg: number;
  totalSets: number;
  lastSessionDate: string | null;
  lastSet: SetEntry | null;
}

export function getExerciseRecords(exerciseId: string, allSets: SetEntry[]): ExerciseRecords {
  const sets = allSets
    .filter((s) => s.exerciseId === exerciseId)
    .sort((a, b) => a.createdAt - b.createdAt);

  if (sets.length === 0) {
    return {
      maxWeightKg: 0,
      maxReps: 0,
      maxRepsAtWeightKg: 0,
      bestEst1RmKg: 0,
      bestSetVolumeKg: 0,
      totalSets: 0,
      lastSessionDate: null,
      lastSet: null,
    };
  }

  let maxWeightKg = 0;
  let maxReps = 0;
  let maxRepsAtWeightKg = 0;
  let bestEst1RmKg = 0;
  let bestSetVolumeKg = 0;

  for (const s of sets) {
    if (s.weightKg > maxWeightKg) {
      maxWeightKg = s.weightKg;
    }
    if (s.reps > maxReps) {
      maxReps = s.reps;
      maxRepsAtWeightKg = s.weightKg;
    }
    const e1rm = calcEst1RmKg(s.weightKg, s.reps);
    if (e1rm > bestEst1RmKg) bestEst1RmKg = e1rm;
    const vol = s.weightKg * s.reps;
    if (vol > bestSetVolumeKg) bestSetVolumeKg = vol;
  }

  const lastSet = sets[sets.length - 1];
  return {
    maxWeightKg,
    maxReps,
    maxRepsAtWeightKg,
    bestEst1RmKg,
    bestSetVolumeKg,
    totalSets: sets.length,
    lastSessionDate: lastSet.date,
    lastSet,
  };
}

const MOTIVATIONAL_LINES: Record<OverloadType, string[]> = {
  WEIGHT_PR: [
    'Heavier iron moved cleanly. Progressive overload locked in.',
    'Strength ceiling raised. Every plate added builds momentum.',
    'New top-end load conquered. Keep compounding these gains.',
  ],
  REP_PR: [
    'More reps at working weight—muscular endurance and hypertrophy surged.',
    'You outlasted your previous best set. Volume is climbing.',
    'Extra reps earned under tension. That is pure progressive overload.',
  ],
  EST_1RM_PR: [
    'Estimated 1-rep max hit an all-time peak.',
    'Optimal blend of load and reps produced a new strength peak.',
    'Performance curve trending sharply upward.',
  ],
  VOLUME_PR: [
    'Highest single-set tonnage recorded on this lift.',
    'Total work capacity expanded—keep pushing the standard.',
    'New set volume benchmark established.',
  ],
};

function pickMotivation(type: OverloadType, seed: number): string {
  const options = MOTIVATIONAL_LINES[type];
  return options[Math.abs(seed) % options.length];
}

/**
 * Evaluates whether a newly logged set achieves progressive overload compared
 * against all prior logged sets for the same exercise.
 */
export function evaluateProgressiveOverload(
  newSet: SetEntry,
  priorSets: SetEntry[],
  exercise: Exercise,
  unit: WeightUnit
): TrophyAchievement | null {
  const exerciseHistory = priorSets.filter((s) => s.exerciseId === newSet.exerciseId);

  // Require at least 1 prior set so "progressive overload" compares against an established baseline
  if (exerciseHistory.length === 0) {
    return null;
  }

  let prevMaxWeightKg = 0;
  let prevMaxRepsAtSameOrHeavier = 0;
  let prevOverallMaxReps = 0;
  let prevBestEst1RmKg = 0;
  let prevBestVolumeKg = 0;

  for (const s of exerciseHistory) {
    if (s.weightKg > prevMaxWeightKg) prevMaxWeightKg = s.weightKg;
    if (s.reps > prevOverallMaxReps) prevOverallMaxReps = s.reps;
    if (s.weightKg >= newSet.weightKg - 0.05 && s.reps > prevMaxRepsAtSameOrHeavier) {
      prevMaxRepsAtSameOrHeavier = s.reps;
    }
    const e1rm = calcEst1RmKg(s.weightKg, s.reps);
    if (e1rm > prevBestEst1RmKg) prevBestEst1RmKg = e1rm;
    const vol = s.weightKg * s.reps;
    if (vol > prevBestVolumeKg) prevBestVolumeKg = vol;
  }

  const newEst1Rm = calcEst1RmKg(newSet.weightKg, newSet.reps);
  const newVolume = newSet.weightKg * newSet.reps;

  // 1. Weight PR (beat previous heaviest weight with at least 1 rep)
  if (newSet.weightKg > prevMaxWeightKg + 0.05) {
    const deltaVal =
      Math.round((toDisplayWeight(newSet.weightKg, unit) - toDisplayWeight(prevMaxWeightKg, unit)) * 10) /
      10;
    return {
      id: `trophy-${Date.now()}`,
      exerciseId: exercise.id,
      exerciseName: exercise.name,
      muscleGroup: exercise.muscleGroup,
      type: 'WEIGHT_PR',
      title: 'Weight Overload PR',
      message: pickMotivation('WEIGHT_PR', newSet.reps),
      weightKg: newSet.weightKg,
      reps: newSet.reps,
      deltaLabel: `+${deltaVal} ${unit}`,
      date: newSet.date,
      unlockedAt: Date.now(),
      setId: newSet.id,
    };
  }

  // 2. Rep PR at same or heavier weight
  if (prevMaxRepsAtSameOrHeavier > 0 && newSet.reps > prevMaxRepsAtSameOrHeavier) {
    const repDelta = newSet.reps - prevMaxRepsAtSameOrHeavier;
    return {
      id: `trophy-${Date.now()}`,
      exerciseId: exercise.id,
      exerciseName: exercise.name,
      muscleGroup: exercise.muscleGroup,
      type: 'REP_PR',
      title: 'Repetition Overload PR',
      message: pickMotivation('REP_PR', newSet.reps),
      weightKg: newSet.weightKg,
      reps: newSet.reps,
      deltaLabel: `+${repDelta} ${repDelta === 1 ? 'rep' : 'reps'}`,
      date: newSet.date,
      unlockedAt: Date.now(),
      setId: newSet.id,
    };
  }

  // 3. Estimated 1RM PR (e.g., heavier moderate reps beating lighter high reps)
  if (newEst1Rm > prevBestEst1RmKg + 0.25) {
    const deltaVal =
      Math.round((toDisplayWeight(newEst1Rm, unit) - toDisplayWeight(prevBestEst1RmKg, unit)) * 10) /
      10;
    return {
      id: `trophy-${Date.now()}`,
      exerciseId: exercise.id,
      exerciseName: exercise.name,
      muscleGroup: exercise.muscleGroup,
      type: 'EST_1RM_PR',
      title: 'Peak Strength PR',
      message: pickMotivation('EST_1RM_PR', Math.round(newEst1Rm)),
      weightKg: newSet.weightKg,
      reps: newSet.reps,
      deltaLabel: `+${deltaVal} ${unit} est. 1RM`,
      date: newSet.date,
      unlockedAt: Date.now(),
      setId: newSet.id,
    };
  }

  // 4. Overall Rep or Single-Set Volume PR
  if (newSet.reps > prevOverallMaxReps) {
    const repDelta = newSet.reps - prevOverallMaxReps;
    return {
      id: `trophy-${Date.now()}`,
      exerciseId: exercise.id,
      exerciseName: exercise.name,
      muscleGroup: exercise.muscleGroup,
      type: 'REP_PR',
      title: 'All-Time Rep PR',
      message: pickMotivation('REP_PR', newSet.reps),
      weightKg: newSet.weightKg,
      reps: newSet.reps,
      deltaLabel: `+${repDelta} ${repDelta === 1 ? 'rep' : 'reps'}`,
      date: newSet.date,
      unlockedAt: Date.now(),
      setId: newSet.id,
    };
  }

  if (newVolume > prevBestVolumeKg + 1) {
    const deltaVol = Math.round(
      toDisplayWeight(newVolume, unit) - toDisplayWeight(prevBestVolumeKg, unit)
    );
    if (deltaVol > 0) {
      return {
        id: `trophy-${Date.now()}`,
        exerciseId: exercise.id,
        exerciseName: exercise.name,
        muscleGroup: exercise.muscleGroup,
        type: 'VOLUME_PR',
        title: 'Set Volume Overload',
        message: pickMotivation('VOLUME_PR', deltaVol),
        weightKg: newSet.weightKg,
        reps: newSet.reps,
        deltaLabel: `+${deltaVol} ${unit} vol`,
        date: newSet.date,
        unlockedAt: Date.now(),
        setId: newSet.id,
      };
    }
  }

  return null;
}
