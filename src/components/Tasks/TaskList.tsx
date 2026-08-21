import React, { useState } from 'react';
import { 
  Plus, 
  Sparkles, 
  Check, 
  Clock, 
  Calendar, 
  Tag, 
  Trash2, 
  Edit3, 
  Play, 
  Layers, 
  Grid2X2, 
  List, 
  CheckCircle2, 
  Search,
  ChevronDown,
  ChevronUp,
  Flame,
  AlertCircle
} from 'lucide-react';
import { Task, Priority } from '../../types';
import { TaskModal } from './TaskModal';
import { AIDecomposerModal } from './AIDecomposerModal';
import { getTodayString, formatDateIndo } from '../../utils/dateUtils';
import { soundManager } from '../../utils/audio';
import confetti from 'canvas-confetti';

interface TaskListProps {
  tasks: Task[];
  onAddTask: (taskData: Partial<Task>) => void;
  onImportAITasks: (tasks: Partial<Task>[]) => void;
  onEditTask: (task: Task) => void;
  onDeleteTask: (taskId: string) => void;
  onToggleTask: (taskId: string) => void;
  onToggleSubtask: (taskId: string, subtaskId: string) => void;
  onStartFocus: (task: Task) => void;
}

export const TaskList: React.FC<TaskListProps> = ({
  tasks,
  onAddTask,
  onImportAITasks,
  onEditTask,
  onDeleteTask,
  onToggleTask,
  onToggleSubtask,
  onStartFocus
}) => {
  const [viewMode, setViewMode] = useState<'list' | 'matrix'>('list');
  const [activeFilter, setActiveFilter] = useState<'today' | 'all' | 'pending' | 'completed'>('today');
  const [searchQuery, setSearchQuery] = useState('');
  const [priorityFilter, setPriorityFilter] = useState<string>('all');
  const [isTaskModalOpen, setIsTaskModalOpen] = useState(false);
  const [isAIDecomposerOpen, setIsAIDecomposerOpen] = useState(false);
  const [editingTask, setEditingTask] = useState<Task | null>(null);
  const [expandedTasks, setExpandedTasks] = useState<string[]>([]);

  const todayStr = getTodayString();

  const handleToggleTaskWithSound = (taskId: string, wasCompleted: boolean) => {
    if (!wasCompleted) {
      soundManager.playChime('success');
      confetti({
        particleCount: 30,
        spread: 50,
        origin: { y: 0.8 },
        colors: ['#4f46e5', '#10b981', '#f59e0b']
      });
    }
    onToggleTask(taskId);
  };

  const toggleExpand = (taskId: string) => {
    setExpandedTasks(prev => 
      prev.includes(taskId) ? prev.filter(id => id !== taskId) : [...prev, taskId]
    );
  };

  const filteredTasks = tasks.filter(t => {
    // Search query
    if (searchQuery.trim()) {
      const q = searchQuery.toLowerCase();
      const matchTitle = t.title.toLowerCase().includes(q);
      const matchDesc = t.description?.toLowerCase().includes(q);
      const matchTag = t.tags?.some(tag => tag.toLowerCase().includes(q));
      if (!matchTitle && !matchDesc && !matchTag) return false;
    }

    // Priority filter
    if (priorityFilter !== 'all' && t.priority !== priorityFilter) {
      return false;
    }

    // Status filter
    if (activeFilter === 'today') {
      return t.dueDate === todayStr || (!t.dueDate && !t.completed);
    } else if (activeFilter === 'pending') {
      return !t.completed;
    } else if (activeFilter === 'completed') {
      return t.completed;
    }
    return true;
  });

  // Calculate task summary
  const todayTasks = tasks.filter(t => t.dueDate === todayStr || (!t.dueDate && !t.completed));
  const completedTodayTasks = todayTasks.filter(t => t.completed).length;
  const todayEstimatedMinutes = todayTasks.reduce((sum, t) => sum + (t.completed ? 0 : t.estimatedMinutes), 0);

  const getPriorityBadge = (priority: Priority) => {
    switch (priority) {
      case 'high':
        return <span className="text-[10px] px-2 py-0.5 rounded-full font-bold bg-rose-100 dark:bg-rose-950 text-rose-700 dark:text-rose-300 border border-rose-200 dark:border-rose-800">Tinggi</span>;
      case 'medium':
        return <span className="text-[10px] px-2 py-0.5 rounded-full font-bold bg-amber-100 dark:bg-amber-950 text-amber-700 dark:text-amber-300 border border-amber-200 dark:border-amber-800">Sedang</span>;
      case 'low':
        return <span className="text-[10px] px-2 py-0.5 rounded-full font-bold bg-emerald-100 dark:bg-emerald-950 text-emerald-700 dark:text-emerald-300 border border-emerald-200 dark:border-emerald-800">Rendah</span>;
    }
  };

  return (
    <div className="space-y-6 animate-in fade-in duration-300">
      
      {/* Header Banner */}
      <div className="bg-gradient-to-r from-slate-900 via-indigo-950 to-slate-900 text-white rounded-3xl p-6 sm:p-8 shadow-xl relative overflow-hidden">
        <div className="relative z-10 flex flex-col md:flex-row md:items-center justify-between gap-6">
          <div className="space-y-2">
            <div className="flex items-center gap-2">
              <span className="px-3 py-1 rounded-full text-xs font-bold bg-amber-500/20 text-amber-300 border border-amber-400/30 flex items-center gap-1.5">
                <Clock className="w-3.5 h-3.5" />
                Sisa Waktu Fokus: {todayEstimatedMinutes} Menit
              </span>
            </div>
            <h1 className="font-heading font-extrabold text-2xl sm:text-3xl text-white">
              Perencana Tugas & AI Decomposer
            </h1>
            <p className="text-xs sm:text-sm text-slate-300 max-w-xl">
              Fokus pada tugas prioritas tinggi dan gunakan AI untuk memecah proyek rumit menjadi sub-tugas terukur.
            </p>
          </div>

          {/* Action CTAs */}
          <div className="flex items-center gap-3 flex-wrap">
            <button
              id="ai-decomposer-btn"
              onClick={() => setIsAIDecomposerOpen(true)}
              className="px-4 py-3 rounded-2xl bg-gradient-to-r from-amber-400 to-amber-500 hover:from-amber-300 hover:to-amber-400 text-slate-950 font-bold text-xs flex items-center gap-2 shadow-lg shadow-amber-500/20 transition-all hover:scale-105"
            >
              <Sparkles className="w-4 h-4 text-indigo-950" />
              <span>⚡ Pecah Target AI</span>
            </button>

            <button
              id="add-task-btn"
              onClick={() => { setEditingTask(null); setIsTaskModalOpen(true); }}
              className="px-4 py-3 rounded-2xl bg-indigo-600 hover:bg-indigo-700 text-white font-bold text-xs flex items-center gap-1.5 shadow-lg shadow-indigo-600/20 transition-all hover:scale-105"
            >
              <Plus className="w-4 h-4 stroke-[3]" />
              <span>Tambah Tugas</span>
            </button>
          </div>
        </div>
      </div>

      {/* Filter and View Controls */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        
        {/* Status Filters */}
        <div className="flex items-center gap-1.5 bg-slate-100 dark:bg-slate-800/80 p-1.5 rounded-2xl border border-slate-200 dark:border-slate-700 max-w-full overflow-x-auto">
          {[
            { id: 'today', label: `Hari Ini (${todayTasks.length})` },
            { id: 'all', label: `Semua (${tasks.length})` },
            { id: 'pending', label: `Tertunda (${tasks.filter(t => !t.completed).length})` },
            { id: 'completed', label: `Selesai (${tasks.filter(t => t.completed).length})` }
          ].map((tab) => (
            <button
              key={tab.id}
              onClick={() => setActiveFilter(tab.id as never)}
              className={`px-3 py-1.5 rounded-xl text-xs font-bold whitespace-nowrap transition-all ${
                activeFilter === tab.id
                  ? 'bg-white dark:bg-slate-900 text-indigo-600 dark:text-indigo-400 shadow-sm'
                  : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-slate-200'
              }`}
            >
              {tab.label}
            </button>
          ))}
        </div>

        {/* Search, Priority & View Mode */}
        <div className="flex items-center gap-2 flex-wrap sm:flex-nowrap">
          {/* Search bar */}
          <div className="relative flex-1 sm:w-48">
            <Search className="w-4 h-4 text-slate-400 absolute left-3 top-2.5" />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Cari tugas..."
              className="w-full pl-9 pr-3 py-2 rounded-xl text-xs bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 text-slate-900 dark:text-slate-100 placeholder-slate-400 focus:outline-none focus:ring-2 focus:ring-indigo-500"
            />
          </div>

          {/* Priority filter */}
          <select
            value={priorityFilter}
            onChange={(e) => setPriorityFilter(e.target.value)}
            className="px-3 py-2 rounded-xl text-xs bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 text-slate-700 dark:text-slate-300 focus:outline-none focus:ring-2 focus:ring-indigo-500"
          >
            <option value="all">Semua Prioritas</option>
            <option value="high">🔴 Tinggi</option>
            <option value="medium">🟡 Sedang</option>
            <option value="low">🟢 Rendah</option>
          </select>

          {/* View switcher */}
          <div className="flex items-center bg-slate-100 dark:bg-slate-800 p-1 rounded-xl border border-slate-200 dark:border-slate-700">
            <button
              onClick={() => setViewMode('list')}
              className={`p-1.5 rounded-lg transition-colors ${
                viewMode === 'list' 
                  ? 'bg-white dark:bg-slate-900 text-indigo-600 dark:text-indigo-400 shadow-xs' 
                  : 'text-slate-400 hover:text-slate-700'
              }`}
              title="Tampilan Daftar"
            >
              <List className="w-4 h-4" />
            </button>
            <button
              onClick={() => setViewMode('matrix')}
              className={`p-1.5 rounded-lg transition-colors ${
                viewMode === 'matrix' 
                  ? 'bg-white dark:bg-slate-900 text-indigo-600 dark:text-indigo-400 shadow-xs' 
                  : 'text-slate-400 hover:text-slate-700'
              }`}
              title="Matriks Eisenhower"
            >
              <Grid2X2 className="w-4 h-4" />
            </button>
          </div>
        </div>

      </div>

      {/* Main Task Display: List or Matrix */}
      {viewMode === 'list' ? (
        <div className="space-y-3">
          {filteredTasks.length > 0 ? (
            filteredTasks.map((task) => {
              const isExpanded = expandedTasks.includes(task.id);
              const subtasksDone = task.subtasks?.filter(s => s.completed).length || 0;
              const subtasksTotal = task.subtasks?.length || 0;

              return (
                <div
                  key={task.id}
                  id={`task-item-${task.id}`}
                  className={`bg-white dark:bg-slate-900 rounded-2xl p-4 sm:p-5 border transition-all duration-200 shadow-xs hover:shadow-md ${
                    task.completed
                      ? 'border-slate-200 dark:border-slate-800 opacity-60 bg-slate-50/50 dark:bg-slate-900/40'
                      : 'border-slate-200 dark:border-slate-800'
                  }`}
                >
                  <div className="flex items-start justify-between gap-3">
                    
                    {/* Left: Checkbox + Content */}
                    <div className="flex items-start gap-3 flex-1 min-w-0">
                      <button
                        type="button"
                        onClick={() => handleToggleTaskWithSound(task.id, task.completed)}
                        className={`w-6 h-6 rounded-lg flex items-center justify-center mt-0.5 shrink-0 transition-all ${
                          task.completed
                            ? 'bg-emerald-500 text-white font-bold'
                            : 'border-2 border-slate-300 dark:border-slate-600 hover:border-indigo-500'
                        }`}
                      >
                        {task.completed && <Check className="w-4 h-4 stroke-[3]" />}
                      </button>

                      <div className="flex-1 min-w-0">
                        <div className="flex items-center gap-2 flex-wrap">
                          <span className={`font-heading font-bold text-sm sm:text-base ${
                            task.completed 
                              ? 'line-through text-slate-400 dark:text-slate-500' 
                              : 'text-slate-900 dark:text-slate-100'
                          }`}>
                            {task.title}
                          </span>
                          {getPriorityBadge(task.priority)}
                          {task.parentGoal && (
                            <span className="text-[10px] px-2 py-0.5 rounded-full bg-indigo-50 dark:bg-indigo-950/60 text-indigo-700 dark:text-indigo-300 font-semibold border border-indigo-200 dark:border-indigo-900">
                              🎯 {task.parentGoal}
                            </span>
                          )}
                        </div>

                        {task.description && (
                          <p className="text-xs text-slate-500 dark:text-slate-400 mt-1 line-clamp-2">
                            {task.description}
                          </p>
                        )}

                        {/* Meta Tags */}
                        <div className="flex items-center gap-3 text-xs text-slate-500 dark:text-slate-400 mt-2 flex-wrap">
                          <span className="flex items-center gap-1">
                            <Clock className="w-3.5 h-3.5 text-slate-400" />
                            {task.estimatedMinutes} Menit
                          </span>

                          {task.dueDate && (
                            <span className="flex items-center gap-1">
                              <Calendar className="w-3.5 h-3.5 text-slate-400" />
                              {task.dueDate === todayStr ? 'Hari Ini' : task.dueDate}
                            </span>
                          )}

                          <span className="px-2 py-0.5 rounded-md bg-slate-100 dark:bg-slate-800 text-[11px] font-medium text-slate-600 dark:text-slate-300">
                            {task.category}
                          </span>

                          {task.tags?.map((tg) => (
                            <span key={tg} className="text-[10px] text-slate-400 font-medium">
                              #{tg}
                            </span>
                          ))}
                        </div>
                      </div>
                    </div>

                    {/* Right: Focus button & actions */}
                    <div className="flex items-center gap-1.5 shrink-0">
                      {!task.completed && (
                        <button
                          type="button"
                          onClick={() => onStartFocus(task)}
                          className="px-3 py-1.5 rounded-xl bg-amber-50 dark:bg-amber-950/70 hover:bg-amber-100 dark:hover:bg-amber-900/90 text-amber-800 dark:text-amber-300 font-bold text-xs border border-amber-300/80 dark:border-amber-700/60 flex items-center gap-1.5 shadow-xs transition-transform hover:scale-105"
                          title="Mulai Sesi Fokus Pomodoro untuk tugas ini"
                        >
                          <Play className="w-3.5 h-3.5 fill-current" />
                          <span className="hidden sm:inline">Fokus</span>
                        </button>
                      )}

                      {subtasksTotal > 0 && (
                        <button
                          onClick={() => toggleExpand(task.id)}
                          className="p-1.5 rounded-lg text-slate-400 hover:text-slate-700 dark:hover:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800 text-xs font-semibold flex items-center gap-1"
                        >
                          <span>{subtasksDone}/{subtasksTotal}</span>
                          {isExpanded ? <ChevronUp className="w-3.5 h-3.5" /> : <ChevronDown className="w-3.5 h-3.5" />}
                        </button>
                      )}

                      <button
                        onClick={() => { setEditingTask(task); setIsTaskModalOpen(true); }}
                        className="p-1.5 rounded-lg text-slate-400 hover:text-slate-700 dark:hover:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800"
                      >
                        <Edit3 className="w-4 h-4" />
                      </button>

                      <button
                        onClick={() => onDeleteTask(task.id)}
                        className="p-1.5 rounded-lg text-slate-400 hover:text-rose-600 dark:hover:text-rose-400 hover:bg-rose-50 dark:hover:bg-rose-950/40"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </div>

                  </div>

                  {/* Collapsible Subtasks checklist */}
                  {isExpanded && task.subtasks && task.subtasks.length > 0 && (
                    <div className="mt-3 pt-3 border-t border-slate-100 dark:border-slate-800/80 space-y-2 pl-9">
                      {task.subtasks.map((st) => (
                        <div key={st.id} className="flex items-center gap-2.5">
                          <button
                            type="button"
                            onClick={() => onToggleSubtask(task.id, st.id)}
                            className={`w-4 h-4 rounded flex items-center justify-center transition-colors ${
                              st.completed 
                                ? 'bg-emerald-500 text-white' 
                                : 'border border-slate-300 dark:border-slate-600'
                            }`}
                          >
                            {st.completed && <Check className="w-3 h-3 stroke-[3]" />}
                          </button>
                          <span className={`text-xs ${
                            st.completed ? 'line-through text-slate-400' : 'text-slate-700 dark:text-slate-300'
                          }`}>
                            {st.title}
                          </span>
                        </div>
                      ))}
                    </div>
                  )}

                </div>
              );
            })
          ) : (
            <div className="bg-white dark:bg-slate-900 rounded-3xl p-8 sm:p-12 text-center border border-dashed border-slate-200 dark:border-slate-800 space-y-3">
              <CheckCircle2 className="w-12 h-12 text-slate-300 dark:text-slate-600 mx-auto" />
              <h3 className="font-heading font-bold text-base text-slate-800 dark:text-slate-200">
                Tidak ada tugas pada filter ini
              </h3>
              <p className="text-xs text-slate-500 max-w-sm mx-auto">
                Tambahkan tugas baru atau gunakan AI Target Decomposer untuk merencanakan target Anda.
              </p>
            </div>
          )}
        </div>
      ) : (
        /* Eisenhower Matrix 4 Quadrants View */
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          
          {/* Quadrant 1: Urgent & Important (High Priority) */}
          <div className="bg-rose-50/40 dark:bg-rose-950/20 border border-rose-200 dark:border-rose-900/60 rounded-3xl p-5 space-y-3">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2">
                <span className="w-3 h-3 rounded-full bg-rose-500" />
                <h3 className="font-heading font-bold text-sm text-rose-900 dark:text-rose-200">
                  1. Mendesak & Penting (Kerjakan Segera)
                </h3>
              </div>
              <span className="text-xs font-bold text-rose-600 dark:text-rose-400">
                {tasks.filter(t => !t.completed && t.priority === 'high').length} Tugas
              </span>
            </div>

            <div className="space-y-2">
              {tasks.filter(t => !t.completed && t.priority === 'high').map(t => (
                <div key={t.id} className="p-3 bg-white dark:bg-slate-900 rounded-xl border border-rose-100 dark:border-rose-900/40 shadow-2xs flex items-center justify-between">
                  <div className="flex items-center gap-2 min-w-0">
                    <button onClick={() => handleToggleTaskWithSound(t.id, t.completed)} className="w-5 h-5 rounded border border-slate-300 dark:border-slate-600 shrink-0" />
                    <span className="text-xs font-bold text-slate-800 dark:text-slate-200 truncate">{t.title}</span>
                  </div>
                  <button onClick={() => onStartFocus(t)} className="p-1.5 rounded-lg bg-amber-100 dark:bg-amber-950 text-amber-700 dark:text-amber-300 text-xs font-bold">
                    <Play className="w-3 h-3 fill-current" />
                  </button>
                </div>
              ))}
            </div>
          </div>

          {/* Quadrant 2: Important, Not Urgent (Medium Priority) */}
          <div className="bg-amber-50/40 dark:bg-amber-950/20 border border-amber-200 dark:border-amber-900/60 rounded-3xl p-5 space-y-3">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2">
                <span className="w-3 h-3 rounded-full bg-amber-500" />
                <h3 className="font-heading font-bold text-sm text-amber-900 dark:text-amber-200">
                  2. Penting, Tidak Mendesak (Jadwalkan)
                </h3>
              </div>
              <span className="text-xs font-bold text-amber-600 dark:text-amber-400">
                {tasks.filter(t => !t.completed && t.priority === 'medium').length} Tugas
              </span>
            </div>

            <div className="space-y-2">
              {tasks.filter(t => !t.completed && t.priority === 'medium').map(t => (
                <div key={t.id} className="p-3 bg-white dark:bg-slate-900 rounded-xl border border-amber-100 dark:border-amber-900/40 shadow-2xs flex items-center justify-between">
                  <div className="flex items-center gap-2 min-w-0">
                    <button onClick={() => handleToggleTaskWithSound(t.id, t.completed)} className="w-5 h-5 rounded border border-slate-300 dark:border-slate-600 shrink-0" />
                    <span className="text-xs font-bold text-slate-800 dark:text-slate-200 truncate">{t.title}</span>
                  </div>
                  <button onClick={() => onStartFocus(t)} className="p-1.5 rounded-lg bg-amber-100 dark:bg-amber-950 text-amber-700 dark:text-amber-300 text-xs font-bold">
                    <Play className="w-3 h-3 fill-current" />
                  </button>
                </div>
              ))}
            </div>
          </div>

          {/* Quadrant 3 & 4 */}
          <div className="bg-emerald-50/40 dark:bg-emerald-950/20 border border-emerald-200 dark:border-emerald-900/60 rounded-3xl p-5 space-y-3">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2">
                <span className="w-3 h-3 rounded-full bg-emerald-500" />
                <h3 className="font-heading font-bold text-sm text-emerald-900 dark:text-emerald-200">
                  3. Rendah / Rutinitas Santai
                </h3>
              </div>
              <span className="text-xs font-bold text-emerald-600 dark:text-emerald-400">
                {tasks.filter(t => !t.completed && t.priority === 'low').length} Tugas
              </span>
            </div>

            <div className="space-y-2">
              {tasks.filter(t => !t.completed && t.priority === 'low').map(t => (
                <div key={t.id} className="p-3 bg-white dark:bg-slate-900 rounded-xl border border-emerald-100 dark:border-emerald-900/40 shadow-2xs flex items-center justify-between">
                  <div className="flex items-center gap-2 min-w-0">
                    <button onClick={() => handleToggleTaskWithSound(t.id, t.completed)} className="w-5 h-5 rounded border border-slate-300 dark:border-slate-600 shrink-0" />
                    <span className="text-xs font-bold text-slate-800 dark:text-slate-200 truncate">{t.title}</span>
                  </div>
                  <button onClick={() => onStartFocus(t)} className="p-1.5 rounded-lg bg-amber-100 dark:bg-amber-950 text-amber-700 dark:text-amber-300 text-xs font-bold">
                    <Play className="w-3 h-3 fill-current" />
                  </button>
                </div>
              ))}
            </div>
          </div>

          {/* Quadrant 4: Selesai */}
          <div className="bg-indigo-50/40 dark:bg-indigo-950/20 border border-indigo-200 dark:border-indigo-900/60 rounded-3xl p-5 space-y-3">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2">
                <span className="w-3 h-3 rounded-full bg-indigo-500" />
                <h3 className="font-heading font-bold text-sm text-indigo-900 dark:text-indigo-200">
                  4. Tugas Selesai (Arsip Kemenangan)
                </h3>
              </div>
              <span className="text-xs font-bold text-indigo-600 dark:text-indigo-400">
                {tasks.filter(t => t.completed).length} Selesai
              </span>
            </div>

            <div className="space-y-2 max-h-48 overflow-y-auto">
              {tasks.filter(t => t.completed).map(t => (
                <div key={t.id} className="p-2.5 bg-white/70 dark:bg-slate-900/70 rounded-xl border border-slate-200 dark:border-slate-800 flex items-center justify-between opacity-60">
                  <span className="text-xs line-through text-slate-500 truncate">{t.title}</span>
                  <Check className="w-3.5 h-3.5 text-emerald-500" />
                </div>
              ))}
            </div>
          </div>

        </div>
      )}

      {/* Modals */}
      <TaskModal
        isOpen={isTaskModalOpen}
        onClose={() => { setIsTaskModalOpen(false); setEditingTask(null); }}
        onSave={(data) => {
          if (editingTask) {
            onEditTask({ ...editingTask, ...data } as Task);
          } else {
            onAddTask(data);
          }
        }}
        taskToEdit={editingTask}
      />

      <AIDecomposerModal
        isOpen={isAIDecomposerOpen}
        onClose={() => setIsAIDecomposerOpen(false)}
        onImportTasks={onImportAITasks}
      />

    </div>
  );
};
