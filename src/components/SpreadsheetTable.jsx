import React, { useMemo } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { format, subDays, addDays, startOfDay, isBefore, isEqual, parseISO } from 'date-fns';
import { Check } from 'lucide-react';
import { useHabits } from '../context/HabitContext';

// ─── Plant Growth Logic ───
function getPlantIcon(percent) {
  if (percent <= 0) return '⬜'; // Empty box for no progress (or could keep it as a blank seed)
  if (percent <= 20) return '🌱';
  if (percent <= 40) return '🌿';
  if (percent <= 60) return '🌾';
  if (percent <= 80) return '🌻';
  return '🌳';
}

function getRolling28Days() {
  const today = startOfDay(new Date());
  const days = [];
  // 14 days in the past, today (0), 13 days in future -> 28 total
  for (let i = -14; i <= 13; i++) {
    const d = i < 0 ? subDays(today, Math.abs(i)) : addDays(today, i);
    days.push(format(d, 'yyyy-MM-dd'));
  }
  return { days, todayStr: format(today, 'yyyy-MM-dd') };
}

export default function SpreadsheetTable() {
  const { tables, toggleHabitDay } = useHabits();

  // Flatten habits
  const habits = useMemo(() => {
    return (tables || []).flatMap(t =>
      (t.habits || []).map(h => ({
        ...h,
        tableId: t.id,
        category: t.name,
      }))
    );
  }, [tables]);

  // Generate date rolling window
  const { days: flatDays, todayStr } = useMemo(() => getRolling28Days(), []);
  const todayDate = parseISO(todayStr);

  if (!habits || habits.length === 0) return null;

  return (
    <div style={{
      background: '#f5f0e1',
      border: '1px solid #c8c4bb',
      borderRadius: '20px',
      boxShadow: '0 2px 8px rgba(0,0,0,0.07)',
      padding: '24px',
      width: '100%',
      // Horizontal scroll
      overflowX: 'auto',
    }}>
      
      {/* ─── Header ─── */}
      <div style={{ marginBottom: '20px' }}>
        <h2 style={{ fontSize: '18px', fontWeight: 700, color: '#111111', margin: 0 }}>
          Spreadsheet Tracker
        </h2>
        <p style={{ fontSize: '13px', color: '#666666', margin: '4px 0 0' }}>
          Daily progress tracking — Past days are locked
        </p>
      </div>

      <div style={{ minWidth: '950px' }}>
        <table style={{ width: '100%', borderCollapse: 'collapse', tableLayout: 'fixed' }}>
          
          {/* ─── Day Labels Header ─── */}
          <thead>
            <tr>
              <th style={{ width: '180px', textAlign: 'left', padding: '12px', color: '#555555', fontSize: '12px', fontWeight: 600, borderBottom: '1px solid #e0ddd6' }}>
                Habit
              </th>
              {flatDays.map((dayStr) => {
                const dayDate = parseISO(dayStr);
                const isPast = isBefore(dayDate, todayDate);
                const isToday = isEqual(dayDate, todayDate);

                return (
                  <th key={dayStr} style={{
                    padding: '8px',
                    textAlign: 'center',
                    fontSize: '11px',
                    fontWeight: 600,
                    color: isToday ? '#111111' : '#888888',
                    borderBottom: '1px solid #e0ddd6',
                    background: isToday ? 'rgba(255, 235, 133, 0.35)' : 'transparent',
                    borderTop: isToday ? '2px solid #e8c84a' : 'none',
                    borderLeft: '1px solid #e0ddd6',
                    borderRight: isToday ? '1px solid #e0ddd6' : 'none',
                    opacity: isPast ? 0.6 : 1,
                  }}>
                    <div style={{ display: 'flex', flexDirection: 'column', gap: '2px', position: 'relative' }}>
                      {isToday && (
                        <span style={{ position: 'absolute', top: '-24px', left: '50%', transform: 'translateX(-50%)', background: '#e8c84a', color: '#1111', fontSize: '9px', padding: '2px 6px', borderRadius: '4px', whiteSpace: 'nowrap' }}>
                          TODAY
                        </span>
                      )}
                      <span>{format(dayDate, 'EE')}</span>
                      <span style={{ fontSize: '10px', fontWeight: isToday ? 700 : 400 }}>{format(dayDate, 'dd')}</span>
                    </div>
                  </th>
                );
              })}
            </tr>
          </thead>

          {/* ─── Rows (Habits) ─── */}
          <tbody>
            {habits.map((habit) => (
              <tr key={habit.id} style={{ borderBottom: '1px solid #e0ddd6' }}>
                {/* Habit Name Cell */}
                <td style={{ padding: '12px', verticalAlign: 'middle' }}>
                  <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                    <div style={{
                      width: '28px', height: '28px', borderRadius: '8px',
                      background: '#ede8d8', display: 'flex', alignItems: 'center',
                      justifyContent: 'center', fontSize: '14px', flexShrink: 0
                    }}>
                      {habit.emoji}
                    </div>
                    <div style={{ minWidth: 0 }}>
                      <p style={{ margin: 0, fontSize: '13px', fontWeight: 600, color: '#111111', whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>
                        {habit.name}
                      </p>
                      <p style={{ margin: 0, fontSize: '10px', color: '#666666' }}>{habit.category}</p>
                    </div>
                  </div>
                </td>

                {/* Date Checkbox Cells */}
                {flatDays.map((dayStr) => {
                  const dayDate = parseISO(dayStr);
                  const isPast = isBefore(dayDate, todayDate);
                  const isToday = isEqual(dayDate, todayDate);
                  const isCompleted = habit.data?.[dayStr] === true;
                  
                  return (
                    <td key={dayStr} title={isPast ? "Past days are locked" : ""} style={{
                      textAlign: 'center',
                      padding: '6px',
                      borderLeft: '1px solid #e0ddd6',
                      background: isToday ? 'rgba(255, 235, 133, 0.15)' : 'transparent',
                      opacity: isPast ? 0.5 : 1,
                      cursor: isPast ? 'not-allowed' : 'default',
                    }}>
                      <motion.button
                        disabled={isPast}
                        whileHover={!isPast ? { scale: 1.1 } : {}}
                        whileTap={!isPast ? { scale: 0.9 } : {}}
                        onClick={() => !isPast && toggleHabitDay(habit.tableId, habit.id, dayStr)}
                        style={{
                          width: '24px', height: '24px', borderRadius: '6px',
                          background: isCompleted ? '#a8d5aa' : '#ede8d8',
                          border: isCompleted ? '1px solid #80c083' : '1px solid #c8c4bb',
                          display: 'inline-flex', alignItems: 'center', justifyContent: 'center',
                          cursor: isPast ? 'not-allowed' : 'pointer',
                          transition: 'all 0.2s',
                          color: isCompleted ? '#111111' : 'transparent',
                          pointerEvents: isPast ? 'none' : 'auto'
                        }}
                      >
                        <Check size={14} strokeWidth={3} />
                      </motion.button>
                    </td>
                  );
                })}
              </tr>
            ))}
          </tbody>

          {/* ─── Plant Growth Vertical Footer ─── */}
          <tfoot>
            <tr>
              <td style={{ padding: '16px 12px', fontWeight: 600, color: '#111111', fontSize: '13px' }}>
                Daily Growth
              </td>
              
              {flatDays.map((dayStr) => {
                const dayDate = parseISO(dayStr);
                const isPast = isBefore(dayDate, todayDate);
                const isToday = isEqual(dayDate, todayDate);

                // Compute vertical progress for this specific day across all habits
                let dayCompleted = 0;
                let dayTotal = habits.length;
                
                habits.forEach(h => {
                  if (h.data && h.data[dayStr]) dayCompleted++;
                });
                
                const dayPercent = dayTotal > 0 ? (dayCompleted / dayTotal) * 100 : 0;
                const icon = getPlantIcon(dayPercent);

                return (
                  <td key={dayStr} style={{
                    padding: '16px 4px',
                    textAlign: 'center',
                    borderLeft: '1px solid #e0ddd6',
                    background: isToday ? 'rgba(255, 235, 133, 0.15)' : 'transparent',
                    borderBottom: isToday ? '2px solid #e8c84a' : 'none',
                    opacity: isPast ? 0.6 : 1,
                  }}>
                    <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: '4px' }}>
                      
                      {/* Animated Plant Icon */}
                      <AnimatePresence mode="wait">
                        <motion.div
                          key={icon} // Re-animates when the icon emoji changes
                          initial={{ scale: 0.5, opacity: 0, y: 10 }}
                          animate={{ scale: 1, opacity: 1, y: 0 }}
                          exit={{ scale: 0.5, opacity: 0, y: -10 }}
                          transition={{ type: 'spring', stiffness: 300, damping: 20 }}
                          style={{ fontSize: '24px', filter: 'drop-shadow(0 2px 4px rgba(0,0,0,0.1))', minHeight: '34px' }}
                        >
                          {icon}
                        </motion.div>
                      </AnimatePresence>
                      
                      {/* Vertical Progress Bar */}
                      <div style={{ width: '100%', padding: '0 8px', marginTop: '2px' }}>
                        <div style={{ height: '4px', background: '#ede8d8', borderRadius: '2px', overflow: 'hidden' }}>
                          <motion.div
                            initial={{ width: 0 }}
                            animate={{ width: `${dayPercent}%` }}
                            transition={{ duration: 0.5 }}
                            style={{ height: '100%', background: '#80c083' }}
                          />
                        </div>
                      </div>

                      {/* Percentage Text */}
                      <div style={{ fontSize: '10px', fontWeight: 600, color: '#666666', marginTop: '2px' }}>
                        {Math.round(dayPercent)}%
                      </div>
                    </div>
                  </td>
                );
              })}
            </tr>
          </tfoot>

        </table>
      </div>
    </div>
  );
}
