import React, { useState } from 'react';
import { motion } from 'framer-motion';
import HabitTable from '../components/HabitTable';
import TableManager from '../components/TableManager';
import { useHabits } from '../context/HabitContext';
import { Search } from 'lucide-react';

export default function MyHabits() {
  const { tables } = useHabits();
  const [search, setSearch] = useState('');

  const filtered = search
    ? tables.map(t => ({
        ...t,
        habits: (t.habits || []).filter(h =>
          h.name.toLowerCase().includes(search.toLowerCase())
        )
      })).filter(t => t.habits.length > 0)
    : tables;

  return (
    <div className="p-6 space-y-6 animate-fade-in">
      <div className="flex items-center justify-between flex-wrap gap-3">
        <div>
          <h1 className="text-xl font-bold" style={{ color: 'var(--text)' }}>My Habits</h1>
          <p className="text-sm" style={{ color: 'var(--text-secondary)' }}>
            {tables.reduce((a, t) => a + (t.habits?.length || 0), 0)} habits across {tables.length} tables
          </p>
        </div>
        {/* Search */}
        <div className="flex items-center gap-2 px-3 py-2 rounded-xl border" style={{ background: 'var(--surface)', borderColor: 'var(--border)' }}>
          <Search size={14} style={{ color: 'var(--text-muted)' }} />
          <input
            id="habits-search"
            type="text"
            placeholder="Filter habits..."
            value={search}
            onChange={e => setSearch(e.target.value)}
            className="bg-transparent text-sm outline-none w-40"
            style={{ color: 'var(--text)' }}
          />
        </div>
      </div>

      {filtered.length === 0 ? (
        <div className="text-center py-20">
          <p className="text-4xl mb-3">🗂️</p>
          <p className="text-base font-semibold mb-1" style={{ color: 'var(--text)' }}>
            {search ? 'No habits match your search' : 'No habit tables yet'}
          </p>
          <p className="text-sm" style={{ color: 'var(--text-secondary)' }}>
            {search ? 'Try a different search term' : 'Create your first table below!'}
          </p>
        </div>
      ) : (
        filtered.map((t, i) => (
          <motion.div
            key={t.id}
            initial={{ opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: i * 0.06 }}
          >
            <div className="mb-2 flex items-center gap-2">
              <h2 className="text-sm font-bold" style={{ color: 'var(--text)' }}>{t.name}</h2>
              <span className="text-xs px-2 py-0.5 rounded-full font-medium" style={{ background: 'rgba(108,99,255,0.1)', color: '#6c63ff' }}>
                {t.type}
              </span>
              <span className="text-xs" style={{ color: 'var(--text-muted)' }}>
                {t.habits?.length || 0} habits
              </span>
            </div>
            <HabitTable table={t} />
          </motion.div>
        ))
      )}

      <div className="pt-2">
        <TableManager />
      </div>
    </div>
  );
}
