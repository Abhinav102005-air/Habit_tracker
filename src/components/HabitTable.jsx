import React, { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { DragDropContext, Droppable, Draggable } from '@hello-pangea/dnd';
import { Plus, Trash2, Pencil, GripVertical, ChevronDown } from 'lucide-react';
import { useHabits } from '../context/HabitContext';
import { getLastNDays, getWeekDays, calcCompletionRate, calcStreak, todayKey } from '../utils/habitUtils';
import { format } from 'date-fns';
import HabitModal from './HabitModal';
import toast from 'react-hot-toast';

function getDayColumns(type) {
  if (type === 'weekly') {
    return getLastNDays(7).map(d => ({
      key: d,
      label: format(new Date(d), 'EEE')
    }));
  }
  if (type === 'monthly') {
    return getLastNDays(30).map(d => ({
      key: d,
      label: format(new Date(d), 'dd')
    }));
  }
  // Daily = last 14 days
  return getLastNDays(14).map(d => ({
    key: d,
    label: format(new Date(d), 'EEE dd')
  }));
}

export default function HabitTable({ table }) {
  const { toggleHabitDay, reorderHabits, deleteHabit } = useHabits();
  const [showModal, setShowModal] = useState(false);
  const [editHabit, setEditHabit] = useState(null);
  const [confirmDelete, setConfirmDelete] = useState(null);

  const columns = getDayColumns(table.type);
  const today = todayKey();

  const handleDragEnd = (result) => {
    if (!result.destination) return;
    const items = Array.from(table.habits || []);
    const [removed] = items.splice(result.source.index, 1);
    items.splice(result.destination.index, 0, removed);
    reorderHabits(table.id, items);
  };

  const handleDelete = async (habitId) => {
    try {
      await deleteHabit(table.id, habitId);
      toast.success('Habit deleted');
      setConfirmDelete(null);
    } catch {
      toast.error('Failed to delete habit');
    }
  };

  const handleToggle = async (habitId, key) => {
    try {
      await toggleHabitDay(table.id, habitId, key);
    } catch {
      toast.error('Failed to update habit');
    }
  };

  return (
    <div className="w-full rounded-2xl overflow-hidden border flex flex-col min-w-0" style={{ background: 'var(--surface)', borderColor: 'var(--border)' }}>
      {/* Table Scroll Container */}
      <div className="overflow-x-auto w-full">
        <table style={{ minWidth: `${Math.max(600, 160 + columns.length * 52)}px`, width: '100%', borderCollapse: 'collapse' }}>
          <thead>
            <tr style={{ borderBottom: '1px solid var(--border)' }}>
              {/* Sticky Habit Name Column */}
              <th
                className="text-left px-4 py-3 text-xs font-semibold uppercase tracking-wider"
                style={{
                  position: 'sticky',
                  left: 0,
                  background: 'var(--surface)',
                  color: 'var(--text-muted)',
                  width: 160,
                  minWidth: 160,
                  zIndex: 2,
                  borderRight: '1px solid var(--border)'
                }}
              >
                Habit
              </th>
              {/* Day Columns */}
              {columns.map(col => (
                <th
                  key={col.key}
                  className="text-center px-1 py-3 text-xs font-medium"
                  style={{
                    color: col.key === today ? '#6c63ff' : 'var(--text-muted)',
                    minWidth: 48,
                    background: col.key === today ? 'rgba(108,99,255,0.05)' : 'transparent'
                  }}
                >
                  {col.label}
                </th>
              ))}
              {/* Stats columns */}
              <th className="text-center px-3 py-3 text-xs font-semibold uppercase tracking-wider" style={{ color: 'var(--text-muted)', minWidth: 80 }}>
                Rate
              </th>
              <th className="text-center px-3 py-3 text-xs font-semibold uppercase tracking-wider" style={{ color: 'var(--text-muted)', minWidth: 80 }}>
                Streak
              </th>
              <th className="px-3 py-3" style={{ minWidth: 80 }} />
            </tr>
          </thead>
          <DragDropContext onDragEnd={handleDragEnd}>
            <Droppable droppableId={`table-${table.id}`}>
              {(provided) => (
                <tbody ref={provided.innerRef} {...provided.droppableProps}>
                  {(table.habits || []).length === 0 ? (
                    <tr>
                      <td
                        colSpan={columns.length + 4}
                        className="text-center py-10 text-sm"
                        style={{ color: 'var(--text-muted)' }}
                      >
                        No habits yet. Click "Add Habit" to get started!
                      </td>
                    </tr>
                  ) : (
                    (table.habits || []).map((habit, index) => {
                      const rate = calcCompletionRate(habit.data);
                      const streak = calcStreak(habit.data);
                      return (
                        <Draggable key={habit.id} draggableId={habit.id} index={index}>
                          {(provided, snapshot) => (
                            <tr
                              ref={provided.innerRef}
                              {...provided.draggableProps}
                              style={{
                                ...provided.draggableProps.style,
                                background: snapshot.isDragging
                                  ? 'var(--bg)'
                                  : 'transparent',
                                borderBottom: '1px solid var(--border)'
                              }}
                              onMouseEnter={e => e.currentTarget.style.background = 'var(--bg)'}
                              onMouseLeave={e => {
                                if (!snapshot.isDragging)
                                  e.currentTarget.style.background = 'transparent';
                              }}
                            >
                              {/* Habit Name - Sticky */}
                              <td
                                style={{
                                  position: 'sticky',
                                  left: 0,
                                  background: 'inherit',
                                  zIndex: 1,
                                  width: 160,
                                  minWidth: 160,
                                  borderRight: '1px solid var(--border)',
                                  padding: '8px 12px'
                                }}
                              >
                                <div className="flex items-center gap-2">
                                  <span
                                    {...provided.dragHandleProps}
                                    className="cursor-grab opacity-30 hover:opacity-70 transition-opacity flex-shrink-0"
                                    style={{ color: 'var(--text-muted)' }}
                                  >
                                    <GripVertical size={14} />
                                  </span>
                                  <span className="text-base flex-shrink-0">{habit.emoji}</span>
                                  <span className="text-sm font-medium truncate" style={{ color: 'var(--text)' }}>
                                    {habit.name}
                                  </span>
                                </div>
                              </td>

                              {/* Day Checkboxes */}
                              {columns.map(col => (
                                <td
                                  key={col.key}
                                  className="text-center"
                                  style={{
                                    padding: '8px 4px',
                                    background: col.key === today ? 'rgba(108,99,255,0.03)' : 'inherit'
                                  }}
                                >
                                  <motion.div
                                    whileTap={{ scale: 0.85 }}
                                    className="flex justify-center"
                                  >
                                    <input
                                      type="checkbox"
                                      className="habit-checkbox"
                                      id={`habit-${habit.id}-${col.key}`}
                                      checked={habit.data?.[col.key] === true}
                                      onChange={() => handleToggle(habit.id, col.key)}
                                    />
                                  </motion.div>
                                </td>
                              ))}

                              {/* Rate */}
                              <td className="text-center px-3">
                                <div className="flex flex-col items-center gap-1">
                                  <span className="text-xs font-bold" style={{ color: rate >= 70 ? '#16a34a' : rate >= 40 ? '#d97706' : '#dc2626' }}>
                                    {rate}%
                                  </span>
                                  <div className="w-12 h-1.5 rounded-full overflow-hidden" style={{ background: 'var(--border)' }}>
                                    <motion.div
                                      initial={{ width: 0 }}
                                      animate={{ width: `${rate}%` }}
                                      transition={{ duration: 0.8, ease: 'easeOut' }}
                                      className="h-full rounded-full"
                                      style={{ background: rate >= 70 ? '#16a34a' : rate >= 40 ? '#d97706' : '#dc2626' }}
                                    />
                                  </div>
                                </div>
                              </td>

                              {/* Streak */}
                              <td className="text-center px-3">
                                <span className="text-sm font-semibold" style={{ color: streak > 0 ? '#f59e0b' : 'var(--text-muted)' }}>
                                  {streak > 0 ? `🔥 ${streak}` : '—'}
                                </span>
                              </td>

                              {/* Actions */}
                              <td className="text-center px-3">
                                <div className="flex items-center gap-1 justify-center">
                                  <motion.button
                                    whileHover={{ scale: 1.1 }}
                                    whileTap={{ scale: 0.9 }}
                                    id={`edit-habit-${habit.id}`}
                                    onClick={() => { setEditHabit(habit); setShowModal(true); }}
                                    className="w-6 h-6 rounded-lg flex items-center justify-center transition-colors"
                                    style={{ color: 'var(--text-muted)' }}
                                    onMouseEnter={e => e.currentTarget.style.color = '#6c63ff'}
                                    onMouseLeave={e => e.currentTarget.style.color = 'var(--text-muted)'}
                                  >
                                    <Pencil size={13} />
                                  </motion.button>
                                  <motion.button
                                    whileHover={{ scale: 1.1 }}
                                    whileTap={{ scale: 0.9 }}
                                    id={`delete-habit-${habit.id}`}
                                    onClick={() => setConfirmDelete(habit.id)}
                                    className="w-6 h-6 rounded-lg flex items-center justify-center transition-colors"
                                    style={{ color: 'var(--text-muted)' }}
                                    onMouseEnter={e => e.currentTarget.style.color = '#ef4444'}
                                    onMouseLeave={e => e.currentTarget.style.color = 'var(--text-muted)'}
                                  >
                                    <Trash2 size={13} />
                                  </motion.button>
                                </div>
                              </td>
                            </tr>
                          )}
                        </Draggable>
                      );
                    })
                  )}
                  {provided.placeholder}
                </tbody>
              )}
            </Droppable>
          </DragDropContext>
        </table>
      </div>

      {/* Add Habit Button */}
      <div className="p-3 border-t" style={{ borderColor: 'var(--border)' }}>
        <motion.button
          id={`add-habit-${table.id}`}
          whileHover={{ scale: 1.01 }}
          whileTap={{ scale: 0.99 }}
          onClick={() => { setEditHabit(null); setShowModal(true); }}
          className="w-full flex items-center gap-2 px-4 py-2.5 rounded-xl text-sm font-medium transition-all duration-200 border border-dashed"
          style={{
            color: '#6c63ff',
            borderColor: 'rgba(108,99,255,0.3)',
            background: 'rgba(108,99,255,0.04)'
          }}
          onMouseEnter={e => e.currentTarget.style.background = 'rgba(108,99,255,0.08)'}
          onMouseLeave={e => e.currentTarget.style.background = 'rgba(108,99,255,0.04)'}
        >
          <Plus size={16} />
          Add Habit
        </motion.button>
      </div>

      {/* Modals */}
      <HabitModal
        open={showModal}
        onClose={() => { setShowModal(false); setEditHabit(null); }}
        tableId={table.id}
        habit={editHabit}
      />

      {/* Delete Confirmation */}
      <AnimatePresence>
        {confirmDelete && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 flex items-center justify-center z-50"
            style={{ background: 'rgba(0,0,0,0.5)' }}
          >
            <motion.div
              initial={{ scale: 0.9, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={{ scale: 0.9, opacity: 0 }}
              className="rounded-2xl p-6 w-80 shadow-xl"
              style={{ background: 'var(--surface)', border: '1px solid var(--border)' }}
            >
              <h3 className="text-base font-bold mb-2" style={{ color: 'var(--text)' }}>Delete Habit?</h3>
              <p className="text-sm mb-5" style={{ color: 'var(--text-secondary)' }}>
                This will permanently delete the habit and all its data.
              </p>
              <div className="flex gap-3">
                <button
                  className="flex-1 py-2 rounded-xl text-sm font-medium border"
                  style={{ borderColor: 'var(--border)', color: 'var(--text)' }}
                  onClick={() => setConfirmDelete(null)}
                >
                  Cancel
                </button>
                <button
                  className="flex-1 py-2 rounded-xl text-sm font-medium text-white"
                  style={{ background: '#ef4444' }}
                  onClick={() => handleDelete(confirmDelete)}
                >
                  Delete
                </button>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
