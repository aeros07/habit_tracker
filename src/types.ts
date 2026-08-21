export type Priority = 'high' | 'medium' | 'low';
export type HabitCategory = 'Kesehatan' | 'Produktivitas' | 'Belajar' | 'Mindfulness' | 'Finansial' | 'Keluarga' | 'Lainnya';
export type TimeOfDay = 'morning' | 'afternoon' | 'evening' | 'anytime';
export type FocusMode = 'pomodoro' | 'deep' | 'short_break' | 'long_break' | 'custom';

export interface Habit {
  id: string;
  title: string;
  description?: string;
  category: HabitCategory;
  color: string;
  icon: string;
  frequency: 'daily' | 'weekly';
  targetDaysPerWeek: number;
  currentStreak: number;
  bestStreak: number;
  completedDates: string[]; // YYYY-MM-DD
  timeOfDay: TimeOfDay;
  cue?: string; // Atomic habit trigger (Pemicu)
  reward?: string; // Atomic habit reward (Hadiah)
  archived?: boolean;
  createdAt: string;
}

export interface SubTask {
  id: string;
  title: string;
  completed: boolean;
  estimatedMinutes?: number;
}

export interface Task {
  id: string;
  title: string;
  description?: string;
  priority: Priority;
  category: string;
  dueDate?: string; // YYYY-MM-DD
  estimatedMinutes: number;
  actualMinutes?: number;
  completed: boolean;
  completedAt?: string;
  subtasks: SubTask[];
  tags: string[];
  parentGoal?: string;
  createdAt: string;
}

export interface FocusSession {
  id: string;
  taskId?: string;
  taskTitle?: string;
  durationMinutes: number;
  mode: FocusMode;
  completedAt: string;
}

export interface Achievement {
  id: string;
  title: string;
  description: string;
  icon: string;
  category: 'habit' | 'task' | 'focus' | 'level';
  requirement: number;
  unlockedAt?: string;
}

export interface CachedTrack {
  id: string;
  name: string;
  size: number;
  type: string;
  blob?: Blob;
  duration?: number;
  createdAt: string;
}

export interface UserProfile {
  name: string;
  level: number;
  xp: number;
  totalFocusMinutes: number;
  totalHabitsCompleted: number;
  totalTasksCompleted: number;
  streakDays: number;
  soundEnabled: boolean;
  ambientSound: string; // 'none' | 'rain' | 'whitenoise' | 'alpha' | 'forest' | 'waves' | custom ID
  ambientVolume: number;
}

export interface AIDecomposedResult {
  summary: string;
  estimatedTotalMinutes: number;
  difficulty: string;
  tips: string[];
  subtasks: {
    title: string;
    description: string;
    estimatedMinutes: number;
    priority: Priority;
    category: string;
  }[];
}

export interface AIHabitCoachAdvice {
  headline: string;
  analysis: string;
  habitStackAdvice: string;
  actionableTips: string[];
  recommendedHabits: {
    title: string;
    category: HabitCategory;
    frequency: 'daily' | 'weekly';
    cue: string;
    reward: string;
  }[];
}

export interface ChatMessage {
  id: string;
  role: 'user' | 'assistant';
  content: string;
  timestamp: string;
}

export interface AuthUser {
  id: string;
  name: string;
  email: string;
  avatar: string;
  focusGoal?: string;
  role?: 'user' | 'pro' | 'admin';
  createdAt: string;
}

export type AppView = 'landing' | 'auth' | 'app';
export type AuthMode = 'login' | 'register' | 'forgot';
