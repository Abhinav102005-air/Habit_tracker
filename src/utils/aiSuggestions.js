import { format, subDays, startOfDay } from 'date-fns';

/**
 * Scan habits for missed-day patterns and return AI-like suggestions
 * @param {Array} tables - array of habit tables
 * @returns {Array} suggestions
 */
export function getAISuggestions(tables) {
  const suggestions = [];
  const today = startOfDay(new Date());

  if (!tables || tables.length === 0) {
    suggestions.push({
      type: 'info',
      emoji: '🚀',
      message: 'Create your first habit table to start tracking!'
    });
    return suggestions;
  }

  tables.forEach(table => {
    if (!table.habits) return;

    table.habits.forEach(habit => {
      if (!habit.data) return;

      // Check for consecutive missed days
      let missedCount = 0;
      for (let i = 1; i <= 7; i++) {
        const key = format(subDays(today, i), 'yyyy-MM-dd');
        if (habit.data[key] === false || (habit.data[key] === undefined && i <= 3)) {
          missedCount++;
        } else {
          break;
        }
      }

      if (missedCount >= 3) {
        suggestions.push({
          type: 'warning',
          emoji: '⚠️',
          message: `You missed "${habit.name}" ${missedCount} days in a row. Try starting small!`
        });
      }

      // Check for great streaks
      let streakCount = 0;
      for (let i = 0; i < 7; i++) {
        const key = format(subDays(today, i), 'yyyy-MM-dd');
        if (habit.data[key] === true) {
          streakCount++;
        } else {
          break;
        }
      }

      if (streakCount >= 7) {
        suggestions.push({
          type: 'success',
          emoji: '🔥',
          message: `Amazing! ${streakCount}-day streak on "${habit.name}". Keep it up!`
        });
      }

      // Check completion rate
      const entries = Object.values(habit.data);
      const completed = entries.filter(Boolean).length;
      const rate = entries.length > 0 ? (completed / entries.length) * 100 : 0;

      if (rate >= 90 && entries.length >= 7) {
        suggestions.push({
          type: 'success',
          emoji: '⭐',
          message: `"${habit.name}" has a ${Math.round(rate)}% completion rate. Outstanding!`
        });
      } else if (rate < 30 && entries.length >= 5) {
        suggestions.push({
          type: 'warning',
          emoji: '💡',
          message: `"${habit.name}" is at ${Math.round(rate)}%. Consider simplifying it or setting a reminder.`
        });
      }
    });
  });

  if (suggestions.length === 0) {
    suggestions.push({
      type: 'info',
      emoji: '✨',
      message: 'You\'re doing great! Keep tracking your habits consistently.'
    });
  }

  return suggestions.slice(0, 5); // Limit to 5 suggestions
}
