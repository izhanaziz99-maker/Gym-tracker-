import React from 'react';
import { AnimatePresence, motion } from 'motion/react';
import { ArrowUpRight, Trophy, X } from 'lucide-react';
import { TrophyAchievement, WeightUnit } from '../types/gym';
import { formatWeight } from '../utils/overload';

interface TrophyModalProps {
  achievement: TrophyAchievement | null;
  unit: WeightUnit;
  onClose: () => void;
  onViewTrophies: () => void;
}

export const TrophyModal: React.FC<TrophyModalProps> = ({
  achievement,
  unit,
  onClose,
  onViewTrophies,
}) => {
  return (
    <AnimatePresence>
      {achievement && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/70 backdrop-blur-sm"
          role="dialog"
          aria-modal="true"
          aria-labelledby="trophy-modal-title"
          onClick={onClose}
        >
          <motion.div
            initial={{ opacity: 0, scale: 0.92, y: 16 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.94, y: 10 }}
            transition={{ duration: 0.22, ease: [0.16, 1, 0.3, 1] }}
            onClick={(e) => e.stopPropagation()}
            className="relative w-full max-w-md bg-[#12141A] border border-amber-500/35 rounded-2xl p-6 shadow-2xl"
          >
            <button
              type="button"
              onClick={onClose}
              aria-label="Close achievement dialog"
              className="absolute top-4 right-4 w-9 h-9 rounded-lg flex items-center justify-center text-zinc-400 hover:text-zinc-100 hover:bg-[#1C1F28] transition-colors cursor-pointer"
            >
              <X className="w-4 h-4" />
            </button>

            <div className="flex flex-col items-center text-center pt-1">
              <motion.div
                initial={{ scale: 0.75, rotate: -8 }}
                animate={{ scale: 1, rotate: 0 }}
                transition={{ duration: 0.35, ease: [0.16, 1, 0.3, 1] }}
                className="w-16 h-16 rounded-2xl bg-amber-500/15 border border-amber-400/35 flex items-center justify-center mb-4"
              >
                <Trophy className="w-8 h-8 text-amber-400" />
              </motion.div>

              <p className="text-xs font-medium text-amber-400 tracking-wide">
                Progressive Overload Unlocked
              </p>

              <h2
                id="trophy-modal-title"
                className="text-xl font-semibold text-zinc-100 mt-1 text-balance"
              >
                {achievement.title}
              </h2>

              <p className="text-sm text-zinc-400 mt-1.5">
                {achievement.exerciseName} · {achievement.muscleGroup}
              </p>

              {/* Set Performance Breakdown */}
              <div className="w-full grid grid-cols-3 gap-2 mt-5 p-3 rounded-xl bg-[#0B0C10] border border-[#222630]">
                <div>
                  <div className="text-[11px] text-zinc-500">Weight</div>
                  <div className="text-sm font-semibold font-mono text-zinc-100 mt-0.5">
                    {formatWeight(achievement.weightKg, unit)}
                  </div>
                </div>
                <div className="border-x border-[#1E222B]">
                  <div className="text-[11px] text-zinc-500">Reps</div>
                  <div className="text-sm font-semibold font-mono text-zinc-100 mt-0.5">
                    {achievement.reps}
                  </div>
                </div>
                <div>
                  <div className="text-[11px] text-zinc-500">Gain</div>
                  <div className="text-sm font-semibold font-mono text-emerald-400 mt-0.5">
                    {achievement.deltaLabel}
                  </div>
                </div>
              </div>

              <p className="text-sm text-zinc-300 leading-relaxed mt-4">{achievement.message}</p>

              <div className="w-full flex items-center gap-3 mt-6">
                <button
                  type="button"
                  onClick={() => {
                    onClose();
                    onViewTrophies();
                  }}
                  className="flex-1 py-2.5 px-4 rounded-lg border border-[#2A2F3B] bg-[#171A21] text-zinc-200 hover:bg-[#1E222B] text-sm font-medium inline-flex items-center justify-center gap-1.5 transition-colors whitespace-nowrap cursor-pointer"
                >
                  Trophy Cabinet
                  <ArrowUpRight className="w-4 h-4" />
                </button>
                <button
                  type="button"
                  onClick={onClose}
                  className="flex-1 py-2.5 px-4 rounded-lg bg-zinc-100 text-zinc-950 hover:bg-white text-sm font-semibold transition-colors whitespace-nowrap cursor-pointer"
                >
                  Keep Lifting
                </button>
              </div>
            </div>
          </motion.div>
        </div>
      )}
    </AnimatePresence>
  );
};
