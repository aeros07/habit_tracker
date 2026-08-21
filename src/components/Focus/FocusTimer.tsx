import React, { useState, useEffect, useRef } from 'react';
import { 
  Play, 
  Pause, 
  Square,
  RotateCcw, 
  Sparkles, 
  Volume2, 
  VolumeX, 
  CheckCircle2, 
  Flame, 
  Timer, 
  Wind,
  Coffee,
  Check,
  Award,
  Upload,
  Music,
  Trash2,
  HardDrive
} from 'lucide-react';
import { FocusMode, FocusSession, Task, UserProfile, CachedTrack } from '../../types';
import { soundManager, AudioPlaybackState } from '../../utils/audio';
import { getAllCachedTracks, saveTrackToCache, deleteTrackFromCache } from '../../utils/audioCache';
import confetti from 'canvas-confetti';

interface FocusTimerProps {
  tasks: Task[];
  selectedTask: Task | null;
  onSelectTask: (task: Task | null) => void;
  onCompleteSession: (session: FocusSession) => void;
  userProfile: UserProfile;
  setUserProfile: React.Dispatch<React.SetStateAction<UserProfile>>;
  todaySessions: FocusSession[];
}

export const FocusTimer: React.FC<FocusTimerProps> = ({
  tasks,
  selectedTask,
  onSelectTask,
  onCompleteSession,
  userProfile,
  setUserProfile,
  todaySessions
}) => {
  const [mode, setMode] = useState<FocusMode>('pomodoro');
  const [customMinutes, setCustomMinutes] = useState(30);
  const [timeLeft, setTimeLeft] = useState(25 * 60);
  const [isActive, setIsActive] = useState(false);
  const [showBreathing, setShowBreathing] = useState(false);
  const [breathPhase, setBreathPhase] = useState<'Tarik Napas' | 'Tahan' | 'Hembuskan' | 'Istirahat'>('Tarik Napas');
  const [breathCount, setBreathCount] = useState(4);
  const [soundTab, setSoundTab] = useState<'preset' | 'cached'>('preset');
  const [cachedTracks, setCachedTracks] = useState<CachedTrack[]>([]);
  const [isUploading, setIsUploading] = useState(false);
  const [playbackState, setPlaybackState] = useState<AudioPlaybackState>(soundManager.getState());
  const focusAudioInputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    const unsub = soundManager.subscribe((state) => {
      setPlaybackState(state);
    });
    return () => unsub();
  }, []);

  const loadFocusCachedTracks = async () => {
    try {
      const tracks = await getAllCachedTracks();
      setCachedTracks(tracks);
    } catch {
      // ignore
    }
  };

  useEffect(() => {
    loadFocusCachedTracks();
  }, []);

  const initialDurationRef = useRef(25 * 60);
  const timerRef = useRef<NodeJS.Timeout | null>(null);
  const breathTimerRef = useRef<NodeJS.Timeout | null>(null);

  const getDurationForMode = (m: FocusMode): number => {
    switch (m) {
      case 'pomodoro': return 25 * 60;
      case 'deep': return 50 * 60;
      case 'short_break': return 5 * 60;
      case 'long_break': return 15 * 60;
      case 'custom': return customMinutes * 60;
    }
  };

  const handleModeChange = (newMode: FocusMode) => {
    setIsActive(false);
    if (timerRef.current) clearInterval(timerRef.current);
    setMode(newMode);
    const duration = getDurationForMode(newMode);
    initialDurationRef.current = duration;
    setTimeLeft(duration);
    if (newMode === 'short_break' || newMode === 'long_break') {
      setShowBreathing(true);
    } else {
      setShowBreathing(false);
    }
  };

  // Timer Tick effect
  useEffect(() => {
    if (isActive) {
      timerRef.current = setInterval(() => {
        setTimeLeft((prev) => {
          if (prev <= 1) {
            clearInterval(timerRef.current!);
            setIsActive(false);
            handleTimerComplete();
            return 0;
          }
          return prev - 1;
        });
      }, 1000);
    } else {
      if (timerRef.current) clearInterval(timerRef.current);
    }

    return () => {
      if (timerRef.current) clearInterval(timerRef.current);
    };
  }, [isActive]);

  // Breathing Visualizer Loop
  useEffect(() => {
    if (!showBreathing) return;

    let phaseIndex = 0;
    const phases: ('Tarik Napas' | 'Tahan' | 'Hembuskan' | 'Istirahat')[] = [
      'Tarik Napas',
      'Tahan',
      'Hembuskan',
      'Istirahat'
    ];

    breathTimerRef.current = setInterval(() => {
      setBreathCount(prev => {
        if (prev <= 1) {
          phaseIndex = (phaseIndex + 1) % 4;
          setBreathPhase(phases[phaseIndex]);
          return 4;
        }
        return prev - 1;
      });
    }, 1000);

    return () => {
      if (breathTimerRef.current) clearInterval(breathTimerRef.current);
    };
  }, [showBreathing]);

  const handleTimerComplete = () => {
    soundManager.playChime('complete');
    confetti({
      particleCount: 60,
      spread: 70,
      origin: { y: 0.6 }
    });

    const isWorkSession = mode === 'pomodoro' || mode === 'deep' || mode === 'custom';
    const minutesCompleted = Math.round(initialDurationRef.current / 60);

    if (isWorkSession) {
      onCompleteSession({
        id: 'session-' + Date.now(),
        taskId: selectedTask?.id,
        taskTitle: selectedTask?.title,
        durationMinutes: minutesCompleted,
        mode,
        completedAt: new Date().toISOString()
      });
    }
  };

  const toggleTimer = () => {
    if (!isActive) {
      soundManager.playChime('success');
      // If ambient sound is selected, make sure it plays
      if (userProfile.ambientSound !== 'none') {
        soundManager.setAmbient(userProfile.ambientSound, userProfile.ambientVolume);
      }
    }
    setIsActive(!isActive);
  };

  const resetTimer = () => {
    setIsActive(false);
    if (timerRef.current) clearInterval(timerRef.current);
    const duration = getDurationForMode(mode);
    initialDurationRef.current = duration;
    setTimeLeft(duration);
  };

  const formatTime = (secs: number) => {
    const m = Math.floor(secs / 60);
    const s = secs % 60;
    return `${String(m).padStart(2, '0')}:${String(s).padStart(2, '0')}`;
  };

  const progressPercent = initialDurationRef.current > 0 
    ? ((initialDurationRef.current - timeLeft) / initialDurationRef.current) * 100 
    : 0;

  // Soundscape play/pause/stop
  const handleAmbientPlayPause = (soundId: string) => {
    if (playbackState.currentSound === soundId) {
      if (playbackState.isPlaying) {
        soundManager.pause();
      } else {
        soundManager.resume();
      }
      return;
    }

    setUserProfile(prev => ({ ...prev, ambientSound: soundId }));
    soundManager.setAmbient(soundId, userProfile.ambientVolume);
  };

  const handleAmbientStop = () => {
    soundManager.stopAmbient();
    setUserProfile(prev => ({ ...prev, ambientSound: 'none' }));
  };

  const handleFocusAudioUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const files = e.target.files;
    if (!files || files.length === 0) return;
    setIsUploading(true);
    try {
      for (let i = 0; i < files.length; i++) {
        await saveTrackToCache(files[i]);
      }
      await loadFocusCachedTracks();
      setSoundTab('cached');
      if (focusAudioInputRef.current) focusAudioInputRef.current.value = '';
    } catch {
      // ignore
    } finally {
      setIsUploading(false);
    }
  };

  const handleFocusAudioDelete = async (id: string) => {
    if (userProfile.ambientSound === id) {
      soundManager.stopAmbient();
      setUserProfile(prev => ({ ...prev, ambientSound: 'none' }));
    }
    await deleteTrackFromCache(id);
    await loadFocusCachedTracks();
  };

  const totalFocusMinutesToday = todaySessions.reduce((acc, s) => acc + s.durationMinutes, 0);

  return (
    <div className="space-y-6 animate-in fade-in duration-300">
      
      {/* Top Banner */}
      <div className="bg-gradient-to-r from-slate-900 via-indigo-950 to-slate-900 text-white rounded-3xl p-6 sm:p-8 shadow-xl relative overflow-hidden text-center">
        <div className="max-w-xl mx-auto space-y-2">
          <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-bold bg-amber-500/20 text-amber-300 border border-amber-400/30">
            <Flame className="w-3.5 h-3.5 fill-current" />
            Total Fokus Hari Ini: {totalFocusMinutesToday} Menit ({todaySessions.length} Sesi Selesai)
          </div>
          <h1 className="font-heading font-extrabold text-2xl sm:text-3xl text-white">
            Deep Focus Pomodoro & Soundscape
          </h1>
          <p className="text-xs sm:text-sm text-slate-300">
            Singkirkan distraksi, masuki kondisi 'Flow State', dan maksimalkan daya serap otak Anda.
          </p>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        
        {/* Main Timer Display (Left 2 cols) */}
        <div className="lg:col-span-2 bg-white dark:bg-slate-900 rounded-3xl p-6 sm:p-8 border border-slate-200 dark:border-slate-800 shadow-sm flex flex-col items-center justify-between">
          
          {/* Mode Selector Tabs */}
          <div className="flex items-center gap-1 sm:gap-2 bg-slate-100 dark:bg-slate-800 p-1.5 rounded-2xl border border-slate-200 dark:border-slate-700 max-w-full overflow-x-auto mb-6">
            {[
              { id: 'pomodoro' as const, label: 'Pomodoro (25m)' },
              { id: 'deep' as const, label: 'Deep Sprint (50m)' },
              { id: 'short_break' as const, label: 'Istirahat (5m)' },
              { id: 'long_break' as const, label: 'Jeda (15m)' },
              { id: 'custom' as const, label: 'Kustom' }
            ].map((item) => (
              <button
                key={item.id}
                onClick={() => handleModeChange(item.id)}
                className={`px-3 py-2 rounded-xl text-xs font-bold whitespace-nowrap transition-all ${
                  mode === item.id
                    ? 'bg-white dark:bg-slate-900 text-indigo-600 dark:text-indigo-400 shadow-xs'
                    : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-slate-100'
                }`}
              >
                {item.label}
              </button>
            ))}
          </div>

          {/* Custom Minute Input if Custom Mode */}
          {mode === 'custom' && (
            <div className="mb-4 flex items-center gap-2 text-xs font-bold text-slate-700 dark:text-slate-300">
              <span>Atur Durasi:</span>
              <input
                type="number"
                min="1"
                max="180"
                value={customMinutes}
                onChange={(e) => {
                  const val = parseInt(e.target.value) || 10;
                  setCustomMinutes(val);
                  if (!isActive) {
                    initialDurationRef.current = val * 60;
                    setTimeLeft(val * 60);
                  }
                }}
                className="w-16 px-2 py-1 rounded-lg border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-center"
              />
              <span>Menit</span>
            </div>
          )}

          {/* Active Task Binder Banner */}
          <div className="w-full max-w-md mb-6 p-3 rounded-2xl bg-indigo-50/70 dark:bg-indigo-950/40 border border-indigo-200 dark:border-indigo-800 text-xs flex items-center justify-between">
            <div className="flex items-center gap-2 min-w-0">
              <span className="font-bold text-indigo-700 dark:text-indigo-300 shrink-0">🎯 Mengerjakan:</span>
              <span className="font-semibold text-slate-800 dark:text-slate-200 truncate">
                {selectedTask ? selectedTask.title : 'Fokus Bebas / Tanpa Tugas Khusus'}
              </span>
            </div>
            <select
              value={selectedTask ? selectedTask.id : ''}
              onChange={(e) => {
                const found = tasks.find(t => t.id === e.target.value);
                onSelectTask(found || null);
              }}
              className="text-xs bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 rounded-lg px-2 py-1 text-slate-700 dark:text-slate-300"
            >
              <option value="">Pilih Tugas...</option>
              {tasks.filter(t => !t.completed).map(t => (
                <option key={t.id} value={t.id}>{t.title}</option>
              ))}
            </select>
          </div>

          {/* Circular Countdown Ring */}
          <div className="relative w-64 h-64 sm:w-72 sm:h-72 flex items-center justify-center my-2">
            <svg className="w-full h-full -rotate-90" viewBox="0 0 100 100">
              {/* Background Track */}
              <circle
                cx="50"
                cy="50"
                r="44"
                className="text-slate-100 dark:text-slate-800"
                strokeWidth="5"
                stroke="currentColor"
                fill="none"
              />
              {/* Progress Bar */}
              <circle
                cx="50"
                cy="50"
                r="44"
                className={`${
                  mode === 'short_break' || mode === 'long_break'
                    ? 'text-emerald-500'
                    : 'text-indigo-600 dark:text-indigo-400'
                } transition-all duration-500`}
                strokeWidth="5"
                strokeDasharray="276.46"
                strokeDashoffset={276.46 - (276.46 * progressPercent) / 100}
                strokeLinecap="round"
                stroke="currentColor"
                fill="none"
              />
            </svg>

            <div className="absolute flex flex-col items-center justify-center text-center">
              <span className="font-heading font-extrabold text-4xl sm:text-5xl tracking-tight text-slate-900 dark:text-white tabular-nums">
                {formatTime(timeLeft)}
              </span>
              <span className="text-xs font-semibold text-slate-400 uppercase tracking-widest mt-1">
                {isActive ? 'Sedang Berjalan ⚡' : 'Siap Mulai'}
              </span>
            </div>
          </div>

          {/* Timer Controls */}
          <div className="flex items-center gap-4 mt-6">
            <button
              onClick={resetTimer}
              className="p-3.5 rounded-2xl bg-slate-100 dark:bg-slate-800 hover:bg-slate-200 dark:hover:bg-slate-700 text-slate-600 dark:text-slate-300 transition-colors"
              title="Reset Timer"
            >
              <RotateCcw className="w-5 h-5" />
            </button>

            <button
              id="start-focus-btn"
              onClick={toggleTimer}
              className={`px-8 py-4 rounded-2xl font-extrabold text-sm flex items-center gap-2.5 shadow-xl transition-all hover:scale-105 ${
                isActive
                  ? 'bg-rose-500 hover:bg-rose-600 text-white shadow-rose-500/25'
                  : 'bg-indigo-600 hover:bg-indigo-700 text-white shadow-indigo-600/30'
              }`}
            >
              {isActive ? (
                <>
                  <Pause className="w-5 h-5 fill-current" />
                  <span>Jeda Sesi</span>
                </>
              ) : (
                <>
                  <Play className="w-5 h-5 fill-current" />
                  <span>Mulai Fokus</span>
                </>
              )}
            </button>

            <button
              onClick={() => setShowBreathing(!showBreathing)}
              className={`p-3.5 rounded-2xl border transition-colors ${
                showBreathing
                  ? 'bg-emerald-50 dark:bg-emerald-950/60 border-emerald-300 dark:border-emerald-800 text-emerald-600 dark:text-emerald-400'
                  : 'bg-slate-100 dark:bg-slate-800 border-slate-200 dark:border-slate-700 text-slate-600 dark:text-slate-300'
              }`}
              title="Panduan Pernapasan Sadar"
            >
              <Wind className="w-5 h-5" />
            </button>
          </div>

          {/* Breathing Guide Animation Card */}
          {showBreathing && (
            <div className="mt-6 w-full max-w-md p-4 rounded-2xl bg-emerald-50 dark:bg-emerald-950/40 border border-emerald-200 dark:border-emerald-800 flex items-center justify-between animate-in fade-in">
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-full bg-emerald-500 text-white flex items-center justify-center font-bold text-lg shadow-sm animate-pulse">
                  {breathCount}
                </div>
                <div>
                  <div className="text-xs font-bold text-emerald-800 dark:text-emerald-300 uppercase tracking-wider">
                    Teknik Pernapasan 4-4-4-4
                  </div>
                  <div className="text-sm font-extrabold text-slate-900 dark:text-slate-100">
                    {breathPhase}...
                  </div>
                </div>
              </div>
              <button
                onClick={() => setShowBreathing(false)}
                className="text-xs font-bold text-emerald-700 dark:text-emerald-400 hover:underline"
              >
                Tutup
              </button>
            </div>
          )}

        </div>

        {/* Right Column: Ambient Soundscapes & Today Log */}
        <div className="space-y-6">
          
          {/* Ambient & Cached Soundscapes Card */}
          <div className="bg-white dark:bg-slate-900 rounded-3xl p-6 border border-slate-200 dark:border-slate-800 shadow-sm space-y-4">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2">
                <Volume2 className="w-5 h-5 text-indigo-600 dark:text-indigo-400" />
                <h3 className="font-heading font-bold text-base text-slate-900 dark:text-slate-100">
                  Audio & Musik Fokus
                </h3>
              </div>
              <div className="flex items-center gap-1 bg-slate-100 dark:bg-slate-800 p-1 rounded-xl text-xs font-semibold">
                <button
                  type="button"
                  onClick={() => setSoundTab('preset')}
                  className={`px-2.5 py-1 rounded-lg transition-colors cursor-pointer ${
                    soundTab === 'preset'
                      ? 'bg-white dark:bg-slate-900 text-indigo-600 dark:text-indigo-400 shadow-xs'
                      : 'text-slate-500 hover:text-slate-900 dark:hover:text-slate-100'
                  }`}
                >
                  Preset
                </button>
                <button
                  type="button"
                  onClick={() => setSoundTab('cached')}
                  className={`px-2.5 py-1 rounded-lg transition-colors cursor-pointer ${
                    soundTab === 'cached'
                      ? 'bg-white dark:bg-slate-900 text-indigo-600 dark:text-indigo-400 shadow-xs'
                      : 'text-slate-500 hover:text-slate-900 dark:hover:text-slate-100'
                  }`}
                >
                  Cache ({cachedTracks.length})
                </button>
              </div>
            </div>

            {soundTab === 'preset' ? (
              <div className="grid grid-cols-2 gap-2">
                {[
                  { id: 'rain', name: 'Hujan Rintik', icon: '🌧️', desc: 'Meredam kebisingan' },
                  { id: 'alpha', name: 'Alpha 10Hz', icon: '🧠', desc: 'Binaural konsentrasi' },
                  { id: 'whitenoise', name: 'White Noise', icon: '💨', desc: 'Stabilkan atensi' },
                  { id: 'forest', name: 'Hutan Asri', icon: '🌲', desc: 'Ketenangan alami' },
                  { id: 'waves', name: 'Ombak Laut', icon: '🌊', desc: 'Irama rileks' }
                ].map((snd) => {
                  const isSelected = playbackState.currentSound === snd.id;
                  const isPlaying = isSelected && playbackState.isPlaying;

                  return (
                    <button
                      key={snd.id}
                      type="button"
                      onClick={() => handleAmbientPlayPause(snd.id)}
                      className={`p-3 rounded-2xl border text-left transition-all cursor-pointer ${
                        isSelected
                          ? 'bg-indigo-600 text-white border-indigo-600 shadow-sm'
                          : 'bg-slate-50 dark:bg-slate-800/60 border-slate-200 dark:border-slate-700/80 text-slate-700 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800'
                      }`}
                    >
                      <div className="flex items-center justify-between mb-1">
                        <span className="text-base">{snd.icon}</span>
                        {isSelected && (
                          <span className="text-[10px] font-bold px-1.5 py-0.5 rounded bg-white/20">
                            {isPlaying ? 'Putar' : 'Jeda'}
                          </span>
                        )}
                      </div>
                      <div className="font-bold text-xs">{snd.name}</div>
                      <div className={`text-[10px] ${isSelected ? 'text-indigo-200' : 'text-slate-400'}`}>
                        {snd.desc}
                      </div>
                    </button>
                  );
                })}
              </div>
            ) : (
              <div className="space-y-3">
                {/* Upload track to cache button */}
                <div>
                  <input
                    ref={focusAudioInputRef}
                    type="file"
                    accept="audio/*,.mp3,.wav,.ogg,.m4a,.aac,.flac"
                    multiple
                    onChange={handleFocusAudioUpload}
                    className="hidden"
                    id="focus-custom-audio-input"
                  />
                  <label
                    htmlFor="focus-custom-audio-input"
                    className="w-full flex items-center justify-center gap-2 py-2 px-3 rounded-xl border border-dashed border-indigo-300 dark:border-indigo-800 bg-indigo-50/50 dark:bg-indigo-950/30 text-xs font-bold text-indigo-700 dark:text-indigo-300 cursor-pointer hover:bg-indigo-50 transition-colors"
                  >
                    <Upload className="w-3.5 h-3.5" />
                    <span>{isUploading ? 'Menyimpan...' : '+ Tambah Lagu / Audio ke Cache'}</span>
                  </label>
                </div>

                {/* Cached tracks list */}
                <div className="max-h-48 overflow-y-auto space-y-1.5">
                  {cachedTracks.length === 0 ? (
                    <div className="py-6 text-center text-xs text-slate-400">
                      Belum ada musik di cache. Klik tombol di atas untuk mengunggah lagu favorit Anda.
                    </div>
                  ) : (
                    cachedTracks.map((track) => {
                      const isSelected = playbackState.currentSound === track.id;
                      const isPlaying = isSelected && playbackState.isPlaying;

                      return (
                        <div
                          key={track.id}
                          className={`flex items-center justify-between p-2 rounded-xl border transition-all ${
                            isSelected
                              ? 'bg-indigo-50 dark:bg-indigo-950/60 border-indigo-300 dark:border-indigo-700'
                              : 'bg-slate-50 dark:bg-slate-800/60 border-slate-200/70 dark:border-slate-700/60'
                          }`}
                        >
                          <button
                            type="button"
                            onClick={() => handleAmbientPlayPause(track.id)}
                            className="flex items-center gap-2 min-w-0 flex-1 text-left cursor-pointer"
                          >
                            <div className={`w-6 h-6 rounded-lg flex items-center justify-center shrink-0 ${
                              isSelected ? 'bg-indigo-600 text-white' : 'bg-slate-200 dark:bg-slate-700 text-slate-700 dark:text-slate-300'
                            }`}>
                              {isPlaying ? <Pause className="w-3 h-3" /> : <Play className="w-3 h-3 ml-0.5" />}
                            </div>
                            <span className={`text-xs font-bold truncate ${
                              isSelected ? 'text-indigo-700 dark:text-indigo-300' : 'text-slate-800 dark:text-slate-200'
                            }`}>
                              {track.name}
                            </span>
                          </button>
                          <div className="flex items-center gap-1">
                            {isSelected && (
                              <button
                                type="button"
                                onClick={handleAmbientStop}
                                className="p-1 text-slate-400 hover:text-rose-600 dark:hover:text-rose-400 rounded-lg cursor-pointer"
                                title="Stop (Reset dari awal)"
                              >
                                <Square className="w-3.5 h-3.5 fill-current" />
                              </button>
                            )}
                            <button
                              type="button"
                              onClick={() => handleFocusAudioDelete(track.id)}
                              className="p-1 text-slate-400 hover:text-rose-600 dark:hover:text-rose-400 rounded-lg cursor-pointer"
                              title="Hapus dari cache"
                            >
                              <Trash2 className="w-3.5 h-3.5" />
                            </button>
                          </div>
                        </div>
                      );
                    })
                  )}
                </div>
              </div>
            )}

            {playbackState.currentSound !== 'none' && (
              <div className="pt-2 border-t border-slate-100 dark:border-slate-800 space-y-2">
                <div className="flex items-center justify-between">
                  <span className="text-xs font-bold text-indigo-600 dark:text-indigo-400">
                    {playbackState.isPlaying ? '▶ Sedang Diputar' : '⏸ Dijeda'}
                  </span>
                  <button
                    type="button"
                    onClick={handleAmbientStop}
                    className="flex items-center gap-1 px-2.5 py-1 rounded-lg bg-rose-50 dark:bg-rose-950/40 text-rose-600 dark:text-rose-400 text-xs font-semibold hover:bg-rose-100 transition-colors cursor-pointer"
                    title="Stop dan reset dari awal"
                  >
                    <Square className="w-3 h-3 fill-current" />
                    <span>Stop Musik (Reset)</span>
                  </button>
                </div>

                <div className="space-y-1">
                  <div className="flex items-center justify-between text-xs text-slate-500">
                    <span>Volume Suara</span>
                    <span>{Math.round(userProfile.ambientVolume * 100)}%</span>
                  </div>
                  <input
                    type="range"
                    min="0"
                    max="1"
                    step="0.05"
                    value={userProfile.ambientVolume}
                    onChange={(e) => {
                      const v = parseFloat(e.target.value);
                      setUserProfile(prev => ({ ...prev, ambientVolume: v }));
                      soundManager.setAmbientVolume(v);
                    }}
                    className="w-full h-1.5 bg-slate-200 dark:bg-slate-700 rounded-lg appearance-none cursor-pointer accent-indigo-600"
                  />
                </div>
              </div>
            )}
          </div>

          {/* Today's Focus Session History */}
          <div className="bg-white dark:bg-slate-900 rounded-3xl p-6 border border-slate-200 dark:border-slate-800 shadow-sm space-y-3">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2">
                <Award className="w-5 h-5 text-amber-500" />
                <h3 className="font-heading font-bold text-base text-slate-900 dark:text-slate-100">
                  Sesi Fokus Hari Ini
                </h3>
              </div>
              <span className="text-xs font-bold text-indigo-600 dark:text-indigo-400">
                {todaySessions.length} Sesi
              </span>
            </div>

            {todaySessions.length > 0 ? (
              <div className="space-y-2 max-h-56 overflow-y-auto">
                {todaySessions.map((s) => (
                  <div key={s.id} className="p-2.5 rounded-xl bg-slate-50 dark:bg-slate-800/60 border border-slate-200/80 dark:border-slate-700/80 flex items-center justify-between text-xs">
                    <div className="flex items-center gap-2 min-w-0">
                      <div className="w-2 h-2 rounded-full bg-emerald-500" />
                      <span className="font-semibold text-slate-800 dark:text-slate-200 truncate">
                        {s.taskTitle || 'Sesi Fokus Terbuka'}
                      </span>
                    </div>
                    <span className="font-bold text-amber-600 dark:text-amber-400 shrink-0">
                      +{s.durationMinutes}m
                    </span>
                  </div>
                ))}
              </div>
            ) : (
              <div className="py-6 text-center text-xs text-slate-400">
                Belum ada sesi fokus selesai hari ini. Tekan "Mulai Fokus" untuk memulai!
              </div>
            )}
          </div>

        </div>

      </div>

    </div>
  );
};
