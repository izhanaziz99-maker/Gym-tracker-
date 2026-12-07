import { useEffect, useState } from 'react';
import { BarChart3, Check, Dumbbell, ListChecks, RotateCcw, Trophy } from 'lucide-react';
import { ExercisesView } from './components/ExercisesView';
import { ProgressView } from './components/ProgressView';
import { TrainView } from './components/TrainView';
import { TrophiesView } from './components/TrophiesView';
import { TrophyModal } from './components/TrophyModal';
import { createSeedData, DEFAULT_EXERCISES } from './data/exercises';
import { Exercise, SetEntry, TrophyAchievement, WeightUnit } from './types/gym';
import { evaluateProgressiveOverload, formatWeight } from './utils/overload';

type TabId = 'train' | 'progress' | 'exercises' | 'trophies';

const STORAGE_KEYS = {
  exercises: 'ironlog_exercises_v1',
  sets: 'ironlog_sets_v1',
  trophies: 'ironlog_trophies_v1',
  unit: 'ironlog_unit_v1',
  selectedExerciseId: 'ironlog_selected_exercise_v1',
};

function loadInitialState() {
  try {
    const savedExercises = localStorage.getItem(STORAGE_KEYS.exercises);
    const savedSets = localStorage.getItem(STORAGE_KEYS.sets);
    const savedTrophies = localStorage.getItem(STORAGE_KEYS.trophies);
    const savedUnit = localStorage.getItem(STORAGE_KEYS.unit) as WeightUnit | null;
    const savedSelectedId = localStorage.getItem(STORAGE_KEYS.selectedExerciseId);

    if (savedSets && savedExercises) {
      return {
        exercises: JSON.parse(savedExercises) as Exercise[],
        sets: JSON.parse(savedSets) as SetEntry[],
        trophies: savedTrophies ? (JSON.parse(savedTrophies) as TrophyAchievement[]) : [],
        unit: savedUnit === 'lb' ? ('lb' as WeightUnit) : ('kg' as WeightUnit),
        selectedExerciseId: savedSelectedId || 'incline-smith-press',
      };
    }
  } catch {
    // Fall back to clean seed state if localStorage is unavailable or malformed
  }

  const seed = createSeedData();
  return {
    exercises: DEFAULT_EXERCISES,
    sets: seed.sets,
    trophies: seed.trophies,
    unit: 'kg' as WeightUnit,
    selectedExerciseId: 'incline-smith-press',
  };
}

export default function App() {
  const [initial] = useState(loadInitialState);

  const [activeTab, setActiveTab] = useState<TabId>('train');
  const [exercises, setExercises] = useState<Exercise[]>(initial.exercises);
  const [sets, setSets] = useState<SetEntry[]>(initial.sets);
  const [trophies, setTrophies] = useState<TrophyAchievement[]>(initial.trophies);
  const [unit, setUnit] = useState<WeightUnit>(initial.unit);
  const [selectedExerciseId, setSelectedExerciseId] = useState<string>(initial.selectedExerciseId);

  const [activeTrophyModal, setActiveTrophyModal] = useState<TrophyAchievement | null>(null);
  const [quickToast, setQuickToast] = useState<string | null>(null);
  const [confirmClear, setConfirmClear] = useState(false);

  // Persist state to localStorage
  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEYS.exercises, JSON.stringify(exercises));
      localStorage.setItem(STORAGE_KEYS.sets, JSON.stringify(sets));
      localStorage.setItem(STORAGE_KEYS.trophies, JSON.stringify(trophies));
      localStorage.setItem(STORAGE_KEYS.unit, unit);
      localStorage.setItem(STORAGE_KEYS.selectedExerciseId, selectedExerciseId);
    } catch {
      // Ignore storage quota errors
    }
  }, [exercises, sets, trophies, unit, selectedExerciseId]);

  useEffect(() => {
    if (!quickToast) return;
    const t = setTimeout(() => setQuickToast(null), 2400);
    return () => clearTimeout(t);
  }, [quickToast]);

  const handleLogSet = (exerciseId: string, weightKg: number, reps: number, date: string) => {
    const exercise = exercises.find((e) => e.id === exerciseId);
    if (!exercise) return;

    const newSet: SetEntry = {
      id: `set-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
      exerciseId,
      weightKg,
      reps,
      date,
      createdAt: Date.now(),
    };

    const achievement = evaluateProgressiveOverload(newSet, sets, exercise, unit);

    setSets((prev) => [...prev, newSet]);

    if (achievement) {
      setTrophies((prev) => [...prev, achievement]);
      setActiveTrophyModal(achievement);
    } else {
      setQuickToast(`Logged ${exercise.name} · ${formatWeight(weightKg, unit)} × ${reps}`);
    }
  };

  const handleDeleteSet = (setId: string) => {
    setSets((prev) => prev.filter((s) => s.id !== setId));
    setTrophies((prev) => prev.filter((t) => t.setId !== setId));
  };

  const handleAddExercise = (payload: Omit<Exercise, 'id' | 'isCustom'>) => {
    const slug = payload.name
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, '-')
      .replace(/^-|-$/g, '');
    const id = `${slug || 'custom'}-${Date.now().toString(36)}`;
    const created: Exercise = {
      ...payload,
      id,
      isCustom: true,
    };
    setExercises((prev) => [created, ...prev]);
    setSelectedExerciseId(id);
    setActiveTab('train');
  };

  const handleSelectAndTrain = (exerciseId: string) => {
    setSelectedExerciseId(exerciseId);
    setActiveTab('train');
  };

  const handleClearAllLogs = () => {
    setSets([]);
    setTrophies([]);
    setConfirmClear(false);
    setQuickToast('All workout logs cleared');
  };

  const handleRestoreSample = () => {
    const seed = createSeedData();
    setExercises(DEFAULT_EXERCISES);
    setSets(seed.sets);
    setTrophies(seed.trophies);
    setSelectedExerciseId('incline-smith-press');
    setConfirmClear(false);
    setQuickToast('Sample workout history restored');
  };

  const navItems: Array<{ id: TabId; label: string; icon: typeof Dumbbell }> = [
    { id: 'train', label: 'Train', icon: Dumbbell },
    { id: 'progress', label: 'Progress', icon: BarChart3 },
    { id: 'exercises', label: 'Exercises', icon: ListChecks },
    { id: 'trophies', label: 'Trophies', icon: Trophy },
  ];

  return (
    <div className="min-h-screen bg-[#090A0D] text-zinc-100 flex flex-col lg:flex-row">
      {/* Desktop Sidebar */}
      <aside className="hidden lg:flex lg:flex-col lg:w-64 lg:fixed lg:inset-y-0 bg-[#0D0F14] border-r border-[#1D2029] px-4 py-6 justify-between">
        <div>
          {/* Single-element Brand Wordmark */}
          <div className="px-3 mb-8">
            <span className="font-display text-lg font-bold tracking-tight text-zinc-100">
              IronLog
            </span>
          </div>

          {/* Primary Navigation */}
          <nav className="space-y-1" aria-label="Primary navigation">
            {navItems.map((item) => {
              const Icon = item.icon;
              const isActive = activeTab === item.id;
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => setActiveTab(item.id)}
                  className={`w-full flex items-center justify-between px-3 py-2.5 rounded-lg text-sm font-medium transition-colors whitespace-nowrap cursor-pointer ${
                    isActive
                      ? 'bg-[#181B24] text-zinc-100'
                      : 'text-zinc-400 hover:text-zinc-200 hover:bg-[#13161D]'
                  }`}
                >
                  <span className="flex items-center gap-3">
                    <Icon className="w-4 h-4 shrink-0" />
                    {item.label}
                  </span>
                  {item.id === 'trophies' && trophies.length > 0 && (
                    <span className="font-mono text-xs text-amber-400">{trophies.length}</span>
                  )}
                </button>
              );
            })}
          </nav>
        </div>

        {/* Utility Controls: Weight Unit & Data Reset */}
        <div className="space-y-4 pt-4 border-t border-[#1A1D25]">
          <div className="px-1">
            <div className="text-[11px] text-zinc-500 mb-2">Weight Unit</div>
            <div className="grid grid-cols-2 gap-1 p-1 bg-[#090A0D] border border-[#1E222B] rounded-lg">
              {(['kg', 'lb'] as WeightUnit[]).map((u) => (
                <button
                  key={u}
                  type="button"
                  onClick={() => setUnit(u)}
                  className={`py-1.5 text-xs font-mono font-medium rounded-md transition-colors cursor-pointer ${
                    unit === u
                      ? 'bg-[#1D212B] text-zinc-100'
                      : 'text-zinc-500 hover:text-zinc-300'
                  }`}
                >
                  {u}
                </button>
              ))}
            </div>
          </div>

          <div className="px-1">
            {!confirmClear ? (
              <button
                type="button"
                onClick={() => setConfirmClear(true)}
                className="w-full flex items-center gap-2 px-2.5 py-2 rounded-lg text-xs text-zinc-500 hover:text-zinc-300 hover:bg-[#14171F] transition-colors cursor-pointer"
              >
                <RotateCcw className="w-3.5 h-3.5 shrink-0" />
                Manage Data
              </button>
            ) : (
              <div className="p-2.5 rounded-lg bg-[#12151C] border border-[#232734] space-y-2">
                <p className="text-[11px] text-zinc-400">Clear logs or restore sample data?</p>
                <div className="flex items-center gap-1.5">
                  <button
                    type="button"
                    onClick={handleClearAllLogs}
                    className="flex-1 py-1.5 px-2 rounded bg-red-500/15 text-red-300 hover:bg-red-500/25 text-[11px] font-medium cursor-pointer"
                  >
                    Clear All
                  </button>
                  <button
                    type="button"
                    onClick={handleRestoreSample}
                    className="flex-1 py-1.5 px-2 rounded bg-[#1D212B] text-zinc-200 hover:bg-[#262B38] text-[11px] font-medium cursor-pointer"
                  >
                    Sample
                  </button>
                </div>
                <button
                  type="button"
                  onClick={() => setConfirmClear(false)}
                  className="w-full py-1 text-[11px] text-zinc-500 hover:text-zinc-300 cursor-pointer"
                >
                  Cancel
                </button>
              </div>
            )}
          </div>
        </div>
      </aside>

      {/* Mobile Compact Top Header */}
      <header className="lg:hidden sticky top-0 z-30 h-13 px-4 bg-[#0D0F14]/90 backdrop-blur-md border-b border-[#1D2029] flex items-center justify-between gap-4">
        <span className="font-display text-base font-bold tracking-tight text-zinc-100 whitespace-nowrap shrink-0">
          IronLog
        </span>

        <div className="flex items-center gap-1 p-0.5 bg-[#090A0D] border border-[#1E222B] rounded-lg">
          {(['kg', 'lb'] as WeightUnit[]).map((u) => (
            <button
              key={u}
              type="button"
              onClick={() => setUnit(u)}
              className={`px-2.5 py-1 text-xs font-mono font-medium rounded-md transition-colors cursor-pointer ${
                unit === u ? 'bg-[#1D212B] text-zinc-100' : 'text-zinc-500'
              }`}
            >
              {u}
            </button>
          ))}
        </div>
      </header>

      {/* Main Content Canvas */}
      <main className="flex-1 lg:pl-64 pb-20 lg:pb-10">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-6 sm:py-8">
          {activeTab === 'train' && (
            <TrainView
              exercises={exercises}
              selectedExerciseId={selectedExerciseId}
              onSelectExercise={setSelectedExerciseId}
              sets={sets}
              trophies={trophies}
              unit={unit}
              onLogSet={handleLogSet}
              onDeleteSet={handleDeleteSet}
            />
          )}

          {activeTab === 'progress' && (
            <ProgressView
              exercises={exercises}
              sets={sets}
              trophies={trophies}
              unit={unit}
              onTrainExercise={handleSelectAndTrain}
            />
          )}

          {activeTab === 'exercises' && (
            <ExercisesView
              exercises={exercises}
              sets={sets}
              unit={unit}
              onSelectAndTrain={handleSelectAndTrain}
              onAddExercise={handleAddExercise}
            />
          )}

          {activeTab === 'trophies' && (
            <TrophiesView
              trophies={trophies}
              sets={sets}
              unit={unit}
              onTrainExercise={handleSelectAndTrain}
            />
          )}
        </div>
      </main>

      {/* Mobile Bottom Navigation */}
      <nav
        aria-label="Mobile navigation"
        className="lg:hidden fixed bottom-0 left-0 right-0 z-30 h-16 bg-[#0D0F14]/95 backdrop-blur-md border-t border-[#1D2029] grid grid-cols-4 items-center"
      >
        {navItems.map((item) => {
          const Icon = item.icon;
          const isActive = activeTab === item.id;
          return (
            <button
              key={item.id}
              type="button"
              onClick={() => setActiveTab(item.id)}
              className={`h-full flex flex-col items-center justify-center gap-1 transition-colors cursor-pointer ${
                isActive ? 'text-zinc-100' : 'text-zinc-500'
              }`}
            >
              <Icon className="w-5 h-5" />
              <span className="text-[11px] font-medium whitespace-nowrap">{item.label}</span>
            </button>
          );
        })}
      </nav>

      {/* Subtle Quick Confirmation Toast (for non-PR sets) */}
      {quickToast && (
        <div
          role="status"
          className="fixed bottom-20 lg:bottom-6 right-4 sm:right-6 z-40 flex items-center gap-2 px-4 py-2.5 rounded-lg bg-[#161922] border border-[#2A2F3D] text-xs font-medium text-zinc-100 shadow-lg"
        >
          <Check className="w-3.5 h-3.5 text-emerald-400 shrink-0" />
          <span>{quickToast}</span>
        </div>
      )}

      {/* Trophy Achievement Pop-up on Progressive Overload */}
      <TrophyModal
        achievement={activeTrophyModal}
        unit={unit}
        onClose={() => setActiveTrophyModal(null)}
        onViewTrophies={() => setActiveTab('trophies')}
      />
    </div>
  );
}
