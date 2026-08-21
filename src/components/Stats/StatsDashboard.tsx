import React, { useState } from 'react';
import { 
  Trophy, 
  Flame, 
  CheckCircle2, 
  Timer, 
  Sparkles, 
  Download, 
  Upload, 
  RotateCcw, 
  Crown, 
  Award, 
  Layers, 
  Check, 
  Lock
} from 'lucide-react';
import { Habit, Task, FocusSession, UserProfile, Achievement } from '../../types';
import { calculateLevelData } from '../../utils/dateUtils';
import { DynamicIcon } from '../common/DynamicIcon';
import { HABIT_CATEGORIES } from '../../data/initialData';
import { soundManager } from '../../utils/audio';

interface StatsDashboardProps {
  habits: Habit[];
  tasks: Task[];
  sessions: FocusSession[];
  userProfile: UserProfile;
  setUserProfile: React.Dispatch<React.SetStateAction<UserProfile>>;
  achievements: Achievement[];
  onResetData: () => void;
  onImportData: (importedData: unknown) => void;
}

export const StatsDashboard: React.FC<StatsDashboardProps> = ({
  habits,
  tasks,
  sessions,
  userProfile,
  achievements,
  onResetData,
  onImportData
}) => {
  const [showResetConfirm, setShowResetConfirm] = useState(false);
  const levelInfo = calculateLevelData(userProfile.xp);

  // Total calculations
  const totalHabitsLogged = habits.reduce((acc, h) => acc + h.completedDates.length, 0);
  const totalTasksCompleted = tasks.filter(t => t.completed).length;
  const totalFocusMinutes = sessions.reduce((acc, s) => acc + s.durationMinutes, 0);
  const maxStreak = habits.length > 0 ? Math.max(...habits.map(h => h.bestStreak), 0) : 0;

  // Export data as JSON file
  const handleExportData = () => {
    const exportPayload = {
      version: '1.0',
      exportedAt: new Date().toISOString(),
      userProfile,
      habits,
      tasks,
      sessions,
      achievements
    };

    const blob = new Blob([JSON.stringify(exportPayload, null, 2)], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `HabitMaster_Backup_${new Date().toISOString().split('T')[0]}.json`;
    a.click();
    URL.revokeObjectURL(url);
    soundManager.playChime('success');
  };

  // Import data from JSON file
  const handleImportFile = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    const reader = new FileReader();
    reader.onload = (event) => {
      try {
        const parsed = JSON.parse(event.target?.result as string);
        if (parsed.habits || parsed.tasks) {
          onImportData(parsed);
          soundManager.playChime('complete');
        }
      } catch {
        alert('Format file cadangan tidak valid.');
      }
    };
    reader.readAsText(file);
  };

  return (
    <div className="space-y-6 animate-in fade-in duration-300">
      
      {/* Level & XP Hero Banner */}
      <div className="bg-gradient-to-r from-amber-600 via-orange-600 to-indigo-900 text-white rounded-3xl p-6 sm:p-8 shadow-xl relative overflow-hidden">
        <div className="relative z-10 flex flex-col md:flex-row md:items-center justify-between gap-6">
          <div className="flex items-center gap-4">
            <div className="w-16 h-16 sm:w-20 sm:h-20 rounded-3xl bg-white/20 backdrop-blur-md border border-white/30 flex items-center justify-center text-white shadow-xl">
              <Crown className="w-8 h-8 sm:w-10 sm:h-10 text-amber-300 animate-bounce" />
            </div>
            <div>
              <div className="flex items-center gap-2">
                <span className="px-3 py-1 rounded-full text-xs font-extrabold bg-white/20 border border-white/30 text-white">
                  Level {levelInfo.level}
                </span>
                <span className="text-xs font-bold text-amber-200">
                  {levelInfo.title}
                </span>
              </div>
              <h1 className="font-heading font-extrabold text-2xl sm:text-3xl text-white mt-1">
                {userProfile.name}
              </h1>
              <p className="text-xs text-white/80">
                {userProfile.xp} Total XP Terkumpul • {levelInfo.nextLevelXp - levelInfo.currentLevelXp} XP lagi untuk naik level!
              </p>
            </div>
          </div>

          {/* XP Progress Bar */}
          <div className="w-full md:w-72 bg-white/15 backdrop-blur-md p-4 rounded-2xl border border-white/20 space-y-2">
            <div className="flex items-center justify-between text-xs font-bold text-white">
              <span>Progres Level {levelInfo.level}</span>
              <span>{levelInfo.currentLevelXp} / {levelInfo.nextLevelXp} XP</span>
            </div>
            <div className="w-full bg-black/20 h-3 rounded-full overflow-hidden p-0.5">
              <div 
                className="bg-gradient-to-r from-amber-300 to-amber-400 h-full rounded-full transition-all duration-700 shadow-sm"
                style={{ width: `${levelInfo.progressPercent}%` }}
              />
            </div>
          </div>
        </div>
      </div>

      {/* 4 Lifetime Metric Cards */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        
        <div className="bg-white dark:bg-slate-900 rounded-3xl p-5 border border-slate-200 dark:border-slate-800 shadow-xs space-y-2">
          <div className="w-10 h-10 rounded-2xl bg-indigo-50 dark:bg-indigo-950 text-indigo-600 dark:text-indigo-400 flex items-center justify-center">
            <Layers className="w-5 h-5" />
          </div>
          <div>
            <div className="text-2xl font-extrabold font-heading text-slate-900 dark:text-slate-100">
              {totalHabitsLogged}
            </div>
            <div className="text-xs text-slate-500 dark:text-slate-400">
              Total Kebiasaan Tuntas
            </div>
          </div>
        </div>

        <div className="bg-white dark:bg-slate-900 rounded-3xl p-5 border border-slate-200 dark:border-slate-800 shadow-xs space-y-2">
          <div className="w-10 h-10 rounded-2xl bg-emerald-50 dark:bg-emerald-950 text-emerald-600 dark:text-emerald-400 flex items-center justify-center">
            <CheckCircle2 className="w-5 h-5" />
          </div>
          <div>
            <div className="text-2xl font-extrabold font-heading text-slate-900 dark:text-slate-100">
              {totalTasksCompleted}
            </div>
            <div className="text-xs text-slate-500 dark:text-slate-400">
              Tugas Terselesaikan
            </div>
          </div>
        </div>

        <div className="bg-white dark:bg-slate-900 rounded-3xl p-5 border border-slate-200 dark:border-slate-800 shadow-xs space-y-2">
          <div className="w-10 h-10 rounded-2xl bg-amber-50 dark:bg-amber-950 text-amber-600 dark:text-amber-400 flex items-center justify-center">
            <Timer className="w-5 h-5" />
          </div>
          <div>
            <div className="text-2xl font-extrabold font-heading text-slate-900 dark:text-slate-100">
              {totalFocusMinutes}m
            </div>
            <div className="text-xs text-slate-500 dark:text-slate-400">
              Menit Deep Focus
            </div>
          </div>
        </div>

        <div className="bg-white dark:bg-slate-900 rounded-3xl p-5 border border-slate-200 dark:border-slate-800 shadow-xs space-y-2">
          <div className="w-10 h-10 rounded-2xl bg-orange-50 dark:bg-orange-950 text-orange-600 dark:text-orange-400 flex items-center justify-center">
            <Flame className="w-5 h-5 fill-current" />
          </div>
          <div>
            <div className="text-2xl font-extrabold font-heading text-slate-900 dark:text-slate-100">
              {maxStreak} Hari
            </div>
            <div className="text-xs text-slate-500 dark:text-slate-400">
              Rekor Streak Terbaik
            </div>
          </div>
        </div>

      </div>

      {/* Achievement Badges Grid */}
      <div className="bg-white dark:bg-slate-900 rounded-3xl p-6 sm:p-8 border border-slate-200 dark:border-slate-800 shadow-sm space-y-5">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2">
            <Trophy className="w-5 h-5 text-amber-500" />
            <h3 className="font-heading font-bold text-base sm:text-lg text-slate-900 dark:text-slate-100">
              Pencapaian & Medali Penghargaan
            </h3>
          </div>
          <span className="text-xs font-bold text-indigo-600 dark:text-indigo-400">
            {achievements.filter(a => a.unlockedAt).length} / {achievements.length} Terbuka
          </span>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          {achievements.map((ach) => {
            const isUnlocked = Boolean(ach.unlockedAt);
            return (
              <div
                key={ach.id}
                className={`p-4 rounded-2xl border transition-all flex flex-col justify-between ${
                  isUnlocked
                    ? 'bg-gradient-to-br from-amber-50/60 to-white dark:from-amber-950/20 dark:to-slate-800/80 border-amber-200 dark:border-amber-800 shadow-2xs'
                    : 'bg-slate-50 dark:bg-slate-800/40 border-slate-200 dark:border-slate-800 opacity-60'
                }`}
              >
                <div className="flex items-start justify-between mb-3">
                  <div className={`w-10 h-10 rounded-xl flex items-center justify-center ${
                    isUnlocked 
                      ? 'bg-amber-500 text-white shadow-sm' 
                      : 'bg-slate-200 dark:bg-slate-700 text-slate-400'
                  }`}>
                    <DynamicIcon name={ach.icon} className="w-5 h-5" />
                  </div>
                  {isUnlocked ? (
                    <span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-emerald-100 dark:bg-emerald-950 text-emerald-700 dark:text-emerald-300">
                      Tercapai ✨
                    </span>
                  ) : (
                    <Lock className="w-4 h-4 text-slate-400" />
                  )}
                </div>

                <div>
                  <h4 className="font-bold text-xs sm:text-sm text-slate-900 dark:text-slate-100 mb-1">
                    {ach.title}
                  </h4>
                  <p className="text-[11px] text-slate-500 dark:text-slate-400">
                    {ach.description}
                  </p>
                </div>
              </div>
            );
          })}
        </div>
      </div>

      {/* Data Backup, Export & Reset Section */}
      <div className="bg-white dark:bg-slate-900 rounded-3xl p-6 sm:p-8 border border-slate-200 dark:border-slate-800 shadow-sm space-y-4">
        <h3 className="font-heading font-bold text-base text-slate-900 dark:text-slate-100">
          Cadangan & Manajemen Data Pribadi
        </h3>
        <p className="text-xs text-slate-500 max-w-xl">
          Semua data kebiasaan, tugas, dan sesi fokus tersimpan aman di browser lokal Anda. Anda dapat mengunduh salinan cadangan kapan saja.
        </p>

        <div className="flex items-center gap-3 flex-wrap pt-2">
          {/* Export button */}
          <button
            onClick={handleExportData}
            className="px-4 py-2.5 rounded-xl bg-slate-100 dark:bg-slate-800 hover:bg-slate-200 dark:hover:bg-slate-700 text-slate-700 dark:text-slate-200 font-bold text-xs flex items-center gap-2 transition-colors"
          >
            <Download className="w-4 h-4" />
            <span>Ekspor Cadangan (JSON)</span>
          </button>

          {/* Import button */}
          <label className="px-4 py-2.5 rounded-xl bg-slate-100 dark:bg-slate-800 hover:bg-slate-200 dark:hover:bg-slate-700 text-slate-700 dark:text-slate-200 font-bold text-xs flex items-center gap-2 transition-colors cursor-pointer">
            <Upload className="w-4 h-4" />
            <span>Pulihkan Data (JSON)</span>
            <input type="file" accept=".json" onChange={handleImportFile} className="hidden" />
          </label>

          {/* Reset button */}
          {!showResetConfirm ? (
            <button
              onClick={() => setShowResetConfirm(true)}
              className="px-4 py-2.5 rounded-xl border border-rose-200 dark:border-rose-800 text-rose-600 dark:text-rose-400 hover:bg-rose-50 dark:hover:bg-rose-950/40 font-bold text-xs flex items-center gap-2 transition-colors ml-auto"
            >
              <RotateCcw className="w-4 h-4" />
              <span>Reset Data ke Awal</span>
            </button>
          ) : (
            <div className="flex items-center gap-2 ml-auto">
              <span className="text-xs text-rose-600 font-bold">Yakin reset semua data?</span>
              <button
                onClick={() => { onResetData(); setShowResetConfirm(false); }}
                className="px-3 py-1.5 rounded-lg bg-rose-600 text-white font-bold text-xs"
              >
                Ya, Reset
              </button>
              <button
                onClick={() => setShowResetConfirm(false)}
                className="px-3 py-1.5 rounded-lg bg-slate-200 dark:bg-slate-700 text-xs font-bold"
              >
                Batal
              </button>
            </div>
          )}
        </div>
      </div>

    </div>
  );
};
