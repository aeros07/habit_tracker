import React, { useState, useEffect } from 'react';
import { 
  X, 
  Sparkles, 
  Droplets, 
  BookOpen, 
  Flame, 
  HeartHandshake, 
  Activity, 
  Moon, 
  Sun, 
  Coffee, 
  Dumbbell, 
  Target, 
  Smile, 
  Brain, 
  Laptop, 
  PenTool,
  Wallet,
  Zap
} from 'lucide-react';
import { Habit, HabitCategory, TimeOfDay } from '../../types';
import { HABIT_CATEGORIES, HABIT_COLORS } from '../../data/initialData';
import { DynamicIcon } from '../common/DynamicIcon';

interface HabitModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSave: (habitData: Partial<Habit>) => void;
  habitToEdit?: Habit | null;
}

const AVAILABLE_ICONS = [
  'Droplets', 'BookOpen', 'Flame', 'HeartHandshake', 'Activity', 
  'Moon', 'Sun', 'Coffee', 'Dumbbell', 'Target', 
  'Smile', 'Brain', 'Laptop', 'PenTool', 'Wallet', 'Zap'
];

export const HabitModal: React.FC<HabitModalProps> = ({
  isOpen,
  onClose,
  onSave,
  habitToEdit
}) => {
  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');
  const [category, setCategory] = useState<HabitCategory>('Kesehatan');
  const [color, setColor] = useState('#0284c7');
  const [icon, setIcon] = useState('Droplets');
  const [targetDaysPerWeek, setTargetDaysPerWeek] = useState(7);
  const [timeOfDay, setTimeOfDay] = useState<TimeOfDay>('morning');
  const [cue, setCue] = useState('');
  const [reward, setReward] = useState('');
  const [showAtomicHelper, setShowAtomicHelper] = useState(false);

  useEffect(() => {
    if (habitToEdit) {
      setTitle(habitToEdit.title);
      setDescription(habitToEdit.description || '');
      setCategory(habitToEdit.category);
      setColor(habitToEdit.color);
      setIcon(habitToEdit.icon);
      setTargetDaysPerWeek(habitToEdit.targetDaysPerWeek || 7);
      setTimeOfDay(habitToEdit.timeOfDay || 'morning');
      setCue(habitToEdit.cue || '');
      setReward(habitToEdit.reward || '');
    } else {
      setTitle('');
      setDescription('');
      setCategory('Kesehatan');
      setColor('#0284c7');
      setIcon('Droplets');
      setTargetDaysPerWeek(7);
      setTimeOfDay('morning');
      setCue('');
      setReward('');
    }
  }, [habitToEdit, isOpen]);

  if (!isOpen) return null;

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!title.trim()) return;

    onSave({
      title: title.trim(),
      description: description.trim(),
      category,
      color,
      icon,
      targetDaysPerWeek,
      timeOfDay,
      cue: cue.trim(),
      reward: reward.trim()
    });

    onClose();
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/60 backdrop-blur-sm animate-in fade-in">
      <div className="bg-white dark:bg-slate-900 rounded-3xl max-w-lg w-full max-h-[90vh] overflow-y-auto border border-slate-200 dark:border-slate-800 shadow-2xl">
        
        {/* Modal Header */}
        <div className="sticky top-0 bg-white/95 dark:bg-slate-900/95 backdrop-blur-md px-6 py-4 border-b border-slate-100 dark:border-slate-800 flex items-center justify-between z-10">
          <div className="flex items-center gap-2.5">
            <div 
              className="w-9 h-9 rounded-xl flex items-center justify-center text-white shadow-xs"
              style={{ backgroundColor: color }}
            >
              <DynamicIcon name={icon} className="w-5 h-5" />
            </div>
            <div>
              <h2 className="font-heading font-bold text-lg text-slate-900 dark:text-slate-100">
                {habitToEdit ? 'Edit Kebiasaan' : 'Buat Kebiasaan Baru'}
              </h2>
              <p className="text-xs text-slate-500 dark:text-slate-400">
                Bangun rutinitas konsisten dengan sains perilaku
              </p>
            </div>
          </div>

          <button
            onClick={onClose}
            className="p-2 rounded-xl text-slate-400 hover:text-slate-700 dark:hover:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Modal Body Form */}
        <form onSubmit={handleSubmit} className="p-6 space-y-5">
          
          {/* Title */}
          <div>
            <label className="block text-xs font-bold text-slate-700 dark:text-slate-300 uppercase tracking-wider mb-1.5">
              Nama Kebiasaan *
            </label>
            <input
              type="text"
              required
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              placeholder="Contoh: Minum 2 gelas air, Membaca 15 menit, Meditasi..."
              className="w-full px-4 py-2.5 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800/60 text-slate-900 dark:text-slate-100 placeholder-slate-400 focus:outline-none focus:ring-2 focus:ring-indigo-500 font-medium text-sm transition-all"
            />
          </div>

          {/* Description */}
          <div>
            <label className="block text-xs font-bold text-slate-700 dark:text-slate-300 uppercase tracking-wider mb-1.5">
              Deskripsi / Motivasi (Opsional)
            </label>
            <textarea
              rows={2}
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              placeholder="Mengapa kebiasaan ini penting untuk masa depan Anda?"
              className="w-full px-4 py-2.5 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800/60 text-slate-900 dark:text-slate-100 placeholder-slate-400 focus:outline-none focus:ring-2 focus:ring-indigo-500 text-sm transition-all resize-none"
            />
          </div>

          {/* Category & Time of Day Grid */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-bold text-slate-700 dark:text-slate-300 uppercase tracking-wider mb-1.5">
                Kategori
              </label>
              <select
                value={category}
                onChange={(e) => setCategory(e.target.value as HabitCategory)}
                className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800/60 text-slate-900 dark:text-slate-100 focus:outline-none focus:ring-2 focus:ring-indigo-500 text-sm"
              >
                {HABIT_CATEGORIES.map((c) => (
                  <option key={c.name} value={c.name}>{c.name}</option>
                ))}
              </select>
            </div>

            <div>
              <label className="block text-xs font-bold text-slate-700 dark:text-slate-300 uppercase tracking-wider mb-1.5">
                Waktu Pelaksanaan
              </label>
              <select
                value={timeOfDay}
                onChange={(e) => setTimeOfDay(e.target.value as TimeOfDay)}
                className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800/60 text-slate-900 dark:text-slate-100 focus:outline-none focus:ring-2 focus:ring-indigo-500 text-sm"
              >
                <option value="morning">🌅 Pagi Hari</option>
                <option value="afternoon">☀️ Siang Hari</option>
                <option value="evening">🌙 Malam Hari</option>
                <option value="anytime">⏰ Kapan Saja</option>
              </select>
            </div>
          </div>

          {/* Target Frequency Days */}
          <div>
            <div className="flex items-center justify-between mb-1.5">
              <label className="text-xs font-bold text-slate-700 dark:text-slate-300 uppercase tracking-wider">
                Target Frekuensi
              </label>
              <span className="text-xs font-bold text-indigo-600 dark:text-indigo-400">
                {targetDaysPerWeek} hari per minggu
              </span>
            </div>
            <div className="flex items-center gap-1.5">
              {[1, 2, 3, 4, 5, 6, 7].map((num) => (
                <button
                  key={num}
                  type="button"
                  onClick={() => setTargetDaysPerWeek(num)}
                  className={`flex-1 py-2 rounded-xl text-xs font-bold transition-all ${
                    targetDaysPerWeek === num
                      ? 'bg-indigo-600 text-white shadow-sm scale-105'
                      : 'bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-300 hover:bg-slate-200 dark:hover:bg-slate-700'
                  }`}
                >
                  {num}x
                </button>
              ))}
            </div>
          </div>

          {/* Color & Icon Picker */}
          <div>
            <label className="block text-xs font-bold text-slate-700 dark:text-slate-300 uppercase tracking-wider mb-2">
              Warna & Ikon
            </label>

            {/* Colors */}
            <div className="flex items-center gap-2 mb-3 flex-wrap">
              {HABIT_COLORS.map((c) => (
                <button
                  key={c.hex}
                  type="button"
                  onClick={() => setColor(c.hex)}
                  className={`w-7 h-7 rounded-full transition-transform ${
                    color === c.hex ? 'scale-125 ring-2 ring-offset-2 ring-indigo-500' : 'hover:scale-110'
                  }`}
                  style={{ backgroundColor: c.hex }}
                />
              ))}
            </div>

            {/* Icons */}
            <div className="grid grid-cols-8 gap-2 bg-slate-50 dark:bg-slate-800/40 p-2.5 rounded-2xl border border-slate-200/80 dark:border-slate-700/80 max-h-32 overflow-y-auto">
              {AVAILABLE_ICONS.map((ic) => (
                <button
                  key={ic}
                  type="button"
                  onClick={() => setIcon(ic)}
                  className={`p-2 rounded-xl flex items-center justify-center transition-all ${
                    icon === ic
                      ? 'bg-indigo-600 text-white shadow-sm'
                      : 'text-slate-600 dark:text-slate-300 hover:bg-slate-200 dark:hover:bg-slate-700'
                  }`}
                >
                  <DynamicIcon name={ic} className="w-4 h-4" />
                </button>
              ))}
            </div>
          </div>

          {/* Atomic Habits Trigger & Reward (Stacking) */}
          <div className="pt-2 border-t border-slate-100 dark:border-slate-800">
            <button
              type="button"
              onClick={() => setShowAtomicHelper(!showAtomicHelper)}
              className="flex items-center justify-between w-full text-left text-xs font-bold text-indigo-600 dark:text-indigo-400 py-1"
            >
              <span className="flex items-center gap-1.5">
                <Sparkles className="w-4 h-4" />
                Formula Atomic Habits (Pemicu & Hadiah)
              </span>
              <span>{showAtomicHelper ? '▲ Tutup' : '▼ Tambah Pemicu'}</span>
            </button>

            {showAtomicHelper && (
              <div className="mt-3 p-4 rounded-2xl bg-indigo-50/50 dark:bg-indigo-950/30 border border-indigo-100 dark:border-indigo-900/50 space-y-3 animate-in fade-in">
                <div>
                  <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1">
                    ⚡ Pemicu (Habit Stacking): <span className="font-normal text-slate-500">"Setelah saya..."</span>
                  </label>
                  <input
                    type="text"
                    value={cue}
                    onChange={(e) => setCue(e.target.value)}
                    placeholder="Contoh: Setelah menyeduh kopi pagi..."
                    className="w-full px-3 py-2 rounded-xl border border-indigo-200 dark:border-indigo-800 bg-white dark:bg-slate-900 text-xs text-slate-900 dark:text-slate-100 placeholder-slate-400 focus:outline-none focus:ring-2 focus:ring-indigo-500"
                  />
                </div>

                <div>
                  <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1">
                    🎁 Hadiah Segera: <span className="font-normal text-slate-500">"Lalu saya akan merasakan/menikmati..."</span>
                  </label>
                  <input
                    type="text"
                    value={reward}
                    onChange={(e) => setReward(e.target.value)}
                    placeholder="Contoh: Menikmati sarapan lezat & rasa bangga..."
                    className="w-full px-3 py-2 rounded-xl border border-indigo-200 dark:border-indigo-800 bg-white dark:bg-slate-900 text-xs text-slate-900 dark:text-slate-100 placeholder-slate-400 focus:outline-none focus:ring-2 focus:ring-indigo-500"
                  />
                </div>
              </div>
            )}
          </div>

          {/* Action Buttons */}
          <div className="flex items-center justify-end gap-3 pt-4 border-t border-slate-100 dark:border-slate-800">
            <button
              type="button"
              onClick={onClose}
              className="px-4 py-2.5 rounded-xl text-sm font-semibold text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors"
            >
              Batal
            </button>
            <button
              type="submit"
              className="px-6 py-2.5 rounded-xl text-sm font-bold bg-indigo-600 hover:bg-indigo-700 text-white shadow-md shadow-indigo-600/20 transition-all hover:scale-[1.02]"
            >
              {habitToEdit ? 'Simpan Perubahan' : 'Mulai Kebiasaan Ini'}
            </button>
          </div>

        </form>

      </div>
    </div>
  );
};
