import { create } from "zustand";

export interface CheckInData {
  sleepHours: number;
  sleepQuality: number;
  hrvScore?: number;
  restingHR?: number;
  energyLevel: number;
  stressLevel: number;
  muscleSoreness: number;
  mood: string;
  timeAvailable: number;
}

export interface WorkoutPlan {
  type: string;
  title: string;
  duration: number;
  intensity: string;
  warmup: Array<{ exercise: string; duration: string }>;
  mainWorkout: Array<{
    exercise: string;
    sets: number;
    reps: string;
    rest: string;
    notes: string;
  }>;
  cooldown: Array<{ exercise: string; duration: string }>;
  coachNote: string;
}

export interface CheckInResult {
  readinessScore: number;
  recommendation: string;
  primaryFactors: string[];
  concerns: string[];
  workout: WorkoutPlan;
  coachMessage: string;
  checkInId: string;
  workoutId: string;
  decisionId: string;
  processingTime: number;
}

interface AppState {
  userId: string | null;
  userName: string | null;
  currentCheckIn: CheckInData | null;
  currentResult: CheckInResult | null;
  isProcessing: boolean;
  demoMode: boolean;

  setUser: (id: string, name: string) => void;
  setCheckIn: (data: CheckInData) => void;
  setResult: (result: CheckInResult) => void;
  setProcessing: (v: boolean) => void;
  setDemoMode: (v: boolean) => void;
  reset: () => void;
}

export const useAppStore = create<AppState>((set) => ({
  userId: null,
  userName: null,
  currentCheckIn: null,
  currentResult: null,
  isProcessing: false,
  demoMode: false,

  setUser: (id, name) => set({ userId: id, userName: name }),
  setCheckIn: (data) => set({ currentCheckIn: data }),
  setResult: (result) => set({ currentResult: result, isProcessing: false }),
  setProcessing: (v) => set({ isProcessing: v }),
  setDemoMode: (v) => set({ demoMode: v }),
  reset: () =>
    set({
      currentCheckIn: null,
      currentResult: null,
      isProcessing: false,
    }),
}));
