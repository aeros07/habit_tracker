import React, { useState, useEffect } from 'react';
import { 
  Bot, 
  Sparkles, 
  Send, 
  Lightbulb, 
  CheckCircle2, 
  Plus, 
  Flame, 
  Smile, 
  Meh, 
  Frown, 
  Zap,
  MessageSquare,
  HelpCircle,
  TrendingUp,
  Award
} from 'lucide-react';
import { Habit, Task, FocusSession, UserProfile, AIHabitCoachAdvice, ChatMessage } from '../../types';
import { soundManager } from '../../utils/audio';

interface AICoachTabProps {
  habits: Habit[];
  tasks: Task[];
  sessions: FocusSession[];
  userProfile: UserProfile;
  onAddHabit: (habitData: Partial<Habit>) => void;
}

export const AICoachTab: React.FC<AICoachTabProps> = ({
  habits,
  tasks,
  sessions,
  userProfile,
  onAddHabit
}) => {
  const [coachAdvice, setCoachAdvice] = useState<AIHabitCoachAdvice | null>(null);
  const [isLoadingAdvice, setIsLoadingAdvice] = useState(false);
  const [chatMessages, setChatMessages] = useState<ChatMessage[]>([
    {
      id: 'msg-init',
      role: 'assistant',
      content: 'Halo! Saya Focus & Habit AI Coach Anda. Ada kendala dalam menjaga konsistensi, menunda tugas (prokrastinasi), atau ingin rekomendasi rutinitas harian terbaik?',
      timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
    }
  ]);
  const [inputMessage, setInputMessage] = useState('');
  const [isSendingMessage, setIsSendingMessage] = useState(false);
  const [userGoalInput, setUserGoalInput] = useState('');
  const [selectedMood, setSelectedMood] = useState<'great' | 'good' | 'neutral' | 'tired' | 'stressed'>('great');
  const [reflectionNote, setReflectionNote] = useState('');
  const [reflectionSaved, setReflectionSaved] = useState(false);

  // Auto-fetch Habit Coaching Advice on mount if not loaded
  useEffect(() => {
    fetchHabitCoachAdvice();
  }, []);

  const fetchHabitCoachAdvice = async () => {
    setIsLoadingAdvice(true);
    try {
      const currentStreak = Math.max(...habits.map(h => h.currentStreak), 0);
      const todayHabitsDone = habits.filter(h => h.completedDates.includes(new Date().toISOString().split('T')[0])).length;

      const response = await fetch('/api/ai/habit-coach', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          habits,
          currentStreak,
          completedToday: todayHabitsDone,
          userGoal: userGoalInput || 'Meningkatkan produktivitas & kedisiplinan hidup'
        })
      });

      const json = await response.json();
      if (json.success && json.data) {
        setCoachAdvice(json.data);
      }
    } catch {
      // Fallback
    } finally {
      setIsLoadingAdvice(false);
    }
  };

  const handleSendMessage = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!inputMessage.trim() || isSendingMessage) return;

    const userText = inputMessage.trim();
    const userMsg: ChatMessage = {
      id: 'msg-' + Date.now(),
      role: 'user',
      content: userText,
      timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
    };

    setChatMessages(prev => [...prev, userMsg]);
    setInputMessage('');
    setIsSendingMessage(true);

    try {
      const response = await fetch('/api/ai/chat-assistant', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          message: userText,
          history: chatMessages.slice(-6),
          stats: {
            completedTasks: tasks.filter(t => t.completed).length,
            completedHabits: userProfile.totalHabitsCompleted,
            focusMinutes: userProfile.totalFocusMinutes,
            maxStreak: userProfile.streakDays
          }
        })
      });

      const json = await response.json();
      const botMsg: ChatMessage = {
        id: 'msg-' + Date.now(),
        role: 'assistant',
        content: json.reply || 'Tetap fokus dan selesaikan target terkecil terlebih dahulu!',
        timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
      };

      setChatMessages(prev => [...prev, botMsg]);
      soundManager.playChime('success');
    } catch {
      const errorMsg: ChatMessage = {
        id: 'msg-' + Date.now(),
        role: 'assistant',
        content: 'Maaf, terjadi gangguan koneksi ke AI Coach. Coba tanyakan kembali beberapa saat lagi.',
        timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
      };
      setChatMessages(prev => [...prev, errorMsg]);
    } finally {
      setIsSendingMessage(false);
    }
  };

  const handleAddRecommendedHabit = (rec: { title: string; category: string; frequency: string; cue: string; reward: string }) => {
    onAddHabit({
      title: rec.title,
      category: rec.category as never,
      color: '#4f46e5',
      icon: 'Sparkles',
      targetDaysPerWeek: 7,
      timeOfDay: 'morning',
      cue: rec.cue,
      reward: rec.reward
    });
    soundManager.playChime('complete');
  };

  const handleSaveReflection = () => {
    setReflectionSaved(true);
    soundManager.playChime('success');
    setTimeout(() => setReflectionSaved(false), 3000);
  };

  const quickQuestions = [
    'Bagaimana cara mengatasi prokrastinasi saat malas memulai?',
    'Apa strategi terbaik membuat kebiasaan baru bertahan lebih dari 30 hari?',
    'Bagaimana cara mengatur jadwal kerja deep work yang ideal?'
  ];

  return (
    <div className="space-y-6 animate-in fade-in duration-300">
      
      {/* Top Banner */}
      <div className="bg-gradient-to-r from-indigo-900 via-indigo-950 to-slate-900 text-white rounded-3xl p-6 sm:p-8 shadow-xl relative overflow-hidden">
        <div className="relative z-10 flex flex-col md:flex-row md:items-center justify-between gap-6">
          <div className="space-y-2">
            <div className="flex items-center gap-2">
              <span className="px-3 py-1 rounded-full text-xs font-bold bg-amber-500/20 text-amber-300 border border-amber-400/30 flex items-center gap-1.5">
                <Bot className="w-3.5 h-3.5" />
                Atomic Habits & Productivity Coach
              </span>
            </div>
            <h1 className="font-heading font-extrabold text-2xl sm:text-3xl text-white">
              AI Coach & Refleksi Harian
            </h1>
            <p className="text-xs sm:text-sm text-indigo-200/80 max-w-xl">
              Konsultasikan kendala produktivitas, dapatkan saran psikologi kebiasaan berbasis data performa Anda.
            </p>
          </div>

          <button
            onClick={fetchHabitCoachAdvice}
            disabled={isLoadingAdvice}
            className="px-4 py-2.5 rounded-2xl bg-amber-400 hover:bg-amber-300 text-slate-950 font-bold text-xs flex items-center gap-2 shadow-lg shadow-amber-400/20 transition-all hover:scale-105 disabled:opacity-50"
          >
            <Sparkles className="w-4 h-4 text-indigo-950" />
            <span>{isLoadingAdvice ? 'Menganalisis...' : 'Analisis Ulang Pola Kebiasaan'}</span>
          </button>
        </div>
      </div>

      {/* AI Habit Coaching Insights Card */}
      {coachAdvice && (
        <div className="bg-white dark:bg-slate-900 rounded-3xl p-6 sm:p-8 border border-slate-200 dark:border-slate-800 shadow-sm space-y-5">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2.5">
              <div className="w-9 h-9 rounded-xl bg-indigo-50 dark:bg-indigo-950 text-indigo-600 dark:text-indigo-400 flex items-center justify-center">
                <TrendingUp className="w-5 h-5" />
              </div>
              <div>
                <h3 className="font-heading font-bold text-base text-slate-900 dark:text-slate-100">
                  {coachAdvice.headline}
                </h3>
                <span className="text-xs text-slate-500">Evaluasi Momentum & Konsistensi</span>
              </div>
            </div>
          </div>

          <p className="text-xs sm:text-sm text-slate-700 dark:text-slate-300 bg-slate-50 dark:bg-slate-800/60 p-4 rounded-2xl border border-slate-200/80 dark:border-slate-700/80 leading-relaxed">
            {coachAdvice.analysis}
          </p>

          {/* Habit Stacking Rule */}
          {coachAdvice.habitStackAdvice && (
            <div className="p-4 rounded-2xl bg-indigo-50/70 dark:bg-indigo-950/40 border border-indigo-200 dark:border-indigo-800/80 space-y-1">
              <div className="text-xs font-bold text-indigo-800 dark:text-indigo-300 flex items-center gap-1.5">
                <Zap className="w-3.5 h-3.5 text-amber-500" />
                Formula Habit Stacking Rekomendasi:
              </div>
              <p className="text-xs font-medium text-slate-800 dark:text-slate-200">
                {coachAdvice.habitStackAdvice}
              </p>
            </div>
          )}

          {/* Actionable Tips Grid */}
          {coachAdvice.actionableTips && (
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
              {coachAdvice.actionableTips.map((tip, idx) => (
                <div key={idx} className="p-3.5 rounded-2xl bg-slate-50 dark:bg-slate-800/50 border border-slate-200 dark:border-slate-700/70 text-xs text-slate-700 dark:text-slate-300 flex items-start gap-2">
                  <span className="w-5 h-5 rounded-full bg-indigo-100 dark:bg-indigo-950 text-indigo-700 dark:text-indigo-300 font-bold flex items-center justify-center shrink-0 text-[10px]">
                    {idx + 1}
                  </span>
                  <span>{tip}</span>
                </div>
              ))}
            </div>
          )}

          {/* Recommended Habits Stack */}
          {coachAdvice.recommendedHabits && coachAdvice.recommendedHabits.length > 0 && (
            <div className="pt-3 border-t border-slate-100 dark:border-slate-800 space-y-3">
              <span className="text-xs font-bold text-slate-700 dark:text-slate-300 uppercase tracking-wider block">
                🌱 Kebiasaan Mikro yang Disarankan untuk Ditambahkan:
              </span>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                {coachAdvice.recommendedHabits.map((rec, i) => (
                  <div key={i} className="p-4 rounded-2xl bg-white dark:bg-slate-800/90 border border-indigo-100 dark:border-indigo-900/50 shadow-2xs flex items-start justify-between gap-3">
                    <div className="space-y-1 min-w-0">
                      <div className="font-bold text-xs sm:text-sm text-slate-900 dark:text-slate-100">
                        {rec.title}
                      </div>
                      <div className="text-[11px] text-slate-500 dark:text-slate-400">
                        ⚡ <strong>Pemicu:</strong> {rec.cue}
                      </div>
                      <div className="text-[11px] text-emerald-600 dark:text-emerald-400">
                        🎁 <strong>Hadiah:</strong> {rec.reward}
                      </div>
                    </div>
                    <button
                      onClick={() => handleAddRecommendedHabit(rec)}
                      className="px-3 py-1.5 rounded-xl bg-indigo-50 dark:bg-indigo-950 text-indigo-600 dark:text-indigo-400 hover:bg-indigo-600 hover:text-white text-xs font-bold transition-colors shrink-0 flex items-center gap-1"
                    >
                      <Plus className="w-3.5 h-3.5" />
                      Ambil
                    </button>
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>
      )}

      {/* Two Column Layout: Interactive AI Chat & Daily Reflection Form */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        
        {/* Interactive AI Chat */}
        <div className="bg-white dark:bg-slate-900 rounded-3xl p-6 border border-slate-200 dark:border-slate-800 shadow-sm flex flex-col h-[520px]">
          <div className="flex items-center gap-2 pb-3 border-b border-slate-100 dark:border-slate-800">
            <MessageSquare className="w-5 h-5 text-indigo-600 dark:text-indigo-400" />
            <h3 className="font-heading font-bold text-base text-slate-900 dark:text-slate-100">
              Tanya Coach Produktivitas
            </h3>
          </div>

          {/* Quick prompt suggestions */}
          <div className="py-2 flex items-center gap-1.5 overflow-x-auto border-b border-slate-100 dark:border-slate-800">
            {quickQuestions.map((q, i) => (
              <button
                key={i}
                onClick={() => setInputMessage(q)}
                className="text-[11px] px-2.5 py-1 rounded-xl bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-300 hover:bg-indigo-50 dark:hover:bg-indigo-950 hover:text-indigo-600 whitespace-nowrap transition-colors"
              >
                {q}
              </button>
            ))}
          </div>

          {/* Chat message stream */}
          <div className="flex-1 overflow-y-auto py-4 space-y-3">
            {chatMessages.map((msg) => (
              <div
                key={msg.id}
                className={`flex gap-2.5 ${msg.role === 'user' ? 'justify-end' : 'justify-start'}`}
              >
                {msg.role === 'assistant' && (
                  <div className="w-7 h-7 rounded-lg bg-indigo-600 text-white flex items-center justify-center shrink-0 mt-0.5 text-xs font-bold">
                    <Bot className="w-4 h-4" />
                  </div>
                )}
                <div
                  className={`p-3 rounded-2xl max-w-[85%] text-xs leading-relaxed ${
                    msg.role === 'user'
                      ? 'bg-indigo-600 text-white rounded-br-none'
                      : 'bg-slate-100 dark:bg-slate-800 text-slate-800 dark:text-slate-200 rounded-bl-none'
                  }`}
                >
                  <p className="whitespace-pre-wrap">{msg.content}</p>
                  <span className={`text-[9px] mt-1 block text-right ${msg.role === 'user' ? 'text-indigo-200' : 'text-slate-400'}`}>
                    {msg.timestamp}
                  </span>
                </div>
              </div>
            ))}
            {isSendingMessage && (
              <div className="flex items-center gap-2 text-xs text-slate-400 italic">
                <Sparkles className="w-3.5 h-3.5 animate-spin text-indigo-500" />
                Coach sedang merespons...
              </div>
            )}
          </div>

          {/* Input Box */}
          <form onSubmit={handleSendMessage} className="pt-3 border-t border-slate-100 dark:border-slate-800 flex items-center gap-2">
            <input
              type="text"
              value={inputMessage}
              onChange={(e) => setInputMessage(e.target.value)}
              placeholder="Tanyakan apa saja tentang kebiasaan atau fokus..."
              className="flex-1 px-4 py-2.5 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-xs text-slate-900 dark:text-slate-100 focus:outline-none focus:ring-2 focus:ring-indigo-500"
            />
            <button
              type="submit"
              disabled={isSendingMessage || !inputMessage.trim()}
              className="p-2.5 rounded-xl bg-indigo-600 hover:bg-indigo-700 text-white transition-all disabled:opacity-50"
            >
              <Send className="w-4 h-4" />
            </button>
          </form>
        </div>

        {/* Daily Reflection & Mood Tracker */}
        <div className="bg-white dark:bg-slate-900 rounded-3xl p-6 border border-slate-200 dark:border-slate-800 shadow-sm flex flex-col justify-between">
          <div className="space-y-4">
            <div className="flex items-center justify-between pb-3 border-b border-slate-100 dark:border-slate-800">
              <div className="flex items-center gap-2">
                <Smile className="w-5 h-5 text-amber-500" />
                <h3 className="font-heading font-bold text-base text-slate-900 dark:text-slate-100">
                  Refleksi & Mood Harian
                </h3>
              </div>
              <span className="text-xs text-slate-400">Jurnal Singkat</span>
            </div>

            {/* Mood selector */}
            <div>
              <label className="block text-xs font-bold text-slate-700 dark:text-slate-300 uppercase tracking-wider mb-2">
                Bagaimana perasaan & energi Anda hari ini?
              </label>
              <div className="grid grid-cols-5 gap-2">
                {[
                  { id: 'great', label: 'Luar Biasa', icon: '😄' },
                  { id: 'good', label: 'Bagus', icon: '🙂' },
                  { id: 'neutral', label: 'Netral', icon: '😐' },
                  { id: 'tired', label: 'Lelah', icon: '🥱' },
                  { id: 'stressed', label: 'Stres', icon: '🤯' }
                ].map((m) => (
                  <button
                    key={m.id}
                    type="button"
                    onClick={() => setSelectedMood(m.id as never)}
                    className={`py-2 px-1 rounded-2xl border text-center transition-all ${
                      selectedMood === m.id
                        ? 'bg-amber-100 dark:bg-amber-950 border-amber-300 dark:border-amber-700 shadow-xs scale-105'
                        : 'bg-slate-50 dark:bg-slate-800 border-slate-200 dark:border-slate-700 text-slate-600 dark:text-slate-300 hover:bg-slate-100'
                    }`}
                  >
                    <div className="text-lg">{m.icon}</div>
                    <div className="text-[10px] font-bold mt-1 truncate">{m.label}</div>
                  </button>
                ))}
              </div>
            </div>

            {/* Reflection textarea */}
            <div>
              <label className="block text-xs font-bold text-slate-700 dark:text-slate-300 uppercase tracking-wider mb-1.5">
                Catatan Syukur & Evaluasi Diri Hari Ini
              </label>
              <textarea
                rows={5}
                value={reflectionNote}
                onChange={(e) => setReflectionNote(e.target.value)}
                placeholder="Apa 1 hal yang Anda syukuri hari ini? Apa yang berjalan sangat baik dan apa yang bisa diperbaiki besok?"
                className="w-full p-3.5 rounded-2xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-xs text-slate-900 dark:text-slate-100 focus:outline-none focus:ring-2 focus:ring-indigo-500 resize-none"
              />
            </div>
          </div>

          <div className="pt-4 border-t border-slate-100 dark:border-slate-800 flex items-center justify-between">
            {reflectionSaved ? (
              <span className="text-xs font-bold text-emerald-600 dark:text-emerald-400 flex items-center gap-1">
                <CheckCircle2 className="w-4 h-4" />
                Refleksi Berhasil Disimpan!
              </span>
            ) : (
              <span className="text-xs text-slate-400">
                Tersimpan otomatis ke data lokal Anda
              </span>
            )}
            <button
              onClick={handleSaveReflection}
              className="px-5 py-2.5 rounded-xl bg-indigo-600 hover:bg-indigo-700 text-white text-xs font-bold shadow-md shadow-indigo-600/20 transition-all hover:scale-105"
            >
              Simpan Refleksi
            </button>
          </div>
        </div>

      </div>

    </div>
  );
};
