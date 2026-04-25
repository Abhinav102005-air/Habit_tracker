import React, { useMemo } from 'react';
import { motion } from 'framer-motion';
import StatsCard      from '../components/StatsCard';
import CalendarPanel  from '../components/CalendarPanel';
import ActivityPanel  from '../components/ActivityPanel';
import ListPanel      from '../components/ListPanel';
import SchedulePanel  from '../components/SchedulePanel';
import SpreadsheetTable from '../components/SpreadsheetTable';
import { useHabits }  from '../context/HabitContext';
import { calcOverallStats } from '../utils/habitUtils';

const fadeIn = {
  hidden:  { opacity: 0, y: 20 },
  visible: (i) => ({
    opacity: 1, y: 0,
    transition: { delay: i * 0.07, duration: 0.45, ease: 'easeOut' },
  }),
};

export default function Dashboard() {
  const { tables } = useHabits();
  const stats = useMemo(() => calcOverallStats(tables), [tables]);

  const statsConfig = [
    {
      title: 'Total Habits',
      value: stats.totalHabits,
      subtitle: 'Across all tables',
      icon: '📋',
      color: 'blue',
      sparkData: [3, 4, 4, 5, 5, 6, stats.totalHabits],
      trend: null,
    },
    {
      title: 'Completion Rate',
      value: `${stats.completionRate}%`,
      subtitle: 'Overall average',
      icon: '🎯',
      color: 'green',
      sparkData: [50, 55, 60, 58, 65, 70, stats.completionRate],
      trend: 5,
    },
    {
      title: 'Current Streak',
      value: stats.currentStreak,
      subtitle: 'Consecutive days',
      icon: '🔥',
      color: 'yellow',
      sparkData: [1, 2, 3, 3, 4, 5, stats.currentStreak],
      trend: null,
    },
    {
      title: 'Done Today',
      value: `${stats.todayCompleted}/${stats.todayTotal}`,
      subtitle: 'Tasks completed',
      icon: '✅',
      color: 'pink',
      sparkData: [2, 3, 3, 4, 4, 5, stats.todayCompleted],
      trend: null,
    },
  ];

  return (
    <div
      className="w-full min-w-0 animate-fade-in"
      style={{ padding: '20px 24px', display: 'flex', flexDirection: 'column', gap: '20px' }}
    >
      {/* ══════════════════════════════════════════
          TOP ROW — 4 Stats Cards (equal columns)
          ══════════════════════════════════════════ */}
      <div style={{
        display: 'grid',
        gridTemplateColumns: 'repeat(4, 1fr)',
        gap: '16px',
        minWidth: 0,
      }}>
        {statsConfig.map((card, i) => (
          <motion.div
            key={card.title}
            custom={i}
            initial="hidden"
            animate="visible"
            variants={fadeIn}
            style={{ minWidth: 0 }}
          >
            <StatsCard {...card} />
          </motion.div>
        ))}
      </div>

      {/* ══════════════════════════════════════════
          BOTTOM ROW — 3-column layout
          [ListPanel + hover detail] | [Activity] | [Calendar + Schedule]
          ══════════════════════════════════════════ */}
      <div style={{
        display: 'grid',
        gridTemplateColumns: '1fr 1fr 290px',
        gap: '16px',
        alignItems: 'stretch',
        minWidth: 0,
      }}>

        {/* Col 1 — Active Habits List (hover shows floating detail) */}
        <motion.div
          custom={4}
          initial="hidden"
          animate="visible"
          variants={fadeIn}
          style={{ minWidth: 0, display: 'flex', flexDirection: 'column' }}
        >
          <ListPanel />
        </motion.div>

        {/* Col 2 — Weekly Activity + Completed Today */}
        <motion.div
          custom={5}
          initial="hidden"
          animate="visible"
          variants={fadeIn}
          style={{ minWidth: 0, display: 'flex', flexDirection: 'column' }}
        >
          <ActivityPanel />
        </motion.div>

        {/* Col 3 — Calendar (top) + Schedule Timeline (bottom) */}
        <div style={{ display: 'flex', flexDirection: 'column', gap: '16px', minWidth: 0 }}>
          <motion.div custom={6} initial="hidden" animate="visible" variants={fadeIn}>
            <CalendarPanel />
          </motion.div>
          <motion.div
            custom={7}
            initial="hidden"
            animate="visible"
            variants={fadeIn}
            style={{ flex: 1 }}
          >
            <SchedulePanel />
          </motion.div>
        </div>

      </div>

      {/* ══════════════════════════════════════════
          SPREDSHEET ROW — Full Width Habit Tracker
          ══════════════════════════════════════════ */}
      <motion.div
        custom={8}
        initial="hidden"
        animate="visible"
        variants={fadeIn}
        style={{ minWidth: 0, marginTop: '8px' }}
      >
        <SpreadsheetTable />
      </motion.div>
    </div>
  );
}
