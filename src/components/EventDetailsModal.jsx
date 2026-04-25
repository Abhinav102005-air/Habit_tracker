import React from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { X, Clock, AlignLeft, Trash2, Edit3, MapPin, Bell } from 'lucide-react';
import { format, parseISO } from 'date-fns';

const bgColors = {
  yellow: { bg: 'var(--card-yellow)', border: '#fde68a', text: '#78350f', accent: '#fbbf24' },
  pink:   { bg: 'var(--card-pink)', border: '#fbcfe8', text: '#831843', accent: '#f472b6' },
  blue:   { bg: 'var(--card-blue)', border: '#bfdbfe', text: '#1e3a5f', accent: '#60a5fa' },
  green:  { bg: 'var(--card-green)', border: '#bbf7d0', text: '#14532d', accent: '#4ade80' }
};

export default function EventDetailsModal({ event, onClose, onEdit, onDelete }) {
  if (!event) return null;

  const colorInfo = bgColors[event.category] || bgColors.blue;

  return (
    <AnimatePresence>
      <motion.div
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        exit={{ opacity: 0 }}
        className="fixed inset-0 z-50 flex items-center justify-center p-4"
        style={{ background: 'rgba(0,0,0,0.4)', backdropFilter: 'blur(4px)' }}
        onClick={onClose}
      >
        <motion.div
          onClick={(e) => e.stopPropagation()}
          initial={{ scale: 0.95, opacity: 0, y: 20 }}
          animate={{ scale: 1, opacity: 1, y: 0 }}
          exit={{ scale: 0.95, opacity: 0, y: 20 }}
          className="w-full max-w-sm rounded-3xl shadow-2xl overflow-hidden relative"
          style={{ background: 'var(--surface)' }}
        >
          {/* Top Banner mapping to category color */}
          <div className="h-24 w-full p-5 relative" style={{ background: colorInfo.bg }}>
            <div className="flex justify-between items-start">
              <div 
                className="px-3 py-1 bg-white/40 backdrop-blur-md rounded-full flex items-center gap-1.5"
                style={{ color: colorInfo.text }}
              >
                <Bell size={12} />
                <span className="text-xs font-bold uppercase tracking-wide">Reminder</span>
              </div>
              <button
                onClick={onClose}
                className="w-8 h-8 flex items-center justify-center rounded-full bg-black/5 hover:bg-black/10 transition-colors"
                style={{ color: colorInfo.text }}
              >
                <X size={18} />
              </button>
            </div>
          </div>

          {/* Details Body */}
          <div className="p-6 relative -mt-6">
            <div className="w-12 h-12 rounded-2xl flex items-center justify-center shadow-lg mb-4" style={{ background: 'var(--surface)' }}>
              <div className="w-8 h-8 rounded-lg" style={{ background: colorInfo.accent }} />
            </div>

            <h2 className="text-2xl font-bold mb-1" style={{ color: 'var(--text)' }}>
              {event.title}
            </h2>
            <p className="text-sm font-semibold mb-6 flex items-center gap-2" style={{ color: colorInfo.accent }}>
              {format(parseISO(event.date), 'EEEE, MMMM d, yyyy')}
            </p>

            <div className="space-y-4">
              <div className="flex items-center gap-3">
                <div className="w-8 h-8 rounded-xl flex items-center justify-center" style={{ background: 'var(--bg)', color: 'var(--text-muted)' }}>
                  <Clock size={16} />
                </div>
                <div>
                  <p className="text-xs font-bold uppercase" style={{ color: 'var(--text-muted)' }}>Time</p>
                  <p className="text-sm font-medium" style={{ color: 'var(--text)' }}>{event.startTime} - {event.endTime}</p>
                </div>
              </div>

              {event.notes && (
                <div className="flex items-start gap-3">
                  <div className="w-8 h-8 rounded-xl flex items-center justify-center" style={{ background: 'var(--bg)', color: 'var(--text-muted)' }}>
                    <AlignLeft size={16} />
                  </div>
                  <div>
                    <p className="text-xs font-bold uppercase" style={{ color: 'var(--text-muted)' }}>Notes</p>
                    <p className="text-sm font-medium mt-0.5" style={{ color: 'var(--text)' }}>{event.notes}</p>
                  </div>
                </div>
              )}
            </div>

            {/* Actions */}
            <div className="flex gap-2 mt-8">
              <button
                onClick={() => onEdit(event)}
                className="flex-1 py-2.5 rounded-xl text-sm font-bold flex items-center justify-center gap-2 transition-colors border"
                style={{ background: 'var(--bg)', borderColor: 'var(--border)', color: 'var(--text)' }}
              >
                <Edit3 size={16} />
                Edit
              </button>
              <button
                onClick={() => onDelete(event.id)}
                className="flex-1 py-2.5 rounded-xl text-sm font-bold flex items-center justify-center gap-2 transition-colors text-white"
                style={{ background: '#ef4444' }}
              >
                <Trash2 size={16} />
                Delete
              </button>
            </div>
          </div>
        </motion.div>
      </motion.div>
    </AnimatePresence>
  );
}
