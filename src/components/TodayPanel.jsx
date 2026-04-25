import React from 'react';
import { motion } from 'framer-motion';
import { CheckCircle2, Circle } from 'lucide-react';
import { useHabits } from '../context/HabitContext';
import { todayKey } from '../utils/habitUtils';
import toast from 'react-hot-toast';

export default function TodayPanel() {
  const { tables, toggleHabitDay } = useHabits();
  const today = todayKey();

  // Flatten all habits across all tables
  const allHabits = (tables || []).flatMap(t =>
    (t.habits || []).map(h => ({ ...h, tableId: t.id, tableName: t.name }))
  );

  const completed = allHabits.filter(h => h.data?.[today] === true).length;
  const total = allHabits.length;
  const pct = total > 0 ? Math.round((completed / total) * 100) : 0;

  const handleToggle = async (habit) => {
    try {
      await toggleHabitDay(habit.tableId, habit.id, today);
    } catch {
      toast.error('Failed to update');
    }
  };

  return (
    <div
      className="w-full min-w-0 rounded-2xl p-4 md:p-6"
      style={{ background: 'var(--surface)', border: '1px solid var(--border)' }}
    >
      <div className="flex items-center justify-between mb-4">
        <h3 className="text-sm font-bold" style={{ color: 'var(--text)' }}>Today's Habits</h3>
        <span className="text-xs font-medium px-2.5 py-1 rounded-full" style={{ background: 'rgba(108,99,255,0.1)', color: '#6c63ff' }}>
          {completed}/{total}
        </span>
      </div>

      {/* Overall progress */}
      <div className="mb-4">
        <div className="flex justify-between items-center mb-1.5">
          <span className="text-xs" style={{ color: 'var(--text-muted)' }}>Overall Progress</span>
          <span className="text-xs font-bold" style={{ color: '#6c63ff' }}>{pct}%</span>
        </div>
        <div className="h-2 rounded-full overflow-hidden" style={{ background: 'var(--border)' }}>
          <motion.div
            initial={{ width: 0 }}
            animate={{ width: `${pct}%` }}
            transition={{ duration: 1, ease: 'easeOut' }}
            className="h-full rounded-full"
            style={{ background: 'linear-gradient(90deg, #6c63ff, #a78bfa)' }}
          />
        </div>
      </div>

      {/* Habit list */}
      <div className="space-y-2 max-h-72 overflow-y-auto pr-1">
        {allHabits.length === 0 ? (
          <p className="text-sm text-center py-4" style={{ color: 'var(--text-muted)' }}>
            No habits yet. Create a table to get started!
          </p>
        ) : (
          allHabits.map((habit, i) => {
            const done = habit.data?.[today] === true;
            return (
              <motion.div
                key={habit.id}
                initial={{ opacity: 0, x: -8 }}
                animate={{ opacity: 1, x: 0 }}
                transition={{ delay: i * 0.04 }}
                className="flex items-center gap-3 p-2.5 rounded-xl transition-all cursor-pointer"
                style={{ background: done ? 'rgba(108,99,255,0.06)' : 'var(--bg)' }}
                onClick={() => handleToggle(habit)}
              >
                <motion.div whileTap={{ scale: 0.8 }}>
                  {done
                    ? <CheckCircle2 size={20} color="#6c63ff" />
                    : <Circle size={20} color="var(--text-muted)" />
                  }
                </motion.div>
                <span className="text-base">{habit.emoji}</span>
                <div className="flex-1 min-w-0">
                  <p
                    className="text-sm font-medium truncate"
                    style={{
                      color: done ? 'var(--text-muted)' : 'var(--text)',
                      textDecoration: done ? 'line-through' : 'none'
                    }}
                  >
                    {habit.name}
                  </p>
                  <p className="text-xs" style={{ color: 'var(--text-muted)' }}>{habit.tableName}</p>
                </div>
              </motion.div>
            );
          })
        )}
      </div>

      {/* Completion message */}
      {total > 0 && completed === total && (
        <motion.div
          initial={{ opacity: 0, scale: 0.9 }}
          animate={{ opacity: 1, scale: 1 }}
          className="mt-4 p-3 rounded-xl text-center text-sm font-semibold"
          style={{ background: 'rgba(22,163,74,0.1)', color: '#16a34a' }}
        >
          🎉 All habits completed today!
        </motion.div>
      )}
    </div>
  );
}
