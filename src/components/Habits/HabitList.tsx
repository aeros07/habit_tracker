import React, { useState } from 'react';
import { 
  Plus, 
  Sparkles, 
  Flame, 
  CheckCircle2, 
  Calendar, 
  Filter,
  BarChart3,
  Lightbulb,
  Layers,
  GripVertical,
  Move
} from 'lucide-react';
import { Habit, HabitCategory, TimeOfDay } from '../../types';
import { HabitCard } from './HabitCard';
import { HabitModal } from './HabitModal';
import { HABIT_CATEGORIES } from '../../data/initialData';
import { getTodayString, getPast30Days, formatDateIndo } from '../../utils/dateUtils';
import { soundManager } from '../../utils/audio';

interface HabitListProps {
  habits: Habit[];
  onToggleDate: (habitId: string, dateStr: string) => void;
  onAddHabit: (habitData: Partial<Habit>) => void;
  onEditHabit: (habit: Habit) => void;
  onDeleteHabit: (habitId: string) => void;
  onOpenAICoach: () => void;
  onReorderHabits?: (reorderedHabits: Habit[]) => void;
}

export const HabitList: React.FC<HabitListProps> = ({
  habits,
  onToggleDate,
  onAddHabit,
  onEditHabit,
  onDeleteHabit,
  onOpenAICoach,
  onReorderHabits
}) => {
  const [selectedCategory, setSelectedCategory] = useState<string>('all');
  const [selectedTime, setSelectedTime] = useState<string>('all');
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingHabit, setEditingHabit] = useState<Habit | null>(null);
  const [showHeatmap, setShowHeatmap] = useState(false);
  
  // Drag & Drop State
  const [draggedHabitId, setDraggedHabitId] = useState<string | null>(null);
  const [dragOverHabitId, setDragOverHabitId] = useState<string | null>(null);

  const todayStr = getTodayString();
  const past30Days = getPast30Days();

  // Filtered habits
  const filteredHabits = habits.filter(h => {
    if (h.archived) return false;
    const matchesCategory = selectedCategory === 'all' || h.category === selectedCategory;
    const matchesTime = selectedTime === 'all' || h.timeOfDay === selectedTime;
    return matchesCategory && matchesTime;
  });

  // Calculate today's stats
  const totalActive = habits.filter(h => !h.archived).length;
  const completedTodayCount = habits.filter(h => !h.archived && h.completedDates.includes(todayStr)).length;
  const todayPercentage = totalActive > 0 ? Math.round((completedTodayCount / totalActive) * 100) : 0;
  
  // Total streaks
  const maxStreak = habits.length > 0 ? Math.max(...habits.map(h => h.currentStreak), 0) : 0;

  const handleOpenEdit = (habit: Habit) => {
    setEditingHabit(habit);
    setIsModalOpen(true);
  };

  const handleOpenAdd = () => {
    setEditingHabit(null);
    setIsModalOpen(true);
  };

  const handleSaveModal = (data: Partial<Habit>) => {
    if (editingHabit) {
      onEditHabit({ ...editingHabit, ...data } as Habit);
    } else {
      onAddHabit(data);
    }
  };

  // Reordering handlers
  const handleDragStart = (e: React.DragEvent, habitId: string) => {
    e.dataTransfer.setData('text/plain', habitId);
    e.dataTransfer.effectAllowed = 'move';
    setDraggedHabitId(habitId);
  };

  const handleDragOver = (e: React.DragEvent, habitId: string) => {
    e.preventDefault();
    e.dataTransfer.dropEffect = 'move';
    if (dragOverHabitId !== habitId) {
      setDragOverHabitId(habitId);
    }
  };

  const handleDragLeave = (habitId: string) => {
    if (dragOverHabitId === habitId) {
      setDragOverHabitId(null);
    }
  };

  const handleDrop = (e: React.DragEvent, targetHabitId: string) => {
    e.preventDefault();
    const sourceId = draggedHabitId || e.dataTransfer.getData('text/plain');
    
    if (sourceId && sourceId !== targetHabitId && onReorderHabits) {
      const sourceIndex = habits.findIndex(h => h.id === sourceId);
      const targetIndex = habits.findIndex(h => h.id === targetHabitId);

      if (sourceIndex !== -1 && targetIndex !== -1) {
        const newHabits = [...habits];
        const [movedItem] = newHabits.splice(sourceIndex, 1);
        newHabits.splice(targetIndex, 0, movedItem);
        onReorderHabits(newHabits);
        soundManager.playChime('click');
      }
    }

    setDraggedHabitId(null);
    setDragOverHabitId(null);
  };

  const handleDragEnd = () => {
    setDraggedHabitId(null);
    setDragOverHabitId(null);
  };

  const handleMoveHabit = (habitId: string, direction: 'up' | 'down') => {
    if (!onReorderHabits) return;
    const currentIndex = habits.findIndex(h => h.id === habitId);
    if (currentIndex === -1) return;

    const targetIndex = direction === 'up' ? currentIndex - 1 : currentIndex + 1;
    if (targetIndex < 0 || targetIndex >= habits.length) return;

    const newHabits = [...habits];
    const [movedItem] = newHabits.splice(currentIndex, 1);
    newHabits.splice(targetIndex, 0, movedItem);
    onReorderHabits(newHabits);
    soundManager.playChime('click');
  };

  // Preset starter templates
  const presets = [
    { title: 'Jurnal Refleksi & Syukur', category: 'Mindfulness' as HabitCategory, icon: 'PenTool', color: '#059669', time: 'evening' as TimeOfDay },
    { title: 'Jalan Santai 5.000 Langkah', category: 'Kesehatan' as HabitCategory, icon: 'Activity', color: '#0284c7', time: 'morning' as TimeOfDay },
    { title: 'Belajar Coding / Bahasa 20 Menit', category: 'Belajar' as HabitCategory, icon: 'Laptop', color: '#7c3aed', time: 'evening' as TimeOfDay }
  ];

  return (
    <div className="space-y-6 animate-in fade-in duration-300">
      
      {/* Top Banner Overview */}
      <div className="bg-gradient-to-br from-indigo-900 via-indigo-800 to-slate-900 text-white rounded-3xl p-6 sm:p-8 shadow-xl relative overflow-hidden">
        {/* Subtle decorative circles */}
        <div className="absolute -top-16 -right-16 w-64 h-64 bg-indigo-500/20 rounded-full blur-3xl pointer-events-none" />
        <div className="absolute -bottom-16 -left-16 w-64 h-64 bg-sky-500/20 rounded-full blur-3xl pointer-events-none" />

        <div className="relative z-10 flex flex-col md:flex-row md:items-center justify-between gap-6">
          <div className="space-y-2">
            <div className="flex items-center gap-2">
              <span className="px-3 py-1 rounded-full text-xs font-bold bg-indigo-500/30 border border-indigo-400/30 text-indigo-200">
                {formatDateIndo(todayStr)}
              </span>
              <span className="text-xs text-indigo-200">
                🎯 Target Harian
              </span>
            </div>

            <h1 className="font-heading font-extrabold text-2xl sm:text-3xl lg:text-4xl tracking-tight text-white">
              {todayPercentage === 100 
                ? 'Luar Biasa! Semua Kebiasaan Tuntas 🎉' 
                : todayPercentage >= 50 
                  ? 'Performa Bagus! Terus Jaga Ritme ⚡' 
                  : 'Siap Membangun Kemenangan Hari Ini? 🚀'}
            </h1>
            <p className="text-sm text-indigo-100/80 max-w-xl">
              "Kemenangan besar dimulai dari konsistensi aksi-aksi kecil yang dilakukan setiap hari tanpa alasan."
            </p>
          </div>

          {/* Quick Metrics & CTA */}
          <div className="flex flex-col sm:flex-row items-center gap-4 bg-white/10 backdrop-blur-md p-4 rounded-2xl border border-white/15">
            <div className="flex items-center gap-4 w-full sm:w-auto justify-between sm:justify-start">
              
              {/* Daily Progress Ring */}
              <div className="flex items-center gap-3">
                <div className="relative w-14 h-14 flex items-center justify-center">
                  <svg className="w-14 h-14 -rotate-90" viewBox="0 0 36 36">
                    <path
                      className="text-white/20"
                      strokeWidth="3.5"
                      stroke="currentColor"
                      fill="none"
                      d="M18 2.0845 a 15.9155 15.9155 0 0 1 0 31.831 a 15.9155 15.9155 0 0 1 0 -31.831"
                    />
                    <path
                      className="text-amber-400 transition-all duration-700"
                      strokeDasharray={`${todayPercentage}, 100`}
                      strokeWidth="3.5"
                      strokeLinecap="round"
                      stroke="currentColor"
                      fill="none"
                      d="M18 2.0845 a 15.9155 15.9155 0 0 1 0 31.831 a 15.9155 15.9155 0 0 1 0 -31.831"
                    />
                  </svg>
                  <span className="absolute text-xs font-bold text-white">
                    {todayPercentage}%
                  </span>
                </div>
                <div>
                  <div className="text-xs text-indigo-200">Selesai Hari Ini</div>
                  <div className="text-base font-extrabold text-white">
                    {completedTodayCount} / {totalActive}
                  </div>
                </div>
              </div>

              {/* Streak info */}
              <div className="border-l border-white/20 pl-4">
                <div className="text-xs text-indigo-200">Streak Tertinggi</div>
                <div className="text-base font-extrabold text-amber-300 flex items-center gap-1">
                  <Flame className="w-4 h-4 fill-current" />
                  {maxStreak} Hari
                </div>
              </div>
            </div>

            {/* AI Coach Quick CTA */}
            <button
              onClick={onOpenAICoach}
              className="w-full sm:w-auto px-4 py-2.5 rounded-xl bg-amber-400 hover:bg-amber-300 text-slate-950 font-bold text-xs flex items-center justify-center gap-2 shadow-lg shadow-amber-400/20 transition-all hover:scale-105 shrink-0"
            >
              <Sparkles className="w-4 h-4 text-indigo-900" />
              Saran AI Coach
            </button>
          </div>
        </div>
      </div>

      {/* Control Bar: Filters & Action Buttons */}
      <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4">
        
        {/* Category Filters */}
        <div className="flex items-center gap-2 overflow-x-auto pb-1 max-w-full">
          <button
            onClick={() => setSelectedCategory('all')}
            className={`px-3.5 py-1.5 rounded-xl text-xs font-bold whitespace-nowrap transition-all ${
              selectedCategory === 'all'
                ? 'bg-slate-900 text-white dark:bg-white dark:text-slate-900 shadow-sm'
                : 'bg-white dark:bg-slate-900 text-slate-600 dark:text-slate-400 border border-slate-200 dark:border-slate-800 hover:bg-slate-100 dark:hover:bg-slate-800'
            }`}
          >
            Semua ({habits.length})
          </button>

          {HABIT_CATEGORIES.map((cat) => {
            const count = habits.filter(h => h.category === cat.name).length;
            if (count === 0 && selectedCategory !== cat.name) return null;
            return (
              <button
                key={cat.name}
                onClick={() => setSelectedCategory(cat.name)}
                className={`px-3.5 py-1.5 rounded-xl text-xs font-semibold whitespace-nowrap transition-all ${
                  selectedCategory === cat.name
                    ? 'bg-indigo-600 text-white shadow-sm font-bold'
                    : 'bg-white dark:bg-slate-900 text-slate-600 dark:text-slate-400 border border-slate-200 dark:border-slate-800 hover:bg-slate-100 dark:hover:bg-slate-800'
                }`}
              >
                {cat.name} {count > 0 && `(${count})`}
              </button>
            );
          })}
        </div>

        {/* Time of Day & Action Buttons */}
        <div className="flex items-center gap-2 self-end sm:self-auto flex-wrap">
          
          {/* Time filter */}
          <select
            value={selectedTime}
            onChange={(e) => setSelectedTime(e.target.value)}
            className="px-3 py-2 rounded-xl text-xs font-medium bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 text-slate-700 dark:text-slate-300 focus:outline-none focus:ring-2 focus:ring-indigo-500"
          >
            <option value="all">🕒 Semua Waktu</option>
            <option value="morning">🌅 Pagi Hari</option>
            <option value="afternoon">☀️ Siang Hari</option>
            <option value="evening">🌙 Malam Hari</option>
          </select>

          {/* Toggle Heatmap */}
          <button
            onClick={() => setShowHeatmap(!showHeatmap)}
            className={`p-2 rounded-xl border text-xs font-medium flex items-center gap-1.5 transition-colors ${
              showHeatmap
                ? 'bg-indigo-50 dark:bg-indigo-950 border-indigo-300 dark:border-indigo-800 text-indigo-600 dark:text-indigo-400'
                : 'bg-white dark:bg-slate-900 border-slate-200 dark:border-slate-800 text-slate-600 dark:text-slate-400 hover:bg-slate-50 dark:hover:bg-slate-800'
            }`}
            title="Tampilkan Heatmap 30 Hari"
          >
            <BarChart3 className="w-4 h-4" />
            <span className="hidden sm:inline">{showHeatmap ? 'Tutup Kalender' : 'Kalender 30 Hari'}</span>
          </button>

          {/* Add Habit CTA */}
          <button
            id="add-habit-btn"
            onClick={handleOpenAdd}
            className="px-4 py-2 rounded-xl bg-indigo-600 hover:bg-indigo-700 text-white font-bold text-xs flex items-center gap-1.5 shadow-md shadow-indigo-600/20 transition-all hover:scale-[1.02]"
          >
            <Plus className="w-4 h-4 stroke-[3]" />
            <span>Tambah Kebiasaan</span>
          </button>
        </div>
      </div>

      {/* 30-Day Heatmap Panel */}
      {showHeatmap && (
        <div className="bg-white dark:bg-slate-900 rounded-3xl p-6 border border-slate-200 dark:border-slate-800 shadow-sm animate-in fade-in space-y-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2">
              <Calendar className="w-5 h-5 text-indigo-600 dark:text-indigo-400" />
              <h3 className="font-heading font-bold text-base text-slate-900 dark:text-slate-100">
                Peta Konsistensi 30 Hari Terakhir
              </h3>
            </div>
            <span className="text-xs text-slate-500 dark:text-slate-400">
              Total riwayat kepatuhan kebiasaan harian
            </span>
          </div>

          <div className="overflow-x-auto pb-2">
            <div className="grid grid-flow-col grid-rows-5 gap-1.5 min-w-[500px]">
              {past30Days.map((dStr) => {
                // Count how many habits completed on this date
                const count = habits.filter(h => h.completedDates.includes(dStr)).length;
                const ratio = habits.length > 0 ? count / habits.length : 0;
                
                let bgClass = 'bg-slate-100 dark:bg-slate-800 text-slate-400';
                if (ratio >= 0.75) bgClass = 'bg-emerald-500 text-white';
                else if (ratio >= 0.5) bgClass = 'bg-emerald-400 text-slate-900';
                else if (ratio > 0) bgClass = 'bg-emerald-200 dark:bg-emerald-900 text-emerald-950 dark:text-emerald-100';

                return (
                  <div
                    key={dStr}
                    title={`${dStr}: ${count} kebiasaan selesai (${Math.round(ratio * 100)}%)`}
                    className={`w-6 h-6 rounded-md flex items-center justify-center text-[10px] font-semibold transition-transform hover:scale-125 cursor-pointer ${bgClass}`}
                  >
                    {dStr.split('-')[2]}
                  </div>
                );
              })}
            </div>
          </div>

          <div className="flex items-center gap-2 text-xs text-slate-500 dark:text-slate-400 pt-2 border-t border-slate-100 dark:border-slate-800">
            <span>Kurang Konsisten</span>
            <div className="w-4 h-4 rounded bg-slate-100 dark:bg-slate-800" />
            <div className="w-4 h-4 rounded bg-emerald-200 dark:bg-emerald-900" />
            <div className="w-4 h-4 rounded bg-emerald-400" />
            <div className="w-4 h-4 rounded bg-emerald-500" />
            <span>Sangat Konsisten (100%)</span>
          </div>
        </div>
      )}

      {/* Drag & Drop Hint if multiple habits */}
      {filteredHabits.length > 1 && (
        <div className="flex items-center justify-between text-[11px] text-slate-400 dark:text-slate-500 px-1">
          <div className="flex items-center gap-1.5">
            <Move className="w-3.5 h-3.5 text-indigo-500" />
            <span>💡 <strong>Tip:</strong> Tahan & geser ikon <strong>⠿</strong> pada kartu untuk mengatur urutan sesuka Anda.</span>
          </div>
          <span className="hidden sm:inline">Urutan tersimpan otomatis</span>
        </div>
      )}

      {/* Habit Cards Grid */}
      {filteredHabits.length > 0 ? (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4 sm:gap-5">
          {filteredHabits.map((habit, index) => (
            <HabitCard
              key={habit.id}
              habit={habit}
              onToggleDate={onToggleDate}
              onEdit={handleOpenEdit}
              onDelete={onDeleteHabit}
              isDraggable={true}
              isDragging={draggedHabitId === habit.id}
              isDragOver={dragOverHabitId === habit.id && draggedHabitId !== habit.id}
              onDragStart={(e) => handleDragStart(e, habit.id)}
              onDragOver={(e) => handleDragOver(e, habit.id)}
              onDragLeave={() => handleDragLeave(habit.id)}
              onDrop={(e) => handleDrop(e, habit.id)}
              onDragEnd={handleDragEnd}
              onMoveUp={() => handleMoveHabit(habit.id, 'up')}
              onMoveDown={() => handleMoveHabit(habit.id, 'down')}
              canMoveUp={index > 0}
              canMoveDown={index < filteredHabits.length - 1}
            />
          ))}
        </div>
      ) : (
        /* Empty State */
        <div className="bg-white dark:bg-slate-900 rounded-3xl p-8 sm:p-12 text-center border border-dashed border-slate-200 dark:border-slate-800 space-y-4">
          <div className="w-16 h-16 rounded-2xl bg-indigo-50 dark:bg-indigo-950/60 text-indigo-600 dark:text-indigo-400 flex items-center justify-center mx-auto shadow-xs">
            <Layers className="w-8 h-8" />
          </div>
          <div>
            <h3 className="font-heading font-bold text-lg text-slate-900 dark:text-slate-100">
              Belum ada kebiasaan di kategori ini
            </h3>
            <p className="text-xs sm:text-sm text-slate-500 dark:text-slate-400 max-w-md mx-auto mt-1">
              Tambahkan kebiasaan kustom baru atau pilih template kebiasaan populer di bawah untuk langsung memulai.
            </p>
          </div>

          {/* Quick Preset Buttons */}
          <div className="pt-4 max-w-lg mx-auto space-y-2 text-left">
            <div className="text-xs font-bold text-slate-500 dark:text-slate-400 uppercase tracking-wider flex items-center gap-1.5">
              <Lightbulb className="w-3.5 h-3.5 text-amber-500" />
              Rekomendasi Kebiasaan Populer:
            </div>
            <div className="grid grid-cols-1 gap-2">
              {presets.map((preset, idx) => (
                <div 
                  key={idx}
                  onClick={() => onAddHabit({
                    title: preset.title,
                    category: preset.category,
                    icon: preset.icon,
                    color: preset.color,
                    targetDaysPerWeek: 7,
                    timeOfDay: preset.time
                  })}
                  className="p-3 rounded-2xl bg-slate-50 dark:bg-slate-800/60 border border-slate-200 dark:border-slate-700 flex items-center justify-between cursor-pointer hover:border-indigo-400 dark:hover:border-indigo-600 transition-colors group"
                >
                  <div className="flex items-center gap-2.5">
                    <div className="w-7 h-7 rounded-lg flex items-center justify-center text-white text-xs font-bold" style={{ backgroundColor: preset.color }}>
                      +
                    </div>
                    <span className="text-xs font-bold text-slate-800 dark:text-slate-200 group-hover:text-indigo-600 dark:group-hover:text-indigo-400">
                      {preset.title}
                    </span>
                  </div>
                  <span className="text-[11px] text-slate-400 font-medium">
                    {preset.category}
                  </span>
                </div>
              ))}
            </div>
          </div>

          <button
            onClick={handleOpenAdd}
            className="mt-4 px-6 py-2.5 rounded-xl bg-indigo-600 hover:bg-indigo-700 text-white font-bold text-xs shadow-md shadow-indigo-600/20 inline-flex items-center gap-2"
          >
            <Plus className="w-4 h-4 stroke-[3]" />
            Buat Kebiasaan Kustom
          </button>
        </div>
      )}

      {/* Habit Create / Edit Modal */}
      <HabitModal
        isOpen={isModalOpen}
        onClose={() => { setIsModalOpen(false); setEditingHabit(null); }}
        onSave={handleSaveModal}
        habitToEdit={editingHabit}
      />

    </div>
  );
};
