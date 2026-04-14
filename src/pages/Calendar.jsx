import React, { useState } from 'react';
import { motion } from 'framer-motion';
import {
  format, startOfMonth, endOfMonth, eachDayOfInterval,
  startOfWeek, endOfWeek, isSameMonth, isToday, addMonths, subMonths
} from 'date-fns';
import { ChevronLeft, ChevronRight } from 'lucide-react';
import { useHabits } from '../context/HabitContext';

function getDayData(tables, dateStr) {
  let completed = 0, total = 0;
  tables.forEach(t => {
    (t.habits || []).forEach(h => {
      total++;
      if (h.data?.[dateStr]) completed++;
    });
  });
  return { completed, total, rate: total > 0 ? Math.round((completed / total) * 100) : -1 };
}

export default function CalendarPage() {
  const { tables } = useHabits();
  const [currentMonth, setCurrentMonth] = useState(new Date());

  const monthStart = startOfMonth(currentMonth);
  const monthEnd = endOfMonth(currentMonth);
  const calStart = startOfWeek(monthStart, { weekStartsOn: 1 });
  const calEnd = endOfWeek(monthEnd, { weekStartsOn: 1 });
  const days = eachDayOfInterval({ start: calStart, end: calEnd });
  const weekLabels = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'];

  const [selectedDay, setSelectedDay] = useState(null);
  const selectedDateStr = selectedDay ? format(selectedDay, 'yyyy-MM-dd') : null;

  return (
    <div className="p-6 space-y-6 animate-fade-in">
      <div>
        <h1 className="text-xl font-bold" style={{ color: 'var(--text)' }}>Calendar</h1>
        <p className="text-sm" style={{ color: 'var(--text-secondary)' }}>View your habit history month by month</p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Full Calendar */}
        <div className="lg:col-span-2 card p-6" style={{ background: 'var(--surface)' }}>
          {/* Header */}
          <div className="flex items-center justify-between mb-6">
            <h2 className="text-lg font-bold" style={{ color: 'var(--text)' }}>
              {format(currentMonth, 'MMMM yyyy')}
            </h2>
            <div className="flex gap-2">
              <motion.button
                id="cal-page-prev"
                whileHover={{ scale: 1.1 }}
                whileTap={{ scale: 0.9 }}
                onClick={() => setCurrentMonth(m => subMonths(m, 1))}
                className="w-8 h-8 rounded-xl flex items-center justify-center border"
                style={{ borderColor: 'var(--border)', color: 'var(--text-secondary)', background: 'var(--bg)' }}
              >
                <ChevronLeft size={16} />
              </motion.button>
              <motion.button
                id="cal-page-today"
                whileHover={{ scale: 1.05 }}
                onClick={() => setCurrentMonth(new Date())}
                className="px-3 py-1 rounded-xl text-xs font-semibold border"
                style={{ borderColor: 'var(--border)', color: 'var(--text-secondary)', background: 'var(--bg)' }}
              >
                Today
              </motion.button>
              <motion.button
                id="cal-page-next"
                whileHover={{ scale: 1.1 }}
                whileTap={{ scale: 0.9 }}
                onClick={() => setCurrentMonth(m => addMonths(m, 1))}
                className="w-8 h-8 rounded-xl flex items-center justify-center border"
                style={{ borderColor: 'var(--border)', color: 'var(--text-secondary)', background: 'var(--bg)' }}
              >
                <ChevronRight size={16} />
              </motion.button>
            </div>
          </div>

          {/* Week Labels */}
          <div className="grid grid-cols-7 mb-2">
            {weekLabels.map(l => (
              <div key={l} className="text-center text-xs font-semibold py-2" style={{ color: 'var(--text-muted)' }}>{l}</div>
            ))}
          </div>

          {/* Days */}
          <div className="grid grid-cols-7 gap-1">
            {days.map(day => {
              const dateStr = format(day, 'yyyy-MM-dd');
              const inMonth = isSameMonth(day, currentMonth);
              const today = isToday(day);
              const { completed, total, rate } = getDayData(tables, dateStr);
              const isSelected = selectedDateStr === dateStr;

              return (
                <motion.button
                  key={dateStr}
                  whileHover={{ scale: 1.05 }}
                  whileTap={{ scale: 0.95 }}
                  onClick={() => setSelectedDay(day)}
                  className="relative flex flex-col items-center justify-center rounded-xl p-1 transition-all"
                  style={{
                    height: 56,
                    opacity: inMonth ? 1 : 0.3,
                    background: today
                      ? 'linear-gradient(135deg, #6c63ff, #a78bfa)'
                      : isSelected
                        ? 'rgba(108,99,255,0.12)'
                        : inMonth && rate >= 0
                          ? rate >= 75 ? 'rgba(22,163,74,0.1)'
                          : rate >= 40 ? 'rgba(245,158,11,0.1)'
                          : 'rgba(239,68,68,0.08)'
                        : 'transparent',
                    border: isSelected ? '2px solid #6c63ff' : '2px solid transparent'
                  }}
                >
                  <span className="text-sm font-semibold" style={{ color: today ? 'white' : 'var(--text)' }}>
                    {format(day, 'd')}
                  </span>
                  {rate >= 0 && (
                    <span className="text-xs font-medium" style={{ color: today ? 'rgba(255,255,255,0.8)' : rate >= 75 ? '#16a34a' : rate >= 40 ? '#f59e0b' : '#ef4444' }}>
                      {rate}%
                    </span>
                  )}
                </motion.button>
              );
            })}
          </div>

          {/* Legend */}
          <div className="flex items-center gap-4 mt-4 pt-4 border-t" style={{ borderColor: 'var(--border)' }}>
            {[
              { color: '#16a34a', label: '≥ 75% complete' },
              { color: '#f59e0b', label: '40–74%' },
              { color: '#ef4444', label: '< 40%' },
            ].map(({ color, label }) => (
              <div key={label} className="flex items-center gap-1.5">
                <div className="w-3 h-3 rounded-full" style={{ background: color }} />
                <span className="text-xs" style={{ color: 'var(--text-muted)' }}>{label}</span>
              </div>
            ))}
          </div>
        </div>

        {/* Selected Day Detail */}
        <div className="card p-5" style={{ background: 'var(--surface)' }}>
          <h3 className="text-sm font-bold mb-4" style={{ color: 'var(--text)' }}>
            {selectedDay ? format(selectedDay, 'EEEE, MMM d') : 'Select a day'}
          </h3>
          {!selectedDay && (
            <p className="text-sm" style={{ color: 'var(--text-muted)' }}>Click on a date to see habit details.</p>
          )}
          {selectedDay && (() => {
            const dateStr = format(selectedDay, 'yyyy-MM-dd');
            const allHabits = tables.flatMap(t => (t.habits || []).map(h => ({ ...h, tableName: t.name })));
            return (
              <div className="space-y-2">
                {allHabits.length === 0 && (
                  <p className="text-sm" style={{ color: 'var(--text-muted)' }}>No habits to show.</p>
                )}
                {allHabits.map(h => {
                  const done = h.data?.[dateStr] === true;
                  return (
                    <div
                      key={h.id}
                      className="flex items-center gap-3 p-3 rounded-xl"
                      style={{ background: done ? 'rgba(22,163,74,0.08)' : 'var(--bg)' }}
                    >
                      <span className="text-lg">{h.emoji}</span>
                      <div className="flex-1 min-w-0">
                        <p className="text-sm font-medium truncate" style={{ color: 'var(--text)', textDecoration: done ? 'line-through' : 'none', opacity: done ? 0.6 : 1 }}>
                          {h.name}
                        </p>
                        <p className="text-xs" style={{ color: 'var(--text-muted)' }}>{h.tableName}</p>
                      </div>
                      <span>{done ? '✅' : '⬜'}</span>
                    </div>
                  );
                })}
              </div>
            );
          })()}
        </div>
      </div>
    </div>
  );
}
