import { Habit, Task, Achievement, UserProfile } from '../types';
import { getTodayString } from '../utils/dateUtils';

const today = getTodayString();
const yesterday = (() => {
  const d = new Date();
  d.setDate(d.getDate() - 1);
  const year = d.getFullYear();
  const month = String(d.getMonth() + 1).padStart(2, '0');
  const day = String(d.getDate()).padStart(2, '0');
  return `${year}-${month}-${day}`;
})();

const twoDaysAgo = (() => {
  const d = new Date();
  d.setDate(d.getDate() - 2);
  const year = d.getFullYear();
  const month = String(d.getMonth() + 1).padStart(2, '0');
  const day = String(d.getDate()).padStart(2, '0');
  return `${year}-${month}-${day}`;
})();

export const INITIAL_HABITS: Habit[] = [
  {
    id: 'habit-1',
    title: 'Minum 2 Gelas Air Putih',
    description: 'Hidrasi tubuh di pagi hari untuk menyalakan metabolisme & energi',
    category: 'Kesehatan',
    color: '#0284c7', // Sky Blue
    icon: 'Droplets',
    frequency: 'daily',
    targetDaysPerWeek: 7,
    currentStreak: 3,
    bestStreak: 7,
    completedDates: [twoDaysAgo, yesterday, today],
    timeOfDay: 'morning',
    cue: 'Tepat saat bangun tidur dan turun dari tempat tidur',
    reward: 'Merasa tubuh segar & bersemangat',
    createdAt: new Date().toISOString()
  },
  {
    id: 'habit-2',
    title: 'Membaca Buku 15 Menit',
    description: 'Perluas wawasan dan tingkatkan konsentrasi membaca literatur',
    category: 'Belajar',
    color: '#7c3aed', // Purple
    icon: 'BookOpen',
    frequency: 'daily',
    targetDaysPerWeek: 6,
    currentStreak: 2,
    bestStreak: 5,
    completedDates: [twoDaysAgo, yesterday],
    timeOfDay: 'evening',
    cue: 'Setelah mandi sore & bersiap santai',
    reward: 'Wawasan baru & tidur lebih lelap',
    createdAt: new Date().toISOString()
  },
  {
    id: 'habit-3',
    title: 'Sesi Deep Focus 45 Menit',
    description: 'Kerjakan target paling penting tanpa notifikasi smartphone',
    category: 'Produktivitas',
    color: '#ea580c', // Orange
    icon: 'Flame',
    frequency: 'daily',
    targetDaysPerWeek: 5,
    currentStreak: 2,
    bestStreak: 6,
    completedDates: [twoDaysAgo, yesterday],
    timeOfDay: 'morning',
    cue: 'Begitu membuka laptop di ruang kerja',
    reward: 'Rasa lega menyelesaikan tugas krusial',
    createdAt: new Date().toISOString()
  },
  {
    id: 'habit-4',
    title: 'Meditasi & Bernapas Sadar 5 Menit',
    description: 'Tenangkan pikiran dan kurangi stres dengan pernapasan teratur',
    category: 'Mindfulness',
    color: '#059669', // Emerald
    icon: 'HeartHandshake',
    frequency: 'daily',
    targetDaysPerWeek: 7,
    currentStreak: 1,
    bestStreak: 4,
    completedDates: [yesterday],
    timeOfDay: 'morning',
    cue: 'Sebelum memulai sesi kerja pertama',
    reward: 'Pikiran jernih tanpa kecemasan',
    createdAt: new Date().toISOString()
  },
  {
    id: 'habit-5',
    title: 'Peregangan Otot & Olahraga Ringan',
    description: 'Peregangan leher, punggung, dan push-up/plank 10 menit',
    category: 'Kesehatan',
    color: '#e11d48', // Rose
    icon: 'Activity',
    frequency: 'daily',
    targetDaysPerWeek: 5,
    currentStreak: 0,
    bestStreak: 3,
    completedDates: [twoDaysAgo],
    timeOfDay: 'afternoon',
    cue: 'Saat jam istirahat siang pukul 12.30',
    reward: 'Badan lentur dan tidak pegal',
    createdAt: new Date().toISOString()
  }
];

export const INITIAL_TASKS: Task[] = [
  {
    id: 'task-1',
    title: 'Menyusun Rencana & Prioritas Mingguan',
    description: 'Identifikasi 3 kemenangan besar (Big Wins) untuk minggu ini',
    priority: 'high',
    category: 'Produktivitas',
    dueDate: today,
    estimatedMinutes: 25,
    completed: true,
    completedAt: new Date().toISOString(),
    subtasks: [
      { id: 'sub-1', title: 'Tinjau tugas yang tertunda minggu lalu', completed: true },
      { id: 'sub-2', title: 'Tentukan 3 target kunci minggu ini', completed: true },
      { id: 'sub-3', title: 'Blokir jadwal waktu di kalender', completed: true }
    ],
    tags: ['Planning', 'Fokus'],
    parentGoal: 'Manajemen Waktu Efektif',
    createdAt: new Date().toISOString()
  },
  {
    id: 'task-2',
    title: 'Menyiapkan Materi Presentasi Proyek',
    description: 'Buat 8 slide inti untuk presentasi progres kepada tim',
    priority: 'high',
    category: 'Kerja',
    dueDate: today,
    estimatedMinutes: 45,
    completed: false,
    subtasks: [
      { id: 'sub-4', title: 'Kumpulkan data metrik pencapaian', completed: true },
      { id: 'sub-5', title: 'Buat slide visual dan diagram alur', completed: false },
      { id: 'sub-6', title: 'Latihan presentasi 1 kali', completed: false }
    ],
    tags: ['Presentasi', 'Prioritas'],
    parentGoal: 'Proyek Q3',
    createdAt: new Date().toISOString()
  },
  {
    id: 'task-3',
    title: 'Review Pengeluaran & Anggaran Bulanan',
    description: 'Catat pengeluaran mingguan dan cek alokasi tabungan',
    priority: 'medium',
    category: 'Finansial',
    dueDate: today,
    estimatedMinutes: 20,
    completed: false,
    subtasks: [
      { id: 'sub-7', title: 'Cek mutasi rekening & e-wallet', completed: false },
      { id: 'sub-8', title: 'Update spreadsheet catatan keuangan', completed: false }
    ],
    tags: ['Keuangan', 'Pribadi'],
    createdAt: new Date().toISOString()
  },
  {
    id: 'task-4',
    title: 'Merawat Ruang Kerja & Meja Belajar',
    description: 'Bersihkan meja dan susun buku serta kabel agar rapi dan fokus',
    priority: 'low',
    category: 'Pribadi',
    dueDate: today,
    estimatedMinutes: 15,
    completed: false,
    subtasks: [],
    tags: ['Declutter'],
    createdAt: new Date().toISOString()
  }
];

export const INITIAL_USER_PROFILE: UserProfile = {
  name: 'Sobat Fokus',
  level: 2,
  xp: 140,
  totalFocusMinutes: 70,
  totalHabitsCompleted: 9,
  totalTasksCompleted: 4,
  streakDays: 3,
  soundEnabled: true,
  ambientSound: 'none',
  ambientVolume: 0.6
};

export const INITIAL_ACHIEVEMENTS: Achievement[] = [
  {
    id: 'ach-1',
    title: 'Langkah Pertama',
    description: 'Selesaikan kebiasaan pertama Anda',
    icon: 'Sparkles',
    category: 'habit',
    requirement: 1,
    unlockedAt: new Date().toISOString()
  },
  {
    id: 'ach-2',
    title: 'Konsistensi 3 Hari',
    description: 'Pertahankan streak kebiasaan selama 3 hari berturut-turut',
    icon: 'Flame',
    category: 'habit',
    requirement: 3,
    unlockedAt: new Date().toISOString()
  },
  {
    id: 'ach-3',
    title: 'Streak Master 7 Hari',
    description: 'Raih streak kebiasaan selama 7 hari tanpa terputus',
    icon: 'Zap',
    category: 'habit',
    requirement: 7
  },
  {
    id: 'ach-4',
    title: 'Fokus Pemula',
    description: 'Selesaikan 25 menit sesi fokus terfokus',
    icon: 'Clock',
    category: 'focus',
    requirement: 25,
    unlockedAt: new Date().toISOString()
  },
  {
    id: 'ach-5',
    title: 'Deep Focus Master (100 Menit)',
    description: 'Kumpulkan total 100 menit waktu fokus berkualitas',
    icon: 'Timer',
    category: 'focus',
    requirement: 100
  },
  {
    id: 'ach-6',
    title: 'Goal Crusher',
    description: 'Selesaikan 5 tugas terencana dengan tuntas',
    icon: 'CheckCircle2',
    category: 'task',
    requirement: 5
  },
  {
    id: 'ach-7',
    title: 'Pecah Target dengan AI',
    description: 'Gunakan AI Target Decomposer untuk memecah proyek besar',
    icon: 'Bot',
    category: 'task',
    requirement: 1
  },
  {
    id: 'ach-8',
    title: 'Level 5: Master Disiplin',
    description: 'Raih Level 5 dengan mengumpulkan 400 XP',
    icon: 'Crown',
    category: 'level',
    requirement: 5
  }
];

export const HABIT_CATEGORIES: { name: string; color: string; bg: string; icon: string }[] = [
  { name: 'Kesehatan', color: 'text-sky-600 dark:text-sky-400', bg: 'bg-sky-50 dark:bg-sky-950/50 border-sky-200 dark:border-sky-800', icon: 'Droplets' },
  { name: 'Produktivitas', color: 'text-amber-600 dark:text-amber-400', bg: 'bg-amber-50 dark:bg-amber-950/50 border-amber-200 dark:border-amber-800', icon: 'Flame' },
  { name: 'Belajar', color: 'text-purple-600 dark:text-purple-400', bg: 'bg-purple-50 dark:bg-purple-950/50 border-purple-200 dark:border-purple-800', icon: 'BookOpen' },
  { name: 'Mindfulness', color: 'text-emerald-600 dark:text-emerald-400', bg: 'bg-emerald-50 dark:bg-emerald-950/50 border-emerald-200 dark:border-emerald-800', icon: 'HeartHandshake' },
  { name: 'Finansial', color: 'text-emerald-600 dark:text-emerald-400', bg: 'bg-emerald-50 dark:bg-emerald-950/50 border-emerald-200 dark:border-emerald-800', icon: 'Wallet' },
  { name: 'Keluarga', color: 'text-pink-600 dark:text-pink-400', bg: 'bg-pink-50 dark:bg-pink-950/50 border-pink-200 dark:border-pink-800', icon: 'Users' },
  { name: 'Lainnya', color: 'text-indigo-600 dark:text-indigo-400', bg: 'bg-indigo-50 dark:bg-indigo-950/50 border-indigo-200 dark:border-indigo-800', icon: 'Star' }
];

export const HABIT_COLORS = [
  { name: 'Sky', hex: '#0284c7' },
  { name: 'Purple', hex: '#7c3aed' },
  { name: 'Emerald', hex: '#059669' },
  { name: 'Amber', hex: '#d97706' },
  { name: 'Rose', hex: '#e11d48' },
  { name: 'Indigo', hex: '#4f46e5' },
  { name: 'Teal', hex: '#0d9488' },
  { name: 'Orange', hex: '#ea580c' }
];
