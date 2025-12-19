export interface UserProfile {
  name: string;
  age: number;
  gender: 'male' | 'female' | 'other';
  height: number; // cm
  weight: number; // kg
  bodyFat?: number; // %
  experience: 'beginner' | 'intermediate' | 'advanced';
  injuries: string;
  dietaryPreferences: string; // e.g., "Vegan", "No nuts"
  goal: 'lean_bulk' | 'aggressive_bulk' | 'recomp';
}

export interface MacroSplit {
  protein: number;
  carbs: number;
  fats: number;
  calories: number;
}

export interface MealItem {
  name: string;
  amount: string;
  macros: { p: number; c: number; f: number };
}

export interface Meal {
  id: string;
  type: 'Breakfast' | 'Lunch' | 'Dinner' | 'Pre-Workout' | 'Post-Workout' | 'Snack';
  timing: string;
  items: MealItem[];
  reasoning: string; // The "Why"
  alternatives: string[]; // AI Swaps
}

export interface Exercise {
  name: string;
  sets: string;
  reps: string;
  cues: string;
}

export interface Workout {
  title: string;
  durationMin: number;
  warmup: string;
  exercises: Exercise[];
}

export interface NutritionPlan {
  dailyTargets: MacroSplit;
  hydrationGoal: number; // liters
  supplementation: string[];
  meals: Meal[];
  focus: string; // e.g., "High Carb Leg Day"
  workout: Workout;
}

export interface WorkoutLog {
  date: string;
  exercise: string;
  sets: number;
  reps: number;
  weight: number;
  rpe: number; // 1-10
}

export interface DailyStats {
  date: string;
  weight: number;
  sleepHours: number;
  recoveryScore: number; // 1-100
  adherence: number; // 1-100
}

export interface ChatMessage {
  role: 'user' | 'model';
  content: string;
  timestamp: number;
}
