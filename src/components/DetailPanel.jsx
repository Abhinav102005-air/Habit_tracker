import React from 'react';
import { motion } from 'framer-motion';
import { Info, BarChart2, Star, TrendingUp } from 'lucide-react';
import { useHabits } from '../context/HabitContext';

// Simple helper to find item info
function getHabitDetails(tables, habitId) {
  for (const t of tables || []) {
    const found = (t.habits || []).find(h => h.id === habitId);
    if (found) return { ...found, category: t.name };
  }
  return null;
}

export default function DetailPanel({ activeItemId }) {
  const { tables } = useHabits();
  const habit = activeItemId ? getHabitDetails(tables, activeItemId) : null;

  return (
    <div className="card h-full flex flex-col min-h-[400px]">
      <div className="p-5 border-b" style={{ borderColor: 'var(--border)' }}>
        <h2 className="text-base font-bold flex items-center gap-2" style={{ color: 'var(--text)' }}>
          <Info size={18} style={{ color: 'var(--accent)' }} />
          Detail Overview
        </h2>
        <p className="text-xs mt-1" style={{ color: 'var(--text-muted)' }}>Insights for the selected item</p>
      </div>

      <div className="flex-1 p-5 flex flex-col relative overflow-hidden">
        {!habit ? (
          <div className="flex-1 flex flex-col items-center justify-center">
            <div className="w-16 h-16 rounded-2xl flex items-center justify-center mb-4" style={{ background: 'var(--bg)' }}>
              <BarChart2 size={24} style={{ color: 'var(--text-muted)' }} />
            </div>
            <p className="text-sm font-medium" style={{ color: 'var(--text-secondary)' }}>No item selected</p>
            <p className="text-xs mt-1" style={{ color: 'var(--text-muted)' }}>Select an item from the list on the left</p>
          </div>
        ) : (
          <motion.div
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            key={habit.id}
            className="flex-1"
          >
            {/* Header info */}
            <div className="flex items-start gap-4 mb-6">
              <div
                className="w-16 h-16 rounded-2xl flex items-center justify-center text-3xl shrink-0"
                style={{ background: 'var(--accent-glow)' }}
              >
                {habit.emoji}
              </div>
              <div className="flex-1 min-w-0 pt-1">
                <h3 className="text-xl font-bold truncate" style={{ color: 'var(--text)' }}>{habit.name}</h3>
                <span className="inline-block mt-1 px-3 py-1 text-xs font-semibold rounded-full truncate max-w-full" style={{ background: 'var(--bg)', color: 'var(--text-secondary)', border: '1px solid var(--border)' }}>
                  {habit.category}
                </span>
              </div>
            </div>

            {/* Abstract mock stats cards */}
            <div className="grid grid-cols-2 gap-4 mb-6">
              <div className="p-4 rounded-xl" style={{ background: '#a8d5aa', border: '1px solid #80c083' }}>
                <Star size={16} style={{ color: '#111111', marginBottom: '8px' }} />
                <p className="text-2xl font-bold" style={{ color: '#111111' }}>92%</p>
                <p className="text-xs" style={{ color: '#444444' }}>Completion Rate</p>
              </div>
              <div className="p-4 rounded-xl" style={{ background: '#a8ccee', border: '1px solid #7ab5e0' }}>
                <TrendingUp size={16} style={{ color: '#111111', marginBottom: '8px' }} />
                <p className="text-2xl font-bold" style={{ color: '#111111' }}>14 Days</p>
                <p className="text-xs" style={{ color: '#444444' }}>Best Streak</p>
              </div>
            </div>

            {/* Simulated Data graph placeholder */}
            <div className="mt-4">
              <p className="text-xs font-bold uppercase tracking-widest mb-3" style={{ color: 'var(--text-muted)' }}>
                Activity Graph
              </p>
              <div className="h-24 rounded-xl w-full flex items-end gap-2 px-4 pb-2" style={{ background: '#ede8d8', border: '1px solid #c8c4bb' }}>
                {[30, 50, 40, 70, 60, 90, 80].map((val, i) => (
                  <motion.div
                    key={i}
                    initial={{ height: 0 }}
                    animate={{ height: `${val}%` }}
                    transition={{ delay: i * 0.1, duration: 0.5 }}
                    className="flex-1 rounded-t-md"
                    style={{ background: '#2a2a2a', opacity: 0.25 + (i * 0.1) }}
                  />
                ))}
              </div>
            </div>

            {/* Abstract BG decorations */}
            <div className="absolute -bottom-10 -right-10 w-40 h-40 rounded-full opacity-10 pointer-events-none" style={{ background: 'var(--accent)', filter: 'blur(30px)' }} />
          </motion.div>
        )}
      </div>
    </div>
  );
}
