import React, { useMemo, useState } from 'react';
import { motion } from 'framer-motion';
import { ProgressChart, HabitBarChart, StreakChart } from '../components/Chart';
import { useHabits } from '../context/HabitContext';
import {
  getWeeklyChartData,
  getMonthlyChartData,
  calcCompletionRate,
  calcStreak,
  calcOverallStats
} from '../utils/habitUtils';

export default function Analytics() {
  const { tables } = useHabits();
  const [timeRange, setTimeRange] = useState('weekly');

  const stats = useMemo(() => calcOverallStats(tables), [tables]);
  const chartData = useMemo(
    () => timeRange === 'weekly' ? getWeeklyChartData(tables) : getMonthlyChartData(tables),
    [tables, timeRange]
  );

  // Per-habit breakdown
  const habitBreakdown = useMemo(() =>
    (tables || []).flatMap(t =>
      (t.habits || []).map(h => ({
        name: `${h.emoji} ${h.name}`,
        table: t.name,
        rate: calcCompletionRate(h.data),
        streak: calcStreak(h.data),
        total: Object.keys(h.data || {}).length,
        completed: Object.values(h.data || {}).filter(Boolean).length
      }))
    ).sort((a, b) => b.rate - a.rate),
    [tables]
  );

  return (
    <div className="p-6 space-y-6 animate-fade-in">
      <div>
        <h1 className="text-xl font-bold" style={{ color: 'var(--text)' }}>Analytics</h1>
        <p className="text-sm" style={{ color: 'var(--text-secondary)' }}>Deep dive into your habit performance</p>
      </div>

      {/* Summary cards */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
        {[
          { label: 'Total Habits', value: stats.totalHabits, emoji: '📋', color: 'var(--card-blue)' },
          { label: 'Avg Completion', value: `${stats.completionRate}%`, emoji: '🎯', color: 'var(--card-green)' },
          { label: 'Best Streak', value: `${stats.currentStreak}🔥`, emoji: '🔥', color: 'var(--card-yellow)' },
          { label: 'Tables', value: tables.length, emoji: '🗂️', color: 'var(--card-pink)' }
        ].map((c, i) => (
          <motion.div
            key={c.label}
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: i * 0.06 }}
            className="rounded-2xl p-4"
            style={{ background: c.color }}
          >
            <p className="text-2xl font-bold mb-1" style={{ color: 'var(--text)' }}>{c.value}</p>
            <p className="text-xs font-medium" style={{ color: 'var(--text-secondary)' }}>{c.label}</p>
          </motion.div>
        ))}
      </div>

      {/* Progress Chart */}
      <div className="card p-5" style={{ background: 'var(--surface)' }}>
        <div className="flex items-center justify-between mb-4">
          <h2 className="text-sm font-bold" style={{ color: 'var(--text)' }}>Completion Over Time</h2>
          <div className="flex border rounded-xl overflow-hidden text-xs font-medium" style={{ borderColor: 'var(--border)' }}>
            {['weekly', 'monthly'].map(m => (
              <button
                key={m}
                id={`analytics-${m}`}
                onClick={() => setTimeRange(m)}
                className="px-3 py-1.5 transition-all"
                style={{
                  background: timeRange === m ? '#6c63ff' : 'var(--bg)',
                  color: timeRange === m ? 'white' : 'var(--text-secondary)'
                }}
              >
                {m.charAt(0).toUpperCase() + m.slice(1)}
              </button>
            ))}
          </div>
        </div>
        <ProgressChart data={chartData} mode={timeRange} />
      </div>

      {/* Per-habit Bar Chart */}
      {habitBreakdown.length > 0 && (
        <div className="card p-5" style={{ background: 'var(--surface)' }}>
          <h2 className="text-sm font-bold mb-4" style={{ color: 'var(--text)' }}>Completion by Habit</h2>
          <HabitBarChart data={habitBreakdown} />
        </div>
      )}

      {/* Habit Leaderboard */}
      {habitBreakdown.length > 0 && (
        <div className="card p-5" style={{ background: 'var(--surface)' }}>
          <h2 className="text-sm font-bold mb-4" style={{ color: 'var(--text)' }}>Habit Rankings</h2>
          <div className="space-y-3">
            {habitBreakdown.map((h, i) => (
              <motion.div
                key={i}
                initial={{ opacity: 0, x: -8 }}
                animate={{ opacity: 1, x: 0 }}
                transition={{ delay: i * 0.04 }}
                className="flex items-center gap-4"
              >
                <span
                  className="w-7 h-7 rounded-full flex items-center justify-center text-xs font-bold flex-shrink-0"
                  style={{
                    background: i === 0 ? '#fbbf24' : i === 1 ? '#d1d5db' : i === 2 ? '#cd7c2f' : 'var(--bg)',
                    color: i < 3 ? 'white' : 'var(--text-muted)'
                  }}
                >
                  {i + 1}
                </span>
                <div className="flex-1 min-w-0">
                  <div className="flex items-center justify-between mb-1">
                    <span className="text-sm font-medium truncate" style={{ color: 'var(--text)' }}>{h.name}</span>
                    <span className="text-xs font-bold ml-3 flex-shrink-0" style={{ color: h.rate >= 70 ? '#16a34a' : h.rate >= 40 ? '#d97706' : '#dc2626' }}>
                      {h.rate}%
                    </span>
                  </div>
                  <div className="h-1.5 rounded-full overflow-hidden" style={{ background: 'var(--border)' }}>
                    <motion.div
                      initial={{ width: 0 }}
                      animate={{ width: `${h.rate}%` }}
                      transition={{ duration: 0.8, ease: 'easeOut', delay: i * 0.04 }}
                      className="h-full rounded-full"
                      style={{ background: h.rate >= 70 ? '#16a34a' : h.rate >= 40 ? '#d97706' : '#dc2626' }}
                    />
                  </div>
                </div>
                <span className="text-xs flex-shrink-0 font-medium" style={{ color: '#f59e0b' }}>
                  {h.streak > 0 ? `🔥 ${h.streak}` : '—'}
                </span>
              </motion.div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}
