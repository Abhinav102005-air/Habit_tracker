import React, { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Search, Bell, Sun, Moon, User } from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { useHabits } from '../context/HabitContext';
import { format } from 'date-fns';

function getGreeting() {
  const hour = new Date().getHours();
  if (hour < 12) return 'Good morning';
  if (hour < 17) return 'Good afternoon';
  return 'Good evening';
}

export default function Header({ onSearch }) {
  const { user } = useAuth();
  const { displayName, settings, toggleDarkMode } = useHabits();
  const [searchOpen, setSearchOpen] = useState(false);
  const [searchVal, setSearchVal] = useState('');
  const [notifOpen, setNotifOpen] = useState(false);

  const name = displayName || user?.displayName || 'there';
  const today = format(new Date(), 'EEEE, MMMM d');

  return (
    <header
      className="flex items-center gap-4 px-6 py-4 border-b sticky top-0 z-10"
      style={{
        background: 'var(--surface)',
        borderColor: 'var(--border)',
        backdropFilter: 'blur(12px)'
      }}
    >
      {/* Greeting */}
      <div className="flex-1 min-w-0">
        <motion.h1
          initial={{ opacity: 0, y: -6 }}
          animate={{ opacity: 1, y: 0 }}
          className="text-lg font-bold truncate"
          style={{ color: 'var(--text)' }}
        >
          {getGreeting()}, {name} 👋
        </motion.h1>
        <p className="text-xs mt-0.5" style={{ color: 'var(--text-muted)' }}>
          {today}
        </p>
      </div>

      {/* Search */}
      <motion.div
        animate={{ width: searchOpen ? 260 : 40 }}
        transition={{ duration: 0.3, ease: 'easeInOut' }}
        className="relative flex items-center overflow-hidden rounded-xl border"
        style={{ borderColor: searchOpen ? '#6c63ff' : 'var(--border)', background: 'var(--bg)' }}
      >
        <button
          id="search-toggle"
          className="p-2 flex-shrink-0"
          style={{ color: 'var(--text-secondary)' }}
          onClick={() => setSearchOpen(!searchOpen)}
        >
          <Search size={18} />
        </button>
        {searchOpen && (
          <input
            autoFocus
            id="search-input"
            type="text"
            placeholder="Search habits..."
            value={searchVal}
            onChange={e => {
              setSearchVal(e.target.value);
              onSearch?.(e.target.value);
            }}
            className="flex-1 bg-transparent text-sm outline-none pr-3"
            style={{ color: 'var(--text)' }}
          />
        )}
      </motion.div>

      {/* Dark Mode Toggle */}
      <motion.button
        id="dark-mode-toggle"
        whileHover={{ scale: 1.1 }}
        whileTap={{ scale: 0.9 }}
        onClick={toggleDarkMode}
        className="w-9 h-9 rounded-xl flex items-center justify-center border transition-colors"
        style={{
          background: 'var(--bg)',
          borderColor: 'var(--border)',
          color: 'var(--text-secondary)'
        }}
      >
        <AnimatePresence mode="wait">
          <motion.div
            key={settings.darkMode ? 'sun' : 'moon'}
            initial={{ rotate: -90, opacity: 0 }}
            animate={{ rotate: 0, opacity: 1 }}
            exit={{ rotate: 90, opacity: 0 }}
            transition={{ duration: 0.2 }}
          >
            {settings.darkMode ? <Sun size={16} /> : <Moon size={16} />}
          </motion.div>
        </AnimatePresence>
      </motion.button>

      {/* Notification Bell */}
      <div className="relative">
        <motion.button
          id="notif-btn"
          whileHover={{ scale: 1.1 }}
          whileTap={{ scale: 0.9 }}
          onClick={() => setNotifOpen(!notifOpen)}
          className="w-9 h-9 rounded-xl flex items-center justify-center border relative"
          style={{
            background: 'var(--bg)',
            borderColor: 'var(--border)',
            color: 'var(--text-secondary)'
          }}
        >
          <Bell size={16} />
          <span className="absolute top-1.5 right-1.5 w-2 h-2 bg-red-500 rounded-full" />
        </motion.button>
        <AnimatePresence>
          {notifOpen && (
            <motion.div
              initial={{ opacity: 0, y: 8, scale: 0.95 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              exit={{ opacity: 0, y: 8, scale: 0.95 }}
              className="absolute right-0 top-12 w-72 rounded-2xl border shadow-lg p-4 z-50"
              style={{ background: 'var(--surface)', borderColor: 'var(--border)' }}
            >
              <p className="text-sm font-semibold mb-3" style={{ color: 'var(--text)' }}>Notifications</p>
              <div className="text-sm space-y-2" style={{ color: 'var(--text-secondary)' }}>
                <div className="flex gap-2 items-start">
                  <span>🔥</span>
                  <span>You're on a 5-day streak! Keep it up.</span>
                </div>
                <div className="flex gap-2 items-start">
                  <span>⚠️</span>
                  <span>Don't forget your evening habits today.</span>
                </div>
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </div>

      {/* Avatar */}
      <motion.div
        whileHover={{ scale: 1.05 }}
        id="profile-avatar"
        className="w-9 h-9 rounded-xl flex items-center justify-center font-bold text-white text-sm flex-shrink-0 cursor-pointer"
        style={{ background: 'linear-gradient(135deg, #6c63ff, #a78bfa)' }}
      >
        {name.charAt(0).toUpperCase()}
      </motion.div>
    </header>
  );
}
