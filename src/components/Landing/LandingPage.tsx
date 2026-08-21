import React, { useState } from 'react';
import { 
  Sparkles, 
  Layers, 
  CheckSquare, 
  Timer, 
  Bot, 
  Trophy, 
  Flame, 
  Volume2, 
  ArrowRight, 
  Check, 
  ShieldCheck, 
  Zap, 
  Brain, 
  Music, 
  Star, 
  ChevronDown, 
  ChevronUp, 
  Moon, 
  Sun,
  Laptop,
  CheckCircle2,
  HardDrive
} from 'lucide-react';
import { AuthUser, AuthMode } from '../../types';
import { soundManager } from '../../utils/audio';
import confetti from 'canvas-confetti';

interface LandingPageProps {
  currentUser: AuthUser | null;
  onOpenAuth: (mode: AuthMode) => void;
  onEnterDashboard: () => void;
  onLaunchGuest: () => void;
  isDarkMode: boolean;
  setIsDarkMode: (val: boolean) => void;
}

export const LandingPage: React.FC<LandingPageProps> = ({
  currentUser,
  onOpenAuth,
  onEnterDashboard,
  onLaunchGuest,
  isDarkMode,
  setIsDarkMode
}) => {
  const [openFaqIndex, setOpenFaqIndex] = useState<number | null>(0);
  
  // Interactive mini-demo in landing page
  const [demoHabits, setDemoHabits] = useState([
    { id: 1, title: 'Minum 2L Air Mineral', icon: '💧', done: true, streak: 12 },
    { id: 2, title: 'Deep Work 45 Menit', icon: '⚡', done: false, streak: 8 },
    { id: 3, title: 'Membaca Buku 15 Menit', icon: '📖', done: true, streak: 15 },
    { id: 4, title: 'Stretching & Meditasi', icon: '🧘', done: false, streak: 5 }
  ]);
  const [demoXP, setDemoXP] = useState(380);

  const toggleDemoHabit = (id: number) => {
    setDemoHabits((prev) =>
      prev.map((h) => {
        if (h.id === id) {
          const nextDone = !h.done;
          if (nextDone) {
            soundManager.playChime('success');
            setDemoXP((xp) => xp + 25);
            confetti({
              particleCount: 35,
              spread: 60,
              origin: { y: 0.7 }
            });
          }
          return { ...h, done: nextDone };
        }
        return h;
      })
    );
  };

  const faqs = [
    {
      q: 'Apakah saya bisa menggunakan aplikasi ini secara gratis?',
      a: 'Ya! Seluruh fitur inti termasuk Pelacak Kebiasaan, AI Smart Planner, Timer Pomodoro, Audio Offline Cache, dan Analitik XP dapat digunakan secara gratis.'
    },
    {
      q: 'Bagaimana cara kerja penyimpanan musik audio offline (Cache)?',
      a: 'Aplikasi menggunakan teknologi browser IndexedDB berkapasitas besar. Anda dapat mengunggah file lagu MP3, WAV, atau FLAC favorit Anda, dan musik akan tersimpan permanen di perangkat Anda tanpa perlu internet.'
    },
    {
      q: 'Bagaimana AI membantu memecahkan tugas rumit?',
      a: 'Dengan integrasi Gemini AI, Anda cukup mengetikkan target besar Anda (misal: "Bikin presentasi pitching investor"). AI akan menganalisis dan memecahnya menjadi langkah-langkah subtugas yang terukur lengkap dengan estimasi durasi menit.'
    },
    {
      q: 'Apakah saya harus mendaftar akun untuk mencoba?',
      a: 'Tidak harus! Anda dapat menekan tombol "Coba Demo Instan" untuk langsung mengeksplorasi seluruh fitur dan merasakan alur kerja HabitMaster secara langsung.'
    }
  ];

  return (
    <div className="min-h-screen bg-white dark:bg-slate-950 text-slate-900 dark:text-slate-100 transition-colors">
      
      {/* 1. TOP NAVIGATION BAR */}
      <header className="sticky top-0 z-40 bg-white/80 dark:bg-slate-950/80 backdrop-blur-md border-b border-slate-200/80 dark:border-slate-800/80 transition-colors">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-16 sm:h-20 flex items-center justify-between">
          
          {/* Brand Logo */}
          <div className="flex items-center gap-3 select-none">
            <div className="w-10 h-10 rounded-xl bg-gradient-to-tr from-indigo-600 via-indigo-500 to-sky-400 flex items-center justify-center shadow-md shadow-indigo-500/20 text-white font-bold text-lg">
              <Sparkles className="w-5 h-5 text-amber-200" />
            </div>
            <div className="flex flex-col">
              <span className="font-heading font-extrabold text-lg sm:text-xl tracking-tight bg-gradient-to-r from-slate-900 via-indigo-950 to-indigo-700 dark:from-white dark:via-slate-100 dark:to-indigo-300 bg-clip-text text-transparent leading-none">
                HabitMaster
              </span>
              <span className="text-[10px] text-slate-500 dark:text-slate-400 font-medium mt-0.5">
                Atomic Habits & Smart Planner
              </span>
            </div>
          </div>

          {/* Desktop Nav Links */}
          <nav className="hidden md:flex items-center space-x-6 text-sm font-semibold text-slate-600 dark:text-slate-300">
            <a href="#fitur" className="hover:text-indigo-600 dark:hover:text-indigo-400 transition-colors">
              Fitur Unggulan
            </a>
            <a href="#demo" className="hover:text-indigo-600 dark:hover:text-indigo-400 transition-colors">
              Simulasi Interaktif
            </a>
            <a href="#cara-kerja" className="hover:text-indigo-600 dark:hover:text-indigo-400 transition-colors">
              Cara Kerja
            </a>
            <a href="#faq" className="hover:text-indigo-600 dark:hover:text-indigo-400 transition-colors">
              FAQ
            </a>
          </nav>

          {/* Right Action Controls */}
          <div className="flex items-center gap-2 sm:gap-3">
            {/* Theme toggle */}
            <button
              type="button"
              onClick={() => {
                soundManager.playChime('success');
                setIsDarkMode(!isDarkMode);
              }}
              className="p-2 rounded-xl bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-300 hover:bg-slate-200 dark:hover:bg-slate-700 transition-colors cursor-pointer"
              title="Ganti Tema"
            >
              {isDarkMode ? <Sun className="w-4 h-4 text-amber-400" /> : <Moon className="w-4 h-4" />}
            </button>

            {currentUser ? (
              <button
                type="button"
                id="landing-btn-goto-dashboard"
                onClick={onEnterDashboard}
                className="py-2 px-4 rounded-xl bg-indigo-600 hover:bg-indigo-700 text-white font-bold text-xs sm:text-sm shadow-md shadow-indigo-500/20 transition-all cursor-pointer flex items-center gap-1.5"
              >
                <span>Buka Dashboard ({currentUser.name.split(' ')[0]})</span>
                <ArrowRight className="w-4 h-4" />
              </button>
            ) : (
              <>
                <button
                  type="button"
                  id="landing-btn-login"
                  onClick={() => onOpenAuth('login')}
                  className="py-2 px-3 sm:px-4 rounded-xl font-bold text-xs sm:text-sm text-slate-700 dark:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors cursor-pointer"
                >
                  Masuk
                </button>
                <button
                  type="button"
                  id="landing-btn-register"
                  onClick={() => onOpenAuth('register')}
                  className="py-2 px-3.5 sm:px-4 rounded-xl bg-indigo-600 hover:bg-indigo-700 text-white font-bold text-xs sm:text-sm shadow-md shadow-indigo-500/20 transition-all hover:scale-105 cursor-pointer flex items-center gap-1.5"
                >
                  <span>Daftar Gratis</span>
                  <ArrowRight className="w-4 h-4" />
                </button>
              </>
            )}
          </div>
        </div>
      </header>

      {/* 2. HERO SECTION */}
      <section className="relative pt-12 pb-20 sm:pt-20 sm:pb-28 overflow-hidden">
        {/* Background gradient decorative glow */}
        <div className="absolute top-1/4 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[600px] h-[350px] bg-gradient-to-tr from-indigo-500/15 via-sky-400/15 to-purple-500/10 rounded-full blur-3xl pointer-events-none" />

        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 relative z-10 text-center">
          {/* Badge */}
          <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-indigo-50 dark:bg-indigo-950/60 border border-indigo-200 dark:border-indigo-800 text-indigo-700 dark:text-indigo-300 text-xs font-bold mb-6 shadow-xs animate-in fade-in slide-in-from-bottom-3">
            <Sparkles className="w-3.5 h-3.5 text-amber-500 fill-current" />
            <span>Integrasi Atomic Habits + AI Gemini + Offline Audio Engine</span>
          </div>

          {/* Master Headline */}
          <h1 className="text-3xl sm:text-5xl lg:text-6xl font-black tracking-tight max-w-4xl mx-auto leading-tight sm:leading-none text-slate-900 dark:text-white">
            Bentuk Kebiasaan Juara & Taklukkan Target dengan <span className="bg-gradient-to-r from-indigo-600 via-sky-500 to-indigo-600 bg-clip-text text-transparent">Kekuatan AI</span>
          </h1>

          {/* Subtitle */}
          <p className="mt-5 text-sm sm:text-lg text-slate-600 dark:text-slate-400 max-w-2xl mx-auto leading-relaxed">
            Aplikasi produktivitas all-in-one: lacak konsistensi 7 hari, pecah tugas rumit secara instan, fokus dengan Pomodoro & audio ambient cache offline, serta tingkatkan Level XP Anda setiap hari.
          </p>

          {/* Action CTAs */}
          <div className="mt-8 flex flex-col sm:flex-row items-center justify-center gap-3.5 max-w-md mx-auto">
            <button
              type="button"
              id="hero-btn-cta-register"
              onClick={() => onOpenAuth('register')}
              className="w-full sm:w-auto py-3.5 px-6 rounded-2xl bg-indigo-600 hover:bg-indigo-700 text-white font-extrabold text-sm sm:text-base shadow-lg shadow-indigo-500/25 hover:shadow-indigo-500/40 transition-all hover:scale-105 active:scale-95 cursor-pointer flex items-center justify-center gap-2"
            >
              <span>Mulai Gratis Sekarang</span>
              <ArrowRight className="w-4 h-4" />
            </button>

            <button
              type="button"
              id="hero-btn-cta-guest"
              onClick={onLaunchGuest}
              className="w-full sm:w-auto py-3.5 px-6 rounded-2xl bg-white dark:bg-slate-900 border border-slate-300 dark:border-slate-700 text-slate-800 dark:text-slate-200 font-bold text-sm sm:text-base hover:bg-slate-50 dark:hover:bg-slate-800 transition-all cursor-pointer flex items-center justify-center gap-2"
            >
              <Zap className="w-4 h-4 text-amber-500 fill-current" />
              <span>Coba Demo Instan</span>
            </button>
          </div>

          {/* Social Proof Mini */}
          <div className="mt-6 flex items-center justify-center gap-4 text-xs text-slate-500 dark:text-slate-400">
            <span className="flex items-center gap-1">
              <CheckCircle2 className="w-4 h-4 text-emerald-500" /> Tanpa Kartu Kredit
            </span>
            <span className="flex items-center gap-1">
              <HardDrive className="w-4 h-4 text-indigo-500" /> Cache Offline Permanen
            </span>
            <span className="flex items-center gap-1">
              <ShieldCheck className="w-4 h-4 text-sky-500" /> Privasi Terjamin
            </span>
          </div>

          {/* HERO PREVIEW MOCKUP */}
          <div className="mt-12 sm:mt-16 max-w-5xl mx-auto rounded-3xl p-2 sm:p-3 bg-gradient-to-b from-indigo-500/20 via-slate-200/40 to-slate-200/80 dark:from-indigo-500/20 dark:via-slate-800/40 dark:to-slate-900/80 shadow-2xl border border-slate-200/80 dark:border-slate-800">
            <div className="bg-slate-50 dark:bg-slate-900 rounded-2xl p-4 sm:p-6 border border-slate-200/70 dark:border-slate-800 text-left overflow-hidden">
              
              {/* Simulated Window Header */}
              <div className="flex items-center justify-between pb-4 border-b border-slate-200 dark:border-slate-800 mb-5">
                <div className="flex items-center gap-2">
                  <div className="w-3 h-3 rounded-full bg-rose-500/80" />
                  <div className="w-3 h-3 rounded-full bg-amber-500/80" />
                  <div className="w-3 h-3 rounded-full bg-emerald-500/80" />
                  <span className="ml-2 text-xs font-bold text-slate-600 dark:text-slate-400">
                    HabitMaster Workspace • Live Preview
                  </span>
                </div>
                <div className="flex items-center gap-3 text-xs">
                  <span className="flex items-center gap-1 font-bold text-orange-500">
                    <Flame className="w-3.5 h-3.5 fill-current" /> 14 Hari Streak
                  </span>
                  <span className="px-2 py-0.5 rounded-full bg-indigo-100 dark:bg-indigo-950 text-indigo-700 dark:text-indigo-300 font-bold">
                    Level 4 • Juara Fokus
                  </span>
                </div>
              </div>

              {/* Mockup Content Grid */}
              <div className="grid grid-cols-1 lg:grid-cols-3 gap-4">
                {/* Column 1 & 2: Habits & Tasks */}
                <div className="lg:col-span-2 space-y-3">
                  <div className="flex items-center justify-between">
                    <h4 className="text-xs font-extrabold uppercase tracking-wider text-slate-500 dark:text-slate-400">
                      Rutinitas Hari Ini (Klik untuk Coba!)
                    </h4>
                    <span className="text-xs font-bold text-indigo-600 dark:text-indigo-400">
                      XP Terkumpul: {demoXP} XP
                    </span>
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                    {demoHabits.map((h) => (
                      <div
                        key={h.id}
                        onClick={() => toggleDemoHabit(h.id)}
                        className={`p-3 rounded-2xl border transition-all cursor-pointer flex items-center justify-between ${
                          h.done
                            ? 'bg-indigo-50/80 dark:bg-indigo-950/50 border-indigo-300 dark:border-indigo-700 shadow-xs'
                            : 'bg-white dark:bg-slate-800/80 border-slate-200 dark:border-slate-700 hover:border-indigo-300'
                        }`}
                      >
                        <div className="flex items-center gap-2.5">
                          <span className="text-xl">{h.icon}</span>
                          <div>
                            <p className={`text-xs font-bold ${h.done ? 'line-through text-slate-400' : 'text-slate-900 dark:text-slate-100'}`}>
                              {h.title}
                            </p>
                            <p className="text-[10px] text-orange-500 font-semibold flex items-center gap-0.5">
                              <Flame className="w-3 h-3 fill-current" /> {h.streak} hari konsisten
                            </p>
                          </div>
                        </div>
                        <div className={`w-6 h-6 rounded-lg flex items-center justify-center transition-all ${
                          h.done ? 'bg-indigo-600 text-white' : 'border border-slate-300 dark:border-slate-600'
                        }`}>
                          {h.done && <Check className="w-3.5 h-3.5" />}
                        </div>
                      </div>
                    ))}
                  </div>

                  {/* AI Planner Banner Mock */}
                  <div className="p-3 bg-gradient-to-r from-sky-50 to-indigo-50 dark:from-slate-800 dark:to-indigo-950/40 rounded-2xl border border-sky-200 dark:border-sky-800/60 flex items-center justify-between">
                    <div className="flex items-center gap-2.5">
                      <div className="w-8 h-8 rounded-xl bg-sky-500 text-white flex items-center justify-center shrink-0">
                        <Brain className="w-4 h-4" />
                      </div>
                      <div>
                        <p className="text-xs font-bold text-slate-900 dark:text-slate-100">
                          AI Smart Task Breakdown
                        </p>
                        <p className="text-[11px] text-slate-500 dark:text-slate-400">
                          "Bikin Proposal Klien" dipecah jadi 4 subtugas terstruktur (35m)
                        </p>
                      </div>
                    </div>
                    <span className="text-[10px] font-bold px-2 py-1 bg-sky-100 dark:bg-sky-900 text-sky-700 dark:text-sky-300 rounded-lg">
                      Otomatis
                    </span>
                  </div>
                </div>

                {/* Column 3: Focus & Audio Mini Panel */}
                <div className="bg-white dark:bg-slate-800/90 rounded-2xl p-4 border border-slate-200 dark:border-slate-700 flex flex-col justify-between space-y-3">
                  <div className="flex items-center justify-between">
                    <span className="text-xs font-bold text-slate-500 flex items-center gap-1">
                      <Timer className="w-3.5 h-3.5 text-indigo-500" /> Pomodoro Timer
                    </span>
                    <span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-emerald-100 dark:bg-emerald-950 text-emerald-600">
                      Deep Focus
                    </span>
                  </div>

                  <div className="text-center py-2">
                    <div className="text-3xl font-black font-mono tracking-tight text-slate-900 dark:text-white">
                      24:58
                    </div>
                    <p className="text-[11px] text-slate-400 mt-1">
                      Sesi 1 dari 4 • Siklus Pomodoro
                    </p>
                  </div>

                  <div className="p-2.5 bg-slate-50 dark:bg-slate-900 rounded-xl border border-slate-200 dark:border-slate-800 flex items-center justify-between">
                    <div className="flex items-center gap-2">
                      <Volume2 className="w-4 h-4 text-indigo-500 animate-pulse" />
                      <div className="text-left">
                        <p className="text-[11px] font-bold truncate">Lo-Fi Study Beats</p>
                        <p className="text-[9px] text-slate-400">Audio Cache Offline (4.2 MB)</p>
                      </div>
                    </div>
                    <span className="text-[10px] font-bold text-indigo-600">Playing</span>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* 3. KEY FEATURES SECTION */}
      <section id="fitur" className="py-16 sm:py-24 bg-slate-50 dark:bg-slate-900/50 border-y border-slate-200/80 dark:border-slate-800/80">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center max-w-3xl mx-auto mb-12 sm:mb-16">
            <span className="text-xs font-extrabold uppercase tracking-widest text-indigo-600 dark:text-indigo-400">
              Fitur Dirancang Presisi
            </span>
            <h2 className="text-2xl sm:text-4xl font-black text-slate-900 dark:text-white mt-2 tracking-tight">
              Semua yang Anda Butuhkan untuk Membangun Kebiasaan Abadi
            </h2>
            <p className="text-sm sm:text-base text-slate-600 dark:text-slate-400 mt-3">
              Kombinasi metode psikologi Atomic Habits, asisten cerdas Gemini AI, serta sistem audio dan gamifikasi yang menyenangkan.
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            
            {/* Feature 1: Pelacak 7 Hari & Atomic Habits */}
            <div className="p-6 rounded-3xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 shadow-sm hover:shadow-md transition-all">
              <div className="w-12 h-12 rounded-2xl bg-indigo-50 dark:bg-indigo-950 text-indigo-600 dark:text-indigo-400 flex items-center justify-center mb-4">
                <Layers className="w-6 h-6" />
              </div>
              <h3 className="text-lg font-bold text-slate-900 dark:text-white mb-2">
                Pelacak Kebiasaan 7 Hari
              </h3>
              <p className="text-xs sm:text-sm text-slate-600 dark:text-slate-400 leading-relaxed">
                Tampilan matriks mingguan yang intuitif. Lengkap dengan sistem pemicu (*cue*), hadiah (*reward*), pelindung streak, dan pencegah centang tanggal mendatang.
              </p>
            </div>

            {/* Feature 2: Smart Task AI Decomposition */}
            <div className="p-6 rounded-3xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 shadow-sm hover:shadow-md transition-all">
              <div className="w-12 h-12 rounded-2xl bg-sky-50 dark:bg-sky-950 text-sky-600 dark:text-sky-400 flex items-center justify-center mb-4">
                <Brain className="w-6 h-6" />
              </div>
              <h3 className="text-lg font-bold text-slate-900 dark:text-white mb-2">
                AI Task Decomposer
              </h3>
              <p className="text-xs sm:text-sm text-slate-600 dark:text-slate-400 leading-relaxed">
                Ketik tugas besar apa saja, dan AI Gemini akan memecahnya secara otomatis menjadi langkah-langkah mikro yang mudah dieksekusi tanpa rasa kewalahan.
              </p>
            </div>

            {/* Feature 3: Deep Focus Pomodoro & Offline Audio */}
            <div className="p-6 rounded-3xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 shadow-sm hover:shadow-md transition-all">
              <div className="w-12 h-12 rounded-2xl bg-amber-50 dark:bg-amber-950 text-amber-600 dark:text-amber-400 flex items-center justify-center mb-4">
                <Music className="w-6 h-6" />
              </div>
              <h3 className="text-lg font-bold text-slate-900 dark:text-white mb-2">
                Deep Focus & Audio Cache
              </h3>
              <p className="text-xs sm:text-sm text-slate-600 dark:text-slate-400 leading-relaxed">
                Timer Pomodoro fleksibel dengan pilihan audio sintesis (Hujan, Alpha 10Hz, White Noise) serta fitur unggah musik favorit ke cache offline browser.
              </p>
            </div>

            {/* Feature 4: AI Habit Coach 24/7 */}
            <div className="p-6 rounded-3xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 shadow-sm hover:shadow-md transition-all">
              <div className="w-12 h-12 rounded-2xl bg-purple-50 dark:bg-purple-950 text-purple-600 dark:text-purple-400 flex items-center justify-center mb-4">
                <Bot className="w-6 h-6" />
              </div>
              <h3 className="text-lg font-bold text-slate-900 dark:text-white mb-2">
                AI Consistency Coach 24/7
              </h3>
              <p className="text-xs sm:text-sm text-slate-600 dark:text-slate-400 leading-relaxed">
                Dapatkan saran personal, evaluasi hambatan rutinitas, strategi penumpukan kebiasaan (*habit stacking*), serta obrolan interaktif bersama AI Coach.
              </p>
            </div>

            {/* Feature 5: Gamifikasi Level & XP */}
            <div className="p-6 rounded-3xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 shadow-sm hover:shadow-md transition-all">
              <div className="w-12 h-12 rounded-2xl bg-rose-50 dark:bg-rose-950 text-rose-600 dark:text-rose-400 flex items-center justify-center mb-4">
                <Trophy className="w-6 h-6" />
              </div>
              <h3 className="text-lg font-bold text-slate-900 dark:text-white mb-2">
                Level XP & Gamifikasi
              </h3>
              <p className="text-xs sm:text-sm text-slate-600 dark:text-slate-400 leading-relaxed">
                Ubah produktivitas menjadi permainan menyenangkan. Dapatkan XP dari setiap tugas selesai, naikkan level profil, dan buka lencana prestasi.
              </p>
            </div>

            {/* Feature 6: Analisis Visual & Ekspor Data */}
            <div className="p-6 rounded-3xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 shadow-sm hover:shadow-md transition-all">
              <div className="w-12 h-12 rounded-2xl bg-emerald-50 dark:bg-emerald-950 text-emerald-600 dark:text-emerald-400 flex items-center justify-center mb-4">
                <CheckSquare className="w-6 h-6" />
              </div>
              <h3 className="text-lg font-bold text-slate-900 dark:text-white mb-2">
                Analitik Konsistensi & Riwayat
              </h3>
              <p className="text-xs sm:text-sm text-slate-600 dark:text-slate-400 leading-relaxed">
                Pantau grafik penyelesaian mingguan, total menit fokus, distribusi kategori, serta kendali penuh untuk mencadangkan data Anda.
              </p>
            </div>

          </div>
        </div>
      </section>

      {/* 4. WORKFLOW SECTION ("Cara Kerja 3 Langkah") */}
      <section id="cara-kerja" className="py-16 sm:py-24">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center max-w-2xl mx-auto mb-14">
            <span className="text-xs font-extrabold uppercase tracking-widest text-indigo-600 dark:text-indigo-400">
              Alur Kerja Sederhana
            </span>
            <h2 className="text-2xl sm:text-4xl font-black text-slate-900 dark:text-white mt-2 tracking-tight">
              3 Langkah Mudah Membangun Rutinitas Konsisten
            </h2>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-8 relative">
            {/* Step 1 */}
            <div className="p-6 rounded-3xl bg-slate-50 dark:bg-slate-900/70 border border-slate-200 dark:border-slate-800 relative">
              <div className="w-10 h-10 rounded-xl bg-indigo-600 text-white font-extrabold flex items-center justify-center mb-4 text-sm shadow-md shadow-indigo-500/20">
                1
              </div>
              <h4 className="text-base font-bold text-slate-900 dark:text-white mb-2">
                Tentukan Target & Kebiasaan
              </h4>
              <p className="text-xs sm:text-sm text-slate-600 dark:text-slate-400 leading-relaxed">
                Daftarkan kebiasaan harian Anda atau biarkan AI Coach merekomendasikan tumpukan kebiasaan (*habit stack*) yang tepat sesuai tujuan hidup Anda.
              </p>
            </div>

            {/* Step 2 */}
            <div className="p-6 rounded-3xl bg-slate-50 dark:bg-slate-900/70 border border-slate-200 dark:border-slate-800 relative">
              <div className="w-10 h-10 rounded-xl bg-sky-600 text-white font-extrabold flex items-center justify-center mb-4 text-sm shadow-md shadow-sky-500/20">
                2
              </div>
              <h4 className="text-base font-bold text-slate-900 dark:text-white mb-2">
                Fokus Eksekusi dengan Pomodoro
              </h4>
              <p className="text-xs sm:text-sm text-slate-600 dark:text-slate-400 leading-relaxed">
                Nyalakan timer Deep Focus dan aktifkan audio ambient santai untuk menyingkirkan distraksi saat menyelesaikan setiap tugas subtugas.
              </p>
            </div>

            {/* Step 3 */}
            <div className="p-6 rounded-3xl bg-slate-50 dark:bg-slate-900/70 border border-slate-200 dark:border-slate-800 relative">
              <div className="w-10 h-10 rounded-xl bg-emerald-600 text-white font-extrabold flex items-center justify-center mb-4 text-sm shadow-md shadow-emerald-500/20">
                3
              </div>
              <h4 className="text-base font-bold text-slate-900 dark:text-white mb-2">
                Pertahankan Streak & Raih Level Baru
              </h4>
              <p className="text-xs sm:text-sm text-slate-600 dark:text-slate-400 leading-relaxed">
                Centang kemajuan harian Anda, raih poin XP, dan saksikan konsistensi Anda bertumbuh menjadi identitas pemenang.
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* 5. FAQ SECTION */}
      <section id="faq" className="py-16 sm:py-24 bg-slate-50 dark:bg-slate-900/40 border-t border-slate-200 dark:border-slate-800">
        <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center mb-12">
            <span className="text-xs font-extrabold uppercase tracking-widest text-indigo-600 dark:text-indigo-400">
              Tanya Jawab
            </span>
            <h2 className="text-2xl sm:text-3xl font-black text-slate-900 dark:text-white mt-2 tracking-tight">
              Pertanyaan yang Sering Diajukan
            </h2>
          </div>

          <div className="space-y-3">
            {faqs.map((faq, idx) => {
              const isOpen = openFaqIndex === idx;
              return (
                <div
                  key={faq.q}
                  className="rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 overflow-hidden transition-all shadow-xs"
                >
                  <button
                    type="button"
                    onClick={() => setOpenFaqIndex(isOpen ? null : idx)}
                    className="w-full p-4 sm:p-5 text-left flex items-center justify-between gap-4 font-bold text-sm sm:text-base text-slate-900 dark:text-slate-100 hover:text-indigo-600 dark:hover:text-indigo-400 transition-colors cursor-pointer"
                  >
                    <span>{faq.q}</span>
                    {isOpen ? <ChevronUp className="w-4 h-4 shrink-0 text-indigo-600" /> : <ChevronDown className="w-4 h-4 shrink-0 text-slate-400" />}
                  </button>
                  {isOpen && (
                    <div className="px-4 pb-4 sm:px-5 sm:pb-5 text-xs sm:text-sm text-slate-600 dark:text-slate-400 leading-relaxed border-t border-slate-100 dark:border-slate-800/80 pt-3">
                      {faq.a}
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        </div>
      </section>

      {/* 6. CALL TO ACTION BANNER */}
      <section className="py-16 sm:py-20">
        <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="p-8 sm:p-12 rounded-3xl bg-gradient-to-tr from-indigo-900 via-indigo-800 to-indigo-950 text-white text-center shadow-2xl relative overflow-hidden">
            <div className="relative z-10 max-w-2xl mx-auto space-y-4">
              <h2 className="text-2xl sm:text-4xl font-black tracking-tight">
                Siap Menjadi Versi Terbaik Diri Anda?
              </h2>
              <p className="text-xs sm:text-sm text-indigo-200 leading-relaxed">
                Bergabunglah dan mulai rancang kebiasaan produktif Anda hari ini secara gratis.
              </p>
              <div className="pt-2 flex flex-col sm:flex-row items-center justify-center gap-3">
                <button
                  type="button"
                  onClick={() => onOpenAuth('register')}
                  className="w-full sm:w-auto py-3.5 px-6 rounded-2xl bg-white text-indigo-900 font-extrabold text-sm shadow-md hover:bg-indigo-50 transition-all hover:scale-105 cursor-pointer flex items-center justify-center gap-2"
                >
                  <span>Daftar Akun Baru (Gratis)</span>
                  <ArrowRight className="w-4 h-4" />
                </button>
                <button
                  type="button"
                  onClick={onLaunchGuest}
                  className="w-full sm:w-auto py-3.5 px-6 rounded-2xl bg-indigo-700/60 hover:bg-indigo-700 text-white font-bold text-sm border border-indigo-400/40 transition-all cursor-pointer flex items-center justify-center gap-2"
                >
                  <Zap className="w-4 h-4 text-amber-300 fill-current" />
                  <span>Coba Demo Instan</span>
                </button>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* 7. FOOTER */}
      <footer className="py-8 border-t border-slate-200 dark:border-slate-800 text-xs text-slate-500 dark:text-slate-400">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 flex flex-col sm:flex-row items-center justify-between gap-4">
          <div className="flex items-center gap-2 font-bold text-slate-800 dark:text-slate-200">
            <Sparkles className="w-4 h-4 text-indigo-500" />
            <span>HabitMaster & Smart Planner</span>
          </div>
          <p>© {new Date().getFullYear()} HabitMaster. Dibuat untuk konsistensi & produktivitas maksimal.</p>
        </div>
      </footer>

    </div>
  );
};
