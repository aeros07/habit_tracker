import React, { useState, useEffect, useRef } from 'react';
import { 
  Volume2, 
  VolumeX, 
  Upload, 
  Music, 
  Trash2, 
  Play, 
  Pause, 
  Square,
  Sparkles, 
  Check, 
  Info,
  HardDrive,
  RotateCcw
} from 'lucide-react';
import { UserProfile, CachedTrack } from '../../types';
import { soundManager, AudioPlaybackState } from '../../utils/audio';
import { 
  getAllCachedTracks, 
  saveTrackToCache, 
  deleteTrackFromCache 
} from '../../utils/audioCache';

interface SoundscapePopoverProps {
  userProfile: UserProfile;
  setUserProfile: React.Dispatch<React.SetStateAction<UserProfile>>;
  onClose: () => void;
}

export const SoundscapePopover: React.FC<SoundscapePopoverProps> = ({
  userProfile,
  setUserProfile,
  onClose
}) => {
  const [activeTab, setActiveTab] = useState<'preset' | 'custom'>('preset');
  const [cachedTracks, setCachedTracks] = useState<CachedTrack[]>([]);
  const [isLoadingTracks, setIsLoadingTracks] = useState(true);
  const [isUploading, setIsUploading] = useState(false);
  const [uploadError, setUploadError] = useState<string | null>(null);
  const [uploadSuccess, setUploadSuccess] = useState<string | null>(null);
  const [playbackState, setPlaybackState] = useState<AudioPlaybackState>(soundManager.getState());
  const fileInputRef = useRef<HTMLInputElement>(null);

  // Subscribe to real-time playback state updates (current time, play/pause status, etc.)
  useEffect(() => {
    const unsubscribe = soundManager.subscribe((state) => {
      setPlaybackState(state);
    });
    return () => {
      unsubscribe();
    };
  }, []);

  // Load cached audio tracks from IndexedDB
  const loadTracks = async () => {
    try {
      setIsLoadingTracks(true);
      const tracks = await getAllCachedTracks();
      setCachedTracks(tracks);
    } catch (err) {
      console.error('Failed to load cached tracks:', err);
    } finally {
      setIsLoadingTracks(false);
    }
  };

  useEffect(() => {
    loadTracks();
  }, []);

  const handlePlaySound = (soundId: string) => {
    // If currently paused on the same track, resume it
    if (playbackState.currentSound === soundId && playbackState.isPaused) {
      soundManager.resume();
      return;
    }

    // If currently playing the same sound, pause it
    if (playbackState.currentSound === soundId && playbackState.isPlaying) {
      soundManager.pause();
      return;
    }

    // Otherwise play new sound / start fresh
    setUserProfile((prev) => ({ ...prev, ambientSound: soundId }));
    soundManager.setAmbient(soundId, userProfile.ambientVolume);
  };

  const handlePause = () => {
    soundManager.pause();
  };

  const handleResume = () => {
    soundManager.resume();
  };

  const handleStop = () => {
    soundManager.stopAmbient();
    setUserProfile((prev) => ({ ...prev, ambientSound: 'none' }));
  };

  const handleRestart = () => {
    if (playbackState.currentSound !== 'none') {
      const current = playbackState.currentSound;
      soundManager.stopAmbient();
      setTimeout(() => {
        soundManager.setAmbient(current, userProfile.ambientVolume);
      }, 50);
    }
  };

  const handleVolumeChange = (vol: number) => {
    setUserProfile((prev) => {
      soundManager.setAmbientVolume(vol);
      return { ...prev, ambientVolume: vol };
    });
  };

  const handleSeek = (seconds: number) => {
    soundManager.seek(seconds);
  };

  const handleFileUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const files = e.target.files;
    if (!files || files.length === 0) return;

    setUploadError(null);
    setUploadSuccess(null);
    setIsUploading(true);

    try {
      for (let i = 0; i < files.length; i++) {
        const file = files[i];
        if (!file.type.startsWith('audio/') && !file.name.match(/\.(mp3|wav|ogg|m4a|aac|flac)$/i)) {
          setUploadError('Hanya file audio (.mp3, .wav, .ogg, .m4a, .aac, .flac) yang didukung.');
          continue;
        }

        const savedTrack = await saveTrackToCache(file);
        setUploadSuccess(`"${savedTrack.name}" berhasil disimpan ke cache offline!`);
      }

      await loadTracks();
      setActiveTab('custom');
      
      if (fileInputRef.current) {
        fileInputRef.current.value = '';
      }
    } catch (err) {
      console.error('Error caching audio file:', err);
      setUploadError('Gagal menyimpan file audio ke cache browser.');
    } finally {
      setIsUploading(false);
    }
  };

  const handleDeleteTrack = async (id: string, name: string) => {
    if (playbackState.currentSound === id) {
      soundManager.stopAmbient();
      setUserProfile((prev) => ({ ...prev, ambientSound: 'none' }));
    }

    try {
      await deleteTrackFromCache(id);
      setCachedTracks((prev) => prev.filter((t) => t.id !== id));
      setUploadSuccess(`"${name}" dihapus dari cache.`);
    } catch (err) {
      console.error('Failed to delete cached track:', err);
      setUploadError('Gagal menghapus file audio dari cache.');
    }
  };

  const formatFileSize = (bytes: number) => {
    if (bytes < 1024 * 1024) {
      return `${(bytes / 1024).toFixed(1)} KB`;
    }
    return `${(bytes / (1024 * 1024)).toFixed(1)} MB`;
  };

  const formatTime = (seconds: number) => {
    if (!seconds || isNaN(seconds)) return '0:00';
    const mins = Math.floor(seconds / 60);
    const secs = Math.floor(seconds % 60);
    return `${mins}:${secs < 10 ? '0' : ''}${secs}`;
  };

  const presetSounds = [
    { id: 'rain', label: 'Hujan Rintik', icon: '🌧️', desc: 'Pink noise relaksasi' },
    { id: 'alpha', label: 'Gelombang Alpha', icon: '🧠', desc: 'Binaural 10Hz fokus tinggi' },
    { id: 'whitenoise', label: 'White Noise', icon: '💨', desc: 'Blokir distraksi sekitar' },
    { id: 'forest', label: 'Hutan Asri', icon: '🌲', desc: 'Suasana alam tenang' },
    { id: 'waves', label: 'Ombak Tenang', icon: '🌊', desc: 'Ritme pantai meditatif' }
  ];

  const currentPlayingTrack = cachedTracks.find((t) => t.id === playbackState.currentSound);
  const currentPreset = presetSounds.find((p) => p.id === playbackState.currentSound);
  const activeTitle = currentPlayingTrack?.name || currentPreset?.label || 'Suara Aktif';

  return (
    <div 
      id="soundscape-popover"
      className="absolute right-0 mt-2 w-84 sm:w-96 bg-white dark:bg-slate-900 rounded-3xl shadow-2xl border border-slate-200 dark:border-slate-800 p-4 z-50 animate-in fade-in zoom-in-95"
    >
      {/* Header */}
      <div className="flex items-center justify-between pb-3 border-b border-slate-100 dark:border-slate-800">
        <div className="flex items-center gap-2">
          <div className="w-8 h-8 rounded-xl bg-indigo-50 dark:bg-indigo-950/60 text-indigo-600 dark:text-indigo-400 flex items-center justify-center">
            <Volume2 className="w-4 h-4" />
          </div>
          <div>
            <h3 className="text-sm font-bold text-slate-900 dark:text-slate-100">
              Audio & Musik Fokus
            </h3>
            <p className="text-[11px] text-slate-500 dark:text-slate-400">
              Pengiring konsentrasi belajar & kerja
            </p>
          </div>
        </div>
        <button
          type="button"
          onClick={onClose}
          className="p-1 rounded-lg text-slate-400 hover:text-slate-600 dark:hover:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors cursor-pointer"
        >
          ✕
        </button>
      </div>

      {/* Floating Active Player Bar (Play, Pause, Stop, Seek) */}
      {playbackState.currentSound !== 'none' && (
        <div className="mt-3 p-3 bg-gradient-to-r from-indigo-50 to-indigo-100/60 dark:from-indigo-950/70 dark:to-slate-800/80 rounded-2xl border border-indigo-200/80 dark:border-indigo-800/80 shadow-xs space-y-2.5">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2 min-w-0 flex-1">
              <div className="w-2.5 h-2.5 rounded-full bg-indigo-600 dark:bg-indigo-400 animate-pulse shrink-0" />
              <div className="min-w-0 flex-1">
                <p className="text-xs font-bold text-indigo-950 dark:text-indigo-100 truncate">
                  {activeTitle}
                </p>
                <p className="text-[10px] text-indigo-600 dark:text-indigo-400 font-medium">
                  {playbackState.isPaused ? 'Dijeda (Paused)' : 'Sedang Diputar (Playing)'}
                </p>
              </div>
            </div>

            {/* Master Play, Pause, Stop Controls */}
            <div className="flex items-center gap-1 shrink-0">
              {/* Play / Pause Toggle */}
              {playbackState.isPlaying ? (
                <button
                  type="button"
                  id="music-control-pause"
                  onClick={handlePause}
                  className="p-2 rounded-xl bg-indigo-600 text-white hover:bg-indigo-700 shadow-xs transition-colors cursor-pointer"
                  title="Jeda (Pause)"
                >
                  <Pause className="w-4 h-4" />
                </button>
              ) : (
                <button
                  type="button"
                  id="music-control-play"
                  onClick={handleResume}
                  className="p-2 rounded-xl bg-indigo-600 text-white hover:bg-indigo-700 shadow-xs transition-colors cursor-pointer"
                  title="Lanjutkan Putar (Play)"
                >
                  <Play className="w-4 h-4 ml-0.5" />
                </button>
              )}

              {/* Stop & Reset from Scratch */}
              <button
                type="button"
                id="music-control-stop"
                onClick={handleStop}
                className="p-2 rounded-xl bg-white dark:bg-slate-800 text-rose-600 dark:text-rose-400 hover:bg-rose-50 dark:hover:bg-rose-950/40 border border-slate-200 dark:border-slate-700 shadow-xs transition-colors cursor-pointer"
                title="Stop (Reset dari awal)"
              >
                <Square className="w-4 h-4 fill-current" />
              </button>

              {/* Restart from scratch */}
              <button
                type="button"
                id="music-control-restart"
                onClick={handleRestart}
                className="p-2 rounded-xl bg-white dark:bg-slate-800 text-slate-700 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-700 border border-slate-200 dark:border-slate-700 shadow-xs transition-colors cursor-pointer"
                title="Ulang dari Awal"
              >
                <RotateCcw className="w-4 h-4" />
              </button>
            </div>
          </div>

          {/* Timeline progress for custom cached tracks */}
          {playbackState.duration > 0 && (
            <div className="space-y-1">
              <div className="flex items-center justify-between text-[10px] text-slate-500 dark:text-slate-400 font-mono">
                <span>{formatTime(playbackState.currentTime)}</span>
                <span>{formatTime(playbackState.duration)}</span>
              </div>
              <input
                type="range"
                min="0"
                max={playbackState.duration || 100}
                step="0.5"
                value={playbackState.currentTime}
                onChange={(e) => handleSeek(parseFloat(e.target.value))}
                className="w-full h-1.5 bg-indigo-200 dark:bg-indigo-900/60 rounded-lg appearance-none cursor-pointer accent-indigo-600"
              />
            </div>
          )}
        </div>
      )}

      {/* Tabs */}
      <div className="grid grid-cols-2 gap-1.5 p-1 my-3 bg-slate-100 dark:bg-slate-800 rounded-2xl">
        <button
          type="button"
          onClick={() => setActiveTab('preset')}
          className={`py-1.5 px-3 rounded-xl text-xs font-semibold transition-all cursor-pointer flex items-center justify-center gap-1.5 ${
            activeTab === 'preset'
              ? 'bg-white dark:bg-slate-900 text-indigo-600 dark:text-indigo-400 shadow-xs'
              : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-slate-200'
          }`}
        >
          <Sparkles className="w-3.5 h-3.5" />
          <span>Preset Ambient</span>
        </button>
        <button
          type="button"
          onClick={() => setActiveTab('custom')}
          className={`py-1.5 px-3 rounded-xl text-xs font-semibold transition-all cursor-pointer flex items-center justify-center gap-1.5 relative ${
            activeTab === 'custom'
              ? 'bg-white dark:bg-slate-900 text-indigo-600 dark:text-indigo-400 shadow-xs'
              : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-slate-200'
          }`}
        >
          <HardDrive className="w-3.5 h-3.5" />
          <span>Musik Cache ({cachedTracks.length})</span>
        </button>
      </div>

      {/* Tab 1: Preset Ambient Sounds */}
      {activeTab === 'preset' && (
        <div className="space-y-2 mb-3 max-h-52 overflow-y-auto pr-1">
          <div className="grid grid-cols-2 gap-2">
            {presetSounds.map((sound) => {
              const isSelected = playbackState.currentSound === sound.id;
              const isPlaying = isSelected && playbackState.isPlaying;
              return (
                <button
                  key={sound.id}
                  type="button"
                  onClick={() => handlePlaySound(sound.id)}
                  className={`p-2.5 rounded-2xl text-left border transition-all cursor-pointer flex flex-col justify-between ${
                    isSelected
                      ? 'bg-indigo-600 text-white border-indigo-700 shadow-md shadow-indigo-500/20'
                      : 'bg-slate-50 dark:bg-slate-800/60 border-slate-200/80 dark:border-slate-700/60 text-slate-700 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800'
                  }`}
                >
                  <div className="flex items-center justify-between mb-1">
                    <span className="text-base">{sound.icon}</span>
                    {isSelected && (
                      <span className={`text-[10px] font-bold px-1.5 py-0.5 rounded-md ${isPlaying ? 'bg-white/20 text-white' : 'bg-amber-400 text-slate-900'}`}>
                        {isPlaying ? 'Putar' : 'Jeda'}
                      </span>
                    )}
                  </div>
                  <div>
                    <span className="block text-xs font-bold truncate">
                      {sound.label}
                    </span>
                    <span className={`block text-[10px] truncate ${isSelected ? 'text-indigo-100' : 'text-slate-500 dark:text-slate-400'}`}>
                      {sound.desc}
                    </span>
                  </div>
                </button>
              );
            })}
          </div>
        </div>
      )}

      {/* Tab 2: Custom Cached Music */}
      {activeTab === 'custom' && (
        <div className="space-y-3 mb-3">
          {/* Upload Button Box */}
          <div className="p-3 bg-gradient-to-br from-indigo-50/70 to-sky-50/50 dark:from-indigo-950/40 dark:to-slate-800/50 border border-dashed border-indigo-300 dark:border-indigo-800 rounded-2xl text-center">
            <input
              ref={fileInputRef}
              type="file"
              accept="audio/*,.mp3,.wav,.ogg,.m4a,.aac,.flac"
              multiple
              onChange={handleFileUpload}
              className="hidden"
              id="custom-audio-file-input"
            />
            <label
              htmlFor="custom-audio-file-input"
              className="cursor-pointer flex flex-col items-center justify-center gap-1 py-1"
            >
              <div className="w-8 h-8 rounded-full bg-indigo-600 text-white flex items-center justify-center shadow-md shadow-indigo-500/20 hover:scale-105 transition-transform">
                <Upload className="w-3.5 h-3.5" />
              </div>
              <span className="text-xs font-bold text-indigo-700 dark:text-indigo-300">
                {isUploading ? 'Menyimpan ke Cache...' : '+ Input Musik ke Cache'}
              </span>
              <span className="text-[10px] text-slate-500 dark:text-slate-400">
                MP3, WAV, OGG, M4A, FLAC (Tersimpan offline di browser)
              </span>
            </label>
          </div>

          {/* Feedback messages */}
          {uploadError && (
            <div className="p-2 rounded-xl bg-rose-50 dark:bg-rose-950/50 border border-rose-200 dark:border-rose-800 text-[11px] text-rose-600 dark:text-rose-400 flex items-center gap-1.5">
              <Info className="w-3.5 h-3.5 shrink-0" />
              <span>{uploadError}</span>
            </div>
          )}

          {uploadSuccess && (
            <div className="p-2 rounded-xl bg-emerald-50 dark:bg-emerald-950/50 border border-emerald-200 dark:border-emerald-800 text-[11px] text-emerald-600 dark:text-emerald-400 flex items-center gap-1.5">
              <Check className="w-3.5 h-3.5 shrink-0" />
              <span>{uploadSuccess}</span>
            </div>
          )}

          {/* List of Cached Audio Tracks with Play, Pause, Stop, Delete */}
          <div className="max-h-48 overflow-y-auto space-y-1.5 pr-1">
            {isLoadingTracks ? (
              <div className="py-6 text-center text-xs text-slate-400">
                Memuat cache musik...
              </div>
            ) : cachedTracks.length === 0 ? (
              <div className="py-6 text-center space-y-1">
                <Music className="w-8 h-8 mx-auto text-slate-300 dark:text-slate-600 stroke-1" />
                <p className="text-xs font-semibold text-slate-600 dark:text-slate-400">
                  Belum ada musik di cache
                </p>
                <p className="text-[10px] text-slate-400">
                  Unggah lagu lo-fi atau instrumen favorit Anda di atas.
                </p>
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
                        : 'bg-slate-50 dark:bg-slate-800/60 border-slate-200/70 dark:border-slate-700/60 hover:bg-slate-100 dark:hover:bg-slate-800'
                    }`}
                  >
                    {/* Track info & Play/Pause button */}
                    <button
                      type="button"
                      onClick={() => handlePlaySound(track.id)}
                      className="flex items-center gap-2.5 min-w-0 flex-1 text-left cursor-pointer"
                    >
                      <div className={`w-7 h-7 rounded-lg flex items-center justify-center shrink-0 ${
                        isSelected 
                          ? 'bg-indigo-600 text-white shadow-xs' 
                          : 'bg-slate-200 dark:bg-slate-700 text-slate-700 dark:text-slate-300'
                      }`}>
                        {isPlaying ? (
                          <Pause className="w-3.5 h-3.5" />
                        ) : (
                          <Play className="w-3.5 h-3.5 ml-0.5" />
                        )}
                      </div>
                      <div className="min-w-0 flex-1">
                        <p className={`text-xs font-bold truncate ${
                          isSelected ? 'text-indigo-700 dark:text-indigo-300' : 'text-slate-800 dark:text-slate-200'
                        }`}>
                          {track.name}
                        </p>
                        <p className="text-[10px] text-slate-400">
                          {formatFileSize(track.size)} • {isSelected ? (isPlaying ? 'Memutar' : 'Dijeda') : 'Siap diputar'}
                        </p>
                      </div>
                    </button>

                    {/* Actions: Stop from scratch & Delete */}
                    <div className="flex items-center gap-0.5 shrink-0 ml-1">
                      {isSelected && (
                        <button
                          type="button"
                          onClick={handleStop}
                          className="p-1.5 text-slate-400 hover:text-rose-600 dark:hover:text-rose-400 hover:bg-rose-50 dark:hover:bg-rose-950/40 rounded-lg transition-colors cursor-pointer"
                          title="Stop (Reset dari awal)"
                        >
                          <Square className="w-3.5 h-3.5 fill-current" />
                        </button>
                      )}

                      <button
                        type="button"
                        onClick={() => handleDeleteTrack(track.id, track.name)}
                        className="p-1.5 text-slate-400 hover:text-rose-600 dark:hover:text-rose-400 hover:bg-rose-50 dark:hover:bg-rose-950/40 rounded-lg transition-colors cursor-pointer"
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

      {/* Volume Control */}
      <div className="pt-3 border-t border-slate-100 dark:border-slate-800 space-y-1.5">
        <div className="flex items-center justify-between text-xs text-slate-600 dark:text-slate-400">
          <span className="flex items-center gap-1.5 font-medium">
            <Volume2 className="w-3.5 h-3.5 text-indigo-500" />
            Volume Suara
          </span>
          <span className="font-bold text-slate-900 dark:text-slate-100">
            {Math.round(userProfile.ambientVolume * 100)}%
          </span>
        </div>
        <input
          type="range"
          min="0"
          max="1"
          step="0.02"
          value={userProfile.ambientVolume}
          onChange={(e) => handleVolumeChange(parseFloat(e.target.value))}
          className="w-full h-1.5 bg-slate-200 dark:bg-slate-700 rounded-lg appearance-none cursor-pointer accent-indigo-600"
        />
      </div>
    </div>
  );
};
