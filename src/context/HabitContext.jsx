import React, { createContext, useContext, useEffect, useState, useCallback } from 'react';
import { useAuth } from './AuthContext';
import { subscribeToUserData, updateTables, updateSettings } from '../utils/firestore';
import { todayKey } from '../utils/habitUtils';

// Simple UUID without crypto dependency
function generateId() {
  return Date.now().toString(36) + Math.random().toString(36).substr(2);
}

const HabitContext = createContext(null);

export function HabitProvider({ children }) {
  const { user } = useAuth();
  const [tables, setTables] = useState([]);
  const [settings, setSettingsState] = useState({ darkMode: false, notifications: true });
  const [displayName, setDisplayName] = useState('User');
  const [loading, setLoading] = useState(true);

  // Subscribe to Firestore real-time updates
  useEffect(() => {
    if (!user) {
      setTables([]);
      setLoading(false);
      return;
    }

    setLoading(true);
    const unsubscribe = subscribeToUserData(user.uid, (data) => {
      setTables(data.tables || []);
      setSettingsState(data.settings || { darkMode: false, notifications: true });
      setDisplayName(data.displayName || user.displayName || 'User');
      setLoading(false);
    });

    return unsubscribe;
  }, [user]);

  // Apply dark mode
  useEffect(() => {
    if (settings.darkMode) {
      document.documentElement.classList.add('dark');
    } else {
      document.documentElement.classList.remove('dark');
    }
  }, [settings.darkMode]);

  // === TABLE OPERATIONS ===
  const addTable = useCallback(async (name, type = 'daily') => {
    const newTable = {
      id: generateId(),
      name,
      type,
      habits: [],
      createdAt: new Date().toISOString()
    };
    const updated = [...tables, newTable];
    setTables(updated);
    await updateTables(user.uid, updated);
  }, [tables, user]);

  const renameTable = useCallback(async (tableId, newName) => {
    const updated = tables.map(t => t.id === tableId ? { ...t, name: newName } : t);
    setTables(updated);
    await updateTables(user.uid, updated);
  }, [tables, user]);

  const changeTableType = useCallback(async (tableId, type) => {
    const updated = tables.map(t => t.id === tableId ? { ...t, type } : t);
    setTables(updated);
    await updateTables(user.uid, updated);
  }, [tables, user]);

  const deleteTable = useCallback(async (tableId) => {
    const updated = tables.filter(t => t.id !== tableId);
    setTables(updated);
    await updateTables(user.uid, updated);
  }, [tables, user]);

  const reorderTables = useCallback(async (newOrder) => {
    setTables(newOrder);
    await updateTables(user.uid, newOrder);
  }, [user]);

  // === HABIT OPERATIONS ===
  const addHabit = useCallback(async (tableId, name, emoji = '✅') => {
    const newHabit = {
      id: generateId(),
      name,
      emoji,
      data: {},
      createdAt: new Date().toISOString()
    };
    const updated = tables.map(t =>
      t.id === tableId
        ? { ...t, habits: [...(t.habits || []), newHabit] }
        : t
    );
    setTables(updated);
    await updateTables(user.uid, updated);
  }, [tables, user]);

  const editHabit = useCallback(async (tableId, habitId, name, emoji) => {
    const updated = tables.map(t =>
      t.id === tableId
        ? {
            ...t,
            habits: t.habits.map(h =>
              h.id === habitId ? { ...h, name, emoji } : h
            )
          }
        : t
    );
    setTables(updated);
    await updateTables(user.uid, updated);
  }, [tables, user]);

  const deleteHabit = useCallback(async (tableId, habitId) => {
    const updated = tables.map(t =>
      t.id === tableId
        ? { ...t, habits: t.habits.filter(h => h.id !== habitId) }
        : t
    );
    setTables(updated);
    await updateTables(user.uid, updated);
  }, [tables, user]);

  const toggleHabitDay = useCallback(async (tableId, habitId, dateKey) => {
    const updated = tables.map(t => {
      if (t.id !== tableId) return t;
      return {
        ...t,
        habits: t.habits.map(h => {
          if (h.id !== habitId) return h;
          const currentVal = h.data?.[dateKey];
          return {
            ...h,
            data: { ...(h.data || {}), [dateKey]: !currentVal }
          };
        })
      };
    });
    setTables(updated);
    await updateTables(user.uid, updated);
  }, [tables, user]);

  const reorderHabits = useCallback(async (tableId, newHabits) => {
    const updated = tables.map(t =>
      t.id === tableId ? { ...t, habits: newHabits } : t
    );
    setTables(updated);
    await updateTables(user.uid, updated);
  }, [tables, user]);

  // === SETTINGS ===
  const toggleDarkMode = useCallback(async () => {
    const newSettings = { ...settings, darkMode: !settings.darkMode };
    setSettingsState(newSettings);
    await updateSettings(user.uid, newSettings);
  }, [settings, user]);

  const saveSettings = useCallback(async (newSettings) => {
    setSettingsState(newSettings);
    await updateSettings(user.uid, newSettings);
  }, [user]);

  return (
    <HabitContext.Provider value={{
      tables,
      settings,
      displayName,
      loading,
      // Table ops
      addTable,
      renameTable,
      changeTableType,
      deleteTable,
      reorderTables,
      // Habit ops
      addHabit,
      editHabit,
      deleteHabit,
      toggleHabitDay,
      reorderHabits,
      // Settings
      toggleDarkMode,
      saveSettings,
      setDisplayName
    }}>
      {children}
    </HabitContext.Provider>
  );
}

export const useHabits = () => {
  const ctx = useContext(HabitContext);
  if (!ctx) throw new Error('useHabits must be used within HabitProvider');
  return ctx;
};
