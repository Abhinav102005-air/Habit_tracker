import { format, subDays, isAfter, isBefore, startOfDay, eachDayOfInterval } from 'date-fns';

/**
 * Get an array of date strings for the last N days
 */
export function getLastNDays(n) {
  const today = startOfDay(new Date());
  return eachDayOfInterval({
    start: subDays(today, n - 1),
    end: today
  }).map(d => format(d, 'yyyy-MM-dd'));
}

/**
 * Get day labels for the current week (Mon, Tue, ...)
 */
export function getWeekDays() {
  const days = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'];
  return days;
}

/**
 * Get the date key for today
 */
export function todayKey() {
  return format(new Date(), 'yyyy-MM-dd');
}

/**
 * Calculate completion rate for a habit
 * @param {Object} data - { "2025-04-01": true, "2025-04-02": false, ... }
 * @returns {number} percentage 0-100
 */
export function calcCompletionRate(data) {
  if (!data || Object.keys(data).length === 0) return 0;
  const entries = Object.values(data);
  const completed = entries.filter(Boolean).length;
  return Math.round((completed / entries.length) * 100);
}

/**
 * Calculate current streak (consecutive completed days ending today or yesterday)
 * @param {Object} data - { "2025-04-01": true, ... }
 * @returns {number} streak count
 */
export function calcStreak(data) {
  if (!data || Object.keys(data).length === 0) return 0;
  
  const today = startOfDay(new Date());
  let streak = 0;
  let checkDate = today;

  // If today isn't completed, start from yesterday
  const todayStr = format(today, 'yyyy-MM-dd');
  if (!data[todayStr]) {
    checkDate = subDays(today, 1);
  }

  for (let i = 0; i < 365; i++) {
    const key = format(subDays(checkDate, i), 'yyyy-MM-dd');
    if (data[key] === true) {
      streak++;
    } else {
      break;
    }
  }

  return streak;
}

/**
 * Calculate overall stats across all tables
 */
export function calcOverallStats(tables) {
  let totalHabits = 0;
  let totalCompleted = 0;
  let totalEntries = 0;
  let maxStreak = 0;
  let todayCompleted = 0;
  let todayTotal = 0;
  const today = todayKey();

  if (!tables || tables.length === 0) {
    return { totalHabits: 0, completionRate: 0, currentStreak: 0, todayCompleted: 0, todayTotal: 0 };
  }

  tables.forEach(table => {
    if (!table.habits) return;
    table.habits.forEach(habit => {
      totalHabits++;
      todayTotal++;
      
      if (habit.data) {
        const values = Object.values(habit.data);
        totalEntries += values.length;
        totalCompleted += values.filter(Boolean).length;
        
        const streak = calcStreak(habit.data);
        if (streak > maxStreak) maxStreak = streak;

        if (habit.data[today]) {
          todayCompleted++;
        }
      }
    });
  });

  const completionRate = totalEntries > 0 ? Math.round((totalCompleted / totalEntries) * 100) : 0;

  return {
    totalHabits,
    completionRate,
    currentStreak: maxStreak,
    todayCompleted,
    todayTotal
  };
}

/**
 * Generate weekly chart data from tables
 */
export function getWeeklyChartData(tables) {
  const days = getLastNDays(7);
  
  return days.map(day => {
    let completed = 0;
    let total = 0;

    if (tables) {
      tables.forEach(table => {
        if (table.habits) {
          table.habits.forEach(habit => {
            total++;
            if (habit.data && habit.data[day]) {
              completed++;
            }
          });
        }
      });
    }

    return {
      date: format(new Date(day), 'EEE'),
      fullDate: day,
      completed,
      total,
      rate: total > 0 ? Math.round((completed / total) * 100) : 0
    };
  });
}

/**
 * Generate monthly chart data from tables
 */
export function getMonthlyChartData(tables) {
  const days = getLastNDays(30);
  
  return days.map(day => {
    let completed = 0;
    let total = 0;

    if (tables) {
      tables.forEach(table => {
        if (table.habits) {
          table.habits.forEach(habit => {
            total++;
            if (habit.data && habit.data[day]) {
              completed++;
            }
          });
        }
      });
    }

    return {
      date: format(new Date(day), 'dd'),
      fullDate: day,
      completed,
      total,
      rate: total > 0 ? Math.round((completed / total) * 100) : 0
    };
  });
}

/**
 * Export tables data as CSV
 */
export function exportCSV(tables) {
  if (!tables || tables.length === 0) return;

  let csv = 'Table,Habit,Date,Completed\n';
  
  tables.forEach(table => {
    if (table.habits) {
      table.habits.forEach(habit => {
        if (habit.data) {
          Object.entries(habit.data).forEach(([date, completed]) => {
            csv += `"${table.name}","${habit.name}","${date}","${completed ? 'Yes' : 'No'}"\n`;
          });
        }
      });
    }
  });

  const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.href = url;
  link.download = `habitflow-export-${format(new Date(), 'yyyy-MM-dd')}.csv`;
  link.click();
  URL.revokeObjectURL(url);
}
