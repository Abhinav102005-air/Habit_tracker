import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { X, Calendar, Clock, Tag, AlignLeft } from 'lucide-react';
import { format } from 'date-fns';

const CATEGORIES = [
  { id: 'yellow', label: 'Important', color: '#fbbf24', bg: 'var(--card-yellow)' },
  { id: 'pink', label: 'Meetings', color: '#f472b6', bg: 'var(--card-pink)' },
  { id: 'blue', label: 'Work', color: '#60a5fa', bg: 'var(--card-blue)' },
  { id: 'green', label: 'Personal', color: '#4ade80', bg: 'var(--card-green)' }
];

export default function EventModal({ open, onClose, onSave, initialDate, initialEvent }) {
  const [formData, setFormData] = useState({
    title: '',
    date: format(new Date(), 'yyyy-MM-dd'),
    startTime: '09:00',
    endTime: '10:00',
    category: 'blue',
    notes: ''
  });

  useEffect(() => {
    if (open) {
      if (initialEvent) {
        setFormData(initialEvent);
      } else {
        setFormData({
          title: '',
          date: initialDate || format(new Date(), 'yyyy-MM-dd'),
          startTime: '09:00',
          endTime: '10:00',
          category: 'blue',
          notes: ''
        });
      }
    }
  }, [open, initialDate, initialEvent]);

  if (!open) return null;

  const handleSubmit = (e) => {
    e.preventDefault();
    onSave(formData);
    onClose();
  };

  return (
    <AnimatePresence>
      <motion.div
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        exit={{ opacity: 0 }}
        className="fixed inset-0 z-50 flex items-center justify-center p-4"
        style={{ background: 'rgba(0,0,0,0.4)', backdropFilter: 'blur(4px)' }}
      >
        <motion.div
          initial={{ scale: 0.95, opacity: 0, y: 20 }}
          animate={{ scale: 1, opacity: 1, y: 0 }}
          exit={{ scale: 0.95, opacity: 0, y: 20 }}
          className="w-full max-w-md bg-white rounded-2xl shadow-2xl overflow-hidden"
          style={{ background: 'var(--surface)' }}
        >
          {/* Header */}
          <div className="flex items-center justify-between p-5 border-b" style={{ borderColor: 'var(--border)' }}>
            <h2 className="text-lg font-bold" style={{ color: 'var(--text)' }}>
              {initialEvent ? 'Edit Event' : 'New Event'}
            </h2>
            <button
              onClick={onClose}
              className="w-8 h-8 flex items-center justify-center rounded-xl bg-gray-100 hover:bg-gray-200 transition-colors"
              style={{ color: 'var(--text-secondary)', background: 'var(--bg)' }}
            >
              <X size={18} />
            </button>
          </div>

          {/* Form */}
          <form onSubmit={handleSubmit} className="p-5 space-y-4">
            
            {/* Title */}
            <div>
              <input
                autoFocus
                required
                type="text"
                placeholder="Event title (e.g. Gym, Study)"
                value={formData.title}
                onChange={e => setFormData({ ...formData, title: e.target.value })}
                className="w-full text-lg font-bold px-4 py-3 rounded-xl border outline-none focus:ring-2 focus:ring-violet-500 transition-all"
                style={{ background: 'var(--bg)', color: 'var(--text)', borderColor: 'var(--border)' }}
              />
            </div>

            {/* Date */}
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-xl flex items-center justify-center bg-gray-100" style={{ background: 'var(--bg)', color: 'var(--text-muted)' }}>
                <Calendar size={18} />
              </div>
              <input
                required
                type="date"
                value={formData.date}
                onChange={e => setFormData({ ...formData, date: e.target.value })}
                className="flex-1 px-4 py-3 rounded-xl border outline-none font-medium"
                style={{ background: 'var(--bg)', color: 'var(--text)', borderColor: 'var(--border)' }}
              />
            </div>

            {/* Time */}
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-xl flex items-center justify-center bg-gray-100" style={{ background: 'var(--bg)', color: 'var(--text-muted)' }}>
                <Clock size={18} />
              </div>
              <input
                required
                type="time"
                value={formData.startTime}
                onChange={e => setFormData({ ...formData, startTime: e.target.value })}
                className="flex-1 px-4 py-3 rounded-xl border outline-none font-medium"
                style={{ background: 'var(--bg)', color: 'var(--text)', borderColor: 'var(--border)' }}
              />
              <span style={{ color: 'var(--text-muted)' }}>to</span>
              <input
                required
                type="time"
                value={formData.endTime}
                onChange={e => setFormData({ ...formData, endTime: e.target.value })}
                className="flex-1 px-4 py-3 rounded-xl border outline-none font-medium"
                style={{ background: 'var(--bg)', color: 'var(--text)', borderColor: 'var(--border)' }}
              />
            </div>

            {/* Category */}
            <div className="flex items-start gap-3">
              <div className="w-10 h-10 rounded-xl flex items-center justify-center bg-gray-100 mt-1" style={{ background: 'var(--bg)', color: 'var(--text-muted)' }}>
                <Tag size={18} />
              </div>
              <div className="flex-1 flex flex-wrap gap-2 pt-1">
                {CATEGORIES.map(cat => (
                  <button
                    key={cat.id}
                    type="button"
                    onClick={() => setFormData({ ...formData, category: cat.id })}
                    className="px-3 py-1.5 rounded-full text-xs font-bold transition-transform"
                    style={{
                      background: formData.category === cat.id ? cat.bg : 'var(--bg)',
                      color: formData.category === cat.id ? 'var(--text)' : 'var(--text-muted)',
                      border: formData.category === cat.id ? `2px solid ${cat.color}` : '2px solid transparent',
                      transform: formData.category === cat.id ? 'scale(1.05)' : 'scale(1)'
                    }}
                  >
                    {cat.label}
                  </button>
                ))}
              </div>
            </div>

            {/* Notes */}
            <div className="flex items-start gap-3">
              <div className="w-10 h-10 rounded-xl flex items-center justify-center bg-gray-100 shrink-0" style={{ background: 'var(--bg)', color: 'var(--text-muted)' }}>
                <AlignLeft size={18} />
              </div>
              <textarea
                placeholder="Add description or notes..."
                rows={3}
                value={formData.notes}
                onChange={e => setFormData({ ...formData, notes: e.target.value })}
                className="flex-1 px-4 py-3 rounded-xl border outline-none font-medium resize-none"
                style={{ background: 'var(--bg)', color: 'var(--text)', borderColor: 'var(--border)' }}
              />
            </div>

            {/* Submit */}
            <div className="pt-4 border-t" style={{ borderColor: 'var(--border)' }}>
              <button
                type="submit"
                className="w-full py-3 rounded-xl text-white font-bold transition-all shadow-md hover:shadow-lg active:scale-[0.98]"
                style={{ background: 'linear-gradient(135deg, #6c63ff, #a78bfa)' }}
              >
                {initialEvent ? 'Save Changes' : 'Create Event'}
              </button>
            </div>

          </form>
        </motion.div>
      </motion.div>
    </AnimatePresence>
  );
}
