import React, { useMemo, useState } from 'react';
import { ArrowUpRight, Dumbbell, Plus, Search, X } from 'lucide-react';
import { EquipmentType, Exercise, MuscleGroup, SetEntry, WeightUnit } from '../types/gym';
import { formatWeight, getExerciseRecords } from '../utils/overload';

interface ExercisesViewProps {
  exercises: Exercise[];
  sets: SetEntry[];
  unit: WeightUnit;
  onSelectAndTrain: (exerciseId: string) => void;
  onAddExercise: (exercise: Omit<Exercise, 'id' | 'isCustom'>) => void;
}

const MUSCLE_GROUPS: Array<'All' | MuscleGroup> = [
  'All',
  'Back',
  'Chest',
  'Shoulders',
  'Arms',
  'Legs',
  'Core',
];

const EQUIPMENT_OPTIONS: EquipmentType[] = [
  'Machine',
  'Cable',
  'Dumbbell',
  'Barbell',
  'Smith Machine',
  'Bodyweight',
];

export const ExercisesView: React.FC<ExercisesViewProps> = ({
  exercises,
  sets,
  unit,
  onSelectAndTrain,
  onAddExercise,
}) => {
  const [search, setSearch] = useState('');
  const [muscleFilter, setMuscleFilter] = useState<'All' | MuscleGroup>('All');
  const [showCreateModal, setShowCreateModal] = useState(false);

  const [newName, setNewName] = useState('');
  const [newMuscle, setNewMuscle] = useState<MuscleGroup>('Back');
  const [newEquipment, setNewEquipment] = useState<EquipmentType>('Machine');
  const [newUnilateral, setNewUnilateral] = useState(false);

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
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
  }, [exercises, search, muscleFilter]);

  const handleCreate = (e: React.FormEvent) => {
    e.preventDefault();
    const trimmed = newName.trim();
    if (!trimmed) return;
    onAddExercise({
      name: trimmed,
      muscleGroup: newMuscle,
      equipment: newEquipment,
      isUnilateral: newUnilateral,
    });
    setNewName('');
    setNewUnilateral(false);
    setShowCreateModal(false);
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div>
          <h1 className="text-2xl font-semibold text-zinc-100 tracking-tight">
            Exercise Directory
          </h1>
          <p className="text-sm text-zinc-400 mt-0.5">
            {exercises.length} exercises across all major muscle groups. Select any movement to log sets.
          </p>
        </div>

        <button
          type="button"
          onClick={() => setShowCreateModal(true)}
          className="inline-flex items-center gap-2 px-4 py-2 rounded-lg bg-zinc-100 hover:bg-white text-zinc-950 text-sm font-semibold transition-colors whitespace-nowrap shrink-0 self-start sm:self-auto cursor-pointer"
        >
          <Plus className="w-4 h-4" />
          New Exercise
        </button>
      </div>

      {/* Search + Muscle Group Filter */}
      <div className="flex flex-col md:flex-row gap-3">
        <div className="relative flex-1">
          <Search className="w-4 h-4 text-zinc-500 absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search exercises (e.g. Unilateral row, Recline curl, Incline smith press...)"
            className="w-full pl-10 pr-4 py-2.5 text-sm bg-[#111318] border border-[#222630] rounded-lg text-zinc-100 placeholder:text-zinc-500 focus:outline-none focus:border-zinc-500"
          />
        </div>

        <div className="flex items-center gap-1 p-1 bg-[#111318] border border-[#222630] rounded-lg overflow-x-auto">
          {MUSCLE_GROUPS.map((group) => (
            <button
              key={group}
              type="button"
              onClick={() => setMuscleFilter(group)}
              className={`px-3 py-1.5 text-xs font-medium rounded-md transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                muscleFilter === group
                  ? 'bg-zinc-100 text-zinc-950'
                  : 'text-zinc-400 hover:text-zinc-200'
              }`}
            >
              {group}
            </button>
          ))}
        </div>
      </div>

      {/* Exercise Cards Grid */}
      {filtered.length === 0 ? (
        <div className="bg-[#111318] border border-dashed border-[#222630] rounded-xl py-12 px-4 text-center">
          <Dumbbell className="w-6 h-6 text-zinc-600 mx-auto mb-2" />
          <p className="text-sm font-medium text-zinc-300">No matching exercises found</p>
          <p className="text-xs text-zinc-500 mt-1">
            Try clearing your search filter or create a custom exercise.
          </p>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-3">
          {filtered.map((ex) => {
            const rec = getExerciseRecords(ex.id, sets);
            return (
              <div
                key={ex.id}
                onClick={() => onSelectAndTrain(ex.id)}
                role="button"
                tabIndex={0}
                onKeyDown={(e) => {
                  if (e.key === 'Enter' || e.key === ' ') {
                    e.preventDefault();
                    onSelectAndTrain(ex.id);
                  }
                }}
                className="group bg-[#111318] border border-[#222630] hover:border-[#373D4E] rounded-xl p-4 flex flex-col justify-between gap-4 transition-colors cursor-pointer"
              >
                <div className="flex items-start justify-between gap-3">
                  <div className="min-w-0">
                    <div className="text-xs text-zinc-400 flex items-center gap-1.5">
                      <span>{ex.muscleGroup}</span>
                      <span aria-hidden="true">·</span>
                      <span>{ex.equipment}</span>
                      {ex.isUnilateral && (
                        <>
                          <span aria-hidden="true">·</span>
                          <span>Unilateral</span>
                        </>
                      )}
                    </div>
                    <h3 className="text-base font-semibold text-zinc-100 mt-1 truncate">
                      {ex.name}
                    </h3>
                  </div>

                  <span className="w-8 h-8 rounded-lg bg-[#171A22] border border-[#252A36] group-hover:bg-zinc-100 group-hover:text-zinc-950 text-zinc-400 flex items-center justify-center transition-colors shrink-0">
                    <ArrowUpRight className="w-4 h-4" />
                  </span>
                </div>

                <div className="flex items-center justify-between pt-3 border-t border-[#1C2029] text-xs">
                  <div className="font-mono text-zinc-300">
                    {rec.totalSets > 0 ? (
                      <>
                        Best: <span className="text-zinc-100 font-semibold">{formatWeight(rec.maxWeightKg, unit)}</span>
                        <span className="text-zinc-500"> · </span>
                        <span className="text-emerald-400">{rec.maxReps} max reps</span>
                      </>
                    ) : (
                      <span className="text-zinc-500">Not logged yet</span>
                    )}
                  </div>
                  <span className="font-mono text-zinc-500">
                    {rec.totalSets} {rec.totalSets === 1 ? 'set' : 'sets'}
                  </span>
                </div>
              </div>
            );
          })}
        </div>
      )}

      {/* Custom Exercise Modal */}
      {showCreateModal && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/70 backdrop-blur-sm"
          role="dialog"
          aria-modal="true"
          onClick={() => setShowCreateModal(false)}
        >
          <div
            onClick={(e) => e.stopPropagation()}
            className="w-full max-w-md bg-[#12141A] border border-[#282D3A] rounded-2xl p-6 shadow-2xl"
          >
            <div className="flex items-center justify-between mb-4">
              <h2 className="text-lg font-semibold text-zinc-100">Add Custom Exercise</h2>
              <button
                type="button"
                onClick={() => setShowCreateModal(false)}
                className="w-8 h-8 rounded-lg flex items-center justify-center text-zinc-400 hover:text-zinc-100 hover:bg-[#1C1F28] cursor-pointer"
                aria-label="Close modal"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <form onSubmit={handleCreate} className="space-y-4">
              <div>
                <label htmlFor="custom-ex-name" className="block text-xs font-medium text-zinc-300 mb-1.5">
                  Exercise Name
                </label>
                <input
                  id="custom-ex-name"
                  type="text"
                  required
                  value={newName}
                  onChange={(e) => setNewName(e.target.value)}
                  placeholder="e.g. Pendulum Squat"
                  className="w-full px-3 py-2.5 text-sm bg-[#090A0D] border border-[#252935] rounded-lg text-zinc-100 placeholder:text-zinc-600 focus:outline-none focus:border-zinc-400"
                  autoFocus
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label htmlFor="custom-ex-muscle" className="block text-xs font-medium text-zinc-300 mb-1.5">
                    Muscle Group
                  </label>
                  <select
                    id="custom-ex-muscle"
                    value={newMuscle}
                    onChange={(e) => setNewMuscle(e.target.value as MuscleGroup)}
                    className="w-full px-3 py-2.5 text-sm bg-[#090A0D] border border-[#252935] rounded-lg text-zinc-100 focus:outline-none focus:border-zinc-400"
                  >
                    {(['Back', 'Chest', 'Shoulders', 'Arms', 'Legs', 'Core'] as MuscleGroup[]).map(
                      (m) => (
                        <option key={m} value={m}>
                          {m}
                        </option>
                      )
                    )}
                  </select>
                </div>

                <div>
                  <label htmlFor="custom-ex-equip" className="block text-xs font-medium text-zinc-300 mb-1.5">
                    Equipment
                  </label>
                  <select
                    id="custom-ex-equip"
                    value={newEquipment}
                    onChange={(e) => setNewEquipment(e.target.value as EquipmentType)}
                    className="w-full px-3 py-2.5 text-sm bg-[#090A0D] border border-[#252935] rounded-lg text-zinc-100 focus:outline-none focus:border-zinc-400"
                  >
                    {EQUIPMENT_OPTIONS.map((eq) => (
                      <option key={eq} value={eq}>
                        {eq}
                      </option>
                    ))}
                  </select>
                </div>
              </div>

              <label className="flex items-center gap-2.5 text-xs text-zinc-300 cursor-pointer pt-1">
                <input
                  type="checkbox"
                  checked={newUnilateral}
                  onChange={(e) => setNewUnilateral(e.target.checked)}
                  className="w-4 h-4 rounded border-[#2A2F3C] bg-[#090A0D] accent-zinc-100"
                />
                Unilateral (single-limb) movement
              </label>

              <div className="flex items-center justify-end gap-2 pt-2">
                <button
                  type="button"
                  onClick={() => setShowCreateModal(false)}
                  className="px-4 py-2 rounded-lg text-sm font-medium text-zinc-400 hover:text-zinc-200 cursor-pointer"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-4 py-2 rounded-lg bg-zinc-100 hover:bg-white text-zinc-950 text-sm font-semibold cursor-pointer"
                >
                  Add Exercise
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};
