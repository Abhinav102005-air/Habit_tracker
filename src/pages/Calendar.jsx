import React, { useState, useMemo } from 'react';
import { motion } from 'framer-motion';
import {
  format, startOfWeek, addDays, isSameDay, isToday, parseISO,
  addWeeks, subWeeks
} from 'date-fns';
import { ChevronLeft, ChevronRight, Plus } from 'lucide-react';
import { useEvents } from '../context/EventContext';
import EventModal from '../components/EventModal';
import EventDetailsModal from '../components/EventDetailsModal';

const HOURS = Array.from({ length: 24 }, (_, i) => i);
const HOUR_HEIGHT = 60; // 60px per hour

const eventColors = {
  yellow: { bg: 'var(--card-yellow)', border: '#fde68a', text: '#78350f', accent: '#fbbf24' },
  pink:   { bg: 'var(--card-pink)', border: '#fbcfe8', text: '#831843', accent: '#f472b6' },
  blue:   { bg: 'var(--card-blue)', border: '#bfdbfe', text: '#1e3a5f', accent: '#60a5fa' },
  green:  { bg: 'var(--card-green)', border: '#bbf7d0', text: '#14532d', accent: '#4ade80' }
};

export default function CalendarPage() {
  const { events, addEvent, updateEvent, deleteEvent } = useEvents();

  const [currentDate, setCurrentDate] = useState(new Date());
  const [modalOpen, setModalOpen] = useState(false);
  const [selectedEvent, setSelectedEvent] = useState(null); // For detail view
  const [editingEvent, setEditingEvent] = useState(null); // For modal form

  // Generate the 7 days of the currently viewed week
  const weekStart = startOfWeek(currentDate, { weekStartsOn: 1 });
  const weekDays = Array.from({ length: 7 }).map((_, i) => addDays(weekStart, i));

  const handlePrevWeek = () => setCurrentDate(d => subWeeks(d, 1));
  const handleNextWeek = () => setCurrentDate(d => addWeeks(d, 1));
  const handleToday = () => setCurrentDate(new Date());

  const handleSaveEvent = async (eventData) => {
    if (editingEvent) {
      await updateEvent(editingEvent.id, eventData);
    } else {
      await addEvent(eventData);
    }
  };

  const openNewEventModal = () => {
    setEditingEvent(null);
    setModalOpen(true);
  };

  const getPositionStyles = (startTime, endTime) => {
    const [startH, startM] = startTime.split(':').map(Number);
    const [endH, endM] = endTime.split(':').map(Number);

    const startDecimal = startH + startM / 60;
    const endDecimal = endH + endM / 60;

    return {
      top: `${startDecimal * HOUR_HEIGHT}px`,
      height: `${(endDecimal - startDecimal) * HOUR_HEIGHT}px`
    };
  };

  return (
    <div 
      className="p-4 md:p-6 min-h-full flex flex-col animate-fade-in"
      style={{ background: '#f8f5ef' }} // Custom light beige root requested
    >
      {/* ─── HEADER ─── */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 mb-6">
        <div>
          <h1 className="text-2xl font-bold" style={{ color: 'var(--text)' }}>
            {format(weekStart, 'MMMM yyyy')}
          </h1>
          <p className="text-sm font-medium" style={{ color: 'var(--text-secondary)' }}>
            Schedule and manage your week
          </p>
        </div>
        
        <div className="flex items-center gap-3">
          <div className="flex items-center bg-white rounded-xl shadow-sm border p-1" style={{ borderColor: 'var(--border)' }}>
            <motion.button whileHover={{ scale: 1.05 }} whileTap={{ scale: 0.95 }} onClick={handlePrevWeek} className="p-1.5 rounded-lg hover:bg-gray-100 transition-colors">
              <ChevronLeft size={18} />
            </motion.button>
            <motion.button whileHover={{ scale: 1.05 }} onClick={handleToday} className="px-3 py-1 font-bold text-sm text-gray-700 hover:bg-gray-100 rounded-lg transition-colors">
              Today
            </motion.button>
            <motion.button whileHover={{ scale: 1.05 }} whileTap={{ scale: 0.95 }} onClick={handleNextWeek} className="p-1.5 rounded-lg hover:bg-gray-100 transition-colors">
              <ChevronRight size={18} />
            </motion.button>
          </div>
          
          <motion.button
            whileHover={{ scale: 1.03 }}
            whileTap={{ scale: 0.97 }}
            onClick={openNewEventModal}
            className="flex items-center gap-2 px-4 py-2.5 rounded-xl text-white font-bold shadow-md transition-all"
            style={{ background: 'linear-gradient(135deg, #6c63ff, #a78bfa)' }}
          >
            <Plus size={18} />
            Add Event
          </motion.button>
        </div>
      </div>

      {/* ─── MAIN CALENDAR GRID ─── */}
      <div className="flex-1 bg-white rounded-3xl shadow-sm border overflow-hidden flex flex-col" style={{ borderColor: 'var(--border)' }}>
        <div className="flex-1 overflow-x-auto flex flex-col">
          <div className="min-w-[600px] flex-1 flex flex-col">
            {/* Day Headers */}
            <div className="flex border-b" style={{ borderColor: 'var(--border)' }}>
          {/* Time gutter spacer */}
          <div className="w-16 flex-shrink-0 border-r" style={{ borderColor: 'var(--border)' }} />
          <div className="flex-1 grid grid-cols-7">
            {weekDays.map(day => {
              const today = isToday(day);
              return (
                <div key={day.toISOString()} className="flex flex-col items-center py-3 border-r last:border-0 relative" style={{ borderColor: 'var(--border)' }}>
                  <span className="text-[10px] sm:text-xs font-bold uppercase sm:tracking-wider mb-1 truncate px-1 max-w-full" style={{ color: 'var(--text-muted)' }}>
                    {format(day, 'eee')}
                  </span>
                  <span 
                    className={`w-8 h-8 flex items-center justify-center rounded-full text-sm font-bold ${today ? 'text-white' : ''}`}
                    style={{ background: today ? '#1a1d2e' : 'transparent', color: today ? 'white' : 'var(--text)' }}
                  >
                    {format(day, 'd')}
                  </span>
                </div>
              );
            })}
          </div>
        </div>

        {/* Time Grid (Scrollable) */}
        <div className="flex-1 overflow-y-auto relative">
          <div className="flex" style={{ height: HOURS.length * HOUR_HEIGHT }}>
            
            {/* Time gutter */}
            <div className="w-16 flex-shrink-0 border-r bg-[#fafafa]" style={{ borderColor: 'var(--border)' }}>
              {HOURS.map(hour => (
                <div key={hour} className="relative flex justify-center text-xs font-medium" style={{ height: HOUR_HEIGHT, color: 'var(--text-muted)' }}>
                  <span className="relative top-[-8px] bg-[#fafafa] px-1">{`${hour.toString().padStart(2, '0')}:00`}</span>
                </div>
              ))}
            </div>

            {/* Days Grid Area */}
            <div className="flex-1 grid grid-cols-7 relative">
              {/* Background horizontal lines */}
              <div className="absolute inset-0 pointer-events-none">
                {HOURS.map(hour => (
                  <div key={hour} className="w-full border-t" style={{ height: HOUR_HEIGHT, borderColor: 'var(--border)' }} />
                ))}
              </div>

              {/* Day Columns */}
              {weekDays.map(day => {
                const dayStr = format(day, 'yyyy-MM-dd');
                const dayEvents = events.filter(e => e.date === dayStr);

                return (
                  <div key={day.toISOString()} className="relative border-r last:border-0 group" style={{ borderColor: 'var(--border)' }}>
                    
                    {/* Hover indicator for adding new event at clicked time (Optional UX sugar) */}
                    <div className="absolute inset-0 opacity-0 group-hover:opacity-10 pointer-events-none transition-opacity" style={{ background: 'var(--accent-glow)' }} />

                    {/* Events */}
                    {dayEvents.map(event => {
                      const pos = getPositionStyles(event.startTime, event.endTime);
                      const t = eventColors[event.category] || eventColors.blue;
                      return (
                        <motion.div
                          key={event.id}
                          layoutId={event.id}
                          onClick={() => setSelectedEvent(event)}
                          className="absolute inset-x-0 sm:inset-x-1 rounded-lg sm:rounded-xl p-1 sm:p-2 cursor-pointer overflow-hidden transition-shadow shadow-sm hover:shadow-md flex flex-col min-w-0"
                          style={{
                            ...pos,
                            background: t.bg,
                            border: `1px solid ${t.border}`,
                            zIndex: 10
                          }}
                        >
                          {/* Accent bar */}
                          <div className="absolute left-0 top-0 bottom-0 w-1" style={{ background: t.accent }} />
                          <div className="pl-1 flex-1 min-h-0 min-w-0 flex flex-col overflow-hidden leading-tight justify-start">
                            <p className="text-[10px] sm:text-xs font-bold truncate mb-auto" style={{ color: t.text }}>{event.title}</p>
                            <p className="text-[8px] sm:text-[10px] font-semibold opacity-80 truncate hidden sm:block" style={{ color: t.text }}>
                              {event.startTime} - {event.endTime}
                            </p>
                          </div>
                        </motion.div>
                      );
                    })}
                  </div>
                );
              })}
            </div>
          </div>
        </div>
          </div>
        </div>
      </div>

      {/* Modals */}
      <EventModal
        open={modalOpen}
        onClose={() => setModalOpen(false)}
        initialEvent={editingEvent}
        onSave={handleSaveEvent}
      />

      <EventDetailsModal
        event={selectedEvent}
        onClose={() => setSelectedEvent(null)}
        onEdit={(e) => {
          setSelectedEvent(null);
          setEditingEvent(e);
          setModalOpen(true);
        }}
        onDelete={async (id) => {
          setSelectedEvent(null);
          await deleteEvent(id);
        }}
      />
    </div>
  );
}
