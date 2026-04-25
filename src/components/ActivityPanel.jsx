import React from 'react';
import { motion } from 'framer-motion';
import { useHabits } from '../context/HabitContext';
import { todayKey } from '../utils/habitUtils';
import { format, subDays } from 'date-fns';
import { Activity } from 'lucide-react';

function getActivityHistory(tables, days = 7) {
  const result = [];
  for (let i = days - 1; i >= 0; i--) {
    const date = subDays(new Date(), i);
    const key = format(date, 'yyyy-MM-dd');
    let completed = 0, total = 0;
    tables.forEach(t =>
      (t.habits || []).forEach(h => {
        total++;
        if (h.data?.[key]) completed++;
      })
    );
    result.push({ key, label: format(date, 'EEE'), completed, total, pct: total > 0 ? Math.round((completed / total) * 100) : 0 });
  }
  return result;
}

const pillColors = [
  { bg: '#f5d97a', border: '#e8c84a', text: '#111111' },
  { bg: '#f5b8d0', border: '#e898bc', text: '#111111' },
  { bg: '#a8d5aa', border: '#80c083', text: '#111111' },
  { bg: '#a8ccee', border: '#7ab5e0', text: '#111111' },
  { bg: '#f5d97a', border: '#e8c84a', text: '#111111' },
  { bg: '#f5b8d0', border: '#e898bc', text: '#111111' },
];

export default function ActivityPanel() {
  const { tables } = useHabits();
  const today = todayKey();
  const history = getActivityHistory(tables, 7);

  // Build activity feed from today's completions
  const todayItems = (tables || []).flatMap(t =>
    (t.habits || [])
      .filter(h => h.data?.[today])
      .map(h => ({ name: h.name, emoji: h.emoji, table: t.name }))
  );

  return (
    <div
      className="w-full min-w-0 rounded-2xl overflow-hidden"
      style={{
        background: '#f5f0e1',
        border: '1px solid #c8c4bb',
        boxShadow: '0 2px 8px rgba(0,0,0,0.07)',
        height: '100%',
        display: 'flex',
        flexDirection: 'column',
      }}
    >
      {/* Header */}
      <div className="px-5 pt-5 pb-3 flex items-center gap-2">
        <div
          className="w-7 h-7 rounded-lg flex items-center justify-center"
          style={{ background: 'rgba(0,0,0,0.07)' }}
        >
          <Activity size={14} style={{ color: '#6c63ff' }} />
        </div>
        <h3 className="text-sm font-bold" style={{ color: 'var(--text)' }}>Weekly Activity</h3>
      </div>

      {/* Bar chart for week */}
      <div className="px-5 pb-4">
        <div className="flex items-end gap-1.5 h-16">
          {history.map((day, i) => {
            const isToday = day.key === today;
            const height = day.pct > 0 ? Math.max(8, (day.pct / 100) * 56) : 6;
            return (
              <div key={day.key} className="flex-1 flex flex-col items-center gap-1">
                <motion.div
                  initial={{ height: 0 }}
                  animate={{ height }}
                  transition={{ delay: i * 0.06, duration: 0.5, ease: 'easeOut' }}
                  className="w-full rounded-t-lg"
                  style={{
                    background: isToday
                      ? '#2a2a2a'
                      : day.pct >= 75
                        ? '#66bb6a'
                        : day.pct >= 40
                          ? '#ffc107'
                          : '#e0ddd6',
                    minHeight: 6
                  }}
                  title={`${day.label}: ${day.pct}%`}
                />
                <span className="text-xs font-medium" style={{ color: isToday ? '#111111' : 'var(--text-muted)', fontSize: '10px' }}>
                  {day.label}
                </span>
              </div>
            );
          })}
        </div>
      </div>

      {/* Divider */}
      <div style={{ borderTop: '1px solid var(--border)' }} />

      {/* Today's completed habits as pill cards */}
      <div className="px-5 py-4">
        <p className="text-xs font-bold uppercase tracking-widest mb-3" style={{ color: 'var(--text-muted)' }}>
          Completed Today
        </p>
        {todayItems.length === 0 ? (
          <p className="text-xs text-center py-3" style={{ color: 'var(--text-muted)' }}>
            No habits completed yet today 💪
          </p>
        ) : (
          <div className="space-y-2 max-h-48 overflow-y-auto pr-1">
            {todayItems.map((item, i) => {
              const c = pillColors[i % pillColors.length];
              return (
                <motion.div
                  key={i}
                  initial={{ opacity: 0, x: -8 }}
                  animate={{ opacity: 1, x: 0 }}
                  transition={{ delay: i * 0.05 }}
                  className="flex items-center gap-2.5 px-3 py-2 rounded-xl"
                  style={{ background: c.bg, border: `1px solid ${c.border}` }}
                >
                  <span className="text-base flex-shrink-0">{item.emoji}</span>
                  <div className="flex-1 min-w-0">
                    <p className="text-xs font-semibold truncate" style={{ color: c.text }}>{item.name}</p>
                    <p className="text-xs truncate" style={{ color: c.text, opacity: 0.7 }}>{item.table}</p>
                  </div>
                  <div
                    className="w-5 h-5 rounded-full flex items-center justify-center flex-shrink-0"
                    style={{ background: c.border }}
                  >
                    <span style={{ fontSize: 10, color: c.text }}>✓</span>
                  </div>
                </motion.div>
              );
            })}
          </div>
        )}
      </div>
    </div>
  );
}
