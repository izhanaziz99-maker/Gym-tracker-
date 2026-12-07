import { Exercise, SetEntry, TrophyAchievement } from '../types/gym';

export const DEFAULT_EXERCISES: Exercise[] = [
  // Back
  {
    id: 'lat-pulldown',
    name: 'Lat Pulldown',
    muscleGroup: 'Back',
    equipment: 'Cable',
    aliases: ['wide grip pulldown', 'pulldown'],
  },
  {
    id: 'unilateral-row',
    name: 'Unilateral Row',
    muscleGroup: 'Back',
    equipment: 'Machine',
    aliases: ['single arm row', 'one arm row'],
    isUnilateral: true,
  },
  {
    id: 't-bar-row',
    name: 'T-Bar Row',
    muscleGroup: 'Back',
    equipment: 'Machine',
    aliases: ['t bar row', 'chest supported t bar'],
  },
  {
    id: 'lower-back-extension',
    name: 'Lower Back Extension',
    muscleGroup: 'Back',
    equipment: 'Bodyweight',
    aliases: ['hyperextension', 'back extension'],
  },
  {
    id: 'barbell-row',
    name: 'Barbell Row',
    muscleGroup: 'Back',
    equipment: 'Barbell',
    aliases: ['bent over row'],
  },
  {
    id: 'seated-cable-row',
    name: 'Seated Cable Row',
    muscleGroup: 'Back',
    equipment: 'Cable',
    aliases: ['cable row'],
  },
  {
    id: 'pull-ups',
    name: 'Pull-Ups',
    muscleGroup: 'Back',
    equipment: 'Bodyweight',
    aliases: ['weighted pull up', 'chin up'],
  },
  {
    id: 'straight-arm-pulldown',
    name: 'Straight-Arm Pulldown',
    muscleGroup: 'Back',
    equipment: 'Cable',
    aliases: ['lat prayer'],
  },

  // Chest
  {
    id: 'incline-smith-press',
    name: 'Incline Smith Press',
    muscleGroup: 'Chest',
    equipment: 'Smith Machine',
    aliases: ['smith incline', 'incline press'],
  },
  {
    id: 'chest-fly',
    name: 'Chest Fly',
    muscleGroup: 'Chest',
    equipment: 'Machine',
    aliases: ['pec deck', 'cable fly', 'machine fly'],
  },
  {
    id: 'barbell-bench-press',
    name: 'Barbell Bench Press',
    muscleGroup: 'Chest',
    equipment: 'Barbell',
    aliases: ['flat bench', 'bench press'],
  },
  {
    id: 'incline-dumbbell-press',
    name: 'Incline Dumbbell Press',
    muscleGroup: 'Chest',
    equipment: 'Dumbbell',
    aliases: ['db incline'],
  },
  {
    id: 'cable-crossover',
    name: 'Cable Crossover',
    muscleGroup: 'Chest',
    equipment: 'Cable',
  },
  {
    id: 'chest-dips',
    name: 'Chest Dips',
    muscleGroup: 'Chest',
    equipment: 'Bodyweight',
    aliases: ['weighted dips'],
  },

  // Shoulders
  {
    id: 'shoulder-press',
    name: 'Shoulder Press',
    muscleGroup: 'Shoulders',
    equipment: 'Machine',
    aliases: ['overhead press', 'machine shoulder press'],
  },
  {
    id: 'lateral-raise-incline-bench',
    name: 'Lateral Raise on Incline Bench',
    muscleGroup: 'Shoulders',
    equipment: 'Dumbbell',
    aliases: ['incline lateral raise', 'side raise'],
  },
  {
    id: 'rear-delt-fly',
    name: 'Rear Delt Fly',
    muscleGroup: 'Shoulders',
    equipment: 'Machine',
    aliases: ['reverse pec deck', 'rear delt'],
  },
  {
    id: 'cable-lateral-raise',
    name: 'Cable Lateral Raise',
    muscleGroup: 'Shoulders',
    equipment: 'Cable',
    isUnilateral: true,
  },
  {
    id: 'face-pull',
    name: 'Face Pull',
    muscleGroup: 'Shoulders',
    equipment: 'Cable',
  },
  {
    id: 'arnold-press',
    name: 'Arnold Press',
    muscleGroup: 'Shoulders',
    equipment: 'Dumbbell',
  },

  // Arms
  {
    id: 'recline-curl',
    name: 'Recline Curl',
    muscleGroup: 'Arms',
    equipment: 'Dumbbell',
    aliases: ['incline dumbbell curl', 'incline curl'],
  },
  {
    id: 'seated-curl',
    name: 'Seated Curl',
    muscleGroup: 'Arms',
    equipment: 'Dumbbell',
    aliases: ['seated bicep curl'],
  },
  {
    id: 'cuffed-unilateral-pushdown',
    name: 'Cuffed Unilateral Pushdown',
    muscleGroup: 'Arms',
    equipment: 'Cable',
    aliases: ['single arm tricep pushdown', 'cuff pushdown'],
    isUnilateral: true,
  },
  {
    id: 'unilateral-overhead-extension',
    name: 'Unilateral Overhead Extension',
    muscleGroup: 'Arms',
    equipment: 'Cable',
    aliases: ['single arm overhead tricep', 'overhead extension'],
    isUnilateral: true,
  },
  {
    id: 'reverse-curls',
    name: 'Reverse Curls',
    muscleGroup: 'Arms',
    equipment: 'Barbell',
    aliases: ['ez bar reverse curl', 'forearm curl'],
  },
  {
    id: 'hammer-curl',
    name: 'Hammer Curl',
    muscleGroup: 'Arms',
    equipment: 'Dumbbell',
  },
  {
    id: 'preacher-curl',
    name: 'Preacher Curl',
    muscleGroup: 'Arms',
    equipment: 'Machine',
  },
  {
    id: 'tricep-rope-pushdown',
    name: 'Tricep Rope Pushdown',
    muscleGroup: 'Arms',
    equipment: 'Cable',
  },

  // Legs
  {
    id: 'legs-extension',
    name: 'Legs Extension',
    muscleGroup: 'Legs',
    equipment: 'Machine',
    aliases: ['leg extension', 'quad extension'],
  },
  {
    id: 'unilateral-leg-extension',
    name: 'Unilateral Leg Extension',
    muscleGroup: 'Legs',
    equipment: 'Machine',
    aliases: ['single leg extension'],
    isUnilateral: true,
  },
  {
    id: 'inner-thigh',
    name: 'Inner Thigh',
    muscleGroup: 'Legs',
    equipment: 'Machine',
    aliases: ['hip adduction', 'adductor machine', 'inner thigh machine'],
  },
  {
    id: 'leg-curl',
    name: 'Leg Curl',
    muscleGroup: 'Legs',
    equipment: 'Machine',
    aliases: ['seated leg curl', 'lying leg curl', 'hamstring curl'],
  },
  {
    id: 'leg-press',
    name: 'Leg Press',
    muscleGroup: 'Legs',
    equipment: 'Machine',
    aliases: ['45 degree leg press'],
  },
  {
    id: 'calves-raises',
    name: 'Calves Raises',
    muscleGroup: 'Legs',
    equipment: 'Machine',
    aliases: ['calf raises', 'standing calf raise', 'seated calf raise'],
  },
  {
    id: 'barbell-back-squat',
    name: 'Barbell Back Squat',
    muscleGroup: 'Legs',
    equipment: 'Barbell',
    aliases: ['squat'],
  },
  {
    id: 'romanian-deadlift',
    name: 'Romanian Deadlift',
    muscleGroup: 'Legs',
    equipment: 'Barbell',
    aliases: ['rdl'],
  },
  {
    id: 'bulgarian-split-squat',
    name: 'Bulgarian Split Squat',
    muscleGroup: 'Legs',
    equipment: 'Dumbbell',
    isUnilateral: true,
  },
  {
    id: 'hip-thrust',
    name: 'Hip Thrust',
    muscleGroup: 'Legs',
    equipment: 'Barbell',
  },

  // Core
  {
    id: 'cable-crunch',
    name: 'Cable Crunch',
    muscleGroup: 'Core',
    equipment: 'Cable',
  },
  {
    id: 'hanging-leg-raise',
    name: 'Hanging Leg Raise',
    muscleGroup: 'Core',
    equipment: 'Bodyweight',
  },
];

function daysAgoIso(daysAgo: number): string {
  const d = new Date();
  d.setDate(d.getDate() - daysAgo);
  return d.toISOString().slice(0, 10);
}

/**
 * Generates clean starter progressive overload training history so graphs and
 * trend lines are immediately insightful on first visit. Users can reset data
 * anytime from the sidebar utility menu.
 */
export function createSeedData(): { sets: SetEntry[]; trophies: TrophyAchievement[] } {
  const rawEntries: Array<{
    exerciseId: string;
    daysAgo: number;
    sets: Array<{ weightKg: number; reps: number }>;
  }> = [
    // Incline Smith Press progression over 5 sessions
    { exerciseId: 'incline-smith-press', daysAgo: 28, sets: [{ weightKg: 60, reps: 8 }, { weightKg: 60, reps: 8 }, { weightKg: 60, reps: 7 }] },
    { exerciseId: 'incline-smith-press', daysAgo: 21, sets: [{ weightKg: 60, reps: 10 }, { weightKg: 60, reps: 9 }, { weightKg: 60, reps: 8 }] },
    { exerciseId: 'incline-smith-press', daysAgo: 14, sets: [{ weightKg: 65, reps: 8 }, { weightKg: 65, reps: 8 }, { weightKg: 65, reps: 7 }] },
    { exerciseId: 'incline-smith-press', daysAgo: 7, sets: [{ weightKg: 65, reps: 10 }, { weightKg: 65, reps: 9 }, { weightKg: 65, reps: 8 }] },
    { exerciseId: 'incline-smith-press', daysAgo: 2, sets: [{ weightKg: 70, reps: 8 }, { weightKg: 70, reps: 8 }, { weightKg: 65, reps: 10 }] },

    // Lat Pulldown progression
    { exerciseId: 'lat-pulldown', daysAgo: 26, sets: [{ weightKg: 55, reps: 10 }, { weightKg: 55, reps: 9 }] },
    { exerciseId: 'lat-pulldown', daysAgo: 19, sets: [{ weightKg: 55, reps: 12 }, { weightKg: 55, reps: 10 }] },
    { exerciseId: 'lat-pulldown', daysAgo: 12, sets: [{ weightKg: 60, reps: 10 }, { weightKg: 60, reps: 9 }] },
    { exerciseId: 'lat-pulldown', daysAgo: 5, sets: [{ weightKg: 62.5, reps: 10 }, { weightKg: 62.5, reps: 10 }] },

    // Leg Press progression
    { exerciseId: 'leg-press', daysAgo: 24, sets: [{ weightKg: 140, reps: 10 }, { weightKg: 140, reps: 10 }] },
    { exerciseId: 'leg-press', daysAgo: 17, sets: [{ weightKg: 150, reps: 10 }, { weightKg: 150, reps: 9 }] },
    { exerciseId: 'leg-press', daysAgo: 10, sets: [{ weightKg: 160, reps: 10 }, { weightKg: 160, reps: 10 }] },
    { exerciseId: 'leg-press', daysAgo: 3, sets: [{ weightKg: 170, reps: 11 }, { weightKg: 170, reps: 10 }] },

    // Unilateral Row progression
    { exerciseId: 'unilateral-row', daysAgo: 19, sets: [{ weightKg: 35, reps: 10 }, { weightKg: 35, reps: 10 }] },
    { exerciseId: 'unilateral-row', daysAgo: 12, sets: [{ weightKg: 37.5, reps: 11 }, { weightKg: 37.5, reps: 10 }] },
    { exerciseId: 'unilateral-row', daysAgo: 5, sets: [{ weightKg: 40, reps: 10 }, { weightKg: 40, reps: 10 }] },

    // Cuffed Unilateral Pushdown progression
    { exerciseId: 'cuffed-unilateral-pushdown', daysAgo: 21, sets: [{ weightKg: 15, reps: 12 }, { weightKg: 15, reps: 11 }] },
    { exerciseId: 'cuffed-unilateral-pushdown', daysAgo: 14, sets: [{ weightKg: 17.5, reps: 10 }, { weightKg: 17.5, reps: 10 }] },
    { exerciseId: 'cuffed-unilateral-pushdown', daysAgo: 2, sets: [{ weightKg: 17.5, reps: 13 }, { weightKg: 17.5, reps: 12 }] },

    // Seated Curl progression
    { exerciseId: 'seated-curl', daysAgo: 18, sets: [{ weightKg: 14, reps: 10 }, { weightKg: 14, reps: 9 }] },
    { exerciseId: 'seated-curl', daysAgo: 11, sets: [{ weightKg: 14, reps: 12 }, { weightKg: 14, reps: 11 }] },
    { exerciseId: 'seated-curl', daysAgo: 4, sets: [{ weightKg: 16, reps: 10 }, { weightKg: 16, reps: 9 }] },
  ];

  const sets: SetEntry[] = [];
  let counter = 1;

  rawEntries.forEach((entry) => {
    const date = daysAgoIso(entry.daysAgo);
    const baseTime = new Date(date + 'T10:00:00').getTime();
    entry.sets.forEach((s, idx) => {
      sets.push({
        id: `seed-${counter++}`,
        exerciseId: entry.exerciseId,
        weightKg: s.weightKg,
        reps: s.reps,
        date,
        createdAt: baseTime + idx * 120000,
      });
    });
  });

  const trophies: TrophyAchievement[] = [
    {
      id: 'trophy-seed-1',
      exerciseId: 'incline-smith-press',
      exerciseName: 'Incline Smith Press',
      muscleGroup: 'Chest',
      type: 'WEIGHT_PR',
      title: 'New Weight PR',
      message: 'Stepped up load on Incline Smith Press while maintaining 8 crisp reps.',
      weightKg: 70,
      reps: 8,
      deltaLabel: '+5 kg',
      date: daysAgoIso(2),
      unlockedAt: new Date(daysAgoIso(2) + 'T10:00:00').getTime(),
      setId: 'seed-13',
    },
    {
      id: 'trophy-seed-2',
      exerciseId: 'leg-press',
      exerciseName: 'Leg Press',
      muscleGroup: 'Legs',
      type: 'WEIGHT_PR',
      title: 'Heavy Overload Milestone',
      message: 'Added +10 kg and an extra rep on Leg Press.',
      weightKg: 170,
      reps: 11,
      deltaLabel: '+10 kg · +1 rep',
      date: daysAgoIso(3),
      unlockedAt: new Date(daysAgoIso(3) + 'T10:00:00').getTime(),
      setId: 'seed-30',
    },
    {
      id: 'trophy-seed-3',
      exerciseId: 'cuffed-unilateral-pushdown',
      exerciseName: 'Cuffed Unilateral Pushdown',
      muscleGroup: 'Arms',
      type: 'REP_PR',
      title: 'Repetition Overload',
      message: 'Pushed 3 additional reps at working weight on Cuffed Unilateral Pushdown.',
      weightKg: 17.5,
      reps: 13,
      deltaLabel: '+3 reps',
      date: daysAgoIso(2),
      unlockedAt: new Date(daysAgoIso(2) + 'T10:10:00').getTime(),
      setId: 'seed-42',
    },
  ];

  return { sets, trophies };
}
