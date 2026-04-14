import React, { useMemo, useState } from 'react';
import { motion } from 'framer-motion';
import StatsCard from '../components/StatsCard';
import { ProgressChart } from '../components/Chart';
import HabitTable from '../components/HabitTable';
import CalendarPanel from '../components/CalendarPanel';
import TodayPanel from '../components/TodayPanel';
import TableManager from '../components/TableManager';
import { useHabits } from '../context/HabitContext';
import { calcOverallStats, getWeeklyChartData, getMonthlyChartData } from '../utils/habitUtils';
import { getAISuggestions } from '../utils/aiSuggestions';
import { ListPlus } from 'lucide-react';
import { db } from "../firebase/config";
import { collection, addDoc } from "firebase/firestore";

const fadeIn = {
  hidden: { opacity: 0, y: 16 },
  visible: (i) => ({ opacity: 1, y: 0, transition: { delay: i * 0.06, duration: 0.4 } })
};
const testSave = async () => {
  try {
    await addDoc(collection(db, "habits"), {
      name: "Gym 💪",
      completed: false,
      createdAt: new Date()
    });
    console.log("Data saved!");
  } catch (error) {
    console.log(error);
  }
};

export default function Dashboard() {
  const { tables } = useHabits();
  const [chartMode, setChartMode] = useState('weekly');

  const stats = useMemo(() => calcOverallStats(tables), [tables]);
  const chartData = useMemo(
    () => chartMode === 'weekly' ? getWeeklyChartData(tables) : getMonthlyChartData(tables),
    [tables, chartMode]
  );
  const suggestions = useMemo(() => getAISuggestions(tables), [tables]);

  const sparkData = [40, 55, 45, 70, 65, 80, stats.completionRate];

  const statsConfig = [
    {
      title: 'Total Habits',
      value: stats.totalHabits,
      subtitle: 'across all tables',
      icon: '📋',
      color: 'blue',
      sparkData: [3, 4, 4, 5, 5, 6, stats.totalHabits]
    },
    {
      title: 'Completion Rate',
      value: `${stats.completionRate}%`,
      subtitle: 'overall average',
      icon: '🎯',
      color: 'green',
      sparkData: [50, 55, 60, 58, 65, 70, stats.completionRate],
      trend: 5
    },
    {
      title: 'Current Streak',
      value: `${stats.currentStreak}🔥`,
      subtitle: 'consecutive days',
      icon: '🔥',
      color: 'yellow',
      sparkData: [1, 2, 3, 3, 4, 5, stats.currentStreak]
    },
    {
      title: 'Done Today',
      value: `${stats.todayCompleted}/${stats.todayTotal}`,
      subtitle: 'tasks completed',
      icon: '✅',
      color: 'pink',
      sparkData: [2, 3, 3, 4, 4, 5, stats.todayCompleted]
    }
  ];

  return (
    <div className="p-6 space-y-6 animate-fade-in">
      <button
        onClick={testSave}
        style={{ background: "black", color: "white", padding: "10px", borderRadius: "8px" }}
      >
        Test Save Data
      </button>

      {/* Stats Cards */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        {statsConfig.map((card, i) => (
          <motion.div key={card.title} custom={i} initial="hidden" animate="visible" variants={fadeIn}>
            <StatsCard {...card} />
          </motion.div>
        ))}
      </div>

      {/* AI Suggestions */}
      {suggestions.length > 0 && (
        <motion.div
          initial={{ opacity: 0, y: 8 }}
          animate={{ opacity: 1, y: 0 }}
          className="rounded-2xl p-4 border"
          style={{ background: 'rgba(108,99,255,0.05)', borderColor: 'rgba(108,99,255,0.2)' }}
        >
          <p className="text-xs font-bold uppercase tracking-wider mb-3" style={{ color: '#6c63ff' }}>
            🤖 AI Insights
          </p>
          <div className="flex flex-wrap gap-2">
            {suggestions.map((s, i) => (
              <motion.div
                key={i}
                initial={{ opacity: 0, scale: 0.9 }}
                animate={{ opacity: 1, scale: 1 }}
                transition={{ delay: i * 0.08 }}
                className="text-xs px-3 py-2 rounded-xl"
                style={{
                  background: s.type === 'success' ? 'rgba(22,163,74,0.1)' : s.type === 'warning' ? 'rgba(245,158,11,0.1)' : 'rgba(108,99,255,0.1)',
                  color: s.type === 'success' ? '#16a34a' : s.type === 'warning' ? '#d97706' : '#6c63ff',
                  border: `1px solid ${s.type === 'success' ? 'rgba(22,163,74,0.2)' : s.type === 'warning' ? 'rgba(245,158,11,0.2)' : 'rgba(108,99,255,0.2)'}`
                }}
              >
                {s.emoji} {s.message}
              </motion.div>
            ))}
          </div>
        </motion.div>
      )}

      {/* Chart + Calendar */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-4">
        <motion.div custom={4} initial="hidden" animate="visible" variants={fadeIn} className="lg:col-span-2">
          <div className="card p-5 h-full" style={{ background: 'var(--surface)' }}>
            <div className="flex items-center justify-between mb-4">
              <h2 className="text-sm font-bold" style={{ color: 'var(--text)' }}>Habit Progress</h2>
              <div className="flex border rounded-xl overflow-hidden text-xs font-medium" style={{ borderColor: 'var(--border)' }}>
                {['weekly', 'monthly'].map(m => (
                  <button
                    key={m}
                    id={`chart-${m}`}
                    onClick={() => setChartMode(m)}
                    className="px-3 py-1.5 transition-all"
                    style={{
                      background: chartMode === m ? '#6c63ff' : 'var(--bg)',
                      color: chartMode === m ? 'white' : 'var(--text-secondary)'
                    }}
                  >
                    {m.charAt(0).toUpperCase() + m.slice(1)}
                  </button>
                ))}
              </div>
            </div>
            <ProgressChart data={chartData} mode={chartMode} />
          </div>
        </motion.div>

        <motion.div custom={5} initial="hidden" animate="visible" variants={fadeIn}>
          <CalendarPanel />
        </motion.div>
      </div>

      {/* Tables + Today Panel */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-4">
        {/* Habit Tables */}
        <div className="lg:col-span-2 space-y-4">
          {tables.length === 0 ? (
            <motion.div
              custom={6} initial="hidden" animate="visible" variants={fadeIn}
              className="card p-12 text-center"
              style={{ background: 'var(--surface)' }}
            >
              <ListPlus size={48} className="mx-auto mb-4" style={{ color: 'var(--text-muted)' }} />
              <p className="text-lg font-bold mb-2" style={{ color: 'var(--text)' }}>Create your first habit table</p>
              <p className="text-sm mb-6" style={{ color: 'var(--text-secondary)' }}>
                Organize habits into tables like "Morning Routine", "Fitness Plan", etc.
              </p>
              <TableManager />
            </motion.div>
          ) : (
            tables.map((t, i) => (
              <motion.div key={t.id} custom={i + 6} initial="hidden" animate="visible" variants={fadeIn}>
                <div className="mb-2 flex items-center justify-between">
                  <h2 className="text-sm font-bold" style={{ color: 'var(--text)' }}>
                    {t.name}
                    <span className="ml-2 text-xs font-normal px-2 py-0.5 rounded-full" style={{ background: 'var(--bg)', color: 'var(--text-muted)' }}>
                      {t.type}
                    </span>
                  </h2>
                </div>
                <HabitTable table={t} />
              </motion.div>
            ))
          )}

          {tables.length > 0 && (
            <motion.div custom={tables.length + 6} initial="hidden" animate="visible" variants={fadeIn}>
              <TableManager />
            </motion.div>
          )}
        </div>

        {/* Today Panel */}
        <motion.div custom={7} initial="hidden" animate="visible" variants={fadeIn}>
          <TodayPanel />
        </motion.div>
      </div>
    </div>
  );
}
