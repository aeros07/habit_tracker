import React, { useState } from 'react';
import { 
  Flame, 
  Volume2, 
  VolumeX, 
  Sparkles,
  Layers,
  CheckSquare,
  Timer,
  Bot,
  Trophy,
  Moon,
  Sun,
  Home,
  LogOut,
  User,
  ChevronDown
} from 'lucide-react';
import { UserProfile, AuthUser, AuthMode } from '../types';
import { calculateLevelData } from '../utils/dateUtils';
import { soundManager } from '../utils/audio';
import { SoundscapePopover } from './Audio/SoundscapePopover';

interface NavbarProps {
  activeTab: 'habits' | 'tasks' | 'focus' | 'coach' | 'stats';
  setActiveTab: (tab: 'habits' | 'tasks' | 'focus' | 'coach' | 'stats') => void;
  userProfile: UserProfile;
  setUserProfile: React.Dispatch<React.SetStateAction<UserProfile>>;
  todayHabitsCount: { completed: number; total: number };
  todayTasksCount: { completed: number; total: number };
  todayFocusMinutes: number;
  isDarkMode: boolean;
  setIsDarkMode: (val: boolean) => void;
  currentUser: AuthUser | null;
  onNavigateLanding: () => void;
  onOpenAuth: (mode: AuthMode) => void;
  onLogout: () => void;
}

export const Navbar: React.FC<NavbarProps> = ({
  activeTab,
  setActiveTab,
  userProfile,
  setUserProfile,
  todayHabitsCount,
  todayTasksCount,
  todayFocusMinutes,
  isDarkMode,
  setIsDarkMode,
  currentUser,
  onNavigateLanding,
  onOpenAuth,
  onLogout
}) => {
  const [showAudioMenu, setShowAudioMenu] = useState(false);
  const [showUserMenu, setShowUserMenu] = useState(false);
  const levelInfo = calculateLevelData(userProfile.xp);

  const navItems = [
    { id: 'habits' as const, label: 'Kebiasaan', shortLabel: 'Kebiasaan', icon: Layers, badge: `${todayHabitsCount.completed}/${todayHabitsCount.total}` },
    { id: 'tasks' as const, label: 'Tugas Pintar', shortLabel: 'Tugas', icon: CheckSquare, badge: `${todayTasksCount.completed}/${todayTasksCount.total}` },
    { id: 'focus' as const, label: 'Deep Focus', shortLabel: 'Fokus', icon: Timer, highlight: todayFocusMinutes > 0 ? `${todayFocusMinutes}m` : undefined },
    { id: 'coach' as const, label: 'AI Coach', shortLabel: 'AI Coach', icon: Bot, isNew: true },
    { id: 'stats' as const, label: 'Statistik & XP', shortLabel: 'Statistik', icon: Trophy }
  ];

  return (
    <header className="sticky top-0 z-40 bg-white/90 dark:bg-slate-900/90 backdrop-blur-md border-b border-slate-200 dark:border-slate-800 transition-colors">
      <div className="max-w-7xl mx-auto px-3 sm:px-5 lg:px-8">
        <div className="flex items-center justify-between gap-2 md:gap-3 lg:gap-4 xl:gap-6 h-16 sm:h-20">
          
          {/* Logo & App Title */}
          <div className="flex items-center gap-2.5 cursor-pointer select-none shrink-0" onClick={() => setActiveTab('habits')}>
            <div className="w-9 h-9 sm:w-10 sm:h-10 rounded-xl bg-gradient-to-tr from-indigo-600 via-indigo-500 to-sky-400 flex items-center justify-center shadow-md shadow-indigo-500/20 text-white font-bold text-base sm:text-lg shrink-0">
              <Sparkles className="w-4 h-4 sm:w-5 sm:h-5 text-amber-200" />
            </div>
            <div className="flex flex-col justify-center">
              <span className="font-heading font-extrabold text-base sm:text-lg lg:text-xl tracking-tight bg-gradient-to-r from-slate-900 via-indigo-950 to-indigo-700 dark:from-white dark:via-slate-100 dark:to-indigo-300 bg-clip-text text-transparent leading-none whitespace-nowrap">
                HabitMaster
              </span>
              <p className="text-[10px] sm:text-[11px] text-slate-500 dark:text-slate-400 hidden xl:block mt-1 leading-none">
                Habit Mastery & Smart Planner
              </p>
            </div>
          </div>

          {/* Desktop & Tablet Navigation Tabs */}
          <nav className="hidden md:flex items-center space-x-0.5 lg:space-x-1 xl:space-x-1.5 bg-slate-100 dark:bg-slate-800/80 p-1 lg:p-1.5 rounded-2xl border border-slate-200/80 dark:border-slate-700/80 shrink-0">
            {navItems.map((item) => {
              const Icon = item.icon;
              const isActive = activeTab === item.id;
              return (
                <button
                  key={item.id}
                  id={`nav-tab-${item.id}`}
                  onClick={() => setActiveTab(item.id)}
                  className={`relative flex items-center gap-1.5 px-2 py-1.5 lg:px-3 lg:py-2 rounded-xl text-xs xl:text-sm font-semibold transition-all duration-200 whitespace-nowrap cursor-pointer ${
                    isActive
                      ? 'bg-white dark:bg-slate-900 text-indigo-600 dark:text-indigo-400 shadow-sm'
                      : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-slate-100 hover:bg-white/50 dark:hover:bg-slate-700/50'
                  }`}
                >
                  <Icon className={`w-3.5 h-3.5 lg:w-4 lg:h-4 shrink-0 ${isActive ? 'text-indigo-600 dark:text-indigo-400' : 'text-slate-400'}`} />
                  <span className="hidden lg:inline">{item.label}</span>
                  <span className="inline lg:hidden">{item.shortLabel}</span>
                  {item.badge && (
                    <span className={`text-[10px] lg:text-xs px-1.5 py-0.5 rounded-full font-medium hidden xl:inline-block ${
                      isActive 
                        ? 'bg-indigo-100 dark:bg-indigo-950 text-indigo-700 dark:text-indigo-300' 
                        : 'bg-slate-200 dark:bg-slate-700 text-slate-600 dark:text-slate-300'
                    }`}>
                      {item.badge}
                    </span>
                  )}
                  {item.highlight && (
                    <span className="text-[10px] lg:text-xs px-1.5 py-0.5 rounded-full font-medium bg-amber-100 dark:bg-amber-950 text-amber-700 dark:text-amber-300 hidden xl:inline-block">
                      {item.highlight}
                    </span>
                  )}
                  {item.isNew && (
                    <span className="flex h-2 w-2 relative shrink-0">
                      <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-indigo-400 opacity-75"></span>
                      <span className="relative inline-flex rounded-full h-2 w-2 bg-indigo-500"></span>
                    </span>
                  )}
                </button>
              );
            })}
          </nav>

          {/* Right Action Widgets (Level/XP, Sound, Theme, User Menu) */}
          <div className="flex items-center gap-1.5 sm:gap-2 lg:gap-3 shrink-0">
            
            {/* Level & XP Capsule */}
            <div 
              onClick={() => setActiveTab('stats')}
              className="flex items-center gap-1.5 sm:gap-2 bg-gradient-to-r from-amber-500/10 to-orange-500/10 dark:from-amber-500/20 dark:to-orange-500/20 border border-amber-300/60 dark:border-amber-700/50 px-2 sm:px-2.5 lg:px-3 py-1 sm:py-1.5 rounded-xl cursor-pointer hover:scale-105 transition-transform shrink-0"
              title={`Level ${levelInfo.level}: ${levelInfo.title} (${levelInfo.currentLevelXp}/${levelInfo.nextLevelXp} XP)`}
            >
              <div className="w-5 h-5 sm:w-6 sm:h-6 rounded-lg bg-amber-500 text-white flex items-center justify-center font-bold text-[11px] sm:text-xs shadow-sm shrink-0">
                {levelInfo.level}
              </div>
              <div className="hidden 2xl:block text-left">
                <div className="text-xs font-bold text-slate-800 dark:text-slate-200 leading-none">
                  {levelInfo.title.split(' ')[0]}
                </div>
                <div className="w-16 bg-slate-200 dark:bg-slate-700 h-1.5 rounded-full mt-1 overflow-hidden">
                  <div 
                    className="bg-amber-500 h-full rounded-full transition-all duration-500" 
                    style={{ width: `${levelInfo.progressPercent}%` }}
                  />
                </div>
              </div>
              <div className="flex items-center text-xs font-bold text-orange-600 dark:text-orange-400">
                <Flame className="w-3 h-3 sm:w-3.5 sm:h-3.5 fill-current" />
                <span>{userProfile.streakDays}d</span>
              </div>
            </div>

            {/* Ambient & Cached Music Controller */}
            <div className="relative shrink-0">
              <button
                id="toggle-ambient-sound-btn"
                type="button"
                onClick={() => setShowAudioMenu(!showAudioMenu)}
                className={`p-1.5 sm:p-2 rounded-xl border transition-all cursor-pointer ${
                  userProfile.ambientSound !== 'none'
                    ? 'bg-indigo-50 dark:bg-indigo-950 border-indigo-300 dark:border-indigo-700 text-indigo-600 dark:text-indigo-400 shadow-sm'
                    : 'bg-slate-100 dark:bg-slate-800 border-slate-200 dark:border-slate-700 text-slate-500 dark:text-slate-400 hover:text-slate-800 dark:hover:text-slate-200'
                }`}
                title="Pemutar Musik & Audio Fokus (Cache)"
              >
                {userProfile.ambientSound !== 'none' ? (
                  <Volume2 className="w-4 h-4 animate-pulse text-indigo-600 dark:text-indigo-400" />
                ) : (
                  <VolumeX className="w-4 h-4" />
                )}
              </button>

              {showAudioMenu && (
                <>
                  <div 
                    className="fixed inset-0 z-40" 
                    onClick={() => setShowAudioMenu(false)} 
                  />
                  <SoundscapePopover 
                    userProfile={userProfile}
                    setUserProfile={setUserProfile}
                    onClose={() => setShowAudioMenu(false)}
                  />
                </>
              )}
            </div>

            {/* Dark Mode Toggle */}
            <button
              id="theme-toggle-btn"
              type="button"
              onClick={() => {
                soundManager.playChime('success');
                setIsDarkMode(!isDarkMode);
              }}
              className="p-2 rounded-xl bg-slate-100 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-slate-600 dark:text-slate-300 hover:bg-slate-200 dark:hover:bg-slate-700 transition-colors cursor-pointer"
              title={isDarkMode ? 'Beralih ke Mode Terang' : 'Beralih ke Mode Gelap'}
            >
              {isDarkMode ? <Sun className="w-4 h-4 text-amber-400" /> : <Moon className="w-4 h-4 text-slate-600" />}
            </button>

            {/* User Account / Profile Menu */}
            <div className="relative">
              {currentUser ? (
                <button
                  type="button"
                  id="user-profile-menu-btn"
                  onClick={() => setShowUserMenu(!showUserMenu)}
                  className="flex items-center gap-1.5 p-1.5 sm:px-2.5 sm:py-1.5 rounded-xl bg-slate-100 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 hover:bg-slate-200 dark:hover:bg-slate-700 transition-all cursor-pointer"
                  title="Menu Profil Pengguna"
                >
                  <span className="text-base sm:text-lg">{currentUser.avatar || '👤'}</span>
                  <span className="hidden lg:block text-xs font-bold text-slate-800 dark:text-slate-200 max-w-[90px] truncate">
                    {currentUser.name.split(' ')[0]}
                  </span>
                  <ChevronDown className="w-3.5 h-3.5 text-slate-400 hidden sm:block" />
                </button>
              ) : (
                <button
                  type="button"
                  onClick={() => onOpenAuth('login')}
                  className="py-1.5 px-3 rounded-xl bg-indigo-600 hover:bg-indigo-700 text-white font-bold text-xs shadow-sm cursor-pointer"
                >
                  Masuk
                </button>
              )}

              {/* User Dropdown Menu */}
              {showUserMenu && currentUser && (
                <>
                  <div 
                    className="fixed inset-0 z-40" 
                    onClick={() => setShowUserMenu(false)} 
                  />
                  <div className="absolute right-0 mt-2 w-64 bg-white dark:bg-slate-900 rounded-2xl shadow-xl border border-slate-200 dark:border-slate-800 p-3 z-50 animate-in fade-in">
                    
                    {/* User Info Header */}
                    <div className="flex items-center gap-3 p-2 bg-slate-50 dark:bg-slate-800/60 rounded-xl mb-2">
                      <div className="w-10 h-10 rounded-xl bg-indigo-100 dark:bg-indigo-950 flex items-center justify-center text-xl">
                        {currentUser.avatar || '👤'}
                      </div>
                      <div className="min-w-0 flex-1">
                        <p className="text-xs font-bold text-slate-900 dark:text-white truncate">
                          {currentUser.name}
                        </p>
                        <p className="text-[11px] text-slate-500 dark:text-slate-400 truncate">
                          {currentUser.email}
                        </p>
                      </div>
                    </div>

                    {currentUser.focusGoal && (
                      <div className="px-2 py-1 mb-2 text-[10px] text-slate-500 dark:text-slate-400">
                        <span className="font-semibold text-indigo-600 dark:text-indigo-400">Fokus: </span>
                        <span>{currentUser.focusGoal}</span>
                      </div>
                    )}

                    <div className="h-px bg-slate-100 dark:bg-slate-800 my-1" />

                    {/* Nav actions */}
                    <div className="space-y-1">
                      <button
                        type="button"
                        onClick={() => {
                          setShowUserMenu(false);
                          onNavigateLanding();
                        }}
                        className="w-full flex items-center gap-2.5 px-2.5 py-2 text-xs font-semibold rounded-xl text-slate-700 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors cursor-pointer"
                      >
                        <Home className="w-4 h-4 text-indigo-500" />
                        <span>Halaman Depan (Landing Page)</span>
                      </button>

                      <button
                        type="button"
                        onClick={() => {
                          setShowUserMenu(false);
                          onOpenAuth('login');
                        }}
                        className="w-full flex items-center gap-2.5 px-2.5 py-2 text-xs font-semibold rounded-xl text-slate-700 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors cursor-pointer"
                      >
                        <User className="w-4 h-4 text-sky-500" />
                        <span>Ganti / Masuk Akun Lain</span>
                      </button>

                      <button
                        type="button"
                        onClick={() => {
                          setShowUserMenu(false);
                          onLogout();
                        }}
                        className="w-full flex items-center gap-2.5 px-2.5 py-2 text-xs font-semibold rounded-xl text-rose-600 dark:text-rose-400 hover:bg-rose-50 dark:hover:bg-rose-950/40 transition-colors cursor-pointer"
                      >
                        <LogOut className="w-4 h-4" />
                        <span>Keluar (Logout)</span>
                      </button>
                    </div>
                  </div>
                </>
              )}
            </div>

          </div>
        </div>

        {/* Mobile Sub-Navigation Bar */}
        <div className="md:hidden flex items-center justify-around py-2 border-t border-slate-100 dark:border-slate-800/60 overflow-x-auto">
          {navItems.map((item) => {
            const Icon = item.icon;
            const isActive = activeTab === item.id;
            return (
              <button
                key={item.id}
                onClick={() => setActiveTab(item.id)}
                className={`flex flex-col items-center py-1 px-2.5 rounded-xl text-xs font-medium transition-colors ${
                  isActive
                    ? 'text-indigo-600 dark:text-indigo-400 font-bold'
                    : 'text-slate-500 dark:text-slate-400'
                }`}
              >
                <Icon className="w-5 h-5 mb-0.5" />
                <span className="text-[11px] whitespace-nowrap">{item.label}</span>
              </button>
            );
          })}
        </div>
      </div>
    </header>
  );
};
