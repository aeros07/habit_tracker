import React, { useState } from 'react';
import { 
  Flame, 
  Check, 
  Clock, 
  MoreVertical, 
  Trash2, 
  Edit3, 
  HelpCircle,
  Sparkles,
  Award,
  GripVertical,
  ArrowUp,
  ArrowDown
} from 'lucide-react';
import { Habit } from '../../types';
import { getCurrentWeekDates, getTodayString } from '../../utils/dateUtils';
import { DynamicIcon } from '../common/DynamicIcon';
import { soundManager } from '../../utils/audio';
import confetti from 'canvas-confetti';

interface HabitCardProps {
  habit: Habit;
  onToggleDate: (habitId: string, dateStr: string) => void;
  onEdit: (habit: Habit) => void;
  onDelete: (habitId: string) => void;
  isDraggable?: boolean;
  isDragging?: boolean;
  isDragOver?: boolean;
  onDragStart?: (e: React.DragEvent) => void;
  onDragOver?: (e: React.DragEvent) => void;
  onDragEnter?: (e: React.DragEvent) => void;
  onDragLeave?: (e: React.DragEvent) => void;
  onDrop?: (e: React.DragEvent) => void;
  onDragEnd?: (e: React.DragEvent) => void;
  onMoveUp?: () => void;
  onMoveDown?: () => void;
  canMoveUp?: boolean;
  canMoveDown?: boolean;
}

export const HabitCard: React.FC<HabitCardProps> = ({
  habit,
  onToggleDate,
  onEdit,
  onDelete,
  isDraggable = true,
  isDragging = false,
  isDragOver = false,
  onDragStart,
  onDragOver,
  onDragEnter,
  onDragLeave,
  onDrop,
  onDragEnd,
  onMoveUp,
  onMoveDown,
  canMoveUp = false,
  canMoveDown = false,
}) => {
  const [showMenu, setShowMenu] = useState(false);
  const [showDetails, setShowDetails] = useState(false);
  const weekDates = getCurrentWeekDates();
  const todayStr = getTodayString();
  const isDoneToday = habit.completedDates.includes(todayStr);

  const handleToggle = (dateStr: string, isTodayClick: boolean, isFuture: boolean) => {
    if (isFuture) return; // Prevent checking future dates

    const willBeCompleted = !habit.completedDates.includes(dateStr);
    if (willBeCompleted) {
      soundManager.playChime('success');
      if (isTodayClick && habit.currentStreak >= 2) {
        confetti({
          particleCount: 40,
          spread: 60,
          origin: { y: 0.8 },
          colors: [habit.color, '#6366f1', '#f59e0b']
        });
      }
    }
    onToggleDate(habit.id, dateStr);
  };

  const getTimeOfDayLabel = (time: string) => {
    switch (time) {
      case 'morning': return '🌅 Pagi Hari';
      case 'afternoon': return '☀️ Siang Hari';
      case 'evening': return '🌙 Malam Hari';
      default: return '⏰ Kapan Saja';
    }
  };

  // Weekly completion rate
  const weekCompletedCount = weekDates.filter(w => habit.completedDates.includes(w.dateStr)).length;
  const weekProgressPercent = Math.min(100, Math.round((weekCompletedCount / Math.max(1, habit.targetDaysPerWeek)) * 100));

  return (
    <div 
      id={`habit-card-${habit.id}`}
      draggable={isDraggable}
      onDragStart={onDragStart}
      onDragOver={onDragOver}
      onDragEnter={onDragEnter}
      onDragLeave={onDragLeave}
      onDrop={onDrop}
      onDragEnd={onDragEnd}
      className={`group relative bg-white dark:bg-slate-900 rounded-2xl p-5 border transition-all duration-200 shadow-sm hover:shadow-md ${
        isDragging
          ? 'opacity-40 scale-[0.98] border-dashed border-indigo-400 dark:border-indigo-600 ring-2 ring-indigo-400/40 bg-indigo-50/20 dark:bg-indigo-950/20'
          : isDragOver
            ? 'border-indigo-500 dark:border-indigo-400 ring-4 ring-indigo-500/20 bg-indigo-50/40 dark:bg-indigo-950/30 -translate-y-1'
            : isDoneToday
              ? 'border-emerald-200 dark:border-emerald-900/60 bg-gradient-to-br from-white to-emerald-50/20 dark:from-slate-900 dark:to-emerald-950/10'
              : 'border-slate-200 dark:border-slate-800'
      }`}
    >
      {/* Top Meta Bar */}
      <div className="flex items-start justify-between gap-3 mb-3">
        <div className="flex items-center gap-2 sm:gap-3 flex-1 min-w-0">
          
          {/* Drag & Drop Grip Handle */}
          <div 
            className="p-1 rounded-lg text-slate-300 dark:text-slate-600 group-hover:text-slate-400 dark:group-hover:text-slate-400 hover:bg-slate-100 dark:hover:bg-slate-800 cursor-grab active:cursor-grabbing transition-colors shrink-0"
            title="Tarik & Geser untuk mengubah urutan (Drag & Drop)"
          >
            <GripVertical className="w-4 h-4" />
          </div>

          {/* Icon Avatar */}
          <div 
            className="w-10 h-10 sm:w-11 sm:h-11 rounded-2xl flex items-center justify-center text-white shadow-sm transition-transform group-hover:scale-105 shrink-0"
            style={{ backgroundColor: habit.color }}
          >
            <DynamicIcon name={habit.icon} className="w-5 h-5" />
          </div>

          <div className="min-w-0 flex-1">
            <div className="flex items-center gap-2 flex-wrap">
              <h3 className={`font-heading font-bold text-base sm:text-lg truncate transition-colors ${
                isDoneToday 
                  ? 'text-slate-900 dark:text-slate-100' 
                  : 'text-slate-800 dark:text-slate-200'
              }`}>
                {habit.title}
              </h3>
              <span className="text-[11px] px-2 py-0.5 rounded-full font-medium bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-300">
                {habit.category}
              </span>
            </div>

            <div className="flex items-center gap-3 text-xs text-slate-500 dark:text-slate-400 mt-0.5">
              <span className="flex items-center gap-1">
                <Clock className="w-3.5 h-3.5 text-slate-400" />
                {getTimeOfDayLabel(habit.timeOfDay)}
              </span>
              <span>•</span>
              <span>Target {habit.targetDaysPerWeek}x / minggu</span>
            </div>
          </div>
        </div>

        {/* Action & Menu Button */}
        <div className="flex items-center gap-1.5 relative shrink-0">
          {/* Streak Flame Badge */}
          <div 
            className={`flex items-center gap-1 px-2.5 py-1 rounded-xl font-bold text-xs shadow-xs transition-colors ${
              habit.currentStreak > 0
                ? 'bg-amber-50 dark:bg-amber-950/70 border border-amber-200 dark:border-amber-800 text-amber-600 dark:text-amber-400'
                : 'bg-slate-100 dark:bg-slate-800 text-slate-400'
            }`}
            title={`Streak Aktif: ${habit.currentStreak} hari | Rekor Terbaik: ${habit.bestStreak} hari`}
          >
            <Flame className={`w-3.5 h-3.5 ${habit.currentStreak > 0 ? 'fill-amber-500 text-amber-500 animate-bounce' : ''}`} />
            <span>{habit.currentStreak}d</span>
          </div>

          <button
            id={`habit-menu-btn-${habit.id}`}
            type="button"
            onClick={(e) => {
              e.stopPropagation();
              setShowMenu((prev) => !prev);
            }}
            className={`p-1.5 rounded-lg transition-colors cursor-pointer ${
              showMenu
                ? 'bg-slate-200 dark:bg-slate-700 text-slate-800 dark:text-slate-100'
                : 'text-slate-400 hover:text-slate-700 dark:hover:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800'
            }`}
            title="Opsi Kebiasaan"
          >
            <MoreVertical className="w-4 h-4 pointer-events-none" />
          </button>

          {showMenu && (
            <>
              {/* Invisible full-screen backdrop to dismiss menu on click outside */}
              <div 
                className="fixed inset-0 z-40" 
                onClick={(e) => {
                  e.stopPropagation();
                  setShowMenu(false);
                }} 
              />
              
              <div className="absolute right-0 top-9 w-44 bg-white dark:bg-slate-800 rounded-xl shadow-xl border border-slate-200 dark:border-slate-700 p-1.5 z-50 animate-in fade-in zoom-in-95">
                {canMoveUp && onMoveUp && (
                  <button
                    type="button"
                    onClick={(e) => { 
                      e.stopPropagation(); 
                      setShowMenu(false); 
                      onMoveUp(); 
                    }}
                    className="w-full flex items-center gap-2.5 px-3 py-2 text-xs font-medium text-slate-700 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-700 rounded-lg text-left transition-colors cursor-pointer"
                  >
                    <ArrowUp className="w-3.5 h-3.5 text-indigo-500" />
                    <span>Pindah ke Atas</span>
                  </button>
                )}

                {canMoveDown && onMoveDown && (
                  <button
                    type="button"
                    onClick={(e) => { 
                      e.stopPropagation(); 
                      setShowMenu(false); 
                      onMoveDown(); 
                    }}
                    className="w-full flex items-center gap-2.5 px-3 py-2 text-xs font-medium text-slate-700 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-700 rounded-lg text-left transition-colors cursor-pointer"
                  >
                    <ArrowDown className="w-3.5 h-3.5 text-indigo-500" />
                    <span>Pindah ke Bawah</span>
                  </button>
                )}

                <button
                  type="button"
                  onClick={(e) => { 
                    e.stopPropagation(); 
                    setShowMenu(false); 
                    onEdit(habit); 
                  }}
                  className="w-full flex items-center gap-2.5 px-3 py-2 text-xs font-medium text-slate-700 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-700 rounded-lg text-left transition-colors cursor-pointer"
                >
                  <Edit3 className="w-3.5 h-3.5 text-indigo-500" />
                  <span>Edit Kebiasaan</span>
                </button>
                
                {(habit.cue || habit.reward) && (
                  <button
                    type="button"
                    onClick={(e) => { 
                      e.stopPropagation(); 
                      setShowMenu(false); 
                      setShowDetails(!showDetails); 
                    }}
                    className="w-full flex items-center gap-2.5 px-3 py-2 text-xs font-medium text-slate-700 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-700 rounded-lg text-left transition-colors cursor-pointer"
                  >
                    <HelpCircle className="w-3.5 h-3.5 text-amber-500" />
                    <span>{showDetails ? 'Tutup Detail' : 'Detail Atomic'}</span>
                  </button>
                )}

                <div className="my-1 border-t border-slate-100 dark:border-slate-700/60" />

                <button
                  type="button"
                  onClick={(e) => { 
                    e.stopPropagation(); 
                    setShowMenu(false); 
                    onDelete(habit.id); 
                  }}
                  className="w-full flex items-center gap-2.5 px-3 py-2 text-xs font-medium text-rose-600 dark:text-rose-400 hover:bg-rose-50 dark:hover:bg-rose-950/50 rounded-lg text-left transition-colors cursor-pointer"
                >
                  <Trash2 className="w-3.5 h-3.5 text-rose-500" />
                  <span>Hapus</span>
                </button>
              </div>
            </>
          )}
        </div>
      </div>

      {/* Description if present */}
      {habit.description && (
        <p className="text-xs text-slate-600 dark:text-slate-400 mb-3 line-clamp-2">
          {habit.description}
        </p>
      )}

      {/* Atomic Habits Cue & Reward Accordion */}
      {showDetails && (habit.cue || habit.reward) && (
        <div className="mb-3 p-3 rounded-xl bg-slate-50 dark:bg-slate-800/80 border border-slate-200/80 dark:border-slate-700/80 text-xs space-y-1.5 animate-in fade-in">
          {habit.cue && (
            <div className="flex items-start gap-1.5">
              <span className="font-semibold text-indigo-600 dark:text-indigo-400 shrink-0">⚡ Pemicu (Cue):</span>
              <span className="text-slate-600 dark:text-slate-300">{habit.cue}</span>
            </div>
          )}
          {habit.reward && (
            <div className="flex items-start gap-1.5">
              <span className="font-semibold text-emerald-600 dark:text-emerald-400 shrink-0">🎁 Hadiah (Reward):</span>
              <span className="text-slate-600 dark:text-slate-300">{habit.reward}</span>
            </div>
          )}
        </div>
      )}

      {/* 7-Day Interactive Week Calendar Tracker */}
      <div className="pt-2 border-t border-slate-100 dark:border-slate-800/60">
        <div className="flex items-center justify-between gap-1.5">
          {weekDates.map((day) => {
            const isCompleted = habit.completedDates.includes(day.dateStr);
            const isToday = day.isToday;
            const isFuture = day.isFuture;

            return (
              <div key={day.dateStr} className="flex-1 flex flex-col items-center">
                <span className={`text-[10px] font-semibold mb-1 ${
                  isToday 
                    ? 'text-indigo-600 dark:text-indigo-400 font-extrabold' 
                    : isFuture
                      ? 'text-slate-300 dark:text-slate-600'
                      : 'text-slate-400 dark:text-slate-500'
                }`}>
                  {day.dayName}
                </span>

                <button
                  type="button"
                  id={`habit-${habit.id}-day-${day.dateStr}`}
                  disabled={isFuture}
                  onClick={() => handleToggle(day.dateStr, isToday, isFuture)}
                  title={
                    isFuture
                      ? `${day.dayName}, ${day.dayNumber} - Belum dapat dicentang (Hari belum tiba)`
                      : `${day.dayName}, ${day.dayNumber} - Klik untuk ${isCompleted ? 'batalkan' : 'tandai selesai'}`
                  }
                  className={`w-8 h-8 sm:w-9 sm:h-9 rounded-xl flex items-center justify-center transition-all duration-200 ${
                    isCompleted
                      ? 'text-white font-bold shadow-xs scale-100 hover:scale-105 cursor-pointer'
                      : isToday
                        ? 'border-2 border-dashed border-indigo-400 dark:border-indigo-500 bg-indigo-50/50 dark:bg-indigo-950/30 text-indigo-600 dark:text-indigo-400 hover:bg-indigo-100/60 cursor-pointer'
                        : isFuture
                          ? 'bg-slate-50/60 dark:bg-slate-900/40 border border-dashed border-slate-200/80 dark:border-slate-800 text-slate-300 dark:text-slate-600 cursor-not-allowed opacity-60'
                          : 'bg-slate-100 dark:bg-slate-800/70 border border-slate-200 dark:border-slate-700/60 text-slate-400 hover:bg-slate-200 dark:hover:bg-slate-700 cursor-pointer'
                  }`}
                  style={isCompleted ? { backgroundColor: habit.color } : {}}
                >
                  {isCompleted ? (
                    <Check className="w-4 h-4 stroke-[3]" />
                  ) : (
                    <span className="text-xs font-semibold">{day.dayNumber}</span>
                  )}
                </button>
              </div>
            );
          })}
        </div>

        {/* Bottom Progress Summary */}
        <div className="flex items-center justify-between mt-3 text-[11px] text-slate-500 dark:text-slate-400">
          <div className="flex items-center gap-1.5">
            <Award className="w-3.5 h-3.5 text-amber-500" />
            <span>Rekor: <strong className="text-slate-700 dark:text-slate-200">{habit.bestStreak} hari</strong></span>
          </div>

          <div className="flex items-center gap-2">
            <span>Minggu Ini: <strong>{weekCompletedCount}/{habit.targetDaysPerWeek}</strong> ({weekProgressPercent}%)</span>
            <div className="w-12 bg-slate-100 dark:bg-slate-800 h-1.5 rounded-full overflow-hidden">
              <div 
                className="h-full rounded-full transition-all duration-500"
                style={{ 
                  width: `${weekProgressPercent}%`,
                  backgroundColor: habit.color 
                }}
              />
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
