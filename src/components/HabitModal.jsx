import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { X } from 'lucide-react';
import { useHabits } from '../context/HabitContext';
import toast from 'react-hot-toast';

const EMOJIS = [
  '✅','🏋️','📚','💧','🧘','🏃','🎯','💪','🥗','😴',
  '🎨','🎵','💻','✍️','🌿','🧠','🚀','⭐','🔥','💡',
  '🎸','🍎','🧘‍♀️','🌅','🏊','🚴','⚡','🌙','🎍','💎'
];

export default function HabitModal({ open, onClose, tableId, habit }) {
  const { addHabit, editHabit } = useHabits();
  const [name, setName] = useState('');
  const [emoji, setEmoji] = useState('✅');
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    if (habit) {
      setName(habit.name || '');
      setEmoji(habit.emoji || '✅');
    } else {
      setName('');
      setEmoji('✅');
    }
  }, [habit, open]);

  const handleSave = async () => {
    if (!name.trim()) {
      toast.error('Habit name is required');
      return;
    }
    setSaving(true);
    try {
      if (habit) {
        await editHabit(tableId, habit.id, name.trim(), emoji);
        toast.success('Habit updated!');
      } else {
        await addHabit(tableId, name.trim(), emoji);
        toast.success('Habit added!');
      }
      onClose();
    } catch {
      toast.error('Failed to save habit');
    } finally {
      setSaving(false);
    }
  };

  return (
    <AnimatePresence>
      {open && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          className="fixed inset-0 flex items-center justify-center z-50 px-4"
          style={{ background: 'rgba(0,0,0,0.5)', backdropFilter: 'blur(4px)' }}
          onClick={(e) => e.target === e.currentTarget && onClose()}
        >
          <motion.div
            initial={{ scale: 0.92, opacity: 0, y: 16 }}
            animate={{ scale: 1, opacity: 1, y: 0 }}
            exit={{ scale: 0.92, opacity: 0, y: 16 }}
            transition={{ type: 'spring', stiffness: 400, damping: 30 }}
            className="w-full max-w-md rounded-2xl shadow-2xl p-6"
            style={{ background: 'var(--surface)', border: '1px solid var(--border)' }}
          >
            {/* Header */}
            <div className="flex items-center justify-between mb-5">
              <h2 className="text-base font-bold" style={{ color: 'var(--text)' }}>
                {habit ? 'Edit Habit' : 'New Habit'}
              </h2>
              <button
                onClick={onClose}
                className="w-8 h-8 rounded-lg flex items-center justify-center transition-colors"
                style={{ color: 'var(--text-muted)', background: 'var(--bg)' }}
              >
                <X size={16} />
              </button>
            </div>

            {/* Emoji picker */}
            <div className="mb-4">
              <label className="text-xs font-semibold uppercase tracking-wider mb-2 block" style={{ color: 'var(--text-muted)' }}>
                Choose Icon
              </label>
              <div className="flex flex-wrap gap-2">
                {EMOJIS.map(e => (
                  <motion.button
                    key={e}
                    whileHover={{ scale: 1.15 }}
                    whileTap={{ scale: 0.9 }}
                    onClick={() => setEmoji(e)}
                    className="w-9 h-9 rounded-xl flex items-center justify-center text-lg transition-all duration-150"
                    style={{
                      background: emoji === e ? 'rgba(108,99,255,0.15)' : 'var(--bg)',
                      border: emoji === e ? '2px solid #6c63ff' : '2px solid transparent',
                    }}
                  >
                    {e}
                  </motion.button>
                ))}
              </div>
            </div>

            {/* Preview & Name */}
            <div className="mb-5">
              <label className="text-xs font-semibold uppercase tracking-wider mb-2 block" style={{ color: 'var(--text-muted)' }}>
                Habit Name
              </label>
              <div className="flex items-center gap-3 rounded-xl border px-4 py-3" style={{ borderColor: 'var(--border)', background: 'var(--bg)' }}>
                <span className="text-xl">{emoji}</span>
                <input
                  id="habit-name-input"
                  type="text"
                  placeholder="e.g. Morning Meditation"
                  value={name}
                  onChange={e => setName(e.target.value)}
                  onKeyDown={e => e.key === 'Enter' && handleSave()}
                  className="flex-1 bg-transparent outline-none text-sm font-medium"
                  style={{ color: 'var(--text)' }}
                  autoFocus
                />
              </div>
            </div>

            {/* Actions */}
            <div className="flex gap-3">
              <button
                onClick={onClose}
                className="flex-1 py-3 rounded-xl text-sm font-medium border transition-colors"
                style={{ borderColor: 'var(--border)', color: 'var(--text-secondary)', background: 'var(--bg)' }}
              >
                Cancel
              </button>
              <motion.button
                id="save-habit-btn"
                whileHover={{ scale: 1.02 }}
                whileTap={{ scale: 0.98 }}
                onClick={handleSave}
                disabled={saving}
                className="flex-1 py-3 rounded-xl text-sm font-semibold text-white transition-all"
                style={{
                  background: 'linear-gradient(135deg, #6c63ff, #a78bfa)',
                  opacity: saving ? 0.7 : 1
                }}
              >
                {saving ? 'Saving...' : habit ? 'Update' : 'Add Habit'}
              </motion.button>
            </div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
