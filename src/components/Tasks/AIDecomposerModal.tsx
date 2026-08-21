import React, { useState } from 'react';
import { 
  X, 
  Sparkles, 
  Bot, 
  ArrowRight, 
  Clock, 
  CheckCircle2, 
  ListPlus, 
  AlertCircle,
  Lightbulb,
  Check
} from 'lucide-react';
import { AIDecomposedResult, Priority, Task } from '../../types';
import { soundManager } from '../../utils/audio';

interface AIDecomposerModalProps {
  isOpen: boolean;
  onClose: () => void;
  onImportTasks: (tasks: Partial<Task>[]) => void;
}

export const AIDecomposerModal: React.FC<AIDecomposerModalProps> = ({
  isOpen,
  onClose,
  onImportTasks
}) => {
  const [goal, setGoal] = useState('');
  const [context, setContext] = useState('');
  const [deadline, setDeadline] = useState('');
  const [availableHours, setAvailableHours] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [result, setResult] = useState<AIDecomposedResult | null>(null);
  const [selectedIndices, setSelectedIndices] = useState<number[]>([]);

  if (!isOpen) return null;

  const handleDecompose = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!goal.trim()) return;

    setIsLoading(true);
    setError(null);

    try {
      const response = await fetch('/api/ai/decompose-task', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          goal: goal.trim(),
          context: context.trim(),
          deadline: deadline.trim(),
          availableHours: availableHours ? parseFloat(availableHours) : undefined
        })
      });

      const json = await response.json();
      if (json.success && json.data) {
        setResult(json.data);
        setSelectedIndices(json.data.subtasks.map((_: unknown, i: number) => i));
        soundManager.playChime('success');
      } else {
        setError(json.error || 'Gagal memecah target. Silakan coba kembali.');
      }
    } catch {
      setError('Koneksi terganggu. Silakan periksa jaringan dan coba lagi.');
    } finally {
      setIsLoading(false);
    }
  };

  const handleToggleSubtask = (index: number) => {
    setSelectedIndices(prev => 
      prev.includes(index) ? prev.filter(i => i !== index) : [...prev, index]
    );
  };

  const handleImportSelected = () => {
    if (!result) return;
    const selectedTasks = result.subtasks
      .filter((_, idx) => selectedIndices.includes(idx))
      .map(st => ({
        title: st.title,
        description: st.description,
        priority: st.priority as Priority,
        category: st.category || 'Eksekusi',
        estimatedMinutes: st.estimatedMinutes || 25,
        completed: false,
        parentGoal: goal,
        tags: ['AI-Plan', st.category || 'Tugas'],
        subtasks: []
      }));

    onImportTasks(selectedTasks);
    soundManager.playChime('complete');
    onClose();
  };

  const examples = [
    'Belajar Dasar React & TypeScript dalam 3 Hari',
    'Menyusun Proposal Skripsi / Riset Bab 1',
    'Mempersiapkan Presentasi Pitching Bisnis ke Klien',
    'Merapikan & Menata Ulang Seluruh Kamar Tidur'
  ];

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/60 backdrop-blur-sm animate-in fade-in">
      <div className="bg-white dark:bg-slate-900 rounded-3xl max-w-2xl w-full max-h-[90vh] overflow-y-auto border border-slate-200 dark:border-slate-800 shadow-2xl">
        
        {/* Modal Header */}
        <div className="sticky top-0 bg-white/95 dark:bg-slate-900/95 backdrop-blur-md px-6 py-4 border-b border-slate-100 dark:border-slate-800 flex items-center justify-between z-10">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-2xl bg-gradient-to-tr from-amber-500 to-indigo-600 flex items-center justify-center text-white shadow-md shadow-indigo-500/20">
              <Bot className="w-5 h-5" />
            </div>
            <div>
              <div className="flex items-center gap-2">
                <h2 className="font-heading font-bold text-lg text-slate-900 dark:text-slate-100">
                  AI Target Decomposer
                </h2>
                <span className="px-2 py-0.5 rounded-full text-[10px] font-extrabold bg-amber-100 dark:bg-amber-950 text-amber-700 dark:text-amber-300 border border-amber-200 dark:border-amber-800">
                  ⚡ Smart Planner
                </span>
              </div>
              <p className="text-xs text-slate-500 dark:text-slate-400">
                Pecah target besar menjadi sub-tugas atomik 15-45 menit yang mudah dikerjakan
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

        {/* Modal Content */}
        <div className="p-6 space-y-6">
          
          {!result ? (
            /* Input Form */
            <form onSubmit={handleDecompose} className="space-y-4">
              <div>
                <label className="block text-xs font-bold text-slate-700 dark:text-slate-300 uppercase tracking-wider mb-1.5">
                  Target / Proyek Besar yang Ingin Dicapai *
                </label>
                <input
                  type="text"
                  required
                  value={goal}
                  onChange={(e) => setGoal(e.target.value)}
                  placeholder="Contoh: Membuat laporan tahunan perusahaan, Mempersiapkan ujian TOEFL..."
                  className="w-full px-4 py-3 rounded-2xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800/60 text-slate-900 dark:text-slate-100 placeholder-slate-400 focus:outline-none focus:ring-2 focus:ring-indigo-500 font-medium text-sm transition-all"
                />
              </div>

              {/* Quick Examples */}
              <div>
                <span className="text-[11px] text-slate-400 font-medium block mb-1.5">
                  💡 Atau pilih contoh target cepat:
                </span>
                <div className="flex flex-wrap gap-1.5">
                  {examples.map((ex, i) => (
                    <button
                      key={i}
                      type="button"
                      onClick={() => setGoal(ex)}
                      className="text-xs px-2.5 py-1 rounded-xl bg-slate-100 dark:bg-slate-800 hover:bg-indigo-50 dark:hover:bg-indigo-950/60 text-slate-600 dark:text-slate-300 hover:text-indigo-600 dark:hover:text-indigo-400 transition-colors text-left"
                    >
                      {ex}
                    </button>
                  ))}
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-bold text-slate-700 dark:text-slate-300 uppercase tracking-wider mb-1">
                    Tenggat Waktu (Opsional)
                  </label>
                  <input
                    type="text"
                    value={deadline}
                    onChange={(e) => setDeadline(e.target.value)}
                    placeholder="Misal: 3 hari lagi, akhir pekan..."
                    className="w-full px-3.5 py-2 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800/60 text-slate-900 dark:text-slate-100 text-xs focus:outline-none focus:ring-2 focus:ring-indigo-500"
                  />
                </div>

                <div>
                  <label className="block text-xs font-bold text-slate-700 dark:text-slate-300 uppercase tracking-wider mb-1">
                    Alokasi Waktu (Jam)
                  </label>
                  <input
                    type="number"
                    step="0.5"
                    value={availableHours}
                    onChange={(e) => setAvailableHours(e.target.value)}
                    placeholder="Contoh: 2 atau 4 jam"
                    className="w-full px-3.5 py-2 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800/60 text-slate-900 dark:text-slate-100 text-xs focus:outline-none focus:ring-2 focus:ring-indigo-500"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-700 dark:text-slate-300 uppercase tracking-wider mb-1">
                  Konteks Tambahan / Spesifikasi Khusus
                </label>
                <textarea
                  rows={2}
                  value={context}
                  onChange={(e) => setContext(e.target.value)}
                  placeholder="Misal: Saya pemula yang belum punya pengalaman sebelumnya..."
                  className="w-full px-3.5 py-2 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800/60 text-slate-900 dark:text-slate-100 text-xs focus:outline-none focus:ring-2 focus:ring-indigo-500 resize-none"
                />
              </div>

              {error && (
                <div className="p-3 rounded-xl bg-rose-50 dark:bg-rose-950/50 border border-rose-200 dark:border-rose-800 text-rose-700 dark:text-rose-300 text-xs flex items-center gap-2">
                  <AlertCircle className="w-4 h-4 shrink-0" />
                  <span>{error}</span>
                </div>
              )}

              <div className="pt-3">
                <button
                  type="submit"
                  disabled={isLoading || !goal.trim()}
                  className="w-full py-3.5 rounded-2xl bg-gradient-to-r from-indigo-600 via-indigo-700 to-amber-600 hover:from-indigo-700 hover:to-amber-700 text-white font-bold text-sm shadow-lg shadow-indigo-600/25 flex items-center justify-center gap-2 transition-all disabled:opacity-50 disabled:cursor-not-allowed hover:scale-[1.01]"
                >
                  {isLoading ? (
                    <>
                      <Sparkles className="w-4 h-4 animate-spin text-amber-300" />
                      <span>AI Sedang Menganalisis & Memecah Tugas...</span>
                    </>
                  ) : (
                    <>
                      <Sparkles className="w-4 h-4 text-amber-300" />
                      <span>Pecah Target Ini Sekarang</span>
                      <ArrowRight className="w-4 h-4" />
                    </>
                  )}
                </button>
              </div>
            </form>
          ) : (
            /* Result View */
            <div className="space-y-5 animate-in fade-in">
              
              {/* Summary Card */}
              <div className="p-4 rounded-2xl bg-indigo-50 dark:bg-indigo-950/40 border border-indigo-200 dark:border-indigo-800 space-y-2">
                <div className="flex items-center justify-between">
                  <span className="text-xs font-bold text-indigo-700 dark:text-indigo-300 uppercase tracking-wider">
                    🎯 Rencana Strategis AI
                  </span>
                  <div className="flex items-center gap-2">
                    <span className="text-xs px-2.5 py-0.5 rounded-full bg-indigo-200/70 dark:bg-indigo-900 font-bold text-indigo-800 dark:text-indigo-200">
                      Tingkat: {result.difficulty}
                    </span>
                    <span className="text-xs px-2.5 py-0.5 rounded-full bg-amber-100 dark:bg-amber-950/80 font-bold text-amber-800 dark:text-amber-300 flex items-center gap-1">
                      <Clock className="w-3 h-3" />
                      ~{result.estimatedTotalMinutes} Menit
                    </span>
                  </div>
                </div>
                <p className="text-sm font-medium text-slate-800 dark:text-slate-200">
                  {result.summary}
                </p>
              </div>

              {/* Tips */}
              {result.tips && result.tips.length > 0 && (
                <div className="p-3.5 rounded-2xl bg-amber-50/70 dark:bg-amber-950/30 border border-amber-200 dark:border-amber-800/60 space-y-1.5">
                  <div className="text-xs font-bold text-amber-800 dark:text-amber-300 flex items-center gap-1.5">
                    <Lightbulb className="w-3.5 h-3.5" />
                    Tips Sukses Eksekusi:
                  </div>
                  <ul className="text-xs text-slate-700 dark:text-slate-300 space-y-1 pl-5 list-disc">
                    {result.tips.map((tip, i) => (
                      <li key={i}>{tip}</li>
                    ))}
                  </ul>
                </div>
              )}

              {/* Sub-tasks selection list */}
              <div>
                <div className="flex items-center justify-between mb-2">
                  <h4 className="text-xs font-bold text-slate-700 dark:text-slate-300 uppercase tracking-wider">
                    Daftar Sub-Tugas Atomik ({selectedIndices.length}/{result.subtasks.length} Dipilih)
                  </h4>
                  <button
                    onClick={() => {
                      if (selectedIndices.length === result.subtasks.length) {
                        setSelectedIndices([]);
                      } else {
                        setSelectedIndices(result.subtasks.map((_, i) => i));
                      }
                    }}
                    className="text-xs font-semibold text-indigo-600 dark:text-indigo-400 hover:underline"
                  >
                    {selectedIndices.length === result.subtasks.length ? 'Batal Pilih Semua' : 'Pilih Semua'}
                  </button>
                </div>

                <div className="space-y-2">
                  {result.subtasks.map((st, idx) => {
                    const isSelected = selectedIndices.includes(idx);
                    return (
                      <div
                        key={idx}
                        onClick={() => handleToggleSubtask(idx)}
                        className={`p-3.5 rounded-2xl border transition-all cursor-pointer flex items-start gap-3 ${
                          isSelected
                            ? 'bg-white dark:bg-slate-800 border-indigo-300 dark:border-indigo-700 shadow-xs'
                            : 'bg-slate-50 dark:bg-slate-900 border-slate-200 dark:border-slate-800 opacity-60'
                        }`}
                      >
                        <div className={`w-5 h-5 rounded-lg flex items-center justify-center mt-0.5 transition-colors ${
                          isSelected 
                            ? 'bg-indigo-600 text-white' 
                            : 'border border-slate-300 dark:border-slate-600'
                        }`}>
                          {isSelected && <Check className="w-3.5 h-3.5 stroke-[3]" />}
                        </div>

                        <div className="flex-1 min-w-0">
                          <div className="flex items-center justify-between gap-2 flex-wrap">
                            <span className="text-xs sm:text-sm font-bold text-slate-900 dark:text-slate-100">
                              {idx + 1}. {st.title}
                            </span>
                            <div className="flex items-center gap-1.5">
                              <span className="text-[10px] px-2 py-0.5 rounded-full bg-slate-100 dark:bg-slate-700 text-slate-600 dark:text-slate-300 font-medium">
                                {st.category}
                              </span>
                              <span className="text-[10px] px-2 py-0.5 rounded-full bg-amber-100 dark:bg-amber-950 text-amber-700 dark:text-amber-300 font-bold flex items-center gap-0.5">
                                <Clock className="w-2.5 h-2.5" />
                                {st.estimatedMinutes}m
                              </span>
                            </div>
                          </div>
                          <p className="text-xs text-slate-500 dark:text-slate-400 mt-1">
                            {st.description}
                          </p>
                        </div>
                      </div>
                    );
                  })}
                </div>
              </div>

              {/* Action Buttons */}
              <div className="flex items-center justify-between gap-3 pt-4 border-t border-slate-100 dark:border-slate-800">
                <button
                  type="button"
                  onClick={() => setResult(null)}
                  className="px-4 py-2.5 rounded-xl text-xs font-semibold text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors"
                >
                  ← Buat Ulang Target
                </button>

                <button
                  type="button"
                  onClick={handleImportSelected}
                  disabled={selectedIndices.length === 0}
                  className="px-6 py-2.5 rounded-xl text-xs font-bold bg-indigo-600 hover:bg-indigo-700 text-white shadow-md shadow-indigo-600/20 flex items-center gap-2 transition-all hover:scale-105 disabled:opacity-50"
                >
                  <ListPlus className="w-4 h-4" />
                  <span>Masukkan {selectedIndices.length} Tugas ke Perencana</span>
                </button>
              </div>

            </div>
          )}

        </div>
      </div>
    </div>
  );
};
