export type MuscleGroup = 'Chest' | 'Back' | 'Shoulders' | 'Arms' | 'Legs' | 'Core';

export type WeightUnit = 'kg' | 'lb';

export type EquipmentType =
  | 'Machine'
  | 'Cable'
  | 'Dumbbell'
  | 'Barbell'
  | 'Smith Machine'
  | 'Bodyweight';

export interface Exercise {
  id: string;
  name: string;
  muscleGroup: MuscleGroup;
  equipment: EquipmentType;
  aliases?: string[];
  isCustom?: boolean;
  isUnilateral?: boolean;
}

export interface SetEntry {
  id: string;
  exerciseId: string;
  /** Weight normalized in kilograms for accurate cross-unit progressive overload tracking */
  weightKg: number;
  reps: number;
  /** ISO date string YYYY-MM-DD */
  date: string;
  /** Epoch milliseconds when logged */
  createdAt: number;
  notes?: string;
}

export type OverloadType = 'WEIGHT_PR' | 'REP_PR' | 'EST_1RM_PR' | 'VOLUME_PR';

export interface TrophyAchievement {
  id: string;
  exerciseId: string;
  exerciseName: string;
  muscleGroup: MuscleGroup;
  type: OverloadType;
  title: string;
  message: string;
  /** Weight in kg at the time of PR */
  weightKg: number;
  reps: number;
  /** Improvement delta string, e.g. "+2.5 kg" or "+2 reps" */
  deltaLabel: string;
  date: string;
  unlockedAt: number;
  setId: string;
}

export interface SessionPoint {
  date: string;
  label: string;
  topWeightKg: number;
  maxReps: number;
  totalReps: number;
  bestSetVolumeKg: number;
  totalVolumeKg: number;
  bestEst1RmKg: number;
  setsCount: number;
  hasPr: boolean;
  sets: SetEntry[];
}
