import React, { useState } from 'react';
import { motion } from 'framer-motion';
import { useHabits } from '../context/HabitContext';
import { useAuth } from '../context/AuthContext';
import { updateDisplayName } from '../utils/firestore';
import { exportCSV } from '../utils/habitUtils';
import { User, Moon, Sun, Bell, Download, Save } from 'lucide-react';
import toast from 'react-hot-toast';

export default function Settings() {
  const { user } = useAuth();
  const { settings, saveSettings, displayName, setDisplayName, tables, toggleDarkMode } = useHabits();
  const [localName, setLocalName] = useState(displayName);
  const [saving, setSaving] = useState(false);

  const handleSaveName = async () => {
    if (!localName.trim()) { toast.error('Name cannot be empty'); return; }
    setSaving(true);
    try {
      await updateDisplayName(user.uid, localName.trim());
      setDisplayName(localName.trim());
      toast.success('Name updated!');
    } catch { toast.error('Failed to update name'); }
    finally { setSaving(false); }
  };

  const handleExport = () => {
    exportCSV(tables);
    toast.success('CSV exported!');
  };

  return (
    <div className="p-6 space-y-6 animate-fade-in max-w-xl">
      <div>
        <h1 className="text-xl font-bold" style={{ color: 'var(--text)' }}>Settings</h1>
        <p className="text-sm" style={{ color: 'var(--text-secondary)' }}>Manage your account and preferences</p>
      </div>

      {/* Profile */}
      <div className="card p-5" style={{ background: 'var(--surface)' }}>
        <h2 className="text-sm font-bold mb-4 flex items-center gap-2" style={{ color: 'var(--text)' }}>
          <User size={16} /> Profile
        </h2>
        <div className="space-y-3">
          <div>
            <label className="text-xs font-semibold uppercase tracking-wider mb-2 block" style={{ color: 'var(--text-muted)' }}>Display Name</label>
            <div className="flex gap-2">
              <input
                id="settings-name"
                type="text"
                value={localName}
                onChange={e => setLocalName(e.target.value)}
                className="flex-1 rounded-xl border px-4 py-2.5 text-sm outline-none"
                style={{ background: 'var(--bg)', borderColor: 'var(--border)', color: 'var(--text)' }}
              />
              <motion.button
                whileHover={{ scale: 1.02 }}
                whileTap={{ scale: 0.98 }}
                id="save-name-btn"
                onClick={handleSaveName}
                disabled={saving}
                className="flex items-center gap-2 px-4 py-2.5 rounded-xl text-white text-sm font-medium"
                style={{ background: '#6c63ff', opacity: saving ? 0.7 : 1 }}
              >
                <Save size={14} />
                {saving ? 'Saving…' : 'Save'}
              </motion.button>
            </div>
          </div>
          <div>
            <label className="text-xs font-semibold uppercase tracking-wider mb-2 block" style={{ color: 'var(--text-muted)' }}>Email</label>
            <div className="rounded-xl border px-4 py-2.5 text-sm" style={{ background: 'var(--bg)', borderColor: 'var(--border)', color: 'var(--text-secondary)' }}>
              {user?.email}
            </div>
          </div>
        </div>
      </div>

      {/* Appearance */}
      <div className="card p-5" style={{ background: 'var(--surface)' }}>
        <h2 className="text-sm font-bold mb-4 flex items-center gap-2" style={{ color: 'var(--text)' }}>
          {settings.darkMode ? <Moon size={16} /> : <Sun size={16} />} Appearance
        </h2>
        <div className="flex items-center justify-between">
          <div>
            <p className="text-sm font-medium" style={{ color: 'var(--text)' }}>Dark Mode</p>
            <p className="text-xs" style={{ color: 'var(--text-muted)' }}>Toggle between light and dark theme</p>
          </div>
          <motion.button
            id="settings-dark-mode"
            whileTap={{ scale: 0.95 }}
            onClick={toggleDarkMode}
            className="relative w-12 h-6 rounded-full transition-colors duration-300 flex-shrink-0"
            style={{ background: settings.darkMode ? '#6c63ff' : 'var(--border)' }}
          >
            <motion.div
              className="absolute top-0.5 w-5 h-5 rounded-full bg-white shadow-md"
              animate={{ x: settings.darkMode ? 24 : 2 }}
              transition={{ type: 'spring', stiffness: 500, damping: 30 }}
            />
          </motion.button>
        </div>
      </div>

      {/* Notifications */}
      <div className="card p-5" style={{ background: 'var(--surface)' }}>
        <h2 className="text-sm font-bold mb-4 flex items-center gap-2" style={{ color: 'var(--text)' }}>
          <Bell size={16} /> Notifications
        </h2>
        <div className="flex items-center justify-between">
          <div>
            <p className="text-sm font-medium" style={{ color: 'var(--text)' }}>Enable Reminders</p>
            <p className="text-xs" style={{ color: 'var(--text-muted)' }}>Get daily reminders for your habits</p>
          </div>
          <motion.button
            id="settings-notifications"
            whileTap={{ scale: 0.95 }}
            onClick={() => saveSettings({ ...settings, notifications: !settings.notifications })}
            className="relative w-12 h-6 rounded-full transition-colors duration-300 flex-shrink-0"
            style={{ background: settings.notifications ? '#6c63ff' : 'var(--border)' }}
          >
            <motion.div
              className="absolute top-0.5 w-5 h-5 rounded-full bg-white shadow-md"
              animate={{ x: settings.notifications ? 24 : 2 }}
              transition={{ type: 'spring', stiffness: 500, damping: 30 }}
            />
          </motion.button>
        </div>
      </div>

      {/* Data */}
      <div className="card p-5" style={{ background: 'var(--surface)' }}>
        <h2 className="text-sm font-bold mb-4 flex items-center gap-2" style={{ color: 'var(--text)' }}>
          <Download size={16} /> Data
        </h2>
        <p className="text-sm mb-4" style={{ color: 'var(--text-secondary)' }}>
          Export all your habit data as a CSV file.
          <br />
          <span style={{ color: 'var(--text-muted)', fontSize: '12px' }}>
            {tables.reduce((a, t) => a + (t.habits?.length || 0), 0)} habits across {tables.length} tables
          </span>
        </p>
        <motion.button
          id="export-csv-btn"
          whileHover={{ scale: 1.02 }}
          whileTap={{ scale: 0.98 }}
          onClick={handleExport}
          className="flex items-center gap-2 px-5 py-2.5 rounded-xl text-white text-sm font-semibold"
          style={{ background: 'linear-gradient(135deg, #6c63ff, #a78bfa)' }}
        >
          <Download size={16} />
          Export as CSV
        </motion.button>
      </div>

      {/* App Info */}
      <div className="text-center text-xs" style={{ color: 'var(--text-muted)' }}>
        <p>HabitFlow v1.0.0 · Built with ❤️</p>
        <p className="mt-1">"You don't rise to the level of your goals — you fall to the level of your systems."</p>
      </div>
    </div>
  );
}
