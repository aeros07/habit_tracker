/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useEffect } from 'react';
import { 
  Habit, 
  Task, 
  FocusSession, 
  UserProfile, 
  Achievement,
  AuthUser,
  AppView,
  AuthMode
} from './types';
import { 
  INITIAL_HABITS, 
  INITIAL_TASKS, 
  INITIAL_USER_PROFILE, 
  INITIAL_ACHIEVEMENTS 
} from './data/initialData';
import { calculateStreaks, getTodayString } from './utils/dateUtils';
import { Navbar } from './components/Navbar';
import { HabitList } from './components/Habits/HabitList';
import { TaskList } from './components/Tasks/TaskList';
import { FocusTimer } from './components/Focus/FocusTimer';
import { AICoachTab } from './components/Coach/AICoachTab';
import { StatsDashboard } from './components/Stats/StatsDashboard';
import { LandingPage } from './components/Landing/LandingPage';
import { AuthPage } from './components/Auth/AuthPage';
import { getCurrentUser, logoutUser, loginAsGuest } from './utils/authStorage';
import { soundManager } from './utils/audio';

export default function App() {
  const [activeTab, setActiveTab] = useState<'habits' | 'tasks' | 'focus' | 'coach' | 'stats'>('habits');
  const [isDarkMode, setIsDarkMode] = useState<boolean>(() => {
    return localStorage.getItem('theme') === 'dark';
  });

  // Authentication & View State
  const [currentUser, setCurrentUser] = useState<AuthUser | null>(() => {
    return getCurrentUser();
  });
  
  const [currentView, setCurrentView] = useState<AppView>(() => {
    // If already logged in, enter app directly, otherwise default to landing
    return getCurrentUser() ? 'app' : 'landing';
  });

  const [authMode, setAuthMode] = useState<AuthMode>('login');

  // State with LocalStorage Persistence
  const [habits, setHabits] = useState<Habit[]>(() => {
    const saved = localStorage.getItem('habitmaster_habits');
    return saved ? JSON.parse(saved) : INITIAL_HABITS;
  });

  const [tasks, setTasks] = useState<Task[]>(() => {
    const saved = localStorage.getItem('habitmaster_tasks');
    return saved ? JSON.parse(saved) : INITIAL_TASKS;
  });

  const [sessions, setSessions] = useState<FocusSession[]>(() => {
    const saved = localStorage.getItem('habitmaster_sessions');
    return saved ? JSON.parse(saved) : [];
  });

  const [userProfile, setUserProfile] = useState<UserProfile>(() => {
    const saved = localStorage.getItem('habitmaster_profile');
    return saved ? JSON.parse(saved) : INITIAL_USER_PROFILE;
  });

  const [achievements, setAchievements] = useState<Achievement[]>(() => {
    const saved = localStorage.getItem('habitmaster_achievements');
    return saved ? JSON.parse(saved) : INITIAL_ACHIEVEMENTS;
  });

  const [activeFocusTask, setActiveFocusTask] = useState<Task | null>(null);

  // Sync dark mode class
  useEffect(() => {
    if (isDarkMode) {
      document.documentElement.classList.add('dark');
      localStorage.setItem('theme', 'dark');
    } else {
      document.documentElement.classList.remove('dark');
      localStorage.setItem('theme', 'light');
    }
  }, [isDarkMode]);

  // Persist State to LocalStorage
  useEffect(() => {
    localStorage.setItem('habitmaster_habits', JSON.stringify(habits));
  }, [habits]);

  useEffect(() => {
    localStorage.setItem('habitmaster_tasks', JSON.stringify(tasks));
  }, [tasks]);

  useEffect(() => {
    localStorage.setItem('habitmaster_sessions', JSON.stringify(sessions));
  }, [sessions]);

  useEffect(() => {
    localStorage.setItem('habitmaster_profile', JSON.stringify(userProfile));
  }, [userProfile]);

  useEffect(() => {
    localStorage.setItem('habitmaster_achievements', JSON.stringify(achievements));
  }, [achievements]);

  // Helper to add XP and check level ups
  const addXP = (amount: number) => {
    setUserProfile(prev => {
      const prevLevel = Math.floor(prev.xp / 100) + 1;
      const newXP = prev.xp + amount;
      const newLevel = Math.floor(newXP / 100) + 1;
      if (newLevel > prevLevel) {
        soundManager.playChime('levelUp');
      }
      return {
        ...prev,
        xp: newXP,
        level: newLevel
      };
    });
  };

  // Check and unlock achievements
  const checkAchievements = (
    currentHabits: Habit[],
    currentTasks: Task[],
    totalFocusMin: number,
    currentStreak: number
  ) => {
    const totalHabitsDone = currentHabits.reduce((acc, h) => acc + h.completedDates.length, 0);
    const totalTasksDone = currentTasks.filter(t => t.completed).length;

    setAchievements(prev => prev.map(ach => {
      if (ach.unlockedAt) return ach;
      let unlocked = false;

      if (ach.id === 'ach-1' && totalHabitsDone >= 1) unlocked = true;
      if (ach.id === 'ach-2' && currentStreak >= 3) unlocked = true;
      if (ach.id === 'ach-3' && currentStreak >= 7) unlocked = true;
      if (ach.id === 'ach-4' && totalFocusMin >= 25) unlocked = true;
      if (ach.id === 'ach-5' && totalFocusMin >= 100) unlocked = true;
      if (ach.id === 'ach-6' && totalTasksDone >= 5) unlocked = true;
      if (ach.id === 'ach-7' && currentTasks.some(t => t.tags?.includes('AI-Plan'))) unlocked = true;
      if (ach.id === 'ach-8' && userProfile.level >= 5) unlocked = true;

      if (unlocked) {
        soundManager.playChime('levelUp');
        return { ...ach, unlockedAt: new Date().toISOString() };
      }
      return ach;
    }));
  };

  // Habit Handlers
  const handleToggleHabitDate = (habitId: string, dateStr: string) => {
    if (dateStr > getTodayString()) return; // Cannot check future dates

    setHabits(prev => {
      const updated = prev.map(h => {
        if (h.id !== habitId) return h;
        const exists = h.completedDates.includes(dateStr);
        const nextDates = exists 
          ? h.completedDates.filter(d => d !== dateStr)
          : [...h.completedDates, dateStr];
        
        const streaks = calculateStreaks(nextDates);

        if (!exists) {
          addXP(10);
        }

        return {
          ...h,
          completedDates: nextDates,
          currentStreak: streaks.currentStreak,
          bestStreak: Math.max(h.bestStreak, streaks.bestStreak)
        };
      });

      const maxStreak = Math.max(...updated.map(h => h.currentStreak), 0);
      setUserProfile(p => ({ ...p, streakDays: maxStreak }));
      checkAchievements(updated, tasks, userProfile.totalFocusMinutes, maxStreak);

      return updated;
    });
  };

  const handleAddHabit = (habitData: Partial<Habit>) => {
    const newHabit: Habit = {
      id: 'habit-' + Date.now(),
      title: habitData.title || 'Kebiasaan Baru',
      description: habitData.description || '',
      category: habitData.category || 'Kesehatan',
      color: habitData.color || '#0284c7',
      icon: habitData.icon || 'Droplets',
      frequency: habitData.frequency || 'daily',
      targetDaysPerWeek: habitData.targetDaysPerWeek || 7,
      currentStreak: 0,
      bestStreak: 0,
      completedDates: [],
      timeOfDay: habitData.timeOfDay || 'morning',
      cue: habitData.cue || '',
      reward: habitData.reward || '',
      createdAt: new Date().toISOString()
    };

    setHabits(prev => [newHabit, ...prev]);
    soundManager.playChime('success');
  };

  const handleEditHabit = (updatedHabit: Habit) => {
    setHabits(prev => prev.map(h => h.id === updatedHabit.id ? updatedHabit : h));
  };

  const handleDeleteHabit = (habitId: string) => {
    setHabits(prev => prev.filter(h => h.id !== habitId));
  };

  const handleReorderHabits = (reorderedHabits: Habit[]) => {
    setHabits(reorderedHabits);
  };

  // Task Handlers
  const handleAddTask = (taskData: Partial<Task>) => {
    const newTask: Task = {
      id: 'task-' + Date.now(),
      title: taskData.title || 'Tugas Baru',
      description: taskData.description || '',
      priority: taskData.priority || 'medium',
      category: taskData.category || 'Kerja',
      dueDate: taskData.dueDate || getTodayString(),
      estimatedMinutes: taskData.estimatedMinutes || 25,
      completed: false,
      tags: taskData.tags || [],
      subtasks: taskData.subtasks || [],
      parentGoal: taskData.parentGoal,
      createdAt: new Date().toISOString()
    };

    setTasks(prev => [newTask, ...prev]);
    soundManager.playChime('success');
  };

  const handleReorderTasks = (reorderedTasks: Task[]) => {
    setTasks(reorderedTasks);
  };

  const handleImportAITasks = (aiTasks: Partial<Task>[]) => {
    const newTasks: Task[] = aiTasks.map((t, idx) => ({
      id: 'task-' + Date.now() + '-' + idx,
      title: t.title || 'Tugas AI',
      description: t.description || '',
      priority: t.priority || 'medium',
      category: t.category || 'Eksekusi',
      dueDate: getTodayString(),
      estimatedMinutes: t.estimatedMinutes || 25,
      completed: false,
      tags: t.tags || ['AI-Plan'],
      subtasks: [],
      parentGoal: t.parentGoal,
      createdAt: new Date().toISOString()
    }));

    setTasks(prev => [...newTasks, ...prev]);
    addXP(15);
    checkAchievements(habits, [...newTasks, ...tasks], userProfile.totalFocusMinutes, userProfile.streakDays);
  };

  const handleEditTask = (updatedTask: Task) => {
    setTasks(prev => prev.map(t => t.id === updatedTask.id ? updatedTask : t));
  };

  const handleDeleteTask = (taskId: string) => {
    setTasks(prev => prev.filter(t => t.id !== taskId));
  };

  const handleToggleTask = (taskId: string) => {
    setTasks(prev => {
      const updated = prev.map(t => {
        if (t.id !== taskId) return t;
        const willComplete = !t.completed;
        if (willComplete) {
          addXP(20);
        }
        return {
          ...t,
          completed: willComplete,
          completedAt: willComplete ? new Date().toISOString() : undefined
        };
      });

      checkAchievements(habits, updated, userProfile.totalFocusMinutes, userProfile.streakDays);
      return updated;
    });
  };

  const handleToggleSubtask = (taskId: string, subtaskId: string) => {
    setTasks(prev => prev.map(t => {
      if (t.id !== taskId) return t;
      const updatedSubs = t.subtasks?.map(s => s.id === subtaskId ? { ...s, completed: !s.completed } : s) || [];
      const allDone = updatedSubs.length > 0 && updatedSubs.every(s => s.completed);
      return {
        ...t,
        subtasks: updatedSubs,
        completed: allDone ? true : t.completed
      };
    }));
  };

  const handleStartFocusOnTask = (task: Task) => {
    setActiveFocusTask(task);
    setActiveTab('focus');
  };

  // Focus Session Handler
  const handleCompleteSession = (session: FocusSession) => {
    setSessions(prev => [session, ...prev]);
    const earnedXP = session.durationMinutes;
    addXP(earnedXP);

    setUserProfile(prev => {
      const totalMin = prev.totalFocusMinutes + session.durationMinutes;
      checkAchievements(habits, tasks, totalMin, prev.streakDays);
      return {
        ...prev,
        totalFocusMinutes: totalMin
      };
    });

    // If session had an associated task, increment actual minutes
    if (session.taskId) {
      setTasks(prev => prev.map(t => {
        if (t.id === session.taskId) {
          return {
            ...t,
            actualMinutes: (t.actualMinutes || 0) + session.durationMinutes
          };
        }
        return t;
      }));
    }
  };

  // Reset & Import Data
  const handleResetData = () => {
    setHabits(INITIAL_HABITS);
    setTasks(INITIAL_TASKS);
    setSessions([]);
    setUserProfile(INITIAL_USER_PROFILE);
    setAchievements(INITIAL_ACHIEVEMENTS);
    localStorage.clear();
    soundManager.playChime('complete');
  };

  const handleImportData = (data: unknown) => {
    const payload = data as {
      habits?: Habit[];
      tasks?: Task[];
      sessions?: FocusSession[];
      userProfile?: UserProfile;
      achievements?: Achievement[];
    };
    if (payload.habits) setHabits(payload.habits);
    if (payload.tasks) setTasks(payload.tasks);
    if (payload.sessions) setSessions(payload.sessions);
    if (payload.userProfile) setUserProfile(payload.userProfile);
    if (payload.achievements) setAchievements(payload.achievements);
  };

  // Auth Handlers
  const handleAuthSuccess = (user: AuthUser) => {
    setCurrentUser(user);
    setUserProfile(prev => ({
      ...prev,
      name: user.name
    }));
    setCurrentView('app');
  };

  const handleLogout = () => {
    logoutUser();
    setCurrentUser(null);
    setCurrentView('landing');
    soundManager.playChime('complete');
  };

  const handleOpenAuth = (mode: AuthMode = 'login') => {
    setAuthMode(mode);
    setCurrentView('auth');
  };

  const handleNavigateLanding = () => {
    setCurrentView('landing');
  };

  const handleLaunchGuest = () => {
    const guest = loginAsGuest();
    handleAuthSuccess(guest);
  };

  // Summary counts
  const todayStr = getTodayString();
  const todayHabitsCount = {
    completed: habits.filter(h => !h.archived && h.completedDates.includes(todayStr)).length,
    total: habits.filter(h => !h.archived).length
  };

  const todayTasksList = tasks.filter(t => t.dueDate === todayStr || (!t.dueDate && !t.completed));
  const todayTasksCount = {
    completed: todayTasksList.filter(t => t.completed).length,
    total: todayTasksList.length
  };

  const todaySessions = sessions.filter(s => s.completedAt.startsWith(todayStr));
  const todayFocusMinutes = todaySessions.reduce((acc, s) => acc + s.durationMinutes, 0);

  // 1. Landing Page View
  if (currentView === 'landing') {
    return (
      <LandingPage
        currentUser={currentUser}
        onOpenAuth={handleOpenAuth}
        onEnterDashboard={() => setCurrentView('app')}
        onLaunchGuest={handleLaunchGuest}
        isDarkMode={isDarkMode}
        setIsDarkMode={setIsDarkMode}
      />
    );
  }

  // 2. Auth Page (Login / Register / Forgot) View
  if (currentView === 'auth') {
    return (
      <AuthPage
        initialMode={authMode}
        onAuthSuccess={handleAuthSuccess}
        onNavigateLanding={handleNavigateLanding}
      />
    );
  }

  // 3. Main Dashboard Workspace View
  return (
    <div className="min-h-screen flex flex-col bg-slate-50 dark:bg-slate-950 text-slate-900 dark:text-slate-100 transition-colors">
      
      {/* Top Navigation */}
      <Navbar
        activeTab={activeTab}
        setActiveTab={setActiveTab}
        userProfile={userProfile}
        setUserProfile={setUserProfile}
        todayHabitsCount={todayHabitsCount}
        todayTasksCount={todayTasksCount}
        todayFocusMinutes={todayFocusMinutes}
        isDarkMode={isDarkMode}
        setIsDarkMode={setIsDarkMode}
        currentUser={currentUser}
        onNavigateLanding={handleNavigateLanding}
        onOpenAuth={handleOpenAuth}
        onLogout={handleLogout}
      />

      {/* Main Content Area */}
      <main className="flex-1 max-w-7xl w-full mx-auto px-4 sm:px-6 lg:px-8 py-6 sm:py-8">
        {activeTab === 'habits' && (
          <HabitList
            habits={habits}
            onToggleDate={handleToggleHabitDate}
            onAddHabit={handleAddHabit}
            onEditHabit={handleEditHabit}
            onDeleteHabit={handleDeleteHabit}
            onOpenAICoach={() => setActiveTab('coach')}
            onReorderHabits={handleReorderHabits}
          />
        )}

        {activeTab === 'tasks' && (
          <TaskList
            tasks={tasks}
            onAddTask={handleAddTask}
            onImportAITasks={handleImportAITasks}
            onEditTask={handleEditTask}
            onDeleteTask={handleDeleteTask}
            onToggleTask={handleToggleTask}
            onToggleSubtask={handleToggleSubtask}
            onStartFocus={handleStartFocusOnTask}
            onReorderTasks={handleReorderTasks}
          />
        )}

        {activeTab === 'focus' && (
          <FocusTimer
            tasks={tasks}
            selectedTask={activeFocusTask}
            onSelectTask={setActiveFocusTask}
            onCompleteSession={handleCompleteSession}
            userProfile={userProfile}
            setUserProfile={setUserProfile}
            todaySessions={todaySessions}
          />
        )}

        {activeTab === 'coach' && (
          <AICoachTab
            habits={habits}
            tasks={tasks}
            sessions={sessions}
            userProfile={userProfile}
            onAddHabit={handleAddHabit}
          />
        )}

        {activeTab === 'stats' && (
          <StatsDashboard
            habits={habits}
            tasks={tasks}
            sessions={sessions}
            userProfile={userProfile}
            setUserProfile={setUserProfile}
            achievements={achievements}
            onResetData={handleResetData}
            onImportData={handleImportData}
          />
        )}
      </main>

      {/* Subtle Footer */}
      <footer className="border-t border-slate-200 dark:border-slate-800/80 py-4 text-center text-xs text-slate-500 dark:text-slate-400">
        <div className="max-w-7xl mx-auto px-4 flex flex-col sm:flex-row items-center justify-between gap-2">
          <span>HabitMaster • Deep Focus & Smart Task Planner Suite</span>
          <div className="flex items-center gap-3">
            <button
              type="button"
              onClick={handleNavigateLanding}
              className="hover:text-indigo-600 dark:hover:text-indigo-400 font-semibold cursor-pointer"
            >
              Halaman Depan
            </button>
            <span>•</span>
            <span className="text-[11px]">Powered by Google Gemini 2.5 & Web Audio</span>
          </div>
        </div>
      </footer>

    </div>
  );
}
