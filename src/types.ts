// Shared domain types for the whole app.

export type Difficulty = 1 | 2 | 3 | 4 | 5

export interface ExerciseEntry {
  id: string
  name: string
  sets: number
  reps: number
  weightKg?: number
}

export interface Workout {
  id: string
  date: string // ISO yyyy-MM-dd
  title: string
  exercises: ExerciseEntry[]
  difficulty: Difficulty // 1 = bardzo łatwo, 5 = maksymalny wysiłek
  durationMin?: number
  notes?: string
  sharedWithTrainer: boolean
  createdAt: number
}

export type ScheduleStatus = 'planned' | 'done' | 'skipped'

export interface ScheduledTraining {
  id: string
  date: string // ISO yyyy-MM-dd
  title: string
  focus?: string // np. "Nogi", "Push", "Cardio"
  plannedExercises?: string
  status: ScheduleStatus
  createdAt: number
}

export interface Goal {
  id: string
  title: string
  description?: string
  metric?: string // np. "Waga", "Martwy ciąg"
  startValue?: number
  targetValue?: number
  currentValue?: number
  unit?: string // np. "kg"
  deadline?: string // ISO yyyy-MM-dd
  done: boolean
  createdAt: number
}

export interface BodyMetric {
  id: string
  date: string // ISO yyyy-MM-dd
  heightCm?: number
  weightKg?: number
  bodyFatPct?: number
  muscleMassPct?: number
  waterPct?: number
  waistCm?: number
  notes?: string
  createdAt: number
}

export interface Meal {
  id: string
  date: string // ISO yyyy-MM-dd
  name: string
  time?: string // HH:mm
  kcal: number
  proteinG: number
  carbsG: number
  fatG: number
  createdAt: number
}

export type SupplementTime = 'rano' | 'południe' | 'wieczór' | 'trening'

export interface Supplement {
  id: string
  name: string
  dose?: string // np. "1000 mg", "1 tabletka"
  time: SupplementTime
  takenDates: string[] // ISO yyyy-MM-dd dla których przyjęto
  createdAt: number
}

export interface Profile {
  displayName?: string
  trainerEmail?: string
  dailyKcalTarget?: number
  proteinTargetG?: number
  carbsTargetG?: number
  fatTargetG?: number
  updatedAt?: number
}
