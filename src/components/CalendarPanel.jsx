import React, { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import {
  format, startOfMonth, endOfMonth, eachDayOfInterval,
  startOfWeek, endOfWeek, isSameMonth, isToday, parseISO
} from 'date-fns';
import { ChevronLeft, ChevronRight } from 'lucide-react';
import { useHabits } from '../context/HabitContext';

function getDayCompletionRate(tables, dateStr) {
  let completed = 0, total = 0;
  tables.forEach(t => {
    (t.habits || []).forEach(h => {
      total++;
      if (h.data?.[dateStr]) completed++;
    });
  });
  return total > 0 ? Math.round((completed / total) * 100) : -1;
}

function RateIndicator({ rate }) {
  if (rate < 0) return null;
  const color = rate >= 75 ? '#66bb6a' : rate >= 40 ? '#ffc107' : '#ef5350';
  return (
    <div
      className="absolute bottom-1 left-1/2 -translate-x-1/2 rounded-full"
      style={{ width: 5, height: 5, background: color }}
    />
  );
}

export default function CalendarPanel() {
  const { tables } = useHabits();
  const [currentMonth, setCurrentMonth] = useState(new Date());

  const monthStart = startOfMonth(currentMonth);
  const monthEnd = endOfMonth(currentMonth);
  const calStart = startOfWeek(monthStart, { weekStartsOn: 1 });
  const calEnd = endOfWeek(monthEnd, { weekStartsOn: 1 });
  const days = eachDayOfInterval({ start: calStart, end: calEnd });
  const weekLabels = ['Mo', 'Tu', 'We', 'Th', 'Fr', 'Sa', 'Su'];

  return (
    <div
      className="w-full min-w-0 rounded-2xl p-4 md:p-6 h-fit"
      style={{ background: '#fdfaf2', border: '1px solid #e0ddd6' }}
    >
      {/* Header */}
      <div className="flex items-center justify-between mb-4">
        <h3 className="text-sm font-bold" style={{ color: 'var(--text)' }}>
          {format(currentMonth, 'MMMM yyyy')}
        </h3>
        <div className="flex items-center gap-1">
          <motion.button
            whileHover={{ scale: 1.1 }}
            whileTap={{ scale: 0.9 }}
            id="cal-prev"
            onClick={() => setCurrentMonth(m => new Date(m.getFullYear(), m.getMonth() - 1, 1))}
            className="w-7 h-7 rounded-lg flex items-center justify-center"
            style={{ color: 'var(--text-secondary)', background: '#f0ede4' }}
          >
            <ChevronLeft size={14} />
          </motion.button>
          <motion.button
            whileHover={{ scale: 1.1 }}
            whileTap={{ scale: 0.9 }}
            id="cal-next"
            onClick={() => setCurrentMonth(m => new Date(m.getFullYear(), m.getMonth() + 1, 1))}
            className="w-7 h-7 rounded-lg flex items-center justify-center"
            style={{ color: 'var(--text-secondary)', background: '#f0ede4' }}
          >
            <ChevronRight size={14} />
          </motion.button>
        </div>
      </div>

      {/* Week Labels */}
      <div className="grid grid-cols-7 mb-1">
        {weekLabels.map(l => (
          <div key={l} className="text-center text-xs font-semibold py-1" style={{ color: 'var(--text-muted)' }}>
            {l}
          </div>
        ))}
      </div>

      {/* Days Grid */}
      <div className="grid grid-cols-7 gap-0.5">
        {days.map(day => {
          const dateStr = format(day, 'yyyy-MM-dd');
          const inMonth = isSameMonth(day, currentMonth);
          const today = isToday(day);
          const rate = getDayCompletionRate(tables, dateStr);

          return (
            <motion.div
              key={dateStr}
              whileHover={{ scale: 1.1 }}
              className="relative flex items-center justify-center rounded-lg text-xs font-medium cursor-default"
              style={{
                height: 32,
                color: today
                  ? '#ffffff'
                  : inMonth
                    ? 'var(--text)'
                    : 'var(--text-muted)',
                background: today
                  ? '#1a1a1a'
                  : inMonth && rate >= 0
                    ? rate >= 75
                      ? 'rgba(102,187,106,0.18)'
                      : rate >= 40
                        ? 'rgba(255,193,7,0.18)'
                        : 'rgba(239,83,80,0.08)'
                    : 'transparent',
                opacity: inMonth ? 1 : 0.35,
                fontWeight: today ? 700 : 500,
                borderRadius: '8px'
              }}
            >
              {format(day, 'd')}
              {!today && <RateIndicator rate={rate} />}
            </motion.div>
          );
        })}
      </div>

      {/* Legend */}
      <div className="flex items-center gap-3 mt-4 pt-3 border-t" style={{ borderColor: 'var(--border)' }}>
        {[
          { color: '#16a34a', label: '≥75%' },
          { color: '#f59e0b', label: '40-74%' },
          { color: '#ef4444', label: '<40%' },
        ].map(({ color, label }) => (
          <div key={label} className="flex items-center gap-1.5">
            <div className="w-2.5 h-2.5 rounded-full" style={{ background: color }} />
            <span className="text-xs" style={{ color: 'var(--text-muted)' }}>{label}</span>
          </div>
        ))}
      </div>
    </div>
  );
}
