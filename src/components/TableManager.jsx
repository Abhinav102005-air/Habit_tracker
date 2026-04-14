import React, { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Plus, Pencil, Trash2, Check, X } from 'lucide-react';
import { useHabits } from '../context/HabitContext';
import toast from 'react-hot-toast';

const TABLE_TYPES = ['daily', 'weekly', 'monthly'];

export default function TableManager() {
  const { tables, addTable, renameTable, changeTableType, deleteTable } = useHabits();
  const [showNew, setShowNew] = useState(false);
  const [newName, setNewName] = useState('');
  const [newType, setNewType] = useState('daily');
  const [editingId, setEditingId] = useState(null);
  const [editName, setEditName] = useState('');
  const [confirmDeleteId, setConfirmDeleteId] = useState(null);

  const handleAdd = async () => {
    if (!newName.trim()) { toast.error('Table name required'); return; }
    try {
      await addTable(newName.trim(), newType);
      toast.success(`"${newName.trim()}" created!`);
      setNewName(''); setNewType('daily'); setShowNew(false);
    } catch { toast.error('Failed to create table'); }
  };

  const handleRename = async (id) => {
    if (!editName.trim()) { toast.error('Name required'); return; }
    try {
      await renameTable(id, editName.trim());
      toast.success('Renamed!');
      setEditingId(null);
    } catch { toast.error('Failed to rename'); }
  };

  const handleDelete = async (id) => {
    try {
      await deleteTable(id);
      toast.success('Table deleted');
      setConfirmDeleteId(null);
    } catch { toast.error('Failed to delete table'); }
  };

  return (
    <div className="space-y-3">
      {/* Existing Tables */}
      {tables.map(t => (
        <div
          key={t.id}
          className="flex items-center gap-3 px-4 py-3 rounded-xl border"
          style={{ background: 'var(--bg)', borderColor: 'var(--border)' }}
        >
          {editingId === t.id ? (
            <>
              <input
                className="flex-1 bg-transparent text-sm outline-none font-medium"
                style={{ color: 'var(--text)' }}
                value={editName}
                onChange={e => setEditName(e.target.value)}
                onKeyDown={e => e.key === 'Enter' && handleRename(t.id)}
                autoFocus
              />
              <button onClick={() => handleRename(t.id)}>
                <Check size={16} color="#6c63ff" />
              </button>
              <button onClick={() => setEditingId(null)}>
                <X size={16} color="var(--text-muted)" />
              </button>
            </>
          ) : (
            <>
              <span className="flex-1 text-sm font-medium truncate" style={{ color: 'var(--text)' }}>{t.name}</span>

              <select
                value={t.type}
                onChange={e => changeTableType(t.id, e.target.value)}
                className="text-xs rounded-lg px-2 py-1 border outline-none cursor-pointer"
                style={{ background: 'var(--surface)', borderColor: 'var(--border)', color: 'var(--text-secondary)' }}
              >
                {TABLE_TYPES.map(tp => (
                  <option key={tp} value={tp}>{tp.charAt(0).toUpperCase() + tp.slice(1)}</option>
                ))}
              </select>

              <button
                onClick={() => { setEditingId(t.id); setEditName(t.name); }}
                className="transition-colors"
                style={{ color: 'var(--text-muted)' }}
                onMouseEnter={e => e.currentTarget.style.color = '#6c63ff'}
                onMouseLeave={e => e.currentTarget.style.color = 'var(--text-muted)'}
              >
                <Pencil size={14} />
              </button>
              <button
                onClick={() => setConfirmDeleteId(t.id)}
                className="transition-colors"
                style={{ color: 'var(--text-muted)' }}
                onMouseEnter={e => e.currentTarget.style.color = '#ef4444'}
                onMouseLeave={e => e.currentTarget.style.color = 'var(--text-muted)'}
              >
                <Trash2 size={14} />
              </button>
            </>
          )}
        </div>
      ))}

      {/* Add New Table */}
      <AnimatePresence>
        {showNew && (
          <motion.div
            initial={{ opacity: 0, height: 0 }}
            animate={{ opacity: 1, height: 'auto' }}
            exit={{ opacity: 0, height: 0 }}
            className="overflow-hidden"
          >
            <div className="flex items-center gap-3 px-4 py-3 rounded-xl border" style={{ background: 'var(--bg)', borderColor: '#6c63ff' }}>
              <input
                id="new-table-name"
                className="flex-1 bg-transparent text-sm outline-none font-medium"
                style={{ color: 'var(--text)' }}
                placeholder="Table name..."
                value={newName}
                onChange={e => setNewName(e.target.value)}
                onKeyDown={e => e.key === 'Enter' && handleAdd()}
                autoFocus
              />
              <select
                value={newType}
                onChange={e => setNewType(e.target.value)}
                className="text-xs rounded-lg px-2 py-1 border outline-none"
                style={{ background: 'var(--surface)', borderColor: 'var(--border)', color: 'var(--text-secondary)' }}
              >
                {TABLE_TYPES.map(tp => (
                  <option key={tp} value={tp}>{tp.charAt(0).toUpperCase() + tp.slice(1)}</option>
                ))}
              </select>
              <button onClick={handleAdd}><Check size={16} color="#6c63ff" /></button>
              <button onClick={() => setShowNew(false)}><X size={16} color="var(--text-muted)" /></button>
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      <motion.button
        id="add-table-btn"
        whileHover={{ scale: 1.01 }}
        whileTap={{ scale: 0.99 }}
        onClick={() => setShowNew(true)}
        className="w-full flex items-center gap-2 px-4 py-2.5 rounded-xl text-sm font-medium border border-dashed transition-all"
        style={{ color: '#6c63ff', borderColor: 'rgba(108,99,255,0.3)', background: 'rgba(108,99,255,0.04)' }}
        onMouseEnter={e => e.currentTarget.style.background = 'rgba(108,99,255,0.08)'}
        onMouseLeave={e => e.currentTarget.style.background = 'rgba(108,99,255,0.04)'}
      >
        <Plus size={16} />
        New Habit Table
      </motion.button>

      {/* Delete Confirm Dialog */}
      <AnimatePresence>
        {confirmDeleteId && (
          <motion.div
            initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}
            className="fixed inset-0 flex items-center justify-center z-50"
            style={{ background: 'rgba(0,0,0,0.5)' }}
          >
            <motion.div
              initial={{ scale: 0.9 }} animate={{ scale: 1 }} exit={{ scale: 0.9 }}
              className="rounded-2xl p-6 w-80"
              style={{ background: 'var(--surface)', border: '1px solid var(--border)' }}
            >
              <h3 className="text-base font-bold mb-2" style={{ color: 'var(--text)' }}>Delete Table?</h3>
              <p className="text-sm mb-5" style={{ color: 'var(--text-secondary)' }}>
                All habits and data in this table will be permanently deleted.
              </p>
              <div className="flex gap-3">
                <button className="flex-1 py-2 rounded-xl text-sm font-medium border" style={{ borderColor: 'var(--border)', color: 'var(--text)' }} onClick={() => setConfirmDeleteId(null)}>Cancel</button>
                <button className="flex-1 py-2 rounded-xl text-sm font-medium text-white" style={{ background: '#ef4444' }} onClick={() => handleDelete(confirmDeleteId)}>Delete</button>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
