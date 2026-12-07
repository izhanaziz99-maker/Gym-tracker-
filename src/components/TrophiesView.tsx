import React, { useMemo } from 'react';
import { Award, CheckCircle2, Flame, Trophy } from 'lucide-react';
import { SetEntry, TrophyAchievement, WeightUnit } from '../types/gym';
import { formatShortDate, formatWeight } from '../utils/overload';

interface TrophiesViewProps {
  trophies: TrophyAchievement[];
  sets: SetEntry[];
  unit: WeightUnit;
  onTrainExercise: (exerciseId: string) => void;
}

export const TrophiesView: React.FC<TrophiesViewProps> = ({
  trophies,
  sets,
  unit,
  onTrainExercise,
}) => {
  const sortedTrophies = useMemo(
    () => [...trophies].sort((a, b) => b.unlockedAt - a.unlockedAt),
    [trophies]
  );

  const milestones = useMemo(() => {
    const uniqueExercisesWithPr = new Set(trophies.map((t) => t.exerciseId)).size;
    return [
      {
        id: 'm1',
        title: 'First Progressive Overload',
        description: 'Beat a previous weight, rep, or 1RM benchmark.',
        unlocked: trophies.length >= 1,
        progress: `${Math.min(trophies.length, 1)} / 1`,
      },
      {
        id: 'm2',
        title: 'Five-Time Record Breaker',
        description: 'Unlock 5 progressive overload trophies.',
        unlocked: trophies.length >= 5,
        progress: `${Math.min(trophies.length, 5)} / 5`,
      },
      {
        id: 'm3',
        title: 'Iron Consistency',
        description: 'Log at least 30 total working sets.',
        unlocked: sets.length >= 30,
        progress: `${Math.min(sets.length, 30)} / 30`,
      },
      {
        id: 'm4',
        title: 'Full-Body Progression',
        description: 'Set PRs across 4 different exercises.',
        unlocked: uniqueExercisesWithPr >= 4,
        progress: `${Math.min(uniqueExercisesWithPr, 4)} / 4`,
      },
    ];
  }, [trophies, sets.length]);

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-semibold text-zinc-100 tracking-tight">Trophy Cabinet</h1>
        <p className="text-sm text-zinc-400 mt-0.5">
          Every trophy represents verified progressive overload over your prior baseline.
        </p>
      </div>

      {/* Milestone Badges */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
        {milestones.map((m) => (
          <div
            key={m.id}
            className={`rounded-xl p-4 border transition-colors ${
              m.unlocked
                ? 'bg-[#13151B] border-amber-500/35'
                : 'bg-[#0F1116] border-[#1F232D] opacity-75'
            }`}
          >
            <div className="flex items-center justify-between gap-2 mb-2">
              {m.unlocked ? (
                <CheckCircle2 className="w-4 h-4 text-amber-400" />
              ) : (
                <Flame className="w-4 h-4 text-zinc-500" />
              )}
              <span className="text-xs font-mono text-zinc-400">{m.progress}</span>
            </div>
            <h2 className="text-sm font-semibold text-zinc-100">{m.title}</h2>
            <p className="text-xs text-zinc-400 mt-1">{m.description}</p>
          </div>
        ))}
      </div>

      {/* Unlocked PR Trophies List */}
      <div className="bg-[#111318] border border-[#222630] rounded-xl p-5">
        <div className="flex items-center justify-between mb-4">
          <div className="flex items-center gap-2">
            <Trophy className="w-4 h-4 text-amber-400" />
            <h2 className="text-sm font-semibold text-zinc-100">Unlocked PR Trophies</h2>
          </div>
          <span className="text-xs font-mono text-zinc-400">{sortedTrophies.length} earned</span>
        </div>

        {sortedTrophies.length === 0 ? (
          <div className="py-12 text-center border border-dashed border-[#20242E] rounded-xl">
            <Trophy className="w-7 h-7 text-zinc-600 mx-auto mb-2" />
            <p className="text-sm font-medium text-zinc-300">No trophies unlocked yet</p>
            <p className="text-xs text-zinc-500 mt-1 max-w-sm mx-auto">
              Log a baseline set on any exercise, then beat your previous weight or reps on your next set to earn a Trophy.
            </p>
          </div>
        ) : (
          <div className="divide-y divide-[#1B1E26]">
            {sortedTrophies.map((trophy) => (
              <div
                key={trophy.id}
                className="py-3.5 flex flex-col sm:flex-row sm:items-center justify-between gap-3"
              >
                <div className="flex items-start gap-3.5 min-w-0">
                  <div className="w-10 h-10 rounded-xl bg-amber-500/12 border border-amber-400/30 flex items-center justify-center shrink-0 mt-0.5">
                    <Award className="w-5 h-5 text-amber-400" />
                  </div>
                  <div className="min-w-0">
                    <div className="flex flex-wrap items-center gap-2 text-xs text-zinc-400">
                      <span className="text-amber-400 font-medium">{trophy.title}</span>
                      <span aria-hidden="true">·</span>
                      <span>{formatShortDate(trophy.date)}</span>
                      <span aria-hidden="true">·</span>
                      <span>{trophy.muscleGroup}</span>
                    </div>
                    <button
                      type="button"
                      onClick={() => onTrainExercise(trophy.exerciseId)}
                      className="text-sm font-semibold text-zinc-100 hover:underline mt-0.5 text-left cursor-pointer"
                    >
                      {trophy.exerciseName}
                    </button>
                    <p className="text-xs text-zinc-400 mt-0.5">{trophy.message}</p>
                  </div>
                </div>

                <div className="flex items-center gap-4 sm:text-right shrink-0 pl-13 sm:pl-0">
                  <div>
                    <div className="text-sm font-mono font-semibold text-zinc-100">
                      {formatWeight(trophy.weightKg, unit)} × {trophy.reps}
                    </div>
                    <div className="text-xs font-mono text-emerald-400">{trophy.deltaLabel}</div>
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
};
