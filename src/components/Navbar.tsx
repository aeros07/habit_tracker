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
  Sun
} from 'lucide-react';
import { UserProfile } from '../types';
import { calculateLevelData } from '../utils/dateUtils';
import { soundManager } from '../utils/audio';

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
  setIsDarkMode
}) => {
  const [showAudioMenu, setShowAudioMenu] = useState(false);
  const levelInfo = calculateLevelData(userProfile.xp);

  const handleToggleAmbient = (sound: 'none' | 'rain' | 'whitenoise' | 'alpha' | 'forest' | 'waves') => {
    setUserProfile(prev => {
      const updated = { ...prev, ambientSound: sound };
      if (sound === 'none') {
        soundManager.stopAmbient();
      } else {
        soundManager.setAmbient(sound, updated.ambientVolume);
      }
      return updated;
    });
  };

  const handleVolumeChange = (vol: number) => {
    setUserProfile(prev => {
      soundManager.setAmbientVolume(vol);
      return { ...prev, ambientVolume: vol };
    });
  };

  const navItems = [
    { id: 'habits' as const, label: 'Kebiasaan', icon: Layers, badge: `${todayHabitsCount.completed}/${todayHabitsCount.total}` },
    { id: 'tasks' as const, label: 'Tugas Pintar', icon: CheckSquare, badge: `${todayTasksCount.completed}/${todayTasksCount.total}` },
    { id: 'focus' as const, label: 'Deep Focus', icon: Timer, highlight: todayFocusMinutes > 0 ? `${todayFocusMinutes}m` : undefined },
    { id: 'coach' as const, label: 'AI Coach', icon: Bot, isNew: true },
    { id: 'stats' as const, label: 'Statistik & XP', icon: Trophy }
  ];

  return (
    <header className="sticky top-0 z-40 bg-white/90 dark:bg-slate-900/90 backdrop-blur-md border-b border-slate-200 dark:border-slate-800 transition-colors">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between gap-4 lg:gap-8 h-16 sm:h-20">
          
          {/* Logo & App Title */}
          <div className="flex items-center gap-3 cursor-pointer select-none shrink-0" onClick={() => setActiveTab('habits')}>
            <div className="w-10 h-10 rounded-xl bg-gradient-to-tr from-indigo-600 via-indigo-500 to-sky-400 flex items-center justify-center shadow-md shadow-indigo-500/20 text-white font-bold text-lg shrink-0">
              <Sparkles className="w-5 h-5 text-amber-200" />
            </div>
            <div className="flex flex-col justify-center">
              <span className="font-heading font-extrabold text-lg sm:text-xl tracking-tight bg-gradient-to-r from-slate-900 via-indigo-950 to-indigo-700 dark:from-white dark:via-slate-100 dark:to-indigo-300 bg-clip-text text-transparent leading-none">
                HabitMaster
              </span>
              <p className="text-[11px] text-slate-500 dark:text-slate-400 hidden sm:block mt-1 leading-none">
                Habit Mastery & Smart Planner
              </p>
            </div>
          </div>

          {/* Desktop Navigation Tabs */}
          <nav className="hidden md:flex items-center space-x-1 lg:space-x-1.5 bg-slate-100 dark:bg-slate-800/80 p-1.5 rounded-2xl border border-slate-200/80 dark:border-slate-700/80 mx-2 lg:mx-6">
            {navItems.map((item) => {
              const Icon = item.icon;
              const isActive = activeTab === item.id;
              return (
                <button
                  key={item.id}
                  id={`nav-tab-${item.id}`}
                  onClick={() => setActiveTab(item.id)}
                  className={`relative flex items-center gap-2 px-3 py-2 rounded-xl text-xs sm:text-sm font-semibold transition-all duration-200 ${
                    isActive
                      ? 'bg-white dark:bg-slate-900 text-indigo-600 dark:text-indigo-400 shadow-sm'
                      : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-slate-100 hover:bg-white/50 dark:hover:bg-slate-700/50'
                  }`}
                >
                  <Icon className={`w-4 h-4 ${isActive ? 'text-indigo-600 dark:text-indigo-400' : 'text-slate-400'}`} />
                  <span>{item.label}</span>
                  {item.badge && (
                    <span className={`text-xs px-1.5 py-0.5 rounded-full font-medium ${
                      isActive 
                        ? 'bg-indigo-100 dark:bg-indigo-950 text-indigo-700 dark:text-indigo-300' 
                        : 'bg-slate-200 dark:bg-slate-700 text-slate-600 dark:text-slate-300'
                    }`}>
                      {item.badge}
                    </span>
                  )}
                  {item.highlight && (
                    <span className="text-xs px-1.5 py-0.5 rounded-full font-medium bg-amber-100 dark:bg-amber-950 text-amber-700 dark:text-amber-300">
                      {item.highlight}
                    </span>
                  )}
                  {item.isNew && (
                    <span className="flex h-2 w-2 relative">
                      <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-indigo-400 opacity-75"></span>
                      <span className="relative inline-flex rounded-full h-2 w-2 bg-indigo-500"></span>
                    </span>
                  )}
                </button>
              );
            })}
          </nav>

          {/* Right Action Widgets (Level/XP, Sound, Theme) */}
          <div className="flex items-center gap-2.5 sm:gap-4 shrink-0">
            
            {/* Level & XP Capsule */}
            <div 
              onClick={() => setActiveTab('stats')}
              className="flex items-center gap-2 bg-gradient-to-r from-amber-500/10 to-orange-500/10 dark:from-amber-500/20 dark:to-orange-500/20 border border-amber-300/60 dark:border-amber-700/50 px-2.5 sm:px-3 py-1.5 rounded-xl cursor-pointer hover:scale-105 transition-transform"
              title={`Level ${levelInfo.level}: ${levelInfo.title} (${levelInfo.currentLevelXp}/${levelInfo.nextLevelXp} XP)`}
            >
              <div className="w-6 h-6 rounded-lg bg-amber-500 text-white flex items-center justify-center font-bold text-xs shadow-sm">
                {levelInfo.level}
              </div>
              <div className="hidden lg:block text-left">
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
                <Flame className="w-3.5 h-3.5 fill-current" />
                <span>{userProfile.streakDays}d</span>
              </div>
            </div>

            {/* Ambient Sound Menu */}
            <div className="relative">
              <button
                id="toggle-ambient-sound-btn"
                onClick={() => setShowAudioMenu(!showAudioMenu)}
                className={`p-2 rounded-xl border transition-all ${
                  userProfile.ambientSound !== 'none'
                    ? 'bg-indigo-50 dark:bg-indigo-950 border-indigo-300 dark:border-indigo-700 text-indigo-600 dark:text-indigo-400'
                    : 'bg-slate-100 dark:bg-slate-800 border-slate-200 dark:border-slate-700 text-slate-500 dark:text-slate-400 hover:text-slate-800 dark:hover:text-slate-200'
                }`}
                title="Suara Ambient Fokus"
              >
                {userProfile.ambientSound !== 'none' ? (
                  <Volume2 className="w-4 h-4 animate-pulse" />
                ) : (
                  <VolumeX className="w-4 h-4" />
                )}
              </button>

              {showAudioMenu && (
                <div className="absolute right-0 mt-2 w-64 bg-white dark:bg-slate-900 rounded-2xl shadow-xl border border-slate-200 dark:border-slate-800 p-3 z-50 animate-in fade-in zoom-in-95">
                  <div className="flex items-center justify-between mb-2">
                    <span className="text-xs font-bold text-slate-900 dark:text-slate-100 uppercase tracking-wider">
                      Suara Ambient Fokus
                    </span>
                    <button 
                      onClick={() => setShowAudioMenu(false)}
                      className="text-xs text-slate-400 hover:text-slate-600 dark:hover:text-slate-200"
                    >
                      ✕
                    </button>
                  </div>

                  <div className="grid grid-cols-2 gap-1.5 mb-3">
                    {[
                      { id: 'none', label: 'Mati', icon: '🔇' },
                      { id: 'rain', label: 'Hujan Rintik', icon: '🌧️' },
                      { id: 'alpha', label: 'Gelombang Alpha', icon: '🧠' },
                      { id: 'whitenoise', label: 'White Noise', icon: '💨' },
                      { id: 'forest', label: 'Hutan Asri', icon: '🌲' },
                      { id: 'waves', label: 'Ombak Tenang', icon: '🌊' }
                    ].map((sound) => (
                      <button
                        key={sound.id}
                        onClick={() => handleToggleAmbient(sound.id as never)}
                        className={`text-xs py-1.5 px-2 rounded-lg text-left flex items-center gap-1.5 transition-colors ${
                          userProfile.ambientSound === sound.id
                            ? 'bg-indigo-600 text-white font-semibold shadow-sm'
                            : 'bg-slate-50 dark:bg-slate-800 text-slate-700 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-700'
                        }`}
                      >
                        <span>{sound.icon}</span>
                        <span className="truncate">{sound.label}</span>
                      </button>
                    ))}
                  </div>

                  {userProfile.ambientSound !== 'none' && (
                    <div className="space-y-1 pt-2 border-t border-slate-100 dark:border-slate-800">
                      <div className="flex items-center justify-between text-xs text-slate-500 dark:text-slate-400">
                        <span>Volume Suara</span>
                        <span>{Math.round(userProfile.ambientVolume * 100)}%</span>
                      </div>
                      <input
                        type="range"
                        min="0"
                        max="1"
                        step="0.05"
                        value={userProfile.ambientVolume}
                        onChange={(e) => handleVolumeChange(parseFloat(e.target.value))}
                        className="w-full h-1.5 bg-slate-200 dark:bg-slate-700 rounded-lg appearance-none cursor-pointer accent-indigo-600"
                      />
                    </div>
                  )}
                </div>
              )}
            </div>

            {/* Dark Mode Toggle */}
            <button
              id="theme-toggle-btn"
              type="button"
              onClick={() => {
                soundManager.playChime('success');
                setIsDarkMode((prev) => !prev);
              }}
              className="p-2 rounded-xl bg-slate-100 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-slate-600 dark:text-slate-300 hover:bg-slate-200 dark:hover:bg-slate-700 transition-colors cursor-pointer"
              title={isDarkMode ? 'Beralih ke Mode Terang' : 'Beralih ke Mode Gelap'}
            >
              {isDarkMode ? <Sun className="w-4 h-4 text-amber-400" /> : <Moon className="w-4 h-4 text-slate-600" />}
            </button>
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
