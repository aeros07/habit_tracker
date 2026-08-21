export function getTodayString(): string {
  const d = new Date();
  const year = d.getFullYear();
  const month = String(d.getMonth() + 1).padStart(2, '0');
  const day = String(d.getDate()).padStart(2, '0');
  return `${year}-${month}-${day}`;
}

export function formatDateIndo(dateStr: string): string {
  try {
    const parts = dateStr.split('-');
    if (parts.length !== 3) return dateStr;
    const date = new Date(Number(parts[0]), Number(parts[1]) - 1, Number(parts[2]));
    return date.toLocaleDateString('id-ID', {
      weekday: 'long',
      day: 'numeric',
      month: 'short',
      year: 'numeric'
    });
  } catch {
    return dateStr;
  }
}

export function getShortDayNameIndo(dayIndex: number): string {
  // 0 is Sunday, 1 is Monday...
  const days = ['Min', 'Sen', 'Sel', 'Rab', 'Kam', 'Jum', 'Sab'];
  return days[dayIndex % 7];
}

export function getCurrentWeekDates(): { dateStr: string; dayName: string; isToday: boolean; isFuture: boolean; dayNumber: number }[] {
  const today = new Date();
  const currentDayOfWeek = today.getDay(); // 0 is Sunday
  // Adjust so Monday is first (0) and Sunday is last (6)
  const mondayOffset = currentDayOfWeek === 0 ? -6 : 1 - currentDayOfWeek;
  
  const monday = new Date(today);
  monday.setDate(today.getDate() + mondayOffset);

  const todayStr = getTodayString();
  const week = [];
  for (let i = 0; i < 7; i++) {
    const d = new Date(monday);
    d.setDate(monday.getDate() + i);
    const year = d.getFullYear();
    const month = String(d.getMonth() + 1).padStart(2, '0');
    const day = String(d.getDate()).padStart(2, '0');
    const dateStr = `${year}-${month}-${day}`;
    
    const dayNames = ['Sen', 'Sel', 'Rab', 'Kam', 'Jum', 'Sab', 'Min'];
    week.push({
      dateStr,
      dayName: dayNames[i],
      isToday: dateStr === todayStr,
      isFuture: dateStr > todayStr,
      dayNumber: d.getDate()
    });
  }
  return week;
}

export function getPast30Days(): string[] {
  const dates: string[] = [];
  const today = new Date();
  for (let i = 29; i >= 0; i--) {
    const d = new Date();
    d.setDate(today.getDate() - i);
    const year = d.getFullYear();
    const month = String(d.getMonth() + 1).padStart(2, '0');
    const day = String(d.getDate()).padStart(2, '0');
    dates.push(`${year}-${month}-${day}`);
  }
  return dates;
}

export function calculateStreaks(completedDates: string[]): { currentStreak: number; bestStreak: number } {
  if (!completedDates || completedDates.length === 0) {
    return { currentStreak: 0, bestStreak: 0 };
  }

  const sortedDates = [...new Set(completedDates)].sort();
  const todayStr = getTodayString();

  // Check current streak backwards from today or yesterday
  let currentStreak = 0;
  const checkDate = new Date();
  
  const todayIncluded = sortedDates.includes(todayStr);
  if (!todayIncluded) {
    // If not done today, check if yesterday was done to keep streak alive
    checkDate.setDate(checkDate.getDate() - 1);
  }

  while (true) {
    const year = checkDate.getFullYear();
    const month = String(checkDate.getMonth() + 1).padStart(2, '0');
    const day = String(checkDate.getDate()).padStart(2, '0');
    const dateStr = `${year}-${month}-${day}`;

    if (sortedDates.includes(dateStr)) {
      currentStreak++;
      checkDate.setDate(checkDate.getDate() - 1);
    } else {
      break;
    }
  }

  // Calculate best consecutive streak
  let bestStreak = 0;
  let tempStreak = 0;
  let prevDate: Date | null = null;

  for (const dStr of sortedDates) {
    const parts = dStr.split('-');
    const currentDate = new Date(Number(parts[0]), Number(parts[1]) - 1, Number(parts[2]));
    
    if (prevDate) {
      const diffTime = currentDate.getTime() - prevDate.getTime();
      const diffDays = Math.round(diffTime / (1000 * 3600 * 24));
      if (diffDays === 1) {
        tempStreak++;
      } else {
        tempStreak = 1;
      }
    } else {
      tempStreak = 1;
    }

    if (tempStreak > bestStreak) {
      bestStreak = tempStreak;
    }
    prevDate = currentDate;
  }

  return {
    currentStreak,
    bestStreak: Math.max(bestStreak, currentStreak)
  };
}

export function calculateLevelData(xp: number): {
  level: number;
  currentLevelXp: number;
  nextLevelXp: number;
  progressPercent: number;
  title: string;
} {
  const xpPerLevel = 100;
  const level = Math.floor(xp / xpPerLevel) + 1;
  const currentLevelXp = xp % xpPerLevel;
  const nextLevelXp = xpPerLevel;
  const progressPercent = Math.min(100, Math.round((currentLevelXp / nextLevelXp) * 100));

  let title = 'Pemula Disiplin';
  if (level >= 10) title = 'Grandmaster Kebiasaan 👑';
  else if (level >= 7) title = 'Master Produktivitas ⚡';
  else if (level >= 5) title = 'Fokus Eksekutor 🎯';
  else if (level >= 3) title = 'Pejuang Konsistensi 🔥';
  else if (level >= 2) title = 'Pembangun Kebiasaan 🌱';

  return {
    level,
    currentLevelXp,
    nextLevelXp,
    progressPercent,
    title
  };
}
